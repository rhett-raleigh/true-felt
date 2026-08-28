# Research: CC0 pixel asset pack for v1

Resolves [issues/03-pixel-asset-pack.md](../issues/03-pixel-asset-pack.md). Researched 2026-08-28 against the pack pages themselves.

## Recommendation

- **Cards: "Pixel Cards" by Jfred** (itch.io, CC0) — a true hand-pixeled 52-card deck + 10 backs at 50×75 px, on a uniform-grid tileset that maps directly to `SpriteSheetConfig`. This is the primary pack.
- **Chips: code-drawn.** No verified-CC0 *pixel-art* chip pack with transparency was found. Chips are concentric circles — draw 3–4 denominations as tiny code-generated sprites (or CSS), consistent with the spec's "code-drawn pixel UI chrome". Fallback source if sprites are wanted: Screaming Brain "2D Poker Pack" (CC0) has 200+ chips, but they are pre-rendered isometric on **solid backgrounds (no alpha)** and stylistically clash with a hand-pixeled deck.
- **Charm icons: code-drawn/custom 16×16 pixel icons.** The 16-charm list (Lucky Penny, Piggy Bank, Coupon Book, Tip Jar, White Flag, Worn Horseshoe, Rabbit's Foot, Phoenix Feather, …) is too bespoke for any surveyed pack — no CC0 pack covers even half of it. Draw them in-house at 16×16 on the deck's palette. Two verified-CC0 packs can serve as raw material / stopgaps for the generic ones (books, potions, chests, coins): Shade's "16x16 Assorted RPG Icons" and Kenney "Tiny Dungeon".

Kenney's card packs are **CC0 but not pixel art** (flat vector style) — they scale cleanly but look nothing like Balatro under `image-rendering: pixelated`; assessed and rejected for the primary art, kept as a licensing-safe fallback.

---

## Primary pack: Pixel Cards (Jfred)

- **Page / download**: https://jfredd.itch.io/pixel-cards — `PixelCards.zip`, **483 kB**, name-your-own-price (free). "No generative AI was used" declared.
- **License (verified on its own page)**: "**Creative Commons Zero v1.0 Universal**" — described on the page as "Licensed under CC0 (entirely free to use)".
- **Contents**: 52 base cards, 10 back colors, 1 joker, 1 empty/blank card, 2 tilesets (two resolutions), cover image.
- **Style fit**: chunky low-color hand-pixeled faces (pixel-font indices, pixel crowns/jesters on courts), cream card ground, 4-color suits (red hearts, orange diamonds, navy spades, dark-green clubs). Crisp at 2–4× with `image-rendering: pixelated` (50×75 → 100×150 / 150×225 / 200×300). Excellent match for the Balatro-style brief.

### Sheet geometry (measured)

Measured pixel-exactly from the tileset image published on the pack page (the 1× tileset, 702×395 — cell contents match the stated 50×75 card size, so it is a 1:1 render). Alpha-occupancy analysis gives:

- **Sheet**: 702×395, **13 columns × 5 rows**
- **Card cell**: 50×75 px
- **Pitch**: 54 px horizontal, 79 px vertical (4 px transparent gutter between cells)
- **Margin**: 2 px on all four sides
- **Cell origin**: `x = 2 + 54 * col`, `y = 2 + 79 * row`

Ordering:

| Row | Contents (cols 0→12) |
| --- | --- |
| 0 | Hearts A, 2, 3, 4, 5, 6, 7, 8, 9, 10, J, Q, K |
| 1 | Diamonds A→K (same rank order) |
| 2 | Spades A→K |
| 3 | Clubs A→K |
| 4 | Backs ×10 (pink, peach, yellow, green, cyan, blue, purple, magenta, gray, black), Joker (col 10), blank card (col 11) |

So for `cardSheet.ts`:

```ts
const jfredPixelCards: SpriteSheetConfig = {
  src: "/sprites/pixel-cards.png",
  cellWidth: 50, cellHeight: 75,
  pitchX: 54, pitchY: 79,       // cell + 4px gutter
  marginX: 2, marginY: 2,
  suitRow: { hearts: 0, diamonds: 1, spades: 2, clubs: 3 },
  rankCol: { A: 0, "2": 1, "3": 2, "4": 3, "5": 4, "6": 5, "7": 6,
             "8": 7, "9": 8, "10": 9, J: 10, Q: 11, K: 12 },
  back: { row: 4, col: 5 },      // pick any of cols 0–9
};
```

**Verify at download time** (per spec risk note): the zip ships **two** tilesets at different resolutions — confirm the shipped 1× tileset matches the 702×395 / 54×79-pitch geometry above (the second is presumably an integer upscale; either works, scale the constants). One-minute check: image dimensions divisible into 13×5, card at (2,2).

Not covered by this pack: chips, charm icons, table/UI chrome (expected; see below).

## Chips

- **Recommendation: code-drawn** pixel chip sprites (16–24 px circles, 3–4 palette-matched denominations). Rationale: no verified-CC0 pixel chip pack with transparency found; chips are the easiest asset to draw; keeps style unified with the deck.
- **CC0 sprite fallback — 2D Poker Pack (Screaming Brain Studios)**: https://screamingbrainstudios.itch.io/poker-pack — 351 kB RAR (ZIPs on OpenGameArt). License verified on page: "**Creative Commons Zero v1.0 Universal**", "free to use however you like in any project, commercial or non-commercial." 200+ chip sprites (colors, outlined variants, half-chips; top-down + isometric), full decks + backs too. **Caveats**, quoted from the page: "transparent backgrounds were not possible during the render process" (90s isometric render tool) — solid-color backgrounds "to make them easier to remove", so every sprite needs background-keying; and the pre-rendered look clashes with the hand-pixeled Jfred deck. Usable, not preferred.
- Kenney Boardgame Pack has chips but vector-style (below).

## Charm icons (16+ needed)

**Recommendation: draw them.** Charms are the game's identity (Balatro's jokers are bespoke art); the v1 list is dominated by objects no RPG icon pack ships (Coupon Book, Tip Jar, Chip Polish, Double Agent, Second Wind…). 16 icons at 16×16 on the deck's ~8-color palette is a small, controlled task, and `CharmDef.spriteRef` already decouples the art. Ship v1 with code-drawn/placeholder icons and iterate.

Verified-CC0 raw material / stopgaps for the generic subset:

- **16x16 Assorted RPG Icons (Shade)** — https://opengameart.org/content/16x16-assorted-rpg-icons — license shown on page: **CC0** (Creative Commons Zero logo; free for commercial use, no attribution). Potions, 30 consumable designs, 12 book designs (Study Notes, Coupon Book), 50+ chests (Piggy Bank stand-in), weapons. 16×16 PNG.
- **Kenney Tiny Dungeon** — https://kenney.nl/assets/tiny-dungeon — license on page: "**Creative Commons CC0**" (links creativecommons.org/publicdomain/zero/1.0/). 130+ true-pixel 16×16 tiles incl. coins, potions, keys, items; single tilemap.
- *Attribution-required alternative (not CC0, excluded from the recommendation but noted)*: Kyrise's Free 16x16 RPG Icon Pack — https://opengameart.org/content/kyrises-free-16x16-rpg-icon-pack — license on page: **CC-BY 4.0**. 300+ sprites incl. rings, necklaces, gems, coins — the best trinket coverage surveyed, usable only if we accept a credit line.

## Assessed and not recommended

- **Kenney Playing Cards Pack** — https://kenney.nl/assets/playing-cards-pack — license on page: "**Creative Commons CC0**" (linked to creativecommons.org/publicdomain/zero/1.0/). 270 files. **Flat vector style, not pixel art** — wrong aesthetic for the brief; per-file sprites rather than one pixel grid. Keep as licensing-safe fallback deck only.
- **Kenney Boardgame Pack** — https://kenney.nl/assets/boardgame-pack — license on page: "**Creative Commons CC0**". 490 files: cards, chips, dice, tokens — same flat vector style; same verdict.
- **Kin Pixel Playing Cards** — https://the-wild-kin.itch.io/kin-pixel-playing-cards — nice 37×52 8-bit deck, but the license is informal: "Feel free to use these assets in anyway you please, although I'd appreciate paying the suggested price if used commercially." **Not a recognized license text; excluded** per the "verify CC0 on its own page" bar.
- Other itch decks surfaced (emptysevenone, Holy Platinum, sofu, danmakesgames) were not license-verified on-page and are not needed given Jfred; excluded.

## Sources

- https://jfredd.itch.io/pixel-cards (license, contents, size; tileset image measured from this page)
- https://screamingbrainstudios.itch.io/poker-pack (license, chip contents, transparency caveat)
- https://opengameart.org/content/16x16-assorted-rpg-icons (CC0, contents)
- https://kenney.nl/assets/tiny-dungeon (CC0, contents)
- https://opengameart.org/content/kyrises-free-16x16-rpg-icon-pack (CC-BY 4.0, contents)
- https://kenney.nl/assets/playing-cards-pack, https://kenney.nl/assets/boardgame-pack (CC0, style assessment)
- https://the-wild-kin.itch.io/kin-pixel-playing-cards (informal license — excluded)
