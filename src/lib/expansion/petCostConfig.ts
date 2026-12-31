export type PetTypeId =
  | "dog"
  | "cat"
  | "rabbit"
  | "bird"
  | "fish"
  | "smallMammal"
  | "reptile"
  | "custom";

export type DogSizeId = "small" | "medium" | "large" | "giant";

export const PET_TYPE_IDS: readonly PetTypeId[] = [
  "dog",
  "cat",
  "rabbit",
  "bird",
  "fish",
  "smallMammal",
  "reptile",
  "custom",
];

export const DOG_SIZE_IDS: readonly DogSizeId[] = [
  "small",
  "medium",
  "large",
  "giant",
];

export const PET_COST_LIMITS = {
  minAge: 0,
  maxAge: 50,
  minLifespan: 0.5,
  maxLifespan: 80,
  maxMoneyItem: 100000,
  maxInflationPct: 25,
  maxDiscountPct: 25,
  maxSeniorIncreasePct: 50,
  maxPets: 10,
} as const;

export interface PetCostTemplate {
  lifespan: number;
  seniorAge: number;
  seniorMedicalIncreasePct: number;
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
  emergencyReserveAnnual: number;
}

/**
 * Editable example defaults (USD-scaled planning examples only; users adjust to local prices).
 */
export const DOG_SIZE_MULTIPLIERS: Record<DogSizeId, { lifespan: number; seniorAge: number; foodMult: number; careMult: number }> = {
  small: { lifespan: 14, seniorAge: 10, foodMult: 0.65, careMult: 0.85 },
  medium: { lifespan: 12, seniorAge: 8, foodMult: 1.0, careMult: 1.0 },
  large: { lifespan: 10, seniorAge: 7, foodMult: 1.45, careMult: 1.25 },
  giant: { lifespan: 8, seniorAge: 6, foodMult: 1.95, careMult: 1.5 },
};

export const PET_EXAMPLE_DEFAULTS: Record<PetTypeId, PetCostTemplate> = {
  dog: {
    lifespan: 12,
    seniorAge: 8,
    seniorMedicalIncreasePct: 12,
    oneTime: {
      adoptionFee: 350,
      spayNeuter: 250,
      initialVaccinesMicrochip: 180,
      suppliesSetup: 320,
      training: 200,
    },
    monthly: {
      foodMonthly: 65,
      treats: 18,
      litterBedding: 0,
      grooming: 35,
      toys: 12,
      parasitePrevention: 22,
      insurance: 45,
      boardingSittingPerYearDays: 5,
      boardingSittingDailyRate: 40,
      daycare: 0,
    },
    annual: {
      routineVet: 180,
      boosters: 110,
      dental: 150,
      license: 25,
      travelBoarding: 0,
      replacementSupplies: 90,
    },
    emergencyReserveAnnual: 400,
  },
  cat: {
    lifespan: 15,
    seniorAge: 10,
    seniorMedicalIncreasePct: 10,
    oneTime: {
      adoptionFee: 150,
      spayNeuter: 150,
      initialVaccinesMicrochip: 130,
      suppliesSetup: 200,
      training: 0,
    },
    monthly: {
      foodMonthly: 42,
      treats: 10,
      litterBedding: 24,
      grooming: 5,
      toys: 8,
      parasitePrevention: 16,
      insurance: 28,
      boardingSittingPerYearDays: 4,
      boardingSittingDailyRate: 25,
      daycare: 0,
    },
    annual: {
      routineVet: 130,
      boosters: 80,
      dental: 120,
      license: 10,
      travelBoarding: 0,
      replacementSupplies: 55,
    },
    emergencyReserveAnnual: 250,
  },
  rabbit: {
    lifespan: 9,
    seniorAge: 6,
    seniorMedicalIncreasePct: 8,
    oneTime: { adoptionFee: 70, spayNeuter: 180, initialVaccinesMicrochip: 60, suppliesSetup: 220, training: 0 },
    monthly: { foodMonthly: 35, treats: 8, litterBedding: 28, grooming: 5, toys: 6, parasitePrevention: 8, insurance: 15, boardingSittingPerYearDays: 0, boardingSittingDailyRate: 20, daycare: 0 },
    annual: { routineVet: 110, boosters: 50, dental: 60, license: 0, travelBoarding: 0, replacementSupplies: 40 },
    emergencyReserveAnnual: 150,
  },
  bird: {
    lifespan: 12,
    seniorAge: 9,
    seniorMedicalIncreasePct: 6,
    oneTime: { adoptionFee: 120, spayNeuter: 0, initialVaccinesMicrochip: 40, suppliesSetup: 260, training: 0 },
    monthly: { foodMonthly: 22, treats: 6, litterBedding: 12, grooming: 0, toys: 8, parasitePrevention: 0, insurance: 10, boardingSittingPerYearDays: 0, boardingSittingDailyRate: 15, daycare: 0 },
    annual: { routineVet: 90, boosters: 0, dental: 0, license: 0, travelBoarding: 0, replacementSupplies: 45 },
    emergencyReserveAnnual: 120,
  },
  fish: {
    lifespan: 5,
    seniorAge: 4,
    seniorMedicalIncreasePct: 0,
    oneTime: { adoptionFee: 40, spayNeuter: 0, initialVaccinesMicrochip: 0, suppliesSetup: 240, training: 0 },
    monthly: { foodMonthly: 8, treats: 2, litterBedding: 10, grooming: 0, toys: 4, parasitePrevention: 0, insurance: 0, boardingSittingPerYearDays: 0, boardingSittingDailyRate: 0, daycare: 0 },
    annual: { routineVet: 0, boosters: 0, dental: 0, license: 0, travelBoarding: 0, replacementSupplies: 65 },
    emergencyReserveAnnual: 50,
  },
  smallMammal: {
    lifespan: 4,
    seniorAge: 3,
    seniorMedicalIncreasePct: 8,
    oneTime: { adoptionFee: 35, spayNeuter: 0, initialVaccinesMicrochip: 0, suppliesSetup: 140, training: 0 },
    monthly: { foodMonthly: 16, treats: 5, litterBedding: 20, grooming: 0, toys: 5, parasitePrevention: 0, insurance: 0, boardingSittingPerYearDays: 0, boardingSittingDailyRate: 12, daycare: 0 },
    annual: { routineVet: 70, boosters: 0, dental: 0, license: 0, travelBoarding: 0, replacementSupplies: 35 },
    emergencyReserveAnnual: 80,
  },
  reptile: {
    lifespan: 15,
    seniorAge: 11,
    seniorMedicalIncreasePct: 4,
    oneTime: { adoptionFee: 110, spayNeuter: 0, initialVaccinesMicrochip: 0, suppliesSetup: 380, training: 0 },
    monthly: { foodMonthly: 20, treats: 3, litterBedding: 15, grooming: 0, toys: 3, parasitePrevention: 0, insurance: 0, boardingSittingPerYearDays: 0, boardingSittingDailyRate: 15, daycare: 0 },
    annual: { routineVet: 80, boosters: 0, dental: 0, license: 0, travelBoarding: 0, replacementSupplies: 90 },
    emergencyReserveAnnual: 100,
  },
  custom: {
    lifespan: 10,
    seniorAge: 7,
    seniorMedicalIncreasePct: 5,
    oneTime: { adoptionFee: 100, spayNeuter: 100, initialVaccinesMicrochip: 50, suppliesSetup: 150, training: 0 },
    monthly: { foodMonthly: 40, treats: 8, litterBedding: 10, grooming: 10, toys: 5, parasitePrevention: 10, insurance: 20, boardingSittingPerYearDays: 0, boardingSittingDailyRate: 20, daycare: 0 },
    annual: { routineVet: 120, boosters: 50, dental: 60, license: 0, travelBoarding: 0, replacementSupplies: 40 },
    emergencyReserveAnnual: 150,
  },
};

export function getPetTemplateForType(type: PetTypeId, dogSize: DogSizeId): PetCostTemplate {
  const base = PET_EXAMPLE_DEFAULTS[type];
  if (type !== "dog") {
    return {
      ...base,
      oneTime: { ...base.oneTime },
      monthly: { ...base.monthly },
      annual: { ...base.annual },
    };
  }
  const m = DOG_SIZE_MULTIPLIERS[dogSize];
  return {
    lifespan: m.lifespan,
    seniorAge: m.seniorAge,
    seniorMedicalIncreasePct: base.seniorMedicalIncreasePct,
    oneTime: {
      adoptionFee: base.oneTime.adoptionFee,
      spayNeuter: Math.round(base.oneTime.spayNeuter * m.careMult),
      initialVaccinesMicrochip: base.oneTime.initialVaccinesMicrochip,
      suppliesSetup: Math.round(base.oneTime.suppliesSetup * m.careMult),
      training: base.oneTime.training,
    },
    monthly: {
      foodMonthly: Math.round(base.monthly.foodMonthly * m.foodMult),
      treats: Math.round(base.monthly.treats * m.foodMult),
      litterBedding: base.monthly.litterBedding,
      grooming: Math.round(base.monthly.grooming * m.careMult),
      toys: Math.round(base.monthly.toys * m.careMult),
      parasitePrevention: Math.round(base.monthly.parasitePrevention * m.careMult),
      insurance: Math.round(base.monthly.insurance * m.careMult),
      boardingSittingPerYearDays: base.monthly.boardingSittingPerYearDays,
      boardingSittingDailyRate: Math.round(base.monthly.boardingSittingDailyRate * m.careMult),
      daycare: base.monthly.daycare,
    },
    annual: {
      routineVet: Math.round(base.annual.routineVet * m.careMult),
      boosters: base.annual.boosters,
      dental: Math.round(base.annual.dental * m.careMult),
      license: base.annual.license,
      travelBoarding: base.annual.travelBoarding,
      replacementSupplies: Math.round(base.annual.replacementSupplies * m.careMult),
    },
    emergencyReserveAnnual: Math.round(base.emergencyReserveAnnual * m.careMult),
  };
}
