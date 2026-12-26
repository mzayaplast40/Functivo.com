import type { LocaleCode } from "@/i18n/translations";
import { fmt, num, pick, safeDiv, type CalculatorDefinition } from "./types";

function fmtPrice(value: number, locale: LocaleCode): string {
  const abs = Math.abs(value);
  const decimals = abs > 0 && abs < 10 ? 4 : abs < 100 ? 3 : 2;
  return fmt(value, locale, decimals);
}

function fmtSigned(value: number, locale: LocaleCode, decimals = 2): string {
  const sign = value > 0 ? "+" : value < 0 ? "-" : "";
  return `${sign}${fmt(Math.abs(value), locale, decimals)}`;
}

export const CURRENCY_EXTRA_CALCULATORS: CalculatorDefinition[] = [
  {
    slug: "average-entry-price",
    category: "currency",
    name: "Average Entry Price & DCA Calculator",
    nameAr: "حاسبة متوسط سعر الدخول في العملات والأسهم",
    description:
      "Calculate weighted average entry price, total quantity, cost basis, fee-adjusted break-even price, and unrealized P/L across up to 4 buy batches.",
    descriptionAr:
      "احسب متوسط سعر الشراء المرجح وإجمالي الكمية والتكلفة ونقطة التعادل بعد العمولات والربح أو الخسارة غير المحققة عند الشراء على دفعات متعددة.",
    formula: "Avg Entry = Σ(Price_i × Qty_i) ÷ Σ(Qty_i)",
    fields: [
      { key: "dcaPrice1", label: "Batch 1 Price", labelAr: "سعر الدفعة الأولى", defaultValue: 62000, min: 0, step: "any" },
      { key: "dcaQty1", label: "Batch 1 Quantity", labelAr: "كمية الدفعة الأولى", defaultValue: 0.25, min: 0, step: "any" },
      { key: "dcaPrice2", label: "Batch 2 Price", labelAr: "سعر الدفعة الثانية", defaultValue: 56000, min: 0, step: "any" },
      { key: "dcaQty2", label: "Batch 2 Quantity", labelAr: "كمية الدفعة الثانية", defaultValue: 0.35, min: 0, step: "any" },
      { key: "dcaPrice3", label: "Batch 3 Price", labelAr: "سعر الدفعة الثالثة", defaultValue: 51000, min: 0, step: "any" },
      { key: "dcaQty3", label: "Batch 3 Quantity", labelAr: "كمية الدفعة الثالثة", defaultValue: 0.4, min: 0, step: "any" },
      { key: "dcaPrice4", label: "Batch 4 Price (0 to skip)", labelAr: "سعر الدفعة الرابعة (0 للتجاهل)", defaultValue: 0, min: 0, step: "any" },
      { key: "dcaQty4", label: "Batch 4 Quantity", labelAr: "كمية الدفعة الرابعة", defaultValue: 0, min: 0, step: "any" },
      { key: "dcaMarketPrice", label: "Current Market Price", labelAr: "سعر السوق الحالي", defaultValue: 58500, min: 0, step: "any" },
      { key: "dcaFeePct", label: "Fee per Side (%)", labelAr: "عمولة التداول للجانب الواحد (%)", defaultValue: 0.1, min: 0, max: 10, step: "0.05" },
    ],
    examples: [
      {
        slug: "btc-3-tranche-dca",
        title: "Bitcoin 3-Tranche DCA ($62k → $51k)",
        titleAr: "تجميع بيتكوين على 3 دفعات ($62,000 ← $51,000)",
        summary: "Tracks weighted average entry across 3 buys (1.0 BTC total) with 0.1% exchange fee break-even.",
        summaryAr: "يحسب متوسط سعر الدخول المرجح لإجمالي 1 بيتكوين مع نقطة التعادل بعد عمولة 0.1%.",
        inputs: {
          dcaPrice1: 62000,
          dcaQty1: 0.25,
          dcaPrice2: 56000,
          dcaQty2: 0.35,
          dcaPrice3: 51000,
          dcaQty3: 0.4,
          dcaPrice4: 0,
          dcaQty4: 0,
          dcaMarketPrice: 58500,
          dcaFeePct: 0.1,
        },
      },
      {
        slug: "stock-dip-4-entries",
        title: "Equity 4-Batch Averaging ($145 → $112)",
        titleAr: "تعديل متوسط سهم على 4 دفعات ($145 ← $112)",
        summary: "Averages down 140 shares across four entries with 0.05% broker fee and evaluates unrealized P/L at $130.",
        summaryAr: "يحسب متوسط 140 سهماً عبر 4 دفعات شراء بعمولة 0.05% ويقيّم الربح غير المحقق عند سعر 130.",
        inputs: {
          dcaPrice1: 145,
          dcaQty1: 20,
          dcaPrice2: 132,
          dcaQty2: 30,
          dcaPrice3: 120,
          dcaQty3: 40,
          dcaPrice4: 112,
          dcaQty4: 50,
          dcaMarketPrice: 130,
          dcaFeePct: 0.05,
        },
      },
    ],
    compute: (v, locale) => {
      const batches = [
        { idx: 1, price: Math.max(0, num(v.dcaPrice1, 0)), qty: Math.max(0, num(v.dcaQty1, 0)), color: "#0ea5e9" },
        { idx: 2, price: Math.max(0, num(v.dcaPrice2, 0)), qty: Math.max(0, num(v.dcaQty2, 0)), color: "#6366f1" },
        { idx: 3, price: Math.max(0, num(v.dcaPrice3, 0)), qty: Math.max(0, num(v.dcaQty3, 0)), color: "#10b981" },
        { idx: 4, price: Math.max(0, num(v.dcaPrice4, 0)), qty: Math.max(0, num(v.dcaQty4, 0)), color: "#f59e0b" },
      ].filter((b) => b.price > 0 && b.qty > 0);

      const marketPrice = Math.max(0, num(v.dcaMarketPrice, 0));
      const feeRate = Math.min(10, Math.max(0, num(v.dcaFeePct, 0.1))) / 100;

      let cumQty = 0;
      let cumCost = 0;
      const rows: string[][] = [];

      for (const b of batches) {
        const batchCost = b.price * b.qty;
        cumQty += b.qty;
        cumCost += batchCost;
        const runAvg = safeDiv(cumCost, cumQty, 0);
        rows.push([
          locale === "ar" ? `دفعة ${b.idx}` : `Batch ${b.idx}`,
          fmtPrice(b.price, locale),
          fmt(b.qty, locale, 4),
          fmt(batchCost, locale, 2),
          fmtPrice(runAvg, locale),
        ]);
      }

      const avgEntry = safeDiv(cumCost, cumQty, 0);
      const buyFee = cumCost * feeRate;
      const totalInvested = cumCost + buyFee;
      const breakEvenPrice =
        cumQty > 0 && feeRate < 1 ? safeDiv(totalInvested, cumQty * (1 - feeRate), avgEntry) : avgEntry;

      const grossValue = cumQty * marketPrice;
      const sellFee = grossValue * feeRate;
      const netValue = grossValue - sellFee;
      const unrealizedPL = cumQty > 0 ? netValue - totalInvested : 0;
      const roiPct = safeDiv(unrealizedPL, totalInvested, 0) * 100;

      const breakdown = batches.map((b) => ({
        label: `Batch ${b.idx}`,
        value: Number((b.price * b.qty).toFixed(2)),
        color: b.color,
      }));

      return {
        metrics: [
          {
            label: pick(locale, "متوسط سعر الدخول المرجح", "Weighted Average Entry"),
            value: fmtPrice(avgEntry, locale),
            highlight: true,
          },
          {
            label: pick(locale, "نقطة التعادل (مع العمولات)", "Break-Even Price (Incl. Fees)"),
            value: fmtPrice(breakEvenPrice, locale),
          },
          {
            label: pick(locale, "إجمالي الكمية المشتراة", "Total Quantity"),
            value: fmt(cumQty, locale, 4),
          },
          {
            label: pick(locale, "إجمالي التكلفة مع عمولة الشراء", "Total Cost Basis"),
            value: fmt(totalInvested, locale, 2),
          },
          {
            label: pick(locale, "القيمة السوقية الصافية", "Net Market Value"),
            value: fmt(netValue, locale, 2),
          },
          {
            label: pick(locale, "الربح / الخسارة غير المحققة", "Unrealized Net P/L"),
            value: `${fmtSigned(unrealizedPL, locale, 2)} (${fmtSigned(roiPct, locale, 2)}%)`,
          },
        ],
        breakdown: breakdown.length > 0 ? breakdown : [{ label: "Batch 1", value: 1, color: "#0ea5e9" }],
        schedule: {
          headers: ["Batch", "Entry Price", "Quantity", "Batch Cost", "Running Avg"],
          rows,
        },
      };
    },
  },
  {
    slug: "risk-reward-breakeven",
    category: "currency",
    name: "Risk-to-Reward & Win-Rate Break-Even Calculator",
    nameAr: "حاسبة نسبة المخاطرة إلى العائد ونقطة التعادل",
    description:
      "Calculate exact Risk-to-Reward ratio (1:R), minimum break-even win rate, risk/reward amounts, and trade expectancy from entry, stop-loss, and take-profit.",
    descriptionAr:
      "احسب نسبة العائد مقابل المخاطرة لكل صفقة (1:R) وأقل نسبة نجاح مطلوبة لتحقيق التعادل والربح بناءً على سعر الدخول ووقف الخسارة وجني الأرباح.",
    formula: "R:R = |TP - Entry| ÷ |Entry - SL| ; Break-Even Win% = 1 ÷ (1 + R:R)",
    fields: [
      {
        key: "rrDirection",
        label: "Trade Direction",
        labelAr: "اتجاه الصفقة",
        type: "select",
        defaultValue: "long",
        options: [
          { value: "long", label: "Buy (Long)", labelAr: "شراء (Long)" },
          { value: "short", label: "Sell (Short)", labelAr: "بيع (Short)" },
        ],
      },
      { key: "rrEntryPrice", label: "Entry Price", labelAr: "سعر الدخول", defaultValue: 1.085, min: 0.0001, step: "0.0001" },
      { key: "rrStopLoss", label: "Stop Loss Price (SL)", labelAr: "سعر وقف الخسارة (SL)", defaultValue: 1.08, min: 0.0001, step: "0.0001" },
      { key: "rrTakeProfit", label: "Take Profit Price (TP)", labelAr: "سعر جني الأرباح (TP)", defaultValue: 1.0975, min: 0.0001, step: "0.0001" },
      { key: "rrAccountSize", label: "Account Capital", labelAr: "رأس مال الحساب", defaultValue: 10000, min: 1, step: "100" },
      { key: "rrRiskPct", label: "Risk per Trade (%)", labelAr: "نسبة المخاطرة بالصفقة (%)", defaultValue: 1, min: 0.05, max: 100, step: "0.1" },
      { key: "rrExpectedWinPct", label: "Expected Win Rate (%)", labelAr: "نسبة النجاح المتوقعة (%)", defaultValue: 45, min: 1, max: 99, step: "1" },
    ],
    examples: [
      {
        slug: "eurusd-rr-25-long",
        title: "EUR/USD Long Setup (1 : 2.5 R:R)",
        titleAr: "صفقة شراء EUR/USD بنسبة عائد 1 : 2.5",
        summary: "Entry 1.0850, SL 1.0800, TP 1.0975 with 1% risk on $10,000 showing 28.6% break-even win rate.",
        summaryAr: "دخول 1.0850 ووقف 1.0800 وهدف 1.0975 بمخاطرة 1% ونسبة تعادل 28.6%.",
        inputs: {
          rrDirection: "long",
          rrEntryPrice: 1.085,
          rrStopLoss: 1.08,
          rrTakeProfit: 1.0975,
          rrAccountSize: 10000,
          rrRiskPct: 1,
          rrExpectedWinPct: 45,
        },
      },
      {
        slug: "gold-short-rr-3-setup",
        title: "XAU/USD Short Setup (1 : 3.0 R:R)",
        titleAr: "صفقة بيع الذهب XAU/USD بنسبة عائد 1 : 3.0",
        summary: "Short from 2,650 with SL 2,670 and TP 2,590 needing only a 25% win rate to break even.",
        summaryAr: "بيع من 2,650 بوقف 2,670 وهدف 2,590 مما يتطلب نسبة نجاح 25% فقط للتعادل.",
        inputs: {
          rrDirection: "short",
          rrEntryPrice: 2650,
          rrStopLoss: 2670,
          rrTakeProfit: 2590,
          rrAccountSize: 25000,
          rrRiskPct: 1.5,
          rrExpectedWinPct: 38,
        },
      },
    ],
    compute: (v, locale) => {
      const dir = String(v.rrDirection || "long") === "short" ? "short" : "long";
      const entry = Math.max(0.0001, num(v.rrEntryPrice, 1.085));
      const sl = Math.max(0.0001, num(v.rrStopLoss, 1.08));
      const tp = Math.max(0.0001, num(v.rrTakeProfit, 1.0975));
      const account = Math.max(1, num(v.rrAccountSize, 10000));
      const riskPct = Math.min(100, Math.max(0.05, num(v.rrRiskPct, 1)));
      const winPct = Math.min(99, Math.max(1, num(v.rrExpectedWinPct, 45)));

      const aligned = dir === "long" ? sl < entry && tp > entry : sl > entry && tp < entry;
      const riskDist = Math.abs(entry - sl);
      const rewardDist = Math.abs(tp - entry);
      const rrRatio = safeDiv(rewardDist, riskDist, 0);
      const breakEvenWinPct = rrRatio > 0 ? (1 / (1 + rrRatio)) * 100 : 100;

      const riskAmt = (account * riskPct) / 100;
      const rewardAmt = riskAmt * rrRatio;
      const winRate = winPct / 100;
      const expectancyR = winRate * rrRatio - (1 - winRate);
      const expectancyAmt = expectancyR * riskAmt;

      const slMovePct = safeDiv(riskDist, entry, 0) * 100;
      const tpMovePct = safeDiv(rewardDist, entry, 0) * 100;

      const winStops = [20, 30, 40, 50, 60, 70];

      return {
        metrics: [
          {
            label: pick(locale, "نسبة المخاطرة إلى العائد (R:R)", "Risk-to-Reward Ratio"),
            value: `1 : ${fmt(rrRatio, locale, 2)}`,
            highlight: true,
          },
          {
            label: pick(locale, "أقل نسبة نجاح للتعادل", "Break-Even Win Rate"),
            value: `${fmt(breakEvenWinPct, locale, 2)}%`,
          },
          {
            label: pick(locale, "مبلغ المخاطرة (عند الوقف)", "Max Risk Amount (SL)"),
            value: `${fmt(riskAmt, locale, 2)} (-${fmt(slMovePct, locale, 2)}%)`,
          },
          {
            label: pick(locale, "الربح المستهدف (عند الهدف)", "Target Profit (TP)"),
            value: `${fmt(rewardAmt, locale, 2)} (+${fmt(tpMovePct, locale, 2)}%)`,
          },
          {
            label: pick(locale, "التوقع الرياضي لكل صفقة", "Expectancy per Trade"),
            value: `${fmtSigned(expectancyR, locale, 2)}R (${fmtSigned(expectancyAmt, locale, 2)})`,
          },
          {
            label: pick(locale, "تطابق مستويات الوقف والهدف", "Price Level Setup"),
            value: aligned
              ? pick(locale, "إعداد صحيح", "Valid")
              : pick(locale, "راجع ترتيب SL/TP", "Check SL/TP side"),
          },
        ],
        breakdown: [
          { label: "Target Reward", value: Number(rewardAmt.toFixed(2)), color: "#10b981" },
          { label: "Max Risk", value: Number(riskAmt.toFixed(2)), color: "#ef4444" },
        ],
        schedule: {
          headers: ["Win Rate", "Expectancy (R)", "Net / 100 Trades", "Outcome"],
          rows: winStops.map((wp) => {
            const w = wp / 100;
            const expR = w * rrRatio - (1 - w);
            const net100 = expR * riskAmt * 100;
            const outcome =
              Math.abs(expR) < 0.01
                ? pick(locale, "تعادل", "Break-even")
                : expR > 0
                  ? pick(locale, "مربح", "Profitable")
                  : pick(locale, "خاسر", "Negative");
            return [`${wp}%`, `${fmtSigned(expR, locale, 2)}R`, fmtSigned(net100, locale, 2), outcome];
          }),
        },
      };
    },
  },
];
