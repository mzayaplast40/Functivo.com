"use client";

import React, { useEffect, useId, useMemo, useState } from "react";
import { getModernPhase5Bundle } from "@/i18n/expansion/modern5";
import type { LocaleCode } from "@/i18n/translations";
import {
  STATS_PRESETS,
  type BinRule,
  type NormalQueryType,
  type QuantileMethod,
  type StatsInputFormat,
  type StatsVarianceMode,
  type TailAlternative,
  type TwoSampleTestType,
} from "@/lib/expansion/statsConfig";
import {
  calculateStatisticsWorkbench,
  createDefaultStatsScenarioA,
  createDefaultStatsScenarioB,
  type StatsScenarioInput,
  type StatsWorkbenchResult,
} from "@/lib/expansion/statsEngine";
import { LiveBarChart, LiveLineChart } from "@/components/expansion/shared/LiveChart";
import { DonutChart } from "@/components/viral/SimpleChart";
import { ScenarioCompare, type DeltaRow } from "@/components/expansion/shared/ScenarioCompare";
import { CsvExportButton, csvNum, type CsvCell } from "@/components/expansion/shared/CsvExportButton";

interface StatisticsAnalyzerEnhancedProps {
  locale: LocaleCode;
}

const DONUT_COLORS = ["#f59e0b", "#0ea5e9", "#10b981", "#8b5cf6", "#ef4444", "#ec4899"];

function fmtStat(v: number | null | undefined, digits = 4): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return "—";
  if (Math.abs(v) >= 1e7 || (Math.abs(v) > 0 && Math.abs(v) < 1e-4)) {
    return v.toExponential(4);
  }
  const factor = Math.pow(10, digits);
  return String(Math.round(v * factor) / factor);
}

function fmtTpl(tpl: string, vars: Record<string, string | number>): string {
  let out = tpl;
  for (const [k, v] of Object.entries(vars)) {
    out = out.replaceAll(`{${k}}`, String(v));
  }
  return out;
}

export function StatisticsAnalyzerEnhanced({ locale }: StatisticsAnalyzerEnhancedProps) {
  const copy = getModernPhase5Bundle(locale).statistics;
  const uid = useId();

  const [mode, setMode] = useState<"single" | "compare">("single");
  const [scenarioA, setScenarioA] = useState<StatsScenarioInput>(() => createDefaultStatsScenarioA());
  const [scenarioB, setScenarioB] = useState<StatsScenarioInput>(() => createDefaultStatsScenarioB());
  const [rawDraftA, setRawDraftA] = useState<string>(() => createDefaultStatsScenarioA().rawData);
  const [rawDraftB, setRawDraftB] = useState<string>(() => createDefaultStatsScenarioB().rawData);

  const [inferTab, setInferTab] = useState<
    "ci" | "oneSample" | "twoSample" | "normal" | "regression" | "chi"
  >("ci");
  const [showWorkTable, setShowWorkTable] = useState(false);

  // 100ms debounce on textarea edits
  useEffect(() => {
    const id = setTimeout(() => {
      setScenarioA((prev) => (prev.rawData === rawDraftA ? prev : { ...prev, rawData: rawDraftA }));
    }, 100);
    return () => clearTimeout(id);
  }, [rawDraftA]);

  useEffect(() => {
    const id = setTimeout(() => {
      setScenarioB((prev) => (prev.rawData === rawDraftB ? prev : { ...prev, rawData: rawDraftB }));
    }, 100);
    return () => clearTimeout(id);
  }, [rawDraftB]);

  const resA: StatsWorkbenchResult = useMemo(
    () => calculateStatisticsWorkbench(scenarioA),
    [scenarioA]
  );

  const resB: StatsWorkbenchResult = useMemo(
    () =>
      calculateStatisticsWorkbench(
        {
          ...scenarioB,
          twoSampleType: scenarioA.twoSampleType,
          tTestAlt: scenarioA.tTestAlt,
          ciLevelPct: scenarioA.ciLevelPct,
        },
        resA.parse.x
      ),
    [scenarioB, scenarioA.twoSampleType, scenarioA.tTestAlt, scenarioA.ciLevelPct, resA.parse.x]
  );

  const applyPreset = (raw: string, format: StatsInputFormat) => {
    setRawDraftA(raw);
    setScenarioA((prev) => ({ ...prev, rawData: raw, inputFormat: format }));
    if (format === "twoCol") {
      setInferTab("regression");
    }
  };

  const handleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    target: "A" | "B"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const txt = typeof reader.result === "string" ? reader.result : "";
      if (target === "A") {
        setRawDraftA(txt);
        setScenarioA((p) => ({ ...p, rawData: txt }));
      } else {
        setRawDraftB(txt);
        setScenarioB((p) => ({ ...p, rawData: txt }));
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const descA = resA.desc;
  const descB = resB.desc;

  // Compare A vs B delta rows
  const compareRows: DeltaRow[] = useMemo(() => {
    if (!descA || !descB) return [];
    const f = (d: number) => fmtStat(d, 4);
    return [
      {
        key: "n",
        label: copy.outputs.n,
        displayA: String(descA.n),
        displayB: String(descB.n),
        valueA: descA.n,
        valueB: descB.n,
        formatDelta: (d) => String(Math.round(d)),
        betterWhen: "neutral",
      },
      {
        key: "mean",
        label: copy.outputs.mean,
        displayA: fmtStat(descA.mean),
        displayB: fmtStat(descB.mean),
        valueA: descA.mean,
        valueB: descB.mean,
        formatDelta: f,
        betterWhen: "neutral",
      },
      {
        key: "median",
        label: copy.outputs.median,
        displayA: fmtStat(descA.median),
        displayB: fmtStat(descB.median),
        valueA: descA.median,
        valueB: descB.median,
        formatDelta: f,
        betterWhen: "neutral",
      },
      {
        key: "sd",
        label: copy.outputs.sd,
        displayA: fmtStat(descA.activeSd),
        displayB: fmtStat(descB.activeSd),
        valueA: descA.activeSd,
        valueB: descB.activeSd,
        formatDelta: f,
        betterWhen: "neutral",
      },
      {
        key: "iqr",
        label: copy.outputs.iqr,
        displayA: fmtStat(descA.iqr),
        displayB: fmtStat(descB.iqr),
        valueA: descA.iqr,
        valueB: descB.iqr,
        formatDelta: f,
        betterWhen: "neutral",
      },
    ];
  }, [descA, descB, copy.outputs]);

  // Overlaid histogram bins in Compare mode (map B observations across A's bin intervals for aligned bar chart)
  const overlaidHistItems = useMemo(() => {
    if (resA.histogram.length === 0) return [];
    const xsB = resB.parse.x;
    return resA.histogram.map((b, idx) => {
      const isLast = idx === resA.histogram.length - 1;
      const countB = xsB.filter((v) =>
        isLast ? v >= b.start && v <= b.end : v >= b.start && v < b.end
      ).length;
      return {
        label: b.label,
        valueA: b.count,
        valueB: countB,
      };
    });
  }, [resA.histogram, resB.parse.x]);

  const buildCsvRows = (): CsvCell[][] => {
    const rows: CsvCell[][] = [];
    rows.push([copy.csv.sectionMeta]);
    rows.push([copy.labels.inputFormat, scenarioA.inputFormat]);
    rows.push([copy.labels.varianceMode, scenarioA.varianceMode]);
    rows.push([copy.labels.quantileMethod, scenarioA.quantileMethod]);
    rows.push([]);
    if (descA) {
      rows.push([copy.csv.sectionSummary]);
      rows.push([copy.csv.colField, copy.csv.colValueA, copy.csv.colValueB, copy.csv.colDelta]);
      const pushMetric = (label: string, a: number | null, b: number | null) => {
        rows.push([
          label,
          a !== null ? csvNum(a, 6) : "",
          b !== null ? csvNum(b, 6) : "",
          a !== null && b !== null ? csvNum(b - a, 6) : "",
        ]);
      };
      pushMetric(copy.outputs.n, descA.n, descB?.n ?? null);
      pushMetric(copy.outputs.sum, descA.sum, descB?.sum ?? null);
      pushMetric(copy.outputs.mean, descA.mean, descB?.mean ?? null);
      pushMetric(copy.outputs.median, descA.median, descB?.median ?? null);
      pushMetric(copy.outputs.sampleSd, descA.sampleSd, descB?.sampleSd ?? null);
      pushMetric(copy.outputs.popSd, descA.popSd, descB?.popSd ?? null);
      pushMetric(copy.outputs.variance, descA.activeVariance, descB?.activeVariance ?? null);
      pushMetric(copy.outputs.skewness, descA.skewness, descB?.skewness ?? null);
      pushMetric(copy.outputs.kurtosis, descA.excessKurtosis, descB?.excessKurtosis ?? null);
      rows.push([]);
      rows.push([copy.csv.sectionQuantiles]);
      pushMetric(copy.outputs.min, descA.min, descB?.min ?? null);
      pushMetric(copy.outputs.q1, descA.q1, descB?.q1 ?? null);
      pushMetric(copy.outputs.q3, descA.q3, descB?.q3 ?? null);
      pushMetric(copy.outputs.max, descA.max, descB?.max ?? null);
      pushMetric(copy.outputs.iqr, descA.iqr, descB?.iqr ?? null);
    }
    if (resA.oneSampleT?.ok || resB.twoSampleT?.ok || resA.regression?.ok) {
      rows.push([]);
      rows.push([copy.csv.sectionTests]);
      if (resA.ci) {
        rows.push([copy.outputs.ciHeading, csvNum(resA.ci.lower, 4), csvNum(resA.ci.upper, 4)]);
      }
      if (resA.oneSampleT?.ok) {
        rows.push([copy.outputs.oneSampleHeading, `t=${csvNum(resA.oneSampleT.tStat, 4)}`, `p=${csvNum(resA.oneSampleT.pValue, 6)}`]);
      }
      if (resB.twoSampleT?.ok) {
        rows.push([copy.outputs.twoSampleHeading, `t=${csvNum(resB.twoSampleT.tStat, 4)}`, `p=${csvNum(resB.twoSampleT.pValue, 6)}`]);
      }
    }
    if (resA.regression?.ok) {
      rows.push([]);
      rows.push([copy.csv.sectionRegression]);
      rows.push(["b0", csvNum(resA.regression.b0, 6)]);
      rows.push(["b1", csvNum(resA.regression.b1, 6)]);
      rows.push(["R2", csvNum(resA.regression.rSquared, 6)]);
    }
    if (resA.histogram.length > 0) {
      rows.push([]);
      rows.push([copy.csv.sectionHistogram]);
      rows.push(["Bin", copy.charts.histCount, copy.charts.histNormal]);
      resA.histogram.forEach((b) =>
        rows.push([b.label, b.count, csvNum(b.normalExpected, 2)])
      );
    }
    return rows;
  };

  const inputCls =
    "w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 tabular-nums focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20 dark:border-slate-700 dark:bg-[#0b1521] dark:text-slate-100";
  const labelCls = "mb-1 block text-[11px] font-medium text-slate-700 dark:text-slate-300";

  return (
    <div className="space-y-5">
      {/* Top Mode Bar & CSV Export */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 dark:border-slate-800 dark:bg-[#08111a]/80">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMode("single")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              mode === "single"
                ? "bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950"
                : "text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800"
            }`}
          >
            {copy.labels.singleMode}
          </button>
          <button
            type="button"
            onClick={() => setMode("compare")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              mode === "compare"
                ? "bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950"
                : "text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800"
            }`}
          >
            {copy.labels.compareMode}
          </button>
        </div>

        <CsvExportButton
          label={copy.shared.exportCsv}
          slug="statistics-normal"
          getRows={buildCsvRows}
        />
      </div>

      {mode === "single" ? (
        <div className="space-y-5">
          {/* Input Console + Options */}
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#09121c] lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor={`${uid}-data`} className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                  {copy.labels.rawData}
                </label>
                <label className="cursor-pointer rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-amber-400 dark:border-slate-700 dark:bg-[#0b1521] dark:text-slate-200">
                  {copy.labels.uploadFile}
                  <input
                    type="file"
                    accept=".csv,.txt"
                    className="hidden"
                    onChange={(e) => handleFileUpload(e, "A")}
                  />
                </label>
              </div>

              {/* Input Format Pills */}
              <div className="flex flex-wrap gap-1.5">
                {(["single", "twoCol", "frequency", "weighted"] as StatsInputFormat[]).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setScenarioA((p) => ({ ...p, inputFormat: fmt }))}
                    className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold ${
                      scenarioA.inputFormat === fmt
                        ? "border-amber-500 bg-amber-500 text-slate-950"
                        : "border-slate-300 bg-white text-slate-700 hover:border-amber-400 dark:border-slate-700 dark:bg-[#0b1521] dark:text-slate-200"
                    }`}
                  >
                    {copy.formats[fmt]}
                  </button>
                ))}
              </div>

              <textarea
                id={`${uid}-data`}
                dir="ltr"
                rows={4}
                value={rawDraftA}
                onChange={(e) => setRawDraftA(e.target.value)}
                placeholder={copy.labels.dataPlaceholder}
                className="w-full rounded-lg border border-slate-300 bg-slate-50 p-3 font-mono text-xs text-slate-900 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 dark:border-slate-700 dark:bg-[#050b12] dark:text-slate-100"
              />

              {/* Quick Presets */}
              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => applyPreset(STATS_PRESETS.defaultSample, "single")}
                  className="rounded border border-slate-200 bg-slate-50 px-2 py-1 text-slate-700 hover:border-amber-400 dark:border-slate-800 dark:bg-[#0b1521] dark:text-slate-300"
                >
                  {copy.labels.presetDefault}
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset(STATS_PRESETS.textbookTwoFour, "single")}
                  className="rounded border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-slate-700 hover:border-amber-400 dark:border-slate-800 dark:bg-[#0b1521] dark:text-slate-300"
                >
                  <bdi dir="ltr">{copy.labels.presetTwoFour}</bdi>
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset(STATS_PRESETS.largeOffsetVariance, "single")}
                  className="rounded border border-slate-200 bg-slate-50 px-2 py-1 text-slate-700 hover:border-amber-400 dark:border-slate-800 dark:bg-[#0b1521] dark:text-slate-300"
                >
                  {copy.labels.presetLargeOffset}
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset(STATS_PRESETS.twoColRegression, "twoCol")}
                  className="rounded border border-slate-200 bg-slate-50 px-2 py-1 text-slate-700 hover:border-amber-400 dark:border-slate-800 dark:bg-[#0b1521] dark:text-slate-300"
                >
                  {copy.labels.presetTwoCol}
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset(STATS_PRESETS.freqExample, "frequency")}
                  className="rounded border border-slate-200 bg-slate-50 px-2 py-1 text-slate-700 hover:border-amber-400 dark:border-slate-800 dark:bg-[#0b1521] dark:text-slate-300"
                >
                  {copy.labels.presetFreq}
                </button>
              </div>

              {/* Parse Feedback */}
              <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600 dark:text-slate-400">
                <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                  {fmtTpl(copy.parseSummary.parsedCount, { n: resA.parse.x.length })}
                </span>
                {resA.parse.invalidCount > 0 && (
                  <span className="text-amber-700 dark:text-amber-300">
                    {fmtTpl(copy.parseSummary.ignoredTokens, {
                      count: resA.parse.invalidCount,
                      tokens: resA.parse.invalidTokens.join(", "),
                    })}
                  </span>
                )}
                {resA.parse.truncated && (
                  <span className="text-rose-600 dark:text-rose-400">
                    {copy.parseSummary.truncatedNotice}
                  </span>
                )}
              </div>
            </div>

            {/* Settings Column */}
            <div className="space-y-3 lg:col-span-5">
              <div>
                <span className={labelCls}>{copy.labels.varianceMode}</span>
                <div className="grid grid-cols-2 gap-1.5">
                  {(["sample", "population"] as StatsVarianceMode[]).map((vm) => (
                    <button
                      key={vm}
                      type="button"
                      onClick={() => setScenarioA({ ...scenarioA, varianceMode: vm })}
                      className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
                        scenarioA.varianceMode === vm
                          ? "border-amber-500 bg-amber-500 text-slate-950"
                          : "border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-[#0b1521] dark:text-slate-200"
                      }`}
                    >
                      {copy.varianceModes[vm]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div>
                  <label htmlFor={`${uid}-qmethod`} className={labelCls}>
                    {copy.labels.quantileMethod}
                  </label>
                  <select
                    id={`${uid}-qmethod`}
                    className={inputCls}
                    value={scenarioA.quantileMethod}
                    onChange={(e) =>
                      setScenarioA({ ...scenarioA, quantileMethod: e.target.value as QuantileMethod })
                    }
                  >
                    {(["inclusive", "exclusive", "tukey"] as QuantileMethod[]).map((qm) => (
                      <option key={qm} value={qm}>
                        {copy.quantileMethods[qm]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor={`${uid}-binrule`} className={labelCls}>
                    {copy.labels.binRule}
                  </label>
                  <select
                    id={`${uid}-binrule`}
                    className={inputCls}
                    value={scenarioA.binRule}
                    onChange={(e) =>
                      setScenarioA({ ...scenarioA, binRule: e.target.value as BinRule })
                    }
                  >
                    {(["sturges", "scott", "freedman", "manual"] as BinRule[]).map((br) => (
                      <option key={br} value={br}>
                        {copy.binRules[br]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                <div>
                  <label className={labelCls}>{copy.labels.customPct}</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    dir="ltr"
                    className={inputCls}
                    value={scenarioA.customPercentile}
                    onChange={(e) =>
                      setScenarioA({
                        ...scenarioA,
                        customPercentile: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                      })
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>{copy.labels.trimPct}</label>
                  <input
                    type="number"
                    min={0}
                    max={45}
                    dir="ltr"
                    className={inputCls}
                    value={scenarioA.trimPct}
                    onChange={(e) =>
                      setScenarioA({
                        ...scenarioA,
                        trimPct: Math.max(0, Math.min(45, Number(e.target.value) || 0)),
                      })
                    }
                  />
                </div>
                {scenarioA.binRule === "manual" && (
                  <div>
                    <label className={labelCls}>{copy.labels.manualBins}</label>
                    <input
                      type="number"
                      min={3}
                      max={40}
                      dir="ltr"
                      className={inputCls}
                      value={scenarioA.manualBins}
                      onChange={(e) =>
                        setScenarioA({
                          ...scenarioA,
                          manualBins: Math.max(3, Math.min(40, Number(e.target.value) || 6)),
                        })
                      }
                    />
                  </div>
                )}
              </div>

              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {copy.quantileNote}
              </p>
            </div>
          </div>

          {/* Descriptive Statistics Grid */}
          {!descA ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-4 text-xs text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
              {copy.errors.needData}
            </div>
          ) : (
            <>
              <div
                role="status"
                aria-live="polite"
                className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-6"
              >
                {[
                  { label: copy.outputs.n, val: String(descA.n) },
                  { label: copy.outputs.mean, val: fmtStat(descA.mean) },
                  { label: copy.outputs.median, val: fmtStat(descA.median) },
                  { label: copy.outputs.sd, val: fmtStat(descA.activeSd) },
                  { label: copy.outputs.variance, val: fmtStat(descA.activeVariance) },
                  { label: copy.outputs.iqr, val: fmtStat(descA.iqr) },
                  { label: copy.outputs.sum, val: fmtStat(descA.sum) },
                  { label: copy.outputs.min, val: fmtStat(descA.min) },
                  { label: copy.outputs.max, val: fmtStat(descA.max) },
                  { label: copy.outputs.range, val: fmtStat(descA.range) },
                  {
                    label: copy.outputs.mode,
                    val: descA.modes.length > 0 ? descA.modes.slice(0, 4).map((m) => fmtStat(m)).join(", ") : copy.outputs.none,
                  },
                  { label: copy.outputs.se, val: fmtStat(descA.standardError) },
                  { label: copy.outputs.sampleSd, val: fmtStat(descA.sampleSd) },
                  { label: copy.outputs.popSd, val: fmtStat(descA.popSd) },
                  {
                    label: copy.outputs.geoMean,
                    val:
                      descA.geometricMean !== null
                        ? fmtStat(descA.geometricMean)
                        : descA.geometricNote === "weightedUnsupported"
                          ? copy.outputs.unavailableWeighted
                          : copy.outputs.unavailableNonPos,
                  },
                  {
                    label: copy.outputs.harmMean,
                    val:
                      descA.harmonicMean !== null
                        ? fmtStat(descA.harmonicMean)
                        : descA.harmonicNote === "weightedUnsupported"
                          ? copy.outputs.unavailableWeighted
                          : copy.outputs.unavailableNonPos,
                  },
                  { label: copy.outputs.trimmedMean, val: fmtStat(descA.trimmedMean) },
                  {
                    label: copy.outputs.cv,
                    val: descA.cvPct !== null ? `${fmtStat(descA.cvPct, 2)}%` : "—",
                  },
                  { label: copy.outputs.madMedian, val: fmtStat(descA.madMedian) },
                  { label: copy.outputs.madMean, val: fmtStat(descA.madMean) },
                  { label: copy.outputs.skewness, val: fmtStat(descA.skewness) },
                  { label: copy.outputs.kurtosis, val: fmtStat(descA.excessKurtosis) },
                  { label: copy.outputs.q1, val: fmtStat(descA.q1) },
                  { label: copy.outputs.q3, val: fmtStat(descA.q3) },
                ].map((c) => (
                  <div
                    key={c.label}
                    className="rounded-xl border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-[#09121c]"
                  >
                    <div className="truncate text-[10.5px] font-medium text-slate-500 dark:text-slate-400">
                      {c.label}
                    </div>
                    <bdi dir="ltr" className="mt-1 block truncate font-mono text-sm font-bold text-slate-950 tabular-nums dark:text-white">
                      {c.val}
                    </bdi>
                  </div>
                ))}
              </div>

              {/* Outliers & Skewness/Kurtosis note */}
              <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs dark:border-slate-800 dark:bg-[#08111a]/75 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    {fmtTpl(copy.outputs.customPercentile, { p: scenarioA.customPercentile })}
                  </span>
                  <bdi dir="ltr" className="mt-0.5 block font-mono font-bold text-slate-900 tabular-nums dark:text-amber-300">
                    {fmtStat(descA.customPercentileVal)}
                  </bdi>
                </div>
                <div>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    {copy.outputs.tukeyFences}
                  </span>
                  <bdi dir="ltr" className="mt-0.5 block font-mono font-bold text-slate-900 tabular-nums dark:text-white">
                    [{fmtStat(descA.lowerFence)}, {fmtStat(descA.upperFence)}]
                  </bdi>
                </div>
                <div>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    {copy.outputs.iqrOutliers}
                  </span>
                  <bdi dir="ltr" className="mt-0.5 block font-mono font-bold text-slate-900 tabular-nums dark:text-rose-300">
                    {descA.iqrOutliers.length > 0 ? descA.iqrOutliers.map((v) => fmtStat(v)).join(", ") : copy.outputs.none}
                  </bdi>
                </div>
                <div>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    {copy.outputs.zOutliers}
                  </span>
                  <bdi dir="ltr" className="mt-0.5 block font-mono font-bold text-slate-900 tabular-nums dark:text-rose-300">
                    {descA.zOutliers.length > 0 ? descA.zOutliers.map((v) => fmtStat(v)).join(", ") : copy.outputs.none}
                  </bdi>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                <span>{copy.skewKurtNote}</span>
                {descA.deviationsTable.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowWorkTable((v) => !v)}
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-amber-400 dark:border-slate-700 dark:bg-[#0b1521] dark:text-slate-200"
                  >
                    {showWorkTable ? copy.labels.hideWorkTable : copy.labels.showWorkTable}
                  </button>
                )}
              </div>

              {/* 5-step Deviations Work Table for n <= 20 */}
              {showWorkTable && descA.deviationsTable.length > 0 && (
                <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                  <table className="w-full text-end font-mono text-xs tabular-nums" dir="ltr">
                    <thead className="bg-slate-100 text-[11px] text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                      <tr>
                        <th className="px-3 py-2 text-start">{copy.outputs.workIndex}</th>
                        <th className="px-3 py-2">{copy.outputs.workValue}</th>
                        <th className="px-3 py-2">{copy.outputs.workDev}</th>
                        <th className="px-3 py-2">{copy.outputs.workSqDev}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {descA.deviationsTable.map((r) => (
                        <tr key={r.index}>
                          <td className="px-3 py-1.5 text-start">{r.index}</td>
                          <td className="px-3 py-1.5">{fmtStat(r.x)}</td>
                          <td className="px-3 py-1.5">{fmtStat(r.deviation)}</td>
                          <td className="px-3 py-1.5">{fmtStat(r.sqDeviation)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Primary Charts Row: Histogram + Five-Number Bar */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <LiveBarChart
                  title={copy.charts.histTitle}
                  ariaLabel={copy.charts.histAria}
                  items={resA.histogram.map((b) => ({
                    label: b.label,
                    valueA: b.count,
                    valueB: b.normalExpected,
                  }))}
                  labelA={copy.charts.histCount}
                  labelB={copy.charts.histNormal}
                  yFormat={(v) => fmtStat(v, 1)}
                  emptyLabel={copy.charts.emptyChart}
                />

                <LiveBarChart
                  title={copy.charts.fiveNumTitle}
                  ariaLabel={copy.charts.fiveNumAria}
                  items={[
                    { label: copy.outputs.min, valueA: descA.min },
                    { label: copy.outputs.q1, valueA: descA.q1 },
                    { label: copy.outputs.median, valueA: descA.median },
                    { label: copy.outputs.q3, valueA: descA.q3 },
                    { label: copy.outputs.max, valueA: descA.max },
                  ]}
                  labelA={copy.outputs.mean + `: ${fmtStat(descA.mean, 2)}`}
                  yFormat={(v) => fmtStat(v, 2)}
                  emptyLabel={copy.charts.emptyChart}
                />
              </div>

              {resA.discreteFreq.length > 0 && resA.discreteFreq.length <= 8 && (
                <DonutChart
                  segments={resA.discreteFreq.map((f, i) => ({
                    label: f.label,
                    value: f.count,
                    displayValue: String(f.count),
                    color: DONUT_COLORS[i % DONUT_COLORS.length],
                  }))}
                  centerLabel={copy.outputs.n}
                  centerValue={String(descA.n)}
                  ariaLabel={copy.charts.freqAria}
                />
              )}
            </>
          )}

          {/* Inferential Workbench Tabs */}
          <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#09121c]">
            <div className="flex flex-wrap gap-1.5 border-b border-slate-200 pb-2.5 dark:border-slate-800">
              {(
                [
                  { id: "ci", label: copy.outputs.ciHeading },
                  { id: "oneSample", label: copy.outputs.oneSampleHeading },
                  { id: "twoSample", label: copy.outputs.twoSampleHeading },
                  { id: "normal", label: copy.outputs.normalHeading },
                  { id: "regression", label: copy.outputs.regressionHeading },
                  { id: "chi", label: copy.outputs.chiHeading },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setInferTab(tab.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    inferTab === tab.id
                      ? "bg-amber-500 text-slate-950"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {inferTab === "ci" && (
              <div className="space-y-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className={labelCls}>{copy.labels.ciLevel}</label>
                    <input
                      type="number"
                      min={50}
                      max={99.9}
                      step={0.5}
                      dir="ltr"
                      className={inputCls}
                      value={scenarioA.ciLevelPct}
                      onChange={(e) =>
                        setScenarioA({ ...scenarioA, ciLevelPct: Number(e.target.value) || 95 })
                      }
                    />
                  </div>
                  <div className="flex items-end">
                    <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3 py-1.5 text-xs dark:border-slate-800">
                      <input
                        type="checkbox"
                        checked={scenarioA.ciUseKnownSigma}
                        onChange={(e) =>
                          setScenarioA({ ...scenarioA, ciUseKnownSigma: e.target.checked })
                        }
                        className="accent-amber-500"
                      />
                      <span>{copy.labels.knownSigmaToggle}</span>
                    </label>
                  </div>
                  {scenarioA.ciUseKnownSigma && (
                    <div>
                      <label className={labelCls}>{copy.labels.knownSigma}</label>
                      <input
                        type="number"
                        step="any"
                        dir="ltr"
                        className={inputCls}
                        value={scenarioA.knownSigma}
                        onChange={(e) =>
                          setScenarioA({ ...scenarioA, knownSigma: Number(e.target.value) || 1 })
                        }
                      />
                    </div>
                  )}
                </div>

                {resA.ci ? (
                  <div className="rounded-lg bg-slate-950 p-3 text-xs text-white">
                    <bdi dir="ltr" className="font-mono font-bold tabular-nums">
                      {fmtTpl(copy.outputs.ciTemplate, {
                        level: resA.ci.levelPct,
                        mode: resA.ci.mode,
                        low: fmtStat(resA.ci.lower),
                        high: fmtStat(resA.ci.upper),
                        crit: fmtStat(resA.ci.critical),
                        margin: fmtStat(resA.ci.margin),
                      })}
                    </bdi>
                  </div>
                ) : (
                  <p className="text-xs text-amber-700 dark:text-amber-300">{copy.errors.needTwo}</p>
                )}
              </div>
            )}

            {inferTab === "oneSample" && (
              <div className="space-y-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className={labelCls}>{copy.labels.mu0Label}</label>
                    <input
                      type="number"
                      step="any"
                      dir="ltr"
                      className={inputCls}
                      value={scenarioA.mu0}
                      onChange={(e) => setScenarioA({ ...scenarioA, mu0: Number(e.target.value) || 0 })}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>{copy.labels.altLabel}</label>
                    <select
                      className={inputCls}
                      value={scenarioA.tTestAlt}
                      onChange={(e) =>
                        setScenarioA({ ...scenarioA, tTestAlt: e.target.value as TailAlternative })
                      }
                    >
                      {(["two-sided", "greater", "less"] as TailAlternative[]).map((alt) => (
                        <option key={alt} value={alt}>
                          {copy.tailAlts[alt]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {resA.oneSampleT?.ok ? (
                  <div className="rounded-lg bg-slate-950 p-3 text-xs text-white">
                    <bdi dir="ltr" className="font-mono font-bold tabular-nums">
                      {fmtTpl(copy.outputs.oneSampleTemplate, {
                        t: fmtStat(resA.oneSampleT.tStat),
                        df: resA.oneSampleT.df,
                        p: fmtStat(resA.oneSampleT.pValue, 5),
                        d: fmtStat(resA.oneSampleT.cohenD, 3),
                      })}
                    </bdi>
                  </div>
                ) : (
                  <p className="text-xs text-amber-700 dark:text-amber-300">
                    {resA.oneSampleT?.errorCode === "zeroVariance"
                      ? copy.errors.zeroVariance
                      : copy.errors.needTwo}
                  </p>
                )}
              </div>
            )}

            {inferTab === "twoSample" && (
              <div className="space-y-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className={labelCls}>{copy.labels.twoSampleLabel}</label>
                    <select
                      className={inputCls}
                      value={scenarioA.twoSampleType}
                      onChange={(e) =>
                        setScenarioA({ ...scenarioA, twoSampleType: e.target.value as TwoSampleTestType })
                      }
                    >
                      {(["welch", "pooled", "paired"] as TwoSampleTestType[]).map((tt) => (
                        <option key={tt} value={tt}>
                          {copy.twoSampleTypes[tt]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>{copy.labels.altLabel}</label>
                    <select
                      className={inputCls}
                      value={scenarioA.tTestAlt}
                      onChange={(e) =>
                        setScenarioA({ ...scenarioA, tTestAlt: e.target.value as TailAlternative })
                      }
                    >
                      {(["two-sided", "greater", "less"] as TailAlternative[]).map((alt) => (
                        <option key={alt} value={alt}>
                          {copy.tailAlts[alt]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {resA.parse.format !== "twoCol" && (
                  <div>
                    <label className={labelCls}>{copy.shared.scenarioB}</label>
                    <textarea
                      dir="ltr"
                      rows={2}
                      value={rawDraftB}
                      onChange={(e) => setRawDraftB(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-slate-50 p-2 font-mono text-xs dark:border-slate-700 dark:bg-[#050b12]"
                    />
                  </div>
                )}

                {(() => {
                  const tRes = resA.parse.format === "twoCol" ? resA.twoSampleT : resB.twoSampleT;
                  if (!tRes) {
                    return <p className="text-xs text-amber-700 dark:text-amber-300">{copy.errors.needTwoPerGroup}</p>;
                  }
                  if (!tRes.ok) {
                    const errMsg =
                      tRes.errorCode === "unequalLength"
                        ? copy.errors.unequalLength
                        : tRes.errorCode === "zeroVariance"
                          ? copy.errors.zeroVariance
                          : copy.errors.needTwoPerGroup;
                    return <p className="text-xs text-amber-700 dark:text-amber-300">{errMsg}</p>;
                  }
                  return (
                    <div className="space-y-2 rounded-lg bg-slate-950 p-3 text-xs text-white">
                      <bdi dir="ltr" className="block font-mono font-bold tabular-nums">
                        {fmtTpl(copy.outputs.twoSampleTemplate, {
                          t: fmtStat(tRes.tStat),
                          df: fmtStat(tRes.df, 2),
                          p: fmtStat(tRes.pValue, 5),
                          diff: fmtStat(tRes.diffMean),
                          level: scenarioA.ciLevelPct,
                          low: fmtStat(tRes.ciLower),
                          high: fmtStat(tRes.ciUpper),
                          d: fmtStat(tRes.cohenD, 3),
                          g: fmtStat(tRes.hedgesG, 3),
                        })}
                      </bdi>
                      {tRes.fStat !== null && tRes.fPValue !== null && (
                        <bdi dir="ltr" className="block font-mono text-[11px] text-sky-300 tabular-nums">
                          {fmtTpl(copy.outputs.fTestLabel, {
                            f: fmtStat(tRes.fStat, 3),
                            fp: fmtStat(tRes.fPValue, 5),
                          })}
                        </bdi>
                      )}
                    </div>
                  );
                })()}
              </div>
            )}

            {inferTab === "normal" && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                  <div>
                    <label className={labelCls}>{copy.labels.normalMean}</label>
                    <input
                      type="number"
                      step="any"
                      dir="ltr"
                      className={inputCls}
                      value={scenarioA.normalMean}
                      onChange={(e) =>
                        setScenarioA({ ...scenarioA, normalMean: Number(e.target.value) || 0 })
                      }
                    />
                  </div>
                  <div>
                    <label className={labelCls}>{copy.labels.normalSd}</label>
                    <input
                      type="number"
                      step="any"
                      min={0.0001}
                      dir="ltr"
                      className={inputCls}
                      value={scenarioA.normalSd}
                      onChange={(e) =>
                        setScenarioA({ ...scenarioA, normalSd: Math.max(0.0001, Number(e.target.value) || 1) })
                      }
                    />
                  </div>
                  <div>
                    <label className={labelCls}>{copy.labels.normalQuery}</label>
                    <select
                      className={inputCls}
                      value={scenarioA.normalQueryType}
                      onChange={(e) =>
                        setScenarioA({ ...scenarioA, normalQueryType: e.target.value as NormalQueryType })
                      }
                    >
                      {(["less", "greater", "between", "inverse"] as NormalQueryType[]).map((qt) => (
                        <option key={qt} value={qt}>
                          {copy.normalQueries[qt]}
                        </option>
                      ))}
                    </select>
                  </div>
                  {scenarioA.normalQueryType === "inverse" ? (
                    <div className="col-span-2">
                      <label className={labelCls}>{copy.labels.normalProb}</label>
                      <input
                        type="number"
                        step="0.001"
                        min={0.0001}
                        max={0.9999}
                        dir="ltr"
                        className={inputCls}
                        value={scenarioA.normalProb}
                        onChange={(e) =>
                          setScenarioA({ ...scenarioA, normalProb: Number(e.target.value) || 0.95 })
                        }
                      />
                    </div>
                  ) : (
                    <>
                      <div>
                        <label className={labelCls}>{copy.labels.normalX1}</label>
                        <input
                          type="number"
                          step="any"
                          dir="ltr"
                          className={inputCls}
                          value={scenarioA.normalX1}
                          onChange={(e) =>
                            setScenarioA({ ...scenarioA, normalX1: Number(e.target.value) || 0 })
                          }
                        />
                      </div>
                      {scenarioA.normalQueryType === "between" && (
                        <div>
                          <label className={labelCls}>{copy.labels.normalX2}</label>
                          <input
                            type="number"
                            step="any"
                            dir="ltr"
                            className={inputCls}
                            value={scenarioA.normalX2}
                            onChange={(e) =>
                              setScenarioA({ ...scenarioA, normalX2: Number(e.target.value) || 0 })
                            }
                          />
                        </div>
                      )}
                    </>
                  )}
                </div>

                <div className="rounded-lg bg-slate-950 p-3 text-xs text-white">
                  <bdi dir="ltr" className="font-mono font-bold tabular-nums">
                    {resA.normalTool.invX !== null
                      ? fmtTpl(copy.outputs.normalInvResult, {
                          x: fmtStat(resA.normalTool.invX, 4),
                          z: fmtStat(resA.normalTool.zLow, 4),
                        })
                      : fmtTpl(copy.outputs.normalProbResult, {
                          p: fmtStat(resA.normalTool.prob, 6),
                          z:
                            resA.normalTool.zHigh !== null
                              ? `${fmtStat(resA.normalTool.zLow, 3)} .. ${fmtStat(resA.normalTool.zHigh, 3)}`
                              : fmtStat(resA.normalTool.zLow, 4),
                        })}
                  </bdi>
                </div>

                <LiveLineChart
                  title={copy.charts.bellTitle}
                  ariaLabel={copy.charts.bellAria}
                  series={[
                    {
                      id: "bell",
                      label: `N(${scenarioA.normalMean}, ${scenarioA.normalSd}²)`,
                      color: "#f59e0b",
                      points: resA.normalTool.curvePoints,
                    },
                  ]}
                  shadedBand={{
                    fromX: resA.normalTool.shadeFrom,
                    toX: resA.normalTool.shadeTo,
                    color: "#f59e0b",
                  }}
                  xLabel={copy.charts.bellX}
                  yLabel={copy.charts.bellY}
                  xFormat={(v) => fmtStat(v, 1)}
                  yFormat={(v) => fmtStat(v, 4)}
                  height={230}
                />
              </div>
            )}

            {inferTab === "regression" && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="w-48">
                    <label className={labelCls}>{copy.labels.predictXLabel}</label>
                    <input
                      type="number"
                      step="any"
                      dir="ltr"
                      className={inputCls}
                      value={scenarioA.predictX}
                      onChange={(e) =>
                        setScenarioA({ ...scenarioA, predictX: Number(e.target.value) || 0 })
                      }
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => applyPreset(STATS_PRESETS.twoColRegression, "twoCol")}
                    className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-amber-400 dark:border-slate-700 dark:bg-[#0b1521] dark:text-slate-200"
                  >
                    {copy.labels.presetTwoCol}
                  </button>
                </div>

                {!resA.regression ? (
                  <p className="text-xs text-amber-700 dark:text-amber-300">{copy.errors.needThree}</p>
                ) : !resA.regression.ok ? (
                  <p className="text-xs text-amber-700 dark:text-amber-300">
                    {resA.regression.errorCode === "constantX"
                      ? copy.errors.constantX
                      : resA.regression.errorCode === "unequalLength"
                        ? copy.errors.unequalLength
                        : copy.errors.needThree}
                  </p>
                ) : (
                  <>
                    <div className="space-y-1.5 rounded-lg bg-slate-950 p-3 text-xs text-white">
                      <bdi dir="ltr" className="block font-mono font-bold tabular-nums text-amber-300">
                        {fmtTpl(copy.outputs.regEquation, {
                          b0: fmtStat(resA.regression.b0, 4),
                          b1: fmtStat(resA.regression.b1, 4),
                          r: fmtStat(resA.regression.pearsonR, 4),
                        })}
                      </bdi>
                      <div className="flex flex-wrap gap-4 font-mono text-[11px] text-slate-200">
                        <bdi dir="ltr">
                          {copy.outputs.regR2}: {fmtStat(resA.regression.rSquared, 4)} / {fmtStat(resA.regression.adjRSquared, 4)}
                        </bdi>
                        <bdi dir="ltr">
                          {copy.outputs.regSe}: {fmtStat(resA.regression.seEstimate, 4)}
                        </bdi>
                        <bdi dir="ltr">
                          {copy.outputs.regSpearman}: {fmtStat(resA.regression.spearmanRho, 4)}
                        </bdi>
                      </div>
                      <bdi dir="ltr" className="block font-mono text-[11px] text-sky-300 tabular-nums">
                        {fmtTpl(copy.outputs.regSlopeTest, {
                          b1: fmtStat(resA.regression.b1, 4),
                          se: fmtStat(resA.regression.slopeSe, 4),
                          t: fmtStat(resA.regression.slopeT, 4),
                          p: fmtStat(resA.regression.slopeP, 5),
                          low: fmtStat(resA.regression.slopeCiLow, 4),
                          high: fmtStat(resA.regression.slopeCiHigh, 4),
                        })}
                      </bdi>
                      <bdi dir="ltr" className="block font-mono text-[11px] text-emerald-300 tabular-nums">
                        {fmtTpl(copy.outputs.regPred, {
                          x: fmtStat(scenarioA.predictX, 2),
                          yhat: fmtStat(resA.regression.predictedY, 4),
                          ciLow: fmtStat(resA.regression.predMeanCiLow, 4),
                          ciHigh: fmtStat(resA.regression.predMeanCiHigh, 4),
                          piLow: fmtStat(resA.regression.predObsPiLow, 4),
                          piHigh: fmtStat(resA.regression.predObsPiHigh, 4),
                        })}
                      </bdi>
                    </div>

                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                      <LiveLineChart
                        title={copy.charts.scatterTitle}
                        ariaLabel={copy.charts.scatterAria}
                        series={[
                          {
                            id: "pts",
                            label: copy.charts.scatterPoints,
                            color: "#0ea5e9",
                            dotsOnly: true,
                            points: resA.regression.scatterPoints,
                          },
                          {
                            id: "fit",
                            label: copy.charts.regLine,
                            color: "#f59e0b",
                            points: resA.regression.linePoints,
                          },
                        ]}
                        xLabel="x"
                        yLabel="y"
                        xFormat={(v) => fmtStat(v, 2)}
                        yFormat={(v) => fmtStat(v, 2)}
                        allowNegativeY
                        height={230}
                      />

                      <LiveLineChart
                        title={copy.charts.residualTitle}
                        ariaLabel={copy.charts.residualAria}
                        series={[
                          {
                            id: "res",
                            label: copy.charts.residualTitle,
                            color: "#10b981",
                            dotsOnly: true,
                            points: resA.regression.residuals,
                          },
                        ]}
                        xLabel="x"
                        yLabel="y − ŷ"
                        xFormat={(v) => fmtStat(v, 2)}
                        yFormat={(v) => fmtStat(v, 2)}
                        allowNegativeY
                        height={230}
                      />
                    </div>
                  </>
                )}
              </div>
            )}

            {inferTab === "chi" && (
              <div className="space-y-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className={labelCls}>{copy.labels.chiObsLabel}</label>
                    <input
                      type="text"
                      dir="ltr"
                      className={`${inputCls} font-mono`}
                      value={scenarioA.chiObsRaw}
                      onChange={(e) => setScenarioA({ ...scenarioA, chiObsRaw: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>{copy.labels.chiExpLabel}</label>
                    <input
                      type="text"
                      dir="ltr"
                      className={`${inputCls} font-mono`}
                      value={scenarioA.chiExpRaw}
                      onChange={(e) => setScenarioA({ ...scenarioA, chiExpRaw: e.target.value })}
                    />
                  </div>
                </div>

                {resA.chiGof?.ok ? (
                  <div className="rounded-lg bg-slate-950 p-3 text-xs text-white">
                    <bdi dir="ltr" className="font-mono font-bold tabular-nums">
                      {fmtTpl(copy.outputs.chiTemplate, {
                        chi2: fmtStat(resA.chiGof.chi2, 4),
                        df: resA.chiGof.df,
                        p: fmtStat(resA.chiGof.pValue, 5),
                      })}
                    </bdi>
                  </div>
                ) : (
                  <p className="text-xs text-amber-700 dark:text-amber-300">
                    {resA.chiGof?.errorCode === "mismatch"
                      ? copy.errors.mismatch
                      : resA.chiGof?.errorCode === "badExpected"
                        ? copy.errors.badExpected
                        : copy.errors.needTwo}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Quick Test Chooser Guide */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
            <h3 className="mb-2 text-xs font-bold text-slate-800 dark:text-slate-100">
              {copy.labels.testChooserTitle}
            </h3>
            <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
              <li>• {copy.testChooser.oneCol}</li>
              <li>• {copy.testChooser.twoGroup}</li>
              <li>• {copy.testChooser.paired}</li>
              <li>• {copy.testChooser.corr}</li>
              <li>• {copy.testChooser.counts}</li>
            </ul>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <ScenarioCompare
            title={copy.labels.compareMode}
            labelA={copy.shared.scenarioA}
            labelB={copy.shared.scenarioB}
            copyAToBLabel={copy.shared.copyAToB}
            resetLabel={copy.shared.reset}
            onCopyAToB={() => {
              setRawDraftB(rawDraftA);
              setScenarioB({ ...scenarioA, rawData: rawDraftA });
            }}
            onReset={() => {
              const defA = createDefaultStatsScenarioA();
              const defB = createDefaultStatsScenarioB();
              setRawDraftA(defA.rawData);
              setRawDraftB(defB.rawData);
              setScenarioA(defA);
              setScenarioB(defB);
            }}
            panelA={
              <div className="space-y-2.5">
                <textarea
                  dir="ltr"
                  rows={4}
                  value={rawDraftA}
                  onChange={(e) => setRawDraftA(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white p-2.5 font-mono text-xs dark:border-slate-700 dark:bg-[#0b1521]"
                />
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-600 dark:text-slate-300">
                    {fmtTpl(copy.parseSummary.parsedCount, { n: resA.parse.x.length })}
                  </span>
                  <label className="cursor-pointer font-semibold text-amber-700 hover:underline dark:text-amber-300">
                    {copy.labels.uploadFile}
                    <input
                      type="file"
                      accept=".csv,.txt"
                      className="hidden"
                      onChange={(e) => handleFileUpload(e, "A")}
                    />
                  </label>
                </div>
              </div>
            }
            panelB={
              <div className="space-y-2.5">
                <textarea
                  dir="ltr"
                  rows={4}
                  value={rawDraftB}
                  onChange={(e) => setRawDraftB(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white p-2.5 font-mono text-xs dark:border-slate-700 dark:bg-[#0b1521]"
                />
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-600 dark:text-slate-300">
                    {fmtTpl(copy.parseSummary.parsedCount, { n: resB.parse.x.length })}
                  </span>
                  <label className="cursor-pointer font-semibold text-sky-700 hover:underline dark:text-sky-300">
                    {copy.labels.uploadFile}
                    <input
                      type="file"
                      accept=".csv,.txt"
                      className="hidden"
                      onChange={(e) => handleFileUpload(e, "B")}
                    />
                  </label>
                </div>
              </div>
            }
            deltaTitle={copy.shared.deltaTitle}
            metricColLabel={copy.shared.metricCol}
            deltaColLabel={copy.shared.deltaCol}
            pctColLabel={copy.shared.pctCol}
            statusColLabel={copy.shared.statusCol}
            betterLabel={copy.shared.better}
            worseLabel={copy.shared.worse}
            sameLabel={copy.shared.same}
            rows={compareRows}
          />

          {/* Automatic Two-Sample Comparison Card */}
          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#09121c]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                {copy.outputs.twoSampleHeading}
              </h4>
              <select
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-[#0b1521]"
                value={scenarioA.twoSampleType}
                onChange={(e) =>
                  setScenarioA({ ...scenarioA, twoSampleType: e.target.value as TwoSampleTestType })
                }
              >
                {(["welch", "pooled", "paired"] as TwoSampleTestType[]).map((tt) => (
                  <option key={tt} value={tt}>
                    {copy.twoSampleTypes[tt]}
                  </option>
                ))}
              </select>
            </div>
            {resB.twoSampleT?.ok ? (
              <div className="rounded-lg bg-slate-950 p-3 text-xs text-white">
                <bdi dir="ltr" className="font-mono font-bold tabular-nums">
                  {fmtTpl(copy.outputs.twoSampleTemplate, {
                    t: fmtStat(resB.twoSampleT.tStat),
                    df: fmtStat(resB.twoSampleT.df, 2),
                    p: fmtStat(resB.twoSampleT.pValue, 5),
                    diff: fmtStat(resB.twoSampleT.diffMean),
                    level: scenarioA.ciLevelPct,
                    low: fmtStat(resB.twoSampleT.ciLower),
                    high: fmtStat(resB.twoSampleT.ciUpper),
                    d: fmtStat(resB.twoSampleT.cohenD, 3),
                    g: fmtStat(resB.twoSampleT.hedgesG, 3),
                  })}
                </bdi>
              </div>
            ) : (
              <p className="text-xs text-amber-700 dark:text-amber-300">
                {resB.twoSampleT?.errorCode === "unequalLength"
                  ? copy.errors.unequalLength
                  : copy.errors.needTwoPerGroup}
              </p>
            )}
          </div>

          <LiveBarChart
            title={copy.charts.histTitle}
            ariaLabel={copy.charts.histAria}
            items={overlaidHistItems}
            labelA={copy.shared.scenarioA}
            labelB={copy.shared.scenarioB}
            yFormat={(v) => String(Math.round(v))}
            emptyLabel={copy.charts.emptyChart}
          />
        </div>
      )}

      <p className="text-[11px] text-slate-500 dark:text-slate-400">
        {copy.disclaimerNote}
      </p>
    </div>
  );
}
