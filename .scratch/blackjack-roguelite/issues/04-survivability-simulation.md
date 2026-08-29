# Survivability simulation

Type: prototype
Status: open — prototype built and measured; awaiting the tuning call (HITL)
Blocked by: 01, 02 (both resolved — unblocked)

## Question

The spec's top risk: at −0.5% EV with real variance, untuned targets mean most runs
die to math. Before the spec is called done, prove the ladder is survivable. Build a
throwaway seeded simulation harness (auto-play book basic strategy, N runs) over the
first-pass table ladder (ticket 02) and charm catalog (ticket 01) and answer:

- With no charms, what fraction of runs clear T1? T4? T8? Where do deaths cluster?
- With plausible charm purchases (greedy buy at each shop), how do those curves move?
- Do the numbers meet the difficulty intent named in ticket 02? If not, what target /
  price adjustments get there?

This is HITL: the user reacts to the curves and picks the tuning, the prototype just
raises the fidelity of that conversation. The harness itself is a keeper-adjacent
throwaway — Phase 7 builds the real one, so structure findings, not production code.

Resolution: the measured curves, the tuned first-pass numbers (folded into ticket 02's
table in the spec), and a note on what the Phase 7 harness must measure.

## Note from [Table ladder & run economy](02-table-ladder-economy.md) (resolved — this ticket is now unblocked)

Both blockers are closed. Ticket 02 supplies the 8-row ladder, the betting rules, the
death check, and the difficulty intent this ticket tests against:

> *A competent book player who buys sensibly clears **Table 4** in **≥60%** of runs and
> completes the full run in **20–30%**; **Table 1** death is **≤20%**.*

**The analytic baseline the sim must reproduce.** Because the bankroll carries and the
death floor is small beside it, a run is one gambler's-ruin walk, so for a driftless
walk with no injections the run win rate is exactly `start ÷ final target` and is
*invariant to bet size*. For $200 → $4,450 that is **4.5%**, and per-table survival is
`entry ÷ (entry + gap)` — 0.800 at T1 ramping to 0.596 at T8.

**Treat this as a correctness check on the harness before it is a finding.** Run the
no-charm, no-bonus configuration first: if it does not land near 4.5% overall and near
the per-table ratios above, the harness is wrong, not the ladder. Only then turn the
bonuses and charms on and measure how far they lift it.

**The dial, if the numbers miss.** Desired driftless rate = `start ÷ final target`, so
tuning moves **the final target** (and the ramp of survival ratios behind it). The
intermediate rows are pacing, not difficulty — re-slicing them changes hand counts and
nothing else. This is a much smaller search than it looks.

Four things to measure that would not otherwise be obvious:

1. **The degenerate line: never shop, bank every bonus.** A player who skips the Shop
   keeps 5u/table of pure drift and takes no entry-bankroll hit. If that beats buying
   charms, either the completion bonus is too large or ticket 01's charm prices are too
   high. This is the single most likely way the economy is broken.
2. **Hands per table.** Ticket 02's counts (~19/12/16/16/16/19/19/16, ~132 per run) are
   a diffusion estimate, `(gap / 1.14·bet)²` at 2-unit bets. Measure the real
   distribution — particularly the tail at 1-unit bets, where T1 could be a ~100-hand
   grind. Volume is the app's reason to exist, so a short run is as much a failure as a
   lethal one.
3. **Where deaths cluster**, against the intended ramp. Deaths should skew late; a
   spike at T1 or T2 means the on-ramp is wrong.
4. **Bet-size sensitivity.** Survival should be near-flat in bet size with no charms,
   and should *favour timid play* once charms make the game superfair. If bold play
   wins with charms held, a settlement charm is mis-specced.


---

## Measured (prototype built, curves in hand — the tuning call is still open)

Harness: [sim/](../sim/) — throwaway, zero-dep, seeded. Full write-up with every table:
**[sim/FINDINGS.md](../sim/FINDINGS.md)**. Headline numbers at N = 100,000 runs, 2u bets.

### The correctness check passed first, as this ticket required

A pure coin flip through the ladder logic reproduces the analytic 0.796 T1 survival
exactly. Blackjack rebated to EV≈0 gives per-table `0.787 0.744 0.696 0.661 0.643 0.620
0.608 0.585` against the analytic `0.800 0.758 0.710 0.674 0.657 0.636 0.623 0.596`, and
a 3.6–3.8% run rate against the analytic 4.49% — uniformly ~1.5–2% low because runs die
at an average bankroll of $2.65 rather than $0. Bet-invariance confirmed. The identity
in ticket 02 is sound and the harness reproduces it.

Getting there required fixing a real bug in the harness: doubles and splits were staked
for free, because only the initial bet was ever deducted from the bankroll. That is the
exact double-accounting class the spec's escrow model exists to prevent, and a
from-scratch harness written against the spec still reproduced it.

### The ladder as authored misses the intent

| config | T1 death | clear T4 | win run | hands |
|---|---|---|---|---|
| intent | ≤20% | ≥60% | 20–30% | — |
| **as authored** | 23.1% | **11.9%** | **10.1%** | 124 |
| never shop, bank every bonus | 22.9% | 29.0% | 6.3% | 209 |
| authored + shop floor 10u, 1 buy/shop | 22.9% | 35.6% | 26.4% | 178 |

### Four things that change how the ladder should be tuned

1. **The 1-unit Shop purchase floor is the single most broken thing.** A greedy shopper
   buys three charms at the first Shop and enters T2 with ~$90 against an $80 climb:
   **42.4% of all runs die at Table 2**, T2 survival 0.45 against an authored 0.758.
   Raising the floor to 10u and capping one buy per Shop moves the run win rate
   10.1% → 26.4% with no change to any price, bonus or target. This inverts the
   degenerate-line question: never-shopping is far *worse* than buying at a sane floor,
   so prices and the 5u bonus are fine — the **purchase guard** is what is broken.
2. **The final target is not a dial.** T5–T8 gaps ×4 — final target $4,450 → $15,730 —
   leaves the win rate at 27.5% vs 26.3%. The `start ÷ final target` identity is
   conditional on a driftless walk, and the walk is driftless only on Table 1, before the
   first Shop. A charmed player carries +12–15% EV/hand and reaches any finite target
   almost surely. The identity is right; the inference that the target is therefore the
   tuning dial is not.
3. **The ramp is inverted.** Survival by table runs `0.77 0.75 0.77 0.80 0.86 0.92 0.97
   0.97` — monotonically *increasing* against an authored ramp that falls 0.800 → 0.596.
   66% of deaths land on T1–T3. Once charms are held, win ≈ 0.74–0.87 × clear-T4 (vs
   0.215 never-shop), so **the three intent numbers are not simultaneously satisfiable on
   this ladder at any setting of targets or prices.**
4. **Hands per table is ~4× the estimate on T1 and wildly skewed.** T1 at 2u: mean 63,
   median 30, p90 164, p99 394 (estimated 19). The `(gap / 1.14·bet)²` formula ignores
   the distance down to the death floor. At 1u, T1 alone is a 242-hand mean / 627-hand
   p90 grind — and timid play is also *correct* play once charms are held, so the ladder
   currently rewards the most tedious line available.

Bet-size sensitivity passes cleanly: flat with no charms (5.3–6.1% across 1u–5u),
strongly favouring timid play with charms (16.4% at 1u vs 5.2% at 5u). **No settlement
charm is mis-specced.**

### The open decision this ticket now waits on

The dials that work are (a) Table 1's conditions — start bankroll, T1 gap, or a starting
charm — since T1 is the only table played at house edge and no Shop knob reaches it;
(b) the Shop purchase floor; (c) the **late tables' minimum bet**, the only term that
threatens a charmed player because it is the only one that raises the ruin barrier.

Three candidate ladders hit all three intent numbers, all with the Shop guard fixed and a
progressive late death floor:

| candidate | T1 death | clear T4 | win | hands | final target |
|---|---|---|---|---|---|
| **A** start $500, late floor ×6/8/10/12 | 12.0% | 62.7% | 29.5% | **346** | $5,350 |
| **B** Cushion as starting charm, floor ×10/13/16/20 | 3.8% | 65.2% | 29.5% | 142 | $7,470 |
| **C** Cushion start + front gaps 4/5/5/6, floor ×6/8/10/12 | 2.1% | 65.2% | 28.2% | **79** | $4,855 |

None preserves the authored survival ramp; all relocate the difficulty to Table 5. **A**
keeps the "arrive naked" opening and the practice volume but needs a $500 start; **B**
and **C** need a starting charm (declined in ticket 02, parked for ticket 06) and make T1
nearly deathless; **C** is too short for a trainer.

**Awaiting the human's pick** — this is the reaction the prototype was built to raise the
fidelity of. The choice is a genuine design call, not a computation: whether to relax the
clear-T4 intent, raise the start, or hand out a starting charm.

### Two findings for other tickets

- **[Charm catalog specs](01-charm-catalog.md)**: measured per-charm EV confirms ticket 01's
  estimates (Lucky Penny +4.52% vs "~4.3%", Cushion +7.89% vs "~7.2%") and the Golden Ace ×
  Ace in the Hole synergy (+9.14% together). But **Split Decision measures +0.18%** — a
  rounding error on a −0.585% game, at an uncommon $110. By ticket 01's own standard it does
  not earn one of five slots.
- **[spec.md](../spec.md)**: the base ruleset is only *implied* (by Split Decision forcing
  DAS on and White Flag forcing surrender available). Measured it is 6D / S17 / no DAS /
  split-to-2 / no surrender / BJ 3:2 = **−0.585% per initial bet**, not the "about −0.5%"
  the spec assumes. Three charms are defined as deltas against it, so it must be written
  down explicitly.
