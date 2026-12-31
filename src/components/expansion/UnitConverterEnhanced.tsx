"use client";

import React, { useEffect, useId, useMemo, useState } from "react";
import { getModernPhase4Bundle } from "@/i18n/expansion/modern4";
import type { LocaleCode } from "@/i18n/translations";
import {
  UNIT_CATEGORIES,
  UNIT_CATEGORY_MAP,
  UNIT_REF_META,
  type UnitCategoryId,
} from "@/lib/expansion/unitConverterConfig";
import {
  batchConvertUnits,
  calculateUnitConversion,
  createDefaultUnitScenarioA,
  createDefaultUnitScenarioB,
  formatCleanNumber,
  type UnitScenarioInput,
} from "@/lib/expansion/unitConverterMath";
import { LiveBarChart, LiveLineChart } from "@/components/expansion/shared/LiveChart";
import { ScenarioCompare, type DeltaRow } from "@/components/expansion/shared/ScenarioCompare";
import { CsvExportButton, csvNum, type CsvCell } from "@/components/expansion/shared/CsvExportButton";

interface UnitConverterEnhancedProps {
  locale: LocaleCode;
}

const FAV_STORAGE_KEY = "functivo_unit_converter_favs_v1";

interface FavPair {
  category: UnitCategoryId;
  fromUnitId: string;
  toUnitId: string;
}

function UnitFormPanel({
  prefix,
  state,
  onChange,
  copy,
  compact = false,
}: {
  prefix: string;
  state: UnitScenarioInput;
  onChange: (next: UnitScenarioInput) => void;
  copy: ReturnType<typeof getModernPhase4Bundle>["unitConverter"];
  compact?: boolean;
}) {
  const [unitFilter, setUnitFilter] = useState("");
  const catDef = UNIT_CATEGORY_MAP[state.category];
  const unitNameMap = copy.units as Record<string, string>;

  const filteredUnits = useMemo(() => {
    const q = unitFilter.trim().toLowerCase();
    if (!q) return catDef.units;
    return catDef.units.filter(
      (u) =>
        u.symbol.toLowerCase().includes(q) ||
        (unitNameMap[u.id] ?? u.id).toLowerCase().includes(q)
    );
  }, [catDef.units, unitFilter, unitNameMap]);

  const inputCls =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20 dark:border-slate-700 dark:bg-[#0b1521] dark:text-slate-100";
  const labelCls = "mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300";

  const handleCategoryChange = (nextCat: UnitCategoryId) => {
    const nextDef = UNIT_CATEGORY_MAP[nextCat];
    setUnitFilter("");
    onChange({
      ...state,
      category: nextCat,
      fromUnitId: nextDef.defaultFrom,
      toUnitId: nextDef.defaultTo,
      rawValue: String(nextDef.defaultValue),
    });
  };

  return (
    <div className="space-y-3">
      {/* Category Selector */}
      {!compact ? (
        <div className="flex flex-wrap gap-1.5">
          {UNIT_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleCategoryChange(cat.id)}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                state.category === cat.id
                  ? "border-amber-500 bg-amber-500 text-white"
                  : "border-slate-300 bg-white text-slate-700 hover:border-amber-400 dark:border-slate-700 dark:bg-[#0b1521] dark:text-slate-200"
              }`}
            >
              <span className="me-1" aria-hidden="true">{cat.icon}</span>
              {copy.categories[cat.id]}
            </button>
          ))}
        </div>
      ) : (
        <div>
          <label htmlFor={`${prefix}-cat`} className={labelCls}>{copy.labels.category}</label>
          <select
            id={`${prefix}-cat`}
            className={inputCls}
            value={state.category}
            onChange={(e) => handleCategoryChange(e.target.value as UnitCategoryId)}
          >
            {UNIT_CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {copy.categories[cat.id]}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Quick Pairs */}
      <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
        <span className="font-medium text-slate-500 dark:text-slate-400">{copy.labels.quickPairs}:</span>
        {catDef.quickPairs.map(([f, t]) => {
          const fu = catDef.units.find((u) => u.id === f);
          const tu = catDef.units.find((u) => u.id === t);
          if (!fu || !tu) return null;
          return (
            <button
              key={`${f}-${t}`}
              type="button"
              onClick={() => onChange({ ...state, fromUnitId: f, toUnitId: t })}
              className="rounded-md border border-slate-300 bg-slate-50 px-2 py-0.5 font-medium text-slate-700 hover:border-amber-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <bdi dir="ltr">{fu.symbol} ↔ {tu.symbol}</bdi>
            </button>
          );
        })}
      </div>

      {/* Filter + Value + From/To + Swap */}
      <div className={`grid grid-cols-1 gap-3 ${compact ? "sm:grid-cols-2" : "sm:grid-cols-[1fr_1fr_auto_1fr]"} items-end`}>
        <div>
          <label htmlFor={`${prefix}-val`} className={labelCls}>{copy.labels.value}</label>
          <input
            id={`${prefix}-val`}
            type="text"
            inputMode="decimal"
            dir="ltr"
            className={inputCls}
            value={state.rawValue}
            onChange={(e) => onChange({ ...state, rawValue: e.target.value })}
          />
        </div>

        <div>
          <label htmlFor={`${prefix}-from`} className={labelCls}>{copy.labels.fromUnit}</label>
          <select
            id={`${prefix}-from`}
            className={inputCls}
            value={state.fromUnitId}
            onChange={(e) => onChange({ ...state, fromUnitId: e.target.value })}
          >
            {filteredUnits.map((u) => (
              <option key={u.id} value={u.id}>
                {unitNameMap[u.id] ?? u.id} ({u.symbol})
              </option>
            ))}
          </select>
        </div>

        {!compact && (
          <button
            type="button"
            onClick={() => onChange({ ...state, fromUnitId: state.toUnitId, toUnitId: state.fromUnitId })}
            className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            aria-label={copy.labels.swap}
            title={copy.labels.swap}
          >
            ⇄
          </button>
        )}

        <div>
          <label htmlFor={`${prefix}-to`} className={labelCls}>{copy.labels.toUnit}</label>
          <select
            id={`${prefix}-to`}
            className={inputCls}
            value={state.toUnitId}
            onChange={(e) => onChange({ ...state, toUnitId: e.target.value })}
          >
            {filteredUnits.map((u) => (
              <option key={u.id} value={u.id}>
                {unitNameMap[u.id] ?? u.id} ({u.symbol})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Filter & Precision controls */}
      <div className="flex flex-wrap items-center gap-3 text-xs">
        <input
          type="search"
          aria-label={copy.labels.searchUnit}
          placeholder={copy.labels.searchUnit}
          className="w-40 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-900 dark:border-slate-700 dark:bg-[#0b1521] dark:text-slate-100"
          value={unitFilter}
          onChange={(e) => setUnitFilter(e.target.value)}
        />
        <label className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
          <span>{copy.labels.sigDigits}</span>
          <select
            className="rounded border border-slate-300 bg-white px-1.5 py-0.5 text-xs dark:border-slate-700 dark:bg-[#0b1521]"
            value={state.significantDigits}
            onChange={(e) => onChange({ ...state, significantDigits: Number(e.target.value) })}
          >
            {[4, 6, 8, 10, 12].map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </label>
        <label className="flex cursor-pointer items-center gap-1.5 text-slate-600 dark:text-slate-400">
          <input
            type="checkbox"
            checked={state.fullPrecision}
            onChange={(e) => onChange({ ...state, fullPrecision: e.target.checked })}
            className="h-3.5 w-3.5 rounded border-slate-300 text-amber-500"
          />
          <span>{copy.labels.fullPrecision}</span>
        </label>
      </div>
    </div>
  );
}

export function UnitConverterEnhanced({ locale }: UnitConverterEnhancedProps) {
  const uid = useId();
  const copy = useMemo(() => getModernPhase4Bundle(locale).unitConverter, [locale]);
  const unitNameMap = copy.units as Record<string, string>;

  const [compareMode, setCompareMode] = useState(false);
  const [rawA, setRawA] = useState<UnitScenarioInput>(() => createDefaultUnitScenarioA());
  const [rawB, setRawB] = useState<UnitScenarioInput>(() => createDefaultUnitScenarioB());
  const [debouncedA, setDebouncedA] = useState<UnitScenarioInput>(rawA);
  const [debouncedB, setDebouncedB] = useState<UnitScenarioInput>(rawB);
  const [logScale, setLogScale] = useState(true);
  const [showAllUnits, setShowAllUnits] = useState(true);
  const [showBatch, setShowBatch] = useState(false);
  const [batchText, setBatchText] = useState("1\n5\n10\n25\n100");
  const [copied, setCopied] = useState(false);
  const [favorites, setFavorites] = useState<FavPair[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(FAV_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setFavorites(parsed.slice(0, 8));
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    const id = setTimeout(() => {
      setDebouncedA(rawA);
      setDebouncedB(rawB);
    }, 80);
    return () => clearTimeout(id);
  }, [rawA, rawB]);

  const resA = useMemo(() => calculateUnitConversion(debouncedA), [debouncedA]);
  const resB = useMemo(() => calculateUnitConversion(debouncedB), [debouncedB]);
  const batchRows = useMemo(
    () => (showBatch ? batchConvertUnits(debouncedA.category, debouncedA.fromUnitId, debouncedA.toUnitId, batchText) : []),
    [showBatch, debouncedA.category, debouncedA.fromUnitId, debouncedA.toUnitId, batchText]
  );

  const fmtVal = (val: number, sd = debouncedA.significantDigits, fp = debouncedA.fullPrecision) =>
    formatCleanNumber(val, locale, sd, fp);

  const fromUnitA = UNIT_CATEGORY_MAP[debouncedA.category]?.units.find((u) => u.id === debouncedA.fromUnitId);
  const toUnitA = UNIT_CATEGORY_MAP[debouncedA.category]?.units.find((u) => u.id === debouncedA.toUnitId);

  const noteFor = (key?: string): string | null => {
    if (!key) return null;
    const map: Record<string, string> = {
      legacySurveyFt: copy.legacySurveyFtNote,
      binaryPrefix: copy.binaryPrefixNote,
      decimalPrefix: copy.decimalPrefixNote,
      imperialGal: copy.imperialGalNote,
      usGal: copy.usGalNote,
      hpMech: copy.hpMechNote,
      hpMetric: copy.hpMetricNote,
    };
    return map[key] ?? null;
  };

  const handleCopy = () => {
    if (!resA.isValid) return;
    const text = `${fmtVal(resA.outputValue)} ${toUnitA?.symbol ?? ""}`.trim();
    navigator.clipboard?.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    }).catch(() => {});
  };

  const handleAddFavorite = () => {
    const next: FavPair = {
      category: rawA.category,
      fromUnitId: rawA.fromUnitId,
      toUnitId: rawA.toUnitId,
    };
    setFavorites((prev) => {
      const exists = prev.some((p) => p.category === next.category && p.fromUnitId === next.fromUnitId && p.toUnitId === next.toUnitId);
      if (exists) return prev;
      const updated = [next, ...prev].slice(0, 8);
      try { localStorage.setItem(FAV_STORAGE_KEY, JSON.stringify(updated)); } catch {}
      return updated;
    });
  };

  const barItems = useMemo(
    () =>
      resA.allUnits
        .filter((u) => Number.isFinite(u.value) && u.value !== 0)
        .map((u) => ({
          label: u.symbol,
          valueA: logScale ? Math.log10(Math.abs(u.value) + 1) : Math.abs(u.value),
        })),
    [resA.allUnits, logScale]
  );

  const lineSeries = useMemo(() => {
    const out = [
      {
        id: "curveA",
        label: `${fromUnitA?.symbol ?? ""} → ${toUnitA?.symbol ?? ""}`,
        color: "#f59e0b",
        fillColor: "rgba(245,158,11,0.10)",
        points: resA.curvePoints,
      },
    ];
    if (compareMode && resB.isValid) {
      out.push({
        id: "curveB",
        label: copy.shared.scenarioB,
        color: "#0ea5e9",
        fillColor: "rgba(14,165,233,0.06)",
        points: resB.curvePoints,
      });
    }
    return out;
  }, [resA.curvePoints, resB.curvePoints, resB.isValid, compareMode, fromUnitA, toUnitA, copy.shared.scenarioB]);

  const deltaRows: DeltaRow[] = useMemo(
    () => [
      {
        key: "out",
        label: copy.outputs.result,
        displayA: fmtVal(resA.outputValue),
        displayB: fmtVal(resB.outputValue, debouncedB.significantDigits, debouncedB.fullPrecision),
        valueA: resA.outputValue,
        valueB: resB.outputValue,
        formatDelta: (d) => fmtVal(d),
        betterWhen: "neutral",
      },
      {
        key: "in",
        label: copy.labels.value,
        displayA: fmtVal(resA.numericValue),
        displayB: fmtVal(resB.numericValue, debouncedB.significantDigits, debouncedB.fullPrecision),
        valueA: resA.numericValue,
        valueB: resB.numericValue,
        formatDelta: (d) => fmtVal(d),
        betterWhen: "neutral",
      },
    ],
    [resA, resB, debouncedA.significantDigits, debouncedA.fullPrecision, debouncedB.significantDigits, debouncedB.fullPrecision, copy, locale]
  );

  const getCsvRows = (): CsvCell[][] => [
    [copy.csv.sectionMeta],
    [copy.csv.colField, copy.csv.colValueA, ...(compareMode ? [copy.csv.colValueB] : [])],
    ["Calculator", "unit-converter", ...(compareMode ? ["unit-converter"] : [])],
    ["Category", debouncedA.category, ...(compareMode ? [debouncedB.category] : [])],
    ["From", debouncedA.fromUnitId, ...(compareMode ? [debouncedB.fromUnitId] : [])],
    ["To", debouncedA.toUnitId, ...(compareMode ? [debouncedB.toUnitId] : [])],
    ["Input", csvNum(resA.numericValue, 8), ...(compareMode ? [csvNum(resB.numericValue, 8)] : [])],
    ["Output", csvNum(resA.outputValue, 8), ...(compareMode ? [csvNum(resB.outputValue, 8)] : [])],
    [],
    [copy.csv.sectionAllUnits],
    [copy.outputs.colUnit, copy.outputs.colSymbol, copy.outputs.colValue, copy.outputs.colPrecision],
    ...resA.allUnits.map((u) => [unitNameMap[u.unitId] ?? u.unitId, u.symbol, csvNum(u.value, 10), u.exact ? copy.exactBadge : copy.approxBadge]),
    ...(showBatch && batchRows.length > 0
      ? [
          [],
          [copy.csv.sectionBatch],
          [copy.outputs.colInput, copy.outputs.colOutput],
          ...batchRows.map((b) => [b.input !== null ? csvNum(b.input, 8) : b.raw, b.output !== null ? csvNum(b.output, 10) : ""]),
        ]
      : []),
  ];

  const errorText = (code: string | null) => {
    if (!code) return "";
    const map = copy.errors as Record<string, string>;
    return map[code] ?? code;
  };

  return (
    <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-[#0b1521]">
      {/* Mode bar + Favorites + CSV */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setCompareMode(false)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${!compareMode ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white" : "text-slate-600 hover:text-slate-900 dark:text-slate-400"}`}
            >
              {copy.labels.singleMode}
            </button>
            <button
              type="button"
              onClick={() => setCompareMode(true)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${compareMode ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white" : "text-slate-600 hover:text-slate-900 dark:text-slate-400"}`}
            >
              {copy.labels.compareMode}
            </button>
          </div>

          <button
            type="button"
            onClick={handleAddFavorite}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-amber-500 dark:border-slate-700 dark:bg-[#0b1521] dark:text-slate-200"
          >
            ★ {copy.labels.addFavorite}
          </button>
        </div>

        <CsvExportButton label={copy.shared.exportCsv} slug="unit-converter" getRows={getCsvRows} />
      </div>

      {/* Favorites chips */}
      {favorites.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className="font-medium text-slate-500 dark:text-slate-400">{copy.labels.favorites}:</span>
          {favorites.map((fav, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setRawA({ ...rawA, category: fav.category, fromUnitId: fav.fromUnitId, toUnitId: fav.toUnitId })}
              className="rounded-md border border-amber-300 bg-amber-50 px-2 py-0.5 font-medium text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200"
            >
              <bdi dir="ltr">{fav.fromUnitId} → {fav.toUnitId}</bdi>
            </button>
          ))}
        </div>
      )}

      {!compareMode ? (
        <>
          <UnitFormPanel prefix={`${uid}-a`} state={rawA} onChange={setRawA} copy={copy} />

          {!resA.isValid && (
            <div className="rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs font-medium text-rose-800 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-200">
              {errorText(resA.errorCode)}
            </div>
          )}

          {resA.isValid && (
            <div className="space-y-6">
              {/* Primary Result Card */}
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-amber-300/70 bg-amber-50/60 p-4 dark:border-amber-500/35 dark:bg-amber-500/10">
                <div>
                  <div className="text-xs font-medium text-amber-800 dark:text-amber-300">{copy.outputs.result}</div>
                  <div className="mt-1 text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">
                    <bdi dir="ltr">{fmtVal(resA.outputValue)} {toUnitA?.symbol ?? ""}</bdi>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                    <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${resA.bothExact ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200" : "bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-200"}`}>
                      {resA.bothExact ? copy.exactBadge : copy.approxBadge}
                    </span>
                    {resA.effectiveFactor !== null && (
                      <bdi dir="ltr">
                        1 {fromUnitA?.symbol} = {fmtVal(resA.effectiveFactor, 10, false)} {toUnitA?.symbol}
                      </bdi>
                    )}
                  </div>
                  {(noteFor(fromUnitA?.noteKey) || noteFor(toUnitA?.noteKey)) && (
                    <p className="mt-1.5 text-[11px] font-medium text-amber-900 dark:text-amber-200">
                      {[noteFor(fromUnitA?.noteKey), noteFor(toUnitA?.noteKey)].filter(Boolean).join(" · ")}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="rounded-lg border border-amber-400 bg-white px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 dark:border-amber-500/40 dark:bg-[#0b1521] dark:text-amber-200"
                >
                  {copied ? copy.labels.copied : copy.labels.copyResult}
                </button>
              </div>

              {/* 2 Charts */}
              <div className="space-y-2">
                <div className="flex justify-end">
                  <label className="flex cursor-pointer items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
                    <input type="checkbox" checked={logScale} onChange={(e) => setLogScale(e.target.checked)} className="h-3.5 w-3.5 rounded border-slate-300 text-amber-500" />
                    <span>{copy.labels.logScale}</span>
                  </label>
                </div>
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  <LiveBarChart
                    title={copy.charts.barTitle}
                    ariaLabel={copy.charts.barAria}
                    items={barItems}
                    labelA={logScale ? `log₁₀(${copy.outputs.colValue})` : copy.outputs.colValue}
                    colorA="#f59e0b"
                    yFormat={(y) => y.toFixed(1)}
                    emptyLabel={copy.charts.emptyChart}
                  />

                  <LiveLineChart
                    title={copy.charts.lineTitle}
                    ariaLabel={copy.charts.lineAria}
                    series={lineSeries}
                    xLabel={copy.charts.lineX}
                    yLabel={copy.charts.lineY}
                    xFormat={(x) => fmtVal(x, 4, false)}
                    yFormat={(y) => fmtVal(y, 4, false)}
                    emptyLabel={copy.charts.emptyChart}
                  />
                </div>
              </div>

              {/* All Units Table */}
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setShowAllUnits((v) => !v)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
                >
                  {showAllUnits ? copy.labels.hideAllUnits : copy.labels.showAllUnits}
                </button>
                {showAllUnits && (
                  <div className="overflow-auto rounded-xl border border-slate-200 dark:border-slate-700">
                    <table className="w-full min-w-[480px] border-collapse text-xs">
                      <thead className="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        <tr>
                          <th className="px-3 py-2 text-start">{copy.outputs.colUnit}</th>
                          <th className="px-3 py-2 text-start">{copy.outputs.colSymbol}</th>
                          <th className="px-3 py-2 text-end">{copy.outputs.colValue}</th>
                          <th className="px-3 py-2 text-center">{copy.outputs.colPrecision}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {resA.allUnits.map((row) => (
                          <tr key={row.unitId} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                            <td className="px-3 py-1.5">{unitNameMap[row.unitId] ?? row.unitId}</td>
                            <td className="px-3 py-1.5 font-mono text-[11px]"><bdi dir="ltr">{row.symbol}</bdi></td>
                            <td className="px-3 py-1.5 text-end font-semibold tabular-nums"><bdi dir="ltr">{fmtVal(row.value)}</bdi></td>
                            <td className="px-3 py-1.5 text-center">
                              <span className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${row.exact ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200" : "bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-200"}`}>
                                {row.exact ? copy.exactBadge : copy.approxBadge}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Batch Mode */}
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setShowBatch((v) => !v)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
                >
                  {showBatch ? copy.labels.hideBatch : copy.labels.showBatch}
                </button>
                {showBatch && (
                  <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 md:grid-cols-2 dark:border-slate-700 dark:bg-slate-900/40">
                    <div>
                      <label htmlFor={`${uid}-batch`} className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {copy.labels.batchTitle} ({batchRows.length} {copy.labels.batchRows})
                      </label>
                      <textarea
                        id={`${uid}-batch`}
                        rows={6}
                        dir="ltr"
                        placeholder={copy.labels.batchPlaceholder}
                        className="w-full rounded-lg border border-slate-300 bg-white p-2.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-[#0b1521] dark:text-slate-100"
                        value={batchText}
                        onChange={(e) => setBatchText(e.target.value)}
                      />
                    </div>
                    <div className="max-h-48 overflow-auto rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-[#0b1521]">
                      <table className="w-full border-collapse text-xs">
                        <thead className="sticky top-0 bg-slate-100 dark:bg-slate-800">
                          <tr>
                            <th className="px-2 py-1.5 text-start">{copy.outputs.colInput}</th>
                            <th className="px-2 py-1.5 text-end">{copy.outputs.colOutput}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                          {batchRows.map((b, i) => (
                            <tr key={i}>
                              <td className="px-2 py-1 font-mono"><bdi dir="ltr">{b.raw}</bdi></td>
                              <td className="px-2 py-1 text-end font-semibold tabular-nums">
                                <bdi dir="ltr">{b.output !== null ? fmtVal(b.output) : "—"}</bdi>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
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
              setRawA(createDefaultUnitScenarioA());
              setRawB(createDefaultUnitScenarioB());
            }}
            panelA={<UnitFormPanel prefix={`${uid}-ca`} state={rawA} onChange={setRawA} copy={copy} compact />}
            panelB={<UnitFormPanel prefix={`${uid}-cb`} state={rawB} onChange={setRawB} copy={copy} compact />}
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
            title={copy.charts.lineTitle}
            ariaLabel={copy.charts.lineAria}
            series={lineSeries}
            xLabel={copy.charts.lineX}
            yLabel={copy.charts.lineY}
            xFormat={(x) => fmtVal(x, 4, false)}
            yFormat={(y) => fmtVal(y, 4, false)}
            emptyLabel={copy.charts.emptyChart}
          />
        </div>
      )}

      {/* NIST Source & Disclaimer */}
      <div className="space-y-1 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 text-[11px] leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-400">
        <p>
          {copy.nistNote} — <bdi dir="ltr">{UNIT_REF_META.lastVerified}</bdi>
        </p>
        <p className="font-medium text-slate-700 dark:text-slate-300">{copy.disclaimerNote}</p>
      </div>
    </div>
  );
}
