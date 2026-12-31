"use client";

import React, { useEffect, useId, useMemo, useState } from "react";
import { getModernPhase3Bundle } from "@/i18n/expansion/modern3";
import type { LocaleCode } from "@/i18n/translations";
import {
  BLS_MAX_YEAR,
  BLS_MIN_YEAR,
  CPI_LATEST_READING,
  CPI_SOURCE_META,
  CURRENCY_CODES,
  formatMoney,
  type IndexSourceMode,
  type InflationMode,
} from "@/lib/expansion/inflationConfig";
import {
  calculateInflation,
  createDefaultInflationScenarioA,
  createDefaultInflationScenarioB,
  type InflationInput,
} from "@/lib/expansion/inflationMath";
import { DonutChart } from "@/components/viral/SimpleChart";
import { LiveBarChart, LiveLineChart } from "@/components/expansion/shared/LiveChart";
import { ScenarioCompare, type DeltaRow } from "@/components/expansion/shared/ScenarioCompare";
import { CsvExportButton, csvNum, type CsvCell } from "@/components/expansion/shared/CsvExportButton";

interface InflationEnhancedProps {
  locale: LocaleCode;
}

function numOrZero(val: string): number {
  const n = Number(val);
  return Number.isFinite(n) ? n : 0;
}

function formatCompactMoney(val: number): string {
  if (!Number.isFinite(val)) return "0";
  const abs = Math.abs(val);
  if (abs >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${(val / 1_000).toFixed(0)}k`;
  return String(Math.round(val));
}

function InflationFormPanel({
  prefix,
  state,
  onChange,
  copy,
  compact = false,
}: {
  prefix: string;
  state: InflationInput;
  onChange: (next: InflationInput) => void;
  copy: ReturnType<typeof getModernPhase3Bundle>["inflation"];
  compact?: boolean;
}) {
  const patch = <K extends keyof InflationInput>(key: K, value: InflationInput[K]) => {
    onChange({ ...state, [key]: value });
  };

  const inputCls =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20 dark:border-slate-700 dark:bg-[#0b1521] dark:text-slate-100";
  const labelCls = "mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300";
  const gridCols = compact ? "sm:grid-cols-2" : "sm:grid-cols-3";

  const yearsList = useMemo(() => {
    const arr: number[] = [];
    for (let y = BLS_MIN_YEAR; y <= BLS_MAX_YEAR; y++) arr.push(y);
    return arr;
  }, []);

  return (
    <div className="space-y-4">
      {/* Mode Tabs */}
      <div className="flex flex-wrap gap-1.5">
        {(["historical", "forward", "salaryTracker", "realReturn"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => patch("mode", m as InflationMode)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
              state.mode === m
                ? "border-amber-500 bg-amber-500 text-white"
                : "border-slate-300 bg-white text-slate-700 hover:border-amber-400 dark:border-slate-700 dark:bg-[#0b1521] dark:text-slate-200"
            }`}
          >
            {copy.modes[m]}
          </button>
        ))}
      </div>

      <div className={`grid grid-cols-1 gap-3 ${gridCols}`}>
        <div>
          <label htmlFor={`${prefix}-currency`} className={labelCls}>
            {copy.labels.currency}
          </label>
          <select
            id={`${prefix}-currency`}
            className={inputCls}
            value={state.currency}
            onChange={(e) => patch("currency", e.target.value)}
          >
            {CURRENCY_CODES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor={`${prefix}-amount`} className={labelCls}>
            {copy.labels.amount}
          </label>
          <input
            id={`${prefix}-amount`}
            type="number"
            min={0}
            step={100}
            dir="ltr"
            className={inputCls}
            value={state.amount}
            onChange={(e) => patch("amount", numOrZero(e.target.value))}
          />
        </div>

        {state.mode === "historical" ? (
          <>
            <div>
              <label htmlFor={`${prefix}-src`} className={labelCls}>
                {copy.labels.indexSource}
              </label>
              <select
                id={`${prefix}-src`}
                className={inputCls}
                value={state.indexSource}
                onChange={(e) => patch("indexSource", e.target.value as IndexSourceMode)}
              >
                <option value="usCpiU">{copy.indexSources.usCpiU}</option>
                <option value="custom">{copy.indexSources.custom}</option>
              </select>
            </div>

            {state.indexSource === "usCpiU" ? (
              <>
                <div>
                  <label htmlFor={`${prefix}-sy`} className={labelCls}>
                    {copy.labels.startYear}
                  </label>
                  <select
                    id={`${prefix}-sy`}
                    className={inputCls}
                    value={state.startYear}
                    onChange={(e) => patch("startYear", numOrZero(e.target.value))}
                  >
                    {yearsList.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor={`${prefix}-ey`} className={labelCls}>
                    {copy.labels.endYear}
                  </label>
                  <select
                    id={`${prefix}-ey`}
                    className={inputCls}
                    value={state.endYear}
                    onChange={(e) => patch("endYear", numOrZero(e.target.value))}
                  >
                    {yearsList.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            ) : (
              <>
                <div>
                  <label htmlFor={`${prefix}-scpi`} className={labelCls}>
                    {copy.labels.customStartCpi}
                  </label>
                  <input
                    id={`${prefix}-scpi`}
                    type="number"
                    min={0.01}
                    step={1}
                    dir="ltr"
                    className={inputCls}
                    value={state.customStartCpi}
                    onChange={(e) => patch("customStartCpi", numOrZero(e.target.value))}
                  />
                </div>

                <div>
                  <label htmlFor={`${prefix}-ecpi`} className={labelCls}>
                    {copy.labels.customEndCpi}
                  </label>
                  <input
                    id={`${prefix}-ecpi`}
                    type="number"
                    min={0.01}
                    step={1}
                    dir="ltr"
                    className={inputCls}
                    value={state.customEndCpi}
                    onChange={(e) => patch("customEndCpi", numOrZero(e.target.value))}
                  />
                </div>

                <div>
                  <label htmlFor={`${prefix}-syc`} className={labelCls}>
                    {copy.labels.startYear}
                  </label>
                  <input
                    id={`${prefix}-syc`}
                    type="number"
                    dir="ltr"
                    className={inputCls}
                    value={state.startYear}
                    onChange={(e) => patch("startYear", numOrZero(e.target.value))}
                  />
                </div>

                <div>
                  <label htmlFor={`${prefix}-eyc`} className={labelCls}>
                    {copy.labels.endYear}
                  </label>
                  <input
                    id={`${prefix}-eyc`}
                    type="number"
                    dir="ltr"
                    className={inputCls}
                    value={state.endYear}
                    onChange={(e) => patch("endYear", numOrZero(e.target.value))}
                  />
                </div>
              </>
            )}
          </>
        ) : (
          <>
            <div>
              <label htmlFor={`${prefix}-inf`} className={labelCls}>
                {copy.labels.assumedInflationPct}
              </label>
              <input
                id={`${prefix}-inf`}
                type="number"
                min={-20}
                max={50}
                step={0.1}
                dir="ltr"
                className={inputCls}
                value={state.assumedInflationPct}
                onChange={(e) => patch("assumedInflationPct", numOrZero(e.target.value))}
              />
            </div>

            <div>
              <label htmlFor={`${prefix}-hz`} className={labelCls}>
                {copy.labels.horizonYears}
              </label>
              <input
                id={`${prefix}-hz`}
                type="number"
                min={0}
                max={80}
                step={1}
                dir="ltr"
                className={inputCls}
                value={state.horizonYears}
                onChange={(e) => patch("horizonYears", numOrZero(e.target.value))}
              />
            </div>

            {state.mode === "salaryTracker" && (
              <div>
                <label htmlFor={`${prefix}-sal`} className={labelCls}>
                  {copy.labels.salaryRaisePct}
                </label>
                <input
                  id={`${prefix}-sal`}
                  type="number"
                  min={-20}
                  max={50}
                  step={0.1}
                  dir="ltr"
                  className={inputCls}
                  value={state.salaryRaisePct}
                  onChange={(e) => patch("salaryRaisePct", numOrZero(e.target.value))}
                />
              </div>
            )}

            <div>
              <label htmlFor={`${prefix}-nom`} className={labelCls}>
                {copy.labels.nominalReturnPct}
              </label>
              <input
                id={`${prefix}-nom`}
                type="number"
                min={-20}
                max={50}
                step={0.1}
                dir="ltr"
                className={inputCls}
                value={state.nominalReturnPct}
                onChange={(e) => patch("nominalReturnPct", numOrZero(e.target.value))}
              />
            </div>
          </>
        )}
      </div>

      {/* 2-Stage Inflation Path Toggle for non-historical modes */}
      {state.mode !== "historical" && (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-700/70 dark:bg-slate-900/40">
          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={state.enableSecondPeriod}
              onChange={(e) => patch("enableSecondPeriod", e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-amber-500 focus:ring-amber-500"
            />
            <span>{copy.labels.enableSecondPeriod}</span>
          </label>
          {state.enableSecondPeriod && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor={`${prefix}-p1y`} className={labelCls}>
                  {copy.labels.firstPeriodYears}
                </label>
                <input
                  id={`${prefix}-p1y`}
                  type="number"
                  min={0}
                  max={80}
                  dir="ltr"
                  className={inputCls}
                  value={state.firstPeriodYears}
                  onChange={(e) => patch("firstPeriodYears", numOrZero(e.target.value))}
                />
              </div>
              <div>
                <label htmlFor={`${prefix}-p2r`} className={labelCls}>
                  {copy.labels.secondPeriodRatePct}
                </label>
                <input
                  id={`${prefix}-p2r`}
                  type="number"
                  min={-20}
                  max={50}
                  step={0.1}
                  dir="ltr"
                  className={inputCls}
                  value={state.secondPeriodRatePct}
                  onChange={(e) => patch("secondPeriodRatePct", numOrZero(e.target.value))}
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function InflationEnhanced({ locale }: InflationEnhancedProps) {
  const uid = useId();
  const copy = useMemo(() => getModernPhase3Bundle(locale).inflation, [locale]);

  const [compareMode, setCompareMode] = useState(false);
  const [rawA, setRawA] = useState<InflationInput>(() => createDefaultInflationScenarioA());
  const [rawB, setRawB] = useState<InflationInput>(() => createDefaultInflationScenarioB());
  const [debouncedA, setDebouncedA] = useState<InflationInput>(rawA);
  const [debouncedB, setDebouncedB] = useState<InflationInput>(rawB);
  const [showTable, setShowTable] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => {
      setDebouncedA(rawA);
      setDebouncedB(rawB);
    }, 100);
    return () => clearTimeout(id);
  }, [rawA, rawB]);

  const resA = useMemo(() => calculateInflation(debouncedA), [debouncedA]);
  const resB = useMemo(() => calculateInflation(debouncedB), [debouncedB]);

  const fmt = (val: number, cur = debouncedA.currency) => formatMoney(val, cur, locale);

  const errorText = (code: string) => {
    const map = copy.errors as Record<string, string>;
    return map[code] ?? code;
  };

  const lineSeries = useMemo(() => {
    if (!resA.isValid || resA.rows.length === 0) return [];
    const series = [
      {
        id: "adj",
        label: copy.charts.seriesAdjusted,
        color: "#f59e0b",
        fillColor: "rgba(245,158,11,0.12)",
        points: resA.rows.map((r) => ({ x: r.year, y: r.adjustedValue })),
      },
      {
        id: "pp",
        label: copy.charts.seriesPower,
        color: "#0ea5e9",
        dashed: true,
        points: resA.rows.map((r) => ({ x: r.year, y: r.purchasingPowerValue })),
      },
    ];
    if (debouncedA.mode === "salaryTracker") {
      series.push({
        id: "sal",
        label: copy.outputs.colSalaryRaise,
        color: "#10b981",
        dashed: false,
        points: resA.rows.map((r) => ({ x: r.year, y: r.salaryAtRaise ?? r.adjustedValue })),
      });
    }
    return series;
  }, [resA, debouncedA.mode, copy]);

  const compareSeries = useMemo(() => {
    const out = [];
    if (resA.isValid && resA.rows.length > 0) {
      out.push({
        id: "scenA",
        label: copy.shared.scenarioA,
        color: "#f59e0b",
        fillColor: "rgba(245,158,11,0.10)",
        points: resA.rows.map((r) => ({ x: r.year, y: r.adjustedValue })),
      });
    }
    if (resB.isValid && resB.rows.length > 0) {
      out.push({
        id: "scenB",
        label: copy.shared.scenarioB,
        color: "#0ea5e9",
        dashed: true,
        points: resB.rows.map((r) => ({ x: r.year, y: r.adjustedValue })),
      });
    }
    return out;
  }, [resA, resB, copy.shared.scenarioA, copy.shared.scenarioB]);

  const barItems = useMemo(() => {
    return resA.rows.slice(1).map((r) => ({
      label: String(r.year),
      valueA: r.yearlyRatePct,
    }));
  }, [resA.rows]);

  const donutSegments = useMemo(
    () => [
      { label: copy.charts.donutReal, value: Math.max(0, resA.realValueOfNominal), displayValue: fmt(resA.realValueOfNominal), color: "#0ea5e9" },
      { label: copy.charts.donutEroded, value: Math.max(0, resA.erodedAmount), displayValue: fmt(resA.erodedAmount), color: "#f43f5e" },
    ],
    [resA.realValueOfNominal, resA.erodedAmount, debouncedA.currency, copy.charts.donutReal, copy.charts.donutEroded, locale]
  );

  const deltaRows: DeltaRow[] = useMemo(
    () => [
      {
        key: "adj",
        label: copy.outputs.adjustedValue,
        displayA: fmt(resA.adjustedValue, debouncedA.currency),
        displayB: fmt(resB.adjustedValue, debouncedB.currency),
        valueA: resA.adjustedValue,
        valueB: resB.adjustedValue,
        formatDelta: (d) => fmt(d, debouncedA.currency),
        betterWhen: "lower",
      },
      {
        key: "cum",
        label: copy.outputs.cumulativePct,
        displayA: `${resA.cumulativePct.toFixed(2)}%`,
        displayB: `${resB.cumulativePct.toFixed(2)}%`,
        valueA: resA.cumulativePct,
        valueB: resB.cumulativePct,
        formatDelta: (d) => `${d >= 0 ? "+" : ""}${d.toFixed(2)}%`,
        betterWhen: "lower",
      },
      {
        key: "cagr",
        label: copy.outputs.avgAnnualPct,
        displayA: `${resA.avgAnnualPct.toFixed(2)}%`,
        displayB: `${resB.avgAnnualPct.toFixed(2)}%`,
        valueA: resA.avgAnnualPct,
        valueB: resB.avgAnnualPct,
        formatDelta: (d) => `${d >= 0 ? "+" : ""}${d.toFixed(2)}%`,
        betterWhen: "lower",
      },
      {
        key: "pp",
        label: copy.outputs.purchasingPowerPct,
        displayA: `${resA.purchasingPowerPct.toFixed(2)}%`,
        displayB: `${resB.purchasingPowerPct.toFixed(2)}%`,
        valueA: resA.purchasingPowerPct,
        valueB: resB.purchasingPowerPct,
        formatDelta: (d) => `${d >= 0 ? "+" : ""}${d.toFixed(2)}%`,
        betterWhen: "higher",
      },
      {
        key: "realRet",
        label: copy.outputs.realReturnExact,
        displayA: `${resA.realReturnExactPct.toFixed(2)}%`,
        displayB: `${resB.realReturnExactPct.toFixed(2)}%`,
        valueA: resA.realReturnExactPct,
        valueB: resB.realReturnExactPct,
        formatDelta: (d) => `${d >= 0 ? "+" : ""}${d.toFixed(2)}%`,
        betterWhen: "higher",
      },
      {
        key: "eroded",
        label: copy.outputs.erodedAmount,
        displayA: fmt(resA.erodedAmount, debouncedA.currency),
        displayB: fmt(resB.erodedAmount, debouncedB.currency),
        valueA: resA.erodedAmount,
        valueB: resB.erodedAmount,
        formatDelta: (d) => fmt(d, debouncedA.currency),
        betterWhen: "lower",
      },
    ],
    [resA, resB, debouncedA.currency, debouncedB.currency, copy]
  );

  const getCsvRows = (): CsvCell[][] => [
    [copy.csv.sectionMeta],
    [copy.csv.colField, copy.csv.colValueA, ...(compareMode ? [copy.csv.colValueB] : [])],
    ["Calculator", "purchasing-power-inflation", ...(compareMode ? ["purchasing-power-inflation"] : [])],
    ["Locale", locale, ...(compareMode ? [locale] : [])],
    ["Mode", debouncedA.mode, ...(compareMode ? [debouncedB.mode] : [])],
    ["Currency", debouncedA.currency, ...(compareMode ? [debouncedB.currency] : [])],
    ["BLS_Latest", `${CPI_LATEST_READING.period} (${CPI_LATEST_READING.indexValue} / ${CPI_LATEST_READING.yoyPct}%)`],
    [],
    [copy.csv.sectionSummary],
    [copy.csv.colField, copy.csv.colValueA, ...(compareMode ? [copy.csv.colValueB, copy.csv.colDelta] : [])],
    [copy.outputs.adjustedValue, csvNum(resA.adjustedValue), ...(compareMode ? [csvNum(resB.adjustedValue), csvNum(resB.adjustedValue - resA.adjustedValue)] : [])],
    [copy.outputs.cumulativePct, csvNum(resA.cumulativePct), ...(compareMode ? [csvNum(resB.cumulativePct), csvNum(resB.cumulativePct - resA.cumulativePct)] : [])],
    [copy.outputs.avgAnnualPct, csvNum(resA.avgAnnualPct), ...(compareMode ? [csvNum(resB.avgAnnualPct), csvNum(resB.avgAnnualPct - resA.avgAnnualPct)] : [])],
    [copy.outputs.purchasingPowerPct, csvNum(resA.purchasingPowerPct), ...(compareMode ? [csvNum(resB.purchasingPowerPct), csvNum(resB.purchasingPowerPct - resA.purchasingPowerPct)] : [])],
    [copy.outputs.realReturnExact, csvNum(resA.realReturnExactPct), ...(compareMode ? [csvNum(resB.realReturnExactPct), csvNum(resB.realReturnExactPct - resA.realReturnExactPct)] : [])],
    [copy.outputs.erodedAmount, csvNum(resA.erodedAmount), ...(compareMode ? [csvNum(resB.erodedAmount), csvNum(resB.erodedAmount - resA.erodedAmount)] : [])],
    [],
    [copy.csv.sectionRows],
    [
      copy.outputs.colYear,
      copy.outputs.colCpi,
      copy.outputs.colYearlyPct,
      copy.outputs.colCumPct,
      copy.outputs.colAdjusted,
      copy.outputs.colPurchasingPower,
      ...(debouncedA.mode === "salaryTracker" ? [copy.outputs.colSalaryRaise] : []),
    ],
    ...resA.rows.map((r) => [
      r.year,
      csvNum(r.cpiIndex, 3),
      csvNum(r.yearlyRatePct),
      csvNum(r.cumulativePct),
      csvNum(r.adjustedValue),
      csvNum(r.purchasingPowerValue),
      ...(debouncedA.mode === "salaryTracker" ? [csvNum(r.salaryAtRaise)] : []),
    ]),
  ];

  return (
    <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-[#0b1521]">
      {/* Top Bar: Latest BLS badge, Mode Toggle, CSV Export */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setCompareMode(false)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                !compareMode
                  ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              {copy.labels.singleMode}
            </button>
            <button
              type="button"
              onClick={() => setCompareMode(true)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                compareMode
                  ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              {copy.labels.compareMode}
            </button>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-200">
            <span>{copy.latestBadge}:</span>
            <bdi dir="ltr">
              {CPI_LATEST_READING.indexValue.toFixed(3)} · +{CPI_LATEST_READING.yoyPct.toFixed(1)}% YoY
            </bdi>
          </span>
        </div>

        <CsvExportButton label={copy.shared.exportCsv} slug="purchasing-power-inflation" getRows={getCsvRows} />
      </div>

      {!compareMode ? (
        <>
          <InflationFormPanel prefix={`${uid}-a`} state={rawA} onChange={setRawA} copy={copy} />

          {!resA.isValid && (
            <div className="rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs font-medium text-rose-800 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-200">
              {resA.errors.map(errorText).join(" · ")}
            </div>
          )}

          {resA.isValid && (
            <div className="space-y-6">
              {(resA.isDeflation || resA.isReverse) && (
                <div className="flex flex-wrap gap-2">
                  {resA.isDeflation && (
                    <span className="rounded-md border border-sky-300 bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-800 dark:border-sky-500/40 dark:bg-sky-500/10 dark:text-sky-200">
                      {copy.outputs.deflationBadge}
                    </span>
                  )}
                  {resA.isReverse && (
                    <span className="rounded-md border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200">
                      {copy.outputs.reverseBadge}
                    </span>
                  )}
                </div>
              )}

              {/* KPI Grid */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-amber-300/70 bg-amber-50/60 p-4 dark:border-amber-500/35 dark:bg-amber-500/10">
                  <div className="text-xs font-medium text-amber-800 dark:text-amber-300">{copy.outputs.adjustedValue}</div>
                  <div className="mt-1 text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                    <bdi dir="ltr">{fmt(resA.adjustedValue)}</bdi>
                  </div>
                </div>

                <div className="rounded-xl border border-rose-300/70 bg-rose-50/60 p-4 dark:border-rose-500/35 dark:bg-rose-500/10">
                  <div className="text-xs font-medium text-rose-800 dark:text-rose-300">{copy.outputs.cumulativePct}</div>
                  <div className="mt-1 text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                    <bdi dir="ltr">{resA.cumulativePct >= 0 ? "+" : ""}{resA.cumulativePct.toFixed(2)}%</bdi>
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-400">
                    {copy.outputs.avgAnnualPct}: <bdi dir="ltr">{resA.avgAnnualPct.toFixed(2)}%</bdi>
                  </div>
                </div>

                <div className="rounded-xl border border-sky-300/70 bg-sky-50/60 p-4 dark:border-sky-500/35 dark:bg-sky-500/10">
                  <div className="text-xs font-medium text-sky-800 dark:text-sky-300">{copy.outputs.purchasingPowerPct}</div>
                  <div className="mt-1 text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                    <bdi dir="ltr">{resA.purchasingPowerPct.toFixed(2)}%</bdi>
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-400">
                    {copy.outputs.what100Buys}: <bdi dir="ltr">{fmt(resA.what100BuysNow)}</bdi>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/50">
                  <div className="text-xs font-medium text-slate-600 dark:text-slate-400">{copy.outputs.realValueRemaining}</div>
                  <div className="mt-1 text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                    <bdi dir="ltr">{fmt(resA.realValueOfNominal)}</bdi>
                  </div>
                  <div className="mt-0.5 text-[11px] text-rose-700 dark:text-rose-400">
                    {copy.outputs.erodedAmount}: <bdi dir="ltr">{fmt(resA.erodedAmount)}</bdi>
                  </div>
                </div>
              </div>

              {/* Detail Cards: Doubling Time, Fisher Real Return, Salary Gap */}
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs dark:border-slate-700/70 dark:bg-slate-900/40">
                  <div className="font-bold text-slate-900 dark:text-white">{copy.outputs.doublingExact}</div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-600 dark:text-slate-400">{copy.outputs.doublingExact}</span>
                    <bdi dir="ltr" className="font-semibold tabular-nums">
                      {resA.doublingTimeExact !== null ? `${resA.doublingTimeExact.toFixed(2)} ${copy.outputs.yearsUnit}` : "—"}
                    </bdi>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-600 dark:text-slate-400">{copy.outputs.doublingRule72}</span>
                    <bdi dir="ltr" className="font-semibold tabular-nums">
                      {resA.doublingTimeRule72 !== null ? `${resA.doublingTimeRule72.toFixed(2)} ${copy.outputs.yearsUnit}` : "—"}
                    </bdi>
                  </div>
                </div>

                <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs dark:border-slate-700/70 dark:bg-slate-900/40">
                  <div className="font-bold text-slate-900 dark:text-white">{copy.outputs.realReturnExact}</div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-600 dark:text-slate-400">{copy.outputs.realReturnExact}</span>
                    <bdi dir="ltr" className="font-semibold tabular-nums">{resA.realReturnExactPct.toFixed(2)}%</bdi>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-600 dark:text-slate-400">{copy.outputs.realReturnApprox}</span>
                    <bdi dir="ltr" className="font-semibold tabular-nums">{resA.realReturnApproxPct.toFixed(2)}%</bdi>
                  </div>
                </div>

                <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs dark:border-slate-700/70 dark:bg-slate-900/40">
                  <div className="font-bold text-slate-900 dark:text-white">{copy.outputs.salaryNeeded}</div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-600 dark:text-slate-400">{copy.outputs.salaryNeeded}</span>
                    <bdi dir="ltr" className="font-semibold tabular-nums">{fmt(resA.salaryNeededToKeepPace)}</bdi>
                  </div>
                  {debouncedA.mode === "salaryTracker" && (
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-600 dark:text-slate-400">{copy.outputs.salaryGap}</span>
                      <bdi
                        dir="ltr"
                        className={`font-semibold tabular-nums ${
                          resA.salaryGapVsInflation >= 0
                            ? "text-emerald-700 dark:text-emerald-400"
                            : "text-rose-700 dark:text-rose-400"
                        }`}
                      >
                        {fmt(resA.salaryGapVsInflation)}
                      </bdi>
                    </div>
                  )}
                </div>
              </div>

              {/* 3 Charts */}
              <div className="space-y-4">
                <LiveLineChart
                  title={copy.charts.lineTitle}
                  ariaLabel={copy.charts.lineAria}
                  series={lineSeries}
                  xLabel={copy.charts.lineX}
                  yLabel={copy.charts.lineY}
                  xFormat={(x) => String(Math.round(x))}
                  yFormat={formatCompactMoney}
                  emptyLabel={copy.charts.emptyChart}
                />

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  <LiveBarChart
                    title={copy.charts.barTitle}
                    ariaLabel={copy.charts.barAria}
                    items={barItems}
                    labelA={copy.outputs.colYearlyPct}
                    colorA="#f59e0b"
                    yFormat={(y) => `${y.toFixed(1)}%`}
                    emptyLabel={copy.charts.emptyChart}
                  />

                  <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50/50 p-4 dark:border-slate-700/70 dark:bg-slate-900/30">
                    <h3 className="mb-3 self-start text-sm font-bold text-slate-900 dark:text-white">
                      {copy.charts.donutTitle}
                    </h3>
                    <DonutChart
                      segments={donutSegments}
                      centerLabel={copy.charts.donutCenter}
                      centerValue={`${resA.purchasingPowerPct.toFixed(0)}%`}
                      ariaLabel={copy.charts.donutAria}
                    />
                  </div>
                </div>
              </div>

              {/* Collapsible Year-by-Year Table */}
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setShowTable((v) => !v)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
                >
                  {showTable ? copy.labels.hideTable : copy.labels.showTable}
                </button>
                {showTable && (
                  <div className="max-h-96 overflow-auto rounded-xl border border-slate-200 dark:border-slate-700">
                    <table className="w-full min-w-[640px] border-collapse text-xs">
                      <thead className="sticky top-0 bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        <tr>
                          <th className="px-2 py-2 text-start">{copy.outputs.colYear}</th>
                          <th className="px-2 py-2 text-end">{copy.outputs.colCpi}</th>
                          <th className="px-2 py-2 text-end">{copy.outputs.colYearlyPct}</th>
                          <th className="px-2 py-2 text-end">{copy.outputs.colCumPct}</th>
                          <th className="px-2 py-2 text-end">{copy.outputs.colAdjusted}</th>
                          <th className="px-2 py-2 text-end">{copy.outputs.colPurchasingPower}</th>
                          {debouncedA.mode === "salaryTracker" && (
                            <th className="px-2 py-2 text-end">{copy.outputs.colSalaryRaise}</th>
                          )}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {resA.rows.map((r) => (
                          <tr key={r.year} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                            <td className="px-2 py-1.5 tabular-nums"><bdi dir="ltr">{r.year}</bdi></td>
                            <td className="px-2 py-1.5 text-end tabular-nums"><bdi dir="ltr">{r.cpiIndex?.toFixed(3) ?? "—"}</bdi></td>
                            <td className="px-2 py-1.5 text-end tabular-nums"><bdi dir="ltr">{r.yearlyRatePct.toFixed(2)}%</bdi></td>
                            <td className="px-2 py-1.5 text-end tabular-nums"><bdi dir="ltr">{r.cumulativePct.toFixed(2)}%</bdi></td>
                            <td className="px-2 py-1.5 text-end font-medium tabular-nums"><bdi dir="ltr">{fmt(r.adjustedValue)}</bdi></td>
                            <td className="px-2 py-1.5 text-end tabular-nums"><bdi dir="ltr">{fmt(r.purchasingPowerValue)}</bdi></td>
                            {debouncedA.mode === "salaryTracker" && (
                              <td className="px-2 py-1.5 text-end tabular-nums"><bdi dir="ltr">{fmt(r.salaryAtRaise ?? r.adjustedValue)}</bdi></td>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="space-y-6">
          <ScenarioCompare
            title={copy.labels.compareMode}
            labelA={copy.shared.scenarioA}
            labelB={copy.shared.scenarioB}
            copyAToBLabel={copy.shared.copyAToB}
            resetLabel={copy.shared.reset}
            onCopyAToB={() => setRawB({ ...rawA })}
            onReset={() => {
              setRawA(createDefaultInflationScenarioA());
              setRawB(createDefaultInflationScenarioB());
            }}
            panelA={<InflationFormPanel prefix={`${uid}-ca`} state={rawA} onChange={setRawA} copy={copy} compact />}
            panelB={<InflationFormPanel prefix={`${uid}-cb`} state={rawB} onChange={setRawB} copy={copy} compact />}
            deltaTitle={copy.shared.deltaTitle}
            metricColLabel={copy.shared.metricCol}
            deltaColLabel={copy.shared.deltaCol}
            pctColLabel={copy.shared.pctCol}
            statusColLabel={copy.shared.statusCol}
            betterLabel={copy.shared.better}
            worseLabel={copy.shared.worse}
            sameLabel={copy.shared.same}
            rows={deltaRows}
          />

          <LiveLineChart
            title={`${copy.charts.lineTitle} (${copy.charts.seriesAdjusted})`}
            ariaLabel={copy.charts.lineAria}
            series={compareSeries}
            xLabel={copy.charts.lineX}
            yLabel={copy.charts.lineY}
            xFormat={(x) => String(Math.round(x))}
            yFormat={formatCompactMoney}
            emptyLabel={copy.charts.emptyChart}
          />
        </div>
      )}

      {/* Source & Disclaimer */}
      <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 text-[11px] leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-400">
        <p>
          {copy.sourceNote} — <bdi dir="ltr">{CPI_SOURCE_META.seriesName} ({CPI_SOURCE_META.lastVerified})</bdi>
        </p>
        <p className="font-medium text-slate-700 dark:text-slate-300">{copy.disclaimerNote}</p>
      </div>
    </div>
  );
}
