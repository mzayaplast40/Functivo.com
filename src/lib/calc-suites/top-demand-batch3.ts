import { formatLocalizedCurrency } from "@/i18n/translations";
import { fmt, num, pick, type CalculatorDefinition } from "./types";

/* -------------------------------------------------------------------------- */
/*  Helpers: Height Formatting & Approximate Growth Percentage by Age         */
/* -------------------------------------------------------------------------- */

function cmToFeetInches(cm: number): string {
  const totalIn = cm / 2.54;
  let feet = Math.floor(totalIn / 12);
  let inches = Math.round(totalIn % 12);
  if (inches === 12) {
    feet += 1;
    inches = 0;
  }
  return `${feet}′ ${inches}″`;
}

// Approximate fraction of adult height attained at ages 2..17 (WHO/CDC smoothed means)
const BOY_HEIGHT_FRAC: Record<number, number> = {
  2: 0.495, 3: 0.538, 4: 0.577, 5: 0.614, 6: 0.65, 7: 0.685, 8: 0.72, 9: 0.752,
  10: 0.782, 11: 0.813, 12: 0.842, 13: 0.875, 14: 0.916, 15: 0.955, 16: 0.978, 17: 0.992,
};

const GIRL_HEIGHT_FRAC: Record<number, number> = {
  2: 0.525, 3: 0.575, 4: 0.618, 5: 0.661, 6: 0.703, 7: 0.742, 8: 0.78, 9: 0.816,
  10: 0.85, 11: 0.888, 12: 0.928, 13: 0.96, 14: 0.978, 15: 0.988, 16: 0.995, 17: 0.999,
};

/* -------------------------------------------------------------------------- */
/*  Data: Landscaping / Bulk Material Densities                               */
/* -------------------------------------------------------------------------- */

interface LandscapeMat {
  id: string;
  density: number; // kg per m³
  labelEn: string;
  labelAr: string;
}

const LANDSCAPE_MATERIALS: LandscapeMat[] = [
  { id: "topsoil", density: 1250, labelEn: "Topsoil / Garden Soil", labelAr: "تربة زراعية سطحية" },
  { id: "mulch", density: 400, labelEn: "Wood / Bark Mulch", labelAr: "نشارة خشب ولحاء" },
  { id: "compost", density: 650, labelEn: "Organic Compost", labelAr: "سماد عضوي (كمبوست)" },
  { id: "gravel", density: 1520, labelEn: "Pea Gravel", labelAr: "حصى / بحص زراعي" },
  { id: "sand", density: 1600, labelEn: "Washed Sand", labelAr: "رمل مغسول" },
  { id: "crushed-stone", density: 1680, labelEn: "Crushed Stone / Aggregate", labelAr: "بحص مكسر / ركام" },
];

function formatChanceOneIn(p: number): string {
  if (p <= 0) return "∞";
  if (p >= 1) return "1 in 1";
  const denom = 1 / p;
  return `1 in ${denom >= 100 ? Math.round(denom).toLocaleString("en-US") : denom.toFixed(1)}`;
}

function formatOddsRatio(p: number): string {
  if (p <= 0) return "0 : 1";
  if (p >= 1) return "1 : 0";
  const against = (1 - p) / p;
  if (against >= 1) return `1 : ${against.toFixed(2)}`;
  return `${(p / (1 - p)).toFixed(2)} : 1`;
}

export const TOP_DEMAND_BATCH3_CALCULATORS: CalculatorDefinition[] = [
  /* ------------------------------------------------------------------------ */
  /* 1. Child Adult Height Predictor — Mid-Parental Method (health)           */
  /* ------------------------------------------------------------------------ */
  {
    slug: "child-height-predictor",
    category: "health",
    name: "Child Adult Height Predictor (Mid-Parental)",
    nameAr: "حاسبة الطول المتوقع للطفل عند البلوغ",
    description:
      "Predict a child's likely adult height and genetic target range (±8.5 cm) using the clinical Tanner mid-parental height formula, alongside an optional age-based growth-curve cross-check.",
    descriptionAr:
      "توقع الطول المحتمل للطفل عند البلوغ والمدى الوراثي الطبيعي (±8.5 سم) وفق معادلة تانر الطبية المعتمدة على طول الأبوين، مع تحقق إضافي حسب العمر والطول الحالي.",
    formula: "Boys: (Father + Mother + 13) ÷ 2;  Girls: (Father + Mother − 13) ÷ 2",
    fields: [
      {
        key: "chGender",
        label: "Child's Biological Sex",
        labelAr: "جنس الطفل",
        type: "select",
        defaultValue: "boy",
        options: [
          { value: "boy", label: "Boy (Male)", labelAr: "ولد (ذكر)" },
          { value: "girl", label: "Girl (Female)", labelAr: "بنت (أنثى)" },
        ],
      },
      { key: "chFatherCm", label: "Father's Height (cm)", labelAr: "طول الأب (سم)", defaultValue: 180, min: 120, max: 230, step: "0.5" },
      { key: "chMotherCm", label: "Mother's Height (cm)", labelAr: "طول الأم (سم)", defaultValue: 165, min: 120, max: 220, step: "0.5" },
      { key: "chAge", label: "Child's Current Age (years)", labelAr: "عمر الطفل الحالي (سنوات)", defaultValue: 8, min: 2, max: 17, step: "1" },
      { key: "chCurrentCm", label: "Child's Current Height (cm)", labelAr: "طول الطفل الحالي (سم)", defaultValue: 128, min: 60, max: 205, step: "0.5" },
    ],
    examples: [
      {
        slug: "boy-8y-180-165",
        title: "8-Year-Old Boy (Father 180 cm, Mother 165 cm)",
        titleAr: "ولد عمره 8 سنوات (الأب 180 سم، الأم 165 سم)",
        summary: "Estimates mid-parental adult height of 179.0 cm (5′ 10″) with a 170.5–187.5 cm genetic window.",
        summaryAr: "يقدّر متوسط الطول المستقبلي عند البلوغ بـ 179.0 سم مع مدى وراثي بين 170.5 و187.5 سم.",
        inputs: { chGender: "boy", chFatherCm: 180, chMotherCm: 165, chAge: 8, chCurrentCm: 128 },
      },
      {
        slug: "girl-6y-176-162",
        title: "6-Year-Old Girl (Father 176 cm, Mother 162 cm)",
        titleAr: "بنت عمرها 6 سنوات (الأب 176 سم، الأم 162 سم)",
        summary: "Shows a predicted adult height around 162.5 cm (5′ 4″) alongside her growth-curve cross-check.",
        summaryAr: "يعرض طول البلوغ المتوقع حوالي 162.5 سم مع مقارنة منحنى النمو الحالي للطفلة.",
        inputs: { chGender: "girl", chFatherCm: 176, chMotherCm: 162, chAge: 6, chCurrentCm: 115 },
      },
    ],
    compute: (v, locale) => {
      const isBoy = String(v.chGender || "boy") !== "girl";
      const fatherCm = Math.min(230, Math.max(120, num(v.chFatherCm, 180)));
      const motherCm = Math.min(220, Math.max(120, num(v.chMotherCm, 165)));
      const age = Math.min(17, Math.max(2, Math.round(num(v.chAge, 8))));
      const currentCm = Math.min(205, Math.max(60, num(v.chCurrentCm, 128)));

      const midParentalCm = (fatherCm + motherCm + (isBoy ? 13 : -13)) / 2;
      const lowerCm = midParentalCm - 8.5;
      const upperCm = midParentalCm + 8.5;

      const frac = isBoy ? BOY_HEIGHT_FRAC[age] || 0.72 : GIRL_HEIGHT_FRAC[age] || 0.78;
      const curveAdultCm = currentCm / frac;
      const blendedCm = (midParentalCm + curveAdultCm) / 2;
      const remainingCm = Math.max(0, midParentalCm - currentCm);

      const rows: string[][] = [
        [pick(locale, "الحد الأدنى الوراثي (−8.5 سم)", "Lower Genetic Bound (−8.5 cm)"), `${fmt(lowerCm, locale, 1)} cm`, cmToFeetInches(lowerCm)],
        [pick(locale, "متوسط منخفض (−4.0 سم)", "Mid-Low Estimate (−4.0 cm)"), `${fmt(midParentalCm - 4, locale, 1)} cm`, cmToFeetInches(midParentalCm - 4)],
        [pick(locale, "الطول المتوقع (معادلة الأبوين)", "Predicted Mid-Parental Height"), `${fmt(midParentalCm, locale, 1)} cm`, cmToFeetInches(midParentalCm)],
        [pick(locale, "تقدير منحنى النمو الحالي", "Growth-Curve Estimate (Age)"), `${fmt(curveAdultCm, locale, 1)} cm`, cmToFeetInches(curveAdultCm)],
        [pick(locale, "متوسط مرتفع (+4.0 سم)", "Mid-High Estimate (+4.0 cm)"), `${fmt(midParentalCm + 4, locale, 1)} cm`, cmToFeetInches(midParentalCm + 4)],
        [pick(locale, "الحد الأعلى الوراثي (+8.5 سم)", "Upper Genetic Bound (+8.5 cm)"), `${fmt(upperCm, locale, 1)} cm`, cmToFeetInches(upperCm)],
      ];

      return {
        metrics: [
          {
            label: pick(locale, "الطول المتوقع عند البلوغ", "Predicted Adult Height"),
            value: `${fmt(midParentalCm, locale, 1)} cm (${cmToFeetInches(midParentalCm)})`,
            highlight: true,
          },
          {
            label: pick(locale, "المدى الوراثي الطبيعي (±8.5 سم)", "Genetic Target Range (±8.5 cm)"),
            value: `${fmt(lowerCm, locale, 1)} – ${fmt(upperCm, locale, 1)} cm`,
          },
          {
            label: pick(locale, "التقدير المدمج (الأبوان + النمو)", "Blended Projection"),
            value: `${fmt(blendedCm, locale, 1)} cm (${cmToFeetInches(blendedCm)})`,
          },
          {
            label: pick(locale, "تقدير منحنى النمو الحالي", "Growth-Curve Cross-Check"),
            value: `${fmt(curveAdultCm, locale, 1)} cm`,
          },
          {
            label: pick(locale, "الطول المتبقي للنمو تقريباً", "Est. Remaining Growth"),
            value: `${fmt(remainingCm, locale, 1)} cm`,
          },
          {
            label: pick(locale, "النسبة المئوية المحققة من الطول", "Est. % of Adult Height Reached"),
            value: `${fmt(frac * 100, locale, 1)}%`,
          },
        ],
        breakdown: [
          { label: "Current Height (cm)", value: Number(currentCm.toFixed(1)), color: "#0ea5e9" },
          { label: "Est. Remaining Growth (cm)", value: Number(remainingCm.toFixed(1)), color: "#ec4899" },
        ],
        schedule: {
          headers: ["Projection Milestone", "Height (cm)", "Height (ft / in)"],
          rows,
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 2. Savings Goal & Required Monthly Deposit Calculator (finance)          */
  /* ------------------------------------------------------------------------ */
  {
    slug: "savings-goal-calculator",
    category: "finance",
    name: "Savings Goal & Required Monthly Deposit",
    nameAr: "حاسبة هدف الادخار والقسط الشهري المطلوب",
    description:
      "Reverse-calculate the exact monthly, weekly, and daily deposit required to hit any financial goal within your target timeframe, factoring in current savings and compound interest.",
    descriptionAr:
      "احسب بدقة المبلغ الشهري والأسبوعي واليومي المطلوب ادخاره للوصول إلى أي هدف مالي خلال مدة محددة، مع احتساب الرصيد الحالي وتأثير الفائدة المركبة.",
    formula: "PMT = (Goal − P(1+r)ⁿ) × r ÷ ((1+r)ⁿ − 1)",
    fields: [
      { key: "sgTarget", label: "Target Savings Goal", labelAr: "الهدف المالي المطلوب", defaultValue: 50000, min: 100, step: "500" },
      { key: "sgInitial", label: "Current Starting Savings", labelAr: "الرصيد الحالي المدخر", defaultValue: 5000, min: 0, step: "250" },
      { key: "sgYears", label: "Time Horizon (Years)", labelAr: "المدة المستهدفة (سنوات)", defaultValue: 5, min: 0.5, max: 50, step: "0.5" },
      { key: "sgApy", label: "Expected Annual Yield / APY (%)", labelAr: "العائد السنوي المتوقع (%)", defaultValue: 5.5, min: 0, max: 30, step: "0.25" },
      {
        key: "sgCompound",
        label: "Compounding Convention",
        labelAr: "دورية احتساب الفائدة",
        type: "select",
        defaultValue: "monthly",
        options: [
          { value: "monthly", label: "Monthly Compounding", labelAr: "تراكم شهري" },
          { value: "annual", label: "Effective Annual APY", labelAr: "عائد سنوي فعلي (APY)" },
        ],
      },
    ],
    examples: [
      {
        slug: "house-down-payment-50k",
        title: "50,000 Home Down Payment in 5 Years",
        titleAr: "دفعة منزل بقيمة 50,000 خلال 5 سنوات",
        summary: "Starting with 5,000 at 5.5% annual yield shows the exact monthly deposit and interest boost.",
        summaryAr: "البدء بـ 5,000 وعائد سنوي 5.5% لتحديد القسط الشهري الدقيق ودور الأرباح التراكمية.",
        inputs: { sgTarget: 50000, sgInitial: 5000, sgYears: 5, sgApy: 5.5, sgCompound: "monthly" },
      },
      {
        slug: "emergency-fund-15k-2y",
        title: "15,000 Emergency Fund in 2 Years",
        titleAr: "صندوق طوارئ 15,000 خلال سنتين",
        summary: "Short-term high-liquidity savings target illustrating disciplined weekly and monthly deposits.",
        summaryAr: "هدف ادخار قصير الأجل يوضح المبلغ الأسبوعي والشهري اللازم للوصول إليه بأمان.",
        inputs: { sgTarget: 15000, sgInitial: 2000, sgYears: 2, sgApy: 4.5, sgCompound: "annual" },
      },
    ],
    compute: (v, locale, _fx, preferredCurrency) => {
      const target = Math.max(100, num(v.sgTarget, 50000));
      const initial = Math.max(0, num(v.sgInitial, 5000));
      const years = Math.min(50, Math.max(0.25, num(v.sgYears, 5)));
      const apy = Math.max(0, num(v.sgApy, 5.5)) / 100;
      const isAnnual = String(v.sgCompound || "monthly") === "annual";

      const months = Math.max(1, Math.round(years * 12));
      const r = isAnnual ? Math.pow(1 + apy, 1 / 12) - 1 : apy / 12;

      const fvInitial = initial * Math.pow(1 + r, months);
      const gap = target - fvInitial;

      let reqMonthly = 0;
      if (gap > 0) {
        reqMonthly = r === 0 ? gap / months : (gap * r) / (Math.pow(1 + r, months) - 1);
      }

      let balance = initial;
      let totalDeposited = initial;
      let totalInterest = 0;
      const rows: string[][] = [];

      let yrDeposit = 0;
      for (let m = 1; m <= months; m++) {
        const interest = balance * r;
        balance += interest + reqMonthly;
        totalDeposited += reqMonthly;
        totalInterest += interest;
        yrDeposit += reqMonthly;

        if (m % 12 === 0 || m === months) {
          const yrLabel = m % 12 === 0 ? `${pick(locale, "السنة", "Year")} ${m / 12}` : `${pick(locale, "الشهر", "Month")} ${m}`;
          const pct = Math.min(100, (balance / target) * 100);
          rows.push([
            yrLabel,
            formatLocalizedCurrency(yrDeposit, locale, preferredCurrency),
            formatLocalizedCurrency(totalInterest, locale, preferredCurrency),
            formatLocalizedCurrency(balance, locale, preferredCurrency),
            `${fmt(pct, locale, 1)}%`,
          ]);
          yrDeposit = 0;
        }
      }

      const money = (x: number) => formatLocalizedCurrency(x, locale, preferredCurrency);
      const weeklyEq = (reqMonthly * 12) / 52;
      const dailyEq = reqMonthly / 30.4375;
      const depositsOnly = Math.max(0, totalDeposited - initial);

      return {
        metrics: [
          {
            label: pick(locale, "الادخار الشهري المطلوب", "Required Monthly Deposit"),
            value: money(reqMonthly),
            highlight: true,
          },
          {
            label: pick(locale, "ما يعادله أسبوعياً / يومياً", "Weekly / Daily Equivalent"),
            value: `${money(weeklyEq)} / ${money(dailyEq)}`,
          },
          {
            label: pick(locale, "إجمالي الأرباح التراكمية", "Total Interest Earned"),
            value: money(totalInterest),
          },
          {
            label: pick(locale, "إجمالي مساهماتك النقدية", "Total Cash Contributed"),
            value: money(totalDeposited),
          },
          {
            label: pick(locale, "الرصيد النهائي المتوقع", "Projected Ending Balance"),
            value: money(balance),
          },
          {
            label: pick(locale, "حصة الفائدة من الهدف", "Interest Share of Final"),
            value: `${balance > 0 ? fmt((totalInterest / balance) * 100, locale, 1) : "0"}%`,
          },
        ],
        breakdown: [
          { label: "Starting Balance", value: Number(initial.toFixed(2)), color: "#0ea5e9" },
          { label: "Monthly Deposits", value: Number(depositsOnly.toFixed(2)), color: "#6366f1" },
          { label: "Interest Earned", value: Number(totalInterest.toFixed(2)), color: "#10b981" },
        ],
        schedule: {
          headers: ["Period", "Deposits Added", "Cumulative Interest", "Ending Balance", "Progress"],
          rows,
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 3. Probability, Odds & Independent Events Calculator (scientific)        */
  /* ------------------------------------------------------------------------ */
  {
    slug: "probability-odds-calculator",
    category: "scientific",
    name: "Probability, Odds & Independent Events",
    nameAr: "حاسبة الاحتمالات والأرجحية والأحداث المستقلة",
    description:
      "Calculate single-event probability, odds ratios, complements, joint and union probabilities for two independent events (A & B), and multi-trial success likelihoods.",
    descriptionAr:
      "احسب احتمال الحدث المفرد ونسبة الأرجحية (Odds) والمكمل، واحتمالات التقاطع والاتحاد لحدثين مستقلين (A و B)، واحتمال النجاح مرة واحدة على الأقل خلال عدة محاولات.",
    formula: "P(A∩B) = P(A)×P(B);  P(A∪B) = P(A)+P(B)−P(A∩B);  P(≥1 in N) = 1−(1−P(A))ⁿ",
    fields: [
      { key: "prProbA", label: "Probability of Event A (%)", labelAr: "احتمال وقوع الحدث A (%)", defaultValue: 40, min: 0, max: 100, step: "0.5" },
      { key: "prProbB", label: "Probability of Event B (%)", labelAr: "احتمال وقوع الحدث B (%)", defaultValue: 25, min: 0, max: 100, step: "0.5" },
      { key: "prTrials", label: "Independent Trials N (for Event A)", labelAr: "عدد المحاولات المستقلة N (للحدث A)", defaultValue: 5, min: 1, max: 100, step: "1" },
    ],
    examples: [
      {
        slug: "two-events-40-25-5trials",
        title: "Events A (40%) & B (25%) — 5 Trials",
        titleAr: "الحدث A (40%) والحدث B (25%) — 5 محاولات",
        summary: "Illustrates joint (10%), union (55%), and repeated-trial success (92.2%) probabilities.",
        summaryAr: "يوضح احتمال وقوع الحدثين معاً (10%)، أو أحدهما (55%)، أو نجاح A مرة واحدة على الأقل في 5 محاولات (92.2%).",
        inputs: { prProbA: 40, prProbB: 25, prTrials: 5 },
      },
      {
        slug: "fair-die-10-rolls",
        title: "Rolling a Six (16.67%) in 10 Rolls",
        titleAr: "ظهور الرقم 6 في النرد (16.67%) خلال 10 رميات",
        summary: "Classic probability case showing ~83.8% chance of rolling at least one six in 10 attempts.",
        summaryAr: "مثال كلاسيكي يُظهر أن احتمال ظهور الرقم 6 مرة واحدة على الأقل خلال 10 رميات يصل إلى ~83.8%.",
        inputs: { prProbA: 16.67, prProbB: 50, prTrials: 10 },
      },
    ],
    compute: (v, locale) => {
      const pA = Math.min(1, Math.max(0, num(v.prProbA, 40) / 100));
      const pB = Math.min(1, Math.max(0, num(v.prProbB, 25) / 100));
      const trials = Math.min(100, Math.max(1, Math.round(num(v.prTrials, 5))));

      const pNotA = 1 - pA;
      const pNotB = 1 - pB;
      const pBoth = pA * pB;
      const pEither = pA + pB - pBoth;
      const pAOnly = pA * pNotB;
      const pBOnly = pNotA * pB;
      const pExactlyOne = pAOnly + pBOnly;
      const pNeither = pNotA * pNotB;
      const pAtLeastOneN = 1 - Math.pow(pNotA, trials);
      const pAllN = Math.pow(pA, trials);
      const expectedA = pA * trials;

      const pct = (x: number) => `${fmt(x * 100, locale, 2)}%`;

      const rows: string[][] = [
        [pick(locale, "وقوع A و B معاً P(A ∩ B)", "Both A and B Occur P(A ∩ B)"), pct(pBoth), pBoth.toFixed(4), formatChanceOneIn(pBoth)],
        [pick(locale, "وقوع A أو B أو كليهما P(A ∪ B)", "Either A or B Occurs P(A ∪ B)"), pct(pEither), pEither.toFixed(4), formatChanceOneIn(pEither)],
        [pick(locale, "وقوع حدث واحد فقط (XOR)", "Exactly One Occurs (XOR)"), pct(pExactlyOne), pExactlyOne.toFixed(4), formatChanceOneIn(pExactlyOne)],
        [pick(locale, "عدم وقوع أي منهما P(A′ ∩ B′)", "Neither A nor B Occurs"), pct(pNeither), pNeither.toFixed(4), formatChanceOneIn(pNeither)],
        [pick(locale, "عدم وقوع A مطلقاً P(A′)", "Event A Does NOT Occur"), pct(pNotA), pNotA.toFixed(4), formatChanceOneIn(pNotA)],
        [`${pick(locale, "نجاح A مرة واحدة على الأقل في", "At Least 1 A in")} ${trials}`, pct(pAtLeastOneN), pAtLeastOneN.toFixed(4), formatChanceOneIn(pAtLeastOneN)],
        [`${pick(locale, "نجاح A في جميع المحاولات", "All N Trials Succeed (A)")} (${trials})`, pct(pAllN), pAllN.toFixed(4), formatChanceOneIn(pAllN)],
      ];

      return {
        metrics: [
          {
            label: pick(locale, "وقوع A أو B — P(A ∪ B)", "Union P(A ∪ B)"),
            value: pct(pEither),
            highlight: true,
          },
          {
            label: pick(locale, "وقوع A و B معاً — P(A ∩ B)", "Joint P(A ∩ B)"),
            value: pct(pBoth),
          },
          {
            label: `${pick(locale, "نجاح A مرة على الأقل من", "At Least 1 Success in")} ${trials}`,
            value: pct(pAtLeastOneN),
          },
          {
            label: pick(locale, "عدم وقوع أي حدث", "Neither Event Occurs"),
            value: pct(pNeither),
          },
          {
            label: pick(locale, "أرجحية الحدث A (مع : ضد)", "Odds for Event A (For : Against)"),
            value: formatOddsRatio(pA),
          },
          {
            label: pick(locale, "متوسط النجاحات المتوقعة لـ A", "Expected Successes (N × P(A))"),
            value: `${fmt(expectedA, locale, 2)} / ${trials}`,
          },
        ],
        breakdown: [
          { label: "Both A & B (%)", value: Number((pBoth * 100).toFixed(2)), color: "#6366f1" },
          { label: "A Only (%)", value: Number((pAOnly * 100).toFixed(2)), color: "#0ea5e9" },
          { label: "B Only (%)", value: Number((pBOnly * 100).toFixed(2)), color: "#10b981" },
          { label: "Neither (%)", value: Number((pNeither * 100).toFixed(2)), color: "#64748b" },
        ],
        schedule: {
          headers: ["Outcome", "Probability", "Decimal", "1-in-X Odds"],
          rows,
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 4. Mulch, Topsoil & Gravel Volume Calculator (construction)              */
  /* ------------------------------------------------------------------------ */
  {
    slug: "mulch-soil-landscape",
    category: "construction",
    name: "Mulch, Topsoil & Gravel Volume Calculator",
    nameAr: "حاسبة حجم وكمية التربة والبحص ونشارة الخشب",
    description:
      "Estimate bulk landscaping volumes in cubic meters, cubic feet, and cubic yards, plus total tonnage, bag counts, and estimated material cost for topsoil, mulch, compost, gravel, sand, and crushed stone.",
    descriptionAr:
      "احسب حجم التربة الزراعية والبحص والرمل ونشارة الخشب بالمتر والقدم والياردة المكعبة، مع الوزن الإجمالي بالطن وعدد الأكياس والتكلفة التقديرية ومقارنة 6 مواد مختلفة.",
    formula: "Volume (m³) = Length × Width × (Depth cm ÷ 100) × (1 + Waste%)",
    fields: [
      {
        key: "mlMaterial",
        label: "Landscaping Material",
        labelAr: "نوع المادة",
        type: "select",
        defaultValue: "topsoil",
        options: LANDSCAPE_MATERIALS.map((m) => ({
          value: m.id,
          label: `${m.labelEn} (${m.density} kg/m³)`,
          labelAr: `${m.labelAr} (${m.density} كجم/م³)`,
        })),
      },
      { key: "mlLength", label: "Area Length (m)", labelAr: "طول المساحة (متر)", defaultValue: 10, min: 0.5, step: "0.5" },
      { key: "mlWidth", label: "Area Width (m)", labelAr: "عرض المساحة (متر)", defaultValue: 4, min: 0.5, step: "0.5" },
      { key: "mlDepthCm", label: "Layer Depth (cm)", labelAr: "سماكة الطبقة (سم)", defaultValue: 10, min: 1, max: 100, step: "1" },
      { key: "mlWastePct", label: "Compaction / Waste Buffer (%)", labelAr: "نسبة الدمك والهالك (%)", defaultValue: 10, min: 0, max: 40, step: "1" },
      {
        key: "mlBagLiters",
        label: "Bag Size (Liters)",
        labelAr: "حجم الكيس الواحد (لتر)",
        type: "select",
        defaultValue: "40",
        options: [
          { value: "20", label: "20 L Bag", labelAr: "كيس 20 لتر" },
          { value: "40", label: "40 L Bag", labelAr: "كيس 40 لتر" },
          { value: "50", label: "50 L Bag", labelAr: "كيس 50 لتر" },
        ],
      },
      { key: "mlPricePerM3", label: "Bulk Price per m³", labelAr: "السعر التقديري للمتر المكعب", defaultValue: 45, min: 0, step: "1" },
    ],
    examples: [
      {
        slug: "garden-topsoil-10x4",
        title: "10m × 4m Garden Topsoil Bed (10 cm deep)",
        titleAr: "حوض حديقة تربة زراعية 10×4 م (سماكة 10 سم)",
        summary: "Calculates 4.4 m³ order volume, 5.5 tons of topsoil, and 110 standard 40L bags.",
        summaryAr: "يحسب 4.4 متر مكعب شاملة الهالك ووزن 5.5 طن تقريباً أو 110 أكياس سعة 40 لتر.",
        inputs: { mlMaterial: "topsoil", mlLength: 10, mlWidth: 4, mlDepthCm: 10, mlWastePct: 10, mlBagLiters: "40", mlPricePerM3: 45 },
      },
      {
        slug: "driveway-gravel-8x35",
        title: "8m × 3.5m Driveway Gravel Layer (12 cm)",
        titleAr: "طبقة بحص لممر سيارات 8×3.5 م (سماكة 12 سم)",
        summary: "Shows heavier gravel tonnage vs. topsoil or mulch over an identical footprint.",
        summaryAr: "يوضح فارق الوزن الكبير للبحص مقارنة بالتربة أو النشارة على نفس المساحة.",
        inputs: { mlMaterial: "gravel", mlLength: 8, mlWidth: 3.5, mlDepthCm: 12, mlWastePct: 12, mlBagLiters: "20", mlPricePerM3: 38 },
      },
    ],
    compute: (v, locale, _fx, preferredCurrency) => {
      const matId = String(v.mlMaterial || "topsoil");
      const mat = LANDSCAPE_MATERIALS.find((m) => m.id === matId) || LANDSCAPE_MATERIALS[0];
      const length = Math.max(0.1, num(v.mlLength, 10));
      const width = Math.max(0.1, num(v.mlWidth, 4));
      const depthCm = Math.max(0.5, num(v.mlDepthCm, 10));
      const wastePct = Math.max(0, num(v.mlWastePct, 10));
      const bagLiters = Math.max(5, num(v.mlBagLiters, 40));
      const pricePerM3 = Math.max(0, num(v.mlPricePerM3, 45));

      const areaM2 = length * width;
      const netM3 = areaM2 * (depthCm / 100);
      const orderM3 = netM3 * (1 + wastePct / 100);
      const wasteM3 = Math.max(0, orderM3 - netM3);
      const cubicFt = orderM3 * 35.3147;
      const cubicYd = orderM3 * 1.30795;
      const weightKg = orderM3 * mat.density;
      const weightTons = weightKg / 1000;
      const bagsCount = Math.ceil((orderM3 * 1000) / bagLiters);
      const estCost = orderM3 * pricePerM3;

      const rows = LANDSCAPE_MATERIALS.map((m) => {
        const tons = (orderM3 * m.density) / 1000;
        const bags = Math.ceil((orderM3 * 1000) / bagLiters);
        return [
          pick(locale, m.labelAr, m.labelEn),
          fmt(m.density, locale, 0),
          `${fmt(tons, locale, 2)} t`,
          fmt(bags, locale, 0),
        ];
      });

      return {
        metrics: [
          {
            label: pick(locale, "الحجم المطلوب (مع الهالك)", "Order Volume (with Buffer)"),
            value: `${fmt(orderM3, locale, 2)} m³ (${fmt(cubicYd, locale, 2)} yd³)`,
            highlight: true,
          },
          {
            label: pick(locale, "الوزن الإجمالي التقديري", "Estimated Total Weight"),
            value: `${fmt(weightTons, locale, 2)} t (${fmt(weightKg, locale, 0)} kg)`,
          },
          {
            label: `${pick(locale, "عدد الأكياس المطلوبة", "Bags Needed")} (${bagLiters}L)`,
            value: `${fmt(bagsCount, locale, 0)} ${pick(locale, "كيس", "bags")}`,
          },
          {
            label: pick(locale, "التكلفة الإجمالية التقديرية", "Estimated Material Cost"),
            value: formatLocalizedCurrency(estCost, locale, preferredCurrency),
          },
          {
            label: pick(locale, "المساحة المغطاة / القدم المكعب", "Coverage Area / Cubic Feet"),
            value: `${fmt(areaM2, locale, 1)} m² / ${fmt(cubicFt, locale, 1)} ft³`,
          },
          {
            label: pick(locale, "الحجم الصافي قبل الهالك", "Net Volume (Excl. Buffer)"),
            value: `${fmt(netM3, locale, 2)} m³`,
          },
        ],
        breakdown: [
          { label: "Net Base Volume (m³)", value: Number(netM3.toFixed(2)), color: "#16a34a" },
          { label: "Buffer / Compaction (m³)", value: Number(wasteM3.toFixed(2)), color: "#f59e0b" },
        ],
        schedule: {
          headers: ["Material Type", "Density (kg/m³)", "Weight (tons)", "Bags Count"],
          rows,
        },
      };
    },
  },
];
