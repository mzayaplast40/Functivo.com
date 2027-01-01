import {
  DayCountConvention,
  HoldingPeriodMode,
  InvestmentComparisonItem,
  ROI_CAGR_LIMITS,
} from "@/lib/expansion/roiCagrConfig";

export interface CashFlowItem {
  id: string;
  date: string; // YYYY-MM-DD
  amount: number; // negative = investment/outflow, positive = return/inflow
  note?: string;
}

export interface SubPeriodItem {
  id: string;
  name: string;
  returnPct: number;
  durationMonths: number;
}

export interface RoiCagrInput {
  initial: number;
  final: number;
  costs: number;
  income: number;
  periodMode: HoldingPeriodMode;
  years: number;
  months: number;
  days: number;
  startDate: string;
  endDate: string;
  dayCount: DayCountConvention;
  inflationPct: number;
  targetEndingValue: number;
  targetCagrPct: number;
  targetYears: number;
}

export interface ImpliedTrajectoryPoint {
  year: number;
  impliedValue: number;
  realValue: number;
}

export interface RoiCagrResult {
  ok: boolean;
  errors: string[];
  effectiveYears: number;
  totalInvestment: number;
  totalValue: number;
  netGain: number;
  roiPct: number;
  annualizedRoiPct: number;
  cagrPct: number;
  realCagrPct: number | null;
  moic: number;
  doublingTimeYears: number | null;
  ruleOf72Years: number | null;
  requiredCagrForTargetValue: number | null;
  requiredEndingValueForTargetCagr: number | null;
  isExtrapolatedShortPeriod: boolean;
  yearlyTrajectory: ImpliedTrajectoryPoint[];
}

export interface XirrResult {
  ok: boolean;
  error?: string;
  xirrPct: number | null;
  totalInvested: number;
  totalReceived: number;
  netGain: number;
  moic: number | null;
  multipleSignChangesWarning: boolean;
  daysCount: number;
}

export interface TwrResult {
  ok: boolean;
  cumulativeTwrPct: number;
  annualizedTwrPct: number;
  totalYears: number;
}

export function parseDateToDays(dateStr: string): number {
  const parts = dateStr.split("-").map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return NaN;
  const d = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  return Math.floor(d.getTime() / 86400000);
}

export function computeEffectiveYears(
  input: Pick<
    RoiCagrInput,
    "periodMode" | "years" | "months" | "days" | "startDate" | "endDate" | "dayCount"
  >
): number {
  if (input.periodMode === "years") {
    return Math.max(0, input.years);
  }
  if (input.periodMode === "months") {
    return Math.max(0, input.months) / 12;
  }
  if (input.periodMode === "days") {
    return Math.max(0, input.days) / 365;
  }
  if (input.periodMode === "dates") {
    const d0 = parseDateToDays(input.startDate);
    const d1 = parseDateToDays(input.endDate);
    if (isNaN(d0) || isNaN(d1) || d1 <= d0) return 0;
    const diffDays = d1 - d0;
    return input.dayCount === "months12" ? diffDays / (365.25 / 12 * 12) : diffDays / 365;
  }
  return Math.max(0, input.years);
}

export function calculateRoiCagr(input: RoiCagrInput): RoiCagrResult {
  const errors: string[] = [];

  if (!Number.isFinite(input.initial) || input.initial <= 0) {
    errors.push("invalidInitial");
  }
  if (!Number.isFinite(input.final) || input.final < 0) {
    errors.push("invalidFinal");
  }

  const effectiveYears = computeEffectiveYears(input);
  if (effectiveYears <= 0) {
    errors.push("invalidPeriod");
  }

  const costs = Math.max(0, Number.isFinite(input.costs) ? input.costs : 0);
  const income = Math.max(0, Number.isFinite(input.income) ? input.income : 0);
  const totalInvestment = (Number.isFinite(input.initial) ? input.initial : 0) + costs;
  const totalValue = (Number.isFinite(input.final) ? input.final : 0) + income;

  if (totalInvestment <= 0) {
    if (!errors.includes("invalidInitial")) errors.push("invalidInitial");
  }

  if (errors.length > 0) {
    return {
      ok: false,
      errors,
      effectiveYears: 0,
      totalInvestment: 0,
      totalValue: 0,
      netGain: 0,
      roiPct: 0,
      annualizedRoiPct: 0,
      cagrPct: 0,
      realCagrPct: null,
      moic: 0,
      doublingTimeYears: null,
      ruleOf72Years: null,
      requiredCagrForTargetValue: null,
      requiredEndingValueForTargetCagr: null,
      isExtrapolatedShortPeriod: false,
      yearlyTrajectory: [],
    };
  }

  const netGain = totalValue - totalInvestment;
  const roiPct = (netGain / totalInvestment) * 100;
  const moic = totalInvestment > 0 ? totalValue / totalInvestment : 0;

  // Pure CAGR on initial vs final
  let cagrPct = 0;
  if (input.final === 0) {
    cagrPct = -100;
  } else {
    cagrPct = (Math.pow(input.final / input.initial, 1 / effectiveYears) - 1) * 100;
  }

  // Annualized ROI on total value vs total investment
  let annualizedRoiPct = 0;
  if (totalValue === 0) {
    annualizedRoiPct = -100;
  } else {
    annualizedRoiPct = (Math.pow(totalValue / totalInvestment, 1 / effectiveYears) - 1) * 100;
  }

  // Real CAGR via Fisher: (1 + CAGR) / (1 + inflation) - 1
  const infl = input.inflationPct / 100;
  const realCagrPct =
    infl > -1 ? ((1 + cagrPct / 100) / (1 + infl) - 1) * 100 : null;

  // Doubling time
  const doublingTimeYears =
    cagrPct > 0 ? Math.log(2) / Math.log(1 + cagrPct / 100) : null;
  const ruleOf72Years = cagrPct > 0 ? 72 / cagrPct : null;

  // Required CAGR for target value
  let requiredCagrForTargetValue: number | null = null;
  if (input.targetEndingValue > 0 && input.targetYears > 0 && input.initial > 0) {
    requiredCagrForTargetValue =
      (Math.pow(input.targetEndingValue / input.initial, 1 / input.targetYears) - 1) * 100;
  }

  // Required ending value for target CAGR
  let requiredEndingValueForTargetCagr: number | null = null;
  if (Number.isFinite(input.targetCagrPct) && input.targetCagrPct > -100) {
    requiredEndingValueForTargetCagr =
      input.initial * Math.pow(1 + input.targetCagrPct / 100, effectiveYears);
  }

  // Yearly Trajectory
  const horizon = Math.min(
    ROI_CAGR_LIMITS.maxYears,
    Math.max(1, Math.ceil(effectiveYears))
  );
  const yearlyTrajectory: ImpliedTrajectoryPoint[] = [];
  const cagrDec = cagrPct / 100;
  for (let y = 0; y <= horizon; y++) {
    const implied = input.initial * Math.pow(1 + cagrDec, y);
    const real = infl > -1 ? implied / Math.pow(1 + infl, y) : implied;
    yearlyTrajectory.push({
      year: y,
      impliedValue: implied,
      realValue: real,
    });
  }

  return {
    ok: true,
    errors: [],
    effectiveYears,
    totalInvestment,
    totalValue,
    netGain,
    roiPct,
    annualizedRoiPct,
    cagrPct,
    realCagrPct,
    moic,
    doublingTimeYears,
    ruleOf72Years,
    requiredCagrForTargetValue,
    requiredEndingValueForTargetCagr,
    isExtrapolatedShortPeriod: effectiveYears < 1,
    yearlyTrajectory,
  };
}

export function calculateXirr(cashFlows: readonly CashFlowItem[]): XirrResult {
  const valid = cashFlows
    .filter((cf) => Number.isFinite(cf.amount) && cf.amount !== 0 && cf.date)
    .map((cf) => ({
      days: parseDateToDays(cf.date),
      amount: cf.amount,
      date: cf.date,
    }))
    .filter((cf) => !isNaN(cf.days))
    .sort((a, b) => a.days - b.days);

  if (valid.length < 2) {
    return {
      ok: false,
      error: "insufficientFlows",
      xirrPct: null,
      totalInvested: 0,
      totalReceived: 0,
      netGain: 0,
      moic: null,
      multipleSignChangesWarning: false,
      daysCount: 0,
    };
  }

  const d0 = valid[0].days;
  const dLast = valid[valid.length - 1].days;
  const totalDays = dLast - d0;

  let totalInvested = 0;
  let totalReceived = 0;
  let signChanges = 0;
  let prevSign: number | null = null;

  for (const f of valid) {
    if (f.amount < 0) totalInvested += Math.abs(f.amount);
    if (f.amount > 0) totalReceived += f.amount;
    const sign = f.amount > 0 ? 1 : -1;
    if (prevSign !== null && sign !== prevSign) {
      signChanges++;
    }
    prevSign = sign;
  }

  if (totalInvested <= 0 || totalReceived <= 0) {
    return {
      ok: false,
      error: "noSignChange",
      xirrPct: null,
      totalInvested,
      totalReceived,
      netGain: totalReceived - totalInvested,
      moic: totalInvested > 0 ? totalReceived / totalInvested : null,
      multipleSignChangesWarning: false,
      daysCount: totalDays,
    };
  }

  // NPV function: f(r) = Σ CF_i / (1 + r)^((d_i - d_0) / 365)
  const npv = (r: number): number => {
    if (r <= -1) return Infinity;
    let sum = 0;
    for (const f of valid) {
      const frac = (f.days - d0) / 365;
      sum += f.amount / Math.pow(1 + r, frac);
    }
    return sum;
  };

  const dNpv = (r: number): number => {
    if (r <= -1) return 0;
    let sum = 0;
    for (const f of valid) {
      const frac = (f.days - d0) / 365;
      sum += (-frac * f.amount) / Math.pow(1 + r, frac + 1);
    }
    return sum;
  };

  // Bracket discovery
  let low = -0.999;
  let high = 50.0;
  let fLow = npv(low);
  let fHigh = npv(high);

  if (fLow * fHigh > 0) {
    // Try expanding high bracket
    for (const testHigh of [100.0, 500.0, 1000.0]) {
      const fH = npv(testHigh);
      if (fLow * fH <= 0) {
        high = testHigh;
        fHigh = fH;
        break;
      }
    }
  }

  if (fLow * fHigh > 0) {
    return {
      ok: false,
      error: "noSolution",
      xirrPct: null,
      totalInvested,
      totalReceived,
      netGain: totalReceived - totalInvested,
      moic: totalInvested > 0 ? totalReceived / totalInvested : null,
      multipleSignChangesWarning: signChanges > 1,
      daysCount: totalDays,
    };
  }

  // Bracketed Newton-Raphson with bisection fallback
  let r = 0.1;
  if (r < low || r > high) r = (low + high) / 2;

  let converged = false;
  for (let iter = 0; iter < 100; iter++) {
    const fVal = npv(r);
    if (Math.abs(fVal) < 1e-9) {
      converged = true;
      break;
    }

    // Update bracket
    if (fVal * fLow < 0) {
      high = r;
      fHigh = fVal;
    } else {
      low = r;
      fLow = fVal;
    }

    const df = dNpv(r);
    let nextR = r;
    if (Math.abs(df) > 1e-12) {
      nextR = r - fVal / df;
    }

    // If Newton steps out of bracket or df is bad, bisect
    if (nextR <= low || nextR >= high || Math.abs(df) <= 1e-12) {
      nextR = (low + high) / 2;
    }

    if (Math.abs(nextR - r) < 1e-9) {
      r = nextR;
      converged = true;
      break;
    }
    r = nextR;
  }

  return {
    ok: converged,
    error: converged ? undefined : "convergenceFailed",
    xirrPct: converged ? r * 100 : null,
    totalInvested,
    totalReceived,
    netGain: totalReceived - totalInvested,
    moic: totalInvested > 0 ? totalReceived / totalInvested : null,
    multipleSignChangesWarning: signChanges > 1,
    daysCount: totalDays,
  };
}

export function calculateTwr(subPeriods: readonly SubPeriodItem[]): TwrResult {
  if (subPeriods.length === 0) {
    return { ok: false, cumulativeTwrPct: 0, annualizedTwrPct: 0, totalYears: 0 };
  }

  let product = 1;
  let totalMonths = 0;

  for (const sp of subPeriods) {
    const r = sp.returnPct / 100;
    product *= 1 + r;
    totalMonths += Math.max(0, sp.durationMonths);
  }

  const cumulativeTwrPct = (product - 1) * 100;
  const totalYears = totalMonths / 12;
  const annualizedTwrPct =
    totalYears > 0 ? (Math.pow(product, 1 / totalYears) - 1) * 100 : cumulativeTwrPct;

  return {
    ok: true,
    cumulativeTwrPct,
    annualizedTwrPct,
    totalYears,
  };
}

export function parseCashFlowSpreadsheet(text: string): CashFlowItem[] {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const items: CashFlowItem[] = [];

  for (let i = 0; i < lines.length && items.length < ROI_CAGR_LIMITS.maxCashFlowRows; i++) {
    const line = lines[i];
    // Split by comma, tab, or multiple spaces
    const parts = line.split(/[,\t]+/).map((p) => p.trim());
    if (parts.length < 2) continue;

    // Check date pattern YYYY-MM-DD
    const dateMatch = parts[0].match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
    if (!dateMatch) continue;
    const y = dateMatch[1];
    const m = dateMatch[2].padStart(2, "0");
    const d = dateMatch[3].padStart(2, "0");
    const cleanDate = `${y}-${m}-${d}`;

    // Clean numeric amount (strip currency symbols and commas)
    const rawAmt = parts[1].replace(/[$,€£¥\s]/g, "").replace(",", ".");
    const amt = parseFloat(rawAmt);
    if (!Number.isFinite(amt) || amt === 0) continue;

    items.push({
      id: `cf-${i}-${Date.now()}`,
      date: cleanDate,
      amount: amt,
      note: parts[2] ?? "",
    });
  }

  return items;
}

export function createDefaultCashFlows(): CashFlowItem[] {
  return [
    { id: "cf-1", date: "2023-01-01", amount: -10000, note: "Initial Investment" },
    { id: "cf-2", date: "2023-07-01", amount: -2500, note: "Top-Up Contribution" },
    { id: "cf-3", date: "2024-01-01", amount: 600, note: "Dividend Distribution" },
    { id: "cf-4", date: "2025-01-01", amount: 15400, note: "Terminal Portfolio Value" },
  ];
}

export function createDefaultSubPeriods(): SubPeriodItem[] {
  return [
    { id: "sp-1", name: "Period 1 (Pre-Cashflow)", returnPct: 10.0, durationMonths: 6 },
    { id: "sp-2", name: "Period 2 (Market Dip)", returnPct: -5.0, durationMonths: 6 },
    { id: "sp-3", name: "Period 3 (Recovery)", returnPct: 12.0, durationMonths: 12 },
  ];
}
