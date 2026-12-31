export type AngleMode = "deg" | "rad" | "grad";
export type NumberFormatMode = "standard" | "scientific" | "engineering" | "fixed";

export const MATH_LIMITS = {
  maxExprLength: 500,
  maxTokens: 350,
  maxAstDepth: 64,
  maxAstNodes: 600,
  maxEvalSteps: 5000,
  maxUserFnDepth: 16,
  maxFactorialInt: 170,
  maxGammaArg: 170,
  maxPlotSamples: 2000,
  maxHistoryEntries: 100,
  trigSnapEpsilon: 1e-12,
  highPrecisionDigits: 36,
} as const;

export interface SiConstantDef {
  id: string;
  symbol: string;
  insertToken: string;
  valueNum: number;
  valueDisplay: string;
  unit: string;
  exact2019: boolean;
}

/**
 * Exact 2019 SI-defined fundamental physical constants (+ Newtonian G marked as measured with uncertainty).
 */
export const SI_PHYSICAL_CONSTANTS: readonly SiConstantDef[] = [
  {
    id: "c",
    symbol: "c",
    insertToken: "c_si",
    valueNum: 299792458,
    valueDisplay: "299792458",
    unit: "m/s",
    exact2019: true,
  },
  {
    id: "h",
    symbol: "h",
    insertToken: "h_si",
    valueNum: 6.62607015e-34,
    valueDisplay: "6.62607015e-34",
    unit: "J·s",
    exact2019: true,
  },
  {
    id: "kB",
    symbol: "k_B",
    insertToken: "k_B",
    valueNum: 1.380649e-23,
    valueDisplay: "1.380649e-23",
    unit: "J/K",
    exact2019: true,
  },
  {
    id: "NA",
    symbol: "N_A",
    insertToken: "N_A",
    valueNum: 6.02214076e23,
    valueDisplay: "6.02214076e23",
    unit: "mol⁻¹",
    exact2019: true,
  },
  {
    id: "qe",
    symbol: "e (q_e)",
    insertToken: "q_e",
    valueNum: 1.602176634e-19,
    valueDisplay: "1.602176634e-19",
    unit: "C",
    exact2019: true,
  },
  {
    id: "G",
    symbol: "G",
    insertToken: "G_si",
    valueNum: 6.6743e-11,
    valueDisplay: "6.67430e-11 ± 0.00015e-11",
    unit: "m³·kg⁻¹·s⁻²",
    exact2019: false,
  },
] as const;

export const MATH_CONSTANTS: Record<string, { value: number; decimalStr: string }> = {
  pi: { value: Math.PI, decimalStr: "3.141592653589793238462643383279502884197" },
  "π": { value: Math.PI, decimalStr: "3.141592653589793238462643383279502884197" },
  e: { value: Math.E, decimalStr: "2.718281828459045235360287471352662497757" },
  phi: { value: (1 + Math.sqrt(5)) / 2, decimalStr: "1.618033988749894848204586834365638117720" },
  "φ": { value: (1 + Math.sqrt(5)) / 2, decimalStr: "1.618033988749894848204586834365638117720" },
  tau: { value: Math.PI * 2, decimalStr: "6.283185307179586476925286766559005768394" },
  "τ": { value: Math.PI * 2, decimalStr: "6.283185307179586476925286766559005768394" },
  c_si: { value: 299792458, decimalStr: "299792458" },
  h_si: { value: 6.62607015e-34, decimalStr: "0.000000000000000000000000000000000662607015" },
  k_b: { value: 1.380649e-23, decimalStr: "0.00000000000000000000001380649" },
  n_a: { value: 6.02214076e23, decimalStr: "602214076000000000000000" },
  q_e: { value: 1.602176634e-19, decimalStr: "0.0000000000000000001602176634" },
  g_si: { value: 6.6743e-11, decimalStr: "0.000000000066743" },
};

export interface FunctionDocDef {
  name: string;
  signature: string;
  category: "trig" | "log" | "round" | "comb" | "agg";
}

export const SUPPORTED_FUNCTIONS_META: readonly FunctionDocDef[] = [
  { name: "sin", signature: "sin(x)", category: "trig" },
  { name: "cos", signature: "cos(x)", category: "trig" },
  { name: "tan", signature: "tan(x)", category: "trig" },
  { name: "asin", signature: "asin(x)", category: "trig" },
  { name: "acos", signature: "acos(x)", category: "trig" },
  { name: "atan", signature: "atan(x)", category: "trig" },
  { name: "atan2", signature: "atan2(y, x)", category: "trig" },
  { name: "sinh", signature: "sinh(x)", category: "trig" },
  { name: "cosh", signature: "cosh(x)", category: "trig" },
  { name: "tanh", signature: "tanh(x)", category: "trig" },
  { name: "asinh", signature: "asinh(x)", category: "trig" },
  { name: "acosh", signature: "acosh(x)", category: "trig" },
  { name: "atanh", signature: "atanh(x)", category: "trig" },
  { name: "sqrt", signature: "sqrt(x)", category: "log" },
  { name: "cbrt", signature: "cbrt(x)", category: "log" },
  { name: "nthroot", signature: "nthroot(x, n)", category: "log" },
  { name: "ln", signature: "ln(x)", category: "log" },
  { name: "log", signature: "log(x)", category: "log" },
  { name: "log2", signature: "log2(x)", category: "log" },
  { name: "logb", signature: "logb(x, b)", category: "log" },
  { name: "exp", signature: "exp(x)", category: "log" },
  { name: "abs", signature: "abs(x)", category: "round" },
  { name: "floor", signature: "floor(x)", category: "round" },
  { name: "ceil", signature: "ceil(x)", category: "round" },
  { name: "round", signature: "round(x)", category: "round" },
  { name: "trunc", signature: "trunc(x)", category: "round" },
  { name: "sign", signature: "sign(x)", category: "round" },
  { name: "mod", signature: "mod(a, b)", category: "round" },
  { name: "nCr", signature: "nCr(n, r)", category: "comb" },
  { name: "nPr", signature: "nPr(n, r)", category: "comb" },
  { name: "gcd", signature: "gcd(a, b, ...)", category: "comb" },
  { name: "lcm", signature: "lcm(a, b, ...)", category: "comb" },
  { name: "factorial", signature: "factorial(n)", category: "comb" },
  { name: "min", signature: "min(a, b, ...)", category: "agg" },
  { name: "max", signature: "max(a, b, ...)", category: "agg" },
  { name: "sum", signature: "sum(a, b, ...)", category: "agg" },
  { name: "avg", signature: "avg(a, b, ...)", category: "agg" },
  { name: "random", signature: "random([min, max])", category: "agg" },
] as const;
