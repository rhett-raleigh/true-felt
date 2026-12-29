import SwiftUI

struct PracticeView: View {
    @Environment(Profile.self) private var profile
    @State private var kind = PracticeKind.all
    @State private var hand = PracticeHand(.all)
    @State private var review: MoveReview?
    @State private var streak = 0

    var body: some View {
        NavigationStack {
            Page {
                Picker("Kind of hand", selection: $kind) {
                    ForEach(PracticeKind.allCases, id: \.self) { Text($0.rawValue) }
                }
                .pickerStyle(.segmented)

                FeltPanel {
                    VStack(spacing: 12) {
                        Text("Dealer shows")
                        CardRow(cards: [hand.upCard])
                        CardRow(cards: hand.cards)
                        Text(
                            hand.cards.isPair
                                ? "You have a pair (\(hand.cards.totalDescription))"
                                : "You have \(hand.cards.totalDescription)"
                        )
                    }
                }

                HStack {
                    Text("Streak: \(streak)")
                    Spacer()
                    Text("Best: \(profile.saved.bestStreak)")
                }
                .font(.subheadline.monospacedDigit())
                .foregroundStyle(.secondary)

                if let review {
                    ReviewText(review: review)
                    PrimaryButton(title: "Next hand", action: nextHand)
                } else {
                    MoveButtons(legal: hand.legalMoves, onMove: answer)
                }
            }
            .navigationTitle("Practice")
            .navigationBarTitleDisplayMode(.inline)
            .onChange(of: kind, nextHand)
            .sensoryFeedback(trigger: review?.id) { _, _ in
                review.map { $0.isCorrect ? .success : .error }
            }
        }
    }

    private func nextHand() {
        hand = PracticeHand(kind)
        review = nil
    }

    private func answer(_ move: Move) {
        let result = MoveReview(
            played: move,
            book: Strategy.book.recommend(hand.cards, against: hand.upCard, legal: hand.legalMoves),
            situation: hand.cards.situation(against: hand.upCard)
        )
        streak = result.isCorrect ? streak + 1 : 0
        review = result
        profile.recordPractice(isCorrect: result.isCorrect, streak: streak)
    }
}
