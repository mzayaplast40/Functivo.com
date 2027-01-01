import { type CalculatorDefinition, cur, num, pct } from "@/lib/calc-suites/types";
import { calculateFireNumbers } from "@/fire/engine/fireNumbers";
import { DEFAULT_FIRE_INPUT } from "@/fire/engine/types";

export const FIRE_FLAGSHIP_CALCULATORS: CalculatorDefinition[] = [
  {
    slug: "fire-monte-carlo-simulator",
    category: "finance",
    tags: ["trending"],
    featured: true,
    keywords: [
      "fire calculator",
      "monte carlo retirement simulator",
      "coast fire",
      "barista fire",
      "lean fire",
      "fat fire",
      "safe withdrawal rate",
      "guyton klinger guardrails",
      "sequence of returns risk",
      "financial independence retire early",
    ],
    name: "Advanced FIRE & Monte Carlo Retirement Simulator",
    nameAr: "محاكي التقاعد والاستقلال المالي FIRE ومونت كارلو المتقدم",
    description:
      "Simulate Financial Independence with seeded Monte Carlo paths, Coast & Barista FIRE targets, Guyton-Klinger guardrails, sequence-of-returns stress tests, and real/nominal charts.",
    descriptionAr:
      "محاكاة الاستقلال المالي باستخدام مونت كارلو، وأهداف Coast وBarista FIRE، واستراتيجية الحواجز المرنة، واختبارات تسلسل العوائد.",
    formula: "FIRE_real = E / SWR · r_real = (1 + r_nom − f) / (1 + π) − 1",
    fields: [
      { key: "portfolio", label: "Current Portfolio", labelAr: "المحفظة الحالية", defaultValue: 150000, min: 0 },
      { key: "annualExpenses", label: "Annual Expenses (Real)", labelAr: "المصاريف السنوية (اليوم)", defaultValue: 40000, min: 1000 },
      { key: "monthlyContribution", label: "Monthly Contribution", labelAr: "المساهمة الشهرية", defaultValue: 2000, min: 0 },
      { key: "nominalReturnPct", label: "Nominal Return (%)", labelAr: "العائد الاسمي (%)", defaultValue: 8, min: -20, max: 25 },
      { key: "inflationPct", label: "Inflation (%)", labelAr: "التضخم (%)", defaultValue: 3, min: 0, max: 20 },
      { key: "swrPct", label: "Safe Withdrawal Rate (%)", labelAr: "معدل السحب الآمن (%)", defaultValue: 4, min: 0.5, max: 15 },
    ],
    examples: [
      {
        slug: "classic-4-percent-fire",
        title: "Classic $1M FIRE Plan (4% SWR)",
        titleAr: "خطة FIRE الكلاسيكية بمليون دولار (4%)",
        summary: "$40,000 annual spending at a 4% SWR with $150,000 invested and 8% nominal return (3% inflation).",
        summaryAr: "مصاريف سنوية 40,000 ومعدل سحب 4% مع محفظة 150,000 وعائد اسمي 8% وتضخم 3%.",
        inputs: {
          portfolio: 150000,
          annualExpenses: 40000,
          monthlyContribution: 2000,
          nominalReturnPct: 8,
          inflationPct: 3,
          swrPct: 4,
        },
      },
    ],
    compute: (vals, locale, _fx, preferredCurrency) => {
      const fire = calculateFireNumbers({
        ...DEFAULT_FIRE_INPUT,
        portfolio: num(vals.portfolio, 150000),
        annualExpenses: num(vals.annualExpenses, 40000),
        monthlyContribution: num(vals.monthlyContribution, 2000),
        nominalReturnPct: num(vals.nominalReturnPct, 8),
        inflationPct: num(vals.inflationPct, 3),
        swrPct: Math.max(0.5, num(vals.swrPct, 4)),
      });
      return {
        metrics: [
          { label: "Regular FIRE Target (Real)", value: cur(fire.fireReal, locale, preferredCurrency), highlight: true },
          { label: "Coast FIRE (Today)", value: cur(fire.coastFireReal, locale, preferredCurrency) },
          { label: "FIRE at Retirement (Nominal)", value: cur(fire.fireNominal, locale, preferredCurrency) },
          { label: "Real Return (Fisher)", value: pct(fire.realReturnPre * 100, locale) },
        ],
        breakdown: [
          { label: "Lean FIRE", value: fire.leanFireReal, color: "#14b8a6" },
          { label: "Regular FIRE", value: fire.fireReal, color: "#f59e0b" },
          { label: "Fat FIRE", value: fire.fatFireReal, color: "#10b981" },
        ],
        schedule: {
          headers: ["Target", "Amount (Real)", "Multiple"],
          rows: [
            ["Lean FIRE", cur(fire.leanFireReal, locale, preferredCurrency), `${(100 / DEFAULT_FIRE_INPUT.leanSwrPct).toFixed(1)}×`],
            ["Regular FIRE", cur(fire.fireReal, locale, preferredCurrency), `${fire.multiple.toFixed(1)}×`],
            ["Fat FIRE", cur(fire.fatFireReal, locale, preferredCurrency), `${(100 / DEFAULT_FIRE_INPUT.fatSwrPct).toFixed(1)}×`],
            ["Coast FIRE (Today)", cur(fire.coastFireReal, locale, preferredCurrency), "—"],
          ],
        },
      };
    },
  },
];
