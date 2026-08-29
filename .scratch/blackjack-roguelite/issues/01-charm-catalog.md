# Charm catalog specs

Type: grilling
Status: resolved

## Question

The 16 starter charms are named with rarities in [spec.md](../spec.md) but only four
have any effect described (Golden Ace 2:1 blackjack, Five-Card Charlie, Second Wind,
Phoenix Feather death save). Pin down, for **each** of the 16:

- The exact player-facing effect and its numbers (e.g. what does Lucky Penny actually
  do, and by how much?).
- Which hook(s) implement it — `modifyRules`, `modifySettlement`, `afterSettlement`,
  `modifyShopPrice`, `modifyHintTier` — and what `charmState` it needs, if any.
- Its `basePrice`, sanity-checked against the run economy (start $200, prices scale
  ~1.5×/table).
- Stacking/ordering semantics where two charms touch the same seam (registry folds in
  acquisition order — confirm that's right for every pair that interacts).

Watch for a charm whose described effect **cannot** be expressed through the five
hooks (e.g. anything that must intercept the deal, the shoe, or a player decision) —
that's a forced revision of the hook seams and should be surfaced, not worked around.
Also decide the interplay between Second Wind and Phoenix Feather (both touch death),
and what "death save" concretely restores.

Resolution is a complete 16-row charm table (effect, hooks, state, price, notes)
appended here and folded into the spec.

## Answer

**17 charms, not 16** — the spec's prose miscounted its own list (8 + 5 + 3 + 1 = 17).
Nothing was missing; the count was wrong. **Five-Card Charlie is cut** and replaced by
**Ace in the Hole** (see "Forced revisions" below). The final catalog needs **zero
engine changes**: every effect lands on a run-layer seam.

Prices are the T1 shop base, scaling ~1.5×/table. They are placeholder data for the
survivability simulation to move, not constants to defend.

### The catalog

| # | Charm | Rarity | Effect | Seam(s) | State | Price |
|---|---|---|---|---|---|---|
| 1 | Lucky Penny | common | Winning hands return +10% of stake | `modifySettlement` | — | $60 |
| 2 | Piggy Bank | common | Table completed → +20× the table minimum | `onTableComplete` | — | $70 |
| 3 | Coupon Book | common | Shop prices −25% | `modifyShopPrice` | — | $50 |
| 4 | Beginner's Charm | common | Hint tier up one step; `review-only` reaches `mistake-flag` only, never `full` | `modifyHintTier` | — | $55 |
| 5 | Worn Horseshoe | common | Pushes return stake +25% | `modifySettlement` | — | $60 |
| 6 | Tip Jar | common | Dealer busts → winning hands return +15% of stake extra | `modifySettlement` | — | $65 |
| 7 | Cushion | common | Losing hands return 15% of stake | `modifySettlement` | — | $75 |
| 8 | Chip Polish | common | +1 free reroll each shop | `modifyShopOffer` | — | $50 |
| 9 | Double Agent | uncommon | Won doubles return 2.5× the doubled stake instead of 2× | `modifySettlement` | — | $120 |
| 10 | Split Decision | uncommon | Resplit to 4 hands; double-after-split forced on | `modifyRules` | — | $110 |
| 11 | White Flag | uncommon | Surrender forced available; returns ¾ of stake instead of ½ | `modifyRules` + `modifySettlement` | — | $100 |
| 12 | Study Notes | uncommon | Table completed at ≥90% Book accuracy → +40× the table minimum | `onTableComplete` | table | $130 |
| 13 | Rabbit's Foot | uncommon | Shop rarity weights 60/28/10/2 → 40/33/22/5 | `modifyShopOffer` | — | $140 |
| 14 | Golden Ace | rare | Blackjack pays 2:1 (`blackjackPayout` 2.0) | `modifyRules` | — | $240 |
| 15 | Ace in the Hole | rare | Any winning hand totalling 21 pays at the blackjack rate | `modifySettlement` | — | $220 |
| 16 | Second Wind | rare | Once per table, top up to the table minimum instead of dying | `afterSettlement` | table | $260 |
| 17 | Phoenix Feather | legendary | Once per run, restore to 20× the table minimum on death | `afterSettlement` | run | $400 |

### Forced revisions this ticket surfaced

1. **`charmState` needed two scopes.** The spec's "reset per table" would have recharged
   Phoenix Feather every table. Resolved: `CharmDef` declares `stateScope: "run" |
   "table"`, and the table-advance reset clears only the table-scoped entries. Keeps the
   state shape flat and JSON-safe for resume, and puts the scope next to the effect that
   needs it.
2. **Two seams were missing.** Piggy Bank and Study Notes fire on table completion;
   Chip Polish and Rabbit's Foot modify the shop *offer* rather than its price. Added
   `onTableComplete` and `modifyShopOffer` — both pure, both run-layer, so the engine
   stays charm-unaware. Seven hooks total.
3. **Five-Card Charlie could not be expressed at all.** A Charlie is a mid-round terminal
   condition: by settlement time the dealer has already drawn, so no payout modifier can
   reach it. It needed `rules.charlieAt` plus a terminal check inside the round loop.
   Cut from v1 rather than growing Phase 1; parked in
   [future-charm-ideas.md](../future-charm-ideas.md) with its blocker written down.
4. **Standing prohibition adopted:** no charm seam ever touches the deal, the shoe, or
   the hole card. That would make the engine charm-aware and break seeded determinism.
   Consequence: Study Notes is a *reward* charm, never a peek charm.

### Semantics

- **Commons never alter the rules of play.** They act only on Settlement, the Shop, or
  the Hint Tier, so the Book stays correct while they are held. Rule-bending begins at
  uncommon. This is now part of the definition of **Charm** in `CONTEXT.md`.
- **Stacking**: the registry folds in acquisition order for determinism, but effects are
  shaped so order rarely matters. Settlement bonuses are percentages *of the hand's
  stake*, summed — never multipliers on the return. Shop price multiplies but floors at
  **25% of base**. Hint tier clamps at `full` and moves **one step maximum** however many
  charms upgrade it.
- **Death saves**: at most one fires per death event, cheaper first. Second Wind buys one
  more hand; Phoenix Feather buys a second life. A player holding both gets two distinct
  rescues rather than one wasted overlap.
- **Golden Ace × Ace in the Hole** is the marquee synergy: Golden Ace raises the
  blackjack rate to 2:1, and Ace in the Hole pays *every* 21 at that rate. Ace in the
  Hole deliberately pays post-split 21s, which the engine otherwise excludes from
  `isBlackjack` — that is the bend, and it is rare-tier.
- **Only three charms are stateful** (Study Notes, Second Wind, Phoenix Feather). Every
  stateful charm is a resume-correctness surface; streak and counter charms are parked
  for the first content drop.

### Balance posture (constrains tickets 02 and 04)

These numbers are **deliberately EV-positive and far from calibrated**. The house edge is
about −0.5% of stake per hand; Lucky Penny alone is roughly +4.3% EV, and Cushion is
about +7.2% (losses are the most frequent branch, so loss-refund charms are the strongest
per percentage point).

That is the intended posture: **charms are openly broken, and difficulty lives in the
table targets and the death floor, not in the charm math.** Eight table targets are a far
smaller tuning space than seventeen percentages, and a charm the player cannot feel is
not worth one of five slots. [Table ladder & run economy](02-table-ladder-economy.md) and
[Survivability simulation](04-survivability-simulation.md) own the counter-pressure.

Table-completion bonuses are **bet-scaled, not bankroll-scaled**, so they do not compound
with the player's own success — they stay relevant at Table 8 and act as a lifeline when
the bankroll is scraping the floor rather than a multiplier when it is already safe.

### Assumption this answer rests on (confirmed)

Every number above assumes **a table runs as many hands as it takes to reach its
target** — the spec's model, where hands per table is unbounded. A steer to make a table
a fixed 3 hands was raised and **declined** (reasoning in
[Table ladder & run economy](02-table-ladder-economy.md)), so this answer stands
unconditionally. No charm in the catalog needs revisiting on that account.
