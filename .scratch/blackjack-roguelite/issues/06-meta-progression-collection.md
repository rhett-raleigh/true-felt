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

## Note from [Table ladder & run economy](02-table-ladder-economy.md) (resolved)

That ticket settled the run bookends: **no Shop before Table 1, and no starting charm** —
the player arrives naked, which is why Table 1 is the gentlest rung (80% survival) and
"earn your first charm" is the opening beat.

A **starting charm** was considered and parked rather than rejected outright. The math no
longer needs it, but it remains a live lever for this ticket if it turns out the album is
slow to fill or Table 1 plays inert — granting one random common (or a choice of two) at
run start would give a run its identity from hand 1 and put a charm in the album every
run regardless of how early the player dies. That interacts directly with this ticket's
**album unlock trigger**: if charms are recorded when merely *seen*, a starting charm adds
little; if recorded only when *bought* or *held at death*, it guarantees one entry a run
and materially changes how completable the album feels.
