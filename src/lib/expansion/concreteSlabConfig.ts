export type SlabUnitSystem = "imperial" | "metric";
export type SlabShape = "rectangle" | "circle" | "lShape" | "custom";
export type ConcreteMaterialMode = "readyMix" | "bagged" | "siteMixed";
export type ReinforcementType = "none" | "mesh" | "rebar";
export type ImperialBagSize = "40lb" | "50lb" | "60lb" | "80lb";
export type MetricBagSize = "20kg" | "25kg" | "30kg";
export type RebarBarSize = "3" | "4" | "5";
export type CurrencyCode =
  | "USD"
  | "EUR"
  | "GBP"
  | "CAD"
  | "AUD"
  | "SAR"
  | "AED"
  | "INR"
  | "TRY"
  | "BRL"
  | "JPY"
  | "CNY"
  | "RUB"
  | "KRW"
  | "IDR"
  | "BDT"
  | "PKR";

export interface AssumptionConstant<T> {
  value: T;
  lastVerified: string;
  sourceNote: string;
}

export const CONCRETE_LIMITS = {
  maxCustomSections: 6,
  minDimension: 0.01,
  maxDimensionFt: 2000,
  maxQuantity: 500,
  thinWarningIn: 3,
  thickWarningIn: 12,
  maxWastePct: 50,
} as const;

export const UNIT_FACTORS = {
  ftPerMeter: 1 / 0.3048,
  meterPerFt: 0.3048,
  inPerCm: 1 / 2.54,
  cmPerIn: 2.54,
  ft3PerYd3: 27,
  ft3PerM3: 1 / 0.028316846592,
  m3PerFt3: 0.028316846592,
  m3PerYd3: 0.764554857984,
  lbPerKg: 2.20462262185,
  kgPerLb: 0.45359237,
  lbPerShortTon: 2000,
} as const;

export const BAG_SPECS: Record<
  ImperialBagSize | MetricBagSize,
  {
    system: SlabUnitSystem;
    weightDisplay: string;
    weightLb: number;
    weightKg: number;
    yieldFt3: number;
    yieldM3: number;
    lastVerified: string;
    sourceNote: string;
  }
> = {
  "40lb": {
    system: "imperial",
    weightDisplay: "40 lb",
    weightLb: 40,
    weightKg: 18.14,
    yieldFt3: 0.3,
    yieldM3: 0.3 * 0.028316846592,
    lastVerified: "2026-12",
    sourceNote: "Standard US 40 lb premix concrete yield (~0.30 ft³ / 90 bags per yd³).",
  },
  "50lb": {
    system: "imperial",
    weightDisplay: "50 lb",
    weightLb: 50,
    weightKg: 22.68,
    yieldFt3: 0.375,
    yieldM3: 0.375 * 0.028316846592,
    lastVerified: "2026-12",
    sourceNote: "Standard US 50 lb premix concrete yield (~0.375 ft³ / 72 bags per yd³).",
  },
  "60lb": {
    system: "imperial",
    weightDisplay: "60 lb",
    weightLb: 60,
    weightKg: 27.22,
    yieldFt3: 0.45,
    yieldM3: 0.45 * 0.028316846592,
    lastVerified: "2026-12",
    sourceNote: "Standard US 60 lb premix concrete yield (~0.45 ft³ / 60 bags per yd³).",
  },
  "80lb": {
    system: "imperial",
    weightDisplay: "80 lb",
    weightLb: 80,
    weightKg: 36.29,
    yieldFt3: 0.6,
    yieldM3: 0.6 * 0.028316846592,
    lastVerified: "2026-12",
    sourceNote: "Standard US 80 lb premix concrete yield (~0.60 ft³ / 45 bags per yd³).",
  },
  "20kg": {
    system: "metric",
    weightDisplay: "20 kg",
    weightLb: 44.09,
    weightKg: 20,
    yieldFt3: 0.01 / 0.028316846592,
    yieldM3: 0.01,
    lastVerified: "2026-12",
    sourceNote: "Typical 20 kg dry concrete bag yields ~0.010 m³ (10 L), editable for brand specs.",
  },
  "25kg": {
    system: "metric",
    weightDisplay: "25 kg",
    weightLb: 55.12,
    weightKg: 25,
    yieldFt3: 0.0125 / 0.028316846592,
    yieldM3: 0.0125,
    lastVerified: "2026-12",
    sourceNote: "Typical 25 kg dry concrete bag yields ~0.0125 m³ (12.5 L), editable.",
  },
  "30kg": {
    system: "metric",
    weightDisplay: "30 kg",
    weightLb: 66.14,
    weightKg: 30,
    yieldFt3: 0.015 / 0.028316846592,
    yieldM3: 0.015,
    lastVerified: "2026-12",
    sourceNote: "Typical 30 kg dry concrete bag yields ~0.015 m³ (15 L), editable.",
  },
};

export interface SiteMixRatioPreset {
  id: "1_2_4" | "1_15_3" | "1_2_3";
  cement: number;
  sand: number;
  aggregate: number;
  label: string;
}

export const SITE_MIX_PRESETS: readonly SiteMixRatioPreset[] = [
  { id: "1_2_4", cement: 1, sand: 2, aggregate: 4, label: "1 : 2 : 4 (~M15 / 2200 psi)" },
  { id: "1_15_3", cement: 1, sand: 1.5, aggregate: 3, label: "1 : 1.5 : 3 (~M20 / 3000 psi)" },
  { id: "1_2_3", cement: 1, sand: 2, aggregate: 3, label: "1 : 2 : 3 (~3500–4000 psi)" },
] as const;

export const REBAR_SPECS: Record<
  RebarBarSize,
  {
    usLabel: string;
    metricLabel: string;
    diameterIn: number;
    diameterMm: number;
    lbPerFt: number;
    kgPerM: number;
  }
> = {
  "3": { usLabel: "#3 (3/8 in)", metricLabel: "10 mm", diameterIn: 0.375, diameterMm: 9.5, lbPerFt: 0.376, kgPerM: 0.56 },
  "4": { usLabel: "#4 (1/2 in)", metricLabel: "12 mm", diameterIn: 0.5, diameterMm: 12.7, lbPerFt: 0.668, kgPerM: 0.994 },
  "5": { usLabel: "#5 (5/8 in)", metricLabel: "16 mm", diameterIn: 0.625, diameterMm: 15.9, lbPerFt: 1.043, kgPerM: 1.552 },
};

export const CONCRETE_ASSUMPTIONS = {
  dryVolumeFactor: {
    value: 1.54,
    lastVerified: "2026-12",
    sourceNote: "Standard civil engineering dry-to-wet bulking/void factor (~54% void space in dry cement+sand+coarse aggregate).",
  },
  concreteDensityLbFt3: {
    value: 150,
    lastVerified: "2026-12",
    sourceNote: "Normal-weight cured concrete density (~150 lb/ft³ ≈ 2,400 kg/m³ per ACI 211).",
  },
  gravelDensityLbFt3: {
    value: 105,
    lastVerified: "2026-12",
    sourceNote: "Compacted crushed stone / road base density (~105 lb/ft³ ≈ 1,680 kg/m³).",
  },
  gravelCompactionFactor: {
    value: 1.2,
    lastVerified: "2026-12",
    sourceNote: "Typical 15–25% compaction allowance for loose crushed stone subbase.",
  },
  truckCapacityYd3: {
    value: 10,
    lastVerified: "2026-12",
    sourceNote: "Standard North American ready-mix mixer truck drum capacity (10 yd³; metric ~8 m³).",
  },
  cementBulkKgM3: {
    value: 1440,
    lastVerified: "2026-12",
    sourceNote: "Ordinary Portland cement bulk density (~1,440 kg/m³ ≈ 90 lb/ft³; 50 kg or 94 lb bag).",
  },
  examplePricesUsd: {
    value: {
      readyMixPerYd3: 165,
      bagPrice80lb: 6.75,
      rebarPerStick20ft: 14.5,
      meshPerSheet: 12,
      gravelPerTon: 38,
      deliveryFee: 95,
      shortLoadFee: 125,
      shortLoadThresholdYd3: 4,
      laborTotal: 0,
    },
    lastVerified: "2026-12",
    sourceNote: "Example US retail & ready-mix benchmarks — adjust all prices to local supplier quotes.",
  },
} as const;

export const CURRENCY_META: Record<CurrencyCode, { symbol: string; decimals: number }> = {
  USD: { symbol: "$", decimals: 2 },
  EUR: { symbol: "€", decimals: 2 },
  GBP: { symbol: "£", decimals: 2 },
  CAD: { symbol: "CA$", decimals: 2 },
  AUD: { symbol: "A$", decimals: 2 },
  SAR: { symbol: "SAR", decimals: 2 },
  AED: { symbol: "AED", decimals: 2 },
  INR: { symbol: "₹", decimals: 2 },
  TRY: { symbol: "₺", decimals: 2 },
  BRL: { symbol: "R$", decimals: 2 },
  JPY: { symbol: "¥", decimals: 0 },
  CNY: { symbol: "¥", decimals: 2 },
  RUB: { symbol: "₽", decimals: 2 },
  KRW: { symbol: "₩", decimals: 0 },
  IDR: { symbol: "Rp", decimals: 0 },
  BDT: { symbol: "৳", decimals: 2 },
  PKR: { symbol: "Rs", decimals: 0 },
};

export const THICKNESS_PRESETS_IN = [
  { id: "patio", inches: 4, mm: 100 },
  { id: "driveway", inches: 5, mm: 125 },
  { id: "garage", inches: 6, mm: 150 },
  { id: "heavy", inches: 8, mm: 200 },
] as const;

export const REBAR_SPACING_PRESETS_IN = [12, 16, 18, 24] as const;
