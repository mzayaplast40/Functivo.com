import type { RoundingMode } from "./types";

const CURRENCY_DECIMALS: Record<string, number> = {
  JPY: 0,
  KRW: 0,
  VND: 0,
  CLP: 0,
  ISK: 0,
  HUF: 0,
  BHD: 3,
  KWD: 3,
  OMR: 3,
  JOD: 3,
  TND: 3,
  IQD: 3,
};

export function getCurrencyDecimals(currency: string): number {
  const code = (currency || "USD").toUpperCase();
  return Object.prototype.hasOwnProperty.call(CURRENCY_DECIMALS, code)
    ? CURRENCY_DECIMALS[code]
    : 2;
}

export function getMinorFactor(currency: string): number {
  return Math.pow(10, getCurrencyDecimals(currency));
}

/**
 * Round a floating-point value (already expressed in minor units) to an integer
 * using HALF_UP (commercial standard) or HALF_EVEN (banker's rounding).
 */
export function roundMinor(value: number, mode: RoundingMode = "HALF_UP"): number {
  if (!Number.isFinite(value)) return 0;
  // Guard tiny floating-point noise like 1498.5049999999999 vs 1498.505
  const eps = 1e-10;
  if (mode === "HALF_EVEN") {
    const sign = value < 0 ? -1 : 1;
    const abs = Math.abs(value);
    const floor = Math.floor(abs);
    const frac = abs - floor;
    if (Math.abs(frac - 0.5) <= eps) {
      const even = floor % 2 === 0 ? floor : floor + 1;
      return sign * even;
    }
    return sign * Math.round(abs);
  }
  // HALF_UP away from zero
  const sign = value < 0 ? -1 : 1;
  const abs = Math.abs(value);
  return sign * Math.floor(abs + 0.5 + eps);
}

export function toMinor(major: number, currency: string, mode: RoundingMode = "HALF_UP"): number {
  if (!Number.isFinite(major)) return 0;
  return roundMinor(major * getMinorFactor(currency), mode);
}

export function fromMinor(minor: number, currency: string): number {
  if (!Number.isFinite(minor)) return 0;
  return minor / getMinorFactor(currency);
}

export function roundMajor(major: number, currency: string, mode: RoundingMode = "HALF_UP"): number {
  return fromMinor(toMinor(major, currency, mode), currency);
}

/**
 * Normalize localized digits (Eastern Arabic, Persian, Devanagari, Bengali)
 * and decimal comma / thousands separators to a plain ASCII number string.
 */
export function normalizeLocalizedNumericString(raw: string): string {
  if (typeof raw !== "string") return "";
  let s = raw.trim();
  const digitMaps: Array<[number, number]> = [
    [0x0660, 0x0669], // Eastern Arabic ٠-٩
    [0x06f0, 0x06f9], // Persian ۰-۹
    [0x0966, 0x096f], // Devanagari ०-९
    [0x09e6, 0x09ef], // Bengali ০-৯
  ];
  let out = "";
  for (let i = 0; i < s.length; i++) {
    const code = s.charCodeAt(i);
    let mapped = false;
    for (const [start, end] of digitMaps) {
      if (code >= start && code <= end) {
        out += String(code - start);
        mapped = true;
        break;
      }
    }
    if (!mapped) {
      if (code === 0x066b) out += "."; // Arabic decimal separator ٫
      else if (code === 0x066c || code === 0x00a0 || code === 0x202f || code === 0x2009) continue; // group separators
      else if (code === 0x2212) out += "-"; // Unicode minus
      else out += s[i];
    }
  }
  // Remove spaces and common currency symbols
  out = out.replace(/[\s'’_]/g, "");
  out = out.replace(/[^0-9.,\-]/g, "");

  const hasComma = out.includes(",");
  const hasDot = out.includes(".");
  if (hasComma && hasDot) {
    // Whichever appears last is the decimal separator
    if (out.lastIndexOf(",") > out.lastIndexOf(".")) {
      out = out.replace(/\./g, "").replace(",", ".");
    } else {
      out = out.replace(/,/g, "");
    }
  } else if (hasComma) {
    const parts = out.split(",");
    if (parts.length === 2 && parts[1].length <= 3) {
      // Ambiguous: treat single comma with <=2 digits (or 1-3 for decimal comma locales) as decimal unless clearly thousands e.g. "300,000"
      if (parts[1].length === 3 && parts[0].replace("-", "").length >= 1 && parts[0].replace("-", "").length <= 3) {
        out = parts.join("");
      } else {
        out = parts.join(".");
      }
    } else {
      out = out.replace(/,/g, "");
    }
  }
  return out;
}

export function parseLocalizedNumber(raw: string | number, fallback = 0): number {
  if (typeof raw === "number") return Number.isFinite(raw) ? raw : fallback;
  const norm = normalizeLocalizedNumericString(raw);
  if (!norm || norm === "-" || norm === ".") return fallback;
  const n = Number(norm);
  return Number.isFinite(n) ? n : fallback;
}

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}
