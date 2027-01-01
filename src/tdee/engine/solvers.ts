import { computeBmr } from "./bmr";
import {
  MAX_SIMULATION_WEEKS,
  SAFETY_MAX_DEFICIT_TDEE_PCT,
  SAFETY_MAX_WEEKLY_LOSS_PCT_BW,
} from "./constants";
import { simulateBodyComposition } from "./simulate";
import { computeTdee } from "./tdee";
import type { GoalSolverResult, TdeeProfileInput } from "./types";
import { getMinSafeIntakeKcal } from "./validation";

/**
 * Bisection solver (<= 60 iterations) finding the constant daily calorie intake
 * that brings body weight (or target body fat %) to targetWeightKg at horizonWeeks.
 */
export function solveDailyIntakeForTargetWeight(
  input: TdeeProfileInput,
  targetWeightKg: number,
  horizonWeeks = input.horizonWeeks
): GoalSolverResult {
  const bmr = computeBmr(input);
  const tdee = computeTdee(input, bmr.selectedKcal);
  const minSafeIntakeKcal = getMinSafeIntakeKcal(input.sex, bmr.selectedKcal);
  const clampedTarget = Math.max(30, Math.min(300, targetWeightKg));
  const clampedWeeks = Math.max(1, Math.min(MAX_SIMULATION_WEEKS, Math.round(horizonWeeks)));

  const scopedInput: TdeeProfileInput = {
    ...input,
    horizonWeeks: clampedWeeks,
  };

  let lo = 400;
  let hi = Math.max(6000, tdee.tdeeKcal * 2.5);
  let mid = tdee.tdeeKcal;
  let achieved = input.weightKg;
  let iterations = 0;
  let converged = false;

  for (let i = 1; i <= 60; i++) {
    iterations = i;
    mid = 0.5 * (lo + hi);
    const sim = simulateBodyComposition(scopedInput, {
      fixedDailyIntakeKcal: mid,
      dtDays: 0.5,
      applyBehaviorVariance: false,
    });
    achieved = sim.finalWeightKg;
    if (Math.abs(achieved - clampedTarget) <= 0.01) {
      converged = true;
      break;
    }
    if (achieved < clampedTarget) {
      lo = mid;
    } else {
      hi = mid;
    }
  }

  // Re-evaluate final point at full dt=0.25 accuracy
  const finalSim = simulateBodyComposition(scopedInput, {
    fixedDailyIntakeKcal: mid,
    applyBehaviorVariance: false,
  });

  const minSafeDurationWeeks = solveMinimumSafeDurationWeeks(input, clampedTarget);

  return {
    targetWeightKg: clampedTarget,
    horizonWeeks: clampedWeeks,
    solvedIntakeKcal: mid,
    solvedDailyDeltaKcal: mid - tdee.tdeeKcal,
    achievedWeightKg: finalSim.finalWeightKg,
    minSafeIntakeKcal,
    hitSafetyFloor: mid < minSafeIntakeKcal,
    converged: converged || Math.abs(finalSim.finalWeightKg - clampedTarget) <= 0.05,
    iterations,
    minSafeDurationWeeks,
  };
}

/**
 * Estimates target weight from target body-fat % assuming lean mass changes gradually
 * via Forbes ratio (approx solved by checking weight trajectory against target BF%).
 */
export function solveDailyIntakeForTargetBodyFat(
  input: TdeeProfileInput,
  targetBodyFatPct: number,
  horizonWeeks = input.horizonWeeks
): GoalSolverResult {
  const bmr = computeBmr(input);
  const tdee = computeTdee(input, bmr.selectedKcal);
  const minSafeIntakeKcal = getMinSafeIntakeKcal(input.sex, bmr.selectedKcal);
  const clampedBf = Math.max(input.sex === "male" ? 4 : 11, Math.min(55, targetBodyFatPct));
  const clampedWeeks = Math.max(1, Math.min(MAX_SIMULATION_WEEKS, Math.round(horizonWeeks)));
  const scopedInput: TdeeProfileInput = { ...input, horizonWeeks: clampedWeeks };

  let lo = 400;
  let hi = Math.max(6000, tdee.tdeeKcal * 2.5);
  let mid = tdee.tdeeKcal;
  let achievedW = input.weightKg;
  let iterations = 0;

  for (let i = 1; i <= 60; i++) {
    iterations = i;
    mid = 0.5 * (lo + hi);
    const sim = simulateBodyComposition(scopedInput, {
      fixedDailyIntakeKcal: mid,
      dtDays: 0.5,
      applyBehaviorVariance: false,
    });
    achievedW = sim.finalWeightKg;
    if (Math.abs(sim.finalBodyFatPct - clampedBf) <= 0.05) break;
    if (sim.finalBodyFatPct < clampedBf) lo = mid;
    else hi = mid;
  }

  const finalSim = simulateBodyComposition(scopedInput, {
    fixedDailyIntakeKcal: mid,
    applyBehaviorVariance: false,
  });

  return {
    targetWeightKg: finalSim.finalWeightKg,
    horizonWeeks: clampedWeeks,
    solvedIntakeKcal: mid,
    solvedDailyDeltaKcal: mid - tdee.tdeeKcal,
    achievedWeightKg: achievedW,
    minSafeIntakeKcal,
    hitSafetyFloor: mid < minSafeIntakeKcal,
    converged: Math.abs(finalSim.finalBodyFatPct - clampedBf) <= 0.25,
    iterations,
    minSafeDurationWeeks: solveMinimumSafeDurationWeeks(input, finalSim.finalWeightKg),
  };
}

/**
 * Computes the shortest safe duration (in weeks, up to 104w) to reach targetWeightKg
 * while respecting BOTH the minimum safe intake floor (max(1500/1200, BMR, 75% TDEE))
 * and the <= 1% BW/week weight-loss rate guideline.
 * Guaranteed monotonically non-decreasing with larger weight-loss magnitudes.
 */
export function solveMinimumSafeDurationWeeks(
  input: TdeeProfileInput,
  targetWeightKg: number
): number {
  const deltaKg = targetWeightKg - input.weightKg;
  if (Math.abs(deltaKg) < 0.05) return 1;

  const bmr = computeBmr(input);
  const tdee = computeTdee(input, bmr.selectedKcal);

  if (deltaKg < 0) {
    const lossKg = Math.abs(deltaKg);
    const minByRate = Math.ceil(lossKg / (input.weightKg * SAFETY_MAX_WEEKLY_LOSS_PCT_BW));
    const minSafeIntake = Math.max(
      getMinSafeIntakeKcal(input.sex, bmr.selectedKcal),
      tdee.tdeeKcal * (1 - SAFETY_MAX_DEFICIT_TDEE_PCT)
    );

    let loW = Math.max(1, minByRate);
    let hiW = MAX_SIMULATION_WEEKS;

    // Check if even at max horizon the safe intake cannot reach targetWeightKg
    const maxHorizonSim = simulateBodyComposition(
      { ...input, horizonWeeks: hiW },
      { fixedDailyIntakeKcal: minSafeIntake, dtDays: 1, applyBehaviorVariance: false }
    );
    if (maxHorizonSim.finalWeightKg > targetWeightKg + 0.05) {
      return MAX_SIMULATION_WEEKS;
    }

    while (loW < hiW) {
      const midW = Math.floor((loW + hiW) / 2);
      const sim = simulateBodyComposition(
        { ...input, horizonWeeks: midW },
        { fixedDailyIntakeKcal: minSafeIntake, dtDays: 0.5, applyBehaviorVariance: false }
      );
      if (sim.finalWeightKg <= targetWeightKg + 0.05) {
        hiW = midW;
      } else {
        loW = midW + 1;
      }
    }
    return Math.max(minByRate, loW);
  }

  // Lean bulk guideline: ~0.5% BW/week max to limit excess fat gain
  const gainKg = deltaKg;
  const minGainWeeks = Math.ceil(gainKg / (input.weightKg * 0.005));
  return Math.max(1, Math.min(MAX_SIMULATION_WEEKS, minGainWeeks));
}
