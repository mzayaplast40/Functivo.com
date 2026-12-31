export type EmergencyFundTab = "runway" | "target" | "hysa" | "tiered";

export type EmergencyFundSubroutePreset =
  | "runway"
  | "target-months"
  | "hysa-growth"
  | "tiered-strategy";

export const EMERGENCY_FUND_SUBROUTES: readonly EmergencyFundSubroutePreset[] = [
  "runway",
  "target-months",
  "hysa-growth",
  "tiered-strategy",
] as const;

export function resolveEmergencyFundSubroute(raw: string): EmergencyFundSubroutePreset | null {
  return (EMERGENCY_FUND_SUBROUTES as readonly string[]).includes(raw)
    ? (raw as EmergencyFundSubroutePreset)
    : null;
}

export const EMERGENCY_FUND_CONFIG_LAST_UPDATED = "2025-05-01";

export type IncomeStability = "dual_salaried" | "single_salaried" | "commission_freelance" | "business_volatile";
export type HousingType = "renter" | "homeowner";
export type DependentsCount = "none" | "one_two" | "three_plus";

export interface EmergencyFundPreset {
  id: "stable_single" | "family_dependents" | "freelance_variable";
  currency: string;
  monthlyExpenses: number;
  currentSavings: number;
  monthlyContribution: number;
  hysaApyPct: number;
  checkingApyPct: number;
  stability: IncomeStability;
  dependents: DependentsCount;
  housing: HousingType;
}

export const EMERGENCY_FUND_PRESETS: readonly EmergencyFundPreset[] = [
  {
    id: "stable_single",
    currency: "USD",
    monthlyExpenses: 3200,
    currentSavings: 9600,
    monthlyContribution: 500,
    hysaApyPct: 4.6,
    checkingApyPct: 0.05,
    stability: "single_salaried",
    dependents: "none",
    housing: "renter",
  },
  {
    id: "family_dependents",
    currency: "USD",
    monthlyExpenses: 5400,
    currentSavings: 18000,
    monthlyContribution: 800,
    hysaApyPct: 4.8,
    checkingApyPct: 0.05,
    stability: "dual_salaried",
    dependents: "one_two",
    housing: "homeowner",
  },
  {
    id: "freelance_variable",
    currency: "USD",
    monthlyExpenses: 4200,
    currentSavings: 14000,
    monthlyContribution: 600,
    hysaApyPct: 4.75,
    checkingApyPct: 0.05,
    stability: "commission_freelance",
    dependents: "none",
    housing: "renter",
  },
] as const;
