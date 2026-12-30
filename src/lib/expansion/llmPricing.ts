/**
 * Centralized LLM API pricing table (USD per 1M tokens).
 * No prices are hardcoded in UI components — edit or extend models here only.
 *
 * Official pricing documentation references (verify periodically as rates change):
 * - OpenAI:    https://openai.com/api/pricing/
 * - Anthropic: https://www.anthropic.com/pricing#api
 * - Google:    https://ai.google.dev/gemini-api/docs/pricing
 */

export const LLM_PRICING_LAST_UPDATED = "2025-05-01";

export type LlmProviderId = "openai" | "anthropic" | "google" | "custom";
export type AiTokenTab = "cost" | "compare" | "estimator" | "chat" | "budget";
export type AiSubroutePreset = "gpt" | "claude" | "gemini" | "token-counter-estimator";

export interface LlmModelPricing {
  id: string;
  provider: LlmProviderId;
  name: string;
  inputPer1M: number;
  cachedInputPer1M: number;
  outputPer1M: number;
  batchMultiplier: number; // e.g., 0.5 = 50% discount for Batch API
  contextWindow: number;
  longContextThreshold?: number; // tokens threshold where higher pricing starts
  longContextInputPer1M?: number;
  longContextOutputPer1M?: number;
  verified: boolean; // false if estimate/unconfirmed against live billing sheet
  noteKey: string;
}

export const LLM_MODELS: readonly LlmModelPricing[] = [
  // OpenAI (reference: https://openai.com/api/pricing/)
  {
    id: "gpt-4.1",
    provider: "openai",
    name: "GPT-4.1",
    inputPer1M: 2.0,
    cachedInputPer1M: 0.5,
    outputPer1M: 8.0,
    batchMultiplier: 0.5,
    contextWindow: 1047576,
    verified: true,
    noteKey: "flagship",
  },
  {
    id: "gpt-4.1-mini",
    provider: "openai",
    name: "GPT-4.1 mini",
    inputPer1M: 0.4,
    cachedInputPer1M: 0.1,
    outputPer1M: 1.6,
    batchMultiplier: 0.5,
    contextWindow: 1047576,
    verified: true,
    noteKey: "balanced",
  },
  {
    id: "gpt-4.1-nano",
    provider: "openai",
    name: "GPT-4.1 nano",
    inputPer1M: 0.1,
    cachedInputPer1M: 0.025,
    outputPer1M: 0.4,
    batchMultiplier: 0.5,
    contextWindow: 1047576,
    verified: true,
    noteKey: "budget",
  },
  {
    id: "gpt-4o",
    provider: "openai",
    name: "GPT-4o",
    inputPer1M: 2.5,
    cachedInputPer1M: 1.25,
    outputPer1M: 10.0,
    batchMultiplier: 0.5,
    contextWindow: 128000,
    verified: true,
    noteKey: "flagship",
  },
  {
    id: "gpt-4o-mini",
    provider: "openai",
    name: "GPT-4o mini",
    inputPer1M: 0.15,
    cachedInputPer1M: 0.075,
    outputPer1M: 0.6,
    batchMultiplier: 0.5,
    contextWindow: 128000,
    verified: true,
    noteKey: "budget",
  },
  {
    id: "o3-mini",
    provider: "openai",
    name: "o3-mini",
    inputPer1M: 1.1,
    cachedInputPer1M: 0.55,
    outputPer1M: 4.4,
    batchMultiplier: 0.5,
    contextWindow: 200000,
    verified: true,
    noteKey: "reasoning",
  },

  // Anthropic (reference: https://www.anthropic.com/pricing#api)
  {
    id: "claude-sonnet-4",
    provider: "anthropic",
    name: "Claude Sonnet 4",
    inputPer1M: 3.0,
    cachedInputPer1M: 0.3,
    outputPer1M: 15.0,
    batchMultiplier: 0.5,
    contextWindow: 200000,
    longContextThreshold: 200000,
    longContextInputPer1M: 6.0,
    longContextOutputPer1M: 22.5,
    verified: false,
    noteKey: "flagship",
  },
  {
    id: "claude-3.7-sonnet",
    provider: "anthropic",
    name: "Claude 3.7 Sonnet",
    inputPer1M: 3.0,
    cachedInputPer1M: 0.3,
    outputPer1M: 15.0,
    batchMultiplier: 0.5,
    contextWindow: 200000,
    verified: true,
    noteKey: "balanced",
  },
  {
    id: "claude-3.5-haiku",
    provider: "anthropic",
    name: "Claude 3.5 Haiku",
    inputPer1M: 0.8,
    cachedInputPer1M: 0.08,
    outputPer1M: 4.0,
    batchMultiplier: 0.5,
    contextWindow: 200000,
    verified: true,
    noteKey: "budget",
  },
  {
    id: "claude-opus-4",
    provider: "anthropic",
    name: "Claude Opus 4",
    inputPer1M: 15.0,
    cachedInputPer1M: 1.5,
    outputPer1M: 75.0,
    batchMultiplier: 0.5,
    contextWindow: 200000,
    verified: false,
    noteKey: "reasoning",
  },

  // Google Gemini (reference: https://ai.google.dev/gemini-api/docs/pricing)
  {
    id: "gemini-2.5-pro",
    provider: "google",
    name: "Gemini 2.5 Pro",
    inputPer1M: 1.25,
    cachedInputPer1M: 0.3125,
    outputPer1M: 10.0,
    batchMultiplier: 0.5,
    contextWindow: 1048576,
    longContextThreshold: 200000,
    longContextInputPer1M: 2.5,
    longContextOutputPer1M: 15.0,
    verified: true,
    noteKey: "reasoning",
  },
  {
    id: "gemini-2.5-flash",
    provider: "google",
    name: "Gemini 2.5 Flash",
    inputPer1M: 0.15,
    cachedInputPer1M: 0.0375,
    outputPer1M: 0.6,
    batchMultiplier: 0.5,
    contextWindow: 1048576,
    verified: true,
    noteKey: "balanced",
  },
  {
    id: "gemini-2.0-flash",
    provider: "google",
    name: "Gemini 2.0 Flash",
    inputPer1M: 0.1,
    cachedInputPer1M: 0.025,
    outputPer1M: 0.4,
    batchMultiplier: 0.5,
    contextWindow: 1048576,
    verified: true,
    noteKey: "budget",
  },
  {
    id: "gemini-1.5-pro",
    provider: "google",
    name: "Gemini 1.5 Pro",
    inputPer1M: 1.25,
    cachedInputPer1M: 0.3125,
    outputPer1M: 5.0,
    batchMultiplier: 0.5,
    contextWindow: 2097152,
    longContextThreshold: 128000,
    longContextInputPer1M: 2.5,
    longContextOutputPer1M: 10.0,
    verified: true,
    noteKey: "flagship",
  },
];

export const DEFAULT_CUSTOM_MODEL: LlmModelPricing = {
  id: "custom-model",
  provider: "custom",
  name: "Custom model",
  inputPer1M: 0.15,
  cachedInputPer1M: 0.075,
  outputPer1M: 0.6,
  batchMultiplier: 0.5,
  contextWindow: 128000,
  verified: true,
  noteKey: "custom",
};

/** Approximate characters per token by language/script for client-only estimator. */
export const CHARS_PER_TOKEN_BY_LANG: Record<string, number> = {
  en: 4.0,
  es: 3.8,
  fr: 3.8,
  de: 3.6,
  it: 3.8,
  pt: 3.8,
  id: 3.9,
  tr: 3.5,
  ru: 2.8,
  ar: 2.6,
  ur: 2.5,
  hi: 2.2,
  bn: 2.2,
  zh: 1.6,
  ja: 1.5,
  ko: 1.9,
  code: 3.4,
};

export interface AiScenarioPreset {
  id: "chatbot" | "summarizer" | "codingAssistant";
  inputTokens: number;
  outputTokens: number;
  requestsPerDay: number;
  cachedPct: number;
  turns: number;
  systemTokens: number;
}

export const AI_SCENARIO_PRESETS: readonly AiScenarioPreset[] = [
  {
    id: "chatbot",
    inputTokens: 1800,
    outputTokens: 450,
    requestsPerDay: 5000,
    cachedPct: 35,
    turns: 8,
    systemTokens: 600,
  },
  {
    id: "summarizer",
    inputTokens: 12000,
    outputTokens: 600,
    requestsPerDay: 800,
    cachedPct: 10,
    turns: 1,
    systemTokens: 300,
  },
  {
    id: "codingAssistant",
    inputTokens: 6500,
    outputTokens: 1200,
    requestsPerDay: 2000,
    cachedPct: 50,
    turns: 12,
    systemTokens: 1500,
  },
];

export const AI_SUBROUTES: readonly AiSubroutePreset[] = [
  "gpt",
  "claude",
  "gemini",
  "token-counter-estimator",
];

export function resolveAiSubroute(preset: string): AiSubroutePreset | undefined {
  if ((AI_SUBROUTES as readonly string[]).includes(preset)) {
    return preset as AiSubroutePreset;
  }
  return undefined;
}

export function getModelById(id: string): LlmModelPricing | undefined {
  if (id === DEFAULT_CUSTOM_MODEL.id) return DEFAULT_CUSTOM_MODEL;
  return LLM_MODELS.find((m) => m.id === id);
}

export function getModelsByProvider(provider: LlmProviderId): LlmModelPricing[] {
  if (provider === "custom") return [DEFAULT_CUSTOM_MODEL];
  return LLM_MODELS.filter((m) => m.provider === provider);
}
