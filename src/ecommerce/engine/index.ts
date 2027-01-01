import { sanitizeEcommerceInput, validateEcommerceInput } from "./validation";
import { computeOrderEconomics } from "./economics";
import { computeBreakEvenMetrics } from "./breakeven";
import { computeFatigueAnalysis } from "./fatigue";
import { computeCohortAndLtv } from "./cohort";
import { computeGoalSolvers } from "./solvers";
import { computeTornadoSensitivity } from "./sensitivity";
import { generateEcommerceInsights } from "./insights";
import type { EcommerceInput, FullEcommerceAnalysis } from "./types";

export * from "./types";
export * from "./constants";
export * from "./digits";
export * from "./currency";
export * from "./validation";
export * from "./economics";
export * from "./breakeven";
export * from "./fatigue";
export * from "./cohort";
export * from "./solvers";
export * from "./sensitivity";
export * from "./insights";
export * from "./csv";
export * from "./urlState";

export function analyzeEcommerceUnitEconomics(
  rawInput: Partial<EcommerceInput>
): FullEcommerceAnalysis {
  const input = sanitizeEcommerceInput(rawInput);
  const issues = validateEcommerceInput(input);
  const economics = computeOrderEconomics(input);
  const breakeven = computeBreakEvenMetrics(input, economics);
  const fatigue = computeFatigueAnalysis(input, economics, breakeven);
  const cohort = computeCohortAndLtv(input, economics, breakeven);
  const solvers = computeGoalSolvers(input, economics, breakeven, fatigue);
  const tornado = computeTornadoSensitivity(input);
  const insights = generateEcommerceInsights({
    input,
    econ: economics,
    be: breakeven,
    fatigue,
    cohort,
  });

  return {
    input,
    economics,
    breakeven,
    fatigue,
    cohort,
    solvers,
    tornado,
    insights,
    issues,
  };
}
