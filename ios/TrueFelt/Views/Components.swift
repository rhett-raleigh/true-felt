import SwiftUI

extension Color {
    static let felt = Color(light: 0x1C6446, dark: 0x174A35)
    static let good = Color(light: 0x1C6446, dark: 0x6CC79C)
    static let bad = Color(light: 0xB3261E, dark: 0xFF8F84)
    static let chip = Color(hex: 0xF0B93A)
    static let cardRed = Color(hex: 0xB3261E)
    static let cardInk = Color(hex: 0x14211A)

    init(hex: UInt32) {
        self.init(uiColor: UIColor(hex: hex))
    }

    private init(light: UInt32, dark: UInt32) {
        self.init(uiColor: UIColor { UIColor(hex: $0.userInterfaceStyle == .dark ? dark : light) })
    }
}

private extension UIColor {
    convenience init(hex: UInt32) {
        self.init(
            red: CGFloat(hex >> 16 & 0xFF) / 255,
            green: CGFloat(hex >> 8 & 0xFF) / 255,
            blue: CGFloat(hex & 0xFF) / 255,
            alpha: 1
        )
    }
}

struct CardView: View {
    /// nil is a face-down card
    let card: Card?
    var isSmall = false

    var body: some View {
        let width: CGFloat = isSmall ? 44 : 68
        let shape = RoundedRectangle(cornerRadius: isSmall ? 6 : 9)

        Group {
            if let card {
                VStack(spacing: 0) {
                    Text(card.rank.rawValue)
                        .font(.system(size: isSmall ? 18 : 26, weight: .bold, design: .serif))
                        .frame(maxWidth: .infinity, alignment: .leading)
                    Spacer(minLength: 0)
                    Image(systemName: card.suit.symbolName)
                        .font(.system(size: isSmall ? 16 : 28))
                        .frame(maxWidth: .infinity, alignment: .trailing)
                        // The heart symbol's built-in label is "Remove From Favorites"
                        .accessibilityLabel(card.suit.name)
                }
                .padding(isSmall ? 5 : 7)
                .foregroundStyle(card.suit.isRed ? Color.cardRed : .cardInk)
                .background(.white, in: shape)
            } else {
                shape.fill(Color(hex: 0x9C332C))
                    .strokeBorder(.white, lineWidth: isSmall ? 3 : 5)
            }
        }
        .frame(width: width, height: width * 1.4)
        .compositingGroup() // One shadow for the card, not one per symbol
        .shadow(color: .black.opacity(0.25), radius: 3, y: 2)
        .accessibilityElement()
        .accessibilityLabel(card.map { "\($0.rank.spokenName) of \($0.suit.name)" } ?? "Face-down card")
    }
}

struct CardRow: View {
    let cards: [Card?]
    var isSmall = false

    var body: some View {
        // Long hands overlap so they stay on one line
        HStack(spacing: cards.count > 4 ? (isSmall ? -20 : -32) : 6) {
            ForEach(cards.indices, id: \.self) { index in
                CardView(card: cards[index], isSmall: isSmall)
                    .transition(.offset(x: 40, y: -60).combined(with: .opacity))
            }
        }
    }
}

struct FeltPanel<Content: View>: View {
    @ViewBuilder let content: Content

    var body: some View {
        content
            .padding(.horizontal, 12)
            .padding(.vertical, 20)
            .frame(maxWidth: .infinity)
            .foregroundStyle(.white)
            .background(Color.felt, in: RoundedRectangle(cornerRadius: 20))
    }
}

struct PrimaryButton: View {
    let title: String
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            Text(title)
                .font(.headline)
                .foregroundStyle(.white)
                .frame(maxWidth: .infinity, minHeight: 36)
        }
        .buttonStyle(.borderedProminent)
        .tint(.felt)
    }
}

struct MoveButtons: View {
    let legal: [Move]
    var recommended: Move?
    let onMove: (Move) -> Void

    var body: some View {
        VStack(spacing: 8) {
            row([.hit, .stand])
            row([.double, .split, .surrender])
        }
    }

    private func row(_ moves: [Move]) -> some View {
        HStack(spacing: 8) {
            ForEach(moves, id: \.self) { move in
                let isRecommended = move == recommended
                Button { onMove(move) } label: {
                    Text(move.label)
                        .font(.headline)
                        .lineLimit(1)
                        .minimumScaleFactor(0.7)
                        .frame(maxWidth: .infinity, minHeight: 52)
                        .foregroundStyle(isRecommended ? Color.cardInk : .primary)
                        .background(
                            isRecommended ? Color.chip : Color(.secondarySystemGroupedBackground),
                            in: RoundedRectangle(cornerRadius: 12)
                        )
                        .opacity(legal.contains(move) ? 1 : 0.35)
                }
                .buttonStyle(.plain)
                .disabled(!legal.contains(move))
                .accessibilityHint(isRecommended ? "Recommended by the book" : "")
            }
        }
    }
}

struct ReviewText: View {
    let review: MoveReview

    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(
                review.isCorrect
                    ? "Correct: \(review.book.move.rawValue)"
                    : "You chose \(review.played.rawValue). The book says \(review.book.move.rawValue)."
            )
            .font(.headline)
            .foregroundStyle(review.isCorrect ? Color.good : .bad)
            Text(review.book.reason)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .accessibilityElement(children: .combine)
    }
}

/// Scrolling page with the app's background and a comfortable width on iPad
struct Page<Content: View>: View {
    var spacing: CGFloat = 16
    @ViewBuilder let content: Content

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: spacing) { content }
                .frame(maxWidth: 560)
                .padding(16)
                .frame(maxWidth: .infinity)
        }
        .background(Color(.systemGroupedBackground))
    }
}
