export type AreaUnitMode = "imperial" | "metric"; // ft²/ft vs m²/m
export type AreaInputMode = "direct" | "dimensions";
export type InsulationLevel = "poor" | "average" | "good";
export type SunExposureLevel = "shaded" | "average" | "sunny";
export type ClimateZoneLevel = "mild" | "moderate" | "hot";
export type GlazingType = "single" | "double" | "lowE";

/**
 * Editable engineering baseline factors for room AC cooling load estimation
 * (inspired by ENERGY STAR room air conditioner chart baseline).
 */
export const BTU_FACTORS = {
  baseBtuPerSqFt: 20,
  defaultCeilingFt: 8,
  defaultCeilingM: 2.4,
  sqMToSqFt: 10.7639104,
  mToFt: 3.2808399,
  btuPerKw: 3412.14,
  wattsToBtu: 3.412,
  btuPerTon: 12000,
  occupantBaseline: 2,
  btuPerExtraOccupant: 600,
  kitchenBtu: 4000,
  sunMultiplier: {
    shaded: 0.9,
    average: 1.0,
    sunny: 1.1,
  } satisfies Record<SunExposureLevel, number>,
  insulationMultiplier: {
    poor: 1.15,
    average: 1.0,
    good: 0.9,
  } satisfies Record<InsulationLevel, number>,
  climateMultiplier: {
    mild: 0.95,
    moderate: 1.0,
    hot: 1.1,
  } satisfies Record<ClimateZoneLevel, number>,
  glazingSolarFactor: {
    single: 1.15,
    double: 1.0,
    lowE: 0.85,
  } satisfies Record<GlazingType, number>,
  /** Window area solar adjustment coefficient (% of base load shifted by glazing deviation when window % > 0). */
  windowGainScale: 0.3,
  oversizeWarningPct: 25,
  undersizeWarningPct: -1,
  professionalCalcLimitBtu: 100000,
} as const;

export const STANDARD_AC_SIZES_BTU: readonly number[] = [
  5000, 6000, 8000, 10000, 12000, 14000, 18000, 24000, 30000, 36000, 48000, 60000,
];

export const BTU_LIMITS = {
  minAreaSqFt: 20,
  maxAreaSqFt: 20000,
  minAreaSqM: 2,
  maxAreaSqM: 2000,
  minDimFt: 2,
  maxDimFt: 300,
  minDimM: 0.6,
  maxDimM: 100,
  minCeilingFt: 6,
  maxCeilingFt: 30,
  minCeilingM: 1.8,
  maxCeilingM: 10,
  minOccupants: 0,
  maxOccupants: 100,
  minWindowPct: 0,
  maxWindowPct: 100,
  minEquipmentWatts: 0,
  maxEquipmentWatts: 50000,
  minEer: 4,
  maxEer: 35,
  minElectricityPrice: 0,
  maxElectricityPrice: 10,
  minHoursPerDay: 0,
  maxHoursPerDay: 24,
} as const;
