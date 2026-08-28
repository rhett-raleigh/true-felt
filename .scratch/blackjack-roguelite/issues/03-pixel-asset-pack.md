# Pixel-art asset pack

Type: research
Status: resolved

## Question

Which CC0 pixel asset pack should v1 ship, and what does it not cover? The spec's
candidates are Kenney "Playing Cards Pack" / "Boardgame Pack" or an itch.io CC0 pixel
deck. Investigate against primary sources (the pack pages themselves):

- License: verify CC0 (or equivalently unrestricted) **on the pack's own page**; note
  the exact license text/URL per candidate.
- Coverage: 52 card faces + back at a pixel-art-friendly size (crisp at 2–4× with
  `image-rendering: pixelated`), chip sprites, and — critically — anything usable as
  **16+ charm icons** (Balatro-style trinkets). Card packs almost certainly lack
  charm icons, so also survey CC0 pixel icon/trinket packs that could supply them.
- Practicals: sprite-sheet layout (does it map cleanly to the planned
  `SpriteSheetConfig` cell grid?), file format, download size.

Resolution: a recommended primary pack + a charm-icon source (or the recommendation
to code-draw/commission them), with license citations and the sheet geometry needed
to write `cardSheet.ts`. Findings file lives at
[research/asset-pack.md](../research/asset-pack.md), linked from here.

## Answer

Ship **"Pixel Cards" by Jfred** (https://jfredd.itch.io/pixel-cards) as the primary deck: CC0 verified on its page ("Creative Commons Zero v1.0 Universal"), 52 faces + 10 backs + joker + blank, true pixel art at 50×75 px on a uniform 13×5 grid tileset — measured geometry: 2 px margin, 54×79 px pitch (4 px gutters), rows = hearts/diamonds/spades/clubs A→K, row 4 = backs/joker/blank; maps directly to `SpriteSheetConfig` (cell origin `x = 2 + 54*col`, `y = 2 + 79*row`). Kenney's Playing Cards / Boardgame packs are CC0 but flat **vector** style — wrong aesthetic; keep only as fallback. It ships no chips or charm icons: **code-draw the chips** (no verified-CC0 pixel chip pack with transparency exists; Screaming Brain's CC0 2D Poker Pack chips are solid-background isometric renders) and **code-draw/custom the 16 charm icons** (the charm list is too bespoke for any pack; CC0 stopgaps for generic ones: Shade's 16x16 Assorted RPG Icons on OGA, Kenney Tiny Dungeon). Full license citations, geometry, and download URLs in [research/asset-pack.md](../research/asset-pack.md).
