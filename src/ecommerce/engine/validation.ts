import { DEFAULT_ECOMMERCE_INPUT } from "./constants";
import type { EcommerceInput, ValidationIssue } from "./types";

function clamp(val: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(val)) return fallback;
  return Math.min(max, Math.max(min, val));
}

export function sanitizeEcommerceInput(raw: Partial<EcommerceInput>): EcommerceInput {
  const d = DEFAULT_ECOMMERCE_INPUT;
  const currency = typeof raw.currency === "string" && raw.currency.trim().length === 3
    ? raw.currency.trim().toUpperCase()
    : d.currency;

  return {
    currency,
    listPrice: clamp(raw.listPrice ?? d.listPrice, 0.01, 1e7, d.listPrice),
    discountRate: clamp(raw.discountRate ?? d.discountRate, 0, 0.95, d.discountRate),
    taxInclusive: typeof raw.taxInclusive === "boolean" ? raw.taxInclusive : d.taxInclusive,
    vatRate: clamp(raw.vatRate ?? d.vatRate, 0, 0.5, d.vatRate),
    shippingCharged: clamp(raw.shippingCharged ?? d.shippingCharged, 0, 1e5, d.shippingCharged),
    shippingRefundedOnReturn:
      typeof raw.shippingRefundedOnReturn === "boolean"
        ? raw.shippingRefundedOnReturn
        : d.shippingRefundedOnReturn,

    landedCogs: clamp(raw.landedCogs ?? d.landedCogs, 0, 1e7, d.landedCogs),
    fulfillmentPerOrder: clamp(raw.fulfillmentPerOrder ?? d.fulfillmentPerOrder, 0, 1e5, d.fulfillmentPerOrder),
    shippingActual: clamp(raw.shippingActual ?? d.shippingActual, 0, 1e5, d.shippingActual),
    gatewayPct: clamp(raw.gatewayPct ?? d.gatewayPct, 0, 0.3, d.gatewayPct),
    gatewayFixed: clamp(raw.gatewayFixed ?? d.gatewayFixed, 0, 1e4, d.gatewayFixed),
    gatewayFeeRefundShare: clamp(
      raw.gatewayFeeRefundShare ?? d.gatewayFeeRefundShare,
      0,
      1,
      d.gatewayFeeRefundShare
    ),
    commissionPct: clamp(raw.commissionPct ?? d.commissionPct, 0, 0.6, d.commissionPct),
    commissionBase: raw.commissionBase === "gross" ? "gross" : "net",
    commissionRefundedOnReturn:
      typeof raw.commissionRefundedOnReturn === "boolean"
        ? raw.commissionRefundedOnReturn
        : d.commissionRefundedOnReturn,
    codShare: clamp(raw.codShare ?? d.codShare, 0, 1, d.codShare),
    codFeePct: clamp(raw.codFeePct ?? d.codFeePct, 0, 0.25, d.codFeePct),

    returnRate: clamp(raw.returnRate ?? d.returnRate, 0, 1, d.returnRate),
    salvageRecovery: clamp(raw.salvageRecovery ?? d.salvageRecovery, 0, 1, d.salvageRecovery),
    reverseLogisticsPerReturn: clamp(
      raw.reverseLogisticsPerReturn ?? d.reverseLogisticsPerReturn,
      0,
      1e5,
      d.reverseLogisticsPerReturn
    ),

    cpaMode: raw.cpaMode === "funnel" ? "funnel" : "direct",
    directCpa: clamp(raw.directCpa ?? d.directCpa, 0, 1e6, d.directCpa),
    cpc: clamp(raw.cpc ?? d.cpc, 0, 1e4, d.cpc),
    conversionRate: clamp(raw.conversionRate ?? d.conversionRate, 0, 1, d.conversionRate),
    monthlyAdSpend: clamp(raw.monthlyAdSpend ?? d.monthlyAdSpend, 0, 1e9, d.monthlyAdSpend),
    organicShare: clamp(raw.organicShare ?? d.organicShare, 0, 0.95, d.organicShare),
    adFatigueTheta: clamp(raw.adFatigueTheta ?? d.adFatigueTheta, 0, 0.85, d.adFatigueTheta),
    cpaDriftMonthly: clamp(raw.cpaDriftMonthly ?? d.cpaDriftMonthly, -0.1, 0.5, d.cpaDriftMonthly),

    fixedMonthlyOverhead: clamp(
      raw.fixedMonthlyOverhead ?? d.fixedMonthlyOverhead,
      0,
      1e8,
      d.fixedMonthlyOverhead
    ),
    repeatRate: clamp(raw.repeatRate ?? d.repeatRate, 0, 1, d.repeatRate),
    avgRepeatOrders: clamp(raw.avgRepeatOrders ?? d.avgRepeatOrders, 0, 20, d.avgRepeatOrders),
    repeatDecayLambda: clamp(
      raw.repeatDecayLambda ?? d.repeatDecayLambda,
      0.1,
      0.98,
      d.repeatDecayLambda
    ),
    repeatMarginMode: raw.repeatMarginMode === "custom" ? "custom" : "auto",
    repeatOrderMarginPct: clamp(
      raw.repeatOrderMarginPct ?? d.repeatOrderMarginPct,
      -1,
      1,
      d.repeatOrderMarginPct
    ),
    discountRateAnnual: clamp(
      raw.discountRateAnnual ?? d.discountRateAnnual,
      0,
      1,
      d.discountRateAnnual
    ),
    restockLeadMonths: Math.round(
      clamp(raw.restockLeadMonths ?? d.restockLeadMonths, 0, 6, d.restockLeadMonths)
    ),
    payoutLagMonths: Math.round(
      clamp(raw.payoutLagMonths ?? d.payoutLagMonths, 0, 2, d.payoutLagMonths)
    ),

    targetCm3Pct: clamp(raw.targetCm3Pct ?? d.targetCm3Pct, -0.5, 0.9, d.targetCm3Pct),
    targetMonthlyProfit: clamp(
      raw.targetMonthlyProfit ?? d.targetMonthlyProfit,
      0,
      1e9,
      d.targetMonthlyProfit
    ),
    targetPaybackDays: clamp(raw.targetPaybackDays ?? d.targetPaybackDays, 1, 365, d.targetPaybackDays),
  };
}

export function validateEcommerceInput(input: EcommerceInput): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  if (input.listPrice <= 0) {
    issues.push({ field: "listPrice", code: "PRICE_NON_POSITIVE", severity: "error" });
  }
  if (input.cpaMode === "funnel" && input.conversionRate <= 0) {
    issues.push({ field: "conversionRate", code: "ZERO_CONVERSION_RATE", severity: "error" });
  }
  if (input.returnRate >= 1) {
    issues.push({ field: "returnRate", code: "FULL_RETURN_RATE", severity: "warn" });
  }
  if (input.adFatigueTheta >= 0.75) {
    issues.push({ field: "adFatigueTheta", code: "EXTREME_FATIGUE", severity: "warn" });
  }
  if (input.monthlyAdSpend === 0) {
    issues.push({ field: "monthlyAdSpend", code: "ZERO_AD_SPEND", severity: "warn" });
  }
  return issues;
}
