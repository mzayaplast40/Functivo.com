# Phase 69 — Sports sharing, image performance, and localization QA

## Sharing behavior
- Facebook opens the Facebook share dialog for the current localized game URL. Facebook obtains the preview artwork from the page's Open Graph metadata (`facebook-1200x630.jpg`).
- WhatsApp uses the native Web Share API with the square `whatsapp-1080x1080.jpg` when the browser supports file sharing, allowing the user to choose WhatsApp from the system share sheet. If file sharing is unavailable, it opens `wa.me` with the localized game page URL and title; the page's Open Graph preview is used by WhatsApp.
- Pinterest opens the Pin creation dialog with the vertical `pinterest-1000x1500.jpg` image, page URL, and description.
- Social button labels, progress text, and fallback notice are translated in all 12 supported locales.
- Controls wrap on narrow screens and use a minimum 44px touch target.

## Image performance
- Re-encoded all 15 social JPEGs as optimized progressive JPEGs (quality 82, optimized Huffman tables, chroma subsampling, metadata stripped).
- Preserved exact social dimensions and JPEG compatibility: Facebook 1200×630, WhatsApp 1080×1080, Pinterest 1000×1500.
- Five game cover images are already WebP and remain small (approximately 24–60 KB). Game cards use lazy loading and asynchronous decoding; the decorative game header art is now lazy-loaded too.

## Verification performed
- `npm test`: 371 tests passed, 0 failed.
- `npm run check:i18n`: all 12 locales complete, 3,158 keys each, no missing/extra/empty values or placeholder/spacing errors.
- Added sports sharing tests for the 15 image assets, dimensions/file sizes, platform destinations, WhatsApp native file-sharing path, Facebook metadata, and all 12 translated labels.
- ZIP integrity and production browser/device validation remain separate checks. A real Facebook/WhatsApp/Pinterest account flow cannot be fully simulated in the source-test environment; verify live previews after deployment using each platform's own preview/debug tools.
- `npm ci` timed out in this environment and left incomplete type packages; therefore `npm run typecheck` and `npm run build` could not be verified here. Run both after a successful clean dependency install on the deployment machine.
