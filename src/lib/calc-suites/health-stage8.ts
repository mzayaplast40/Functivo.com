import { LOCALES, type LocaleCode } from "@/i18n/translations";
import { type CalculatorDefinition, fmt, num, pct, pick } from "@/lib/calc-suites/types";

/* -------------------------------------------------------------------------- */
/* Math & Date Helpers (Self-contained, UTC-safe)                             */
/* -------------------------------------------------------------------------- */

function parseIsoUtc(raw: string, fallbackIso: string): Date {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw.trim());
  const src = m ? raw.trim() : fallbackIso;
  const [y, mo, d] = src.split("-").map(Number);
  const dt = new Date(Date.UTC(y, (mo || 1) - 1, d || 1));
  if (Number.isNaN(dt.getTime())) {
    const [fy, fmo, fd] = fallbackIso.split("-").map(Number);
    return new Date(Date.UTC(fy, (fmo || 1) - 1, fd || 1));
  }
  return dt;
}

function addMonthsUtc(base: Date, months: number): Date {
  return new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth() + months, base.getUTCDate()));
}

function fmtDateLocale(date: Date, locale: LocaleCode): string {
  try {
    return new Intl.DateTimeFormat(LOCALES[locale].intlTag, {
      year: "numeric",
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

/** Abramowitz & Stegun (7.1.26) standard normal CDF, max error < 1.5e-7 */
function normCdf(z: number): number {
  const sign = z < 0 ? -1 : 1;
  const x = Math.abs(z) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * x);
  const y =
    1 -
    (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t +
      0.254829592) *
      t) *
      Math.exp(-x * x);
  return 0.5 * (1 + sign * y);
}

type LmsRow = [months: number, L: number, M: number, S: number];

/** WHO Child Growth Standards (2006) LMS reference anchors (0–60 months) */
const WHO_WEIGHT_BOYS: LmsRow[] = [
  [0, 0.3487, 3.3464, 0.14602],
  [3, 0.1738, 6.3762, 0.11727],
  [6, 0.1395, 7.934, 0.10958],
  [9, 0.1021, 8.9014, 0.10829],
  [12, 0.0686, 9.6479, 0.10847],
  [18, 0.0138, 10.9421, 0.10957],
  [24, -0.025, 12.1515, 0.11205],
  [36, -0.095, 14.3429, 0.11695],
  [48, -0.155, 16.3489, 0.12286],
  [60, -0.209, 18.3366, 0.12925],
];

const WHO_WEIGHT_GIRLS: LmsRow[] = [
  [0, 0.3809, 3.2322, 0.14171],
  [3, 0.1456, 5.8458, 0.12224],
  [6, 0.0943, 7.297, 0.11761],
  [9, 0.0446, 8.2254, 0.11723],
  [12, -0.002, 8.9481, 0.11773],
  [18, -0.088, 10.2315, 0.11936],
  [24, -0.156, 11.4775, 0.12116],
  [36, -0.268, 13.8503, 0.12606],
  [48, -0.355, 16.0697, 0.13283],
  [60, -0.425, 18.2193, 0.14045],
];

const WHO_HEIGHT_BOYS: LmsRow[] = [
  [0, 1, 49.8842, 0.03795],
  [3, 1, 61.4292, 0.03328],
  [6, 1, 67.6236, 0.03165],
  [9, 1, 71.9687, 0.03117],
  [12, 1, 75.7488, 0.03137],
  [18, 1, 82.2587, 0.03227],
  [24, 1, 87.8161, 0.03479],
  [36, 1, 96.0835, 0.03816],
  [48, 1, 103.3273, 0.03998],
  [60, 1, 109.9638, 0.04195],
];

const WHO_HEIGHT_GIRLS: LmsRow[] = [
  [0, 1, 49.1477, 0.0379],
  [3, 1, 59.8029, 0.03558],
  [6, 1, 65.7311, 0.03448],
  [9, 1, 70.1435, 0.03417],
  [12, 1, 74.015, 0.03437],
  [18, 1, 80.7079, 0.03503],
  [24, 1, 86.4153, 0.03737],
  [36, 1, 95.0515, 0.03976],
  [48, 1, 102.7312, 0.04177],
  [60, 1, 109.4233, 0.04365],
];

const WHO_HEAD_BOYS: LmsRow[] = [
  [0, 1, 34.4618, 0.03686],
  [3, 1, 40.5135, 0.02985],
  [6, 1, 43.3306, 0.02854],
  [9, 1, 45.0324, 0.02819],
  [12, 1, 46.0661, 0.02804],
  [18, 1, 47.419, 0.02793],
  [24, 1, 48.2994, 0.02796],
  [36, 1, 49.4936, 0.02814],
  [48, 1, 50.2442, 0.02826],
  [60, 1, 50.7429, 0.02835],
];

const WHO_HEAD_GIRLS: LmsRow[] = [
  [0, 1, 33.8787, 0.03496],
  [3, 1, 39.5328, 0.03097],
  [6, 1, 42.1995, 0.02993],
  [9, 1, 43.8407, 0.02956],
  [12, 1, 44.8965, 0.02941],
  [18, 1, 46.2355, 0.02929],
  [24, 1, 47.1811, 0.02925],
  [36, 1, 48.5321, 0.02935],
  [48, 1, 49.338, 0.02954],
  [60, 1, 49.8784, 0.02975],
];

const WHO_BMI_BOYS: LmsRow[] = [
  [0, 0.0085, 13.4069, 0.09338],
  [3, -0.056, 16.8891, 0.08378],
  [6, -0.092, 17.3404, 0.08046],
  [9, -0.105, 17.1631, 0.07938],
  [12, -0.116, 16.8271, 0.07907],
  [18, -0.151, 16.1704, 0.07957],
  [24, -0.228, 15.9635, 0.08064],
  [36, -0.351, 15.5681, 0.08116],
  [48, -0.453, 15.3249, 0.0823],
  [60, -0.548, 15.2073, 0.08421],
];

const WHO_BMI_GIRLS: LmsRow[] = [
  [0, 0.0558, 13.3363, 0.09318],
  [3, -0.039, 16.3652, 0.08976],
  [6, -0.112, 16.8764, 0.08727],
  [9, -0.175, 16.6975, 0.0861],
  [12, -0.23, 16.3422, 0.08568],
  [18, -0.312, 15.7248, 0.08537],
  [24, -0.383, 15.4472, 0.0867],
  [36, -0.487, 15.3257, 0.08823],
  [48, -0.562, 15.2699, 0.09061],
  [60, -0.629, 15.2669, 0.09403],
];

function interpLms(table: LmsRow[], ageMo: number): { L: number; M: number; S: number } {
  const clamped = Math.max(0, Math.min(60, ageMo));
  if (clamped <= table[0][0]) return { L: table[0][1], M: table[0][2], S: table[0][3] };
  const last = table[table.length - 1];
  if (clamped >= last[0]) return { L: last[1], M: last[2], S: last[3] };
  for (let i = 0; i < table.length - 1; i++) {
    const a = table[i];
    const b = table[i + 1];
    if (clamped >= a[0] && clamped <= b[0]) {
      const f = (clamped - a[0]) / (b[0] - a[0]);
      return {
        L: a[1] + (b[1] - a[1]) * f,
        M: a[2] + (b[2] - a[2]) * f,
        S: a[3] + (b[3] - a[3]) * f,
      };
    }
  }
  return { L: last[1], M: last[2], S: last[3] };
}

function lmsToZ(value: number, { L, M, S }: { L: number; M: number; S: number }): number {
  const safeVal = Math.max(0.01, value);
  if (Math.abs(L) < 1e-6) return Math.log(safeVal / M) / S;
  return (Math.pow(safeVal / M, L) - 1) / (L * S);
}

function zToValue(z: number, { L, M, S }: { L: number; M: number; S: number }): number {
  if (Math.abs(L) < 1e-6) return M * Math.exp(S * z);
  return M * Math.pow(Math.max(0.01, 1 + L * S * z), 1 / L);
}

function zToPercentile(z: number): number {
  return Math.max(0.1, Math.min(99.9, normCdf(z) * 100));
}

function classifyWhoPct(p: number, locale: LocaleCode): { label: string; tone: "safe" | "warn" | "info" | "danger" } {
  if (p < 3) return { label: pick(locale, "دون المئوي 3 — استشارة طبيب الأطفال", "Below 3rd %ile — Consult Pediatrician"), tone: "danger" };
  if (p < 15) return { label: pick(locale, "نطاق سفلي معتدل (3–15)", "Lower Normal (3rd–15th %ile)"), tone: "info" };
  if (p <= 85) return { label: pick(locale, "نمو طبيعي متوازن (15–85) ✓", "Healthy Typical Growth (15th–85th) ✓"), tone: "safe" };
  if (p <= 97) return { label: pick(locale, "نطاق علوي (85–97) — للمتابعة", "Upper Range (85th–97th %ile)"), tone: "warn" };
  return { label: pick(locale, "فوق المئوي 97 — مراجعة الطبيب", "Above 97th %ile — Discuss w/ Doctor"), tone: "warn" };
}

/* -------------------------------------------------------------------------- */
/* Stage 8: Pediatric Health & Child Growth Calculators (4 New)               */
/* -------------------------------------------------------------------------- */

export const HEALTH_STAGE8_CALCULATORS: CalculatorDefinition[] = [
  /* ------------------------------------------------------------------------ */
  /* 1. WHO Child Growth Percentiles (0–5 Years)                              */
  /* ------------------------------------------------------------------------ */
  {
    slug: "who-child-growth-percentiles",
    category: "health",
    name: "WHO Child Growth Percentiles (0–5 Years)",
    nameAr: "حاسبة منحنيات نمو الطفل ومئويات منظمة الصحة العالمية",
    description:
      "Calculate WHO weight-for-age, height-for-age, BMI-for-age, and head circumference percentiles and Z-scores (0–60 months, boy/girl) using LMS reference standards with an interactive growth curve.",
    descriptionAr:
      "احسب النسبة المئوية ومعامل Z-Score لوزن الطفل وطوله ومؤشر كتلة الجسم ومحيط الرأس (من الولادة حتى 5 سنوات) للبنين والبنات وفق معايير منظمة الصحة العالمية (WHO) مع منحنى النمو.",
    formula: "Z = ((X ÷ M)^L − 1) ÷ (L × S) | Percentile = Φ(Z) × 100 (WHO LMS)",
    fields: [
      {
        key: "childSex",
        label: "Child Sex",
        labelAr: "جنس الطفل",
        type: "select",
        defaultValue: "boy",
        options: [
          { value: "boy", label: "Boy", labelAr: "ولد" },
          { value: "girl", label: "Girl", labelAr: "بنت" },
        ],
      },
      { key: "childAgeMonths", label: "Child Age (0–60 months)", labelAr: "عمر الطفل بالأشهر (0–60)", defaultValue: 18, min: 0, max: 60, step: "1" },
      { key: "childWeightKg", label: "Weight (kg)", labelAr: "وزن الطفل (كجم)", defaultValue: 11.1, min: 1.5, max: 32, step: "0.1" },
      { key: "childHeightCm", label: "Length / Height (cm)", labelAr: "الطول (سم)", defaultValue: 82.5, min: 40, max: 128, step: "0.5" },
      { key: "headCircCm", label: "Head Circumference (cm)", labelAr: "محيط الرأس (سم)", defaultValue: 47.4, min: 28, max: 58, step: "0.1" },
    ],
    examples: [
      {
        slug: "boy-18-months-typical",
        title: "Boy · 18 Months Typical Growth",
        titleAr: "ولد · عمر 18 شهراً (نمو نموذجي)",
        summary: "11.1 kg, 82.5 cm, and 47.4 cm head circumference track smoothly near the WHO 50th percentile.",
        summaryAr: "وزن 11.1 كجم وطول 82.5 سم ومحيط رأس 47.4 سم تقارب المتوسط العالمي (المئوي 50).",
        inputs: { childSex: "boy", childAgeMonths: 18, childWeightKg: 11.1, childHeightCm: 82.5, headCircCm: 47.4 },
      },
      {
        slug: "girl-36-months",
        title: "Girl · 3 Years (36 Months)",
        titleAr: "بنت · عمر 3 سنوات (36 شهراً)",
        summary: "Checks weight, height, BMI-for-age, and head circumference against WHO girls standards.",
        summaryAr: "تقييم شامل للوزن والطول ومؤشر الكتلة ومحيط الرأس وفق معايير WHO للإناث.",
        inputs: { childSex: "girl", childAgeMonths: 36, childWeightKg: 14.0, childHeightCm: 95.5, headCircCm: 48.6 },
      },
    ],
    compute: (v, locale) => {
      const isGirl = String(v.childSex || "boy") === "girl";
      const ageMo = Math.max(0, Math.min(60, num(v.childAgeMonths, 18)));
      const weightKg = Math.max(1.5, Math.min(40, num(v.childWeightKg, 11.1)));
      const heightCm = Math.max(40, Math.min(135, num(v.childHeightCm, 82.5)));
      const headCm = Math.max(28, Math.min(60, num(v.headCircCm, 47.4)));
      const heightM = heightCm / 100;
      const bmi = weightKg / (heightM * heightM);

      const wLms = interpLms(isGirl ? WHO_WEIGHT_GIRLS : WHO_WEIGHT_BOYS, ageMo);
      const hLms = interpLms(isGirl ? WHO_HEIGHT_GIRLS : WHO_HEIGHT_BOYS, ageMo);
      const hcLms = interpLms(isGirl ? WHO_HEAD_GIRLS : WHO_HEAD_BOYS, ageMo);
      const bLms = interpLms(isGirl ? WHO_BMI_GIRLS : WHO_BMI_BOYS, ageMo);

      const wZ = lmsToZ(weightKg, wLms);
      const hZ = lmsToZ(heightCm, hLms);
      const hcZ = lmsToZ(headCm, hcLms);
      const bZ = lmsToZ(bmi, bLms);

      const wPct = zToPercentile(wZ);
      const hPct = zToPercentile(hZ);
      const hcPct = zToPercentile(hcZ);
      const bPct = zToPercentile(bZ);

      const status = classifyWhoPct(wPct, locale);
      const agesPlot = [0, 3, 6, 9, 12, 18, 24, 36, 48, 60];
      const wTable = isGirl ? WHO_WEIGHT_GIRLS : WHO_WEIGHT_BOYS;

      const zFmt = (z: number) => fmt(Math.abs(z) < 0.005 ? 0 : z, locale, 2);

      return {
        metrics: [
          { label: "Weight-for-Age Percentile", value: `${fmt(wPct, locale, 1)}th (Z = ${zFmt(wZ)})`, highlight: true },
          { label: "Height-for-Age Percentile", value: `${fmt(hPct, locale, 1)}th (Z = ${zFmt(hZ)})` },
          { label: "BMI-for-Age Percentile", value: `${fmt(bPct, locale, 1)}th · ${fmt(bmi, locale, 1)} kg/m²` },
          { label: "Head Circumference %ile", value: `${fmt(hcPct, locale, 1)}th (Z = ${zFmt(hcZ)})` },
          { label: "WHO Median Weight (50th)", value: `${fmt(wLms.M, locale, 2)} kg` },
          { label: "Growth Assessment", value: status.label },
        ],
        gauge: {
          value: Number(wPct.toFixed(1)),
          min: 0,
          max: 100,
          unit: "%ile",
          statusLabel: status.label,
          statusTone: status.tone,
          zones: [
            { label: "<3rd", end: 3, tone: "danger" },
            { label: "3–15", end: 15, tone: "info" },
            { label: pick(locale, "طبيعي", "15–85"), end: 85, tone: "safe" },
            { label: ">85th", end: 100, tone: "warn" },
          ],
        },
        timeline: {
          title: pick(
            locale,
            `منحنى WHO المرجعي للوزن (المئوي 50 · ${isGirl ? "بنات" : "بنين"} · كجم)`,
            `WHO Weight-for-Age Curve (50th %ile · ${isGirl ? "Girls" : "Boys"} · kg)`
          ),
          unit: "kg",
          thresholdValue: Number(weightKg.toFixed(1)),
          thresholdLabel: pick(locale, `وزن طفلك: ${fmt(weightKg, locale, 1)} كجم`, `Your Child: ${fmt(weightKg, locale, 1)} kg`),
          points: agesPlot.map((mo) => {
            const med = interpLms(wTable, mo).M;
            return {
              label: mo === 0 ? "0m" : mo % 12 === 0 ? `${mo / 12}y` : `${mo}m`,
              value: Number(med.toFixed(1)),
              tone: Math.abs(mo - ageMo) <= 3 ? "warn" : "safe",
            };
          }),
        },
        schedule: {
          headers: ["Measurement", "3rd %ile", "15th %ile", "50th (Avg)", "85th %ile", "97th %ile"],
          rows: [
            [
              pick(locale, "الوزن (كجم)", "Weight (kg)"),
              fmt(zToValue(-1.881, wLms), locale, 1),
              fmt(zToValue(-1.036, wLms), locale, 1),
              fmt(wLms.M, locale, 1),
              fmt(zToValue(1.036, wLms), locale, 1),
              fmt(zToValue(1.881, wLms), locale, 1),
            ],
            [
              pick(locale, "الطول (سم)", "Height (cm)"),
              fmt(zToValue(-1.881, hLms), locale, 1),
              fmt(zToValue(-1.036, hLms), locale, 1),
              fmt(hLms.M, locale, 1),
              fmt(zToValue(1.036, hLms), locale, 1),
              fmt(zToValue(1.881, hLms), locale, 1),
            ],
            [
              pick(locale, "مؤشر الكتلة (BMI)", "BMI (kg/m²)"),
              fmt(zToValue(-1.881, bLms), locale, 1),
              fmt(zToValue(-1.036, bLms), locale, 1),
              fmt(bLms.M, locale, 1),
              fmt(zToValue(1.036, bLms), locale, 1),
              fmt(zToValue(1.881, bLms), locale, 1),
            ],
            [
              pick(locale, "محيط الرأس (سم)", "Head Circ. (cm)"),
              fmt(zToValue(-1.881, hcLms), locale, 1),
              fmt(zToValue(-1.036, hcLms), locale, 1),
              fmt(hcLms.M, locale, 1),
              fmt(zToValue(1.036, hcLms), locale, 1),
              fmt(zToValue(1.881, hcLms), locale, 1),
            ],
          ],
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 2. Pediatric Fever & Pain Dosage Calculator (Paracetamol / Ibuprofen)    */
  /* ------------------------------------------------------------------------ */
  {
    slug: "pediatric-fever-dosage",
    category: "health",
    name: "Pediatric Fever & Pain Dosage Calculator",
    nameAr: "حاسبة جرعات خافض الحرارة للأطفال بالوزن (ml / mg)",
    description:
      "Calculate accurate weight-based Paracetamol (Acetaminophen) and Ibuprofen doses in milliliters (ml) and milligrams (mg) across syrups and drops (120mg/5ml, 250mg/5ml, 100mg/ml, 100mg/5ml) with strict age, interval, and daily maximum safety limits.",
    descriptionAr:
      "احسب جرعة الباراسيتامول (Paracetamol) أو الإيبوبروفين (Ibuprofen) الدقيقة بالمليلتر (ml) والملليجرام (mg) حسب وزن الطفل وتركيز الدواء (120mg/5ml أو 250mg/5ml أو نقط)، مع تنبيه طبي واضح للحد الأقصى اليومي والفاصل الزمني.",
    formula: "Dose (ml) = (Weight kg × mg/kg) ÷ Concentration (mg/ml)",
    fields: [
      { key: "childWeightKg", label: "Child Weight (kg)", labelAr: "وزن الطفل (كجم)", defaultValue: 12, min: 3, max: 60, step: "0.5" },
      { key: "childAgeMonths", label: "Child Age (months)", labelAr: "عمر الطفل بالأشهر", defaultValue: 24, min: 1, max: 180, step: "1" },
      {
        key: "medicationType",
        label: "Medication & Concentration",
        labelAr: "الدواء وتركيز الشراب / النقط",
        type: "select",
        defaultValue: "para-120",
        options: [
          { value: "para-120", label: "Paracetamol Syrup 120 mg / 5 ml", labelAr: "باراسيتامول شراب 120 ملجم / 5 مل" },
          { value: "para-250", label: "Paracetamol Forte 250 mg / 5 ml", labelAr: "باراسيتامول مركز 250 ملجم / 5 مل" },
          { value: "para-drops", label: "Paracetamol Drops 100 mg / 1 ml", labelAr: "باراسيتامول نقط 100 ملجم / 1 مل" },
          { value: "ibu-100", label: "Ibuprofen Syrup 100 mg / 5 ml (≥6 mo)", labelAr: "إيبوبروفين شراب 100 ملجم / 5 مل (≥6 أشهر)" },
          { value: "ibu-200", label: "Ibuprofen Forte 200 mg / 5 ml (≥6 mo)", labelAr: "إيبوبروفين مركز 200 ملجم / 5 مل (≥6 أشهر)" },
          { value: "ibu-drops", label: "Ibuprofen Drops 40 mg / 1 ml (≥6 mo)", labelAr: "إيبوبروفين نقط 40 ملجم / 1 مل (≥6 أشهر)" },
        ],
      },
    ],
    examples: [
      {
        slug: "paracetamol-12kg-syrup",
        title: "Paracetamol 120mg/5ml · 12 kg Child",
        titleAr: "باراسيتامول 120mg/5ml · وزن 12 كجم",
        summary: "Standard 15 mg/kg target = 180 mg (7.5 ml) every 4–6 hours; max 5 doses in 24 h.",
        summaryAr: "الجرعة القياسية 15 ملجم/كجم = 180 ملجم (7.5 مل) كل 4–6 ساعات، بحد أقصى 5 جرعات يومياً.",
        inputs: { childWeightKg: 12, childAgeMonths: 24, medicationType: "para-120" },
      },
      {
        slug: "ibuprofen-15kg-syrup",
        title: "Ibuprofen 100mg/5ml · 15 kg Child",
        titleAr: "إيبوبروفين 100mg/5ml · وزن 15 كجم",
        summary: "Safe range 75–150 mg (3.8–7.5 ml) every 6–8 hours; max 3–4 doses / 24 h.",
        summaryAr: "النطاق الآمن 75–150 ملجم (3.8–7.5 مل) كل 6–8 ساعات، بحد أقصى 3–4 جرعات يومياً.",
        inputs: { childWeightKg: 15, childAgeMonths: 36, medicationType: "ibu-100" },
      },
    ],
    compute: (v, locale) => {
      const wt = Math.max(3, Math.min(80, num(v.childWeightKg, 12)));
      const ageMo = Math.max(1, Math.min(216, num(v.childAgeMonths, 24)));
      const medKey = String(v.medicationType || "para-120");

      const isIbu = medKey.startsWith("ibu");
      const mgPerMl =
        medKey === "para-120"
          ? 24
          : medKey === "para-250"
          ? 50
          : medKey === "para-drops"
          ? 100
          : medKey === "ibu-100"
          ? 20
          : medKey === "ibu-200"
          ? 40
          : 40;

      // Clinical pediatric dosing caps (AAP / WHO)
      const singleCapMg = isIbu ? 400 : 1000;
      const minMg = Math.min(singleCapMg, wt * (isIbu ? 5 : 10));
      const targetMg = Math.min(singleCapMg, wt * (isIbu ? 10 : 15));
      const maxDailyMg = isIbu
        ? Math.min(1200, wt * 40)
        : Math.min(4000, wt * 75);

      const minMl = minMg / mgPerMl;
      const targetMl = targetMg / mgPerMl;
      const maxDailyMl = maxDailyMg / mgPerMl;

      const intervalStr = isIbu
        ? pick(locale, "كل 6–8 ساعات", "Every 6–8 hours")
        : pick(locale, "كل 4–6 ساعات", "Every 4–6 hours");
      const maxDosesStr = isIbu
        ? pick(locale, "3–4 جرعات / 24 ساعة", "Max 3–4 doses / 24 h")
        : pick(locale, "5 جرعات / 24 ساعة", "Max 5 doses / 24 h");

      let safetyWarning: string;
      let statusTone: "safe" | "warn" | "danger";
      if (isIbu && ageMo < 6) {
        safetyWarning = pick(
          locale,
          "⛔ لا يُستخدم الإيبوبروفين تحت عمر 6 أشهر إلا بأمر طبي مباشر",
          "⛔ Do NOT give Ibuprofen under 6 months without pediatrician order"
        );
        statusTone = "danger";
      } else if (ageMo < 3) {
        safetyWarning = pick(
          locale,
          "⚠ أقل من 3 أشهر: أي حرارة ≥38°م تستدعي تقييماً طبياً فورياً",
          "⚠ Under 3 mo: Fever ≥38 °C requires immediate ER/doctor evaluation"
        );
        statusTone = "danger";
      } else {
        safetyWarning = pick(
          locale,
          "✓ التزم بالمكيال المدرّج وبالفاصل الزمني وتأكد من تركيز العبوة",
          "✓ Always use a dosing syringe and verify bottle concentration"
        );
        statusTone = "safe";
      }

      const formulations = isIbu
        ? [
            { name: pick(locale, "إيبوبروفين شراب 100mg/5ml", "Ibuprofen 100 mg / 5 ml"), rate: 20 },
            { name: pick(locale, "إيبوبروفين مركز 200mg/5ml", "Ibuprofen Forte 200 mg / 5 ml"), rate: 40 },
            { name: pick(locale, "إيبوبروفين نقط 40mg/1ml", "Ibuprofen Drops 40 mg / 1 ml"), rate: 40 },
          ]
        : [
            { name: pick(locale, "باراسيتامول شراب 120mg/5ml", "Paracetamol 120 mg / 5 ml"), rate: 24 },
            { name: pick(locale, "باراسيتامول مركز 250mg/5ml", "Paracetamol Forte 250 mg / 5 ml"), rate: 50 },
            { name: pick(locale, "باراسيتامول نقط 100mg/1ml", "Paracetamol Drops 100 mg / 1 ml"), rate: 100 },
          ];

      return {
        metrics: [
          {
            label: "Recommended Single Dose (ml)",
            value: isIbu && ageMo < 6
              ? pick(locale, "غير موصى به (<6 أشهر)", "Not Recommended (<6 mo)")
              : `${fmt(targetMl, locale, 1)} ml (${fmt(targetMg, locale, 0)} mg)`,
            highlight: true,
          },
          { label: "Safe Single-Dose Range", value: `${fmt(minMl, locale, 1)} – ${fmt(targetMl, locale, 1)} ml (${fmt(minMg, locale, 0)}–${fmt(targetMg, locale, 0)} mg)` },
          { label: "Dosing Interval", value: intervalStr },
          { label: "Max Daily Limit (24 h)", value: `${fmt(maxDailyMg, locale, 0)} mg (${fmt(maxDailyMl, locale, 1)} ml)` },
          { label: "Maximum Daily Doses", value: maxDosesStr },
          { label: "Safety Alert", value: safetyWarning },
        ],
        gauge: {
          value: Number(Math.min(maxDailyMg, targetMg * (isIbu ? 3 : 4)).toFixed(0)),
          min: 0,
          max: Math.max(100, Math.round(maxDailyMg * 1.15)),
          unit: "mg/d",
          statusLabel: safetyWarning,
          statusTone,
          zones: [
            { label: pick(locale, "آمن", "Safe"), end: Math.round(maxDailyMg * 0.8), tone: "safe" },
            { label: pick(locale, "الحد الأقصى", "Max Cap"), end: Math.round(maxDailyMg), tone: "warn" },
            { label: pick(locale, "تجاوز!", "Excess!"), end: Math.round(maxDailyMg * 1.15), tone: "danger" },
          ],
        },
        schedule: {
          headers: ["Formulation / Strength", "Min Dose (ml)", "Target Dose (ml)", "Max 24h (ml)"],
          rows: formulations.map((f) => [
            f.name,
            `${fmt(minMg / f.rate, locale, 1)} ml`,
            `${fmt(targetMg / f.rate, locale, 1)} ml`,
            `${fmt(maxDailyMg / f.rate, locale, 1)} ml`,
          ]),
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 3. Childhood Immunization Schedule Tracker (Printable Birth-to-School)   */
  /* ------------------------------------------------------------------------ */
  {
    slug: "childhood-immunization-schedule",
    category: "health",
    name: "Childhood Immunization Schedule Tracker",
    nameAr: "جدول التطعيمات الأساسية ومواعيد الجرعات (قابل للطباعة)",
    description:
      "Interactive childhood vaccination calendar calculating exact due dates from your child's birth date (Birth, 2, 4, 6, 9, 12, 18 months, and School Entry) following WHO & CDC/AAP routine schedules with printable view.",
    descriptionAr:
      "تقويم تفاعلي يحسب مواعيد التطعيمات الأساسية حسب تاريخ ميلاد الطفل (الولادة، شهرين، 4، 6، 9، 12، 18 شهراً، وسن المدرسة) وفق توصيات WHO وCDC/AAP مع قابلية الطباعة المباشرة.",
    formula: "Due Date = Date of Birth + Routine Milestone Months (WHO / CDC)",
    fields: [
      { key: "birthDate", label: "Child Date of Birth (YYYY-MM-DD)", labelAr: "تاريخ ميلاد الطفل (YYYY-MM-DD)", type: "text", defaultValue: "2026-06-15" },
      { key: "refDate", label: "Today / Reference Date (YYYY-MM-DD)", labelAr: "تاريخ اليوم / المقارنة (YYYY-MM-DD)", type: "text", defaultValue: "2026-12-25" },
      {
        key: "scheduleRegion",
        label: "Schedule Standard",
        labelAr: "الجدول المرجعي",
        type: "select",
        defaultValue: "who",
        options: [
          { value: "who", label: "WHO Expanded Routine (Global)", labelAr: "منظمة الصحة العالمية (WHO)" },
          { value: "cdc", label: "CDC / AAP Routine (US)", labelAr: "مركز CDC / AAP الأمريكي" },
        ],
      },
    ],
    examples: [
      {
        slug: "infant-6-months-schedule",
        title: "6-Month-Old Routine Tracker",
        titleAr: "متابعة تطعيمات رضيع (6 أشهر)",
        summary: "Shows completed newborn/2m/4m milestones and highlights upcoming 6m and 9m doses.",
        summaryAr: "يعرض الجرعات السابقة والجرعة المستحقة في عمر 6 و9 أشهر بمواعيدها الدقيقة.",
        inputs: { birthDate: "2026-06-15", refDate: "2026-12-25", scheduleRegion: "who" },
      },
    ],
    compute: (v, locale) => {
      const dob = parseIsoUtc(String(v.birthDate || ""), "2026-06-15");
      const ref = parseIsoUtc(String(v.refDate || ""), "2026-12-25");
      const isCdc = String(v.scheduleRegion || "who") === "cdc";

      const milestones = isCdc
        ? [
            { mo: 0, ageAr: "عند الولادة", ageEn: "At Birth", vaxAr: "التهاب الكبد B (الجرعة 1)", vaxEn: "HepB (Dose 1)" },
            { mo: 2, ageAr: "شهرين", ageEn: "2 Months", vaxAr: "HepB-2، DTaP، IPV، Hib، PCV، Rotavirus", vaxEn: "HepB (2), DTaP, IPV, Hib, PCV, RV" },
            { mo: 4, ageAr: "4 أشهر", ageEn: "4 Months", vaxAr: "DTaP، IPV، Hib، PCV، Rotavirus", vaxEn: "DTaP, IPV, Hib, PCV, RV" },
            { mo: 6, ageAr: "6 أشهر", ageEn: "6 Months", vaxAr: "DTaP، IPV، Hib، PCV، HepB-3، الإنفلونزا", vaxEn: "DTaP, IPV, Hib, PCV, HepB (3), Flu" },
            { mo: 12, ageAr: "12 شهراً", ageEn: "12 Months", vaxAr: "MMR-1، الجدري (Varicella)، HepA-1، Hib/PCV معزز", vaxEn: "MMR (1), Varicella (1), HepA (1), PCV/Hib" },
            { mo: 18, ageAr: "18 شهراً", ageEn: "18 Months", vaxAr: "DTaP (جرعة 4)، HepA (جرعة 2)", vaxEn: "DTaP (4), HepA (2)" },
            { mo: 48, ageAr: "4–6 سنوات (المدرسة)", ageEn: "4–6 Years (School)", vaxAr: "DTaP (5)، IPV (4)، MMR (2)، Varicella (2)", vaxEn: "DTaP (5), IPV (4), MMR (2), Varicella (2)" },
          ]
        : [
            { mo: 0, ageAr: "عند الولادة", ageEn: "At Birth", vaxAr: "السل (BCG)، الكبد B (صفرية)، شلل الأطفال (OPV-0)", vaxEn: "BCG, HepB (Birth), OPV-0" },
            { mo: 2, ageAr: "شهرين", ageEn: "2 Months", vaxAr: "الخماسي (DTP-HepB-Hib)، شلل الأطفال، المكورات، الروتا", vaxEn: "Pentavalent (1), IPV/OPV (1), PCV (1), RV (1)" },
            { mo: 4, ageAr: "4 أشهر", ageEn: "4 Months", vaxAr: "الخماسي (2)، شلل الأطفال (2)، المكورات (2)، الروتا (2)", vaxEn: "Pentavalent (2), IPV/OPV (2), PCV (2), RV (2)" },
            { mo: 6, ageAr: "6 أشهر", ageEn: "6 Months", vaxAr: "الخماسي (3)، شلل الأطفال (3)، المكورات (3)، الإنفلونزا", vaxEn: "Pentavalent (3), IPV/OPV (3), PCV (3), Flu" },
            { mo: 9, ageAr: "9 أشهر", ageEn: "9 Months", vaxAr: "الحصبة (1) / الثلاثي الفيروسي (MMR-1 حسب البلد)", vaxEn: "Measles / MR / MMR (Dose 1)" },
            { mo: 12, ageAr: "12 شهراً", ageEn: "12 Months", vaxAr: "الثلاثي الفيروسي (MMR)، الجدري، التهاب الكبد A", vaxEn: "MMR, Varicella, HepA (Dose 1)" },
            { mo: 18, ageAr: "18 شهراً", ageEn: "18 Months", vaxAr: "منشط الثلاثي (DTP)، شلل الأطفال، MMR-2، HepA-2", vaxEn: "DTP Booster, OPV/IPV, MMR (2), HepA (2)" },
            { mo: 60, ageAr: "5–6 سنوات (المدرسة)", ageEn: "5–6 Years (School)", vaxAr: "منشط DTaP/Td، شلل الأطفال (IPV)، MMR", vaxEn: "DTaP/Td Booster, IPV, MMR Booster" },
          ];

      const ageDays = Math.max(0, Math.floor((ref.getTime() - dob.getTime()) / 86400000));
      const ageMonths = ageDays / 30.4375;

      let completedCount = 0;
      let nextMilestone: { date: Date; ageLabel: string; vaccines: string } | null = null;

      const rows = milestones.map((m) => {
        const due = addMonthsUtc(dob, m.mo);
        const diffDays = Math.round((due.getTime() - ref.getTime()) / 86400000);
        const isPast = diffDays < -14;
        const isDueNow = diffDays >= -14 && diffDays <= 21;
        if (isPast) completedCount++;
        if (!isPast && !nextMilestone) {
          nextMilestone = {
            date: due,
            ageLabel: pick(locale, m.ageAr, m.ageEn),
            vaccines: pick(locale, m.vaxAr, m.vaxEn),
          };
        }
        const statusStr = isPast
          ? pick(locale, "مضى الموعد ✓", "Past Due Date ✓")
          : isDueNow
          ? pick(locale, "مستحق الآن ★", "Due Now ★")
          : pick(locale, "قادم", "Upcoming");
        return [
          pick(locale, m.ageAr, m.ageEn),
          fmtDateLocale(due, locale),
          pick(locale, m.vaxAr, m.vaxEn),
          statusStr,
        ];
      });

      const progressPct = (completedCount / milestones.length) * 100;
      const ageDisplay =
        ageMonths < 24
          ? `${fmt(ageMonths, locale, 1)} ${pick(locale, "شهر", "months")}`
          : `${fmt(ageMonths / 12, locale, 1)} ${pick(locale, "سنة", "years")}`;

      return {
        metrics: [
          {
            label: "Next Due Milestone",
            value: nextMilestone
              ? `${(nextMilestone as { ageLabel: string }).ageLabel} · ${fmtDateLocale((nextMilestone as { date: Date }).date, locale)}`
              : pick(locale, "اكتمل الجدول الأساسي ✓", "All Milestones Reached ✓"),
            highlight: true,
          },
          {
            label: "Next Vaccines",
            value: nextMilestone
              ? (nextMilestone as { vaccines: string }).vaccines
              : pick(locale, "مراجعة المنشطات الدورية", "Annual Checkup / Flu"),
          },
          { label: "Child Current Age", value: ageDisplay },
          { label: "Schedule Progress", value: `${completedCount} / ${milestones.length} (${pct(progressPct, locale, 0)})` },
          { label: "Printable Card", value: pick(locale, "استخدم زر طباعة التقرير بالأسفل", "Use Print Report button for card") },
        ],
        gauge: {
          value: completedCount,
          min: 0,
          max: milestones.length,
          unit: pick(locale, "مرحلة", "visits"),
          statusLabel: `${completedCount} / ${milestones.length} (${pct(progressPct, locale, 0)})`,
          statusTone: progressPct >= 75 ? "safe" : "info",
          zones: [
            { label: pick(locale, "رضيع", "Infant"), end: 4, tone: "info" },
            { label: pick(locale, "دارج", "Toddler"), end: milestones.length - 1, tone: "safe" },
            { label: pick(locale, "مدرسة", "School"), end: milestones.length, tone: "warn" },
          ],
        },
        schedule: {
          headers: ["Milestone Age", "Target Date", "Recommended Vaccines", "Status"],
          rows,
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 4. Baby Milk & Hydration Calculator (0–24 Months)                        */
  /* ------------------------------------------------------------------------ */
  {
    slug: "baby-milk-hydration-calculator",
    category: "health",
    name: "Baby Milk & Hydration Calculator",
    nameAr: "حاسبة احتياجات الطفل من الحليب والسوائل اليومية",
    description:
      "Calculate recommended daily formula or expressed breast-milk volume (ml & oz), feeds per day, exact amount per bottle, feeding interval, and safe extra water guidelines by baby age and weight (0–24 months).",
    descriptionAr:
      "احسب الكمية اليومية الموصى بها من الحليب الصناعي أو الرضاعة التكميلية (مل وأونصة)، وعدد الرضعات يومياً، وحجم كل رضعة، والفاصل الزمني وإرشادات الماء الآمن حسب عمر الطفل ووزنه.",
    formula: "Daily Milk ≈ Weight (kg) × 150 ml/kg (0–3 mo) → tapered with solids (AAP)",
    fields: [
      { key: "babyAgeMonths", label: "Baby Age (0–24 months)", labelAr: "عمر الطفل بالأشهر (0–24)", defaultValue: 4, min: 0, max: 24, step: "1" },
      { key: "babyWeightKg", label: "Baby Weight (kg)", labelAr: "وزن الطفل (كجم)", defaultValue: 6.5, min: 2.5, max: 16, step: "0.1" },
      {
        key: "feedingMode",
        label: "Feeding Type",
        labelAr: "نوع الرضاعة",
        type: "select",
        defaultValue: "formula",
        options: [
          { value: "formula", label: "Formula Feeding", labelAr: "حليب صناعي" },
          { value: "mixed", label: "Mixed (Breast Milk + Formula)", labelAr: "رضاعة مختلطة (طبيعي + صناعي)" },
          { value: "expressed", label: "Expressed Breast Milk", labelAr: "حليب أم مشفوط" },
        ],
      },
    ],
    examples: [
      {
        slug: "baby-4-months-formula",
        title: "4 Months · 6.5 kg Formula",
        titleAr: "عمر 4 أشهر · وزن 6.5 كجم",
        summary: "About 878 ml/day (~29.7 oz) split into 6 bottles of ~146 ml every ~4 hours; 0 ml extra water.",
        summaryAr: "نحو 878 مل يومياً موزعة على 6 رضعات (~146 مل لكل رضعة) دون ماء إضافي قبل 6 أشهر.",
        inputs: { babyAgeMonths: 4, babyWeightKg: 6.5, feedingMode: "formula" },
      },
      {
        slug: "baby-9-months-solids",
        title: "9 Months · 8.9 kg + Solids",
        titleAr: "عمر 9 أشهر · مع الطعام الصلب",
        summary: "About 710 ml/day milk alongside solids plus 120–240 ml sips of plain water.",
        summaryAr: "نحو 710 مل حليب يومياً مع الوجبات الصلبة إضافة إلى رشفات ماء (120–240 مل).",
        inputs: { babyAgeMonths: 9, babyWeightKg: 8.9, feedingMode: "mixed" },
      },
    ],
    compute: (v, locale) => {
      const age = Math.max(0, Math.min(24, Math.round(num(v.babyAgeMonths, 4))));
      const wt = Math.max(2.5, Math.min(18, num(v.babyWeightKg, 6.5)));
      const mode = String(v.feedingMode || "formula");

      let dailyMl: number;
      let feedsPerDay: number;
      let waterGuide: string;
      let stageLabel: string;

      if (age < 1) {
        dailyMl = Math.min(720, Math.max(420, wt * 150));
        feedsPerDay = 9;
        waterGuide = pick(locale, "0 مل (ممنوع الماء قبل 6 أشهر)", "0 ml (No plain water <6 mo)");
        stageLabel = pick(locale, "حديث الولادة (0–1 شهر)", "Newborn (0–1 mo)");
      } else if (age < 3) {
        dailyMl = Math.min(900, wt * 150);
        feedsPerDay = 8;
        waterGuide = pick(locale, "0 مل (الحليب يكفي تماماً)", "0 ml (Milk provides full hydration)");
        stageLabel = pick(locale, "رضيع صغير (1–3 أشهر)", "Young Infant (1–3 mo)");
      } else if (age < 6) {
        dailyMl = Math.min(960, wt * 135);
        feedsPerDay = 6;
        waterGuide = pick(locale, "0 مل (لا ماء قبل 6 أشهر)", "0 ml (Wait until 6 mo for water)");
        stageLabel = pick(locale, "رضيع (3–6 أشهر)", "Infant (3–6 mo)");
      } else if (age < 9) {
        dailyMl = Math.min(900, Math.max(660, wt * 100));
        feedsPerDay = 5;
        waterGuide = pick(locale, "120–180 مل (رشفات مع الطعام)", "120–180 ml (sips w/ solids)");
        stageLabel = pick(locale, "بداية الطعام الصلب (6–9 أشهر)", "Starting Solids (6–9 mo)");
      } else if (age < 12) {
        dailyMl = Math.min(780, Math.max(540, wt * 80));
        feedsPerDay = 4;
        waterGuide = pick(locale, "120–240 مل / يوم", "120–240 ml / day");
        stageLabel = pick(locale, "قبل الفطام (9–12 شهراً)", "Older Infant (9–12 mo)");
      } else {
        dailyMl = Math.min(480, Math.max(360, wt * 40));
        feedsPerDay = 3;
        waterGuide = pick(locale, "480–960 مل ماء يومياً", "480–960 ml water / day");
        stageLabel = pick(locale, "طفل دارج (12–24 شهراً)", "Toddler (12–24 mo)");
      }

      if (mode === "expressed" && age < 6) {
        // Expressed breast milk averages ~750 ml/day (25 oz) across 1–6 months
        dailyMl = Math.min(dailyMl, 850);
      }

      const perFeedMl = dailyMl / feedsPerDay;
      const perFeedOz = perFeedMl / 29.5735;
      const dailyOz = dailyMl / 29.5735;
      const intervalHrs = 24 / feedsPerDay;
      const estKcal = dailyMl * 0.67; // standard ~20 kcal/oz (0.67 kcal/ml)

      const curveAges = [0, 1, 2, 3, 4, 6, 9, 12, 18];
      const curveVals = [510, 660, 750, 840, 880, 810, 700, 480, 420];

      return {
        metrics: [
          { label: "Daily Milk Volume", value: `${fmt(dailyMl, locale, 0)} ml/day (${fmt(dailyOz, locale, 1)} oz)`, highlight: true },
          { label: "Per Feeding Amount", value: `~${fmt(perFeedMl, locale, 0)} ml (${fmt(perFeedOz, locale, 1)} oz)` },
          { label: "Feeds Per Day", value: `${feedsPerDay} ${pick(locale, "رضعات", "feeds")} (~${fmt(intervalHrs, locale, 1)} h)` },
          { label: "Estimated Milk Calories", value: `~${fmt(estKcal, locale, 0)} kcal/day` },
          { label: "Extra Water Guideline", value: waterGuide },
          { label: "Feeding Stage", value: stageLabel },
        ],
        gauge: {
          value: Math.round(dailyMl),
          min: 300,
          max: 1100,
          unit: "ml",
          statusLabel: stageLabel,
          statusTone: age < 6 && dailyMl > 960 ? "warn" : "safe",
          zones: [
            { label: pick(locale, "طعام+حليب", "Solids"), end: 550, tone: "info" },
            { label: pick(locale, "مثالي", "Optimal"), end: 960, tone: "safe" },
            { label: pick(locale, "عالٍ", "High"), end: 1100, tone: "warn" },
          ],
        },
        timeline: {
          title: pick(locale, "منحنى احتياج الحليب اليومي حسب العمر (مل/يوم)", "Typical Daily Milk Volume by Age (ml/day)"),
          unit: "ml",
          thresholdValue: Math.round(dailyMl),
          thresholdLabel: pick(locale, `هدف طفلك: ${fmt(dailyMl, locale, 0)} مل`, `Current Goal: ${fmt(dailyMl, locale, 0)} ml`),
          points: curveAges.map((m, i) => ({
            label: `${m}m`,
            value: curveVals[i],
            tone: Math.abs(m - age) <= 1 ? "warn" : "safe",
          })),
        },
        schedule: {
          headers: ["Age Range", "Daily Milk (ml)", "Feeds / Day", "Water Guidance"],
          rows: [
            [pick(locale, "0–1 شهر", "0–1 month"), "420 – 720 ml", "8 – 12", pick(locale, "لا ماء إضافي", "None")],
            [pick(locale, "1–3 أشهر", "1–3 months"), "650 – 900 ml", "7 – 8", pick(locale, "لا ماء إضافي", "None")],
            [pick(locale, "3–6 أشهر", "3–6 months"), "750 – 960 ml", "5 – 6", pick(locale, "لا ماء إضافي", "None")],
            [pick(locale, "6–9 أشهر", "6–9 months"), "660 – 900 ml", "4 – 5", "120–180 ml/d"],
            [pick(locale, "9–12 شهراً", "9–12 months"), "540 – 780 ml", "3 – 4", "120–240 ml/d"],
            [pick(locale, "12–24 شهراً", "12–24 months"), "360 – 480 ml", "2 – 3", "480–960 ml/d"],
          ],
        },
      };
    },
  },
];
