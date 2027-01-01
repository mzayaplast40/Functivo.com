export type CurrencyConverterTab = "convert" | "multiTarget" | "history" | "markupCheck" | "compare";
export type HistoryRange = "7D" | "1M" | "3M" | "1Y" | "5Y";
export type ConversionDirection = "sourceToTarget" | "targetToSource";

export interface CurrencyMetadataItem {
  code: string;
  symbol: string;
  flag?: string;
  decimals: number;
}

export const CURRENCY_FLAGS: Record<string, string> = {
  USD: "🇺🇸",
  EUR: "🇪🇺",
  GBP: "🇬🇧",
  JPY: "🇯🇵",
  CAD: "🇨🇦",
  AUD: "🇦🇺",
  CHF: "🇨🇭",
  CNY: "🇨🇳",
  INR: "🇮🇳",
  BRL: "🇧🇷",
  TRY: "🇹🇷",
  RUB: "🇷🇺",
  SAR: "🇸🇦",
  AED: "🇦🇪",
  EGP: "🇪🇬",
  KWD: "🇰🇼",
  QAR: "🇶🇦",
  JOD: "🇯🇴",
  MAD: "🇲🇦",
  TWD: "🇹🇼",
  HKD: "🇭🇰",
  KRW: "🇰🇷",
  IDR: "🇮🇩",
  MYR: "🇲🇾",
  THB: "🇹🇭",
  VND: "🇻🇳",
  PHP: "🇵🇭",
  PKR: "🇵🇰",
  BDT: "🇧🇩",
  SGD: "🇸🇬",
  NZD: "🇳🇿",
  ZAR: "🇿🇦",
  NGN: "🇳🇬",
  MXN: "🇲🇽",
  ARS: "🇦🇷",
  COP: "🇨🇴",
  CLP: "🇨🇱",
  PLN: "🇵🇱",
  SEK: "🇸🇪",
  NOK: "🇳🇴",
  DKK: "🇩🇰",
  CZK: "🇨🇿",
  HUF: "🇭🇺",
  RON: "🇷🇴",
  UAH: "🇺🇦",
  KES: "🇰🇪",
  ILS: "🇮🇱",
};

export const DEFAULT_MULTI_TARGETS = [
  "EUR",
  "GBP",
  "JPY",
  "CAD",
  "AUD",
  "CHF",
  "CNY",
  "INR",
  "AED",
  "SAR",
];

export const CONVERTER_LIMITS = {
  maxAmount: 1e15,
  minAmount: 0,
  maxMultiTargets: 10,
} as const;
