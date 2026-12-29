import Foundation
import Testing
@testable import TrueFelt

private final class BundleToken {}

private func cards(_ text: String) -> [Card] {
    text.split(separator: " ").map { Card(rank: Rank(rawValue: String($0))!, suit: .spades) }
}

private func moves(_ text: String) -> [Move] {
    text.split(separator: " ").map { Move(rawValue: String($0))! }
}

/// The fixtures record what the web engine does. Regenerate them with `npm run fixtures`.
struct ParityTests {
    struct RecommendationCase: Decodable {
        let hand, up, legal, action, reason: String
    }

    struct RoundCase: Decodable {
        let shoe: String
        let bet: Int
        let actions: String
        let outcomes: String
        let net: Int
    }

    private let bundle = Bundle(for: BundleToken.self)

    @Test func recommendationsMatchTheWebApp() {
        let cases: [RecommendationCase] = bundle.decode("recommendations")
        #expect(cases.count > 2000)
        for item in cases {
            let result = Strategy.book.recommend(
                cards(item.hand), against: cards(item.up)[0], legal: moves(item.legal)
            )
            #expect(result.move.rawValue == item.action, "\(item.hand) vs \(item.up), \(item.legal)")
            #expect(result.reason == item.reason)
        }
    }

    @Test func roundsMatchTheWebApp() {
        let cases: [RoundCase] = bundle.decode("rounds")
        #expect(cases.count == 500)
        for item in cases {
            // The shoe holds exactly the cards the web engine used, so drawing extra would crash
            var round = Round(bet: item.bet, shoe: cards(item.shoe))
            for move in moves(item.actions) {
                #expect(round.legalMoves().contains(move))
                round.play(move)
            }
            #expect(round.isSettled)
            #expect(round.net == item.net, "\(item.shoe): \(item.actions)")
            #expect(round.hands.map { $0.outcome!.rawValue }.joined(separator: " ") == item.outcomes)
        }
    }

    @Test func doublingAndSplittingNeedChips() {
        let round = Round(bet: 100, shoe: cards("8 6 8 10 2 3"))
        #expect(round.legalMoves(chips: 100) == [.hit, .stand, .double, .split, .surrender])
        #expect(round.legalMoves(chips: 99) == [.hit, .stand, .surrender])
    }

    @Test func practiceHandsFitTheirKind() {
        for _ in 0..<500 {
            #expect(PracticeHand(.soft).cards.isSoft)
            #expect(PracticeHand(.pairs).cards.isPair)
            let hard = PracticeHand(.hard).cards
            #expect(!hard.isSoft && !hard.isPair && (8...17).contains(hard.total))
        }
    }
}

@MainActor
struct ProfileTests {
    private let defaults: UserDefaults

    init() {
        let suite = "ProfileTests-\(UUID().uuidString)"
        defaults = UserDefaults(suiteName: suite)!
        defaults.removePersistentDomain(forName: suite)
    }

    @Test func resultsAreSaved() {
        let profile = Profile(defaults: defaults)
        profile.record(Round(bet: 100, shoe: cards("A 9 K 9"))) // Blackjack
        #expect(profile.saved.balance == 10_150)
        #expect(profile.saved.blackjacks == 1)
        #expect(Profile(defaults: defaults).saved == profile.saved)
    }

    @Test func dailyBonusHasACooldown() {
        let profile = Profile(defaults: defaults)
        let start = Date.now
        profile.claimDailyBonus(at: start)
        profile.claimDailyBonus(at: start + 60)
        #expect(profile.saved.balance == 11_000)
        profile.claimDailyBonus(at: start + 24 * 60 * 60)
        #expect(profile.saved.balance == 12_000)
    }
}
