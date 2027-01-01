"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { LOCALES, type LocaleCode } from "@/i18n/translations";
import { renderRtlBidi } from "@/lib/bidi";
import {
  DEFAULT_ECOMMERCE_INPUT,
  SCENARIO_PRESETS,
  analyzeEcommerceUnitEconomics,
  buildEcommerceCsvExport,
  deserializeEcommerceFromQuery,
  sanitizeEcommerceInput,
  serializeEcommerceToQuery,
  type EcommerceInput,
} from "../engine";
import { getEcommerceBundle } from "../i18n";
import { WaterfallChart } from "../charts/WaterfallChart";
import { ProfitRoasChart } from "../charts/ProfitRoasChart";
import { CashFlowChart } from "../charts/CashFlowChart";
import { TornadoChart } from "../charts/TornadoChart";
import { DisclaimerBanner } from "./DisclaimerBanner";
import { StoreForm } from "./StoreForm";
import { ReturnsOpsForm } from "./ReturnsOpsForm";
import { AcquisitionForm } from "./AcquisitionForm";
import { KpiPanel } from "./KpiPanel";
import { GoalSolvers } from "./GoalSolvers";
import { WhatIfPanel } from "./WhatIfPanel";
import { ScenarioCompare } from "./ScenarioCompare";
import { InsightsPanel } from "./InsightsPanel";

type ActiveTab =
  | "overview"
  | "operations"
  | "acquisition"
  | "solvers"
  | "whatIf"
  | "compare"
  | "insights";

const LOCAL_STORAGE_KEY = "functivo.ecommerceScenario.v1";

export function EcommerceSimulatorPage({ locale }: { locale: LocaleCode }) {
  const copy = useMemo(() => getEcommerceBundle(locale), [locale]);
  const meta = LOCALES[locale];
  const isRtl = meta.dir === "rtl";

  const [inputA, setInputA] = useState<EcommerceInput>(() => DEFAULT_ECOMMERCE_INPUT);
  const [baselineSnapshot, setBaselineSnapshot] = useState<EcommerceInput>(
    () => DEFAULT_ECOMMERCE_INPUT
  );
  const [scenarioB, setScenarioB] = useState<EcommerceInput>(
    () => SCENARIO_PRESETS.highVolumeCod
  );

  const [tab, setTab] = useState<ActiveTab>("overview");
  const [copied, setCopied] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  // Hydrate URL query state (?c=...) or opt-in localStorage scenario on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.location.search) {
      const parsed = deserializeEcommerceFromQuery(
        window.location.search,
        DEFAULT_ECOMMERCE_INPUT
      );
      setInputA(parsed);
      setBaselineSnapshot(parsed);
      return;
    }
    try {
      const raw = window.localStorage?.getItem(LOCAL_STORAGE_KEY);
      if (raw) {
        const parsed = sanitizeEcommerceInput({
          ...DEFAULT_ECOMMERCE_INPUT,
          ...(JSON.parse(raw) as Partial<EcommerceInput>),
        });
        setInputA(parsed);
        setBaselineSnapshot(parsed);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const updateA = useCallback((patch: Partial<EcommerceInput>) => {
    setInputA((prev) => ({ ...prev, ...patch }));
  }, []);

  const updateB = useCallback((patch: Partial<EcommerceInput>) => {
    setScenarioB((prev) => ({ ...prev, ...patch }));
  }, []);

  const analysisA = useMemo(() => analyzeEcommerceUnitEconomics(inputA), [inputA]);
  const analysisBaseline = useMemo(
    () => analyzeEcommerceUnitEconomics(baselineSnapshot),
    [baselineSnapshot]
  );
  const analysisB = useMemo(() => analyzeEcommerceUnitEconomics(scenarioB), [scenarioB]);

  const handleSaveLocal = () => {
    try {
      window.localStorage?.setItem(
        LOCAL_STORAGE_KEY,
        JSON.stringify(analysisA.input)
      );
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2000);
    } catch {
      // ignore storage errors
    }
  };

  const handleClearLocal = () => {
    try {
      window.localStorage?.removeItem(LOCAL_STORAGE_KEY);
      setSavedNotice(false);
    } catch {
      // ignore storage errors
    }
  };

  const handleResetDefaults = () => {
    setInputA(DEFAULT_ECOMMERCE_INPUT);
    setBaselineSnapshot(DEFAULT_ECOMMERCE_INPUT);
  };

  const handleCopyShareUrl = async () => {
    if (typeof window === "undefined") return;
    const qs = serializeEcommerceToQuery(analysisA.input);
    const shareUrl = `${window.location.origin}${window.location.pathname}?${qs}`;
    window.history.replaceState(null, "", `?${qs}`);
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleExportCsv = () => {
    const csv = buildEcommerceCsvExport({
      analysisA,
      analysisB,
      labels: {
        sectionInputs: copy.csvSections.inputs,
        sectionWaterfall: copy.csvSections.waterfall,
        sectionBreakEven: copy.csvSections.breakeven,
        sectionSolvers: copy.csvSections.solvers,
        sectionCohort: copy.csvSections.cohort,
        sectionSensitivity: copy.csvSections.sensitivity,
        sectionInsights: copy.csvSections.insights,
        sectionCompare: copy.csvSections.compare,
        scenarioA: copy.compareScenarioA,
        scenarioB: copy.compareScenarioB,
        delta: copy.compareDeltaCol,
        colMonth: copy.colMonth,
        colNewOrders: copy.colNewOrders,
        colRepeatOrders: copy.colRepeatOrders,
        colTotalOrders: copy.colTotalOrders,
        colNetRev: copy.colNetRev,
        colCashIn: copy.colCashIn,
        colCogsOut: copy.colCogsOut,
        colNetCash: copy.colNetCash,
        colCumCash: copy.colCumCash,
        colWcGap: copy.colWcGap,
      },
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    a.href = url;
    a.download = `functivo-ecommerce-roas-simulator-${stamp}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const tabs: Array<{ id: ActiveTab; label: string }> = [
    { id: "overview", label: copy.tabOverview },
    { id: "operations", label: copy.tabOperations },
    { id: "acquisition", label: copy.tabAcquisition },
    { id: "solvers", label: copy.tabSolvers },
    { id: "whatIf", label: copy.tabWhatIf },
    { id: "compare", label: copy.tabCompare },
    { id: "insights", label: copy.tabInsights },
  ];

  return (
    <div dir={isRtl ? "rtl" : "ltr"} className="space-y-6">
      {/* Header Banner */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0d1924]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/40 bg-indigo-50 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-indigo-800 dark:border-indigo-400/30 dark:bg-indigo-500/10 dark:text-indigo-300">
              {renderRtlBidi(copy.badge)}
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
              {renderRtlBidi(copy.heading)}
            </h1>
            <p className="max-w-3xl text-sm text-slate-600 dark:text-slate-300">
              {renderRtlBidi(copy.subtitle)}
            </p>
          </div>

          {/* Action Toolbar */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleSaveLocal}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-amber-400 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
            >
              {renderRtlBidi(savedNotice ? copy.localSavedNote : copy.saveLocalBtn)}
            </button>
            <button
              type="button"
              onClick={handleClearLocal}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-rose-400 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
            >
              {renderRtlBidi(copy.clearLocalBtn)}
            </button>
            <button
              type="button"
              onClick={handleResetDefaults}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-amber-400 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
            >
              {renderRtlBidi(copy.resetAllBtn)}
            </button>
            <button
              type="button"
              onClick={handleCopyShareUrl}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-amber-400 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
            >
              {renderRtlBidi(copied ? copy.copiedToast : copy.copyShareBtn)}
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400"
            >
              {renderRtlBidi(copy.exportCsvBtn)}
            </button>
          </div>
        </div>
      </section>

      {/* Commercial Planning Disclaimer & Input Validation */}
      <DisclaimerBanner copy={copy} issues={analysisA.issues} />

      {/* Live KPI Summary Strip */}
      <KpiPanel analysis={analysisA} locale={locale} copy={copy} />

      {/* Primary Workspace Tabs */}
      <nav
        aria-label={copy.heading}
        className="flex flex-wrap gap-1.5 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm dark:border-slate-800 dark:bg-[#0d1924]"
      >
        {tabs.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={
                active
                  ? "rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-bold text-slate-950 shadow-sm"
                  : "rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-[#112130] dark:hover:text-white"
              }
            >
              {renderRtlBidi(t.label)}
              {t.id === "insights" && analysisA.insights.length > 0 && (
                <span className="ms-1.5 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-slate-900/15 px-1 text-[10px] font-bold dark:bg-white/15">
                  <bdi dir="ltr">{analysisA.insights.length}</bdi>
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Tab Content Panels */}
      {tab === "overview" && (
        <div className="space-y-6">
          <StoreForm input={analysisA.input} onChange={updateA} copy={copy} />
          <WaterfallChart
            economics={analysisA.economics}
            currency={analysisA.input.currency}
            locale={locale}
            copy={copy}
          />
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <ProfitRoasChart
              fatigue={analysisA.fatigue}
              currentSpend={analysisA.input.monthlyAdSpend}
              currency={analysisA.input.currency}
              locale={locale}
              copy={copy}
            />
            <CashFlowChart
              cohort={analysisA.cohort}
              currency={analysisA.input.currency}
              locale={locale}
              copy={copy}
            />
          </div>
        </div>
      )}

      {tab === "operations" && (
        <div className="space-y-6">
          <ReturnsOpsForm input={analysisA.input} onChange={updateA} copy={copy} />
          <WaterfallChart
            economics={analysisA.economics}
            currency={analysisA.input.currency}
            locale={locale}
            copy={copy}
          />
        </div>
      )}

      {tab === "acquisition" && (
        <div className="space-y-6">
          <AcquisitionForm input={analysisA.input} onChange={updateA} copy={copy} />
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <ProfitRoasChart
              fatigue={analysisA.fatigue}
              currentSpend={analysisA.input.monthlyAdSpend}
              currency={analysisA.input.currency}
              locale={locale}
              copy={copy}
            />
            <CashFlowChart
              cohort={analysisA.cohort}
              currency={analysisA.input.currency}
              locale={locale}
              copy={copy}
            />
          </div>
        </div>
      )}

      {tab === "solvers" && (
        <GoalSolvers
          input={analysisA.input}
          solvers={analysisA.solvers}
          onChange={updateA}
          onApplyPatch={(patch) => {
            updateA(patch);
          }}
          locale={locale}
          copy={copy}
        />
      )}

      {tab === "whatIf" && (
        <div className="space-y-6">
          <WhatIfPanel
            input={analysisA.input}
            onChange={updateA}
            onResetBaseline={() => setInputA(baselineSnapshot)}
            locale={locale}
            copy={copy}
          />
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <ProfitRoasChart
              fatigue={analysisA.fatigue}
              ghostFatigue={analysisBaseline.fatigue}
              currentSpend={analysisA.input.monthlyAdSpend}
              currency={analysisA.input.currency}
              locale={locale}
              copy={copy}
            />
            <CashFlowChart
              cohort={analysisA.cohort}
              ghostCohort={analysisBaseline.cohort}
              currency={analysisA.input.currency}
              locale={locale}
              copy={copy}
            />
          </div>
          <TornadoChart
            drivers={analysisA.tornado}
            currency={analysisA.input.currency}
            locale={locale}
            copy={copy}
          />
        </div>
      )}

      {tab === "compare" && (
        <ScenarioCompare
          analysisA={analysisA}
          analysisB={analysisB}
          onChangeB={updateB}
          onCopyAtoB={() => setScenarioB(analysisA.input)}
          onResetB={() => setScenarioB(SCENARIO_PRESETS.highVolumeCod)}
          locale={locale}
          copy={copy}
        />
      )}

      {tab === "insights" && (
        <div className="space-y-6">
          <InsightsPanel insights={analysisA.insights} copy={copy} />
          <TornadoChart
            drivers={analysisA.tornado}
            currency={analysisA.input.currency}
            locale={locale}
            copy={copy}
          />
        </div>
      )}
    </div>
  );
}
