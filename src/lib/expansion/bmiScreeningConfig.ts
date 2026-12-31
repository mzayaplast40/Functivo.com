/**
 * Editable clinical/screening reference thresholds with source citations.
 * BMI is a screening tool only — never a medical diagnosis.
 */
export const BMI_THRESHOLDS = {
  /** WHO global adult BMI categories (kg/m², WHO Technical Report Series 894 / 2000). */
  who: {
    underweight: 18.5,
    normalMax: 24.9,
    overweightMax: 29.9,
    class1Max: 34.9,
    class2Max: 39.9,
  },
  /**
   * WHO Asian-specific public-health action points (Lancet 2004; 363:157–63):
   * Increased risk starts at 23.0; high risk starts at 27.5.
   */
  asian: {
    underweight: 18.5,
    normalMax: 22.9,
    overweightMax: 27.4,
    class1Max: 32.4,
    class2Max: 37.4,
  },
  /**
   * 2025 Lancet Diabetes & Endocrinology Commission on Clinical Obesity:
   * Waist circumference reference thresholds for confirming excess adiposity (European/general).
   */
  waistCm: {
    male: 102,
    female: 88,
    neutral: 95,
  },
  /** Waist-to-height ratio (WHtR) widely used screening threshold (Ashwell & Gibson). */
  whtrElevated: 0.5,
  /** WHO Waist-to-Hip Ratio (WHR) substantially increased risk thresholds (WHO 2008). */
  whr: {
    male: 0.9,
    female: 0.85,
  },
} as const;

export type UnitSystem = "metric" | "imperial";
export type SexOption = "male" | "female" | "unspecified";
export type BmiStandardId = "who" | "asian";
export type BmiCategoryId =
  | "underweight"
  | "normal"
  | "overweight"
  | "obese1"
  | "obese2"
  | "obese3";
export type ScreeningFlagStatus = "none" | "elevated" | "excessAdiposity" | "minor";

export const CM_PER_INCH = 2.54;
export const INCHES_PER_FOOT = 12;
export const KG_PER_LB = 0.45359237;
export const LB_PER_STONE = 14;

export function ftInToCm(ft: number, inches: number): number {
  return (Math.max(0, ft) * INCHES_PER_FOOT + Math.max(0, inches)) * CM_PER_INCH;
}

export function cmToFtIn(cm: number): { ft: number; inches: number } {
  const totalIn = Math.max(0, cm) / CM_PER_INCH;
  const ft = Math.floor(totalIn / INCHES_PER_FOOT);
  const inches = Math.round((totalIn - ft * INCHES_PER_FOOT) * 10) / 10;
  return { ft, inches };
}

export function lbToKg(lb: number): number {
  return Math.max(0, lb) * KG_PER_LB;
}

export function kgToLb(kg: number): number {
  return Math.max(0, kg) / KG_PER_LB;
}

export function round1(v: number): number {
  return Math.round((v + Number.EPSILON) * 10) / 10;
}

export function round2(v: number): number {
  return Math.round((v + Number.EPSILON) * 100) / 100;
}
