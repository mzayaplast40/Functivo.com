import { AVG_DAYS_PER_MONTH } from "./constants";
import { computeOrderEconomics } from "./economics";
import { resolveRepeatOrderMargin } from "./breakeven";
import { computeRepeatWeights } from "./cohort";
import { evaluateAtSpend } from "./fatigue";
import type {
  BreakEvenMetrics,
  EcommerceInput,
  FatigueAnalysis,
  GoalSolversResult,
  OrderEconomics,
  ReachableNumber,
} from "./types";

function solveForTargetCm3(
  input: EcommerceInput,
  econ: OrderEconomics
): GoalSolversResult["forTargetCm3"] {
  const tau = input.targetCm3Pct;
  const maxCpa = econ.cm2 - tau * econ.netRevenue;

  if (input.returnRate >= 1) {
    return {
      maxCpa,
      minListPrice: { status: "UNREACHABLE", reason: "RETURN_RATE_100" },
      requiredGrossRoas: { status: "UNREACHABLE", reason: "RETURN_RATE_100" },
    };
  }

  const evalCm3PctAtPrice = (price: number): { cm3Pct: number; cm2: number; gross: number } => {
    const subEcon = computeOrderEconomics({ ...input, listPrice: price });
    const denom = subEcon.netRevenue > 1e-9 ? subEcon.netRevenue : 1e-9;
    return {
      cm3Pct: subEcon.cm3Paid / denom,
      cm2: subEcon.cm2,
      gross: subEcon.grossTotal,
    };
  };

  let lo = Math.max(0.01, input.landedCogs * 0.25);
  let hi = Math.max(1000, input.landedCogs * 20, input.listPrice * 20);
  // Ensure upper bound can achieve target tau
  for (let expand = 0; expand < 20; expand++) {
    if (evalCm3PctAtPrice(hi).cm3Pct >= tau) break;
    hi *= 2;
    if (hi > 1e9) break;
  }

  let minListPrice: ReachableNumber;
  if (evalCm3PctAtPrice(hi).cm3Pct < tau) {
    minListPrice = { status: "UNREACHABLE", reason: "TARGET_CM3_UNREACHABLE" };
  } else {
    if (evalCm3PctAtPrice(lo).cm3Pct >= tau) {
      lo = 0.01;
    }
    for (let i = 0; i < 100; i++) {
      const mid = 0.5 * (lo + hi);
      if (evalCm3PctAtPrice(mid).cm3Pct >= tau) {
        hi = mid;
      } else {
        lo = mid;
      }
      if (hi - lo <= Math.max(1e-4, 1e-8 * mid)) break;
    }
    minListPrice = { status: "OK", value: hi };
  }

  let requiredGrossRoas: ReachableNumber;
  if (maxCpa > 1e-9) {
    requiredGrossRoas = { status: "OK", value: econ.grossTotal / maxCpa };
  } else {
    requiredGrossRoas = { status: "UNREACHABLE", reason: "TARGET_CM3_UNREACHABLE" };
  }

  return {
    maxCpa,
    minListPrice,
    requiredGrossRoas,
  };
}

function solveForTargetProfit(
  input: EcommerceInput,
  econ: OrderEconomics,
  be: BreakEvenMetrics,
  fatigue: FatigueAnalysis
): GoalSolversResult["forTargetProfit"] {
  const targetProfit = input.targetMonthlyProfit;
  const s0 = input.monthlyAdSpend;
  const cpa0 = econ.effectivePaidCpa;
  const theta = input.adFatigueTheta;
  const organic = be.monthlyOrganicOrders;
  const cm2 = econ.cm2;
  const f = input.fixedMonthlyOverhead;

  if (theta === 0) {
    if (cm2 <= cpa0 || cpa0 <= 0) {
      return {
        requiredAdSpend: { status: "UNREACHABLE", reason: "PROFIT_ABOVE_MAX_FATIGUE" },
        cpaAtRequiredSpend: { status: "UNREACHABLE", reason: "PROFIT_ABOVE_MAX_FATIGUE" },
        peakPossibleProfit: organic * cm2 - f,
      };
    }
    const reqS = Math.max(0, (targetProfit + f - organic * cm2) / (cm2 / cpa0 - 1));
    return {
      requiredAdSpend: { status: "OK", value: reqS },
      cpaAtRequiredSpend: { status: "OK", value: cpa0 },
      peakPossibleProfit: Number.MAX_SAFE_INTEGER,
    };
  }

  if (fatigue.optimalProfit < targetProfit - 1e-6 || s0 <= 0 || cpa0 <= 0) {
    return {
      requiredAdSpend: { status: "UNREACHABLE", reason: "PROFIT_ABOVE_MAX_FATIGUE" },
      cpaAtRequiredSpend: { status: "UNREACHABLE", reason: "PROFIT_ABOVE_MAX_FATIGUE" },
      peakPossibleProfit: fatigue.optimalProfit,
    };
  }

  const profitAtZero = organic * cm2 - f;
  if (profitAtZero >= targetProfit) {
    return {
      requiredAdSpend: { status: "OK", value: 0 },
      cpaAtRequiredSpend: { status: "OK", value: cpa0 },
      peakPossibleProfit: fatigue.optimalProfit,
    };
  }

  let lo = 0;
  let hi = fatigue.optimalSpend;
  for (let i = 0; i < 120; i++) {
    const mid = 0.5 * (lo + hi);
    const pMid = evaluateAtSpend(
      mid,
      s0,
      cpa0,
      theta,
      organic,
      cm2,
      f,
      econ.grossTotal
    ).monthlyProfit;
    if (pMid >= targetProfit) {
      hi = mid;
    } else {
      lo = mid;
    }
    if (hi - lo <= Math.max(0.01, 1e-9 * mid)) break;
  }

  const solvedS = 0.5 * (lo + hi);
  const solvedEval = evaluateAtSpend(
    solvedS,
    s0,
    cpa0,
    theta,
    organic,
    cm2,
    f,
    econ.grossTotal
  );

  return {
    requiredAdSpend: { status: "OK", value: solvedS },
    cpaAtRequiredSpend: { status: "OK", value: solvedEval.cpa },
    peakPossibleProfit: fatigue.optimalProfit,
  };
}

function solveForTargetPayback(
  input: EcommerceInput,
  econ: OrderEconomics
): GoalSolversResult["forTargetPayback"] {
  const kMax = Math.min(11, Math.max(0, Math.floor(input.targetPaybackDays / AVG_DAYS_PER_MONTH)));
  const weights = computeRepeatWeights(input.repeatDecayLambda);
  const mRep = resolveRepeatOrderMargin(input, econ);

  let sumWeights = 0;
  for (let j = 0; j < kMax; j++) {
    sumWeights += weights[j];
  }

  const requiredCpa = econ.cm2 + input.repeatRate * input.avgRepeatOrders * sumWeights * mRep;

  if (econ.cm2 >= econ.effectivePaidCpa) {
    return {
      requiredRepeatRate: { status: "OK", value: 0 },
      requiredCpa: Math.max(0, requiredCpa),
    };
  }

  const gap = econ.effectivePaidCpa - econ.cm2;
  const perUnitRepeatRate = input.avgRepeatOrders * sumWeights * mRep;

  if (kMax === 0 || perUnitRepeatRate <= 1e-9) {
    return {
      requiredRepeatRate: { status: "UNREACHABLE", reason: "PAYBACK_EXCEEDS_12M" },
      requiredCpa: Math.max(0, requiredCpa),
    };
  }

  const reqRepeatRate = gap / perUnitRepeatRate;
  if (reqRepeatRate > 1) {
    return {
      requiredRepeatRate: { status: "UNREACHABLE", reason: "PAYBACK_EXCEEDS_12M" },
      requiredCpa: Math.max(0, requiredCpa),
    };
  }

  return {
    requiredRepeatRate: { status: "OK", value: Math.max(0, reqRepeatRate) },
    requiredCpa: Math.max(0, requiredCpa),
  };
}

export function computeGoalSolvers(
  input: EcommerceInput,
  econ: OrderEconomics,
  be: BreakEvenMetrics,
  fatigue: FatigueAnalysis
): GoalSolversResult {
  return {
    forTargetCm3: solveForTargetCm3(input, econ),
    forTargetProfit: solveForTargetProfit(input, econ, be, fatigue),
    forTargetPayback: solveForTargetPayback(input, econ),
  };
}
