"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CalculatorShell } from "@/components/viral/CalculatorShell";
import { SegmentedControl } from "@/components/viral/SegmentedControl";
import { NumberField } from "@/components/viral/NumberField";
import { ResultCard } from "@/components/viral/ResultCard";
import { DataTable, type DataTableColumn } from "@/components/viral/DataTable";
import { SimpleChart } from "@/components/viral/SimpleChart";
import { ShareButton } from "@/components/viral/ShareButton";
import { LOCALES, type LocaleCode } from "@/i18n/translations";
import { getExpansionPhase1Bundle } from "@/i18n/expansion/phase1";
import {
  AI_SCENARIO_PRESETS,
  AI_SUBROUTES,
  CHARS_PER_TOKEN_BY_LANG,
  DEFAULT_CUSTOM_MODEL,
  LLM_MODELS,
  LLM_PRICING_LAST_UPDATED,
  type AiTokenTab,
  type LlmModelPricing,
  type LlmProviderId,
} from "@/lib/expansion/llmPricing";
import {
  calculateAiTokenCost,
  calculateChatRagPlan,
  compareLlmModels,
  estimateTokensClientOnly,
  solveMonthlyBudget,
  type BudgetRecommendation,
  type ChatTurnRow,
  type ModelComparisonRow,
} from "@/lib/expansion/aiTokenCostMath";

const STORAGE_KEY = "fx-ai-token-cost-v1";

interface AiTokenLlmCostEnhancedProps {
  locale: LocaleCode;
  defaultTab?: AiTokenTab;
  initialProvider?: LlmProviderId;
}

interface SavedAiState {
  provider: LlmProviderId;
  modelId: string;
  customModel: LlmModelPricing;
  inputTokens: string;
  outputTokens: string;
  requestsPerDay: string;
  cachedSharePct: string;
  useBatchApi: boolean;
  useLongContextTier: boolean;
  compareIds: string[];
  estimatorLang: string;
  systemTokens: string;
  ragTokens: string;
  userTokens: string;
  assistantTokens: string;
  turns: string;
  sessionsPerDay: string;
  monthlyBudgetUsd: string;
}

const DEFAULT_AI_STATE: SavedAiState = {
  provider: "openai",
  modelId: "gpt-4.1-mini",
  customModel: { ...DEFAULT_CUSTOM_MODEL },
  inputTokens: "2000",
  outputTokens: "500",
  requestsPerDay: "10000",
  cachedSharePct: "25",
  useBatchApi: false,
  useLongContextTier: true,
  compareIds: ["gpt-4.1-mini", "gpt-4o-mini", "claude-3.5-haiku", "gemini-2.5-flash"],
  estimatorLang: "en",
  systemTokens: "600",
  ragTokens: "800",
  userTokens: "150",
  assistantTokens: "350",
  turns: "8",
  sessionsPerDay: "500",
  monthlyBudgetUsd: "250",
};

function parseNum(v: string, fallback = 0): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function fmtUsd(value: number, decimals?: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  const d =
    decimals !== undefined
      ? decimals
      : safe === 0
      ? 2
      : safe < 0.01
      ? 6
      : safe < 1
      ? 4
      : 2;
  return `$${safe.toLocaleString("en-US", {
    minimumFractionDigits: Math.min(2, d),
    maximumFractionDigits: d,
  })}`;
}

export function AiTokenLlmCostEnhanced({
  locale,
  defaultTab = "cost",
  initialProvider,
}: AiTokenLlmCostEnhancedProps) {
  const dir = LOCALES[locale].dir;
  const bundle = getExpansionPhase1Bundle(locale);
  const copy = bundle.aiTokenCost;

  const [tab, setTab] = useState<AiTokenTab>(defaultTab);
  // Pasted estimator text is intentionally kept OUTSIDE SavedAiState & NEVER placed in localStorage or share URL!
  const [sampleText, setSampleText] = useState<string>("");

  const [state, setState] = useState<SavedAiState>(() => {
    if (initialProvider && initialProvider !== "custom") {
      const firstModel = LLM_MODELS.find((m) => m.provider === initialProvider);
      return {
        ...DEFAULT_AI_STATE,
        provider: initialProvider,
        modelId: firstModel?.id ?? DEFAULT_AI_STATE.modelId,
      };
    }
    return DEFAULT_AI_STATE;
  });

  useEffect(() => {
    setTab(defaultTab);
  }, [defaultTab]);

  // Load saved config or inputs-only share query param
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const encoded = params.get("cfg");
      if (encoded) {
        const parsed = JSON.parse(decodeURIComponent(encoded)) as Partial<SavedAiState>;
        if (parsed && typeof parsed === "object") {
          setState((prev) => ({
            ...prev,
            ...parsed,
            customModel: parsed.customModel
              ? { ...prev.customModel, ...parsed.customModel }
              : prev.customModel,
          }));
          return;
        }
      }
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as Partial<SavedAiState>;
        if (saved && typeof saved === "object") {
          setState((prev) => ({
            ...prev,
            ...saved,
            customModel: saved.customModel
              ? { ...prev.customModel, ...saved.customModel }
              : prev.customModel,
          }));
        }
      }
    } catch {
      // ignore corrupted storage
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  const updateField = <K extends keyof SavedAiState>(key: K, value: SavedAiState[K]) => {
    setState((prev) => ({ ...prev, [key]: value }));
  };

  const updateCustom = (patch: Partial<LlmModelPricing>) => {
    setState((prev) => ({
      ...prev,
      customModel: { ...prev.customModel, ...patch },
    }));
  };

  const allModels = useMemo<LlmModelPricing[]>(
    () => [...LLM_MODELS, state.customModel],
    [state.customModel]
  );

  const providerModels = useMemo(
    () =>
      state.provider === "custom"
        ? [state.customModel]
        : LLM_MODELS.filter((m) => m.provider === state.provider),
    [state.provider, state.customModel]
  );

  const selectedModel = useMemo(
    () => allModels.find((m) => m.id === state.modelId) ?? providerModels[0] ?? LLM_MODELS[0],
    [allModels, state.modelId, providerModels]
  );

  const handleProviderChange = (provider: LlmProviderId) => {
    const nextModel =
      provider === "custom"
        ? state.customModel
        : LLM_MODELS.find((m) => m.provider === provider) ?? LLM_MODELS[0];
    setState((prev) => ({
      ...prev,
      provider,
      modelId: nextModel.id,
    }));
  };

  const applyScenario = (id: "chatbot" | "summarizer" | "codingAssistant") => {
    const preset = AI_SCENARIO_PRESETS.find((p) => p.id === id);
    if (!preset) return;
    setState((prev) => ({
      ...prev,
      inputTokens: String(preset.inputTokens),
      outputTokens: String(preset.outputTokens),
      requestsPerDay: String(preset.requestsPerDay),
      cachedSharePct: String(preset.cachedPct),
      turns: String(preset.turns),
      systemTokens: String(preset.systemTokens),
    }));
  };

  const resetAll = () => {
    setState(DEFAULT_AI_STATE);
    setSampleText("");
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const sharedInput = useMemo(
    () => ({
      inputTokens: parseNum(state.inputTokens, 2000),
      outputTokens: parseNum(state.outputTokens, 500),
      requestsPerDay: parseNum(state.requestsPerDay, 10000),
      cachedSharePct: parseNum(state.cachedSharePct, 0),
      useBatchApi: state.useBatchApi,
      useLongContextTier: state.useLongContextTier,
    }),
    [state]
  );

  const primaryResult = useMemo(
    () => calculateAiTokenCost({ ...sharedInput, model: selectedModel }),
    [sharedInput, selectedModel]
  );

  const compareRows = useMemo(() => {
    const chosen = state.compareIds
      .map((id) => allModels.find((m) => m.id === id))
      .filter((m): m is LlmModelPricing => Boolean(m));
    return compareLlmModels(chosen.length > 0 ? chosen : [selectedModel], sharedInput);
  }, [state.compareIds, allModels, selectedModel, sharedInput]);

  const tokenEstimate = useMemo(
    () => estimateTokensClientOnly(sampleText, state.estimatorLang),
    [sampleText, state.estimatorLang]
  );

  const chatPlan = useMemo(
    () =>
      calculateChatRagPlan({
        model: selectedModel,
        systemTokens: parseNum(state.systemTokens, 600),
        ragTokensPerTurn: parseNum(state.ragTokens, 800),
        userTokensPerTurn: parseNum(state.userTokens, 150),
        assistantTokensPerTurn: parseNum(state.assistantTokens, 350),
        turns: parseNum(state.turns, 8),
        sessionsPerDay: parseNum(state.sessionsPerDay, 500),
        cachedSharePct: parseNum(state.cachedSharePct, 0),
        useBatchApi: state.useBatchApi,
        useLongContextTier: state.useLongContextTier,
      }),
    [selectedModel, state]
  );

  const budgetRows = useMemo(
    () =>
      solveMonthlyBudget({
        monthlyBudgetUsd: parseNum(state.monthlyBudgetUsd, 250),
        models: allModels,
        inputTokens: parseNum(state.inputTokens, 2000),
        outputTokens: parseNum(state.outputTokens, 500),
        cachedSharePct: parseNum(state.cachedSharePct, 0),
        useBatchApi: state.useBatchApi,
        useLongContextTier: state.useLongContextTier,
      }),
    [allModels, state]
  );

  const toggleCompareModel = (id: string) => {
    setState((prev) => {
      if (prev.compareIds.includes(id)) {
        if (prev.compareIds.length === 1) return prev;
        return { ...prev, compareIds: prev.compareIds.filter((x) => x !== id) };
      }
      if (prev.compareIds.length >= 4) {
        return { ...prev, compareIds: [...prev.compareIds.slice(1), id] };
      }
      return { ...prev, compareIds: [...prev.compareIds, id] };
    });
  };

  // Inputs-only share URL (strictly excludes sampleText!)
  const getShareUrl = () => {
    if (typeof window === "undefined") return "";
    const url = new URL(window.location.href);
    url.searchParams.set("cfg", encodeURIComponent(JSON.stringify(state)));
    return url.toString();
  };

  const tabOptions: Array<{ value: AiTokenTab; label: string }> = [
    { value: "cost", label: copy.tabs.cost },
    { value: "compare", label: copy.tabs.compare },
    { value: "estimator", label: copy.tabs.estimator },
    { value: "chat", label: copy.tabs.chat },
    { value: "budget", label: copy.tabs.budget },
  ];

  const compareColumns: DataTableColumn<ModelComparisonRow>[] = [
    {
      key: "model",
      header: copy.labels.modelCol,
      sortValue: (r) => r.model.name,
      csvValue: (r) => r.model.name,
      render: (r) => (
        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-900 dark:text-white">{r.model.name}</span>
          {r.isCheapest && (
            <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
              {copy.labels.cheapestBadge}
            </span>
          )}
          {!r.model.verified && (
            <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 dark:text-amber-300">
              {copy.unverifiedLabel}
            </span>
          )}
        </div>
      ),
    },
    {
      key: "req",
      header: copy.labels.costPerRequest,
      align: "end",
      sortValue: (r) => r.result.costPerRequest,
      csvValue: (r) => r.result.costPerRequest.toFixed(6),
      render: (r) => <bdi dir="ltr" className="tabular-nums">{fmtUsd(r.result.costPerRequest)}</bdi>,
    },
    {
      key: "monthly",
      header: copy.labels.monthlyCost,
      align: "end",
      sortValue: (r) => r.result.monthlyTotalCost,
      csvValue: (r) => r.result.monthlyTotalCost.toFixed(2),
      render: (r) => (
        <bdi dir="ltr" className="font-bold tabular-nums text-amber-700 dark:text-amber-300">
          {fmtUsd(r.result.monthlyTotalCost, 2)}
        </bdi>
      ),
    },
    {
      key: "diff",
      header: copy.labels.diffLabel,
      align: "end",
      sortValue: (r) => r.diffFromCheapestPct,
      csvValue: (r) => `${r.diffFromCheapestPct.toFixed(1)}%`,
      render: (r) => (
        <bdi dir="ltr" className="tabular-nums">
          {r.isCheapest ? "0%" : `+${r.diffFromCheapestPct.toFixed(1)}%`}
        </bdi>
      ),
    },
  ];

  const chatColumns: DataTableColumn<ChatTurnRow>[] = [
    {
      key: "turn",
      header: copy.labels.turnCol,
      sortValue: (r) => r.turn,
      csvValue: (r) => r.turn,
      render: (r) => <bdi dir="ltr" className="font-semibold">{r.turn}</bdi>,
    },
    {
      key: "in",
      header: copy.labels.inputTokens,
      align: "end",
      sortValue: (r) => r.inputTokens,
      csvValue: (r) => r.inputTokens,
      render: (r) => <bdi dir="ltr" className="tabular-nums">{r.inputTokens.toLocaleString("en-US")}</bdi>,
    },
    {
      key: "out",
      header: copy.labels.outputTokens,
      align: "end",
      sortValue: (r) => r.outputTokens,
      csvValue: (r) => r.outputTokens,
      render: (r) => <bdi dir="ltr" className="tabular-nums">{r.outputTokens.toLocaleString("en-US")}</bdi>,
    },
    {
      key: "cost",
      header: copy.labels.costPerRequest,
      align: "end",
      sortValue: (r) => r.costUsd,
      csvValue: (r) => r.costUsd.toFixed(6),
      render: (r) => <bdi dir="ltr" className="tabular-nums">{fmtUsd(r.costUsd)}</bdi>,
    },
    {
      key: "cum",
      header: copy.labels.totalConvoCost,
      align: "end",
      sortValue: (r) => r.cumulativeUsd,
      csvValue: (r) => r.cumulativeUsd.toFixed(6),
      render: (r) => <bdi dir="ltr" className="font-bold tabular-nums">{fmtUsd(r.cumulativeUsd)}</bdi>,
    },
  ];

  const budgetColumns: DataTableColumn<BudgetRecommendation>[] = [
    {
      key: "model",
      header: copy.labels.modelCol,
      sortValue: (r) => r.model.name,
      csvValue: (r) => r.model.name,
      render: (r) => (
        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-900 dark:text-white">{r.model.name}</span>
          {r.isCheapest && (
            <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
              {copy.labels.cheapestBadge}
            </span>
          )}
        </div>
      ),
    },
    {
      key: "req",
      header: copy.labels.costPerRequest,
      align: "end",
      sortValue: (r) => r.costPerRequest,
      csvValue: (r) => r.costPerRequest.toFixed(6),
      render: (r) => <bdi dir="ltr" className="tabular-nums">{fmtUsd(r.costPerRequest)}</bdi>,
    },
    {
      key: "maxDay",
      header: copy.labels.maxReqDay,
      align: "end",
      sortValue: (r) => r.maxRequestsPerDay,
      csvValue: (r) => r.maxRequestsPerDay,
      render: (r) => (
        <bdi dir="ltr" className="font-bold tabular-nums text-amber-700 dark:text-amber-300">
          {r.maxRequestsPerDay.toLocaleString("en-US")}
        </bdi>
      ),
    },
    {
      key: "maxMo",
      header: copy.labels.maxReqMonth,
      align: "end",
      sortValue: (r) => r.maxRequestsPerMonth,
      csvValue: (r) => r.maxRequestsPerMonth,
      render: (r) => (
        <bdi dir="ltr" className="tabular-nums">{r.maxRequestsPerMonth.toLocaleString("en-US")}</bdi>
      ),
    },
  ];

  const maxCompareMonthly = Math.max(1e-9, ...compareRows.map((r) => r.result.monthlyTotalCost));

  const inputsPanel = (
    <div className="space-y-4">
      <SegmentedControl<AiTokenTab>
        options={tabOptions}
        value={tab}
        onChange={setTab}
        ariaLabel={copy.heading}
        compact
      />

      {/* Quick workload scenarios */}
      <div className="flex flex-wrap gap-1.5">
        {AI_SCENARIO_PRESETS.map((sc) => (
          <button
            key={sc.id}
            type="button"
            onClick={() => applyScenario(sc.id)}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-300 dark:hover:border-amber-400 dark:hover:text-amber-300"
          >
            {copy.scenarios[sc.id]}
          </button>
        ))}
      </div>

      {/* Provider & Model */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
            {copy.labels.provider}
          </label>
          <select
            value={state.provider}
            onChange={(e) => handleProviderChange(e.target.value as LlmProviderId)}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
          >
            <option value="openai">{copy.providers.openai}</option>
            <option value="anthropic">{copy.providers.anthropic}</option>
            <option value="google">{copy.providers.google}</option>
            <option value="custom">{copy.providers.custom}</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
            {copy.labels.model}
          </label>
          <select
            value={selectedModel.id}
            onChange={(e) => updateField("modelId", e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
          >
            {providerModels.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} {!m.verified ? `(${copy.unverifiedLabel})` : ""}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Custom model editable prices */}
      {state.provider === "custom" && (
        <div className="space-y-3 rounded-xl border border-amber-500/30 bg-amber-500/5 p-3.5 dark:border-amber-400/25 dark:bg-amber-500/5">
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
              {copy.labels.customName}
            </label>
            <input
              type="text"
              value={state.customModel.name}
              onChange={(e) => updateCustom({ name: e.target.value })}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <NumberField
              id="ai-cust-in"
              label={copy.labels.inputPrice}
              value={String(state.customModel.inputPer1M)}
              onChange={(v) => updateCustom({ inputPer1M: Math.max(0, parseNum(v, 0)) })}
              min={0}
              step="0.01"
              prefix="$"
            />
            <NumberField
              id="ai-cust-cache"
              label={copy.labels.cachedPrice}
              value={String(state.customModel.cachedInputPer1M)}
              onChange={(v) => updateCustom({ cachedInputPer1M: Math.max(0, parseNum(v, 0)) })}
              min={0}
              step="0.01"
              prefix="$"
            />
            <NumberField
              id="ai-cust-out"
              label={copy.labels.outputPrice}
              value={String(state.customModel.outputPer1M)}
              onChange={(v) => updateCustom({ outputPer1M: Math.max(0, parseNum(v, 0)) })}
              min={0}
              step="0.01"
              prefix="$"
            />
            <NumberField
              id="ai-cust-batch"
              label={copy.labels.batchMultiplier}
              value={String(state.customModel.batchMultiplier)}
              onChange={(v) =>
                updateCustom({ batchMultiplier: Math.min(1, Math.max(0.1, parseNum(v, 0.5))) })
              }
              min={0.1}
              max={1}
              step="0.05"
            />
          </div>
        </div>
      )}

      {/* Core token inputs */}
      {tab !== "estimator" && tab !== "chat" && (
        <div className="grid gap-3 sm:grid-cols-2">
          <NumberField
            id="ai-in-tok"
            label={copy.labels.inputTokens}
            value={state.inputTokens}
            onChange={(v) => updateField("inputTokens", v)}
            min={0}
            max={10000000}
          />
          <NumberField
            id="ai-out-tok"
            label={copy.labels.outputTokens}
            value={state.outputTokens}
            onChange={(v) => updateField("outputTokens", v)}
            min={0}
            max={10000000}
          />
          <NumberField
            id="ai-req-day"
            label={copy.labels.requestsPerDay}
            value={state.requestsPerDay}
            onChange={(v) => updateField("requestsPerDay", v)}
            min={0}
            max={1000000000}
          />
          <NumberField
            id="ai-cache-pct"
            label={copy.labels.cachedSharePct}
            value={state.cachedSharePct}
            onChange={(v) => updateField("cachedSharePct", v)}
            min={0}
            max={100}
            suffix="%"
          />
        </div>
      )}

      {/* Estimator tab inputs */}
      {tab === "estimator" && (
        <div className="space-y-3">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
              {copy.labels.estimatorLang}
            </label>
            <select
              value={state.estimatorLang}
              onChange={(e) => updateField("estimatorLang", e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
            >
              {Object.keys(CHARS_PER_TOKEN_BY_LANG).map((code) => (
                <option key={code} value={code}>
                  {code.toUpperCase()} (~{CHARS_PER_TOKEN_BY_LANG[code]} chars/token)
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
              {copy.labels.estimatorLabel}
            </label>
            <textarea
              rows={6}
              value={sampleText}
              onChange={(e) => setSampleText(e.target.value)}
              placeholder={copy.labels.estimatorPlaceholder}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-xs text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
            />
          </div>
          <p className="text-[11px] text-emerald-700 dark:text-emerald-300">{copy.privacyNote}</p>
          <button
            type="button"
            onClick={() => {
              updateField("inputTokens", String(tokenEstimate.estimatedTokens));
              setTab("cost");
            }}
            className="w-full rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 transition-colors hover:bg-amber-400"
          >
            {copy.labels.useInCalculator} ({tokenEstimate.estimatedTokens.toLocaleString("en-US")})
          </button>
        </div>
      )}

      {/* Chat / RAG inputs */}
      {tab === "chat" && (
        <div className="grid gap-3 sm:grid-cols-2">
          <NumberField
            id="ai-sys-tok"
            label={copy.labels.systemTokens}
            value={state.systemTokens}
            onChange={(v) => updateField("systemTokens", v)}
            min={0}
          />
          <NumberField
            id="ai-rag-tok"
            label={copy.labels.ragTokens}
            value={state.ragTokens}
            onChange={(v) => updateField("ragTokens", v)}
            min={0}
          />
          <NumberField
            id="ai-user-tok"
            label={copy.labels.userTokens}
            value={state.userTokens}
            onChange={(v) => updateField("userTokens", v)}
            min={0}
          />
          <NumberField
            id="ai-asst-tok"
            label={copy.labels.assistantTokens}
            value={state.assistantTokens}
            onChange={(v) => updateField("assistantTokens", v)}
            min={0}
          />
          <NumberField
            id="ai-turns"
            label={copy.labels.turns}
            value={state.turns}
            onChange={(v) => updateField("turns", v)}
            min={1}
            max={50}
          />
          <NumberField
            id="ai-sessions"
            label={copy.labels.sessionsPerDay}
            value={state.sessionsPerDay}
            onChange={(v) => updateField("sessionsPerDay", v)}
            min={0}
          />
        </div>
      )}

      {/* Budget input */}
      {tab === "budget" && (
        <NumberField
          id="ai-budget"
          label={copy.labels.monthlyBudgetUsd}
          value={state.monthlyBudgetUsd}
          onChange={(v) => updateField("monthlyBudgetUsd", v)}
          min={0}
          prefix="$"
        />
      )}

      {/* Batch & Long-context toggles */}
      <div className="flex flex-wrap gap-4 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 dark:border-slate-800 dark:bg-[#08111a]/70">
        <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
          <input
            type="checkbox"
            checked={state.useBatchApi}
            onChange={(e) => updateField("useBatchApi", e.target.checked)}
            className="h-4 w-4 rounded accent-amber-500"
          />
          {copy.labels.useBatchApi}
        </label>
        <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
          <input
            type="checkbox"
            checked={state.useLongContextTier}
            onChange={(e) => updateField("useLongContextTier", e.target.checked)}
            className="h-4 w-4 rounded accent-amber-500"
          />
          {copy.labels.useLongContext}
        </label>
      </div>

      {/* Compare selector chips */}
      {tab === "compare" && (
        <div className="space-y-2">
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {copy.labels.compareHint}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {allModels.map((m) => {
              const active = state.compareIds.includes(m.id);
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => toggleCompareModel(m.id)}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                    active
                      ? "border-amber-500 bg-amber-500/15 text-amber-800 dark:border-amber-400 dark:text-amber-200"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-400 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-300"
                  }`}
                >
                  {m.name}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );

  const resultsPanel = (
    <div className="space-y-4">
      {primaryResult.tierApplied && (
        <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-2 text-xs font-semibold text-amber-900 dark:text-amber-200">
          {copy.labels.tierActiveNotice}
        </div>
      )}

      {tab === "cost" && (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <ResultCard
              label={copy.labels.monthlyCost}
              value={fmtUsd(primaryResult.monthlyTotalCost, 2)}
              highlight
            />
            <ResultCard
              label={copy.labels.yearlyCost}
              value={fmtUsd(primaryResult.yearlyTotalCost, 2)}
              tone="sky"
            />
            <ResultCard
              label={copy.labels.costPerRequest}
              value={fmtUsd(primaryResult.costPerRequest)}
            />
            <ResultCard
              label={copy.labels.costPer1k}
              value={fmtUsd(primaryResult.costPer1kRequests, 2)}
            />
            <ResultCard
              label={copy.labels.dailyCost}
              value={fmtUsd(primaryResult.dailyCost, 2)}
            />
            <ResultCard
              label={copy.labels.cacheSavings}
              value={fmtUsd(primaryResult.monthlyCacheSavings, 2)}
              tone="emerald"
            />
          </div>

          <SimpleChart
            segments={[
              {
                label: copy.labels.inputCostShare,
                value: primaryResult.monthlyInputCost,
                displayValue: fmtUsd(primaryResult.monthlyInputCost, 2),
                color: "#0ea5e9",
              },
              {
                label: copy.labels.outputCostShare,
                value: primaryResult.monthlyOutputCost,
                displayValue: fmtUsd(primaryResult.monthlyOutputCost, 2),
                color: "#f59e0b",
              },
            ]}
            ariaLabel={copy.labels.monthlyCost}
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <ResultCard
              label={copy.labels.blendedPrice}
              value={fmtUsd(primaryResult.blendedPricePer1M, 3)}
            />
            <ResultCard
              label={copy.labels.monthlyTokens}
              value={`${(primaryResult.monthlyTokens / 1_000_000).toFixed(2)}M`}
            />
          </div>
        </>
      )}

      {tab === "compare" && (
        <div className="space-y-4">
          <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white">
              {copy.labels.compareHeading}
            </h3>
            <div className="space-y-2">
              {compareRows.map((row) => {
                const widthPct = Math.max(4, (row.result.monthlyTotalCost / maxCompareMonthly) * 100);
                return (
                  <div key={row.model.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {row.model.name}
                      </span>
                      <bdi dir="ltr" className="font-bold tabular-nums text-slate-900 dark:text-white">
                        {fmtUsd(row.result.monthlyTotalCost, 2)}
                      </bdi>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                      <div
                        className={`h-full rounded-full ${
                          row.isCheapest ? "bg-emerald-500" : "bg-amber-500"
                        }`}
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <DataTable
            caption={copy.labels.compareHeading}
            columns={compareColumns}
            rows={compareRows}
            rowKey={(r) => r.model.id}
            exportLabel={copy.exportCsvLabel}
            exportFilename="llm-model-comparison.csv"
          />
        </div>
      )}

      {tab === "estimator" && (
        <div className="grid gap-3 sm:grid-cols-2">
          <ResultCard
            label={copy.labels.estTokens}
            value={tokenEstimate.estimatedTokens.toLocaleString("en-US")}
            highlight
          />
          <ResultCard
            label={copy.labels.estRange}
            value={`${tokenEstimate.lowTokens.toLocaleString("en-US")} – ${tokenEstimate.highTokens.toLocaleString("en-US")}`}
            tone="sky"
          />
          <ResultCard
            label={copy.labels.characters}
            value={tokenEstimate.characters.toLocaleString("en-US")}
          />
          <ResultCard
            label={copy.labels.words}
            value={tokenEstimate.words.toLocaleString("en-US")}
          />
        </div>
      )}

      {tab === "chat" && (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <ResultCard
              label={copy.labels.totalConvoCost}
              value={fmtUsd(chatPlan.totalConversationCost)}
              highlight
            />
            <ResultCard
              label={copy.labels.monthlySessionsCost}
              value={fmtUsd(chatPlan.monthlyCostForSessions, 2)}
              tone="sky"
            />
          </div>
          <DataTable
            caption={copy.labels.chatHeading}
            columns={chatColumns}
            rows={chatPlan.rows}
            rowKey={(r) => String(r.turn)}
            exportLabel={copy.exportCsvLabel}
            exportFilename="chat-rag-token-growth.csv"
          />
        </div>
      )}

      {tab === "budget" && (
        <DataTable
          caption={copy.labels.budgetHeading}
          columns={budgetColumns}
          rows={budgetRows}
          rowKey={(r) => r.model.id}
          exportLabel={copy.exportCsvLabel}
          exportFilename="llm-budget-capacity.csv"
        />
      )}
    </div>
  );

  const footerSlot = (
    <div className="space-y-4">
      <div className="space-y-2">
        <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {copy.labels.subroutesHeading}
        </h3>
        <div className="flex flex-wrap gap-2">
          {AI_SUBROUTES.map((sub) => (
            <Link
              key={sub}
              href={`/${locale}/calculators/ai-token-cost/${sub}`}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-800 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
            >
              {copy.subroutes[sub].h1}
            </Link>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-amber-500/5 px-3.5 py-2.5 text-[11px] text-amber-900 dark:border-amber-400/25 dark:bg-amber-500/10 dark:text-amber-200">
        <span>{copy.disclaimer}</span>
        <span className="shrink-0 font-semibold">
          {copy.lastUpdatedLabel}: <bdi dir="ltr">{LLM_PRICING_LAST_UPDATED}</bdi>
        </span>
      </div>
    </div>
  );

  return (
    <CalculatorShell
      dir={dir}
      badge={copy.badge}
      title={copy.heading}
      subtitle={copy.subtitle}
      actions={
        <>
          <button
            type="button"
            onClick={resetAll}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-rose-400 hover:text-rose-600 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
          >
            {copy.resetLabel}
          </button>
          <ShareButton
            label={copy.shareLabel}
            copiedLabel={copy.copiedLabel}
            shareTitle={copy.heading}
            getShareUrl={getShareUrl}
          />
        </>
      }
      inputsPanel={inputsPanel}
      resultsPanel={resultsPanel}
      footerSlot={footerSlot}
    />
  );
}
