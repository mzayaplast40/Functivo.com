import { cur, fmt, num, pick, type CalculatorDefinition } from "./types";

function simulateFixedPayoff(balance: number, aprPct: number, monthlyPayment: number) {
  const r = aprPct / 100 / 12;
  if (r > 0 && monthlyPayment <= balance * r) {
    return { months: Infinity, totalInterest: Infinity, totalPaid: Infinity };
  }
  let bal = balance;
  let totalInterest = 0;
  let months = 0;
  while (bal > 0.01 && months < 600) {
    const interest = bal * r;
    const pay = Math.min(bal + interest, monthlyPayment);
    bal = bal + interest - pay;
    totalInterest += interest;
    months++;
  }
  return {
    months: bal > 0.01 ? Infinity : months,
    totalInterest,
    totalPaid: balance + totalInterest,
  };
}

function simulateMinPayoff(balance: number, aprPct: number, minPct: number) {
  const r = aprPct / 100 / 12;
  let bal = balance;
  let totalInterest = 0;
  let months = 0;
  while (bal > 0.01 && months < 600) {
    const interest = bal * r;
    const minPay = Math.max(25, (bal * minPct) / 100);
    if (r > 0 && minPay <= interest && bal > 100) {
      return { months: Infinity, totalInterest: Infinity, totalPaid: Infinity };
    }
    const pay = Math.min(bal + interest, minPay);
    bal = bal + interest - pay;
    totalInterest += interest;
    months++;
  }
  return {
    months: bal > 0.01 ? Infinity : months,
    totalInterest,
    totalPaid: balance + totalInterest,
  };
}

function effectiveApyFromApr(aprPct: number, n: number): number {
  const r = aprPct / 100;
  if (n === 0) return (Math.exp(r) - 1) * 100;
  return (Math.pow(1 + r / n, n) - 1) * 100;
}

function nominalAprFromApy(apyPct: number, n: number): number {
  const y = apyPct / 100;
  if (n === 0) return Math.log(1 + y) * 100;
  return n * (Math.pow(1 + y, 1 / n) - 1) * 100;
}

export const TOP_DEMAND_BATCH17_CALCULATORS: CalculatorDefinition[] = [
  /* ------------------------------------------------------------------------ */
  /* 1. Credit Card Payoff & Minimum Payment Calculator (finance)             */
  /* ------------------------------------------------------------------------ */
  {
    slug: "credit-card-payoff",
    category: "finance",
    name: "Credit Card Payoff & Minimum Payment Calculator",
    nameAr: "حاسبة سداد بطاقة الائتمان والحد الأدنى",
    description:
      "Calculate exact months to pay off a credit card balance, total interest cost, and how much time and money you save versus making minimum payments.",
    descriptionAr:
      "احسب بدقة عدد الشهور اللازمة لسداد رصيد بطاقة الائتمان وإجمالي الفوائد، ومقدار التوفير في المال والوقت مقارنة بسداد الحد الأدنى.",
    formula: "N = −ln(1 − B·r ÷ P) ÷ ln(1 + r)",
    fields: [
      { key: "ccBalance", label: "Current Card Balance", labelAr: "الرصيد الحالي للبطاقة", defaultValue: 6500, min: 100, max: 500000, step: "100" },
      { key: "ccAprPct", label: "Annual APR (%)", labelAr: "نسبة الفائدة السنوية APR (%)", defaultValue: 22.9, min: 0, max: 49, step: "0.1" },
      { key: "ccMonthlyPay", label: "Planned Monthly Payment", labelAr: "القسط الشهري المخطط", defaultValue: 200, min: 25, max: 50000, step: "25" },
      { key: "ccMinPct", label: "Minimum Payment Rule (%)", labelAr: "نسبة الحد الأدنى (%)", defaultValue: 2.5, min: 1, max: 10, step: "0.5" },
    ],
    examples: [
      {
        slug: "balance-6500-at-22-9pct",
        title: "$6,500 Balance at 22.9% APR ($200/mo)",
        titleAr: "رصيد 6,500$ بفائدة 22.9% (قسط 200$)",
        summary: "Cleared in 52 months (~4.3 years) with $3,743.19 in total interest — saving $14,902 vs. minimum payments.",
        summaryAr: "يُسدد خلال 52 شهرًا (~4.3 سنوات) بفوائد 3,743.19$ — مما يوفر 14,902$ مقارنة بالحد الأدنى.",
        inputs: { ccBalance: 6500, ccAprPct: 22.9, ccMonthlyPay: 200, ccMinPct: 2.5 },
      },
      {
        slug: "aggressive-payoff-400",
        title: "Accelerated $400/mo Payoff Plan",
        titleAr: "خطة سداد سريعة بقسط 400$ شهريًا",
        summary: "Doubling the monthly payment slashes payoff time to 20 months ($1,355.80 interest), saving $2,387.39 vs. $200/mo.",
        summaryAr: "مضاعفة القسط تقلص المدة إلى 20 شهرًا (فوائد 1,355.80$) وتوفر 2,387.39$ مقارنة بقسط 200$.",
        inputs: { ccBalance: 6500, ccAprPct: 22.9, ccMonthlyPay: 400, ccMinPct: 2.5 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const bal = Math.max(100, num(v.ccBalance, 6500));
      const apr = Math.max(0, Math.min(49, num(v.ccAprPct, 22.9)));
      const pay = Math.max(25, num(v.ccMonthlyPay, 200));
      const minPct = Math.max(1, Math.min(10, num(v.ccMinPct, 2.5)));

      const main = simulateFixedPayoff(bal, apr, pay);
      const minSim = simulateMinPayoff(bal, apr, minPct);
      const firstInterest = (bal * (apr / 100)) / 12;

      const interestSaved =
        Number.isFinite(main.totalInterest) && Number.isFinite(minSim.totalInterest)
          ? Math.max(0, minSim.totalInterest - main.totalInterest)
          : 0;
      const monthsSaved =
        Number.isFinite(main.months) && Number.isFinite(minSim.months)
          ? Math.max(0, minSim.months - main.months)
          : 0;

      const scenarios = [
        { label: pick(locale, "الحد الأدنى فقط", `Min (${minPct}%)`), sim: minSim, pmt: `${cur(Math.max(25, (bal * minPct) / 100), locale, pref)}+` },
        { label: pick(locale, "خطتك الحالية", "Your Plan"), sim: main, pmt: cur(pay, locale, pref) },
        { label: pick(locale, "+100 شهريًا", "+100 / mo"), sim: simulateFixedPayoff(bal, apr, pay + 100), pmt: cur(pay + 100, locale, pref) },
        { label: pick(locale, "ضعف القسط", "2× Payment"), sim: simulateFixedPayoff(bal, apr, pay * 2), pmt: cur(pay * 2, locale, pref) },
      ];

      return {
        metrics: [
          {
            label: pick(locale, "المدة حتى السداد الكامل", "Months to Debt-Free"),
            value: Number.isFinite(main.months)
              ? `${main.months} mo (${fmt(main.months / 12, locale, 1)} yr)`
              : pick(locale, "القسط أقل من الفائدة", "Payment Too Low"),
            highlight: true,
          },
          {
            label: pick(locale, "إجمالي الفوائد المدفوعة", "Total Interest Paid"),
            value: Number.isFinite(main.totalInterest) ? cur(main.totalInterest, locale, pref) : "∞",
          },
          {
            label: pick(locale, "إجمالي المبلغ المسدد", "Total Amount Paid"),
            value: Number.isFinite(main.totalPaid) ? cur(main.totalPaid, locale, pref) : "∞",
          },
          {
            label: pick(locale, "فائدة الشهر الأول", "First Month Interest"),
            value: cur(firstInterest, locale, pref),
          },
          {
            label: pick(locale, "توفير مقارنة بالحد الأدنى", "Interest Saved vs. Min"),
            value: interestSaved > 0 ? cur(interestSaved, locale, pref) : pick(locale, "—", "—"),
          },
          {
            label: pick(locale, "شهور موفّرة", "Months Saved vs. Min"),
            value: monthsSaved > 0 ? `${monthsSaved} mo` : pick(locale, "—", "—"),
          },
        ],
        breakdown: [
          { label: "Principal Balance", value: Number(bal.toFixed(0)), color: "#0ea5e9" },
          { label: "Total Interest Cost", value: Number.isFinite(main.totalInterest) ? Number(main.totalInterest.toFixed(0)) : 0, color: "#ef4444" },
        ],
        schedule: {
          title: pick(locale, "مقارنة خطط السداد والحد الأدنى", "Payoff Speed Comparison"),
          headers: ["Plan", "Monthly Pay", "Payoff Time", "Total Interest"],
          rows: scenarios.map((s) => [
            s.label,
            s.pmt,
            Number.isFinite(s.sim.months) ? `${s.sim.months} mo` : "∞",
            Number.isFinite(s.sim.totalInterest) ? cur(s.sim.totalInterest, locale, pref) : "∞",
          ]),
        },
        note: pick(
          locale,
          "تفترض الحسابات عدم إضافة مشتريات جديدة للبطاقة وثبات نسبة الفائدة طوال فترة السداد.",
          "Assumes zero new card charges and a fixed APR throughout payoff. Paying above the minimum compounds savings rapidly."
        ),
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 2. APR vs APY Effective Annual Rate Converter (finance)                  */
  /* ------------------------------------------------------------------------ */
  {
    slug: "apr-apy-converter",
    category: "finance",
    name: "APR to APY Effective Rate Converter",
    nameAr: "حاسبة ومحوّل APR إلى APY (الفائدة الفعلية المركبة)",
    description:
      "Convert seamlessly between nominal APR and effective annual yield (APY) across daily, monthly, quarterly, semi-annual, annual, and continuous compounding.",
    descriptionAr:
      "حوّل بدقة بين معدل الفائدة الاسمي (APR) والعائد السنوي الفعلي المركب (APY) عبر كافة دورات التركيب اليومية والشهرية والربع سنوية والمستمرة.",
    formula: "APY = (1 + APR ÷ n)ⁿ − 1;   APR = n·((1 + APY)¹/ⁿ − 1)",
    fields: [
      {
        key: "aaDirection",
        label: "Conversion Direction",
        labelAr: "اتجاه التحويل",
        type: "select",
        defaultValue: "apr-to-apy",
        options: [
          { value: "apr-to-apy", label: "APR → APY (Nominal to Effective)", labelAr: "من APR إلى APY (الاسمي → الفعلي)" },
          { value: "apy-to-apr", label: "APY → APR (Effective to Nominal)", labelAr: "من APY إلى APR (الفعلي → الاسمي)" },
        ],
      },
      { key: "aaRatePct", label: "Input Interest Rate (%)", labelAr: "معدل الفائدة المدخل (%)", defaultValue: 5.25, min: 0.05, max: 100, step: "0.05" },
      {
        key: "aaFreq",
        label: "Compounding Frequency",
        labelAr: "دورية التركيب",
        type: "select",
        defaultValue: "12",
        options: [
          { value: "365", label: "Daily (365× / yr)", labelAr: "يومي (365×)" },
          { value: "12", label: "Monthly (12× / yr)", labelAr: "شهري (12×)" },
          { value: "4", label: "Quarterly (4× / yr)", labelAr: "ربع سنوي (4×)" },
          { value: "2", label: "Semi-Annual (2× / yr)", labelAr: "نصف سنوي (2×)" },
          { value: "1", label: "Annual (1× / yr)", labelAr: "سنوي (1×)" },
          { value: "0", label: "Continuous (eʳ − 1)", labelAr: "مستمر (eʳ − 1)" },
        ],
      },
      { key: "aaPrincipal", label: "Balance / Deposit Amount", labelAr: "مبلغ الإيداع أو القرض", defaultValue: 10000, min: 100, max: 10000000, step: "500" },
    ],
    examples: [
      {
        slug: "savings-5-25pct-monthly",
        title: "5.25% APR Compounded Monthly ($10,000)",
        titleAr: "فائدة 5.25% مركبة شهريًا (10,000$)",
        summary: "Converts to 5.378% effective APY (+12.8 bps compounding boost) earning $537.82 in year one.",
        summaryAr: "تعادل عائدًا فعليًا APY قدره 5.378% وتحقق ربحًا قدره 537.82$ في السنة الأولى.",
        inputs: { aaDirection: "apr-to-apy", aaRatePct: 5.25, aaFreq: "12", aaPrincipal: 10000 },
      },
      {
        slug: "apy-to-apr-daily-5-5pct",
        title: "5.50% APY Daily → Nominal APR ($25,000)",
        titleAr: "عائد 5.50% يومي → المعدل الاسمي APR",
        summary: "Reverse-solves to 5.354% nominal APR compounded daily, paying $1,375.00 in year-one interest.",
        summaryAr: "يكافئ معدلًا اسميًا APR قدره 5.354% مركبًا يوميًا بعائد 1,375.00$ سنويًا.",
        inputs: { aaDirection: "apy-to-apr", aaRatePct: 5.5, aaFreq: "365", aaPrincipal: 25000 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const dir = String(v.aaDirection || "apr-to-apy");
      const rateIn = Math.max(0.05, Math.min(100, num(v.aaRatePct, 5.25)));
      const freq = Math.round(num(v.aaFreq, 12));
      const principal = Math.max(100, num(v.aaPrincipal, 10000));

      const apr = dir === "apr-to-apy" ? rateIn : nominalAprFromApy(rateIn, freq);
      const apy = dir === "apr-to-apy" ? effectiveApyFromApr(rateIn, freq) : rateIn;
      const spreadBps = (apy - apr) * 100;
      const yr1Interest = principal * (apy / 100);
      const val5Yr = principal * Math.pow(1 + apy / 100, 5);

      const freqs: Array<[number, string, string]> = [
        [1, "Annual (1×)", "سنوي (1×)"],
        [2, "Semi-Annual (2×)", "نصف سنوي (2×)"],
        [4, "Quarterly (4×)", "ربع سنوي (4×)"],
        [12, "Monthly (12×)", "شهري (12×)"],
        [365, "Daily (365×)", "يومي (365×)"],
        [0, "Continuous", "مستمر"],
      ];

      return {
        metrics: [
          {
            label: dir === "apr-to-apy" ? pick(locale, "العائد السنوي الفعلي (APY)", "Effective APY") : pick(locale, "المعدل الاسمي (APR)", "Nominal APR"),
            value: `${fmt(dir === "apr-to-apy" ? apy : apr, locale, 3)}%`,
            highlight: true,
          },
          {
            label: dir === "apr-to-apy" ? pick(locale, "المعدل الاسمي (APR)", "Input APR") : pick(locale, "العائد السنوي الفعلي (APY)", "Input APY"),
            value: `${fmt(dir === "apr-to-apy" ? apr : apy, locale, 3)}%`,
          },
          {
            label: pick(locale, "فارق التركيب (نقطة أساس)", "Compounding Boost"),
            value: `+${fmt(spreadBps, locale, 1)} bps`,
          },
          {
            label: pick(locale, "عائد السنة الأولى", "Year-1 Interest"),
            value: cur(yr1Interest, locale, pref),
          },
          {
            label: pick(locale, "الرصيد بعد 5 سنوات", "5-Year Balance"),
            value: cur(val5Yr, locale, pref),
          },
          {
            label: pick(locale, "مضاعفة التراكم (5 سنوات)", "5-Year Growth Factor"),
            value: `${fmt(val5Yr / principal, locale, 3)}×`,
          },
        ],
        breakdown: [
          { label: "Simple Nominal Return (yr 1)", value: Number((principal * (apr / 100)).toFixed(2)), color: "#0ea5e9" },
          { label: "Extra Compounding Bonus", value: Number(Math.max(0, principal * ((apy - apr) / 100)).toFixed(2)), color: "#10b981" },
        ],
        schedule: {
          title: pick(locale, "مقارنة العائد الفعلي حسب دورية التركيب", "Compounding Frequency Comparison"),
          headers: ["Frequency", "APR", "APY", "1-Yr Interest"],
          rows: freqs.map(([n, en, ar]) => {
            const eff = effectiveApyFromApr(apr, n);
            return [pick(locale, ar, en), `${fmt(apr, locale, 3)}%`, `${fmt(eff, locale, 3)}%`, cur(principal * (eff / 100), locale, pref)];
          }),
        },
        note: pick(
          locale,
          "يعرض APY العائد الحقيقي بعد احتساب فوائد الفائدة خلال السنة، مما يجعله المعيار الأدق لمقارنة حسابات التوفير والشهادات.",
          "APY reflects true yearly earnings including intra-year compounding, making it the apples-to-apples standard when comparing savings accounts, CDs, and loans."
        ),
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 3. Rule of 72 & Investment Doubling Time Calculator (finance)            */
  /* ------------------------------------------------------------------------ */
  {
    slug: "rule-of-72",
    category: "finance",
    name: "Rule of 72 & Doubling Time Calculator",
    nameAr: "حاسبة قاعدة 72 وزمن مضاعفة الاستثمار",
    description:
      "Estimate how quickly an investment doubles using the Rule of 72, Rule of 69.3, and exact logarithmic compounding — or solve the return needed for your target years.",
    descriptionAr:
      "احسب المدة اللازمة لمضاعفة رأس مالك باستخدام قاعدة 72 الدقيقة والمعادلة اللوغاريتمية، أو اعرف معدل العائد السنوي المطلوب لتحقيق المضاعفة خلال عدد سنوات محدد.",
    formula: "Doubling Time ≈ 72 ÷ r%;   Exact = ln(2) ÷ ln(1 + r)",
    fields: [
      {
        key: "r72Mode",
        label: "Calculation Mode",
        labelAr: "طريقة الحساب",
        type: "select",
        defaultValue: "rate-to-time",
        options: [
          { value: "rate-to-time", label: "Find Years to Double (from Rate)", labelAr: "حساب سنوات المضاعفة (من العائد)" },
          { value: "time-to-rate", label: "Find Annual Return (from Years)", labelAr: "حساب العائد المطلوب (من السنوات)" },
        ],
      },
      { key: "r72RatePct", label: "Annual Return Rate (%)", labelAr: "معدل العائد السنوي (%)", defaultValue: 8, min: 0.5, max: 50, step: "0.5" },
      { key: "r72Years", label: "Target Years to Double", labelAr: "السنوات المستهدفة للمضاعفة", defaultValue: 9, min: 1, max: 100, step: "0.5" },
      { key: "r72InitialAmt", label: "Initial Investment", labelAr: "مبلغ الاستثمار الأولي", defaultValue: 10000, min: 100, max: 100000000, step: "500" },
    ],
    examples: [
      {
        slug: "stock-market-8pct",
        title: "8% Annual Return — Years to Double",
        titleAr: "عائد 8% سنويًا — متى يتضاعف المبلغ؟",
        summary: "Rule of 72 gives exactly 9.00 years vs. 9.01 years exact compounding ($10,000 → $20,000).",
        summaryAr: "قاعدة 72 تعطي 9.00 سنوات مقابل 9.01 سنة حسابيًا بدقة (10,000$ ← 20,000$).",
        inputs: { r72Mode: "rate-to-time", r72RatePct: 8, r72Years: 9, r72InitialAmt: 10000 },
      },
      {
        slug: "double-in-6-years",
        title: "Double $25,000 in 6 Years — Rate Needed",
        titleAr: "مضاعفة 25,000$ خلال 6 سنوات",
        summary: "Rule of 72 estimates 12.00% annual return; exact compound math requires 12.25% CAGR.",
        summaryAr: "قاعدة 72 تقدّر عائدًا 12.00% سنويًا بينما القيمة الدقيقة هي 12.25%.",
        inputs: { r72Mode: "time-to-rate", r72RatePct: 8, r72Years: 6, r72InitialAmt: 25000 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const mode = String(v.r72Mode || "rate-to-time");
      const rateIn = Math.max(0.5, Math.min(50, num(v.r72RatePct, 8)));
      const yearsIn = Math.max(1, Math.min(100, num(v.r72Years, 9)));
      const initial = Math.max(100, num(v.r72InitialAmt, 10000));

      const rule72Val = mode === "rate-to-time" ? 72 / rateIn : 72 / yearsIn;
      const exactVal =
        mode === "rate-to-time"
          ? Math.log(2) / Math.log(1 + rateIn / 100)
          : (Math.pow(2, 1 / yearsIn) - 1) * 100;
      const rule69Val = mode === "rate-to-time" ? 69.3 / rateIn : 69.3 / yearsIn;
      const effectiveRate = mode === "rate-to-time" ? rateIn : exactVal;
      const tripleYears = Math.log(3) / Math.log(1 + effectiveRate / 100);
      const quadYears = Math.log(4) / Math.log(1 + effectiveRate / 100);
      const diffAbs = Math.abs(rule72Val - exactVal);

      const sampleRates = [3, 5, 7, 8, 10, 12, 15];
      return {
        metrics: [
          {
            label: mode === "rate-to-time" ? pick(locale, "سنوات المضاعفة (قاعدة 72)", "Rule of 72 Estimate") : pick(locale, "العائد المطلوب (قاعدة 72)", "Rule of 72 Rate"),
            value: mode === "rate-to-time" ? `${fmt(rule72Val, locale, 2)} yr` : `${fmt(rule72Val, locale, 2)}%`,
            highlight: true,
          },
          {
            label: mode === "rate-to-time" ? pick(locale, "المضاعفة الدقيقة لوغاريتميًا", "Exact Doubling Time") : pick(locale, "العائد الدقيق المطلوب (CAGR)", "Exact Required CAGR"),
            value: mode === "rate-to-time" ? `${fmt(exactVal, locale, 2)} yr` : `${fmt(exactVal, locale, 2)}%`,
          },
          {
            label: pick(locale, "قاعدة 69.3 (تركيب مستمر)", "Rule of 69.3 (Cont.)"),
            value: mode === "rate-to-time" ? `${fmt(rule69Val, locale, 2)} yr` : `${fmt(rule69Val, locale, 2)}%`,
          },
          {
            label: pick(locale, "الفرق التقريبي", "Approximation Diff"),
            value: mode === "rate-to-time" ? `${fmt(diffAbs, locale, 2)} yr` : `${fmt(diffAbs, locale, 2)}%`,
          },
          {
            label: pick(locale, "زمن التضاعف 3×", "Time to Triple (3×)"),
            value: `${fmt(tripleYears, locale, 2)} yr`,
          },
          {
            label: pick(locale, "القيمة بعد المضاعفة (2×)", "Doubled Value (2×)"),
            value: cur(initial * 2, locale, pref),
          },
        ],
        breakdown: [
          { label: "Doubling (2×) Years", value: Number((mode === "rate-to-time" ? exactVal : yearsIn).toFixed(2)), color: "#10b981" },
          { label: "Extra to Quadruple (4×)", value: Number((quadYears - (mode === "rate-to-time" ? exactVal : yearsIn)).toFixed(2)), color: "#0ea5e9" },
        ],
        schedule: {
          title: pick(locale, "جدول مقارنة قاعدة 72 والحساب الدقيق", "Doubling Time by Annual Return"),
          headers: ["Return Rate", "Rule of 72", "Exact Time", "Triple (3×)"],
          rows: sampleRates.map((rt) => [
            `${rt}%`,
            `${fmt(72 / rt, locale, 2)} yr`,
            `${fmt(Math.log(2) / Math.log(1 + rt / 100), locale, 2)} yr`,
            `${fmt(Math.log(3) / Math.log(1 + rt / 100), locale, 2)} yr`,
          ]),
        },
        note: pick(
          locale,
          "تُعد قاعدة 72 أدق ما يمكن بين عوائد 6% و10% سنويًا؛ ويمكن استخدامها أيضًا لحساب زمن تآكل القوة الشرائية بسبب التضخم.",
          "The Rule of 72 is sharpest between 6% and 10% returns. It works in reverse too: divide 72 by inflation rate to find how fast cash loses half its purchasing power."
        ),
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 4. CD / Fixed Deposit Maturity & Interest Calculator (finance)           */
  /* ------------------------------------------------------------------------ */
  {
    slug: "cd-fixed-deposit",
    category: "finance",
    name: "CD & Fixed Deposit Interest Calculator",
    nameAr: "حاسبة شهادات الإيداع والودائع الثابتة (CD)",
    description:
      "Calculate exact maturity value, gross and after-tax interest, effective APY, and early-withdrawal penalty for Certificates of Deposit and fixed term deposits.",
    descriptionAr:
      "احسب قيمة الاستحقاق النهائية وإجمالي الفوائد قبل وبعد الضريبة والعائد الفعلي (APY) وغرامة السحب المبكر لشهادات الإيداع والودائع الثابتة.",
    formula: "A = P × (1 + r ÷ n)ⁿ·ᵗ;   Net = P + (A − P)·(1 − tax%)",
    fields: [
      { key: "cdPrincipal", label: "Deposit Principal", labelAr: "مبلغ الوديعة / الشهادة", defaultValue: 20000, min: 100, max: 10000000, step: "500" },
      { key: "cdAprPct", label: "Annual Interest Rate (%)", labelAr: "نسبة العائد السنوي (%)", defaultValue: 4.85, min: 0.1, max: 35, step: "0.05" },
      { key: "cdMonths", label: "Term Length (Months)", labelAr: "مدة الشهادة (أشهر)", defaultValue: 18, min: 1, max: 120, step: "1" },
      {
        key: "cdFreq",
        label: "Compounding Frequency",
        labelAr: "دورية إضافة العائد",
        type: "select",
        defaultValue: "12",
        options: [
          { value: "365", label: "Daily (365×)", labelAr: "يومي" },
          { value: "12", label: "Monthly (12×)", labelAr: "شهري" },
          { value: "4", label: "Quarterly (4×)", labelAr: "ربع سنوي" },
          { value: "1", label: "Annual (1×)", labelAr: "سنوي" },
        ],
      },
      { key: "cdTaxPct", label: "Interest Tax Rate (%)", labelAr: "ضريبة الفوائد (%)", defaultValue: 0, min: 0, max: 50, step: "1" },
      { key: "cdPenaltyMonths", label: "Early Withdrawal Penalty (mo)", labelAr: "غرامة الكسر المبكر (أشهر فائدة)", defaultValue: 3, min: 0, max: 12, step: "1" },
    ],
    examples: [
      {
        slug: "cd-18mo-20k-4-85pct",
        title: "$20,000 18-Month CD at 4.85% (Monthly)",
        titleAr: "شهادة إيداع 20,000$ لمدة 18 شهرًا بعائد 4.85%",
        summary: "Grows to $21,506.08 at maturity ($1,506.08 interest) with a 4.959% effective APY.",
        summaryAr: "تصل عند الاستحقاق إلى 21,506.08$ بفوائد 1,506.08$ وعائد فعلي 4.959%.",
        inputs: { cdPrincipal: 20000, cdAprPct: 4.85, cdMonths: 18, cdFreq: "12", cdTaxPct: 0, cdPenaltyMonths: 3 },
      },
      {
        slug: "fd-36mo-taxed-20pct",
        title: "$50,000 36-Month Deposit (6%, 20% Tax)",
        titleAr: "وديعة ثابتة 50,000$ لمدة 3 سنوات (ضريبة 20%)",
        summary: "Earns $9,780.91 gross interest ($7,824.73 after 20% tax) for a $57,824.73 net payout.",
        summaryAr: "تحقق 9,780.91$ فوائد إجمالية (7,824.73$ صافية بعد ضريبة 20%) بقيمة نهائية 57,824.73$.",
        inputs: { cdPrincipal: 50000, cdAprPct: 6, cdMonths: 36, cdFreq: "4", cdTaxPct: 20, cdPenaltyMonths: 6 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const p = Math.max(100, num(v.cdPrincipal, 20000));
      const apr = Math.max(0.1, Math.min(35, num(v.cdAprPct, 4.85)));
      const months = Math.max(1, Math.min(120, Math.round(num(v.cdMonths, 18))));
      const freq = Math.max(1, Math.round(num(v.cdFreq, 12)));
      const taxPct = Math.max(0, Math.min(50, num(v.cdTaxPct, 0)));
      const penMo = Math.max(0, Math.min(12, num(v.cdPenaltyMonths, 3)));

      const r = apr / 100;
      const years = months / 12;
      const grossMaturity = p * Math.pow(1 + r / freq, freq * years);
      const grossInt = grossMaturity - p;
      const taxAmt = grossInt * (taxPct / 100);
      const netInt = grossInt - taxAmt;
      const netMaturity = p + netInt;
      const apy = (Math.pow(1 + r / freq, freq) - 1) * 100;
      const earlyPenalty = p * r * (penMo / 12);

      const terms = [6, 12, 18, 24, 36, 60];
      return {
        metrics: [
          {
            label: pick(locale, "القيمة الصافية عند الاستحقاق", "Net Maturity Value"),
            value: cur(netMaturity, locale, pref),
            highlight: true,
          },
          {
            label: pick(locale, "صافي الفوائد المكتسبة", "Net Interest Earned"),
            value: cur(netInt, locale, pref),
          },
          {
            label: pick(locale, "إجمالي الفوائد (قبل الضريبة)", "Gross Interest"),
            value: cur(grossInt, locale, pref),
          },
          {
            label: pick(locale, "العائد السنوي الفعلي (APY)", "Effective APY"),
            value: `${fmt(apy, locale, 3)}%`,
          },
          {
            label: pick(locale, "الضريبة المقتطعة", "Tax Deducted"),
            value: cur(taxAmt, locale, pref),
          },
          {
            label: pick(locale, "غرامة الكسر المبكر التقديرية", "Early Penalty Est."),
            value: cur(earlyPenalty, locale, pref),
          },
        ],
        breakdown: [
          { label: "Principal Deposit", value: Number(p.toFixed(0)), color: "#0ea5e9" },
          { label: "Net Interest Earned", value: Number(netInt.toFixed(0)), color: "#10b981" },
          { label: "Interest Tax", value: Number(taxAmt.toFixed(0)), color: "#f97316" },
        ],
        schedule: {
          title: pick(locale, "مقارنة العائد حسب مدة الشهادة", "Maturity Comparison by Term"),
          headers: ["Term", "Gross Maturity", "Gross Interest", "Net Interest"],
          rows: terms.map((m) => {
            const gm = p * Math.pow(1 + r / freq, freq * (m / 12));
            const gi = gm - p;
            const ni = gi * (1 - taxPct / 100);
            return [`${m} mo`, cur(gm, locale, pref), cur(gi, locale, pref), cur(ni, locale, pref)];
          }),
        },
        note: pick(
          locale,
          "تختلف طريقة حساب غرامة الكسر المبكر بين البنوك (عادةً 3–6 أشهر فائدة بسيطة)؛ راجع شروط الشهادة قبل الإيداع.",
          "Early-withdrawal penalties vary by bank (typically 3–6 months of simple interest). Review contract terms before locking funds."
        ),
      };
    },
  },
];
