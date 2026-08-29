# Hint tiers & review UX

Type: grilling
Status: open

## Question

The three hint tiers are named (`full`, `mistake-flag`, `review-only`) but their
behavior isn't specced. Decide:

- **full**: what a hint shows (recommended action + why?), when it appears (always
  visible vs on-demand), whether taking a non-book action is blocked, warned, or free.
- **mistake-flag**: "after the fact" means when exactly — immediately after the action
  (toast?), or at hand end? Does it show the correct play or just flag?
- **review-only**: what `HandReview` contains (per-decision replay with book answer?),
  when it's offered (every hand? on request? only hands with mistakes?).
- The **accuracy stat**: exact definition (decisions matching book ÷ decisions where a
  choice existed?), how `getOptimalAction`'s illegal-action downgrade keeps it fair,
  where it surfaces (HUD? death/victory screens? profile stats).
- Whether hints ever cost anything, and what the **Beginner's Charm** is allowed to do
  to a table's tier. *(Corrected by [Charm catalog specs](01-charm-catalog.md): Study
  Notes turned out to be an `onTableComplete` accuracy reward, not a hint charm.
  Beginner's Charm is the only `modifyHintTier` charm.)*

Resolution: a behavior spec per tier plus the accuracy definition, appended here and
folded into the spec.

## Note from [Charm catalog specs](01-charm-catalog.md) (resolved)

Two constraints this ticket inherits:

- **Beginner's Charm** upgrades the hint tier **one step**, and `review-only` may reach
  `mistake-flag` but **never `full`**. The reasoning: a player may buy a safety net at
  the deep end, but never buy back the answer key — tables 6–8 are hint-free on purpose
  and that spine is the pedagogy. Hint tier also clamps at one step total however many
  charms upgrade it.
- The **accuracy definition** decided here is load-bearing for a charm, not just for
  stats display: **Study Notes** pays out on completing a table at **≥90% Book
  accuracy**, so the definition needs to be precise about per-table scope and about how
  `getOptimalAction`'s illegal-action downgrade is counted.
