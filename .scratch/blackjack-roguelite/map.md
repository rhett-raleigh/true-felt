# Wayfinder map: Blackjack Roguelite Revamp

Label: wayfinder:map
Tracker: local markdown (no tracker doc was provided for this repo; defaulting per
`issue-tracker-local.md`. Run `/setup-matt-pocock-skills` to wire a real tracker.)

## Destination

An **implementation-ready spec** for the True Felt blackjack roguelite revamp: every
design decision the seven build phases in [spec.md](./spec.md) depend on is resolved
and recorded, so execution can start at Phase 1 with nothing left to decide along the
way. Executing the phases themselves is beyond this map.

## Notes

- Domain: browser blackjack roguelite trainer (Next.js App Router, TypeScript, no new
  runtime deps). The settled architecture, module layout, types, and phase plan live in
  [spec.md](./spec.md) — every ticket session should skim it before working.
- Skills: default to **grilling** + **domain-modeling** per ticket; **prototype** for
  the simulation ticket; **research** for the asset-pack ticket. The glossary is the
  repo-root `CONTEXT.md` — challenge and update it as tickets sharpen terms.
- Standing preferences: `.cursorrules` conventions (double quotes, semicolons,
  PascalCase, pure/immutable engine, mobile-first); the trainer teaches book basic
  strategy even when charms bend rules ("optimal = book"); money = HP and currency;
  charm cap is 5; targets/prices are tunable data, not constants to defend.
- Ticket answers that amend [spec.md](./spec.md) should note the amendment in the
  spec, pointing back at the ticket.

## Decisions so far

<!-- one line per closed ticket: [title](issues/NN-slug.md): gist -->
- [Pixel-art asset pack](issues/03-pixel-asset-pack.md): ship Jfred "Pixel Cards" (CC0, 50×75 cards on a 13×5 grid, 54×79 pitch / 2px margin) as the deck; code-draw chips and the 16 charm icons (no CC0 pack fits; Kenney packs are vector, kept as fallback) — geometry + citations in research/asset-pack.md.

## Not yet specified

- **Art-direction mock** — screen layout, palette tokens, pixel chrome around the
  chosen pack. Can't be pinned until [Pixel-art asset pack](issues/03-pixel-asset-pack.md)
  picks the pack; likely graduates into a prototype ticket (one mocked table screen).
- **Animation & sound pass** — which moments animate (deal, flip, payout, death),
  what sound set, settings toggle UX. Phase 7 territory; waits on the core screen
  decisions before it can be phrased sharply.
- **Second balance iteration** — after the simulation prototype reports, a tuning
  round over table targets and charm prices; its parameters (target run-win rate,
  acceptable T1 death rate) can't be framed until the first sim numbers exist.

## Out of scope

- **Insurance** — removed from v1 types; a future rare charm may reintroduce it.
- **H17 tables** — deferred until the strategy chart supports H17; shipping them now
  would flag correct plays as mistakes.
- **Mid-hand save fidelity** — resume is at hand boundaries only; the refresh-to-scum
  loophole is accepted and documented.
- **Old economy** — persistent balance, daily bonus, and their components are deleted
  with no migration beyond removing the old localStorage key.
- **Executing the build phases** — the map ends when the way is clear; Phases 1–7 run
  as ordinary implementation work from the finished spec.
