# Future charm ideas (post-v1)

Charm concepts deliberately **not** in the v1 catalog, each with the reason it was
deferred. Nothing here is a commitment — it's the parking lot so good ideas aren't
lost when they get cut for scope. The v1 catalog and the seams it may use are settled
in [Charm catalog specs](./issues/01-charm-catalog.md).

The recurring constraint: v1 charms act only at fixed, pure seams in the **run layer**.
The engine stays charm-unaware, so nothing here that needs the engine to behave
differently mid-round can ship without an engine change first.

## Needs a new engine rule or terminal condition

- **Five-Card Charlie** — 5 cards without busting wins immediately, regardless of the
  dealer. Cut from v1 (ticket 01, Q3). Needs `rules.charlieAt?: number` and a terminal
  check inside the round loop: by settlement time the dealer has already drawn, so no
  payout modifier can express it. Also makes the Book measurably wronger (hitting a
  stiff 4-card hand gains value the chart doesn't know about), so it wants a matching
  strategy-chart story.
- **Dealer Stands on 16** — generalises `dealerStandsOnSoft17: boolean` into a
  `dealerStandsAt: number`. Small change, but it's an engine change and it shifts the
  Book more than any v1 charm does.
- **H17 charm** — reintroduce hit-soft-17 tables. Blocked on the strategy chart
  supporting H17 (already ruled out of scope on the map).
- **Insurance charm** — insurance is deleted from v1 types; a rare that reintroduces it
  needs the bet type, the offer prompt, and a settlement branch back.

## Needs a seam v1 refuses to add

v1 prohibits any seam that touches the deal, the shoe, or the hole card — it would make
the engine charm-aware and break seeded determinism. These all cross that line:

- **Peek / Dealer's Tell** — see the hole card, or a hint about it.
- **Mulligan / Redeal** — discard your first two cards and redraw.
- **Card Sharp** — force the next card, or reshuffle on demand.

## Needs shoe rebuilding, not a per-hand rule

- **Deck Stacker** — drop the shoe to a single deck. `numDecks` is a *shoe
  construction* parameter, not a per-hand rule: the shoe already exists by the time
  `modifyRules` runs. Would need the run layer to rebuild the shoe on acquisition,
  which is a special case that breaks the "rules are pure per-hand" model.

## Held back for scope, not blocked

- **Streak and counter commons** — "3rd win this table pays double", "every 5th hand is
  free". Cheap to express, but every stateful charm is a resume-correctness surface;
  v1 keeps the stateful count small on purpose. This is the obvious first content drop
  once the Collection Album exists.
- **Mirror Match** — split hands that both win each return 2.5×. Fits v1's seams fine;
  cut only because splits are ~2% of hands, too narrow to carry a rare slot.
- **Martingale** — a lost double returns your original stake, so you only lose the
  doubled portion. Fits v1's seams; a good candidate for the second charm wave.
