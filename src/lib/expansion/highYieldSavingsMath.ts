import {
  COMPOUNDING_PERIODS,
  CONTRIBUTION_PERIODS_PER_YEAR,
  DEPOSIT_INSURANCE_DEFAULTS,
  HYSA_LIMITS,
  HYSA_MARKET_EXAMPLES,
  type CompoundingFrequency,
  type ContributionFrequency,
  type ContributionTiming,
  type HysaCurrencyCode,
  type RateInputMode,
  type SavingsSolveMode,
} from "@/lib/expansion/highYieldSavingsConfig";

export interface RateStepRule {
  enabled: boolean;
  afterMonth: number;
  newRatePct: number;
}

export interface BalanceTierRule {
  minBalance: number;
  ratePct: number;
}

export interface HysaScenarioInput {
  currency: HysaCurrencyCode;
  initialDeposit: number;
  recurringDeposit: number;
  contributionFrequency: ContributionFrequency;
  contributionTiming: ContributionTiming;
  annualContributionIncreasePct: number;
  oneTimeEventMonth: number;
  oneTimeEventAmount: number; // positive = deposit, negative = withdrawal
  horizonYears: number;
  solveMode: SavingsSolveMode;
  targetBalance: number;
  rateMode: RateInputMode;
  compounding: CompoundingFrequency;
  myRatePct: number;
  competitorRatePct: number;
  nationalAvgRatePct: number;
  rateShockPct: number;
  rateSteps: [RateStepRule, RateStepRule, RateStepRule];
  useTieredRates: boolean;
  tiers: [BalanceTierRule, BalanceTierRule, BalanceTierRule];
  marginalTaxPct: number;
  inflationPct: number;
  monthlyFee: number;
  insuranceLimit: number;
}

export type HysaValidationError =
  | "invalidInitial"
  | "invalidDeposit"
  | "invalidRate"
  | "invalidHorizon"
  | "invalidTax"
  | "invalidInflation"
  | "invalidFee"
  | "invalidTargetBalance"
  | "invalidOneTimeMonth";

export interface HysaMonthlyPoint {
  month: number;
  year: number;
  appliedApyPct: number;
  deposit: number;
  feePaid: number;
  interestPreTax: number;
  taxPaid: number;
  balanceNominal: number;
  balanceAfterTax: number;
  balanceReal: number;
  competitorBalance: number;
  nationalAvgBalance: number;
  totalContributions: number;
}

export interface HysaYearlyBarPoint {
  year: number;
  annualDeposits: number;
  annualInterestAfterTax: number;
  endingBalance: number;
}

export interface HysaMilestoneRow {
  years: number;
  nominalBalance: number;
  afterTaxBalance: number;
  realBalance: number;
  nationalAvgBalance: number;
}

export interface HysaCalculationResult {
  ok: boolean;
  errors: HysaValidationError[];
  currency: HysaCurrencyCode;
  effectiveInitialApyPct: number;
  effectiveInitialAprPct: number;
  competitorEffectiveApyPct: number;
  nationalAvgEffectiveApyPct: number;
  finalBalanceNominal: number;
  finalBalanceAfterTax: number;
  finalBalanceReal: number;
  totalContributions: number;
  totalFeesPaid: number;
  totalInterestPreTax: number;
  totalTaxPaid: number;
  totalInterestAfterTax: number;
  effectiveRealizedYieldPct: number | null;
  competitorFinalAfterTax: number;
  nationalAvgFinalAfterTax: number;
  extraVsCompetitor: number;
  extraVsNationalAvg: number;
  ruleOf72Years: number | null;
  exactDoublingYears: number | null;
  closedFormMonthsToTarget: number | null;
  simulatedMonthsToTarget: number | null;
  insuredAmount: number;
  uninsuredAmount: number;
  exceedsInsuranceLimit: boolean;
  withdrawalShortfallWarning: boolean;
  milestones: HysaMilestoneRow[];
  monthlySchedule: HysaMonthlyPoint[];
  yearlyBars: HysaYearlyBarPoint[];
}

export function aprToApy(aprPct: number, periodsPerYear: number): number {
  const m = Math.max(1, periodsPerYear);
  const r = aprPct / 100;
  return (Math.pow(1 + r / m, m) - 1) * 100;
}

export function apyToApr(apyPct: number, periodsPerYear: number): number {
  const m = Math.max(1, periodsPerYear);
  const y = apyPct / 100;
  if (y <= -1) return -100;
  return m * (Math.pow(1 + y, 1 / m) - 1) * 100;
}

export function periodicRateFromApy(apyPct: number, periodsPerYear: number): number {
  const m = Math.max(1, periodsPerYear);
  const y = apyPct / 100;
  if (y <= -1) return -1;
  return Math.pow(1 + y, 1 / m) - 1;
}

export function fdicApyFromInterestEarned(
  principal: number,
  interestEarned: number,
  daysInTerm: number
): number | null {
  if (!Number.isFinite(principal) || !Number.isFinite(interestEarned) || !Number.isFinite(daysInTerm)) {
    return null;
  }
  if (principal <= 0 || daysInTerm <= 0 || interestEarned < -principal) return null;
  return 100 * (Math.pow(1 + interestEarned / principal, 365 / daysInTerm) - 1);
}

export function toEffectiveApyPct(
  ratePct: number,
  rateMode: RateInputMode,
  compounding: CompoundingFrequency
): number {
  const clamped = Math.min(HYSA_LIMITS.maxRatePct, Math.max(HYSA_LIMITS.minRatePct, ratePct));
  if (rateMode === "apy") return clamped;
  return aprToApy(clamped, COMPOUNDING_PERIODS[compounding]);
}

export function createDefaultHysaScenarioA(): HysaScenarioInput {
  return {
    currency: "USD",
    initialDeposit: 15000,
    recurringDeposit: 500,
    contributionFrequency: "monthly",
    contributionTiming: "end",
    annualContributionIncreasePct: 0,
    oneTimeEventMonth: 0,
    oneTimeEventAmount: 0,
    horizonYears: 5,
    solveMode: "balance",
    targetBalance: 100000,
    rateMode: "apy",
    compounding: "daily",
    myRatePct: HYSA_MARKET_EXAMPLES.bestHysaApyPct,
    competitorRatePct: HYSA_MARKET_EXAMPLES.competitorApyPct,
    nationalAvgRatePct: HYSA_MARKET_EXAMPLES.nationalAvgSavingsApyPct,
    rateShockPct: 0,
    rateSteps: [
      { enabled: false, afterMonth: 12, newRatePct: 3.6 },
      { enabled: false, afterMonth: 24, newRatePct: 3.1 },
      { enabled: false, afterMonth: 36, newRatePct: 2.8 },
    ],
    useTieredRates: false,
    tiers: [
      { minBalance: 0, ratePct: 3.75 },
      { minBalance: 25000, ratePct: 4.35 },
      { minBalance: 100000, ratePct: 4.6 },
    ],
    marginalTaxPct: HYSA_MARKET_EXAMPLES.exampleMarginalTaxPct,
    inflationPct: HYSA_MARKET_EXAMPLES.exampleInflationPct,
    monthlyFee: 0,
    insuranceLimit: DEPOSIT_INSURANCE_DEFAULTS.fdicUsdLimit,
  };
}

export function createDefaultHysaScenarioB(): HysaScenarioInput {
  const base = createDefaultHysaScenarioA();
  return {
    ...base,
    myRatePct: HYSA_MARKET_EXAMPLES.nationalAvgSavingsApyPct,
    rateSteps: [
      { enabled: false, afterMonth: 12, newRatePct: 3.6 },
      { enabled: false, afterMonth: 24, newRatePct: 3.1 },
      { enabled: false, afterMonth: 36, newRatePct: 2.8 },
    ],
  };
}

interface AccountTraceResult {
  finalNominal: number;
  finalAfterTax: number;
  finalReal: number;
  totalContributions: number;
  totalFees: number;
  totalInterestPreTax: number;
  totalTaxPaid: number;
  withdrawalShortfall: boolean;
  months: {
    month: number;
    appliedApyPct: number;
    deposit: number;
    feePaid: number;
    interestPreTax: number;
    taxPaid: number;
    balanceNominal: number;
    balanceAfterTax: number;
    balanceReal: number;
  }[];
  monthsToTarget: number | null;
}

function resolveAccountRatePct(
  baseRatePct: number,
  month: number,
  balance: number,
  input: HysaScenarioInput,
  allowVariableAndTiers: boolean
): number {
  let chosen = baseRatePct;
  if (allowVariableAndTiers) {
    if (input.useTieredRates) {
      const sorted = [...input.tiers].sort((a, b) => b.minBalance - a.minBalance);
      const match = sorted.find((t) => balance >= Math.max(0, t.minBalance));
      if (match) chosen = match.ratePct;
    }
    for (const step of input.rateSteps) {
      if (step.enabled && month > Math.max(0, step.afterMonth)) {
        chosen = step.newRatePct;
      }
    }
    chosen += input.rateShockPct;
  }
  const apy = toEffectiveApyPct(chosen, input.rateMode, input.compounding);
  return Math.min(HYSA_LIMITS.maxRatePct, Math.max(HYSA_LIMITS.minRatePct, apy));
}

function simulateAccount(
  baseRatePct: number,
  input: HysaScenarioInput,
  totalMonths: number,
  allowVariableAndTiers: boolean
): AccountTraceResult {
  const taxFrac = input.marginalTaxPct / 100;
  const inflAnnual = input.inflationPct / 100;
  const contribIncFrac = input.annualContributionIncreasePct / 100;
  const freq = input.contributionFrequency;
  const timing = input.contributionTiming;

  let balNom = input.initialDeposit;
  let balAfterTax = input.initialDeposit;
  let totalContrib = input.initialDeposit;
  let totalFees = 0;
  let totalIntPreTax = 0;
  let totalTax = 0;
  let withdrawalShortfall = false;
  let monthsToTarget: number | null =
    input.targetBalance > 0 && balAfterTax >= input.targetBalance ? 0 : null;

  const months: AccountTraceResult["months"] = [];

  for (let m = 1; m <= totalMonths; m++) {
    const yearIdx = Math.floor((m - 1) / 12);
    const escalatedDeposit = input.recurringDeposit * Math.pow(1 + contribIncFrac, yearIdx);

    const apyPct = resolveAccountRatePct(baseRatePct, m, balNom, input, allowVariableAndTiers);
    const apyDec = apyPct / 100;

    let monthDeposit = 0;
    let monthIntNom = 0;
    let monthIntAfterTax = 0;

    // One-time event at start of chosen month
    if (input.oneTimeEventMonth === m && input.oneTimeEventAmount !== 0) {
      if (input.oneTimeEventAmount > 0) {
        balNom += input.oneTimeEventAmount;
        balAfterTax += input.oneTimeEventAmount;
        totalContrib += input.oneTimeEventAmount;
        monthDeposit += input.oneTimeEventAmount;
      } else {
        const wd = Math.abs(input.oneTimeEventAmount);
        if (wd > balAfterTax) withdrawalShortfall = true;
        balNom = Math.max(0, balNom - wd);
        balAfterTax = Math.max(0, balAfterTax - wd);
        monthDeposit -= wd;
      }
    }

    if (freq === "monthly" || freq === "yearly") {
      const iMonth = Math.pow(1 + apyDec, 1 / 12) - 1;
      const isYearlyDepositMonth =
        freq === "yearly" && ((timing === "start" && (m - 1) % 12 === 0) || (timing === "end" && m % 12 === 0));
      const depThisMonth = freq === "monthly" ? escalatedDeposit : isYearlyDepositMonth ? escalatedDeposit : 0;

      if (timing === "start" && depThisMonth > 0) {
        balNom += depThisMonth;
        balAfterTax += depThisMonth;
        totalContrib += depThisMonth;
        monthDeposit += depThisMonth;
      }

      const intN = balNom * iMonth;
      const intATRaw = balAfterTax * iMonth;
      const taxThisMonth = intATRaw > 0 ? intATRaw * taxFrac : 0;
      const intATNet = intATRaw - taxThisMonth;

      balNom = Math.max(0, balNom + intN);
      balAfterTax = Math.max(0, balAfterTax + intATNet);
      monthIntNom += intN;
      monthIntAfterTax += intATNet;
      totalIntPreTax += intN;
      totalTax += taxThisMonth;

      if (timing === "end" && depThisMonth > 0) {
        balNom += depThisMonth;
        balAfterTax += depThisMonth;
        totalContrib += depThisMonth;
        monthDeposit += depThisMonth;
      }
    } else {
      // Weekly (52/yr) or Bi-weekly (26/yr) exact periodic simulation mapped evenly into months
      const periodsYr = CONTRIBUTION_PERIODS_PER_YEAR[freq];
      const subStepsInMonth = m === totalMonths
        ? Math.round((totalMonths / 12) * periodsYr) - Math.round(((m - 1) / 12) * periodsYr)
        : Math.round((m / 12) * periodsYr) - Math.round(((m - 1) / 12) * periodsYr);
      const count = Math.max(1, subStepsInMonth);
      // Use exact monthly total factor split equally over `count` steps so 12 months == 1 year exactly
      const iStep = Math.pow(1 + apyDec, 1 / (12 * count)) - 1;

      for (let s = 0; s < count; s++) {
        if (timing === "start" && escalatedDeposit > 0) {
          balNom += escalatedDeposit;
          balAfterTax += escalatedDeposit;
          totalContrib += escalatedDeposit;
          monthDeposit += escalatedDeposit;
        }
        const intN = balNom * iStep;
        const intATRaw = balAfterTax * iStep;
        const taxS = intATRaw > 0 ? intATRaw * taxFrac : 0;
        balNom = Math.max(0, balNom + intN);
        balAfterTax = Math.max(0, balAfterTax + (intATRaw - taxS));
        monthIntNom += intN;
        monthIntAfterTax += intATRaw - taxS;
        totalIntPreTax += intN;
        totalTax += taxS;

        if (timing === "end" && escalatedDeposit > 0) {
          balNom += escalatedDeposit;
          balAfterTax += escalatedDeposit;
          totalContrib += escalatedDeposit;
          monthDeposit += escalatedDeposit;
        }
      }
    }

    // Monthly maintenance fee
    const fee = Math.max(0, input.monthlyFee);
    if (fee > 0) {
      balNom = Math.max(0, balNom - fee);
      balAfterTax = Math.max(0, balAfterTax - fee);
      totalFees += fee;
    }

    const balReal = balAfterTax / Math.pow(1 + inflAnnual, m / 12);

    if (monthsToTarget === null && input.targetBalance > 0 && balAfterTax >= input.targetBalance) {
      monthsToTarget = m;
    }

    months.push({
      month: m,
      appliedApyPct: apyPct,
      deposit: monthDeposit,
      feePaid: fee,
      interestPreTax: monthIntNom,
      taxPaid: monthIntNom - monthIntAfterTax > 0 ? monthIntNom - monthIntAfterTax : 0,
      balanceNominal: balNom,
      balanceAfterTax: balAfterTax,
      balanceReal: balReal,
    });
  }

  return {
    finalNominal: balNom,
    finalAfterTax: balAfterTax,
    finalReal: months.length > 0 ? months[months.length - 1].balanceReal : balAfterTax,
    totalContributions: totalContrib,
    totalFees,
    totalInterestPreTax: totalIntPreTax,
    totalTaxPaid: totalTax,
    withdrawalShortfall,
    months,
    monthsToTarget,
  };
}

function estimateAnnualizedIrrPct(
  initial: number,
  monthlyDeposits: readonly number[],
  finalBalance: number
): number | null {
  const n = monthlyDeposits.length;
  if (n <= 0 || finalBalance <= 0) return null;
  const totalIn = initial + monthlyDeposits.reduce((a, b) => a + b, 0);
  if (totalIn <= 0) return null;

  // Bisection on monthly rate rm in [-0.04, 0.05]
  let low = -0.04;
  let high = 0.05;
  const npvAt = (rm: number) => {
    let bal = initial;
    for (let i = 0; i < n; i++) {
      bal = bal * (1 + rm) + monthlyDeposits[i];
    }
    return bal - finalBalance;
  };
  if (npvAt(low) > 0 || npvAt(high) < 0) return null;
  for (let iter = 0; iter < 50; iter++) {
    const mid = (low + high) / 2;
    if (npvAt(mid) < 0) low = mid;
    else high = mid;
  }
  const rm = (low + high) / 2;
  return (Math.pow(1 + rm, 12) - 1) * 100;
}

export function calculateHighYieldSavings(input: HysaScenarioInput): HysaCalculationResult {
  const errors: HysaValidationError[] = [];

  if (!Number.isFinite(input.initialDeposit) || input.initialDeposit < 0) {
    errors.push("invalidInitial");
  }
  if (!Number.isFinite(input.recurringDeposit) || input.recurringDeposit < 0) {
    errors.push("invalidDeposit");
  }
  for (const r of [input.myRatePct, input.competitorRatePct, input.nationalAvgRatePct]) {
    if (!Number.isFinite(r) || r < HYSA_LIMITS.minRatePct || r > HYSA_LIMITS.maxRatePct) {
      if (!errors.includes("invalidRate")) errors.push("invalidRate");
    }
  }
  if (
    !Number.isFinite(input.horizonYears) ||
    input.horizonYears < HYSA_LIMITS.minYears ||
    input.horizonYears > HYSA_LIMITS.maxYears
  ) {
    errors.push("invalidHorizon");
  }
  if (
    !Number.isFinite(input.marginalTaxPct) ||
    input.marginalTaxPct < HYSA_LIMITS.minTaxPct ||
    input.marginalTaxPct > HYSA_LIMITS.maxTaxPct
  ) {
    errors.push("invalidTax");
  }
  if (
    !Number.isFinite(input.inflationPct) ||
    input.inflationPct < HYSA_LIMITS.minInflationPct ||
    input.inflationPct > HYSA_LIMITS.maxInflationPct
  ) {
    errors.push("invalidInflation");
  }
  if (!Number.isFinite(input.monthlyFee) || input.monthlyFee < 0) {
    errors.push("invalidFee");
  }
  if (input.solveMode === "timeToTarget" && (!Number.isFinite(input.targetBalance) || input.targetBalance <= 0)) {
    errors.push("invalidTargetBalance");
  }
  if (!Number.isFinite(input.oneTimeEventMonth) || input.oneTimeEventMonth < 0) {
    errors.push("invalidOneTimeMonth");
  }

  if (errors.length > 0) {
    return {
      ok: false,
      errors,
      currency: input.currency,
      effectiveInitialApyPct: 0,
      effectiveInitialAprPct: 0,
      competitorEffectiveApyPct: 0,
      nationalAvgEffectiveApyPct: 0,
      finalBalanceNominal: 0,
      finalBalanceAfterTax: 0,
      finalBalanceReal: 0,
      totalContributions: 0,
      totalFeesPaid: 0,
      totalInterestPreTax: 0,
      totalTaxPaid: 0,
      totalInterestAfterTax: 0,
      effectiveRealizedYieldPct: null,
      competitorFinalAfterTax: 0,
      nationalAvgFinalAfterTax: 0,
      extraVsCompetitor: 0,
      extraVsNationalAvg: 0,
      ruleOf72Years: null,
      exactDoublingYears: null,
      closedFormMonthsToTarget: null,
      simulatedMonthsToTarget: null,
      insuredAmount: 0,
      uninsuredAmount: 0,
      exceedsInsuranceLimit: false,
      withdrawalShortfallWarning: false,
      milestones: [],
      monthlySchedule: [],
      yearlyBars: [],
    };
  }

  const effectiveInitialApyPct = resolveAccountRatePct(
    input.myRatePct,
    1,
    input.initialDeposit,
    input,
    true
  );
  const effectiveInitialAprPct = apyToApr(
    effectiveInitialApyPct,
    COMPOUNDING_PERIODS[input.compounding]
  );
  const competitorEffectiveApyPct = toEffectiveApyPct(
    input.competitorRatePct,
    input.rateMode,
    input.compounding
  );
  const nationalAvgEffectiveApyPct = toEffectiveApyPct(
    input.nationalAvgRatePct,
    input.rateMode,
    input.compounding
  );

  const horizonYearsInt = Math.round(input.horizonYears);
  const horizonMonths = horizonYearsInt * 12;

  const myTrace = simulateAccount(input.myRatePct, input, horizonMonths, true);
  const compTrace = simulateAccount(input.competitorRatePct, input, horizonMonths, false);
  const natTrace = simulateAccount(input.nationalAvgRatePct, input, horizonMonths, false);

  // Bounded simulation for time to target up to 100 years if not reached within horizon
  let simulatedMonthsToTarget: number | null = myTrace.monthsToTarget;
  if (simulatedMonthsToTarget === null && input.targetBalance > 0) {
    const capMonths = HYSA_LIMITS.maxSimulationYears * 12;
    if (capMonths > horizonMonths) {
      const longTrace = simulateAccount(input.myRatePct, input, capMonths, true);
      simulatedMonthsToTarget = longTrace.monthsToTarget;
    }
  }

  // Closed-form months to target when simple constant monthly setup
  let closedFormMonthsToTarget: number | null = null;
  const isSimpleMonthly =
    input.contributionFrequency === "monthly" &&
    input.contributionTiming === "end" &&
    input.annualContributionIncreasePct === 0 &&
    input.oneTimeEventMonth === 0 &&
    input.monthlyFee === 0 &&
    !input.useTieredRates &&
    !input.rateSteps.some((s) => s.enabled);

  if (isSimpleMonthly && input.targetBalance > 0) {
    if (input.initialDeposit >= input.targetBalance) {
      closedFormMonthsToTarget = 0;
    } else {
      const netAnnualApy = (effectiveInitialApyPct / 100) * (1 - input.marginalTaxPct / 100);
      const i = Math.pow(1 + netAnnualApy, 1 / 12) - 1;
      const pv = input.initialDeposit;
      const pmt = input.recurringDeposit;
      const tgt = input.targetBalance;
      if (Math.abs(i) < 1e-10) {
        closedFormMonthsToTarget = pmt > 0 ? (tgt - pv) / pmt : null;
      } else {
        const denom = pv * i + pmt;
        const numer = tgt * i + pmt;
        if (denom > 0 && numer > denom) {
          closedFormMonthsToTarget = Math.log(numer / denom) / Math.log(1 + i);
        }
      }
    }
  }

  const ruleOf72Years = effectiveInitialApyPct > 0 ? 72 / effectiveInitialApyPct : null;
  const exactDoublingYears =
    effectiveInitialApyPct > 0
      ? Math.log(2) / Math.log(1 + effectiveInitialApyPct / 100)
      : null;

  const monthlySchedule: HysaMonthlyPoint[] = myTrace.months.map((pt, idx) => {
    const cPt = compTrace.months[idx];
    const nPt = natTrace.months[idx];
    return {
      month: pt.month,
      year: Math.ceil(pt.month / 12),
      appliedApyPct: pt.appliedApyPct,
      deposit: pt.deposit,
      feePaid: pt.feePaid,
      interestPreTax: pt.interestPreTax,
      taxPaid: pt.taxPaid,
      balanceNominal: pt.balanceNominal,
      balanceAfterTax: pt.balanceAfterTax,
      balanceReal: pt.balanceReal,
      competitorBalance: cPt ? cPt.balanceAfterTax : pt.balanceAfterTax,
      nationalAvgBalance: nPt ? nPt.balanceAfterTax : pt.balanceAfterTax,
      totalContributions:
        input.initialDeposit +
        myTrace.months.slice(0, idx + 1).reduce((s, r) => s + r.deposit, 0),
    };
  });

  const yearlyBars: HysaYearlyBarPoint[] = [];
  for (let y = 1; y <= horizonYearsInt; y++) {
    const slice = myTrace.months.slice((y - 1) * 12, y * 12);
    const annualDeposits = slice.reduce((s, r) => s + Math.max(0, r.deposit), 0);
    const annualIntAT = slice.reduce((s, r) => s + Math.max(0, r.interestPreTax - r.taxPaid), 0);
    const endBal = slice.length > 0 ? slice[slice.length - 1].balanceAfterTax : 0;
    yearlyBars.push({
      year: y,
      annualDeposits,
      annualInterestAfterTax: annualIntAT,
      endingBalance: endBal,
    });
  }

  // Milestones 1 / 2 / 5 / 10 years
  const milestoneYears = [1, 2, 5, 10];
  const milestones: HysaMilestoneRow[] = milestoneYears.map((yr) => {
    const mIdx = yr * 12 - 1;
    if (mIdx < myTrace.months.length) {
      return {
        years: yr,
        nominalBalance: myTrace.months[mIdx].balanceNominal,
        afterTaxBalance: myTrace.months[mIdx].balanceAfterTax,
        realBalance: myTrace.months[mIdx].balanceReal,
        nationalAvgBalance: natTrace.months[mIdx]?.balanceAfterTax ?? 0,
      };
    }
    const extraTrace = simulateAccount(input.myRatePct, input, yr * 12, true);
    const extraNat = simulateAccount(input.nationalAvgRatePct, input, yr * 12, false);
    const last = extraTrace.months[extraTrace.months.length - 1];
    const lastNat = extraNat.months[extraNat.months.length - 1];
    return {
      years: yr,
      nominalBalance: last?.balanceNominal ?? 0,
      afterTaxBalance: last?.balanceAfterTax ?? 0,
      realBalance: last?.balanceReal ?? 0,
      nationalAvgBalance: lastNat?.balanceAfterTax ?? 0,
    };
  });

  const effectiveRealizedYieldPct = estimateAnnualizedIrrPct(
    input.initialDeposit,
    myTrace.months.map((m) => m.deposit),
    myTrace.finalAfterTax
  );

  const safeInsLimit = Math.max(0, input.insuranceLimit);
  const insuredAmount = Math.min(myTrace.finalAfterTax, safeInsLimit);
  const uninsuredAmount = Math.max(0, myTrace.finalAfterTax - safeInsLimit);

  return {
    ok: true,
    errors: [],
    currency: input.currency,
    effectiveInitialApyPct,
    effectiveInitialAprPct,
    competitorEffectiveApyPct,
    nationalAvgEffectiveApyPct,
    finalBalanceNominal: myTrace.finalNominal,
    finalBalanceAfterTax: myTrace.finalAfterTax,
    finalBalanceReal: myTrace.finalReal,
    totalContributions: myTrace.totalContributions,
    totalFeesPaid: myTrace.totalFees,
    totalInterestPreTax: myTrace.totalInterestPreTax,
    totalTaxPaid: myTrace.totalTaxPaid,
    totalInterestAfterTax: myTrace.totalInterestPreTax - myTrace.totalTaxPaid,
    effectiveRealizedYieldPct,
    competitorFinalAfterTax: compTrace.finalAfterTax,
    nationalAvgFinalAfterTax: natTrace.finalAfterTax,
    extraVsCompetitor: myTrace.finalAfterTax - compTrace.finalAfterTax,
    extraVsNationalAvg: myTrace.finalAfterTax - natTrace.finalAfterTax,
    ruleOf72Years,
    exactDoublingYears,
    closedFormMonthsToTarget,
    simulatedMonthsToTarget,
    insuredAmount,
    uninsuredAmount,
    exceedsInsuranceLimit: uninsuredAmount > 0,
    withdrawalShortfallWarning: myTrace.withdrawalShortfall,
    milestones,
    monthlySchedule,
    yearlyBars,
  };
}
