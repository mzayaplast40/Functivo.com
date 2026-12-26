import {
  type CalculatorDefinition,
  cur,
  fmt,
  num,
  pct,
  pick,
  safeDiv,
} from "@/lib/calc-suites/types";

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export const HEALTH_STAGE13_CALCULATORS: CalculatorDefinition[] = [
  /* ------------------------------------------------------------------------ */
  /* 1. Visual Acuity & Snellen Scale Calculator                              */
  /* ------------------------------------------------------------------------ */
  {
    slug: "visual-acuity-snellen",
    category: "health",
    name: "Visual Acuity & Snellen Scale Calculator",
    nameAr: "حاسبة حدة الإبصار ومقياس سنيلين",
    description:
      "Evaluate visual acuity (20/x Snellen, 6/x metric, Decimal 0.05–2.0, MAR, and LogMAR) from reading distance and smallest legible optotype letter height, with a calibrated Snellen chart.",
    descriptionAr:
      "قيّم حدة الإبصار بدقة (مقياس سنيلين 20/x و6/x، والدرجة العشرية، ومعامل LogMAR) بناءً على مسافة القراءة وأصغر حجم حرف مقروء بوضوح، مع جدول معايرة سنيلين الكامل.",
    formula: "MAR = (LetterHeight_mm / Distance_mm × 3437.75) ÷ 5 | LogMAR = log10(MAR) | Decimal = 1 ÷ MAR",
    fields: [
      {
        key: "distUnit",
        label: "Distance Unit",
        labelAr: "وحدة المسافة",
        type: "select",
        defaultValue: "m",
        options: [
          { value: "m", label: "Meters (m)", labelAr: "متر (m)" },
          { value: "ft", label: "Feet (ft)", labelAr: "قدم (ft)" },
        ],
      },
      {
        key: "viewDistance",
        label: "Reading / Chart Distance",
        labelAr: "مسافة القراءة / الفحص",
        defaultValue: 6,
        min: 0.4,
        max: 25,
        step: "0.5",
      },
      {
        key: "letterHeightMm",
        label: "Smallest Clear Letter Height (mm)",
        labelAr: "ارتفاع أصغر حرف مقروء بوضوح (ملم)",
        defaultValue: 8.7,
        min: 0.5,
        max: 150,
        step: "0.1",
      },
      {
        key: "visionTestMode",
        label: "Testing Condition",
        labelAr: "حالة الفحص",
        type: "select",
        defaultValue: "corrected",
        options: [
          { value: "corrected", label: "With Glasses / Contacts", labelAr: "مع النظارة أو العدسات" },
          { value: "uncorrected", label: "Uncorrected (Bare Eye)", labelAr: "دون نظارة (العين المجردة)" },
        ],
      },
      {
        key: "eyeTested",
        label: "Eyes Tested",
        labelAr: "العين المفحوصة",
        type: "select",
        defaultValue: "both",
        options: [
          { value: "both", label: "Binocular (Both Eyes)", labelAr: "كلتا العينين معاً" },
          { value: "single", label: "Monocular (Single Eye)", labelAr: "عين واحدة" },
        ],
      },
    ],
    examples: [
      {
        slug: "standard-6m-20-20-baseline",
        title: "6 m Chart · 8.7 mm Letter (20/20 Standard)",
        titleAr: "مسافة 6 أمتار · حرف 8.7 ملم (نظر طبيعي 6/6)",
        summary: "Classic 5-arcminute Snellen optotype yields 6/6 (20/20), Decimal 1.00, and LogMAR 0.00.",
        summaryAr: "يحقق المعيار الطبي المثالي 6/6 (20/20) ومعامل LogMAR = 0.00.",
        inputs: { distUnit: "m", viewDistance: 6, letterHeightMm: 8.7, visionTestMode: "corrected", eyeTested: "both" },
      },
      {
        slug: "4m-mild-myopia-screen",
        title: "4 m Distance · 11.6 mm Letter (Mild Blur)",
        titleAr: "مسافة 4 أمتار · حرف 11.6 ملم (انخفاض طفيف)",
        summary: "Subtends 2.0 arcmin stroke width (~20/40 or 6/12), indicating refractive eye-exam follow-up.",
        summaryAr: "يعطي حدة قرابة 6/12 (20/40) مما يستدعي فحص انكسار لدى طبيب العيون.",
        inputs: { distUnit: "m", viewDistance: 4, letterHeightMm: 11.6, visionTestMode: "uncorrected", eyeTested: "single" },
      },
    ],
    compute: (v, locale) => {
      const isFt = String(v.distUnit || "m") === "ft";
      const rawDist = Math.max(0.4, num(v.viewDistance, isFt ? 20 : 6));
      const distM = isFt ? rawDist * 0.3048 : rawDist;
      const distMm = distM * 1000;
      const letterMm = clamp(num(v.letterHeightMm, 8.7), 0.5, 150);
      const isCorrected = String(v.visionTestMode || "corrected") === "corrected";

      // 1 radian = 3437.74677 arcminutes; Snellen stroke = full letter subtense / 5
      const std20LetterMm = distMm * Math.tan(((5 / 60) * Math.PI) / 180);
      const totalArcmin = (letterMm / distMm) * 3437.74677;
      const mar = clamp(totalArcmin / 5, 0.4, 20);
      const decimalAcuity = clamp(1 / mar, 0.05, 2.0);
      const logMar = Math.log10(mar);

      const snellen20Denom = Math.max(10, Math.round(20 * mar));
      const snellen6Denom = Math.max(3, Math.round(6 * mar * 10) / 10);
      const snellen20Str = `20/${snellen20Denom}`;
      const snellen6Str = `6/${snellen6Denom % 1 === 0 ? snellen6Denom.toFixed(0) : snellen6Denom.toFixed(1)}`;

      let statusLabel: string;
      let statusTone: "safe" | "info" | "warn" | "danger";
      let adviceText: string;

      if (decimalAcuity >= 1.0) {
        statusLabel = pick(locale, "حدة إبصار طبيعية ومثالية (6/6 أو أفضل)", "Normal / Sharp Visual Acuity (20/20+)");
        statusTone = "safe";
        adviceText = pick(
          locale,
          "فحص روتيني كل 1–2 سنة للحفاظ على صحة العين",
          "Routine comprehensive eye exam every 1–2 years"
        );
      } else if (decimalAcuity >= 0.5) {
        statusLabel = pick(locale, "انخفاض طفيف في حدة الإبصار (قريب من الطبيعي)", "Mild Acuity Reduction (Borderline Driving Range)");
        statusTone = "info";
        adviceText = isCorrected
          ? pick(locale, "يُفضّل مراجعة قياس النظارة خلال 3–6 أشهر", "Recheck lens prescription within 3–6 months")
          : pick(locale, "يُنصح بفحص انكسار لتقييم الحاجة لنظارة طبية", "Schedule refraction exam to evaluate glasses need");
      } else if (decimalAcuity >= 0.3) {
        statusLabel = pick(locale, "ضعف إبصار متوسط — يحتاج فحص بصريات", "Moderate Visual Impairment — Optometry Exam Advised");
        statusTone = "warn";
        adviceText = pick(
          locale,
          "فحص عيون قريب لتصحيح الانكسار وفحص الشبكية",
          "Prompt ophthalmology / optometry refraction & retinal check"
        );
      } else {
        statusLabel = pick(locale, "ضعف إبصار ملحوظ — مراجعة طبيب عيون ضرورية", "Marked Visual Reduction — Ophthalmology Consult Required");
        statusTone = "danger";
        adviceText = pick(
          locale,
          "مراجعة عيادة العيون في أقرب وقت لتشخيص السبب بدقة",
          "Consult an ophthalmologist promptly for clinical evaluation"
        );
      }

      const snellenLines = [200, 100, 70, 50, 40, 30, 25, 20, 15];
      const rows = snellenLines.map((d20) => {
        const lineMar = d20 / 20;
        const lineDec = 1 / lineMar;
        const lineLog = Math.log10(lineMar);
        const lineMm = std20LetterMm * lineMar;
        const d6 = (6 * lineMar);
        return [
          `20/${d20}`,
          `6/${d6 % 1 === 0 ? d6.toFixed(0) : d6.toFixed(1)}`,
          fmt(lineDec, locale, 2),
          `${lineLog >= 0 ? "+" : ""}${fmt(lineLog, locale, 2)}`,
          `${fmt(lineMm, locale, 1)} mm`,
        ];
      });

      const pctOfStd = clamp(safeDiv(std20LetterMm, letterMm, 1) * 100, 5, 100);

      return {
        metrics: [
          {
            label: "Snellen Score (US / Metric)",
            value: `${snellen20Str} (${snellen6Str})`,
            highlight: true,
          },
          {
            label: "Decimal Visual Acuity",
            value: `${fmt(decimalAcuity, locale, 2)}`,
          },
          {
            label: "LogMAR Score",
            value: `${logMar >= 0 ? "+" : ""}${fmt(logMar, locale, 2)}`,
          },
          {
            label: "Stroke Angle (MAR)",
            value: `${fmt(mar, locale, 2)} arcmin`,
          },
          {
            label: "20/20 Standard Letter Height at Distance",
            value: `${fmt(std20LetterMm, locale, 1)} mm`,
          },
          {
            label: "Clinical Acuity Classification",
            value: statusLabel,
          },
          {
            label: "Recommended Eye Care Next Step",
            value: adviceText,
          },
        ],
        gauge: {
          value: Number(Math.min(1.5, decimalAcuity).toFixed(2)),
          min: 0.05,
          max: 1.5,
          unit: "Dec",
          statusLabel,
          statusTone,
          zones: [
            { label: pick(locale, "ضعيف", "Severe"), end: 0.3, tone: "danger" },
            { label: pick(locale, "متوسط", "Moderate"), end: 0.5, tone: "warn" },
            { label: pick(locale, "طفيف", "Mild"), end: 1.0, tone: "info" },
            { label: pick(locale, "مثالي", "Optimal"), end: 1.5, tone: "safe" },
          ],
        },
        breakdown: [
          {
            label: "Effective Acuity Match",
            value: pctOfStd,
            color: decimalAcuity >= 1.0 ? "#10b981" : decimalAcuity >= 0.5 ? "#0ea5e9" : "#f59e0b",
          },
          {
            label: "Resolution Gap vs 20/20",
            value: Math.max(0, 100 - pctOfStd),
            color: "#64748b",
          },
        ],
        schedule: {
          headers: ["Snellen (20/x)", "Metric (6/x)", "Decimal Acuity", "LogMAR", "Letter Height"],
          rows,
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 2. Grip Strength, Bone Density & Posture Assessment                      */
  /* ------------------------------------------------------------------------ */
  {
    slug: "grip-bone-density-posture",
    category: "health",
    name: "Grip Strength, Bone Density & Posture Assessment",
    nameAr: "حاسبة قوة القبضة وكثافة العظام وتقييم الوضعية",
    description:
      "Evaluate musculoskeletal vitality with age/sex handgrip strength standards (EWGSOP2 sarcopenia thresholds), osteoporosis lifestyle risk screening, and biomechanical neck-load stress by tilt angle.",
    descriptionAr:
      "قيّم اللياقة العضلية الهيكلية عبر معايير قوة قبضة اليد حسب العمر والجنس (حدود ضعف الكتلة العضلية)، وفحص عوامل خطر هشاشة العظام، وحساب الحمل الفعلي على الفقرات العنقية حسب زاوية ميل الرأس.",
    formula: "Grip Ratio = Grip_kg ÷ Weight_kg | Neck Load ≈ 5 + 22·sin(θ_adj) | Bone Risk & Posture Composite",
    fields: [
      {
        key: "bioSex",
        label: "Biological Sex",
        labelAr: "الجنس",
        type: "select",
        defaultValue: "male",
        options: [
          { value: "male", label: "Male", labelAr: "ذكر" },
          { value: "female", label: "Female", labelAr: "أنثى" },
        ],
      },
      { key: "ageYears", label: "Age (Years)", labelAr: "العمر (بالسنوات)", defaultValue: 38, min: 18, max: 95, step: "1" },
      { key: "gripStrengthKg", label: "Max Handgrip Strength (kg)", labelAr: "أقصى قوة لقبضة اليد (كجم)", defaultValue: 42, min: 5, max: 110, step: "0.5" },
      { key: "bodyWeightKg", label: "Body Weight (kg)", labelAr: "وزن الجسم (كجم)", defaultValue: 75, min: 35, max: 220, step: "0.5" },
      { key: "postureTiltDeg", label: "Forward Head Tilt Angle (°)", labelAr: "زاوية انحناء الرقبة للأمام (°)", defaultValue: 15, min: 0, max: 60, step: "5" },
      {
        key: "boneRiskProfile",
        label: "Bone & Lifestyle Risk Profile",
        labelAr: "عوامل صحة العظام ونمط الحياة",
        type: "select",
        defaultValue: "optimal",
        options: [
          { value: "optimal", label: "Resistance Exercise + Ca/Vit D Sufficient", labelAr: "نشاط مقاومة منتظم + كالسيوم وفيتامين د كافٍ" },
          { value: "moderate", label: "Sedentary Job / Low Sun Exposure", labelAr: "عمل مكتبي / قلة حركة وتعرض للشمس" },
          { value: "elevated", label: "Family Osteoporosis History / Smoking / Steroids", labelAr: "تاريخ عائلي للهشاشة / تدخين / كورتيزون" },
        ],
      },
    ],
    examples: [
      {
        slug: "38y-male-active-ergonomic",
        title: "38M · 42 kg Grip · 15° Head Tilt",
        titleAr: "رجل 38 سنة · قبضة 42 كجم · ميل 15°",
        summary: "Strong grip well above the 27 kg EWGSOP2 cutoff, low bone risk, and moderate 12 kg neck load.",
        summaryAr: "قوة قبضة ممتازة أعلى من الحد المرجعي مع خطر منخفض للهشاشة وحمل رقبي 12 كجم.",
        inputs: { bioSex: "male", ageYears: 38, gripStrengthKg: 42, bodyWeightKg: 75, postureTiltDeg: 15, boneRiskProfile: "optimal" },
      },
      {
        slug: "62y-female-osteopenia-check",
        title: "62F · 17 kg Grip · 30° Head Tilt",
        titleAr: "سيدة 62 سنة · قبضة 17 كجم · ميل 30°",
        summary: "Borderline grip strength + postmenopausal age + elevated neck load warranting DEXA & resistance plan.",
        summaryAr: "قبضة قريبة من الحد الحرج مع حمل عنقي مرتفع يستدعي فحص كثافة عظام DEXA وتقوية العضلات.",
        inputs: { bioSex: "female", ageYears: 62, gripStrengthKg: 17, bodyWeightKg: 62, postureTiltDeg: 30, boneRiskProfile: "moderate" },
      },
    ],
    compute: (v, locale) => {
      const isFemale = String(v.bioSex || "male") === "female";
      const age = clamp(num(v.ageYears, 38), 18, 95);
      const gripKg = clamp(num(v.gripStrengthKg, 42), 5, 110);
      const weightKg = clamp(num(v.bodyWeightKg, 75), 35, 220);
      const tiltDeg = clamp(num(v.postureTiltDeg, 15), 0, 60);
      const profile = String(v.boneRiskProfile || "optimal");

      // EWGSOP2 sarcopenia thresholds & normative expected median adjusted for age
      const ewgsopCutoff = isFemale ? 16 : 27;
      const baseMedian = isFemale ? 29 : 46;
      const agePenalty = Math.max(0, age - 35) * (isFemale ? 0.22 : 0.34);
      const expectedGrip = Math.max(ewgsopCutoff + 2, baseMedian - agePenalty);
      const gripRelToNorm = safeDiv(gripKg, expectedGrip, 1);
      const gripToWeight = safeDiv(gripKg, weightKg, 0.5);

      const gripSubScore = clamp(Math.round(gripRelToNorm * 78 + (gripKg >= ewgsopCutoff ? 15 : 0)), 10, 100);

      // Hansraj cervical spine biomechanical curve (0°=5 kg, 15°=12 kg, 30°=18 kg, 45°=22 kg, 60°=27 kg)
      const neckLoadKg = 5 + 0.48 * tiltDeg - 0.0018 * tiltDeg * tiltDeg;
      const postureSubScore = clamp(Math.round(100 - tiltDeg * 1.25), 20, 100);

      // Osteoporosis lifestyle + age + low-weight + grip weakness composite
      let bonePenalty = 0;
      if (isFemale && age >= 50) bonePenalty += 18;
      else if (!isFemale && age >= 65) bonePenalty += 15;
      if (profile === "moderate") bonePenalty += 20;
      else if (profile === "elevated") bonePenalty += 38;
      if (weightKg < 55) bonePenalty += 10;
      if (gripKg < ewgsopCutoff) bonePenalty += 18;
      else if (gripRelToNorm < 0.85) bonePenalty += 8;

      const boneProtectionScore = clamp(100 - bonePenalty, 15, 100);
      const compositeScore = clamp(
        Math.round(gripSubScore * 0.4 + boneProtectionScore * 0.35 + postureSubScore * 0.25),
        10,
        100
      );

      let statusLabel: string;
      let statusTone: "safe" | "info" | "warn" | "danger";
      if (compositeScore >= 80) {
        statusLabel = pick(locale, "لياقة عضلية هيكلية ممتازة ووضعية سليمة", "Strong Musculoskeletal & Posture Profile");
        statusTone = "safe";
      } else if (compositeScore >= 64) {
        statusLabel = pick(locale, "مستوى جيد مع فرصة لتحسين الوضعية أو المقاومة", "Good Vitality — Minor Posture/Strength Gains");
        statusTone = "info";
      } else if (compositeScore >= 45) {
        statusLabel = pick(locale, "خطر متوسط — يُنصح بتمارين المقاومة وتصحيح الرقبة", "Moderate Risk — Resistance & Ergonomics Needed");
        statusTone = "warn";
      } else {
        statusLabel = pick(locale, "مؤشر خطر مرتفع للهشاشة أو ضعف الكتلة — فحص طبي", "Elevated Frailty / Bone Risk — DEXA Screening Advised");
        statusTone = "danger";
      }

      const gripEvalText =
        gripKg < ewgsopCutoff
          ? pick(locale, `أقل من حد EWGSOP2 (${ewgsopCutoff} كجم) — احتمال ضعف عضلي`, `Below EWGSOP2 cutoff (${ewgsopCutoff} kg) — Low strength`)
          : gripRelToNorm >= 1.0
            ? pick(locale, "أعلى من متوسط الفئة العمرية (قوي)", "Above age/sex median (Strong)")
            : pick(locale, "ضمن النطاق المقبول لفئتك العمرية", "Within normal functional range");

      const boneTierText =
        boneProtectionScore >= 75
          ? pick(locale, "خطر منخفض للعظام", "Low Osteoporosis Risk")
          : boneProtectionScore >= 50
            ? pick(locale, "خطر متوسط — دعم فيتامين د والمقاومة", "Moderate Risk — Optimize Resistance & Vit D")
            : pick(locale, "خطر مرتفع — يُنصح بفحص كثافة العظام DEXA", "Elevated Risk — Discuss DEXA Bone Scan");

      return {
        metrics: [
          {
            label: "Musculoskeletal Vitality Score",
            value: `${compositeScore} / 100`,
            highlight: true,
          },
          {
            label: "Handgrip Evaluation (EWGSOP2)",
            value: gripEvalText,
          },
          {
            label: "Grip-to-Body-Weight Ratio",
            value: `${fmt(gripToWeight, locale, 2)} (${fmt(gripRelToNorm * 100, locale, 0)}% of norm)`,
          },
          {
            label: "Cervical Neck Spine Load",
            value: `${fmt(neckLoadKg, locale, 1)} kg @ ${fmt(tiltDeg, locale, 0)}°`,
          },
          {
            label: "Bone Density Risk Tier",
            value: boneTierText,
          },
        ],
        gauge: {
          value: compositeScore,
          min: 0,
          max: 100,
          unit: "/ 100",
          statusLabel,
          statusTone,
          zones: [
            { label: pick(locale, "مرتفع", "High Risk"), end: 45, tone: "danger" },
            { label: pick(locale, "متوسط", "Moderate"), end: 64, tone: "warn" },
            { label: pick(locale, "جيد", "Good"), end: 80, tone: "info" },
            { label: pick(locale, "ممتاز", "Strong"), end: 100, tone: "safe" },
          ],
        },
        breakdown: [
          { label: "Grip Strength Index", value: gripSubScore * 0.4, color: "#10b981" },
          { label: "Bone Protection Score", value: boneProtectionScore * 0.35, color: "#0ea5e9" },
          { label: "Posture Alignment", value: postureSubScore * 0.25, color: "#f59e0b" },
        ],
        schedule: {
          headers: ["Neck Tilt Angle", "Cervical Spine Load", "Strain Level", "Ergonomic Action"],
          rows: [
            ["0° (Neutral)", "5.0 kg", pick(locale, "مثالي", "Optimal"), pick(locale, "محاذاة الأذن فوق الكتف", "Ears aligned over shoulders")],
            ["15°", "12.0 kg", pick(locale, "خفيف", "Mild"), pick(locale, "ارفع الشاشة لمستوى العين", "Raise screen to eye level")],
            ["30°", "18.0 kg", pick(locale, "متوسط", "Moderate"), pick(locale, "استراحة حركية كل 30 دقيقة", "Chin-tucks every 30 min")],
            ["45°", "22.0 kg", pick(locale, "مرتفع", "High"), pick(locale, "تقليل استخدام الهاتف بالانحناء", "Stop downward phone hunching")],
            ["60°", "27.0 kg", pick(locale, "حرج", "Severe"), pick(locale, "إجهاد مزمن للغضاريف — صحّح فوراً", "Correct posture immediately")],
          ],
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 3. Allergy Season & Dental Health Score Calculator                       */
  /* ------------------------------------------------------------------------ */
  {
    slug: "allergy-dental-score",
    category: "health",
    name: "Allergy Season & Dental Health Score",
    nameAr: "حاسبة مؤشر موسم الحساسية وصحة الأسنان",
    description:
      "Measure environmental pollen & indoor humidity allergen load alongside preventive dental hygiene score (brushing, flossing, and checkup intervals) with tailored preventive recommendations.",
    descriptionAr:
      "قيّم مستوى التعرض لموسم حبوب اللقاح والرطوبة المنزلية بالتوازي مع درجة العناية الوقائية بالأسنان (التفريش، الخيط الطبي، ومواعيد تنظيف الجير)، مع جدول تدقيق وقائي شامل.",
    formula: "Allergy Risk = PollenFactor + HumidityRisk + PeakExposure | Dental Score = Brush + Floss + Checkup",
    fields: [
      {
        key: "pollenLevel",
        label: "Ambient Pollen / Dust Index",
        labelAr: "مستوى حبوب اللقاح والغبار الخارجي",
        type: "select",
        defaultValue: "moderate",
        options: [
          { value: "low", label: "Low (Calm Air)", labelAr: "منخفض (جو صافٍ)" },
          { value: "moderate", label: "Moderate (Seasonal)", labelAr: "متوسط (موسمي)" },
          { value: "high", label: "High (Peak Spring/Dust)", labelAr: "مرتفع (ذروة الموسم)" },
          { value: "very_high", label: "Very High (Severe Storm/Pollen)", labelAr: "مرتفع جداً (عاصفة/ذروة شديدة)" },
        ],
      },
      { key: "indoorHumidityPct", label: "Indoor Relative Humidity (%)", labelAr: "نسبة الرطوبة داخل المنزل (%)", defaultValue: 48, min: 20, max: 90, step: "1" },
      { key: "outdoorPeakHours", label: "Peak Outdoor Hours (hrs/day)", labelAr: "ساعات التواجد بالخارج وقت الذروة", defaultValue: 2, min: 0, max: 12, step: "0.5" },
      {
        key: "brushFreq",
        label: "Daily Toothbrushing Frequency",
        labelAr: "عدد مرات تنظيف الأسنان يومياً",
        type: "select",
        defaultValue: "2",
        options: [
          { value: "1", label: "Once Daily", labelAr: "مرة واحدة يومياً" },
          { value: "2", label: "Twice Daily (ADA Standard)", labelAr: "مرتان يومياً (المعيار الطبي)" },
          { value: "3", label: "After Meals (3× Daily)", labelAr: "بعد الوجبات (3 مرات)" },
        ],
      },
      {
        key: "flossHabit",
        label: "Flossing / Interdental Cleaning",
        labelAr: "استخدام الخيط الطبي بين الأسنان",
        type: "select",
        defaultValue: "daily",
        options: [
          { value: "daily", label: "Daily (ADA Optimal)", labelAr: "يومياً بانتظام" },
          { value: "sometimes", label: "2–4 Times / Week", labelAr: "2–4 مرات أسبوعياً" },
          { value: "rarely", label: "Rarely / Never", labelAr: "نادراً أو لا أستخدمه" },
        ],
      },
      { key: "dentalCheckupMonths", label: "Months Since Last Dental Cleaning", labelAr: "أشهر منذ آخر زيارة تنظيف أسنان", defaultValue: 6, min: 1, max: 48, step: "1" },
    ],
    examples: [
      {
        slug: "spring-moderate-good-dental",
        title: "Moderate Pollen · 48% Humidity · 2× Brush + Daily Floss",
        titleAr: "لقاح متوسط · رطوبة 48% · تفريش مرتين وخيط يومي",
        summary: "Ideal indoor humidity prevents dust mites, and daily ADA oral habits earn 95/100 dental protection.",
        summaryAr: "رطوبة مثالية تمنع العث والعفن مع عناية فموية ممتازة تمنح 95/100 لوقاية الأسنان.",
        inputs: { pollenLevel: "moderate", indoorHumidityPct: 48, outdoorPeakHours: 2, brushFreq: "2", flossHabit: "daily", dentalCheckupMonths: 6 },
      },
      {
        slug: "high-pollen-missed-checkup",
        title: "High Pollen · 68% Humidity · Rare Floss · 18 mo Checkup",
        titleAr: "لقاح مرتفع · رطوبة 68% · إهمال الخيط · 18 شهراً دون فحص",
        summary: "High allergen triggers plus overdue dental hygiene flags actionable indoor & periodontal steps.",
        summaryAr: "تحفيز حساسية مرتفع مع تأخر زيارة طبيب الأسنان يظهر نقاط التحسين الفورية.",
        inputs: { pollenLevel: "high", indoorHumidityPct: 68, outdoorPeakHours: 4.5, brushFreq: "1", flossHabit: "rarely", dentalCheckupMonths: 18 },
      },
    ],
    compute: (v, locale) => {
      const pollen = String(v.pollenLevel || "moderate");
      const humidity = clamp(num(v.indoorHumidityPct, 48), 20, 90);
      const peakHrs = clamp(num(v.outdoorPeakHours, 2), 0, 12);
      const brush = String(v.brushFreq || "2");
      const floss = String(v.flossHabit || "daily");
      const checkupMo = clamp(num(v.dentalCheckupMonths, 6), 1, 48);

      const pollenRiskMap: Record<string, number> = { low: 12, moderate: 32, high: 52, very_high: 68 };
      const humidityPenalty =
        humidity >= 30 && humidity <= 50 ? 0 : humidity > 50 ? Math.min(25, (humidity - 50) * 0.8) : Math.min(15, (30 - humidity) * 0.9);
      const outdoorPenalty = Math.min(22, peakHrs * 3.2);
      const allergyLoad = clamp(Math.round((pollenRiskMap[pollen] ?? 32) + humidityPenalty + outdoorPenalty), 5, 100);
      const allergyControlScore = clamp(100 - allergyLoad, 5, 100);

      const brushPts = brush === "3" ? 42 : brush === "2" ? 40 : 20;
      const flossPts = floss === "daily" ? 32 : floss === "sometimes" ? 18 : 4;
      const checkupPts = checkupMo <= 6 ? 26 : checkupMo <= 12 ? 18 : checkupMo <= 24 ? 9 : 2;
      const dentalScore = clamp(brushPts + flossPts + checkupPts, 10, 100);

      const combinedScore = clamp(Math.round(allergyControlScore * 0.45 + dentalScore * 0.55), 5, 100);

      let statusLabel: string;
      let statusTone: "safe" | "info" | "warn" | "danger";
      if (combinedScore >= 80) {
        statusLabel = pick(locale, "تحكم وقائي ممتاز للحساسية والأسنان", "Optimal Allergy & Oral Preventive Health");
        statusTone = "safe";
      } else if (combinedScore >= 64) {
        statusLabel = pick(locale, "توازن جيد مع نقاط بسيطة للتحسين", "Good Preventive Routine — Minor Upgrades");
        statusTone = "info";
      } else if (combinedScore >= 45) {
        statusLabel = pick(locale, "تعرّض متوسط — حسّن التهوية وتنظيف الأسنان", "Moderate Exposure — Strengthen Protection");
        statusTone = "warn";
      } else {
        statusLabel = pick(locale, "خطر مرتفع للتحسس والتهابات اللثة", "High Allergen Strain & Periodontal Risk");
        statusTone = "danger";
      }

      const humidityStatus =
        humidity >= 30 && humidity <= 50
          ? pick(locale, `${fmt(humidity, locale, 0)}% (نطاق مثالي يمنع العث والعفن)`, `${fmt(humidity, locale, 0)}% (Ideal 30–50% — Low Dust Mite)`)
          : humidity > 50
            ? pick(locale, `${fmt(humidity, locale, 0)}% (مرتفعة — بيئة لنمو العث والعفن)`, `${fmt(humidity, locale, 0)}% (High — Mite/Mold Risk)`)
            : pick(locale, `${fmt(humidity, locale, 0)}% (جافة جداً للجيوب الأنفية)`, `${fmt(humidity, locale, 0)}% (Too Dry — Sinus Irritation)`);

      const dentalVisitMsg =
        checkupMo <= 6
          ? pick(locale, "زيارة الفحص والتنظيف محدثة (ممتاز)", "Cleaning & exam up to date")
          : pick(locale, `متأخر منذ ${fmt(checkupMo - 6, locale, 0)} شهر — احجز قريباً`, `Overdue by ${fmt(checkupMo - 6, locale, 0)} mo — Schedule cleaning`);

      return {
        metrics: [
          {
            label: "Combined Preventive Score",
            value: `${combinedScore} / 100`,
            highlight: true,
          },
          {
            label: "Allergy Season Exposure Load",
            value: `${allergyLoad} / 100`,
          },
          {
            label: "Dental Hygiene Score (ADA)",
            value: `${dentalScore} / 100`,
          },
          {
            label: "Indoor Humidity Evaluation",
            value: humidityStatus,
          },
          {
            label: "Next Dental Checkup Status",
            value: dentalVisitMsg,
          },
        ],
        gauge: {
          value: combinedScore,
          min: 0,
          max: 100,
          unit: "/ 100",
          statusLabel,
          statusTone,
          zones: [
            { label: pick(locale, "مرتفع", "High Risk"), end: 45, tone: "danger" },
            { label: pick(locale, "متوسط", "Moderate"), end: 64, tone: "warn" },
            { label: pick(locale, "جيد", "Good"), end: 80, tone: "info" },
            { label: pick(locale, "مثالي", "Optimal"), end: 100, tone: "safe" },
          ],
        },
        breakdown: [
          { label: "Oral Hygiene & Checkups", value: dentalScore * 0.55, color: "#10b981" },
          { label: "Allergen Control Buffer", value: allergyControlScore * 0.45, color: "#0ea5e9" },
        ],
        schedule: {
          headers: ["Preventive Domain", "Your Reading", "Clinical Target", "Action Step"],
          rows: [
            [
              pick(locale, "مؤشر اللقاح والتعرض", "Pollen & Outdoor Exposure"),
              `${fmt(peakHrs, locale, 1)} h`,
              "< 1.5 h peak / HEPA",
              pick(locale, "غسل الأنف بمحلول ملحي وتغيير الملابس", "Saline nasal rinse + shower after outdoors"),
            ],
            [
              pick(locale, "رطوبة المنزل", "Indoor Humidity"),
              `${fmt(humidity, locale, 0)}%`,
              "30% – 50%",
              humidity > 50 ? pick(locale, "تشغيل مزيل الرطوبة", "Use dehumidifier <50%") : pick(locale, "حافظ على التوازن الحالي", "Maintain 30–50% range"),
            ],
            [
              pick(locale, "تفريش الأسنان", "Toothbrushing"),
              `${brush}× / day`,
              "2× × 2 min (Fluoride)",
              pick(locale, "فرشاة ناعمة بزاوية 45° للثة", "Soft bristles at 45° gumline angle"),
            ],
            [
              pick(locale, "الخيط الطبي", "Interdental Flossing"),
              floss === "daily" ? pick(locale, "يومياً", "Daily") : floss === "sometimes" ? pick(locale, "متقطع", "Weekly") : pick(locale, "نادر", "Rare"),
              "1× Daily",
              pick(locale, "تنظيف ما بين الأسنان قبل النوم", "Floss nightly before brushing"),
            ],
            [
              pick(locale, "فحص وتنظيف الجير", "Dental Checkup"),
              `${fmt(checkupMo, locale, 0)} mo`,
              "Every 6 months",
              dentalVisitMsg,
            ],
          ],
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 4. Medical Tourism & Longevity Budget Comparator                         */
  /* ------------------------------------------------------------------------ */
  {
    slug: "medical-tourism-longevity-budget",
    category: "health",
    name: "Medical Tourism & Longevity Budget Comparator",
    nameAr: "مقارن تكاليف السياحة العلاجية وميزانية طول العمر",
    description:
      "Compare realistic medical/dental procedure costs across 7 countries including flights, recovery hotel stays, and contingency buffer, alongside your annual preventive longevity screening budget.",
    descriptionAr:
      "قارن تكاليف الإجراءات الطبية والأسنان بين الدول (شاملاً الطيران والإقامة الفندقية واحتياطي المتابعة) مع تقدير ميزانيتك السنوية للفحوصات الوقائية وطول العمر.",
    formula: "TripTotal = ProcedureCost + TravelStay + 12% PostCare | NetSavings = HomeRef − TripTotal",
    fields: [
      {
        key: "procedureType",
        label: "Medical / Dental Procedure",
        labelAr: "الإجراء الطبي أو السني",
        type: "select",
        defaultValue: "dental_implant",
        options: [
          { value: "dental_implant", label: "Single Dental Implant + Crown", labelAr: "زراعة سن واحد + تاج خزفي" },
          { value: "lasik", label: "Bilateral LASIK Vision Correction", labelAr: "تصحيح النظر بالليزك للعينين" },
          { value: "cardiac_check", label: "Executive Cardiac & Coronary Checkup", labelAr: "فحص القلب الشامل والأوعية الدموية" },
          { value: "knee_ortho", label: "Orthopedic Knee Arthroscopy", labelAr: "منظار جراحي لمفصل الركبة" },
          { value: "hair_transplant", label: "Hair Restoration (3,000 Grafts)", labelAr: "زراعة الشعر (3,000 بصيلة)" },
        ],
      },
      {
        key: "destinationCountry",
        label: "Destination Country",
        labelAr: "الدولة المستهدفة للعلاج",
        type: "select",
        defaultValue: "turkey",
        options: [
          { value: "turkey", label: "Turkey (Istanbul / Ankara)", labelAr: "تركيا (إسطنبول / أنقرة)" },
          { value: "thailand", label: "Thailand (Bangkok)", labelAr: "تايلاند (بانكوك)" },
          { value: "india", label: "India (Delhi / Mumbai)", labelAr: "الهند (دلهي / مومباي)" },
          { value: "uae", label: "UAE (Dubai / Abu Dhabi)", labelAr: "الإمارات (دبي / أبوظبي)" },
          { value: "mexico", label: "Mexico (Monterrey / Cancun)", labelAr: "المكسيك" },
          { value: "germany", label: "Germany (Munich / Berlin)", labelAr: "ألمانيا" },
        ],
      },
      { key: "travelStayUsd", label: "Flights & Recovery Stay (USD eq.)", labelAr: "تكلفة الطيران والإقامة (بالدولار)", defaultValue: 1350, min: 0, max: 15000, step: "50" },
      { key: "recoveryDays", label: "Recovery Stay Duration (Days)", labelAr: "أيام الإقامة والتعافي", defaultValue: 7, min: 1, max: 30, step: "1" },
      {
        key: "annualLongevityTier",
        label: "Annual Preventive Longevity Plan",
        labelAr: "خطة الفحوصات الوقائية السنوية",
        type: "select",
        defaultValue: "comprehensive",
        options: [
          { value: "essential", label: "Essential (Blood Panel + Dental + Eye)", labelAr: "أساسية (تحاليل شاملة + أسنان + عيون)" },
          { value: "comprehensive", label: "Comprehensive (+ DEXA + VO2 + Lipoprotein)", labelAr: "شاملة (+ كثافة عظام DEXA + لياقة قلبية)" },
          { value: "executive", label: "Executive (+ Whole-Body Screening + Biomarkers)", labelAr: "تنفيذية متقدمة (+ فحوصات حيوية موسعة)" },
        ],
      },
    ],
    examples: [
      {
        slug: "dental-implant-turkey-comprehensive",
        title: "Dental Implant in Turkey + Comprehensive Longevity",
        titleAr: "زراعة سن في تركيا + خطة وقاية شاملة",
        summary: "Shows ~$2,300 total trip vs $4,500 US reference (~48% savings) plus ~$1,450/yr longevity budget.",
        summaryAr: "توفير قرابة 48% مقارنة بالمرجع مع ميزانية فحوصات وقائية سنوية واضحة.",
        inputs: { procedureType: "dental_implant", destinationCountry: "turkey", travelStayUsd: 1350, recoveryDays: 7, annualLongevityTier: "comprehensive" },
      },
      {
        slug: "lasik-thailand-essential",
        title: "Bilateral LASIK in Thailand + Essential Screening",
        titleAr: "تصحيح النظر بالليزك في تايلاند + خطة أساسية",
        summary: "Compares Bangkok JCI hospital laser vision correction against US baseline costs.",
        summaryAr: "مقارنة تكلفة الليزك الشاملة مع الإقامة ومستوى الوفورات المالي.",
        inputs: { procedureType: "lasik", destinationCountry: "thailand", travelStayUsd: 1650, recoveryDays: 5, annualLongevityTier: "essential" },
      },
    ],
    compute: (v, locale, fxRates, preferredCurrency) => {
      const proc = String(v.procedureType || "dental_implant");
      const dest = String(v.destinationCountry || "turkey");
      const travelUsd = clamp(num(v.travelStayUsd, 1350), 0, 15000);
      const recDays = clamp(num(v.recoveryDays, 7), 1, 30);
      const tier = String(v.annualLongevityTier || "comprehensive");

      // Reference out-of-pocket benchmarks (USD) from JCI-accredited international medical directories
      const costTable: Record<string, { usa: number; turkey: number; thailand: number; india: number; uae: number; mexico: number; germany: number }> = {
        dental_implant: { usa: 4500, turkey: 850, thailand: 1450, india: 750, uae: 2100, mexico: 1150, germany: 2800 },
        lasik: { usa: 4400, turkey: 1350, thailand: 1850, india: 950, uae: 2450, mexico: 1700, germany: 2950 },
        cardiac_check: { usa: 3800, turkey: 950, thailand: 1150, india: 520, uae: 1650, mexico: 1050, germany: 2400 },
        knee_ortho: { usa: 11500, turkey: 4100, thailand: 5200, india: 3200, uae: 6800, mexico: 4600, germany: 7400 },
        hair_transplant: { usa: 11000, turkey: 2600, thailand: 3900, india: 1950, uae: 4800, mexico: 3500, germany: 6500 },
      };

      const rowCosts = costTable[proc] || costTable.dental_implant;
      const homeRefUsd = rowCosts.usa;
      const procUsd = rowCosts[dest as keyof typeof rowCosts] ?? rowCosts.turkey;
      const contingencyUsd = procUsd * 0.12;
      const totalTripUsd = procUsd + travelUsd + contingencyUsd;
      const netSavingsUsd = homeRefUsd - totalTripUsd;
      const savingsPct = safeDiv(netSavingsUsd, homeRefUsd, 0) * 100;

      const longevityUsdMap: Record<string, number> = {
        essential: 580,
        comprehensive: 1450,
        executive: 3200,
      };
      const annualLongevityUsd = longevityUsdMap[tier] ?? 1450;
      const monthlyLongevityUsd = annualLongevityUsd / 12;

      const targetCode = (preferredCurrency || "USD").toUpperCase();
      const rate = fxRates && targetCode !== "USD" && fxRates[targetCode] ? fxRates[targetCode] : 1;
      const money = (usdVal: number) => cur(usdVal * rate, locale, preferredCurrency || "USD");

      let statusLabel: string;
      let statusTone: "safe" | "info" | "warn" | "danger";
      if (savingsPct >= 45) {
        statusLabel = pick(locale, `وفر اقتصادي مرتفع (${fmt(savingsPct, locale, 0)}%) — جدوى قوية`, `Strong Cost Advantage (${fmt(savingsPct, locale, 0)}% Net Savings)`);
        statusTone = "safe";
      } else if (savingsPct >= 20) {
        statusLabel = pick(locale, `وفر مالي جيد (${fmt(savingsPct, locale, 0)}%) — راجع تغطية المتابعة`, `Moderate Savings (${fmt(savingsPct, locale, 0)}%) — Confirm Follow-up`);
        statusTone = "info";
      } else if (savingsPct >= 0) {
        statusLabel = pick(locale, "هامش وفر محدود بعد تكلفة السفر", "Slim Net Margin After Flights & Stay");
        statusTone = "warn";
      } else {
        statusLabel = pick(locale, "التكلفة الإجمالية أعلى من المرجع المحلي", "Total Trip Cost Exceeds Baseline Reference");
        statusTone = "danger";
      }

      const countryLabels: { key: keyof typeof rowCosts; label: string }[] = [
        { key: "turkey", label: pick(locale, "تركيا", "Turkey") },
        { key: "thailand", label: pick(locale, "تايلاند", "Thailand") },
        { key: "india", label: pick(locale, "الهند", "India") },
        { key: "uae", label: pick(locale, "الإمارات", "UAE") },
        { key: "mexico", label: pick(locale, "المكسيك", "Mexico") },
        { key: "germany", label: pick(locale, "ألمانيا", "Germany") },
      ];

      const scheduleRows = countryLabels.map((c) => {
        const cProc = rowCosts[c.key];
        const cCont = cProc * 0.12;
        const cTotal = cProc + travelUsd + cCont;
        const cSavePct = safeDiv(homeRefUsd - cTotal, homeRefUsd, 0) * 100;
        return [
          c.label,
          money(cProc),
          money(cTotal),
          `${cSavePct >= 0 ? "+" : ""}${fmt(cSavePct, locale, 1)}%`,
          `${fmt(recDays, locale, 0)} d`,
        ];
      });

      return {
        metrics: [
          {
            label: "Net Medical Tourism Savings",
            value: `${money(netSavingsUsd)} (${fmt(savingsPct, locale, 1)}%)`,
            highlight: true,
          },
          {
            label: "Estimated Destination Procedure Fee",
            value: money(procUsd),
          },
          {
            label: "Total Trip Cost (Procedure + Stay + 12% Reserve)",
            value: money(totalTripUsd),
          },
          {
            label: "Home Reference Benchmark Cost",
            value: money(homeRefUsd),
          },
          {
            label: "Annual Preventive Longevity Budget",
            value: `${money(annualLongevityUsd)} / yr (${money(monthlyLongevityUsd)} / mo)`,
          },
        ],
        gauge: {
          value: clamp(Math.round(savingsPct), 0, 85),
          min: 0,
          max: 85,
          unit: "%",
          statusLabel,
          statusTone,
          zones: [
            { label: pick(locale, "محدود", "Low"), end: 20, tone: "warn" },
            { label: pick(locale, "جيد", "Good"), end: 45, tone: "info" },
            { label: pick(locale, "مرتفع", "Strong"), end: 85, tone: "safe" },
          ],
        },
        breakdown: [
          { label: "Procedure Fee", value: procUsd, color: "#0ea5e9" },
          { label: "Flights & Recovery Stay", value: travelUsd, color: "#f59e0b" },
          { label: "Post-Care & Contingency (12%)", value: contingencyUsd, color: "#10b981" },
        ],
        schedule: {
          headers: ["Destination", "Procedure Est.", "Total With Travel", "Net Savings %", "Stay"],
          rows: scheduleRows,
        },
      };
    },
  },
];
