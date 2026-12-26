# Functivo Phase 39 — Market Ticker Repair

## Why Phase 38 showed no crypto prices

A review of the delivered Phase 38 files found a race in `MarketTicker.tsx`: WebSocket messages arriving before the initial `/api/markets` response were dropped while the payload state was still `null`. If the initial market request did not return a payload, the live stream could not initialize the ticker. The periodic market refresh could also replace more recent stream observations.

The Phase 38 REST fallback also queried Binance's alternate host and Kraken sequentially. A slow or unreachable provider could consume most of a serverless request's execution budget before the next source was tried. When the snapshot was empty, the client returned early without storing provider status, leaving only a generic no-price message.

## What changed in Phase 39

1. Fixed the WebSocket startup race: an incoming quote can now create the first ticker payload.
2. The periodic `/api/markets` refresh merges recent live crypto observations rather than overwriting them.
3. Binance's two public REST market-data hosts and Kraken's public ticker are requested concurrently, each with a bounded timeout.
4. Added Coinbase Exchange public product tickers as a third fallback for supported products not covered by Binance or Kraken. Coinbase's endpoint supplies the latest trade price; the app does not invent a 24-hour percentage for it.
5. The browser polls `/api/markets/crypto` every 15 seconds when the page is visible. Fresh WebSocket prices remain preferred over REST snapshots.
6. Provider states are always stored, including when the returned quote array is empty. The empty-state tooltip and inline diagnostic now show Binance, Kraken and Coinbase states.
7. The marquee remains animated on mobile unless the visitor's operating system explicitly requests reduced motion. In reduced-motion mode, it remains manually scrollable.
8. No fixed, demo, or fabricated market prices were added.

## Provider details and limitations

- Binance Spot: public 24-hour ticker REST and public WebSocket market streams. USDT-quoted pairs are displayed as USD-equivalent, not as direct USD executions.
- Kraken: public REST ticker and public WebSocket v2 ticker stream. The REST parser does not label Kraken's UTC-day open as a rolling-24-hour percentage.
- Coinbase Exchange: public product ticker fallback for BTC, ETH, XRP, SOL, DOGE, USDC and ADA when the first two providers do not supply those assets. This fallback gives the latest trade price only; no 24-hour percentage is derived from it.
- Actual provider availability depends on the deployment host's outbound network access, regional restrictions and the exchange's current market listings/rate limits.

## Verification in this preparation environment

- `npm test`: **158 tests passed**.
- `npm run check:i18n`: all 10 non-English locales complete; 2,024 keys each.
- Parser tests cover Binance, Kraken and Coinbase response normalization and source-priority merging.
- UI regression tests check initial WebSocket state creation, the REST fallback, provider status rendering and the mobile marquee CSS.
- Next.js build and `tsc --noEmit` were not run successfully because this ZIP does not contain `node_modules`; dependencies would have to be installed in the target environment first.
- Outbound DNS/connectivity from the preparation container to the live exchange hosts could not be verified. Fixture tests verify parsing and merge behavior, not a live market connection.

## Deployment check

After deploying this version, open `/api/markets/crypto` directly in the same domain. A healthy response should contain a non-empty `quotes` array and a `providers` object with `binance`, `kraken` and `coinbase` states. If quotes are empty and all provider states are `unavailable`, the deployed server cannot currently reach the public market-data APIs (or the upstream endpoints are rejecting the requests). The ticker now shows the per-provider state in its no-price message so the issue is diagnosable rather than silent.

Also inspect the browser Network panel for `/api/markets/crypto`. If the endpoint contains quotes but the marquee is blank, the remaining issue is client-side rendering/CSS or the page is still serving a cached older deployment.

## Official API references

- Binance public market data-only REST and WebSocket hosts: https://developers.binance.com/docs/binance-spot-api-docs/faqs/market_data_only
- Binance Spot WebSocket streams: https://developers.binance.com/docs/binance-spot-api-docs/web-socket-streams
- Kraken public REST ticker: https://docs.kraken.com/api/docs/rest-api/get-ticker-information
- Kraken public endpoint examples: https://support.kraken.com/in/articles/360000919986-public-endpoint-examples-you-can-try-them-directly-in-a-web-browser-
- Coinbase Exchange public product ticker: https://docs.cdp.coinbase.com/exchange/reference/exchangerestapi_getproductticker
