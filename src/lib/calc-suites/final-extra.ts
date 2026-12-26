import { formatLocalizedCurrency } from "@/i18n/translations";
import { fmt, num, pick, type CalculatorDefinition } from "./types";

function formatClock(totalMinutes: number): string {
  const normalized = ((totalMinutes % 1440) + 1440) % 1440;
  const h24 = Math.floor(normalized / 60);
  const m = normalized % 60;
  const period = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${String(h12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${period}`;
}

export const FINAL_EXTRA_CALCULATORS: CalculatorDefinition[] = [
  {
    slug: "drywall-gypsum-estimator",
    category: "construction",
    name: "Drywall & Gypsum Board Estimator",
    nameAr: "حاسبة ألواح الجبس بورد ومستلزمات التشطيب",
    description:
      "Calculate gypsum boards needed, joint compound (kg), joint tape rolls, drywall screws, and total finishing cost from wall or ceiling dimensions, board size, and waste allowance.",
    descriptionAr:
      "احسب عدد ألواح الجبس بورد المطلوبة وكمية المعجون وشريط الفواصل وعدد المسامير والتكلفة الإجمالية بناءً على أبعاد الجدران أو السقف ومقاس اللوح القياسي ونسبة الهالك.",
    formula: "Boards = ⌈(Net Area × Sides × (1 + Waste%)) ÷ Board Area⌉",
    fields: [
      { key: "dwLength", label: "Wall / Ceiling Length (m)", labelAr: "طول الجدار أو السقف (متر)", defaultValue: 12, min: 0.5, step: "0.5" },
      { key: "dwHeight", label: "Height / Width (m)", labelAr: "الارتفاع أو العرض (متر)", defaultValue: 3, min: 0.5, step: "0.1" },
      { key: "dwOpeningsArea", label: "Doors / Windows Deduction (m²)", labelAr: "خصم الأبواب والنوافذ (م²)", defaultValue: 3.6, min: 0, step: "0.2" },
      {
        key: "dwSides",
        label: "Coverage Sides",
        labelAr: "عدد الأوجه",
        type: "select",
        defaultValue: "1",
        options: [
          { value: "1", label: "Single Side / Ceiling (1×)", labelAr: "وجه واحد / سقف (1×)" },
          { value: "2", label: "Double-Sided Partition (2×)", labelAr: "قاطع بوجهين (2×)" },
        ],
      },
      {
        key: "dwBoardSize",
        label: "Standard Board Size",
        labelAr: "مقاس اللوح القياسي",
        type: "select",
        defaultValue: "2.88",
        options: [
          { value: "2.88", label: "1.20 × 2.40 m (2.88 m²)", labelAr: "1.20 × 2.40 م (2.88 م²)" },
          { value: "3.24", label: "1.20 × 2.70 m (3.24 m²)", labelAr: "1.20 × 2.70 م (3.24 م²)" },
          { value: "3.60", label: "1.20 × 3.00 m (3.60 m²)", labelAr: "1.20 × 3.00 م (3.60 م²)" },
        ],
      },
      { key: "dwWastePct", label: "Waste Allowance (%)", labelAr: "نسبة الهالك والقص (%)", defaultValue: 10, min: 0, max: 40, step: "1" },
      { key: "dwPricePerBoard", label: "Price per Board", labelAr: "سعر اللوح الواحد", defaultValue: 14, min: 0, step: "0.5" },
    ],
    examples: [
      {
        slug: "living-room-ceiling-36sqm",
        title: "36 m² Living Room Ceiling (1.2×2.4m Boards)",
        titleAr: "سقف صالة 36 م² (ألواح 1.2×2.4 متر)",
        summary: "Estimates boards, compound, tape rolls, screws, and total cost with 10% waste.",
        summaryAr: "يحسب ألواح الجبس والمعجون وشريط الفواصل والمسامير والتكلفة مع هالك 10%.",
        inputs: {
          dwLength: 9,
          dwHeight: 4,
          dwOpeningsArea: 0,
          dwSides: "1",
          dwBoardSize: "2.88",
          dwWastePct: 10,
          dwPricePerBoard: 14,
        },
      },
      {
        slug: "office-partition-2-sides",
        title: "Double-Sided Office Partition (6m × 3m)",
        titleAr: "قاطع مكتبي بوجهين (6 م × 3 م)",
        summary: "Subtracts a 2 m² door opening on both sides using 1.2×3.0m gypsum sheets.",
        summaryAr: "يخصم مساحة باب 2 م² من الوجهين ويحسب مستلزمات التشطيب بألواح 1.2×3.0 م.",
        inputs: {
          dwLength: 6,
          dwHeight: 3,
          dwOpeningsArea: 2,
          dwSides: "2",
          dwBoardSize: "3.60",
          dwWastePct: 12,
          dwPricePerBoard: 18,
        },
      },
    ],
    compute: (v, locale, _fx, preferredCurrency) => {
      const len = Math.max(0.5, num(v.dwLength, 12));
      const height = Math.max(0.5, num(v.dwHeight, 3));
      const openings = Math.max(0, num(v.dwOpeningsArea, 3.6));
      const sides = num(v.dwSides, 1) === 2 ? 2 : 1;
      const boardArea = Math.max(1, num(v.dwBoardSize, 2.88));
      const wastePct = Math.min(40, Math.max(0, num(v.dwWastePct, 10)));
      const pricePerBoard = Math.max(0, num(v.dwPricePerBoard, 14));

      const rawAreaPerSide = Math.max(0.5, len * height - openings);
      const netArea = rawAreaPerSide * sides;
      const grossArea = netArea * (1 + wastePct / 100);
      const boardsNeeded = Math.ceil(grossArea / boardArea);

      // Standard finishing material ratios
      const compoundKg = netArea * 0.7; // ~0.7 kg joint compound per m²
      const tapeMeters = netArea * 1.15; // ~1.15 m paper/mesh tape per m²
      const tapeRolls90 = Math.ceil(tapeMeters / 90);
      const screwsCount = boardsNeeded * 32; // ~32 screws per board

      const boardsCost = boardsNeeded * pricePerBoard;
      const compoundCost = compoundKg * 0.85;
      const tapeCost = tapeRolls90 * 4.5;
      const screwsCost = Math.ceil(screwsCount / 250) * 6;
      const accessoriesCost = compoundCost + tapeCost + screwsCost;
      const totalCost = boardsCost + accessoriesCost;

      const boardOptions = [
        { label: "1.20 × 2.40 m", area: 2.88 },
        { label: "1.20 × 2.70 m", area: 3.24 },
        { label: "1.20 × 3.00 m", area: 3.6 },
      ];

      return {
        metrics: [
          {
            label: pick(locale, "عدد الألواح المطلوبة", "Gypsum Boards Needed"),
            value: `${boardsNeeded} ${pick(locale, "لوح", "boards")}`,
            highlight: true,
          },
          {
            label: pick(locale, "التكلفة الإجمالية التقديرية", "Estimated Total Cost"),
            value: formatLocalizedCurrency(totalCost, locale, preferredCurrency),
          },
          {
            label: pick(locale, "كمية المعجون المطلوبة", "Joint Compound Needed"),
            value: `${fmt(compoundKg, locale, 1)} kg`,
          },
          {
            label: pick(locale, "شريط الفواصل", "Joint Tape Needed"),
            value: `${fmt(tapeMeters, locale, 0)} m (${tapeRolls90} ${pick(locale, "لفة", "rolls")})`,
          },
          {
            label: pick(locale, "عدد مسامير الجبس", "Drywall Screws"),
            value: `${fmt(screwsCount, locale, 0)} ${pick(locale, "مسمار", "screws")}`,
          },
          {
            label: pick(locale, "المساحة الصافية / الإجمالية", "Net / Gross Area"),
            value: `${fmt(netArea, locale, 1)} / ${fmt(grossArea, locale, 1)} m²`,
          },
        ],
        breakdown: [
          { label: "Gypsum Boards", value: Number(boardsCost.toFixed(2)), color: "#0ea5e9" },
          { label: "Compound & Tape", value: Number((compoundCost + tapeCost).toFixed(2)), color: "#10b981" },
          { label: "Screws & Fasteners", value: Number(screwsCost.toFixed(2)), color: "#f59e0b" },
        ],
        schedule: {
          headers: ["Board Size", "Board Area", "Boards Needed", "Board Cost"],
          rows: boardOptions.map((opt) => {
            const count = Math.ceil(grossArea / opt.area);
            return [
              opt.label,
              `${opt.area.toFixed(2)} m²`,
              `${count} ${pick(locale, "لوح", "pcs")}`,
              formatLocalizedCurrency(count * pricePerBoard, locale, preferredCurrency),
            ];
          }),
        },
      };
    },
  },
  {
    slug: "ideal-bedtime-wakeup",
    category: "health",
    name: "Sleep Cycle & Ideal Bedtime Calculator",
    nameAr: "حاسبة دورات النوم وأفضل وقت للاستيقاظ",
    description:
      "Calculate the best bedtimes or wake-up times aligned to natural 90-minute sleep cycles plus fall-asleep latency (15 min), with alertness quality per cycle option.",
    descriptionAr:
      "احسب أفضل الأوقات المقترحة للنوم أو الاستيقاظ بناءً على دورات النوم الطبيعية (90 دقيقة لكل دورة) ووقت الاستغراق في النوم (15 دقيقة) مع جدول يوضح عدد الدورات وساعات النوم وجودة النشاط.",
    formula: "Ideal Time = Target Time ± (Cycles × 90 min + 15 min Latency)",
    fields: [
      {
        key: "slMode",
        label: "Calculation Mode",
        labelAr: "طريقة الحساب",
        type: "select",
        defaultValue: "wake",
        options: [
          { value: "wake", label: "I want to wake up at…", labelAr: "أريد الاستيقاظ الساعة…" },
          { value: "sleep", label: "I plan to sleep at…", labelAr: "أخطط للنوم الساعة…" },
        ],
      },
      { key: "slTargetHour", label: "Target Hour (0–23)", labelAr: "الساعة المستهدفة (0–23)", defaultValue: 6, min: 0, max: 23, step: "1" },
      { key: "slTargetMinute", label: "Target Minute (0–59)", labelAr: "الدقائق (0–59)", defaultValue: 30, min: 0, max: 59, step: "5" },
      { key: "slFallAsleepMins", label: "Fall-Asleep Latency (min)", labelAr: "وقت الاستغراق في النوم (دقيقة)", defaultValue: 15, min: 0, max: 60, step: "1" },
      { key: "slCycleMins", label: "Sleep Cycle Length (min)", labelAr: "مدة دورة النوم الواحدة (دقيقة)", defaultValue: 90, min: 70, max: 110, step: "5" },
    ],
    examples: [
      {
        slug: "wake-up-6-30-am",
        title: "Wake Up at 06:30 AM (Ideal Bedtimes)",
        titleAr: "الاستيقاظ الساعة 6:30 صباحاً (أفضل أوقات النوم)",
        summary: "Aligns 6, 5, 4, and 3 natural 90-minute cycles with 15 minutes to fall asleep.",
        summaryAr: "يعرض أفضل أوقات النوم لإكمال 6 أو 5 أو 4 دورات كاملة والاستيقاظ بنشاط.",
        inputs: {
          slMode: "wake",
          slTargetHour: 6,
          slTargetMinute: 30,
          slFallAsleepMins: 15,
          slCycleMins: 90,
        },
      },
      {
        slug: "sleep-at-11-00-pm",
        title: "Bedtime at 11:00 PM (Best Wake-Up Times)",
        titleAr: "النوم الساعة 11:00 مساءً (أفضل أوقات الاستيقاظ)",
        summary: "Recommends 6:45 AM (5 cycles / 7.5 hrs) or 8:15 AM (6 cycles / 9 hrs).",
        summaryAr: "يقترح الاستيقاظ 6:45 صباحاً (5 دورات) أو 8:15 صباحاً (6 دورات كاملة).",
        inputs: {
          slMode: "sleep",
          slTargetHour: 23,
          slTargetMinute: 0,
          slFallAsleepMins: 15,
          slCycleMins: 90,
        },
      },
    ],
    compute: (v, locale) => {
      const mode = String(v.slMode || "wake") === "sleep" ? "sleep" : "wake";
      const hour = Math.min(23, Math.max(0, Math.round(num(v.slTargetHour, 6))));
      const minute = Math.min(59, Math.max(0, Math.round(num(v.slTargetMinute, 30))));
      const latency = Math.min(60, Math.max(0, Math.round(num(v.slFallAsleepMins, 15))));
      const cycleMins = Math.min(110, Math.max(70, Math.round(num(v.slCycleMins, 90))));

      const anchor = hour * 60 + minute;
      const calcTime = (cycles: number) =>
        mode === "wake" ? anchor - (cycles * cycleMins + latency) : anchor + (cycles * cycleMins + latency);

      const t6 = formatClock(calcTime(6));
      const t5 = formatClock(calcTime(5));
      const t4 = formatClock(calcTime(4));
      const t3 = formatClock(calcTime(3));

      const optimalTotalMins = 5 * cycleMins;
      const deepSleepMins = Math.round(optimalTotalMins * 0.23);
      const remLightMins = optimalTotalMins - deepSleepMins;

      const rowsSpec = [
        { c: 6, qualityAr: "مثالي (تعافٍ كامل)", qualityEn: "Optimal (Full Recovery)" },
        { c: 5, qualityAr: "موصى به (نشاط عالٍ)", qualityEn: "Recommended (Refreshed)" },
        { c: 4, qualityAr: "مقبول (طاقة متوسطة)", qualityEn: "Fair (Minimum Daily)" },
        { c: 3, qualityAr: "قصير (للضرورة فقط)", qualityEn: "Short (Emergency Only)" },
      ];

      return {
        metrics: [
          {
            label:
              mode === "wake"
                ? pick(locale, "أفضل وقت للنوم (5 دورات)", "Best Bedtime (5 Cycles)")
                : pick(locale, "أفضل وقت للاستيقاظ (5 دورات)", "Best Wake-Up (5 Cycles)"),
            value: t5,
            highlight: true,
          },
          {
            label: pick(locale, "خيار النوم الكامل (6 دورات)", "Full Rest Option (6 Cycles)"),
            value: t6,
          },
          {
            label: pick(locale, "الخيار العملي (4 دورات)", "Minimum Option (4 Cycles)"),
            value: t4,
          },
          {
            label: pick(locale, "خيار قصير (3 دورات)", "Short Nap-Night (3 Cycles)"),
            value: t3,
          },
          {
            label: pick(locale, "ساعات النوم الموصى بها (5 دورات)", "Recommended Sleep Duration"),
            value: `${fmt(optimalTotalMins / 60, locale, 1)} ${pick(locale, "ساعة", "hrs")}`,
          },
          {
            label: pick(locale, "الوقت الإجمالي في السرير", "Total Time in Bed (5 Cycles)"),
            value: `${fmt((optimalTotalMins + latency) / 60, locale, 2)} ${pick(locale, "ساعة", "hrs")}`,
          },
        ],
        breakdown: [
          { label: "Light & REM Sleep", value: remLightMins, color: "#0ea5e9" },
          { label: "Deep Sleep", value: deepSleepMins, color: "#6366f1" },
          { label: "Fall-Asleep Time", value: latency, color: "#f59e0b" },
        ],
        gauge: {
          value: Number(Math.min(10, Math.max(4, optimalTotalMins / 60)).toFixed(2)),
          min: 4,
          max: 10,
          unit: pick(locale, "ساعة", "hrs"),
          statusLabel:
            optimalTotalMins / 60 >= 7 && optimalTotalMins / 60 <= 9
              ? pick(locale, "نطاق مثالي للبالغين (7–9 ساعات) ✓", "Optimal Adult Target (7–9 hrs) ✓")
              : optimalTotalMins / 60 < 7
                ? pick(locale, "أقل من الموصى به (<7 ساعات)", "Below Recommended (<7 hrs)")
                : pick(locale, "أطول من المعتاد (>9 ساعات)", "Extended Duration (>9 hrs)"),
          statusTone:
            optimalTotalMins / 60 >= 7 && optimalTotalMins / 60 <= 9
              ? "safe"
              : optimalTotalMins / 60 < 7
                ? "warn"
                : "info",
          zones: [
            { label: pick(locale, "قصير", "<6h"), end: 6, tone: "danger" },
            { label: pick(locale, "حدي", "6–7h"), end: 7, tone: "warn" },
            { label: pick(locale, "مثالي", "7–9h"), end: 9, tone: "safe" },
            { label: pick(locale, "ممتد", "9–10h"), end: 10, tone: "info" },
          ],
        },
        timeline: {
          title: pick(locale, "جودة النشاط المتوقعة عند نهاية كل دورة نوم", "Expected Wake Alertness by Completed Cycle"),
          unit: "%",
          thresholdValue: 80,
          thresholdLabel: pick(locale, "عتبة النشاط العالي (5 دورات)", "High Alertness Target (5 Cycles)"),
          points: [
            { label: pick(locale, "دورة 1", "C1"), value: 30, tone: "danger" },
            { label: pick(locale, "دورة 2", "C2"), value: 45, tone: "danger" },
            { label: pick(locale, "دورة 3", "C3"), value: 62, tone: "warn" },
            { label: pick(locale, "دورة 4", "C4"), value: 76, tone: "warn" },
            { label: pick(locale, "دورة 5", "C5"), value: 92, tone: "safe" },
            { label: pick(locale, "دورة 6", "C6"), value: 96, tone: "safe" },
          ],
        },
        schedule: {
          headers: ["Sleep Cycles", "Suggested Time", "Sleep Duration", "Alertness Quality"],
          rows: rowsSpec.map((item) => {
            const hrs = (item.c * cycleMins) / 60;
            return [
              locale === "ar" ? `${item.c} دورات` : `${item.c} cycles`,
              formatClock(calcTime(item.c)),
              `${fmt(hrs, locale, 1)} ${pick(locale, "ساعة", "hrs")}`,
              pick(locale, item.qualityAr, item.qualityEn),
            ];
          }),
        },
      };
    },
  },
];
