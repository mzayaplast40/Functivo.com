import { type CalculatorDefinition, cur, fmt, num, pct } from "@/lib/calc-suites/types";
import { analyzeEcommerceUnitEconomics, DEFAULT_ECOMMERCE_INPUT } from "@/ecommerce/engine";

export const ECOMMERCE_FLAGSHIP_CALCULATORS: CalculatorDefinition[] = [
  {
    slug: "ecommerce-unit-economics-roas-simulator",
    category: "ecommerce",
    tags: ["trending"],
    featured: true,
    keywords: [
      "ecommerce unit economics",
      "break even roas",
      "cm1 cm2 cm3",
      "mer vs roas",
      "poas calculator",
      "cod rto return rate",
      "ad fatigue curve",
      "12 month cohort cash flow",
      "ltv cac payback",
      "vat margin calculator",
      "محاكي التجارة الإلكترونية",
      "العائد على الإنفاق الإعلاني",
      "نقطة التعادل",
      "هامش المساهمة",
      "الدفع عند الاستلام",
    ],
    name: "E-Commerce Unit Economics, ROAS & Break-Even Simulator",
    nameAr: "محاكي اقتصاديات الوحدة للتجارة الإلكترونية و ROAS ونقطة التعادل",
    description:
      "Institutional unit-economics workbench modeling pre- vs. post-return CM1/CM2/CM3 margins, break-even ROAS & MER, ad fatigue curves, COD/VAT rules, 12-month cohort cash flow, and reverse goal solvers.",
    descriptionAr:
      "منصة مؤسسية لاقتصاديات الوحدة تنمذج هوامش CM1 و CM2 و CM3 قبل وبعد المرتجعات، ونقطة تعادل ROAS و MER، وتشبع الإعلانات، والدفع عند الاستلام والضريبة، والتدفق النقدي لـ 12 شهراً.",
    formula: "CM2 = R_net − COGS − Pack − Ship − Pay/COD − Comm − RevLog · BE ROAS = G / CM2",
    fields: [
      { key: "listPrice", label: "Selling Price", labelAr: "سعر البيع", defaultValue: 120, min: 1, max: 100000 },
      { key: "landedCogs", label: "Landed COGS", labelAr: "تكلفة البضاعة", defaultValue: 30, min: 0, max: 100000 },
      { key: "shippingActual", label: "Shipping Cost", labelAr: "تكلفة الشحن", defaultValue: 7.5, min: 0, max: 10000 },
      { key: "returnRatePct", label: "Return Rate (%)", labelAr: "نسبة المرتجعات (%)", defaultValue: 10, min: 0, max: 95 },
      { key: "directCpa", label: "Paid CPA", labelAr: "تكلفة الاستحواذ CPA", defaultValue: 25, min: 0, max: 100000 },
      { key: "monthlyAdSpend", label: "Monthly Ad Spend", labelAr: "الإنفاق الإعلاني الشهري", defaultValue: 10000, min: 0, max: 10000000 },
    ],
    examples: [
      {
        slug: "d2c-vat-20-baseline",
        title: "D2C Storefront ($120 VAT-Inclusive, 10% Returns, $25 CPA)",
        titleAr: "متجر D2C (سعر 120$ شامل ضريبة 20% ومرتجعات 10% وCPA 25$)",
        summary: "Baseline unit-economics waterfall and 12-month cohort cash timing for a D2C brand scaling at $10k/mo.",
        summaryAr: "تحليل شلال هوامش الوحدة والتدفق النقدي لـ 12 شهراً بإنفاق شهري 10,000$.",
        inputs: {
          listPrice: 120,
          landedCogs: 30,
          shippingActual: 7.5,
          returnRatePct: 10,
          directCpa: 25,
          monthlyAdSpend: 10000,
        },
      },
    ],
    compute: (vals, locale) => {
      const analysis = analyzeEcommerceUnitEconomics({
        ...DEFAULT_ECOMMERCE_INPUT,
        listPrice: Math.max(0.01, num(vals.listPrice, 120)),
        landedCogs: Math.max(0, num(vals.landedCogs, 30)),
        shippingActual: Math.max(0, num(vals.shippingActual, 7.5)),
        returnRate: Math.max(0, Math.min(0.99, num(vals.returnRatePct, 10) / 100)),
        directCpa: Math.max(0, num(vals.directCpa, 25)),
        monthlyAdSpend: Math.max(0, num(vals.monthlyAdSpend, 10000)),
      });
      const econ = analysis.economics;
      const be = analysis.breakeven;
      const cohort = analysis.cohort;

      return {
        metrics: [
          {
            label: "Post-Return CM2 / Order",
            value: `${cur(econ.cm2, locale)} (${pct(econ.cm2MarginPct, locale, 1)})`,
            highlight: true,
          },
          {
            label: "CM3 (Paid After CPA)",
            value: cur(econ.cm3Paid, locale),
          },
          {
            label: "Break-Even Gross ROAS",
            value:
              be.breakEvenGrossRoas.status === "OK"
                ? `${fmt(be.breakEvenGrossRoas.value, locale, 2)}×`
                : "Unreachable",
          },
          {
            label: "12M Discounted LTV",
            value: cur(cohort.ltv12Discounted, locale),
          },
        ],
        breakdown: [
          { label: "Expected COGS", value: Math.round(econ.expectedCogs), color: "#f59e0b" },
          { label: "Fulfill & Ship", value: Math.round(econ.fulfillmentCost + econ.shippingActualCost), color: "#0ea5e9" },
          { label: "Pay, Comm & RevLog", value: Math.round(econ.paymentAndCodFee + econ.commissionCost + econ.reverseLogisticsCost), color: "#8b5cf6" },
          { label: "Paid CPA", value: Math.round(econ.effectivePaidCpa), color: "#e11d48" },
          { label: "Post-Return CM3", value: Math.max(0, Math.round(econ.cm3Paid)), color: "#10b981" },
        ],
        schedule: {
          headers: ["Month", "New Orders", "Repeat Orders", "Net Revenue", "Net Cash", "Cumulative Cash"],
          rows: cohort.rows.slice(0, 12).map((r) => [
            String(r.month),
            String(Math.round(r.newPaidOrders + r.newOrganicOrders)),
            String(Math.round(r.repeatOrders)),
            cur(r.netRevenue, locale),
            cur(r.netCashFlow, locale),
            cur(r.cumulativeCashFlow, locale),
          ]),
        },
      };
    },
  },
];
