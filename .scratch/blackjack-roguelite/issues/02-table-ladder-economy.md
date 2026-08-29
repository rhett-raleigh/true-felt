# Table ladder & run economy

Type: grilling
Status: resolved

## Question

Only three of the eight tables are sketched in [spec.md](../spec.md) ("e.g. T1 min $5 /
target $300 … T8 min $200 / target $5000"). Decide the full first-pass ladder and the
betting rules around it:

- All 8 `TableConfig`s: name, minBet, maxBet, targetBankroll, hintTier, hasShopAfter.
  (Rules are S17 across the board in v1 — settled.)
- The hint-tier boundaries: which tables are `full`, which `mistake-flag`, which
  `review-only`.
- Confirm start bankroll $200 against T1's min/target, and define the death check
  precisely (bankroll < current table's minBet at bet time — what about mid-shop?).
- Betting UX rules the engine needs: bet increments (chip denominations?), rebet
  default, whether max bet is table max or bankroll-capped, double/split allowed only
  when free bankroll covers the added stake (escrow model).
- A named difficulty intent (e.g. "a competent basic-strategy player should clear T4
  more often than not") that the simulation ticket can test against — the numbers here
  are first-pass and explicitly tunable.

Resolution is the 8-row table plus the betting rules, appended here and folded into
the spec.

## Note from [Charm catalog specs](01-charm-catalog.md) (resolved)

That ticket set the balance posture and it lands squarely on this one: **charms are
deliberately EV-positive and all counter-pressure lives in the table targets and the
death floor.** Lucky Penny alone is roughly +4.3% EV against a −0.5% house edge, and
Cushion about +7.2%. The ladder decided here is what makes runs losable — the charm
percentages will not be walked back to help.

Two dependencies to sanity-check while deciding the ladder:

- Charm prices are pinned to **start $200 / T1 target $300 / ~1.5× per table**
  (commons $50–75, uncommons $100–140, rares $220–260, legendary $400). At the T1 shop
  that buys exactly one common. Re-scaling the ladder re-scales those prices.
- Two charms pay **bet-scaled table-completion bonuses** (Piggy Bank +20× the table
  minimum, Study Notes +40×), so every table's `minBet` is also a payout multiplier,
  not just a floor. Steep minBet growth compounds them.

## Settled before this ticket was worked: hands per table stay unbounded

Raised by the user during the [Charm catalog specs](01-charm-catalog.md) session:
*"Each table should be 3 hands, as it's written it seems like 1 hand."* The premise was
a misreading — the spec never says one hand; it
says a table ends when the bankroll target is reached, with hands unbounded. Making a
table a fixed 3-hand budget (the Balatro shape: reach the score within N hands) was
therefore a proposed change, and it was **considered and declined**.

**Why declined:** eight tables × 3 hands is a **24-hand run**, roughly 24–35 strategy
decisions per attempt, and tables 1–2 are the `full` hints tier — so a player would get
about **six coached hands in an entire run** before the training wheels come off. That
is too thin to teach basic strategy, which is the app's reason to exist. The roguelite
shape is not worth buying at that price.

**So: a table ends when its bankroll target is reached, with no bound on hands.** Do not
re-open this while deciding the ladder; it is an input, not an open question. If a
future version wants a hand budget, the honest place to put it is a per-table *maximum*
generous enough to preserve practice volume, decided against measured hands-per-table
from the survivability simulation rather than picked up front.

## Answer

### The governing identity

The bankroll carries across tables and the death floor (the table minimum) is small
next to it, so **a run is not eight challenges — it is one gambler's-ruin walk** from
the starting bankroll to the final target. For a driftless walk with no injections:

> **run win rate = start ÷ final target**, exactly — and it is *invariant to bet size*.

Bet size sets only how many hands the climb takes, never whether it succeeds. The
intermediate tables are checkpoints on one walk: they decide where the Shop opens and
where the death screen says you died, but they add no difficulty of their own.

Three consequences drove every number below:

1. The spec's $200 → $5000 is a 25× climb, so **~4% is its hard floor**. Charm drift and
   completion bonuses are the only things that lift it. Charm EV is not flavour — it is
   load-bearing, exactly as [Charm catalog specs](01-charm-catalog.md) intended.
2. A token minimum is a pacing bug. At $5 a hand, climbing $200 → $300 is a **~300-hand
   grind**; at $50 it is ~3 hands. Hands-per-table is set by bet-size-relative-to-gap, so
   the minimum has to be a real fraction of the bankroll.
3. Shop spending lowers the next table's entry bankroll and therefore *directly* raises
   its difficulty. Buying a $60 common at T1 moves T2 from 1.5× to ~1.96× — 67% survival
   to 51%. Balatro pays a blind reward for precisely this reason; True Felt had none.

### The unit

**1 unit = the table's minimum bet.** Every bet, target, bonus and charm payout in the
run economy is denominated in units. Bets are whole units, 1–5; `maxBet` is always 5u.
This makes Piggy Bank's "20× the table minimum" read as *20 units*, keeps the bet
selector legible on mobile, and makes an illegal bet unrepresentable.

### The ladder

Gaps hold at ~9–11 units throughout, so pacing stays even while the **survival ratio
ramps 0.80 → 0.60**: early tables forgive, late tables bite. Hand counts are at 2-unit
bets (diffusion estimate, `(gap / 1.14·bet)²`; [Survivability
simulation](04-survivability-simulation.md) measures them properly).

| # | Name | min (1u) | max (5u) | gap | target | bonus (5u) | ~hands | hintTier | hasShopAfter |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Sawdust Joint | $5 | $25 | 10u ($50) | $250 | $25 | ~19 | `full` | yes |
| 2 | Riverboat | $10 | $50 | 8u ($80) | $330 | $50 | ~12 | `full` | yes |
| 3 | Downtown Pit | $15 | $75 | 9u ($135) | $465 | $75 | ~16 | `mistake-flag` | yes |
| 4 | The Strip | $25 | $125 | 9u ($225) | $690 | $125 | ~16 | `mistake-flag` | yes |
| 5 | High Limit | $40 | $200 | 9u ($360) | $1,050 | $200 | ~16 | `mistake-flag` | yes |
| 6 | The Salon | $60 | $300 | 10u ($600) | $1,650 | $300 | ~19 | `review-only` | yes |
| 7 | Private Table | $100 | $500 | 10u ($1,000) | $2,650 | $500 | ~19 | `review-only` | yes |
| 8 | Whale Room | $200 | $1,000 | 9u ($1,800) | $4,450 | — | ~16 | `review-only` | no |

Survival ratio per table (`entry ÷ target`) ramps **0.800 → 0.596**, monotonically. The
**gap is the authored value**; the target column is `entry + gap` at nominal entry and is
shown only for reading the ladder at a glance — in play it is recomputed from the
bankroll actually carried in. Rules are S17 on every row.

The ladder reproduces the spec's own anchors — **T1 min $5 and T8 min $200 land
exactly** — which is mild evidence the shape is right. Two deliberate departures:

- **T1 target is $250, not $300.** $300 is a 33% death rate on the first table, which
  reads as unfair rather than hard, and the player is naked there. $250 is 20%.
- **Final target is $4,450, not $5,000** — a consequence of the ramp, not a separate
  choice.

Total nominal run length: **~132 hands**, against the 24 that
[Charm catalog specs](01-charm-catalog.md) rejected as too thin to teach basic strategy.

### Targets are authored as a fixed gain, not an absolute

`TableConfig.targetBankroll` becomes a **gain in units** over the table's entry
bankroll: "Table 3: clear +9 units." Three flavours were weighed for how a table's
target should propagate when the bankroll arrives off-nominal:

- **Ratio of entry** (`target = entry × ρ`): survival is exactly `1/ρ` no matter what.
  Perfectly self-correcting, but pure rubber-banding — a hot table earns you nothing.
  Initially recommended, then **rejected** on that cost.
- **Fixed gap** (chosen): overshoot becomes cushion, shop spend raises difficulty.
- **Absolute target** (the spec's original): overshoot shortens the next climb, so a
  lucky run snowballs.

Fixed gap keeps the self-correction pointing the right way — spending at the Shop makes
the next table genuinely harder, which is the trade — without nullifying a good run.

### Completion bonus: 5× the table minimum

Completing a table pays **5u**, before the Shop opens. This deliberately covers only
about *half* a common at that table's prices, and that half-measure is the point.

[Charm catalog specs](01-charm-catalog.md) prices a common at ~$50 against a $200 start
— about **10 units** — while a whole table's climb is only ~10 units. So a bonus sized
to "cover one common" would hand back an entire table's progress and flatten the ladder.
**Buying a charm must still cost real progress**; that is the roguelite trade ticket 01
already priced in, and a bonus that fully absorbs it deletes the decision.

5u also keeps Piggy Bank (20u) reading as *4× a normal reward* rather than a rounding
error, and Study Notes (40u) as 8×.

### Betting rules

- **Increments**: whole units only. The selector is five unit stamps (1u–5u), each
  labelled with its dollar value; an illegal bet is unrepresentable.
- **Cap**: `min(maxBet, bankroll)`. Max is `5 × minBet` and *also* bankroll-capped —
  all-in is legal and dramatic.
- **Rebet**: carries the **unit count**, not the dollar amount, across hands *and*
  across tables. "I bet 2 units" survives the ladder.
- **Double / split**: gated by free bankroll under the escrow model already settled in
  the spec — `availableActions(round, rules, bankrollFree)` stays the single authority.

### Death check

- Evaluated **immediately after Settlement**, so `afterSettlement` charms (Second Wind,
  Phoenix Feather) get first refusal, per [Charm catalog specs](01-charm-catalog.md).
- Fires when `bankroll < currentTable.minBet` and the target is not yet reached.
- **The Shop can never kill you.** A purchase is refused if it would leave the bankroll
  below the next table's minimum. The invariant worth defending is that **death is only
  ever caused by losing a hand** — it keeps the death screen honest and stops a
  UI-driven suicide. The floor is 1 unit; a fatter buffer would be paternalistic about a
  choice that is legitimately the player's.

### Run bookends

- **No Shop before T1.** The player arrives naked, which is why T1 is the gentlest rung.
- **No Shop after T8** — reaching the target is Victory.
- **No starting charm.** One was considered: at 80% T1 survival the math no longer needs
  it, and "earn your first charm" is a better opening beat than "here is a charm."
  Parked as a lever for [Meta-progression & collection rules](06-meta-progression-collection.md)
  if playtests find T1 inert.

### Difficulty intent (the statement [Survivability simulation](04-survivability-simulation.md) tests)

> *A competent book player who buys sensibly clears **Table 4** in **≥60%** of runs and
> completes the full run in **20–30%**; **Table 1** death is **≤20%**.*

The 4.5% driftless floor is a **floor, not an estimate** — bonuses and charm drift both
lift it, and neither is in that number. Ticket 04 measures the real rate.

**The dial to turn** is now explicit: desired driftless rate = `start ÷ final target`.
If the simulation comes back too harsh, lower the final target (or raise the start);
if too easy, raise it. The intermediate rows are pacing, not difficulty.

**Ticket 04 should specifically test the degenerate line: never shop, bank every bonus.**
A player who skips the Shop entirely keeps 5u/table of pure drift and takes no
entry-bankroll hit — if that beats buying charms, the bonus is too large or charm prices
are too high.

### Considered and declined

- **Escalating minimums within a table** (poker-tournament blind levels) — a real answer
  to the min-bet grind, but too much machinery for v1 and it would make Piggy Bank's
  payout ambiguous.
- **A wide betting band.** 5u is narrow on purpose. It was tempting to allow more,
  since a generous max is *not* exploitable — for a fair game ruin probability is
  strategy-invariant, and once charms make the game superfair, **timid play genuinely
  maximises survival**, so the mathematically correct line is also the high-volume line
  the trainer wants. The band is narrow for pacing and legibility, not to close a hole.
