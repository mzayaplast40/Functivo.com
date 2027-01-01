import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_TDEE_INPUT,
  buildTdeeCsvExport,
  calibrateTdeeFromLog,
  cmToIn,
  computeBmr,
  computeCalorieCarbCycling,
  computeCunningham,
  computeHarrisBenedictOriginal1919,
  computeHarrisBenedictRevised,
  computeHydration,
  computeKatchMcArdle,
  computeMacroTargets,
  computeMifflinStJeor,
  computeStepsEnergy,
  computeTdee,
  computeTefFraction,
  computeTornadoSensitivity,
  deserializeTdeeFromQuery,
  ftInToCm,
  generateTdeeInsights,
  inToCm,
  isClinicalHardBlocked,
  kgToLb,
  lbToKg,
  mlToOz,
  normalizeLocalizedNumberInput,
  ozToMl,
  parseLocalizedNumber,
  serializeTdeeToQuery,
  simulateBodyComposition,
  solveDailyIntakeForTargetBodyFat,
  solveDailyIntakeForTargetWeight,
  solveMinimumSafeDurationWeeks,
  validateTdeeInput,
} from "../engine/index";

function approxEqual(actual: number, expected: number, tol: number, msg?: string) {
  assert.ok(
    Math.abs(actual - expected) <= tol,
    `${msg ?? "approxEqual"}: expected ${expected} ± ${tol}, got ${actual}`
  );
}

test("BMR Equations: Mifflin-St Jeor, Revised HB, 1919 HB, Katch-McArdle, Cunningham", () => {
  // Reference male: 30y, 180cm, 80kg, 20% BF => FFM = 64kg
  approxEqual(computeMifflinStJeor(80, 180, 30, "male"), 1780, 0.01, "Mifflin male");
  approxEqual(computeMifflinStJeor(62, 165, 30, "female"), 1340.25, 0.01, "Mifflin female");

  approxEqual(
    computeHarrisBenedictRevised(80, 180, 30, "male"),
    88.362 + 13.397 * 80 + 4.799 * 180 - 5.677 * 30,
    0.01,
    "HB Revised male"
  );
  approxEqual(
    computeHarrisBenedictRevised(62, 165, 30, "female"),
    447.593 + 9.247 * 62 + 3.098 * 165 - 4.33 * 30,
    0.01,
    "HB Revised female"
  );

  approxEqual(
    computeHarrisBenedictOriginal1919(80, 180, 30, "male"),
    66.473 + 13.7516 * 80 + 5.0033 * 180 - 6.755 * 30,
    0.01,
    "HB 1919 male"
  );

  approxEqual(computeKatchMcArdle(64), 370 + 21.6 * 64, 0.01, "Katch FFM=64");
  approxEqual(computeCunningham(64), 500 + 22.0 * 64, 0.01, "Cunningham FFM=64");

  // Unknown BF% disables Katch/Cunningham in comparisons and safely falls back to Mifflin
  const noBf = computeBmr({
    ...DEFAULT_TDEE_INPUT,
    bodyFatPct: null,
    leanMassOverrideKg: null,
    bmrEquation: "katch",
  });
  const katchEntry = noBf.comparisons.find((c) => c.equation === "katch");
  const cunnEntry = noBf.comparisons.find((c) => c.equation === "cunningham");
  assert.equal(katchEntry?.kcal, null);
  assert.equal(cunnEntry?.kcal, null);
  assert.equal(noBf.selectedEquation, "mifflin");
  approxEqual(noBf.selectedKcal, 1780, 0.01);
});

test("TEF & TDEE component math matches institutional test vector", () => {
  // 30P / 40C / 30F -> tau = 0.25*0.3 + 0.07*0.4 + 0.02*0.3 = 0.109
  const tau = computeTefFraction(0.3, 0.4, 0.3);
  approxEqual(tau, 0.109, 1e-6, "TEF tau 30/40/30");

  // Steps: H=180cm, W=80kg, 7000 steps => 5.229 km => 209.16 kcal
  const steps = computeStepsEnergy(180, 80, 7000);
  approxEqual(steps.stepsDistanceKm, 5.229, 0.001);
  approxEqual(steps.stepsKcal, 209.16, 0.05);

  // Full TDEE: BMR=1780, OccLight(0.10)=178, Steps=209.16, EAT(4x45min MET 5)=137.14
  // Non-TEF = 2304.30 -> TDEE = 2304.30 / (1 - 0.109) = 2586.20 kcal
  const tdee = computeTdee(DEFAULT_TDEE_INPUT);
  approxEqual(tdee.bmrKcal, 1780, 0.05);
  approxEqual(tdee.occNeatKcal, 178, 0.05);
  approxEqual(tdee.stepsKcal, 209.16, 0.05);
  approxEqual(tdee.eatKcal, 137.14, 0.05);
  approxEqual(tdee.tdeeKcal, 2586.2, 0.15);
  approxEqual(tdee.bandLowKcal, tdee.tdeeKcal * 0.9, 0.1);
  approxEqual(tdee.bandHighKcal, tdee.tdeeKcal * 1.1, 0.1);
});

test("Hall (2011) Dynamic Two-Compartment Simulation Vectors", () => {
  const baseProfile = {
    ...DEFAULT_TDEE_INPUT,
    trainingStatus: "novice" as const,
    adherencePct: 100,
    weekendCalorieDeltaKcal: 0,
  };

  // Vector (i): 365 days at exact energy balance (0 kcal delta) => zero weight drift
  const simMaintain = simulateBodyComposition(
    { ...baseProfile, goalMode: "maintain", dailyCalorieDeltaKcal: 0, horizonWeeks: 52 },
    { applyBehaviorVariance: false }
  );
  approxEqual(simMaintain.finalWeightKg, 80.0, 0.005, "365d maintenance invariance");
  approxEqual(simMaintain.finalFatMassKg, 16.0, 0.005);
  approxEqual(simMaintain.finalLeanMassKg, 64.0, 0.005);

  // Vector (ii): 84 days -500 kcal on 80kg / 20% BF => F~13.39, L~62.33, W~75.71, loss~4.29
  const simCut84 = simulateBodyComposition(
    { ...baseProfile, goalMode: "lose", dailyCalorieDeltaKcal: -500, horizonWeeks: 12 },
    { applyBehaviorVariance: false }
  );
  approxEqual(simCut84.finalFatMassKg, 13.39, 0.05, "84d -500 fat mass");
  approxEqual(simCut84.finalLeanMassKg, 62.33, 0.05, "84d -500 lean mass");
  approxEqual(simCut84.finalWeightKg, 75.71, 0.05, "84d -500 weight");
  approxEqual(simCut84.weightChangeKg, -4.29, 0.05, "84d -500 weight loss");

  // Vector (iii): 728 days (104w) extreme deficit -> essential fat floor warning & bounded mass
  const simExtreme = simulateBodyComposition(
    { ...baseProfile, goalMode: "lose", dailyCalorieDeltaKcal: -1200, horizonWeeks: 104 },
    { applyBehaviorVariance: false }
  );
  assert.ok(Number.isFinite(simExtreme.finalWeightKg));
  assert.ok(simExtreme.finalFatMassKg > 0);
  assert.ok(simExtreme.hitEssentialFatFloor || simExtreme.finalBodyFatPct <= 5);
  assert.equal(simExtreme.hitCalorieSafetyFloor, true);

  // Vector (iv): 84 days at 75% TDEE (25% deficit)
  const tdee0 = computeTdee(baseProfile).tdeeKcal;
  const sim75Pct = simulateBodyComposition(
    { ...baseProfile, horizonWeeks: 12 },
    { fixedDailyIntakeKcal: tdee0 * 0.75, applyBehaviorVariance: false }
  );
  assert.ok(sim75Pct.finalWeightKg < 75.5 && sim75Pct.finalWeightKg > 73.5);

  // Vector (v): 84 days +300 kcal surplus w/ m_training = 2.0 => lean gain > fat gain
  const simBulk = simulateBodyComposition(
    {
      ...baseProfile,
      goalMode: "gain",
      dailyCalorieDeltaKcal: 300,
      horizonWeeks: 12,
      mTrainingOverride: 2.0,
    },
    { applyBehaviorVariance: false }
  );
  assert.ok(simBulk.leanChangeKg > simBulk.fatChangeKg, "Surplus w/ m_training=2 favors lean gain");
  approxEqual(simBulk.finalWeightKg, 83.01, 0.15, "84d +300 surplus weight");

  // Vector (vi): dt=0.25 vs dt=1.0 numerical convergence diff < 0.05 kg
  const simDt1 = simulateBodyComposition(
    { ...baseProfile, horizonWeeks: 12, dailyCalorieDeltaKcal: -500 },
    { dtDays: 1.0, applyBehaviorVariance: false }
  );
  assert.ok(
    Math.abs(simDt1.finalWeightKg - simCut84.finalWeightKg) < 0.05,
    `dt convergence diff too large: ${Math.abs(simDt1.finalWeightKg - simCut84.finalWeightKg)}`
  );
});

test("Goal Bisection Solver & Monotonic Safe Duration Solver", () => {
  const solved = solveDailyIntakeForTargetWeight(DEFAULT_TDEE_INPUT, 75.71, 12);
  assert.ok(solved.iterations <= 60, `iterations exceeded 60: ${solved.iterations}`);
  assert.equal(solved.converged, true);
  approxEqual(solved.achievedWeightKg, 75.71, 0.05);
  approxEqual(solved.solvedDailyDeltaKcal, -500, 15);

  const solvedBf = solveDailyIntakeForTargetBodyFat(DEFAULT_TDEE_INPUT, 17.7, 12);
  assert.ok(solvedBf.iterations <= 60);
  assert.ok(Math.abs(solvedBf.achievedWeightKg - 75.71) < 1.5);

  // Monotonicity: losing more weight must require >= weeks
  const dur2kg = solveMinimumSafeDurationWeeks(DEFAULT_TDEE_INPUT, 78);
  const dur5kg = solveMinimumSafeDurationWeeks(DEFAULT_TDEE_INPUT, 75);
  const dur10kg = solveMinimumSafeDurationWeeks(DEFAULT_TDEE_INPUT, 70);
  assert.ok(dur2kg <= dur5kg && dur5kg <= dur10kg, `Non-monotonic durations: ${dur2kg}, ${dur5kg}, ${dur10kg}`);
});

test("Macros, Fiber, Carb Conflict, Carb Cycling, Hydration, and Empirical Calibration", () => {
  // Balanced macros on 2000 kcal
  const m = computeMacroTargets({
    targetCalories: 2000,
    weightKg: 80,
    leanMassKg: 64,
    isDeficit: true,
    config: DEFAULT_TDEE_INPUT.macros,
  });
  approxEqual(m.proteinG, 150, 0.5);
  approxEqual(m.carbsG, 200, 0.5);
  approxEqual(m.fatG, 66.67, 0.5);
  approxEqual(m.fiberG, 28, 1); // 14g per 1000 kcal = 28g
  assert.equal(m.carbConflict, false);

  // Carb conflict when protein + fat floor exceeds low calorie budget
  const conflict = computeMacroTargets({
    targetCalories: 1000,
    weightKg: 90,
    leanMassKg: 72,
    isDeficit: true,
    config: {
      ...DEFAULT_TDEE_INPUT.macros,
      useProteinAnchor: true,
      proteinGramsPerKg: 2.2, // 198g = 792 kcal
      fatFloorGramsPerKg: 0.7, // 63g = 567 kcal -> 1359 > 1000
    },
  });
  assert.equal(conflict.carbConflict, true);
  assert.equal(conflict.carbsG, 0);

  // Carb cycling maintains exact 7-day weighted average
  const cyc = computeCalorieCarbCycling({
    weeklyAverageKcal: 2100,
    trainingDaysPerWeek: 4,
    trainingDayBoostPct: 15,
    baseMacros: m,
  });
  approxEqual(
    (cyc.trainingDaysPerWeek * cyc.trainingDayKcal + cyc.restDaysPerWeek * cyc.restDayKcal) / 7,
    2100,
    0.01,
    "Weekly carb cycling parity"
  );
  assert.ok(cyc.trainingDayMacros.carbsG > cyc.restDayMacros.carbsG);

  // Hydration: 80kg * 33 = 2640 + exercise + hot climate
  const hydBase = computeHydration(DEFAULT_TDEE_INPUT);
  const hydHot = computeHydration({
    ...DEFAULT_TDEE_INPUT,
    hydration: { ...DEFAULT_TDEE_INPUT.hydration, hotClimate: true },
  });
  approxEqual(hydBase.baselineMl, 2640, 1);
  assert.ok(hydHot.totalMl - hydBase.totalMl === 450);

  // Empirical calibration: eating 2200/d for 28 days while losing 1.4 kg (~-386 kcal/d) -> TDEE ~2586
  const cal = calibrateTdeeFromLog({
    loggedAvgDailyIntakeKcal: 2200,
    startWeightKg: 80,
    endWeightKg: 78.6,
    elapsedDays: 28,
  });
  approxEqual(cal.calibratedTdeeKcal, 2586, 20);
});

test("Units (<1e-9 round-trip), Multilingual Digits, Hard Clinical Blocks, Sensitivity & Insights", () => {
  // Exact round-trip precision
  const wKg = 83.456;
  const wBack = lbToKg(kgToLb(wKg));
  assert.ok(Math.abs(wBack - wKg) / wKg < 1e-9);

  const hCm = 178.5;
  const hBack = inToCm(cmToIn(hCm));
  assert.ok(Math.abs(hBack - hCm) / hCm < 1e-9);
  approxEqual(ftInToCm(5, 10), 177.8, 1e-6);

  const ml = 2850;
  assert.ok(Math.abs(ozToMl(mlToOz(ml)) - ml) / ml < 1e-9);

  // Localized numerals (Arabic-Indic, Eastern Arabic, Devanagari, Bengali, EU decimal comma)
  assert.equal(normalizeLocalizedNumberInput("٨٠٫٥"), "80.5");
  assert.equal(parseLocalizedNumber("۱٬۷۸۰"), 1780);
  assert.equal(parseLocalizedNumber("७५.५"), 75.5);
  assert.equal(parseLocalizedNumber("৬৪٫২"), 64.2);
  assert.equal(parseLocalizedNumber("−500"), -500);
  assert.equal(parseLocalizedNumber("75,25"), 75.25);

  // Hard clinical blocks
  assert.equal(isClinicalHardBlocked({ ...DEFAULT_TDEE_INPUT, age: 17 }), true);
  assert.equal(
    isClinicalHardBlocked({
      ...DEFAULT_TDEE_INPUT,
      conditions: { ...DEFAULT_TDEE_INPUT.conditions, pregnant: true },
    }),
    true
  );
  assert.equal(
    isClinicalHardBlocked({
      ...DEFAULT_TDEE_INPUT,
      conditions: { ...DEFAULT_TDEE_INPUT.conditions, breastfeeding: true },
    }),
    true
  );
  assert.equal(
    isClinicalHardBlocked({
      ...DEFAULT_TDEE_INPUT,
      conditions: { ...DEFAULT_TDEE_INPUT.conditions, eatingDisorderHistory: true },
    }),
    true
  );

  // Sensitivity + insights non-empty & finite
  const tdee = computeTdee(DEFAULT_TDEE_INPUT);
  const sim = simulateBodyComposition(DEFAULT_TDEE_INPUT);
  const macros = computeMacroTargets({
    targetCalories: tdee.tdeeKcal - 500,
    weightKg: 80,
    leanMassKg: 64,
    isDeficit: true,
    config: DEFAULT_TDEE_INPUT.macros,
  });
  const issues = validateTdeeInput(DEFAULT_TDEE_INPUT, {
    tdeeKcal: tdee.tdeeKcal,
    bmrKcal: tdee.bmrKcal,
    plannedIntakeKcal: tdee.tdeeKcal - 500,
    weeklyWeightChangeKg: sim.weightChangeKg / 12,
    projectedFinalBfPct: sim.finalBodyFatPct,
    carbConflict: macros.carbConflict,
    proteinPerKg: macros.proteinG / 80,
    fatPerKg: macros.fatG / 80,
  });
  const insights = generateTdeeInsights({
    input: DEFAULT_TDEE_INPUT,
    bmr: computeBmr(DEFAULT_TDEE_INPUT),
    tdee,
    simulation: sim,
    macros,
    issues,
    plannedDailyIntakeKcal: tdee.tdeeKcal - 500,
  });
  assert.ok(insights.length >= 2);
  const tornado = computeTornadoSensitivity(DEFAULT_TDEE_INPUT);
  assert.equal(tornado.length, 6);
  assert.ok(tornado[0].swingKg >= tornado[5].swingKg);
});

test("CSV Export (UTF-8 BOM + CRLF), URL State Round-Trip, and Performance Budgets", () => {
  const sim = simulateBodyComposition(DEFAULT_TDEE_INPUT);
  const tdee = computeTdee(DEFAULT_TDEE_INPUT);
  const macros = computeMacroTargets({
    targetCalories: tdee.tdeeKcal - 500,
    weightKg: 80,
    leanMassKg: 64,
    isDeficit: true,
    config: DEFAULT_TDEE_INPUT.macros,
  });
  const hydration = computeHydration(DEFAULT_TDEE_INPUT);

  const csv = buildTdeeCsvExport({
    simulation: sim,
    macros,
    hydration,
    unitSystem: "metric",
    headers: {
      week: "Week",
      day: "Day",
      weight: "Weight (kg)",
      fatMass: "Fat (kg)",
      leanMass: "Lean (kg)",
      bodyFatPct: "BF%",
      bmrKcal: "BMR",
      tdeeKcal: "TDEE",
      intakeKcal: "Intake",
      energyBalanceKcal: "Balance",
      adaptiveThermogenesisKcal: "AT",
      proteinG: "Protein (g)",
      carbsG: "Carbs (g)",
      fatG: "Fat (g)",
      fiberG: "Fiber (g)",
      waterMl: "Water (ml)",
    },
  });
  assert.ok(csv.startsWith("\uFEFF"), "CSV missing UTF-8 BOM");
  assert.ok(csv.includes("\r\n"), "CSV missing CRLF line endings");
  assert.ok(!csv.includes("NaN") && !csv.includes("Infinity"));

  const qs = serializeTdeeToQuery({
    ...DEFAULT_TDEE_INPUT,
    sex: "female",
    age: 28,
    weightKg: 64.5,
    heightCm: 168,
    horizonWeeks: 16,
    adherencePct: 90,
  });
  const decoded = deserializeTdeeFromQuery(qs, DEFAULT_TDEE_INPUT);
  assert.equal(decoded.sex, "female");
  assert.equal(decoded.age, 28);
  approxEqual(decoded.weightKg, 64.5, 0.01);
  assert.equal(decoded.horizonWeeks, 16);
  assert.equal(decoded.adherencePct, 90);

  // Performance budget: 104 weeks simulation < 20ms; goal solver < 300ms
  const t0 = performance.now();
  simulateBodyComposition({ ...DEFAULT_TDEE_INPUT, horizonWeeks: 104 });
  const simMs = performance.now() - t0;
  assert.ok(simMs < 20, `104w simulation exceeded 20ms budget: ${simMs.toFixed(2)}ms`);

  const t1 = performance.now();
  solveDailyIntakeForTargetWeight(DEFAULT_TDEE_INPUT, 74, 16);
  const solveMs = performance.now() - t1;
  assert.ok(solveMs < 300, `Goal solver exceeded 300ms budget: ${solveMs.toFixed(2)}ms`);
});

import { TDEE_BUNDLES } from "../i18n/index";

function collectShapeKeys(obj: unknown, prefix = ""): string[] {
  if (obj === null || typeof obj !== "object") return [prefix];
  if (Array.isArray(obj)) {
    return obj.length > 0 ? [`${prefix}[]`, ...collectShapeKeys(obj[0], `${prefix}[]`)] : [`${prefix}[]`];
  }
  const keys = Object.keys(obj as Record<string, unknown>).sort();
  return keys.flatMap((k) =>
    collectShapeKeys((obj as Record<string, unknown>)[k], prefix ? `${prefix}.${k}` : k)
  );
}

test("16-locale TDEE i18n bundles have 100% identical key parity", () => {
  const expectedLocales = [
    "en", "ar", "es", "fr", "de", "pt", "tr", "zh",
    "ru", "hi", "ja", "ko", "it", "bn", "id", "ur",
  ];
  assert.deepEqual(Object.keys(TDEE_BUNDLES).sort(), [...expectedLocales].sort());
  const baseShape = collectShapeKeys(TDEE_BUNDLES.en);
  for (const loc of expectedLocales) {
    const bundle = TDEE_BUNDLES[loc as keyof typeof TDEE_BUNDLES];
    assert.deepEqual(
      collectShapeKeys(bundle),
      baseShape,
      `Locale '${loc}' has mismatched i18n keys`
    );
    assert.ok(bundle.disclaimer.length > 20, `Missing disclaimer in ${loc}`);
    assert.ok(bundle.faqs.length >= 4, `Missing FAQs in ${loc}`);
  }
});

import { GLOBAL_CALCULATORS } from "../../lib/calculators";
import sitemap from "../../app/sitemap";
import { HEADER_NAV_LABELS } from "../../i18n/nav-labels";
import { FLAGSHIP_SHOWCASE_COPY } from "../../i18n/flagship-showcase";

test("Functivo registry, sitemap (2027-01-01), nav, and flagship showcase integration across 16 locales", () => {
  const calc = GLOBAL_CALCULATORS.find((c) => c.slug === "precision-tdee-recomp-simulator");
  assert.ok(calc, "precision-tdee-recomp-simulator missing from GLOBAL_CALCULATORS");
  assert.equal(calc.category, "health");

  const sm = sitemap();
  const tdeeEn = sm.find((e) => e.url.endsWith("/en/calculators/precision-tdee-recomp-simulator"));
  const tdeeAr = sm.find((e) => e.url.endsWith("/ar/calculators/precision-tdee-recomp-simulator"));
  assert.ok(tdeeEn && tdeeAr, "precision-tdee-recomp-simulator missing from sitemap");
  assert.equal(new Date(tdeeEn.lastModified!).toISOString().slice(0, 10), "2027-01-01");

  const expectedLocales = [
    "en", "ar", "es", "fr", "de", "pt", "tr", "zh",
    "ru", "hi", "ja", "ko", "it", "bn", "id", "ur",
  ] as const;

  for (const loc of expectedLocales) {
    assert.ok(
      HEADER_NAV_LABELS[loc].featuredLabels["precision-tdee-recomp-simulator"],
      `Missing featuredLabel for ${loc}`
    );
    const sc = FLAGSHIP_SHOWCASE_COPY[loc];
    assert.ok(sc.tdeeTitle && sc.tdeeDesc && sc.tdeeCta && sc.tdeePills.length === 3, `Missing showcase copy for ${loc}`);
  }
});

