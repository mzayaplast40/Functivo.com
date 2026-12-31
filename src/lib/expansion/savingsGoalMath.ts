import { addMonthsIso } from "@/lib/expansion/loanEmiMath";
import {
  DEFAULT_INFLATION_EXAMPLE_PCT,
  PERIODS_PER_YEAR,
  round2,
  type SavingsCompoundFreq,
  type SavingsDepositTiming,
  type SavingsInterestType,
  type SavingsSolveFor,
} from "@/lib/expansion/savingsGoalConfig";

export interface SavingsGoalInput {
  goalName: string;
  currency: string;
  solveFor: SavingsSolveFor;
  goalAmount: number;
  currentSavings: number;
  monthlyDeposit: number;
  annualRatePct: number;
  interestType: SavingsInterestType;
  compoundFreq: SavingsCompoundFreq;
  horizonYears: number;
  horizonMonths: number;
  startDate: string; // YYYY-MM-DD
  inflationPct: number;
  inflationAdjustGoal: boolean;
  annualEscalationPct: number;
  depositTiming: SavingsDepositTiming;
  lumpSumAmount: number;
  lumpSumMonth: number;
  taxDragPct: number;
}

export interface SavingsMonthRow {
  month: number;
  date: string; // YYYY-MM
  deposit: number;
  interest: number;
  nominalBalance: number;
  realBalance: number;
  cumulativeDeposits: number;
  cumulativeInterest: number;
}

export interface SavingsYearlyRow {
  year: number;
  cumulativeDeposits: number;
  cumulativeInterest: number;
  nominalBalance: number;
  realBalance: number;
}

export interface MilestoneHit {
  pct: 25 | 50 | 75 | 100;
  month: number | null;
  date: string | null;
  amount: number;
}

export interface SavingsGoalResult {
  isValid: boolean;
  errors: string[];
  goalAlreadyReached: boolean;
  effectiveGoal: number;
  effectiveAnnualYieldPct: number;
  realReturnPct: number;
  monthlyRate: number;
  months: number;
  solvedMonthlyDeposit: number;
  solvedMonths: number | null;
  solvedAnnualRatePct: number | null;
  totalDeposits: number;
  totalInterest: number;
  finalNominalBalance: number;
  finalRealBalance: number;
  completionDate: string;
  pctFundedByInterest: number;
  milestones: MilestoneHit[];
  monthlyRows: SavingsMonthRow[];
  yearlyRows: SavingsYearlyRow[];
  whatIf: {
    plus10PctDepositDelta: number;
    plus1PctReturnDelta: number;
    plus6MonthsDelta: number;
  };
}

/** Convert nominal APR (with compounding frequency p) or APY into an effective monthly rate. */
export function toMonthlyEffectiveRate(
  annualRatePct: number,
  interestType: SavingsInterestType,
  compoundFreq: SavingsCompoundFreq
): number {
  const safeRate = Math.max(0, annualRatePct) / 100;
  if (safeRate < 1e-12) return 0;
  if (interestType === "apy") {
    return Math.pow(1 + safeRate, 1 / 12) - 1;
  }
  const p = PERIODS_PER_YEAR[compoundFreq];
  const ear = Math.pow(1 + safeRate / p, p) - 1;
  return Math.pow(1 + ear, 1 / 12) - 1;
}

/** Exact closed-form FV for flat deposits (used for verification & closed-form solve). */
export function computeSavingsFvClosed(
  pv: number,
  pmt: number,
  monthlyRate: number,
  months: number,
  timing: SavingsDepositTiming
): number {
  const n = Math.max(0, Math.round(months));
  if (n === 0) return pv;
  if (Math.abs(monthlyRate) < 1e-12) return pv + pmt * n;
  const growth = Math.pow(1 + monthlyRate, n);
  const annuity = (growth - 1) / monthlyRate;
  const timingMult = timing === "start" ? 1 + monthlyRate : 1;
  return pv * growth + pmt * annuity * timingMult;
}

/** Closed-form required monthly deposit (returns 0 if PV already exceeds goal). */
export function solveRequiredDeposit(
  goal: number,
  pv: number,
  monthlyRate: number,
  months: number,
  timing: SavingsDepositTiming
): number {
  const n = Math.max(1, Math.round(months));
  if (Math.abs(monthlyRate) < 1e-12) {
    return Math.max(0, (goal - pv) / n);
  }
  const growth = Math.pow(1 + monthlyRate, n);
  const pvFuture = pv * growth;
  if (pvFuture >= goal) return 0;
  const timingMult = timing === "start" ? 1 + monthlyRate : 1;
  return ((goal - pvFuture) * monthlyRate) / ((growth - 1) * timingMult);
}

/** Closed-form months to reach goal (guards negative/invalid log arguments). */
export function solveMonthsToGoal(
  goal: number,
  pv: number,
  pmt: number,
  monthlyRate: number
): number | null {
  if (pv >= goal) return 0;
  if (Math.abs(monthlyRate) < 1e-12) {
    if (pmt <= 0) return null;
    return Math.ceil((goal - pv) / pmt);
  }
  const num = goal * monthlyRate + pmt;
  const den = pv * monthlyRate + pmt;
  if (den <= 0 || num <= 0 || num <= den) return null;
  const n = Math.log(num / den) / Math.log(1 + monthlyRate);
  if (!Number.isFinite(n) || n <= 0 || n > 1200) return null;
  return Math.ceil(n);
}

/** Bisection solver for required effective annual rate (APY %) to reach goal. */
export function solveRequiredApyPct(
  goal: number,
  pv: number,
  pmt: number,
  months: number,
  timing: SavingsDepositTiming
): number | null {
  const n = Math.max(1, Math.round(months));
  if (pv + pmt * n >= goal) return 0;
  let lo = 0;
  let hi = 2.0; // up to 200% APY
  const fvAt = (apy: number) => {
    const r = Math.pow(1 + apy, 1 / 12) - 1;
    return computeSavingsFvClosed(pv, pmt, r, n, timing);
  };
  if (fvAt(hi) < goal) return null;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    const val = fvAt(mid);
    if (Math.abs(val - goal) < 0.01) return round2(mid * 100);
    if (val < goal) lo = mid;
    else hi = mid;
  }
  return round2(((lo + hi) / 2) * 100);
}

function simulateSavings(
  pv: number,
  baseMonthlyDeposit: number,
  monthlyRate: number,
  months: number,
  startDate: string,
  inflationPct: number,
  annualEscalationPct: number,
  timing: SavingsDepositTiming,
  lumpSumAmount: number,
  lumpSumMonth: number,
  taxDragPct: number
): SavingsMonthRow[] {
  const rows: SavingsMonthRow[] = [];
  let balance = Math.max(0, pv);
  let cumDep = 0;
  let cumInt = 0;
  let yearlyInterest = 0;
  const inflRate = Math.max(0, inflationPct) / 100;
  const escMult = 1 + Math.max(0, annualEscalationPct) / 100;
  const taxRate = Math.max(0, Math.min(60, taxDragPct)) / 100;
  let currentDeposit = Math.max(0, baseMonthlyDeposit);

  for (let m = 1; m <= months; m++) {
    if (m > 1 && (m - 1) % 12 === 0 && annualEscalationPct > 0) {
      currentDeposit = round2(currentDeposit * escMult);
    }

    const lump = lumpSumAmount > 0 && lumpSumMonth === m ? lumpSumAmount : 0;
    const dep = round2(currentDeposit + lump);

    let interest = 0;
    if (timing === "start") {
      balance += dep;
      interest = round2(balance * monthlyRate);
      balance += interest;
    } else {
      interest = round2(balance * monthlyRate);
      balance += interest + dep;
    }

    yearlyInterest += interest;
    cumDep += dep;
    cumInt += interest;

    // Optional tax drag deducted at the end of each 12-month cycle
    if (taxRate > 0 && m % 12 === 0) {
      const tax = round2(yearlyInterest * taxRate);
      balance = Math.max(0, balance - tax);
      cumInt -= tax;
      yearlyInterest = 0;
    }

    const realBalance = balance / Math.pow(1 + inflRate, m / 12);

    rows.push({
      month: m,
      date: addMonthsIso(startDate, m - 1),
      deposit: dep,
      interest,
      nominalBalance: round2(balance),
      realBalance: round2(realBalance),
      cumulativeDeposits: round2(cumDep),
      cumulativeInterest: round2(cumInt),
    });
  }

  return rows;
}

/**
 * Pure, unit-testable Savings Goal Planner engine.
 * Supports solving for Final Balance, Monthly Deposit, Time to Goal, or Required Return.
 */
export function calculateSavingsGoal(input: SavingsGoalInput): SavingsGoalResult {
  const errors: string[] = [];
  const pv = Math.max(0, Number.isFinite(input.currentSavings) ? input.currentSavings : 0);
  const rawGoal = Number.isFinite(input.goalAmount) ? input.goalAmount : 0;
  const rawDeposit = Math.max(0, Number.isFinite(input.monthlyDeposit) ? input.monthlyDeposit : 0);
  const rawRate = Number.isFinite(input.annualRatePct) ? input.annualRatePct : 0;
  const horizonMonthsInput = Math.round(
    (Number.isFinite(input.horizonYears) ? input.horizonYears : 0) * 12 +
      (Number.isFinite(input.horizonMonths) ? input.horizonMonths : 0)
  );

  if (input.solveFor !== "finalBalance" && rawGoal <= 0) errors.push("invalidGoal");
  if (rawRate < 0 || rawRate > 50) errors.push("invalidRate");
  if (input.solveFor !== "time" && (horizonMonthsInput < 1 || horizonMonthsInput > 600)) {
    errors.push("invalidHorizon");
  }

  if (errors.length > 0) {
    return {
      isValid: false,
      errors,
      goalAlreadyReached: false,
      effectiveGoal: rawGoal,
      effectiveAnnualYieldPct: 0,
      realReturnPct: 0,
      monthlyRate: 0,
      months: 0,
      solvedMonthlyDeposit: rawDeposit,
      solvedMonths: null,
      solvedAnnualRatePct: null,
      totalDeposits: 0,
      totalInterest: 0,
      finalNominalBalance: pv,
      finalRealBalance: pv,
      completionDate: input.startDate.slice(0, 7),
      pctFundedByInterest: 0,
      milestones: [],
      monthlyRows: [],
      yearlyRows: [],
      whatIf: { plus10PctDepositDelta: 0, plus1PctReturnDelta: 0, plus6MonthsDelta: 0 },
    };
  }

  const baseMonths = Math.max(1, Math.min(600, horizonMonthsInput || 60));
  const inflationPct = Math.max(0, Math.min(30, Number.isFinite(input.inflationPct) ? input.inflationPct : 0));
  const effectiveGoal = input.inflationAdjustGoal
    ? round2(rawGoal * Math.pow(1 + inflationPct / 100, baseMonths / 12))
    : round2(rawGoal);

  let activeMonthlyRate = toMonthlyEffectiveRate(rawRate, input.interestType, input.compoundFreq);
  let activeMonths = baseMonths;
  let activeDeposit = rawDeposit;
  let solvedMonths: number | null = baseMonths;
  let solvedAnnualRatePct: number | null = rawRate;
  let goalAlreadyReached = false;

  if (input.solveFor === "deposit") {
    const req = solveRequiredDeposit(effectiveGoal, pv, activeMonthlyRate, activeMonths, input.depositTiming);
    if (req <= 0) {
      goalAlreadyReached = true;
      activeDeposit = 0;
    } else {
      activeDeposit = round2(req);
    }
  } else if (input.solveFor === "time") {
    const t = solveMonthsToGoal(effectiveGoal, pv, activeDeposit, activeMonthlyRate);
    solvedMonths = t;
    if (t === 0) goalAlreadyReached = true;
    activeMonths = t !== null && t > 0 ? Math.min(600, t) : baseMonths;
  } else if (input.solveFor === "return") {
    const reqApy = solveRequiredApyPct(effectiveGoal, pv, activeDeposit, activeMonths, input.depositTiming);
    solvedAnnualRatePct = reqApy;
    if (reqApy !== null) {
      activeMonthlyRate = Math.pow(1 + reqApy / 100, 1 / 12) - 1;
    }
  }

  const monthlyRows = simulateSavings(
    pv,
    activeDeposit,
    activeMonthlyRate,
    activeMonths,
    input.startDate,
    inflationPct,
    Math.max(0, Math.min(30, input.annualEscalationPct)),
    input.depositTiming,
    Math.max(0, input.lumpSumAmount),
    Math.max(1, Math.round(input.lumpSumMonth)),
    input.taxDragPct
  );

  const last = monthlyRows[monthlyRows.length - 1];
  const finalNominalBalance = last?.nominalBalance ?? pv;
  const finalRealBalance = last?.realBalance ?? pv;
  const totalDeposits = last?.cumulativeDeposits ?? 0;
  const totalInterest = last?.cumulativeInterest ?? 0;
  const ear = Math.pow(1 + activeMonthlyRate, 12) - 1;
  const realReturn = (1 + ear) / (1 + inflationPct / 100) - 1;

  // Milestones (25 / 50 / 75 / 100%)
  const targetForMilestones = effectiveGoal > 0 ? effectiveGoal : Math.max(1, finalNominalBalance);
  const milestones: MilestoneHit[] = ([25, 50, 75, 100] as const).map((pct) => {
    const amount = round2((targetForMilestones * pct) / 100);
    const hit = monthlyRows.find((r) => r.nominalBalance >= amount);
    return {
      pct,
      month: hit?.month ?? (pv >= amount ? 0 : null),
      date: hit?.date ?? (pv >= amount ? input.startDate.slice(0, 7) : null),
      amount,
    };
  });

  // Yearly summary
  const yearlyRows: SavingsYearlyRow[] = [];
  for (const r of monthlyRows) {
    if (r.month % 12 === 0 || r.month === monthlyRows.length) {
      yearlyRows.push({
        year: Math.ceil(r.month / 12),
        cumulativeDeposits: r.cumulativeDeposits,
        cumulativeInterest: r.cumulativeInterest,
        nominalBalance: r.nominalBalance,
        realBalance: r.realBalance,
      });
    }
  }

  // What-if quick deltas
  const plus10Rows = simulateSavings(
    pv,
    activeDeposit * 1.1,
    activeMonthlyRate,
    activeMonths,
    input.startDate,
    inflationPct,
    input.annualEscalationPct,
    input.depositTiming,
    input.lumpSumAmount,
    input.lumpSumMonth,
    input.taxDragPct
  );
  const plus1Rate = Math.pow(1 + ear + 0.01, 1 / 12) - 1;
  const plus1Rows = simulateSavings(
    pv,
    activeDeposit,
    plus1Rate,
    activeMonths,
    input.startDate,
    inflationPct,
    input.annualEscalationPct,
    input.depositTiming,
    input.lumpSumAmount,
    input.lumpSumMonth,
    input.taxDragPct
  );
  const plus6Rows = simulateSavings(
    pv,
    activeDeposit,
    activeMonthlyRate,
    Math.min(600, activeMonths + 6),
    input.startDate,
    inflationPct,
    input.annualEscalationPct,
    input.depositTiming,
    input.lumpSumAmount,
    input.lumpSumMonth,
    input.taxDragPct
  );

  return {
    isValid: true,
    errors,
    goalAlreadyReached,
    effectiveGoal,
    effectiveAnnualYieldPct: round2(ear * 100),
    realReturnPct: round2(realReturn * 100),
    monthlyRate: activeMonthlyRate,
    months: activeMonths,
    solvedMonthlyDeposit: activeDeposit,
    solvedMonths,
    solvedAnnualRatePct,
    totalDeposits,
    totalInterest,
    finalNominalBalance,
    finalRealBalance,
    completionDate: last?.date ?? input.startDate.slice(0, 7),
    pctFundedByInterest:
      finalNominalBalance > 0 ? round2((Math.max(0, totalInterest) / finalNominalBalance) * 100) : 0,
    milestones,
    monthlyRows,
    yearlyRows,
    whatIf: {
      plus10PctDepositDelta: round2((plus10Rows[plus10Rows.length - 1]?.nominalBalance ?? finalNominalBalance) - finalNominalBalance),
      plus1PctReturnDelta: round2((plus1Rows[plus1Rows.length - 1]?.nominalBalance ?? finalNominalBalance) - finalNominalBalance),
      plus6MonthsDelta: round2((plus6Rows[plus6Rows.length - 1]?.nominalBalance ?? finalNominalBalance) - finalNominalBalance),
    },
  };
}

export function createDefaultSavingsScenarioA(): SavingsGoalInput {
  return {
    goalName: "Emergency Fund",
    currency: "USD",
    solveFor: "deposit",
    goalAmount: 20000,
    currentSavings: 1000,
    monthlyDeposit: 200,
    annualRatePct: 4.75,
    interestType: "apy",
    compoundFreq: "monthly",
    horizonYears: 5,
    horizonMonths: 0,
    startDate: "2027-01-01",
    inflationPct: DEFAULT_INFLATION_EXAMPLE_PCT,
    inflationAdjustGoal: false,
    annualEscalationPct: 0,
    depositTiming: "end",
    lumpSumAmount: 0,
    lumpSumMonth: 12,
    taxDragPct: 0,
  };
}

export function createDefaultSavingsScenarioB(): SavingsGoalInput {
  return {
    ...createDefaultSavingsScenarioA(),
    annualRatePct: 0.5,
    annualEscalationPct: 3,
  };
}
