import type { EcommerceInput, OrderEconomics } from "./types";

interface CoreUnitCalc {
  grossSellingPrice: number;
  netSellingPrice: number;
  netShippingCharged: number;
  grossTotal: number;
  vatCollected: number;
  netRevenue: number;
  expectedCogs: number;
  fulfillmentCost: number;
  shippingActualCost: number;
  gatewayFee: number;
  codFee: number;
  paymentAndCodFee: number;
  commissionCost: number;
  reverseLogisticsCost: number;
  cm1: number;
  cm2: number;
}

function computeCoreAtReturnRate(
  input: EcommerceInput,
  returnRate: number
): CoreUnitCalc {
  const rr = Math.min(1, Math.max(0, returnRate));
  const vatDiv = 1 + Math.max(0, input.vatRate);

  const grossSellingPrice = Math.max(0, input.listPrice) * (1 - input.discountRate);
  const netSellingPrice = input.taxInclusive ? grossSellingPrice / vatDiv : grossSellingPrice;
  const netShippingCharged = input.taxInclusive
    ? input.shippingCharged / vatDiv
    : input.shippingCharged;

  const preTaxSubtotal = netSellingPrice + netShippingCharged;
  const vatCollected = preTaxSubtotal * input.vatRate;
  const grossTotal = preTaxSubtotal + vatCollected;

  const netRevenue =
    netSellingPrice * (1 - rr) +
    netShippingCharged * (input.shippingRefundedOnReturn ? 1 - rr : 1);

  const expectedCogs = input.landedCogs * (1 - rr * input.salvageRecovery);

  const gwFull = input.gatewayFixed + input.gatewayPct * grossTotal;
  const refundMultiplier = 1 - rr * input.gatewayFeeRefundShare;
  const gatewayFee = (1 - input.codShare) * gwFull * refundMultiplier;
  const codFee = input.codShare * (input.codFeePct * grossTotal * refundMultiplier);
  const paymentAndCodFee = gatewayFee + codFee;

  const commBase = input.commissionBase === "gross" ? grossTotal : preTaxSubtotal;
  const commissionCost =
    input.commissionPct * commBase * (1 - (input.commissionRefundedOnReturn ? rr : 0));

  const reverseLogisticsCost = rr * input.reverseLogisticsPerReturn;
  const fulfillmentCost = input.fulfillmentPerOrder;
  const shippingActualCost = input.shippingActual;

  const cm1 = netRevenue - expectedCogs;
  const cm2 =
    cm1 -
    fulfillmentCost -
    shippingActualCost -
    paymentAndCodFee -
    commissionCost -
    reverseLogisticsCost;

  return {
    grossSellingPrice,
    netSellingPrice,
    netShippingCharged,
    grossTotal,
    vatCollected,
    netRevenue,
    expectedCogs,
    fulfillmentCost,
    shippingActualCost,
    gatewayFee,
    codFee,
    paymentAndCodFee,
    commissionCost,
    reverseLogisticsCost,
    cm1,
    cm2,
  };
}

export function resolveEffectivePaidCpa(input: EcommerceInput): number {
  if (input.cpaMode === "funnel") {
    if (input.conversionRate <= 0) return 0;
    return input.cpc / input.conversionRate;
  }
  return input.directCpa;
}

export function computeOrderEconomics(input: EcommerceInput): OrderEconomics {
  const post = computeCoreAtReturnRate(input, input.returnRate);
  const pre = computeCoreAtReturnRate(input, 0);

  const effectivePaidCpa = resolveEffectivePaidCpa(input);
  const blendedCpa = effectivePaidCpa * (1 - input.organicShare);

  const cm3Paid = post.cm2 - effectivePaidCpa;
  const cm3Blended = post.cm2 - blendedCpa;

  const revDenom = post.netRevenue > 1e-9 ? post.netRevenue : 0;
  const preDenom = pre.netRevenue > 1e-9 ? pre.netRevenue : 0;

  return {
    grossSellingPrice: post.grossSellingPrice,
    netSellingPrice: post.netSellingPrice,
    netShippingCharged: post.netShippingCharged,
    grossTotal: post.grossTotal,
    vatCollected: post.vatCollected,

    preReturnRevenue: pre.netRevenue,
    netRevenue: post.netRevenue,
    expectedCogs: post.expectedCogs,
    fulfillmentCost: post.fulfillmentCost,
    shippingActualCost: post.shippingActualCost,
    gatewayFee: post.gatewayFee,
    codFee: post.codFee,
    paymentAndCodFee: post.paymentAndCodFee,
    commissionCost: post.commissionCost,
    reverseLogisticsCost: post.reverseLogisticsCost,

    cm1: post.cm1,
    cm2: post.cm2,
    cm1MarginPct: revDenom > 0 ? post.cm1 / revDenom : 0,
    cm2MarginPct: revDenom > 0 ? post.cm2 / revDenom : 0,

    effectivePaidCpa,
    blendedCpa,
    cm3Paid,
    cm3Blended,
    cm3PaidMarginPct: revDenom > 0 ? cm3Paid / revDenom : 0,
    cm3BlendedMarginPct: revDenom > 0 ? cm3Blended / revDenom : 0,

    preReturn: {
      netRevenue: pre.netRevenue,
      expectedCogs: pre.expectedCogs,
      paymentAndCodFee: pre.paymentAndCodFee,
      commissionCost: pre.commissionCost,
      cm1: pre.cm1,
      cm2: pre.cm2,
      cm3Paid: pre.cm2 - effectivePaidCpa,
      cm2MarginPct: preDenom > 0 ? pre.cm2 / preDenom : 0,
    },
    returnDragPerOrder: pre.cm2 - post.cm2,
  };
}
