import { type CalculatorDefinition, cur, num, pct } from "@/lib/calc-suites/types";
import { DEFAULT_LOAN_INPUT } from "@/loan/engine/types";
import { calculateTrueApr } from "@/loan/engine/apr";
import { fromMinor } from "@/loan/engine/money";
import { generateSchedule } from "@/loan/engine/schedule";

export const LOAN_FLAGSHIP_CALCULATORS: CalculatorDefinition[] = [
  {
    slug: "enterprise-loan-amortization-apr-simulator",
    category: "finance",
    tags: ["trending"],
    featured: true,
    keywords: [
      "mortgage calculator",
      "loan amortization schedule",
      "true apr calculator",
      "newton raphson apr",
      "reg z apr",
      "eu effective apr",
      "prepayment calculator",
      "payment recast",
      "biweekly mortgage",
      "arm adjustable rate mortgage",
      "ics payment reminder",
    ],
    name: "Enterprise Mortgage & Loan Amortization, True APR & Prepayment Simulator",
    nameAr: "محاكي الرهن العقاري وإطفاء القروض ومعدل APR الحقيقي والسداد المبكر",
    description:
      "Compute exact minor-unit amortization schedules, US/EU True APR via Newton-Raphson, ARM stress tests, prepayment recast strategies, pure-SVG charts, and .ics calendar payment reminders.",
    descriptionAr:
      "حساب جداول إطفاء القروض بدقة السنتات، ومعدل APR الحقيقي الأمريكي والأوروبي، واختبارات ARM، واستراتيجيات السداد المبكر، وتذكيرات التقويم .ics.",
    formula: "PMT = P·i / (1 − (1+i)^(−n)) · Σ CF_k·(1+x)^(−k) = N0",
    fields: [
      { key: "principal", label: "Loan Principal", labelAr: "أصل القرض", defaultValue: 300000, min: 100 },
      { key: "annualRatePct", label: "Annual Rate (%)", labelAr: "معدل الفائدة السنوي (%)", defaultValue: 6.0, min: 0, max: 60 },
      { key: "termMonths", label: "Term (Months)", labelAr: "المدة (أشهر)", defaultValue: 360, min: 1, max: 600 },
      { key: "extraMonthly", label: "Extra Monthly Payment", labelAr: "الدفعة الشهرية الإضافية", defaultValue: 0, min: 0 },
    ],
    examples: [
      {
        slug: "classic-300k-30y-6pct",
        title: "Classic $300k 30-Year Mortgage at 6%",
        titleAr: "رهن عقاري بقيمة 300,000 لمدة 30 سنة بفائدة 6%",
        summary: "Standard 360-month 30/360 schedule with US/EU True APR and optional prepayment comparison.",
        summaryAr: "جدول 360 شهراً قياسي مع حساب APR الحقيقي ومقارنة السداد المبكر.",
        inputs: { principal: 300000, annualRatePct: 6.0, termMonths: 360, extraMonthly: 0 },
      },
    ],
    compute: (vals, locale, _fx, preferredCurrency) => {
      const currency = preferredCurrency || "USD";
      const input = {
        ...DEFAULT_LOAN_INPUT,
        currency,
        principal: num(vals.principal, 300000),
        annualRatePct: Math.max(0, Math.min(60, num(vals.annualRatePct, 6.0))),
        termMonths: Math.max(1, Math.min(600, Math.floor(num(vals.termMonths, 360)))),
        prepay: { ...DEFAULT_LOAN_INPUT.prepay, extraMonthlyAmount: Math.max(0, num(vals.extraMonthly, 0)) },
      };
      const sched = generateSchedule(input);
      const apr = calculateTrueApr(input, sched);
      return {
        metrics: [
          { label: "Monthly P&I", value: cur(fromMinor(sched.initialPaymentMinor, currency), locale, currency), highlight: true },
          { label: "Total Interest", value: cur(fromMinor(sched.totalInterestMinor, currency), locale, currency) },
          { label: "True APR (US Reg-Z)", value: apr.nominalAprPct !== null ? pct(apr.nominalAprPct, locale) : "N/A" },
          { label: "True APR (EU Eff.)", value: apr.effectiveAprPct !== null ? pct(apr.effectiveAprPct, locale) : "N/A" },
        ],
        breakdown: [
          { label: "Principal", value: fromMinor(sched.effectivePrincipalMinor, currency), color: "#14b8a6" },
          { label: "Interest", value: fromMinor(sched.totalInterestMinor, currency), color: "#f59e0b" },
        ],
        schedule: {
          headers: ["#", "Due Date", "Payment", "Interest", "Principal", "Balance"],
          rows: sched.rows.slice(0, 12).map((r) => [
            String(r.period),
            r.dueDate,
            cur(fromMinor(r.scheduledPaymentMinor, currency), locale, currency),
            cur(fromMinor(r.interestMinor, currency), locale, currency),
            cur(fromMinor(r.principalMinor, currency), locale, currency),
            cur(fromMinor(r.closingMinor, currency), locale, currency),
          ]),
        },
      };
    },
  },
];
