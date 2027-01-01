import { formatPlainDecimalForCsv, getCurrencyDecimals } from "./currency";
import type { FullEcommerceAnalysis, ReachableNumber } from "./types";

function esc(cell: string | number): string {
  const s = String(cell);
  if (s.includes(",") || s.includes('"') || s.includes("\n") || s.includes("\r")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function fmtReach(r: ReachableNumber, dec: number): string {
  return r.status === "OK" ? formatPlainDecimalForCsv(r.value, dec) : `UNREACHABLE (${r.reason})`;
}

export function buildEcommerceCsvExport(params: {
  analysisA: FullEcommerceAnalysis;
  analysisB?: FullEcommerceAnalysis;
  labels: {
    sectionInputs: string;
    sectionWaterfall: string;
    sectionBreakEven: string;
    sectionSolvers: string;
    sectionCohort: string;
    sectionSensitivity: string;
    sectionInsights: string;
    sectionCompare: string;
    scenarioA: string;
    scenarioB: string;
    delta: string;
    colMonth: string;
    colNewOrders: string;
    colRepeatOrders: string;
    colTotalOrders: string;
    colNetRev: string;
    colCashIn: string;
    colCogsOut: string;
    colNetCash: string;
    colCumCash: string;
    colWcGap: string;
  };
}): string {
  const { analysisA, analysisB, labels } = params;
  const dec = getCurrencyDecimals(analysisA.input.currency);
  const fMoney = (n: number) => formatPlainDecimalForCsv(n, dec);
  const fPct = (n: number) => formatPlainDecimalForCsv(n * 100, 2);
  const fRatio = (n: number) => formatPlainDecimalForCsv(n, 3);
  const fInt = (n: number) => formatPlainDecimalForCsv(n, 2);

  const lines: string[] = [];
  const push = (...cols: Array<string | number>) => {
    lines.push(cols.map(esc).join(","));
  };

  // 1. Inputs
  push(labels.sectionInputs, labels.scenarioA, analysisB ? labels.scenarioB : "");
  const inA = analysisA.input;
  const inB = analysisB?.input;
  const inputRows: Array<[string, string | number, string | number]> = [
    ["Currency", inA.currency, inB?.currency ?? ""],
    ["List Price", fMoney(inA.listPrice), inB ? fMoney(inB.listPrice) : ""],
    ["Discount (%)", fPct(inA.discountRate), inB ? fPct(inB.discountRate) : ""],
    ["VAT Rate (%)", fPct(inA.vatRate), inB ? fPct(inB.vatRate) : ""],
    ["Tax Inclusive", String(inA.taxInclusive), inB ? String(inB.taxInclusive) : ""],
    ["Landed COGS", fMoney(inA.landedCogs), inB ? fMoney(inB.landedCogs) : ""],
    ["Fulfillment / Order", fMoney(inA.fulfillmentPerOrder), inB ? fMoney(inB.fulfillmentPerOrder) : ""],
    ["Shipping Actual", fMoney(inA.shippingActual), inB ? fMoney(inB.shippingActual) : ""],
    ["Return Rate (%)", fPct(inA.returnRate), inB ? fPct(inB.returnRate) : ""],
    ["Paid CPA", fMoney(analysisA.economics.effectivePaidCpa), analysisB ? fMoney(analysisB.economics.effectivePaidCpa) : ""],
    ["Monthly Ad Spend", fMoney(inA.monthlyAdSpend), inB ? fMoney(inB.monthlyAdSpend) : ""],
    ["Organic Share (%)", fPct(inA.organicShare), inB ? fPct(inB.organicShare) : ""],
    ["Ad Fatigue Theta", fRatio(inA.adFatigueTheta), inB ? fRatio(inB.adFatigueTheta) : ""],
    ["Fixed Monthly Overhead", fMoney(inA.fixedMonthlyOverhead), inB ? fMoney(inB.fixedMonthlyOverhead) : ""],
    ["Repeat Rate (%)", fPct(inA.repeatRate), inB ? fPct(inB.repeatRate) : ""],
    ["Restock Lead (mo)", inA.restockLeadMonths, inB ? inB.restockLeadMonths : ""],
    ["Payout Lag (mo)", inA.payoutLagMonths, inB ? inB.payoutLagMonths : ""],
  ];
  for (const r of inputRows) push(...r);
  lines.push("");

  // 2. Waterfall
  push(labels.sectionWaterfall, "Pre-Return", "Post-Return");
  const eA = analysisA.economics;
  push("Gross Ticket (G)", fMoney(eA.grossTotal), fMoney(eA.grossTotal));
  push("Net Revenue (R)", fMoney(eA.preReturn.netRevenue), fMoney(eA.netRevenue));
  push("Expected COGS", fMoney(eA.preReturn.expectedCogs), fMoney(eA.expectedCogs));
  push("CM1", fMoney(eA.preReturn.cm1), fMoney(eA.cm1));
  push("Fulfillment", fMoney(eA.fulfillmentCost), fMoney(eA.fulfillmentCost));
  push("Outbound Shipping", fMoney(eA.shippingActualCost), fMoney(eA.shippingActualCost));
  push("Payment & COD Fees", fMoney(eA.preReturn.paymentAndCodFee), fMoney(eA.paymentAndCodFee));
  push("Commission", fMoney(eA.preReturn.commissionCost), fMoney(eA.commissionCost));
  push("Reverse Logistics", fMoney(0), fMoney(eA.reverseLogisticsCost));
  push("CM2", fMoney(eA.preReturn.cm2), fMoney(eA.cm2));
  push("Paid CPA", fMoney(eA.effectivePaidCpa), fMoney(eA.effectivePaidCpa));
  push("CM3 (Paid)", fMoney(eA.preReturn.cm3Paid), fMoney(eA.cm3Paid));
  push("CM3 (Blended)", fMoney(eA.preReturn.cm2 - eA.blendedCpa), fMoney(eA.cm3Blended));
  lines.push("");

  // 3. Break-Even
  const bA = analysisA.breakeven;
  push(labels.sectionBreakEven, "Value");
  push("Break-Even CPA", fMoney(bA.breakEvenCpa));
  push("Break-Even Gross ROAS", fmtReach(bA.breakEvenGrossRoas, 3));
  push("Break-Even Net ROAS", fmtReach(bA.breakEvenNetRoas, 3));
  push("Current Gross ROAS", fmtReach(bA.currentGrossRoas, 3));
  push("Current POAS", fmtReach(bA.currentPoas, 3));
  push("MER", fmtReach(bA.mer, 3));
  push("Break-Even Total Orders", fmtReach(bA.breakEvenTotalOrders, 2));
  push("Break-Even Gross Revenue", fmtReach(bA.breakEvenGrossRevenue, dec));
  push("Monthly First-Order Profit", fMoney(bA.monthlyFirstOrderProfit));
  push("Monthly Steady-State Profit", fMoney(bA.monthlySteadyStateProfit));
  lines.push("");

  // 4. Solvers
  const sA = analysisA.solvers;
  push(labels.sectionSolvers, "Result");
  push("Max CPA for Target CM3%", fMoney(sA.forTargetCm3.maxCpa));
  push("Min List Price for Target CM3%", fmtReach(sA.forTargetCm3.minListPrice, dec));
  push("Required Ad Spend for Target Profit", fmtReach(sA.forTargetProfit.requiredAdSpend, dec));
  push("Required Repeat Rate for Target Payback", sA.forTargetPayback.requiredRepeatRate.status === "OK" ? `${fPct(sA.forTargetPayback.requiredRepeatRate.value)}%` : sA.forTargetPayback.requiredRepeatRate.reason);
  lines.push("");

  // 5. 12-Month Cohort Cash-Flow
  push(
    labels.sectionCohort,
    labels.colMonth,
    labels.colNewOrders,
    labels.colRepeatOrders,
    labels.colTotalOrders,
    labels.colNetRev,
    labels.colCashIn,
    labels.colCogsOut,
    labels.colNetCash,
    labels.colCumCash,
    labels.colWcGap
  );
  for (const row of analysisA.cohort.rows) {
    push(
      "M" + row.month,
      row.month,
      fInt(row.newPaidOrders + row.newOrganicOrders),
      fInt(row.repeatOrders),
      fInt(row.totalOrders),
      fMoney(row.netRevenue),
      fMoney(row.cashInflow),
      fMoney(row.cogsOutflow + row.initialInventoryOutflow),
      fMoney(row.netCashFlow),
      fMoney(row.cumulativeCashFlow),
      fMoney(row.workingCapitalGap)
    );
  }
  lines.push("");

  // 6. Sensitivity
  push(labels.sectionSensitivity, "Driver", "Low Profit", "Base Profit", "High Profit", "Swing");
  for (const d of analysisA.tornado) {
    push(d.id, fMoney(d.lowProfit), fMoney(d.baseCm3OrProfit), fMoney(d.highProfit), fMoney(d.swing));
  }
  lines.push("");

  // 7. Insights
  push(labels.sectionInsights, "Insight ID", "Severity");
  for (const ins of analysisA.insights) {
    push(ins.id, ins.severity);
  }

  // 8. A/B Comparison Delta
  if (analysisB) {
    lines.push("");
    push(labels.sectionCompare, labels.scenarioA, labels.scenarioB, labels.delta);
    const compareRows: Array<[string, number, number]> = [
      ["CM2 / Order", eA.cm2, analysisB.economics.cm2],
      ["CM3 (Paid) / Order", eA.cm3Paid, analysisB.economics.cm3Paid],
      ["Monthly Steady-State Profit", bA.monthlySteadyStateProfit, analysisB.breakeven.monthlySteadyStateProfit],
      ["12M Discounted LTV", analysisA.cohort.ltv12Discounted, analysisB.cohort.ltv12Discounted],
      ["M12 Cumulative Cash", analysisA.cohort.month12CumulativeCash, analysisB.cohort.month12CumulativeCash],
    ];
    for (const [k, a, b] of compareRows) {
      push(k, fMoney(a), fMoney(b), fMoney(b - a));
    }
  }

  return "\uFEFF" + lines.join("\r\n");
}
