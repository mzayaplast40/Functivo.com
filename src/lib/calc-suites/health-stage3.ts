import { type CalculatorDefinition, fmt, num, pct, pick } from "@/lib/calc-suites/types";

export const HEALTH_STAGE3_CALCULATORS: CalculatorDefinition[] = [
  /* ------------------------------------------------------------------------ */
  /* 1. Macros Goal Calculator (Balanced, Keto, Athletic, High-Protein)       */
  /* ------------------------------------------------------------------------ */
  {
    slug: "macros-goal-calculator",
    category: "health",
    name: "Macros Calculator (Balanced, Keto & Athletic)",
    nameAr: "حاسبة أهداف الماكروز (متوازن، كيتو، رياضي)",
    description:
      "Split daily calories into exact grams of protein, carbohydrates, and fats across 6 diet presets (Balanced, Keto, Athletic, High-Protein, Low-Fat, Mediterranean) with per-meal targets.",
    descriptionAr:
      "قسّم سعراتك اليومية بدقة إلى جرامات بروتين وكربوهيدرات ودهون وفق 6 أنظمة غذائية (متوازن، كيتو، رياضي، عالي البروتين، منخفض الدهون، متوسطي) مع التوزيع لكل وجبة.",
    formula: "Protein g = kcal×P% ÷ 4 | Carbs g = kcal×C% ÷ 4 | Fat g = kcal×F% ÷ 9",
    fields: [
      { key: "dailyCalories", label: "Daily Calories (kcal)", labelAr: "السعرات اليومية المستهدفة", defaultValue: 2200, min: 1000, max: 6000, step: "50" },
      {
        key: "dietStyle",
        label: "Nutrition Preset",
        labelAr: "النظام الغذائي / الهدف",
        type: "select",
        defaultValue: "balanced",
        options: [
          { value: "balanced", label: "Balanced (30P / 40C / 30F)", labelAr: "متوازن (30P / 40C / 30F)" },
          { value: "keto", label: "Keto / Very Low-Carb (25P / 5C / 70F)", labelAr: "كيتو منخفض الكارب (25P / 5C / 70F)" },
          { value: "athletic", label: "Athletic Performance (30P / 45C / 25F)", labelAr: "رياضي وأداء عالٍ (30P / 45C / 25F)" },
          { value: "high-protein", label: "High Protein / Cut (40P / 35C / 25F)", labelAr: "تنشيف عالي البروتين (40P / 35C / 25F)" },
          { value: "low-fat", label: "Low Fat (30P / 50C / 20F)", labelAr: "منخفض الدهون (30P / 50C / 20F)" },
          { value: "mediterranean", label: "Mediterranean (25P / 45C / 30F)", labelAr: "النظام المتوسطي (25P / 45C / 30F)" },
        ],
      },
      {
        key: "mealsPerDay",
        label: "Meals per Day",
        labelAr: "عدد الوجبات اليومية",
        type: "select",
        defaultValue: "4",
        options: [
          { value: "2", label: "2 Meals", labelAr: "وجبتان" },
          { value: "3", label: "3 Meals", labelAr: "3 وجبات" },
          { value: "4", label: "4 Meals", labelAr: "4 وجبات" },
          { value: "5", label: "5 Meals", labelAr: "5 وجبات" },
          { value: "6", label: "6 Meals", labelAr: "6 وجبات" },
        ],
      },
    ],
    examples: [
      {
        slug: "balanced-2200-kcal",
        title: "2,200 kcal Balanced Plan (4 Meals)",
        titleAr: "خطة متوازنة 2,200 سعرة (4 وجبات)",
        summary: "165g protein, 220g carbs, and 73g fat evenly divided across 4 daily meals.",
        summaryAr: "165 جم بروتين و220 جم كربوهيدرات و73 جم دهون موزّعة على 4 وجبات.",
        inputs: { dailyCalories: 2200, dietStyle: "balanced", mealsPerDay: "4" },
      },
      {
        slug: "keto-1800-kcal",
        title: "1,800 kcal Keto Split",
        titleAr: "نظام كيتو 1,800 سعرة",
        summary: "Low-carb 23g/day target with 113g protein and 140g healthy fats.",
        summaryAr: "23 جم كربوهيدرات يومياً مع 113 جم بروتين و140 جم دهون صحية.",
        inputs: { dailyCalories: 1800, dietStyle: "keto", mealsPerDay: "3" },
      },
    ],
    compute: (v, locale) => {
      const kcal = Math.min(6000, Math.max(1000, num(v.dailyCalories, 2200)));
      const meals = Math.min(6, Math.max(2, Math.round(num(v.mealsPerDay, 4))));
      const style = String(v.dietStyle || "balanced");

      const presets: Record<string, { labelAr: string; labelEn: string; p: number; c: number; f: number }> = {
        balanced: { labelAr: "متوازن", labelEn: "Balanced", p: 30, c: 40, f: 30 },
        keto: { labelAr: "كيتو", labelEn: "Keto", p: 25, c: 5, f: 70 },
        athletic: { labelAr: "رياضي", labelEn: "Athletic", p: 30, c: 45, f: 25 },
        "high-protein": { labelAr: "عالي البروتين", labelEn: "High Protein", p: 40, c: 35, f: 25 },
        "low-fat": { labelAr: "منخفض الدهون", labelEn: "Low Fat", p: 30, c: 50, f: 20 },
        mediterranean: { labelAr: "متوسطي", labelEn: "Mediterranean", p: 25, c: 45, f: 30 },
      };
      const sel = presets[style] || presets.balanced;

      const pG = Math.round((kcal * (sel.p / 100)) / 4);
      const cG = Math.round((kcal * (sel.c / 100)) / 4);
      const fG = Math.round((kcal * (sel.f / 100)) / 9);

      const tone: "info" | "safe" | "warn" = style === "keto" ? "warn" : sel.p >= 28 ? "safe" : "info";
      const statusLabel = pick(
        locale,
        `نظام ${sel.labelEn === "Balanced" ? "متوازن" : sel.labelAr} (${sel.p}P/${sel.c}C/${sel.f}F)`,
        `${sel.labelEn} Split (${sel.p}P / ${sel.c}C / ${sel.f}F)`
      );

      return {
        metrics: [
          { label: "Protein Daily Target", value: `${fmt(pG, locale, 0)} g (${sel.p}%)`, highlight: true },
          { label: "Carbohydrates Daily Target", value: `${fmt(cG, locale, 0)} g (${sel.c}%)` },
          { label: "Fats Daily Target", value: `${fmt(fG, locale, 0)} g (${sel.f}%)` },
          { label: "Per-Meal Macros (P / C / F)", value: `${fmt(pG / meals, locale, 0)}g / ${fmt(cG / meals, locale, 0)}g / ${fmt(fG / meals, locale, 0)}g` },
          { label: "Calories per Meal", value: `${fmt(kcal / meals, locale, 0)} kcal` },
        ],
        breakdown: [
          { label: `Protein (${sel.p}%)`, value: Math.round(kcal * (sel.p / 100)), color: "#0ea5e9" },
          { label: `Carbs (${sel.c}%)`, value: Math.round(kcal * (sel.c / 100)), color: "#10b981" },
          { label: `Fats (${sel.f}%)`, value: Math.round(kcal * (sel.f / 100)), color: "#f59e0b" },
        ],
        gauge: {
          value: sel.p,
          min: 10,
          max: 50,
          unit: "% P",
          statusLabel,
          statusTone: tone,
          zones: [
            { label: pick(locale, "منخفض", "Low"), end: 18, tone: "info" },
            { label: pick(locale, "مثالي", "Optimal"), end: 35, tone: "safe" },
            { label: pick(locale, "عالٍ جداً", "Very High"), end: 50, tone: "warn" },
          ],
        },
        schedule: {
          headers: ["Diet Preset", "Protein (g)", "Carbs (g)", "Fats (g)"],
          rows: Object.values(presets).map((pr) => [
            pick(locale, pr.labelAr, pr.labelEn),
            `${Math.round((kcal * (pr.p / 100)) / 4)} g (${pr.p}%)`,
            `${Math.round((kcal * (pr.c / 100)) / 4)} g (${pr.c}%)`,
            `${Math.round((kcal * (pr.f / 100)) / 9)} g (${pr.f}%)`,
          ]),
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 2. Daily Protein Intake Calculator (0.8 to 2.2 g/kg)                     */
  /* ------------------------------------------------------------------------ */
  {
    slug: "daily-protein-intake",
    category: "health",
    name: "Daily Protein Intake Calculator (0.8–2.2 g/kg)",
    nameAr: "حاسبة البروتين اليومي لكل كيلوجرام",
    description:
      "Calculate your optimal daily protein grams from sedentary baseline (0.8 g/kg) up to hypertrophy and athlete muscle building (2.2 g/kg), with per-meal split and safe range table.",
    descriptionAr:
      "احسب احتياجك اليومي الدقيق من البروتين لكل كيلوجرام من وزن الجسم بدايةً من الخمول (0.8 جم/كجم) وحتى بناء العضلات والرياضيين (2.2 جم/كجم) مع التقسيم لكل وجبة.",
    formula: "Daily Protein (g) = Weight (kg) × Activity Factor (0.8–2.2 g/kg)",
    fields: [
      {
        key: "unitSystem",
        label: "Measurement Units",
        labelAr: "نظام القياس",
        type: "select",
        defaultValue: "metric",
        options: [
          { value: "metric", label: "Metric (kg)", labelAr: "متري (كجم)" },
          { value: "imperial", label: "Imperial (lb)", labelAr: "إمبراطوري (رطل)" },
        ],
      },
      { key: "weightKg", label: "Body Weight (kg / lb)", labelAr: "وزن الجسم (كجم / رطل)", defaultValue: 75, min: 25, max: 500, step: "0.5" },
      {
        key: "proteinGoal",
        label: "Activity & Goal Tier",
        labelAr: "مستوى النشاط والهدف",
        type: "select",
        defaultValue: "1.6",
        options: [
          { value: "0.8", label: "Sedentary Minimum (0.8 g/kg)", labelAr: "خمول / الحد الأدنى (0.8 جم/كجم)" },
          { value: "1.0", label: "Lightly Active / Maintenance (1.0 g/kg)", labelAr: "نشاط خفيف / صيانة (1.0 جم/كجم)" },
          { value: "1.3", label: "Endurance & Cardio (1.3 g/kg)", labelAr: "تمارين تحمل وجري (1.3 جم/كجم)" },
          { value: "1.6", label: "Weight Loss / Preserve Muscle (1.6 g/kg)", labelAr: "خسارة وزن وحفظ عضل (1.6 جم/كجم)" },
          { value: "1.8", label: "Strength & Fitness (1.8 g/kg)", labelAr: "قوة ولياقة منتظمة (1.8 جم/كجم)" },
          { value: "2.0", label: "Muscle Hypertrophy (2.0 g/kg)", labelAr: "بناء وضخامة عضلية (2.0 جم/كجم)" },
          { value: "2.2", label: "Heavy Training / Athlete (2.2 g/kg)", labelAr: "رياضي / تدريب شاق (2.2 جم/كجم)" },
        ],
      },
      {
        key: "mealsPerDay",
        label: "Meals per Day",
        labelAr: "عدد الوجبات اليومية",
        type: "select",
        defaultValue: "4",
        options: [
          { value: "2", label: "2 Meals", labelAr: "وجبتان" },
          { value: "3", label: "3 Meals", labelAr: "3 وجبات" },
          { value: "4", label: "4 Meals", labelAr: "4 وجبات" },
          { value: "5", label: "5 Meals", labelAr: "5 وجبات" },
        ],
      },
    ],
    examples: [
      {
        slug: "protein-75kg-muscle-preserve",
        title: "75 kg Active Adult (1.6 g/kg)",
        titleAr: "بالغ نشيط 75 كجم (1.6 جم/كجم)",
        summary: "120 g protein/day (30 g per meal across 4 meals) = 480 kcal.",
        summaryAr: "120 جم بروتين يومياً (30 جم لكل وجبة عبر 4 وجبات) أي 480 سعرة.",
        inputs: { unitSystem: "metric", weightKg: 75, proteinGoal: "1.6", mealsPerDay: "4" },
      },
      {
        slug: "protein-82kg-bulk",
        title: "82 kg Muscle Building (2.0 g/kg)",
        titleAr: "بناء عضلات لوزن 82 كجم (2.0 جم/كجم)",
        summary: "164 g protein/day for hypertrophy and optimal muscle recovery.",
        summaryAr: "164 جم بروتين يومياً لدعم النمو العضلي والتعافي.",
        inputs: { unitSystem: "metric", weightKg: 82, proteinGoal: "2.0", mealsPerDay: "4" },
      },
    ],
    compute: (v, locale) => {
      const imperial = String(v.unitSystem || "metric") === "imperial";
      const rawW = Math.max(25, num(v.weightKg, imperial ? 165 : 75));
      const wKg = Math.min(250, Math.max(25, imperial ? rawW * 0.45359237 : rawW));
      const factor = Math.min(2.6, Math.max(0.8, num(v.proteinGoal, 1.6)));
      const meals = Math.min(5, Math.max(2, Math.round(num(v.mealsPerDay, 4))));

      const dailyG = wKg * factor;
      const minG = wKg * Math.max(0.8, factor - 0.2);
      const maxG = wKg * Math.min(2.4, factor + 0.2);
      const perMealG = dailyG / meals;
      const proteinKcal = dailyG * 4;

      const statusTone: "info" | "safe" | "warn" =
        factor <= 1.0 ? "info" : factor <= 2.0 ? "safe" : "warn";
      const statusLabel =
        factor <= 0.8
          ? pick(locale, "الحد الأدنى للصحة العامة", "RDA Minimum Baseline")
          : factor <= 1.3
          ? pick(locale, "ملائم للنشاط الخفيف والتحمل", "Active / Endurance Level")
          : factor <= 2.0
          ? pick(locale, "مثالي لحفظ وبناء العضلات", "Optimal Lean Mass Zone")
          : pick(locale, "سقف الرياضيين العالي (اشرب ماء كافٍ)", "High Athletic Target");

      const tiers: Array<[number, string, string]> = [
        [0.8, "خمول / الحد الأدنى (RDA)", "Sedentary Minimum"],
        [1.0, "نشاط خفيف وصيانة", "General Maintenance"],
        [1.3, "تمارين تحمل وكارديو", "Endurance Training"],
        [1.6, "تنشيف وخسارة دهون", "Fat Loss / Retention"],
        [1.8, "قوة ولياقة منتظمة", "Strength & Fitness"],
        [2.0, "بناء وضخامة عضلية", "Muscle Hypertrophy"],
        [2.2, "رياضي محترف / مكثف", "Peak Athletic Load"],
      ];

      return {
        metrics: [
          { label: "Daily Protein Target", value: `${fmt(dailyG, locale, 0)} g/day`, highlight: true },
          { label: "Protein per Meal", value: `${fmt(perMealG, locale, 0)} g × ${meals}` },
          { label: "Selected Factor", value: `${fmt(factor, locale, 1)} g/kg` },
          { label: "Recommended Range", value: `${fmt(minG, locale, 0)} – ${fmt(maxG, locale, 0)} g/day` },
          { label: "Calories from Protein", value: `${fmt(proteinKcal, locale, 0)} kcal/day` },
        ],
        breakdown: [
          { label: "Target Protein (kcal)", value: Math.round(proteinKcal), color: "#0ea5e9" },
          { label: "RDA Baseline (0.8 g/kg)", value: Math.round(wKg * 0.8 * 4), color: "#64748b" },
        ],
        gauge: {
          value: Number(factor.toFixed(1)),
          min: 0.6,
          max: 2.6,
          unit: "g/kg",
          statusLabel,
          statusTone,
          zones: [
            { label: pick(locale, "أساسي", "RDA"), end: 1.1, tone: "info" },
            { label: pick(locale, "مثالي", "Optimal"), end: 2.0, tone: "safe" },
            { label: pick(locale, "رياضي+", "High"), end: 2.6, tone: "warn" },
          ],
        },
        schedule: {
          headers: ["Factor (g/kg)", "Goal / Activity", "Daily Protein (g)", "Per Meal"],
          rows: tiers.map(([f, ar, en]) => [
            `${fmt(f, locale, 1)} g/kg`,
            pick(locale, ar, en),
            `${fmt(wKg * f, locale, 0)} g`,
            `${fmt((wKg * f) / meals, locale, 0)} g`,
          ]),
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 3. Daily Fiber Intake Calculator (Age, Sex & Calories)                   */
  /* ------------------------------------------------------------------------ */
  {
    slug: "daily-fiber-intake",
    category: "health",
    name: "Daily Fiber Intake Calculator (IOM / WHO)",
    nameAr: "حاسبة الألياف الغذائية اليومية",
    description:
      "Calculate recommended daily dietary fiber from daily calories (14 g per 1,000 kcal) and age/sex DRI guidelines, split into soluble and insoluble fiber with hydration guidance.",
    descriptionAr:
      "احسب احتياجك اليومي من الألياف الغذائية حسب العمر والجنس والسعرات اليومية (14 جم لكل 1,000 سعرة) مع تقسيم الألياف الذائبة وغير الذائبة وتوصية شرب الماء.",
    formula: "Fiber (g) = (Daily Calories ÷ 1,000) × 14 g (cross-checked with DRI)",
    fields: [
      {
        key: "sex",
        label: "Biological Sex",
        labelAr: "الجنس",
        type: "select",
        defaultValue: "male",
        options: [
          { value: "male", label: "Male", labelAr: "ذكر" },
          { value: "female", label: "Female", labelAr: "أنثى" },
        ],
      },
      {
        key: "ageGroup",
        label: "Age Group",
        labelAr: "الفئة العمرية",
        type: "select",
        defaultValue: "adult",
        options: [
          { value: "child", label: "Children (4–8 yrs)", labelAr: "أطفال (4–8 سنوات)" },
          { value: "youth", label: "Youth / Teens (9–18 yrs)", labelAr: "يافعون (9–18 سنة)" },
          { value: "adult", label: "Adults (19–50 yrs)", labelAr: "بالغون (19–50 سنة)" },
          { value: "older", label: "Adults 51+ yrs", labelAr: "51 سنة فأكثر" },
        ],
      },
      { key: "dailyCalories", label: "Daily Calories (kcal)", labelAr: "السعرات الحرارية اليومية", defaultValue: 2200, min: 1000, max: 5000, step: "50" },
    ],
    examples: [
      {
        slug: "adult-male-2200-fiber",
        title: "Adult Male · 2,200 kcal",
        titleAr: "رجل بالغ · 2,200 سعرة",
        summary: "Calorie formula suggests 31 g/day while DRI recommends 38 g/day (target 31–38 g).",
        summaryAr: "معادلة السعرات تقترح 31 جم يومياً، ومعيار DRI للرجال 38 جم يومياً.",
        inputs: { sex: "male", ageGroup: "adult", dailyCalories: 2200 },
      },
      {
        slug: "adult-female-1800-fiber",
        title: "Adult Female · 1,800 kcal",
        titleAr: "امرأة بالغة · 1,800 سعرة",
        summary: "25 g/day matches both the 14 g/1,000 kcal rule and the adult female DRI.",
        summaryAr: "25 جم يومياً تطابق معادلة السعرات ومعيار DRI للنساء.",
        inputs: { sex: "female", ageGroup: "adult", dailyCalories: 1800 },
      },
    ],
    compute: (v, locale) => {
      const isFemale = String(v.sex || "male") === "female";
      const group = String(v.ageGroup || "adult");
      const kcal = Math.min(5000, Math.max(1000, num(v.dailyCalories, 2200)));

      const byCal = (kcal / 1000) * 14;
      const driMap: Record<string, number> = {
        child: 25,
        youth: isFemale ? 26 : 31,
        adult: isFemale ? 25 : 38,
        older: isFemale ? 21 : 30,
      };
      const dri = driMap[group] ?? (isFemale ? 25 : 38);
      const recommended = Math.round((byCal + dri) / 2);
      const soluble = Math.round(recommended * 0.25);
      const insoluble = recommended - soluble;
      const extraWaterMl = Math.round(recommended * 15);

      return {
        metrics: [
          { label: "Recommended Daily Fiber", value: `${fmt(recommended, locale, 0)} g/day`, highlight: true },
          { label: "By Calories (14 g / 1,000 kcal)", value: `${fmt(byCal, locale, 1)} g/day` },
          { label: "Age & Sex DRI Standard", value: `${fmt(dri, locale, 0)} g/day` },
          { label: "Soluble / Insoluble Split", value: `${soluble}g / ${insoluble}g` },
          { label: "Suggested Extra Water", value: `+${fmt(extraWaterMl, locale, 0)} ml` },
        ],
        breakdown: [
          { label: "Soluble Fiber (25%)", value: soluble, color: "#10b981" },
          { label: "Insoluble Fiber (75%)", value: insoluble, color: "#0ea5e9" },
        ],
        gauge: {
          value: recommended,
          min: 10,
          max: 55,
          unit: "g",
          statusLabel: pick(locale, `الهدف اليومي الموصى به (${recommended} جم)`, `Target ${recommended} g/day`),
          statusTone: recommended >= dri * 0.85 ? "safe" : "warn",
          zones: [
            { label: pick(locale, "قليل", "Low"), end: 18, tone: "danger" },
            { label: pick(locale, "معتدل", "Fair"), end: 24, tone: "warn" },
            { label: pick(locale, "مثالي", "Optimal"), end: 42, tone: "safe" },
            { label: pick(locale, "مرتفع", "High"), end: 55, tone: "info" },
          ],
        },
        schedule: {
          headers: ["Age Group", "Women DRI", "Men DRI", "Top Food Source"],
          rows: [
            [pick(locale, "أطفال (4–8)", "Children (4–8)"), "25 g", "25 g", pick(locale, "الشوفان، التفاح، البازلاء", "Oats, apples, peas")],
            [pick(locale, "يافعون (9–18)", "Youth (9–18)"), "26 g", "31 g", pick(locale, "التوت، الفاصوليا، الخبز الأسمر", "Berries, beans, whole grains")],
            [pick(locale, "بالغون (19–50)", "Adults (19–50)"), "25 g", "38 g", pick(locale, "العدس، بذور الشيا، الأفوكادو", "Lentils, chia seeds, avocado")],
            [pick(locale, "51 سنة فأكثر", "Adults 51+"), "21 g", "30 g", pick(locale, "الكمثرى، البروكلي، الحمص", "Pears, broccoli, chickpeas")],
          ],
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 4. Daily Free & Added Sugar Limit Calculator (WHO & AHA)                 */
  /* ------------------------------------------------------------------------ */
  {
    slug: "daily-sugar-intake-limit",
    category: "health",
    name: "Daily Sugar Limit Calculator (WHO & AHA)",
    nameAr: "حاسبة الحد الأقصى للسكر المضاف (WHO & AHA)",
    description:
      "Compare your daily added sugar consumption against World Health Organization (<10% standard, <5% ideal) and American Heart Association limits for adults and children, including annual weight impact and beverage equivalents.",
    descriptionAr:
      "قارن استهلاكك اليومي من السكر المضاف بحدود منظمة الصحة العالمية (أقل من 10% قياسي، وأقل من 5% مثالي) وجمعية القلب الأمريكية للبالغين والأطفال مع مقارنة المشروبات الشائعة.",
    formula: "WHO 10% Limit (g) = (Daily kcal × 0.10) ÷ 4 | 1 tsp ≈ 4 g sugar",
    fields: [
      {
        key: "group",
        label: "Age Profile",
        labelAr: "الفئة العمرية",
        type: "select",
        defaultValue: "adult",
        options: [
          { value: "adult", label: "Adult (18+ yrs)", labelAr: "بالغ (18 سنة فأكثر)" },
          { value: "child", label: "Child / Teen (AHA ≤ 25 g)", labelAr: "طفل / يافع (حد AHA ≤ 25 جم)" },
        ],
      },
      {
        key: "sex",
        label: "Biological Sex",
        labelAr: "الجنس",
        type: "select",
        defaultValue: "male",
        options: [
          { value: "male", label: "Male (AHA ≤ 36 g)", labelAr: "ذكر (حد AHA ≤ 36 جم)" },
          { value: "female", label: "Female (AHA ≤ 25 g)", labelAr: "أنثى (حد AHA ≤ 25 جم)" },
        ],
      },
      { key: "dailyCalories", label: "Daily Calories (kcal)", labelAr: "السعرات الحرارية اليومية", defaultValue: 2000, min: 1000, max: 5000, step: "50" },
      { key: "currentSugarG", label: "Your Daily Added Sugar (g)", labelAr: "استهلاكك الحالي من السكر المضاف (جم)", defaultValue: 30, min: 0, max: 250, step: "1" },
    ],
    examples: [
      {
        slug: "sugar-2000-kcal-30g",
        title: "2,000 kcal · 30 g Added Sugar",
        titleAr: "2,000 سعرة · 30 جم سكر مضاف",
        summary: "6% of daily calories — safely under WHO's 10% ceiling (50 g) and AHA's male cap (36 g).",
        summaryAr: "يمثل 6% من السعرات — دون سقف WHO (50 جم) وحد جمعية القلب للرجال (36 جم).",
        inputs: { group: "adult", sex: "male", dailyCalories: 2000, currentSugarG: 30 },
      },
      {
        slug: "sugar-child-1600-kcal",
        title: "Child · 1,600 kcal / 28 g Added Sugar",
        titleAr: "طفل · 1,600 سعرة / 28 جم سكر مضاف",
        summary: "Slightly above the pediatric AHA cap (25 g / 6 tsp) — swapping one sweet drink restores balance.",
        summaryAr: "يتجاوز حد جمعية القلب للأطفال (25 جم) بقليل؛ استبدال مشروب محلى يعيد التوازن.",
        inputs: { group: "child", sex: "male", dailyCalories: 1600, currentSugarG: 28 },
      },
    ],
    compute: (v, locale) => {
      const isChild = String(v.group || "adult") === "child";
      const isFemale = String(v.sex || "male") === "female";
      const kcal = Math.min(5000, Math.max(1000, num(v.dailyCalories, isChild ? 1600 : 2000)));
      const currentG = Math.min(250, Math.max(0, num(v.currentSugarG, 30)));

      const who10G = (kcal * 0.1) / 4;
      const who5G = (kcal * 0.05) / 4;
      const ahaG = isChild || isFemale ? 25 : 36;
      const currentPct = ((currentG * 4) / kcal) * 100;
      const tsps = currentG / 4;
      const yearlyKg = (currentG * 365) / 1000;
      const remainingG = Math.max(0, who10G - currentG);

      let statusLabel: string;
      let statusTone: "safe" | "warn" | "danger";
      if (currentG <= who5G) {
        statusLabel = pick(locale, "مثالي (≤ 5% من السعرات)", "Ideal (≤ 5% of Calories)");
        statusTone = "safe";
      } else if (currentG <= Math.min(ahaG, who10G)) {
        statusLabel = pick(locale, "آمن ضمن حد WHO وAHA", "Safe (Within WHO & AHA)");
        statusTone = "safe";
      } else if (currentG <= who10G) {
        statusLabel = pick(locale, "ضمن سقف WHO (< 10%) وفوق AHA", "Below WHO 10%, Above AHA");
        statusTone = "warn";
      } else {
        statusLabel = pick(locale, "مرتفع — تجاوز حد WHO", "High — Above WHO 10% Cap");
        statusTone = "danger";
      }

      return {
        metrics: [
          { label: "WHO Standard Limit (<10%)", value: `${fmt(who10G, locale, 0)} g (${fmt(who10G / 4, locale, 1)} tsp)`, highlight: true },
          { label: "WHO Ideal Target (<5%)", value: `${fmt(who5G, locale, 0)} g (${fmt(who5G / 4, locale, 1)} tsp)` },
          { label: "AHA Daily Limit", value: `${ahaG} g (${fmt(ahaG / 4, locale, 1)} tsp)` },
          { label: "Your Current Sugar Share", value: `${pct(currentPct, locale, 1)} (${fmt(tsps, locale, 1)} tsp)` },
          { label: "Calories from Sugar", value: `${fmt(currentG * 4, locale, 0)} kcal` },
          { label: "Annual Sugar Accumulation", value: `${fmt(yearlyKg, locale, 1)} kg/yr (${fmt(remainingG, locale, 0)} g left today)` },
        ],
        breakdown: [
          { label: "Your Sugar Intake (g)", value: Math.round(currentG), color: statusTone === "safe" ? "#10b981" : statusTone === "warn" ? "#f59e0b" : "#ef4444" },
          { label: "Remaining to WHO 10%", value: Math.max(0, Math.round(who10G - currentG)), color: "#334155" },
        ],
        gauge: {
          value: Math.round(currentG),
          min: 0,
          max: Math.max(80, Math.round(who10G * 1.8)),
          unit: "g",
          statusLabel,
          statusTone,
          zones: [
            { label: pick(locale, "مثالي", "Ideal"), end: Math.round(who5G), tone: "safe" },
            { label: pick(locale, "مقبول", "Limit"), end: Math.round(who10G), tone: "warn" },
            { label: pick(locale, "مرتفع", "Excess"), end: Math.max(80, Math.round(who10G * 1.8)), tone: "danger" },
          ],
        },
        schedule: {
          headers: ["Guideline", "Daily Grams", "Teaspoons", "Health Goal"],
          rows: [
            ["WHO Ideal (5%)", `${fmt(who5G, locale, 0)} g`, `${fmt(who5G / 4, locale, 1)}`, pick(locale, "أفضل حماية للأسنان والأيض", "Best metabolic & dental protection")],
            [isChild ? "AHA Child Cap" : "AHA Cap", `${ahaG} g`, `${fmt(ahaG / 4, locale, 1)}`, pick(locale, "الوقاية من أمراض القلب", "Cardiovascular health target")],
            ["WHO Standard (10%)", `${fmt(who10G, locale, 0)} g`, `${fmt(who10G / 4, locale, 1)}`, pick(locale, "الحد الأقصى اليومي العام", "Upper safe population cap")],
            [pick(locale, "علبة مشروب غازي (330 مل)", "Soda Can (330 ml)"), "35 g", "8.8", pick(locale, "يعادل ~97% من حد الرجال", "~97% of adult male AHA limit")],
            [pick(locale, "شاي مثلج محلى (500 مل)", "Bottled Iced Tea (500 ml)"), "28 g", "7.0", pick(locale, "يفوق حد الأطفال والنساء", "Exceeds child/female AHA cap")],
          ],
        },
      };
    },
  },
];
