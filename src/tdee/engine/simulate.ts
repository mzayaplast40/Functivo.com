import { computeBmr } from "./bmr";
import {
  DEFAULT_SIMULATION_DT_DAYS,
  ESSENTIAL_FAT_MIN_PCT,
  HALL_BETA_AT,
  HALL_ETA_F,
  HALL_ETA_L,
  HALL_GAMMA_F,
  HALL_GAMMA_L,
  TDEE_UNCERTAINTY_PCT,
} from "./constants";
import { computeForbesFatFraction, getEnergyMassRates } from "./partition";
import { computeTdee } from "./tdee";
import type { SimulationPoint, SimulationResult, TdeeProfileInput } from "./types";
import { getMinSafeIntakeKcal } from "./validation";

export interface SimulateOptions {
  /** Override daily intake kcal directly (used by bisection solver and unit tests) */
  fixedDailyIntakeKcal?: number;
  /** Integration step size in days (default 0.25) */
  dtDays?: number;
  /** Enforce calorie floor inside simulation? Default false so counterfactuals remain inspectable, flagged via hitCalorieSafetyFloor */
  enforceCalorieFloor?: boolean;
  /** Apply adherence and weekend delta (default true; set false for deterministic pure delta checks) */
  applyBehaviorVariance?: boolean;
}

/**
 * Computes effective average daily energy intake accounting for adherence % and weekend variance.
 * 100% adherence + 0 weekend delta => targetIntake identically.
 */
export function resolvePlannedDailyIntake(
  input: TdeeProfileInput,
  baselineTdeeKcal: number,
  options?: SimulateOptions
): { nominalTargetIntakeKcal: number; effectiveDailyIntakeKcal: number } {
  if (options?.fixedDailyIntakeKcal !== undefined) {
    return {
      nominalTargetIntakeKcal: options.fixedDailyIntakeKcal,
      effectiveDailyIntakeKcal: options.fixedDailyIntakeKcal,
    };
  }

  let delta = input.dailyCalorieDeltaKcal;
  if (input.goalMode === "maintain") delta = 0;
  else if (input.goalMode === "recomp" && Math.abs(delta) > baselineTdeeKcal * 0.2) {
    delta = Math.max(-baselineTdeeKcal * 0.15, Math.min(200, delta));
  }

  const nominalTarget = Math.max(400, baselineTdeeKcal + delta);
  if (options?.applyBehaviorVariance === false) {
    return {
      nominalTargetIntakeKcal: nominalTarget,
      effectiveDailyIntakeKcal: nominalTarget,
    };
  }

  // Adherence blends toward maintenance TDEE when user doesn't stick strictly to planned deficit/surplus
  const adh = Math.min(1, Math.max(0.5, input.adherencePct / 100));
  const adherenceAdjustedDelta = delta * adh;
  const weekendAvgAdd = (input.weekendCalorieDeltaKcal * 2) / 7;
  const effectiveDailyIntakeKcal = Math.max(
    400,
    baselineTdeeKcal + adherenceAdjustedDelta + weekendAvgAdd
  );

  return {
    nominalTargetIntakeKcal: nominalTarget,
    effectiveDailyIntakeKcal,
  };
}

function runSingleTrajectory(
  input: TdeeProfileInput,
  baselineBmrKcal: number,
  baselineTdee: ReturnType<typeof computeTdee>,
  effectiveDailyIntakeKcal: number,
  dtDays: number,
  tdeeMultiplier: number
): {
  points: SimulationPoint[];
  hitEssentialFatFloor: boolean;
} {
  const comp0 = computeBmr(input);
  const F0 = comp0.fatMassKg;
  const L0 = comp0.leanMassKg;
  const W0 = F0 + L0;
  const PA0 = baselineTdee.occNeatKcal + baselineTdee.stepsKcal + baselineTdee.eatKcal;
  const tau = baselineTdee.tefFraction;

  // Baseline TEE scaled by multiplier (used to compute ±10% uncertainty band trajectories cleanly)
  const TEE0 = baselineTdee.tdeeKcal * tdeeMultiplier;
  const totalDays = Math.max(7, Math.round(input.horizonWeeks * 7));
  const stepsPerDay = Math.max(1, Math.round(1 / dtDays));
  const dt = 1 / stepsPerDay;
  const totalSteps = totalDays * stepsPerDay;

  const essentialFatMinFrac = ESSENTIAL_FAT_MIN_PCT[input.sex] / 100;
  let F = F0;
  let L = L0;
  let hitEssentialFatFloor = false;

  const deltaIntakeFromBaseline = effectiveDailyIntakeKcal - TEE0;
  const points: SimulationPoint[] = [];

  const recordPoint = (
    day: number,
    currF: number,
    currL: number,
    currTee: number,
    eb: number,
    atKcal: number
  ) => {
    const W = currF + currL;
    const bfPct = W > 0 ? (currF / W) * 100 : 0;
    const bmrNow = baselineBmrKcal + HALL_GAMMA_F * (currF - F0) + HALL_GAMMA_L * (currL - L0);
    points.push({
      day,
      week: day / 7,
      weightKg: W,
      fatMassKg: currF,
      leanMassKg: currL,
      bodyFatPct: bfPct,
      bmrKcal: Math.max(400, bmrNow),
      tdeeKcal: currTee,
      intakeKcal: effectiveDailyIntakeKcal,
      energyBalanceKcal: eb,
      adaptiveThermogenesisKcal: atKcal,
      bandLowKg: W,
      bandHighKg: W,
    });
  };

  recordPoint(0, F, L, TEE0, deltaIntakeFromBaseline, 0);

  for (let s = 1; s <= totalSteps; s++) {
    const W = F + L;
    const isSurplus = deltaIntakeFromBaseline >= 0;
    const { fatEnergyFraction } = computeForbesFatFraction({
      fatMassKg: F,
      isSurplus,
      trainingStatus: input.trainingStatus,
      sleepHours: input.sleepHours,
      mTrainingOverride: input.mTrainingOverride,
    });
    const { dFPerKcal, dLPerKcal } = getEnergyMassRates(fatEnergyFraction);

    // Hall (2011) adaptive thermogenesis (AT) and TEF response to intake shift
    const adaptiveThermogenesisKcal = HALL_BETA_AT * deltaIntakeFromBaseline;
    const tefShift = tau * deltaIntakeFromBaseline;
    const tissueBmrShift = HALL_GAMMA_F * (F - F0) + HALL_GAMMA_L * (L - L0);
    const paShift = PA0 * (W / W0 - 1) * tdeeMultiplier;

    const teeBase =
      TEE0 + tissueBmrShift + paShift + tefShift + adaptiveThermogenesisKcal;
    const denom = 1 + HALL_ETA_F * dFPerKcal + HALL_ETA_L * dLPerKcal;
    const eb = (effectiveDailyIntakeKcal - teeBase) / denom;
    const currTee = teeBase + (HALL_ETA_F * dFPerKcal + HALL_ETA_L * dLPerKcal) * eb;

    let nextF = F + dFPerKcal * eb * dt;
    let nextL = L + dLPerKcal * eb * dt;

    // Protect essential fat floor against unphysical negative fat
    const minFatKg = (nextF + nextL) * essentialFatMinFrac;
    if (nextF < minFatKg) {
      nextF = minFatKg;
      hitEssentialFatFloor = true;
    }
    if (nextL < 15) {
      nextL = 15;
    }

    F = nextF;
    L = nextL;

    if (s % stepsPerDay === 0) {
      const day = s / stepsPerDay;
      recordPoint(day, F, L, currTee, eb, adaptiveThermogenesisKcal);
    }
  }

  return { points, hitEssentialFatFloor };
}

export function simulateBodyComposition(
  input: TdeeProfileInput,
  options?: SimulateOptions
): SimulationResult {
  const bmr = computeBmr(input);
  const baselineTdee = computeTdee(input, bmr.selectedKcal);
  const dtDays = options?.dtDays ?? DEFAULT_SIMULATION_DT_DAYS;
  const { nominalTargetIntakeKcal, effectiveDailyIntakeKcal } = resolvePlannedDailyIntake(
    input,
    baselineTdee.tdeeKcal,
    options
  );

  const minSafe = getMinSafeIntakeKcal(input.sex, bmr.selectedKcal);
  const hitCalorieSafetyFloor = nominalTargetIntakeKcal < minSafe;
  const usedIntake =
    options?.enforceCalorieFloor && hitCalorieSafetyFloor
      ? minSafe
      : effectiveDailyIntakeKcal;

  // Main median trajectory
  const main = runSingleTrajectory(
    input,
    bmr.selectedKcal,
    baselineTdee,
    usedIntake,
    dtDays,
    1.0
  );

  // ±10% uncertainty band trajectories (lower TDEE -> less weight loss / more weight gain => upper weight band; higher TDEE => lower weight band)
  const lowTdeeRun = runSingleTrajectory(
    input,
    bmr.selectedKcal,
    baselineTdee,
    usedIntake,
    1.0, // daily step sufficient for outer uncertainty band
    1 - TDEE_UNCERTAINTY_PCT
  );
  const highTdeeRun = runSingleTrajectory(
    input,
    bmr.selectedKcal,
    baselineTdee,
    usedIntake,
    1.0,
    1 + TDEE_UNCERTAINTY_PCT
  );

  const mergedPoints: SimulationPoint[] = main.points.map((pt, idx) => {
    const wA = lowTdeeRun.points[idx]?.weightKg ?? pt.weightKg;
    const wB = highTdeeRun.points[idx]?.weightKg ?? pt.weightKg;
    return {
      ...pt,
      bandLowKg: Math.min(wA, wB),
      bandHighKg: Math.max(wA, wB),
    };
  });

  const weeklyPoints = mergedPoints.filter(
    (p, idx) => p.day % 7 === 0 || idx === mergedPoints.length - 1
  );

  const first = mergedPoints[0];
  const last = mergedPoints[mergedPoints.length - 1];

  return {
    points: mergedPoints,
    weeklyPoints,
    initialWeightKg: first.weightKg,
    finalWeightKg: last.weightKg,
    finalFatMassKg: last.fatMassKg,
    finalLeanMassKg: last.leanMassKg,
    finalBodyFatPct: last.bodyFatPct,
    weightChangeKg: last.weightKg - first.weightKg,
    fatChangeKg: last.fatMassKg - first.fatMassKg,
    leanChangeKg: last.leanMassKg - first.leanMassKg,
    finalTdeeKcal: last.tdeeKcal,
    finalAdaptiveThermogenesisKcal: last.adaptiveThermogenesisKcal,
    hitEssentialFatFloor: main.hitEssentialFatFloor,
    hitCalorieSafetyFloor,
    bandFinalLowKg: last.bandLowKg,
    bandFinalHighKg: last.bandHighKg,
  };
}
