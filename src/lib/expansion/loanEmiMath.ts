import {
  DTI_THRESHOLDS,
  round2,
  type LoanFeeMode,
  type LoanTypePresetId,
  type PrepayStrategyId,
  type TenureUnit,
} from "@/lib/expansion/loanEmiConfig";

export interface LoanEmiInput {
  preset: LoanTypePresetId;
  currency: string;
  principal: number;
  annualRatePct: number;
  tenureUnit: TenureUnit;
  tenureYears: number;
  tenureMonths: number;
  startDate: string; // YYYY-MM-DD
  processingFeeMode: LoanFeeMode;
  processingFeeValue: number; // % or currency
  otherUpfrontFees: number;
  financeInsurance: boolean;
  insurancePremium: number;
  extraMonthly: number;
  lumpSumAmount: number;
  lumpSumMonth: number;
  annualStepUpPct: number;
  strategy: PrepayStrategyId;
  enableRateReset: boolean;
  rateResetMonth: number;
  rateResetPct: number;
  monthlyIncome: number;
  otherMonthlyDebts: number;
  affordMaxEmi: number;
}

export interface LoanScheduleRow {
  month: number;
  date: string; // YYYY-MM
  openingBalance: number;
  emi: number;
  extraPaid: number;
  interest: number;
  principalPaid: number;
  closingBalance: number;
  ratePct: number;
}

export interface LoanYearlySummary {
  year: number;
  principalPaid: number;
  interestPaid: number;
  closingBalance: number;
}

export interface StrategyOutcome {
  months: number;
  payoffDate: string;
  totalInterest: number;
  totalPaid: number;
  finalEmi: number;
  interestSaved: number;
  monthsSaved: number;
}

export interface LoanEmiResult {
  isValid: boolean;
  errors: string[];
  financedPrincipal: number;
  totalUpfrontFees: number;
  netProceeds: number;
  tenureTotalMonths: number;
  emi: number;
  totalInterest: number;
  totalPayment: number;
  effectiveCostPct: number;
  earPct: number;
  aprNominalPct: number | null;
  aprEffectivePct: number | null;
  aprConverged: boolean;
  payoffDate: string;
  firstMonthSplit: { interest: number; principal: number };
  lastMonthSplit: { interest: number; principal: number };
  flatRate: {
    totalInterest: number;
    flatEmi: number;
    equivalentReducingPct: number | null;
  };
  baseSchedule: LoanScheduleRow[];
  prepaySchedule: LoanScheduleRow[];
  yearlySummary: LoanYearlySummary[];
  shortenOutcome: StrategyOutcome;
  reduceOutcome: StrategyOutcome;
  activeOutcome: StrategyOutcome;
  dtiPct: number | null;
  dtiStatus: "none" | "healthy" | "caution" | "high";
  maxBorrowable: number;
  monthsToRepayAtMaxEmi: number | null;
}

export function addMonthsIso(startDate: string, offsetMonths: number): string {
  const parts = startDate.split("-").map(Number);
  const y = Number.isFinite(parts[0]) && parts[0] > 1900 ? parts[0] : 2027;
  const m = Number.isFinite(parts[1]) && parts[1] >= 1 && parts[1] <= 12 ? parts[1] - 1 : 0;
  const d = new Date(Date.UTC(y, m + offsetMonths, 1));
  const yy = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
  return `${yy}-${mm}`;
}

/** Standard reducing-balance monthly EMI; handles 0% explicitly. */
export function computeMonthlyEmi(principal: number, annualRatePct: number, months: number): number {
  const n = Math.max(1, Math.round(months));
  if (principal <= 0) return 0;
  const r = annualRatePct / 12 / 100;
  if (Math.abs(r) < 1e-12) return principal / n;
  const factor = Math.pow(1 + r, n);
  return (principal * r * factor) / (factor - 1);
}

/** Solve monthly rate for PV = sum(payment / (1+r)^t) using bisection. */
function solveMonthlyRateForPv(pv: number, payment: number, months: number): number | null {
  if (pv <= 0 || payment <= 0 || months < 1) return null;
  if (payment * months <= pv) return 0;
  let lo = 0;
  let hi = 0.5; // up to 600% APR nominal
  const pvOf = (r: number) => {
    if (r < 1e-12) return payment * months;
    return payment * ((1 - Math.pow(1 + r, -months)) / r);
  };
  if (pvOf(hi) > pv) return null;
  for (let iter = 0; iter < 80; iter++) {
    const mid = (lo + hi) / 2;
    const val = pvOf(mid);
    if (Math.abs(val - pv) < 1e-6) return mid;
    if (val > pv) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/** Inverse formula: max borrowable principal for a given EMI, rate, and term. */
export function computeMaxBorrowable(maxEmi: number, annualRatePct: number, months: number): number {
  const n = Math.max(1, Math.round(months));
  if (maxEmi <= 0) return 0;
  const r = annualRatePct / 12 / 100;
  if (Math.abs(r) < 1e-12) return round2(maxEmi * n);
  return round2(maxEmi * ((Math.pow(1 + r, n) - 1) / (r * Math.pow(1 + r, n))));
}

/** Solve months required to repay principal at a given EMI and rate. */
export function computeMonthsToRepay(principal: number, annualRatePct: number, emi: number): number | null {
  if (principal <= 0 || emi <= 0) return null;
  const r = annualRatePct / 12 / 100;
  if (Math.abs(r) < 1e-12) return Math.ceil(principal / emi);
  if (emi <= principal * r) return null;
  const n = -Math.log(1 - (principal * r) / emi) / Math.log(1 + r);
  return Number.isFinite(n) && n > 0 && n <= 1200 ? Math.ceil(n) : null;
}

interface SimOptions {
  principal: number;
  annualRatePct: number;
  months: number;
  startDate: string;
  extraMonthly: number;
  lumpSumAmount: number;
  lumpSumMonth: number;
  annualStepUpPct: number;
  strategy: PrepayStrategyId;
  enableRateReset: boolean;
  rateResetMonth: number;
  rateResetPct: number;
}

function runAmortization(opts: SimOptions): LoanScheduleRow[] {
  const rows: LoanScheduleRow[] = [];
  const maxMonths = Math.min(480, Math.max(1, opts.months));
  let balance = opts.principal;
  let currentRatePct = Math.max(0, opts.annualRatePct);
  let scheduledEmi = round2(computeMonthlyEmi(balance, currentRatePct, maxMonths));
  const stepUpMult = 1 + Math.max(0, opts.annualStepUpPct) / 100;

  for (let m = 1; m <= 480 && balance > 0.004; m++) {
    if (opts.enableRateReset && opts.rateResetMonth === m && m > 1) {
      currentRatePct = Math.max(0, opts.rateResetPct);
      const remaining = Math.max(1, maxMonths - m + 1);
      scheduledEmi = round2(computeMonthlyEmi(balance, currentRatePct, remaining));
    }

    if (m > 1 && (m - 1) % 12 === 0 && opts.annualStepUpPct > 0) {
      scheduledEmi = round2(scheduledEmi * stepUpMult);
    }

    const r = currentRatePct / 12 / 100;
    const opening = balance;
    const interest = round2(opening * r);

    const lump = opts.lumpSumAmount > 0 && opts.lumpSumMonth === m ? opts.lumpSumAmount : 0;
    const extra = Math.max(0, opts.extraMonthly) + lump;

    const isLastScheduled = m === maxMonths && extra <= 0 && !opts.enableRateReset && opts.annualStepUpPct <= 0;
    let principalPart = round2(scheduledEmi - interest);
    let emiPaid = scheduledEmi;

    if (isLastScheduled || principalPart >= opening) {
      principalPart = round2(opening);
      emiPaid = round2(principalPart + interest);
      const closing = 0;
      rows.push({
        month: m,
        date: addMonthsIso(opts.startDate, m - 1),
        openingBalance: round2(opening),
        emi: emiPaid,
        extraPaid: 0,
        interest,
        principalPaid: principalPart,
        closingBalance: closing,
        ratePct: currentRatePct,
      });
      balance = 0;
      break;
    }

    let appliedExtra = round2(Math.min(extra, Math.max(0, opening - principalPart)));
    let totalPrincipalThisMonth = round2(principalPart + appliedExtra);
    let closing = round2(Math.max(0, opening - totalPrincipalThisMonth));

    // Guard tiny rounding dust
    if (closing < 0.01) {
      totalPrincipalThisMonth = round2(opening);
      appliedExtra = round2(Math.max(0, totalPrincipalThisMonth - principalPart));
      closing = 0;
    }

    rows.push({
      month: m,
      date: addMonthsIso(opts.startDate, m - 1),
      openingBalance: round2(opening),
      emi: emiPaid,
      extraPaid: appliedExtra,
      interest,
      principalPaid: totalPrincipalThisMonth,
      closingBalance: closing,
      ratePct: currentRatePct,
    });

    balance = closing;

    // For reduceEmi strategy: recast EMI after a lump sum to keep original tenure
    if (opts.strategy === "reduceEmi" && lump > 0 && balance > 0 && m < maxMonths) {
      scheduledEmi = round2(computeMonthlyEmi(balance, currentRatePct, maxMonths - m));
    }
  }

  return rows;
}

/**
 * Pure, unit-testable Loan EMI & Effective APR workbench calculation.
 * Documented formulas:
 * - Reducing balance: EMI = P * r * (1+r)^n / ((1+r)^n - 1); if r=0, EMI = P / n
 * - EAR = (1 + r)^12 - 1
 * - Flat rate comparison solves equivalent reducing rate numerically via bisection
 * - APR with fees solves monthly IRR equating netProceeds with PV(EMI stream)
 */
export function calculateLoanEmi(input: LoanEmiInput): LoanEmiResult {
  const errors: string[] = [];
  const rawPrincipal = Number.isFinite(input.principal) ? input.principal : 0;
  const rawRate = Number.isFinite(input.annualRatePct) ? input.annualRatePct : 0;
  const rawMonths =
    input.tenureUnit === "years"
      ? Math.round((Number.isFinite(input.tenureYears) ? input.tenureYears : 0) * 12)
      : Math.round(Number.isFinite(input.tenureMonths) ? input.tenureMonths : 0);

  if (rawPrincipal <= 0) errors.push("invalidPrincipal");
  if (rawRate < 0 || rawRate > 60) errors.push("invalidRate");
  if (rawMonths < 1 || rawMonths > 480) errors.push("invalidTenure");

  const insuranceAdd = input.financeInsurance ? Math.max(0, Number.isFinite(input.insurancePremium) ? input.insurancePremium : 0) : 0;
  const financedPrincipal = round2(Math.max(0, rawPrincipal) + insuranceAdd);

  const procFee =
    input.processingFeeMode === "percent"
      ? round2(Math.max(0, rawPrincipal) * (Math.max(0, Number.isFinite(input.processingFeeValue) ? input.processingFeeValue : 0) / 100))
      : round2(Math.max(0, Number.isFinite(input.processingFeeValue) ? input.processingFeeValue : 0));
  const otherFees = round2(Math.max(0, Number.isFinite(input.otherUpfrontFees) ? input.otherUpfrontFees : 0));
  const totalUpfrontFees = round2(procFee + otherFees);
  const netProceeds = round2(Math.max(0, rawPrincipal - totalUpfrontFees));

  if (rawPrincipal > 0 && netProceeds <= 0) errors.push("feesExceedLoan");

  if (errors.length > 0) {
    return {
      isValid: false,
      errors,
      financedPrincipal,
      totalUpfrontFees,
      netProceeds,
      tenureTotalMonths: Math.max(0, rawMonths),
      emi: 0,
      totalInterest: 0,
      totalPayment: 0,
      effectiveCostPct: 0,
      earPct: 0,
      aprNominalPct: null,
      aprEffectivePct: null,
      aprConverged: false,
      payoffDate: input.startDate.slice(0, 7),
      firstMonthSplit: { interest: 0, principal: 0 },
      lastMonthSplit: { interest: 0, principal: 0 },
      flatRate: { totalInterest: 0, flatEmi: 0, equivalentReducingPct: null },
      baseSchedule: [],
      prepaySchedule: [],
      yearlySummary: [],
      shortenOutcome: { months: 0, payoffDate: "", totalInterest: 0, totalPaid: 0, finalEmi: 0, interestSaved: 0, monthsSaved: 0 },
      reduceOutcome: { months: 0, payoffDate: "", totalInterest: 0, totalPaid: 0, finalEmi: 0, interestSaved: 0, monthsSaved: 0 },
      activeOutcome: { months: 0, payoffDate: "", totalInterest: 0, totalPaid: 0, finalEmi: 0, interestSaved: 0, monthsSaved: 0 },
      dtiPct: null,
      dtiStatus: "none",
      maxBorrowable: 0,
      monthsToRepayAtMaxEmi: null,
    };
  }

  const baseSchedule = runAmortization({
    principal: financedPrincipal,
    annualRatePct: rawRate,
    months: rawMonths,
    startDate: input.startDate,
    extraMonthly: 0,
    lumpSumAmount: 0,
    lumpSumMonth: 0,
    annualStepUpPct: 0,
    strategy: "shortenTenure",
    enableRateReset: false,
    rateResetMonth: 0,
    rateResetPct: rawRate,
  });

  const shortenSchedule = runAmortization({
    principal: financedPrincipal,
    annualRatePct: rawRate,
    months: rawMonths,
    startDate: input.startDate,
    extraMonthly: Math.max(0, Number.isFinite(input.extraMonthly) ? input.extraMonthly : 0),
    lumpSumAmount: Math.max(0, Number.isFinite(input.lumpSumAmount) ? input.lumpSumAmount : 0),
    lumpSumMonth: Math.max(1, Math.round(Number.isFinite(input.lumpSumMonth) ? input.lumpSumMonth : 12)),
    annualStepUpPct: Math.max(0, Math.min(30, Number.isFinite(input.annualStepUpPct) ? input.annualStepUpPct : 0)),
    strategy: "shortenTenure",
    enableRateReset: input.enableRateReset,
    rateResetMonth: Math.max(2, Math.round(Number.isFinite(input.rateResetMonth) ? input.rateResetMonth : 13)),
    rateResetPct: Math.max(0, Math.min(60, Number.isFinite(input.rateResetPct) ? input.rateResetPct : rawRate)),
  });

  const reduceSchedule = runAmortization({
    principal: financedPrincipal,
    annualRatePct: rawRate,
    months: rawMonths,
    startDate: input.startDate,
    extraMonthly: Math.max(0, Number.isFinite(input.extraMonthly) ? input.extraMonthly : 0),
    lumpSumAmount: Math.max(0, Number.isFinite(input.lumpSumAmount) ? input.lumpSumAmount : 0),
    lumpSumMonth: Math.max(1, Math.round(Number.isFinite(input.lumpSumMonth) ? input.lumpSumMonth : 12)),
    annualStepUpPct: Math.max(0, Math.min(30, Number.isFinite(input.annualStepUpPct) ? input.annualStepUpPct : 0)),
    strategy: "reduceEmi",
    enableRateReset: input.enableRateReset,
    rateResetMonth: Math.max(2, Math.round(Number.isFinite(input.rateResetMonth) ? input.rateResetMonth : 13)),
    rateResetPct: Math.max(0, Math.min(60, Number.isFinite(input.rateResetPct) ? input.rateResetPct : rawRate)),
  });

  const summarize = (sched: LoanScheduleRow[], baseInt: number, baseMo: number): StrategyOutcome => {
    const tInt = round2(sched.reduce((acc, row) => acc + row.interest, 0));
    const tPaid = round2(sched.reduce((acc, row) => acc + row.interest + row.principalPaid, 0));
    return {
      months: sched.length,
      payoffDate: sched[sched.length - 1]?.date ?? input.startDate.slice(0, 7),
      totalInterest: tInt,
      totalPaid: tPaid,
      finalEmi: sched[sched.length - 1]?.emi ?? 0,
      interestSaved: round2(baseInt - tInt),
      monthsSaved: Math.max(0, baseMo - sched.length),
    };
  };

  const baseTotalInterest = round2(baseSchedule.reduce((a, r) => a + r.interest, 0));
  const baseTotalPayment = round2(baseSchedule.reduce((a, r) => a + r.interest + r.principalPaid, 0));
  const emi = round2(computeMonthlyEmi(financedPrincipal, rawRate, rawMonths));

  const shortenOutcome = summarize(shortenSchedule, baseTotalInterest, baseSchedule.length);
  const reduceOutcome = summarize(reduceSchedule, baseTotalInterest, baseSchedule.length);
  const activeSchedule = input.strategy === "shortenTenure" ? shortenSchedule : reduceSchedule;
  const activeOutcome = input.strategy === "shortenTenure" ? shortenOutcome : reduceOutcome;

  // Yearly summary from active schedule
  const yearMap = new Map<number, { p: number; i: number; closing: number }>();
  for (const row of activeSchedule) {
    const yr = Math.ceil(row.month / 12);
    const cur = yearMap.get(yr) ?? { p: 0, i: 0, closing: 0 };
    cur.p += row.principalPaid;
    cur.i += row.interest;
    cur.closing = row.closingBalance;
    yearMap.set(yr, cur);
  }
  const yearlySummary: LoanYearlySummary[] = [...yearMap.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([year, v]) => ({
      year,
      principalPaid: round2(v.p),
      interestPaid: round2(v.i),
      closingBalance: round2(v.closing),
    }));

  // Flat-rate comparison
  const years = rawMonths / 12;
  const flatInterest = round2(financedPrincipal * (rawRate / 100) * years);
  const flatEmi = round2((financedPrincipal + flatInterest) / rawMonths);
  const eqMonthly = solveMonthlyRateForPv(financedPrincipal, flatEmi, rawMonths);
  const equivalentReducingPct = eqMonthly !== null ? round2(eqMonthly * 12 * 100) : null;

  // EAR & true APR with fees
  const rMonth = rawRate / 12 / 100;
  const earPct = round2((Math.pow(1 + rMonth, 12) - 1) * 100);
  const aprMonthly = solveMonthlyRateForPv(netProceeds, emi, rawMonths);
  const aprNominalPct = aprMonthly !== null ? round2(aprMonthly * 12 * 100) : null;
  const aprEffectivePct = aprMonthly !== null ? round2((Math.pow(1 + aprMonthly, 12) - 1) * 100) : null;

  // DTI helper
  const safeIncome = Math.max(0, Number.isFinite(input.monthlyIncome) ? input.monthlyIncome : 0);
  const safeDebts = Math.max(0, Number.isFinite(input.otherMonthlyDebts) ? input.otherMonthlyDebts : 0);
  const dtiPct = safeIncome > 0 ? round2(((safeDebts + emi) / safeIncome) * 100) : null;
  let dtiStatus: LoanEmiResult["dtiStatus"] = "none";
  if (dtiPct !== null) {
    if (dtiPct <= DTI_THRESHOLDS.healthyMax) dtiStatus = "healthy";
    else if (dtiPct <= DTI_THRESHOLDS.cautionMax) dtiStatus = "caution";
    else dtiStatus = "high";
  }

  return {
    isValid: true,
    errors,
    financedPrincipal,
    totalUpfrontFees,
    netProceeds,
    tenureTotalMonths: rawMonths,
    emi,
    totalInterest: baseTotalInterest,
    totalPayment: baseTotalPayment,
    effectiveCostPct: financedPrincipal > 0 ? round2((baseTotalInterest / financedPrincipal) * 100) : 0,
    earPct,
    aprNominalPct,
    aprEffectivePct,
    aprConverged: aprMonthly !== null,
    payoffDate: baseSchedule[baseSchedule.length - 1]?.date ?? input.startDate.slice(0, 7),
    firstMonthSplit: {
      interest: baseSchedule[0]?.interest ?? 0,
      principal: baseSchedule[0]?.principalPaid ?? 0,
    },
    lastMonthSplit: {
      interest: baseSchedule[baseSchedule.length - 1]?.interest ?? 0,
      principal: baseSchedule[baseSchedule.length - 1]?.principalPaid ?? 0,
    },
    flatRate: {
      totalInterest: flatInterest,
      flatEmi,
      equivalentReducingPct,
    },
    baseSchedule,
    prepaySchedule: activeSchedule,
    yearlySummary,
    shortenOutcome,
    reduceOutcome,
    activeOutcome,
    dtiPct,
    dtiStatus,
    maxBorrowable: computeMaxBorrowable(Math.max(0, input.affordMaxEmi), rawRate, rawMonths),
    monthsToRepayAtMaxEmi: computeMonthsToRepay(financedPrincipal, rawRate, Math.max(0, input.affordMaxEmi)),
  };
}

export function createDefaultLoanScenarioA(): LoanEmiInput {
  return {
    preset: "personal",
    currency: "USD",
    principal: 15000,
    annualRatePct: 9.5,
    tenureUnit: "months",
    tenureYears: 3,
    tenureMonths: 36,
    startDate: "2027-01-01",
    processingFeeMode: "percent",
    processingFeeValue: 2,
    otherUpfrontFees: 0,
    financeInsurance: false,
    insurancePremium: 0,
    extraMonthly: 0,
    lumpSumAmount: 0,
    lumpSumMonth: 12,
    annualStepUpPct: 0,
    strategy: "shortenTenure",
    enableRateReset: false,
    rateResetMonth: 13,
    rateResetPct: 11,
    monthlyIncome: 5000,
    otherMonthlyDebts: 400,
    affordMaxEmi: 600,
  };
}

export function createDefaultLoanScenarioB(): LoanEmiInput {
  return {
    ...createDefaultLoanScenarioA(),
    extraMonthly: 100,
    annualRatePct: 9.5,
    processingFeeValue: 1,
  };
}
