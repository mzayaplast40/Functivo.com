import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_FREELANCE_INPUT,
  US_WAGE_BASE_2027,
  analyzeFreelanceRate,
  buildFreelanceCsvExport,
  computeAnnualOverhead,
  computeFteEquivalence,
  computeGoalSolvers,
  computeRateCardMatrix,
  computeRevenueWaterfall,
  computeSelfEmploymentTax,
  computeTimeAllocation,
  computeTornadoSensitivity,
  deserializeFreelanceFromQuery,
  formatMoney,
  getCurrencyDecimals,
  parseLocalizedNumber,
  serializeFreelanceToQuery,
  solveBusinessProfitFromTargetNet,
  solveRevenueFromBusinessProfit,
} from "../engine";

function approxEqual(actual: number, expected: number, tol: number, msg?: string) {
  assert.ok(
    Math.abs(actual - expected) <= tol,
    `${msg ?? "approxEqual"}: expected ${expected} ± ${tol}, got ${actual}`
  );
}

test("Time Allocation & Utilization Math", () => {
  const time = computeTimeAllocation(DEFAULT_FREELANCE_INPUT);
  approxEqual(time.netWorkingWeeks, 45.542857, 1e-4, "Net working weeks");
  approxEqual(time.grossWorkingHours, 1821.714, 1e-2, "Gross working hours");
  approxEqual(time.billableHours, 1366.286, 1e-2, "Billable hours Hb");
  approxEqual(time.utilizationPct, 75, 1e-4, "Utilization 75%");
  approxEqual(time.naiveBillableSharePct, 65.6868, 1e-2, "Naive 2080 billable share %");

  approxEqual(time.absenceHours, 264.0, 1e-2, "Absence hours");
  approxEqual(time.nonBillableHours, 455.42857, 1e-2, "Non-billable hours");
  approxEqual(time.capacityHours, 2085.714, 1e-2, "Capacity hours");
  approxEqual(time.absenceHours + time.nonBillableHours + time.billableHours, time.capacityHours, 1e-4);
});

test("Baseline Flat Mode Waterfall, Reverse Solve & Round-Trip", () => {
  const analysis = analyzeFreelanceRate(DEFAULT_FREELANCE_INPUT);
  const { waterfall, rateCard } = analysis;

  const overhead = computeAnnualOverhead(DEFAULT_FREELANCE_INPUT);
  approxEqual(overhead, 9600, 1e-4, "Annual overhead O");

  approxEqual(waterfall.businessNetProfit, 160393.42, 0.05, "Business net profit B");
  approxEqual(waterfall.invoicedRevenue, 169993.42, 0.05, "Invoiced revenue R");
  approxEqual(rateCard.targetSustainableHourly, 124.42, 0.05, "Sustainable hourly rate");
  approxEqual(waterfall.grossUpFactor, 2.1249, 1e-3, "Gross-up factor R / N");

  // Waterfall components check
  approxEqual(waterfall.selfEmploymentTax, 22663.59, 0.05, "SE tax");
  approxEqual(waterfall.incomeTax, 27670.82, 0.05, "Income tax");
  approxEqual(waterfall.taxableIncome, 138354.08, 0.05, "Taxable income T");
  approxEqual(waterfall.retirementAmount, 16039.34, 0.05, "Retirement amount");
  approxEqual(waterfall.benchReserveAmount, 8019.67, 0.05, "Bench buffer amount");
  approxEqual(waterfall.healthInsurance, 6000, 1e-4, "Health insurance");
  approxEqual(waterfall.netTakeHome, 80000.0, 0.01, "Net take-home N");

  // Forward check at R = 169,993.42
  const forwardWaterfall = computeRevenueWaterfall({
    ...DEFAULT_FREELANCE_INPUT,
    mode: "forward",
    forwardBasis: "hourly",
    forwardHourlyRate: 169993.4178 / 1366.28571,
  });
  approxEqual(forwardWaterfall.netTakeHome, 80000.0, 0.01, "Forward round-trip net");
});

test("Rate Card Matrix: Survival, Recommended, Daily, Retainer, Project & Overrun", () => {
  const analysis = analyzeFreelanceRate(DEFAULT_FREELANCE_INPUT);
  const { rateCard } = analysis;

  approxEqual(rateCard.survivalHourly, 65.69, 0.05, "Survival hourly rate");
  approxEqual(rateCard.targetSustainableHourly, 124.42, 0.05, "Target hourly rate");
  approxEqual(rateCard.recommendedHourly, 143.08, 0.05, "Recommended quote hourly rate (+15%)");
  approxEqual(rateCard.dailyRate, 995.36, 0.05, "Daily rate (8h)");
  approxEqual(rateCard.dailyRecommendedRate, 1144.66, 0.05, "Daily recommended rate (8h)");
  approxEqual(rateCard.weeklySprintRate, 4976.8, 0.05, "Weekly sprint rate (40h)");
  approxEqual(rateCard.monthlyRetainerUndiscounted, 21625.4, 0.05, "Monthly retainer undiscounted");
  approxEqual(rateCard.monthlyRetainerRate, 19462.86, 0.05, "Monthly retainer discounted (-10%)");

  approxEqual(rateCard.projectPrice, 17169.98, 0.05, "120h project at 15% risk buffer");
  approxEqual(rateCard.projectPriceWithRush, 21462.47, 0.05, "120h project with +25% rush");

  // Overrun effective rate: 100h quote overrun by 15% (115h actual)
  const overrunInput = { ...DEFAULT_FREELANCE_INPUT, unbilledOverrunPct: 15 };
  const overrunRateCard = computeRateCardMatrix(
    overrunInput,
    analysis.time,
    analysis.waterfall
  );
  approxEqual(overrunRateCard.effectiveHourlyWithOverrun, 108.19, 0.05, "Effective rate with 15% overrun");
});

test("Forward Mode at $90/h Baseline Vector", () => {
  const fwdAnalysis = analyzeFreelanceRate({
    ...DEFAULT_FREELANCE_INPUT,
    mode: "forward",
    forwardBasis: "hourly",
    forwardHourlyRate: 90,
  });
  const { waterfall } = fwdAnalysis;

  approxEqual(waterfall.invoicedRevenue, 122965.71, 0.05, "Forward R at $90/h");
  approxEqual(waterfall.businessNetProfit, 113365.71, 0.05, "Forward B at $90/h");
  approxEqual(waterfall.selfEmploymentTax, 16018.58, 0.05, "Forward SE tax");
  approxEqual(waterfall.incomeTax, 19205.83, 0.05, "Forward income tax");
  approxEqual(waterfall.retirementAmount, 11336.57, 0.05, "Forward retirement");
  approxEqual(waterfall.benchReserveAmount, 5668.29, 0.05, "Forward bench buffer");
  approxEqual(waterfall.netTakeHome, 55136.45, 0.05, "Forward net take-home");

  approxEqual(waterfall.taxAndFeeDragPct, 28.65, 0.05, "Tax and fee drag %");
  approxEqual(waterfall.totalLeakagePct, 55.16, 0.05, "Total leakage %");
  approxEqual(waterfall.effectiveHourlyAfterAllCosts, 40.35, 0.05, "Effective hourly after all costs");
});

test("US_SE_HELPER Mode & Social Security Cap Bisection", () => {
  // SE function cap tests
  const se100k = computeSelfEmploymentTax(100000, {
    ...DEFAULT_FREELANCE_INPUT,
    taxMode: "us_se_helper",
    usWageBase: US_WAGE_BASE_2027,
  });
  approxEqual(se100k, 14129.55, 0.05, "SE at $100k");

  const se200k = computeSelfEmploymentTax(200000, {
    ...DEFAULT_FREELANCE_INPUT,
    taxMode: "us_se_helper",
    usWageBase: US_WAGE_BASE_2027,
  });
  approxEqual(se200k, 28259.1, 0.05, "SE at $200k");

  const se250k = computeSelfEmploymentTax(250000, {
    ...DEFAULT_FREELANCE_INPUT,
    taxMode: "us_se_helper",
    usWageBase: US_WAGE_BASE_2027,
  });
  approxEqual(se250k, 30540.58, 0.05, "SE at $250k with cap binding");

  // US helper reverse solve
  const usAnalysis = analyzeFreelanceRate({
    ...DEFAULT_FREELANCE_INPUT,
    taxMode: "us_se_helper",
    halfSeDeduction: true,
  });
  approxEqual(usAnalysis.waterfall.businessNetProfit, 156217.17, 0.05, "US helper B");
  approxEqual(usAnalysis.waterfall.invoicedRevenue, 165817.17, 0.05, "US helper R");
  approxEqual(usAnalysis.rateCard.targetSustainableHourly, 121.36, 0.05, "US helper hourly rate");
  approxEqual(usAnalysis.waterfall.netTakeHome, 80000.0, 0.01, "US helper net forward check");
});

test("Bad Debt & Platform Fee Revenue Inflation", () => {
  // Bad debt 3%
  const bdAnalysis = analyzeFreelanceRate({
    ...DEFAULT_FREELANCE_INPUT,
    badDebtPct: 3,
  });
  approxEqual(bdAnalysis.waterfall.invoicedRevenue, 175250.95, 0.05, "R with 3% bad debt");

  // Bad debt 3% + Platform fee 10%
  const bdPlatAnalysis = analyzeFreelanceRate({
    ...DEFAULT_FREELANCE_INPUT,
    badDebtPct: 3,
    platformFeePct: 10,
  });
  approxEqual(bdPlatAnalysis.waterfall.invoicedRevenue, 194723.27, 0.05, "R with 3% bad debt + 10% platform fee");

  // Platform fee 10% alone
  const platAnalysis = analyzeFreelanceRate({
    ...DEFAULT_FREELANCE_INPUT,
    platformFeePct: 10,
  });
  approxEqual(platAnalysis.waterfall.invoicedRevenue, 188881.58, 0.05, "R with 10% platform fee");
  approxEqual(platAnalysis.waterfall.invoicedRevenue - 169993.42, 18888.16, 0.05, "Extra billing for 10% fee");

  // At SAME billing R = 169,993.42 with 10% fee in forward mode
  const fwdFeeWaterfall = computeRevenueWaterfall({
    ...DEFAULT_FREELANCE_INPUT,
    mode: "forward",
    forwardBasis: "hourly",
    forwardHourlyRate: 169993.4178 / 1366.28571,
    platformFeePct: 10,
  });
  approxEqual(fwdFeeWaterfall.netTakeHome, 71012.45, 0.05, "Net drop at same gross with 10% platform fee");
});

test("Goal Solvers: Work-Hours Reduction & Utilization Limits", () => {
  const analysis = analyzeFreelanceRate(DEFAULT_FREELANCE_INPUT);
  const { solvers } = analysis;

  // 30 h/week instead of 40
  approxEqual(solvers.workHoursSolver.requiredRate, 165.89, 0.05, "Required rate for 30h/week");
  approxEqual(solvers.workHoursSolver.rateIncreasePct, 33.33, 0.05, "Rate increase % for 30h/week");

  // Utilization solver at market rate $75/h
  assert.equal(solvers.utilizationSolver.minUtilizationForSurvival.status, "OK");
  if (solvers.utilizationSolver.minUtilizationForSurvival.status === "OK") {
    approxEqual(solvers.utilizationSolver.minUtilizationForSurvival.value, 80.12, 0.05, "Min utilization for survival at $75/h");
  }

  assert.equal(solvers.utilizationSolver.minUtilizationForTarget.status, "UNREACHABLE");
  if (solvers.utilizationSolver.minUtilizationForTarget.status === "UNREACHABLE") {
    approxEqual(solvers.utilizationSolver.minUtilizationForTarget.bestAchievable!, 124.42, 0.05, "Required utilization > 100%");
  }
});

test("2,080-Hour Trap, DSO Float, Runway & FTE Equivalence", () => {
  const analysis = analyzeFreelanceRate(DEFAULT_FREELANCE_INPUT);
  const { waterfall, fte } = analysis;

  // 2,080-Hour Trap
  const naiveRate = waterfall.invoicedRevenue / 2080;
  approxEqual(naiveRate, 81.73, 0.05, "Naive rate");
  const shortfall = waterfall.invoicedRevenue - naiveRate * analysis.time.billableHours;
  approxEqual(shortfall, 58330.16, 0.05, "2080 trap annual shortfall");

  // DSO & Runway
  approxEqual(waterfall.cashFloat, 13972.06, 0.05, "Cash float for 30 days DSO");
  approxEqual(waterfall.runwayMonths, 3.77, 0.05, "Runway months");

  // FTE Equivalence
  approxEqual(fte.freelancePackageValue, 96039.34, 0.05, "Freelance package value W_f");
  approxEqual(fte.equivalentSalary, 125640.51, 0.05, "Equivalent gross salary S_eq");

  // Reverse offer comparison at S = $120k
  const fteOffer = computeFteEquivalence(
    { ...DEFAULT_FREELANCE_INPUT, compareSalaryOffer: 120000 },
    analysis.time,
    analysis.waterfall
  );
  approxEqual(fteOffer.reverseEmployeePackageValue, 91620.0, 0.05, "Employee W_e for $120k offer");
  approxEqual(fteOffer.reverseBusinessProfit, 153364.08, 0.05, "Freelance B needed to match $120k offer");
  approxEqual(fteOffer.reverseRequiredRevenue, 162964.08, 0.05, "Freelance R needed to match $120k offer");
  approxEqual(fteOffer.reverseFreelanceHourlyToMatchOffer, 119.28, 0.05, "Freelance hourly needed to match $120k offer");
});

test("Tornado Sensitivity Sorted Order & Swing Values", () => {
  const tornado = computeTornadoSensitivity(DEFAULT_FREELANCE_INPUT, "hourly");
  assert.equal(tornado.length, 6);

  // Exact swings and ranks
  assert.equal(tornado[0].id, "hoursPerWeek");
  approxEqual(tornado[0].swing, 31.6, 0.1, "Hours/week swing");
  approxEqual(tornado[0].lowValue, 142.19, 0.1);
  approxEqual(tornado[0].highValue, 110.6, 0.1);

  assert.equal(tornado[1].id, "utilization");
  approxEqual(tornado[1].swing, 25.14, 0.1, "Utilization swing");
  approxEqual(tornado[1].lowValue, 138.24, 0.1);
  approxEqual(tornado[1].highValue, 113.11, 0.1);

  assert.equal(tornado[2].id, "incomeTax");
  approxEqual(tornado[2].swing, 19.29, 0.1, "Income tax swing");
  approxEqual(tornado[2].lowValue, 134.89, 0.1);
  approxEqual(tornado[2].highValue, 115.59, 0.1);

  assert.equal(tornado[3].id, "vacationWeeks");
  approxEqual(tornado[3].swing, 10.95, 0.1, "Vacation swing");
  approxEqual(tornado[3].lowValue, 130.13, 0.1);
  approxEqual(tornado[3].highValue, 119.19, 0.1);

  assert.equal(tornado[4].id, "monthlyOverhead");
  approxEqual(tornado[4].swing, 8.79, 0.1, "Overhead swing");
  approxEqual(tornado[4].lowValue, 128.81, 0.1);
  approxEqual(tornado[4].highValue, 120.03, 0.1);

  assert.equal(tornado[5].id, "platformFee");
  approxEqual(tornado[5].swing, 6.55, 0.1, "Platform fee swing");
  approxEqual(tornado[5].lowValue, 130.97, 0.1);
  approxEqual(tornado[5].highValue, 124.42, 0.1);
});

test("Digit Normalization, CSV (BOM + CRLF + dot decimals) & URL Round-Trip", () => {
  // Digit normalization
  approxEqual(parseLocalizedNumber("٨٠٬٠٠٠"), 80000, 1e-9);
  approxEqual(parseLocalizedNumber("۱۲۴٫۴۲"), 124.42, 1e-9);
  approxEqual(parseLocalizedNumber("८०,०००"), 80000, 1e-9);
  approxEqual(parseLocalizedNumber("১২৫"), 125, 1e-9);
  approxEqual(parseLocalizedNumber("1 234,5"), 1234.5, 1e-9);
  approxEqual(parseLocalizedNumber("−5"), -5, 1e-9);

  // CSV
  const a = analyzeFreelanceRate(DEFAULT_FREELANCE_INPUT);
  const csv = buildFreelanceCsvExport({
    analysisA: a,
    inputA: DEFAULT_FREELANCE_INPUT,
    labels: {
      sectionInputs: "Inputs",
      sectionTime: "Time Allocation",
      sectionWaterfall: "Waterfall",
      sectionRateCard: "Rate Card",
      sectionFte: "FTE Equivalence",
      sectionSolvers: "Solvers",
      sectionSensitivity: "Sensitivity",
      sectionInsights: "Insights",
      metric: "Metric",
      scenarioA: "Scenario A",
      scenarioB: "Scenario B",
      delta: "Delta",
    },
  });
  assert.ok(csv.startsWith("\uFEFF"), "CSV missing UTF-8 BOM");
  assert.ok(csv.includes("\r\n"), "CSV missing CRLF");
  assert.ok(!csv.includes("NaN") && !csv.includes("Infinity"));

  // URL state round-trip
  const qs = serializeFreelanceToQuery(DEFAULT_FREELANCE_INPUT);
  const decoded = deserializeFreelanceFromQuery(qs, DEFAULT_FREELANCE_INPUT);
  assert.equal(decoded.currency, "USD");
  assert.equal(decoded.hoursPerWeek, 40);
  assert.equal(decoded.targetNetIncome, 80000);
  assert.equal(decoded.nonBillablePct, 25);
});
