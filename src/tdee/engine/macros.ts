import {
  KCAL_PER_G_CARB,
  KCAL_PER_G_FAT,
  KCAL_PER_G_PROTEIN,
  MACRO_PRESETS,
} from "./constants";
import { computeTefFraction } from "./tef";
import type { MacroConfig, MacroTargets } from "./types";

export function computeMacroTargets(params: {
  targetCalories: number;
  weightKg: number;
  leanMassKg: number;
  isDeficit: boolean;
  config: MacroConfig;
}): MacroTargets {
  const calories = Math.max(400, params.targetCalories);
  const { config, weightKg, leanMassKg, isDeficit } = params;

  const proteinFloorG = (isDeficit ? 1.6 : 1.2) * weightKg;
  const fatFloorG = Math.max(20, config.fatFloorGramsPerKg * weightKg);

  let proteinG: number;
  let fatG: number;
  let carbsG: number;
  let carbConflict = false;

  if (config.useProteinAnchor) {
    const refMass = config.anchorToLeanMass ? leanMassKg : weightKg;
    proteinG = Math.max(20, config.proteinGramsPerKg * refMass);
    const proteinKcal = proteinG * KCAL_PER_G_PROTEIN;

    // Respect explicit fat % share unless below fat floor
    const presetFatPct =
      config.preset !== "custom"
        ? MACRO_PRESETS[config.preset].fatPct
        : config.fatPct;
    const rawFatG = (calories * (presetFatPct / 100)) / KCAL_PER_G_FAT;
    fatG = Math.max(fatFloorG, rawFatG);
    const fatKcal = fatG * KCAL_PER_G_FAT;

    const remainingForCarbsKcal = calories - proteinKcal - fatKcal;
    if (remainingForCarbsKcal < 0) {
      carbConflict = true;
      carbsG = 0;
    } else {
      carbsG = remainingForCarbsKcal / KCAL_PER_G_CARB;
    }
  } else {
    const base =
      config.preset !== "custom" ? MACRO_PRESETS[config.preset] : config;
    const sum = Math.max(1, base.proteinPct + base.carbPct + base.fatPct);
    const pFrac = base.proteinPct / sum;
    const cFrac = base.carbPct / sum;
    const fFrac = base.fatPct / sum;

    proteinG = (calories * pFrac) / KCAL_PER_G_PROTEIN;
    carbsG = (calories * cFrac) / KCAL_PER_G_CARB;
    fatG = (calories * fFrac) / KCAL_PER_G_FAT;

    // If user fat falls below minimum hormone floor, warn (do not silently override preset percentages)
    if (proteinG * KCAL_PER_G_PROTEIN + fatFloorG * KCAL_PER_G_FAT > calories) {
      carbConflict = true;
    }
  }

  const proteinKcal = proteinG * KCAL_PER_G_PROTEIN;
  const carbKcal = carbsG * KCAL_PER_G_CARB;
  const fatKcal = fatG * KCAL_PER_G_FAT;
  const totalMacroKcal = Math.max(1, proteinKcal + carbKcal + fatKcal);

  const proteinShare = proteinKcal / totalMacroKcal;
  const carbShare = carbKcal / totalMacroKcal;
  const fatShare = fatKcal / totalMacroKcal;
  const tefFraction = computeTefFraction(proteinShare, carbShare, fatShare);

  // Evidence-based fiber guideline: 14 g per 1,000 kcal
  const fiberG = Math.max(15, Math.round((calories / 1000) * 14));

  // Meal timing helper (splits protein & fat evenly, biases carbs toward pre/post workout)
  const meals = config.mealsPerDay;
  const proteinPerMealG = proteinG / meals;
  const fatPerMealG = fatG / meals;
  const carbsPreWorkoutG = carbsG * 0.35;
  const carbsPostWorkoutG = carbsG * 0.35;
  const remainingMeals = Math.max(1, meals - 2);
  const carbsOtherMealG = (carbsG * 0.3) / remainingMeals;

  return {
    calories,
    proteinG,
    carbsG,
    fatG,
    proteinKcal,
    carbKcal,
    fatKcal,
    proteinShare,
    carbShare,
    fatShare,
    fiberG,
    tefFraction,
    carbConflict,
    proteinFloorG,
    fatFloorG,
    perMeal: {
      meals,
      proteinPerMealG,
      carbsPreWorkoutG,
      carbsPostWorkoutG,
      carbsOtherMealG,
      fatPerMealG,
    },
    creatine: {
      maintenanceGramsLow: Number((weightKg * 0.03).toFixed(1)),
      maintenanceGramsHigh: Number(Math.max(3, weightKg * 0.05).toFixed(1)),
      transientWaterShiftPctLow: 1.0,
      transientWaterShiftPctHigh: 2.0,
    },
  };
}
