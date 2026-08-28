# Charm catalog specs

Type: grilling
Status: open

## Question

The 16 starter charms are named with rarities in [spec.md](../spec.md) but only four
have any effect described (Golden Ace 2:1 blackjack, Five-Card Charlie, Second Wind,
Phoenix Feather death save). Pin down, for **each** of the 16:

- The exact player-facing effect and its numbers (e.g. what does Lucky Penny actually
  do, and by how much?).
- Which hook(s) implement it — `modifyRules`, `modifySettlement`, `afterSettlement`,
  `modifyShopPrice`, `modifyHintTier` — and what `charmState` it needs, if any.
- Its `basePrice`, sanity-checked against the run economy (start $200, prices scale
  ~1.5×/table).
- Stacking/ordering semantics where two charms touch the same seam (registry folds in
  acquisition order — confirm that's right for every pair that interacts).

Watch for a charm whose described effect **cannot** be expressed through the five
hooks (e.g. anything that must intercept the deal, the shoe, or a player decision) —
that's a forced revision of the hook seams and should be surfaced, not worked around.
Also decide the interplay between Second Wind and Phoenix Feather (both touch death),
and what "death save" concretely restores.

Resolution is a complete 16-row charm table (effect, hooks, state, price, notes)
appended here and folded into the spec.
