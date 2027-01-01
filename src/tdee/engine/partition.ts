import {
  HALL_C,
  HALL_RHO_F,
  HALL_RHO_L,
  TRAINING_PARTITION_FACTORS,
} from "./constants";
import type { TrainingStatus } from "./types";

/**
 * Forbes / Hall (2011) body-composition partitioning with training-status & sleep adjustment.
 * Returns fraction of energy imbalance stored/mobilized as fat mass f_F in [0, 1].
 * Remaining energy imbalance (1 - f_F) comes from / goes to lean mass.
 */
export function computeForbesFatFraction(params: {
  fatMassKg: number;
  isSurplus: boolean;
  trainingStatus: TrainingStatus;
  sleepHours?: number;
  mTrainingOverride?: number;
}): { fatEnergyFraction: number; leanEnergyFraction: number; effectiveC: number } {
  const safeFat = Math.max(0.5, params.fatMassKg);
  const factors = TRAINING_PARTITION_FACTORS[params.trainingStatus] ?? {
    deficitSpare: 1.0,
    surplusGain: 1.0,
  };

  // Sleep < 6h degrades nutrient partitioning (~10% more lean loss in cut / less lean gain in bulk)
  const sleepPenalty =
    params.sleepHours !== undefined && params.sleepHours < 6
      ? 1.12
      : 1.0;

  let effectiveC: number;
  if (params.isSurplus) {
    const mSur = params.mTrainingOverride ?? factors.surplusGain;
    effectiveC = (HALL_C * Math.max(0.5, mSur)) / sleepPenalty;
  } else {
    const mDef = params.mTrainingOverride ?? factors.deficitSpare;
    effectiveC = (HALL_C / Math.max(0.5, mDef)) * sleepPenalty;
  }

  const fatEnergyFraction = safeFat / (safeFat + effectiveC);
  return {
    fatEnergyFraction,
    leanEnergyFraction: 1 - fatEnergyFraction,
    effectiveC,
  };
}

export function getEnergyMassRates(fatEnergyFraction: number): {
  dFPerKcal: number;
  dLPerKcal: number;
} {
  return {
    dFPerKcal: fatEnergyFraction / HALL_RHO_F,
    dLPerKcal: (1 - fatEnergyFraction) / HALL_RHO_L,
  };
}
