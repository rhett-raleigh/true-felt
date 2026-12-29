import SwiftUI

struct LearnView: View {
    var body: some View {
        NavigationStack {
            List {
                Section("The rules") {
                    ForEach(Array(Lesson.all.enumerated()), id: \.element.id) { index, lesson in
                        NavigationLink(lesson.title) { LessonView(index: index) }
                    }
                }
                Section("Reference") {
                    NavigationLink("The strategy chart") { StrategyChartView() }
                }
            }
            .navigationTitle("Learn")
        }
    }
}

private struct LessonView: View {
    @State var index: Int

    var body: some View {
        let lesson = Lesson.all[index]

        Page {
            ForEach(lesson.body, id: \.self) { Text($0) }

            if let example = lesson.example {
                FeltPanel {
                    VStack(spacing: 16) {
                        if !example.dealer.isEmpty {
                            hand("Dealer", example.dealer, firstSuit: 2)
                        }
                        if !example.player.isEmpty {
                            hand("You", example.player, firstSuit: 0)
                        }
                        Text(example.caption)
                            .multilineTextAlignment(.center)
                    }
                }
            }

            if index + 1 < Lesson.all.count {
                PrimaryButton(title: "Next: \(Lesson.all[index + 1].title)") { index += 1 }
            }
        }
        .id(index)
        .navigationTitle(lesson.title)
        .navigationBarTitleDisplayMode(.large)
    }

    private func hand(_ label: String, _ ranks: [String], firstSuit: Int) -> some View {
        // "?" isn't a rank, so it becomes a face-down card
        let cards = ranks.enumerated().map { offset, rank in
            Rank(rawValue: rank).map {
                Card(rank: $0, suit: Suit.allCases[(firstSuit + offset) % Suit.allCases.count])
            }
        }
        return VStack(spacing: 8) {
            Text(label).font(.subheadline)
            CardRow(cards: cards)
        }
    }
}

private struct StrategyChartView: View {
    private let book = Strategy.book

    var body: some View {
        Page(spacing: 24) {
            Text("Find your hand on the left and the dealer's up card across the top. This chart is for the rules used here: 6 decks, the dealer stands on all 17s, and you can double after a split.")

            VStack(alignment: .leading, spacing: 8) {
                ForEach(["H", "S", "D", "E", "P", "R"], id: \.self) { code in
                    HStack {
                        ChartCell(code: code).frame(width: 34)
                        Text(book.codes[code]!).font(.subheadline)
                    }
                    .accessibilityElement(children: .combine)
                }
            }

            section("Hard totals", (8...17).map { total in
                (total == 8 ? "5–8" : total == 17 ? "17+" : "\(total)", book.hard["\(total)"]!)
            })
            // Soft 12 is a pair of Aces, which the pairs table covers
            section("Soft totals", (13...19).map { total in
                (total == 19 ? "A,8+" : "A,\(total - 11)", book.soft["\(total)"]!)
            })
            section("Pairs", book.dealer.map { ("\($0),\($0)", book.pairs[$0]!) })
        }
        .navigationTitle("Strategy chart")
        .navigationBarTitleDisplayMode(.inline)
    }

    private func section(_ title: String, _ rows: [(label: String, codes: String)]) -> some View {
        VStack(alignment: .leading, spacing: 8) {
            Text(title).font(.title3.bold())
            Grid(horizontalSpacing: 2, verticalSpacing: 2) {
                GridRow {
                    Text("You").foregroundStyle(.secondary)
                    ForEach(book.dealer, id: \.self) { Text($0).bold() }
                }
                .accessibilityHidden(true)
                ForEach(rows, id: \.label) { row in
                    GridRow {
                        Text(row.label).bold().fixedSize().frame(width: 38, alignment: .leading)
                        ForEach(Array(row.codes.enumerated()), id: \.offset) { column, code in
                            ChartCell(code: String(code))
                                .accessibilityLabel(
                                    "\(row.label) against \(book.dealer[column]): \(book.codes[String(code)]!)"
                                )
                        }
                    }
                }
            }
            .font(.caption)
            // The grid has 11 columns, so larger text would no longer fit
            .dynamicTypeSize(...DynamicTypeSize.xLarge)
        }
    }
}

private struct ChartCell: View {
    let code: String

    private var color: Color {
        switch code {
        case "H": Color(hex: 0xF3A99F)
        case "S": Color(hex: 0xECD98A)
        case "D", "E": Color(hex: 0x93CFA9)
        case "P": Color(hex: 0xA5C4EE)
        default: Color(hex: 0xD3BFE6)
        }
    }

    private var text: String {
        ["D": "Dh", "E": "Ds", "R": "Rh"][code] ?? code
    }

    var body: some View {
        Text(text)
            .font(.caption.weight(.semibold))
            .foregroundStyle(Color.cardInk)
            .frame(maxWidth: .infinity, minHeight: 28)
            .background(color, in: RoundedRectangle(cornerRadius: 3))
    }
}
