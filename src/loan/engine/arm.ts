import type { ArmParams, LoanInput, StepRateEntry } from "./types";
import { clamp } from "./money";

function lookupStepRate(entries: StepRateEntry[], month: number, fallbackPct: number): number {
  if (!entries || entries.length === 0) return fallbackPct;
  const sorted = [...entries].sort((a, b) => a.fromMonth - b.fromMonth);
  let rate = fallbackPct;
  for (const e of sorted) {
    if (e.fromMonth <= month) {
      rate = clamp(e.annualRatePct, 0, 60);
    } else {
      break;
    }
  }
  return rate;
}

/**
 * Returns the annual nominal rate (%) for a given 1-based month index, plus
 * whether this month is a reset boundary where payment should re-amortize.
 */
export function buildMonthlyRateSeries(
  input: LoanInput,
  totalMonths: number,
  armIndexShiftPct = 0
): { rates: number[]; resetMonths: Set<number> } {
  const baseRate = clamp(input.annualRatePct, 0, 60);
  const rates = new Array<number>(totalMonths).fill(baseRate);
  const resetMonths = new Set<number>();

  if (input.rateStructure === "FIXED") {
    return { rates, resetMonths };
  }

  if (input.rateStructure === "STEP_RATE") {
    const sorted = [...input.stepRates].sort((a, b) => a.fromMonth - b.fromMonth);
    let prevRate = baseRate;
    for (let m = 1; m <= totalMonths; m++) {
      const r = lookupStepRate(sorted, m, baseRate);
      rates[m - 1] = r;
      if (m > 1 && Math.abs(r - prevRate) > 1e-12) {
        resetMonths.add(m);
      }
      prevRate = r;
    }
    return { rates, resetMonths };
  }

  // ARM rate path with initial, periodic, lifetime caps & floor
  const arm: ArmParams = input.arm;
  const fixedMonths = Math.max(1, Math.min(totalMonths, Math.floor(arm.initialFixedMonths || 60)));
  const resetFreq = Math.max(1, Math.floor(arm.resetFrequencyMonths || 12));
  const lifetimeCeiling = Math.min(60, baseRate + Math.max(0, arm.lifetimeCapPct));
  const floor = Math.max(0, arm.floorPct);

  let currentRate = baseRate;
  let isFirstReset = true;

  for (let m = 1; m <= totalMonths; m++) {
    if (m <= fixedMonths) {
      rates[m - 1] = baseRate;
      continue;
    }
    if ((m - (fixedMonths + 1)) % resetFreq === 0) {
      const rawIndex = arm.indexPath && arm.indexPath.length > 0
        ? lookupStepRate(arm.indexPath, m, arm.indexRatePct)
        : arm.indexRatePct;
      const fullyIndexed = clamp(rawIndex + armIndexShiftPct + arm.marginPct, 0, 60);
      const capDelta = isFirstReset ? Math.max(0, arm.initialCapPct) : Math.max(0, arm.periodicCapPct);
      const cappedHigh = currentRate + capDelta;
      const cappedLow = Math.max(0, currentRate - capDelta);
      const nextRate = clamp(
        clamp(fullyIndexed, cappedLow, cappedHigh),
        floor,
        Math.max(floor, lifetimeCeiling)
      );
      currentRate = nextRate;
      isFirstReset = false;
      resetMonths.add(m);
    }
    rates[m - 1] = currentRate;
  }

  return { rates, resetMonths };
}

export function getArmLifetimeWorstCaseInput(input: LoanInput): LoanInput {
  const ceiling = Math.min(60, Math.max(0, input.annualRatePct) + Math.max(0, input.arm.lifetimeCapPct));
  return {
    ...input,
    rateStructure: "ARM",
    arm: {
      ...input.arm,
      indexRatePct: ceiling - input.arm.marginPct,
      indexPath: undefined,
    },
  };
}
