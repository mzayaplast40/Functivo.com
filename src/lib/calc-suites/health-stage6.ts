import { type CalculatorDefinition, fmt, num, pct, pick } from "@/lib/calc-suites/types";

export const HEALTH_STAGE6_CALCULATORS: CalculatorDefinition[] = [
  /* ------------------------------------------------------------------------ */
  /* 1. Vitamin D Dosage & Deficiency Calculator (IU / mcg + Lab Level)       */
  /* ------------------------------------------------------------------------ */
  {
    slug: "vitamin-d-dosage-calculator",
    category: "health",
    name: "Vitamin D Dosage & Lab Target Calculator",
    nameAr: "حاسبة جرعة والاحتياج اليومي من فيتامين د",
    description:
      "Estimate daily Vitamin D3 needs (IU & mcg) from age, current 25(OH)D lab level (ng/mL), sun exposure, and body weight, with safe upper limits, food sources, and a clear medical disclaimer.",
    descriptionAr:
      "قدّر احتياجك اليومي من فيتامين د3 (وحدة دولية IU وميكروجرام) حسب العمر ومستوى التحليل المخبري 25(OH)D والتعرض للشمس والوزن، مع الحد الأقصى الآمن وجدول المصادر الغذائية والتنبيه الطبي.",
    formula: "1 mcg = 40 IU | Repletion ≈ (Target − Current ng/mL) × 100 IU/day + Baseline",
    fields: [
      {
        key: "ageTier",
        label: "Age Group",
        labelAr: "الفئة العمرية",
        type: "select",
        defaultValue: "adult",
        options: [
          { value: "child", label: "Child / Teen (1–18 yrs · RDA 600 IU)", labelAr: "طفل / يافع (1–18 سنة · 600 وحدة)" },
          { value: "adult", label: "Adult (19–70 yrs · RDA 600 IU)", labelAr: "بالغ (19–70 سنة · 600 وحدة)" },
          { value: "senior", label: "Older Adult (71+ yrs · RDA 800 IU)", labelAr: "كبار السن (71+ سنة · 800 وحدة)" },
        ],
      },
      { key: "vitDLevel", label: "Current 25(OH)D Lab Level (ng/mL)", labelAr: "مستوى التحليل الحالي 25(OH)D (ng/mL)", defaultValue: 22, min: 4, max: 150, step: "1" },
      {
        key: "sunExposure",
        label: "Daily Midday Sun Exposure",
        labelAr: "التعرض اليومي للشمس",
        type: "select",
        defaultValue: "low",
        options: [
          { value: "minimal", label: "Minimal / Indoors (<10 min)", labelAr: "نادر / داخل المباني (<10 دقائق)" },
          { value: "low", label: "Low (10–15 min/day)", labelAr: "منخفض (10–15 دقيقة)" },
          { value: "moderate", label: "Moderate (20–30 min/day)", labelAr: "متوسط (20–30 دقيقة)" },
          { value: "high", label: "High Outdoors (>30 min/day)", labelAr: "مرتفع (>30 دقيقة)" },
        ],
      },
      { key: "bodyWeightKg", label: "Body Weight (kg)", labelAr: "الوزن (كجم)", defaultValue: 72, min: 15, max: 220, step: "1" },
    ],
    examples: [
      {
        slug: "vitd-insufficient-22",
        title: "Adult · Lab 22 ng/mL (Low Sun)",
        titleAr: "بالغ · تحليل 22 ng/mL (شمس قليلة)",
        summary: "Insufficient level (20–29 ng/mL) — gentle daily support to lift toward 35–40 ng/mL.",
        summaryAr: "نقص طفيف (20–29 ng/mL) — يُقترح دعم يومي للوصول إلى النطاق المثالي 35–40 ng/mL.",
        inputs: { ageTier: "adult", vitDLevel: 22, sunExposure: "low", bodyWeightKg: 72 },
      },
      {
        slug: "vitd-deficient-12",
        title: "Adult · Deficient 12 ng/mL (Indoors)",
        titleAr: "بالغ · نقص واضح 12 ng/mL (قلة شمس)",
        summary: "Clear deficiency (<20 ng/mL) — consult a doctor for supervised therapeutic dosing.",
        summaryAr: "نقص واضح (<20 ng/mL) — يُنصح باستشارة الطبيب لتحديد الجرعة العلاجية المناسبة.",
        inputs: { ageTier: "adult", vitDLevel: 12, sunExposure: "minimal", bodyWeightKg: 78 },
      },
    ],
    compute: (v, locale) => {
      const ageTier = String(v.ageTier || "adult");
      const lab = Math.max(4, Math.min(150, num(v.vitDLevel, 22)));
      const sun = String(v.sunExposure || "low");
      const wKg = Math.max(15, num(v.bodyWeightKg, 72));

      const rdaIu = ageTier === "senior" ? 800 : 600;
      const ulIu = 4000;
      const sunBonusIu: Record<string, number> = {
        minimal: 600,
        low: 400,
        moderate: 100,
        high: 0,
      };
      const weightFactor = wKg > 95 ? 1.25 : wKg > 80 ? 1.1 : 1.0;

      // Maintenance target: Endocrine Society/NIH general adult target ~35 ng/mL
      const targetNg = 35;
      const gapNg = Math.max(0, targetNg - lab);
      const estimatedDailyIu = Math.round(((rdaIu + (sunBonusIu[sun] ?? 400) + gapNg * 90) * weightFactor) / 100) * 100;
      const safeSuggestedIu = lab >= 50 ? Math.min(rdaIu, 600) : Math.min(ulIu, Math.max(rdaIu, estimatedDailyIu));
      const suggestedMcg = safeSuggestedIu / 40;
      const exceedsUl = estimatedDailyIu > ulIu && lab < 30;
      const weeksToTarget = gapNg <= 0 ? 0 : Math.max(4, Math.round(gapNg * 0.7));

      let statusLabel: string;
      let statusTone: "safe" | "warn" | "danger" | "info";
      if (lab < 20) {
        statusLabel = pick(locale, "نقص فيتامين د (<20) — راجع الطبيب", "Deficient (<20 ng/mL)");
        statusTone = "danger";
      } else if (lab < 30) {
        statusLabel = pick(locale, "غير كافٍ (20–29 ng/mL)", "Insufficient (20–29 ng/mL)");
        statusTone = "warn";
      } else if (lab <= 50) {
        statusLabel = pick(locale, "مستوى مثالي وآمن (30–50)", "Optimal Range (30–50 ng/mL)");
        statusTone = "safe";
      } else {
        statusLabel = pick(locale, "مرتفع — تجنب المكملات الزائدة", "High (>50 ng/mL) — Review Dose");
        statusTone = "info";
      }

      return {
        metrics: [
          { label: "Estimated Daily Need (IU)", value: `${fmt(safeSuggestedIu, locale, 0)} IU/day`, highlight: true },
          { label: "Equivalent Micrograms", value: `${fmt(suggestedMcg, locale, 1)} mcg/day` },
          { label: "Lab Status (25(OH)D)", value: statusLabel },
          { label: "NIH Safe Upper Limit (UL)", value: `${fmt(ulIu, locale, 0)} IU/day (100 mcg)` },
          {
            label: "Est. Time to 35 ng/mL",
            value:
              weeksToTarget === 0
                ? pick(locale, "وصلت للنطاق المثالي ✓", "At Optimal Target ✓")
                : exceedsUl
                ? pick(locale, "استشر الطبيب للجرعة العلاجية", "Consult Doctor for Repletion")
                : `~${weeksToTarget} ${pick(locale, "أسابيع", "weeks")}`,
          },
          { label: "Medical Reminder", value: pick(locale, "لا تتجاوز 4,000 وحدة دون طبيب", "Do not exceed 4,000 IU unsupervised") },
        ],
        breakdown: [
          { label: "NIH Baseline RDA (IU)", value: rdaIu, color: "#0ea5e9" },
          { label: "Sun & Lab Adjustment (IU)", value: Math.max(0, safeSuggestedIu - rdaIu), color: "#f59e0b" },
        ],
        gauge: {
          value: Math.round(lab),
          min: 5,
          max: 80,
          unit: "ng/mL",
          statusLabel,
          statusTone,
          zones: [
            { label: pick(locale, "نقص", "Deficient"), end: 20, tone: "danger" },
            { label: pick(locale, "غير كافٍ", "Low"), end: 30, tone: "warn" },
            { label: pick(locale, "مثالي", "Optimal"), end: 50, tone: "safe" },
            { label: pick(locale, "مرتفع", "High"), end: 80, tone: "info" },
          ],
        },
        schedule: {
          headers: ["Food Source", "Serving Size", "Vitamin D (IU)", "% Daily Value"],
          rows: [
            [pick(locale, "زيت كبد الحوت", "Cod Liver Oil"), "1 tbsp (15 ml)", "1,360 IU", "170%"],
            [pick(locale, "سمك السلمون المطبوخ", "Cooked Salmon"), "100 g", "570 IU", "71%"],
            [pick(locale, "السردين المعلّب", "Canned Sardines"), "100 g", "270 IU", "34%"],
            [pick(locale, "حليب مدعّم بفيتامين د", "Fortified Milk"), "1 cup (240 ml)", "115 IU", "14%"],
            [pick(locale, "صفار بيضة كبيرة", "Large Egg Yolk"), "1 egg", "44 IU", "6%"],
          ],
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 2. Iron Intake & Anemia Risk Calculator (NIH DRI + Vegetarian 1.8x)      */
  /* ------------------------------------------------------------------------ */
  {
    slug: "iron-intake-anemia-risk",
    category: "health",
    name: "Iron Intake & Anemia Risk Screener",
    nameAr: "حاسبة الحديد وتقييم خطر فقر الدم",
    description:
      "Calculate your adjusted daily iron requirement (mg) by age, sex, pregnancy, and diet type (1.8× factor for plant-based non-heme iron), with optional hemoglobin anemia screening and food sources.",
    descriptionAr:
      "احسب احتياجك اليومي من الحديد (ملجم) حسب العمر والجنس والحمل ونوع النظام الغذائي (نباتي/متنوع)، مع فحص مؤشر الهيموجلوبين لخطر فقر الدم وجدول أغنى المصادر الغذائية.",
    formula: "Target (mg) = NIH Life-Stage DRI × (1.8 if Plant-Based Diet)",
    fields: [
      {
        key: "ironProfile",
        label: "Age & Life Stage",
        labelAr: "العمر والحالة الفسيولوجية",
        type: "select",
        defaultValue: "female-19-50",
        options: [
          { value: "male-adult", label: "Adult Male 19+ yrs (8 mg)", labelAr: "رجل بالغ 19+ سنة (8 ملجم)" },
          { value: "female-19-50", label: "Adult Female 19–50 yrs (18 mg)", labelAr: "امرأة بالغة 19–50 سنة (18 ملجم)" },
          { value: "female-51+", label: "Adult Female 51+ yrs (8 mg)", labelAr: "امرأة 51+ سنة (8 ملجم)" },
          { value: "pregnant", label: "Pregnancy (27 mg)", labelAr: "فترة الحمل (27 ملجم)" },
          { value: "lactation", label: "Breastfeeding (9 mg)", labelAr: "الرضاعة الطبيعية (9 ملجم)" },
          { value: "teen-female", label: "Teen Girl 14–18 yrs (15 mg)", labelAr: "فتاة يافعة 14–18 سنة (15 ملجم)" },
          { value: "teen-male", label: "Teen Boy 14–18 yrs (11 mg)", labelAr: "فتى يافع 14–18 سنة (11 ملجم)" },
        ],
      },
      {
        key: "dietType",
        label: "Dietary Iron Source",
        labelAr: "مصدر الحديد في نظامك",
        type: "select",
        defaultValue: "omnivore",
        options: [
          { value: "omnivore", label: "Omnivore (Heme + Non-Heme · 1.0×)", labelAr: "متنوع (حيواني ونباتي · 1.0×)" },
          { value: "vegetarian", label: "Vegetarian / Vegan (Non-Heme · 1.8×)", labelAr: "نباتي بالكامل (1.8×)" },
        ],
      },
      { key: "currentIronMg", label: "Current Daily Iron Intake (mg)", labelAr: "استهلاكك اليومي الحالي (ملجم)", defaultValue: 13, min: 0, max: 100, step: "0.5" },
      { key: "hemoglobinGdl", label: "Hemoglobin Lab (g/dL · 0 = skip)", labelAr: "تحليل الهيموجلوبين (g/dL · 0 لتجاهل)", defaultValue: 12.6, min: 0, max: 20, step: "0.1" },
    ],
    examples: [
      {
        slug: "woman-19-50-iron",
        title: "Woman 19–50 · 13 mg Intake",
        titleAr: "امرأة 19–50 سنة · 13 ملجم حديد",
        summary: "Below the 18 mg NIH target (72% adequacy) — focus on iron + Vitamin C pairing.",
        summaryAr: "أقل من هدف NIH البالغ 18 ملجم (72%) — يُنصح بدمج الحديد مع فيتامين C.",
        inputs: { ironProfile: "female-19-50", dietType: "omnivore", currentIronMg: 13, hemoglobinGdl: 12.6 },
      },
      {
        slug: "pregnant-iron-27mg",
        title: "Pregnancy · 27 mg Target Check",
        titleAr: "فترة الحمل · فحص هدف 27 ملجم",
        summary: "Highlights elevated fetal blood-volume iron needs and medical screening reminder.",
        summaryAr: "يوضح ارتفاع احتياج الحديد خلال الحمل وضرورة متابعة التحليل مع الطبيب.",
        inputs: { ironProfile: "pregnant", dietType: "omnivore", currentIronMg: 18, hemoglobinGdl: 11.4 },
      },
    ],
    compute: (v, locale) => {
      const profile = String(v.ironProfile || "female-19-50");
      const veg = String(v.dietType || "omnivore") === "vegetarian";
      const intake = Math.max(0, num(v.currentIronMg, 13));
      const hb = Math.max(0, num(v.hemoglobinGdl, 0));

      const baseDriMap: Record<string, number> = {
        "male-adult": 8,
        "female-19-50": 18,
        "female-51+": 8,
        pregnant: 27,
        lactation: 9,
        "teen-female": 15,
        "teen-male": 11,
      };
      const hbCutoffMap: Record<string, number> = {
        "male-adult": 13.0,
        "female-19-50": 12.0,
        "female-51+": 12.0,
        pregnant: 11.0,
        lactation: 12.0,
        "teen-female": 12.0,
        "teen-male": 13.0,
      };

      const baseDri = baseDriMap[profile] ?? 18;
      const targetMg = veg ? Number((baseDri * 1.8).toFixed(1)) : baseDri;
      const ulMg = 45;
      const adequacyPct = (intake / targetMg) * 100;
      const gapMg = targetMg - intake;
      const hbCutoff = hbCutoffMap[profile] ?? 12.0;
      const hbLow = hb > 0 && hb < hbCutoff;

      let statusLabel: string;
      let statusTone: "safe" | "warn" | "danger";
      if (intake > ulMg) {
        statusLabel = pick(locale, "تجاوز الحد الأقصى الآمن (45 ملجم)!", "Exceeds Safe UL (>45 mg/day)");
        statusTone = "danger";
      } else if (hbLow || adequacyPct < 60) {
        statusLabel = pick(locale, "خطر فقر دم مرتفع — استشر طبيباً", "Elevated Anemia Risk");
        statusTone = "danger";
      } else if (adequacyPct < 90) {
        statusLabel = pick(locale, "نقص جزئي — حسّن المصادر + فيتامين C", "Below Target — Boost Intake");
        statusTone = "warn";
      } else {
        statusLabel = pick(locale, "كفاية يومية ممتازة وآمنة", "Optimal Safe Iron Intake");
        statusTone = "safe";
      }

      const hbText =
        hb === 0
          ? pick(locale, "غير مدخل", "Not provided")
          : hbLow
          ? `${fmt(hb, locale, 1)} g/dL (${pick(locale, "منخفض <", "Low <")}${hbCutoff})`
          : `${fmt(hb, locale, 1)} g/dL (${pick(locale, "طبيعي ≥", "Normal ≥")}${hbCutoff})`;

      return {
        metrics: [
          { label: "Adjusted Daily Iron Target", value: `${fmt(targetMg, locale, 1)} mg/day`, highlight: true },
          { label: "Iron Intake Adequacy", value: pct(Math.min(180, adequacyPct), locale, 0) },
          { label: "Gap vs. Target", value: gapMg > 0 ? `−${fmt(gapMg, locale, 1)} mg needed` : `+${fmt(Math.abs(gapMg), locale, 1)} mg above` },
          { label: "Hemoglobin Screening", value: hbText },
          { label: "NIH Safe Upper Limit (UL)", value: `${ulMg} mg/day` },
          { label: "Medical Reminder", value: pick(locale, "لا تتناول حبوب حديد دون تحليل", "Confirm deficiency via lab first") },
        ],
        breakdown: [
          { label: "Your Daily Iron (mg)", value: Number(intake.toFixed(1)), color: statusTone === "safe" ? "#10b981" : statusTone === "warn" ? "#f59e0b" : "#ef4444" },
          { label: "Remaining to Target (mg)", value: Math.max(0, Number(gapMg.toFixed(1))), color: "#64748b" },
        ],
        gauge: {
          value: Math.min(130, Math.round(adequacyPct)),
          min: 0,
          max: 130,
          unit: "%",
          statusLabel,
          statusTone,
          zones: [
            { label: pick(locale, "نقص", "Risk"), end: 60, tone: "danger" },
            { label: pick(locale, "أقل من الهدف", "Low"), end: 89, tone: "warn" },
            { label: pick(locale, "ممتاز", "Optimal"), end: 130, tone: "safe" },
          ],
        },
        schedule: {
          headers: ["Food Source", "Serving Size", "Iron (mg)", "Iron Type"],
          rows: [
            [pick(locale, "كبد بقري مطبوخ", "Cooked Beef Liver"), "85 g", "5.2 mg", pick(locale, "هيم (امتصاص عالٍ)", "Heme (High)")],
            [pick(locale, "عدس مطبوخ", "Cooked Lentils"), "1 cup", "6.6 mg", pick(locale, "غير هيم (+ فيتامين C)", "Non-heme (+ Vit C)")],
            [pick(locale, "سبانخ مطبوخة", "Cooked Spinach"), "1 cup", "6.4 mg", pick(locale, "غير هيم (+ فيتامين C)", "Non-heme (+ Vit C)")],
            [pick(locale, "لحم بقري قليل الدهن", "Lean Beef"), "85 g", "2.5 mg", pick(locale, "هيم (امتصاص عالٍ)", "Heme (High)")],
            [pick(locale, "بذور اليقطين", "Pumpkin Seeds"), "28 g", "2.5 mg", pick(locale, "غير هيم", "Non-heme")],
          ],
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 3. Calcium & Magnesium Balance Calculator (Bone & Muscle Health)         */
  /* ------------------------------------------------------------------------ */
  {
    slug: "calcium-magnesium-calculator",
    category: "health",
    name: "Calcium & Magnesium Balance Calculator",
    nameAr: "حاسبة الاحتياج اليومي من الكالسيوم والمغنيسيوم",
    description:
      "Balance daily Calcium and Magnesium for stronger bones, nerve function, and muscle recovery with NIH age/sex targets, optimal Ca:Mg ratio (≈2:1), and rich food sources.",
    descriptionAr:
      "احسب احتياجك اليومي المتوازن من الكالسيوم والمغنيسيوم لصحة العظام والعضلات وفق معايير NIH مع فحص نسبة Ca:Mg المثالية (~2:1) وجدول أبرز المصادر الغذائية.",
    formula: "Ca:Mg Ratio = Daily Calcium (mg) ÷ Daily Magnesium (mg) | Ideal ~2.0–2.5",
    fields: [
      {
        key: "boneProfile",
        label: "Age & Sex Profile",
        labelAr: "الفئة العمرية والجنس",
        type: "select",
        defaultValue: "adult-m",
        options: [
          { value: "teen", label: "Teen 9–18 yrs (Ca 1,300 mg)", labelAr: "يافع 9–18 سنة (Ca 1,300)" },
          { value: "adult-m", label: "Adult Male 19–70 yrs (Ca 1,000 / Mg 420)", labelAr: "رجل 19–70 سنة (Ca 1,000 / Mg 420)" },
          { value: "adult-f", label: "Adult Female 19–50 yrs (Ca 1,000 / Mg 320)", labelAr: "امرأة 19–50 سنة (Ca 1,000 / Mg 320)" },
          { value: "senior-f", label: "Woman 51+ / Man 71+ (Ca 1,200 mg)", labelAr: "امرأة 51+ / رجل 71+ (Ca 1,200)" },
          { value: "pregnant", label: "Pregnancy / Lactation (Ca 1,000 / Mg 360)", labelAr: "حمل / رضاعة (Ca 1,000 / Mg 360)" },
        ],
      },
      { key: "calciumMg", label: "Daily Calcium Intake (mg)", labelAr: "استهلاك الكالسيوم اليومي (ملجم)", defaultValue: 850, min: 0, max: 3500, step: "25" },
      { key: "magnesiumMg", label: "Daily Magnesium Intake (mg)", labelAr: "استهلاك المغنيسيوم اليومي (ملجم)", defaultValue: 330, min: 0, max: 1500, step: "10" },
    ],
    examples: [
      {
        slug: "balanced-ca-mg",
        title: "Balanced Adult (850 mg Ca / 330 mg Mg)",
        titleAr: "بالغ متوازن (850 كالسيوم / 330 مغنيسيوم)",
        summary: "Healthy 2.6:1 Ca:Mg ratio — adding a handful of almonds/yogurt reaches 100%.",
        summaryAr: "نسبة 2.6:1 متوازنة؛ إضافة حصة زبادي ومكسرات تكمل 100% من الهدف.",
        inputs: { boneProfile: "adult-m", calciumMg: 850, magnesiumMg: 330 },
      },
      {
        slug: "bone-support-51plus",
        title: "Woman 51+ · Bone Support Check",
        titleAr: "امرأة 51+ سنة · دعم كثافة العظام",
        summary: "Elevated 1,200 mg Calcium target with Vitamin D pairing recommendation.",
        summaryAr: "يرتفع هدف الكالسيوم إلى 1,200 ملجم لدعم العظام مع التوصية بفيتامين د.",
        inputs: { boneProfile: "senior-f", calciumMg: 700, magnesiumMg: 240 },
      },
    ],
    compute: (v, locale) => {
      const profile = String(v.boneProfile || "adult-m");
      const ca = Math.max(0, num(v.calciumMg, 850));
      const mg = Math.max(10, num(v.magnesiumMg, 330));

      const targetMap: Record<string, { ca: number; mg: number; ulCa: number }> = {
        teen: { ca: 1300, mg: 380, ulCa: 3000 },
        "adult-m": { ca: 1000, mg: 420, ulCa: 2500 },
        "adult-f": { ca: 1000, mg: 320, ulCa: 2500 },
        "senior-f": { ca: 1200, mg: 320, ulCa: 2000 },
        pregnant: { ca: 1000, mg: 360, ulCa: 2500 },
      };
      const t = targetMap[profile] ?? targetMap["adult-m"];
      const caPct = (ca / t.ca) * 100;
      const mgPct = (mg / t.mg) * 100;
      const ratio = ca / mg;

      let statusLabel: string;
      let statusTone: "safe" | "warn" | "danger";
      if (ca > t.ulCa) {
        statusLabel = pick(locale, "كالسيوم أعلى من الحد الآمن!", "Calcium Above Safe UL");
        statusTone = "danger";
      } else if (ratio >= 1.7 && ratio <= 2.9 && caPct >= 75 && mgPct >= 75) {
        statusLabel = pick(locale, "توازن مثالي للعظام والعضلات", "Optimal Bone & Muscle Balance");
        statusTone = "safe";
      } else if (ratio > 3.5 || mgPct < 60 || caPct < 60) {
        statusLabel = pick(locale, "نقص أو خلل في نسبة Ca:Mg", "Imbalanced — Adjust Intake");
        statusTone = "danger";
      } else {
        statusLabel = pick(locale, "جيد — قابل للتحسين الغذائي", "Fair — Close to Target");
        statusTone = "warn";
      }

      return {
        metrics: [
          { label: "Calcium-to-Magnesium Ratio", value: `${fmt(ratio, locale, 2)} : 1`, highlight: true },
          { label: "Calcium Target & Adequacy", value: `${fmt(ca, locale, 0)} / ${fmt(t.ca, locale, 0)} mg (${pct(caPct, locale, 0)})` },
          { label: "Magnesium Target & Adequacy", value: `${fmt(mg, locale, 0)} / ${fmt(t.mg, locale, 0)} mg (${pct(mgPct, locale, 0)})` },
          { label: "Ideal Ratio Window", value: "2.0 – 2.5 : 1" },
          { label: "Safe Calcium Upper Limit", value: `${fmt(t.ulCa, locale, 0)} mg/day` },
          { label: "Supplement Mg Limit (NIH)", value: "350 mg/day (from pills)" },
        ],
        breakdown: [
          { label: "Calcium (mg)", value: Math.round(ca), color: "#0ea5e9" },
          { label: "Magnesium (mg)", value: Math.round(mg), color: "#8b5cf6" },
        ],
        gauge: {
          value: Number(Math.min(5, Math.max(0.5, ratio)).toFixed(2)),
          min: 0.5,
          max: 4.5,
          unit: "Ca:Mg",
          statusLabel,
          statusTone,
          zones: [
            { label: pick(locale, "مغنيسيوم عالٍ", "Low Ca:Mg"), end: 1.7, tone: "warn" },
            { label: pick(locale, "مثالي", "Optimal"), end: 2.9, tone: "safe" },
            { label: pick(locale, "كالسيوم مفرط", "High Ca:Mg"), end: 4.5, tone: "danger" },
          ],
        },
        schedule: {
          headers: ["Food Source", "Serving Size", "Calcium (mg)", "Magnesium (mg)"],
          rows: [
            [pick(locale, "زبادي طبيعي", "Plain Yogurt"), "1 cup (245 g)", "300 mg", "29 mg"],
            [pick(locale, "سردين بالعظم", "Sardines (with bones)"), "85 g", "325 mg", "33 mg"],
            [pick(locale, "طحينة / بذور سمسم", "Sesame / Tahini"), "2 tbsp", "130 mg", "64 mg"],
            [pick(locale, "لوز محمص", "Roasted Almonds"), "28 g (handful)", "76 mg", "80 mg"],
            [pick(locale, "بذور اليقطين", "Pumpkin Seeds"), "28 g", "15 mg", "156 mg"],
          ],
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 4. Omega-3 (EPA + DHA) Dosage Calculator                                 */
  /* ------------------------------------------------------------------------ */
  {
    slug: "omega3-epa-dha-calculator",
    category: "health",
    name: "Omega-3 (EPA & DHA) Dosage Calculator",
    nameAr: "حاسبة أحماض أوميغا 3 الدهنية (EPA / DHA)",
    description:
      "Calculate your personalized daily Omega-3 EPA + DHA target (mg) based on body weight, health goal, and weekly fatty fish intake, with capsule gap estimates and marine/plant food sources.",
    descriptionAr:
      "احسب احتياجك اليومي من أحماض أوميغا 3 الأساسية (EPA وDHA بالملجم) حسب الوزن والحالة الصحية وتناول الأسماك الدهنية أسبوعياً، مع جدول المصادر الغذائية والتنبيه الطبي.",
    formula: "Daily EPA+DHA ≈ Weight-Scaled Goal − (Weekly Fish Servings × 1,500 mg ÷ 7)",
    fields: [
      { key: "bodyWeightKg", label: "Body Weight (kg)", labelAr: "الوزن (كجم)", defaultValue: 75, min: 30, max: 200, step: "1" },
      {
        key: "omegaGoal",
        label: "Primary Health Goal",
        labelAr: "الهدف الصحي الرئيسي",
        type: "select",
        defaultValue: "heart",
        options: [
          { value: "heart", label: "General Heart & Wellness (~500 mg)", labelAr: "صحة القلب والعافية العامة" },
          { value: "brain", label: "Brain, Mood & Focus (~1,000 mg)", labelAr: "الدماغ والتركيز والمزاج" },
          { value: "pregnancy", label: "Pregnancy / Fetal DHA (~600–800 mg)", labelAr: "الحمل وتطور الجنين (DHA)" },
          { value: "athlete", label: "Athletic Recovery & Joints (~1,500–2,000 mg)", labelAr: "التعافي الرياضي والمفاصل" },
          { value: "lipids", label: "High Triglycerides (Medical · 2,000+ mg)", labelAr: "الدهون الثلاثية (بإشراف طبي)" },
        ],
      },
      { key: "fishServings", label: "Fatty Fish Servings / Week", labelAr: "حصص الأسماك الدهنية أسبوعياً", defaultValue: 1, min: 0, max: 7, step: "1" },
      { key: "suppEpaDha", label: "Current Supplement EPA+DHA (mg/d)", labelAr: "مكمل أوميغا 3 الحالي (ملجم/يوم)", defaultValue: 0, min: 0, max: 4000, step: "100" },
    ],
    examples: [
      {
        slug: "omega3-heart-1fish",
        title: "75 kg Adult · Heart Health (1 Fish/wk)",
        titleAr: "بالغ 75 كجم · صحة القلب (حصة سمك/أسبوع)",
        summary: "1 fish serving supplies ~215 mg/day; small 300–500 mg supplement closes the gap.",
        summaryAr: "حصة سمك واحدة تغطي ~215 ملجم يومياً والباقي يمكن تعويضه بالسمك أو مكمل خفيف.",
        inputs: { bodyWeightKg: 75, omegaGoal: "heart", fishServings: 1, suppEpaDha: 0 },
      },
      {
        slug: "omega3-athlete-2000",
        title: "82 kg Athlete · Joint & Recovery Support",
        titleAr: "رياضي 82 كجم · دعم التعافي والمفاصل",
        summary: "Targets ~1,600–1,800 mg EPA+DHA with higher EPA anti-inflammatory ratio.",
        summaryAr: "يستهدف ~1,600–1,800 ملجم EPA+DHA مع تركيز أعلى على EPA المضاد للالتهاب.",
        inputs: { bodyWeightKg: 82, omegaGoal: "athlete", fishServings: 2, suppEpaDha: 500 },
      },
    ],
    compute: (v, locale) => {
      const wKg = Math.max(30, num(v.bodyWeightKg, 75));
      const goal = String(v.omegaGoal || "heart");
      const fish = Math.max(0, Math.min(7, num(v.fishServings, 1)));
      const currentSupp = Math.max(0, num(v.suppEpaDha, 0));

      const goalBase: Record<string, { mg: number; epaShare: number }> = {
        heart: { mg: 500, epaShare: 0.55 },
        brain: { mg: 1000, epaShare: 0.45 },
        pregnancy: { mg: 700, epaShare: 0.3 }, // DHA-dominant
        athlete: { mg: 1600, epaShare: 0.65 },
        lipids: { mg: 2500, epaShare: 0.6 },
      };

      const cfg = goalBase[goal] ?? goalBase.heart;
      const wScale = Math.min(1.3, Math.max(0.8, wKg / 75));
      const targetMg = Math.round((cfg.mg * wScale) / 50) * 50;
      const epaMg = Math.round(targetMg * cfg.epaShare);
      const dhaMg = targetMg - epaMg;

      const fishDailyMg = Math.round((fish * 1500) / 7);
      const totalCurrentMg = fishDailyMg + currentSupp;
      const gapMg = Math.max(0, targetMg - totalCurrentMg);
      const stdCapsules = gapMg > 0 ? Math.ceil(gapMg / 500) : 0;

      let statusLabel: string;
      let statusTone: "safe" | "warn" | "info";
      if (totalCurrentMg >= 3000 && goal !== "lipids") {
        statusLabel = pick(locale, "مرتفع — لا تتجاوز 3,000 ملجم دون طبيب", "High (>3,000 mg) — Doctor Review");
        statusTone = "warn";
      } else if (gapMg === 0) {
        statusLabel = pick(locale, "تغطية ممتازة لهدف أوميغا 3 ✓", "Goal Fully Met ✓");
        statusTone = "safe";
      } else if (totalCurrentMg >= targetMg * 0.5) {
        statusLabel = pick(locale, "قريب من الهدف (زد حصة سمك أو مكمل)", "Partial — Close the Gap");
        statusTone = "info";
      } else {
        statusLabel = pick(locale, "منخفض — يُنصح بزيادة الأسماك الدهنية", "Low — Add Fatty Fish / EPA+DHA");
        statusTone = "warn";
      }

      return {
        metrics: [
          { label: "Daily EPA + DHA Target", value: `${fmt(targetMg, locale, 0)} mg/day`, highlight: true },
          { label: "Recommended Split (EPA / DHA)", value: `${fmt(epaMg, locale, 0)} / ${fmt(dhaMg, locale, 0)} mg` },
          { label: "From Weekly Fatty Fish", value: `~${fmt(fishDailyMg, locale, 0)} mg/day` },
          { label: "Daily Gap to Close", value: gapMg === 0 ? "0 mg ✓" : `${fmt(gapMg, locale, 0)} mg (~${stdCapsules} cap)` },
          { label: "FDA/EFSA Safe Daily Cap", value: "3,000 mg (EPA+DHA)" },
          { label: "Medical Reminder", value: pick(locale, "استشر الطبيب مع مميعات الدم", "Check with MD if on blood thinners") },
        ],
        breakdown: [
          { label: "From Fish (mg/d)", value: Math.max(0, fishDailyMg), color: "#0ea5e9" },
          { label: "From Supplement (mg/d)", value: Math.max(0, Math.round(currentSupp)), color: "#10b981" },
          { label: "Remaining Gap (mg/d)", value: Math.max(0, gapMg), color: "#f59e0b" },
        ],
        gauge: {
          value: Math.min(3500, totalCurrentMg),
          min: 0,
          max: 3500,
          unit: "mg",
          statusLabel,
          statusTone,
          zones: [
            { label: pick(locale, "قليل", "Low"), end: Math.max(250, Math.round(targetMg * 0.5)), tone: "warn" },
            { label: pick(locale, "مثالي", "Target"), end: 3000, tone: "safe" },
            { label: pick(locale, "مرتفع", "High"), end: 3500, tone: "info" },
          ],
        },
        schedule: {
          headers: ["Food Source", "Serving Size", "Omega-3 Amount", "Type"],
          rows: [
            [pick(locale, "سمك الماكريل", "Mackerel"), "100 g", "~2,500 mg", "EPA + DHA"],
            [pick(locale, "سمك السلمون البري/المطهو", "Salmon"), "100 g", "~1,800 mg", "EPA + DHA"],
            [pick(locale, "السردين المعلب", "Sardines"), "100 g", "~1,400 mg", "EPA + DHA"],
            [pick(locale, "بذور الشيا", "Chia Seeds"), "28 g (2 tbsp)", "~5,000 mg", pick(locale, "ALA نباتي (~5–10% تحويل)", "Plant ALA")],
            [pick(locale, "الجوز (عين الجمل)", "Walnuts"), "28 g", "~2,570 mg", pick(locale, "ALA نباتي", "Plant ALA")],
          ],
        },
      };
    },
  },
];
