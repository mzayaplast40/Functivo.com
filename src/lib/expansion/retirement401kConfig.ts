import { CURRENCY_CODES, formatMoney, round2 } from "@/lib/expansion/roommateSplitConfig";

export { CURRENCY_CODES, formatMoney, round2 };

export type PlanYear = 2026 | 2027;
export type ContributionMode = "percent" | "annualFixed" | "perPayPeriod";
export type ContributionTiming = "mid" | "start" | "end";
export type WithdrawalStrategy = "fixedPct" | "depleteAtLifeExpectancy";
export type IncomeGoalMode = "pctOfSalary" | "fixedTodayDollars";

export interface IrsYearLimits {
  year: PlanYear;
  electiveDeferral: number;
  standardCatchUp: number;
  superCatchUp: number; // SECURE 2.0 ages 60–63, replaces standard catch-up
  section415c: number; // Employee regular + employer, excluding catch-ups
  iraLimit: number;
  rothCatchUpWageThreshold: number; // Editable prior-year FICA wage threshold
  lastVerified: string;
  sourceNote: string;
}

/**
 * Statutory IRS 401(k) / 403(b) / 457(b) / TSP plan limits keyed by plan year.
 * Verified November 2026 against IRS annual COLA announcement for 2027.
 */
export const RETIREMENT_IRS_LIMITS: Record<PlanYear, IrsYearLimits> = {
  2026: {
    year: 2026,
    electiveDeferral: 24500,
    standardCatchUp: 8000,
    superCatchUp: 11250,
    section415c: 72000,
    iraLimit: 7000,
    rothCatchUpWageThreshold: 150000,
    lastVerified: "2026-11",
    sourceNote: "IRS 2026 retirement plan COLA limits (401(k)/403(b)/gov 457/TSP). Verify plan rules with your administrator.",
  },
  2027: {
    year: 2027,
    electiveDeferral: 25500,
    standardCatchUp: 8500,
    superCatchUp: 11750,
    section415c: 75000,
    iraLimit: 7500,
    rothCatchUpWageThreshold: 155000,
    lastVerified: "2026-11",
    sourceNote: "IRS 2027 retirement plan COLA limits announced Nov 2026 (401(k)/403(b)/gov 457/TSP). Verify plan rules with your administrator.",
  },
};

export interface MatchTier {
  matchRatePct: number; // e.g., 100 means $1 match per $1 contributed
  salarySlicePct: number; // e.g., 3 means up to 3% of salary in this tier
}

export const MATCH_PRESETS: Record<string, { labelKey: string; tiers: MatchTier[] }> = {
  safeHarbor: {
    labelKey: "safeHarbor",
    tiers: [
      { matchRatePct: 100, salarySlicePct: 3 },
      { matchRatePct: 50, salarySlicePct: 2 },
    ],
  },
  halfUpTo6: {
    labelKey: "halfUpTo6",
    tiers: [{ matchRatePct: 50, salarySlicePct: 6 }],
  },
  fullUpTo4: {
    labelKey: "fullUpTo4",
    tiers: [{ matchRatePct: 100, salarySlicePct: 4 }],
  },
  none: {
    labelKey: "none",
    tiers: [],
  },
};

export const RMD_INFO = {
  currentStartAge: 73,
  futureStartAge: 75,
  futureEffectiveYear: 2033,
  lastVerified: "2026-11",
} as const;
