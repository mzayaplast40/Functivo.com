export type ContributionTiming = "start" | "end";
export type WithdrawalStrategy =
  | "FIXED_REAL"
  | "PERCENT_OF_PORTFOLIO"
  | "GUARDRAILS"
  | "FLOOR_CEILING";
export type ReturnModel = "LOGNORMAL_SINGLE" | "NORMAL_SINGLE" | "TWO_ASSET" | "BOOTSTRAP";
export type BootstrapMode = "iid" | "block";
export type DisplayBasis = "real" | "nominal";

export interface OneOffExpense {
  id: string;
  label: string;
  age: number;
  amount: number; // real, today's money
}

export interface SocialSecurityEntry {
  id: string;
  label: string;
  annualAmount: number; // real, today's money
  startAge: number;
}

export interface FireInput {
  // Profile
  currentAge: number;
  retirementAge: number;
  planningAge: number;
  currency: string;

  // Money (today's money)
  portfolio: number; // P0
  annualExpenses: number; // E0
  annualIncome: number; // optional, 0 = not set
  monthlyContribution: number; // C
  contributionGrowthPct: number; // g %/yr real
  contributionTiming: ContributionTiming;

  // Lean / Fat independent budgets (real)
  leanExpenses: number;
  fatExpenses: number;
  leanSwrPct: number;
  fatSwrPct: number;

  // Market (percentages, e.g. 7 = 7%)
  nominalReturnPct: number; // r_nom pre-retirement
  nominalReturnRetPct: number; // r_nom_ret in retirement
  useRetirementReturn: boolean;
  inflationPct: number; // pi
  volatilityPct: number; // sigma (annual SD, real)
  feePct: number; // f expense ratio/fees deducted from returns
  swrPct: number; // SWR

  // Dual inflation / healthcare / spending smile
  secondInflationPct: number; // e.g., healthcare/housing inflation
  secondInflationSharePct: number; // 0..100 share of E0
  spendingSmile: boolean; // -1%/yr real mid-retirement, healthcare rise late

  // Optional income offsets & bridges (real)
  socialSecurity: SocialSecurityEntry[];
  partTimeIncome: number; // Barista annual income (real)
  partTimeEndAge: number;
  healthcareBridgePerYear: number;
  healthcareBridgeUntilAge: number;
  oneOffExpenses: OneOffExpense[];
  taxDragPct: number; // 0..60 simple effective tax drag on withdrawals

  // Withdrawal strategy
  strategy: WithdrawalStrategy;
  fixedTargetMode: "expenses" | "swr";
  percentOfPortfolioPct: number; // for PERCENT_OF_PORTFOLIO / FLOOR_CEILING
  guardrailsUpperMult: number; // default 1.2
  guardrailsLowerMult: number; // default 0.8
  guardrailsAdjustPct: number; // default 10
  guardrailsMaxCutPct: number; // default 25 (floor = 75% of initial W0)
  floorAnnual: number; // real
  ceilingAnnual: number; // real

  // Monte Carlo
  iterations: number; // 500..10000
  seed: number;
  model: ReturnModel;
  stochasticInflation: boolean;
  inflationVolatilityPct: number; // default 1%
  inflationReturnCorr: number; // -0.9..0.9, default 0

  // Two-asset params
  stockWeightStartPct: number; // e.g. 80
  stockWeightEndPct: number; // e.g. 50
  glidepathYears: number; // years over which weight shifts after retirement
  stockNominalReturnPct: number;
  stockVolatilityPct: number;
  bondNominalReturnPct: number;
  bondVolatilityPct: number;
  stockBondCorr: number; // -0.9..0.9

  // Bootstrap (user-pasted CSV of annual real returns as % e.g. "12.5, -18.2, 8.1")
  bootstrapCsv: string;
  bootstrapMode: BootstrapMode;
  bootstrapBlockSize: number;

  // Thresholds & stress test
  successGreenPct: number; // default 90
  successAmberPct: number; // default 75
  targetSuccessPct: number; // default 90 for solvers
  shockYear1Pct: number; // default -30
  shockYear2Pct: number; // default -10
}

export interface ValidationIssue {
  code: string;
  severity: "error" | "warning";
  field?: string;
}

export const REFERENCE_CONSTANTS = {
  lastVerified: "2026-12",
  morningstar2026SwrPct: 3.9,
  morningstar2027SwrPct: 4.1,
  morningstarHorizonYears: 30,
  morningstarSuccessPct: 90,
  morningstarEquityPct: 40,
  maxClamp: 1e15,
} as const;

export const FIRE_LIMITS = {
  minAge: 18,
  maxAge: 115,
  minPlanningAge: 30,
  maxPlanningAge: 120,
  minSwrPct: 0.1,
  maxSwrPct: 15,
  warnSwrPct: 6,
  minIterations: 500,
  maxIterations: 10000,
  maxAllowedIterations: 10000,
  minVolatilityPct: 0,
  maxVolatilityPct: 60,
  maxFeePct: 5,
  maxTaxDragPct: 60,
  maxContributionGrowthPct: 20,
} as const;

export const DEFAULT_FIRE_INPUT: FireInput = {
  currentAge: 35,
  retirementAge: 55,
  planningAge: 95,
  currency: "USD",

  portfolio: 150000,
  annualExpenses: 40000,
  annualIncome: 95000,
  monthlyContribution: 2000,
  contributionGrowthPct: 1.0,
  contributionTiming: "end",

  leanExpenses: 28000,
  fatExpenses: 80000,
  leanSwrPct: 4.0,
  fatSwrPct: 3.5,

  nominalReturnPct: 8.0,
  nominalReturnRetPct: 6.5,
  useRetirementReturn: false,
  inflationPct: 3.0,
  volatilityPct: 15.0,
  feePct: 0.1,
  swrPct: 4.0,

  secondInflationPct: 4.5,
  secondInflationSharePct: 0,
  spendingSmile: false,

  socialSecurity: [
    { id: "ss-1", label: "Social Security", annualAmount: 18000, startAge: 67 },
  ],
  partTimeIncome: 0,
  partTimeEndAge: 62,
  healthcareBridgePerYear: 0,
  healthcareBridgeUntilAge: 65,
  oneOffExpenses: [],
  taxDragPct: 0,

  strategy: "FIXED_REAL",
  fixedTargetMode: "expenses",
  percentOfPortfolioPct: 4.0,
  guardrailsUpperMult: 1.2,
  guardrailsLowerMult: 0.8,
  guardrailsAdjustPct: 10,
  guardrailsMaxCutPct: 25,
  floorAnnual: 30000,
  ceilingAnnual: 65000,

  iterations: 1000,
  seed: 20270101,
  model: "LOGNORMAL_SINGLE",
  stochasticInflation: false,
  inflationVolatilityPct: 1.0,
  inflationReturnCorr: 0,

  stockWeightStartPct: 80,
  stockWeightEndPct: 50,
  glidepathYears: 10,
  stockNominalReturnPct: 9.0,
  stockVolatilityPct: 17.0,
  bondNominalReturnPct: 4.5,
  bondVolatilityPct: 6.5,
  stockBondCorr: 0.1,

  bootstrapCsv: "",
  bootstrapMode: "block",
  bootstrapBlockSize: 5,

  successGreenPct: 90,
  successAmberPct: 75,
  targetSuccessPct: 90,
  shockYear1Pct: -30,
  shockYear2Pct: -10,
};

export type FirePresetId =
  | "lean"
  | "regular"
  | "fat"
  | "coast"
  | "barista"
  | "lateStarter"
  | "couple";

export const FIRE_PRESETS: Record<FirePresetId, Partial<FireInput>> = {
  lean: {
    currentAge: 28,
    retirementAge: 42,
    planningAge: 95,
    portfolio: 85000,
    annualExpenses: 28000,
    annualIncome: 68000,
    monthlyContribution: 2200,
    leanExpenses: 24000,
    fatExpenses: 56000,
    swrPct: 3.5,
    socialSecurity: [{ id: "ss-1", label: "Pension / SS", annualAmount: 12000, startAge: 67 }],
    partTimeIncome: 0,
  },
  regular: { ...DEFAULT_FIRE_INPUT },
  fat: {
    currentAge: 38,
    retirementAge: 52,
    planningAge: 95,
    portfolio: 650000,
    annualExpenses: 110000,
    annualIncome: 280000,
    monthlyContribution: 7500,
    leanExpenses: 77000,
    fatExpenses: 150000,
    swrPct: 3.5,
    fatSwrPct: 3.25,
    taxDragPct: 12,
    socialSecurity: [{ id: "ss-1", label: "Social Security", annualAmount: 28000, startAge: 67 }],
    partTimeIncome: 0,
  },
  coast: {
    currentAge: 30,
    retirementAge: 60,
    planningAge: 95,
    portfolio: 240000,
    annualExpenses: 45000,
    annualIncome: 80000,
    monthlyContribution: 0,
    swrPct: 4.0,
    socialSecurity: [{ id: "ss-1", label: "Social Security", annualAmount: 20000, startAge: 67 }],
    partTimeIncome: 0,
  },
  barista: {
    currentAge: 34,
    retirementAge: 48,
    planningAge: 95,
    portfolio: 480000,
    annualExpenses: 45000,
    annualIncome: 95000,
    monthlyContribution: 1800,
    partTimeIncome: 18000,
    partTimeEndAge: 62,
    healthcareBridgePerYear: 4500,
    healthcareBridgeUntilAge: 65,
    swrPct: 4.0,
  },
  lateStarter: {
    currentAge: 50,
    retirementAge: 67,
    planningAge: 95,
    portfolio: 120000,
    annualExpenses: 48000,
    annualIncome: 110000,
    monthlyContribution: 2800,
    swrPct: 4.0,
    socialSecurity: [{ id: "ss-1", label: "Social Security", annualAmount: 24000, startAge: 67 }],
    partTimeIncome: 0,
  },
  couple: {
    currentAge: 36,
    retirementAge: 55,
    planningAge: 95,
    portfolio: 320000,
    annualExpenses: 72000,
    annualIncome: 165000,
    monthlyContribution: 4200,
    swrPct: 3.75,
    healthcareBridgePerYear: 8000,
    healthcareBridgeUntilAge: 65,
    socialSecurity: [
      { id: "ss-1", label: "Partner A SS", annualAmount: 22000, startAge: 67 },
      { id: "ss-2", label: "Partner B SS", annualAmount: 18000, startAge: 67 },
    ],
    partTimeIncome: 0,
  },
};

/** Normalize Eastern Arabic, Persian, Devanagari, and Bengali digits to ASCII. */
export function normalizeDigits(raw: string): string {
  const map: Record<string, string> = {
    "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4",
    "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9",
    "۰": "0", "۱": "1", "۲": "2", "۳": "3", "۴": "4",
    "۵": "5", "۶": "6", "۷": "7", "۸": "8", "۹": "9",
    "०": "0", "१": "1", "२": "2", "३": "3", "४": "4",
    "५": "5", "६": "6", "७": "7", "८": "8", "९": "9",
    "০": "0", "১": "1", "২": "2", "৩": "3", "৪": "4",
    "৫": "5", "৬": "6", "৭": "7", "৮": "8", "৯": "9",
    "٫": ".", "−": "-", "٬": "", ",": "",
  };
  let out = "";
  for (const ch of raw) {
    out += map[ch] ?? ch;
  }
  return out.trim();
}

export function clampFinite(value: number, min: number, max: number, fallback = 0): number {
  if (!Number.isFinite(value)) return fallback;
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

export function parseSafeNumber(raw: string, fallback = 0): number {
  const normalized = normalizeDigits(raw);
  if (!normalized || normalized === "-" || normalized === ".") return fallback;
  const n = Number(normalized);
  return Number.isFinite(n) ? n : fallback;
}

export function fisherRealRate(nominalRate: number, inflationRate: number): number {
  const denom = 1 + inflationRate;
  if (denom <= 1e-9) return 0;
  return (1 + nominalRate) / denom - 1;
}

export function getRealReturn(input: FireInput, inRetirement = false): number {
  const rNom = (inRetirement && input.useRetirementReturn ? input.nominalReturnRetPct : input.nominalReturnPct) / 100;
  const fee = clampFinite(input.feePct, 0, FIRE_LIMITS.maxFeePct, 0) / 100;
  const pi = clampFinite(input.inflationPct, -5, 50, 3) / 100;
  return fisherRealRate(rNom - fee, pi);
}

export function validateFireInput(input: FireInput): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  if (!Number.isFinite(input.swrPct) || input.swrPct <= 0 || input.swrPct > FIRE_LIMITS.maxSwrPct) {
    issues.push({ code: "ERR_SWR_RANGE", severity: "error", field: "swrPct" });
  } else if (input.swrPct > FIRE_LIMITS.warnSwrPct) {
    issues.push({ code: "WARN_SWR_HIGH", severity: "warning", field: "swrPct" });
  }

  if (!Number.isFinite(input.planningAge) || !Number.isFinite(input.retirementAge) || input.planningAge <= input.retirementAge) {
    issues.push({ code: "ERR_HORIZON", severity: "error", field: "planningAge" });
  } else if (input.planningAge - input.retirementAge > 60) {
    issues.push({ code: "WARN_HORIZON_LONG", severity: "warning", field: "planningAge" });
  }

  if (input.nominalReturnPct - input.feePct <= -100) {
    issues.push({ code: "ERR_RETURN_INVALID", severity: "error", field: "nominalReturnPct" });
  }

  if (!Number.isFinite(input.volatilityPct) || input.volatilityPct < 0) {
    issues.push({ code: "ERR_VOL_NEGATIVE", severity: "error", field: "volatilityPct" });
  }

  if (input.annualIncome > 0 && input.monthlyContribution * 12 > input.annualIncome) {
    issues.push({ code: "ERR_SAVINGS_RATE_OVER_100", severity: "error", field: "monthlyContribution" });
  }

  if (input.iterations < FIRE_LIMITS.minIterations) {
    issues.push({ code: "WARN_LOW_ITERATIONS", severity: "warning", field: "iterations" });
  }

  if (input.retirementAge <= input.currentAge) {
    issues.push({ code: "WARN_ALREADY_RETIRED", severity: "warning", field: "retirementAge" });
  }

  const rReal = getRealReturn(input, false);
  if (rReal < 0) {
    issues.push({ code: "WARN_NEGATIVE_REAL_RETURN", severity: "warning", field: "nominalReturnPct" });
  }

  if (input.model === "BOOTSTRAP" && parseBootstrapReturns(input.bootstrapCsv).length < 5) {
    issues.push({ code: "WARN_BOOTSTRAP_EMPTY", severity: "warning", field: "bootstrapCsv" });
  }

  return issues;
}

export function parseBootstrapReturns(csv: string): number[] {
  if (!csv.trim()) return [];
  const tokens = normalizeDigits(csv).split(/[\s,;\n\r]+/);
  const out: number[] = [];
  for (const t of tokens) {
    if (!t) continue;
    const cleaned = t.replace(/%$/, "");
    const n = Number(cleaned);
    if (Number.isFinite(n) && n > -100 && n < 500) {
      // Treat pasted numbers like "12.5" or "-18" as percentages unless strictly |x| < 1 with % absent?
      // Specification explicitly says user pastes annual real returns (CSV). Support both % (e.g. 8.5, -18) and decimals when <= 1?
      // To avoid ambiguity: values with absolute value <= 0.99 stay decimal only if all values satisfy it; otherwise divide by 100.
      out.push(n);
    }
  }
  if (out.length === 0) return [];
  const maxAbs = Math.max(...out.map((v) => Math.abs(v)));
  const isDecimal = maxAbs > 0 && maxAbs < 1 && !csv.includes("%");
  return out.map((v) => Math.max(-0.9999, isDecimal ? v : v / 100));
}

export function sanitizeFireInput(input: FireInput): FireInput {
  return {
    ...input,
    currentAge: clampFinite(input.currentAge, FIRE_LIMITS.minAge, FIRE_LIMITS.maxAge, 35),
    retirementAge: clampFinite(input.retirementAge, FIRE_LIMITS.minAge, FIRE_LIMITS.maxAge, 55),
    planningAge: clampFinite(input.planningAge, FIRE_LIMITS.minPlanningAge, FIRE_LIMITS.maxPlanningAge, 95),
    portfolio: clampFinite(input.portfolio, 0, REFERENCE_CONSTANTS.maxClamp, 0),
    annualExpenses: clampFinite(input.annualExpenses, 0, REFERENCE_CONSTANTS.maxClamp, 40000),
    annualIncome: clampFinite(input.annualIncome, 0, REFERENCE_CONSTANTS.maxClamp, 0),
    monthlyContribution: clampFinite(input.monthlyContribution, 0, REFERENCE_CONSTANTS.maxClamp, 0),
    contributionGrowthPct: clampFinite(input.contributionGrowthPct, -10, FIRE_LIMITS.maxContributionGrowthPct, 0),
    leanExpenses: clampFinite(input.leanExpenses, 0, REFERENCE_CONSTANTS.maxClamp, 28000),
    fatExpenses: clampFinite(input.fatExpenses, 0, REFERENCE_CONSTANTS.maxClamp, 80000),
    leanSwrPct: clampFinite(input.leanSwrPct, FIRE_LIMITS.minSwrPct, FIRE_LIMITS.maxSwrPct, 4.0),
    fatSwrPct: clampFinite(input.fatSwrPct, FIRE_LIMITS.minSwrPct, FIRE_LIMITS.maxSwrPct, 3.5),
    nominalReturnPct: clampFinite(input.nominalReturnPct, -50, 40, 8),
    nominalReturnRetPct: clampFinite(input.nominalReturnRetPct, -50, 40, 6.5),
    inflationPct: clampFinite(input.inflationPct, -5, 30, 3),
    volatilityPct: clampFinite(input.volatilityPct, 0, FIRE_LIMITS.maxVolatilityPct, 15),
    feePct: clampFinite(input.feePct, 0, FIRE_LIMITS.maxFeePct, 0.1),
    swrPct: clampFinite(input.swrPct, FIRE_LIMITS.minSwrPct, FIRE_LIMITS.maxSwrPct, 4.0),
    secondInflationPct: clampFinite(input.secondInflationPct, -5, 30, 4.5),
    secondInflationSharePct: clampFinite(input.secondInflationSharePct, 0, 100, 0),
    partTimeIncome: clampFinite(input.partTimeIncome, 0, REFERENCE_CONSTANTS.maxClamp, 0),
    partTimeEndAge: clampFinite(input.partTimeEndAge, FIRE_LIMITS.minAge, FIRE_LIMITS.maxPlanningAge, 65),
    healthcareBridgePerYear: clampFinite(input.healthcareBridgePerYear, 0, REFERENCE_CONSTANTS.maxClamp, 0),
    healthcareBridgeUntilAge: clampFinite(input.healthcareBridgeUntilAge, FIRE_LIMITS.minAge, FIRE_LIMITS.maxPlanningAge, 65),
    taxDragPct: clampFinite(input.taxDragPct, 0, FIRE_LIMITS.maxTaxDragPct, 0),
    percentOfPortfolioPct: clampFinite(input.percentOfPortfolioPct, 0.1, 20, 4),
    guardrailsUpperMult: clampFinite(input.guardrailsUpperMult, 1.01, 3, 1.2),
    guardrailsLowerMult: clampFinite(input.guardrailsLowerMult, 0.1, 0.99, 0.8),
    guardrailsAdjustPct: clampFinite(input.guardrailsAdjustPct, 1, 50, 10),
    guardrailsMaxCutPct: clampFinite(input.guardrailsMaxCutPct, 5, 80, 25),
    floorAnnual: clampFinite(input.floorAnnual, 0, REFERENCE_CONSTANTS.maxClamp, 0),
    ceilingAnnual: clampFinite(input.ceilingAnnual, 0, REFERENCE_CONSTANTS.maxClamp, REFERENCE_CONSTANTS.maxClamp),
    iterations: Math.round(clampFinite(input.iterations, 100, FIRE_LIMITS.maxAllowedIterations, 1000)),
    seed: (Math.floor(input.seed) >>> 0) || 1,
    inflationVolatilityPct: clampFinite(input.inflationVolatilityPct, 0, 15, 1),
    inflationReturnCorr: clampFinite(input.inflationReturnCorr, -0.95, 0.95, 0),
    stockWeightStartPct: clampFinite(input.stockWeightStartPct, 0, 100, 80),
    stockWeightEndPct: clampFinite(input.stockWeightEndPct, 0, 100, 50),
    glidepathYears: Math.round(clampFinite(input.glidepathYears, 0, 50, 10)),
    stockNominalReturnPct: clampFinite(input.stockNominalReturnPct, -50, 40, 9),
    stockVolatilityPct: clampFinite(input.stockVolatilityPct, 0, 60, 17),
    bondNominalReturnPct: clampFinite(input.bondNominalReturnPct, -50, 40, 4.5),
    bondVolatilityPct: clampFinite(input.bondVolatilityPct, 0, 40, 6.5),
    stockBondCorr: clampFinite(input.stockBondCorr, -0.95, 0.95, 0.1),
    bootstrapBlockSize: Math.round(clampFinite(input.bootstrapBlockSize, 1, 20, 5)),
    successGreenPct: clampFinite(input.successGreenPct, 50, 100, 90),
    successAmberPct: clampFinite(input.successAmberPct, 20, 95, 75),
    targetSuccessPct: clampFinite(input.targetSuccessPct, 50, 99, 90),
    shockYear1Pct: clampFinite(input.shockYear1Pct, -80, 50, -30),
    shockYear2Pct: clampFinite(input.shockYear2Pct, -80, 50, -10),
  };
}
