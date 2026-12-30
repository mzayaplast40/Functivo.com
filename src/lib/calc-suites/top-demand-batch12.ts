import { cur, fmt, num, pick, type CalculatorDefinition } from "./types";

/** Abramowitz & Stegun 7.1.26 erf approximation (max error ~1.5e-7). */
function erf(x: number): number {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const y =
    1 -
    (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) *
      t *
      Math.exp(-ax * ax));
  return sign * y;
}

function normalCdf(z: number): number {
  return 0.5 * (1 + erf(z / Math.SQRT2));
}

export const TOP_DEMAND_BATCH12_CALCULATORS: CalculatorDefinition[] = [
  /* ------------------------------------------------------------------------ */
  /* 1. Payment Processing Fee Calculator (ecommerce)                         */
  /* ------------------------------------------------------------------------ */
  {
    slug: "payment-processing-fee",
    category: "ecommerce",
    tags: ["trending"],
    featured: true,
    keywords: [
      "paypal fee calculator",
      "stripe fee calculator",
      "reverse fee calculator",
      "payment processing fee calculator",
      "stripe vs paypal fees",
      "merchant fee calculator",
      "net payout",
    ],
    name: "PayPal & Stripe Fee Calculator",
    nameAr: "حاسبة عمولة PayPal وStripe والدفع الإلكتروني",
    description:
      "Calculate exact merchant fees and net payout — or reverse-calculate the gross invoice amount needed to receive your target sum after percentage and fixed card fees.",
    descriptionAr:
      "احسب عمولة بوابات الدفع وصافي المبلغ المستلم بدقة، أو احسب المبلغ الإجمالي الذي يجب طلبه من العميل لتصلك قيمتك المستهدفة صافية بعد الخصم.",
    formula: "Net = Amt − (Amt·r + f)  |  Charge = (Target + f) ÷ (1 − r)",
    fields: [
      {
        key: "pfMode",
        label: "Calculation Mode",
        labelAr: "وضع الحساب",
        type: "select",
        defaultValue: "receive",
        options: [
          { value: "receive", label: "What I Receive (Forward)", labelAr: "الصافي الذي سأستلمه" },
          { value: "charge", label: "What to Charge (Reverse)", labelAr: "المبلغ المطلوب تحصيله" },
        ],
      },
      { key: "pfAmount", label: "Invoice / Target Amount", labelAr: "المبلغ / الصافي المستهدف", defaultValue: 1000, min: 1, max: 1000000, step: "10" },
      { key: "pfPctFee", label: "Percentage Fee (%)", labelAr: "النسبة المئوية للعمولة (%)", defaultValue: 2.9, min: 0, max: 20, step: "0.05" },
      { key: "pfFixedFee", label: "Fixed Fee per Transaction", labelAr: "الرسوم الثابتة لكل عملية", defaultValue: 0.3, min: 0, max: 25, step: "0.05" },
    ],
    examples: [
      {
        slug: "stripe-domestic-1000",
        title: "Stripe Domestic Card (2.9% + $0.30) on $1,000",
        titleAr: "عمولة Stripe المحلية (2.9% + $0.30) على $1,000",
        summary: "Deducts $29.30 in processing fees, leaving $970.70 net payout (2.93% effective rate).",
        summaryAr: "تُخصم عمولة 29.30$ ليصل الصافي إلى 970.70$ بنسبة فعلية 2.93%.",
        inputs: { pfMode: "receive", pfAmount: 1000, pfPctFee: 2.9, pfFixedFee: 0.3 },
      },
      {
        slug: "reverse-invoice-net-500",
        title: "Reverse Invoice — Net $500 (3.49% + $0.49)",
        titleAr: "حساب عكسي — صافي $500 بعد عمولة PayPal",
        summary: "Charge $518.59 gross so that after $18.59 in fees you keep exactly $500.00 net.",
        summaryAr: "اطلب من العميل 518.59$ لتبقى لك 500.00$ صافية بعد خصم 18.59$ عمولة.",
        inputs: { pfMode: "charge", pfAmount: 500, pfPctFee: 3.49, pfFixedFee: 0.49 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const mode = String(v.pfMode || "receive");
      const amount = Math.max(1, num(v.pfAmount, 1000));
      const pct = Math.max(0, Math.min(20, num(v.pfPctFee, 2.9))) / 100;
      const fixed = Math.max(0, num(v.pfFixedFee, 0.3));

      const gross = mode === "charge" ? (amount + fixed) / (1 - pct) : amount;
      const net = mode === "charge" ? amount : Math.max(0, amount - (amount * pct + fixed));
      const fee = gross - net;
      const effPct = (fee / gross) * 100;
      const pctPart = gross * pct;

      const presets = [
        { name: "Stripe Domestic", p: 2.9, f: 0.3 },
        { name: "Stripe International", p: 4.4, f: 0.3 },
        { name: "PayPal Standard", p: 3.49, f: 0.49 },
        { name: "PayPal Int'l", p: 4.99, f: 0.49 },
        { name: "Square In-Person", p: 2.6, f: 0.1 },
      ];

      return {
        metrics: [
          {
            label: mode === "charge"
              ? pick(locale, "المبلغ المطلوب تحصيله", "Amount to Charge")
              : pick(locale, "صافي المبلغ المستلم", "Net Payout Received"),
            value: cur(mode === "charge" ? gross : net, locale, pref),
            highlight: true,
          },
          {
            label: pick(locale, "إجمالي العمولة", "Total Processing Fee"),
            value: cur(fee, locale, pref),
          },
          {
            label: pick(locale, "النسبة الفعلية للعمولة", "Effective Fee Rate"),
            value: `${fmt(effPct, locale, 2)}%`,
          },
          {
            label: pick(locale, "قيمة النسبة المئوية", "Percentage Portion"),
            value: cur(pctPart, locale, pref),
          },
          {
            label: pick(locale, "الرسوم الثابتة", "Fixed Portion"),
            value: cur(fixed, locale, pref),
          },
          {
            label: pick(locale, "إجمالي الفاتورة", "Gross Transaction"),
            value: cur(gross, locale, pref),
          },
        ],
        breakdown: [
          { label: "Net Payout", value: Number(net.toFixed(2)), color: "#10b981" },
          { label: "Percentage Fee", value: Number(pctPart.toFixed(2)), color: "#f97316" },
          { label: "Fixed Fee", value: Number(fixed.toFixed(2)), color: "#ef4444" },
        ],
        schedule: {
          title: pick(locale, "مقارنة بوابات الدفع الشائعة", "Common Processor Fee Comparison"),
          headers: ["Processor", "Rate", "Fee", "Net / Gross"],
          rows: presets.map((pr) => {
            const pRate = pr.p / 100;
            const g = mode === "charge" ? (amount + pr.f) / (1 - pRate) : amount;
            const n = mode === "charge" ? amount : amount - (amount * pRate + pr.f);
            return [
              pr.name,
              `${pr.p}% + ${cur(pr.f, locale, pref)}`,
              cur(g - n, locale, pref),
              cur(mode === "charge" ? g : n, locale, pref),
            ];
          }),
        },
        note: pick(
          locale,
          "قد تفرض بعض المنصات رسومًا إضافية لتحويل العملات (1%–2.5%) عند الدفع بعملة مختلفة عن عملة حسابك.",
          "Cross-currency transactions often add a 1%–2.5% FX conversion fee on top of standard card processing rates."
        ),
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 2. Board Foot & Lumber Cost Calculator (construction)                    */
  /* ------------------------------------------------------------------------ */
  {
    slug: "board-foot-lumber-calculator",
    category: "construction",
    name: "Board Foot & Lumber Cost Calculator",
    nameAr: "حاسبة القدم اللوحية (Board Foot) وتكلفة الأخشاب",
    description:
      "Calculate board feet (BF), cubic meters (m³), total square footage, and lumber cost with optional waste allowance for hardwood slabs, decking, and framing timber.",
    descriptionAr:
      "احسب حجم الأخشاب بالقدم اللوحية (Board Foot) والمتر المكعب (m³) والمساحة والتكلفة الكلية مع نسبة الهدر لأعمال النجارة والبناء.",
    formula: "Board Feet (BF) = (Thickness″ × Width″ × Length′) ÷ 12 × Qty",
    fields: [
      { key: "bfThickIn", label: "Thickness (inches)", labelAr: "السماكة (بوصة)", defaultValue: 2, min: 0.25, max: 24, step: "0.25" },
      { key: "bfWidthIn", label: "Width (inches)", labelAr: "العرض (بوصة)", defaultValue: 6, min: 1, max: 60, step: "0.5" },
      { key: "bfLengthFt", label: "Length (feet)", labelAr: "الطول (قدم)", defaultValue: 8, min: 1, max: 40, step: "0.5" },
      { key: "bfQty", label: "Number of Boards", labelAr: "عدد الألواح", defaultValue: 10, min: 1, max: 5000, step: "1" },
      { key: "bfPricePerBf", label: "Price per Board Foot", labelAr: "السعر لكل قدم لوحية", defaultValue: 6.5, min: 0.1, max: 500, step: "0.25" },
      { key: "bfWastePct", label: "Waste / Cut Allowance (%)", labelAr: "نسبة الهدر والقص (%)", defaultValue: 10, min: 0, max: 50, step: "1" },
    ],
    examples: [
      {
        slug: "oak-planks-2x6x8",
        title: "10 Oak Planks — 2″ × 6″ × 8′ ($6.50/BF)",
        titleAr: "10 ألواح بلوط — 2″ × 6″ × 8′ بسعر $6.50/BF",
        summary: "8 BF per board (80 BF net, 88 BF with 10% waste) totaling $572.00.",
        summaryAr: "8 قدم لوحية للوح الواحد بإجمالي 88 BF مع 10% هدر وتكلفة 572.00$.",
        inputs: { bfThickIn: 2, bfWidthIn: 6, bfLengthFt: 8, bfQty: 10, bfPricePerBf: 6.5, bfWastePct: 10 },
      },
      {
        slug: "walnut-slabs-1x10x10",
        title: "6 Walnut Boards — 1″ × 10″ × 10′ ($12/BF)",
        titleAr: "6 ألواح جوز — 1″ × 10″ × 10′ بسعر $12/BF",
        summary: "Produces exactly 50 board feet (0.118 m³) with a total material cost of $600.00.",
        summaryAr: "إجمالي 50 قدم لوحية (0.118 م³) بتكلفة إجمالية 600.00$.",
        inputs: { bfThickIn: 1, bfWidthIn: 10, bfLengthFt: 10, bfQty: 6, bfPricePerBf: 12, bfWastePct: 0 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const t = Math.max(0.25, num(v.bfThickIn, 2));
      const w = Math.max(1, num(v.bfWidthIn, 6));
      const l = Math.max(1, num(v.bfLengthFt, 8));
      const qty = Math.max(1, Math.round(num(v.bfQty, 10)));
      const price = Math.max(0.1, num(v.bfPricePerBf, 6.5));
      const wastePct = Math.max(0, Math.min(50, num(v.bfWastePct, 10)));

      const bfPerPiece = (t * w * l) / 12;
      const baseBf = bfPerPiece * qty;
      const wasteBf = baseBf * (wastePct / 100);
      const totalBf = baseBf + wasteBf;
      const cubicM = totalBf * 0.002359737;
      const linearFt = l * qty;
      const sqFt = (w / 12) * l * qty;
      const totalCost = totalBf * price;
      const costPerPiece = bfPerPiece * price;

      const rows = [
        [pick(locale, "لكل لوح واحد", "Single Board"), `${fmt(bfPerPiece, locale, 2)} BF`, `${fmt(l, locale, 1)} ft`, cur(costPerPiece, locale, pref)],
        [pick(locale, "الإجمالي الصافي", "Project Net"), `${fmt(baseBf, locale, 2)} BF`, `${fmt(linearFt, locale, 1)} ft`, cur(baseBf * price, locale, pref)],
        [pick(locale, "نسبة الهدر والقص", "Waste Allowance"), `${fmt(wasteBf, locale, 2)} BF`, "—", cur(wasteBf * price, locale, pref)],
        [pick(locale, "إجمالي الطلبية", "Order Total"), `${fmt(totalBf, locale, 2)} BF`, `${fmt(cubicM, locale, 3)} m³`, cur(totalCost, locale, pref)],
      ];

      return {
        metrics: [
          {
            label: pick(locale, "إجمالي الأقدام اللوحية", "Total Board Feet"),
            value: `${fmt(totalBf, locale, 2)} BF`,
            highlight: true,
          },
          {
            label: pick(locale, "التكلفة الكلية", "Total Lumber Cost"),
            value: cur(totalCost, locale, pref),
          },
          {
            label: pick(locale, "الحجم بالمتر المكعب", "Volume (m³)"),
            value: `${fmt(cubicM, locale, 3)} m³`,
          },
          {
            label: pick(locale, "القدم اللوحية للوح", "BF per Board"),
            value: `${fmt(bfPerPiece, locale, 2)} BF`,
          },
          {
            label: pick(locale, "إجمالي المساحة السطحية", "Total Surface Area"),
            value: `${fmt(sqFt, locale, 1)} ft²`,
          },
          {
            label: pick(locale, "سعر اللوح الواحد", "Cost per Board"),
            value: cur(costPerPiece, locale, pref),
          },
        ],
        breakdown: [
          { label: "Base Lumber (BF)", value: Number(baseBf.toFixed(2)), color: "#d97706" },
          { label: "Waste Allowance (BF)", value: Number(wasteBf.toFixed(2)), color: "#94a3b8" },
        ],
        schedule: {
          title: pick(locale, "ملخص كميات وتكاليف الأخشاب", "Lumber Order Summary"),
          headers: ["Line Item", "Board Feet", "Length / m³", "Cost"],
          rows,
        },
        note: pick(
          locale,
          "تُباع الأخشاب الصلبة عادةً بقياس السماكة بالأرباع (4/4 = 1 بوصة، 8/4 = 2 بوصة) قبل الكشط والتنعيم.",
          "Hardwood lumber is typically priced using nominal rough thickness in quarters (4/4 = 1″, 8/4 = 2″) prior to planing."
        ),
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 3. Z-Score & Normal Distribution Probability Calculator (education)      */
  /* ------------------------------------------------------------------------ */
  {
    slug: "z-score-normal-probability",
    category: "education",
    name: "Z-Score & Normal Probability Calculator",
    nameAr: "حاسبة الدرجة المعيارية (Z-Score) والتوزيع الطبيعي",
    description:
      "Compute z-score, exact left-tail and right-tail cumulative probabilities, two-tailed p-value, percentile rank, and empirical 68–95–99.7% rule placement.",
    descriptionAr:
      "احسب الدرجة المعيارية (Z-Score) واحتمال الذيل الأيسر والأيمن وقيمة p-value والترتيب المئيني وموقع القيمة ضمن التوزيع الطبيعي.",
    formula: "z = (x − μ) ÷ σ;   P(Z ≤ z) = ½[1 + erf(z ÷ √2)]",
    fields: [
      { key: "zsValue", label: "Raw Score (x)", labelAr: "القيمة الخام (x)", defaultValue: 130, min: -1000000, max: 1000000, step: "1" },
      { key: "zsMean", label: "Population Mean (μ)", labelAr: "المتوسط الحسابي (μ)", defaultValue: 100, min: -1000000, max: 1000000, step: "1" },
      { key: "zsStdDev", label: "Standard Deviation (σ)", labelAr: "الانحراف المعياري (σ)", defaultValue: 15, min: 0.001, max: 100000, step: "1" },
    ],
    examples: [
      {
        slug: "iq-score-130",
        title: "IQ Score 130 (μ = 100, σ = 15)",
        titleAr: "درجة ذكاء 130 (المتوسط 100 والانحراف 15)",
        summary: "Exactly z = +2.00, placing the score at the 97.72nd percentile (top 2.28% right tail).",
        summaryAr: "الدرجة المعيارية z = +2.00 وتقع في المئين 97.72% (ضمن أعلى 2.28%).",
        inputs: { zsValue: 130, zsMean: 100, zsStdDev: 15 },
      },
      {
        slug: "standard-z-1-96",
        title: "Standard Normal Critical Value z = 1.96",
        titleAr: "القيمة الحرجة للتوزيع المعياري z = 1.96",
        summary: "Yields 97.50% left tail, 2.50% right tail, and exact 5.00% two-tailed significance (α = 0.05).",
        summaryAr: "تعطي 97.50% للذيل الأيسر و5.00% لاختبار الذيلين (مستوى دلالة 0.05).",
        inputs: { zsValue: 1.96, zsMean: 0, zsStdDev: 1 },
      },
    ],
    compute: (v, locale) => {
      const x = num(v.zsValue, 130);
      const mu = num(v.zsMean, 100);
      const sd = Math.max(0.001, num(v.zsStdDev, 15));

      const z = (x - mu) / sd;
      const pLeft = normalCdf(z);
      const pRight = 1 - pLeft;
      const pBetween = Math.max(0, normalCdf(Math.abs(z)) - normalCdf(-Math.abs(z)));
      const pTwoTail = 1 - pBetween;

      const rows = [
        ["z = −3.0", fmt(mu - 3 * sd, locale, 2), "0.13%", "99.87%"],
        ["z = −2.0", fmt(mu - 2 * sd, locale, 2), "2.28%", "97.72%"],
        ["z = −1.0", fmt(mu - sd, locale, 2), "15.87%", "84.13%"],
        ["z = 0.0 (μ)", fmt(mu, locale, 2), "50.00%", "50.00%"],
        ["z = +1.0", fmt(mu + sd, locale, 2), "84.13%", "15.87%"],
        ["z = +1.96", fmt(mu + 1.96 * sd, locale, 2), "97.50%", "2.50%"],
        ["z = +2.0", fmt(mu + 2 * sd, locale, 2), "97.72%", "2.28%"],
        ["z = +3.0", fmt(mu + 3 * sd, locale, 2), "99.87%", "0.13%"],
      ];

      return {
        metrics: [
          {
            label: pick(locale, "الدرجة المعيارية (Z-Score)", "Z-Score (z)"),
            value: `${z >= 0 ? "+" : ""}${fmt(z, locale, 4)}`,
            highlight: true,
          },
          {
            label: pick(locale, "الترتيب المئيني P(X ≤ x)", "Left-Tail P(X ≤ x)"),
            value: `${fmt(pLeft * 100, locale, 2)}%`,
          },
          {
            label: pick(locale, "الذيل الأيمن P(X ≥ x)", "Right-Tail P(X ≥ x)"),
            value: `${fmt(pRight * 100, locale, 2)}%`,
          },
          {
            label: pick(locale, "المساحة بين ±|z|", "Between −|z| & +|z|"),
            value: `${fmt(pBetween * 100, locale, 2)}%`,
          },
          {
            label: pick(locale, "قيمة p-value لذيلين", "Two-Tailed p-value"),
            value: `${fmt(pTwoTail, locale, 4)}`,
          },
          {
            label: pick(locale, "الانحراف عن المتوسط", "Deviation (x − μ)"),
            value: `${x - mu >= 0 ? "+" : ""}${fmt(x - mu, locale, 2)}`,
          },
        ],
        breakdown: [
          { label: "Left-Tail Area (%)", value: Number((pLeft * 100).toFixed(2)), color: "#0ea5e9" },
          { label: "Right-Tail Area (%)", value: Number((pRight * 100).toFixed(2)), color: "#f59e0b" },
        ],
        schedule: {
          title: pick(locale, "قيم مرجعية للتوزيع الطبيعي (μ, σ)", "Empirical Normal Curve Landmarks"),
          headers: ["Z Marker", "Raw Value (x)", "Left Tail", "Right Tail"],
          rows,
        },
        note: pick(
          locale,
          "وفق القاعدة التجريبية، تقع 68.27% من القيم ضمن ±1σ و95.45% ضمن ±2σ و99.73% ضمن ±3σ.",
          "Empirical rule: 68.27% of values fall within ±1σ, 95.45% within ±2σ, and 99.73% within ±3σ of the mean."
        ),
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 4. Paper Weight (GSM ↔ lb) & Ream Weight Calculator (publishing)         */
  /* ------------------------------------------------------------------------ */
  {
    slug: "paper-weight-gsm-converter",
    category: "publishing",
    name: "Paper Weight (GSM ↔ lb) & Ream Calculator",
    nameAr: "حاسبة وزن الورق (GSM ↔ lb) ورزم الطباعة",
    description:
      "Convert metric paper density (GSM) to US Bond, Text/Book, Cover/Cardstock, Index, and Bristol basis weights — plus compute exact sheet and ream weight in kg and lb.",
    descriptionAr:
      "حوّل كثافة الورق المترية (GSM) إلى جميع معايير الوزن الأمريكية (Bond / Text / Cover / Index / Bristol) مع حساب وزن الورقة الواحدة ورزمة الطباعة.",
    formula: "Sheet (g) = GSM × W(m) × H(m);   Bond lb ≈ GSM ÷ 3.76",
    fields: [
      { key: "pwGsm", label: "Paper Density (GSM / g/m²)", labelAr: "كثافة الورق (GSM)", defaultValue: 80, min: 20, max: 600, step: "5" },
      { key: "pwWidthCm", label: "Sheet Width (cm)", labelAr: "عرض الورقة (سم)", defaultValue: 21, min: 5, max: 150, step: "0.1" },
      { key: "pwHeightCm", label: "Sheet Height (cm)", labelAr: "ارتفاع الورقة (سم)", defaultValue: 29.7, min: 5, max: 150, step: "0.1" },
      { key: "pwSheets", label: "Sheets per Ream / Stack", labelAr: "عدد الأوراق في الرزمة", defaultValue: 500, min: 1, max: 50000, step: "50" },
    ],
    examples: [
      {
        slug: "a4-office-80gsm-500",
        title: "Standard A4 Office Paper — 80 GSM (500 Sheets)",
        titleAr: "ورق A4 مكتبي قياسي — 80 GSM (500 ورقة)",
        summary: "Equals 21.3 lb Bond / 54.1 lb Text; a 500-sheet ream weighs exactly 2.49 kg (5.50 lb).",
        summaryAr: "يعادل 21.3 lb Bond أو 54.1 lb Text ويزن 2.49 كجم لكل رزمة.",
        inputs: { pwGsm: 80, pwWidthCm: 21, pwHeightCm: 29.7, pwSheets: 500 },
      },
      {
        slug: "business-card-300gsm",
        title: "Heavy Cardstock — 300 GSM (250 Sheets)",
        titleAr: "كرتون سميك — 300 GSM (250 ورقة)",
        summary: "Equivalent to 110.8 lb Cover stock; 250 A4 sheets weigh 4.68 kg (10.3 lb).",
        summaryAr: "يعادل 110.8 lb Cover ويزن 4.68 كجم لـ 250 ورقة A4.",
        inputs: { pwGsm: 300, pwWidthCm: 21, pwHeightCm: 29.7, pwSheets: 250 },
      },
    ],
    compute: (v, locale) => {
      const gsm = Math.max(20, num(v.pwGsm, 80));
      const wCm = Math.max(5, num(v.pwWidthCm, 21));
      const hCm = Math.max(5, num(v.pwHeightCm, 29.7));
      const sheets = Math.max(1, Math.round(num(v.pwSheets, 500)));

      const bondLb = gsm / 3.76;
      const textLb = gsm / 1.48;
      const coverLb = gsm / 2.708;
      const indexLb = gsm / 1.808;
      const bristolLb = gsm / 2.198;

      const areaM2 = (wCm / 100) * (hCm / 100);
      const sheetG = gsm * areaM2;
      const totalKg = (sheetG * sheets) / 1000;
      const totalLb = totalKg * 2.20462262;
      const estThicknessMm = (gsm / 80) * 0.1 * sheets; // Approx uncoated caliper (~0.10mm for 80 GSM)

      const rows = [
        ["Bond / Writing (17×22″)", `${fmt(bondLb, locale, 1)} lb`, "Office / Letterhead"],
        ["Text / Book (25×38″)", `${fmt(textLb, locale, 1)} lb`, "Books / Flyers"],
        ["Cover / Cardstock (20×26″)", `${fmt(coverLb, locale, 1)} lb`, "Business Cards / Covers"],
        ["Index (25.5×30.5″)", `${fmt(indexLb, locale, 1)} lb`, "Index / Tab Dividers"],
        ["Bristol (22.5×28.5″)", `${fmt(bristolLb, locale, 1)} lb`, "Tickets / Packaging"],
      ];

      return {
        metrics: [
          {
            label: pick(locale, "وزن الرزمة (كجم / رطل)", "Stack / Ream Weight"),
            value: `${fmt(totalKg, locale, 2)} kg (${fmt(totalLb, locale, 2)} lb)`,
            highlight: true,
          },
          {
            label: pick(locale, "وزن الورقة الواحدة", "Single Sheet Weight"),
            value: `${fmt(sheetG, locale, 2)} g`,
          },
          {
            label: pick(locale, "المكافئ (Bond / Text)", "Bond / Text Equiv."),
            value: `${fmt(bondLb, locale, 1)} / ${fmt(textLb, locale, 1)} lb`,
          },
          {
            label: pick(locale, "المكافئ (Cover)", "Cover Stock Equiv."),
            value: `${fmt(coverLb, locale, 1)} lb`,
          },
          {
            label: pick(locale, "السماكة التقريبية للرزمة", "Est. Stack Height"),
            value: `${fmt(estThicknessMm, locale, 1)} mm`,
          },
          {
            label: pick(locale, "مساحة الورقة (سم²)", "Sheet Area"),
            value: `${fmt(wCm * hCm, locale, 1)} cm²`,
          },
        ],
        breakdown: [
          { label: "Bond Basis (lb)", value: Number(bondLb.toFixed(1)), color: "#0ea5e9" },
          { label: "Cover Basis (lb)", value: Number(coverLb.toFixed(1)), color: "#8b5cf6" },
          { label: "Text Basis (lb)", value: Number(textLb.toFixed(1)), color: "#10b981" },
        ],
        schedule: {
          title: pick(locale, "جدول التحويل لجميع معايير الوزن الأمريكية", "US Basis Weight Equivalents"),
          headers: ["Paper Grade", "Equivalent Weight", "Typical Use"],
          rows,
        },
        note: pick(
          locale,
          "تختلف السماكة الفعلية حسب نوع الورق (مطلي أم غير مطلي)؛ فالأوراق المطلية (Gloss/Silk) تكون أرق قليلاً بنفس قيمة GSM.",
          "Actual stack caliper varies by finish — coated gloss/silk sheets are slightly thinner than uncoated stock at the same GSM."
        ),
      };
    },
  },
];
