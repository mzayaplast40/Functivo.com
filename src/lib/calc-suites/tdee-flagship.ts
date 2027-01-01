import { type CalculatorDefinition, fmt, num, pct } from "@/lib/calc-suites/types";
import { computeBmr } from "@/tdee/engine/bmr";
import { DEFAULT_TDEE_INPUT } from "@/tdee/engine/constants";
import { computeMacroTargets } from "@/tdee/engine/macros";
import { simulateBodyComposition } from "@/tdee/engine/simulate";
import { computeTdee } from "@/tdee/engine/tdee";
import { sanitizeTdeeInput } from "@/tdee/engine/validation";

export const TDEE_FLAGSHIP_CALCULATORS: CalculatorDefinition[] = [
  {
    slug: "precision-tdee-recomp-simulator",
    category: "health",
    tags: ["trending"],
    featured: true,
    keywords: [
      "tdee calculator",
      "body recomposition simulator",
      "hall 2011 energy balance",
      "forbes body fat partitioning",
      "macro calculator",
      "calorie cycling calculator",
      "bmr mifflin st jeor",
      "adaptive thermogenesis",
      "lean mass preservation",
      "hydration electrolyte calculator",
    ],
    name: "Precision TDEE, Macro & Body Recomposition Simulator",
    nameAr: "محاكي السعرات اليومية TDEE والماكروز وإعادة تشكيل الجسم الدقيق",
    description:
      "Dynamic Hall-2011 two-compartment body composition simulator with 5 BMR equations, TEF/NEAT/EAT breakdown, Forbes partitioning, safe goal solvers, 7-day carb cycling, and ±10% uncertainty bands.",
    descriptionAr:
      "محاكي ديناميكي لتكوين الجسم بنموذج Hall 2011 مع 5 معادلات BMR، وتحليل TEF وNEAT وEAT، وتجزئة فوربس، ومحللات أهداف آمنة، وتدوير كربوهيدرات أسبوعي مع نطاقات عدم يقين ±10%.",
    formula: "TDEE = (BMR + NEAT + Steps + EAT) / (1 − TEF) · ρ_F·dF + ρ_L·dL = I − E",
    fields: [
      { key: "weightKg", label: "Weight (kg)", labelAr: "الوزن (كجم)", defaultValue: 80, min: 30, max: 350 },
      { key: "heightCm", label: "Height (cm)", labelAr: "الطول (سم)", defaultValue: 178, min: 100, max: 250 },
      { key: "age", label: "Age (Years)", labelAr: "العمر (سنوات)", defaultValue: 30, min: 18, max: 110 },
      { key: "dailySteps", label: "Daily Steps", labelAr: "الخطوات اليومية", defaultValue: 8000, min: 0, max: 60000 },
      { key: "dailyDeltaKcal", label: "Daily Calorie Delta (kcal)", labelAr: "فارق السعرات اليومي (سعرة)", defaultValue: -400, min: -2000, max: 2000 },
      { key: "horizonWeeks", label: "Horizon (Weeks)", labelAr: "المدة (أسابيع)", defaultValue: 12, min: 1, max: 104 },
    ],
    examples: [
      {
        slug: "recomp-80kg-12w-cut",
        title: "80 kg Moderate 12-Week Fat Loss & Lean Retention",
        titleAr: "خسارة دهون معتدلة لوزن 80 كجم خلال 12 أسبوعاً مع الحفاظ على العضل",
        summary: "80 kg, 178 cm, 8,000 steps/day with a 400 kcal/day deficit over 12 weeks modeled with Hall-2011 adaptive thermogenesis.",
        summaryAr: "وزن 80 كجم، طول 178 سم، 8,000 خطوة يومياً مع عجز 400 سعرة/يوم لمدة 12 أسبوعاً وفق نموذج Hall 2011.",
        inputs: {
          weightKg: 80,
          heightCm: 178,
          age: 30,
          dailySteps: 8000,
          dailyDeltaKcal: -400,
          horizonWeeks: 12,
        },
      },
    ],
    compute: (vals, locale) => {
      const input = sanitizeTdeeInput({
        ...DEFAULT_TDEE_INPUT,
        weightKg: num(vals.weightKg, 80),
        heightCm: num(vals.heightCm, 178),
        age: Math.max(18, Math.round(num(vals.age, 30))),
        dailySteps: Math.max(0, Math.round(num(vals.dailySteps, 8000))),
        dailyCalorieDeltaKcal: num(vals.dailyDeltaKcal, -400),
        goalMode:
          num(vals.dailyDeltaKcal, -400) < -50
            ? "lose"
            : num(vals.dailyDeltaKcal, -400) > 50
              ? "gain"
              : "recomp",
        horizonWeeks: Math.max(1, Math.min(104, Math.round(num(vals.horizonWeeks, 12)))),
      });
      const bmr = computeBmr(input);
      const tdee = computeTdee(input, bmr.selectedKcal);
      const sim = simulateBodyComposition(input);
      const last = sim.points[sim.points.length - 1];
      const plannedIntake = last.intakeKcal;
      const macros = computeMacroTargets({
        targetCalories: plannedIntake,
        weightKg: input.weightKg,
        leanMassKg: bmr.leanMassKg,
        isDeficit: plannedIntake < tdee.tdeeKcal,
        config: input.macros,
      });

      return {
        metrics: [
          {
            label: "Baseline TDEE (±10%)",
            value: `${fmt(tdee.tdeeKcal, locale, 0)} kcal`,
            highlight: true,
          },
          {
            label: "Selected BMR",
            value: `${fmt(bmr.selectedKcal, locale, 0)} kcal`,
          },
          {
            label: "Projected End Weight",
            value: `${fmt(last.weightKg, locale, 1)} kg`,
          },
          {
            label: "Projected End Body Fat",
            value: pct(last.bodyFatPct, locale, 1),
          },
        ],
        breakdown: [
          { label: "BMR", value: Math.round(tdee.bmrKcal), color: "#0284c7" },
          { label: "NEAT + Steps", value: Math.round(tdee.occNeatKcal + tdee.stepsKcal), color: "#14b8a6" },
          { label: "Exercise (EAT)", value: Math.round(tdee.eatKcal), color: "#f59e0b" },
          { label: "TEF", value: Math.round(tdee.tefKcal), color: "#8b5cf6" },
        ],
        schedule: {
          headers: ["Week", "Weight (kg)", "Fat Mass (kg)", "Lean Mass (kg)", "TDEE (kcal)", "Macros P/C/F (g)"],
          rows: sim.points
            .filter((_, idx) => idx === 0 || idx === sim.points.length - 1 || idx % Math.max(1, Math.floor(sim.points.length / 8)) === 0)
            .slice(0, 10)
            .map((pt) => [
              String(Math.round(pt.week)),
              fmt(pt.weightKg, locale, 1),
              fmt(pt.fatMassKg, locale, 1),
              fmt(pt.leanMassKg, locale, 1),
              fmt(pt.tdeeKcal, locale, 0),
              `${fmt(macros.proteinG, locale, 0)}/${fmt(macros.carbsG, locale, 0)}/${fmt(macros.fatG, locale, 0)}`,
            ]),
        },
      };
    },
  },
];
