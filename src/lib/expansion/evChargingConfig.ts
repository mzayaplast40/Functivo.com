import { CURRENCY_META, type AssumptionConstant, type CurrencyCode } from "@/lib/expansion/concreteSlabConfig";

export type { CurrencyCode };
export { CURRENCY_META };

export type EvDistanceUnit = "km" | "mi";
export type EvEfficiencyUnit = "kwhPer100Km" | "kwhPer100Mi" | "miPerKwh" | "kmPerKwh";
export type DrivingPeriod = "daily" | "weekly" | "monthly";
export type IceFuelType = "petrol" | "diesel" | "hybrid";
export type ChargeSourceKey = "home" | "publicAc" | "dcFast" | "workplace";
export type VehicleClassId = "compact" | "sedan" | "suv" | "van";

export const KM_PER_MILE = 1.609344;
export const DAYS_PER_MONTH_AVG = 30.4375;
export const WEEKS_PER_MONTH_AVG = DAYS_PER_MONTH_AVG / 7;

export const EV_LIMITS = {
  maxLossPctCap: 60,
  blockLossPctAtOrAbove: 100,
  minBatteryKwh: 5,
  maxBatteryKwh: 300,
  minChargerKw: 0.5,
  maxChargerKw: 500,
  maxMonthsHorizon: 60,
  minMonthsHorizon: 12,
  maxColdPenaltyPct: 80,
} as const;

export const VEHICLE_CLASS_PRESETS: Record<
  VehicleClassId,
  {
    kwhPer100Km: number;
    batteryKwh: number;
    lastVerified: string;
    sourceNote: string;
  }
> = {
  compact: {
    kwhPer100Km: 15,
    batteryKwh: 54,
    lastVerified: "2026-12",
    sourceNote: "Editable example compact EV (~15 kWh/100 km / 4.1 mi/kWh WLTP-mixed).",
  },
  sedan: {
    kwhPer100Km: 17,
    batteryKwh: 75,
    lastVerified: "2026-12",
    sourceNote: "Editable example mid-size EV sedan (~17 kWh/100 km / 3.65 mi/kWh).",
  },
  suv: {
    kwhPer100Km: 21,
    batteryKwh: 82,
    lastVerified: "2026-12",
    sourceNote: "Editable example crossover/SUV (~21 kWh/100 km / 2.96 mi/kWh).",
  },
  van: {
    kwhPer100Km: 26,
    batteryKwh: 95,
    lastVerified: "2026-12",
    sourceNote: "Editable example large SUV/van (~26 kWh/100 km / 2.39 mi/kWh).",
  },
};

export const CHARGER_POWER_PRESETS_KW = [1.8, 7.4, 11, 22, 50, 150] as const;

export const ICE_FUEL_PRESETS: Record<
  IceFuelType,
  {
    lPer100Km: number;
    co2KgPerLiter: number;
    examplePricePerLiterUsd: number;
    lastVerified: string;
    sourceNote: string;
  }
> = {
  petrol: {
    lPer100Km: 7.5,
    co2KgPerLiter: 2.31,
    examplePricePerLiterUsd: 1.05,
    lastVerified: "2026-12",
    sourceNote: "Editable average petrol car (~7.5 L/100 km ≈ 31.4 MPG US; 2.31 kg CO₂/L).",
  },
  diesel: {
    lPer100Km: 6.0,
    co2KgPerLiter: 2.68,
    examplePricePerLiterUsd: 1.12,
    lastVerified: "2026-12",
    sourceNote: "Editable average diesel car (~6.0 L/100 km ≈ 39.2 MPG US; 2.68 kg CO₂/L).",
  },
  hybrid: {
    lPer100Km: 4.8,
    co2KgPerLiter: 2.31,
    examplePricePerLiterUsd: 1.05,
    lastVerified: "2026-12",
    sourceNote: "Editable self-charging hybrid (~4.8 L/100 km ≈ 49.0 MPG US; 2.31 kg CO₂/L).",
  },
};

export const EV_ASSUMPTIONS: {
  acLossPct: AssumptionConstant<number>;
  dcLossPct: AssumptionConstant<number>;
  dcTaperFactorAbove80: AssumptionConstant<number>;
  gridCo2GramsPerKwh: AssumptionConstant<number>;
  exampleTariffsUsd: AssumptionConstant<{
    home: number;
    homePeak: number;
    homeOffPeak: number;
    publicAc: number;
    dcFast: number;
    workplace: number;
    solarOppCost: number;
  }>;
} = {
  acLossPct: {
    value: 10,
    lastVerified: "2026-12",
    sourceNote: "Typical Level 1/2 onboard AC charger + cable + thermal conditioning loss (~8–12%).",
  },
  dcLossPct: {
    value: 5,
    lastVerified: "2026-12",
    sourceNote: "Typical DC fast-charging vehicle-side BMS/battery heating loss (~4–7%; metered at dispenser).",
  },
  dcTaperFactorAbove80: {
    value: 0.35,
    lastVerified: "2026-12",
    sourceNote: "Average DC charge power multiplier above 80% SoC due to battery voltage tapering (~35% of peak rate, editable).",
  },
  gridCo2GramsPerKwh: {
    value: 385,
    lastVerified: "2026-12",
    sourceNote: "Editable blended grid carbon intensity example (~385 g CO₂/kWh; varies widely by region and solar mix).",
  },
  exampleTariffsUsd: {
    value: {
      home: 0.17,
      homePeak: 0.28,
      homeOffPeak: 0.11,
      publicAc: 0.35,
      dcFast: 0.48,
      workplace: 0.0,
      solarOppCost: 0.06,
    },
    lastVerified: "2026-12",
    sourceNote: "Editable example electricity tariffs (USD/kWh) — replace with your exact utility & network rates.",
  },
};
