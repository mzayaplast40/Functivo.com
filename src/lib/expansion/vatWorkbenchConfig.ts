import { CURRENCY_CODES, formatMoney, round2 } from "@/lib/expansion/roommateSplitConfig";

export { CURRENCY_CODES, formatMoney, round2 };

export interface VatCountryPreset {
  code: string;
  label: string;
  currency: string;
  standardRate: number;
  reducedRates: number[];
  superReducedRate?: number;
  /** Annual taxable turnover registration threshold in `thresholdCurrency` (informational only). */
  registrationThreshold?: number;
  thresholdCurrency?: string;
  lastVerified: string;
  sourceNote: string;
}

/**
 * Data-driven VAT / GST reference rates for EU, UK, and major global markets matching our 16 locales.
 * Rates change periodically — confirm with your local tax authority.
 */
export const VAT_COUNTRIES: readonly VatCountryPreset[] = [
  { code: "GB", label: "United Kingdom (VAT)", currency: "GBP", standardRate: 20, reducedRates: [5, 0], registrationThreshold: 90000, thresholdCurrency: "GBP", lastVerified: "2026-12", sourceNote: "HMRC UK VAT" },
  { code: "DE", label: "Germany (MwSt)", currency: "EUR", standardRate: 19, reducedRates: [7, 0], registrationThreshold: 25000, thresholdCurrency: "EUR", lastVerified: "2026-12", sourceNote: "EU Your Europe VAT" },
  { code: "FR", label: "France (TVA)", currency: "EUR", standardRate: 20, reducedRates: [10, 5.5], superReducedRate: 2.1, registrationThreshold: 37500, thresholdCurrency: "EUR", lastVerified: "2026-12", sourceNote: "EU Your Europe VAT" },
  { code: "ES", label: "Spain (IVA)", currency: "EUR", standardRate: 21, reducedRates: [10], superReducedRate: 4, registrationThreshold: 10000, thresholdCurrency: "EUR", lastVerified: "2026-12", sourceNote: "EU Your Europe VAT" },
  { code: "IT", label: "Italy (IVA)", currency: "EUR", standardRate: 22, reducedRates: [10, 5], superReducedRate: 4, registrationThreshold: 85000, thresholdCurrency: "EUR", lastVerified: "2026-12", sourceNote: "EU Your Europe VAT" },
  { code: "PT", label: "Portugal (IVA)", currency: "EUR", standardRate: 23, reducedRates: [13, 6], registrationThreshold: 15000, thresholdCurrency: "EUR", lastVerified: "2026-12", sourceNote: "EU Your Europe VAT" },
  { code: "NL", label: "Netherlands (BTW)", currency: "EUR", standardRate: 21, reducedRates: [9, 0], registrationThreshold: 20000, thresholdCurrency: "EUR", lastVerified: "2026-12", sourceNote: "EU Your Europe VAT" },
  { code: "PL", label: "Poland (VAT)", currency: "PLN", standardRate: 23, reducedRates: [8, 5], registrationThreshold: 200000, thresholdCurrency: "PLN", lastVerified: "2026-12", sourceNote: "EU Your Europe VAT" },
  { code: "SE", label: "Sweden (Moms)", currency: "SEK", standardRate: 25, reducedRates: [12, 6], registrationThreshold: 120000, thresholdCurrency: "SEK", lastVerified: "2026-12", sourceNote: "EU Your Europe VAT" },
  { code: "IE", label: "Ireland (VAT)", currency: "EUR", standardRate: 23, reducedRates: [13.5, 9], superReducedRate: 4.8, registrationThreshold: 42500, thresholdCurrency: "EUR", lastVerified: "2026-12", sourceNote: "EU Your Europe VAT" },
  { code: "SA", label: "Saudi Arabia (VAT)", currency: "SAR", standardRate: 15, reducedRates: [0], registrationThreshold: 375000, thresholdCurrency: "SAR", lastVerified: "2026-12", sourceNote: "ZATCA" },
  { code: "AE", label: "UAE (VAT)", currency: "AED", standardRate: 5, reducedRates: [0], registrationThreshold: 375000, thresholdCurrency: "AED", lastVerified: "2026-12", sourceNote: "FTA UAE" },
  { code: "TR", label: "Turkey (KDV)", currency: "TRY", standardRate: 20, reducedRates: [10, 1], lastVerified: "2026-12", sourceNote: "GİB Turkey" },
  { code: "IN", label: "India (GST)", currency: "INR", standardRate: 18, reducedRates: [12, 5, 0], registrationThreshold: 2000000, thresholdCurrency: "INR", lastVerified: "2026-12", sourceNote: "CBIC India" },
  { code: "JP", label: "Japan (CT)", currency: "JPY", standardRate: 10, reducedRates: [8], registrationThreshold: 10000000, thresholdCurrency: "JPY", lastVerified: "2026-12", sourceNote: "NTA Japan" },
  { code: "KR", label: "South Korea (VAT)", currency: "KRW", standardRate: 10, reducedRates: [0], lastVerified: "2026-12", sourceNote: "NTS Korea" },
  { code: "ID", label: "Indonesia (PPN)", currency: "IDR", standardRate: 12, reducedRates: [11, 0], registrationThreshold: 4800000000, thresholdCurrency: "IDR", lastVerified: "2026-12", sourceNote: "DJP Indonesia" },
  { code: "CN", label: "China (VAT)", currency: "CNY", standardRate: 13, reducedRates: [9, 6], lastVerified: "2026-12", sourceNote: "STA China" },
  { code: "RU", label: "Russia (NDS)", currency: "RUB", standardRate: 20, reducedRates: [10, 0], lastVerified: "2026-12", sourceNote: "FNS Russia" },
  { code: "BR", label: "Brazil (Simplified ref.)", currency: "BRL", standardRate: 18, reducedRates: [12, 7], lastVerified: "2026-12", sourceNote: "Simplified ICMS ref." },
  { code: "US", label: "USA (Example Sales Tax)", currency: "USD", standardRate: 8, reducedRates: [5, 0], lastVerified: "2026-12", sourceNote: "State-varies example" },
];

export const EU_CROSS_BORDER_THRESHOLD_EUR = 10000;
export type VatMode = "add" | "extract" | "invoice";
export type VatRoundingMode = "perLine" | "onTotal";
