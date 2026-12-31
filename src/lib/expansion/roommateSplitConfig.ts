export type AreaUnit = "sqft" | "sqm";

export type SplitMethodId =
  | "equal"
  | "bySize"
  | "weighted"
  | "privateShared"
  | "hybrid"
  | "income";

export type UtilityTypeId =
  | "electricity"
  | "water"
  | "gas"
  | "internet"
  | "heating"
  | "streaming"
  | "cleaning"
  | "other";

export type UtilityRuleId =
  | "equal"
  | "bySize"
  | "byDays"
  | "customPct"
  | "exclude";

export type BathPremiumMode = "percent" | "virtualArea";

export interface AmenityPremiums {
  bathMode: BathPremiumMode;
  bathPercent: number; // e.g., 10%
  bathVirtualSqft: number; // e.g., 50 ft² (~4.65 m²)
  balconyPercent: number; // e.g., 5%
  closetPercent: number; // e.g., 4%
  viewPercent: number; // e.g., 4%
  parkingFlat: number; // fixed flat amount in selected currency
}

export const DEFAULT_AMENITY_PREMIUMS: AmenityPremiums = {
  bathMode: "percent",
  bathPercent: 10,
  bathVirtualSqft: 50,
  balconyPercent: 5,
  closetPercent: 4,
  viewPercent: 4,
  parkingFlat: 75,
};

export const SPLIT_METHOD_IDS: readonly SplitMethodId[] = [
  "equal",
  "bySize",
  "weighted",
  "privateShared",
  "hybrid",
  "income",
];

export const UTILITY_TYPE_IDS: readonly UtilityTypeId[] = [
  "electricity",
  "water",
  "gas",
  "internet",
  "heating",
  "streaming",
  "cleaning",
  "other",
];

export const UTILITY_RULE_IDS: readonly UtilityRuleId[] = [
  "equal",
  "bySize",
  "byDays",
  "customPct",
  "exclude",
];

export const ROOMMATE_LIMITS = {
  minRoommates: 2,
  maxRoommates: 10,
  minRent: 1,
  maxRent: 1000000,
  minArea: 1,
  maxArea: 10000,
  minDays: 0,
  maxDays: 31,
  defaultDays: 30,
  maxUtilityAmount: 100000,
  maxPremiumPct: 100,
  maxPremiumFlat: 10000,
  defaultHybridWeightPct: 50,
} as const;

export const CURRENCY_CODES: readonly string[] = [
  "USD",
  "EUR",
  "GBP",
  "CAD",
  "AUD",
  "SAR",
  "AED",
  "JPY",
  "CNY",
  "INR",
  "BRL",
  "TRY",
  "RUB",
  "KRW",
  "IDR",
  "BDT",
  "PKR",
  "CHF",
  "MXN",
];

/** Format a currency amount safely with Intl.NumberFormat (never hardcodes "$"). */
export function formatMoney(
  amount: number,
  currencyCode: string,
  locale: string,
  decimals = 2
): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: currencyCode,
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(safeAmount);
  } catch {
    return `${currencyCode} ${safeAmount.toFixed(decimals)}`;
  }
}

/** Round to 2 decimals safely avoiding -0. */
export function round2(n: number): number {
  const r = Math.round((n + Number.EPSILON) * 100) / 100;
  return Object.is(r, -0) ? 0 : r;
}

/**
 * Largest-remainder (Hamilton) allocation in integer cents.
 * Guarantees that returned shares ALWAYS sum EXACTLY to round2(total).
 */
export function allocateLargestRemainder(total: number, weights: readonly number[]): number[] {
  const n = weights.length;
  if (n === 0) return [];
  const totalCents = Math.round(total * 100);
  const safeWeights = weights.map((w) => (Number.isFinite(w) && w > 0 ? w : 0));
  const weightSum = safeWeights.reduce((a, b) => a + b, 0);

  const normalized = weightSum > 0 ? safeWeights : safeWeights.map(() => 1);
  const denom = weightSum > 0 ? weightSum : n;

  const exactCents = normalized.map((w) => (totalCents * w) / denom);
  const floors = exactCents.map((e) => Math.floor(e));
  let remainder = totalCents - floors.reduce((a, b) => a + b, 0);

  const order = exactCents
    .map((e, idx) => ({ idx, frac: e - floors[idx], weight: normalized[idx] }))
    .sort((a, b) => (b.frac !== a.frac ? b.frac - a.frac : b.weight - a.weight || a.idx - b.idx));

  let cursor = 0;
  while (remainder > 0 && order.length > 0) {
    floors[order[cursor % order.length].idx] += 1;
    remainder -= 1;
    cursor += 1;
  }
  while (remainder < 0 && order.length > 0) {
    const revIdx = order[(order.length - 1 - (cursor % order.length))].idx;
    if (floors[revIdx] > 0 || totalCents < 0) {
      floors[revIdx] -= 1;
      remainder += 1;
    }
    cursor += 1;
    if (cursor > order.length * 4) break;
  }

  return floors.map((c) => round2(c / 100));
}

export const SQFT_PER_SQM = 10.7639104167;
