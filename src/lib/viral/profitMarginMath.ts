import { roundCents, roundDecimal } from "./percentMath";

/** Reuses the exact VAT tax math from global-vat-gst (Gross = Net × (1+r), Net = Gross / (1+r)). */
export function splitVatAmount(
  amount: number,
  vatRatePct: number,
  includesVat: boolean
): { net: number; vat: number; gross: number } {
  const safeAmount = Math.max(0, Number.isFinite(amount) ? amount : 0);
  const rate = Math.max(0, Number.isFinite(vatRatePct) ? vatRatePct : 0) / 100;
  if (rate === 0) {
    return { net: safeAmount, vat: 0, gross: safeAmount };
  }
  if (includesVat) {
    const net = safeAmount / (1 + rate);
    return { net, vat: safeAmount - net, gross: safeAmount };
  }
  const vat = safeAmount * rate;
  return { net: safeAmount, vat, gross: safeAmount + vat };
}

export type PsychologicalRounding = "none" | "99" | "95" | "00";

export function applyPsychologicalRounding(
  price: number,
  mode: PsychologicalRounding
): number {
  if (!Number.isFinite(price) || price <= 0) return 0;
  if (mode === "none") return roundCents(price);
  const base = Math.floor(price);
  if (mode === "99") {
    const candidate = base + 0.99;
    return roundCents(candidate >= price - 1e-9 ? candidate : base + 1.99);
  }
  if (mode === "95") {
    const candidate = base + 0.95;
    return roundCents(candidate >= price - 1e-9 ? candidate : base + 1.95);
  }
  return roundCents(Math.ceil(price));
}

export interface OrderProfitInputs {
  sellingPrice: number;
  shippingCharged: number;
  cogs: number;
  shippingCost: number;
  packagingCost: number;
  marketplacePct: number;
  marketplaceFixed: number;
  paymentPct: number;
  paymentFixed: number;
  adCostCac: number;
  returnRatePct: number;
  returnHandlingCost: number;
  vatRatePct: number;
  priceIncludesVat: boolean;
  otherCosts: number;
}

export interface OrderProfitResult {
  ok: true;
  grossTotal: number;
  revenueExclVat: number;
  vatAmount: number;
  marketplaceFee: number;
  paymentFee: number;
  totalFees: number;
  expectedReturnCost: number;
  costBeforeAds: number;
  totalVariableCost: number;
  contributionBeforeAds: number;
  netProfit: number;
  marginBeforeAdsPct: number | null;
  profitMarginPct: number | null;
  markupPct: number | null;
  roiPct: number | null;
  breakEvenRoas: number | null;
  breakEvenAdSpend: number;
  breakEvenPriceNet: number | null;
  breakEvenPriceShelf: number | null;
}

export interface OrderProfitError {
  ok: false;
  error: "negativeValue" | "invalidReturnRate" | "invalidFeePct" | "invalidVat";
}

export function calculateOrderProfit(
  input: OrderProfitInputs
): OrderProfitResult | OrderProfitError {
  const vals = [
    input.sellingPrice,
    input.shippingCharged,
    input.cogs,
    input.shippingCost,
    input.packagingCost,
    input.marketplacePct,
    input.marketplaceFixed,
    input.paymentPct,
    input.paymentFixed,
    input.adCostCac,
    input.returnRatePct,
    input.returnHandlingCost,
    input.vatRatePct,
    input.otherCosts,
  ];
  if (vals.some((v) => !Number.isFinite(v) || v < 0)) {
    return { ok: false, error: "negativeValue" };
  }
  if (input.returnRatePct > 100) {
    return { ok: false, error: "invalidReturnRate" };
  }
  if (input.marketplacePct + input.paymentPct >= 100) {
    return { ok: false, error: "invalidFeePct" };
  }
  if (input.vatRatePct > 100) {
    return { ok: false, error: "invalidVat" };
  }

  const combinedShelf = input.sellingPrice + input.shippingCharged;
  const vatSplit = splitVatAmount(combinedShelf, input.vatRatePct, input.priceIncludesVat);
  const revenueExclVat = vatSplit.net;
  const vatAmount = vatSplit.vat;
  const grossTotal = vatSplit.gross;

  const feeRate = (input.marketplacePct + input.paymentPct) / 100;
  const marketplaceFee =
    revenueExclVat * (input.marketplacePct / 100) + input.marketplaceFixed;
  const paymentFee =
    revenueExclVat * (input.paymentPct / 100) + input.paymentFixed;
  const totalFees = marketplaceFee + paymentFee;

  const expectedReturnCost =
    (input.returnRatePct / 100) * input.returnHandlingCost;

  const baseHardCosts =
    input.cogs + input.shippingCost + input.packagingCost + input.otherCosts;
  const costBeforeAds = baseHardCosts + totalFees + expectedReturnCost;
  const totalVariableCost = costBeforeAds + input.adCostCac;

  const contributionBeforeAds = revenueExclVat - costBeforeAds;
  const netProfit = revenueExclVat - totalVariableCost;

  const marginBeforeAdsPct =
    revenueExclVat > 0 ? (contributionBeforeAds / revenueExclVat) * 100 : null;
  const profitMarginPct =
    revenueExclVat > 0 ? (netProfit / revenueExclVat) * 100 : null;
  const markupPct =
    totalVariableCost > 0 ? (netProfit / totalVariableCost) * 100 : null;
  const roiPct =
    totalVariableCost > 0 ? (netProfit / totalVariableCost) * 100 : null;
  const breakEvenRoas =
    marginBeforeAdsPct !== null && marginBeforeAdsPct > 0
      ? 100 / marginBeforeAdsPct
      : null;
  const breakEvenAdSpend = Math.max(0, contributionBeforeAds);

  const fixedPerUnitCost =
    baseHardCosts +
    input.marketplaceFixed +
    input.paymentFixed +
    expectedReturnCost +
    input.adCostCac;
  const breakEvenPriceNet =
    1 - feeRate > 0 ? fixedPerUnitCost / (1 - feeRate) : null;
  const vatMultiplier = 1 + input.vatRatePct / 100;
  const breakEvenPriceShelf =
    breakEvenPriceNet !== null
      ? input.priceIncludesVat
        ? breakEvenPriceNet * vatMultiplier
        : breakEvenPriceNet
      : null;

  return {
    ok: true,
    grossTotal,
    revenueExclVat,
    vatAmount,
    marketplaceFee,
    paymentFee,
    totalFees,
    expectedReturnCost,
    costBeforeAds,
    totalVariableCost,
    contributionBeforeAds,
    netProfit,
    marginBeforeAdsPct,
    profitMarginPct,
    markupPct,
    roiPct,
    breakEvenRoas,
    breakEvenAdSpend,
    breakEvenPriceNet,
    breakEvenPriceShelf,
  };
}

export function solvePriceFromMarginSimple(cost: number, marginPct: number): number {
  return cost / (1 - marginPct / 100);
}

export function solvePriceFromMarkupSimple(cost: number, markupPct: number): number {
  return cost * (1 + markupPct / 100);
}

export interface TargetPriceInputs {
  mode: "margin" | "markup";
  unitCost: number;
  targetPct: number;
  marketplacePct: number;
  marketplaceFixed: number;
  paymentPct: number;
  paymentFixed: number;
  vatRatePct: number;
  priceIncludesVat: boolean;
  rounding: PsychologicalRounding;
}

export interface TargetPriceResult {
  ok: true;
  rawNetPrice: number;
  rawShelfPrice: number;
  roundedShelfPrice: number;
  netRevenueAtRounded: number;
  totalFeesAtRounded: number;
  profitAtRounded: number;
  resultingMarginPct: number | null;
  resultingMarkupPct: number | null;
}

export interface TargetPriceError {
  ok: false;
  error: "negativeValue" | "marginTooHigh" | "feesExceed";
}

export function solveTargetPrice(
  input: TargetPriceInputs
): TargetPriceResult | TargetPriceError {
  if (
    [
      input.unitCost,
      input.targetPct,
      input.marketplacePct,
      input.marketplaceFixed,
      input.paymentPct,
      input.paymentFixed,
      input.vatRatePct,
    ].some((v) => !Number.isFinite(v) || v < 0)
  ) {
    return { ok: false, error: "negativeValue" };
  }
  const feeRate = (input.marketplacePct + input.paymentPct) / 100;
  if (feeRate >= 1) {
    return { ok: false, error: "feesExceed" };
  }
  const fixedCostTotal = input.unitCost + input.marketplaceFixed + input.paymentFixed;

  let rawNetPrice: number;
  if (input.mode === "margin") {
    const m = input.targetPct / 100;
    if (m >= 1) return { ok: false, error: "marginTooHigh" };
    if (1 - feeRate - m <= 0) return { ok: false, error: "feesExceed" };
    rawNetPrice = fixedCostTotal / (1 - feeRate - m);
  } else {
    const k = input.targetPct / 100;
    // Target profit = k * unitCost -> R * (1 - feeRate) = fixedCostTotal + k * unitCost
    rawNetPrice = (fixedCostTotal + k * input.unitCost) / (1 - feeRate);
  }

  const vatMult = 1 + input.vatRatePct / 100;
  const rawShelfPrice = input.priceIncludesVat ? rawNetPrice * vatMult : rawNetPrice;
  const roundedShelfPrice = applyPsychologicalRounding(rawShelfPrice, input.rounding);

  const netRevenueAtRounded = input.priceIncludesVat
    ? roundedShelfPrice / vatMult
    : roundedShelfPrice;
  const totalFeesAtRounded =
    netRevenueAtRounded * feeRate + input.marketplaceFixed + input.paymentFixed;
  const totalCostAtRounded = input.unitCost + totalFeesAtRounded;
  const profitAtRounded = netRevenueAtRounded - totalCostAtRounded;
  const resultingMarginPct =
    netRevenueAtRounded > 0 ? (profitAtRounded / netRevenueAtRounded) * 100 : null;
  const resultingMarkupPct =
    input.unitCost > 0 ? (profitAtRounded / input.unitCost) * 100 : null;

  return {
    ok: true,
    rawNetPrice,
    rawShelfPrice,
    roundedShelfPrice,
    netRevenueAtRounded,
    totalFeesAtRounded,
    profitAtRounded,
    resultingMarginPct,
    resultingMarkupPct,
  };
}

export interface PriceMarginPoint {
  price: number;
  netRevenue: number;
  fees: number;
  profit: number;
  marginPct: number;
  markupPct: number;
}

export function buildPriceVsMarginTable(params: {
  unitCost: number;
  marketplacePct: number;
  marketplaceFixed: number;
  paymentPct: number;
  paymentFixed: number;
  vatRatePct: number;
  priceIncludesVat: boolean;
  centerPrice: number;
}): PriceMarginPoint[] {
  const {
    unitCost,
    marketplacePct,
    marketplaceFixed,
    paymentPct,
    paymentFixed,
    vatRatePct,
    priceIncludesVat,
    centerPrice,
  } = params;
  const base = centerPrice > 0 ? centerPrice : Math.max(10, unitCost * 2);
  const feeRate = (marketplacePct + paymentPct) / 100;
  const vatMult = 1 + vatRatePct / 100;
  const factors = [0.6, 0.7, 0.8, 0.9, 1.0, 1.1, 1.2, 1.3, 1.4, 1.5];
  return factors.map((f) => {
    const price = roundCents(base * f);
    const netRevenue = priceIncludesVat ? price / vatMult : price;
    const fees = netRevenue * feeRate + marketplaceFixed + paymentFixed;
    const profit = netRevenue - unitCost - fees;
    const marginPct = netRevenue > 0 ? (profit / netRevenue) * 100 : 0;
    const markupPct = unitCost > 0 ? (profit / unitCost) * 100 : 0;
    return {
      price,
      netRevenue: roundCents(netRevenue),
      fees: roundCents(fees),
      profit: roundCents(profit),
      marginPct: roundDecimal(marginPct, 2),
      markupPct: roundDecimal(markupPct, 2),
    };
  });
}

export interface BreakEvenInputs {
  fixedCosts: number;
  unitPrice: number;
  variableCostPerUnit: number;
  projectedUnits: number;
  targetProfit: number;
  adSpendPerUnit?: number;
}

export interface SensitivityRow {
  priceDeltaPct: number;
  costDeltaPct: number;
  price: number;
  varCost: number;
  contribution: number;
  breakEvenUnits: number | null;
  projectedProfit: number;
}

export interface BreakEvenResult {
  ok: true;
  contributionPerUnit: number;
  contributionMarginRatioPct: number;
  breakEvenUnitsExact: number | null;
  breakEvenUnits: number | null;
  breakEvenRevenue: number | null;
  projectedRevenue: number;
  projectedTotalCost: number;
  projectedProfit: number;
  marginOfSafetyUnits: number | null;
  marginOfSafetyPct: number | null;
  targetProfitUnits: number | null;
  breakEvenRoas: number | null;
  sensitivity: SensitivityRow[];
}

export interface BreakEvenError {
  ok: false;
  error: "negativeValue" | "zeroPrice";
}

export function calculateBreakEven(
  input: BreakEvenInputs
): BreakEvenResult | BreakEvenError {
  const ad = input.adSpendPerUnit ?? 0;
  if (
    [
      input.fixedCosts,
      input.unitPrice,
      input.variableCostPerUnit,
      input.projectedUnits,
      input.targetProfit,
      ad,
    ].some((v) => !Number.isFinite(v) || v < 0)
  ) {
    return { ok: false, error: "negativeValue" };
  }
  if (input.unitPrice <= 0) {
    return { ok: false, error: "zeroPrice" };
  }

  const contributionPerUnit = input.unitPrice - input.variableCostPerUnit;
  const contributionMarginRatioPct = (contributionPerUnit / input.unitPrice) * 100;
  const breakEvenUnitsExact =
    contributionPerUnit > 0 ? input.fixedCosts / contributionPerUnit : null;
  const breakEvenUnits =
    breakEvenUnitsExact !== null ? Math.ceil(breakEvenUnitsExact) : null;
  const breakEvenRevenue =
    breakEvenUnitsExact !== null ? breakEvenUnitsExact * input.unitPrice : null;

  const projectedRevenue = input.projectedUnits * input.unitPrice;
  const projectedTotalCost = input.fixedCosts + input.projectedUnits * input.variableCostPerUnit;
  const projectedProfit = projectedRevenue - projectedTotalCost;

  const marginOfSafetyUnits =
    breakEvenUnitsExact !== null ? input.projectedUnits - breakEvenUnitsExact : null;
  const marginOfSafetyPct =
    projectedRevenue > 0 && breakEvenRevenue !== null
      ? ((projectedRevenue - breakEvenRevenue) / projectedRevenue) * 100
      : null;

  const targetProfitUnits =
    contributionPerUnit > 0
      ? Math.ceil((input.fixedCosts + input.targetProfit) / contributionPerUnit)
      : null;

  const marginBeforeAds = (input.unitPrice - (input.variableCostPerUnit - ad)) / input.unitPrice;
  const breakEvenRoas = marginBeforeAds > 0 ? 1 / marginBeforeAds : null;

  const deltas = [-10, 0, 10] as const;
  const sensitivity: SensitivityRow[] = [];
  for (const pd of deltas) {
    for (const cd of deltas) {
      const p = roundCents(input.unitPrice * (1 + pd / 100));
      const c = roundCents(input.variableCostPerUnit * (1 + cd / 100));
      const contrib = p - c;
      sensitivity.push({
        priceDeltaPct: pd,
        costDeltaPct: cd,
        price: p,
        varCost: c,
        contribution: contrib,
        breakEvenUnits: contrib > 0 ? Math.ceil(input.fixedCosts / contrib) : null,
        projectedProfit: p * input.projectedUnits - (input.fixedCosts + c * input.projectedUnits),
      });
    }
  }

  return {
    ok: true,
    contributionPerUnit,
    contributionMarginRatioPct,
    breakEvenUnitsExact,
    breakEvenUnits,
    breakEvenRevenue,
    projectedRevenue,
    projectedTotalCost,
    projectedProfit,
    marginOfSafetyUnits,
    marginOfSafetyPct,
    targetProfitUnits,
    breakEvenRoas,
    sensitivity,
  };
}

export function marginToMarkupPct(marginPct: number): number | null {
  if (!Number.isFinite(marginPct) || marginPct >= 100 || marginPct <= -100) return null;
  return roundDecimal((marginPct / (100 - marginPct)) * 100, 4);
}

export function markupToMarginPct(markupPct: number): number | null {
  if (!Number.isFinite(markupPct) || markupPct <= -100) return null;
  return roundDecimal((markupPct / (100 + markupPct)) * 100, 4);
}

export interface ProductComparisonItem {
  id: string;
  name: string;
  sellingPrice: number;
  totalUnitCost: number;
  netProfit: number;
  marginPct: number | null;
  markupPct: number | null;
  breakEvenRoas: number | null;
}

export const MAX_COMPARISON_PRODUCTS = 5;
