/**
 * Data-driven Daily Water Intake configuration.
 *
 * Single documented estimation method:
 *   Drinkable Base = weight(kg) * 33 mL
 *   + Exercise Add-on = (exerciseMinutes / 30) * EXERCISE_ML_PER_30_MIN[intensity]
 *   + Climate Add-on = CLIMATE_ADD_ML[climate]
 *   + Altitude Add-on = highAltitude ? ALTITUDE_ADD_ML : 0
 *   + Life-stage Add-on = LIFE_STAGE_ADD_ML[lifeStage]
 *
 * References:
 * - US National Academies (NASEM/IOM) Dietary Reference Intakes for Water:
 *   Total water (incl. ~20% from food) ≈ 2.7 L/day women, 3.7 L/day men.
 * - Weight-based baseline (33 mL/kg) is a widely used practical adult hydration heuristic.
 * - Exercise fluid replacement scaled per 30 min of activity.
 *
 * Note: Estimates only; individual needs vary by health status, sweat rate, and medications.
 */

export type WaterIntensity = "light" | "moderate" | "hard";
export type WaterClimate = "temperate" | "warm" | "hotHumid";
export type WaterLifeStage = "none" | "pregnant" | "breastfeeding";
export type WaterSex = "female" | "male";
export type WaterAgeBand = "14_18" | "19_50" | "51_64" | "65plus";
export type WaterWeightUnit = "kg" | "lb";
export type WaterOutputUnit = "l" | "ml" | "flOz" | "cups" | "bottles";
export type CupStandard = "metric240" | "us8oz";

export const WATER_METHOD_ID = "weight33ml-additive-v1";

export const WATER_CONFIG = {
  baseMlPerKg: 33,
  exerciseMlPer30Min: {
    light: 250,
    moderate: 350,
    hard: 500,
  } satisfies Record<WaterIntensity, number>,
  climateAddMl: {
    temperate: 0,
    warm: 500,
    hotHumid: 1000,
  } satisfies Record<WaterClimate, number>,
  altitudeAddMl: 500,
  lifeStageAddMl: {
    none: 0,
    pregnant: 300,
    breastfeeding: 700,
  } satisfies Record<WaterLifeStage, number>,
  /** Informational alcohol awareness offset (not mixed silently into base equation). */
  alcoholAwarenessMlPerCup: 150,
  /** Approximate share of total daily water obtained from food. */
  foodWaterSharePct: 20,
  /** US National Academies (IOM/NASEM) total water reference (mL/day, incl. food). */
  nasemTotalWaterRefMl: {
    female: 2700,
    male: 3700,
  } satisfies Record<WaterSex, number>,
  safeMinMl: 1000,
  cautionThresholdMl: 4500,
  safeMaxMl: 7000,
  weightMinKg: 20,
  weightMaxKg: 300,
  exerciseMin: 0,
  exerciseMax: 600,
} as const;

export const UNIT_CONSTANTS = {
  mlPerFlOz: 29.5735,
  mlPerCupMetric: 240,
  mlPerCupUs: 8 * 29.5735, // 236.588 mL
  kgPerLb: 0.45359237,
} as const;
