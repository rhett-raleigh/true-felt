# Survivability simulation — measured findings

Harness for [Survivability simulation](../issues/04-survivability-simulation.md).
Throwaway by design: Phase 7 builds the real one. Zero deps, seeded, deterministic.

```
node edge.mjs        # house edge of the base ruleset + per-charm EV lift
node check.mjs   N   # the correctness check: reproduce the analytic baseline
node control.mjs     # T1 in isolation vs a pure coin-flip control
node measure.mjs N   # the four things ticket 04 asked to measure
node tune.mjs    N   # shop-floor and buys-per-shop sweeps
node ladders.mjs N   # start bankroll / T1 gap / starting charm / late-gap sweeps
node floors.mjs  N   # death-floor sweeps
node search.mjs  N   # search for a ladder meeting all three intent numbers
node report.mjs  N   # the headline table
```

`run.mjs` holds the ladder and catalog from tickets 01/02; `engine.mjs` is the
blackjack engine (6 decks, S17, no DAS, split-to-2, no surrender, BJ 3:2 — the base
implied by ticket 01, where Split Decision "forces DAS on" and White Flag "forces
surrender available").

---

## 0. The harness had a bug, and it was the one the spec's escrow model exists to prevent

First pass reported 99.9% T1 survival against an analytic 79.6%. The cause: `playRound`
gated doubles and splits against free bankroll, but the caller only ever deducted the
*initial* bet — so the extra stake on a double or split was never taken out of the
bankroll while the payout was made on the full doubled stake. A free extra unit on ~12%
of hands, worth roughly +12% EV.

This is precisely the double-accounting class of bug the spec's escrow model is designed
to make unrepresentable, and it is worth noting that a from-scratch harness written
against the spec still reproduced it. **Phase 7's harness must assert stake conservation
per round** (`bankroll_before == bankroll_after - returned + staked`), not just eyeball
the curves.

## 1. Correctness check — passed

Run first, as the ticket insists, before any finding.

| control | T1 survival | run win rate |
|---|---|---|
| pure coin flip through the ladder logic | 0.797 (analytic 0.796) | — |
| blackjack, rebated to EV≈0 (driftless), no charms/bonuses, 1u / 2u / 5u | 0.787 / 0.779 / 0.772 | 3.82% / 3.64% / 3.24% |
| analytic (ticket 02) | 0.800 | 4.49% |

Per-table, driftless, no bonuses: measured `0.787 0.744 0.696 0.661 0.643 0.620 0.608 0.585`
against analytic `0.800 0.758 0.710 0.674 0.657 0.636 0.623 0.596`. Uniformly ~1.5–2%
low, for a known reason: the death barrier is the table minimum, not zero, and runs
that die end at an average bankroll of **$2.65** rather than $0, so the effective
down-distance is slightly shorter than the formula assumes. The identity is confirmed,
including its bet-invariance.

**So the ladder logic is right, and everything below is a finding about the design.**

## 2. The base house edge is −0.585%, not −0.5%

4M hands, base ruleset: **−0.5853% per initial bet**, −0.5239% per dollar staked.
Double rate 9.5%, split rate 2.2%. The spec's "about −0.5%" is close but slightly
optimistic; the difference comes from no-DAS and split-to-2, both implied by ticket 01's
charm descriptions rather than stated outright. **The base ruleset should be written
down explicitly in the spec** — three charms (Split Decision, White Flag, Golden Ace)
are defined as deltas against it, so it cannot stay implicit.

Per-charm EV lift (per initial bet), against ticket 01's estimates:

| charm | measured | ticket 01 said |
|---|---|---|
| Cushion | **+7.89%** | ~+7.2% |
| Double Agent | +5.23% | — |
| Lucky Penny | **+4.52%** | ~+4.3% |
| Tip Jar | +4.06% | — |
| Ace in the Hole | +3.44% | — |
| Worn Horseshoe | +2.36% | — |
| Golden Ace | +2.27% | — |
| White Flag | +1.16% | — |
| Split Decision | **+0.18%** | — |
| Golden Ace + Ace in the Hole together | **+9.14%** | "the marquee synergy" |

Two notes for ticket 01. **Split Decision is +0.18% — a rounding error on a −0.585%
game, at an uncommon price of $110.** By its own standard ("a charm the player cannot
feel is not worth one of five slots") it does not currently earn its slot. The Golden
Ace × Ace in the Hole synergy is real and is the strongest pair in the catalog.

## 3. The ladder as authored misses the intent badly

Intent (ticket 02): *clear T4 in ≥60% of runs, complete the run in 20–30%, T1 death ≤20%.*

| config | T1 death | clear T4 | win run | hands | per-table survival T1..T8 |
|---|---|---|---|---|---|
| **as authored** (shop floor 1u, greedy) | 23.1% | **11.9%** | **10.1%** | 124 | 0.77 0.45 0.46 0.75 0.92 0.97 0.98 0.97 |
| never shop, bank every bonus | 22.9% | 29.0% | 6.3% | 209 | 0.77 0.74 0.72 0.70 0.70 0.69 0.68 0.66 |
| authored + shop floor 10u, 1 buy/shop | 22.9% | 35.6% | 26.4% | 178 | 0.77 0.75 0.77 0.80 0.86 0.92 0.97 0.97 |

(N = 100,000 runs per row, 2-unit bets.)

## 4. The single most broken thing is the Shop's 1-unit purchase floor

Ticket 02: *"The floor is 1 unit; a fatter buffer would be paternalistic about a choice
that is legitimately the player's."*

Measured, that floor is lethal. A greedy shopper at the first Shop holds ~$275 and is
offered three charms at $50–75; it buys three and walks into Table 2 with ~$90, facing
an $80 climb off a $10 floor. **42.4% of all runs die at Table 2** — T2 survival
collapses to 0.45 against an authored 0.758.

Nothing else in the economy is doing this. Two guards fix it with no change to any
price, bonus, or target:

| shop guard | win rate | T2 survival |
|---|---|---|
| floor 1u, unlimited buys (**as authored**) | 10.1% | 0.45 |
| floor 1u, max 1 buy per shop | 20.2% | 0.69 |
| floor 10u, max 1 buy per shop | **26.4%** | 0.76 |
| floor 20u, max 1 buy per shop | 18.9% | 0.77 (starves the player of charms) |

**This answers the degenerate-line question ticket 02 flagged as "the single most likely
way the economy is broken", and inverts it.** Never-shopping (6.3%) is far *worse* than
buying at a sane floor (26.4%) — so the completion bonus is not too large and the charm
prices are not too high. But never-shopping *beats* buying at the authored floor
(6.3% vs... well, on clearing T4: 29.0% vs 11.9%). The economy is broken by the
**purchase guard**, not by its numbers.

The invariant ticket 02 wanted to defend — "death is only ever caused by losing a hand"
— is preserved by a fatter floor. It is arguably *better* defended: at a 1-unit floor
the Shop does not kill you on the spot, it just guarantees you die two hands later.

## 5. Ticket 02's stated tuning dial does not work

Ticket 02: *"The dial to turn is now explicit: desired driftless rate = start ÷ final
target. If the simulation comes back too harsh, lower the final target; if too easy,
raise it."*

Measured, the final target is **not a dial at all**:

| T5–T8 gaps | final target | win rate |
|---|---|---|
| ×1 | $4,450 | 26.3% |
| ×2 | $8,210 | 26.9% |
| ×3 | $11,970 | 27.1% |
| ×4 | $15,730 | 27.5% |

Nearly quadrupling the climb does not move the win rate; it only adds ~110 hands.

The reason is that the governing identity is **conditional on the walk being driftless**,
and the walk is driftless only on Table 1, before the first Shop. A player holding 2–3
charms carries +12–15% EV per hand. A strongly positively-drifting walk reaches *any*
finite target almost surely — the target sets how long it takes, not whether it happens.
Survival past the first shop is set almost entirely by the distance down to the ruin
barrier, and the barrier (the table minimum) is tiny beside the bankroll.

This does not overturn ticket 02's identity, which is correct as stated and was
reproduced in §1. It overturns the **inference** drawn from it — that the final target
is therefore the tuning dial. It is the dial for an uncharmed run and for nothing else.

## 6. The dials that actually work

1. **Table 1's conditions.** T1 is the only table played at the raw house edge, so it is
   the only one the ladder's own ratios describe. It is also stuck: no shop knob touches
   it, and T1 death sat at 23% across every shop configuration tested.
   Start $200→$250 / $300 / $400 → T1 death 19.5% / 17.1% / 14.2%.
   T1 gap 10u→8u / 7u / 5u → 19.6% / 17.7% / 14.0%.
   A starting charm (ticket 02 parked this as a lever for ticket 06): Worn Horseshoe
   16.3%, Lucky Penny 11.6%, **Cushion 3.9%**.
2. **The Shop purchase floor** (§4).
3. **The late tables' minimum bet — the death floor.** The only thing that threatens a
   charmed player, because it is the only term that raises the ruin barrier relative to
   the bankroll. T5–T8 minimum ×6 at constant dollar gaps drops the win rate 26.5% →
   16.8% and T5 survival 0.85 → 0.64.

## 7. Deaths cluster early, not late — the ramp is inverted

Ticket 04 asked whether deaths skew late as intended. They do not.

Authored ladder with the shop floor fixed, survival by table:
`0.77 0.75 0.77 0.80 0.86 0.92 0.97 0.97` — **monotonically increasing**, against an
authored ramp of `0.800 → 0.596` that falls. 66% of all deaths happen on T1–T3.

Charm drift accumulates faster than the ladder's survival ratios tighten, so every table
is easier than the one before it. Empirically, once charms are held,
**win rate ≈ 0.74–0.87 × clear-T4 rate** (vs 0.215 for a never-shop run). The intent
asks for 25/60 = 0.42. That ratio lies between the two regimes and is reachable only by
deliberately making the back half bite — i.e. by the death floor of §6.3.

**The three intent numbers are not simultaneously satisfiable on the authored ladder**,
at any setting of targets or prices. One of the three has to move, or the ladder's shape
does.

## 8. Hands per table — ticket 02's estimate is ~4× low on T1, and the tail is brutal

Ticket 02 estimated `19/12/16/16/16/19/19/16`, ~132 per run, from `(gap / 1.14·bet)²`.
That formula measures the time to diffuse the *gap* and ignores the distance down to the
death floor; the correct scale for a walk between two barriers is `gap × drop / σ²`.

At 2-unit bets (greedy buying):

| table | est | mean | median | p90 | p99 |
|---|---|---|---|---|---|
| T1 Sawdust Joint | 19 | **63** | 30 | 164 | 394 |
| T2 Riverboat | 12 | 15 | 10 | 31 | 72 |
| T3 Downtown Pit | 16 | 17 | 11 | 34 | 93 |
| T4 The Strip | 16 | 29 | 16 | 65 | 202 |
| T5 High Limit | 16 | 39 | 19 | 89 | 304 |
| T6 The Salon | 19 | 46 | 23 | 103 | 358 |
| T7 Private Table | 19 | 46 | 23 | 104 | 358 |
| T8 Whale Room | 16 | 42 | 20 | 93 | 358 |

The ~132 total is coincidentally close (123 measured) only because most runs die early.
The distribution is enormously right-skewed — mean is roughly 2× median throughout, and
the p99 tail is 300–400 hands on a single table.

**At 1-unit bets T1 alone is a 242-hand mean, 627-hand p90 grind**, and a full run
averages 460 hands. The ticket feared "a ~100-hand grind" at 1u; it is worse than that.
Since timid play is also the *correct* play once charms are held (§9), the ladder
currently rewards the most tedious line available.

## 9. Bet-size sensitivity behaves exactly as ticket 02 predicted

| bet | never shop (near-fair) | greedy (superfair) |
|---|---|---|
| 1u | 5.3% | **16.4%** |
| 2u | 6.1% | 10.0% |
| 3u | 6.0% | 7.9% |
| 4u | 5.4% | 6.4% |
| 5u | 5.8% | 5.2% |

Flat in bet size with no charms; strongly favouring timid play with charms held.
**No settlement charm is mis-specced** — this check passes cleanly. Note it is a pacing
problem rather than a balance one: correct play is also the slowest play.

## 10. Candidate ladders that do hit all three intent numbers

All use the fixed shop guard (floor 10u, 1 buy per shop) and a *progressive* late death
floor — T5–T8 minimums multiplied by the listed ramp at constant dollar gaps.

| candidate | T1 death | clear T4 | win | hands | final target |
|---|---|---|---|---|---|
| intent | ≤20% | ≥60% | 20–30% | — | — |
| **A** start $500, late floor ×6/8/10/12 | 12.0% | 62.7% | 29.5% | **346** | $5,350 |
| **B** Cushion as starting charm, late floor ×10/13/16/20 | 3.8% | 65.2% | 29.5% | 142 | $7,470 |
| **C** Cushion start + front gaps 4/5/5/6, floor ×6/8/10/12 | 2.1% | 65.2% | 28.2% | **79** | $4,855 |

Trade-offs. **A** keeps the ladder's shape and the "arrive naked" opening beat, and is
by far the best for practice volume at 346 hands — but a $500 start is 2.5× the spec's
figure. **B** and **C** hand the player a charm before Table 1, which ticket 02
considered and declined ("earn your first charm is a better opening beat"), and make T1
nearly deathless (2–4%), which risks the inert first table ticket 02 worried about. **C**
is far too short for a trainer at 79 hands.

None of the three preserves the authored survival ramp; all of them relocate the
difficulty to Table 5, where the death floor jumps.

## 11. What Phase 7's harness must measure

- **Stake conservation per round**, asserted, not eyeballed (§0).
- The **driftless control** — rebate the measured edge and check the run win rate against
  `start ÷ final target` — as a regression test on the run layer, before any balance
  reading is trusted.
- **Per-table survival and where deaths cluster**, not just the run win rate: the run
  rate hid an inverted ramp and a 42% T2 death spike behind a plausible-looking 10%.
- **Hands per table as a distribution** (median, p90, p99), not a mean — the mean is ~2×
  the median and the tail is where the pacing failures live.
- **Bet-size sweep 1u–5u**, as the standing check that no settlement charm is mis-specced.
- **The never-shop degenerate line**, every time the economy changes.
- **Charm-count-at-table** so the drift regime is visible; every finding above turns on
  how many charms are held by T5.
