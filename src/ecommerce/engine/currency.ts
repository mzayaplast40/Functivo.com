import { ISO_4217_DECIMALS } from "./constants";

export function getCurrencyDecimals(currencyCode: string): number {
  const code = (currencyCode || "USD").toUpperCase();
  return ISO_4217_DECIMALS[code] ?? 2;
}

export function formatMoney(
  value: number,
  currencyCode: string,
  locale = "en"
): string {
  const safe = Number.isFinite(value) ? value : 0;
  const code = (currencyCode || "USD").toUpperCase();
  const decimals = getCurrencyDecimals(code);
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: code,
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(safe);
  } catch {
    const numStr = safe.toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
    return `${code} ${numStr}`;
  }
}

export function formatPlainDecimalForCsv(value: number, decimals: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  const fixed = safe.toFixed(decimals);
  return fixed === "-0.00" || fixed === "-0.000" || fixed === "-0" ? (0).toFixed(decimals) : fixed;
}

export function formatPercent(
  fraction: number,
  locale = "en",
  decimals = 1
): string {
  const safe = Number.isFinite(fraction) ? fraction * 100 : 0;
  try {
    const formatted = new Intl.NumberFormat(locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(safe);
    return `${formatted}%`;
  } catch {
    return `${safe.toFixed(decimals)}%`;
  }
}

export function formatRatio(
  ratio: number,
  locale = "en",
  decimals = 2
): string {
  const safe = Number.isFinite(ratio) ? ratio : 0;
  try {
    const formatted = new Intl.NumberFormat(locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(safe);
    return `${formatted}×`;
  } catch {
    return `${safe.toFixed(decimals)}×`;
  }
}

export function formatOrderCount(value: number, locale = "en"): string {
  const safe = Number.isFinite(value) ? Math.round(value) : 0;
  try {
    return new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(safe);
  } catch {
    return String(safe);
  }
}
