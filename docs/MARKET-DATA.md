# Functivo Markets — free public reference data

The global market ticker appears in the shared site header on every localized page. It scrolls continuously, pauses on hover/focus, respects reduced-motion settings, and links every displayed instrument to a localized detail page.

## Data providers

### Frankfurter — primary currency reference rates

- Public API: https://api.frankfurter.dev/v2/rates
- No API key or account is required.
- The service aggregates reference rates published by central banks and other official institutions. The market server requests a complete USD-based rate time series for the recent 14 days, then derives all pairs mathematically. This avoids long brittle quote lists and preserves the latest and previous published observations. If one currency is still missing, the server fills that code from XAUS where available; if a pair remains unavailable, it requests the pair directly and then tries the inverse direction. The rest of the ticker continues working even if one code is unsupported.
- The site uses the default blended `/v2/rates` feed. Frankfurter states that its blended rates may be used commercially, including in paid products; provider-specific endpoints and figures published by a provider directly remain subject to that provider's terms.
- Values are reference rates, not a real-time trading feed. Sources publish once or a few times per day. Caching is encouraged; the project caches the server-side response.
- Source/license notes: https://frankfurter.dev/ and https://frankfurter.dev/license/


### XAUS — gold, silver and supplemental currency coverage

- API: https://xaus.com/api/
- Gold and silver reference spot values are supplied in troy ounces; the gold spot response also provides gram and kilogram fields.
- The full spot response includes a USD-based FX table covering more than 160 currencies. The server uses it only to fill currency codes missing from Frankfurter and never overwrites a Frankfurter central-bank reference.
- XAUS documents a 60-second cache for gold spot, a 12-hour cache for the FX table, `fx_stale` and `data_state` flags, and indicative (non-executable) values. The website displays the last-known/stale status when applicable.
- Fair-use terms ask consumers to cache for at least 60 seconds; high-volume commercial use above 10,000 requests/day should be discussed with XAUS.
- Source and API use: https://xaus.com/api/

### World Bank Pink Sheet — global commodity benchmarks

- Landing page: https://www.worldbank.org/en/research/commodity-markets
- Provides monthly average prices in nominal U.S. dollars for precious and industrial metals, oil benchmarks, natural gas, coal, fertilizers, and important agricultural commodities.
- The included snapshot is the latest available monthly series in the World Bank's November 3, 2026 Pink Sheet release, covering October 2026. The published values are monthly averages, not today's spot prices.
- Data are refreshed automatically by `scripts/update-worldbank-commodities.py` through the scheduled GitHub Actions workflow when the official monthly workbook is updated. The site labels these values as monthly reference averages and shows the observation month.
- The default World Bank dataset licence is CC BY 4.0 unless a series is specifically labelled otherwise. The page credits the World Bank Pink Sheet and links to its licensing terms. The data are transformed into the site snapshot and may be converted to the visitor's display currency.
- Licensing: https://datacatalog.worldbank.org/public-licenses and https://www.worldbank.org/ext/en/legal/terms-conditions/datasets

### U.S. Energy Information Administration (EIA) — optional daily energy data

- API: https://www.eia.gov/opendata/
- EIA data are free and public-domain, with source acknowledgement. The API requires a free key; registration is at https://www.eia.gov/opendata/register.php.
- Add `EIA_API_KEY` to the hosting provider's server-side environment settings to use configured daily petroleum and natural-gas series. This is optional; without a key the ticker falls back to the World Bank monthly benchmarks.
- Reuse terms: https://www.eia.gov/about/copyrights_reuse.php. EIA asks users to identify the source and include the publication/observation date. Do not use the EIA logo without written permission.

## What the ticker shows

The ticker includes every commodity in the 31-series World Bank snapshot where a valid observation exists, live gold/silver spot from XAUS, major global currency pairs, and the visitor-country currency pair when available. Frankfurter supplies primary official-source rates; XAUS fills only missing currency codes. This covers precious and industrial metals, Brent/WTI/Dubai crude, coal, natural gas and LNG, grains, rice, soybeans, palm oil, coffee, tea, cocoa, sugar, cotton, and urea.

Stocks and indices (including EGX 30, S&P 500, Nasdaq, DAX, and others) remain in the directory but are not included in the ticker because a free, publicly redistributable price feed has not been verified for them. The site does not substitute estimates or prices from an unverified provider.

## Display and refresh behavior

- Prices retain their original quote currency on the detail page. The headline value may also be converted to the visitor's preferred currency using Frankfurter reference rates, with XAUS as a supplemental fallback for missing currencies; the original value remains visible.
- Country is inferred from coarse hosting country headers first, then the browser time zone, then browser language/region and finally the site-language default. No precise GPS location is requested. A manually selected currency takes precedence; the first-visit currency suggestion also prioritizes the time zone over a potentially misleading browser-language region.
- The ticker refreshes approximately once per minute; server-side caching reduces provider requests. The marquee duration grows automatically with the number of listed assets so the reading speed stays comfortable. The smooth animation is independent of the underlying source publication frequency.
- Each item shows its observation period and whether it is a daily reference, FX reference rate, or monthly average. These are informational reference prices, not guaranteed real-time executable quotes.
- If a source has no valid observation, that item is omitted rather than filled with a fabricated price.
- The ticker stays in the header and does not use the site's ad slots. Market detail pages retain their top and bottom ad slots.

## Deployment

No paid subscription is required for the baseline Frankfurter and World Bank sources. No API key is required for those sources. Optional EIA enhancement only needs a free EIA API key stored server-side as `EIA_API_KEY`; never expose it through a `NEXT_PUBLIC_` variable or commit it to the project.

Before production, install the project dependencies and run:

```bash
npm run check:i18n
npm test
npm run typecheck
npm run build
```

Localized routes:

- Directory: `/{locale}/markets`
- Asset detail: `/{locale}/markets/{slug}`

## Gold, precious metals and cryptocurrency details

- Gold and silver spot observations use the XAUS public spot API, with a minimum 60-second cache. The API reports troy-ounce spot prices and gram prices. The site calculates gram references and gold karat values from the 24K spot reference: `24K gram price * karat / 24`.
- One troy ounce is `31.1034768` grams. Karat presets are locale/country defaults to help the visitor start with a familiar value; they are not legal hallmarking rules. The calculator estimates metal-content value only and excludes workmanship, stones, taxes, seller spreads and resale deductions.
- If XAUS is unavailable, gold and silver fall back to the dated World Bank monthly reference in the repository. The page must retain the actual source date and frequency; do not label a monthly fallback as live.
- The gold page presents the troy ounce and 24K gram reference, then calculates the 24K/22K/21K/18K/14K/10K/9K theoretical gram values. When the XAUS intraday series confirms at least 20 hours of coverage, the ticker and details calculate the 24-hour change from that 5-minute observation series; otherwise the page omits the 24-hour change rather than using an older daily observation. Country presets merely choose a convenient default and available selector options; they are not a statement of local legal hallmark rules.
- Other precious metals with a World Bank troy-ounce unit show both per-ounce and per-gram reference calculations. Industrial metals remain quoted in their source unit, such as a metric tonne.
- Bitcoin, Tether Gold (XAUT) and PAX Gold (PAXG) can use the reference fields supplied in the XAUS response. Those tokenized-gold units are digital tokens and their value may diverge from physical gold. On cryptocurrency detail pages, the comparison table lists available assets from the same source, their per-unit prices, the absolute and percentage price difference against the current asset, and the reported 24-hour change when supplied. Other aggregated quotes use the CoinMarketCap API only when `CMC_API_KEY` is present and `CMC_PUBLIC_DISPLAY_ALLOWED=true` is explicitly set by the authorized site operator after reviewing the current plan, audience, advertising model and public-display rights. The key is never sent to the browser.
- The CoinMarketCap Basic tier is listed by the provider as free with a monthly credit allowance and commercial-use terms. The API still has use limits and attribution requirements, and public display in an ad-supported site should be checked against the actual agreement and end-user conditions before setting `CMC_PUBLIC_DISPLAY_ALLOWED=true`. The flag is an explicit operator confirmation, not a claim that every use is automatically covered. Do not use the keyless endpoint in production as a substitute for a production licence.
- No exchange links, wallets, trading actions, or buy/sell recommendations are provided. The cryptocurrency section is informational only.

### Binance Spot and Kraken — public live cryptocurrency streams

- Binance provides public spot-market REST snapshots and WebSocket ticker streams without API keys. The site obtains an initial 24-hour snapshot from `https://data-api.binance.vision/api/v3/ticker/24hr`, then subscribes to the `@ticker` streams through `wss://data-stream.binance.vision` for live updates. The exchange documents ticker updates at approximately one-second intervals.
- Kraken provides an independent unauthenticated public ticker stream at `wss://ws.kraken.com/v2`. It is kept as a per-symbol fallback when Binance has not updated that symbol recently. Kraken snapshots and trade events include last price, 24-hour change and timestamp.
- The client subscribes only to the nine mapped major pairs (BTC, ETH, BNB, XRP, SOL, DOGE, USDC, TRX and ADA). Binance USDT-quoted markets are represented as USD-equivalent; the page identifies the source and does not present this as an executable USD quote. XAUT/PAXG remain sourced from XAUS when available.
- These are exchange-specific prices, not a consolidated market-wide index. Venue spreads, liquidity and last-trade times can differ. The site uses no trading/authentication permissions and never asks for the visitor's wallet or exchange credentials.
- Documentation: https://developers.binance.com/docs/binance-spot-api-docs/web-socket-streams and https://docs.kraken.com/api/docs/websocket-v2/ticker.

## Important coverage and licensing boundary

- The word “live” is used only for actual exchange streaming or the XAUS spot endpoint. Gold/silver spot is cached for 60 seconds by XAUS; the website does not claim per-trade updates for metals.
- Forex in the free baseline remains a daily official/reference rate through Frankfurter (with XAUS only supplementing missing currencies). These values are not live interbank quotes. Frankfurter explains that the rates are published once or a few times per day: https://frankfurter.dev/.
- Stocks and cash indices are not added to the free live tape unless a source's public-display/distribution licence is confirmed. Twelve Data's free Basic plan is explicitly for internal non-display use; its business Venture plan is the tier listed for client-facing external display. A free personal API key must not be republished as a consumer website feed. See https://twelvedata.com/pricing and https://twelvedata.com/pricing-business.
- Therefore Phase 38 adds true exchange streaming for crypto and restores the ticker animation; it does not mislabel daily FX or monthly/daily stock/commodity references as live. For live public forex and exchange-listed equities, the site owner must obtain a data plan that explicitly permits external display and any required exchange entitlements.
