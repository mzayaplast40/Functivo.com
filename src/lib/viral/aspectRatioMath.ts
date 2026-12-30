import { lengthToMeters, metersToLength, METERS_PER_INCH } from "./unitConstants";
import { roundDecimal } from "./percentMath";

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  if (!Number.isFinite(x) || !Number.isFinite(y)) return 1;
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x === 0 ? 1 : x;
}

export type Orientation = "landscape" | "portrait" | "square";

export interface AspectRatioInfo {
  ok: true;
  width: number;
  height: number;
  gcdValue: number;
  ratioW: number;
  ratioH: number;
  simplifiedLabel: string;
  decimalRatio: number;
  orientation: Orientation;
  megapixels: number;
  cssSnippet: string;
}

export interface AspectError {
  ok: false;
  error: "invalidDimensions";
}

export function analyzeAspectRatio(width: number, height: number): AspectRatioInfo | AspectError {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return { ok: false, error: "invalidDimensions" };
  }
  const intW = Number.isInteger(width);
  const intH = Number.isInteger(height);
  let ratioW: number;
  let ratioH: number;
  let gcdValue = 1;
  let simplifiedLabel: string;

  if (intW && intH) {
    gcdValue = gcd(width, height);
    ratioW = width / gcdValue;
    ratioH = height / gcdValue;
    simplifiedLabel = `${ratioW}:${ratioH}`;
  } else {
    const dec = width / height;
    ratioW = roundDecimal(dec, 2);
    ratioH = 1;
    simplifiedLabel = `${ratioW}:1`;
  }

  const decimalRatio = width / height;
  const orientation: Orientation =
    Math.abs(width - height) < 1e-6 ? "square" : width > height ? "landscape" : "portrait";
  const megapixels = (width * height) / 1_000_000;
  const cssSnippet = `aspect-ratio: ${ratioW} / ${ratioH};`;

  return {
    ok: true,
    width,
    height,
    gcdValue,
    ratioW,
    ratioH,
    simplifiedLabel,
    decimalRatio,
    orientation,
    megapixels,
    cssSnippet,
  };
}

export type ResizeRounding = "nearest" | "down" | "up";

export function applyRounding(value: number, mode: ResizeRounding, makeEven: boolean): number {
  let rounded: number;
  switch (mode) {
    case "down":
      rounded = Math.floor(value);
      break;
    case "up":
      rounded = Math.ceil(value);
      break;
    case "nearest":
      rounded = Math.round(value);
      break;
  }
  if (makeEven) {
    const even =
      mode === "down"
        ? Math.floor(rounded / 2) * 2
        : mode === "up"
          ? Math.ceil(rounded / 2) * 2
          : Math.round(rounded / 2) * 2;
    return Math.max(2, even);
  }
  return Math.max(1, rounded);
}

export function resizeWithLockedRatio(params: {
  srcW: number;
  srcH: number;
  targetValue: number;
  lockBy: "width" | "height";
  rounding: ResizeRounding;
  makeEven: boolean;
}): { width: number; height: number; exactWidth: number; exactHeight: number } | null {
  const { srcW, srcH, targetValue, lockBy, rounding, makeEven } = params;
  if (
    !Number.isFinite(srcW) ||
    !Number.isFinite(srcH) ||
    !Number.isFinite(targetValue) ||
    srcW <= 0 ||
    srcH <= 0 ||
    targetValue <= 0
  ) {
    return null;
  }
  const exactWidth = lockBy === "width" ? targetValue : (targetValue * srcW) / srcH;
  const exactHeight = lockBy === "height" ? targetValue : (targetValue * srcH) / srcW;
  return {
    width: applyRounding(exactWidth, rounding, makeEven),
    height: applyRounding(exactHeight, rounding, makeEven),
    exactWidth,
    exactHeight,
  };
}

export interface FitFillResult {
  containW: number;
  containH: number;
  containOffsetX: number;
  containOffsetY: number;
  barMode: "exact" | "letterbox" | "pillarbox";
  coverW: number;
  coverH: number;
  cropX: number;
  cropY: number;
  cropPct: number;
}

export function calculateFitFillCrop(
  srcW: number,
  srcH: number,
  boxW: number,
  boxH: number
): FitFillResult | null {
  if ([srcW, srcH, boxW, boxH].some((v) => !Number.isFinite(v) || v <= 0)) {
    return null;
  }
  const srcRatio = srcW / srcH;
  const boxRatio = boxW / boxH;

  let containW: number;
  let containH: number;
  let barMode: "exact" | "letterbox" | "pillarbox" = "exact";
  if (Math.abs(srcRatio - boxRatio) < 0.002) {
    containW = boxW;
    containH = boxH;
    barMode = "exact";
  } else if (srcRatio > boxRatio) {
    containW = boxW;
    containH = boxW / srcRatio;
    barMode = "letterbox";
  } else {
    containH = boxH;
    containW = boxH * srcRatio;
    barMode = "pillarbox";
  }

  let coverW: number;
  let coverH: number;
  if (srcRatio > boxRatio) {
    coverH = boxH;
    coverW = boxH * srcRatio;
  } else {
    coverW = boxW;
    coverH = boxW / srcRatio;
  }

  const coverArea = coverW * coverH;
  const boxArea = boxW * boxH;
  const cropPct = coverArea > 0 ? Math.max(0, ((coverArea - boxArea) / coverArea) * 100) : 0;

  return {
    containW,
    containH,
    containOffsetX: (boxW - containW) / 2,
    containOffsetY: (boxH - containH) / 2,
    barMode,
    coverW,
    coverH,
    cropX: Math.max(0, coverW - boxW),
    cropY: Math.max(0, coverH - boxH),
    cropPct,
  };
}

export type DensityClass = "low" | "standard" | "high" | "retina" | "ultra";

export interface ScreenPpiResult {
  diagonalPx: number;
  ppi: number;
  dotPitchMm: number;
  physicalWidthIn: number;
  physicalHeightIn: number;
  physicalWidthCm: number;
  physicalHeightCm: number;
  viewingDistanceCm: number;
  viewingDistanceIn: number;
  densityClass: DensityClass;
}

export function calculateScreenPpi(
  widthPx: number,
  heightPx: number,
  diagonalIn: number
): ScreenPpiResult | null {
  if ([widthPx, heightPx, diagonalIn].some((v) => !Number.isFinite(v) || v <= 0)) {
    return null;
  }
  const diagonalPx = Math.hypot(widthPx, heightPx);
  const ppi = diagonalPx / diagonalIn;
  const dotPitchMm = 25.4 / ppi;
  const physicalWidthIn = widthPx / ppi;
  const physicalHeightIn = heightPx / ppi;
  const physicalWidthCm = metersToLength(lengthToMeters(physicalWidthIn, "in"), "cm");
  const physicalHeightCm = metersToLength(lengthToMeters(physicalHeightIn, "in"), "cm");
  const viewingDistanceIn = 3438 / ppi;
  const viewingDistanceCm = viewingDistanceIn * (METERS_PER_INCH * 100);

  let densityClass: DensityClass;
  if (ppi < 90) densityClass = "low";
  else if (ppi < 130) densityClass = "standard";
  else if (ppi < 200) densityClass = "high";
  else if (ppi < 320) densityClass = "retina";
  else densityClass = "ultra";

  return {
    diagonalPx,
    ppi,
    dotPitchMm,
    physicalWidthIn,
    physicalHeightIn,
    physicalWidthCm,
    physicalHeightCm,
    viewingDistanceCm,
    viewingDistanceIn,
    densityClass,
  };
}

export function calculatePrintDimensionsFromPx(
  widthPx: number,
  heightPx: number,
  dpi: number
): { widthIn: number; heightIn: number; widthCm: number; heightCm: number; widthMm: number; heightMm: number } | null {
  if ([widthPx, heightPx, dpi].some((v) => !Number.isFinite(v) || v <= 0)) return null;
  const widthIn = widthPx / dpi;
  const heightIn = heightPx / dpi;
  const wM = lengthToMeters(widthIn, "in");
  const hM = lengthToMeters(heightIn, "in");
  return {
    widthIn,
    heightIn,
    widthCm: metersToLength(wM, "cm"),
    heightCm: metersToLength(hM, "cm"),
    widthMm: metersToLength(wM, "mm"),
    heightMm: metersToLength(hM, "mm"),
  };
}

export function calculateRequiredPxForPrint(
  printW: number,
  printH: number,
  unit: "in" | "cm" | "mm",
  dpi: number
): { widthPx: number; heightPx: number; megapixels: number } | null {
  if ([printW, printH, dpi].some((v) => !Number.isFinite(v) || v <= 0)) return null;
  const wIn = metersToLength(lengthToMeters(printW, unit), "in");
  const hIn = metersToLength(lengthToMeters(printH, unit), "in");
  const widthPx = Math.round(wIn * dpi);
  const heightPx = Math.round(hIn * dpi);
  return {
    widthPx,
    heightPx,
    megapixels: (widthPx * heightPx) / 1_000_000,
  };
}

export function calculateUncompressedFileSize(
  widthPx: number,
  heightPx: number,
  bytesPerPixel: number
): { bytes: number; kilobytes: number; megabytes: number; mebibytes: number } | null {
  if ([widthPx, heightPx, bytesPerPixel].some((v) => !Number.isFinite(v) || v <= 0)) return null;
  const bytes = widthPx * heightPx * bytesPerPixel;
  return {
    bytes,
    kilobytes: bytes / 1000,
    megabytes: bytes / 1_000_000,
    mebibytes: bytes / (1024 * 1024),
  };
}

export function getResponsiveExportSizes(
  widthPx: number,
  heightPx: number
): Array<{ scale: string; width: number; height: number; megapixels: number }> {
  return [1, 2, 3].map((s) => {
    const w = Math.round(widthPx * s);
    const h = Math.round(heightPx * s);
    return {
      scale: `${s}x`,
      width: w,
      height: h,
      megapixels: (w * h) / 1_000_000,
    };
  });
}
