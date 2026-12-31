import {
  round2,
  VAT_COUNTRIES,
  type VatMode,
  type VatRoundingMode,
} from "@/lib/expansion/vatWorkbenchConfig";

export interface VatLineItem {
  id: string;
  description: string;
  amount: number; // net in add/invoice, gross in extract
  qty: number;
  ratePct: number;
  exempt: boolean;
}

export interface VatWorkbenchInput {
  mode: VatMode;
  countryCode: string;
  currency: string;
  amount: number;
  customRatePct: number;
  roundingMode: VatRoundingMode;
  discountPct: number;
  shippingAmount: number;
  shippingRatePct: number;
  reverseCharge: boolean;
  allowCreditNotes: boolean;
  lines: VatLineItem[];
  annualTurnover: number;
  costPrice: number;
  targetMarginPct: number;
}

export interface VatRateBandSummary {
  ratePct: number;
  net: number;
  vat: number;
  gross: number;
}

export interface VatLineComputed {
  id: string;
  description: string;
  ratePct: number;
  net: number;
  vat: number;
  gross: number;
  exempt: boolean;
}

export interface VatWorkbenchResult {
  isValid: boolean;
  errors: string[];
  netTotal: number;
  vatTotal: number;
  grossTotal: number;
  effectiveVatPctOfGross: number;
  totalPerLineGross: number;
  totalOnTotalGross: number;
  roundingDiff: number; // perLine - onTotal
  rateBands: VatRateBandSummary[];
  computedLines: VatLineComputed[];
  thresholdAmount: number | null;
  thresholdHeadroom: number | null;
  thresholdExceeded: boolean;
  marginNetSellingPrice: number;
  marginGrossSellingPrice: number;
  rateCurve: Array<{ ratePct: number; gross: number }>;
  crossCountryComparison: Array<{ code: string; ratePct: number; gross: number }>;
}

/**
 * Pure, unit-testable VAT/GST workbench computation.
 * Supports Add (net->gross), Extract (gross->net), and Mixed-Rate Multi-Line Invoices
 * with per-line vs total rounding comparison, discount, shipping, reverse charge, and credit notes.
 */
export function calculateVatWorkbench(input: VatWorkbenchInput): VatWorkbenchResult {
  const errors: string[] = [];
  const safeDiscount = Math.max(0, Math.min(100, Number.isFinite(input.discountPct) ? input.discountPct : 0));
  const discountMult = 1 - safeDiscount / 100;
  const country = VAT_COUNTRIES.find((c) => c.code === input.countryCode) ?? VAT_COUNTRIES[0];
  const safeCustomRate = Math.max(0, Math.min(100, Number.isFinite(input.customRatePct) ? input.customRatePct : 0));

  const clampAmt = (val: number) => {
    if (!Number.isFinite(val)) return 0;
    return input.allowCreditNotes ? val : Math.max(0, val);
  };

  if (input.mode !== "invoice" && !input.allowCreditNotes && input.amount < 0) {
    errors.push("negativeNotAllowed");
  }
  if (safeCustomRate < 0 || safeCustomRate > 100) {
    errors.push("invalidRate");
  }

  const effectiveLines: VatLineItem[] =
    input.mode === "invoice"
      ? input.lines
      : [
          {
            id: "single",
            description: "Item",
            amount: clampAmt(input.amount),
            qty: 1,
            ratePct: safeCustomRate,
            exempt: false,
          },
        ];

  const bandRaw = new Map<number, { net: number; vat: number; gross: number }>();
  const computedLines: VatLineComputed[] = [];

  let perLineNetSum = 0;
  let perLineVatSum = 0;
  let perLineGrossSum = 0;

  let rawNetSum = 0;
  let rawVatSum = 0;

  for (const line of effectiveLines) {
    const qty = Math.max(0, Number.isFinite(line.qty) ? line.qty : 1);
    const ratePct =
      input.reverseCharge || line.exempt
        ? 0
        : Math.max(0, Math.min(100, Number.isFinite(line.ratePct) ? line.ratePct : 0));
    const r = ratePct / 100;
    const baseInput = clampAmt(line.amount) * qty * discountMult;

    let rawNet = 0;
    let rawVat = 0;
    let rawGross = 0;

    if (input.mode === "extract") {
      rawGross = baseInput;
      rawNet = r > 0 ? rawGross / (1 + r) : rawGross;
      rawVat = rawGross - rawNet;
    } else {
      rawNet = baseInput;
      rawVat = rawNet * r;
      rawGross = rawNet + rawVat;
    }

    const rNet = round2(rawNet);
    const rVat = input.mode === "extract" ? round2(round2(rawGross) - rNet) : round2(rawVat);
    const rGross = round2(rNet + rVat);

    perLineNetSum += rNet;
    perLineVatSum += rVat;
    perLineGrossSum += rGross;

    rawNetSum += rawNet;
    rawVatSum += rawVat;

    computedLines.push({
      id: line.id,
      description: line.description,
      ratePct,
      net: rNet,
      vat: rVat,
      gross: rGross,
      exempt: line.exempt || input.reverseCharge,
    });

    const cur = bandRaw.get(ratePct) ?? { net: 0, vat: 0, gross: 0 };
    cur.net += rawNet;
    cur.vat += rawVat;
    cur.gross += rawGross;
    bandRaw.set(ratePct, cur);
  }

  // Shipping (always added as net -> gross when > 0)
  const shipAmt = Math.max(0, Number.isFinite(input.shippingAmount) ? input.shippingAmount : 0);
  if (shipAmt > 0) {
    const sRate = input.reverseCharge ? 0 : Math.max(0, Math.min(100, Number.isFinite(input.shippingRatePct) ? input.shippingRatePct : 0));
    const sVat = shipAmt * (sRate / 100);
    const sGross = shipAmt + sVat;

    perLineNetSum += round2(shipAmt);
    perLineVatSum += round2(sVat);
    perLineGrossSum += round2(round2(shipAmt) + round2(sVat));
    rawNetSum += shipAmt;
    rawVatSum += sVat;

    const cur = bandRaw.get(sRate) ?? { net: 0, vat: 0, gross: 0 };
    cur.net += shipAmt;
    cur.vat += sVat;
    cur.gross += sGross;
    bandRaw.set(sRate, cur);
  }

  const totalPerLineNet = round2(perLineNetSum);
  const totalPerLineVat = round2(perLineVatSum);
  const totalPerLineGross = round2(perLineGrossSum);

  const totalOnTotalNet = round2(rawNetSum);
  const totalOnTotalVat = round2(rawVatSum);
  const totalOnTotalGross = round2(totalOnTotalNet + totalOnTotalVat);

  const netTotal = input.roundingMode === "perLine" ? totalPerLineNet : totalOnTotalNet;
  const vatTotal = input.roundingMode === "perLine" ? totalPerLineVat : totalOnTotalVat;
  const grossTotal = input.roundingMode === "perLine" ? totalPerLineGross : totalOnTotalGross;
  const roundingDiff = round2(totalPerLineGross - totalOnTotalGross);

  const effectiveVatPctOfGross =
    grossTotal !== 0 ? round2((vatTotal / grossTotal) * 100) : 0;

  const rateBands: VatRateBandSummary[] = [...bandRaw.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([ratePct, sums]) => {
      const n = round2(sums.net);
      const v = round2(sums.vat);
      return { ratePct, net: n, vat: v, gross: round2(n + v) };
    });

  // Registration threshold check
  const thresholdAmount = country.registrationThreshold ?? null;
  const safeTurnover = Math.max(0, Number.isFinite(input.annualTurnover) ? input.annualTurnover : 0);
  const thresholdHeadroom = thresholdAmount !== null ? round2(thresholdAmount - safeTurnover) : null;
  const thresholdExceeded = thresholdHeadroom !== null && thresholdHeadroom < 0;

  // Profit / margin helper
  const safeCost = Math.max(0, Number.isFinite(input.costPrice) ? input.costPrice : 0);
  const safeMargin = Math.max(0, Math.min(99, Number.isFinite(input.targetMarginPct) ? input.targetMarginPct : 0));
  const marginNetSellingPrice = safeCost > 0 ? round2(safeCost / (1 - safeMargin / 100)) : 0;
  const marginGrossSellingPrice = round2(
    marginNetSellingPrice * (1 + (input.reverseCharge ? 0 : safeCustomRate) / 100)
  );

  // Gross vs VAT Rate curve (0% to 30%)
  const refNet = Math.max(10, Math.abs(netTotal) || 100);
  const rateCurve = Array.from({ length: 16 }, (_, i) => {
    const ratePct = i * 2;
    return { ratePct, gross: round2(refNet * (1 + ratePct / 100)) };
  });

  // Cross-country comparison (top 6 major economies)
  const sampleCodes = ["AE", "JP", "SA", "DE", "GB", "IT"];
  const crossCountryComparison = sampleCodes.map((code) => {
    const row = VAT_COUNTRIES.find((c) => c.code === code) ?? VAT_COUNTRIES[0];
    return { code: row.code, ratePct: row.standardRate, gross: round2(refNet * (1 + row.standardRate / 100)) };
  });

  return {
    isValid: errors.length === 0,
    errors,
    netTotal,
    vatTotal,
    grossTotal,
    effectiveVatPctOfGross,
    totalPerLineGross,
    totalOnTotalGross,
    roundingDiff,
    rateBands,
    computedLines,
    thresholdAmount,
    thresholdHeadroom,
    thresholdExceeded,
    marginNetSellingPrice,
    marginGrossSellingPrice,
    rateCurve,
    crossCountryComparison,
  };
}

export function createDefaultVatScenarioA(): VatWorkbenchInput {
  return {
    mode: "add",
    countryCode: "GB",
    currency: "GBP",
    amount: 100,
    customRatePct: 20,
    roundingMode: "perLine",
    discountPct: 0,
    shippingAmount: 0,
    shippingRatePct: 20,
    reverseCharge: false,
    allowCreditNotes: false,
    lines: [
      { id: "l1", description: "Consulting Service", amount: 100.03, qty: 1, ratePct: 20, exempt: false },
      { id: "l2", description: "Software License", amount: 100.03, qty: 1, ratePct: 20, exempt: false },
      { id: "l3", description: "Printed Guide", amount: 50.04, qty: 1, ratePct: 5, exempt: false },
    ],
    annualTurnover: 65000,
    costPrice: 0,
    targetMarginPct: 30,
  };
}

export function createDefaultVatScenarioB(): VatWorkbenchInput {
  return {
    ...createDefaultVatScenarioA(),
    countryCode: "DE",
    currency: "EUR",
    customRatePct: 19,
    roundingMode: "onTotal",
    lines: createDefaultVatScenarioA().lines.map((l) => ({ ...l })),
  };
}
