# Phase 42 — Practical UX and distribution improvements

This phase adds three user-facing improvements to calculator pages.

## Result image sharing

- The calculator toolbar now includes an image action.
- The current visible field values and result rows are rendered to a PNG using the browser canvas.
- Where the browser supports file sharing, the native share sheet is used; otherwise the PNG downloads to the device.
- The share image includes the Functivo name and the calculator URL.
- The image is generated locally in the browser; no form values are sent to a server.

## Scenario comparison

- Financial and currency calculators expose a comparison panel.
- A visitor saves the current values as Scenario A, changes the calculator inputs, and captures the current values as Scenario B.
- The panel compares matching visible labels side by side and marks changed values without guessing units or recalculating the displayed values.
- Comparison snapshots stay in component memory and are cleared when the page is left or the visitor clears the panel.

## Calculator embeds

- Non-game calculators expose an embed-code panel with a configurable height.
- The generated iframe loads `/embed/{locale}/{slug}` on the current Functivo origin.
- The embed route has no site-wide header, footer, related-calculator list or ads. It retains a compact Functivo attribution link back to the full calculator page.
- Embed routes are marked `noindex,follow` so duplicate calculator interfaces do not compete with the canonical calculator pages.
- Locale, slug, origin protocol and iframe height are validated before code generation.

## Verification

- `npm test`: 190 tests pass, including four new helper tests for scenario comparison, iframe code validation and height bounds.
- `npm run check:i18n`: all 11 locales contain the same 2,592 non-empty keys.
- A full Next.js build and dependency-backed TypeScript check could not be run in this environment because package installation timed out and the npm cache lacks the required `yaml` package.
