import type { FreelanceAnalysis, FreelanceInput } from "./types";
import { computeTimeAllocation } from "./time";
import { computeRevenueWaterfall } from "./waterfall";
import { computeRateCardMatrix } from "./rates";
import { computeFteEquivalence } from "./fte";
import { computeGoalSolvers } from "./solvers";
import { computeTornadoSensitivity } from "./sensitivity";
import { generateFreelanceInsights } from "./insights";

export * from "./types";
export * from "./constants";
export * from "./digits";
export * from "./currency";
export * from "./validation";
export * from "./time";
export * from "./tax";
export * from "./waterfall";
export * from "./rates";
export * from "./fte";
export * from "./solvers";
export * from "./sensitivity";
export * from "./insights";
export * from "./csv";
export * from "./urlState";

export function analyzeFreelanceRate(input: FreelanceInput): FreelanceAnalysis {
  const time = computeTimeAllocation(input);
  const waterfall = computeRevenueWaterfall(input, time.billableHours);
  const rateCard = computeRateCardMatrix(input, time, waterfall);
  const fte = computeFteEquivalence(input, time, waterfall);
  const solvers = computeGoalSolvers(input, time, waterfall);
  const tornado = computeTornadoSensitivity(input, "hourly");
  const insights = generateFreelanceInsights(input, time, waterfall, rateCard, fte, solvers);

  return {
    time,
    waterfall,
    rateCard,
    fte,
    solvers,
    tornado,
    insights,
  };
}
