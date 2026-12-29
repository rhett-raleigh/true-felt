import SwiftUI

struct PlayView: View {
    @Environment(Profile.self) private var profile
    @State private var round: Round?
    @State private var reviews: [MoveReview] = []
    @State private var bet = 100
    @State private var isShowingProgress = false

    /// Chips not already bet on the round in progress. The balance only changes when a round
    /// settles, so quitting mid-round costs nothing.
    private var chips: Int {
        guard let round, !round.isSettled else { return profile.saved.balance }
        return profile.saved.balance - round.totalBet
    }

    var body: some View {
        @Bindable var profile = profile

        NavigationStack {
            Page {
                HStack {
                    Text("\(chips) chips")
                        .font(.title3.bold().monospacedDigit())
                        .contentTransition(.numericText())
                    Spacer()
                    Toggle("Hints", isOn: $profile.saved.hintsEnabled)
                        .fixedSize()
                        .tint(.felt)
                }

                TableView(round: round)

                if let round {
                    if round.isSettled {
                        result(of: round)
                    } else {
                        controls(for: round)
                    }
                } else {
                    BettingView(bet: $bet, onDeal: deal)
                }
            }
            .navigationTitle("Play")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                Button("Progress", systemImage: "chart.bar") { isShowingProgress = true }
            }
            .sheet(isPresented: $isShowingProgress) { ProgressSheet() }
            .sensoryFeedback(trigger: profile.saved.roundsPlayed) { _, _ in
                guard let net = round?.net, net != 0 else { return nil }
                return net > 0 ? .success : .warning
            }
        }
    }

    @ViewBuilder
    private func controls(for round: Round) -> some View {
        let legal = round.legalMoves(chips: chips)
        let book = Strategy.book.recommend(round.activeHand.cards, against: round.upCard, legal: legal)
        let showsHint = profile.saved.hintsEnabled

        MoveButtons(legal: legal, recommended: showsHint ? book.move : nil) { play($0, book: book) }

        if showsHint {
            VStack(alignment: .leading, spacing: 4) {
                Text("The book says \(book.move.rawValue)").font(.headline)
                Text(book.reason)
            }
            .accessibilityElement(children: .combine)
        } else if let last = reviews.last {
            ReviewText(review: last)
        }
    }

    @ViewBuilder
    private func result(of round: Round) -> some View {
        let mistakes = reviews.filter { !$0.isCorrect }

        Text(
            round.net > 0 ? "You win \(round.net)"
                : round.net < 0 ? "You lose \(-round.net)" : "You break even"
        )
        .font(.system(.title2, design: .serif, weight: .bold))

        // Above the review, so it doesn't move when there are mistakes to read
        PrimaryButton(title: "Next round") {
            withAnimation(.snappy) { self.round = nil }
            reviews = []
            if bet > profile.saved.balance { bet = 0 }
        }

        if reviews.isEmpty {
            Text("The round ended on the deal, so there was nothing to decide.")
        } else if mistakes.isEmpty {
            Text("You played this round by the book.")
        }
        ForEach(mistakes) { mistake in
            VStack(alignment: .leading, spacing: 2) {
                Text("You had \(mistake.situation)")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                ReviewText(review: mistake)
            }
        }
    }

    private func deal() {
        reviews = []
        advance(to: Round(bet: bet))
    }

    private func play(_ move: Move, book: Recommendation) {
        guard var next = round else { return }
        let review = MoveReview(
            played: move,
            book: book,
            situation: next.activeHand.cards.situation(against: next.upCard)
        )
        reviews.append(review)
        profile.record(review)
        next.play(move)
        advance(to: next)
    }

    private func advance(to next: Round) {
        withAnimation(.snappy) {
            round = next
            if next.isSettled { profile.record(next) }
        }
    }
}

private struct TableView: View {
    let round: Round?

    var body: some View {
        FeltPanel {
            if let round {
                VStack(spacing: 20) {
                    VStack(spacing: 8) {
                        Text(
                            round.isSettled
                                ? "Dealer has \(round.dealer.totalDescription)"
                                : "Dealer shows \(round.upCard.shortName)"
                        )
                        CardRow(cards: round.isSettled ? round.dealer : [round.upCard, nil])
                    }
                    hands(of: round)
                }
            } else {
                Text("Blackjack pays 3 to 2.\nDealer stands on all 17s.")
                    .font(.system(.title3, design: .serif, weight: .semibold))
                    .multilineTextAlignment(.center)
                    .frame(minHeight: 260)
            }
        }
    }

    @ViewBuilder
    private func hands(of round: Round) -> some View {
        if round.hands.count == 1 {
            handView(round.hands[0], title: "You have", isSmall: false)
        } else {
            LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: 8) {
                ForEach(round.hands.indices, id: \.self) { index in
                    let isActive = !round.isSettled && index == round.activeIndex
                    handView(round.hands[index], title: "Hand \(index + 1):", isSmall: true)
                        .padding(8)
                        .frame(maxWidth: .infinity)
                        .overlay {
                            if isActive {
                                RoundedRectangle(cornerRadius: 12).stroke(Color.chip, lineWidth: 2)
                            }
                        }
                        .opacity(isActive || round.isSettled ? 1 : 0.7)
                        .accessibilityElement(children: .combine)
                        .accessibilityAddTraits(isActive ? .isSelected : [])
                }
            }
        }
    }

    private func handView(_ hand: PlayerHand, title: String, isSmall: Bool) -> some View {
        VStack(spacing: 6) {
            CardRow(cards: hand.cards, isSmall: isSmall)
            Text("\(title) \(hand.cards.totalDescription)")
            Text(hand.outcome?.label ?? "Bet \(hand.bet)").font(.subheadline)
        }
    }
}

private struct BettingView: View {
    @Environment(Profile.self) private var profile
    @Binding var bet: Int
    let onDeal: () -> Void

    var body: some View {
        let maxBet = min(Profile.maxBet, profile.saved.balance)

        if profile.saved.balance < Profile.minBet {
            Text("You're out of chips. It happens to good players too. Take \(Profile.bonusChips) more and keep going.")
            PrimaryButton(title: "Get \(Profile.bonusChips) free chips") { profile.refill() }
        } else {
            HStack {
                Text("Bet \(bet)")
                    .font(.system(.title2, design: .serif, weight: .bold))
                Spacer()
                Button("Clear") { bet = 0 }
                    .frame(minHeight: 44)
                    .disabled(bet == 0)
            }

            HStack {
                ForEach([10, 25, 100, 500], id: \.self) { amount in
                    Button { bet += amount } label: { ChipView(amount: amount) }
                        .buttonStyle(.plain)
                        .disabled(bet + amount > maxBet)
                        .opacity(bet + amount > maxBet ? 0.35 : 1)
                        .accessibilityLabel("Add \(amount) to your bet")
                        .frame(maxWidth: .infinity)
                }
            }
            .sensoryFeedback(.selection, trigger: bet)

            PrimaryButton(title: "Deal", action: onDeal)
                .disabled(bet < Profile.minBet || bet > maxBet)
        }

        if profile.isDailyBonusAvailable() {
            Button("Claim \(Profile.bonusChips) daily chips") {
                withAnimation { profile.claimDailyBonus() }
            }
            .frame(maxWidth: .infinity, minHeight: 44)
        }
    }
}

private struct ChipView: View {
    let amount: Int

    var body: some View {
        Text("\(amount)")
            .font(.system(size: 20, weight: .bold, design: .serif))
            .foregroundStyle(Color.cardInk)
            .frame(width: 64, height: 64)
            .background(Color.chip, in: Circle())
            .overlay {
                Circle().inset(by: 4).stroke(.white, style: StrokeStyle(lineWidth: 5, dash: [9, 9]))
            }
    }
}

private struct ProgressSheet: View {
    @Environment(Profile.self) private var profile
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        let saved = profile.saved

        NavigationStack {
            List {
                Section("Moves by the book") {
                    row("At the table", percent(saved.movesCorrect, of: saved.movesCorrect + saved.movesWrong))
                    row("In practice", percent(saved.practiceCorrect, of: saved.practiceAnswered))
                    row("Best practice streak", "\(saved.bestStreak)")
                }
                Section("Rounds") {
                    row("Played", "\(saved.roundsPlayed)")
                    row("Won", "\(saved.wins)")
                    row("Lost", "\(saved.losses)")
                    row("Broke even", "\(saved.pushes)")
                    row("Blackjacks", "\(saved.blackjacks)")
                }
            }
            .navigationTitle("Progress")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar { Button("Done") { dismiss() } }
        }
    }

    private func row(_ label: String, _ value: String) -> some View {
        LabeledContent(label, value: value)
    }

    private func percent(_ part: Int, of whole: Int) -> String {
        whole == 0 ? "–" : (Double(part) / Double(whole)).formatted(.percent.precision(.fractionLength(0)))
    }
}
