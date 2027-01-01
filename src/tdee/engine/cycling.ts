import { KCAL_PER_G_CARB, KCAL_PER_G_FAT, KCAL_PER_G_PROTEIN } from "./constants";
import type { CyclingSplit, MacroTargets } from "./types";

/**
 * Splits weekly energy intake across training days vs rest days while keeping
 * (N_train * trainingDayKcal + (7 - N_train) * restDayKcal) / 7 === weeklyAverageKcal EXACTLY.
 * Holds protein and fat steady and shifts energy predominantly via carbohydrates.
 */
export function computeCalorieCarbCycling(params: {
  weeklyAverageKcal: number;
  trainingDaysPerWeek: number;
  trainingDayBoostPct: number; // e.g., 15 -> +15% on training days
  baseMacros: MacroTargets;
}): CyclingSplit {
  const nTrain = Math.min(6, Math.max(1, Math.round(params.trainingDaysPerWeek)));
  const nRest = 7 - nTrain;
  const avg = Math.max(400, params.weeklyAverageKcal);
  const boostFrac = Math.max(0, Math.min(0.4, params.trainingDayBoostPct / 100));

  if (boostFrac === 0 || nTrain === 0 || nRest === 0) {
    const same = {
      proteinG: params.baseMacros.proteinG,
      carbsG: params.baseMacros.carbsG,
      fatG: params.baseMacros.fatG,
    };
    return {
      trainingDaysPerWeek: nTrain,
      restDaysPerWeek: nRest,
      weeklyAverageKcal: avg,
      trainingDayKcal: avg,
      restDayKcal: avg,
      trainingDayMacros: same,
      restDayMacros: { ...same },
    };
  }

  let trainingDayKcal = avg * (1 + boostFrac);
  let restDayKcal = (7 * avg - nTrain * trainingDayKcal) / nRest;

  // Ensure rest day never collapses below protein + fat floor calories
  const minRestKcal = Math.max(
    params.baseMacros.proteinG * KCAL_PER_G_PROTEIN +
      params.baseMacros.fatG * KCAL_PER_G_FAT,
    avg * 0.65
  );
  if (restDayKcal < minRestKcal) {
    restDayKcal = minRestKcal;
    trainingDayKcal = (7 * avg - nRest * restDayKcal) / nTrain;
  }

  const fixedNonCarbKcal =
    params.baseMacros.proteinG * KCAL_PER_G_PROTEIN +
    params.baseMacros.fatG * KCAL_PER_G_FAT;

  const trainCarbsG = Math.max(0, (trainingDayKcal - fixedNonCarbKcal) / KCAL_PER_G_CARB);
  const restCarbsG = Math.max(0, (restDayKcal - fixedNonCarbKcal) / KCAL_PER_G_CARB);

  return {
    trainingDaysPerWeek: nTrain,
    restDaysPerWeek: nRest,
    weeklyAverageKcal: (nTrain * trainingDayKcal + nRest * restDayKcal) / 7,
    trainingDayKcal,
    restDayKcal,
    trainingDayMacros: {
      proteinG: params.baseMacros.proteinG,
      carbsG: trainCarbsG,
      fatG: params.baseMacros.fatG,
    },
    restDayMacros: {
      proteinG: params.baseMacros.proteinG,
      carbsG: restCarbsG,
      fatG: params.baseMacros.fatG,
    },
  };
}
