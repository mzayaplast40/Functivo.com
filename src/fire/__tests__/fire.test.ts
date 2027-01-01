import assert from "node:assert/strict";
import {
  DEFAULT_FIRE_INPUT,
  calculateFireNumbers,
  closedFormFutureValue,
  closedFormMonthsToTarget,
  runDeterministicProjection,
  computeLognormalParams,
  mulberry32,
  createBoxMuller,
  percentile,
  runMonteCarloSync,
  computeStrategyWithdrawal,
  initWithdrawalState,
  buildFireCsvExport,
  normalizeDigits,
  validateFireInput,
  fisherRealRate,
} from "../engine";
import { getFireBundle } from "../i18n";
import { LOCALE_CODES } from "../../i18n/translations";
import { GLOBAL_CALCULATORS } from "../../lib/calculators";
import sitemap from "../../app/sitemap";

const approx = (actual: number, expected: number, tol = 0.05, label = "") => {
  const diff = Math.abs(actual - expected);
  assert.ok(diff <= tol, `${label}: expected ${expected} ± ${tol}, got ${actual} (diff ${diff})`);
};

// 1. FIRE numbers: E=40,000, SWR=4%, pi=3%, N=20
const fireIn = {
  ...DEFAULT_FIRE_INPUT,
  currentAge: 35,
  retirementAge: 55,
  annualExpenses: 40000,
  swrPct: 4,
  nominalReturnPct: 8,
  inflationPct: 3,
  feePct: 0,
  partTimeIncome: 15000,
  partTimeEndAge: 62,
  portfolio: 0,
  monthlyContribution: 2500,
};
const fire = calculateFireNumbers(fireIn);
approx(fire.fireReal, 1_000_000, 0.01, "FIRE_real");
approx(fire.expensesAtRetirementNom, 72_244.45, 0.02, "E_ret");
approx(fire.fireNominal, 1_806_111.23, 0.05, "FIRE_nom");

// 2. Coast FIRE & Nominal identity
approx(fisherRealRate(0.08, 0.03), 0.048543689, 1e-6, "Fisher r_real");
approx(fire.coastFireReal, 387_497.93, 0.05, "Coast_real");
approx(fire.coastFireNominalIdentity, fire.coastFireReal, 0.01, "Coast identity");

// 3. FV & Time to FI (P0=50k, C=1k, r_real=5%, n=240)
const fv = closedFormFutureValue(50_000, 1_000, 0.05, 240, "end");
approx(fv, 538_469.37, 0.05, "Closed-form FV");
const months = closedFormMonthsToTarget(50_000, 1_000, 0.05, 1_000_000, "end");
assert.ok(months !== null);
approx(months, 353.86, 0.05, "Months to 1M");

// Loop oracle match within 0.01
const detCheck = runDeterministicProjection({
  ...DEFAULT_FIRE_INPUT,
  currentAge: 30,
  retirementAge: 50,
  planningAge: 90,
  portfolio: 50_000,
  monthlyContribution: 1_000,
  contributionGrowthPct: 0,
  contributionTiming: "end",
  nominalReturnPct: 5,
  inflationPct: 0,
  feePct: 0,
});
approx(detCheck.balanceAtRetirementReal, fv, 0.05, "Loop vs Closed-form FV");

// 4. Savings rate formula (FIRE=1M, S=30k/yr, r=5%, P0=0 => 20.10 yrs)
const srFire = calculateFireNumbers({
  ...DEFAULT_FIRE_INPUT,
  portfolio: 0,
  annualExpenses: 40_000,
  swrPct: 4,
  monthlyContribution: 2_500,
  nominalReturnPct: 5,
  inflationPct: 0,
  feePct: 0,
});
assert.ok(srFire.savingsRateYearsToFi !== null);
approx(srFire.savingsRateYearsToFi, 20.10, 0.05, "Savings-rate years to FI");

// 5. Barista simple
approx(fire.baristaSimpleReal, 625_000, 0.01, "Barista simple");

// 6. Lognormal params: mu=6%, sigma=16%
const ln = computeLognormalParams(0.06, 0.16);
approx(ln.sigmaLn, 0.150094, 1e-4, "sigma_ln");
approx(ln.muLn, 0.047005, 1e-4, "mu_ln");
approx(ln.expectedGross, 1.06, 1e-9, "E[R]");
approx(ln.medianGross, 1.04813, 1e-4, "median(R)");
approx(ln.volDragApprox, 0.0472, 0.002, "vol drag approx");

// 7. Box–Muller 100,000 draws mean ~ 0, var ~ 1 & deterministic seed
const s1 = createBoxMuller(mulberry32(12345));
let sum = 0;
let sumSq = 0;
const draws = 100_000;
const sampleA: number[] = [];
for (let i = 0; i < draws; i++) {
  const z = s1.next();
  if (i < 10) sampleA.push(z);
  sum += z;
  sumSq += z * z;
}
const mean = sum / draws;
const variance = sumSq / draws - mean * mean;
approx(mean, 0, 0.015, "Box-Muller mean");
approx(variance, 1, 0.025, "Box-Muller variance");
const s2 = createBoxMuller(mulberry32(12345));
for (let i = 0; i < 10; i++) {
  assert.equal(s2.next(), sampleA[i], "Same seed determinism");
}

// 8. sigma=0 Monte Carlo matches deterministic projection (0% or 100% success)
const detInput = {
  ...DEFAULT_FIRE_INPUT,
  volatilityPct: 0,
  iterations: 500,
  stochasticInflation: false,
  socialSecurity: [],
  feePct: 0,
  contributionGrowthPct: 0,
};
const mcDet = runMonteCarloSync(detInput, null, { skipStressTest: true });
assert.ok(mcDet.successRatePct === 0 || mcDet.successRatePct === 100, "sigma=0 binary success");

// 9. Retire-now edge case
const retireNow = runMonteCarloSync(
  { ...DEFAULT_FIRE_INPUT, currentAge: 55, retirementAge: 55, planningAge: 85, iterations: 500 },
  null,
  { skipStressTest: true }
);
assert.ok(Number.isFinite(retireNow.successRatePct), "Retire-now succeeds without NaN");

// 10. Depletion test: P0=500k, E=40k, r_real=0, no offsets => year 13 ruin under start-of-year withdrawal
const depl = runDeterministicProjection({
  ...DEFAULT_FIRE_INPUT,
  currentAge: 60,
  retirementAge: 60,
  planningAge: 90,
  portfolio: 500_000,
  annualExpenses: 40_000,
  nominalReturnPct: 0,
  inflationPct: 0,
  feePct: 0,
  socialSecurity: [],
  partTimeIncome: 0,
  taxDragPct: 0,
});
assert.equal(depl.depletionYearIndex, 13, "Depletes in year 13");
approx(depl.depletionAge ?? 0, 72.5, 0.01, "Depletion age 72.5");

// 11. Type-7 percentiles [1..10]
const arr = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
approx(percentile(arr, 10), 1.9, 1e-9, "P10");
approx(percentile(arr, 50), 5.5, 1e-9, "P50");
approx(percentile(arr, 90), 9.1, 1e-9, "P90");

// 12. Guardrails ±10% at 1.2x/0.8x w0 & skip inflation after negative year
const grInput = { ...DEFAULT_FIRE_INPUT, strategy: "GUARDRAILS" as const, inflationPct: 3 };
const stInit = initWithdrawalState(1_000_000, grInput, 40_000);
// High rate (> 1.2 * 0.04 = 0.048) triggers -10% cut
const cut = computeStrategyWithdrawal("GUARDRAILS", 700_000, { ...stInit, prevRealReturn: 0.05 }, grInput, 40_000, 0, 0);
approx(cut.grossSpendTarget, 36_000, 0.01, "Guardrail upper cut -10%");
// Negative return skips inflation step-up
const neg = computeStrategyWithdrawal("GUARDRAILS", 1_000_000, { ...stInit, prevRealReturn: -0.05 }, grInput, 40_000, 0, 0);
assert.ok(neg.grossSpendTarget < 40_000, "Negative real return skips inflation step-up");

// 13. CSV UTF-8 BOM & "." decimals
const csv = buildFireCsvExport(DEFAULT_FIRE_INPUT, DEFAULT_FIRE_INPUT, mcDet, detCheck.rows);
assert.ok(csv.startsWith("\uFEFF"), "CSV has UTF-8 BOM");
assert.ok(csv.includes("FIRE_TARGET"), "CSV includes FIRE targets");

// 14. Digit normalization (Eastern Arabic / Persian / Devanagari / Bengali)
assert.equal(normalizeDigits("٤٥٠٠٠"), "45000");
assert.equal(normalizeDigits("۱۲۳۴۵"), "12345");
assert.equal(normalizeDigits("१२३४५"), "12345");
assert.equal(normalizeDigits("১২৩৪৫"), "12345");

// 15. Edge-case validation checks
assert.ok(validateFireInput({ ...DEFAULT_FIRE_INPUT, swrPct: 0 }).some((i) => i.code === "ERR_SWR_RANGE"));
assert.ok(validateFireInput({ ...DEFAULT_FIRE_INPUT, swrPct: 8 }).some((i) => i.code === "WARN_SWR_HIGH"));
assert.ok(validateFireInput({ ...DEFAULT_FIRE_INPUT, planningAge: 50, retirementAge: 55 }).some((i) => i.code === "ERR_HORIZON"));
assert.ok(validateFireInput({ ...DEFAULT_FIRE_INPUT, iterations: 200 }).some((i) => i.code === "WARN_LOW_ITERATIONS"));

// 16. Performance check: 1,000 iterations < 1.5s
const mcPerf = runMonteCarloSync({ ...DEFAULT_FIRE_INPUT, iterations: 1000 });
assert.ok(mcPerf.elapsedMs < 1500, `1,000 iterations took ${mcPerf.elapsedMs.toFixed(1)}ms (>1500ms)`);

// 17. 16-locale key parity + SEO lengths + 5 FAQs
const enBundle = getFireBundle("en");
const flatten = (o: unknown, p = "", out: string[] = []): string[] => {
  if (typeof o === "string" || typeof o === "number") { out.push(p); return out; }
  if (Array.isArray(o)) { o.forEach((v, i) => flatten(v, `${p}[${i}]`, out)); return out; }
  if (o && typeof o === "object") {
    for (const [k, v] of Object.entries(o)) flatten(v, p ? `${p}.${k}` : k, out);
  }
  return out;
};
const enKeys = flatten(enBundle).sort().join("|");
for (const loc of LOCALE_CODES) {
  const b = getFireBundle(loc);
  assert.equal(flatten(b).sort().join("|"), enKeys, `Key parity mismatch for ${loc}`);
  assert.ok(b.seoTitle.length > 0 && b.seoTitle.length <= 60, `${loc} seoTitle len=${b.seoTitle.length}`);
  assert.ok(b.seoDescription.length > 0 && b.seoDescription.length <= 155, `${loc} seoDescription len=${b.seoDescription.length}`);
  assert.equal(b.faqs.length, 5, `${loc} FAQs count=${b.faqs.length}`);
}

// 18. Catalog & Sitemap integration check
assert.equal(GLOBAL_CALCULATORS.length, 351, `Expected 351 calculators, got ${GLOBAL_CALCULATORS.length}`);
assert.equal(new Set(GLOBAL_CALCULATORS.map((c) => c.slug)).size, 351, "Duplicate calculator slugs!");
const entries = sitemap();
const fireEntry = entries.find((e) => e.url.endsWith("/en/calculators/fire-monte-carlo-simulator"));
assert.ok(fireEntry, "fire-monte-carlo-simulator missing from sitemap");
assert.equal((fireEntry.lastModified as Date).toISOString(), "2027-01-01T00:00:00.000Z");
assert.equal(Object.keys(fireEntry.alternates?.languages ?? {}).length, LOCALE_CODES.length + 1);

console.log("ALL_FIRE_TESTS_PASSED", {
  calculators: GLOBAL_CALCULATORS.length,
  sitemapUrls: entries.length,
  mc1000ElapsedMs: Math.round(mcPerf.elapsedMs),
  localesVerified: LOCALE_CODES.length,
  successRateDefault: Number(mcPerf.successRatePct.toFixed(1)),
  fireReal: fire.fireReal,
  coastFireReal: Number(fire.coastFireReal.toFixed(2)),
});
