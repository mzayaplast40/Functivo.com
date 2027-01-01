import { INSIGHT_THRESHOLDS } from "./constants";
import type {
  BreakEvenMetrics,
  CohortLtvResult,
  EcommerceInput,
  EcommerceInsight,
  FatigueAnalysis,
  OrderEconomics,
} from "./types";

export function generateEcommerceInsights(params: {
  input: EcommerceInput;
  econ: OrderEconomics;
  be: BreakEvenMetrics;
  fatigue: FatigueAnalysis;
  cohort: CohortLtvResult;
}): EcommerceInsight[] {
  const { input, econ, be, fatigue, cohort } = params;
  const out: EcommerceInsight[] = [];

  if (econ.cm2 <= 0) {
    out.push({
      id: "negativeCm2",
      severity: "critical",
      params: {
        cm2: Number(econ.cm2.toFixed(2)),
      },
    });
  } else if (econ.effectivePaidCpa > 0 && econ.cm3Paid <= 0) {
    out.push({
      id: "negativeCm3",
      severity: "critical",
      params: {
        cm2: Number(econ.cm2.toFixed(2)),
        cpa: Number(econ.effectivePaidCpa.toFixed(2)),
        cm3: Number(econ.cm3Paid.toFixed(2)),
      },
    });
  }

  if (
    econ.preReturn.cm2 > 0 &&
    econ.returnDragPerOrder / econ.preReturn.cm2 >=
      INSIGHT_THRESHOLDS.highReturnDragShareOfPreCm2
  ) {
    out.push({
      id: "highReturnDrag",
      severity: "warn",
      params: {
        drag: Number(econ.returnDragPerOrder.toFixed(2)),
        pct: Math.round((econ.returnDragPerOrder / econ.preReturn.cm2) * 100),
      },
    });
  }

  if (
    input.shippingCharged === 0 &&
    input.listPrice > 0 &&
    input.shippingActual / input.listPrice >=
      INSIGHT_THRESHOLDS.freeShippingPctOfPrice &&
    econ.cm2MarginPct <= INSIGHT_THRESHOLDS.freeShippingMaxMarginPct
  ) {
    out.push({
      id: "freeShippingTrap",
      severity: "warn",
      params: {
        shipPct: Math.round((input.shippingActual / input.listPrice) * 100),
        cm2Pct: Number((econ.cm2MarginPct * 100).toFixed(1)),
      },
    });
  }

  if (
    input.codShare >= INSIGHT_THRESHOLDS.highCodShare &&
    input.returnRate >= INSIGHT_THRESHOLDS.highCodReturnRate
  ) {
    out.push({
      id: "highCodRto",
      severity: "critical",
      params: {
        codPct: Math.round(input.codShare * 100),
        retPct: Math.round(input.returnRate * 100),
      },
    });
  }

  if (
    input.organicShare >= INSIGHT_THRESHOLDS.merMaskingShare &&
    be.mer.status === "OK" &&
    be.breakEvenGrossRoas.status === "OK" &&
    be.mer.value >= be.breakEvenGrossRoas.value &&
    econ.cm3Paid < 0
  ) {
    out.push({
      id: "merMaskingPaid",
      severity: "warn",
      params: {
        mer: Number(be.mer.value.toFixed(2)),
        paidRoas:
          be.currentGrossRoas.status === "OK"
            ? Number(be.currentGrossRoas.value.toFixed(2))
            : 0,
        beRoas: Number(be.breakEvenGrossRoas.value.toFixed(2)),
      },
    });
  }

  if (
    fatigue.theta > 0 &&
    fatigue.optimalSpend > 0 &&
    input.monthlyAdSpend >
      fatigue.optimalSpend * INSIGHT_THRESHOLDS.optimalSpendBufferRatio
  ) {
    out.push({
      id: "aboveOptimalSpend",
      severity: "warn",
      params: {
        spend: Math.round(input.monthlyAdSpend),
        optSpend: Math.round(fatigue.optimalSpend),
        marginalCpa: Number(fatigue.currentMarginalCpa.toFixed(2)),
      },
    });
  }

  if (cohort.maxWorkingCapitalTrough < 0) {
    out.push({
      id: "workingCapitalCrunch",
      severity: cohort.month12CumulativeCash < 0 ? "critical" : "warn",
      params: {
        trough: Math.round(Math.abs(cohort.maxWorkingCapitalTrough)),
        month: cohort.troughMonth,
      },
    });
  }

  if (
    cohort.ltvToPaidCac.status === "OK" &&
    cohort.ltvToPaidCac.value >= INSIGHT_THRESHOLDS.ltvCacHealthyMin &&
    cohort.customerPaybackDays.status === "OK" &&
    cohort.customerPaybackDays.value <=
      INSIGHT_THRESHOLDS.ltvCacHealthyMaxPaybackDays
  ) {
    out.push({
      id: "ltvCacHealthy",
      severity: "positive",
      params: {
        ratio: Number(cohort.ltvToPaidCac.value.toFixed(2)),
        days: Math.round(cohort.customerPaybackDays.value),
      },
    });
  } else if (
    cohort.ltvToPaidCac.status === "OK" &&
    cohort.ltvToPaidCac.value < INSIGHT_THRESHOLDS.ltvCacWeakMax
  ) {
    out.push({
      id: "ltvCacWeak",
      severity: "critical",
      params: {
        ratio: Number(cohort.ltvToPaidCac.value.toFixed(2)),
      },
    });
  }

  if (input.taxInclusive && input.vatRate >= 0.05 && econ.grossTotal > 0) {
    out.push({
      id: "vatMarginIllusion",
      severity: "info",
      params: {
        vatPct: Number((input.vatRate * 100).toFixed(1)),
        vatAmt: Number(econ.vatCollected.toFixed(2)),
      },
    });
  }

  if (
    input.returnRate >= 0.08 &&
    input.gatewayFeeRefundShare < INSIGHT_THRESHOLDS.gatewayNonRefundAlert
  ) {
    out.push({
      id: "gatewayNonRefund",
      severity: "info",
      params: {
        keptPct: Math.round((1 - input.gatewayFeeRefundShare) * 100),
        retPct: Math.round(input.returnRate * 100),
      },
    });
  }

  if (econ.effectivePaidCpa === 0) {
    out.push({
      id: "zeroCpaWarning",
      severity: "info",
      params: {},
    });
  }

  if (
    input.cpaMode === "funnel" &&
    be.breakEvenConversionRate.status === "OK" &&
    input.conversionRate < be.breakEvenConversionRate.value
  ) {
    out.push({
      id: "funnelBelowBeCvr",
      severity: "critical",
      params: {
        cvr: Number((input.conversionRate * 100).toFixed(2)),
        beCvr: Number((be.breakEvenConversionRate.value * 100).toFixed(2)),
      },
    });
  }

  return out;
}
