export type TaxCountryCode =
  | "custom"
  | "us"
  | "uk"
  | "ca"
  | "de"
  | "ae"
  | "sa"
  | "eg"
  | "in"
  | "tr";

export interface TaxBracket {
  /** Upper bound of taxable income in local currency units (null = infinity). */
  upTo: number | null;
  /** Marginal tax rate as a decimal (e.g. 0.22 for 22%). */
  rate: number;
}

export interface CountryTaxConfig {
  code: TaxCountryCode;
  currency: string;
  taxYear: string;
  /** Optional standard deduction / personal allowance applied before brackets. */
  standardDeduction: number;
  brackets: readonly TaxBracket[];
  /** Simplified employee social security / payroll contribution rate (0..1). */
  socialRate: number;
  /** Optional annual wage cap for social contribution (null = uncapped). */
  socialCap: number | null;
  /** Optional extra surtax / health & education cess applied on income tax (e.g. 0.04 for India). */
  taxCessRate?: number;
  /** Reference source label for transparency. */
  sourceNote: string;
}

/**
 * Data-driven tax-bracket configuration (ESTIMATE ONLY — single filer, no itemized credits).
 * Update thresholds annually without touching calculation logic.
 */
export const TAX_BRACKETS_BY_COUNTRY: Record<TaxCountryCode, CountryTaxConfig> = {
  custom: {
    code: "custom",
    currency: "USD",
    taxYear: "2026",
    standardDeduction: 0,
    brackets: [],
    socialRate: 0,
    socialCap: null,
    sourceNote: "User-defined flat effective tax rate",
  },
  // Source: IRS Federal Income Tax Brackets (Single, est. 2026 baseline) + FICA 7.65%
  us: {
    code: "us",
    currency: "USD",
    taxYear: "2026",
    standardDeduction: 15000,
    brackets: [
      { upTo: 11925, rate: 0.1 },
      { upTo: 48475, rate: 0.12 },
      { upTo: 103350, rate: 0.22 },
      { upTo: 197300, rate: 0.24 },
      { upTo: 250525, rate: 0.32 },
      { upTo: 626350, rate: 0.35 },
      { upTo: null, rate: 0.37 },
    ],
    socialRate: 0.0765,
    socialCap: null,
    sourceNote: "IRS Single Federal Brackets + FICA (estimate)",
  },
  // Source: HMRC England/Wales/NI Income Tax bands + Class 1 employee NIC estimate
  uk: {
    code: "uk",
    currency: "GBP",
    taxYear: "2025/26",
    standardDeduction: 12570,
    brackets: [
      { upTo: 37700, rate: 0.2 },
      { upTo: 112570, rate: 0.4 },
      { upTo: null, rate: 0.45 },
    ],
    socialRate: 0.08,
    socialCap: 50270,
    sourceNote: "HMRC Income Tax + Employee NIC estimate",
  },
  // Source: CRA Federal Income Tax brackets + simplified CPP/EI estimate
  ca: {
    code: "ca",
    currency: "CAD",
    taxYear: "2026",
    standardDeduction: 16129,
    brackets: [
      { upTo: 57375, rate: 0.15 },
      { upTo: 114750, rate: 0.205 },
      { upTo: 177882, rate: 0.26 },
      { upTo: 253414, rate: 0.29 },
      { upTo: null, rate: 0.33 },
    ],
    socialRate: 0.075,
    socialCap: 71300,
    sourceNote: "CRA Federal Brackets + CPP/EI estimate (excludes provincial tax)",
  },
  // Source: Germany BMF Einkommensteuer (approximated progressive bands) + employee social share
  de: {
    code: "de",
    currency: "EUR",
    taxYear: "2026",
    standardDeduction: 12096,
    brackets: [
      { upTo: 17000, rate: 0.18 },
      { upTo: 66760, rate: 0.32 },
      { upTo: 277825, rate: 0.42 },
      { upTo: null, rate: 0.45 },
    ],
    socialRate: 0.205,
    socialCap: 96600,
    sourceNote: "Germany Federal Income Tax (approx.) + Social Insurance",
  },
  // UAE: No personal income tax on employment salary
  ae: {
    code: "ae",
    currency: "AED",
    taxYear: "2026",
    standardDeduction: 0,
    brackets: [],
    socialRate: 0,
    socialCap: null,
    sourceNote: "UAE: 0% personal income tax on wages",
  },
  // Saudi Arabia: No personal income tax on employment salary
  sa: {
    code: "sa",
    currency: "SAR",
    taxYear: "2026",
    standardDeduction: 0,
    brackets: [],
    socialRate: 0,
    socialCap: null,
    sourceNote: "Saudi Arabia: 0% personal income tax on expat wages",
  },
  // Egypt: Progressive personal income tax brackets (ETA Law 7/2024 baseline) + social insurance est.
  eg: {
    code: "eg",
    currency: "EGP",
    taxYear: "2026",
    standardDeduction: 40000,
    brackets: [
      { upTo: 15000, rate: 0.1 },
      { upTo: 30000, rate: 0.15 },
      { upTo: 140000, rate: 0.2 },
      { upTo: 340000, rate: 0.225 },
      { upTo: 1160000, rate: 0.25 },
      { upTo: null, rate: 0.275 },
    ],
    socialRate: 0.11,
    socialCap: 151200,
    sourceNote: "ETA Progressive Brackets + Employee Social Insurance est.",
  },
  // India: New Tax Regime slabs + 4% Health & Education Cess
  in: {
    code: "in",
    currency: "INR",
    taxYear: "2025/26",
    standardDeduction: 400000,
    brackets: [
      { upTo: 400000, rate: 0.05 },
      { upTo: 800000, rate: 0.1 },
      { upTo: 1200000, rate: 0.15 },
      { upTo: 1600000, rate: 0.2 },
      { upTo: 2000000, rate: 0.25 },
      { upTo: null, rate: 0.3 },
    ],
    socialRate: 0,
    socialCap: null,
    taxCessRate: 0.04,
    sourceNote: "India New Tax Regime slabs + 4% cess (estimate)",
  },
  // Turkey: GIB progressive income tax bands + SGK employee ~15%
  tr: {
    code: "tr",
    currency: "TRY",
    taxYear: "2026",
    standardDeduction: 0,
    brackets: [
      { upTo: 158000, rate: 0.15 },
      { upTo: 330000, rate: 0.2 },
      { upTo: 1200000, rate: 0.27 },
      { upTo: 4300000, rate: 0.35 },
      { upTo: null, rate: 0.4 },
    ],
    socialRate: 0.15,
    socialCap: null,
    sourceNote: "Turkey GIB Progressive Brackets + SGK employee est.",
  },
};

export const TAX_COUNTRY_ORDER: readonly TaxCountryCode[] = [
  "us",
  "uk",
  "ca",
  "de",
  "ae",
  "sa",
  "eg",
  "in",
  "tr",
  "custom",
];

export interface CountryTaxBreakdown {
  incomeTax: number;
  socialTax: number;
  stateTax: number;
  totalTax: number;
  netAnnual: number;
  effectiveTaxRatePct: number;
  taxYear: string;
}

export function computeProgressiveTax(
  grossAnnual: number,
  countryCode: TaxCountryCode,
  customTaxPct: number,
  optionalFlatStatePct = 0
): CountryTaxBreakdown {
  const safeGross = Math.max(0, Number.isFinite(grossAnnual) ? grossAnnual : 0);
  const config = TAX_BRACKETS_BY_COUNTRY[countryCode];

  if (countryCode === "custom") {
    const rate = Math.min(100, Math.max(0, Number.isFinite(customTaxPct) ? customTaxPct : 0)) / 100;
    const totalTax = safeGross * rate;
    return {
      incomeTax: totalTax,
      socialTax: 0,
      stateTax: 0,
      totalTax,
      netAnnual: Math.max(0, safeGross - totalTax),
      effectiveTaxRatePct: safeGross > 0 ? (totalTax / safeGross) * 100 : 0,
      taxYear: config.taxYear,
    };
  }

  let taxable = Math.max(0, safeGross - config.standardDeduction);
  let prevCap = 0;
  let incomeTax = 0;

  for (const bracket of config.brackets) {
    if (taxable <= 0) break;
    const bandWidth = bracket.upTo === null ? taxable : Math.max(0, bracket.upTo - prevCap);
    const amountInBand = Math.min(taxable, bandWidth);
    incomeTax += amountInBand * bracket.rate;
    taxable -= amountInBand;
    if (bracket.upTo !== null) prevCap = bracket.upTo;
  }

  if (config.taxCessRate && config.taxCessRate > 0) {
    incomeTax += incomeTax * config.taxCessRate;
  }

  const socialBase =
    config.socialCap === null ? safeGross : Math.min(safeGross, config.socialCap);
  const socialTax = socialBase * config.socialRate;

  const stateRate =
    countryCode === "us"
      ? Math.min(20, Math.max(0, Number.isFinite(optionalFlatStatePct) ? optionalFlatStatePct : 0)) / 100
      : 0;
  const stateTax = safeGross * stateRate;

  const totalTax = Math.min(safeGross, incomeTax + socialTax + stateTax);
  const netAnnual = Math.max(0, safeGross - totalTax);

  return {
    incomeTax,
    socialTax,
    stateTax,
    totalTax,
    netAnnual,
    effectiveTaxRatePct: safeGross > 0 ? (totalTax / safeGross) * 100 : 0,
    taxYear: config.taxYear,
  };
}
