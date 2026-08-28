# CONTEXT — True Felt (Blackjack Roguelite)

Glossary of canonical terms. Definitions only — no implementation detail.

- **Run**: one attempt at the game, from fixed starting bankroll to Death or Victory.
  Nothing of monetary value survives a run.
- **Table**: one of 8 escalating stages in a run, defined by minimum/maximum bet, a
  bankroll target, and a hint tier. Reaching the target completes the table.
- **Bankroll**: the run's money. It is both hit points and currency — losing hands
  drains it, the Shop spends it. Distinct from any persistent balance (there is none).
- **Death**: run over — the bankroll can no longer cover the current table's minimum
  bet. Held charms are lost.
- **Victory**: clearing table 8.
- **Escrow**: the portion of bankroll committed to the hand in play (initial stake,
  doubles, splits). Money moves bankroll → escrow at commitment and returns only via
  Settlement.
- **Settlement**: the end-of-round accounting that returns money from escrow per hand
  (loss returns nothing, push returns the stake, wins return stake plus winnings).
- **Charm**: a passive per-run modifier bought in the Shop. Commons preserve real
  blackjack math; rarer charms bend the rules. A run holds at most 5.
- **Shop**: the between-tables screen where bankroll buys charms.
- **Hint Tier**: how much coaching a table gives — `full` (hints with explanations),
  `mistake-flag` (deviations from book flagged after the fact), `review-only`
  (no hints; post-hand review).
- **Book / Basic Strategy**: the S17 basic-strategy chart. "Optimal" always means the
  book's play, even when charms change the actual math.
- **Accuracy**: how closely the player's decisions match the Book, tracked for
  training feedback.
- **Collection Album**: the permanent record of charms encountered across all runs;
  completing it is the meta-goal. Survives death.
- **Profile Stats**: persistent lifetime statistics across runs.
- **Seed**: the value that makes a run's shuffles and shop rolls deterministic and
  replayable.
