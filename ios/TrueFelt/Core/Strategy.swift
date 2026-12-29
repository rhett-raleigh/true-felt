import Foundation

struct Recommendation: Equatable {
    let move: Move
    let reason: String
}

/// How a move compared with the book
struct MoveReview: Identifiable {
    let id = UUID()
    let played: Move
    let book: Recommendation
    let situation: String

    var isCorrect: Bool { played == book.move }
}

/// Basic strategy, read from shared/strategy.json. Matches app/lib/strategy.ts.
struct Strategy: Decodable {
    static let book: Strategy = Bundle.main.decode("strategy")

    let dealer: [String]
    let codes: [String: String]
    let hard: [String: String]
    let soft: [String: String]
    let pairs: [String: String]
    let reasons: [String: [String: String]]

    private enum Kind: String {
        case hard, soft, pair
    }

    /// Best move by the book, limited to the moves that are legal right now
    func recommend(_ cards: [Card], against upCard: Card, legal: [Move]) -> Recommendation {
        let kind: Kind
        let row: String
        let chart: [String: String]
        if cards.isPair && legal.contains(.split) {
            (kind, row, chart) = (.pair, cards[0].rank.chartName, pairs)
        } else if cards.isSoft {
            (kind, row, chart) = (.soft, String(min(max(cards.total, 12), 19)), soft)
        } else {
            (kind, row, chart) = (.hard, String(min(max(cards.total, 8), 17)), hard)
        }
        let code = String(Array(chart[row]!)[upCard.rank.value - 2])

        func explain(_ key: String, _ code: String) -> String {
            fill(reasons[key]![code]!, total: cards.total, upCard: upCard)
        }
        func reason() -> String { explain(reasonKey(kind, row), code) }

        switch code {
        case "P":
            return Recommendation(move: .split, reason: reason())
        case "S":
            return Recommendation(move: .stand, reason: reason())
        case "D":
            return legal.contains(.double)
                ? Recommendation(move: .double, reason: reason())
                : Recommendation(move: .hit, reason: explain("no-double-hit", "*"))
        case "E":
            return legal.contains(.double)
                ? Recommendation(move: .double, reason: reason())
                : Recommendation(move: .stand, reason: explain("no-double-stand", "*"))
        case "R":
            return legal.contains(.surrender)
                ? Recommendation(move: .surrender, reason: reason())
                : Recommendation(move: .hit, reason: explain("no-surrender", "*"))
        default:
            return Recommendation(move: .hit, reason: reason())
        }
    }

    private func reasonKey(_ kind: Kind, _ row: String) -> String {
        switch (kind, row) {
        case (.hard, "13"), (.hard, "14"), (.hard, "15"), (.hard, "16"): "hard-stiff"
        case (.soft, "13"), (.soft, "14"), (.soft, "15"), (.soft, "16"): "soft-low"
        case (.pair, "2"), (.pair, "3"): "pair-low"
        default: "\(kind.rawValue)-\(row)"
        }
    }

    private func fill(_ template: String, total: Int, upCard: Card) -> String {
        let bare = upCard.shortName
        let article = bare == "Ace" || bare == "8" ? "an" : "a"
        return template
            .replacingOccurrences(of: "{total}", with: String(total))
            .replacingOccurrences(of: "weak {dealer}", with: "weak \(bare)")
            .replacingOccurrences(of: "strong {dealer}", with: "strong \(bare)")
            .replacingOccurrences(of: "{dealer}", with: "\(article) \(bare)")
            .replacingOccurrences(of: "{Dealer}", with: "\(article.capitalized) \(bare)")
    }
}

struct Lesson: Decodable, Identifiable {
    struct Example: Decodable {
        let player: [String]
        let dealer: [String]
        let caption: String
    }

    static let all: [Lesson] = Bundle.main.decode("lessons")

    let id: String
    let title: String
    let body: [String]
    let example: Example?
}

extension Bundle {
    /// Decode a JSON file that ships with the app
    func decode<T: Decodable>(_ name: String) -> T {
        do {
            let url = url(forResource: name, withExtension: "json")!
            return try JSONDecoder().decode(T.self, from: Data(contentsOf: url))
        } catch {
            fatalError("Couldn't read \(name).json: \(error)")
        }
    }
}
