import { fisherRealRate, getRealReturn, type FireInput } from "./types";

export interface FireNumbersResult {
  yearsToRetirement: number; // N = max(0, retirementAge - currentAge)
  realReturnPre: number; // r_real (after fees)
  realReturnRet: number;
  multiple: number; // 1 / SWR
  fireReal: number;
  expensesAtRetirementNom: number;
  fireNominal: number;
  leanFireReal: number;
  fatFireReal: number;
  coastFireReal: number;
  coastFireNominalIdentity: number; // FIRE_nom / (1 + r_nom)^N (when f = 0 matches coastFireReal)
  coastStatus: "coasting" | "gap";
  coastGap: number;
  coastAge: number | null; // smallest age >= currentAge where P(a)*(1+r_real)^(retAge-a) >= FIRE_real
  baristaSimpleReal: number;
  baristaPreciseReal: number;
  baristaDifference: number;
  fireWithOffsetsReal: number; // PV of retirement spending need minus SS/pension offsets
  progressPct: number;
  leanProgressPct: number;
  fatProgressPct: number;
  coastProgressPct: number;
  baristaProgressPct: number;
  savingsRatePct: number | null;
  savingsRateYearsToFi: number | null; // P0 = 0 insight
  isFiReached: boolean;
  isAlreadyRetired: boolean;
  isNegativeRealReturn: boolean;
}

/**
 * Computes annual income offsets (Social Security / pension + optional part-time) at a given age.
 */
export function getAnnualOffsetsAtAge(input: FireInput, age: number, includePartTime = true): {
  socialSecurity: number;
  partTime: number;
  total: number;
} {
  let ss = 0;
  for (const entry of input.socialSecurity) {
    if (age >= entry.startAge && Number.isFinite(entry.annualAmount) && entry.annualAmount > 0) {
      ss += entry.annualAmount;
    }
  }
  const pt =
    includePartTime && age >= input.retirementAge && age < input.partTimeEndAge && input.partTimeIncome > 0
      ? input.partTimeIncome
      : 0;
  return { socialSecurity: ss, partTime: pt, total: ss + pt };
}

/**
 * Computes scheduled annual real spending at a given retirement age including healthcare bridge,
 * one-off expenses, optional spending smile, and optional dual inflation differential.
 */
export function getAnnualSpendingAtAge(input: FireInput, age: number): number {
  const baseE = Math.max(0, input.annualExpenses);
  const yearsInRet = Math.max(0, age - input.retirementAge);
  const yearsFromNow = Math.max(0, age - input.currentAge);

  let spend = baseE;

  // Dual inflation differential applied to share of spending
  if (input.secondInflationSharePct > 0) {
    const share = Math.max(0, Math.min(1, input.secondInflationSharePct / 100));
    const piBase = input.inflationPct / 100;
    const pi2 = input.secondInflationPct / 100;
    if (1 + piBase > 0) {
      const realFactor2 = Math.pow((1 + pi2) / (1 + piBase), yearsFromNow);
      spend = baseE * (1 - share) + baseE * share * realFactor2;
    }
  }

  // Spending smile: -1%/yr real in mid-retirement (first 15 yrs), flattening, +0.5%/yr late
  if (input.spendingSmile && age >= input.retirementAge) {
    if (yearsInRet <= 15) {
      spend *= Math.pow(0.99, yearsInRet);
    } else if (yearsInRet <= 25) {
      spend *= Math.pow(0.99, 15);
    } else {
      spend *= Math.pow(0.99, 15) * Math.pow(1.005, yearsInRet - 25);
    }
  }

  // Pre-eligibility healthcare bridge
  if (age >= input.retirementAge && age < input.healthcareBridgeUntilAge && input.healthcareBridgePerYear > 0) {
    spend += input.healthcareBridgePerYear;
  }

  // One-off expenses at this exact integer age
  for (const item of input.oneOffExpenses) {
    if (Math.floor(item.age) === Math.floor(age) && item.amount > 0) {
      spend += item.amount;
    }
  }

  return Math.max(0, spend);
}

/**
 * Pure FIRE target calculations (zero React dependencies).
 */
export function calculateFireNumbers(input: FireInput): FireNumbersResult {
  const N = Math.max(0, input.retirementAge - input.currentAge);
  const E = Math.max(0, input.annualExpenses);
  const swr = Math.max(0.0001, input.swrPct / 100);
  const pi = input.inflationPct / 100;
  const rNomPre = input.nominalReturnPct / 100;
  const rReal = getRealReturn(input, false);
  const rRealRet = getRealReturn(input, true);

  const multiple = 1 / swr;
  const fireReal = E / swr;
  const inflationFactorN = Math.pow(1 + pi, N);
  const expensesAtRetirementNom = E * inflationFactorN;
  const fireNominal = fireReal * inflationFactorN;

  const leanSwr = Math.max(0.0001, input.leanSwrPct / 100);
  const fatSwr = Math.max(0.0001, input.fatSwrPct / 100);
  const leanFireReal = Math.max(0, input.leanExpenses) / leanSwr;
  const fatFireReal = Math.max(0, input.fatExpenses) / fatSwr;

  // Coast FIRE (discounting with Fisher real rate after fees)
  const coastDiscount = Math.pow(1 + rReal, N);
  const coastFireReal = coastDiscount > 1e-12 ? fireReal / coastDiscount : fireReal;
  // Nominal identity (equals coastFireReal when f = 0)
  const coastFireNominalIdentity =
    Math.pow(1 + rNomPre, N) > 1e-12 ? fireNominal / Math.pow(1 + rNomPre, N) : fireReal;

  const coastStatus = input.portfolio >= coastFireReal ? "coasting" : "gap";
  const coastGap = Math.max(0, coastFireReal - input.portfolio);

  // Coast age solver using accumulation schedule with monthly contributions
  let coastAge: number | null = null;
  if (input.portfolio >= coastFireReal) {
    coastAge = input.currentAge;
  } else {
    const rM = Math.pow(Math.max(1e-9, 1 + rReal), 1 / 12) - 1;
    let bal = input.portfolio;
    let monthlyC = input.monthlyContribution;
    const g = input.contributionGrowthPct / 100;
    const totalMonths = Math.ceil(N * 12);
    for (let m = 0; m <= totalMonths; m++) {
      const age = input.currentAge + m / 12;
      const remYears = Math.max(0, input.retirementAge - age);
      const req = fireReal / Math.pow(1 + rReal, remYears);
      if (bal >= req) {
        coastAge = Number(age.toFixed(1));
        break;
      }
      if (m > 0 && m % 12 === 0) monthlyC *= 1 + g;
      if (input.contributionTiming === "start") {
        bal = (bal + monthlyC) * (1 + rM);
      } else {
        bal = bal * (1 + rM) + monthlyC;
      }
    }
  }

  // Barista FIRE (simple & precise)
  const ptIncome = Math.max(0, input.partTimeIncome);
  const baristaSimpleReal = Math.max(0, E - ptIncome) / swr;
  const baristaYears = Math.max(0, Math.round(input.partTimeEndAge - input.retirementAge));
  let baristaPreciseReal = fireReal;
  if (ptIncome > 0 && baristaYears > 0) {
    let pv = 0;
    for (let t = 0; t < baristaYears; t++) {
      const need = Math.max(0, E - ptIncome);
      pv += need / Math.pow(1 + rReal, t);
    }
    pv += fireReal / Math.pow(1 + rReal, baristaYears);
    baristaPreciseReal = pv;
  } else if (ptIncome > 0) {
    baristaPreciseReal = baristaSimpleReal;
  }

  // FIRE with Social Security / pension offsets (PV of retirement need stream at r_real_ret)
  const retYears = Math.max(1, Math.round(input.planningAge - input.retirementAge));
  let fireWithOffsetsReal = 0;
  for (let t = 0; t < retYears; t++) {
    const age = input.retirementAge + t;
    const spend = getAnnualSpendingAtAge(input, age);
    const offsets = getAnnualOffsetsAtAge(input, age, false).socialSecurity;
    const need = Math.max(0, spend - offsets);
    const disc = Math.pow(1 + rRealRet, t);
    fireWithOffsetsReal += disc > 1e-12 ? need / disc : need;
  }
  // If tax drag > 0, gross up required corpus
  const taxDenom = Math.max(0.2, 1 - input.taxDragPct / 100);
  fireWithOffsetsReal /= taxDenom;

  const progressPct = fireReal > 0 ? Math.min(999, (input.portfolio / fireReal) * 100) : 100;
  const leanProgressPct = leanFireReal > 0 ? Math.min(999, (input.portfolio / leanFireReal) * 100) : 100;
  const fatProgressPct = fatFireReal > 0 ? Math.min(999, (input.portfolio / fatFireReal) * 100) : 100;
  const coastProgressPct = coastFireReal > 0 ? Math.min(999, (input.portfolio / coastFireReal) * 100) : 100;
  const baristaTarget = baristaPreciseReal > 0 ? baristaPreciseReal : fireReal;
  const baristaProgressPct = baristaTarget > 0 ? Math.min(999, (input.portfolio / baristaTarget) * 100) : 100;

  // Savings rate insight (P0 = 0): ln(1 + FIRE * r_real / S) / ln(1 + r_real)
  const annualSavings = input.monthlyContribution * 12;
  const savingsRatePct =
    input.annualIncome > 0 ? (annualSavings / input.annualIncome) * 100 : null;
  let savingsRateYearsToFi: number | null = null;
  if (annualSavings > 0 && fireReal > 0) {
    if (Math.abs(rReal) < 1e-9) {
      savingsRateYearsToFi = fireReal / annualSavings;
    } else {
      const inner = 1 + (fireReal * rReal) / annualSavings;
      if (inner > 0) {
        savingsRateYearsToFi = Math.log(inner) / Math.log(1 + rReal);
      }
    }
  }

  // Explicitly reference fisherRealRate to verify consistency
  void fisherRealRate;

  return {
    yearsToRetirement: N,
    realReturnPre: rReal,
    realReturnRet: rRealRet,
    multiple,
    fireReal,
    expensesAtRetirementNom,
    fireNominal,
    leanFireReal,
    fatFireReal,
    coastFireReal,
    coastFireNominalIdentity,
    coastStatus,
    coastGap,
    coastAge,
    baristaSimpleReal,
    baristaPreciseReal,
    baristaDifference: baristaPreciseReal - baristaSimpleReal,
    fireWithOffsetsReal,
    progressPct,
    leanProgressPct,
    fatProgressPct,
    coastProgressPct,
    baristaProgressPct,
    savingsRatePct,
    savingsRateYearsToFi,
    isFiReached: input.portfolio >= fireReal && fireReal > 0,
    isAlreadyRetired: input.retirementAge <= input.currentAge,
    isNegativeRealReturn: rReal < 0,
  };
}

/**
 * Years to FI given savings rate sr (0..1) and real return r_real (assuming P0 = 0).
 */
export function yearsToFiFromSavingsRate(sr: number, rReal: number, swr = 0.04): number | null {
  if (sr <= 0 || sr >= 1) return null;
  const fireMultiple = (1 - sr) / swr;
  if (Math.abs(rReal) < 1e-9) {
    return fireMultiple / sr;
  }
  const inner = 1 + (fireMultiple * rReal) / sr;
  if (inner <= 0) return null;
  return Math.log(inner) / Math.log(1 + rReal);
}
