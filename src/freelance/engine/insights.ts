import type {
  FreelanceInput,
  FteEquivalence,
  GoalSolversReport,
  InsightItem,
  RateCardMatrix,
  RevenueWaterfall,
  TimeAllocation,
} from "./types";
import { INSIGHT_THRESHOLDS } from "./constants";

export function generateFreelanceInsights(
  input: FreelanceInput,
  time: TimeAllocation,
  waterfall: RevenueWaterfall,
  rateCard: RateCardMatrix,
  fte: FteEquivalence,
  solvers: GoalSolversReport
): InsightItem[] {
  const insights: InsightItem[] = [];
  const R = waterfall.invoicedRevenue;
  const Hb = time.billableHours;
  const trueRate = rateCard.targetSustainableHourly;

  // 1. The 2,080-Hour Trap (Always active)
  const naiveRate = R / 2080;
  const naiveBillableRevenue = naiveRate * Hb;
  const shortfall = R - naiveBillableRevenue;
  const billableSharePct = (Hb / 2080) * 100;

  insights.push({
    id: "hourTrap2080",
    severity: "warning",
    titleKey: "insight2080TrapTitle",
    descriptionKey: "insight2080TrapDesc",
    params: {
      naiveRate: naiveRate.toFixed(2),
      trueRate: trueRate.toFixed(2),
      shortfall: shortfall.toFixed(0),
      billableShare: billableSharePct.toFixed(1),
    },
  });

  // 2. Utilization Danger Zone
  const u = time.utilizationPct / 100;
  if (u < INSIGHT_THRESHOLDS.utilizationLow) {
    const multiplier = 0.75 / Math.max(0.1, u);
    insights.push({
      id: "utilizationLow",
      severity: "danger",
      titleKey: "insightUtilizationLowTitle",
      descriptionKey: "insightUtilizationLowDesc",
      params: {
        utilization: (u * 100).toFixed(0),
        multiplier: multiplier.toFixed(2),
      },
    });
  } else if (u > INSIGHT_THRESHOLDS.utilizationHigh) {
    insights.push({
      id: "utilizationHigh",
      severity: "warning",
      titleKey: "insightUtilizationHighTitle",
      descriptionKey: "insightUtilizationHighDesc",
      params: {
        utilization: (u * 100).toFixed(0),
      },
    });
  }

  // 3. Platform Fee Erosion
  if (input.platformFeePct > 0) {
    const phi = input.platformFeePct / 100;
    const extraBillingPct = ((1 / (1 - phi)) - 1) * 100;
    insights.push({
      id: "platformFee",
      severity: input.platformFeePct > 10 ? "danger" : "info",
      titleKey: "insightPlatformFeeTitle",
      descriptionKey: "insightPlatformFeeDesc",
      params: {
        feePct: input.platformFeePct,
        annualCost: waterfall.platformFeeAmount.toFixed(0),
        extraBillingPct: extraBillingPct.toFixed(1),
      },
    });
  }

  // 4. Bench / Cash-Reserve Runway
  const runway = waterfall.runwayMonths;
  if (runway < INSIGHT_THRESHOLDS.runwayDangerMonths) {
    insights.push({
      id: "runwayDanger",
      severity: "danger",
      titleKey: "insightRunwayDangerTitle",
      descriptionKey: "insightRunwayDangerDesc",
      params: {
        runwayMonths: runway.toFixed(1),
        currentReserve: input.currentCashReserve.toFixed(0),
      },
    });
  } else {
    insights.push({
      id: "runwayHealthy",
      severity: "success",
      titleKey: "insightRunwayHealthyTitle",
      descriptionKey: "insightRunwayHealthyDesc",
      params: {
        runwayMonths: runway.toFixed(1),
      },
    });
  }

  // 5. Retainer vs Hourly Stability
  const discount = input.retainerDiscountPct;
  const breakEvenUtil = 100 - discount;
  insights.push({
    id: "retainerStability",
    severity: "info",
    titleKey: "insightRetainerTitle",
    descriptionKey: "insightRetainerDesc",
    params: {
      discount,
      breakEvenUtil,
      monthlyRetainer: rateCard.monthlyRetainerRate.toFixed(0),
    },
  });

  // 6. Equivalent Corporate Salary
  insights.push({
    id: "fteSalaryEquivalence",
    severity: "success",
    titleKey: "insightFteTitle",
    descriptionKey: "insightFteDesc",
    params: {
      equivalentSalary: fte.equivalentSalary.toFixed(0),
      equivalentSalaryHourly: fte.equivalentSalaryHourly.toFixed(2),
      freelanceHourly: trueRate.toFixed(2),
    },
  });

  // 7. Tax Drag Alert
  if (waterfall.taxAndFeeDragPct > INSIGHT_THRESHOLDS.taxAndFeeDragHigh * 100) {
    insights.push({
      id: "taxDragAlert",
      severity: "warning",
      titleKey: "insightTaxDragTitle",
      descriptionKey: "insightTaxDragDesc",
      params: {
        taxDragPct: waterfall.taxAndFeeDragPct.toFixed(1),
        seTax: waterfall.selfEmploymentTax.toFixed(0),
        incTax: waterfall.incomeTax.toFixed(0),
      },
    });
  }

  // 8. Payment-Delay Float
  if (input.dsoDays > 0) {
    insights.push({
      id: "paymentFloat",
      severity: "info",
      titleKey: "insightPaymentFloatTitle",
      descriptionKey: "insightPaymentFloatDesc",
      params: {
        dsoDays: input.dsoDays,
        cashFloat: waterfall.cashFloat.toFixed(0),
      },
    });
  }

  // 9. Hours-Reduction Cost (from workHoursSolver)
  insights.push({
    id: "hoursReduction",
    severity: "info",
    titleKey: "insightHoursReductionTitle",
    descriptionKey: "insightHoursReductionDesc",
    params: {
      targetHours: solvers.workHoursSolver.targetHours,
      requiredRate: solvers.workHoursSolver.requiredRate.toFixed(2),
      rateIncreasePct: solvers.workHoursSolver.rateIncreasePct.toFixed(1),
    },
  });

  // 10. Scope-Creep Leak (unbilled overrun)
  const overrun = input.unbilledOverrunPct > 0 ? input.unbilledOverrunPct : 15;
  const effectiveOverrunRate = trueRate * (1 / (1 + overrun / 100));
  insights.push({
    id: "scopeCreepLeak",
    severity: "warning",
    titleKey: "insightScopeCreepTitle",
    descriptionKey: "insightScopeCreepDesc",
    params: {
      overrunPct: overrun,
      effectiveRate: effectiveOverrunRate.toFixed(2),
      lossPct: (100 - (effectiveOverrunRate / trueRate) * 100).toFixed(1),
    },
  });

  // 11. Overhead Weight
  const overheadShare = R > 0 ? (waterfall.annualOverhead / R) * 100 : 0;
  if (overheadShare > INSIGHT_THRESHOLDS.overheadShareHigh * 100) {
    insights.push({
      id: "overheadHigh",
      severity: "warning",
      titleKey: "insightOverheadHighTitle",
      descriptionKey: "insightOverheadHighDesc",
      params: {
        overheadShare: overheadShare.toFixed(1),
        annualOverhead: waterfall.annualOverhead.toFixed(0),
      },
    });
  }

  // 12. Below-Survival Alert (Forward mode check)
  if (input.mode === "forward" && input.forwardHourlyRate < rateCard.survivalHourly) {
    const monthlyShortfall = (rateCard.survivalHourly - input.forwardHourlyRate) * (Hb / 12);
    insights.push({
      id: "belowSurvival",
      severity: "danger",
      titleKey: "insightBelowSurvivalTitle",
      descriptionKey: "insightBelowSurvivalDesc",
      params: {
        currentRate: input.forwardHourlyRate.toFixed(2),
        survivalRate: rateCard.survivalHourly.toFixed(2),
        monthlyShortfall: monthlyShortfall.toFixed(0),
      },
    });
  }

  // 13. Under-saving
  if (input.retirementPct < INSIGHT_THRESHOLDS.retirementLow || input.benchBufferPct === 0) {
    insights.push({
      id: "underSaving",
      severity: "warning",
      titleKey: "insightUnderSavingTitle",
      descriptionKey: "insightUnderSavingDesc",
      params: {
        retirementPct: input.retirementPct,
        benchBufferPct: input.benchBufferPct,
      },
    });
  }

  // 14. Bad-debt Sensitivity
  if (input.badDebtPct > 0) {
    const theta = input.badDebtPct / 100;
    const rateLiftPct = ((1 / (1 - theta)) - 1) * 100;
    insights.push({
      id: "badDebtDrag",
      severity: "warning",
      titleKey: "insightBadDebtTitle",
      descriptionKey: "insightBadDebtDesc",
      params: {
        badDebtPct: input.badDebtPct,
        uncollectedAmount: waterfall.badDebtAmount.toFixed(0),
        rateLiftPct: rateLiftPct.toFixed(1),
      },
    });
  }

  return insights;
}
