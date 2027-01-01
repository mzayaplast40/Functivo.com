import type { CurrencyCode } from "./types";
import { SUPPORTED_CURRENCIES } from "./constants";

export function getCurrencyDecimals(code: CurrencyCode | string): number {
  if (code === "JPY" || code === "KRW") return 0;
  if (code === "BHD" || code === "KWD" || code === "OMR") return 3;
  return 2;
}

export function getCurrencySymbol(code: CurrencyCode): string {
  const c = SUPPORTED_CURRENCIES.find((item) => item.code === code);
  return c ? c.symbol : code;
}

export function formatMoney(
  amount: number,
  currency: CurrencyCode,
  locale = "en",
  opts?: { sign?: boolean; forceDecimals?: number }
): string {
  if (!Number.isFinite(amount)) return "—";

  const decimals = opts?.forceDecimals ?? getCurrencyDecimals(currency);
  const isNegative = amount < -1e-9;
  const absAmount = Math.abs(amount);

  try {
    const formatted = new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(absAmount);

    if (isNegative) {
      return `−${formatted}`;
    }
    if (opts?.sign && amount > 1e-9) {
      return `+${formatted}`;
    }
    return formatted;
  } catch {
    // Fallback: "CODE 1,234.56"
    const rounded = absAmount.toFixed(decimals);
    const parts = rounded.split(".");
    const intPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    const formatted = decimals > 0 ? `${intPart}.${parts[1]}` : intPart;
    const prefix = isNegative ? "−" : opts?.sign && amount > 1e-9 ? "+" : "";
    return `${prefix}${currency} ${formatted}`;
  }
}

export function formatNumber(
  val: number,
  locale = "en",
  decimals = 2,
  opts?: { sign?: boolean }
): string {
  if (!Number.isFinite(val)) return "—";
  const absVal = Math.abs(val);
  const isNegative = val < -1e-9;

  try {
    const formatted = new Intl.NumberFormat(locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(absVal);

    if (isNegative) return `−${formatted}`;
    if (opts?.sign && val > 1e-9) return `+${formatted}`;
    return formatted;
  } catch {
    const fixed = absVal.toFixed(decimals);
    const prefix = isNegative ? "−" : opts?.sign && val > 1e-9 ? "+" : "";
    return `${prefix}${fixed}`;
  }
}

export function formatPercent(
  pct: number,
  locale = "en",
  decimals = 1,
  opts?: { sign?: boolean }
): string {
  if (!Number.isFinite(pct)) return "—";
  return `${formatNumber(pct, locale, decimals, opts)}%`;
}
