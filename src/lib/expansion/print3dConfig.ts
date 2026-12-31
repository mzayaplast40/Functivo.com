export type FilamentMaterialId = "pla" | "petg" | "abs" | "asa" | "tpu" | "nylon";
export type FilamentDiameterMm = 1.75 | 2.85;
export type PrinterPowerPresetId = "small" | "standard" | "enclosed" | "highTemp";
export type WasteMode = "percent" | "grams";
export type SupportedCurrencyCode = "USD" | "EUR" | "GBP" | "SAR" | "AED" | "JPY" | "INR" | "TRY" | "BRL";

export interface FilamentMaterialPreset {
  id: FilamentMaterialId;
  densityGcm3: number;
  defaultPricePerKg: number;
  typicalWatts: number;
}

export const FILAMENT_MATERIALS: readonly FilamentMaterialPreset[] = [
  { id: "pla", densityGcm3: 1.24, defaultPricePerKg: 22, typicalWatts: 100 },
  { id: "petg", densityGcm3: 1.27, defaultPricePerKg: 24, typicalWatts: 120 },
  { id: "abs", densityGcm3: 1.04, defaultPricePerKg: 23, typicalWatts: 160 },
  { id: "asa", densityGcm3: 1.07, defaultPricePerKg: 28, typicalWatts: 170 },
  { id: "tpu", densityGcm3: 1.21, defaultPricePerKg: 32, typicalWatts: 110 },
  { id: "nylon", densityGcm3: 1.14, defaultPricePerKg: 48, typicalWatts: 200 },
];

export interface PrinterPowerPreset {
  id: PrinterPowerPresetId;
  watts: number;
}

export const PRINTER_POWER_PRESETS: readonly PrinterPowerPreset[] = [
  { id: "small", watts: 80 },
  { id: "standard", watts: 100 },
  { id: "enclosed", watts: 160 },
  { id: "highTemp", watts: 250 },
];

export const CURRENCY_OPTIONS: readonly SupportedCurrencyCode[] = [
  "USD",
  "EUR",
  "GBP",
  "SAR",
  "AED",
  "JPY",
  "INR",
  "TRY",
  "BRL",
];

export const PRINT3D_LIMITS = {
  minGrams: 0.1,
  maxGrams: 50_000,
  minSpoolGrams: 50,
  maxSpoolGrams: 10_000,
  minPrice: 0,
  maxPrice: 100_000,
  minHours: 0,
  maxHours: 1000,
  minMinutes: 0,
  maxMinutes: 59,
  minWatts: 1,
  maxWatts: 5000,
  minLifetimeHours: 1,
  maxLifetimeHours: 100_000,
  minFailurePct: 0,
  maxFailurePct: 95,
  minQuantity: 1,
  maxQuantity: 10_000,
  minMarkupPct: 0,
  maxMarkupPct: 1000,
  minDensity: 0.5,
  maxDensity: 3.0,
} as const;
