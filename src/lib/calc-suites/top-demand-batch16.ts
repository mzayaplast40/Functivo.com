import { fmt, num, pick, type CalculatorDefinition } from "./types";

function formatHm(totalMinutes: number): string {
  const m = Math.max(0, Math.round(totalMinutes));
  const hh = Math.floor(m / 60);
  const mm = m % 60;
  return `${hh}h ${String(mm).padStart(2, "0")}m`;
}

export const TOP_DEMAND_BATCH16_CALCULATORS: CalculatorDefinition[] = [
  /* ------------------------------------------------------------------------ */
  /* 1. APGAR Score Newborn Calculator (health)                               */
  /* ------------------------------------------------------------------------ */
  {
    slug: "apgar-score-newborn",
    category: "health",
    name: "APGAR Score Newborn Calculator",
    nameAr: "حاسبة مقياس أبغار لحديثي الولادة (APGAR)",
    description:
      "Score all five standard newborn APGAR criteria (Appearance, Pulse, Grimace, Activity, Respiration) from 0–10 with instant clinical interpretation and scoring guide.",
    descriptionAr:
      "احسب درجة مقياس أبغار (APGAR) القياسية لحديثي الولادة من 0 إلى 10 عبر المعايير الخمسة (اللون، النبض، الاستجابة، النشاط، التنفس) مع التفسير الطبي.",
    formula: "APGAR = A (0–2) + P (0–2) + G (0–2) + A (0–2) + R (0–2)",
    fields: [
      {
        key: "apAppearance",
        label: "Appearance (Skin Color)",
        labelAr: "اللون والمظهر (Appearance)",
        type: "select",
        defaultValue: "1",
        options: [
          { value: "0", label: "0 — Blue / Pale All Over", labelAr: "0 — أزرق أو شاحب بالكامل" },
          { value: "1", label: "1 — Pink Body, Blue Hands/Feet", labelAr: "1 — جسم وردي مع ازرقاق الأطراف" },
          { value: "2", label: "2 — Completely Pink", labelAr: "2 — وردي بالكامل" },
        ],
      },
      {
        key: "apPulse",
        label: "Pulse (Heart Rate)",
        labelAr: "النبض (Pulse)",
        type: "select",
        defaultValue: "2",
        options: [
          { value: "0", label: "0 — Absent (No Pulse)", labelAr: "0 — غائب" },
          { value: "1", label: "1 — Below 100 bpm", labelAr: "1 — أقل من 100 نبضة/دقيقة" },
          { value: "2", label: "2 — 100 bpm or Higher", labelAr: "2 — 100 نبضة/دقيقة فأكثر" },
        ],
      },
      {
        key: "apGrimace",
        label: "Grimace (Reflex Irritability)",
        labelAr: "الاستجابة للمؤثرات (Grimace)",
        type: "select",
        defaultValue: "2",
        options: [
          { value: "0", label: "0 — No Response", labelAr: "0 — لا توجد استجابة" },
          { value: "1", label: "1 — Weak Grimace / Whimper", labelAr: "1 — استجابة ضعيفة أو أنين" },
          { value: "2", label: "2 — Strong Cry / Cough / Sneeze", labelAr: "2 — بكاء قوي أو عطس أو سعال" },
        ],
      },
      {
        key: "apActivity",
        label: "Activity (Muscle Tone)",
        labelAr: "النشاط وتوتر العضلات (Activity)",
        type: "select",
        defaultValue: "2",
        options: [
          { value: "0", label: "0 — Limp / Flaccid", labelAr: "0 — مرتخٍ تمامًا" },
          { value: "1", label: "1 — Some Limb Flexion", labelAr: "1 — انثناء طفيف للأطراف" },
          { value: "2", label: "2 — Active Motion", labelAr: "2 — حركة نشطة وقوية" },
        ],
      },
      {
        key: "apRespiration",
        label: "Respiration (Breathing)",
        labelAr: "التنفس (Respiration)",
        type: "select",
        defaultValue: "2",
        options: [
          { value: "0", label: "0 — Absent", labelAr: "0 — غائب" },
          { value: "1", label: "1 — Slow / Irregular", labelAr: "1 — بطيء أو غير منتظم" },
          { value: "2", label: "2 — Good, Strong Cry", labelAr: "2 — تنفس منتظم وبكاء قوي" },
        ],
      },
    ],
    examples: [
      {
        slug: "healthy-newborn-9",
        title: "Healthy Newborn — Score 9 / 10",
        titleAr: "مولود سليم — درجة 9 / 10",
        summary: "Pink body with slightly blue hands/feet (acrocyanosis) and full scores on pulse, reflex, tone, and breathing.",
        summaryAr: "حالة طبيعية مطمئنة مع ازرقاق بسيط مؤقت في الأطراف ونقاط كاملة في باقي المعايير.",
        inputs: { apAppearance: "1", apPulse: "2", apGrimace: "2", apActivity: "2", apRespiration: "2" },
      },
      {
        slug: "moderate-distress-5",
        title: "Needs Assistance — Score 5 / 10",
        titleAr: "يحتاج متابعة ومساعدة — درجة 5 / 10",
        summary: "1 point on each criterion signals moderately abnormal adaptation requiring suction/oxygen and repeat scoring at 5 minutes.",
        summaryAr: "درجة متوسطة تتطلب تدخلًا طبيًا أوليًا وإعادة التقييم عند الدقيقة الخامسة.",
        inputs: { apAppearance: "1", apPulse: "1", apGrimace: "1", apActivity: "1", apRespiration: "1" },
      },
    ],
    compute: (v, locale) => {
      const a = Math.max(0, Math.min(2, Math.round(num(v.apAppearance, 1))));
      const p = Math.max(0, Math.min(2, Math.round(num(v.apPulse, 2))));
      const g = Math.max(0, Math.min(2, Math.round(num(v.apGrimace, 2))));
      const act = Math.max(0, Math.min(2, Math.round(num(v.apActivity, 2))));
      const r = Math.max(0, Math.min(2, Math.round(num(v.apRespiration, 2))));
      const total = a + p + g + act + r;

      const status =
        total >= 7
          ? pick(locale, "طبيعي / مطمئن (7–10)", "Reassuring / Normal (7–10)")
          : total >= 4
          ? pick(locale, "متوسط — يتطلب متابعة (4–6)", "Moderately Abnormal (4–6)")
          : pick(locale, "منخفض — طوارئ إنعاش (0–3)", "Low — Urgent Resuscitation (0–3)");

      const criteriaRows = [
        [pick(locale, "اللون (Appearance)", "Appearance"), `${a} / 2`, a === 2 ? pick(locale, "كامل", "Full") : a === 1 ? pick(locale, "جزئي", "Partial") : pick(locale, "منخفض", "Low")],
        [pick(locale, "النبض (Pulse)", "Pulse"), `${p} / 2`, p === 2 ? pick(locale, "كامل", "Full") : p === 1 ? pick(locale, "جزئي", "Partial") : pick(locale, "منخفض", "Low")],
        [pick(locale, "الاستجابة (Grimace)", "Grimace"), `${g} / 2`, g === 2 ? pick(locale, "كامل", "Full") : g === 1 ? pick(locale, "جزئي", "Partial") : pick(locale, "منخفض", "Low")],
        [pick(locale, "النشاط (Activity)", "Activity"), `${act} / 2`, act === 2 ? pick(locale, "كامل", "Full") : act === 1 ? pick(locale, "جزئي", "Partial") : pick(locale, "منخفض", "Low")],
        [pick(locale, "التنفس (Respiration)", "Respiration"), `${r} / 2`, r === 2 ? pick(locale, "كامل", "Full") : r === 1 ? pick(locale, "جزئي", "Partial") : pick(locale, "منخفض", "Low")],
      ];

      return {
        metrics: [
          {
            label: pick(locale, "إجمالي درجة أبغار", "Total APGAR Score"),
            value: `${total} / 10`,
            highlight: true,
          },
          {
            label: pick(locale, "التقييم السريري", "Clinical Category"),
            value: status,
          },
          { label: pick(locale, "النبض", "Pulse"), value: `${p} / 2` },
          { label: pick(locale, "التنفس", "Respiration"), value: `${r} / 2` },
          { label: pick(locale, "الاستجابة", "Grimace"), value: `${g} / 2` },
          { label: pick(locale, "اللون / النشاط", "Appearance / Tone"), value: `${a} + ${act}` },
        ],
        breakdown: [
          { label: "Scored Points", value: total, color: total >= 7 ? "#10b981" : total >= 4 ? "#f59e0b" : "#ef4444" },
          { label: "Remaining to 10", value: 10 - total, color: "#e2e8f0" },
        ],
        schedule: {
          title: pick(locale, "تفصيل المعايير الخمسة لمقياس أبغار", "APGAR Criteria Breakdown"),
          headers: ["Criterion", "Points", "Status"],
          rows: criteriaRows,
        },
        note: pick(
          locale,
          "يُقاس أبغار عادة عند الدقيقة 1 والدقيقة 5 بعد الولادة؛ ولا يتنبأ وحده بالصحة طويلة المدى. أداة تعليمية وليست بديلًا عن التقييم الطبي المباشر.",
          "APGAR is routinely recorded at 1 and 5 minutes after birth to assess immediate adaptation and does not predict long-term health. Educational tool only."
        ),
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 2. Gear Ratio, Torque & Vehicle Speed Calculator (practical)             */
  /* ------------------------------------------------------------------------ */
  {
    slug: "gear-ratio-speed",
    category: "practical",
    name: "Gear Ratio, Torque & Speed Calculator",
    nameAr: "حاسبة نسبة التروس والعزم وسرعة المركبة",
    description:
      "Calculate overall drivetrain ratio, wheel RPM, vehicle speed (km/h & mph), and multiplied wheel torque from engine RPM, transmission gear, final drive, and tire diameter.",
    descriptionAr:
      "احسب النسبة الكلية لنقل الحركة وسرعة دوران العجلة والسرعة الفعلية (كم/س وميل/س) والعزم المضاعف على العجلات من عدد لفات المحرك والترس وقطر الإطار.",
    formula: "Total Ratio = Gear × Final;   Speed = (RPM ÷ Ratio) × π·D × 60 ÷ 1000",
    fields: [
      { key: "grEngineRpm", label: "Engine / Motor RPM", labelAr: "دورات المحرك (RPM)", defaultValue: 3500, min: 300, max: 18000, step: "100" },
      { key: "grTransRatio", label: "Transmission Gear Ratio", labelAr: "نسبة ترس ناقل الحركة", defaultValue: 1, min: 0.3, max: 12, step: "0.05" },
      { key: "grFinalDrive", label: "Final Drive / Differential", labelAr: "نسبة الكرونة النهائية", defaultValue: 3.73, min: 1, max: 10, step: "0.05" },
      { key: "grTireDiaCm", label: "Tire Outer Diameter (cm)", labelAr: "قطر الإطار الخارجي (سم)", defaultValue: 68, min: 20, max: 140, step: "1" },
      { key: "grEngineTorqueNm", label: "Engine Torque (Nm)", labelAr: "عزم المحرك (نيوتن·متر)", defaultValue: 250, min: 1, max: 5000, step: "5" },
    ],
    examples: [
      {
        slug: "highway-cruise-direct",
        title: "Highway Direct Drive (3,500 RPM, 1.00×3.73)",
        titleAr: "قيادة سريعة مباشرة (3,500 دورة/د)",
        summary: "Produces 938 wheel RPM, 120.27 km/h (74.73 mph), and 932.5 Nm wheel torque on 68 cm tires.",
        summaryAr: "تعطي 938 دورة عجلة/د وسرعة 120.27 كم/س وعزم 932.5 نيوتن·متر.",
        inputs: { grEngineRpm: 3500, grTransRatio: 1, grFinalDrive: 3.73, grTireDiaCm: 68, grEngineTorqueNm: 250 },
      },
      {
        slug: "first-gear-launch",
        title: "1st Gear Acceleration (5,000 RPM, 3.16×3.73)",
        titleAr: "انطلاق الغيار الأول (5,000 دورة/د)",
        summary: "Total ratio 11.79× delivers 2,947 Nm torque multiplication at 54.37 km/h (33.78 mph).",
        summaryAr: "نسبة كلية 11.79× تولّد عزمًا ضخمًا 2,947 نيوتن·متر عند سرعة 54.37 كم/س.",
        inputs: { grEngineRpm: 5000, grTransRatio: 3.16, grFinalDrive: 3.73, grTireDiaCm: 68, grEngineTorqueNm: 250 },
      },
    ],
    compute: (v, locale) => {
      const rpm = Math.max(300, num(v.grEngineRpm, 3500));
      const trans = Math.max(0.3, num(v.grTransRatio, 1));
      const finalD = Math.max(1, num(v.grFinalDrive, 3.73));
      const diaCm = Math.max(20, num(v.grTireDiaCm, 68));
      const engTq = Math.max(1, num(v.grEngineTorqueNm, 250));

      const totalRatio = trans * finalD;
      const wheelRpm = rpm / totalRatio;
      const circumM = Math.PI * (diaCm / 100);
      const speedKmh = (wheelRpm * circumM * 60) / 1000;
      const speedMph = speedKmh * 0.621371;
      const wheelTq = engTq * totalRatio;

      const rpmSteps = [1500, 2500, 3500, 4500, 5500, 6500];
      const rows = rpmSteps.map((stepRpm) => {
        const wRpm = stepRpm / totalRatio;
        const kmh = (wRpm * circumM * 60) / 1000;
        const mph = kmh * 0.621371;
        return [`${fmt(stepRpm, locale, 0)}`, `${fmt(wRpm, locale, 0)}`, `${fmt(kmh, locale, 1)} km/h`, `${fmt(mph, locale, 1)} mph`];
      });

      return {
        metrics: [
          {
            label: pick(locale, "السرعة (كم/ساعة)", "Vehicle Speed (km/h)"),
            value: `${fmt(speedKmh, locale, 2)} km/h`,
            highlight: true,
          },
          {
            label: pick(locale, "السرعة (ميل/ساعة)", "Vehicle Speed (mph)"),
            value: `${fmt(speedMph, locale, 2)} mph`,
          },
          {
            label: pick(locale, "النسبة الكلية للتروس", "Total Gear Ratio"),
            value: `${fmt(totalRatio, locale, 2)} : 1`,
          },
          {
            label: pick(locale, "سرعة دوران العجلة", "Wheel Speed (RPM)"),
            value: `${fmt(wheelRpm, locale, 0)} RPM`,
          },
          {
            label: pick(locale, "العزم على العجلات", "Wheel Torque (Gross)"),
            value: `${fmt(wheelTq, locale, 1)} Nm`,
          },
          {
            label: pick(locale, "محيط الإطار", "Tire Circumference"),
            value: `${fmt(circumM, locale, 2)} m`,
          },
        ],
        breakdown: [
          { label: "Transmission Ratio", value: Number(trans.toFixed(2)), color: "#0ea5e9" },
          { label: "Final Drive Ratio", value: Number(finalD.toFixed(2)), color: "#f97316" },
        ],
        schedule: {
          title: pick(locale, "جدول السرعة حسب دورات المحرك (RPM)", "Speed vs. Engine RPM Table"),
          headers: ["Engine RPM", "Wheel RPM", "Speed (km/h)", "Speed (mph)"],
          rows,
        },
        note: pick(
          locale,
          "العزم المحسوب نظري دون احتساب فاقد الاحتكاك في ناقل الحركة (يتراوح الفقد عادة بين 12% و18%).",
          "Wheel torque reflects ideal mechanical multiplication before drivetrain parasitic losses (typically 12%–18%)."
        ),
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 3. Turkey & Roast Cooking + Thaw Time Calculator (trending)              */
  /* ------------------------------------------------------------------------ */
  {
    slug: "turkey-roast-thaw-time",
    category: "trending",
    name: "Turkey & Roast Cooking + Thaw Time Calculator",
    nameAr: "حاسبة وقت طهي وإذابة الديك الرومي والروست",
    description:
      "Calculate exact USDA-based refrigerator and cold-water thawing times, roasting duration (stuffed or unstuffed), safe internal temperature, and servings by weight.",
    descriptionAr:
      "احسب مدة إذابة الديك الرومي في الثلاجة أو الماء البارد، وزمن الشواء الدقيق (محشو أو غير محشو)، وعدد الحصص ودرجة الحرارة الداخلية الآمنة.",
    formula: "Fridge Thaw = lb ÷ 4.5 days;   Roast ≈ 15 min/lb (unstuffed) or 18 min/lb (stuffed)",
    fields: [
      { key: "tkWeightKg", label: "Bird / Roast Weight (kg)", labelAr: "الوزن (كجم)", defaultValue: 6, min: 1, max: 20, step: "0.5" },
      {
        key: "tkStuffed",
        label: "Stuffing",
        labelAr: "الحشو",
        type: "select",
        defaultValue: "unstuffed",
        options: [
          { value: "unstuffed", label: "Unstuffed (Faster)", labelAr: "غير محشو (أسرع)" },
          { value: "stuffed", label: "Stuffed (Longer)", labelAr: "محشو (يحتاج وقتًا أطول)" },
        ],
      },
      {
        key: "tkMethod",
        label: "Thawing Method",
        labelAr: "طريقة الإذابة",
        type: "select",
        defaultValue: "fridge",
        options: [
          { value: "fridge", label: "Refrigerator (4 °C)", labelAr: "في الثلاجة (4°م)" },
          { value: "cold-water", label: "Cold Water Bath", labelAr: "حمام ماء بارد" },
        ],
      },
      { key: "tkOvenTempC", label: "Oven Temperature (°C)", labelAr: "حرارة الفرن (°م)", defaultValue: 165, min: 135, max: 220, step: "5" },
    ],
    examples: [
      {
        slug: "6kg-unstuffed-family-roast",
        title: "6 kg Unstuffed Turkey (165 °C Oven)",
        titleAr: "ديك رومي 6 كجم غير محشو (165°م)",
        summary: "Takes ~2.9 days to thaw in the fridge (or 6h 37m in cold water) and 3h 18m to roast for 11 servings.",
        summaryAr: "يحتاج ~2.9 يوم للإذابة بالثلاجة و3 ساعات و18 دقيقة للشواء ويكفي 11 شخصًا.",
        inputs: { tkWeightKg: 6, tkStuffed: "unstuffed", tkMethod: "fridge", tkOvenTempC: 165 },
      },
      {
        slug: "8kg-stuffed-feast",
        title: "8 kg Stuffed Holiday Feast (165 °C)",
        titleAr: "وليمة ديك رومي 8 كجم محشو",
        summary: "Requires 8h 49m cold-water thaw and 5h 17m roasting time to serve ~14 guests safely.",
        summaryAr: "يستغرق 8 ساعات و49 دقيقة بالماء البارد و5 ساعات و17 دقيقة بالفرن ليكفي ~14 ضيفًا.",
        inputs: { tkWeightKg: 8, tkStuffed: "stuffed", tkMethod: "cold-water", tkOvenTempC: 165 },
      },
    ],
    compute: (v, locale) => {
      const weightKg = Math.max(1, num(v.tkWeightKg, 6));
      const weightLb = weightKg * 2.20462;
      const stuffed = String(v.tkStuffed || "unstuffed") === "stuffed";
      const method = String(v.tkMethod || "fridge");
      const ovenC = Math.max(135, Math.min(220, num(v.tkOvenTempC, 165)));

      const baseMinPerLb = stuffed ? 18 : 15;
      const tempFactor = Math.max(0.75, Math.min(1.25, 165 / ovenC));
      const roastMin = weightLb * baseMinPerLb * tempFactor;
      const fridgeDays = weightLb / 4.5;
      const coldWaterMin = weightLb * 30;
      const servings = Math.max(2, Math.round(weightLb / 1.25));
      const restMin = weightKg >= 7 ? 30 : 20;

      const sizePresets = [4, 5, 6, 8, 10];
      const rows = sizePresets.map((kg) => {
        const lb = kg * 2.20462;
        return [
          `${kg} kg (${fmt(lb, locale, 1)} lb)`,
          `${fmt(lb / 4.5, locale, 1)} d`,
          formatHm(lb * 30),
          formatHm(lb * baseMinPerLb * tempFactor),
        ];
      });

      return {
        metrics: [
          {
            label: pick(locale, "مدة الطهي بالفرن", "Roasting Time"),
            value: formatHm(roastMin),
            highlight: true,
          },
          {
            label:
              method === "cold-water"
                ? pick(locale, "الإذابة بالماء البارد", "Cold-Water Thaw")
                : pick(locale, "الإذابة في الثلاجة", "Refrigerator Thaw"),
            value: method === "cold-water" ? formatHm(coldWaterMin) : `${fmt(fridgeDays, locale, 1)} d`,
          },
          {
            label: pick(locale, "الوزن بالرطل", "Weight (lb)"),
            value: `${fmt(weightLb, locale, 2)} lb`,
          },
          {
            label: pick(locale, "عدد الحصص التقديري", "Estimated Servings"),
            value: `${servings}`,
          },
          {
            label: pick(locale, "الحرارة الداخلية الآمنة", "Safe Internal Temp"),
            value: "74 °C / 165 °F",
          },
          {
            label: pick(locale, "وقت الراحة قبل التقطيع", "Resting Time"),
            value: `${restMin} min`,
          },
        ],
        breakdown: [
          { label: "Active Oven Roast (min)", value: Number(roastMin.toFixed(0)), color: "#f97316" },
          { label: "Resting Before Carving (min)", value: restMin, color: "#10b981" },
        ],
        schedule: {
          title: pick(locale, "مرجع الإذابة والطهي حسب الوزن", "Thaw & Roast Reference Chart"),
          headers: ["Weight", "Fridge Thaw", "Cold Water", "Roast Time"],
          rows,
        },
        note: pick(
          locale,
          "استخدم مقياس حرارة الطعام للتحقق من وصول أعمق جزء في الصدر والفخذ والحشو إلى 74°م (165°ف) قبل التقديم.",
          "Always verify with a meat thermometer that the thickest part of the breast, thigh, and center stuffing reach 74 °C (165 °F)."
        ),
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 4. Density, Mass & Volume Calculator (scientific)                        */
  /* ------------------------------------------------------------------------ */
  {
    slug: "density-mass-volume",
    category: "scientific",
    name: "Density, Mass & Volume Calculator (ρ = m / V)",
    nameAr: "حاسبة الكثافة والكتلة والحجم (ρ = m ÷ V)",
    description:
      "Solve instantly for density (kg/m³ & g/cm³), mass, or volume, with specific gravity, water buoyancy status, and a common material density table.",
    descriptionAr:
      "احسب فورًا الكثافة (كجم/م³ وجم/سم³) أو الكتلة أو الحجم لأي مادة مع الكثافة النوعية وحالة الطفو في الماء وجدول مقارنة المواد الشائعة.",
    formula: "ρ = m ÷ V;   m = ρ × V;   V = m ÷ ρ",
    fields: [
      {
        key: "dmSolveFor",
        label: "Solve For",
        labelAr: "المطلوب حسابه",
        type: "select",
        defaultValue: "density",
        options: [
          { value: "density", label: "Density (ρ)", labelAr: "الكثافة (ρ)" },
          { value: "mass", label: "Mass (m)", labelAr: "الكتلة (m)" },
          { value: "volume", label: "Volume (V)", labelAr: "الحجم (V)" },
        ],
      },
      { key: "dmDensity", label: "Density ρ (kg/m³)", labelAr: "الكثافة (كجم/م³)", defaultValue: 2700, min: 0.1, max: 25000, step: "10" },
      { key: "dmMassKg", label: "Mass m (kg)", labelAr: "الكتلة (كجم)", defaultValue: 5.4, min: 0.001, max: 100000, step: "0.1" },
      { key: "dmVolumeL", label: "Volume V (Liters)", labelAr: "الحجم (لتر)", defaultValue: 2, min: 0.001, max: 100000, step: "0.1" },
    ],
    examples: [
      {
        slug: "aluminum-block-5-4kg-2l",
        title: "Aluminum Block (5.4 kg in 2 L)",
        titleAr: "كتلة ألمنيوم (5.4 كجم بحجم 2 لتر)",
        summary: "Yields exact density of 2,700 kg/m³ (2.70 g/cm³), specific gravity 2.70 — sinks in water.",
        summaryAr: "تعطي كثافة 2,700 كجم/م³ (2.70 جم/سم³) وكثافة نوعية 2.70 (تغوص في الماء).",
        inputs: { dmSolveFor: "density", dmDensity: 2700, dmMassKg: 5.4, dmVolumeL: 2 },
      },
      {
        slug: "pure-gold-bar-1l",
        title: "Mass of 1 Liter of Pure Gold (19,320 kg/m³)",
        titleAr: "كتلة 1 لتر من الذهب الخالص",
        summary: "1 liter of pure 24K gold weighs an astonishing 19.32 kg (19,320 g).",
        summaryAr: "لتر واحد من الذهب الخالص يزن 19.32 كجم (19,320 جرام).",
        inputs: { dmSolveFor: "mass", dmDensity: 19320, dmMassKg: 19.32, dmVolumeL: 1 },
      },
    ],
    compute: (v, locale) => {
      const solve = String(v.dmSolveFor || "density");
      let rho = Math.max(0.1, num(v.dmDensity, 2700));
      let massKg = Math.max(0.001, num(v.dmMassKg, 5.4));
      let volL = Math.max(0.001, num(v.dmVolumeL, 2));

      if (solve === "density") {
        rho = massKg / (volL / 1000);
      } else if (solve === "mass") {
        massKg = rho * (volL / 1000);
      } else {
        volL = (massKg / rho) * 1000;
      }

      const gCm3 = rho / 1000;
      const sg = gCm3;
      const lbFt3 = rho * 0.062428;
      const buoyancy =
        rho < 995
          ? pick(locale, "يطفو في الماء", "Floats in Water")
          : rho <= 1005
          ? pick(locale, "طفو متعادل", "Neutrally Buoyant")
          : pick(locale, "يغوص في الماء", "Sinks in Water");

      const mats: Array<[string, string, number]> = [
        ["Air (20 °C)", "الهواء", 1.2],
        ["Oak Wood", "خشب البلوط", 750],
        ["Ice (0 °C)", "الجليد", 917],
        ["Pure Water", "الماء النقي", 1000],
        ["Aluminum", "الألمنيوم", 2700],
        ["Steel", "الفولاذ", 7850],
        ["Copper", "النحاس", 8960],
        ["Gold (24K)", "الذهب الخالص", 19320],
      ];

      const primary =
        solve === "mass"
          ? { label: pick(locale, "الكتلة المحسوبة", "Calculated Mass"), value: `${fmt(massKg, locale, massKg < 10 ? 2 : 1)} kg` }
          : solve === "volume"
          ? { label: pick(locale, "الحجم المحسوب", "Calculated Volume"), value: `${fmt(volL, locale, volL < 10 ? 2 : 1)} L` }
          : { label: pick(locale, "الكثافة (كجم/م³)", "Density (kg/m³)"), value: `${fmt(rho, locale, rho < 10 ? 2 : 0)} kg/m³` };

      return {
        metrics: [
          { ...primary, highlight: true },
          {
            label: pick(locale, "الكثافة (جم/سم³)", "Density (g/cm³)"),
            value: `${fmt(gCm3, locale, 2)} g/cm³`,
          },
          {
            label: pick(locale, "الوزن النوعي (SG)", "Specific Gravity"),
            value: fmt(sg, locale, 2),
          },
          {
            label: pick(locale, "حالة الطفو في الماء", "Water Buoyancy"),
            value: buoyancy,
          },
          {
            label: pick(locale, "الكتلة بالجرام", "Mass (grams)"),
            value: `${fmt(massKg * 1000, locale, 0)} g`,
          },
          {
            label: pick(locale, "الكثافة (lb/ft³)", "Density (lb/ft³)"),
            value: `${fmt(lbFt3, locale, 1)} lb/ft³`,
          },
        ],
        breakdown: [
          { label: "Material Density (g/cm³)", value: Number(gCm3.toFixed(2)), color: "#6366f1" },
          { label: "Water Reference (g/cm³)", value: 1, color: "#0ea5e9" },
        ],
        schedule: {
          title: pick(locale, "جدول كثافة المواد الشائعة", "Common Material Density Table"),
          headers: ["Material", "kg/m³", "g/cm³", "1 L Mass"],
          rows: mats.map(([en, ar, d]) => [
            pick(locale, ar, en),
            fmt(d, locale, d < 10 ? 1 : 0),
            fmt(d / 1000, locale, 2),
            `${fmt(d / 1000, locale, 2)} kg`,
          ]),
        },
        note: pick(
          locale,
          "تذكر أن 1 جم/سم³ = 1,000 كجم/م³ = 1 كجم/لتر. تطفو أي مادة تقل كثافتها عن 1,000 كجم/م³ في الماء العذب.",
          "1 g/cm³ = 1,000 kg/m³ = 1 kg/L. Any substance with density below 1,000 kg/m³ floats in fresh water."
        ),
      };
    },
  },
];
