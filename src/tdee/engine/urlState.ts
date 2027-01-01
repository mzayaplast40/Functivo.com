import type {
  BiologicalSex,
  BmrEquation,
  GoalMode,
  MacroPresetId,
  OccupationLevel,
  TdeeProfileInput,
  TrainingStatus,
  UnitSystem,
} from "./types";
import { sanitizeTdeeInput } from "./validation";

export function serializeTdeeToQuery(input: TdeeProfileInput): string {
  const p = new URLSearchParams();
  p.set("u", input.unitSystem === "imperial" ? "i" : "m");
  p.set("s", input.sex === "female" ? "f" : "m");
  p.set("a", String(Math.round(input.age)));
  p.set("h", String(Number(input.heightCm.toFixed(2))));
  p.set("w", String(Number(input.weightKg.toFixed(2))));
  if (input.bodyFatPct !== null) p.set("bf", String(Number(input.bodyFatPct.toFixed(1))));
  p.set("eq", input.bmrEquation);
  p.set("occ", input.occupation);
  p.set("st", String(Math.round(input.dailySteps)));
  p.set("tr", input.trainingStatus);
  p.set("sl", String(Number(input.sleepHours.toFixed(1))));
  p.set("g", input.goalMode);
  p.set("d", String(Math.round(input.dailyCalorieDeltaKcal)));
  p.set("tw", String(Number(input.targetWeightKg.toFixed(2))));
  p.set("wk", String(Math.round(input.horizonWeeks)));
  p.set("adh", String(Math.round(input.adherencePct)));
  p.set("wkd", String(Math.round(input.weekendCalorieDeltaKcal)));
  p.set("mp", input.macros.preset);
  p.set("pp", String(Math.round(input.macros.proteinPct)));
  p.set("cp", String(Math.round(input.macros.carbPct)));
  p.set("fp", String(Math.round(input.macros.fatPct)));
  p.set("cyc", String(Math.round(input.macros.trainingDayCalorieBoostPct)));
  return p.toString();
}

export function deserializeTdeeFromQuery(
  search: string,
  base: TdeeProfileInput
): TdeeProfileInput {
  const clean = search.startsWith("?") ? search.slice(1) : search;
  if (!clean) return base;
  const p = new URLSearchParams(clean);
  if (Array.from(p.keys()).length === 0) return base;

  const numOr = (k: string, fb: number): number => {
    const raw = p.get(k);
    if (raw === null) return fb;
    const n = Number(raw);
    return Number.isFinite(n) ? n : fb;
  };

  const unitSystem: UnitSystem = p.get("u") === "i" ? "imperial" : base.unitSystem;
  const sex: BiologicalSex = p.get("s") === "f" ? "female" : p.get("s") === "m" ? "male" : base.sex;

  const eqMap: Record<string, BmrEquation> = {
    mifflin: "mifflin",
    harrisRevised: "harrisRevised",
    harrisOriginal: "harrisOriginal",
    katch: "katch",
    cunningham: "cunningham",
  };
  const occMap: Record<string, OccupationLevel> = {
    desk: "desk",
    light: "light",
    moderate: "moderate",
    heavy: "heavy",
  };
  const trMap: Record<string, TrainingStatus> = {
    sedentary: "sedentary",
    novice: "novice",
    intermediate: "intermediate",
    advanced: "advanced",
  };
  const goalMap: Record<string, GoalMode> = {
    lose: "lose",
    maintain: "maintain",
    recomp: "recomp",
    gain: "gain",
  };
  const mpMap: Record<string, MacroPresetId> = {
    balanced: "balanced",
    highProtein: "highProtein",
    athletic: "athletic",
    lowerCarb: "lowerCarb",
    custom: "custom",
  };

  const bfRaw = p.get("bf");
  const parsedBf = bfRaw !== null && Number.isFinite(Number(bfRaw)) ? Number(bfRaw) : base.bodyFatPct;

  return sanitizeTdeeInput({
    ...base,
    unitSystem,
    sex,
    age: numOr("a", base.age),
    heightCm: numOr("h", base.heightCm),
    weightKg: numOr("w", base.weightKg),
    bodyFatPct: parsedBf,
    bmrEquation: eqMap[p.get("eq") || ""] ?? base.bmrEquation,
    occupation: occMap[p.get("occ") || ""] ?? base.occupation,
    dailySteps: numOr("st", base.dailySteps),
    trainingStatus: trMap[p.get("tr") || ""] ?? base.trainingStatus,
    sleepHours: numOr("sl", base.sleepHours),
    goalMode: goalMap[p.get("g") || ""] ?? base.goalMode,
    dailyCalorieDeltaKcal: numOr("d", base.dailyCalorieDeltaKcal),
    targetWeightKg: numOr("tw", base.targetWeightKg),
    horizonWeeks: numOr("wk", base.horizonWeeks),
    adherencePct: numOr("adh", base.adherencePct),
    weekendCalorieDeltaKcal: numOr("wkd", base.weekendCalorieDeltaKcal),
    macros: {
      ...base.macros,
      preset: mpMap[p.get("mp") || ""] ?? base.macros.preset,
      proteinPct: numOr("pp", base.macros.proteinPct),
      carbPct: numOr("cp", base.macros.carbPct),
      fatPct: numOr("fp", base.macros.fatPct),
      trainingDayCalorieBoostPct: numOr("cyc", base.macros.trainingDayCalorieBoostPct),
    },
  });
}
