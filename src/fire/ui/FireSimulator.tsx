"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { LOCALES, type LocaleCode } from "@/i18n/translations";
import {
  DEFAULT_FIRE_INPUT,
  FIRE_PRESETS,
  sanitizeFireInput,
  validateFireInput,
  type DisplayBasis,
  type FireInput,
  type FirePresetId,
} from "../engine/types";
import { calculateFireNumbers } from "../engine/fireNumbers";
import { runDeterministicProjection } from "../engine/projection";
import {
  buildFireCsvExport,
  deserializeFireFromQuery,
  ensureRandomMatrix,
  runMonteCarloSync,
  serializeFireToQuery,
  type MonteCarloResult,
} from "../engine/montecarlo";
import { randomSeed, type RandomMatrix } from "../engine/prng";
import { computeHorizonComparison } from "../engine/solvers";
import { generateFireInsights } from "../engine/insights";
import { getFireBundle } from "../i18n";
import { FanChart } from "../charts/FanChart";
import { Gauge } from "../charts/Gauge";
import { RuinCurve } from "../charts/RuinCurve";
import { Histogram } from "../charts/Histogram";
import { StackedArea } from "../charts/StackedArea";
import { formatFullCurrency } from "../charts/svg";
import { InputsPanel } from "./InputsPanel";
import { ResultsSummary } from "./ResultsSummary";
import { WhatIfPanel } from "./WhatIfPanel";
import { ScenarioCompare } from "./ScenarioCompare";
import { InsightsPanel } from "./InsightsPanel";

type ActiveTab = "overview" | "charts" | "whatIf" | "compare" | "insights";

export function FireSimulator({ locale }: { locale: LocaleCode }) {
  const copy = useMemo(() => getFireBundle(locale), [locale]);
  const meta = LOCALES[locale];
  const isRtl = meta.dir === "rtl";

  const [inputA, setInputA] = useState<FireInput>(() => ({
    ...DEFAULT_FIRE_INPUT,
    currency: meta.defaultCurrency || "USD",
  }));
  const [inputB, setInputB] = useState<FireInput>(() => ({
    ...DEFAULT_FIRE_INPUT,
    currency: meta.defaultCurrency || "USD",
    monthlyContribution: DEFAULT_FIRE_INPUT.monthlyContribution + 500,
    retirementAge: DEFAULT_FIRE_INPUT.retirementAge - 2,
  }));
  const [basis, setBasis] = useState<DisplayBasis>("real");
  const [tab, setTab] = useState<ActiveTab>("overview");
  const [copied, setCopied] = useState(false);

  const matrixRef = useRef<RandomMatrix | null>(null);

  // Hydrate shareable URL query params once on client mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!window.location.search) return;
    const patch = deserializeFireFromQuery(window.location.search);
    if (Object.keys(patch).length > 0) {
      setInputA((prev) => sanitizeFireInput({ ...prev, ...patch }));
    }
  }, []);

  const safeA = useMemo(() => sanitizeFireInput(inputA), [inputA]);
  const safeB = useMemo(() => sanitizeFireInput(inputB), [inputB]);
  const issues = useMemo(() => validateFireInput(safeA), [safeA]);
  const hasErrors = issues.some((i) => i.severity === "error");

  const fire = useMemo(() => calculateFireNumbers(safeA), [safeA]);
  const det = useMemo(() => runDeterministicProjection(safeA), [safeA]);

  // Keep Common Random Numbers matrix cached across slider moves
  const yearsNeeded = Math.max(10, Math.floor(safeA.planningAge - safeA.currentAge) + 2);
  const mc: MonteCarloResult = useMemo(() => {
    matrixRef.current = ensureRandomMatrix(
      matrixRef.current,
      safeA.seed,
      safeA.iterations,
      yearsNeeded
    );
    return runMonteCarloSync(safeA, matrixRef.current);
  }, [safeA, yearsNeeded]);

  const horizons = useMemo(
    () => computeHorizonComparison(safeA, matrixRef.current),
    [safeA]
  );

  const insights = useMemo(() => generateFireInsights(safeA, fire, mc), [safeA, fire, mc]);

  const updateA = useCallback((patch: Partial<FireInput>) => {
    setInputA((prev) => ({ ...prev, ...patch }));
  }, []);

  const updateB = useCallback((patch: Partial<FireInput>) => {
    setInputB((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleRerun = () => {
    matrixRef.current = null;
    updateA({ seed: randomSeed() });
  };

  const handleExportCsv = () => {
    const csv = buildFireCsvExport(safeA, safeB, mc, det.rows);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    a.href = url;
    a.download = `functivo-fire-simulator-${stamp}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopyShareLink = async () => {
    if (typeof window === "undefined") return;
    const qs = serializeFireToQuery(safeA);
    const shareUrl = `${window.location.origin}${window.location.pathname}?${qs}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const fmt = (v: number) => formatFullCurrency(v, safeA.currency, meta.intlTag);
  const presetIds: FirePresetId[] = ["lean", "regular", "fat", "coast", "barista", "lateStarter", "couple"];

  return (
    <div dir={isRtl ? "rtl" : "ltr"} className="space-y-4">
      {/* Presets & Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-[#08111a]/85">
        <div className="flex flex-wrap gap-1.5">
          {presetIds.map((pid) => (
            <button
              key={pid}
              type="button"
              onClick={() => updateA({ ...FIRE_PRESETS[pid] })}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-amber-400"
            >
              {copy.presets[pid]}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex overflow-hidden rounded-lg border border-slate-300 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setBasis("real")}
              className={`px-2.5 py-1 text-[11px] font-bold ${
                basis === "real" ? "bg-amber-500 text-slate-950" : "bg-white text-slate-600 dark:bg-[#08111a] dark:text-slate-300"
              }`}
            >
              {copy.basis.real}
            </button>
            <button
              type="button"
              onClick={() => setBasis("nominal")}
              className={`px-2.5 py-1 text-[11px] font-bold ${
                basis === "nominal" ? "bg-amber-500 text-slate-950" : "bg-white text-slate-600 dark:bg-[#08111a] dark:text-slate-300"
              }`}
            >
              {copy.basis.nominal}
            </button>
          </div>
          <button
            type="button"
            onClick={handleExportCsv}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-emerald-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
          >
            {copy.labels.exportCsv}
          </button>
          <button
            type="button"
            onClick={handleCopyShareLink}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-sky-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
          >
            {copied ? copy.labels.copied : copy.labels.copyShareLink}
          </button>
          <button
            type="button"
            onClick={() => setInputA({ ...DEFAULT_FIRE_INPUT, currency: meta.defaultCurrency || "USD" })}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-300"
          >
            {copy.labels.resetDefaults}
          </button>
        </div>
      </div>

      {/* Sticky Summary Bar */}
      <div className="sticky top-14 z-20 grid grid-cols-3 gap-2 rounded-xl border border-amber-400/40 bg-white/95 p-3 shadow-sm backdrop-blur dark:border-amber-500/30 dark:bg-[#08111a]/95">
        <div>
          <div className="text-[10px] font-semibold uppercase text-slate-500 dark:text-slate-400">{copy.outputs.fireReal}</div>
          <div className="text-base font-extrabold tabular-nums text-slate-950 dark:text-white sm:text-lg">
            <bdi dir="ltr">{fmt(basis === "real" ? fire.fireReal : fire.fireNominal)}</bdi>
          </div>
        </div>
        <div>
          <div className="text-[10px] font-semibold uppercase text-slate-500 dark:text-slate-400">{copy.outputs.fiAge}</div>
          <div className="text-base font-extrabold tabular-nums text-slate-950 dark:text-white sm:text-lg">
            <bdi dir="ltr">{det.fiAge !== null ? det.fiAge.toFixed(1) : "—"}</bdi>
          </div>
        </div>
        <div>
          <div className="text-[10px] font-semibold uppercase text-slate-500 dark:text-slate-400">{copy.outputs.successRate}</div>
          <div className={`text-base font-extrabold tabular-nums sm:text-lg ${
            mc.successRatePct >= safeA.successGreenPct
              ? "text-emerald-600 dark:text-emerald-400"
              : mc.successRatePct >= safeA.successAmberPct
                ? "text-amber-600 dark:text-amber-400"
                : "text-rose-600 dark:text-rose-400"
          }`}>
            <bdi dir="ltr">{mc.successRatePct.toFixed(1)}%</bdi>
            <span className="ms-1 text-[10px] font-medium text-slate-500 dark:text-slate-400">
              <bdi dir="ltr">±{mc.samplingErrorPct.toFixed(1)}%</bdi>
            </span>
          </div>
        </div>
      </div>

      {/* Validation Warnings/Errors */}
      {issues.length > 0 && (
        <div className="space-y-1.5">
          {issues.map((issue) => (
            <div
              key={issue.code}
              className={`rounded-lg border px-3 py-2 text-xs font-medium ${
                issue.severity === "error"
                  ? "border-rose-500/50 bg-rose-500/10 text-rose-800 dark:text-rose-200"
                  : "border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-200"
              }`}
            >
              {copy.warnings[issue.code] ?? issue.code}
            </div>
          ))}
        </div>
      )}

      {/* Main Split Layout */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[340px_1fr]">
        <aside>
          <InputsPanel
            input={inputA}
            onChange={updateA}
            onRerun={handleRerun}
            onRandomSeed={handleRerun}
            copy={copy}
          />
        </aside>

        <section className="space-y-4">
          {/* Tabs */}
          <div className="flex flex-wrap gap-1.5 border-b border-slate-200 pb-2 dark:border-slate-800">
            {(["overview", "charts", "whatIf", "compare", "insights"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  tab === t
                    ? "bg-amber-500 text-slate-950"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-700"
                }`}
              >
                {copy.tabs[t]}
              </button>
            ))}
          </div>

          {!hasErrors && tab === "overview" && (
            <div className="space-y-4">
              <FanChart
                trajectory={mc.trajectory}
                detRows={det.rows}
                worst5Paths={mc.worst5Paths}
                fireTarget={basis === "real" ? fire.fireReal : fire.fireNominal}
                retirementAge={safeA.retirementAge}
                basis={basis}
                currency={safeA.currency}
                intlTag={meta.intlTag}
                copy={copy}
              />
              <ResultsSummary
                fire={fire}
                det={det}
                mc={mc}
                horizons={horizons}
                basis={basis}
                currency={safeA.currency}
                intlTag={meta.intlTag}
                copy={copy}
              />
            </div>
          )}

          {!hasErrors && tab === "charts" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Gauge
                  successRatePct={mc.successRatePct}
                  samplingErrorPct={mc.samplingErrorPct}
                  greenThreshold={safeA.successGreenPct}
                  amberThreshold={safeA.successAmberPct}
                  copy={copy}
                />
                <RuinCurve trajectory={mc.trajectory} copy={copy} />
              </div>
              <FanChart
                trajectory={mc.trajectory}
                detRows={det.rows}
                worst5Paths={mc.worst5Paths}
                fireTarget={basis === "real" ? fire.fireReal : fire.fireNominal}
                retirementAge={safeA.retirementAge}
                basis={basis}
                currency={safeA.currency}
                intlTag={meta.intlTag}
                copy={copy}
              />
              <Histogram bins={mc.histogram} currency={safeA.currency} intlTag={meta.intlTag} copy={copy} />
              <StackedArea detRows={det.rows} initialPortfolio={safeA.portfolio} currency={safeA.currency} intlTag={meta.intlTag} copy={copy} />
            </div>
          )}

          {!hasErrors && tab === "whatIf" && (
            <WhatIfPanel
              input={safeA}
              onChange={updateA}
              matrix={matrixRef.current}
              currency={safeA.currency}
              intlTag={meta.intlTag}
              copy={copy}
            />
          )}

          {!hasErrors && tab === "compare" && (
            <ScenarioCompare
              inputA={safeA}
              inputB={safeB}
              onChangeB={updateB}
              onCopyAToB={() => setInputB({ ...safeA })}
              onResetB={() =>
                setInputB({
                  ...DEFAULT_FIRE_INPUT,
                  currency: safeA.currency,
                  monthlyContribution: DEFAULT_FIRE_INPUT.monthlyContribution + 500,
                })
              }
              matrix={matrixRef.current}
              intlTag={meta.intlTag}
              copy={copy}
            />
          )}

          {!hasErrors && tab === "insights" && (
            <InsightsPanel
              insights={insights}
              currency={safeA.currency}
              intlTag={meta.intlTag}
              copy={copy}
            />
          )}

          {/* Privacy & Educational Disclaimer */}
          <div className="space-y-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-[11px] leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-400">
            <p className="font-semibold text-slate-700 dark:text-slate-300">{copy.privacyNote}</p>
            <p>{copy.disclaimer}</p>
          </div>
        </section>
      </div>
    </div>
  );
}
