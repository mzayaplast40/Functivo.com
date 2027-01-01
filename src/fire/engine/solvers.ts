import type { FireInput } from "./types";
import type { RandomMatrix } from "./prng";
import { runMonteCarloSync } from "./montecarlo";
import { runDeterministicProjection } from "./projection";
import { calculateFireNumbers } from "./fireNumbers";

export interface TornadoRow {
  key: string;
  lowSuccessPct: number;
  highSuccessPct: number;
  baseSuccessPct: number;
  swingPct: number;
  lowFiAge: number | null;
  highFiAge: number | null;
}

export interface HeatmapData {
  rowLabels: string[];
  colLabels: string[];
  cells: number[][]; // success % [row][col]
}

export interface HorizonComparisonRow {
  horizonYears: number;
  planningAge: number;
  successRatePct: number;
  terminalP50Real: number;
}

export interface OneMoreYearResult {
  baseSuccessPct: number;
  plusOneSuccessPct: number;
  deltaSuccessPct: number;
  baseImpliedSwrPct: number;
  plusOneImpliedSwrPct: number;
  extraBalanceReal: number;
}

export function solveMinSafeRetirementAge(
  input: FireInput,
  matrix: RandomMatrix | null,
  targetSuccessPct = input.targetSuccessPct
): number | null {
  const fastN = Math.min(input.iterations, 400);
  const start = Math.floor(input.currentAge);
  const maxAge = Math.min(Math.floor(input.planningAge) - 1, start + 50);
  let lo = start;
  let hi = maxAge;
  let found: number | null = null;

  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    const res = runMonteCarloSync(
      { ...input, retirementAge: mid },
      matrix,
      { skipStressTest: true, maxIterations: fastN }
    );
    if (res.successRatePct >= targetSuccessPct) {
      found = mid;
      hi = mid - 1;
    } else {
      lo = mid + 1;
    }
  }
  return found;
}

export function solveMaxSustainableSpending(
  input: FireInput,
  matrix: RandomMatrix | null,
  targetSuccessPct = input.targetSuccessPct
): number {
  const fastN = Math.min(input.iterations, 400);
  let lo = 0;
  let hi = Math.max(input.annualExpenses * 3, input.portfolio * 0.25, 10000);
  for (let i = 0; i < 16; i++) {
    const mid = (lo + hi) / 2;
    const res = runMonteCarloSync(
      { ...input, annualExpenses: mid },
      matrix,
      { skipStressTest: true, maxIterations: fastN }
    );
    if (res.successRatePct >= targetSuccessPct) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return Math.round(lo / 100) * 100;
}

export function computeOneMoreYear(
  input: FireInput,
  matrix: RandomMatrix | null
): OneMoreYearResult {
  const fastN = Math.min(input.iterations, 500);
  const base = runMonteCarloSync(input, matrix, { skipStressTest: true, maxIterations: fastN });
  const plus1Input: FireInput = {
    ...input,
    retirementAge: Math.min(input.planningAge - 1, input.retirementAge + 1),
  };
  const plus1 = runMonteCarloSync(plus1Input, matrix, { skipStressTest: true, maxIterations: fastN });
  const detBase = runDeterministicProjection(input);
  const detPlus1 = runDeterministicProjection(plus1Input);
  return {
    baseSuccessPct: base.successRatePct,
    plusOneSuccessPct: plus1.successRatePct,
    deltaSuccessPct: plus1.successRatePct - base.successRatePct,
    baseImpliedSwrPct:
      detBase.balanceAtRetirementReal > 0
        ? (input.annualExpenses / detBase.balanceAtRetirementReal) * 100
        : 0,
    plusOneImpliedSwrPct:
      detPlus1.balanceAtRetirementReal > 0
        ? (input.annualExpenses / detPlus1.balanceAtRetirementReal) * 100
        : 0,
    extraBalanceReal: detPlus1.balanceAtRetirementReal - detBase.balanceAtRetirementReal,
  };
}

export function computeTornadoSensitivity(
  input: FireInput,
  matrix: RandomMatrix | null,
  pctSwing = 10
): TornadoRow[] {
  const fastN = Math.min(input.iterations, 300);
  const f = pctSwing / 100;
  const baseMc = runMonteCarloSync(input, matrix, { skipStressTest: true, maxIterations: fastN });

  const specs: Array<{ key: string; make: (dir: -1 | 1) => FireInput }> = [
    {
      key: "annualExpenses",
      make: (d) => ({ ...input, annualExpenses: Math.max(1000, input.annualExpenses * (1 + d * f)) }),
    },
    {
      key: "nominalReturnPct",
      make: (d) => ({ ...input, nominalReturnPct: input.nominalReturnPct + d * (Math.abs(input.nominalReturnPct) * f || 0.5) }),
    },
    {
      key: "monthlyContribution",
      make: (d) => ({ ...input, monthlyContribution: Math.max(0, input.monthlyContribution * (1 + d * f)) }),
    },
    {
      key: "inflationPct",
      make: (d) => ({ ...input, inflationPct: Math.max(0, input.inflationPct + d * Math.max(0.25, input.inflationPct * f)) }),
    },
    {
      key: "volatilityPct",
      make: (d) => ({ ...input, volatilityPct: Math.max(0, input.volatilityPct * (1 + d * f)) }),
    },
    {
      key: "retirementAge",
      make: (d) => ({ ...input, retirementAge: Math.max(input.currentAge, Math.min(input.planningAge - 1, input.retirementAge + d * 2)) }),
    },
  ];

  const rows: TornadoRow[] = specs.map((spec) => {
    const lowIn = spec.make(-1);
    const highIn = spec.make(1);
    const lowMc = runMonteCarloSync(lowIn, matrix, { skipStressTest: true, maxIterations: fastN });
    const highMc = runMonteCarloSync(highIn, matrix, { skipStressTest: true, maxIterations: fastN });
    const lowDet = runDeterministicProjection(lowIn);
    const highDet = runDeterministicProjection(highIn);
    return {
      key: spec.key,
      lowSuccessPct: lowMc.successRatePct,
      highSuccessPct: highMc.successRatePct,
      baseSuccessPct: baseMc.successRatePct,
      swingPct: Math.abs(highMc.successRatePct - lowMc.successRatePct),
      lowFiAge: lowDet.fiAge,
      highFiAge: highDet.fiAge,
    };
  });

  rows.sort((a, b) => b.swingPct - a.swingPct);
  return rows;
}

export function computeSpendingAgeHeatmap(
  input: FireInput,
  matrix: RandomMatrix | null
): HeatmapData {
  const fastN = Math.min(input.iterations, 250);
  const spendMultipliers = [0.8, 0.9, 1.0, 1.1, 1.2];
  const ageOffsets = [-4, -2, 0, 2, 4];

  const rowLabels = spendMultipliers.map((m) => `${Math.round(m * 100)}%`);
  const colLabels = ageOffsets.map((d) =>
    String(Math.max(Math.floor(input.currentAge), Math.floor(input.retirementAge + d)))
  );

  const cells: number[][] = [];
  for (const m of spendMultipliers) {
    const row: number[] = [];
    for (const d of ageOffsets) {
      const rAge = Math.max(Math.floor(input.currentAge), Math.min(Math.floor(input.planningAge) - 1, Math.floor(input.retirementAge + d)));
      const res = runMonteCarloSync(
        { ...input, annualExpenses: input.annualExpenses * m, retirementAge: rAge },
        matrix,
        { skipStressTest: true, maxIterations: fastN }
      );
      row.push(res.successRatePct);
    }
    cells.push(row);
  }
  return { rowLabels, colLabels, cells };
}

export function computeHorizonComparison(
  input: FireInput,
  matrix: RandomMatrix | null
): HorizonComparisonRow[] {
  const fastN = Math.min(input.iterations, 400);
  const horizons = [30, 40, 50, 60];
  return horizons.map((h) => {
    const planAge = Math.min(120, Math.floor(input.retirementAge) + h);
    const res = runMonteCarloSync(
      { ...input, planningAge: planAge },
      matrix,
      { skipStressTest: true, maxIterations: fastN }
    );
    return {
      horizonYears: h,
      planningAge: planAge,
      successRatePct: res.successRatePct,
      terminalP50Real: res.terminalP50Real,
    };
  });
}

export function computeFeeDragDifference(input: FireInput): {
  balanceLowFee: number;
  balanceHighFee: number;
  dragAmount: number;
} {
  const detLow = runDeterministicProjection({ ...input, feePct: 0.1 });
  const detHigh = runDeterministicProjection({ ...input, feePct: 1.0 });
  return {
    balanceLowFee: detLow.balanceAtRetirementReal,
    balanceHighFee: detHigh.balanceAtRetirementReal,
    dragAmount: Math.max(0, detLow.balanceAtRetirementReal - detHigh.balanceAtRetirementReal),
  };
}

export function computeLifestyleCreepImpact(input: FireInput): {
  extraFireNumber: number;
  delayYears: number | null;
} {
  const fBase = calculateFireNumbers(input);
  const fPlus = calculateFireNumbers({ ...input, annualExpenses: input.annualExpenses * 1.1 });
  const dBase = runDeterministicProjection(input);
  const dPlus = runDeterministicProjection({ ...input, annualExpenses: input.annualExpenses * 1.1 });
  const delayYears =
    dBase.fiAge !== null && dPlus.fiAge !== null ? dPlus.fiAge - dBase.fiAge : null;
  return {
    extraFireNumber: fPlus.fireReal - fBase.fireReal,
    delayYears,
  };
}
