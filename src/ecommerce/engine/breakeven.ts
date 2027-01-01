import type {
  BreakEvenMetrics,
  EcommerceInput,
  OrderEconomics,
  ReachableNumber,
} from "./types";

function ok(value: number): ReachableNumber {
  return { status: "OK", value };
}

export function resolveRepeatOrderMargin(
  input: EcommerceInput,
  econ: OrderEconomics
): number {
  if (input.repeatMarginMode === "custom") {
    return input.repeatOrderMarginPct * econ.netRevenue;
  }
  return econ.cm2;
}

export function computeBreakEvenMetrics(
  input: EcommerceInput,
  econ: OrderEconomics
): BreakEvenMetrics {
  const cm2 = econ.cm2;
  const cm3Blended = econ.cm3Blended;
  const paidCpa = econ.effectivePaidCpa;
  const hasValidCpa =
    paidCpa > 0 && (input.cpaMode !== "funnel" || input.conversionRate > 0);

  const breakEvenGrossRoas: ReachableNumber =
    cm2 > 1e-9
      ? ok(econ.grossTotal / cm2)
      : { status: "UNREACHABLE", reason: "NON_POSITIVE_CM2" };

  const breakEvenNetRoas: ReachableNumber =
    cm2 > 1e-9
      ? ok(econ.netRevenue / cm2)
      : { status: "UNREACHABLE", reason: "NON_POSITIVE_CM2" };

  const currentGrossRoas: ReachableNumber =
    input.cpaMode === "funnel" && input.conversionRate <= 0
      ? { status: "UNREACHABLE", reason: "INVALID_FUNNEL" }
      : hasValidCpa
        ? ok(econ.grossTotal / paidCpa)
        : { status: "UNREACHABLE", reason: "ZERO_AD_SPEND" };

  const currentNetRoas: ReachableNumber =
    input.cpaMode === "funnel" && input.conversionRate <= 0
      ? { status: "UNREACHABLE", reason: "INVALID_FUNNEL" }
      : hasValidCpa
        ? ok(econ.netRevenue / paidCpa)
        : { status: "UNREACHABLE", reason: "ZERO_AD_SPEND" };

  const currentPoas: ReachableNumber = hasValidCpa
    ? ok(cm2 / paidCpa)
    : { status: "UNREACHABLE", reason: "ZERO_AD_SPEND" };

  const roasHeadroomRatio: ReachableNumber =
    currentGrossRoas.status === "OK" && breakEvenGrossRoas.status === "OK"
      ? ok(currentGrossRoas.value / breakEvenGrossRoas.value)
      : breakEvenGrossRoas.status === "UNREACHABLE"
        ? breakEvenGrossRoas
        : currentGrossRoas;

  const breakEvenConversionRate: ReachableNumber =
    cm2 > 1e-9
      ? ok(input.cpc / cm2)
      : { status: "UNREACHABLE", reason: "NON_POSITIVE_CM2" };

  const maxCpc: ReachableNumber =
    cm2 > 1e-9
      ? ok(input.conversionRate * cm2)
      : { status: "UNREACHABLE", reason: "NON_POSITIVE_CM2" };

  const fixed = input.fixedMonthlyOverhead;
  const breakEvenTotalOrders: ReachableNumber =
    cm3Blended > 1e-9
      ? ok(fixed / cm3Blended)
      : { status: "UNREACHABLE", reason: "NON_POSITIVE_CM3" };

  const breakEvenPaidOrders: ReachableNumber =
    breakEvenTotalOrders.status === "OK"
      ? ok(breakEvenTotalOrders.value * (1 - input.organicShare))
      : breakEvenTotalOrders;

  const breakEvenNetRevenue: ReachableNumber =
    breakEvenTotalOrders.status === "OK"
      ? ok(breakEvenTotalOrders.value * econ.netRevenue)
      : breakEvenTotalOrders;

  const breakEvenGrossRevenue: ReachableNumber =
    breakEvenTotalOrders.status === "OK"
      ? ok(breakEvenTotalOrders.value * econ.grossTotal)
      : breakEvenTotalOrders;

  const monthlyPaidOrders =
    input.monthlyAdSpend > 0 && hasValidCpa ? input.monthlyAdSpend / paidCpa : 0;
  const denomShare = Math.max(1e-9, 1 - input.organicShare);
  const monthlyTotalFirstOrders = monthlyPaidOrders / denomShare;
  const monthlyOrganicOrders = monthlyTotalFirstOrders - monthlyPaidOrders;

  const monthlyGrossRevenue = monthlyTotalFirstOrders * econ.grossTotal;
  const monthlyNetRevenue = monthlyTotalFirstOrders * econ.netRevenue;

  const mer: ReachableNumber =
    input.monthlyAdSpend > 0
      ? ok(monthlyGrossRevenue / input.monthlyAdSpend)
      : { status: "UNREACHABLE", reason: "ZERO_AD_SPEND" };

  const organicRoasLift: ReachableNumber =
    mer.status === "OK" && currentGrossRoas.status === "OK"
      ? ok(mer.value - currentGrossRoas.value)
      : mer;

  const monthlyFirstOrderProfit =
    monthlyTotalFirstOrders * cm2 - input.monthlyAdSpend - fixed;

  const e = input.repeatRate * input.avgRepeatOrders;
  const mRep = resolveRepeatOrderMargin(input, econ);
  const steadyStateRepeatContribution = monthlyTotalFirstOrders * e * mRep;
  const monthlySteadyStateProfit =
    monthlyFirstOrderProfit + steadyStateRepeatContribution;

  return {
    breakEvenCpa: cm2,
    breakEvenGrossRoas,
    breakEvenNetRoas,
    currentGrossRoas,
    currentNetRoas,
    currentPoas,
    roasHeadroomRatio,
    breakEvenConversionRate,
    maxCpc,
    breakEvenPaidOrders,
    breakEvenTotalOrders,
    breakEvenNetRevenue,
    breakEvenGrossRevenue,
    monthlyPaidOrders,
    monthlyOrganicOrders,
    monthlyTotalFirstOrders,
    mer,
    breakEvenMer: breakEvenGrossRoas,
    organicRoasLift,
    monthlyGrossRevenue,
    monthlyNetRevenue,
    monthlyFirstOrderProfit,
    monthlySteadyStateProfit,
    steadyStateRepeatContribution,
  };
}
