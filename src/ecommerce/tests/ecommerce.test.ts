import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_ECOMMERCE_INPUT,
  SCENARIO_PRESETS,
  analyzeEcommerceUnitEconomics,
  buildEcommerceCsvExport,
  computeBreakEvenMetrics,
  computeCohortAndLtv,
  computeFatigueAnalysis,
  computeGoalSolvers,
  computeOrderEconomics,
  computeTornadoSensitivity,
  deserializeEcommerceFromQuery,
  formatMoney,
  getCurrencyDecimals,
  parseLocalizedNumber,
  serializeEcommerceToQuery,
} from "../engine";

function approxEqual(actual: number, expected: number, tol: number, msg?: string) {
  assert.ok(
    Math.abs(actual - expected) <= tol,
    `${msg ?? "approxEqual"}: expected ${expected} ± ${tol}, got ${actual}`
  );
}

test("VAT / Tax-Inclusive Equivalence & Baseline CM1/CM2/CM3 + Return Drag", () => {
  const taxIncl = computeOrderEconomics(DEFAULT_ECOMMERCE_INPUT);
  const taxExcl = computeOrderEconomics({
    ...DEFAULT_ECOMMERCE_INPUT,
    listPrice: 100,
    taxInclusive: false,
    vatRate: 0.2,
  });

  approxEqual(taxIncl.netSellingPrice, 100, 1e-6);
  approxEqual(taxIncl.grossTotal, 120, 1e-6);
  approxEqual(taxIncl.vatCollected, 20, 1e-6);
  approxEqual(taxIncl.cm2, taxExcl.cm2, 1e-6, "Tax inclusive vs exclusive equivalence");

  // Exact baseline vector
  approxEqual(taxIncl.netRevenue, 90, 1e-6, "Post-return Net Revenue");
  approxEqual(taxIncl.expectedCogs, 27.9, 1e-6, "Expected COGS");
  approxEqual(taxIncl.cm1, 62.1, 1e-6, "CM1");
  approxEqual(taxIncl.cm2, 44.72, 1e-2, "CM2");
  approxEqual(taxIncl.cm3Paid, 19.72, 1e-2, "CM3");

  // Pre-return > Post-return and Return Drag exact check
  assert.ok(taxIncl.preReturn.cm2 > taxIncl.cm2);
  approxEqual(taxIncl.returnDragPerOrder, taxIncl.preReturn.cm2 - taxIncl.cm2, 1e-9);
});

test("Break-Even ROAS, Orders, Revenue, MER & Funnel Math", () => {
  const analysis = analyzeEcommerceUnitEconomics(DEFAULT_ECOMMERCE_INPUT);
  const { breakeven, economics } = analysis;

  assert.equal(breakeven.breakEvenGrossRoas.status, "OK");
  assert.equal(breakeven.breakEvenNetRoas.status, "OK");
  assert.equal(breakeven.currentGrossRoas.status, "OK");
  assert.equal(breakeven.breakEvenTotalOrders.status, "OK");
  assert.equal(breakeven.breakEvenNetRevenue.status, "OK");
  assert.equal(breakeven.breakEvenGrossRevenue.status, "OK");

  if (breakeven.breakEvenGrossRoas.status === "OK") {
    approxEqual(breakeven.breakEvenGrossRoas.value, 120 / 44.72, 1e-3, "BE Gross ROAS");
  }
  if (breakeven.breakEvenNetRoas.status === "OK") {
    approxEqual(breakeven.breakEvenNetRoas.value, 90 / 44.72, 1e-3, "BE Net ROAS");
  }
  if (breakeven.currentGrossRoas.status === "OK") {
    approxEqual(breakeven.currentGrossRoas.value, 4.8, 1e-4, "Current Gross ROAS");
  }
  if (breakeven.breakEvenTotalOrders.status === "OK") {
    assert.equal(Math.ceil(breakeven.breakEvenTotalOrders.value), 254);
  }
  if (breakeven.breakEvenNetRevenue.status === "OK") {
    approxEqual(breakeven.breakEvenNetRevenue.value, 22819.47, 1.0, "BE Net Rev");
  }
  if (breakeven.breakEvenGrossRevenue.status === "OK") {
    approxEqual(breakeven.breakEvenGrossRevenue.value, 30425.96, 1.5, "BE Gross Rev");
  }

  // Organic share lifts MER strictly above paid Gross ROAS
  const withOrganic = analyzeEcommerceUnitEconomics({
    ...DEFAULT_ECOMMERCE_INPUT,
    organicShare: 0.3,
  });
  assert.equal(withOrganic.breakeven.mer.status, "OK");
  assert.equal(withOrganic.breakeven.currentGrossRoas.status, "OK");
  if (
    withOrganic.breakeven.mer.status === "OK" &&
    withOrganic.breakeven.currentGrossRoas.status === "OK"
  ) {
    assert.ok(withOrganic.breakeven.mer.value > withOrganic.breakeven.currentGrossRoas.value);
    approxEqual(
      withOrganic.breakeven.mer.value,
      withOrganic.breakeven.currentGrossRoas.value / 0.7,
      1e-6
    );
  }

  // Funnel mode (CPC / CVR)
  const funnel = analyzeEcommerceUnitEconomics({
    ...DEFAULT_ECOMMERCE_INPUT,
    cpaMode: "funnel",
    cpc: 0.8,
    conversionRate: 0.032,
  });
  approxEqual(funnel.economics.effectivePaidCpa, 25, 1e-6);
  assert.equal(funnel.breakeven.breakEvenConversionRate.status, "OK");
  if (funnel.breakeven.breakEvenConversionRate.status === "OK") {
    approxEqual(funnel.breakeven.breakEvenConversionRate.value, 0.8 / economics.cm2, 1e-6);
  }
});

test("COD Blend, Return Rate 100% Guard & UNREACHABLE Solvers (No NaN/Infinity)", () => {
  const extreme = analyzeEcommerceUnitEconomics({
    ...SCENARIO_PRESETS.highVolumeCod,
    returnRate: 1.0,
    conversionRate: 0,
    cpaMode: "funnel",
    monthlyAdSpend: 0,
  });

  assert.ok(Number.isFinite(extreme.economics.cm2));
  assert.ok(Number.isFinite(extreme.economics.cm3Paid));
  assert.equal(extreme.breakeven.breakEvenGrossRoas.status, "UNREACHABLE");
  assert.equal(extreme.breakeven.breakEvenTotalOrders.status, "UNREACHABLE");
  assert.equal(extreme.solvers.forTargetCm3.minListPrice.status, "UNREACHABLE");
  assert.equal(extreme.cohort.rows.length, 12);
  for (const r of extreme.cohort.rows) {
    assert.ok(Number.isFinite(r.netCashFlow));
    assert.ok(Number.isFinite(r.cumulativeCashFlow));
  }
});

test("Ad Fatigue Peak S* and Upper Break-Even Bisection", () => {
  const analysis = analyzeEcommerceUnitEconomics(DEFAULT_ECOMMERCE_INPUT);
  const { fatigue, economics, breakeven } = analysis;

  // Optimal spend S* = S0 * ((1 - theta) * CM2 / CPA0)^(1/theta)
  const expectedSStar =
    10000 * Math.pow((0.7 * economics.cm2) / economics.effectivePaidCpa, 1 / 0.3);
  approxEqual(fatigue.optimalSpend, expectedSStar, 0.5, "Optimal fatigue spend S*");
  assert.ok(fatigue.optimalProfit >= breakeven.monthlyFirstOrderProfit - 1e-3);

  assert.equal(fatigue.upperBreakEvenSpend.status, "OK");
  if (fatigue.upperBreakEvenSpend.status === "OK") {
    assert.ok(fatigue.upperBreakEvenSpend.value > fatigue.optimalSpend);
  }

  // Zero fatigue solver path
  const zeroFatigue = analyzeEcommerceUnitEconomics({
    ...DEFAULT_ECOMMERCE_INPUT,
    adFatigueTheta: 0,
    targetMonthlyProfit: 10000,
  });
  assert.equal(zeroFatigue.solvers.forTargetProfit.requiredAdSpend.status, "OK");
});

test("12-Month Cohort Cash-Flow, Working Capital Trough, Restock Lead & Payout Lag", () => {
  const analysis = analyzeEcommerceUnitEconomics({
    ...DEFAULT_ECOMMERCE_INPUT,
    cpaDriftMonthly: 0,
    restockLeadMonths: 1,
    payoutLagMonths: 0,
  });
  const { cohort } = analysis;
  const m1 = cohort.rows[0];
  // With restockLead=1, M1 includes initial stock + M2 restock => sharp negative trough
  assert.ok(m1.netCashFlow < -8500 && m1.netCashFlow > -10000, `Unexpected M1 cash flow: ${m1.netCashFlow}`);
  approxEqual(cohort.maxWorkingCapitalTrough, m1.netCashFlow, 1e-6);
  assert.equal(cohort.troughMonth, 1);
  assert.ok(cohort.month12CumulativeCash > 55000 && cohort.month12CumulativeCash < 75000);
  assert.equal(cohort.cashPaybackDays.status, "OK");
  if (cohort.cashPaybackDays.status === "OK") {
    assert.ok(cohort.cashPaybackDays.value > 60 && cohort.cashPaybackDays.value < 130);
  }

  // Discounted LTV <= Undiscounted LTV
  assert.ok(cohort.ltv12Discounted < cohort.ltv12Undiscounted);

  // Payout lag of 2 months delays cashInflow in M1 and M2 to 0
  const lagged = analyzeEcommerceUnitEconomics({
    ...DEFAULT_ECOMMERCE_INPUT,
    payoutLagMonths: 2,
  });
  assert.equal(lagged.cohort.rows[0].cashInflow, 0);
  assert.equal(lagged.cohort.rows[1].cashInflow, 0);
  assert.ok(lagged.cohort.rows[2].cashInflow > 0);
});

test("Goal Solvers: Target CM3%, Target Profit, and Target Payback Days", () => {
  const analysis = analyzeEcommerceUnitEconomics({
    ...DEFAULT_ECOMMERCE_INPUT,
    targetCm3Pct: 0.15,
    targetMonthlyProfit: 3500,
    targetPaybackDays: 90,
  });
  const { solvers, economics, fatigue } = analysis;

  // Max CPA = CM2 - 0.15 * R_net
  approxEqual(solvers.forTargetCm3.maxCpa, economics.cm2 - 0.15 * economics.netRevenue, 1e-6);
  assert.equal(solvers.forTargetCm3.minListPrice.status, "OK");
  if (solvers.forTargetCm3.minListPrice.status === "OK") {
    const check = computeOrderEconomics({
      ...DEFAULT_ECOMMERCE_INPUT,
      listPrice: solvers.forTargetCm3.minListPrice.value,
    });
    approxEqual(check.cm3PaidMarginPct, 0.15, 1e-4);
  }

  assert.ok(fatigue.optimalProfit > 3500);
  assert.equal(solvers.forTargetProfit.requiredAdSpend.status, "OK");

  // Unreachable profit above fatigue peak returns typed UNREACHABLE
  const tooHigh = analyzeEcommerceUnitEconomics({
    ...DEFAULT_ECOMMERCE_INPUT,
    targetMonthlyProfit: 12000,
  });
  assert.equal(tooHigh.solvers.forTargetProfit.requiredAdSpend.status, "UNREACHABLE");
});

test("Tornado Sensitivity, ISO Currency Decimals, Multilingual Digits, CSV & URL Round-Trip", () => {
  const tornado = computeTornadoSensitivity(DEFAULT_ECOMMERCE_INPUT, 0.15);
  assert.equal(tornado.length, 6);
  assert.ok(tornado[0].swing >= tornado[5].swing);
  const cpaDriver = tornado.find((d) => d.id === "cpa");
  assert.ok(cpaDriver && cpaDriver.highProfit < cpaDriver.baseCm3OrProfit);

  // ISO 4217 decimals
  assert.equal(getCurrencyDecimals("JPY"), 0);
  assert.equal(getCurrencyDecimals("KRW"), 0);
  assert.equal(getCurrencyDecimals("BHD"), 3);
  assert.equal(getCurrencyDecimals("KWD"), 3);
  assert.equal(getCurrencyDecimals("SAR"), 2);
  assert.ok(formatMoney(1234.5, "XYZ", "en").includes("XYZ"));

  // Multilingual digit normalization
  approxEqual(parseLocalizedNumber("١٢٠٫٥٠"), 120.5, 1e-9);
  approxEqual(parseLocalizedNumber("۱٬۲۳۴"), 1234, 1e-9);
  approxEqual(parseLocalizedNumber("७५.५"), 75.5, 1e-9);
  approxEqual(parseLocalizedNumber("৬৪٫২"), 64.2, 1e-9);
  approxEqual(parseLocalizedNumber("1 234,50"), 1234.5, 1e-9);
  approxEqual(parseLocalizedNumber("−25"), -25, 1e-9);

  // CSV BOM + CRLF + raw decimals
  const a = analyzeEcommerceUnitEconomics(DEFAULT_ECOMMERCE_INPUT);
  const b = analyzeEcommerceUnitEconomics(SCENARIO_PRESETS.brandedHighMargin);
  const csv = buildEcommerceCsvExport({
    analysisA: a,
    analysisB: b,
    labels: {
      sectionInputs: "Inputs",
      sectionWaterfall: "Waterfall",
      sectionBreakEven: "Break-Even",
      sectionSolvers: "Solvers",
      sectionCohort: "12M Cohort",
      sectionSensitivity: "Sensitivity",
      sectionInsights: "Insights",
      sectionCompare: "Compare",
      scenarioA: "Scenario A",
      scenarioB: "Scenario B",
      delta: "Delta",
      colMonth: "Month",
      colNewOrders: "New",
      colRepeatOrders: "Repeat",
      colTotalOrders: "Total",
      colNetRev: "Net Rev",
      colCashIn: "Cash In",
      colCogsOut: "COGS Out",
      colNetCash: "Net Cash",
      colCumCash: "Cum Cash",
      colWcGap: "WC Gap",
    },
  });
  assert.ok(csv.startsWith("\uFEFF"), "CSV missing UTF-8 BOM");
  assert.ok(csv.includes("\r\n"), "CSV missing CRLF line endings");
  assert.ok(!csv.includes("NaN") && !csv.includes("Infinity"));

  // URL round-trip
  const qs = serializeEcommerceToQuery(SCENARIO_PRESETS.highVolumeCod);
  const decoded = deserializeEcommerceFromQuery(qs, DEFAULT_ECOMMERCE_INPUT);
  assert.equal(decoded.currency, "SAR");
  approxEqual(decoded.codShare, 0.6, 1e-9);
  approxEqual(decoded.returnRate, 0.22, 1e-9);
  assert.equal(decoded.payoutLagMonths, 1);

  // Ensure helper exports remain callable
  const e = computeOrderEconomics(DEFAULT_ECOMMERCE_INPUT);
  const be = computeBreakEvenMetrics(DEFAULT_ECOMMERCE_INPUT, e);
  const fat = computeFatigueAnalysis(DEFAULT_ECOMMERCE_INPUT, e, be);
  const coh = computeCohortAndLtv(DEFAULT_ECOMMERCE_INPUT, e, be);
  const sol = computeGoalSolvers(DEFAULT_ECOMMERCE_INPUT, e, be, fat);
  assert.ok(coh.rows.length === 12 && Number.isFinite(sol.forTargetCm3.maxCpa));
});

import { ECOMMERCE_BUNDLES } from "../i18n/index";
import { GLOBAL_CALCULATORS } from "../../lib/calculators";
import sitemap from "../../app/sitemap";
import { HEADER_NAV_LABELS } from "../../i18n/nav-labels";
import { FLAGSHIP_SHOWCASE_COPY } from "../../i18n/flagship-showcase";

function collectShapeKeys(obj: unknown, prefix = ""): string[] {
  if (obj === null || typeof obj !== "object") return [prefix];
  if (Array.isArray(obj)) {
    return obj.length > 0 ? [`${prefix}[]`, ...collectShapeKeys(obj[0], `${prefix}[]`)] : [`${prefix}[]`];
  }
  const keys = Object.keys(obj as Record<string, unknown>).sort();
  return keys.flatMap((k) =>
    collectShapeKeys((obj as Record<string, unknown>)[k], prefix ? `${prefix}.${k}` : k)
  );
}

test("16-locale E-Commerce i18n bundles have 100% identical key parity & character limits", () => {
  const expectedLocales = [
    "en", "ar", "es", "fr", "de", "pt", "tr", "zh",
    "ru", "hi", "ja", "ko", "it", "bn", "id", "ur",
  ] as const;
  assert.deepEqual(Object.keys(ECOMMERCE_BUNDLES).sort(), [...expectedLocales].sort());
  const baseShape = collectShapeKeys(ECOMMERCE_BUNDLES.en);
  for (const loc of expectedLocales) {
    const bundle = ECOMMERCE_BUNDLES[loc];
    assert.deepEqual(
      collectShapeKeys(bundle),
      baseShape,
      `Locale '${loc}' has mismatched i18n keys`
    );
    assert.ok(bundle.seoTitle.length <= 60, `seoTitle in ${loc} exceeds 60 chars: ${bundle.seoTitle.length}`);
    assert.ok(bundle.seoDescription.length <= 155, `seoDescription in ${loc} exceeds 155 chars: ${bundle.seoDescription.length}`);
    assert.ok(bundle.disclaimer.length > 20, `Missing disclaimer in ${loc}`);
    assert.ok(bundle.faqs.length >= 8, `Expected >= 8 FAQs in ${loc}, found ${bundle.faqs.length}`);
  }
});

test("Functivo registry, sitemap (2027-01-01), nav, and flagship showcase integration across 16 locales", () => {
  const calc = GLOBAL_CALCULATORS.find((c) => c.slug === "ecommerce-unit-economics-roas-simulator");
  assert.ok(calc, "ecommerce-unit-economics-roas-simulator missing from GLOBAL_CALCULATORS");
  assert.equal(calc.category, "ecommerce");

  const sm = sitemap();
  const ecomEn = sm.find((e) => e.url.endsWith("/en/calculators/ecommerce-unit-economics-roas-simulator"));
  const ecomAr = sm.find((e) => e.url.endsWith("/ar/calculators/ecommerce-unit-economics-roas-simulator"));
  assert.ok(ecomEn && ecomAr, "ecommerce-unit-economics-roas-simulator missing from sitemap");
  assert.equal(new Date(ecomEn.lastModified!).toISOString().slice(0, 10), "2027-01-01");

  const expectedLocales = [
    "en", "ar", "es", "fr", "de", "pt", "tr", "zh",
    "ru", "hi", "ja", "ko", "it", "bn", "id", "ur",
  ] as const;

  for (const loc of expectedLocales) {
    assert.ok(
      HEADER_NAV_LABELS[loc].featuredLabels["ecommerce-unit-economics-roas-simulator"],
      `Missing featuredLabel for ${loc}`
    );
    const sc = FLAGSHIP_SHOWCASE_COPY[loc];
    assert.ok(sc.ecomTitle && sc.ecomDesc && sc.ecomCta && sc.ecomPills.length === 3, `Missing showcase copy for ${loc}`);
  }
});

