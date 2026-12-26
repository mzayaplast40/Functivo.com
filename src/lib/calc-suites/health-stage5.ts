import { type CalculatorDefinition, fmt, num, pct, pick } from "@/lib/calc-suites/types";

type BloodType = "O-" | "O+" | "A-" | "A+" | "B-" | "B+" | "AB-" | "AB+";

const BLOOD_PROFILES: Record<
  BloodType,
  {
    canDonateRbc: BloodType[];
    canReceiveRbc: BloodType[];
    canDonatePlasma: BloodType[];
    canReceivePlasma: BloodType[];
    globalPct: number;
    badgeAr: string;
    badgeEn: string;
  }
> = {
  "O-": {
    canDonateRbc: ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],
    canReceiveRbc: ["O-"],
    canDonatePlasma: ["O-"],
    canReceivePlasma: ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],
    globalPct: 7,
    badgeAr: "مانح عام لخلايا الدم الحمراء (طوارئ)",
    badgeEn: "Universal Red Cell Donor",
  },
  "O+": {
    canDonateRbc: ["O+", "A+", "B+", "AB+"],
    canReceiveRbc: ["O-", "O+"],
    canDonatePlasma: ["O-", "O+"],
    canReceivePlasma: ["O+", "A+", "B+", "AB+"],
    globalPct: 38,
    badgeAr: "الفصيلة الأكثر شيوعاً عالمياً",
    badgeEn: "Most Common Blood Type",
  },
  "A-": {
    canDonateRbc: ["A-", "A+", "AB-", "AB+"],
    canReceiveRbc: ["O-", "A-"],
    canDonatePlasma: ["O-", "A-"],
    canReceivePlasma: ["A-", "A+", "AB-", "AB+"],
    globalPct: 6,
    badgeAr: "نادرة نسبياً ومهمة للصفائح والبلازما",
    badgeEn: "Rare — Key Platelet Donor",
  },
  "A+": {
    canDonateRbc: ["A+", "AB+"],
    canReceiveRbc: ["O-", "O+", "A-", "A+"],
    canDonatePlasma: ["O-", "O+", "A-", "A+"],
    canReceivePlasma: ["A+", "AB+"],
    globalPct: 34,
    badgeAr: "ثاني أكثر فصيلة انتشاراً",
    badgeEn: "Second Most Common Type",
  },
  "B-": {
    canDonateRbc: ["B-", "B+", "AB-", "AB+"],
    canReceiveRbc: ["O-", "B-"],
    canDonatePlasma: ["O-", "B-"],
    canReceivePlasma: ["B-", "B+", "AB-", "AB+"],
    globalPct: 2,
    badgeAr: "نادرة جداً — احتياج مرتفع للتبرع",
    badgeEn: "Very Rare — High Demand",
  },
  "B+": {
    canDonateRbc: ["B+", "AB+"],
    canReceiveRbc: ["O-", "O+", "B-", "B+"],
    canDonatePlasma: ["O-", "O+", "B-", "B+"],
    canReceivePlasma: ["B+", "AB+"],
    globalPct: 9,
    badgeAr: "شائعة في آسيا والشرق الأوسط",
    badgeEn: "Common in Asia & MENA",
  },
  "AB-": {
    canDonateRbc: ["AB-", "AB+"],
    canReceiveRbc: ["O-", "A-", "B-", "AB-"],
    canDonatePlasma: ["O-", "A-", "B-", "AB-"],
    canReceivePlasma: ["AB-", "AB+"],
    globalPct: 1,
    badgeAr: "أندر فصيلة دم في العالم (~1%)",
    badgeEn: "Rarest Blood Type (~1%)",
  },
  "AB+": {
    canDonateRbc: ["AB+"],
    canReceiveRbc: ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],
    canDonatePlasma: ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],
    canReceivePlasma: ["AB+"],
    globalPct: 3,
    badgeAr: "مستقبل عام للدم / مانح عام للبلازما",
    badgeEn: "Universal Recipient / Plasma Donor",
  },
};

const ALL_BLOOD_TYPES: BloodType[] = ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"];

export const HEALTH_STAGE5_CALCULATORS: CalculatorDefinition[] = [
  /* ------------------------------------------------------------------------ */
  /* 1. Blood Type Compatibility (ABO + Rh Red Cell & Plasma Matrix)          */
  /* ------------------------------------------------------------------------ */
  {
    slug: "blood-type-compatibility",
    category: "health",
    name: "Blood Type Compatibility (ABO + Rh)",
    nameAr: "حاسبة توافق فصائل الدم للتبرع والنقل",
    description:
      "Interactive ABO & Rh blood transfusion compatibility tool showing exact red blood cell donors, recipients, plasma compatibility, global rarity percentage, and full 8×8 clinical matrix.",
    descriptionAr:
      "أداة تفاعلية شاملة لمعرفة الفصائل المانحة والمستقبلة لكل فصيلة دم (ABO + Rh) سواء لخلايا الدم الحمراء أو البلازما، مع نسبة الندرة العالمية وجدول التوافق الكامل.",
    formula: "Compatible RBC = Donor Antigens (A, B, RhD) ⊆ Recipient Antigens",
    fields: [
      {
        key: "bloodType",
        label: "Your Blood Type (ABO + Rh)",
        labelAr: "فصيلة دمك (ABO + Rh)",
        type: "select",
        defaultValue: "O-",
        options: ALL_BLOOD_TYPES.map((bt) => ({ value: bt, label: bt, labelAr: bt })),
      },
      {
        key: "transfusionMode",
        label: "Blood Component",
        labelAr: "مكوّن الدم المطلوب",
        type: "select",
        defaultValue: "rbc",
        options: [
          { value: "rbc", label: "Red Blood Cells (Whole Blood)", labelAr: "خلايا الدم الحمراء (دم كامل)" },
          { value: "plasma", label: "Plasma (AB Universal Donor)", labelAr: "البلازما (AB مانح عام)" },
        ],
      },
    ],
    examples: [
      {
        slug: "universal-donor-o-neg",
        title: "O− Universal Red Cell Donor",
        titleAr: "فصيلة O− (مانح عام لخلايا الدم)",
        summary: "Can donate red blood cells to all 8 types, but can only receive from O−.",
        summaryAr: "تتبرع بالدم الأحمر لجميع الفصائل الثماني، ولا تستقبل إلا من O−.",
        inputs: { bloodType: "O-", transfusionMode: "rbc" },
      },
      {
        slug: "universal-recipient-ab-pos",
        title: "AB+ Universal Recipient & Plasma Donor",
        titleAr: "فصيلة AB+ (مستقبل عام / مانح بلازما)",
        summary: "Receives red cells from all 8 types and donates plasma to everyone.",
        summaryAr: "تستقبل خلايا الدم الحمراء من جميع الفصائل وتمنح البلازما للجميع.",
        inputs: { bloodType: "AB+", transfusionMode: "plasma" },
      },
    ],
    compute: (v, locale) => {
      const bt = (ALL_BLOOD_TYPES.includes(String(v.bloodType) as BloodType) ? String(v.bloodType) : "O-") as BloodType;
      const mode = String(v.transfusionMode || "rbc") === "plasma" ? "plasma" : "rbc";
      const profile = BLOOD_PROFILES[bt];

      const donors = mode === "rbc" ? profile.canReceiveRbc : profile.canReceivePlasma;
      const recipients = mode === "rbc" ? profile.canDonateRbc : profile.canDonatePlasma;
      const compatPct = (donors.length / 8) * 100;

      const statusTone: "safe" | "warn" | "danger" =
        donors.length >= 6 ? "safe" : donors.length >= 3 ? "warn" : "danger";
      const statusLabel = pick(locale, profile.badgeAr, profile.badgeEn);

      return {
        metrics: [
          { label: "Selected Blood Type", value: bt, highlight: true },
          { label: "Can Receive From", value: donors.join(" · ") },
          { label: "Can Donate To", value: recipients.join(" · ") },
          { label: "Compatible Donor Pool", value: `${donors.length} / 8 (${pct(compatPct, locale, 0)})` },
          { label: "Global Population Share", value: `~${fmt(profile.globalPct, locale, 0)}%` },
          { label: "Clinical Note", value: statusLabel },
        ],
        breakdown: [
          { label: "Compatible Donor Types", value: donors.length, color: "#10b981" },
          { label: "Incompatible Types", value: Math.max(0, 8 - donors.length), color: "#f43f5e" },
        ],
        gauge: {
          value: donors.length,
          min: 0,
          max: 8,
          unit: "/8",
          statusLabel,
          statusTone,
          zones: [
            { label: pick(locale, "محدود", "Limited"), end: 2, tone: "danger" },
            { label: pick(locale, "متوسط", "Moderate"), end: 5, tone: "warn" },
            { label: pick(locale, "واسع", "Broad"), end: 8, tone: "safe" },
          ],
        },
        schedule: {
          headers: ["Blood Type", "Receive From", "Donate To", "Population %"],
          rows: ALL_BLOOD_TYPES.map((t) => {
            const p = BLOOD_PROFILES[t];
            return [
              t === bt ? `★ ${t}` : t,
              (mode === "rbc" ? p.canReceiveRbc : p.canReceivePlasma).join(", "),
              (mode === "rbc" ? p.canDonateRbc : p.canDonatePlasma).join(", "),
              `~${p.globalPct}%`,
            ];
          }),
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 2. Full 4-Electrolyte Daily Balance (Na, K, Mg, Ca)                      */
  /* ------------------------------------------------------------------------ */
  {
    slug: "electrolyte-sweat-calculator",
    category: "health",
    name: "Electrolyte Balance Calculator (Na, K, Mg & Ca)",
    nameAr: "حاسبة توازن الإلكتروليتات اليومي (Na/K/Mg/Ca)",
    description:
      "Assess all 4 major daily electrolytes — Sodium, Potassium, Magnesium, and Calcium — against WHO/NIH targets and exercise sweat loss to compute your overall hydration mineral score.",
    descriptionAr:
      "قيّم توازن الأملاح والإلكتروليتات الأربعة الأساسية (الصوديوم، البوتاسيوم، المغنيسيوم، والكالسيوم) مقارنة بمعايير WHO/NIH مع تعويض فقدان التعرق الرياضي.",
    formula: "Balance Score = Avg Adequacy(K, Mg, Ca) − Excess Sodium Penalty",
    fields: [
      { key: "sodiumMg", label: "Daily Sodium Intake (mg)", labelAr: "الصوديوم اليومي (ملجم)", defaultValue: 2100, min: 0, max: 10000, step: "50" },
      { key: "potassiumMg", label: "Daily Potassium Intake (mg)", labelAr: "البوتاسيوم اليومي (ملجم)", defaultValue: 3200, min: 100, max: 10000, step: "50" },
      { key: "magnesiumMg", label: "Daily Magnesium Intake (mg)", labelAr: "المغنيسيوم اليومي (ملجم)", defaultValue: 340, min: 0, max: 1500, step: "10" },
      { key: "calciumMg", label: "Daily Calcium Intake (mg)", labelAr: "الكالسيوم اليومي (ملجم)", defaultValue: 900, min: 0, max: 3500, step: "25" },
      {
        key: "sex",
        label: "Biological Sex",
        labelAr: "الجنس",
        type: "select",
        defaultValue: "male",
        options: [
          { value: "male", label: "Male (Mg 420 / K 3,510)", labelAr: "ذكر (مغنيسيوم 420 ملجم)" },
          { value: "female", label: "Female (Mg 320 / K 3,510)", labelAr: "أنثى (مغنيسيوم 320 ملجم)" },
        ],
      },
      { key: "exerciseMinutes", label: "Daily Exercise / Sweat (min)", labelAr: "مدة التمرين اليومي (دقيقة)", defaultValue: 45, min: 0, max: 240, step: "5" },
    ],
    examples: [
      {
        slug: "balanced-electrolytes",
        title: "Balanced Active Adult (45 min Exercise)",
        titleAr: "بالغ نشيط متوازن (45 دقيقة تمرين)",
        summary: "Optimal mineral balance supporting nerve impulses, muscle contraction, and hydration.",
        summaryAr: "توازن أملاح مثالي يدعم الأعصاب والعضلات وكفاءة الترطيب.",
        inputs: { sodiumMg: 2100, potassiumMg: 3400, magnesiumMg: 390, calciumMg: 980, sex: "male", exerciseMinutes: 45 },
      },
      {
        slug: "high-salt-low-k",
        title: "High Sodium / Low Potassium & Mg",
        titleAr: "صوديوم مرتفع ونقص بوتاسيوم ومغنيسيوم",
        summary: "Common modern diet pattern showing elevated Na:K ratio and cramp risk.",
        summaryAr: "نمط غذائي شائع يُظهر ارتفاع نسبة Na:K وخطر التشنجات العضلية.",
        inputs: { sodiumMg: 3600, potassiumMg: 1800, magnesiumMg: 190, calciumMg: 600, sex: "female", exerciseMinutes: 30 },
      },
    ],
    compute: (v, locale) => {
      const na = Math.max(0, num(v.sodiumMg, 2100));
      const k = Math.max(50, num(v.potassiumMg, 3200));
      const mg = Math.max(0, num(v.magnesiumMg, 340));
      const ca = Math.max(0, num(v.calciumMg, 900));
      const isFemale = String(v.sex || "male") === "female";
      const exMin = Math.max(0, Math.min(300, num(v.exerciseMinutes, 45)));

      const naTarget = 2000 + (exMin / 60) * 600; // add extra sweat sodium need for exercise
      const kTarget = 3510;
      const mgTarget = isFemale ? 320 : 420;
      const caTarget = 1000;

      const kScore = Math.min(100, (k / kTarget) * 100);
      const mgScore = Math.min(100, (mg / mgTarget) * 100);
      const caScore = Math.min(100, (ca / caTarget) * 100);
      const naPenalty = na > naTarget ? Math.min(35, ((na - naTarget) / naTarget) * 45) : 0;
      const overallScore = Math.max(0, Math.min(100, Math.round((kScore + mgScore + caScore) / 3 - naPenalty)));
      const naKRatio = na / k;

      let statusLabel: string;
      let statusTone: "safe" | "warn" | "danger";
      if (overallScore >= 80 && naKRatio <= 0.85) {
        statusLabel = pick(locale, "توازن إلكتروليتات ممتاز", "Optimal Electrolyte Balance");
        statusTone = "safe";
      } else if (overallScore >= 55) {
        statusLabel = pick(locale, "مقبول — حسّن البوتاسيوم أو المغنيسيوم", "Moderate — Boost K / Mg");
        statusTone = "warn";
      } else {
        statusLabel = pick(locale, "اختلال ملحوظ (خطر إجهاد/تشنج)", "Imbalanced — Adjust Intake");
        statusTone = "danger";
      }

      return {
        metrics: [
          { label: "Electrolyte Balance Score", value: `${overallScore} / 100`, highlight: true },
          { label: "Sodium-to-Potassium Ratio", value: `${fmt(naKRatio, locale, 2)} (Target < 0.7)` },
          { label: "Potassium Adequacy", value: `${pct(kScore, locale, 0)} (${fmt(k, locale, 0)} mg)` },
          { label: "Magnesium Adequacy", value: `${pct(mgScore, locale, 0)} (${fmt(mg, locale, 0)} mg)` },
          { label: "Calcium Adequacy", value: `${pct(caScore, locale, 0)} (${fmt(ca, locale, 0)} mg)` },
          { label: "Adjusted Sodium Cap", value: `${fmt(naTarget, locale, 0)} mg/day` },
        ],
        breakdown: [
          { label: "Sodium (mg)", value: Math.round(na), color: "#f43f5e" },
          { label: "Potassium (mg)", value: Math.round(k), color: "#10b981" },
          { label: "Magnesium (mg)", value: Math.round(mg), color: "#8b5cf6" },
          { label: "Calcium (mg)", value: Math.round(ca), color: "#0ea5e9" },
        ],
        gauge: {
          value: overallScore,
          min: 0,
          max: 100,
          unit: "pts",
          statusLabel,
          statusTone,
          zones: [
            { label: pick(locale, "ضعيف", "Low"), end: 54, tone: "danger" },
            { label: pick(locale, "متوسط", "Fair"), end: 79, tone: "warn" },
            { label: pick(locale, "ممتاز", "Optimal"), end: 100, tone: "safe" },
          ],
        },
        schedule: {
          headers: ["Electrolyte", "Your Intake", "Target", "Top Food Sources"],
          rows: [
            [pick(locale, "الصوديوم (Na)", "Sodium (Na)"), `${fmt(na, locale, 0)} mg`, `≤ ${fmt(naTarget, locale, 0)} mg`, pick(locale, "ملح البحر، المرق، الزيتون", "Sea salt, broth, olives")],
            [pick(locale, "البوتاسيوم (K)", "Potassium (K)"), `${fmt(k, locale, 0)} mg`, `≥ ${fmt(kTarget, locale, 0)} mg`, pick(locale, "أفوكادو، موز، سبانخ، بطاطا", "Avocado, banana, spinach")],
            [pick(locale, "المغنيسيوم (Mg)", "Magnesium (Mg)"), `${fmt(mg, locale, 0)} mg`, `≥ ${mgTarget} mg`, pick(locale, "لوز، بذور يقطين، شوكولاتة داكنة", "Almonds, pumpkin seeds")],
            [pick(locale, "الكالسيوم (Ca)", "Calcium (Ca)"), `${fmt(ca, locale, 0)} mg`, `≥ ${caTarget} mg`, pick(locale, "زبادي، ساردين، سمسم، بروكلي", "Yogurt, sardines, sesame")],
          ],
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 3. Exercise Sweat Rate & Rehydration Replacement Calculator              */
  /* ------------------------------------------------------------------------ */
  {
    slug: "sweat-rate-calculator",
    category: "health",
    name: "Sweat Rate & Fluid Replacement Calculator",
    nameAr: "حاسبة معدل التعرق وتعويض السوائل للتمرين",
    description:
      "Measure your exact hourly sweat rate (L/hr), % body weight dehydration risk, sodium loss per hour, and ACSM-recommended 125–150% post-exercise fluid replacement plan.",
    descriptionAr:
      "احسب معدل التعرق الدقيق في الساعة (لتر/ساعة)، ونسبة الجفاف من وزن الجسم، والصوديوم المفقود، وخطة التعويض الصحي بعد التمرين (125–150% من الوزن المفقود).",
    formula: "Sweat Rate (L/h) = (PreWt − PostWt + Fluid Drunk − Urine) ÷ Hours",
    fields: [
      { key: "preWeightKg", label: "Pre-Workout Weight (kg)", labelAr: "الوزن قبل التمرين (كجم)", defaultValue: 75, min: 30, max: 220, step: "0.1" },
      { key: "postWeightKg", label: "Post-Workout Weight (kg)", labelAr: "الوزن بعد التمرين (كجم)", defaultValue: 74.1, min: 30, max: 220, step: "0.1" },
      { key: "fluidDrunkMl", label: "Fluid Consumed During Session (ml)", labelAr: "الماء المشروب أثناء التمرين (مل)", defaultValue: 500, min: 0, max: 5000, step: "50" },
      { key: "exerciseMinutes", label: "Session Duration (minutes)", labelAr: "مدة التمرين (دقيقة)", defaultValue: 60, min: 15, max: 360, step: "5" },
      {
        key: "sweatSaltiness",
        label: "Sweat Saltiness Profile",
        labelAr: "ملوحة العرق التقديرية",
        type: "select",
        defaultValue: "900",
        options: [
          { value: "600", label: "Light Sweater (~600 mg Na/L)", labelAr: "منخفض الملوحة (~600 ملجم/لتر)" },
          { value: "900", label: "Average (~900 mg Na/L)", labelAr: "متوسط (~900 ملجم/لتر)" },
          { value: "1300", label: "Salty Sweater (~1,300 mg Na/L)", labelAr: "شديد الملوحة (~1,300 ملجم/لتر)" },
        ],
      },
    ],
    examples: [
      {
        slug: "run-60min-75kg",
        title: "60 min Run (75 → 74.1 kg, 500 ml Drunk)",
        titleAr: "جري 60 دقيقة (75 ← 74.1 كجم)",
        summary: "Sweat rate = 1.4 L/hr (1.2% dehydration) requiring ~1.13–1.35 L recovery fluid.",
        summaryAr: "معدل التعرق 1.4 لتر/ساعة (جفاف 1.2%) ويحتاج 1.13–1.35 لتر تعويضاً بعد التمرين.",
        inputs: { preWeightKg: 75, postWeightKg: 74.1, fluidDrunkMl: 500, exerciseMinutes: 60, sweatSaltiness: "900" },
      },
    ],
    compute: (v, locale) => {
      const preW = Math.max(30, num(v.preWeightKg, 75));
      const postW = Math.min(preW, Math.max(25, num(v.postWeightKg, 74.1)));
      const drunkL = Math.max(0, num(v.fluidDrunkMl, 500)) / 1000;
      const hours = Math.max(0.25, num(v.exerciseMinutes, 60) / 60);
      const naPerL = Math.max(400, num(v.sweatSaltiness, 900));

      const netLossKg = Math.max(0, preW - postW);
      const totalSweatL = netLossKg + drunkL;
      const sweatRateLh = totalSweatL / hours;
      const dehydPct = (netLossKg / preW) * 100;
      const replace125L = netLossKg * 1.25;
      const replace150L = netLossKg * 1.5;
      const sodiumLossMg = totalSweatL * naPerL;

      let statusLabel: string;
      let statusTone: "safe" | "warn" | "danger";
      if (dehydPct < 1.5) {
        statusLabel = pick(locale, "ترطيب جيد (< 1.5% فقدان)", "Well Hydrated (< 1.5% Loss)");
        statusTone = "safe";
      } else if (dehydPct < 3.0) {
        statusLabel = pick(locale, "جفاف خفيف — يؤثر على الأداء", "Mild Dehydration (1.5–3%)");
        statusTone = "warn";
      } else {
        statusLabel = pick(locale, "جفاف مرتفع — عوّض فوراً!", "High Dehydration (≥ 3%)");
        statusTone = "danger";
      }

      return {
        metrics: [
          { label: "Hourly Sweat Rate", value: `${fmt(sweatRateLh, locale, 2)} L/hr`, highlight: true },
          { label: "Body Weight Dehydration", value: `${pct(dehydPct, locale, 1)} (${fmt(netLossKg, locale, 2)} kg)` },
          { label: "Post-Workout Rehydration", value: `${fmt(replace125L, locale, 2)} – ${fmt(replace150L, locale, 2)} L` },
          { label: "Estimated Sodium Lost", value: `${fmt(sodiumLossMg, locale, 0)} mg` },
          { label: "Total Sweat Produced", value: `${fmt(totalSweatL, locale, 2)} L` },
        ],
        breakdown: [
          { label: "Fluid Replaced During", value: Math.round(drunkL * 1000), color: "#0ea5e9" },
          { label: "Remaining Fluid Deficit", value: Math.round(netLossKg * 1000), color: "#f59e0b" },
        ],
        gauge: {
          value: Number(dehydPct.toFixed(1)),
          min: 0,
          max: 5,
          unit: "%",
          statusLabel,
          statusTone,
          zones: [
            { label: pick(locale, "آمن", "Safe"), end: 1.5, tone: "safe" },
            { label: pick(locale, "متوسط", "Mild"), end: 3.0, tone: "warn" },
            { label: pick(locale, "مرتفع", "Severe"), end: 5.0, tone: "danger" },
          ],
        },
        schedule: {
          headers: ["Dehydration %", "Performance Effect", "Recovery Target"],
          rows: [
            ["< 1.0%", pick(locale, "تأثير طفيف أو معدوم", "Minimal / Optimal"), pick(locale, "تعويض عادي مع الوجبات", "Normal fluid with meals")],
            ["1.5% – 2.5%", pick(locale, "انخفاض التحمل والتركيز", "Noticeable fatigue drop"), pick(locale, "125% من الوزن المفقود خلال ساعتين", "125% of weight lost over 2 h")],
            ["3.0% – 4.0%", pick(locale, "تراجع واضح + خطر تشنج", "Marked drop & cramp risk"), pick(locale, "150% + إلكتروليتات صوديوم", "150% + sodium electrolytes")],
          ],
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 4. Daily Maintenance Fluid (Holliday-Segar 4-2-1) & Dehydration Deficit  */
  /* ------------------------------------------------------------------------ */
  {
    slug: "fluid-maintenance-calculator",
    category: "health",
    name: "Fluid Maintenance (Holliday-Segar 4-2-1)",
    nameAr: "حاسبة السوائل اليومية الصيانة وعجز الجفاف",
    description:
      "Calculate daily maintenance fluid requirements using the clinical Holliday-Segar (4-2-1) rule for children and adults, adjusted for fever (+12% per °C) and dehydration severity.",
    descriptionAr:
      "احسب احتياج السوائل اليومية الأساسي (الصيانة) باستخدام قاعدة Holliday-Segar الطبية (4-2-1) للأطفال والبالغين، مع تعديل الحرارة وعجز الجفاف.",
    formula: "4 ml/kg (first 10 kg) + 2 ml/kg (next 10 kg) + 1 ml/kg (rest) per hour",
    fields: [
      { key: "bodyWeightKg", label: "Body Weight (kg)", labelAr: "الوزن (كجم)", defaultValue: 65, min: 3, max: 180, step: "0.5" },
      { key: "bodyTempC", label: "Body Temperature (°C)", labelAr: "درجة حرارة الجسم (°م)", defaultValue: 37, min: 36, max: 41, step: "0.1" },
      {
        key: "dehydrationLevel",
        label: "Dehydration Severity",
        labelAr: "درجة الجفاف الحالية",
        type: "select",
        defaultValue: "0",
        options: [
          { value: "0", label: "None / Maintenance Only (0%)", labelAr: "لا يوجد — صيانة فقط (0%)" },
          { value: "3", label: "Mild Dehydration (3%–5%)", labelAr: "جفاف خفيف (3%–5%)" },
          { value: "6", label: "Moderate Dehydration (6%–8%)", labelAr: "جفاف متوسط (6%–8%)" },
          { value: "10", label: "Severe (10% — Seek Medical Care)", labelAr: "جفاف شديد (10% — رعاية طبية)" },
        ],
      },
    ],
    examples: [
      {
        slug: "adult-65kg-maintenance",
        title: "65 kg Adult · Normal Temp (37°C)",
        titleAr: "بالغ 65 كجم · حرارة طبيعية (37°م)",
        summary: "Holliday-Segar yields 105 ml/hr (2,520 ml/day baseline maintenance fluid).",
        summaryAr: "قاعدة 4-2-1 تعطي 105 مل/ساعة (2,520 مل/يومياً للصيانة الأساسية).",
        inputs: { bodyWeightKg: 65, bodyTempC: 37, dehydrationLevel: "0" },
      },
      {
        slug: "fever-child-25kg",
        title: "25 kg Child · 38.5°C Fever + Mild Deficit",
        titleAr: "طفل 25 كجم · حرارة 38.5°م وجفاف خفيف",
        summary: "Shows fever adjustment (+18%) plus oral rehydration deficit volume.",
        summaryAr: "يوضح الزيادة الناتجة عن الحرارة (+18%) مع حجم عجز السوائل للتعويض.",
        inputs: { bodyWeightKg: 25, bodyTempC: 38.5, dehydrationLevel: "3" },
      },
    ],
    compute: (v, locale) => {
      const w = Math.max(3, num(v.bodyWeightKg, 65));
      const temp = Math.max(36, Math.min(42, num(v.bodyTempC, 37)));
      const defPct = Math.max(0, num(v.dehydrationLevel, 0));

      // Holliday-Segar hourly 4-2-1
      const first10 = Math.min(10, w);
      const next10 = Math.min(10, Math.max(0, w - 10));
      const rest = Math.max(0, w - 20);
      const baseHourlyMl = first10 * 4 + next10 * 2 + rest * 1;
      const baseDailyMl = baseHourlyMl * 24;

      // Fever adds ~12% per °C above 37°C
      const feverExtraDeg = Math.max(0, temp - 37);
      const feverAddMl = baseDailyMl * (feverExtraDeg * 0.12);
      const deficitMl = w * defPct * 10; // 1% of kg = 10 ml/kg
      const total24hMl = baseDailyMl + feverAddMl + deficitMl;

      const statusTone: "safe" | "warn" | "danger" =
        defPct === 0 && feverExtraDeg <= 0.5 ? "safe" : defPct <= 6 ? "warn" : "danger";
      const statusLabel =
        defPct >= 10
          ? pick(locale, "جفاف شديد — راجع الطبيب فوراً", "Severe — Medical Care Needed")
          : defPct >= 3
          ? pick(locale, "تعويض عجز الجفاف تدريجياً", "Gradual Rehydration Needed")
          : pick(locale, "صيانة سوائل يومية طبيعية", "Normal Daily Maintenance");

      return {
        metrics: [
          { label: "Total 24-Hour Fluid Target", value: `${fmt(total24hMl, locale, 0)} ml`, highlight: true },
          { label: "Base Maintenance (4-2-1)", value: `${fmt(baseHourlyMl, locale, 0)} ml/hr (${fmt(baseDailyMl, locale, 0)} ml/d)` },
          { label: "Fever Adjustment (+12%/°C)", value: `+${fmt(feverAddMl, locale, 0)} ml/day` },
          { label: "Dehydration Fluid Deficit", value: `+${fmt(deficitMl, locale, 0)} ml` },
          { label: "Average Hourly Rate (24h)", value: `${fmt(total24hMl / 24, locale, 0)} ml/hr` },
        ],
        breakdown: [
          { label: "Base Maintenance (ml)", value: Math.round(baseDailyMl), color: "#0ea5e9" },
          { label: "Fever Adjustment (ml)", value: Math.round(feverAddMl), color: "#f59e0b" },
          { label: "Dehydration Deficit (ml)", value: Math.round(deficitMl), color: "#ef4444" },
        ],
        gauge: {
          value: defPct,
          min: 0,
          max: 12,
          unit: "%",
          statusLabel,
          statusTone,
          zones: [
            { label: pick(locale, "طبيعي", "None"), end: 2, tone: "safe" },
            { label: pick(locale, "خفيف/متوسط", "Mild/Mod"), end: 7, tone: "warn" },
            { label: pick(locale, "شديد", "Severe"), end: 12, tone: "danger" },
          ],
        },
        schedule: {
          headers: ["Weight Tier", "Hourly Rule", "Daily Volume"],
          rows: [
            [pick(locale, "أول 10 كجم", "First 10 kg"), "4 ml / kg / hr", `${fmt(first10 * 4 * 24, locale, 0)} ml`],
            [pick(locale, "ثاني 10 كجم (11–20)", "Next 10 kg (11–20)"), "2 ml / kg / hr", `${fmt(next10 * 2 * 24, locale, 0)} ml`],
            [pick(locale, "ما فوق 20 كجم", "Each kg > 20 kg"), "1 ml / kg / hr", `${fmt(rest * 1 * 24, locale, 0)} ml`],
          ],
        },
      };
    },
  },
];
