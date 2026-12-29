import Foundation

enum PracticeKind: String, CaseIterable {
    case all = "All", hard = "Hard", soft = "Soft", pairs = "Pairs"
}

struct PracticeHand {
    let cards: [Card]
    let upCard: Card

    var legalMoves: [Move] { Move.allCases.filter { $0 != .split || cards.isPair } }

    init(_ kind: PracticeKind) {
        cards = Self.ranks(for: kind).map(Self.suited)
        upCard = Self.suited(Self.rank(from: 2...11))
    }

    private static func ranks(for kind: PracticeKind) -> [Rank] {
        switch kind {
        case .all:
            return ranks(for: [.hard, .hard, .soft, .pairs].randomElement()!)
        case .soft:
            return [.ace, rank(from: 2...9)]
        case .pairs:
            let rank = rank(from: 2...11)
            return [rank, rank]
        case .hard:
            // Totals of 8 to 17 are where there's something to decide
            while true {
                let ranks = [rank(from: 2...10), rank(from: 2...10)]
                let total = ranks[0].value + ranks[1].value
                if ranks[0].value != ranks[1].value && (8...17).contains(total) { return ranks }
            }
        }
    }

    /// Each card value is equally likely, so 10s don't crowd out other situations
    private static func rank(from values: ClosedRange<Int>) -> Rank {
        let value = Int.random(in: values)
        return Rank.allCases.filter { $0.value == value }.randomElement()!
    }

    private static func suited(_ rank: Rank) -> Card {
        Card(rank: rank, suit: Suit.allCases.randomElement()!)
    }
}
