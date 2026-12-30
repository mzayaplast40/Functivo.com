/**
 * Pure TypeScript calculation engine for AI Token & LLM API costs.
 * Supports uncached + cached input, output, batch discount, exact long-context tier switching,
 * 4-model comparison, client-only heuristic token estimator, multi-turn Chat/RAG planner,
 * and monthly budget solver.
 */
import { CHARS_PER_TOKEN_BY_LANG, type LlmModelPricing } from "./llmPricing";

export const LLM_DAYS_PER_MONTH = 30.4;
export const MAX_TOKEN_INPUT = 10_000_000;
export const MAX_REQUESTS_INPUT = 1_000_000_000;

export interface AiCostInput {
  model: LlmModelPricing;
  inputTokens: number;
  outputTokens: number;
  requestsPerDay: number;
  cachedSharePct: number; // 0..100
  useBatchApi: boolean;
  useLongContextTier: boolean;
  daysPerMonth?: number;
}

export interface AiCostResult {
  tierApplied: boolean;
  effectiveInputPrice: number;
  effectiveCachedPrice: number;
  effectiveOutputPrice: number;
  uncachedInputTokens: number;
  cachedInputTokens: number;
  costInputPerReq: number;
  costCachedPerReq: number;
  costOutputPerReq: number;
  costPerRequest: number;
  costPer1kRequests: number;
  dailyCost: number;
  monthlyInputCost: number;
  monthlyOutputCost: number;
  monthlyTotalCost: number;
  yearlyTotalCost: number;
  monthlyCacheSavings: number;
  monthlyTokens: number;
  blendedPricePer1M: number;
}

export interface ModelComparisonRow {
  model: LlmModelPricing;
  result: AiCostResult;
  isCheapest: boolean;
  diffFromCheapestPct: number;
}

export interface TokenEstimateResult {
  characters: number;
  words: number;
  estimatedTokens: number;
  lowTokens: number;
  highTokens: number;
  charsPerToken: number;
}

export interface ChatTurnRow {
  turn: number;
  inputTokens: number;
  outputTokens: number;
  costUsd: number;
  cumulativeUsd: number;
}

export interface ChatRagPlanResult {
  rows: ChatTurnRow[];
  totalInputTokens: number;
  totalOutputTokens: number;
  totalConversationCost: number;
  monthlyCostForSessions: number;
}

export interface BudgetRecommendation {
  model: LlmModelPricing;
  costPerRequest: number;
  maxRequestsPerDay: number;
  maxRequestsPerMonth: number;
  isCheapest: boolean;
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function calculateAiTokenCost(input: AiCostInput): AiCostResult {
  const tin = clamp(input.inputTokens, 0, MAX_TOKEN_INPUT);
  const tout = clamp(input.outputTokens, 0, MAX_TOKEN_INPUT);
  const reqDay = clamp(input.requestsPerDay, 0, MAX_REQUESTS_INPUT);
  const cachedShare = clamp(input.cachedSharePct, 0, 100) / 100;
  const days = clamp(input.daysPerMonth ?? LLM_DAYS_PER_MONTH, 1, 31);
  const batchMult = input.useBatchApi ? clamp(input.model.batchMultiplier, 0.05, 1) : 1;

  const threshold = input.model.longContextThreshold;
  const hasTier =
    typeof threshold === "number" &&
    threshold > 0 &&
    typeof input.model.longContextInputPer1M === "number" &&
    typeof input.model.longContextOutputPer1M === "number";
  // Exact boundary switch: >= threshold triggers long-context tier when toggle is active
  const tierApplied = Boolean(input.useLongContextTier && hasTier && tin >= (threshold ?? Infinity));

  const baseInPrice = tierApplied
    ? (input.model.longContextInputPer1M as number)
    : Math.max(0, input.model.inputPer1M);
  const baseOutPrice = tierApplied
    ? (input.model.longContextOutputPer1M as number)
    : Math.max(0, input.model.outputPer1M);
  // Cached input scales proportionally when long-context tier activates
  const cachedRatio =
    input.model.inputPer1M > 0
      ? Math.max(0, input.model.cachedInputPer1M) / input.model.inputPer1M
      : 0.5;
  const baseCachedPrice = tierApplied
    ? baseInPrice * cachedRatio
    : Math.max(0, input.model.cachedInputPer1M);

  const effectiveInputPrice = baseInPrice * batchMult;
  const effectiveCachedPrice = baseCachedPrice * batchMult;
  const effectiveOutputPrice = baseOutPrice * batchMult;

  const cachedInputTokens = tin * cachedShare;
  const uncachedInputTokens = tin - cachedInputTokens;

  const costInputPerReq = (uncachedInputTokens / 1_000_000) * effectiveInputPrice;
  const costCachedPerReq = (cachedInputTokens / 1_000_000) * effectiveCachedPrice;
  const costOutputPerReq = (tout / 1_000_000) * effectiveOutputPrice;

  const uncachedOnlyInputReq = (tin / 1_000_000) * effectiveInputPrice;
  const costPerRequest = costInputPerReq + costCachedPerReq + costOutputPerReq;
  const costPer1kRequests = costPerRequest * 1000;
  const dailyCost = costPerRequest * reqDay;

  const monthlyInputCost = (costInputPerReq + costCachedPerReq) * reqDay * days;
  const monthlyOutputCost = costOutputPerReq * reqDay * days;
  const monthlyTotalCost = dailyCost * days;
  const yearlyTotalCost = dailyCost * 365;
  const monthlyCacheSavings = Math.max(
    0,
    (uncachedOnlyInputReq - (costInputPerReq + costCachedPerReq)) * reqDay * days
  );

  const totalTokensPerReq = tin + tout;
  const monthlyTokens = totalTokensPerReq * reqDay * days;
  const blendedPricePer1M =
    totalTokensPerReq > 0 ? (costPerRequest / totalTokensPerReq) * 1_000_000 : 0;

  return {
    tierApplied,
    effectiveInputPrice,
    effectiveCachedPrice,
    effectiveOutputPrice,
    uncachedInputTokens,
    cachedInputTokens,
    costInputPerReq,
    costCachedPerReq,
    costOutputPerReq,
    costPerRequest,
    costPer1kRequests,
    dailyCost,
    monthlyInputCost,
    monthlyOutputCost,
    monthlyTotalCost,
    yearlyTotalCost,
    monthlyCacheSavings,
    monthlyTokens,
    blendedPricePer1M,
  };
}

export function compareLlmModels(
  models: readonly LlmModelPricing[],
  shared: Omit<AiCostInput, "model">
): ModelComparisonRow[] {
  const unique = models.slice(0, 4);
  if (unique.length === 0) return [];

  const rows = unique.map((model) => ({
    model,
    result: calculateAiTokenCost({ ...shared, model }),
  }));

  const minMonthly = Math.min(...rows.map((r) => r.result.monthlyTotalCost));

  return rows.map((r) => {
    const isCheapest = Math.abs(r.result.monthlyTotalCost - minMonthly) <= 1e-9;
    const diffFromCheapestPct =
      minMonthly > 0 ? ((r.result.monthlyTotalCost - minMonthly) / minMonthly) * 100 : 0;
    return {
      model: r.model,
      result: r.result,
      isCheapest,
      diffFromCheapestPct,
    };
  });
}

/** Client-only heuristic token estimator (zero network calls). */
export function estimateTokensClientOnly(text: string, languageKey = "en"): TokenEstimateResult {
  const characters = text.length;
  const trimmed = text.trim();
  const words = trimmed ? trimmed.split(/\s+/).length : 0;
  const charsPerToken = CHARS_PER_TOKEN_BY_LANG[languageKey] ?? 4.0;
  const raw = characters / charsPerToken;
  const estimatedTokens = characters === 0 ? 0 : Math.max(1, Math.ceil(raw));
  return {
    characters,
    words,
    estimatedTokens,
    lowTokens: Math.max(0, Math.floor(estimatedTokens * 0.85)),
    highTokens: Math.ceil(estimatedTokens * 1.15),
    charsPerToken,
  };
}

/** Multi-turn Chat / RAG context growth planner. */
export function calculateChatRagPlan(params: {
  model: LlmModelPricing;
  systemTokens: number;
  ragTokensPerTurn: number;
  userTokensPerTurn: number;
  assistantTokensPerTurn: number;
  turns: number;
  sessionsPerDay: number;
  cachedSharePct: number;
  useBatchApi: boolean;
  useLongContextTier: boolean;
}): ChatRagPlanResult {
  const sys = clamp(params.systemTokens, 0, MAX_TOKEN_INPUT);
  const rag = clamp(params.ragTokensPerTurn, 0, MAX_TOKEN_INPUT);
  const user = clamp(params.userTokensPerTurn, 0, MAX_TOKEN_INPUT);
  const asst = clamp(params.assistantTokensPerTurn, 0, MAX_TOKEN_INPUT);
  const turns = Math.round(clamp(params.turns, 1, 50));
  const sessions = clamp(params.sessionsPerDay, 0, MAX_REQUESTS_INPUT);

  const rows: ChatTurnRow[] = [];
  let runningHistory = 0;
  let totalInput = 0;
  let totalOutput = 0;
  let cumulativeUsd = 0;

  for (let t = 1; t <= turns; t++) {
    const turnInput = sys + rag + runningHistory + user;
    const cost = calculateAiTokenCost({
      model: params.model,
      inputTokens: turnInput,
      outputTokens: asst,
      requestsPerDay: 1,
      cachedSharePct: params.cachedSharePct,
      useBatchApi: params.useBatchApi,
      useLongContextTier: params.useLongContextTier,
    }).costPerRequest;

    totalInput += turnInput;
    totalOutput += asst;
    cumulativeUsd += cost;
    runningHistory += user + asst;

    rows.push({
      turn: t,
      inputTokens: turnInput,
      outputTokens: asst,
      costUsd: cost,
      cumulativeUsd,
    });
  }

  return {
    rows,
    totalInputTokens: totalInput,
    totalOutputTokens: totalOutput,
    totalConversationCost: cumulativeUsd,
    monthlyCostForSessions: cumulativeUsd * sessions * LLM_DAYS_PER_MONTH,
  };
}

/** Budget mode: max daily requests for a fixed monthly USD budget across models. */
export function solveMonthlyBudget(params: {
  monthlyBudgetUsd: number;
  models: readonly LlmModelPricing[];
  inputTokens: number;
  outputTokens: number;
  cachedSharePct: number;
  useBatchApi: boolean;
  useLongContextTier: boolean;
}): BudgetRecommendation[] {
  const budget = clamp(params.monthlyBudgetUsd, 0, 1e9);
  const dailyBudget = budget / LLM_DAYS_PER_MONTH;

  const list = params.models.map((model) => {
    const res = calculateAiTokenCost({
      model,
      inputTokens: params.inputTokens,
      outputTokens: params.outputTokens,
      requestsPerDay: 1,
      cachedSharePct: params.cachedSharePct,
      useBatchApi: params.useBatchApi,
      useLongContextTier: params.useLongContextTier,
    });
    const maxPerDay = res.costPerRequest > 0 ? Math.floor(dailyBudget / res.costPerRequest) : 0;
    const maxPerMonth =
      res.costPerRequest > 0 ? Math.floor(budget / res.costPerRequest) : 0;
    return {
      model,
      costPerRequest: res.costPerRequest,
      maxRequestsPerDay: maxPerDay,
      maxRequestsPerMonth: maxPerMonth,
    };
  });

  list.sort((a, b) => a.costPerRequest - b.costPerRequest);
  const minCost = list[0]?.costPerRequest ?? 0;

  return list.map((item) => ({
    ...item,
    isCheapest: list.length > 0 && Math.abs(item.costPerRequest - minCost) <= 1e-12,
  }));
}
