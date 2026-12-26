import { cur, fmt, num, pick, type CalculatorDefinition } from "./types";

function getVo2Category(vo2: number, sex: string, age: number): { en: string; ar: string } {
  const ageOffset = Math.max(-4, Math.min(10, (age - 30) * 0.22));
  const base = sex === "female" ? vo2 + 6 : vo2;
  const adj = base + ageOffset;
  if (adj >= 56) return { en: "Superior / Athlete", ar: "ممتاز جدًا / رياضي" };
  if (adj >= 50) return { en: "Excellent", ar: "ممتاز" };
  if (adj >= 45) return { en: "Good", ar: "جيد" };
  if (adj >= 40) return { en: "Average", ar: "متوسط" };
  if (adj >= 35) return { en: "Below Average", ar: "أقل من المتوسط" };
  return { en: "Poor / Needs Conditioning", ar: "ضعيف / يحتاج لياقة" };
}

export const TOP_DEMAND_BATCH10_CALCULATORS: CalculatorDefinition[] = [
  /* ------------------------------------------------------------------------ */
  /* 1. Crypto Impermanent Loss (DeFi LP) Calculator (currency)               */
  /* ------------------------------------------------------------------------ */
  {
    slug: "crypto-impermanent-loss",
    category: "currency",
    name: "Crypto Impermanent Loss (DeFi LP) Calculator",
    nameAr: "حاسبة الخسارة غير الدائمة (Impermanent Loss)",
    description:
      "Measure exact Uniswap/AMM impermanent loss, HODL vs liquidity pool value, fee-adjusted net profit, and break-even trading APR across token price shifts.",
    descriptionAr:
      "احسب الخسارة غير الدائمة لمجمعات السيولة (DeFi LP)، وقارن قيمة الاحتفاظ (HODL) مقابل المجمع مع احتساب أرباح الرسوم والعائد السنوي المطلوب للتعادل.",
    formula: "IL = [2√k ÷ (1 + k)] − 1;   k = (1 + ΔA) ÷ (1 + ΔB)",
    fields: [
      { key: "ilDeposit", label: "Initial LP Deposit (50/50)", labelAr: "رأس المال المودع (50/50)", defaultValue: 10000, min: 10, max: 10000000, step: "100" },
      { key: "ilPriceChangePct", label: "Token A Price Change (%)", labelAr: "تغيّر سعر العملة A (%)", defaultValue: 100, min: -99, max: 1000, step: "5" },
      { key: "ilTokenBPct", label: "Token B Price Change (%)", labelAr: "تغيّر سعر العملة B (%)", defaultValue: 0, min: -99, max: 1000, step: "5" },
      { key: "ilFeesEarned", label: "Trading Fees Earned", labelAr: "رسوم التداول المكتسبة", defaultValue: 400, min: 0, max: 1000000, step: "10" },
      { key: "ilDaysInPool", label: "Days in Liquidity Pool", labelAr: "عدد الأيام داخل المجمع", defaultValue: 90, min: 1, max: 3650, step: "1" },
    ],
    examples: [
      {
        slug: "token-a-doubles-100pct",
        title: "Token A Doubles (+100%) vs Stablecoin",
        titleAr: "مضاعفة سعر العملة A (+100%) مقابل عملة مستقرة",
        summary: "Classic 2× move produces −5.72% impermanent loss ($14,142 LP vs $15,000 HODL; −$458 net after $400 fees).",
        summaryAr: "تضاعف السعر يولد خسارة غير دائمة −5.72% (14,142$ للمجمع مقابل 15,000$ للاحتفاظ).",
        inputs: { ilDeposit: 10000, ilPriceChangePct: 100, ilTokenBPct: 0, ilFeesEarned: 400, ilDaysInPool: 90 },
      },
      {
        slug: "eth-50pct-drop-fees",
        title: "50% Price Drop Covered by LP Fees",
        titleAr: "هبوط 50% مع تعويض برسوم التداول",
        summary: "A −50% drop causes −5.72% IL (−$214), which $350 in trading fees more than offsets (+$136 net vs HODL).",
        summaryAr: "هبوط 50% يسبب خسارة −5.72% لكن رسوم التداول البالغة 350$ تعوضها بصافي +136$.",
        inputs: { ilDeposit: 5000, ilPriceChangePct: -50, ilTokenBPct: 0, ilFeesEarned: 350, ilDaysInPool: 120 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const deposit = Math.max(10, num(v.ilDeposit, 10000));
      const pA = Math.max(-99, num(v.ilPriceChangePct, 100));
      const pB = Math.max(-99, num(v.ilTokenBPct, 0));
      const fees = Math.max(0, num(v.ilFeesEarned, 400));
      const days = Math.max(1, Math.round(num(v.ilDaysInPool, 90)));

      const fA = 1 + pA / 100;
      const fB = 1 + pB / 100;
      const k = fA / fB;
      const ilRatio = (2 * Math.sqrt(k)) / (1 + k) - 1; // <= 0
      const ilPct = ilRatio * 100;

      const hodlVal = (deposit / 2) * fA + (deposit / 2) * fB;
      const lpVal = hodlVal * (1 + ilRatio);
      const ilDollar = lpVal - hodlVal; // negative or 0
      const lpPlusFees = lpVal + fees;
      const netVsHodl = lpPlusFees - hodlVal;
      const feeApr = (fees / deposit) * (365 / days) * 100;
      const breakEvenFees = Math.max(0, -ilDollar);
      const breakEvenApr = (breakEvenFees / deposit) * (365 / days) * 100;

      const scenarioMoves = [-75, -50, -25, 0, 25, 50, 100, 200, 400];
      const rows = scenarioMoves.map((mv) => {
        const sk = (1 + mv / 100) / fB;
        const sIl = (2 * Math.sqrt(sk)) / (1 + sk) - 1;
        const sHodl = (deposit / 2) * (1 + mv / 100) + (deposit / 2) * fB;
        const sLp = sHodl * (1 + sIl);
        return [
          `${mv > 0 ? "+" : ""}${fmt(mv, locale, 0)}%`,
          `${fmt(sk, locale, 2)}×`,
          `${fmt(sIl * 100, locale, 2)}%`,
          cur(sLp, locale, pref),
          cur(sLp - sHodl, locale, pref),
        ];
      });

      return {
        metrics: [
          {
            label: pick(locale, "الخسارة غير الدائمة (IL%)", "Impermanent Loss (IL%)"),
            value: `${fmt(ilPct, locale, 2)}%`,
            highlight: true,
          },
          {
            label: pick(locale, "صافي المجمع + الرسوم مقابل HODL", "Net LP + Fees vs HODL"),
            value: `${netVsHodl >= 0 ? "+" : ""}${cur(netVsHodl, locale, pref)}`,
          },
          {
            label: pick(locale, "قيمة الاحتفاظ (HODL)", "HODL Value"),
            value: cur(hodlVal, locale, pref),
          },
          {
            label: pick(locale, "قيمة المجمع قبل الرسوم", "LP Value (excl. fees)"),
            value: cur(lpVal, locale, pref),
          },
          {
            label: pick(locale, "العائد السنوي للرسوم (APR)", "Realized Fee APR"),
            value: `${fmt(feeApr, locale, 1)}%`,
          },
          {
            label: pick(locale, "APR المطلوب لتغطية الخسارة", "Break-Even Fee APR"),
            value: `${fmt(breakEvenApr, locale, 1)}%`,
          },
        ],
        breakdown: [
          { label: "LP Value (before fees)", value: Number(lpVal.toFixed(0)), color: "#0ea5e9" },
          { label: "Trading Fees Earned", value: Number(fees.toFixed(0)), color: "#10b981" },
          { label: "Impermanent Loss Gap", value: Number(Math.abs(ilDollar).toFixed(0)), color: "#ef4444" },
        ],
        schedule: {
          title: pick(locale, "حساسية الخسارة غير الدائمة لتغيرات السعر", "Impermanent Loss Price-Move Matrix"),
          headers: ["Token A Move", "Price Ratio", "IL %", "LP Value", "LP vs HODL"],
          rows,
        },
        note: pick(
          locale,
          `قيمة الخسارة غير الدائمة هنا ${cur(ilDollar, locale, pref)}؛ لتعويضها بالكامل يجب تحقيق رسوم لا تقل عن ${cur(breakEvenFees, locale, pref)} خلال ${fmt(days, locale, 0)} يومًا.`,
          `Impermanent loss equals ${cur(ilDollar, locale, pref)}; pool needs at least ${cur(breakEvenFees, locale, pref)} in swap fees over ${fmt(days, locale, 0)} days to break even versus holding.`
        ),
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 2. VO2 Max & Aerobic Fitness Calculator (health)                         */
  /* ------------------------------------------------------------------------ */
  {
    slug: "vo2-max-calculator",
    category: "health",
    name: "VO2 Max & Aerobic Fitness Calculator",
    nameAr: "حاسبة VO2 Max واللياقة الهوائية",
    description:
      "Estimate maximal oxygen uptake (VO2 max) in mL/kg/min using either the Cooper 12-minute run test or the Uth–Sørensen heart rate ratio formula, with METs and fitness tier.",
    descriptionAr:
      "احسب الحد الأقصى لاستهلاك الأكسجين (VO2 Max) باستخدام اختبار كوبر للجري 12 دقيقة أو معادلة معدل ضربات القلب، مع تقييم مستوى اللياقة ومكافئ METs.",
    formula: "Cooper: (d − 504.9) ÷ 44.73  |  HR Ratio: 15.3 × (HRmax ÷ HRrest)",
    fields: [
      {
        key: "vo2Method",
        label: "Estimation Method",
        labelAr: "طريقة الحساب",
        type: "select",
        defaultValue: "cooper",
        options: [
          { value: "cooper", label: "Cooper 12-Min Run Test", labelAr: "اختبار كوبر (جري 12 دقيقة)" },
          { value: "rhr", label: "Heart Rate Ratio (Uth–Sørensen)", labelAr: "نسبة النبض (الأقصى / أثناء الراحة)" },
        ],
      },
      { key: "vo2Age", label: "Age (years)", labelAr: "العمر (سنوات)", defaultValue: 30, min: 15, max: 90, step: "1" },
      {
        key: "vo2Sex",
        label: "Biological Sex",
        labelAr: "الجنس",
        type: "select",
        defaultValue: "male",
        options: [
          { value: "male", label: "Male", labelAr: "ذكر" },
          { value: "female", label: "Female", labelAr: "أنثى" },
        ],
      },
      { key: "vo2CooperMeters", label: "12-Min Run Distance (m)", labelAr: "مسافة الجري في 12 دقيقة (م)", defaultValue: 2600, min: 800, max: 4500, step: "50" },
      { key: "vo2HrMax", label: "Max Heart Rate (bpm)", labelAr: "أقصى نبض للقلب (bpm)", defaultValue: 190, min: 120, max: 230, step: "1" },
      { key: "vo2HrRest", label: "Resting Heart Rate (bpm)", labelAr: "نبض القلب أثناء الراحة (bpm)", defaultValue: 60, min: 30, max: 120, step: "1" },
    ],
    examples: [
      {
        slug: "cooper-12min-2600m",
        title: "Cooper 12-Min Run — 2,600 m (Age 30)",
        titleAr: "اختبار كوبر — 2,600 متر (عمر 30)",
        summary: "Yields VO2 max of 46.8 mL/kg/min (13.4 METs), placing a 30-year-old male in the Good aerobic tier.",
        summaryAr: "يحقق VO2 Max بمقدار 46.8 مل/كجم/دقيقة (13.4 METs) بتصنيف لياقة جيد.",
        inputs: { vo2Method: "cooper", vo2Age: 30, vo2Sex: "male", vo2CooperMeters: 2600, vo2HrMax: 190, vo2HrRest: 60 },
      },
      {
        slug: "resting-hr-runner-48bpm",
        title: "Resting Heart Rate Method — 48 bpm",
        titleAr: "طريقة نبض الراحة — 48 نبضة/دقيقة",
        summary: "With HRmax 192 bpm and HRrest 48 bpm, estimated VO2 max reaches 61.2 mL/kg/min (Superior / Athlete).",
        summaryAr: "مع أقصى نبض 192 ونبض راحة 48 يصل VO2 Max إلى 61.2 مل/كجم/دقيقة (ممتاز جدًا).",
        inputs: { vo2Method: "rhr", vo2Age: 28, vo2Sex: "female", vo2CooperMeters: 2400, vo2HrMax: 192, vo2HrRest: 48 },
      },
    ],
    compute: (v, locale) => {
      const method = String(v.vo2Method || "cooper");
      const age = Math.min(90, Math.max(15, Math.round(num(v.vo2Age, 30))));
      const sex = String(v.vo2Sex || "male");
      const cooperM = Math.max(800, num(v.vo2CooperMeters, 2600));
      const hrMax = Math.max(120, num(v.vo2HrMax, 190));
      const hrRest = Math.max(30, num(v.vo2HrRest, 60));

      const rawVo2 = method === "rhr"
        ? 15.3 * (hrMax / hrRest)
        : (cooperM - 504.9) / 44.73;
      const vo2 = Math.max(10, Math.min(95, rawVo2));
      const mets = vo2 / 3.5;
      const tier = getVo2Category(vo2, sex, age);
      const hrMaxEst = 208 - 0.7 * age;
      const est5kMin = Math.max(12, Math.min(60, 29.5 - (vo2 - 30) * 0.42));
      const vo2ReservePct = Math.max(0, Math.min(100, ((vo2 - 20) / 55) * 100));

      const benchmarks = [
        { en: "Poor", ar: "ضعيف", d: "1,800 m", v: 29.0, mets: 8.3 },
        { en: "Below Average", ar: "أقل من المتوسط", d: "2,100 m", v: 35.7, mets: 10.2 },
        { en: "Average", ar: "متوسط", d: "2,400 m", v: 42.4, mets: 12.1 },
        { en: "Good", ar: "جيد", d: "2,600 m", v: 46.8, mets: 13.4 },
        { en: "Excellent", ar: "ممتاز", d: "2,800 m", v: 51.3, mets: 14.7 },
        { en: "Superior", ar: "ممتاز جدًا", d: "3,100 m", v: 58.0, mets: 16.6 },
      ];

      return {
        metrics: [
          {
            label: pick(locale, "قيمة VO2 Max التقديرية", "Estimated VO2 Max"),
            value: `${fmt(vo2, locale, 1)} mL/kg/min`,
            highlight: true,
          },
          {
            label: pick(locale, "تصنيف اللياقة الهوائية", "Fitness Rating"),
            value: pick(locale, tier.ar, tier.en),
          },
          {
            label: pick(locale, "مكافئ الأيض الأقصى (METs)", "Peak METs"),
            value: `${fmt(mets, locale, 1)} METs`,
          },
          {
            label: pick(locale, "توقع زمن 5 كم التقريبي", "Approx. 5K Potential"),
            value: `${fmt(est5kMin, locale, 1)} min`,
          },
          {
            label: pick(locale, "أقصى نبض متوقع (Tanaka)", "Tanaka HRmax Ref"),
            value: `${fmt(hrMaxEst, locale, 0)} bpm`,
          },
          {
            label: pick(locale, "الطريقة المستخدمة", "Method Used"),
            value: method === "rhr"
              ? pick(locale, "نسبة نبض القلب", "HR Ratio")
              : pick(locale, "اختبار كوبر", "Cooper 12-Min"),
          },
        ],
        gauge: {
          value: Number(vo2.toFixed(1)),
          min: 20,
          max: 65,
          unit: "mL/kg",
          statusLabel: pick(locale, tier.ar, tier.en),
          statusTone: vo2 < 32 ? "danger" : vo2 < 40 ? "warn" : vo2 < 46 ? "info" : "safe",
          zones: [
            { label: pick(locale, "ضعيف", "Poor"), end: 32, tone: "danger" },
            { label: pick(locale, "أقل", "Fair"), end: 40, tone: "warn" },
            { label: pick(locale, "متوسط", "Avg"), end: 46, tone: "info" },
            { label: pick(locale, "جيد/ممتاز", "Good+"), end: 65, tone: "safe" },
          ],
        },
        breakdown: [
          { label: "Current Aerobic Score", value: Number(vo2ReservePct.toFixed(0)), color: "#10b981" },
          { label: "Remaining Headroom", value: Number((100 - vo2ReservePct).toFixed(0)), color: "#cbd5e1" },
        ],
        schedule: {
          title: pick(locale, "جدول مرجعي لمستويات VO2 Max", "VO2 Max & Cooper Reference Benchmarks"),
          headers: ["Tier", "12-Min Run", "VO2 Max", "Peak METs"],
          rows: benchmarks.map((b) => [
            pick(locale, b.ar, b.en),
            b.d,
            `${fmt(b.v, locale, 1)}`,
            `${fmt(b.mets, locale, 1)}`,
          ]),
        },
        note: pick(
          locale,
          "هذا تقدير ميداني غير سريري. للحصول على أدق قياس يتم إجراء اختبار الجهد الأقصى بالغازات داخل مختبر رياضي.",
          "Field estimation only — clinical accuracy requires graded cardiopulmonary exercise testing (CPET) with gas analysis."
        ),
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 3. Sourdough & Baker's Percentage Calculator (practical)                 */
  /* ------------------------------------------------------------------------ */
  {
    slug: "sourdough-bakers-percentage",
    category: "practical",
    name: "Sourdough & Baker's Percentage Calculator",
    nameAr: "حاسبة نسب الخباز والساوردو (الخميرة الطبيعية)",
    description:
      "Calculate exact flour, added water, starter/levain, salt, total dough weight, and per-loaf scaling while accounting for starter hydration.",
    descriptionAr:
      "احسب أوزان الدقيق والماء المضاف والخميرة الطبيعية والملح بالجرام مع احتساب نسبة ترطيب الخميرة للوصول لنسبة الترطيب الدقيقة لكل رغيف.",
    formula: "Total Flour = Main Flour + Starter Flour;   Added Water = (Total Flour × H%) − Starter Water",
    fields: [
      { key: "sdFlourG", label: "Main Flour Weight (g)", labelAr: "وزن الدقيق الأساسي (جم)", defaultValue: 500, min: 50, max: 50000, step: "25" },
      { key: "sdHydrationPct", label: "Target Hydration (%)", labelAr: "نسبة الترطيب المطلوبة (%)", defaultValue: 75, min: 45, max: 110, step: "1" },
      { key: "sdStarterPct", label: "Starter / Levain (%)", labelAr: "نسبة الخميرة الطبيعية (%)", defaultValue: 20, min: 1, max: 60, step: "1" },
      { key: "sdStarterHydrationPct", label: "Starter Hydration (%)", labelAr: "ترطيب الخميرة (%)", defaultValue: 100, min: 50, max: 150, step: "5" },
      { key: "sdSaltPct", label: "Salt (%)", labelAr: "نسبة الملح (%)", defaultValue: 2, min: 0, max: 5, step: "0.1" },
      { key: "sdLoaves", label: "Number of Loaves", labelAr: "عدد الأرغفة", defaultValue: 1, min: 1, max: 50, step: "1" },
    ],
    examples: [
      {
        slug: "artisan-country-75pct",
        title: "Artisan Country Loaf — 75% Hydration",
        titleAr: "رغيف ساوردو ريفي — ترطيب 75%",
        summary: "500 g flour + 100 g starter (100% hydr.) gives 550 g total flour, 362.5 g added water, 11 g salt, and 973.5 g dough.",
        summaryAr: "500 جم دقيق + 100 جم خميرة تعطي 973.5 جم عجين نهائي مع 362.5 جم ماء مضاف و11 جم ملح.",
        inputs: { sdFlourG: 500, sdHydrationPct: 75, sdStarterPct: 20, sdStarterHydrationPct: 100, sdSaltPct: 2, sdLoaves: 1 },
      },
      {
        slug: "two-loaves-open-crumb-80pct",
        title: "Two Open-Crumb Boules — 80% Hydration",
        titleAr: "رغيفان بلبابة مفتوحة — ترطيب 80%",
        summary: "1,000 g flour scaled to 2 loaves (1,002.1 g each) with 780 g added water, 200 g starter, and 24.2 g salt.",
        summaryAr: "1,000 جم دقيق تنتج رغيفين وزن كل منهما 1,002 جم تقريبًا مع 780 جم ماء مضاف.",
        inputs: { sdFlourG: 1000, sdHydrationPct: 80, sdStarterPct: 20, sdStarterHydrationPct: 100, sdSaltPct: 2.2, sdLoaves: 2 },
      },
    ],
    compute: (v, locale) => {
      const mainFlour = Math.max(50, num(v.sdFlourG, 500));
      const targetHydr = Math.max(45, Math.min(110, num(v.sdHydrationPct, 75)));
      const starterPct = Math.max(1, Math.min(60, num(v.sdStarterPct, 20)));
      const starterHydr = Math.max(50, Math.min(150, num(v.sdStarterHydrationPct, 100)));
      const saltPct = Math.max(0, Math.min(5, num(v.sdSaltPct, 2)));
      const loaves = Math.max(1, Math.round(num(v.sdLoaves, 1)));

      const starterG = mainFlour * (starterPct / 100);
      const starterFlourG = starterG / (1 + starterHydr / 100);
      const starterWaterG = starterG - starterFlourG;

      const totalFlourG = mainFlour + starterFlourG;
      const totalWaterG = totalFlourG * (targetHydr / 100);
      const addedWaterG = Math.max(0, totalWaterG - starterWaterG);
      const saltG = totalFlourG * (saltPct / 100);
      const totalDoughG = mainFlour + addedWaterG + starterG + saltG;
      const perLoafG = totalDoughG / loaves;
      const actualHydr = ( (addedWaterG + starterWaterG) / totalFlourG ) * 100;
      const inoculationPct = (starterG / totalFlourG) * 100;

      const rows = [
        [pick(locale, "الدقيق الأساسي", "Main Flour"), `${fmt(mainFlour, locale, 1)} g`, `${fmt(mainFlour / loaves, locale, 1)} g`, `${fmt((mainFlour / totalFlourG) * 100, locale, 1)}%`],
        [pick(locale, "الماء المضاف", "Added Water"), `${fmt(addedWaterG, locale, 1)} g`, `${fmt(addedWaterG / loaves, locale, 1)} g`, `${fmt((addedWaterG / totalFlourG) * 100, locale, 1)}%`],
        [pick(locale, "الخميرة الطبيعية", "Starter / Levain"), `${fmt(starterG, locale, 1)} g`, `${fmt(starterG / loaves, locale, 1)} g`, `${fmt(inoculationPct, locale, 1)}%`],
        [pick(locale, "الملح", "Salt"), `${fmt(saltG, locale, 1)} g`, `${fmt(saltG / loaves, locale, 1)} g`, `${fmt(saltPct, locale, 1)}%`],
        [pick(locale, "الإجمالي (العجين)", "Total Dough"), `${fmt(totalDoughG, locale, 1)} g`, `${fmt(perLoafG, locale, 1)} g`, `${fmt((totalDoughG / totalFlourG) * 100, locale, 1)}%`],
      ];

      return {
        metrics: [
          {
            label: pick(locale, "إجمالي وزن العجين", "Total Dough Weight"),
            value: `${fmt(totalDoughG, locale, 1)} g`,
            highlight: true,
          },
          {
            label: pick(locale, "وزن الرغيف الواحد", "Weight per Loaf"),
            value: `${fmt(perLoafG, locale, 1)} g`,
          },
          {
            label: pick(locale, "الماء المضاف", "Added Water"),
            value: `${fmt(addedWaterG, locale, 1)} g`,
          },
          {
            label: pick(locale, "الخميرة الطبيعية", "Starter / Levain"),
            value: `${fmt(starterG, locale, 1)} g`,
          },
          {
            label: pick(locale, "الملح", "Salt"),
            value: `${fmt(saltG, locale, 1)} g`,
          },
          {
            label: pick(locale, "الترطيب الفعلي", "Effective Hydration"),
            value: `${fmt(actualHydr, locale, 1)}%`,
          },
        ],
        breakdown: [
          { label: "Total Flour (g)", value: Number(totalFlourG.toFixed(0)), color: "#d97706" },
          { label: "Total Water (g)", value: Number((addedWaterG + starterWaterG).toFixed(0)), color: "#0ea5e9" },
          { label: "Salt (g)", value: Number(saltG.toFixed(1)), color: "#64748b" },
        ],
        schedule: {
          title: pick(locale, "وصفة نسب الخباز التفصيلية", "Baker's Percentage Recipe Breakdown"),
          headers: ["Ingredient", "Total Grams", "Per Loaf", "Baker's %"],
          rows,
        },
        note: pick(
          locale,
          `تشمل الخميرة ${fmt(starterFlourG, locale, 1)} جم دقيق و${fmt(starterWaterG, locale, 1)} جم ماء؛ لذلك إجمالي الدقيق الفعلي هو ${fmt(totalFlourG, locale, 1)} جم.`,
          `Your starter contributes ${fmt(starterFlourG, locale, 1)} g flour and ${fmt(starterWaterG, locale, 1)} g water, bringing true total flour to ${fmt(totalFlourG, locale, 1)} g.`
        ),
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 4. Half-Life & Radioactive Decay Calculator (scientific)                 */
  /* ------------------------------------------------------------------------ */
  {
    slug: "half-life-decay-calculator",
    category: "scientific",
    name: "Half-Life & Radioactive Decay Calculator",
    nameAr: "حاسبة عمر النصف والاضمحلال الأسي",
    description:
      "Compute remaining substance quantity, decayed amount, decay constant (λ), mean lifetime (τ), and elapsed half-lives for isotopes, pharmaceuticals, or exponential decay.",
    descriptionAr:
      "احسب الكمية المتبقية والمتحللة وثابت الاضمحلال (λ) ومتوسط العمر (τ) وعدد فترات عمر النصف للنظائر المشعة أو الأدوية أو أي تحلل أسي.",
    formula: "N(t) = N₀ × (½)^(t ÷ t½);   λ = ln(2) ÷ t½;   τ = 1 ÷ λ",
    fields: [
      { key: "hlInitialQty", label: "Initial Quantity (N₀)", labelAr: "الكمية الابتدائية (N₀)", defaultValue: 200, min: 0.001, max: 100000000, step: "1" },
      { key: "hlHalfLife", label: "Half-Life (t½)", labelAr: "عمر النصف (t½)", defaultValue: 6, min: 0.001, max: 1000000000, step: "0.5" },
      { key: "hlElapsedTime", label: "Elapsed Time (t)", labelAr: "الزمن المنقضي (t)", defaultValue: 12, min: 0, max: 1000000000, step: "0.5" },
      {
        key: "hlTimeUnit",
        label: "Time Unit",
        labelAr: "وحدة الزمن",
        type: "select",
        defaultValue: "hours",
        options: [
          { value: "seconds", label: "Seconds (s)", labelAr: "ثانية" },
          { value: "minutes", label: "Minutes (min)", labelAr: "دقيقة" },
          { value: "hours", label: "Hours (h)", labelAr: "ساعة" },
          { value: "days", label: "Days (d)", labelAr: "يوم" },
          { value: "years", label: "Years (yr)", labelAr: "سنة" },
        ],
      },
    ],
    examples: [
      {
        slug: "caffeine-6h-halflife",
        title: "Caffeine Clearance — 200 mg (t½ = 6 h)",
        titleAr: "تحلل الكافيين — 200 ملجم (عمر النصف 6 ساعات)",
        summary: "After 12 hours (2 half-lives), exactly 50 mg (25%) of caffeine remains active in the bloodstream.",
        summaryAr: "بعد 12 ساعة (فترتا عمر نصف) يتبقى 50 ملجم (25%) فقط من الكافيين.",
        inputs: { hlInitialQty: 200, hlHalfLife: 6, hlElapsedTime: 12, hlTimeUnit: "hours" },
      },
      {
        slug: "carbon-14-11460-years",
        title: "Carbon-14 Dating — 11,460 Years",
        titleAr: "تأريخ الكربون-14 — 11,460 سنة",
        summary: "Two half-lives of C-14 (t½ = 5,730 yrs) leaves exactly 25% of the original isotope intact.",
        summaryAr: "مرور فترتي عمر نصف للكربون-14 يبقي 25% من الكمية الأصلية للنظير.",
        inputs: { hlInitialQty: 100, hlHalfLife: 5730, hlElapsedTime: 11460, hlTimeUnit: "years" },
      },
    ],
    compute: (v, locale) => {
      const n0 = Math.max(0.001, num(v.hlInitialQty, 200));
      const tHalf = Math.max(0.001, num(v.hlHalfLife, 6));
      const elapsed = Math.max(0, num(v.hlElapsedTime, 12));
      const unitKey = String(v.hlTimeUnit || "hours");
      const unitShort: Record<string, string> = {
        seconds: "s",
        minutes: "min",
        hours: "h",
        days: "d",
        years: "yr",
      };
      const u = unitShort[unitKey] || "h";

      const nHalfLives = elapsed / tHalf;
      const remainFrac = Math.pow(0.5, nHalfLives);
      const remaining = n0 * remainFrac;
      const decayed = n0 - remaining;
      const remainPct = remainFrac * 100;
      const lambda = Math.LN2 / tHalf;
      const meanLife = tHalf / Math.LN2;

      const steps = [0, 1, 2, 3, 4, 5, 6, 10];
      const rows = steps.map((s) => {
        const q = n0 * Math.pow(0.5, s);
        return [
          `${fmt(s, locale, 0)} t½`,
          `${fmt(s * tHalf, locale, 1)} ${u}`,
          fmt(q, locale, q < 1 ? 3 : 2),
          `${fmt(Math.pow(0.5, s) * 100, locale, 2)}%`,
          fmt(n0 - q, locale, n0 - q < 1 ? 3 : 2),
        ];
      });

      return {
        metrics: [
          {
            label: pick(locale, "الكمية المتبقية N(t)", "Remaining Quantity N(t)"),
            value: `${fmt(remaining, locale, remaining < 1 ? 4 : 2)} (${fmt(remainPct, locale, 2)}%)`,
            highlight: true,
          },
          {
            label: pick(locale, "الكمية المتحللة", "Decayed Amount"),
            value: fmt(decayed, locale, decayed < 1 ? 4 : 2),
          },
          {
            label: pick(locale, "عدد فترات عمر النصف", "Half-Lives Elapsed"),
            value: fmt(nHalfLives, locale, 2),
          },
          {
            label: pick(locale, "ثابت الاضمحلال (λ)", "Decay Constant (λ)"),
            value: `${lambda.toExponential(3)} /${u}`,
          },
          {
            label: pick(locale, "متوسط العمر (τ)", "Mean Lifetime (τ)"),
            value: `${fmt(meanLife, locale, 2)} ${u}`,
          },
          {
            label: pick(locale, "النسبة المتحللة", "Decayed Fraction"),
            value: `${fmt(100 - remainPct, locale, 2)}%`,
          },
        ],
        breakdown: [
          { label: "Remaining Substance", value: Number(remaining.toFixed(3)), color: "#0ea5e9" },
          { label: "Decayed Substance", value: Number(decayed.toFixed(3)), color: "#64748b" },
        ],
        schedule: {
          title: pick(locale, "جدول الاضمحلال حسب فترات عمر النصف", "Half-Life Decay Schedule"),
          headers: ["Half-Lives", "Elapsed Time", "Remaining", "Remaining %", "Decayed"],
          rows,
        },
        note: pick(
          locale,
          `بعد مرور ${fmt(meanLife, locale, 2)} ${u} (متوسط العمر τ)، تنخفض الكمية إلى 36.79% (1/e) من قيمتها الابتدائية.`,
          `At one mean lifetime (τ = ${fmt(meanLife, locale, 2)} ${u}), exactly 36.79% (1/e) of the initial quantity remains.`
        ),
      };
    },
  },
];
