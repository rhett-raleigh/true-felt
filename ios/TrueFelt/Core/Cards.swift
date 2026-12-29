import Foundation

enum Suit: CaseIterable {
    case spades, hearts, clubs, diamonds

    var isRed: Bool { self == .hearts || self == .diamonds }

    var symbolName: String {
        switch self {
        case .spades: "suit.spade.fill"
        case .hearts: "suit.heart.fill"
        case .clubs: "suit.club.fill"
        case .diamonds: "suit.diamond.fill"
        }
    }

    var name: String { "\(self)" }
}

enum Rank: String, CaseIterable {
    case ace = "A", two = "2", three = "3", four = "4", five = "5", six = "6", seven = "7"
    case eight = "8", nine = "9", ten = "10", jack = "J", queen = "Q", king = "K"

    /// Ace = 11, face cards = 10
    var value: Int {
        switch self {
        case .ace: 11
        case .jack, .queen, .king: 10
        default: Int(rawValue)!
        }
    }

    /// The name used in the strategy chart, where every 10-value card is "10"
    var chartName: String { self == .ace ? "A" : String(value) }

    var spokenName: String {
        switch self {
        case .ace: "Ace"
        case .jack: "Jack"
        case .queen: "Queen"
        case .king: "King"
        default: rawValue
        }
    }
}

struct Card: Equatable {
    let rank: Rank
    let suit: Suit

    /// "Ace" or the card's value, as in "against 10"
    var shortName: String { rank == .ace ? "Ace" : rank.chartName }
}

extension [Card] {
    private var hardTotal: Int { reduce(0) { $0 + ($1.rank == .ace ? 1 : $1.rank.value) } }

    /// An Ace is currently counted as 11
    var isSoft: Bool { contains { $0.rank == .ace } && hardTotal <= 11 }

    /// Best total: an Ace counts as 11 when that doesn't bust
    var total: Int { isSoft ? hardTotal + 10 : hardTotal }

    var isBust: Bool { total > 21 }
    var isPair: Bool { count == 2 && self[0].rank.value == self[1].rank.value }
    var isNatural: Bool { count == 2 && total == 21 }

    /// "soft 17", "16", "21"
    var totalDescription: String { isSoft && total < 21 ? "soft \(total)" : "\(total)" }

    /// "soft 17 against 6", "a pair of 8s against Ace"
    func situation(against upCard: Card) -> String {
        let hand = isPair ? "a pair of \(self[0].shortName)s" : totalDescription
        return "\(hand) against \(upCard.shortName)"
    }

    /// A shuffled shoe
    static func shoe(decks: Int = 6) -> [Card] {
        (0..<decks)
            .flatMap { _ in Suit.allCases.flatMap { suit in Rank.allCases.map { Card(rank: $0, suit: suit) } } }
            .shuffled()
    }
}
