import {
  STATS_LIMITS,
  type BinRule,
  type NormalQueryType,
  type QuantileMethod,
  type StatsInputFormat,
  type StatsVarianceMode,
  type TailAlternative,
  type TwoSampleTestType,
} from "@/lib/expansion/statsConfig";

export interface StatsParseResult {
  format: StatsInputFormat;
  x: number[];
  y: number[];
  weights: number[];
  invalidTokens: string[];
  invalidCount: number;
  truncated: boolean;
  pairMismatch: boolean;
}

export interface DeviationWorkRow {
  index: number;
  x: number;
  deviation: number;
  sqDeviation: number;
}

export interface DescriptiveStatsResult {
  n: number;
  totalWeight: number;
  sum: number;
  min: number;
  max: number;
  range: number;
  mean: number;
  geometricMean: number | null;
  geometricNote: "nonPositive" | "weightedUnsupported" | null;
  harmonicMean: number | null;
  harmonicNote: "nonPositive" | "weightedUnsupported" | null;
  median: number;
  modes: number[];
  modeFreq: number;
  trimmedMean: number;
  sampleVariance: number;
  sampleSd: number;
  popVariance: number;
  popSd: number;
  activeVariance: number;
  activeSd: number;
  standardError: number;
  cvPct: number | null;
  madMean: number;
  madMedian: number;
  skewness: number | null;
  excessKurtosis: number | null;
  q1: number;
  q3: number;
  iqr: number;
  customPercentileVal: number;
  lowerFence: number;
  upperFence: number;
  iqrOutliers: number[];
  zOutliers: number[];
  deviationsTable: DeviationWorkRow[];
}

export interface CiResult {
  levelPct: number;
  df: number | null;
  critical: number;
  margin: number;
  lower: number;
  upper: number;
  mode: "t" | "z";
}

export interface OneSampleTResult {
  ok: boolean;
  errorCode?: "needTwo" | "zeroVariance";
  tStat: number;
  df: number;
  pValue: number;
  cohenD: number;
  ciLower: number;
  ciUpper: number;
}

export interface TwoSampleTResult {
  ok: boolean;
  errorCode?: "needTwoPerGroup" | "zeroVariance" | "unequalLength" | "noTwoCols";
  testType: TwoSampleTestType;
  tStat: number;
  df: number;
  pValue: number;
  diffMean: number;
  seDiff: number;
  ciLower: number;
  ciUpper: number;
  cohenD: number;
  hedgesG: number;
  fStat: number | null;
  fPValue: number | null;
}

export interface NormalToolResult {
  ok: boolean;
  prob: number;
  invX: number | null;
  zLow: number;
  zHigh: number | null;
  curvePoints: { x: number; y: number }[];
  shadeFrom: number;
  shadeTo: number;
}

export interface LinearRegressionResult {
  ok: boolean;
  errorCode?: "needThree" | "constantX" | "unequalLength";
  n: number;
  b0: number;
  b1: number;
  pearsonR: number;
  rSquared: number;
  adjRSquared: number;
  seEstimate: number;
  slopeSe: number;
  slopeT: number;
  slopeP: number;
  slopeCiLow: number;
  slopeCiHigh: number;
  spearmanRho: number | null;
  predictedY: number;
  predMeanCiLow: number;
  predMeanCiHigh: number;
  predObsPiLow: number;
  predObsPiHigh: number;
  scatterPoints: { x: number; y: number }[];
  linePoints: { x: number; y: number }[];
  residuals: { x: number; y: number }[];
}

export interface ChiSquareGofResult {
  ok: boolean;
  errorCode?: "mismatch" | "needTwo" | "badExpected";
  chi2: number;
  df: number;
  pValue: number;
}

export interface HistogramBin {
  label: string;
  start: number;
  end: number;
  mid: number;
  count: number;
  normalExpected: number;
}

export interface StatsScenarioInput {
  rawData: string;
  inputFormat: StatsInputFormat;
  varianceMode: StatsVarianceMode;
  trimPct: number;
  quantileMethod: QuantileMethod;
  customPercentile: number;
  binRule: BinRule;
  manualBins: number;
  ciLevelPct: number;
  ciUseKnownSigma: boolean;
  knownSigma: number;
  mu0: number;
  tTestAlt: TailAlternative;
  twoSampleType: TwoSampleTestType;
  normalMean: number;
  normalSd: number;
  normalQueryType: NormalQueryType;
  normalX1: number;
  normalX2: number;
  normalProb: number;
  predictX: number;
  chiObsRaw: string;
  chiExpRaw: string;
}

export interface StatsWorkbenchResult {
  parse: StatsParseResult;
  desc: DescriptiveStatsResult | null;
  ci: CiResult | null;
  oneSampleT: OneSampleTResult | null;
  twoSampleT: TwoSampleTResult | null;
  normalTool: NormalToolResult;
  regression: LinearRegressionResult | null;
  chiGof: ChiSquareGofResult | null;
  histogram: HistogramBin[];
  discreteFreq: { label: string; count: number }[];
}

// =========================================================================
// Digit normalization & parsing
// =========================================================================
const DIGIT_MAP: Record<string, string> = {
  "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4",
  "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9",
  "۰": "0", "۱": "1", "۲": "2", "۳": "3", "۴": "4",
  "۵": "5", "۶": "6", "۷": "7", "۸": "8", "۹": "9",
  "०": "0", "१": "1", "२": "2", "३": "3", "४": "4",
  "५": "5", "६": "6", "७": "7", "८": "8", "९": "9",
  "০": "0", "১": "1", "২": "2", "৩": "3", "৪": "4",
  "৫": "5", "৬": "6", "৭": "7", "৮": "8", "৯": "9",
  "٫": ".", "٬": "", "،": ",", "؛": ";", "−": "-", "–": "-",
};

export function normalizeNumericText(raw: string): string {
  let out = "";
  for (const ch of raw) {
    out += ch in DIGIT_MAP ? DIGIT_MAP[ch] : ch;
  }
  return out;
}

function parseSingleToken(tok: string): number | null {
  const s = tok.trim();
  if (!s) return null;
  // Support European decimal comma like "12,5" when passed as an isolated token
  const normalized = /^-?\d+,\d+$/.test(s) ? s.replace(",", ".") : s;
  const n = Number(normalized);
  return Number.isFinite(n) ? n : null;
}

/**
 * Parse raw stats text into 1-col, 2-col, frequency, or weighted vectors.
 * Enforces 100,000 limit cleanly and tracks ignored invalid tokens.
 */
export function parseStatsData(rawText: string, format: StatsInputFormat): StatsParseResult {
  const normalized = normalizeNumericText(rawText);
  const invalidTokens: string[] = [];
  let invalidCount = 0;
  let truncated = false;
  let pairMismatch = false;

  const pushInvalid = (tok: string) => {
    invalidCount++;
    if (invalidTokens.length < STATS_LIMITS.maxInvalidTokensShow) {
      invalidTokens.push(tok);
    }
  };

  if (format === "single") {
    // Detect whether commas are list separators vs European decimal commas (e.g. "12,5 18,2" or "12,5; 18,2")
    const hasSemicolonOrTab = /[;\t]/.test(normalized);
    const hasDecimalCommaPairs = /^-?\d+,\d+(?:[\s;\t\r\n]+-?\d+,\d+)+$/.test(normalized.trim());
    const hasCommaSep =
      /,(?:\s|$)/.test(normalized) ||
      (!hasSemicolonOrTab && !hasDecimalCommaPairs && (normalized.match(/,/g)?.length ?? 0) >= 2);
    const rawTokens = normalized
      .split(hasCommaSep ? /[,\s;\t\r\n]+/ : /[\s;\t\r\n]+/)
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    const x: number[] = [];
    for (const tok of rawTokens) {
      if (x.length >= STATS_LIMITS.maxValues) {
        truncated = true;
        break;
      }
      const val = parseSingleToken(tok);
      if (val === null) pushInvalid(tok);
      else x.push(val);
    }
    return { format, x, y: [], weights: [], invalidTokens, invalidCount, truncated, pairMismatch };
  }

  // Two-column, frequency, or weighted line parsing
  const lines = normalized
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const x: number[] = [];
  const y: number[] = [];
  const weights: number[] = [];

  for (const line of lines) {
    const parts = line.split(/[,\t;\s]+/).filter((p) => p.length > 0);
    if (parts.length < 2) {
      if (parts.length === 1) {
        pairMismatch = true;
        pushInvalid(parts[0]);
      }
      continue;
    }
    const v1 = parseSingleToken(parts[0]);
    const v2 = parseSingleToken(parts[1]);
    if (v1 === null || v2 === null) {
      pushInvalid(line);
      continue;
    }

    if (format === "twoCol") {
      if (x.length >= STATS_LIMITS.maxValues) {
        truncated = true;
        break;
      }
      x.push(v1);
      y.push(v2);
    } else if (format === "weighted") {
      if (v2 < 0) {
        pushInvalid(line);
        continue;
      }
      if (x.length >= STATS_LIMITS.maxValues) {
        truncated = true;
        break;
      }
      x.push(v1);
      weights.push(v2);
    } else {
      // Frequency table: expand integer counts cleanly up to cap
      const freq = Math.round(v2);
      if (freq <= 0) {
        pushInvalid(line);
        continue;
      }
      for (let k = 0; k < freq; k++) {
        if (x.length >= STATS_LIMITS.maxValues) {
          truncated = true;
          break;
        }
        x.push(v1);
      }
      if (truncated) break;
    }
  }

  return { format, x, y, weights, invalidTokens, invalidCount, truncated, pairMismatch };
}

// =========================================================================
// In-house high-accuracy statistical distributions (Acklam, Cody erfc, Beta, Gamma)
// =========================================================================

/** Complementary error function erfc(x) using Cody's rational approximation (~1e-15 accuracy) */
function erfcCody(x: number): number {
  const absX = Math.abs(x);
  if (absX > 38) return x > 0 ? 0 : 2;

  const ysq = x * x;
  let result: number;

  if (absX <= 0.46875) {
    const a = [3.1611237438705656, 113.86415415105016, 377.485237685302, 3209.3775891384695, 0.18577770618460315];
    const b = [23.60129095234412, 244.02463793444417, 1282.6165260773723, 2844.236833439171];
    let xnum = a[4] * ysq;
    let xden = ysq;
    for (let i = 0; i < 3; i++) {
      xnum = (xnum + a[i]) * ysq;
      xden = (xden + b[i]) * ysq;
    }
    const erf = (x * (xnum + a[3])) / (xden + b[3]);
    result = 1 - erf;
    return result;
  } else if (absX <= 4.0) {
    const c = [
      0.5641884969886701, 8.883149794388376, 66.11919063714163, 298.63513819740013,
      881.9522212417691, 1712.0476126340706, 2051.0783778260715, 1230.3393547979972,
      2.1531153547440385e-8,
    ];
    const d = [
      15.744926110709835, 117.6939508913125, 537.1811018620099, 1621.3895745666902,
      3290.7992357334596, 4362.619090143247, 3439.3676741437216, 1230.3385114722854,
    ];
    let xnum = c[8] * absX;
    let xden = absX;
    for (let i = 0; i < 7; i++) {
      xnum = (xnum + c[i]) * absX;
      xden = (xden + d[i]) * absX;
    }
    result = ((xnum + c[7]) / (xden + d[7])) * Math.exp(-ysq);
  } else {
    const p = [0.30532663496123234, 0.36034489994980444, 0.12578172611122925, 0.016083785148742277, 6.587491615298378e-4, 0.016315387137302098];
    const q = [2.5685201922898222, 1.8729528499234604, 0.5279051029514284, 0.06051834131244132, 0.0023352049762686918];
    const y2inv = 1 / ysq;
    let xnum = p[5] * y2inv;
    let xden = y2inv;
    for (let i = 0; i < 4; i++) {
      xnum = (xnum + p[i]) * y2inv;
      xden = (xden + q[i]) * y2inv;
    }
    result = (y2inv * (xnum + p[4])) / (xden + q[4]);
    result = (Math.SQRT1_2 / Math.sqrt(Math.PI * 2) * 2 / absX - result / absX) * Math.exp(-ysq);
    // Clean exact high-tail formula:
    result = (1 / Math.sqrt(Math.PI) - result) / absX * Math.exp(-ysq);
  }

  return x < 0 ? 2 - result : result;
}

export function normalPdf(z: number): number {
  return Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
}

/** Standard normal CDF Phi(z) */
export function normalCdf(z: number): number {
  if (!Number.isFinite(z)) return z > 0 ? 1 : 0;
  return 0.5 * erfcCody(-z * Math.SQRT1_2);
}

/** Inverse Standard Normal CDF (Acklam rational approximation + Halley step) */
export function normalInv(p: number): number {
  if (p <= 0 || p >= 1 || !Number.isFinite(p)) return NaN;
  const a = [
    -3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2,
    1.383577518672690e2, -3.066479806614716e1, 2.506628277459239,
  ];
  const b = [
    -5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2,
    6.680131188771972e1, -1.328068155288572e1,
  ];
  const c = [
    -7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838,
    -2.549732539343734, 4.374664141464968, 2.938163982698783,
  ];
  const d = [
    7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996, 3.754408661907416,
  ];
  const pLow = 0.02425;
  const pHigh = 1 - pLow;
  let x: number;
  if (p < pLow) {
    const q = Math.sqrt(-2 * Math.log(p));
    x =
      (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
      ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  } else if (p <= pHigh) {
    const q = p - 0.5;
    const r = q * q;
    x =
      ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) /
      (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  } else {
    const q = Math.sqrt(-2 * Math.log(1 - p));
    x =
      -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
      ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  // Halley refinement to full double precision
  const err = normalCdf(x) - p;
  const u = (err * Math.sqrt(2 * Math.PI)) * Math.exp(0.5 * x * x);
  x = x - u / (1 + (x * u) / 2);
  return x;
}

/** Log-Gamma via Lanczos approximation */
function lgamma(z: number): number {
  const p = [
    676.5203681218851, -1259.1392167224028, 771.32342877765313,
    -176.61502916214059, 12.507343278686905, -0.13857109526572012,
    9.9843695780195716e-6, 1.5056327351493116e-7,
  ];
  if (z < 0.5) {
    return Math.log(Math.PI / Math.sin(Math.PI * z)) - lgamma(1 - z);
  }
  const zz = z - 1;
  let x = 0.99999999999980993;
  for (let i = 0; i < p.length; i++) {
    x += p[i] / (zz + i + 1);
  }
  const t = zz + 7.5;
  return 0.5 * Math.log(2 * Math.PI) + (zz + 0.5) * Math.log(t) - t + Math.log(x);
}

/** Continued fraction for regularized incomplete beta I_x(a, b) */
function betacf(a: number, b: number, x: number): number {
  const MAXIT = 200;
  const EPS = 3e-14;
  const FPMIN = 1e-300;
  const qab = a + b;
  const qap = a + 1;
  const qam = a - 1;
  let c = 1;
  let d = 1 - (qab * x) / qap;
  if (Math.abs(d) < FPMIN) d = FPMIN;
  d = 1 / d;
  let h = d;
  for (let m = 1; m <= MAXIT; m++) {
    const m2 = 2 * m;
    let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1 + aa / c;
    if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    h *= d * c;
    aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1 + aa / c;
    if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < EPS) break;
  }
  return h;
}

export function betainc(x: number, a: number, b: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
  if (x < (a + 1) / (a + b + 2)) {
    return (bt * betacf(a, b, x)) / a;
  }
  return 1 - (bt * betacf(b, a, 1 - x)) / b;
}

/** Student's t CDF P(T <= t) for df > 0 */
export function tCdf(t: number, df: number): number {
  if (!Number.isFinite(t) || df <= 0) return NaN;
  if (t === 0) return 0.5;
  const x = df / (df + t * t);
  const halfI = 0.5 * betainc(x, df / 2, 0.5);
  return t > 0 ? 1 - halfI : halfI;
}

/** Inverse Student's t CDF t_{p, df} via Cornish-Fisher guess + Newton/Bisection */
export function tInv(p: number, df: number): number {
  if (p <= 0 || p >= 1 || df <= 0) return NaN;
  if (Math.abs(p - 0.5) < 1e-15) return 0;
  if (df > 1e6) return normalInv(p);
  if (df === 1) return Math.tan(Math.PI * (p - 0.5));

  const sign = p < 0.5 ? -1 : 1;
  const pp = p < 0.5 ? 1 - p : p;

  // Cornish-Fisher approximation for initial bracket
  const z = normalInv(pp);
  let guess =
    z +
    (z ** 3 + z) / (4 * df) +
    (5 * z ** 5 + 16 * z ** 3 + 3 * z) / (96 * df * df);

  // Bracket and bisection/Newton hybrid
  let lo = Math.max(0, guess * 0.5 - 1);
  let hi = Math.max(guess * 2 + 2, 10);
  while (tCdf(hi, df) < pp && hi < 1e6) hi *= 2;

  let cur = Math.min(hi, Math.max(lo, guess));
  for (let i = 0; i < 60; i++) {
    const f = tCdf(cur, df) - pp;
    if (Math.abs(f) < 1e-13) break;
    if (f < 0) lo = cur;
    else hi = cur;
    // t PDF
    const pdf =
      Math.exp(lgamma((df + 1) / 2) - lgamma(df / 2)) /
      (Math.sqrt(df * Math.PI) * Math.pow(1 + (cur * cur) / df, (df + 1) / 2));
    const next = pdf > 1e-14 ? cur - f / pdf : (lo + hi) / 2;
    cur = next > lo && next < hi ? next : (lo + hi) / 2;
  }
  return sign * cur;
}

/** Upper-tail F distribution p-value P(F >= f) */
export function fPValue(f: number, d1: number, d2: number): number {
  if (f <= 0 || d1 <= 0 || d2 <= 0) return 1;
  const x = d2 / (d2 + d1 * f);
  return betainc(x, d2 / 2, d1 / 2);
}

/** Upper regularized incomplete gamma Q(a, x) = 1 - P(a, x) for Chi-square upper-tail */
function gammaincQ(a: number, x: number): number {
  if (x <= 0) return 1;
  const gln = lgamma(a);
  if (x < a + 1) {
    // Series representation for P(a, x)
    let ap = a;
    let sum = 1 / a;
    let del = sum;
    for (let n = 1; n <= 300; n++) {
      ap += 1;
      del *= x / ap;
      sum += del;
      if (Math.abs(del) < Math.abs(sum) * 3e-14) break;
    }
    const p = sum * Math.exp(-x + a * Math.log(x) - gln);
    return Math.max(0, Math.min(1, 1 - p));
  }
  // Continued fraction for Q(a, x)
  const FPMIN = 1e-300;
  let b = x + 1 - a;
  let c = 1 / FPMIN;
  let d = 1 / b;
  let h = d;
  for (let i = 1; i <= 300; i++) {
    const an = -i * (i - a);
    b += 2;
    d = an * d + b;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    c = b + an / c;
    if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < 3e-14) break;
  }
  return Math.max(0, Math.min(1, Math.exp(-x + a * Math.log(x) - gln) * h));
}

export function chiSquarePValue(chi2: number, df: number): number {
  if (chi2 <= 0 || df <= 0) return 1;
  return gammaincQ(df / 2, chi2 / 2);
}

// =========================================================================
// Quantile helpers
// =========================================================================
function medianOfSorted(arr: readonly number[]): number {
  const n = arr.length;
  if (n === 0) return NaN;
  const mid = Math.floor(n / 2);
  return n % 2 === 1 ? arr[mid] : (arr[mid - 1] + arr[mid]) / 2;
}

export function computeQuantile(sorted: readonly number[], p: number, method: QuantileMethod): number {
  const n = sorted.length;
  if (n === 0) return NaN;
  if (n === 1) return sorted[0];

  const clampedP = Math.max(0, Math.min(1, p));
  if (method === "tukey" && (Math.abs(clampedP - 0.25) < 1e-6 || Math.abs(clampedP - 0.5) < 1e-6 || Math.abs(clampedP - 0.75) < 1e-6)) {
    if (Math.abs(clampedP - 0.5) < 1e-6) return medianOfSorted(sorted);
    const mid = Math.floor(n / 2);
    const lower = sorted.slice(0, mid);
    const upper = n % 2 === 1 ? sorted.slice(mid + 1) : sorted.slice(mid);
    return clampedP < 0.5 ? medianOfSorted(lower) : medianOfSorted(upper);
  }

  if (method === "exclusive") {
    const h = (n + 1) * clampedP - 1;
    if (h <= 0) return sorted[0];
    if (h >= n - 1) return sorted[n - 1];
    const lo = Math.floor(h);
    const frac = h - lo;
    return sorted[lo] + frac * (sorted[lo + 1] - sorted[lo]);
  }

  // Default: linear interpolation inclusive (Excel PERCENTILE.INC / R type 7)
  const h = (n - 1) * clampedP;
  const lo = Math.floor(h);
  const hi = Math.min(n - 1, lo + 1);
  const frac = h - lo;
  return sorted[lo] + frac * (sorted[hi] - sorted[lo]);
}

// =========================================================================
// Descriptive statistics (Welford + mean-centered two-pass for stability)
// =========================================================================
export function computeDescriptiveStats(
  x: readonly number[],
  weights: readonly number[],
  varianceMode: StatsVarianceMode,
  trimPct: number,
  quantileMethod: QuantileMethod,
  customPercentile: number
): DescriptiveStatsResult | null {
  const n = x.length;
  if (n === 0) return null;

  const isWeighted = weights.length === n && weights.some((w) => w !== 1);
  const sorted = [...x].sort((a, b) => a - b);
  const min = sorted[0];
  const max = sorted[n - 1];
  const range = max - min;

  // Welford online pass for weighted/unweighted mean & variance stability
  let sum = 0;
  let wSum = 0;
  let mean = 0;
  let m2 = 0;

  if (!isWeighted) {
    for (let i = 0; i < n; i++) {
      const val = x[i];
      sum += val;
      const delta = val - mean;
      mean += delta / (i + 1);
      const delta2 = val - mean;
      m2 += delta * delta2;
    }
    wSum = n;
  } else {
    for (let i = 0; i < n; i++) {
      const w = Math.max(0, weights[i]);
      if (w === 0) continue;
      sum += x[i] * w;
      wSum += w;
    }
    mean = wSum > 0 ? sum / wSum : 0;
    for (let i = 0; i < n; i++) {
      const w = Math.max(0, weights[i]);
      if (w > 0) {
        const d = x[i] - mean;
        m2 += w * d * d;
      }
    }
  }

  // Exact mean-centered moments for M2/M3/M4 (guarantees stability for e.g. [1e9+4, 1e9+7...])
  let sumD2 = 0;
  let sumD3 = 0;
  let sumD4 = 0;
  if (!isWeighted) {
    for (let i = 0; i < n; i++) {
      const d = x[i] - mean;
      const d2 = d * d;
      sumD2 += d2;
      sumD3 += d2 * d;
      sumD4 += d2 * d2;
    }
  } else {
    sumD2 = m2;
  }

  const popVariance = wSum > 0 ? sumD2 / wSum : 0;
  const sampleVariance = !isWeighted ? (n > 1 ? sumD2 / (n - 1) : 0) : wSum > 1 ? sumD2 / (wSum - 1) : 0;
  const popSd = Math.sqrt(Math.max(0, popVariance));
  const sampleSd = Math.sqrt(Math.max(0, sampleVariance));
  const activeVariance = varianceMode === "population" ? popVariance : sampleVariance;
  const activeSd = varianceMode === "population" ? popSd : sampleSd;
  const standardError = wSum > 0 ? activeSd / Math.sqrt(isWeighted ? wSum : n) : 0;
  const cvPct = Math.abs(mean) > 1e-12 ? (activeSd / Math.abs(mean)) * 100 : null;

  // Geometric & harmonic means
  let geometricMean: number | null = null;
  let geometricNote: DescriptiveStatsResult["geometricNote"] = null;
  let harmonicMean: number | null = null;
  let harmonicNote: DescriptiveStatsResult["harmonicNote"] = null;

  if (isWeighted) {
    geometricNote = "weightedUnsupported";
    harmonicNote = "weightedUnsupported";
  } else if (min <= 0) {
    geometricNote = "nonPositive";
    harmonicNote = "nonPositive";
  } else {
    let logSum = 0;
    let invSum = 0;
    for (let i = 0; i < n; i++) {
      logSum += Math.log(x[i]);
      invSum += 1 / x[i];
    }
    geometricMean = Math.exp(logSum / n);
    harmonicMean = n / invSum;
  }

  // Median & modes (unweighted discrete counts)
  const median = computeQuantile(sorted, 0.5, quantileMethod);
  const counts = new Map<number, number>();
  let maxFreq = 0;
  for (let i = 0; i < n; i++) {
    const c = (counts.get(sorted[i]) ?? 0) + 1;
    counts.set(sorted[i], c);
    if (c > maxFreq) maxFreq = c;
  }
  const modes: number[] = [];
  if (maxFreq > 1) {
    counts.forEach((c, val) => {
      if (c === maxFreq) modes.push(val);
    });
  }

  // Trimmed mean
  const kTrim = Math.min(Math.floor((n - 1) / 2), Math.floor((Math.max(0, Math.min(49, trimPct)) / 100) * n));
  const trimmedSlice = sorted.slice(kTrim, n - kTrim);
  const trimmedMean =
    trimmedSlice.length > 0 ? trimmedSlice.reduce((a, b) => a + b, 0) / trimmedSlice.length : mean;

  // MAD (median absolute deviation from median & mean absolute deviation from mean)
  let absDevMeanSum = 0;
  const absDevMedArr = new Array<number>(n);
  for (let i = 0; i < n; i++) {
    absDevMeanSum += Math.abs(sorted[i] - mean);
    absDevMedArr[i] = Math.abs(sorted[i] - median);
  }
  absDevMedArr.sort((a, b) => a - b);
  const madMean = absDevMeanSum / n;
  const madMedian = medianOfSorted(absDevMedArr);

  // Skewness & excess kurtosis (Fisher-Pearson adjusted G1 / G2 for sample; g1 / g2 for population)
  let skewness: number | null = null;
  let excessKurtosis: number | null = null;
  if (!isWeighted && popSd > 1e-15) {
    if (varianceMode === "population") {
      skewness = sumD3 / n / Math.pow(popSd, 3);
      excessKurtosis = sumD4 / n / Math.pow(popSd, 4) - 3;
    } else {
      if (n >= 3) {
        const g1Raw = sumD3 / n / Math.pow(popSd, 3);
        skewness = (Math.sqrt(n * (n - 1)) / (n - 2)) * g1Raw;
      }
      if (n >= 4) {
        const m4 = sumD4 / n;
        const m2Pop = sumD2 / n;
        const g2Pop = m4 / (m2Pop * m2Pop) - 3;
        excessKurtosis = ((n - 1) / ((n - 2) * (n - 3))) * ((n + 1) * g2Pop + 6);
      }
    }
  }

  // Quantiles & outliers
  const q1 = computeQuantile(sorted, 0.25, quantileMethod);
  const q3 = computeQuantile(sorted, 0.75, quantileMethod);
  const iqr = q3 - q1;
  const customPercentileVal = computeQuantile(sorted, customPercentile / 100, quantileMethod);
  const lowerFence = q1 - 1.5 * iqr;
  const upperFence = q3 + 1.5 * iqr;
  const iqrOutliers = sorted.filter((v) => v < lowerFence || v > upperFence);
  const zOutliers =
    activeSd > 1e-15 ? sorted.filter((v) => Math.abs((v - mean) / activeSd) > 3) : [];

  // Deviations work table for small n <= 20
  const deviationsTable: DeviationWorkRow[] =
    n <= STATS_LIMITS.maxDeviationsWorkRows
      ? x.map((val, idx) => {
          const d = val - mean;
          return { index: idx + 1, x: val, deviation: d, sqDeviation: d * d };
        })
      : [];

  return {
    n,
    totalWeight: wSum,
    sum,
    min,
    max,
    range,
    mean,
    geometricMean,
    geometricNote,
    harmonicMean,
    harmonicNote,
    median,
    modes,
    modeFreq: maxFreq,
    trimmedMean,
    sampleVariance,
    sampleSd,
    popVariance,
    popSd,
    activeVariance,
    activeSd,
    standardError,
    cvPct,
    madMean,
    madMedian,
    skewness,
    excessKurtosis,
    q1,
    q3,
    iqr,
    customPercentileVal,
    lowerFence,
    upperFence,
    iqrOutliers,
    zOutliers,
    deviationsTable,
  };
}

// =========================================================================
// Inferential helpers (Welch, Pooled, Paired, Regression, Normal, Chi-sq)
// =========================================================================
export function computeConfidenceInterval(
  mean: number,
  sampleSd: number,
  n: number,
  levelPct: number,
  useKnownSigma: boolean,
  knownSigma: number
): CiResult | null {
  if (n < 1) return null;
  const clampedLevel = Math.max(50, Math.min(99.9, levelPct));
  const alpha = 1 - clampedLevel / 100;

  if (useKnownSigma && knownSigma > 0) {
    const crit = normalInv(1 - alpha / 2);
    const margin = crit * (knownSigma / Math.sqrt(n));
    return { levelPct: clampedLevel, df: null, critical: crit, margin, lower: mean - margin, upper: mean + margin, mode: "z" };
  }
  if (n < 2) return null;
  const df = n - 1;
  const crit = tInv(1 - alpha / 2, df);
  const margin = crit * (sampleSd / Math.sqrt(n));
  return { levelPct: clampedLevel, df, critical: crit, margin, lower: mean - margin, upper: mean + margin, mode: "t" };
}

export function computeOneSampleTTest(
  mean: number,
  sampleSd: number,
  n: number,
  mu0: number,
  alt: TailAlternative,
  levelPct: number
): OneSampleTResult {
  if (n < 2) {
    return { ok: false, errorCode: "needTwo", tStat: 0, df: 0, pValue: 1, cohenD: 0, ciLower: 0, ciUpper: 0 };
  }
  if (sampleSd <= 1e-15) {
    return { ok: false, errorCode: "zeroVariance", tStat: 0, df: n - 1, pValue: 1, cohenD: 0, ciLower: mean, ciUpper: mean };
  }
  const df = n - 1;
  const se = sampleSd / Math.sqrt(n);
  const tStat = (mean - mu0) / se;
  const pCdf = tCdf(tStat, df);
  const pValue =
    alt === "two-sided"
      ? Math.min(1, 2 * Math.min(pCdf, 1 - pCdf))
      : alt === "greater"
        ? 1 - pCdf
        : pCdf;
  const cohenD = (mean - mu0) / sampleSd;
  const crit = tInv(1 - (1 - Math.max(50, Math.min(99.9, levelPct)) / 100) / 2, df);
  return {
    ok: true,
    tStat,
    df,
    pValue,
    cohenD,
    ciLower: mean - crit * se,
    ciUpper: mean + crit * se,
  };
}

export function computeTwoSampleTest(
  g1: readonly number[],
  g2: readonly number[],
  testType: TwoSampleTestType,
  alt: TailAlternative,
  levelPct: number
): TwoSampleTResult {
  if (g1.length < 2 || g2.length < 2) {
    return {
      ok: false,
      errorCode: "needTwoPerGroup",
      testType,
      tStat: 0,
      df: 0,
      pValue: 1,
      diffMean: 0,
      seDiff: 0,
      ciLower: 0,
      ciUpper: 0,
      cohenD: 0,
      hedgesG: 0,
      fStat: null,
      fPValue: null,
    };
  }

  const alpha = 1 - Math.max(50, Math.min(99.9, levelPct)) / 100;

  if (testType === "paired") {
    if (g1.length !== g2.length) {
      return {
        ok: false,
        errorCode: "unequalLength",
        testType,
        tStat: 0,
        df: 0,
        pValue: 1,
        diffMean: 0,
        seDiff: 0,
        ciLower: 0,
        ciUpper: 0,
        cohenD: 0,
        hedgesG: 0,
        fStat: null,
        fPValue: null,
      };
    }
    const diffs = g1.map((v, i) => v - g2[i]);
    const n = diffs.length;
    const dMean = diffs.reduce((a, b) => a + b, 0) / n;
    const dVar = diffs.reduce((a, b) => a + (b - dMean) ** 2, 0) / (n - 1);
    const dSd = Math.sqrt(dVar);
    if (dSd <= 1e-15) {
      return {
        ok: false,
        errorCode: "zeroVariance",
        testType,
        tStat: 0,
        df: n - 1,
        pValue: 1,
        diffMean: dMean,
        seDiff: 0,
        ciLower: dMean,
        ciUpper: dMean,
        cohenD: 0,
        hedgesG: 0,
        fStat: null,
        fPValue: null,
      };
    }
    const df = n - 1;
    const se = dSd / Math.sqrt(n);
    const tStat = dMean / se;
    const pCdf = tCdf(tStat, df);
    const pValue =
      alt === "two-sided"
        ? Math.min(1, 2 * Math.min(pCdf, 1 - pCdf))
        : alt === "greater"
          ? 1 - pCdf
          : pCdf;
    const crit = tInv(1 - alpha / 2, df);
    const cohenD = dMean / dSd;
    const jFactor = 1 - 3 / (4 * df - 1);
    return {
      ok: true,
      testType,
      tStat,
      df,
      pValue,
      diffMean: dMean,
      seDiff: se,
      ciLower: dMean - crit * se,
      ciUpper: dMean + crit * se,
      cohenD,
      hedgesG: cohenD * jFactor,
      fStat: null,
      fPValue: null,
    };
  }

  const n1 = g1.length;
  const n2 = g2.length;
  const m1 = g1.reduce((a, b) => a + b, 0) / n1;
  const m2 = g2.reduce((a, b) => a + b, 0) / n2;
  const v1 = g1.reduce((a, b) => a + (b - m1) ** 2, 0) / (n1 - 1);
  const v2 = g2.reduce((a, b) => a + (b - m2) ** 2, 0) / (n2 - 1);

  if (v1 <= 1e-15 && v2 <= 1e-15) {
    return {
      ok: false,
      errorCode: "zeroVariance",
      testType,
      tStat: 0,
      df: n1 + n2 - 2,
      pValue: 1,
      diffMean: m1 - m2,
      seDiff: 0,
      ciLower: m1 - m2,
      ciUpper: m1 - m2,
      cohenD: 0,
      hedgesG: 0,
      fStat: null,
      fPValue: null,
    };
  }

  const diffMean = m1 - m2;
  const sPooled = Math.sqrt(((n1 - 1) * v1 + (n2 - 1) * v2) / (n1 + n2 - 2));
  const cohenD = sPooled > 1e-15 ? diffMean / sPooled : 0;
  const jFactor = 1 - 3 / (4 * (n1 + n2 - 2) - 1);
  const hedgesG = cohenD * jFactor;

  let seDiff: number;
  let df: number;
  if (testType === "welch") {
    const a1 = v1 / n1;
    const a2 = v2 / n2;
    seDiff = Math.sqrt(a1 + a2);
    df = (a1 + a2) ** 2 / ((a1 * a1) / (n1 - 1) + (a2 * a2) / (n2 - 1));
  } else {
    seDiff = sPooled * Math.sqrt(1 / n1 + 1 / n2);
    df = n1 + n2 - 2;
  }

  const tStat = seDiff > 1e-15 ? diffMean / seDiff : 0;
  const pCdf = tCdf(tStat, df);
  const pValue =
    alt === "two-sided"
      ? Math.min(1, 2 * Math.min(pCdf, 1 - pCdf))
      : alt === "greater"
        ? 1 - pCdf
        : pCdf;
  const crit = tInv(1 - alpha / 2, df);

  // Two-sided F test for variance ratio
  let fStat: number | null = null;
  let fP: number | null = null;
  if (v1 > 0 && v2 > 0) {
    fStat = v1 / v2;
    const pOne = fStat >= 1 ? fPValue(fStat, n1 - 1, n2 - 1) : fPValue(1 / fStat, n2 - 1, n1 - 1);
    fP = Math.min(1, 2 * pOne);
  }

  return {
    ok: true,
    testType,
    tStat,
    df,
    pValue,
    diffMean,
    seDiff,
    ciLower: diffMean - crit * seDiff,
    ciUpper: diffMean + crit * seDiff,
    cohenD,
    hedgesG,
    fStat,
    fPValue: fP,
  };
}

export function computeLinearRegression(
  x: readonly number[],
  y: readonly number[],
  predictX: number
): LinearRegressionResult {
  if (x.length !== y.length) {
    return {
      ok: false,
      errorCode: "unequalLength",
      n: 0, b0: 0, b1: 0, pearsonR: 0, rSquared: 0, adjRSquared: 0,
      seEstimate: 0, slopeSe: 0, slopeT: 0, slopeP: 1, slopeCiLow: 0, slopeCiHigh: 0,
      spearmanRho: null, predictedY: 0, predMeanCiLow: 0, predMeanCiHigh: 0, predObsPiLow: 0, predObsPiHigh: 0,
      scatterPoints: [], linePoints: [], residuals: [],
    };
  }
  const n = x.length;
  if (n < 3) {
    return {
      ok: false,
      errorCode: "needThree",
      n, b0: 0, b1: 0, pearsonR: 0, rSquared: 0, adjRSquared: 0,
      seEstimate: 0, slopeSe: 0, slopeT: 0, slopeP: 1, slopeCiLow: 0, slopeCiHigh: 0,
      spearmanRho: null, predictedY: 0, predMeanCiLow: 0, predMeanCiHigh: 0, predObsPiLow: 0, predObsPiHigh: 0,
      scatterPoints: [], linePoints: [], residuals: [],
    };
  }

  const xMean = x.reduce((a, b) => a + b, 0) / n;
  const yMean = y.reduce((a, b) => a + b, 0) / n;

  let sxx = 0;
  let syy = 0;
  let sxy = 0;
  for (let i = 0; i < n; i++) {
    const dx = x[i] - xMean;
    const dy = y[i] - yMean;
    sxx += dx * dx;
    syy += dy * dy;
    sxy += dx * dy;
  }

  if (sxx <= 1e-15) {
    return {
      ok: false,
      errorCode: "constantX",
      n, b0: 0, b1: 0, pearsonR: 0, rSquared: 0, adjRSquared: 0,
      seEstimate: 0, slopeSe: 0, slopeT: 0, slopeP: 1, slopeCiLow: 0, slopeCiHigh: 0,
      spearmanRho: null, predictedY: 0, predMeanCiLow: 0, predMeanCiHigh: 0, predObsPiLow: 0, predObsPiHigh: 0,
      scatterPoints: [], linePoints: [], residuals: [],
    };
  }

  const b1 = sxy / sxx;
  const b0 = yMean - b1 * xMean;
  const pearsonR = syy > 1e-15 ? sxy / Math.sqrt(sxx * syy) : 0;

  let sse = 0;
  const residuals: { x: number; y: number }[] = [];
  const scatterPoints: { x: number; y: number }[] = [];
  for (let i = 0; i < n; i++) {
    const yhat = b0 + b1 * x[i];
    const res = y[i] - yhat;
    sse += res * res;
    scatterPoints.push({ x: x[i], y: y[i] });
    residuals.push({ x: x[i], y: res });
  }
  const rSquared = syy > 1e-15 ? Math.max(0, 1 - sse / syy) : 1;
  const adjRSquared = 1 - ((1 - rSquared) * (n - 1)) / (n - 2);
  const df = n - 2;
  const seEstimate = Math.sqrt(Math.max(0, sse / df));
  const slopeSe = seEstimate / Math.sqrt(sxx);
  const slopeT = slopeSe > 1e-15 ? b1 / slopeSe : 0;
  const pCdf = tCdf(slopeT, df);
  const slopeP = slopeSe > 1e-15 ? Math.min(1, 2 * Math.min(pCdf, 1 - pCdf)) : 0;
  const crit = tInv(0.975, df);
  const slopeCiLow = b1 - crit * slopeSe;
  const slopeCiHigh = b1 + crit * slopeSe;

  const px = Number.isFinite(predictX) ? predictX : xMean;
  const predictedY = b0 + b1 * px;
  const leverage = 1 / n + ((px - xMean) ** 2) / sxx;
  const meanMargin = crit * seEstimate * Math.sqrt(leverage);
  const obsMargin = crit * seEstimate * Math.sqrt(1 + leverage);

  // Spearman rank correlation
  const rankVec = (arr: readonly number[]) => {
    const indexed = arr.map((v, i) => ({ v, i })).sort((a, b) => a.v - b.v);
    const ranks = new Array<number>(arr.length);
    let i = 0;
    while (i < indexed.length) {
      let j = i;
      while (j + 1 < indexed.length && indexed[j + 1].v === indexed[i].v) j++;
      const avgRank = (i + j) / 2 + 1;
      for (let k = i; k <= j; k++) ranks[indexed[k].i] = avgRank;
      i = j + 1;
    }
    return ranks;
  };
  const rx = rankVec(x);
  const ry = rankVec(y);
  const rxMean = (n + 1) / 2;
  let rsxx = 0;
  let rsyy = 0;
  let rsxy = 0;
  for (let i = 0; i < n; i++) {
    const dx = rx[i] - rxMean;
    const dy = ry[i] - rxMean;
    rsxx += dx * dx;
    rsyy += dy * dy;
    rsxy += dx * dy;
  }
  const spearmanRho = rsxx > 0 && rsyy > 0 ? rsxy / Math.sqrt(rsxx * rsyy) : null;

  const xMin = Math.min(...x);
  const xMax = Math.max(...x);
  const linePoints = [
    { x: xMin, y: b0 + b1 * xMin },
    { x: xMax, y: b0 + b1 * xMax },
  ];

  return {
    ok: true,
    n,
    b0,
    b1,
    pearsonR,
    rSquared,
    adjRSquared,
    seEstimate,
    slopeSe,
    slopeT,
    slopeP,
    slopeCiLow,
    slopeCiHigh,
    spearmanRho,
    predictedY,
    predMeanCiLow: predictedY - meanMargin,
    predMeanCiHigh: predictedY + meanMargin,
    predObsPiLow: predictedY - obsMargin,
    predObsPiHigh: predictedY + obsMargin,
    scatterPoints,
    linePoints,
    residuals,
  };
}

export function computeNormalTool(
  mean: number,
  sd: number,
  queryType: NormalQueryType,
  x1: number,
  x2: number,
  probInput: number
): NormalToolResult {
  const safeSd = Math.max(1e-9, Math.abs(sd));
  const loPlot = mean - 4 * safeSd;
  const hiPlot = mean + 4 * safeSd;
  const curvePoints: { x: number; y: number }[] = [];
  for (let i = 0; i <= 80; i++) {
    const xVal = loPlot + ((hiPlot - loPlot) / 80) * i;
    const zVal = (xVal - mean) / safeSd;
    curvePoints.push({ x: xVal, y: normalPdf(zVal) / safeSd });
  }

  let prob = 0;
  let invX: number | null = null;
  let shadeFrom = mean;
  let shadeTo = mean;

  if (queryType === "less") {
    const z = (x1 - mean) / safeSd;
    prob = normalCdf(z);
    shadeFrom = loPlot;
    shadeTo = Math.min(hiPlot, x1);
    return { ok: true, prob, invX, zLow: z, zHigh: null, curvePoints, shadeFrom, shadeTo };
  }
  if (queryType === "greater") {
    const z = (x1 - mean) / safeSd;
    prob = 1 - normalCdf(z);
    shadeFrom = Math.max(loPlot, x1);
    shadeTo = hiPlot;
    return { ok: true, prob, invX, zLow: z, zHigh: null, curvePoints, shadeFrom, shadeTo };
  }
  if (queryType === "between") {
    const a = Math.min(x1, x2);
    const b = Math.max(x1, x2);
    const za = (a - mean) / safeSd;
    const zb = (b - mean) / safeSd;
    prob = Math.max(0, normalCdf(zb) - normalCdf(za));
    shadeFrom = Math.max(loPlot, a);
    shadeTo = Math.min(hiPlot, b);
    return { ok: true, prob, invX, zLow: za, zHigh: zb, curvePoints, shadeFrom, shadeTo };
  }

  // Inverse normal
  const pClamped = Math.max(0.0001, Math.min(0.9999, probInput));
  const zInv = normalInv(pClamped);
  invX = mean + zInv * safeSd;
  return {
    ok: true,
    prob: pClamped,
    invX,
    zLow: zInv,
    zHigh: null,
    curvePoints,
    shadeFrom: loPlot,
    shadeTo: Math.min(hiPlot, invX),
  };
}

export function computeChiSquareGof(obsRaw: string, expRaw: string): ChiSquareGofResult | null {
  const parseList = (s: string) =>
    normalizeNumericText(s)
      .split(/[,\s;]+/)
      .map((t) => t.trim())
      .filter(Boolean)
      .map((t) => Number(t))
      .filter((v) => Number.isFinite(v));

  const obs = parseList(obsRaw);
  const exp = parseList(expRaw);
  if (obs.length === 0 && exp.length === 0) return null;
  if (obs.length < 2) return { ok: false, errorCode: "needTwo", chi2: 0, df: 0, pValue: 1 };
  if (obs.length !== exp.length) return { ok: false, errorCode: "mismatch", chi2: 0, df: 0, pValue: 1 };
  if (exp.some((e) => e <= 0) || obs.some((o) => o < 0)) {
    return { ok: false, errorCode: "badExpected", chi2: 0, df: 0, pValue: 1 };
  }

  let chi2 = 0;
  for (let i = 0; i < obs.length; i++) {
    const d = obs[i] - exp[i];
    chi2 += (d * d) / exp[i];
  }
  const df = obs.length - 1;
  return { ok: true, chi2, df, pValue: chiSquarePValue(chi2, df) };
}

export function buildHistogram(
  x: readonly number[],
  desc: DescriptiveStatsResult,
  rule: BinRule,
  manualBins: number
): HistogramBin[] {
  const n = x.length;
  if (n === 0) return [];
  const min = desc.min;
  const max = desc.max;
  if (max - min <= 1e-12) {
    return [
      {
        label: String(Math.round(min * 100) / 100),
        start: min - 0.5,
        end: max + 0.5,
        mid: min,
        count: n,
        normalExpected: n,
      },
    ];
  }

  let binCount = Math.ceil(Math.log2(n) + 1);
  if (rule === "scott" && desc.sampleSd > 0) {
    const h = (3.5 * desc.sampleSd) / Math.cbrt(n);
    if (h > 0) binCount = Math.ceil((max - min) / h);
  } else if (rule === "freedman" && desc.iqr > 0) {
    const h = (2 * desc.iqr) / Math.cbrt(n);
    if (h > 0) binCount = Math.ceil((max - min) / h);
  } else if (rule === "manual") {
    binCount = manualBins;
  }

  binCount = Math.max(STATS_LIMITS.minBins, Math.min(STATS_LIMITS.maxBins, Math.round(binCount)));
  const width = (max - min) / binCount;
  const counts = new Array<number>(binCount).fill(0);
  for (let i = 0; i < n; i++) {
    const idx = Math.min(binCount - 1, Math.max(0, Math.floor((x[i] - min) / width)));
    counts[idx]++;
  }

  const sd = Math.max(1e-9, desc.activeSd);
  const fmt = (v: number) => (Math.abs(v) >= 100 ? String(Math.round(v)) : String(Math.round(v * 10) / 10));

  return counts.map((count, idx) => {
    const start = min + idx * width;
    const end = start + width;
    const mid = (start + end) / 2;
    const normalExpected = n * width * (normalPdf((mid - desc.mean) / sd) / sd);
    return {
      label: `${fmt(start)}–${fmt(end)}`,
      start,
      end,
      mid,
      count,
      normalExpected,
    };
  });
}

export function calculateStatisticsWorkbench(
  input: StatsScenarioInput,
  otherScenarioGroupA?: readonly number[]
): StatsWorkbenchResult {
  const parse = parseStatsData(input.rawData, input.inputFormat);
  const desc = computeDescriptiveStats(
    parse.x,
    parse.weights,
    input.varianceMode,
    input.trimPct,
    input.quantileMethod,
    input.customPercentile
  );

  const ci = desc
    ? computeConfidenceInterval(
        desc.mean,
        desc.sampleSd,
        desc.n,
        input.ciLevelPct,
        input.ciUseKnownSigma,
        input.knownSigma
      )
    : null;

  const oneSampleT = desc
    ? computeOneSampleTTest(desc.mean, desc.sampleSd, desc.n, input.mu0, input.tTestAlt, input.ciLevelPct)
    : null;

  let twoSampleT: TwoSampleTResult | null = null;
  if (parse.format === "twoCol") {
    twoSampleT = computeTwoSampleTest(parse.x, parse.y, input.twoSampleType, input.tTestAlt, input.ciLevelPct);
  } else if (otherScenarioGroupA && otherScenarioGroupA.length >= 2 && parse.x.length >= 2) {
    twoSampleT = computeTwoSampleTest(otherScenarioGroupA, parse.x, input.twoSampleType, input.tTestAlt, input.ciLevelPct);
  }

  const normalTool = computeNormalTool(
    input.normalMean,
    input.normalSd,
    input.normalQueryType,
    input.normalX1,
    input.normalX2,
    input.normalProb
  );

  const regression =
    parse.format === "twoCol" ? computeLinearRegression(parse.x, parse.y, input.predictX) : null;

  const chiGof = computeChiSquareGof(input.chiObsRaw, input.chiExpRaw);

  const histogram = desc ? buildHistogram(parse.x, desc, input.binRule, input.manualBins) : [];

  // Discrete value frequencies (only top 12 distinct if distinct values <= 20)
  const freqMap = new Map<number, number>();
  for (let i = 0; i < parse.x.length; i++) {
    freqMap.set(parse.x[i], (freqMap.get(parse.x[i]) ?? 0) + 1);
  }
  const discreteFreq =
    freqMap.size > 0 && freqMap.size <= 20
      ? Array.from(freqMap.entries())
          .sort((a, b) => a[0] - b[0])
          .map(([val, count]) => ({ label: String(val), count }))
      : [];

  return {
    parse,
    desc,
    ci,
    oneSampleT,
    twoSampleT,
    normalTool,
    regression,
    chiGof,
    histogram,
    discreteFreq,
  };
}

export function createDefaultStatsScenarioA(): StatsScenarioInput {
  return {
    rawData: "12, 15, 18, 22, 24, 24, 30, 35",
    inputFormat: "single",
    varianceMode: "sample",
    trimPct: 10,
    quantileMethod: "inclusive",
    customPercentile: 90,
    binRule: "sturges",
    manualBins: 6,
    ciLevelPct: 95,
    ciUseKnownSigma: false,
    knownSigma: 10,
    mu0: 20,
    tTestAlt: "two-sided",
    twoSampleType: "welch",
    normalMean: 100,
    normalSd: 15,
    normalQueryType: "between",
    normalX1: 85,
    normalX2: 115,
    normalProb: 0.975,
    predictX: 6,
    chiObsRaw: "28, 32, 24, 16",
    chiExpRaw: "25, 25, 25, 25",
  };
}

export function createDefaultStatsScenarioB(): StatsScenarioInput {
  return {
    ...createDefaultStatsScenarioA(),
    rawData: "14, 17, 19, 21, 25, 27, 29, 38, 62",
  };
}
