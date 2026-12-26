import { formatLocalizedCurrency } from "@/i18n/translations";
import { fmt, num, pick, type CalculatorDefinition } from "./types";

/* -------------------------------------------------------------------------- */
/*  Data: IEC 60062 Resistor Color Bands                                      */
/* -------------------------------------------------------------------------- */

const DIGIT_BAND_1 = [
  { id: "brown", digit: 1, en: "Brown", ar: "بني" },
  { id: "red", digit: 2, en: "Red", ar: "أحمر" },
  { id: "orange", digit: 3, en: "Orange", ar: "برتقالي" },
  { id: "yellow", digit: 4, en: "Yellow", ar: "أصفر" },
  { id: "green", digit: 5, en: "Green", ar: "أخضر" },
  { id: "blue", digit: 6, en: "Blue", ar: "أزرق" },
  { id: "violet", digit: 7, en: "Violet", ar: "بنفسجي" },
  { id: "gray", digit: 8, en: "Gray", ar: "رمادي" },
  { id: "white", digit: 9, en: "White", ar: "أبيض" },
];

const DIGIT_BAND_2 = [{ id: "black", digit: 0, en: "Black", ar: "أسود" }, ...DIGIT_BAND_1];

const MULTIPLIER_BANDS = [
  { id: "black", mult: 1, label: "×1 Ω", en: "Black", ar: "أسود" },
  { id: "brown", mult: 10, label: "×10 Ω", en: "Brown", ar: "بني" },
  { id: "red", mult: 100, label: "×100 Ω", en: "Red", ar: "أحمر" },
  { id: "orange", mult: 1_000, label: "×1 kΩ", en: "Orange", ar: "برتقالي" },
  { id: "yellow", mult: 10_000, label: "×10 kΩ", en: "Yellow", ar: "أصفر" },
  { id: "green", mult: 100_000, label: "×100 kΩ", en: "Green", ar: "أخضر" },
  { id: "blue", mult: 1_000_000, label: "×1 MΩ", en: "Blue", ar: "أزرق" },
  { id: "violet", mult: 10_000_000, label: "×10 MΩ", en: "Violet", ar: "بنفسجي" },
  { id: "gold", mult: 0.1, label: "×0.1 Ω", en: "Gold", ar: "ذهبي" },
  { id: "silver", mult: 0.01, label: "×0.01 Ω", en: "Silver", ar: "فضي" },
];

const TOLERANCE_BANDS = [
  { id: "gold", pct: 5, en: "Gold", ar: "ذهبي" },
  { id: "silver", pct: 10, en: "Silver", ar: "فضي" },
  { id: "brown", pct: 1, en: "Brown", ar: "بني" },
  { id: "red", pct: 2, en: "Red", ar: "أحمر" },
  { id: "green", pct: 0.5, en: "Green", ar: "أخضر" },
  { id: "blue", pct: 0.25, en: "Blue", ar: "أزرق" },
  { id: "violet", pct: 0.1, en: "Violet", ar: "بنفسجي" },
  { id: "gray", pct: 0.05, en: "Gray", ar: "رمادي" },
];

function formatOhms(ohms: number): string {
  if (ohms >= 1_000_000) return `${(ohms / 1_000_000).toFixed(ohms % 1_000_000 === 0 ? 0 : 2)} MΩ`;
  if (ohms >= 1_000) return `${(ohms / 1_000).toFixed(ohms % 1_000 === 0 ? 0 : 2)} kΩ`;
  if (ohms < 1) return `${ohms.toFixed(3)} Ω`;
  return `${Number.isInteger(ohms) ? ohms : ohms.toFixed(2)} Ω`;
}

/* -------------------------------------------------------------------------- */
/*  Helper: Effective Loan APR Solver (Bisection)                             */
/* -------------------------------------------------------------------------- */

function solveMonthlyApr(netProceeds: number, payment: number, months: number): number {
  if (netProceeds <= 0 || payment <= 0 || months <= 0) return 0;
  if (payment * months <= netProceeds) return 0;
  let lo = 0;
  let hi = 1.0; // 100% monthly cap
  for (let i = 0; i < 64; i++) {
    const mid = (lo + hi) / 2;
    const pv = mid === 0 ? payment * months : (payment * (1 - Math.pow(1 + mid, -months))) / mid;
    if (pv > netProceeds) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return (lo + hi) / 2;
}

/* -------------------------------------------------------------------------- */
/*  Helpers: Roman Numeral Conversion (1..3999)                               */
/* -------------------------------------------------------------------------- */

const ROMAN_PAIRS: Array<[string, number]> = [
  ["M", 1000], ["CM", 900], ["D", 500], ["CD", 400],
  ["C", 100], ["XC", 90], ["L", 50], ["XL", 40],
  ["X", 10], ["IX", 9], ["V", 5], ["IV", 4], ["I", 1],
];

const ROMAN_MAP: Record<string, number> = {
  I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000,
};

function decimalToRomanWithSteps(numInput: number): { roman: string; steps: Array<{ token: string; value: number }> } {
  let rem = Math.min(3999, Math.max(1, Math.round(numInput)));
  let roman = "";
  const steps: Array<{ token: string; value: number }> = [];
  for (const [sym, val] of ROMAN_PAIRS) {
    while (rem >= val) {
      roman += sym;
      steps.push({ token: sym, value: val });
      rem -= val;
    }
  }
  return { roman, steps };
}

function romanToDecimalWithSteps(raw: string): { value: number | null; steps: Array<{ token: string; value: number }> } {
  const s = raw.trim().toUpperCase().replace(/[^IVXLCDM]/g, "");
  if (!s) return { value: null, steps: [] };
  let total = 0;
  let i = 0;
  const steps: Array<{ token: string; value: number }> = [];
  while (i < s.length) {
    const two = s.slice(i, i + 2);
    const pair = ROMAN_PAIRS.find(([sym]) => sym === two && sym.length === 2);
    if (pair) {
      total += pair[1];
      steps.push({ token: pair[0], value: pair[1] });
      i += 2;
    } else {
      const val = ROMAN_MAP[s[i]];
      if (!val) return { value: null, steps: [] };
      total += val;
      steps.push({ token: s[i], value: val });
      i += 1;
    }
  }
  if (total < 1 || total > 3999) return { value: null, steps: [] };
  return { value: total, steps };
}

export const TOP_DEMAND_BATCH4_CALCULATORS: CalculatorDefinition[] = [
  /* ------------------------------------------------------------------------ */
  /* 1. Blood Pressure Stage, Pulse Pressure & MAP Calculator (health)        */
  /* ------------------------------------------------------------------------ */
  {
    slug: "blood-pressure-map",
    category: "health",
    name: "Blood Pressure Stage & MAP Calculator",
    nameAr: "حاسبة تصنيف ضغط الدم والضغط الشرياني الوسطي (MAP)",
    description:
      "Classify systolic and diastolic blood pressure readings using AHA/ACC guidelines, calculate Mean Arterial Pressure (MAP), Pulse Pressure (PP), and cardiac workload (RPP).",
    descriptionAr:
      "صنّف قراءة ضغط الدم الانقباضي والانبساطي وفق إرشادات AHA/ACC العالمية، واحسب الضغط الشرياني الوسطي (MAP) وضغط النبض (PP) ومؤشر الجهد القلبي.",
    formula: "MAP = DBP + (SBP − DBP) ÷ 3;  PP = SBP − DBP",
    fields: [
      { key: "bpSystolic", label: "Systolic Pressure — Top (mmHg)", labelAr: "الضغط الانقباضي — العلوي (mmHg)", defaultValue: 118, min: 60, max: 260, step: "1" },
      { key: "bpDiastolic", label: "Diastolic Pressure — Bottom (mmHg)", labelAr: "الضغط الانبساطي — السفلي (mmHg)", defaultValue: 76, min: 30, max: 180, step: "1" },
      { key: "bpHeartRate", label: "Resting Heart Rate (bpm)", labelAr: "معدل نبض القلب (نبضة/دقيقة)", defaultValue: 72, min: 30, max: 220, step: "1" },
    ],
    examples: [
      {
        slug: "normal-118-76",
        title: "Normal Reading (118 / 76 mmHg, 72 bpm)",
        titleAr: "قراءة طبيعية (118 / 76 mmHg، نبض 72)",
        summary: "Illustrates healthy AHA Normal category, 90 mmHg MAP, and optimal 42 mmHg pulse pressure.",
        summaryAr: "توضح الفئة الطبيعية مع ضغط شرياني وسطي 90 mmHg وضغط نبض مثالي 42 mmHg.",
        inputs: { bpSystolic: 118, bpDiastolic: 76, bpHeartRate: 72 },
      },
      {
        slug: "stage1-134-84",
        title: "Stage 1 Hypertension (134 / 84 mmHg)",
        titleAr: "ارتفاع ضغط دم من المرحلة 1 (134 / 84 mmHg)",
        summary: "Shows Stage 1 classification and elevated 100.7 mmHg Mean Arterial Pressure.",
        summaryAr: "تعرض تصنيف المرحلة الأولى من ارتفاع ضغط الدم مع ضغط شرياني وسطي 100.7 mmHg.",
        inputs: { bpSystolic: 134, bpDiastolic: 84, bpHeartRate: 78 },
      },
    ],
    compute: (v, locale) => {
      const sbp = Math.min(260, Math.max(60, Math.round(num(v.bpSystolic, 118))));
      const dbp = Math.min(sbp - 5, Math.max(30, Math.round(num(v.bpDiastolic, 76))));
      const hr = Math.min(220, Math.max(30, Math.round(num(v.bpHeartRate, 72))));

      const pp = sbp - dbp;
      const map = dbp + pp / 3;
      const rpp = sbp * hr;

      let stageKey = "normal";
      let stageEn = "Normal";
      let stageAr = "طبيعي";
      if (sbp > 180 || dbp > 120) {
        stageKey = "crisis";
        stageEn = "Hypertensive Crisis (Seek Urgent Care)";
        stageAr = "أزمة ارتفاع ضغط (مراجعة طبية فورية)";
      } else if (sbp >= 140 || dbp >= 90) {
        stageKey = "stage2";
        stageEn = "Stage 2 Hypertension";
        stageAr = "ارتفاع ضغط — المرحلة 2";
      } else if (sbp >= 130 || dbp >= 80) {
        stageKey = "stage1";
        stageEn = "Stage 1 Hypertension";
        stageAr = "ارتفاع ضغط — المرحلة 1";
      } else if (sbp >= 120 && dbp < 80) {
        stageKey = "elevated";
        stageEn = "Elevated";
        stageAr = "مرتفع قليلاً (ما قبل الارتفاع)";
      } else if (sbp < 90 || dbp < 60) {
        stageKey = "low";
        stageEn = "Low Blood Pressure (Hypotension)";
        stageAr = "انخفاض ضغط الدم";
      }

      const mapStatus =
        map < 65
          ? pick(locale, "منخفض (< 65)", "Low (< 65)")
          : map > 105
            ? pick(locale, "مرتفع (> 105)", "Elevated (> 105)")
            : pick(locale, "ضمن المدى الطبيعي (65–105)", "Normal Range (65–105)");

      const ppStatus =
        pp < 25
          ? pick(locale, "ضيق (< 25)", "Narrow (< 25)")
          : pp > 60
            ? pick(locale, "واسع (> 60)", "Wide (> 60)")
            : pick(locale, "مثالي (25–60)", "Optimal (25–60)");

      const activeMark = pick(locale, "← قراءتك", "← Yours");
      const refCategories = [
        { k: "low", en: "Low (Hypotension)", ar: "منخفض", sys: "< 90", dia: "< 60" },
        { k: "normal", en: "Normal", ar: "طبيعي", sys: "90–119", dia: "60–79" },
        { k: "elevated", en: "Elevated", ar: "مرتفع قليلاً", sys: "120–129", dia: "< 80" },
        { k: "stage1", en: "Stage 1 Hypertension", ar: "المرحلة 1", sys: "130–139", dia: "80–89" },
        { k: "stage2", en: "Stage 2 Hypertension", ar: "المرحلة 2", sys: "≥ 140", dia: "≥ 90" },
        { k: "crisis", en: "Hypertensive Crisis", ar: "أزمة طارئة", sys: "> 180", dia: "> 120" },
      ];

      const rppLabel =
        rpp < 10000
          ? pick(locale, "مثالي / مريح (< 10,000)", "Optimal Resting (< 10,000)")
          : rpp <= 15000
            ? pick(locale, "جهد متوسط (10k–15k)", "Moderate (10k–15k)")
            : pick(locale, "جهد قلبي مرتفع (> 15,000)", "High Workload (> 15,000)");
      const bpTone: "info" | "safe" | "warn" | "danger" =
        stageKey === "low"
          ? "info"
          : stageKey === "normal"
            ? "safe"
            : stageKey === "elevated" || stageKey === "stage1"
              ? "warn"
              : "danger";

      return {
        metrics: [
          {
            label: pick(locale, "تصنيف ضغط الدم (AHA/ACC)", "Blood Pressure Category"),
            value: pick(locale, stageAr, stageEn),
            highlight: true,
          },
          {
            label: pick(locale, "الضغط الشرياني الوسطي (MAP)", "Mean Arterial Pressure (MAP)"),
            value: `${fmt(map, locale, 1)} mmHg (${mapStatus})`,
          },
          {
            label: pick(locale, "ضغط النبض (Pulse Pressure)", "Pulse Pressure (PP)"),
            value: `${fmt(pp, locale, 0)} mmHg (${ppStatus})`,
          },
          {
            label: pick(locale, "القراءة المدخلة", "Reading Entered"),
            value: `${sbp} / ${dbp} mmHg`,
          },
          {
            label: pick(locale, "مؤشر الجهد القلبي (RPP)", "Rate Pressure Product (RPP)"),
            value: `${fmt(rpp, locale, 0)} (${rppLabel})`,
          },
        ],
        gauge: {
          value: sbp,
          min: 70,
          max: 200,
          unit: "mmHg",
          statusLabel: pick(locale, stageAr, stageEn),
          statusTone: bpTone,
          zones: [
            { label: pick(locale, "منخفض", "Low"), end: 90, tone: "info" },
            { label: pick(locale, "طبيعي", "Normal"), end: 120, tone: "safe" },
            { label: pick(locale, "مرتفع/م1", "Elev/S1"), end: 140, tone: "warn" },
            { label: pick(locale, "م2/أزمة", "S2/Crisis"), end: 200, tone: "danger" },
          ],
        },
        breakdown: [
          { label: "Diastolic Base (mmHg)", value: dbp, color: "#0ea5e9" },
          { label: "Pulse Pressure (mmHg)", value: pp, color: "#f43f5e" },
        ],
        schedule: {
          headers: ["Category", "Systolic (mmHg)", "Diastolic (mmHg)", "Status"],
          rows: refCategories.map((c) => [
            pick(locale, c.ar, c.en),
            c.sys,
            c.dia,
            c.k === stageKey ? activeMark : "—",
          ]),
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 2. 4-Band Resistor Color Code Calculator (energy)                        */
  /* ------------------------------------------------------------------------ */
  {
    slug: "resistor-color-code",
    category: "energy",
    name: "4-Band Resistor Color Code Calculator",
    nameAr: "حاسبة ألوان المقاومة الكهربائية (4 نطاقات)",
    description:
      "Decode standard IEC 60062 4-band axial resistors into exact resistance (Ω, kΩ, MΩ), tolerance percentage, min/max safe range, and current/power at 5V and 12V.",
    descriptionAr:
      "حوّل ألوان المقاومة الكهربائية القياسية ذات 4 نطاقات (IEC 60062) إلى قيمتها الدقيقة بالأوم والكيلو أوم والميجا أوم، مع نسبة التسامح والحد الأدنى والأعلى والتيار عند 5V و12V.",
    formula: "R = (10 × d₁ + d₂) × Multiplier ± Tolerance%",
    fields: [
      {
        key: "rcBand1",
        label: "Band 1 (1st Digit)",
        labelAr: "النطاق الأول (الرقم الأول)",
        type: "select",
        defaultValue: "brown",
        options: DIGIT_BAND_1.map((b) => ({
          value: b.id,
          label: `${b.en} (${b.digit})`,
          labelAr: `${b.ar} (${b.digit})`,
        })),
      },
      {
        key: "rcBand2",
        label: "Band 2 (2nd Digit)",
        labelAr: "النطاق الثاني (الرقم الثاني)",
        type: "select",
        defaultValue: "black",
        options: DIGIT_BAND_2.map((b) => ({
          value: b.id,
          label: `${b.en} (${b.digit})`,
          labelAr: `${b.ar} (${b.digit})`,
        })),
      },
      {
        key: "rcMult",
        label: "Band 3 (Multiplier)",
        labelAr: "النطاق الثالث (المضاعف)",
        type: "select",
        defaultValue: "orange",
        options: MULTIPLIER_BANDS.map((b) => ({
          value: b.id,
          label: `${b.en} (${b.label})`,
          labelAr: `${b.ar} (${b.label})`,
        })),
      },
      {
        key: "rcTol",
        label: "Band 4 (Tolerance)",
        labelAr: "النطاق الرابع (نسبة التسامح)",
        type: "select",
        defaultValue: "gold",
        options: TOLERANCE_BANDS.map((b) => ({
          value: b.id,
          label: `${b.en} (±${b.pct}%)`,
          labelAr: `${b.ar} (±${b.pct}%)`,
        })),
      },
    ],
    examples: [
      {
        slug: "resistor-10k-5pct",
        title: "10 kΩ ±5% (Brown · Black · Orange · Gold)",
        titleAr: "مقاومة 10 كيلو أوم ±5% (بني · أسود · برتقالي · ذهبي)",
        summary: "Most common pull-up/pull-down resistor in Arduino and digital electronics circuits.",
        summaryAr: "المقاومة الأكثر شيوعاً في دوائر الإلكترونيات الرقمية وأردوينو (من 9.5 إلى 10.5 كيلو أوم).",
        inputs: { rcBand1: "brown", rcBand2: "black", rcMult: "orange", rcTol: "gold" },
      },
      {
        slug: "resistor-220-1pct",
        title: "220 Ω ±1% LED Resistor (Red · Red · Brown · Brown)",
        titleAr: "مقاومة 220 أوم ±1% لـ LED (أحمر · أحمر · بني · بني)",
        summary: "Classic 5V LED current-limiting resistor allowing ~22.7 mA with tight ±1% precision.",
        summaryAr: "مقاومة قياسية لحماية مصابيح LED عند جهد 5 فولت بتيار ~22.7 مللي أمبير ودقة عالية ±1%.",
        inputs: { rcBand1: "red", rcBand2: "red", rcMult: "brown", rcTol: "brown" },
      },
    ],
    compute: (v, locale) => {
      const b1 = DIGIT_BAND_1.find((b) => b.id === String(v.rcBand1)) || DIGIT_BAND_1[0];
      const b2 = DIGIT_BAND_2.find((b) => b.id === String(v.rcBand2)) || DIGIT_BAND_2[0];
      const m = MULTIPLIER_BANDS.find((b) => b.id === String(v.rcMult)) || MULTIPLIER_BANDS[3];
      const tol = TOLERANCE_BANDS.find((b) => b.id === String(v.rcTol)) || TOLERANCE_BANDS[0];

      const nominal = (b1.digit * 10 + b2.digit) * m.mult;
      const delta = nominal * (tol.pct / 100);
      const minR = nominal - delta;
      const maxR = nominal + delta;

      const cur5vMa = nominal > 0 ? (5 / nominal) * 1000 : 0;
      const pwr5vMw = nominal > 0 ? (25 / nominal) * 1000 : 0;
      const cur12vMa = nominal > 0 ? (12 / nominal) * 1000 : 0;

      const rows: string[][] = [
        [pick(locale, "النطاق 1 (العشرات)", "Band 1 (1st Digit)"), pick(locale, b1.ar, b1.en), String(b1.digit), `${b1.digit}×10`],
        [pick(locale, "النطاق 2 (الآحاد)", "Band 2 (2nd Digit)"), pick(locale, b2.ar, b2.en), String(b2.digit), `+${b2.digit}`],
        [pick(locale, "النطاق 3 (المضاعف)", "Band 3 (Multiplier)"), pick(locale, m.ar, m.en), m.label, formatOhms(nominal)],
        [pick(locale, "النطاق 4 (التسامح)", "Band 4 (Tolerance)"), pick(locale, tol.ar, tol.en), `±${tol.pct}%`, `±${formatOhms(delta)}`],
      ];

      return {
        metrics: [
          {
            label: pick(locale, "قيمة المقاومة الاسمية", "Nominal Resistance"),
            value: `${formatOhms(nominal)} ±${tol.pct}%`,
            highlight: true,
          },
          {
            label: pick(locale, "المدى المسموح (أدنى – أعلى)", "Acceptable Range (Min – Max)"),
            value: `${formatOhms(minR)} – ${formatOhms(maxR)}`,
          },
          {
            label: pick(locale, "هامش التفاوت (±)", "Tolerance Span (±)"),
            value: `±${formatOhms(delta)}`,
          },
          {
            label: pick(locale, "التيار / القدرة عند 5V", "Current / Power at 5V"),
            value: `${fmt(cur5vMa, locale, 2)} mA / ${fmt(pwr5vMw, locale, 2)} mW`,
          },
          {
            label: pick(locale, "التيار عند 12V", "Current at 12V"),
            value: `${fmt(cur12vMa, locale, 2)} mA`,
          },
        ],
        breakdown: [
          { label: "Minimum Safe Ω", value: Number(minR.toFixed(2)), color: "#10b981" },
          { label: "Tolerance Window Ω", value: Number((maxR - minR).toFixed(2)), color: "#f59e0b" },
        ],
        schedule: {
          headers: ["Band Role", "Color", "Code Value", "Contribution"],
          rows,
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 3. Personal Loan Payment & True Effective APR Calculator (finance)       */
  /* ------------------------------------------------------------------------ */
  {
    slug: "personal-loan-apr",
    category: "finance",
    name: "Personal Loan & Effective APR Calculator",
    nameAr: "حاسبة القرض الشخصي ومعدل الفائدة الفعلي (APR)",
    description:
      "Compute monthly personal loan payments, origination fee impact, net cash received, total borrowing cost, and the true Effective APR (solved iteratively) plus a yearly amortization schedule.",
    descriptionAr:
      "احسب القسط الشهري للقرض الشخصي، وأثر الرسوم الإدارية، وصافي المبلغ المستلم، ومعدل الفائدة الفعلي الحقيقي (APR) مع جدول إطفاء سنوي كامل.",
    formula: "PV(PMT, r_APR, n) = Net Cash Disbursed;  Fee = Amount × Fee%",
    fields: [
      { key: "plAmount", label: "Loan Amount", labelAr: "مبلغ القرض المطلوب", defaultValue: 15000, min: 500, step: "500" },
      { key: "plRate", label: "Nominal Annual Interest Rate (%)", labelAr: "معدل الفائدة السنوي الاسمي (%)", defaultValue: 9.5, min: 0, max: 60, step: "0.25" },
      { key: "plMonths", label: "Loan Term (Months)", labelAr: "مدة القرض (أشهر)", defaultValue: 36, min: 3, max: 120, step: "3" },
      { key: "plFeePct", label: "Origination / Admin Fee (%)", labelAr: "الرسوم الإدارية / فتح الملف (%)", defaultValue: 4.0, min: 0, max: 15, step: "0.25" },
      {
        key: "plFeeMode",
        label: "Fee Handling",
        labelAr: "طريقة خصم الرسوم",
        type: "select",
        defaultValue: "deducted",
        options: [
          { value: "deducted", label: "Deducted from Loan Payout", labelAr: "تُخصم من صافي المبلغ المستلم" },
          { value: "financed", label: "Added to Financed Balance", labelAr: "تُضاف إلى رصيد القرض" },
        ],
      },
    ],
    examples: [
      {
        slug: "loan-15k-4pct-fee",
        title: "15,000 Loan at 9.5% + 4% Origination Fee (36 mo)",
        titleAr: "قرض 15,000 بفائدة 9.5% ورسوم 4% (36 شهراً)",
        summary: "Shows how a 4% upfront fee pushes the true Effective APR from 9.50% up to ~12.39%.",
        summaryAr: "يوضح كيف ترفع الرسوم الإدارية البالغة 4% معدل الفائدة الفعلي من 9.5% إلى قرابة 12.39%.",
        inputs: { plAmount: 15000, plRate: 9.5, plMonths: 36, plFeePct: 4.0, plFeeMode: "deducted" },
      },
      {
        slug: "consolidation-25k-48mo",
        title: "25,000 Consolidation Loan at 7.9% (48 mo)",
        titleAr: "قرض دمج ديون 25,000 بفائدة 7.9% (48 شهراً)",
        summary: "Compares nominal rate against financed 2% origination fee over four years.",
        summaryAr: "يقارن الفائدة الاسمية بمعدل الفائدة الفعلي عند تمويل رسوم 2% على مدى 4 سنوات.",
        inputs: { plAmount: 25000, plRate: 7.9, plMonths: 48, plFeePct: 2.0, plFeeMode: "financed" },
      },
    ],
    compute: (v, locale, _fx, preferredCurrency) => {
      const amount = Math.max(500, num(v.plAmount, 15000));
      const rate = Math.max(0, num(v.plRate, 9.5));
      const months = Math.min(120, Math.max(3, Math.round(num(v.plMonths, 36))));
      const feePct = Math.max(0, num(v.plFeePct, 4.0));
      const isFinanced = String(v.plFeeMode || "deducted") === "financed";

      const feeAmt = amount * (feePct / 100);
      const principal = isFinanced ? amount + feeAmt : amount;
      const netReceived = isFinanced ? amount : Math.max(1, amount - feeAmt);

      const r = rate / 100 / 12;
      const monthlyPayment =
        r === 0
          ? principal / months
          : (principal * (r * Math.pow(1 + r, months))) / (Math.pow(1 + r, months) - 1);

      const totalRepaid = monthlyPayment * months;
      const totalInterest = Math.max(0, totalRepaid - principal);
      const totalCost = Math.max(0, totalRepaid - netReceived);

      const monthlyApr = solveMonthlyApr(netReceived, monthlyPayment, months);
      const trueAprPct = monthlyApr * 12 * 100;
      const earPct = (Math.pow(1 + monthlyApr, 12) - 1) * 100;

      // Yearly amortization schedule
      let bal = principal;
      let yrPrincipal = 0;
      let yrInterest = 0;
      const rows: string[][] = [];
      for (let m = 1; m <= months; m++) {
        const interest = bal * r;
        const pPaid = Math.min(bal, Math.max(0, monthlyPayment - interest));
        bal = Math.max(0, bal - pPaid);
        yrPrincipal += pPaid;
        yrInterest += interest;
        if (m % 12 === 0 || m === months) {
          rows.push([
            `${pick(locale, "السنة", "Year")} ${Math.ceil(m / 12)}`,
            formatLocalizedCurrency(yrPrincipal, locale, preferredCurrency),
            formatLocalizedCurrency(yrInterest, locale, preferredCurrency),
            formatLocalizedCurrency(bal, locale, preferredCurrency),
          ]);
          yrPrincipal = 0;
          yrInterest = 0;
        }
      }

      const money = (x: number) => formatLocalizedCurrency(x, locale, preferredCurrency);

      return {
        metrics: [
          {
            label: pick(locale, "القسط الشهري الثابت", "Monthly Payment"),
            value: money(monthlyPayment),
            highlight: true,
          },
          {
            label: pick(locale, "معدل الفائدة الفعلي الحقيقي (APR)", "True Effective APR"),
            value: `${fmt(trueAprPct, locale, 2)}% (EAR ${fmt(earPct, locale, 2)}%)`,
          },
          {
            label: pick(locale, "صافي المبلغ المستلم فعلياً", "Net Cash Received"),
            value: money(netReceived),
          },
          {
            label: pick(locale, "إجمالي التكلفة (فائدة + رسوم)", "Total Borrowing Cost"),
            value: money(totalCost),
          },
          {
            label: pick(locale, "الرسوم الإدارية", "Origination Fee"),
            value: money(feeAmt),
          },
          {
            label: pick(locale, "إجمالي المبلغ المسدد", "Total Repaid"),
            value: money(totalRepaid),
          },
        ],
        breakdown: [
          { label: "Net Cash Received", value: Number(netReceived.toFixed(2)), color: "#0ea5e9" },
          { label: "Total Interest Paid", value: Number(totalInterest.toFixed(2)), color: "#f97316" },
          { label: "Origination Fee", value: Number(feeAmt.toFixed(2)), color: "#eab308" },
        ],
        schedule: {
          headers: ["Year", "Principal Paid", "Interest Paid", "Ending Balance"],
          rows,
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 4. Roman Numeral & Year Converter (education)                            */
  /* ------------------------------------------------------------------------ */
  {
    slug: "roman-numeral-converter",
    category: "education",
    name: "Roman Numeral & Year Converter",
    nameAr: "محوّل الأرقام الرومانية والتواريخ (مع جدول الرموز)",
    description:
      "Convert bidirectionally between standard numbers (1–3,999) and Roman numerals (I–MMMCMXCIX) with a full step-by-step additive and subtractive symbol breakdown table.",
    descriptionAr:
      "حوّل الأرقام والتواريخ بالاتجاهين بين الأرقام الاعتيادية (1–3,999) والأرقام الرومانية (I–MMMCMXCIX) مع جدول تفصيلي يوضح تفكيك كل رمز وجمعه.",
    formula: "Sub. Notation: IV=4, IX=9, XL=40, XC=90, CD=400, CM=900",
    fields: [
      {
        key: "rnMode",
        label: "Conversion Direction",
        labelAr: "اتجاه التحويل",
        type: "select",
        defaultValue: "dec-to-roman",
        options: [
          { value: "dec-to-roman", label: "Number → Roman Numeral", labelAr: "رقم اعتيادي ← روماني" },
          { value: "roman-to-dec", label: "Roman Numeral → Number", labelAr: "روماني ← رقم اعتيادي" },
        ],
      },
      {
        key: "rnInput",
        label: "Value (e.g. 2026 or MCMXCIV)",
        labelAr: "القيمة (مثال: 2026 أو MCMXCIV)",
        type: "text",
        defaultValue: "2026",
      },
    ],
    examples: [
      {
        slug: "year-2026-mmxxvi",
        title: "Year 2026 → MMXXVI",
        titleAr: "العام 2026 ← MMXXVI",
        summary: "Breaks down 2026 into M(1000) + M(1000) + X(10) + X(10) + V(5) + I(1).",
        summaryAr: "يفكك السنة 2026 خطوة بخطوة إلى رموز الألف والعشرات والآحاد الرومانية.",
        inputs: { rnMode: "dec-to-roman", rnInput: "2026" },
      },
      {
        slug: "roman-mcmxciv-1994",
        title: "MCMXCIV → 1994 (Subtractive Pairs)",
        titleAr: "MCMXCIV ← 1994 (قواعد الطرح)",
        summary: "Classic movie-credit year demonstrating CM(900), XC(90), and IV(4) subtractive notation.",
        summaryAr: "مثال شهير يوضح قواعد الطرح في الرموز المركبة CM وXC وIV.",
        inputs: { rnMode: "roman-to-dec", rnInput: "MCMXCIV" },
      },
    ],
    compute: (v, locale) => {
      const mode = String(v.rnMode || "dec-to-roman");
      const raw = String(v.rnInput || "2026").trim();

      let decVal = 2026;
      let romanStr = "MMXXVI";
      let steps: Array<{ token: string; value: number }> = [];
      let valid = true;

      if (mode === "roman-to-dec") {
        const res = romanToDecimalWithSteps(raw);
        if (res.value === null) {
          valid = false;
          decVal = 0;
          romanStr = raw.toUpperCase() || "—";
        } else {
          decVal = res.value;
          romanStr = decimalToRomanWithSteps(res.value).roman;
          steps = res.steps;
        }
      } else {
        const parsed = Number(raw.replace(/[,\s]/g, ""));
        if (!Number.isFinite(parsed) || parsed < 1 || parsed > 3999) {
          valid = false;
          decVal = 0;
          romanStr = "1 – 3,999";
        } else {
          decVal = Math.round(parsed);
          const res = decimalToRomanWithSteps(decVal);
          romanStr = res.roman;
          steps = res.steps;
        }
      }

      const hundredsPlus = steps.filter((s) => s.value >= 100).reduce((a, b) => a + b.value, 0);
      const tensVal = steps.filter((s) => s.value >= 10 && s.value < 100).reduce((a, b) => a + b.value, 0);
      const onesVal = steps.filter((s) => s.value < 10).reduce((a, b) => a + b.value, 0);

      let running = 0;
      const rows = steps.map((st, idx) => {
        running += st.value;
        return [
          `#${idx + 1}`,
          st.token,
          fmt(st.value, locale, 0),
          fmt(running, locale, 0),
        ];
      });

      return {
        metrics: [
          {
            label: mode === "roman-to-dec"
              ? pick(locale, "القيمة الرقمية", "Decimal Number")
              : pick(locale, "الرقم الروماني", "Roman Numeral"),
            value: valid
              ? mode === "roman-to-dec"
                ? fmt(decVal, locale, 0)
                : romanStr
              : pick(locale, "إدخال غير صالح (1–3999)", "Invalid Input (1–3,999)"),
            highlight: true,
          },
          {
            label: pick(locale, "التمثيل المزدوج", "Paired Output"),
            value: valid ? `${fmt(decVal, locale, 0)} = ${romanStr}` : "—",
          },
          {
            label: pick(locale, "عدد الرموز / الخطوات", "Symbols / Steps"),
            value: `${romanStr.length} / ${steps.length}`,
          },
          {
            label: pick(locale, "الصيغة التفصيلية", "Expanded Expression"),
            value: steps.length > 0 ? steps.map((s) => `${s.token}(${s.value})`).join(" + ") : "—",
          },
        ],
        breakdown: [
          { label: "Thousands & Hundreds", value: hundredsPlus, color: "#2563eb" },
          { label: "Tens (X, L)", value: tensVal, color: "#0ea5e9" },
          { label: "Ones (I, V)", value: onesVal, color: "#10b981" },
        ],
        schedule: {
          headers: ["Step", "Symbol", "Value", "Running Total"],
          rows: rows.length > 0 ? rows : [["—", "—", "—", "—"]],
        },
      };
    },
  },
];
