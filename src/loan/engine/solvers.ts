import type { LoanInput, PrepayComparison } from "./types";
import { solveIrrRate } from "./apr";
import { fromMinor, toMinor } from "./money";
import { stripPrepayments } from "./prepay";
import { generateSchedule } from "./schedule";

/**
 * Compare baseline schedule (no prepayments, monthly) against accelerated strategy
 * and optionally recast variant. Computes exact interest saved, months saved,
 * penalty cost, and effective annualized return (IRR) on extra cash flows.
 */
export function comparePrepayStrategies(input: LoanInput): PrepayComparison {
  const baseline = generateSchedule(stripPrepayments(input), { forceNoPrepay: true });
  const accelerated = generateSchedule(input);
  const recast =
    input.prepay.mode === "TERM_REDUCTION" &&
    (input.prepay.oneTimeLumps.some((l) => l.amount > 0) || input.prepay.annualLumpAmount > 0)
      ? generateSchedule({
          ...input,
          frequency: "MONTHLY",
          prepay: { ...input.prepay, mode: "PAYMENT_RECAST" },
        })
      : undefined;

  // Normalize months saved when comparing biweekly vs monthly
  const accelMonths =
    input.frequency === "BIWEEKLY_TRUE"
      ? Math.round((accelerated.periodsCount * 12) / 26)
      : accelerated.periodsCount;
  const monthsSaved = Math.max(0, baseline.periodsCount - accelMonths);
  const interestSavedMinor = baseline.totalInterestMinor - accelerated.totalInterestMinor;
  const penaltyCostMinor = accelerated.totalPenaltyMinor;
  const netSavingsMinor = interestSavedMinor - penaltyCostMinor;

  // Compute IRR on incremental cash flows (baseline - accelerated)
  let effectiveReturnIrrPct: number | null = null;
  if (input.frequency === "MONTHLY" && interestSavedMinor > 0) {
    const len = Math.max(baseline.rows.length, accelerated.rows.length);
    const diffs: number[] = [];
    let hasNeg = false;
    let hasPos = false;
    for (let i = 0; i < len; i++) {
      const bOut = i < baseline.rows.length ? baseline.rows[i].totalOutflowMinor : 0;
      const aOut = i < accelerated.rows.length ? accelerated.rows[i].totalOutflowMinor : 0;
      // Positive when borrower invests extra cash (aOut > bOut), negative when borrower saves later
      const d = bOut - aOut;
      diffs.push(d);
      if (d < 0) hasNeg = true;
      if (d > 0) hasPos = true;
    }
    if (hasNeg && hasPos) {
      // Solve NPV(r) = 0 with first negative outflow as reference
      const firstNegIdx = diffs.findIndex((d) => d < 0);
      const net = -diffs[firstNegIdx];
      const cfs: number[] = [];
      const exps: number[] = [];
      for (let i = firstNegIdx + 1; i < diffs.length; i++) {
        if (diffs[i] !== 0) {
          cfs.push(diffs[i]);
          exps.push(i - firstNegIdx);
        }
      }
      if (net > 0 && cfs.length > 0) {
        const solved = solveIrrRate(net, cfs, exps, input.annualRatePct / 100 / 12);
        if (solved.rate !== null) {
          effectiveReturnIrrPct = (Math.pow(1 + solved.rate, 12) - 1) * 100;
        }
      }
    }
  }

  const baseMonthly = baseline.initialPaymentMinor;
  const accelMonthly =
    input.frequency === "BIWEEKLY_TRUE"
      ? Math.round((accelerated.initialPaymentMinor * 26) / 12)
      : accelerated.initialPaymentMinor +
        toMinor(input.prepay.extraMonthlyAmount, input.currency, input.roundingMode);

  return {
    baseline,
    accelerated,
    recast,
    monthsSaved,
    interestSavedMinor,
    penaltyCostMinor,
    netSavingsMinor,
    effectiveReturnIrrPct,
    monthlyCashFlowDeltaMinor: accelMonthly - baseMonthly,
    payoffDateBaseline: baseline.payoffDate,
    payoffDateAccelerated: accelerated.payoffDate,
  };
}

/**
 * Bisection solver: extra monthly payment (major currency units) needed to finish in targetMonths.
 */
export function solveExtraMonthlyForTargetMonths(
  input: LoanInput,
  targetMonths: number
): number | null {
  const goal = Math.max(1, Math.floor(targetMonths));
  const baseInput = stripPrepayments(input);
  const base = generateSchedule(baseInput, { forceNoPrepay: true });
  if (base.blockedError || goal >= base.periodsCount) return 0;

  let lo = 0;
  let hi = input.principal;
  const tolMajor = fromMinor(1, input.currency);

  for (let i = 0; i < 48 && hi - lo > tolMajor; i++) {
    const mid = 0.5 * (lo + hi);
    const res = generateSchedule({
      ...baseInput,
      prepay: {
        ...baseInput.prepay,
        extraMonthlyAmount: mid,
        extraStartMonth: 1,
        extraEndMonth: 0,
      },
    });
    if (res.periodsCount <= goal) hi = mid;
    else lo = mid;
  }
  return Number(hi.toFixed(2));
}

/**
 * Bisection solver: one-time lump sum (major currency units) applied at month 1
 * needed to finish in targetMonths.
 */
export function solveLumpSumForTargetMonths(
  input: LoanInput,
  targetMonths: number
): number | null {
  const goal = Math.max(1, Math.floor(targetMonths));
  const baseInput = stripPrepayments(input);
  const base = generateSchedule(baseInput, { forceNoPrepay: true });
  if (base.blockedError || goal >= base.periodsCount) return 0;

  let lo = 0;
  let hi = input.principal;
  const tolMajor = fromMinor(1, input.currency);

  for (let i = 0; i < 48 && hi - lo > tolMajor; i++) {
    const mid = 0.5 * (lo + hi);
    const res = generateSchedule({
      ...baseInput,
      prepay: {
        ...baseInput.prepay,
        oneTimeLumps: [{ id: "solve", month: 1, amount: mid }],
      },
    });
    if (res.periodsCount <= goal) hi = mid;
    else lo = mid;
  }
  return Number(hi.toFixed(2));
}
