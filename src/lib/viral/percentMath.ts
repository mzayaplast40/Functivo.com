export type PercentMode =
  | "pctOf"
  | "isWhatPct"
  | "pctChange"
  | "addSub"
  | "discount"
  | "reverseDiscount"
  | "stacked"
  | "discountTax";

export type PercentErrorKey =
  | "invalidInput"
  | "divByZeroY"
  | "divByZeroOld"
  | "discount100"
  | "negativePrice";

export interface PercentInputs {
  mode: PercentMode;
  x: number;
  y: number;
  op: "add" | "sub";
  d1: number;
  d2: number;
  d3: number;
  tax: number;
  buyQty: number;
  freeQty: number;
}

export interface StackedStep {
  discountPct: number;
  priceBefore: number;
  saved: number;
  priceAfter: number;
}

export interface PercentSuccessResult {
  valid: true;
  mode: PercentMode;
  primaryValue: number;
  primaryKind: "number" | "percent" | "currency";
  secondaryValues: {
    labelKey:
      | "savings"
      | "effectiveDiscount"
      | "taxAmount"
      | "priceAfterDiscount"
      | "originalPrice"
      | "difference"
      | "direction"
      | "multiplier"
      | "sumNaive"
      | "savedExtra"
      | "buyGetEffectivePct"
      | "unitPrice"
      | "totalUnits"
      | "totalPaidBundle";
    value: number;
    kind: "number" | "percent" | "currency" | "direction";
  }[];
  direction?: "increase" | "decrease" | "unchanged";
  formulaDisplay: string;
  stackedSteps?: StackedStep[];
  breakdownBars?: { key: "final" | "savings" | "tax"; value: number; color: string }[];
}

export interface PercentErrorResult {
  valid: false;
  mode: PercentMode;
  error: PercentErrorKey;
}

export type PercentResult = PercentSuccessResult | PercentErrorResult;

/** Decimal-safe rounding for display while keeping full internal precision. */
export function roundDecimal(value: number, decimals = 4): number {
  if (!Number.isFinite(value)) return 0;
  const factor = Math.pow(10, decimals);
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

/** Integer-cent rounding helper for currency stability. */
export function roundCents(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function safeParseNumber(raw: string | number): number {
  if (typeof raw === "number") return Number.isFinite(raw) ? raw : Number.NaN;
  const normalized = raw.trim().replace(/,/g, ".");
  if (normalized === "") return Number.NaN;
  const n = Number(normalized);
  return Number.isFinite(n) ? n : Number.NaN;
}

export function computePercentMode(inputs: PercentInputs): PercentResult {
  const { mode, x, y, op, d1, d2, d3, tax, buyQty, freeQty } = inputs;

  const isFin = (...nums: number[]) => nums.every((n) => Number.isFinite(n));

  switch (mode) {
    case "pctOf": {
      if (!isFin(x, y)) return { valid: false, mode, error: "invalidInput" };
      const value = (y * x) / 100;
      return {
        valid: true,
        mode,
        primaryValue: value,
        primaryKind: "number",
        secondaryValues: [
          { labelKey: "multiplier", value: x / 100, kind: "number" },
          { labelKey: "difference", value: y - value, kind: "number" },
        ],
        formulaDisplay: `${roundDecimal(y, 4)} × (${roundDecimal(x, 4)} ÷ 100) = ${roundDecimal(value, 4)}`,
      };
    }

    case "isWhatPct": {
      if (!isFin(x, y)) return { valid: false, mode, error: "invalidInput" };
      if (y === 0) return { valid: false, mode, error: "divByZeroY" };
      const pct = (x / y) * 100;
      return {
        valid: true,
        mode,
        primaryValue: pct,
        primaryKind: "percent",
        secondaryValues: [
          { labelKey: "difference", value: y - x, kind: "number" },
          { labelKey: "multiplier", value: x / y, kind: "number" },
        ],
        formulaDisplay: `(${roundDecimal(x, 4)} ÷ ${roundDecimal(y, 4)}) × 100 = ${roundDecimal(pct, 4)}%`,
      };
    }

    case "pctChange": {
      if (!isFin(x, y)) return { valid: false, mode, error: "invalidInput" };
      if (x === 0) return { valid: false, mode, error: "divByZeroOld" };
      const diff = y - x;
      const pct = (diff / Math.abs(x)) * 100;
      const direction: "increase" | "decrease" | "unchanged" =
        diff > 0 ? "increase" : diff < 0 ? "decrease" : "unchanged";
      return {
        valid: true,
        mode,
        primaryValue: pct,
        primaryKind: "percent",
        direction,
        secondaryValues: [
          { labelKey: "difference", value: diff, kind: "number" },
          { labelKey: "direction", value: diff > 0 ? 1 : diff < 0 ? -1 : 0, kind: "direction" },
          { labelKey: "multiplier", value: y / x, kind: "number" },
        ],
        formulaDisplay: `((${roundDecimal(y, 4)} − ${roundDecimal(x, 4)}) ÷ |${roundDecimal(x, 4)}|) × 100 = ${pct >= 0 ? "+" : ""}${roundDecimal(pct, 4)}%`,
      };
    }

    case "addSub": {
      if (!isFin(x, y)) return { valid: false, mode, error: "invalidInput" };
      const factor = op === "add" ? 1 + y / 100 : 1 - y / 100;
      const result = x * factor;
      const diff = result - x;
      return {
        valid: true,
        mode,
        primaryValue: result,
        primaryKind: "number",
        direction: op === "add" ? "increase" : "decrease",
        secondaryValues: [
          { labelKey: "difference", value: diff, kind: "number" },
          { labelKey: "multiplier", value: factor, kind: "number" },
        ],
        formulaDisplay: `${roundDecimal(x, 4)} × (1 ${op === "add" ? "+" : "−"} ${roundDecimal(y, 4)}/100) = ${roundDecimal(result, 4)}`,
      };
    }

    case "discount": {
      if (!isFin(x, d1)) return { valid: false, mode, error: "invalidInput" };
      if (x < 0) return { valid: false, mode, error: "negativePrice" };
      const clampedD = Math.min(100, Math.max(0, d1));
      const finalPrice = x * (1 - clampedD / 100);
      const savings = x - finalPrice;
      return {
        valid: true,
        mode,
        primaryValue: finalPrice,
        primaryKind: "currency",
        secondaryValues: [
          { labelKey: "savings", value: savings, kind: "currency" },
          { labelKey: "effectiveDiscount", value: clampedD, kind: "percent" },
        ],
        formulaDisplay: `${roundCents(x)} × (1 − ${roundDecimal(clampedD, 2)}/100) = ${roundCents(finalPrice)}`,
        breakdownBars: [
          { key: "final", value: Math.max(0, finalPrice), color: "#0ea5e9" },
          { key: "savings", value: Math.max(0, savings), color: "#10b981" },
        ],
      };
    }

    case "reverseDiscount": {
      if (!isFin(x, d1)) return { valid: false, mode, error: "invalidInput" };
      if (x < 0) return { valid: false, mode, error: "negativePrice" };
      if (d1 >= 100) return { valid: false, mode, error: "discount100" };
      const clampedD = Math.max(0, d1);
      const original = x / (1 - clampedD / 100);
      const savings = original - x;
      return {
        valid: true,
        mode,
        primaryValue: original,
        primaryKind: "currency",
        secondaryValues: [
          { labelKey: "savings", value: savings, kind: "currency" },
          { labelKey: "effectiveDiscount", value: clampedD, kind: "percent" },
        ],
        formulaDisplay: `${roundCents(x)} ÷ (1 − ${roundDecimal(clampedD, 2)}/100) = ${roundCents(original)}`,
        breakdownBars: [
          { key: "final", value: Math.max(0, x), color: "#0ea5e9" },
          { key: "savings", value: Math.max(0, savings), color: "#10b981" },
        ],
      };
    }

    case "stacked": {
      if (!isFin(x, d1, d2)) return { valid: false, mode, error: "invalidInput" };
      if (x < 0) return { valid: false, mode, error: "negativePrice" };
      const safeD3 = Number.isFinite(d3) && d3 > 0 ? Math.min(100, d3) : 0;
      const list = [
        Math.min(100, Math.max(0, d1)),
        Math.min(100, Math.max(0, d2)),
        ...(safeD3 > 0 ? [safeD3] : []),
      ];

      let running = x;
      const steps: StackedStep[] = [];
      for (const disc of list) {
        const next = running * (1 - disc / 100);
        steps.push({
          discountPct: disc,
          priceBefore: running,
          saved: running - next,
          priceAfter: next,
        });
        running = next;
      }

      const totalSaved = x - running;
      const effectivePct = x > 0 ? (totalSaved / x) * 100 : 0;
      const sumNaive = Math.min(100, list.reduce((a, b) => a + b, 0));

      return {
        valid: true,
        mode,
        primaryValue: running,
        primaryKind: "currency",
        secondaryValues: [
          { labelKey: "effectiveDiscount", value: effectivePct, kind: "percent" },
          { labelKey: "savings", value: totalSaved, kind: "currency" },
          { labelKey: "sumNaive", value: sumNaive, kind: "percent" },
        ],
        stackedSteps: steps,
        formulaDisplay: `${roundCents(x)} × ${list.map((d) => `(1 − ${roundDecimal(d, 2)}/100)`).join(" × ")} = ${roundCents(running)}`,
        breakdownBars: [
          { key: "final", value: Math.max(0, running), color: "#0ea5e9" },
          { key: "savings", value: Math.max(0, totalSaved), color: "#10b981" },
        ],
      };
    }

    case "discountTax": {
      if (!isFin(x, d1, tax)) return { valid: false, mode, error: "invalidInput" };
      if (x < 0) return { valid: false, mode, error: "negativePrice" };
      const cD1 = Math.min(100, Math.max(0, d1));
      const cD2 = Number.isFinite(d2) ? Math.min(100, Math.max(0, d2)) : 0;
      const cTax = Math.max(0, tax);

      const afterDiscount = x * (1 - cD1 / 100) * (1 - cD2 / 100);
      const savings = x - afterDiscount;
      const taxAmount = afterDiscount * (cTax / 100);
      const finalTotal = afterDiscount + taxAmount;
      const effectivePct = x > 0 ? (savings / x) * 100 : 0;

      const secondaryValues: PercentSuccessResult["secondaryValues"] = [
        { labelKey: "priceAfterDiscount", value: afterDiscount, kind: "currency" },
        { labelKey: "savings", value: savings, kind: "currency" },
        { labelKey: "taxAmount", value: taxAmount, kind: "currency" },
        { labelKey: "effectiveDiscount", value: effectivePct, kind: "percent" },
      ];

      // Optional Buy X Get Y Free calculation
      const bQty = Number.isFinite(buyQty) && buyQty > 0 ? Math.floor(buyQty) : 0;
      const fQty = Number.isFinite(freeQty) && freeQty > 0 ? Math.floor(freeQty) : 0;
      if (bQty > 0 && fQty > 0) {
        const totalUnits = bQty + fQty;
        const bundleTotal = finalTotal * bQty;
        const unitPrice = bundleTotal / totalUnits;
        const buyGetEffectivePct = (fQty / totalUnits) * 100;
        secondaryValues.push(
          { labelKey: "buyGetEffectivePct", value: buyGetEffectivePct, kind: "percent" },
          { labelKey: "unitPrice", value: unitPrice, kind: "currency" },
          { labelKey: "totalPaidBundle", value: bundleTotal, kind: "currency" }
        );
      }

      return {
        valid: true,
        mode,
        primaryValue: finalTotal,
        primaryKind: "currency",
        secondaryValues,
        formulaDisplay: `${roundCents(afterDiscount)} × (1 + ${roundDecimal(cTax, 2)}/100) = ${roundCents(finalTotal)}`,
        breakdownBars: [
          { key: "final", value: Math.max(0, afterDiscount), color: "#0ea5e9" },
          { key: "savings", value: Math.max(0, savings), color: "#10b981" },
          { key: "tax", value: Math.max(0, taxAmount), color: "#f59e0b" },
        ],
      };
    }
  }
}

export const QUICK_PERCENT_CHIPS = [5, 10, 15, 20, 25, 50] as const;
