import {
  UNIT_CATEGORY_MAP,
  type UnitCategoryId,
  type UnitDef,
} from "@/lib/expansion/unitConverterConfig";

export interface UnitScenarioInput {
  category: UnitCategoryId;
  fromUnitId: string;
  toUnitId: string;
  rawValue: string;
  significantDigits: number;
  fullPrecision: boolean;
}

export interface ConvertedRow {
  unitId: string;
  symbol: string;
  value: number;
  exact: boolean;
  noteKey?: UnitDef["noteKey"];
}

export interface UnitConversionResult {
  isValid: boolean;
  errorCode: string | null;
  numericValue: number;
  outputValue: number;
  effectiveFactor: number | null;
  bothExact: boolean;
  allUnits: ConvertedRow[];
  curvePoints: { x: number; y: number }[];
}

const DIGIT_MAP: Record<string, string> = {
  // Arabic-Indic
  "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4",
  "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9",
  // Extended Arabic-Indic (Persian/Urdu)
  "۰": "0", "۱": "1", "۲": "2", "۳": "3", "۴": "4",
  "۵": "5", "۶": "6", "۷": "7", "۸": "8", "۹": "9",
  // Devanagari
  "०": "0", "१": "1", "२": "2", "३": "3", "४": "4",
  "५": "5", "६": "6", "७": "7", "८": "8", "९": "9",
  // Bengali
  "০": "0", "১": "1", "২": "2", "৩": "3", "৪": "4",
  "৫": "5", "৬": "6", "৭": "7", "৮": "8", "৯": "9",
  // Arabic decimal / minus
  "٫": ".", "٬": "", "−": "-", "–": "-",
};

/**
 * Normalize localized digits (Arabic-Indic, Persian, Devanagari, Bengali) and
 * comma/dot decimal separators before parsing into a finite number.
 */
export function parseLocalizedNumber(raw: string): number | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  let normalized = "";
  for (const ch of trimmed) {
    normalized += ch in DIGIT_MAP ? DIGIT_MAP[ch] : ch;
  }
  normalized = normalized.replace(/[\s\u00A0\u202F']/g, "");

  // Handle comma vs dot decimals
  const hasComma = normalized.includes(",");
  const hasDot = normalized.includes(".");
  if (hasComma && hasDot) {
    if (normalized.lastIndexOf(",") > normalized.lastIndexOf(".")) {
      // European format: 1.234,56
      normalized = normalized.replace(/\./g, "").replace(",", ".");
    } else {
      // US format: 1,234.56
      normalized = normalized.replace(/,/g, "");
    }
  } else if (hasComma && !hasDot) {
    const parts = normalized.split(",");
    if (parts.length === 2 && parts[1].length <= 6) {
      normalized = normalized.replace(",", ".");
    } else {
      normalized = normalized.replace(/,/g, "");
    }
  }

  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

export function findUnit(category: UnitCategoryId, unitId: string): UnitDef | undefined {
  return UNIT_CATEGORY_MAP[category]?.units.find((u) => u.id === unitId);
}

export function convertUnitValue(
  category: UnitCategoryId,
  fromUnitId: string,
  toUnitId: string,
  value: number
): number {
  if (!Number.isFinite(value)) return NaN;
  const from = findUnit(category, fromUnitId);
  const to = findUnit(category, toUnitId);
  if (!from || !to) return NaN;
  if (from.id === to.id) return value;

  if (from.toBase && to.fromBase) {
    const base = from.toBase(value);
    if (!Number.isFinite(base)) return NaN;
    return to.fromBase(base);
  }
  const fFrom = from.factorToBase ?? 1;
  const fTo = to.factorToBase ?? 1;
  if (fTo === 0) return NaN;
  return (value * fFrom) / fTo;
}

/**
 * Strip binary floating-point garbage (e.g. 0.30000000000000004 -> "0.3") and format
 * cleanly with Intl.NumberFormat for the active locale.
 */
export function formatCleanNumber(
  value: number,
  locale: string,
  sigDigits = 8,
  fullPrecision = false
): string {
  if (!Number.isFinite(value)) return "—";
  if (value === 0) return "0";
  const abs = Math.abs(value);

  if (fullPrecision) {
    const cleaned = Number(value.toPrecision(14));
    if (abs >= 1e14 || (abs > 0 && abs < 1e-8)) {
      return cleaned.toExponential(10).replace(/\.?0+e/, "e");
    }
    return new Intl.NumberFormat(locale, { maximumFractionDigits: 12 }).format(cleaned);
  }

  if (abs >= 1e12 || (abs > 0 && abs < 1e-6)) {
    return value.toExponential(Math.max(2, sigDigits - 2)).replace(/\.?0+e/, "e");
  }

  const sd = Math.max(2, Math.min(14, Math.round(sigDigits)));
  const cleaned = Number(value.toPrecision(sd));
  return new Intl.NumberFormat(locale, { maximumSignificantDigits: sd }).format(cleaned);
}

/**
 * Pure, unit-testable conversion engine producing primary output, all-unit breakdown,
 * exactness flag, and conversion curve points.
 */
export function calculateUnitConversion(input: UnitScenarioInput): UnitConversionResult {
  const numericValue = parseLocalizedNumber(input.rawValue);
  if (numericValue === null) {
    return {
      isValid: false,
      errorCode: "invalidNumber",
      numericValue: 0,
      outputValue: 0,
      effectiveFactor: null,
      bothExact: true,
      allUnits: [],
      curvePoints: [],
    };
  }

  if (input.category === "fuelEconomy" && numericValue <= 0 && (input.fromUnitId === "LPer100km" || input.toUnitId === "LPer100km")) {
    return {
      isValid: false,
      errorCode: "mustBePositive",
      numericValue,
      outputValue: 0,
      effectiveFactor: null,
      bothExact: true,
      allUnits: [],
      curvePoints: [],
    };
  }

  const catDef = UNIT_CATEGORY_MAP[input.category];
  const from = findUnit(input.category, input.fromUnitId);
  const to = findUnit(input.category, input.toUnitId);
  if (!catDef || !from || !to) {
    return {
      isValid: false,
      errorCode: "invalidUnit",
      numericValue,
      outputValue: 0,
      effectiveFactor: null,
      bothExact: false,
      allUnits: [],
      curvePoints: [],
    };
  }

  const outputValue = convertUnitValue(input.category, from.id, to.id, numericValue);
  if (!Number.isFinite(outputValue)) {
    return {
      isValid: false,
      errorCode: "invalidNumber",
      numericValue,
      outputValue: 0,
      effectiveFactor: null,
      bothExact: false,
      allUnits: [],
      curvePoints: [],
    };
  }

  const isLinear = !from.toBase && !to.fromBase;
  const effectiveFactor = isLinear && from.factorToBase && to.factorToBase ? from.factorToBase / to.factorToBase : null;
  const bothExact = from.exact && to.exact;

  const allUnits: ConvertedRow[] = catDef.units.map((u) => {
    const val = convertUnitValue(input.category, from.id, u.id, numericValue);
    return {
      unitId: u.id,
      symbol: u.symbol,
      value: Number.isFinite(val) ? val : 0,
      exact: from.exact && u.exact,
      noteKey: u.noteKey,
    };
  });

  // Build curve points around current input value (11 points)
  const curvePoints: { x: number; y: number }[] = [];
  const startX =
    input.category === "fuelEconomy"
      ? Math.max(1, numericValue * 0.4)
      : input.category === "temperature"
        ? numericValue - 50
        : numericValue === 0
          ? 0
          : numericValue > 0
            ? 0
            : numericValue * 2;
  const endX =
    input.category === "fuelEconomy"
      ? Math.max(5, numericValue * 2)
      : input.category === "temperature"
        ? numericValue + 50
        : numericValue === 0
          ? 100
          : numericValue > 0
            ? numericValue * 2
            : 0;

  for (let i = 0; i <= 10; i++) {
    const x = startX + ((endX - startX) / 10) * i;
    const y = convertUnitValue(input.category, from.id, to.id, x);
    if (Number.isFinite(y)) {
      curvePoints.push({ x, y });
    }
  }

  return {
    isValid: true,
    errorCode: null,
    numericValue,
    outputValue,
    effectiveFactor,
    bothExact,
    allUnits,
    curvePoints,
  };
}

/**
 * Batch-convert up to 1,000 pasted numeric rows.
 */
export function batchConvertUnits(
  category: UnitCategoryId,
  fromUnitId: string,
  toUnitId: string,
  rawText: string
): { raw: string; input: number | null; output: number | null }[] {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0)
    .slice(0, 1000);

  return lines.map((line) => {
    const parsed = parseLocalizedNumber(line);
    if (parsed === null) return { raw: line, input: null, output: null };
    const out = convertUnitValue(category, fromUnitId, toUnitId, parsed);
    return { raw: line, input: parsed, output: Number.isFinite(out) ? out : null };
  });
}

export function createDefaultUnitScenarioA(): UnitScenarioInput {
  return {
    category: "volume",
    fromUnitId: "usGal",
    toUnitId: "L",
    rawValue: "1",
    significantDigits: 8,
    fullPrecision: false,
  };
}

export function createDefaultUnitScenarioB(): UnitScenarioInput {
  return {
    ...createDefaultUnitScenarioA(),
    fromUnitId: "ukGal",
    toUnitId: "L",
  };
}
