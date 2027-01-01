import type { RoundingMode } from "./types";
import { roundMinor } from "./money";

/**
 * Unrounded level periodic payment in minor units.
 * PMT = P * i / (1 - (1+i)^(-n)), or P / n when i = 0.
 */
export function computePmtExactMinor(
  principalMinor: number,
  annualRatePct: number,
  periods: number,
  periodsPerYear = 12
): number {
  if (principalMinor <= 0 || periods <= 0) return 0;
  const i = Math.max(0, annualRatePct) / 100 / periodsPerYear;
  if (i === 0) return principalMinor / periods;
  const factor = 1 - Math.pow(1 + i, -periods);
  if (factor <= 0) return 0;
  return (principalMinor * i) / factor;
}

export function computePmtMinor(
  principalMinor: number,
  annualRatePct: number,
  periods: number,
  roundingMode: RoundingMode = "HALF_UP",
  periodsPerYear = 12
): number {
  return roundMinor(
    computePmtExactMinor(principalMinor, annualRatePct, periods, periodsPerYear),
    roundingMode
  );
}

/**
 * Inverse: maximum loan principal (minor units) for a target periodic payment.
 */
export function computeMaxLoanMinor(
  targetPmtMinor: number,
  annualRatePct: number,
  periods: number,
  periodsPerYear = 12
): number {
  if (targetPmtMinor <= 0 || periods <= 0) return 0;
  const i = Math.max(0, annualRatePct) / 100 / periodsPerYear;
  if (i === 0) return Math.floor(targetPmtMinor * periods);
  const p = (targetPmtMinor * (1 - Math.pow(1 + i, -periods))) / i;
  return Math.max(0, Math.floor(p));
}

/**
 * Inverse: number of periods needed to pay off P at target PMT.
 * Returns null if PMT <= P * i (payment does not cover interest).
 */
export function computeTermForPayment(
  principalMinor: number,
  annualRatePct: number,
  targetPmtMinor: number,
  periodsPerYear = 12
): number | null {
  if (principalMinor <= 0 || targetPmtMinor <= 0) return null;
  const i = Math.max(0, annualRatePct) / 100 / periodsPerYear;
  if (i === 0) return Math.ceil(principalMinor / targetPmtMinor);
  const firstInterest = principalMinor * i;
  if (targetPmtMinor <= firstInterest) return null;
  const n = -Math.log(1 - firstInterest / targetPmtMinor) / Math.log(1 + i);
  if (!Number.isFinite(n) || n <= 0) return null;
  return Math.ceil(n);
}

/**
 * Break-even months for discount points / upfront fees given monthly saving.
 */
export function computeBreakEvenMonths(
  feesMinor: number,
  monthlySavingMinor: number
): number | null {
  if (feesMinor <= 0 || monthlySavingMinor <= 0) return null;
  return feesMinor / monthlySavingMinor;
}
