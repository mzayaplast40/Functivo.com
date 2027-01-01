import { sanitizeEcommerceInput } from "./validation";
import type { EcommerceInput } from "./types";

const KEY_MAP: Array<[keyof EcommerceInput, string]> = [
  ["currency", "c"],
  ["listPrice", "p"],
  ["discountRate", "dr"],
  ["taxInclusive", "ti"],
  ["vatRate", "vr"],
  ["shippingCharged", "sc"],
  ["shippingRefundedOnReturn", "sr"],
  ["landedCogs", "cg"],
  ["fulfillmentPerOrder", "ff"],
  ["shippingActual", "sa"],
  ["gatewayPct", "gp"],
  ["gatewayFixed", "gf"],
  ["gatewayFeeRefundShare", "gr"],
  ["commissionPct", "cp"],
  ["commissionBase", "cb"],
  ["commissionRefundedOnReturn", "cr"],
  ["codShare", "cs"],
  ["codFeePct", "cf"],
  ["returnRate", "rr"],
  ["salvageRecovery", "sv"],
  ["reverseLogisticsPerReturn", "rl"],
  ["cpaMode", "cm"],
  ["directCpa", "cpa"],
  ["cpc", "cpc"],
  ["conversionRate", "cvr"],
  ["monthlyAdSpend", "sp"],
  ["organicShare", "os"],
  ["adFatigueTheta", "th"],
  ["cpaDriftMonthly", "cd"],
  ["fixedMonthlyOverhead", "fx"],
  ["repeatRate", "rp"],
  ["avgRepeatOrders", "ro"],
  ["repeatDecayLambda", "lm"],
  ["repeatMarginMode", "rm"],
  ["repeatOrderMarginPct", "rmp"],
  ["discountRateAnnual", "da"],
  ["restockLeadMonths", "ld"],
  ["payoutLagMonths", "pl"],
  ["targetCm3Pct", "tc3"],
  ["targetMonthlyProfit", "tp"],
  ["targetPaybackDays", "td"],
];

export function serializeEcommerceToQuery(input: EcommerceInput): string {
  const params = new URLSearchParams();
  for (const [field, short] of KEY_MAP) {
    const val = input[field];
    params.set(short, String(val));
  }
  return params.toString();
}

export function deserializeEcommerceFromQuery(
  search: string,
  fallback: EcommerceInput
): EcommerceInput {
  const clean = search.startsWith("?") ? search.slice(1) : search;
  const params = new URLSearchParams(clean);
  if (Array.from(params.keys()).length === 0) return fallback;

  const patch: Partial<EcommerceInput> = { ...fallback };
  for (const [field, short] of KEY_MAP) {
    const raw = params.get(short);
    if (raw === null) continue;
    const sample = fallback[field];
    if (typeof sample === "boolean") {
      (patch as Record<string, unknown>)[field] = raw === "true" || raw === "1";
    } else if (typeof sample === "number") {
      const n = Number(raw);
      if (Number.isFinite(n)) {
        (patch as Record<string, unknown>)[field] = n;
      }
    } else {
      (patch as Record<string, unknown>)[field] = raw;
    }
  }
  return sanitizeEcommerceInput(patch);
}
