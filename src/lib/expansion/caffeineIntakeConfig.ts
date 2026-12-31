export type CaffeinePresetId =
  | "espresso"
  | "brewedCoffee"
  | "blackTea"
  | "cola"
  | "energyDrink"
  | "greenTea"
  | "custom";

export interface CaffeinePreset {
  id: CaffeinePresetId;
  mg: number;
  servingMl: number;
  defaultTime: string; // HH:MM
}

export const CAFFEINE_PRESETS: readonly CaffeinePreset[] = [
  { id: "espresso", mg: 63, servingMl: 30, defaultTime: "08:00" },
  { id: "brewedCoffee", mg: 95, servingMl: 240, defaultTime: "08:30" },
  { id: "blackTea", mg: 47, servingMl: 240, defaultTime: "11:00" },
  { id: "cola", mg: 34, servingMl: 355, defaultTime: "13:00" },
  { id: "energyDrink", mg: 80, servingMl: 250, defaultTime: "15:00" },
  { id: "greenTea", mg: 28, servingMl: 240, defaultTime: "16:00" },
];

export type HalfLifePresetId = "fast" | "average" | "slow";

export interface HalfLifePreset {
  id: HalfLifePresetId;
  hours: number;
}

export const HALF_LIFE_PRESETS: readonly HalfLifePreset[] = [
  { id: "fast", hours: 3.5 },
  { id: "average", hours: 5.0 },
  { id: "slow", hours: 7.0 },
];

export const FDA_DAILY_LIMIT_MG = 400;
export const DEFAULT_HALF_LIFE_HOURS = 5.0;
export const DEFAULT_BEDTIME = "22:30";
export const DEFAULT_SLEEP_THRESHOLD_MG = 50;
export const DEFAULT_ABSORPTION_LAG_HOURS = 0.5;
export const ABSORPTION_LAG_OPTIONS: readonly number[] = [0.5, 0.75];
export const TIMELINE_HOURS = 48;
export const TIMELINE_STEP_HOURS = 0.25; // 15-minute resolution

export const MIN_HALF_LIFE_HOURS = 1.5;
export const MAX_HALF_LIFE_HOURS = 12;
export const MIN_DOSE_MG = 1;
export const MAX_DOSE_MG = 1000;
export const MAX_DOSES = 20;
export const MIN_THRESHOLD_MG = 5;
export const MAX_THRESHOLD_MG = 300;
export const MIN_WEIGHT_KG = 20;
export const MAX_WEIGHT_KG = 300;
export const LB_TO_KG = 0.45359237;

export const CAFFEINE_LIMITS = {
  minHalfLife: MIN_HALF_LIFE_HOURS,
  maxHalfLife: MAX_HALF_LIFE_HOURS,
  minDoseMg: MIN_DOSE_MG,
  maxDoseMg: MAX_DOSE_MG,
  maxDoses: MAX_DOSES,
  minThresholdMg: MIN_THRESHOLD_MG,
  maxThresholdMg: MAX_THRESHOLD_MG,
  minWeightKg: MIN_WEIGHT_KG,
  maxWeightKg: MAX_WEIGHT_KG,
} as const;
