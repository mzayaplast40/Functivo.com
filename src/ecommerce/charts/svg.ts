import type { LocaleCode } from "@/i18n/translations";
import {
  formatMoney,
  formatOrderCount,
  formatPercent,
  formatRatio,
  getCurrencyDecimals,
} from "../engine/currency";
import type { ReachableNumber } from "../engine/types";

export { formatMoney, formatOrderCount, formatPercent, formatRatio, getCurrencyDecimals };

export function formatDecimal(val: number, locale: LocaleCode, decimals = 2): string {
  const safe = Number.isFinite(val) ? val : 0;
  try {
    return new Intl.NumberFormat(locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(safe);
  } catch {
    return safe.toFixed(decimals);
  }
}

export function formatReachable(
  r: ReachableNumber,
  kind: "money" | "ratio" | "percent" | "orders" | "days",
  currency: string,
  locale: LocaleCode,
  unreachableLabel: string,
  daysUnit = "d"
): string {
  if (r.status !== "OK") return unreachableLabel;
  switch (kind) {
    case "money":
      return formatMoney(r.value, currency, locale);
    case "ratio":
      return formatRatio(r.value, locale, 2);
    case "percent":
      return formatPercent(r.value, locale, 1);
    case "orders":
      return formatOrderCount(Math.ceil(r.value), locale);
    case "days":
      return `${formatDecimal(r.value, locale, 0)} ${daysUnit}`;
  }
}

export function niceTicks(minVal: number, maxVal: number, count = 4): number[] {
  if (!Number.isFinite(minVal) || !Number.isFinite(maxVal) || maxVal <= minVal) {
    return [0, 1];
  }
  const rawStep = (maxVal - minVal) / Math.max(1, count);
  const mag = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const norm = rawStep / mag;
  const niceNorm = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 5 ? 5 : 10;
  const step = niceNorm * mag;
  const start = Math.floor(minVal / step) * step;
  const end = Math.ceil(maxVal / step) * step;
  const ticks: number[] = [];
  for (let v = start; v <= end + step * 0.001; v += step) {
    ticks.push(Number(v.toFixed(4)));
  }
  return ticks;
}

export function buildLinePath(points: Array<{ x: number; y: number }>): string {
  if (points.length === 0) return "";
  return points
    .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(2)},${p.y.toFixed(2)}`)
    .join(" ");
}
