/**
 * Pure SVG math/scale helpers (zero dependencies).
 */

export function niceTicks(min: number, max: number, count = 5): number[] {
  if (!Number.isFinite(min) || !Number.isFinite(max)) return [0, 1];
  if (max <= min) return [min, min + 1];
  const range = max - min;
  const roughStep = range / Math.max(1, count - 1);
  const mag = Math.pow(10, Math.floor(Math.log10(roughStep)));
  const norm = roughStep / mag;
  let nice = 1;
  if (norm <= 1) nice = 1;
  else if (norm <= 2) nice = 2;
  else if (norm <= 5) nice = 5;
  else nice = 10;
  const step = nice * mag;
  const start = Math.floor(min / step) * step;
  const end = Math.ceil(max / step) * step;
  const ticks: number[] = [];
  for (let v = start; v <= end + step * 0.001; v += step) {
    ticks.push(Math.abs(v) < 1e-10 ? 0 : Number(v.toPrecision(10)));
  }
  return ticks;
}

export function linearScale(d0: number, d1: number, r0: number, r1: number): (v: number) => number {
  const span = d1 - d0 || 1;
  return (v: number) => r0 + ((v - d0) / span) * (r1 - r0);
}

export function logScale(d0: number, d1: number, r0: number, r1: number): (v: number) => number {
  const lo = Math.log10(Math.max(1, d0));
  const hi = Math.log10(Math.max(10, d1));
  const span = hi - lo || 1;
  return (v: number) => r0 + ((Math.log10(Math.max(1, v)) - lo) / span) * (r1 - r0);
}

export function buildLinePath(pts: ReadonlyArray<{ x: number; y: number }>): string {
  if (pts.length === 0) return "";
  return pts
    .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(" ");
}

export function buildBandPolygon(
  upper: ReadonlyArray<{ x: number; y: number }>,
  lower: ReadonlyArray<{ x: number; y: number }>
): string {
  if (upper.length === 0 || upper.length !== lower.length) return "";
  const fwd = upper.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`);
  const rev = [...lower].reverse().map((p) => `L${p.x.toFixed(1)},${p.y.toFixed(1)}`);
  return [...fwd, ...rev, "Z"].join(" ");
}

export function formatCompactCurrency(value: number, currency: string, locale: string): string {
  if (!Number.isFinite(value)) return "—";
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(value);
  } catch {
    return `${currency} ${Math.round(value).toLocaleString("en-US")}`;
  }
}

export function formatFullCurrency(value: number, currency: string, locale: string): string {
  if (!Number.isFinite(value)) return "—";
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(value);
  } catch {
    return `${currency} ${Math.round(value).toLocaleString("en-US")}`;
  }
}
