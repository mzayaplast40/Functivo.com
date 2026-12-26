# Performance and navigation upgrade

This update focuses on faster page navigation, faster calculator opening, and responsive interaction without changing calculation formulas or result values.

## Changes

- Split calculator interfaces into per-calculator dynamic chunks. A calculator route now loads the selected calculator component instead of statically importing every calculator UI.
- Added a lightweight calculator loading skeleton and an App Router `loading.tsx` state for calculator routes.
- Converted the calculator shell and calculator-to-puzzle links to Server Components. Recent-use tracking remains an isolated small Client Component.
- Deferred the live market ticker until the browser's idle period so its market fetches and exchange WebSockets do not compete with initial page rendering.
- Deferred prefetching for the long calculator catalog, sidebar links, and related calculators. The homepage's popular calculators and hero shortcuts remain eligible for prefetch.
- Removed continuous shine/glow animations from large card grids and added a short page-entry transition that respects reduced-motion preferences.
- Added mobile-safe sizing for calculator controls, canvases, and horizontally scrollable content, plus smaller header spacing on phones.

## Validation

- `npm test`: 229 tests passed.
- `npm run check:i18n`: all 11 translated locales passed (2,679 keys each).
- Calculator code-splitting targets: all local dynamic-import targets exist.
- The calculation engines and formulas were not modified.

A production `next build` / TypeScript typecheck was not run in this environment because the project's npm dependencies were not available and `npm ci` did not complete. Run these locally before deployment:

```bash
npm ci
npm run typecheck
npm run build
```
