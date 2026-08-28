# Meta-progression & collection rules

Type: grilling
Status: open

## Question

The collection album is the long-term goal but its rules are unspecified. Decide:

- **Album unlock trigger**: is a charm recorded when bought, when merely seen in a
  shop, or when a run ends holding it? (This changes how completable the album feels
  and whether shop rerolls are a collection tool.)
- **Persistent profile stats**: the exact list (runs, deaths by table, victories, best
  bankroll, hands played, accuracy lifetime?, per-charm counts?) — this defines the
  `persistence.ts` schema alongside the album.
- **Post-victory loop**: after clearing T8 — nothing but a new run? New-run+ (harder
  seeds/modifiers)? Keep v1 honest: decide what victory unlocks, if anything.
- **Seed UX**: seeds exist internally (mulberry32); are they player-visible? Enterable
  for shared/daily runs? Or hidden in v1 (still a decision — the save format should
  not paint us out of adding it later).
- What death/victory screens summarize (run stats, charms held, album progress delta).

Resolution: album rules + profile-stats schema + post-victory and seed decisions,
appended here and folded into the spec.
