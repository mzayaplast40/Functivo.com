import { mlToOz } from "./units";
import type { HydrationResult, TdeeProfileInput } from "./types";

/**
 * Computes daily fluid target:
 * - Baseline: 33 ml/kg body weight
 * - Exercise sweat replacement: avg daily exercise hours * sweatRateLPerHr * 1000 ml (1.0–1.2x sweat loss)
 * - Hot climate surcharge: +450 ml/day
 * - Sodium electrolyte context for prolonged heavy sweating (>60 min/day)
 */
export function computeHydration(input: TdeeProfileInput): HydrationResult {
  const baselineMl = Math.round(input.weightKg * 33);

  const avgDailyExerciseHours =
    input.exercises.reduce(
      (acc, ex) => acc + (Math.max(0, ex.minutesPerSession) / 60) * Math.max(0, ex.sessionsPerWeek),
      0
    ) / 7;

  const sweatL = avgDailyExerciseHours * Math.max(0.2, input.hydration.sweatRateLPerHr);
  const exerciseMl = Math.round(sweatL * 1000);
  const climateMl = input.hydration.hotClimate ? 450 : 0;

  const totalMl = baselineMl + exerciseMl + climateMl;
  const totalLiters = Number((totalMl / 1000).toFixed(2));
  const totalOz = Number(mlToOz(totalMl).toFixed(1));

  // Typical sweat sodium ~800-1000 mg/L; replacement context proportional to exercise sweat
  const sweatLitersPlusClimate = sweatL + (input.hydration.hotClimate ? 0.3 : 0);
  const sodiumContextMgLow = Math.round(sweatLitersPlusClimate * 500);
  const sodiumContextMgHigh = Math.round(sweatLitersPlusClimate * 1000);

  return {
    baselineMl,
    exerciseMl,
    climateMl,
    totalMl,
    totalLiters,
    totalOz,
    sodiumContextMgLow,
    sodiumContextMgHigh,
  };
}
