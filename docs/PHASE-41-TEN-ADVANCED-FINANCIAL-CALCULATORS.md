# Functivo Phase 41 — Ten Advanced Financial Calculators

## Scope

Added ten financial calculators after checking the existing registry and the Phase 40 calculator set. The new slugs are unique and are published in the `finance` category. Each tool has its own UI fields, live recalculation from user inputs, result breakdown, formula metadata, localized name/description, guide content, and calculator-specific limitations.

## Calculators

| Slug | Purpose | Inputs | Main outputs |
|---|---|---|---|
| `dcf-valuation` | Discounted cash-flow stock valuation | Current free cash flow, forecast growth, discount rate, terminal growth, forecast years, shares, debt, cash, margin of safety | Forecast and terminal present values, enterprise value, equity value, fair value per share, safety-adjusted share value |
| `options-profit` | Call/put expiry payoff | Call or put, long or short, contracts, contract multiplier, premium, strike, expiry underlying price, fee per contract | Intrinsic value, gross and net P/L, fees, break-even, maximum loss/profit or unlimited-risk flags |
| `bond-yield` | Bond yield-to-maturity | Face value, coupon rate, market price, years to maturity, coupon frequency | Nominal YTM, effective annual YTM, current yield, annual and total coupons, premium/discount to par |
| `rental-roi` | Rental property operating return | Purchase price, down payment, closing costs, monthly rent, vacancy, operating costs, property tax, insurance, maintenance, management fee, mortgage payment | Effective rent, operating costs, NOI, annual cash flow, cap rate, cash-on-cash return, gross yield, payback, invested cash |
| `crypto-liquidation` | Isolated-margin liquidation estimate | Long/short, entry price, position notional, leverage, maintenance margin, liquidation fee | Initial margin, estimated liquidation price, distance to liquidation, notional |
| `portfolio-risk` | Portfolio return and risk statistics | Periodic percentage returns, annual risk-free rate, daily/weekly/monthly frequency | Observation count, average periodic return, annualized arithmetic return, annualized volatility, Sharpe ratio, maximum drawdown, ending index value |
| `capital-gains` | Capital-gains tax estimate | Cost basis, sale proceeds, selling costs, holding months, long-term threshold, short/long rates, allowance | Realized gain/loss, taxable gain, applicable entered rate, estimated tax, after-tax gain |
| `npv-irr` | Project cash-flow analysis | Initial outlay, discount rate, ordered periodic cash flows | NPV, IRR when a unique root is found, profitability index, payback period, multiple-IRR warning |
| `futures-pl` | Futures contract P/L | Long/short, contract count, entry/exit prices, multiplier, margin per contract, round-trip commission, exchange fees | Gross/net P/L, commissions, total fees, notional, margin required, return on margin, points gained/lost |
| `etf-cost` | ETF expense-ratio impact | Initial investment, monthly contribution, gross annual return, expense ratio, years | Ending value after/before fees, fee drag, estimated fees paid, total contributions |

## Market placement

- Stocks: DCF valuation, options payoff, bond yield, portfolio risk, capital gains, ETF costs, NPV/IRR, and selected existing tools.
- Indices: bond yield, options payoff, futures P/L, portfolio risk, ETF costs, NPV/IRR, and selected existing tools.
- Crypto: liquidation estimate, options payoff, futures P/L, portfolio risk, capital gains, DCA, position sizing, and P/L.
- Metals: futures P/L, options payoff, portfolio risk, capital gains, DCA, position sizing, and P/L.
- Forex: pip value, futures P/L, options payoff, portfolio risk, position sizing, and P/L.
- Energy/agriculture: futures P/L, options payoff, portfolio risk, position sizing, P/L, and DCA.
- Rental property ROI is listed in the general Finance calculators category because the existing market taxonomy does not contain a real-estate market page.

Market pages link to these calculators; market quotes are not automatically injected into calculator fields. All tools use inputs entered by the visitor.

## Formula and model notes

- DCF uses a multi-period free-cash-flow forecast and Gordon-growth terminal value. It rejects a discount rate that is not greater than terminal growth.
- Options calculates intrinsic value and expiry payoff; it does not price an option before expiration using Black–Scholes or an implied-volatility model.
- Bond YTM solves the periodic discount rate numerically from coupon and principal cash flows.
- Rental ROI calculates effective rent, operating expenses, NOI and debt-service cash flow; property appreciation and tax effects are not modeled.
- Crypto liquidation is explicitly an approximation for isolated margin. Exchange risk tiers, maintenance brackets, mark price, funding, cross margin and exchange-specific rules can change the actual level.
- Portfolio risk uses sample standard deviation, chosen periods per year, arithmetic annualization and a return-series drawdown calculation.
- Capital-gains tax is a generic estimator using user-entered rates and thresholds, not country-specific tax logic.
- NPV discounts equally spaced periodic cash flows. IRR is returned only when one sign-changing root is found in the search range; unconventional cash flows can produce multiple or no roots.
- Futures P/L assumes a linear contract and a user-supplied multiplier and fees; funding, rolls, slippage and tax are not modeled unless included in costs.
- ETF projection assumes a constant gross annual return, fixed expense ratio, monthly compounding and end-of-month contributions.

## Localization

All 11 locale files are updated: English, Arabic, German, Spanish, French, Hindi, Brazilian Portuguese, European Portuguese, Russian, Turkish and Simplified Chinese. Inputs, select options, outputs, warnings, names, descriptions, formulas and help keys are localized. Arabic layout continues to use the existing RTL handling.

## Validation

- `npm test`: 176 tests passed.
- `npm run check:i18n`: all 10 non-English locales complete; 2,431 keys per locale, no missing/extra/empty values or placeholder/spacing errors.
- TypeScript transpilation diagnostics for changed TS/TSX files: zero syntax diagnostics.
- Full `npm run typecheck` could not complete because the environment's partial dependency installation lacks type definition files for `node`, `prop-types`, `react` and `react-dom`. A full Next.js production build is therefore not certified in this environment.

## Reproduction scripts

- `scripts/add-phase41-locales.mjs` adds the new calculator labels and metadata.
- `scripts/enhance-phase41-guides.mjs` adds calculator-specific limitations and localized guide content.
- `tests/phase41-advanced-financial-tools.test.mts` verifies calculation examples, invalid inputs, registry uniqueness, localization and market integration.
