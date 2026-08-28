# Survivability simulation

Type: prototype
Status: open
Blocked by: 01, 02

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
