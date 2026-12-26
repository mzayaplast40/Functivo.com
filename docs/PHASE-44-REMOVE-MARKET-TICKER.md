# Phase 44 — Remove market ticker and public market pages

## Scope

Remove the global scrolling price ticker and the public market-directory/detail experience while preserving calculators and unrelated site sections.

## Removed from the visible site

- The header-mounted `DeferredMarketTicker` and the `MarketTicker` component.
- The Markets item from the primary navigation.
- Market results from global site search.
- Market-specific context from the global FAQ resolver.
- The public `/[locale]/markets` directory and `/[locale]/markets/[slug]` detail pages.
- Public `/api/markets`, `/api/markets/crypto`, and `/api/markets/[slug]` endpoints.
- Market directory/detail/ticker components and ticker-only browser WebSocket client.
- Ticker marquee styles and animation keyframes.
- Market directory/detail URLs from the XML sitemap.

## Backward compatibility and preserved functionality

- Old localized market URLs are caught by `/[locale]/markets/[[...slug]]` and permanently redirected to the corresponding localized home page. The removed pages are not recreated or indexed.
- The standalone Gold Value calculator remains available.
- A dedicated `/api/gold/quote` endpoint serves only the gold quote/karat data needed by the Gold Value calculator and existing gold worked examples.
- Gold quote provider helpers, country detection, currency suggestions, metal conversion helpers and World Bank snapshot remain where needed by existing calculator workflows.
- Other calculator pages, general informational pages, guides, FAQ, games, puzzles, global search, language/theme controls and other site features are preserved.

## Validation

- `npm test`: **278 passed, 0 failed**.
- `npm run check:i18n`: all 11 non-English locale files passed, **3,033 keys per locale**, with no missing/extra/empty values or placeholder/spacing errors.
- Regression tests verify the ticker and market directory are no longer mounted or linked, market routes redirect, ticker styles are absent, and the Gold Value endpoint remains connected.
- `npm run typecheck` was attempted but cannot complete in the supplied environment: the project dependencies/types for Next.js, React JSX and Node are not installed. The incomplete type environment also creates secondary diagnostics, so this run is not treated as a valid full-project typecheck.
- `npm run build` was attempted and cannot run because the `next` executable is not installed (`next: not found`).

## Deployment note

After extracting the ZIP in the project's normal build environment, run `npm ci`, `npm run typecheck`, `npm test`, `npm run check:i18n`, and `npm run build` before deployment.
