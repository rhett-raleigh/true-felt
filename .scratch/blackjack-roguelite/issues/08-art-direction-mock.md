# Art direction mock

Type: prototype
Status: open

## Question

Both prerequisites are now closed: [Pixel-art asset pack](03-pixel-asset-pack.md) picked
the deck (Jfred "Pixel Cards", CC0, 50×75 on a 13×5 grid) and established that chips and
charm icons must be **code-drawn**, and [Charm catalog specs](01-charm-catalog.md) named
all 17 charms with concrete effects — you cannot design an icon for "Lucky Penny" until
you know it pays +10% on wins.

Build **one mocked table screen** (throwaway, not wired to the engine) to settle:

- **Screen layout at mobile width first**: where the RunHud sits (bankroll, table
  target, table index, held charms), where the dealer/player hands sit, where the
  betting and action controls sit, and where hints/mistake flags appear. 44px touch
  targets per `.cursorrules`.
- **Palette tokens and pixel chrome**: the felt, the card surround, the chunky
  box-shadow bevels, Press Start 2P headings — as CSS custom properties in the mock, so
  they can be lifted into `globals.css`.
- **Charm token treatment**: how a held charm renders in the HUD at small size (up to 5
  at once), and the icon language for code-drawn charm sprites across the four
  rarities. Enough of a system that 17 icons can be drawn consistently, not 17 one-offs.
- **Chip rendering**: code-drawn denominations that read at mobile size against the
  felt.
- **Card scaling**: the Jfred sheet at 2×/3× with `image-rendering: pixelated` next to
  the existing CSS card renderer, confirming the fallback path stays visually tolerable.

Note the overlap with [Hint tiers & review UX](05-hint-tiers-review-ux.md): this mock
decides *where* hint and mistake-flag surfaces live, that ticket decides *what* they say.
Whichever resolves second should be handed the other's answer rather than re-deciding it.

Resolution: the mock linked as an asset, plus the palette tokens and layout decisions
recorded here and folded into the spec's Phase 6.
