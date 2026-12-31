import { CURRENCY_CODES, formatMoney, round2 } from "@/lib/expansion/roommateSplitConfig";

export { CURRENCY_CODES, formatMoney, round2 };

export type LoanTypePresetId = "personal" | "home" | "car" | "education";
export type LoanFeeMode = "percent" | "fixed";
export type PrepayStrategyId = "shortenTenure" | "reduceEmi";
export type TenureUnit = "months" | "years";

export interface LoanTypePreset {
  id: LoanTypePresetId;
  defaultAmount: number;
  defaultRatePct: number;
  defaultMonths: number;
  defaultFeePct: number;
}

/** Editable example presets for user convenience (presets do not alter formulas). */
export const LOAN_PRESETS: Record<LoanTypePresetId, LoanTypePreset> = {
  personal: { id: "personal", defaultAmount: 15000, defaultRatePct: 9.5, defaultMonths: 36, defaultFeePct: 2 },
  home: { id: "home", defaultAmount: 300000, defaultRatePct: 6.5, defaultMonths: 360, defaultFeePct: 1 },
  car: { id: "car", defaultAmount: 30000, defaultRatePct: 7.5, defaultMonths: 60, defaultFeePct: 1.5 },
  education: { id: "education", defaultAmount: 40000, defaultRatePct: 5.5, defaultMonths: 120, defaultFeePct: 1 },
};

/** Editable informational Debt-to-Income (DTI) reference thresholds. */
export const DTI_THRESHOLDS = {
  healthyMax: 36,
  cautionMax: 43,
} as const;
