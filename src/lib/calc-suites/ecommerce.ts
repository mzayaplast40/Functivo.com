import { type CalculatorDefinition, cur, fmt, num, pct, pick, safeDiv } from "@/lib/calc-suites/types";

function normalCdf(z: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989422804014327 * Math.exp((-z * z) / 2);
  const p =
    d *
    t *
    (0.31938153 +
      t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return z >= 0 ? 1 - p : p;
}

export const ECOMMERCE_CALCULATORS: CalculatorDefinition[] = [
  {
    slug: "discount-price-calculator",
    category: "ecommerce",
    name: "Discount & Double Sale Price",
    nameAr: "حاسبة الخصم والسعر النهائي بعد الضريبة",
    description:
      "Calculate final sale price, total savings, stacked extra coupon discounts, and sales tax or VAT in one screen.",
    descriptionAr:
      "احسب السعر النهائي بعد الخصم الأساسي والكوبون الإضافي والضريبة مع عرض إجمالي التوفير الفعلي.",
    formula: "Final = Price × (1 - d₁) × (1 - d₂) × (1 + tax)",
    fields: [
      { key: "price", label: "Original Price", labelAr: "السعر الأصلي", defaultValue: 200, min: 0 },
      { key: "discount1", label: "Primary Discount (%)", labelAr: "الخصم الأساسي (%)", defaultValue: 25, min: 0, max: 100, step: "0.5" },
      { key: "discount2", label: "Extra Coupon (%)", labelAr: "كوبون خصم إضافي (%)", defaultValue: 10, min: 0, max: 100, step: "0.5" },
      { key: "tax", label: "Sales Tax / VAT (%)", labelAr: "ضريبة المبيعات / القيمة المضافة (%)", defaultValue: 15, min: 0, max: 50, step: "0.5" },
    ],
    examples: [
      {
        slug: "stacked-sale-200",
        title: "25% Off + 10% Coupon on $200",
        titleAr: "خصم 25% + كوبون 10% على 200",
        summary: "Shows why stacked discounts equal 32.5% total savings rather than 35%.",
        summaryAr: "يوضح لماذا يعادل الخصم المتراكم 32.5% وليس 35%.",
        inputs: { price: 200, discount1: 25, discount2: 10, tax: 15 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const price = Math.max(0, num(v.price, 200));
      const d1 = Math.min(100, Math.max(0, num(v.discount1, 25))) / 100;
      const d2 = Math.min(100, Math.max(0, num(v.discount2, 10))) / 100;
      const taxRate = Math.max(0, num(v.tax, 15)) / 100;

      const afterD1 = price * (1 - d1);
      const afterD2 = afterD1 * (1 - d2);
      const totalSavings = price - afterD2;
      const effectivePct = safeDiv(totalSavings, price, 0) * 100;
      const taxAmt = afterD2 * taxRate;
      const finalPay = afterD2 + taxAmt;

      return {
        metrics: [
          { label: "Final Price (After Tax)", value: cur(finalPay, locale, pref), highlight: true },
          { label: "Total Savings", value: cur(totalSavings, locale, pref) },
          { label: "Effective Discount Rate", value: pct(effectivePct, locale, 2) },
          { label: "Sale Price Before Tax", value: cur(afterD2, locale, pref) },
          { label: "Tax Amount", value: cur(taxAmt, locale, pref) },
        ],
        breakdown: [
          { label: "Sale Price Before Tax", value: afterD2, color: "#0ea5e9" },
          { label: "Total Savings", value: totalSavings, color: "#10b981" },
          { label: "Tax Amount", value: taxAmt, color: "#f59e0b" },
        ],
        schedule: {
          headers: ["Step", "Amount", "Percent"],
          rows: [
            ["Original Price", cur(price, locale, pref), "100.0%"],
            ["After Primary Discount", cur(afterD1, locale, pref), pct((1 - d1) * 100, locale, 1)],
            ["After Extra Coupon", cur(afterD2, locale, pref), pct((1 - d1) * (1 - d2) * 100, locale, 1)],
            ["Final Payable", cur(finalPay, locale, pref), pct(safeDiv(finalPay, price, 0) * 100, locale, 1)],
          ],
        },
      };
    },
  },
  {
    slug: "roas-breakeven",
    category: "ecommerce",
    name: "ROAS & Break-Even Ad Spend",
    nameAr: "حاسبة عائد الإعلانات ونقطة التعادل (ROAS)",
    description:
      "Calculate actual ROAS, minimum break-even ROAS, maximum affordable CPA, and net ad campaign profit.",
    descriptionAr:
      "احسب العائد الفعلي على الإنفاق الإعلاني ROAS، وأقل عائد للتعادل، وأقصى تكلفة استحواذ مربحة.",
    formula: "Break-Even ROAS = 1 ÷ Profit Margin | ROAS = Revenue ÷ Ad Spend",
    fields: [
      { key: "adSpend", label: "Total Ad Spend", labelAr: "إجمالي الإنفاق الإعلاني", defaultValue: 2500, min: 0 },
      { key: "revenue", label: "Attributed Ad Revenue", labelAr: "المبيعات الناتجة عن الإعلانات", defaultValue: 10000, min: 0 },
      { key: "aov", label: "Average Order Value (AOV)", labelAr: "متوسط قيمة الطلب", defaultValue: 80, min: 1 },
      { key: "marginPct", label: "Product Gross Margin (%)", labelAr: "هامش ربح المنتج (%)", defaultValue: 40, min: 1, max: 100, step: "0.5" },
    ],
    examples: [
      {
        slug: "ecommerce-4x-roas",
        title: "$2,500 Ad Spend Generating $10,000",
        titleAr: "إنفاق 2,500 بعائد مبيعات 10,000",
        summary: "4.0× ROAS compared against a 2.5× break-even threshold at 40% margin.",
        summaryAr: "مقارنة عائد 4× مع حد التعادل 2.5× عند هامش 40%.",
        inputs: { adSpend: 2500, revenue: 10000, aov: 80, marginPct: 40 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const spend = Math.max(0, num(v.adSpend, 2500));
      const rev = Math.max(0, num(v.revenue, 10000));
      const aov = Math.max(1, num(v.aov, 80));
      const margin = Math.min(1, Math.max(0.01, num(v.marginPct, 40) / 100));

      const roas = safeDiv(rev, spend, 0);
      const breakEvenRoas = 1 / margin;
      const grossProfit = rev * margin;
      const netProfit = grossProfit - spend;
      const maxCpa = aov * margin;
      const orders = safeDiv(rev, aov, 0);
      const actualCpa = safeDiv(spend, orders, 0);
      const roiPct = safeDiv(netProfit, spend, 0) * 100;

      return {
        metrics: [
          { label: "Actual ROAS", value: `${fmt(roas, locale, 2)}×`, highlight: true },
          { label: "Break-Even ROAS", value: `${fmt(breakEvenRoas, locale, 2)}×` },
          { label: "Net Campaign Profit", value: cur(netProfit, locale, pref) },
          { label: "Max Profitable CPA", value: cur(maxCpa, locale, pref) },
          { label: "Actual CPA", value: cur(actualCpa, locale, pref) },
          { label: "Ad ROI (%)", value: pct(roiPct, locale, 1) },
        ],
        breakdown: [
          { label: "COGS & Product Cost", value: Math.max(0, rev - grossProfit), color: "#64748b" },
          { label: "Ad Spend", value: spend, color: "#f59e0b" },
          { label: "Net Profit", value: Math.max(0, netProfit), color: "#10b981" },
        ],
      };
    },
  },
  {
    slug: "marketplace-seller-profit",
    category: "ecommerce",
    name: "Marketplace Seller Fee & Net Profit",
    nameAr: "حاسبة عمولات المتاجر وصافي ربح البائع",
    description:
      "Compute net profit per order on Amazon, eBay, Etsy, Noon, or Salla after referral, payment, shipping, and return fees.",
    descriptionAr:
      "احسب صافي الربح لكل طلب على منصات البيع بعد خصم عمولة المنصة، بوابة الدفع، الشحن، ونسبة المرتجعات.",
    formula: "Net = Price - COGS - Ship - (Price × Fee%) - FixedFee - ReturnAllowance",
    fields: [
      { key: "salePrice", label: "Selling Price", labelAr: "سعر البيع", defaultValue: 65, min: 0 },
      { key: "cogs", label: "Product Cost (COGS)", labelAr: "تكلفة المنتج", defaultValue: 22, min: 0 },
      { key: "shipping", label: "Fulfillment / Shipping Cost", labelAr: "تكلفة الشحن والتجهيز", defaultValue: 8, min: 0 },
      { key: "referralPct", label: "Marketplace Fee (%)", labelAr: "عمولة المنصة (%)", defaultValue: 15, min: 0, max: 60, step: "0.5" },
      { key: "paymentPct", label: "Payment Fee (%)", labelAr: "رسوم الدفع الإلكتروني (%)", defaultValue: 2.9, min: 0, max: 15, step: "0.1" },
      { key: "fixedFee", label: "Fixed Per-Order Fee", labelAr: "رسوم ثابتة لكل طلب", defaultValue: 0.3, min: 0, step: "0.1" },
      { key: "returnPct", label: "Expected Return Rate (%)", labelAr: "نسبة المرتجعات المتوقعة (%)", defaultValue: 4, min: 0, max: 50, step: "0.5" },
    ],
    examples: [
      {
        slug: "amazon-65-item",
        title: "$65 Marketplace Listing Breakdown",
        titleAr: "تفصيل ربح منتج بسعر 65",
        summary: "Typical 15% referral fee, 2.9% payment fee, $8 shipping, and 4% returns.",
        summaryAr: "عمولة 15% مع شحن 8 ومرتجعات 4%.",
        inputs: { salePrice: 65, cogs: 22, shipping: 8, referralPct: 15, paymentPct: 2.9, fixedFee: 0.3, returnPct: 4 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const price = Math.max(0, num(v.salePrice, 65));
      const cogs = Math.max(0, num(v.cogs, 22));
      const ship = Math.max(0, num(v.shipping, 8));
      const refFee = price * (Math.max(0, num(v.referralPct, 15)) / 100);
      const payFee = price * (Math.max(0, num(v.paymentPct, 2.9)) / 100) + Math.max(0, num(v.fixedFee, 0.3));
      const returnLoss = price * (Math.max(0, num(v.returnPct, 4)) / 100);
      const totalFees = refFee + payFee + returnLoss;
      const net = price - cogs - ship - totalFees;
      const marginPct = safeDiv(net, price, 0) * 100;
      const roiPct = safeDiv(net, cogs + ship, 0) * 100;

      return {
        metrics: [
          { label: "Net Profit Per Order", value: cur(net, locale, pref), highlight: true },
          { label: "Net Margin (%)", value: pct(marginPct, locale, 2) },
          { label: "Total Fees & Returns", value: cur(totalFees, locale, pref) },
          { label: "ROI on Unit Cost", value: pct(roiPct, locale, 1) },
          { label: "Marketplace Fee", value: cur(refFee, locale, pref) },
          { label: "Payment Fee", value: cur(payFee, locale, pref) },
        ],
        breakdown: [
          { label: "Cost Basis", value: cogs + ship, color: "#64748b" },
          { label: "Fees & Returns", value: totalFees, color: "#f59e0b" },
          { label: "Net Profit", value: Math.max(0, net), color: "#10b981" },
        ],
      };
    },
  },
  {
    slug: "dropshipping-profit",
    category: "ecommerce",
    name: "Dropshipping Daily & Unit Profit",
    nameAr: "حاسبة أرباح الدروبشيبينغ اليومية والشهرية",
    description:
      "Model daily and monthly dropshipping earnings across supplier cost, shipping, ad CPA, payment fees, and refunds.",
    descriptionAr:
      "احسب أرباح متجر الدروبشيبينغ اليومية والشهرية بناءً على تكلفة المورد والشحن والإعلان والمرتجعات.",
    formula: "Monthly Profit = Daily Orders × 30 × (Price - Supplier - Ship - CPA - Fees)",
    fields: [
      { key: "price", label: "Store Selling Price", labelAr: "سعر البيع بالمتجر", defaultValue: 49.9, min: 0, step: "0.1" },
      { key: "supplier", label: "Supplier Cost", labelAr: "تكلفة المورد", defaultValue: 14, min: 0, step: "0.5" },
      { key: "shipping", label: "Direct Shipping", labelAr: "تكلفة الشحن المباشر", defaultValue: 6, min: 0, step: "0.5" },
      { key: "cpa", label: "Ad Cost Per Order (CPA)", labelAr: "تكلفة الإعلان للطلب (CPA)", defaultValue: 13, min: 0, step: "0.5" },
      { key: "feePct", label: "Gateway Fee (%)", labelAr: "عمولة الدفع (%)", defaultValue: 3.2, min: 0, max: 20, step: "0.1" },
      { key: "refundPct", label: "Refund Rate (%)", labelAr: "نسبة الاسترداد (%)", defaultValue: 3, min: 0, max: 40, step: "0.5" },
      { key: "dailyOrders", label: "Orders Per Day", labelAr: "عدد الطلبات يومياً", defaultValue: 20, min: 1 },
    ],
    examples: [
      {
        slug: "20-orders-day",
        title: "20 Orders/Day Product Test",
        titleAr: "اختبار منتج بمعدل 20 طلباً يومياً",
        summary: "Shows unit net margin and 30-day profit projection.",
        summaryAr: "يوضح صافي ربح القطعة وإجمالي 30 يوماً.",
        inputs: { price: 49.9, supplier: 14, shipping: 6, cpa: 13, feePct: 3.2, refundPct: 3, dailyOrders: 20 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const price = Math.max(0, num(v.price, 49.9));
      const supplier = Math.max(0, num(v.supplier, 14));
      const ship = Math.max(0, num(v.shipping, 6));
      const cpa = Math.max(0, num(v.cpa, 13));
      const fees = price * (Math.max(0, num(v.feePct, 3.2)) / 100);
      const refund = price * (Math.max(0, num(v.refundPct, 3)) / 100);
      const orders = Math.max(1, Math.round(num(v.dailyOrders, 20)));

      const unitProfit = price - supplier - ship - cpa - fees - refund;
      const dailyProfit = unitProfit * orders;
      const monthlyProfit = dailyProfit * 30;
      const monthlyRev = price * orders * 30;
      const marginPct = safeDiv(unitProfit, price, 0) * 100;

      return {
        metrics: [
          { label: "Unit Net Profit", value: cur(unitProfit, locale, pref), highlight: true },
          { label: "Daily Net Profit", value: cur(dailyProfit, locale, pref) },
          { label: "30-Day Net Profit", value: cur(monthlyProfit, locale, pref) },
          { label: "30-Day Revenue", value: cur(monthlyRev, locale, pref) },
          { label: "Net Margin (%)", value: pct(marginPct, locale, 2) },
        ],
        breakdown: [
          { label: "Supplier & Shipping", value: supplier + ship, color: "#64748b" },
          { label: "Ad Cost (CPA)", value: cpa, color: "#f59e0b" },
          { label: "Fees & Refunds", value: fees + refund, color: "#ef4444" },
          { label: "Net Profit", value: Math.max(0, unitProfit), color: "#10b981" },
        ],
      };
    },
  },
  {
    slug: "inventory-turnover",
    category: "ecommerce",
    name: "Inventory Turnover & Days of Supply",
    nameAr: "حاسبة معدل دوران المخزون وأيام الكفاية",
    description:
      "Measure how quickly stock sells each year, Days Sales of Inventory (DSI), and average stock balance.",
    descriptionAr:
      "قس سرعة بيع المخزون سنوياً (معدل الدوران)، وعدد أيام كفاية المخزون الحالي، ومتوسط قيمة البضاعة.",
    formula: "Turnover = COGS ÷ Avg Inventory | DSI = 365 ÷ Turnover",
    fields: [
      { key: "cogs", label: "Annual COGS", labelAr: "تكلفة البضاعة المباعة سنوياً", defaultValue: 480000, min: 0 },
      { key: "startInv", label: "Beginning Inventory", labelAr: "مخزون أول المدة", defaultValue: 75000, min: 0 },
      { key: "endInv", label: "Ending Inventory", labelAr: "مخزون آخر المدة", defaultValue: 85000, min: 0 },
    ],
    examples: [
      {
        slug: "retail-6x-turn",
        title: "6× Annual Retail Stock Turn",
        titleAr: "معدل دوران 6 مرات سنوياً",
        summary: "About 61 days of inventory on hand for $480k annual COGS.",
        summaryAr: "نحو 61 يوماً من المخزون لتكلفة 480 ألف.",
        inputs: { cogs: 480000, startInv: 75000, endInv: 85000 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const cogs = Math.max(0, num(v.cogs, 480000));
      const startInv = Math.max(0, num(v.startInv, 75000));
      const endInv = Math.max(0, num(v.endInv, 85000));
      const avgInv = (startInv + endInv) / 2;
      const turns = safeDiv(cogs, avgInv, 0);
      const dsi = turns > 0 ? 365 / turns : 0;
      const monthlyCogs = cogs / 12;

      return {
        metrics: [
          { label: "Inventory Turnover", value: `${fmt(turns, locale, 2)}×`, highlight: true },
          { label: "Days of Inventory (DSI)", value: `${fmt(dsi, locale, 1)} d` },
          { label: "Average Inventory", value: cur(avgInv, locale, pref) },
          { label: "Avg Monthly COGS", value: cur(monthlyCogs, locale, pref) },
        ],
        breakdown: [
          { label: "Beginning Inventory", value: startInv, color: "#0ea5e9" },
          { label: "Ending Inventory", value: endInv, color: "#10b981" },
        ],
      };
    },
  },
  {
    slug: "eoq-reorder-quantity",
    category: "ecommerce",
    name: "Economic Order Quantity (EOQ)",
    nameAr: "حاسبة الكمية الاقتصادية للطلب (EOQ)",
    description:
      "Find the optimal purchase order size that minimizes combined annual ordering and warehouse holding costs.",
    descriptionAr:
      "احسب الحجم الأمثل لطلبية الشراء لتقليل مجموع تكاليف إصدار الطلبات وتخزين البضائع سنوياً.",
    formula: "EOQ = √(2 × D × S ÷ H)",
    fields: [
      { key: "annualDemand", label: "Annual Demand (Units)", labelAr: "الطلب السنوي (بالوحدات)", defaultValue: 12000, min: 1 },
      { key: "orderCost", label: "Cost Per Order", labelAr: "تكلفة إصدار الطلب الواحد", defaultValue: 120, min: 0 },
      { key: "holdingCost", label: "Annual Holding Cost / Unit", labelAr: "تكلفة تخزين الوحدة سنوياً", defaultValue: 4.5, min: 0.01, step: "0.1" },
    ],
    examples: [
      {
        slug: "warehouse-eoq-12k",
        title: "12,000 Units Annual Demand",
        titleAr: "طلب سنوي 12,000 وحدة",
        summary: "Optimal order size, order cycle days, and minimum annual inventory cost.",
        summaryAr: "الكمية المثلى ودورة الطلب وأقل تكلفة سنوية.",
        inputs: { annualDemand: 12000, orderCost: 120, holdingCost: 4.5 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const D = Math.max(1, num(v.annualDemand, 12000));
      const S = Math.max(0, num(v.orderCost, 120));
      const H = Math.max(0.01, num(v.holdingCost, 4.5));

      const eoq = Math.sqrt((2 * D * S) / H);
      const ordersPerYear = safeDiv(D, eoq, 0);
      const daysBetween = ordersPerYear > 0 ? 365 / ordersPerYear : 0;
      const annualOrderCost = ordersPerYear * S;
      const annualHoldCost = (eoq / 2) * H;
      const totalCost = annualOrderCost + annualHoldCost;

      return {
        metrics: [
          { label: "Optimal Order Qty (EOQ)", value: fmt(eoq, locale, 0), highlight: true },
          { label: "Orders Per Year", value: fmt(ordersPerYear, locale, 1) },
          { label: "Days Between Orders", value: `${fmt(daysBetween, locale, 1)} d` },
          { label: "Total Annual Cost", value: cur(totalCost, locale, pref) },
          { label: "Annual Ordering Cost", value: cur(annualOrderCost, locale, pref) },
          { label: "Annual Holding Cost", value: cur(annualHoldCost, locale, pref) },
        ],
        breakdown: [
          { label: "Annual Ordering Cost", value: annualOrderCost, color: "#0ea5e9" },
          { label: "Annual Holding Cost", value: annualHoldCost, color: "#f59e0b" },
        ],
      };
    },
  },
  {
    slug: "safety-stock-reorder",
    category: "ecommerce",
    name: "Safety Stock & Reorder Point",
    nameAr: "حاسبة مخزون الأمان ونقطة إعادة الطلب",
    description:
      "Prevent stockouts by calculating buffer safety stock and exact reorder trigger level using lead times and peak demand.",
    descriptionAr:
      "تجنب نفاد المخزون عبر حساب مخزون الأمان الاحتياطي ومستوى التنبيه الدقيق لإعادة الطلب.",
    formula: "Safety = (MaxD × MaxL) - (AvgD × AvgL) | ROP = (AvgD × AvgL) + Safety",
    fields: [
      { key: "avgDaily", label: "Average Daily Sales (Units)", labelAr: "متوسط المبيعات اليومية", defaultValue: 40, min: 1 },
      { key: "maxDaily", label: "Peak Daily Sales (Units)", labelAr: "أقصى مبيعات يومية", defaultValue: 65, min: 1 },
      { key: "avgLead", label: "Average Lead Time (Days)", labelAr: "متوسط مدة التوريد (أيام)", defaultValue: 10, min: 1 },
      { key: "maxLead", label: "Max Lead Time (Days)", labelAr: "أقصى مدة توريد (أيام)", defaultValue: 14, min: 1 },
    ],
    examples: [
      {
        slug: "peak-season-rop",
        title: "10–14 Day Supplier Lead Time",
        titleAr: "توريد خلال 10 إلى 14 يوماً",
        summary: "Buffers against both peak sales bursts and supplier delays.",
        summaryAr: "يحمي المتجر من ذروة الطلب وتأخر المورد.",
        inputs: { avgDaily: 40, maxDaily: 65, avgLead: 10, maxLead: 14 },
      },
    ],
    compute: (v, locale) => {
      const avgD = Math.max(1, num(v.avgDaily, 40));
      const maxD = Math.max(avgD, num(v.maxDaily, 65));
      const avgL = Math.max(1, num(v.avgLead, 10));
      const maxL = Math.max(avgL, num(v.maxLead, 14));

      const leadDemand = avgD * avgL;
      const safety = Math.max(0, maxD * maxL - leadDemand);
      const rop = leadDemand + safety;
      const coverDays = safeDiv(safety, avgD, 0);

      return {
        metrics: [
          { label: "Reorder Point (ROP)", value: fmt(rop, locale, 0), highlight: true },
          { label: "Safety Stock Buffer", value: fmt(safety, locale, 0) },
          { label: "Lead-Time Demand", value: fmt(leadDemand, locale, 0) },
          { label: "Buffer Cover Days", value: `${fmt(coverDays, locale, 1)} d` },
        ],
        breakdown: [
          { label: "Lead-Time Demand", value: leadDemand, color: "#0ea5e9" },
          { label: "Safety Stock Buffer", value: safety, color: "#10b981" },
        ],
      };
    },
  },
  {
    slug: "ab-test-significance",
    category: "ecommerce",
    name: "A/B Test Lift & Significance",
    nameAr: "حاسبة اختبار A/B والدلالة الإحصائية",
    description:
      "Compare two landing page or checkout variants with conversion rates, relative lift, z-score, and statistical confidence.",
    descriptionAr:
      "قارن نسختين من صفحة الهبوط أو الدفع لحساب معدل التحويل ونسبة التحسن ومستوى الثقة الإحصائية.",
    formula: "z = (pB - pA) ÷ √[p(1-p)(1/nA + 1/nB)]",
    fields: [
      { key: "visA", label: "Variant A Visitors", labelAr: "زوار النسخة A", defaultValue: 5000, min: 1 },
      { key: "convA", label: "Variant A Conversions", labelAr: "تحويلات النسخة A", defaultValue: 175, min: 0 },
      { key: "visB", label: "Variant B Visitors", labelAr: "زوار النسخة B", defaultValue: 5000, min: 1 },
      { key: "convB", label: "Variant B Conversions", labelAr: "تحويلات النسخة B", defaultValue: 225, min: 0 },
    ],
    examples: [
      {
        slug: "checkout-test-5k",
        title: "5,000 Visitors Checkout Test",
        titleAr: "اختبار 5,000 زائر لصفحة الدفع",
        summary: "3.5% vs 4.5% conversion rate achieving strong statistical confidence.",
        summaryAr: "مقارنة 3.5% مقابل 4.5% للتحقق من الثقة الإحصائية.",
        inputs: { visA: 5000, convA: 175, visB: 5000, convB: 225 },
      },
    ],
    compute: (v, locale) => {
      const nA = Math.max(1, num(v.visA, 5000));
      const cA = Math.min(nA, Math.max(0, num(v.convA, 175)));
      const nB = Math.max(1, num(v.visB, 5000));
      const cB = Math.min(nB, Math.max(0, num(v.convB, 225)));

      const pA = cA / nA;
      const pB = cB / nB;
      const lift = pA > 0 ? ((pB - pA) / pA) * 100 : 0;
      const pooled = (cA + cB) / (nA + nB);
      const se = Math.sqrt(pooled * (1 - pooled) * (1 / nA + 1 / nB));
      const z = se > 0 ? (pB - pA) / se : 0;
      const pVal = 2 * (1 - normalCdf(Math.abs(z)));
      const confidence = Math.max(0, Math.min(100, (1 - pVal) * 100));

      return {
        metrics: [
          { label: "Statistical Confidence", value: pct(confidence, locale, 2), highlight: true },
          { label: "Relative Lift (B vs A)", value: `${lift >= 0 ? "+" : ""}${fmt(lift, locale, 2)}%` },
          { label: "Variant A Rate", value: pct(pA * 100, locale, 2) },
          { label: "Variant B Rate", value: pct(pB * 100, locale, 2) },
          { label: "Z-Score", value: fmt(z, locale, 3) },
          { label: "Two-Sided p-Value", value: fmt(pVal, locale, 4) },
        ],
      };
    },
  },
  {
    slug: "cart-abandonment-recovery",
    category: "ecommerce",
    name: "Cart Abandonment Recovery",
    nameAr: "حاسبة استرداد السلال المتروكة",
    description:
      "Calculate monthly lost revenue from abandoned carts and how much automated email/SMS reminders recover annually.",
    descriptionAr:
      "احسب الإيرادات المفقودة شهرياً بسبب ترك السلال، والعائد السنوي المتوقع من رسائل التذكير والاسترداد.",
    formula: "Recovered = Abandoned Carts × AOV × Recovery%",
    fields: [
      { key: "carts", label: "Monthly Abandoned Carts", labelAr: "السلال المتروكة شهرياً", defaultValue: 1800, min: 0 },
      { key: "aov", label: "Average Order Value (AOV)", labelAr: "متوسط قيمة السلة", defaultValue: 75, min: 0 },
      { key: "recoveryPct", label: "Recovery Conversion (%)", labelAr: "نسبة الاسترداد (%)", defaultValue: 8, min: 0, max: 100, step: "0.5" },
      { key: "cost", label: "Monthly Automation Cost", labelAr: "تكلفة أداة التذكير شهرياً", defaultValue: 79, min: 0 },
    ],
    examples: [
      {
        slug: "recovery-1800-carts",
        title: "8% Recovery on 1,800 Carts",
        titleAr: "استرداد 8% من 1,800 سلة متروكة",
        summary: "Shows monthly and annual recovered revenue versus reminder tool cost.",
        summaryAr: "يوضح العائد الشهري والسنوي مقارنة بتكلفة الأداة.",
        inputs: { carts: 1800, aov: 75, recoveryPct: 8, cost: 79 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const carts = Math.max(0, num(v.carts, 1800));
      const aov = Math.max(0, num(v.aov, 75));
      const rate = Math.min(100, Math.max(0, num(v.recoveryPct, 8))) / 100;
      const cost = Math.max(0, num(v.cost, 79));

      const lostMonthly = carts * aov;
      const recoveredOrders = carts * rate;
      const recoveredMonthly = recoveredOrders * aov;
      const netMonthly = recoveredMonthly - cost;
      const netAnnual = netMonthly * 12;

      return {
        metrics: [
          { label: "Monthly Recovered Revenue", value: cur(recoveredMonthly, locale, pref), highlight: true },
          { label: "Annual Net Recovery", value: cur(netAnnual, locale, pref) },
          { label: "Monthly Lost Cart Value", value: cur(lostMonthly, locale, pref) },
          { label: "Recovered Orders / Mo", value: fmt(recoveredOrders, locale, 0) },
          { label: "Net Monthly Gain", value: cur(netMonthly, locale, pref) },
        ],
        breakdown: [
          { label: "Recovered Revenue", value: recoveredMonthly, color: "#10b981" },
          { label: "Still Unrecovered", value: Math.max(0, lostMonthly - recoveredMonthly), color: "#64748b" },
        ],
      };
    },
  },
  {
    slug: "wholesale-retail-pricing",
    category: "ecommerce",
    name: "Wholesale & Retail Keystone Pricing",
    nameAr: "حاسبة تسعير الجملة والتجزئة (MSRP)",
    description:
      "Compute wholesale price, suggested retail MSRP, distributor profit, and retail margin across every sales tier.",
    descriptionAr:
      "احسب سعر الجملة وسعر التجزئة المقترح وهامش ربح المصنّع وتاجر التجزئة لكل قطعة.",
    formula: "Wholesale = Cost ÷ (1 - W%) | MSRP = Wholesale ÷ (1 - R%)",
    fields: [
      { key: "cost", label: "Manufacturing / Landed Cost", labelAr: "تكلفة التصنيع والوصول", defaultValue: 18, min: 0, step: "0.5" },
      { key: "wholesaleMargin", label: "Wholesale Margin (%)", labelAr: "هامش ربح الجملة (%)", defaultValue: 40, min: 1, max: 90, step: "0.5" },
      { key: "retailMargin", label: "Retail Margin (%)", labelAr: "هامش ربح التجزئة (%)", defaultValue: 50, min: 1, max: 90, step: "0.5" },
    ],
    examples: [
      {
        slug: "keystone-apparel-18",
        title: "$18 Landed Cost Keystone Tier",
        titleAr: "تسعير منتج تكلفته 18 بنظام الجملة",
        summary: "40% wholesale margin and 50% keystone retail margin.",
        summaryAr: "هامش جملة 40% وهامش تجزئة 50%.",
        inputs: { cost: 18, wholesaleMargin: 40, retailMargin: 50 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const cost = Math.max(0, num(v.cost, 18));
      const wm = Math.min(0.95, Math.max(0.01, num(v.wholesaleMargin, 40) / 100));
      const rm = Math.min(0.95, Math.max(0.01, num(v.retailMargin, 50) / 100));

      const wholesale = cost / (1 - wm);
      const msrp = wholesale / (1 - rm);
      const wProfit = wholesale - cost;
      const rProfit = msrp - wholesale;
      const totalMarkup = safeDiv(msrp - cost, cost, 0) * 100;

      return {
        metrics: [
          { label: "Suggested Retail (MSRP)", value: cur(msrp, locale, pref), highlight: true },
          { label: "Wholesale Price", value: cur(wholesale, locale, pref) },
          { label: "Wholesale Profit / Unit", value: cur(wProfit, locale, pref) },
          { label: "Retail Profit / Unit", value: cur(rProfit, locale, pref) },
          { label: "Total Chain Markup (%)", value: pct(totalMarkup, locale, 1) },
        ],
        breakdown: [
          { label: "Cost Basis", value: cost, color: "#64748b" },
          { label: "Wholesale Profit", value: wProfit, color: "#0ea5e9" },
          { label: "Retail Profit", value: rProfit, color: "#10b981" },
        ],
      };
    },
  },
  {
    slug: "customer-churn-retention",
    category: "ecommerce",
    name: "Customer Churn & Retention Rate",
    nameAr: "حاسبة معدل فقدان العملاء والاحتفاظ",
    description:
      "Measure monthly customer churn, retention percentage, average lifetime months, and 12-month cohort survival.",
    descriptionAr:
      "احسب نسبة فقدان العملاء (Churn) ومعدل الاحتفاظ ومتوسط عمر العميل المتوقع خلال 12 شهراً.",
    formula: "Churn = Lost ÷ Start | Retention = (End - New) ÷ Start",
    fields: [
      { key: "startCust", label: "Customers at Period Start", labelAr: "العملاء في بداية الفترة", defaultValue: 1000, min: 1 },
      { key: "newCust", label: "New Customers Added", labelAr: "العملاء الجدد", defaultValue: 150, min: 0 },
      { key: "endCust", label: "Customers at Period End", labelAr: "العملاء في نهاية الفترة", defaultValue: 1090, min: 0 },
    ],
    examples: [
      {
        slug: "monthly-churn-6pct",
        title: "6% Monthly Churn Cohort",
        titleAr: "تحليل فقدان 6% شهرياً",
        summary: "Shows retention rate, implied customer lifespan, and 12-month survival.",
        summaryAr: "يعرض معدل الاحتفاظ وبقاء العملاء بعد سنة.",
        inputs: { startCust: 1000, newCust: 150, endCust: 1090 },
      },
    ],
    compute: (v, locale) => {
      const start = Math.max(1, num(v.startCust, 1000));
      const added = Math.max(0, num(v.newCust, 150));
      const end = Math.max(0, num(v.endCust, 1090));

      const retained = Math.max(0, Math.min(start, end - added));
      const lost = Math.max(0, start - retained);
      const churn = (lost / start) * 100;
      const retention = (retained / start) * 100;
      const lifespan = churn > 0 ? 100 / churn : 0;
      const cohort12m = Math.pow(retained / start, 12) * 100;

      return {
        metrics: [
          { label: "Churn Rate", value: pct(churn, locale, 2), highlight: true },
          { label: "Retention Rate", value: pct(retention, locale, 2) },
          { label: "Customers Lost", value: fmt(lost, locale, 0) },
          { label: "Avg Lifespan (Periods)", value: churn > 0 ? fmt(lifespan, locale, 1) : "∞" },
          { label: "12-Period Survival", value: pct(cohort12m, locale, 1) },
        ],
        breakdown: [
          { label: "Retained Customers", value: retained, color: "#10b981" },
          { label: "Lost Customers", value: lost, color: "#ef4444" },
          { label: "New Customers", value: added, color: "#0ea5e9" },
        ],
      };
    },
  },
  {
    slug: "coupon-bundle-aov",
    category: "ecommerce",
    name: "Bundle Pricing & AOV Lift",
    nameAr: "حاسبة عروض الباقات ورفع متوسط الطلب",
    description:
      "Compare single-unit profit against discounted multi-item bundles to ensure promotions actually grow total net profit.",
    descriptionAr:
      "قارن ربح القطعة الواحدة بربح باقة الخصم المتعددة للتأكد من أن العروض ترفع صافي أرباحك فعلياً.",
    formula: "Bundle Profit = (Price × Qty × (1 - Disc)) - (COGS × Qty) - OrderShip",
    fields: [
      { key: "unitPrice", label: "Single Item Price", labelAr: "سعر القطعة الواحدة", defaultValue: 35, min: 0 },
      { key: "unitCogs", label: "Single Item Cost", labelAr: "تكلفة القطعة", defaultValue: 12, min: 0 },
      { key: "orderShip", label: "Shipping Per Order", labelAr: "تكلفة الشحن للطلب", defaultValue: 5, min: 0 },
      { key: "bundleQty", label: "Items in Bundle", labelAr: "عدد القطع في الباقة", defaultValue: 3, min: 2, max: 20 },
      { key: "bundleDisc", label: "Bundle Discount (%)", labelAr: "نسبة خصم الباقة (%)", defaultValue: 15, min: 0, max: 80, step: "0.5" },
    ],
    examples: [
      {
        slug: "buy-3-save-15",
        title: "Buy 3, Save 15% Bundle Check",
        titleAr: "عرض اشترِ 3 ووفّر 15%",
        summary: "Verify AOV boost and profit increase vs single-unit order.",
        summaryAr: "قياس زيادة متوسط الطلب وصافي الربح لكل طلب.",
        inputs: { unitPrice: 35, unitCogs: 12, orderShip: 5, bundleQty: 3, bundleDisc: 15 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const price = Math.max(0, num(v.unitPrice, 35));
      const cogs = Math.max(0, num(v.unitCogs, 12));
      const ship = Math.max(0, num(v.orderShip, 5));
      const qty = Math.max(2, Math.round(num(v.bundleQty, 3)));
      const disc = Math.min(80, Math.max(0, num(v.bundleDisc, 15))) / 100;

      const singleProfit = price - cogs - ship;
      const bundlePrice = price * qty * (1 - disc);
      const bundleCost = cogs * qty + ship;
      const bundleProfit = bundlePrice - bundleCost;
      const profitLift = bundleProfit - singleProfit;
      const aovLiftPct = safeDiv(bundlePrice - price, price, 0) * 100;

      return {
        metrics: [
          { label: "Bundle Order Profit", value: cur(bundleProfit, locale, pref), highlight: true },
          { label: "Bundle Price (AOV)", value: cur(bundlePrice, locale, pref) },
          { label: "Single Order Profit", value: cur(singleProfit, locale, pref) },
          { label: "Extra Profit / Order", value: cur(profitLift, locale, pref) },
          { label: "AOV Lift (%)", value: pct(aovLiftPct, locale, 1) },
        ],
        breakdown: [
          { label: "Bundle Cost", value: bundleCost, color: "#64748b" },
          { label: "Bundle Net Profit", value: Math.max(0, bundleProfit), color: "#10b981" },
        ],
      };
    },
  },
  {
    slug: "product-pricing-margin",
    category: "ecommerce",
    name: "Product Pricing & Profit Margin Calculator",
    nameAr: "حاسبة تسعير المنتجات وهامش الربح المثالي",
    description:
      "Calculate the ideal selling price, net profit per unit, ROI, and break-even minimum price from product cost, shipping, platform fees, and target profit margin.",
    descriptionAr:
      "احسب سعر البيع المثالي وصافي الربح ونسبة العائد وأدنى سعر للتعادل بناءً على تكلفة المنتج والشحن وعمولة المنصة وهامش الربح المستهدف.",
    formula: "Ideal Price = (Cost + Shipping + Fixed Fee) ÷ (1 − Platform Fee% − Target Margin%)",
    fields: [
      { key: "productCost", label: "Product Cost (COGS)", labelAr: "تكلفة المنتج", defaultValue: 20, min: 0, step: "0.5" },
      { key: "shippingCost", label: "Shipping & Packaging", labelAr: "الشحن والتغليف", defaultValue: 5, min: 0, step: "0.5" },
      { key: "platformFeePct", label: "Platform & Payment Fee (%)", labelAr: "عمولة المنصة والدفع (%)", defaultValue: 12, min: 0, max: 60, step: "0.5" },
      { key: "fixedFee", label: "Fixed Per-Order Fee", labelAr: "رسوم ثابتة لكل طلب", defaultValue: 0.3, min: 0, step: "0.1" },
      { key: "targetMarginPct", label: "Target Net Profit Margin (%)", labelAr: "هامش الربح الصافي المستهدف (%)", defaultValue: 30, min: 1, max: 85, step: "0.5" },
    ],
    examples: [
      {
        slug: "ecommerce-25-target30",
        title: "$25 Landed Cost at 30% Net Margin",
        titleAr: "تسعير منتج بتكلفة 25 وهامش صافي 30%",
        summary: "Cost 20 + shipping 5 + 12% fee + 0.30 fixed fee yields an ideal price of 43.62 and 13.09 net profit.",
        summaryAr: "تكلفة 20 + شحن 5 + عمولة 12% + 0.30 رسوم ثابتة تعطي سعر بيع مثالي 43.62 وصافي ربح 13.09.",
        inputs: { productCost: 20, shippingCost: 5, platformFeePct: 12, fixedFee: 0.3, targetMarginPct: 30 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const productCost = Math.max(0, num(v.productCost, 20));
      const shippingCost = Math.max(0, num(v.shippingCost, 5));
      const feePct = Math.min(90, Math.max(0, num(v.platformFeePct, 12)));
      const fixedFee = Math.max(0, num(v.fixedFee, 0.3));
      const marginPct = Math.min(90, Math.max(0, num(v.targetMarginPct, 30)));

      const fee = feePct / 100;
      const margin = marginPct / 100;
      const baseCost = productCost + shippingCost + fixedFee;
      const feasible = fee + margin < 0.99;
      const denom = feasible ? 1 - fee - margin : 0.01;
      const idealPrice = baseCost / denom;
      const breakEvenPrice = baseCost / Math.max(0.01, 1 - fee);
      const platformFeeAmt = idealPrice * fee;
      const netProfit = idealPrice - platformFeeAmt - baseCost;
      const roiPct = safeDiv(netProfit, productCost + shippingCost, 0) * 100;
      const markupPct = safeDiv(idealPrice - baseCost, baseCost, 0) * 100;

      const marginTiers = [15, 20, 25, 30, 40];
      const scheduleRows = marginTiers.map((mPct) => {
        const m = mPct / 100;
        const okTier = fee + m < 0.99;
        if (!okTier) return [`${mPct}%`, "—", "—", "—", "—"];
        const tierPrice = baseCost / (1 - fee - m);
        const tierFee = tierPrice * fee + fixedFee;
        const tierProfit = tierPrice - tierFee - (productCost + shippingCost);
        const tierRoi = safeDiv(tierProfit, productCost + shippingCost, 0) * 100;
        return [
          `${mPct}%`,
          cur(tierPrice, locale, pref),
          cur(tierFee, locale, pref),
          cur(tierProfit, locale, pref),
          pct(tierRoi, locale, 1),
        ];
      });

      return {
        metrics: [
          {
            label: pick(locale, "سعر البيع المثالي", "Ideal Selling Price"),
            value: feasible ? cur(idealPrice, locale, pref) : pick(locale, "غير ممكن (العمولة + الهامش ≥ 100%)", "Not feasible (Fee + Margin ≥ 100%)"),
            highlight: true,
          },
          { label: pick(locale, "صافي الربح للقطعة", "Net Profit / Unit"), value: cur(Math.max(0, netProfit), locale, pref) },
          { label: pick(locale, "نسبة العائد على التكلفة (ROI)", "ROI on Cost (%)"), value: pct(roiPct, locale, 1) },
          { label: pick(locale, "نسبة الزيادة السعرية (Markup)", "Markup (%)"), value: pct(markupPct, locale, 1) },
          { label: pick(locale, "قيمة عمولة المنصة", "Platform Fee Amount"), value: cur(platformFeeAmt + fixedFee, locale, pref) },
          { label: pick(locale, "أدنى سعر للتعادل", "Break-Even Min Price"), value: cur(breakEvenPrice, locale, pref) },
        ],
        breakdown: feasible
          ? [
              { label: "Product & Shipping", value: productCost + shippingCost, color: "#64748b" },
              { label: "Platform & Fixed Fees", value: platformFeeAmt + fixedFee, color: "#f59e0b" },
              { label: "Net Profit", value: Math.max(0, netProfit), color: "#10b981" },
            ]
          : undefined,
        schedule: {
          headers: ["Target Margin", "Ideal Price", "Platform Fee", "Net Profit", "ROI (%)"],
          rows: scheduleRows,
        },
      };
    },
  },
];
