import { type CalculatorDefinition, fmt, num, pct, pick } from "@/lib/calc-suites/types";

interface FetalMilestone {
  week: number;
  fruitAr: string;
  fruitEn: string;
  lengthCm: number;
  weightG: number;
  devAr: string;
  devEn: string;
}

const FETAL_MILESTONES: FetalMilestone[] = [
  { week: 4, fruitAr: "بذرة الخشخاش", fruitEn: "Poppy Seed", lengthCm: 0.1, weightG: 0.1, devAr: "انغراس البويضة وبداية تشكّل الكيس الجنيني", devEn: "Implantation & early embryonic sac" },
  { week: 6, fruitAr: "حبة العدس", fruitEn: "Lentil", lengthCm: 0.6, weightG: 0.2, devAr: "بداية نبض القلب وتشكّل براعم الأطراف", devEn: "Heartbeat starts; early limb buds" },
  { week: 8, fruitAr: "حبة التوت", fruitEn: "Raspberry", lengthCm: 1.6, weightG: 1, devAr: "تشكّل الأصابع وملامح الوجه الأساسية", devEn: "Fingers, toes & facial features emerge" },
  { week: 10, fruitAr: "حبة الفراولة", fruitEn: "Strawberry", lengthCm: 3.1, weightG: 4, devAr: "اكتمال الأعضاء الحيوية الرئيسية وبداية عملها", devEn: "Vital organs formed and functioning" },
  { week: 12, fruitAr: "حبة الليمون الأخضر", fruitEn: "Lime", lengthCm: 5.4, weightG: 14, devAr: "نهاية الثلث الأول وبداية انعكاسات الحركة", devEn: "End of 1st trimester; reflexes develop" },
  { week: 14, fruitAr: "حبة الليمون", fruitEn: "Lemon", lengthCm: 8.7, weightG: 43, devAr: "تعابير الوجه وبداية نمو الزغب الواقي", devEn: "Facial expressions & fine lanugo hair" },
  { week: 16, fruitAr: "حبة الأفوكادو", fruitEn: "Avocado", lengthCm: 11.6, weightG: 100, devAr: "بداية سماع الأصوات وتقوية العظام", devEn: "Skeletal hardening & early hearing" },
  { week: 18, fruitAr: "حبة الفلفل الحلو", fruitEn: "Bell Pepper", lengthCm: 14.2, weightG: 190, devAr: "شعور أوضح بركلات وحركات الجنين", devEn: "Noticeable fetal kicks & movement" },
  { week: 20, fruitAr: "حبة الموز", fruitEn: "Banana", lengthCm: 25.6, weightG: 300, devAr: "منتصف رحلة الحمل؛ فحص التشريح بالموجات", devEn: "Halfway mark; anatomy scan window" },
  { week: 22, fruitAr: "ثمرة البابايا", fruitEn: "Papaya", lengthCm: 27.8, weightG: 430, devAr: "اكتمال الجفون والحواجب ونمو حاسة اللمس", devEn: "Eyebrows, lips & touch sensitivity" },
  { week: 24, fruitAr: "كوز الذرة", fruitEn: "Corn Cob", lengthCm: 30.0, weightG: 600, devAr: "نمو الرئتين وتطور الأذن الداخلية للتوازن", devEn: "Lung air sacs & inner ear balance" },
  { week: 26, fruitAr: "خس متوسط", fruitEn: "Lettuce", lengthCm: 35.6, weightG: 760, devAr: "بداية فتح الجفون وتمييز الضوء والظلام", devEn: "Eyes begin opening; light response" },
  { week: 28, fruitAr: "ثمرة الباذنجان", fruitEn: "Eggplant", lengthCm: 37.6, weightG: 1000, devAr: "دخول الثلث الثالث وتطور سريع للدماغ", devEn: "3rd trimester begins; rapid brain growth" },
  { week: 30, fruitAr: "ملفوف صغير", fruitEn: "Cabbage", lengthCm: 39.9, weightG: 1320, devAr: "زيادة الدهون تحت الجلد لتنظيم الحرارة", devEn: "Fat layering for temperature control" },
  { week: 32, fruitAr: "ثمرة القرع", fruitEn: "Squash", lengthCm: 42.4, weightG: 1700, devAr: "تمرين التنفس بانتظام واكتمال معظم الأظافر", devEn: "Practice breathing; toenails formed" },
  { week: 34, fruitAr: "شمام متوسط", fruitEn: "Cantaloupe", lengthCm: 45.0, weightG: 2150, devAr: "نضوج الجهاز العصبي المركزي والرئتين", devEn: "Central nervous system & lungs mature" },
  { week: 36, fruitAr: "ثمرة البابايا الكبيرة", fruitEn: "Honeydew", lengthCm: 47.4, weightG: 2620, devAr: "توجّه الرأس للأسفل غالباً استعداداً للولادة", devEn: "Often moves head-down for delivery" },
  { week: 38, fruitAr: "حبة اليقطين الصغيرة", fruitEn: "Mini Pumpkin", lengthCm: 49.8, weightG: 3080, devAr: "اكتمال النمو (Full Term) وجاهزية تامة", devEn: "Full term — ready for birth" },
  { week: 40, fruitAr: "بطيخة متوسطة", fruitEn: "Watermelon", lengthCm: 51.2, weightG: 3460, devAr: "الموعد المتوقع للولادة واكتمال الأعضاء", devEn: "Estimated due date — fully developed" },
];

function getNearestMilestone(week: number): FetalMilestone {
  let best = FETAL_MILESTONES[0];
  let bestDiff = Math.abs(week - best.week);
  for (const m of FETAL_MILESTONES) {
    const diff = Math.abs(week - m.week);
    if (diff < bestDiff) {
      best = m;
      bestDiff = diff;
    }
  }
  return best;
}

export const HEALTH_STAGE7_CALCULATORS: CalculatorDefinition[] = [
  /* ------------------------------------------------------------------------ */
  /* 1. Interactive Pregnancy Week-by-Week Tracker                            */
  /* ------------------------------------------------------------------------ */
  {
    slug: "pregnancy-week-by-week",
    category: "health",
    name: "Pregnancy Tracker (Week-by-Week)",
    nameAr: "متتبع الحمل أسبوعاً بأسبوع وحجم الجنين",
    description:
      "Interactive week-by-week pregnancy timeline showing fetal fruit size comparison, estimated length (cm), weight (g), organ milestones, trimester progress, and growth curve from week 4 to 40.",
    descriptionAr:
      "خط زمني تفاعلي لمتابعة الحمل أسبوعاً بأسبوع (من الأسبوع 4 حتى 40) يعرض مقارنة حجم الجنين بالفواكه، والطول والوزن التقديري، وأهم التطورات الحيوية ومنحنى النمو.",
    formula: "Gestational Progress = Week ÷ 40 | Reference Curves: WHO / Hadlock Norms",
    fields: [
      { key: "gestWeek", label: "Current Pregnancy Week (4–40)", labelAr: "أسبوع الحمل الحالي (4–40)", defaultValue: 20, min: 4, max: 40, step: "1" },
    ],
    examples: [
      {
        slug: "week-12-end-t1",
        title: "Week 12 · End of 1st Trimester",
        titleAr: "الأسبوع 12 · نهاية الثلث الأول",
        summary: "Baby is the size of a lime (~5.4 cm, 14 g) with vital organs formed.",
        summaryAr: "حجم الجنين يعادل حبة الليمون الأخضر (~5.4 سم، 14 جم) مع تشكّل الأعضاء الحيوية.",
        inputs: { gestWeek: 12 },
      },
      {
        slug: "week-28-start-t3",
        title: "Week 28 · Entering 3rd Trimester",
        titleAr: "الأسبوع 28 · دخول الثلث الثالث",
        summary: "Baby reaches ~1 kg (~37.6 cm) with rapid brain and sensory growth.",
        summaryAr: "يصل الوزن لنحو 1 كجم (~37.6 سم) مع تسارع نمو الدماغ والحواس.",
        inputs: { gestWeek: 28 },
      },
    ],
    compute: (v, locale) => {
      const w = Math.min(40, Math.max(4, Math.round(num(v.gestWeek, 20))));
      const m = getNearestMilestone(w);
      const progressPct = (w / 40) * 100;
      const trimester = w <= 12 ? 1 : w <= 26 ? 2 : 3;
      const weeksLeft = Math.max(0, 40 - w);
      const fruitLabel = pick(locale, m.fruitAr, m.fruitEn);
      const devLabel = pick(locale, m.devAr, m.devEn);

      const timelinePts = [8, 12, 16, 20, 24, 28, 32, 36, 40].map((wk) => {
        const ms = getNearestMilestone(wk);
        return {
          label: `W${wk}`,
          value: Math.round(ms.weightG),
          tone: (wk <= 12 ? "info" : wk <= 26 ? "safe" : "warn") as "info" | "safe" | "warn",
        };
      });

      const nearby = FETAL_MILESTONES.filter((x) => Math.abs(x.week - w) <= 6);

      return {
        metrics: [
          { label: "Baby Size Comparison", value: `${fruitLabel} (${pick(locale, "الأسبوع", "Week")} ${w})`, highlight: true },
          { label: "Estimated Length", value: `~${fmt(m.lengthCm, locale, 1)} cm` },
          { label: "Estimated Weight", value: m.weightG >= 1000 ? `~${fmt(m.weightG / 1000, locale, 2)} kg` : `~${fmt(m.weightG, locale, 0)} g` },
          { label: "Key Development", value: devLabel },
          { label: "Pregnancy Progress", value: `${pct(progressPct, locale, 0)} (${weeksLeft} ${pick(locale, "أسبوع متبقٍ", "wks left")})` },
          { label: "Current Trimester", value: pick(locale, `الثلث ${trimester === 1 ? "الأول" : trimester === 2 ? "الثاني" : "الثالث"}`, `Trimester ${trimester}`) },
        ],
        gauge: {
          value: w,
          min: 4,
          max: 40,
          unit: "wk",
          statusLabel: pick(locale, `الأسبوع ${w}: ${fruitLabel}`, `Week ${w}: ${fruitLabel}`),
          statusTone: trimester === 1 ? "info" : trimester === 2 ? "safe" : "warn",
          zones: [
            { label: pick(locale, "الثلث 1", "T1"), end: 13, tone: "info" },
            { label: pick(locale, "الثلث 2", "T2"), end: 27, tone: "safe" },
            { label: pick(locale, "الثلث 3", "T3"), end: 40, tone: "warn" },
          ],
        },
        timeline: {
          title: pick(locale, "منحنى نمو وزن الجنين التقديري (جرام)", "Estimated Fetal Weight Growth Curve (g)"),
          unit: "g",
          points: timelinePts,
        },
        schedule: {
          headers: ["Week", "Size Comparison", "Length / Weight", "Key Milestone"],
          rows: (nearby.length >= 4 ? nearby : FETAL_MILESTONES.slice(0, 6)).map((row) => [
            row.week === m.week ? `★ W${row.week}` : `W${row.week}`,
            pick(locale, row.fruitAr, row.fruitEn),
            `${fmt(row.lengthCm, locale, 1)} cm · ${row.weightG >= 1000 ? `${fmt(row.weightG / 1000, locale, 2)} kg` : `${fmt(row.weightG, locale, 0)} g`}`,
            pick(locale, row.devAr, row.devEn),
          ]),
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 2. Pregnancy Weight Gain & Trimester Calories (IOM Guidelines)           */
  /* ------------------------------------------------------------------------ */
  {
    slug: "pregnancy-weight-gain-calories",
    category: "health",
    name: "Pregnancy Weight Gain & Calories (IOM)",
    nameAr: "حاسبة زيادة الوزن وسعرات الحمل (IOM)",
    description:
      "Calculate recommended total and weekly pregnancy weight gain using Institute of Medicine (IOM) pre-pregnancy BMI bands (singleton or twins) plus trimester calorie targets (+0 / +340 / +452 kcal).",
    descriptionAr:
      "احسبي الزيادة الصحية للوزن خلال الحمل (جنين واحد أو توأم) والسعرات الحرارية الإضافية لكل ثلث حمل (+0 / +340 / +452 سعرة) وفق إرشادات معهد الطب الأمريكي (IOM).",
    formula: "Pre-BMI = Weight ÷ Height² | Calories = Baseline TDEE + T1(0) / T2(+340) / T3(+452)",
    fields: [
      { key: "heightCm", label: "Height (cm)", labelAr: "الطول (سم)", defaultValue: 163, min: 135, max: 205, step: "0.5" },
      { key: "preWeightKg", label: "Pre-Pregnancy Weight (kg)", labelAr: "الوزن قبل الحمل (كجم)", defaultValue: 60, min: 35, max: 160, step: "0.5" },
      { key: "currentWeightKg", label: "Current Weight (kg)", labelAr: "الوزن الحالي (كجم)", defaultValue: 65, min: 35, max: 190, step: "0.5" },
      { key: "gestWeek", label: "Current Pregnancy Week (4–40)", labelAr: "أسبوع الحمل الحالي (4–40)", defaultValue: 22, min: 4, max: 40, step: "1" },
      { key: "baseCalories", label: "Pre-Pregnancy Daily Calories (kcal)", labelAr: "السعرات قبل الحمل (kcal)", defaultValue: 1850, min: 1200, max: 3500, step: "50" },
      {
        key: "pregnancyType",
        label: "Pregnancy Type",
        labelAr: "نوع الحمل",
        type: "select",
        defaultValue: "singleton",
        options: [
          { value: "singleton", label: "Singleton (One Baby)", labelAr: "جنين واحد" },
          { value: "twins", label: "Twins", labelAr: "توأم" },
        ],
      },
    ],
    examples: [
      {
        slug: "normal-bmi-week22",
        title: "Normal BMI · Week 22 Singleton",
        titleAr: "مؤشر طبيعي · الأسبوع 22 (جنين واحد)",
        summary: "IOM target is 11.5–16 kg total with +340 kcal/day during 2nd trimester.",
        summaryAr: "الهدف الكلي 11.5–16 كجم مع إضافة 340 سعرة يومياً خلال الثلث الثاني.",
        inputs: { heightCm: 163, preWeightKg: 60, currentWeightKg: 65, gestWeek: 22, baseCalories: 1850, pregnancyType: "singleton" },
      },
    ],
    compute: (v, locale) => {
      const hM = Math.max(1.3, num(v.heightCm, 163) / 100);
      const preW = Math.max(35, num(v.preWeightKg, 60));
      const curW = Math.max(35, num(v.currentWeightKg, 65));
      const week = Math.min(40, Math.max(4, Math.round(num(v.gestWeek, 22))));
      const baseKcal = Math.max(1200, num(v.baseCalories, 1850));
      const twins = String(v.pregnancyType || "singleton") === "twins";

      const bmi = preW / (hM * hM);
      let catLabel: string;
      let totalMin: number;
      let totalMax: number;
      let wkMin: number;
      let wkMax: number;

      if (bmi < 18.5) {
        catLabel = pick(locale, "نحافة قبل الحمل (<18.5)", "Underweight (<18.5)");
        totalMin = twins ? 17 : 12.5;
        totalMax = twins ? 25 : 18;
        wkMin = 0.44;
        wkMax = 0.58;
      } else if (bmi < 25) {
        catLabel = pick(locale, "وزن طبيعي (18.5–24.9)", "Normal BMI (18.5–24.9)");
        totalMin = twins ? 17 : 11.5;
        totalMax = twins ? 25 : 16;
        wkMin = 0.35;
        wkMax = 0.5;
      } else if (bmi < 30) {
        catLabel = pick(locale, "زيادة وزن (25–29.9)", "Overweight (25–29.9)");
        totalMin = twins ? 14 : 7;
        totalMax = twins ? 23 : 11.5;
        wkMin = 0.23;
        wkMax = 0.33;
      } else {
        catLabel = pick(locale, "سمنة قبل الحمل (≥30)", "Obese (≥30)");
        totalMin = twins ? 11 : 5;
        totalMax = twins ? 19 : 9;
        wkMin = 0.17;
        wkMax = 0.27;
      }

      const gained = curW - preW;
      const t2t3Weeks = Math.max(0, week - 13);
      const expectedMinAtWk = week <= 13 ? (week / 13) * 0.5 : 0.5 + t2t3Weeks * wkMin;
      const expectedMaxAtWk = week <= 13 ? (week / 13) * 2.0 : 2.0 + t2t3Weeks * wkMax;

      const trimester = week <= 13 ? 1 : week <= 26 ? 2 : 3;
      const kcalBonus = (trimester === 1 ? 0 : trimester === 2 ? 340 : 452) + (twins ? 300 : 0);
      const targetKcal = baseKcal + kcalBonus;

      let statusLabel: string;
      let statusTone: "safe" | "warn" | "info";
      if (gained >= expectedMinAtWk && gained <= expectedMaxAtWk) {
        statusLabel = pick(locale, "ضمن نطاق IOM الصحي ✓", "On Track (IOM Range) ✓");
        statusTone = "safe";
      } else if (gained < expectedMinAtWk) {
        statusLabel = pick(locale, "أقل من المعدل المتوقع للأسبوع", "Below Expected Gain");
        statusTone = "info";
      } else {
        statusLabel = pick(locale, "أعلى قليلاً من نطاق IOM", "Above IOM Target Range");
        statusTone = "warn";
      }

      const curvePts = [0, 8, 13, 20, 26, 32, 36, 40].map((wk) => {
        const midGain = wk <= 13 ? (wk / 13) * 1.25 : 1.25 + (wk - 13) * ((wkMin + wkMax) / 2);
        return { label: `W${wk}`, value: Number((preW + midGain).toFixed(1)), tone: "safe" as const };
      });

      return {
        metrics: [
          { label: "Recommended Total Gain (IOM)", value: `${fmt(totalMin, locale, 1)} – ${fmt(totalMax, locale, 1)} kg`, highlight: true },
          { label: "Daily Calories This Trimester", value: `${fmt(targetKcal, locale, 0)} kcal (+${kcalBonus})` },
          { label: "Current Weight Change", value: `${gained >= 0 ? "+" : ""}${fmt(gained, locale, 1)} kg` },
          { label: pick(locale, `الزيادة المتوقعة بالأسبوع ${week}`, `Expected Gain at Week ${week}`), value: `${fmt(expectedMinAtWk, locale, 1)} – ${fmt(expectedMaxAtWk, locale, 1)} kg` },
          { label: "Pre-Pregnancy BMI", value: `${fmt(bmi, locale, 1)} · ${catLabel}` },
          { label: "Gain Status", value: statusLabel },
        ],
        gauge: {
          value: Number(Math.max(0, gained).toFixed(1)),
          min: 0,
          max: Math.max(totalMax + 4, gained + 2),
          unit: "kg",
          statusLabel,
          statusTone,
          zones: [
            { label: pick(locale, "أقل", "Low"), end: Math.max(0.5, expectedMinAtWk), tone: "info" },
            { label: pick(locale, "مثالي", "IOM"), end: Math.max(expectedMinAtWk + 0.5, expectedMaxAtWk), tone: "safe" },
            { label: pick(locale, "أعلى", "High"), end: Math.max(totalMax + 4, gained + 2), tone: "warn" },
          ],
        },
        timeline: {
          title: pick(locale, "المسار المتوقع للوزن خلال الحمل (كجم)", "Target Pregnancy Weight Curve (kg)"),
          unit: "kg",
          points: curvePts,
        },
        schedule: {
          headers: ["Trimester", "Extra Daily Calories", "Weekly Gain Target", "Nutrition Focus"],
          rows: [
            [pick(locale, "الأول (1–13 أسبوع)", "1st (Weeks 1–13)"), twins ? "+300 kcal" : "+0 kcal", "0.5 – 2 kg total", pick(locale, "حمض الفوليك 600 مكجم والترطيب", "Folate 600 mcg & hydration")],
            [pick(locale, "الثاني (14–26 أسبوع)", "2nd (Weeks 14–26)"), `+${twins ? 640 : 340} kcal`, `${wkMin} – ${wkMax} kg/wk`, pick(locale, "الحديد والكالسيوم والبروتين", "Iron, Calcium & Protein")],
            [pick(locale, "الثالث (27–40 أسبوع)", "3rd (Weeks 27–40)"), `+${twins ? 752 : 452} kcal`, `${wkMin} – ${wkMax} kg/wk`, pick(locale, "أوميغا 3 (DHA) والألياف", "Omega-3 DHA & Fiber")],
          ],
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 3. Postpartum & Breastfeeding Calorie Planner                            */
  /* ------------------------------------------------------------------------ */
  {
    slug: "postpartum-breastfeeding-calories",
    category: "health",
    name: "Postpartum & Breastfeeding Calorie Planner",
    nameAr: "حاسبة سعرات ما بعد الولادة والرضاعة الطبيعية",
    description:
      "Calculate safe daily calories, protein, and extra hydration while breastfeeding (exclusive +500 kcal, partial +300 kcal, weaning/none) with minimum safe intake floors to protect milk supply.",
    descriptionAr:
      "احسبي احتياجك اليومي الآمن من السعرات والبروتين والماء بعد الولادة وخلال الرضاعة الطبيعية (كاملة +500 أو جزئية +300 سعرة) مع الحد الأدنى الآمن لحماية إدرار الحليب.",
    formula: "Postpartum kcal = TDEE + Nursing Bonus (300–500) − Safe Gentle Deficit",
    fields: [
      { key: "bodyWeightKg", label: "Current Weight (kg)", labelAr: "الوزن الحالي (كجم)", defaultValue: 68, min: 40, max: 180, step: "0.5" },
      { key: "heightCm", label: "Height (cm)", labelAr: "الطول (سم)", defaultValue: 163, min: 135, max: 205, step: "0.5" },
      { key: "ageYears", label: "Age (years)", labelAr: "العمر (سنة)", defaultValue: 29, min: 16, max: 52, step: "1" },
      {
        key: "nursingMode",
        label: "Breastfeeding Status",
        labelAr: "حالة الرضاعة الطبيعية",
        type: "select",
        defaultValue: "exclusive",
        options: [
          { value: "exclusive", label: "Exclusive Nursing (0–6 mo · +500 kcal)", labelAr: "رضاعة حصرية (0–6 أشهر · +500)" },
          { value: "partial", label: "Partial / Mixed (6–12 mo · +300 kcal)", labelAr: "رضاعة جزئية (+300 سعرة)" },
          { value: "none", label: "Not Breastfeeding (Recovery)", labelAr: "بدون رضاعة (تعافٍ عام)" },
        ],
      },
      {
        key: "postpartumGoal",
        label: "Goal",
        labelAr: "الهدف الحالي",
        type: "select",
        defaultValue: "maintain",
        options: [
          { value: "maintain", label: "Maintain Energy & Milk Supply", labelAr: "الحفاظ على الطاقة وإدرار الحليب" },
          { value: "gentle-loss", label: "Gentle Loss (−300 kcal · safe)", labelAr: "نزول وزن لطيف وآمن (−300 سعرة)" },
        ],
      },
    ],
    examples: [
      {
        slug: "exclusive-nursing-68kg",
        title: "Exclusive Breastfeeding · 68 kg",
        titleAr: "رضاعة طبيعية حصرية · 68 كجم",
        summary: "Adds +500 kcal/day with a 1,800 kcal minimum floor and ~3.1 L hydration.",
        summaryAr: "تضيف 500 سعرة يومياً مع سقف أمان لا يقل عن 1,800 سعرة ونحو 3.1 لتر ماء.",
        inputs: { bodyWeightKg: 68, heightCm: 163, ageYears: 29, nursingMode: "exclusive", postpartumGoal: "maintain" },
      },
    ],
    compute: (v, locale) => {
      const w = Math.max(40, num(v.bodyWeightKg, 68));
      const h = Math.max(135, num(v.heightCm, 163));
      const age = Math.max(16, num(v.ageYears, 29));
      const mode = String(v.nursingMode || "exclusive");
      const goal = String(v.postpartumGoal || "maintain");

      const bmr = 10 * w + 6.25 * h - 5 * age - 161;
      const tdee = bmr * 1.375; // lightly active postpartum baseline
      const nursingBonus = mode === "exclusive" ? 500 : mode === "partial" ? 300 : 0;
      const rawTarget = tdee + nursingBonus - (goal === "gentle-loss" ? 300 : 0);
      const safeFloor = mode === "none" ? 1400 : 1800;
      const finalKcal = Math.max(safeFloor, Math.round(rawTarget));

      const proteinG = Math.round(w * (mode === "none" ? 1.2 : 1.5));
      const waterL = (w * 0.033) + (mode === "exclusive" ? 0.8 : mode === "partial" ? 0.5 : 0);

      return {
        metrics: [
          { label: "Recommended Daily Calories", value: `${fmt(finalKcal, locale, 0)} kcal/day`, highlight: true },
          { label: "Nursing Energy Bonus", value: `+${nursingBonus} kcal/day` },
          { label: "Daily Protein Target", value: `${fmt(proteinG, locale, 0)} g/day` },
          { label: "Recommended Water Intake", value: `${fmt(waterL, locale, 1)} L/day` },
          { label: "Safe Minimum Floor", value: `${fmt(safeFloor, locale, 0)} kcal/day` },
        ],
        breakdown: [
          { label: "Baseline TDEE (kcal)", value: Math.round(tdee), color: "#0ea5e9" },
          { label: "Nursing Bonus (kcal)", value: nursingBonus, color: "#ec4899" },
        ],
        gauge: {
          value: finalKcal,
          min: 1200,
          max: 3200,
          unit: "kcal",
          statusLabel:
            finalKcal <= safeFloor
              ? pick(locale, "عند الحد الأدنى الآمن لإدرار الحليب", "At Safe Supply Floor")
              : pick(locale, "مستوى طاقة متوازن وآمن ✓", "Balanced & Safe Energy ✓"),
          statusTone: finalKcal <= safeFloor ? "warn" : "safe",
          zones: [
            { label: pick(locale, "حذر", "Low"), end: safeFloor, tone: "warn" },
            { label: pick(locale, "مثالي", "Optimal"), end: 2700, tone: "safe" },
            { label: pick(locale, "عالٍ", "High"), end: 3200, tone: "info" },
          ],
        },
        schedule: {
          headers: ["Key Nutrient", "Daily Goal", "Postpartum Role"],
          rows: [
            [pick(locale, "السعرات الحرارية", "Calories"), `${fmt(finalKcal, locale, 0)} kcal`, pick(locale, "دعم التعافي وإنتاج الحليب", "Supports recovery & milk supply")],
            [pick(locale, "البروتين", "Protein"), `${fmt(proteinG, locale, 0)} g`, pick(locale, "بناء الأنسجة وتعزيز الشبع", "Tissue healing & satiety")],
            [pick(locale, "الماء والسوائل", "Hydration"), `${fmt(waterL, locale, 1)} L`, pick(locale, "تعويض سوائل الرضاعة", "Replaces nursing fluid output")],
            [pick(locale, "الكالسيوم / DHA", "Calcium / DHA"), "1,000 mg / 300+ mg", pick(locale, "صحة العظام وتطور دماغ الرضيع", "Bone strength & infant brain")],
          ],
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 4. Fetal Weight & Growth Percentile Estimator (Weeks 14–40)              */
  /* ------------------------------------------------------------------------ */
  {
    slug: "fetal-weight-percentile",
    category: "health",
    name: "Fetal Weight & Growth Percentile Estimator",
    nameAr: "حاسبة تقدير وزن الجنين ومعدل النمو (المئويات)",
    description:
      "Compare estimated fetal weight (grams & lbs) against WHO/Hadlock 10th, 50th, and 90th growth percentiles from week 14 to 40 with a visual growth curve.",
    descriptionAr:
      "قارني وزن الجنين التقديري (من السونار) بالمعايير العالمية (المئوي 10 و50 و90) من الأسبوع 14 حتى الأسبوع 40 مع منحنى النمو المرجعي.",
    formula: "Percentile Band compared against WHO/Hadlock Gestational Age Norms",
    fields: [
      { key: "gestWeek", label: "Gestational Week (14–40)", labelAr: "أسبوع الحمل (14–40)", defaultValue: 30, min: 14, max: 40, step: "1" },
      { key: "estimatedWeightG", label: "Estimated Fetal Weight (grams · 0 = norm)", labelAr: "وزن الجنين من السونار (جم · 0 للمتوسط)", defaultValue: 1380, min: 0, max: 5000, step: "10" },
    ],
    examples: [
      {
        slug: "week-30-growth",
        title: "Week 30 · 1,380 g Scan",
        titleAr: "الأسبوع 30 · وزن سونار 1,380 جم",
        summary: "Tracks right near the 50th percentile average (1,320 g) — healthy typical growth.",
        summaryAr: "قريب جداً من المتوسط العالمي (المئوي 50: 1,320 جم) ضمن النطاق الطبيعي.",
        inputs: { gestWeek: 30, estimatedWeightG: 1380 },
      },
    ],
    compute: (v, locale) => {
      const w = Math.min(40, Math.max(14, Math.round(num(v.gestWeek, 30))));
      const m = getNearestMilestone(w);
      const p50 = m.weightG;
      const p10 = Math.round(p50 * 0.78);
      const p90 = Math.round(p50 * 1.24);
      const enteredG = num(v.estimatedWeightG, 0);
      const activeG = enteredG > 0 ? enteredG : p50;
      const weightLb = activeG / 453.59237;

      let statusLabel: string;
      let statusTone: "safe" | "warn" | "info";
      let bandPct: number;
      if (activeG < p10) {
        statusLabel = pick(locale, "دون المئوي 10 — راجعي الطبيب للمتابعة", "Below 10th %ile — Discuss w/ OB");
        statusTone = "warn";
        bandPct = 8;
      } else if (activeG <= p90) {
        statusLabel = pick(locale, "نمو طبيعي ومناسب للعمر الحملي ✓", "Appropriate for Gestational Age ✓");
        statusTone = "safe";
        bandPct = Math.round(10 + ((activeG - p10) / Math.max(1, p90 - p10)) * 80);
      } else {
        statusLabel = pick(locale, "فوق المئوي 90 — متابعة طبية دورية", "Above 90th %ile — Discuss w/ OB");
        statusTone = "info";
        bandPct = 94;
      }

      const curvePts = [16, 20, 24, 28, 32, 36, 40].map((wk) => {
        const ms = getNearestMilestone(wk);
        return { label: `W${wk}`, value: Math.round(ms.weightG), tone: "safe" as const };
      });

      return {
        metrics: [
          { label: "50th Percentile Reference", value: `${fmt(p50, locale, 0)} g (${fmt(p50 / 453.59237, locale, 2)} lb)`, highlight: true },
          { label: "Entered / Active Weight", value: `${fmt(activeG, locale, 0)} g (${fmt(weightLb, locale, 2)} lb)` },
          { label: "Estimated Growth Percentile", value: `~${bandPct}th` },
          { label: "Normal Range (10th – 90th)", value: `${fmt(p10, locale, 0)} – ${fmt(p90, locale, 0)} g` },
          { label: "Typical Length at Week", value: `~${fmt(m.lengthCm, locale, 1)} cm` },
        ],
        gauge: {
          value: bandPct,
          min: 0,
          max: 100,
          unit: "%ile",
          statusLabel,
          statusTone,
          zones: [
            { label: "<10th", end: 10, tone: "warn" },
            { label: pick(locale, "طبيعي", "Normal"), end: 90, tone: "safe" },
            { label: ">90th", end: 100, tone: "info" },
          ],
        },
        timeline: {
          title: pick(locale, "منحنى الوزن المرجعي للجنين (المئوي 50 بالجرام)", "50th Percentile Fetal Weight Curve (g)"),
          unit: "g",
          points: curvePts,
        },
        schedule: {
          headers: ["Week", "10th %ile (g)", "50th %ile (Avg)", "90th %ile (g)"],
          rows: [20, 24, 28, 32, 36, 40].map((wk) => {
            const ms = getNearestMilestone(wk);
            return [
              wk === m.week ? `★ W${wk}` : `W${wk}`,
              `${fmt(ms.weightG * 0.78, locale, 0)} g`,
              `${fmt(ms.weightG, locale, 0)} g`,
              `${fmt(ms.weightG * 1.24, locale, 0)} g`,
            ];
          }),
        },
      };
    },
  },
];
