import type {
  FreelanceInput,
  GoalSolversReport,
  RevenueWaterfall,
  SolverResult,
  TimeAllocation,
} from "./types";
import { CALENDAR_WEEKS } from "./constants";
import { computeTimeAllocation } from "./time";
import {
  computeAnnualOverhead,
  computeWaterfallFromRevenue,
  solveBusinessProfitFromTargetNet,
  solveRevenueFromBusinessProfit,
} from "./waterfall";

export function computeGoalSolvers(
  input: FreelanceInput,
  time: TimeAllocation,
  waterfall: RevenueWaterfall
): GoalSolversReport {
  const O = computeAnnualOverhead(input);
  const targetNet = Math.max(0, input.targetNetIncome);
  const R = waterfall.invoicedRevenue;

  // 1. Target Net Take-Home breakdown
  const hourlyRate = time.billableHours > 0 ? R / time.billableHours : 0;
  const dailyRate = hourlyRate * 8;
  const weeklyRevenue = hourlyRate * input.hoursPerWeek;
  const monthlyRevenue = R / 12;
  const monthlyHours = (input.hoursPerWeek * CALENDAR_WEEKS) / 12;
  const retainerDiscount = Math.max(0, Math.min(0.5, input.retainerDiscountPct / 100));
  const monthlyRetainer = hourlyRate * monthlyHours * (1 - retainerDiscount);

  // 2. Work-Hours Solver (e.g. 30 instead of 40 hours/week)
  const targetH = Math.max(1, input.solverTargetHoursPerWeek || 30);
  const inputTargetH: FreelanceInput = {
    ...input,
    hoursPerWeek: targetH,
  };
  const timeTargetH = computeTimeAllocation(inputTargetH);
  const requiredRateTargetH =
    timeTargetH.billableHours > 0 ? R / timeTargetH.billableHours : 0;
  const rateIncreasePct =
    hourlyRate > 0 ? ((requiredRateTargetH - hourlyRate) / hourlyRate) * 100 : 0;

  // Inverse: maximum weekly hours reducible at fixed market rate p
  const marketRate = Math.max(1, input.solverMarketRate || 75);

  let maxWeeklyHoursAtMarketRate: SolverResult<number>;
  // Check if 80 hours can even achieve target
  const timeAt80 = computeTimeAllocation({ ...input, hoursPerWeek: 80 });
  const w80 = computeWaterfallFromRevenue(marketRate * timeAt80.billableHours, input, timeAt80.billableHours);

  if (w80.netTakeHome < targetNet) {
    maxWeeklyHoursAtMarketRate = {
      status: "UNREACHABLE",
      reason: `At ${marketRate}/h, even 80 hours/week falls short of target take-home`,
      bestAchievable: 80,
    };
  } else {
    // Bisection on hours in [1, 80]
    let lowH = 1;
    let highH = 80;
    for (let i = 0; i < 40; i++) {
      const midH = (lowH + highH) / 2;
      const tMid = computeTimeAllocation({ ...input, hoursPerWeek: midH });
      const wMid = computeWaterfallFromRevenue(marketRate * tMid.billableHours, input, tMid.billableHours);
      if (wMid.netTakeHome < targetNet) {
        lowH = midH;
      } else {
        highH = midH;
      }
    }
    maxWeeklyHoursAtMarketRate = {
      status: "OK",
      value: highH,
    };
  }

  // 3. Utilization Solver at fixed market rate p
  // (a) For Target Net
  let minUtilizationForTarget: SolverResult<number>;
  const bTargetSolved = solveBusinessProfitFromTargetNet(targetNet, input);
  if (bTargetSolved.status === "OK") {
    const rNeeded = solveRevenueFromBusinessProfit(bTargetSolved.value, O, input);
    const hbNeeded = rNeeded / marketRate;
    const uTarget = time.grossWorkingHours > 0 ? hbNeeded / time.grossWorkingHours : 0;
    if (uTarget > 1) {
      minUtilizationForTarget = {
        status: "UNREACHABLE",
        reason: `Requires ${(uTarget * 100).toFixed(1)}% billable utilization (above 100%)`,
        bestAchievable: uTarget * 100,
      };
    } else {
      minUtilizationForTarget = {
        status: "OK",
        value: uTarget * 100,
      };
    }
  } else {
    minUtilizationForTarget = {
      status: "UNREACHABLE",
      reason: bTargetSolved.reason,
    };
  }

  // (b) For Survival Net
  let minUtilizationForSurvival: SolverResult<number>;
  const survNet = Math.max(0, input.baselineLivingNet);
  const bSurvSolved = solveBusinessProfitFromTargetNet(survNet, input);
  if (bSurvSolved.status === "OK") {
    const rSurvNeeded = solveRevenueFromBusinessProfit(bSurvSolved.value, O, input);
    const hbSurvNeeded = rSurvNeeded / marketRate;
    const uSurv = time.grossWorkingHours > 0 ? hbSurvNeeded / time.grossWorkingHours : 0;
    if (uSurv > 1) {
      minUtilizationForSurvival = {
        status: "UNREACHABLE",
        reason: `Requires ${(uSurv * 100).toFixed(1)}% billable utilization to survive`,
        bestAchievable: uSurv * 100,
      };
    } else {
      minUtilizationForSurvival = {
        status: "OK",
        value: uSurv * 100,
      };
    }
  } else {
    minUtilizationForSurvival = {
      status: "UNREACHABLE",
      reason: bSurvSolved.reason,
    };
  }

  return {
    targetNetTakeHome: {
      hourlyRate,
      dailyRate,
      weeklyRevenue,
      monthlyRevenue,
      monthlyRetainer,
      annualRevenue: R,
    },
    workHoursSolver: {
      targetHours: targetH,
      requiredRate: requiredRateTargetH,
      rateIncreasePct,
      maxWeeklyHoursAtMarketRate,
    },
    utilizationSolver: {
      marketRate,
      minUtilizationForTarget,
      minUtilizationForSurvival,
    },
  };
}
