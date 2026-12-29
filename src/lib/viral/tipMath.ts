export type TipSplitMode = "equal" | "shares" | "items";
export type TipChargeInputMode = "pct" | "amount";
export type TipBaseMode = "beforeTax" | "afterTax";
export type TipRoundingMode = "none" | "totalUp" | "eachUp" | "eachNearest";
export type TipErrorKey = "invalidBill" | "invalidPeople" | "invalidItems";

export interface TipSharePerson {
  id: string;
  name: string;
  weight: number;
}

export interface TipBillItem {
  id: string;
  name: string;
  price: number;
  personIds: string[];
}

export interface TipCalculationInputs {
  subtotal: number;
  taxMode: TipChargeInputMode;
  taxValue: number;
  serviceMode: TipChargeInputMode;
  serviceValue: number;
  tipPct: number;
  tipBase: TipBaseMode;
  splitMode: TipSplitMode;
  peopleCount: number;
  sharePeople: readonly TipSharePerson[];
  items: readonly TipBillItem[];
  rounding: TipRoundingMode;
}

export interface TipPersonBreakdown {
  id: string;
  name: string;
  subtotalCents: number;
  taxCents: number;
  serviceCents: number;
  tipCents: number;
  exactTotalCents: number;
  finalTotalCents: number;
  roundingDiffCents: number;
}

export interface TipSuccessResult {
  valid: true;
  subtotalCents: number;
  taxCents: number;
  serviceCents: number;
  tipBaseCents: number;
  exactTipCents: number;
  exactGrandTotalCents: number;
  finalGrandTotalCents: number;
  roundingAdjustmentCents: number;
  roundingKittyCents: number;
  nominalTipPct: number;
  effectiveTipPct: number;
  people: TipPersonBreakdown[];
}

export interface TipErrorResult {
  valid: false;
  error: TipErrorKey;
}

export type TipResult = TipSuccessResult | TipErrorResult;

export const QUICK_TIP_CHIPS = [10, 15, 18, 20, 25] as const;

export const TIP_ETIQUETTE_KEYS = [
  "us",
  "uk",
  "eu",
  "jp",
  "gulf",
  "ca",
  "eg",
  "tr",
] as const;

export type TipEtiquetteKey = (typeof TIP_ETIQUETTE_KEYS)[number];

export function toCents(amount: number): number {
  if (!Number.isFinite(amount) || amount < 0) return 0;
  return Math.round((amount + Number.EPSILON) * 100);
}

export function fromCents(cents: number): number {
  return cents / 100;
}

/**
 * Largest-remainder penny-exact allocation.
 * Guarantees returned integer cents always sum exactly to `totalCents`.
 */
export function allocateByWeights(totalCents: number, weights: readonly number[]): number[] {
  const n = weights.length;
  if (n === 0) return [];
  const safeTotal = Math.round(totalCents);
  const weightSum = weights.reduce((acc, w) => acc + Math.max(0, w), 0);

  if (weightSum <= 0) {
    const equalWeights = weights.map(() => 1);
    return allocateByWeights(safeTotal, equalWeights);
  }

  const exact = weights.map((w) => (safeTotal * Math.max(0, w)) / weightSum);
  const floored = exact.map((v) => Math.floor(v));
  let remainder = safeTotal - floored.reduce((acc, v) => acc + v, 0);

  const ranked = exact
    .map((v, idx) => ({ idx, frac: v - floored[idx] }))
    .sort((a, b) => (b.frac !== a.frac ? b.frac - a.frac : a.idx - b.idx));

  let i = 0;
  while (remainder > 0 && ranked.length > 0) {
    floored[ranked[i % ranked.length].idx] += 1;
    remainder -= 1;
    i += 1;
  }
  while (remainder < 0 && ranked.length > 0) {
    const idx = ranked[ranked.length - 1 - (i % ranked.length)].idx;
    if (floored[idx] > 0) {
      floored[idx] -= 1;
      remainder += 1;
    }
    i += 1;
  }

  return floored;
}

export function computeTipAndSplit(inputs: TipCalculationInputs): TipResult {
  const {
    subtotal,
    taxMode,
    taxValue,
    serviceMode,
    serviceValue,
    tipPct,
    tipBase,
    splitMode,
    peopleCount,
    sharePeople,
    items,
    rounding,
  } = inputs;

  if (!Number.isFinite(subtotal) || subtotal < 0) {
    return { valid: false, error: "invalidBill" };
  }
  if (!Number.isFinite(taxValue) || taxValue < 0 || !Number.isFinite(serviceValue) || serviceValue < 0 || !Number.isFinite(tipPct) || tipPct < 0) {
    return { valid: false, error: "invalidBill" };
  }

  let effectivePeople: { id: string; name: string; subtotalCents: number; weight: number }[] = [];
  let baseSubtotalCents = toCents(subtotal);

  if (splitMode === "equal") {
    const count = Math.floor(peopleCount);
    if (!Number.isFinite(count) || count < 1 || count > 200) {
      return { valid: false, error: "invalidPeople" };
    }
    const alloc = allocateByWeights(baseSubtotalCents, Array.from({ length: count }, () => 1));
    effectivePeople = alloc.map((sub, i) => ({
      id: `p-${i + 1}`,
      name: `#${i + 1}`,
      subtotalCents: sub,
      weight: 1,
    }));
  } else if (splitMode === "shares") {
    const validPeople = sharePeople.filter((p) => Number.isFinite(p.weight) && p.weight > 0);
    if (validPeople.length < 1) {
      return { valid: false, error: "invalidPeople" };
    }
    const weights = validPeople.map((p) => p.weight);
    const alloc = allocateByWeights(baseSubtotalCents, weights);
    effectivePeople = validPeople.map((p, i) => ({
      id: p.id,
      name: p.name.trim() || `#${i + 1}`,
      subtotalCents: alloc[i],
      weight: p.weight,
    }));
  } else {
    // Itemized split with shared dishes split among assigned people
    if (sharePeople.length < 1) return { valid: false, error: "invalidPeople" };
    const subMap = new Map<string, number>();
    for (const p of sharePeople) subMap.set(p.id, 0);

    let itemsTotalCents = 0;
    for (const item of items) {
      if (!Number.isFinite(item.price) || item.price < 0) continue;
      const itemCents = toCents(item.price);
      const assigned = item.personIds.filter((pid) => subMap.has(pid));
      if (assigned.length === 0) continue;
      itemsTotalCents += itemCents;
      const shares = allocateByWeights(itemCents, assigned.map(() => 1));
      assigned.forEach((pid, i) => {
        subMap.set(pid, (subMap.get(pid) ?? 0) + shares[i]);
      });
    }

    if (itemsTotalCents <= 0 && baseSubtotalCents <= 0) {
      return { valid: false, error: "invalidItems" };
    }

    baseSubtotalCents = itemsTotalCents > 0 ? itemsTotalCents : baseSubtotalCents;
    effectivePeople = sharePeople.map((p, i) => {
      const sub = subMap.get(p.id) ?? 0;
      return {
        id: p.id,
        name: p.name.trim() || `#${i + 1}`,
        subtotalCents: sub,
        weight: itemsTotalCents > 0 ? sub : 1,
      };
    });
  }

  const taxCents =
    taxMode === "pct" ? Math.round((baseSubtotalCents * taxValue) / 100) : toCents(taxValue);
  const serviceCents =
    serviceMode === "pct"
      ? Math.round((baseSubtotalCents * serviceValue) / 100)
      : toCents(serviceValue);

  const tipBaseCents = tipBase === "afterTax" ? baseSubtotalCents + taxCents : baseSubtotalCents;
  const exactTipCents = Math.round((tipBaseCents * tipPct) / 100);
  const exactGrandTotalCents = baseSubtotalCents + taxCents + serviceCents + exactTipCents;

  const weights = effectivePeople.map((p) => p.weight);
  const taxShares = allocateByWeights(taxCents, weights);
  const serviceShares = allocateByWeights(serviceCents, weights);
  let tipShares = allocateByWeights(exactTipCents, weights);

  let exactTotals = effectivePeople.map(
    (p, i) => p.subtotalCents + taxShares[i] + serviceShares[i] + tipShares[i]
  );

  // Allocate grand total directly for equal/weighted splits so shares never skew by 2 cents
  // from summing independently rounded subtotal/tax/service/tip components.
  if (splitMode !== "items") {
    const targetTotals = allocateByWeights(exactGrandTotalCents, weights);
    const derivedTipShares = targetTotals.map(
      (tot, i) => tot - (effectivePeople[i].subtotalCents + taxShares[i] + serviceShares[i])
    );
    if (derivedTipShares.every((v) => v >= 0)) {
      exactTotals = targetTotals;
      tipShares = derivedTipShares;
    }
  }

  let finalTotals = [...exactTotals];
  let roundingKittyCents = 0;

  if (rounding === "totalUp") {
    const roundedGrand = Math.ceil(exactGrandTotalCents / 100) * 100;
    const diff = roundedGrand - exactGrandTotalCents;
    const extraShares = allocateByWeights(diff, weights);
    finalTotals = exactTotals.map((t, i) => t + extraShares[i]);
    roundingKittyCents = Math.max(0, diff);
  } else if (rounding === "eachUp") {
    finalTotals = exactTotals.map((t) => Math.ceil(t / 100) * 100);
    const sumFinal = finalTotals.reduce((a, b) => a + b, 0);
    roundingKittyCents = Math.max(0, sumFinal - exactGrandTotalCents);
  } else if (rounding === "eachNearest") {
    finalTotals = exactTotals.map((t) => Math.round(t / 100) * 100);
    const sumFinal = finalTotals.reduce((a, b) => a + b, 0);
    roundingKittyCents = Math.max(0, sumFinal - exactGrandTotalCents);
  }

  const finalGrandTotalCents = finalTotals.reduce((a, b) => a + b, 0);
  const roundingAdjustmentCents = finalGrandTotalCents - exactGrandTotalCents;

  const effectiveTipCents = exactTipCents + roundingAdjustmentCents;
  const effectiveTipPct =
    tipBaseCents > 0 ? (effectiveTipCents / tipBaseCents) * 100 : 0;

  const people: TipPersonBreakdown[] = effectivePeople.map((p, i) => ({
    id: p.id,
    name: p.name,
    subtotalCents: p.subtotalCents,
    taxCents: taxShares[i],
    serviceCents: serviceShares[i],
    tipCents: tipShares[i],
    exactTotalCents: exactTotals[i],
    finalTotalCents: finalTotals[i],
    roundingDiffCents: finalTotals[i] - exactTotals[i],
  }));

  return {
    valid: true,
    subtotalCents: baseSubtotalCents,
    taxCents,
    serviceCents,
    tipBaseCents,
    exactTipCents,
    exactGrandTotalCents,
    finalGrandTotalCents,
    roundingAdjustmentCents,
    roundingKittyCents,
    nominalTipPct: tipPct,
    effectiveTipPct,
    people,
  };
}
