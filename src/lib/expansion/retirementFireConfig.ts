export type RetirementFireTab = "fire-number" | "coast-fire" | "lean-fat" | "drawdown";

export type RetirementFireSubroutePreset =
  | "fire-number"
  | "coast-fire"
  | "lean-vs-fat"
  | "withdrawal-strategy";

export const RETIREMENT_FIRE_SUBROUTES: readonly RetirementFireSubroutePreset[] = [
  "fire-number",
  "coast-fire",
  "lean-vs-fat",
  "withdrawal-strategy",
] as const;

export function resolveRetirementFireSubroute(raw: string): RetirementFireSubroutePreset | null {
  return (RETIREMENT_FIRE_SUBROUTES as readonly string[]).includes(raw)
    ? (raw as RetirementFireSubroutePreset)
    : null;
}

export const RETIREMENT_FIRE_CONFIG_LAST_UPDATED = "2025-05-01";

export interface RetirementFirePreset {
  id: "young_accumulator" | "mid_career_family" | "coast_fire_achiever";
  currency: string;
  currentAge: number;
  targetRetirementAge: number;
  currentInvested: number;
  annualExpenses: number;
  monthlySavings: number;
  expectedReturnPct: number;
  safeWithdrawalRatePct: number;
}

export const RETIREMENT_FIRE_PRESETS: readonly RetirementFirePreset[] = [
  {
    id: "young_accumulator",
    currency: "USD",
    currentAge: 28,
    targetRetirementAge: 45,
    currentInvested: 65000,
    annualExpenses: 48000,
    monthlySavings: 2200,
    expectedReturnPct: 7.0,
    safeWithdrawalRatePct: 3.75,
  },
  {
    id: "mid_career_family",
    currency: "USD",
    currentAge: 38,
    targetRetirementAge: 52,
    currentInvested: 240000,
    annualExpenses: 78000,
    monthlySavings: 3500,
    expectedReturnPct: 6.5,
    safeWithdrawalRatePct: 4.0,
  },
  {
    id: "coast_fire_achiever",
    currency: "USD",
    currentAge: 32,
    targetRetirementAge: 65,
    currentInvested: 135000,
    annualExpenses: 55000,
    monthlySavings: 1500,
    expectedReturnPct: 7.0,
    safeWithdrawalRatePct: 4.0,
  },
] as const;
