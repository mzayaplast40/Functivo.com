import { simulateBodyComposition } from "./simulate";
import type { SensitivityDriver, TdeeProfileInput } from "./types";

/**
 * Computes one-at-a-time sensitivity swings over the user's selected horizon
 * for Tornado chart visualization, ranked by absolute final-weight swing.
 */
export function computeTornadoSensitivity(
  input: TdeeProfileInput,
  fixedBaselineIntakeKcal?: number
): SensitivityDriver[] {
  const baseSim = simulateBodyComposition(input, {
    dtDays: 0.5,
    fixedDailyIntakeKcal: fixedBaselineIntakeKcal,
  });
  const baseW = baseSim.finalWeightKg;

  const evalWeight = (patch: Partial<TdeeProfileInput>, intakeOffset = 0): number => {
    const next: TdeeProfileInput = { ...input, ...patch };
    const sim = simulateBodyComposition(next, {
      dtDays: 0.5,
      fixedDailyIntakeKcal:
        fixedBaselineIntakeKcal !== undefined
          ? Math.max(400, fixedBaselineIntakeKcal + intakeOffset)
          : undefined,
    });
    return sim.finalWeightKg;
  };

  const rows: SensitivityDriver[] = [
    // 1. Daily intake +/- 250 kcal
    (() => {
      const lowW = evalWeight(
        { dailyCalorieDeltaKcal: input.dailyCalorieDeltaKcal - 250 },
        -250
      );
      const highW = evalWeight(
        { dailyCalorieDeltaKcal: input.dailyCalorieDeltaKcal + 250 },
        250
      );
      return {
        id: "intake",
        lowWeightKg: Math.min(lowW, highW),
        highWeightKg: Math.max(lowW, highW),
        baseWeightKg: baseW,
        swingKg: Math.abs(highW - lowW),
      };
    })(),

    // 2. Adherence 75% vs 100%
    (() => {
      const lowAdh = simulateBodyComposition(
        { ...input, adherencePct: 75 },
        { dtDays: 0.5 }
      ).finalWeightKg;
      const fullAdh = simulateBodyComposition(
        { ...input, adherencePct: 100 },
        { dtDays: 0.5 }
      ).finalWeightKg;
      return {
        id: "adherence",
        lowWeightKg: Math.min(lowAdh, fullAdh),
        highWeightKg: Math.max(lowAdh, fullAdh),
        baseWeightKg: baseW,
        swingKg: Math.abs(fullAdh - lowAdh),
      };
    })(),

    // 3. Daily steps +/- 3,500
    (() => {
      const lowS = evalWeight({ dailySteps: Math.max(1000, input.dailySteps - 3500) });
      const highS = evalWeight({ dailySteps: input.dailySteps + 3500 });
      return {
        id: "steps",
        lowWeightKg: Math.min(lowS, highS),
        highWeightKg: Math.max(lowS, highS),
        baseWeightKg: baseW,
        swingKg: Math.abs(highS - lowS),
      };
    })(),

    // 4. Exercise volume +/- 2 sessions/week
    (() => {
      const minusEx = input.exercises.map((ex, idx) =>
        idx === 0 ? { ...ex, sessionsPerWeek: Math.max(0, ex.sessionsPerWeek - 2) } : ex
      );
      const plusEx =
        input.exercises.length > 0
          ? input.exercises.map((ex, idx) =>
              idx === 0 ? { ...ex, sessionsPerWeek: ex.sessionsPerWeek + 2 } : ex
            )
          : [
              {
                id: "sens-ex",
                labelKey: "lifting",
                met: 5,
                minutesPerSession: 45,
                sessionsPerWeek: 2,
                isResistance: true,
              },
            ];
      const wA = evalWeight({ exercises: minusEx });
      const wB = evalWeight({ exercises: plusEx });
      return {
        id: "exercise",
        lowWeightKg: Math.min(wA, wB),
        highWeightKg: Math.max(wA, wB),
        baseWeightKg: baseW,
        swingKg: Math.abs(wB - wA),
      };
    })(),

    // 5. Sleep recovery (<5.5h vs 8h)
    (() => {
      const wPoor = evalWeight({ sleepHours: 5.5 });
      const wGood = evalWeight({ sleepHours: 8.0 });
      return {
        id: "sleep",
        lowWeightKg: Math.min(wPoor, wGood),
        highWeightKg: Math.max(wPoor, wGood),
        baseWeightKg: baseW,
        swingKg: Math.abs(wGood - wPoor),
      };
    })(),

    // 6. Training partitioning (sedentary vs intermediate)
    (() => {
      const wSed = evalWeight({ trainingStatus: "sedentary" });
      const wInt = evalWeight({ trainingStatus: "intermediate" });
      return {
        id: "partition",
        lowWeightKg: Math.min(wSed, wInt),
        highWeightKg: Math.max(wSed, wInt),
        baseWeightKg: baseW,
        swingKg: Math.abs(wInt - wSed),
      };
    })(),
  ];

  return rows.sort((a, b) => b.swingKg - a.swingKg);
}
