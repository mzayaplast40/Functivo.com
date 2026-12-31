export const UNIT_REF_META = {
  lastVerified: "2026-12",
  sourceNote: "NIST SP 811 / Handbook 133 (2026) exact SI & customary conversion factors.",
} as const;

export type UnitCategoryId =
  | "length"
  | "mass"
  | "volume"
  | "area"
  | "temperature"
  | "speed"
  | "time"
  | "pressure"
  | "energy"
  | "power"
  | "force"
  | "torque"
  | "dataStorage"
  | "dataRate"
  | "fuelEconomy"
  | "angle"
  | "frequency"
  | "cooking";

export interface UnitDef {
  id: string;
  symbol: string;
  exact: boolean;
  /** Linear factor relative to category base unit (ignored when custom toBase/fromBase provided) */
  factorToBase?: number;
  toBase?: (val: number) => number;
  fromBase?: (baseVal: number) => number;
  noteKey?: "legacySurveyFt" | "binaryPrefix" | "decimalPrefix" | "imperialGal" | "usGal" | "hpMech" | "hpMetric";
}

export interface UnitCategoryDef {
  id: UnitCategoryId;
  icon: string;
  defaultFrom: string;
  defaultTo: string;
  defaultValue: number;
  quickPairs: readonly [string, string][];
  units: readonly UnitDef[];
}

export const UNIT_CATEGORIES: readonly UnitCategoryDef[] = [
  {
    id: "length",
    icon: "📏",
    defaultFrom: "km",
    defaultTo: "mi",
    defaultValue: 10,
    quickPairs: [["km", "mi"], ["m", "ft"], ["cm", "in"], ["nmi", "km"]],
    units: [
      { id: "m", symbol: "m", factorToBase: 1, exact: true },
      { id: "km", symbol: "km", factorToBase: 1000, exact: true },
      { id: "cm", symbol: "cm", factorToBase: 0.01, exact: true },
      { id: "mm", symbol: "mm", factorToBase: 0.001, exact: true },
      { id: "um", symbol: "µm", factorToBase: 1e-6, exact: true },
      { id: "in", symbol: "in", factorToBase: 0.0254, exact: true },
      { id: "ft", symbol: "ft", factorToBase: 0.3048, exact: true },
      { id: "yd", symbol: "yd", factorToBase: 0.9144, exact: true },
      { id: "mi", symbol: "mi", factorToBase: 1609.344, exact: true },
      { id: "nmi", symbol: "nmi", factorToBase: 1852, exact: true },
      { id: "usSurveyFt", symbol: "ft (US surv)", factorToBase: 1200 / 3937, exact: true, noteKey: "legacySurveyFt" },
    ],
  },
  {
    id: "mass",
    icon: "⚖️",
    defaultFrom: "kg",
    defaultTo: "lb",
    defaultValue: 1,
    quickPairs: [["kg", "lb"], ["g", "oz"], ["t", "shortTon"], ["kg", "st"]],
    units: [
      { id: "kg", symbol: "kg", factorToBase: 1, exact: true },
      { id: "g", symbol: "g", factorToBase: 0.001, exact: true },
      { id: "mg", symbol: "mg", factorToBase: 1e-6, exact: true },
      { id: "t", symbol: "t", factorToBase: 1000, exact: true },
      { id: "lb", symbol: "lb", factorToBase: 0.45359237, exact: true },
      { id: "oz", symbol: "oz", factorToBase: 0.028349523125, exact: true },
      { id: "st", symbol: "st", factorToBase: 6.35029318, exact: true },
      { id: "shortTon", symbol: "ton (US)", factorToBase: 907.18474, exact: true },
      { id: "longTon", symbol: "ton (UK)", factorToBase: 1016.0469088, exact: true },
    ],
  },
  {
    id: "volume",
    icon: "🧪",
    defaultFrom: "usGal",
    defaultTo: "L",
    defaultValue: 1,
    quickPairs: [["usGal", "L"], ["ukGal", "L"], ["usGal", "ukGal"], ["mL", "usFlOz"]],
    units: [
      { id: "L", symbol: "L", factorToBase: 1, exact: true },
      { id: "mL", symbol: "mL", factorToBase: 0.001, exact: true },
      { id: "m3", symbol: "m³", factorToBase: 1000, exact: true },
      { id: "cm3", symbol: "cm³", factorToBase: 0.001, exact: true },
      { id: "usGal", symbol: "gal (US)", factorToBase: 3.785411784, exact: true, noteKey: "usGal" },
      { id: "usQt", symbol: "qt (US)", factorToBase: 0.946352946, exact: true },
      { id: "usPt", symbol: "pt (US)", factorToBase: 0.473176473, exact: true },
      { id: "usFlOz", symbol: "fl oz (US)", factorToBase: 0.0295735295625, exact: true },
      { id: "ukGal", symbol: "gal (UK)", factorToBase: 4.54609, exact: true, noteKey: "imperialGal" },
      { id: "ukQt", symbol: "qt (UK)", factorToBase: 1.1365225, exact: true },
      { id: "ukPt", symbol: "pt (UK)", factorToBase: 0.56826125, exact: true },
      { id: "ukFlOz", symbol: "fl oz (UK)", factorToBase: 0.0284130625, exact: true },
    ],
  },
  {
    id: "area",
    icon: "📐",
    defaultFrom: "m2",
    defaultTo: "sqFt",
    defaultValue: 100,
    quickPairs: [["m2", "sqFt"], ["ha", "ac"], ["km2", "sqMi"], ["cm2", "sqIn"]],
    units: [
      { id: "m2", symbol: "m²", factorToBase: 1, exact: true },
      { id: "km2", symbol: "km²", factorToBase: 1e6, exact: true },
      { id: "cm2", symbol: "cm²", factorToBase: 1e-4, exact: true },
      { id: "ha", symbol: "ha", factorToBase: 10000, exact: true },
      { id: "ac", symbol: "ac", factorToBase: 4046.8564224, exact: true },
      { id: "sqFt", symbol: "ft²", factorToBase: 0.09290304, exact: true },
      { id: "sqIn", symbol: "in²", factorToBase: 0.00064516, exact: true },
      { id: "sqYd", symbol: "yd²", factorToBase: 0.83612736, exact: true },
      { id: "sqMi", symbol: "mi²", factorToBase: 2589988.110336, exact: true },
    ],
  },
  {
    id: "temperature",
    icon: "🌡️",
    defaultFrom: "C",
    defaultTo: "F",
    defaultValue: 0,
    quickPairs: [["C", "F"], ["C", "K"], ["F", "K"], ["F", "R"]],
    units: [
      { id: "C", symbol: "°C", exact: true, toBase: (v) => v, fromBase: (b) => b },
      { id: "F", symbol: "°F", exact: true, toBase: (v) => ((v - 32) * 5) / 9, fromBase: (b) => (b * 9) / 5 + 32 },
      { id: "K", symbol: "K", exact: true, toBase: (v) => v - 273.15, fromBase: (b) => b + 273.15 },
      { id: "R", symbol: "°R", exact: true, toBase: (v) => ((v - 491.67) * 5) / 9, fromBase: (b) => ((b + 273.15) * 9) / 5 },
    ],
  },
  {
    id: "speed",
    icon: "🚀",
    defaultFrom: "kmh",
    defaultTo: "mph",
    defaultValue: 100,
    quickPairs: [["kmh", "mph"], ["mps", "kmh"], ["knot", "kmh"], ["mph", "mps"]],
    units: [
      { id: "mps", symbol: "m/s", factorToBase: 1, exact: true },
      { id: "kmh", symbol: "km/h", factorToBase: 1 / 3.6, exact: true },
      { id: "mph", symbol: "mph", factorToBase: 0.44704, exact: true },
      { id: "knot", symbol: "kn", factorToBase: 1852 / 3600, exact: true },
      { id: "fps", symbol: "ft/s", factorToBase: 0.3048, exact: true },
    ],
  },
  {
    id: "time",
    icon: "⏱️",
    defaultFrom: "h",
    defaultTo: "min",
    defaultValue: 1,
    quickPairs: [["h", "min"], ["day", "h"], ["week", "day"], ["s", "ms"]],
    units: [
      { id: "s", symbol: "s", factorToBase: 1, exact: true },
      { id: "ms", symbol: "ms", factorToBase: 0.001, exact: true },
      { id: "min", symbol: "min", factorToBase: 60, exact: true },
      { id: "h", symbol: "h", factorToBase: 3600, exact: true },
      { id: "day", symbol: "d", factorToBase: 86400, exact: true },
      { id: "week", symbol: "wk", factorToBase: 604800, exact: true },
    ],
  },
  {
    id: "pressure",
    icon: "🧭",
    defaultFrom: "atm",
    defaultTo: "kPa",
    defaultValue: 1,
    quickPairs: [["atm", "kPa"], ["bar", "psi"], ["psi", "kPa"], ["atm", "mmHg"]],
    units: [
      { id: "Pa", symbol: "Pa", factorToBase: 1, exact: true },
      { id: "kPa", symbol: "kPa", factorToBase: 1000, exact: true },
      { id: "bar", symbol: "bar", factorToBase: 100000, exact: true },
      { id: "atm", symbol: "atm", factorToBase: 101325, exact: true },
      { id: "psi", symbol: "psi", factorToBase: 6894.757293168361, exact: false },
      { id: "mmHg", symbol: "mmHg", factorToBase: 133.322387415, exact: true },
      { id: "torr", symbol: "Torr", factorToBase: 101325 / 760, exact: true },
    ],
  },
  {
    id: "energy",
    icon: "⚡",
    defaultFrom: "kWh",
    defaultTo: "kJ",
    defaultValue: 1,
    quickPairs: [["kWh", "kJ"], ["kcal", "kJ"], ["cal", "J"], ["BTU", "kJ"]],
    units: [
      { id: "J", symbol: "J", factorToBase: 1, exact: true },
      { id: "kJ", symbol: "kJ", factorToBase: 1000, exact: true },
      { id: "cal", symbol: "cal", factorToBase: 4.184, exact: true },
      { id: "kcal", symbol: "kcal", factorToBase: 4184, exact: true },
      { id: "Wh", symbol: "Wh", factorToBase: 3600, exact: true },
      { id: "kWh", symbol: "kWh", factorToBase: 3600000, exact: true },
      { id: "BTU", symbol: "BTU", factorToBase: 1055.05585262, exact: true },
      { id: "eV", symbol: "eV", factorToBase: 1.602176634e-19, exact: true },
    ],
  },
  {
    id: "power",
    icon: "🔋",
    defaultFrom: "kW",
    defaultTo: "hpMech",
    defaultValue: 1,
    quickPairs: [["kW", "hpMech"], ["kW", "hpMetric"], ["hpMech", "hpMetric"], ["W", "btuPerHr"]],
    units: [
      { id: "W", symbol: "W", factorToBase: 1, exact: true },
      { id: "kW", symbol: "kW", factorToBase: 1000, exact: true },
      { id: "MW", symbol: "MW", factorToBase: 1e6, exact: true },
      { id: "hpMech", symbol: "hp (mech)", factorToBase: 745.6998715822702, exact: false, noteKey: "hpMech" },
      { id: "hpMetric", symbol: "PS (metric)", factorToBase: 735.49875, exact: true, noteKey: "hpMetric" },
      { id: "btuPerHr", symbol: "BTU/h", factorToBase: 1055.05585262 / 3600, exact: true },
    ],
  },
  {
    id: "force",
    icon: "🏋️",
    defaultFrom: "N",
    defaultTo: "lbf",
    defaultValue: 10,
    quickPairs: [["N", "lbf"], ["kN", "lbf"], ["kgf", "N"], ["N", "dyn"]],
    units: [
      { id: "N", symbol: "N", factorToBase: 1, exact: true },
      { id: "kN", symbol: "kN", factorToBase: 1000, exact: true },
      { id: "lbf", symbol: "lbf", factorToBase: 4.4482216152605, exact: true },
      { id: "kgf", symbol: "kgf", factorToBase: 9.80665, exact: true },
      { id: "dyn", symbol: "dyn", factorToBase: 1e-5, exact: true },
    ],
  },
  {
    id: "torque",
    icon: "🔧",
    defaultFrom: "Nm",
    defaultTo: "lbFt",
    defaultValue: 100,
    quickPairs: [["Nm", "lbFt"], ["Nm", "lbIn"], ["kgfm", "Nm"], ["lbFt", "lbIn"]],
    units: [
      { id: "Nm", symbol: "N·m", factorToBase: 1, exact: true },
      { id: "lbFt", symbol: "lb·ft", factorToBase: 1.3558179483314004, exact: false },
      { id: "lbIn", symbol: "lb·in", factorToBase: 0.1129848290276167, exact: false },
      { id: "kgfm", symbol: "kgf·m", factorToBase: 9.80665, exact: true },
    ],
  },
  {
    id: "dataStorage",
    icon: "💾",
    defaultFrom: "GB",
    defaultTo: "GiB",
    defaultValue: 1,
    quickPairs: [["GB", "GiB"], ["MB", "MiB"], ["TB", "TiB"], ["GB", "B"]],
    units: [
      { id: "bit", symbol: "bit", factorToBase: 0.125, exact: true },
      { id: "B", symbol: "B", factorToBase: 1, exact: true },
      { id: "KB", symbol: "KB", factorToBase: 1e3, exact: true, noteKey: "decimalPrefix" },
      { id: "MB", symbol: "MB", factorToBase: 1e6, exact: true, noteKey: "decimalPrefix" },
      { id: "GB", symbol: "GB", factorToBase: 1e9, exact: true, noteKey: "decimalPrefix" },
      { id: "TB", symbol: "TB", factorToBase: 1e12, exact: true, noteKey: "decimalPrefix" },
      { id: "KiB", symbol: "KiB", factorToBase: 1024, exact: true, noteKey: "binaryPrefix" },
      { id: "MiB", symbol: "MiB", factorToBase: 1048576, exact: true, noteKey: "binaryPrefix" },
      { id: "GiB", symbol: "GiB", factorToBase: 1073741824, exact: true, noteKey: "binaryPrefix" },
      { id: "TiB", symbol: "TiB", factorToBase: 1099511627776, exact: true, noteKey: "binaryPrefix" },
    ],
  },
  {
    id: "dataRate",
    icon: "📶",
    defaultFrom: "Mbps",
    defaultTo: "MBps",
    defaultValue: 100,
    quickPairs: [["Mbps", "MBps"], ["Gbps", "Mbps"], ["MBps", "MiBps"], ["kbps", "KBps"]],
    units: [
      { id: "bps", symbol: "bit/s", factorToBase: 1, exact: true },
      { id: "kbps", symbol: "kbit/s", factorToBase: 1e3, exact: true },
      { id: "Mbps", symbol: "Mbit/s", factorToBase: 1e6, exact: true },
      { id: "Gbps", symbol: "Gbit/s", factorToBase: 1e9, exact: true },
      { id: "Bps", symbol: "B/s", factorToBase: 8, exact: true },
      { id: "KBps", symbol: "KB/s", factorToBase: 8e3, exact: true },
      { id: "MBps", symbol: "MB/s", factorToBase: 8e6, exact: true },
      { id: "MiBps", symbol: "MiB/s", factorToBase: 8 * 1048576, exact: true },
    ],
  },
  {
    id: "fuelEconomy",
    icon: "⛽",
    defaultFrom: "mpgUS",
    defaultTo: "LPer100km",
    defaultValue: 30,
    quickPairs: [["mpgUS", "LPer100km"], ["mpgUK", "LPer100km"], ["mpgUS", "kmPerL"], ["mpgUS", "mpgUK"]],
    units: [
      { id: "kmPerL", symbol: "km/L", exact: true, toBase: (v) => v, fromBase: (b) => b },
      {
        id: "mpgUS",
        symbol: "mpg (US)",
        exact: true,
        toBase: (v) => v * (1.609344 / 3.785411784),
        fromBase: (b) => b * (3.785411784 / 1.609344),
      },
      {
        id: "mpgUK",
        symbol: "mpg (UK)",
        exact: true,
        toBase: (v) => v * (1.609344 / 4.54609),
        fromBase: (b) => b * (4.54609 / 1.609344),
      },
      {
        id: "LPer100km",
        symbol: "L/100km",
        exact: true,
        toBase: (v) => (v > 0 ? 100 / v : NaN),
        fromBase: (b) => (b > 0 ? 100 / b : NaN),
      },
    ],
  },
  {
    id: "angle",
    icon: "∠",
    defaultFrom: "deg",
    defaultTo: "rad",
    defaultValue: 180,
    quickPairs: [["deg", "rad"], ["deg", "grad"], ["turn", "deg"], ["rad", "turn"]],
    units: [
      { id: "deg", symbol: "°", factorToBase: 1, exact: true },
      { id: "rad", symbol: "rad", factorToBase: 180 / Math.PI, exact: false },
      { id: "grad", symbol: "gon", factorToBase: 0.9, exact: true },
      { id: "turn", symbol: "turn", factorToBase: 360, exact: true },
    ],
  },
  {
    id: "frequency",
    icon: "〰️",
    defaultFrom: "MHz",
    defaultTo: "kHz",
    defaultValue: 1,
    quickPairs: [["GHz", "MHz"], ["MHz", "kHz"], ["rpm", "Hz"], ["kHz", "Hz"]],
    units: [
      { id: "Hz", symbol: "Hz", factorToBase: 1, exact: true },
      { id: "kHz", symbol: "kHz", factorToBase: 1e3, exact: true },
      { id: "MHz", symbol: "MHz", factorToBase: 1e6, exact: true },
      { id: "GHz", symbol: "GHz", factorToBase: 1e9, exact: true },
      { id: "rpm", symbol: "RPM", factorToBase: 1 / 60, exact: true },
    ],
  },
  {
    id: "cooking",
    icon: "🥣",
    defaultFrom: "usCup",
    defaultTo: "mL",
    defaultValue: 1,
    quickPairs: [["usCup", "mL"], ["usCup", "metricCup"], ["usTbsp", "mL"], ["usTsp", "mL"]],
    units: [
      { id: "mL", symbol: "mL", factorToBase: 1, exact: true },
      { id: "usTsp", symbol: "tsp (US)", factorToBase: 4.92892159375, exact: true },
      { id: "usTbsp", symbol: "tbsp (US)", factorToBase: 14.78676478125, exact: true },
      { id: "usCup", symbol: "cup (US)", factorToBase: 236.5882365, exact: true },
      { id: "metricCup", symbol: "cup (metric)", factorToBase: 250, exact: true },
      { id: "ukCup", symbol: "cup (UK)", factorToBase: 284.130625, exact: true },
      { id: "ukTbsp", symbol: "tbsp (UK)", factorToBase: 17.7581640625, exact: true },
      { id: "ukTsp", symbol: "tsp (UK)", factorToBase: 5.919388020833333, exact: true },
    ],
  },
];

export const UNIT_CATEGORY_MAP: Record<UnitCategoryId, UnitCategoryDef> = UNIT_CATEGORIES.reduce(
  (acc, c) => {
    acc[c.id] = c;
    return acc;
  },
  {} as Record<UnitCategoryId, UnitCategoryDef>
);
