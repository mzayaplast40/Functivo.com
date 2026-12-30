/**
 * Configurations and presets for Square Footage, Area, Paint & Tile Estimator.
 * Note: Coverage and material waste depend on surface texture, product formula, and installation skill.
 * Editable in UI; verify against manufacturer packaging.
 */

export type PaintCoveragePresetId = "smooth" | "standard" | "textured" | "primer";

export interface PaintCoveragePreset {
  id: PaintCoveragePresetId;
  sqFtPerGal: number;
  sqMPerL: number;
}

export const PAINT_COVERAGE_PRESETS: readonly PaintCoveragePreset[] = [
  { id: "smooth", sqFtPerGal: 400, sqMPerL: 9.8 },
  { id: "standard", sqFtPerGal: 350, sqMPerL: 8.6 },
  { id: "textured", sqFtPerGal: 275, sqMPerL: 6.75 },
  { id: "primer", sqFtPerGal: 300, sqMPerL: 7.4 },
];

export type TileSizePresetId =
  | "30x30cm"
  | "30x60cm"
  | "60x60cm"
  | "60x120cm"
  | "12x12in"
  | "12x24in"
  | "24x24in"
  | "3x6in"
  | "custom";

export interface TileSizePreset {
  id: TileSizePresetId;
  lengthVal: number;
  widthVal: number;
  unit: "cm" | "in";
  defaultTilesPerBox: number;
}

export const TILE_SIZE_PRESETS: readonly TileSizePreset[] = [
  { id: "30x30cm", lengthVal: 30, widthVal: 30, unit: "cm", defaultTilesPerBox: 11 },
  { id: "30x60cm", lengthVal: 30, widthVal: 60, unit: "cm", defaultTilesPerBox: 6 },
  { id: "60x60cm", lengthVal: 60, widthVal: 60, unit: "cm", defaultTilesPerBox: 4 },
  { id: "60x120cm", lengthVal: 60, widthVal: 120, unit: "cm", defaultTilesPerBox: 2 },
  { id: "12x12in", lengthVal: 12, widthVal: 12, unit: "in", defaultTilesPerBox: 10 },
  { id: "12x24in", lengthVal: 12, widthVal: 24, unit: "in", defaultTilesPerBox: 8 },
  { id: "24x24in", lengthVal: 24, widthVal: 24, unit: "in", defaultTilesPerBox: 4 },
  { id: "3x6in", lengthVal: 3, widthVal: 6, unit: "in", defaultTilesPerBox: 44 },
  { id: "custom", lengthVal: 60, widthVal: 60, unit: "cm", defaultTilesPerBox: 4 },
];

export type TilePatternId = "straight" | "diagonal" | "herringbone";

export const TILE_PATTERN_WASTE_PCT: Record<TilePatternId, number> = {
  straight: 10,
  diagonal: 15,
  herringbone: 20,
};

/** Rough default thin-set & grout constants (clearly labeled as editable estimates in UI). */
export const DEFAULT_THINSET_KG_PER_M2 = 4.5; // ~1 bag (20 kg) covers ~4.4 m²
export const DEFAULT_THINSET_BAG_KG = 20;
export const DEFAULT_GROUT_DENSITY_KG_PER_L = 1.6;
export const DEFAULT_GROUT_BAG_KG = 5;
export const DEFAULT_TILE_THICKNESS_MM = 9;

export type AreaSubPresetId =
  | "paint-calculator"
  | "tile-calculator"
  | "square-footage-calculator";

export interface AreaSubPresetMeta {
  id: AreaSubPresetId;
  defaultTab: "area" | "paint" | "tile";
}

export const INDEXABLE_AREA_PRESETS: readonly AreaSubPresetMeta[] = [
  { id: "paint-calculator", defaultTab: "paint" },
  { id: "tile-calculator", defaultTab: "tile" },
  { id: "square-footage-calculator", defaultTab: "area" },
];
