/**
 * Pure TypeScript Credit Card Payoff, Snowball/Avalanche Multi-Debt & Balance Transfer engine.
 * All month-by-month simulations run in integer cents (Math.round(amount * 100))
 * and cap at 1,200 months (100 years) to prevent infinite loops or floating-point drift.
 */

export const MAX_PAYOFF_MONTHS = 1200;

export type InterestCompoundingMode = "monthly" | "dailyAdb";
export type MinPaymentFormula = "pctOrFloor" | "pctPlusInterestOrFloor";
export type MultiDebtStrategy = "avalanche" | "snowball" | "custom";

export interface SingleCardPayoffInput {
  balance: number;
  aprPct: number;
  monthlyPayment: number;
  extraMonthly?: number;
  lumpSumAmount?: number;
  lumpSumMonth?: number;
  minPct?: number;
  minFloor?: number;
  minFormula?: MinPaymentFormula;
  compoundingMode?: InterestCompoundingMode;
}

export interface MonthlySchedulePoint {
  month: number;
  startingBalance: number;
  interestCharged: number;
  principalPaid: number;
  paymentMade: number;
  endingBalance: number;
  cumulativeInterest: number;
}

export interface SingleCardPayoffResult {
  valid: boolean;
  neverPaysOff: boolean;
  cappedAtMaxMonths: boolean;
  firstMonthInterest: number;
  minPaymentToCoverInterest: number;
  months: number;
  totalInterest: number;
  totalPrincipalPaid: number;
  totalPaid: number;
  schedule: MonthlySchedulePoint[];
}

export interface MinimumPaymentComparisonResult {
  minimumOnly: SingleCardPayoffResult;
  planned: SingleCardPayoffResult;
  monthsSaved: number;
  interestSaved: number;
  initialMinPayment: number;
}

export interface BalanceTransferInput {
  balance: number;
  currentAprPct: number;
  monthlyPayment: number;
  transferFeePct: number;
  promoMonths: number;
  promoAprPct: number;
  postPromoAprPct: number;
  compoundingMode?: InterestCompoundingMode;
}

export interface BalanceTransferResult {
  stayCurrent: SingleCardPayoffResult;
  transferSim: SingleCardPayoffResult;
  transferFeeAmount: number;
  startingTransferredBalance: number;
  paidOffDuringPromo: boolean;
  netInterestAndFeeSavings: number;
  monthsDifference: number;
  recommendation: "transfer" | "stay" | "neutral";
}

export interface MultiDebtItemInput {
  id: string;
  name: string;
  balance: number;
  aprPct: number;
  minPayment: number;
  enabled?: boolean;
}

export interface MultiDebtItemSummary {
  id: string;
  name: string;
  startingBalance: number;
  aprPct: number;
  minPayment: number;
  priorityOrder: number;
  payoffMonth: number;
  totalInterest: number;
  totalPaid: number;
  neverPaysOff: boolean;
}

export interface MultiDebtStrategyResult {
  strategy: MultiDebtStrategy;
  valid: boolean;
  neverPaysOff: boolean;
  cappedAtMaxMonths: boolean;
  totalStartingBalance: number;
  totalMinPayments: number;
  totalMonthlyBudget: number;
  totalMonths: number;
  totalInterest: number;
  totalPaid: number;
  debtSummaries: MultiDebtItemSummary[];
  timelineBalances: Array<{
    month: number;
    totalRemaining: number;
    cumulativeInterest: number;
  }>;
}

export interface MultiDebtComparisonResult {
  avalanche: MultiDebtStrategyResult;
  snowball: MultiDebtStrategyResult;
  custom: MultiDebtStrategyResult;
  minimumOnly: MultiDebtStrategyResult;
  avalancheVsSnowballSavings: number;
  avalancheVsMinimumSavings: number;
  snowballVsMinimumSavings: number;
}

function toCents(amount: number): number {
  if (!Number.isFinite(amount) || amount <= 0) return 0;
  return Math.round(amount * 100);
}

function fromCents(cents: number): number {
  return Math.round(cents) / 100;
}

function computeMonthInterestCents(
  balanceCents: number,
  aprPct: number,
  mode: InterestCompoundingMode
): number {
  if (balanceCents <= 0 || aprPct <= 0) return 0;
  const apr = aprPct / 100;
  const effectiveMonthlyRate =
    mode === "dailyAdb"
      ? Math.pow(1 + apr / 365, 365 / 12) - 1
      : apr / 12;
  return Math.round(balanceCents * effectiveMonthlyRate);
}

/**
 * Analytical closed-form formula for fixed-payment constant-APR payoff:
 * N = -ln(1 - (r * B) / P) / ln(1 + r)
 * Useful for verification and target-payment calculation.
 */
export function closedFormPayoffMonths(
  balance: number,
  aprPct: number,
  monthlyPayment: number
): number {
  if (balance <= 0) return 0;
  if (monthlyPayment <= 0) return Infinity;
  const r = Math.max(0, aprPct) / 100 / 12;
  if (r === 0) return balance / monthlyPayment;
  const ratio = (r * balance) / monthlyPayment;
  if (ratio >= 1) return Infinity;
  return -Math.log(1 - ratio) / Math.log(1 + r);
}

/**
 * Exact fixed monthly payment required to pay off a balance in `targetMonths`.
 */
export function calculatePaymentForTargetMonths(
  balance: number,
  aprPct: number,
  targetMonths: number
): number {
  const safeBal = Math.max(0, Number.isFinite(balance) ? balance : 0);
  if (safeBal <= 0) return 0;
  const n = Math.max(1, Math.round(Number.isFinite(targetMonths) ? targetMonths : 12));
  const r = Math.max(0, Number.isFinite(aprPct) ? aprPct : 0) / 100 / 12;
  if (r === 0) return fromCents(Math.ceil((safeBal * 100) / n));
  const factor = Math.pow(1 + r, n);
  const pmt = (safeBal * r * factor) / (factor - 1);
  return fromCents(Math.ceil(pmt * 100));
}

export function simulateSingleCardFixedPayoff(
  input: SingleCardPayoffInput
): SingleCardPayoffResult {
  const startCents = toCents(input.balance);
  const aprPct = Math.max(0, Math.min(99, Number.isFinite(input.aprPct) ? input.aprPct : 0));
  const mode: InterestCompoundingMode = input.compoundingMode ?? "monthly";
  const basePayCents = toCents(input.monthlyPayment);
  const extraCents = toCents(input.extraMonthly ?? 0);
  const totalScheduledCents = basePayCents + extraCents;
  const lumpCents = toCents(input.lumpSumAmount ?? 0);
  const lumpMonth = Math.max(1, Math.round(input.lumpSumMonth ?? 1));

  if (startCents === 0) {
    return {
      valid: true,
      neverPaysOff: false,
      cappedAtMaxMonths: false,
      firstMonthInterest: 0,
      minPaymentToCoverInterest: 0,
      months: 0,
      totalInterest: 0,
      totalPrincipalPaid: 0,
      totalPaid: 0,
      schedule: [],
    };
  }

  const firstIntCents = computeMonthInterestCents(startCents, aprPct, mode);
  const minCoverCents = firstIntCents + 100; // at least $1 above month-1 interest

  if (totalScheduledCents === 0 || (aprPct > 0 && totalScheduledCents <= firstIntCents && lumpCents < startCents)) {
    return {
      valid: true,
      neverPaysOff: true,
      cappedAtMaxMonths: false,
      firstMonthInterest: fromCents(firstIntCents),
      minPaymentToCoverInterest: fromCents(minCoverCents),
      months: Infinity,
      totalInterest: Infinity,
      totalPrincipalPaid: fromCents(startCents),
      totalPaid: Infinity,
      schedule: [],
    };
  }

  let balCents = startCents;
  let cumIntCents = 0;
  let cumPaidCents = 0;
  let month = 0;
  const schedule: MonthlySchedulePoint[] = [];

  while (balCents > 0 && month < MAX_PAYOFF_MONTHS) {
    month += 1;
    const startBal = balCents;
    const intCents = computeMonthInterestCents(balCents, aprPct, mode);
    const desiredPay = totalScheduledCents + (lumpCents > 0 && month === lumpMonth ? lumpCents : 0);
    const dueCents = balCents + intCents;
    const payCents = Math.min(dueCents, desiredPay);
    const nextBal = Math.max(0, dueCents - payCents);
    const principalPaidCents = Math.max(0, startBal - nextBal);

    cumIntCents += intCents;
    cumPaidCents += payCents;
    balCents = nextBal;

    schedule.push({
      month,
      startingBalance: fromCents(startBal),
      interestCharged: fromCents(intCents),
      principalPaid: fromCents(principalPaidCents),
      paymentMade: fromCents(payCents),
      endingBalance: fromCents(balCents),
      cumulativeInterest: fromCents(cumIntCents),
    });

    if (month === 1 && balCents >= startBal && !(lumpCents > 0 && lumpMonth > 1)) {
      return {
        valid: true,
        neverPaysOff: true,
        cappedAtMaxMonths: false,
        firstMonthInterest: fromCents(firstIntCents),
        minPaymentToCoverInterest: fromCents(minCoverCents),
        months: Infinity,
        totalInterest: Infinity,
        totalPrincipalPaid: fromCents(startCents),
        totalPaid: Infinity,
        schedule,
      };
    }
  }

  const cappedAtMaxMonths = balCents > 0;
  return {
    valid: true,
    neverPaysOff: cappedAtMaxMonths,
    cappedAtMaxMonths,
    firstMonthInterest: fromCents(firstIntCents),
    minPaymentToCoverInterest: fromCents(minCoverCents),
    months: cappedAtMaxMonths ? Infinity : month,
    totalInterest: cappedAtMaxMonths ? Infinity : fromCents(cumIntCents),
    totalPrincipalPaid: fromCents(startCents - balCents),
    totalPaid: cappedAtMaxMonths ? Infinity : fromCents(cumPaidCents),
    schedule,
  };
}

export function simulateMinimumOnlyPayoff(params: {
  balance: number;
  aprPct: number;
  minPct: number;
  minFloor: number;
  minFormula?: MinPaymentFormula;
  compoundingMode?: InterestCompoundingMode;
}): SingleCardPayoffResult {
  const startCents = toCents(params.balance);
  const aprPct = Math.max(0, Math.min(99, Number.isFinite(params.aprPct) ? params.aprPct : 0));
  const minPct = Math.max(0.5, Math.min(20, Number.isFinite(params.minPct) ? params.minPct : 2));
  const floorCents = Math.max(100, toCents(params.minFloor || 25));
  const formula: MinPaymentFormula = params.minFormula ?? "pctOrFloor";
  const mode: InterestCompoundingMode = params.compoundingMode ?? "monthly";

  if (startCents === 0) {
    return {
      valid: true,
      neverPaysOff: false,
      cappedAtMaxMonths: false,
      firstMonthInterest: 0,
      minPaymentToCoverInterest: 0,
      months: 0,
      totalInterest: 0,
      totalPrincipalPaid: 0,
      totalPaid: 0,
      schedule: [],
    };
  }

  const firstIntCents = computeMonthInterestCents(startCents, aprPct, mode);
  let balCents = startCents;
  let cumIntCents = 0;
  let cumPaidCents = 0;
  let month = 0;
  const schedule: MonthlySchedulePoint[] = [];

  while (balCents > 0 && month < MAX_PAYOFF_MONTHS) {
    month += 1;
    const startBal = balCents;
    const intCents = computeMonthInterestCents(balCents, aprPct, mode);
    const pctPortion = Math.round((balCents * minPct) / 100);
    const rulePayment =
      formula === "pctPlusInterestOrFloor"
        ? Math.max(floorCents, pctPortion + intCents)
        : Math.max(floorCents, pctPortion);

    const dueCents = balCents + intCents;
    const payCents = Math.min(dueCents, rulePayment);

    if (payCents <= intCents && balCents > floorCents) {
      return {
        valid: true,
        neverPaysOff: true,
        cappedAtMaxMonths: false,
        firstMonthInterest: fromCents(firstIntCents),
        minPaymentToCoverInterest: fromCents(firstIntCents + 100),
        months: Infinity,
        totalInterest: Infinity,
        totalPrincipalPaid: fromCents(startCents - balCents),
        totalPaid: Infinity,
        schedule,
      };
    }

    const nextBal = Math.max(0, dueCents - payCents);
    const principalPaidCents = Math.max(0, startBal - nextBal);
    cumIntCents += intCents;
    cumPaidCents += payCents;
    balCents = nextBal;

    schedule.push({
      month,
      startingBalance: fromCents(startBal),
      interestCharged: fromCents(intCents),
      principalPaid: fromCents(principalPaidCents),
      paymentMade: fromCents(payCents),
      endingBalance: fromCents(balCents),
      cumulativeInterest: fromCents(cumIntCents),
    });
  }

  const capped = balCents > 0;
  return {
    valid: true,
    neverPaysOff: capped,
    cappedAtMaxMonths: capped,
    firstMonthInterest: fromCents(firstIntCents),
    minPaymentToCoverInterest: fromCents(firstIntCents + 100),
    months: capped ? Infinity : month,
    totalInterest: capped ? Infinity : fromCents(cumIntCents),
    totalPrincipalPaid: fromCents(startCents - balCents),
    totalPaid: capped ? Infinity : fromCents(cumPaidCents),
    schedule,
  };
}

export function comparePlannedVsMinimum(
  input: SingleCardPayoffInput
): MinimumPaymentComparisonResult {
  const minPct = input.minPct ?? 2;
  const minFloor = input.minFloor ?? 25;
  const planned = simulateSingleCardFixedPayoff(input);
  const minimumOnly = simulateMinimumOnlyPayoff({
    balance: input.balance,
    aprPct: input.aprPct,
    minPct,
    minFloor,
    minFormula: input.minFormula,
    compoundingMode: input.compoundingMode,
  });

  const initialMinPayment = fromCents(
    Math.max(
      toCents(minFloor),
      input.minFormula === "pctPlusInterestOrFloor"
        ? Math.round((toCents(input.balance) * minPct) / 100) + toCents(planned.firstMonthInterest)
        : Math.round((toCents(input.balance) * minPct) / 100)
    )
  );

  const monthsSaved =
    Number.isFinite(minimumOnly.months) && Number.isFinite(planned.months)
      ? Math.max(0, minimumOnly.months - planned.months)
      : Number.isFinite(planned.months) && !Number.isFinite(minimumOnly.months)
        ? Infinity
        : 0;

  const interestSaved =
    Number.isFinite(minimumOnly.totalInterest) && Number.isFinite(planned.totalInterest)
      ? fromCents(toCents(Math.max(0, minimumOnly.totalInterest - planned.totalInterest)))
      : Number.isFinite(planned.totalInterest) && !Number.isFinite(minimumOnly.totalInterest)
        ? Infinity
        : 0;

  return {
    minimumOnly,
    planned,
    monthsSaved,
    interestSaved,
    initialMinPayment,
  };
}

export function simulateBalanceTransfer(
  input: BalanceTransferInput
): BalanceTransferResult {
  const balance = Math.max(0, input.balance);
  const feePct = Math.max(0, Math.min(20, input.transferFeePct));
  const promoMonths = Math.max(0, Math.min(48, Math.round(input.promoMonths)));
  const promoAprPct = Math.max(0, Math.min(40, input.promoAprPct));
  const postPromoAprPct = Math.max(0, Math.min(60, input.postPromoAprPct));
  const mode: InterestCompoundingMode = input.compoundingMode ?? "monthly";

  const stayCurrent = simulateSingleCardFixedPayoff({
    balance,
    aprPct: input.currentAprPct,
    monthlyPayment: input.monthlyPayment,
    compoundingMode: mode,
  });

  const startBalCents = toCents(balance);
  const feeCents = Math.round((startBalCents * feePct) / 100);
  const transferredStartCents = startBalCents + feeCents;
  const payCents = toCents(input.monthlyPayment);

  if (transferredStartCents === 0) {
    const empty: SingleCardPayoffResult = {
      valid: true,
      neverPaysOff: false,
      cappedAtMaxMonths: false,
      firstMonthInterest: 0,
      minPaymentToCoverInterest: 0,
      months: 0,
      totalInterest: 0,
      totalPrincipalPaid: 0,
      totalPaid: 0,
      schedule: [],
    };
    return {
      stayCurrent,
      transferSim: empty,
      transferFeeAmount: 0,
      startingTransferredBalance: 0,
      paidOffDuringPromo: true,
      netInterestAndFeeSavings: 0,
      monthsDifference: 0,
      recommendation: "neutral",
    };
  }

  let balCents = transferredStartCents;
  let cumIntCents = 0;
  let cumPaidCents = 0;
  let month = 0;
  const schedule: MonthlySchedulePoint[] = [];

  while (balCents > 0 && month < MAX_PAYOFF_MONTHS) {
    month += 1;
    const startBal = balCents;
    const activeApr = month <= promoMonths ? promoAprPct : postPromoAprPct;
    const intCents = computeMonthInterestCents(balCents, activeApr, mode);
    if (month > promoMonths && payCents <= intCents) {
      return {
        stayCurrent,
        transferSim: {
          valid: true,
          neverPaysOff: true,
          cappedAtMaxMonths: false,
          firstMonthInterest: fromCents(computeMonthInterestCents(transferredStartCents, promoAprPct, mode)),
          minPaymentToCoverInterest: fromCents(intCents + 100),
          months: Infinity,
          totalInterest: Infinity,
          totalPrincipalPaid: fromCents(transferredStartCents - balCents),
          totalPaid: Infinity,
          schedule,
        },
        transferFeeAmount: fromCents(feeCents),
        startingTransferredBalance: fromCents(transferredStartCents),
        paidOffDuringPromo: false,
        netInterestAndFeeSavings: -Infinity,
        monthsDifference: 0,
        recommendation: stayCurrent.neverPaysOff ? "neutral" : "stay",
      };
    }
    const dueCents = balCents + intCents;
    const actualPayCents = Math.min(dueCents, payCents);
    const nextBal = Math.max(0, dueCents - actualPayCents);
    cumIntCents += intCents;
    cumPaidCents += actualPayCents;
    balCents = nextBal;

    schedule.push({
      month,
      startingBalance: fromCents(startBal),
      interestCharged: fromCents(intCents),
      principalPaid: fromCents(Math.max(0, startBal - nextBal)),
      paymentMade: fromCents(actualPayCents),
      endingBalance: fromCents(balCents),
      cumulativeInterest: fromCents(cumIntCents),
    });
  }

  const capped = balCents > 0;
  const transferSim: SingleCardPayoffResult = {
    valid: true,
    neverPaysOff: capped,
    cappedAtMaxMonths: capped,
    firstMonthInterest: fromCents(computeMonthInterestCents(transferredStartCents, promoAprPct, mode)),
    minPaymentToCoverInterest: fromCents(
      computeMonthInterestCents(transferredStartCents, promoMonths > 0 ? promoAprPct : postPromoAprPct, mode) + 100
    ),
    months: capped ? Infinity : month,
    totalInterest: capped ? Infinity : fromCents(cumIntCents),
    totalPrincipalPaid: fromCents(transferredStartCents - balCents),
    totalPaid: capped ? Infinity : fromCents(cumPaidCents),
    schedule,
  };

  const paidOffDuringPromo = Number.isFinite(transferSim.months) && transferSim.months <= promoMonths;
  const totalTransferCost = Number.isFinite(transferSim.totalInterest)
    ? transferSim.totalInterest + fromCents(feeCents)
    : Infinity;

  const netSavings =
    Number.isFinite(stayCurrent.totalInterest) && Number.isFinite(totalTransferCost)
      ? fromCents(toCents(stayCurrent.totalInterest) - toCents(totalTransferCost))
      : Number.isFinite(totalTransferCost) && !Number.isFinite(stayCurrent.totalInterest)
        ? Infinity
        : 0;

  const monthsDifference =
    Number.isFinite(stayCurrent.months) && Number.isFinite(transferSim.months)
      ? stayCurrent.months - transferSim.months
      : 0;

  const recommendation: BalanceTransferResult["recommendation"] =
    netSavings > 1 ? "transfer" : netSavings < -1 ? "stay" : "neutral";

  return {
    stayCurrent,
    transferSim,
    transferFeeAmount: fromCents(feeCents),
    startingTransferredBalance: fromCents(transferredStartCents),
    paidOffDuringPromo,
    netInterestAndFeeSavings: netSavings,
    monthsDifference,
    recommendation,
  };
}

function simulateMultiDebtSingleStrategy(params: {
  debts: readonly MultiDebtItemInput[];
  extraMonthly: number;
  strategy: MultiDebtStrategy;
  rolloverEnabled: boolean;
  compoundingMode: InterestCompoundingMode;
}): MultiDebtStrategyResult {
  const activeInput = params.debts
    .filter((d) => d.enabled !== false && toCents(d.balance) > 0)
    .slice(0, 15);

  if (activeInput.length === 0) {
    return {
      strategy: params.strategy,
      valid: false,
      neverPaysOff: false,
      cappedAtMaxMonths: false,
      totalStartingBalance: 0,
      totalMinPayments: 0,
      totalMonthlyBudget: 0,
      totalMonths: 0,
      totalInterest: 0,
      totalPaid: 0,
      debtSummaries: [],
      timelineBalances: [],
    };
  }

  interface DebtState {
    id: string;
    name: string;
    origIndex: number;
    startCents: number;
    balCents: number;
    aprPct: number;
    minCents: number;
    intCents: number;
    paidCents: number;
    payoffMonth: number;
    neverPaysOff: boolean;
  }

  const states: DebtState[] = activeInput.map((d, idx) => {
    const startCents = toCents(d.balance);
    return {
      id: d.id,
      name: d.name,
      origIndex: idx,
      startCents,
      balCents: startCents,
      aprPct: Math.max(0, Math.min(99, Number.isFinite(d.aprPct) ? d.aprPct : 0)),
      minCents: Math.max(100, toCents(d.minPayment || 25)),
      intCents: 0,
      paidCents: 0,
      payoffMonth: 0,
      neverPaysOff: false,
    };
  });

  // Sort states according to strategy (deterministic tie-break)
  const ordered = [...states].sort((a, b) => {
    if (params.strategy === "avalanche") {
      if (b.aprPct !== a.aprPct) return b.aprPct - a.aprPct;
      if (a.startCents !== b.startCents) return a.startCents - b.startCents;
      return a.origIndex - b.origIndex;
    }
    if (params.strategy === "snowball") {
      if (a.startCents !== b.startCents) return a.startCents - b.startCents;
      if (b.aprPct !== a.aprPct) return b.aprPct - a.aprPct;
      return a.origIndex - b.origIndex;
    }
    return a.origIndex - b.origIndex;
  });

  const totalStartCents = ordered.reduce((s, d) => s + d.startCents, 0);
  const totalMinCents = ordered.reduce((s, d) => s + d.minCents, 0);
  const extraCents = toCents(params.extraMonthly);
  const totalBudgetCents = totalMinCents + extraCents;

  // Detect immediate negative-amortization trap if budget cannot cover initial combined interest
  const month1TotalInt = ordered.reduce(
    (s, d) => s + computeMonthInterestCents(d.balCents, d.aprPct, params.compoundingMode),
    0
  );
  if (totalBudgetCents <= month1TotalInt && month1TotalInt > 0) {
    return {
      strategy: params.strategy,
      valid: true,
      neverPaysOff: true,
      cappedAtMaxMonths: false,
      totalStartingBalance: fromCents(totalStartCents),
      totalMinPayments: fromCents(totalMinCents),
      totalMonthlyBudget: fromCents(totalBudgetCents),
      totalMonths: Infinity,
      totalInterest: Infinity,
      totalPaid: Infinity,
      debtSummaries: ordered.map((d, i) => ({
        id: d.id,
        name: d.name,
        startingBalance: fromCents(d.startCents),
        aprPct: d.aprPct,
        minPayment: fromCents(d.minCents),
        priorityOrder: i + 1,
        payoffMonth: Infinity,
        totalInterest: Infinity,
        totalPaid: Infinity,
        neverPaysOff: true,
      })),
      timelineBalances: [],
    };
  }

  let month = 0;
  let cumIntCents = 0;
  let cumPaidCents = 0;
  const timelineBalances: Array<{
    month: number;
    totalRemaining: number;
    cumulativeInterest: number;
  }> = [];

  while (ordered.some((d) => d.balCents > 0) && month < MAX_PAYOFF_MONTHS) {
    month += 1;

    // 1. Accrue interest on every active debt
    for (const d of ordered) {
      if (d.balCents <= 0) continue;
      const int = computeMonthInterestCents(d.balCents, d.aprPct, params.compoundingMode);
      d.balCents += int;
      d.intCents += int;
      cumIntCents += int;
    }

    // 2. Determine available cash pool for the month
    // When rolloverEnabled is true, cash pool stays fixed at totalMinCents + extraCents.
    // When rolloverEnabled is false (minimum-only baseline), only minimums of active debts are paid.
    let remainingPoolCents = params.rolloverEnabled
      ? totalBudgetCents
      : ordered.filter((d) => d.balCents > 0).reduce((s, d) => s + d.minCents, 0) + extraCents;

    // 3. Pay minimums first on every active debt
    for (const d of ordered) {
      if (d.balCents <= 0) continue;
      const pay = Math.min(d.balCents, d.minCents, remainingPoolCents);
      d.balCents -= pay;
      d.paidCents += pay;
      cumPaidCents += pay;
      remainingPoolCents -= pay;
      if (d.balCents === 0 && d.payoffMonth === 0) {
        d.payoffMonth = month;
      }
    }

    // 4. Direct all leftover extra + freed rolled-over minimums strictly in priority order
    if (remainingPoolCents > 0) {
      for (const d of ordered) {
        if (d.balCents <= 0 || remainingPoolCents <= 0) continue;
        const pay = Math.min(d.balCents, remainingPoolCents);
        d.balCents -= pay;
        d.paidCents += pay;
        cumPaidCents += pay;
        remainingPoolCents -= pay;
        if (d.balCents === 0 && d.payoffMonth === 0) {
          d.payoffMonth = month;
        }
      }
    }

    const totalRem = ordered.reduce((s, d) => s + d.balCents, 0);
    timelineBalances.push({
      month,
      totalRemaining: fromCents(totalRem),
      cumulativeInterest: fromCents(cumIntCents),
    });
  }

  const anyRemaining = ordered.some((d) => d.balCents > 0);

  return {
    strategy: params.strategy,
    valid: true,
    neverPaysOff: anyRemaining,
    cappedAtMaxMonths: anyRemaining,
    totalStartingBalance: fromCents(totalStartCents),
    totalMinPayments: fromCents(totalMinCents),
    totalMonthlyBudget: fromCents(totalBudgetCents),
    totalMonths: anyRemaining ? Infinity : month,
    totalInterest: anyRemaining ? Infinity : fromCents(cumIntCents),
    totalPaid: anyRemaining ? Infinity : fromCents(cumPaidCents),
    debtSummaries: ordered.map((d, i) => ({
      id: d.id,
      name: d.name,
      startingBalance: fromCents(d.startCents),
      aprPct: d.aprPct,
      minPayment: fromCents(d.minCents),
      priorityOrder: i + 1,
      payoffMonth: d.balCents > 0 ? Infinity : d.payoffMonth,
      totalInterest: d.balCents > 0 ? Infinity : fromCents(d.intCents),
      totalPaid: d.balCents > 0 ? Infinity : fromCents(d.paidCents),
      neverPaysOff: d.balCents > 0,
    })),
    timelineBalances,
  };
}

export function compareMultiDebtStrategies(params: {
  debts: readonly MultiDebtItemInput[];
  extraMonthly: number;
  rolloverEnabled?: boolean;
  compoundingMode?: InterestCompoundingMode;
}): MultiDebtComparisonResult {
  const rollover = params.rolloverEnabled ?? true;
  const mode = params.compoundingMode ?? "monthly";

  const avalanche = simulateMultiDebtSingleStrategy({
    debts: params.debts,
    extraMonthly: params.extraMonthly,
    strategy: "avalanche",
    rolloverEnabled: rollover,
    compoundingMode: mode,
  });
  const snowball = simulateMultiDebtSingleStrategy({
    debts: params.debts,
    extraMonthly: params.extraMonthly,
    strategy: "snowball",
    rolloverEnabled: rollover,
    compoundingMode: mode,
  });
  const custom = simulateMultiDebtSingleStrategy({
    debts: params.debts,
    extraMonthly: params.extraMonthly,
    strategy: "custom",
    rolloverEnabled: rollover,
    compoundingMode: mode,
  });
  const minimumOnly = simulateMultiDebtSingleStrategy({
    debts: params.debts,
    extraMonthly: 0,
    strategy: "avalanche",
    rolloverEnabled: false,
    compoundingMode: mode,
  });

  const diff = (a: number, b: number) =>
    Number.isFinite(a) && Number.isFinite(b) ? fromCents(toCents(a) - toCents(b)) : 0;

  return {
    avalanche,
    snowball,
    custom,
    minimumOnly,
    avalancheVsSnowballSavings: Math.max(0, diff(snowball.totalInterest, avalanche.totalInterest)),
    avalancheVsMinimumSavings: Math.max(0, diff(minimumOnly.totalInterest, avalanche.totalInterest)),
    snowballVsMinimumSavings: Math.max(0, diff(minimumOnly.totalInterest, snowball.totalInterest)),
  };
}
