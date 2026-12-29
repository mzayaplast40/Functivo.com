import {
  UNIT_CONSTANTS,
  WATER_CONFIG,
  type CupStandard,
  type WaterAgeBand,
  type WaterClimate,
  type WaterIntensity,
  type WaterLifeStage,
  type WaterOutputUnit,
  type WaterSex,
  type WaterWeightUnit,
} from "@/lib/viral/waterConfig";

export type WaterErrorKey = "invalidWeight" | "invalidExercise" | "invalidBottle";

export interface WaterInputs {
  weight: number;
  weightUnit: WaterWeightUnit;
  sex: WaterSex;
  ageBand: WaterAgeBand;
  exerciseMin: number;
  intensity: WaterIntensity;
  climate: WaterClimate;
  highAltitude: boolean;
  lifeStage: WaterLifeStage;
  alcoholCups: number;
  caffeineCups: number;
  bottleSizeMl: number;
  cupStandard: CupStandard;
  wakeMinutes: number;
  hoursAwake: number;
}

export interface SipScheduleSlot {
  minuteOfDay: number;
  slotMl: number;
  cumulativeMl: number;
}

export interface WaterSuccessResult {
  valid: true;
  weightKg: number;
  baseMl: number;
  exerciseMl: number;
  climateMl: number;
  altitudeMl: number;
  lifeStageMl: number;
  rawTargetMl: number;
  targetDrinkMl: number;
  totalFluidInclFoodMl: number;
  foodWaterMl: number;
  alcoholOffsetHintMl: number;
  wasClamped: boolean;
  showCautionBanner: boolean;
  nasemTotalRefMl: number;
  nasemDrinkRefMl: number;
  schedule: SipScheduleSlot[];
}

export interface WaterErrorResult {
  valid: false;
  error: WaterErrorKey;
}

export type WaterResult = WaterSuccessResult | WaterErrorResult;

export function toKg(weight: number, unit: WaterWeightUnit): number {
  return unit === "lb" ? weight * UNIT_CONSTANTS.kgPerLb : weight;
}

export function fromKg(weightKg: number, unit: WaterWeightUnit): number {
  return unit === "lb" ? weightKg / UNIT_CONSTANTS.kgPerLb : weightKg;
}

export function getCupMl(cupStandard: CupStandard): number {
  return cupStandard === "us8oz" ? UNIT_CONSTANTS.mlPerCupUs : UNIT_CONSTANTS.mlPerCupMetric;
}

export function convertMlToUnit(
  ml: number,
  unit: WaterOutputUnit,
  options: { cupStandard: CupStandard; bottleSizeMl: number }
): number {
  switch (unit) {
    case "ml":
      return ml;
    case "l":
      return ml / 1000;
    case "flOz":
      return ml / UNIT_CONSTANTS.mlPerFlOz;
    case "cups":
      return ml / getCupMl(options.cupStandard);
    case "bottles":
      return options.bottleSizeMl > 0 ? ml / options.bottleSizeMl : 0;
  }
}

export function convertUnitToMl(
  value: number,
  unit: WaterOutputUnit,
  options: { cupStandard: CupStandard; bottleSizeMl: number }
): number {
  switch (unit) {
    case "ml":
      return value;
    case "l":
      return value * 1000;
    case "flOz":
      return value * UNIT_CONSTANTS.mlPerFlOz;
    case "cups":
      return value * getCupMl(options.cupStandard);
    case "bottles":
      return value * Math.max(0, options.bottleSizeMl);
  }
}

export function computeWaterIntake(inputs: WaterInputs): WaterResult {
  const {
    weight,
    weightUnit,
    sex,
    exerciseMin,
    intensity,
    climate,
    highAltitude,
    lifeStage,
    alcoholCups,
    bottleSizeMl,
    wakeMinutes,
    hoursAwake,
  } = inputs;

  if (!Number.isFinite(weight) || weight <= 0) {
    return { valid: false, error: "invalidWeight" };
  }
  const weightKg = toKg(weight, weightUnit);
  if (weightKg < WATER_CONFIG.weightMinKg - 0.1 || weightKg > WATER_CONFIG.weightMaxKg + 0.1) {
    return { valid: false, error: "invalidWeight" };
  }
  if (
    !Number.isFinite(exerciseMin) ||
    exerciseMin < WATER_CONFIG.exerciseMin ||
    exerciseMin > WATER_CONFIG.exerciseMax
  ) {
    return { valid: false, error: "invalidExercise" };
  }
  if (!Number.isFinite(bottleSizeMl) || bottleSizeMl < 50 || bottleSizeMl > 5000) {
    return { valid: false, error: "invalidBottle" };
  }

  const baseMl = Math.round(weightKg * WATER_CONFIG.baseMlPerKg);
  const exerciseMl = Math.round(
    (exerciseMin / 30) * WATER_CONFIG.exerciseMlPer30Min[intensity]
  );
  const climateMl = WATER_CONFIG.climateAddMl[climate];
  const altitudeMl = highAltitude ? WATER_CONFIG.altitudeAddMl : 0;
  const effectiveStage: WaterLifeStage = sex === "female" ? lifeStage : "none";
  const lifeStageMl = WATER_CONFIG.lifeStageAddMl[effectiveStage];

  const rawTargetMl = baseMl + exerciseMl + climateMl + altitudeMl + lifeStageMl;
  const clampedTarget = Math.min(
    WATER_CONFIG.safeMaxMl,
    Math.max(WATER_CONFIG.safeMinMl, rawTargetMl)
  );
  const wasClamped = clampedTarget !== rawTargetMl;
  const showCautionBanner =
    rawTargetMl >= WATER_CONFIG.cautionThresholdMl || wasClamped || exerciseMin >= 180;

  // Estimate total fluid intake assuming drinkable water ≈ 80% and food ≈ 20%
  const drinkShare = 1 - WATER_CONFIG.foodWaterSharePct / 100;
  const totalFluidInclFoodMl = Math.round(clampedTarget / drinkShare);
  const foodWaterMl = totalFluidInclFoodMl - clampedTarget;

  const safeAlcohol = Math.max(0, Number.isFinite(alcoholCups) ? Math.floor(alcoholCups) : 0);
  const alcoholOffsetHintMl = safeAlcohol * WATER_CONFIG.alcoholAwarenessMlPerCup;

  const nasemTotalRefMl = WATER_CONFIG.nasemTotalWaterRefMl[sex];
  const nasemDrinkRefMl = Math.round(nasemTotalRefMl * drinkShare);

  // Build evenly spaced sipping schedule across waking hours
  const safeHours = Math.min(20, Math.max(8, Math.round(Number.isFinite(hoursAwake) ? hoursAwake : 16)));
  const slotCount = Math.min(10, Math.max(6, Math.round(safeHours / 2)));
  const intervalMin = (safeHours * 60) / slotCount;
  const perSlotBase = Math.floor(clampedTarget / slotCount);
  let remainder = clampedTarget - perSlotBase * slotCount;

  const schedule: SipScheduleSlot[] = [];
  let running = 0;
  for (let i = 0; i < slotCount; i++) {
    const slotMl = perSlotBase + (remainder > 0 ? 1 : 0);
    if (remainder > 0) remainder -= 1;
    running += slotMl;
    const min = ((Math.round(wakeMinutes + i * intervalMin) % 1440) + 1440) % 1440;
    schedule.push({ minuteOfDay: min, slotMl, cumulativeMl: running });
  }

  return {
    valid: true,
    weightKg,
    baseMl,
    exerciseMl,
    climateMl,
    altitudeMl,
    lifeStageMl,
    rawTargetMl,
    targetDrinkMl: clampedTarget,
    totalFluidInclFoodMl,
    foodWaterMl,
    alcoholOffsetHintMl,
    wasClamped,
    showCautionBanner,
    nasemTotalRefMl,
    nasemDrinkRefMl,
    schedule,
  };
}

export const QUICK_LOG_PRESETS_ML = [150, 250, 330, 500] as const;

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
