import {
  allocateLargestRemainder,
  CURRENCY_CODES,
  formatMoney,
  round2,
} from "@/lib/expansion/roommateSplitConfig";

export { allocateLargestRemainder, CURRENCY_CODES, formatMoney, round2 };

export const EXPENSE_CATEGORY_IDS = [
  "flights",
  "lodging",
  "food",
  "transport",
  "activities",
  "groceries",
  "fuel",
  "tickets",
  "other",
] as const;

export type ExpenseCategoryId = (typeof EXPENSE_CATEGORY_IDS)[number];

export const SPLIT_RULE_IDS = [
  "equal",
  "shares",
  "exact",
  "percent",
  "exclude",
] as const;

export type SplitRuleId = (typeof SPLIT_RULE_IDS)[number];

export const SETTLEMENT_MODE_IDS = ["minimal", "direct"] as const;
export type SettlementModeId = (typeof SETTLEMENT_MODE_IDS)[number];

export const TRIP_LIMITS = {
  minTravelers: 2,
  maxTravelers: 20,
  minAmount: 0,
  maxAmount: 10000000,
  minRate: 0.0001,
  maxRate: 100000,
  minDays: 1,
  maxDays: 365,
  maxTaxTipPct: 100,
} as const;
