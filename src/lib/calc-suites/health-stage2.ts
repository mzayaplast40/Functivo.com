import { type CalculatorDefinition, fmt, num, pct, pick } from "@/lib/calc-suites/types";

export const HEALTH_STAGE2_CALCULATORS: CalculatorDefinition[] = [
  /* ------------------------------------------------------------------------ */
  /* 1. Lean Body Mass (LBM) — Boer, James & Hume Formulas                    */
  /* ------------------------------------------------------------------------ */
  {
    slug: "lean-body-mass-lbm",
    category: "health",
    name: "Lean Body Mass (LBM — Boer, James & Hume)",
    nameAr: "حاسبة الكتلة الجسمية الصافية (LBM)",
    description:
      "Estimate fat-free Lean Body Mass using Boer, James, and Hume clinical formulas alongside estimated fat mass, body fat percentage, and daily protein baseline.",
    descriptionAr:
      "احسب الكتلة الجسمية الصافية الخالية من الدهون بثلاث معادلات طبية (Boer وJames وHume) مع تقدير كتلة الدهون ونسبتها واحتياج البروتين اليومي.",
    formula: "Boer (M) = 0.407·W + 0.267·H − 19.2 | Boer (F) = 0.252·W + 0.473·H − 48.3",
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
        key: "unitSystem",
        label: "Measurement Units",
        labelAr: "نظام القياس",
        type: "select",
        defaultValue: "metric",
        options: [
          { value: "metric", label: "Metric (cm / kg)", labelAr: "متري (سم / كجم)" },
          { value: "imperial", label: "Imperial (in / lb)", labelAr: "إمبراطوري (بوصة / رطل)" },
        ],
      },
      { key: "heightCm", label: "Height (cm / in)", labelAr: "الطول (سم / بوصة)", defaultValue: 176, min: 30, max: 240, step: "0.5" },
      { key: "weightKg", label: "Weight (kg / lb)", labelAr: "الوزن (كجم / رطل)", defaultValue: 76, min: 20, max: 500, step: "0.5" },
    ],
    examples: [
      {
        slug: "adult-male-lbm-176-76",
        title: "Male 176 cm · 76 kg",
        titleAr: "ذكر 176 سم · 76 كجم",
        summary: "Boer LBM ≈ 58.7 kg (~77.3% lean mass) with daily protein target near 94–129 g.",
        summaryAr: "تعطي كتلة صافية وفق Boer نحو 58.7 كجم (77.3%) واحتياج بروتين يومي قرابة 94–129 جم.",
        inputs: { sex: "male", unitSystem: "metric", heightCm: 176, weightKg: 76 },
      },
      {
        slug: "adult-female-lbm-164-62",
        title: "Female 164 cm · 62 kg",
        titleAr: "أنثى 164 سم · 62 كجم",
        summary: "Boer LBM ≈ 44.9 kg (~72.4% lean mass), helpful for medication dosing and strength planning.",
        summaryAr: "تعطي كتلة صافية قرابة 44.9 كجم (72.4%)، مفيدة لتخطيط التغذية والتمارين.",
        inputs: { sex: "female", unitSystem: "metric", heightCm: 164, weightKg: 62 },
      },
    ],
    compute: (v, locale) => {
      const isFemale = String(v.sex || "male") === "female";
      const imperial = String(v.unitSystem || "metric") === "imperial";
      const rawH = Math.max(30, num(v.heightCm, imperial ? 69 : 176));
      const rawW = Math.max(20, num(v.weightKg, imperial ? 168 : 76));
      const h = Math.min(240, Math.max(100, imperial ? rawH * 2.54 : rawH));
      const w = Math.min(280, Math.max(25, imperial ? rawW * 0.45359237 : rawW));

      const boer = isFemale
        ? 0.252 * w + 0.473 * h - 48.3
        : 0.407 * w + 0.267 * h - 19.2;
      const james = isFemale
        ? 1.07 * w - 148 * Math.pow(w / h, 2)
        : 1.1 * w - 128 * Math.pow(w / h, 2);
      const hume = isFemale
        ? 0.29569 * w + 0.41813 * h - 43.2933
        : 0.3281 * w + 0.33929 * h - 29.5336;

      const safeBoer = Math.min(w * 0.96, Math.max(w * 0.35, boer));
      const safeJames = Math.min(w * 0.96, Math.max(w * 0.35, james));
      const safeHume = Math.min(w * 0.96, Math.max(w * 0.35, hume));
      const avgLbm = (safeBoer + safeJames + safeHume) / 3;
      const leanPct = (avgLbm / w) * 100;
      const fatMass = Math.max(0, w - avgLbm);
      const estBfPct = Math.max(0, 100 - leanPct);

      const healthyLeanMin = isFemale ? 68 : 76;
      const cautionLeanMin = isFemale ? 60 : 70;
      let statusLabel: string;
      let statusTone: "info" | "safe" | "warn" | "danger";
      if (leanPct >= healthyLeanMin + 8) {
        statusLabel = pick(locale, "كتلة عضلية عالية (رياضي)", "Athletic High Lean Share");
        statusTone = "info";
      } else if (leanPct >= healthyLeanMin) {
        statusLabel = pick(locale, "نسبة كتلة صافية صحية", "Healthy Lean Ratio");
        statusTone = "safe";
      } else if (leanPct >= cautionLeanMin) {
        statusLabel = pick(locale, "متوسطة — يُنصح بدعم العضل", "Moderate (Build Lean Mass)");
        statusTone = "warn";
      } else {
        statusLabel = pick(locale, "منخفضة (دهون مرتفعة نسبياً)", "Low Lean Share (High Fat %)");
        statusTone = "danger";
      }

      const proteinLow = avgLbm * 1.6;
      const proteinHigh = avgLbm * 2.2;

      return {
        metrics: [
          { label: "Average Lean Body Mass", value: `${fmt(avgLbm, locale, 1)} kg (${pct(leanPct, locale, 1)})`, highlight: true },
          { label: "Boer Formula LBM", value: `${fmt(safeBoer, locale, 1)} kg` },
          { label: "James Formula LBM", value: `${fmt(safeJames, locale, 1)} kg` },
          { label: "Hume Formula LBM", value: `${fmt(safeHume, locale, 1)} kg` },
          { label: "Estimated Fat Mass", value: `${fmt(fatMass, locale, 1)} kg (${pct(estBfPct, locale, 1)})` },
          { label: "Daily Protein Target (1.6–2.2 g/kg LBM)", value: `${fmt(proteinLow, locale, 0)} – ${fmt(proteinHigh, locale, 0)} g` },
        ],
        breakdown: [
          { label: "Lean Body Mass (kg)", value: Number(avgLbm.toFixed(1)), color: "#10b981" },
          { label: "Estimated Fat Mass (kg)", value: Number(fatMass.toFixed(1)), color: "#f59e0b" },
        ],
        gauge: {
          value: Number(leanPct.toFixed(1)),
          min: isFemale ? 50 : 58,
          max: isFemale ? 88 : 94,
          unit: "%",
          statusLabel,
          statusTone,
          zones: [
            { label: pick(locale, "منخفض", "Low"), end: cautionLeanMin, tone: "danger" },
            { label: pick(locale, "متوسط", "Moderate"), end: healthyLeanMin, tone: "warn" },
            { label: pick(locale, "صحي", "Healthy"), end: healthyLeanMin + 8, tone: "safe" },
            { label: pick(locale, "رياضي", "Athletic"), end: isFemale ? 88 : 94, tone: "info" },
          ],
        },
        schedule: {
          headers: ["Formula", "LBM (kg)", "Body Fat %", "Clinical Strength"],
          rows: [
            ["Boer (1984)", fmt(safeBoer, locale, 1), pct(((w - safeBoer) / w) * 100, locale, 1), pick(locale, "الأكثر استقراراً عند الأوزان العالية", "Most reliable at higher BMI")],
            ["James (1976)", fmt(safeJames, locale, 1), pct(((w - safeJames) / w) * 100, locale, 1), pick(locale, "معتمد في دراسات الجرعات الكلاسيكية", "Classic pharmacology baseline")],
            ["Hume (1966)", fmt(safeHume, locale, 1), pct(((w - safeHume) / w) * 100, locale, 1), pick(locale, "مناسب للتقديرات المرجعية العامة", "General population screening")],
          ],
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 2. Fat-Free Mass Index (FFMI) & Muscle Potential Calculator              */
  /* ------------------------------------------------------------------------ */
  {
    slug: "ffmi-muscle-index",
    category: "health",
    name: "Fat-Free Mass Index (FFMI) & Muscle Score",
    nameAr: "حاسبة مؤشر الكتلة العضلية الصافية (FFMI)",
    description:
      "Measure height-normalized Fat-Free Mass Index (FFMI) from weight, height, and body fat percentage to track lean muscle development independently of body fat.",
    descriptionAr:
      "احسب مؤشر الكتلة العضلية الصافية (FFMI) العادي والمصحّح للطول من الوزن والطول ونسبة الدهون لمتابعة التطور العضلي بدقة.",
    formula: "FFMI = LBM (kg) ÷ H (m)² | Normalized FFMI = FFMI + 6.1 × (1.8 − H m)",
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
      { key: "heightCm", label: "Height (cm)", labelAr: "الطول (سم)", defaultValue: 178, min: 120, max: 230, step: "0.5" },
      { key: "weightKg", label: "Weight (kg)", labelAr: "الوزن (كجم)", defaultValue: 80, min: 30, max: 250, step: "0.5" },
      { key: "bodyFatPct", label: "Body Fat Percentage (%)", labelAr: "نسبة دهون الجسم (%)", defaultValue: 15, min: 3, max: 60, step: "0.5" },
    ],
    examples: [
      {
        slug: "athletic-male-ffmi",
        title: "Athletic Male · 178 cm / 80 kg / 15% BF",
        titleAr: "رياضي · 178 سم / 80 كجم / 15% دهون",
        summary: "Normalized FFMI ≈ 21.6 kg/m² in the athletic fitness band.",
        summaryAr: "يعطي مؤشر FFMI مصحّح ≈ 21.6 ضمن نطاق اللياقة الرياضية الجيدة.",
        inputs: { sex: "male", heightCm: 178, weightKg: 80, bodyFatPct: 15 },
      },
      {
        slug: "fit-female-ffmi",
        title: "Fit Female · 165 cm / 60 kg / 22% BF",
        titleAr: "أنثى لائقة · 165 سم / 60 كجم / 22% دهون",
        summary: "Normalized FFMI ≈ 18.1 kg/m², well above average female lean muscle mass.",
        summaryAr: "يعطي مؤشر FFMI مصحّح ≈ 18.1 وهو أعلى من المتوسط الطبيعي للنساء.",
        inputs: { sex: "female", heightCm: 165, weightKg: 60, bodyFatPct: 22 },
      },
    ],
    compute: (v, locale) => {
      const isFemale = String(v.sex || "male") === "female";
      const hCm = Math.min(230, Math.max(120, num(v.heightCm, isFemale ? 165 : 178)));
      const wKg = Math.min(250, Math.max(30, num(v.weightKg, isFemale ? 60 : 80)));
      const bf = Math.min(60, Math.max(3, num(v.bodyFatPct, isFemale ? 22 : 15)));

      const hM = hCm / 100;
      const fatMass = wKg * (bf / 100);
      const lbm = wKg - fatMass;
      const ffmi = lbm / (hM * hM);
      const normFfmi = ffmi + 6.1 * (1.8 - hM);
      const bmi = wKg / (hM * hM);

      const t1 = isFemale ? 14 : 18;
      const t2 = isFemale ? 16.5 : 20.5;
      const t3 = isFemale ? 19 : 23;
      const t4 = isFemale ? 21.5 : 25;

      let statusLabel: string;
      let statusTone: "info" | "safe" | "warn" | "danger";
      if (normFfmi < t1) {
        statusLabel = pick(locale, "كتلة عضلية منخفضة", "Below Average Lean Mass");
        statusTone = "warn";
      } else if (normFfmi < t2) {
        statusLabel = pick(locale, "متوسط طبيعي", "Average Adult Range");
        statusTone = "info";
      } else if (normFfmi < t3) {
        statusLabel = pick(locale, "لياقة عضلية عالية", "Athletic / Well-Trained");
        statusTone = "safe";
      } else if (normFfmi <= t4) {
        statusLabel = pick(locale, "بنية عضلية متقدمة جداً", "Superior / Near Natural Peak");
        statusTone = "safe";
      } else {
        statusLabel = pick(locale, "فوق السقف الطبيعي المعتاد", "Rare / Above Typical Natural Limit");
        statusTone = "danger";
      }

      const gaugeMin = isFemale ? 11 : 15;
      const gaugeMax = isFemale ? 24 : 28;

      return {
        metrics: [
          { label: "Normalized FFMI (1.8m Adj.)", value: `${fmt(normFfmi, locale, 2)} kg/m²`, highlight: true },
          { label: "Raw FFMI", value: `${fmt(ffmi, locale, 2)} kg/m²` },
          { label: "Classification", value: statusLabel },
          { label: "Lean Body Mass (kg)", value: `${fmt(lbm, locale, 1)} kg` },
          { label: "Fat Mass (kg)", value: `${fmt(fatMass, locale, 1)} kg` },
          { label: "BMI Comparison", value: `${fmt(bmi, locale, 1)} kg/m²` },
        ],
        breakdown: [
          { label: "Lean Body Mass (kg)", value: Number(lbm.toFixed(1)), color: "#10b981" },
          { label: "Estimated Fat Mass (kg)", value: Number(fatMass.toFixed(1)), color: "#f59e0b" },
        ],
        gauge: {
          value: Number(normFfmi.toFixed(1)),
          min: gaugeMin,
          max: gaugeMax,
          unit: "FFMI",
          statusLabel,
          statusTone,
          zones: [
            { label: pick(locale, "منخفض", "Low"), end: t1, tone: "warn" },
            { label: pick(locale, "متوسط", "Avg"), end: t2, tone: "info" },
            { label: pick(locale, "رياضي", "Fit"), end: t3, tone: "safe" },
            { label: pick(locale, "متقدم", "Peak"), end: t4, tone: "safe" },
            { label: pick(locale, "استثنائي", "Elite+"), end: gaugeMax, tone: "danger" },
          ],
        },
        schedule: {
          headers: ["FFMI Range", "Muscle Classification", "Training Context"],
          rows: [
            [`< ${t1}`, pick(locale, "أقل من المتوسط", "Below Average"), pick(locale, "ابدأ تمارين المقاومة وبروتين كافٍ", "Beginner strength & protein")],
            [`${t1} – ${fmt(t2 - 0.1, locale, 1)}`, pick(locale, "متوسط طبيعي", "Average"), pick(locale, "لياقة عامة ونشاط معتدل", "General active lifestyle")],
            [`${t2} – ${fmt(t3 - 0.1, locale, 1)}`, pick(locale, "رياضي متدرب", "Fit / Athletic"), pick(locale, "تدريب مقاومة منتظم 1–3 سنوات", "Consistent resistance training")],
            [`${t3} – ${t4}`, pick(locale, "متقدم / قريب من الحد الطبيعي", "Superior Natural"), pick(locale, "سنوات من التدريب والتغذية الدقيقة", "Advanced hypertrophy & nutrition")],
            [`> ${t4}`, pick(locale, "فوق الحد الطبيعي المعتاد", "Extreme / Exceptional"), pick(locale, "تحقق من دقة قياس نسبة الدهون", "Double-check body fat accuracy")],
          ],
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 3. Body Frame Size Calculator (Wrist Circumference & Height)             */
  /* ------------------------------------------------------------------------ */
  {
    slug: "body-frame-size",
    category: "health",
    name: "Body Frame Size Calculator (Wrist & Height)",
    nameAr: "حاسبة حجم بنية الجسم (محيط المعصم)",
    description:
      "Determine whether your skeletal body frame is Small, Medium, or Large from wrist circumference and height, and view the adjusted healthy weight band.",
    descriptionAr:
      "حدّد حجم هيكل جسمك (صغير أو متوسط أو كبير) باستخدام نسبة الطول إلى محيط المعصم مع نطاق الوزن المثالي المعدّل لبنيتك.",
    formula: "Frame Ratio r = Height (cm) ÷ Wrist Circumference (cm)",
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
      { key: "heightCm", label: "Height (cm)", labelAr: "الطول (سم)", defaultValue: 175, min: 120, max: 230, step: "0.5" },
      { key: "wristCm", label: "Wrist Circumference (cm)", labelAr: "محيط المعصم (سم)", defaultValue: 17, min: 10, max: 26, step: "0.1" },
    ],
    examples: [
      {
        slug: "male-medium-frame",
        title: "Male 175 cm · 17 cm Wrist",
        titleAr: "ذكر 175 سم · معصم 17 سم",
        summary: "Ratio r = 10.29 corresponds to a balanced Medium skeletal frame.",
        summaryAr: "النسبة r = 10.29 تصنّف ضمن الهيكل العظمي المتوسط المتوازن.",
        inputs: { sex: "male", heightCm: 175, wristCm: 17 },
      },
      {
        slug: "female-small-frame",
        title: "Female 164 cm · 14.5 cm Wrist",
        titleAr: "أنثى 164 سم · معصم 14.5 سم",
        summary: "Ratio r = 11.31 indicates a Small frame (~10% lower ideal weight adjustment).",
        summaryAr: "النسبة r = 11.31 تشير إلى هيكل عظمي صغير (تعديل وزن مثالي قرابة −10%).",
        inputs: { sex: "female", heightCm: 164, wristCm: 14.5 },
      },
    ],
    compute: (v, locale) => {
      const isFemale = String(v.sex || "male") === "female";
      const hCm = Math.min(230, Math.max(120, num(v.heightCm, isFemale ? 164 : 175)));
      const wrist = Math.min(26, Math.max(10, num(v.wristCm, isFemale ? 14.5 : 17)));
      const r = hCm / wrist;

      // Standard r-value cutoffs:
      // Male: Large < 9.6, Medium 9.6–10.4, Small > 10.4
      // Female: Large < 10.1, Medium 10.1–11.0, Small > 11.0
      const largeCutoff = isFemale ? 10.1 : 9.6;
      const smallCutoff = isFemale ? 11.0 : 10.4;

      let frameLabel: string;
      let adjustment: number;
      if (r < largeCutoff) {
        frameLabel = pick(locale, "هيكل كبير (عريض العظام)", "Large Frame");
        adjustment = 1.1;
      } else if (r <= smallCutoff) {
        frameLabel = pick(locale, "هيكل متوسط (متوازن)", "Medium Frame");
        adjustment = 1.0;
      } else {
        frameLabel = pick(locale, "هيكل صغير (ناعم العظام)", "Small Frame");
        adjustment = 0.9;
      }

      const hM = hCm / 100;
      const baseMin = 18.5 * hM * hM;
      const baseMax = 24.9 * hM * hM;
      const adjMid = 21.7 * hM * hM * adjustment;
      const adjLow = Math.max(35, adjMid * 0.93);
      const adjHigh = adjMid * 1.07;

      const gaugeMin = isFemale ? 8.8 : 8.2;
      const gaugeMax = isFemale ? 12.6 : 12.0;

      return {
        metrics: [
          { label: "Body Frame Size", value: frameLabel, highlight: true },
          { label: "Height ÷ Wrist Ratio (r)", value: fmt(r, locale, 2) },
          { label: "Frame-Adjusted Ideal Weight", value: `${fmt(adjLow, locale, 1)} – ${fmt(adjHigh, locale, 1)} kg` },
          { label: "Standard WHO BMI Weight Band", value: `${fmt(baseMin, locale, 1)} – ${fmt(baseMax, locale, 1)} kg` },
          { label: "Ideal Weight Adjustment", value: adjustment === 1 ? "0%" : adjustment > 1 ? "+10%" : "−10%" },
        ],
        gauge: {
          value: Number(r.toFixed(2)),
          min: gaugeMin,
          max: gaugeMax,
          unit: "r",
          statusLabel: frameLabel,
          statusTone: adjustment === 1 ? "safe" : "info",
          zones: [
            { label: pick(locale, "كبير", "Large"), end: largeCutoff, tone: "info" },
            { label: pick(locale, "متوسط", "Medium"), end: smallCutoff, tone: "safe" },
            { label: pick(locale, "صغير", "Small"), end: gaugeMax, tone: "info" },
          ],
        },
        schedule: {
          headers: ["Frame Size", isFemale ? "Female r-Value" : "Male r-Value", "Ideal Weight Factor"],
          rows: [
            [pick(locale, "هيكل كبير", "Large Frame"), `< ${largeCutoff}`, "+10%"],
            [pick(locale, "هيكل متوسط", "Medium Frame"), `${largeCutoff} – ${smallCutoff}`, "0% (Standard)"],
            [pick(locale, "هيكل صغير", "Small Frame"), `> ${smallCutoff}`, "−10%"],
          ],
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 4. Resting Metabolic Rate (RMR / BMR) 4-Formula Comparison               */
  /* ------------------------------------------------------------------------ */
  {
    slug: "resting-metabolic-rate-compare",
    category: "health",
    name: "RMR / BMR 4-Formula Comparison Calculator",
    nameAr: "مقارنة معدل الأيض أثناء الراحة (4 معادلات)",
    description:
      "Compare Mifflin-St Jeor, Revised Harris-Benedict, Katch-McArdle, and Cunningham RMR/BMR equations side by side with optional body fat % for personalized calorie planning.",
    descriptionAr:
      "قارن معدل الأيض أثناء الراحة بأربع معادلات علمية (Mifflin-St Jeor وHarris-Benedict وKatch-McArdle وCunningham) جنباً إلى جنب مع تقييم المتوسط.",
    formula: "Mifflin: 10W+6.25H−5A+s | Katch: 370+21.6·LBM | Cunningham: 500+22·LBM",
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
      { key: "age", label: "Age (years)", labelAr: "العمر (سنة)", defaultValue: 30, min: 15, max: 95, step: "1" },
      { key: "heightCm", label: "Height (cm)", labelAr: "الطول (سم)", defaultValue: 175, min: 120, max: 230, step: "0.5" },
      { key: "weightKg", label: "Weight (kg)", labelAr: "الوزن (كجم)", defaultValue: 75, min: 30, max: 250, step: "0.5" },
      { key: "bodyFatPct", label: "Body Fat % (for Katch & Cunningham)", labelAr: "نسبة الدهون % (لـ Katch وCunningham)", defaultValue: 18, min: 4, max: 60, step: "0.5" },
    ],
    examples: [
      {
        slug: "rmr-compare-75kg",
        title: "30 yr Male · 175 cm / 75 kg / 18% BF",
        titleAr: "ذكر 30 سنة · 175 سم / 75 كجم / 18% دهون",
        summary: "Mifflin ≈ 1,699 kcal/day vs. Katch ≈ 1,698 kcal/day and Cunningham ≈ 1,853 kcal/day.",
        summaryAr: "تعطي Mifflin قرابة 1,699 سعرة وKatch قرابة 1,698 سعرة وCunningham قرابة 1,853 سعرة.",
        inputs: { sex: "male", age: 30, heightCm: 175, weightKg: 75, bodyFatPct: 18 },
      },
    ],
    compute: (v, locale) => {
      const isFemale = String(v.sex || "male") === "female";
      const age = Math.min(95, Math.max(15, num(v.age, 30)));
      const hCm = Math.min(230, Math.max(120, num(v.heightCm, isFemale ? 165 : 175)));
      const wKg = Math.min(250, Math.max(30, num(v.weightKg, isFemale ? 62 : 75)));
      const bf = Math.min(60, Math.max(4, num(v.bodyFatPct, isFemale ? 25 : 18)));

      const lbm = wKg * (1 - bf / 100);
      const mifflin = 10 * wKg + 6.25 * hCm - 5 * age + (isFemale ? -161 : 5);
      const harris = isFemale
        ? 447.593 + 9.247 * wKg + 3.098 * hCm - 4.33 * age
        : 88.362 + 13.397 * wKg + 4.799 * hCm - 5.677 * age;
      const katch = 370 + 21.6 * lbm;
      const cunningham = 500 + 22 * lbm;

      const avg = (mifflin + harris + katch + cunningham) / 4;
      const spread = Math.max(mifflin, harris, katch, cunningham) - Math.min(mifflin, harris, katch, cunningham);

      const minNorm = isFemale ? 1150 : 1450;
      const maxNorm = isFemale ? 1650 : 2050;
      let statusLabel: string;
      let statusTone: "info" | "safe" | "warn" | "danger";
      if (avg < minNorm) {
        statusLabel = pick(locale, "معدل أيض منخفض نسبياً", "Lower Resting Burn");
        statusTone = "info";
      } else if (avg <= maxNorm) {
        statusLabel = pick(locale, "معدل أيض طبيعي ومتوازن", "Typical Adult RMR");
        statusTone = "safe";
      } else if (avg <= maxNorm + 350) {
        statusLabel = pick(locale, "معدل أيض مرتفع (نشط/كتلة أكبر)", "Elevated Resting Burn");
        statusTone = "warn";
      } else {
        statusLabel = pick(locale, "احتياج طاقة أساسي عالٍ جداً", "Very High Basal Need");
        statusTone = "danger";
      }

      return {
        metrics: [
          { label: "4-Formula Average RMR", value: `${fmt(avg, locale, 0)} kcal/day`, highlight: true },
          { label: "Mifflin-St Jeor", value: `${fmt(mifflin, locale, 0)} kcal/day` },
          { label: "Harris-Benedict (Rev.)", value: `${fmt(harris, locale, 0)} kcal/day` },
          { label: "Katch-McArdle", value: `${fmt(katch, locale, 0)} kcal/day` },
          { label: "Cunningham (Athletes)", value: `${fmt(cunningham, locale, 0)} kcal/day` },
          { label: "Spread (Max − Min)", value: `±${fmt(spread / 2, locale, 0)} kcal/day` },
        ],
        breakdown: [
          { label: "Mifflin-St Jeor", value: Math.round(mifflin), color: "#0ea5e9" },
          { label: "Harris-Benedict", value: Math.round(harris), color: "#6366f1" },
          { label: "Katch-McArdle", value: Math.round(katch), color: "#10b981" },
          { label: "Cunningham", value: Math.round(cunningham), color: "#f59e0b" },
        ],
        gauge: {
          value: Math.round(avg),
          min: isFemale ? 900 : 1200,
          max: isFemale ? 2200 : 2700,
          unit: "kcal",
          statusLabel,
          statusTone,
          zones: [
            { label: pick(locale, "منخفض", "Low"), end: minNorm, tone: "info" },
            { label: pick(locale, "طبيعي", "Typical"), end: maxNorm, tone: "safe" },
            { label: pick(locale, "مرتفع", "High"), end: maxNorm + 350, tone: "warn" },
            { label: pick(locale, "عالٍ جداً", "Very High"), end: isFemale ? 2200 : 2700, tone: "danger" },
          ],
        },
        schedule: {
          headers: ["Equation", "kcal / day", "Best Suited For"],
          rows: [
            ["Mifflin-St Jeor (1990)", fmt(mifflin, locale, 0), pick(locale, "الأكثر دقة لعامة البالغين", "Best general adult accuracy")],
            ["Harris-Benedict (1984)", fmt(harris, locale, 0), pick(locale, "المعيار التاريخي الكلاسيكي", "Classic clinical comparison")],
            ["Katch-McArdle (1996)", fmt(katch, locale, 0), pick(locale, "الأدق عند معرفة نسبة الدهون", "When body fat % is known")],
            ["Cunningham (1980)", fmt(cunningham, locale, 0), pick(locale, "الرياضيون وذوو الكتلة العضلية العالية", "Lean athletes & lifters")],
          ],
        },
      };
    },
  },
];
