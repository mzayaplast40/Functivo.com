import { LOCALES } from "@/i18n/translations";
import { type CalculatorDefinition, cur, fmt, num, pct, pick, safeDiv } from "@/lib/calc-suites/types";

function gcdInt(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function parseIsoDate(str: string, fallback: string): Date {
  const m = String(str || "").trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return parseIsoDate(fallback, "2026-10-01");
  const y = Number(m[1]);
  const mo = Number(m[2]) - 1;
  const d = Number(m[3]);
  const dt = new Date(Date.UTC(y, mo, d));
  if (Number.isNaN(dt.getTime())) return new Date(Date.UTC(2026, 9, 1));
  return dt;
}

function addDaysUtc(date: Date, days: number): Date {
  const out = new Date(date.getTime());
  out.setUTCDate(out.getUTCDate() + Math.round(days));
  return out;
}

function fmtDateLocale(date: Date, locale: keyof typeof LOCALES): string {
  return new Intl.DateTimeFormat(LOCALES[locale].intlTag, {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export const WORLD_TOP_CALCULATORS: CalculatorDefinition[] = [
  {
    slug: "pregnancy-due-date",
    category: "health",
    name: "Pregnancy Due Date & Trimester (Naegele)",
    nameAr: "حاسبة موعد الولادة وعمر الحمل ومراحله",
    description:
      "Estimate expected delivery date (EDD), gestational age in weeks and days, conception window, and trimester milestones using Naegele's Rule with LMP, Conception Date, or IVF Day-5 transfer.",
    descriptionAr:
      "احسبي موعد الولادة المتوقع، وعمر الحمل بالأسابيع والأيام، ونسبة التقدم، والأثلاث الثلاثة عبر قاعدة نيجل (مع تصحيح طول الدورة) أو تاريخ الإخصاب أو ترجيع الأجنة IVF.",
    formula: "EDD = LMP + 280 + (Cycle − 28) | Conception + 266 | IVF D5 + 261",
    fields: [
      {
        key: "calcMethod",
        label: "Calculation Method",
        labelAr: "طريقة الحساب",
        type: "select",
        defaultValue: "lmp",
        options: [
          { value: "lmp", label: "Last Period (LMP · Naegele)", labelAr: "أول يوم لآخر دورة (قاعدة نيجل)" },
          { value: "conception", label: "Conception / Ovulation Date", labelAr: "تاريخ الإخصاب / التبويض" },
          { value: "ivf5", label: "IVF Day-5 Embryo Transfer", labelAr: "ترجيع أجنة اليوم الخامس (IVF)" },
        ],
      },
      { key: "lmpDate", label: "Start / Reference Event Date (YYYY-MM-DD)", labelAr: "تاريخ الدورة / الإخصاب / الترجيع", type: "text", defaultValue: "2026-09-15" },
      { key: "cycleLen", label: "Average Cycle Length (days)", labelAr: "طول الدورة الشهرية (يوم)", defaultValue: 28, min: 21, max: 40, step: "1" },
      { key: "refDate", label: "Reference Date (YYYY-MM-DD)", labelAr: "تاريخ اليوم / المقارنة (YYYY-MM-DD)", type: "text", defaultValue: "2026-12-19" },
    ],
    examples: [
      {
        slug: "lmp-28-day-cycle",
        title: "28-Day Cycle Example",
        titleAr: "مثال دورة منتظمة 28 يوماً",
        summary: "Shows estimated delivery date, gestational week, progress %, and trimester checkpoints.",
        summaryAr: "يعرض موعد الولادة المتوقع والأسبوع الحالي ونسبة التقدم ومراحل الحمل الثلاث.",
        inputs: { calcMethod: "lmp", lmpDate: "2026-09-15", cycleLen: 28, refDate: "2026-12-19" },
      },
      {
        slug: "conception-date-edd",
        title: "From Conception Date",
        titleAr: "الحساب من تاريخ الإخصاب",
        summary: "Uses exact 266-day gestation from ovulation/conception date.",
        summaryAr: "يعتمد 266 يوماً من تاريخ الإخصاب الفعلي لتقدير موعد الولادة بدقة.",
        inputs: { calcMethod: "conception", lmpDate: "2026-09-29", cycleLen: 28, refDate: "2026-12-19" },
      },
    ],
    compute: (v, locale) => {
      const method = String(v.calcMethod || "lmp");
      const baseDate = parseIsoDate(String(v.lmpDate || ""), "2026-09-15");
      const ref = parseIsoDate(String(v.refDate || ""), "2026-12-19");
      const cycle = Math.min(40, Math.max(21, Math.round(num(v.cycleLen, 28))));
      const adj = method === "lmp" ? cycle - 28 : 0;

      const lmp =
        method === "conception"
          ? addDaysUtc(baseDate, -14)
          : method === "ivf5"
          ? addDaysUtc(baseDate, -19)
          : baseDate;

      const edd = addDaysUtc(lmp, 280 + adj);
      const ovulation = addDaysUtc(lmp, 14 + adj);
      const t2Start = addDaysUtc(lmp, 91);
      const t3Start = addDaysUtc(lmp, 189);
      const fullTerm = addDaysUtc(lmp, 259 + adj);

      const totalDays = 280 + adj;
      const elapsedDays = Math.max(0, Math.floor((ref.getTime() - lmp.getTime()) / 86400000));
      const weeks = Math.floor(elapsedDays / 7);
      const remDays = elapsedDays % 7;
      const daysLeft = Math.max(0, Math.ceil((edd.getTime() - ref.getTime()) / 86400000));
      const progressPct = Math.min(100, Math.max(0, (elapsedDays / totalDays) * 100));

      const trimester =
        weeks < 13
          ? locale === "ar" ? "الأول" : "1st"
          : weeks < 27
            ? locale === "ar" ? "الثاني" : "2nd"
            : locale === "ar" ? "الثالث" : "3rd";

      const tone: "info" | "safe" | "warn" =
        weeks < 13 ? "info" : weeks < 37 ? "safe" : "warn";

      return {
        metrics: [
          { label: "Estimated Due Date", value: fmtDateLocale(edd, locale), highlight: true },
          { label: "Current Gestational Age", value: locale === "ar" ? `${weeks} أسبوع و ${remDays} يوم` : `${weeks}w ${remDays}d` },
          { label: "Pregnancy Progress", value: `${fmt(progressPct, locale, 1)}%` },
          { label: "Current Trimester", value: trimester },
          { label: "Days Remaining", value: `${daysLeft}` },
          { label: "Estimated Conception", value: fmtDateLocale(ovulation, locale) },
        ],
        breakdown: [
          { label: "Completed Days", value: Math.min(totalDays, elapsedDays), color: "#ec4899" },
          { label: "Remaining Days", value: daysLeft, color: "#0ea5e9" },
        ],
        gauge: {
          value: Math.min(40, Math.max(0, weeks)),
          min: 0,
          max: 40,
          unit: "wk",
          statusLabel:
            locale === "ar"
              ? `الثلث ${trimester} · الأسبوع ${weeks}`
              : `Trimester ${trimester} · Week ${weeks}`,
          statusTone: tone,
          zones: [
            { label: locale === "ar" ? "الأول" : "T1", end: 13, tone: "info" },
            { label: locale === "ar" ? "الثاني" : "T2", end: 27, tone: "safe" },
            { label: locale === "ar" ? "الثالث" : "T3", end: 40, tone: "warn" },
          ],
        },
        schedule: {
          headers: ["Milestone", "Date", "Week"],
          rows: [
            ["Conception Window", fmtDateLocale(ovulation, locale), "Week 2"],
            ["2nd Trimester Starts", fmtDateLocale(t2Start, locale), "Week 13"],
            ["3rd Trimester Starts", fmtDateLocale(t3Start, locale), "Week 27"],
            ["Early Full Term", fmtDateLocale(fullTerm, locale), "Week 37"],
            ["Estimated Due Date", fmtDateLocale(edd, locale), "Week 40"],
          ],
        },
      };
    },
  },
  {
    slug: "heart-rate-zones",
    category: "health",
    name: "Target Heart Rate & Zones",
    nameAr: "حاسبة مناطق نبض القلب للتمرين",
    description:
      "Calculate maximum heart rate, heart rate reserve (HRR), and 5 personalized Karvonen training zones for recovery, fat burn, aerobic, threshold, and peak effort.",
    descriptionAr:
      "احسب أقصى نبض للقلب واحتياطي النبض والمناطق التدريبية الخمس وفق معادلة كارفونين للاستشفاء وحرق الدهون واللياقة الهوائية والذروة.",
    formula: "Target HR = ((HRmax − Resting HR) × Intensity %) + Resting HR",
    fields: [
      { key: "ageYears", label: "Age (years)", labelAr: "العمر (سنة)", defaultValue: 30, min: 10, max: 100, step: "1" },
      { key: "restingHr", label: "Resting Heart Rate (bpm)", labelAr: "نبض القلب وقت الراحة (bpm)", defaultValue: 62, min: 35, max: 120, step: "1" },
      { key: "hrFormula", label: "Max HR Formula", labelAr: "معادلة أقصى نبض", type: "select", defaultValue: "tanaka", options: [
        { value: "tanaka", label: "Tanaka (208 − 0.7 × Age)", labelAr: "تاناكا (208 − 0.7 × العمر)" },
        { value: "classic", label: "Classic (220 − Age)", labelAr: "كلاسيكية (220 − العمر)" },
        { value: "gulati", label: "Gulati — Women (206 − 0.88 × Age)", labelAr: "جولاتي للنساء (206 − 0.88 × العمر)" },
      ] },
    ],
    examples: [
      {
        slug: "runner-30-62bpm",
        title: "Age 30, Resting HR 62 bpm",
        titleAr: "عمر 30 سنة ونبض راحة 62",
        summary: "Generates exact Zone 2 fat-burn and Zone 4 threshold heart-rate bands.",
        summaryAr: "يحدد بدقة نطاق حرق الدهون (المنطقة 2) والعتبة اللاهوائية (المنطقة 4).",
        inputs: { ageYears: 30, restingHr: 62, hrFormula: "tanaka" },
      },
    ],
    compute: (v, locale) => {
      const age = Math.min(100, Math.max(10, num(v.ageYears, 30)));
      const rest = Math.min(120, Math.max(35, num(v.restingHr, 62)));
      const mode = String(v.hrFormula || "tanaka");
      const maxHr = Math.round(
        mode === "classic"
          ? 220 - age
          : mode === "gulati"
            ? 206 - 0.88 * age
            : 208 - 0.7 * age
      );
      const hrr = Math.max(20, maxHr - rest);
      const zone = (lo: number, hi: number) =>
        `${Math.round(rest + hrr * lo)}–${Math.round(rest + hrr * hi)} bpm`;
      const z2Mid = Math.round(rest + hrr * 0.65);

      return {
        metrics: [
          { label: "Maximum Heart Rate", value: `${maxHr} bpm`, highlight: true },
          { label: "Heart Rate Reserve", value: `${hrr} bpm` },
          { label: "Fat Burn (Zone 2)", value: zone(0.6, 0.7) },
          { label: "Cardio / Aerobic (Zone 3)", value: zone(0.7, 0.8) },
          { label: "Threshold (Zone 4)", value: zone(0.8, 0.9) },
        ],
        gauge: {
          value: z2Mid,
          min: rest,
          max: maxHr,
          unit: "bpm",
          statusLabel: pick(locale, `هدف حرق الدهون (Z2): ${zone(0.6, 0.7)}`, `Zone 2 Target: ${zone(0.6, 0.7)}`),
          statusTone: "safe",
          zones: [
            { label: "Z1", end: Math.round(rest + hrr * 0.6), tone: "info" },
            { label: "Z2–3", end: Math.round(rest + hrr * 0.8), tone: "safe" },
            { label: "Z4", end: Math.round(rest + hrr * 0.9), tone: "warn" },
            { label: "Z5", end: maxHr, tone: "danger" },
          ],
        },
        breakdown: [
          { label: "Resting HR", value: rest, color: "#10b981" },
          { label: "Heart Rate Reserve", value: hrr, color: "#ef4444" },
        ],
        schedule: {
          headers: ["Zone", "Intensity", "Target Range"],
          rows: [
            ["Zone 1 (Recovery)", "50–60%", zone(0.5, 0.6)],
            ["Zone 2 (Fat Burn)", "60–70%", zone(0.6, 0.7)],
            ["Zone 3 (Aerobic)", "70–80%", zone(0.7, 0.8)],
            ["Zone 4 (Threshold)", "80–90%", zone(0.8, 0.9)],
            ["Zone 5 (Peak)", "90–100%", zone(0.9, 1.0)],
          ],
        },
      };
    },
  },
  {
    slug: "btu-ac-sizing",
    category: "construction",
    name: "AC BTU Room Sizing Calculator",
    nameAr: "حاسبة قدرة المكيف المناسبة للغرفة (BTU)",
    description:
      "Calculate the ideal air conditioner cooling capacity in BTU/hr, refrigeration tons, and kW based on room dimensions, ceiling height, sunlight, and occupants.",
    descriptionAr:
      "احسب قدرة التبريد المثالية للمكيف بوحدة BTU والطن والكيلووات بناءً على أبعاد الغرفة وارتفاع السقف والتعرض للشمس وعدد الأشخاص.",
    formula: "BTU ≈ Area (m²) × Base Factor × Height × Sun + People × 600",
    fields: [
      { key: "roomLengthM", label: "Room Length (m)", labelAr: "طول الغرفة (م)", defaultValue: 5, min: 1.5, max: 40, step: "0.5" },
      { key: "roomWidthM", label: "Room Width (m)", labelAr: "عرض الغرفة (م)", defaultValue: 4, min: 1.5, max: 40, step: "0.5" },
      { key: "ceilingM", label: "Ceiling Height (m)", labelAr: "ارتفاع السقف (م)", defaultValue: 2.8, min: 2, max: 8, step: "0.1" },
      { key: "sunExposure", label: "Sunlight & Insulation", labelAr: "التعرض للشمس والعزل", type: "select", defaultValue: "moderate", options: [
        { value: "shaded", label: "Shaded / Good Insulation", labelAr: "مظللة / عزل ممتاز" },
        { value: "moderate", label: "Average Sunlight", labelAr: "شمس متوسطة" },
        { value: "sunny", label: "Direct Sun / Hot Climate", labelAr: "شمس مباشرة / مناخ حار" },
      ] },
      { key: "occupants", label: "Usual Occupants", labelAr: "عدد الأشخاص المعتاد", defaultValue: 2, min: 1, max: 30, step: "1" },
    ],
    examples: [
      {
        slug: "bedroom-20sqm",
        title: "20 m² Bedroom (5×4 m)",
        titleAr: "غرفة نوم 20 متر مربع (5×4 م)",
        summary: "Determines whether a 12,000 or 18,000 BTU split unit is right.",
        summaryAr: "يحدد ما إذا كان مكيف 12,000 أو 18,000 وحدة هو الأنسب.",
        inputs: { roomLengthM: 5, roomWidthM: 4, ceilingM: 2.8, sunExposure: "moderate", occupants: 2 },
      },
    ],
    compute: (v, locale) => {
      const len = Math.max(1.5, num(v.roomLengthM, 5));
      const wid = Math.max(1.5, num(v.roomWidthM, 4));
      const ceil = Math.max(2, num(v.ceilingM, 2.8));
      const sun = String(v.sunExposure || "moderate");
      const occ = Math.max(1, Math.floor(num(v.occupants, 2)));

      const areaM2 = len * wid;
      const volM3 = areaM2 * ceil;
      const baseBtuPerM2 = 600;
      const sunFactor = sun === "shaded" ? 0.9 : sun === "sunny" ? 1.25 : 1.05;
      const heightFactor = ceil / 2.7;
      const extraPeopleBtu = Math.max(0, occ - 2) * 600;

      const reqBtu = Math.round((areaM2 * baseBtuPerM2 * sunFactor * heightFactor + extraPeopleBtu) / 100) * 100;
      const stdSizes = [9000, 12000, 18000, 24000, 30000, 36000, 48000, 60000];
      const recBtu = stdSizes.find((s) => s >= reqBtu) || Math.ceil(reqBtu / 6000) * 6000;
      const tons = recBtu / 12000;
      const coolingKw = recBtu * 0.000293071;

      return {
        metrics: [
          { label: "Recommended AC Size", value: `${fmt(recBtu, locale, 0)} BTU`, highlight: true },
          { label: "Refrigeration Tons", value: `${fmt(tons, locale, 2)} Ton` },
          { label: "Exact Calculated Load", value: `${fmt(reqBtu, locale, 0)} BTU/h` },
          { label: "Cooling Capacity (kW)", value: `${fmt(coolingKw, locale, 2)} kW` },
          { label: "Room Area / Volume", value: `${fmt(areaM2, locale, 1)} m² · ${fmt(volM3, locale, 1)} m³` },
        ],
        breakdown: [
          { label: "Area Base Load", value: Math.round(areaM2 * baseBtuPerM2), color: "#0ea5e9" },
          { label: "Sun & Height Factor", value: Math.max(0, Math.round(areaM2 * baseBtuPerM2 * (sunFactor * heightFactor - 1))), color: "#f59e0b" },
          { label: "Occupants Load", value: extraPeopleBtu, color: "#10b981" },
        ],
        schedule: {
          headers: ["Unit", "Value", "Metric"],
          rows: [
            ["Standard Split Unit", `${fmt(recBtu, locale, 0)} BTU/h`, `${fmt(coolingKw, locale, 2)} kW`],
            ["Tonnage Equivalent", `${fmt(tons, locale, 2)} Ton`, `${fmt(areaM2, locale, 1)} m²`],
            ["Est. Input Power (~EER 11)", `${fmt(reqBtu / 11, locale, 0)} W`, `${fmt(reqBtu / 11000, locale, 2)} kW`],
          ],
        },
      };
    },
  },
  {
    slug: "stair-stringer-calculator",
    category: "construction",
    name: "Stair Rise, Run & Step Calculator",
    nameAr: "حاسبة الدرج وعدد الدرجات والميل",
    description:
      "Calculate exact number of steps, riser height, total run, diagonal stringer length, and stair angle for safe building-code compliance.",
    descriptionAr:
      "احسب عدد الدرجات الدقيق، ارتفاع القائم، الطول الأفقي الكلي، طول الوتر المائل، وزاوية ميل الدرج وفق معايير الأمان الهندسية.",
    formula: "Steps = Round(Total Rise ÷ Target Riser) | Stringer = √(Rise² + Run²)",
    fields: [
      { key: "totalRiseCm", label: "Total Floor-to-Floor Rise (cm)", labelAr: "الارتفاع الكلي بين الدورين (سم)", defaultValue: 280, min: 30, max: 700, step: "1" },
      { key: "targetRiserCm", label: "Target Riser Height (cm)", labelAr: "الارتفاع المستهدف للدرجة (سم)", defaultValue: 17.5, min: 13, max: 21, step: "0.5" },
      { key: "treadDepthCm", label: "Tread Depth / Going (cm)", labelAr: "عمق الدرجة / النائم (سم)", defaultValue: 28, min: 20, max: 38, step: "0.5" },
    ],
    examples: [
      {
        slug: "standard-280cm-stair",
        title: "280 cm Floor-to-Floor Staircase",
        titleAr: "درج ارتفاع 280 سم بين طابقين",
        summary: "16 comfortable risers at 17.5 cm with 28 cm treads (Blondel rule compliant).",
        summaryAr: "16 درجة مريحة بارتفاع 17.5 سم وعمق 28 سم وفق قاعدة بلونديل.",
        inputs: { totalRiseCm: 280, targetRiserCm: 17.5, treadDepthCm: 28 },
      },
    ],
    compute: (v, locale) => {
      const rise = Math.max(30, num(v.totalRiseCm, 280));
      const targetRiser = Math.min(21, Math.max(13, num(v.targetRiserCm, 17.5)));
      const tread = Math.min(38, Math.max(20, num(v.treadDepthCm, 28)));

      const risers = Math.max(2, Math.round(rise / targetRiser));
      const actualRiser = rise / risers;
      const treads = risers - 1;
      const totalRun = treads * tread;
      const stringerCm = Math.hypot(rise, totalRun);
      const angleDeg = (Math.atan2(rise, totalRun) * 180) / Math.PI;
      const blondel = 2 * actualRiser + tread; // Ideal 60-64 cm

      return {
        metrics: [
          { label: "Total Risers (Steps)", value: `${risers}`, highlight: true },
          { label: "Exact Riser Height", value: `${fmt(actualRiser, locale, 2)} cm` },
          { label: "Total Horizontal Run", value: `${fmt(totalRun, locale, 1)} cm` },
          { label: "Stringer Length", value: `${fmt(stringerCm, locale, 1)} cm` },
          { label: "Stair Slope Angle", value: `${fmt(angleDeg, locale, 1)}°` },
        ],
        breakdown: [
          { label: "Total Rise (cm)", value: Math.round(rise), color: "#f97316" },
          { label: "Total Run (cm)", value: Math.round(totalRun), color: "#0ea5e9" },
        ],
        schedule: {
          headers: ["Property", "Metric", "Imperial"],
          rows: [
            ["Riser Height", `${fmt(actualRiser, locale, 2)} cm`, `${fmt(actualRiser / 2.54, locale, 2)} in`],
            ["Tread Depth", `${fmt(tread, locale, 1)} cm`, `${fmt(tread / 2.54, locale, 2)} in`],
            ["Total Run", `${fmt(totalRun / 100, locale, 2)} m`, `${fmt(totalRun / 30.48, locale, 2)} ft`],
            ["Stringer Length", `${fmt(stringerCm / 100, locale, 2)} m`, `${fmt(stringerCm / 30.48, locale, 2)} ft`],
            ["Blondel Ergonomics (2R+T)", `${fmt(blondel, locale, 1)} cm`, blondel >= 60 && blondel <= 65 ? "Ideal" : "Check"],
          ],
        },
      };
    },
  },
  {
    slug: "pythagorean-triangle",
    category: "scientific",
    name: "Right Triangle & Pythagorean",
    nameAr: "حاسبة المثلث القائم ونظرية فيثاغورس",
    description:
      "Solve any right triangle instantly: calculate hypotenuse or missing leg, area, perimeter, acute angles α and β, and exact trigonometric ratios.",
    descriptionAr:
      "احسب وتر المثلث القائم أو الضلع المجهول مع المساحة والمحيط والزوايا الحادة ونسب الجيب وجيب التمام والظل.",
    formula: "c² = a² + b² | Area = ½(a × b) | α = arctan(a / b)",
    fields: [
      { key: "solveMode", label: "Known Sides", labelAr: "الأضلاع المعلومة", type: "select", defaultValue: "legs", options: [
        { value: "legs", label: "Find Hypotenuse (a & b known)", labelAr: "إيجاد الوتر (a و b معلومان)" },
        { value: "hyp", label: "Find Leg b (a & c known)", labelAr: "إيجاد الضلع b (a و c معلومان)" },
      ] },
      { key: "sideA", label: "Side a", labelAr: "الضلع a", defaultValue: 3, min: 0.01, step: "0.1" },
      { key: "sideSecond", label: "Side b (or Hypotenuse c)", labelAr: "الضلع b (أو الوتر c)", defaultValue: 4, min: 0.01, step: "0.1" },
    ],
    examples: [
      {
        slug: "classic-3-4-5",
        title: "Classic 3-4-5 Right Triangle",
        titleAr: "المثلث القائم الشهير 3-4-5",
        summary: "Exact integer Pythagorean triple with area 6 and angle 36.87°.",
        summaryAr: "ثلاثية فيثاغورس شهيرة بمساحة 6 وزاوية 36.87°.",
        inputs: { solveMode: "legs", sideA: 3, sideSecond: 4 },
      },
    ],
    compute: (v, locale) => {
      const mode = String(v.solveMode || "legs");
      const a = Math.max(0.01, num(v.sideA, 3));
      const second = Math.max(0.01, num(v.sideSecond, 4));

      let b = second;
      let c = Math.hypot(a, b);
      if (mode === "hyp") {
        c = Math.max(a + 0.01, second);
        b = Math.sqrt(Math.max(0, c * c - a * a));
      }

      const area = 0.5 * a * b;
      const perim = a + b + c;
      const alphaDeg = (Math.atan2(a, b) * 180) / Math.PI;
      const betaDeg = 90 - alphaDeg;

      return {
        metrics: [
          { label: mode === "hyp" ? "Missing Leg (b)" : "Hypotenuse (c)", value: fmt(mode === "hyp" ? b : c, locale, 4), highlight: true },
          { label: "Triangle Area", value: fmt(area, locale, 4) },
          { label: "Perimeter", value: fmt(perim, locale, 4) },
          { label: "Angle α (opposite a)", value: `${fmt(alphaDeg, locale, 2)}°` },
          { label: "Angle β (opposite b)", value: `${fmt(betaDeg, locale, 2)}°` },
        ],
        breakdown: [
          { label: "Side a", value: Number(a.toFixed(2)), color: "#6366f1" },
          { label: "Side b", value: Number(b.toFixed(2)), color: "#0ea5e9" },
          { label: "Hypotenuse c", value: Number(c.toFixed(2)), color: "#10b981" },
        ],
        schedule: {
          headers: ["Ratio", "Alpha (α)", "Beta (β)"],
          rows: [
            ["sin", fmt(a / c, locale, 4), fmt(b / c, locale, 4)],
            ["cos", fmt(b / c, locale, 4), fmt(a / c, locale, 4)],
            ["tan", fmt(a / b, locale, 4), fmt(b / a, locale, 4)],
          ],
        },
      };
    },
  },
  {
    slug: "standard-deviation-calc",
    category: "scientific",
    name: "Standard Deviation & Variance",
    nameAr: "حاسبة الانحراف المعياري والتباين",
    description:
      "Paste any comma-separated dataset to compute mean, median, range, sample & population variance, standard deviation, and coefficient of variation.",
    descriptionAr:
      "أدخل أي مجموعة أرقام مفصولة بفواصل لحساب المتوسط الحسابي والوسيط والمدى والتباين والانحراف المعياري للعينة والمجتمع.",
    formula: "s = √[ Σ(xᵢ − x̄)² ÷ (n − 1) ] | σ = √[ Σ(xᵢ − μ)² ÷ n ]",
    fields: [
      { key: "dataset", label: "Numbers (comma separated)", labelAr: "الأرقام (مفصولة بفواصل)", type: "text", defaultValue: "12, 18, 22, 25, 30, 35, 40" },
    ],
    examples: [
      {
        slug: "sample-7-scores",
        title: "Sample 7-Value Dataset",
        titleAr: "مجموعة بيانات من 7 قيم",
        summary: "Shows complete descriptive statistics and spread metrics instantly.",
        summaryAr: "يعرض جميع مقاييس النزعة المركزية والتشتت فوراً.",
        inputs: { dataset: "12, 18, 22, 25, 30, 35, 40" },
      },
    ],
    compute: (v, locale) => {
      const raw = String(v.dataset || "12, 18, 22, 25, 30, 35, 40");
      const nums = raw
        .split(/[\s,;]+/)
        .map((x) => Number(x))
        .filter((x) => Number.isFinite(x));
      const data = nums.length >= 2 ? nums : [12, 18, 22, 25, 30, 35, 40];
      const n = data.length;
      const sum = data.reduce((acc, x) => acc + x, 0);
      const mean = sum / n;
      const sorted = [...data].sort((a, b) => a - b);
      const median =
        n % 2 === 1 ? sorted[(n - 1) / 2]! : (sorted[n / 2 - 1]! + sorted[n / 2]!) / 2;
      const sqSum = data.reduce((acc, x) => acc + (x - mean) ** 2, 0);
      const popVar = sqSum / n;
      const sampVar = sqSum / Math.max(1, n - 1);
      const popSd = Math.sqrt(popVar);
      const sampSd = Math.sqrt(sampVar);
      const minVal = sorted[0]!;
      const maxVal = sorted[n - 1]!;
      const cv = safeDiv(sampSd, Math.abs(mean), 0) * 100;

      return {
        metrics: [
          { label: "Sample Std Dev (s)", value: fmt(sampSd, locale, 4), highlight: true },
          { label: "Population Std Dev (σ)", value: fmt(popSd, locale, 4) },
          { label: "Mean (Average)", value: fmt(mean, locale, 4) },
          { label: "Median", value: fmt(median, locale, 4) },
          { label: "Sample Variance (s²)", value: fmt(sampVar, locale, 4) },
        ],
        breakdown: [
          { label: "Minimum", value: Math.abs(minVal), color: "#0ea5e9" },
          { label: "Mean", value: Math.abs(mean), color: "#10b981" },
          { label: "Maximum", value: Math.abs(maxVal), color: "#6366f1" },
        ],
        schedule: {
          headers: ["Statistic", "Value"],
          rows: [
            ["Count (n)", `${n}`],
            ["Sum (Σx)", fmt(sum, locale, 4)],
            ["Min / Max", `${fmt(minVal, locale, 2)} / ${fmt(maxVal, locale, 2)}`],
            ["Range", fmt(maxVal - minVal, locale, 4)],
            ["Population Variance (σ²)", fmt(popVar, locale, 4)],
            ["Coeff. of Variation (CV)", pct(cv, locale, 2)],
          ],
        },
      };
    },
  },
  {
    slug: "fraction-decimal-percent",
    category: "education",
    name: "Fraction, Decimal & Percent",
    nameAr: "محول الكسور والأعداد العشرية والنسب",
    description:
      "Simplify any fraction to lowest terms, convert between improper and mixed numbers, and see exact decimal and percentage equivalents with ratios.",
    descriptionAr:
      "بسّط أي كسر إلى أبسط صورة وحوّله بين كسر غير فعلي وعدد كسري وعشري ونسبة مئوية مع عرض القاسم المشترك الأكبر.",
    formula: "Decimal = Numerator ÷ Denominator | Percent = Decimal × 100",
    fields: [
      { key: "numerator", label: "Numerator (Top)", labelAr: "البسط (العلوي)", defaultValue: 18, step: "1" },
      { key: "denominator", label: "Denominator (Bottom)", labelAr: "المقام (السفلي)", defaultValue: 24, step: "1" },
    ],
    examples: [
      {
        slug: "simplify-18-24",
        title: "Simplify 18/24",
        titleAr: "تبسيط الكسر 18/24",
        summary: "Reduces to 3/4 = 0.75 = 75% with GCD 6.",
        summaryAr: "يُبسّط إلى 3/4 = 0.75 = 75% مع قاسم مشترك أكبر 6.",
        inputs: { numerator: 18, denominator: 24 },
      },
    ],
    compute: (v, locale) => {
      const rawNum = Math.round(num(v.numerator, 18));
      let rawDen = Math.round(num(v.denominator, 24));
      if (rawDen === 0) rawDen = 1;
      const sign = (rawNum < 0) !== (rawDen < 0) ? -1 : 1;
      const absN = Math.abs(rawNum);
      const absD = Math.abs(rawDen);
      const g = gcdInt(absN, absD);
      const sn = (absN / g) * sign;
      const sd = absD / g;
      const dec = rawNum / rawDen;
      const percent = dec * 100;

      const whole = Math.floor(Math.abs(sn) / sd);
      const rem = Math.abs(sn) % sd;
      const mixed =
        whole > 0 && rem > 0
          ? `${sign < 0 ? "-" : ""}${whole} ${rem}/${sd}`
          : `${sn}/${sd}`;

      return {
        metrics: [
          { label: "Simplified Fraction", value: `${sn} / ${sd}`, highlight: true },
          { label: "Decimal Value", value: fmt(dec, locale, 6) },
          { label: "Percentage", value: pct(percent, locale, 2) },
          { label: "Mixed Number", value: mixed },
          { label: "GCD (Greatest Divisor)", value: `${g}` },
        ],
        breakdown: [
          { label: "Numerator Part", value: Math.min(absN, absD), color: "#3b82f6" },
          { label: "Remaining Part", value: Math.max(0, absD - absN), color: "#e2e8f0" },
        ],
        schedule: {
          headers: ["Form", "Value"],
          rows: [
            ["Original Fraction", `${rawNum}/${rawDen}`],
            ["Simplified", `${sn}/${sd}`],
            ["Mixed Number", mixed],
            ["Decimal", fmt(dec, locale, 6)],
            ["Percent", pct(percent, locale, 4)],
            ["Reciprocal", sn !== 0 ? `${sd}/${sn}` : "—"],
          ],
        },
      };
    },
  },
  {
    slug: "purchasing-power-inflation",
    category: "currency",
    name: "Inflation & Purchasing Power",
    nameAr: "حاسبة التضخم والقوة الشرائية",
    description:
      "Measure how inflation erodes money over time: compute future equivalent cost, real value remaining, and cumulative inflation across years.",
    descriptionAr:
      "اعرف كيف يؤثر التضخم على قيمة أموالك مع الزمن: احسب التكلفة المكافئة مستقبلاً، والقيمة الشرائية المتبقية، ونسبة التضخم التراكمي.",
    formula: "Future Cost = Amount × (1 + r)^t | Real Value = Amount ÷ (1 + r)^t",
    fields: [
      { key: "amount", label: "Starting Amount", labelAr: "المبلغ الحالي", defaultValue: 10000, min: 0 },
      { key: "inflationPct", label: "Annual Inflation Rate (%)", labelAr: "معدل التضخم السنوي (%)", defaultValue: 3.5, min: 0, max: 100, step: "0.1" },
      { key: "years", label: "Time Horizon (years)", labelAr: "المدة الزمنية (سنوات)", defaultValue: 10, min: 1, max: 80, step: "1" },
    ],
    examples: [
      {
        slug: "10k-at-35pct-10y",
        title: "10,000 over 10 Years at 3.5%",
        titleAr: "10,000 خلال 10 سنوات بتضخم 3.5%",
        summary: "Shows why 10,000 loses ~29% of its buying power in a decade.",
        summaryAr: "يوضح فقدان ~29% من القوة الشرائية خلال عشر سنوات.",
        inputs: { amount: 10000, inflationPct: 3.5, years: 10 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const amount = Math.max(0, num(v.amount, 10000));
      const rate = Math.max(0, num(v.inflationPct, 3.5)) / 100;
      const yrs = Math.min(80, Math.max(1, Math.round(num(v.years, 10))));

      const factor = Math.pow(1 + rate, yrs);
      const futureNeeded = amount * factor;
      const realValue = amount / factor;
      const lostPower = amount - realValue;
      const cumPct = (factor - 1) * 100;

      const step = Math.max(1, Math.ceil(yrs / 5));
      const rows: string[][] = [];
      for (let y = step; y < yrs; y += step) {
        const f = Math.pow(1 + rate, y);
        rows.push([`${y}`, cur(amount * f, locale, pref), cur(amount / f, locale, pref)]);
      }
      rows.push([`${yrs}`, cur(futureNeeded, locale, pref), cur(realValue, locale, pref)]);

      return {
        metrics: [
          { label: "Future Equivalent Cost", value: cur(futureNeeded, locale, pref), highlight: true },
          { label: "Real Purchasing Power", value: cur(realValue, locale, pref) },
          { label: "Buying Power Lost", value: cur(lostPower, locale, pref) },
          { label: "Cumulative Inflation", value: pct(cumPct, locale, 1) },
          { label: "Value Retained (%)", value: pct(safeDiv(realValue, amount, 0) * 100, locale, 1) },
        ],
        breakdown: [
          { label: "Retained Real Value", value: Math.round(realValue), color: "#0ea5e9" },
          { label: "Eroded by Inflation", value: Math.round(lostPower), color: "#ef4444" },
        ],
        schedule: {
          headers: ["Year", "Equivalent Cost", "Real Value"],
          rows,
        },
      };
    },
  },
  {
    slug: "auto-loan-payment",
    category: "finance",
    name: "Car / Auto Loan Payment",
    nameAr: "حاسبة قرض السيارة والأقساط الشهرية",
    description:
      "Calculate monthly car loan payment, total interest, sales tax, trade-in credit, and year-by-year amortization breakdown for any vehicle purchase.",
    descriptionAr:
      "احسب القسط الشهري لتمويل السيارة وإجمالي الفوائد وضريبة المبيعات وخصم الدفعة الأولى أو الاستبدال مع جدول سداد سنوي.",
    formula: "PMT = P × [r(1+r)ⁿ] ÷ [(1+r)ⁿ − 1]",
    fields: [
      { key: "carPrice", label: "Vehicle Price", labelAr: "سعر السيارة", defaultValue: 35000, min: 0 },
      { key: "downPay", label: "Down Payment + Trade-In", labelAr: "الدفعة الأولى + الاستبدال", defaultValue: 7000, min: 0 },
      { key: "salesTaxPct", label: "Sales Tax / VAT (%)", labelAr: "ضريبة المبيعات (%)", defaultValue: 8, min: 0, max: 30, step: "0.5" },
      { key: "aprPct", label: "Annual Interest Rate (APR %)", labelAr: "معدل الفائدة السنوي (%)", defaultValue: 6.5, min: 0, max: 40, step: "0.1" },
      { key: "termMonths", label: "Loan Term (months)", labelAr: "مدة التمويل (أشهر)", defaultValue: 60, min: 6, max: 96, step: "6" },
    ],
    examples: [
      {
        slug: "car-35k-60mo",
        title: "35,000 Vehicle, 60 Months at 6.5%",
        titleAr: "سيارة بسعر 35,000 لمدة 60 شهراً بفائدة 6.5%",
        summary: "Includes 7,000 down payment and 8% sales tax.",
        summaryAr: "شاملة دفعة أولى 7,000 وضريبة مبيعات 8%.",
        inputs: { carPrice: 35000, downPay: 7000, salesTaxPct: 8, aprPct: 6.5, termMonths: 60 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const price = Math.max(0, num(v.carPrice, 35000));
      const down = Math.min(price, Math.max(0, num(v.downPay, 7000)));
      const taxRate = Math.max(0, num(v.salesTaxPct, 8)) / 100;
      const apr = Math.max(0, num(v.aprPct, 6.5)) / 100;
      const months = Math.min(96, Math.max(6, Math.round(num(v.termMonths, 60))));

      const taxAmt = price * taxRate;
      const principal = Math.max(0, price + taxAmt - down);
      const r = apr / 12;
      const monthly =
        r > 0
          ? (principal * (r * Math.pow(1 + r, months))) / (Math.pow(1 + r, months) - 1)
          : safeDiv(principal, months, 0);
      const totalPaid = monthly * months;
      const totalInterest = Math.max(0, totalPaid - principal);
      const totalCost = totalPaid + down;

      const rows: string[][] = [];
      let bal = principal;
      const years = Math.ceil(months / 12);
      for (let yr = 1; yr <= years; yr++) {
        let yrInt = 0;
        let yrPrin = 0;
        const mEnd = Math.min(12, months - (yr - 1) * 12);
        for (let m = 0; m < mEnd; m++) {
          const interest = bal * r;
          const prin = Math.min(bal, monthly - interest);
          yrInt += interest;
          yrPrin += prin;
          bal = Math.max(0, bal - prin);
        }
        rows.push([
          `${yr}`,
          cur(yrPrin, locale, pref),
          cur(yrInt, locale, pref),
          cur(bal, locale, pref),
        ]);
      }

      return {
        metrics: [
          { label: "Monthly Payment", value: cur(monthly, locale, pref), highlight: true },
          { label: "Loan Principal", value: cur(principal, locale, pref) },
          { label: "Total Interest", value: cur(totalInterest, locale, pref) },
          { label: "Total Vehicle Cost", value: cur(totalCost, locale, pref) },
          { label: "Sales Tax Amount", value: cur(taxAmt, locale, pref) },
        ],
        breakdown: [
          { label: "Principal", value: Math.round(principal), color: "#f59e0b" },
          { label: "Interest", value: Math.round(totalInterest), color: "#ef4444" },
          { label: "Down Payment", value: Math.round(down), color: "#10b981" },
        ],
        schedule: {
          headers: ["Year", "Principal", "Interest", "Balance"],
          rows,
        },
      };
    },
  },
  {
    slug: "salary-hourly-converter",
    category: "finance",
    name: "Salary to Hourly & Net Pay",
    nameAr: "محول الراتب السنوي إلى أجر بالساعة",
    description:
      "Convert any annual salary into monthly, biweekly, weekly, daily, and hourly pay — both gross and estimated take-home net after income tax.",
    descriptionAr:
      "حوّل أي راتب سنوي إلى شهري، نصف شهري، أسبوعي، يومي، وأجر بالساعة مع عرض الإجمالي والصافي بعد خصم الضريبة.",
    formula: "Hourly = Annual Salary ÷ (Hours/Week × Weeks/Year)",
    fields: [
      { key: "annualSalary", label: "Annual Gross Salary", labelAr: "الراتب السنوي الإجمالي", defaultValue: 60000, min: 0 },
      { key: "hoursWeek", label: "Hours per Week", labelAr: "ساعات العمل أسبوعياً", defaultValue: 40, min: 1, max: 100, step: "1" },
      { key: "weeksYear", label: "Paid Weeks per Year", labelAr: "أسابيع العمل المدفوعة سنوياً", defaultValue: 52, min: 1, max: 52, step: "1" },
      { key: "effTaxPct", label: "Effective Tax Rate (%)", labelAr: "نسبة الضريبة الفعلية (%)", defaultValue: 20, min: 0, max: 60, step: "0.5" },
    ],
    examples: [
      {
        slug: "salary-60k-40h",
        title: "60,000/yr at 40 Hours/Week",
        titleAr: "راتب 60,000 سنوياً (40 ساعة/أسبوع)",
        summary: "Equals 28.85/hr gross and 23.08/hr net at a 20% effective tax rate.",
        summaryAr: "يعادل 28.85/ساعة إجمالي و23.08/ساعة صافي عند ضريبة 20%.",
        inputs: { annualSalary: 60000, hoursWeek: 40, weeksYear: 52, effTaxPct: 20 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const annual = Math.max(0, num(v.annualSalary, 60000));
      const hrs = Math.max(1, num(v.hoursWeek, 40));
      const wks = Math.min(52, Math.max(1, num(v.weeksYear, 52)));
      const taxRate = Math.min(0.6, Math.max(0, num(v.effTaxPct, 20) / 100));

      const netAnnual = annual * (1 - taxRate);
      const taxAmt = annual - netAnnual;
      const totalHrs = hrs * wks;
      const hourlyGross = annual / totalHrs;
      const hourlyNet = netAnnual / totalHrs;

      return {
        metrics: [
          { label: "Hourly Rate (Gross)", value: cur(hourlyGross, locale, pref), highlight: true },
          { label: "Hourly Rate (Net)", value: cur(hourlyNet, locale, pref) },
          { label: "Monthly Pay (Net)", value: cur(netAnnual / 12, locale, pref) },
          { label: "Biweekly Pay (Net)", value: cur(netAnnual / 26, locale, pref) },
          { label: "Annual Tax Estimate", value: cur(taxAmt, locale, pref) },
        ],
        breakdown: [
          { label: "Net Take-Home", value: Math.round(netAnnual), color: "#10b981" },
          { label: "Estimated Tax", value: Math.round(taxAmt), color: "#ef4444" },
        ],
        schedule: {
          headers: ["Period", "Gross", "Net"],
          rows: [
            ["Annual", cur(annual, locale, pref), cur(netAnnual, locale, pref)],
            ["Monthly", cur(annual / 12, locale, pref), cur(netAnnual / 12, locale, pref)],
            ["Biweekly", cur(annual / 26, locale, pref), cur(netAnnual / 26, locale, pref)],
            ["Weekly", cur(annual / wks, locale, pref), cur(netAnnual / wks, locale, pref)],
            ["Daily (5d/wk)", cur(annual / (wks * 5), locale, pref), cur(netAnnual / (wks * 5), locale, pref)],
            ["Hourly", cur(hourlyGross, locale, pref), cur(hourlyNet, locale, pref)],
          ],
        },
      };
    },
  },
];
