import Foundation
import Observation

/// Chips, statistics and settings, saved on the device
@MainActor @Observable
final class Profile {
    struct Saved: Codable, Equatable {
        var balance = 10_000
        var lastDailyBonus: Date?
        var hintsEnabled = true
        var roundsPlayed = 0
        var wins = 0
        var losses = 0
        var pushes = 0
        var blackjacks = 0
        var movesCorrect = 0
        var movesWrong = 0
        var practiceAnswered = 0
        var practiceCorrect = 0
        var bestStreak = 0
    }

    static let minBet = 10
    static let maxBet = 5_000
    static let bonusChips = 1_000
    private static let key = "profile"
    private static let bonusCooldown: TimeInterval = 24 * 60 * 60

    private let defaults: UserDefaults

    var saved: Saved {
        didSet { defaults.set(try? JSONEncoder().encode(saved), forKey: Self.key) }
    }

    init(defaults: UserDefaults = .standard) {
        self.defaults = defaults
        saved = defaults.data(forKey: Self.key)
            .flatMap { try? JSONDecoder().decode(Saved.self, from: $0) } ?? Saved()
    }

    func isDailyBonusAvailable(at now: Date = .now) -> Bool {
        guard let last = saved.lastDailyBonus else { return true }
        return now.timeIntervalSince(last) >= Self.bonusCooldown
    }

    func claimDailyBonus(at now: Date = .now) {
        guard isDailyBonusAvailable(at: now) else { return }
        saved.balance += Self.bonusChips
        saved.lastDailyBonus = now
    }

    func refill() {
        guard saved.balance < Self.minBet else { return }
        saved.balance += Self.bonusChips
    }

    func record(_ round: Round) {
        var next = saved
        next.balance += round.net
        next.roundsPlayed += 1
        switch round.net {
        case 1...: next.wins += 1
        case 0: next.pushes += 1
        default: next.losses += 1
        }
        if round.hands[0].outcome == .blackjack { next.blackjacks += 1 }
        saved = next
    }

    func record(_ review: MoveReview) {
        if review.isCorrect { saved.movesCorrect += 1 } else { saved.movesWrong += 1 }
    }

    func recordPractice(isCorrect: Bool, streak: Int) {
        var next = saved
        next.practiceAnswered += 1
        next.practiceCorrect += isCorrect ? 1 : 0
        next.bestStreak = max(next.bestStreak, streak)
        saved = next
    }
}
