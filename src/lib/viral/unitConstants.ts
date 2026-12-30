/**
 * Shared exact SI <-> Imperial conversion constants and helpers.
 * Used by both Fuel Cost & Gas Mileage (Phase 7) and the global Unit Converter.
 */

export const KM_PER_MILE = 1.609344;
export const MILES_PER_KM = 1 / KM_PER_MILE; // ~0.621371192237334
export const FEET_PER_METER = 3.280839895013123;
export const LITERS_PER_US_GAL = 3.785411784;
export const LITERS_PER_UK_GAL = 4.54609;

// Exact derived fuel-economy conversion factors:
// MPG(US) = (100 * LITERS_PER_US_GAL) / (KM_PER_MILE * L/100km) = 235.21458333...
// MPG(UK) = (100 * LITERS_PER_UK_GAL) / (KM_PER_MILE * L/100km) = 282.48093633...
export const MPG_US_FACTOR = (100 * LITERS_PER_US_GAL) / KM_PER_MILE;
export const MPG_UK_FACTOR = (100 * LITERS_PER_UK_GAL) / KM_PER_MILE;

export type DistanceUnit = "km" | "mi";
export type VolumeUnit = "L" | "usGal" | "ukGal";
export type FuelEconomyUnit = "lPer100km" | "kmPerL" | "mpgUs" | "mpgUk";

export function kmToMiles(km: number): number {
  return km * MILES_PER_KM;
}

export function milesToKm(mi: number): number {
  return mi * KM_PER_MILE;
}

export function litersToUsGal(liters: number): number {
  return liters / LITERS_PER_US_GAL;
}

export function usGalToLiters(gal: number): number {
  return gal * LITERS_PER_US_GAL;
}

export function litersToUkGal(liters: number): number {
  return liters / LITERS_PER_UK_GAL;
}

export function ukGalToLiters(gal: number): number {
  return gal * LITERS_PER_UK_GAL;
}

export function distanceToKm(value: number, unit: DistanceUnit): number {
  return unit === "mi" ? milesToKm(value) : value;
}

export function volumeToLiters(value: number, unit: VolumeUnit): number {
  if (unit === "usGal") return usGalToLiters(value);
  if (unit === "ukGal") return ukGalToLiters(value);
  return value;
}

export function pricePerUnitToPerLiter(price: number, unit: VolumeUnit): number {
  if (unit === "usGal") return price / LITERS_PER_US_GAL;
  if (unit === "ukGal") return price / LITERS_PER_UK_GAL;
  return price;
}

/**
 * Converts any positive fuel economy figure into L/100km.
 * Returns null if value is zero, negative, or non-finite.
 */
export function fuelEconomyToLPer100Km(
  value: number,
  unit: FuelEconomyUnit
): number | null {
  if (!Number.isFinite(value) || value <= 0) return null;
  switch (unit) {
    case "lPer100km":
      return value;
    case "kmPerL":
      return 100 / value;
    case "mpgUs":
      return MPG_US_FACTOR / value;
    case "mpgUk":
      return MPG_UK_FACTOR / value;
  }
}

export function lPer100KmToAllUnits(lPer100: number): {
  lPer100km: number;
  kmPerL: number;
  mpgUs: number;
  mpgUk: number;
} | null {
  if (!Number.isFinite(lPer100) || lPer100 <= 0) return null;
  return {
    lPer100km: lPer100,
    kmPerL: 100 / lPer100,
    mpgUs: MPG_US_FACTOR / lPer100,
    mpgUk: MPG_UK_FACTOR / lPer100,
  };
}

// ─── Phase 8: Length, Area & Electrical Power Conversion Extensions ─────────
export const METERS_PER_FOOT = 0.3048; // exact international foot
export const METERS_PER_INCH = 0.0254; // exact international inch
export const METERS_PER_YARD = 0.9144; // exact international yard
export const SQM_PER_SQFT = METERS_PER_FOOT * METERS_PER_FOOT; // 0.09290304 exact
export const SQFT_PER_SQM = 1 / SQM_PER_SQFT; // ~10.763910416709722
export const SQM_PER_SQYD = METERS_PER_YARD * METERS_PER_YARD; // 0.83612736 exact
export const SQM_PER_ACRE = 4046.8564224; // exact international acre
export const SQM_PER_HECTARE = 10_000;

export const WATTS_PER_HP = 745.6998715822702; // mechanical horsepower
export const WATTS_PER_BTU_H = 0.2930710701722222; // IT BTU/hour

export type LengthUnit = "ft" | "in" | "yd" | "m" | "cm" | "mm";
export type AreaUnit = "ft2" | "m2" | "yd2" | "acre" | "hectare";

export function lengthToMeters(value: number, unit: LengthUnit): number {
  if (!Number.isFinite(value)) return 0;
  switch (unit) {
    case "ft":
      return value * METERS_PER_FOOT;
    case "in":
      return value * METERS_PER_INCH;
    case "yd":
      return value * METERS_PER_YARD;
    case "m":
      return value;
    case "cm":
      return value / 100;
    case "mm":
      return value / 1000;
  }
}

export function metersToLength(meters: number, unit: LengthUnit): number {
  if (!Number.isFinite(meters)) return 0;
  switch (unit) {
    case "ft":
      return meters / METERS_PER_FOOT;
    case "in":
      return meters / METERS_PER_INCH;
    case "yd":
      return meters / METERS_PER_YARD;
    case "m":
      return meters;
    case "cm":
      return meters * 100;
    case "mm":
      return meters * 1000;
  }
}

export function areaToSqMeters(value: number, unit: AreaUnit): number {
  if (!Number.isFinite(value)) return 0;
  switch (unit) {
    case "ft2":
      return value * SQM_PER_SQFT;
    case "m2":
      return value;
    case "yd2":
      return value * SQM_PER_SQYD;
    case "acre":
      return value * SQM_PER_ACRE;
    case "hectare":
      return value * SQM_PER_HECTARE;
  }
}

export function sqMetersToArea(sqm: number, unit: AreaUnit): number {
  if (!Number.isFinite(sqm)) return 0;
  switch (unit) {
    case "ft2":
      return sqm / SQM_PER_SQFT;
    case "m2":
      return sqm;
    case "yd2":
      return sqm / SQM_PER_SQYD;
    case "acre":
      return sqm / SQM_PER_ACRE;
    case "hectare":
      return sqm / SQM_PER_HECTARE;
  }
}

export function sqMetersToAllAreaUnits(sqm: number): {
  ft2: number;
  m2: number;
  yd2: number;
  acre: number;
  hectare: number;
} {
  return {
    ft2: sqMetersToArea(sqm, "ft2"),
    m2: sqm,
    yd2: sqMetersToArea(sqm, "yd2"),
    acre: sqMetersToArea(sqm, "acre"),
    hectare: sqMetersToArea(sqm, "hectare"),
  };
}

/** Converts ft²/US gal into m²/L (and vice versa). */
export function sqFtPerUsGalToSqMPerLiter(sqFtPerGal: number): number {
  if (!Number.isFinite(sqFtPerGal) || sqFtPerGal <= 0) return 0;
  return (sqFtPerGal * SQM_PER_SQFT) / LITERS_PER_US_GAL;
}

export function sqMPerLiterToSqFtPerUsGal(sqMPerL: number): number {
  if (!Number.isFinite(sqMPerL) || sqMPerL <= 0) return 0;
  return (sqMPerL * LITERS_PER_US_GAL) / SQM_PER_SQFT;
}

export function hpToWatts(hp: number): number {
  return Number.isFinite(hp) ? hp * WATTS_PER_HP : 0;
}

export function btuPerHourToWatts(btuPerHour: number): number {
  return Number.isFinite(btuPerHour) ? btuPerHour * WATTS_PER_BTU_H : 0;
}

export function ampsVoltsToWatts(amps: number, volts: number, powerFactor = 1): number {
  if (!Number.isFinite(amps) || !Number.isFinite(volts) || !Number.isFinite(powerFactor)) return 0;
  return amps * volts * Math.max(0, Math.min(1, powerFactor));
}

