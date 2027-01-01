import {
  CURRENCY_META,
  EMERGENCY_ASSUMPTIONS,
  EMERGENCY_PLANNER_LIMITS,
  EMERGENCY_RULE_CONSTANTS,
  EXPENSE_CATEGORY_KEYS,
  type AccountType,
  type CurrencyCode,
  type EarnersMode,
  type ExpenseCategoryKey,
  type IncomeType,
  type JobVolatilityLevel,
  type SolveForMode,
  type TargetMonthsMode,
} from "@/lib/expansion/emergencyFundPlannerConfig";

export interface EmergencyScenarioInput {
  currency: CurrencyCode;
  expenses: Record<ExpenseCategoryKey, number>;
  nonEssentialMonthly: number;
  leanMode: boolean;
  leanFactorPct: number;
  currentSavings: number;
  accountType: AccountType;
  apyPct: number;
  inflationPct: number;
  // Household risk factors
  incomeType: IncomeType;
  earners: EarnersMode;
  dependentsCount: number;
  hasDebtObligations: boolean;
  isHomeownerNoRepairReserve: boolean;
  hasCoverageGap: boolean;
  jobVolatility: JobVolatilityLevel;
  // Target months rule
  targetMonthsMode: TargetMonthsMode;
  manualMonths: number;
  // Editable weights
  ruleBaseSalaried: number;
  ruleBaseVariable: number;
  ruleDependentsAdd: number;
  ruleDependents3PlusExtra: number;
  ruleSingleEarnerAdd: number;
  ruleDebtAdd: number;
  ruleHomeownerAdd: number;
  ruleCoverageGapAdd: number;
  ruleHighVolatilityAdd: number;
  // Unemployment replacement & starter goal
  unemploymentMonthlyBenefit: number;
  unemploymentMonthsCovered: number;
  useCustomStarterGoal: boolean;
  customStarterGoal: number;
  // Solve mode
  solveFor: SolveForMode;
  desiredGoalMonths: number;
  monthlyContribution: number;
}

export type EmergencyValidationErrorCode =
  | "invalidExpenses"
  | "negativeSavings"
  | "negativeContribution"
  | "invalidApy"
  | "invalidInflation"
  | "invalidGoalMonths"
  | "impossibleGoal";

export interface TargetMonthsFactorRow {
  key:
    | "base"
    | "dependents"
    | "singleEarner"
    | "debt"
    | "homeowner"
    | "coverageGap"
    | "highVolatility";
  monthsAdded: number;
  active: boolean;
}

export interface EmergencyProjectionPoint {
  month: number;
  dateLabel: string;
  contribution: number;
  interestEarned: number;
  balance: number;
  inflatedTarget: number;
  fundedPct: number;
}

export interface MilestoneEntry {
  key: "starter" | "oneMonth" | "threeMonths" | "target";
  targetAmount: number;
  reachedAlready: boolean;
  monthsNeeded: number | null;
  estimatedDate: string | null;
}

export interface EmergencyCalculationResult {
  ok: boolean;
  errors: EmergencyValidationErrorCode[];
  currency: CurrencyCode;
  rawEssentialMonthly: number;
  leanEssentialMonthly: number;
  effectiveMonthlyExpenses: number;
  nonEssentialMonthly: number;
  recommendedTargetMonths: number;
  rawUncappedMonths: number;
  targetMonthsUsed: number;
  factorBreakdown: TargetMonthsFactorRow[];
  unemploymentOffsetAmount: number;
  baseTargetAmount: number;
  inflationAdjustedTarget: number;
  currentCoverageMonths: number;
  leanRunwayMonths: number;
  currentRunwayMonths: number;
  fundedPct: number;
  remainingGap: number;
  solvedMonthlyContribution: number;
  solvedMonthsToGoal: number | null;
  totalInterestEarned: number;
  totalContributed: number;
  starterGoalAmount: number;
  milestones: MilestoneEntry[];
  projection: EmergencyProjectionPoint[];
}

export function createDefaultEmergencyScenarioA(): EmergencyScenarioInput {
  return {
    currency: "USD",
    expenses: {
      housing: 1450,
      utilities: 190,
      food: 480,
      transport: 260,
      insurance: 240,
      debtMinimums: 150,
      healthcare: 110,
      childcareEducation: 0,
      otherEssentials: 120,
    },
    nonEssentialMonthly: 650,
    leanMode: false,
    leanFactorPct: EMERGENCY_ASSUMPTIONS.defaultLeanFactorPct,
    currentSavings: 6000,
    accountType: "hysa",
    apyPct: EMERGENCY_ASSUMPTIONS.exampleHysaApyPct,
    inflationPct: EMERGENCY_ASSUMPTIONS.exampleInflationPct,
    incomeType: "salariedStable",
    earners: "single",
    dependentsCount: 0,
    hasDebtObligations: false,
    isHomeownerNoRepairReserve: false,
    hasCoverageGap: false,
    jobVolatility: "low",
    targetMonthsMode: "riskAdjusted",
    manualMonths: 6,
    ruleBaseSalaried: EMERGENCY_RULE_CONSTANTS.baseSalariedMonths,
    ruleBaseVariable: EMERGENCY_RULE_CONSTANTS.baseVariableMonths,
    ruleDependentsAdd: EMERGENCY_RULE_CONSTANTS.dependents1To2Add,
    ruleDependents3PlusExtra: EMERGENCY_RULE_CONSTANTS.dependents3PlusExtraAdd,
    ruleSingleEarnerAdd: EMERGENCY_RULE_CONSTANTS.singleEarnerAdd,
    ruleDebtAdd: EMERGENCY_RULE_CONSTANTS.debtObligationsAdd,
    ruleHomeownerAdd: EMERGENCY_RULE_CONSTANTS.homeownerAdd,
    ruleCoverageGapAdd: EMERGENCY_RULE_CONSTANTS.coverageGapAdd,
    ruleHighVolatilityAdd: EMERGENCY_RULE_CONSTANTS.highVolatilityAdd,
    unemploymentMonthlyBenefit: 0,
    unemploymentMonthsCovered: 0,
    useCustomStarterGoal: false,
    customStarterGoal: 3000,
    solveFor: "timeToGoal",
    desiredGoalMonths: 12,
    monthlyContribution: 800,
  };
}

export function createDefaultEmergencyScenarioB(): EmergencyScenarioInput {
  return {
    ...createDefaultEmergencyScenarioA(),
    incomeType: "selfEmployedFreelance",
    earners: "single",
    dependentsCount: 2,
    hasDebtObligations: true,
    isHomeownerNoRepairReserve: true,
    hasCoverageGap: true,
    jobVolatility: "high",
    apyPct: 4.5,
    monthlyContribution: 1100,
  };
}

function formatYearMonth(baseDate: Date, addMonths: number): string {
  const dt = new Date(Date.UTC(baseDate.getUTCFullYear(), baseDate.getUTCMonth() + addMonths, 1));
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

export function computeRiskAdjustedMonths(input: EmergencyScenarioInput): {
  recommendedMonths: number;
  rawSum: number;
  factors: TargetMonthsFactorRow[];
} {
  const isVariable = input.incomeType !== "salariedStable";
  const base = isVariable ? input.ruleBaseVariable : input.ruleBaseSalaried;
  const deps =
    input.dependentsCount >= 3
      ? input.ruleDependentsAdd + input.ruleDependents3PlusExtra
      : input.dependentsCount >= 1
        ? input.ruleDependentsAdd
        : 0;
  const single = input.earners === "single" ? input.ruleSingleEarnerAdd : 0;
  const debt = input.hasDebtObligations ? input.ruleDebtAdd : 0;
  const owner = input.isHomeownerNoRepairReserve ? input.ruleHomeownerAdd : 0;
  const gap = input.hasCoverageGap ? input.ruleCoverageGapAdd : 0;
  const vol = input.jobVolatility === "high" ? input.ruleHighVolatilityAdd : 0;

  const rawSum = base + deps + single + debt + owner + gap + vol;
  const rounded = Math.round(rawSum * 2) / 2;
  const recommendedMonths = Math.min(
    EMERGENCY_RULE_CONSTANTS.maxMonths,
    Math.max(EMERGENCY_RULE_CONSTANTS.minMonths, rounded)
  );

  const factors: TargetMonthsFactorRow[] = [
    { key: "base", monthsAdded: base, active: true },
    { key: "dependents", monthsAdded: deps, active: deps > 0 },
    { key: "singleEarner", monthsAdded: single, active: single > 0 },
    { key: "debt", monthsAdded: debt, active: debt > 0 },
    { key: "homeowner", monthsAdded: owner, active: owner > 0 },
    { key: "coverageGap", monthsAdded: gap, active: gap > 0 },
    { key: "highVolatility", monthsAdded: vol, active: vol > 0 },
  ];

  return { recommendedMonths, rawSum, factors };
}

function solvePmtForTarget(
  pv: number,
  target: number,
  monthlyRate: number,
  months: number
): number {
  if (months <= 0) return 0;
  if (pv >= target) return 0;
  if (Math.abs(monthlyRate) < 1e-10) {
    return Math.max(0, (target - pv) / months);
  }
  const growth = Math.pow(1 + monthlyRate, months);
  const num = (target - pv * growth) * monthlyRate;
  const den = growth - 1;
  if (Math.abs(den) < 1e-12) return Math.max(0, (target - pv) / months);
  return Math.max(0, num / den);
}

function solveMonthsForTarget(
  pv: number,
  target: number,
  monthlyRate: number,
  pmt: number
): number | null {
  if (pv >= target) return 0;
  if (Math.abs(monthlyRate) < 1e-10) {
    if (pmt <= 0) return null;
    return (target - pv) / pmt;
  }
  const denom = pv * monthlyRate + pmt;
  const numer = target * monthlyRate + pmt;
  if (denom <= 0 || numer <= 0 || numer <= denom) {
    // Check edge when pv*r + pmt <= 0 (shrinking account or negative rate without enough pmt)
    if (pmt > 0 && monthlyRate < 0) return null;
    if (denom <= 0) return null;
  }
  const ratio = numer / denom;
  if (!Number.isFinite(ratio) || ratio <= 0) return null;
  const n = Math.log(ratio) / Math.log(1 + monthlyRate);
  if (!Number.isFinite(n) || n < 0 || n > EMERGENCY_PLANNER_LIMITS.maxProjectionMonths) {
    return null;
  }
  return n;
}

export function calculateEmergencyFund(
  input: EmergencyScenarioInput,
  referenceDate = new Date(Date.UTC(2027, 0, 1))
): EmergencyCalculationResult {
  const errors: EmergencyValidationErrorCode[] = [];

  let rawEssentialMonthly = 0;
  for (const k of EXPENSE_CATEGORY_KEYS) {
    const val = input.expenses[k];
    if (!Number.isFinite(val) || val < 0) {
      errors.push("invalidExpenses");
      break;
    }
    rawEssentialMonthly += val;
  }
  if (rawEssentialMonthly <= 0 && !errors.includes("invalidExpenses")) {
    errors.push("invalidExpenses");
  }

  if (!Number.isFinite(input.currentSavings) || input.currentSavings < 0) {
    errors.push("negativeSavings");
  }
  if (
    input.solveFor === "timeToGoal" &&
    (!Number.isFinite(input.monthlyContribution) || input.monthlyContribution < 0)
  ) {
    errors.push("negativeContribution");
  }
  if (
    !Number.isFinite(input.apyPct) ||
    input.apyPct < EMERGENCY_PLANNER_LIMITS.minApyPct ||
    input.apyPct > EMERGENCY_PLANNER_LIMITS.maxApyPct
  ) {
    errors.push("invalidApy");
  }
  if (
    !Number.isFinite(input.inflationPct) ||
    input.inflationPct < EMERGENCY_PLANNER_LIMITS.minInflationPct ||
    input.inflationPct > EMERGENCY_PLANNER_LIMITS.maxInflationPct
  ) {
    errors.push("invalidInflation");
  }
  if (
    input.solveFor === "contribution" &&
    (!Number.isFinite(input.desiredGoalMonths) ||
      input.desiredGoalMonths < EMERGENCY_PLANNER_LIMITS.minDesiredGoalMonths ||
      input.desiredGoalMonths > EMERGENCY_PLANNER_LIMITS.maxDesiredGoalMonths)
  ) {
    errors.push("invalidGoalMonths");
  }

  const ruleEval = computeRiskAdjustedMonths(input);
  const leanRatio =
    Math.min(
      EMERGENCY_PLANNER_LIMITS.maxLeanPct,
      Math.max(EMERGENCY_PLANNER_LIMITS.minLeanPct, input.leanFactorPct || 80)
    ) / 100;

  if (errors.length > 0) {
    return {
      ok: false,
      errors,
      currency: input.currency,
      rawEssentialMonthly: 0,
      leanEssentialMonthly: 0,
      effectiveMonthlyExpenses: 0,
      nonEssentialMonthly: Math.max(0, input.nonEssentialMonthly || 0),
      recommendedTargetMonths: ruleEval.recommendedMonths,
      rawUncappedMonths: ruleEval.rawSum,
      targetMonthsUsed:
        input.targetMonthsMode === "manual" ? input.manualMonths : ruleEval.recommendedMonths,
      factorBreakdown: ruleEval.factors,
      unemploymentOffsetAmount: 0,
      baseTargetAmount: 0,
      inflationAdjustedTarget: 0,
      currentCoverageMonths: 0,
      leanRunwayMonths: 0,
      currentRunwayMonths: 0,
      fundedPct: 0,
      remainingGap: 0,
      solvedMonthlyContribution: 0,
      solvedMonthsToGoal: null,
      totalInterestEarned: 0,
      totalContributed: 0,
      starterGoalAmount: 0,
      milestones: [],
      projection: [],
    };
  }

  const leanEssentialMonthly = rawEssentialMonthly * leanRatio;
  const effectiveMonthlyExpenses = input.leanMode ? leanEssentialMonthly : rawEssentialMonthly;
  const targetMonthsUsed =
    input.targetMonthsMode === "manual"
      ? Math.min(24, Math.max(1, Math.round(input.manualMonths * 2) / 2))
      : ruleEval.recommendedMonths;

  const grossTarget = effectiveMonthlyExpenses * targetMonthsUsed;
  const coveredMonths = Math.min(
    targetMonthsUsed,
    Math.max(0, input.unemploymentMonthsCovered || 0)
  );
  const unempOffset =
    coveredMonths * Math.min(effectiveMonthlyExpenses, Math.max(0, input.unemploymentMonthlyBenefit || 0));
  const baseTargetAmount = Math.max(0, grossTarget - unempOffset);

  const pv = input.currentSavings;
  const r = Math.pow(1 + input.apyPct / 100, 1 / 12) - 1;
  const inflRate = input.inflationPct / 100;

  let solvedPmt = Math.max(0, input.monthlyContribution);
  let solvedMonths: number | null = 0;
  let inflationAdjustedTarget = baseTargetAmount;

  if (pv >= baseTargetAmount) {
    solvedMonths = 0;
    if (input.solveFor === "contribution") solvedPmt = 0;
    inflationAdjustedTarget = baseTargetAmount;
  } else if (input.solveFor === "contribution") {
    const n = input.desiredGoalMonths;
    solvedMonths = n;
    inflationAdjustedTarget = baseTargetAmount * Math.pow(1 + inflRate, n / 12);
    solvedPmt = solvePmtForTarget(pv, inflationAdjustedTarget, r, n);
  } else {
    // Fixed-point iteration solving n and T(n) = baseTarget * (1 + infl)^(n/12) simultaneously
    let nEst = solveMonthsForTarget(pv, baseTargetAmount, r, solvedPmt);
    if (nEst === null) {
      errors.push("impossibleGoal");
      solvedMonths = null;
    } else {
      for (let iter = 0; iter < EMERGENCY_PLANNER_LIMITS.maxFixedPointIterations; iter++) {
        const tgt = baseTargetAmount * Math.pow(1 + inflRate, nEst / 12);
        const nextN = solveMonthsForTarget(pv, tgt, r, solvedPmt);
        if (nextN === null) {
          errors.push("impossibleGoal");
          solvedMonths = null;
          inflationAdjustedTarget = tgt;
          break;
        }
        if (Math.abs(nextN - nEst) < 1e-4) {
          nEst = nextN;
          inflationAdjustedTarget = baseTargetAmount * Math.pow(1 + inflRate, nEst / 12);
          break;
        }
        nEst = nextN;
        inflationAdjustedTarget = baseTargetAmount * Math.pow(1 + inflRate, nEst / 12);
      }
      if (!errors.includes("impossibleGoal")) {
        solvedMonths = nEst;
      }
    }
  }

  // Forward projection simulation
  const horizonSteps =
    solvedMonths !== null
      ? Math.min(
          EMERGENCY_PLANNER_LIMITS.maxProjectionMonths,
          Math.max(12, Math.ceil(solvedMonths))
        )
      : 36;

  let bal = pv;
  let totalInterestEarned = 0;
  let totalContributed = 0;
  const projection: EmergencyProjectionPoint[] = [
    {
      month: 0,
      dateLabel: formatYearMonth(referenceDate, 0),
      contribution: 0,
      interestEarned: 0,
      balance: bal,
      inflatedTarget: baseTargetAmount,
      fundedPct: baseTargetAmount > 0 ? Math.min(100, (bal / baseTargetAmount) * 100) : 100,
    },
  ];

  const starterGoalAmount = input.useCustomStarterGoal
    ? Math.max(0, input.customStarterGoal)
    : effectiveMonthlyExpenses;
  const oneMonthAmount = effectiveMonthlyExpenses;
  const threeMonthsAmount = effectiveMonthlyExpenses * 3;

  let starterMonth: number | null = pv >= starterGoalAmount ? 0 : null;
  let oneMonthReached: number | null = pv >= oneMonthAmount ? 0 : null;
  let threeMonthReached: number | null = pv >= threeMonthsAmount ? 0 : null;
  let targetReachedMonth: number | null = pv >= baseTargetAmount ? 0 : null;

  for (let m = 1; m <= horizonSteps; m++) {
    const interest = bal * r;
    bal = bal + solvedPmt + interest;
    totalInterestEarned += interest;
    totalContributed += solvedPmt;
    const tgtAtM = baseTargetAmount * Math.pow(1 + inflRate, m / 12);
    const fundedAtM = tgtAtM > 0 ? (bal / tgtAtM) * 100 : 100;

    if (starterMonth === null && bal >= starterGoalAmount) starterMonth = m;
    if (oneMonthReached === null && bal >= oneMonthAmount) oneMonthReached = m;
    if (threeMonthReached === null && bal >= threeMonthsAmount) threeMonthReached = m;
    if (targetReachedMonth === null && bal >= tgtAtM - 0.01) targetReachedMonth = m;

    projection.push({
      month: m,
      dateLabel: formatYearMonth(referenceDate, m),
      contribution: solvedPmt,
      interestEarned: interest,
      balance: bal,
      inflatedTarget: tgtAtM,
      fundedPct: fundedAtM,
    });
  }

  const buildMilestone = (
    key: MilestoneEntry["key"],
    amt: number,
    reachedMonth: number | null
  ): MilestoneEntry => ({
    key,
    targetAmount: amt,
    reachedAlready: pv >= amt,
    monthsNeeded: reachedMonth,
    estimatedDate: reachedMonth !== null ? formatYearMonth(referenceDate, reachedMonth) : null,
  });

  const milestones: MilestoneEntry[] = [
    buildMilestone("starter", starterGoalAmount, starterMonth),
    buildMilestone("oneMonth", oneMonthAmount, oneMonthReached),
    buildMilestone("threeMonths", threeMonthsAmount, threeMonthReached),
    buildMilestone(
      "target",
      inflationAdjustedTarget,
      solvedMonths !== null ? Math.ceil(solvedMonths) : targetReachedMonth
    ),
  ];

  const currentCoverageMonths = pv / effectiveMonthlyExpenses;
  const currentRunwayMonths = pv / rawEssentialMonthly;
  const leanRunwayMonths = pv / leanEssentialMonthly;
  const fundedPct =
    baseTargetAmount > 0 ? (pv / baseTargetAmount) * 100 : 100;
  const remainingGap = Math.max(0, baseTargetAmount - pv);

  return {
    ok: errors.length === 0,
    errors,
    currency: input.currency,
    rawEssentialMonthly,
    leanEssentialMonthly,
    effectiveMonthlyExpenses,
    nonEssentialMonthly: Math.max(0, input.nonEssentialMonthly || 0),
    recommendedTargetMonths: ruleEval.recommendedMonths,
    rawUncappedMonths: ruleEval.rawSum,
    targetMonthsUsed,
    factorBreakdown: ruleEval.factors,
    unemploymentOffsetAmount: unempOffset,
    baseTargetAmount,
    inflationAdjustedTarget,
    currentCoverageMonths,
    leanRunwayMonths,
    currentRunwayMonths,
    fundedPct,
    remainingGap,
    solvedMonthlyContribution: solvedPmt,
    solvedMonthsToGoal: solvedMonths,
    totalInterestEarned,
    totalContributed,
    starterGoalAmount,
    milestones,
    projection,
  };
}

export function formatMoneyIntl(
  val: number,
  currency: CurrencyCode,
  locale: string,
  maxDecimals?: number
): string {
  if (!Number.isFinite(val)) return "—";
  const dec = maxDecimals ?? CURRENCY_META[currency]?.decimals ?? 0;
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      maximumFractionDigits: dec,
    }).format(val);
  } catch {
    return `${CURRENCY_META[currency]?.symbol ?? currency}${val.toFixed(dec)}`;
  }
}
