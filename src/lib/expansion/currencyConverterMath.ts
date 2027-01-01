import {
  calculateCrossRate,
  HistoricalRatePoint,
} from "@/lib/expansion/currencyRates";

export interface ConversionResult {
  ok: boolean;
  error?: string;
  amount: number;
  fromCode: string;
  toCode: string;
  midRate: number;
  inverseRate: number;
  grossTarget: number;
  spreadFee: number;
  fixedFee: number;
  netTarget: number;
  effectiveRate: number;
}

export interface TargetToSourceResult {
  ok: boolean;
  error?: string;
  targetNeeded: number;
  fromCode: string;
  toCode: string;
  midRate: number;
  inverseRate: number;
  sourceRequired: number;
  spreadCost: number;
  fixedFee: number;
}

export interface BankMarkupResult {
  midRate: number;
  offeredRate: number;
  markupPct: number;
  extraCostTarget: number;
  extraCostSource: number;
  fixedFee: number;
  totalCostTarget: number;
}

export interface HistoryStatsResult {
  minRate: number;
  maxRate: number;
  avgRate: number;
  pctChange: number;
  volatilityPct: number;
  startRate: number;
  endRate: number;
}

export function convertCurrency(
  amount: number,
  fromCode: string,
  toCode: string,
  rates: Record<string, number>,
  baseCode = "USD",
  spreadPct = 0,
  fixedFee = 0
): ConversionResult {
  if (!Number.isFinite(amount) || amount < 0) {
    return {
      ok: false,
      error: "invalidAmount",
      amount: 0,
      fromCode,
      toCode,
      midRate: 0,
      inverseRate: 0,
      grossTarget: 0,
      spreadFee: 0,
      fixedFee: 0,
      netTarget: 0,
      effectiveRate: 0,
    };
  }

  const midRate = calculateCrossRate(fromCode, toCode, rates, baseCode);
  if (midRate === null || midRate <= 0) {
    return {
      ok: false,
      error: "unsupportedPair",
      amount,
      fromCode,
      toCode,
      midRate: 0,
      inverseRate: 0,
      grossTarget: 0,
      spreadFee: 0,
      fixedFee: 0,
      netTarget: 0,
      effectiveRate: 0,
    };
  }

  const inverseRate = midRate > 0 ? 1 / midRate : 0;
  const grossTarget = amount * midRate;
  const spreadFraction = Math.max(0, spreadPct) / 100;
  const spreadFee = grossTarget * spreadFraction;
  const safeFixedFee = Math.max(0, fixedFee);
  const netTarget = Math.max(0, grossTarget - spreadFee - safeFixedFee);
  const effectiveRate = amount > 0 ? netTarget / amount : 0;

  return {
    ok: true,
    amount,
    fromCode,
    toCode,
    midRate,
    inverseRate,
    grossTarget,
    spreadFee,
    fixedFee: safeFixedFee,
    netTarget,
    effectiveRate,
  };
}

export function convertTargetToSource(
  targetNeeded: number,
  fromCode: string,
  toCode: string,
  rates: Record<string, number>,
  baseCode = "USD",
  spreadPct = 0,
  fixedFee = 0
): TargetToSourceResult {
  if (!Number.isFinite(targetNeeded) || targetNeeded <= 0) {
    return {
      ok: false,
      error: "invalidAmount",
      targetNeeded: 0,
      fromCode,
      toCode,
      midRate: 0,
      inverseRate: 0,
      sourceRequired: 0,
      spreadCost: 0,
      fixedFee: 0,
    };
  }

  const midRate = calculateCrossRate(fromCode, toCode, rates, baseCode);
  if (midRate === null || midRate <= 0) {
    return {
      ok: false,
      error: "unsupportedPair",
      targetNeeded,
      fromCode,
      toCode,
      midRate: 0,
      inverseRate: 0,
      sourceRequired: 0,
      spreadCost: 0,
      fixedFee: 0,
    };
  }

  const inverseRate = midRate > 0 ? 1 / midRate : 0;
  const spreadFraction = Math.min(0.99, Math.max(0, spreadPct) / 100);
  const safeFixedFee = Math.max(0, fixedFee);

  // If net received in target = (source * midRate) * (1 - spreadFraction) - fixedFee = targetNeeded
  // source * midRate * (1 - spreadFraction) = targetNeeded + fixedFee
  const sourceRequired = (targetNeeded + safeFixedFee) / (midRate * (1 - spreadFraction));
  const rawTargetWithoutSpread = sourceRequired * midRate;
  const spreadCost = rawTargetWithoutSpread - targetNeeded - safeFixedFee;

  return {
    ok: true,
    targetNeeded,
    fromCode,
    toCode,
    midRate,
    inverseRate,
    sourceRequired,
    spreadCost: Math.max(0, spreadCost),
    fixedFee: safeFixedFee,
  };
}

export function calculateBankMarkup(
  midRate: number,
  offeredRate: number,
  amount: number,
  fixedFee = 0
): BankMarkupResult {
  const safeMid = Math.max(0, midRate);
  const safeOffered = Math.max(0, offeredRate);
  const safeAmt = Math.max(0, amount);
  const safeFee = Math.max(0, fixedFee);

  // For receiving target currency: markup % = ((midRate - offeredRate) / midRate) * 100
  const markupPct = safeMid > 0 ? ((safeMid - safeOffered) / safeMid) * 100 : 0;
  const extraCostTarget = safeAmt * Math.max(0, safeMid - safeOffered);
  const extraCostSource = safeMid > 0 ? extraCostTarget / safeMid : 0;
  const totalCostTarget = extraCostTarget + safeFee;

  return {
    midRate: safeMid,
    offeredRate: safeOffered,
    markupPct,
    extraCostTarget,
    extraCostSource,
    fixedFee: safeFee,
    totalCostTarget,
  };
}

export function calculateHistoryStats(points: readonly HistoricalRatePoint[]): HistoryStatsResult {
  if (points.length === 0) {
    return {
      minRate: 0,
      maxRate: 0,
      avgRate: 0,
      pctChange: 0,
      volatilityPct: 0,
      startRate: 0,
      endRate: 0,
    };
  }

  let minRate = Infinity;
  let maxRate = -Infinity;
  let sum = 0;

  for (const pt of points) {
    if (pt.rate < minRate) minRate = pt.rate;
    if (pt.rate > maxRate) maxRate = pt.rate;
    sum += pt.rate;
  }

  const avgRate = sum / points.length;
  const startRate = points[0].rate;
  const endRate = points[points.length - 1].rate;
  const pctChange = startRate > 0 ? ((endRate - startRate) / startRate) * 100 : 0;

  // Volatility = standard deviation of daily percentage changes
  let volatilityPct = 0;
  if (points.length > 2) {
    const dailyReturns: number[] = [];
    for (let i = 1; i < points.length; i++) {
      const prev = points[i - 1].rate;
      if (prev > 0) {
        dailyReturns.push(((points[i].rate - prev) / prev) * 100);
      }
    }
    if (dailyReturns.length > 1) {
      const meanReturn = dailyReturns.reduce((a, b) => a + b, 0) / dailyReturns.length;
      const variance =
        dailyReturns.reduce((acc, r) => acc + Math.pow(r - meanReturn, 2), 0) /
        (dailyReturns.length - 1);
      volatilityPct = Math.sqrt(variance);
    }
  }

  return {
    minRate,
    maxRate,
    avgRate,
    pctChange,
    volatilityPct,
    startRate,
    endRate,
  };
}
