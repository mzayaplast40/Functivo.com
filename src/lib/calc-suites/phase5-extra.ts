import { formatLocalizedCurrency } from "@/i18n/translations";
import { fmt, num, pick, safeDiv, type CalculatorDefinition } from "./types";

export const PHASE5_EXTRA_CALCULATORS: CalculatorDefinition[] = [
  {
    slug: "study-plan-spaced-revision",
    category: "education",
    name: "Study Plan & Spaced Revision Scheduler",
    nameAr: "حاسبة تقسيم خطة المذاكرة ومراجعة الدروس",
    description:
      "Calculate daily and weekly pages or lectures to finish before your exam, excluding rest days, with an automatic spaced-revision schedule (Day 1, 3, 7, 14 & Exam Eve).",
    descriptionAr:
      "احسب عدد الصفحات أو المحاضرات المطلوب إنجازها يومياً وأسبوعياً قبل الامتحان بعد خصم أيام الراحة، مع جدول زمني ذكي للمراجعة المتباعدة لضمان تثبيت المعلومات.",
    formula: "Daily Target = Total Units ÷ Active Study Days (incl. Buffer%)",
    fields: [
      { key: "spTotalUnits", label: "Total Pages / Lectures", labelAr: "إجمالي الصفحات أو المحاضرات", defaultValue: 320, min: 1, step: "1" },
      {
        key: "spUnitType",
        label: "Content Unit",
        labelAr: "نوع المحتوى الدراسي",
        type: "select",
        defaultValue: "pages",
        options: [
          { value: "pages", label: "Pages", labelAr: "صفحة" },
          { value: "lectures", label: "Lectures / Lessons", labelAr: "محاضرة / درس" },
          { value: "chapters", label: "Chapters", labelAr: "فصل" },
        ],
      },
      { key: "spDaysUntilExam", label: "Days Until Exam", labelAr: "الأيام المتبقية حتى الامتحان", defaultValue: 30, min: 2, max: 365, step: "1" },
      { key: "spRestDaysPerWeek", label: "Rest Days per Week", labelAr: "أيام الراحة في الأسبوع", defaultValue: 1, min: 0, max: 5, step: "1" },
      { key: "spRevisionReservePct", label: "Final Revision Reserve (%)", labelAr: "نسبة وقت المراجعة النهائية (%)", defaultValue: 20, min: 0, max: 50, step: "5" },
      { key: "spMinutesPerUnit", label: "Minutes per Unit", labelAr: "دقائق المذاكرة لكل وحدة", defaultValue: 6, min: 1, max: 240, step: "1" },
    ],
    examples: [
      {
        slug: "finals-320-pages-30d",
        title: "320 Pages in 30 Days (1 Rest Day/Wk)",
        titleAr: "مذاكرة 320 صفحة خلال 30 يوماً (يوم راحة أسبوعياً)",
        summary: "Reserves 20% of active days for final revision and builds a spaced-review checkpoint plan.",
        summaryAr: "يحجز 20% من الأيام للمراجعة النهائية ويقسم الصفحات مع خطة مراجعة متباعدة.",
        inputs: {
          spTotalUnits: 320,
          spUnitType: "pages",
          spDaysUntilExam: 30,
          spRestDaysPerWeek: 1,
          spRevisionReservePct: 20,
          spMinutesPerUnit: 6,
        },
      },
      {
        slug: "medical-48-lectures-21d",
        title: "48 Lectures in 21 Days (Intensive)",
        titleAr: "إنهاء 48 محاضرة خلال 21 يوماً (مكثّف)",
        summary: "Intensive 3-week exam schedule estimating daily lectures and hours required.",
        summaryAr: "جدول مراجعة مكثّف لمدة 3 أسابيع يوضح المحاضرات والساعات اليومية المطلوبة.",
        inputs: {
          spTotalUnits: 48,
          spUnitType: "lectures",
          spDaysUntilExam: 21,
          spRestDaysPerWeek: 1,
          spRevisionReservePct: 15,
          spMinutesPerUnit: 45,
        },
      },
    ],
    compute: (v, locale) => {
      const totalUnits = Math.max(1, Math.round(num(v.spTotalUnits, 320)));
      const unitType = String(v.spUnitType || "pages");
      const totalDays = Math.max(2, Math.round(num(v.spDaysUntilExam, 30)));
      const restPerWeek = Math.min(5, Math.max(0, Math.round(num(v.spRestDaysPerWeek, 1))));
      const reservePct = Math.min(50, Math.max(0, num(v.spRevisionReservePct, 20)));
      const minsPerUnit = Math.max(1, num(v.spMinutesPerUnit, 6));

      const unitLabel =
        unitType === "lectures"
          ? pick(locale, "محاضرة", "lectures")
          : unitType === "chapters"
            ? pick(locale, "فصل", "chapters")
            : pick(locale, "صفحة", "pages");

      const estRestDays = Math.min(totalDays - 1, Math.floor((totalDays / 7) * restPerWeek));
      const activeDays = Math.max(1, totalDays - estRestDays);
      const revisionDays = activeDays > 2 ? Math.max(1, Math.round((activeDays * reservePct) / 100)) : 0;
      const learningDays = Math.max(1, activeDays - revisionDays);

      const dailyTarget = totalUnits / learningDays;
      const studyDaysPerWeek = Math.max(1, 7 - restPerWeek);
      const weeklyTarget = Math.min(totalUnits, dailyTarget * studyDaysPerWeek);
      const dailyHours = (dailyTarget * minsPerUnit) / 60;
      const totalStudyHours = (totalUnits * minsPerUnit) / 60;

      const phases = [
        { key: "initial", dayOffset: 1, share: 100, retention: "Base" },
        { key: "r1", dayOffset: Math.min(totalDays, Math.max(2, Math.round(learningDays * 0.2))), share: 20, retention: "Day +1 / +3" },
        { key: "r2", dayOffset: Math.min(totalDays, Math.max(3, Math.round(learningDays * 0.45))), share: 45, retention: "Day +7" },
        { key: "r3", dayOffset: Math.min(totalDays, Math.max(4, Math.round(learningDays * 0.75))), share: 75, retention: "Day +14" },
        { key: "r4", dayOffset: Math.min(totalDays, learningDays), share: 100, retention: "Complete Pass" },
        { key: "final", dayOffset: totalDays, share: 100, retention: "Exam Eve" },
      ];

      const phaseLabels: Record<string, [string, string]> = {
        initial: ["بداية التعلّم الأولي", "Initial Study Start"],
        r1: ["مراجعة التثبيت الأولى", "Spaced Review #1"],
        r2: ["مراجعة التثبيت الثانية", "Spaced Review #2"],
        r3: ["مراجعة منتصف المنهج", "Mid-Syllabus Recall"],
        r4: ["إتمام المنهج الأساسي", "Core Syllabus Done"],
        final: ["المراجعة الشاملة للامتحان", "Final Exam Review"],
      };

      return {
        metrics: [
          {
            label: pick(locale, "المعدل اليومي المطلوب", "Daily Study Target"),
            value: `${fmt(dailyTarget, locale, 1)} ${unitLabel}`,
            highlight: true,
          },
          {
            label: pick(locale, "المعدل الأسبوعي", "Weekly Target"),
            value: `${fmt(weeklyTarget, locale, 0)} ${unitLabel}`,
          },
          {
            label: pick(locale, "الوقت اليومي المقدر", "Estimated Daily Time"),
            value: `${fmt(dailyHours, locale, 1)} ${pick(locale, "ساعة/يوم", "hrs/day")}`,
          },
          {
            label: pick(locale, "أيام الدراسة الفعلية (إنجاز المنهج)", "Active Learning Days"),
            value: `${learningDays} ${pick(locale, "يوم", "days")}`,
          },
          {
            label: pick(locale, "أيام المراجعة النهائية المحجوزة", "Final Revision Days"),
            value: `${revisionDays} ${pick(locale, "يوم", "days")}`,
          },
          {
            label: pick(locale, "إجمالي ساعات المنهج", "Total Study Hours"),
            value: `${fmt(totalStudyHours, locale, 1)} ${pick(locale, "ساعة", "hrs")}`,
          },
        ],
        breakdown: [
          { label: "Learning Days", value: learningDays, color: "#0ea5e9" },
          { label: "Revision Days", value: revisionDays, color: "#10b981" },
          { label: "Rest Days", value: estRestDays, color: "#94a3b8" },
        ],
        schedule: {
          headers: ["Revision Stage", "Target Day", "Cumulative Units", "Review Cycle"],
          rows: phases.map((ph) => [
            pick(locale, phaseLabels[ph.key][0], phaseLabels[ph.key][1]),
            locale === "ar" ? `اليوم ${ph.dayOffset}` : `Day ${ph.dayOffset}`,
            `${Math.round((totalUnits * ph.share) / 100)} ${unitLabel}`,
            ph.retention,
          ]),
        },
      };
    },
  },
  {
    slug: "appliance-electricity-kwh",
    category: "trending",
    name: "Appliance Electricity Cost & kWh Calculator",
    nameAr: "حاسبة تكلفة استهلاك الأجهزة الكهربائية وفاتورة الكهرباء",
    description:
      "Calculate daily, monthly, and annual kWh usage and electricity bill cost in your selected currency from appliance wattage, quantity, active & standby hours, and kWh tariff.",
    descriptionAr:
      "احسب الاستهلاك اليومي والشهري والسنوي بالكيلوواط/ساعة والتكلفة المالية بالعملة المختارة بناءً على قدرة الجهاز بالواط (Watts) وساعات التشغيل اليومية وسعر الشريحة.",
    formula: "kWh/Day = (Watts × Qty × Hours) ÷ 1000 ; Cost = kWh × Tariff",
    fields: [
      { key: "elWatts", label: "Appliance Power (Watts)", labelAr: "قدرة الجهاز (واط / Watts)", defaultValue: 1500, min: 1, step: "10" },
      { key: "elQty", label: "Number of Appliances", labelAr: "عدد الأجهزة", defaultValue: 1, min: 1, max: 100, step: "1" },
      { key: "elHoursPerDay", label: "Active Hours per Day", labelAr: "ساعات التشغيل الفعلية يومياً", defaultValue: 6, min: 0.1, max: 24, step: "0.5" },
      { key: "elStandbyWatts", label: "Standby Power (Watts)", labelAr: "استهلاك وضع الاستعداد (واط)", defaultValue: 5, min: 0, max: 500, step: "1" },
      { key: "elDaysPerMonth", label: "Operating Days / Month", labelAr: "أيام التشغيل في الشهر", defaultValue: 30, min: 1, max: 31, step: "1" },
      { key: "elTariffPerKwh", label: "Electricity Rate (per kWh)", labelAr: "سعر الكيلوواط/ساعة", defaultValue: 0.18, min: 0.01, step: "0.01" },
    ],
    examples: [
      {
        slug: "ac-unit-1500w-6h",
        title: "1,500W Air Conditioner (6 hrs/day)",
        titleAr: "مكيف هواء 1,500 واط (6 ساعات يومياً)",
        summary: "Shows exact monthly kWh and annual electricity cost at 0.18 per kWh.",
        summaryAr: "يحسب استهلاك المكيف الشهري بالكيلوواط/ساعة والتكلفة السنوية بسعر شريحة 0.18.",
        inputs: {
          elWatts: 1500,
          elQty: 1,
          elHoursPerDay: 6,
          elStandbyWatts: 5,
          elDaysPerMonth: 30,
          elTariffPerKwh: 0.18,
        },
      },
      {
        slug: "gaming-pc-450w-4h",
        title: "450W Gaming PC & Monitor (4 hrs/day)",
        titleAr: "حاسوب ألعاب 450 واط مع شاشة (4 ساعات يومياً)",
        summary: "Estimates power cost including 12W standby draw at 0.22 per kWh.",
        summaryAr: "يقدّر فاتورة تشغيل الكمبيوتر اليومية والشهرية شاملة وضع الاستعداد بسعر 0.22.",
        inputs: {
          elWatts: 450,
          elQty: 1,
          elHoursPerDay: 4,
          elStandbyWatts: 12,
          elDaysPerMonth: 30,
          elTariffPerKwh: 0.22,
        },
      },
    ],
    compute: (v, locale, _fx, preferredCurrency) => {
      const watts = Math.max(1, num(v.elWatts, 1500));
      const qty = Math.max(1, Math.round(num(v.elQty, 1)));
      const hours = Math.min(24, Math.max(0, num(v.elHoursPerDay, 6)));
      const standbyW = Math.max(0, num(v.elStandbyWatts, 5));
      const daysPerMonth = Math.min(31, Math.max(1, Math.round(num(v.elDaysPerMonth, 30))));
      const tariff = Math.max(0.001, num(v.elTariffPerKwh, 0.18));

      const standbyHours = Math.max(0, 24 - hours);
      const activeDailyKwh = (watts * qty * hours) / 1000;
      const standbyDailyKwh = (standbyW * qty * standbyHours) / 1000;
      const dailyKwh = activeDailyKwh + standbyDailyKwh;

      const monthlyKwh = dailyKwh * daysPerMonth;
      const yearlyKwh = monthlyKwh * 12;

      const dailyCost = dailyKwh * tariff;
      const monthlyCost = monthlyKwh * tariff;
      const yearlyCost = yearlyKwh * tariff;
      const co2YearlyKg = yearlyKwh * 0.42;

      const usageTiers = [2, 4, 6, 8, 12, 24];

      return {
        metrics: [
          {
            label: pick(locale, "التكلفة الشهرية التقديرية", "Estimated Monthly Cost"),
            value: formatLocalizedCurrency(monthlyCost, locale, preferredCurrency),
            highlight: true,
          },
          {
            label: pick(locale, "التكلفة السنوية", "Annual Electricity Cost"),
            value: formatLocalizedCurrency(yearlyCost, locale, preferredCurrency),
          },
          {
            label: pick(locale, "التكلفة اليومية", "Daily Cost"),
            value: formatLocalizedCurrency(dailyCost, locale, preferredCurrency),
          },
          {
            label: pick(locale, "الاستهلاك الشهري (kWh)", "Monthly Usage (kWh)"),
            value: `${fmt(monthlyKwh, locale, 1)} kWh`,
          },
          {
            label: pick(locale, "الاستهلاك السنوي (kWh)", "Annual Usage (kWh)"),
            value: `${fmt(yearlyKwh, locale, 0)} kWh`,
          },
          {
            label: pick(locale, "البصمة الكربونية السنوية", "Estimated CO₂ / Year"),
            value: `${fmt(co2YearlyKg, locale, 0)} kg`,
          },
        ],
        breakdown: [
          { label: "Active Usage", value: Number((activeDailyKwh * daysPerMonth).toFixed(2)), color: "#f59e0b" },
          { label: "Standby Draw", value: Number((standbyDailyKwh * daysPerMonth).toFixed(2)), color: "#64748b" },
        ],
        schedule: {
          headers: ["Daily Hours", "Monthly kWh", "Monthly Cost", "Annual Cost"],
          rows: usageTiers.map((h) => {
            const kwhDay = (watts * qty * h) / 1000 + (standbyW * qty * Math.max(0, 24 - h)) / 1000;
            const kwhMo = kwhDay * daysPerMonth;
            const costMo = kwhMo * tariff;
            return [
              locale === "ar" ? `${h} ساعة` : `${h} hrs`,
              `${fmt(kwhMo, locale, 1)} kWh`,
              formatLocalizedCurrency(costMo, locale, preferredCurrency),
              formatLocalizedCurrency(costMo * 12, locale, preferredCurrency),
            ];
          }),
        },
      };
    },
  },
  {
    slug: "habit-savings-compound",
    category: "trending",
    name: "Habit Savings & Compound Wealth Calculator",
    nameAr: "حاسبة التوفير من الإقلاع عن التدخين أو القهوة اليومية",
    description:
      "Calculate cash saved, compound investment growth, calories avoided, and time reclaimed when quitting or cutting back a daily habit like smoking, specialty coffee, or delivery snacks.",
    descriptionAr:
      "احسب الأموال المتراكمة والعائد الاستثماري المركب والسعرات الحرارية والوقت المحفوظ عند تقليل أو إيقاف عادة يومية مكلفة مثل التدخين أو القهوة الجاهزة على مدار السنوات.",
    formula: "FV = Annual Savings × [((1 + r)^t - 1) ÷ r]",
    fields: [
      {
        key: "hbPreset",
        label: "Habit Type",
        labelAr: "نوع العادة اليومية",
        type: "select",
        defaultValue: "smoking",
        options: [
          { value: "smoking", label: "Smoking (Packs / Cigarettes)", labelAr: "التدخين (علب / سجائر)" },
          { value: "coffee", label: "Daily Coffee / Cafe", labelAr: "القهوة الجاهزة اليومية" },
          { value: "delivery", label: "Takeout / Snacks / Other", labelAr: "الطلبات السريعة / عادة أخرى" },
        ],
      },
      { key: "hbCostPerUnit", label: "Cost per Unit", labelAr: "تكلفة الوحدة الواحدة", defaultValue: 6, min: 0.1, step: "0.5" },
      { key: "hbUnitsPerDay", label: "Units per Day", labelAr: "عدد المرات أو العلب يومياً", defaultValue: 1, min: 0.1, max: 50, step: "0.5" },
      { key: "hbCaloriesPerUnit", label: "Calories per Unit (optional)", labelAr: "السعرات لكل وحدة (اختياري)", defaultValue: 0, min: 0, step: "10" },
      { key: "hbMinutesPerUnit", label: "Minutes Spent per Unit", labelAr: "الوقت المستغرق لكل مرة (دقائق)", defaultValue: 25, min: 0, max: 240, step: "5" },
      { key: "hbAnnualReturnPct", label: "Investment Return (%/yr)", labelAr: "العائد الاستثماري السنوي (%)", defaultValue: 7, min: 0, max: 30, step: "0.5" },
      { key: "hbYears", label: "Projection Horizon (Years)", labelAr: "مدة الحساب (سنوات)", defaultValue: 10, min: 1, max: 40, step: "1" },
    ],
    examples: [
      {
        slug: "quit-smoking-10yr",
        title: "Quit 1 Pack/Day Smoking (10 Years)",
        titleAr: "الإقلاع عن علبة سجائر يومياً (10 سنوات)",
        summary: "Shows direct cash saved, invested value at 7%/yr, and hours reclaimed over a decade.",
        summaryAr: "يحسب المال الموفر وقيمته الاستثمارية بعائد 7% والوقت المستعاد خلال 10 سنوات.",
        inputs: {
          hbPreset: "smoking",
          hbCostPerUnit: 6,
          hbUnitsPerDay: 1,
          hbCaloriesPerUnit: 0,
          hbMinutesPerUnit: 35,
          hbAnnualReturnPct: 7,
          hbYears: 10,
        },
      },
      {
        slug: "skip-daily-coffee-5yr",
        title: "Skip $5 Daily Specialty Coffee (5 Years)",
        titleAr: "توفير قهوة جاهزة يومية بقيمة 5 (5 سنوات)",
        summary: "Calculates cash saved, 45,000+ kcal avoided/yr, and compound return at 6% over 5 years.",
        summaryAr: "يقدّر الوفر المالي والسعرات المحذوفة ونمو الاستثمار بعائد 6% خلال 5 سنوات.",
        inputs: {
          hbPreset: "coffee",
          hbCostPerUnit: 5,
          hbUnitsPerDay: 1,
          hbCaloriesPerUnit: 220,
          hbMinutesPerUnit: 15,
          hbAnnualReturnPct: 6,
          hbYears: 5,
        },
      },
    ],
    compute: (v, locale, _fx, preferredCurrency) => {
      const cost = Math.max(0.1, num(v.hbCostPerUnit, 6));
      const unitsDay = Math.max(0.1, num(v.hbUnitsPerDay, 1));
      const calUnit = Math.max(0, num(v.hbCaloriesPerUnit, 0));
      const minsUnit = Math.max(0, num(v.hbMinutesPerUnit, 25));
      const annualRate = Math.min(30, Math.max(0, num(v.hbAnnualReturnPct, 7))) / 100;
      const years = Math.min(40, Math.max(1, Math.round(num(v.hbYears, 10))));

      const dailySpend = cost * unitsDay;
      const monthlySpend = dailySpend * 30.4375;
      const annualSpend = dailySpend * 365;
      const directTotal = annualSpend * years;

      const futureValue =
        annualRate > 0 ? annualSpend * ((Math.pow(1 + annualRate, years) - 1) / annualRate) : directTotal;
      const compoundGain = Math.max(0, futureValue - directTotal);

      const hoursReclaimedTotal = (minsUnit * unitsDay * 365 * years) / 60;
      const caloriesAvoidedYear = calUnit * unitsDay * 365;

      const milestones = Array.from(new Set([1, 3, 5, 10, 15, 20, years]))
        .filter((y) => y <= Math.max(years, 20))
        .sort((a, b) => a - b)
        .slice(0, 6);

      return {
        metrics: [
          {
            label: pick(locale, "قيمة التوفير مع الاستثمار المركب", "Invested Habit Wealth"),
            value: formatLocalizedCurrency(futureValue, locale, preferredCurrency),
            highlight: true,
          },
          {
            label: pick(locale, "إجمالي المال الموفر مباشرة", "Direct Cash Saved"),
            value: formatLocalizedCurrency(directTotal, locale, preferredCurrency),
          },
          {
            label: pick(locale, "أرباح الاستثمار المركب", "Compound Growth Earned"),
            value: formatLocalizedCurrency(compoundGain, locale, preferredCurrency),
          },
          {
            label: pick(locale, "التوفير الشهري", "Monthly Savings"),
            value: formatLocalizedCurrency(monthlySpend, locale, preferredCurrency),
          },
          {
            label: pick(locale, "الوقت المستعاد خلال الفترة", "Time Reclaimed"),
            value: `${fmt(hoursReclaimedTotal, locale, 0)} ${pick(locale, "ساعة", "hrs")}`,
          },
          {
            label: pick(locale, "السعرات الحرارية الموفرة سنوياً", "Calories Avoided / Year"),
            value:
              caloriesAvoidedYear > 0
                ? `${fmt(caloriesAvoidedYear, locale, 0)} kcal`
                : `${fmt(safeDiv(hoursReclaimedTotal, 24, 0), locale, 1)} ${pick(locale, "يوم", "days")}`,
          },
        ],
        breakdown: [
          { label: "Direct Cash Saved", value: Number(directTotal.toFixed(0)), color: "#10b981" },
          { label: "Compound Growth", value: Number(compoundGain.toFixed(0)), color: "#0ea5e9" },
        ],
        schedule: {
          headers: ["Milestone", "Cash Saved", "Invested Value", "Hours Reclaimed"],
          rows: milestones.map((y) => {
            const cash = annualSpend * y;
            const fv = annualRate > 0 ? annualSpend * ((Math.pow(1 + annualRate, y) - 1) / annualRate) : cash;
            const hrs = (minsUnit * unitsDay * 365 * y) / 60;
            return [
              locale === "ar" ? `${y} سنة` : `${y} yrs`,
              formatLocalizedCurrency(cash, locale, preferredCurrency),
              formatLocalizedCurrency(fv, locale, preferredCurrency),
              `${fmt(hrs, locale, 0)} h`,
            ];
          }),
        },
      };
    },
  },
];
