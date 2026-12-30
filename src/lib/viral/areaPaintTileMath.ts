/**
 * Pure TypeScript engine for Area/Square Footage, Paint Estimator, and Tile & Flooring Estimator.
 * Reuses exact SI/Imperial unit constants (unitConstants.ts) and decimal rounding (percentMath.ts).
 */

import { roundDecimal } from "./percentMath";
import {
  areaToSqMeters,
  lengthToMeters,
  LITERS_PER_US_GAL,
  METERS_PER_FOOT,
  SQFT_PER_SQM,
  sqMetersToAllAreaUnits,
  SQM_PER_SQFT,
  type AreaUnit,
  type LengthUnit,
} from "./unitConstants";
import {
  DEFAULT_GROUT_BAG_KG,
  DEFAULT_GROUT_DENSITY_KG_PER_L,
  DEFAULT_THINSET_BAG_KG,
  DEFAULT_THINSET_KG_PER_M2,
  DEFAULT_TILE_THICKNESS_MM,
} from "./areaPaintTileConfig";

export type ShapeKind =
  | "rectangle"
  | "square"
  | "triangle"
  | "circle"
  | "semicircle"
  | "trapezoid"
  | "lShape"
  | "custom";

export interface AreaShapePartInput {
  id: string;
  label: string;
  shape: ShapeKind;
  unit: LengthUnit;
  dimA: number; // length / side / base / radius / topA / mainWidth
  dimB: number; // width / height / bottomB / mainLength
  dimC: number; // trapezoid height OR L-shape leg2 width
  dimD: number; // L-shape leg2 length
  customAreaSqM: number; // used when shape === "custom"
}

export interface ComputedShapePart {
  id: string;
  label: string;
  shape: ShapeKind;
  areaSqM: number;
  areaSqFt: number;
}

export interface AreaCalculationResult {
  valid: boolean;
  error?: "invalidDimensions";
  parts: ComputedShapePart[];
  netAreaSqM: number;
  withWasteSqM: number;
  wastePct: number;
  conversions: {
    ft2: number;
    m2: number;
    yd2: number;
    acre: number;
    hectare: number;
  };
  withWasteConversions: {
    ft2: number;
    m2: number;
    yd2: number;
    acre: number;
    hectare: number;
  };
  estimatedCost: number;
}

export function computeSingleShapeSqMeters(part: AreaShapePartInput): number {
  const a = lengthToMeters(Math.max(0, part.dimA), part.unit);
  const b = lengthToMeters(Math.max(0, part.dimB), part.unit);
  const c = lengthToMeters(Math.max(0, part.dimC), part.unit);
  const d = lengthToMeters(Math.max(0, part.dimD), part.unit);

  switch (part.shape) {
    case "rectangle":
      return a * b;
    case "square":
      return a * a;
    case "triangle":
      return 0.5 * a * b;
    case "circle":
      return Math.PI * a * a;
    case "semicircle":
      return 0.5 * Math.PI * a * a;
    case "trapezoid":
      return 0.5 * (a + b) * c;
    case "lShape":
      // Two adjoining wings: (A × B) + (C × D)
      return a * b + c * d;
    case "custom":
      return Math.max(0, Number.isFinite(part.customAreaSqM) ? part.customAreaSqM : 0);
  }
}

export function calculateAreaParts(params: {
  parts: readonly AreaShapePartInput[];
  wastePct: number;
  costPerUnitArea: number;
  costAreaUnit: AreaUnit;
}): AreaCalculationResult {
  const wastePct = Math.max(0, Math.min(100, Number.isFinite(params.wastePct) ? params.wastePct : 0));
  const computedParts: ComputedShapePart[] = [];
  let netSqM = 0;

  for (const p of params.parts) {
    const areaSqM = computeSingleShapeSqMeters(p);
    netSqM += areaSqM;
    computedParts.push({
      id: p.id,
      label: p.label,
      shape: p.shape,
      areaSqM: roundDecimal(areaSqM, 4),
      areaSqFt: roundDecimal(areaSqM * SQFT_PER_SQM, 4),
    });
  }

  if (netSqM <= 0) {
    const zero = sqMetersToAllAreaUnits(0);
    return {
      valid: false,
      error: "invalidDimensions",
      parts: computedParts,
      netAreaSqM: 0,
      withWasteSqM: 0,
      wastePct,
      conversions: zero,
      withWasteConversions: zero,
      estimatedCost: 0,
    };
  }

  const withWasteSqM = netSqM * (1 + wastePct / 100);
  const price = Math.max(0, Number.isFinite(params.costPerUnitArea) ? params.costPerUnitArea : 0);
  const costBasisSqUnits =
    params.costAreaUnit === "m2"
      ? withWasteSqM
      : withWasteSqM / areaToSqMeters(1, params.costAreaUnit);

  return {
    valid: true,
    parts: computedParts,
    netAreaSqM: roundDecimal(netSqM, 4),
    withWasteSqM: roundDecimal(withWasteSqM, 4),
    wastePct,
    conversions: sqMetersToAllAreaUnits(netSqM),
    withWasteConversions: sqMetersToAllAreaUnits(withWasteSqM),
    estimatedCost: roundDecimal(costBasisSqUnits * price, 2),
  };
}

// ─── Paint Estimator ────────────────────────────────────────────────────────
export interface PaintRoomInput {
  id: string;
  name: string;
  length: number;
  width: number;
  height: number;
  doorsCount: number;
  doorAreaPerUnit: number;
  windowsCount: number;
  windowAreaPerUnit: number;
  includeCeiling: boolean;
  includeTrim: boolean;
  trimWidthInAreaUnits: number; // baseboard/trim strip height in same lengthUnit
}

export interface PaintEstimateInput {
  rooms: readonly PaintRoomInput[];
  lengthUnit: "ft" | "m";
  coats: number;
  /** In ft2/US gal when lengthUnit === "ft", or m2/L when lengthUnit === "m". */
  coveragePerVolumeUnit: number;
  wastePct: number;
  pricePerLargeCan: number; // price per 1 gal can (imperial) or 5 L can (metric)
}

export interface ContainerRecommendation {
  primaryCanLabel: "1gal" | "5gal" | "quart" | "1L" | "2.5L" | "5L" | "10L";
  totalContainersLabel: string;
  counts: { size: number; count: number; unit: "gal" | "L" }[];
  purchasedVolume: number;
  neededVolume: number;
  leftoverVolume: number;
}

export interface PaintEstimateResult {
  valid: boolean;
  error?: "invalidHeight" | "openingsExceedWalls" | "invalidInputs";
  grossWallSqM: number;
  grossWallSqFt: number;
  openingsSqM: number;
  openingsSqFt: number;
  netWallSqM: number;
  netWallSqFt: number;
  ceilingSqM: number;
  ceilingSqFt: number;
  trimSqM: number;
  trimSqFt: number;
  totalPaintableSqM: number;
  totalPaintableSqFt: number;
  exactGallons: number;
  exactLiters: number;
  /** Whole standard containers (1 gal cans or 1L/2.5L/5L/10L mix) to purchase. */
  standardGallonCans: number;
  standardLeftoverGallons: number;
  metricPack: ContainerRecommendation;
  imperialPack: ContainerRecommendation;
  estimatedCost: number;
}

function packMetricLiters(liters: number): ContainerRecommendation {
  const needed = Math.max(0, liters);
  if (needed <= 0) {
    return {
      primaryCanLabel: "1L",
      totalContainersLabel: "0 × 1 L",
      counts: [],
      purchasedVolume: 0,
      neededVolume: 0,
      leftoverVolume: 0,
    };
  }
  const cans10 = Math.floor(needed / 10);
  let rem = needed - cans10 * 10;
  const counts: { size: number; count: number; unit: "gal" | "L" }[] = [];
  if (cans10 > 0) counts.push({ size: 10, count: cans10, unit: "L" });

  // Evaluate small remainder options (>= rem) with minimum leftover
  if (rem > 0.001) {
    if (rem <= 1) counts.push({ size: 1, count: 1, unit: "L" });
    else if (rem <= 2.5) counts.push({ size: 2.5, count: 1, unit: "L" });
    else if (rem <= 5) counts.push({ size: 5, count: 1, unit: "L" });
    else if (rem <= 6) {
      counts.push({ size: 5, count: 1, unit: "L" });
      counts.push({ size: 1, count: 1, unit: "L" });
    } else if (rem <= 7.5) {
      counts.push({ size: 5, count: 1, unit: "L" });
      counts.push({ size: 2.5, count: 1, unit: "L" });
    } else {
      // Merge into 10L
      const existing10 = counts.find((c) => c.size === 10);
      if (existing10) existing10.count += 1;
      else counts.unshift({ size: 10, count: 1, unit: "L" });
    }
  }

  const purchased = counts.reduce((acc, c) => acc + c.size * c.count, 0);
  return {
    primaryCanLabel: "5L",
    totalContainersLabel: counts.map((c) => `${c.count} × ${c.size} L`).join(" + "),
    counts,
    purchasedVolume: roundDecimal(purchased, 2),
    neededVolume: roundDecimal(needed, 2),
    leftoverVolume: roundDecimal(Math.max(0, purchased - needed), 2),
  };
}

function packImperialGallons(gallons: number): ContainerRecommendation {
  const needed = Math.max(0, gallons);
  if (needed <= 0) {
    return {
      primaryCanLabel: "1gal",
      totalContainersLabel: "0 × 1 gal",
      counts: [],
      purchasedVolume: 0,
      neededVolume: 0,
      leftoverVolume: 0,
    };
  }
  const counts: { size: number; count: number; unit: "gal" | "L" }[] = [];
  if (needed >= 4.2) {
    const pails = Math.floor(needed / 5);
    const rem = needed - pails * 5;
    if (pails > 0) counts.push({ size: 5, count: pails, unit: "gal" });
    if (rem > 4) {
      const existing = counts.find((c) => c.size === 5);
      if (existing) existing.count += 1;
      else counts.push({ size: 5, count: 1, unit: "gal" });
    } else if (rem > 0.001) {
      counts.push({ size: 1, count: Math.ceil(rem), unit: "gal" });
    }
  } else {
    counts.push({ size: 1, count: Math.ceil(needed), unit: "gal" });
  }
  const purchased = counts.reduce((acc, c) => acc + c.size * c.count, 0);
  return {
    primaryCanLabel: "1gal",
    totalContainersLabel: counts.map((c) => `${c.count} × ${c.size} gal`).join(" + "),
    counts,
    purchasedVolume: roundDecimal(purchased, 2),
    neededVolume: roundDecimal(needed, 2),
    leftoverVolume: roundDecimal(Math.max(0, purchased - needed), 2),
  };
}

export function calculatePaintEstimate(input: PaintEstimateInput): PaintEstimateResult {
  const emptyRes = (error: PaintEstimateResult["error"]): PaintEstimateResult => ({
    valid: false,
    error,
    grossWallSqM: 0,
    grossWallSqFt: 0,
    openingsSqM: 0,
    openingsSqFt: 0,
    netWallSqM: 0,
    netWallSqFt: 0,
    ceilingSqM: 0,
    ceilingSqFt: 0,
    trimSqM: 0,
    trimSqFt: 0,
    totalPaintableSqM: 0,
    totalPaintableSqFt: 0,
    exactGallons: 0,
    exactLiters: 0,
    standardGallonCans: 0,
    standardLeftoverGallons: 0,
    metricPack: packMetricLiters(0),
    imperialPack: packImperialGallons(0),
    estimatedCost: 0,
  });

  if (!input.rooms || input.rooms.length === 0) return emptyRes("invalidInputs");
  const coats = Math.max(1, Math.min(4, Math.floor(input.coats || 1)));
  const cov = Number.isFinite(input.coveragePerVolumeUnit) ? input.coveragePerVolumeUnit : 0;
  if (cov <= 0) return emptyRes("invalidInputs");
  const wastePct = Math.max(0, Math.min(100, Number.isFinite(input.wastePct) ? input.wastePct : 0));

  let grossWallSqM = 0;
  let openingsSqM = 0;
  let ceilingSqM = 0;
  let trimSqM = 0;

  for (const room of input.rooms) {
    if (
      !Number.isFinite(room.length) ||
      !Number.isFinite(room.width) ||
      !Number.isFinite(room.height) ||
      room.length <= 0 ||
      room.width <= 0
    ) {
      return emptyRes("invalidInputs");
    }
    const lenM = input.lengthUnit === "ft" ? room.length * METERS_PER_FOOT : room.length;
    const widM = input.lengthUnit === "ft" ? room.width * METERS_PER_FOOT : room.width;
    const hM = input.lengthUnit === "ft" ? room.height * METERS_PER_FOOT : room.height;

    if (hM < 1 || hM > 10) {
      return emptyRes("invalidHeight");
    }

    const rGross = 2 * (lenM + widM) * hM;
    const areaFactor = input.lengthUnit === "ft" ? SQM_PER_SQFT : 1;
    const rDoors =
      Math.max(0, room.doorsCount) * Math.max(0, room.doorAreaPerUnit) * areaFactor;
    const rWindows =
      Math.max(0, room.windowsCount) * Math.max(0, room.windowAreaPerUnit) * areaFactor;
    const rOpenings = rDoors + rWindows;

    if (rOpenings >= rGross) {
      return emptyRes("openingsExceedWalls");
    }

    grossWallSqM += rGross;
    openingsSqM += rOpenings;
    if (room.includeCeiling) ceilingSqM += lenM * widM;
    if (room.includeTrim) {
      const trimW =
        input.lengthUnit === "ft"
          ? Math.max(0, room.trimWidthInAreaUnits) * METERS_PER_FOOT
          : Math.max(0, room.trimWidthInAreaUnits);
      trimSqM += 2 * (lenM + widM) * trimW;
    }
  }

  const netWallSqM = grossWallSqM - openingsSqM;
  const totalPaintableSqM = netWallSqM + ceilingSqM + trimSqM;
  const totalPaintableSqFt = totalPaintableSqM * SQFT_PER_SQM;

  let exactGallons = 0;
  let exactLiters = 0;
  if (input.lengthUnit === "ft") {
    exactGallons = ((totalPaintableSqFt * coats) * (1 + wastePct / 100)) / cov;
    exactLiters = exactGallons * LITERS_PER_US_GAL;
  } else {
    exactLiters = ((totalPaintableSqM * coats) * (1 + wastePct / 100)) / cov;
    exactGallons = exactLiters / LITERS_PER_US_GAL;
  }

  const standardGallonCans = Math.ceil(exactGallons);
  const standardLeftoverGallons = Math.max(0, standardGallonCans - exactGallons);
  const imperialPack = packImperialGallons(exactGallons);
  const metricPack = packMetricLiters(exactLiters);

  const unitPrice = Math.max(0, Number.isFinite(input.pricePerLargeCan) ? input.pricePerLargeCan : 0);
  const estimatedCost =
    input.lengthUnit === "ft"
      ? standardGallonCans * unitPrice
      : Math.ceil(exactLiters / 5) * unitPrice;

  return {
    valid: true,
    grossWallSqM: roundDecimal(grossWallSqM, 2),
    grossWallSqFt: roundDecimal(grossWallSqM * SQFT_PER_SQM, 2),
    openingsSqM: roundDecimal(openingsSqM, 2),
    openingsSqFt: roundDecimal(openingsSqM * SQFT_PER_SQM, 2),
    netWallSqM: roundDecimal(netWallSqM, 2),
    netWallSqFt: roundDecimal(netWallSqM * SQFT_PER_SQM, 2),
    ceilingSqM: roundDecimal(ceilingSqM, 2),
    ceilingSqFt: roundDecimal(ceilingSqM * SQFT_PER_SQM, 2),
    trimSqM: roundDecimal(trimSqM, 2),
    trimSqFt: roundDecimal(trimSqM * SQFT_PER_SQM, 2),
    totalPaintableSqM: roundDecimal(totalPaintableSqM, 2),
    totalPaintableSqFt: roundDecimal(totalPaintableSqFt, 2),
    exactGallons: roundDecimal(exactGallons, 2),
    exactLiters: roundDecimal(exactLiters, 2),
    standardGallonCans,
    standardLeftoverGallons: roundDecimal(standardLeftoverGallons, 2),
    metricPack,
    imperialPack,
    estimatedCost: roundDecimal(estimatedCost, 2),
  };
}

// ─── Tile Estimator ─────────────────────────────────────────────────────────
export interface TileEstimateInput {
  areaValue: number;
  areaUnit: "ft2" | "m2";
  tileLength: number;
  tileWidth: number;
  tileDimUnit: "cm" | "in";
  groutJointMm: number;
  wastePct: number;
  tilesPerBox: number;
  priceMode: "perBox" | "perArea";
  priceValue: number;
  thinsetKgPerM2?: number;
  tileThicknessMm?: number;
  groutDensityKgPerL?: number;
}

export interface TileEstimateResult {
  valid: boolean;
  error?: "invalidTileInput";
  netAreaSqM: number;
  netAreaSqFt: number;
  areaWithWasteSqM: number;
  areaWithWasteSqFt: number;
  effectiveTileSqM: number;
  effectiveTileSqFt: number;
  tilesNeeded: number;
  boxesNeeded: number;
  totalTilesPurchased: number;
  spareTiles: number;
  totalMaterialCost: number;
  roughGroutKg: number;
  roughGroutBags: number;
  roughThinsetKg: number;
  roughThinsetBags: number;
}

export function calculateTileEstimate(input: TileEstimateInput): TileEstimateResult {
  if (
    !Number.isFinite(input.areaValue) ||
    input.areaValue <= 0 ||
    !Number.isFinite(input.tileLength) ||
    input.tileLength <= 0 ||
    !Number.isFinite(input.tileWidth) ||
    input.tileWidth <= 0
  ) {
    return {
      valid: false,
      error: "invalidTileInput",
      netAreaSqM: 0,
      netAreaSqFt: 0,
      areaWithWasteSqM: 0,
      areaWithWasteSqFt: 0,
      effectiveTileSqM: 0,
      effectiveTileSqFt: 0,
      tilesNeeded: 0,
      boxesNeeded: 0,
      totalTilesPurchased: 0,
      spareTiles: 0,
      totalMaterialCost: 0,
      roughGroutKg: 0,
      roughGroutBags: 0,
      roughThinsetKg: 0,
      roughThinsetBags: 0,
    };
  }

  const netAreaSqM = areaToSqMeters(input.areaValue, input.areaUnit);
  const netAreaSqFt = netAreaSqM * SQFT_PER_SQM;
  const wastePct = Math.max(0, Math.min(100, Number.isFinite(input.wastePct) ? input.wastePct : 0));
  const areaWithWasteSqM = netAreaSqM * (1 + wastePct / 100);
  const areaWithWasteSqFt = areaWithWasteSqM * SQFT_PER_SQM;

  const tileLM = lengthToMeters(input.tileLength, input.tileDimUnit);
  const tileWM = lengthToMeters(input.tileWidth, input.tileDimUnit);
  const jointM = Math.max(0, Number.isFinite(input.groutJointMm) ? input.groutJointMm : 0) / 1000;

  const effL = tileLM + jointM;
  const effW = tileWM + jointM;
  const effectiveTileSqM = effL * effW;
  const effectiveTileSqFt = effectiveTileSqM * SQFT_PER_SQM;

  const tilesNeeded = Math.ceil(areaWithWasteSqM / effectiveTileSqM);
  const tilesPerBox = Math.max(1, Math.floor(Number.isFinite(input.tilesPerBox) ? input.tilesPerBox : 1));
  const boxesNeeded = Math.ceil(tilesNeeded / tilesPerBox);
  const totalTilesPurchased = boxesNeeded * tilesPerBox;
  const spareTiles = totalTilesPurchased - tilesNeeded;

  const priceVal = Math.max(0, Number.isFinite(input.priceValue) ? input.priceValue : 0);
  const totalMaterialCost =
    input.priceMode === "perBox"
      ? boxesNeeded * priceVal
      : (input.areaUnit === "ft2" ? areaWithWasteSqFt : areaWithWasteSqM) * priceVal;

  // Rough grout consumption (editable constants):
  // Volume/m² ~ ((L + W) / (L * W)) * jointWidth * tileThickness * density
  const thicknessM =
    Math.max(3, input.tileThicknessMm ?? DEFAULT_TILE_THICKNESS_MM) / 1000;
  const groutDens = Math.max(0.5, input.groutDensityKgPerL ?? DEFAULT_GROUT_DENSITY_KG_PER_L);
  const groutKgPerM2 =
    jointM > 0 ? ((tileLM + tileWM) / (tileLM * tileWM)) * jointM * thicknessM * groutDens * 1000 : 0;
  const roughGroutKg = netAreaSqM * groutKgPerM2 * 1.1; // +10% grout tool waste
  const roughGroutBags = roughGroutKg > 0 ? Math.ceil(roughGroutKg / DEFAULT_GROUT_BAG_KG) : 0;

  const thinsetRate = Math.max(1, input.thinsetKgPerM2 ?? DEFAULT_THINSET_KG_PER_M2);
  const roughThinsetKg = netAreaSqM * thinsetRate;
  const roughThinsetBags = Math.ceil(roughThinsetKg / DEFAULT_THINSET_BAG_KG);

  return {
    valid: true,
    netAreaSqM: roundDecimal(netAreaSqM, 2),
    netAreaSqFt: roundDecimal(netAreaSqFt, 2),
    areaWithWasteSqM: roundDecimal(areaWithWasteSqM, 2),
    areaWithWasteSqFt: roundDecimal(areaWithWasteSqFt, 2),
    effectiveTileSqM: roundDecimal(effectiveTileSqM, 5),
    effectiveTileSqFt: roundDecimal(effectiveTileSqFt, 4),
    tilesNeeded,
    boxesNeeded,
    totalTilesPurchased,
    spareTiles,
    totalMaterialCost: roundDecimal(totalMaterialCost, 2),
    roughGroutKg: roundDecimal(roughGroutKg, 1),
    roughGroutBags,
    roughThinsetKg: roundDecimal(roughThinsetKg, 1),
    roughThinsetBags,
  };
}
