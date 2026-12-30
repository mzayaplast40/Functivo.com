export type CarTcoTab = "tco" | "depreciation" | "compare" | "keepOrSell";
export type CarTcoSubroutePreset =
  | "depreciation"
  | "total-cost-of-ownership"
  | "ev-vs-petrol"
  | "cost-per-km";

export const CAR_TCO_SUBROUTES: readonly CarTcoSubroutePreset[] = [
  "depreciation",
  "total-cost-of-ownership",
  "ev-vs-petrol",
  "cost-per-km",
] as const;

export function resolveCarTcoSubroute(raw: string): CarTcoSubroutePreset | null {
  return (CAR_TCO_SUBROUTES as readonly string[]).includes(raw)
    ? (raw as CarTcoSubroutePreset)
    : null;
}

export const CAR_TCO_CONFIG_LAST_UPDATED = "2025-05-01";

export type VehicleCategoryPresetId =
  | "mainstream_sedan"
  | "compact_suv"
  | "luxury_sedan"
  | "ev_sedan"
  | "pickup_truck"
  | "hybrid_hatch";

export type PowertrainType = "petrol" | "diesel" | "hybrid" | "ev";

export interface VehicleCategoryPreset {
  id: VehicleCategoryPresetId;
  powertrain: PowertrainType;
  defaultPriceUsd: number;
  /** Uniform illustrative declining depreciation rate (% / yr) */
  annualDepPct: number;
  /** Optional steeper Year-1 first-drive-off drop (% in year 1 when accelerated drop is toggled on) */
  year1DropPct: number;
  defaultFuelLPer100Km: number;
  defaultEvKwhPer100Km: number;
  annualInsuranceUsd: number;
  annualMaintBaseUsd: number;
  annualRegTaxUsd: number;
}

/**
 * Illustrative global depreciation & running-cost presets (not live market quotes).
 * All rates and operating figures are editable by the user in the UI.
 */
export const VEHICLE_TCO_PRESETS: readonly VehicleCategoryPreset[] = [
  {
    id: "mainstream_sedan",
    powertrain: "petrol",
    defaultPriceUsd: 30000,
    annualDepPct: 15,
    year1DropPct: 19,
    defaultFuelLPer100Km: 7.0,
    defaultEvKwhPer100Km: 16.5,
    annualInsuranceUsd: 1450,
    annualMaintBaseUsd: 650,
    annualRegTaxUsd: 260,
  },
  {
    id: "compact_suv",
    powertrain: "petrol",
    defaultPriceUsd: 36000,
    annualDepPct: 14,
    year1DropPct: 18,
    defaultFuelLPer100Km: 8.6,
    defaultEvKwhPer100Km: 18.5,
    annualInsuranceUsd: 1600,
    annualMaintBaseUsd: 780,
    annualRegTaxUsd: 320,
  },
  {
    id: "hybrid_hatch",
    powertrain: "hybrid",
    defaultPriceUsd: 32000,
    annualDepPct: 12.5,
    year1DropPct: 15,
    defaultFuelLPer100Km: 4.6,
    defaultEvKwhPer100Km: 15.0,
    annualInsuranceUsd: 1500,
    annualMaintBaseUsd: 590,
    annualRegTaxUsd: 240,
  },
  {
    id: "ev_sedan",
    powertrain: "ev",
    defaultPriceUsd: 42000,
    annualDepPct: 17.5,
    year1DropPct: 22,
    defaultFuelLPer100Km: 0,
    defaultEvKwhPer100Km: 16.5,
    annualInsuranceUsd: 1780,
    annualMaintBaseUsd: 420,
    annualRegTaxUsd: 220,
  },
  {
    id: "luxury_sedan",
    powertrain: "petrol",
    defaultPriceUsd: 58000,
    annualDepPct: 18.5,
    year1DropPct: 24,
    defaultFuelLPer100Km: 9.8,
    defaultEvKwhPer100Km: 19.5,
    annualInsuranceUsd: 2450,
    annualMaintBaseUsd: 1250,
    annualRegTaxUsd: 520,
  },
  {
    id: "pickup_truck",
    powertrain: "diesel",
    defaultPriceUsd: 46000,
    annualDepPct: 11.5,
    year1DropPct: 14,
    defaultFuelLPer100Km: 11.4,
    defaultEvKwhPer100Km: 24.0,
    annualInsuranceUsd: 1750,
    annualMaintBaseUsd: 920,
    annualRegTaxUsd: 410,
  },
] as const;

export function getVehicleTcoPreset(id: VehicleCategoryPresetId): VehicleCategoryPreset {
  return VEHICLE_TCO_PRESETS.find((p) => p.id === id) ?? VEHICLE_TCO_PRESETS[0];
}
