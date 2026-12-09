# StarrDome · The First Realm

Public playtest. Serve `dist/` from any static host. There is no build step, account service, tracking, WebGL requirement or API. The existing games open in their own tabs. Avatar color, three plaza pickups, portal visits and Home Dome state are saved on the current browser only. No game scores are read.

- `dist/world-tree.webp`: interchangeable background illustration.
- `dist/realm.css`: UI style and responsive composition.
- `dist/realm.js`: home/portals/collectibles, Canvas2D art, player movement, Starwave and Starform.

## Outer Realm
The Frontier runs in Canvas2D with 90 claimable hex domains in five rings. Frontier seeds, ownership, and terrain stamps use a separate browser-local save; this leaves plaza saves intact. Gateways still launch games externally. The pilot has no accounts, game-score API, online currency, or shared claims. A later server-side ledger needs unique player IDs, verified rewards from each game, and if introduced for the youth program, privacy review before collecting participant data.

### Movement and landscape pass
Movement eases in and out, thumbsticks have a small center dead zone, and tap routes slow to a stop. The Frontier slides along walkable edges. The plaza includes a celestial dome arc and shallow starlit pools; the Frontier adds distant ridge silhouettes. No new network calls or browser save keys were introduced.

### Portal dioramas and depth pass
The three game gateways have distinct animated Canvas2D worlds, nearby glow and no external renderer. StarrSeed pickups have a short, non-flashing particle response. The Frontier borrows the StarrTree Motherboard’s V018 contour treatment and V021 layered depth; motion is static or suppressed when reduced motion is requested.
