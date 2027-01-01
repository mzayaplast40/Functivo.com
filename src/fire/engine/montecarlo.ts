import {
  DEFAULT_FIRE_INPUT,
  getRealReturn,
  parseBootstrapReturns,
  type FireInput,
} from "./types";
import { mulberry32, generateRandomMatrix, type RandomMatrix } from "./prng";
import {
  applyStochasticInflation,
  computeLognormalParams,
  drawLognormalGross,
  drawNormalGross,
  drawTwoAssetGross,
  getGlidepathStockWeight,
} from "./returns";
import {
  buildHistogram,
  percentileSorted,
  type HistogramBin,
} from "./percentiles";
import {
  calculateFireNumbers,
  getAnnualOffsetsAtAge,
  getAnnualSpendingAtAge,
} from "./fireNumbers";
import { computeStrategyWithdrawal, initWithdrawalState } from "./strategies";

export interface PercentilePoint {
  age: number;
  yearIndex: number;
  p10Real: number;
  p50Real: number;
  p90Real: number;
  p10Nominal: number;
  p50Nominal: number;
  p90Nominal: number;
  ruinCumulativePct: number;
  withdrawalP10: number;
  withdrawalP50: number;
  withdrawalP90: number;
}

export interface StressTestResult {
  baselineSuccessPct: number;
  earlyShockSuccessPct: number;
  lateShockSuccessPct: number;
  earlyMinusLatePct: number;
}

export interface MonteCarloResult {
  seed: number;
  iterations: number;
  elapsedMs: number;
  successCount: number;
  successRatePct: number;
  samplingErrorPct: number; // ±1.96 * sqrt(p(1-p)/N) * 100
  probAbove2xFirePct: number;
  terminalP10Real: number;
  terminalP50Real: number;
  terminalP90Real: number;
  terminalP10Nominal: number;
  terminalP50Nominal: number;
  terminalP90Nominal: number;
  medianRuinAge: number | null;
  earliest5PctRuinAge: number | null;
  trajectory: PercentilePoint[];
  histogram: HistogramBin[];
  worst5Paths: number[][]; // 5 paths, real balances per age index
  avgWithdrawalVariability: { p10: number; p50: number; p90: number };
  stressTest?: StressTestResult;
}

export interface ShockOverride {
  placement: "early" | "late";
  shock1: number; // e.g. -0.30
  shock2: number; // e.g. -0.10
}

/**
 * Generates or reuses a cached Common Random Numbers (CRN) matrix.
 */
export function ensureRandomMatrix(
  existing: RandomMatrix | null,
  seed: number,
  iterations: number,
  years: number
): RandomMatrix {
  if (
    existing &&
    existing.seed === seed &&
    existing.iterations === iterations &&
    existing.years >= years
  ) {
    return existing;
  }
  return generateRandomMatrix(seed, iterations, Math.max(1, years), 3);
}

/**
 * Core Monte Carlo simulation kernel. Supports synchronous execution (tests/solvers)
 * and chunked async execution with progress callback + cancellation (UI).
 */
export function runMonteCarloSync(
  input: FireInput,
  matrixOverride?: RandomMatrix | null,
  options?: {
    skipStressTest?: boolean;
    shockOverride?: ShockOverride;
    maxIterations?: number;
  }
): MonteCarloResult {
  const t0 = typeof performance !== "undefined" ? performance.now() : Date.now();
  const fire = calculateFireNumbers(input);
  const startAge = Math.floor(input.currentAge);
  const retAge = Math.floor(input.retirementAge);
  const endAge = Math.max(startAge + 1, Math.floor(input.planningAge));
  const numAges = endAge - startAge + 1;
  const N = Math.max(1, Math.floor(options?.maxIterations ?? input.iterations));

  const matrix =
    matrixOverride && matrixOverride.iterations >= N && matrixOverride.years >= numAges
      ? matrixOverride
      : generateRandomMatrix(input.seed, N, numAges, 3);

  const balMatrix = new Float64Array(numAges * N); // column-major [ageIdx * N + iter]
  const drawMatrix = new Float64Array(numAges * N);
  const inflMatrix = new Float64Array(numAges * N);
  const ruinAges = new Float64Array(N);
  ruinAges.fill(NaN);

  const rRealPre = getRealReturn(input, false);
  const rRealRet = getRealReturn(input, true);
  const fee = Math.max(0, input.feePct / 100);
  const basePi = input.inflationPct / 100;
  const sigma = Math.max(0, input.volatilityPct / 100);
  const sigmaPi = Math.max(0, input.inflationVolatilityPct / 100);

  const lnPre = computeLognormalParams(rRealPre, sigma);
  const lnRet = computeLognormalParams(rRealRet, sigma);
  const lnStock = computeLognormalParams(
    (1 + input.stockNominalReturnPct / 100 - fee) / (1 + basePi) - 1,
    input.stockVolatilityPct / 100
  );
  const lnBond = computeLognormalParams(
    (1 + input.bondNominalReturnPct / 100 - fee) / (1 + basePi) - 1,
    input.bondVolatilityPct / 100
  );

  const bootstrapPool =
    input.model === "BOOTSTRAP" ? parseBootstrapReturns(input.bootstrapCsv) : [];
  const hasBootstrap = bootstrapPool.length >= 2;
  const blockRng = mulberry32((input.seed ^ 0x9e3779b9) >>> 0);

  // Precompute scheduled spending & offsets per age for speed
  const schedSpend = new Float64Array(numAges);
  const schedOffsetSs = new Float64Array(numAges);
  const schedOffsetAll = new Float64Array(numAges);
  for (let y = 0; y < numAges; y++) {
    const age = startAge + y;
    schedSpend[y] = getAnnualSpendingAtAge(input, age);
    const offs = getAnnualOffsetsAtAge(input, age, true);
    schedOffsetSs[y] = offs.socialSecurity;
    schedOffsetAll[y] = offs.total;
  }

  const g = input.contributionGrowthPct / 100;
  const taxDrag = input.taxDragPct / 100;
  const retYears = Math.max(1, endAge - Math.max(startAge, retAge));
  const shock = options?.shockOverride;
  const matYears = matrix.years;
  const matAssets = matrix.assets;
  const matData = matrix.data;

  for (let iter = 0; iter < N; iter++) {
    let bal = Math.max(0, input.portfolio);
    let monthlyC = Math.max(0, input.monthlyContribution);
    let cumInfl = 1;
    let wState = initWithdrawalState(bal, input, schedSpend[Math.max(0, retAge - startAge)] || input.annualExpenses);
    let wStateReady = retAge <= startAge;
    let blockIdx = 0;
    let blockPos = 0;

    for (let y = 0; y < numAges; y++) {
      const age = startAge + y;
      const offset = (iter * matYears + y) * matAssets;
      const z0 = matData[offset];
      const z1 = matData[offset + 1];
      const z2 = matData[offset + 2];

      // Determine gross real return R for this year
      let rGross = 1;
      let yearPi = basePi;

      if (hasBootstrap) {
        if (input.bootstrapMode === "block") {
          const blk = Math.max(1, input.bootstrapBlockSize);
          if (blockPos === 0 || blockPos >= blk) {
            blockIdx = Math.floor(blockRng() * bootstrapPool.length);
            blockPos = 0;
          }
          const idx = (blockIdx + blockPos) % bootstrapPool.length;
          rGross = Math.max(0.0001, 1 + bootstrapPool[idx]);
          blockPos++;
        } else {
          const idx = Math.floor(blockRng() * bootstrapPool.length);
          rGross = Math.max(0.0001, 1 + bootstrapPool[idx]);
        }
      } else if (input.model === "TWO_ASSET") {
        const w = getGlidepathStockWeight(
          age,
          retAge,
          input.stockWeightStartPct,
          input.stockWeightEndPct,
          input.glidepathYears
        );
        rGross = drawTwoAssetGross(lnStock, lnBond, w, input.stockBondCorr, z0, z1);
      } else if (input.model === "NORMAL_SINGLE") {
        const mu = age < retAge ? rRealPre : rRealRet;
        rGross = drawNormalGross(mu, sigma, z0);
      } else {
        // LOGNORMAL_SINGLE (default)
        rGross = drawLognormalGross(age < retAge ? lnPre : lnRet, z0);
      }

      if (input.stochasticInflation && sigmaPi > 0 && !hasBootstrap) {
        const nomGross = rGross * (1 + basePi);
        const adj = applyStochasticInflation(
          nomGross,
          basePi,
          sigmaPi,
          input.inflationReturnCorr,
          z0,
          z2
        );
        rGross = adj.realGross;
        yearPi = adj.inflationRate;
      }

      // Apply sequence-of-returns stress shock if requested
      if (shock && age >= retAge) {
        const yearsInRet = age - retAge;
        if (shock.placement === "early") {
          if (yearsInRet === 0) rGross = Math.max(0.0001, 1 + shock.shock1);
          else if (yearsInRet === 1) rGross = Math.max(0.0001, 1 + shock.shock2);
        } else {
          if (yearsInRet === Math.max(0, retYears - 2)) rGross = Math.max(0.0001, 1 + shock.shock1);
          else if (yearsInRet === Math.max(1, retYears - 1)) rGross = Math.max(0.0001, 1 + shock.shock2);
        }
      }

      if (y > 0) cumInfl *= 1 + yearPi;
      inflMatrix[y * N + iter] = cumInfl;

      if (age < retAge) {
        const rM = Math.pow(Math.max(1e-6, rGross), 1 / 12) - 1;
        for (let m = 0; m < 12; m++) {
          if (input.contributionTiming === "start") {
            bal = (bal + monthlyC) * (1 + rM);
          } else {
            bal = bal * (1 + rM) + monthlyC;
          }
        }
        monthlyC *= 1 + g;
        balMatrix[y * N + iter] = bal;
        drawMatrix[y * N + iter] = 0;
        if (age + 1 === retAge) {
          wState = initWithdrawalState(bal, input, schedSpend[y + 1] || input.annualExpenses);
          wStateReady = true;
        }
      } else {
        if (!wStateReady) {
          wState = initWithdrawalState(bal, input, schedSpend[y] || input.annualExpenses);
          wStateReady = true;
        }
        const step = computeStrategyWithdrawal(
          input.strategy,
          bal,
          wState,
          input,
          schedSpend[y],
          schedOffsetAll[y],
          taxDrag
        );
        wState = step.newState;
        drawMatrix[y * N + iter] = step.grossSpendTarget;

        bal -= step.netPortfolioNeed;
        if (bal <= 0) {
          bal = 0;
          if (Number.isNaN(ruinAges[iter])) {
            ruinAges[iter] = age;
          }
          wState.prevRealReturn = rGross - 1;
        } else {
          bal *= rGross;
          wState.prevRealReturn = rGross - 1;
        }
        balMatrix[y * N + iter] = bal;
      }
    }
  }

  // Compute percentile trajectories per age
  const trajectory: PercentilePoint[] = [];
  const colReal = new Float64Array(N);
  const colNom = new Float64Array(N);
  const colDraw = new Float64Array(N);
  let ruinCountSoFar = 0;

  for (let y = 0; y < numAges; y++) {
    const age = startAge + y;
    const base = y * N;
    ruinCountSoFar = 0;
    for (let iter = 0; iter < N; iter++) {
      const bReal = balMatrix[base + iter];
      colReal[iter] = bReal;
      colNom[iter] = bReal * inflMatrix[base + iter];
      colDraw[iter] = drawMatrix[base + iter];
      if (!Number.isNaN(ruinAges[iter]) && ruinAges[iter] <= age) {
        ruinCountSoFar++;
      }
    }
    colReal.sort();
    colNom.sort();
    colDraw.sort();

    trajectory.push({
      age,
      yearIndex: y,
      p10Real: percentileSorted(colReal, 10),
      p50Real: percentileSorted(colReal, 50),
      p90Real: percentileSorted(colReal, 90),
      p10Nominal: percentileSorted(colNom, 10),
      p50Nominal: percentileSorted(colNom, 50),
      p90Nominal: percentileSorted(colNom, 90),
      ruinCumulativePct: (ruinCountSoFar / N) * 100,
      withdrawalP10: percentileSorted(colDraw, 10),
      withdrawalP50: percentileSorted(colDraw, 50),
      withdrawalP90: percentileSorted(colDraw, 90),
    });
  }

  // Terminal metrics
  const lastBase = (numAges - 1) * N;
  const termReal = new Float64Array(N);
  const termNom = new Float64Array(N);
  let successCount = 0;
  let above2xCount = 0;
  const failedRuinAges: number[] = [];

  for (let iter = 0; iter < N; iter++) {
    const endBal = balMatrix[lastBase + iter];
    termReal[iter] = endBal;
    termNom[iter] = endBal * inflMatrix[lastBase + iter];
    if (endBal > 0) successCount++;
    if (fire.fireReal > 0 && endBal > 2 * fire.fireReal) above2xCount++;
    if (!Number.isNaN(ruinAges[iter])) failedRuinAges.push(ruinAges[iter]);
  }

  const p = successCount / N;
  const successRatePct = p * 100;
  const samplingErrorPct = 1.96 * Math.sqrt((p * (1 - p)) / N) * 100;

  termReal.sort();
  termNom.sort();
  failedRuinAges.sort((a, b) => a - b);

  const medianRuinAge =
    failedRuinAges.length > 0 ? percentileSorted(failedRuinAges, 50) : null;
  const earliest5PctRuinAge =
    failedRuinAges.length > 0
      ? percentileSorted(failedRuinAges, 5)
      : null;

  // Pick worst-5 paths by terminal balance
  const indices = Array.from({ length: N }, (_, i) => i);
  indices.sort((a, b) => balMatrix[lastBase + a] - balMatrix[lastBase + b]);
  const worst5Paths: number[][] = [];
  for (let k = 0; k < Math.min(5, N); k++) {
    const idx = indices[k];
    const path: number[] = [];
    for (let y = 0; y < numAges; y++) {
      path.push(balMatrix[y * N + idx]);
    }
    worst5Paths.push(path);
  }

  // Average withdrawal variability across retirement years
  let wp10Sum = 0;
  let wp50Sum = 0;
  let wp90Sum = 0;
  let wpCnt = 0;
  for (const pt of trajectory) {
    if (pt.age >= retAge) {
      wp10Sum += pt.withdrawalP10;
      wp50Sum += pt.withdrawalP50;
      wp90Sum += pt.withdrawalP90;
      wpCnt++;
    }
  }

  let stressTest: StressTestResult | undefined;
  if (!options?.skipStressTest && !options?.shockOverride) {
    const fastN = Math.min(N, 500);
    const early = runMonteCarloSync(input, matrix, {
      skipStressTest: true,
      maxIterations: fastN,
      shockOverride: {
        placement: "early",
        shock1: input.shockYear1Pct / 100,
        shock2: input.shockYear2Pct / 100,
      },
    });
    const late = runMonteCarloSync(input, matrix, {
      skipStressTest: true,
      maxIterations: fastN,
      shockOverride: {
        placement: "late",
        shock1: input.shockYear1Pct / 100,
        shock2: input.shockYear2Pct / 100,
      },
    });
    stressTest = {
      baselineSuccessPct: successRatePct,
      earlyShockSuccessPct: early.successRatePct,
      lateShockSuccessPct: late.successRatePct,
      earlyMinusLatePct: early.successRatePct - late.successRatePct,
    };
  }

  const elapsedMs = (typeof performance !== "undefined" ? performance.now() : Date.now()) - t0;

  return {
    seed: input.seed,
    iterations: N,
    elapsedMs,
    successCount,
    successRatePct,
    samplingErrorPct,
    probAbove2xFirePct: (above2xCount / N) * 100,
    terminalP10Real: percentileSorted(termReal, 10),
    terminalP50Real: percentileSorted(termReal, 50),
    terminalP90Real: percentileSorted(termReal, 90),
    terminalP10Nominal: percentileSorted(termNom, 10),
    terminalP50Nominal: percentileSorted(termNom, 50),
    terminalP90Nominal: percentileSorted(termNom, 90),
    medianRuinAge,
    earliest5PctRuinAge,
    trajectory,
    histogram: buildHistogram(termReal, 22),
    worst5Paths,
    avgWithdrawalVariability: {
      p10: wpCnt > 0 ? wp10Sum / wpCnt : 0,
      p50: wpCnt > 0 ? wp50Sum / wpCnt : 0,
      p90: wpCnt > 0 ? wp90Sum / wpCnt : 0,
    },
    stressTest,
  };
}

/**
 * Exports UTF-8 BOM CSV with "." decimal separator containing both scenarios,
 * FIRE numbers, deterministic table, percentile trajectories, and ruin curve.
 */
export function buildFireCsvExport(
  inputA: FireInput,
  inputB: FireInput | null,
  mcA: MonteCarloResult,
  detRows: ReadonlyArray<{
    age: number;
    contributions: number;
    growth: number;
    balanceReal: number;
    balanceNominal: number;
    withdrawal: number;
  }>
): string {
  const fireA = calculateFireNumbers(inputA);
  const esc = (v: string | number | boolean | null | undefined) => {
    const s = v === null || v === undefined ? "" : String(v);
    if (s.includes(",") || s.includes('"') || s.includes("\n")) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };
  const fmtN = (n: number | null) => (n === null || !Number.isFinite(n) ? "" : n.toFixed(2));
  const lines: string[] = [];

  lines.push("SECTION,KEY,SCENARIO_A,SCENARIO_B");
  const keys: Array<[string, string | number, string | number]> = [
    ["currentAge", inputA.currentAge, inputB?.currentAge ?? ""],
    ["retirementAge", inputA.retirementAge, inputB?.retirementAge ?? ""],
    ["planningAge", inputA.planningAge, inputB?.planningAge ?? ""],
    ["portfolio", inputA.portfolio, inputB?.portfolio ?? ""],
    ["annualExpenses", inputA.annualExpenses, inputB?.annualExpenses ?? ""],
    ["monthlyContribution", inputA.monthlyContribution, inputB?.monthlyContribution ?? ""],
    ["nominalReturnPct", inputA.nominalReturnPct, inputB?.nominalReturnPct ?? ""],
    ["inflationPct", inputA.inflationPct, inputB?.inflationPct ?? ""],
    ["volatilityPct", inputA.volatilityPct, inputB?.volatilityPct ?? ""],
    ["feePct", inputA.feePct, inputB?.feePct ?? ""],
    ["swrPct", inputA.swrPct, inputB?.swrPct ?? ""],
    ["strategy", inputA.strategy, inputB?.strategy ?? ""],
    ["model", inputA.model, inputB?.model ?? ""],
    ["seed", mcA.seed, ""],
    ["iterations", mcA.iterations, ""],
    ["successRatePct", mcA.successRatePct.toFixed(1), ""],
    ["samplingErrorPct", mcA.samplingErrorPct.toFixed(2), ""],
  ];
  for (const [k, a, b] of keys) {
    lines.push(["INPUT", k, esc(a), esc(b)].join(","));
  }

  lines.push("");
  lines.push("FIRE_METRIC,REAL_VALUE,NOMINAL_VALUE");
  lines.push(`FIRE_TARGET,${fmtN(fireA.fireReal)},${fmtN(fireA.fireNominal)}`);
  lines.push(`LEAN_FIRE,${fmtN(fireA.leanFireReal)},`);
  lines.push(`FAT_FIRE,${fmtN(fireA.fatFireReal)},`);
  lines.push(`COAST_FIRE,${fmtN(fireA.coastFireReal)},`);
  lines.push(`BARISTA_SIMPLE,${fmtN(fireA.baristaSimpleReal)},`);
  lines.push(`BARISTA_PRECISE,${fmtN(fireA.baristaPreciseReal)},`);

  lines.push("");
  lines.push("DET_AGE,CONTRIBUTIONS,GROWTH,BALANCE_REAL,BALANCE_NOMINAL,WITHDRAWAL");
  for (const r of detRows) {
    lines.push(
      [r.age, fmtN(r.contributions), fmtN(r.growth), fmtN(r.balanceReal), fmtN(r.balanceNominal), fmtN(r.withdrawal)].join(",")
    );
  }

  lines.push("");
  lines.push("MC_AGE,P10_REAL,P50_REAL,P90_REAL,P10_NOM,P50_NOM,P90_NOM,RUIN_PCT");
  for (const pt of mcA.trajectory) {
    lines.push(
      [
        pt.age,
        fmtN(pt.p10Real),
        fmtN(pt.p50Real),
        fmtN(pt.p90Real),
        fmtN(pt.p10Nominal),
        fmtN(pt.p50Nominal),
        fmtN(pt.p90Nominal),
        pt.ruinCumulativePct.toFixed(2),
      ].join(",")
    );
  }

  return "\uFEFF" + lines.join("\n");
}

/**
 * Serializes key FireInput numbers into a compact URL query string (no personal text).
 */
export function serializeFireToQuery(input: FireInput): string {
  const p = new URLSearchParams();
  p.set("age", String(input.currentAge));
  p.set("ret", String(input.retirementAge));
  p.set("end", String(input.planningAge));
  p.set("p0", String(input.portfolio));
  p.set("exp", String(input.annualExpenses));
  p.set("mc", String(input.monthlyContribution));
  p.set("r", String(input.nominalReturnPct));
  p.set("pi", String(input.inflationPct));
  p.set("vol", String(input.volatilityPct));
  p.set("fee", String(input.feePct));
  p.set("swr", String(input.swrPct));
  p.set("cur", input.currency);
  p.set("st", input.strategy);
  p.set("md", input.model);
  p.set("it", String(input.iterations));
  p.set("sd", String(input.seed));
  return p.toString();
}

export function deserializeFireFromQuery(qs: string): Partial<FireInput> {
  const p = new URLSearchParams(qs);
  const out: Partial<FireInput> = {};
  const num = (k: string, setter: (v: number) => void) => {
    const raw = p.get(k);
    if (raw === null) return;
    const n = Number(raw);
    if (Number.isFinite(n)) setter(n);
  };
  num("age", (v) => (out.currentAge = v));
  num("ret", (v) => (out.retirementAge = v));
  num("end", (v) => (out.planningAge = v));
  num("p0", (v) => (out.portfolio = v));
  num("exp", (v) => (out.annualExpenses = v));
  num("mc", (v) => (out.monthlyContribution = v));
  num("r", (v) => (out.nominalReturnPct = v));
  num("pi", (v) => (out.inflationPct = v));
  num("vol", (v) => (out.volatilityPct = v));
  num("fee", (v) => (out.feePct = v));
  num("swr", (v) => (out.swrPct = v));
  num("it", (v) => (out.iterations = v));
  num("sd", (v) => (out.seed = v));
  const cur = p.get("cur");
  if (cur) out.currency = cur.slice(0, 5).toUpperCase();
  const st = p.get("st");
  if (st === "FIXED_REAL" || st === "PERCENT_OF_PORTFOLIO" || st === "GUARDRAILS" || st === "FLOOR_CEILING") {
    out.strategy = st;
  }
  const md = p.get("md");
  if (md === "LOGNORMAL_SINGLE" || md === "NORMAL_SINGLE" || md === "TWO_ASSET" || md === "BOOTSTRAP") {
    out.model = md;
  }
  return out;
}

export { DEFAULT_FIRE_INPUT };
