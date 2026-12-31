import {
  DAYS_PER_YEAR,
  EMISSION_FACTORS,
  KM_PER_MILE,
  MONTHS_PER_YEAR,
  REFERENCE_AVERAGES_TONNES,
  round2,
  type DietPresetId,
  type DistanceUnit,
  type FlightClassId,
  type FuelTypeId,
  type OffsetTypeId,
  type PeriodUnit,
  type RecyclingLevelId,
} from "@/lib/expansion/carbonFootprintConfig";

export interface DetailedFoodKgPerWeek {
  beef: number;
  lamb: number;
  pork: number;
  chicken: number;
  fish: number;
  dairy: number;
  eggs: number;
  plantFoods: number;
}

export interface CarbonFootprintInput {
  currency: string;
  displayPeriod: PeriodUnit;
  distanceUnit: DistanceUnit;
  // Transport
  carDistancePerYear: number;
  fuelType: FuelTypeId;
  customFactorKgPerKm: number; // > 0 overrides preset (always interpreted in kg CO2e/km)
  evKwhPerKm: number;
  carPassengers: number;
  busKmPerYear: number;
  trainKmPerYear: number;
  metroKmPerYear: number;
  shortHaulFlightsPerYear: number;
  mediumHaulFlightsPerYear: number;
  longHaulFlightsPerYear: number;
  flightClass: FlightClassId;
  includeRadiativeForcing: boolean;
  // Home energy
  electricityKwhPerMonth: number;
  gridPresetId: string;
  gridFactorKgPerKwh: number;
  renewablePct: number;
  naturalGasKwhPerMonth: number;
  householdSize: number;
  // Food
  useDetailedFood: boolean;
  dietPreset: DietPresetId;
  foodKgPerWeek: DetailedFoodKgPerWeek;
  foodWastePct: number;
  // Consumption
  shoppingSpendPerMonth: number;
  recyclingLevel: RecyclingLevelId;
  // Offset & targets
  offsetPricePerTonne: number;
  offsetType: OffsetTypeId;
  personalTargetReductionPct: number;
  referenceRegion: keyof typeof REFERENCE_AVERAGES_TONNES;
}

export interface ReductionLever {
  id: "driving" | "ev" | "flights" | "renewable" | "diet";
  annualSavingsKg: number;
  annualSavingsTonnes: number;
  pctOfTotal: number;
}

export interface CarbonFootprintResult {
  isValid: boolean;
  errors: string[];
  warnings: {
    highEmissions: boolean;
    zeroHouseholdFallback: boolean;
    zeroPassengersFallback: boolean;
  };
  domainsKgPerYear: {
    car: number;
    publicTransit: number;
    flights: number;
    electricity: number;
    heating: number;
    food: number;
    consumption: number;
    waste: number;
  };
  groupedKgPerYear: {
    transport: number;
    homeEnergy: number;
    food: number;
    consumption: number;
  };
  totalKgPerYear: number;
  totalTonnesPerYear: number;
  totalKgPerMonth: number;
  totalKgPerDay: number;
  referenceTonnesPerYear: number;
  targetTonnesPerYear: number;
  vsReferencePct: number;
  offsetCostPerYear: number;
  offsetCostPerMonth: number;
  offsetCostPerDay: number;
  treesEquivalentPerYear: number;
  topLevers: ReductionLever[];
  projectionYears: Array<{
    year: number;
    baselineCumulativeTonnes: number;
    withLeversCumulativeTonnes: number;
  }>;
  effectiveCarFactorKgPerKm: number;
}

function clampNonNeg(v: number, max = 1e8): number {
  if (!Number.isFinite(v)) return 0;
  return Math.max(0, Math.min(max, v));
}

/**
 * Pure, unit-testable computation for the Personal Carbon Footprint & Offset Calculator.
 * Every emission factor comes from EMISSION_FACTORS (editable reference constants).
 */
export function calculateCarbonFootprint(input: CarbonFootprintInput): CarbonFootprintResult {
  const errors: string[] = [];
  const warnings = {
    highEmissions: false,
    zeroHouseholdFallback: false,
    zeroPassengersFallback: false,
  };

  const toKm = (dist: number) => (input.distanceUnit === "mi" ? dist * KM_PER_MILE : dist);

  let householdSize = Math.round(clampNonNeg(input.householdSize, 50));
  if (householdSize < 1) {
    warnings.zeroHouseholdFallback = true;
    householdSize = 1;
  }

  let carPassengers = Math.round(clampNonNeg(input.carPassengers, 12));
  if (carPassengers < 1) {
    warnings.zeroPassengersFallback = true;
    carPassengers = 1;
  }

  const gridFactor = clampNonNeg(input.gridFactorKgPerKwh, 5);
  const renewablePct = Math.max(0, Math.min(100, clampNonNeg(input.renewablePct, 100)));

  // 1. Transport
  const carKm = toKm(clampNonNeg(input.carDistancePerYear, 500000));
  const evKwhKm = clampNonNeg(input.evKwhPerKm, 2) || EMISSION_FACTORS.defaultEvKwhPerKm;
  const presetCarFactor =
    input.fuelType === "electric"
      ? evKwhKm * gridFactor * (1 - renewablePct / 100)
      : EMISSION_FACTORS.carKgPerKm[input.fuelType];
  const effectiveCarFactor =
    input.customFactorKgPerKm > 0 && input.fuelType !== "none"
      ? clampNonNeg(input.customFactorKgPerKm, 5)
      : presetCarFactor;
  const carKg = (carKm * effectiveCarFactor) / carPassengers;

  const busKm = toKm(clampNonNeg(input.busKmPerYear, 200000));
  const trainKm = toKm(clampNonNeg(input.trainKmPerYear, 200000));
  const metroKm = toKm(clampNonNeg(input.metroKmPerYear, 200000));
  const publicTransitKg =
    busKm * EMISSION_FACTORS.publicTransitKgPerKm.bus +
    trainKm * EMISSION_FACTORS.publicTransitKgPerKm.train +
    metroKm * EMISSION_FACTORS.publicTransitKgPerKm.metro;

  const rf = input.includeRadiativeForcing ? EMISSION_FACTORS.radiativeForcingMultiplier : 1;
  const classMult = (type: "shortHaul" | "mediumHaul" | "longHaul") =>
    input.flightClass === "business" ? EMISSION_FACTORS.flightBusinessMultiplier[type] : 1;

  const shortFlights = clampNonNeg(input.shortHaulFlightsPerYear, 200);
  const medFlights = clampNonNeg(input.mediumHaulFlightsPerYear, 200);
  const longFlights = clampNonNeg(input.longHaulFlightsPerYear, 100);

  const flightsKg =
    (shortFlights * EMISSION_FACTORS.flightDefaultKm.shortHaul * EMISSION_FACTORS.flightKgPerPaxKm.shortHaul * classMult("shortHaul") +
      medFlights * EMISSION_FACTORS.flightDefaultKm.mediumHaul * EMISSION_FACTORS.flightKgPerPaxKm.mediumHaul * classMult("mediumHaul") +
      longFlights * EMISSION_FACTORS.flightDefaultKm.longHaul * EMISSION_FACTORS.flightKgPerPaxKm.longHaul * classMult("longHaul")) *
    rf;

  // 2. Home energy (shared across household)
  const elecKwhYr = clampNonNeg(input.electricityKwhPerMonth, 50000) * MONTHS_PER_YEAR;
  const electricityKg = (elecKwhYr * gridFactor * (1 - renewablePct / 100)) / householdSize;
  const gasKwhYr = clampNonNeg(input.naturalGasKwhPerMonth, 50000) * MONTHS_PER_YEAR;
  const heatingKg = (gasKwhYr * EMISSION_FACTORS.naturalGasKgPerKwh) / householdSize;

  // 3. Food
  const wasteMult = 1 + Math.max(0, Math.min(80, clampNonNeg(input.foodWastePct, 80))) / 100;
  let foodKgBase = 0;
  if (input.useDetailedFood) {
    const f = input.foodKgPerWeek;
    const weeklyKg =
      clampNonNeg(f.beef, 100) * EMISSION_FACTORS.foodKgCo2ePerKg.beef +
      clampNonNeg(f.lamb, 100) * EMISSION_FACTORS.foodKgCo2ePerKg.lamb +
      clampNonNeg(f.pork, 100) * EMISSION_FACTORS.foodKgCo2ePerKg.pork +
      clampNonNeg(f.chicken, 100) * EMISSION_FACTORS.foodKgCo2ePerKg.chicken +
      clampNonNeg(f.fish, 100) * EMISSION_FACTORS.foodKgCo2ePerKg.fish +
      clampNonNeg(f.dairy, 100) * EMISSION_FACTORS.foodKgCo2ePerKg.dairy +
      clampNonNeg(f.eggs, 100) * EMISSION_FACTORS.foodKgCo2ePerKg.eggs +
      clampNonNeg(f.plantFoods, 200) * EMISSION_FACTORS.foodKgCo2ePerKg.plantFoods;
    foodKgBase = weeklyKg * 52;
  } else {
    foodKgBase = EMISSION_FACTORS.dietDailyKg[input.dietPreset] * DAYS_PER_YEAR;
  }
  const foodKg = foodKgBase * wasteMult;

  // 4. Consumption & waste
  const consumptionKg = clampNonNeg(input.shoppingSpendPerMonth, 500000) * MONTHS_PER_YEAR * EMISSION_FACTORS.shoppingKgPerUnit;
  const wasteKg = EMISSION_FACTORS.wasteAnnualKg[input.recyclingLevel];

  const transportTotal = carKg + publicTransitKg + flightsKg;
  const homeTotal = electricityKg + heatingKg;
  const consumptionTotal = consumptionKg + wasteKg;
  const totalKgPerYear = transportTotal + homeTotal + foodKg + consumptionTotal;
  const totalTonnesPerYear = totalKgPerYear / 1000;

  if (totalTonnesPerYear > 40) warnings.highEmissions = true;

  const referenceTonnesPerYear = REFERENCE_AVERAGES_TONNES[input.referenceRegion];
  const reductionPct = Math.max(0, Math.min(90, clampNonNeg(input.personalTargetReductionPct, 90)));
  const targetTonnesPerYear = totalTonnesPerYear * (1 - reductionPct / 100);
  const vsReferencePct =
    referenceTonnesPerYear > 0
      ? ((totalTonnesPerYear - referenceTonnesPerYear) / referenceTonnesPerYear) * 100
      : 0;

  const offsetPrice = clampNonNeg(input.offsetPricePerTonne, 2000);
  const offsetCostPerYear = totalTonnesPerYear * offsetPrice;
  const treesEquivalentPerYear = totalKgPerYear / EMISSION_FACTORS.kgPerTreePerYear;

  // Auto-generate top 3 reduction levers
  const candidateLevers: ReductionLever[] = [];
  if (carKg > 0) {
    candidateLevers.push({
      id: "driving",
      annualSavingsKg: round2(carKg * 0.2),
      annualSavingsTonnes: round2((carKg * 0.2) / 1000),
      pctOfTotal: totalKgPerYear > 0 ? round2(((carKg * 0.2) / totalKgPerYear) * 100) : 0,
    });
    if (input.fuelType !== "electric" && input.fuelType !== "none") {
      const evAlt = (carKm * evKwhKm * gridFactor * (1 - renewablePct / 100)) / carPassengers;
      const evSave = Math.max(0, carKg - evAlt);
      if (evSave > 0) {
        candidateLevers.push({
          id: "ev",
          annualSavingsKg: round2(evSave),
          annualSavingsTonnes: round2(evSave / 1000),
          pctOfTotal: totalKgPerYear > 0 ? round2((evSave / totalKgPerYear) * 100) : 0,
        });
      }
    }
  }
  if (flightsKg > 0) {
    const save = flightsKg * 0.5;
    candidateLevers.push({
      id: "flights",
      annualSavingsKg: round2(save),
      annualSavingsTonnes: round2(save / 1000),
      pctOfTotal: totalKgPerYear > 0 ? round2((save / totalKgPerYear) * 100) : 0,
    });
  }
  if (electricityKg > 0 && renewablePct < 100) {
    candidateLevers.push({
      id: "renewable",
      annualSavingsKg: round2(electricityKg),
      annualSavingsTonnes: round2(electricityKg / 1000),
      pctOfTotal: totalKgPerYear > 0 ? round2((electricityKg / totalKgPerYear) * 100) : 0,
    });
  }
  const vegBaseline = EMISSION_FACTORS.dietDailyKg.vegetarian * DAYS_PER_YEAR * wasteMult;
  if (foodKg > vegBaseline + 50) {
    const save = foodKg - vegBaseline;
    candidateLevers.push({
      id: "diet",
      annualSavingsKg: round2(save),
      annualSavingsTonnes: round2(save / 1000),
      pctOfTotal: totalKgPerYear > 0 ? round2((save / totalKgPerYear) * 100) : 0,
    });
  }

  const topLevers = candidateLevers
    .sort((a, b) => b.annualSavingsKg - a.annualSavingsKg)
    .slice(0, 3);

  const leverSavingsTonnes = Math.min(
    totalTonnesPerYear * 0.85,
    topLevers.reduce((sum, l) => sum + l.annualSavingsTonnes, 0)
  );
  const reducedAnnualTonnes = Math.max(0, totalTonnesPerYear - leverSavingsTonnes);

  const projectionYears = Array.from({ length: 10 }, (_, idx) => {
    const year = idx + 1;
    return {
      year,
      baselineCumulativeTonnes: round2(totalTonnesPerYear * year),
      withLeversCumulativeTonnes: round2(reducedAnnualTonnes * year),
    };
  });

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    domainsKgPerYear: {
      car: round2(carKg),
      publicTransit: round2(publicTransitKg),
      flights: round2(flightsKg),
      electricity: round2(electricityKg),
      heating: round2(heatingKg),
      food: round2(foodKg),
      consumption: round2(consumptionKg),
      waste: round2(wasteKg),
    },
    groupedKgPerYear: {
      transport: round2(transportTotal),
      homeEnergy: round2(homeTotal),
      food: round2(foodKg),
      consumption: round2(consumptionTotal),
    },
    totalKgPerYear: round2(totalKgPerYear),
    totalTonnesPerYear: round2(totalTonnesPerYear),
    totalKgPerMonth: round2(totalKgPerYear / MONTHS_PER_YEAR),
    totalKgPerDay: round2(totalKgPerYear / DAYS_PER_YEAR),
    referenceTonnesPerYear,
    targetTonnesPerYear: round2(targetTonnesPerYear),
    vsReferencePct: round2(vsReferencePct),
    offsetCostPerYear: round2(offsetCostPerYear),
    offsetCostPerMonth: round2(offsetCostPerYear / MONTHS_PER_YEAR),
    offsetCostPerDay: round2(offsetCostPerYear / DAYS_PER_YEAR),
    treesEquivalentPerYear: round2(treesEquivalentPerYear),
    topLevers,
    projectionYears,
    effectiveCarFactorKgPerKm: round2(effectiveCarFactor * 1000) / 1000,
  };
}

export function createDefaultCarbonScenarioA(): CarbonFootprintInput {
  return {
    currency: "USD",
    displayPeriod: "yearly",
    distanceUnit: "km",
    carDistancePerYear: 8000,
    fuelType: "petrol",
    customFactorKgPerKm: 0,
    evKwhPerKm: EMISSION_FACTORS.defaultEvKwhPerKm,
    carPassengers: 1,
    busKmPerYear: 600,
    trainKmPerYear: 400,
    metroKmPerYear: 300,
    shortHaulFlightsPerYear: 2,
    mediumHaulFlightsPerYear: 0,
    longHaulFlightsPerYear: 0,
    flightClass: "economy",
    includeRadiativeForcing: false,
    electricityKwhPerMonth: 250,
    gridPresetId: "world",
    gridFactorKgPerKwh: 0.48,
    renewablePct: 0,
    naturalGasKwhPerMonth: 0,
    householdSize: 1,
    useDetailedFood: false,
    dietPreset: "average",
    foodKgPerWeek: {
      beef: 0.4,
      lamb: 0,
      pork: 0.3,
      chicken: 0.7,
      fish: 0.2,
      dairy: 1.5,
      eggs: 0.3,
      plantFoods: 4.5,
    },
    foodWastePct: 0,
    shoppingSpendPerMonth: 150,
    recyclingLevel: "average",
    offsetPricePerTonne: 35,
    offsetType: "renewables",
    personalTargetReductionPct: 25,
    referenceRegion: "world",
  };
}

export function createDefaultCarbonScenarioB(): CarbonFootprintInput {
  const base = createDefaultCarbonScenarioA();
  base.fuelType = "electric";
  base.renewablePct = 100;
  base.dietPreset = "vegetarian";
  return base;
}
