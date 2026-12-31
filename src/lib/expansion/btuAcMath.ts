import {
  BTU_FACTORS,
  STANDARD_AC_SIZES_BTU,
  type AreaInputMode,
  type AreaUnitMode,
  type ClimateZoneLevel,
  type GlazingType,
  type InsulationLevel,
  type SunExposureLevel,
} from "./btuAcConfig";

export interface BtuAcScenarioInput {
  unitMode: AreaUnitMode;
  areaInputMode: AreaInputMode;
  areaValue: number; // ft² or m² depending on unitMode
  lengthValue: number; // ft or m
  widthValue: number; // ft or m
  ceilingHeight: number; // ft or m
  insulation: InsulationLevel;
  sunExposure: SunExposureLevel;
  climateZone: ClimateZoneLevel;
  windowAreaPct: number; // 0..100 optional
  glazingType: GlazingType;
  occupants: number;
  hasKitchen: boolean;
  equipmentWatts: number;
  eer: number; // EER rating (BTU/Wh)
  electricityPricePerKwh: number;
  hoursPerDay: number;
}

export interface BtuWaterfallItem {
  key:
    | "base"
    | "ceiling"
    | "sun"
    | "insulation"
    | "climate"
    | "window"
    | "occupants"
    | "kitchen"
    | "equipment";
  deltaBtu: number;
  cumulativeBtu: number;
}

export interface BtuAreaCurvePoint {
  areaSqFt: number;
  areaDisplay: number;
  requiredBtu: number;
  isCurrent: boolean;
}

export type AcSizingStatus = "optimal" | "oversized" | "undersized" | "professionalRequired";

export interface BtuAcResult {
  areaSqFt: number;
  areaSqM: number;
  ceilingHeightFt: number;
  baseBtu: number;
  ceilingDeltaBtu: number;
  sunDeltaBtu: number;
  insulationDeltaBtu: number;
  climateDeltaBtu: number;
  windowDeltaBtu: number;
  occupantsBtu: number;
  kitchenBtu: number;
  equipmentBtu: number;
  requiredBtu: number;
  requiredKw: number;
  requiredTons: number;
  recommendedSizeBtu: number;
  sizeDiffPct: number; // (recommended - required) / required * 100
  sizingStatus: AcSizingStatus;
  needsProfessionalCalc: boolean;
  kwPerHour: number;
  dailyKwh: number;
  dailyCost: number;
  monthlyCost: number;
  waterfall: BtuWaterfallItem[];
  areaSeries: BtuAreaCurvePoint[];
}

/**
 * Pure room air conditioner BTU cooling load calculator.
 * Each adjustment is applied once:
 *   base        = areaSqFt × 20
 *   multiplied  = base × (ceilingFt/8) × sunMult × insulationMult × climateMult
 *   windowDelta = base × (windowPct/100) × 0.3 × (glazingFactor − 1)
 *   occupants   = max(0, occupants − 2) × 600
 *   kitchen     = hasKitchen ? 4000 : 0
 *   equipment   = equipmentWatts × 3.412
 *   requiredBtu = multiplied + windowDelta + occupants + kitchen + equipment
 */
export function calculateBtuAcSizing(input: BtuAcScenarioInput): BtuAcResult {
  const rawArea =
    input.areaInputMode === "dimensions"
      ? Math.max(0, (Number.isFinite(input.lengthValue) ? input.lengthValue : 0) * (Number.isFinite(input.widthValue) ? input.widthValue : 0))
      : Math.max(0, Number.isFinite(input.areaValue) ? input.areaValue : 0);

  const areaSqFt = input.unitMode === "metric" ? rawArea * BTU_FACTORS.sqMToSqFt : rawArea;
  const areaSqM = input.unitMode === "metric" ? rawArea : rawArea / BTU_FACTORS.sqMToSqFt;

  const rawCeiling = Math.max(0.1, Number.isFinite(input.ceilingHeight) ? input.ceilingHeight : input.unitMode === "metric" ? BTU_FACTORS.defaultCeilingM : BTU_FACTORS.defaultCeilingFt);
  const ceilingHeightFt = input.unitMode === "metric" ? rawCeiling * BTU_FACTORS.mToFt : rawCeiling;

  const baseBtu = areaSqFt * BTU_FACTORS.baseBtuPerSqFt;

  // Sequential multiplier deltas (each applied once to running product for exact waterfall reconciliation)
  const ceilingMult = ceilingHeightFt / BTU_FACTORS.defaultCeilingFt;
  const afterCeiling = baseBtu * ceilingMult;
  const ceilingDeltaBtu = afterCeiling - baseBtu;

  const sunMult = BTU_FACTORS.sunMultiplier[input.sunExposure];
  const afterSun = afterCeiling * sunMult;
  const sunDeltaBtu = afterSun - afterCeiling;

  const insMult = BTU_FACTORS.insulationMultiplier[input.insulation];
  const afterIns = afterSun * insMult;
  const insulationDeltaBtu = afterIns - afterSun;

  const climMult = BTU_FACTORS.climateMultiplier[input.climateZone];
  const afterClim = afterIns * climMult;
  const climateDeltaBtu = afterClim - afterIns;

  const windowPct = Math.max(0, Math.min(100, Number.isFinite(input.windowAreaPct) ? input.windowAreaPct : 0));
  const glazingFactor = BTU_FACTORS.glazingSolarFactor[input.glazingType];
  // Optional window glazing refinement: 0 when windowPct === 0 or double glazing baseline
  const windowDeltaBtu =
    windowPct > 0 ? baseBtu * (windowPct / 100) * BTU_FACTORS.windowGainScale * (glazingFactor - 1) : 0;

  const occupants = Math.max(0, Math.round(Number.isFinite(input.occupants) ? input.occupants : 0));
  const occupantsBtu = Math.max(0, occupants - BTU_FACTORS.occupantBaseline) * BTU_FACTORS.btuPerExtraOccupant;

  const kitchenBtu = input.hasKitchen ? BTU_FACTORS.kitchenBtu : 0;

  const eqWatts = Math.max(0, Number.isFinite(input.equipmentWatts) ? input.equipmentWatts : 0);
  const equipmentBtu = eqWatts * BTU_FACTORS.wattsToBtu;

  const requiredBtu = Math.max(
    0,
    afterClim + windowDeltaBtu + occupantsBtu + kitchenBtu + equipmentBtu
  );
  const requiredKw = requiredBtu / BTU_FACTORS.btuPerKw;
  const requiredTons = requiredBtu / BTU_FACTORS.btuPerTon;

  const needsProfessionalCalc = requiredBtu > BTU_FACTORS.professionalCalcLimitBtu;
  const maxStd = STANDARD_AC_SIZES_BTU[STANDARD_AC_SIZES_BTU.length - 1];
  const recommendedSizeBtu =
    STANDARD_AC_SIZES_BTU.find((size) => size >= requiredBtu) ?? maxStd;

  const sizeDiffPct =
    requiredBtu > 0 ? ((recommendedSizeBtu - requiredBtu) / requiredBtu) * 100 : 0;

  let sizingStatus: AcSizingStatus = "optimal";
  if (needsProfessionalCalc) {
    sizingStatus = "professionalRequired";
  } else if (recommendedSizeBtu < requiredBtu) {
    sizingStatus = "undersized";
  } else if (sizeDiffPct > BTU_FACTORS.oversizeWarningPct) {
    sizingStatus = "oversized";
  }

  const eer = Math.max(1, Number.isFinite(input.eer) ? input.eer : 10);
  const hoursPerDay = Math.max(0, Math.min(24, Number.isFinite(input.hoursPerDay) ? input.hoursPerDay : 0));
  const priceKwh = Math.max(0, Number.isFinite(input.electricityPricePerKwh) ? input.electricityPricePerKwh : 0);

  const kwPerHour = requiredBtu / (eer * 1000);
  const dailyKwh = kwPerHour * hoursPerDay;
  const dailyCost = dailyKwh * priceKwh;
  const monthlyCost = dailyCost * 30;

  let running = 0;
  const waterfall: BtuWaterfallItem[] = [
    { key: "base", deltaBtu: baseBtu, cumulativeBtu: (running += baseBtu) },
    { key: "ceiling", deltaBtu: ceilingDeltaBtu, cumulativeBtu: (running += ceilingDeltaBtu) },
    { key: "sun", deltaBtu: sunDeltaBtu, cumulativeBtu: (running += sunDeltaBtu) },
    { key: "insulation", deltaBtu: insulationDeltaBtu, cumulativeBtu: (running += insulationDeltaBtu) },
    { key: "climate", deltaBtu: climateDeltaBtu, cumulativeBtu: (running += climateDeltaBtu) },
    { key: "window", deltaBtu: windowDeltaBtu, cumulativeBtu: (running += windowDeltaBtu) },
    { key: "occupants", deltaBtu: occupantsBtu, cumulativeBtu: (running += occupantsBtu) },
    { key: "kitchen", deltaBtu: kitchenBtu, cumulativeBtu: (running += kitchenBtu) },
    { key: "equipment", deltaBtu: equipmentBtu, cumulativeBtu: (running += equipmentBtu) },
  ];

  // Area curve: 50% -> 200% of current area (11 points including 100%)
  const areaFactors = [0.5, 0.65, 0.8, 0.9, 1.0, 1.15, 1.3, 1.5, 1.65, 1.8, 2.0];
  const multProduct = ceilingMult * sunMult * insMult * climMult;
  const fixedAdditions = occupantsBtu + kitchenBtu + equipmentBtu;
  const winFactorPerSqFt =
    windowPct > 0
      ? BTU_FACTORS.baseBtuPerSqFt * (windowPct / 100) * BTU_FACTORS.windowGainScale * (glazingFactor - 1)
      : 0;

  const areaSeries: BtuAreaCurvePoint[] = areaFactors.map((factor) => {
    const aSqFt = areaSqFt * factor;
    const req = Math.max(0, aSqFt * (BTU_FACTORS.baseBtuPerSqFt * multProduct + winFactorPerSqFt) + fixedAdditions);
    return {
      areaSqFt: aSqFt,
      areaDisplay: input.unitMode === "metric" ? aSqFt / BTU_FACTORS.sqMToSqFt : aSqFt,
      requiredBtu: req,
      isCurrent: Math.abs(factor - 1.0) < 1e-6,
    };
  });

  return {
    areaSqFt,
    areaSqM,
    ceilingHeightFt,
    baseBtu,
    ceilingDeltaBtu,
    sunDeltaBtu,
    insulationDeltaBtu,
    climateDeltaBtu,
    windowDeltaBtu,
    occupantsBtu,
    kitchenBtu,
    equipmentBtu,
    requiredBtu,
    requiredKw,
    requiredTons,
    recommendedSizeBtu,
    sizeDiffPct,
    sizingStatus,
    needsProfessionalCalc,
    kwPerHour,
    dailyKwh,
    dailyCost,
    monthlyCost,
    waterfall,
    areaSeries,
  };
}

export function createDefaultBtuScenarioA(): BtuAcScenarioInput {
  return {
    unitMode: "imperial",
    areaInputMode: "direct",
    areaValue: 300,
    lengthValue: 20,
    widthValue: 15,
    ceilingHeight: 8,
    insulation: "average",
    sunExposure: "average",
    climateZone: "moderate",
    windowAreaPct: 0,
    glazingType: "double",
    occupants: 2,
    hasKitchen: false,
    equipmentWatts: 0,
    eer: 11,
    electricityPricePerKwh: 0.15,
    hoursPerDay: 8,
  };
}

export function createDefaultBtuScenarioB(): BtuAcScenarioInput {
  return {
    unitMode: "imperial",
    areaInputMode: "direct",
    areaValue: 300,
    lengthValue: 20,
    widthValue: 15,
    ceilingHeight: 8,
    insulation: "good",
    sunExposure: "shaded",
    climateZone: "moderate",
    windowAreaPct: 0,
    glazingType: "lowE",
    occupants: 2,
    hasKitchen: false,
    equipmentWatts: 0,
    eer: 14,
    electricityPricePerKwh: 0.15,
    hoursPerDay: 8,
  };
}
