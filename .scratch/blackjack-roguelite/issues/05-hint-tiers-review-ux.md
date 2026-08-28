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
- Whether hints ever cost anything, and what the Study Notes charm's `modifyHintTier`
  is allowed to do to a table's tier.

Resolution: a behavior spec per tier plus the accuracy definition, appended here and
folded into the spec.
