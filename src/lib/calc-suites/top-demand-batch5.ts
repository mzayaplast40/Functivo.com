import { fmt, num, pick, type CalculatorDefinition } from "./types";

/* -------------------------------------------------------------------------- */
/*  Data: Common Lab Reagents for Molarity & Dilution Calculator              */
/* -------------------------------------------------------------------------- */

const LAB_REAGENTS = [
  { name: "Sodium Chloride", formula: "NaCl", mw: 58.44 },
  { name: "Potassium Chloride", formula: "KCl", mw: 74.55 },
  { name: "Sodium Hydroxide", formula: "NaOH", mw: 40.0 },
  { name: "D-Glucose", formula: "C₆H₁₂O₆", mw: 180.16 },
  { name: "Hydrochloric Acid", formula: "HCl", mw: 36.46 },
  { name: "Sulfuric Acid", formula: "H₂SO₄", mw: 98.08 },
];

/* -------------------------------------------------------------------------- */
/*  Helpers: Atmospheric Thermodynamics (Magnus-Tetens, NOAA HI, NWS WC)      */
/* -------------------------------------------------------------------------- */

function calcDewPointC(tempC: number, rhPct: number): number {
  const rh = Math.min(100, Math.max(1, rhPct));
  const a = 17.625;
  const b = 243.04;
  const alpha = Math.log(rh / 100) + (a * tempC) / (b + tempC);
  return (b * alpha) / (a - alpha);
}

function calcHeatIndexC(tempC: number, rhPct: number): number {
  const tf = tempC * 1.8 + 32;
  const rh = Math.min(100, Math.max(0, rhPct));
  if (tf < 80) {
    // Steadman simple formula
    const hiSimple = 0.5 * (tf + 61.0 + (tf - 68.0) * 1.2 + rh * 0.094);
    if ((hiSimple + tf) / 2 < 80) return (hiSimple - 32) / 1.8;
  }
  // Full NOAA Rothfusz regression
  let hi =
    -42.379 +
    2.04901523 * tf +
    10.14333127 * rh -
    0.22475541 * tf * rh -
    0.00683783 * tf * tf -
    0.05481717 * rh * rh +
    0.00122874 * tf * tf * rh +
    0.00085282 * tf * rh * rh -
    0.00000199 * tf * tf * rh * rh;

  if (rh < 13 && tf >= 80 && tf <= 112) {
    hi -= ((13 - rh) / 4) * Math.sqrt((17 - Math.abs(tf - 95)) / 17);
  } else if (rh > 85 && tf >= 80 && tf <= 87) {
    hi += ((rh - 85) / 10) * ((87 - tf) / 5);
  }
  return (hi - 32) / 1.8;
}

function calcWindChillC(tempC: number, windKmh: number): number {
  if (tempC > 10 || windKmh < 4.8) return tempC;
  const vPow = Math.pow(windKmh, 0.16);
  return 13.12 + 0.6215 * tempC - 11.37 * vPow + 0.3965 * tempC * vPow;
}

function calcAbsoluteHumidityGm3(tempC: number, rhPct: number): number {
  const es = 6.112 * Math.exp((17.67 * tempC) / (tempC + 243.5)); // hPa
  return (es * rhPct * 2.1674) / (273.15 + tempC);
}

export const TOP_DEMAND_BATCH5_CALCULATORS: CalculatorDefinition[] = [
  /* ------------------------------------------------------------------------ */
  /* 1. Blood Alcohol Content (BAC) & Sober Time — Widmark (health)           */
  /* ------------------------------------------------------------------------ */
  {
    slug: "bac-widmark-calculator",
    category: "health",
    name: "Blood Alcohol Content (BAC) & Sober Time Calculator",
    nameAr: "حاسبة نسبة الكحول في الدم ووقت زوال التأثير (معادلة Widmark)",
    description:
      "Estimate current and peak Blood Alcohol Content (BAC %), alcohol elimination time to 0.05% and 0.00%, and impairment stages using the scientific Widmark equation.",
    descriptionAr:
      "قدّر نسبة الكحول الحالية والذروة في الدم (BAC%)، والوقت المتوقع للانخفاض إلى 0.05% و0.00%، ومراحل التأثير باستخدام معادلة Widmark العلمية.",
    formula: "BAC (%) = [Alcohol (g) ÷ (r × Weight (g))] × 100 − (0.015 × Hours)",
    fields: [
      {
        key: "bacSex",
        label: "Biological Sex (Widmark r)",
        labelAr: "الجنس البيولوجي (معامل Widmark r)",
        type: "select",
        defaultValue: "male",
        options: [
          { value: "male", label: "Male (r = 0.68)", labelAr: "ذكر (r = 0.68)" },
          { value: "female", label: "Female (r = 0.55)", labelAr: "أنثى (r = 0.55)" },
        ],
      },
      {
        key: "bacWeightKg",
        label: "Body Weight (kg)",
        labelAr: "وزن الجسم (كجم)",
        defaultValue: 78,
        min: 30,
        max: 250,
        step: "0.5",
      },
      {
        key: "bacDrinkCount",
        label: "Number of Drinks",
        labelAr: "عدد المشروبات",
        defaultValue: 3,
        min: 0,
        max: 25,
        step: "0.5",
      },
      {
        key: "bacDrinkVolumeMl",
        label: "Volume per Drink (mL)",
        labelAr: "حجم المشروب الواحد (مل)",
        defaultValue: 355,
        min: 10,
        max: 1500,
        step: "5",
      },
      {
        key: "bacAbvPct",
        label: "Alcohol by Volume — ABV (%)",
        labelAr: "نسبة الكحول ABV (%)",
        defaultValue: 5,
        min: 0.1,
        max: 80,
        step: "0.1",
      },
      {
        key: "bacHoursElapsed",
        label: "Hours Since First Drink",
        labelAr: "الساعات منذ أول مشروب",
        defaultValue: 1.5,
        min: 0,
        max: 36,
        step: "0.25",
      },
    ],
    examples: [
      {
        slug: "social-3-beers",
        title: "78 kg Male — 3 Standard Drinks (5% ABV) After 1.5 Hours",
        titleAr: "رجل 78 كجم — 3 مشروبات قياسية (5%) بعد 1.5 ساعة",
        summary: "Shows peak BAC around 0.079%, current BAC near 0.057%, and roughly 3.8 hours until full clearance.",
        summaryAr: "توضح ذروة تقارب 0.079% ونسبة حالية نحو 0.057% مع حوالي 3.8 ساعة للزوال الكامل.",
        inputs: {
          bacSex: "male",
          bacWeightKg: 78,
          bacDrinkCount: 3,
          bacDrinkVolumeMl: 355,
          bacAbvPct: 5,
          bacHoursElapsed: 1.5,
        },
      },
      {
        slug: "dinner-2-wine-female",
        title: "62 kg Female — 2 Glasses of Wine (150 mL, 12% ABV) After 1 Hour",
        titleAr: "امرأة 62 كجم — كوبان (150 مل، 12%) بعد ساعة",
        summary: "Illustrates how Widmark r = 0.55 and lower body mass increase peak BAC to ~0.083%.",
        summaryAr: "توضح أثر معامل 0.55 وانخفاض الوزن على وصول الذروة إلى نحو 0.083%.",
        inputs: {
          bacSex: "female",
          bacWeightKg: 62,
          bacDrinkCount: 2,
          bacDrinkVolumeMl: 150,
          bacAbvPct: 12,
          bacHoursElapsed: 1,
        },
      },
    ],
    compute: (v, locale) => {
      const sex = String(v.bacSex || "male");
      const r = sex === "female" ? 0.55 : 0.68;
      const weightKg = Math.min(250, Math.max(30, num(v.bacWeightKg, 78)));
      const drinks = Math.min(25, Math.max(0, num(v.bacDrinkCount, 3)));
      const volMl = Math.min(1500, Math.max(10, num(v.bacDrinkVolumeMl, 355)));
      const abv = Math.min(80, Math.max(0.1, num(v.bacAbvPct, 5)));
      const hours = Math.min(36, Math.max(0, num(v.bacHoursElapsed, 1.5)));
      const beta = 0.015; // standard average elimination % per hour

      const pureAlcoholG = drinks * volMl * (abv / 100) * 0.789;
      const peakBac = (pureAlcoholG / (r * weightKg * 1000)) * 100;
      const eliminatedBac = Math.min(peakBac, beta * hours);
      const currentBac = Math.max(0, peakBac - eliminatedBac);
      const hrsTo005 = currentBac > 0.05 ? (currentBac - 0.05) / beta : 0;
      const hrsTo000 = currentBac / beta;

      const stageOf = (bac: number) => {
        if (bac < 0.01) return pick(locale, "صفر / صافٍ تقريبًا", "Sober / Trace");
        if (bac < 0.03) return pick(locale, "تأثير طفيف جدًا", "Minimal Effect");
        if (bac < 0.05) return pick(locale, "استرخاء خفيف", "Mild Relaxation");
        if (bac < 0.08) return pick(locale, "ضعف حكم وانتباه", "Impaired Judgment");
        if (bac < 0.15) return pick(locale, "تأثير واضح وتجاوز الحد القانوني", "Legally Impaired");
        if (bac < 0.25) return pick(locale, "ارتباك شديد ومخاطر عالية", "Severe Impairment");
        return pick(locale, "خطر طبي طارئ (تسمم كحولي)", "Medical Emergency Risk");
      };

      const maxHoursRow = Math.min(12, Math.max(4, Math.ceil(hrsTo000) + 1));
      const rows: string[][] = [];
      for (let h = 0; h <= maxHoursRow; h++) {
        const projBac = Math.max(0, currentBac - h * beta);
        const status =
          projBac === 0
            ? pick(locale, "صافٍ (0.00%)", "Cleared")
            : projBac < 0.05
            ? pick(locale, "أقل من 0.05%", "Below 0.05%")
            : projBac < 0.08
            ? pick(locale, "حذر (0.05–0.08%)", "Caution Zone")
            : pick(locale, "فوق الحد (≥0.08%)", "Over Limit");
        rows.push([
          `+${h} h`,
          `${fmt(projBac, locale, 3)}%`,
          stageOf(projBac),
          status,
        ]);
      }

      return {
        metrics: [
          {
            label: pick(locale, "نسبة الكحول المقدّرة الحالية (BAC)", "Estimated Current BAC"),
            value: `${fmt(currentBac, locale, 3)}%`,
            highlight: true,
          },
          {
            label: pick(locale, "الذروة النظرية (قبل الأيض)", "Peak BAC (Unmetabolized)"),
            value: `${fmt(peakBac, locale, 3)}%`,
          },
          {
            label: pick(locale, "كمية الكحول النقي", "Total Pure Alcohol"),
            value: `${fmt(pureAlcoholG, locale, 1)} g`,
          },
          {
            label: pick(locale, "الوقت للوصول إلى 0.05%", "Time to Reach 0.05%"),
            value: `${fmt(hrsTo005, locale, 1)} h`,
          },
          {
            label: pick(locale, "الوقت للزوال الكامل (0.00%)", "Time to Full Clearance (0.00%)"),
            value: `${fmt(hrsTo000, locale, 1)} h`,
          },
          {
            label: pick(locale, "المرحلة التقديرية", "Estimated Stage"),
            value: stageOf(currentBac),
          },
        ],
        breakdown: [
          {
            label: "Active Remaining BAC (×1000)",
            value: Number((currentBac * 1000).toFixed(1)),
            color: "#e11d48",
          },
          {
            label: "Metabolized BAC (×1000)",
            value: Number((eliminatedBac * 1000).toFixed(1)),
            color: "#10b981",
          },
        ],
        schedule: {
          headers: ["Hours From Now", "Projected BAC (%)", "Stage", "Status"],
          rows,
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 2. Molarity & Solution Dilution Calculator — C1V1 = C2V2 (scientific)    */
  /* ------------------------------------------------------------------------ */
  {
    slug: "molarity-dilution-calculator",
    category: "scientific",
    name: "Molarity & Solution Dilution Calculator (C₁V₁ = C₂V₂)",
    nameAr: "حاسبة المولارية وتخفيف المحاليل (C₁V₁ = C₂V₂)",
    description:
      "Calculate stock solution volume and solvent needed for lab dilutions (C₁V₁ = C₂V₂), or compute molarity directly from solute mass, molar mass, and final volume.",
    descriptionAr:
      "احسب حجم المحلول المركز والمذيب اللازم للتخفيف المخبري وفق (C₁V₁ = C₂V₂)، أو احسب المولارية مباشرة من كتلة المذاب والكتلة المولية والحجم النهائي.",
    formula: "C₁ × V₁ = C₂ × V₂;   M = m ÷ (MW × V)",
    fields: [
      {
        key: "chemMode",
        label: "Calculation Mode",
        labelAr: "وضع الحساب",
        type: "select",
        defaultValue: "dilution",
        options: [
          { value: "dilution", label: "Dilute Stock (C₁V₁ = C₂V₂)", labelAr: "تخفيف محلول مركز (C₁V₁ = C₂V₂)" },
          { value: "prepare", label: "Prepare From Solid Mass", labelAr: "تحضير من مادة صلبة (الكتلة)" },
        ],
      },
      {
        key: "chemStockC1",
        label: "Stock Concentration C₁ (M)",
        labelAr: "تركيز المحلول المركز C₁ (مول/لتر)",
        defaultValue: 10,
        min: 0.0001,
        max: 100,
        step: "0.01",
      },
      {
        key: "chemTargetC2",
        label: "Target Concentration C₂ (M)",
        labelAr: "التركيز المطلوب C₂ (مول/لتر)",
        defaultValue: 0.5,
        min: 0.0001,
        max: 100,
        step: "0.01",
      },
      {
        key: "chemTargetVolMl",
        label: "Final Solution Volume V₂ (mL)",
        labelAr: "الحجم النهائي للمحلول V₂ (مل)",
        defaultValue: 500,
        min: 1,
        max: 100000,
        step: "1",
      },
      {
        key: "chemMolarMass",
        label: "Molar Mass MW (g/mol)",
        labelAr: "الكتلة المولية MW (جم/مول)",
        defaultValue: 58.44,
        min: 1,
        max: 5000,
        step: "0.01",
      },
      {
        key: "chemSolidMassG",
        label: "Solute Mass m (g) — Solid Mode",
        labelAr: "كتلة المذاب m (جم) — وضع الصلب",
        defaultValue: 14.61,
        min: 0.001,
        max: 100000,
        step: "0.01",
      },
    ],
    examples: [
      {
        slug: "dilute-nacl-500ml",
        title: "Dilute 10 M Stock to 500 mL of 0.5 M NaCl",
        titleAr: "تخفيف محلول 10 M إلى 500 مل بتركيز 0.5 M (NaCl)",
        summary: "Uses C₁V₁ = C₂V₂ to show 25 mL stock + 475 mL deionized water (20× dilution factor).",
        summaryAr: "تطبق المعادلة لإظهار 25 مل من المركز + 475 مل ماء مقطر (معامل تخفيف 20×).",
        inputs: {
          chemMode: "dilution",
          chemStockC1: 10,
          chemTargetC2: 0.5,
          chemTargetVolMl: 500,
          chemMolarMass: 58.44,
          chemSolidMassG: 14.61,
        },
      },
      {
        slug: "prepare-nacl-1m",
        title: "Prepare 1.0 M NaCl From 14.61 g in 250 mL",
        titleAr: "تحضير محلول NaCl بتركيز 1.0 M من 14.61 جم في 250 مل",
        summary: "Computes exact 1.00 mol/L molarity and 58.44 g/L mass concentration.",
        summaryAr: "تحسب مولارية دقيقة قدرها 1.00 مول/لتر وتركيز كتلي 58.44 جم/لتر.",
        inputs: {
          chemMode: "prepare",
          chemStockC1: 10,
          chemTargetC2: 1,
          chemTargetVolMl: 250,
          chemMolarMass: 58.44,
          chemSolidMassG: 14.61,
        },
      },
    ],
    compute: (v, locale) => {
      const mode = String(v.chemMode || "dilution");
      const c1 = Math.max(0.0001, num(v.chemStockC1, 10));
      const c2Input = Math.max(0.0001, num(v.chemTargetC2, 0.5));
      const v2Ml = Math.max(1, num(v.chemTargetVolMl, 500));
      const v2L = v2Ml / 1000;
      const mw = Math.max(1, num(v.chemMolarMass, 58.44));
      const solidMassG = Math.max(0.001, num(v.chemSolidMassG, 14.61));

      const isSolid = mode === "prepare";
      const targetMolarity = isSolid ? solidMassG / (mw * v2L) : c2Input;
      const effectiveV1Ml = isSolid ? 0 : Math.min(v2Ml * 5, (c2Input * v2Ml) / c1);
      const dilutionPossible = isSolid || c2Input <= c1;
      const solventMl = dilutionPossible ? Math.max(0, v2Ml - effectiveV1Ml) : 0;
      const dilutionFactor = isSolid ? 1 : c1 / Math.max(0.0001, c2Input);
      const totalMoles = targetMolarity * v2L;
      const eqMassG = totalMoles * mw;
      const massConcGL = targetMolarity * mw;

      const rows = LAB_REAGENTS.map((r) => [
        r.name,
        r.formula,
        `${fmt(r.mw, locale, 2)}`,
        `${fmt(totalMoles * r.mw, locale, 2)} g`,
      ]);

      return {
        metrics: [
          {
            label: isSolid
              ? pick(locale, "المولارية الناتجة (M)", "Calculated Molarity (M)")
              : pick(locale, "حجم المحلول المركز المطلوب (V₁)", "Stock Volume Needed (V₁)"),
            value: isSolid
              ? `${fmt(targetMolarity, locale, 3)} M`
              : dilutionPossible
              ? `${fmt(effectiveV1Ml, locale, 2)} mL`
              : pick(locale, "غير ممكن (C₂ أكبر من C₁)", "Invalid (C₂ > C₁)"),
            highlight: true,
          },
          {
            label: isSolid
              ? pick(locale, "الحجم النهائي للمحلول", "Final Volume (V₂)")
              : pick(locale, "حجم المذيب المضاف", "Solvent Volume to Add"),
            value: isSolid
              ? `${fmt(v2Ml, locale, 0)} mL`
              : `${fmt(solventMl, locale, 2)} mL`,
          },
          {
            label: pick(locale, "معامل التخفيف", "Dilution Factor"),
            value: `${fmt(dilutionFactor, locale, 2)}×`,
          },
          {
            label: pick(locale, "عدد المولات الكلي", "Total Moles of Solute"),
            value: `${fmt(totalMoles, locale, 4)} mol`,
          },
          {
            label: pick(locale, "الكتلة المكافئة للمذاب", "Equivalent Solute Mass"),
            value: `${fmt(eqMassG, locale, 2)} g`,
          },
          {
            label: pick(locale, "التركيز الكتلي (جم/لتر)", "Mass Concentration"),
            value: `${fmt(massConcGL, locale, 2)} g/L`,
          },
        ],
        breakdown: isSolid
          ? [
              { label: "Solute Mass (g)", value: Number(solidMassG.toFixed(2)), color: "#6366f1" },
              { label: "Water/Solvent (mL)", value: Number(v2Ml.toFixed(1)), color: "#0ea5e9" },
            ]
          : [
              { label: "Stock Volume V₁ (mL)", value: Number(effectiveV1Ml.toFixed(2)), color: "#6366f1" },
              { label: "Added Solvent (mL)", value: Number(solventMl.toFixed(2)), color: "#0ea5e9" },
            ],
        schedule: {
          headers: ["Reagent", "Formula", "Molar Mass (g/mol)", "Mass for Target"],
          rows,
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 3. Heat Index, Dew Point & Wind Chill Calculator (practical)             */
  /* ------------------------------------------------------------------------ */
  {
    slug: "heat-index-dew-point",
    category: "practical",
    name: "Heat Index, Dew Point & Wind Chill Calculator",
    nameAr: "حاسبة مؤشر الحرارة ونقطة الندى وبرودة الرياح",
    description:
      "Calculate apparent feels-like temperature using NOAA Rothfusz Heat Index, Magnus-Tetens Dew Point, NWS Wind Chill, absolute humidity, and outdoor comfort ratings.",
    descriptionAr:
      "احسب درجة الحرارة المحسوسة باستخدام مؤشر الحرارة NOAA ونقطة الندى Magnus-Tetens وبرودة الرياح NWS والرطوبة المطلقة ومستوى الراحة الخارجية.",
    formula: "Td = (243.04·α) ÷ (17.625 − α);  NOAA HI & NWS Wind Chill",
    fields: [
      {
        key: "wxTempC",
        label: "Air Temperature (°C)",
        labelAr: "درجة حرارة الهواء (°C)",
        defaultValue: 32,
        min: -50,
        max: 60,
        step: "0.5",
      },
      {
        key: "wxHumidityPct",
        label: "Relative Humidity (%)",
        labelAr: "الرطوبة النسبية (%)",
        defaultValue: 65,
        min: 1,
        max: 100,
        step: "1",
      },
      {
        key: "wxWindKmh",
        label: "Wind Speed (km/h)",
        labelAr: "سرعة الرياح (كم/س)",
        defaultValue: 12,
        min: 0,
        max: 160,
        step: "1",
      },
    ],
    examples: [
      {
        slug: "humid-summer-32c",
        title: "Humid Summer Day (32°C, 65% RH, 12 km/h)",
        titleAr: "يوم صيفي رطب (32°C، رطوبة 65%، رياح 12 كم/س)",
        summary: "Heat Index climbs to ~39.3°C (Extreme Caution) with a muggy 24.6°C dew point.",
        summaryAr: "يرتفع مؤشر الحرارة إلى نحو 39.3°C (حذر شديد) مع نقطة ندى 24.6°C.",
        inputs: { wxTempC: 32, wxHumidityPct: 65, wxWindKmh: 12 },
      },
      {
        slug: "windy-winter-neg5c",
        title: "Windy Winter Morning (−5°C, 55% RH, 30 km/h)",
        titleAr: "صباح شتوي عاصف (−5°C، رطوبة 55%، رياح 30 كم/س)",
        summary: "Wind chill lowers perceived temperature to roughly −12.8°C.",
        summaryAr: "تخفض الرياح درجة الحرارة المحسوسة إلى نحو −12.8°C.",
        inputs: { wxTempC: -5, wxHumidityPct: 55, wxWindKmh: 30 },
      },
    ],
    compute: (v, locale) => {
      const tempC = Math.min(60, Math.max(-50, num(v.wxTempC, 32)));
      const rh = Math.min(100, Math.max(1, num(v.wxHumidityPct, 65)));
      const windKmh = Math.min(160, Math.max(0, num(v.wxWindKmh, 12)));

      const dewC = calcDewPointC(tempC, rh);
      const hiC = calcHeatIndexC(tempC, rh);
      const wcC = calcWindChillC(tempC, windKmh);
      const absHum = calcAbsoluteHumidityGm3(tempC, rh);
      const feelsLikeC = tempC >= 26.7 ? hiC : tempC <= 10 ? wcC : tempC;
      const feelsLikeF = feelsLikeC * 1.8 + 32;
      const dewF = dewC * 1.8 + 32;

      const comfortLabel = (fl: number, dp: number) => {
        if (fl >= 52) return pick(locale, "خطر بالغ (ضربة شمس)", "Extreme Danger");
        if (fl >= 40.6) return pick(locale, "خطر حراري", "Heat Danger");
        if (fl >= 32.2) return pick(locale, "حذر شديد", "Extreme Caution");
        if (fl >= 26.7) return pick(locale, "حذر حراري خفيف", "Caution");
        if (fl <= -27) return pick(locale, "خطر تجمد سريع", "Frostbite Danger");
        if (fl <= -10) return pick(locale, "برد قارس", "Very Cold");
        if (fl <= 4) return pick(locale, "بارد", "Cold");
        if (dp >= 21) return pick(locale, "رطب ومكتوم", "Muggy / Humid");
        if (dp >= 16) return pick(locale, "معتدل مع رطوبة ملحوظة", "Slightly Humid");
        return pick(locale, "مريح ومعتدل", "Comfortable");
      };

      const matrixRH = [30, 50, 65, 80, 95];
      const rows = matrixRH.map((rhSample) => {
        const dpS = calcDewPointC(tempC, rhSample);
        const flS = tempC >= 26.7 ? calcHeatIndexC(tempC, rhSample) : tempC <= 10 ? wcC : tempC;
        return [
          `${rhSample}%`,
          `${fmt(dpS, locale, 1)} °C`,
          `${fmt(flS, locale, 1)} °C`,
          comfortLabel(flS, dpS),
        ];
      });

      const thermalDelta = Math.abs(feelsLikeC - tempC);
      const baseTempAbs = Math.max(0.1, Math.abs(tempC));

      return {
        metrics: [
          {
            label: pick(locale, "درجة الحرارة المحسوسة (Feels Like)", "Feels-Like Temperature"),
            value: `${fmt(feelsLikeC, locale, 1)} °C (${fmt(feelsLikeF, locale, 1)} °F)`,
            highlight: true,
          },
          {
            label: pick(locale, "نقطة الندى (Dew Point)", "Dew Point"),
            value: `${fmt(dewC, locale, 1)} °C (${fmt(dewF, locale, 1)} °F)`,
          },
          {
            label: pick(locale, "مؤشر الحرارة (NOAA)", "Heat Index (NOAA)"),
            value: `${fmt(hiC, locale, 1)} °C`,
          },
          {
            label: pick(locale, "برودة الرياح (NWS)", "Wind Chill (NWS)"),
            value: `${fmt(wcC, locale, 1)} °C`,
          },
          {
            label: pick(locale, "الرطوبة المطلقة", "Absolute Humidity"),
            value: `${fmt(absHum, locale, 1)} g/m³`,
          },
          {
            label: pick(locale, "مستوى الراحة والأمان", "Outdoor Safety Level"),
            value: comfortLabel(feelsLikeC, dewC),
          },
        ],
        breakdown: [
          { label: "Ambient Temp |°C|", value: Number(baseTempAbs.toFixed(1)), color: "#f59e0b" },
          { label: "Thermal Offset |Δ°C|", value: Number(thermalDelta.toFixed(1)), color: "#ef4444" },
        ],
        schedule: {
          headers: ["Humidity %", "Dew Point", "Feels Like", "Safety Level"],
          rows,
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 4. Tire Size Comparison & Speedometer Error Calculator (travel)          */
  /* ------------------------------------------------------------------------ */
  {
    slug: "tire-size-comparison",
    category: "travel",
    name: "Tire Size Comparison & Speedometer Error Calculator",
    nameAr: "حاسبة مقارنة مقاسات الإطارات وخطأ عداد السرعة",
    description:
      "Compare two tire sizes (width/aspect/rim) for overall diameter, sidewall height, circumference, ride height change, ±3% OEM safety limit, and real-world speedometer error.",
    descriptionAr:
      "قارن بين مقاسَي إطارات (العرض/الارتفاع/الجنط) لحساب القطر الكلي وارتفاع الجدار الجانبي والمحيط وتغير ارتفاع السيارة ومعيار الأمان ±3% وخطأ عداد السرعة الفعلي.",
    formula: "D (mm) = Rim × 25.4 + 2 × (Width × Aspect ÷ 100)",
    fields: [
      { key: "tsOldWidth", label: "Original Width (mm)", labelAr: "عرض الإطار الأصلي (مم)", defaultValue: 205, min: 105, max: 405, step: "5" },
      { key: "tsOldAspect", label: "Original Aspect Ratio (%)", labelAr: "نسبة الارتفاع الأصلية (%)", defaultValue: 55, min: 20, max: 95, step: "5" },
      { key: "tsOldRim", label: "Original Rim Diameter (in)", labelAr: "مقاس الجنط الأصلي (بوصة)", defaultValue: 16, min: 10, max: 26, step: "1" },
      { key: "tsNewWidth", label: "New Width (mm)", labelAr: "عرض الإطار الجديد (مم)", defaultValue: 225, min: 105, max: 405, step: "5" },
      { key: "tsNewAspect", label: "New Aspect Ratio (%)", labelAr: "نسبة الارتفاع الجديدة (%)", defaultValue: 45, min: 20, max: 95, step: "5" },
      { key: "tsNewRim", label: "New Rim Diameter (in)", labelAr: "مقاس الجنط الجديد (بوصة)", defaultValue: 17, min: 10, max: 26, step: "1" },
    ],
    examples: [
      {
        slug: "plus1-205-55r16-to-225-45r17",
        title: "Plus-1 Upgrade: 205/55R16 → 225/45R17",
        titleAr: "ترقية قياسية +1: من 205/55R16 إلى 225/45R17",
        summary: "Diameter changes by only +2.4 mm (+0.38%), well within the ±3% OEM safety guideline.",
        summaryAr: "تغير القطر لا يتجاوز +2.4 مم (+0.38%) وهو مطابق تمامًا لمعيار الأمان ±3%.",
        inputs: { tsOldWidth: 205, tsOldAspect: 55, tsOldRim: 16, tsNewWidth: 225, tsNewAspect: 45, tsNewRim: 17 },
      },
      {
        slug: "suv-upgrade-235-65r17-to-265-65r18",
        title: "Oversized SUV Swap: 235/65R17 → 265/65R18",
        titleAr: "ترقية كبيرة SUV: من 235/65R17 إلى 265/65R18",
        summary: "Diameter increases by +64.4 mm (+8.73%), exceeding ±3% and causing noticeable speedometer under-reading.",
        summaryAr: "يزداد القطر بمقدار +64.4 مم (+8.73%) مما يتجاوز حد ±3% ويسبب فرقًا واضحًا في العداد.",
        inputs: { tsOldWidth: 235, tsOldAspect: 65, tsOldRim: 17, tsNewWidth: 265, tsNewAspect: 65, tsNewRim: 18 },
      },
    ],
    compute: (v, locale) => {
      const oldW = Math.min(405, Math.max(105, num(v.tsOldWidth, 205)));
      const oldA = Math.min(95, Math.max(20, num(v.tsOldAspect, 55)));
      const oldR = Math.min(26, Math.max(10, num(v.tsOldRim, 16)));
      const newW = Math.min(405, Math.max(105, num(v.tsNewWidth, 225)));
      const newA = Math.min(95, Math.max(20, num(v.tsNewAspect, 45)));
      const newR = Math.min(26, Math.max(10, num(v.tsNewRim, 17)));

      const oldRimMm = oldR * 25.4;
      const newRimMm = newR * 25.4;
      const oldSidewall = (oldW * oldA) / 100;
      const newSidewall = (newW * newA) / 100;
      const oldDia = oldRimMm + 2 * oldSidewall;
      const newDia = newRimMm + 2 * newSidewall;
      const diaDiffMm = newDia - oldDia;
      const diaDiffPct = (diaDiffMm / oldDia) * 100;
      const rideHeightMm = diaDiffMm / 2;

      const oldCircMm = Math.PI * oldDia;
      const newCircMm = Math.PI * newDia;
      const revsKmOld = 1_000_000 / oldCircMm;
      const revsKmNew = 1_000_000 / newCircMm;

      // If speedometer reads S, actual speed is S * (newDia / oldDia)
      const trueAt100 = 100 * (newDia / oldDia);
      const safeFit = Math.abs(diaDiffPct) <= 3;

      const speedRows = [50, 80, 100, 120].map((s) => {
        const real = s * (newDia / oldDia);
        const diff = real - s;
        return [
          `${s} km/h`,
          `${fmt(real, locale, 1)} km/h`,
          `${diff >= 0 ? "+" : ""}${fmt(diff, locale, 1)} km/h`,
          safeFit ? pick(locale, "ضمن ±3% (آمن)", "Safe (±3%)") : pick(locale, "خارج ±3%", "Outside ±3%"),
        ];
      });

      const rows = [
        ...speedRows,
        [
          pick(locale, "القطر الكلي", "Overall Diameter"),
          `${fmt(oldDia, locale, 1)} mm`,
          `${fmt(newDia, locale, 1)} mm`,
          `${diaDiffMm >= 0 ? "+" : ""}${fmt(diaDiffPct, locale, 2)}%`,
        ],
        [
          pick(locale, "الجدار الجانبي", "Sidewall Height"),
          `${fmt(oldSidewall, locale, 1)} mm`,
          `${fmt(newSidewall, locale, 1)} mm`,
          `${newSidewall - oldSidewall >= 0 ? "+" : ""}${fmt(newSidewall - oldSidewall, locale, 1)} mm`,
        ],
        [
          pick(locale, "الدورات لكل كم", "Revs per km"),
          `${fmt(revsKmOld, locale, 0)}`,
          `${fmt(revsKmNew, locale, 0)}`,
          `${fmt(revsKmNew - revsKmOld, locale, 0)}`,
        ],
      ];

      return {
        metrics: [
          {
            label: pick(locale, "فرق القطر الكلي", "Diameter Difference"),
            value: `${diaDiffMm >= 0 ? "+" : ""}${fmt(diaDiffMm, locale, 1)} mm (${diaDiffPct >= 0 ? "+" : ""}${fmt(diaDiffPct, locale, 2)}%)`,
            highlight: true,
          },
          {
            label: pick(locale, "حالة التوافق (معيار ±3%)", "OEM Fitment (±3% Rule)"),
            value: safeFit
              ? pick(locale, "متوافق وآمن ✓", "Safe Fitment ✓")
              : pick(locale, "يتجاوز الحد الموصى به ⚠", "Exceeds ±3% Limit ⚠"),
          },
          {
            label: pick(locale, "السرعة الفعلية عند 100 كم/س", "True Speed at 100 km/h"),
            value: `${fmt(trueAt100, locale, 1)} km/h`,
          },
          {
            label: pick(locale, "تغير ارتفاع السيارة", "Ride Height Change"),
            value: `${rideHeightMm >= 0 ? "+" : ""}${fmt(rideHeightMm, locale, 1)} mm`,
          },
          {
            label: pick(locale, "المقاس الأصلي → الجديد", "Original vs New Diameter"),
            value: `${fmt(oldDia, locale, 1)} → ${fmt(newDia, locale, 1)} mm`,
          },
          {
            label: pick(locale, "محيط الإطار الجديد", "New Circumference"),
            value: `${fmt(newCircMm, locale, 0)} mm`,
          },
        ],
        breakdown: [
          { label: "New Rim Diameter (mm)", value: Number(newRimMm.toFixed(1)), color: "#0ea5e9" },
          { label: "New Twin Sidewalls (mm)", value: Number((2 * newSidewall).toFixed(1)), color: "#334155" },
        ],
        schedule: {
          headers: ["Cluster Speed / Metric", "Original / True", "Difference / New", "Compatibility"],
          rows,
        },
      };
    },
  },
];
