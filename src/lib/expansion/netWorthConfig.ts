export type CurrencyCode =
  | "USD"
  | "EUR"
  | "GBP"
  | "AED"
  | "SAR"
  | "CAD"
  | "AUD"
  | "JPY"
  | "INR"
  | "TRY"
  | "PKR"
  | "BRL"
  | "CNY"
  | "KRW"
  | "IDR"
  | "BDT";

export interface CurrencyMeta {
  code: CurrencyCode;
  symbol: string;
  defaultDecimals: number;
}

export const CURRENCY_META: Record<CurrencyCode, CurrencyMeta> = {
  USD: { code: "USD", symbol: "$", defaultDecimals: 0 },
  EUR: { code: "EUR", symbol: "€", defaultDecimals: 0 },
  GBP: { code: "GBP", symbol: "£", defaultDecimals: 0 },
  AED: { code: "AED", symbol: "AED", defaultDecimals: 0 },
  SAR: { code: "SAR", symbol: "SAR", defaultDecimals: 0 },
  CAD: { code: "CAD", symbol: "C$", defaultDecimals: 0 },
  AUD: { code: "AUD", symbol: "A$", defaultDecimals: 0 },
  JPY: { code: "JPY", symbol: "¥", defaultDecimals: 0 },
  INR: { code: "INR", symbol: "₹", defaultDecimals: 0 },
  TRY: { code: "TRY", symbol: "₺", defaultDecimals: 0 },
  PKR: { code: "PKR", symbol: "₨", defaultDecimals: 0 },
  BRL: { code: "BRL", symbol: "R$", defaultDecimals: 0 },
  CNY: { code: "CNY", symbol: "¥", defaultDecimals: 0 },
  KRW: { code: "KRW", symbol: "₩", defaultDecimals: 0 },
  IDR: { code: "IDR", symbol: "Rp", defaultDecimals: 0 },
  BDT: { code: "BDT", symbol: "৳", defaultDecimals: 0 },
};

export type AssetGroupKey = "liquid" | "investments" | "property" | "other";

export type AssetCategoryKey =
  | "cashChecking"
  | "savingsEmergency"
  | "moneyMarketCd"
  | "taxableBrokerage"
  | "retirementAccounts"
  | "cryptoOther"
  | "businessEquity"
  | "educationHsa"
  | "homeValue"
  | "otherRealEstate"
  | "vehicles"
  | "valuables"
  | "otherAsset";

export type LiabilityTermGroup = "shortTerm" | "longTerm";

export type LiabilityCategoryKey =
  | "creditCards"
  | "personalPayday"
  | "medicalBills"
  | "mortgage"
  | "autoLoans"
  | "studentLoans"
  | "helocSecured"
  | "taxOwed"
  | "otherLiability";

export interface AssetCategoryMeta {
  key: AssetCategoryKey;
  group: AssetGroupKey;
  defaultLiquid: boolean;
  defaultTaxableLiquid: boolean;
  defaultGrowthPct: number;
  isVolatile?: boolean;
  isIlliquid?: boolean;
  isDepreciating?: boolean;
  isHomeAsset?: boolean;
  isInvestable?: boolean;
  color: string;
}

export const ASSET_CATEGORY_META: Record<AssetCategoryKey, AssetCategoryMeta> = {
  cashChecking: {
    key: "cashChecking",
    group: "liquid",
    defaultLiquid: true,
    defaultTaxableLiquid: true,
    defaultGrowthPct: 0.5,
    color: "#10b981",
  },
  savingsEmergency: {
    key: "savingsEmergency",
    group: "liquid",
    defaultLiquid: true,
    defaultTaxableLiquid: true,
    defaultGrowthPct: 4.0,
    color: "#14b8a6",
  },
  moneyMarketCd: {
    key: "moneyMarketCd",
    group: "liquid",
    defaultLiquid: true,
    defaultTaxableLiquid: true,
    defaultGrowthPct: 4.2,
    color: "#06b6d4",
  },
  taxableBrokerage: {
    key: "taxableBrokerage",
    group: "investments",
    defaultLiquid: true,
    defaultTaxableLiquid: true,
    defaultGrowthPct: 7.0,
    isInvestable: true,
    color: "#0ea5e9",
  },
  retirementAccounts: {
    key: "retirementAccounts",
    group: "investments",
    defaultLiquid: false,
    defaultTaxableLiquid: false,
    defaultGrowthPct: 7.0,
    isIlliquid: true,
    isInvestable: true,
    color: "#3b82f6",
  },
  cryptoOther: {
    key: "cryptoOther",
    group: "investments",
    defaultLiquid: true,
    defaultTaxableLiquid: true,
    defaultGrowthPct: 6.0,
    isVolatile: true,
    isInvestable: true,
    color: "#8b5cf6",
  },
  businessEquity: {
    key: "businessEquity",
    group: "investments",
    defaultLiquid: false,
    defaultTaxableLiquid: false,
    defaultGrowthPct: 5.0,
    isIlliquid: true,
    color: "#6366f1",
  },
  educationHsa: {
    key: "educationHsa",
    group: "investments",
    defaultLiquid: false,
    defaultTaxableLiquid: false,
    defaultGrowthPct: 5.5,
    isIlliquid: true,
    isInvestable: true,
    color: "#a855f7",
  },
  homeValue: {
    key: "homeValue",
    group: "property",
    defaultLiquid: false,
    defaultTaxableLiquid: false,
    defaultGrowthPct: 3.5,
    isIlliquid: true,
    isHomeAsset: true,
    color: "#f59e0b",
  },
  otherRealEstate: {
    key: "otherRealEstate",
    group: "property",
    defaultLiquid: false,
    defaultTaxableLiquid: false,
    defaultGrowthPct: 3.5,
    isIlliquid: true,
    color: "#f97316",
  },
  vehicles: {
    key: "vehicles",
    group: "property",
    defaultLiquid: false,
    defaultTaxableLiquid: false,
    defaultGrowthPct: -10.0,
    isDepreciating: true,
    isIlliquid: true,
    color: "#ec4899",
  },
  valuables: {
    key: "valuables",
    group: "property",
    defaultLiquid: false,
    defaultTaxableLiquid: false,
    defaultGrowthPct: 1.0,
    isIlliquid: true,
    color: "#eab308",
  },
  otherAsset: {
    key: "otherAsset",
    group: "other",
    defaultLiquid: false,
    defaultTaxableLiquid: false,
    defaultGrowthPct: 2.0,
    color: "#64748b",
  },
};

export const ASSET_CATEGORY_KEYS: readonly AssetCategoryKey[] = Object.keys(
  ASSET_CATEGORY_META
) as AssetCategoryKey[];

export interface LiabilityCategoryMeta {
  key: LiabilityCategoryKey;
  termGroup: LiabilityTermGroup;
  defaultAprPct: number;
  isMortgage?: boolean;
  color: string;
}

export const LIABILITY_CATEGORY_META: Record<LiabilityCategoryKey, LiabilityCategoryMeta> = {
  creditCards: {
    key: "creditCards",
    termGroup: "shortTerm",
    defaultAprPct: 21.5,
    color: "#ef4444",
  },
  personalPayday: {
    key: "personalPayday",
    termGroup: "shortTerm",
    defaultAprPct: 12.0,
    color: "#f43f5e",
  },
  medicalBills: {
    key: "medicalBills",
    termGroup: "shortTerm",
    defaultAprPct: 0.0,
    color: "#fb7185",
  },
  mortgage: {
    key: "mortgage",
    termGroup: "longTerm",
    defaultAprPct: 6.2,
    isMortgage: true,
    color: "#f97316",
  },
  autoLoans: {
    key: "autoLoans",
    termGroup: "longTerm",
    defaultAprPct: 6.8,
    color: "#ea580c",
  },
  studentLoans: {
    key: "studentLoans",
    termGroup: "longTerm",
    defaultAprPct: 5.5,
    color: "#d97706",
  },
  helocSecured: {
    key: "helocSecured",
    termGroup: "longTerm",
    defaultAprPct: 8.2,
    isMortgage: true,
    color: "#dc2626",
  },
  taxOwed: {
    key: "taxOwed",
    termGroup: "longTerm",
    defaultAprPct: 7.0,
    color: "#b91c1c",
  },
  otherLiability: {
    key: "otherLiability",
    termGroup: "longTerm",
    defaultAprPct: 6.0,
    color: "#9f1239",
  },
};

export const LIABILITY_CATEGORY_KEYS: readonly LiabilityCategoryKey[] = Object.keys(
  LIABILITY_CATEGORY_META
) as LiabilityCategoryKey[];

export type ScfAgeBandKey =
  | "under35"
  | "age35_44"
  | "age45_54"
  | "age55_64"
  | "age65_74"
  | "age75Plus";

export interface ScfAgeBand {
  key: ScfAgeBandKey;
  minAge: number;
  maxAge: number;
  medianUsd2022: number;
  meanUsd2022: number;
}

export const SCF_2022_BENCHMARKS = {
  lastVerified: "2026-12",
  sourceNote:
    "Federal Reserve Survey of Consumer Finances (SCF 2022, released Oct 2023), US family net worth in 2022 USD; published secondary summaries may differ slightly for 65–74 and 75+ (e.g., $334,700 vs $335,600).",
  bands: [
    { key: "under35", minAge: 0, maxAge: 34, medianUsd2022: 39040, meanUsd2022: 183500 },
    { key: "age35_44", minAge: 35, maxAge: 44, medianUsd2022: 135600, meanUsd2022: 549600 },
    { key: "age45_54", minAge: 45, maxAge: 54, medianUsd2022: 247200, meanUsd2022: 975800 },
    { key: "age55_64", minAge: 55, maxAge: 64, medianUsd2022: 364500, meanUsd2022: 1566900 },
    { key: "age65_74", minAge: 65, maxAge: 74, medianUsd2022: 409900, meanUsd2022: 1794600 },
    { key: "age75Plus", minAge: 75, maxAge: 150, medianUsd2022: 334700, meanUsd2022: 1624100 },
  ] as readonly ScfAgeBand[],
} as const;

export const NET_WORTH_ASSUMPTIONS = {
  lastVerified: "2026-12",
  sourceNote:
    "Illustrative planning defaults only (example — adjust to your own numbers); equity, housing, and loan rates fluctuate and are not guaranteed.",
  defaultInflationPct: 2.5,
  defaultProjectionYears: 15,
  defaultGoalNetWorth: 1000000,
  maxRowsPerSide: 25,
  minYears: 1,
  maxYears: 40,
  minGrowthPct: -50,
  maxGrowthPct: 100,
  minInflationPct: 0,
  maxInflationPct: 25,
  minAge: 18,
  maxAge: 110,
} as const;
