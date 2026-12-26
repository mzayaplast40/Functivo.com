import { type CalculatorDefinition, fmt, num, pct, pick } from "@/lib/calc-suites/types";

export const HEALTH_STAGE1_CALCULATORS: CalculatorDefinition[] = [
  {
    slug: "body-roundness-index",
    category: "health",
    name: "Body Roundness Index (BRI) Calculator",
    nameAr: "حاسبة مؤشر استدارة الجسم (BRI)",
    description:
      "Calculate your Body Roundness Index (1–20 scale), eccentricity, and waist-to-height ratio to assess visceral fat and cardiometabolic risk more accurately than BMI alone.",
    descriptionAr:
      "احسب مؤشر استدارة الجسم (من 1 إلى 20) ونسبة الانحراف ونسبة الخصر للطول لتقييم الدهون الحشوية والمخاطر الصحية بدقة أكبر من مؤشر كتلة الجسم وحده.",
    formula: "BRI = 364.2 − 365.5 × √(1 − (Waist ÷ 2π)² ÷ (0.5 × Height)²)",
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
      { key: "heightCm", label: "Height (cm / in)", labelAr: "الطول (سم / بوصة)", defaultValue: 175, min: 30, max: 240, step: "0.5" },
      { key: "waistCm", label: "Waist Circumference (cm / in)", labelAr: "محيط الخصر (سم / بوصة)", defaultValue: 84, min: 15, max: 200, step: "0.5" },
    ],
    examples: [
      {
        slug: "bri-healthy-175-84",
        title: "175 cm · 84 cm Waist (Healthy BRI)",
        titleAr: "طول 175 سم · خصر 84 سم (مؤشر صحي)",
        summary: "Produces BRI ≈ 3.0 and WHtR ≈ 0.48 within the low visceral fat risk zone.",
        summaryAr: "يعطي مؤشر استدارة ≈ 3.0 ونسبة خصر للطول 0.48 ضمن النطاق الصحي المنخفض المخاطر.",
        inputs: { sex: "male", unitSystem: "metric", heightCm: 175, waistCm: 84 },
      },
      {
        slug: "bri-elevated-170-100",
        title: "170 cm · 100 cm Waist (Elevated BRI)",
        titleAr: "طول 170 سم · خصر 100 سم (خطر مرتفع)",
        summary: "BRI ≈ 5.2 highlighting elevated central adiposity risk even when weight seems moderate.",
        summaryAr: "يعطي مؤشر استدارة ≈ 5.2 مما ينبّه لارتفاع الدهون الحشوية حول الخصر.",
        inputs: { sex: "female", unitSystem: "metric", heightCm: 170, waistCm: 100 },
      },
    ],
    compute: (v, locale) => {
      const imperial = String(v.unitSystem || "metric") === "imperial";
      const rawH = Math.max(1, num(v.heightCm, imperial ? 69 : 175));
      const rawW = Math.max(1, num(v.waistCm, imperial ? 33 : 84));
      const hCm = imperial ? rawH * 2.54 : rawH;
      const wCm = imperial ? rawW * 2.54 : rawW;
      const h = Math.min(240, Math.max(100, hCm));
      const w = Math.min(220, Math.max(40, wCm));

      const semiMajor = 0.5 * h;
      const radiusWaist = w / (2 * Math.PI);
      const ratioSq = Math.min(0.9999, Math.pow(radiusWaist / semiMajor, 2));
      const eccentricity = Math.sqrt(Math.max(0, 1 - ratioSq));
      const rawBri = 364.2 - 365.5 * eccentricity;
      const bri = Math.min(20, Math.max(1, Number.isFinite(rawBri) ? rawBri : 1));
      const whtr = w / h;

      const isHealthy = bri >= 3.4 && bri <= 5.5;
      let riskLabel: string;
      let tone: "info" | "safe" | "warn" | "danger";
      if (bri < 2.2) {
        riskLabel = pick(locale, "نحيف جداً (مخاطر نقص كتلة)", "Very Lean (Low Mass Alert)");
        tone = "info";
      } else if (bri < 4.5) {
        riskLabel = pick(locale, "مثالي / صحي (خطر منخفض)", "Healthy / Optimal (Low Risk)");
        tone = "safe";
      } else if (bri < 6.9) {
        riskLabel = pick(locale, "متوسط إلى مرتفع (تحذير)", "Elevated Risk (Caution)");
        tone = "warn";
      } else {
        riskLabel = pick(locale, "خطر مرتفع (دهون حشوية)", "High Risk (Visceral Fat)");
        tone = "danger";
      }

      const whtrAdvice =
        whtr < 0.4
          ? pick(locale, "خصر نحيف جداً", "Under-normal waist")
          : whtr < 0.5
            ? pick(locale, "صحي (< 0.50)", "Healthy (< 0.50)")
            : whtr < 0.6
              ? pick(locale, "يحتاج انتباه (0.50–0.59)", "Increased risk (0.50–0.59)")
              : pick(locale, "خطر مرتفع (≥ 0.60)", "High risk (≥ 0.60)");

      return {
        metrics: [
          { label: "BRI Score (1–20)", value: fmt(bri, locale, 2), highlight: true },
          { label: "Visceral Risk Level", value: riskLabel },
          { label: "Waist-to-Height Ratio", value: `${fmt(whtr, locale, 2)} · ${whtrAdvice}` },
          { label: "Body Eccentricity (e)", value: fmt(eccentricity, locale, 4) },
          { label: "Ideal Waist Target (<0.5×H)", value: `${fmt(h * 0.5, locale, 1)} cm` },
        ],
        breakdown: [
          { label: "Current BRI", value: Number(bri.toFixed(2)), color: tone === "safe" ? "#10b981" : tone === "warn" ? "#f59e0b" : tone === "info" ? "#0ea5e9" : "#ef4444" },
          { label: "Remaining Scale (to 20)", value: Number(Math.max(0, 20 - bri).toFixed(2)), color: "#334155" },
        ],
        gauge: {
          value: Number(bri.toFixed(2)),
          min: 1,
          max: 12,
          unit: "BRI",
          statusLabel: isHealthy && tone === "safe" ? riskLabel : riskLabel,
          statusTone: tone,
          zones: [
            { label: pick(locale, "نحيف", "Lean"), end: 2.2, tone: "info" },
            { label: pick(locale, "صحي", "Healthy"), end: 4.5, tone: "safe" },
            { label: pick(locale, "تحذير", "Caution"), end: 6.9, tone: "warn" },
            { label: pick(locale, "خطر", "Risk"), end: 12, tone: "danger" },
          ],
        },
        schedule: {
          headers: ["BRI Range", "Risk Classification", "WHtR Equivalent"],
          rows: [
            ["1.0 – 2.1", pick(locale, "نحيف جداً (تحقق من الكتلة)", "Very Lean / Low Reserve"), "< 0.40"],
            ["2.2 – 4.4", pick(locale, "صحي / مثالي (منخفض الخطر)", "Healthy / Low Risk"), "0.40 – 0.49"],
            ["4.5 – 6.8", pick(locale, "مرتفع (يُنصح بتقليل الخصر)", "Elevated / Caution"), "0.50 – 0.62"],
            ["6.9 – 20.0", pick(locale, "خطر استقلابي مرتفع", "High Visceral Risk"), "> 0.62"],
          ],
        },
      };
    },
  },
  {
    slug: "ponderal-index",
    category: "health",
    name: "Ponderal Index (Corpulence) Calculator",
    nameAr: "حاسبة مؤشر بوندرال (السمنة الثلاثي)",
    description:
      "Measure leanness and true 3D body scaling using the Ponderal (Rohrer's) Index W/H³ for adults and newborns, reducing height distortion seen in standard BMI.",
    descriptionAr:
      "احسب مؤشر بوندرال (مؤشر السمنة الثلاثي W/H³) للبالغين والمواليد لتقييم النحافة والوزن بدقة ثلاثية الأبعاد تقلّل أثر الطول الزائد أو القصير.",
    formula: "Adult PI = Weight (kg) ÷ Height (m)³ | Newborn PI = 100 × g ÷ cm³",
    fields: [
      {
        key: "mode",
        label: "Assessment Mode",
        labelAr: "فئة التقييم",
        type: "select",
        defaultValue: "adult",
        options: [
          { value: "adult", label: "Adult (kg / m³)", labelAr: "بالغ (كجم / م³)" },
          { value: "newborn", label: "Newborn / Infant (g / cm³)", labelAr: "مولود جديد (جم / سم³)" },
        ],
      },
      { key: "heightCm", label: "Height / Length (cm)", labelAr: "الطول (سم)", defaultValue: 175, min: 30, max: 240, step: "0.5" },
      { key: "weightKg", label: "Weight (kg)", labelAr: "الوزن (كجم)", defaultValue: 72, min: 0.5, max: 250, step: "0.1" },
    ],
    examples: [
      {
        slug: "adult-pi-175-72",
        title: "Adult 175 cm · 72 kg",
        titleAr: "بالغ بطول 175 سم ووزن 72 كجم",
        summary: "PI ≈ 13.4 kg/m³ within the healthy adult band (11–14 kg/m³).",
        summaryAr: "يعطي مؤشر بوندرال ≈ 13.4 كجم/م³ ضمن النطاق الصحي الطبيعي (11–14).",
        inputs: { mode: "adult", heightCm: 175, weightKg: 72 },
      },
      {
        slug: "newborn-pi-50-33",
        title: "Newborn 50 cm · 3.3 kg",
        titleAr: "مولود بطول 50 سم ووزن 3.3 كجم",
        summary: "PI ≈ 2.64 g/cm³ indicating normal symmetric newborn growth (2.3–3.0).",
        summaryAr: "يعطي مؤشر بوندرال ≈ 2.64 جم/سم³ لنمو طبيعي متناسق.",
        inputs: { mode: "newborn", heightCm: 50, weightKg: 3.3 },
      },
    ],
    compute: (v, locale) => {
      const mode = String(v.mode || "adult");
      const hCm = Math.max(30, num(v.heightCm, mode === "newborn" ? 50 : 175));
      const wKg = Math.max(0.5, num(v.weightKg, mode === "newborn" ? 3.3 : 72));
      const hM = hCm / 100;

      if (mode === "newborn") {
        const wG = wKg * 1000;
        const pi = (100 * wG) / Math.pow(hCm, 3);
        let status: string;
        let tone: "info" | "safe" | "warn" | "danger";
        if (pi < 2.0) {
          status = pick(locale, "نحيف جداً (يحتاج تقييم طبي)", "Severe Thinness / Asymmetric IUGR");
          tone = "danger";
        } else if (pi < 2.3) {
          status = pick(locale, "أقل من الطبيعي قليلاً", "Mildly Thin (< 2.3)");
          tone = "warn";
        } else if (pi <= 3.0) {
          status = pick(locale, "نمو طبيعي متناسق (2.3–3.0)", "Normal Newborn Growth");
          tone = "safe";
        } else {
          status = pick(locale, "وزن مرتفع بالنسبة للطول (> 3.0)", "High Ponderal Index (> 3.0)");
          tone = "warn";
        }
        return {
          metrics: [
            { label: "Ponderal Index", value: `${fmt(pi, locale, 2)} g/cm³`, highlight: true },
            { label: "Classification", value: status },
            { label: "Weight (grams)", value: `${fmt(wG, locale, 0)} g` },
            { label: "Normal Length Weight Range", value: `${fmt((2.3 * Math.pow(hCm, 3)) / 100000, locale, 2)} – ${fmt((3.0 * Math.pow(hCm, 3)) / 100000, locale, 2)} kg` },
          ],
          gauge: {
            value: Number(pi.toFixed(2)),
            min: 1.5,
            max: 3.8,
            unit: "g/cm³",
            statusLabel: status,
            statusTone: tone,
            zones: [
              { label: "< 2.0", end: 2.0, tone: "danger" },
              { label: "2.0–2.3", end: 2.3, tone: "warn" },
              { label: "2.3–3.0", end: 3.0, tone: "safe" },
              { label: "> 3.0", end: 3.8, tone: "warn" },
            ],
          },
          schedule: {
            headers: ["PI Range (g/cm³)", "Newborn Interpretation"],
            rows: [
              ["< 2.0", pick(locale, "نحافة واضحة / تأخر نمو غير متماثل", "Marked thinness / asymmetric growth")],
              ["2.0 – 2.29", pick(locale, "أقل من المعدل الطبيعي", "Slightly thin for length")],
              ["2.3 – 3.0", pick(locale, "نمو طبيعي ومتوازن", "Normal proportionate growth")],
              ["> 3.0", pick(locale, "ممتلئ / وزن مرتفع بالنسبة للطول", "Heavy for length")],
            ],
          },
        };
      }

      const pi = wKg / Math.pow(hM, 3);
      const bmi = wKg / (hM * hM);
      let status: string;
      let tone: "info" | "safe" | "warn" | "danger";
      if (pi < 11) {
        status = pick(locale, "نحافة (< 11 كجم/م³)", "Underweight (< 11)");
        tone = "info";
      } else if (pi <= 14) {
        status = pick(locale, "وزن مثالي وصحي (11–14)", "Healthy Normal (11–14)");
        tone = "safe";
      } else if (pi <= 17) {
        status = pick(locale, "زيادة وزن (14.1–17)", "Overweight (14.1–17)");
        tone = "warn";
      } else {
        status = pick(locale, "سمنة (> 17 كجم/م³)", "Obese (> 17)");
        tone = "danger";
      }
      const minW = 11 * Math.pow(hM, 3);
      const maxW = 14 * Math.pow(hM, 3);

      return {
        metrics: [
          { label: "Ponderal Index", value: `${fmt(pi, locale, 2)} kg/m³`, highlight: true },
          { label: "Classification", value: status },
          { label: "Optimal Weight Range (PI 11–14)", value: `${fmt(minW, locale, 1)} – ${fmt(maxW, locale, 1)} kg` },
          { label: "Equivalent BMI", value: `${fmt(bmi, locale, 1)} kg/m²` },
        ],
        gauge: {
          value: Number(pi.toFixed(2)),
          min: 7,
          max: 22,
          unit: "kg/m³",
          statusLabel: status,
          statusTone: tone,
          zones: [
            { label: pick(locale, "نحافة", "Lean"), end: 11, tone: "info" },
            { label: pick(locale, "صحي", "Healthy"), end: 14, tone: "safe" },
            { label: pick(locale, "زيادة", "Over"), end: 17, tone: "warn" },
            { label: pick(locale, "سمنة", "Obese"), end: 22, tone: "danger" },
          ],
        },
        schedule: {
          headers: ["PI Range (kg/m³)", "Adult Interpretation"],
          rows: [
            ["< 11.0", pick(locale, "نحافة / وزن أقل من المثالي", "Underweight")],
            ["11.0 – 14.0", pick(locale, "طبيعي وصحي (الأدق لطوال/قصار القامة)", "Normal / Healthy Range")],
            ["14.1 – 17.0", pick(locale, "زيادة وزن متوسطة", "Overweight")],
            ["> 17.0", pick(locale, "سمنة (خطر أعلى)", "Obesity")],
          ],
        },
      };
    },
  },
  {
    slug: "metabolic-age-calculator",
    category: "health",
    name: "Metabolic Age Calculator",
    nameAr: "حاسبة العمر الأيضي (معدل الحرق)",
    description:
      "Compare your Basal Metabolic Rate (Mifflin-St Jeor) and activity level against population age benchmarks to estimate your functional metabolic age.",
    descriptionAr:
      "قارن معدل الأيض الأساسي (Mifflin-St Jeor) ومستوى نشاطك بالمتوسط العمري لتقدير عمرك الأيضي والفرق عن عمرك الزمني.",
    formula: "BMR = 10·W + 6.25·H − 5·Age + s (M: +5, F: −161)",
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
      { key: "age", label: "Chronological Age (years)", labelAr: "العمر الزمني (سنة)", defaultValue: 32, min: 15, max: 90, step: "1" },
      { key: "heightCm", label: "Height (cm)", labelAr: "الطول (سم)", defaultValue: 175, min: 120, max: 230, step: "0.5" },
      { key: "weightKg", label: "Weight (kg)", labelAr: "الوزن (كجم)", defaultValue: 74, min: 30, max: 250, step: "0.5" },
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
    ],
    examples: [
      {
        slug: "active-32-male",
        title: "32 yr Active Male (175 cm / 74 kg)",
        titleAr: "ذكر نشيط عمره 32 سنة (175 سم / 74 كجم)",
        summary: "Estimates metabolic age younger than chronological age due to healthy BMI and regular exercise.",
        summaryAr: "يعطي عمراً أيضياً أصغر من العمر الزمني بفضل الوزن المتوازن والنشاط المنتظم.",
        inputs: { sex: "male", age: 32, heightCm: 175, weightKg: 74, activityLevel: "moderate" },
      },
    ],
    compute: (v, locale) => {
      const sex = String(v.sex || "male");
      const age = Math.min(90, Math.max(15, num(v.age, 32)));
      const hCm = Math.min(230, Math.max(120, num(v.heightCm, 175)));
      const wKg = Math.min(250, Math.max(30, num(v.weightKg, 74)));
      const activity = String(v.activityLevel || "moderate");

      const sConst = sex === "female" ? -161 : 5;
      const bmr = 10 * wKg + 6.25 * hCm - 5 * age + sConst;

      const multMap: Record<string, number> = {
        sedentary: 1.2,
        light: 1.375,
        moderate: 1.55,
        intense: 1.725,
      };
      const tdee = bmr * (multMap[activity] ?? 1.55);

      const hM = hCm / 100;
      const bmi = wKg / (hM * hM);

      // Healthy population reference BMR for ideal weight (BMI 22) at user's age & height
      const idealW = 22 * hM * hM;
      const refBmr = 10 * idealW + 6.25 * hCm - 5 * age + sConst;

      // Metabolic age shift: exercise lowers functional metabolic age; excess fat/sedentary/extreme BMI raises it
      const bmiPenalty = bmi < 18.5 ? (18.5 - bmi) * 0.9 : bmi > 24.9 ? (bmi - 24.9) * 1.1 : -1.5;
      const activityShift: Record<string, number> = {
        sedentary: 4.5,
        light: 1.0,
        moderate: -3.0,
        intense: -6.5,
      };
      const rawMetaAge = age + bmiPenalty + (activityShift[activity] ?? 0);
      const metabolicAge = Math.round(Math.min(95, Math.max(16, rawMetaAge)));
      const diff = metabolicAge - age;

      let status: string;
      let tone: "info" | "safe" | "warn" | "danger";
      if (diff <= -2) {
        status = pick(locale, `أصغر من عمرك بـ ${Math.abs(diff)} سنوات (ممتاز)`, `${Math.abs(diff)} yrs younger (Excellent)`);
        tone = "safe";
      } else if (diff <= 2) {
        status = pick(locale, "مطابق لعمرك الزمني (جيد)", "Matches chronological age (Good)");
        tone = "info";
      } else if (diff <= 6) {
        status = pick(locale, `أكبر بـ ${diff} سنوات (يحتاج تحسين)`, `${diff} yrs older (Needs boost)`);
        tone = "warn";
      } else {
        status = pick(locale, `أكبر بـ ${diff} سنوات (خطر خمول أيضي)`, `${diff} yrs older (High Alert)`);
        tone = "danger";
      }

      return {
        metrics: [
          { label: "Estimated Metabolic Age", value: `${fmt(metabolicAge, locale, 0)} ${pick(locale, "سنة", "yrs")}`, highlight: true },
          { label: "Age Gap vs Chronological", value: status },
          { label: "Basal Metabolic Rate (BMR)", value: `${fmt(bmr, locale, 0)} kcal/day` },
          { label: "Daily Energy (TDEE)", value: `${fmt(tdee, locale, 0)} kcal/day` },
          { label: "Healthy Reference BMR", value: `${fmt(refBmr, locale, 0)} kcal/day` },
        ],
        breakdown: [
          { label: "Basal Metabolism (BMR)", value: Math.round(bmr), color: "#0ea5e9" },
          { label: "Activity Burn", value: Math.max(0, Math.round(tdee - bmr)), color: "#10b981" },
        ],
        gauge: {
          value: diff,
          min: -10,
          max: 15,
          unit: "yrs",
          statusLabel: status,
          statusTone: tone,
          zones: [
            { label: pick(locale, "أصغر", "Younger"), end: -2, tone: "safe" },
            { label: pick(locale, "مطابق", "Equal"), end: 2, tone: "info" },
            { label: pick(locale, "أكبر", "Older"), end: 6, tone: "warn" },
            { label: pick(locale, "مرتفع", "High"), end: 15, tone: "danger" },
          ],
        },
        schedule: {
          headers: ["Gap vs Age", "Metabolic Meaning", "Action Plan"],
          rows: [
            ["≤ −2 yrs", pick(locale, "لياقة وأيض متقدم", "Strong metabolic efficiency"), pick(locale, "استمر على المقاومة والبروتين", "Maintain strength & protein")],
            ["−1 to +2 yrs", pick(locale, "ضمن المعدل الطبيعي", "Normal age match"), pick(locale, "زد الحركة اليومية 20 دقيقة", "Add 20 min daily walking")],
            ["+3 to +6 yrs", pick(locale, "تباطؤ أيضي متوسط", "Moderate slowdown"), pick(locale, "تمارين مقاومة وعجز سعرات معتدل", "Strength train + mild deficit")],
            ["> +6 yrs", pick(locale, "يُنصح بخطة صحية شاملة", "Elevated metabolic risk"), pick(locale, "تحسين النوم والحركة واستشارة مختص", "Improve sleep, activity & checkup")],
          ],
        },
      };
    },
  },
  {
    slug: "body-adiposity-index",
    category: "health",
    name: "Body Adiposity Index (BAI) & ABSI Calculator",
    nameAr: "حاسبة مؤشر السمنة الجسدي (BAI) ومؤشر ABSI",
    description:
      "Estimate body fat percentage directly from hip circumference and height without a scale using Bergman's BAI, alongside ABSI central adiposity risk scoring.",
    descriptionAr:
      "قدّر نسبة دهون الجسم مباشرةً من محيط الورك والطول دون الحاجة للميزان عبر مؤشر BAI، بالإضافة إلى مؤشر ABSI لتقييم دهون البطن.",
    formula: "BAI = (Hip cm ÷ Height m^1.5) − 18 | ABSI = WC ÷ (BMI^(2/3) × H^(1/2))",
    fields: [
      {
        key: "sex",
        label: "Biological Sex",
        labelAr: "الجنس",
        type: "select",
        defaultValue: "female",
        options: [
          { value: "female", label: "Female", labelAr: "أنثى" },
          { value: "male", label: "Male", labelAr: "ذكر" },
        ],
      },
      { key: "age", label: "Age (years)", labelAr: "العمر (سنة)", defaultValue: 30, min: 18, max: 90, step: "1" },
      { key: "heightCm", label: "Height (cm)", labelAr: "الطول (سم)", defaultValue: 165, min: 120, max: 230, step: "0.5" },
      { key: "weightKg", label: "Weight (kg)", labelAr: "الوزن (كجم)", defaultValue: 62, min: 25, max: 250, step: "0.5" },
      { key: "hipCm", label: "Hip Circumference (cm)", labelAr: "محيط الورك (سم)", defaultValue: 96, min: 60, max: 200, step: "0.5" },
      { key: "waistCm", label: "Waist Circumference (cm)", labelAr: "محيط الخصر (سم)", defaultValue: 76, min: 45, max: 180, step: "0.5" },
    ],
    examples: [
      {
        slug: "bai-female-165-96",
        title: "Female 165 cm · Hip 96 cm",
        titleAr: "أنثى بطول 165 سم ومحيط ورك 96 سم",
        summary: "BAI ≈ 27.3% (Healthy range for ages 20–39 women: 21–33%).",
        summaryAr: "مؤشر BAI ≈ 27.3% ضمن النطاق الصحي للنساء (21–33%).",
        inputs: { sex: "female", age: 30, heightCm: 165, weightKg: 62, hipCm: 96, waistCm: 76 },
      },
    ],
    compute: (v, locale) => {
      const sex = String(v.sex || "female");
      const age = Math.min(90, Math.max(18, num(v.age, 30)));
      const hCm = Math.min(230, Math.max(120, num(v.heightCm, 165)));
      const wKg = Math.min(250, Math.max(25, num(v.weightKg, 62)));
      const hipCm = Math.min(200, Math.max(60, num(v.hipCm, 96)));
      const waistCm = Math.min(180, Math.max(45, num(v.waistCm, 76)));

      const hM = hCm / 100;
      const bai = Math.max(4, Math.min(60, hipCm / Math.pow(hM, 1.5) - 18));
      const bmi = wKg / (hM * hM);
      const absi = (waistCm / 100) / (Math.pow(bmi, 2 / 3) * Math.pow(hM, 0.5));

      const isFemale = sex === "female";
      const [lowHealthy, highHealthy, highRisk] = isFemale
        ? age < 40 ? [21, 33, 39] : age < 60 ? [23, 35, 41] : [25, 38, 43]
        : age < 40 ? [8, 21, 26] : age < 60 ? [11, 23, 29] : [13, 25, 31];

      let status: string;
      let tone: "info" | "safe" | "warn" | "danger";
      if (bai < lowHealthy) {
        status = pick(locale, "منخفض / نحيف جداً", "Underweight / Low Fat");
        tone = "info";
      } else if (bai <= highHealthy) {
        status = pick(locale, "صحي ومتوازن", "Healthy Range");
        tone = "safe";
      } else if (bai <= highRisk) {
        status = pick(locale, "مرتفع (زيادة دهون)", "Overweight / Elevated");
        tone = "warn";
      } else {
        status = pick(locale, "سمنة (مخاطر أعلى)", "Obese / High Risk");
        tone = "danger";
      }

      const fatMass = wKg * (bai / 100);
      const leanMass = Math.max(0, wKg - fatMass);

      return {
        metrics: [
          { label: "Body Adiposity Index (BAI)", value: pct(bai, locale, 1), highlight: true },
          { label: "Classification", value: status },
          { label: "Healthy BAI Range", value: `${lowHealthy}% – ${highHealthy}%` },
          { label: "Estimated Fat / Lean Mass", value: `${fmt(fatMass, locale, 1)} / ${fmt(leanMass, locale, 1)} kg` },
          { label: "ABSI Shape Index", value: `${fmt(absi, locale, 4)} (${absi < 0.08 ? pick(locale, "منخفض", "Low") : absi < 0.085 ? pick(locale, "متوسط", "Moderate") : pick(locale, "مرتفع", "Elevated")})` },
        ],
        breakdown: [
          { label: "Lean Body Mass (kg)", value: Number(leanMass.toFixed(1)), color: "#10b981" },
          { label: "Estimated Fat Mass (kg)", value: Number(fatMass.toFixed(1)), color: "#f59e0b" },
        ],
        gauge: {
          value: Number(bai.toFixed(1)),
          min: isFemale ? 12 : 4,
          max: isFemale ? 48 : 38,
          unit: "%",
          statusLabel: status,
          statusTone: tone,
          zones: [
            { label: pick(locale, "منخفض", "Low"), end: lowHealthy, tone: "info" },
            { label: pick(locale, "صحي", "Healthy"), end: highHealthy, tone: "safe" },
            { label: pick(locale, "تحذير", "Over"), end: highRisk, tone: "warn" },
            { label: pick(locale, "خطر", "Obese"), end: isFemale ? 48 : 38, tone: "danger" },
          ],
        },
        schedule: {
          headers: ["Age Group", isFemale ? "Women Healthy" : "Men Healthy", isFemale ? "Women High Risk" : "Men High Risk"],
          rows: [
            ["20 – 39", isFemale ? "21 – 33%" : "8 – 21%", isFemale ? "> 39%" : "> 26%"],
            ["40 – 59", isFemale ? "23 – 35%" : "11 – 23%", isFemale ? "> 41%" : "> 29%"],
            ["60 – 79", isFemale ? "25 – 38%" : "13 – 25%", isFemale ? "> 43%" : "> 31%"],
          ],
        },
      };
    },
  },
];
