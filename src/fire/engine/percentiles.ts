/**
 * Pure statistics helpers: type-7 linear interpolation percentiles,
 * typed-array column extraction, and histogram binning.
 */

/**
 * Computes percentile q in [0, 100] from a PRE-SORTED array using R type-7 linear interpolation.
 * Example: [1..10] -> P10=1.9, P50=5.5, P90=9.1.
 */
export function percentileSorted(sorted: ArrayLike<number>, q: number): number {
  const n = sorted.length;
  if (n === 0) return 0;
  if (n === 1) return sorted[0];
  const p = Math.max(0, Math.min(100, q)) / 100;
  const h = (n - 1) * p;
  const lo = Math.floor(h);
  const hi = Math.min(n - 1, lo + 1);
  const frac = h - lo;
  return sorted[lo] + frac * (sorted[hi] - sorted[lo]);
}

export function percentile(values: ArrayLike<number>, q: number): number {
  const copy = new Float64Array(values.length);
  for (let i = 0; i < values.length; i++) copy[i] = values[i];
  copy.sort();
  return percentileSorted(copy, q);
}

export function multiPercentiles(values: Float64Array, qs: readonly number[]): number[] {
  const sorted = new Float64Array(values);
  sorted.sort();
  return qs.map((q) => percentileSorted(sorted, q));
}

export interface HistogramBin {
  from: number;
  to: number;
  midpoint: number;
  count: number;
  sharePct: number;
}

export function buildHistogram(values: ArrayLike<number>, binCount = 24): HistogramBin[] {
  const n = values.length;
  if (n === 0) return [];
  let min = Infinity;
  let max = -Infinity;
  for (let i = 0; i < n; i++) {
    const v = values[i];
    if (!Number.isFinite(v)) continue;
    if (v < min) min = v;
    if (v > max) max = v;
  }
  if (!Number.isFinite(min) || !Number.isFinite(max)) return [];
  if (max <= min) {
    return [
      {
        from: min,
        to: min,
        midpoint: min,
        count: n,
        sharePct: 100,
      },
    ];
  }
  // Cap extreme right tail at P98 for readable visualization while keeping overflow in last bin
  const p98 = percentile(values, 98);
  const effectiveMax = p98 > min ? p98 : max;
  const step = (effectiveMax - min) / binCount;
  const counts = new Int32Array(binCount);
  for (let i = 0; i < n; i++) {
    const v = values[i];
    if (!Number.isFinite(v)) continue;
    let idx = Math.floor((v - min) / step);
    if (idx >= binCount) idx = binCount - 1;
    if (idx < 0) idx = 0;
    counts[idx]++;
  }
  const bins: HistogramBin[] = [];
  for (let b = 0; b < binCount; b++) {
    const from = min + b * step;
    const to = from + step;
    bins.push({
      from,
      to,
      midpoint: from + step * 0.5,
      count: counts[b],
      sharePct: (counts[b] / n) * 100,
    });
  }
  return bins;
}
