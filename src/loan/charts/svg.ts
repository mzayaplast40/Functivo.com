import type { LocaleCode } from "@/i18n/translations";
import { getCurrencyDecimals } from "../engine/money";

export function formatCurrency(amount: number, currency: string, locale: LocaleCode): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const dec = getCurrencyDecimals(currency);
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: currency || "USD",
      minimumFractionDigits: dec,
      maximumFractionDigits: dec,
    }).format(safe);
  } catch {
    return `${currency} ${safe.toFixed(dec)}`;
  }
}

export function formatCompactCurrency(amount: number, currency: string, locale: LocaleCode): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  try {
    return new Intl.NumberFormat(locale, {
      notation: "compact",
      maximumFractionDigits: 1,
      style: "currency",
      currency: currency || "USD",
    }).format(safe);
  } catch {
    if (Math.abs(safe) >= 1e6) return `${(safe / 1e6).toFixed(1)}M`;
    if (Math.abs(safe) >= 1e3) return `${(safe / 1e3).toFixed(0)}k`;
    return String(Math.round(safe));
  }
}

export function formatPercent(pct: number | null | undefined, locale: LocaleCode, digits = 4): string {
  if (pct === null || pct === undefined || !Number.isFinite(pct)) return "—";
  try {
    return new Intl.NumberFormat(locale, {
      style: "percent",
      minimumFractionDigits: Math.min(2, digits),
      maximumFractionDigits: digits,
    }).format(pct / 100);
  } catch {
    return `${pct.toFixed(digits)}%`;
  }
}

export function niceTicks(minVal: number, maxVal: number, count = 4): number[] {
  if (maxVal <= minVal) return [0, Math.max(1, maxVal)];
  const rawStep = (maxVal - minVal) / Math.max(1, count);
  const mag = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const norm = rawStep / mag;
  const niceNorm = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 5 ? 5 : 10;
  const step = niceNorm * mag;
  const start = Math.floor(minVal / step) * step;
  const end = Math.ceil(maxVal / step) * step;
  const ticks: number[] = [];
  for (let v = start; v <= end + step * 0.001; v += step) {
    ticks.push(v);
  }
  return ticks;
}

export function buildLinePath(points: Array<{ x: number; y: number }>): string {
  if (points.length === 0) return "";
  return points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(" ");
}

export function buildAreaPath(
  topPoints: Array<{ x: number; y: number }>,
  bottomPoints: Array<{ x: number; y: number }>
): string {
  if (topPoints.length === 0 || bottomPoints.length === 0) return "";
  const top = topPoints.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(" ");
  const bottom = [...bottomPoints]
    .reverse()
    .map((p) => `L${p.x.toFixed(2)},${p.y.toFixed(2)}`)
    .join(" ");
  return `${top} ${bottom} Z`;
}

export function describeArc(
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  startAngle: number,
  endAngle: number
): string {
  const clampEnd = Math.min(endAngle, startAngle + Math.PI * 1.9999);
  const x1 = cx + outerR * Math.cos(startAngle);
  const y1 = cy + outerR * Math.sin(startAngle);
  const x2 = cx + outerR * Math.cos(clampEnd);
  const y2 = cy + outerR * Math.sin(clampEnd);
  const x3 = cx + innerR * Math.cos(clampEnd);
  const y3 = cy + innerR * Math.sin(clampEnd);
  const x4 = cx + innerR * Math.cos(startAngle);
  const y4 = cy + innerR * Math.sin(startAngle);
  const large = clampEnd - startAngle > Math.PI ? 1 : 0;
  return [
    `M ${x1.toFixed(2)} ${y1.toFixed(2)}`,
    `A ${outerR} ${outerR} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`,
    `L ${x3.toFixed(2)} ${y3.toFixed(2)}`,
    `A ${innerR} ${innerR} 0 ${large} 0 ${x4.toFixed(2)} ${y4.toFixed(2)}`,
    "Z",
  ].join(" ");
}
