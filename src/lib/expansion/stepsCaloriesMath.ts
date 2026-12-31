import {
  CM_PER_INCH,
  DEFAULT_DAILY_GOAL,
  INCLINE_MET_ADD,
  KCAL_PER_KG_FAT,
  KM_PER_MILE,
  LB_PER_KG,
  PACE_PRESETS,
  STRIDE_FACTOR_DEFAULT,
  STRIDE_FACTOR_FEMALE,
  STRIDE_FACTOR_MALE,
  type InclineId,
  type SexFactorId,
  type UnitSystemId,
  type WalkingPaceId,
} from "./stepsCaloriesConfig";

export interface StepsScenarioInput {
  steps: number;
  dailyGoal: number;
  unitSystem: UnitSystemId;
  weightKg: number; // always stored internally in metric for reliable cross-unit deltas
  heightCm: number;
  sex: SexFactorId;
  age: number;
  pace: WalkingPaceId;
  customSpeedKmh: number;
  customStrideEnabled: boolean;
  customStrideCm: number;
  incline: InclineId;
}

export interface StepLadderPoint {
  steps: number;
  distanceKm: number;
  distanceMi: number;
  grossKcal: number;
  netKcal: number;
  activeMinutes: number;
}

export interface WeeklyProjectionPoint {
  day: number; // 1..7
  cumulativeSteps: number;
  cumulativeDistanceKm: number;
  cumulativeGrossKcal: number;
  cumulativeNetKcal: number;
}

export interface StepsCalculationResult {
  steps: number;
  dailyGoal: number;
  goalProgressPct: number;
  strideMeters: number;
  strideInches: number;
  distanceKm: number;
  distanceMi: number;
  speedKmh: number;
  speedMph: number;
  baseMet: number;
  effectiveMet: number;
  timeHours: number;
  activeMinutes: number;
  grossKcal: number;
  netKcal: number;
  kcalPer1000Steps: number;
  netKcalPer1000Steps: number;
  weeklyGrossKcal: number;
  weeklyNetKcal: number;
  monthlyGrossKcal: number;
  monthlyNetKcal: number;
  yearlyGrossKcal: number;
  yearlyNetKcal: number;
  weeklyFatLossKg: number;
  monthlyFatLossKg: number;
  yearlyFatLossKg: number;
  weeklyFatLossLb: number;
  monthlyFatLossLb: number;
  yearlyFatLossLb: number;
  weeklyDistanceKm: number;
  monthlyDistanceKm: number;
  yearlyDistanceKm: number;
  stepLadder: StepLadderPoint[];
  weeklySeries: WeeklyProjectionPoint[];
}

export function kgToLb(kg: number): number {
  return kg * LB_PER_KG;
}

export function lbToKg(lb: number): number {
  return lb / LB_PER_KG;
}

export function cmToInches(cm: number): number {
  return cm / CM_PER_INCH;
}

export function inchesToCm(inches: number): number {
  return inches * CM_PER_INCH;
}

export function kmhToMph(kmh: number): number {
  return kmh / KM_PER_MILE;
}

export function mphToKmh(mph: number): number {
  return mph * KM_PER_MILE;
}

export function getStrideFactor(sex: SexFactorId): number {
  if (sex === "male") return STRIDE_FACTOR_MALE;
  if (sex === "female") return STRIDE_FACTOR_FEMALE;
  return STRIDE_FACTOR_DEFAULT;
}

/**
 * Piecewise-linear interpolation of Compendium MET values for custom walking/jogging speeds (km/h).
 */
export function speedToMet(speedKmh: number): number {
  const s = Math.max(1.5, Math.min(12, speedKmh));
  if (s <= 3.22) return 2.0 + ((s - 1.5) / (3.22 - 1.5)) * 0.3;
  if (s <= 4.02) return 2.3 + ((s - 3.22) / (4.02 - 3.22)) * 0.5;
  if (s <= 4.83) return 2.8 + ((s - 4.02) / (4.83 - 4.02)) * 0.7;
  if (s <= 5.63) return 3.5 + ((s - 4.83) / (5.63 - 4.83)) * 0.4;
  if (s <= 6.44) return 3.9 + ((s - 5.63) / (6.44 - 5.63)) * 0.4;
  if (s <= 8.05) return 4.3 + ((s - 6.44) / (8.05 - 6.44)) * 3.7;
  return 8.0 + (s - 8.05) * 0.9;
}

export function resolvePaceMetrics(pace: WalkingPaceId, customSpeedKmh: number): { speedKmh: number; baseMet: number } {
  if (pace === "custom") {
    const safeSpeed = Number.isFinite(customSpeedKmh) && customSpeedKmh > 0 ? customSpeedKmh : 4.83;
    return { speedKmh: safeSpeed, baseMet: speedToMet(safeSpeed) };
  }
  const preset = PACE_PRESETS.find((p) => p.id === pace) ?? PACE_PRESETS[1];
  return { speedKmh: preset.speedKmh, baseMet: preset.met };
}

export function calculateStepsCalories(input: StepsScenarioInput): StepsCalculationResult {
  const steps = Math.max(0, Number.isFinite(input.steps) ? Math.round(input.steps) : 0);
  const dailyGoal = Math.max(1, Number.isFinite(input.dailyGoal) ? Math.round(input.dailyGoal) : DEFAULT_DAILY_GOAL);
  const weightKg = Math.max(1, Number.isFinite(input.weightKg) ? input.weightKg : 70);
  const heightCm = Math.max(50, Number.isFinite(input.heightCm) ? input.heightCm : 170);

  const strideMeters =
    input.customStrideEnabled && Number.isFinite(input.customStrideCm) && input.customStrideCm > 0
      ? input.customStrideCm / 100
      : (heightCm / 100) * getStrideFactor(input.sex);

  const strideInches = (strideMeters * 100) / CM_PER_INCH;
  const distanceKm = (steps * strideMeters) / 1000;
  const distanceMi = distanceKm / KM_PER_MILE;

  const { speedKmh, baseMet } = resolvePaceMetrics(input.pace, input.customSpeedKmh);
  const speedMph = speedKmh / KM_PER_MILE;
  const effectiveMet = baseMet + (INCLINE_MET_ADD[input.incline] ?? 0);

  const timeHours = speedKmh > 0 ? distanceKm / speedKmh : 0;
  const activeMinutes = timeHours * 60;

  // Standard Compendium/ACSM simplified formula:
  // Gross kcal = MET * weight(kg) * time(hours)
  // Net kcal (above resting) = (MET - 1) * weight(kg) * time(hours)
  const grossKcal = effectiveMet * weightKg * timeHours;
  const netKcal = Math.max(0, (effectiveMet - 1) * weightKg * timeHours);

  const kcalPer1000Steps = steps > 0 ? (grossKcal / steps) * 1000 : (effectiveMet * weightKg * (strideMeters / speedKmh));
  const netKcalPer1000Steps =
    steps > 0 ? (netKcal / steps) * 1000 : Math.max(0, (effectiveMet - 1) * weightKg * (strideMeters / speedKmh));

  const goalProgressPct = (steps / dailyGoal) * 100;

  const weeklyGrossKcal = grossKcal * 7;
  const weeklyNetKcal = netKcal * 7;
  const monthlyGrossKcal = grossKcal * 30;
  const monthlyNetKcal = netKcal * 30;
  const yearlyGrossKcal = grossKcal * 365;
  const yearlyNetKcal = netKcal * 365;

  const weeklyFatLossKg = weeklyNetKcal / KCAL_PER_KG_FAT;
  const monthlyFatLossKg = monthlyNetKcal / KCAL_PER_KG_FAT;
  const yearlyFatLossKg = yearlyNetKcal / KCAL_PER_KG_FAT;

  const weeklyFatLossLb = kgToLb(weeklyFatLossKg);
  const monthlyFatLossLb = kgToLb(monthlyFatLossKg);
  const yearlyFatLossLb = kgToLb(yearlyFatLossKg);

  const weeklyDistanceKm = distanceKm * 7;
  const monthlyDistanceKm = distanceKm * 30;
  const yearlyDistanceKm = distanceKm * 365;

  // Step-ladder series (0 → 2x goal in 1,000-step increments, capped for clean charts)
  const maxLadderSteps = Math.min(100000, Math.max(20000, dailyGoal * 2, Math.ceil(steps / 1000) * 1000));
  const stepIncrement = maxLadderSteps > 40000 ? 2000 : 1000;
  const stepLadder: StepLadderPoint[] = [];
  for (let s = 0; s <= maxLadderSteps; s += stepIncrement) {
    const dKm = (s * strideMeters) / 1000;
    const tH = speedKmh > 0 ? dKm / speedKmh : 0;
    stepLadder.push({
      steps: s,
      distanceKm: dKm,
      distanceMi: dKm / KM_PER_MILE,
      grossKcal: effectiveMet * weightKg * tH,
      netKcal: Math.max(0, (effectiveMet - 1) * weightKg * tH),
      activeMinutes: tH * 60,
    });
  }

  // Weekly cumulative series (Days 1–7)
  const weeklySeries: WeeklyProjectionPoint[] = [1, 2, 3, 4, 5, 6, 7].map((day) => ({
    day,
    cumulativeSteps: steps * day,
    cumulativeDistanceKm: distanceKm * day,
    cumulativeGrossKcal: grossKcal * day,
    cumulativeNetKcal: netKcal * day,
  }));

  return {
    steps,
    dailyGoal,
    goalProgressPct,
    strideMeters,
    strideInches,
    distanceKm,
    distanceMi,
    speedKmh,
    speedMph,
    baseMet,
    effectiveMet,
    timeHours,
    activeMinutes,
    grossKcal,
    netKcal,
    kcalPer1000Steps,
    netKcalPer1000Steps,
    weeklyGrossKcal,
    weeklyNetKcal,
    monthlyGrossKcal,
    monthlyNetKcal,
    yearlyGrossKcal,
    yearlyNetKcal,
    weeklyFatLossKg,
    monthlyFatLossKg,
    yearlyFatLossKg,
    weeklyFatLossLb,
    monthlyFatLossLb,
    yearlyFatLossLb,
    weeklyDistanceKm,
    monthlyDistanceKm,
    yearlyDistanceKm,
    stepLadder,
    weeklySeries,
  };
}

export function createDefaultStepsScenarioA(): StepsScenarioInput {
  return {
    steps: 10000,
    dailyGoal: DEFAULT_DAILY_GOAL,
    unitSystem: "metric",
    weightKg: 70,
    heightCm: 170,
    sex: "unspecified",
    age: 32,
    pace: "average",
    customSpeedKmh: 4.83,
    customStrideEnabled: false,
    customStrideCm: 70.4,
    incline: "flat",
  };
}

export function createDefaultStepsScenarioB(): StepsScenarioInput {
  return {
    steps: 15000,
    dailyGoal: DEFAULT_DAILY_GOAL,
    unitSystem: "metric",
    weightKg: 70,
    heightCm: 170,
    sex: "unspecified",
    age: 32,
    pace: "brisk",
    customSpeedKmh: 6.44,
    customStrideEnabled: false,
    customStrideCm: 70.4,
    incline: "lightHill",
  };
}
