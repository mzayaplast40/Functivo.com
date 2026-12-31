import { CURRENCY_CODES, formatMoney, round2 } from "@/lib/expansion/roommateSplitConfig";

export { CURRENCY_CODES, formatMoney, round2 };

export type SavingsSolveFor = "finalBalance" | "deposit" | "time" | "return";
export type SavingsInterestType = "apy" | "nominal";
export type SavingsCompoundFreq = "daily" | "monthly" | "quarterly" | "yearly";
export type SavingsDepositTiming = "end" | "start";

export interface ReturnPreset {
  id: "savings" | "highYield" | "conservative" | "balanced";
  ratePct: number;
  interestType: SavingsInterestType;
}

/**
 * Editable example return presets only.
 * Top high-yield savings accounts were advertised around 4.50%–5.00% APY at the end of December 2026.
 * Actual bank/market yields change frequently.
 */
export const SAVINGS_RETURN_PRESETS: readonly ReturnPreset[] = [
  { id: "savings", ratePct: 0.5, interestType: "apy" },
  { id: "highYield", ratePct: 4.75, interestType: "apy" },
  { id: "conservative", ratePct: 5.5, interestType: "nominal" },
  { id: "balanced", ratePct: 7.5, interestType: "nominal" },
];

export const DEFAULT_INFLATION_EXAMPLE_PCT = 2.5;
export const PERIODS_PER_YEAR: Record<SavingsCompoundFreq, number> = {
  daily: 365,
  monthly: 12,
  quarterly: 4,
  yearly: 1,
};
