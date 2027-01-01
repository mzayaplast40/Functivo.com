import { CURRENCY_META, type CurrencyCode } from "@/lib/expansion/concreteSlabConfig";

export { CURRENCY_META, type CurrencyCode };

export type ExpenseCategoryKey =
  | "housing"
  | "utilities"
  | "food"
  | "transport"
  | "insurance"
  | "debtMinimums"
  | "healthcare"
  | "childcareEducation"
  | "otherEssentials";

export const EXPENSE_CATEGORY_KEYS: readonly ExpenseCategoryKey[] = [
  "housing",
  "utilities",
  "food",
  "transport",
  "insurance",
  "debtMinimums",
  "healthcare",
  "childcareEducation",
  "otherEssentials",
] as const;

export const EXPENSE_CATEGORY_COLORS: Record<ExpenseCategoryKey, string> = {
  housing: "#0ea5e9",
  utilities: "#14b8a6",
  food: "#10b981",
  transport: "#f59e0b",
  insurance: "#6366f1",
  debtMinimums: "#ef4444",
  healthcare: "#ec4899",
  childcareEducation: "#8b5cf6",
  otherEssentials: "#64748b",
};

export type AccountType = "cash" | "hysa" | "moneyMarket";

export type IncomeType =
  | "salariedStable"
  | "hourlyVariable"
  | "commissionSeasonal"
  | "selfEmployedFreelance";

export type EarnersMode = "dual" | "single";
export type JobVolatilityLevel = "low" | "medium" | "high";
export type TargetMonthsMode = "riskAdjusted" | "manual";
export type SolveForMode = "contribution" | "timeToGoal";

export const EMERGENCY_PLANNER_LIMITS = {
  minApyPct: -5,
  maxApyPct: 20,
  minInflationPct: 0,
  maxInflationPct: 20,
  minTargetMonthsRule: 3,
  maxTargetMonthsRule: 12,
  minDesiredGoalMonths: 1,
  maxDesiredGoalMonths: 240,
  maxProjectionMonths: 600,
  maxFixedPointIterations: 30,
  minLeanPct: 40,
  maxLeanPct: 100,
} as const;

export const EMERGENCY_RULE_CONSTANTS = {
  lastVerified: "2026-12",
  sourceNote:
    "Risk-adjusted 3–12 month household liquidity rubric (all rule weights editable).",
  baseSalariedMonths: 3,
  baseVariableMonths: 6,
  dependents1To2Add: 1,
  dependents3PlusExtraAdd: 1, // +1 for >=1 and +1 more for >=3 => +2 total
  singleEarnerAdd: 1,
  debtObligationsAdd: 1,
  homeownerAdd: 1,
  coverageGapAdd: 1,
  highVolatilityAdd: 1,
  minMonths: 3,
  maxMonths: 12,
} as const;

export const EMERGENCY_ASSUMPTIONS = {
  exampleHysaApyPct: 4.5,
  exampleInflationPct: 2.5,
  defaultLeanFactorPct: 80,
  lastVerified: "2026-12",
  sourceNote: "Illustrative HYSA APY and inflation defaults — adjust to match your actual account.",
} as const;

export const EMERGENCY_INSTITUTIONAL_NOTES = {
  lastVerified: "2026-11",
  cfpbSourceNote:
    "U.S. Consumer Financial Protection Bureau (CFPB) emergency-fund guidance avoids naming a single universal month count and highlights household circumstances.",
  fedShed2025SourceNote:
    "2025 Federal Reserve Survey of Household Economics and Decisionmaking (SHED): roughly 63% of U.S. adults reported covering a $400 emergency expense using cash or its equivalent.",
} as const;
