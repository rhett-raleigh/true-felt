import Foundation

enum Move: String, CaseIterable {
    case hit, stand, double, split, surrender

    var label: String { rawValue.capitalized }
}

enum Outcome: String {
    case blackjack, win, push, loss, bust, surrender

    var label: String { self == .surrender ? "Surrendered" : rawValue.capitalized }
}

struct PlayerHand {
    var cards: [Card]
    var bet: Int
    /// Split Aces get one card and no further action
    var isSplitAce = false
    /// Set once the round is settled
    var outcome: Outcome?

    /// Chips won or lost once settled
    var payout: Int {
        switch outcome {
        case .blackjack: bet * 3 / 2
        case .win: bet
        case .loss, .bust: -bet
        case .surrender: -(bet / 2)
        case .push, nil: 0
        }
    }
}

/// One round of blackjack. Table rules: 6 decks, dealer stands on all 17s, double after split,
/// late surrender, blackjack pays 3:2, split Aces get one card each.
///
/// app/lib/gameEngine.ts implements the same rules for the web, and the tests check that they match.
struct Round {
    static let maxHands = 4

    private(set) var hands: [PlayerHand]
    private(set) var activeIndex = 0
    /// The first card is the up card, the second is the hole card
    private(set) var dealer: [Card]
    private(set) var isSettled = false
    private var shoe: ArraySlice<Card>

    var upCard: Card { dealer[0] }
    var activeHand: PlayerHand { hands[activeIndex] }
    var totalBet: Int { hands.reduce(0) { $0 + $1.bet } }
    var net: Int { hands.reduce(0) { $0 + $1.payout } }

    init(bet: Int, shoe: [Card] = .shoe()) {
        hands = [PlayerHand(cards: [shoe[0], shoe[2]], bet: bet)]
        dealer = [shoe[1], shoe[3]]
        self.shoe = shoe.dropFirst(4)

        // The dealer checks for blackjack before the player acts
        if hands[0].cards.isNatural || dealer.isNatural { settle() }
    }

    /// Moves the active hand can make. `chips` is what's left after the bets already on the table,
    /// since doubling and splitting cost another bet.
    func legalMoves(chips: Int = .max) -> [Move] {
        guard !isSettled else { return [] }
        var moves: [Move] = [.hit, .stand]
        guard activeHand.cards.count == 2 else { return moves }

        if chips >= activeHand.bet {
            moves.append(.double)
            if activeHand.cards.isPair && hands.count < Self.maxHands { moves.append(.split) }
        }
        if hands.count == 1 { moves.append(.surrender) }
        return moves
    }

    mutating func play(_ move: Move) {
        guard legalMoves().contains(move) else { return }

        switch move {
        case .hit:
            hands[activeIndex].cards.append(shoe.removeFirst())
        case .stand:
            activeIndex += 1
        case .double:
            hands[activeIndex].cards.append(shoe.removeFirst())
            hands[activeIndex].bet *= 2
            activeIndex += 1
        case .split:
            let hand = activeHand
            let halves = hand.cards.map { card in
                PlayerHand(
                    cards: [card, shoe.removeFirst()],
                    bet: hand.bet,
                    isSplitAce: hand.cards[0].rank == .ace
                )
            }
            hands.replaceSubrange(activeIndex...activeIndex, with: halves)
        case .surrender:
            hands[0].outcome = .surrender
            isSettled = true
            return
        }
        skipFinishedHands()
    }

    /// Move past hands with nothing left to decide; the dealer plays after the last
    private mutating func skipFinishedHands() {
        while activeIndex < hands.count {
            if !activeHand.isSplitAce && activeHand.cards.total < 21 { return }
            activeIndex += 1
        }
        activeIndex = hands.count - 1

        // If every hand busted, the round is already lost and the dealer doesn't draw
        if hands.contains(where: { !$0.cards.isBust }) {
            while dealer.total < 17 { dealer.append(shoe.removeFirst()) }
        }
        settle()
    }

    private mutating func settle() {
        let wasSplit = hands.count > 1
        for index in hands.indices {
            hands[index].outcome = outcome(of: hands[index].cards, wasSplit: wasSplit)
        }
        isSettled = true
    }

    private func outcome(of cards: [Card], wasSplit: Bool) -> Outcome {
        let isNatural = !wasSplit && cards.isNatural
        if cards.isBust { return .bust }
        if isNatural { return dealer.isNatural ? .push : .blackjack }
        if dealer.isNatural { return .loss }
        if dealer.isBust || cards.total > dealer.total { return .win }
        return cards.total == dealer.total ? .push : .loss
    }
}
