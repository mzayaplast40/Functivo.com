/**
 * Pure TypeScript calculation engine for PayPal, Stripe & payment gateway fees.
 * Includes Forward, Reverse, Side-by-Side Comparison, linear Break-Even solver,
 * VAT-on-fees, per-transaction rounding, and Monthly/Annual projection.
 */
import type { PaymentMethodType, PaymentProviderConfig } from "./paymentFees";

export interface PaymentFeeOptions {
  pctFee: number; // 0..99.99
  fixedFee: number; // >= 0
  international: boolean;
  internationalSurchargePct: number;
  currencyConversion: boolean;
  fxSpreadPct: number;
  vatOnFees: boolean;
  vatRatePct: number; // 0..40
  roundPerTransaction: boolean;
}

export interface PaymentFeeResult {
  effectivePctInput: number; // base + intl + fx (before VAT)
  grossAmount: number;
  baseFee: number;
  vatAmount: number;
  totalFee: number;
  netPayout: number;
  effectiveFeeRatePct: number;
  error?: "invalidAmount" | "invalidPct" | "invalidFixed";
}

export interface ProviderCompareEntry {
  provider: PaymentProviderConfig;
  effectivePct: number;
  fixedFee: number;
  result: PaymentFeeResult;
  isCheapest: boolean;
  diffFromCheapest: number;
}

export interface MonthlyProjectionResult {
  ordersPerMonth: number;
  grossMonthly: number;
  feePerOrder: number;
  totalFeesMonthly: number;
  netMonthly: number;
  grossAnnual: number;
  totalFeesAnnual: number;
  netAnnual: number;
  effectiveRatePct: number;
  surchargeSuggestedPrice: number;
  refundFeeLossIfNonRefunded: number;
}

export function roundMoney(val: number): number {
  return Math.round((val + Number.EPSILON) * 100) / 100;
}

export function resolveEffectivePct(
  provider: PaymentProviderConfig,
  method: PaymentMethodType,
  international: boolean,
  currencyConversion: boolean,
  customFxSpreadPct?: number
): number {
  const methodAdj = provider.methodAdjustPct[method] ?? 0;
  const base = Math.max(0, provider.domesticPct + methodAdj);
  const intl = international ? Math.max(0, provider.internationalSurchargePct) : 0;
  const fx = currencyConversion
    ? Math.max(0, customFxSpreadPct !== undefined ? customFxSpreadPct : provider.fxConversionPct)
    : 0;
  return Math.min(99.99, Math.max(0, base + intl + fx));
}

export function calculateForwardFee(
  amount: number,
  opts: PaymentFeeOptions
): PaymentFeeResult {
  if (!Number.isFinite(amount) || amount <= 0) {
    return {
      effectivePctInput: 0,
      grossAmount: 0,
      baseFee: 0,
      vatAmount: 0,
      totalFee: 0,
      netPayout: 0,
      effectiveFeeRatePct: 0,
      error: "invalidAmount",
    };
  }
  const combinedPct =
    opts.pctFee +
    (opts.international ? Math.max(0, opts.internationalSurchargePct) : 0) +
    (opts.currencyConversion ? Math.max(0, opts.fxSpreadPct) : 0);

  if (!Number.isFinite(combinedPct) || combinedPct < 0 || combinedPct >= 100) {
    return {
      effectivePctInput: combinedPct,
      grossAmount: amount,
      baseFee: 0,
      vatAmount: 0,
      totalFee: 0,
      netPayout: 0,
      effectiveFeeRatePct: 0,
      error: "invalidPct",
    };
  }
  if (!Number.isFinite(opts.fixedFee) || opts.fixedFee < 0) {
    return {
      effectivePctInput: combinedPct,
      grossAmount: amount,
      baseFee: 0,
      vatAmount: 0,
      totalFee: 0,
      netPayout: 0,
      effectiveFeeRatePct: 0,
      error: "invalidFixed",
    };
  }

  const rawBaseFee = amount * (combinedPct / 100) + opts.fixedFee;
  const baseFee = opts.roundPerTransaction ? roundMoney(rawBaseFee) : rawBaseFee;
  const rawVat = opts.vatOnFees ? baseFee * (Math.max(0, Math.min(40, opts.vatRatePct)) / 100) : 0;
  const vatAmount = opts.roundPerTransaction ? roundMoney(rawVat) : rawVat;
  const totalFee = opts.roundPerTransaction ? roundMoney(baseFee + vatAmount) : baseFee + vatAmount;
  const netPayout = opts.roundPerTransaction
    ? roundMoney(Math.max(0, amount - totalFee))
    : Math.max(0, amount - totalFee);
  const effectiveFeeRatePct = amount > 0 ? (totalFee / amount) * 100 : 0;

  return {
    effectivePctInput: combinedPct,
    grossAmount: amount,
    baseFee,
    vatAmount,
    totalFee,
    netPayout,
    effectiveFeeRatePct,
  };
}

export function calculateReverseFee(
  targetNet: number,
  opts: PaymentFeeOptions
): PaymentFeeResult {
  if (!Number.isFinite(targetNet) || targetNet <= 0) {
    return {
      effectivePctInput: 0,
      grossAmount: 0,
      baseFee: 0,
      vatAmount: 0,
      totalFee: 0,
      netPayout: 0,
      effectiveFeeRatePct: 0,
      error: "invalidAmount",
    };
  }
  const combinedPct =
    opts.pctFee +
    (opts.international ? Math.max(0, opts.internationalSurchargePct) : 0) +
    (opts.currencyConversion ? Math.max(0, opts.fxSpreadPct) : 0);

  const vatMult = opts.vatOnFees ? 1 + Math.max(0, Math.min(40, opts.vatRatePct)) / 100 : 1;
  const effectiveDecimal = (combinedPct / 100) * vatMult;

  if (!Number.isFinite(combinedPct) || combinedPct < 0 || effectiveDecimal >= 1) {
    return {
      effectivePctInput: combinedPct,
      grossAmount: 0,
      baseFee: 0,
      vatAmount: 0,
      totalFee: 0,
      netPayout: targetNet,
      effectiveFeeRatePct: 0,
      error: "invalidPct",
    };
  }
  if (!Number.isFinite(opts.fixedFee) || opts.fixedFee < 0) {
    return {
      effectivePctInput: combinedPct,
      grossAmount: 0,
      baseFee: 0,
      vatAmount: 0,
      totalFee: 0,
      netPayout: targetNet,
      effectiveFeeRatePct: 0,
      error: "invalidFixed",
    };
  }

  const rawGross = (targetNet + opts.fixedFee * vatMult) / (1 - effectiveDecimal);
  const grossAmount = opts.roundPerTransaction ? roundMoney(rawGross) : rawGross;

  const fwd = calculateForwardFee(grossAmount, opts);
  return {
    effectivePctInput: combinedPct,
    grossAmount,
    baseFee: fwd.baseFee,
    vatAmount: fwd.vatAmount,
    totalFee: opts.roundPerTransaction ? roundMoney(grossAmount - fwd.netPayout) : grossAmount - targetNet,
    netPayout: opts.roundPerTransaction ? fwd.netPayout : targetNet,
    effectiveFeeRatePct: grossAmount > 0 ? ((grossAmount - targetNet) / grossAmount) * 100 : 0,
  };
}

export function solveFeeBreakEven(
  pctA: number,
  fixedA: number,
  pctB: number,
  fixedB: number
): number | null {
  const slopeDiff = (pctA - pctB) / 100;
  if (Math.abs(slopeDiff) < 1e-9) return null;
  const x = (fixedB - fixedA) / slopeDiff;
  if (!Number.isFinite(x) || x <= 0) return null;
  return x;
}

export function comparePaymentProviders(
  providers: readonly PaymentProviderConfig[],
  amount: number,
  mode: "forward" | "reverse",
  method: PaymentMethodType,
  shared: Omit<PaymentFeeOptions, "pctFee" | "fixedFee">
): ProviderCompareEntry[] {
  const entries = providers.map((provider) => {
    const basePct = Math.max(0, provider.domesticPct + (provider.methodAdjustPct[method] ?? 0));
    const opts: PaymentFeeOptions = {
      ...shared,
      pctFee: basePct,
      fixedFee: provider.domesticFixed,
      internationalSurchargePct: provider.internationalSurchargePct,
      fxSpreadPct: shared.currencyConversion ? shared.fxSpreadPct : provider.fxConversionPct,
    };
    const result =
      mode === "reverse" ? calculateReverseFee(amount, opts) : calculateForwardFee(amount, opts);
    return {
      provider,
      effectivePct: result.effectivePctInput,
      fixedFee: provider.domesticFixed,
      result,
    };
  });

  const minFee = Math.min(...entries.map((e) => e.result.totalFee));
  return entries.map((e) => ({
    ...e,
    isCheapest: Math.abs(e.result.totalFee - minFee) <= 0.005,
    diffFromCheapest: Math.max(0, e.result.totalFee - minFee),
  }));
}

export function calculateMonthlyProjection(
  avgOrderValue: number,
  ordersPerMonth: number,
  opts: PaymentFeeOptions,
  refundCountPerMonth = 0
): MonthlyProjectionResult {
  const orders = Math.max(0, Math.round(ordersPerMonth));
  const perOrder = calculateForwardFee(avgOrderValue, { ...opts, roundPerTransaction: true });
  const reverseSurcharge = calculateReverseFee(avgOrderValue, { ...opts, roundPerTransaction: true });

  const grossMonthly = roundMoney(avgOrderValue * orders);
  const totalFeesMonthly = roundMoney(perOrder.totalFee * orders);
  const netMonthly = roundMoney(grossMonthly - totalFeesMonthly);
  const effectiveRatePct = grossMonthly > 0 ? (totalFeesMonthly / grossMonthly) * 100 : 0;
  const refundFeeLossIfNonRefunded = roundMoney(perOrder.totalFee * Math.max(0, Math.round(refundCountPerMonth)));

  return {
    ordersPerMonth: orders,
    grossMonthly,
    feePerOrder: perOrder.totalFee,
    totalFeesMonthly,
    netMonthly,
    grossAnnual: roundMoney(grossMonthly * 12),
    totalFeesAnnual: roundMoney(totalFeesMonthly * 12),
    netAnnual: roundMoney(netMonthly * 12),
    effectiveRatePct,
    surchargeSuggestedPrice: reverseSurcharge.grossAmount,
    refundFeeLossIfNonRefunded,
  };
}
