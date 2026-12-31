import { type CalculatorDefinition, cur, fmt, num, pct, pick, safeDiv } from "@/lib/calc-suites/types";
import { calculateMonthlyMortgagePayment } from "@/lib/viral/mortgageMath";

export const FINANCE_EXTRA_CALCULATORS: CalculatorDefinition[] = [
  {
    slug: "dca-averaging",
    category: "finance",
    name: "Dollar-Cost Averaging (DCA) Calculator",
    nameAr: "حاسبة متوسط تكلفة الشراء الدوري (DCA)",
    description: "Compute weighted average entry cost, accumulated units, and unrealized P/L across periodic purchases.",
    descriptionAr: "احسب متوسط سعر الشراء المرجح والوحدات المجمعة والربح أو الخسارة غير المحققة عبر دفعات متكررة.",
    formula: "Avg Cost = Total Capital Deployed ÷ Total Units Acquired",
    fields: [
      { key: "budget", label: "Amount per Purchase", labelAr: "مبلغ كل دفعة", defaultValue: 500, min: 1 },
      { key: "periods", label: "Number of Purchases", labelAr: "عدد الدفعات", defaultValue: 12, min: 1 },
      { key: "avgMarketPrice", label: "Average Execution Price", labelAr: "متوسط سعر التنفيذ", defaultValue: 48, min: 0.01, step: "any" },
      { key: "currentPrice", label: "Current Asset Price", labelAr: "السعر الحالي للأصل", defaultValue: 56, min: 0.01, step: "any" },
      { key: "feePct", label: "Fee per Trade (%)", labelAr: "رسوم كل عملية (%)", defaultValue: 0.25, min: 0, step: "0.05" },
    ],
    examples: [
      {
        slug: "monthly-dca-12m",
        title: "12-Month Recurring Buy Plan",
        titleAr: "خطة شراء شهري لمدة 12 شهراً",
        summary: "$500 monthly allocation with 0.25% execution fee.",
        summaryAr: "تخصيص 500 شهرياً برسوم تنفيذ 0.25%.",
        inputs: { budget: 500, periods: 12, avgMarketPrice: 48, currentPrice: 56, feePct: 0.25 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const budget = Math.max(1, num(v.budget, 500));
      const periods = Math.max(1, Math.floor(num(v.periods, 12)));
      const execPrice = Math.max(0.0001, num(v.avgMarketPrice, 48));
      const curPrice = Math.max(0, num(v.currentPrice, 56));
      const feePct = Math.max(0, num(v.feePct, 0.25)) / 100;
      const totalGross = budget * periods;
      const totalFees = totalGross * feePct;
      const netInvested = totalGross - totalFees;
      const units = netInvested / execPrice;
      const effectiveCost = safeDiv(totalGross, units, execPrice);
      const currentVal = units * curPrice;
      const pl = currentVal - totalGross;
      const roi = safeDiv(pl, totalGross, 0) * 100;
      return {
        metrics: [
          { label: pick(locale, "القيمة الحالية للمحفظة", "Current Value"), value: cur(currentVal, locale, pref), highlight: true },
          { label: pick(locale, "إجمالي الوحدات المجمعة", "Total Units"), value: fmt(units, locale, 4) },
          { label: pick(locale, "متوسط التكلفة الفعلي", "Effective Avg Cost"), value: cur(effectiveCost, locale, pref) },
          { label: pick(locale, "صافي الربح / الخسارة", "Unrealized P/L"), value: `${cur(pl, locale, pref)} (${pct(roi, locale)})` },
        ],
        breakdown: [
          { label: pick(locale, "رأس المال الصافي", "Net Principal"), value: netInvested, color: "#0284c7" },
          { label: pick(locale, "الرسوم", "Fees"), value: totalFees, color: "#64748b" },
          { label: pick(locale, "الربح الصافي", "Net Gain"), value: Math.max(0, pl), color: "#10b981" },
        ],
      };
    },
  },
  {
    slug: "position-size-risk",
    category: "finance",
    name: "Trade Position Size & Risk Manager",
    nameAr: "حاسبة حجم الصفقة وإدارة المخاطر",
    description: "Calculate optimal share or unit size from account balance, risk percentage, stop loss, and target.",
    descriptionAr: "احسب الحجم الأمثل للصفقة من رصيد المحفظة ونسبة المخاطرة وسعر الدخول ووقف الخسارة والهدف.",
    formula: "Position Units = (Account × Risk %) ÷ |Entry − Stop Loss|",
    fields: [
      { key: "account", label: "Account Balance", labelAr: "رصيد الحساب", defaultValue: 25000, min: 1 },
      { key: "riskPct", label: "Risk per Trade (%)", labelAr: "نسبة المخاطرة (%)", defaultValue: 1.5, min: 0.1, step: "0.1" },
      { key: "entry", label: "Entry Price", labelAr: "سعر الدخول", defaultValue: 120, min: 0.01, step: "any" },
      { key: "stop", label: "Stop-Loss Price", labelAr: "سعر وقف الخسارة", defaultValue: 114, min: 0.01, step: "any" },
      { key: "target", label: "Take-Profit Target", labelAr: "سعر جني الأرباح", defaultValue: 138, min: 0.01, step: "any" },
    ],
    examples: [
      {
        slug: "equity-swing-15pct",
        title: "1.5% Risk Swing Setup",
        titleAr: "صفقة سوينغ بمخاطرة 1.5%",
        summary: "25,000 account risking 1.5% with 3:1 reward-to-risk ratio.",
        summaryAr: "حساب 25,000 بمخاطرة 1.5% ونسبة عائد إلى مخاطرة 3:1.",
        inputs: { account: 25000, riskPct: 1.5, entry: 120, stop: 114, target: 138 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const account = Math.max(1, num(v.account, 25000));
      const riskPct = Math.max(0.01, num(v.riskPct, 1.5));
      const entry = Math.max(0.0001, num(v.entry, 120));
      const stop = Math.max(0.0001, num(v.stop, 114));
      const target = Math.max(0.0001, num(v.target, 138));
      const riskBudget = account * (riskPct / 100);
      const perUnitRisk = Math.max(0.0001, Math.abs(entry - stop));
      const units = riskBudget / perUnitRisk;
      const capitalRequired = units * entry;
      const rewardPerUnit = Math.abs(target - entry);
      const rr = safeDiv(rewardPerUnit, perUnitRisk, 0);
      const potentialProfit = units * rewardPerUnit;
      return {
        metrics: [
          { label: pick(locale, "حجم الصفقة (وحدة)", "Position Size (Units)"), value: fmt(units, locale, 2), highlight: true },
          { label: pick(locale, "قيمة الصفقة الإجمالية", "Position Capital"), value: cur(capitalRequired, locale, pref) },
          { label: pick(locale, "الحد الأقصى للخسارة", "Max Risk Amount"), value: cur(riskBudget, locale, pref) },
          { label: pick(locale, "نسبة العائد للمخاطرة", "Reward : Risk"), value: `${fmt(rr, locale, 2)} : 1 (${cur(potentialProfit, locale, pref)})` },
        ],
      };
    },
  },
  {
    slug: "investment-pl",
    category: "finance",
    name: "Investment Profit & Loss (Long / Short)",
    nameAr: "حاسبة ربح وخسارة الاستثمار (شراء / بيع)",
    description: "Measure gross and net trade profit, commissions, and exact break-even exit price.",
    descriptionAr: "احسب صافي الربح والخسارة بعد العمولات وسعر التعادل الدقيق لصفقات الشراء والبيع.",
    formula: "Net P/L = (Exit − Entry) × Shares × Direction − Fees",
    fields: [
      {
        key: "side",
        label: "Direction",
        labelAr: "اتجاه الصفقة",
        type: "select",
        defaultValue: "long",
        options: [
          { value: "long", label: "Long (Buy)", labelAr: "شراء (Long)" },
          { value: "short", label: "Short (Sell)", labelAr: "بيع (Short)" },
        ],
      },
      { key: "shares", label: "Quantity / Shares", labelAr: "عدد الأسهم / الوحدات", defaultValue: 150, min: 0.01, step: "any" },
      { key: "entry", label: "Entry Price", labelAr: "سعر الدخول", defaultValue: 64, min: 0.01, step: "any" },
      { key: "exit", label: "Exit Price", labelAr: "سعر الخروج", defaultValue: 74.5, min: 0.01, step: "any" },
      { key: "fees", label: "Total Entry + Exit Fees", labelAr: "إجمالي عمولات الدخول والخروج", defaultValue: 18, min: 0 },
    ],
    examples: [
      {
        slug: "long-150-shares",
        title: "Long 150 Shares Trade",
        titleAr: "صفقة شراء 150 سهماً",
        summary: "Entry 64, exit 74.5 with 18 total fees.",
        summaryAr: "دخول 64 وخروج 74.5 بعمولة إجمالية 18.",
        inputs: { side: "long", shares: 150, entry: 64, exit: 74.5, fees: 18 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const sign = String(v.side) === "short" ? -1 : 1;
      const shares = Math.max(0.0001, num(v.shares, 150));
      const entry = Math.max(0.0001, num(v.entry, 64));
      const exit = Math.max(0, num(v.exit, 74.5));
      const fees = Math.max(0, num(v.fees, 18));
      const gross = (exit - entry) * shares * sign;
      const net = gross - fees;
      const basis = shares * entry;
      const roi = safeDiv(net, basis, 0) * 100;
      const breakeven = entry + sign * safeDiv(fees, shares, 0);
      return {
        metrics: [
          { label: pick(locale, "صافي الربح / الخسارة", "Net Profit / Loss"), value: cur(net, locale, pref), highlight: true },
          { label: pick(locale, "العائد الصافي (%)", "Net Return (%)"), value: pct(roi, locale) },
          { label: pick(locale, "سعر التعادل", "Break-Even Price"), value: cur(breakeven, locale, pref) },
          { label: pick(locale, "إجمالي التكلفة", "Cost Basis"), value: cur(basis, locale, pref) },
        ],
      };
    },
  },
  {
    slug: "portfolio-rebalance",
    category: "finance",
    name: "Portfolio Asset Rebalance Calculator",
    nameAr: "حاسبة إعادة توازن المحفظة الاستثمارية",
    description: "Compare current holdings across Equities, Bonds, and Cash against target allocation weights.",
    descriptionAr: "قارن الأوزان الحالية للأسهم والسندات والسيولة بالأوزان المستهدفة واحسب مبالغ الشراء أو البيع.",
    formula: "Trade Delta = (Total Portfolio × Target Weight %) − Current Value",
    fields: [
      { key: "eqCur", label: "Current Equities", labelAr: "القيمة الحالية للأسهم", defaultValue: 68000, min: 0 },
      { key: "bondCur", label: "Current Bonds / Sukuk", labelAr: "القيمة الحالية للسندات/الصكوك", defaultValue: 22000, min: 0 },
      { key: "cashCur", label: "Current Cash / Gold", labelAr: "القيمة الحالية للنقد/الذهب", defaultValue: 10000, min: 0 },
      { key: "eqTgt", label: "Target Equities (%)", labelAr: "النسبة المستهدفة للأسهم (%)", defaultValue: 60, min: 0, max: 100 },
      { key: "bondTgt", label: "Target Bonds (%)", labelAr: "النسبة المستهدفة للسندات (%)", defaultValue: 30, min: 0, max: 100 },
    ],
    examples: [
      {
        slug: "rebalance-60-30-10",
        title: "60/30/10 Classic Rebalance",
        titleAr: "إعادة توازن 60 / 30 / 10",
        summary: "Adjusting 100,000 portfolio back to 60% equities, 30% bonds, 10% cash.",
        summaryAr: "إعادة ضبط محفظة بقيمة 100,000 إلى أوزان 60% أسهم و30% سندات و10% نقد.",
        inputs: { eqCur: 68000, bondCur: 22000, cashCur: 10000, eqTgt: 60, bondTgt: 30 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const eq = Math.max(0, num(v.eqCur, 68000));
      const bd = Math.max(0, num(v.bondCur, 22000));
      const ca = Math.max(0, num(v.cashCur, 10000));
      const total = Math.max(1, eq + bd + ca);
      const eqTgt = Math.min(100, Math.max(0, num(v.eqTgt, 60)));
      const bdTgt = Math.min(100 - eqTgt, Math.max(0, num(v.bondTgt, 30)));
      const caTgt = Math.max(0, 100 - eqTgt - bdTgt);
      const dEq = total * (eqTgt / 100) - eq;
      const dBd = total * (bdTgt / 100) - bd;
      const dCa = total * (caTgt / 100) - ca;
      return {
        metrics: [
          { label: pick(locale, "إجمالي المحفظة", "Total Portfolio"), value: cur(total, locale, pref), highlight: true },
          { label: pick(locale, "تعديل الأسهم", "Equities Adjustment"), value: `${dEq >= 0 ? "+" : ""}${cur(dEq, locale, pref)}` },
          { label: pick(locale, "تعديل السندات", "Bonds Adjustment"), value: `${dBd >= 0 ? "+" : ""}${cur(dBd, locale, pref)}` },
          { label: pick(locale, "تعديل النقد/الذهب", "Cash Adjustment"), value: `${dCa >= 0 ? "+" : ""}${cur(dCa, locale, pref)}` },
        ],
        breakdown: [
          { label: pick(locale, "الأسهم المستهدفة", "Target Equities"), value: total * (eqTgt / 100), color: "#f59e0b" },
          { label: pick(locale, "السندات المستهدفة", "Target Bonds"), value: total * (bdTgt / 100), color: "#0284c7" },
          { label: pick(locale, "النقد المستهدف", "Target Cash"), value: total * (caTgt / 100), color: "#10b981" },
        ],
      };
    },
  },
  {
    slug: "dividend-income",
    category: "finance",
    name: "Dividend Income & Yield Projection",
    nameAr: "حاسبة دخل التوزيعات النقدية ونموها",
    description: "Estimate annual and monthly net dividend payouts after withholding tax and dividend growth.",
    descriptionAr: "قدّر الدخل السنوي والشهري الصافي من توزيعات الأسهم بعد الضريبة ومعدل النمو السنوي.",
    formula: "Net Annual Dividend = Shares × DPS × (1 − Tax Rate)",
    fields: [
      { key: "shares", label: "Number of Shares", labelAr: "عدد الأسهم", defaultValue: 500, min: 1 },
      { key: "sharePrice", label: "Current Share Price", labelAr: "سعر السهم الحالي", defaultValue: 45, min: 0.01, step: "any" },
      { key: "dps", label: "Annual Dividend per Share", labelAr: "التوزيع السنوي للسهم", defaultValue: 2.1, min: 0, step: "0.05" },
      { key: "taxPct", label: "Withholding Tax (%)", labelAr: "ضريبة الاستقطاع (%)", defaultValue: 15, min: 0, max: 60 },
      { key: "growthPct", label: "Annual Dividend Growth (%)", labelAr: "نمو التوزيع السنوي (%)", defaultValue: 6, min: 0 },
    ],
    examples: [
      {
        slug: "dividend-500-shares",
        title: "500-Share Dividend Stream",
        titleAr: "محفظة توزيعات من 500 سهم",
        summary: "4.67% gross yield growing at 6% annually with 15% tax.",
        summaryAr: "عائد 4.67% ينمو 6% سنوياً مع استقطاع 15%.",
        inputs: { shares: 500, sharePrice: 45, dps: 2.1, taxPct: 15, growthPct: 6 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const shares = Math.max(1, num(v.shares, 500));
      const price = Math.max(0.01, num(v.sharePrice, 45));
      const dps = Math.max(0, num(v.dps, 2.1));
      const tax = Math.min(99, Math.max(0, num(v.taxPct, 15))) / 100;
      const g = Math.max(0, num(v.growthPct, 6)) / 100;
      const grossAnn = shares * dps;
      const netAnn = grossAnn * (1 - tax);
      const netMonthly = netAnn / 12;
      const yieldPct = safeDiv(dps, price, 0) * 100;
      const yr5 = netAnn * Math.pow(1 + g, 5);
      return {
        metrics: [
          { label: pick(locale, "صافي الدخل السنوي", "Net Annual Dividends"), value: cur(netAnn, locale, pref), highlight: true },
          { label: pick(locale, "متوسط الدخل الشهري", "Monthly Average"), value: cur(netMonthly, locale, pref) },
          { label: pick(locale, "العائد الإجمالي (%)", "Gross Yield"), value: pct(yieldPct, locale) },
          { label: pick(locale, "التوزيع المتوقع في السنة 5", "Projected Year 5 Net"), value: cur(yr5, locale, pref) },
        ],
      };
    },
  },
  {
    slug: "dcf-valuation",
    category: "finance",
    name: "DCF Intrinsic Stock Valuation",
    nameAr: "تقييم الأسهم بالتدفقات النقدية المخصومة (DCF)",
    description: "Compute fair value per share using multi-year free cash flow growth, WACC discount rate, and margin of safety.",
    descriptionAr: "احسب القيمة العادلة للسهم عبر خصم التدفقات النقدية الحرة والقيمة النهائية وهامش الأمان.",
    formula: "Intrinsic Value = [Σ FCFₜ/(1+r)ᵗ + TV/(1+r)ⁿ + Cash − Debt] ÷ Shares",
    fields: [
      { key: "fcf", label: "Current Free Cash Flow", labelAr: "التدفق النقدي الحر الحالي", defaultValue: 1200, min: 1 },
      { key: "growthPct", label: "5-Year FCF Growth (%)", labelAr: "نمو التدفقات لمدة 5 سنوات (%)", defaultValue: 11, step: "0.5" },
      { key: "waccPct", label: "Discount Rate / WACC (%)", labelAr: "معدل الخصم (%)", defaultValue: 9.5, min: 1, step: "0.25" },
      { key: "termPct", label: "Terminal Growth (%)", labelAr: "النمو الدائم (%)", defaultValue: 2.5, min: 0, step: "0.25" },
      { key: "shares", label: "Diluted Shares", labelAr: "عدد الأسهم المخففة", defaultValue: 100, min: 0.1 },
      { key: "mosPct", label: "Margin of Safety (%)", labelAr: "هامش الأمان (%)", defaultValue: 20, min: 0, max: 60 },
    ],
    examples: [
      {
        slug: "dcf-growth-co",
        title: "5-Year Growth DCF Model",
        titleAr: "نموذج تقييم DCF لـ 5 سنوات",
        summary: "11% FCF growth discounted at 9.5% with 20% margin of safety.",
        summaryAr: "نمو تدفقات 11% بمعدل خصم 9.5% وهامش أمان 20%.",
        inputs: { fcf: 1200, growthPct: 11, waccPct: 9.5, termPct: 2.5, shares: 100, mosPct: 20 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const fcf0 = Math.max(0.01, num(v.fcf, 1200));
      const g = num(v.growthPct, 11) / 100;
      const wacc = Math.max(0.005, num(v.waccPct, 9.5) / 100);
      const tg = Math.min(wacc - 0.005, Math.max(0, num(v.termPct, 2.5) / 100));
      const shares = Math.max(0.001, num(v.shares, 100));
      const mos = Math.min(90, Math.max(0, num(v.mosPct, 20))) / 100;
      let pvSum = 0;
      let fcf = fcf0;
      for (let t = 1; t <= 5; t++) {
        fcf *= 1 + g;
        pvSum += fcf / Math.pow(1 + wacc, t);
      }
      const tv = (fcf * (1 + tg)) / Math.max(0.001, wacc - tg);
      const pvTv = tv / Math.pow(1 + wacc, 5);
      const ev = pvSum + pvTv;
      const fairShare = ev / shares;
      const buyTarget = fairShare * (1 - mos);
      return {
        metrics: [
          { label: pick(locale, "القيمة العادلة للسهم", "Fair Value / Share"), value: cur(fairShare, locale, pref), highlight: true },
          { label: pick(locale, "سعر الشراء بهامش الأمان", "Safety Buy Price"), value: cur(buyTarget, locale, pref) },
          { label: pick(locale, "قيمة المنشأة الإجمالية", "Enterprise Value"), value: cur(ev, locale, pref) },
          { label: pick(locale, "القيمة الحالية للتدفقات", "PV of 5Y Cash Flows"), value: cur(pvSum, locale, pref) },
        ],
      };
    },
  },
  {
    slug: "options-profit",
    category: "finance",
    name: "Options Call / Put Expiry Payoff",
    nameAr: "حاسبة ربح وخسارة عقود الخيارات (Call / Put)",
    description: "Calculate option contract intrinsic value, break-even strike, and net expiration payoff.",
    descriptionAr: "احسب القيمة الجوهرية ونقطة التعادل وصافي الربح أو الخسارة عند انتهاء عقد الخيار.",
    formula: "Call Payoff = max(0, Spot − Strike) − Premium",
    fields: [
      {
        key: "optType",
        label: "Option Type",
        labelAr: "نوع العقد",
        type: "select",
        defaultValue: "call",
        options: [
          { value: "call", label: "Call Option", labelAr: "عقد شراء (Call)" },
          { value: "put", label: "Put Option", labelAr: "عقد بيع (Put)" },
        ],
      },
      { key: "contracts", label: "Contracts (×100 shares)", labelAr: "عدد العقود (×100 سهم)", defaultValue: 2, min: 1 },
      { key: "strike", label: "Strike Price", labelAr: "سعر التنفيذ (Strike)", defaultValue: 150, min: 0.01 },
      { key: "premium", label: "Option Premium / Share", labelAr: "قسط العقد للسهم", defaultValue: 4.5, min: 0.01, step: "0.05" },
      { key: "spot", label: "Stock Price at Expiry", labelAr: "سعر السهم عند الانتهاء", defaultValue: 162, min: 0 },
    ],
    examples: [
      {
        slug: "long-call-150",
        title: "2 Long Call Contracts ($150 Strike)",
        titleAr: "شراء عقدي Call بسعر تنفيذ 150",
        summary: "Premium 4.50, stock settles at 162 at expiration.",
        summaryAr: "قسط 4.50 وسعر السهم عند الإغلاق 162.",
        inputs: { optType: "call", contracts: 2, strike: 150, premium: 4.5, spot: 162 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const isCall = String(v.optType) !== "put";
      const contracts = Math.max(1, Math.floor(num(v.contracts, 2)));
      const strike = Math.max(0.01, num(v.strike, 150));
      const prem = Math.max(0, num(v.premium, 4.5));
      const spot = Math.max(0, num(v.spot, 162));
      const intrinsic = isCall ? Math.max(0, spot - strike) : Math.max(0, strike - spot);
      const totalCost = contracts * 100 * prem;
      const totalValue = contracts * 100 * intrinsic;
      const net = totalValue - totalCost;
      const be = isCall ? strike + prem : strike - prem;
      return {
        metrics: [
          { label: pick(locale, "صافي الربح / الخسارة", "Net Expiry P/L"), value: cur(net, locale, pref), highlight: true },
          { label: pick(locale, "سعر التعادل", "Break-Even Price"), value: cur(be, locale, pref) },
          { label: pick(locale, "تكلفة الأقساط المدفوعة", "Premium Paid"), value: cur(totalCost, locale, pref) },
          { label: pick(locale, "القيمة الجوهرية للعقود", "Intrinsic Value"), value: cur(totalValue, locale, pref) },
        ],
      };
    },
  },
  {
    slug: "bond-yield",
    category: "finance",
    name: "Bond Yield-to-Maturity (YTM)",
    nameAr: "حاسبة عائد السندات حتى الاستحقاق (YTM)",
    description: "Solve Yield-to-Maturity, current yield, and total coupon cash flow for fixed-income bonds.",
    descriptionAr: "احسب العائد حتى الاستحقاق والعائد الجاري وإجمالي الكوبونات للسندات والصكوك.",
    formula: "Market Price = Σ Coupon/(1+y)ᵗ + Par/(1+y)ⁿ",
    fields: [
      { key: "par", label: "Face / Par Value", labelAr: "القيمة الاسمية", defaultValue: 1000, min: 1 },
      { key: "price", label: "Current Market Price", labelAr: "السعر السوقي الحالي", defaultValue: 940, min: 1 },
      { key: "couponPct", label: "Annual Coupon Rate (%)", labelAr: "معدل الكوبون السنوي (%)", defaultValue: 5, min: 0, step: "0.1" },
      { key: "years", label: "Years to Maturity", labelAr: "السنوات حتى الاستحقاق", defaultValue: 8, min: 1 },
    ],
    examples: [
      {
        slug: "discount-bond-8y",
        title: "8-Year Discount Bond",
        titleAr: "سند بخصم لمدة 8 سنوات",
        summary: "1,000 par priced at 940 with a 5% annual coupon.",
        summaryAr: "قيمة اسمية 1,000 وسعر سوقي 940 وكوبون 5%.",
        inputs: { par: 1000, price: 940, couponPct: 5, years: 8 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const par = Math.max(1, num(v.par, 1000));
      const price = Math.max(1, num(v.price, 940));
      const c = par * (Math.max(0, num(v.couponPct, 5)) / 100);
      const n = Math.max(1, Math.floor(num(v.years, 8)));
      // Numerical YTM via bisection
      let lo = -0.5;
      let hi = 1.0;
      for (let i = 0; i < 60; i++) {
        const mid = (lo + hi) / 2;
        let pv = 0;
        for (let t = 1; t <= n; t++) pv += c / Math.pow(1 + mid, t);
        pv += par / Math.pow(1 + mid, n);
        if (pv > price) lo = mid;
        else hi = mid;
      }
      const ytm = ((lo + hi) / 2) * 100;
      const currentYield = safeDiv(c, price, 0) * 100;
      const totalReturn = c * n + (par - price);
      return {
        metrics: [
          { label: pick(locale, "العائد حتى الاستحقاق (YTM)", "Yield to Maturity"), value: pct(ytm, locale), highlight: true },
          { label: pick(locale, "العائد الجاري", "Current Yield"), value: pct(currentYield, locale) },
          { label: pick(locale, "الكوبون السنوي", "Annual Coupon"), value: cur(c, locale, pref) },
          { label: pick(locale, "إجمالي العائد النقدي", "Total Cash Gain"), value: cur(totalReturn, locale, pref) },
        ],
      };
    },
  },
  {
    slug: "rental-roi",
    category: "finance",
    name: "Rental Property ROI & Cap Rate",
    nameAr: "حاسبة العائد على العقار الإيجاري (Cap Rate)",
    description: "Evaluate Net Operating Income (NOI), Cap Rate, Cash-on-Cash return, and annual cash flow.",
    descriptionAr: "احسب صافي الدخل التشغيلي ومعدل الرسملة والعائد النقدي السنوي على الاستثمار العقاري.",
    formula: "Cap Rate = (Annual Rent − Operating Expenses) ÷ Property Price",
    fields: [
      { key: "price", label: "Property Price", labelAr: "سعر العقار", defaultValue: 320000, min: 1 },
      { key: "downPct", label: "Down Payment + Closing (%)", labelAr: "الدفعة المقدمة والمصاريف (%)", defaultValue: 25, min: 1, max: 100 },
      { key: "rentMonth", label: "Monthly Rent", labelAr: "الإيجار الشهري", defaultValue: 2400, min: 0 },
      { key: "opexMonth", label: "Monthly Operating Costs", labelAr: "المصاريف التشغيلية الشهرية", defaultValue: 550, min: 0 },
      { key: "mortgageMonth", label: "Monthly Mortgage Payment", labelAr: "قسط التمويل الشهري", defaultValue: 1280, min: 0 },
    ],
    examples: [
      {
        slug: "rental-apartment-roi",
        title: "Rental Apartment Yield",
        titleAr: "تحليل عائد شقة إيجارية",
        summary: "2,400 monthly rent on a 320,000 unit.",
        summaryAr: "إيجار شهري 2,400 لعقار بسعر 320,000.",
        inputs: { price: 320000, downPct: 25, rentMonth: 2400, opexMonth: 550, mortgageMonth: 1280 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const price = Math.max(1, num(v.price, 320000));
      const cashIn = price * (Math.max(1, num(v.downPct, 25)) / 100);
      const noi = Math.max(0, num(v.rentMonth, 2400) - num(v.opexMonth, 550)) * 12;
      const cashFlow = noi - num(v.mortgageMonth, 1280) * 12;
      const capRate = safeDiv(noi, price, 0) * 100;
      const coc = safeDiv(cashFlow, cashIn, 0) * 100;
      return {
        metrics: [
          { label: pick(locale, "معدل الرسملة (Cap Rate)", "Cap Rate"), value: pct(capRate, locale), highlight: true },
          { label: pick(locale, "صافي الدخل التشغيلي (NOI)", "Annual NOI"), value: cur(noi, locale, pref) },
          { label: pick(locale, "العائد النقدي على الدفعة", "Cash-on-Cash Return"), value: pct(coc, locale) },
          { label: pick(locale, "التدفق النقدي السنوي", "Annual Cash Flow"), value: cur(cashFlow, locale, pref) },
        ],
      };
    },
  },
  {
    slug: "crypto-liquidation",
    category: "finance",
    name: "Crypto Isolated Margin Liquidation",
    nameAr: "حاسبة سعر التصفية للعملات المشفرة",
    description: "Estimate isolated-margin liquidation price, initial margin, and distance to liquidation.",
    descriptionAr: "قدّر سعر التصفية للرافعة المالية والهامش الأولي ونسبة المسافة حتى التصفية.",
    formula: "Liq Price (Long) ≈ Entry × (1 − 1/Leverage + Maint. Margin)",
    fields: [
      {
        key: "side",
        label: "Position Side",
        labelAr: "اتجاه الصفقة",
        type: "select",
        defaultValue: "long",
        options: [
          { value: "long", label: "Long", labelAr: "شراء (Long)" },
          { value: "short", label: "Short", labelAr: "بيع (Short)" },
        ],
      },
      { key: "entry", label: "Entry Price", labelAr: "سعر الدخول", defaultValue: 64000, min: 0.0001 },
      { key: "notional", label: "Position Size (Value)", labelAr: "حجم المركز الإجمالي", defaultValue: 10000, min: 1 },
      { key: "leverage", label: "Leverage (×)", labelAr: "الرافعة المالية (×)", defaultValue: 10, min: 1, max: 125 },
      { key: "maintPct", label: "Maintenance Margin (%)", labelAr: "هامش الصيانة (%)", defaultValue: 0.5, min: 0.1, step: "0.1" },
    ],
    examples: [
      {
        slug: "btc-10x-long",
        title: "10× Long Position Liquidation",
        titleAr: "تصفية صفقة شراء برافعة 10×",
        summary: "Entry 64,000 with 10× leverage and 0.5% maintenance margin.",
        summaryAr: "دخول 64,000 برافعة 10× وهامش صيانة 0.5%.",
        inputs: { side: "long", entry: 64000, notional: 10000, leverage: 10, maintPct: 0.5 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const isLong = String(v.side) !== "short";
      const entry = Math.max(0.0001, num(v.entry, 64000));
      const notional = Math.max(1, num(v.notional, 10000));
      const lev = Math.max(1, num(v.leverage, 10));
      const maint = Math.max(0, num(v.maintPct, 0.5)) / 100;
      const initMargin = notional / lev;
      const liq = isLong
        ? Math.max(0, entry * (1 - 1 / lev + maint))
        : entry * (1 + 1 / lev - maint);
      const distPct = Math.abs(liq - entry) / entry * 100;
      return {
        metrics: [
          { label: pick(locale, "سعر التصفية التقديري", "Est. Liquidation Price"), value: cur(liq, locale, pref), highlight: true },
          { label: pick(locale, "المسافة حتى التصفية", "Distance to Liquidation"), value: pct(distPct, locale) },
          { label: pick(locale, "الهامش الأولي المطلوب", "Initial Margin"), value: cur(initMargin, locale, pref) },
          { label: pick(locale, "حجم المركز", "Position Notional"), value: cur(notional, locale, pref) },
        ],
      };
    },
  },
  {
    slug: "portfolio-risk",
    category: "finance",
    name: "Portfolio Volatility & Sharpe Ratio",
    nameAr: "حاسبة مخاطرة المحفظة ومعامل شارب",
    description: "Analyze annualized return, volatility, Sharpe ratio, and maximum drawdown from monthly returns.",
    descriptionAr: "حلّل العائد السنوي والتقلب ومعامل شارب وأقصى تراجع من سلسلة العوائد الشهرية.",
    formula: "Sharpe = (Annual Return − Risk-Free Rate) ÷ Annual Volatility",
    fields: [
      { key: "series", label: "Monthly Returns (% comma-separated)", labelAr: "العوائد الشهرية (% مفصولة بفاصلة)", type: "text", defaultValue: "2.4, -1.2, 3.1, 0.8, -2.5, 4.0, 1.5, -0.6, 2.2, 1.9" },
      { key: "rfPct", label: "Annual Risk-Free Rate (%)", labelAr: "معدل العائد الخالي من المخاطر (%)", defaultValue: 4.0, min: 0, step: "0.25" },
    ],
    examples: [
      {
        slug: "10m-return-series",
        title: "10-Month Portfolio Evaluation",
        titleAr: "تقييم أداء 10 أشهر للمحفظة",
        summary: "Sharpe ratio and max drawdown across 10 monthly observations.",
        summaryAr: "قياس معامل شارب وأقصى تراجع عبر 10 أشهر.",
        inputs: { series: "2.4, -1.2, 3.1, 0.8, -2.5, 4.0, 1.5, -0.6, 2.2, 1.9", rfPct: 4.0 },
      },
    ],
    compute: (v, locale) => {
      const nums = String(v.series || "")
        .split(/[\s,;|]+/)
        .map(Number)
        .filter((n) => Number.isFinite(n));
      const arr = nums.length >= 2 ? nums : [2.4, -1.2, 3.1, 0.8];
      const mean = arr.reduce((a, b) => a + b, 0) / arr.length;
      const variance = arr.reduce((acc, x) => acc + Math.pow(x - mean, 2), 0) / (arr.length - 1);
      const sdMonth = Math.sqrt(variance);
      const annRet = mean * 12;
      const annVol = sdMonth * Math.sqrt(12);
      const rf = num(v.rfPct, 4);
      const sharpe = safeDiv(annRet - rf, annVol, 0);
      let peak = 100;
      let idx = 100;
      let maxDd = 0;
      for (const r of arr) {
        idx *= 1 + r / 100;
        if (idx > peak) peak = idx;
        const dd = ((peak - idx) / peak) * 100;
        if (dd > maxDd) maxDd = dd;
      }
      return {
        metrics: [
          { label: pick(locale, "معامل شارب (Sharpe)", "Sharpe Ratio"), value: fmt(sharpe, locale, 2), highlight: true },
          { label: pick(locale, "العائد السنوي الحسابي", "Annualized Return"), value: pct(annRet, locale) },
          { label: pick(locale, "التقلب السنوي (Volatility)", "Annual Volatility"), value: pct(annVol, locale) },
          { label: pick(locale, "أقصى تراجع (Max Drawdown)", "Max Drawdown"), value: pct(maxDd, locale) },
        ],
      };
    },
  },
  {
    slug: "capital-gains",
    category: "finance",
    name: "Capital Gains Tax Estimator",
    nameAr: "حاسبة ضريبة أرباح رأس المال",
    description: "Calculate realized gain, exemption allowance, tax owed, and net after-tax proceeds.",
    descriptionAr: "احسب صافي الربح الرأسمالي والإعفاء الضريبي والضريبة المستحقة والمتبقي بعد الضريبة.",
    formula: "Tax = max(0, Proceeds − Cost Basis − Selling Costs − Allowance) × Rate",
    fields: [
      { key: "basis", label: "Cost Basis", labelAr: "تكلفة الشراء الأساسية", defaultValue: 40000, min: 0 },
      { key: "proceeds", label: "Sale Proceeds", labelAr: "قيمة البيع الإجمالية", defaultValue: 62000, min: 0 },
      { key: "costs", label: "Selling & Broker Costs", labelAr: "مصاريف البيع والوساطة", defaultValue: 650, min: 0 },
      { key: "allowance", label: "Tax-Free Allowance", labelAr: "الإعفاء الضريبي", defaultValue: 3000, min: 0 },
      { key: "taxPct", label: "Applicable Tax Rate (%)", labelAr: "نسبة الضريبة (%)", defaultValue: 15, min: 0, max: 60 },
    ],
    examples: [
      {
        slug: "equity-sale-gain",
        title: "Long-Term Stock Sale",
        titleAr: "بيع أسهم طويلة الأجل",
        summary: "40k cost sold for 62k with 3k allowance and 15% tax.",
        summaryAr: "شراء بـ 40 ألف وبيع بـ 62 ألف مع إعفاء 3 آلاف وضريبة 15%.",
        inputs: { basis: 40000, proceeds: 62000, costs: 650, allowance: 3000, taxPct: 15 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const basis = Math.max(0, num(v.basis, 40000));
      const proceeds = Math.max(0, num(v.proceeds, 62000));
      const costs = Math.max(0, num(v.costs, 650));
      const allow = Math.max(0, num(v.allowance, 3000));
      const rate = Math.min(80, Math.max(0, num(v.taxPct, 15))) / 100;
      const gain = proceeds - basis - costs;
      const taxable = Math.max(0, gain - allow);
      const tax = taxable * rate;
      const netGain = gain - tax;
      return {
        metrics: [
          { label: pick(locale, "صافي الربح بعد الضريبة", "After-Tax Net Gain"), value: cur(netGain, locale, pref), highlight: true },
          { label: pick(locale, "الضريبة المستحقة", "Estimated Tax"), value: cur(tax, locale, pref) },
          { label: pick(locale, "الربح الخاضع للضريبة", "Taxable Gain"), value: cur(taxable, locale, pref) },
          { label: pick(locale, "صافي المتحصلات", "Net Proceeds"), value: cur(proceeds - costs - tax, locale, pref) },
        ],
      };
    },
  },
  {
    slug: "futures-pl",
    category: "finance",
    name: "Futures Contract P/L & Margin Return",
    nameAr: "حاسبة ربح وخسارة العقود الآجلة (Futures)",
    description: "Compute contract points gained, gross/net profit, total commissions, and return on initial margin.",
    descriptionAr: "احسب النقاط المكتسبة والربح الصافي وإجمالي العمولات والعائد على الهامش للعقود الآجلة.",
    formula: "Net P/L = (Exit − Entry) × Contracts × Multiplier × Dir − Commissions",
    fields: [
      { key: "contracts", label: "Contracts", labelAr: "عدد العقود", defaultValue: 3, min: 1 },
      { key: "entry", label: "Entry Index/Price", labelAr: "سعر الدخول", defaultValue: 5400, step: "any" },
      { key: "exit", label: "Exit Index/Price", labelAr: "سعر الخروج", defaultValue: 5435, step: "any" },
      { key: "multiplier", label: "Point Multiplier", labelAr: "مضاعف النقطة", defaultValue: 50, min: 0.1 },
      { key: "margin", label: "Margin per Contract", labelAr: "الهامش لكل عقد", defaultValue: 12000, min: 1 },
      { key: "comm", label: "Round-Trip Fees", labelAr: "عمولة العقد ذهاباً وإياباً", defaultValue: 15, min: 0 },
    ],
    examples: [
      {
        slug: "es-3-contracts",
        title: "3 Index Futures (+35 pts)",
        titleAr: "3 عقود مؤشر (+35 نقطة)",
        summary: "50 point multiplier across 3 contracts with 35-point move.",
        summaryAr: "مضاعف 50 لثلاثة عقود مع حركة 35 نقطة.",
        inputs: { contracts: 3, entry: 5400, exit: 5435, multiplier: 50, margin: 12000, comm: 15 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const c = Math.max(1, Math.floor(num(v.contracts, 3)));
      const pts = num(v.exit, 5435) - num(v.entry, 5400);
      const mult = Math.max(0.01, num(v.multiplier, 50));
      const marginTot = c * Math.max(1, num(v.margin, 12000));
      const fees = c * Math.max(0, num(v.comm, 15));
      const net = pts * c * mult - fees;
      const rom = safeDiv(net, marginTot, 0) * 100;
      return {
        metrics: [
          { label: pick(locale, "صافي الربح / الخسارة", "Net Futures P/L"), value: cur(net, locale, pref), highlight: true },
          { label: pick(locale, "العائد على الهامش", "Return on Margin"), value: pct(rom, locale) },
          { label: pick(locale, "الهامش الإجمالي المطلوب", "Total Margin"), value: cur(marginTot, locale, pref) },
          { label: pick(locale, "النقاط المحققة", "Points Gained/Lost"), value: fmt(pts, locale, 2) },
        ],
      };
    },
  },
  {
    slug: "etf-cost",
    category: "finance",
    name: "ETF Expense Ratio Fee Drag",
    nameAr: "حاسبة تأثير رسوم صناديق المؤشرات (ETF)",
    description: "Compare long-term portfolio value before and after annual ETF expense ratio drag.",
    descriptionAr: "قارن القيمة النهائية لمحفظتك قبل وبعد خصم رسوم الإدارة السنوية لصناديق المؤشرات.",
    formula: "Net Annual Return ≈ Gross Return − Expense Ratio",
    fields: [
      { key: "initial", label: "Initial Investment", labelAr: "الاستثمار الأولي", defaultValue: 20000, min: 0 },
      { key: "monthly", label: "Monthly Contribution", labelAr: "المساهمة الشهرية", defaultValue: 400, min: 0 },
      { key: "returnPct", label: "Gross Annual Return (%)", labelAr: "العائد السنوي الإجمالي (%)", defaultValue: 8.5, min: 0, step: "0.25" },
      { key: "erPct", label: "Expense Ratio (%)", labelAr: "نسبة المصروفات السنوية (%)", defaultValue: 0.45, min: 0, step: "0.05" },
      { key: "years", label: "Holding Years", labelAr: "سنوات الاستثمار", defaultValue: 20, min: 1, max: 50 },
    ],
    examples: [
      {
        slug: "etf-20y-drag",
        title: "20-Year 0.45% Expense Drag",
        titleAr: "أثر رسوم 0.45% خلال 20 سنة",
        summary: "Measure how 0.45% annual fees compound over two decades.",
        summaryAr: "قياس الأثر التراكمي لرسوم 0.45% سنوياً على 20 عاماً.",
        inputs: { initial: 20000, monthly: 400, returnPct: 8.5, erPct: 0.45, years: 20 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const init = Math.max(0, num(v.initial, 20000));
      const m = Math.max(0, num(v.monthly, 400));
      const grossR = Math.max(0, num(v.returnPct, 8.5)) / 100 / 12;
      const netR = Math.max(0, num(v.returnPct, 8.5) - num(v.erPct, 0.45)) / 100 / 12;
      const months = Math.max(1, Math.floor(num(v.years, 20))) * 12;
      let valGross = init;
      let valNet = init;
      for (let i = 0; i < months; i++) {
        valGross = valGross * (1 + grossR) + m;
        valNet = valNet * (1 + netR) + m;
      }
      const drag = valGross - valNet;
      return {
        metrics: [
          { label: pick(locale, "القيمة الصافية بعد الرسوم", "Ending Value (After Fees)"), value: cur(valNet, locale, pref), highlight: true },
          { label: pick(locale, "القيمة بدون رسوم", "Ending Value (Gross)"), value: cur(valGross, locale, pref) },
          { label: pick(locale, "إجمالي تكلفة الرسوم المتراكمة", "Total Fee Drag"), value: cur(drag, locale, pref) },
          { label: pick(locale, "إجمالي المبالغ المودعة", "Total Contributions"), value: cur(init + m * months, locale, pref) },
        ],
      };
    },
  },
  {
    slug: "debt-to-income",
    category: "finance",
    tags: ["trending"],
    featured: true,
    keywords: [
      "debt to income calculator",
      "dti calculator",
      "front end dti",
      "back end dti",
      "mortgage dti",
      "max loan by dti",
    ],
    name: "Debt-to-Income (DTI) Ratio Calculator",
    nameAr: "حاسبة نسبة الدين إلى الدخل (DTI)",
    description:
      "Calculate front-end and back-end DTI ratios, max borrowing power, and debt payoff impact across lender benchmarks.",
    descriptionAr:
      "احسب نسبة الدين الأمامية والخلفية والقدرة التمويلية القصوى وأثر سداد الديون على الموافقة العقارية.",
    formula: "Back-End DTI = (Housing + Monthly Debts) ÷ Gross Income × 100",
    fields: [
      { key: "income", label: "Gross Monthly Income", labelAr: "الدخل الشهري الإجمالي", defaultValue: 9500, min: 1 },
      { key: "housing", label: "Rent or Mortgage Payment", labelAr: "الإيجار أو القسط العقاري", defaultValue: 2400, min: 0 },
      { key: "autoDebt", label: "Auto / Personal Loans", labelAr: "أقساط السيارات والقروض", defaultValue: 650, min: 0 },
      { key: "cards", label: "Minimum Credit Card Payments", labelAr: "الحد الأدنى لبطاقات الائتمان", defaultValue: 220, min: 0 },
    ],
    examples: [
      {
        slug: "healthy-dti-check",
        title: "Mortgage Pre-Qualification DTI",
        titleAr: "فحص أهلية التمويل العقاري",
        summary: "9,500 gross income with 2,400 housing and 870 other debt.",
        summaryAr: "دخل 9,500 مع سكن 2,400 وأقساط أخرى 870.",
        inputs: { income: 9500, housing: 2400, autoDebt: 650, cards: 220 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const inc = Math.max(1, num(v.income, 9500));
      const h = Math.max(0, num(v.housing, 2400));
      const other = Math.max(0, num(v.autoDebt, 650)) + Math.max(0, num(v.cards, 220));
      const tot = h + other;
      const front = (h / inc) * 100;
      const back = (tot / inc) * 100;
      const status =
        back <= 36
          ? pick(locale, "ممتاز (≤ 36%)", "Healthy (≤ 36%)")
          : back <= 43
            ? pick(locale, "مقبول (36% – 43%)", "Moderate (36–43%)")
            : pick(locale, "مرتفع (> 43%)", "High (> 43%)");
      return {
        metrics: [
          { label: pick(locale, "نسبة الدين الكلية (Back-End DTI)", "Back-End DTI"), value: `${pct(back, locale)} · ${status}`, highlight: true },
          { label: pick(locale, "نسبة السكن فقط (Front-End)", "Front-End Housing Ratio"), value: pct(front, locale) },
          { label: pick(locale, "إجمالي الأقساط الشهرية", "Total Monthly Debt"), value: cur(tot, locale, pref) },
          { label: pick(locale, "الدخل المتبقي قبل الضرائب", "Remaining Pre-Tax Income"), value: cur(Math.max(0, inc - tot), locale, pref) },
        ],
      };
    },
  },
  {
    slug: "emergency-fund",
    category: "finance",
    tags: ["trending"],
    featured: true,
    name: "Emergency Fund Runway Planner",
    nameAr: "مخطط صندوق الطوارئ",
    description: "Calculate your target safety reserve and months needed to reach full expense coverage.",
    descriptionAr: "حدد المبلغ المستهدف لصندوق الطوارئ والمدة المتوقعة للوصول إلى التغطية الكاملة.",
    formula: "Goal = Essential Monthly Expenses × Target Months",
    fields: [
      { key: "expenses", label: "Essential Monthly Expenses", labelAr: "المصاريف الأساسية الشهرية", defaultValue: 3200, min: 1 },
      { key: "months", label: "Months of Coverage", labelAr: "أشهر التغطية المطلوبة", defaultValue: 6, min: 1, max: 36 },
      { key: "saved", label: "Current Emergency Savings", labelAr: "المدخرات الحالية", defaultValue: 7500, min: 0 },
      { key: "monthlyAdd", label: "Monthly Contribution", labelAr: "الادخار الشهري المخطط", defaultValue: 850, min: 1 },
    ],
    examples: [
      {
        slug: "6m-safety-net",
        title: "6-Month Household Runway",
        titleAr: "صندوق طوارئ 6 أشهر",
        summary: "3,200 essential expenses targeting 6 months coverage.",
        summaryAr: "مصاريف 3,200 شهرياً لتغطية 6 أشهر.",
        inputs: { expenses: 3200, months: 6, saved: 7500, monthlyAdd: 850 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const exp = Math.max(1, num(v.expenses, 3200));
      const m = Math.max(1, Math.floor(num(v.months, 6)));
      const saved = Math.max(0, num(v.saved, 7500));
      const add = Math.max(1, num(v.monthlyAdd, 850));
      const goal = exp * m;
      const gap = Math.max(0, goal - saved);
      const monthsToGoal = Math.ceil(gap / add);
      return {
        metrics: [
          { label: pick(locale, "هدف صندوق الطوارئ", "Target Reserve"), value: cur(goal, locale, pref), highlight: true },
          { label: pick(locale, "الفجوة المتبقية", "Remaining Gap"), value: cur(gap, locale, pref) },
          { label: pick(locale, "الأشهر المتوقعة للاكتمال", "Months to Target"), value: `${monthsToGoal}` },
          { label: pick(locale, "التغطية الحالية (بالأشهر)", "Current Coverage"), value: `${fmt(saved / exp, locale, 1)} mo` },
        ],
      };
    },
  },
  {
    slug: "loan-refinance",
    category: "finance",
    name: "Loan Refinance Break-Even",
    nameAr: "حاسبة إعادة تمويل القرض",
    description: "Compare monthly payment savings, closing-cost payback months, and total remaining interest.",
    descriptionAr: "قارن القسط الشهري الحالي والجديد وفترة استرداد رسوم الإغلاق والوفر الكلي.",
    formula: "Break-Even Months = Closing Costs ÷ Monthly Payment Savings",
    fields: [
      { key: "balance", label: "Remaining Loan Balance", labelAr: "الرصيد المتبقي من القرض", defaultValue: 220000, min: 1 },
      { key: "oldRate", label: "Current APR (%)", labelAr: "الفائدة الحالية (%)", defaultValue: 6.75, min: 0.1, step: "0.05" },
      { key: "newRate", label: "New APR (%)", labelAr: "الفائدة الجديدة (%)", defaultValue: 5.15, min: 0.1, step: "0.05" },
      { key: "years", label: "Remaining Term (Years)", labelAr: "المدة المتبقية (سنوات)", defaultValue: 20, min: 1 },
      { key: "closing", label: "Refinance Closing Costs", labelAr: "رسوم إعادة التمويل", defaultValue: 4200, min: 0 },
    ],
    examples: [
      {
        slug: "refi-160bps-drop",
        title: "1.60% Rate Reduction",
        titleAr: "خفض الفائدة بمقدار 1.60%",
        summary: "220k balance over 20 years dropping from 6.75% to 5.15%.",
        summaryAr: "رصيد 220 ألف لمدة 20 سنة بفائدة تنخفض من 6.75% إلى 5.15%.",
        inputs: { balance: 220000, oldRate: 6.75, newRate: 5.15, years: 20, closing: 4200 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const p = Math.max(1, num(v.balance, 220000));
      const r1 = Math.max(0.0001, num(v.oldRate, 6.75) / 100 / 12);
      const r2 = Math.max(0.0001, num(v.newRate, 5.15) / 100 / 12);
      const n = Math.max(1, Math.floor(num(v.years, 20))) * 12;
      const closing = Math.max(0, num(v.closing, 4200));
      const pmt = (r: number) => (p * r) / (1 - Math.pow(1 + r, -n));
      const oldP = pmt(r1);
      const newP = pmt(r2);
      const saveM = oldP - newP;
      const be = saveM > 0 ? Math.ceil(closing / saveM) : 0;
      const netTotal = saveM * n - closing;
      return {
        metrics: [
          { label: pick(locale, "الوفر الشهري في القسط", "Monthly Savings"), value: cur(saveM, locale, pref), highlight: true },
          { label: pick(locale, "فترة استرداد الرسوم", "Break-Even Months"), value: saveM > 0 ? `${be} mo` : "—" },
          { label: pick(locale, "القسط الجديد vs القديم", "New vs Old Payment"), value: `${cur(newP, locale, pref)} / ${cur(oldP, locale, pref)}` },
          { label: pick(locale, "صافي الوفر الإجمالي", "Net Lifetime Savings"), value: cur(netTotal, locale, pref) },
        ],
      };
    },
  },
  {
    slug: "rent-vs-buy",
    category: "finance",
    tags: ["trending"],
    featured: true,
    keywords: [
      "rent vs buy calculator",
      "rent or buy home",
      "break even year",
      "price to rent ratio",
      "home equity vs investing",
      "opportunity cost calculator",
    ],
    name: "Rent vs. Buy Home Comparison Calculator",
    nameAr: "حاسبة مقارنة الإيجار أم شراء منزل",
    description:
      "Compare buying vs. renting with break-even timeline, opportunity cost investing, price-to-rent ratio, and Monte Carlo risk.",
    descriptionAr:
      "قارن تكلفة الشراء مقابل الإيجار مع نقطة التعادل وتكلفة الفرصة البديلة ونسبة السعر للإيجار.",
    formula: "Net Buy Advantage = Net Home Equity − Renter Opportunity Portfolio",
    fields: [
      { key: "homePrice", label: "Home Purchase Price", labelAr: "سعر شراء المنزل", defaultValue: 350000, min: 1 },
      { key: "rentMonth", label: "Comparable Monthly Rent", labelAr: "الإيجار الشهري المماثل", defaultValue: 1950, min: 1 },
      { key: "ratePct", label: "Mortgage Rate (%)", labelAr: "فائدة التمويل (%)", defaultValue: 5.5, min: 0.1, step: "0.1" },
      { key: "apprecPct", label: "Home Appreciation (%/yr)", labelAr: "نمو قيمة العقار سنوياً (%)", defaultValue: 3.5, step: "0.25" },
      { key: "horizon", label: "Stay Horizon (Years)", labelAr: "مدة البقاء (سنوات)", defaultValue: 7, min: 1, max: 30 },
    ],
    examples: [
      {
        slug: "7-year-horizon",
        title: "7-Year Rent vs Buy Check",
        titleAr: "مقارنة لمدة 7 سنوات",
        summary: "350k home vs 1,950 monthly rent over 7 years.",
        summaryAr: "منزل بقيمة 350 ألف مقابل إيجار 1,950 شهرياً خلال 7 سنوات.",
        inputs: { homePrice: 350000, rentMonth: 1950, ratePct: 5.5, apprecPct: 3.5, horizon: 7 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const price = Math.max(1, num(v.homePrice, 350000));
      const rent0 = Math.max(1, num(v.rentMonth, 1950));
      const ratePct = Math.max(0, num(v.ratePct, 5.5));
      const r = ratePct / 100 / 12;
      const app = num(v.apprecPct, 3.5) / 100;
      const yrs = Math.max(1, Math.floor(num(v.horizon, 7)));
      let totalRent = 0;
      for (let y = 0; y < yrs; y++) totalRent += rent0 * 12 * Math.pow(1.03, y);
      const down = price * 0.2;
      const loan = price * 0.8;
      const pmt = calculateMonthlyMortgagePayment(loan, ratePct, 30);
      let bal = loan;
      for (let m = 0; m < yrs * 12; m++) {
        const intr = bal * r;
        bal = Math.max(0, bal - Math.max(0, pmt - intr));
      }
      const futureVal = price * Math.pow(1 + app, yrs);
      const upkeep = price * 0.015 * yrs;
      const netBuy = down + pmt * yrs * 12 + upkeep - (futureVal * 0.94 - bal);
      return {
        metrics: [
          { label: pick(locale, "صافي تكلفة الشراء", "Net Cost of Buying"), value: cur(netBuy, locale, pref), highlight: true },
          { label: pick(locale, "إجمالي تكلفة الإيجار", "Total Rent Cost"), value: cur(totalRent, locale, pref) },
          { label: pick(locale, "صافي الفرق لصالح الشراء", "Buy Advantage"), value: cur(totalRent - netBuy, locale, pref) },
          { label: pick(locale, "قيمة الملكية المتوقعة", "Projected Net Equity"), value: cur(futureVal - bal, locale, pref) },
        ],
      };
    },
  },
  {
    slug: "home-affordability",
    category: "finance",
    name: "Home Buying Affordability Budget",
    nameAr: "حاسبة القدرة على شراء منزل",
    description: "Estimate maximum affordable home price from household income, existing debt, and down payment.",
    descriptionAr: "قدّر أقصى سعر منزل يمكنك شراؤه بناءً على الدخل والالتزامات والدفعة المقدمة.",
    formula: "Max Payment = Income × Target Ratio − Monthly Debts",
    fields: [
      { key: "annualIncome", label: "Annual Household Income", labelAr: "الدخل السنوي للأسرة", defaultValue: 110000, min: 1 },
      { key: "down", label: "Available Down Payment", labelAr: "الدفعة المقدمة المتاحة", defaultValue: 65000, min: 0 },
      { key: "debts", label: "Other Monthly Debt Payments", labelAr: "أقساط الديون الأخرى شهرياً", defaultValue: 450, min: 0 },
      { key: "ratePct", label: "Mortgage Interest (%)", labelAr: "معدل الفائدة (%)", defaultValue: 6.0, min: 0.1, step: "0.1" },
      { key: "years", label: "Loan Term (Years)", labelAr: "مدة التمويل (سنوات)", defaultValue: 25, min: 5, max: 35 },
    ],
    examples: [
      {
        slug: "110k-income-home",
        title: "110k Income Home Budget",
        titleAr: "ميزانية منزل لدخل 110 آلاف",
        summary: "65k down payment with 6% rate over 25 years.",
        summaryAr: "دفعة 65 ألف بفائدة 6% لمدة 25 سنة.",
        inputs: { annualIncome: 110000, down: 65000, debts: 450, ratePct: 6.0, years: 25 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const mInc = Math.max(1, num(v.annualIncome, 110000)) / 12;
      const down = Math.max(0, num(v.down, 65000));
      const debts = Math.max(0, num(v.debts, 450));
      const r = Math.max(0.0001, num(v.ratePct, 6.0) / 100 / 12);
      const n = Math.max(12, Math.floor(num(v.years, 25)) * 12);
      const maxHousing = Math.max(0, Math.min(mInc * 0.28, mInc * 0.36 - debts));
      const pAndI = maxHousing * 0.85;
      const maxLoan = pAndI * ((1 - Math.pow(1 + r, -n)) / r);
      const maxPrice = maxLoan + down;
      return {
        metrics: [
          { label: pick(locale, "الحد الأقصى لسعر المنزل", "Max Affordable Home"), value: cur(maxPrice, locale, pref), highlight: true },
          { label: pick(locale, "الحد الأقصى لمبلغ القرض", "Max Loan Amount"), value: cur(maxLoan, locale, pref) },
          { label: pick(locale, "الميزانية الشهرية للسكن", "Monthly Housing Budget"), value: cur(maxHousing, locale, pref) },
          { label: pick(locale, "نسبة الدفعة المقدمة", "Down Payment Share"), value: pct(safeDiv(down, maxPrice, 0) * 100, locale) },
        ],
      };
    },
  },
  {
    slug: "commission-pay",
    category: "finance",
    name: "Sales Commission & Compensation",
    nameAr: "حاسبة العمولات والمبيعات",
    description: "Calculate base salary plus tiered or flat sales commission and effective payout rate.",
    descriptionAr: "احسب الراتب الأساسي مضافاً إليه عمولة المبيعات وصافي الدخل الكلي.",
    formula: "Total Pay = Base Salary + (Sales × Commission % × Split %)",
    fields: [
      { key: "sales", label: "Gross Sales Volume", labelAr: "إجمالي المبيعات", defaultValue: 85000, min: 0 },
      { key: "ratePct", label: "Commission Rate (%)", labelAr: "نسبة العمولة (%)", defaultValue: 6.5, min: 0, step: "0.25" },
      { key: "splitPct", label: "Agent Split (%)", labelAr: "حصة المستفيد (%)", defaultValue: 100, min: 1, max: 100 },
      { key: "base", label: "Base Salary", labelAr: "الراتب الأساسي", defaultValue: 2200, min: 0 },
    ],
    examples: [
      {
        slug: "sales-85k-65pct",
        title: "85k Sales at 6.5% Commission",
        titleAr: "مبيعات 85 ألف بعمولة 6.5%",
        summary: "2,200 base salary plus 6.5% commission on 85,000 sales.",
        summaryAr: "راتب أساسي 2,200 مع عمولة 6.5% على مبيعات 85,000.",
        inputs: { sales: 85000, ratePct: 6.5, splitPct: 100, base: 2200 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const sales = Math.max(0, num(v.sales, 85000));
      const rate = Math.max(0, num(v.ratePct, 6.5)) / 100;
      const split = Math.min(100, Math.max(0, num(v.splitPct, 100))) / 100;
      const base = Math.max(0, num(v.base, 2200));
      const comm = sales * rate * split;
      const total = base + comm;
      return {
        metrics: [
          { label: pick(locale, "إجمالي المستحق", "Total Compensation"), value: cur(total, locale, pref), highlight: true },
          { label: pick(locale, "قيمة العمولة", "Commission Earned"), value: cur(comm, locale, pref) },
          { label: pick(locale, "النسبة الفعلية من المبيعات", "Effective % of Sales"), value: pct(safeDiv(total, sales, 0) * 100, locale) },
        ],
      };
    },
  },
  {
    slug: "credit-utilization",
    category: "finance",
    name: "Credit Card Utilization Ratio",
    nameAr: "حاسبة نسبة استخدام البطاقة الائتمانية",
    description: "Measure credit utilization ratio, remaining available credit, and payoff needed to hit 10% or 30%.",
    descriptionAr: "احسب نسبة استهلاك الحد الائتماني والمبلغ اللازم سداده للوصول إلى نسبة 10% المثالية.",
    formula: "Utilization = Total Card Balances ÷ Total Credit Limits × 100",
    fields: [
      { key: "balance", label: "Current Statement Balance", labelAr: "الرصيد المستخدم حالياً", defaultValue: 4200, min: 0 },
      { key: "limit", label: "Total Credit Limit", labelAr: "الحد الائتماني الإجمالي", defaultValue: 10000, min: 1 },
      { key: "targetPct", label: "Target Utilization (%)", labelAr: "النسبة المستهدفة (%)", defaultValue: 10, min: 1, max: 100 },
    ],
    examples: [
      {
        slug: "hit-10pct-utilization",
        title: "Paydown to 10% Utilization",
        titleAr: "السداد للوصول إلى نسبة 10%",
        summary: "4,200 balance on a 10,000 limit aiming for 10%.",
        summaryAr: "رصيد 4,200 من حد 10,000 والهدف النزول إلى 10%.",
        inputs: { balance: 4200, limit: 10000, targetPct: 10 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const bal = Math.max(0, num(v.balance, 4200));
      const lim = Math.max(1, num(v.limit, 10000));
      const tgt = Math.min(100, Math.max(0, num(v.targetPct, 10))) / 100;
      const ratio = (bal / lim) * 100;
      const paydown = Math.max(0, bal - lim * tgt);
      return {
        metrics: [
          { label: pick(locale, "نسبة الاستخدام الحالية", "Current Utilization"), value: pct(ratio, locale), highlight: true },
          { label: pick(locale, "المبلغ المطلوب سداده للهدف", "Paydown to Reach Target"), value: cur(paydown, locale, pref) },
          { label: pick(locale, "الحد المتاح حالياً", "Available Credit"), value: cur(Math.max(0, lim - bal), locale, pref) },
        ],
      };
    },
  },
  {
    slug: "tax-refund",
    category: "finance",
    name: "Tax Refund / Owed Estimator",
    nameAr: "حاسبة تقدير استرداد الضرائب",
    description: "Estimate expected tax refund or balance due based on taxable income, effective tax rate, and withholdings.",
    descriptionAr: "قدّر مبلغ الاسترداد الضريبي أو المتبقي المستحق بعد الخصومات والمدفوعات المسبقة.",
    formula: "Refund = Prepayments + Credits − (Taxable Income × Effective Rate)",
    fields: [
      { key: "income", label: "Gross Annual Income", labelAr: "الدخل السنوي الإجمالي", defaultValue: 78000, min: 0 },
      { key: "deductions", label: "Eligible Deductions", labelAr: "الخصومات المعفاة", defaultValue: 14600, min: 0 },
      { key: "ratePct", label: "Effective Tax Rate (%)", labelAr: "معدل الضريبة الفعلي (%)", defaultValue: 16, min: 0, max: 60 },
      { key: "withheld", label: "Tax Already Withheld", labelAr: "الضرائب المستقطعة مسبقاً", defaultValue: 11200, min: 0 },
      { key: "credits", label: "Refundable Tax Credits", labelAr: "الائتمانات الضريبية", defaultValue: 800, min: 0 },
    ],
    examples: [
      {
        slug: "standard-refund-est",
        title: "Annual Tax Withholding Check",
        titleAr: "تقدير التسوية الضريبية السنوية",
        summary: "78k income, 14.6k deduction, and 11.2k withheld.",
        summaryAr: "دخل 78 ألف وخصم 14.6 ألف ومستقطع مسبق 11.2 ألف.",
        inputs: { income: 78000, deductions: 14600, ratePct: 16, withheld: 11200, credits: 800 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const inc = Math.max(0, num(v.income, 78000));
      const ded = Math.max(0, num(v.deductions, 14600));
      const rate = Math.max(0, num(v.ratePct, 16)) / 100;
      const withheld = Math.max(0, num(v.withheld, 11200));
      const credits = Math.max(0, num(v.credits, 800));
      const taxable = Math.max(0, inc - ded);
      const liability = taxable * rate;
      const delta = withheld + credits - liability;
      return {
        metrics: [
          {
            label: delta >= 0 ? pick(locale, "الاسترداد الضريبي المتوقع", "Estimated Refund") : pick(locale, "المبلغ المستحق دفعه", "Tax Balance Due"),
            value: cur(Math.abs(delta), locale, pref),
            highlight: true,
          },
          { label: pick(locale, "الدخل الخاضع للضريبة", "Taxable Income"), value: cur(taxable, locale, pref) },
          { label: pick(locale, "إجمالي الضريبة المحسوبة", "Total Tax Liability"), value: cur(liability, locale, pref) },
        ],
      };
    },
  },
];
