import { fmt, num, pick, type CalculatorDefinition } from "./types";

export const HEALTH_EXTRA_CALCULATORS: CalculatorDefinition[] = [
  {
    slug: "daily-water-intake",
    category: "health",
    name: "Smart Hydration & Water Intake Calculator",
    nameAr: "حاسبة شرب الماء والترطيب الشاملة",
    description:
      "Calculate your optimal daily water intake using the 30–35 ml/kg weight rule, exercise duration, weather temperature, caffeine offset, custom bottle size count, and hourly hydration schedule.",
    descriptionAr:
      "احسب احتياجك اليومي المثالي من الماء وفق معادلة الوزن (30–35 مل/كجم) مع إضافة مدة التمرين، حرارة الطقس، الكافيين، وحساب عدد الزجاجات حسب حجم زجاجتك وجدول الشرب بالساعات.",
    formula: "Water (L) = (Weight × 0.030–0.035) + Exercise + Climate + Caffeine + Special",
    fields: [
      { key: "bodyWeightKg", label: "Body Weight (kg)", labelAr: "الوزن (كجم)", defaultValue: 72, min: 20, max: 250, step: "0.5" },
      {
        key: "hydrationFactor",
        label: "Base Weight Formula (ml/kg)",
        labelAr: "معامل الوزن الأساسي (مل/كجم)",
        type: "select",
        defaultValue: "33",
        options: [
          { value: "30", label: "Standard Baseline (30 ml/kg)", labelAr: "قياسي للراحة (30 مل/كجم)" },
          { value: "33", label: "Balanced Daily (33 ml/kg)", labelAr: "متوازن يومياً (33 مل/كجم)" },
          { value: "35", label: "Active / High Hydration (35 ml/kg)", labelAr: "نشيط / ترطيب عالٍ (35 مل/كجم)" },
        ],
      },
      {
        key: "activityLevel",
        label: "Activity Level",
        labelAr: "مستوى النشاط البدني",
        type: "select",
        defaultValue: "moderate",
        options: [
          { value: "sedentary", label: "Sedentary (Desk / Minimal)", labelAr: "خامل (عمل مكتبي)" },
          { value: "light", label: "Light Activity (1–3 days/wk)", labelAr: "نشاط خفيف (1–3 أيام/أسبوع)" },
          { value: "moderate", label: "Moderate (3–5 days/wk)", labelAr: "نشاط متوسط (3–5 أيام/أسبوع)" },
          { value: "intense", label: "Very Active / Athlete", labelAr: "نشاط عالٍ / رياضي" },
        ],
      },
      { key: "exerciseMinutes", label: "Daily Exercise (minutes)", labelAr: "مدة التمرين اليومي (دقيقة)", defaultValue: 30, min: 0, max: 240, step: "5" },
      {
        key: "weatherClimate",
        label: "Climate / Temperature",
        labelAr: "المناخ ودرجة الحرارة",
        type: "select",
        defaultValue: "temperate",
        options: [
          { value: "cool", label: "Cool / Mild (<18°C)", labelAr: "بارد / معتدل (<18°م)" },
          { value: "temperate", label: "Temperate (18–26°C)", labelAr: "معتدل (18–26°م)" },
          { value: "warm", label: "Warm / Dry (26–33°C)", labelAr: "حار / جاف (26–33°م)" },
          { value: "hot", label: "Very Hot / Humid (>33°C)", labelAr: "شديد الحرارة / رطب (>33°م)" },
        ],
      },
      {
        key: "bottleSizeMl",
        label: "Your Water Bottle Size",
        labelAr: "حجم زجاجة الماء المستخدمة",
        type: "select",
        defaultValue: "500",
        options: [
          { value: "350", label: "Small Cup / Bottle (350 ml)", labelAr: "عبوة صغيرة (350 مل)" },
          { value: "500", label: "Standard Bottle (500 ml)", labelAr: "زجاجة قياسية (500 مل)" },
          { value: "750", label: "Sports Bottle (750 ml)", labelAr: "زجاجة رياضية (750 مل)" },
          { value: "1000", label: "Large Flask (1,000 ml / 1 L)", labelAr: "مطارة كبيرة (1 لتر)" },
        ],
      },
      { key: "coffeeCups", label: "Caffeinated Cups / Day", labelAr: "أكواب القهوة أو الشاي يومياً", defaultValue: 2, min: 0, max: 12 },
      {
        key: "specialNeed",
        label: "Special Hydration Need",
        labelAr: "حالة إضافية خاصة",
        type: "select",
        defaultValue: "none",
        options: [
          { value: "none", label: "Standard Adult", labelAr: "بالغ طبيعي" },
          { value: "pregnancy", label: "Pregnancy (+300 ml)", labelAr: "حمل (+300 مل)" },
          { value: "lactation", label: "Breastfeeding (+700 ml)", labelAr: "رضاعة طبيعية (+700 مل)" },
        ],
      },
    ],
    examples: [
      {
        slug: "office-adult-72kg",
        title: "72 kg Moderate Adult (Temperate)",
        titleAr: "بالغ وزنه 72 كجم ونشاط متوسط (طقس معتدل)",
        summary: "Uses 33 ml/kg baseline + 30 min exercise + 2 coffee cups with exact 500 ml bottle count.",
        summaryAr: "يعتمد معامل 33 مل/كجم مع 30 دقيقة تمرين وكوبين قهوة وحساب عدد الزجاجات (500 مل).",
        inputs: {
          bodyWeightKg: 72,
          hydrationFactor: "33",
          activityLevel: "moderate",
          exerciseMinutes: 30,
          weatherClimate: "temperate",
          bottleSizeMl: "500",
          coffeeCups: 2,
          specialNeed: "none",
        },
      },
      {
        slug: "summer-athlete-80kg",
        title: "80 kg Athlete (Very Hot Climate)",
        titleAr: "رياضي وزنه 80 كجم في طقس شديد الحرارة",
        summary: "Uses 35 ml/kg + 75 min intense training in heat (>33°C) with 750 ml sports bottles.",
        summaryAr: "يعتمد معامل 35 مل/كجم مع 75 دقيقة تدريب شاق في حرارة عالية وزجاجات رياضية 750 مل.",
        inputs: {
          bodyWeightKg: 80,
          hydrationFactor: "35",
          activityLevel: "intense",
          exerciseMinutes: 75,
          weatherClimate: "hot",
          bottleSizeMl: "750",
          coffeeCups: 1,
          specialNeed: "none",
        },
      },
    ],
    compute: (v, locale) => {
      const weight = Math.max(20, num(v.bodyWeightKg, 72));
      const factorMl = Math.min(40, Math.max(25, num(v.hydrationFactor, 33)));
      const activity = String(v.activityLevel || "moderate");
      const exMin = Math.max(0, Math.min(300, num(v.exerciseMinutes, 30)));
      const climate = String(v.weatherClimate || "temperate");
      const bottleMl = Math.max(200, num(v.bottleSizeMl, 500));
      const coffee = Math.max(0, Math.min(15, Math.floor(num(v.coffeeCups, 2))));
      const special = String(v.specialNeed || "none");

      const baseL = (weight * factorMl) / 1000;
      const activityBoost: Record<string, number> = {
        sedentary: 0,
        light: 0.2,
        moderate: 0.35,
        intense: 0.6,
      };
      const exL = (exMin / 30) * 0.35;
      const totalActivityL = (activityBoost[activity] ?? 0.35) + exL;

      const climateMap: Record<string, number> = {
        cool: 0,
        temperate: 0.15,
        warm: 0.45,
        hot: 0.75,
      };
      const climateL = climateMap[climate] ?? 0.15;
      const caffeineL = coffee * 0.12;
      const specialL = special === "lactation" ? 0.7 : special === "pregnancy" ? 0.3 : 0;

      const totalL = baseL + totalActivityL + climateL + caffeineL + specialL;
      const totalOz = totalL * 33.814;
      const glasses250 = Math.ceil((totalL * 1000) / 250);
      const customBottles = (totalL * 1000) / bottleMl;
      const hourlyMl = (totalL * 1000) / 16;

      let statusLabel: string;
      let statusTone: "info" | "safe" | "warn";
      if (totalL < 2.2) {
        statusLabel = pick(locale, "احتياج أساسي خفيف", "Light Baseline Need");
        statusTone = "info";
      } else if (totalL <= 3.8) {
        statusLabel = pick(locale, "نطاق ترطيب مثالي للبالغين", "Optimal Daily Hydration");
        statusTone = "safe";
      } else {
        statusLabel = pick(locale, "احتياج مرتفع — أضف إلكتروليتات", "High Need — Add Electrolytes");
        statusTone = "warn";
      }

      const splits = [
        { block: pick(locale, "عند الاستيقاظ (7:00)", "Wake-Up (7:00 AM)"), share: 0.16 },
        { block: pick(locale, "الصباح (10:00)", "Mid-Morning (10:00 AM)"), share: 0.16 },
        { block: pick(locale, "الظهيرة (1:00)", "Midday (1:00 PM)"), share: 0.2 },
        { block: pick(locale, "العصر والتمرين (4:30)", "Afternoon / Workout (4:30 PM)"), share: 0.22 },
        { block: pick(locale, "المساء (7:30)", "Evening (7:30 PM)"), share: 0.16 },
        { block: pick(locale, "قبل النوم بساعة (9:30)", "Pre-Sleep (9:30 PM)"), share: 0.1 },
      ];

      let runningMl = 0;

      return {
        metrics: [
          {
            label: pick(locale, "احتياج الماء اليومي (لتر)", "Daily Water Target (L)"),
            value: `${fmt(totalL, locale, 2)} L`,
            highlight: true,
          },
          {
            label: pick(locale, `عدد الزجاجات (${bottleMl} مل)`, `Water Bottles (${bottleMl} ml)`),
            value: `${fmt(customBottles, locale, 1)} (${Math.ceil(customBottles)}×)`,
          },
          {
            label: pick(locale, "عدد الأكواب (250 مل)", "Glasses (250 ml)"),
            value: `${glasses250}`,
          },
          {
            label: pick(locale, "الكمية بالأونصة السائلة", "Fluid Ounces (US)"),
            value: `${fmt(totalOz, locale, 0)} fl oz`,
          },
          {
            label: pick(locale, "المعدل كل ساعة (16 ساعة)", "Hourly Pace (16h awake)"),
            value: `${fmt(hourlyMl, locale, 0)} ml/h`,
          },
        ],
        breakdown: [
          { label: "Baseline Weight", value: Number(baseL.toFixed(2)), color: "#0ea5e9" },
          { label: "Activity & Exercise", value: Number(totalActivityL.toFixed(2)), color: "#10b981" },
          { label: "Climate Adjustment", value: Number(climateL.toFixed(2)), color: "#f59e0b" },
          { label: "Caffeine & Special", value: Number((caffeineL + specialL).toFixed(2)), color: "#8b5cf6" },
        ],
        gauge: {
          value: Number(totalL.toFixed(2)),
          min: 1.0,
          max: 5.5,
          unit: "L",
          statusLabel,
          statusTone,
          zones: [
            { label: pick(locale, "خفيف", "Light"), end: 2.2, tone: "info" },
            { label: pick(locale, "مثالي", "Optimal"), end: 3.8, tone: "safe" },
            { label: pick(locale, "مرتفع", "High"), end: 5.5, tone: "warn" },
          ],
        },
        schedule: {
          headers: ["Time Block", "Share", "Volume (ml)", "Cumulative (L)"],
          rows: splits.map((s) => {
            const volMl = Math.round(totalL * 1000 * s.share);
            runningMl += volMl;
            return [
              s.block,
              `${Math.round(s.share * 100)}%`,
              `${fmt(volMl, locale, 0)} ml`,
              `${fmt(runningMl / 1000, locale, 2)} L`,
            ];
          }),
        },
      };
    },
  },
  {
    slug: "target-heart-rate-zones",
    category: "health",
    name: "Target Heart Rate Zones Calculator",
    nameAr: "حاسبة معدل ضربات القلب المستهدف للتمارين",
    description:
      "Calculate your personalized fat-burn, aerobic, threshold, and peak heart rate training zones using the Karvonen formula from age and resting heart rate.",
    descriptionAr:
      "احسب نطاقات معدل ضربات القلب لحرق الدهون واللياقة القلبية والعتبة اللاهوائية والجهد الأقصى بدقة اعتماداً على العمر ونبض الراحة وفق معادلة كارفونين.",
    formula: "THR = ((HRmax − RHR) × Intensity%) + RHR",
    fields: [
      { key: "hrAge", label: "Age (years)", labelAr: "العمر (سنة)", defaultValue: 30, min: 12, max: 95 },
      { key: "restingHr", label: "Resting Heart Rate (bpm)", labelAr: "النبض أثناء الراحة (نبضة/د)", defaultValue: 62, min: 35, max: 120 },
      {
        key: "hrMaxFormula",
        label: "Max HR Formula",
        labelAr: "معادلة أقصى نبض للقلب",
        type: "select",
        defaultValue: "tanaka",
        options: [
          { value: "tanaka", label: "Tanaka (208 − 0.7 × Age)", labelAr: "تاناكا (208 − 0.7 × العمر)" },
          { value: "classic", label: "Classic (220 − Age)", labelAr: "التقليدية (220 − العمر)" },
        ],
      },
      {
        key: "trainingGoal",
        label: "Primary Training Goal",
        labelAr: "هدف التمرين الأساسي",
        type: "select",
        defaultValue: "fatburn",
        options: [
          { value: "fatburn", label: "Fat Burn (60–70%)", labelAr: "حرق الدهون (60–70%)" },
          { value: "aerobic", label: "Cardio / Aerobic (70–80%)", labelAr: "اللياقة القلبية الهوائية (70–80%)" },
          { value: "threshold", label: "Lactate Threshold (80–90%)", labelAr: "العتبة والتحمّل العالي (80–90%)" },
          { value: "peak", label: "VO₂ Max / Peak (90–100%)", labelAr: "القدرة القصوى VO₂ Max (90–100%)" },
        ],
      },
    ],
    examples: [
      {
        slug: "fat-burn-age-30",
        title: "Age 30 Fat-Burn Zone (RHR 62)",
        titleAr: "نطاق حرق الدهون بعمر 30 سنة (نبض راحة 62)",
        summary: "Uses the Tanaka max HR estimate with Karvonen heart rate reserve for safe cardio pacing.",
        summaryAr: "يحسب احتياطي نبض القلب وفق كارفونين ومعادلة تاناكا لتحديد نطاق حرق الدهون الآمن.",
        inputs: { hrAge: 30, restingHr: 62, hrMaxFormula: "tanaka", trainingGoal: "fatburn" },
      },
      {
        slug: "endurance-runner-age-40",
        title: "Age 40 Endurance Runner (RHR 52)",
        titleAr: "عدّاء تحمل بعمر 40 سنة (نبض راحة 52)",
        summary: "Builds aerobic and threshold zones using a lower athletic resting heart rate.",
        summaryAr: "يبني نطاقات الكارديو والعتبة اللاهوائية بناءً على نبض راحة رياضي منخفض.",
        inputs: { hrAge: 40, restingHr: 52, hrMaxFormula: "classic", trainingGoal: "aerobic" },
      },
    ],
    compute: (v, locale) => {
      const age = Math.min(95, Math.max(12, num(v.hrAge, 30)));
      const rhr = Math.min(130, Math.max(35, num(v.restingHr, 62)));
      const formula = String(v.hrMaxFormula || "tanaka");
      const goal = String(v.trainingGoal || "fatburn");

      const hrMax = Math.round(formula === "classic" ? 220 - age : 208 - 0.7 * age);
      const hrr = Math.max(20, hrMax - rhr);
      const karvonen = (p: number) => Math.round(hrr * p + rhr);

      const goalBounds: Record<string, [number, number]> = {
        fatburn: [0.6, 0.7],
        aerobic: [0.7, 0.8],
        threshold: [0.8, 0.9],
        peak: [0.9, 1.0],
      };
      const [gMin, gMax] = goalBounds[goal] || goalBounds.fatburn;

      const zones = [
        {
          name: pick(locale, "النطاق 1: الإحماء والتعافي", "Zone 1: Warm-Up & Recovery"),
          pctRange: "50%–60%",
          minBpm: karvonen(0.5),
          maxBpm: karvonen(0.6),
          focus: pick(locale, "مشي سريع / تعافٍ نشط", "Light cardio / recovery"),
        },
        {
          name: pick(locale, "النطاق 2: حرق الدهون", "Zone 2: Fat Burn"),
          pctRange: "60%–70%",
          minBpm: karvonen(0.6),
          maxBpm: karvonen(0.7),
          focus: pick(locale, "حرق دهون وتحمل أساسي", "Endurance & fat oxidation"),
        },
        {
          name: pick(locale, "النطاق 3: اللياقة القلبية", "Zone 3: Aerobic / Cardio"),
          pctRange: "70%–80%",
          minBpm: karvonen(0.7),
          maxBpm: karvonen(0.8),
          focus: pick(locale, "تحسين كفاءة القلب والرئتين", "Cardiovascular fitness"),
        },
        {
          name: pick(locale, "النطاق 4: العتبة اللاهوائية", "Zone 4: Lactate Threshold"),
          pctRange: "80%–90%",
          minBpm: karvonen(0.8),
          maxBpm: karvonen(0.9),
          focus: pick(locale, "زيادة السرعة والقدرة", "Speed & high stamina"),
        },
        {
          name: pick(locale, "النطاق 5: الجهد الأقصى", "Zone 5: Peak / VO₂ Max"),
          pctRange: "90%–100%",
          minBpm: karvonen(0.9),
          maxBpm: hrMax,
          focus: pick(locale, "فترات قصيرة عالية الكثافة", "Short sprint intervals"),
        },
      ];

      return {
        metrics: [
          {
            label: pick(locale, "النطاق المستهدف (نبضة/دقيقة)", "Target Zone (bpm)"),
            value: `${karvonen(gMin)} – ${karvonen(gMax)} bpm`,
            highlight: true,
          },
          {
            label: pick(locale, "أقصى معدل للقلب (HRmax)", "Max Heart Rate (HRmax)"),
            value: `${hrMax} bpm`,
          },
          {
            label: pick(locale, "احتياطي نبض القلب (HRR)", "Heart Rate Reserve (HRR)"),
            value: `${hrr} bpm`,
          },
          {
            label: pick(locale, "نطاق حرق الدهون (60–70%)", "Fat Burn Zone (60–70%)"),
            value: `${karvonen(0.6)} – ${karvonen(0.7)} bpm`,
          },
          {
            label: pick(locale, "نطاق اللياقة القلبية (70–80%)", "Cardio Zone (70–80%)"),
            value: `${karvonen(0.7)} – ${karvonen(0.8)} bpm`,
          },
        ],
        breakdown: [
          { label: "Resting Base", value: rhr, color: "#64748b" },
          { label: "Warm-Up Band", value: Math.max(1, karvonen(0.6) - rhr), color: "#0ea5e9" },
          { label: "Fat Burn Band", value: Math.max(1, karvonen(0.7) - karvonen(0.6)), color: "#10b981" },
          { label: "Cardio Band", value: Math.max(1, karvonen(0.8) - karvonen(0.7)), color: "#f59e0b" },
          { label: "Threshold & Peak", value: Math.max(1, hrMax - karvonen(0.8)), color: "#f43f5e" },
        ],
        schedule: {
          headers: ["Zone", "Intensity", "Min BPM", "Max BPM", "Focus"],
          rows: zones.map((z) => [z.name, z.pctRange, `${z.minBpm}`, `${z.maxBpm}`, z.focus]),
        },
      };
    },
  },
];
