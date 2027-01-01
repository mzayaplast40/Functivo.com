import type { LocaleCode } from "@/i18n/translations";
import { kgToLb } from "../engine/units";
import type { UnitSystem } from "../engine/types";

export function formatMassValue(
  kg: number,
  unitSystem: UnitSystem,
  locale: LocaleCode,
  decimals = 1
): string {
  const safe = Number.isFinite(kg) ? kg : 0;
  const val = unitSystem === "imperial" ? kgToLb(safe) : safe;
  try {
    return new Intl.NumberFormat(locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(val);
  } catch {
    return val.toFixed(decimals);
  }
}

export function massUnitLabel(unitSystem: UnitSystem): string {
  return unitSystem === "imperial" ? "lb" : "kg";
}

export function formatKcalValue(kcal: number, locale: LocaleCode): string {
  const safe = Number.isFinite(kcal) ? Math.round(kcal) : 0;
  try {
    return new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(safe);
  } catch {
    return String(safe);
  }
}

export function formatDecimal(val: number, locale: LocaleCode, decimals = 1): string {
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

export function buildAreaPath(
  topPoints: Array<{ x: number; y: number }>,
  bottomPoints: Array<{ x: number; y: number }>
): string {
  if (topPoints.length === 0 || bottomPoints.length === 0) return "";
  const top = topPoints
    .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(2)},${p.y.toFixed(2)}`)
    .join(" ");
  const bottom = [...bottomPoints]
    .reverse()
    .map((p) => `L${p.x.toFixed(2)},${p.y.toFixed(2)}`)
    .join(" ");
  return `${top} ${bottom} Z`;
}
