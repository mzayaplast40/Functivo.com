import { type CalculatorDefinition, fmt, num } from "@/lib/calc-suites/types";
import { getExpansionPhase6Bundle } from "@/i18n/expansion/phase6";
import {
  DEFAULT_ABSORPTION_LAG_HOURS,
  DEFAULT_HALF_LIFE_HOURS,
  DEFAULT_SLEEP_THRESHOLD_MG,
  FDA_DAILY_LIMIT_MG,
} from "@/lib/expansion/caffeineIntakeConfig";
import { simulateCaffeineIntake } from "@/lib/expansion/caffeineIntakeMath";
import { DEFAULT_DAILY_GOAL } from "@/lib/expansion/stepsCaloriesConfig";
import { calculateStepsCalories } from "@/lib/expansion/stepsCaloriesMath";

/**
 * Expansion Series Phase 6 (+2 net over N0 = 340 -> 342):
 * 1. caffeine-intake-half-life-calculator (category: "health", tags: ["trending"])
 *    Note: Distinct from existing `caffeine-half-life-calculator` (kept untouched).
 * 2. steps-to-calories-distance-calculator (category: "health", tags: ["trending"])
 *    Note: Distinct from existing `calories-burned-met` (kept untouched).
 */
export const EXPANSION_PHASE6_CALCULATORS: CalculatorDefinition[] = [
  {
    slug: "caffeine-intake-half-life-calculator",
    category: "health",
    tags: ["trending"],
    featured: true,
    keywords: [
      "caffeine intake calculator",
      "daily caffeine half life",
      "caffeine bedtime cutoff",
      "fda 400mg caffeine limit",
      "48 hour caffeine decay",
      "coffee espresso tea caffeine tracker",
    ],
    name: "Daily Caffeine Intake & Half-Life Calculator",
    nameAr: "حاسبة الكافيين اليومي وعمر النصف",
    description:
      "Track multi-dose daily caffeine, 48-hour active decay curve, FDA 400 mg limit, bedtime level, and safe last-cup cutoff.",
    descriptionAr:
      "احسب جرعات الكافيين اليومية ومنحنى التحلل لـ 48 ساعة وحد FDA (400 ملغ) والمتبقي وقت النوم وأفضل وقت لآخر كوب.",
    formula: "C(t) = Σ Dᵢ × 0.5^((t − tᵢ,eff) / t½);  t_cut = bedtime − t½ × log₂(D / threshold)",
    fields: [
      { key: "dose1Mg", label: "Morning Dose (mg)", labelAr: "جرعة الصباح (ملغ)", defaultValue: 95, min: 0, max: 1000 },
      { key: "dose1Hour", label: "Morning Time (0–23 h)", labelAr: "وقت الصباح (ساعة)", defaultValue: 8, min: 0, max: 23, step: "0.5" },
      { key: "dose2Mg", label: "Afternoon Dose (mg)", labelAr: "جرعة بعد الظهر (ملغ)", defaultValue: 80, min: 0, max: 1000 },
      { key: "dose2Hour", label: "Afternoon Time (0–23 h)", labelAr: "وقت بعد الظهر (ساعة)", defaultValue: 15, min: 0, max: 23, step: "0.5" },
      { key: "halfLife", label: "Half-Life (hours)", labelAr: "عمر النصف (ساعات)", defaultValue: DEFAULT_HALF_LIFE_HOURS, min: 1.5, max: 12, step: "0.5" },
      { key: "bedtimeHour", label: "Bedtime (0–23 h)", labelAr: "موعد النوم (ساعة)", defaultValue: 22.5, min: 0, max: 23.5, step: "0.5" },
      { key: "thresholdMg", label: "Sleep Threshold (mg)", labelAr: "حد النوم (ملغ)", defaultValue: DEFAULT_SLEEP_THRESHOLD_MG, min: 5, max: 300 },
    ],
    examples: [
      {
        slug: "coffee-and-afternoon-energy",
        title: "Morning Coffee (95 mg) + 3 PM Energy Drink (80 mg)",
        titleAr: "قهوة الصباح (95 ملغ) + مشروب طاقة 3 عصراً (80 ملغ)",
        summary: "Models a 175 mg day with 5-hour half-life and 10:30 PM bedtime.",
        summaryAr: "يحاكي يوماً بإجمالي 175 ملغ وعمر نصف 5 ساعات وموعد نوم 10:30 مساءً.",
        inputs: { dose1Mg: 95, dose1Hour: 8, dose2Mg: 80, dose2Hour: 15, halfLife: 5, bedtimeHour: 22.5, thresholdMg: 50 },
      },
      {
        slug: "single-200mg-morning",
        title: "Single 200 mg Morning Dose at 8:00 AM",
        titleAr: "جرعة صباحية واحدة 200 ملغ الساعة 8:00",
        summary: "Shows decay to ~26.8 mg by 10:30 PM and ~3.1 mg after 30 hours.",
        summaryAr: "يوضح الانخفاض إلى نحو 26.8 ملغ عند النوم و3.1 ملغ بعد 30 ساعة.",
        inputs: { dose1Mg: 200, dose1Hour: 8, dose2Mg: 0, dose2Hour: 15, halfLife: 5, bedtimeHour: 22.5, thresholdMg: 50 },
      },
    ],
    compute: (v, locale) => {
      const c = getExpansionPhase6Bundle(locale).caffeineIntake;
      const toClock = (h: number) => {
        const clamped = ((Math.round(h * 60) % 1440) + 1440) % 1440;
        return `${String(Math.floor(clamped / 60)).padStart(2, "0")}:${String(clamped % 60).padStart(2, "0")}`;
      };
      const doses = [];
      const d1 = Math.max(0, num(v.dose1Mg, 95));
      const d2 = Math.max(0, num(v.dose2Mg, 80));
      if (d1 > 0) doses.push({ id: "1", preset: "brewedCoffee" as const, label: c.presets.brewedCoffee, mg: d1, time: toClock(num(v.dose1Hour, 8)) });
      if (d2 > 0) doses.push({ id: "2", preset: "energyDrink" as const, label: c.presets.energyDrink, mg: d2, time: toClock(num(v.dose2Hour, 15)) });

      const res = simulateCaffeineIntake({
        doses,
        halfLifeHours: Math.max(1.5, Math.min(12, num(v.halfLife, DEFAULT_HALF_LIFE_HOURS))),
        bedtime: toClock(num(v.bedtimeHour, 22.5)),
        thresholdMg: Math.max(5, Math.min(300, num(v.thresholdMg, DEFAULT_SLEEP_THRESHOLD_MG))),
        absorptionLagEnabled: false,
        absorptionLagHours: DEFAULT_ABSORPTION_LAG_HOURS,
        weightUnit: "kg",
        cutoffDoseMg: d1 || 95,
      });

      return {
        metrics: [
          { label: c.outputs.atBedtime, value: `${fmt(res.caffeineAtBedtimeMg, locale, 1)} mg`, highlight: true },
          { label: c.outputs.totalDaily, value: `${fmt(res.totalDailyMg, locale, 0)} mg` },
          { label: c.outputs.fdaLimit, value: `${fmt(res.fdaLimitPct, locale, 0)}% (${FDA_DAILY_LIMIT_MG} mg)` },
          { label: c.outputs.sleepImpact, value: c.sleepImpactLabels[res.sleepImpact] },
          {
            label: c.outputs.latestSafeCutoff,
            value: res.latestSafeCutoffHour === null ? c.outputs.cutoffAnytime : res.latestSafeCutoffLabel,
          },
          {
            label: c.outputs.clearanceTime,
            value: res.clearanceTimeLabel ?? c.outputs.clearanceImmediate,
          },
        ],
      };
    },
  },
  {
    slug: "steps-to-calories-distance-calculator",
    category: "health",
    tags: ["trending"],
    featured: true,
    keywords: [
      "steps to calories calculator",
      "steps to distance km miles",
      "10000 steps calories burned",
      "walking calories met calculator",
      "stride length step calculator",
      "daily steps fat loss projection",
    ],
    name: "Steps to Calories & Distance Burned Calculator",
    nameAr: "حاسبة تحويل الخطوات إلى سعرات ومسافة",
    description:
      "Convert daily steps into calories burned (gross & net), distance, active minutes, stride length, and yearly fat-loss projections.",
    descriptionAr:
      "حوّل عدد الخطوات اليومية إلى سعرات حرارية (إجمالية وصافية)، ومسافة بالكيلومتر والميل، ودقائق نشاط، وتوقعات سنوية.",
    formula: "Distance = Steps × Stride;  Gross kcal = MET × kg × h;  Net kcal = (MET − 1) × kg × h",
    fields: [
      { key: "steps", label: "Daily Steps", labelAr: "الخطوات اليومية", defaultValue: 10000, min: 0, max: 100000, step: "500" },
      { key: "weightKg", label: "Weight (kg)", labelAr: "الوزن (كغ)", defaultValue: 70, min: 25, max: 300 },
      { key: "heightCm", label: "Height (cm)", labelAr: "الطول (سم)", defaultValue: 170, min: 100, max: 250 },
      {
        key: "pace",
        label: "Walking Pace",
        labelAr: "سرعة المشي",
        type: "select",
        defaultValue: "average",
        options: [
          { value: "slow", label: "Slow (2.5 mph / 2.8 MET)", labelAr: "بطيء (2.8 MET)" },
          { value: "average", label: "Average (3.0 mph / 3.5 MET)", labelAr: "متوسط (3.5 MET)" },
          { value: "brisk", label: "Brisk (4.0 mph / 4.3 MET)", labelAr: "سريع (4.3 MET)" },
        ],
      },
      {
        key: "incline",
        label: "Incline",
        labelAr: "الانحدار",
        type: "select",
        defaultValue: "flat",
        options: [
          { value: "flat", label: "Flat", labelAr: "مستوي" },
          { value: "lightHill", label: "Light Hill (+0.8 MET)", labelAr: "منحدر خفيف (+0.8 MET)" },
        ],
      },
      { key: "dailyGoal", label: "Daily Step Goal", labelAr: "الهدف اليومي", defaultValue: DEFAULT_DAILY_GOAL, min: 1000, max: 50000, step: "500" },
    ],
    examples: [
      {
        slug: "10000-steps-70kg",
        title: "10,000 Steps at Average Pace (70 kg, 170 cm)",
        titleAr: "10,000 خطوة بسرعة متوسطة (70 كغ، 170 سم)",
        summary: "Baseline daily walking estimate (~7.04 km, gross & net kcal).",
        summaryAr: "تقدير المشي اليومي القياسي (~7.04 كم، سعرات إجمالية وصافية).",
        inputs: { steps: 10000, weightKg: 70, heightCm: 170, pace: "average", incline: "flat", dailyGoal: 10000 },
      },
      {
        slug: "15000-steps-brisk-hill",
        title: "15,000 Brisk Steps with Light Hill",
        titleAr: "15,000 خطوة سريعة مع منحدر خفيف",
        summary: "Higher intensity routine showing weekly and yearly fat-loss equivalent.",
        summaryAr: "روتين أعلى شدة يوضح التوقع الأسبوعي والسنوي.",
        inputs: { steps: 15000, weightKg: 70, heightCm: 170, pace: "brisk", incline: "lightHill", dailyGoal: 10000 },
      },
    ],
    compute: (v, locale) => {
      const c = getExpansionPhase6Bundle(locale).stepsCalories;
      const paceVal = v.pace === "slow" || v.pace === "brisk" ? v.pace : "average";
      const inclineVal = v.incline === "lightHill" ? "lightHill" : "flat";
      const res = calculateStepsCalories({
        steps: Math.max(0, Math.min(100000, num(v.steps, 10000))),
        dailyGoal: Math.max(1000, Math.min(50000, num(v.dailyGoal, DEFAULT_DAILY_GOAL))),
        unitSystem: "metric",
        weightKg: Math.max(25, Math.min(300, num(v.weightKg, 70))),
        heightCm: Math.max(100, Math.min(250, num(v.heightCm, 170))),
        sex: "unspecified",
        age: 32,
        pace: paceVal,
        customSpeedKmh: 4.83,
        customStrideEnabled: false,
        customStrideCm: 70.4,
        incline: inclineVal,
      });

      return {
        metrics: [
          { label: c.outputs.grossCalories, value: `${fmt(res.grossKcal, locale, 0)} kcal`, highlight: true },
          { label: c.outputs.netCalories, value: `${fmt(res.netKcal, locale, 0)} kcal` },
          { label: c.outputs.distance, value: `${fmt(res.distanceKm, locale, 2)} km / ${fmt(res.distanceMi, locale, 2)} mi` },
          { label: c.outputs.activeTime, value: `${fmt(res.activeMinutes, locale, 0)} min` },
          { label: c.outputs.kcalPer1000, value: `${fmt(res.kcalPer1000Steps, locale, 1)} kcal` },
          { label: c.outputs.yearlyProj, value: `${fmt(res.yearlyNetKcal, locale, 0)} kcal (${fmt(res.yearlyFatLossKg, locale, 1)} kg)` },
        ],
      };
    },
  },
];
