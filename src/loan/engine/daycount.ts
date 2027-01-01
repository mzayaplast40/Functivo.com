import type { DateOnly, DayCountConvention, PaymentFrequency } from "./types";
import { diffDays, isLeapYear } from "./dates";

/**
 * Compute year fraction between two dates under ACT/ACT ISDA-style split.
 */
export function actActYearFraction(start: DateOnly, end: DateOnly): number {
  const days = diffDays(start, end);
  if (days <= 0) return 0;
  if (start.y === end.y) {
    return days / (isLeapYear(start.y) ? 366 : 365);
  }
  let total = 0;
  let cur: DateOnly = start;
  while (cur.y < end.y) {
    const nextJan1: DateOnly = { y: cur.y + 1, m: 1, d: 1 };
    const segDays = diffDays(cur, nextJan1);
    total += segDays / (isLeapYear(cur.y) ? 366 : 365);
    cur = nextJan1;
  }
  const rem = diffDays(cur, end);
  if (rem > 0) {
    total += rem / (isLeapYear(end.y) ? 366 : 365);
  }
  return total;
}

/**
 * Period interest rate multiplier for a single period.
 */
export function periodRateMultiplier(
  annualRateDecimal: number,
  convention: DayCountConvention,
  frequency: PaymentFrequency,
  periodStart: DateOnly,
  periodEnd: DateOnly
): { rate: number; days: number } {
  const days = Math.max(0, diffDays(periodStart, periodEnd));
  if (convention === "30_360") {
    const ppy = frequency === "BIWEEKLY_TRUE" ? 26 : 12;
    return { rate: annualRateDecimal / ppy, days: days || (ppy === 26 ? 14 : 30) };
  }
  if (convention === "ACT_360") {
    return { rate: annualRateDecimal * (days / 360), days };
  }
  if (convention === "ACT_ACT") {
    return { rate: annualRateDecimal * actActYearFraction(periodStart, periodEnd), days };
  }
  // ACT_365 (leap-year day counted as 1/365)
  return { rate: annualRateDecimal * (days / 365), days };
}

export function yearFractionForConvention(
  start: DateOnly,
  end: DateOnly,
  convention: DayCountConvention
): number {
  const days = Math.max(0, diffDays(start, end));
  if (convention === "ACT_360") return days / 360;
  if (convention === "ACT_ACT") return actActYearFraction(start, end);
  return days / 365;
}

/**
 * Effective annual rates for compounding convention comparisons.
 */
export function computeEffectiveRatesPct(annualRatePct: number): {
  earMonthlyPct: number;
  earDaily365Pct: number;
  earDaily360Pct: number;
} {
  const r = Math.max(0, annualRatePct) / 100;
  if (r === 0) {
    return { earMonthlyPct: 0, earDaily365Pct: 0, earDaily360Pct: 0 };
  }
  return {
    earMonthlyPct: (Math.pow(1 + r / 12, 12) - 1) * 100,
    earDaily365Pct: (Math.pow(1 + r / 365, 365) - 1) * 100,
    earDaily360Pct: (Math.pow(1 + r / 360, 360) - 1) * 100,
  };
}
