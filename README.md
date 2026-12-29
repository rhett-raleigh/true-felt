# True Felt

Learn blackjack by the book. Three parts, on the web and as a native iOS app:

- **Learn**: short lessons on the rules, plus the full basic strategy chart.
- **Practice**: one hand at a time. Pick a move and see if it's the right one.
- **Play**: full rounds against the dealer with free chips and optional hints.

Chips aren't real money and there's nothing to buy or upgrade. Progress is saved on the device; there's no backend.

## Table rules

6 decks, dealer stands on all 17s, blackjack pays 3 to 2, double after split, up to four hands, split Aces get one card each, late surrender, no insurance.

## Web

```bash
npm install
npm run dev        # http://localhost:3000
npm test
npm run typecheck
npm run lint
```

## iOS

Needs Xcode and [XcodeGen](https://github.com/yonaskolb/XcodeGen). The Xcode project is generated, so make project changes in `ios/project.yml`.

```bash
cd ios
xcodegen generate
open TrueFelt.xcodeproj
```

To run it on your own iPhone, pick your team under Signing & Capabilities, or set `DEVELOPMENT_TEAM` in `project.yml` so it survives regenerating.

## How the two apps stay the same

- `shared/strategy.json` (chart and explanations) and `shared/lessons.json` are read by both apps.
- The rules engine exists twice: `app/lib/gameEngine.ts` and `ios/TrueFelt/Core/Round.swift`. After changing rules or strategy, run `npm run fixtures`, then the iOS tests. They replay what the web engine did and fail on any difference.
- `npm run icons` generates every web and iOS icon from `public/favicon.svg`.
