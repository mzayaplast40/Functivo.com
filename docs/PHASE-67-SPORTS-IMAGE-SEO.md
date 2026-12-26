# Phase 67 — Sports Game Image SEO

Updated the five sports game image sets for Google image previews and social sharing.

## Image deliverables

- Social/Open Graph JPEG: 1200 × 630 pixels, progressive JPEG, optimized quality.
- Social WebP alternative: 1200 × 630 pixels.
- In-site cover: 640 × 360 pixels, optimized WebP.
- The five game covers are original sports illustrations; the basketball cover uses an original generated arena image.

## Integration

- Sports game registry now points to the optimized 640 × 360 WebP covers.
- Sports image alt text is translated for all 12 supported locales and reused in the game cards and game header.
- Open Graph and X/Twitter metadata include localized image alt text.
- Game-card aspect ratio now matches the source artwork (16:9) to avoid unnecessary cropping.
- Existing game routes, social JPEG URLs, and locale routing remain unchanged.

## Verification

- `npm test`: 367 passed, 0 failed.
- `npm run check:i18n`: all 12 locales complete, 3,153 keys per locale.
- Image dimensions and formats verified: 5 JPEG social previews at 1200 × 630, 5 WebP social previews at 1200 × 630, and 5 WebP in-site covers at 640 × 360.
- Full production build was not run in this environment; run `npm ci` and `npm run build` in the deployment environment before release.
