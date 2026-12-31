import { CURRENCY_CODES, formatMoney, round2 } from "@/lib/expansion/roommateSplitConfig";

export { CURRENCY_CODES, formatMoney, round2 };

export type PeriodUnit = "daily" | "monthly" | "yearly";
export type DistanceUnit = "km" | "mi";
export type FuelTypeId = "petrol" | "diesel" | "hybrid" | "electric" | "none";
export type DietPresetId = "vegan" | "vegetarian" | "pescatarian" | "average" | "highMeat";
export type FlightClassId = "economy" | "business";
export type OffsetTypeId = "trees" | "renewables" | "removal";
export type RecyclingLevelId = "low" | "average" | "high";

export const KM_PER_MILE = 1.609344;
export const DAYS_PER_YEAR = 365;
export const MONTHS_PER_YEAR = 12;

/**
 * Editable reference emission factors with approximate sources & years.
 * All values are illustrative averages for planning estimates only—NOT official certification.
 */
export const EMISSION_FACTORS = {
  /** DEFRA/DESNZ 2024 UK GHG Conversion Factors (kg CO2e per passenger/vehicle km, approximate). */
  carKgPerKm: {
    petrol: 0.166,
    diesel: 0.171,
    hybrid: 0.128,
    electric: 0, // computed via evKwhPerKm * gridFactorKgPerKwh
    none: 0,
  } satisfies Record<FuelTypeId, number>,
  defaultEvKwhPerKm: 0.18,
  /** Average public transit kg CO2e per passenger-km (DEFRA 2024, approximate). */
  publicTransitKgPerKm: {
    bus: 0.105,
    train: 0.041,
    metro: 0.03,
  },
  /** Average flight kg CO2e per passenger-km before radiative forcing (DEFRA 2024 / ICAO, approximate). */
  flightKgPerPaxKm: {
    shortHaul: 0.133, // avg ~800 km
    mediumHaul: 0.102, // avg ~2,500 km
    longHaul: 0.088, // avg ~6,500 km
  },
  flightDefaultKm: {
    shortHaul: 800,
    mediumHaul: 2500,
    longHaul: 6500,
  },
  flightBusinessMultiplier: {
    shortHaul: 1.5,
    mediumHaul: 2.0,
    longHaul: 2.9,
  },
  radiativeForcingMultiplier: 1.9,
  /** Natural gas heating emission factor (kg CO2e per kWh thermal, EPA/DEFRA 2024 approx). */
  naturalGasKgPerKwh: 0.184,
  /** Diet presets (kg CO2e/person/day, Scarborough et al. / Oxford 2023 approx). */
  dietDailyKg: {
    vegan: 2.9,
    vegetarian: 3.8,
    pescatarian: 4.5,
    average: 5.6,
    highMeat: 7.2,
  } satisfies Record<DietPresetId, number>,
  /** Detailed food emission factors (kg CO2e per kg food, Poore & Nemecek / OWID approx). */
  foodKgCo2ePerKg: {
    beef: 60.0,
    lamb: 24.0,
    pork: 7.2,
    chicken: 6.9,
    fish: 5.4,
    dairy: 3.2,
    eggs: 4.5,
    plantFoods: 0.9,
  },
  /** Spend-based factor for shopping/electronics/clothing (kg CO2e per base currency unit, EXIOBASE approx). */
  shoppingKgPerUnit: 0.35,
  /** Annual waste & recycling baseline per person (kg CO2e/year, approximate). */
  wasteAnnualKg: {
    low: 550,
    average: 350,
    high: 180,
  } satisfies Record<RecyclingLevelId, number>,
  /** Approximate mature tree annual CO2 absorption (kg CO2/tree/year, EPA/USDA illustrative average). */
  kgPerTreePerYear: 22,
} as const;

export interface GridPreset {
  id: string;
  labelKey: string;
  kgPerKwh: number;
}

/** Approximate electricity grid intensities (kg CO2e/kWh, Ember / IEA 2024). */
export const GRID_PRESETS: readonly GridPreset[] = [
  { id: "world", labelKey: "world", kgPerKwh: 0.48 },
  { id: "us", labelKey: "us", kgPerKwh: 0.38 },
  { id: "eu", labelKey: "eu", kgPerKwh: 0.25 },
  { id: "uk", labelKey: "uk", kgPerKwh: 0.21 },
  { id: "fr", labelKey: "fr", kgPerKwh: 0.05 },
  { id: "de", labelKey: "de", kgPerKwh: 0.38 },
  { id: "ca", labelKey: "ca", kgPerKwh: 0.12 },
  { id: "jp", labelKey: "jp", kgPerKwh: 0.45 },
  { id: "cn", labelKey: "cn", kgPerKwh: 0.56 },
  { id: "in", labelKey: "in", kgPerKwh: 0.71 },
  { id: "br", labelKey: "br", kgPerKwh: 0.09 },
  { id: "au", labelKey: "au", kgPerKwh: 0.55 },
];

export const OFFSET_PRICE_PRESETS: Record<"low" | "medium" | "high", number> = {
  low: 15,
  medium: 35,
  high: 90,
};

/** Approximate per-capita reference averages (tonnes CO2e/year, Global Carbon Project / Our World in Data). */
export const REFERENCE_AVERAGES_TONNES = {
  world: 4.7,
  eu: 6.2,
  us: 14.3,
  parisTarget: 2.0,
} as const;
