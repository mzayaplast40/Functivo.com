import {
  BLS_CPI_ANNUAL,
  BLS_MAX_YEAR,
  BLS_MIN_YEAR,
  CPI_LATEST_READING,
  round2,
  type IndexSourceMode,
  type InflationMode,
} from "@/lib/expansion/inflationConfig";

export interface InflationInput {
  currency: string;
  mode: InflationMode;
  indexSource: IndexSourceMode;
  amount: number;
  startYear: number;
  endYear: number;
  customStartCpi: number;
  customEndCpi: number;
  assumedInflationPct: number;
  enableSecondPeriod: boolean;
  firstPeriodYears: number;
  secondPeriodRatePct: number;
  horizonYears: number;
  salaryRaisePct: number;
  nominalReturnPct: number;
  precision: 0 | 2;
}

export interface InflationYearRow {
  year: number;
  cpiIndex: number | null;
  yearlyRatePct: number;
  cumulativePct: number;
  adjustedValue: number;
  purchasingPowerValue: number;
  purchasingPowerPct: number;
  salaryAtRaise?: number;
}

export interface InflationResult {
  isValid: boolean;
  errors: string[];
  dataUnavailable: boolean;
  isReverse: boolean;
  isDeflation: boolean;
  yearsSpan: number;
  cpiStart: number | null;
  cpiEnd: number | null;
  adjustedValue: number;
  cumulativePct: number;
  avgAnnualPct: number;
  purchasingPowerPct: number;
  what100BuysNow: number;
  realValueOfNominal: number;
  erodedAmount: number;
  doublingTimeExact: number | null;
  doublingTimeRule72: number | null;
  realReturnExactPct: number;
  realReturnApproxPct: number;
  salaryNeededToKeepPace: number;
  salaryGapVsInflation: number;
  rows: InflationYearRow[];
}

function resolveRateForYearIndex(input: InflationInput, idx: number): number {
  if (input.enableSecondPeriod && idx > Math.max(0, Math.round(input.firstPeriodYears))) {
    return input.secondPeriodRatePct;
  }
  return input.assumedInflationPct;
}

/**
 * Pure, unit-testable CPI-U & Forward Purchasing-Power engine.
 * - Historical: Adjusted = Amount * (CPI_end / CPI_start)
 * - CAGR: (CPI_end / CPI_start)^(1 / years) - 1
 * - Purchasing power %: (CPI_start / CPI_end) * 100
 * - Fisher real return: (1 + nom) / (1 + inf) - 1
 * - Doubling time: ln(2) / ln(1 + i)
 */
export function calculateInflation(input: InflationInput): InflationResult {
  const errors: string[] = [];
  const amount = Number.isFinite(input.amount) ? input.amount : 0;
  if (amount < 0) errors.push("invalidAmount");

  const empty: InflationResult = {
    isValid: false,
    errors,
    dataUnavailable: false,
    isReverse: false,
    isDeflation: false,
    yearsSpan: 0,
    cpiStart: null,
    cpiEnd: null,
    adjustedValue: 0,
    cumulativePct: 0,
    avgAnnualPct: 0,
    purchasingPowerPct: 100,
    what100BuysNow: 100,
    realValueOfNominal: 0,
    erodedAmount: 0,
    doublingTimeExact: null,
    doublingTimeRule72: null,
    realReturnExactPct: 0,
    realReturnApproxPct: 0,
    salaryNeededToKeepPace: 0,
    salaryGapVsInflation: 0,
    rows: [],
  };

  if (errors.length > 0) return empty;

  const nominalR = (Number.isFinite(input.nominalReturnPct) ? input.nominalReturnPct : 0) / 100;
  const infAssumedR = (Number.isFinite(input.assumedInflationPct) ? input.assumedInflationPct : 0) / 100;

  if (input.mode === "historical") {
    let cpiStart: number | null = null;
    let cpiEnd: number | null = null;
    let sy = Math.round(input.startYear);
    let ey = Math.round(input.endYear);

    if (input.indexSource === "usCpiU") {
      if (!(sy in BLS_CPI_ANNUAL) || !(ey in BLS_CPI_ANNUAL)) {
        return { ...empty, isValid: false, dataUnavailable: true, errors: ["dataUnavailable"] };
      }
      cpiStart = BLS_CPI_ANNUAL[sy];
      cpiEnd = BLS_CPI_ANNUAL[ey];
    } else {
      if (!Number.isFinite(input.customStartCpi) || input.customStartCpi <= 0 || !Number.isFinite(input.customEndCpi) || input.customEndCpi <= 0) {
        return { ...empty, errors: ["invalidCpi"] };
      }
      cpiStart = input.customStartCpi;
      cpiEnd = input.customEndCpi;
    }

    const isReverse = ey < sy;
    const absYears = Math.abs(ey - sy);
    const ratio = cpiEnd / cpiStart;
    const adjustedValue = round2(amount * ratio);
    const cumulativePct = round2((ratio - 1) * 100);
    const avgAnnualPct = absYears === 0 ? 0 : round2((Math.pow(ratio, 1 / absYears) - 1) * 100);
    const purchasingPowerPct = round2((cpiStart / cpiEnd) * 100);
    const what100BuysNow = round2(100 * (cpiStart / cpiEnd));
    const isDeflation = cumulativePct < -0.001;
    const avgR = absYears === 0 ? 0 : Math.pow(ratio, 1 / absYears) - 1;
    const doublingTimeExact = avgR > 1e-6 ? round2(Math.log(2) / Math.log(1 + avgR)) : null;
    const doublingTimeRule72 = avgR > 1e-6 ? round2(72 / (avgR * 100)) : null;

    const rows: InflationYearRow[] = [];
    if (input.indexSource === "usCpiU") {
      const step = isReverse ? -1 : 1;
      let prevCpi = cpiStart;
      for (let y = sy; isReverse ? y >= ey : y <= ey; y += step) {
        const curCpi = BLS_CPI_ANNUAL[y];
        const yearlyRatePct = y === sy ? 0 : round2(((curCpi / prevCpi) - 1) * 100);
        const cumPct = round2(((curCpi / cpiStart) - 1) * 100);
        const adj = round2(amount * (curCpi / cpiStart));
        const ppPct = round2((cpiStart / curCpi) * 100);
        rows.push({
          year: y,
          cpiIndex: curCpi,
          yearlyRatePct,
          cumulativePct: cumPct,
          adjustedValue: adj,
          purchasingPowerValue: round2(amount * (cpiStart / curCpi)),
          purchasingPowerPct: ppPct,
        });
        prevCpi = curCpi;
      }
    } else {
      const span = Math.max(0, absYears);
      const step = isReverse ? -1 : 1;
      for (let i = 0; i <= span; i++) {
        const y = sy + i * step;
        const cpiEst = cpiStart * Math.pow(1 + avgR, i);
        rows.push({
          year: y,
          cpiIndex: round2(cpiEst),
          yearlyRatePct: i === 0 ? 0 : avgAnnualPct,
          cumulativePct: round2(((cpiEst / cpiStart) - 1) * 100),
          adjustedValue: round2(amount * (cpiEst / cpiStart)),
          purchasingPowerValue: round2(amount * (cpiStart / cpiEst)),
          purchasingPowerPct: round2((cpiStart / cpiEst) * 100),
        });
      }
    }

    return {
      isValid: true,
      errors: [],
      dataUnavailable: false,
      isReverse,
      isDeflation,
      yearsSpan: absYears,
      cpiStart,
      cpiEnd,
      adjustedValue,
      cumulativePct,
      avgAnnualPct,
      purchasingPowerPct,
      what100BuysNow,
      realValueOfNominal: round2(amount * (cpiStart / cpiEnd)),
      erodedAmount: round2(Math.max(0, amount - amount * (cpiStart / cpiEnd))),
      doublingTimeExact,
      doublingTimeRule72,
      realReturnExactPct: round2((((1 + nominalR) / (1 + avgR)) - 1) * 100),
      realReturnApproxPct: round2((nominalR - avgR) * 100),
      salaryNeededToKeepPace: adjustedValue,
      salaryGapVsInflation: 0,
      rows,
    };
  }

  // Forward projection / Salary tracker / Real return modes
  const years = Math.max(0, Math.min(80, Math.round(input.horizonYears)));
  if (!Number.isFinite(input.assumedInflationPct) || input.assumedInflationPct < -20 || input.assumedInflationPct > 50) {
    return { ...empty, errors: ["invalidRate"] };
  }

  const rows: InflationYearRow[] = [];
  let factor = 1;
  let salaryFactor = 1;
  const raiseR = (Number.isFinite(input.salaryRaisePct) ? input.salaryRaisePct : 0) / 100;
  const baseYear = 2026;

  for (let i = 0; i <= years; i++) {
    const ratePct = i === 0 ? 0 : resolveRateForYearIndex(input, i);
    if (i > 0) {
      factor *= 1 + ratePct / 100;
      salaryFactor *= 1 + raiseR;
    }
    const adj = round2(amount * factor);
    const realVal = round2(amount / factor);
    rows.push({
      year: baseYear + i,
      cpiIndex: round2(CPI_LATEST_READING.indexValue * factor),
      yearlyRatePct: round2(ratePct),
      cumulativePct: round2((factor - 1) * 100),
      adjustedValue: adj,
      purchasingPowerValue: realVal,
      purchasingPowerPct: round2((1 / factor) * 100),
      salaryAtRaise: round2(amount * salaryFactor),
    });
  }

  const adjustedValue = round2(amount * factor);
  const realValueOfNominal = round2(amount / factor);
  const cumulativePct = round2((factor - 1) * 100);
  const avgR = years === 0 ? infAssumedR : Math.pow(factor, 1 / years) - 1;
  const avgAnnualPct = round2(avgR * 100);
  const purchasingPowerPct = round2((1 / factor) * 100);
  const what100BuysNow = round2(100 / factor);
  const doublingTimeExact = infAssumedR > 1e-6 ? round2(Math.log(2) / Math.log(1 + infAssumedR)) : null;
  const doublingTimeRule72 = infAssumedR > 1e-6 ? round2(72 / (infAssumedR * 100)) : null;
  const realReturnExactPct = round2((((1 + nominalR) / (1 + infAssumedR)) - 1) * 100);
  const realReturnApproxPct = round2((nominalR - infAssumedR) * 100);
  const finalSalaryRaise = round2(amount * salaryFactor);

  return {
    isValid: true,
    errors: [],
    dataUnavailable: false,
    isReverse: false,
    isDeflation: cumulativePct < -0.001,
    yearsSpan: years,
    cpiStart: CPI_LATEST_READING.indexValue,
    cpiEnd: round2(CPI_LATEST_READING.indexValue * factor),
    adjustedValue,
    cumulativePct,
    avgAnnualPct,
    purchasingPowerPct,
    what100BuysNow,
    realValueOfNominal,
    erodedAmount: round2(Math.max(0, amount - realValueOfNominal)),
    doublingTimeExact,
    doublingTimeRule72,
    realReturnExactPct,
    realReturnApproxPct,
    salaryNeededToKeepPace: adjustedValue,
    salaryGapVsInflation: round2(finalSalaryRaise - adjustedValue),
    rows,
  };
}

export function createDefaultInflationScenarioA(): InflationInput {
  return {
    currency: "USD",
    mode: "forward",
    indexSource: "usCpiU",
    amount: 10000,
    startYear: Math.max(BLS_MIN_YEAR, 2000),
    endYear: BLS_MAX_YEAR,
    customStartCpi: 100,
    customEndCpi: 135,
    assumedInflationPct: CPI_LATEST_READING.yoyPct, // 3.7% Nov 2026 BLS reading
    enableSecondPeriod: false,
    firstPeriodYears: 2,
    secondPeriodRatePct: 2.5,
    horizonYears: 10,
    salaryRaisePct: 3,
    nominalReturnPct: 6,
    precision: 2,
  };
}

export function createDefaultInflationScenarioB(): InflationInput {
  return {
    ...createDefaultInflationScenarioA(),
    assumedInflationPct: 2.5,
    salaryRaisePct: 5,
  };
}
