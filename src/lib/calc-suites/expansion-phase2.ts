import { type CalculatorDefinition, cur, fmt, num, pick } from "./types";

/**
 * Expansion Series Phase 2 substitute entries (+2 net over N0 = 332 -> 334):
 * Both requested calculators (freelance-rate, payment-processing-fee) already existed
 * in GLOBAL_CALCULATORS and were upgraded in place. These two zero-collision tools are
 * added to Finance (+1) and E-Commerce (+1) respectively.
 */
export const EXPANSION_PHASE2_CALCULATORS: CalculatorDefinition[] = [
  {
    slug: "invoice-late-fee-calculator",
    category: "finance",
    tags: ["trending"],
    featured: true,
    keywords: [
      "invoice late fee calculator",
      "net 30 early payment discount",
      "2/10 net 30 apr",
      "overdue invoice interest",
      "late payment penalty",
      "freelance invoice fee",
    ],
    name: "Invoice Late Fee & Early-Pay Discount Calculator",
    nameAr: "حاسبة غرامة تأخير الفواتير وخصم السداد المبكر",
    description:
      "Calculate overdue invoice interest, flat late fees, total balance due, and the annualized APR cost of early-payment discounts such as 2/10 Net 30.",
    descriptionAr:
      "احسب فوائد وغرامات تأخير الفواتير وإجمالي المستحق، إضافةً إلى معدل الفائدة السنوي لخصم السداد المبكر مثل 2/10 Net 30.",
    formula: "Late Fee = Flat + Principal × (APR ÷ 365) × Days Overdue  |  Discount APR = (d ÷ (1 − d)) × (365 ÷ (Net − DiscDays))",
    fields: [
      { key: "invoiceAmount", label: "Invoice Amount", labelAr: "قيمة الفاتورة", defaultValue: 5000, min: 1 },
      { key: "daysOverdue", label: "Days Overdue", labelAr: "أيام التأخير", defaultValue: 45, min: 0, max: 3650 },
      { key: "annualLatePct", label: "Annual Late Interest (%)", labelAr: "نسبة الفائدة السنوية للتأخير (%)", defaultValue: 18, step: "0.5", min: 0, max: 100 },
      { key: "flatLateFee", label: "Flat Late Fee", labelAr: "غرامة ثابتة للتأخير", defaultValue: 50, min: 0 },
      { key: "discountPct", label: "Early-Pay Discount (%)", labelAr: "خصم السداد المبكر (%)", defaultValue: 2, step: "0.25", min: 0, max: 25 },
      { key: "discountDays", label: "Discount Window (days)", labelAr: "فترة الخصم (أيام)", defaultValue: 10, min: 1, max: 90 },
      { key: "netTermsDays", label: "Net Terms (days)", labelAr: "مدة السداد الكاملة (أيام)", defaultValue: 30, min: 2, max: 180 },
    ],
    examples: [
      {
        slug: "overdue-5000-45d",
        title: "$5,000 Invoice — 45 Days Overdue (18% APR)",
        titleAr: "فاتورة 5,000$ متأخرة 45 يوماً (فائدة 18%)",
        summary: "Adds $110.96 simple interest plus $50 flat fee ($5,160.96 due).",
        summaryAr: "تضيف 110.96$ فائدة بسيطة و50$ غرامة ثابتة.",
        inputs: { invoiceAmount: 5000, daysOverdue: 45, annualLatePct: 18, flatLateFee: 50, discountPct: 2, discountDays: 10, netTermsDays: 30 },
      },
      {
        slug: "two-ten-net-30",
        title: "2/10 Net 30 Early-Pay Discount Check",
        titleAr: "تحليل خصم 2/10 Net 30",
        summary: "Shows the 37.24% annualized cost of missing a 2% early-pay discount.",
        summaryAr: "يوضح التكلفة السنوية البالغة 37.24% عند تفويت خصم 2%.",
        inputs: { invoiceAmount: 10000, daysOverdue: 0, annualLatePct: 12, flatLateFee: 0, discountPct: 2, discountDays: 10, netTermsDays: 30 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const principal = Math.max(0, num(v.invoiceAmount, 5000));
      const daysOver = Math.max(0, num(v.daysOverdue, 45));
      const apr = Math.max(0, num(v.annualLatePct, 18)) / 100;
      const flat = Math.max(0, num(v.flatLateFee, 50));
      const disc = Math.min(0.99, Math.max(0, num(v.discountPct, 2) / 100));
      const discDays = Math.max(1, num(v.discountDays, 10));
      const netDays = Math.max(discDays + 1, num(v.netTermsDays, 30));

      const interestDue = principal * (apr / 365) * daysOver;
      const totalLateFee = flat + interestDue;
      const totalBalanceDue = principal + totalLateFee;
      const earlyPayAmount = principal * (1 - disc);
      const earlyPaySavings = principal - earlyPayAmount;
      const annualizedDiscountApr = (disc / (1 - disc)) * (365 / (netDays - discDays)) * 100;

      const schedule = [15, 30, 45, 60, 90].map((d) => {
        const fee = flat + principal * (apr / 365) * d;
        return [
          `${d}d`,
          cur(fee, locale, pref),
          cur(principal + fee, locale, pref),
        ];
      });

      return {
        metrics: [
          {
            label: pick(locale, "إجمالي المبلغ المستحق", "Total Balance Due"),
            value: cur(totalBalanceDue, locale, pref),
            highlight: true,
          },
          {
            label: pick(locale, "إجمالي غرامات وفوائد التأخير", "Total Late Fee + Interest"),
            value: cur(totalLateFee, locale, pref),
          },
          {
            label: pick(locale, "مبلغ السداد المبكر", "Early-Pay Invoice Total"),
            value: cur(earlyPayAmount, locale, pref),
          },
          {
            label: pick(locale, "التوفير عند السداد المبكر", "Early-Pay Savings"),
            value: cur(earlyPaySavings, locale, pref),
          },
          {
            label: pick(locale, "المعدل السنوي المكافئ للخصم", "Equivalent Discount APR"),
            value: `${fmt(annualizedDiscountApr, locale, 2)}%`,
          },
        ],
        breakdown: [
          { label: "Invoice Principal", value: principal, color: "#0ea5e9" },
          { label: "Accrued Late Interest", value: interestDue, color: "#f59e0b" },
          { label: "Flat Penalty", value: flat, color: "#ef4444" },
        ],
        schedule: {
          headers: [
            pick(locale, "التأخير", "Overdue"),
            pick(locale, "الغرامة والفائدة", "Late Fee"),
            pick(locale, "الإجمالي", "Total Due"),
          ],
          rows: schedule,
        },
      };
    },
  },
  {
    slug: "chargeback-dispute-ratio",
    category: "ecommerce",
    tags: ["trending"],
    featured: true,
    keywords: [
      "chargeback ratio calculator",
      "dispute loss calculator",
      "visa monitoring threshold",
      "rolling reserve calculator",
      "merchant risk ratio",
      "stripe dispute cost",
    ],
    name: "Chargeback Ratio, Dispute Loss & Reserve Calculator",
    nameAr: "حاسبة نسبة الاعتراضات المالية وخسائر النزاعات (Chargeback)",
    description:
      "Calculate your card chargeback ratio against Visa/Mastercard monitoring thresholds, true dispute cost per order, and rolling reserve cash-flow hold.",
    descriptionAr:
      "احسب نسبة الاعتراضات المالية مقارنةً بحدود المراقبة لدى Visa وMastercard، والتكلفة الحقيقية للنزاع وأثر الاحتياطي المتجدد على السيولة.",
    formula: "Ratio = (Disputes ÷ Total Orders) × 100  |  True Loss = (AOV + Fee + Shipping) × Disputes",
    fields: [
      { key: "monthlyOrders", label: "Monthly Card Transactions", labelAr: "عدد العمليات الشهرية", defaultValue: 2500, min: 1 },
      { key: "monthlyDisputes", label: "Monthly Chargebacks", labelAr: "عدد الاعتراضات الشهرية", defaultValue: 18, min: 0 },
      { key: "avgOrderValue", label: "Average Order Value (AOV)", labelAr: "متوسط قيمة الطلب", defaultValue: 85, min: 1 },
      { key: "disputeFee", label: "Processor Dispute Fee", labelAr: "رسوم النزاع لكل طلب", defaultValue: 15, min: 0 },
      { key: "shippingCost", label: "Fulfillment / Shipping Loss", labelAr: "خسارة الشحن والتنفيذ", defaultValue: 9, min: 0 },
      { key: "reservePct", label: "Rolling Reserve Hold (%)", labelAr: "نسبة الاحتياطي المتجدد (%)", defaultValue: 10, min: 0, max: 50 },
    ],
    examples: [
      {
        slug: "elevated-ratio-072",
        title: "2,500 Orders / 18 Disputes (0.72% Ratio)",
        titleAr: "2,500 طلب و18 نزاعاً (نسبة 0.72%)",
        summary: "Shows warning-zone risk and $1,962 monthly direct dispute loss.",
        summaryAr: "يوضح دخول منطقة التحذير وخسارة شهرية بقيمة 1,962$.",
        inputs: { monthlyOrders: 2500, monthlyDisputes: 18, avgOrderValue: 85, disputeFee: 15, shippingCost: 9, reservePct: 10 },
      },
      {
        slug: "healthy-store-015",
        title: "Healthy Store — 4,000 Orders / 6 Disputes (0.15%)",
        titleAr: "متجر سليم — 4,000 طلب و6 نزاعات (0.15%)",
        summary: "Safely below typical 0.65%–0.90% monitoring thresholds.",
        summaryAr: "ضمن النطاق الآمن وأقل بكثير من حدود المراقبة.",
        inputs: { monthlyOrders: 4000, monthlyDisputes: 6, avgOrderValue: 65, disputeFee: 15, shippingCost: 7, reservePct: 0 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const orders = Math.max(1, Math.round(num(v.monthlyOrders, 2500)));
      const disputes = Math.max(0, Math.round(num(v.monthlyDisputes, 18)));
      const aov = Math.max(0, num(v.avgOrderValue, 85));
      const fee = Math.max(0, num(v.disputeFee, 15));
      const ship = Math.max(0, num(v.shippingCost, 9));
      const reserve = Math.min(50, Math.max(0, num(v.reservePct, 10))) / 100;

      const ratioPct = (disputes / orders) * 100;
      const monthlyRevenue = orders * aov;
      const lossPerDispute = aov + fee + ship;
      const monthlyDisputeLoss = disputes * lossPerDispute;
      const annualDisputeLoss = monthlyDisputeLoss * 12;
      const reserveHeld = monthlyRevenue * reserve;
      const ordersNeededForSafe = Math.max(0, Math.ceil(disputes / 0.0065) - orders);

      const status =
        ratioPct >= 0.9
          ? pick(locale, "مرتفع (خطر المراقبة)", "High Risk (>= 0.9%)")
          : ratioPct >= 0.65
          ? pick(locale, "تحذير (0.65% – 0.9%)", "Early Warning")
          : pick(locale, "صحي (< 0.65%)", "Healthy (< 0.65%)");

      return {
        metrics: [
          {
            label: pick(locale, "نسبة الاعتراضات", "Chargeback Ratio"),
            value: `${fmt(ratioPct, locale, 2)}%`,
            highlight: true,
          },
          {
            label: pick(locale, "مستوى المخاطر", "Risk Status"),
            value: status,
          },
          {
            label: pick(locale, "إجمالي الخسارة الشهرية", "Monthly Dispute Loss"),
            value: cur(monthlyDisputeLoss, locale, pref),
          },
          {
            label: pick(locale, "الخسارة السنوية المتوقعة", "Annual Dispute Loss"),
            value: cur(annualDisputeLoss, locale, pref),
          },
          {
            label: pick(locale, "السيولة المحتجزة (الاحتياطي)", "Rolling Reserve Held"),
            value: cur(reserveHeld, locale, pref),
          },
          {
            label: pick(locale, "طلبات إضافية للوصول إلى 0.65%", "Extra Clean Orders for <0.65%"),
            value: fmt(ordersNeededForSafe, locale, 0),
          },
        ],
        breakdown: [
          { label: "Refunded Order Value", value: disputes * aov, color: "#ef4444" },
          { label: "Processor Dispute Fees", value: disputes * fee, color: "#f59e0b" },
          { label: "Fulfillment & Shipping Loss", value: disputes * ship, color: "#64748b" },
        ],
      };
    },
  },
];
