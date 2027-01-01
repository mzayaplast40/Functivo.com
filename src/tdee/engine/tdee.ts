import { computeBmr } from "./bmr";
import {
  HALL_RHO_F,
  HALL_RHO_L,
  OCCUPATION_NEAT_FRACTIONS,
  STEP_KCAL_PER_KG_KM,
  STEP_LENGTH_HEIGHT_RATIO,
  TDEE_UNCERTAINTY_PCT,
} from "./constants";
import { computeTefFraction } from "./tef";
import type { TdeeBreakdownResult, TdeeProfileInput } from "./types";

export function computeStepsEnergy(
  heightCm: number,
  weightKg: number,
  dailySteps: number
): { stepsDistanceKm: number; stepsKcal: number } {
  const stepLengthM = STEP_LENGTH_HEIGHT_RATIO * (heightCm / 100);
  const stepsDistanceKm = (Math.max(0, dailySteps) * stepLengthM) / 1000;
  const stepsKcal = stepsDistanceKm * STEP_KCAL_PER_KG_KM * weightKg;
  return { stepsDistanceKm, stepsKcal };
}

export function computeEatEnergy(input: TdeeProfileInput): number {
  let weeklyKcal = 0;
  for (const ex of input.exercises) {
    const netMet = Math.max(0, ex.met - 1);
    const hours = Math.max(0, ex.minutesPerSession) / 60;
    const sessions = Math.max(0, ex.sessionsPerWeek);
    weeklyKcal += netMet * input.weightKg * hours * sessions;
  }
  return weeklyKcal / 7;
}

export function resolveNormalizedMacroShares(input: TdeeProfileInput): {
  pShare: number;
  cShare: number;
  fShare: number;
} {
  const sum =
    Math.max(0, input.macros.proteinPct) +
    Math.max(0, input.macros.carbPct) +
    Math.max(0, input.macros.fatPct);
  if (sum <= 0) return { pShare: 0.3, cShare: 0.4, fShare: 0.3 };
  return {
    pShare: Math.max(0, input.macros.proteinPct) / sum,
    cShare: Math.max(0, input.macros.carbPct) / sum,
    fShare: Math.max(0, input.macros.fatPct) / sum,
  };
}

export function computeTdee(
  input: TdeeProfileInput,
  bmrOverrideKcal?: number
): TdeeBreakdownResult {
  const bmrKcal = bmrOverrideKcal ?? computeBmr(input).selectedKcal;
  const occFrac = OCCUPATION_NEAT_FRACTIONS[input.occupation] ?? 0.1;
  const occNeatKcal = occFrac * bmrKcal;
  const { stepsDistanceKm, stepsKcal } = computeStepsEnergy(
    input.heightCm,
    input.weightKg,
    input.dailySteps
  );
  const eatKcal = computeEatEnergy(input);
  const { pShare, cShare, fShare } = resolveNormalizedMacroShares(input);
  const tefFraction = computeTefFraction(pShare, cShare, fShare);

  const nonTefExpenditure = bmrKcal + occNeatKcal + stepsKcal + eatKcal;
  const tdeeKcal = nonTefExpenditure / (1 - tefFraction);
  const tefKcal = tdeeKcal * tefFraction;

  return {
    bmrKcal,
    occNeatKcal,
    stepsKcal,
    stepsDistanceKm,
    eatKcal,
    tefKcal,
    tefFraction,
    tdeeKcal,
    bandLowKcal: tdeeKcal * (1 - TDEE_UNCERTAINTY_PCT),
    bandHighKcal: tdeeKcal * (1 + TDEE_UNCERTAINTY_PCT),
    pal: bmrKcal > 0 ? tdeeKcal / bmrKcal : 1.2,
  };
}

/**
 * Calibrates true individual TDEE from real intake & body-weight logs.
 * Uses tissue-weighted energy density (~7700 kcal/kg default for moderate mixed tissue
 * or dynamically blended F/L energy) over elapsed days (>= 14 days recommended).
 */
export function calibrateTdeeFromLog(params: {
  loggedAvgDailyIntakeKcal: number;
  startWeightKg: number;
  endWeightKg: number;
  elapsedDays: number;
}): {
  calibratedTdeeKcal: number;
  impliedDailyBalanceKcal: number;
  dailyWeightChangeKg: number;
} {
  const days = Math.max(1, params.elapsedDays);
  const weightDelta = params.endWeightKg - params.startWeightKg;
  // Mixed tissue caloric equivalent: ~85% fat / 15% lean mass => ~8260 or classic ~7700 kcal/kg accounting for water
  const blendedEnergyPerKg = 0.78 * HALL_RHO_F + 0.22 * HALL_RHO_L; // 7728 kcal/kg
  const impliedDailyBalanceKcal = (weightDelta * blendedEnergyPerKg) / days;
  const calibratedTdeeKcal = Math.max(
    800,
    params.loggedAvgDailyIntakeKcal - impliedDailyBalanceKcal
  );
  return {
    calibratedTdeeKcal,
    impliedDailyBalanceKcal,
    dailyWeightChangeKg: weightDelta / days,
  };
}
