import { type CalculatorDefinition, cur, fmt, num, pick } from "@/lib/calc-suites/types";

export const HEALTH_STAGE11_CALCULATORS: CalculatorDefinition[] = [
  /* ------------------------------------------------------------------------ */
  /* 1. Sleep Debt & Quality Index Calculator                                 */
  /* ------------------------------------------------------------------------ */
  {
    slug: "sleep-debt-quality-index",
    category: "health",
    name: "Sleep Debt & Quality Index Calculator",
    nameAr: "حاسبة دين النوم ومؤشر جودة النوم",
    description:
      "Calculate cumulative sleep debt over days or weeks, estimate safe recovery nights, and score overall sleep quality based on awakenings, late caffeine, screen exposure, and daytime alertness.",
    descriptionAr:
      "احسب ساعات النوم المفقودة المتراكمة (دين النوم)، وقدّر عدد ليالي التعافي الآمنة، وقيّم مؤشر جودة النوم بناءً على الاستيقاظ الليلي والكافيين والشاشات والإرهاق النهاري.",
    formula: "Sleep Debt = max(0, Target − Actual) × Days | Quality Score = 100 − Penalties (Deficit, Awakenings, Habits)",
    fields: [
      { key: "targetSleepHrs", label: "Target Sleep (hrs/night)", labelAr: "احتياجك المثالي من النوم (ساعة/ليلة)", defaultValue: 8, min: 6, max: 10, step: "0.25" },
      { key: "actualSleepHrs", label: "Actual Avg Sleep (hrs/night)", labelAr: "متوسط نومك الفعلي (ساعة/ليلة)", defaultValue: 6.25, min: 2, max: 12, step: "0.25" },
      { key: "debtDays", label: "Days Tracked", labelAr: "عدد الأيام المتراكمة", defaultValue: 7, min: 1, max: 30, step: "1" },
      { key: "nightAwakenings", label: "Nighttime Awakenings", labelAr: "مرات الاستيقاظ ليلاً", defaultValue: 1, min: 0, max: 8, step: "1" },
      {
        key: "daytimeFatigue",
        label: "Daytime Fatigue Level",
        labelAr: "مستوى الإرهاق والنعاس نهاراً",
        type: "select",
        defaultValue: "moderate",
        options: [
          { value: "low", label: "Low (Alert & Rested)", labelAr: "منخفض (نشاط وتركيز)" },
          { value: "moderate", label: "Moderate (Afternoon Dip)", labelAr: "متوسط (خمول بعد الظهر)" },
          { value: "high", label: "High (Struggling to Focus)", labelAr: "مرتفع (نعاس وضعف تركيز)" },
        ],
      },
      {
        key: "lateCaffeine",
        label: "Caffeine Within 6 hrs of Bed",
        labelAr: "تناول كافيين قبل النوم بـ 6 ساعات أو أقل",
        type: "select",
        defaultValue: "no",
        options: [
          { value: "no", label: "No", labelAr: "لا" },
          { value: "yes", label: "Yes", labelAr: "نعم" },
        ],
      },
      {
        key: "bedtimeScreen",
        label: "Bright Screens Within 60 min of Bed",
        labelAr: "استخدام الشاشات قبل النوم بساعة",
        type: "select",
        defaultValue: "yes",
        options: [
          { value: "no", label: "No", labelAr: "لا" },
          { value: "yes", label: "Yes", labelAr: "نعم" },
        ],
      },
    ],
    examples: [
      {
        slug: "workweek-debt-10h",
        title: "Workweek Deficit (6.0 vs 8.0 hrs × 5 days)",
        titleAr: "دين نوم أسبوع عمل (6 مقابل 8 ساعات × 5 أيام)",
        summary: "10 hours of cumulative sleep debt requiring ~7 nights of gradual recovery.",
        summaryAr: "تراكم 10 ساعات دين نوم يحتاج قرابة 7 ليالٍ للتعافي التدريجي الآمن.",
        inputs: {
          targetSleepHrs: 8,
          actualSleepHrs: 6,
          debtDays: 5,
          nightAwakenings: 2,
          daytimeFatigue: "high",
          lateCaffeine: "yes",
          bedtimeScreen: "yes",
        },
      },
    ],
    compute: (v, locale) => {
      const target = Math.max(6, Math.min(10, num(v.targetSleepHrs, 8)));
      const actual = Math.max(2, Math.min(12, num(v.actualSleepHrs, 6.25)));
      const days = Math.max(1, Math.min(30, Math.round(num(v.debtDays, 7))));
      const awakenings = Math.max(0, Math.min(8, Math.round(num(v.nightAwakenings, 1))));
      const fatigue = String(v.daytimeFatigue || "moderate");
      const caffeine = String(v.lateCaffeine || "no") === "yes";
      const screen = String(v.bedtimeScreen || "yes") === "yes";

      const dailyDeficit = Math.max(0, target - actual);
      const totalDebt = dailyDeficit * days;
      const recoveryNights = totalDebt > 0 ? Math.ceil(totalDebt / 1.5) : 0;

      // Sleep quality score (0–100)
      const deficitPen = Math.min(40, dailyDeficit * 18);
      const awakePen = Math.min(20, awakenings * 6);
      const fatiguePen = fatigue === "high" ? 18 : fatigue === "moderate" ? 9 : 0;
      const habitPen = (caffeine ? 11 : 0) + (screen ? 11 : 0);
      const qualityScore = Math.max(0, Math.min(100, Math.round(100 - deficitPen - awakePen - fatiguePen - habitPen)));

      let statusLabel: string;
      let statusTone: "info" | "safe" | "warn" | "danger";
      if (qualityScore >= 80 && totalDebt <= 2) {
        statusLabel = pick(locale, "جودة ممتازة — نوم متوازن ✓", "Excellent Quality & Rested ✓");
        statusTone = "safe";
      } else if (qualityScore >= 60 && totalDebt <= 7) {
        statusLabel = pick(locale, "جودة متوسطة — دين نوم بسيط", "Fair — Mild Sleep Debt");
        statusTone = "warn";
      } else if (qualityScore >= 40) {
        statusLabel = pick(locale, "إجهاد ملحوظ — خطة تعافٍ مطلوبة", "Strained — Recovery Plan Needed");
        statusTone = "warn";
      } else {
        statusLabel = pick(locale, "⚠️ دين نوم مرتفع — يؤثر على الصحة والتركيز", "High Sleep Debt — Reset Priority");
        statusTone = "danger";
      }

      const daysSeries = Array.from({ length: Math.min(7, Math.max(5, days)) }, (_, idx) => {
        const d = idx + 1;
        const val = Number((dailyDeficit * d).toFixed(1));
        return {
          label: pick(locale, `ي${d}`, `D${d}`),
          value: val,
          tone: (val <= 2 ? "safe" : val <= 6 ? "warn" : "danger") as "safe" | "warn" | "danger",
        };
      });

      return {
        metrics: [
          { label: "Cumulative Sleep Debt", value: `${fmt(totalDebt, locale, 1)} ${pick(locale, "ساعة", "hrs")}`, highlight: true },
          { label: "Sleep Quality Index", value: `${fmt(qualityScore, locale, 0)} / 100` },
          { label: "Daily Sleep Deficit", value: `${fmt(dailyDeficit, locale, 2)} ${pick(locale, "ساعة/ليلة", "hrs/night")}` },
          { label: "Est. Recovery Nights", value: recoveryNights > 0 ? `${fmt(recoveryNights, locale, 0)} ${pick(locale, "ليالٍ", "nights")}` : pick(locale, "لا يلزم (متوازن)", "None Needed") },
          { label: "Sleep Health Status", value: statusLabel },
        ],
        gauge: {
          value: qualityScore,
          min: 0,
          max: 100,
          unit: "/100",
          statusLabel,
          statusTone,
          zones: [
            { label: pick(locale, "ضعيف", "<45"), end: 45, tone: "danger" },
            { label: pick(locale, "متوسط", "45–74"), end: 75, tone: "warn" },
            { label: pick(locale, "ممتاز", "75–100"), end: 100, tone: "safe" },
          ],
        },
        timeline: {
          title: pick(locale, "تراكم دين النوم عبر الأيام (ساعات)", "Cumulative Sleep Debt Build-Up (Hours)"),
          unit: "h",
          thresholdValue: 5,
          thresholdLabel: pick(locale, "عتبة الإرهاق الملحوظ (5 ساعات)", "Noticeable Fatigue Threshold (5 hrs)"),
          points: daysSeries,
        },
        breakdown: [
          { label: "Sleep Duration Gap", value: Math.max(1, Math.round(deficitPen)), color: "#6366f1" },
          { label: "Awakenings & Fatigue", value: Math.max(1, Math.round(awakePen + fatiguePen)), color: "#f59e0b" },
          { label: "Caffeine & Screens", value: Math.max(1, Math.round(habitPen)), color: "#f43f5e" },
        ],
        schedule: {
          headers: ["Recovery Step", "Daily Target", "Expected Benefit"],
          rows: [
            [pick(locale, "إضافة نوم تدريجي", "Gradual Extra Sleep"), pick(locale, "+45–90 دقيقة/ليلة", "+45–90 min/night"), pick(locale, "سداد الدين بدون إرباك الساعة البيولوجية", "Repays debt without jet-lag effect")],
            [pick(locale, "موعد إيقاف الكافيين", "Caffeine Cutoff"), pick(locale, "قبل النوم بـ 8 ساعات", "8 hrs before bed"), pick(locale, "يرفع نسبة النوم العميق", "Protects deep slow-wave sleep")],
            [pick(locale, "هدوء قبل النوم", "Digital Sunset"), pick(locale, "قبل النوم بـ 60 دقيقة", "60 min screen-free"), pick(locale, "يعزز إفراز الميلاتونين الطبيعي", "Supports natural melatonin onset")],
            [pick(locale, "قيلولة إنقاذ قصيرة", "Optional Power Nap"), pick(locale, "20 دقيقة قبل 3 عصراً", "20 min before 3 PM"), pick(locale, "يرفع الانتباه دون خمول", "Boosts alertness without grogginess")],
          ],
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 2. Stress Level & Cortisol Wellness Calculator                           */
  /* ------------------------------------------------------------------------ */
  {
    slug: "stress-level-wellness-score",
    category: "health",
    name: "Stress Level & Cortisol Wellness Calculator",
    nameAr: "حاسبة مؤشر التوتر والضغط النفسي",
    description:
      "Evaluate daily psychological and lifestyle stress load across work pressure, sleep recovery, physical symptoms, exercise, and social support, paired with actionable calming strategies.",
    descriptionAr:
      "قيّم مستوى التوتر والضغط النفسي اليومي من خلال ضغوط العمل والحياة، وجودة النوم، والأعراض الجسدية، وممارسة الرياضة، والدعم الاجتماعي، مع خطوات تهدئة عملية.",
    formula: "Stress Score (0–100) = Workload + Life Load + Sleep Deficit + Symptoms − (Exercise + Social + Recovery)",
    fields: [
      { key: "workPressure", label: "Work / Study Pressure (1–10)", labelAr: "ضغط العمل أو الدراسة (1–10)", defaultValue: 6, min: 1, max: 10, step: "1" },
      { key: "lifePressure", label: "Personal / Financial Stress (1–10)", labelAr: "الضغوط الشخصية أو المالية (1–10)", defaultValue: 5, min: 1, max: 10, step: "1" },
      { key: "sleepQualityRate", label: "Sleep Quality Rating (1–10)", labelAr: "تقييم جودة نومك (1–10)", defaultValue: 6, min: 1, max: 10, step: "1" },
      {
        key: "physicalSymptoms",
        label: "Physical Tension Symptoms",
        labelAr: "الأعراض الجسدية (شد رقبة / صداع / خفقان)",
        type: "select",
        defaultValue: "occasional",
        options: [
          { value: "none", label: "Rare / None", labelAr: "نادر / لا يوجد" },
          { value: "occasional", label: "Occasional (1–2x/week)", labelAr: "أحياناً (1–2 أسبوعياً)" },
          { value: "frequent", label: "Frequent (Daily / Most Days)", labelAr: "متكرر (أغلب الأيام)" },
        ],
      },
      { key: "exerciseDaysWk", label: "Exercise Days / Week", labelAr: "أيام الرياضة أسبوعياً", defaultValue: 3, min: 0, max: 7, step: "1" },
      {
        key: "socialSupport",
        label: "Social & Family Support",
        labelAr: "مستوى الدعم الاجتماعي والأسري",
        type: "select",
        defaultValue: "moderate",
        options: [
          { value: "strong", label: "Strong Support", labelAr: "قوي" },
          { value: "moderate", label: "Moderate", labelAr: "متوسط" },
          { value: "low", label: "Isolated / Low", labelAr: "منخفض / محدود" },
        ],
      },
      { key: "quietMinsDay", label: "Daily Quiet / Unwind Minutes", labelAr: "دقائق الهدوء والاسترخاء يومياً", defaultValue: 20, min: 0, max: 180, step: "5" },
    ],
    examples: [
      {
        slug: "busy-professional-stress",
        title: "Busy Professional (Work 8, Sleep 5, Frequent Tension)",
        titleAr: "موظف مضغوط (عمل 8 · نوم 5 · توتر متكرر)",
        summary: "Elevated stress score ~74/100 requiring daily nervous-system resets and lighter load.",
        summaryAr: "مؤشر توتر مرتفع (~74/100) يحتاج روتين تهدئة يومياً وموازنة للراحة.",
        inputs: {
          workPressure: 8,
          lifePressure: 7,
          sleepQualityRate: 5,
          physicalSymptoms: "frequent",
          exerciseDaysWk: 1,
          socialSupport: "moderate",
          quietMinsDay: 10,
        },
      },
    ],
    compute: (v, locale) => {
      const work = Math.max(1, Math.min(10, num(v.workPressure, 6)));
      const life = Math.max(1, Math.min(10, num(v.lifePressure, 5)));
      const sleepQ = Math.max(1, Math.min(10, num(v.sleepQualityRate, 6)));
      const sym = String(v.physicalSymptoms || "occasional");
      const exDays = Math.max(0, Math.min(7, num(v.exerciseDaysWk, 3)));
      const support = String(v.socialSupport || "moderate");
      const quiet = Math.max(0, Math.min(180, num(v.quietMinsDay, 20)));

      const loadScore = work * 3.0 + life * 2.5 + (10 - sleepQ) * 2.6 + (sym === "frequent" ? 20 : sym === "occasional" ? 9 : 0);
      const bufferScore = exDays * 2.3 + (support === "strong" ? 10 : support === "moderate" ? 5 : 0) + Math.min(12, quiet * 0.25);
      const stressScore = Math.max(0, Math.min(100, Math.round(loadScore - bufferScore + 12)));
      const resilienceScore = Math.max(0, Math.min(100, Math.round(bufferScore * 2.6)));

      let statusLabel: string;
      let statusTone: "safe" | "warn" | "danger";
      if (stressScore < 35) {
        statusLabel = pick(locale, "توتر منخفض — توازن نفسي ممتاز ✓", "Low Stress — Well Balanced ✓");
        statusTone = "safe";
      } else if (stressScore < 60) {
        statusLabel = pick(locale, "توتر متوسط — خصّص وقتاً للراحة يومياً", "Moderate Stress — Daily Resets");
        statusTone = "warn";
      } else if (stressScore < 80) {
        statusLabel = pick(locale, "توتر مرتفع — خفّف الأعباء ودعم النوم", "High Stress — Prioritize Recovery");
        statusTone = "danger";
      } else {
        statusLabel = pick(locale, "⛔ ضغط نفسي شديد — يُنصح بدعم مختص", "⛔ Severe Strain — Seek Support");
        statusTone = "danger";
      }

      return {
        metrics: [
          { label: "Perceived Stress Score", value: `${fmt(stressScore, locale, 0)} / 100`, highlight: true },
          { label: "Stress Classification", value: statusLabel },
          { label: "Recovery Resilience Index", value: `${fmt(resilienceScore, locale, 0)} / 100` },
          { label: "Primary Stressor Load", value: `${fmt(work + life, locale, 0)} / 20` },
        ],
        gauge: {
          value: stressScore,
          min: 0,
          max: 100,
          unit: "/100",
          statusLabel,
          statusTone,
          zones: [
            { label: pick(locale, "منخفض", "<35"), end: 35, tone: "safe" },
            { label: pick(locale, "متوسط", "35–59"), end: 60, tone: "warn" },
            { label: pick(locale, "مرتفع", "60–100"), end: 100, tone: "danger" },
          ],
        },
        breakdown: [
          { label: "Work & Life Load", value: Math.round(work * 3 + life * 2.5), color: "#f43f5e" },
          { label: "Sleep Deficit Impact", value: Math.max(1, Math.round((10 - sleepQ) * 2.6)), color: "#6366f1" },
          { label: "Physical Symptoms", value: Math.max(1, sym === "frequent" ? 20 : sym === "occasional" ? 9 : 1), color: "#f59e0b" },
        ],
        schedule: {
          headers: ["Calming Habit", "Recommended Dose", "Physiological Effect"],
          rows: [
            [pick(locale, "التنفس العميق (4-7-8 / تنهد)", "Physiological Sigh / 4-7-8"), pick(locale, "3–5 دقائق عند التوتر", "3–5 min when tense"), pick(locale, "يهدئ العصب الحائر ويخفض النبض", "Lowers heart rate & vagal activation")],
            [pick(locale, "مشي في الهواء الطلق", "Brisk Daylight Walk"), pick(locale, "20–30 دقيقة يومياً", "20–30 min daily"), pick(locale, "يقلل هرمون الكورتيزول ويحسّن المزاج", "Clears cortisol & lifts mood")],
            [pick(locale, "استراحة بلا شاشات", "Screen-Free Microbreak"), pick(locale, "5 دقائق كل 60 دقيقة عمل", "5 min every 60 min"), pick(locale, "يمنع الإجهاد الذهني المتراكم", "Resets cognitive attention")],
            [pick(locale, "تدوين الأفكار / امتنان", "Worry Dump / Journaling"), pick(locale, "10 دقائق مساءً", "10 min before bed"), pick(locale, "يقلل اجترار الأفكار قبل النوم", "Quiets bedtime rumination")],
          ],
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 3. Smoking Cost & Quit Benefits Calculator                               */
  /* ------------------------------------------------------------------------ */
  {
    slug: "smoking-quit-recovery-cost",
    category: "health",
    name: "Smoking Cost & Quit Benefits Calculator",
    nameAr: "حاسبة تكلفة التدخين وفوائد الإقلاع",
    description:
      "Calculate daily, annual, and 10-year money saved, cigarettes avoided, and estimated life-minutes reclaimed when quitting smoking, paired with the official WHO/CDC biological recovery timeline.",
    descriptionAr:
      "احسب الأموال المهدرة يومياً وسنوياً وخلال 10 سنوات، وعدد السجائر المتجنبة، والوقت المستعاد من العمر، مع الجدول الزمني العلمي لتعافي الجسم بعد الإقلاع وفق منظمة الصحة العالمية (WHO) وCDC.",
    formula: "Annual Cost = (Cigarettes/Day ÷ Pack Size) × Pack Price × 365 | Life Reclaimed ≈ 11 min/cigarette (Shaw et al.)",
    fields: [
      { key: "cigsPerDay", label: "Cigarettes per Day", labelAr: "عدد السجائر يومياً", defaultValue: 20, min: 1, max: 100, step: "1" },
      { key: "packSize", label: "Cigarettes per Pack", labelAr: "عدد السجائر في العلبة", defaultValue: 20, min: 10, max: 30, step: "1" },
      { key: "packPrice", label: "Price per Pack", labelAr: "سعر العلبة الواحدة", defaultValue: 8, min: 0.5, max: 100, step: "0.25" },
      { key: "yearsSmoked", label: "Years Smoking", labelAr: "عدد سنوات التدخين", defaultValue: 5, min: 0.5, max: 60, step: "0.5" },
      { key: "priceInflationPct", label: "Annual Price Rise (%)", labelAr: "الزيادة السنوية المتوقعة للأسعار (%)", defaultValue: 4, min: 0, max: 15, step: "0.5" },
    ],
    examples: [
      {
        slug: "pack-a-day-10yr",
        title: "1 Pack/Day ($8) · 5 Years Smoked",
        titleAr: "علبة يومياً (8) · 5 سنوات تدخين",
        summary: "Save ~$2,920/year (~$35k over 10 yrs with 4% inflation) and avoid 73,000 cigarettes.",
        summaryAr: "توفير قرابة 2,920 سنوياً وتجنب أكثر من 73 ألف سيجارة خلال 10 سنوات.",
        inputs: { cigsPerDay: 20, packSize: 20, packPrice: 8, yearsSmoked: 5, priceInflationPct: 4 },
      },
    ],
    compute: (v, locale, _fx, preferredCurrency) => {
      const cpd = Math.max(1, Math.min(100, num(v.cigsPerDay, 20)));
      const packSize = Math.max(10, Math.min(30, num(v.packSize, 20)));
      const price = Math.max(0.5, num(v.packPrice, 8));
      const yearsSmoked = Math.max(0.5, Math.min(60, num(v.yearsSmoked, 5)));
      const infl = Math.max(0, Math.min(15, num(v.priceInflationPct, 4))) / 100;

      const packsPerDay = cpd / packSize;
      const dailyCost = packsPerDay * price;
      const monthlyCost = dailyCost * 30.44;
      const annualCost = dailyCost * 365;

      // Compounded future savings across 5 & 10 yrs with price inflation
      let saved5y = 0;
      let saved10y = 0;
      const yearlyPoints: { label: string; value: number; tone?: "safe" | "warn" | "danger" | "info" }[] = [];
      for (let yr = 1; yr <= 10; yr++) {
        const yrSpend = annualCost * Math.pow(1 + infl, yr - 1);
        saved10y += yrSpend;
        if (yr <= 5) saved5y += yrSpend;
        if (yr === 1 || yr === 2 || yr === 3 || yr === 5 || yr === 7 || yr === 10) {
          yearlyPoints.push({
            label: pick(locale, `س${yr}`, `Y${yr}`),
            value: Math.round(saved10y),
            tone: yr >= 5 ? "safe" : "info",
          });
        }
      }

      const cigs10y = cpd * 365 * 10;
      const pastCigs = cpd * 365 * yearsSmoked;
      // Pack-years (standard clinical smoking exposure measure)
      const packYears = packsPerDay * yearsSmoked;
      // Educational estimate: ~11 minutes per cigarette (Shaw et al., BMJ 2000)
      const lifeDaysReclaimedPer10y = (cigs10y * 11) / (60 * 24);

      const expLabel =
        packYears < 5
          ? pick(locale, "تعرض منخفض — فرصة تعافٍ ممتازة ✓", "Low Pack-Years — Strong Reversal ✓")
          : packYears < 15
            ? pick(locale, "تعرض متوسط — الإقلاع الآن يقلص الخطر سريعاً", "Moderate — Quitting Rapidly Cuts Risk")
            : pick(locale, "⚠️ تعرض مرتفع — يُنصح بدعم طبي للإقلاع", "High Exposure — Seek Cessation Support");
      const expTone = packYears < 5 ? "safe" : packYears < 15 ? "warn" : "danger";

      return {
        metrics: [
          { label: "Annual Money Saved", value: cur(annualCost, locale, preferredCurrency), highlight: true },
          { label: "10-Year Savings (Incl. Inflation)", value: cur(saved10y, locale, preferredCurrency), highlight: true },
          { label: "Monthly Money Saved", value: cur(monthlyCost, locale, preferredCurrency) },
          { label: "Cigarettes Avoided (10 yrs)", value: fmt(cigs10y, locale, 0) },
          { label: "Est. Life Reclaimed (10 yrs)", value: `${fmt(lifeDaysReclaimedPer10y, locale, 0)} ${pick(locale, "يوم", "days")}` },
          { label: "Current Pack-Years", value: `${fmt(packYears, locale, 1)} (${fmt(pastCigs, locale, 0)} ${pick(locale, "سيجارة", "cigs")})` },
        ],
        gauge: {
          value: Number(Math.min(30, packYears).toFixed(1)),
          min: 0,
          max: 30,
          unit: pick(locale, "علبة-سنة", "pack-yrs"),
          statusLabel: expLabel,
          statusTone: expTone,
          zones: [
            { label: pick(locale, "منخفض", "<5"), end: 5, tone: "safe" },
            { label: pick(locale, "متوسط", "5–15"), end: 15, tone: "warn" },
            { label: pick(locale, "مرتفع", ">15"), end: 30, tone: "danger" },
          ],
        },
        timeline: {
          title: pick(locale, "نمو المدخرات التراكمية بعد الإقلاع (10 سنوات)", "Cumulative Quit Savings Growth (10 Years)"),
          unit: "",
          points: yearlyPoints,
        },
        breakdown: [
          { label: "Year 1 Savings", value: Math.round(annualCost), color: "#0ea5e9" },
          { label: "Years 2–5 Savings", value: Math.round(Math.max(0, saved5y - annualCost)), color: "#10b981" },
          { label: "Years 6–10 Savings", value: Math.round(Math.max(0, saved10y - saved5y)), color: "#6366f1" },
        ],
        schedule: {
          headers: ["Time Smoke-Free", "Biological Recovery Milestone (WHO / CDC)"],
          rows: [
            [pick(locale, "20 دقيقة", "20 minutes"), pick(locale, "يعود النبض وضغط الدم إلى مستواهما الطبيعي", "Heart rate and blood pressure begin to drop")],
            [pick(locale, "12 ساعة", "12 hours"), pick(locale, "ينخفض أول أكسيد الكربون في الدم للمعدل الطبيعي", "Carbon monoxide level in blood returns to normal")],
            [pick(locale, "2–12 أسبوعاً", "2–12 weeks"), pick(locale, "تتحسن الدورة الدموية وتزداد كفاءة الرئتين", "Circulation improves and lung function increases")],
            [pick(locale, "1–9 أشهر", "1–9 months"), pick(locale, "يقل السعال وضيق التنفس وتتعافى أهداب الرئة", "Coughing and shortness of breath decrease")],
            [pick(locale, "سنة واحدة", "1 year"), pick(locale, "ينخفض خطر أمراض القلب التاجية إلى النصف تقريباً", "Excess risk of coronary heart disease drops ~50%")],
            [pick(locale, "5 سنوات", "5 years"), pick(locale, "ينخفض خطر السكتة الدماغية إلى مستوى غير المدخنين", "Stroke risk falls dramatically toward non-smoker levels")],
            [pick(locale, "10 سنوات", "10 years"), pick(locale, "ينخفض خطر سرطان الرئة لنحو نصف خطر المدخن المستمر", "Lung cancer mortality risk drops to about half")],
            [pick(locale, "15 سنة", "15 years"), pick(locale, "يقترب خطر أمراض القلب من مستوى غير المدخن", "Heart disease risk approaches that of a non-smoker")],
          ],
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 4. Burnout & Digital Fatigue Risk Calculator                             */
  /* ------------------------------------------------------------------------ */
  {
    slug: "burnout-fatigue-risk",
    category: "health",
    name: "Burnout & Digital Fatigue Risk Calculator",
    nameAr: "حاسبة مخاطر الاحتراق الوظيفي وإجهاد الشاشات",
    description:
      "Assess occupational burnout and digital screen fatigue risk across weekly work hours, screen exposure, break habits, exhaustion, detachment, and sleep with a structured reset plan.",
    descriptionAr:
      "قيّم مخاطر الاحتراق الوظيفي وإجهاد الشاشات من خلال ساعات العمل الأسبوعية والتعرض للشاشات والاستراحات والإرهاق العاطفي والنوم، مع خطة إعادة شحن عملية.",
    formula: "Burnout Risk = Workload + Screen Fatigue + Exhaustion + Detachment + Sleep Deficit − Break Buffer",
    fields: [
      { key: "weeklyWorkHrs", label: "Weekly Work / Study Hours", labelAr: "ساعات العمل أو الدراسة أسبوعياً", defaultValue: 48, min: 10, max: 95, step: "1" },
      { key: "dailyScreenHrs", label: "Daily Screen Time (hrs)", labelAr: "ساعات استخدام الشاشات يومياً", defaultValue: 9, min: 1, max: 18, step: "0.5" },
      {
        key: "breakHabit",
        label: "Daytime Break Frequency",
        labelAr: "انتظام الاستراحات أثناء العمل",
        type: "select",
        defaultValue: "occasional",
        options: [
          { value: "regular", label: "Regular (every 60–90 min)", labelAr: "منتظمة (كل 60–90 دقيقة)" },
          { value: "occasional", label: "Occasional (1–2x/day)", labelAr: "متقطعة (مرة أو مرتين يومياً)" },
          { value: "rare", label: "Rare / Push Through", labelAr: "نادرة / عمل متواصل" },
        ],
      },
      {
        key: "exhaustionLevel",
        label: "Emotional Exhaustion",
        labelAr: "الإرهاق العاطفي والذهني",
        type: "select",
        defaultValue: "moderate",
        options: [
          { value: "low", label: "Low", labelAr: "منخفض" },
          { value: "moderate", label: "Moderate", labelAr: "متوسط" },
          { value: "high", label: "High / Drained", labelAr: "مرتفع / استنزاف كامل" },
        ],
      },
      {
        key: "detachmentLevel",
        label: "Loss of Motivation / Cynicism",
        labelAr: "فقدان الشغف أو الانفصال عن المهام",
        type: "select",
        defaultValue: "moderate",
        options: [
          { value: "low", label: "Low (Engaged)", labelAr: "منخفض (تحفيز جيد)" },
          { value: "moderate", label: "Moderate", labelAr: "متوسط" },
          { value: "high", label: "High (Detached)", labelAr: "مرتفع (فتور واضح)" },
        ],
      },
      { key: "avgSleepHrs", label: "Avg Nightly Sleep (hrs)", labelAr: "متوسط النوم الليلي (ساعات)", defaultValue: 6.5, min: 3, max: 11, step: "0.5" },
    ],
    examples: [
      {
        slug: "remote-burnout-risk",
        title: "Remote Worker (55h Work, 11h Screen, Rare Breaks)",
        titleAr: "عمل عن بُعد (55 ساعة عمل · 11 ساعة شاشة)",
        summary: "Elevated burnout and digital strain score requiring structured off-screen recovery.",
        summaryAr: "مؤشر احتراق مرتفع يتطلب حدوداً واضحة لساعات العمل واستراحات منتظمة.",
        inputs: {
          weeklyWorkHrs: 55,
          dailyScreenHrs: 11,
          breakHabit: "rare",
          exhaustionLevel: "high",
          detachmentLevel: "moderate",
          avgSleepHrs: 6,
        },
      },
    ],
    compute: (v, locale) => {
      const workHrs = Math.max(10, Math.min(95, num(v.weeklyWorkHrs, 48)));
      const screenHrs = Math.max(1, Math.min(18, num(v.dailyScreenHrs, 9)));
      const breaks = String(v.breakHabit || "occasional");
      const exh = String(v.exhaustionLevel || "moderate");
      const det = String(v.detachmentLevel || "moderate");
      const sleep = Math.max(3, Math.min(11, num(v.avgSleepHrs, 6.5)));

      const workPts = Math.min(24, Math.max(0, (workHrs - 32) * 0.7));
      const screenPts = Math.min(20, Math.max(0, (screenHrs - 3) * 1.8));
      const exhPts = exh === "high" ? 24 : exh === "moderate" ? 12 : 2;
      const detPts = det === "high" ? 18 : det === "moderate" ? 9 : 2;
      const sleepPts = Math.min(18, Math.max(0, (8 - sleep) * 6));
      const breakBuf = breaks === "regular" ? 12 : breaks === "occasional" ? 4 : 0;

      const burnoutScore = Math.max(0, Math.min(100, Math.round(workPts + screenPts + exhPts + detPts + sleepPts - breakBuf)));
      const yearlyScreenDays = (screenHrs * 365) / 24;

      let statusLabel: string;
      let statusTone: "safe" | "warn" | "danger";
      if (burnoutScore < 35) {
        statusLabel = pick(locale, "إيقاع مستدام ومتوازن ✓", "Sustainable Pace ✓");
        statusTone = "safe";
      } else if (burnoutScore < 65) {
        statusLabel = pick(locale, "إجهاد مبكر — أضف استراحات وحدوداً للعمل", "Early Strain — Add Boundaries");
        statusTone = "warn";
      } else {
        statusLabel = pick(locale, "⛔ خطر احتراق مرتفع — أولوية للراحة والدعم", "⛔ High Burnout Risk — Reset Now");
        statusTone = "danger";
      }

      return {
        metrics: [
          { label: "Burnout Risk Index", value: `${fmt(burnoutScore, locale, 0)} / 100`, highlight: true },
          { label: "Burnout Risk Tier", value: statusLabel },
          { label: "Yearly Screen Time", value: `${fmt(yearlyScreenDays, locale, 0)} ${pick(locale, "يوم كامل/سنة", "full days/yr")}` },
          { label: "Weekly Overtime Load", value: `${fmt(Math.max(0, workHrs - 40), locale, 0)} ${pick(locale, "ساعة إضافية", "hrs >40")}` },
        ],
        gauge: {
          value: burnoutScore,
          min: 0,
          max: 100,
          unit: "/100",
          statusLabel,
          statusTone,
          zones: [
            { label: pick(locale, "مستدام", "<35"), end: 35, tone: "safe" },
            { label: pick(locale, "مبكر", "35–64"), end: 65, tone: "warn" },
            { label: pick(locale, "مرتفع", "65–100"), end: 100, tone: "danger" },
          ],
        },
        breakdown: [
          { label: "Work & Screen Load", value: Math.max(1, Math.round(workPts + screenPts)), color: "#0ea5e9" },
          { label: "Exhaustion & Detachment", value: Math.max(1, Math.round(exhPts + detPts)), color: "#f43f5e" },
          { label: "Sleep Deficit Gap", value: Math.max(1, Math.round(sleepPts)), color: "#6366f1" },
        ],
        schedule: {
          headers: ["Reset Principle", "Action Guideline", "Expected Outcome"],
          rows: [
            [pick(locale, "قاعدة 20-20-20 للعين", "20-20-20 Eye Rule"), pick(locale, "كل 20 دقيقة انظر لمسافة 6م لمدة 20 ثانية", "Every 20 min look 20 ft for 20 sec"), pick(locale, "يقلل إجهاد العين والصداع", "Relieves digital eye strain")],
            [pick(locale, "موعد إغلاق العمل", "Hard Shutdown Ritual"), pick(locale, "إغلاق البريد والإشعارات بعد الساعة 6م", "Mute work alerts after hours"), pick(locale, "يعيد الفصل الذهني والراحة المسائية", "Restores evening mental recovery")],
            [pick(locale, "ساعات نوم محمية", "Protected Sleep Window"), pick(locale, "7.5–8 ساعات كأولوية يومية", "7.5–8 hrs non-negotiable"), pick(locale, "يرفع المرونة النفسية والتركيز", "Rebuilds emotional resilience")],
            [pick(locale, "يوم بلا شاشات أسبوعياً", "Weekly Offline Block"), pick(locale, "نصف يوم خارج الأجهزة", "Half-day device-free"), pick(locale, "يكسر حلقة الإرهاق الرقمي", "Breaks chronic dopamine fatigue")],
          ],
        },
      };
    },
  },
];
