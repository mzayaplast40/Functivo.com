import {
  BATTERY_CHEMISTRIES,
  type BatteryCalcMode,
  type BatteryChemistryId,
  type CapacityInputUnit,
  type LoadInputMode,
} from "./batteryBankConfig";

export interface ApplianceItem {
  id: string;
  name: string;
  watts: number;
  qty: number;
  hoursPerDay: number;
  surgeMultiplier: number;
}

export interface BatteryBankScenarioInput {
  mode: BatteryCalcMode;
  chemistry: BatteryChemistryId;
  dodPct: number;
  peukertExponent: number;
  nominalVoltage: number;
  capacityUnit: CapacityInputUnit;
  capacityPerBattery: number; // Ah or Wh
  seriesCount: number;
  parallelCount: number;
  loadMode: LoadInputMode;
  totalLoadWatts: number;
  appliances: ApplianceItem[];
  inverterEfficiencyPct: number; // 80..98
  standbyWatts: number;
  agingDeratingPct: number; // 0..60 (aging + temp)
  targetHours: number; // Mode 2
  autonomyDays: number; // Mode 2 multiplier when > 1
  safetyMarginPct: number; // Mode 2 default 20
  solarWatts: number;
  sunHours: number;
}

export interface SocPoint {
  hour: number;
  socPct: number;
}

export interface ChemistryComparisonPoint {
  chemistry: BatteryChemistryId;
  runtimeHours: number;
}

export interface RequiredBatteryCurvePoint {
  targetHours: number;
  batteriesNeeded: number;
  requiredWh: number;
}

export interface BatteryBankResult {
  bankVoltage: number;
  singleBatteryAh: number;
  bankAh: number;
  nominalWh: number;
  usableWh: number;
  effectiveUsableWh: number;
  activeLoadW: number;
  standbyW: number;
  totalLoadW: number;
  surgePeakW: number;
  dailyEnergyWh: number;
  currentDrawA: number;
  cRate: number;
  cRateWarning: boolean;
  maxRecommendedCRate: number;
  peukertApplied: boolean;
  peukertRatio: number;
  runtimeHours: number;
  autonomyDaysActual: number;
  // Mode 2 sizing
  requiredWh: number;
  requiredAh: number;
  parallelStringsNeeded: number;
  totalBatteriesNeeded: number;
  // Solar balance
  solarDailyWh: number;
  netDailyWh: number;
  // Charts
  socSeries: SocPoint[];
  chemistryComparisons: ChemistryComparisonPoint[];
  requiredCurve: RequiredBatteryCurvePoint[];
}

export function formatRuntimeDHM(hours: number): string {
  if (!Number.isFinite(hours) || hours < 0) return "—";
  if (hours === 0) return "0m";
  const totalMinutes = Math.round(hours * 60);
  const days = Math.floor(totalMinutes / 1440);
  const remHours = Math.floor((totalMinutes % 1440) / 60);
  const mins = totalMinutes % 60;
  const parts: string[] = [];
  if (days > 0) parts.push(`${days}d`);
  if (remHours > 0 || days > 0) parts.push(`${remHours}h`);
  parts.push(`${mins}m`);
  return parts.join(" ");
}

function computePeukertFactor(bankAh: number, currentA: number, k: number): { applied: boolean; ratio: number } {
  if (k <= 1.0001 || bankAh <= 0 || currentA <= 0) {
    return { applied: false, ratio: 1 };
  }
  const c20Current = bankAh / 20;
  if (currentA <= c20Current) {
    return { applied: false, ratio: 1 };
  }
  // Peukert: t = H * (C / (I * H))^k  (H = 20h rating)
  const peukertHours = 20 * Math.pow(bankAh / (currentA * 20), k);
  const effectiveAh = peukertHours * currentA;
  const ratio = Math.max(0.1, Math.min(1, effectiveAh / bankAh));
  return { applied: true, ratio };
}

/**
 * Pure calculation engine for Battery Bank Capacity & Backup Runtime.
 * Formulas:
 *   usableWh      = V_bank × Ah_bank × DoD × (1 − agingDerating)
 *   currentA      = (Load W + standby W) ÷ η_inverter ÷ V_bank
 *   Peukert (k>1, I > C/20): t_eff = 20 × (C / (I × 20))^k
 *   runtime (h)   = effectiveUsableWh × η_inverter ÷ (Load W + standby W)
 *   requiredWh    = (Load W + standby W) × hours ÷ (η_inverter × DoD × (1 − agingDerating)) × (1 + safetyMargin)
 */
export function calculateBatteryBank(input: BatteryBankScenarioInput): BatteryBankResult {
  const chemPreset = BATTERY_CHEMISTRIES.find((c) => c.id === input.chemistry) ?? BATTERY_CHEMISTRIES[0];
  const nominalV = Math.max(0.1, Number.isFinite(input.nominalVoltage) ? input.nominalVoltage : chemPreset.defaultNominalVoltage);
  const seriesCount = Math.max(1, Math.round(Number.isFinite(input.seriesCount) ? input.seriesCount : 1));
  const parallelCount = Math.max(1, Math.round(Number.isFinite(input.parallelCount) ? input.parallelCount : 1));

  const bankVoltage = nominalV * seriesCount;
  const capVal = Math.max(0, Number.isFinite(input.capacityPerBattery) ? input.capacityPerBattery : 0);
  const singleBatteryAh = input.capacityUnit === "Wh" ? capVal / nominalV : capVal;
  const bankAh = singleBatteryAh * parallelCount;
  const nominalWh = bankVoltage * bankAh;

  const dod = Math.max(0.05, Math.min(1, (Number.isFinite(input.dodPct) ? input.dodPct : chemPreset.defaultDodPct) / 100));
  const eff = Math.max(0.1, Math.min(1, (Number.isFinite(input.inverterEfficiencyPct) ? input.inverterEfficiencyPct : 90) / 100));
  const aging = Math.max(0, Math.min(0.9, (Number.isFinite(input.agingDeratingPct) ? input.agingDeratingPct : 0) / 100));
  const k = Math.max(1.0, Math.min(1.6, Number.isFinite(input.peukertExponent) ? input.peukertExponent : chemPreset.peukertExponent));

  let activeLoadW = 0;
  let surgePeakW = 0;
  let dailyEnergyWh = 0;

  if (input.loadMode === "appliances" && input.appliances.length > 0) {
    for (const app of input.appliances) {
      const w = Math.max(0, Number.isFinite(app.watts) ? app.watts : 0);
      const q = Math.max(0, Number.isFinite(app.qty) ? app.qty : 0);
      const h = Math.max(0, Math.min(24, Number.isFinite(app.hoursPerDay) ? app.hoursPerDay : 0));
      const surge = Math.max(1, Number.isFinite(app.surgeMultiplier) ? app.surgeMultiplier : 1);
      activeLoadW += w * q;
      surgePeakW += w * q * surge;
      dailyEnergyWh += w * q * h;
    }
  } else {
    activeLoadW = Math.max(0, Number.isFinite(input.totalLoadWatts) ? input.totalLoadWatts : 0);
    surgePeakW = activeLoadW;
    dailyEnergyWh = activeLoadW * 24;
  }

  const standbyW = Math.max(0, Number.isFinite(input.standbyWatts) ? input.standbyWatts : 0);
  const totalLoadW = activeLoadW + standbyW;
  const dailyEnergyWithStandby = dailyEnergyWh + standbyW * 24;

  const usableWh = nominalWh * dod * (1 - aging);
  const currentDrawA = bankVoltage > 0 ? totalLoadW / eff / bankVoltage : 0;
  const cRate = bankAh > 0 ? currentDrawA / bankAh : 0;
  const cRateWarning = cRate > chemPreset.typicalMaxCRate;

  const peukert = computePeukertFactor(bankAh, currentDrawA, k);
  const effectiveUsableWh = usableWh * peukert.ratio;

  const runtimeHours = totalLoadW > 0 ? (effectiveUsableWh * eff) / totalLoadW : 0;
  const autonomyDaysActual = runtimeHours / 24;

  // Mode 2: Required bank capacity from target runtime & autonomy days
  const targetH = Math.max(0.1, Number.isFinite(input.targetHours) ? input.targetHours : 8);
  const autonomyDays = Math.max(1, Number.isFinite(input.autonomyDays) ? input.autonomyDays : 1);
  const safety = Math.max(0, Number.isFinite(input.safetyMarginPct) ? input.safetyMarginPct : 20) / 100;
  const totalTargetHours = targetH * autonomyDays;
  const denom = Math.max(0.01, eff * dod * (1 - aging));
  const requiredWh = (totalLoadW * totalTargetHours * (1 + safety)) / denom;
  const requiredAh = bankVoltage > 0 ? requiredWh / bankVoltage : 0;
  const parallelStringsNeeded = singleBatteryAh > 0 ? Math.max(1, Math.ceil(requiredAh / singleBatteryAh)) : 0;
  const totalBatteriesNeeded = parallelStringsNeeded * seriesCount;

  // Solar daily balance
  const solarDailyWh =
    Math.max(0, Number.isFinite(input.solarWatts) ? input.solarWatts : 0) *
    Math.max(0, Number.isFinite(input.sunHours) ? input.sunHours : 0);
  const netDailyWh = solarDailyWh - dailyEnergyWithStandby;

  // State-of-charge discharge curve (100% down to (1 - DoD)*100%)
  const socFloor = Math.max(0, (1 - dod) * 100);
  const socSeries: SocPoint[] = [];
  if (runtimeHours > 0) {
    const steps = 20;
    for (let i = 0; i <= steps; i++) {
      const frac = i / steps;
      socSeries.push({
        hour: runtimeHours * frac,
        socPct: 100 - (100 - socFloor) * frac,
      });
    }
  } else {
    socSeries.push({ hour: 0, socPct: 100 });
  }

  // Runtime comparison across all 5 chemistries for the exact same nominal bank (V × Ah)
  const chemistryComparisons: ChemistryComparisonPoint[] = BATTERY_CHEMISTRIES.map((cp) => {
    const cpDod = cp.defaultDodPct / 100;
    const cpUsable = nominalWh * cpDod * (1 - aging);
    const cpPeukert = computePeukertFactor(bankAh, currentDrawA, cp.peukertExponent);
    const cpRt = totalLoadW > 0 ? (cpUsable * cpPeukert.ratio * eff) / totalLoadW : 0;
    return { chemistry: cp.id, runtimeHours: cpRt };
  });

  // Required battery count vs target hours curve (Mode 2)
  const targetSteps = [4, 8, 12, 16, 24, 36, 48];
  const requiredCurve: RequiredBatteryCurvePoint[] = targetSteps.map((h) => {
    const reqWh = (totalLoadW * h * (1 + safety)) / denom;
    const reqAh = bankVoltage > 0 ? reqWh / bankVoltage : 0;
    const par = singleBatteryAh > 0 ? Math.max(1, Math.ceil(reqAh / singleBatteryAh)) : 0;
    return { targetHours: h, batteriesNeeded: par * seriesCount, requiredWh: reqWh };
  });

  return {
    bankVoltage,
    singleBatteryAh,
    bankAh,
    nominalWh,
    usableWh,
    effectiveUsableWh,
    activeLoadW,
    standbyW,
    totalLoadW,
    surgePeakW,
    dailyEnergyWh: dailyEnergyWithStandby,
    currentDrawA,
    cRate,
    cRateWarning,
    maxRecommendedCRate: chemPreset.typicalMaxCRate,
    peukertApplied: peukert.applied,
    peukertRatio: peukert.ratio,
    runtimeHours,
    autonomyDaysActual,
    requiredWh,
    requiredAh,
    parallelStringsNeeded,
    totalBatteriesNeeded,
    solarDailyWh,
    netDailyWh,
    socSeries,
    chemistryComparisons,
    requiredCurve,
  };
}

export function createDefaultBatteryScenarioA(): BatteryBankScenarioInput {
  return {
    mode: "runtime",
    chemistry: "lifepo4",
    dodPct: 90,
    peukertExponent: 1.0,
    nominalVoltage: 12.8,
    capacityUnit: "Ah",
    capacityPerBattery: 100,
    seriesCount: 1,
    parallelCount: 1,
    loadMode: "watts",
    totalLoadWatts: 200,
    appliances: [
      { id: "a1", name: "Fridge", watts: 150, qty: 1, hoursPerDay: 8, surgeMultiplier: 3 },
      { id: "a2", name: "Router", watts: 15, qty: 1, hoursPerDay: 24, surgeMultiplier: 1 },
      { id: "a3", name: "LED Lights", watts: 10, qty: 4, hoursPerDay: 6, surgeMultiplier: 1 },
    ],
    inverterEfficiencyPct: 90,
    standbyWatts: 0,
    agingDeratingPct: 0,
    targetHours: 8,
    autonomyDays: 1,
    safetyMarginPct: 20,
    solarWatts: 0,
    sunHours: 4,
  };
}

export function createDefaultBatteryScenarioB(): BatteryBankScenarioInput {
  return {
    mode: "runtime",
    chemistry: "agm",
    dodPct: 50,
    peukertExponent: 1.15,
    nominalVoltage: 12,
    capacityUnit: "Ah",
    capacityPerBattery: 100,
    seriesCount: 1,
    parallelCount: 1,
    loadMode: "watts",
    totalLoadWatts: 200,
    appliances: [
      { id: "b1", name: "Fridge", watts: 150, qty: 1, hoursPerDay: 8, surgeMultiplier: 3 },
      { id: "b2", name: "Router", watts: 15, qty: 1, hoursPerDay: 24, surgeMultiplier: 1 },
      { id: "b3", name: "LED Lights", watts: 10, qty: 4, hoursPerDay: 6, surgeMultiplier: 1 },
    ],
    inverterEfficiencyPct: 90,
    standbyWatts: 0,
    agingDeratingPct: 0,
    targetHours: 8,
    autonomyDays: 1,
    safetyMarginPct: 20,
    solarWatts: 0,
    sunHours: 4,
  };
}
