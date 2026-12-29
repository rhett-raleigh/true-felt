import SwiftUI

@main
struct TrueFeltApp: App {
    @State private var profile = Profile()

    var body: some Scene {
        WindowGroup {
            RootView()
                .environment(profile)
        }
    }
}

struct RootView: View {
    private enum Section: String {
        case learn, practice, play
    }

    @AppStorage("selectedTab") private var section = Section.learn

    var body: some View {
        TabView(selection: $section) {
            Tab("Learn", systemImage: "book", value: Section.learn) { LearnView() }
            Tab("Practice", systemImage: "target", value: Section.practice) { PracticeView() }
            Tab("Play", systemImage: "suit.spade.fill", value: Section.play) { PlayView() }
        }
    }
}
