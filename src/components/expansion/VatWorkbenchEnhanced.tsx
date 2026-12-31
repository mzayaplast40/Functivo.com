"use client";

import React, { useEffect, useMemo, useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import { getModernPhase1Bundle } from "@/i18n/expansion/modern1";
import {
  CURRENCY_CODES,
  EU_CROSS_BORDER_THRESHOLD_EUR,
  formatMoney,
  VAT_COUNTRIES,
  type VatMode,
  type VatRoundingMode,
} from "@/lib/expansion/vatWorkbenchConfig";
import {
  calculateVatWorkbench,
  createDefaultVatScenarioA,
  createDefaultVatScenarioB,
  type VatLineItem,
  type VatWorkbenchInput,
} from "@/lib/expansion/vatWorkbenchMath";
import { LiveBarChart, LiveLineChart } from "@/components/expansion/shared/LiveChart";
import { DonutChart } from "@/components/viral/SimpleChart";
import { ScenarioCompare, type DeltaRow } from "@/components/expansion/shared/ScenarioCompare";
import { CsvExportButton, csvNum, type CsvCell } from "@/components/expansion/shared/CsvExportButton";

interface VatWorkbenchEnhancedProps {
  locale: LocaleCode;
}

const INPUT_CLS =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30 dark:border-slate-700 dark:bg-[#08111a] dark:text-white";
const LABEL_CLS = "mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300";

function VatInputPanel({
  idPrefix,
  value,
  onChange,
  copy,
}: {
  idPrefix: string;
  value: VatWorkbenchInput;
  onChange: (next: VatWorkbenchInput) => void;
  copy: ReturnType<typeof getModernPhase1Bundle>["vat"];
}) {
  const country = VAT_COUNTRIES.find((c) => c.code === value.countryCode) ?? VAT_COUNTRIES[0];

  const handleCountryChange = (code: string) => {
    const preset = VAT_COUNTRIES.find((c) => c.code === code) ?? VAT_COUNTRIES[0];
    onChange({
      ...value,
      countryCode: preset.code,
      currency: preset.currency,
      customRatePct: preset.standardRate,
      shippingRatePct: preset.standardRate,
    });
  };

  const updateLine = (idx: number, patch: Partial<VatLineItem>) => {
    const nextLines = value.lines.map((l, i) => (i === idx ? { ...l, ...patch } : l));
    onChange({ ...value, lines: nextLines });
  };

  const addLine = () => {
    onChange({
      ...value,
      lines: [
        ...value.lines,
        {
          id: `l-${Date.now()}-${value.lines.length}`,
          description: `Item ${value.lines.length + 1}`,
          amount: 50,
          qty: 1,
          ratePct: value.customRatePct,
          exempt: false,
        },
      ],
    });
  };

  const removeLine = (idx: number) => {
    if (value.lines.length <= 1) return;
    onChange({ ...value, lines: value.lines.filter((_, i) => i !== idx) });
  };

  const rateChips = [country.standardRate, ...country.reducedRates, ...(country.superReducedRate !== undefined ? [country.superReducedRate] : [])];
  const uniqueChips = [...new Set(rateChips)].sort((a, b) => b - a);

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label htmlFor={`${idPrefix}-country`} className={LABEL_CLS}>
            {copy.labels.country}
          </label>
          <select
            id={`${idPrefix}-country`}
            value={value.countryCode}
            onChange={(e) => handleCountryChange(e.target.value)}
            className={INPUT_CLS}
          >
            {VAT_COUNTRIES.map((c) => (
              <option key={c.code} value={c.code}>
                {`${c.label} — ${c.standardRate}%`}
              </option>
            ))}
          </select>
          <p className="mt-1 text-[10px] text-slate-500 dark:text-slate-400">
            {`${copy.labels.verifiedLabel}: ${country.lastVerified} · ${country.sourceNote}`}
          </p>
        </div>

        <div>
          <label htmlFor={`${idPrefix}-curr`} className={LABEL_CLS}>
            {copy.labels.currency}
          </label>
          <select
            id={`${idPrefix}-curr`}
            value={value.currency}
            onChange={(e) => onChange({ ...value, currency: e.target.value })}
            className={INPUT_CLS}
          >
            {CURRENCY_CODES.map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor={`${idPrefix}-round`} className={LABEL_CLS}>
            {copy.labels.roundingMode}
          </label>
          <select
            id={`${idPrefix}-round`}
            value={value.roundingMode}
            onChange={(e) => onChange({ ...value, roundingMode: e.target.value as VatRoundingMode })}
            className={INPUT_CLS}
          >
            <option value="perLine">{copy.roundingModes.perLine}</option>
            <option value="onTotal">{copy.roundingModes.onTotal}</option>
          </select>
          <p className="mt-1 text-[10px] text-slate-500 dark:text-slate-400">
            {copy.labels.roundingTip}
          </p>
        </div>
      </div>

      {value.mode !== "invoice" ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor={`${idPrefix}-amount`} className={LABEL_CLS}>
              {value.mode === "extract" ? copy.labels.amountGross : copy.labels.amountNet}
            </label>
            <input
              id={`${idPrefix}-amount`}
              type="number"
              step="0.01"
              value={value.amount}
              onChange={(e) => onChange({ ...value, amount: Number(e.target.value) })}
              className={INPUT_CLS}
            />
          </div>

          <div>
            <label htmlFor={`${idPrefix}-rate`} className={LABEL_CLS}>
              {copy.labels.vatRatePct}
            </label>
            <input
              id={`${idPrefix}-rate`}
              type="number"
              step="0.1"
              min="0"
              max="100"
              value={value.customRatePct}
              onChange={(e) => onChange({ ...value, customRatePct: Number(e.target.value) })}
              className={INPUT_CLS}
            />
            <div className="mt-1.5 flex flex-wrap gap-1">
              {uniqueChips.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => onChange({ ...value, customRatePct: r })}
                  className={`rounded border px-2 py-0.5 text-[10px] font-semibold tabular-nums transition-colors ${
                    value.customRatePct === r
                      ? "border-amber-500 bg-amber-500/15 text-amber-800 dark:text-amber-300"
                      : "border-slate-300 bg-white text-slate-600 hover:border-slate-400 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-300"
                  }`}
                >
                  <bdi dir="ltr">{`${r}%`}</bdi>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor={`${idPrefix}-disc`} className={LABEL_CLS}>
              {copy.labels.discountPct}
            </label>
            <input
              id={`${idPrefix}-disc`}
              type="number"
              step="0.5"
              min="0"
              max="100"
              value={value.discountPct}
              onChange={(e) => onChange({ ...value, discountPct: Number(e.target.value) })}
              className={INPUT_CLS}
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor={`${idPrefix}-ship`} className={LABEL_CLS}>
                {copy.labels.shippingAmount}
              </label>
              <input
                id={`${idPrefix}-ship`}
                type="number"
                step="0.5"
                min="0"
                value={value.shippingAmount}
                onChange={(e) => onChange({ ...value, shippingAmount: Number(e.target.value) })}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label htmlFor={`${idPrefix}-shipr`} className={LABEL_CLS}>
                {copy.labels.shippingRatePct}
              </label>
              <input
                id={`${idPrefix}-shipr`}
                type="number"
                step="0.5"
                min="0"
                max="100"
                value={value.shippingRatePct}
                onChange={(e) => onChange({ ...value, shippingRatePct: Number(e.target.value) })}
                className={INPUT_CLS}
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/60">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
              {copy.labels.linesHeading}
            </span>
            <button
              type="button"
              onClick={addLine}
              className="rounded-lg border border-amber-500/50 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-800 hover:bg-amber-500/20 dark:text-amber-300"
            >
              + {copy.labels.addLine}
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-start text-[11px] font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-400">
                  <th className="py-1.5 pe-2 text-start">{copy.labels.colDescription}</th>
                  <th className="w-24 py-1.5 pe-2 text-start">{copy.labels.colAmount}</th>
                  <th className="w-16 py-1.5 pe-2 text-start">{copy.labels.colQty}</th>
                  <th className="w-20 py-1.5 pe-2 text-start">{copy.labels.colRate}</th>
                  <th className="w-16 py-1.5 pe-2 text-center">{copy.labels.colExempt}</th>
                  <th className="w-16 py-1.5 text-end" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
                {value.lines.map((line, idx) => (
                  <tr key={line.id}>
                    <td className="py-1.5 pe-2">
                      <input
                        type="text"
                        value={line.description}
                        onChange={(e) => updateLine(idx, { description: e.target.value })}
                        className="w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
                      />
                    </td>
                    <td className="py-1.5 pe-2">
                      <input
                        type="number"
                        step="0.01"
                        value={line.amount}
                        onChange={(e) => updateLine(idx, { amount: Number(e.target.value) })}
                        className="w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-xs tabular-nums dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
                      />
                    </td>
                    <td className="py-1.5 pe-2">
                      <input
                        type="number"
                        step="1"
                        min="0"
                        value={line.qty}
                        onChange={(e) => updateLine(idx, { qty: Number(e.target.value) })}
                        className="w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-xs tabular-nums dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
                      />
                    </td>
                    <td className="py-1.5 pe-2">
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        max="100"
                        disabled={line.exempt || value.reverseCharge}
                        value={line.ratePct}
                        onChange={(e) => updateLine(idx, { ratePct: Number(e.target.value) })}
                        className="w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-xs tabular-nums disabled:opacity-50 dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
                      />
                    </td>
                    <td className="py-1.5 pe-2 text-center">
                      <input
                        type="checkbox"
                        checked={line.exempt}
                        onChange={(e) => updateLine(idx, { exempt: e.target.checked })}
                        className="h-4 w-4 accent-amber-500"
                      />
                    </td>
                    <td className="py-1.5 text-end">
                      <button
                        type="button"
                        onClick={() => removeLine(idx)}
                        disabled={value.lines.length <= 1}
                        className="text-[11px] font-medium text-rose-600 hover:underline disabled:opacity-40 dark:text-rose-400"
                      >
                        {copy.labels.removeLine}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid gap-3 pt-2 sm:grid-cols-3">
            <div>
              <label htmlFor={`${idPrefix}-inv-disc`} className={LABEL_CLS}>
                {copy.labels.discountPct}
              </label>
              <input
                id={`${idPrefix}-inv-disc`}
                type="number"
                step="0.5"
                min="0"
                max="100"
                value={value.discountPct}
                onChange={(e) => onChange({ ...value, discountPct: Number(e.target.value) })}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label htmlFor={`${idPrefix}-inv-ship`} className={LABEL_CLS}>
                {copy.labels.shippingAmount}
              </label>
              <input
                id={`${idPrefix}-inv-ship`}
                type="number"
                step="0.5"
                min="0"
                value={value.shippingAmount}
                onChange={(e) => onChange({ ...value, shippingAmount: Number(e.target.value) })}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label htmlFor={`${idPrefix}-inv-shipr`} className={LABEL_CLS}>
                {copy.labels.shippingRatePct}
              </label>
              <input
                id={`${idPrefix}-inv-shipr`}
                type="number"
                step="0.5"
                min="0"
                max="100"
                value={value.shippingRatePct}
                onChange={(e) => onChange({ ...value, shippingRatePct: Number(e.target.value) })}
                className={INPUT_CLS}
              />
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-5 text-xs">
        <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-slate-700 dark:text-slate-300">
          <input
            type="checkbox"
            checked={value.reverseCharge}
            onChange={(e) => onChange({ ...value, reverseCharge: e.target.checked })}
            className="h-4 w-4 accent-amber-500"
          />
          <span>{copy.labels.reverseCharge}</span>
        </label>
        <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-slate-700 dark:text-slate-300">
          <input
            type="checkbox"
            checked={value.allowCreditNotes}
            onChange={(e) => onChange({ ...value, allowCreditNotes: e.target.checked })}
            className="h-4 w-4 accent-amber-500"
          />
          <span>{copy.labels.allowCreditNotes}</span>
        </label>
      </div>
    </div>
  );
}

export function VatWorkbenchEnhanced({ locale }: VatWorkbenchEnhancedProps) {
  const copy = getModernPhase1Bundle(locale).vat;
  const [viewMode, setViewMode] = useState<"single" | "compare">("single");
  const [inputA, setInputA] = useState<VatWorkbenchInput>(() => createDefaultVatScenarioA());
  const [inputB, setInputB] = useState<VatWorkbenchInput>(() => createDefaultVatScenarioB());
  const [debouncedA, setDebouncedA] = useState<VatWorkbenchInput>(inputA);
  const [debouncedB, setDebouncedB] = useState<VatWorkbenchInput>(inputB);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedA(inputA), 100);
    return () => clearTimeout(t);
  }, [inputA]);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedB(inputB), 100);
    return () => clearTimeout(t);
  }, [inputB]);

  const resA = useMemo(() => calculateVatWorkbench(debouncedA), [debouncedA]);
  const resB = useMemo(() => calculateVatWorkbench(debouncedB), [debouncedB]);
  const countryA = VAT_COUNTRIES.find((c) => c.code === debouncedA.countryCode) ?? VAT_COUNTRIES[0];

  const money = (v: number, curr = debouncedA.currency) => formatMoney(v, curr, locale);

  const getCsvRows = (): CsvCell[][] => {
    const rows: CsvCell[][] = [
      [copy.csv.sectionMeta, "Functivo VAT / GST Workbench", new Date().toISOString().slice(0, 10)],
      [copy.labels.country, countryA.label, countryA.lastVerified],
      [],
      [copy.csv.sectionSummary, copy.csv.colField, copy.csv.colValueA, ...(viewMode === "compare" ? [copy.csv.colValueB, copy.csv.colDelta] : [])],
      ["", copy.outputs.netTotal, csvNum(resA.netTotal, 2), ...(viewMode === "compare" ? [csvNum(resB.netTotal, 2), csvNum(resB.netTotal - resA.netTotal, 2)] : [])],
      ["", copy.outputs.vatTotal, csvNum(resA.vatTotal, 2), ...(viewMode === "compare" ? [csvNum(resB.vatTotal, 2), csvNum(resB.vatTotal - resA.vatTotal, 2)] : [])],
      ["", copy.outputs.grossTotal, csvNum(resA.grossTotal, 2), ...(viewMode === "compare" ? [csvNum(resB.grossTotal, 2), csvNum(resB.grossTotal - resA.grossTotal, 2)] : [])],
      ["", copy.outputs.roundingDiff, csvNum(resA.roundingDiff, 2), ...(viewMode === "compare" ? [csvNum(resB.roundingDiff, 2), csvNum(resB.roundingDiff - resA.roundingDiff, 2)] : [])],
    ];
    if (debouncedA.mode === "invoice") {
      rows.push([], [copy.csv.sectionLines, copy.labels.colDescription, copy.labels.colRate, copy.outputs.colNet, copy.outputs.colVat, copy.outputs.colGross]);
      for (const l of resA.computedLines) {
        rows.push(["", l.description, csvNum(l.ratePct, 1), csvNum(l.net, 2), csvNum(l.vat, 2), csvNum(l.gross, 2)]);
      }
    }
    rows.push([], [copy.csv.sectionBands, copy.labels.colRate, copy.outputs.colNet, copy.outputs.colVat, copy.outputs.colGross]);
    for (const b of resA.rateBands) {
      rows.push(["", csvNum(b.ratePct, 1), csvNum(b.net, 2), csvNum(b.vat, 2), csvNum(b.gross, 2)]);
    }
    return rows;
  };

  const deltaRows: DeltaRow[] = [
    {
      key: "net",
      label: copy.outputs.netTotal,
      displayA: money(resA.netTotal, debouncedA.currency),
      displayB: money(resB.netTotal, debouncedB.currency),
      valueA: resA.netTotal,
      valueB: resB.netTotal,
      formatDelta: (d) => d.toFixed(2),
      betterWhen: "neutral",
    },
    {
      key: "vat",
      label: copy.outputs.vatTotal,
      displayA: money(resA.vatTotal, debouncedA.currency),
      displayB: money(resB.vatTotal, debouncedB.currency),
      valueA: resA.vatTotal,
      valueB: resB.vatTotal,
      formatDelta: (d) => d.toFixed(2),
      betterWhen: "lower",
    },
    {
      key: "gross",
      label: copy.outputs.grossTotal,
      displayA: money(resA.grossTotal, debouncedA.currency),
      displayB: money(resB.grossTotal, debouncedB.currency),
      valueA: resA.grossTotal,
      valueB: resB.grossTotal,
      formatDelta: (d) => d.toFixed(2),
      betterWhen: "lower",
    },
    {
      key: "roundDiff",
      label: copy.outputs.roundingDiff,
      displayA: money(resA.roundingDiff, debouncedA.currency),
      displayB: money(resB.roundingDiff, debouncedB.currency),
      valueA: resA.roundingDiff,
      valueB: resB.roundingDiff,
      formatDelta: (d) => d.toFixed(2),
      betterWhen: "neutral",
    },
  ];

  const barData =
    debouncedA.mode === "invoice" && resA.rateBands.length > 0
      ? resA.rateBands.map((b) => ({
          label: `${b.ratePct}%`,
          valueA: Math.max(0, b.net),
          valueB: Math.max(0, b.vat),
        }))
      : resA.crossCountryComparison.map((c) => ({
          label: c.code,
          sublabel: `${c.ratePct}%`,
          valueA: c.gross,
        }));

  return (
    <section className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0d1924] sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-[#08111a]">
            {(["add", "extract", "invoice"] as VatMode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setInputA((prev) => ({ ...prev, mode: m }));
                  setInputB((prev) => ({ ...prev, mode: m }));
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  inputA.mode === m
                    ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                {copy.modes[m]}
              </button>
            ))}
          </div>

          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-[#08111a]">
            <button
              type="button"
              onClick={() => setViewMode("single")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                viewMode === "single"
                  ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white"
                  : "text-slate-600 dark:text-slate-400"
              }`}
            >
              {copy.labels.singleMode}
            </button>
            <button
              type="button"
              onClick={() => setViewMode("compare")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                viewMode === "compare"
                  ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white"
                  : "text-slate-600 dark:text-slate-400"
              }`}
            >
              {copy.labels.compareMode}
            </button>
          </div>
        </div>

        <CsvExportButton
          label={copy.shared.exportCsv}
          slug="global-vat-gst"
          getRows={getCsvRows}
        />
      </div>

      {!resA.isValid && (
        <div
          role="alert"
          className="rounded-xl border border-rose-400/60 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-200"
        >
          {resA.errors.map((e) => copy.errors[e as keyof typeof copy.errors]).join(" ")}
        </div>
      )}

      {viewMode === "single" ? (
        <VatInputPanel idPrefix="vat-a" value={inputA} onChange={setInputA} copy={copy} />
      ) : (
        <ScenarioCompare
          title={copy.labels.compareMode}
          labelA={copy.shared.scenarioA}
          labelB={copy.shared.scenarioB}
          copyAToBLabel={copy.shared.copyAToB}
          resetLabel={copy.shared.reset}
          onCopyAToB={() => setInputB({ ...inputA, lines: inputA.lines.map((l) => ({ ...l })) })}
          onReset={() => {
            setInputA(createDefaultVatScenarioA());
            setInputB(createDefaultVatScenarioB());
          }}
          panelA={<VatInputPanel idPrefix="vat-cmp-a" value={inputA} onChange={setInputA} copy={copy} />}
          panelB={<VatInputPanel idPrefix="vat-cmp-b" value={inputB} onChange={setInputB} copy={copy} />}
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
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {copy.outputs.netTotal}
          </div>
          <div className="mt-1 text-2xl font-extrabold text-slate-900 tabular-nums dark:text-white">
            <bdi dir="ltr">{money(resA.netTotal)}</bdi>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {copy.outputs.vatTotal}
          </div>
          <div className="mt-1 text-2xl font-extrabold text-amber-600 tabular-nums dark:text-amber-400">
            <bdi dir="ltr">{money(resA.vatTotal)}</bdi>
          </div>
          <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            {copy.outputs.effectiveShare}: <bdi dir="ltr">{`${resA.effectiveVatPctOfGross.toFixed(1)}%`}</bdi>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {copy.outputs.grossTotal}
          </div>
          <div className="mt-1 text-2xl font-extrabold text-slate-950 tabular-nums dark:text-white">
            <bdi dir="ltr">{money(resA.grossTotal)}</bdi>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {copy.outputs.roundingDiff}
          </div>
          <div className="mt-1 text-xl font-extrabold text-slate-900 tabular-nums dark:text-white">
            <bdi dir="ltr">{money(resA.roundingDiff)}</bdi>
          </div>
          <div className="mt-1 space-y-0.5 text-[10px] text-slate-500 dark:text-slate-400">
            <div>
              {copy.outputs.perLineGross}: <bdi dir="ltr">{money(resA.totalPerLineGross)}</bdi>
            </div>
            <div>
              {copy.outputs.onTotalGross}: <bdi dir="ltr">{money(resA.totalOnTotalGross)}</bdi>
            </div>
          </div>
        </div>
      </div>

      {resA.rateBands.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
          <div className="border-b border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-800 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-100">
            {copy.outputs.bandsTitle}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[420px] text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/60 text-[11px] font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-900/30 dark:text-slate-400">
                  <th className="px-4 py-2 text-start">{copy.labels.colRate}</th>
                  <th className="px-4 py-2 text-end">{copy.outputs.colNet}</th>
                  <th className="px-4 py-2 text-end">{copy.outputs.colVat}</th>
                  <th className="px-4 py-2 text-end">{copy.outputs.colGross}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {resA.rateBands.map((b) => (
                  <tr key={b.ratePct}>
                    <td className="px-4 py-2 font-semibold text-slate-800 dark:text-slate-200">
                      <bdi dir="ltr">{`${b.ratePct}%`}</bdi>
                      {b.ratePct === 0 && (
                        <span className="ms-2 rounded bg-slate-200/80 px-1.5 py-0.5 text-[10px] dark:bg-slate-800">
                          {copy.outputs.exemptBadge}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2 text-end tabular-nums">
                      <bdi dir="ltr">{money(b.net)}</bdi>
                    </td>
                    <td className="px-4 py-2 text-end tabular-nums text-amber-700 dark:text-amber-300">
                      <bdi dir="ltr">{money(b.vat)}</bdi>
                    </td>
                    <td className="px-4 py-2 text-end font-bold tabular-nums">
                      <bdi dir="ltr">{money(b.gross)}</bdi>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-4">
          <DonutChart
            segments={[
              {
                label: copy.outputs.colNet,
                value: Math.max(0, Math.abs(resA.netTotal)),
                displayValue: money(resA.netTotal),
                color: "#0ea5e9",
              },
              {
                label: copy.outputs.colVat,
                value: Math.max(0, Math.abs(resA.vatTotal)),
                displayValue: money(resA.vatTotal),
                color: "#f59e0b",
              },
            ]}
            centerLabel={copy.charts.donutCenter}
            centerValue={money(resA.grossTotal)}
            ariaLabel={copy.charts.donutAria}
          />

          <LiveLineChart
            title={copy.charts.curveTitle}
            ariaLabel={copy.charts.curveAria}
            series={[
              {
                id: "vat-curve",
                label: copy.outputs.grossTotal,
                color: "#f59e0b",
                fillColor: "#f59e0b",
                points: resA.rateCurve.map((p) => ({ x: p.ratePct, y: p.gross })),
              },
            ]}
            xLabel={copy.charts.curveX}
            yLabel={copy.charts.curveY}
            xFormat={(x) => `${x.toFixed(0)}%`}
            yFormat={(y) => `${y.toFixed(0)}`}
            emptyLabel={copy.charts.emptyChart}
          />
        </div>

        <div className="space-y-4">
          <LiveBarChart
            title={debouncedA.mode === "invoice" ? copy.charts.barBandTitle : copy.charts.barTitle}
            ariaLabel={debouncedA.mode === "invoice" ? copy.charts.barBandAria : copy.charts.barAria}
            items={barData}
            labelA={debouncedA.mode === "invoice" ? copy.outputs.colNet : copy.outputs.grossTotal}
            labelB={debouncedA.mode === "invoice" ? copy.outputs.colVat : undefined}
            yFormat={(v) => v.toFixed(0)}
            emptyLabel={copy.charts.emptyChart}
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/60">
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100">
                {copy.labels.thresholdHeading}
              </h4>
              <label htmlFor="vat-turnover" className="block text-[11px] text-slate-600 dark:text-slate-400">
                {copy.labels.annualTurnover}
              </label>
              <input
                id="vat-turnover"
                type="number"
                step="1000"
                min="0"
                value={inputA.annualTurnover}
                onChange={(e) => setInputA({ ...inputA, annualTurnover: Number(e.target.value) })}
                className={INPUT_CLS}
              />
              {resA.thresholdAmount !== null && countryA.thresholdCurrency ? (
                <div className="space-y-0.5 text-[11px]">
                  <div>
                    {copy.outputs.thresholdLabel}:{" "}
                    <bdi dir="ltr" className="font-semibold">
                      {formatMoney(resA.thresholdAmount, countryA.thresholdCurrency, locale)}
                    </bdi>
                  </div>
                  <div className={resA.thresholdExceeded ? "font-semibold text-rose-600 dark:text-rose-400" : "font-semibold text-emerald-700 dark:text-emerald-400"}>
                    {resA.thresholdExceeded ? copy.outputs.thresholdExceeded : copy.outputs.thresholdHeadroom}:{" "}
                    <bdi dir="ltr">
                      {formatMoney(Math.abs(resA.thresholdHeadroom ?? 0), countryA.thresholdCurrency, locale)}
                    </bdi>
                  </div>
                </div>
              ) : (
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {copy.outputs.thresholdNoData}
                </p>
              )}
              <p className="text-[10px] text-slate-500 dark:text-slate-400">
                {copy.outputs.euCrossBorderNote}{" "}
                (<bdi dir="ltr">{formatMoney(EU_CROSS_BORDER_THRESHOLD_EUR, "EUR", locale)}</bdi>)
              </p>
            </div>

            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/60">
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100">
                {copy.labels.marginHeading}
              </h4>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="vat-cost" className="block text-[11px] text-slate-600 dark:text-slate-400">
                    {copy.labels.costPrice}
                  </label>
                  <input
                    id="vat-cost"
                    type="number"
                    step="1"
                    min="0"
                    value={inputA.costPrice}
                    onChange={(e) => setInputA({ ...inputA, costPrice: Number(e.target.value) })}
                    className={INPUT_CLS}
                  />
                </div>
                <div>
                  <label htmlFor="vat-margin" className="block text-[11px] text-slate-600 dark:text-slate-400">
                    {copy.labels.targetMarginPct}
                  </label>
                  <input
                    id="vat-margin"
                    type="number"
                    step="1"
                    min="0"
                    max="95"
                    value={inputA.targetMarginPct}
                    onChange={(e) => setInputA({ ...inputA, targetMarginPct: Number(e.target.value) })}
                    className={INPUT_CLS}
                  />
                </div>
              </div>
              <div className="space-y-0.5 text-[11px]">
                <div>
                  {copy.outputs.marginNetPrice}:{" "}
                  <bdi dir="ltr" className="font-semibold">
                    {money(resA.marginNetSellingPrice)}
                  </bdi>
                </div>
                <div>
                  {copy.outputs.marginGrossPrice}:{" "}
                  <bdi dir="ltr" className="font-semibold">
                    {money(resA.marginGrossSellingPrice)}
                  </bdi>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <p className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-[11px] leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-[#08111a] dark:text-slate-400">
        {copy.disclaimerNote}
      </p>
    </section>
  );
}
