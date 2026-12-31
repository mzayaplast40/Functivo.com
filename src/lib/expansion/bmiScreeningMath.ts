import {
  BMI_THRESHOLDS,
  CM_PER_INCH,
  ftInToCm,
  kgToLb,
  lbToKg,
  round1,
  round2,
  type BmiCategoryId,
  type BmiStandardId,
  type ScreeningFlagStatus,
  type SexOption,
  type UnitSystem,
} from "@/lib/expansion/bmiScreeningConfig";

export interface BmiScreeningInput {
  unitSystem: UnitSystem;
  heightCm: number;
  heightFt: number;
  heightIn: number;
  weightKg: number;
  weightLb: number;
  age: number;
  sex: SexOption;
  standard: BmiStandardId;
  waistCm: number;
  waistIn: number;
  hipCm: number;
  hipIn: number;
  bodyFatPct: number; // 0 = not provided
}

export interface BmiCurvePoint {
  weightDisplay: number;
  weightKg: number;
  bmi: number;
}

export interface BmiScreeningResult {
  isValid: boolean;
  isMinor: boolean;
  errors: string[];
  warnings: {
    extremeHeight: boolean;
    extremeWeight: boolean;
  };
  heightCmNormalized: number;
  weightKgNormalized: number;
  bmiClassic: number;
  bmiTrefethen: number;
  trefethenDelta: number;
  category: BmiCategoryId;
  healthyMinKg: number;
  healthyMaxKg: number;
  healthyMinDisplay: number;
  healthyMaxDisplay: number;
  weightDeltaToHealthyKg: number; // >0 = lose, <0 = gain, 0 = inside range
  whtr: number | null;
  whtrElevated: boolean;
  waistElevated: boolean | null;
  whr: number | null;
  whrElevated: boolean | null;
  screeningSummary: ScreeningFlagStatus;
  flaggedCount: number;
  bodyFatProvided: boolean;
  bodyFatPct: number;
  curve: BmiCurvePoint[];
}

function classifyBmi(bmi: number, standard: BmiStandardId): BmiCategoryId {
  const t = BMI_THRESHOLDS[standard];
  if (bmi < t.underweight) return "underweight";
  if (bmi <= t.normalMax) return "normal";
  if (bmi <= t.overweightMax) return "overweight";
  if (bmi <= t.class1Max) return "obese1";
  if (bmi <= t.class2Max) return "obese2";
  return "obese3";
}

/**
 * Pure, unit-testable adult BMI & excess-adiposity screening calculation.
 * Never diagnoses clinical obesity; provides screening indicators only.
 */
export function calculateBmiScreening(input: BmiScreeningInput): BmiScreeningResult {
  const errors: string[] = [];
  const heightCm =
    input.unitSystem === "metric"
      ? Number.isFinite(input.heightCm) ? input.heightCm : 0
      : ftInToCm(input.heightFt, input.heightIn);
  const weightKg =
    input.unitSystem === "metric"
      ? Number.isFinite(input.weightKg) ? input.weightKg : 0
      : lbToKg(input.weightLb);
  const waistCm =
    input.unitSystem === "metric"
      ? Math.max(0, Number.isFinite(input.waistCm) ? input.waistCm : 0)
      : Math.max(0, (Number.isFinite(input.waistIn) ? input.waistIn : 0) * CM_PER_INCH);
  const hipCm =
    input.unitSystem === "metric"
      ? Math.max(0, Number.isFinite(input.hipCm) ? input.hipCm : 0)
      : Math.max(0, (Number.isFinite(input.hipIn) ? input.hipIn : 0) * CM_PER_INCH);

  const safeAge = Number.isFinite(input.age) ? Math.round(input.age) : 30;
  const isMinor = safeAge < 18;

  if (heightCm <= 0) errors.push("invalidHeight");
  if (weightKg <= 0) errors.push("invalidWeight");
  if (safeAge < 2 || safeAge > 120) errors.push("invalidAge");

  const warnings = {
    extremeHeight: heightCm > 0 && (heightCm < 120 || heightCm > 230),
    extremeWeight: weightKg > 0 && (weightKg < 30 || weightKg > 300),
  };

  if (errors.length > 0) {
    return {
      isValid: false,
      isMinor,
      errors,
      warnings,
      heightCmNormalized: heightCm,
      weightKgNormalized: weightKg,
      bmiClassic: 0,
      bmiTrefethen: 0,
      trefethenDelta: 0,
      category: "normal",
      healthyMinKg: 0,
      healthyMaxKg: 0,
      healthyMinDisplay: 0,
      healthyMaxDisplay: 0,
      weightDeltaToHealthyKg: 0,
      whtr: null,
      whtrElevated: false,
      waistElevated: null,
      whr: null,
      whrElevated: null,
      screeningSummary: isMinor ? "minor" : "none",
      flaggedCount: 0,
      bodyFatProvided: false,
      bodyFatPct: 0,
      curve: [],
    };
  }

  const heightM = heightCm / 100;
  const bmiClassicRaw = weightKg / (heightM * heightM);
  // Trefethen "New BMI" educational alternative: 1.3 * kg / m^2.5
  const bmiTrefethenRaw = (1.3 * weightKg) / Math.pow(heightM, 2.5);
  const bmiClassic = round1(bmiClassicRaw);
  const bmiTrefethen = round1(bmiTrefethenRaw);

  const t = BMI_THRESHOLDS[input.standard];
  const healthyMinKg = round1(t.underweight * heightM * heightM);
  const healthyMaxKg = round1(t.normalMax * heightM * heightM);
  const healthyMinDisplay = input.unitSystem === "metric" ? healthyMinKg : round1(kgToLb(healthyMinKg));
  const healthyMaxDisplay = input.unitSystem === "metric" ? healthyMaxKg : round1(kgToLb(healthyMaxKg));

  let weightDeltaToHealthyKg = 0;
  if (weightKg > healthyMaxKg) weightDeltaToHealthyKg = round1(weightKg - healthyMaxKg);
  else if (weightKg < healthyMinKg) weightDeltaToHealthyKg = round1(weightKg - healthyMinKg);

  const whtr = waistCm > 0 ? round2(waistCm / heightCm) : null;
  const whtrElevated = whtr !== null && whtr >= BMI_THRESHOLDS.whtrElevated;

  let waistElevated: boolean | null = null;
  if (waistCm > 0 && input.sex !== "unspecified") {
    const cutoff = input.sex === "male" ? BMI_THRESHOLDS.waistCm.male : BMI_THRESHOLDS.waistCm.female;
    waistElevated = waistCm >= cutoff;
  }

  const whr = waistCm > 0 && hipCm > 0 ? round2(waistCm / hipCm) : null;
  let whrElevated: boolean | null = null;
  if (whr !== null && input.sex !== "unspecified") {
    const cutoff = input.sex === "male" ? BMI_THRESHOLDS.whr.male : BMI_THRESHOLDS.whr.female;
    whrElevated = whr >= cutoff;
  }

  let flaggedCount = 0;
  if (whtrElevated) flaggedCount++;
  if (waistElevated === true) flaggedCount++;
  if (whrElevated === true) flaggedCount++;

  let screeningSummary: ScreeningFlagStatus = "none";
  if (isMinor) {
    screeningSummary = "minor";
  } else if (bmiClassic >= 30 && flaggedCount >= 1) {
    screeningSummary = "excessAdiposity";
  } else if (bmiClassic >= t.overweightMax + 0.1 || flaggedCount >= 1) {
    screeningSummary = "elevated";
  }

  const bodyFatProvided = Number.isFinite(input.bodyFatPct) && input.bodyFatPct > 0 && input.bodyFatPct <= 75;

  // Weight -> BMI curve spanning BMI ~15 to ~42 for the user's height
  const minW = Math.max(30, 15 * heightM * heightM);
  const maxW = Math.min(250, 42 * heightM * heightM);
  const steps = 16;
  const curve: BmiCurvePoint[] = Array.from({ length: steps + 1 }, (_, i) => {
    const wKg = minW + ((maxW - minW) * i) / steps;
    return {
      weightKg: round1(wKg),
      weightDisplay: input.unitSystem === "metric" ? round1(wKg) : round1(kgToLb(wKg)),
      bmi: round1(wKg / (heightM * heightM)),
    };
  });

  return {
    isValid: true,
    isMinor,
    errors,
    warnings,
    heightCmNormalized: round1(heightCm),
    weightKgNormalized: round1(weightKg),
    bmiClassic,
    bmiTrefethen,
    trefethenDelta: round1(bmiTrefethen - bmiClassic),
    category: classifyBmi(bmiClassic, input.standard),
    healthyMinKg,
    healthyMaxKg,
    healthyMinDisplay,
    healthyMaxDisplay,
    weightDeltaToHealthyKg,
    whtr,
    whtrElevated,
    waistElevated,
    whr,
    whrElevated,
    screeningSummary,
    flaggedCount,
    bodyFatProvided,
    bodyFatPct: bodyFatProvided ? round1(input.bodyFatPct) : 0,
    curve,
  };
}

export function createDefaultBmiScenarioA(): BmiScreeningInput {
  return {
    unitSystem: "metric",
    heightCm: 175,
    heightFt: 5,
    heightIn: 9,
    weightKg: 70,
    weightLb: 154,
    age: 30,
    sex: "male",
    standard: "who",
    waistCm: 84,
    waistIn: 33,
    hipCm: 96,
    hipIn: 38,
    bodyFatPct: 0,
  };
}

export function createDefaultBmiScenarioB(): BmiScreeningInput {
  return {
    ...createDefaultBmiScenarioA(),
    weightKg: 78,
    weightLb: 172,
    standard: "asian",
    waistCm: 90,
    waistIn: 35.4,
  };
}
