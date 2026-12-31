import type {
  DependentsCount,
  HousingType,
  IncomeStability,
} from "./emergencyFundConfig";

export interface RunwayResult {
  months: number;
  weeks: number;
  days: number;
  status: "critical" | "vulnerable" | "healthy" | "robust" | "surplus";
}

export function calculateRunway(currentSavings: number, monthlyExpenses: number): RunwayResult {
  const safeExpenses = Math.max(1, monthlyExpenses);
  const safeSavings = Math.max(0, currentSavings);
  const months = safeSavings / safeExpenses;
  const days = Math.round(months * 30.4375);
  const weeks = Math.round((days / 7) * 10) / 10;

  let status: RunwayResult["status"] = "critical";
  if (months < 1) status = "critical";
  else if (months < 3) status = "vulnerable";
  else if (months < 6) status = "healthy";
  else if (months <= 12) status = "robust";
  else status = "surplus";

  return {
    months: Math.round(months * 10) / 10,
    weeks,
    days,
    status,
  };
}

export function recommendTargetMonths(
  stability: IncomeStability,
  dependents: DependentsCount,
  housing: HousingType
): number {
  let base = 6;
  switch (stability) {
    case "dual_salaried":
      base = 3;
      break;
    case "single_salaried":
      base = 6;
      break;
    case "commission_freelance":
      base = 9;
      break;
    case "business_volatile":
      base = 12;
      break;
  }

  if (dependents === "one_two") base += 1;
  else if (dependents === "three_plus") base += 2;

  if (housing === "homeowner") base += 1;

  return Math.min(18, Math.max(3, base));
}

export interface AccumulationMonth {
  month: number;
  startingBalance: number;
  contribution: number;
  interestEarned: number;
  endingBalance: number;
}

export interface EmergencyGoalResult {
  targetAmount: number;
  shortfall: number;
  progressPct: number;
  monthsToGoal: number;
  totalInterestEarned: number;
  totalContributed: number;
  cappedAtMaxMonths: boolean;
  schedule: AccumulationMonth[];
}

export function calculateEmergencyGoal(
  monthlyExpenses: number,
  targetMonths: number,
  currentSavings: number,
  monthlyContribution: number,
  hysaApyPct: number
): EmergencyGoalResult {
  const targetAmount = Math.max(100, Math.round(monthlyExpenses * targetMonths));
  const starting = Math.max(0, currentSavings);
  const monthlyAdd = Math.max(0, monthlyContribution);
  const monthlyRate = Math.max(0, hysaApyPct) / 100 / 12;

  const shortfall = Math.max(0, targetAmount - starting);
  const progressPct = Math.min(100, Math.round((starting / targetAmount) * 100));

  if (starting >= targetAmount) {
    return {
      targetAmount,
      shortfall: 0,
      progressPct: 100,
      monthsToGoal: 0,
      totalInterestEarned: 0,
      totalContributed: 0,
      cappedAtMaxMonths: false,
      schedule: [],
    };
  }

  if (monthlyAdd <= 0 && monthlyRate <= 0) {
    return {
      targetAmount,
      shortfall,
      progressPct,
      monthsToGoal: 999,
      totalInterestEarned: 0,
      totalContributed: 0,
      cappedAtMaxMonths: true,
      schedule: [],
    };
  }

  let balance = starting;
  let totalInterest = 0;
  let totalContributed = 0;
  const schedule: AccumulationMonth[] = [];
  const MAX_MONTHS = 360;

  for (let m = 1; m <= MAX_MONTHS; m++) {
    const start = balance;
    const interest = Math.round(start * monthlyRate * 100) / 100;
    const add = monthlyAdd;
    balance = Math.round((start + add + interest) * 100) / 100;
    totalInterest = Math.round((totalInterest + interest) * 100) / 100;
    totalContributed = Math.round((totalContributed + add) * 100) / 100;

    if (m <= 60 || balance >= targetAmount || m % 12 === 0) {
      schedule.push({
        month: m,
        startingBalance: start,
        contribution: add,
        interestEarned: interest,
        endingBalance: balance,
      });
    }

    if (balance >= targetAmount) {
      return {
        targetAmount,
        shortfall,
        progressPct,
        monthsToGoal: m,
        totalInterestEarned: totalInterest,
        totalContributed,
        cappedAtMaxMonths: false,
        schedule,
      };
    }
  }

  return {
    targetAmount,
    shortfall,
    progressPct,
    monthsToGoal: MAX_MONTHS,
    totalInterestEarned: totalInterest,
    totalContributed,
    cappedAtMaxMonths: true,
    schedule,
  };
}

export interface HysaComparisonPoint {
  years: number;
  hysaBalance: number;
  hysaInterest: number;
  checkingBalance: number;
  checkingInterest: number;
  extraEarnings: number;
  afterTaxExtra: number;
}

export function compareHysaVsChecking(
  initialReserve: number,
  hysaApyPct: number,
  checkingApyPct: number = 0.05,
  taxRatePct: number = 22
): HysaComparisonPoint[] {
  const principal = Math.max(0, initialReserve);
  const rHysa = Math.max(0, hysaApyPct) / 100;
  const rChecking = Math.max(0, checkingApyPct) / 100;
  const taxFactor = Math.max(0, 1 - Math.max(0, taxRatePct) / 100);

  const horizons = [1, 3, 5, 10];
  return horizons.map((y) => {
    const hysaBal = principal * Math.pow(1 + rHysa / 12, 12 * y);
    const checkingBal = principal * Math.pow(1 + rChecking / 12, 12 * y);
    const hysaInterest = hysaBal - principal;
    const checkingInterest = checkingBal - principal;
    const extra = hysaInterest - checkingInterest;
    const afterTax = extra * taxFactor;

    return {
      years: y,
      hysaBalance: Math.round(hysaBal * 100) / 100,
      hysaInterest: Math.round(hysaInterest * 100) / 100,
      checkingBalance: Math.round(checkingBal * 100) / 100,
      checkingInterest: Math.round(checkingInterest * 100) / 100,
      extraEarnings: Math.round(extra * 100) / 100,
      afterTaxExtra: Math.round(afterTax * 100) / 100,
    };
  });
}

export interface TierAllocation {
  tierName: "checkingBuffer" | "hysaLiquid" | "shortYield";
  monthsCovered: number;
  amount: number;
  pctOfTotal: number;
  accessTime: string;
}

export function calculateTieredStrategy(
  targetAmount: number,
  monthlyExpenses: number
): TierAllocation[] {
  const safeExpenses = Math.max(1, monthlyExpenses);
  const total = Math.max(1, targetAmount);

  const tier1Amount = Math.min(total, safeExpenses);
  const remainingAfterTier1 = Math.max(0, total - tier1Amount);

  const tier2Cap = safeExpenses * 3;
  const tier2Amount = Math.min(remainingAfterTier1, tier2Cap);

  const tier3Amount = Math.max(0, remainingAfterTier1 - tier2Amount);

  return [
    {
      tierName: "checkingBuffer",
      monthsCovered: Math.round((tier1Amount / safeExpenses) * 10) / 10,
      amount: Math.round(tier1Amount * 100) / 100,
      pctOfTotal: Math.round((tier1Amount / total) * 100),
      accessTime: "Instant (ATM / Debit)",
    },
    {
      tierName: "hysaLiquid",
      monthsCovered: Math.round((tier2Amount / safeExpenses) * 10) / 10,
      amount: Math.round(tier2Amount * 100) / 100,
      pctOfTotal: Math.round((tier2Amount / total) * 100),
      accessTime: "1-2 Business Days (ACH / Wire)",
    },
    {
      tierName: "shortYield",
      monthsCovered: Math.round((tier3Amount / safeExpenses) * 10) / 10,
      amount: Math.round(tier3Amount * 100) / 100,
      pctOfTotal: Math.round((tier3Amount / total) * 100),
      accessTime: "3-7 Days (CD / T-Bill Maturity)",
    },
  ];
}
