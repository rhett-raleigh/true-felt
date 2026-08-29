# Table ladder & run economy

Type: grilling
Status: open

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
