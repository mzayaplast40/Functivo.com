import { type CalculatorDefinition, fmt, num, pct, pick } from "@/lib/calc-suites/types";

function roundGymWeight(kg: number, step: number): number {
  return Math.max(step, Math.round(kg / step) * step);
}

export const HEALTH_STAGE12_CALCULATORS: CalculatorDefinition[] = [
  /* ------------------------------------------------------------------------ */
  /* 1. Strength Working Weight & Warm-up Ladder Calculator                   */
  /* ------------------------------------------------------------------------ */
  {
    slug: "strength-warmup-calculator",
    category: "health",
    name: "How Much Should I Lift? & Warm-up Ladder",
    nameAr: "حاسبة \"كم يجب أن أرفع؟\" وسلم الإحماء",
    description:
      "Determine realistic target working weight, 1RM strength standards, and a progressive 5-step warm-up set ladder based on body weight, biological sex, compound lift, and training level.",
    descriptionAr:
      "احسب وزن العمل المناسب لك، ومعيار القوة مقارنة بوزن جسمك، وجدول مجموعات الإحماء التدريجي (من البار الفارغ حتى وزن التمرين الفعلي) حسب الوزن والتمرين والمستوى التدريبي.",
    formula: "Est. 1RM = BodyWeight × LevelRatio | Working Weight (8 reps) ≈ 0.78 × 1RM | Warm-up: Bar → 50% → 70% → 85%",
    fields: [
      {
        key: "weightUnit",
        label: "Weight Unit",
        labelAr: "وحدة الوزن",
        type: "select",
        defaultValue: "kg",
        options: [
          { value: "kg", label: "Kilograms (kg)", labelAr: "كيلوجرام (kg)" },
          { value: "lb", label: "Pounds (lb)", labelAr: "رطل (lb)" },
        ],
      },
      { key: "bodyWeightVal", label: "Body Weight", labelAr: "وزن الجسم", defaultValue: 78, min: 35, max: 450, step: "0.5" },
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
      {
        key: "liftType",
        label: "Compound Exercise",
        labelAr: "التمرين المركب",
        type: "select",
        defaultValue: "bench",
        options: [
          { value: "bench", label: "Barbell Bench Press", labelAr: "ضغط الصدر بالبار (Bench Press)" },
          { value: "squat", label: "Barbell Back Squat", labelAr: "السكوات بالبار (Squat)" },
          { value: "deadlift", label: "Barbell Deadlift", labelAr: "الرفعة الميتة (Deadlift)" },
          { value: "ohp", label: "Overhead Barbell Press", labelAr: "ضغط الأكتاف وقوفاً (OHP)" },
          { value: "row", label: "Bent-Over Barbell Row", labelAr: "السحب بالبار للظهر (Barbell Row)" },
        ],
      },
      {
        key: "expLevel",
        label: "Experience Level",
        labelAr: "المستوى التدريبي",
        type: "select",
        defaultValue: "intermediate",
        options: [
          { value: "beginner", label: "Beginner (0–3 months)", labelAr: "مبتدئ (0–3 أشهر)" },
          { value: "novice", label: "Novice (3–12 months)", labelAr: "ممارس مبتدئ (3–12 شهراً)" },
          { value: "intermediate", label: "Intermediate (1–3 years)", labelAr: "متوسط (1–3 سنوات)" },
          { value: "advanced", label: "Advanced (3+ years)", labelAr: "متقدم (+3 سنوات)" },
        ],
      },
    ],
    examples: [
      {
        slug: "78kg-intermediate-bench",
        title: "78 kg Male · Intermediate Bench Press",
        titleAr: "وزن 78 كجم · مستوى متوسط · ضغط صدر",
        summary: "Targets ~94 kg Est. 1RM, 72.5 kg working sets (8 reps), and full 4-step warm-up ladder.",
        summaryAr: "وزن عمل قرابة 72.5 كجم لـ 8 تكرارات مع 4 مجموعات إحماء متدرجة.",
        inputs: { weightUnit: "kg", bodyWeightVal: 78, bioSex: "male", liftType: "bench", expLevel: "intermediate" },
      },
      {
        slug: "62kg-novice-squat",
        title: "62 kg Female · Novice Squat",
        titleAr: "وزن 62 كجم (أنثى) · مبتدئة · سكوات",
        summary: "Balanced 1RM target and joint-friendly warm-up progression starting with empty 20 kg bar.",
        summaryAr: "تدرج إحماء آمن يبدأ بالبار الفارغ 20 كجم وصولاً لوزن العمل.",
        inputs: { weightUnit: "kg", bodyWeightVal: 62, bioSex: "female", liftType: "squat", expLevel: "novice" },
      },
    ],
    compute: (v, locale) => {
      const isLb = String(v.weightUnit || "kg") === "lb";
      const bwRaw = Math.max(35, num(v.bodyWeightVal, isLb ? 172 : 78));
      const bwKg = isLb ? bwRaw * 0.45359237 : bwRaw;
      const isFemale = String(v.bioSex || "male") === "female";
      const lift = String(v.liftType || "bench");
      const level = String(v.expLevel || "intermediate");

      // Strength-level standard BW multipliers for 1RM (ExRx / Lon Kilgore benchmarks)
      const ratiosMale: Record<string, Record<string, number>> = {
        bench: { beginner: 0.65, novice: 0.9, intermediate: 1.2, advanced: 1.55 },
        squat: { beginner: 0.85, novice: 1.2, intermediate: 1.6, advanced: 2.05 },
        deadlift: { beginner: 1.0, novice: 1.4, intermediate: 1.85, advanced: 2.35 },
        ohp: { beginner: 0.4, novice: 0.58, intermediate: 0.78, advanced: 1.0 },
        row: { beginner: 0.55, novice: 0.78, intermediate: 1.05, advanced: 1.35 },
      };
      const ratiosFemale: Record<string, Record<string, number>> = {
        bench: { beginner: 0.4, novice: 0.58, intermediate: 0.8, advanced: 1.08 },
        squat: { beginner: 0.6, novice: 0.88, intermediate: 1.2, advanced: 1.58 },
        deadlift: { beginner: 0.72, novice: 1.05, intermediate: 1.42, advanced: 1.88 },
        ohp: { beginner: 0.28, novice: 0.4, intermediate: 0.55, advanced: 0.74 },
        row: { beginner: 0.4, novice: 0.58, intermediate: 0.78, advanced: 1.02 },
      };

      const mult = (isFemale ? ratiosFemale : ratiosMale)[lift]?.[level] ?? 1.0;
      const est1RmKg = Math.max(20, bwKg * mult);
      const step = isLb ? 5 : 2.5;
      const barRaw = isLb ? 45 : 20;
      const toDisp = (kg: number) => (isLb ? kg / 0.45359237 : kg);
      const unitLabel = isLb ? "lb" : "kg";

      const est1RmDisp = roundGymWeight(toDisp(est1RmKg), step);
      // Standard 3×8 hypertrophy/strength working weight = ~78% 1RM
      const workWeight = roundGymWeight(est1RmDisp * 0.78, step);
      const workStrength5 = roundGymWeight(est1RmDisp * 0.86, step);
      const platePerSide = Math.max(0, (workWeight - barRaw) / 2);

      const s1 = Math.min(workWeight, barRaw);
      const s2 = Math.max(s1, roundGymWeight(workWeight * 0.5, step));
      const s3 = Math.max(s2, roundGymWeight(workWeight * 0.7, step));
      const s4 = Math.max(s3, roundGymWeight(workWeight * 0.85, step));

      const statusTone = level === "advanced" ? "safe" : level === "intermediate" ? "info" : "warn";
      const ratioLabel = `${fmt(mult, locale, 2)}× ${pick(locale, "وزن الجسم", "BW")}`;

      return {
        metrics: [
          { label: "Recommended Working Weight (3×8)", value: `${fmt(workWeight, locale, 1)} ${unitLabel}`, highlight: true },
          { label: "Target Estimated 1RM", value: `${fmt(est1RmDisp, locale, 1)} ${unitLabel}` },
          { label: "Heavy 5-Rep Strength Weight", value: `${fmt(workStrength5, locale, 1)} ${unitLabel}` },
          { label: "Strength Standard Ratio", value: ratioLabel },
          { label: "Plates Per Side (Olympic Bar)", value: `${fmt(platePerSide, locale, 1)} ${unitLabel}` },
        ],
        gauge: {
          value: Number(Math.min(2.5, mult).toFixed(2)),
          min: 0.25,
          max: 2.5,
          unit: "×BW",
          statusLabel: `${ratioLabel} (${pick(locale, level === "beginner" ? "مبتدئ" : level === "novice" ? "ممارس" : level === "intermediate" ? "متوسط ✓" : "متقدم ✓", `${level.charAt(0).toUpperCase() + level.slice(1)} Standard`)})`,
          statusTone,
          zones: [
            { label: pick(locale, "مبتدئ", "Beg"), end: 0.75, tone: "warn" },
            { label: pick(locale, "متوسط", "Int"), end: 1.45, tone: "info" },
            { label: pick(locale, "متقدم", "Adv"), end: 2.5, tone: "safe" },
          ],
        },
        breakdown: [
          { label: "Olympic Barbell", value: Math.min(barRaw, workWeight), color: "#64748b" },
          { label: "Left Side Plates", value: Number(platePerSide.toFixed(1)), color: "#0ea5e9" },
          { label: "Right Side Plates", value: Number(platePerSide.toFixed(1)), color: "#10b981" },
        ],
        schedule: {
          headers: ["Warm-up Stage", "Load (% Working)", "Target Weight", "Sets × Reps", "Rest Time"],
          rows: [
            [pick(locale, "1. بار فارغ (تليين المفاصل)", "1. Empty Bar Primer"), pick(locale, "البار الفارغ", "Bar Only"), `${fmt(s1, locale, 1)} ${unitLabel}`, "1–2 × 10", "60 sec"],
            [pick(locale, "2. إحماء خفيف", "2. Light Ramp"), "50%", `${fmt(s2, locale, 1)} ${unitLabel}`, "1 × 6", "60 sec"],
            [pick(locale, "3. إحماء متوسط", "3. Moderate Ramp"), "70%", `${fmt(s3, locale, 1)} ${unitLabel}`, "1 × 4", "90 sec"],
            [pick(locale, "4. تفعيل عصبي", "4. Neural Primer"), "85%", `${fmt(s4, locale, 1)} ${unitLabel}`, "1 × 2", "2 min"],
            [pick(locale, "5. مجموعات العمل الفعلية", "5. Working Sets"), "100%", `${fmt(workWeight, locale, 1)} ${unitLabel}`, "3 × 8", "2–3 min"],
          ],
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 2. Dumbbell Weight & Rep Scheme Calculator                               */
  /* ------------------------------------------------------------------------ */
  {
    slug: "dumbbell-weight-calculator",
    category: "health",
    name: "What Dumbbell Weight Should I Use?",
    nameAr: "حاسبة \"ما وزن الدمبل المناسب؟\"",
    description:
      "Find your exact per-hand dumbbell weight (rounded to standard 1 kg / 2.5 kg or 5 lb gym increments), ideal sets & reps, and full exercise chart by body weight, sex, level, and fitness goal.",
    descriptionAr:
      "حدد الزوج الدقيق للدمبل (لكل يد) وعدد المجموعات والتكرارات حسب التمرين، ووزن الجسم، والجنس، والمستوى، والهدف (قوة، تضخيم، أو تحمل عضلي) مع تقريب لأقرب دمبل متوفر في الجيم.",
    formula: "Per-Hand Dumbbell (kg) = BodyWeight × ExerciseFactor × SexFactor × LevelFactor × GoalRepFactor",
    fields: [
      {
        key: "weightUnit",
        label: "Dumbbell Unit",
        labelAr: "وحدة أوزان الدمبل",
        type: "select",
        defaultValue: "kg",
        options: [
          { value: "kg", label: "Kilograms (kg per hand)", labelAr: "كيلوجرام (kg لكل يد)" },
          { value: "lb", label: "Pounds (lb per hand)", labelAr: "رطل (lb لكل يد)" },
        ],
      },
      { key: "bodyWeightVal", label: "Body Weight", labelAr: "وزن الجسم", defaultValue: 75, min: 35, max: 450, step: "0.5" },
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
      {
        key: "dbExercise",
        label: "Dumbbell Exercise",
        labelAr: "تمرين الدمبل",
        type: "select",
        defaultValue: "db_bench",
        options: [
          { value: "db_bench", label: "Dumbbell Chest Press", labelAr: "ضغط الصدر بالدمبل (Chest Press)" },
          { value: "db_shoulder", label: "Seated Shoulder Press", labelAr: "ضغط الأكتاف بالدمبل (Shoulder Press)" },
          { value: "db_row", label: "One-Arm Dumbbell Row", labelAr: "سحب الظهر بالدمبل (Dumbbell Row)" },
          { value: "db_curl", label: "Dumbbell Bicep Curl", labelAr: "تمرين البايسبس (Bicep Curl)" },
          { value: "db_lateral", label: "Lateral Shoulder Raise", labelAr: "رفرفة جانبية للكتف (Lateral Raise)" },
          { value: "db_goblet", label: "Goblet Squat (Single Dumbbell)", labelAr: "جوبلت سكوات (دمبل واحد)" },
          { value: "db_rdl", label: "Dumbbell Romanian Deadlift", labelAr: "ديدلفت روماني بالدمبل" },
        ],
      },
      {
        key: "expLevel",
        label: "Experience Level",
        labelAr: "المستوى التدريبي",
        type: "select",
        defaultValue: "novice",
        options: [
          { value: "beginner", label: "Beginner (0–3 months)", labelAr: "مبتدئ (0–3 أشهر)" },
          { value: "novice", label: "Novice (3–12 months)", labelAr: "ممارس مبتدئ (3–12 شهراً)" },
          { value: "intermediate", label: "Intermediate (1–3 years)", labelAr: "متوسط (1–3 سنوات)" },
          { value: "advanced", label: "Advanced (3+ years)", labelAr: "متقدم (+3 سنوات)" },
        ],
      },
      {
        key: "dbGoal",
        label: "Training Goal",
        labelAr: "الهدف التدريبي",
        type: "select",
        defaultValue: "hypertrophy",
        options: [
          { value: "strength", label: "Strength (5–6 heavy reps)", labelAr: "القوة العضلية (5–6 تكرارات)" },
          { value: "hypertrophy", label: "Hypertrophy / Muscle (8–12 reps)", labelAr: "تضخيم وبناء العضل (8–12 تكراراً)" },
          { value: "endurance", label: "Endurance / Toning (15–18 reps)", labelAr: "التحمل والشد (15–18 تكراراً)" },
        ],
      },
    ],
    examples: [
      {
        slug: "75kg-chest-press-hypertrophy",
        title: "75 kg Male · Novice · Dumbbell Chest Press (Muscle)",
        titleAr: "وزن 75 كجم · ضغط صدر بالدمبل للتضخيم",
        summary: "Recommends 18 kg dumbbells per hand for 3 sets × 8–12 controlled reps.",
        summaryAr: "ينصح بدمبل 18 كجم لكل يد لـ 3 مجموعات × 8–12 تكراراً.",
        inputs: { weightUnit: "kg", bodyWeightVal: 75, bioSex: "male", dbExercise: "db_bench", expLevel: "novice", dbGoal: "hypertrophy" },
      },
    ],
    compute: (v, locale) => {
      const isLb = String(v.weightUnit || "kg") === "lb";
      const bwRaw = Math.max(35, num(v.bodyWeightVal, isLb ? 165 : 75));
      const bwKg = isLb ? bwRaw * 0.45359237 : bwRaw;
      const isFemale = String(v.bioSex || "male") === "female";
      const ex = String(v.dbExercise || "db_bench");
      const level = String(v.expLevel || "novice");
      const goal = String(v.dbGoal || "hypertrophy");

      // Base per-hand kg fraction of BW for Novice Male @ Hypertrophy (8–12 reps)
      const exMeta: Record<string, { f: number; single?: boolean; ar: string; en: string }> = {
        db_bench: { f: 0.24, ar: "ضغط الصدر بالدمبل", en: "Dumbbell Chest Press" },
        db_shoulder: { f: 0.16, ar: "ضغط الأكتاف بالدمبل", en: "Dumbbell Shoulder Press" },
        db_row: { f: 0.25, ar: "سحب الظهر بذراع واحدة", en: "One-Arm Dumbbell Row" },
        db_curl: { f: 0.125, ar: "تمرين البايسبس بالدمبل", en: "Dumbbell Bicep Curl" },
        db_lateral: { f: 0.085, ar: "رفرفة جانبية للكتف", en: "Lateral Shoulder Raise" },
        db_goblet: { f: 0.34, single: true, ar: "جوبلت سكوات (دمبل واحد)", en: "Goblet Squat (Single DB)" },
        db_rdl: { f: 0.26, ar: "ديدلفت روماني بالدمبل", en: "Dumbbell Romanian Deadlift" },
      };

      const levelMult: Record<string, number> = { beginner: 0.72, novice: 1.0, intermediate: 1.32, advanced: 1.65 };
      const goalMult: Record<string, { m: number; reps: string; sets: number; rest: string; ar: string; en: string }> = {
        strength: { m: 1.15, reps: "5–6", sets: 4, rest: "2.5–3 min", ar: "قوة عضلية (تكرارات منخفضة)", en: "Strength Focus (Low Reps)" },
        hypertrophy: { m: 1.0, reps: "8–12", sets: 3, rest: "90 sec", ar: "تضخيم وبناء العضل", en: "Muscle Hypertrophy" },
        endurance: { m: 0.76, reps: "15–18", sets: 3, rest: "45–60 sec", ar: "تحمل وشد العضلات", en: "Muscular Endurance" },
      };

      const sexFactor = isFemale ? 0.65 : 1.0;
      const gInfo = goalMult[goal] || goalMult.hypertrophy;
      const lFactor = levelMult[level] ?? 1.0;

      const calcPerHand = (key: string) => {
        const rawKg = bwKg * (exMeta[key]?.f ?? 0.2) * sexFactor * lFactor * gInfo.m;
        const val = isLb ? rawKg / 0.45359237 : rawKg;
        const inc = isLb ? (val < 20 ? 2.5 : 5) : val < 10 ? 1 : 2;
        return roundGymWeight(val, inc);
      };

      const mainPerHand = calcPerHand(ex);
      const isSingle = Boolean(exMeta[ex]?.single);
      const pairTotal = isSingle ? mainPerHand : mainPerHand * 2;
      const unitLabel = isLb ? "lb" : "kg";
      const totalSessionVolume = pairTotal * gInfo.sets * (goal === "strength" ? 6 : goal === "hypertrophy" ? 10 : 16);

      return {
        metrics: [
          { label: isSingle ? "Recommended Single Dumbbell" : "Dumbbell Weight (Per Hand)", value: `${fmt(mainPerHand, locale, 1)} ${unitLabel}`, highlight: true },
          { label: "Total Combined Load", value: `${fmt(pairTotal, locale, 1)} ${unitLabel}` },
          { label: "Recommended Sets × Reps", value: `${gInfo.sets} × ${gInfo.reps} ${pick(locale, "تكرار", "reps")}` },
          { label: "Rest Between Sets", value: gInfo.rest },
          { label: "Est. Session Exercise Volume", value: `${fmt(totalSessionVolume, locale, 0)} ${unitLabel}` },
        ],
        gauge: {
          value: Number(Math.min(100, (mainPerHand / Math.max(1, bwRaw)) * 100).toFixed(1)),
          min: 2,
          max: 60,
          unit: "% BW",
          statusLabel: `${pick(locale, gInfo.ar, gInfo.en)} — ${gInfo.sets}×${gInfo.reps}`,
          statusTone: goal === "strength" ? "warn" : "safe",
          zones: [
            { label: pick(locale, "عزل/تحمل", "<15%"), end: 15, tone: "info" },
            { label: pick(locale, "توازن مثالي", "15–32%"), end: 32, tone: "safe" },
            { label: pick(locale, "حمل ثقيل", "32%+"), end: 60, tone: "warn" },
          ],
        },
        schedule: {
          headers: ["Exercise", "Per Dumbbell", "Sets × Reps", "Focus"],
          rows: Object.entries(exMeta).map(([k, info]) => {
            const wt = calcPerHand(k);
            return [
              k === ex ? `▶ ${pick(locale, info.ar, info.en)}` : pick(locale, info.ar, info.en),
              `${fmt(wt, locale, 1)} ${unitLabel}${info.single ? " (×1)" : " (×2)"}`,
              `${gInfo.sets} × ${gInfo.reps}`,
              pick(locale, gInfo.ar, gInfo.en),
            ];
          }),
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 3. Interactive Body Measurements Tracker                                 */
  /* ------------------------------------------------------------------------ */
  {
    slug: "body-measurements-tracker",
    category: "health",
    name: "Interactive Body Measurements Tracker",
    nameAr: "متتبع قياسات الجسم التفاعلي ومقارنة التغير",
    description:
      "Log and compare current vs. baseline measurements for chest, waist, hips, arm, thigh, and weight with cm/inch delta, percentage change, Waist-to-Height ratio, and recomp analysis.",
    descriptionAr:
      "سجّل وقارن قياسات جسمك الحالية مقابل السابقة (الصدر، الخصر، الأرداف، الذراع، الفخذ، والوزن) واحسب مقدار التغير ونسبته المئوية ونسبة الخصر للطول وتكوين الجسم.",
    formula: "Δ = Current − Baseline | % Change = (Current − Baseline) ÷ Baseline × 100 | WHtR = Waist ÷ Height",
    fields: [
      {
        key: "measureUnit",
        label: "Length Unit",
        labelAr: "وحدة الطول والمحيط",
        type: "select",
        defaultValue: "cm",
        options: [
          { value: "cm", label: "Centimeters (cm)", labelAr: "سنتيمتر (cm)" },
          { value: "in", label: "Inches (in)", labelAr: "بوصة (in)" },
        ],
      },
      { key: "heightCm", label: "Height (cm)", labelAr: "الطول (سم)", defaultValue: 175, min: 120, max: 230, step: "0.5" },
      { key: "chestStart", label: "Starting Chest", labelAr: "محيط الصدر (البداية)", defaultValue: 98, min: 20, max: 200, step: "0.5" },
      { key: "chestNow", label: "Current Chest", labelAr: "محيط الصدر (الحالي)", defaultValue: 101, min: 20, max: 200, step: "0.5" },
      { key: "waistStart", label: "Starting Waist", labelAr: "محيط الخصر (البداية)", defaultValue: 90, min: 20, max: 200, step: "0.5" },
      { key: "waistNow", label: "Current Waist", labelAr: "محيط الخصر (الحالي)", defaultValue: 84, min: 20, max: 200, step: "0.5" },
      { key: "hipsStart", label: "Starting Hips", labelAr: "محيط الأرداف (البداية)", defaultValue: 100, min: 20, max: 200, step: "0.5" },
      { key: "hipsNow", label: "Current Hips", labelAr: "محيط الأرداف (الحالي)", defaultValue: 97, min: 20, max: 200, step: "0.5" },
      { key: "armStart", label: "Starting Arm / Bicep", labelAr: "محيط الذراع (البداية)", defaultValue: 34, min: 8, max: 80, step: "0.2" },
      { key: "armNow", label: "Current Arm / Bicep", labelAr: "محيط الذراع (الحالي)", defaultValue: 36, min: 8, max: 80, step: "0.2" },
      { key: "thighStart", label: "Starting Thigh", labelAr: "محيط الفخذ (البداية)", defaultValue: 56, min: 12, max: 120, step: "0.5" },
      { key: "thighNow", label: "Current Thigh", labelAr: "محيط الفخذ (الحالي)", defaultValue: 58, min: 12, max: 120, step: "0.5" },
    ],
    examples: [
      {
        slug: "recomp-8-week-progress",
        title: "Body Recomp Progress (Waist −6 cm, Chest +3 cm, Arm +2 cm)",
        titleAr: "تقدم تناسق الجسم (خصر −6 سم · صدر +3 سم · ذراع +2 سم)",
        summary: "Shows waist fat reduction alongside lean chest, arm, and thigh hypertrophy.",
        summaryAr: "يوضح خسارة دهون الخصر مقابل زيادة الكتلة العضلية في الصدر والذراعين.",
        inputs: {
          measureUnit: "cm",
          heightCm: 175,
          chestStart: 98,
          chestNow: 101,
          waistStart: 90,
          waistNow: 84,
          hipsStart: 100,
          hipsNow: 97,
          armStart: 34,
          armNow: 36,
          thighStart: 56,
          thighNow: 58,
        },
      },
    ],
    compute: (v, locale) => {
      const isIn = String(v.measureUnit || "cm") === "in";
      const unit = isIn ? "in" : "cm";
      const hCm = Math.max(120, Math.min(230, num(v.heightCm, 175)));

      const sites = [
        { ar: "الصدر (Chest)", en: "Chest", s: num(v.chestStart, 98), n: num(v.chestNow, 101) },
        { ar: "الخصر (Waist)", en: "Waist", s: num(v.waistStart, 90), n: num(v.waistNow, 84) },
        { ar: "الأرداف (Hips)", en: "Hips", s: num(v.hipsStart, 100), n: num(v.hipsNow, 97) },
        { ar: "الذراع (Arm)", en: "Arm (Bicep)", s: num(v.armStart, 34), n: num(v.armNow, 36) },
        { ar: "الفخذ (Thigh)", en: "Thigh", s: num(v.thighStart, 56), n: num(v.thighNow, 58) },
      ];

      const waistSite = sites[1];
      const chestSite = sites[0];
      const hipsSite = sites[2];
      const armSite = sites[3];

      const waistDelta = waistSite.n - waistSite.s;
      const totalDelta = sites.reduce((acc, x) => acc + (x.n - x.s), 0);
      const waistNowCm = isIn ? waistSite.n * 2.54 : waistSite.n;
      const whtr = waistNowCm / hCm;
      const whr = hipsSite.n > 0 ? waistSite.n / hipsSite.n : 0;
      const chestWaistRatio = waistSite.n > 0 ? chestSite.n / waistSite.n : 0;

      let statusLabel: string;
      let statusTone: "safe" | "warn" | "danger" | "info";
      if (whtr < 0.4) {
        statusLabel = pick(locale, "خصر نحيل جداً (<0.40)", "Very Slim Waist (<0.40 WHtR)");
        statusTone = "info";
      } else if (whtr < 0.5) {
        statusLabel = pick(locale, "نطاق صحي ممتاز (الخصر < نصف الطول ✓)", "Healthy Zone (WHtR < 0.50 ✓)");
        statusTone = "safe";
      } else if (whtr < 0.6) {
        statusLabel = pick(locale, "دهون بطن متوسطة — ركز على الخصر", "Increased Central Fat (0.50–0.59)");
        statusTone = "warn";
      } else {
        statusLabel = pick(locale, "⚠️ ارتفاع دهون الخصر (≥0.60)", "High Central Risk (≥0.60 WHtR)");
        statusTone = "danger";
      }

      const fmtDelta = (d: number) => `${d > 0 ? "+" : ""}${fmt(d, locale, 1)} ${unit}`;

      return {
        metrics: [
          { label: "Waist Change", value: `${fmtDelta(waistDelta)} (${pct(((waistSite.n - waistSite.s) / Math.max(1, waistSite.s)) * 100, locale, 1)})`, highlight: true },
          { label: "Waist-to-Height Ratio (WHtR)", value: fmt(whtr, locale, 2) },
          { label: "Arm Growth / Change", value: fmtDelta(armSite.n - armSite.s) },
          { label: "Chest-to-Waist Taper", value: `${fmt(chestWaistRatio, locale, 2)} : 1` },
          { label: "Waist-to-Hip Ratio (WHR)", value: fmt(whr, locale, 2) },
          { label: "Net Sum of All 5 Sites", value: fmtDelta(totalDelta) },
        ],
        gauge: {
          value: Number(Math.min(0.75, Math.max(0.35, whtr)).toFixed(2)),
          min: 0.35,
          max: 0.75,
          unit: "WHtR",
          statusLabel,
          statusTone,
          zones: [
            { label: pick(locale, "نحيل", "<0.4"), end: 0.4, tone: "info" },
            { label: pick(locale, "صحي", "<0.5"), end: 0.5, tone: "safe" },
            { label: pick(locale, "انتباه", "0.5–0.6"), end: 0.6, tone: "warn" },
            { label: pick(locale, "مرتفع", "0.6+"), end: 0.75, tone: "danger" },
          ],
        },
        breakdown: [
          { label: "Chest", value: chestSite.n, color: "#0ea5e9" },
          { label: "Waist", value: waistSite.n, color: "#f43f5e" },
          { label: "Hips", value: hipsSite.n, color: "#6366f1" },
          { label: "Thigh", value: sites[4].n, color: "#10b981" },
        ],
        schedule: {
          headers: ["Body Site", "Baseline", "Current", "Change", "% Change"],
          rows: sites.map((x) => {
            const d = x.n - x.s;
            const p = (d / Math.max(0.1, x.s)) * 100;
            return [
              pick(locale, x.ar, x.en),
              `${fmt(x.s, locale, 1)} ${unit}`,
              `${fmt(x.n, locale, 1)} ${unit}`,
              fmtDelta(d),
              pct(p, locale, 1),
            ];
          }),
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 4. Training Volume & Progressive Overload Planner                        */
  /* ------------------------------------------------------------------------ */
  {
    slug: "training-volume-progressive-overload",
    category: "health",
    name: "Training Volume & Progressive Overload Planner",
    nameAr: "حاسبة حجم التدريب والحمل التدريجي (Progressive Overload)",
    description:
      "Calculate session and weekly volume load (Sets × Reps × Weight), weekly sets per muscle group vs. scientific hypertrophy benchmarks (10–20 sets/wk), and generate a 6-week progressive overload plan.",
    descriptionAr:
      "احسب إجمالي حجم التدريب للجلسة والأسبوع (المجموعات × التكرارات × الوزن)، وقارن مجموعاتك الأسبوعية بالمعايير العلمية للتضخيم (10–20 مجموعة)، مع خطة حمل تدريجي لـ 6 أسابيع.",
    formula: "Volume Load = Sets × Reps × Weight | Weekly Volume = Session Volume × Frequency",
    fields: [
      { key: "workingWeightKg", label: "Working Weight (kg or lb)", labelAr: "وزن التمرين المستخدم", defaultValue: 60, min: 2, max: 500, step: "1" },
      { key: "repsPerSet", label: "Reps per Set", labelAr: "التكرارات في المجموعة", defaultValue: 10, min: 1, max: 30, step: "1" },
      { key: "setsPerWorkout", label: "Working Sets per Session", labelAr: "عدد مجموعات العمل بالجلسة", defaultValue: 4, min: 1, max: 12, step: "1" },
      { key: "sessionsPerWk", label: "Weekly Frequency (Muscle/Wk)", labelAr: "تكرار تمرين العضلة أسبوعياً", defaultValue: 2, min: 1, max: 6, step: "1" },
      { key: "targetSetsWk", label: "Total Weekly Sets (Muscle Group)", labelAr: "إجمالي مجموعات العضلة أسبوعياً", defaultValue: 14, min: 2, max: 32, step: "1" },
    ],
    examples: [
      {
        slug: "hypertrophy-14-sets-wk",
        title: "60 × 10 × 4 Sets · 2×/wk (14 Total Sets)",
        titleAr: "وزن 60 × 10 × 4 مجموعات · مرتين أسبوعياً",
        summary: "2,400 session volume, 4,800 weekly tonnage, and optimal 14 weekly hypertrophy sets.",
        summaryAr: "حجم جلسة 2,400 وحجم أسبوعي 4,800 ضمن النطاق المثالي للتضخيم (14 مجموعة).",
        inputs: { workingWeightKg: 60, repsPerSet: 10, setsPerWorkout: 4, sessionsPerWk: 2, targetSetsWk: 14 },
      },
    ],
    compute: (v, locale) => {
      const wt = Math.max(2, num(v.workingWeightKg, 60));
      const reps = Math.max(1, Math.min(30, Math.round(num(v.repsPerSet, 10))));
      const sets = Math.max(1, Math.min(12, Math.round(num(v.setsPerWorkout, 4))));
      const freq = Math.max(1, Math.min(6, Math.round(num(v.sessionsPerWk, 2))));
      const wkSets = Math.max(2, Math.min(32, Math.round(num(v.targetSetsWk, 14))));

      const sessionVol = wt * reps * sets;
      const weeklyVol = sessionVol * freq;
      const repsWk = reps * sets * freq;
      const nextWt = Math.round((wt * 1.025) / 1.25) * 1.25;
      const gainOverload = ((nextWt - wt) / wt) * 100;

      let volStatus: string;
      let volTone: "info" | "safe" | "warn" | "danger";
      if (wkSets < 10) {
        volStatus = pick(locale, "حجم محافظ / للمحافظة (<10 مجموعات)", "Maintenance Volume (<10 sets/wk)");
        volTone = "info";
      } else if (wkSets <= 20) {
        volStatus = pick(locale, "النطاق العلمي المثالي للتضخيم (10–20 مجموعة ✓)", "Optimal Hypertrophy Sweet Spot (10–20 sets ✓)");
        volTone = "safe";
      } else if (wkSets <= 25) {
        volStatus = pick(locale, "حجم عالٍ — راقب الاستشفاء والنوم", "High Volume — Monitor Recovery");
        volTone = "warn";
      } else {
        volStatus = pick(locale, "⚠️ خطر إجهاد مفرط (>25 مجموعة) — يُنصح بـ Deload", "Overreaching Risk (>25 sets) — Deload");
        volTone = "danger";
      }

      const weeks = [1, 2, 3, 4, 5, 6].map((wk) => {
        const isDeload = wk === 6;
        const wFactor = isDeload ? 0.65 : 1 + (wk - 1) * 0.025;
        const wkW = isDeload ? Math.round((wt * 0.8) / 2.5) * 2.5 : Math.round((wt * (1 + (wk - 1) * 0.02)) / 1.25) * 1.25;
        const wkR = isDeload ? Math.max(5, reps - 2) : Math.min(reps + 2, reps + (wk % 2 === 0 ? 1 : 0));
        const wkVol = Math.round(wkW * wkR * (isDeload ? Math.max(2, sets - 1) : sets) * freq);
        return { wk, isDeload, wkW, wkR, wkSets: isDeload ? Math.max(2, sets - 1) : sets, wkVol, pctLift: wFactor };
      });

      return {
        metrics: [
          { label: "Session Volume Load", value: `${fmt(sessionVol, locale, 0)} (${fmt(sets * reps, locale, 0)} ${pick(locale, "تكرار", "reps")})`, highlight: true },
          { label: "Weekly Volume Load", value: `${fmt(weeklyVol, locale, 0)} (${fmt(repsWk, locale, 0)} ${pick(locale, "تكرار/أسبوع", "reps/wk")})` },
          { label: "Weekly Muscle Sets Evaluation", value: `${wkSets} — ${volStatus}` },
          { label: "Next Overload Weight Target", value: `${fmt(Math.max(wt + 1.25, nextWt), locale, 1)} (+${fmt(Math.max(2.5, gainOverload), locale, 1)}%)` },
        ],
        gauge: {
          value: wkSets,
          min: 2,
          max: 30,
          unit: pick(locale, "مجموعة/أسبوع", "sets/wk"),
          statusLabel: volStatus,
          statusTone: volTone,
          zones: [
            { label: pick(locale, "محافظة", "<10"), end: 10, tone: "info" },
            { label: pick(locale, "مثالي", "10–20"), end: 20, tone: "safe" },
            { label: pick(locale, "عالٍ", "20–25"), end: 25, tone: "warn" },
            { label: pick(locale, "مفرط", ">25"), end: 30, tone: "danger" },
          ],
        },
        timeline: {
          title: pick(locale, "منحنى الحمل التدريجي خلال 6 أسابيع (مع أسبوع تخفيف Deload)", "6-Week Progressive Overload Tonnage & Deload"),
          unit: "",
          points: weeks.map((w) => ({
            label: w.isDeload ? pick(locale, `أ${w.wk} تخفيف`, `W${w.wk} Deload`) : pick(locale, `أسبوع ${w.wk}`, `W${w.wk}`),
            value: w.wkVol,
            tone: w.isDeload ? "info" : w.wk >= 4 ? "safe" : "warn",
          })),
        },
        schedule: {
          headers: ["Week", "Target Weight", "Sets × Reps", "Weekly Tonnage", "Focus"],
          rows: weeks.map((w) => [
            w.isDeload ? pick(locale, `أسبوع ${w.wk} (Deload)`, `Week ${w.wk} (Deload)`) : pick(locale, `أسبوع ${w.wk}`, `Week ${w.wk}`),
            fmt(w.wkW, locale, 1),
            `${w.wkSets} × ${w.wkR}`,
            fmt(w.wkVol, locale, 0),
            w.isDeload ? pick(locale, "استشفاء المفاصل والعصب", "Joint & CNS Recovery") : pick(locale, "زيادة تدريجية منضبطة", "Controlled Overload"),
          ]),
        },
      };
    },
  },
];
