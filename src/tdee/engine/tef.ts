import { TEF_ALCOHOL, TEF_CARB, TEF_FAT, TEF_PROTEIN } from "./constants";

/**
 * Computes weighted Thermic Effect of Food (TEF) fraction tau:
 * tau = 0.25*f_P + 0.07*f_C + 0.02*f_F (+ 0.10*f_A optional)
 */
export function computeTefFraction(
  proteinShare: number,
  carbShare: number,
  fatShare: number,
  alcoholShare = 0
): number {
  const p = Math.max(0, proteinShare);
  const c = Math.max(0, carbShare);
  const f = Math.max(0, fatShare);
  const a = Math.max(0, alcoholShare);
  const total = p + c + f + a;
  if (total <= 0) return 0.1;
  const tau =
    (TEF_PROTEIN * p + TEF_CARB * c + TEF_FAT * f + TEF_ALCOHOL * a) / total;
  return Math.min(0.28, Math.max(0.02, tau));
}
