import type {
  BmrEquation,
  MacroPresetId,
  OccupationLevel,
  TdeeProfileInput,
  TrainingStatus,
} from "./types";

// Exact SI / Imperial unit conversion constants
export const IN_TO_CM = 2.54;
export const FT_TO_IN = 12;
export const LB_TO_KG = 0.45359237;
export const OZ_TO_ML = 29.5735295625;

// Macronutrient energy & thermic effect constants
export const KCAL_PER_G_PROTEIN = 4;
export const KCAL_PER_G_CARB = 4;
export const KCAL_PER_G_FAT = 9;
export const KCAL_PER_G_ALCOHOL = 7;

export const TEF_PROTEIN = 0.25;
export const TEF_CARB = 0.07;
export const TEF_FAT = 0.02;
export const TEF_ALCOHOL = 0.1;

// Hall (2011) Dynamic Two-Compartment Body Composition Model constants
export const HALL_RHO_F = 9400; // kcal / kg fat tissue
export const HALL_RHO_L = 1800; // kcal / kg lean tissue
export const HALL_ETA_F = 180; // kcal / kg synthesis/turnover cost fat
export const HALL_ETA_L = 230; // kcal / kg synthesis/turnover cost lean
export const HALL_GAMMA_F = 3.2; // kcal / kg / d resting fat tissue rate
export const HALL_GAMMA_L = 22; // kcal / kg / d resting lean tissue rate
export const HALL_BETA_AT = 0.14; // adaptive thermogenesis coefficient
export const FORBES_C_MASS = 10.4; // kg Forbes parameter (dL/dF = 10.4 / F)
export const HALL_C = FORBES_C_MASS * (HALL_RHO_L / HALL_RHO_F); // ~1.99148936 kg

// Predictive TDEE ±10% individual variability band
export const TDEE_UNCERTAINTY_PCT = 0.1;

// Stride length fraction of standing height (m)
export const STEP_LENGTH_HEIGHT_RATIO = 0.415;
export const STEP_LENGTH_HEIGHT_RATIO_FEMALE = 0.413;
export const STEP_KCAL_PER_KG_KM = 0.5;

// Occupational NEAT fraction of BMR
export const OCCUPATION_NEAT_FRACTIONS: Record<OccupationLevel, number> = {
  desk: 0.05,
  light: 0.1,
  moderate: 0.2,
  heavy: 0.3,
};

// Resistance training partitioning modifiers
// deficitSpare divides HALL_C (preserving lean tissue in a cut)
// surplusGain multiplies HALL_C (directing extra surplus to lean hypertrophy)
export const TRAINING_PARTITION_FACTORS: Record<
  TrainingStatus,
  { deficitSpare: number; surplusGain: number }
> = {
  sedentary: { deficitSpare: 1.0, surplusGain: 1.0 },
  novice: { deficitSpare: 1.11, surplusGain: 2.0 },
  intermediate: { deficitSpare: 1.25, surplusGain: 1.5 },
  advanced: { deficitSpare: 1.35, surplusGain: 1.2 },
};

// Clinical safety floors
export const SAFETY_MIN_KCAL_MALE = 1500;
export const SAFETY_MIN_KCAL_FEMALE = 1200;
export const SAFETY_MAX_DEFICIT_TDEE_PCT = 0.25;
export const SAFETY_MAX_WEEKLY_LOSS_PCT_BW = 0.01;
export const ESSENTIAL_FAT_FLOOR_PCT = {
  male: 4,
  female: 12,
} as const;
export const ESSENTIAL_FAT_MIN_PCT = {
  male: 3,
  female: 10,
} as const;

export const MAX_SIMULATION_WEEKS = 104;
export const DEFAULT_SIMULATION_DT_DAYS = 0.25;

export const BMR_EQUATION_LIST: BmrEquation[] = [
  "mifflin",
  "harrisRevised",
  "harrisOriginal",
  "katch",
  "cunningham",
];

export const MACRO_PRESETS: Record<
  Exclude<MacroPresetId, "custom">,
  { proteinPct: number; carbPct: number; fatPct: number }
> = {
  balanced: { proteinPct: 30, carbPct: 40, fatPct: 30 },
  highProtein: { proteinPct: 35, carbPct: 35, fatPct: 30 },
  athletic: { proteinPct: 30, carbPct: 45, fatPct: 25 },
  lowerCarb: { proteinPct: 35, carbPct: 20, fatPct: 45 },
};

export interface ExerciseLibraryPreset {
  key: string;
  met: number;
  defaultMinutes: number;
  defaultSessions: number;
  isResistance: boolean;
}

export const EXERCISE_LIBRARY_PRESETS: ExerciseLibraryPreset[] = [
  { key: "lifting", met: 5.0, defaultMinutes: 45, defaultSessions: 4, isResistance: true },
  { key: "walking", met: 3.8, defaultMinutes: 30, defaultSessions: 5, isResistance: false },
  { key: "running", met: 9.8, defaultMinutes: 30, defaultSessions: 3, isResistance: false },
  { key: "cycling", met: 7.5, defaultMinutes: 45, defaultSessions: 3, isResistance: false },
  { key: "swimming", met: 7.0, defaultMinutes: 40, defaultSessions: 2, isResistance: false },
  { key: "hiit", met: 8.5, defaultMinutes: 25, defaultSessions: 2, isResistance: false },
  { key: "sports", met: 7.5, defaultMinutes: 60, defaultSessions: 2, isResistance: false },
  { key: "yoga", met: 2.5, defaultMinutes: 45, defaultSessions: 2, isResistance: false },
];

export const DEFAULT_TDEE_INPUT: TdeeProfileInput = {
  unitSystem: "metric",
  sex: "male",
  age: 30,
  heightCm: 180,
  weightKg: 80,
  bodyFatPct: 20,
  leanMassOverrideKg: null,
  sleepHours: 7.5,
  bmrEquation: "mifflin",
  occupation: "light",
  dailySteps: 7000,
  exercises: [
    {
      id: "ex-1",
      labelKey: "lifting",
      met: 5.0,
      minutesPerSession: 45,
      sessionsPerWeek: 4,
      isResistance: true,
    },
  ],
  trainingStatus: "novice",
  goalMode: "lose",
  targetMode: "rate",
  dailyCalorieDeltaKcal: -500,
  targetWeightKg: 75.7,
  targetBodyFatPct: 16,
  horizonWeeks: 12,
  adherencePct: 100,
  weekendCalorieDeltaKcal: 0,
  macros: {
    preset: "balanced",
    proteinPct: 30,
    carbPct: 40,
    fatPct: 30,
    useProteinAnchor: false,
    proteinGramsPerKg: 2.0,
    anchorToLeanMass: false,
    fatFloorGramsPerKg: 0.6,
    trainingDayCalorieBoostPct: 0,
    mealsPerDay: 4,
    includeCreatineNote: true,
  },
  hydration: {
    sweatRateLPerHr: 0.7,
    hotClimate: false,
  },
  conditions: {
    pregnant: false,
    breastfeeding: false,
    eatingDisorderHistory: false,
    medicalCondition: false,
  },
};
