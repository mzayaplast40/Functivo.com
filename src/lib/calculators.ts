import {
  formatLocalizedCurrency,
  formatLocalizedNumber,
  LOCALES,
  type LocaleCode,
} from "@/i18n/translations";
import { EXPANSION_PHASE1_CALCULATORS } from "@/lib/calc-suites/expansion-phase1";
import { EXPANSION_PHASE2_CALCULATORS } from "@/lib/calc-suites/expansion-phase2";
import { EXPANSION_PHASE3_CALCULATORS } from "@/lib/calc-suites/expansion-phase3";
import { EXPANSION_PHASE4_CALCULATORS } from "@/lib/calc-suites/expansion-phase4";
import { EXPANSION_PHASE5_CALCULATORS } from "@/lib/calc-suites/expansion-phase5";
import { EXPANSION_PHASE6_CALCULATORS } from "@/lib/calc-suites/expansion-phase6";
import { EXPANSION_PHASE7_CALCULATORS } from "@/lib/calc-suites/expansion-phase7";
import { EXPANSION_PHASE8_CALCULATORS } from "@/lib/calc-suites/expansion-phase8";
import { EXPANSION_PHASE9_CALCULATORS } from "@/lib/calc-suites/expansion-phase9";
import { EXPANSION_PHASE10_CALCULATORS } from "@/lib/calc-suites/expansion-phase10";
import {
  calculateMonthlyMortgagePayment,
  stepMortgageMonth,
} from "@/lib/viral/mortgageMath";
import {
  ALL_CATEGORIES,
  type BreakdownSegment,
  type CalculatorDefinition,
  type CalculatorField,
  type CalculatorResult,
  type CategoryId,
  type FieldType,
  type ScheduleTable,
  type WorkedExample,
} from "@/lib/calc-suites/types";
import { FINANCE_EXTRA_CALCULATORS } from "@/lib/calc-suites/finance-extra";
import { ENERGY_EXTRA_CALCULATORS } from "@/lib/calc-suites/energy-extra";
import { PUBLISHING_CALCULATORS } from "@/lib/calc-suites/publishing";
import {
  FEET_PER_METER,
  KM_PER_MILE,
  MILES_PER_KM,
  MPG_US_FACTOR,
} from "@/lib/viral/unitConstants";
import { PRACTICAL_CALCULATORS } from "@/lib/calc-suites/practical";
import { TRAVEL_CURRENCY_EXTRA_CALCULATORS } from "@/lib/calc-suites/travel-currency-extra";
import { HEALTH_SCI_TIME_TRENDING_CALCULATORS } from "@/lib/calc-suites/health-sci-time-trending";
import { TECH_CALCULATORS } from "@/lib/calc-suites/tech";
import { EDUCATION_CALCULATORS } from "@/lib/calc-suites/education";
import { DATETIME_EXTRA_CALCULATORS } from "@/lib/calc-suites/datetime-extra";
import { ECOMMERCE_CALCULATORS } from "@/lib/calc-suites/ecommerce";
import { TRENDING_EXTRA_CALCULATORS } from "@/lib/calc-suites/trending-extra";
import { WORLD_TOP_CALCULATORS } from "@/lib/calc-suites/world-top";
import { CONSTRUCTION_EXTRA_CALCULATORS } from "@/lib/calc-suites/construction-extra";
import { HEALTH_EXTRA_CALCULATORS } from "@/lib/calc-suites/health-extra";
import { HEALTH_STAGE1_CALCULATORS } from "@/lib/calc-suites/health-stage1";
import { HEALTH_STAGE2_CALCULATORS } from "@/lib/calc-suites/health-stage2";
import { HEALTH_STAGE3_CALCULATORS } from "@/lib/calc-suites/health-stage3";
import { HEALTH_STAGE4_CALCULATORS } from "@/lib/calc-suites/health-stage4";
import { HEALTH_STAGE5_CALCULATORS } from "@/lib/calc-suites/health-stage5";
import { HEALTH_STAGE6_CALCULATORS } from "@/lib/calc-suites/health-stage6";
import { HEALTH_STAGE7_CALCULATORS } from "@/lib/calc-suites/health-stage7";
import { HEALTH_STAGE8_CALCULATORS } from "@/lib/calc-suites/health-stage8";
import { HEALTH_STAGE9_CALCULATORS } from "@/lib/calc-suites/health-stage9";
import { HEALTH_STAGE10_CALCULATORS } from "@/lib/calc-suites/health-stage10";
import { HEALTH_STAGE11_CALCULATORS } from "@/lib/calc-suites/health-stage11";
import { HEALTH_STAGE12_CALCULATORS } from "@/lib/calc-suites/health-stage12";
import { HEALTH_STAGE13_CALCULATORS } from "@/lib/calc-suites/health-stage13";
import { TECH_EXTRA_CALCULATORS } from "@/lib/calc-suites/tech-extra";
import { CURRENCY_EXTRA_CALCULATORS } from "@/lib/calc-suites/currency-extra";
import { PHASE5_EXTRA_CALCULATORS } from "@/lib/calc-suites/phase5-extra";
import { TRAVEL_TECH_EXTRA_CALCULATORS } from "@/lib/calc-suites/travel-tech-extra";
import { FINAL_EXTRA_CALCULATORS } from "@/lib/calc-suites/final-extra";
import { PHASE2_EXTRA_CALCULATORS } from "@/lib/calc-suites/phase2-extra";
import { GLOBAL_DEMAND_EXTRA_CALCULATORS } from "@/lib/calc-suites/global-demand-extra";
import { TOP_DEMAND_BATCH2_CALCULATORS } from "@/lib/calc-suites/top-demand-batch2";
import { TOP_DEMAND_BATCH3_CALCULATORS } from "@/lib/calc-suites/top-demand-batch3";
import { TOP_DEMAND_BATCH4_CALCULATORS } from "@/lib/calc-suites/top-demand-batch4";
import { TOP_DEMAND_BATCH5_CALCULATORS } from "@/lib/calc-suites/top-demand-batch5";
import { TOP_DEMAND_BATCH6_CALCULATORS } from "@/lib/calc-suites/top-demand-batch6";
import { TOP_DEMAND_BATCH7_CALCULATORS } from "@/lib/calc-suites/top-demand-batch7";
import { TOP_DEMAND_BATCH8_CALCULATORS } from "@/lib/calc-suites/top-demand-batch8";
import { TOP_DEMAND_BATCH9_CALCULATORS } from "@/lib/calc-suites/top-demand-batch9";
import { TOP_DEMAND_BATCH10_CALCULATORS } from "@/lib/calc-suites/top-demand-batch10";
import { TOP_DEMAND_BATCH11_CALCULATORS } from "@/lib/calc-suites/top-demand-batch11";
import { TOP_DEMAND_BATCH12_CALCULATORS } from "@/lib/calc-suites/top-demand-batch12";
import { TOP_DEMAND_BATCH13_CALCULATORS } from "@/lib/calc-suites/top-demand-batch13";
import { TOP_DEMAND_BATCH14_CALCULATORS } from "@/lib/calc-suites/top-demand-batch14";
import { TOP_DEMAND_BATCH15_CALCULATORS } from "@/lib/calc-suites/top-demand-batch15";
import { TOP_DEMAND_BATCH16_CALCULATORS } from "@/lib/calc-suites/top-demand-batch16";
import { TOP_DEMAND_BATCH17_CALCULATORS } from "@/lib/calc-suites/top-demand-batch17";
import { TOP_DEMAND_BATCH18_CALCULATORS } from "@/lib/calc-suites/top-demand-batch18";
import { FIRE_FLAGSHIP_CALCULATORS } from "@/lib/calc-suites/fire-flagship";
import { LOAN_FLAGSHIP_CALCULATORS } from "@/lib/calc-suites/loan-flagship";
import { TDEE_FLAGSHIP_CALCULATORS } from "@/lib/calc-suites/tdee-flagship";
import { ECOMMERCE_FLAGSHIP_CALCULATORS } from "@/lib/calc-suites/ecommerce-flagship";

export {
  ALL_CATEGORIES,
  type BreakdownSegment,
  type CalculatorDefinition,
  type CalculatorField,
  type CalculatorResult,
  type CategoryId,
  type FieldType,
  type ScheduleTable,
  type WorkedExample,
};

function num(v: string | number | undefined, fallback = 0): number {
  if (typeof v === "number") return Number.isFinite(v) ? v : fallback;
  if (typeof v === "string") {
    const parsed = Number(v);
    return Number.isFinite(parsed) ? parsed : fallback;
  }
  return fallback;
}

function factorial(n: number): number {
  const k = Math.floor(n);
  if (k < 0 || k > 170) return NaN;
  let acc = 1;
  for (let i = 2; i <= k; i++) acc *= i;
  return acc;
}

function combination(n: number, r: number): number {
  const ni = Math.floor(n);
  const ri = Math.floor(r);
  if (ni < 0 || ri < 0 || ri > ni || ni > 170) return NaN;
  return factorial(ni) / (factorial(ri) * factorial(ni - ri));
}

function computeIrr(cashFlows: number[]): number | null {
  if (cashFlows.length < 2) return null;
  let rate = 0.1;
  for (let iter = 0; iter < 60; iter++) {
    let npv = 0;
    let dNpv = 0;
    for (let t = 0; t < cashFlows.length; t++) {
      const denom = Math.pow(1 + rate, t);
      if (!Number.isFinite(denom) || denom === 0) return null;
      npv += cashFlows[t] / denom;
      if (t > 0) dNpv -= (t * cashFlows[t]) / Math.pow(1 + rate, t + 1);
    }
    if (Math.abs(npv) < 1e-6) return rate;
    if (Math.abs(dNpv) < 1e-9) break;
    const next = rate - npv / dNpv;
    if (next <= -0.99 || !Number.isFinite(next)) break;
    rate = next;
  }
  return null;
}

const CORE_CALCULATORS: CalculatorDefinition[] = [
  {
    slug: "compound-interest",
    category: "finance",
    name: "Compound Interest & Inflation Growth",
    description:
      "Project investment balances with monthly contributions, inflation adjustment, and an annual growth schedule.",
    formula: "FV = P(1+r/n)^(nt) + PMT × [((1+r/n)^(nt) - 1)/(r/n)]",
    fields: [
      { key: "principal", label: "Initial Principal", defaultValue: 10000, min: 0 },
      { key: "monthly", label: "Monthly Contribution", defaultValue: 300, min: 0 },
      { key: "rate", label: "Annual Return (%)", defaultValue: 8, step: "0.1" },
      { key: "inflation", label: "Expected Inflation (%)", defaultValue: 2.5, step: "0.1" },
      { key: "years", label: "Horizon (Years)", defaultValue: 15, min: 1 },
    ],
    examples: [
      {
        slug: "starter-portfolio-15y",
        title: "$10,000 Starter Portfolio Over 15 Years",
        summary: "Steady $300/month contributions at 8% nominal return and 2.5% inflation.",
        inputs: { principal: 10000, monthly: 300, rate: 8, inflation: 2.5, years: 15 },
      },
      {
        slug: "long-term-wealth-25y",
        title: "$25,000 Long-Term Wealth Over 25 Years",
        summary: "$500/month invested over 25 years illustrating exponential compounding.",
        inputs: { principal: 25000, monthly: 500, rate: 7.5, inflation: 2.5, years: 25 },
      },
    ],
    compute: (v, locale, _fx, preferredCurrency) => {
      const p = Math.max(0, num(v.principal, 10000));
      const m = Math.max(0, num(v.monthly, 300));
      const annualRate = num(v.rate, 8) / 100;
      const inflation = num(v.inflation, 2.5) / 100;
      const years = Math.min(50, Math.max(1, Math.round(num(v.years, 15))));
      const r = annualRate / 12;

      let balance = p;
      let contributed = p;
      const rows: string[][] = [];

      for (let y = 1; y <= years; y++) {
        for (let mo = 0; mo < 12; mo++) {
          balance = balance * (1 + r) + m;
          contributed += m;
        }
        const realVal = balance / Math.pow(1 + inflation, y);
        rows.push([
          String(y),
          formatLocalizedCurrency(contributed, locale, preferredCurrency),
          formatLocalizedCurrency(balance - contributed, locale, preferredCurrency),
          formatLocalizedCurrency(balance, locale, preferredCurrency),
          formatLocalizedCurrency(realVal, locale, preferredCurrency),
        ]);
      }

      const interest = Math.max(0, balance - contributed);
      const realFinal = balance / Math.pow(1 + inflation, years);

      return {
        metrics: [
          { label: "Nominal Balance", value: formatLocalizedCurrency(balance, locale, preferredCurrency), highlight: true },
          { label: "Inflation-Adjusted Value", value: formatLocalizedCurrency(realFinal, locale, preferredCurrency) },
          { label: "Total Contributed", value: formatLocalizedCurrency(contributed, locale, preferredCurrency) },
          { label: "Compound Interest", value: formatLocalizedCurrency(interest, locale, preferredCurrency) },
        ],
        breakdown: [
          { label: "Initial Principal", value: p, color: "#0ea5e9" },
          { label: "Contributions", value: contributed - p, color: "#6366f1" },
          { label: "Interest Earned", value: interest, color: "#d97706" },
        ],
        schedule: {
          headers: ["Year", "Contributed", "Interest", "Balance", "Real Value"],
          rows,
        },
      };
    },
  },
  {
    slug: "mortgage-amortization",
    category: "finance",
    name: "Mortgage & Extra Payment Amortization",
    description:
      "Calculate monthly amortized payment, interest saved from extra monthly principal, and yearly payoff schedule.",
    formula: "M = P[r(1+r)^n]/[(1+r)^n - 1]",
    fields: [
      { key: "loan", label: "Loan Amount", defaultValue: 300000, min: 1 },
      { key: "apr", label: "Annual Interest (%)", defaultValue: 5.75, step: "0.05" },
      { key: "years", label: "Loan Term (Years)", defaultValue: 30, min: 1 },
      { key: "extra", label: "Extra Monthly Payment", defaultValue: 200, min: 0 },
    ],
    examples: [
      {
        slug: "home-loan-300k",
        title: "300,000 Mortgage with 200/mo Extra Principal",
        summary: "Shows years shaved off a 30-year mortgage by adding extra monthly principal.",
        inputs: { loan: 300000, apr: 5.75, years: 30, extra: 200 },
      },
    ],
    compute: (v, locale, _fx, preferredCurrency) => {
      const p = Math.max(1, num(v.loan, 300000));
      const apr = Math.max(0, num(v.apr, 5.75));
      const r = apr / 100 / 12;
      const years = Math.min(40, Math.max(1, Math.round(num(v.years, 30))));
      const extra = Math.max(0, num(v.extra, 0));
      const n = years * 12;

      const baseMonthly = calculateMonthlyMortgagePayment(p, apr, years);
      const baseTotalInterest = baseMonthly * n - p;

      let bal = p;
      let totalInterestWithExtra = 0;
      let months = 0;
      const rows: string[][] = [];
      let yearInterest = 0;
      let yearPrincipal = 0;

      while (bal > 0.01 && months < n + 12) {
        months++;
        const step = stepMortgageMonth(bal, r, baseMonthly, extra);
        bal = step.remainingBalance;
        totalInterestWithExtra += step.interestPaid;
        yearInterest += step.interestPaid;
        yearPrincipal += step.principalPaid;

        if (months % 12 === 0 || bal <= 0.01) {
          rows.push([
            String(Math.ceil(months / 12)),
            formatLocalizedCurrency(yearPrincipal, locale, preferredCurrency),
            formatLocalizedCurrency(yearInterest, locale, preferredCurrency),
            formatLocalizedCurrency(bal, locale, preferredCurrency),
          ]);
          yearInterest = 0;
          yearPrincipal = 0;
        }
      }

      const savedInterest = Math.max(0, baseTotalInterest - totalInterestWithExtra);
      return {
        metrics: [
          { label: "Base Monthly Payment", value: formatLocalizedCurrency(baseMonthly, locale, preferredCurrency), highlight: true },
          { label: "Payoff Time", value: `${(months / 12).toFixed(1)} yrs (${months} mo)` },
          { label: "Total Interest", value: formatLocalizedCurrency(totalInterestWithExtra, locale, preferredCurrency) },
          { label: "Interest Saved", value: formatLocalizedCurrency(savedInterest, locale, preferredCurrency) },
        ],
        breakdown: [
          { label: "Loan Principal", value: p, color: "#0ea5e9" },
          { label: "Interest Paid", value: totalInterestWithExtra, color: "#d97706" },
        ],
        schedule: {
          headers: ["Year", "Principal Paid", "Interest Paid", "Remaining Balance"],
          rows,
        },
      };
    },
  },
  {
    slug: "npv-irr",
    category: "finance",
    name: "NPV & IRR Investment Analyzer",
    description:
      "Evaluate project cash flows using Net Present Value (NPV), Internal Rate of Return (IRR), and Payback Period.",
    formula: "NPV = Σ CF_t / (1 + r)^t ; IRR satisfies NPV(IRR) = 0",
    fields: [
      { key: "discount", label: "Discount Rate / WACC (%)", defaultValue: 10, step: "0.25" },
      { key: "cashflows", label: "Cash Flows (comma-separated, Year 0..N)", type: "text", defaultValue: "-50000, 14000, 16000, 18000, 20000, 22000" },
    ],
    examples: [
      {
        slug: "saas-expansion-npv",
        title: "50,000 Expansion Cash Flow Evaluation",
        summary: "Five-year positive cash flow stream evaluated at a 10% hurdle rate.",
        inputs: { discount: 10, cashflows: "-50000, 14000, 16000, 18000, 20000, 22000" },
      },
    ],
    compute: (v, locale, _fx, preferredCurrency) => {
      const rate = num(v.discount, 10) / 100;
      const rawList = String(v.cashflows || "-50000, 15000, 20000, 25000")
        .split(/[,\s;]+/)
        .map((s) => Number(s.trim()))
        .filter((n) => Number.isFinite(n));
      const flows = rawList.length >= 2 ? rawList : [-50000, 15000, 20000, 25000];

      let npv = 0;
      let cumulative = 0;
      let paybackYear: string = "Not recovered";
      const rows: string[][] = [];

      flows.forEach((cf, t) => {
        const pv = cf / Math.pow(1 + rate, t);
        npv += pv;
        const prevCum = cumulative;
        cumulative += cf;
        if (t > 0 && prevCum < 0 && cumulative >= 0 && paybackYear === "Not recovered") {
          const frac = Math.abs(prevCum) / Math.max(1e-9, cf);
          paybackYear = `${(t - 1 + frac).toFixed(2)} yrs`;
        }
        rows.push([
          `Year ${t}`,
          formatLocalizedCurrency(cf, locale, preferredCurrency),
          formatLocalizedCurrency(pv, locale, preferredCurrency),
          formatLocalizedCurrency(cumulative, locale, preferredCurrency),
        ]);
      });

      const irr = computeIrr(flows);
      const totalInflow = flows.slice(1).reduce((a, b) => a + b, 0);

      return {
        metrics: [
          { label: "Net Present Value (NPV)", value: formatLocalizedCurrency(npv, locale, preferredCurrency), highlight: true },
          { label: "Internal Rate of Return (IRR)", value: irr === null ? "N/A" : `${(irr * 100).toFixed(2)}%` },
          { label: "Undiscounted Payback", value: paybackYear },
          { label: "Net Cash Surplus", value: formatLocalizedCurrency(cumulative, locale, preferredCurrency) },
        ],
        breakdown: [
          { label: "Initial Outlay", value: Math.abs(Math.min(0, flows[0])), color: "#64748b" },
          { label: "Total Inflows", value: Math.max(0, totalInflow), color: "#16a34a" },
        ],
        schedule: {
          headers: ["Period", "Cash Flow", "Present Value", "Cumulative Cash"],
          rows,
        },
      };
    },
  },
  {
    slug: "retirement-fire",
    category: "finance",
    tags: ["trending"],
    featured: true,
    name: "Retirement / 401(k) & FIRE Planner",
    description:
      "Calculate your Financial Independence target using a Safe Withdrawal Rate and project years until retirement.",
    formula: "FIRE Target = Annual Expenses / SWR",
    fields: [
      { key: "expenses", label: "Annual Retirement Expenses", defaultValue: 48000, min: 1 },
      { key: "swr", label: "Safe Withdrawal Rate (%)", defaultValue: 4, step: "0.1", min: 1 },
      { key: "current", label: "Current Invested Assets", defaultValue: 75000, min: 0 },
      { key: "monthly", label: "Monthly Savings", defaultValue: 1800, min: 0 },
      { key: "returnPct", label: "Real Annual Return (%)", defaultValue: 6, step: "0.1" },
    ],
    examples: [
      {
        slug: "fire-4pct-rule",
        title: "4% Rule Financial Independence Plan",
        summary: "48,000 annual spending target with 1,800 monthly savings at 6% real return.",
        inputs: { expenses: 48000, swr: 4, current: 75000, monthly: 1800, returnPct: 6 },
      },
    ],
    compute: (v, locale, _fx, preferredCurrency) => {
      const expenses = Math.max(1, num(v.expenses, 48000));
      const swr = Math.max(0.5, num(v.swr, 4)) / 100;
      const target = expenses / swr;
      let bal = Math.max(0, num(v.current, 75000));
      const monthly = Math.max(0, num(v.monthly, 1800));
      const r = num(v.returnPct, 6) / 100 / 12;

      let months = 0;
      while (bal < target && months < 720) {
        bal = bal * (1 + r) + monthly;
        months++;
      }

      const progressPct = Math.min(100, (num(v.current, 75000) / target) * 100);
      return {
        metrics: [
          { label: "FIRE Target Corpus", value: formatLocalizedCurrency(target, locale, preferredCurrency), highlight: true },
          { label: "Years to FIRE", value: bal >= target ? `${(months / 12).toFixed(1)} yrs` : "> 60 yrs" },
          { label: "Current Progress", value: `${progressPct.toFixed(1)}%` },
          { label: "Monthly Safe Income", value: formatLocalizedCurrency(expenses / 12, locale, preferredCurrency) },
        ],
        breakdown: [
          { label: "Funded Today", value: Math.min(target, num(v.current, 75000)), color: "#16a34a" },
          { label: "Remaining Gap", value: Math.max(0, target - num(v.current, 75000)), color: "#334155" },
        ],
      };
    },
  },
  {
    slug: "global-vat-gst",
    category: "finance",
    name: "Global VAT / GST Tax Calculator",
    description:
      "Add or reverse-extract VAT, GST, or Sales Tax for international pricing and invoicing.",
    formula: "Gross = Net × (1 + Tax%) ; Net = Gross / (1 + Tax%)",
    fields: [
      { key: "amount", label: "Amount", defaultValue: 1000, min: 0 },
      { key: "rate", label: "Tax Rate (%)", defaultValue: 15, step: "0.5", min: 0 },
      {
        key: "mode",
        label: "Calculation Mode",
        type: "select",
        defaultValue: "add",
        options: [
          { value: "add", label: "Add Tax (Net → Gross)" },
          { value: "extract", label: "Extract Tax (Gross → Net)" },
        ],
      },
    ],
    examples: [
      {
        slug: "saudi-vat-15",
        title: "15% VAT Price Breakdown",
        summary: "Adding or extracting 15% VAT on a 1,000 invoice.",
        inputs: { amount: 1000, rate: 15, mode: "add" },
      },
    ],
    compute: (v, locale, _fx, preferredCurrency) => {
      const amount = Math.max(0, num(v.amount, 1000));
      const rate = Math.max(0, num(v.rate, 15)) / 100;
      const isExtract = v.mode === "extract";
      const net = isExtract ? amount / (1 + rate) : amount;
      const tax = isExtract ? amount - net : amount * rate;
      const gross = isExtract ? amount : net + tax;

      return {
        metrics: [
          { label: "Gross Total", value: formatLocalizedCurrency(gross, locale, preferredCurrency), highlight: true },
          { label: "Net Price (Excl. Tax)", value: formatLocalizedCurrency(net, locale, preferredCurrency) },
          { label: "Tax Amount", value: formatLocalizedCurrency(tax, locale, preferredCurrency) },
        ],
        breakdown: [
          { label: "Net Value", value: net, color: "#0ea5e9" },
          { label: "VAT / GST", value: tax, color: "#d97706" },
        ],
      };
    },
  },
  {
    slug: "progressive-income-tax",
    category: "finance",
    name: "Progressive Income Tax Estimator",
    description:
      "Compute take-home pay, effective tax rate, and marginal bracket across customizable progressive tiers.",
    formula: "Effective Rate = Total Tax / Gross Income",
    fields: [
      { key: "income", label: "Annual Gross Income", defaultValue: 85000, min: 0 },
      { key: "deduction", label: "Standard Deduction", defaultValue: 14000, min: 0 },
      { key: "lowRate", label: "Tier 1 Rate (% up to 40k taxable)", defaultValue: 12, step: "0.5" },
      { key: "midRate", label: "Tier 2 Rate (% 40k–100k)", defaultValue: 22, step: "0.5" },
      { key: "topRate", label: "Tier 3 Rate (% above 100k)", defaultValue: 32, step: "0.5" },
    ],
    examples: [
      {
        slug: "salary-85k-estimate",
        title: "85,000 Annual Salary Tax Estimate",
        summary: "Three-tier progressive calculation after 14,000 deduction.",
        inputs: { income: 85000, deduction: 14000, lowRate: 12, midRate: 22, topRate: 32 },
      },
    ],
    compute: (v, locale, _fx, preferredCurrency) => {
      const income = Math.max(0, num(v.income, 85000));
      const ded = Math.max(0, num(v.deduction, 14000));
      const taxable = Math.max(0, income - ded);
      const r1 = Math.max(0, num(v.lowRate, 12)) / 100;
      const r2 = Math.max(0, num(v.midRate, 22)) / 100;
      const r3 = Math.max(0, num(v.topRate, 32)) / 100;

      const t1 = Math.min(taxable, 40000) * r1;
      const t2 = Math.max(0, Math.min(taxable, 100000) - 40000) * r2;
      const t3 = Math.max(0, taxable - 100000) * r3;
      const totalTax = t1 + t2 + t3;
      const net = income - totalTax;
      const eff = income > 0 ? (totalTax / income) * 100 : 0;

      return {
        metrics: [
          { label: "Annual Net Income", value: formatLocalizedCurrency(net, locale, preferredCurrency), highlight: true },
          { label: "Monthly Take-Home", value: formatLocalizedCurrency(net / 12, locale, preferredCurrency) },
          { label: "Estimated Tax", value: formatLocalizedCurrency(totalTax, locale, preferredCurrency) },
          { label: "Effective Tax Rate", value: `${eff.toFixed(2)}%` },
        ],
        breakdown: [
          { label: "Net Take-Home", value: net, color: "#16a34a" },
          { label: "Total Tax", value: totalTax, color: "#dc2626" },
        ],
      };
    },
  },
  {
    slug: "currency-converter",
    category: "currency",
    name: "Global Currency & Bank Spread Converter",
    description:
      "Convert between 45+ world currencies with live reference rates and transparent transfer/spread fee impact.",
    formula: "Net Converted = (Amount × MidRate) × (1 - Spread%)",
    fields: [
      { key: "amount", label: "Amount to Convert", defaultValue: 1000, min: 0 },
      {
        key: "from",
        label: "From Currency",
        type: "select",
        defaultValue: "USD",
        options: [
          "USD", "EUR", "GBP", "SAR", "AED", "EGP", "KWD", "QAR", "JOD", "MAD",
          "JPY", "CNY", "HKD", "TWD", "INR", "BRL", "TRY", "RUB", "CAD", "AUD",
          "CHF", "SGD", "NZD", "ZAR", "NGN", "MXN", "ARS", "COP", "CLP", "KRW",
          "IDR", "MYR", "THB", "VND", "PHP", "PKR", "BDT", "PLN", "SEK", "NOK",
          "DKK", "CZK", "HUF", "RON", "UAH", "KES",
        ].map((c) => ({ value: c, label: c })),
      },
      {
        key: "to",
        label: "To Currency",
        type: "select",
        defaultValue: "EUR",
        options: [
          "EUR", "USD", "GBP", "SAR", "AED", "EGP", "KWD", "QAR", "JOD", "MAD",
          "JPY", "CNY", "HKD", "TWD", "INR", "BRL", "TRY", "RUB", "CAD", "AUD",
          "CHF", "SGD", "NZD", "ZAR", "NGN", "MXN", "ARS", "COP", "CLP", "KRW",
          "IDR", "MYR", "THB", "VND", "PHP", "PKR", "BDT", "PLN", "SEK", "NOK",
          "DKK", "CZK", "HUF", "RON", "UAH", "KES",
        ].map((c) => ({ value: c, label: c })),
      },
      { key: "spreadPct", label: "Provider Spread / Fee (%)", defaultValue: 0.5, step: "0.1", min: 0 },
    ],
    examples: [
      {
        slug: "usd-to-eur-1000",
        title: "1,000 USD to EUR with 0.5% Transfer Spread",
        summary: "Compares mid-market value against net received after transfer spread.",
        inputs: { amount: 1000, from: "USD", to: "EUR", spreadPct: 0.5 },
      },
    ],
    compute: (v, locale, fxRates, preferredCurrency) => {
      const amount = Math.max(0, num(v.amount, 1000));
      const from = String(v.from || "USD");
      const to = String(v.to || preferredCurrency || "EUR");
      const spread = Math.max(0, num(v.spreadPct, 0.5)) / 100;
      const rates = fxRates || {
        USD: 1, EUR: 0.92, GBP: 0.79, SAR: 3.75, AED: 3.6725, EGP: 49.5, KWD: 0.307,
        QAR: 3.64, JOD: 0.709, MAD: 9.85, JPY: 153.2, CNY: 7.24, HKD: 7.78, TWD: 32.4,
        INR: 84.4, BRL: 5.78, TRY: 34.8, RUB: 98.5, CAD: 1.39, AUD: 1.53, CHF: 0.88,
        SGD: 1.34, NZD: 1.68, ZAR: 18.1, NGN: 1650, MXN: 20.2, ARS: 1015, COP: 4380,
        CLP: 975, KRW: 1410, IDR: 15850, MYR: 4.44, THB: 34.3, VND: 25400, PHP: 58.6,
        PKR: 278, BDT: 119.5, PLN: 4.06, SEK: 10.9, NOK: 11.05, DKK: 6.86, CZK: 23.4,
        HUF: 386, RON: 4.58, UAH: 41.5, KES: 129,
      };

      const fromRate = rates[from] || 1;
      const toRate = rates[to] || 1;
      const midRate = toRate / fromRate;
      const grossTarget = amount * midRate;
      const feeCost = grossTarget * spread;
      const netTarget = grossTarget - feeCost;

      return {
        metrics: [
          { label: `Net Received (${to})`, value: formatLocalizedCurrency(netTarget, locale, to), highlight: true },
          { label: "Mid-Market Rate", value: `1 ${from} = ${midRate.toFixed(4)} ${to}` },
          { label: `Mid-Market Value (${to})`, value: formatLocalizedCurrency(grossTarget, locale, to) },
          { label: `Fee / Spread Cost (${to})`, value: formatLocalizedCurrency(feeCost, locale, to) },
        ],
      };
    },
  },
  {
    slug: "forex-pip-position",
    category: "currency",
    name: "Forex Position Size, Pip Value & Margin",
    description:
      "Calculate risk-controlled forex lot sizes, pip values, and required broker margin by leverage.",
    formula: "Lots = (Balance × Risk%) / (StopLoss × PipValuePerLot)",
    fields: [
      { key: "balance", label: "Account Equity", defaultValue: 10000, min: 1 },
      { key: "riskPct", label: "Risk per Trade (%)", defaultValue: 1, step: "0.1" },
      { key: "stopLoss", label: "Stop Loss (Pips)", defaultValue: 25, min: 1 },
      { key: "leverage", label: "Leverage (e.g. 30 for 1:30)", defaultValue: 30, min: 1 },
    ],
    examples: [
      {
        slug: "risk-1pct-25pips",
        title: "1% Account Risk on 25-Pip Stop Loss",
        summary: "Sizing a trade on a 10,000 account with 1:30 leverage.",
        inputs: { balance: 10000, riskPct: 1, stopLoss: 25, leverage: 30 },
      },
    ],
    compute: (v, locale) => {
      const bal = Math.max(1, num(v.balance, 10000));
      const riskAmt = (bal * Math.max(0.05, num(v.riskPct, 1))) / 100;
      const sl = Math.max(1, num(v.stopLoss, 25));
      const lev = Math.max(1, num(v.leverage, 30));

      const pipVal = riskAmt / sl;
      const lots = pipVal / 10;
      const units = Math.round(lots * 100000);
      const margin = units / lev;

      return {
        metrics: [
          { label: "Recommended Lot Size", value: `${lots.toFixed(2)} lots`, highlight: true },
          { label: "Contract Units", value: formatLocalizedNumber(units, locale, 0) },
          { label: "Max Risk Amount", value: formatLocalizedCurrency(riskAmt, locale, "USD") },
          { label: "Margin Required (1:N)", value: formatLocalizedCurrency(margin, locale, "USD") },
        ],
      };
    },
  },
  {
    slug: "scientific-functions",
    category: "scientific",
    name: "Scientific & Trigonometric Functions",
    description:
      "Compute trigonometric, hyperbolic, logarithmic, exponential, and combinatorial values in Degrees or Radians.",
    formula: "sin(x), cos(x), tan(x), ln(x), log10(x), n!, nCr",
    fields: [
      { key: "x", label: "Primary Value (x)", defaultValue: 45, step: "any" },
      { key: "r", label: "Second Parameter (r for nCr / base)", defaultValue: 5, min: 0 },
      {
        key: "angleUnit",
        label: "Angle Mode",
        type: "select",
        defaultValue: "deg",
        options: [
          { value: "deg", label: "Degrees (°)" },
          { value: "rad", label: "Radians (rad)" },
        ],
      },
    ],
    examples: [
      {
        slug: "trig-45-deg",
        title: "45° Trigonometric & Log Reference",
        summary: "Evaluates sine, cosine, tangent, and logarithms for x=45.",
        inputs: { x: 45, r: 5, angleUnit: "deg" },
      },
    ],
    compute: (v, locale) => {
      const x = num(v.x, 45);
      const r = Math.max(0, num(v.r, 5));
      const rad = v.angleUnit === "rad" ? x : (x * Math.PI) / 180;
      const comb = combination(Math.min(170, Math.max(0, x)), r);

      return {
        metrics: [
          { label: "sin(x) / cos(x)", value: `${Math.sin(rad).toFixed(6)} / ${Math.cos(rad).toFixed(6)}`, highlight: true },
          { label: "tan(x)", value: Math.abs(Math.cos(rad)) < 1e-12 ? "Undefined" : Math.tan(rad).toFixed(6) },
          { label: "ln(x) / log10(x)", value: x > 0 ? `${Math.log(x).toFixed(6)} / ${Math.log10(x).toFixed(6)}` : "x ≤ 0" },
          { label: "sinh(x) / cosh(x)", value: `${Math.sinh(rad).toFixed(4)} / ${Math.cosh(rad).toFixed(4)}` },
          { label: "nCr (floor(x) C r)", value: Number.isFinite(comb) ? formatLocalizedNumber(comb, locale, 0) : "Out of range" },
        ],
      };
    },
  },
  {
    slug: "statistics-normal",
    category: "scientific",
    name: "Statistics & Standard Deviation Analyzer",
    description:
      "Compute sample & population mean, median, variance, standard deviation, and Z-score from any dataset.",
    formula: "σ = √[ Σ(x_i - μ)² / N ] ; s = √[ Σ(x_i - x̄)² / (N - 1) ]",
    fields: [
      { key: "dataset", label: "Numbers (comma-separated)", type: "text", defaultValue: "12, 15, 18, 22, 24, 24, 30, 35" },
      { key: "probe", label: "Value for Z-Score", defaultValue: 24, step: "any" },
    ],
    examples: [
      {
        slug: "sample-distribution",
        title: "Sample 8-Point Dataset Statistics",
        summary: "Mean, median, sample standard deviation, and Z-score for 24.",
        inputs: { dataset: "12, 15, 18, 22, 24, 24, 30, 35", probe: 24 },
      },
    ],
    compute: (v, locale) => {
      const nums = String(v.dataset || "10, 20, 30")
        .split(/[,\s;]+/)
        .map((s) => Number(s.trim()))
        .filter((n) => Number.isFinite(n))
        .sort((a, b) => a - b);

      const data = nums.length > 0 ? nums : [10, 20, 30];
      const n = data.length;
      const mean = data.reduce((a, b) => a + b, 0) / n;
      const median = n % 2 === 1 ? data[(n - 1) / 2] : (data[n / 2 - 1] + data[n / 2]) / 2;
      const sqDiff = data.reduce((acc, x) => acc + Math.pow(x - mean, 2), 0);
      const popStd = Math.sqrt(sqDiff / n);
      const sampStd = n > 1 ? Math.sqrt(sqDiff / (n - 1)) : 0;
      const z = popStd > 0 ? (num(v.probe, mean) - mean) / popStd : 0;

      return {
        metrics: [
          { label: "Mean (Average)", value: formatLocalizedNumber(mean, locale, 4), highlight: true },
          { label: "Median", value: formatLocalizedNumber(median, locale, 4) },
          { label: "Std Dev (Sample / Pop)", value: `${sampStd.toFixed(4)} / ${popStd.toFixed(4)}` },
          { label: "Min / Max / Count", value: `${data[0]} / ${data[n - 1]} (N=${n})` },
          { label: "Z-Score of Probe", value: z.toFixed(3) },
        ],
      };
    },
  },
  {
    slug: "unit-converter",
    category: "scientific",
    name: "Global Metric ↔ Imperial Unit Converter",
    description:
      "Convert length, mass, temperature, speed, and volume seamlessly across international measurement standards.",
    formula: "SI Base Normalization (m, kg, L, m/s, °C)",
    fields: [
      { key: "value", label: "Input Value", defaultValue: 100, step: "any" },
      {
        key: "dimension",
        label: "Measurement Type",
        type: "select",
        defaultValue: "length",
        options: [
          { value: "length", label: "Length (km ↔ miles / m ↔ ft)" },
          { value: "mass", label: "Mass (kg ↔ lbs)" },
          { value: "temp", label: "Temperature (°C ↔ °F ↔ K)" },
          { value: "speed", label: "Speed (km/h ↔ mph)" },
        ],
      },
    ],
    examples: [
      {
        slug: "100km-to-miles",
        title: "100 km to Miles & Feet",
        summary: "Quick international road distance and metric conversion.",
        inputs: { value: 100, dimension: "length" },
      },
    ],
    compute: (v, locale) => {
      const val = num(v.value, 100);
      const dim = String(v.dimension || "length");

      if (dim === "mass") {
        return {
          metrics: [
            { label: `${val} kg in Pounds`, value: `${formatLocalizedNumber(val * 2.20462262, locale, 3)} lbs`, highlight: true },
            { label: `${val} lbs in Kilograms`, value: `${formatLocalizedNumber(val * 0.45359237, locale, 3)} kg` },
            { label: `${val} kg in Ounces`, value: `${formatLocalizedNumber(val * 35.27396, locale, 2)} oz` },
          ],
        };
      }
      if (dim === "temp") {
        const cToF = (val * 9) / 5 + 32;
        const fToC = ((val - 32) * 5) / 9;
        return {
          metrics: [
            { label: `${val} °C in Fahrenheit`, value: `${cToF.toFixed(2)} °F`, highlight: true },
            { label: `${val} °F in Celsius`, value: `${fToC.toFixed(2)} °C` },
            { label: `${val} °C in Kelvin`, value: `${(val + 273.15).toFixed(2)} K` },
          ],
        };
      }
      if (dim === "speed") {
        return {
          metrics: [
            { label: `${val} km/h in mph`, value: `${(val * MILES_PER_KM).toFixed(2)} mph`, highlight: true },
            { label: `${val} mph in km/h`, value: `${(val * KM_PER_MILE).toFixed(2)} km/h` },
            { label: `${val} km/h in m/s`, value: `${(val / 3.6).toFixed(2)} m/s` },
          ],
        };
      }

      return {
        metrics: [
          { label: `${val} km in Miles`, value: `${formatLocalizedNumber(val * MILES_PER_KM, locale, 3)} mi`, highlight: true },
          { label: `${val} miles in Kilometers`, value: `${formatLocalizedNumber(val * KM_PER_MILE, locale, 3)} km` },
          { label: `${val} m in Feet`, value: `${formatLocalizedNumber(val * FEET_PER_METER, locale, 3)} ft` },
        ],
      };
    },
  },
  {
    slug: "ev-trip-planner",
    category: "travel",
    name: "EV Charging & Trip Cost Planner",
    description:
      "Estimate electric vehicle trip energy demand, charging cost, and approximate fast-charge stops.",
    formula: "kWh = (Distance × Consumption) / 100",
    fields: [
      { key: "distance", label: "Trip Distance (km)", defaultValue: 540, min: 1 },
      { key: "consumption", label: "Consumption (kWh / 100 km)", defaultValue: 18, step: "0.5" },
      { key: "battery", label: "Usable Battery (kWh)", defaultValue: 72, min: 5 },
      { key: "rate", label: "Charging Price ($/kWh)", defaultValue: 0.36, step: "0.01" },
    ],
    examples: [
      {
        slug: "highway-ev-540km",
        title: "540 km Highway EV Trip",
        summary: "Estimates charging stops and energy budget for a 72 kWh battery EV.",
        inputs: { distance: 540, consumption: 18, battery: 72, rate: 0.36 },
      },
    ],
    compute: (v, locale, _fx, preferredCurrency) => {
      const dist = Math.max(1, num(v.distance, 540));
      const cons = Math.max(5, num(v.consumption, 18));
      const bat = Math.max(5, num(v.battery, 72));
      const rate = Math.max(0, num(v.rate, 0.36));

      const kwh = (dist * cons) / 100;
      const cost = kwh * rate;
      const rangePerCharge = (bat / cons) * 100;
      const stops = Math.max(0, Math.ceil(dist / (rangePerCharge * 0.75)) - 1);

      return {
        metrics: [
          { label: "Total Energy Needed", value: `${kwh.toFixed(1)} kWh`, highlight: true },
          { label: "Estimated Charging Cost", value: formatLocalizedCurrency(cost, locale, preferredCurrency) },
          { label: "Full-Charge Range", value: `${rangePerCharge.toFixed(0)} km` },
          { label: "Recommended Fast Stops", value: `${stops} stop(s)` },
        ],
      };
    },
  },
  {
    slug: "concrete-slab",
    category: "construction",
    name: "Concrete Slab & Bag Estimator",
    description:
      "Calculate net concrete volume, waste-adjusted order volume, and estimated premix bag count.",
    formula: "Volume = L × W × D × (1 + Waste%)",
    fields: [
      { key: "length", label: "Length (m)", defaultValue: 8, step: "0.1" },
      { key: "width", label: "Width (m)", defaultValue: 5, step: "0.1" },
      { key: "depthCm", label: "Thickness (cm)", defaultValue: 15, step: "0.5" },
      { key: "waste", label: "Waste Allowance (%)", defaultValue: 10, min: 0 },
    ],
    examples: [
      {
        slug: "patio-slab-8x5",
        title: "8m × 5m × 15cm Patio Concrete Slab",
        summary: "Includes 10% spillage allowance and 25 kg bag conversion.",
        inputs: { length: 8, width: 5, depthCm: 15, waste: 10 },
      },
    ],
    compute: (v, locale) => {
      const net = Math.max(0, num(v.length, 8)) * Math.max(0, num(v.width, 5)) * (Math.max(0, num(v.depthCm, 15)) / 100);
      const total = net * (1 + Math.max(0, num(v.waste, 10)) / 100);
      const bags25 = Math.ceil(total / 0.0125);
      return {
        metrics: [
          { label: "Order Volume (with Waste)", value: `${total.toFixed(2)} m³`, highlight: true },
          { label: "Net Slab Volume", value: `${net.toFixed(2)} m³` },
          { label: "Estimated 25 kg Bags", value: `${formatLocalizedNumber(bags25, locale, 0)} bags` },
        ],
      };
    },
  },
  {
    slug: "solar-pv-sizing",
    category: "energy",
    name: "Solar PV System Sizing & Payback",
    description:
      "Size a solar rooftop array from monthly kWh consumption, peak sun hours, and system cost.",
    formula: "Array kW = Daily kWh / (Sun Hours × Performance Ratio 0.80)",
    fields: [
      { key: "monthlyKwh", label: "Monthly Usage (kWh)", defaultValue: 900, min: 1 },
      { key: "sunHours", label: "Peak Sun Hours / Day", defaultValue: 5.2, step: "0.1", min: 1 },
      { key: "tariff", label: "Electricity Rate ($/kWh)", defaultValue: 0.22, step: "0.01" },
      { key: "costPerKw", label: "Installed Cost ($/kW)", defaultValue: 1600, min: 100 },
    ],
    examples: [
      {
        slug: "home-900kwh-solar",
        title: "900 kWh/Month Home Solar Array",
        summary: "Determines kW array size, 450W panel count, and payback period.",
        inputs: { monthlyKwh: 900, sunHours: 5.2, tariff: 0.22, costPerKw: 1600 },
      },
    ],
    compute: (v, locale, _fx, preferredCurrency) => {
      const dailyKwh = Math.max(1, num(v.monthlyKwh, 900)) / 30;
      const sun = Math.max(1, num(v.sunHours, 5.2));
      const arrayKw = dailyKwh / (sun * 0.8);
      const panels = Math.ceil((arrayKw * 1000) / 450);
      const installCost = arrayKw * Math.max(100, num(v.costPerKw, 1600));
      const annualSavings = dailyKwh * 365 * Math.max(0.01, num(v.tariff, 0.22));
      const payback = installCost / annualSavings;

      return {
        metrics: [
          { label: "Recommended Solar Size", value: `${arrayKw.toFixed(2)} kW`, highlight: true },
          { label: "450W Panels Needed", value: `${panels} panels` },
          { label: "Estimated System Cost", value: formatLocalizedCurrency(installCost, locale, preferredCurrency) },
          { label: "Simple Payback Period", value: `${payback.toFixed(1)} yrs` },
        ],
      };
    },
  },
  {
    slug: "bmr-tdee-macros",
    category: "health",
    name: "Mifflin-St Jeor BMR, TDEE & Calorie Goal Planner",
    nameAr: "حاسبة السعرات الحرارية ومعدل الأيض (BMR & TDEE)",
    description:
      "Calculate Resting Metabolic Rate (Mifflin-St Jeor BMR), daily calorie expenditure (TDEE) with 5 activity levels, cut/bulk calorie targets (±250/500 kcal), and personalized macros.",
    descriptionAr:
      "احسب معدل الأيض الأساسي (Mifflin-St Jeor BMR) والسعرات اليومية (TDEE) مع 5 معاملات نشاط وخيارات التنشيف (−500 سعرة) أو التضخيم (+500 سعرة) وتقسيم الماكروز.",
    formula: "BMR = 10×W(kg) + 6.25×H(cm) − 5×Age + s | TDEE = BMR × Activity",
    fields: [
      { key: "weight", label: "Weight (kg)", labelAr: "الوزن (كجم)", defaultValue: 75, min: 20, max: 300, step: "0.5" },
      { key: "height", label: "Height (cm)", labelAr: "الطول (سم)", defaultValue: 176, min: 100, max: 240, step: "0.5" },
      { key: "age", label: "Age (years)", labelAr: "العمر (سنة)", defaultValue: 30, min: 10, max: 100, step: "1" },
      {
        key: "sex",
        label: "Biological Sex",
        labelAr: "الجنس",
        type: "select",
        defaultValue: "male",
        options: [
          { value: "male", label: "Male", labelAr: "ذكر" },
          { value: "female", label: "Female", labelAr: "أنثى" },
        ],
      },
      {
        key: "activity",
        label: "Activity Level",
        labelAr: "مستوى النشاط",
        type: "select",
        defaultValue: "1.55",
        options: [
          { value: "1.2", label: "Sedentary (1.2×)", labelAr: "خامل / مكتبي (1.2×)" },
          { value: "1.375", label: "Light (1.375×)", labelAr: "خفيف 1–3 أيام (1.375×)" },
          { value: "1.55", label: "Moderate (1.55×)", labelAr: "متوسط 3–5 أيام (1.55×)" },
          { value: "1.725", label: "Active (1.725×)", labelAr: "نشيط 6–7 أيام (1.725×)" },
          { value: "1.9", label: "Very Active / Athlete (1.9×)", labelAr: "رياضي مكثف (1.9×)" },
        ],
      },
      {
        key: "goal",
        label: "Calorie Goal",
        labelAr: "الهدف اليومي",
        type: "select",
        defaultValue: "maintain",
        options: [
          { value: "cut", label: "Fat Loss (−500 kcal)", labelAr: "تنشيف وخسارة وزن (−500 سعرة)" },
          { value: "mild-cut", label: "Mild Cut (−250 kcal)", labelAr: "عجز خفيف (−250 سعرة)" },
          { value: "maintain", label: "Maintain Weight (0 kcal)", labelAr: "ثبات الوزن (TDEE)" },
          { value: "lean-bulk", label: "Lean Bulk (+250 kcal)", labelAr: "تضخيم صافٍ (+250 سعرة)" },
          { value: "bulk", label: "Muscle Bulk (+500 kcal)", labelAr: "تضخيم سريع (+500 سعرة)" },
        ],
      },
      {
        key: "dietPreset",
        label: "Macro Split Preset",
        labelAr: "نمط توزيع الماكروز",
        type: "select",
        defaultValue: "balanced",
        options: [
          { value: "balanced", label: "Balanced (30P / 40C / 30F)", labelAr: "متوازن (30P / 40C / 30F)" },
          { value: "high-protein", label: "High Protein (35P / 35C / 30F)", labelAr: "عالي البروتين (35P / 35C / 30F)" },
          { value: "athletic", label: "Athletic (30P / 45C / 25F)", labelAr: "رياضي (30P / 45C / 25F)" },
          { value: "keto", label: "Keto (25P / 5C / 70F)", labelAr: "كيتو (25P / 5C / 70F)" },
        ],
      },
    ],
    examples: [
      {
        slug: "moderate-75kg-plan",
        title: "75 kg Moderate Activity Calorie & Macro Plan",
        summary: "Balanced 30% protein / 40% carbs / 30% fat split based on TDEE.",
        inputs: { weight: 75, height: 176, age: 30, sex: "male", activity: "1.55", goal: "maintain", dietPreset: "balanced" },
      },
      {
        slug: "cut-500-plan",
        title: "500 kcal Fat-Loss Cut (High Protein)",
        summary: "Sustainable ~0.45 kg/week fat loss with protein-sparing macro ratios.",
        inputs: { weight: 82, height: 178, age: 32, sex: "male", activity: "1.55", goal: "cut", dietPreset: "high-protein" },
      },
    ],
    compute: (v, locale) => {
      const isAr = locale === "ar";
      const w = Math.max(20, num(v.weight, 75));
      const h = Math.max(100, num(v.height, 176));
      const a = Math.max(10, num(v.age, 30));
      const isFemale = String(v.sex || "male") === "female";
      const s = isFemale ? -161 : 5;
      const bmr = 10 * w + 6.25 * h - 5 * a + s;
      const tdee = bmr * num(v.activity, 1.55);

      const goal = String(v.goal || "maintain");
      const deltaMap: Record<string, number> = {
        cut: -500,
        "mild-cut": -250,
        maintain: 0,
        "lean-bulk": 250,
        bulk: 500,
      };
      const delta = deltaMap[goal] ?? 0;
      const safeFloor = isFemale ? 1200 : 1400;
      const targetCalories = Math.max(safeFloor, tdee + delta);
      const weeklyKg = (delta * 7) / 7700;

      const splitMap: Record<string, [number, number, number]> = {
        balanced: [30, 40, 30],
        "high-protein": [35, 35, 30],
        athletic: [30, 45, 25],
        keto: [25, 5, 70],
      };
      const [pPct, cPct, fPct] = splitMap[String(v.dietPreset || "balanced")] || [30, 40, 30];

      const proteinG = Math.round((targetCalories * (pPct / 100)) / 4);
      const carbsG = Math.round((targetCalories * (cPct / 100)) / 4);
      const fatsG = Math.round((targetCalories * (fPct / 100)) / 9);

      const gaugeMin = Math.round(safeFloor * 0.9);
      const gaugeMax = Math.round(tdee + 750);
      const tone: "info" | "safe" | "warn" | "danger" =
        targetCalories <= safeFloor + 50 && delta < 0
          ? "warn"
          : delta < 0
          ? "info"
          : delta === 0
          ? "safe"
          : delta <= 250
          ? "safe"
          : "warn";

      const statusText =
        delta === -500
          ? isAr ? "عجز قياسي للتنشيف (−500 سعرة)" : "Standard Cut (−500 kcal/day)"
          : delta === -250
          ? isAr ? "عجز خفيف ومريح (−250 سعرة)" : "Mild Deficit (−250 kcal/day)"
          : delta === 0
          ? isAr ? "ثبات الوزن (TDEE)" : "Maintenance Calories (TDEE)"
          : delta === 250
          ? isAr ? "تضخيم عضلي صافٍ (+250 سعرة)" : "Lean Surplus (+250 kcal/day)"
          : isAr ? "تضخيم سريع (+500 سعرة)" : "Muscle Bulk (+500 kcal/day)";

      return {
        metrics: [
          { label: "Target Daily Calories", value: `${formatLocalizedNumber(targetCalories, locale, 0)} kcal/day`, highlight: true },
          { label: "Maintenance Calories (TDEE)", value: `${formatLocalizedNumber(tdee, locale, 0)} kcal/day` },
          { label: "Resting BMR", value: `${formatLocalizedNumber(bmr, locale, 0)} kcal/day` },
          { label: "Estimated Weekly Change", value: `${weeklyKg >= 0 ? "+" : ""}${formatLocalizedNumber(weeklyKg, locale, 2)} kg/wk` },
          { label: "Macros (P / C / F)", value: `${proteinG}g / ${carbsG}g / ${fatsG}g` },
          { label: "Fat-Loss Target (-500 kcal)", value: `${formatLocalizedNumber(Math.max(safeFloor, tdee - 500), locale, 0)} kcal/day` },
        ],
        breakdown: [
          { label: `Protein (${pPct}%)`, value: pPct, color: "#0ea5e9" },
          { label: `Carbs (${cPct}%)`, value: cPct, color: "#10b981" },
          { label: `Fats (${fPct}%)`, value: fPct, color: "#f59e0b" },
        ],
        gauge: {
          value: Math.round(targetCalories),
          min: gaugeMin,
          max: Math.max(gaugeMin + 500, gaugeMax),
          unit: "kcal",
          statusLabel: statusText,
          statusTone: tone,
          zones: [
            { label: isAr ? "تنشيف" : "Cut", end: Math.round(tdee - 250), tone: "info" },
            { label: isAr ? "ثبات" : "Maintain", end: Math.round(tdee + 250), tone: "safe" },
            { label: isAr ? "تضخيم" : "Bulk", end: Math.max(gaugeMin + 500, gaugeMax), tone: "warn" },
          ],
        },
        schedule: {
          headers: ["Calorie Goal", "Daily kcal", "Weekly Change"],
          rows: [
            [isAr ? "تنشيف قياسي (−500)" : "Fat Loss (−500)", formatLocalizedNumber(Math.max(safeFloor, tdee - 500), locale, 0), "−0.45 kg/wk"],
            [isAr ? "عجز خفيف (−250)" : "Mild Cut (−250)", formatLocalizedNumber(Math.max(safeFloor, tdee - 250), locale, 0), "−0.23 kg/wk"],
            [isAr ? "ثبات الوزن (TDEE)" : "Maintenance (TDEE)", formatLocalizedNumber(tdee, locale, 0), "0.00 kg/wk"],
            [isAr ? "تضخيم صافٍ (+250)" : "Lean Bulk (+250)", formatLocalizedNumber(tdee + 250, locale, 0), "+0.23 kg/wk"],
            [isAr ? "تضخيم سريع (+500)" : "Muscle Bulk (+500)", formatLocalizedNumber(tdee + 500, locale, 0), "+0.45 kg/wk"],
          ],
        },
      };
    },
  },
  {
    slug: "roi-cagr",
    category: "finance",
    name: "ROI & CAGR Growth Calculator",
    description:
      "Measure total Return on Investment (ROI), Compound Annual Growth Rate (CAGR), and net capital multiple.",
    formula: "CAGR = (Ending / Beginning)^(1/Years) - 1 ; ROI = (Ending - Cost) / Cost",
    fields: [
      { key: "initial", label: "Initial Investment", defaultValue: 15000, min: 1 },
      { key: "final", label: "Ending Value", defaultValue: 28500, min: 0 },
      { key: "years", label: "Holding Period (Years)", defaultValue: 4, step: "0.5", min: 0.25 },
    ],
    examples: [
      {
        slug: "equity-4yr-cagr",
        title: "15,000 to 28,500 Over 4 Years",
        summary: "Calculates 90% total ROI and ~17.4% annualized CAGR.",
        inputs: { initial: 15000, final: 28500, years: 4 },
      },
    ],
    compute: (v, locale, _fx, preferredCurrency) => {
      const init = Math.max(1, num(v.initial, 15000));
      const fin = Math.max(0, num(v.final, 28500));
      const yrs = Math.max(0.1, num(v.years, 4));
      const gain = fin - init;
      const roi = (gain / init) * 100;
      const cagr = (Math.pow(fin / init, 1 / yrs) - 1) * 100;
      const moic = fin / init;

      return {
        metrics: [
          { label: "Annualized CAGR", value: `${cagr.toFixed(2)}%`, highlight: true },
          { label: "Total ROI", value: `${roi.toFixed(2)}%` },
          { label: "Net Gain / Loss", value: formatLocalizedCurrency(gain, locale, preferredCurrency) },
          { label: "Capital Multiple (MOIC)", value: `${moic.toFixed(2)}×` },
        ],
        breakdown: [
          { label: "Cost Basis", value: init, color: "#0ea5e9" },
          { label: "Net Gain", value: Math.max(0, gain), color: "#16a34a" },
        ],
      };
    },
  },
  {
    slug: "forex-profit-loss",
    category: "currency",
    name: "Forex Trade Profit & Loss Calculator",
    description:
      "Calculate gross pips, spread cost, and net profit or loss for long and short currency trades.",
    formula: "Net P/L = (Pip Delta × Pip Value × Lots) - Spread Cost",
    fields: [
      {
        key: "direction",
        label: "Direction",
        type: "select",
        defaultValue: "buy",
        options: [
          { value: "buy", label: "Buy (Long)" },
          { value: "sell", label: "Sell (Short)" },
        ],
      },
      { key: "entry", label: "Entry Price", defaultValue: 1.085, step: "0.0001" },
      { key: "exit", label: "Exit Price", defaultValue: 1.0925, step: "0.0001" },
      { key: "lots", label: "Position Size (Lots)", defaultValue: 1.0, step: "0.01", min: 0.01 },
      { key: "spreadPips", label: "Spread (Pips)", defaultValue: 1.2, step: "0.1", min: 0 },
    ],
    examples: [
      {
        slug: "eurusd-long-75pips",
        title: "EUR/USD 1.0 Lot Long (+75 Pips)",
        summary: "Entry 1.0850 to Exit 1.0925 minus 1.2 pips spread.",
        inputs: { direction: "buy", entry: 1.085, exit: 1.0925, lots: 1.0, spreadPips: 1.2 },
      },
    ],
    compute: (v, locale) => {
      const dir = v.direction === "sell" ? -1 : 1;
      const entry = num(v.entry, 1.085);
      const exit = num(v.exit, 1.0925);
      const lots = Math.max(0.01, num(v.lots, 1));
      const spreadPips = Math.max(0, num(v.spreadPips, 1.2));

      const rawPips = (exit - entry) * 10000 * dir;
      const pipVal = lots * 10;
      const gross = rawPips * pipVal;
      const spreadCost = spreadPips * pipVal;
      const net = gross - spreadCost;

      return {
        metrics: [
          { label: "Net Profit / Loss", value: formatLocalizedCurrency(net, locale, "USD"), highlight: true },
          { label: "Gross Pip Movement", value: `${rawPips.toFixed(1)} pips` },
          { label: "Spread Cost", value: formatLocalizedCurrency(spreadCost, locale, "USD") },
          { label: "Value per Pip", value: formatLocalizedCurrency(pipVal, locale, "USD") },
        ],
      };
    },
  },
  {
    slug: "quadratic-solver",
    category: "scientific",
    name: "Quadratic Equation & Vertex Solver",
    description:
      "Solve ax² + bx + c = 0 for real or complex roots, discriminant, axis of symmetry, and vertex.",
    formula: "x = (-b ± √(b² - 4ac)) / (2a)",
    fields: [
      { key: "a", label: "Coefficient a (x²)", defaultValue: 2, step: "any" },
      { key: "b", label: "Coefficient b (x)", defaultValue: -7, step: "any" },
      { key: "c", label: "Constant c", defaultValue: 3, step: "any" },
    ],
    examples: [
      {
        slug: "two-real-roots",
        title: "2x² - 7x + 3 = 0",
        summary: "Classic quadratic with positive discriminant and two rational roots (3 and 0.5).",
        inputs: { a: 2, b: -7, c: 3 },
      },
    ],
    compute: (v) => {
      const a = num(v.a, 2);
      const b = num(v.b, -7);
      const c = num(v.c, 3);
      if (Math.abs(a) < 1e-12) {
        const linearRoot = Math.abs(b) < 1e-12 ? "No solution" : (-c / b).toFixed(4);
        return {
          metrics: [
            { label: "Linear Root (a = 0)", value: linearRoot, highlight: true },
            { label: "Discriminant", value: "N/A (linear)" },
          ],
        };
      }
      const disc = b * b - 4 * a * c;
      const vx = -b / (2 * a);
      const vy = a * vx * vx + b * vx + c;

      let rootsLabel = "";
      if (disc > 0) {
        const x1 = (-b + Math.sqrt(disc)) / (2 * a);
        const x2 = (-b - Math.sqrt(disc)) / (2 * a);
        rootsLabel = `x₁ = ${x1.toFixed(4)}, x₂ = ${x2.toFixed(4)}`;
      } else if (Math.abs(disc) < 1e-12) {
        rootsLabel = `x = ${vx.toFixed(4)} (double root)`;
      } else {
        const real = (-b / (2 * a)).toFixed(4);
        const imag = (Math.sqrt(-disc) / Math.abs(2 * a)).toFixed(4);
        rootsLabel = `${real} ± ${imag}i`;
      }

      return {
        metrics: [
          { label: "Roots (x₁, x₂)", value: rootsLabel, highlight: true },
          { label: "Discriminant (Δ)", value: disc.toFixed(4) },
          { label: "Vertex (h, k)", value: `(${vx.toFixed(3)}, ${vy.toFixed(3)})` },
          { label: "Axis of Symmetry", value: `x = ${vx.toFixed(3)}` },
        ],
      };
    },
  },
  {
    slug: "fuel-efficiency",
    category: "travel",
    name: "Fuel Cost, L/100km ↔ MPG & CO₂",
    description:
      "Convert fuel economy between L/100km and MPG, estimate trip fuel spending, and compute CO₂ output.",
    formula: "MPG (US) = 235.215 / (L/100km) ; CO₂ ≈ 2.31 kg/L (petrol)",
    fields: [
      { key: "distanceKm", label: "Trip Distance (km)", defaultValue: 600, min: 1 },
      { key: "lPer100", label: "Consumption (L / 100 km)", defaultValue: 7.2, step: "0.1", min: 0.5 },
      { key: "fuelPrice", label: "Fuel Price ($ / Liter)", defaultValue: 1.45, step: "0.01", min: 0 },
    ],
    examples: [
      {
        slug: "roadtrip-600km",
        title: "600 km Road Trip at 7.2 L/100km",
        summary: "Shows US/UK MPG equivalents, fuel budget, and carbon emissions.",
        inputs: { distanceKm: 600, lPer100: 7.2, fuelPrice: 1.45 },
      },
    ],
    compute: (v, locale, _fx, preferredCurrency) => {
      const dist = Math.max(1, num(v.distanceKm, 600));
      const l100 = Math.max(0.5, num(v.lPer100, 7.2));
      const price = Math.max(0, num(v.fuelPrice, 1.45));
      const liters = (dist * l100) / 100;
      const cost = liters * price;
      const mpgUs = MPG_US_FACTOR / l100;
      const co2Kg = liters * 2.31;

      return {
        metrics: [
          { label: "Estimated Fuel Cost", value: formatLocalizedCurrency(cost, locale, preferredCurrency), highlight: true },
          { label: "Fuel Required", value: `${liters.toFixed(1)} L` },
          { label: "US MPG Equivalent", value: `${mpgUs.toFixed(1)} mpg` },
          { label: "Est. CO₂ Emissions", value: `${co2Kg.toFixed(1)} kg CO₂` },
        ],
      };
    },
  },
  {
    slug: "tile-flooring",
    category: "construction",
    name: "Tile & Flooring Pack Estimator",
    description:
      "Calculate total floor area, tile count with cutting waste allowance, and required carton packs.",
    formula: "Tiles = Ceil((Room Area × (1 + Waste%)) / Tile Area)",
    fields: [
      { key: "roomLength", label: "Room Length (m)", defaultValue: 5.5, step: "0.1", min: 0.5 },
      { key: "roomWidth", label: "Room Width (m)", defaultValue: 4.2, step: "0.1", min: 0.5 },
      { key: "tileCm", label: "Square Tile Size (cm)", defaultValue: 60, min: 5 },
      { key: "waste", label: "Cutting Waste (%)", defaultValue: 10, min: 0 },
      { key: "tilesPerBox", label: "Tiles per Box", defaultValue: 4, min: 1 },
    ],
    examples: [
      {
        slug: "living-room-60cm-tiles",
        title: "5.5m × 4.2m Room with 60×60 cm Tiles",
        summary: "Includes 10% cutting waste and 4-tile box rounding.",
        inputs: { roomLength: 5.5, roomWidth: 4.2, tileCm: 60, waste: 10, tilesPerBox: 4 },
      },
    ],
    compute: (v, locale) => {
      const area = Math.max(0.1, num(v.roomLength, 5.5)) * Math.max(0.1, num(v.roomWidth, 4.2));
      const waste = Math.max(0, num(v.waste, 10)) / 100;
      const totalArea = area * (1 + waste);
      const tileSideM = Math.max(0.05, num(v.tileCm, 60) / 100);
      const tileArea = tileSideM * tileSideM;
      const tilesNeeded = Math.ceil(totalArea / tileArea);
      const boxes = Math.ceil(tilesNeeded / Math.max(1, num(v.tilesPerBox, 4)));

      return {
        metrics: [
          { label: "Boxes to Order", value: `${formatLocalizedNumber(boxes, locale, 0)} boxes`, highlight: true },
          { label: "Total Tiles (incl. Waste)", value: `${formatLocalizedNumber(tilesNeeded, locale, 0)} tiles` },
          { label: "Net Room Area", value: `${area.toFixed(2)} m²` },
          { label: "Area with Waste", value: `${totalArea.toFixed(2)} m²` },
        ],
      };
    },
  },
  {
    slug: "overtime-gross-pay",
    category: "practical",
    name: "Weekly Work & Overtime Pay Calculator",
    description:
      "Calculate regular earnings, overtime hours, and total gross weekly or monthly compensation.",
    formula: "Gross = (Regular × Rate) + (Overtime × Rate × Multiplier)",
    fields: [
      { key: "totalHours", label: "Total Weekly Hours", defaultValue: 48, step: "0.5", min: 0 },
      { key: "stdHours", label: "Standard Threshold (hrs)", defaultValue: 40, min: 1 },
      { key: "hourlyRate", label: "Hourly Rate", defaultValue: 30, step: "0.5", min: 0 },
      { key: "multiplier", label: "Overtime Multiplier", defaultValue: 1.5, step: "0.1", min: 1 },
    ],
    examples: [
      {
        slug: "48h-week-15x",
        title: "48-Hour Week at 1.5× Overtime",
        summary: "40 regular hours plus 8 overtime hours at $30/hr.",
        inputs: { totalHours: 48, stdHours: 40, hourlyRate: 30, multiplier: 1.5 },
      },
    ],
    compute: (v, locale, _fx, preferredCurrency) => {
      const totalH = Math.max(0, num(v.totalHours, 48));
      const stdH = Math.max(1, num(v.stdHours, 40));
      const rate = Math.max(0, num(v.hourlyRate, 30));
      const mult = Math.max(1, num(v.multiplier, 1.5));

      const regH = Math.min(totalH, stdH);
      const otH = Math.max(0, totalH - stdH);
      const regPay = regH * rate;
      const otPay = otH * rate * mult;
      const gross = regPay + otPay;

      return {
        metrics: [
          { label: "Weekly Gross Pay", value: formatLocalizedCurrency(gross, locale, preferredCurrency), highlight: true },
          { label: "Monthly Equivalent (×4.33)", value: formatLocalizedCurrency(gross * 4.333, locale, preferredCurrency) },
          { label: "Regular Pay", value: `${formatLocalizedCurrency(regPay, locale, preferredCurrency)} (${regH}h)` },
          { label: "Overtime Pay", value: `${formatLocalizedCurrency(otPay, locale, preferredCurrency)} (${otH}h)` },
        ],
        breakdown: [
          { label: "Regular Earnings", value: regPay, color: "#0ea5e9" },
          { label: "Overtime Earnings", value: otPay, color: "#d97706" },
        ],
      };
    },
  },
  {
    slug: "margin-breakeven",
    category: "finance",
    name: "Break-Even, Gross Margin & Markup Analyzer",
    nameAr: "حاسبة نقطة التعادل وهامش الربح والتسعير",
    description:
      "Determine unit contribution margin, gross margin vs. markup percentage, break-even sales volume, and net profit.",
    descriptionAr:
      "احسب نقطة التعادل بالوحدات، وهامش الربح الإجمالي، ونسبة الزيادة السعرية، وصافي الربح.",
    formula: "Break-Even Units = Fixed Costs / (Unit Price - Variable Cost)",
    fields: [
      { key: "fixedCosts", label: "Fixed Overhead Costs", labelAr: "التكاليف الثابتة", defaultValue: 12000, min: 0 },
      { key: "unitCost", label: "Variable Cost per Unit", labelAr: "التكلفة المتغيرة للوحدة", defaultValue: 18, step: "0.5", min: 0 },
      { key: "unitPrice", label: "Selling Price per Unit", labelAr: "سعر بيع الوحدة", defaultValue: 45, step: "0.5", min: 0.01 },
      { key: "unitsSold", label: "Projected Units Sold", labelAr: "عدد الوحدات المتوقع بيعها", defaultValue: 800, min: 0 },
    ],
    examples: [
      {
        slug: "retail-breakeven-800",
        title: "800 Units Break-Even & Margin Analysis",
        titleAr: "تحليل نقطة التعادل وهامش الربح لـ 800 وحدة",
        summary: "Evaluates a 45 selling price against 18 unit cost and 12,000 fixed costs.",
        summaryAr: "يقيم سعر بيع 45 مقابل تكلفة متغيرة 18 وتكاليف ثابتة 12,000.",
        inputs: { fixedCosts: 12000, unitCost: 18, unitPrice: 45, unitsSold: 800 },
      },
    ],
    compute: (v, locale, _fx, preferredCurrency) => {
      const fixed = Math.max(0, num(v.fixedCosts, 12000));
      const cost = Math.max(0, num(v.unitCost, 18));
      const price = Math.max(0.01, num(v.unitPrice, 45));
      const sold = Math.max(0, num(v.unitsSold, 800));

      const contrib = price - cost;
      const marginPct = (contrib / price) * 100;
      const markupPct = cost > 0 ? (contrib / cost) * 100 : 0;
      const breakEvenUnits = contrib > 0 ? Math.ceil(fixed / contrib) : Infinity;
      const revenue = price * sold;
      const totalVar = cost * sold;
      const netProfit = revenue - fixed - totalVar;

      const volumeSet = Number.isFinite(breakEvenUnits)
        ? Array.from(
            new Set([
              Math.max(0, Math.round(breakEvenUnits * 0.5)),
              Math.max(0, Math.round(breakEvenUnits * 0.75)),
              breakEvenUnits,
              Math.round(breakEvenUnits * 1.25),
              Math.round(breakEvenUnits * 1.5),
              Math.round(sold),
            ])
          ).sort((a, b) => a - b)
        : [Math.round(sold)];

      const scheduleRows = volumeSet.map((qty) => {
        const rev = qty * price;
        const totCost = fixed + qty * cost;
        const np = rev - totCost;
        return [
          formatLocalizedNumber(qty, locale, 0),
          formatLocalizedCurrency(rev, locale, preferredCurrency),
          formatLocalizedCurrency(totCost, locale, preferredCurrency),
          formatLocalizedCurrency(np, locale, preferredCurrency),
        ];
      });

      return {
        metrics: [
          {
            label: "Break-Even Volume",
            value: Number.isFinite(breakEvenUnits) ? `${formatLocalizedNumber(breakEvenUnits, locale, 0)} units` : "Unprofitable",
            highlight: true,
          },
          { label: "Gross Margin / Markup", value: `${marginPct.toFixed(1)}% / ${markupPct.toFixed(1)}%` },
          { label: "Total Revenue", value: formatLocalizedCurrency(revenue, locale, preferredCurrency) },
          { label: "Net Profit / Loss", value: formatLocalizedCurrency(netProfit, locale, preferredCurrency) },
        ],
        breakdown: [
          { label: "Variable Costs", value: totalVar, color: "#0ea5e9" },
          { label: "Fixed Costs", value: fixed, color: "#64748b" },
          { label: "Net Profit", value: Math.max(0, netProfit), color: "#16a34a" },
        ],
        schedule: {
          headers: ["Units", "Revenue", "Total Cost", "Net Profit"],
          rows: scheduleRows,
        },
      };
    },
  },
  {
    slug: "saas-unit-economics",
    category: "finance",
    name: "SaaS LTV, CAC & Payback Calculator",
    description:
      "Evaluate subscription unit economics using ARPU, gross margin, monthly churn rate, and customer acquisition cost.",
    formula: "LTV = (ARPU × Gross Margin%) / Monthly Churn% ; Ratio = LTV / CAC",
    fields: [
      { key: "arpu", label: "Monthly ARPU per Customer", defaultValue: 49, min: 1 },
      { key: "grossMargin", label: "Gross Margin (%)", defaultValue: 82, step: "0.5", min: 1 },
      { key: "churnPct", label: "Monthly Churn Rate (%)", defaultValue: 3.2, step: "0.1", min: 0.1 },
      { key: "cac", label: "Customer Acquisition Cost (CAC)", defaultValue: 320, min: 1 },
    ],
    examples: [
      {
        slug: "b2b-saas-49-arpu",
        title: "49/mo SaaS Plan Unit Economics",
        summary: "Benchmarks LTV:CAC ratio and CAC payback period at 3.2% monthly churn.",
        inputs: { arpu: 49, grossMargin: 82, churnPct: 3.2, cac: 320 },
      },
    ],
    compute: (v, locale, _fx, preferredCurrency) => {
      const arpu = Math.max(1, num(v.arpu, 49));
      const margin = Math.max(1, num(v.grossMargin, 82)) / 100;
      const churn = Math.max(0.1, num(v.churnPct, 3.2)) / 100;
      const cac = Math.max(1, num(v.cac, 320));

      const monthlyGrossProfit = arpu * margin;
      const ltv = monthlyGrossProfit / churn;
      const ratio = ltv / cac;
      const paybackMonths = cac / monthlyGrossProfit;
      const lifespanMonths = 1 / churn;

      return {
        metrics: [
          { label: "Customer Lifetime Value (LTV)", value: formatLocalizedCurrency(ltv, locale, preferredCurrency), highlight: true },
          { label: "LTV : CAC Ratio", value: `${ratio.toFixed(2)}×` },
          { label: "CAC Payback Period", value: `${paybackMonths.toFixed(1)} months` },
          { label: "Avg. Customer Lifespan", value: `${lifespanMonths.toFixed(1)} months` },
        ],
        breakdown: [
          { label: "Acquisition Cost (CAC)", value: cac, color: "#d97706" },
          { label: "Net Lifetime Profit", value: Math.max(0, ltv - cac), color: "#16a34a" },
        ],
      };
    },
  },
  {
    slug: "percentage-ratio",
    category: "scientific",
    name: "Percentage Change, Discount & Ratio Calculator",
    description:
      "Compute percentage increase or decrease, X% of a number, discount savings, and simplified integer ratios.",
    formula: "% Change = ((New - Old) / |Old|) × 100",
    fields: [
      { key: "baseVal", label: "Base / Original Value (A)", defaultValue: 240, step: "any" },
      { key: "newVal", label: "New / Comparison Value (B)", defaultValue: 300, step: "any" },
      { key: "pctRate", label: "Discount / Share Rate (%)", defaultValue: 20, step: "0.5" },
    ],
    examples: [
      {
        slug: "price-change-240-to-300",
        title: "240 to 300 Growth & 20% Share",
        summary: "Shows +25% growth, 4:5 ratio, and 20% share of base value.",
        inputs: { baseVal: 240, newVal: 300, pctRate: 20 },
      },
    ],
    compute: (v, locale) => {
      const a = num(v.baseVal, 240);
      const b = num(v.newVal, 300);
      const pct = num(v.pctRate, 20);
      const changePct = Math.abs(a) > 1e-12 ? ((b - a) / Math.abs(a)) * 100 : 0;
      const shareOfA = (a * pct) / 100;
      const afterDiscount = a * (1 - pct / 100);

      const gcd = (x: number, y: number): number => {
        let ax = Math.abs(Math.round(x));
        let ay = Math.abs(Math.round(y));
        while (ay !== 0) {
          const t = ay;
          ay = ax % ay;
          ax = t;
        }
        return ax || 1;
      };
      const div = gcd(a, b);
      const ratioStr = a !== 0 && b !== 0 ? `${Math.round(a) / div} : ${Math.round(b) / div}` : "—";

      return {
        metrics: [
          { label: "Percentage Change (A → B)", value: `${changePct >= 0 ? "+" : ""}${changePct.toFixed(2)}%`, highlight: true },
          { label: `${pct}% of Value A`, value: formatLocalizedNumber(shareOfA, locale, 3) },
          { label: `Value A Minus ${pct}%`, value: formatLocalizedNumber(afterDiscount, locale, 3) },
          { label: "Simplified Ratio (A : B)", value: ratioStr },
        ],
      };
    },
  },
];

const COMBINED_CALCULATORS: CalculatorDefinition[] = [
  ...CORE_CALCULATORS,
  ...FINANCE_EXTRA_CALCULATORS,
  ...ENERGY_EXTRA_CALCULATORS,
  ...PUBLISHING_CALCULATORS,
  ...PRACTICAL_CALCULATORS,
  ...TRAVEL_CURRENCY_EXTRA_CALCULATORS,
  ...HEALTH_SCI_TIME_TRENDING_CALCULATORS,
  ...TECH_CALCULATORS,
  ...EDUCATION_CALCULATORS,
  ...DATETIME_EXTRA_CALCULATORS,
  ...ECOMMERCE_CALCULATORS,
  ...TRENDING_EXTRA_CALCULATORS,
  ...WORLD_TOP_CALCULATORS,
  ...CONSTRUCTION_EXTRA_CALCULATORS,
  ...HEALTH_EXTRA_CALCULATORS,
  ...HEALTH_STAGE1_CALCULATORS,
  ...HEALTH_STAGE2_CALCULATORS,
  ...HEALTH_STAGE3_CALCULATORS,
  ...HEALTH_STAGE4_CALCULATORS,
  ...HEALTH_STAGE5_CALCULATORS,
  ...HEALTH_STAGE6_CALCULATORS,
  ...HEALTH_STAGE7_CALCULATORS,
  ...HEALTH_STAGE8_CALCULATORS,
  ...HEALTH_STAGE9_CALCULATORS,
  ...HEALTH_STAGE10_CALCULATORS,
  ...HEALTH_STAGE11_CALCULATORS,
  ...HEALTH_STAGE12_CALCULATORS,
  ...HEALTH_STAGE13_CALCULATORS,
  ...TECH_EXTRA_CALCULATORS,
  ...CURRENCY_EXTRA_CALCULATORS,
  ...PHASE5_EXTRA_CALCULATORS,
  ...TRAVEL_TECH_EXTRA_CALCULATORS,
  ...FINAL_EXTRA_CALCULATORS,
  ...PHASE2_EXTRA_CALCULATORS,
  ...GLOBAL_DEMAND_EXTRA_CALCULATORS,
  ...TOP_DEMAND_BATCH2_CALCULATORS,
  ...TOP_DEMAND_BATCH3_CALCULATORS,
  ...TOP_DEMAND_BATCH4_CALCULATORS,
  ...TOP_DEMAND_BATCH5_CALCULATORS,
  ...TOP_DEMAND_BATCH6_CALCULATORS,
  ...TOP_DEMAND_BATCH7_CALCULATORS,
  ...TOP_DEMAND_BATCH8_CALCULATORS,
  ...TOP_DEMAND_BATCH9_CALCULATORS,
  ...TOP_DEMAND_BATCH10_CALCULATORS,
  ...TOP_DEMAND_BATCH11_CALCULATORS,
  ...TOP_DEMAND_BATCH12_CALCULATORS,
  ...TOP_DEMAND_BATCH13_CALCULATORS,
  ...TOP_DEMAND_BATCH14_CALCULATORS,
  ...TOP_DEMAND_BATCH15_CALCULATORS,
  ...TOP_DEMAND_BATCH16_CALCULATORS,
  ...TOP_DEMAND_BATCH17_CALCULATORS,
  ...TOP_DEMAND_BATCH18_CALCULATORS,
  ...EXPANSION_PHASE1_CALCULATORS,
  ...EXPANSION_PHASE2_CALCULATORS,
  ...EXPANSION_PHASE3_CALCULATORS,
  ...EXPANSION_PHASE4_CALCULATORS,
  ...EXPANSION_PHASE5_CALCULATORS,
  ...EXPANSION_PHASE6_CALCULATORS,
  ...EXPANSION_PHASE7_CALCULATORS,
  ...EXPANSION_PHASE8_CALCULATORS,
  ...EXPANSION_PHASE9_CALCULATORS,
  ...EXPANSION_PHASE10_CALCULATORS,
  ...FIRE_FLAGSHIP_CALCULATORS,
  ...LOAN_FLAGSHIP_CALCULATORS,
  ...TDEE_FLAGSHIP_CALCULATORS,
  ...ECOMMERCE_FLAGSHIP_CALCULATORS,
];

const _seenSlugs = new Set<string>();
export const GLOBAL_CALCULATORS: CalculatorDefinition[] = COMBINED_CALCULATORS.filter((calc) => {
  if (_seenSlugs.has(calc.slug)) return false;
  _seenSlugs.add(calc.slug);
  return true;
});

export function getCalculatorBySlug(slug: string): CalculatorDefinition | undefined {
  return GLOBAL_CALCULATORS.find((c) => c.slug === slug);
}

export function getDefaultCurrencyNote(locale: LocaleCode): string {
  return LOCALES[locale].defaultCurrency;
}
