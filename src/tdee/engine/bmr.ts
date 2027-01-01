import { BMR_EQUATION_LIST } from "./constants";
import type {
  BiologicalSex,
  BmrEquation,
  BmrEquationResult,
  BmrSummary,
  TdeeProfileInput,
} from "./types";

/**
 * Low-accuracy population BMI-based body-fat estimator (Deurenberg et al. 1991).
 * Exposed purely as an optional estimation helper with explicit low-accuracy caveat.
 */
export function estimateBodyFatDeurenberg(
  weightKg: number,
  heightCm: number,
  age: number,
  sex: BiologicalSex
): number {
  const hM = Math.max(0.5, heightCm / 100);
  const bmi = weightKg / (hM * hM);
  const sexFlag = sex === "male" ? 1 : 0;
  const est = 1.2 * bmi + 0.23 * age - 10.8 * sexFlag - 5.4;
  return Math.min(60, Math.max(sex === "male" ? 4 : 10, est));
}

export function computeMifflinStJeor(
  weightKg: number,
  heightCm: number,
  age: number,
  sex: BiologicalSex
): number {
  const s = sex === "male" ? 5 : -161;
  return 10 * weightKg + 6.25 * heightCm - 5 * age + s;
}

export function computeHarrisBenedictRevised(
  weightKg: number,
  heightCm: number,
  age: number,
  sex: BiologicalSex
): number {
  if (sex === "male") {
    return 88.362 + 13.397 * weightKg + 4.799 * heightCm - 5.677 * age;
  }
  return 447.593 + 9.247 * weightKg + 3.098 * heightCm - 4.33 * age;
}

export function computeHarrisBenedictOriginal1919(
  weightKg: number,
  heightCm: number,
  age: number,
  sex: BiologicalSex
): number {
  if (sex === "male") {
    return 66.473 + 13.7516 * weightKg + 5.0033 * heightCm - 6.755 * age;
  }
  return 655.0955 + 9.5634 * weightKg + 1.8496 * heightCm - 4.6756 * age;
}

export function computeKatchMcArdle(leanMassKg: number): number {
  return 370 + 21.6 * leanMassKg;
}

export function computeCunningham(leanMassKg: number): number {
  return 500 + 22.0 * leanMassKg;
}

export function resolveBodyComposition(input: TdeeProfileInput): {
  leanMassKg: number;
  fatMassKg: number;
  leanMassSource: "measured" | "override" | "estimated";
  estimatedBfPct: number;
  hasKnownLeanMass: boolean;
} {
  const estimatedBfPct = estimateBodyFatDeurenberg(
    input.weightKg,
    input.heightCm,
    input.age,
    input.sex
  );

  if (input.leanMassOverrideKg !== null && Number.isFinite(input.leanMassOverrideKg)) {
    const lean = Math.min(input.weightKg * 0.96, Math.max(15, input.leanMassOverrideKg));
    return {
      leanMassKg: lean,
      fatMassKg: Math.max(1, input.weightKg - lean),
      leanMassSource: "override",
      estimatedBfPct,
      hasKnownLeanMass: true,
    };
  }

  if (input.bodyFatPct !== null && Number.isFinite(input.bodyFatPct)) {
    const bfFrac = Math.min(0.65, Math.max(0.03, input.bodyFatPct / 100));
    const fat = input.weightKg * bfFrac;
    const lean = Math.max(15, input.weightKg - fat);
    return {
      leanMassKg: lean,
      fatMassKg: fat,
      leanMassSource: "measured",
      estimatedBfPct,
      hasKnownLeanMass: true,
    };
  }

  const estFrac = estimatedBfPct / 100;
  const fat = input.weightKg * estFrac;
  const lean = Math.max(15, input.weightKg - fat);
  return {
    leanMassKg: lean,
    fatMassKg: fat,
    leanMassSource: "estimated",
    estimatedBfPct,
    hasKnownLeanMass: false,
  };
}

export function computeBmr(input: TdeeProfileInput): BmrSummary {
  const comp = resolveBodyComposition(input);

  const comparisons: BmrEquationResult[] = BMR_EQUATION_LIST.map((eq): BmrEquationResult => {
    switch (eq) {
      case "mifflin":
        return {
          equation: "mifflin",
          kcal: computeMifflinStJeor(input.weightKg, input.heightCm, input.age, input.sex),
          requiresBodyFat: false,
          sourceNote: "Mifflin et al. (1990)",
        };
      case "harrisRevised":
        return {
          equation: "harrisRevised",
          kcal: computeHarrisBenedictRevised(
            input.weightKg,
            input.heightCm,
            input.age,
            input.sex
          ),
          requiresBodyFat: false,
          sourceNote: "Roza & Shizgal (1984)",
        };
      case "harrisOriginal":
        return {
          equation: "harrisOriginal",
          kcal: computeHarrisBenedictOriginal1919(
            input.weightKg,
            input.heightCm,
            input.age,
            input.sex
          ),
          requiresBodyFat: false,
          sourceNote: "Harris & Benedict (1919)",
        };
      case "katch":
        return {
          equation: "katch",
          kcal: comp.hasKnownLeanMass ? computeKatchMcArdle(comp.leanMassKg) : null,
          requiresBodyFat: true,
          sourceNote: "McArdle et al. (1996)",
        };
      case "cunningham":
        return {
          equation: "cunningham",
          kcal: comp.hasKnownLeanMass ? computeCunningham(comp.leanMassKg) : null,
          requiresBodyFat: true,
          sourceNote: "Cunningham (1980)",
        };
    }
  });

  const preferred = comparisons.find((c) => c.equation === input.bmrEquation);
  let activeEq: BmrEquation = input.bmrEquation;
  let selectedKcal = preferred?.kcal ?? null;
  if (selectedKcal === null) {
    activeEq = "mifflin";
    selectedKcal =
      comparisons.find((c) => c.equation === "mifflin")?.kcal ??
      computeMifflinStJeor(input.weightKg, input.heightCm, input.age, input.sex);
  }

  return {
    selectedEquation: activeEq,
    selectedKcal,
    leanMassKg: comp.leanMassKg,
    fatMassKg: comp.fatMassKg,
    leanMassSource: comp.leanMassSource,
    estimatedBodyFatDeurenbergPct: comp.estimatedBfPct,
    comparisons,
  };
}
