import type { CurrencyCode } from "@/lib/expansion/netWorthConfig";

export type RateInputMode = "apy" | "apr";
export type CompoundingFrequency = "daily" | "monthly" | "quarterly" | "annually";
export type ContributionFrequency = "weekly" | "biweekly" | "monthly" | "yearly";
export type ContributionTiming = "start" | "end";
export type SavingsSolveMode = "balance" | "timeToTarget";

export const COMPOUNDING_PERIODS: Record<CompoundingFrequency, number> = {
  daily: 365,
  monthly: 12,
  quarterly: 4,
  annually: 1,
};

export const CONTRIBUTION_PERIODS_PER_YEAR: Record<ContributionFrequency, number> = {
  weekly: 52,
  biweekly: 26,
  monthly: 12,
  yearly: 1,
};

export const HYSA_MARKET_EXAMPLES = {
  lastVerified: "2026-12",
  sourceNote:
    "Illustrative examples from FDIC Weekly National Rates (21 Dec 2026) and published U.S. rate roundups (31 Dec 2026). Rates change frequently — verify your bank's live APY.",
  bestHysaApyPct: 4.60,
  competitorApyPct: 3.85,
  nationalAvgSavingsApyPct: 0.43,
  nationalAvgMoneyMarketApyPct: 0.64,
  exampleInflationPct: 2.5,
  exampleMarginalTaxPct: 22,
} as const;

export const DEPOSIT_INSURANCE_DEFAULTS = {
  lastVerified: "2026-12",
  sourceNote:
    "US federal deposit insurance benchmarks: FDIC ($250,000 per depositor, per insured bank, per ownership category) and NCUA ($250,000 per depositor at insured credit unions). Joint and other ownership categories may qualify for separate coverage; enter your local guarantee limit if outside the US.",
  fdicUsdLimit: 250000,
  ncuaUsdLimit: 250000,
} as const;

export const HYSA_LIMITS = {
  minRatePct: -5,
  maxRatePct: 25,
  minInflationPct: 0,
  maxInflationPct: 25,
  minTaxPct: 0,
  maxTaxPct: 60,
  minYears: 1,
  maxYears: 80,
  maxSimulationYears: 100,
  maxRateSteps: 3,
  maxShockPct: 5,
  minShockPct: -5,
  maxTierCount: 3,
} as const;

export const HYSA_CHART_COLORS = {
  myAccount: "#10b981",
  competitor: "#0ea5e9",
  nationalAvg: "#64748b",
  depositsOnly: "#f59e0b",
  realBalance: "#8b5cf6",
  interestBar: "#10b981",
  depositBar: "#0ea5e9",
  taxDrag: "#ef4444",
} as const;

export type HysaCurrencyCode = CurrencyCode;
