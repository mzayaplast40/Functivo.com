import type { AprResult, LoanInput, ScheduleResult } from "./types";
import { parseIsoDate } from "./dates";
import { yearFractionForConvention } from "./daycount";
import { resolveFees } from "./escrow";
import { computeBreakEvenMonths, computePmtMinor } from "./payment";

export interface SolvedRate {
  rate: number | null;
  iterations: number;
  method: "NEWTON" | "BISECTION" | "ZERO" | "ERROR";
  error?: string;
}

/**
 * Solve sum_{k=1..n} CF_k * (1 + x)^(-t_k) = N0 using Newton-Raphson with
 * strict bisection fallback on (-0.5, 1.0).
 */
export function solveIrrRate(
  netProceeds: number,
  cashFlows: number[],
  exponents: number[],
  initialGuess: number,
  forceBisection = false
): SolvedRate {
  if (!Number.isFinite(netProceeds) || netProceeds <= 0) {
    return { rate: null, iterations: 0, method: "ERROR", error: "Net proceeds must be positive" };
  }
  const sumCf = cashFlows.reduce((a, b) => a + b, 0);
  if (sumCf <= 0) {
    return { rate: null, iterations: 0, method: "ERROR", error: "No positive payments" };
  }
  if (sumCf < netProceeds) {
    // Negative rate could exist, check lower bound
  }
  if (Math.abs(sumCf - netProceeds) < 1e-9 * netProceeds) {
    return { rate: 0, iterations: 0, method: "ZERO" };
  }

  const LO = -0.5 + 1e-9;
  const HI = 1.0;

  const evalF = (x: number): { f: number; df: number } => {
    const base = 1 + x;
    let f = -netProceeds;
    let df = 0;
    for (let i = 0; i < cashFlows.length; i++) {
      const cf = cashFlows[i];
      if (cf === 0) continue;
      const t = exponents[i];
      const disc = Math.pow(base, -t);
      f += cf * disc;
      df -= t * cf * (disc / base);
    }
    return { f, df };
  };

  const fLo = evalF(LO).f;
  const fHi = evalF(HI).f;
  if (!Number.isFinite(fLo) || !Number.isFinite(fHi) || fLo * fHi > 0) {
    return {
      rate: null,
      iterations: 0,
      method: "ERROR",
      error: "APR undefined (fees exceed payments)",
    };
  }

  let lo = LO;
  let hi = HI;
  let x = Math.min(HI - 1e-7, Math.max(LO + 1e-7, initialGuess > 0 ? initialGuess : 0.005));

  if (!forceBisection) {
    for (let iter = 1; iter <= 100; iter++) {
      const { f, df } = evalF(x);
      if (Math.abs(f) < 1e-9 * netProceeds) {
        return { rate: x, iterations: iter, method: "NEWTON" };
      }
      if (f > 0) lo = Math.max(lo, x);
      else hi = Math.min(hi, x);

      if (Math.abs(df) < 1e-18 || !Number.isFinite(df)) {
        break; // fallback to bisection
      }
      const next = x - f / df;
      if (!Number.isFinite(next) || next <= lo || next >= hi) {
        // Bisect one step to stay inside monotone bracket
        const mid = 0.5 * (lo + hi);
        if (Math.abs(hi - lo) < 1e-14) {
          return { rate: mid, iterations: iter, method: "BISECTION" };
        }
        x = mid;
        continue;
      }
      if (Math.abs(next - x) < 1e-14) {
        return { rate: next, iterations: iter, method: "NEWTON" };
      }
      x = next;
    }
  }

  // Bisection fallback (guaranteed convergence since f is strictly decreasing)
  let bLo = LO;
  let bHi = HI;
  for (let iter = 1; iter <= 120; iter++) {
    const mid = 0.5 * (bLo + bHi);
    const { f } = evalF(mid);
    if (Math.abs(f) < 1e-9 * netProceeds || Math.abs(bHi - bLo) < 1e-14) {
      return { rate: mid, iterations: iter, method: "BISECTION" };
    }
    if (f > 0) bLo = mid;
    else bHi = mid;
  }
  return { rate: 0.5 * (bLo + bHi), iterations: 120, method: "BISECTION" };
}

/**
 * Compute contractual True APR under both US Reg-Z (nominal = x * ppy)
 * and EU Annex (effective = (1 + x)^ppy - 1), plus day-count irregular APR
 * and early-payoff holding-period APRs.
 */
export function calculateTrueApr(
  input: LoanInput,
  contractualSchedule: ScheduleResult,
  forceBisection = false
): AprResult {
  const fees = resolveFees(input);
  const ppy = input.frequency === "BIWEEKLY_TRUE" ? 26 : 12;

  // Amount actually received by borrower net of APR-included upfront/deducted charges
  const netProceedsMinor =
    Math.max(0, contractualSchedule.effectivePrincipalMinor) -
    fees.financedMinor -
    fees.aprIncludedDeductedMinor -
    fees.aprIncludedUpfrontMinor;

  const cashFlows = contractualSchedule.rows.map((r) => r.scheduledPaymentMinor);
  const totalCf = cashFlows.reduce((a, b) => a + b, 0);

  if (netProceedsMinor <= 0 || totalCf <= 0 || cashFlows.length === 0) {
    return {
      nominalAprPct: null,
      effectiveAprPct: null,
      dayCountEffectiveAprPct: null,
      periodicRate: null,
      iterations: 0,
      method: "ERROR",
      netProceedsMinor,
      spreadPct: null,
      breakEvenMonths: null,
      holdingPeriodAprs: [],
      error: "APR undefined (fees exceed payments)",
      armCaveat: input.rateStructure === "ARM",
    };
  }

  // Zero-rate & zero-fee fast path
  const isZeroFees =
    fees.aprIncludedDeductedMinor === 0 &&
    fees.aprIncludedUpfrontMinor === 0 &&
    fees.financedMinor === 0;
  if (input.annualRatePct === 0 && isZeroFees && input.rateStructure === "FIXED") {
    return {
      nominalAprPct: 0,
      effectiveAprPct: 0,
      dayCountEffectiveAprPct: 0,
      periodicRate: 0,
      iterations: 0,
      method: "ZERO",
      netProceedsMinor,
      spreadPct: 0,
      breakEvenMonths: null,
      holdingPeriodAprs: [12, 36, 60, 120]
        .filter((m) => m < contractualSchedule.rows.length)
        .map((m) => ({ months: m, nominalAprPct: 0, effectiveAprPct: 0 })),
      armCaveat: false,
    };
  }

  const exponents = cashFlows.map((_, idx) => idx + 1);
  const guess = input.annualRatePct > 0 ? input.annualRatePct / 100 / ppy : 0.005;
  const solved = solveIrrRate(netProceedsMinor, cashFlows, exponents, guess, forceBisection);

  if (solved.rate === null) {
    return {
      nominalAprPct: null,
      effectiveAprPct: null,
      dayCountEffectiveAprPct: null,
      periodicRate: null,
      iterations: solved.iterations,
      method: "ERROR",
      netProceedsMinor,
      spreadPct: null,
      breakEvenMonths: null,
      holdingPeriodAprs: [],
      error: solved.error ?? "APR undefined (fees exceed payments)",
      armCaveat: input.rateStructure === "ARM",
    };
  }

  const x = solved.rate;
  const nominalAprPct = x * ppy * 100;
  const effectiveAprPct = (Math.pow(1 + x, ppy) - 1) * 100;

  // Day-count aware annual effective APR using exact date year fractions
  const startDate = parseIsoDate(input.startDate) ?? parseIsoDate(input.firstDueDate);
  let dayCountEffectiveAprPct: number | null = effectiveAprPct;
  if (startDate && input.dayCount !== "30_360") {
    const tExps = contractualSchedule.rows.map((r) => {
      const d = parseIsoDate(r.dueDate);
      return d ? Math.max(1 / 365, yearFractionForConvention(startDate, d, input.dayCount)) : r.period / ppy;
    });
    const dcSolved = solveIrrRate(
      netProceedsMinor,
      cashFlows,
      tExps,
      Math.max(0.001, effectiveAprPct / 100),
      forceBisection
    );
    if (dcSolved.rate !== null) {
      dayCountEffectiveAprPct = dcSolved.rate * 100;
    }
  }

  // Holding-period (early payoff) APRs
  const holdingMonths = [12, 36, 60, 84, 120].filter(
    (h) => h < contractualSchedule.rows.length
  );
  const holdingPeriodAprs = holdingMonths.map((h) => {
    const subCfs: number[] = [];
    const subExps: number[] = [];
    for (let i = 0; i < h; i++) {
      const row = contractualSchedule.rows[i];
      subCfs.push(
        i === h - 1 ? row.scheduledPaymentMinor + row.closingMinor : row.scheduledPaymentMinor
      );
      subExps.push(i + 1);
    }
    const hSolved = solveIrrRate(netProceedsMinor, subCfs, subExps, x);
    if (hSolved.rate === null) {
      return { months: h, nominalAprPct: null, effectiveAprPct: null };
    }
    return {
      months: h,
      nominalAprPct: hSolved.rate * ppy * 100,
      effectiveAprPct: (Math.pow(1 + hSolved.rate, ppy) - 1) * 100,
    };
  });

  // Points / upfront fees break-even vs no-fee comparison rate
  let breakEvenMonths: number | null = null;
  const feesForBreakEven = fees.aprIncludedDeductedMinor + fees.aprIncludedUpfrontMinor + fees.financedMinor;
  if (feesForBreakEven > 0 && input.noFeeComparisonRatePct > input.annualRatePct) {
    const baseP = contractualSchedule.effectivePrincipalMinor - fees.financedMinor;
    const altPmt = computePmtMinor(baseP, input.noFeeComparisonRatePct, input.termMonths, input.roundingMode, 12);
    const saving = altPmt - contractualSchedule.initialPaymentMinor;
    breakEvenMonths = computeBreakEvenMonths(feesForBreakEven, saving);
  }

  return {
    nominalAprPct,
    effectiveAprPct,
    dayCountEffectiveAprPct,
    periodicRate: x,
    iterations: solved.iterations,
    method: solved.method,
    netProceedsMinor,
    spreadPct: nominalAprPct - input.annualRatePct,
    breakEvenMonths,
    holdingPeriodAprs,
    armCaveat: input.rateStructure === "ARM",
  };
}
