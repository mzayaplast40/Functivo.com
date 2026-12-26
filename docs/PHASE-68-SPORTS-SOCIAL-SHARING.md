# Phase 68 — Sports game social sharing assets

Prepared 15 dedicated social images for the five Functivo sports games. Each game has three JPEG derivatives generated from its own existing social artwork, with the full source artwork preserved in a centered panel over a softened matching background to avoid cropping titles and key sports objects.

| Platform | Dimensions | Usage |
|---|---:|---|
| Facebook | 1200 × 630 | Open Graph / Facebook share preview |
| WhatsApp | 1080 × 1080 | Square image for direct sharing |
| Pinterest | 1000 × 1500 | Vertical Pin artwork |

Assets are under `public/games/share/<game-slug>/`. `public/games/share/manifest.json` lists each path, dimension, and descriptive alt text. Sports game pages now use the Facebook-sized image as their Open Graph/Twitter and VideoGame image, and the share controls include Facebook, WhatsApp, and Pinterest actions. Pinterest receives the dedicated vertical image URL. Facebook and WhatsApp share the game URL, whose Open Graph preview uses the dedicated 1200 × 630 image.

All five game slugs are covered: `basketball-shootout`, `eight-ball-pool`, `cricket-powerplay`, `tennis-rally`, and `table-tennis-rally`.
