import {
  SENSITIVITY_PRICE_DELTAS,
  SENSITIVITY_RETURN_RATES,
  round2,
  type AdCostMode,
  type SalesChannelPreset,
} from "@/lib/expansion/profitLossConfig";

export interface ProfitLossInput {
  currency: string;
  channelPreset: SalesChannelPreset;
  sellingPrice: number;
  taxInclusive: boolean;
  taxRatePct: number;
  discountPct: number;
  cogsPerUnit: number;
  inboundShippingPerUnit: number;
  packagingPerUnit: number;
  referralFeePct: number;
  fulfillmentFeePerUnit: number;
  storagePerUnit: number;
  paymentFeePct: number;
  paymentFixedPerOrder: number;
  shippingChargedPerOrder: number;
  shippingPaidPerOrder: number;
  unitsPerOrder: number;
  returnRatePct: number;
  fullRefund: boolean;
  processingFeeLostOnReturn: boolean;
  resalablePct: number;
  returnShippingPerUnit: number;
  restockingPerUnit: number;
  adMode: AdCostMode;
  cpaPerOrder: number;
  monthlyAdSpend: number;
  acosTargetPct: number;
  monthlyUnits: number;
  fixedMonthlyOverhead: number;
  launchCost: number;
  incomeTaxRatePct: number;
  targetMarginPct: number;
}

export interface WaterfallStep {
  key: string;
  amount: number;
}

export interface SensitivityCell {
  priceDeltaPct: number;
  price: number;
  returnRatePct: number;
  profitPerUnit: number;
  marginPct: number;
}

export interface ProfitLossResult {
  isValid: boolean;
  errors: string[];
  effectiveUnitPrice: number;
  netProductRevenue: number;
  shippingChargedPerUnit: number;
  netRevenuePerUnit: number;
  cogsPerUnit: number;
  inboundPerUnit: number;
  packagingPerUnit: number;
  shippingPaidPerUnit: number;
  referralFeePerUnit: number;
  fulfillmentFeePerUnit: number;
  storagePerUnit: number;
  paymentPctFeePerUnit: number;
  paymentFixedFeePerUnit: number;
  channelFeesPerUnit: number;
  returnsCostPerUnit: number;
  contributionMarginPreAd: number;
  adCostPerUnit: number;
  profitPerUnit: number;
  totalUnitCost: number;
  marginPct: number;
  markupPct: number;
  roiPct: number;
  isLoss: boolean;
  breakEvenRoas: number | null;
  maxCpaPerUnit: number;
  targetRoas: number | null;
  breakEvenUnits: number | null;
  monthlyRevenue: number;
  monthlyCogs: number;
  monthlyInboundAndPack: number;
  monthlyShippingPaid: number;
  monthlyFees: number;
  monthlyReturns: number;
  monthlyAds: number;
  monthlyOverhead: number;
  monthlyOperatingProfit: number;
  monthlyIncomeTax: number;
  monthlyNetProfit: number;
  paybackMonths: number | null;
  requiredPriceForTargetMargin: number | null;
  waterfall: WaterfallStep[];
  sensitivity: SensitivityCell[][];
  monthlySeries: { units: number; profit: number }[];
}

function validateInput(input: ProfitLossInput): string[] {
  const errors: string[] = [];
  if (!Number.isFinite(input.sellingPrice) || input.sellingPrice < 0) errors.push("invalidPrice");
  if (!Number.isFinite(input.cogsPerUnit) || input.cogsPerUnit < 0) errors.push("invalidCost");
  if (!Number.isFinite(input.unitsPerOrder) || input.unitsPerOrder < 1) errors.push("invalidUnitsPerOrder");
  if (!Number.isFinite(input.monthlyUnits) || input.monthlyUnits < 0) errors.push("invalidVolume");
  if (!Number.isFinite(input.returnRatePct) || input.returnRatePct < 0 || input.returnRatePct > 100) errors.push("invalidReturnRate");
  if (!Number.isFinite(input.resalablePct) || input.resalablePct < 0 || input.resalablePct > 100) errors.push("invalidResalable");
  if (!Number.isFinite(input.discountPct) || input.discountPct < 0 || input.discountPct >= 100) errors.push("invalidDiscount");
  if (!Number.isFinite(input.taxRatePct) || input.taxRatePct < 0 || input.taxRatePct > 50) errors.push("invalidTax");
  if (!Number.isFinite(input.targetMarginPct) || input.targetMarginPct < -100 || input.targetMarginPct >= 100) errors.push("invalidTargetMargin");
  return errors;
}

/**
 * Solve closed-form selling price (before discount) required to hit targetMarginPct
 * accounting for tax-inclusive pricing, discount, % referral & payment fees, returns, and optional ACOS.
 */
export function solvePriceForTargetMargin(
  input: ProfitLossInput,
  targetMarginPct = input.targetMarginPct
): number | null {
  const unitsPerOrder = Math.max(1, input.unitsPerOrder);
  const d = 1 - Math.max(0, Math.min(99.9, input.discountPct)) / 100;
  const taxDiv = input.taxInclusive ? 1 + Math.max(0, input.taxRatePct) / 100 : 1;
  const r = Math.max(0, Math.min(100, input.returnRatePct)) / 100;
  const ref = Math.max(0, input.referralFeePct) / 100;
  const pay = Math.max(0, input.paymentFeePct) / 100;
  const m = targetMarginPct / 100;
  const acos = input.adMode === "acos" ? Math.max(0, input.acosTargetPct) / 100 : 0;

  const kRev = d / taxDiv;
  const kVar =
    ref * d +
    pay * d +
    r * ((input.fullRefund ? d : 0) + (input.processingFeeLostOnReturn ? pay * d : 0)) +
    acos * kRev;

  const payFixedUnit = Math.max(0, input.paymentFixedPerOrder) / unitsPerOrder;
  const shipChgUnit = Math.max(0, input.shippingChargedPerOrder) / unitsPerOrder;
  const shipPaidUnit = Math.max(0, input.shippingPaidPerOrder) / unitsPerOrder;

  const adFixedUnit =
    input.adMode === "cpa"
      ? Math.max(0, input.cpaPerOrder) / unitsPerOrder
      : input.adMode === "adSpend"
        ? input.monthlyUnits > 0
          ? Math.max(0, input.monthlyAdSpend) / input.monthlyUnits
          : 0
        : 0;

  const cCost =
    Math.max(0, input.cogsPerUnit) +
    Math.max(0, input.inboundShippingPerUnit) +
    Math.max(0, input.packagingPerUnit) +
    shipPaidUnit +
    Math.max(0, input.fulfillmentFeePerUnit) +
    Math.max(0, input.storagePerUnit) +
    payFixedUnit +
    r *
      (Math.max(0, input.returnShippingPerUnit) +
        Math.max(0, input.restockingPerUnit) +
        (input.processingFeeLostOnReturn ? payFixedUnit : 0) +
        (1 - Math.max(0, Math.min(100, input.resalablePct)) / 100) * Math.max(0, input.cogsPerUnit)) +
    adFixedUnit;

  const denom = kRev * (1 - m) - kVar;
  if (denom <= 1e-9) return null;
  const rawPrice = (cCost - shipChgUnit * (1 - m)) / denom;
  if (!Number.isFinite(rawPrice) || rawPrice < 0) return null;
  return round2(rawPrice);
}

/**
 * Pure, unit-testable e-commerce unit-economics & monthly P&L calculation.
 */
export function calculateProfitLoss(input: ProfitLossInput): ProfitLossResult {
  const errors = validateInput(input);
  if (errors.length > 0) {
    return {
      isValid: false,
      errors,
      effectiveUnitPrice: 0,
      netProductRevenue: 0,
      shippingChargedPerUnit: 0,
      netRevenuePerUnit: 0,
      cogsPerUnit: 0,
      inboundPerUnit: 0,
      packagingPerUnit: 0,
      shippingPaidPerUnit: 0,
      referralFeePerUnit: 0,
      fulfillmentFeePerUnit: 0,
      storagePerUnit: 0,
      paymentPctFeePerUnit: 0,
      paymentFixedFeePerUnit: 0,
      channelFeesPerUnit: 0,
      returnsCostPerUnit: 0,
      contributionMarginPreAd: 0,
      adCostPerUnit: 0,
      profitPerUnit: 0,
      totalUnitCost: 0,
      marginPct: 0,
      markupPct: 0,
      roiPct: 0,
      isLoss: false,
      breakEvenRoas: null,
      maxCpaPerUnit: 0,
      targetRoas: null,
      breakEvenUnits: null,
      monthlyRevenue: 0,
      monthlyCogs: 0,
      monthlyInboundAndPack: 0,
      monthlyShippingPaid: 0,
      monthlyFees: 0,
      monthlyReturns: 0,
      monthlyAds: 0,
      monthlyOverhead: 0,
      monthlyOperatingProfit: 0,
      monthlyIncomeTax: 0,
      monthlyNetProfit: 0,
      paybackMonths: null,
      requiredPriceForTargetMargin: null,
      waterfall: [],
      sensitivity: [],
      monthlySeries: [],
    };
  }

  const unitsPerOrder = Math.max(1, input.unitsPerOrder);
  const effectiveUnitPrice = Math.max(0, input.sellingPrice) * (1 - Math.max(0, input.discountPct) / 100);
  const netProductRevenue = input.taxInclusive
    ? effectiveUnitPrice / (1 + Math.max(0, input.taxRatePct) / 100)
    : effectiveUnitPrice;
  const shippingChargedPerUnit = Math.max(0, input.shippingChargedPerOrder) / unitsPerOrder;
  const netRevenuePerUnit = netProductRevenue + shippingChargedPerUnit;

  const cogsPerUnit = Math.max(0, input.cogsPerUnit);
  const inboundPerUnit = Math.max(0, input.inboundShippingPerUnit);
  const packagingPerUnit = Math.max(0, input.packagingPerUnit);
  const shippingPaidPerUnit = Math.max(0, input.shippingPaidPerOrder) / unitsPerOrder;

  const referralFeePerUnit = effectiveUnitPrice * (Math.max(0, input.referralFeePct) / 100);
  const fulfillmentFeePerUnit = Math.max(0, input.fulfillmentFeePerUnit);
  const storagePerUnit = Math.max(0, input.storagePerUnit);
  const paymentPctFeePerUnit = effectiveUnitPrice * (Math.max(0, input.paymentFeePct) / 100);
  const paymentFixedFeePerUnit = Math.max(0, input.paymentFixedPerOrder) / unitsPerOrder;
  const channelFeesPerUnit =
    referralFeePerUnit + fulfillmentFeePerUnit + storagePerUnit + paymentPctFeePerUnit + paymentFixedFeePerUnit;

  const returnRate = Math.max(0, input.returnRatePct) / 100;
  const refundPerReturned = input.fullRefund ? effectiveUnitPrice : 0;
  const lostProcessingPerReturned = input.processingFeeLostOnReturn
    ? paymentPctFeePerUnit + paymentFixedFeePerUnit
    : 0;
  const unrecoverableCogsPerReturned = (1 - Math.max(0, Math.min(100, input.resalablePct)) / 100) * cogsPerUnit;
  const returnsCostPerUnit =
    returnRate *
    (refundPerReturned +
      Math.max(0, input.returnShippingPerUnit) +
      Math.max(0, input.restockingPerUnit) +
      lostProcessingPerReturned +
      unrecoverableCogsPerReturned);

  const contributionMarginPreAd =
    netRevenuePerUnit -
    cogsPerUnit -
    inboundPerUnit -
    packagingPerUnit -
    shippingPaidPerUnit -
    channelFeesPerUnit -
    returnsCostPerUnit;

  const adCostPerUnit =
    input.adMode === "cpa"
      ? Math.max(0, input.cpaPerOrder) / unitsPerOrder
      : input.adMode === "adSpend"
        ? input.monthlyUnits > 0
          ? Math.max(0, input.monthlyAdSpend) / input.monthlyUnits
          : 0
        : netProductRevenue * (Math.max(0, input.acosTargetPct) / 100);

  const profitPerUnit = contributionMarginPreAd - adCostPerUnit;
  const totalUnitCost =
    cogsPerUnit +
    inboundPerUnit +
    packagingPerUnit +
    shippingPaidPerUnit +
    channelFeesPerUnit +
    returnsCostPerUnit +
    adCostPerUnit;

  const marginPct = netRevenuePerUnit > 0 ? (profitPerUnit / netRevenuePerUnit) * 100 : 0;
  const markupPct = totalUnitCost > 0 ? (profitPerUnit / totalUnitCost) * 100 : 0;
  const productCapital = cogsPerUnit + inboundPerUnit + packagingPerUnit;
  const roiPct = productCapital > 0 ? (profitPerUnit / productCapital) * 100 : 0;
  const isLoss = profitPerUnit < -0.0001;

  const breakEvenRoas = contributionMarginPreAd > 0.0001 ? effectiveUnitPrice / contributionMarginPreAd : null;
  const maxCpaPerUnit = contributionMarginPreAd;
  const cmAfterDesiredMargin = contributionMarginPreAd - (input.targetMarginPct / 100) * netRevenuePerUnit;
  const targetRoas = cmAfterDesiredMargin > 0.0001 ? effectiveUnitPrice / cmAfterDesiredMargin : null;

  const overhead = Math.max(0, input.fixedMonthlyOverhead);
  const breakEvenUnits = profitPerUnit > 0.0001 ? Math.ceil(overhead / profitPerUnit) : null;

  const vol = Math.max(0, Math.round(input.monthlyUnits));
  const monthlyRevenue = netRevenuePerUnit * vol;
  const monthlyCogs = cogsPerUnit * vol;
  const monthlyInboundAndPack = (inboundPerUnit + packagingPerUnit) * vol;
  const monthlyShippingPaid = shippingPaidPerUnit * vol;
  const monthlyFees = channelFeesPerUnit * vol;
  const monthlyReturns = returnsCostPerUnit * vol;
  const monthlyAds = adCostPerUnit * vol;
  const monthlyOperatingProfit = profitPerUnit * vol - overhead;
  const monthlyIncomeTax =
    monthlyOperatingProfit > 0 ? monthlyOperatingProfit * (Math.max(0, input.incomeTaxRatePct) / 100) : 0;
  const monthlyNetProfit = monthlyOperatingProfit - monthlyIncomeTax;
  const launchCost = Math.max(0, input.launchCost);
  const paybackMonths = launchCost > 0 && monthlyNetProfit > 0.01 ? launchCost / monthlyNetProfit : null;

  const requiredPriceForTargetMargin = solvePriceForTargetMargin(input, input.targetMarginPct);

  const waterfall: WaterfallStep[] = [
    { key: "revenue", amount: round2(netRevenuePerUnit) },
    { key: "cogs", amount: round2(-cogsPerUnit) },
    { key: "inboundPack", amount: round2(-(inboundPerUnit + packagingPerUnit)) },
    { key: "shipping", amount: round2(-shippingPaidPerUnit) },
    { key: "fees", amount: round2(-channelFeesPerUnit) },
    { key: "returns", amount: round2(-returnsCostPerUnit) },
    { key: "ads", amount: round2(-adCostPerUnit) },
    { key: "profit", amount: round2(profitPerUnit) },
  ];

  // Sensitivity grid: price ±20% vs return rate 0..30%
  const sensitivity: SensitivityCell[][] = SENSITIVITY_RETURN_RATES.map((retRate) =>
    SENSITIVITY_PRICE_DELTAS.map((delta) => {
      const testPrice = Math.max(0, input.sellingPrice * (1 + delta / 100));
      const effP = testPrice * (1 - Math.max(0, input.discountPct) / 100);
      const netP = input.taxInclusive ? effP / (1 + Math.max(0, input.taxRatePct) / 100) : effP;
      const netR = netP + shippingChargedPerUnit;
      const refF = effP * (Math.max(0, input.referralFeePct) / 100);
      const payF = effP * (Math.max(0, input.paymentFeePct) / 100);
      const fees = refF + fulfillmentFeePerUnit + storagePerUnit + payF + paymentFixedFeePerUnit;
      const rr = retRate / 100;
      const retCost =
        rr *
        ((input.fullRefund ? effP : 0) +
          Math.max(0, input.returnShippingPerUnit) +
          Math.max(0, input.restockingPerUnit) +
          (input.processingFeeLostOnReturn ? payF + paymentFixedFeePerUnit : 0) +
          unrecoverableCogsPerReturned);
      const adC =
        input.adMode === "acos" ? netP * (Math.max(0, input.acosTargetPct) / 100) : adCostPerUnit;
      const prof = netR - cogsPerUnit - inboundPerUnit - packagingPerUnit - shippingPaidPerUnit - fees - retCost - adC;
      return {
        priceDeltaPct: delta,
        price: round2(testPrice),
        returnRatePct: retRate,
        profitPerUnit: round2(prof),
        marginPct: netR > 0 ? round2((prof / netR) * 100) : 0,
      };
    })
  );

  // Monthly profit vs units series (0 to max(2*vol, 2*be, 100))
  const maxUnitsChart = Math.max(100, vol * 2, breakEvenUnits ? breakEvenUnits * 1.6 : 0);
  const steps = 10;
  const monthlySeries = Array.from({ length: steps + 1 }, (_, i) => {
    const u = Math.round((maxUnitsChart / steps) * i);
    return {
      units: u,
      profit: round2(profitPerUnit * u - overhead),
    };
  });

  return {
    isValid: true,
    errors: [],
    effectiveUnitPrice: round2(effectiveUnitPrice),
    netProductRevenue: round2(netProductRevenue),
    shippingChargedPerUnit: round2(shippingChargedPerUnit),
    netRevenuePerUnit: round2(netRevenuePerUnit),
    cogsPerUnit: round2(cogsPerUnit),
    inboundPerUnit: round2(inboundPerUnit),
    packagingPerUnit: round2(packagingPerUnit),
    shippingPaidPerUnit: round2(shippingPaidPerUnit),
    referralFeePerUnit: round2(referralFeePerUnit),
    fulfillmentFeePerUnit: round2(fulfillmentFeePerUnit),
    storagePerUnit: round2(storagePerUnit),
    paymentPctFeePerUnit: round2(paymentPctFeePerUnit),
    paymentFixedFeePerUnit: round2(paymentFixedFeePerUnit),
    channelFeesPerUnit: round2(channelFeesPerUnit),
    returnsCostPerUnit: round2(returnsCostPerUnit),
    contributionMarginPreAd: round2(contributionMarginPreAd),
    adCostPerUnit: round2(adCostPerUnit),
    profitPerUnit: round2(profitPerUnit),
    totalUnitCost: round2(totalUnitCost),
    marginPct: round2(marginPct),
    markupPct: round2(markupPct),
    roiPct: round2(roiPct),
    isLoss,
    breakEvenRoas: breakEvenRoas !== null ? round2(breakEvenRoas) : null,
    maxCpaPerUnit: round2(maxCpaPerUnit),
    targetRoas: targetRoas !== null ? round2(targetRoas) : null,
    breakEvenUnits,
    monthlyRevenue: round2(monthlyRevenue),
    monthlyCogs: round2(monthlyCogs),
    monthlyInboundAndPack: round2(monthlyInboundAndPack),
    monthlyShippingPaid: round2(monthlyShippingPaid),
    monthlyFees: round2(monthlyFees),
    monthlyReturns: round2(monthlyReturns),
    monthlyAds: round2(monthlyAds),
    monthlyOverhead: round2(overhead),
    monthlyOperatingProfit: round2(monthlyOperatingProfit),
    monthlyIncomeTax: round2(monthlyIncomeTax),
    monthlyNetProfit: round2(monthlyNetProfit),
    paybackMonths: paybackMonths !== null ? round2(paybackMonths) : null,
    requiredPriceForTargetMargin,
    waterfall,
    sensitivity,
    monthlySeries,
  };
}

export function createDefaultProfitScenarioA(): ProfitLossInput {
  return {
    currency: "USD",
    channelPreset: "marketplace",
    sellingPrice: 40,
    taxInclusive: false,
    taxRatePct: 0,
    discountPct: 0,
    cogsPerUnit: 12,
    inboundShippingPerUnit: 0,
    packagingPerUnit: 0,
    referralFeePct: 15,
    fulfillmentFeePerUnit: 0,
    storagePerUnit: 0,
    paymentFeePct: 2.9,
    paymentFixedPerOrder: 0.3,
    shippingChargedPerOrder: 0,
    shippingPaidPerOrder: 5,
    unitsPerOrder: 1,
    returnRatePct: 10,
    fullRefund: true,
    processingFeeLostOnReturn: false,
    resalablePct: 50,
    returnShippingPerUnit: 0,
    restockingPerUnit: 0,
    adMode: "cpa",
    cpaPerOrder: 8,
    monthlyAdSpend: 2400,
    acosTargetPct: 20,
    monthlyUnits: 300,
    fixedMonthlyOverhead: 1200,
    launchCost: 5000,
    incomeTaxRatePct: 20,
    targetMarginPct: 20,
  };
}

export function createDefaultProfitScenarioB(): ProfitLossInput {
  return {
    ...createDefaultProfitScenarioA(),
    channelPreset: "ownWebsite",
    referralFeePct: 0,
    cpaPerOrder: 10,
  };
}
