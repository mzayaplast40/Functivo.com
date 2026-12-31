import {
  DAYS_PER_MONTH_AVG,
  EV_ASSUMPTIONS,
  EV_LIMITS,
  ICE_FUEL_PRESETS,
  KM_PER_MILE,
  VEHICLE_CLASS_PRESETS,
  WEEKS_PER_MONTH_AVG,
  type ChargeSourceKey,
  type CurrencyCode,
  type DrivingPeriod,
  type EvDistanceUnit,
  type EvEfficiencyUnit,
  type IceFuelType,
  type VehicleClassId,
} from "@/lib/expansion/evChargingConfig";

export interface EvScenarioInput {
  currency: CurrencyCode;
  distanceUnit: EvDistanceUnit;
  vehicleClass: VehicleClassId;
  efficiencyValue: number;
  efficiencyUnit: EvEfficiencyUnit;
  batteryKwh: number;
  startSocPct: number;
  targetSocPct: number;
  drivingDistance: number;
  drivingPeriod: DrivingPeriod;
  coldPenaltyPct: number;
  // Charging mix shares (will be auto-normalized if sum != 100)
  homeSharePct: number;
  publicAcSharePct: number;
  dcFastSharePct: number;
  workplaceSharePct: number;
  // Tariffs
  homePricePerKwh: number;
  useTouPricing: boolean;
  homePeakPricePerKwh: number;
  homeOffPeakPricePerKwh: number;
  homeOffPeakSharePct: number;
  useSolarSelfSupply: boolean;
  solarSelfSupplyPct: number;
  solarFeedInOppCost: number;
  publicAcPricePerKwh: number;
  dcFastPricePerKwh: number;
  workplacePricePerKwh: number;
  // Fees
  publicAcSessionFee: number;
  dcSessionFee: number;
  monthlySubscriptionFee: number;
  // Charging losses & power
  acLossPct: number;
  dcLossPct: number;
  workplaceLossPct: number;
  sessionSource: ChargeSourceKey;
  chargerPowerKw: number;
  dcTaperFactorAbove80: number;
  // ICE comparison & horizon
  iceFuelType: IceFuelType;
  iceLPer100Km: number;
  fuelPricePerLiter: number;
  iceCo2KgPerLiter: number;
  gridCo2GramsPerKwh: number;
  evPricePremium: number;
  horizonMonths: number;
}

export type EvValidationErrorCode =
  | "invalidLoss"
  | "invalidShare"
  | "invalidShareSum"
  | "invalidSocRange"
  | "invalidEfficiency"
  | "invalidBattery"
  | "invalidPower"
  | "invalidDistance";

export interface SourceBreakdownRow {
  source: ChargeSourceKey;
  rawSharePct: number;
  normalizedSharePct: number;
  lossPct: number;
  effectivePricePerKwh: number;
  wallKwhPer100Km: number;
  costPer100Km: number;
  costPerKm: number;
  costPerMi: number;
  monthlyWallKwh: number;
  monthlyEnergyCost: number;
  monthlySessionFees: number;
  monthlyTotalCost: number;
}

export interface EvHorizonPoint {
  month: number;
  evCumulativeRunningCost: number;
  iceCumulativeFuelCost: number;
  evCumulativeWithPremium: number;
  cumulativeSavings: number;
}

export interface EvChargeCurvePoint {
  socPct: number;
  minutesElapsed: number;
}

export interface EvCalculationResult {
  ok: boolean;
  errors: EvValidationErrorCode[];
  sharesNormalizedWarning: boolean;
  rawShareSumPct: number;
  highLossCappedWarning: boolean;
  // Normalized consumption & range
  baseKwhPer100Km: number;
  adjustedKwhPer100Km: number;
  adjustedKwhPer100Mi: number;
  adjustedMiPerKwh: number;
  adjustedKmPerKwh: number;
  fullChargeRangeKm: number;
  fullChargeRangeMi: number;
  sessionRangeKm: number;
  sessionRangeMi: number;
  // Effective tariffs
  effectiveHomePrice: number;
  // Blended grid metrics
  blendedWallKwhPer100Km: number;
  blendedWallKwhPer100Mi: number;
  blendedCostPer100Km: number;
  blendedCostPer100Mi: number;
  blendedCostPerKm: number;
  blendedCostPerMi: number;
  // One-charge metrics (for selected sessionSource)
  sessionNetBatteryKwh: number;
  sessionGridKwh: number;
  sessionEnergyCost: number;
  sessionFeeApplied: number;
  sessionTotalCost: number;
  sessionChargeHours: number;
  sessionChargeMinutes: number;
  // Monthly & annual
  monthlyKm: number;
  monthlyMi: number;
  annualKm: number;
  annualMi: number;
  estimatedSessionsPerMonth: number;
  monthlyWallKwh: number;
  annualWallKwh: number;
  monthlyChargingEnergyCost: number;
  monthlySessionFees: number;
  monthlySubscriptionFee: number;
  monthlyTotalEvCost: number;
  annualTotalEvCost: number;
  // Per-source breakdown
  sources: SourceBreakdownRow[];
  // ICE comparison & Payback & CO2
  iceCostPer100Km: number;
  iceCostPer100Mi: number;
  monthlyIceCost: number;
  annualIceCost: number;
  monthlySavings: number;
  annualSavings: number;
  paybackYears: number | null;
  breakEvenWithPremiumMonth: number | null;
  monthlyEvCo2Kg: number;
  monthlyIceCo2Kg: number;
  annualCo2SavedKg: number;
  // Chart series
  horizonCurve: EvHorizonPoint[];
  chargeTimeCurve: EvChargeCurvePoint[];
}

/**
 * Exact lossless conversion from any supported efficiency unit to kWh / 100 km.
 */
export function efficiencyToKwhPer100Km(value: number, unit: EvEfficiencyUnit): number {
  if (!Number.isFinite(value) || value <= 0) return NaN;
  switch (unit) {
    case "kwhPer100Km":
      return value;
    case "kwhPer100Mi":
      return value / KM_PER_MILE;
    case "kmPerKwh":
      return 100 / value;
    case "miPerKwh":
      return 100 / (value * KM_PER_MILE);
  }
}

/**
 * Exact lossless conversion from kWh / 100 km to any target efficiency unit.
 */
export function kwhPer100KmToUnit(kwhPer100Km: number, targetUnit: EvEfficiencyUnit): number {
  if (!Number.isFinite(kwhPer100Km) || kwhPer100Km <= 0) return NaN;
  switch (targetUnit) {
    case "kwhPer100Km":
      return kwhPer100Km;
    case "kwhPer100Mi":
      return kwhPer100Km * KM_PER_MILE;
    case "kmPerKwh":
      return 100 / kwhPer100Km;
    case "miPerKwh":
      return 100 / (kwhPer100Km * KM_PER_MILE);
  }
}

export function convertEvDistanceUnits(
  prev: EvScenarioInput,
  nextDistUnit: EvDistanceUnit
): EvScenarioInput {
  if (prev.distanceUnit === nextDistUnit) return prev;
  const factor = nextDistUnit === "mi" ? 1 / KM_PER_MILE : KM_PER_MILE;
  const nextEffUnit: EvEfficiencyUnit =
    nextDistUnit === "mi"
      ? prev.efficiencyUnit === "kwhPer100Km"
        ? "kwhPer100Mi"
        : prev.efficiencyUnit === "kmPerKwh"
          ? "miPerKwh"
          : prev.efficiencyUnit
      : prev.efficiencyUnit === "kwhPer100Mi"
        ? "kwhPer100Km"
        : prev.efficiencyUnit === "miPerKwh"
          ? "kmPerKwh"
          : prev.efficiencyUnit;

  const base100 = efficiencyToKwhPer100Km(prev.efficiencyValue, prev.efficiencyUnit);
  const convertedEff = Number.isFinite(base100)
    ? kwhPer100KmToUnit(base100, nextEffUnit)
    : prev.efficiencyValue;

  return {
    ...prev,
    distanceUnit: nextDistUnit,
    drivingDistance: Math.round(prev.drivingDistance * factor * 100) / 100,
    efficiencyUnit: nextEffUnit,
    efficiencyValue: Math.round(convertedEff * 1000) / 1000,
  };
}

export function convertEvEfficiencyUnit(
  prev: EvScenarioInput,
  nextUnit: EvEfficiencyUnit
): EvScenarioInput {
  if (prev.efficiencyUnit === nextUnit) return prev;
  const base100 = efficiencyToKwhPer100Km(prev.efficiencyValue, prev.efficiencyUnit);
  const nextVal = Number.isFinite(base100) ? kwhPer100KmToUnit(base100, nextUnit) : prev.efficiencyValue;
  return {
    ...prev,
    efficiencyUnit: nextUnit,
    efficiencyValue: Math.round(nextVal * 1000) / 1000,
  };
}

export function calculateEvCharging(input: EvScenarioInput): EvCalculationResult {
  const errors: EvValidationErrorCode[] = [];

  const rawLosses = [input.acLossPct, input.dcLossPct, input.workplaceLossPct];
  if (rawLosses.some((l) => !Number.isFinite(l) || l < 0 || l >= EV_LIMITS.blockLossPctAtOrAbove)) {
    errors.push("invalidLoss");
  }
  const highLossCappedWarning = rawLosses.some((l) => Number.isFinite(l) && l > EV_LIMITS.maxLossPctCap && l < 100);
  const acLoss = Math.min(EV_LIMITS.maxLossPctCap, Math.max(0, Number.isFinite(input.acLossPct) ? input.acLossPct : 0));
  const dcLoss = Math.min(EV_LIMITS.maxLossPctCap, Math.max(0, Number.isFinite(input.dcLossPct) ? input.dcLossPct : 0));
  const wpLoss = Math.min(EV_LIMITS.maxLossPctCap, Math.max(0, Number.isFinite(input.workplaceLossPct) ? input.workplaceLossPct : 0));

  const sharesRaw = [
    input.homeSharePct,
    input.publicAcSharePct,
    input.dcFastSharePct,
    input.workplaceSharePct,
  ];
  if (sharesRaw.some((s) => !Number.isFinite(s) || s < 0)) {
    errors.push("invalidShare");
  }
  const rawShareSumPct = sharesRaw.reduce((acc, s) => acc + (Number.isFinite(s) && s > 0 ? s : 0), 0);
  if (rawShareSumPct <= 0) {
    errors.push("invalidShareSum");
  }
  const sharesNormalizedWarning = rawShareSumPct > 0 && Math.abs(rawShareSumPct - 100) > 1e-6;

  if (
    !Number.isFinite(input.startSocPct) ||
    !Number.isFinite(input.targetSocPct) ||
    input.startSocPct < 0 ||
    input.targetSocPct > 100 ||
    input.startSocPct >= input.targetSocPct
  ) {
    errors.push("invalidSocRange");
  }

  const baseKwhPer100Km = efficiencyToKwhPer100Km(input.efficiencyValue, input.efficiencyUnit);
  if (!Number.isFinite(baseKwhPer100Km) || baseKwhPer100Km <= 0) {
    errors.push("invalidEfficiency");
  }
  if (!Number.isFinite(input.batteryKwh) || input.batteryKwh <= 0) {
    errors.push("invalidBattery");
  }
  if (!Number.isFinite(input.chargerPowerKw) || input.chargerPowerKw <= 0) {
    errors.push("invalidPower");
  }
  if (!Number.isFinite(input.drivingDistance) || input.drivingDistance < 0) {
    errors.push("invalidDistance");
  }

  // Safe numeric fallbacks when invalid so return object remains finite
  const safeBase100 = Number.isFinite(baseKwhPer100Km) && baseKwhPer100Km > 0 ? baseKwhPer100Km : 17;
  const coldMult = 1 + Math.min(EV_LIMITS.maxColdPenaltyPct, Math.max(0, input.coldPenaltyPct || 0)) / 100;
  const adjustedKwhPer100Km = safeBase100 * coldMult;
  const adjustedKwhPer100Mi = kwhPer100KmToUnit(adjustedKwhPer100Km, "kwhPer100Mi");
  const adjustedMiPerKwh = kwhPer100KmToUnit(adjustedKwhPer100Km, "miPerKwh");
  const adjustedKmPerKwh = kwhPer100KmToUnit(adjustedKwhPer100Km, "kmPerKwh");

  const safeBattery = Math.max(0.1, Number.isFinite(input.batteryKwh) ? input.batteryKwh : 75);
  const fullChargeRangeKm = (safeBattery / adjustedKwhPer100Km) * 100;
  const fullChargeRangeMi = fullChargeRangeKm / KM_PER_MILE;

  const socDelta = Math.max(0.1, Math.min(100, input.targetSocPct - input.startSocPct));
  const sessionRangeKm = fullChargeRangeKm * (socDelta / 100);
  const sessionRangeMi = sessionRangeKm / KM_PER_MILE;

  // Home effective tariff (optional TOU + optional Solar self-supply)
  const offPeakShare = Math.min(100, Math.max(0, input.homeOffPeakSharePct)) / 100;
  const gridHomeTariff = input.useTouPricing
    ? offPeakShare * Math.max(0, input.homeOffPeakPricePerKwh) +
      (1 - offPeakShare) * Math.max(0, input.homePeakPricePerKwh)
    : Math.max(0, input.homePricePerKwh);
  const solarShare = input.useSolarSelfSupply
    ? Math.min(100, Math.max(0, input.solarSelfSupplyPct)) / 100
    : 0;
  const effectiveHomePrice =
    (1 - solarShare) * gridHomeTariff + solarShare * Math.max(0, input.solarFeedInOppCost);

  // Driving distance -> monthly km
  const distKmRaw =
    input.distanceUnit === "mi"
      ? Math.max(0, input.drivingDistance) * KM_PER_MILE
      : Math.max(0, input.drivingDistance);
  const monthlyKm =
    input.drivingPeriod === "daily"
      ? distKmRaw * DAYS_PER_MONTH_AVG
      : input.drivingPeriod === "weekly"
        ? distKmRaw * WEEKS_PER_MONTH_AVG
        : distKmRaw;
  const monthlyMi = monthlyKm / KM_PER_MILE;
  const annualKm = monthlyKm * 12;
  const annualMi = monthlyMi * 12;

  const estimatedSessionsPerMonth = sessionRangeKm > 0 ? monthlyKm / sessionRangeKm : 0;
  const safeShareDenom = rawShareSumPct > 0 ? rawShareSumPct : 100;

  const sourceConfigs: Array<{
    key: ChargeSourceKey;
    rawShare: number;
    loss: number;
    price: number;
    sessionFee: number;
  }> = [
    {
      key: "home",
      rawShare: Math.max(0, input.homeSharePct),
      loss: acLoss,
      price: effectiveHomePrice,
      sessionFee: 0,
    },
    {
      key: "publicAc",
      rawShare: Math.max(0, input.publicAcSharePct),
      loss: acLoss,
      price: Math.max(0, input.publicAcPricePerKwh),
      sessionFee: Math.max(0, input.publicAcSessionFee),
    },
    {
      key: "dcFast",
      rawShare: Math.max(0, input.dcFastSharePct),
      loss: dcLoss,
      price: Math.max(0, input.dcFastPricePerKwh),
      sessionFee: Math.max(0, input.dcSessionFee),
    },
    {
      key: "workplace",
      rawShare: Math.max(0, input.workplaceSharePct),
      loss: wpLoss,
      price: Math.max(0, input.workplacePricePerKwh),
      sessionFee: 0,
    },
  ];

  const sources: SourceBreakdownRow[] = sourceConfigs.map((cfg) => {
    const normSharePct = rawShareSumPct > 0 ? (cfg.rawShare / safeShareDenom) * 100 : 0;
    const shareFrac = normSharePct / 100;
    const effDenom = Math.max(0.01, 1 - cfg.loss / 100);
    const wallKwhPer100Km = adjustedKwhPer100Km / effDenom;
    const costPer100Km = wallKwhPer100Km * cfg.price;
    const costPerKm = costPer100Km / 100;
    const costPerMi = costPerKm * KM_PER_MILE;
    const monthlyWallKwh = (monthlyKm / 100) * wallKwhPer100Km * shareFrac;
    const monthlyEnergyCost = monthlyWallKwh * cfg.price;
    const monthlyFees = estimatedSessionsPerMonth * shareFrac * cfg.sessionFee;
    return {
      source: cfg.key,
      rawSharePct: cfg.rawShare,
      normalizedSharePct: normSharePct,
      lossPct: cfg.loss,
      effectivePricePerKwh: cfg.price,
      wallKwhPer100Km,
      costPer100Km,
      costPerKm,
      costPerMi,
      monthlyWallKwh,
      monthlyEnergyCost,
      monthlySessionFees: monthlyFees,
      monthlyTotalCost: monthlyEnergyCost + monthlyFees,
    };
  });

  const blendedWallKwhPer100Km = sources.reduce(
    (acc, s) => acc + s.wallKwhPer100Km * (s.normalizedSharePct / 100),
    0
  );
  const blendedWallKwhPer100Mi = blendedWallKwhPer100Km * KM_PER_MILE;
  const blendedCostPer100Km = sources.reduce(
    (acc, s) => acc + s.costPer100Km * (s.normalizedSharePct / 100),
    0
  );
  const blendedCostPerKm = blendedCostPer100Km / 100;
  const blendedCostPerMi = blendedCostPerKm * KM_PER_MILE;
  const blendedCostPer100Mi = blendedCostPerMi * 100;

  // One-charge metrics for active sessionSource
  const activeSrc = sources.find((s) => s.source === input.sessionSource) ?? sources[0];
  const sessionNetBatteryKwh = safeBattery * (socDelta / 100);
  const sessionGridKwh = sessionNetBatteryKwh / Math.max(0.01, 1 - activeSrc.lossPct / 100);
  const sessionEnergyCost = sessionGridKwh * activeSrc.effectivePricePerKwh;
  const activeCfg = sourceConfigs.find((c) => c.key === activeSrc.source);
  const sessionFeeApplied = activeCfg?.sessionFee ?? 0;
  const sessionTotalCost = sessionEnergyCost + sessionFeeApplied;

  // Charge time with DC taper above 80% SoC
  const kw = Math.max(0.5, Number.isFinite(input.chargerPowerKw) ? input.chargerPowerKw : 7.4);
  const isDcTaperActive = input.sessionSource === "dcFast" || kw > 22;
  const taperFactor = isDcTaperActive
    ? Math.min(1, Math.max(0.1, input.dcTaperFactorAbove80 || EV_ASSUMPTIONS.dcTaperFactorAbove80.value))
    : 1;
  const effMult = 1 / Math.max(0.01, 1 - activeSrc.lossPct / 100);

  const below80Start = Math.min(80, Math.max(0, input.startSocPct));
  const below80End = Math.min(80, Math.max(below80Start, input.targetSocPct));
  const below80GridKwh = safeBattery * ((below80End - below80Start) / 100) * effMult;

  const above80Start = Math.max(80, input.startSocPct);
  const above80End = Math.max(above80Start, input.targetSocPct);
  const above80GridKwh = safeBattery * ((above80End - above80Start) / 100) * effMult;

  const sessionChargeHours = below80GridKwh / kw + above80GridKwh / (kw * taperFactor);
  const sessionChargeMinutes = Math.round(sessionChargeHours * 60);

  const monthlyWallKwh = sources.reduce((acc, s) => acc + s.monthlyWallKwh, 0);
  const annualWallKwh = monthlyWallKwh * 12;
  const monthlyChargingEnergyCost = sources.reduce((acc, s) => acc + s.monthlyEnergyCost, 0);
  const monthlySessionFees = sources.reduce((acc, s) => acc + s.monthlySessionFees, 0);
  const monthlySubscriptionFee = Math.max(0, input.monthlySubscriptionFee || 0);
  const monthlyTotalEvCost = monthlyChargingEnergyCost + monthlySessionFees + monthlySubscriptionFee;
  const annualTotalEvCost = monthlyTotalEvCost * 12;

  // ICE & payback & CO2
  const iceLPer100Km = Math.max(0.1, input.iceLPer100Km || ICE_FUEL_PRESETS.petrol.lPer100Km);
  const fuelPrice = Math.max(0, input.fuelPricePerLiter || 0);
  const iceCostPer100Km = iceLPer100Km * fuelPrice;
  const iceCostPer100Mi = iceCostPer100Km * KM_PER_MILE;
  const monthlyIceCost = (monthlyKm / 100) * iceCostPer100Km;
  const annualIceCost = monthlyIceCost * 12;
  const monthlySavings = monthlyIceCost - monthlyTotalEvCost;
  const annualSavings = monthlySavings * 12;

  const premium = Math.max(0, input.evPricePremium || 0);
  const paybackYears = annualSavings > 0 ? (premium > 0 ? premium / annualSavings : 0) : null;
  const breakEvenWithPremiumMonth =
    monthlySavings > 0
      ? premium > 0
        ? Math.ceil(premium / monthlySavings)
        : 0
      : null;

  const monthlyEvCo2Kg = (monthlyWallKwh * Math.max(0, input.gridCo2GramsPerKwh)) / 1000;
  const monthlyIceCo2Kg = (monthlyKm / 100) * iceLPer100Km * Math.max(0, input.iceCo2KgPerLiter);
  const annualCo2SavedKg = (monthlyIceCo2Kg - monthlyEvCo2Kg) * 12;

  // Horizon cumulative curve (12 - 60 months)
  const horizon = Math.min(
    EV_LIMITS.maxMonthsHorizon,
    Math.max(EV_LIMITS.minMonthsHorizon, Math.round(input.horizonMonths || 60))
  );
  const horizonCurve: EvHorizonPoint[] = [];
  for (let m = 0; m <= horizon; m += horizon <= 24 ? 2 : 3) {
    horizonCurve.push({
      month: m,
      evCumulativeRunningCost: monthlyTotalEvCost * m,
      iceCumulativeFuelCost: monthlyIceCost * m,
      evCumulativeWithPremium: premium + monthlyTotalEvCost * m,
      cumulativeSavings: (monthlyIceCost - monthlyTotalEvCost) * m,
    });
  }
  if (horizonCurve[horizonCurve.length - 1]?.month !== horizon) {
    horizonCurve.push({
      month: horizon,
      evCumulativeRunningCost: monthlyTotalEvCost * horizon,
      iceCumulativeFuelCost: monthlyIceCost * horizon,
      evCumulativeWithPremium: premium + monthlyTotalEvCost * horizon,
      cumulativeSavings: (monthlyIceCost - monthlyTotalEvCost) * horizon,
    });
  }

  // Charge-time curve from 10% to 100% SoC (showing taper elbow at 80%)
  const chargeTimeCurve: EvChargeCurvePoint[] = [];
  const startCurve = Math.max(0, Math.min(90, Math.floor(input.startSocPct / 10) * 10));
  for (let s = startCurve; s <= 100; s += 10) {
    const bStart = Math.min(80, startCurve);
    const bEnd = Math.min(80, s);
    const aStart = Math.max(80, startCurve);
    const aEnd = Math.max(aStart, s);
    const h =
      (safeBattery * ((bEnd - bStart) / 100) * effMult) / kw +
      (safeBattery * ((aEnd - aStart) / 100) * effMult) / (kw * taperFactor);
    chargeTimeCurve.push({
      socPct: s,
      minutesElapsed: Math.round(h * 60),
    });
  }

  return {
    ok: errors.length === 0,
    errors,
    sharesNormalizedWarning,
    rawShareSumPct,
    highLossCappedWarning,
    baseKwhPer100Km: safeBase100,
    adjustedKwhPer100Km,
    adjustedKwhPer100Mi,
    adjustedMiPerKwh,
    adjustedKmPerKwh,
    fullChargeRangeKm,
    fullChargeRangeMi,
    sessionRangeKm,
    sessionRangeMi,
    effectiveHomePrice,
    blendedWallKwhPer100Km,
    blendedWallKwhPer100Mi,
    blendedCostPer100Km,
    blendedCostPer100Mi,
    blendedCostPerKm,
    blendedCostPerMi,
    sessionNetBatteryKwh,
    sessionGridKwh,
    sessionEnergyCost,
    sessionFeeApplied,
    sessionTotalCost,
    sessionChargeHours,
    sessionChargeMinutes,
    monthlyKm,
    monthlyMi,
    annualKm,
    annualMi,
    estimatedSessionsPerMonth,
    monthlyWallKwh,
    annualWallKwh,
    monthlyChargingEnergyCost,
    monthlySessionFees,
    monthlySubscriptionFee,
    monthlyTotalEvCost,
    annualTotalEvCost,
    sources,
    iceCostPer100Km,
    iceCostPer100Mi,
    monthlyIceCost,
    annualIceCost,
    monthlySavings,
    annualSavings,
    paybackYears,
    breakEvenWithPremiumMonth,
    monthlyEvCo2Kg,
    monthlyIceCo2Kg,
    annualCo2SavedKg,
    horizonCurve,
    chargeTimeCurve,
  };
}

export function createDefaultEvScenarioA(): EvScenarioInput {
  return {
    currency: "USD",
    distanceUnit: "km",
    vehicleClass: "sedan",
    efficiencyValue: VEHICLE_CLASS_PRESETS.sedan.kwhPer100Km,
    efficiencyUnit: "kwhPer100Km",
    batteryKwh: VEHICLE_CLASS_PRESETS.sedan.batteryKwh,
    startSocPct: 20,
    targetSocPct: 80,
    drivingDistance: 1500,
    drivingPeriod: "monthly",
    coldPenaltyPct: 0,
    homeSharePct: 70,
    publicAcSharePct: 20,
    dcFastSharePct: 10,
    workplaceSharePct: 0,
    homePricePerKwh: EV_ASSUMPTIONS.exampleTariffsUsd.value.home,
    useTouPricing: false,
    homePeakPricePerKwh: EV_ASSUMPTIONS.exampleTariffsUsd.value.homePeak,
    homeOffPeakPricePerKwh: EV_ASSUMPTIONS.exampleTariffsUsd.value.homeOffPeak,
    homeOffPeakSharePct: 80,
    useSolarSelfSupply: false,
    solarSelfSupplyPct: 40,
    solarFeedInOppCost: EV_ASSUMPTIONS.exampleTariffsUsd.value.solarOppCost,
    publicAcPricePerKwh: EV_ASSUMPTIONS.exampleTariffsUsd.value.publicAc,
    dcFastPricePerKwh: EV_ASSUMPTIONS.exampleTariffsUsd.value.dcFast,
    workplacePricePerKwh: EV_ASSUMPTIONS.exampleTariffsUsd.value.workplace,
    publicAcSessionFee: 0,
    dcSessionFee: 0,
    monthlySubscriptionFee: 0,
    acLossPct: EV_ASSUMPTIONS.acLossPct.value,
    dcLossPct: EV_ASSUMPTIONS.dcLossPct.value,
    workplaceLossPct: EV_ASSUMPTIONS.acLossPct.value,
    sessionSource: "home",
    chargerPowerKw: 7.4,
    dcTaperFactorAbove80: EV_ASSUMPTIONS.dcTaperFactorAbove80.value,
    iceFuelType: "petrol",
    iceLPer100Km: ICE_FUEL_PRESETS.petrol.lPer100Km,
    fuelPricePerLiter: ICE_FUEL_PRESETS.petrol.examplePricePerLiterUsd,
    iceCo2KgPerLiter: ICE_FUEL_PRESETS.petrol.co2KgPerLiter,
    gridCo2GramsPerKwh: EV_ASSUMPTIONS.gridCo2GramsPerKwh.value,
    evPricePremium: 6000,
    horizonMonths: 60,
  };
}

export function createDefaultEvScenarioB(): EvScenarioInput {
  return {
    ...createDefaultEvScenarioA(),
    homeSharePct: 20,
    publicAcSharePct: 30,
    dcFastSharePct: 50,
    workplaceSharePct: 0,
    sessionSource: "dcFast",
    chargerPowerKw: 150,
  };
}
