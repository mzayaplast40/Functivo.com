export type WalkingPaceId = "slow" | "average" | "brisk" | "custom";
export type InclineId = "flat" | "lightHill";
export type SexFactorId = "unspecified" | "male" | "female";
export type UnitSystemId = "metric" | "imperial";

export interface PacePreset {
  id: Exclude<WalkingPaceId, "custom">;
  speedKmh: number;
  speedMph: number;
  met: number;
}

/**
 * Standard Compendium of Physical Activities walking pace → MET table.
 * - slow: 2.5 mph (4.02 km/h, 1.12 m/s), MET 2.8
 * - average: 3.0 mph (4.83 km/h, 1.34 m/s), MET 3.5
 * - brisk: 4.0 mph (6.44 km/h, 1.79 m/s), MET 4.3
 */
export const PACE_PRESETS: readonly PacePreset[] = [
  { id: "slow", speedKmh: 4.02, speedMph: 2.5, met: 2.8 },
  { id: "average", speedKmh: 4.83, speedMph: 3.0, met: 3.5 },
  { id: "brisk", speedKmh: 6.44, speedMph: 4.0, met: 4.3 },
];

export const STEP_PRESETS: readonly number[] = [5000, 7500, 10000, 15000];
export const DEFAULT_DAILY_GOAL = 10000;

export const STRIDE_FACTOR_DEFAULT = 0.414;
export const STRIDE_FACTOR_MALE = 0.415;
export const STRIDE_FACTOR_FEMALE = 0.413;

export const INCLINE_MET_ADD: Record<InclineId, number> = {
  flat: 0,
  lightHill: 0.8,
};

export const KCAL_PER_KG_FAT = 7700;
export const KM_PER_MILE = 1.609344;
export const LB_PER_KG = 2.20462262;
export const CM_PER_INCH = 2.54;
export const METERS_PER_FOOT = 0.3048;

export const STEPS_LIMITS = {
  minSteps: 0,
  maxSteps: 100000,
  minGoal: 1000,
  maxGoal: 50000,
  minWeightKg: 25,
  maxWeightKg: 300,
  minHeightCm: 100,
  maxHeightCm: 250,
  minAge: 10,
  maxAge: 110,
  minCustomSpeedKmh: 1.5,
  maxCustomSpeedKmh: 12.0,
  minCustomStrideCm: 30,
  maxCustomStrideCm: 160,
} as const;
