# True Felt Revamp: Blackjack Roguelite — settled decisions (charting brief)

> This is the brief the wayfinder map was charted from (2026-08-28). Everything in it
> was decided with the user before charting. Tickets refine what this leaves open;
> where a ticket's answer contradicts this file, the ticket wins and this file should
> be amended with a pointer.

## Context

The repo is currently "True Felt — Play by the book," a Next.js blackjack trainer: pure-function engine (`app/lib/gameEngine.ts`), full basic-strategy chart (`app/lib/strategy.ts`), localStorage balance + daily bonus, emoji/CSS cards. No tests. The engine has real bugs (payout accounting nets wins to $0 and doubles losses, insurance typed but unimplemented, fresh shoe every hand, no seeded RNG, split-aces/surrender/per-hand-result issues — all verified in source).

The user wants to revamp it into a **blackjack roguelite trainer** with cute Balatro-style pixel art. Decisions made with the user:

- **Run structure**: climb **8 escalating tables** (rising min bet + bankroll target per table). Hit the target → shop → next table. Go broke (bankroll < table min) → **death** → run over. Clear table 8 → victory screen. Fixed starting bankroll; no daily bonus, no persistent balance (clean break from old economy).
- **Charms (hybrid)**: passive modifiers bought in a **between-tables shop with run bankroll** (money = HP and currency). Commons are economy/safety perks that keep real blackjack math intact; rares bend rules (2:1 blackjack etc.). **Cap: 5 held charms per run.**
- **Meta-progression**: charms are per-run (lost on death) but permanently recorded in a **collection album** — completing it is the long-term goal. Persistent profile stats too.
- **Training wheels tied to tables**: early tables = full hints with explanations (reuse strategy.ts); mid tables = mistake-flag after the fact; high tables = hint-free with post-hand review.
- **Art**: CC0 pixel/card asset pack (Kenney-style) via a pack-agnostic sprite-sheet config; code-drawn pixel UI chrome around it.

## Architecture decisions

- **Engine: rewrite** into `app/lib/engine/` (rng, shoe, hand, settlement, round) rather than patching gameEngine.ts — the money model, shoe ownership, RNG threading, and rule handling all change shape. Keep the pure/immutable style mandated by `.cursorrules`. `strategy.ts` is **reused nearly verbatim** (most valuable existing asset).
- **Money: escrow + settlement.** Engine never touches bankroll. Run layer deducts stake into escrow on deal/double/split; `settleRound` returns per-hand `totalReturn` (loss 0, push stake, win 2×, blackjack stake×(1+payout), surrender ½); bankroll += totalReturned. No signs to get wrong; fixes the current double-accounting bug by construction.
- **Insurance: removed from v1** (delete from types; a future rare charm can reintroduce it). Surrender kept, correctly gated (first decision, unsplit 2-card hand, settles only that hand).
- **Seeded RNG**: mulberry32 + string-hash seeding (~25 lines, zero-dep). `RngState` is a plain number threaded through `RunState` → deterministic runs, serializable saves, test fixtures.
- **State: Context + `useReducer`**, no new deps. Every transition is already a pure `(RunState, action) => RunState` function; reducer keeps logic out of callbacks (the source of the old bug).
- **Charm hooks**: engine stays charm-unaware. Effects are pure functions at **seven** fixed seams: `modifyRules` (rules-in per hand), `modifySettlement`/`afterSettlement` (payout-out), `modifyShopPrice`, `modifyShopOffer` (rerolls + rarity weights), `modifyHintTier`, `onTableComplete`. Registry folds held charms in acquisition order. **No seam ever touches the deal, the shoe, or the hole card** — that would make the engine charm-aware and break seeded determinism. Stateful charms declare `stateScope: "run" | "table"`; the table-advance reset clears only the table-scoped entries. *(Amended by [Charm catalog specs](issues/01-charm-catalog.md) — `modifyShopOffer`, `onTableComplete`, and `stateScope` are all forced revisions it surfaced.)*
- **Run resume: v1, at hand boundaries only** — `RunState` is JSON-safe; persist after each settlement/shop action. Mid-hand refresh returns to pre-deal state (accepted scumming loophole, noted).

## Module layout

```
app/lib/engine/    rng.ts, shoe.ts, hand.ts, round.ts, settlement.ts   (pure, tested)
app/lib/run/       run.ts, tables.ts, shop.ts, charms/{types,registry,definitions}.ts
app/lib/           persistence.ts (new key "true-felt-v1"), format.ts, strategy.ts (kept)
app/lib/sprites/   cardSheet.ts (SpriteSheetConfig: src + cell size + suit-rank → x,y map)
app/types/         game.ts (rewritten), run.ts (new)
app/context/       RunContext.tsx (useReducer; replaces GameContext.tsx)
app/               page.tsx (rebuilt landing), run/page.tsx (single route, renders by run.status), collection/page.tsx
app/components/    reuse+rework: Hand, GameTable, GameControls, StrategyHint; rebuild: BettingControls
                   new: RunHud, CharmToken, ShopScreen, DeathScreen, VictoryScreen,
                        CollectionAlbum, HandReview, TableIntro, sprites/CardSprite
```

**Deleted** (Phase 4, once unreferenced): `app/lib/gameEngine.ts`, `app/lib/storage.ts`, `app/lib/currency.ts`, `app/context/GameContext.tsx`, `app/components/CurrencyDisplay.tsx`, `app/components/DailyBonus.tsx`, `app/game/`. On first load, `localStorage.removeItem("blackjack-app-data")`.

## Key types (abbreviated)

```ts
// engine
type PlayerAction = "hit" | "stand" | "double" | "split" | "surrender";
interface RoundState { phase; playerHands: {hand; stake; fromSplit; surrendered; done}[]; activeHandIndex; dealerHand; shoe; baseBet; }
availableActions(round, rules, bankrollFree): PlayerAction[]   // single authority for UI buttons + gating
settleRound(round, rules): Settlement  // per-hand outcomes preserved; honors blackjackPayout

// run
type HintTier = "full" | "mistake-flag" | "review-only";
interface TableConfig { index; name; minBet; maxBet; targetGainUnits; completionBonusUnits; hintTier; rules; hasShopAfter; }
// targetGainUnits: a GAIN over the table's entry bankroll, in units (1 unit = minBet) --
// not an absolute bankroll figure. Amended by issues/02-table-ladder-economy.md:
// an absolute target lets a lucky run snowball, a ratio rubber-bands it away.
interface RunState { seed; rngState; status: "at-table"|"shop"|"dead"|"victory"; tableIndex; bankroll;
  charms: CharmId[] /* max 5 */; charmState; shoe; round: RoundState|null; lastHand; handHistory; shop; stats; }

// charms
interface CharmDef { id; name; rarity: "common"|"uncommon"|"rare"|"legendary"; description; spriteRef; basePrice;
  stateScope?: "run" | "table";
  effects: { modifyRules?; modifySettlement?; afterSettlement?; modifyShopPrice?;
             modifyShopOffer?; modifyHintTier?; onTableComplete? }; }
```

Engine fixes folded into the rewrite: rules always explicit (no silent DEFAULT_RULES fallback — fixes S17 override bug), split aces one card + no resplit, `isBlackjack` excludes post-split 21s, per-hand results, persistent shoe with penetration (default 0.75) reshuffled between hands, dealer skips drawing when all hands bust/surrendered.

## Content (v1)

- **Tables**: 8 static `TableConfig`s, all S17 in v1 (strategy chart is S17; H17 deferred). Start bankroll $200; the ladder runs **Sawdust Joint (min $5 / target $250 / `full`)** through **Whale Room (min $200 / target $4,450 / `review-only`)**. Full 8-row table, betting rules, death check and run bookends: [Table ladder & run economy](issues/02-table-ladder-economy.md). *(Amends this file: T1's target is $250 not $300 — $300 is a 33% first-table death rate; the final target is $4,450 not $5,000; and each table pays a **completion bonus of 5× its minimum** before the Shop opens, which is new.)*
- **Units**: the run economy is denominated in **units**, where 1 unit = the current table's minimum bet. Bets are whole units, 1–5; `maxBet` is always `5 × minBet` and additionally bankroll-capped. Rebet carries the unit count, not the dollar amount. Bet-scaled charm payouts (Piggy Bank 20u, Study Notes 40u) read directly in units.
- **Charms**: **17** starter set (the "16" here was a miscount of this list) — 8 common (Lucky Penny, Piggy Bank, Coupon Book, Beginner's Charm, Worn Horseshoe, Tip Jar, Cushion, Chip Polish), 5 uncommon (Double Agent, Split Decision, White Flag, Study Notes, Rabbit's Foot), 3 rare rule-benders (Golden Ace 2:1 BJ, **Ace in the Hole**, Second Wind), 1 legendary (Phoenix Feather — once-per-run death save). **Five-Card Charlie is cut from v1** — it needs a mid-round terminal condition in the engine, so it is parked in [future-charm-ideas.md](future-charm-ideas.md); Ace in the Hole replaces it. Full effects, seams, state scopes, and prices: [Charm catalog specs](issues/01-charm-catalog.md). Commons never alter the rules of play, so the Book stays correct while they are held.
- **Shop**: 3 slots, rarity-weighted (~60/28/10/2), excludes held charms, prices scale ~1.5×/table, paid reroll.
- **Strategy additions**: thin `getOptimalAction(hand, dealerUp, availableActions)` wrapper that downgrades illegal recommendations (double→hit/stand line, etc.) so accuracy tracking is fair; add late-surrender lines (16 v 9/10/A, 15 v 10).

## Testing (vitest, new)

Add `vitest` devDep only (node env, no jsdom in v1); `vitest.config.ts` with `@/*` alias; `"test": "vitest run"`. Test order matches build order: settlement (all outcomes × payouts, conservation), round (seeded fixtures: naturals, S17, split aces, action gating), rng/shoe (determinism, penetration), run (escrow conservation, advance/death/victory), charms (each hook, stacking, per-table reset), shop (deterministic rolls, pricing), strategy spot-checks (~30 canonical cells).

## Phases (each independently verifiable)

1. **Test rig + engine** — vitest; `app/lib/engine/` complete with tests green. Old app untouched and still runs. *Verify: `npm test`, `npm run build`.*
2. **Run layer** — run/tables/charms/shop, headless. *Verify: tests incl. a scripted seeded full-run-through.*
3. **Persistence** — `persistence.ts`, old-key removal, save/load round-trip tests.
4. **Wire-up** — `RunContext` reducer, `/run` route with existing components + minimal text HUD/shop/death; rebuild `/`; delete legacy files. *Verify: play a full run in browser (win money, buy charm, die, collection persists); clean build.*
5. **Screens + hint tiers** — Shop/Death/Victory/TableIntro/CollectionAlbum/HandReview; hint-tier switching. *Verify: manual pass per tier.*
6. **Pixel art pass** — pick + license-verify CC0 pack (candidates: Kenney "Playing Cards Pack"/"Boardgame Pack" — CC0, cards + chips; scaled with `image-rendering: pixelated`; or an itch.io CC0 pixel deck — verify license on page). `CardSprite` from `SpriteSheetConfig`, with the existing CSS card renderer as fallback so the game never blocks on art. Palette tokens + Press Start 2P headings in `globals.css`, chunky box-shadow bevels, 44px touch targets. *Verify: visual pass, mobile viewport, fallback still works.*
7. **Balance + polish** — seeded simulation harness (auto-play basic strategy over N runs) to tune table targets/charm prices; animations; sound behind a setting.

## Risks / notes

- **Variance vs. −0.5% EV**: untuned, most runs die to math. Phase 7 simulation is the mitigation; treat targets/prices as tunable data. **[Table ladder & run economy](issues/02-table-ladder-economy.md) reduced this risk to one number**: because the bankroll carries across tables and the death floor is small beside it, a run is a single gambler's-ruin walk, so the driftless run win rate is exactly `start ÷ final target` and is *invariant to bet size*. $200 → $4,450 sets a 4.5% floor; completion bonuses and charm drift are the only things that lift it. The tuning dial is the final target — the intermediate rows are pacing, not difficulty. **Balance posture set by [Charm catalog specs](issues/01-charm-catalog.md): charms are deliberately EV-positive and difficulty lives in the table targets and death floor, not in the charm math** — eight targets are a smaller tuning space than seventeen percentages, and a charm the player cannot feel is not worth one of five slots.
- Rule-bending charms subtly shift true optimal play; the trainer still teaches book basic strategy — document "optimal = book."
- H17 tables deferred until the chart supports them (would flag correct plays as mistakes).
- Asset license must be verified on the pack page at download time; sprite config makes the pack swappable.
- Conventions from `.cursorrules` (double quotes, semicolons, PascalCase, pure engine, immutability, mobile-first) still apply; `.cursorrules` itself should be updated in Phase 4 to describe the roguelite economy.
