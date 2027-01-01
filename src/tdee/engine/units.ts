import { FT_TO_IN, IN_TO_CM, LB_TO_KG, OZ_TO_ML } from "./constants";

export function kgToLb(kg: number): number {
  return kg / LB_TO_KG;
}

export function lbToKg(lb: number): number {
  return lb * LB_TO_KG;
}

export function cmToIn(cm: number): number {
  return cm / IN_TO_CM;
}

export function inToCm(inches: number): number {
  return inches * IN_TO_CM;
}

export function cmToFtIn(cm: number): { feet: number; inches: number } {
  const totalIn = cmToIn(cm);
  let feet = Math.floor(totalIn / FT_TO_IN);
  let inches = Number((totalIn - feet * FT_TO_IN).toFixed(2));
  if (inches >= FT_TO_IN) {
    feet += 1;
    inches = 0;
  }
  return { feet, inches };
}

export function ftInToCm(feet: number, inches: number): number {
  return inToCm(feet * FT_TO_IN + inches);
}

export function mlToOz(ml: number): number {
  return ml / OZ_TO_ML;
}

export function ozToMl(oz: number): number {
  return oz * OZ_TO_ML;
}

export function clampFinite(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}
