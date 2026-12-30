/**
 * Pure TypeScript Fuel Cost, Gas Mileage Fill-Up Log & Commute Projection engine.
 * Reuses exact unit conversion constants from unitConstants.ts and rounding/parsing from percentMath.ts.
 */

import { roundDecimal, safeParseNumber } from "./percentMath";
import {
  distanceToKm,
  fuelEconomyToLPer100Km,
  kmToMiles,
  litersToUkGal,
  litersToUsGal,
  lPer100KmToAllUnits,
  pricePerUnitToPerLiter,
  volumeToLiters,
  type DistanceUnit,
  type FuelEconomyUnit,
  type VolumeUnit,
} from "./unitConstants";

// Typical tailpipe CO2 emission factors (direct combustion; excludes upstream refining).
// Sources: US EPA Greenhouse Gas Equivalencies / UK DEFRA Conversion Factors.
// Editable by the user in the UI.
export const GASOLINE_CO2_KG_PER_L = 2.31;
export const DIESEL_CO2_KG_PER_L = 2.68;

export type FuelType = "gasoline" | "diesel";

export type VehiclePresetId = "small" | "sedan" | "suv" | "truck" | "hybrid";

export interface VehiclePreset {
  id: VehiclePresetId;
  lPer100km: number;
  tankLiters: number;
  fuelType: FuelType;
}

/** Typical approximate fuel consumption values for quick selection. */
export const VEHICLE_PRESETS: readonly VehiclePreset[] = [
  { id: "small", lPer100km: 5.8, tankLiters: 42, fuelType: "gasoline" },
  { id: "sedan", lPer100km: 7.5, tankLiters: 55, fuelType: "gasoline" },
  { id: "suv", lPer100km: 9.8, tankLiters: 68, fuelType: "gasoline" },
  { id: "truck", lPer100km: 12.8, tankLiters: 88, fuelType: "diesel" },
  { id: "hybrid", lPer100km: 4.5, tankLiters: 43, fuelType: "gasoline" },
];

export interface TripLegInput {
  id: string;
  label: string;
  distanceRaw: string;
  priceRaw: string;
}

export interface TripCostInput {
  legs: readonly TripLegInput[];
  distanceUnit: DistanceUnit;
  economyRaw: string;
  economyUnit: FuelEconomyUnit;
  priceUnit: VolumeUnit;
  roundTrip: boolean;
  passengers: number;
  driverPaysShare: boolean;
  tollsParkingRaw: string;
  fuelType: FuelType;
  customCo2KgPerL?: number;
  tankLitersRaw?: string;
}

export interface ComputedTripLeg {
  id: string;
  label: string;
  distanceKm: number;
  fuelLiters: number;
  fuelCost: number;
}

export interface TripCostOutput {
  valid: boolean;
  error?: "invalidEconomy" | "invalidDistance";
  totalDistanceKm: number;
  totalDistanceMi: number;
  lPer100km: number;
  kmPerL: number;
  mpgUs: number;
  mpgUk: number;
  fuelLiters: number;
  fuelUsGal: number;
  fuelUkGal: number;
  fuelCost: number;
  extrasCost: number;
  totalTripCost: number;
  costPerKm: number;
  costPerMile: number;
  splitCount: number;
  costPerPerson: number;
  co2Kg: number;
  tankRangeKm: number | null;
  refuelStops: number | null;
  legs: ComputedTripLeg[];
}

export function calculateTripCost(input: TripCostInput): TripCostOutput {
  const ecoParsed = safeParseNumber(input.economyRaw);
  const lPer100 = fuelEconomyToLPer100Km(ecoParsed, input.economyUnit);
  if (lPer100 === null) {
    return {
      valid: false,
      error: "invalidEconomy",
      totalDistanceKm: 0,
      totalDistanceMi: 0,
      lPer100km: 0,
      kmPerL: 0,
      mpgUs: 0,
      mpgUk: 0,
      fuelLiters: 0,
      fuelUsGal: 0,
      fuelUkGal: 0,
      fuelCost: 0,
      extrasCost: 0,
      totalTripCost: 0,
      costPerKm: 0,
      costPerMile: 0,
      splitCount: 1,
      costPerPerson: 0,
      co2Kg: 0,
      tankRangeKm: null,
      refuelStops: null,
      legs: [],
    };
  }

  const mult = input.roundTrip ? 2 : 1;
  let totalDistanceKm = 0;
  let fuelLiters = 0;
  let fuelCost = 0;
  const computedLegs: ComputedTripLeg[] = [];

  for (const leg of input.legs) {
    const rawDist = safeParseNumber(leg.distanceRaw);
    const rawPrice = safeParseNumber(leg.priceRaw);
    if (!Number.isFinite(rawDist) || rawDist < 0) continue;
    const distKm = distanceToKm(rawDist, input.distanceUnit) * mult;
    const pricePerL = Number.isFinite(rawPrice) && rawPrice > 0
      ? pricePerUnitToPerLiter(rawPrice, input.priceUnit)
      : 0;
    const legLiters = (distKm * lPer100) / 100;
    const legCost = legLiters * pricePerL;

    totalDistanceKm += distKm;
    fuelLiters += legLiters;
    fuelCost += legCost;

    computedLegs.push({
      id: leg.id,
      label: leg.label,
      distanceKm: roundDecimal(distKm, 2),
      fuelLiters: roundDecimal(legLiters, 2),
      fuelCost: roundDecimal(legCost, 2),
    });
  }

  if (totalDistanceKm <= 0) {
    return {
      valid: false,
      error: "invalidDistance",
      totalDistanceKm: 0,
      totalDistanceMi: 0,
      lPer100km: roundDecimal(lPer100, 2),
      kmPerL: 0,
      mpgUs: 0,
      mpgUk: 0,
      fuelLiters: 0,
      fuelUsGal: 0,
      fuelUkGal: 0,
      fuelCost: 0,
      extrasCost: 0,
      totalTripCost: 0,
      costPerKm: 0,
      costPerMile: 0,
      splitCount: 1,
      costPerPerson: 0,
      co2Kg: 0,
      tankRangeKm: null,
      refuelStops: null,
      legs: [],
    };
  }

  const econ = lPer100KmToAllUnits(lPer100)!;
  const totalDistanceMi = kmToMiles(totalDistanceKm);
  const extrasParsed = safeParseNumber(input.tollsParkingRaw);
  const extrasCost = Number.isFinite(extrasParsed) && extrasParsed > 0 ? extrasParsed : 0;
  const totalTripCost = fuelCost + extrasCost;

  const totalPeople = Math.max(1, Math.floor(Number.isFinite(input.passengers) ? input.passengers : 1));
  const splitCount = input.driverPaysShare ? totalPeople : Math.max(1, totalPeople - 1);
  const costPerPerson = totalTripCost / splitCount;

  const co2Factor =
    typeof input.customCo2KgPerL === "number" && Number.isFinite(input.customCo2KgPerL) && input.customCo2KgPerL >= 0
      ? input.customCo2KgPerL
      : input.fuelType === "diesel"
        ? DIESEL_CO2_KG_PER_L
        : GASOLINE_CO2_KG_PER_L;
  const co2Kg = fuelLiters * co2Factor;

  const tankParsed = safeParseNumber(input.tankLitersRaw ?? "");
  let tankRangeKm: number | null = null;
  let refuelStops: number | null = null;
  if (Number.isFinite(tankParsed) && tankParsed > 0) {
    tankRangeKm = roundDecimal((tankParsed / lPer100) * 100, 0);
    // Conservative 90% usable tank factor for highway planning
    refuelStops = Math.max(0, Math.ceil(totalDistanceKm / (tankRangeKm * 0.9)) - 1);
  }

  return {
    valid: true,
    totalDistanceKm: roundDecimal(totalDistanceKm, 2),
    totalDistanceMi: roundDecimal(totalDistanceMi, 2),
    lPer100km: roundDecimal(econ.lPer100km, 2),
    kmPerL: roundDecimal(econ.kmPerL, 2),
    mpgUs: roundDecimal(econ.mpgUs, 2),
    mpgUk: roundDecimal(econ.mpgUk, 2),
    fuelLiters: roundDecimal(fuelLiters, 2),
    fuelUsGal: roundDecimal(litersToUsGal(fuelLiters), 2),
    fuelUkGal: roundDecimal(litersToUkGal(fuelLiters), 2),
    fuelCost: roundDecimal(fuelCost, 2),
    extrasCost: roundDecimal(extrasCost, 2),
    totalTripCost: roundDecimal(totalTripCost, 2),
    costPerKm: roundDecimal(totalTripCost / totalDistanceKm, 3),
    costPerMile: roundDecimal(totalTripCost / totalDistanceMi, 3),
    splitCount,
    costPerPerson: roundDecimal(costPerPerson, 2),
    co2Kg: roundDecimal(co2Kg, 2),
    tankRangeKm,
    refuelStops,
    legs: computedLegs,
  };
}

export interface FillUpEntry {
  id: string;
  dateIso: string;
  distanceKm: number;
  fuelLiters: number;
  totalCost: number;
  lPer100km: number;
  kmPerL: number;
  mpgUs: number;
  mpgUk: number;
  costPerKm: number;
}

export function calculateFillUpMetrics(params: {
  mode: "odometer" | "trip";
  odoStartRaw: string;
  odoEndRaw: string;
  tripDistanceRaw: string;
  distanceUnit: DistanceUnit;
  fuelAddedRaw: string;
  volumeUnit: VolumeUnit;
  pricePerUnitRaw: string;
}): Omit<FillUpEntry, "id" | "dateIso"> | null {
  let distRaw = 0;
  if (params.mode === "odometer") {
    const start = safeParseNumber(params.odoStartRaw);
    const end = safeParseNumber(params.odoEndRaw);
    if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return null;
    distRaw = end - start;
  } else {
    const d = safeParseNumber(params.tripDistanceRaw);
    if (!Number.isFinite(d) || d <= 0) return null;
    distRaw = d;
  }

  const fuelRaw = safeParseNumber(params.fuelAddedRaw);
  if (!Number.isFinite(fuelRaw) || fuelRaw <= 0) return null;

  const distanceKm = distanceToKm(distRaw, params.distanceUnit);
  const fuelLiters = volumeToLiters(fuelRaw, params.volumeUnit);
  if (distanceKm <= 0 || fuelLiters <= 0) return null;

  const lPer100 = (fuelLiters / distanceKm) * 100;
  const units = lPer100KmToAllUnits(lPer100);
  if (!units) return null;

  const price = safeParseNumber(params.pricePerUnitRaw);
  const totalCost =
    Number.isFinite(price) && price > 0 ? price * fuelRaw : 0;

  return {
    distanceKm: roundDecimal(distanceKm, 2),
    fuelLiters: roundDecimal(fuelLiters, 2),
    totalCost: roundDecimal(totalCost, 2),
    lPer100km: roundDecimal(units.lPer100km, 2),
    kmPerL: roundDecimal(units.kmPerL, 2),
    mpgUs: roundDecimal(units.mpgUs, 2),
    mpgUk: roundDecimal(units.mpgUk, 2),
    costPerKm: roundDecimal(totalCost / distanceKm, 3),
  };
}

export interface CommuteProjectionOutput {
  dailyCost: number;
  weeklyCost: number;
  monthlyCost: number;
  yearlyCost: number;
  yearlyDistanceKm: number;
  yearlyFuelLiters: number;
  yearlyCo2Kg: number;
}

export function calculateCommuteProjection(params: {
  oneWayDistanceKm: number;
  roundTrip: boolean;
  daysPerWeek: number;
  weeksPerYear: number;
  lPer100km: number;
  pricePerLiter: number;
  co2KgPerLiter: number;
}): CommuteProjectionOutput {
  const distPerDayKm =
    Math.max(0, params.oneWayDistanceKm) * (params.roundTrip ? 2 : 1);
  const fuelPerDay = (distPerDayKm * Math.max(0, params.lPer100km)) / 100;
  const dailyCost = fuelPerDay * Math.max(0, params.pricePerLiter);
  const daysPerWeek = Math.max(0, Math.min(7, params.daysPerWeek));
  const weeksPerYear = Math.max(0, Math.min(52, params.weeksPerYear));
  const weeklyCost = dailyCost * daysPerWeek;
  const yearlyCost = weeklyCost * weeksPerYear;
  const monthlyCost = yearlyCost / 12;
  const yearlyDistanceKm = distPerDayKm * daysPerWeek * weeksPerYear;
  const yearlyFuelLiters = fuelPerDay * daysPerWeek * weeksPerYear;

  return {
    dailyCost: roundDecimal(dailyCost, 2),
    weeklyCost: roundDecimal(weeklyCost, 2),
    monthlyCost: roundDecimal(monthlyCost, 2),
    yearlyCost: roundDecimal(yearlyCost, 2),
    yearlyDistanceKm: roundDecimal(yearlyDistanceKm, 0),
    yearlyFuelLiters: roundDecimal(yearlyFuelLiters, 1),
    yearlyCo2Kg: roundDecimal(yearlyFuelLiters * Math.max(0, params.co2KgPerLiter), 1),
  };
}

/**
 * Reuses the EV energy formula from ev-trip-planner: kWh = (DistanceKm * kWhPer100) / 100.
 */
export function calculateEvCommuteCost(params: {
  yearlyDistanceKm: number;
  kwhPer100Km: number;
  ratePerKwh: number;
  chargingEfficiencyPct?: number;
}): {
  yearlyKwh: number;
  yearlyCost: number;
  monthlyCost: number;
  costPer100Km: number;
} {
  const eff = Math.max(0.7, Math.min(1, (params.chargingEfficiencyPct ?? 90) / 100));
  const rawKwh = (Math.max(0, params.yearlyDistanceKm) * Math.max(0, params.kwhPer100Km)) / 100;
  const wallKwh = rawKwh / eff;
  const yearlyCost = wallKwh * Math.max(0, params.ratePerKwh);
  return {
    yearlyKwh: roundDecimal(wallKwh, 1),
    yearlyCost: roundDecimal(yearlyCost, 2),
    monthlyCost: roundDecimal(yearlyCost / 12, 2),
    costPer100Km: roundDecimal((Math.max(0, params.kwhPer100Km) / eff) * Math.max(0, params.ratePerKwh), 2),
  };
}

export function calculateEvSessionCost(params: {
  batteryKwh: number;
  startSocPct: number;
  targetSocPct: number;
  chargerKw: number;
  efficiencyPct: number;
  ratePerKwh: number;
  fullRangeKm: number;
}): {
  storedKwh: number;
  wallKwh: number;
  lossKwh: number;
  sessionCost: number;
  hours: number;
  rangeAddedKm: number;
  kwhPer100Km: number;
  costPer100Km: number;
} {
  const batt = Math.max(10, params.batteryKwh);
  const start = Math.max(0, Math.min(99, params.startSocPct));
  const target = Math.max(start + 1, Math.min(100, params.targetSocPct));
  const kw = Math.max(1.4, params.chargerKw);
  const eff = Math.max(0.7, Math.min(0.98, params.efficiencyPct / 100));
  const rate = Math.max(0.01, params.ratePerKwh);
  const rangeKm = Math.max(80, params.fullRangeKm);

  const deltaPct = (target - start) / 100;
  const storedKwh = batt * deltaPct;
  const wallKwh = storedKwh / eff;
  const lossKwh = wallKwh - storedKwh;
  const sessionCost = wallKwh * rate;
  const hours = wallKwh / kw;
  const rangeAddedKm = rangeKm * deltaPct;
  const kwhPer100Km = (batt / rangeKm) * 100;
  const commuteEquiv = calculateEvCommuteCost({
    yearlyDistanceKm: 100,
    kwhPer100Km,
    ratePerKwh: rate,
    chargingEfficiencyPct: eff * 100,
  });

  return {
    storedKwh,
    wallKwh,
    lossKwh,
    sessionCost,
    hours,
    rangeAddedKm,
    kwhPer100Km,
    costPer100Km: commuteEquiv.costPer100Km,
  };
}

export function serializeFuelCsv(rows: readonly ComputedTripLeg[]): string {
  const header = "Leg,Distance (km),Fuel (L),Fuel Cost";
  const body = rows.map(
    (r) => `"${r.label.replace(/"/g, '""')}",${r.distanceKm},${r.fuelLiters},${r.fuelCost}`
  );
  return [header, ...body].join("\n");
}
