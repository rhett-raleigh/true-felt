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
