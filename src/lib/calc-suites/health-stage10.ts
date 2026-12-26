import { type CalculatorDefinition, fmt, num, pick } from "@/lib/calc-suites/types";

export const HEALTH_STAGE10_CALCULATORS: CalculatorDefinition[] = [
  /* ------------------------------------------------------------------------ */
  /* 1. A1C & Blood Sugar Converter (HbA1c ↔ eAG, mg/dL ↔ mmol/L)             */
  /* ------------------------------------------------------------------------ */
  {
    slug: "a1c-blood-sugar-converter",
    category: "health",
    name: "A1C & Blood Sugar Converter (mg/dL ↔ mmol/L)",
    nameAr: "محول السكر التراكمي وسكر الدم (A1C ↔ الجلوكوز)",
    description:
      "Convert seamlessly between HbA1c (%), IFCC (mmol/mol), and estimated average glucose (eAG) in both mg/dL and mmol/L using the ADA ADAG clinical formula with color-coded glycemic zones.",
    descriptionAr:
      "حوّل بدقة بين السكر التراكمي (HbA1c %) ووحدة IFCC (mmol/mol) ومتوسط الجلوكوز التقديري (eAG) بوحدتي mg/dL و mmol/L وفق معادلة ADAG المعتمدة من الجمعية الأمريكية للسكري (ADA).",
    formula: "eAG (mg/dL) = 28.7 × A1C − 46.7 | mmol/L = mg/dL ÷ 18.0182 | IFCC = 10.929 × (A1C − 2.15)",
    fields: [
      {
        key: "convMode",
        label: "Conversion Direction",
        labelAr: "اتجاه التحويل",
        type: "select",
        defaultValue: "a1c_to_bg",
        options: [
          { value: "a1c_to_bg", label: "HbA1c (%) → Glucose (mg/dL & mmol/L)", labelAr: "السكر التراكمي (%) ← جلوكوز الدم" },
          { value: "mgdl_to_a1c", label: "Glucose (mg/dL) → HbA1c & mmol/L", labelAr: "جلوكوز (mg/dL) ← التراكمي و mmol/L" },
          { value: "mmol_to_a1c", label: "Glucose (mmol/L) → HbA1c & mg/dL", labelAr: "جلوكوز (mmol/L) ← التراكمي و mg/dL" },
        ],
      },
      { key: "inputVal", label: "Lab Value", labelAr: "القيمة المخبرية المدخلة", defaultValue: 5.7, min: 1, max: 600, step: "0.1" },
    ],
    examples: [
      {
        slug: "normal-a1c-5-2",
        title: "Normal A1C (5.2%)",
        titleAr: "تراكمي طبيعي (5.2%)",
        summary: "5.2% HbA1c corresponds to eAG ~103 mg/dL (5.7 mmol/L) and 33 mmol/mol IFCC.",
        summaryAr: "نسبة 5.2% تعادل متوسط جلوكوز 103 mg/dL (5.7 mmol/L) ضمن النطاق الطبيعي.",
        inputs: { convMode: "a1c_to_bg", inputVal: 5.2 },
      },
      {
        slug: "prediabetes-a1c-6-0",
        title: "Prediabetes A1C (6.0%)",
        titleAr: "ما قبل السكري (6.0%)",
        summary: "6.0% HbA1c maps to eAG ~126 mg/dL (7.0 mmol/L) — lifestyle intervention range.",
        summaryAr: "نسبة 6.0% تعادل 126 mg/dL (7.0 mmol/L) ضمن مرحلة ما قبل السكري.",
        inputs: { convMode: "a1c_to_bg", inputVal: 6.0 },
      },
    ],
    compute: (v, locale) => {
      const mode = String(v.convMode || "a1c_to_bg");
      const raw = Math.max(0.1, num(v.inputVal, 5.7));

      let a1cPct: number;
      let eagMgdl: number;
      let eagMmol: number;

      if (mode === "mgdl_to_a1c") {
        eagMgdl = raw;
        eagMmol = raw / 18.0182;
        a1cPct = (eagMgdl + 46.7) / 28.7;
      } else if (mode === "mmol_to_a1c") {
        eagMmol = raw;
        eagMgdl = raw * 18.0182;
        a1cPct = (eagMgdl + 46.7) / 28.7;
      } else {
        a1cPct = raw;
        eagMgdl = Math.max(0, 28.7 * a1cPct - 46.7);
        eagMmol = eagMgdl / 18.0182;
      }

      const clampedA1c = Math.max(3.5, Math.min(18, a1cPct));
      const ifcc = Math.max(0, 10.929 * (a1cPct - 2.15));

      let statusLabel: string;
      let statusTone: "info" | "safe" | "warn" | "danger";
      if (a1cPct < 4.5) {
        statusLabel = pick(locale, "⚠️ منخفض جداً — راجع الطبيب (خطر هبوط سكر)", "Low (<4.5%) — Rule Out Hypoglycemia");
        statusTone = "warn";
      } else if (a1cPct < 5.7) {
        statusLabel = pick(locale, "طبيعي (<5.7%) ✓", "Normal Range (<5.7%) ✓");
        statusTone = "safe";
      } else if (a1cPct < 6.5) {
        statusLabel = pick(locale, "ما قبل السكري (5.7–6.4%) — تدخل وقائي", "Prediabetes (5.7–6.4%) — Action Needed");
        statusTone = "warn";
      } else if (a1cPct <= 8.0) {
        statusLabel = pick(locale, "نطاق السكري (≥6.5%) — متابعة طبية", "Diabetes Range (≥6.5%) — Medical Care");
        statusTone = "danger";
      } else {
        statusLabel = pick(locale, "⛔ مرتفع جداً (>8%) — استشر الطبيب فوراً", "⛔ Elevated (>8.0%) — Urgent MD Review");
        statusTone = "danger";
      }

      const refA1cSteps = [4.5, 5.0, 5.5, 5.7, 6.0, 6.5, 7.0, 8.0, 9.0, 10.0];

      return {
        metrics: [
          { label: "HbA1c (DCCT)", value: `${fmt(a1cPct, locale, 2)}%`, highlight: true },
          { label: "Estimated Avg Glucose (mg/dL)", value: `${fmt(eagMgdl, locale, 0)} mg/dL`, highlight: mode === "a1c_to_bg" },
          { label: "Estimated Avg Glucose (mmol/L)", value: `${fmt(eagMmol, locale, 2)} mmol/L` },
          { label: "IFCC HbA1c", value: `${fmt(ifcc, locale, 0)} mmol/mol` },
          { label: "ADA Glycemic Status", value: statusLabel },
        ],
        gauge: {
          value: Number(Math.min(12, Math.max(4, clampedA1c)).toFixed(2)),
          min: 4,
          max: 12,
          unit: "% A1C",
          statusLabel,
          statusTone,
          zones: [
            { label: pick(locale, "طبيعي", "<5.7%"), end: 5.7, tone: "safe" },
            { label: pick(locale, "ما قبل السكري", "5.7–6.4%"), end: 6.5, tone: "warn" },
            { label: pick(locale, "السكري", "≥6.5%"), end: 12, tone: "danger" },
          ],
        },
        timeline: {
          title: pick(locale, "منحنى تحويل A1C إلى متوسط الجلوكوز (mg/dL)", "A1C to Average Glucose Curve (mg/dL)"),
          unit: "mg/dL",
          thresholdValue: 140,
          thresholdLabel: pick(locale, "عتبة السكري (~6.5%)", "Diabetes Threshold (~6.5%)"),
          points: refA1cSteps.map((a) => ({
            label: `${a}%`,
            value: Math.round(28.7 * a - 46.7),
            tone: a < 5.7 ? "safe" : a < 6.5 ? "warn" : "danger",
          })),
        },
        schedule: {
          headers: ["HbA1c (%)", "eAG (mg/dL)", "eAG (mmol/L)", "IFCC (mmol/mol)"],
          rows: refA1cSteps.map((a) => {
            const mg = 28.7 * a - 46.7;
            return [
              `${fmt(a, locale, 1)}%`,
              `${fmt(mg, locale, 0)}`,
              `${fmt(mg / 18.0182, locale, 1)}`,
              `${fmt(10.929 * (a - 2.15), locale, 0)}`,
            ];
          }),
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 2. Type 2 Diabetes Risk & Estimated Basal Insulin                        */
  /* ------------------------------------------------------------------------ */
  {
    slug: "diabetes-risk-basal-insulin",
    category: "health",
    name: "Diabetes Risk & Basal Insulin Estimator",
    nameAr: "حاسبة خطر السكري وتقدير الإنسولين القاعدي",
    description:
      "Assess Type 2 diabetes screening risk using ADA-inspired clinical factors and view an educational weight-based basal insulin starting reference range (0.1–0.2 U/kg/day) with strict safety warnings.",
    descriptionAr:
      "قيّم خطر الإصابة بالسكري من النوع الثاني وفق عوامل الخطر السريرية (العمر، الوزن، الخصر، التاريخ العائلي، النشاط وضغط الدم)، مع عرض تقدير تثقيفي للجرعة القاعدية الأولية حسب الوزن وتنبيه طبي مشدد.",
    formula: "Risk Score = Age + BMI + Waist + Family + BP + Activity | Ref. Basal = Weight (kg) × 0.1–0.2 U/kg/day",
    fields: [
      { key: "ageYears", label: "Age (Years)", labelAr: "العمر (سنوات)", defaultValue: 45, min: 18, max: 100, step: "1" },
      { key: "weightKg", label: "Weight (kg)", labelAr: "الوزن (كجم)", defaultValue: 82, min: 35, max: 250, step: "0.5" },
      { key: "heightCm", label: "Height (cm)", labelAr: "الطول (سم)", defaultValue: 172, min: 120, max: 230, step: "0.5" },
      {
        key: "bioSex",
        label: "Biological Sex",
        labelAr: "الجنس البيولوجي",
        type: "select",
        defaultValue: "male",
        options: [
          { value: "male", label: "Male", labelAr: "ذكر" },
          { value: "female", label: "Female", labelAr: "أنثى" },
        ],
      },
      { key: "waistCm", label: "Waist Circumference (cm)", labelAr: "محيط الخصر (سم)", defaultValue: 96, min: 50, max: 200, step: "0.5" },
      {
        key: "familyHistory",
        label: "Family History of Diabetes",
        labelAr: "تاريخ عائلي للإصابة بالسكري",
        type: "select",
        defaultValue: "none",
        options: [
          { value: "none", label: "None", labelAr: "لا يوجد" },
          { value: "extended", label: "Extended relative (grandparent/uncle/aunt)", labelAr: "قريب من الدرجة الثانية (جد/عم/خال)" },
          { value: "immediate", label: "Immediate family (parent/sibling)", labelAr: "قريب من الدرجة الأولى (أب/أم/أخ/أخت)" },
        ],
      },
      {
        key: "highBp",
        label: "History of High Blood Pressure",
        labelAr: "إصابة سابقة بارتفاع ضغط الدم",
        type: "select",
        defaultValue: "no",
        options: [
          { value: "no", label: "No", labelAr: "لا" },
          { value: "yes", label: "Yes", labelAr: "نعم" },
        ],
      },
      {
        key: "physicalActivity",
        label: "Daily Physical Activity (30+ min)",
        labelAr: "نشاط بدني يومي (30 دقيقة أو أكثر)",
        type: "select",
        defaultValue: "yes",
        options: [
          { value: "yes", label: "Yes (Active)", labelAr: "نعم (نشيط)" },
          { value: "no", label: "No (Sedentary)", labelAr: "لا (قليل الحركة)" },
        ],
      },
    ],
    examples: [
      {
        slug: "moderate-risk-adult",
        title: "45yo Adult · 82 kg · Waist 96 cm",
        titleAr: "بالغ 45 سنة · 82 كجم · خصر 96 سم",
        summary: "Moderate screening risk with educational basal insulin reference range ~8–16 U/day.",
        summaryAr: "مخاطر متوسطة مع نطاق تثقيفي للجرعة القاعدية الأولية (8–16 وحدة/يوم).",
        inputs: {
          ageYears: 45,
          weightKg: 82,
          heightCm: 172,
          bioSex: "male",
          waistCm: 96,
          familyHistory: "extended",
          highBp: "no",
          physicalActivity: "no",
        },
      },
    ],
    compute: (v, locale) => {
      const age = Math.max(18, Math.min(100, num(v.ageYears, 45)));
      const weight = Math.max(35, Math.min(250, num(v.weightKg, 82)));
      const heightM = Math.max(1.2, Math.min(2.3, num(v.heightCm, 172) / 100));
      const isFemale = String(v.bioSex || "male") === "female";
      const waist = Math.max(50, Math.min(200, num(v.waistCm, 96)));
      const fam = String(v.familyHistory || "none");
      const bp = String(v.highBp || "no") === "yes";
      const active = String(v.physicalActivity || "yes") === "yes";

      const bmi = weight / (heightM * heightM);

      // FINDRISC / ADA-aligned screening point model (0–20 max points)
      const agePts = age < 40 ? 0 : age < 50 ? 2 : age < 60 ? 3 : 4;
      const bmiPts = bmi < 25 ? 0 : bmi < 30 ? 1 : 3;
      const waistPts = isFemale
        ? waist < 80 ? 0 : waist < 88 ? 2 : 4
        : waist < 94 ? 0 : waist < 102 ? 2 : 4;
      const famPts = fam === "immediate" ? 4 : fam === "extended" ? 2 : 0;
      const bpPts = bp ? 2 : 0;
      const actPts = active ? 0 : 2;
      const riskScore = agePts + bmiPts + waistPts + famPts + bpPts + actPts;

      let riskTier: string;
      let riskTone: "safe" | "warn" | "danger";
      let est10yPct: string;
      if (riskScore <= 5) {
        riskTier = pick(locale, "منخفض — استمر بنمط الحياة الصحي ✓", "Low Risk — Maintain Habits ✓");
        riskTone = "safe";
        est10yPct = pick(locale, "~1–4%", "~1–4%");
      } else if (riskScore <= 10) {
        riskTier = pick(locale, "متوسط — يُنصح بفحص A1C السنوي", "Moderate — Annual A1C Check");
        riskTone = "warn";
        est10yPct = pick(locale, "~10–17%", "~10–17%");
      } else if (riskScore <= 14) {
        riskTier = pick(locale, "مرتفع — راجع الطبيب للفحص المبكر", "High — Screen With Physician");
        riskTone = "danger";
        est10yPct = pick(locale, "~25–33%", "~25–33%");
      } else {
        riskTier = pick(locale, "⛔ مرتفع جداً — فحص طبي عاجل", "⛔ Very High — Prompt MD Visit");
        riskTone = "danger";
        est10yPct = pick(locale, "~40–50%", "~40–50%");
      }

      // Educational ADA/endocrine basal insulin starting range (physician-prescribed only)
      const basalLow = weight * 0.1;
      const basalHigh = weight * 0.2;
      const tddLow = weight * 0.4;
      const tddHigh = weight * 0.5;

      return {
        metrics: [
          { label: "Type 2 Diabetes Risk Score", value: `${fmt(riskScore, locale, 0)} / 19 (${est10yPct})`, highlight: true },
          { label: "Risk Classification", value: riskTier },
          { label: "Body Mass Index (BMI)", value: `${fmt(bmi, locale, 1)} kg/m²` },
          { label: "Ref. Basal Insulin (0.1–0.2 U/kg)", value: `${fmt(basalLow, locale, 0)}–${fmt(basalHigh, locale, 0)} U/day` },
          { label: "Ref. Total Daily Insulin (0.4–0.5 U/kg)", value: `${fmt(tddLow, locale, 0)}–${fmt(tddHigh, locale, 0)} U/day` },
        ],
        gauge: {
          value: riskScore,
          min: 0,
          max: 19,
          unit: pick(locale, "نقطة", "pts"),
          statusLabel: riskTier,
          statusTone: riskTone,
          zones: [
            { label: pick(locale, "منخفض", "Low"), end: 6, tone: "safe" },
            { label: pick(locale, "متوسط", "Mod"), end: 11, tone: "warn" },
            { label: pick(locale, "مرتفع", "High"), end: 19, tone: "danger" },
          ],
        },
        breakdown: [
          { label: "Age & BMI Points", value: Math.max(0.5, agePts + bmiPts), color: "#3b82f6" },
          { label: "Waist Risk Points", value: Math.max(0.5, waistPts), color: "#f59e0b" },
          { label: "Family, BP & Activity", value: Math.max(0.5, famPts + bpPts + actPts), color: "#f43f5e" },
        ],
        schedule: {
          headers: ["Insulin Reference Tier", "Formula (U/kg/day)", "Est. Daily Dose (Units)"],
          rows: [
            ["Conservative Basal Start", "0.10 U/kg/day", `${fmt(weight * 0.1, locale, 1)} U`],
            ["Standard Basal Midpoint", "0.15 U/kg/day", `${fmt(weight * 0.15, locale, 1)} U`],
            ["ADA Initial Basal Upper", "0.20 U/kg/day", `${fmt(weight * 0.2, locale, 1)} U`],
            ["Typical Adult Total (TDD)", "0.40–0.50 U/kg/day", `${fmt(tddLow, locale, 0)}–${fmt(tddHigh, locale, 0)} U`],
            ["Medical Safety Note", pick(locale, "بوصفة طبيب فقط", "Rx Physician Only"), pick(locale, "لا تعدّل الجرعة ذاتياً", "Never Self-Titrate")],
          ],
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 3. eGFR Kidney Function Calculator (2021 CKD-EPI Creatinine)             */
  /* ------------------------------------------------------------------------ */
  {
    slug: "egfr-kidney-function",
    category: "health",
    name: "eGFR Kidney Function (CKD-EPI 2021)",
    nameAr: "حاسبة معدل الترشيح الكبيبي للكلى (eGFR)",
    description:
      "Calculate race-free Estimated Glomerular Filtration Rate (eGFR) using the official 2021 CKD-EPI Creatinine equation (mg/dL or µmol/L) with KDIGO CKD stage G1–G5 classification and optional albuminuria (uACR).",
    descriptionAr:
      "احسب معدل الترشيح الكبيبي للكلى (eGFR) بمعادلة CKD-EPI 2021 المعتمدة عالمياً (بوحدة mg/dL أو µmol/L) مع تحديد مرحلة كفاءة الكلى (G1–G5) ومستوى الزلال البولي (uACR) وفق تصنيف KDIGO.",
    formula: "eGFR = 142 × min(Scr/κ, 1)^α × max(Scr/κ, 1)^(−1.200) × 0.9938^Age × (1.012 if female)",
    fields: [
      {
        key: "scrUnit",
        label: "Creatinine Unit",
        labelAr: "وحدة تحليل الكرياتينين",
        type: "select",
        defaultValue: "mgdl",
        options: [
          { value: "mgdl", label: "mg/dL (US / MENA Standard)", labelAr: "mg/dL (المعيار الشائع)" },
          { value: "umol", label: "µmol/L (SI / EU / International)", labelAr: "µmol/L (الوحدة الدولية SI)" },
        ],
      },
      { key: "serumCreatinine", label: "Serum Creatinine (Scr)", labelAr: "كرياتينين الدم (Creatinine)", defaultValue: 0.95, min: 0.2, max: 1500, step: "0.01" },
      { key: "ageYears", label: "Age (Years)", labelAr: "العمر (سنوات)", defaultValue: 42, min: 18, max: 110, step: "1" },
      {
        key: "bioSex",
        label: "Biological Sex",
        labelAr: "الجنس البيولوجي",
        type: "select",
        defaultValue: "male",
        options: [
          { value: "male", label: "Male", labelAr: "ذكر" },
          { value: "female", label: "Female", labelAr: "أنثى" },
        ],
      },
      { key: "uacrMgG", label: "Urine ACR (mg/g · 0 = skip)", labelAr: "نسبة الزلال للكرياتينين uACR (0 = اختياري)", defaultValue: 0, min: 0, max: 5000, step: "1" },
    ],
    examples: [
      {
        slug: "normal-egfr-adult",
        title: "Healthy Adult (Scr 0.95 mg/dL, Age 42)",
        titleAr: "كفاءة طبيعية (كرياتينين 0.95 · عمر 42)",
        summary: "eGFR ~98 mL/min/1.73m² — KDIGO Stage G1 normal kidney filtration.",
        summaryAr: "معدل الترشيح ~98 mL/min/1.73m² — المرحلة G1 الطبيعية.",
        inputs: { scrUnit: "mgdl", serumCreatinine: 0.95, ageYears: 42, bioSex: "male", uacrMgG: 0 },
      },
      {
        slug: "stage-g3b-review",
        title: "Reduced Filtration (Scr 1.8 mg/dL, Age 65)",
        titleAr: "انخفاض متوسط (كرياتينين 1.8 · عمر 65)",
        summary: "eGFR ~39 mL/min/1.73m² — KDIGO Stage G3b; nephrology follow-up recommended.",
        summaryAr: "معدل الترشيح ~39 — المرحلة G3b وتتطلب متابعة طبيب كلى.",
        inputs: { scrUnit: "mgdl", serumCreatinine: 1.8, ageYears: 65, bioSex: "male", uacrMgG: 45 },
      },
    ],
    compute: (v, locale) => {
      const isUmol = String(v.scrUnit || "mgdl") === "umol";
      const scrRaw = Math.max(0.1, num(v.serumCreatinine, 0.95));
      const scrMgdl = isUmol ? scrRaw / 88.42 : scrRaw;
      const safeScr = Math.max(0.1, Math.min(20, scrMgdl));
      const age = Math.max(18, Math.min(110, num(v.ageYears, 42)));
      const isFemale = String(v.bioSex || "male") === "female";
      const uacr = Math.max(0, num(v.uacrMgG, 0));

      // Official 2021 CKD-EPI Creatinine Equation (race-free)
      const kappa = isFemale ? 0.7 : 0.9;
      const alpha = isFemale ? -0.241 : -0.302;
      const ratio = safeScr / kappa;
      const egfr =
        142 *
        Math.pow(Math.min(ratio, 1), alpha) *
        Math.pow(Math.max(ratio, 1), -1.2) *
        Math.pow(0.9938, age) *
        (isFemale ? 1.012 : 1.0);

      let stageCode: string;
      let stageLabel: string;
      let stageTone: "info" | "safe" | "warn" | "danger";
      if (egfr >= 90) {
        stageCode = "G1";
        stageLabel = pick(locale, "G1 — طبيعي أو مرتفع (≥90) ✓", "G1 — Normal or High (≥90) ✓");
        stageTone = "safe";
      } else if (egfr >= 60) {
        stageCode = "G2";
        stageLabel = pick(locale, "G2 — انخفاض طفيف (60–89)", "G2 — Mildly Decreased (60–89)");
        stageTone = "info";
      } else if (egfr >= 45) {
        stageCode = "G3a";
        stageLabel = pick(locale, "G3a — انخفاض خفيف إلى متوسط (45–59)", "G3a — Mild-Moderate Decrease (45–59)");
        stageTone = "warn";
      } else if (egfr >= 30) {
        stageCode = "G3b";
        stageLabel = pick(locale, "G3b — انخفاض متوسط إلى شديد (30–44)", "G3b — Moderate-Severe (30–44)");
        stageTone = "warn";
      } else if (egfr >= 15) {
        stageCode = "G4";
        stageLabel = pick(locale, "G4 — انخفاض شديد (15–29) — راجع طبيب الكلى", "G4 — Severely Decreased (15–29)");
        stageTone = "danger";
      } else {
        stageCode = "G5";
        stageLabel = pick(locale, "⛔ G5 — فشل كلوي (<15) — رعاية متخصصة عاجلة", "⛔ G5 — Kidney Failure (<15) — Urgent Care");
        stageTone = "danger";
      }

      const acrText =
        uacr <= 0
          ? pick(locale, "غير مدخل", "Not entered")
          : uacr < 30
            ? `A1 (${pick(locale, "طبيعي <30", "Normal <30")})`
            : uacr <= 300
              ? `A2 (${pick(locale, "ارتفاع متوسط 30–300", "Moderate 30–300")})`
              : `A3 (${pick(locale, "ارتفاع شديد >300", "Severe >300")})`;

      const kdigoStages = [
        ["G1", "≥ 90", pick(locale, "طبيعي أو مرتفع", "Normal / High")],
        ["G2", "60–89", pick(locale, "انخفاض طفيف", "Mildly Decreased")],
        ["G3a", "45–59", pick(locale, "خفيف إلى متوسط", "Mild to Moderate")],
        ["G3b", "30–44", pick(locale, "متوسط إلى شديد", "Moderate to Severe")],
        ["G4", "15–29", pick(locale, "انخفاض شديد", "Severely Decreased")],
        ["G5", "< 15", pick(locale, "فشل كلوي", "Kidney Failure")],
      ];

      return {
        metrics: [
          { label: "eGFR (CKD-EPI 2021)", value: `${fmt(egfr, locale, 1)} mL/min/1.73m²`, highlight: true },
          { label: "KDIGO CKD Stage", value: stageLabel },
          { label: "Creatinine (Standardized)", value: `${fmt(safeScr, locale, 2)} mg/dL (${fmt(safeScr * 88.42, locale, 0)} µmol/L)` },
          { label: "Albuminuria Category (uACR)", value: acrText },
        ],
        gauge: {
          value: Number(Math.min(120, Math.max(0, egfr)).toFixed(0)),
          min: 0,
          max: 120,
          unit: "mL/min",
          statusLabel: stageLabel,
          statusTone: stageTone,
          zones: [
            { label: "G4–5", end: 30, tone: "danger" },
            { label: "G3", end: 60, tone: "warn" },
            { label: "G2", end: 90, tone: "info" },
            { label: "G1", end: 120, tone: "safe" },
          ],
        },
        schedule: {
          headers: ["KDIGO Stage", "eGFR Range", "Clinical Interpretation"],
          rows: kdigoStages.map(([code, range, desc]) => [
            code === stageCode ? `▶ ${code}` : code,
            range,
            desc,
          ]),
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 4. HOMA-IR & Insulin Resistance Screener                                 */
  /* ------------------------------------------------------------------------ */
  {
    slug: "homa-ir-insulin-resistance",
    category: "health",
    name: "HOMA-IR & Insulin Resistance Calculator",
    nameAr: "حاسبة مقاومة الإنسولين (HOMA-IR و QUICKI)",
    description:
      "Evaluate fasting insulin sensitivity using HOMA-IR, QUICKI, and estimated beta-cell function (HOMA-β) from fasting glucose (mg/dL or mmol/L) and fasting insulin (µU/mL) with color-coded thresholds.",
    descriptionAr:
      "قيّم حساسية ومقاومة الإنسولين عبر مؤشرات HOMA-IR و QUICKI ووظيفة خلايا بيتا (HOMA-β) من تحليل السكر الصائم (mg/dL أو mmol/L) والإنسولين الصائم (µU/mL).",
    formula: "HOMA-IR = (Glucose mg/dL × Insulin µU/mL) ÷ 405 | QUICKI = 1 ÷ (log₁₀(Insulin) + log₁₀(Glucose))",
    fields: [
      {
        key: "gluUnit",
        label: "Fasting Glucose Unit",
        labelAr: "وحدة السكر الصائم",
        type: "select",
        defaultValue: "mgdl",
        options: [
          { value: "mgdl", label: "mg/dL (US / MENA Standard)", labelAr: "mg/dL (المعيار الشائع)" },
          { value: "mmol", label: "mmol/L (EU / UK / Canada)", labelAr: "mmol/L (الأوروبي / الكندي)" },
        ],
      },
      { key: "fastingGlucose", label: "Fasting Glucose", labelAr: "السكر الصائم (8–12 ساعة صيام)", defaultValue: 92, min: 1, max: 500, step: "0.1" },
      { key: "fastingInsulin", label: "Fasting Insulin (µU/mL)", labelAr: "الإنسولين الصائم (µU/mL)", defaultValue: 7.5, min: 0.5, max: 200, step: "0.1" },
    ],
    examples: [
      {
        slug: "optimal-sensitivity",
        title: "Optimal Sensitivity (92 mg/dL / 7.5 µU/mL)",
        titleAr: "حساسية ممتازة (سكر 92 / إنسولين 7.5)",
        summary: "HOMA-IR 1.70, QUICKI 0.35 — normal fasting insulin sensitivity.",
        summaryAr: "مؤشر HOMA-IR = 1.70 وQUICKI = 0.35 ضمن النطاق الطبيعي.",
        inputs: { gluUnit: "mgdl", fastingGlucose: 92, fastingInsulin: 7.5 },
      },
      {
        slug: "elevated-resistance",
        title: "Elevated Resistance (108 mg/dL / 18 µU/mL)",
        titleAr: "مقاومة مرتفعة (سكر 108 / إنسولين 18)",
        summary: "HOMA-IR 4.80 — significant insulin resistance; discuss lifestyle & labs with physician.",
        summaryAr: "مؤشر HOMA-IR = 4.80 يشير إلى مقاومة إنسولين واضحة تستدعي المتابعة الطبية.",
        inputs: { gluUnit: "mgdl", fastingGlucose: 108, fastingInsulin: 18 },
      },
    ],
    compute: (v, locale) => {
      const isMmol = String(v.gluUnit || "mgdl") === "mmol";
      const gluRaw = Math.max(0.5, num(v.fastingGlucose, 92));
      const gluMgdl = isMmol ? gluRaw * 18.0182 : gluRaw;
      const gluMmol = gluMgdl / 18.0182;
      const insulin = Math.max(0.5, num(v.fastingInsulin, 7.5));

      const homaIr = (gluMgdl * insulin) / 405;
      const quicki = 1 / Math.max(0.1, Math.log10(insulin) + Math.log10(Math.max(1, gluMgdl)));
      const homaBeta = gluMmol > 3.5 ? (20 * insulin) / (gluMmol - 3.5) : 0;

      let statusLabel: string;
      let statusTone: "info" | "safe" | "warn" | "danger";
      if (homaIr < 1.0) {
        statusLabel = pick(locale, "حساسية إنسولين مثالية (<1.0) ✓", "Optimal Insulin Sensitivity (<1.0) ✓");
        statusTone = "info";
      } else if (homaIr < 2.0) {
        statusLabel = pick(locale, "طبيعي / صحي (1.0–1.9) ✓", "Normal Range (1.0–1.9) ✓");
        statusTone = "safe";
      } else if (homaIr < 3.0) {
        statusLabel = pick(locale, "مقاومة مبكرة / حدية (2.0–2.9)", "Early / Borderline Resistance (2.0–2.9)");
        statusTone = "warn";
      } else {
        statusLabel = pick(locale, "مقاومة إنسولين واضحة (≥3.0) — راجع الطبيب", "Significant Resistance (≥3.0) — Consult MD");
        statusTone = "danger";
      }

      return {
        metrics: [
          { label: "HOMA-IR Index", value: `${fmt(homaIr, locale, 2)}`, highlight: true },
          { label: "Insulin Sensitivity Status", value: statusLabel },
          { label: "QUICKI Score", value: `${fmt(quicki, locale, 3)}` },
          { label: "HOMA-β (Beta-Cell Estimate)", value: homaBeta > 0 ? `${fmt(homaBeta, locale, 0)}%` : pick(locale, "غير محسوب", "N/A") },
          { label: "Fasting Glucose", value: `${fmt(gluMgdl, locale, 0)} mg/dL (${fmt(gluMmol, locale, 1)} mmol/L)` },
        ],
        gauge: {
          value: Number(Math.min(6, homaIr).toFixed(2)),
          min: 0,
          max: 6,
          unit: "HOMA-IR",
          statusLabel,
          statusTone,
          zones: [
            { label: pick(locale, "مثالي", "<1.0"), end: 1.0, tone: "info" },
            { label: pick(locale, "طبيعي", "1–1.9"), end: 2.0, tone: "safe" },
            { label: pick(locale, "حدي", "2–2.9"), end: 3.0, tone: "warn" },
            { label: pick(locale, "مرتفع", "≥3.0"), end: 6.0, tone: "danger" },
          ],
        },
        schedule: {
          headers: ["Metabolic Index", "Your Result", "Reference Band"],
          rows: [
            ["HOMA-IR", fmt(homaIr, locale, 2), "< 1.9 (Optimal < 1.0)"],
            ["QUICKI", fmt(quicki, locale, 3), "> 0.35 (Healthy)"],
            ["Fasting Insulin", `${fmt(insulin, locale, 1)} µU/mL`, "2.6–8.0 (Optimal)"],
            ["Fasting Glucose", `${fmt(gluMgdl, locale, 0)} mg/dL`, "70–99 mg/dL"],
            ["HOMA-β", homaBeta > 0 ? `${fmt(homaBeta, locale, 0)}%` : "—", "~80–120%"],
          ],
        },
      };
    },
  },
];
