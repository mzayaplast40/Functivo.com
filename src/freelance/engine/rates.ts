import type {
  FreelanceInput,
  RateCardEntry,
  RateCardMatrix,
  RevenueWaterfall,
  TimeAllocation,
} from "./types";
import { CALENDAR_WEEKS } from "./constants";
import {
  computeAnnualOverhead,
  solveBusinessProfitFromTargetNet,
  solveRevenueFromBusinessProfit,
} from "./waterfall";

export function computeRateCardMatrix(
  input: FreelanceInput,
  time: TimeAllocation,
  waterfall: RevenueWaterfall
): RateCardMatrix {
  const Hb = Math.max(0.1, time.billableHours);
  const O = computeAnnualOverhead(input);

  // 1. Target Sustainable Hourly
  const targetSustainableHourly = waterfall.invoicedRevenue / Hb;

  // 2. Minimum Survival Hourly (baselineLivingNet with rho=0, beta=0)
  const survTargetNet = Math.max(0, input.baselineLivingNet);
  const bSurvSolved = solveBusinessProfitFromTargetNet(
    survTargetNet,
    input,
    undefined, // default health
    0, // rho = 0
    0 // beta = 0
  );
  const bSurv = bSurvSolved.status === "OK" ? bSurvSolved.value : 0;
  const rSurv = solveRevenueFromBusinessProfit(bSurv, O, input);
  const survivalHourly = rSurv / Hb;

  // 3. Recommended Quote Rate (+scopeBufferPct)
  const scopeBuffer = Math.max(0, input.scopeBufferPct / 100);
  const recommendedHourly = targetSustainableHourly * (1 + scopeBuffer);

  // 4. Daily (8 hours)
  const dailyRate = targetSustainableHourly * 8;
  const dailyRecommendedRate = recommendedHourly * 8;

  // 5. Weekly Sprint
  const weeklySprintRate = targetSustainableHourly * Math.max(1, input.hoursPerWeek);

  // 6. Monthly Retainer
  const monthlyHours = (Math.max(1, input.hoursPerWeek) * CALENDAR_WEEKS) / 12;
  const monthlyRetainerUndiscounted = targetSustainableHourly * monthlyHours;
  const retainerDiscount = Math.max(0, Math.min(0.5, input.retainerDiscountPct / 100));
  const monthlyRetainerRate = monthlyRetainerUndiscounted * (1 - retainerDiscount);

  // 7. Project Pricing
  const projectHours = Math.max(1, input.forwardProjectHours || 120);
  const projectRisk = Math.max(0, input.projectRiskPct / 100);
  const rushFactor = input.rushPct > 0 ? 1 + input.rushPct / 100 : 1;

  const projectPrice = projectHours * targetSustainableHourly * (1 + projectRisk);
  const projectPriceWithRush = projectPrice * rushFactor;

  // 8. Overrun effective hourly
  const overrunRatio = Math.max(0, input.unbilledOverrunPct / 100);
  const effectiveHourlyWithOverrun =
    overrunRatio > 0
      ? targetSustainableHourly * (1 / (1 + overrunRatio))
      : targetSustainableHourly;

  // Delta helper vs target
  const deltaVsTarget = (r: number) =>
    targetSustainableHourly > 0
      ? ((r - targetSustainableHourly) / targetSustainableHourly) * 100
      : 0;

  const cards: RateCardEntry[] = [
    {
      id: "survival",
      labelKey: "rateCardSurvival",
      rate: survivalHourly,
      deltaVsTargetPct: deltaVsTarget(survivalHourly),
      unitKey: "unitHour",
      useWhenKey: "useWhenSurvival",
    },
    {
      id: "target",
      labelKey: "rateCardTarget",
      rate: targetSustainableHourly,
      deltaVsTargetPct: 0,
      unitKey: "unitHour",
      useWhenKey: "useWhenTarget",
    },
    {
      id: "recommended",
      labelKey: "rateCardRecommended",
      rate: recommendedHourly,
      deltaVsTargetPct: deltaVsTarget(recommendedHourly),
      unitKey: "unitHour",
      useWhenKey: "useWhenRecommended",
    },
    {
      id: "daily",
      labelKey: "rateCardDaily",
      rate: dailyRate,
      deltaVsTargetPct: deltaVsTarget(dailyRate / 8),
      unitKey: "unitDay",
      useWhenKey: "useWhenDaily",
    },
    {
      id: "weekly",
      labelKey: "rateCardWeekly",
      rate: weeklySprintRate,
      deltaVsTargetPct: 0,
      unitKey: "unitWeek",
      useWhenKey: "useWhenWeekly",
    },
    {
      id: "monthlyRetainer",
      labelKey: "rateCardRetainer",
      rate: monthlyRetainerRate,
      deltaVsTargetPct: -input.retainerDiscountPct,
      unitKey: "unitMonth",
      useWhenKey: "useWhenRetainer",
    },
  ];

  return {
    survivalHourly,
    targetSustainableHourly,
    recommendedHourly,
    dailyRate,
    dailyRecommendedRate,
    weeklySprintRate,
    monthlyRetainerRate,
    monthlyRetainerUndiscounted,
    projectPrice,
    projectPriceWithRush,
    effectiveHourlyWithOverrun,
    cards,
  };
}
