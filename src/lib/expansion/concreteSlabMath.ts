import {
  BAG_SPECS,
  CONCRETE_ASSUMPTIONS,
  CONCRETE_LIMITS,
  REBAR_SPECS,
  UNIT_FACTORS,
  type ConcreteMaterialMode,
  type CurrencyCode,
  type ImperialBagSize,
  type MetricBagSize,
  type RebarBarSize,
  type ReinforcementType,
  type SlabShape,
  type SlabUnitSystem,
} from "@/lib/expansion/concreteSlabConfig";

export interface CustomSlabSection {
  id: string;
  label: string;
  length: number; // ft (imperial) or m (metric)
  width: number;  // ft (imperial) or m (metric)
  thicknessOverride: number | null; // in (imperial) or cm (metric)
}

export interface SlabScenarioInput {
  unitSystem: SlabUnitSystem;
  shape: SlabShape;
  quantity: number;
  length: number; // ft or m
  width: number;  // ft or m
  diameter: number; // ft or m (for circle)
  lLengthA: number;
  lWidthA: number;
  lLengthB: number;
  lWidthB: number;
  customSections: CustomSlabSection[];
  thickness: number; // in (imperial) or cm (metric)
  hasThickenedEdge: boolean;
  edgeWidth: number; // in or cm
  edgeExtraDepth: number; // in or cm
  wastePct: number;
  materialMode: ConcreteMaterialMode;
  imperialBagSize: ImperialBagSize;
  metricBagSize: MetricBagSize;
  metricBagYieldLiters: number; // editable L (=0.001 m³) per metric bag
  dryVolumeFactor: number;
  mixCementRatio: number;
  mixSandRatio: number;
  mixAggRatio: number;
  truckCapacity: number; // yd³ (imperial) or m³ (metric)
  concreteDensity: number; // lb/ft³ (imperial) or kg/m³ (metric)
  reinforcementType: ReinforcementType;
  rebarBarSize: RebarBarSize;
  rebarSpacing: number; // in (imperial) or cm (metric)
  rebarStockLength: number; // ft (imperial) or m (metric)
  rebarEdgeBars: boolean;
  rebarLapWastePct: number;
  meshSheetArea: number; // ft² (imperial) or m² (metric)
  meshLapPct: number;
  includeChairs: boolean;
  chairSpacing: number; // in or cm
  gravelDepth: number; // in or cm
  gravelCompactionFactor: number;
  gravelDensity: number; // lb/ft³ or kg/m³
  vaporBarrierOverlapPct: number;
  includeInsulation: boolean;
  insulationBoardArea: number; // ft² or m²
  formBoardLength: number; // ft or m
  stakeSpacing: number; // ft or m
  currency: CurrencyCode;
  readyMixPricePerUnit: number; // per yd³ or per m³
  bagPrice: number;
  rebarPricePerStick: number;
  meshPricePerSheet: number;
  gravelPricePerTon: number;
  formsCostPerFootOrMeter: number;
  vaporCostPerSqUnit: number;
  insulationPricePerBoard: number;
  deliveryFee: number;
  shortLoadFee: number;
  shortLoadThreshold: number; // yd³ or m³
  pumpOrLaborFee: number;
}

export interface SlabSectionBreakdown {
  id: string;
  label: string;
  areaFt2: number;
  areaM2: number;
  thicknessIn: number;
  thicknessCm: number;
  volumeFt3: number;
  volumeM3: number;
}

export type SlabValidationErrorCode =
  | "invalidDimensions"
  | "invalidQuantity"
  | "invalidWaste"
  | "invalidSection";

export interface SlabThicknessPoint {
  thicknessDisplay: number; // in or mm
  thicknessIn: number;
  volumeWithWasteYd3: number;
  volumeWithWasteM3: number;
  bagsCount: number;
  totalCost: number;
}

export interface SlabCalculationResult {
  ok: boolean;
  errors: SlabValidationErrorCode[];
  thinWarning: boolean;
  thickWarning: boolean;
  shortLoadTriggered: boolean;
  areaFt2: number;
  areaM2: number;
  perimeterFt: number;
  perimeterM: number;
  sections: SlabSectionBreakdown[];
  netSlabVolFt3: number;
  thickenedEdgeVolFt3: number;
  netTotalVolFt3: number;
  netTotalVolYd3: number;
  netTotalVolM3: number;
  wasteVolFt3: number;
  totalWithWasteFt3: number;
  totalWithWasteYd3: number;
  totalWithWasteM3: number;
  concreteWeightLb: number;
  concreteWeightKg: number;
  concreteWeightShortTons: number;
  concreteWeightMetricTonnes: number;
  truckLoads: number;
  // Bagged
  bagYieldFt3: number;
  bagYieldM3: number;
  bagsNeeded: number;
  bags40LbEq: number;
  bags60LbEq: number;
  bags80LbEq: number;
  // Site-mixed
  siteDryVolM3: number;
  siteDryVolFt3: number;
  cementVolM3: number;
  cementWeightKg: number;
  cementBags50kg: number;
  cementBags94lb: number;
  sandVolM3: number;
  sandVolYd3: number;
  aggregateVolM3: number;
  aggregateVolYd3: number;
  // Reinforcement
  rebarLengthBaseFt: number;
  rebarLengthTotalFt: number;
  rebarLengthTotalM: number;
  rebarSticks: number;
  rebarWeightLb: number;
  rebarWeightKg: number;
  chairCount: number;
  meshAreaWithLapFt2: number;
  meshAreaWithLapM2: number;
  meshSheets: number;
  // Subbase & forms
  gravelNetVolFt3: number;
  gravelCompactedVolYd3: number;
  gravelCompactedVolM3: number;
  gravelWeightShortTons: number;
  gravelWeightMetricTonnes: number;
  vaporBarrierFt2: number;
  vaporBarrierM2: number;
  insulationBoards: number;
  formBoards: number;
  stakesCount: number;
  controlJointSpacingMinIn: number;
  controlJointSpacingMaxIn: number;
  controlJointSpacingMinMm: number;
  controlJointSpacingMaxMm: number;
  // Costs
  hasAnyCost: boolean;
  concreteCost: number;
  readyMixMethodCost: number;
  baggedMethodCost: number;
  siteMixedMethodCost: number;
  reinforcementCost: number;
  gravelCost: number;
  formsVaporInsCost: number;
  deliveryLaborCost: number;
  totalProjectCost: number;
  costPerSqFt: number;
  costPerSqM: number;
  // Series for charts
  thicknessCurve: SlabThicknessPoint[];
}

export function convertSlabScenarioUnits(
  prev: SlabScenarioInput,
  nextSystem: SlabUnitSystem
): SlabScenarioInput {
  if (prev.unitSystem === nextSystem) return prev;
  const r = (v: number, d = 3) => {
    const f = Math.pow(10, d);
    return Math.round(v * f) / f;
  };

  if (nextSystem === "metric") {
    const fM = UNIT_FACTORS.meterPerFt;
    const iCm = UNIT_FACTORS.cmPerIn;
    const ft2ToM2 = fM * fM;
    return {
      ...prev,
      unitSystem: "metric",
      length: r(prev.length * fM, 3),
      width: r(prev.width * fM, 3),
      diameter: r(prev.diameter * fM, 3),
      lLengthA: r(prev.lLengthA * fM, 3),
      lWidthA: r(prev.lWidthA * fM, 3),
      lLengthB: r(prev.lLengthB * fM, 3),
      lWidthB: r(prev.lWidthB * fM, 3),
      customSections: prev.customSections.map((s) => ({
        ...s,
        length: r(s.length * fM, 3),
        width: r(s.width * fM, 3),
        thicknessOverride: s.thicknessOverride !== null ? r(s.thicknessOverride * iCm, 2) : null,
      })),
      thickness: r(prev.thickness * iCm, 2),
      edgeWidth: r(prev.edgeWidth * iCm, 2),
      edgeExtraDepth: r(prev.edgeExtraDepth * iCm, 2),
      truckCapacity: r(prev.truckCapacity * UNIT_FACTORS.m3PerYd3, 2),
      concreteDensity: r(prev.concreteDensity * (UNIT_FACTORS.kgPerLb / UNIT_FACTORS.m3PerFt3), 0),
      rebarSpacing: r(prev.rebarSpacing * iCm, 1),
      rebarStockLength: r(prev.rebarStockLength * fM, 2),
      meshSheetArea: r(prev.meshSheetArea * ft2ToM2, 2),
      chairSpacing: r(prev.chairSpacing * iCm, 1),
      gravelDepth: r(prev.gravelDepth * iCm, 2),
      gravelDensity: r(prev.gravelDensity * (UNIT_FACTORS.kgPerLb / UNIT_FACTORS.m3PerFt3), 0),
      insulationBoardArea: r(prev.insulationBoardArea * ft2ToM2, 2),
      formBoardLength: r(prev.formBoardLength * fM, 2),
      stakeSpacing: r(prev.stakeSpacing * fM, 2),
      readyMixPricePerUnit: r(prev.readyMixPricePerUnit / UNIT_FACTORS.m3PerYd3, 2),
      formsCostPerFootOrMeter: r(prev.formsCostPerFootOrMeter / fM, 2),
      vaporCostPerSqUnit: r(prev.vaporCostPerSqUnit / ft2ToM2, 2),
      shortLoadThreshold: r(prev.shortLoadThreshold * UNIT_FACTORS.m3PerYd3, 2),
    };
  }

  // metric -> imperial
  const mFt = UNIT_FACTORS.ftPerMeter;
  const cmIn = UNIT_FACTORS.inPerCm;
  const m2ToFt2 = mFt * mFt;
  return {
    ...prev,
    unitSystem: "imperial",
    length: r(prev.length * mFt, 3),
    width: r(prev.width * mFt, 3),
    diameter: r(prev.diameter * mFt, 3),
    lLengthA: r(prev.lLengthA * mFt, 3),
    lWidthA: r(prev.lWidthA * mFt, 3),
    lLengthB: r(prev.lLengthB * mFt, 3),
    lWidthB: r(prev.lWidthB * mFt, 3),
    customSections: prev.customSections.map((s) => ({
      ...s,
      length: r(s.length * mFt, 3),
      width: r(s.width * mFt, 3),
      thicknessOverride: s.thicknessOverride !== null ? r(s.thicknessOverride * cmIn, 2) : null,
    })),
    thickness: r(prev.thickness * cmIn, 2),
    edgeWidth: r(prev.edgeWidth * cmIn, 2),
    edgeExtraDepth: r(prev.edgeExtraDepth * cmIn, 2),
    truckCapacity: r(prev.truckCapacity / UNIT_FACTORS.m3PerYd3, 2),
    concreteDensity: r(prev.concreteDensity / (UNIT_FACTORS.kgPerLb / UNIT_FACTORS.m3PerFt3), 1),
    rebarSpacing: r(prev.rebarSpacing * cmIn, 1),
    rebarStockLength: r(prev.rebarStockLength * mFt, 2),
    meshSheetArea: r(prev.meshSheetArea * m2ToFt2, 2),
    chairSpacing: r(prev.chairSpacing * cmIn, 1),
    gravelDepth: r(prev.gravelDepth * cmIn, 2),
    gravelDensity: r(prev.gravelDensity / (UNIT_FACTORS.kgPerLb / UNIT_FACTORS.m3PerFt3), 1),
    insulationBoardArea: r(prev.insulationBoardArea * m2ToFt2, 2),
    formBoardLength: r(prev.formBoardLength * mFt, 2),
    stakeSpacing: r(prev.stakeSpacing * mFt, 2),
    readyMixPricePerUnit: r(prev.readyMixPricePerUnit * UNIT_FACTORS.m3PerYd3, 2),
    formsCostPerFootOrMeter: r(prev.formsCostPerFootOrMeter / mFt, 2),
    vaporCostPerSqUnit: r(prev.vaporCostPerSqUnit / m2ToFt2, 2),
    shortLoadThreshold: r(prev.shortLoadThreshold / UNIT_FACTORS.m3PerYd3, 2),
  };
}

export function calculateConcreteSlab(input: SlabScenarioInput): SlabCalculationResult {
  const isImp = input.unitSystem === "imperial";
  const toFt = (v: number) => (isImp ? v : v * UNIT_FACTORS.ftPerMeter);
  const toIn = (v: number) => (isImp ? v : v * UNIT_FACTORS.inPerCm);

  const errors: SlabValidationErrorCode[] = [];
  const qty = Math.floor(input.quantity);
  if (!Number.isFinite(qty) || qty < 1 || qty > CONCRETE_LIMITS.maxQuantity) {
    errors.push("invalidQuantity");
  }
  if (!Number.isFinite(input.wastePct) || input.wastePct < 0 || input.wastePct > CONCRETE_LIMITS.maxWastePct) {
    errors.push("invalidWaste");
  }

  const baseThickIn = toIn(input.thickness);
  if (!Number.isFinite(baseThickIn) || baseThickIn <= 0) {
    errors.push("invalidDimensions");
  }

  // Geometry normalization into sections + bounding/perimeter
  const sections: SlabSectionBreakdown[] = [];
  let singleAreaFt2 = 0;
  let singlePerimeterFt = 0;
  // For rebar grid bounding dimensions
  const sectionRectsFt: { lFt: number; wFt: number; tIn: number }[] = [];

  if (input.shape === "rectangle") {
    const lFt = toFt(input.length);
    const wFt = toFt(input.width);
    if (!Number.isFinite(lFt) || !Number.isFinite(wFt) || lFt <= 0 || wFt <= 0) {
      errors.push("invalidDimensions");
    } else {
      singleAreaFt2 = lFt * wFt;
      singlePerimeterFt = 2 * (lFt + wFt);
      sectionRectsFt.push({ lFt, wFt, tIn: baseThickIn });
      sections.push({
        id: "main",
        label: "Slab",
        areaFt2: singleAreaFt2,
        areaM2: singleAreaFt2 * UNIT_FACTORS.meterPerFt * UNIT_FACTORS.meterPerFt,
        thicknessIn: baseThickIn,
        thicknessCm: baseThickIn * UNIT_FACTORS.cmPerIn,
        volumeFt3: singleAreaFt2 * (baseThickIn / 12),
        volumeM3: singleAreaFt2 * (baseThickIn / 12) * UNIT_FACTORS.m3PerFt3,
      });
    }
  } else if (input.shape === "circle") {
    const dFt = toFt(input.diameter);
    if (!Number.isFinite(dFt) || dFt <= 0) {
      errors.push("invalidDimensions");
    } else {
      const rFt = dFt / 2;
      singleAreaFt2 = Math.PI * rFt * rFt;
      singlePerimeterFt = Math.PI * dFt;
      sectionRectsFt.push({ lFt: dFt, wFt: dFt, tIn: baseThickIn });
      sections.push({
        id: "circle",
        label: "Circle",
        areaFt2: singleAreaFt2,
        areaM2: singleAreaFt2 * UNIT_FACTORS.meterPerFt * UNIT_FACTORS.meterPerFt,
        thicknessIn: baseThickIn,
        thicknessCm: baseThickIn * UNIT_FACTORS.cmPerIn,
        volumeFt3: singleAreaFt2 * (baseThickIn / 12),
        volumeM3: singleAreaFt2 * (baseThickIn / 12) * UNIT_FACTORS.m3PerFt3,
      });
    }
  } else if (input.shape === "lShape") {
    const lA = toFt(input.lLengthA);
    const wA = toFt(input.lWidthA);
    const lB = toFt(input.lLengthB);
    const wB = toFt(input.lWidthB);
    if (![lA, wA, lB, wB].every((v) => Number.isFinite(v) && v > 0)) {
      errors.push("invalidDimensions");
    } else {
      const a1 = lA * wA;
      const a2 = lB * wB;
      singleAreaFt2 = a1 + a2;
      // Outer boundary perimeter for two adjoining non-overlapping rectangles sharing side min(wA, lB)
      singlePerimeterFt = 2 * (lA + wA + lB + wB) - 2 * Math.min(wA, wB, lA, lB);
      sectionRectsFt.push({ lFt: lA, wFt: wA, tIn: baseThickIn });
      sectionRectsFt.push({ lFt: lB, wFt: wB, tIn: baseThickIn });
      [
        { id: "legA", label: "A", l: lA, w: wA },
        { id: "legB", label: "B", l: lB, w: wB },
      ].forEach((part) => {
        const aFt2 = part.l * part.w;
        const vFt3 = aFt2 * (baseThickIn / 12);
        sections.push({
          id: part.id,
          label: part.label,
          areaFt2: aFt2,
          areaM2: aFt2 * UNIT_FACTORS.meterPerFt * UNIT_FACTORS.meterPerFt,
          thicknessIn: baseThickIn,
          thicknessCm: baseThickIn * UNIT_FACTORS.cmPerIn,
          volumeFt3: vFt3,
          volumeM3: vFt3 * UNIT_FACTORS.m3PerFt3,
        });
      });
    }
  } else {
    // Custom polygon-by-rectangles list (up to 6)
    const list = input.customSections.slice(0, CONCRETE_LIMITS.maxCustomSections);
    if (list.length === 0) {
      errors.push("invalidSection");
    }
    list.forEach((sec, idx) => {
      const lFt = toFt(sec.length);
      const wFt = toFt(sec.width);
      const tIn = sec.thicknessOverride !== null ? toIn(sec.thicknessOverride) : baseThickIn;
      if (!Number.isFinite(lFt) || !Number.isFinite(wFt) || !Number.isFinite(tIn) || lFt <= 0 || wFt <= 0 || tIn <= 0) {
        errors.push("invalidSection");
      } else {
        const aFt2 = lFt * wFt;
        const vFt3 = aFt2 * (tIn / 12);
        singleAreaFt2 += aFt2;
        singlePerimeterFt += 2 * (lFt + wFt);
        sectionRectsFt.push({ lFt, wFt, tIn });
        sections.push({
          id: sec.id || `sec-${idx + 1}`,
          label: sec.label || `S${idx + 1}`,
          areaFt2: aFt2,
          areaM2: aFt2 * UNIT_FACTORS.meterPerFt * UNIT_FACTORS.meterPerFt,
          thicknessIn: tIn,
          thicknessCm: tIn * UNIT_FACTORS.cmPerIn,
          volumeFt3: vFt3,
          volumeM3: vFt3 * UNIT_FACTORS.m3PerFt3,
        });
      }
    });
  }

  const safeQty = Math.max(1, qty || 1);
  const totalAreaFt2 = singleAreaFt2 * safeQty;
  const totalAreaM2 = totalAreaFt2 * UNIT_FACTORS.meterPerFt * UNIT_FACTORS.meterPerFt;
  const totalPerimeterFt = singlePerimeterFt * safeQty;
  const totalPerimeterM = totalPerimeterFt * UNIT_FACTORS.meterPerFt;

  const thinWarning = Number.isFinite(baseThickIn) && baseThickIn > 0 && baseThickIn < CONCRETE_LIMITS.thinWarningIn;
  const thickWarning = Number.isFinite(baseThickIn) && baseThickIn > CONCRETE_LIMITS.thickWarningIn;

  const netSlabVolFt3 = sections.reduce((acc, s) => acc + s.volumeFt3, 0) * safeQty;
  const edgeWidthFt = input.hasThickenedEdge ? Math.max(0, toIn(input.edgeWidth)) / 12 : 0;
  const edgeDepthFt = input.hasThickenedEdge ? Math.max(0, toIn(input.edgeExtraDepth)) / 12 : 0;
  const thickenedEdgeVolFt3 =
    input.hasThickenedEdge && edgeWidthFt > 0 && edgeDepthFt > 0
      ? totalPerimeterFt * edgeWidthFt * edgeDepthFt
      : 0;

  const netTotalVolFt3 = netSlabVolFt3 + thickenedEdgeVolFt3;
  const netTotalVolYd3 = netTotalVolFt3 / UNIT_FACTORS.ft3PerYd3;
  const netTotalVolM3 = netTotalVolFt3 * UNIT_FACTORS.m3PerFt3;

  const wasteFactor = 1 + Math.max(0, input.wastePct) / 100;
  const totalWithWasteFt3 = netTotalVolFt3 * wasteFactor;
  const wasteVolFt3 = totalWithWasteFt3 - netTotalVolFt3;
  const totalWithWasteYd3 = totalWithWasteFt3 / UNIT_FACTORS.ft3PerYd3;
  const totalWithWasteM3 = totalWithWasteFt3 * UNIT_FACTORS.m3PerFt3;

  const densityLbFt3 = isImp
    ? Math.max(50, input.concreteDensity || CONCRETE_ASSUMPTIONS.concreteDensityLbFt3.value)
    : Math.max(800, input.concreteDensity || 2400) * (UNIT_FACTORS.lbPerKg / UNIT_FACTORS.ft3PerM3);
  const concreteWeightLb = totalWithWasteFt3 * densityLbFt3;
  const concreteWeightKg = concreteWeightLb * UNIT_FACTORS.kgPerLb;

  const truckCapYd3 = isImp
    ? Math.max(0.5, input.truckCapacity || CONCRETE_ASSUMPTIONS.truckCapacityYd3.value)
    : Math.max(0.5, input.truckCapacity || 8) / UNIT_FACTORS.m3PerYd3;
  const truckLoads = totalWithWasteYd3 > 0 ? Math.ceil(totalWithWasteYd3 / truckCapYd3) : 0;

  const shortThreshYd3 = isImp
    ? Math.max(0, input.shortLoadThreshold)
    : Math.max(0, input.shortLoadThreshold) / UNIT_FACTORS.m3PerYd3;
  const shortLoadTriggered =
    input.materialMode === "readyMix" &&
    totalWithWasteYd3 > 0 &&
    totalWithWasteYd3 < shortThreshYd3;

  // Bagged concrete calculations
  const activeBagSpec = isImp
    ? BAG_SPECS[input.imperialBagSize]
    : BAG_SPECS[input.metricBagSize];
  const bagYieldM3 = isImp
    ? activeBagSpec.yieldM3
    : Math.max(0.001, (input.metricBagYieldLiters || activeBagSpec.yieldM3 * 1000) / 1000);
  const bagYieldFt3 = isImp
    ? activeBagSpec.yieldFt3
    : bagYieldM3 * UNIT_FACTORS.ft3PerM3;

  const bagsNeeded = bagYieldFt3 > 0 && totalWithWasteFt3 > 0 ? Math.ceil(totalWithWasteFt3 / bagYieldFt3) : 0;
  const bags40LbEq = totalWithWasteFt3 > 0 ? Math.ceil(totalWithWasteFt3 / BAG_SPECS["40lb"].yieldFt3) : 0;
  const bags60LbEq = totalWithWasteFt3 > 0 ? Math.ceil(totalWithWasteFt3 / BAG_SPECS["60lb"].yieldFt3) : 0;
  const bags80LbEq = totalWithWasteFt3 > 0 ? Math.ceil(totalWithWasteFt3 / BAG_SPECS["80lb"].yieldFt3) : 0;

  // Site-mixed ingredients
  const dryFactor = Math.max(1.0, input.dryVolumeFactor || CONCRETE_ASSUMPTIONS.dryVolumeFactor.value);
  const rC = Math.max(0.1, input.mixCementRatio || 1);
  const rS = Math.max(0, input.mixSandRatio || 2);
  const rA = Math.max(0, input.mixAggRatio || 4);
  const ratioSum = rC + rS + rA;
  const siteDryVolM3 = totalWithWasteM3 * dryFactor;
  const siteDryVolFt3 = totalWithWasteFt3 * dryFactor;
  const cementVolM3 = (rC / ratioSum) * siteDryVolM3;
  const sandVolM3 = (rS / ratioSum) * siteDryVolM3;
  const aggregateVolM3 = (rA / ratioSum) * siteDryVolM3;
  const cementWeightKg = cementVolM3 * CONCRETE_ASSUMPTIONS.cementBulkKgM3.value;
  const cementBags50kg = cementWeightKg > 0 ? Math.ceil(cementWeightKg / 50) : 0;
  const cementBags94lb = cementWeightKg > 0 ? Math.ceil((cementWeightKg * UNIT_FACTORS.lbPerKg) / 94) : 0;

  // Reinforcement
  let rebarLengthBaseFt = 0;
  let rebarLengthTotalFt = 0;
  let rebarSticks = 0;
  let rebarWeightLb = 0;
  let rebarWeightKg = 0;
  let chairCount = 0;
  let meshAreaWithLapFt2 = 0;
  let meshAreaWithLapM2 = 0;
  let meshSheets = 0;

  const lapWasteMult = 1 + Math.max(0, input.rebarLapWastePct) / 100;
  if (input.reinforcementType === "rebar" && sectionRectsFt.length > 0) {
    const spacingFt = Math.max(0.25, toIn(input.rebarSpacing) / 12);
    let singleGridFt = 0;
    sectionRectsFt.forEach((sec) => {
      // Exact documented formula: [(W / s + 1) * L + (L / s + 1) * W]
      singleGridFt += (sec.wFt / spacingFt + 1) * sec.lFt + (sec.lFt / spacingFt + 1) * sec.wFt;
    });
    if (input.rebarEdgeBars) {
      singleGridFt += singlePerimeterFt;
    }
    rebarLengthBaseFt = singleGridFt * safeQty;
    rebarLengthTotalFt = rebarLengthBaseFt * lapWasteMult;
    const stockLenFt = Math.max(1, toFt(input.rebarStockLength));
    rebarSticks = rebarLengthTotalFt > 0 ? Math.ceil(rebarLengthTotalFt / stockLenFt) : 0;

    const spec = REBAR_SPECS[input.rebarBarSize];
    rebarWeightLb = rebarLengthTotalFt * spec.lbPerFt;
    rebarWeightKg = rebarWeightLb * UNIT_FACTORS.kgPerLb;

    if (input.includeChairs) {
      const chFt = Math.max(0.5, toIn(input.chairSpacing) / 12);
      chairCount = Math.ceil(totalAreaFt2 / (chFt * chFt));
    }
  } else if (input.reinforcementType === "mesh") {
    meshAreaWithLapFt2 = totalAreaFt2 * (1 + Math.max(0, input.meshLapPct) / 100);
    meshAreaWithLapM2 = meshAreaWithLapFt2 * UNIT_FACTORS.meterPerFt * UNIT_FACTORS.meterPerFt;
    const sheetFt2 = isImp
      ? Math.max(1, input.meshSheetArea)
      : Math.max(0.1, input.meshSheetArea) * UNIT_FACTORS.ftPerMeter * UNIT_FACTORS.ftPerMeter;
    meshSheets = meshAreaWithLapFt2 > 0 ? Math.ceil(meshAreaWithLapFt2 / sheetFt2) : 0;
  }

  // Subbase gravel, vapor barrier, insulation, forms & control joints
  const gravelDepthFt = Math.max(0, toIn(input.gravelDepth)) / 12;
  const gravelNetVolFt3 = totalAreaFt2 * gravelDepthFt;
  const gravelCompactedFt3 = gravelNetVolFt3 * Math.max(1, input.gravelCompactionFactor || 1.2);
  const gravelCompactedVolYd3 = gravelCompactedFt3 / UNIT_FACTORS.ft3PerYd3;
  const gravelCompactedVolM3 = gravelCompactedFt3 * UNIT_FACTORS.m3PerFt3;
  const gravelDensLbFt3 = isImp
    ? Math.max(40, input.gravelDensity || CONCRETE_ASSUMPTIONS.gravelDensityLbFt3.value)
    : Math.max(600, input.gravelDensity || 1680) * (UNIT_FACTORS.lbPerKg / UNIT_FACTORS.ft3PerM3);
  const gravelWeightShortTons = (gravelCompactedFt3 * gravelDensLbFt3) / UNIT_FACTORS.lbPerShortTon;
  const gravelWeightMetricTonnes = (gravelCompactedFt3 * gravelDensLbFt3 * UNIT_FACTORS.kgPerLb) / 1000;

  const vaporBarrierFt2 = totalAreaFt2 * (1 + Math.max(0, input.vaporBarrierOverlapPct) / 100);
  const vaporBarrierM2 = vaporBarrierFt2 * UNIT_FACTORS.meterPerFt * UNIT_FACTORS.meterPerFt;

  const insBoardFt2 = isImp
    ? Math.max(1, input.insulationBoardArea)
    : Math.max(0.1, input.insulationBoardArea) * UNIT_FACTORS.ftPerMeter * UNIT_FACTORS.ftPerMeter;
  const insulationBoards = input.includeInsulation && totalAreaFt2 > 0 ? Math.ceil(totalAreaFt2 / insBoardFt2) : 0;

  const boardLenFt = Math.max(1, toFt(input.formBoardLength));
  const stakeSpFt = Math.max(0.5, toFt(input.stakeSpacing));
  const formBoards = totalPerimeterFt > 0 ? Math.ceil(totalPerimeterFt / boardLenFt) : 0;
  const stakesCount = totalPerimeterFt > 0 ? Math.ceil(totalPerimeterFt / stakeSpFt) + 4 : 0;

  // ACI 24x - 36x thickness control-joint rule of thumb
  const controlJointSpacingMinIn = baseThickIn * 24;
  const controlJointSpacingMaxIn = baseThickIn * 36;
  const controlJointSpacingMinMm = controlJointSpacingMinIn * 25.4;
  const controlJointSpacingMaxMm = controlJointSpacingMaxIn * 25.4;

  // Costs across methods
  const rmQty = isImp ? totalWithWasteYd3 : totalWithWasteM3;
  const readyMixMethodCost = rmQty * Math.max(0, input.readyMixPricePerUnit);
  const baggedMethodCost = bagsNeeded * Math.max(0, input.bagPrice);
  const siteMixedMethodCost =
    (isImp ? cementBags94lb : cementBags50kg) * Math.max(0, input.bagPrice) +
    (isImp ? gravelWeightShortTons : gravelWeightMetricTonnes) * Math.max(0, input.gravelPricePerTon);

  const concreteCost =
    input.materialMode === "readyMix"
      ? readyMixMethodCost
      : input.materialMode === "bagged"
        ? baggedMethodCost
        : siteMixedMethodCost;

  const reinforcementCost =
    input.reinforcementType === "rebar"
      ? rebarSticks * Math.max(0, input.rebarPricePerStick)
      : input.reinforcementType === "mesh"
        ? meshSheets * Math.max(0, input.meshPricePerSheet)
        : 0;

  const gravelCost =
    (isImp ? gravelWeightShortTons : gravelWeightMetricTonnes) * Math.max(0, input.gravelPricePerTon);

  const perimeterUnitQty = isImp ? totalPerimeterFt : totalPerimeterM;
  const areaUnitQty = isImp ? vaporBarrierFt2 : vaporBarrierM2;
  const formsVaporInsCost =
    perimeterUnitQty * Math.max(0, input.formsCostPerFootOrMeter) +
    areaUnitQty * Math.max(0, input.vaporCostPerSqUnit) +
    insulationBoards * Math.max(0, input.insulationPricePerBoard);

  const deliveryLaborCost =
    Math.max(0, input.deliveryFee) +
    (shortLoadTriggered ? Math.max(0, input.shortLoadFee) : 0) +
    Math.max(0, input.pumpOrLaborFee);

  const totalProjectCost =
    concreteCost + reinforcementCost + gravelCost + formsVaporInsCost + deliveryLaborCost;
  const hasAnyCost = totalProjectCost > 0;
  const costPerSqFt = totalAreaFt2 > 0 ? totalProjectCost / totalAreaFt2 : 0;
  const costPerSqM = totalAreaM2 > 0 ? totalProjectCost / totalAreaM2 : 0;

  // LiveLineChart sweep across thickness (3–10 in or 75–250 mm)
  const thicknessCurve: SlabThicknessPoint[] = [];
  const sweepInches = [3, 4, 5, 6, 7, 8, 9, 10];
  sweepInches.forEach((tIn) => {
    const vNetFt3 = singleAreaFt2 * (tIn / 12) * safeQty + thickenedEdgeVolFt3;
    const vWithWasteFt3 = vNetFt3 * wasteFactor;
    const vYd3 = vWithWasteFt3 / UNIT_FACTORS.ft3PerYd3;
    const vM3 = vWithWasteFt3 * UNIT_FACTORS.m3PerFt3;
    const bCount = bagYieldFt3 > 0 ? Math.ceil(vWithWasteFt3 / bagYieldFt3) : 0;
    const cMat =
      input.materialMode === "readyMix"
        ? (isImp ? vYd3 : vM3) * Math.max(0, input.readyMixPricePerUnit)
        : input.materialMode === "bagged"
          ? bCount * Math.max(0, input.bagPrice)
          : vM3 * dryFactor * (rC / ratioSum) * CONCRETE_ASSUMPTIONS.cementBulkKgM3.value / 50 * Math.max(0, input.bagPrice);
    const pointShortLoad =
      input.materialMode === "readyMix" && vYd3 > 0 && vYd3 < shortThreshYd3
        ? Math.max(0, input.shortLoadFee)
        : 0;
    const totalAtT =
      cMat +
      reinforcementCost +
      gravelCost +
      formsVaporInsCost +
      Math.max(0, input.deliveryFee) +
      Math.max(0, input.pumpOrLaborFee) +
      pointShortLoad;

    thicknessCurve.push({
      thicknessDisplay: isImp ? tIn : Math.round(tIn * 25.4),
      thicknessIn: tIn,
      volumeWithWasteYd3: vYd3,
      volumeWithWasteM3: vM3,
      bagsCount: bCount,
      totalCost: totalAtT,
    });
  });

  return {
    ok: errors.length === 0,
    errors,
    thinWarning,
    thickWarning,
    shortLoadTriggered,
    areaFt2: totalAreaFt2,
    areaM2: totalAreaM2,
    perimeterFt: totalPerimeterFt,
    perimeterM: totalPerimeterM,
    sections,
    netSlabVolFt3,
    thickenedEdgeVolFt3,
    netTotalVolFt3,
    netTotalVolYd3,
    netTotalVolM3,
    wasteVolFt3,
    totalWithWasteFt3,
    totalWithWasteYd3,
    totalWithWasteM3,
    concreteWeightLb,
    concreteWeightKg,
    concreteWeightShortTons: concreteWeightLb / UNIT_FACTORS.lbPerShortTon,
    concreteWeightMetricTonnes: concreteWeightKg / 1000,
    truckLoads,
    bagYieldFt3,
    bagYieldM3,
    bagsNeeded,
    bags40LbEq,
    bags60LbEq,
    bags80LbEq,
    siteDryVolM3,
    siteDryVolFt3,
    cementVolM3,
    cementWeightKg,
    cementBags50kg,
    cementBags94lb,
    sandVolM3,
    sandVolYd3: sandVolM3 / UNIT_FACTORS.m3PerYd3,
    aggregateVolM3,
    aggregateVolYd3: aggregateVolM3 / UNIT_FACTORS.m3PerYd3,
    rebarLengthBaseFt,
    rebarLengthTotalFt,
    rebarLengthTotalM: rebarLengthTotalFt * UNIT_FACTORS.meterPerFt,
    rebarSticks,
    rebarWeightLb,
    rebarWeightKg,
    chairCount,
    meshAreaWithLapFt2,
    meshAreaWithLapM2,
    meshSheets,
    gravelNetVolFt3,
    gravelCompactedVolYd3,
    gravelCompactedVolM3,
    gravelWeightShortTons,
    gravelWeightMetricTonnes,
    vaporBarrierFt2,
    vaporBarrierM2,
    insulationBoards,
    formBoards,
    stakesCount,
    controlJointSpacingMinIn,
    controlJointSpacingMaxIn,
    controlJointSpacingMinMm,
    controlJointSpacingMaxMm,
    hasAnyCost,
    concreteCost,
    readyMixMethodCost,
    baggedMethodCost,
    siteMixedMethodCost,
    reinforcementCost,
    gravelCost,
    formsVaporInsCost,
    deliveryLaborCost,
    totalProjectCost,
    costPerSqFt,
    costPerSqM,
    thicknessCurve,
  };
}

export function createDefaultSlabScenarioA(): SlabScenarioInput {
  return {
    unitSystem: "imperial",
    shape: "rectangle",
    quantity: 1,
    length: 20,
    width: 20,
    diameter: 14,
    lLengthA: 20,
    lWidthA: 12,
    lLengthB: 10,
    lWidthB: 12,
    customSections: [
      { id: "s1", label: "Main Pad", length: 20, width: 16, thicknessOverride: null },
      { id: "s2", label: "Apron", length: 12, width: 6, thicknessOverride: 6 },
    ],
    thickness: 4,
    hasThickenedEdge: false,
    edgeWidth: 12,
    edgeExtraDepth: 4,
    wastePct: 10,
    materialMode: "readyMix",
    imperialBagSize: "80lb",
    metricBagSize: "25kg",
    metricBagYieldLiters: 12.5,
    dryVolumeFactor: CONCRETE_ASSUMPTIONS.dryVolumeFactor.value,
    mixCementRatio: 1,
    mixSandRatio: 2,
    mixAggRatio: 4,
    truckCapacity: CONCRETE_ASSUMPTIONS.truckCapacityYd3.value,
    concreteDensity: CONCRETE_ASSUMPTIONS.concreteDensityLbFt3.value,
    reinforcementType: "rebar",
    rebarBarSize: "4",
    rebarSpacing: 18,
    rebarStockLength: 20,
    rebarEdgeBars: false,
    rebarLapWastePct: 10,
    meshSheetArea: 50,
    meshLapPct: 10,
    includeChairs: true,
    chairSpacing: 36,
    gravelDepth: 4,
    gravelCompactionFactor: CONCRETE_ASSUMPTIONS.gravelCompactionFactor.value,
    gravelDensity: CONCRETE_ASSUMPTIONS.gravelDensityLbFt3.value,
    vaporBarrierOverlapPct: 10,
    includeInsulation: false,
    insulationBoardArea: 32,
    formBoardLength: 12,
    stakeSpacing: 4,
    currency: "USD",
    readyMixPricePerUnit: CONCRETE_ASSUMPTIONS.examplePricesUsd.value.readyMixPerYd3,
    bagPrice: CONCRETE_ASSUMPTIONS.examplePricesUsd.value.bagPrice80lb,
    rebarPricePerStick: CONCRETE_ASSUMPTIONS.examplePricesUsd.value.rebarPerStick20ft,
    meshPricePerSheet: CONCRETE_ASSUMPTIONS.examplePricesUsd.value.meshPerSheet,
    gravelPricePerTon: CONCRETE_ASSUMPTIONS.examplePricesUsd.value.gravelPerTon,
    formsCostPerFootOrMeter: 2.25,
    vaporCostPerSqUnit: 0.18,
    insulationPricePerBoard: 28,
    deliveryFee: CONCRETE_ASSUMPTIONS.examplePricesUsd.value.deliveryFee,
    shortLoadFee: CONCRETE_ASSUMPTIONS.examplePricesUsd.value.shortLoadFee,
    shortLoadThreshold: CONCRETE_ASSUMPTIONS.examplePricesUsd.value.shortLoadThresholdYd3,
    pumpOrLaborFee: 0,
  };
}

export function createDefaultSlabScenarioB(): SlabScenarioInput {
  return {
    ...createDefaultSlabScenarioA(),
    thickness: 6,
    rebarSpacing: 12,
  };
}
