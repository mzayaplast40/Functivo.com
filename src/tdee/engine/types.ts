export type UnitSystem = "metric" | "imperial";
export type BiologicalSex = "male" | "female";
export type BmrEquation =
  | "mifflin"
  | "harrisRevised"
  | "harrisOriginal"
  | "katch"
  | "cunningham";
export type OccupationLevel = "desk" | "light" | "moderate" | "heavy";
export type TrainingStatus = "sedentary" | "novice" | "intermediate" | "advanced";
export type GoalMode = "lose" | "maintain" | "recomp" | "gain";
export type TargetMode = "rate" | "targetWeight" | "targetBodyFat";
export type MacroPresetId = "balanced" | "highProtein" | "athletic" | "lowerCarb" | "custom";

export interface ExerciseEntry {
  id: string;
  labelKey: string;
  customLabel?: string;
  met: number;
  minutesPerSession: number;
  sessionsPerWeek: number;
  isResistance: boolean;
}

export interface SpecialConditionFlags {
  pregnant: boolean;
  breastfeeding: boolean;
  eatingDisorderHistory: boolean;
  medicalCondition: boolean;
}

export interface MacroConfig {
  preset: MacroPresetId;
  proteinPct: number;
  carbPct: number;
  fatPct: number;
  useProteinAnchor: boolean;
  proteinGramsPerKg: number;
  anchorToLeanMass: boolean;
  fatFloorGramsPerKg: number;
  trainingDayCalorieBoostPct: number; // e.g., +15% on training days, reduced on rest days to keep weekly avg exact
  mealsPerDay: 3 | 4 | 5;
  includeCreatineNote: boolean;
}

export interface HydrationConfig {
  sweatRateLPerHr: number;
  hotClimate: boolean;
}

export interface TdeeProfileInput {
  unitSystem: UnitSystem;
  sex: BiologicalSex;
  age: number;
  heightCm: number;
  weightKg: number;
  bodyFatPct: number | null; // null if unknown
  leanMassOverrideKg: number | null;
  sleepHours: number;
  bmrEquation: BmrEquation;
  occupation: OccupationLevel;
  dailySteps: number;
  exercises: ExerciseEntry[];
  trainingStatus: TrainingStatus;
  goalMode: GoalMode;
  targetMode: TargetMode;
  dailyCalorieDeltaKcal: number; // negative for cut, positive for bulk, 0 for maintain
  targetWeightKg: number;
  targetBodyFatPct: number;
  horizonWeeks: number; // 1..104
  adherencePct: number; // 50..100
  weekendCalorieDeltaKcal: number; // extra kcal per weekend day (Sat/Sun)
  macros: MacroConfig;
  hydration: HydrationConfig;
  conditions: SpecialConditionFlags;
  /** Optional internal override for deterministic unit-test verification */
  mTrainingOverride?: number;
}

export type ValidationSeverity = "block" | "error" | "warn";

export interface ValidationIssue {
  code:
    | "AGE_UNDER_18"
    | "PREGNANCY_BLOCK"
    | "BREASTFEEDING_BLOCK"
    | "ED_HISTORY_BLOCK"
    | "INVALID_AGE"
    | "INVALID_HEIGHT"
    | "INVALID_WEIGHT"
    | "INVALID_BODY_FAT"
    | "UNKNOWN_BF_KATCH_CUNNINGHAM"
    | "DEFICIT_TOO_AGGRESSIVE"
    | "WEEKLY_LOSS_TOO_FAST"
    | "INTAKE_BELOW_SAFE_FLOOR"
    | "ESSENTIAL_FAT_RISK"
    | "LOW_SLEEP"
    | "LOW_PROTEIN_CUT"
    | "FAT_BELOW_FLOOR"
    | "CARB_CONFLICT";
  severity: ValidationSeverity;
  meta?: Record<string, number | string>;
}

export interface BmrEquationResult {
  equation: BmrEquation;
  kcal: number | null;
  requiresBodyFat: boolean;
  sourceNote?: string;
}

export interface BmrSummary {
  selectedEquation: BmrEquation;
  selectedKcal: number;
  leanMassKg: number;
  fatMassKg: number;
  leanMassSource: "measured" | "override" | "estimated";
  estimatedBodyFatDeurenbergPct: number;
  comparisons: BmrEquationResult[];
}

export interface TdeeBreakdownResult {
  bmrKcal: number;
  occNeatKcal: number;
  stepsKcal: number;
  stepsDistanceKm: number;
  eatKcal: number;
  tefKcal: number;
  tefFraction: number;
  tdeeKcal: number;
  bandLowKcal: number;
  bandHighKcal: number;
  pal: number;
}

export interface SimulationPoint {
  day: number;
  week: number;
  weightKg: number;
  fatMassKg: number;
  leanMassKg: number;
  bodyFatPct: number;
  bmrKcal: number;
  tdeeKcal: number;
  intakeKcal: number;
  energyBalanceKcal: number;
  adaptiveThermogenesisKcal: number;
  bandLowKg: number;
  bandHighKg: number;
}

export interface SimulationResult {
  points: SimulationPoint[];
  weeklyPoints: SimulationPoint[];
  initialWeightKg: number;
  finalWeightKg: number;
  finalFatMassKg: number;
  finalLeanMassKg: number;
  finalBodyFatPct: number;
  weightChangeKg: number;
  fatChangeKg: number;
  leanChangeKg: number;
  finalTdeeKcal: number;
  finalAdaptiveThermogenesisKcal: number;
  hitEssentialFatFloor: boolean;
  hitCalorieSafetyFloor: boolean;
  bandFinalLowKg: number;
  bandFinalHighKg: number;
}

export interface GoalSolverResult {
  targetWeightKg: number;
  horizonWeeks: number;
  solvedIntakeKcal: number;
  solvedDailyDeltaKcal: number;
  achievedWeightKg: number;
  minSafeIntakeKcal: number;
  hitSafetyFloor: boolean;
  converged: boolean;
  iterations: number;
  minSafeDurationWeeks: number;
}

export interface MacroTargets {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  proteinKcal: number;
  carbKcal: number;
  fatKcal: number;
  proteinShare: number;
  carbShare: number;
  fatShare: number;
  fiberG: number;
  tefFraction: number;
  carbConflict: boolean;
  proteinFloorG: number;
  fatFloorG: number;
  perMeal: {
    meals: number;
    proteinPerMealG: number;
    carbsPreWorkoutG: number;
    carbsPostWorkoutG: number;
    carbsOtherMealG: number;
    fatPerMealG: number;
  };
  creatine: {
    maintenanceGramsLow: number;
    maintenanceGramsHigh: number;
    transientWaterShiftPctLow: number;
    transientWaterShiftPctHigh: number;
  };
}

export interface CyclingSplit {
  trainingDaysPerWeek: number;
  restDaysPerWeek: number;
  weeklyAverageKcal: number;
  trainingDayKcal: number;
  restDayKcal: number;
  trainingDayMacros: { proteinG: number; carbsG: number; fatG: number };
  restDayMacros: { proteinG: number; carbsG: number; fatG: number };
}

export interface HydrationResult {
  baselineMl: number;
  exerciseMl: number;
  climateMl: number;
  totalMl: number;
  totalLiters: number;
  totalOz: number;
  sodiumContextMgLow: number;
  sodiumContextMgHigh: number;
}

export interface SensitivityDriver {
  id:
    | "adherence"
    | "intake"
    | "steps"
    | "exercise"
    | "sleep"
    | "partition";
  lowWeightKg: number;
  highWeightKg: number;
  baseWeightKg: number;
  swingKg: number;
}

export interface TdeeInsight {
  id: string;
  severity: "info" | "success" | "warn" | "danger";
  metrics: Record<string, string | number>;
}
