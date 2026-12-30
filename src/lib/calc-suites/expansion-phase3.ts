import {
  type CalculatorDefinition,
  cur,
  fmt,
  num,
  pct,
} from "@/lib/calc-suites/types";
import { calculateMonthlyMortgagePayment, stepMortgageMonth } from "@/lib/viral/mortgageMath";

export const EXPANSION_PHASE3_CALCULATORS: CalculatorDefinition[] = [
  {
    slug: "net-worth-calculator",
    category: "finance",
    tags: ["trending"],
    featured: true,
    keywords: [
      "net worth calculator",
      "total assets minus liabilities",
      "personal wealth tracker",
      "liquid net worth",
      "debt to asset ratio",
      "balance sheet calculator",
    ],
    name: "Personal Net Worth & Balance Sheet Calculator",
    nameAr: "حاسبة صافي الثروة الشخصية والميزانية المالية",
    description:
      "Calculate total assets, total liabilities, liquid vs. illiquid wealth, and your personal debt-to-asset ratio.",
    descriptionAr:
      "احسب إجمالي الأصول والالتزامات وصافي الثروة السائلة ونسبة الدين إلى الأصول.",
    formula: "Net Worth = Total Assets − Total Liabilities",
    fields: [
      { key: "cashSavings", label: "Cash & High-Yield Savings", labelAr: "النقد والمدخرات البنكية", defaultValue: 20000, min: 0 },
      { key: "retirementInvestments", label: "Investments & Retirement Accounts", labelAr: "الاستثمارات وحسابات التقاعد", defaultValue: 85000, min: 0 },
      { key: "propertyAssets", label: "Real Estate & Vehicles", labelAr: "العقارات والمركبات", defaultValue: 320000, min: 0 },
      { key: "otherAssets", label: "Business & Other Assets", labelAr: "الأعمال والأصول الأخرى", defaultValue: 15000, min: 0 },
      { key: "mortgageDebt", label: "Mortgage & Property Loans", labelAr: "الرهن العقاري وقروض العقار", defaultValue: 240000, min: 0 },
      { key: "studentAutoDebt", label: "Student & Auto Loans", labelAr: "قروض التعليم والسيارة", defaultValue: 18000, min: 0 },
      { key: "creditCardOtherDebt", label: "Credit Cards & Other Debt", labelAr: "بطاقات الائتمان والديون الأخرى", defaultValue: 4000, min: 0 },
    ],
    examples: [
      {
        slug: "balanced-household-net-worth",
        title: "Homeowner Household Balance Sheet",
        titleAr: "الميزانية الشخصية لأسرة مالكة لمنزل",
        summary: "$440,000 in combined cash, investments, and property minus $262,000 in loans.",
        summaryAr: "أصول بقيمة 440,000 مطروحاً منها التزامات بقيمة 262,000.",
        inputs: {
          cashSavings: 20000,
          retirementInvestments: 85000,
          propertyAssets: 320000,
          otherAssets: 15000,
          mortgageDebt: 240000,
          studentAutoDebt: 18000,
          creditCardOtherDebt: 4000,
        },
      },
    ],
    compute: (v, locale, _fx, preferredCurrency) => {
      const cash = Math.max(0, num(v.cashSavings, 20000));
      const inv = Math.max(0, num(v.retirementInvestments, 85000));
      const prop = Math.max(0, num(v.propertyAssets, 320000));
      const otherA = Math.max(0, num(v.otherAssets, 15000));

      const mort = Math.max(0, num(v.mortgageDebt, 240000));
      const studentAuto = Math.max(0, num(v.studentAutoDebt, 18000));
      const cardsOther = Math.max(0, num(v.creditCardOtherDebt, 4000));

      const liquidAssets = cash + inv;
      const totalAssets = liquidAssets + prop + otherA;
      const totalLiabilities = mort + studentAuto + cardsOther;
      const netWorth = totalAssets - totalLiabilities;
      const debtToAssetPct = totalAssets > 0 ? (totalLiabilities / totalAssets) * 100 : 0;

      return {
        metrics: [
          { label: "Total Net Worth", value: cur(netWorth, locale, preferredCurrency), highlight: true },
          { label: "Total Assets", value: cur(totalAssets, locale, preferredCurrency) },
          { label: "Total Liabilities", value: cur(totalLiabilities, locale, preferredCurrency) },
          { label: "Liquid Assets", value: cur(liquidAssets, locale, preferredCurrency) },
          { label: "Debt-to-Asset Ratio", value: pct(debtToAssetPct, locale) },
        ],
        breakdown: [
          { label: "Liquid Investments & Cash", value: liquidAssets, color: "#10b981" },
          { label: "Property & Other Assets", value: prop + otherA, color: "#0ea5e9" },
          { label: "Total Liabilities", value: totalLiabilities, color: "#f43f5e" },
        ],
        schedule: {
          headers: ["Category", "Amount", "Share of Assets"],
          rows: [
            ["Cash & Savings", cur(cash, locale, preferredCurrency), pct(totalAssets > 0 ? (cash / totalAssets) * 100 : 0, locale)],
            ["Investments & Retirement", cur(inv, locale, preferredCurrency), pct(totalAssets > 0 ? (inv / totalAssets) * 100 : 0, locale)],
            ["Real Estate & Vehicles", cur(prop, locale, preferredCurrency), pct(totalAssets > 0 ? (prop / totalAssets) * 100 : 0, locale)],
            ["Total Liabilities", cur(totalLiabilities, locale, preferredCurrency), pct(debtToAssetPct, locale)],
          ],
        },
      };
    },
  },
  {
    slug: "student-loan-payoff",
    category: "finance",
    tags: ["trending"],
    featured: true,
    keywords: [
      "student loan payoff calculator",
      "extra student loan payment",
      "education loan interest saved",
      "student debt payoff date",
      "student loan amortization",
      "loan payoff speed calculator",
    ],
    name: "Student Loan Payoff & Extra Payment Calculator",
    nameAr: "حاسبة سداد القرض الطلابي والدفعات الإضافية",
    description:
      "See how extra monthly student loan payments reduce total interest and shorten your payoff timeline.",
    descriptionAr:
      "احسب أثر الدفعات الشهرية الإضافية على تقليص فوائد القرض الطلابي وتسريع موعد السداد الكامل.",
    formula: "n = −ln(1 − (P × r) / M) ÷ ln(1 + r)",
    fields: [
      { key: "balance", label: "Loan Balance", labelAr: "رصيد القرض الحالي", defaultValue: 32000, min: 1 },
      { key: "apr", label: "Annual Interest Rate (%)", labelAr: "معدل الفائدة السنوي (%)", defaultValue: 5.5, min: 0, max: 30, step: "0.1" },
      { key: "monthlyPayment", label: "Required Monthly Payment", labelAr: "القسط الشهري المطلوب", defaultValue: 380, min: 1 },
      { key: "extraMonthly", label: "Extra Monthly Payment", labelAr: "الدفعة الشهرية الإضافية", defaultValue: 120, min: 0 },
    ],
    examples: [
      {
        slug: "student-loan-extra-120",
        title: "32,000 Student Loan with 120 Extra Monthly",
        titleAr: "قرض طلابي بقيمة 32,000 مع دفعة إضافية 120 شهرياً",
        summary: "Shows years saved and interest avoided by adding 120 per month to a 5.5% loan.",
        summaryAr: "يوضح السنوات والفوائد الموفرة عند إضافة 120 شهرياً لقرض بفائدة 5.5%.",
        inputs: { balance: 32000, apr: 5.5, monthlyPayment: 380, extraMonthly: 120 },
      },
    ],
    compute: (v, locale, _fx, preferredCurrency) => {
      const principal = Math.max(1, num(v.balance, 32000));
      const apr = Math.max(0, Math.min(30, num(v.apr, 5.5)));
      const monthlyRate = apr / 100 / 12;
      const minPIFor40Yr = calculateMonthlyMortgagePayment(principal, apr, 40);
      const basePayment = Math.max(num(v.monthlyPayment, 380), principal * monthlyRate + 5, minPIFor40Yr);
      const extra = Math.max(0, num(v.extraMonthly, 120));

      // Baseline (no extra)
      let balBase = principal;
      let baseInterest = 0;
      let baseMonths = 0;
      while (balBase > 0.01 && baseMonths < 480) {
        baseMonths++;
        const st = stepMortgageMonth(balBase, monthlyRate, basePayment, 0);
        balBase = st.remainingBalance;
        baseInterest += st.interestPaid;
      }

      // Accelerated (with extra)
      let balAcc = principal;
      let accInterest = 0;
      let accMonths = 0;
      const rows: string[][] = [];
      let yearPrincipal = 0;
      let yearInterest = 0;

      while (balAcc > 0.01 && accMonths < 480) {
        accMonths++;
        const st = stepMortgageMonth(balAcc, monthlyRate, basePayment, extra);
        balAcc = st.remainingBalance;
        accInterest += st.interestPaid;
        yearPrincipal += st.principalPaid;
        yearInterest += st.interestPaid;

        if (accMonths % 12 === 0 || balAcc <= 0.01) {
          rows.push([
            fmt(Math.ceil(accMonths / 12), locale, 0),
            cur(yearPrincipal, locale, preferredCurrency),
            cur(yearInterest, locale, preferredCurrency),
            cur(balAcc, locale, preferredCurrency),
          ]);
          yearPrincipal = 0;
          yearInterest = 0;
        }
      }

      const interestSaved = Math.max(0, baseInterest - accInterest);
      const monthsSaved = Math.max(0, baseMonths - accMonths);

      return {
        metrics: [
          { label: "Total Monthly Payment", value: cur(basePayment + extra, locale, preferredCurrency), highlight: true },
          { label: "Payoff Time", value: `${fmt(accMonths / 12, locale, 1)} yrs (${accMonths} mo)` },
          { label: "Time Saved", value: `${monthsSaved} mo` },
          { label: "Interest Saved", value: cur(interestSaved, locale, preferredCurrency) },
          { label: "Total Interest Paid", value: cur(accInterest, locale, preferredCurrency) },
        ],
        breakdown: [
          { label: "Loan Principal", value: principal, color: "#0ea5e9" },
          { label: "Accelerated Interest", value: accInterest, color: "#d97706" },
          { label: "Interest Saved", value: interestSaved, color: "#10b981" },
        ],
        schedule: {
          headers: ["Year", "Principal Paid", "Interest Paid", "Remaining Balance"],
          rows,
        },
      };
    },
  },
];
