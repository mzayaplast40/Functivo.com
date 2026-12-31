export interface FireTargetResult {
  targetNestEgg: number;
  annualExpenses: number;
  swrPct: number;
  expenseMultiple: number;
  monthlySafeWithdrawal: number;
}

export function calculateFireTarget(annualExpenses: number, swrPct: number): FireTargetResult {
  const safeExpenses = Math.max(1000, annualExpenses);
  const safeSwr = Math.max(1.0, Math.min(10.0, swrPct));
  const rate = safeSwr / 100;
  const targetNestEgg = Math.round(safeExpenses / rate);
  const expenseMultiple = Math.round((100 / safeSwr) * 10) / 10;
  const monthlySafeWithdrawal = Math.round((safeExpenses / 12) * 100) / 100;

  return {
    targetNestEgg,
    annualExpenses: safeExpenses,
    swrPct: safeSwr,
    expenseMultiple,
    monthlySafeWithdrawal,
  };
}

export interface FireScheduleYear {
  year: number;
  age: number;
  startingBalance: number;
  contributions: number;
  investmentGains: number;
  endingBalance: number;
  progressPct: number;
}

export interface FireProjectionResult {
  targetNestEgg: number;
  yearsToFire: number;
  monthsToFire: number;
  fireAge: number;
  totalContributions: number;
  totalGains: number;
  finalBalance: number;
  reachedTarget: boolean;
  schedule: FireScheduleYear[];
}

export function projectFireTimeline(
  currentAge: number,
  currentInvested: number,
  monthlySavings: number,
  annualExpenses: number,
  swrPct: number,
  realReturnPct: number
): FireProjectionResult {
  const { targetNestEgg } = calculateFireTarget(annualExpenses, swrPct);
  const starting = Math.max(0, currentInvested);
  const monthlyAdd = Math.max(0, monthlySavings);
  const monthlyRate = Math.max(-0.05, realReturnPct / 100) / 12;

  if (starting >= targetNestEgg) {
    return {
      targetNestEgg,
      yearsToFire: 0,
      monthsToFire: 0,
      fireAge: currentAge,
      totalContributions: 0,
      totalGains: 0,
      finalBalance: starting,
      reachedTarget: true,
      schedule: [],
    };
  }

  let balance = starting;
  let totalContributions = 0;
  let totalGains = 0;
  let reachedMonth = 0;
  const schedule: FireScheduleYear[] = [];
  const MAX_YEARS = 60;
  const MAX_MONTHS = MAX_YEARS * 12;

  for (let m = 1; m <= MAX_MONTHS; m++) {
    const startMonthBal = balance;
    const gain = startMonthBal * monthlyRate;
    balance = startMonthBal + monthlyAdd + gain;
    totalContributions += monthlyAdd;
    totalGains += gain;

    if (balance >= targetNestEgg && reachedMonth === 0) {
      reachedMonth = m;
    }

    if (m % 12 === 0) {
      const yearIndex = m / 12;
      schedule.push({
        year: yearIndex,
        age: currentAge + yearIndex,
        startingBalance: Math.round(startMonthBal),
        contributions: Math.round(monthlyAdd * 12),
        investmentGains: Math.round(totalGains),
        endingBalance: Math.round(balance),
        progressPct: Math.min(100, Math.round((balance / targetNestEgg) * 100)),
      });
    }

    if (reachedMonth > 0 && m >= Math.ceil(reachedMonth / 12) * 12) {
      break;
    }
  }

  const effectiveMonths = reachedMonth > 0 ? reachedMonth : MAX_MONTHS;
  const yearsToFire = Math.round((effectiveMonths / 12) * 10) / 10;
  const fireAge = Math.round((currentAge + yearsToFire) * 10) / 10;

  return {
    targetNestEgg,
    yearsToFire,
    monthsToFire: effectiveMonths,
    fireAge,
    totalContributions: Math.round(totalContributions),
    totalGains: Math.round(totalGains),
    finalBalance: Math.round(balance),
    reachedTarget: reachedMonth > 0,
    schedule,
  };
}

export interface CoastFireResult {
  coastFireTargetNow: number;
  targetNestEggAtRetirement: number;
  yearsToGrow: number;
  hasReachedCoast: boolean;
  surplusOrShortfall: number;
  projectedWithoutAdding: number;
}

export function calculateCoastFire(
  currentInvested: number,
  annualExpenses: number,
  swrPct: number,
  currentAge: number,
  traditionalRetirementAge: number,
  realReturnPct: number
): CoastFireResult {
  const { targetNestEgg } = calculateFireTarget(annualExpenses, swrPct);
  const yearsToGrow = Math.max(1, traditionalRetirementAge - currentAge);
  const annualFactor = Math.pow(1 + Math.max(0, realReturnPct) / 100, yearsToGrow);

  const coastFireTargetNow = Math.round(targetNestEgg / annualFactor);
  const current = Math.max(0, currentInvested);
  const projectedWithoutAdding = Math.round(current * annualFactor);
  const surplusOrShortfall = Math.round(current - coastFireTargetNow);

  return {
    coastFireTargetNow,
    targetNestEggAtRetirement: targetNestEgg,
    yearsToGrow,
    hasReachedCoast: current >= coastFireTargetNow,
    surplusOrShortfall,
    projectedWithoutAdding,
  };
}

export interface FireTierComparison {
  tierId: "lean" | "regular" | "fat" | "barista";
  name: string;
  annualBudget: number;
  monthlyBudget: number;
  nestEggNeeded: number;
  yearsToReach: number;
  targetAge: number;
}

export function compareFireTiers(
  baseAnnualExpenses: number,
  swrPct: number,
  currentAge: number,
  currentInvested: number,
  monthlySavings: number,
  realReturnPct: number
): FireTierComparison[] {
  const tiers: Array<{ id: "lean" | "regular" | "fat" | "barista"; factor: number; name: string }> = [
    { id: "lean", factor: 0.75, name: "Lean FIRE (Minimalist)" },
    { id: "regular", factor: 1.0, name: "Regular FIRE (Standard)" },
    { id: "fat", factor: 1.5, name: "Fat FIRE (Abundant)" },
    { id: "barista", factor: 0.5, name: "Barista FIRE (Semi-Retired)" },
  ];

  return tiers.map((t) => {
    const annualBudget = Math.round(baseAnnualExpenses * t.factor);
    const proj = projectFireTimeline(
      currentAge,
      currentInvested,
      monthlySavings,
      annualBudget,
      swrPct,
      realReturnPct
    );

    return {
      tierId: t.id,
      name: t.name,
      annualBudget,
      monthlyBudget: Math.round(annualBudget / 12),
      nestEggNeeded: proj.targetNestEgg,
      yearsToReach: proj.yearsToFire,
      targetAge: proj.fireAge,
    };
  });
}

export interface DrawdownYear {
  year: number;
  startingPortfolio: number;
  withdrawal: number;
  investmentGain: number;
  endingPortfolio: number;
  depleted: boolean;
}

export function simulateDrawdown(
  startingNestEgg: number,
  initialAnnualWithdrawal: number,
  inflationPct: number = 2.5,
  portfolioReturnPct: number = 5.0,
  years: number = 30
): { schedule: DrawdownYear[]; survivalYears: number; success: boolean } {
  let balance = Math.max(0, startingNestEgg);
  let withdrawal = Math.max(0, initialAnnualWithdrawal);
  const inflationRate = Math.max(0, inflationPct) / 100;
  const returnRate = portfolioReturnPct / 100;
  const schedule: DrawdownYear[] = [];
  let survivalYears = 0;

  for (let y = 1; y <= years; y++) {
    const start = balance;
    const actualWithdrawal = Math.min(start, withdrawal);
    const remaining = start - actualWithdrawal;
    const gain = remaining * returnRate;
    balance = Math.max(0, remaining + gain);

    const isDepleted = balance <= 0 && start > 0;
    if (!isDepleted && balance > 0) {
      survivalYears = y;
    }

    schedule.push({
      year: y,
      startingPortfolio: Math.round(start),
      withdrawal: Math.round(actualWithdrawal),
      investmentGain: Math.round(gain),
      endingPortfolio: Math.round(balance),
      depleted: isDepleted,
    });

    if (balance <= 0) break;
    withdrawal = withdrawal * (1 + inflationRate);
  }

  return {
    schedule,
    survivalYears,
    success: balance > 0,
  };
}
