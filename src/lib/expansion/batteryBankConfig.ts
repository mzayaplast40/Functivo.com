export type BatteryChemistryId = "lifepo4" | "liIon" | "agm" | "gel" | "flooded";
export type BatteryCalcMode = "runtime" | "capacity";
export type CapacityInputUnit = "Ah" | "Wh";
export type LoadInputMode = "watts" | "appliances";
export type AppliancePresetId = "fridge" | "router" | "ledLights" | "fan" | "laptop" | "tv" | "pump";

export interface ChemistryPreset {
  id: BatteryChemistryId;
  defaultDodPct: number;
  peukertExponent: number;
  typicalMaxCRate: number;
  defaultNominalVoltage: number;
}

export const BATTERY_CHEMISTRIES: readonly ChemistryPreset[] = [
  { id: "lifepo4", defaultDodPct: 90, peukertExponent: 1.0, typicalMaxCRate: 1.0, defaultNominalVoltage: 12.8 },
  { id: "liIon", defaultDodPct: 85, peukertExponent: 1.0, typicalMaxCRate: 1.0, defaultNominalVoltage: 12 },
  { id: "agm", defaultDodPct: 50, peukertExponent: 1.15, typicalMaxCRate: 0.3, defaultNominalVoltage: 12 },
  { id: "gel", defaultDodPct: 50, peukertExponent: 1.18, typicalMaxCRate: 0.25, defaultNominalVoltage: 12 },
  { id: "flooded", defaultDodPct: 50, peukertExponent: 1.25, typicalMaxCRate: 0.2, defaultNominalVoltage: 12 },
];

export const NOMINAL_VOLTAGES: readonly number[] = [12, 12.8, 24, 48];

export interface AppliancePreset {
  id: AppliancePresetId;
  watts: number;
  qty: number;
  hoursPerDay: number;
  surgeMultiplier: number;
}

export const APPLIANCE_PRESETS: readonly AppliancePreset[] = [
  { id: "fridge", watts: 150, qty: 1, hoursPerDay: 8, surgeMultiplier: 3 },
  { id: "router", watts: 15, qty: 1, hoursPerDay: 24, surgeMultiplier: 1 },
  { id: "ledLights", watts: 10, qty: 4, hoursPerDay: 6, surgeMultiplier: 1 },
  { id: "fan", watts: 60, qty: 1, hoursPerDay: 8, surgeMultiplier: 1.5 },
  { id: "laptop", watts: 65, qty: 1, hoursPerDay: 6, surgeMultiplier: 1 },
  { id: "tv", watts: 120, qty: 1, hoursPerDay: 4, surgeMultiplier: 1 },
  { id: "pump", watts: 500, qty: 1, hoursPerDay: 1, surgeMultiplier: 3 },
];

export const BATTERY_LIMITS = {
  minVoltage: 1,
  maxVoltage: 1000,
  minCapacity: 0.1,
  maxCapacity: 100000,
  minCount: 1,
  maxCount: 100,
  minDodPct: 10,
  maxDodPct: 100,
  minPeukert: 1.0,
  maxPeukert: 1.6,
  minEffPct: 80,
  maxEffPct: 98,
  minWatts: 0,
  maxWatts: 100000,
  minDeratingPct: 0,
  maxDeratingPct: 60,
  minTargetHours: 0.1,
  maxTargetHours: 720,
  minAutonomyDays: 1,
  maxAutonomyDays: 30,
  minSafetyMarginPct: 0,
  maxSafetyMarginPct: 100,
  minSunHours: 0,
  maxSunHours: 16,
} as const;
