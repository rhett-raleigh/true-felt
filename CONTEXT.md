# CONTEXT — True Felt (Blackjack Roguelite)

Glossary of canonical terms. Definitions only — no implementation detail.

- **Run**: one attempt at the game, from fixed starting bankroll to Death or Victory.
  Nothing of monetary value survives a run.
- **Table**: one of 8 escalating stages in a run, defined by minimum/maximum bet, a
  bankroll target, a hint tier, and a completion bonus. The target is a **gain** over
  the bankroll the table was entered with, not an absolute figure — so arriving rich
  makes a table easier and spending at the Shop makes it harder. Reaching the target
  completes the table.
- **Bankroll**: the run's money. It is both hit points and currency — losing hands
  drains it, the Shop spends it. Distinct from any persistent balance (there is none).
- **Death**: run over — the bankroll can no longer cover the current table's minimum
  bet. Held charms are lost. Death is checked immediately after Settlement, and is
  only ever caused by losing a hand: the Shop refuses any purchase that would leave the
  bankroll below the next table's minimum, so shopping can never kill a run.
- **Victory**: clearing table 8.
- **Unit**: the current Table's minimum bet, and the denomination the whole run economy
  is quoted in. Bets are whole units, one to five; the maximum bet is five units.
  Table targets, completion bonuses, and bet-scaled charm payouts are all counted in
  units, so their value tracks the ladder without being restated per table.
- **Completion Bonus**: the money a Table pays for reaching its target, awarded before
  the Shop opens. Sized so it covers part — not all — of a charm, so buying one still
  costs real progress up the ladder.
- **Escrow**: the portion of bankroll committed to the hand in play (initial stake,
  doubles, splits). Money moves bankroll → escrow at commitment and returns only via
  Settlement.
- **Settlement**: the end-of-round accounting that returns money from escrow per hand
  (loss returns nothing, push returns the stake, wins return stake plus winnings).
- **Charm**: a passive modifier bought in the Shop and held for the rest of the run.
  A run holds at most 5. Charms persist across Tables; they are lost only at Death.
  **Commons never alter the rules of play** — they act only on Settlement, the Shop,
  or the Hint Tier, so the Book stays correct while they are held. Rule-bending
  begins at uncommon: a charm that changes what is legal, or what a hand pays, is
  uncommon or rarer by definition.
- **Charm State**: the bookkeeping a charm needs to enforce its own limits (whether a
  once-only effect has been spent, what a counter has reached). Each charm's state is
  scoped either to the **run** (spent once, never recharges) or to the **table**
  (recharges when the next table begins). The charm declares which.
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
