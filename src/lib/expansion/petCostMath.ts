import { round2 } from "./roommateSplitConfig";
import { getPetTemplateForType, type DogSizeId, type PetTypeId } from "./petCostConfig";

export type FoodPricingMode = "directMonthly" | "byWeight";
export type EmergencyReserveMode = "fixedAnnual" | "percentOfAnnual";

export interface PetProfile {
  id: string;
  name: string;
  petType: PetTypeId;
  dogSize: DogSizeId;
  ageNow: number;
  lifespan: number;
  isNewPet: boolean; // includes one-time costs in year 1
  seniorAge: number;
  seniorMedicalIncreasePct: number; // % per year increase on medical costs after seniorAge
  foodMode: FoodPricingMode;
  foodGramsPerDay: number;
  foodPricePerKg: number;
  oneTime: {
    adoptionFee: number;
    spayNeuter: number;
    initialVaccinesMicrochip: number;
    suppliesSetup: number;
    training: number;
  };
  monthly: {
    foodMonthly: number;
    treats: number;
    litterBedding: number;
    grooming: number;
    toys: number;
    parasitePrevention: number;
    insurance: number;
    boardingSittingPerYearDays: number;
    boardingSittingDailyRate: number;
    daycare: number;
  };
  annual: {
    routineVet: number;
    boosters: number;
    dental: number;
    license: number;
    travelBoarding: number;
    replacementSupplies: number;
  };
  emergencyMode: EmergencyReserveMode;
  emergencyReserveAnnual: number;
  emergencyReservePct: number;
}

export interface PetOwnershipInput {
  currency: string;
  inflationPct: number;
  discountRatePct: number;
  /** Illustrated expected out-of-pocket reserve per year without insurance (editable user input). */
  uninsuredAnnualReserve: number;
  pets: PetProfile[];
}

export interface PetYearlyRow {
  yearIndex: number; // 1..ceil(remainingYears)
  fraction: number; // 1.0 or partial final year
  avgPetAge: number;
  oneTimeCost: number;
  foodCareCost: number;
  medicalVetCost: number;
  insuranceCost: number;
  otherCost: number;
  nominalTotal: number;
  realTotal: number; // inflation-adjusted (today's purchasing power)
  discountedTotal: number; // discounted by discountRatePct
  cumulativeNominal: number;
  cumulativeReal: number;
  cumulativeDiscounted: number;
}

export interface PetCategoryBreakdown {
  foodTreats: number;
  suppliesLitter: number;
  groomingDaycare: number;
  medicalPreventive: number;
  insurance: number;
  emergencyReserve: number;
}

export interface PetOwnershipResult {
  isValid: boolean;
  errors: string[];
  warnings: {
    lifespanShorterThanAge: boolean;
    highInflationWarning: boolean;
    zeroCostPet: boolean;
  };
  maxRemainingYears: number;
  totalOneTime: number;
  monthlyRecurringTotal: number;
  firstYearCostNominal: number;
  lifetimeNominal: number;
  lifetimeReal: number;
  lifetimeDiscounted: number;
  averageYearlyNominal: number;
  costPerDayNominal: number;
  costPerMonthAvgNominal: number;
  categoryMonthly: PetCategoryBreakdown;
  yearlyRows: PetYearlyRow[];
  insuranceTradeoff: {
    withInsuranceCumulative: number;
    withoutInsuranceCumulative: number;
    differenceWithMinusWithout: number;
  };
}

export function createPetProfileFromTemplate(
  id: string,
  name: string,
  petType: PetTypeId,
  dogSize: DogSizeId = "medium",
  ageNow = 0
): PetProfile {
  const tpl = getPetTemplateForType(petType, dogSize);
  return {
    id,
    name,
    petType,
    dogSize,
    ageNow,
    lifespan: tpl.lifespan,
    isNewPet: ageNow === 0,
    seniorAge: tpl.seniorAge,
    seniorMedicalIncreasePct: tpl.seniorMedicalIncreasePct,
    foodMode: "directMonthly",
    foodGramsPerDay: 250,
    foodPricePerKg: 8.5,
    oneTime: { ...tpl.oneTime },
    monthly: { ...tpl.monthly },
    annual: { ...tpl.annual },
    emergencyMode: "fixedAnnual",
    emergencyReserveAnnual: tpl.emergencyReserveAnnual,
    emergencyReservePct: 15,
  };
}

export function createDefaultPetScenarioA(): PetOwnershipInput {
  return {
    currency: "USD",
    inflationPct: 3,
    discountRatePct: 0,
    uninsuredAnnualReserve: 750,
    pets: [createPetProfileFromTemplate("p1", "Dog (Medium)", "dog", "medium", 0)],
  };
}

export function createDefaultPetScenarioB(): PetOwnershipInput {
  return {
    currency: "USD",
    inflationPct: 3,
    discountRatePct: 0,
    uninsuredAnnualReserve: 500,
    pets: [createPetProfileFromTemplate("p1", "Cat", "cat", "medium", 0)],
  };
}

function pos(n: number): number {
  return Number.isFinite(n) && n > 0 ? n : 0;
}

function computePetEffectiveMonthlyFood(p: PetProfile): number {
  if (p.foodMode === "byWeight") {
    return (pos(p.foodGramsPerDay) * 30.4375 / 1000) * pos(p.foodPricePerKg);
  }
  return pos(p.monthly.foodMonthly);
}

/**
 * Pure calculation for one or more pets.
 * Formula:
 *   monthlyRecurring = sum(monthly items) + sum(annual items)/12 + emergencyReserve/12
 *   yearCost(y) = (monthlyRecurring * 12 + seniorIncrease(y)) * (1 + inflation)^(y-1)
 *                 + (y === 1 && isNewPet ? oneTimeTotal : 0)
 * Supports fractional final year, real (inflation-adjusted), and NPV-discounted totals.
 */
export function calculatePetOwnership(input: PetOwnershipInput): PetOwnershipResult {
  const errors: string[] = [];
  if (input.pets.length === 0) errors.push("noPets");

  const inflation = Math.max(0, Number.isFinite(input.inflationPct) ? input.inflationPct : 0) / 100;
  const discount = Math.max(0, Number.isFinite(input.discountRatePct) ? input.discountRatePct : 0) / 100;
  const highInflationWarning = input.inflationPct > 12;

  let lifespanShorterThanAge = false;
  let zeroCostPet = false;
  let totalOneTime = 0;
  let monthlyRecurringTotal = 0;
  let maxRemainingYears = 0;

  const categoryMonthly: PetCategoryBreakdown = {
    foodTreats: 0,
    suppliesLitter: 0,
    groomingDaycare: 0,
    medicalPreventive: 0,
    insurance: 0,
    emergencyReserve: 0,
  };

  for (const p of input.pets) {
    const rem = pos(p.lifespan) - pos(p.ageNow);
    if (pos(p.lifespan) < pos(p.ageNow)) lifespanShorterThanAge = true;
    maxRemainingYears = Math.max(maxRemainingYears, Math.max(0, rem));

    const oneTimeSum = p.isNewPet
      ? pos(p.oneTime.adoptionFee) +
        pos(p.oneTime.spayNeuter) +
        pos(p.oneTime.initialVaccinesMicrochip) +
        pos(p.oneTime.suppliesSetup) +
        pos(p.oneTime.training)
      : 0;
    totalOneTime += oneTimeSum;

    const foodMo = computePetEffectiveMonthlyFood(p);
    const boardingMo = (pos(p.monthly.boardingSittingPerYearDays) * pos(p.monthly.boardingSittingDailyRate)) / 12;
    const baseMonthlyItems =
      foodMo +
      pos(p.monthly.treats) +
      pos(p.monthly.litterBedding) +
      pos(p.monthly.grooming) +
      pos(p.monthly.toys) +
      pos(p.monthly.parasitePrevention) +
      pos(p.monthly.insurance) +
      boardingMo +
      pos(p.monthly.daycare);

    const annualItems =
      pos(p.annual.routineVet) +
      pos(p.annual.boosters) +
      pos(p.annual.dental) +
      pos(p.annual.license) +
      pos(p.annual.travelBoarding) +
      pos(p.annual.replacementSupplies);

    const reserveAnnual =
      p.emergencyMode === "percentOfAnnual"
        ? (baseMonthlyItems * 12 + annualItems) * (pos(p.emergencyReservePct) / 100)
        : pos(p.emergencyReserveAnnual);

    const petMonthlyTotal = baseMonthlyItems + annualItems / 12 + reserveAnnual / 12;
    monthlyRecurringTotal += petMonthlyTotal;
    if (petMonthlyTotal <= 0 && oneTimeSum <= 0) zeroCostPet = true;

    categoryMonthly.foodTreats += foodMo + pos(p.monthly.treats);
    categoryMonthly.suppliesLitter +=
      pos(p.monthly.litterBedding) + pos(p.monthly.toys) + pos(p.annual.replacementSupplies) / 12;
    categoryMonthly.groomingDaycare +=
      pos(p.monthly.grooming) + pos(p.monthly.daycare) + boardingMo + pos(p.annual.travelBoarding) / 12 + pos(p.annual.license) / 12;
    categoryMonthly.medicalPreventive +=
      pos(p.monthly.parasitePrevention) + (pos(p.annual.routineVet) + pos(p.annual.boosters) + pos(p.annual.dental)) / 12;
    categoryMonthly.insurance += pos(p.monthly.insurance);
    categoryMonthly.emergencyReserve += reserveAnnual / 12;
  }

  if (maxRemainingYears <= 0 && input.pets.length > 0) {
    errors.push("invalidRemainingYears");
  }

  const totalYearSteps = Math.max(0, Math.ceil(maxRemainingYears));
  const yearlyRows: PetYearlyRow[] = [];

  let cumulativeNominal = 0;
  let cumulativeReal = 0;
  let cumulativeDiscounted = 0;
  let withInsCum = 0;
  let withoutInsCum = 0;

  for (let y = 1; y <= totalYearSteps; y++) {
    const infFactor = Math.pow(1 + inflation, y - 1);
    const discFactor = Math.pow(1 + discount, y);

    let yOneTime = 0;
    let yFoodCareReal = 0;
    let yMedicalReal = 0;
    let yInsuranceReal = 0;
    let yOtherReal = 0;
    let yFracMax = 0;
    let ageSum = 0;
    let activeCount = 0;

    for (const p of input.pets) {
      const rem = Math.max(0, pos(p.lifespan) - pos(p.ageNow));
      if (y - 1 >= rem) continue;
      const frac = Math.min(1, rem - (y - 1));
      yFracMax = Math.max(yFracMax, frac);
      activeCount += 1;
      const petAgeThisYear = pos(p.ageNow) + y;
      ageSum += petAgeThisYear;

      if (y === 1 && p.isNewPet) {
        yOneTime +=
          pos(p.oneTime.adoptionFee) +
          pos(p.oneTime.spayNeuter) +
          pos(p.oneTime.initialVaccinesMicrochip) +
          pos(p.oneTime.suppliesSetup) +
          pos(p.oneTime.training);
      }

      const foodMo = computePetEffectiveMonthlyFood(p);
      const boardingAnnual = pos(p.monthly.boardingSittingPerYearDays) * pos(p.monthly.boardingSittingDailyRate);
      const foodCareAnnual = (foodMo + pos(p.monthly.treats)) * 12;
      const otherAnnual =
        (pos(p.monthly.litterBedding) + pos(p.monthly.grooming) + pos(p.monthly.toys) + pos(p.monthly.daycare)) * 12 +
        boardingAnnual +
        pos(p.annual.license) +
        pos(p.annual.travelBoarding) +
        pos(p.annual.replacementSupplies);

      const baseMedicalAnnual =
        pos(p.monthly.parasitePrevention) * 12 +
        pos(p.annual.routineVet) +
        pos(p.annual.boosters) +
        pos(p.annual.dental);

      const reserveAnnual =
        p.emergencyMode === "percentOfAnnual"
          ? (foodCareAnnual + otherAnnual + baseMedicalAnnual + pos(p.monthly.insurance) * 12) *
            (pos(p.emergencyReservePct) / 100)
          : pos(p.emergencyReserveAnnual);

      const seniorYearsPast = Math.max(0, petAgeThisYear - pos(p.seniorAge));
      const seniorIncrease =
        seniorYearsPast > 0 && pos(p.seniorMedicalIncreasePct) > 0
          ? (baseMedicalAnnual + reserveAnnual) * (Math.pow(1 + pos(p.seniorMedicalIncreasePct) / 100, seniorYearsPast) - 1)
          : 0;

      const insAnnual = pos(p.monthly.insurance) * 12;
      const medicalAnnual = baseMedicalAnnual + reserveAnnual + seniorIncrease;

      yFoodCareReal += foodCareAnnual * frac;
      yMedicalReal += medicalAnnual * frac;
      yInsuranceReal += insAnnual * frac;
      yOtherReal += otherAnnual * frac;

      // Insurance trade-off (user-entered inputs only)
      withInsCum += insAnnual * frac * infFactor;
      withoutInsCum += pos(input.uninsuredAnnualReserve) * frac * infFactor;
    }

    const foodCareNom = round2(yFoodCareReal * infFactor);
    const medicalNom = round2(yMedicalReal * infFactor);
    const insNom = round2(yInsuranceReal * infFactor);
    const otherNom = round2(yOtherReal * infFactor);
    const oneTimeNom = round2(yOneTime);

    const realTotal = round2(yOneTime + yFoodCareReal + yMedicalReal + yInsuranceReal + yOtherReal);
    const nominalTotal = round2(oneTimeNom + foodCareNom + medicalNom + insNom + otherNom);
    const discountedTotal = round2(nominalTotal / discFactor);

    cumulativeNominal = round2(cumulativeNominal + nominalTotal);
    cumulativeReal = round2(cumulativeReal + realTotal);
    cumulativeDiscounted = round2(cumulativeDiscounted + discountedTotal);

    yearlyRows.push({
      yearIndex: y,
      fraction: round2(yFracMax),
      avgPetAge: activeCount > 0 ? round2(ageSum / activeCount) : 0,
      oneTimeCost: oneTimeNom,
      foodCareCost: foodCareNom,
      medicalVetCost: medicalNom,
      insuranceCost: insNom,
      otherCost: otherNom,
      nominalTotal,
      realTotal,
      discountedTotal,
      cumulativeNominal,
      cumulativeReal,
      cumulativeDiscounted,
    });
  }

  const firstYearCostNominal = yearlyRows[0]?.nominalTotal ?? 0;
  const averageYearlyNominal = maxRemainingYears > 0 ? round2(cumulativeNominal / maxRemainingYears) : 0;
  const costPerMonthAvgNominal = round2(averageYearlyNominal / 12);
  const costPerDayNominal = round2(averageYearlyNominal / 365);

  return {
    isValid: errors.length === 0 && input.pets.length > 0,
    errors,
    warnings: {
      lifespanShorterThanAge,
      highInflationWarning,
      zeroCostPet,
    },
    maxRemainingYears: round2(maxRemainingYears),
    totalOneTime: round2(totalOneTime),
    monthlyRecurringTotal: round2(monthlyRecurringTotal),
    firstYearCostNominal,
    lifetimeNominal: cumulativeNominal,
    lifetimeReal: cumulativeReal,
    lifetimeDiscounted: cumulativeDiscounted,
    averageYearlyNominal,
    costPerDayNominal,
    costPerMonthAvgNominal,
    categoryMonthly: {
      foodTreats: round2(categoryMonthly.foodTreats),
      suppliesLitter: round2(categoryMonthly.suppliesLitter),
      groomingDaycare: round2(categoryMonthly.groomingDaycare),
      medicalPreventive: round2(categoryMonthly.medicalPreventive),
      insurance: round2(categoryMonthly.insurance),
      emergencyReserve: round2(categoryMonthly.emergencyReserve),
    },
    yearlyRows,
    insuranceTradeoff: {
      withInsuranceCumulative: round2(withInsCum),
      withoutInsuranceCumulative: round2(withoutInsCum),
      differenceWithMinusWithout: round2(withInsCum - withoutInsCum),
    },
  };
}
