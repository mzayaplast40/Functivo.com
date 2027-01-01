import { ESSENTIAL_FAT_FLOOR_PCT, SAFETY_MAX_WEEKLY_LOSS_PCT_BW } from "./constants";
import type {
  BmrSummary,
  MacroTargets,
  SimulationResult,
  TdeeBreakdownResult,
  TdeeInsight,
  TdeeProfileInput,
  ValidationIssue,
} from "./types";

/**
 * Generates up to 14 distinct conditional, number-backed physiological & planning insights.
 */
export function generateTdeeInsights(params: {
  input: TdeeProfileInput;
  bmr: BmrSummary;
  tdee: TdeeBreakdownResult;
  simulation: SimulationResult;
  macros: MacroTargets;
  issues: ValidationIssue[];
  plannedDailyIntakeKcal: number;
}): TdeeInsight[] {
  const { input, bmr, tdee, simulation, macros, issues, plannedDailyIntakeKcal } = params;
  const out: TdeeInsight[] = [];

  // 1. Hard Clinical Safety Block
  const blockIssue = issues.find((i) => i.severity === "block");
  if (blockIssue) {
    out.push({
      id: "clinical_block",
      severity: "danger",
      metrics: { reason: blockIssue.code },
    });
    return out;
  }

  // 2. Calorie Safety Floor Violation
  const floorIssue = issues.find((i) => i.code === "INTAKE_BELOW_SAFE_FLOOR");
  if (floorIssue) {
    out.push({
      id: "calorie_floor_warning",
      severity: "danger",
      metrics: {
        intake: Math.round(plannedDailyIntakeKcal),
        floor: floorIssue.meta?.floor ?? 1500,
      },
    });
  }

  // 3. Aggressive Deficit (>25% TDEE or >1% BW/wk)
  const deficitPct = ((tdee.tdeeKcal - plannedDailyIntakeKcal) / Math.max(1, tdee.tdeeKcal)) * 100;
  const weeklyChangePct =
    ((simulation.weightChangeKg / Math.max(1, input.horizonWeeks)) / Math.max(1, input.weightKg)) *
    100;
  if (deficitPct > 25 || weeklyChangePct < -SAFETY_MAX_WEEKLY_LOSS_PCT_BW * 100) {
    out.push({
      id: "aggressive_deficit",
      severity: "warn",
      metrics: {
        deficitPct: Number(deficitPct.toFixed(1)),
        weeklyPct: Number(Math.abs(weeklyChangePct).toFixed(2)),
      },
    });
  }

  // 4. Essential Fat Floor Risk
  const essFloor = ESSENTIAL_FAT_FLOOR_PCT[input.sex];
  if (simulation.finalBodyFatPct < essFloor || simulation.hitEssentialFatFloor) {
    out.push({
      id: "essential_fat_floor",
      severity: "danger",
      metrics: {
        projectedBf: Number(simulation.finalBodyFatPct.toFixed(1)),
        floorBf: essFloor,
      },
    });
  }

  // 5. Adaptive Thermogenesis & TDEE Shift
  const tdeeShift = Math.round(simulation.finalTdeeKcal - tdee.tdeeKcal);
  if (Math.abs(tdeeShift) >= 50) {
    out.push({
      id: "adaptive_thermogenesis",
      severity: "info",
      metrics: {
        tdeeStart: Math.round(tdee.tdeeKcal),
        tdeeEnd: Math.round(simulation.finalTdeeKcal),
        deltaKcal: tdeeShift,
      },
    });
  }

  // 6. Protein Sufficiency Check
  const proteinPerKg = macros.proteinG / Math.max(1, input.weightKg);
  if (input.goalMode === "lose" || input.goalMode === "recomp") {
    out.push({
      id: proteinPerKg < 1.6 ? "protein_low_cut" : "protein_optimal",
      severity: proteinPerKg < 1.6 ? "warn" : "success",
      metrics: {
        proteinG: Math.round(macros.proteinG),
        perKg: Number(proteinPerKg.toFixed(2)),
      },
    });
  }

  // 7. Dietary Fat Hormone Floor
  const fatPerKg = macros.fatG / Math.max(1, input.weightKg);
  if (fatPerKg < input.macros.fatFloorGramsPerKg - 0.02) {
    out.push({
      id: "fat_floor_low",
      severity: "warn",
      metrics: {
        fatG: Math.round(macros.fatG),
        perKg: Number(fatPerKg.toFixed(2)),
      },
    });
  }

  // 8. Macro Carb Conflict Alert
  if (macros.carbConflict) {
    out.push({
      id: "carb_conflict",
      severity: "warn",
      metrics: {
        proteinFatKcal: Math.round(macros.proteinKcal + macros.fatKcal),
        targetKcal: Math.round(macros.calories),
      },
    });
  }

  // 9. Weekend Variance Offset
  if (input.weekendCalorieDeltaKcal > 200 && input.dailyCalorieDeltaKcal < 0) {
    const weeklyExtra = Math.round(input.weekendCalorieDeltaKcal * 2);
    const weeklyTargetCut = Math.round(Math.abs(input.dailyCalorieDeltaKcal) * 7);
    const erasePct = Math.min(100, Math.round((weeklyExtra / Math.max(1, weeklyTargetCut)) * 100));
    out.push({
      id: "weekend_variance_drag",
      severity: erasePct >= 35 ? "warn" : "info",
      metrics: {
        weekendKcal: input.weekendCalorieDeltaKcal,
        erasePct,
      },
    });
  }

  // 10. Adherence Dilution
  if (input.adherencePct < 90 && Math.abs(input.dailyCalorieDeltaKcal) >= 150) {
    const effectiveDelta = Math.round(input.dailyCalorieDeltaKcal * (input.adherencePct / 100));
    out.push({
      id: "adherence_dilution",
      severity: "info",
      metrics: {
        adherencePct: input.adherencePct,
        plannedDelta: Math.round(input.dailyCalorieDeltaKcal),
        effectiveDelta,
      },
    });
  }

  // 11. Sleep & Lean Mass Partitioning
  if (input.sleepHours < 6.5) {
    out.push({
      id: "sleep_partition_risk",
      severity: "warn",
      metrics: {
        sleepHours: input.sleepHours,
        leanDeltaKg: Number(simulation.leanChangeKg.toFixed(2)),
      },
    });
  }

  // 12. NEAT / Step-Count Opportunity
  if (input.dailySteps < 5500) {
    const potentialExtraStepsKcal = Math.round(
      (3000 * 0.415 * (input.heightCm / 100) / 1000) * 0.5 * input.weightKg
    );
    out.push({
      id: "neat_step_opportunity",
      severity: "info",
      metrics: {
        currentSteps: input.dailySteps,
        extraKcal: potentialExtraStepsKcal,
      },
    });
  }

  // 13. Recomposition Sweet Spot (Resistance Training + Mild Deficit / Maintenance)
  const hasLifting = input.exercises.some((e) => e.isResistance && e.sessionsPerWeek >= 2);
  if (hasLifting && deficitPct >= 0 && deficitPct <= 15 && proteinPerKg >= 1.6) {
    out.push({
      id: "recomp_sweet_spot",
      severity: "success",
      metrics: {
        fatDeltaKg: Number(simulation.fatChangeKg.toFixed(2)),
        leanDeltaKg: Number(simulation.leanChangeKg.toFixed(2)),
      },
    });
  }

  // 14. Prolonged Cut Diet Break Milestone (>10 weeks cut)
  if (input.goalMode === "lose" && input.horizonWeeks >= 10) {
    out.push({
      id: "diet_break_milestone",
      severity: "info",
      metrics: {
        horizonWeeks: input.horizonWeeks,
        bmrKcal: Math.round(bmr.selectedKcal),
      },
    });
  }

  return out;
}
