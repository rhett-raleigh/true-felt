# Survivability simulation

Type: prototype
Status: open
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
