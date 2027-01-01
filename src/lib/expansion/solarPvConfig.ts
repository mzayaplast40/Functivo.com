export type SolarSystemType = "gridTied" | "gridTiedBattery" | "offGrid";
export type InstallType = "fixedRoof" | "ground" | "tracker";

export interface ApplianceItem {
  id: string;
  name: string;
  watts: number;
  qty: number;
  hoursPerDay: number;
}

export interface SolarLossBudgetInput {
  tempDeratingPct: number;
  soilingPct: number;
  shadingPct: number;
  mismatchPct: number;
  dcWiringPct: number;
  inverterLossPct: number;
  acWiringPct: number;
  availabilityPct: number;
  annualDegradationPct: number;
}

export interface SolarPvInput {
  energySourceMode: "monthlyBill" | "dailyKwh" | "appliances" | "offsetTarget";
  monthlyBillKwh: number;
  dailyKwhInput: number;
  appliances: ApplianceItem[];
  offsetTargetPct: number;
  futureLoadGrowthPct: number;
  pshMode: "direct" | "seasonal";
  directPsh: number;
  monthlyPsh: readonly number[]; // 12 months
  panelWp: number;
  panelWidthM: number;
  panelHeightM: number;
  tiltOrientationLossPct: number;
  shadingLossPct: number;
  roofAreaAvailableM2: number;
  installType: InstallType;
  trackerGainPct: number;
  prMode: "itemized" | "direct";
  directPr: number;
  losses: SolarLossBudgetInput;
  systemType: SolarSystemType;
  autonomyDays: number;
  batteryChemistry: "liFePO4" | "leadAcid";
  batteryDodPct: number;
  systemVoltageV: number;
  chargeControllerEffPct: number;
  dcAcRatio: number;
  costPerW: number;
  fixedPrice: number;
  tariffPerKwh: number;
  tariffEscalationPct: number;
  exportRatePerKwh: number;
  selfConsumptionPct: number;
  incentives: number;
  omCostPerYear: number;
  discountRatePct: number;
  lifetimeYears: number;
  inverterReplaceYear: number;
  inverterReplaceCost: number;
  loanAmount: number;
  loanRatePct: number;
  loanTermYears: number;
  emissionFactorGCo2PerKwh: number;
}

export const SOLAR_CONSTANTS = {
  lastVerified: "2026-12",
  sourceNote: "Example reference baseline from NREL PVWatts & global solar PV benchmarks. Adjust to your local tariff and irradiation data.",
  defaultMonthlyPsh: [3.2, 4.0, 5.1, 6.2, 6.8, 7.1, 7.0, 6.5, 5.5, 4.3, 3.4, 3.0],
  defaultAppliances: [
    { id: "app-1", name: "Refrigerator / Freezer", watts: 150, qty: 1, hoursPerDay: 12 },
    { id: "app-2", name: "LED Lighting", watts: 60, qty: 10, hoursPerDay: 5 },
    { id: "app-3", name: "Inverter Air Conditioner", watts: 1200, qty: 1, hoursPerDay: 6 },
    { id: "app-4", name: "Washing Machine / Dryer", watts: 2000, qty: 1, hoursPerDay: 1 },
    { id: "app-5", name: "Wi-Fi Router & Electronics", watts: 30, qty: 3, hoursPerDay: 24 },
  ],
  defaultLosses: {
    tempDeratingPct: 8.0,
    soilingPct: 2.0,
    shadingPct: 3.0,
    mismatchPct: 2.0,
    dcWiringPct: 2.0,
    inverterLossPct: 3.0,
    acWiringPct: 1.0,
    availabilityPct: 99.0,
    annualDegradationPct: 0.5,
  },
} as const;

export const SOLAR_LIMITS = {
  minKwh: 1,
  maxKwh: 50000,
  minPsh: 0.5,
  maxPsh: 9.0,
  minWp: 100,
  maxWp: 800,
  maxYears: 40,
} as const;
