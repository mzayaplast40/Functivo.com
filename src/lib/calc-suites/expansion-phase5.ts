import { type CalculatorDefinition, cur, fmt, num, pick } from "@/lib/calc-suites/types";

/**
 * Expansion Series Phase 5 substitute entries (+2 net over N0 = 338 -> 340):
 * Both requested Phase 5 topics (emergency-fund, retirement-fire) already existed
 * in GLOBAL_CALCULATORS and were upgraded in place. These two zero-collision trending tools
 * are added to Finance (+2):
 * 1. high-yield-savings-calculator (category: "finance", tags: ["trending"])
 * 2. down-payment-savings-goal (category: "finance", tags: ["trending"])
 */
export const EXPANSION_PHASE5_CALCULATORS: CalculatorDefinition[] = [
  {
    slug: "high-yield-savings-calculator",
    category: "finance",
    tags: ["trending"],
    featured: true,
    keywords: [
      "high yield savings calculator",
      "hysa interest calculator",
      "hysa vs traditional bank",
      "compound interest savings account",
      "opportunity cost cash savings",
      "after tax savings interest",
    ],
    name: "High-Yield Savings vs. Traditional Bank APY Calculator",
    nameAr: "حاسبة حساب التوفير عالي العائد مقارنة بالبنوك التقليدية",
    description:
      "Compare interest earnings in a High-Yield Savings Account (HYSA) versus a traditional 0.05% checking or savings account, factoring in monthly deposits, daily/monthly compounding, and tax drag.",
    descriptionAr:
      "قارن بين عوائد حساب التوفير عالي العائد وحساب البنك التقليدي، مع احتساب الإيداع الشهري والتراكم المركب والضريبة على الفائدة.",
    formula: "A = P(1 + r/n)^(nt) + PMT × [((1 + r/n)^(nt) − 1) / (r/n)]",
    fields: [
      { key: "deposit", label: "Initial Deposit", labelAr: "الإيداع الأولي", defaultValue: 15000, min: 0 },
      { key: "monthly", label: "Monthly Deposit", labelAr: "الإيداع الشهري", defaultValue: 500, min: 0 },
      { key: "hysaApy", label: "HYSA APY (%)", labelAr: "عائد حساب التوفير العالي (%)", defaultValue: 4.75, min: 0, max: 20, step: "0.05" },
      { key: "tradApy", label: "Traditional Bank APY (%)", labelAr: "عائد البنك التقليدي (%)", defaultValue: 0.05, min: 0, max: 10, step: "0.01" },
      { key: "years", label: "Time Horizon (Years)", labelAr: "المدة (سنوات)", defaultValue: 5, min: 1, max: 30, step: "1" },
      { key: "taxRate", label: "Marginal Tax Rate (%)", labelAr: "نسبة ضريبة الدخل على الفائدة (%)", defaultValue: 22, min: 0, max: 50, step: "1" },
    ],
    examples: [
      {
        slug: "15k-starter-fund",
        title: "$15,000 Emergency Cash over 5 Years",
        titleAr: "15 ألف دولار طوارئ لمدة 5 سنوات",
        summary: "Put $15,000 cash with $500 monthly additions in 4.75% HYSA vs 0.05% traditional bank.",
        summaryAr: "مقارنة 15 ألف دولار مع إضافة 500 شهرياً في حساب 4.75% مقابل 0.05%.",
        inputs: { deposit: 15000, monthly: 500, hysaApy: 4.75, tradApy: 0.05, years: 5, taxRate: 22 },
      },
      {
        slug: "50k-house-fund",
        title: "$50,000 House Fund at 5.0% APY",
        titleAr: "50 ألف دولار دفعة منزل بعائد 5%",
        summary: "See how much extra interest a 5% HYSA earns on a $50k house down payment over 3 years.",
        summaryAr: "شاهد الفائدة الإضافية لمبلغ 50 ألف على مدار 3 سنوات.",
        inputs: { deposit: 50000, monthly: 1000, hysaApy: 5.0, tradApy: 0.03, years: 3, taxRate: 24 },
      },
    ],
    compute(v, locale, _fx, pref) {
      const p = num(v.deposit, 15000);
      const pmt = num(v.monthly, 500);
      const rHysa = num(v.hysaApy, 4.75) / 100 / 12;
      const rTrad = num(v.tradApy, 0.05) / 100 / 12;
      const years = Math.max(1, Math.round(num(v.years, 5)));
      const months = years * 12;
      const taxRate = num(v.taxRate, 22) / 100;

      let balHysa = p;
      let balTrad = p;
      let totalContrib = p;

      for (let m = 1; m <= months; m++) {
        balHysa = balHysa * (1 + rHysa) + pmt;
        balTrad = balTrad * (1 + rTrad) + pmt;
        totalContrib += pmt;
      }

      const grossInterestHysa = balHysa - totalContrib;
      const grossInterestTrad = balTrad - totalContrib;
      const extraPreTax = grossInterestHysa - grossInterestTrad;
      const afterTaxExtra = extraPreTax * (1 - taxRate);

      return {
        metrics: [
          { label: pick(locale, "رصيد التوفير العالي", "HYSA Total Balance"), value: cur(balHysa, locale, pref), highlight: true },
          { label: pick(locale, "الفارق الإضافي", "Extra Interest Earned"), value: cur(extraPreTax, locale, pref) },
          { label: pick(locale, "بعد الضريبة", "After-Tax Benefit"), value: cur(afterTaxExtra, locale, pref) },
          { label: pick(locale, "رصيد البنك التقليدي", "Traditional Balance"), value: cur(balTrad, locale, pref) },
        ],
        breakdown: [
          { label: pick(locale, "أرباح التوفير العالي", "HYSA Interest"), value: grossInterestHysa, color: "#10b981" },
          { label: pick(locale, "أرباح البنك التقليدي", "Traditional Interest"), value: grossInterestTrad, color: "#64748b" },
        ],
      };
    },
  },
  {
    slug: "down-payment-savings-goal",
    category: "finance",
    tags: ["trending"],
    featured: true,
    keywords: [
      "down payment calculator",
      "house down payment savings goal",
      "closing costs estimator",
      "how long to save for a house",
      "20 percent down payment pmi",
      "home buyer cash to close",
    ],
    name: "Home Down Payment & Cash-to-Close Savings Goal",
    nameAr: "حاسبة هدف ادخار الدفعة الأولى لشراء منزل وتكاليف الإغلاق",
    description:
      "Calculate total cash needed for a home purchase including down payment (3% to 20% to avoid PMI) and closing costs, then project exact months and interest earned in high-yield savings to reach your target.",
    descriptionAr:
      "احسب إجمالي المبلغ المطلوب لشراء منزل شاملاً الدفعة الأولى (3% إلى 20%) ورسوم الإغلاق، مع تقدير الأشهر المطلوبة والأرباح التراكمية.",
    formula: "Cash to Close = (Home Price × Down Payment %) + (Home Price × Closing Cost %)",
    fields: [
      { key: "homePrice", label: "Target Home Price", labelAr: "سعر المنزل المستهدف", defaultValue: 425000, min: 10000 },
      { key: "downPaymentPct", label: "Down Payment (%)", labelAr: "نسبة الدفعة الأولى (%)", defaultValue: 20, min: 3, max: 100, step: "1" },
      { key: "closingCostPct", label: "Closing Costs & Fees (%)", labelAr: "رسوم الإغلاق والتوثيق (%)", defaultValue: 3, min: 0, max: 10, step: "0.5" },
      { key: "currentSavings", label: "Current Down Payment Savings", labelAr: "المدخرات المتوفرة حالياً", defaultValue: 25000, min: 0 },
      { key: "monthlySavings", label: "Monthly Savings Pace", labelAr: "الادخار الشهري المخصص", defaultValue: 1400, min: 10 },
      { key: "hysaApy", label: "Savings Account APY (%)", labelAr: "عائد حساب الادخار (%)", defaultValue: 4.5, min: 0, max: 15, step: "0.1" },
    ],
    examples: [
      {
        slug: "400k-starter-20pct",
        title: "$425k Home with 20% Down (No PMI)",
        titleAr: "منزل 425 ألف بدفعة 20% لتجنب التأمين",
        summary: "Target 20% ($85k) down + 3% closing costs ($12.75k) with $1,400 monthly savings.",
        summaryAr: "استهدف دفعة 20% (85 ألف) ورسوم إغلاق 3% بادخار 1,400 شهرياً.",
        inputs: { homePrice: 425000, downPaymentPct: 20, closingCostPct: 3, currentSavings: 25000, monthlySavings: 1400, hysaApy: 4.5 },
      },
      {
        slug: "300k-first-time-5pct",
        title: "$320k First-Time Buyer with 5% Down",
        titleAr: "مشتري لأول مرة لمنزل 320 ألف بدفعة 5%",
        summary: "Low down payment scenario of 5% ($16k) + 3% closing ($9.6k) aiming to buy quickly.",
        summaryAr: "دفعة أولى ميسرة 5% مع 3% رسوم إغلاق لشراء سريع.",
        inputs: { homePrice: 320000, downPaymentPct: 5, closingCostPct: 3, currentSavings: 8000, monthlySavings: 900, hysaApy: 4.5 },
      },
    ],
    compute(v, locale, _fx, pref) {
      const price = num(v.homePrice, 425000);
      const dpPct = num(v.downPaymentPct, 20);
      const ccPct = num(v.closingCostPct, 3);
      const current = num(v.currentSavings, 25000);
      const monthly = Math.max(1, num(v.monthlySavings, 1400));
      const apy = num(v.hysaApy, 4.5) / 100 / 12;

      const downPaymentAmount = price * (dpPct / 100);
      const closingCostAmount = price * (ccPct / 100);
      const totalCashToClose = downPaymentAmount + closingCostAmount;

      let balance = current;
      let months = 0;
      let totalInterestEarned = 0;

      if (current < totalCashToClose) {
        while (balance < totalCashToClose && months < 360) {
          months++;
          const interest = balance * apy;
          totalInterestEarned += interest;
          balance = balance + monthly + interest;
        }
      }

      const yearsToTarget = (months / 12).toFixed(1);

      return {
        metrics: [
          { label: pick(locale, "إجمالي النقد المطلوب للإغلاق", "Total Cash to Close"), value: cur(totalCashToClose, locale, pref), highlight: true },
          { label: pick(locale, "المدة الزمنية للوصول للهدف", "Time to Reach Goal"), value: `${months} Months (~${yearsToTarget} yrs)` },
          { label: pick(locale, "أرباح الفوائد أثناء التوفير", "Interest Earned"), value: cur(totalInterestEarned, locale, pref) },
          { label: pick(locale, "الدفعة الأولى", "Down Payment"), value: cur(downPaymentAmount, locale, pref) },
        ],
        breakdown: [
          { label: pick(locale, "المدخرات المتاحة", "Current Savings"), value: current, color: "#3b82f6" },
          { label: pick(locale, "الفارق المتبقي", "Remaining Gap"), value: Math.max(0, totalCashToClose - current), color: "#64748b" },
        ],
      };
    },
  },
];
