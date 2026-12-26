# Functivo Phase 65 — Sports Arcade Games

## Delivered

Five original browser-based sports mini-games were integrated into the existing Functivo arcade without duplicating the existing `soccer-penalty` game.

| Game | Standalone route | Session |
|---|---|---|
| Basketball Shootout | `/[locale]/games/basketball-shootout` | 10 shots; 3 points for perfect timing, 2 for close timing |
| 8-Ball Pool | `/[locale]/games/eight-ball-pool` | 8 shots; select a target pocket and set cue power |
| Cricket Powerplay | `/[locale]/games/cricket-powerplay` | 6 deliveries; choose 1, 2, 4 or 6 runs; innings ends after 3 wickets |
| Tennis Rally | `/[locale]/games/tennis-rally` | Up to 12 returns; ends after 3 faults |
| Table Tennis Rally | `/[locale]/games/table-tennis-rally` | Up to 12 balls; ends after 3 missed returns |

## Integration

- Added the five slugs to `src/lib/arcade-registry.ts` with the new `sports` category.
- Added the five independent gameplay views in `src/components/arcade/SportsArcadeGames.tsx`.
- Reused the shared arcade session/result reporting, progress, leaderboard, challenge and related-game components.
- Added deterministic scoring helpers in `src/lib/sports-arcade.ts`.
- Added a dedicated sports feature block to the games hub.
- Added five custom SVG icons in `src/components/Icon.tsx`.
- Added five original SVG cover illustrations and five 1200×630 JPEG social previews.
- Added localized names, descriptions, instructions and interface labels in all 12 locales: `ar`, `en`, `es`, `fr`, `de`, `pt`, `pt-pt`, `tr`, `zh`, `ru`, `hi`, `ja`.
- The existing locale-aware game route automatically generates the independent pages, metadata, canonical/hreflang alternates, Open Graph/Twitter previews and VideoGame/FAQ/Breadcrumb structured data.
- Added the five game slugs to the arcade API allowlist.
- Added forward-only Supabase migration `202612070001_arcade_sports_games.sql`. Apply it after `202612040001_arcade_online.sql` to extend score/challenge slug constraints and the existing RPC allowlists without replacing prior security controls.

## Verification

- `npm test`: **364 passed, 0 failed**.
- `npm run check:i18n`: **12 locales complete**, 3,148 keys per locale, no missing/extra/empty keys or placeholder/spacing errors.
- TypeScript `transpileModule` syntax checks: all 7 changed TS/TSX source files parsed with zero syntax errors.
- Existing `npm run typecheck` could not be completed: this archive has no installed dependencies; a partial `npm ci` was interrupted by the environment. The resulting incomplete `node_modules` directory was removed from the deliverable.
- `npm run build` was not completed for the same dependency-installation limitation. No claim of a successful production build or live browser QA is made.

## Before enabling online scores

Apply the new Supabase migration after the existing Arcade Online migration. No migration is required for local play, local best scores or the standalone pages.
