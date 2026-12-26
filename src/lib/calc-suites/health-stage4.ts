import { type CalculatorDefinition, fmt, num, pct, pick } from "@/lib/calc-suites/types";

export const HEALTH_STAGE4_CALCULATORS: CalculatorDefinition[] = [
  /* ------------------------------------------------------------------------ */
  /* 1. Nutrient Density Calculator (Per 100 kcal — NRF-Inspired Index)       */
  /* ------------------------------------------------------------------------ */
  {
    slug: "nutrient-density-calculator",
    category: "health",
    name: "Nutrient Density Calculator (Per 100 kcal)",
    nameAr: "حاسبة كثافة المغذيات للطعام (لكل 100 سعرة)",
    description:
      "Evaluate nutritional quality per 100 calories using an NRF-inspired Nutrient Density Score that weighs protein, fiber, and micronutrients against saturated fat, added sugar, and sodium.",
    descriptionAr:
      "قيّم القيمة الغذائية الحقيقية لأي طعام لكل 100 سعرة حرارية باستخدام مؤشر كثافة المغذيات (NRF) الذي يوازن البروتين والألياف والفيتامينات مقابل الدهون المشبعة والسكر والصوديوم.",
    formula: "Score = (Protein + Fiber + Micronutrients %DV) − (SatFat + Sugar + Sodium %DV) per 100 kcal",
    fields: [
      { key: "foodCalories", label: "Serving Calories (kcal)", labelAr: "سعرات الحصة الغذائية (kcal)", defaultValue: 180, min: 10, max: 2000, step: "10" },
      { key: "proteinG", label: "Protein (g)", labelAr: "البروتين (جم)", defaultValue: 14, min: 0, max: 150, step: "0.5" },
      { key: "fiberG", label: "Dietary Fiber (g)", labelAr: "الألياف الغذائية (جم)", defaultValue: 6, min: 0, max: 60, step: "0.5" },
      { key: "micronutrientDv", label: "Key Vitamins & Minerals (sum %DV)", labelAr: "مجموع الفيتامينات والمعادن (% من اليومي)", defaultValue: 75, min: 0, max: 500, step: "5" },
      { key: "satFatG", label: "Saturated Fat (g)", labelAr: "الدهون المشبعة (جم)", defaultValue: 1.5, min: 0, max: 100, step: "0.5" },
      { key: "addedSugarG", label: "Added Sugar (g)", labelAr: "السكر المضاف (جم)", defaultValue: 2, min: 0, max: 150, step: "0.5" },
      { key: "sodiumMg", label: "Sodium (mg)", labelAr: "الصوديوم (ملجم)", defaultValue: 160, min: 0, max: 5000, step: "10" },
    ],
    examples: [
      {
        slug: "greek-yogurt-berries",
        title: "Nutrient-Rich Bowl (180 kcal · 14 g Protein)",
        titleAr: "وجبة عالية القيمة (180 سعرة · 14 جم بروتين)",
        summary: "Scores high per 100 kcal thanks to strong protein/fiber density and minimal sugar/sodium.",
        summaryAr: "تحقق تقييماً مرتفعاً لكل 100 سعرة بفضل البروتين والألياف وقلة السكر والصوديوم.",
        inputs: { foodCalories: 180, proteinG: 14, fiberG: 6, micronutrientDv: 75, satFatG: 1.5, addedSugarG: 2, sodiumMg: 160 },
      },
      {
        slug: "ultra-processed-snack",
        title: "Processed Snack (280 kcal · Low Fiber)",
        titleAr: "وجبة خفيفة مصنّعة (280 سعرة)",
        summary: "High added sugar, sodium, and saturated fat drive a low nutrient-density score.",
        summaryAr: "ارتفاع السكر المضاف والصوديوم والدهون المشبعة يخفض المؤشر بوضوح.",
        inputs: { foodCalories: 280, proteinG: 3, fiberG: 1, micronutrientDv: 10, satFatG: 7, addedSugarG: 22, sodiumMg: 540 },
      },
    ],
    compute: (v, locale) => {
      const kcal = Math.max(10, num(v.foodCalories, 180));
      const pG = Math.max(0, num(v.proteinG, 14));
      const fG = Math.max(0, num(v.fiberG, 6));
      const microDv = Math.max(0, num(v.micronutrientDv, 75));
      const satG = Math.max(0, num(v.satFatG, 1.5));
      const sugG = Math.max(0, num(v.addedSugarG, 2));
      const sodMg = Math.max(0, num(v.sodiumMg, 160));

      const scale100 = 100 / kcal;
      const pPer100 = pG * scale100;
      const fPer100 = fG * scale100;

      // %DV per 100 kcal (Reference: Protein 50g, Fiber 28g, SatFat 20g, Added Sugar 50g, Sodium 2300mg)
      const posDv = (pG / 50) * 100 + (fG / 28) * 100 + microDv;
      const negDv = (satG / 20) * 100 + (sugG / 50) * 100 + (sodMg / 2300) * 100;
      const posPer100 = posDv * scale100;
      const negPer100 = negDv * scale100;
      const rawScore = Math.max(-50, Math.min(180, posPer100 - negPer100));

      let statusLabel: string;
      let statusTone: "info" | "safe" | "warn" | "danger";
      if (rawScore < 5) {
        statusLabel = pick(locale, "كثافة منخفضة (سعرات فارغة)", "Low Density (Empty Calories)");
        statusTone = "danger";
      } else if (rawScore < 25) {
        statusLabel = pick(locale, "قيمة غذائية متوسطة", "Moderate Nutrient Value");
        statusTone = "warn";
      } else if (rawScore < 60) {
        statusLabel = pick(locale, "غني بالمغذيات (ممتاز يومياً)", "High Nutrient Density");
        statusTone = "safe";
      } else {
        statusLabel = pick(locale, "فائق القيمة الغذائية (Superfood)", "Superior / Superfood Tier");
        statusTone = "info";
      }

      return {
        metrics: [
          { label: "Nutrient Density Score / 100 kcal", value: fmt(rawScore, locale, 1), highlight: true },
          { label: "Quality Rating", value: statusLabel },
          { label: "Protein per 100 kcal", value: `${fmt(pPer100, locale, 1)} g` },
          { label: "Fiber per 100 kcal", value: `${fmt(fPer100, locale, 1)} g` },
          { label: "Beneficial %DV / 100 kcal", value: `+${fmt(posPer100, locale, 1)}%` },
          { label: "Nutrients to Limit %DV / 100 kcal", value: `−${fmt(negPer100, locale, 1)}%` },
        ],
        breakdown: [
          { label: "Beneficial Nutrients (%DV)", value: Math.max(1, Math.round(posPer100)), color: "#10b981" },
          { label: "Limit Nutrients (%DV)", value: Math.max(0, Math.round(negPer100)), color: "#ef4444" },
        ],
        gauge: {
          value: Math.round(rawScore),
          min: -20,
          max: 100,
          unit: "pts",
          statusLabel,
          statusTone,
          zones: [
            { label: pick(locale, "منخفض", "Low"), end: 5, tone: "danger" },
            { label: pick(locale, "متوسط", "Moderate"), end: 25, tone: "warn" },
            { label: pick(locale, "مرتفع", "High"), end: 60, tone: "safe" },
            { label: pick(locale, "فائق", "Super"), end: 100, tone: "info" },
          ],
        },
        schedule: {
          headers: ["Score Range", "Density Tier", "Food Examples"],
          rows: [
            ["< 5", pick(locale, "سعرات فارغة", "Low / Ultra-Processed"), pick(locale, "مشروبات غازية، حلوى، رقائق مقلية", "Soda, candy, fried chips")],
            ["5 – 24", pick(locale, "متوسط", "Moderate Density"), pick(locale, "خبز أبيض، أرز أبيض، جبن مصنّع", "White bread, refined rice")],
            ["25 – 59", pick(locale, "غني بالمغذيات", "High Density"), pick(locale, "بيض، زبادي يوناني، شوفان، عدس", "Eggs, Greek yogurt, oats, lentils")],
            ["≥ 60", pick(locale, "فائق القيمة", "Very High / Superfood"), pick(locale, "سبانخ، بروكلي، سلمون، توت", "Spinach, broccoli, salmon, berries")],
          ],
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 2. Glycemic Load (GL) & Blood Sugar Impact Calculator                    */
  /* ------------------------------------------------------------------------ */
  {
    slug: "glycemic-load-calculator",
    category: "health",
    name: "Glycemic Load (GL) & Meal Impact Calculator",
    nameAr: "حاسبة الحمل السكري للوجبة (Glycemic Load)",
    description:
      "Calculate a meal's true blood sugar impact using Glycemic Load (GL = GI × Net Carbs ÷ 100) with quick food presets, automatic fiber subtraction, and color-coded risk bands.",
    descriptionAr:
      "احسب التأثير الفعلي لأي وجبة على سكر الدم عبر معادلة الحمل السكري (GL) مع أطعمة جاهزة، وطرح الألياف تلقائياً، وتصنيف المخاطر بالألوان.",
    formula: "Net Carbs = Carbs − Fiber | GL = (GI × Net Carbs) ÷ 100",
    fields: [
      {
        key: "foodPreset",
        label: "Quick Food Preset (or Custom)",
        labelAr: "طعام جاهز (أو إدخال مخصّص)",
        type: "select",
        defaultValue: "custom",
        options: [
          { value: "custom", label: "Custom Values", labelAr: "إدخال القيم يدوياً" },
          { value: "white-rice", label: "White Rice (1 cup cooked · GI 73)", labelAr: "أرز أبيض مطبوخ (كوب · GI 73)" },
          { value: "oats", label: "Rolled Oats (1 cup cooked · GI 55)", labelAr: "شوفان مطبوخ (كوب · GI 55)" },
          { value: "apple", label: "Medium Apple (GI 36)", labelAr: "تفاحة متوسطة (GI 36)" },
          { value: "lentils", label: "Cooked Lentils (1 cup · GI 32)", labelAr: "عدس مطبوخ (كوب · GI 32)" },
          { value: "watermelon", label: "Watermelon (2 cups · GI 76)", labelAr: "بطيخ (كوبان · GI 76)" },
          { value: "whole-bread", label: "Whole Wheat Bread (2 slices · GI 51)", labelAr: "خبز قمح كامل (شريحتان · GI 51)" },
          { value: "sweet-potato", label: "Sweet Potato (1 medium · GI 63)", labelAr: "بطاطا حلوة (متوسطة · GI 63)" },
        ],
      },
      { key: "glycemicIndex", label: "Glycemic Index (GI: 0–100)", labelAr: "المؤشر الجلايسيمي (GI: 0–100)", defaultValue: 55, min: 0, max: 100, step: "1" },
      { key: "totalCarbsG", label: "Total Carbohydrates (g)", labelAr: "إجمالي الكربوهيدرات (جم)", defaultValue: 35, min: 0, max: 250, step: "0.5" },
      { key: "fiberG", label: "Dietary Fiber (g)", labelAr: "الألياف الغذائية (جم)", defaultValue: 5, min: 0, max: 100, step: "0.5" },
    ],
    examples: [
      {
        slug: "oats-moderate-gl",
        title: "Cooked Oats (GI 55 · 27 g Carbs / 4 g Fiber)",
        titleAr: "شوفان مطبوخ (GI 55 · 27 جم كارب / 4 جم ألياف)",
        summary: "Net carbs 23 g → GL ≈ 12.7 (Medium steady energy release).",
        summaryAr: "صافي الكربوهيدرات 23 جم ← حمل سكري ≈ 12.7 (تأثير متوسط ومستقر).",
        inputs: { foodPreset: "oats", glycemicIndex: 55, totalCarbsG: 27, fiberG: 4 },
      },
      {
        slug: "watermelon-low-gl",
        title: "Watermelon Paradox (GI 76 · GL 9.1)",
        titleAr: "مفارقة البطيخ (GI 76 · GL 9.1)",
        summary: "Despite high GI (76), low carb content per serving yields a Low GL (<10).",
        summaryAr: "رغم ارتفاع GI (76)، فإن قلة الكربوهيدرات في الحصة تعطي حملاً سكرياً منخفضاً (<10).",
        inputs: { foodPreset: "watermelon", glycemicIndex: 76, totalCarbsG: 13, fiberG: 1 },
      },
    ],
    compute: (v, locale) => {
      const presetMap: Record<string, { gi: number; carbs: number; fiber: number }> = {
        "white-rice": { gi: 73, carbs: 45, fiber: 0.6 },
        oats: { gi: 55, carbs: 27, fiber: 4 },
        apple: { gi: 36, carbs: 25, fiber: 4.4 },
        lentils: { gi: 32, carbs: 40, fiber: 15.6 },
        watermelon: { gi: 76, carbs: 13, fiber: 1 },
        "whole-bread": { gi: 51, carbs: 28, fiber: 4.5 },
        "sweet-potato": { gi: 63, carbs: 27, fiber: 4 },
      };

      const presetKey = String(v.foodPreset || "custom");
      const preset = presetMap[presetKey];
      const gi = Math.min(100, Math.max(0, preset ? preset.gi : num(v.glycemicIndex, 55)));
      const carbs = Math.min(250, Math.max(0, preset ? preset.carbs : num(v.totalCarbsG, 35)));
      const fiber = Math.min(carbs, Math.max(0, preset ? preset.fiber : num(v.fiberG, 5)));
      const netCarbs = Math.max(0, carbs - fiber);
      const gl = (gi * netCarbs) / 100;

      const giClass =
        gi <= 55
          ? pick(locale, "منخفض (≤ 55)", "Low (≤ 55)")
          : gi <= 69
          ? pick(locale, "متوسط (56–69)", "Medium (56–69)")
          : pick(locale, "مرتفع (≥ 70)", "High (≥ 70)");

      let statusLabel: string;
      let statusTone: "safe" | "warn" | "danger";
      if (gl <= 10) {
        statusLabel = pick(locale, "حمل سكري منخفض (آمن للسكر)", "Low Glycemic Load (≤ 10)");
        statusTone = "safe";
      } else if (gl <= 19) {
        statusLabel = pick(locale, "حمل سكري متوسط (11–19)", "Medium Glycemic Load (11–19)");
        statusTone = "warn";
      } else {
        statusLabel = pick(locale, "حمل سكري مرتفع (يرفع السكر سريعاً)", "High Glycemic Load (≥ 20)");
        statusTone = "danger";
      }

      const dailyBudgetPct = (gl / 100) * 100;

      return {
        metrics: [
          { label: "Meal Glycemic Load (GL)", value: fmt(gl, locale, 1), highlight: true },
          { label: "GL Classification", value: statusLabel },
          { label: "Glycemic Index (GI)", value: `${fmt(gi, locale, 0)} · ${giClass}` },
          { label: "Net Carbs (Carbs − Fiber)", value: `${fmt(netCarbs, locale, 1)} g` },
          { label: "Share of Daily GL (100 target)", value: pct(Math.min(100, dailyBudgetPct), locale, 1) },
        ],
        breakdown: [
          { label: "Net Digestible Carbs (g)", value: Math.max(0.1, Number(netCarbs.toFixed(1))), color: statusTone === "safe" ? "#10b981" : statusTone === "warn" ? "#f59e0b" : "#ef4444" },
          { label: "Dietary Fiber (g)", value: Number(fiber.toFixed(1)), color: "#0ea5e9" },
        ],
        gauge: {
          value: Number(gl.toFixed(1)),
          min: 0,
          max: 35,
          unit: "GL",
          statusLabel,
          statusTone,
          zones: [
            { label: pick(locale, "منخفض", "Low"), end: 10, tone: "safe" },
            { label: pick(locale, "متوسط", "Medium"), end: 19, tone: "warn" },
            { label: pick(locale, "مرتفع", "High"), end: 35, tone: "danger" },
          ],
        },
        schedule: {
          headers: ["GL Range", "Blood Sugar Impact", "Practical Tip"],
          rows: [
            ["0 – 10", pick(locale, "منخفض ومستقر", "Low & Gentle Rise"), pick(locale, "مناسب جداً لمرضى السكري والتنشيف", "Ideal for steady glucose")],
            ["11 – 19", pick(locale, "متوسط", "Moderate Spike"), pick(locale, "أضف بروتين أو دهون صحية لإبطاء الامتصاص", "Pair with protein & fiber")],
            ["≥ 20", pick(locale, "مرتفع وسريع", "High Glucose Spike"), pick(locale, "قلّل الحصة أو استبدل بالحبوب الكاملة", "Reduce portion or swap whole grain")],
            [pick(locale, "الهدف اليومي (< 100 GL)", "Daily GL Budget (< 100)"), pick(locale, "مجموع وجبات اليوم", "All meals combined"), pick(locale, "يفضل البقاء دون 80–100 يومياً", "Keep daily sum ≤ 80–100")],
          ],
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 3. Caffeine Half-Life & Blood Decay Timeline Calculator                  */
  /* ------------------------------------------------------------------------ */
  {
    slug: "caffeine-half-life-calculator",
    category: "health",
    name: "Caffeine Half-Life & Decay Timeline",
    nameAr: "حاسبة استهلاك ونصف عمر الكافيين",
    description:
      "Track caffeine remaining in your bloodstream hour by hour with a visual exponential decay timeline chart, safe sleep-hour estimate (<50 mg), and FDA/EFSA daily safety check.",
    descriptionAr:
      "تتبّع كمية الكافيين المتبقية في دمك ساعةً بساعة عبر مخطط زمني لتلاشي الكافيين مع تحديد الوقت الآمن للنوم (أقل من 50 ملجم) وفحص الحد اليومي الآمن.",
    formula: "C(t) = C₀ × (0.5)^(t ÷ Half-Life)",
    fields: [
      { key: "caffeineMg", label: "Caffeine Dose (mg)", labelAr: "جرعة الكافيين (ملجم)", defaultValue: 200, min: 10, max: 1200, step: "10" },
      { key: "intakeHour", label: "Time Consumed (24h Hour)", labelAr: "ساعة التناول (نظام 24 ساعة)", defaultValue: 14, min: 0, max: 23, step: "1" },
      {
        key: "halfLifeProfile",
        label: "Metabolism / Half-Life Profile",
        labelAr: "سرعة الأيض (نصف العمر)",
        type: "select",
        defaultValue: "5",
        options: [
          { value: "5", label: "Average Adult (5.0 hrs)", labelAr: "بالغ طبيعي (5.0 ساعات)" },
          { value: "3.5", label: "Fast / Smoker (3.5 hrs)", labelAr: "أيض سريع / مدخن (3.5 ساعات)" },
          { value: "7.5", label: "Slow / Sensitive (7.5 hrs)", labelAr: "أيض بطيء / حساس (7.5 ساعات)" },
          { value: "10", label: "Pregnancy (10.0 hrs)", labelAr: "فترة الحمل (10.0 ساعات)" },
        ],
      },
      {
        key: "safetyLimit",
        label: "Daily Safe Limit Profile",
        labelAr: "ملف الحد الآمن اليومي",
        type: "select",
        defaultValue: "400",
        options: [
          { value: "400", label: "Healthy Adult (≤ 400 mg/day)", labelAr: "بالغ سليم (≤ 400 ملجم)" },
          { value: "200", label: "Pregnancy / Sensitive (≤ 200 mg/day)", labelAr: "الحمل / حساسية (≤ 200 ملجم)" },
          { value: "100", label: "Teen 12–18 yrs (≤ 100 mg/day)", labelAr: "يافع 12–18 سنة (≤ 100 ملجم)" },
        ],
      },
    ],
    examples: [
      {
        slug: "coffee-2pm-200mg",
        title: "200 mg Coffee at 2:00 PM (5 h Half-Life)",
        titleAr: "قهوة 200 ملجم الساعة 2 ظهراً",
        summary: "Drops to 100 mg by 7:00 PM and reaches the <50 mg sleep-safe level at 12:00 AM.",
        summaryAr: "تنخفض إلى 100 ملجم الساعة 7 مساءً وتصل للحد الآمن للنوم (<50 ملجم) الساعة 12 ليلاً.",
        inputs: { caffeineMg: 200, intakeHour: 14, halfLifeProfile: "5", safetyLimit: "400" },
      },
      {
        slug: "energy-drink-300mg-5pm",
        title: "300 mg Late Afternoon Dose (5:00 PM)",
        titleAr: "مشروب طاقة 300 ملجم الساعة 5 مساءً",
        summary: "Shows ~130 mg still active at 11:00 PM — likely to delay deep sleep.",
        summaryAr: "يبقى نحو 130 ملجم في الدم الساعة 11 مساءً مما قد يؤثر على عمق النوم.",
        inputs: { caffeineMg: 300, intakeHour: 17, halfLifeProfile: "5", safetyLimit: "400" },
      },
    ],
    compute: (v, locale) => {
      const dose = Math.min(1200, Math.max(10, num(v.caffeineMg, 200)));
      const startHour = Math.min(23, Math.max(0, Math.round(num(v.intakeHour, 14))));
      const halfLife = Math.min(14, Math.max(2, num(v.halfLifeProfile, 5)));
      const limit = Math.max(100, num(v.safetyLimit, 400));

      const atHours = (h: number) => dose * Math.pow(0.5, h / halfLife);
      const formatClock = (offset: number) => {
        const hh = (startHour + offset) % 24;
        return `${String(hh).padStart(2, "0")}:00`;
      };

      const sleepSafeHours = dose <= 50 ? 0 : halfLife * Math.log2(dose / 50);
      const safeClockHour = (startHour + Math.ceil(sleepSafeHours)) % 24;
      const safeClockStr = `${String(safeClockHour).padStart(2, "0")}:00`;

      const pctOfLimit = (dose / limit) * 100;
      let statusLabel: string;
      let statusTone: "safe" | "warn" | "danger";
      if (dose <= limit * 0.6) {
        statusLabel = pick(locale, "آمن ومعتدل يومياً", "Safe & Moderate Dose");
        statusTone = "safe";
      } else if (dose <= limit) {
        statusLabel = pick(locale, "مرتفع لكن ضمن السقف اليومي", "Near Daily Safe Limit");
        statusTone = "warn";
      } else {
        statusLabel = pick(locale, "تجاوز الحد الآمن اليومي!", "Exceeds Safe Daily Limit!");
        statusTone = "danger";
      }

      const timelineHours = [0, 2, 4, 6, 8, 10, 12, 14, 16];
      const timelinePoints = timelineHours.map((hr) => {
        const val = atHours(hr);
        return {
          label: formatClock(hr),
          value: Math.round(val),
          tone: (val <= 50 ? "safe" : val <= 120 ? "warn" : "danger") as "safe" | "warn" | "danger",
        };
      });

      return {
        metrics: [
          { label: "Remaining After 6 Hours", value: `${fmt(atHours(6), locale, 0)} mg (${formatClock(6)})`, highlight: true },
          { label: "Sleep-Safe Time (<50 mg)", value: `${safeClockStr} (+${fmt(sleepSafeHours, locale, 1)} h)` },
          { label: "Remaining After 10 Hours", value: `${fmt(atHours(10), locale, 0)} mg (${formatClock(10)})` },
          { label: "Share of Safe Daily Limit", value: `${pct(pctOfLimit, locale, 0)} (${limit} mg)` },
          { label: "Active Half-Life Used", value: `${fmt(halfLife, locale, 1)} hrs` },
        ],
        gauge: {
          value: Math.round(dose),
          min: 0,
          max: Math.max(limit * 1.5, dose * 1.1),
          unit: "mg",
          statusLabel,
          statusTone,
          zones: [
            { label: pick(locale, "معتدل", "Safe"), end: Math.round(limit * 0.6), tone: "safe" },
            { label: pick(locale, "حذر", "Near Cap"), end: limit, tone: "warn" },
            { label: pick(locale, "مفرط", "Excess"), end: Math.max(limit * 1.5, dose * 1.1), tone: "danger" },
          ],
        },
        timeline: {
          title: pick(locale, "المخطط الزمني لتلاشي الكافيين في الدم (ملجم)", "Caffeine Blood Decay Timeline (mg)"),
          unit: "mg",
          thresholdValue: 50,
          thresholdLabel: pick(locale, "عتبة النوم الآمن (50 ملجم)", "Sleep-Safe Threshold (50 mg)"),
          points: timelinePoints,
        },
        schedule: {
          headers: ["Clock Time", "Elapsed", "Caffeine Left", "Sleep Impact"],
          rows: timelineHours.map((hr) => {
            const left = atHours(hr);
            const impact =
              left <= 50
                ? pick(locale, "مناسب للنوم ✓", "Sleep Friendly ✓")
                : left <= 120
                ? pick(locale, "تنبيه خفيف", "Mild Alertness")
                : pick(locale, "قد يؤخر النوم ⚠", "May Disrupt Sleep ⚠");
            return [formatClock(hr), `+${hr} h`, `${fmt(left, locale, 0)} mg`, impact];
          }),
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 4. Daily Sodium Limit & Na:K Ratio Calculator (WHO / AHA)                */
  /* ------------------------------------------------------------------------ */
  {
    slug: "daily-sodium-potassium-ratio",
    category: "health",
    name: "Daily Sodium Limit & Na:K Ratio (WHO / AHA)",
    nameAr: "حاسبة الصوديوم ونسبة الصوديوم للبوتاسيوم",
    description:
      "Benchmark daily sodium and potassium intake against World Health Organization (<2,000 mg Na / ≥3,510 mg K) and American Heart Association targets to support healthy blood pressure.",
    descriptionAr:
      "قارن استهلاكك اليومي من الصوديوم والبوتاسيوم بحدود منظمة الصحة العالمية وجمعية القلب الأمريكية لحساب نسبة Na:K ودعم صحة ضغط الدم.",
    formula: "Na:K Ratio = Sodium (mg) ÷ Potassium (mg) | WHO Target < 0.6–1.0",
    fields: [
      { key: "sodiumMg", label: "Daily Sodium Intake (mg)", labelAr: "الصوديوم اليومي (ملجم)", defaultValue: 2100, min: 0, max: 10000, step: "50" },
      { key: "potassiumMg", label: "Daily Potassium Intake (mg)", labelAr: "البوتاسيوم اليومي (ملجم)", defaultValue: 2800, min: 100, max: 10000, step: "50" },
      {
        key: "sodiumProfile",
        label: "Guideline Profile",
        labelAr: "المعيار الصحي",
        type: "select",
        defaultValue: "2000",
        options: [
          { value: "2000", label: "WHO Standard (< 2,000 mg Na)", labelAr: "منظمة الصحة العالمية (< 2,000 ملجم)" },
          { value: "1500", label: "AHA Ideal Heart (< 1,500 mg Na)", labelAr: "جمعية القلب المثالي (< 1,500 ملجم)" },
          { value: "2800", label: "Heavy Sweater / Athlete (< 2,800 mg)", labelAr: "رياضي / تعرق شديد (< 2,800 ملجم)" },
        ],
      },
    ],
    examples: [
      {
        slug: "balanced-na-k",
        title: "Balanced Diet (1,700 mg Na / 3,600 mg K)",
        titleAr: "نظام متوازن (1,700 ملجم صوديوم / 3,600 بوتاسيوم)",
        summary: "Na:K ratio = 0.47 — optimal protective ratio supporting healthy blood pressure.",
        summaryAr: "نسبة Na:K = 0.47 ضمن النطاق المثالي لحماية ضغط الدم.",
        inputs: { sodiumMg: 1700, potassiumMg: 3600, sodiumProfile: "2000" },
      },
    ],
    compute: (v, locale) => {
      const na = Math.max(0, num(v.sodiumMg, 2100));
      const k = Math.max(100, num(v.potassiumMg, 2800));
      const cap = Math.max(1200, num(v.sodiumProfile, 2000));
      const ratio = na / k;
      const saltG = na / 400; // ~1 g salt contains ~400 mg sodium
      const saltTsp = saltG / 5.7; // ~1 tsp table salt ≈ 5.7 g ≈ 2,300 mg sodium
      const capDelta = cap - na;
      const kPct = (k / 3510) * 100;

      let statusLabel: string;
      let statusTone: "safe" | "warn" | "danger";
      if (ratio <= 0.6 && na <= cap) {
        statusLabel = pick(locale, "مثالي لحماية القلب والضغط", "Optimal Heart & BP Balance");
        statusTone = "safe";
      } else if (ratio <= 1.0 && na <= cap * 1.15) {
        statusLabel = pick(locale, "جيد — قريب من توازن WHO", "Good (Near WHO Balance)");
        statusTone = "warn";
      } else {
        statusLabel = pick(locale, "مرتفع — خطر على ضغط الدم", "High — Blood Pressure Risk");
        statusTone = "danger";
      }

      return {
        metrics: [
          { label: "Sodium-to-Potassium Ratio", value: fmt(ratio, locale, 2), highlight: true },
          { label: "WHO Balance Rating", value: statusLabel },
          { label: "Sodium vs. Daily Limit", value: `${fmt(na, locale, 0)} / ${fmt(cap, locale, 0)} mg` },
          { label: "Remaining Sodium Budget", value: capDelta >= 0 ? `${fmt(capDelta, locale, 0)} mg` : `−${fmt(Math.abs(capDelta), locale, 0)} mg` },
          { label: "Equivalent Table Salt", value: `${fmt(saltG, locale, 1)} g (${fmt(saltTsp, locale, 2)} tsp)` },
          { label: "Potassium vs. WHO (3,510 mg)", value: pct(kPct, locale, 0) },
        ],
        breakdown: [
          { label: "Sodium (mg)", value: Math.round(na), color: "#f43f5e" },
          { label: "Potassium (mg)", value: Math.round(k), color: "#10b981" },
        ],
        gauge: {
          value: Number(ratio.toFixed(2)),
          min: 0.2,
          max: 2.0,
          unit: "Na:K",
          statusLabel,
          statusTone,
          zones: [
            { label: pick(locale, "مثالي", "Optimal"), end: 0.6, tone: "safe" },
            { label: pick(locale, "مقبول", "Moderate"), end: 1.0, tone: "warn" },
            { label: pick(locale, "مرتفع", "High"), end: 2.0, tone: "danger" },
          ],
        },
        schedule: {
          headers: ["Guideline", "Sodium Limit", "Salt Equivalent", "Potassium Goal"],
          rows: [
            ["AHA Ideal", "≤ 1,500 mg", "3.8 g (0.65 tsp)", "3,500 – 4,700 mg"],
            ["WHO Standard", "≤ 2,000 mg", "5.0 g (0.87 tsp)", "≥ 3,510 mg"],
            ["FDA Daily Value", "≤ 2,300 mg", "5.8 g (1.0 tsp)", "≥ 3,400 mg"],
            [pick(locale, "معكرونة فورية (عبوة)", "Instant Noodles (1 pack)"), "~1,600 mg", "4.0 g", pick(locale, "80% من سقف WHO", "80% of WHO cap")],
            [pick(locale, "برجر وجبات سريعة", "Fast Food Burger"), "~1,050 mg", "2.6 g", pick(locale, "52% من سقف WHO", "52% of WHO cap")],
            [pick(locale, "ملعقة صلصة صويا", "Soy Sauce (1 tbsp)"), "~920 mg", "2.3 g", pick(locale, "46% من سقف WHO", "46% of WHO cap")],
          ],
        },
      };
    },
  },
];
