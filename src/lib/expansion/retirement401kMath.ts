import {
  RETIREMENT_IRS_LIMITS,
  round2,
  type ContributionMode,
  type ContributionTiming,
  type IncomeGoalMode,
  type MatchTier,
  type PlanYear,
  type WithdrawalStrategy,
} from "@/lib/expansion/retirement401kConfig";

export interface Retirement401kInput {
  currency: string;
  planYear: PlanYear;
  currentAge: number;
  retirementAge: number;
  lifeExpectancy: number;
  currentBalance: number;
  annualSalary: number;
  salaryGrowthPct: number;
  contributionMode: ContributionMode;
  contributionValue: number; // % of salary OR fixed $/yr OR fixed $/pay period
  payPeriodsPerYear: number;
  rothSharePct: number; // 0..100
  annualEscalationPct: number; // e.g., 1% per year
  escalationCapPct: number; // e.g., 15% of salary
  matchTiers: MatchTier[];
  profitSharingPct: number;
  vestingYearsToFull: number;
  currentYearsOfService: number;
  includeIraAddon: boolean;
  iraContribution: number;
  requireRothCatchUp: boolean;
  rothCatchUpWageThreshold: number;
  indexLimits: boolean;
  limitIndexationPct: number;
  expectedReturnPct: number;
  expenseRatioPct: number;
  inflationPct: number;
  currentTaxRatePct: number;
  retirementTaxRatePct: number;
  timing: ContributionTiming;
  incomeGoalMode: IncomeGoalMode;
  incomeGoalValue: number; // % of final salary OR fixed today's dollars
  socialSecurityTodayDollars: number;
  socialSecurityClaimAge: number;
  retirementReturnPct: number;
  withdrawalStrategy: WithdrawalStrategy;
  withdrawalRatePct: number; // default 4%
}

export interface YearLimitsAtT {
  electiveDeferral: number;
  standardCatchUp: number;
  superCatchUp: number;
  applicableCatchUp: number;
  totalEmployeeMax: number;
  section415c: number;
  isSuperCatchUp: boolean;
  isStandardCatchUp: boolean;
}

export interface AccumulationYearRow {
  yearIndex: number;
  calendarYear: number;
  age: number;
  salary: number;
  requestedEmployee: number;
  employeeRegular: number;
  employeeCatchUp: number;
  employeeTotal: number;
  cappedLoss: number;
  isCapped: boolean;
  catchUpForcedRoth: boolean;
  employerMatch: number;
  employerProfitSharing: number;
  employerTotal: number;
  employerCappedBy415c: boolean;
  iraAdded: number;
  growth: number;
  endingNominalBalance: number;
  endingRealBalance: number;
  vestedPct: number;
  electiveLimit: number;
  catchUpLimit: number;
  section415cLimit: number;
}

export interface DrawdownYearRow {
  yearIndex: number;
  calendarYear: number;
  age: number;
  startingNominal: number;
  withdrawalNominal: number;
  withdrawalReal: number;
  socialSecurityNominal: number;
  growth: number;
  endingNominal: number;
  endingReal: number;
}

export interface Retirement401kResult {
  isValid: boolean;
  errors: string[];
  yearsToRetirement: number;
  yearsInRetirement: number;
  netPreReturnPct: number;
  netRetReturnPct: number;
  realPreReturnPct: number;
  realRetReturnPct: number;
  projectedNominalBalance: number;
  projectedRealBalance: number;
  balanceWithoutFees: number;
  feeDragNominal: number;
  feeDragReal: number;
  totalEmployeeContributions: number;
  totalEmployerContributions: number;
  totalIraContributions: number;
  totalGrowth: number;
  totalCappedLoss: number;
  cappedYearsCount: number;
  totalMatchLeftOnTable: number;
  firstYearLimits: YearLimitsAtT;
  firstYearMatchComputed: number;
  firstYearMaxPossibleMatch: number;
  firstYearMatchLeftOnTable: number;
  traditionalAfterTaxAtRetirement: number;
  rothEquivalentAtRetirement: number;
  requiredNestEggTodayDollars: number;
  fundedRatioPct: number;
  surplusOrShortfallTodayDollars: number;
  extraMonthlySavingsNeeded: number;
  annualIncomeNeedTodayDollars: number;
  sustainableAnnualWithdrawalReal: number;
  sustainableMonthlyWithdrawalReal: number;
  sustainableAnnualWithdrawalNominal: number;
  depletionAge: number | null;
  accumulationRows: AccumulationYearRow[];
  drawdownRows: DrawdownYearRow[];
}

export function roundToNearest500(value: number): number {
  return Math.round(value / 500) * 500;
}

export function getLimitsForYearAndAge(
  planYear: PlanYear,
  yearsElapsed: number,
  age: number,
  indexLimits: boolean,
  limitIndexationPct: number
): YearLimitsAtT {
  const base = RETIREMENT_IRS_LIMITS[planYear];
  const factor = indexLimits ? Math.pow(1 + Math.max(0, limitIndexationPct) / 100, Math.max(0, yearsElapsed)) : 1;
  const electiveDeferral = indexLimits ? roundToNearest500(base.electiveDeferral * factor) : base.electiveDeferral;
  const standardCatchUp = indexLimits ? roundToNearest500(base.standardCatchUp * factor) : base.standardCatchUp;
  const superCatchUp = indexLimits ? roundToNearest500(base.superCatchUp * factor) : base.superCatchUp;
  const section415c = indexLimits ? Math.round((base.section415c * factor) / 1000) * 1000 : base.section415c;

  const isSuperCatchUp = age >= 60 && age <= 63;
  const isStandardCatchUp = age >= 50 && !isSuperCatchUp;
  const applicableCatchUp = isSuperCatchUp ? superCatchUp : isStandardCatchUp ? standardCatchUp : 0;

  return {
    electiveDeferral,
    standardCatchUp,
    superCatchUp,
    applicableCatchUp,
    totalEmployeeMax: electiveDeferral + applicableCatchUp,
    section415c,
    isSuperCatchUp,
    isStandardCatchUp,
  };
}

/**
 * Pure employer match calculation from ordered match tiers.
 * Example: 100% of first 3% + 50% of next 2% on $100,000 salary with 5% contributed = $4,000.
 */
export function computeEmployerMatch(
  salary: number,
  employeeTotal: number,
  tiers: readonly MatchTier[]
): { actualMatch: number; maxPossibleMatch: number } {
  const safeSalary = Math.max(0, salary);
  let remainingEmployee = Math.max(0, employeeTotal);
  let actualMatch = 0;
  let maxPossibleMatch = 0;

  for (const tier of tiers) {
    const sliceDollars = safeSalary * (Math.max(0, tier.salarySlicePct) / 100);
    const rate = Math.max(0, tier.matchRatePct) / 100;
    maxPossibleMatch += sliceDollars * rate;
    const eligible = Math.min(remainingEmployee, sliceDollars);
    actualMatch += eligible * rate;
    remainingEmployee = Math.max(0, remainingEmployee - sliceDollars);
  }

  return {
    actualMatch: round2(actualMatch),
    maxPossibleMatch: round2(maxPossibleMatch),
  };
}

/**
 * Closed-form future value check for constant annual contributions and timing.
 * Used to verify the year-by-year projection loop matches within 0.01.
 */
export function computeClosedFormAnnuityFv(
  principal: number,
  annualContribution: number,
  annualRate: number,
  years: number,
  timing: ContributionTiming
): number {
  const n = Math.max(0, Math.round(years));
  if (n === 0) return round2(principal);
  const timingFactor = timing === "start" ? 1 + annualRate : timing === "mid" ? 1 + annualRate / 2 : 1;
  if (Math.abs(annualRate) < 1e-12) {
    return round2(principal + annualContribution * n);
  }
  const growth = Math.pow(1 + annualRate, n);
  return round2(principal * growth + annualContribution * ((growth - 1) / annualRate) * timingFactor);
}

/**
 * Pure, unit-testable year-by-year 401(k) & retirement drawdown engine.
 * Timing factor: end-of-year (0), mid-year (0.5), start-of-year (1).
 * Real return (Fisher): (1 + nominal) / (1 + inflation) - 1.
 */
export function calculateRetirement401k(input: Retirement401kInput): Retirement401kResult {
  const errors: string[] = [];
  const curAge = Math.round(input.currentAge);
  const retAge = Math.round(input.retirementAge);
  const lifeExp = Math.round(input.lifeExpectancy);

  if (!Number.isFinite(curAge) || curAge < 18 || curAge > 85) errors.push("invalidAge");
  if (!Number.isFinite(retAge) || retAge <= curAge || retAge > 90) errors.push("invalidRetirementAge");
  if (!Number.isFinite(lifeExp) || lifeExp <= retAge || lifeExp - curAge > 80) errors.push("invalidLifeExpectancy");
  if (!Number.isFinite(input.annualSalary) || input.annualSalary < 0) errors.push("invalidSalary");
  if (!Number.isFinite(input.currentBalance) || input.currentBalance < 0) errors.push("invalidBalance");
  if (!Number.isFinite(input.expectedReturnPct) || input.expectedReturnPct < -20 || input.expectedReturnPct > 30) {
    errors.push("invalidReturn");
  }
  if (!Number.isFinite(input.withdrawalRatePct) || input.withdrawalRatePct <= 0 || input.withdrawalRatePct > 15) {
    errors.push("invalidWithdrawalRate");
  }

  const baseLimits = RETIREMENT_IRS_LIMITS[input.planYear];
  const zeroLimits: YearLimitsAtT = {
    electiveDeferral: baseLimits.electiveDeferral,
    standardCatchUp: baseLimits.standardCatchUp,
    superCatchUp: baseLimits.superCatchUp,
    applicableCatchUp: 0,
    totalEmployeeMax: baseLimits.electiveDeferral,
    section415c: baseLimits.section415c,
    isSuperCatchUp: false,
    isStandardCatchUp: false,
  };

  if (errors.length > 0) {
    return {
      isValid: false,
      errors,
      yearsToRetirement: 0,
      yearsInRetirement: 0,
      netPreReturnPct: 0,
      netRetReturnPct: 0,
      realPreReturnPct: 0,
      realRetReturnPct: 0,
      projectedNominalBalance: 0,
      projectedRealBalance: 0,
      balanceWithoutFees: 0,
      feeDragNominal: 0,
      feeDragReal: 0,
      totalEmployeeContributions: 0,
      totalEmployerContributions: 0,
      totalIraContributions: 0,
      totalGrowth: 0,
      totalCappedLoss: 0,
      cappedYearsCount: 0,
      totalMatchLeftOnTable: 0,
      firstYearLimits: zeroLimits,
      firstYearMatchComputed: 0,
      firstYearMaxPossibleMatch: 0,
      firstYearMatchLeftOnTable: 0,
      traditionalAfterTaxAtRetirement: 0,
      rothEquivalentAtRetirement: 0,
      requiredNestEggTodayDollars: 0,
      fundedRatioPct: 0,
      surplusOrShortfallTodayDollars: 0,
      extraMonthlySavingsNeeded: 0,
      annualIncomeNeedTodayDollars: 0,
      sustainableAnnualWithdrawalReal: 0,
      sustainableMonthlyWithdrawalReal: 0,
      sustainableAnnualWithdrawalNominal: 0,
      depletionAge: null,
      accumulationRows: [],
      drawdownRows: [],
    };
  }

  const yearsToRetirement = retAge - curAge;
  const yearsInRetirement = lifeExp - retAge;

  const grossPreR = input.expectedReturnPct / 100;
  const feeR = Math.max(0, input.expenseRatioPct) / 100;
  const netPreR = grossPreR - feeR;
  const netRetR = input.retirementReturnPct / 100 - feeR;
  const inflR = Math.max(0, input.inflationPct) / 100;
  const realPreR = (1 + netPreR) / (1 + inflR) - 1;
  const realRetR = (1 + netRetR) / (1 + inflR) - 1;

  const timingWeight = input.timing === "start" ? 1 : input.timing === "mid" ? 0.5 : 0;

  let balance = Math.max(0, input.currentBalance);
  let balanceNoFee = balance;
  let salary = Math.max(0, input.annualSalary);

  let totalEmployee = 0;
  let totalEmployer = 0;
  let totalIra = 0;
  let totalGrowth = 0;
  let totalCappedLoss = 0;
  let cappedYearsCount = 0;
  let totalMatchLeftOnTable = 0;

  // For Traditional vs Roth comparison (equal after-tax upfront outlay)
  let tradBalance = balance;
  let rothEqBalance = balance * (1 - Math.max(0, Math.min(55, input.currentTaxRatePct)) / 100);
  const curTax = Math.max(0, Math.min(55, input.currentTaxRatePct)) / 100;
  const retTax = Math.max(0, Math.min(55, input.retirementTaxRatePct)) / 100;

  const accumulationRows: AccumulationYearRow[] = [];
  let firstYearLimits = getLimitsForYearAndAge(input.planYear, 0, curAge, input.indexLimits, input.limitIndexationPct);
  let firstYearMatchComputed = 0;
  let firstYearMaxPossibleMatch = 0;
  let firstYearMatchLeftOnTable = 0;

  for (let t = 0; t < yearsToRetirement; t++) {
    const age = curAge + t;
    const calendarYear = input.planYear + t;
    const limits = getLimitsForYearAndAge(input.planYear, t, age, input.indexLimits, input.limitIndexationPct);
    if (t === 0) firstYearLimits = limits;

    let requestedEmployee = 0;
    if (input.contributionMode === "percent") {
      const escalatedPct = Math.min(
        Math.max(input.contributionValue, input.escalationCapPct),
        Math.max(0, input.contributionValue) + t * Math.max(0, input.annualEscalationPct)
      );
      requestedEmployee = salary * (escalatedPct / 100);
    } else if (input.contributionMode === "annualFixed") {
      requestedEmployee = Math.max(0, input.contributionValue);
    } else {
      requestedEmployee = Math.max(0, input.contributionValue) * Math.max(1, Math.round(input.payPeriodsPerYear));
    }

    const employeeTotal = Math.min(requestedEmployee, limits.totalEmployeeMax);
    const employeeRegular = Math.min(employeeTotal, limits.electiveDeferral);
    const employeeCatchUp = Math.max(0, employeeTotal - employeeRegular);
    const cappedLoss = Math.max(0, requestedEmployee - employeeTotal);
    const isCapped = cappedLoss > 0.01;
    if (isCapped) {
      totalCappedLoss += cappedLoss;
      cappedYearsCount++;
    }

    const catchUpForcedRoth =
      employeeCatchUp > 0 && (input.requireRothCatchUp || salary > Math.max(0, input.rothCatchUpWageThreshold));

    const matchRes = computeEmployerMatch(salary, employeeTotal, input.matchTiers);
    const profitSharingRaw = salary * (Math.max(0, input.profitSharingPct) / 100);
    let employerMatch = matchRes.actualMatch;
    let employerProfitSharing = profitSharingRaw;

    // Enforce IRC §415(c) total annual additions cap (employee regular + employer, excluding catch-ups)
    const maxEmployerAllowed = Math.max(0, limits.section415c - employeeRegular);
    const employerCappedBy415c = employerMatch + employerProfitSharing > maxEmployerAllowed;
    if (employerCappedBy415c) {
      const excess = employerMatch + employerProfitSharing - maxEmployerAllowed;
      const psCut = Math.min(employerProfitSharing, excess);
      employerProfitSharing -= psCut;
      employerMatch = Math.max(0, employerMatch - (excess - psCut));
    }
    const employerTotal = employerMatch + employerProfitSharing;

    const matchLeft = Math.max(0, matchRes.maxPossibleMatch - employerMatch);
    totalMatchLeftOnTable += matchLeft;
    if (t === 0) {
      firstYearMatchComputed = employerMatch;
      firstYearMaxPossibleMatch = matchRes.maxPossibleMatch;
      firstYearMatchLeftOnTable = matchLeft;
    }

    const iraLimitThisYear = input.indexLimits
      ? roundToNearest500(baseLimits.iraLimit * Math.pow(1 + Math.max(0, input.limitIndexationPct) / 100, t))
      : baseLimits.iraLimit;
    const iraAdded = input.includeIraAddon ? Math.min(Math.max(0, input.iraContribution), iraLimitThisYear) : 0;

    const totalContrib = employeeTotal + employerTotal + iraAdded;
    const growth = balance * netPreR + totalContrib * timingWeight * netPreR;
    const endingNominal = balance + totalContrib + growth;
    const endingReal = endingNominal / Math.pow(1 + inflR, t + 1);

    const growthNoFee = balanceNoFee * grossPreR + totalContrib * timingWeight * grossPreR;
    balanceNoFee = balanceNoFee + totalContrib + growthNoFee;

    // Traditional vs Roth parallel (employee contribution only, equal after-tax cost)
    const tradGrowth = tradBalance * netPreR + employeeTotal * timingWeight * netPreR;
    tradBalance = tradBalance + employeeTotal + tradGrowth;
    const rothOutlay = employeeTotal * (1 - curTax);
    const rothGrowth = rothEqBalance * netPreR + rothOutlay * timingWeight * netPreR;
    rothEqBalance = rothEqBalance + rothOutlay + rothGrowth;

    const yrsService = Math.max(0, input.currentYearsOfService) + t + 1;
    const vestedPct =
      input.vestingYearsToFull <= 0 ? 100 : Math.min(100, round2((yrsService / input.vestingYearsToFull) * 100));

    accumulationRows.push({
      yearIndex: t + 1,
      calendarYear,
      age,
      salary: round2(salary),
      requestedEmployee: round2(requestedEmployee),
      employeeRegular: round2(employeeRegular),
      employeeCatchUp: round2(employeeCatchUp),
      employeeTotal: round2(employeeTotal),
      cappedLoss: round2(cappedLoss),
      isCapped,
      catchUpForcedRoth,
      employerMatch: round2(employerMatch),
      employerProfitSharing: round2(employerProfitSharing),
      employerTotal: round2(employerTotal),
      employerCappedBy415c,
      iraAdded: round2(iraAdded),
      growth: round2(growth),
      endingNominalBalance: round2(endingNominal),
      endingRealBalance: round2(endingReal),
      vestedPct,
      electiveLimit: limits.electiveDeferral,
      catchUpLimit: limits.applicableCatchUp,
      section415cLimit: limits.section415c,
    });

    balance = endingNominal;
    totalEmployee += employeeTotal;
    totalEmployer += employerTotal;
    totalIra += iraAdded;
    totalGrowth += growth;
    salary *= 1 + input.salaryGrowthPct / 100;
  }

  const projectedNominalBalance = round2(balance);
  const projectedRealBalance = round2(balance / Math.pow(1 + inflR, yearsToRetirement));
  const balanceWithoutFees = round2(balanceNoFee);
  const feeDragNominal = round2(Math.max(0, balanceNoFee - balance));
  const feeDragReal = round2(feeDragNominal / Math.pow(1 + inflR, yearsToRetirement));

  // Final salary in today's dollars for income goal calculation
  const finalSalaryNominal = accumulationRows[accumulationRows.length - 1]?.salary ?? input.annualSalary;
  const finalSalaryReal = finalSalaryNominal / Math.pow(1 + inflR, yearsToRetirement);
  const annualIncomeNeedTodayDollars =
    input.incomeGoalMode === "pctOfSalary"
      ? round2(finalSalaryReal * (Math.max(0, input.incomeGoalValue) / 100))
      : round2(Math.max(0, input.incomeGoalValue));

  const netNeedFromPortfolioTodayDollars = Math.max(0, annualIncomeNeedTodayDollars - Math.max(0, input.socialSecurityTodayDollars));
  const wr = Math.max(0.001, input.withdrawalRatePct / 100);
  const requiredNestEggTodayDollars = round2(netNeedFromPortfolioTodayDollars / wr);
  const fundedRatioPct =
    requiredNestEggTodayDollars > 0 ? round2((projectedRealBalance / requiredNestEggTodayDollars) * 100) : 100;
  const surplusOrShortfallTodayDollars = round2(projectedRealBalance - requiredNestEggTodayDollars);

  // Additional monthly savings needed (in today's dollars) to close shortfall
  let extraMonthlySavingsNeeded = 0;
  if (surplusOrShortfallTodayDollars < 0) {
    const gap = Math.abs(surplusOrShortfallTodayDollars);
    const months = yearsToRetirement * 12;
    const rMo = Math.pow(1 + Math.max(-0.5, realPreR), 1 / 12) - 1;
    if (Math.abs(rMo) < 1e-12) extraMonthlySavingsNeeded = round2(gap / months);
    else extraMonthlySavingsNeeded = round2((gap * rMo) / (Math.pow(1 + rMo, months) - 1));
  }

  // Maximum sustainable annual withdrawal (real today's dollars) depleting at life expectancy
  let sustainableAnnualWithdrawalReal = 0;
  if (yearsInRetirement > 0) {
    if (Math.abs(realRetR) < 1e-12) {
      sustainableAnnualWithdrawalReal = round2(projectedRealBalance / yearsInRetirement);
    } else {
      sustainableAnnualWithdrawalReal = round2(
        (projectedRealBalance * realRetR) / (1 - Math.pow(1 + realRetR, -yearsInRetirement))
      );
    }
  }
  const sustainableMonthlyWithdrawalReal = round2(sustainableAnnualWithdrawalReal / 12);
  const sustainableAnnualWithdrawalNominal = round2(
    sustainableAnnualWithdrawalReal * Math.pow(1 + inflR, yearsToRetirement)
  );

  // Retirement drawdown simulation
  const drawdownRows: DrawdownYearRow[] = [];
  let drawBal = projectedNominalBalance;
  let depletionAge: number | null = null;
  const fixedPctAnnualReal =
    input.withdrawalStrategy === "fixedPct"
      ? projectedRealBalance * wr
      : sustainableAnnualWithdrawalReal;

  for (let d = 0; d < yearsInRetirement; d++) {
    const age = retAge + d;
    const calendarYear = input.planYear + yearsToRetirement + d;
    const totalElapsed = yearsToRetirement + d + 1;
    const inflFactorStart = Math.pow(1 + inflR, yearsToRetirement + d);
    const ssNominal = age >= input.socialSecurityClaimAge ? Math.max(0, input.socialSecurityTodayDollars) * inflFactorStart : 0;
    const targetPortfolioDrawNominal =
      input.withdrawalStrategy === "fixedPct"
        ? Math.max(0, fixedPctAnnualReal * inflFactorStart)
        : Math.max(0, sustainableAnnualWithdrawalReal * inflFactorStart);

    const actualDraw = Math.min(drawBal, targetPortfolioDrawNominal);
    const remainingAfterDraw = Math.max(0, drawBal - actualDraw);
    const growth = remainingAfterDraw * netRetR;
    const endingNominal = remainingAfterDraw + growth;
    const endingReal = endingNominal / Math.pow(1 + inflR, totalElapsed);

    if (endingNominal <= 0.01 && depletionAge === null) {
      depletionAge = age;
    }

    drawdownRows.push({
      yearIndex: d + 1,
      calendarYear,
      age,
      startingNominal: round2(drawBal),
      withdrawalNominal: round2(actualDraw),
      withdrawalReal: round2(actualDraw / Math.pow(1 + inflR, totalElapsed)),
      socialSecurityNominal: round2(ssNominal),
      growth: round2(growth),
      endingNominal: round2(endingNominal),
      endingReal: round2(endingReal),
    });

    drawBal = endingNominal;
  }

  return {
    isValid: true,
    errors,
    yearsToRetirement,
    yearsInRetirement,
    netPreReturnPct: round2(netPreR * 100),
    netRetReturnPct: round2(netRetR * 100),
    realPreReturnPct: round2(realPreR * 100),
    realRetReturnPct: round2(realRetR * 100),
    projectedNominalBalance,
    projectedRealBalance,
    balanceWithoutFees,
    feeDragNominal,
    feeDragReal,
    totalEmployeeContributions: round2(totalEmployee),
    totalEmployerContributions: round2(totalEmployer),
    totalIraContributions: round2(totalIra),
    totalGrowth: round2(totalGrowth),
    totalCappedLoss: round2(totalCappedLoss),
    cappedYearsCount,
    totalMatchLeftOnTable: round2(totalMatchLeftOnTable),
    firstYearLimits,
    firstYearMatchComputed,
    firstYearMaxPossibleMatch,
    firstYearMatchLeftOnTable,
    traditionalAfterTaxAtRetirement: round2(tradBalance * (1 - retTax)),
    rothEquivalentAtRetirement: round2(rothEqBalance),
    requiredNestEggTodayDollars,
    fundedRatioPct,
    surplusOrShortfallTodayDollars,
    extraMonthlySavingsNeeded,
    annualIncomeNeedTodayDollars,
    sustainableAnnualWithdrawalReal,
    sustainableMonthlyWithdrawalReal,
    sustainableAnnualWithdrawalNominal,
    depletionAge,
    accumulationRows,
    drawdownRows,
  };
}

export function createDefaultRetirementScenarioA(): Retirement401kInput {
  return {
    currency: "USD",
    planYear: 2027,
    currentAge: 35,
    retirementAge: 65,
    lifeExpectancy: 90,
    currentBalance: 75000,
    annualSalary: 100000,
    salaryGrowthPct: 2.5,
    contributionMode: "percent",
    contributionValue: 6,
    payPeriodsPerYear: 26,
    rothSharePct: 0,
    annualEscalationPct: 0,
    escalationCapPct: 15,
    matchTiers: [
      { matchRatePct: 100, salarySlicePct: 3 },
      { matchRatePct: 50, salarySlicePct: 2 },
    ],
    profitSharingPct: 0,
    vestingYearsToFull: 3,
    currentYearsOfService: 3,
    includeIraAddon: false,
    iraContribution: 0,
    requireRothCatchUp: false,
    rothCatchUpWageThreshold: RETIREMENT_IRS_LIMITS[2027].rothCatchUpWageThreshold,
    indexLimits: true,
    limitIndexationPct: 2.5,
    expectedReturnPct: 7.5,
    expenseRatioPct: 0.1,
    inflationPct: 2.5,
    currentTaxRatePct: 22,
    retirementTaxRatePct: 18,
    timing: "mid",
    incomeGoalMode: "pctOfSalary",
    incomeGoalValue: 75,
    socialSecurityTodayDollars: 24000,
    socialSecurityClaimAge: 67,
    retirementReturnPct: 5.5,
    withdrawalStrategy: "fixedPct",
    withdrawalRatePct: 4,
  };
}

export function createDefaultRetirementScenarioB(): Retirement401kInput {
  return {
    ...createDefaultRetirementScenarioA(),
    contributionValue: 10,
  };
}
