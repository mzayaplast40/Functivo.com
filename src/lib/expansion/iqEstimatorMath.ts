import {
  IQ_CLASSIFICATION_CONSTANTS,
  IQ_ESTIMATOR_LIMITS,
  IQ_QUIZ_BANK,
  type IqBandMeta,
  type IqClassificationBandId,
  type IqConverterInputMode,
  type IqScaleOption,
  type QuizDomainId,
  type QuizQuestionMeta,
} from "@/lib/expansion/iqEstimatorConfig";

/**
 * High-accuracy Abramowitz & Stegun 7.1.26 erf(x) approximation (|error| < 1.5e-7).
 */
export function erfApprox(x: number): number {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const p = 0.3275911;
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const t = 1 / (1 + p * ax);
  const poly = (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t;
  const y = 1 - poly * Math.exp(-ax * ax);
  return sign * y;
}

/** Standard normal PDF φ(z) = (1 / √(2π)) e^(-z²/2). */
export function normalPdf(z: number): number {
  return Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
}

/** Standard normal CDF Φ(z) = 0.5 * (1 + erf(z / √2)). */
export function normalCdf(z: number): number {
  if (!Number.isFinite(z)) return z > 0 ? 1 : 0;
  return 0.5 * (1 + erfApprox(z / Math.SQRT2));
}

/**
 * Inverse standard normal CDF Φ⁻¹(p) via Peter John Acklam's rational approximation
 * (maximum relative error < 1.15e-9 across (0, 1)).
 */
export function inverseNormalCdf(p: number): number {
  if (!Number.isFinite(p) || p <= 0 || p >= 1) return NaN;

  const a = [
    -3.969683028665376e1,
    2.209460984245205e2,
    -2.759285104469687e2,
    1.38357751867269e2,
    -3.066479806614716e1,
    2.506628277459239,
  ];
  const b = [
    -5.447609879822406e1,
    1.615858368580409e2,
    -1.556989798598866e2,
    6.680131188771972e1,
    -1.328068155288572e1,
  ];
  const c = [
    -7.784894002430293e-3,
    -3.223964580411365e-1,
    -2.400758277161838,
    -2.549732539343734,
    4.374664141464968,
    2.938163982698783,
  ];
  const d = [
    7.784695709041462e-3,
    3.224671290700398e-1,
    2.445134137142996,
    3.754408661907416,
  ];

  const pLow = 0.02425;
  const pHigh = 1 - pLow;

  if (p < pLow) {
    const q = Math.sqrt(-2 * Math.log(p));
    return (
      (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
      ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
    );
  }
  if (p <= pHigh) {
    const q = p - 0.5;
    const r = q * q;
    return (
      ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) /
      (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1)
    );
  }
  const q = Math.sqrt(-2 * Math.log(1 - p));
  return -(
    (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
    ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
  );
}

export function classifyIqBand(iq15: number): IqBandMeta {
  for (const band of IQ_CLASSIFICATION_CONSTANTS.bands) {
    if (iq15 >= band.minIq15Inclusive && iq15 < band.maxIq15Exclusive) {
      return band;
    }
  }
  return IQ_CLASSIFICATION_CONSTANTS.bands[3];
}

export interface IqScenarioInput {
  inputMode: IqConverterInputMode;
  inputValue: number;
  scaleOption: IqScaleOption;
  customMean: number;
  customSd: number;
  reliability: number;
  useCustomSem: boolean;
  customSem: number;
  yearsSinceNormed: number;
  flynnPointsPerDecade: number;
}

export type IqValidationErrorCode =
  | "invalidInput"
  | "invalidPercentile"
  | "invalidScaleSd"
  | "invalidReliability"
  | "invalidSem";

export interface BellCurvePoint {
  iq: number;
  z: number;
  densityPct: number;
}

export interface IqConversionResult {
  ok: boolean;
  errors: IqValidationErrorCode[];
  iqOutOfBoundsWarning: boolean;
  selectedSd: number;
  rawIqOnSelectedScale: number;
  iqSelectedScale: number;
  flynnAdjustmentPoints: number;
  iq15: number;
  iq16: number;
  iq24: number;
  z: number;
  percentile: number;
  upperTailRarity: number;
  lowerTailRarity: number;
  tScore: number;
  stanine: number;
  sten: number;
  scaledScore: number;
  customScore: number;
  sem: number;
  ci95Low: number;
  ci95High: number;
  bandId: IqClassificationBandId;
  bandRange: string;
  bandSharePct: string;
  bandColor: string;
  bellCurve: BellCurvePoint[];
}

export function createDefaultIqScenarioA(): IqScenarioInput {
  return {
    inputMode: "iq",
    inputValue: 115,
    scaleOption: "15",
    customMean: 500,
    customSd: 100,
    reliability: 0.95,
    useCustomSem: false,
    customSem: 3,
    yearsSinceNormed: 0,
    flynnPointsPerDecade: 3,
  };
}

export function createDefaultIqScenarioB(): IqScenarioInput {
  return {
    inputMode: "iq",
    inputValue: 130,
    scaleOption: "16",
    customMean: 500,
    customSd: 100,
    reliability: 0.95,
    useCustomSem: false,
    customSem: 3,
    yearsSinceNormed: 0,
    flynnPointsPerDecade: 3,
  };
}

export function calculateIqConversion(input: IqScenarioInput): IqConversionResult {
  const errors: IqValidationErrorCode[] = [];
  const selectedSd = Number(input.scaleOption);

  if (!Number.isFinite(input.inputValue)) errors.push("invalidInput");
  if (
    !Number.isFinite(input.customSd) ||
    input.customSd < IQ_ESTIMATOR_LIMITS.minSd ||
    input.customSd > IQ_ESTIMATOR_LIMITS.maxSd * 10
  ) {
    errors.push("invalidScaleSd");
  }
  if (!Number.isFinite(input.customMean)) errors.push("invalidInput");

  if (input.inputMode === "percentile") {
    if (
      !Number.isFinite(input.inputValue) ||
      input.inputValue < IQ_ESTIMATOR_LIMITS.minPercentile ||
      input.inputValue > IQ_ESTIMATOR_LIMITS.maxPercentile
    ) {
      errors.push("invalidPercentile");
    }
  }

  if (
    !Number.isFinite(input.reliability) ||
    input.reliability <= 0 ||
    input.reliability >= 1
  ) {
    errors.push("invalidReliability");
  }

  if (
    input.useCustomSem &&
    (!Number.isFinite(input.customSem) ||
      input.customSem < IQ_ESTIMATOR_LIMITS.minSem ||
      input.customSem > IQ_ESTIMATOR_LIMITS.maxSem)
  ) {
    errors.push("invalidSem");
  }

  if (errors.length > 0) {
    return {
      ok: false,
      errors,
      iqOutOfBoundsWarning: false,
      selectedSd,
      rawIqOnSelectedScale: 100,
      iqSelectedScale: 100,
      flynnAdjustmentPoints: 0,
      iq15: 100,
      iq16: 100,
      iq24: 100,
      z: 0,
      percentile: 50,
      upperTailRarity: 2,
      lowerTailRarity: 2,
      tScore: 50,
      stanine: 5,
      sten: 5,
      scaledScore: 10,
      customScore: input.customMean || 500,
      sem: 3,
      ci95Low: 94.1,
      ci95High: 105.9,
      bandId: "band90_109",
      bandRange: "90–109",
      bandSharePct: "~49.5%",
      bandColor: "#0ea5e9",
      bellCurve: [],
    };
  }

  let zRaw = 0;
  switch (input.inputMode) {
    case "iq":
      zRaw = (input.inputValue - 100) / selectedSd;
      break;
    case "z":
      zRaw = input.inputValue;
      break;
    case "percentile":
      zRaw = inverseNormalCdf(input.inputValue / 100);
      break;
    case "tScore":
      zRaw = (input.inputValue - 50) / 10;
      break;
    case "stanine":
      zRaw = (input.inputValue - 5) / 2;
      break;
    case "sten":
      zRaw = (input.inputValue - 5.5) / 2;
      break;
    case "scaled":
      zRaw = (input.inputValue - 10) / 3;
      break;
    case "custom":
      zRaw = (input.inputValue - input.customMean) / input.customSd;
      break;
  }

  const rawIqOnSelectedScale = 100 + selectedSd * zRaw;
  const safeYears = Math.max(0, Math.min(IQ_ESTIMATOR_LIMITS.maxNormYears, input.yearsSinceNormed || 0));
  const safeFlynnRate = Math.max(0, Math.min(10, input.flynnPointsPerDecade || 0));
  const flynnAdjustmentPoints = (safeYears / 10) * safeFlynnRate;

  // Apply optional norm-age adjustment onto IQ scale if user entered norm years > 0
  const iqSelectedScale = rawIqOnSelectedScale - flynnAdjustmentPoints;
  const z = (iqSelectedScale - 100) / selectedSd;

  const iq15 = 100 + 15 * z;
  const iq16 = 100 + 16 * z;
  const iq24 = 100 + 24 * z;
  const percentile = normalCdf(z) * 100;
  const p = Math.min(0.9999999, Math.max(0.0000001, normalCdf(z)));
  const upperTailRarity = 1 / (1 - p);
  const lowerTailRarity = 1 / p;

  const tScore = 50 + 10 * z;
  const stanine = Math.max(1, Math.min(9, Math.round(5 + 2 * z)));
  const sten = Math.max(1, Math.min(10, Math.round(5.5 + 2 * z)));
  const scaledScore = 10 + 3 * z;
  const customScore = input.customMean + input.customSd * z;

  const sem = input.useCustomSem
    ? input.customSem
    : selectedSd * Math.sqrt(1 - input.reliability);
  const ci95Low = iqSelectedScale - 1.96 * sem;
  const ci95High = iqSelectedScale + 1.96 * sem;

  const iqOutOfBoundsWarning =
    iq15 < IQ_ESTIMATOR_LIMITS.minIq || iq15 > IQ_ESTIMATOR_LIMITS.maxIq;

  const band = classifyIqBand(iq15);

  // Build smooth bell curve over z in [-3.8, 3.8] with 77 points
  const bellCurve: BellCurvePoint[] = [];
  for (let i = 0; i <= 76; i++) {
    const zi = -3.8 + (i / 76) * 7.6;
    const iqi = 100 + selectedSd * zi;
    bellCurve.push({
      iq: Math.round(iqi * 10) / 10,
      z: Math.round(zi * 100) / 100,
      densityPct: normalPdf(zi) * 100,
    });
  }

  return {
    ok: true,
    errors: [],
    iqOutOfBoundsWarning,
    selectedSd,
    rawIqOnSelectedScale,
    iqSelectedScale,
    flynnAdjustmentPoints,
    iq15,
    iq16,
    iq24,
    z,
    percentile,
    upperTailRarity,
    lowerTailRarity,
    tScore,
    stanine,
    sten,
    scaledScore,
    customScore,
    sem,
    ci95Low,
    ci95High,
    bandId: band.id,
    bandRange: band.rangeLabel,
    bandSharePct: band.approxSharePct,
    bandColor: band.color,
    bellCurve,
  };
}

/** Deterministic Mulberry32 PRNG for reproducible quiz seeds ("retake" / "share seed"). */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface ShuffledQuizItem extends QuizQuestionMeta {
  shuffledOptions: string[];
}

export function buildShuffledQuiz(seed: number): ShuffledQuizItem[] {
  const rng = mulberry32(seed);
  const items = [...IQ_QUIZ_BANK];
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items.map((item) => {
    const opts = [...item.optionIds];
    for (let i = opts.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [opts[i], opts[j]] = [opts[j], opts[i]];
    }
    return { ...item, shuffledOptions: opts };
  });
}

export interface QuizDomainStat {
  domain: QuizDomainId;
  correct: number;
  total: number;
  pct: number;
}

export interface IqQuizScoreResult {
  totalQuestions: number;
  answeredCount: number;
  correctCount: number;
  rawPct: number;
  weightedScore: number;
  maxWeightedScore: number;
  weightedPct: number;
  pseudoZ: number;
  relativePercentile: number;
  estimatedCenterIq: number;
  rangeLow: number;
  rangeHigh: number;
  semUsed: number;
  elapsedSeconds: number;
  domainBreakdown: QuizDomainStat[];
}

export function scoreIqQuiz(
  items: readonly QuizQuestionMeta[],
  answers: Record<string, string>,
  pseudoMeanPct: number = IQ_ESTIMATOR_LIMITS.defaultPseudoNormMeanPct,
  pseudoSdPct: number = IQ_ESTIMATOR_LIMITS.defaultPseudoNormSdPct,
  quizSem: number = IQ_ESTIMATOR_LIMITS.defaultQuizSem,
  elapsedSeconds: number = 0
): IqQuizScoreResult {
  const safeMean = Number.isFinite(pseudoMeanPct) ? Math.min(95, Math.max(5, pseudoMeanPct)) : 60;
  const safeSd = Number.isFinite(pseudoSdPct) ? Math.min(50, Math.max(5, pseudoSdPct)) : 20;
  const safeSem = Number.isFinite(quizSem) ? Math.min(25, Math.max(5, quizSem)) : 10;

  let answeredCount = 0;
  let correctCount = 0;
  let weightedScore = 0;
  let maxWeightedScore = 0;

  const domainMap: Record<QuizDomainId, { correct: number; total: number }> = {
    numberSeries: { correct: 0, total: 0 },
    matrixPattern: { correct: 0, total: 0 },
    spatial: { correct: 0, total: 0 },
    arithmetic: { correct: 0, total: 0 },
    logicAnalogy: { correct: 0, total: 0 },
  };

  for (const item of items) {
    maxWeightedScore += item.difficulty;
    domainMap[item.domain].total += 1;
    const chosen = answers[item.id];
    if (chosen) {
      answeredCount += 1;
      if (chosen === item.correctOptionId) {
        correctCount += 1;
        weightedScore += item.difficulty;
        domainMap[item.domain].correct += 1;
      }
    }
  }

  const totalQuestions = items.length;
  const rawPct = totalQuestions > 0 ? (correctCount / totalQuestions) * 100 : 0;
  const weightedPct = maxWeightedScore > 0 ? (weightedScore / maxWeightedScore) * 100 : 0;
  const pseudoZ = (weightedPct - safeMean) / safeSd;
  const relativePercentile = normalCdf(pseudoZ) * 100;
  const estimatedCenterIq = Math.round(100 + 15 * pseudoZ);

  const rangeLow = Math.max(55, Math.round(estimatedCenterIq - safeSem));
  const rangeHigh = Math.min(155, Math.round(estimatedCenterIq + safeSem));

  const domainBreakdown = (Object.keys(domainMap) as QuizDomainId[]).map((domain) => {
    const stat = domainMap[domain];
    return {
      domain,
      correct: stat.correct,
      total: stat.total,
      pct: stat.total > 0 ? (stat.correct / stat.total) * 100 : 0,
    };
  });

  return {
    totalQuestions,
    answeredCount,
    correctCount,
    rawPct,
    weightedScore,
    maxWeightedScore,
    weightedPct,
    pseudoZ,
    relativePercentile,
    estimatedCenterIq,
    rangeLow,
    rangeHigh,
    semUsed: safeSem,
    elapsedSeconds,
    domainBreakdown,
  };
}
