import type { FireInput } from "./types";
import type { FireNumbersResult } from "./fireNumbers";
import type { MonteCarloResult } from "./montecarlo";
import { computeFeeDragDifference, computeLifestyleCreepImpact } from "./solvers";

export type InsightId =
  | "sequenceRisk"
  | "horizonMismatch"
  | "flexibilityValue"
  | "savingsRatePower"
  | "feeDrag"
  | "volatilityDrag"
  | "overSaving"
  | "healthcareBridge"
  | "dualInflation"
  | "coastBaristaStatus"
  | "spendingSmile"
  | "lifestyleCreep";

export interface GeneratedInsight {
  id: InsightId;
  tone: "emerald" | "amber" | "sky" | "rose";
  params: Record<string, string | number>;
}

/**
 * Auto-generates conditional, computed insights from the user's exact numbers (§7).
 */
export function generateFireInsights(
  input: FireInput,
  fire: FireNumbersResult,
  mc: MonteCarloResult
): GeneratedInsight[] {
  const out: GeneratedInsight[] = [];

  // 1. Sequence-of-returns risk
  if (mc.stressTest) {
    out.push({
      id: "sequenceRisk",
      tone: Math.abs(mc.stressTest.earlyMinusLatePct) >= 10 ? "rose" : "amber",
      params: {
        early: mc.stressTest.earlyShockSuccessPct.toFixed(1),
        late: mc.stressTest.lateShockSuccessPct.toFixed(1),
        diff: Math.abs(mc.stressTest.earlyMinusLatePct).toFixed(1),
      },
    });
  }

  // 2. Horizon mismatch vs classic 30-year research
  const horizonYears = Math.max(0, Math.floor(input.planningAge - input.retirementAge));
  if (horizonYears > 35) {
    out.push({
      id: "horizonMismatch",
      tone: "amber",
      params: { horizon: horizonYears, swr: input.swrPct.toFixed(1) },
    });
  }

  // 3. Flexibility value
  if (input.strategy === "FIXED_REAL") {
    out.push({
      id: "flexibilityValue",
      tone: "sky",
      params: { swr: input.swrPct.toFixed(1) },
    });
  } else {
    out.push({
      id: "flexibilityValue",
      tone: "emerald",
      params: {
        p10: Math.round(mc.avgWithdrawalVariability.p10),
        p90: Math.round(mc.avgWithdrawalVariability.p90),
      },
    });
  }

  // 4. Savings rate matters more than returns
  if (fire.savingsRatePct !== null && fire.savingsRateYearsToFi !== null) {
    out.push({
      id: "savingsRatePower",
      tone: "sky",
      params: {
        sr: fire.savingsRatePct.toFixed(1),
        years: fire.savingsRateYearsToFi.toFixed(1),
      },
    });
  }

  // 5. Fee drag (only show when f > 0.3%)
  if (input.feePct > 0.3) {
    const drag = computeFeeDragDifference(input);
    out.push({
      id: "feeDrag",
      tone: "rose",
      params: {
        fee: input.feePct.toFixed(2),
        diff: Math.round(drag.dragAmount),
      },
    });
  }

  // 6. Volatility drag: median ≈ mu - sigma^2 / 2
  if (input.volatilityPct > 0) {
    const sigma = input.volatilityPct / 100;
    const dragPct = ((sigma * sigma) / 2) * 100;
    out.push({
      id: "volatilityDrag",
      tone: "amber",
      params: {
        sigma: input.volatilityPct.toFixed(1),
        drag: dragPct.toFixed(2),
      },
    });
  }

  // 7. Over-saving check (100% success)
  if (mc.successRatePct >= 99.0) {
    out.push({
      id: "overSaving",
      tone: "emerald",
      params: { success: mc.successRatePct.toFixed(1) },
    });
  }

  // 8. Healthcare & tax bridges
  if (input.retirementAge < 65 && (input.healthcareBridgePerYear === 0 || input.taxDragPct === 0)) {
    out.push({
      id: "healthcareBridge",
      tone: "amber",
      params: { retAge: input.retirementAge },
    });
  }

  // 9. Personal / dual inflation
  if (input.secondInflationSharePct > 0) {
    out.push({
      id: "dualInflation",
      tone: "sky",
      params: {
        share: input.secondInflationSharePct.toFixed(0),
        rate: input.secondInflationPct.toFixed(1),
      },
    });
  }

  // 10. Coast vs Barista vs full FIRE status
  out.push({
    id: "coastBaristaStatus",
    tone: fire.isFiReached ? "emerald" : fire.coastStatus === "coasting" ? "sky" : "amber",
    params: {
      coastPct: Math.min(999, Math.round(fire.coastProgressPct)),
      baristaPct: Math.min(999, Math.round(fire.baristaProgressPct)),
      firePct: Math.min(999, Math.round(fire.progressPct)),
    },
  });

  // 11. Spending smile toggle active
  if (input.spendingSmile) {
    out.push({
      id: "spendingSmile",
      tone: "sky",
      params: {},
    });
  }

  // 12. Lifestyle creep (+10% spending)
  const creep = computeLifestyleCreepImpact(input);
  out.push({
    id: "lifestyleCreep",
    tone: "amber",
    params: {
      extra: Math.round(creep.extraFireNumber),
      delay: creep.delayYears !== null ? creep.delayYears.toFixed(1) : "—",
    },
  });

  return out;
}
