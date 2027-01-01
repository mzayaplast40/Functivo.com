import {
  ESSENTIAL_FAT_FLOOR_PCT,
  MAX_SIMULATION_WEEKS,
  SAFETY_MAX_DEFICIT_TDEE_PCT,
  SAFETY_MAX_WEEKLY_LOSS_PCT_BW,
  SAFETY_MIN_KCAL_FEMALE,
  SAFETY_MIN_KCAL_MALE,
} from "./constants";
import type { BiologicalSex, TdeeProfileInput, ValidationIssue } from "./types";
import { clampFinite } from "./units";

export function getMinSafeIntakeKcal(sex: BiologicalSex, bmrKcal: number): number {
  const sexFloor = sex === "male" ? SAFETY_MIN_KCAL_MALE : SAFETY_MIN_KCAL_FEMALE;
  return Math.max(sexFloor, Math.round(bmrKcal));
}

export function sanitizeTdeeInput(raw: Partial<TdeeProfileInput> & TdeeProfileInput): TdeeProfileInput {
  const sex: BiologicalSex = raw.sex === "female" ? "female" : "male";
  const age = clampFinite(raw.age, 10, 100, 30);
  const heightCm = clampFinite(raw.heightCm, 120, 240, 180);
  const weightKg = clampFinite(raw.weightKg, 30, 300, 80);
  const bodyFatPct =
    raw.bodyFatPct === null || raw.bodyFatPct === undefined || !Number.isFinite(raw.bodyFatPct)
      ? null
      : clampFinite(raw.bodyFatPct, 3, 65, 20);
  const leanMassOverrideKg =
    raw.leanMassOverrideKg === null ||
    raw.leanMassOverrideKg === undefined ||
    !Number.isFinite(raw.leanMassOverrideKg)
      ? null
      : clampFinite(raw.leanMassOverrideKg, 20, weightKg * 0.96, weightKg * 0.8);

  const sleepHours = clampFinite(raw.sleepHours, 3, 12, 7.5);
  const dailySteps = clampFinite(Math.round(raw.dailySteps), 0, 50000, 7000);
  const horizonWeeks = clampFinite(Math.round(raw.horizonWeeks), 1, MAX_SIMULATION_WEEKS, 12);
  const adherencePct = clampFinite(raw.adherencePct, 50, 100, 100);
  const weekendCalorieDeltaKcal = clampFinite(raw.weekendCalorieDeltaKcal, -1500, 3000, 0);
  const dailyCalorieDeltaKcal = clampFinite(raw.dailyCalorieDeltaKcal, -2000, 2000, -500);
  const targetWeightKg = clampFinite(raw.targetWeightKg, 30, 300, weightKg);
  const targetBodyFatPct = clampFinite(
    raw.targetBodyFatPct,
    sex === "male" ? 3 : 10,
    55,
    sex === "male" ? 15 : 22
  );

  const exercises = Array.isArray(raw.exercises)
    ? raw.exercises.slice(0, 10).map((ex, i) => ({
        id: ex.id || `ex-${i + 1}`,
        labelKey: ex.labelKey || "lifting",
        customLabel: ex.customLabel,
        met: clampFinite(ex.met, 1, 20, 5),
        minutesPerSession: clampFinite(ex.minutesPerSession, 0, 360, 45),
        sessionsPerWeek: clampFinite(ex.sessionsPerWeek, 0, 14, 3),
        isResistance: Boolean(ex.isResistance),
      }))
    : [];

  return {
    ...raw,
    sex,
    age,
    heightCm,
    weightKg,
    bodyFatPct,
    leanMassOverrideKg,
    sleepHours,
    dailySteps,
    exercises,
    horizonWeeks,
    adherencePct,
    weekendCalorieDeltaKcal,
    dailyCalorieDeltaKcal,
    targetWeightKg,
    targetBodyFatPct,
    macros: {
      ...raw.macros,
      proteinPct: clampFinite(raw.macros.proteinPct, 5, 70, 30),
      carbPct: clampFinite(raw.macros.carbPct, 0, 80, 40),
      fatPct: clampFinite(raw.macros.fatPct, 10, 75, 30),
      proteinGramsPerKg: clampFinite(raw.macros.proteinGramsPerKg, 0.8, 3.3, 2.0),
      fatFloorGramsPerKg: clampFinite(raw.macros.fatFloorGramsPerKg, 0.3, 1.5, 0.6),
      trainingDayCalorieBoostPct: clampFinite(raw.macros.trainingDayCalorieBoostPct, 0, 40, 0),
    },
    hydration: {
      sweatRateLPerHr: clampFinite(raw.hydration.sweatRateLPerHr, 0.2, 2.5, 0.7),
      hotClimate: Boolean(raw.hydration.hotClimate),
    },
  };
}

export function isClinicalHardBlocked(input: TdeeProfileInput): boolean {
  return (
    input.age < 18 ||
    input.conditions.pregnant ||
    input.conditions.breastfeeding ||
    input.conditions.eatingDisorderHistory
  );
}

export function validateTdeeInput(
  input: TdeeProfileInput,
  context?: {
    tdeeKcal?: number;
    bmrKcal?: number;
    plannedIntakeKcal?: number;
    weeklyWeightChangeKg?: number;
    projectedFinalBfPct?: number;
    carbConflict?: boolean;
    proteinPerKg?: number;
    fatPerKg?: number;
  }
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  if (input.age < 18) {
    issues.push({ code: "AGE_UNDER_18", severity: "block", meta: { age: input.age } });
  }
  if (input.conditions.pregnant) {
    issues.push({ code: "PREGNANCY_BLOCK", severity: "block" });
  }
  if (input.conditions.breastfeeding) {
    issues.push({ code: "BREASTFEEDING_BLOCK", severity: "block" });
  }
  if (input.conditions.eatingDisorderHistory) {
    issues.push({ code: "ED_HISTORY_BLOCK", severity: "block" });
  }

  if (
    (input.bmrEquation === "katch" || input.bmrEquation === "cunningham") &&
    input.bodyFatPct === null &&
    input.leanMassOverrideKg === null
  ) {
    issues.push({ code: "UNKNOWN_BF_KATCH_CUNNINGHAM", severity: "warn" });
  }

  if (input.sleepHours < 6) {
    issues.push({ code: "LOW_SLEEP", severity: "warn", meta: { sleep: input.sleepHours } });
  }

  if (context) {
    const tdee = context.tdeeKcal ?? 0;
    const bmr = context.bmrKcal ?? 0;
    const intake = context.plannedIntakeKcal ?? tdee;
    const deficit = tdee - intake;
    const minSafe = getMinSafeIntakeKcal(input.sex, bmr);

    if (tdee > 0 && deficit > tdee * SAFETY_MAX_DEFICIT_TDEE_PCT + 1) {
      issues.push({
        code: "DEFICIT_TOO_AGGRESSIVE",
        severity: "warn",
        meta: { deficitPct: Number(((deficit / tdee) * 100).toFixed(1)) },
      });
    }

    if (intake > 0 && intake < minSafe) {
      issues.push({
        code: "INTAKE_BELOW_SAFE_FLOOR",
        severity: "warn",
        meta: { intake: Math.round(intake), floor: minSafe },
      });
    }

    if (
      context.weeklyWeightChangeKg !== undefined &&
      context.weeklyWeightChangeKg < -input.weightKg * SAFETY_MAX_WEEKLY_LOSS_PCT_BW
    ) {
      issues.push({
        code: "WEEKLY_LOSS_TOO_FAST",
        severity: "warn",
        meta: {
          lossPctPerWeek: Number(
            ((Math.abs(context.weeklyWeightChangeKg) / input.weightKg) * 100).toFixed(2)
          ),
        },
      });
    }

    const essFloor = ESSENTIAL_FAT_FLOOR_PCT[input.sex];
    if (
      context.projectedFinalBfPct !== undefined &&
      context.projectedFinalBfPct < essFloor
    ) {
      issues.push({
        code: "ESSENTIAL_FAT_RISK",
        severity: "warn",
        meta: {
          projectedBf: Number(context.projectedFinalBfPct.toFixed(1)),
          floor: essFloor,
        },
      });
    }

    if (context.carbConflict) {
      issues.push({ code: "CARB_CONFLICT", severity: "warn" });
    }

    if (
      input.goalMode === "lose" &&
      context.proteinPerKg !== undefined &&
      context.proteinPerKg < 1.6
    ) {
      issues.push({
        code: "LOW_PROTEIN_CUT",
        severity: "warn",
        meta: { proteinPerKg: Number(context.proteinPerKg.toFixed(2)) },
      });
    }

    if (
      context.fatPerKg !== undefined &&
      context.fatPerKg < input.macros.fatFloorGramsPerKg - 0.02
    ) {
      issues.push({
        code: "FAT_BELOW_FLOOR",
        severity: "warn",
        meta: { fatPerKg: Number(context.fatPerKg.toFixed(2)) },
      });
    }
  }

  return issues;
}
