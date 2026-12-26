import { type CalculatorDefinition, cur, fmt, num, pct, pick, safeDiv } from "@/lib/calc-suites/types";

export const HEALTH_SCI_TIME_TRENDING_CALCULATORS: CalculatorDefinition[] = [
  // ─── Health (4 unique additions) ─────────────────────────────────────────
  {
    slug: "calorie-deficit",
    category: "health",
    name: "Calorie Deficit & Weight Goal Timeline",
    nameAr: "حاسبة عجز السعرات الحرارية وفقدان الوزن",
    description: "Estimate weekly weight change and weeks to goal based on maintenance vs daily intake (7,700 kcal/kg).",
    descriptionAr: "قدّر التغير الأسبوعي للوزن والمدة اللازمة للوصول إلى الوزن المستهدف من عجز السعرات اليومي.",
    formula: "Weekly kg Change = (Daily Deficit × 7) ÷ 7,700 kcal",
    fields: [
      { key: "tdee", label: "Maintenance Calories (TDEE)", labelAr: "سعرات الثبات اليومية (TDEE)", defaultValue: 2450, min: 800 },
      { key: "intake", label: "Target Daily Intake (kcal)", labelAr: "السعرات المتناولة يومياً", defaultValue: 1950, min: 800 },
      { key: "lossKg", label: "Weight Loss Goal (kg)", labelAr: "الوزن المراد خسارته (كجم)", defaultValue: 6, min: 0.5, step: "0.5" },
    ],
    examples: [
      {
        slug: "500-kcal-deficit",
        title: "500 kcal/Day Sustainable Cut",
        titleAr: "عجز يومي 500 سعرة لخسارة 6 كجم",
        summary: "0.45 kg/week pace reaching 6 kg target in ~13.2 weeks.",
        summaryAr: "معدل 0.45 كجم أسبوعياً للوصول إلى 6 كجم في 13 أسبوعاً.",
        inputs: { tdee: 2450, intake: 1950, lossKg: 6 },
      },
    ],
    compute: (v, locale) => {
      const tdee = Math.max(800, num(v.tdee, 2450));
      const intake = Math.max(800, num(v.intake, 1950));
      const def = tdee - intake;
      const wkKg = (def * 7) / 7700;
      const goal = Math.max(0.1, num(v.lossKg, 6));
      const weeks = wkKg > 0 ? goal / wkKg : 0;

      let statusLabel: string;
      let statusTone: "info" | "safe" | "warn" | "danger";
      if (def < -100) {
        statusLabel = pick(locale, "فائض سعرات (زيادة وزن)", "Calorie Surplus (Gaining)");
        statusTone = "info";
      } else if (def <= 100) {
        statusLabel = pick(locale, "ثبات الوزن تقريباً", "Near Maintenance");
        statusTone = "info";
      } else if (def <= 650) {
        statusLabel = pick(locale, "عجز آمن ومستدام", "Safe & Sustainable Deficit");
        statusTone = "safe";
      } else if (def <= 950) {
        statusLabel = pick(locale, "عجز سريع — راقب العضلات والطاقة", "Aggressive Cut (Monitor Recovery)");
        statusTone = "warn";
      } else {
        statusLabel = pick(locale, "عجز قاسٍ جداً — لا يُنصح بالاستمرار", "Extreme Deficit (High Risk)");
        statusTone = "danger";
      }

      const paces = [250, 500, 750, 1000];
      return {
        metrics: [
          { label: pick(locale, "العجز اليومي", "Daily Calorie Deficit"), value: `${fmt(def, locale, 0)} kcal`, highlight: true },
          { label: pick(locale, "النقص الأسبوعي المتوقع", "Weekly Change"), value: `${fmt(wkKg, locale, 2)} kg/wk` },
          { label: pick(locale, "المدة النظرية للهدف", "Estimated Timeline"), value: wkKg > 0 ? `${fmt(weeks, locale, 1)} ${pick(locale, "أسبوع", "weeks")}` : "—" },
          { label: "Total Deficit Needed", value: `${fmt(goal * 7700, locale, 0)} kcal` },
        ],
        breakdown: [
          { label: "Daily Intake (kcal)", value: Math.round(intake), color: "#0ea5e9" },
          { label: "Daily Deficit (kcal)", value: Math.max(0, Math.round(def)), color: "#10b981" },
        ],
        gauge: {
          value: Math.round(def),
          min: -400,
          max: 1200,
          unit: "kcal",
          statusLabel,
          statusTone,
          zones: [
            { label: pick(locale, "فائض", "Surplus"), end: 100, tone: "info" },
            { label: pick(locale, "آمن", "Safe"), end: 650, tone: "safe" },
            { label: pick(locale, "سريع", "Fast"), end: 950, tone: "warn" },
            { label: pick(locale, "قاسٍ", "Extreme"), end: 1200, tone: "danger" },
          ],
        },
        schedule: {
          headers: ["Daily Deficit", "Target kcal", "Weekly Loss", "Weeks to Goal"],
          rows: paces.map((d) => {
            const target = Math.max(1200, tdee - d);
            const wk = (d * 7) / 7700;
            return [
              `−${d} kcal`,
              fmt(target, locale, 0),
              `${fmt(wk, locale, 2)} kg/wk`,
              `${fmt(goal / wk, locale, 1)} ${pick(locale, "أسبوع", "wks")}`,
            ];
          }),
        },
      };
    },
  },
  {
    slug: "one-rep-max",
    category: "health",
    name: "One-Rep Max (1RM) Strength Estimator",
    nameAr: "حاسبة أقصى وزن لتكرار واحد (1RM)",
    description: "Estimate 1RM using Epley and Brzycki formulas plus training percentages (60%–90%).",
    descriptionAr: "احسب أقصى وزن لتكرار واحد بمعادلتي Epley وBrzycki مع أوزان التدريب المقترحة.",
    formula: "Epley 1RM = Weight × (1 + Reps ÷ 30)",
    fields: [
      { key: "weight", label: "Lifted Weight (kg or lb)", labelAr: "الوزن المرفوع (كجم أو رطل)", defaultValue: 80, min: 1 },
      { key: "reps", label: "Completed Reps (1–12)", labelAr: "عدد التكرارات المكتملة (1–12)", defaultValue: 6, min: 1, max: 15 },
    ],
    examples: [
      {
        slug: "80kg-x6-1rm",
        title: "80 kg × 6 Reps 1RM",
        titleAr: "أقصى وزن لرفع 80 كجم × 6 تكرارات",
        summary: "Estimates ~96 kg 1RM and progressive training loads.",
        summaryAr: "يقدّر 1RM بحوالي 96 كجم مع نسب التدريب.",
        inputs: { weight: 80, reps: 6 },
      },
    ],
    compute: (v, locale) => {
      const w = Math.max(1, num(v.weight, 80));
      const r = Math.min(20, Math.max(1, Math.floor(num(v.reps, 6))));
      const epley = r === 1 ? w : w * (1 + r / 30);
      const brzycki = r === 1 ? w : (w * 36) / Math.max(1, 37 - r);
      const avg = (epley + brzycki) / 2;
      const pctOf1Rm = Math.min(100, (w / Math.max(1, avg)) * 100);

      const zoneRows = [
        { pct: 40, labelAr: "إحماء خفيف (تفعيل المفاصل)", labelEn: "Warm-up Activation", reps: "10 reps" },
        { pct: 55, labelAr: "إحماء متوسط (مسار الحركة)", labelEn: "Bar Path Primer", reps: "6 reps" },
        { pct: 70, labelAr: "حجم عضلي / تضخيم متوسط", labelEn: "Hypertrophy Base", reps: "10–12 reps" },
        { pct: 80, labelAr: "بناء عضل وقوة متوازنة", labelEn: "Strength & Hypertrophy", reps: "6–8 reps" },
        { pct: 90, labelAr: "قوة عصبية عالية", labelEn: "Maximal Strength", reps: "3–4 reps" },
        { pct: 100, labelAr: "الحد الأقصى المقدّر (1RM)", labelEn: "Estimated 1RM Peak", reps: "1 rep" },
      ];

      return {
        metrics: [
          { label: pick(locale, "أقصى وزن مقدر (1RM)", "Estimated 1RM"), value: fmt(avg, locale, 1), highlight: true },
          { label: pick(locale, "نسبة حملك الحالي من 1RM", "Current Load % of 1RM"), value: `${fmt(pctOf1Rm, locale, 0)}%` },
          { label: pick(locale, "وزن 80% / 90% للتدريب", "80% / 90% Training Zones"), value: `${fmt(avg * 0.8, locale, 1)} / ${fmt(avg * 0.9, locale, 1)}` },
          { label: pick(locale, "Epley vs Brzycki", "Epley / Brzycki"), value: `${fmt(epley, locale, 1)} / ${fmt(brzycki, locale, 1)}` },
        ],
        gauge: {
          value: Number(pctOf1Rm.toFixed(0)),
          min: 30,
          max: 100,
          unit: "% 1RM",
          statusLabel:
            pctOf1Rm >= 85
              ? pick(locale, "حمل قوة قصوى (1–5 تكرارات)", "Maximal Strength Load (1–5 reps)")
              : pctOf1Rm >= 65
                ? pick(locale, "نطاق التضخيم والبناء العضلي", "Hypertrophy & Strength Zone")
                : pick(locale, "نطاق إحماء / تحمل عضلي", "Warm-up / Endurance Zone"),
          statusTone: pctOf1Rm >= 90 ? "warn" : pctOf1Rm >= 65 ? "safe" : "info",
          zones: [
            { label: pick(locale, "إحماء", "<65%"), end: 65, tone: "info" },
            { label: pick(locale, "بناء", "65–85%"), end: 85, tone: "safe" },
            { label: pick(locale, "قصوى", "85–100%"), end: 100, tone: "warn" },
          ],
        },
        schedule: {
          headers: ["% of 1RM", "Target Weight", "Rep Range", "Training Purpose"],
          rows: zoneRows.map((z) => [
            `${z.pct}%`,
            fmt((avg * z.pct) / 100, locale, 1),
            z.reps,
            pick(locale, z.labelAr, z.labelEn),
          ]),
        },
      };
    },
  },
  {
    slug: "body-surface-area",
    category: "health",
    name: "Body Surface Area (BSA — 4 Clinical Formulas)",
    nameAr: "حاسبة مساحة سطح الجسم المتقدمة (BSA)",
    description:
      "Calculate clinical Body Surface Area in m² using Mosteller, Du Bois, Haycock, and Gehan-George equations with adult 1.73 m² reference comparison and unit toggle.",
    descriptionAr:
      "احسب مساحة سطح الجسم بالمتر المربع باستخدام 4 معادلات طبية معتمدة (Mosteller وDu Bois وHaycock وGehan-George) مع المقارنة بالمرجع القياسي 1.73 م² وتبديل الوحدات.",
    formula: "Mosteller = √[(H×W)/3600] | Du Bois = 0.007184·W^0.425·H^0.725",
    fields: [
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
      { key: "heightCm", label: "Height (cm / in)", labelAr: "الطول (سم / بوصة)", defaultValue: 175, min: 15, max: 250, step: "0.5" },
      { key: "weightKg", label: "Weight (kg / lb)", labelAr: "الوزن (كجم / رطل)", defaultValue: 74, min: 5, max: 600, step: "0.5" },
    ],
    examples: [
      {
        slug: "adult-bsa-175-74",
        title: "175 cm / 74 kg Adult BSA",
        titleAr: "مساحة سطح جسم لطول 175 سم ووزن 74 كجم",
        summary: "Mosteller BSA = 1.90 m² (all 4 formulas closely aligned around 1.89–1.91 m²).",
        summaryAr: "تعطي مساحة سطح 1.90 م² مع توافق وثيق بين المعادلات الأربع حول 1.89–1.91 م².",
        inputs: { unitSystem: "metric", heightCm: 175, weightKg: 74 },
      },
      {
        slug: "pediatric-bsa-130-28",
        title: "Pediatric 130 cm / 28 kg BSA",
        titleAr: "طفل بطول 130 سم ووزن 28 كجم",
        summary: "Haycock and Mosteller provide accurate pediatric dosing estimates near 1.01 m².",
        summaryAr: "توفر معادلتا Haycock وMosteller تقديراً دقيقاً قرابة 1.01 م².",
        inputs: { unitSystem: "metric", heightCm: 130, weightKg: 28 },
      },
    ],
    compute: (v, locale) => {
      const imperial = String(v.unitSystem || "metric") === "imperial";
      const rawH = Math.max(15, num(v.heightCm, imperial ? 69 : 175));
      const rawW = Math.max(5, num(v.weightKg, imperial ? 163 : 74));
      const h = imperial ? rawH * 2.54 : rawH;
      const w = imperial ? rawW * 0.45359237 : rawW;

      const mosteller = Math.sqrt((h * w) / 3600);
      const dubois = 0.007184 * Math.pow(w, 0.425) * Math.pow(h, 0.725);
      const haycock = 0.024265 * Math.pow(w, 0.5378) * Math.pow(h, 0.3964);
      const gehan = 0.0235 * Math.pow(w, 0.51456) * Math.pow(h, 0.42246);
      const avg = (mosteller + dubois + haycock + gehan) / 4;
      const refRatio = avg / 1.73;

      let statusLabel: string;
      let statusTone: "info" | "safe" | "warn" | "danger";
      if (avg < 1.3) {
        statusLabel = pick(locale, "صغيرة / نطاق أطفال", "Small / Pediatric Range");
        statusTone = "info";
      } else if (avg <= 2.15) {
        statusLabel = pick(locale, "نطاق بالغين طبيعي", "Standard Adult Range");
        statusTone = "safe";
      } else if (avg <= 2.45) {
        statusLabel = pick(locale, "مساحة جسم كبيرة", "Above Average Body Size");
        statusTone = "warn";
      } else {
        statusLabel = pick(locale, "مساحة جسم عالية جداً", "High BSA (Check Dosing Caps)");
        statusTone = "danger";
      }

      return {
        metrics: [
          { label: pick(locale, "مساحة سطح الجسم (Mosteller)", "Mosteller BSA"), value: `${fmt(mosteller, locale, 3)} m²`, highlight: true },
          { label: pick(locale, "معادلة Du Bois", "Du Bois BSA"), value: `${fmt(dubois, locale, 3)} m²` },
          { label: "Haycock BSA", value: `${fmt(haycock, locale, 3)} m²` },
          { label: "Gehan-George BSA", value: `${fmt(gehan, locale, 3)} m²` },
          { label: "4-Formula Average BSA", value: `${fmt(avg, locale, 3)} m²` },
          { label: "vs. 1.73 m² Clinical Reference", value: `${fmt(refRatio * 100, locale, 1)}%` },
        ],
        breakdown: [
          { label: "Mosteller (m²)", value: Number(mosteller.toFixed(3)), color: "#0ea5e9" },
          { label: "Du Bois (m²)", value: Number(dubois.toFixed(3)), color: "#10b981" },
          { label: "Haycock (m²)", value: Number(haycock.toFixed(3)), color: "#6366f1" },
          { label: "Gehan-George (m²)", value: Number(gehan.toFixed(3)), color: "#f59e0b" },
        ],
        gauge: {
          value: Number(avg.toFixed(2)),
          min: 0.8,
          max: 2.8,
          unit: "m²",
          statusLabel,
          statusTone,
          zones: [
            { label: pick(locale, "صغير", "Small"), end: 1.3, tone: "info" },
            { label: pick(locale, "طبيعي", "Adult"), end: 2.15, tone: "safe" },
            { label: pick(locale, "كبير", "Large"), end: 2.45, tone: "warn" },
            { label: pick(locale, "مرتفع", "High"), end: 2.8, tone: "danger" },
          ],
        },
        schedule: {
          headers: ["Clinical Formula", "BSA (m²)", "Primary Use"],
          rows: [
            ["Mosteller (1987)", fmt(mosteller, locale, 3), pick(locale, "المعيار الأوسع سريرياً وللأدوية", "Fast standard dosing")],
            ["Du Bois (1916)", fmt(dubois, locale, 3), pick(locale, "المرجع الكلاسيكي للأبحاث والقلب", "Classic adult cardiology reference")],
            ["Haycock (1978)", fmt(haycock, locale, 3), pick(locale, "الأدق للأطفال والرضع", "Preferred for pediatrics")],
            ["Gehan-George (1970)", fmt(gehan, locale, 3), pick(locale, "حسابات الأورام والنطاقات العريضة", "Oncology & wide weight range")],
          ],
        },
      };
    },
  },
  {
    slug: "bmi-body-fat",
    category: "health",
    name: "Advanced BMI & Healthy Weight Range",
    nameAr: "حاسبة مؤشر كتلة الجسم المتقدمة (BMI)",
    description:
      "Calculate Body Mass Index with all 8 WHO classifications, unit toggle (cm/kg or in/lb), healthy weight range, and optional waist-to-height ratio to distinguish athletic muscle from excess fat.",
    descriptionAr:
      "احسب مؤشر كتلة الجسم المتقدم مع فئات منظمة الصحة العالمية الثماني وخيار الوحدات ونطاق الوزن الصحي ونسبة الخصر للطول لتمييز الرياضيين عن تراكم الدهون.",
    formula: "BMI = Weight (kg) ÷ [Height (m)]² | WHtR = Waist ÷ Height",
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
      { key: "age", label: "Age (years)", labelAr: "العمر (سنة)", defaultValue: 30, min: 2, max: 110, step: "1" },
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
      { key: "heightCm", label: "Height (cm / in)", labelAr: "الطول (سم / بوصة)", defaultValue: 174, min: 30, max: 240, step: "0.5" },
      { key: "weightKg", label: "Weight (kg / lb)", labelAr: "الوزن (كجم / رطل)", defaultValue: 74, min: 15, max: 450, step: "0.5" },
      { key: "waistCm", label: "Waist Circumference (Optional, 0 to skip)", labelAr: "محيط الخصر (اختياري، 0 للتخطي)", defaultValue: 0, min: 0, max: 220, step: "0.5" },
    ],
    examples: [
      {
        slug: "bmi-174cm-74kg",
        title: "174 cm / 74 kg BMI Check",
        titleAr: "فحص BMI لطول 174 سم ووزن 74 كجم",
        summary: "BMI 24.4 (Normal range 18.5–24.9) across WHO 8 categories.",
        summaryAr: "مؤشر 24.4 ضمن النطاق الطبيعي وفق تصنيف منظمة الصحة العالمية الثماني.",
        inputs: { sex: "male", age: 30, unitSystem: "metric", heightCm: 174, weightKg: 74, waistCm: 82 },
      },
    ],
    compute: (v, locale) => {
      const imperial = String(v.unitSystem || "metric") === "imperial";
      const rawH = Math.max(1, num(v.heightCm, imperial ? 68.5 : 174));
      const rawW = Math.max(1, num(v.weightKg, imperial ? 163 : 74));
      const rawWaist = Math.max(0, num(v.waistCm, 0));

      const hCm = imperial ? rawH * 2.54 : rawH;
      const wKg = imperial ? rawW * 0.45359237 : rawW;
      const waistCm = rawWaist > 0 ? (imperial ? rawWaist * 2.54 : rawWaist) : 0;

      const hm = Math.max(0.5, hCm / 100);
      const bmi = wKg / (hm * hm);
      const minW = 18.5 * hm * hm;
      const maxW = 24.9 * hm * hm;
      const ponderal = wKg / Math.pow(hm, 3);

      let cat: string;
      let tone: "info" | "safe" | "warn" | "danger";
      if (bmi < 16) {
        cat = pick(locale, "نحافة شديدة (< 16)", "Severe Thinness (< 16)");
        tone = "danger";
      } else if (bmi < 17) {
        cat = pick(locale, "نحافة متوسطة (16–16.9)", "Moderate Thinness (16–16.9)");
        tone = "warn";
      } else if (bmi < 18.5) {
        cat = pick(locale, "نحافة خفيفة (17–18.4)", "Mild Thinness (17–18.4)");
        tone = "info";
      } else if (bmi < 25) {
        cat = pick(locale, "وزن طبيعي (18.5–24.9)", "Normal Weight (18.5–24.9)");
        tone = "safe";
      } else if (bmi < 30) {
        cat = pick(locale, "زيادة وزن (25–29.9)", "Overweight (25–29.9)");
        tone = "warn";
      } else if (bmi < 35) {
        cat = pick(locale, "سمنة درجة أولى (30–34.9)", "Obese Class I (30–34.9)");
        tone = "danger";
      } else if (bmi < 40) {
        cat = pick(locale, "سمنة درجة ثانية (35–39.9)", "Obese Class II (35–39.9)");
        tone = "danger";
      } else {
        cat = pick(locale, "سمنة مفرطة درجة ثالثة (≥ 40)", "Obese Class III (≥ 40)");
        tone = "danger";
      }

      const whtr = waistCm > 0 ? waistCm / hCm : 0;
      const whtrNote =
        waistCm > 0
          ? whtr < 0.5
            ? bmi >= 25
              ? pick(locale, "خصر صحي — قد تكون الكتلة العضلية مرتفعة (رياضي)", "Healthy waist — possible muscular build")
              : pick(locale, "صحي (< 0.50)", "Healthy (< 0.50)")
            : whtr < 0.6
              ? pick(locale, "دهون وسطية متوسطة (0.50–0.59)", "Increased central fat (0.50–0.59)")
              : pick(locale, "دهون حشوية مرتفعة (≥ 0.60)", "High central fat risk (≥ 0.60)")
          : pick(locale, "أدخل محيط الخصر لتمييز الرياضيين", "Enter waist to check athlete build");

      return {
        metrics: [
          { label: pick(locale, "مؤشر كتلة الجسم (BMI)", "BMI"), value: `${fmt(bmi, locale, 1)} · ${cat}`, highlight: true },
          {
            label: pick(locale, "نطاق الوزن الصحي لطولك", "Healthy Weight Range"),
            value: imperial
              ? `${fmt(minW * 2.20462, locale, 1)} – ${fmt(maxW * 2.20462, locale, 1)} lb`
              : `${fmt(minW, locale, 1)} – ${fmt(maxW, locale, 1)} kg`,
          },
          {
            label: pick(locale, "نسبة الخصر للطول (WHtR)", "Waist-to-Height Ratio"),
            value: waistCm > 0 ? `${fmt(whtr, locale, 2)} · ${whtrNote}` : whtrNote,
          },
          { label: pick(locale, "مؤشر بوندرال المقارن", "Ponderal Index Check"), value: `${fmt(ponderal, locale, 2)} kg/m³` },
        ],
        gauge: {
          value: Number(bmi.toFixed(1)),
          min: 14,
          max: 42,
          unit: "BMI",
          statusLabel: cat,
          statusTone: tone,
          zones: [
            { label: pick(locale, "نحافة", "Under"), end: 18.5, tone: "info" },
            { label: pick(locale, "صحي", "Healthy"), end: 25, tone: "safe" },
            { label: pick(locale, "زيادة", "Over"), end: 30, tone: "warn" },
            { label: pick(locale, "سمنة", "Obese"), end: 42, tone: "danger" },
          ],
        },
        schedule: {
          headers: ["WHO Category", "BMI Range (kg/m²)", "Risk Status"],
          rows: [
            [pick(locale, "نحافة شديدة", "Severe Thinness"), "< 16.0", pick(locale, "خطر مرتفع", "High Risk")],
            [pick(locale, "نحافة متوسطة", "Moderate Thinness"), "16.0 – 16.9", pick(locale, "تحذير", "Moderate")],
            [pick(locale, "نحافة خفيفة", "Mild Thinness"), "17.0 – 18.4", pick(locale, "مراقبة", "Mild")],
            [pick(locale, "وزن طبيعي", "Normal Weight"), "18.5 – 24.9", pick(locale, "نطاق الأمان", "Healthy")],
            [pick(locale, "زيادة وزن", "Overweight"), "25.0 – 29.9", pick(locale, "تحذير", "Increased")],
            [pick(locale, "سمنة درجة أولى", "Obese Class I"), "30.0 – 34.9", pick(locale, "خطر متوسط-مرتفع", "High")],
            [pick(locale, "سمنة درجة ثانية", "Obese Class II"), "35.0 – 39.9", pick(locale, "خطر شديد", "Very High")],
            [pick(locale, "سمنة مفرطة درجة ثالثة", "Obese Class III"), "≥ 40.0", pick(locale, "خطر حرج", "Extreme")],
          ],
        },
      };
    },
  },
  {
    slug: "navy-body-fat",
    category: "health",
    name: "Body Fat Percentage (US Navy)",
    nameAr: "حاسبة نسبة الدهون في الجسم (US Navy)",
    description:
      "Estimate body fat percentage, fat mass, lean body mass, waist-to-height ratio, and ACE fitness category using the validated US Navy circumference method.",
    descriptionAr:
      "قدّر نسبة الدهون في الجسم وكتلة الدهون والكتلة العضلية الصافية ونسبة الخصر إلى الطول وتصنيف اللياقة باستخدام طريقة البحرية الأمريكية المعتمدة.",
    formula: "Men: 495 ÷ [1.0324 − 0.19077·log₁₀(W−N) + 0.15456·log₁₀(H)] − 450",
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
      { key: "weightKg", label: "Body Weight (kg)", labelAr: "وزن الجسم (كجم)", defaultValue: 78, min: 25, max: 250, step: "0.5" },
      { key: "neckCm", label: "Neck Circumference (cm)", labelAr: "محيط الرقبة (سم)", defaultValue: 38, min: 20, max: 65, step: "0.5" },
      { key: "waistCm", label: "Waist Circumference (cm)", labelAr: "محيط الخصر (سم)", defaultValue: 86, min: 45, max: 180, step: "0.5" },
      { key: "hipCm", label: "Hip Circumference (cm, Women)", labelAr: "محيط الورك (سم - للنساء)", defaultValue: 96, min: 60, max: 200, step: "0.5" },
    ],
    examples: [
      {
        slug: "navy-male-178cm",
        title: "Male 178 cm · Waist 86 / Neck 38 cm",
        titleAr: "ذكر بطول 178 سم · خصر 86 / رقبة 38 سم",
        summary: "About 17.2% body fat (Fitness category), ~13.4 kg fat mass and ~64.6 kg lean mass.",
        summaryAr: "حوالي 17.2% دهون (فئة اللياقة)، نحو 13.4 كجم دهون و64.6 كجم كتلة صافية.",
        inputs: { sex: "male", heightCm: 178, weightKg: 78, neckCm: 38, waistCm: 86, hipCm: 96 },
      },
    ],
    compute: (v, locale) => {
      const sex = String(v.sex || "male");
      const h = Math.min(230, Math.max(120, num(v.heightCm, 178)));
      const w = Math.min(250, Math.max(25, num(v.weightKg, 78)));
      const neck = Math.min(65, Math.max(20, num(v.neckCm, 38)));
      const waist = Math.min(180, Math.max(45, num(v.waistCm, 86)));
      const hip = Math.min(200, Math.max(60, num(v.hipCm, 96)));

      let rawBf: number;
      if (sex === "female") {
        const arg = Math.max(1, waist + hip - neck);
        rawBf = 495 / (1.29579 - 0.35004 * Math.log10(arg) + 0.221 * Math.log10(h)) - 450;
      } else {
        const arg = Math.max(1, waist - neck);
        rawBf = 495 / (1.0324 - 0.19077 * Math.log10(arg) + 0.15456 * Math.log10(h)) - 450;
      }
      const bfPct = Math.min(65, Math.max(2, Number.isFinite(rawBf) ? rawBf : 18));
      const fatMassKg = w * (bfPct / 100);
      const leanMassKg = Math.max(0, w - fatMassKg);
      const whtr = waist / h;

      const isFemale = sex === "female";
      const hM = h / 100;
      const bmi = w / (hM * hM);
      const ffmi = leanMassKg / (hM * hM);
      const aceCategory = isFemale
        ? bfPct < 14 ? pick(locale, "دهون أساسية", "Essential Fat")
          : bfPct < 21 ? pick(locale, "رياضي", "Athletes")
            : bfPct < 25 ? pick(locale, "لياقة بدنية", "Fitness")
              : bfPct < 32 ? pick(locale, "متوسط مقبول", "Average")
                : pick(locale, "مرتفع (سمنة)", "Obese")
        : bfPct < 6 ? pick(locale, "دهون أساسية", "Essential Fat")
          : bfPct < 14 ? pick(locale, "رياضي", "Athletes")
            : bfPct < 18 ? pick(locale, "لياقة بدنية", "Fitness")
              : bfPct < 25 ? pick(locale, "متوسط مقبول", "Average")
                : pick(locale, "مرتفع (سمنة)", "Obese");

      const aceTone: "info" | "safe" | "warn" | "danger" = isFemale
        ? bfPct < 14 ? "info" : bfPct < 25 ? "safe" : bfPct < 32 ? "warn" : "danger"
        : bfPct < 6 ? "info" : bfPct < 18 ? "safe" : bfPct < 25 ? "warn" : "danger";

      return {
        metrics: [
          { label: "Body Fat Percentage", value: pct(bfPct, locale, 1), highlight: true },
          { label: "ACE Fitness Category", value: aceCategory },
          { label: "Lean Body Mass", value: `${fmt(leanMassKg, locale, 1)} kg` },
          { label: "Fat Mass", value: `${fmt(fatMassKg, locale, 1)} kg` },
          { label: "FFMI (Muscle Index)", value: `${fmt(ffmi, locale, 1)} kg/m²` },
          { label: "BMI Comparison", value: `${fmt(bmi, locale, 1)} kg/m²` },
          { label: "Waist-to-Height Ratio", value: fmt(whtr, locale, 2) },
        ],
        breakdown: [
          { label: "Lean Body Mass (kg)", value: Number(leanMassKg.toFixed(1)), color: "#10b981" },
          { label: "Fat Mass (kg)", value: Number(fatMassKg.toFixed(1)), color: "#f43f5e" },
        ],
        gauge: {
          value: Number(bfPct.toFixed(1)),
          min: isFemale ? 10 : 3,
          max: isFemale ? 42 : 35,
          unit: "%",
          statusLabel: aceCategory,
          statusTone: aceTone,
          zones: isFemale
            ? [
                { label: pick(locale, "أساسي", "Ess."), end: 14, tone: "info" },
                { label: pick(locale, "لياقة/رياضي", "Fit"), end: 25, tone: "safe" },
                { label: pick(locale, "مقبول", "Avg"), end: 32, tone: "warn" },
                { label: pick(locale, "سمنة", "Obese"), end: 42, tone: "danger" },
              ]
            : [
                { label: pick(locale, "أساسي", "Ess."), end: 6, tone: "info" },
                { label: pick(locale, "لياقة/رياضي", "Fit"), end: 18, tone: "safe" },
                { label: pick(locale, "مقبول", "Avg"), end: 25, tone: "warn" },
                { label: pick(locale, "سمنة", "Obese"), end: 35, tone: "danger" },
              ],
        },
        schedule: {
          headers: ["Category", isFemale ? "Women" : "Men"],
          rows: isFemale
            ? [
                ["Essential Fat", "10–13%"],
                ["Athletes", "14–20%"],
                ["Fitness", "21–24%"],
                ["Average", "25–31%"],
                ["Obese", "32%+"],
              ]
            : [
                ["Essential Fat", "2–5%"],
                ["Athletes", "6–13%"],
                ["Fitness", "14–17%"],
                ["Average", "18–24%"],
                ["Obese", "25%+"],
              ],
        },
      };
    },
  },

  // ─── Scientific & Math (4 unique additions) ──────────────────────────────
  {
    slug: "speed-distance-time",
    category: "scientific",
    name: "Speed, Distance & Time Solver",
    nameAr: "حاسبة السرعة والمسافة والزمن",
    description: "Compute average speed, elapsed travel time, or total distance in km/h, mph, and m/s.",
    descriptionAr: "احسب السرعة المتوسطة أو المسافة أو زمن الرحلة مع التحويل بين كم/س وميل/س وم/ث.",
    formula: "Distance = Speed × Time",
    fields: [
      {
        key: "solveFor",
        label: "Solve For",
        labelAr: "المطلوب حسابه",
        type: "select",
        defaultValue: "time",
        options: [
          { value: "time", label: "Travel Time (from Distance & Speed)", labelAr: "حساب الزمن (من المسافة والسرعة)" },
          { value: "speed", label: "Average Speed (from Distance & Time)", labelAr: "حساب السرعة (من المسافة والزمن)" },
          { value: "distance", label: "Distance (from Speed & Time)", labelAr: "حساب المسافة (من السرعة والزمن)" },
        ],
      },
      { key: "distanceKm", label: "Distance (km)", labelAr: "المسافة (كم)", defaultValue: 320, min: 0 },
      { key: "speedKmh", label: "Speed (km/h)", labelAr: "السرعة (كم/س)", defaultValue: 100, min: 0.1 },
      { key: "timeHrs", label: "Time (Hours)", labelAr: "الزمن (ساعات)", defaultValue: 3.2, min: 0.01 },
    ],
    examples: [
      {
        slug: "320km-at-100kmh",
        title: "320 km at 100 km/h",
        titleAr: "مسافة 320 كم بسرعة 100 كم/س",
        summary: "Solves 3h 12m travel time.",
        summaryAr: "يستغرق 3 ساعات و12 دقيقة.",
        inputs: { solveFor: "time", distanceKm: 320, speedKmh: 100, timeHrs: 3.2 },
      },
    ],
    compute: (v, locale) => {
      const mode = String(v.solveFor || "time");
      let d = Math.max(0, num(v.distanceKm, 320));
      let s = Math.max(0.01, num(v.speedKmh, 100));
      let t = Math.max(0.01, num(v.timeHrs, 3.2));
      if (mode === "time") t = d / s;
      else if (mode === "speed") s = d / t;
      else d = s * t;
      const h = Math.floor(t);
      const m = Math.round((t - h) * 60);
      return {
        metrics: [
          { label: pick(locale, "الزمن المحسوب", "Time"), value: `${h}h ${m}m (${fmt(t, locale, 2)} hr)`, highlight: mode === "time" },
          { label: pick(locale, "السرعة", "Speed"), value: `${fmt(s, locale, 2)} km/h (${fmt(s / 3.6, locale, 2)} m/s)`, highlight: mode === "speed" },
          { label: pick(locale, "المسافة", "Distance"), value: `${fmt(d, locale, 2)} km (${fmt(d * 0.621371, locale, 2)} mi)`, highlight: mode === "distance" },
        ],
      };
    },
  },
  {
    slug: "download-time",
    category: "scientific",
    name: "File Download & Bandwidth Time",
    nameAr: "حاسبة وقت تنزيل الملفات وسرعة الإنترنت",
    description: "Calculate exact download or upload transfer time from file size (GB/MB) and connection Mbps.",
    descriptionAr: "احسب الوقت اللازم لتحميل أو رفع الملفات الكبيرة بناءً على الحجم وسرعة الإنترنت بالميجابت.",
    formula: "Time (sec) = (Size MB × 8) ÷ (Bandwidth Mbps × Efficiency)",
    fields: [
      { key: "sizeGb", label: "File Size (GB)", labelAr: "حجم الملف (جيجابايت GB)", defaultValue: 25, min: 0.01, step: "any" },
      { key: "mbps", label: "Connection Speed (Mbps)", labelAr: "سرعة الإنترنت (Mbps)", defaultValue: 120, min: 0.5 },
      { key: "effPct", label: "Protocol Efficiency (%)", labelAr: "كفاءة النقل الفعلية (%)", defaultValue: 90, min: 20, max: 100 },
    ],
    examples: [
      {
        slug: "25gb-at-120mbps",
        title: "25 GB Download at 120 Mbps",
        titleAr: "تنزيل 25 جيجابايت بسرعة 120 ميجابت",
        summary: "Estimates ~31 minutes transfer time at 90% efficiency.",
        summaryAr: "يستغرق نحو 31 دقيقة بكفاءة نقل 90%.",
        inputs: { sizeGb: 25, mbps: 120, effPct: 90 },
      },
    ],
    compute: (v, locale) => {
      const mb = Math.max(0.01, num(v.sizeGb, 25)) * 1024;
      const rawMbps = Math.max(0.1, num(v.mbps, 120));
      const eff = Math.min(100, Math.max(10, num(v.effPct, 90))) / 100;
      const mbps = rawMbps * eff;
      const overheadMbps = Math.max(0, rawMbps - mbps);
      const formatDur = (totalSec: number) => {
        const hrs = Math.floor(totalSec / 3600);
        const mins = Math.floor((totalSec % 3600) / 60);
        const remS = Math.round(totalSec % 60);
        return `${hrs}h ${mins}m ${remS}s`;
      };
      const sec = (mb * 8) / mbps;
      const tiers = Array.from(new Set([25, 50, 100, 250, 500, 1000, Math.round(rawMbps)])).sort((a, b) => a - b);
      const scheduleRows = tiers.map((tierMbps) => {
        const effTier = tierMbps * eff;
        return [
          `${tierMbps} Mbps`,
          `${fmt(effTier / 8, locale, 2)} MB/s`,
          formatDur((mb * 8) / effTier),
        ];
      });
      return {
        metrics: [
          { label: pick(locale, "الوقت المقدر للتحميل", "Estimated Transfer Time"), value: formatDur(sec), highlight: true },
          { label: pick(locale, "سرعة التنزيل الفعلية (MB/s)", "Real Speed (MB/s)"), value: `${fmt(mbps / 8, locale, 2)} MB/s` },
        ],
        breakdown: [
          { label: "Effective Speed", value: mbps, color: "#0ea5e9" },
          { label: "Protocol Overhead", value: overheadMbps, color: "#94a3b8" },
        ],
        schedule: {
          headers: ["Speed (Mbps)", "Real Speed (MB/s)", "Transfer Time"],
          rows: scheduleRows,
        },
      };
    },
  },
  {
    slug: "aspect-ratio",
    category: "scientific",
    name: "Image & Video Aspect Ratio Scaler",
    nameAr: "حاسبة نسبة الأبعاد وتغيير المقاس (Aspect Ratio)",
    description: "Reduce dimensions to simplest ratio (e.g. 16:9) and calculate proportional resize height or width.",
    descriptionAr: "اختزل أبعاد الصورة أو الفيديو إلى أبسط نسبة (مثل 16:9) واحسب الطول أو العرض المتناسب.",
    formula: "New Height = (Target Width × Original Height) ÷ Original Width",
    fields: [
      { key: "w1", label: "Original Width (px)", labelAr: "العرض الأصلي (بكسل)", defaultValue: 1920, min: 1 },
      { key: "h1", label: "Original Height (px)", labelAr: "الارتفاع الأصلي (بكسل)", defaultValue: 1080, min: 1 },
      { key: "newW", label: "New Target Width (px)", labelAr: "العرض الجديد المطلوب (بكسل)", defaultValue: 1280, min: 1 },
    ],
    examples: [
      {
        slug: "1080p-to-720p",
        title: "Scale 1920×1080 to 1280 Wide",
        titleAr: "تحجيم 1920×1080 إلى عرض 1280",
        summary: "Preserves 16:9 ratio at 1280×720.",
        summaryAr: "يحافظ على نسبة 16:9 بمقاس 1280×720.",
        inputs: { w1: 1920, h1: 1080, newW: 1280 },
      },
    ],
    compute: (v, locale) => {
      const w = Math.max(1, Math.round(num(v.w1, 1920)));
      const h = Math.max(1, Math.round(num(v.h1, 1080)));
      const nw = Math.max(1, Math.round(num(v.newW, 1280)));
      const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
      const g = gcd(w, h);
      const nh = Math.round((nw * h) / w);
      return {
        metrics: [
          { label: pick(locale, "النسبة المختزلة", "Simplified Aspect Ratio"), value: `${w / g} : ${h / g}`, highlight: true },
          { label: pick(locale, "المقاس الجديد المتناسب", "Proportional Size"), value: `${nw} × ${nh} px` },
          { label: pick(locale, "إجمالي البكسلات", "Total Megapixels"), value: `${fmt((nw * nh) / 1e6, locale, 2)} MP` },
        ],
      };
    },
  },
  {
    slug: "matrix-determinant",
    category: "scientific",
    name: "2×2 Linear System & Determinant Solver",
    nameAr: "حاسبة المحددات وحل نظام معادلتين (2×2)",
    description: "Solve simultaneous linear equations ax + by = c and dx + ey = f via Cramer's Rule.",
    descriptionAr: "احسب المحدد الرئيسي (Determinant) وقيمتي x و y لنظام معادلتين خطيتين بقاعدة كرامر.",
    formula: "Δ = a·e − b·d  |  x = (c·e − b·f)/Δ",
    fields: [
      { key: "a", label: "Eq 1: a (coeff of x)", labelAr: "معامل x في المعادلة 1 (a)", defaultValue: 3, step: "any" },
      { key: "b", label: "Eq 1: b (coeff of y)", labelAr: "معامل y في المعادلة 1 (b)", defaultValue: 2, step: "any" },
      { key: "c", label: "Eq 1: constant c", labelAr: "الحد الثابت 1 (c)", defaultValue: 16, step: "any" },
      { key: "d", label: "Eq 2: d (coeff of x)", labelAr: "معامل x في المعادلة 2 (d)", defaultValue: 5, step: "any" },
      { key: "e", label: "Eq 2: e (coeff of y)", labelAr: "معامل y في المعادلة 2 (e)", defaultValue: -2, step: "any" },
      { key: "f", label: "Eq 2: constant f", labelAr: "الحد الثابت 2 (f)", defaultValue: 8, step: "any" },
    ],
    examples: [
      {
        slug: "cramer-2x2-example",
        title: "3x + 2y = 16, 5x − 2y = 8",
        titleAr: "حل نظام 3x+2y=16 و 5x-2y=8",
        summary: "Yields exact solution x = 3, y = 3.5.",
        summaryAr: "يعطي الحل الدقيق x = 3 و y = 3.5.",
        inputs: { a: 3, b: 2, c: 16, d: 5, e: -2, f: 8 },
      },
    ],
    compute: (v, locale) => {
      const a = num(v.a, 3), b = num(v.b, 2), c = num(v.c, 16);
      const d = num(v.d, 5), e = num(v.e, -2), f = num(v.f, 8);
      const det = a * e - b * d;
      const x = det !== 0 ? (c * e - b * f) / det : NaN;
      const y = det !== 0 ? (a * f - c * d) / det : NaN;
      return {
        metrics: [
          { label: pick(locale, "الحل (x, y)", "Solution (x, y)"), value: det !== 0 ? `x = ${fmt(x, locale, 3)}, y = ${fmt(y, locale, 3)}` : pick(locale, "لا يوجد حل وحيد (Δ=0)", "No unique solution"), highlight: true },
          { label: pick(locale, "المحدد الرئيسي (Δ)", "Determinant Δ"), value: fmt(det, locale, 3) },
        ],
      };
    },
  },
  {
    slug: "geometry-area-volume",
    category: "scientific",
    name: "2D Area & 3D Volume Geometry",
    nameAr: "حاسبة مساحة وحجم الأشكال الهندسية (2D و3D)",
    description:
      "Compute area, perimeter, surface area, volume, slant height, and surface-to-volume ratio for 8 common 2D shapes and 3D solids with a live comparison table.",
    descriptionAr:
      "احسب المساحة والمحيط ومساحة السطح والحجم والارتفاع المائل ونسبة السطح إلى الحجم لـ 8 أشكال ثنائية وثلاثية الأبعاد مع جدول مقارنة مباشر.",
    formula: "Cylinder: V = πr²h, SA = 2πr(r + h) · Sphere: V = ⁴⁄₃πr³ · Cone: V = ⅓πr²h",
    fields: [
      {
        key: "shape",
        label: "Geometric Shape",
        labelAr: "الشكل الهندسي",
        type: "select",
        defaultValue: "cylinder",
        options: [
          { value: "cylinder", label: "3D Cylinder (r = a, h = b)", labelAr: "أسطوانة (نصف القطر a، الارتفاع b)" },
          { value: "sphere", label: "3D Sphere (r = a)", labelAr: "كرة (نصف القطر a)" },
          { value: "cone", label: "3D Cone (r = a, h = b)", labelAr: "مخروط (نصف القطر a، الارتفاع b)" },
          { value: "cube", label: "3D Cube (side = a)", labelAr: "مكعب (الضلع a)" },
          { value: "prism", label: "3D Rectangular Prism (a × b × c)", labelAr: "متوازي مستطيلات (a × b × c)" },
          { value: "circle", label: "2D Circle (r = a)", labelAr: "دائرة (نصف القطر a)" },
          { value: "rectangle", label: "2D Rectangle (a × b)", labelAr: "مستطيل (a × b)" },
          { value: "triangle", label: "2D Triangle (base = a, height = b)", labelAr: "مثلث (القاعدة a، الارتفاع b)" },
        ],
      },
      { key: "dimA", label: "Radius / Side / Length (a)", labelAr: "نصف القطر / الضلع / الطول (a)", defaultValue: 5, min: 0.01, step: "0.1" },
      { key: "dimB", label: "Height / Width (b)", labelAr: "الارتفاع / العرض (b)", defaultValue: 12, min: 0.01, step: "0.1" },
      { key: "dimC", label: "Depth (c, Prism only)", labelAr: "العمق (c - لمتوازي المستطيلات)", defaultValue: 8, min: 0.01, step: "0.1" },
    ],
    examples: [
      {
        slug: "cylinder-r5-h12",
        title: "Cylinder r = 5, h = 12",
        titleAr: "أسطوانة نصف قطرها 5 وارتفاعها 12",
        summary: "Volume 942.48 u³, total surface area 534.07 u² (base 78.54 u² + lateral 376.99 u²).",
        summaryAr: "الحجم 942.48 وحدة³، ومساحة السطح الكلية 534.07 وحدة² (القاعدة 78.54 + الجانبية 376.99).",
        inputs: { shape: "cylinder", dimA: 5, dimB: 12, dimC: 8 },
      },
    ],
    compute: (v, locale) => {
      const shape = String(v.shape || "cylinder");
      const a = Math.max(0.01, num(v.dimA, 5));
      const b = Math.max(0.01, num(v.dimB, 12));
      const c = Math.max(0.01, num(v.dimC, 8));

      const cylBase = Math.PI * a * a;
      const cylLat = 2 * Math.PI * a * b;
      const cylSA = 2 * cylBase + cylLat;
      const cylVol = cylBase * b;

      const sphSA = 4 * Math.PI * a * a;
      const sphVol = (4 / 3) * Math.PI * a * a * a;

      const coneSlant = Math.hypot(a, b);
      const coneBase = Math.PI * a * a;
      const coneLat = Math.PI * a * coneSlant;
      const coneSA = coneBase + coneLat;
      const coneVol = (1 / 3) * coneBase * b;

      const cubeSA = 6 * a * a;
      const cubeVol = a * a * a;

      const prismBase = a * b;
      const prismLat = 2 * c * (a + b);
      const prismSA = 2 * (a * b + a * c + b * c);
      const prismVol = a * b * c;

      const circArea = Math.PI * a * a;
      const circPerim = 2 * Math.PI * a;

      const rectArea = a * b;
      const rectPerim = 2 * (a + b);

      const triArea = 0.5 * a * b;
      const triPerim = a + 2 * Math.hypot(a / 2, b);

      let metrics: Array<{ label: string; value: string; highlight?: boolean }>;
      let breakdown: Array<{ label: string; value: number; color: string }>;

      if (shape === "sphere") {
        metrics = [
          { label: "Volume (3D)", value: `${fmt(sphVol, locale, 2)} u³`, highlight: true },
          { label: "Total Surface Area", value: `${fmt(sphSA, locale, 2)} u²` },
          { label: "Base Area", value: `${fmt(cylBase, locale, 2)} u²` },
          { label: "Diagonal / Diameter", value: `${fmt(2 * a, locale, 2)} u` },
          { label: "Surface-to-Volume Ratio", value: fmt(safeDiv(sphSA, sphVol, 0), locale, 3) },
        ];
        breakdown = [
          { label: "Surface Area (u²)", value: Number(sphSA.toFixed(2)), color: "#0ea5e9" },
          { label: "Volume (u³)", value: Number(sphVol.toFixed(2)), color: "#6366f1" },
        ];
      } else if (shape === "cone") {
        metrics = [
          { label: "Volume (3D)", value: `${fmt(coneVol, locale, 2)} u³`, highlight: true },
          { label: "Total Surface Area", value: `${fmt(coneSA, locale, 2)} u²` },
          { label: "Base Area", value: `${fmt(coneBase, locale, 2)} u²` },
          { label: "Lateral / Slant Info", value: `${fmt(coneSlant, locale, 2)} u` },
          { label: "Surface-to-Volume Ratio", value: fmt(safeDiv(coneSA, coneVol, 0), locale, 3) },
        ];
        breakdown = [
          { label: "Base Area (u²)", value: Number(coneBase.toFixed(2)), color: "#0ea5e9" },
          { label: "Lateral Area (u²)", value: Number(coneLat.toFixed(2)), color: "#10b981" },
        ];
      } else if (shape === "cube") {
        metrics = [
          { label: "Volume (3D)", value: `${fmt(cubeVol, locale, 2)} u³`, highlight: true },
          { label: "Total Surface Area", value: `${fmt(cubeSA, locale, 2)} u²` },
          { label: "Base Area", value: `${fmt(a * a, locale, 2)} u²` },
          { label: "Diagonal / Diameter", value: `${fmt(a * Math.sqrt(3), locale, 2)} u` },
          { label: "Surface-to-Volume Ratio", value: fmt(safeDiv(cubeSA, cubeVol, 0), locale, 3) },
        ];
        breakdown = [
          { label: "Surface Area (u²)", value: Number(cubeSA.toFixed(2)), color: "#0ea5e9" },
          { label: "Volume (u³)", value: Number(cubeVol.toFixed(2)), color: "#6366f1" },
        ];
      } else if (shape === "prism") {
        metrics = [
          { label: "Volume (3D)", value: `${fmt(prismVol, locale, 2)} u³`, highlight: true },
          { label: "Total Surface Area", value: `${fmt(prismSA, locale, 2)} u²` },
          { label: "Base Area", value: `${fmt(prismBase, locale, 2)} u²` },
          { label: "Diagonal / Diameter", value: `${fmt(Math.hypot(a, b, c), locale, 2)} u` },
          { label: "Surface-to-Volume Ratio", value: fmt(safeDiv(prismSA, prismVol, 0), locale, 3) },
        ];
        breakdown = [
          { label: "Base Area (u²)", value: Number((2 * prismBase).toFixed(2)), color: "#0ea5e9" },
          { label: "Lateral Area (u²)", value: Number(prismLat.toFixed(2)), color: "#10b981" },
        ];
      } else if (shape === "circle") {
        metrics = [
          { label: "Area (2D)", value: `${fmt(circArea, locale, 2)} u²`, highlight: true },
          { label: "Perimeter / Circumference", value: `${fmt(circPerim, locale, 2)} u` },
          { label: "Diagonal / Diameter", value: `${fmt(2 * a, locale, 2)} u` },
          { label: "Area-to-Perimeter Ratio", value: fmt(safeDiv(circArea, circPerim, 0), locale, 3) },
        ];
        breakdown = [
          { label: "Area (u²)", value: Number(circArea.toFixed(2)), color: "#0ea5e9" },
          { label: "Perimeter (u)", value: Number(circPerim.toFixed(2)), color: "#f59e0b" },
        ];
      } else if (shape === "rectangle") {
        metrics = [
          { label: "Area (2D)", value: `${fmt(rectArea, locale, 2)} u²`, highlight: true },
          { label: "Perimeter / Circumference", value: `${fmt(rectPerim, locale, 2)} u` },
          { label: "Diagonal / Diameter", value: `${fmt(Math.hypot(a, b), locale, 2)} u` },
          { label: "Area-to-Perimeter Ratio", value: fmt(safeDiv(rectArea, rectPerim, 0), locale, 3) },
        ];
        breakdown = [
          { label: "Area (u²)", value: Number(rectArea.toFixed(2)), color: "#0ea5e9" },
          { label: "Perimeter (u)", value: Number(rectPerim.toFixed(2)), color: "#f59e0b" },
        ];
      } else if (shape === "triangle") {
        metrics = [
          { label: "Area (2D)", value: `${fmt(triArea, locale, 2)} u²`, highlight: true },
          { label: "Perimeter / Circumference", value: `${fmt(triPerim, locale, 2)} u` },
          { label: "Lateral / Slant Info", value: `${fmt(Math.hypot(a / 2, b), locale, 2)} u` },
          { label: "Area-to-Perimeter Ratio", value: fmt(safeDiv(triArea, triPerim, 0), locale, 3) },
        ];
        breakdown = [
          { label: "Area (u²)", value: Number(triArea.toFixed(2)), color: "#0ea5e9" },
          { label: "Perimeter (u)", value: Number(triPerim.toFixed(2)), color: "#f59e0b" },
        ];
      } else {
        metrics = [
          { label: "Volume (3D)", value: `${fmt(cylVol, locale, 2)} u³`, highlight: true },
          { label: "Total Surface Area", value: `${fmt(cylSA, locale, 2)} u²` },
          { label: "Base Area", value: `${fmt(cylBase, locale, 2)} u²` },
          { label: "Perimeter / Circumference", value: `${fmt(circPerim, locale, 2)} u` },
          { label: "Surface-to-Volume Ratio", value: fmt(safeDiv(cylSA, cylVol, 0), locale, 3) },
        ];
        breakdown = [
          { label: "Base Area (u²)", value: Number((2 * cylBase).toFixed(2)), color: "#0ea5e9" },
          { label: "Lateral Area (u²)", value: Number(cylLat.toFixed(2)), color: "#10b981" },
        ];
      }

      const schedule = {
        headers: ["Shape", "Volume / Area", "SA / Perimeter", "Formula"],
        rows: [
          [pick(locale, "أسطوانة (3D)", "Cylinder (3D)"), `${fmt(cylVol, locale, 1)} u³`, `${fmt(cylSA, locale, 1)} u²`, "πr²h"],
          [pick(locale, "كرة (3D)", "Sphere (3D)"), `${fmt(sphVol, locale, 1)} u³`, `${fmt(sphSA, locale, 1)} u²`, "⁴⁄₃πr³"],
          [pick(locale, "مخروط (3D)", "Cone (3D)"), `${fmt(coneVol, locale, 1)} u³`, `${fmt(coneSA, locale, 1)} u²`, "⅓πr²h"],
          [pick(locale, "مكعب (3D)", "Cube (3D)"), `${fmt(cubeVol, locale, 1)} u³`, `${fmt(cubeSA, locale, 1)} u²`, "a³"],
          [pick(locale, "متوازي مستطيلات (3D)", "Prism (3D)"), `${fmt(prismVol, locale, 1)} u³`, `${fmt(prismSA, locale, 1)} u²`, "a·b·c"],
          [pick(locale, "دائرة (2D)", "Circle (2D)"), `${fmt(circArea, locale, 1)} u²`, `${fmt(circPerim, locale, 1)} u`, "πr²"],
          [pick(locale, "مستطيل (2D)", "Rectangle (2D)"), `${fmt(rectArea, locale, 1)} u²`, `${fmt(rectPerim, locale, 1)} u`, "a·b"],
          [pick(locale, "مثلث (2D)", "Triangle (2D)"), `${fmt(triArea, locale, 1)} u²`, `${fmt(triPerim, locale, 1)} u`, "½·a·b"],
        ],
      };

      return { metrics, breakdown, schedule };
    },
  },

  // ─── Construction (2 unique additions) ───────────────────────────────────
  {
    slug: "pool-volume",
    category: "construction",
    name: "Swimming Pool Water Volume & Chemical Prep",
    nameAr: "حاسبة حجم حمام السباحة باللتر والجالون",
    description: "Calculate pool water volume in cubic meters, liters, and US gallons using average depth.",
    descriptionAr: "احسب سعة حمام السباحة بالمتر المكعب واللتر والجالون الأمريكي بناءً على الطول والعرض ومتوسط العمق.",
    formula: "Volume (L) = Length × Width × Avg Depth × 1,000",
    fields: [
      { key: "len", label: "Pool Length (m)", labelAr: "طول المسبح (متر)", defaultValue: 8, min: 1, step: "0.5" },
      { key: "wid", label: "Pool Width (m)", labelAr: "عرض المسبح (متر)", defaultValue: 4, min: 1, step: "0.5" },
      { key: "shallow", label: "Shallow Depth (m)", labelAr: "العمق الضحل (متر)", defaultValue: 1.1, min: 0.3, step: "0.1" },
      { key: "deep", label: "Deep End Depth (m)", labelAr: "أقصى عمق (متر)", defaultValue: 1.9, min: 0.3, step: "0.1" },
    ],
    examples: [
      {
        slug: "8x4-home-pool",
        title: "8×4 m Home Pool Volume",
        titleAr: "مسبح منزلي 8×4 متر",
        summary: "48,000 liters (12,680 US gallons) at 1.5 m avg depth.",
        summaryAr: "سعة 48,000 لتر بمتوسط عمق 1.5 متر.",
        inputs: { len: 8, wid: 4, shallow: 1.1, deep: 1.9 },
      },
    ],
    compute: (v, locale) => {
      const avgD = (Math.max(0.2, num(v.shallow, 1.1)) + Math.max(0.2, num(v.deep, 1.9))) / 2;
      const m3 = Math.max(1, num(v.len, 8)) * Math.max(1, num(v.wid, 4)) * avgD;
      const liters = m3 * 1000;
      const gal = liters * 0.264172;
      return {
        metrics: [
          { label: pick(locale, "حجم الماء باللتر", "Pool Volume (Liters)"), value: `${fmt(liters, locale, 0)} L`, highlight: true },
          { label: pick(locale, "الحجم بالجالون الأمريكي", "Volume (US Gallons)"), value: `${fmt(gal, locale, 0)} gal` },
          { label: pick(locale, "المتر المكعب", "Cubic Meters"), value: `${fmt(m3, locale, 2)} m³` },
        ],
      };
    },
  },
  {
    slug: "paint-coverage",
    category: "construction",
    name: "Wall Paint Liters & Can Estimator",
    nameAr: "حاسبة كمية الطلاء وعبوات الدهان",
    description: "Estimate total wall paint needed across room perimeter, height, window/door deductions, and coat count.",
    descriptionAr: "احسب لترات الطلاء وعدد الجالونات المطلوبة للغرفة مع خصم مساحة النوافذ والأبواب وعدد الأوجه.",
    formula: "Liters = [(Perimeter × Height − Openings) × Coats] ÷ Coverage/L",
    fields: [
      { key: "wallArea", label: "Gross Wall Area (m²)", labelAr: "إجمالي مساحة الجدران (م²)", defaultValue: 68, min: 1 },
      { key: "openings", label: "Doors & Windows Deduction (m²)", labelAr: "خصم الأبواب والنوافذ (م²)", defaultValue: 8, min: 0 },
      { key: "coats", label: "Number of Coats", labelAr: "عدد الأوجه (الطبقات)", defaultValue: 2, min: 1, max: 5 },
      { key: "coverage", label: "Paint Coverage (m²/Liter)", labelAr: "تغطية اللتر (م²/لتر)", defaultValue: 10, min: 2 },
    ],
    examples: [
      {
        slug: "room-2-coats",
        title: "68 m² Room (2 Coats)",
        titleAr: "دهان غرفة 68 م² (وجهين)",
        summary: "60 m² net area × 2 coats = 12 liters.",
        summaryAr: "مساحة صافية 60 م² لوجهين = 12 لتراً.",
        inputs: { wallArea: 68, openings: 8, coats: 2, coverage: 10 },
      },
    ],
    compute: (v, locale) => {
      const netArea = Math.max(1, num(v.wallArea, 68) - Math.max(0, num(v.openings, 8)));
      const coats = Math.max(1, Math.floor(num(v.coats, 2)));
      const liters = (netArea * coats) / Math.max(1, num(v.coverage, 10));
      const cans4L = Math.ceil(liters / 4);
      return {
        metrics: [
          { label: pick(locale, "كمية الطلاء المطلوبة", "Total Paint Required"), value: `${fmt(liters, locale, 1)} L`, highlight: true },
          { label: pick(locale, "عدد الجالونات (4 لتر)", "4L Cans Needed"), value: `${cans4L}` },
          { label: pick(locale, "صافي المساحة المدهونة", "Net Area × Coats"), value: `${fmt(netArea * coats, locale, 1)} m²` },
        ],
      };
    },
  },
  {
    slug: "brick-block-mortar",
    category: "construction",
    name: "Brick, Block & Mortar Estimator",
    nameAr: "حاسبة كمية الطوب والبلوك والمونة",
    description:
      "Calculate total bricks or concrete blocks, mortar volume, 50 kg premix bags, waste allowance, and estimated wall material cost after subtracting doors and windows.",
    descriptionAr:
      "احسب عدد الطوب أو البلوك المطلوب للجدار وحجم المونة وعدد أكياس الخلطة الجاهزة (50 كجم) ونسبة الهالك والتكلفة التقديرية بعد خصم الأبواب والنوافذ.",
    formula: "Total Units = ⌈[Net Area ÷ ((L + j) × (H + j))] × (1 + Waste%)⌉",
    fields: [
      { key: "wallLengthM", label: "Wall Length (m)", labelAr: "طول الجدار (م)", defaultValue: 10, min: 0.5, step: "0.1" },
      { key: "wallHeightM", label: "Wall Height (m)", labelAr: "ارتفاع الجدار (م)", defaultValue: 2.5, min: 0.5, step: "0.1" },
      { key: "openingsM2", label: "Doors & Windows Area (m²)", labelAr: "مساحة الأبواب والنوافذ (م²)", defaultValue: 2, min: 0, step: "0.1" },
      {
        key: "unitType",
        label: "Masonry Unit Type",
        labelAr: "نوع الطوب / البلوك",
        type: "select",
        defaultValue: "brick",
        options: [
          { value: "brick", label: "Standard Brick (215×65×102.5 mm)", labelAr: "طوب قياسي (215×65×102.5 مم)" },
          { value: "block14", label: "Concrete Block (390×190×140 mm)", labelAr: "بلوك خرساني 14 سم (390×190×140 مم)" },
          { value: "block20", label: "Hollow Block (400×200×200 mm)", labelAr: "بلوك مفرغ 20 سم (400×200×200 مم)" },
        ],
      },
      { key: "jointMm", label: "Mortar Joint Thickness (mm)", labelAr: "سُمك فاصل المونة (مم)", defaultValue: 10, min: 5, max: 25, step: "1" },
      { key: "wastePct", label: "Waste & Breakage (%)", labelAr: "نسبة الهالك والكسر (%)", defaultValue: 5, min: 0, max: 30, step: "1" },
      { key: "costPerUnit", label: "Cost per Unit ($)", labelAr: "سعر الوحدة ($)", defaultValue: 0.45, min: 0, step: "0.05" },
    ],
    examples: [
      {
        slug: "10x25m-brick-wall",
        title: "10×2.5 m Wall · Standard Brick",
        titleAr: "جدار 10×2.5 م · طوب قياسي",
        summary: "23 m² net area yields 1,432 bricks (incl. 5% waste), 0.72 m³ mortar (26 bags of 50 kg), est. $813.40.",
        summaryAr: "صافي المساحة 23 م² يحتاج 1,432 طوبة (شاملة 5% هالك) و0.72 م³ مونة (26 كيس 50 كجم) بتكلفة تقديرية $813.40.",
        inputs: { wallLengthM: 10, wallHeightM: 2.5, openingsM2: 2, unitType: "brick", jointMm: 10, wastePct: 5, costPerUnit: 0.45 },
      },
    ],
    compute: (v, locale) => {
      const UNITS = {
        brick: { lenMm: 215, hMm: 65, mortarM3PerM2: 0.03, label: pick(locale, "طوب قياسي (215×65)", "Standard Brick (215×65)"), defaultCost: 0.45 },
        block14: { lenMm: 390, hMm: 190, mortarM3PerM2: 0.016, label: pick(locale, "بلوك 14 سم (390×190)", "14 cm Block (390×190)"), defaultCost: 1.25 },
        block20: { lenMm: 400, hMm: 200, mortarM3PerM2: 0.019, label: pick(locale, "بلوك 20 سم (400×200)", "20 cm Block (400×200)"), defaultCost: 1.65 },
      } as const;

      const bagYieldM3 = 0.028;
      const mortarBagPrice = 6.5;
      const unitKey = (v.unitType === "block14" || v.unitType === "block20" ? v.unitType : "brick") as keyof typeof UNITS;
      const u = UNITS[unitKey];

      const wallL = Math.max(0.5, num(v.wallLengthM, 10));
      const wallH = Math.max(0.5, num(v.wallHeightM, 2.5));
      const openings = Math.max(0, num(v.openingsM2, 2));
      const jointMm = Math.min(25, Math.max(5, num(v.jointMm, 10)));
      const wastePct = Math.min(30, Math.max(0, num(v.wastePct, 5)));
      const costPerUnit = Math.max(0, num(v.costPerUnit, u.defaultCost));

      const netArea = Math.max(0, wallL * wallH - openings);
      const calcFor = (spec: (typeof UNITS)[keyof typeof UNITS]) => {
        const effFace = ((spec.lenMm + jointMm) / 1000) * ((spec.hMm + jointMm) / 1000);
        const baseUnits = Math.ceil(safeDiv(netArea, effFace, 0));
        const totalUnits = Math.ceil(baseUnits * (1 + wastePct / 100));
        const mortarM3 = netArea * spec.mortarM3PerM2 * (jointMm / 10) * (1 + wastePct / 100);
        const mortarBags = Math.ceil(mortarM3 / bagYieldM3);
        return { baseUnits, totalUnits, mortarM3, mortarBags };
      };

      const selected = calcFor(u);
      const unitsCost = selected.totalUnits * costPerUnit;
      const mortarCost = selected.mortarBags * mortarBagPrice;
      const totalCost = unitsCost + mortarCost;

      const rows = (Object.keys(UNITS) as Array<keyof typeof UNITS>).map((k) => {
        const spec = UNITS[k];
        const res = calcFor(spec);
        return [spec.label, fmt(res.totalUnits, locale, 0), fmt(res.mortarM3, locale, 2), fmt(res.mortarBags, locale, 0)];
      });

      return {
        metrics: [
          { label: "Total Units Needed", value: fmt(selected.totalUnits, locale, 0), highlight: true },
          { label: "Mortar Volume", value: `${fmt(selected.mortarM3, locale, 2)} m³` },
          { label: "Premix Mortar Bags (50 kg)", value: fmt(selected.mortarBags, locale, 0) },
          { label: "Net Wall Area", value: `${fmt(netArea, locale, 1)} m²` },
          { label: "Estimated Material Cost", value: cur(totalCost, locale) },
        ],
        breakdown: [
          { label: "Bricks / Blocks Cost", value: Number(unitsCost.toFixed(2)), color: "#f97316" },
          { label: "Mortar Bags Cost", value: Number(mortarCost.toFixed(2)), color: "#64748b" },
        ],
        schedule: {
          headers: ["Masonry Type", "Units (incl. waste)", "Mortar (m³)", "50 kg Bags"],
          rows,
        },
      };
    },
  },

  // ─── Date & Time (3 unique additions) ────────────────────────────────────
  {
    slug: "business-days",
    category: "datetime",
    name: "Working & Business Days Counter",
    nameAr: "حاسبة أيام العمل واستبعاد العطلات",
    description: "Count working weekdays between two dates while excluding weekends and custom public holidays.",
    descriptionAr: "احسب عدد أيام العمل الفعلية بين تاريخين مع استبعاد عطلة نهاية الأسبوع والإجازات الرسمية.",
    formula: "Business Days = Weekdays in Range − Public Holidays",
    fields: [
      { key: "startDate", label: "Start Date (YYYY-MM-DD)", labelAr: "تاريخ البداية", type: "text", defaultValue: "2026-09-01" },
      { key: "endDate", label: "End Date (YYYY-MM-DD)", labelAr: "تاريخ النهاية", type: "text", defaultValue: "2026-09-30" },
      { key: "holidays", label: "Public Holidays in Range", labelAr: "عدد العطلات الرسمية", defaultValue: 1, min: 0 },
    ],
    examples: [
      {
        slug: "sept-working-days",
        title: "September Working Days",
        titleAr: "أيام العمل في شهر سبتمبر",
        summary: "Excludes Saturdays/Sundays plus 1 public holiday.",
        summaryAr: "يستبعد عطلة نهاية الأسبوع وعطلة رسمية واحدة.",
        inputs: { startDate: "2026-09-01", endDate: "2026-09-30", holidays: 1 },
      },
    ],
    compute: (v, locale) => {
      const s = Date.parse(String(v.startDate || "2026-09-01"));
      const e = Date.parse(String(v.endDate || "2026-09-30"));
      let work = 0;
      let total = 0;
      if (Number.isFinite(s) && Number.isFinite(e) && e >= s) {
        const curD = new Date(s);
        const endD = new Date(e);
        while (curD <= endD && total < 4000) {
          total++;
          const day = curD.getUTCDay();
          if (day !== 0 && day !== 6) work++;
          curD.setUTCDate(curD.getUTCDate() + 1);
        }
      }
      const hol = Math.max(0, Math.floor(num(v.holidays, 1)));
      const netWork = Math.max(0, work - hol);
      return {
        metrics: [
          { label: pick(locale, "صافي أيام العمل", "Net Business Days"), value: `${netWork} ${pick(locale, "يوم", "days")}`, highlight: true },
          { label: pick(locale, "إجمالي الأيام التقويمية", "Total Calendar Days"), value: `${total} d` },
          { label: pick(locale, "ساعات العمل المكافئة (8س/يوم)", "Work Hours (8h/day)"), value: `${netWork * 8} h` },
        ],
      };
    },
  },
  {
    slug: "age-date-diff",
    category: "datetime",
    name: "Exact Age & Date Difference",
    nameAr: "حاسبة العمر الدقيق والفرق بين تاريخين",
    description: "Calculate exact years, months, days, and total weeks between birth date (or start date) and target date.",
    descriptionAr: "احسب العمر الدقيق أو المدة الزمنية بالسنوات والأشهر والأيام والأسابيع بين أي تاريخين.",
    formula: "Δ = Target Date − Start Date (Years / Months / Days)",
    fields: [
      { key: "fromDate", label: "Birth / Start Date (YYYY-MM-DD)", labelAr: "تاريخ الميلاد أو البداية", type: "text", defaultValue: "1996-05-14" },
      { key: "toDate", label: "Target / Today Date (YYYY-MM-DD)", labelAr: "التاريخ المستهدف أو اليوم", type: "text", defaultValue: "2026-12-18" },
    ],
    examples: [
      {
        slug: "exact-age-30",
        title: "Exact Age Calculation",
        titleAr: "حساب العمر الدقيق باليوم",
        summary: "Breaks down years, months, days, and total weeks.",
        summaryAr: "يفصل المدة إلى سنوات وأشهر وأيام وأسابيع.",
        inputs: { fromDate: "1996-05-14", toDate: "2026-12-18" },
      },
    ],
    compute: (v, locale) => {
      const a = new Date(String(v.fromDate || "1996-05-14"));
      const b = new Date(String(v.toDate || "2026-12-18"));
      if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime()) || b < a) {
        return { metrics: [{ label: pick(locale, "المدة", "Difference"), value: "—" }] };
      }
      let years = b.getUTCFullYear() - a.getUTCFullYear();
      let months = b.getUTCMonth() - a.getUTCMonth();
      let days = b.getUTCDate() - a.getUTCDate();
      if (days < 0) {
        months -= 1;
        days += new Date(Date.UTC(b.getUTCFullYear(), b.getUTCMonth(), 0)).getUTCDate();
      }
      if (months < 0) {
        years -= 1;
        months += 12;
      }
      const totalDays = Math.round((b.getTime() - a.getTime()) / 86400000);
      return {
        metrics: [
          { label: pick(locale, "العمر / المدة التفصيلية", "Exact Age / Span"), value: `${years}y · ${months}m · ${days}d`, highlight: true },
          { label: pick(locale, "إجمالي الأيام", "Total Days"), value: fmt(totalDays, locale, 0) },
          { label: pick(locale, "إجمالي الأسابيع", "Total Weeks"), value: fmt(totalDays / 7, locale, 1) },
        ],
      };
    },
  },
  {
    slug: "timezone-converter",
    category: "datetime",
    name: "World Time Zone Meeting Converter",
    nameAr: "محوّل التوقيت العالمي والاجتماعات",
    description: "Convert meeting hour instantly between two UTC/GMT zones with day rollover detection.",
    descriptionAr: "حوّل ساعة الاجتماع بدقة بين أي منطقتين زمنيتين عالميتين مع تنبيه تغير اليوم.",
    formula: "Target Hour = Source Hour + (Target UTC − Source UTC)",
    fields: [
      { key: "srcHour", label: "Source Hour (0–23.5)", labelAr: "الساعة في بلدك (0–23.5)", defaultValue: 15.0, min: 0, max: 23.9, step: "0.5" },
      { key: "srcUtc", label: "Your UTC Offset", labelAr: "فرق توقيت بلدك (UTC)", defaultValue: 3, min: -12, max: 14, step: "0.5" },
      { key: "tgtUtc", label: "Target City UTC Offset", labelAr: "فرق توقيت المدينة المستهدفة", defaultValue: -5, min: -12, max: 14, step: "0.5" },
    ],
    examples: [
      {
        slug: "riyadh-to-ny-3pm",
        title: "15:00 Riyadh (UTC+3) → New York (UTC-5)",
        titleAr: "3 عصراً في الرياض إلى نيويورك",
        summary: "8-hour difference equals 07:00 AM New York time.",
        summaryAr: "فارق 8 ساعات يعادل 07:00 صباحاً بتوقيت نيويورك.",
        inputs: { srcHour: 15.0, srcUtc: 3, tgtUtc: -5 },
      },
    ],
    compute: (v, locale) => {
      const sh = num(v.srcHour, 15);
      const diff = num(v.tgtUtc, -5) - num(v.srcUtc, 3);
      let raw = sh + diff;
      let dayNote = pick(locale, "نفس اليوم", "Same day");
      if (raw < 0) { raw += 24; dayNote = pick(locale, "اليوم السابق", "Previous day"); }
      if (raw >= 24) { raw -= 24; dayNote = pick(locale, "اليوم التالي", "Next day"); }
      const hh = String(Math.floor(raw)).padStart(2, "0");
      const mm = String(Math.round((raw - Math.floor(raw)) * 60)).padStart(2, "0");
      return {
        metrics: [
          { label: pick(locale, "الوقت في المدينة المستهدفة", "Converted Local Time"), value: `${hh}:${mm} (${dayNote})`, highlight: true },
          { label: pick(locale, "فارق الساعات", "Time Difference"), value: `${diff >= 0 ? "+" : ""}${fmt(diff, locale, 1)} h` },
        ],
      };
    },
  },

  // ─── Trending (4 unique additions) ───────────────────────────────────────
  {
    slug: "price-per-unit",
    category: "trending",
    name: "Best-Value Price Per Unit Comparator",
    nameAr: "مقارنة سعر الوحدة لاختيار العرض الأوفر",
    description: "Compare three package sizes (grams/ml/count) to reveal the true cheapest unit price.",
    descriptionAr: "قارن 3 عبوات بأحجام وأسعار مختلفة لاكتشاف العرض الأقل تكلفة فعلياً للوحدة.",
    formula: "Unit Price = Pack Price ÷ Quantity",
    fields: [
      { key: "priceA", label: "Option A Price", labelAr: "سعر العبوة A", defaultValue: 12.5, min: 0.01 },
      { key: "qtyA", label: "Option A Size (g / ml / pcs)", labelAr: "حجم العبوة A", defaultValue: 500, min: 0.1 },
      { key: "priceB", label: "Option B Price", labelAr: "سعر العبوة B", defaultValue: 18.0, min: 0.01 },
      { key: "qtyB", label: "Option B Size (g / ml / pcs)", labelAr: "حجم العبوة B", defaultValue: 850, min: 0.1 },
      { key: "priceC", label: "Option C Price", labelAr: "سعر العبوة C", defaultValue: 26.5, min: 0.01 },
      { key: "qtyC", label: "Option C Size (g / ml / pcs)", labelAr: "حجم العبوة C", defaultValue: 1200, min: 0.1 },
    ],
    examples: [
      {
        slug: "compare-3-packs",
        title: "500g vs 850g vs 1,200g Value",
        titleAr: "مقارنة 3 أحجام لمعرفة الأوفر",
        summary: "Option B has lowest cost per 100 units.",
        summaryAr: "العبوة B هي الأوفر لكل 100 وحدة.",
        inputs: { priceA: 12.5, qtyA: 500, priceB: 18.0, qtyB: 850, priceC: 26.5, qtyC: 1200 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const a100 = (num(v.priceA, 12.5) / Math.max(0.1, num(v.qtyA, 500))) * 100;
      const b100 = (num(v.priceB, 18.0) / Math.max(0.1, num(v.qtyB, 850))) * 100;
      const c100 = (num(v.priceC, 26.5) / Math.max(0.1, num(v.qtyC, 1200))) * 100;
      const min = Math.min(a100, b100, c100);
      const best = min === a100 ? "A" : min === b100 ? "B" : "C";
      return {
        metrics: [
          { label: pick(locale, "العرض الأوفر (لكل 100 وحدة)", "Best Value (per 100 units)"), value: `${pick(locale, "العبوة", "Option")} ${best} (${cur(min, locale, pref)})`, highlight: true },
          { label: pick(locale, "تكلفة 100 وحدة (A / B / C)", "A / B / C per 100"), value: `${cur(a100, locale, pref)} · ${cur(b100, locale, pref)} · ${cur(c100, locale, pref)}` },
        ],
      };
    },
  },
  {
    slug: "pet-age",
    category: "trending",
    name: "Dog & Cat Age in Human Years",
    nameAr: "حاسبة عمر الحيوانات الأليفة",
    description: "Convert cat or dog calendar years to human-equivalent years adjusted for dog breed size.",
    descriptionAr: "حوّل عمر القطط أو الكلاب إلى ما يعادله بالسنوات البشرية حسب حجم السلالة.",
    formula: "Year 1 ≈ 15y  |  Year 2 ≈ +9y  |  Year 3+ ≈ +4–6y",
    fields: [
      {
        key: "species",
        label: "Pet Type & Size",
        labelAr: "النوع والحجم",
        type: "select",
        defaultValue: "dog_med",
        options: [
          { value: "cat", label: "Cat", labelAr: "قط" },
          { value: "dog_small", label: "Small Dog (<10 kg)", labelAr: "كلب صغير (<10 كجم)" },
          { value: "dog_med", label: "Medium Dog (10–25 kg)", labelAr: "كلب متوسط (10–25 كجم)" },
          { value: "dog_large", label: "Large Dog (>25 kg)", labelAr: "كلب كبير (>25 كجم)" },
        ],
      },
      { key: "years", label: "Pet Age (Years)", labelAr: "العمر الفعلي (سنوات)", defaultValue: 5, min: 0.5, max: 25, step: "0.5" },
    ],
    examples: [
      {
        slug: "5yr-medium-dog",
        title: "5-Year Medium Dog Age",
        titleAr: "كلب متوسط بعمر 5 سنوات",
        summary: "Equals roughly 36 human years.",
        summaryAr: "يعادل قرابة 36 سنة بشرية.",
        inputs: { species: "dog_med", years: 5 },
      },
    ],
    compute: (v, locale) => {
      const sp = String(v.species || "dog_med");
      const y = Math.max(0.1, num(v.years, 5));
      const stepAfter2 = sp === "dog_large" ? 5.5 : sp === "dog_med" ? 4.5 : 4;
      const human = y <= 1 ? y * 15 : y <= 2 ? 15 + (y - 1) * 9 : 24 + (y - 2) * stepAfter2;
      return {
        metrics: [
          { label: pick(locale, "العمر المكافئ للبشر", "Human-Equivalent Age"), value: `${fmt(human, locale, 1)} ${pick(locale, "سنة", "yrs")}`, highlight: true },
        ],
      };
    },
  },
  {
    slug: "golf-handicap",
    category: "trending",
    name: "Golf Score Differential & Handicap",
    nameAr: "حاسبة هانديكاب الجولف (WHS)",
    description: "Compute World Handicap System score differential from Adjusted Gross Score, Course Rating, and Slope.",
    descriptionAr: "احسب فرق النتيجة (Score Differential) ومؤشر الهانديكاب من تقييم الملعب وانحداره.",
    formula: "Differential = (113 ÷ Slope Rating) × (Adjusted Score − Course Rating)",
    fields: [
      { key: "score", label: "Adjusted Gross Score", labelAr: "مجموع الضربات المعدّل", defaultValue: 86, min: 50, max: 160 },
      { key: "courseRating", label: "Course Rating", labelAr: "تصنيف الملعب (Course Rating)", defaultValue: 71.4, min: 55, step: "0.1" },
      { key: "slope", label: "Slope Rating (55–155)", labelAr: "معامل الانحدار (Slope)", defaultValue: 126, min: 55, max: 155 },
    ],
    examples: [
      {
        slug: "86-score-126-slope",
        title: "86 Round on Slope 126",
        titleAr: "جولة 86 على ملعب بمعامل انحدار 126",
        summary: "Produces 13.1 score differential.",
        summaryAr: "تنتج فرق نتيجة قدره 13.1.",
        inputs: { score: 86, courseRating: 71.4, slope: 126 },
      },
    ],
    compute: (v, locale) => {
      const s = num(v.score, 86);
      const cr = num(v.courseRating, 71.4);
      const sl = Math.max(55, num(v.slope, 126));
      const diff = (113 / sl) * (s - cr);
      return {
        metrics: [
          { label: pick(locale, "فرق النتيجة (Differential)", "Score Differential"), value: fmt(diff, locale, 1), highlight: true },
          { label: pick(locale, "الضربات فوق التصنيف", "Strokes Above Rating"), value: fmt(s - cr, locale, 1) },
        ],
      };
    },
  },
  {
    slug: "vehicle-depreciation",
    category: "trending",
    name: "Car Depreciation & Resale Value",
    nameAr: "حاسبة انخفاض قيمة السيارة وإعادة البيع",
    description: "Project future vehicle resale value and annual depreciation loss over 1 to 10 ownership years.",
    descriptionAr: "قدّر القيمة السوقية المتبقية للسيارة ومقدار الهبوط السنوي خلال سنوات الاستخدام.",
    formula: "Future Value = Purchase Price × (1 − Annual Rate)^Years",
    fields: [
      { key: "price", label: "Vehicle Purchase Price", labelAr: "سعر شراء السيارة", defaultValue: 36000, min: 100 },
      { key: "depPct", label: "Annual Depreciation (%)", labelAr: "نسبة الانخفاض السنوي (%)", defaultValue: 15, min: 1, max: 50 },
      { key: "years", label: "Ownership Years", labelAr: "سنوات الاستخدام", defaultValue: 5, min: 1, max: 15 },
    ],
    examples: [
      {
        slug: "5yr-car-resale",
        title: "5-Year Vehicle Value Projection",
        titleAr: "تقدير قيمة السيارة بعد 5 سنوات",
        summary: "36,000 car at 15% annual depreciation retains ~15,973.",
        summaryAr: "سيارة بـ 36,000 تهبط 15% سنوياً لتبقى بقيمة 15,973.",
        inputs: { price: 36000, depPct: 15, years: 5 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const p = Math.max(100, num(v.price, 36000));
      const r = Math.min(0.6, Math.max(0.01, num(v.depPct, 15) / 100));
      const y = Math.max(1, Math.floor(num(v.years, 5)));
      const end = p * Math.pow(1 - r, y);
      const lost = p - end;
      return {
        metrics: [
          { label: pick(locale, "القيمة المتبقية المتوقعة", "Estimated Resale Value"), value: cur(end, locale, pref), highlight: true },
          { label: pick(locale, "إجمالي الانخفاض في القيمة", "Total Value Lost"), value: cur(lost, locale, pref) },
          { label: pick(locale, "متوسط الفقد الشهري", "Monthly Depreciation"), value: cur(lost / (y * 12), locale, pref) },
        ],
      };
    },
  },
];
