import { formatLocalizedCurrency } from "@/i18n/translations";
import { fmt, num, pick, type CalculatorDefinition } from "./types";

/* -------------------------------------------------------------------------- */
/*  Helpers: Number Theory (GCD, LCM, Prime Factorization, Divisors)          */
/* -------------------------------------------------------------------------- */

function absBig(n: number): number {
  return Math.max(1, Math.min(999_999_999, Math.abs(Math.round(n))));
}

function gcdTwo(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x;
}

function lcmTwo(a: number, b: number): number {
  const g = gcdTwo(a, b);
  if (g === 0) return 0;
  return Math.abs(a / g) * Math.abs(b);
}

function primeFactorize(nInput: number): Map<number, number> {
  let n = absBig(nInput);
  const factors = new Map<number, number>();
  if (n <= 1) return factors;

  let d = 2;
  while (d * d <= n) {
    while (n % d === 0) {
      factors.set(d, (factors.get(d) || 0) + 1);
      n = Math.floor(n / d);
    }
    d = d === 2 ? 3 : d + 2;
  }
  if (n > 1) {
    factors.set(n, (factors.get(n) || 0) + 1);
  }
  return factors;
}

const SUPERSCRIPTS: Record<string, string> = {
  "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴",
  "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹",
};

function toSuperscript(exp: number): string {
  return String(exp)
    .split("")
    .map((ch) => SUPERSCRIPTS[ch] || ch)
    .join("");
}

function formatFactorization(factors: Map<number, number>, n: number): string {
  if (n <= 1) return "1";
  const parts: string[] = [];
  for (const [prime, exp] of factors.entries()) {
    parts.push(exp > 1 ? `${prime}${toSuperscript(exp)}` : `${prime}`);
  }
  return parts.join(" × ");
}

function divisorCountAndSum(factors: Map<number, number>, n: number): { count: number; sum: number } {
  if (n <= 1) return { count: 1, sum: 1 };
  let count = 1;
  let sum = 1;
  for (const [p, e] of factors.entries()) {
    count *= e + 1;
    let term = 1;
    let pow = 1;
    for (let i = 1; i <= e; i++) {
      pow *= p;
      term += pow;
    }
    sum *= term;
  }
  return { count, sum };
}

/* -------------------------------------------------------------------------- */
/*  Data: Compendium of Physical Activities (MET Values)                      */
/* -------------------------------------------------------------------------- */

interface MetActivity {
  id: string;
  met: number;
  labelEn: string;
  labelAr: string;
}

const MET_ACTIVITIES: MetActivity[] = [
  { id: "walking-casual", met: 3.0, labelEn: "Walking (Casual, 4 km/h)", labelAr: "المشي العادي (4 كم/س)" },
  { id: "walking-brisk", met: 4.3, labelEn: "Brisk Walking (5.5 km/h)", labelAr: "المشي السريع (5.5 كم/س)" },
  { id: "running-8", met: 8.3, labelEn: "Running / Jogging (8 km/h)", labelAr: "الجري الخفيف (8 كم/س)" },
  { id: "running-10", met: 9.8, labelEn: "Running (10 km/h)", labelAr: "الجري المتوسط (10 كم/س)" },
  { id: "cycling-mod", met: 7.5, labelEn: "Cycling (Moderate, 19–22 km/h)", labelAr: "ركوب الدراجة (متوسط)" },
  { id: "swimming-mod", met: 6.0, labelEn: "Swimming (Moderate Laps)", labelAr: "السباحة (إيقاع متوسط)" },
  { id: "jump-rope", met: 11.8, labelEn: "Jump Rope (Vigorous)", labelAr: "نط الحبل (كثافة عالية)" },
  { id: "strength", met: 5.0, labelEn: "Weightlifting / Strength Training", labelAr: "تمارين المقاومة والحديد" },
  { id: "hiit", met: 10.5, labelEn: "HIIT / Circuit Training", labelAr: "تمارين HIIT عالية الكثافة" },
  { id: "football", met: 7.0, labelEn: "Football / Soccer (Casual)", labelAr: "كرة القدم (لعب متوسط)" },
  { id: "stairs", met: 8.8, labelEn: "Stair Climbing", labelAr: "صعود الدرج" },
  { id: "yoga", met: 2.8, labelEn: "Yoga / Stretching", labelAr: "اليوغا والإطالة" },
];

export const TOP_DEMAND_BATCH2_CALCULATORS: CalculatorDefinition[] = [
  /* ------------------------------------------------------------------------ */
  /* 1. GCD, LCM & Prime Factorization Calculator (scientific)                */
  /* ------------------------------------------------------------------------ */
  {
    slug: "gcd-lcm-prime-factors",
    category: "scientific",
    name: "GCD, LCM & Prime Factorization Calculator",
    nameAr: "حاسبة القاسم المشترك الأكبر والمضاعف الأصغر والتحليل الأولي",
    description:
      "Calculate the Greatest Common Divisor (GCD/HCF), Least Common Multiple (LCM), prime factorizations, divisor counts, and divisor sums for any list of positive integers.",
    descriptionAr:
      "احسب القاسم المشترك الأكبر (GCD)، والمضاعف المشترك الأصغر (LCM)، والتحليل إلى العوامل الأولية، وعدد ومجموع القواسم لأي مجموعة من الأعداد الصحيحة الموجبة.",
    formula: "GCD(a, b) = GCD(b, a mod b);  LCM(a, b) = |a × b| ÷ GCD(a, b)",
    fields: [
      {
        key: "glNumbers",
        label: "Integers (comma-separated)",
        labelAr: "الأعداد الصحيحة (مفصولة بفاصلة)",
        type: "text",
        defaultValue: "24, 36, 60",
      },
    ],
    examples: [
      {
        slug: "set-24-36-60",
        title: "24, 36, and 60 — GCD, LCM & Factor Table",
        titleAr: "الأعداد 24 و36 و60 — القاسم والمضاعف والعوامل",
        summary: "Classic textbook set yielding GCD = 12 and LCM = 360 with full prime factor breakdowns.",
        summaryAr: "مثال دراسي شهير يعطي قاسماً مشتركاً أكبر 12 ومضاعفاً مشتركاً أصغر 360 مع تحليل كل عدد.",
        inputs: { glNumbers: "24, 36, 60" },
      },
      {
        slug: "set-48-72-120",
        title: "48, 72, and 120 — Multi-Number Factoring",
        titleAr: "الأعداد 48 و72 و120 — تحليل متعدد الأرقام",
        summary: "Demonstrates prime exponent powers and coprimality checking across three larger integers.",
        summaryAr: "يوضح قوى العوامل الأولية وفحص الأولية النسبية بين ثلاثة أعداد أكبر.",
        inputs: { glNumbers: "48, 72, 120" },
      },
    ],
    compute: (v, locale) => {
      const raw = String(v.glNumbers || "24, 36, 60");
      const parsed = raw
        .split(/[,\s;]+/)
        .map((s) => Number(s.trim()))
        .filter((n) => Number.isFinite(n) && Math.abs(Math.round(n)) >= 1)
        .map((n) => absBig(n))
        .slice(0, 8);

      const nums = parsed.length > 0 ? parsed : [24, 36, 60];
      const gcdVal = nums.reduce((acc, n) => gcdTwo(acc, n));
      const lcmVal = nums.reduce((acc, n) => {
        const next = lcmTwo(acc, n);
        return Number.isSafeInteger(next) ? next : acc;
      });
      const productVal = nums.reduce((acc, n) => acc * n, 1);

      const rows: string[][] = [];
      let totalDivisorsSum = 0;
      let primeCount = 0;
      const distinctPrimes = new Set<number>();

      for (const n of nums) {
        const f = primeFactorize(n);
        for (const p of f.keys()) distinctPrimes.add(p);
        const { count, sum } = divisorCountAndSum(f, n);
        totalDivisorsSum += count;
        const isPrime = n > 1 && f.size === 1 && (f.get(n) || 0) === 1;
        if (isPrime) primeCount++;
        rows.push([
          fmt(n, locale, 0),
          formatFactorization(f, n),
          fmt(count, locale, 0),
          fmt(sum, locale, 0),
          isPrime ? pick(locale, "أولي ✓", "Prime ✓") : pick(locale, "مركب", "Composite"),
        ]);
      }

      const gcdFactors = formatFactorization(primeFactorize(gcdVal), gcdVal);
      const lcmFactors = Number.isSafeInteger(lcmVal)
        ? formatFactorization(primeFactorize(lcmVal), lcmVal)
        : "—";

      const isCoprime = gcdVal === 1 && nums.length >= 2;

      return {
        metrics: [
          {
            label: pick(locale, "القاسم المشترك الأكبر (GCD)", "Greatest Common Divisor (GCD)"),
            value: `${fmt(gcdVal, locale, 0)} (${gcdFactors})`,
            highlight: true,
          },
          {
            label: pick(locale, "المضاعف المشترك الأصغر (LCM)", "Least Common Multiple (LCM)"),
            value: Number.isSafeInteger(lcmVal) ? `${fmt(lcmVal, locale, 0)} (${lcmFactors})` : "Overflow",
          },
          {
            label: pick(locale, "أعداد أولية فيما بينها؟", "Coprime (Relatively Prime)?"),
            value: isCoprime
              ? pick(locale, "نعم (GCD = 1)", "Yes (GCD = 1)")
              : pick(locale, "لا (يوجد عامل مشترك)", "No (Shared Factor)"),
          },
          {
            label: pick(locale, "عدد العوامل الأولية المميزة", "Distinct Prime Factors"),
            value: fmt(distinctPrimes.size, locale, 0),
          },
          {
            label: pick(locale, "عدد الأعداد المدخلة / الأولية", "Count / Prime Inputs"),
            value: `${nums.length} / ${primeCount}`,
          },
          {
            label: pick(locale, "حاصل الضرب التقريبي", "Product of Inputs"),
            value: Number.isSafeInteger(productVal) ? fmt(productVal, locale, 0) : productVal.toExponential(3),
          },
        ],
        breakdown: [
          { label: "Total Divisor Slots", value: totalDivisorsSum, color: "#6366f1" },
          { label: "Distinct Primes", value: distinctPrimes.size, color: "#0ea5e9" },
          { label: "GCD Value", value: Math.min(gcdVal, 10000), color: "#10b981" },
        ],
        schedule: {
          headers: ["Integer", "Prime Factorization", "Divisors Count", "Sum of Divisors", "Type"],
          rows,
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 2. Calories Burned by Activity — MET Calculator (health)                 */
  /* ------------------------------------------------------------------------ */
  {
    slug: "calories-burned-met",
    category: "health",
    name: "Workout & Running Calories Burned (MET & Distance)",
    nameAr: "حاسبة السعرات المحروقة في التمرين والجري (MET والمسافة)",
    description:
      "Calculate gross and net calories burned during workouts, weightlifting, running, cycling, and HIIT using Compendium MET values plus optional distance (km) and running/walking speed (km/h) with an 8-activity comparison.",
    descriptionAr:
      "احسب إجمالي وصافي السعرات المحروقة في التمرين والمقاومة والجري والدراجة وفق معاملات MET المعتمدة عالمياً مع خيار إدخال المسافة (كم) والسرعة (كم/س) ومقياس الشدة وتراكم الحرق.",
    formula: "Calories (kcal) = Duration × (MET × 3.5 × Weight kg) ÷ 200 | Running Distance ≈ 1.036 × Weight × Distance (km)",
    fields: [
      {
        key: "cbActivity",
        label: "Physical Activity",
        labelAr: "نوع النشاط البدني",
        type: "select",
        defaultValue: "running-8",
        options: MET_ACTIVITIES.map((a) => ({
          value: a.id,
          label: `${a.labelEn} — MET ${a.met}`,
          labelAr: `${a.labelAr} — MET ${a.met}`,
        })),
      },
      { key: "cbWeightKg", label: "Body Weight (kg)", labelAr: "وزن الجسم (كجم)", defaultValue: 75, min: 25, max: 250, step: "0.5" },
      { key: "cbDurationMin", label: "Duration (minutes)", labelAr: "مدة التمرين (دقيقة)", defaultValue: 45, min: 5, max: 480, step: "5" },
      { key: "cbDistanceKm", label: "Distance (km · 0 = by duration)", labelAr: "المسافة بالكيلومتر (0 = بالمدة فقط)", defaultValue: 0, min: 0, max: 150, step: "0.5" },
      { key: "cbSpeedKmh", label: "Speed Override (km/h · 0 = preset)", labelAr: "السرعة الفعلية كم/س (0 = افتراضي)", defaultValue: 0, min: 0, max: 35, step: "0.5" },
      { key: "cbSessionsWeek", label: "Sessions per Week", labelAr: "عدد الجلسات أسبوعياً", defaultValue: 4, min: 1, max: 14, step: "1" },
    ],
    examples: [
      {
        slug: "running-75kg-45min",
        title: "75 kg — 45 min Running (8 km/h), 4×/week",
        titleAr: "وزن 75 كجم — جري 45 دقيقة (4 مرات أسبوعياً)",
        summary: "Shows gross burn, net active calories above rest, and projected monthly fat-loss equivalent.",
        summaryAr: "يحسب السعرات الإجمالية والصافية فوق الراحة وما يعادلها من حرق الدهون شهرياً.",
        inputs: { cbActivity: "running-8", cbWeightKg: 75, cbDurationMin: 45, cbDistanceKm: 6, cbSpeedKmh: 8, cbSessionsWeek: 4 },
      },
      {
        slug: "brisk-walking-68kg-60min",
        title: "68 kg — 60 min Brisk Walking, 5×/week",
        titleAr: "وزن 68 كجم — مشي سريع 60 دقيقة (5 مرات أسبوعياً)",
        summary: "Estimates sustainable weekly calorie expenditure for low-impact brisk walking.",
        summaryAr: "يقدّر السعرات الأسبوعية المحروقة عبر المشي السريع كنشاط يومي منخفض الشدة.",
        inputs: { cbActivity: "walking-brisk", cbWeightKg: 68, cbDurationMin: 60, cbDistanceKm: 0, cbSpeedKmh: 0, cbSessionsWeek: 5 },
      },
    ],
    compute: (v, locale) => {
      const actId = String(v.cbActivity || "running-8");
      const act = MET_ACTIVITIES.find((a) => a.id === actId) || MET_ACTIVITIES[2];
      const weightKg = Math.min(250, Math.max(25, num(v.cbWeightKg, 75)));
      const inputMinutes = Math.min(480, Math.max(1, num(v.cbDurationMin, 45)));
      const distKm = Math.min(150, Math.max(0, num(v.cbDistanceKm, 0)));
      const speedKmh = Math.min(35, Math.max(0, num(v.cbSpeedKmh, 0)));
      const sessions = Math.min(14, Math.max(1, Math.round(num(v.cbSessionsWeek, 4))));

      // Speed-adjusted MET via ACSM VO2 formula for locomotion when user specifies speed
      let activeMet = act.met;
      if (speedKmh > 0) {
        const vMMin = (speedKmh * 1000) / 60;
        if (actId.startsWith("cycling")) {
          activeMet = Math.max(3.5, Math.min(16, 0.42 * speedKmh - 0.5));
        } else {
          const vo2 = speedKmh >= 7.2 ? 0.2 * vMMin + 3.5 : 0.1 * vMMin + 3.5;
          activeMet = Math.max(2.0, Math.min(18, vo2 / 3.5));
        }
      }

      const minutes =
        distKm > 0 && speedKmh > 0
          ? Math.min(480, Math.max(1, (distKm / speedKmh) * 60))
          : inputMinutes;

      const calcBurn = (met: number) => (minutes * met * 3.5 * weightKg) / 200;
      const grossKcal =
        distKm > 0 && speedKmh === 0 && actId.startsWith("running")
          ? 1.036 * weightKg * distKm
          : calcBurn(activeMet);
      const restingKcal = calcBurn(1.0);
      const netKcal = Math.max(0, grossKcal - restingKcal);
      const kcalPerMin = grossKcal / minutes;
      const weeklyKcal = grossKcal * sessions;
      const monthlyFatKg = (weeklyKcal * 4.33) / 7700;
      const estDistKm = distKm > 0 ? distKm : speedKmh > 0 ? (speedKmh * minutes) / 60 : 0;

      const intensityLabel =
        activeMet < 3.5
          ? pick(locale, "نشاط خفيف (Light Intensity)", "Light Intensity (<3.5 MET)")
          : activeMet < 6.0
            ? pick(locale, "نشاط متوسط الشدة (Moderate ✓)", "Moderate Cardio Zone ✓")
            : activeMet < 9.0
              ? pick(locale, "نشاط عالي الشدة (Vigorous ✓)", "Vigorous Training Zone ✓")
              : pick(locale, "أداء رياضي مكثف جداً (Peak HIIT)", "Peak Intensity Zone (>9 MET)");
      const intensityTone = activeMet < 3.5 ? "info" : activeMet < 6.0 ? "safe" : activeMet < 9.0 ? "warn" : "danger";

      const compareIds = [
        "walking-casual",
        "walking-brisk",
        "strength",
        "swimming-mod",
        "cycling-mod",
        "running-8",
        "hiit",
        "jump-rope",
      ];

      const rows = compareIds.map((id) => {
        const item = MET_ACTIVITIES.find((a) => a.id === id) || MET_ACTIVITIES[0];
        const b = calcBurn(item.met);
        return [
          pick(locale, item.labelAr, item.labelEn),
          fmt(item.met, locale, 1),
          `${fmt(b, locale, 0)} kcal`,
          `${fmt(b * sessions, locale, 0)} kcal`,
        ];
      });

      return {
        metrics: [
          {
            label: pick(locale, "إجمالي السعرات المحروقة", "Gross Calories Burned"),
            value: `${fmt(grossKcal, locale, 0)} kcal`,
            highlight: true,
          },
          {
            label: pick(locale, "صافي سعرات النشاط (فوق الراحة)", "Net Active Calories"),
            value: `${fmt(netKcal, locale, 0)} kcal`,
          },
          {
            label: pick(locale, "معدل الحرق لكل دقيقة", "Burn Rate (per min)"),
            value: `${fmt(kcalPerMin, locale, 2)} kcal/min`,
          },
          {
            label: pick(locale, "إجمالي الحرق الأسبوعي", "Weekly Calories Burned"),
            value: `${fmt(weeklyKcal, locale, 0)} kcal`,
          },
          {
            label: pick(locale, "مكافئ فقدان الدهون شهرياً", "Monthly Fat-Loss Equiv."),
            value: `${fmt(monthlyFatKg, locale, 2)} kg`,
          },
          {
            label:
              estDistKm > 0
                ? pick(locale, "المسافة / الحرق لكل كم", "Distance / kcal per km")
                : pick(locale, "معامل الشدة (MET)", "Activity Intensity (MET)"),
            value:
              estDistKm > 0
                ? `${fmt(estDistKm, locale, 2)} km (${fmt(grossKcal / estDistKm, locale, 0)} kcal/km)`
                : `${fmt(activeMet, locale, 1)} MET`,
          },
        ],
        gauge: {
          value: Number(Math.min(14, activeMet).toFixed(1)),
          min: 1,
          max: 14,
          unit: "MET",
          statusLabel: intensityLabel,
          statusTone: intensityTone,
          zones: [
            { label: pick(locale, "خفيف", "<3.5"), end: 3.5, tone: "info" },
            { label: pick(locale, "متوسط", "3.5–6"), end: 6.0, tone: "safe" },
            { label: pick(locale, "عالي", "6–9"), end: 9.0, tone: "warn" },
            { label: pick(locale, "مكثف", "9+"), end: 14.0, tone: "danger" },
          ],
        },
        timeline: {
          title: pick(locale, "تراكم السعرات المحروقة خلال 4 أسابيع (kcal)", "4-Week Cumulative Workout Burn (kcal)"),
          unit: " kcal",
          points: [1, 2, 3, 4].map((wk) => ({
            label: pick(locale, `أسبوع ${wk}`, `Wk ${wk}`),
            value: Math.round(weeklyKcal * wk),
            tone: wk >= 3 ? "safe" : "info",
          })),
        },
        breakdown: [
          { label: "Active Exercise kcal", value: Number(netKcal.toFixed(1)), color: "#f43f5e" },
          { label: "Resting Basal kcal", value: Number(restingKcal.toFixed(1)), color: "#94a3b8" },
        ],
        schedule: {
          headers: ["Activity", "MET", "Per Session", "Per Week"],
          rows,
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 3. Roof Pitch, Rafter Length & Shingles Calculator (construction)        */
  /* ------------------------------------------------------------------------ */
  {
    slug: "roof-pitch-shingles",
    category: "construction",
    name: "Roof Pitch, Rafter Length & Shingles Calculator",
    nameAr: "حاسبة ميل السقف وطول الرافتر وكمية القرميد والألواح",
    description:
      "Compute roof angle, slope percentage, rafter length, pitch multiplier, total sloped area, roofing squares, shingle bundles, underlayment rolls, and total material cost from building dimensions.",
    descriptionAr:
      "احسب زاوية ميل السقف ونسبة الانحدار وطول الرافتر ومعامل الميل والمساحة المائلة الإجمالية وعدد رزم القرميد ولفائف العزل والتكلفة التقديرية من أبعاد المبنى.",
    formula: "Angle = arctan(Rise ÷ 12);  Slope Factor = √(1 + (Rise ÷ 12)²)",
    fields: [
      { key: "rpLength", label: "Building Length (m)", labelAr: "طول المبنى (متر)", defaultValue: 12, min: 2, max: 100, step: "0.5" },
      { key: "rpWidth", label: "Building Width / Span (m)", labelAr: "عرض المبنى (متر)", defaultValue: 8, min: 2, max: 50, step: "0.5" },
      { key: "rpRise", label: "Roof Pitch Rise (per 12 units)", labelAr: "ميل السقف (ارتفاع لكل 12 وحدة)", defaultValue: 6, min: 0.5, max: 24, step: "0.5" },
      { key: "rpOverhang", label: "Eave Overhang per Side (m)", labelAr: "بروز الإفريز لكل جانب (متر)", defaultValue: 0.4, min: 0, max: 2, step: "0.1" },
      { key: "rpWaste", label: "Material Waste Factor (%)", labelAr: "نسبة الهالك والتقطيع (%)", defaultValue: 10, min: 0, max: 30, step: "1" },
      { key: "rpCostPerSqm", label: "Roofing Cost per m²", labelAr: "تكلفة التغطية لكل متر مربع", defaultValue: 28, min: 0, step: "1" },
    ],
    examples: [
      {
        slug: "gable-roof-12x8-6-12",
        title: "12m × 8m Gable Roof (6:12 Pitch)",
        titleAr: "سقف جمالون 12×8 م (ميل 6:12)",
        summary: "Classic residential roof pitch (26.6°) with 0.4 m overhang and 10% waste allowance.",
        summaryAr: "ميل سكني قياسي (26.6°) مع بروز 0.4 متر ونسبة هالك 10%.",
        inputs: { rpLength: 12, rpWidth: 8, rpRise: 6, rpOverhang: 0.4, rpWaste: 10, rpCostPerSqm: 28 },
      },
      {
        slug: "steep-cabin-roof-9-12",
        title: "10m × 7m Steep Cabin Roof (9:12 Pitch)",
        titleAr: "سقف كوخ شديد الميل 10×7 م (ميل 9:12)",
        summary: "Snow-shedding 36.9° pitch illustrating how slope multiplier expands shingle demand.",
        summaryAr: "ميل حاد 36.9° لتصريف الثلوج يوضح أثر معامل الميل في زيادة المساحة والكميات.",
        inputs: { rpLength: 10, rpWidth: 7, rpRise: 9, rpOverhang: 0.5, rpWaste: 12, rpCostPerSqm: 32 },
      },
    ],
    compute: (v, locale, _fx, preferredCurrency) => {
      const length = Math.max(1, num(v.rpLength, 12));
      const width = Math.max(1, num(v.rpWidth, 8));
      const rise = Math.max(0.5, num(v.rpRise, 6));
      const overhang = Math.max(0, num(v.rpOverhang, 0.4));
      const wastePct = Math.max(0, num(v.rpWaste, 10));
      const costPerSqm = Math.max(0, num(v.rpCostPerSqm, 28));

      const ratio = rise / 12;
      const angleDeg = (Math.atan(ratio) * 180) / Math.PI;
      const gradePct = ratio * 100;
      const multiplier = Math.sqrt(1 + ratio * ratio);

      const halfSpan = width / 2;
      const runWithOverhang = halfSpan + overhang;
      const rafterLen = runWithOverhang * multiplier;
      const ridgeHeight = halfSpan * ratio;

      const baseFootprint = length * width;
      const totalRunWidth = width + 2 * overhang;
      const netSlopedArea = length * totalRunWidth * multiplier;
      const orderArea = netSlopedArea * (1 + wastePct / 100);
      const areaSqFt = orderArea * 10.7639;
      const squares = areaSqFt / 100;
      const bundles = Math.ceil(squares * 3);
      const underlayRolls = Math.ceil(orderArea / 37);
      const estCost = orderArea * costPerSqm;

      const overhangArea = Math.max(0, netSlopedArea - baseFootprint * multiplier);
      const wasteArea = Math.max(0, orderArea - netSlopedArea);

      const pitchTable = [3, 4, 6, 8, 10, 12];
      const rows = pitchTable.map((p) => {
        const pr = p / 12;
        const pa = (Math.atan(pr) * 180) / Math.PI;
        const pm = Math.sqrt(1 + pr * pr);
        const area = length * totalRunWidth * pm * (1 + wastePct / 100);
        const bndl = Math.ceil(((area * 10.7639) / 100) * 3);
        return [
          `${p} : 12`,
          `${fmt(pa, locale, 1)}°`,
          fmt(pm, locale, 3),
          `${fmt(area, locale, 1)} m²`,
          `${fmt(bndl, locale, 0)}`,
        ];
      });

      return {
        metrics: [
          {
            label: pick(locale, "المساحة المطلوبة (شاملة الهالك)", "Order Roof Area (with Waste)"),
            value: `${fmt(orderArea, locale, 2)} m² (${fmt(squares, locale, 2)} sq)`,
            highlight: true,
          },
          {
            label: pick(locale, "رزم القرميد المطلوبة (3/مربع)", "Shingle Bundles (3/Square)"),
            value: `${fmt(bundles, locale, 0)} ${pick(locale, "رزمة", "bundles")}`,
          },
          {
            label: pick(locale, "زاوية الميل / نسبة الانحدار", "Pitch Angle / Slope Grade"),
            value: `${fmt(angleDeg, locale, 1)}° (${fmt(gradePct, locale, 1)}%)`,
          },
          {
            label: pick(locale, "طول الرافتر / ارتفاع القمة", "Rafter Length / Ridge Rise"),
            value: `${fmt(rafterLen, locale, 2)} m / ${fmt(ridgeHeight, locale, 2)} m`,
          },
          {
            label: pick(locale, "لفائف العزل (37 م²/لفة)", "Underlayment Rolls (37 m²)"),
            value: `${fmt(underlayRolls, locale, 0)} ${pick(locale, "لفة", "rolls")}`,
          },
          {
            label: pick(locale, "التكلفة التقديرية للمواد", "Estimated Material Cost"),
            value: formatLocalizedCurrency(estCost, locale, preferredCurrency),
          },
        ],
        breakdown: [
          { label: "Main Roof Area (m²)", value: Number((baseFootprint * multiplier).toFixed(1)), color: "#ea580c" },
          { label: "Overhang Area (m²)", value: Number(overhangArea.toFixed(1)), color: "#f59e0b" },
          { label: "Waste Allowance (m²)", value: Number(wasteArea.toFixed(1)), color: "#64748b" },
        ],
        schedule: {
          headers: ["Pitch Ratio", "Angle", "Multiplier", "Total Area", "Bundles"],
          rows,
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 4. Car Lease vs. Buy Cost Comparison Calculator (finance)                */
  /* ------------------------------------------------------------------------ */
  {
    slug: "auto-lease-vs-buy",
    category: "finance",
    name: "Car Lease vs. Buy Cost Comparison Calculator",
    nameAr: "حاسبة مقارنة شراء السيارة أو استئجارها (Lease vs. Buy)",
    description:
      "Compare the true net cost of leasing versus financing a vehicle over the same lease horizon, factoring in down payment, sales tax, residual value, lease APR, loan APR, and remaining equity.",
    descriptionAr:
      "قارن التكلفة الصافية الفعلية بين استئجار السيارة أو شرائها بالتمويل خلال نفس المدة، مع احتساب الدفعة المقدمة والضريبة والقيمة المتبقية ومعدل الفائدة وقيمة الملكية المتبقية.",
    formula: "Net Buy Cost = Outlay − (Resale − Loan Balance);  Lease = Deprec. + Finance + Tax",
    fields: [
      { key: "lbPrice", label: "Vehicle Purchase Price", labelAr: "سعر السيارة النقدي", defaultValue: 35000, min: 1000, step: "500" },
      { key: "lbDown", label: "Down Payment", labelAr: "الدفعة المقدمة", defaultValue: 3500, min: 0, step: "250" },
      { key: "lbTaxPct", label: "Sales / VAT Tax (%)", labelAr: "ضريبة المبيعات / القيمة المضافة (%)", defaultValue: 7, min: 0, max: 30, step: "0.5" },
      { key: "lbLeaseTerm", label: "Lease / Comparison Term (months)", labelAr: "مدة العقد والمقارنة (أشهر)", defaultValue: 36, min: 12, max: 60, step: "6" },
      { key: "lbResidualPct", label: "Residual / Resale Value at Term End (%)", labelAr: "القيمة المتبقية عند نهاية المدة (%)", defaultValue: 58, min: 20, max: 85, step: "1" },
      { key: "lbLeaseApr", label: "Lease Equivalent APR (%)", labelAr: "نسبة الفائدة المكافئة للإيجار (%)", defaultValue: 5.5, min: 0, max: 20, step: "0.25" },
      { key: "lbLoanApr", label: "Auto Loan APR (%)", labelAr: "نسبة فائدة قرض الشراء (%)", defaultValue: 6.5, min: 0, max: 25, step: "0.25" },
      { key: "lbLoanTerm", label: "Auto Loan Term (months)", labelAr: "مدة قرض الشراء (أشهر)", defaultValue: 60, min: 12, max: 84, step: "6" },
    ],
    examples: [
      {
        slug: "sedan-35k-36mo",
        title: "35,000 Sedan — 36-mo Lease vs. 60-mo Loan",
        titleAr: "سيدان 35,000 — إيجار 36 شهراً مقابل شراء 60 شهراً",
        summary: "Typical comparison showing lower monthly lease payments but stronger long-term equity when buying.",
        summaryAr: "مقارنة شائعة توضح انخفاض القسط الشهري للإيجار مقابل الاحتفاظ بالملكية عند الشراء.",
        inputs: {
          lbPrice: 35000,
          lbDown: 3500,
          lbTaxPct: 7,
          lbLeaseTerm: 36,
          lbResidualPct: 58,
          lbLeaseApr: 5.5,
          lbLoanApr: 6.5,
          lbLoanTerm: 60,
        },
      },
      {
        slug: "suv-52k-high-residual",
        title: "52,000 SUV — High Residual (64%) Comparison",
        titleAr: "سيارة دفع رباعي 52,000 — قيمة متبقية مرتفعة (64%)",
        summary: "Demonstrates how a strong 64% residual value narrows the gap between leasing and financing.",
        summaryAr: "يوضح كيف يؤدي ارتفاع القيمة المتبقية إلى تقليص الفارق بين خياري الاستئجار والشراء.",
        inputs: {
          lbPrice: 52000,
          lbDown: 5000,
          lbTaxPct: 8,
          lbLeaseTerm: 36,
          lbResidualPct: 64,
          lbLeaseApr: 4.5,
          lbLoanApr: 6.9,
          lbLoanTerm: 60,
        },
      },
    ],
    compute: (v, locale, _fx, preferredCurrency) => {
      const price = Math.max(1000, num(v.lbPrice, 35000));
      const down = Math.min(price * 0.9, Math.max(0, num(v.lbDown, 3500)));
      const taxRate = Math.max(0, num(v.lbTaxPct, 7)) / 100;
      const leaseMonths = Math.min(60, Math.max(12, Math.round(num(v.lbLeaseTerm, 36))));
      const residualPct = Math.min(85, Math.max(20, num(v.lbResidualPct, 58))) / 100;
      const leaseApr = Math.max(0, num(v.lbLeaseApr, 5.5));
      const loanApr = Math.max(0, num(v.lbLoanApr, 6.5));
      const loanMonths = Math.min(84, Math.max(leaseMonths, Math.round(num(v.lbLoanTerm, 60))));

      // Lease math (tax on monthly payments)
      const capCost = Math.max(0, price - down);
      const residualVal = price * residualPct;
      const depFeeMonthly = (capCost - residualVal) / leaseMonths;
      const moneyFactor = leaseApr / 2400;
      const financeFeeMonthly = (capCost + residualVal) * moneyFactor;
      const leaseMonthlyPreTax = Math.max(0, depFeeMonthly + financeFeeMonthly);
      const leaseMonthly = leaseMonthlyPreTax * (1 + taxRate);
      const totalLeaseCost = down * (1 + taxRate) + leaseMonthly * leaseMonths;

      // Buy math (tax on full vehicle price added to principal)
      const loanPrincipal = Math.max(0, price * (1 + taxRate) - down);
      const r = loanApr / 100 / 12;
      const buyMonthly =
        r === 0
          ? loanPrincipal / loanMonths
          : (loanPrincipal * (r * Math.pow(1 + r, loanMonths))) / (Math.pow(1 + r, loanMonths) - 1);

      let balAfterTerm = loanPrincipal;
      for (let m = 0; m < leaseMonths; m++) {
        const interest = balAfterTerm * r;
        balAfterTerm = Math.max(0, balAfterTerm + interest - buyMonthly);
      }

      const buyOutlayInTerm = down + buyMonthly * leaseMonths;
      const equityAtEnd = Math.max(0, residualVal - balAfterTerm);
      const netBuyCost = buyOutlayInTerm - equityAtEnd;

      const diff = totalLeaseCost - netBuyCost;
      const buyWins = netBuyCost <= totalLeaseCost;

      const money = (x: number) => formatLocalizedCurrency(x, locale, preferredCurrency);

      return {
        metrics: [
          {
            label: pick(locale, "الخيار الأوفر (صافي التكلفة)", "Better Value (Net Cost)"),
            value: buyWins
              ? `${pick(locale, "الشراء يوفر", "Buy saves")} ${money(Math.abs(diff))}`
              : `${pick(locale, "الإيجار يوفر", "Lease saves")} ${money(Math.abs(diff))}`,
            highlight: true,
          },
          {
            label: pick(locale, "القسط الشهري (إيجار / شراء)", "Monthly Payment (Lease / Buy)"),
            value: `${money(leaseMonthly)} / ${money(buyMonthly)}`,
          },
          {
            label: pick(locale, "إجمالي تكلفة الإيجار", "Total Lease Net Cost"),
            value: money(totalLeaseCost),
          },
          {
            label: pick(locale, "صافي تكلفة الشراء بعد الملكية", "Net Buy Cost (After Equity)"),
            value: money(netBuyCost),
          },
          {
            label: pick(locale, "صافي الملكية المتبقية (شراء)", "Remaining Vehicle Equity (Buy)"),
            value: money(equityAtEnd),
          },
          {
            label: pick(locale, "القيمة المتبقية للسيارة", "Estimated Resale / Residual Value"),
            value: money(residualVal),
          },
        ],
        breakdown: [
          { label: "Lease Net Cost", value: Number(totalLeaseCost.toFixed(2)), color: "#f59e0b" },
          { label: "Buy Net Cost", value: Number(Math.max(0, netBuyCost).toFixed(2)), color: "#0ea5e9" },
        ],
        schedule: {
          headers: ["Comparison Item", "Lease Option", "Buy Option", "Difference"],
          rows: [
            [pick(locale, "القسط الشهري", "Monthly Payment"), money(leaseMonthly), money(buyMonthly), money(buyMonthly - leaseMonthly)],
            [pick(locale, "إجمالي المدفوع خلال المدة", "Total Cash Outlay"), money(totalLeaseCost), money(buyOutlayInTerm), money(buyOutlayInTerm - totalLeaseCost)],
            [pick(locale, "الرصيد المتبقي من القرض", "Remaining Loan Balance"), money(0), money(balAfterTerm), money(balAfterTerm)],
            [pick(locale, "قيمة الملكية المتبقية", "Vehicle Equity at Term End"), money(0), money(equityAtEnd), money(equityAtEnd)],
            [pick(locale, "التكلفة الصافية الفعلية", "True Net Effective Cost"), money(totalLeaseCost), money(netBuyCost), money(netBuyCost - totalLeaseCost)],
          ],
        },
      };
    },
  },
];
