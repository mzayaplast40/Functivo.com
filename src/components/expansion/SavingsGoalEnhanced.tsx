"use client";

import React, { useEffect, useId, useMemo, useState } from "react";
import { getModernPhase2Bundle } from "@/i18n/expansion/modern2";
import type { LocaleCode } from "@/i18n/translations";
import {
  CURRENCY_CODES,
  SAVINGS_RETURN_PRESETS,
  formatMoney,
  type SavingsCompoundFreq,
  type SavingsDepositTiming,
  type SavingsInterestType,
  type SavingsSolveFor,
} from "@/lib/expansion/savingsGoalConfig";
import {
  calculateSavingsGoal,
  createDefaultSavingsScenarioA,
  createDefaultSavingsScenarioB,
  type SavingsGoalInput,
} from "@/lib/expansion/savingsGoalMath";
import { DonutChart } from "@/components/viral/SimpleChart";
import { LiveBarChart, LiveLineChart } from "@/components/expansion/shared/LiveChart";
import { ScenarioCompare, type DeltaRow } from "@/components/expansion/shared/ScenarioCompare";
import { CsvExportButton, csvNum, type CsvCell } from "@/components/expansion/shared/CsvExportButton";

interface SavingsGoalEnhancedProps {
  locale: LocaleCode;
}

const PAGE_SIZE = 24;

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

function formatMonthsLabel(months: number | null, notReached: string): string {
  if (months === null) return notReached;
  const y = Math.floor(months / 12);
  const m = months % 12;
  if (y === 0) return `${m}m`;
  if (m === 0) return `${y}y`;
  return `${y}y ${m}m`;
}

function SavingsFormPanel({
  prefix,
  state,
  onChange,
  copy,
  compact = false,
}: {
  prefix: string;
  state: SavingsGoalInput;
  onChange: (next: SavingsGoalInput) => void;
  copy: ReturnType<typeof getModernPhase2Bundle>["savings"];
  compact?: boolean;
}) {
  const patch = <K extends keyof SavingsGoalInput>(key: K, value: SavingsGoalInput[K]) => {
    onChange({ ...state, [key]: value });
  };

  const inputCls =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20 dark:border-slate-700 dark:bg-[#0b1521] dark:text-slate-100";
  const labelCls = "mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300";

  return (
    <div className="space-y-4">
      {/* Solve for & Goal Name */}
      <div className={`grid grid-cols-1 gap-3 ${compact ? "sm:grid-cols-2" : "sm:grid-cols-3"}`}>
        <div>
          <label htmlFor={`${prefix}-solve`} className={labelCls}>
            {copy.labels.solveFor}
          </label>
          <select
            id={`${prefix}-solve`}
            className={inputCls}
            value={state.solveFor}
            onChange={(e) => patch("solveFor", e.target.value as SavingsSolveFor)}
          >
            <option value="deposit">{copy.solveOptions.deposit}</option>
            <option value="time">{copy.solveOptions.time}</option>
            <option value="return">{copy.solveOptions.return}</option>
            <option value="finalBalance">{copy.solveOptions.finalBalance}</option>
          </select>
        </div>

        <div>
          <label htmlFor={`${prefix}-name`} className={labelCls}>
            {copy.labels.goalName}
          </label>
          <input
            id={`${prefix}-name`}
            type="text"
            className={inputCls}
            value={state.goalName}
            onChange={(e) => patch("goalName", e.target.value)}
          />
        </div>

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
      </div>

      {/* Return Presets */}
      <div>
        <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
            {copy.labels.annualRatePct}
          </span>
          <span className="text-[10px] text-slate-500 dark:text-slate-400">{copy.presetNote}</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {SAVINGS_RETURN_PRESETS.map((p) => {
            const active =
              Math.abs(state.annualRatePct - p.ratePct) < 0.001 &&
              state.interestType === p.interestType;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() =>
                  onChange({
                    ...state,
                    annualRatePct: p.ratePct,
                    interestType: p.interestType,
                  })
                }
                className={
                  active
                    ? "rounded-lg border border-amber-500 bg-amber-500/15 px-2.5 py-1.5 text-xs font-semibold text-amber-800 dark:border-amber-400 dark:bg-amber-400/20 dark:text-amber-200"
                    : "rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-amber-400 dark:border-slate-700 dark:bg-[#0b1521] dark:text-slate-300"
                }
              >
                {copy.returnPresets[p.id]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main numeric fields */}
      <div className={`grid grid-cols-1 gap-3 ${compact ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-4"}`}>
        <div>
          <label htmlFor={`${prefix}-goal`} className={labelCls}>
            {copy.labels.goalAmount}
          </label>
          <input
            id={`${prefix}-goal`}
            type="number"
            min="0"
            step="500"
            className={inputCls}
            value={state.goalAmount}
            onChange={(e) => patch("goalAmount", numOrZero(e.target.value))}
          />
        </div>

        <div>
          <label htmlFor={`${prefix}-current`} className={labelCls}>
            {copy.labels.currentSavings}
          </label>
          <input
            id={`${prefix}-current`}
            type="number"
            min="0"
            step="100"
            className={inputCls}
            value={state.currentSavings}
            onChange={(e) => patch("currentSavings", numOrZero(e.target.value))}
          />
        </div>

        {state.solveFor !== "deposit" && (
          <div>
            <label htmlFor={`${prefix}-deposit`} className={labelCls}>
              {copy.labels.monthlyDeposit}
            </label>
            <input
              id={`${prefix}-deposit`}
              type="number"
              min="0"
              step="25"
              className={inputCls}
              value={state.monthlyDeposit}
              onChange={(e) => patch("monthlyDeposit", numOrZero(e.target.value))}
            />
          </div>
        )}

        {state.solveFor !== "return" && (
          <div>
            <label htmlFor={`${prefix}-rate`} className={labelCls}>
              {copy.labels.annualRatePct}
            </label>
            <input
              id={`${prefix}-rate`}
              type="number"
              min="0"
              max="50"
              step="0.1"
              className={inputCls}
              value={state.annualRatePct}
              onChange={(e) => patch("annualRatePct", numOrZero(e.target.value))}
            />
          </div>
        )}

        {state.solveFor !== "time" && (
          <>
            <div>
              <label htmlFor={`${prefix}-years`} className={labelCls}>
                {copy.labels.horizonYears}
              </label>
              <input
                id={`${prefix}-years`}
                type="number"
                min="0"
                max="50"
                step="1"
                className={inputCls}
                value={state.horizonYears}
                onChange={(e) => patch("horizonYears", Math.max(0, Math.round(numOrZero(e.target.value))))}
              />
            </div>
            <div>
              <label htmlFor={`${prefix}-months`} className={labelCls}>
                {copy.labels.horizonMonths}
              </label>
              <input
                id={`${prefix}-months`}
                type="number"
                min="0"
                max="11"
                step="1"
                className={inputCls}
                value={state.horizonMonths}
                onChange={(e) => patch("horizonMonths", Math.max(0, Math.min(11, Math.round(numOrZero(e.target.value)))))}
              />
            </div>
          </>
        )}

        <div>
          <label htmlFor={`${prefix}-int-type`} className={labelCls}>
            {copy.labels.interestType}
          </label>
          <select
            id={`${prefix}-int-type`}
            className={inputCls}
            value={state.interestType}
            onChange={(e) => patch("interestType", e.target.value as SavingsInterestType)}
          >
            <option value="apy">{copy.interestTypes.apy}</option>
            <option value="nominal">{copy.interestTypes.nominal}</option>
          </select>
        </div>

        {state.interestType === "nominal" && (
          <div>
            <label htmlFor={`${prefix}-comp`} className={labelCls}>
              {copy.labels.compoundFreq}
            </label>
            <select
              id={`${prefix}-comp`}
              className={inputCls}
              value={state.compoundFreq}
              onChange={(e) => patch("compoundFreq", e.target.value as SavingsCompoundFreq)}
            >
              <option value="daily">{copy.compoundFreqs.daily}</option>
              <option value="monthly">{copy.compoundFreqs.monthly}</option>
              <option value="quarterly">{copy.compoundFreqs.quarterly}</option>
              <option value="yearly">{copy.compoundFreqs.yearly}</option>
            </select>
          </div>
        )}

        <div>
          <label htmlFor={`${prefix}-start`} className={labelCls}>
            {copy.labels.startDate}
          </label>
          <input
            id={`${prefix}-start`}
            type="date"
            className={inputCls}
            value={state.startDate}
            onChange={(e) => patch("startDate", e.target.value || "2027-01-01")}
          />
        </div>
      </div>

      {/* Advanced options */}
      <div className="space-y-3 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/60">
        <div className={`grid grid-cols-1 gap-3 ${compact ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-4"}`}>
          <div>
            <label htmlFor={`${prefix}-timing`} className={labelCls}>
              {copy.labels.depositTiming}
            </label>
            <select
              id={`${prefix}-timing`}
              className={inputCls}
              value={state.depositTiming}
              onChange={(e) => patch("depositTiming", e.target.value as SavingsDepositTiming)}
            >
              <option value="end">{copy.timings.end}</option>
              <option value="start">{copy.timings.start}</option>
            </select>
          </div>

          <div>
            <label htmlFor={`${prefix}-infl`} className={labelCls}>
              {copy.labels.inflationPct}
            </label>
            <input
              id={`${prefix}-infl`}
              type="number"
              min="0"
              max="30"
              step="0.1"
              className={inputCls}
              value={state.inflationPct}
              onChange={(e) => patch("inflationPct", numOrZero(e.target.value))}
            />
          </div>

          <div>
            <label htmlFor={`${prefix}-esc`} className={labelCls}>
              {copy.labels.annualEscalationPct}
            </label>
            <input
              id={`${prefix}-esc`}
              type="number"
              min="0"
              max="30"
              step="0.5"
              className={inputCls}
              value={state.annualEscalationPct}
              onChange={(e) => patch("annualEscalationPct", numOrZero(e.target.value))}
            />
          </div>

          <div>
            <label htmlFor={`${prefix}-tax`} className={labelCls}>
              {copy.labels.taxDragPct}
            </label>
            <input
              id={`${prefix}-tax`}
              type="number"
              min="0"
              max="60"
              step="1"
              className={inputCls}
              value={state.taxDragPct}
              onChange={(e) => patch("taxDragPct", numOrZero(e.target.value))}
            />
          </div>
        </div>

        <div className={`grid grid-cols-1 gap-3 ${compact ? "sm:grid-cols-2" : "sm:grid-cols-3"}`}>
          <div>
            <label htmlFor={`${prefix}-lump`} className={labelCls}>
              {copy.labels.lumpSumAmount}
            </label>
            <input
              id={`${prefix}-lump`}
              type="number"
              min="0"
              step="100"
              className={inputCls}
              value={state.lumpSumAmount}
              onChange={(e) => patch("lumpSumAmount", numOrZero(e.target.value))}
            />
          </div>
          <div>
            <label htmlFor={`${prefix}-lump-mo`} className={labelCls}>
              {copy.labels.lumpSumMonth}
            </label>
            <input
              id={`${prefix}-lump-mo`}
              type="number"
              min="1"
              max="600"
              step="1"
              className={inputCls}
              value={state.lumpSumMonth}
              onChange={(e) => patch("lumpSumMonth", Math.max(1, Math.round(numOrZero(e.target.value))))}
            />
          </div>
          <div className="flex items-end pb-2">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-slate-300 text-amber-500 focus:ring-amber-500"
                checked={state.inflationAdjustGoal}
                onChange={(e) => patch("inflationAdjustGoal", e.target.checked)}
              />
              {copy.labels.inflationAdjustGoal}
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SavingsGoalEnhanced({ locale }: SavingsGoalEnhancedProps) {
  const uid = useId();
  const bundle = getModernPhase2Bundle(locale);
  const copy = bundle.savings;

  const [mode, setMode] = useState<"single" | "compare">("single");
  const [rawA, setRawA] = useState<SavingsGoalInput>(createDefaultSavingsScenarioA);
  const [rawB, setRawB] = useState<SavingsGoalInput>(createDefaultSavingsScenarioB);
  const [debA, setDebA] = useState<SavingsGoalInput>(rawA);
  const [debB, setDebB] = useState<SavingsGoalInput>(rawB);
  const [showMonthly, setShowMonthly] = useState(false);
  const [page, setPage] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebA(rawA);
      setDebB(rawB);
    }, 100);
    return () => clearTimeout(t);
  }, [rawA, rawB]);

  const resA = useMemo(() => calculateSavingsGoal(debA), [debA]);
  const resB = useMemo(() => calculateSavingsGoal(debB), [debB]);

  const fmt = (val: number, cur = debA.currency) => formatMoney(val, cur, locale);

  const totalPages = Math.max(1, Math.ceil(resA.monthlyRows.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const visibleRows = resA.monthlyRows.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE);

  const primaryDisplay = useMemo(() => {
    if (debA.solveFor === "deposit") return fmt(resA.solvedMonthlyDeposit, debA.currency);
    if (debA.solveFor === "time") return formatMonthsLabel(resA.solvedMonths, copy.outputs.noSolution);
    if (debA.solveFor === "return") {
      return resA.solvedAnnualRatePct !== null
        ? `${resA.solvedAnnualRatePct.toFixed(2)}%`
        : copy.outputs.noSolution;
    }
    return fmt(resA.finalNominalBalance, debA.currency);
  }, [debA.solveFor, debA.currency, resA, copy.outputs.noSolution]);

  const lineSeriesSingle = useMemo(() => {
    if (!resA.isValid) return [];
    const nomPts = [
      { x: 0, y: debA.currentSavings },
      ...resA.monthlyRows.map((r) => ({ x: r.month, y: r.nominalBalance })),
    ];
    const realPts = [
      { x: 0, y: debA.currentSavings },
      ...resA.monthlyRows.map((r) => ({ x: r.month, y: r.realBalance })),
    ];
    return [
      {
        id: "nominal",
        label: copy.charts.nominalSeries,
        color: "#0ea5e9",
        fillColor: "#0ea5e9",
        points: nomPts,
      },
      {
        id: "real",
        label: copy.charts.realSeries,
        color: "#10b981",
        dashed: true,
        points: realPts,
      },
    ];
  }, [resA, debA.currentSavings, copy.charts.nominalSeries, copy.charts.realSeries]);

  const lineSeriesCompare = useMemo(() => {
    const out = [];
    if (resA.isValid) {
      out.push({
        id: "a",
        label: copy.shared.scenarioA,
        color: "#f59e0b",
        fillColor: "#f59e0b",
        points: [
          { x: 0, y: debA.currentSavings },
          ...resA.monthlyRows.map((r) => ({ x: r.month, y: r.nominalBalance })),
        ],
      });
    }
    if (resB.isValid) {
      out.push({
        id: "b",
        label: copy.shared.scenarioB,
        color: "#0ea5e9",
        dashed: true,
        points: [
          { x: 0, y: debB.currentSavings },
          ...resB.monthlyRows.map((r) => ({ x: r.month, y: r.nominalBalance })),
        ],
      });
    }
    return out;
  }, [resA, resB, debA.currentSavings, debB.currentSavings, copy.shared.scenarioA, copy.shared.scenarioB]);

  const barItems = useMemo(
    () =>
      resA.yearlyRows.map((y) => ({
        label: `Y${y.year}`,
        valueA: y.cumulativeDeposits,
        valueB: Math.max(0, y.cumulativeInterest),
      })),
    [resA.yearlyRows]
  );

  const deltaRows: DeltaRow[] = useMemo(
    () => [
      {
        key: "finalNom",
        label: copy.outputs.finalNominal,
        displayA: fmt(resA.finalNominalBalance, debA.currency),
        displayB: fmt(resB.finalNominalBalance, debB.currency),
        valueA: resA.finalNominalBalance,
        valueB: resB.finalNominalBalance,
        formatDelta: (d) => fmt(Math.abs(d), debA.currency),
        betterWhen: "higher",
      },
      {
        key: "finalReal",
        label: copy.outputs.finalReal,
        displayA: fmt(resA.finalRealBalance, debA.currency),
        displayB: fmt(resB.finalRealBalance, debB.currency),
        valueA: resA.finalRealBalance,
        valueB: resB.finalRealBalance,
        formatDelta: (d) => fmt(Math.abs(d), debA.currency),
        betterWhen: "higher",
      },
      {
        key: "deposit",
        label: copy.labels.monthlyDeposit,
        displayA: fmt(resA.solvedMonthlyDeposit, debA.currency),
        displayB: fmt(resB.solvedMonthlyDeposit, debB.currency),
        valueA: resA.solvedMonthlyDeposit,
        valueB: resB.solvedMonthlyDeposit,
        formatDelta: (d) => fmt(Math.abs(d), debA.currency),
        betterWhen: "lower",
      },
      {
        key: "interest",
        label: copy.outputs.totalInterest,
        displayA: fmt(resA.totalInterest, debA.currency),
        displayB: fmt(resB.totalInterest, debB.currency),
        valueA: resA.totalInterest,
        valueB: resB.totalInterest,
        formatDelta: (d) => fmt(Math.abs(d), debA.currency),
        betterWhen: "higher",
      },
      {
        key: "yield",
        label: copy.outputs.effectiveYield,
        displayA: `${resA.effectiveAnnualYieldPct.toFixed(2)}%`,
        displayB: `${resB.effectiveAnnualYieldPct.toFixed(2)}%`,
        valueA: resA.effectiveAnnualYieldPct,
        valueB: resB.effectiveAnnualYieldPct,
        formatDelta: (d) => `${Math.abs(d).toFixed(2)}%`,
        betterWhen: "higher",
      },
    ],
    [resA, resB, debA.currency, debB.currency, copy]
  );

  const getCsvRows = (): CsvCell[][] => [
    [copy.csv.sectionMeta, "Functivo", "savings-goal-calculator", locale, new Date().toISOString().slice(0, 10)],
    [],
    [copy.csv.sectionSummary, copy.csv.colField, copy.csv.colValueA, copy.csv.colValueB, copy.csv.colDelta],
    [copy.labels.goalName, debA.goalName, debB.goalName, ""],
    [copy.outputs.effectiveGoal, csvNum(resA.effectiveGoal), csvNum(resB.effectiveGoal), csvNum(resB.effectiveGoal - resA.effectiveGoal)],
    [copy.labels.monthlyDeposit, csvNum(resA.solvedMonthlyDeposit), csvNum(resB.solvedMonthlyDeposit), csvNum(resB.solvedMonthlyDeposit - resA.solvedMonthlyDeposit)],
    [copy.outputs.totalDeposits, csvNum(resA.totalDeposits), csvNum(resB.totalDeposits), csvNum(resB.totalDeposits - resA.totalDeposits)],
    [copy.outputs.totalInterest, csvNum(resA.totalInterest), csvNum(resB.totalInterest), csvNum(resB.totalInterest - resA.totalInterest)],
    [copy.outputs.finalNominal, csvNum(resA.finalNominalBalance), csvNum(resB.finalNominalBalance), csvNum(resB.finalNominalBalance - resA.finalNominalBalance)],
    [copy.outputs.finalReal, csvNum(resA.finalRealBalance), csvNum(resB.finalRealBalance), csvNum(resB.finalRealBalance - resA.finalRealBalance)],
    [copy.outputs.effectiveYield, csvNum(resA.effectiveAnnualYieldPct), csvNum(resB.effectiveAnnualYieldPct), csvNum(resB.effectiveAnnualYieldPct - resA.effectiveAnnualYieldPct)],
    [copy.outputs.realReturn, csvNum(resA.realReturnPct), csvNum(resB.realReturnPct), csvNum(resB.realReturnPct - resA.realReturnPct)],
    [],
    [
      copy.csv.sectionMonthly,
      copy.outputs.colMonth,
      copy.outputs.colDate,
      copy.outputs.colDeposit,
      copy.outputs.colInterest,
      copy.outputs.colBalance,
      copy.outputs.colRealBalance,
    ],
    ...resA.monthlyRows.map((r) => [
      copy.csv.sectionMonthly,
      r.month,
      r.date,
      csvNum(r.deposit),
      csvNum(r.interest),
      csvNum(r.nominalBalance),
      csvNum(r.realBalance),
    ]),
  ];

  return (
    <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#060e16] sm:p-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-[#0b1521]">
          <button
            type="button"
            onClick={() => setMode("single")}
            className={
              mode === "single"
                ? "rounded-lg bg-white px-3.5 py-1.5 text-xs font-bold text-slate-900 shadow-sm dark:bg-amber-500 dark:text-slate-950"
                : "rounded-lg px-3.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-300"
            }
          >
            {copy.labels.singleMode}
          </button>
          <button
            type="button"
            onClick={() => setMode("compare")}
            className={
              mode === "compare"
                ? "rounded-lg bg-white px-3.5 py-1.5 text-xs font-bold text-slate-900 shadow-sm dark:bg-amber-500 dark:text-slate-950"
                : "rounded-lg px-3.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-300"
            }
          >
            {copy.labels.compareMode}
          </button>
        </div>

        <CsvExportButton
          label={copy.shared.exportCsv}
          slug="savings-goal-calculator"
          getRows={getCsvRows}
        />
      </div>

      {/* Validation errors */}
      {!resA.isValid && (
        <div className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-200">
          {resA.errors.map((errKey) => (
            <div key={errKey}>{copy.errors[errKey as keyof typeof copy.errors] ?? errKey}</div>
          ))}
        </div>
      )}

      {mode === "single" ? (
        <>
          <SavingsFormPanel prefix={`${uid}-a`} state={rawA} onChange={setRawA} copy={copy} />

          {resA.isValid && (
            <>
              {resA.goalAlreadyReached && (
                <div className="rounded-xl border border-emerald-400/50 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-200">
                  {copy.outputs.goalAlreadyReached}
                </div>
              )}

              {/* Hero KPIs */}
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <div className="rounded-xl border border-amber-300/70 bg-amber-50/70 p-4 dark:border-amber-500/35 dark:bg-amber-500/10">
                  <div className="text-[11px] font-medium text-amber-800 dark:text-amber-300">
                    {copy.solveOptions[debA.solveFor]}
                  </div>
                  <bdi dir="ltr" className="mt-1 block text-2xl font-extrabold text-slate-950 tabular-nums dark:text-white">
                    {primaryDisplay}
                  </bdi>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-[#08111a]">
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {copy.outputs.finalNominal}
                  </div>
                  <bdi dir="ltr" className="mt-1 block text-xl font-extrabold text-sky-700 tabular-nums dark:text-sky-300">
                    {fmt(resA.finalNominalBalance)}
                  </bdi>
                  <div className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
                    {copy.outputs.finalReal}: <bdi dir="ltr" className="font-semibold tabular-nums">{fmt(resA.finalRealBalance)}</bdi>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-[#08111a]">
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {copy.outputs.totalInterest}
                  </div>
                  <bdi dir="ltr" className="mt-1 block text-xl font-extrabold text-emerald-700 tabular-nums dark:text-emerald-300">
                    {fmt(resA.totalInterest)}
                  </bdi>
                  <div className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
                    {copy.outputs.pctFromInterest}: <bdi dir="ltr" className="font-semibold tabular-nums">{resA.pctFundedByInterest.toFixed(1)}%</bdi>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-[#08111a]">
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {copy.outputs.effectiveGoal}
                  </div>
                  <bdi dir="ltr" className="mt-1 block text-xl font-extrabold text-slate-950 tabular-nums dark:text-white">
                    {fmt(resA.effectiveGoal)}
                  </bdi>
                  <div className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
                    {copy.outputs.completionDate}: <bdi dir="ltr" className="font-semibold tabular-nums">{resA.completionDate}</bdi>
                  </div>
                </div>
              </div>

              {/* Secondary KPI strip */}
              <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 text-xs dark:border-slate-800 dark:bg-[#08111a]/60 sm:grid-cols-4">
                <div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">{copy.outputs.totalDeposits}</div>
                  <bdi dir="ltr" className="font-bold text-slate-900 tabular-nums dark:text-white">{fmt(resA.totalDeposits)}</bdi>
                </div>
                <div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">{copy.outputs.effectiveYield}</div>
                  <bdi dir="ltr" className="font-bold text-slate-900 tabular-nums dark:text-white">{resA.effectiveAnnualYieldPct.toFixed(2)}%</bdi>
                </div>
                <div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">{copy.outputs.realReturn}</div>
                  <bdi dir="ltr" className="font-bold text-slate-900 tabular-nums dark:text-white">{resA.realReturnPct.toFixed(2)}%</bdi>
                </div>
                <div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">{copy.labels.goalName}</div>
                  <span className="font-bold text-slate-900 dark:text-white">{debA.goalName || "—"}</span>
                </div>
              </div>

              {/* Milestones & What-If */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
                  <h4 className="mb-3 text-xs font-bold text-slate-900 dark:text-white">
                    {copy.outputs.milestonesTitle}
                  </h4>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {resA.milestones.map((m) => (
                      <div
                        key={m.pct}
                        className="rounded-lg border border-slate-200 bg-slate-50/70 p-2.5 text-center dark:border-slate-800 dark:bg-[#0b1521]"
                      >
                        <div className="text-xs font-extrabold text-amber-600 dark:text-amber-400">{m.pct}%</div>
                        <bdi dir="ltr" className="mt-0.5 block text-[11px] font-bold text-slate-900 tabular-nums dark:text-white">
                          {fmt(m.amount)}
                        </bdi>
                        <bdi dir="ltr" className="mt-0.5 block text-[10px] text-slate-500 tabular-nums dark:text-slate-400">
                          {m.date ?? copy.outputs.notReached}
                        </bdi>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
                  <h4 className="mb-3 text-xs font-bold text-slate-900 dark:text-white">
                    {copy.outputs.whatIfTitle}
                  </h4>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    <div className="rounded-lg border border-emerald-500/30 bg-emerald-50/50 p-2.5 dark:bg-emerald-500/10">
                      <div className="text-[10px] text-slate-600 dark:text-slate-300">{copy.outputs.plus10Deposit}</div>
                      <bdi dir="ltr" className="mt-0.5 block text-sm font-extrabold text-emerald-700 tabular-nums dark:text-emerald-300">
                        +{fmt(resA.whatIf.plus10PctDepositDelta)}
                      </bdi>
                    </div>
                    <div className="rounded-lg border border-sky-500/30 bg-sky-50/50 p-2.5 dark:bg-sky-500/10">
                      <div className="text-[10px] text-slate-600 dark:text-slate-300">{copy.outputs.plus1Return}</div>
                      <bdi dir="ltr" className="mt-0.5 block text-sm font-extrabold text-sky-700 tabular-nums dark:text-sky-300">
                        +{fmt(resA.whatIf.plus1PctReturnDelta)}
                      </bdi>
                    </div>
                    <div className="rounded-lg border border-amber-500/30 bg-amber-50/50 p-2.5 dark:bg-amber-500/10">
                      <div className="text-[10px] text-slate-600 dark:text-slate-300">{copy.outputs.plus6Months}</div>
                      <bdi dir="ltr" className="mt-0.5 block text-sm font-extrabold text-amber-700 tabular-nums dark:text-amber-300">
                        +{fmt(resA.whatIf.plus6MonthsDelta)}
                      </bdi>
                    </div>
                  </div>
                </div>
              </div>

              {/* Charts */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <LiveLineChart
                  title={copy.charts.lineTitle}
                  ariaLabel={copy.charts.lineAria}
                  series={lineSeriesSingle}
                  xLabel={copy.charts.lineX}
                  yLabel={copy.charts.lineY}
                  xFormat={(x) => `${Math.round(x)}`}
                  yFormat={formatCompactMoney}
                  referenceHLines={
                    resA.effectiveGoal > 0
                      ? [
                          {
                            y: resA.effectiveGoal,
                            label: `${copy.charts.goalLine}: ${formatCompactMoney(resA.effectiveGoal)}`,
                            color: "#f59e0b",
                            dashed: true,
                          },
                        ]
                      : []
                  }
                  emptyLabel={copy.charts.emptyChart}
                />
                <LiveBarChart
                  title={copy.charts.barTitle}
                  ariaLabel={copy.charts.barAria}
                  items={barItems.slice(0, 15)}
                  labelA={copy.outputs.colDeposit}
                  labelB={copy.outputs.colInterest}
                  colorA="#0ea5e9"
                  colorB="#10b981"
                  yFormat={formatCompactMoney}
                  emptyLabel={copy.charts.emptyChart}
                />
              </div>

              <div>
                <h4 className="mb-2 text-xs font-bold text-slate-800 dark:text-slate-100">{copy.charts.donutTitle}</h4>
                <DonutChart
                  ariaLabel={copy.charts.donutAria}
                  centerLabel={copy.charts.donutCenter}
                  centerValue={fmt(resA.finalNominalBalance)}
                  segments={[
                    {
                      label: copy.outputs.colStart,
                      value: debA.currentSavings,
                      displayValue: fmt(debA.currentSavings),
                      color: "#64748b",
                    },
                    {
                      label: copy.outputs.totalDeposits,
                      value: resA.totalDeposits,
                      displayValue: fmt(resA.totalDeposits),
                      color: "#0ea5e9",
                    },
                    {
                      label: copy.outputs.totalInterest,
                      value: Math.max(0, resA.totalInterest),
                      displayValue: fmt(Math.max(0, resA.totalInterest)),
                      color: "#10b981",
                    },
                  ]}
                />
              </div>

              {/* Collapsible Paginated Monthly Projection */}
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => setShowMonthly((v) => !v)}
                  className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:border-amber-500 dark:border-slate-700 dark:bg-[#0b1521] dark:text-slate-200"
                >
                  {showMonthly ? copy.labels.hideMonthlyTable : copy.labels.showMonthlyTable} ({resA.monthlyRows.length})
                </button>

                {showMonthly && (
                  <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                    <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2 text-xs dark:border-slate-800 dark:bg-slate-900/50">
                      <span className="font-bold text-slate-800 dark:text-slate-100">{copy.csv.sectionMonthly}</span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={safePage === 0}
                          onClick={() => setPage((p) => Math.max(0, p - 1))}
                          className="rounded border border-slate-300 px-2 py-1 text-[11px] disabled:opacity-40 dark:border-slate-700"
                        >
                          {copy.labels.prevPage}
                        </button>
                        <bdi dir="ltr" className="text-[11px] tabular-nums text-slate-600 dark:text-slate-400">
                          {safePage + 1} / {totalPages}
                        </bdi>
                        <button
                          type="button"
                          disabled={safePage >= totalPages - 1}
                          onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                          className="rounded border border-slate-300 px-2 py-1 text-[11px] disabled:opacity-40 dark:border-slate-700"
                        >
                          {copy.labels.nextPage}
                        </button>
                      </div>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[560px] text-start text-[11px]">
                        <thead>
                          <tr className="border-b border-slate-200 bg-slate-50/70 text-slate-600 dark:border-slate-800 dark:bg-slate-900/30 dark:text-slate-400">
                            <th className="px-3 py-2 text-start">{copy.outputs.colMonth}</th>
                            <th className="px-3 py-2 text-start">{copy.outputs.colDate}</th>
                            <th className="px-3 py-2 text-end">{copy.outputs.colDeposit}</th>
                            <th className="px-3 py-2 text-end">{copy.outputs.colInterest}</th>
                            <th className="px-3 py-2 text-end">{copy.outputs.colBalance}</th>
                            <th className="px-3 py-2 text-end">{copy.outputs.colRealBalance}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                          {visibleRows.map((r) => (
                            <tr key={r.month}>
                              <td className="px-3 py-1.5 tabular-nums">{r.month}</td>
                              <td className="px-3 py-1.5 tabular-nums"><bdi dir="ltr">{r.date}</bdi></td>
                              <td className="px-3 py-1.5 text-end tabular-nums"><bdi dir="ltr">{fmt(r.deposit)}</bdi></td>
                              <td className="px-3 py-1.5 text-end tabular-nums"><bdi dir="ltr">{fmt(r.interest)}</bdi></td>
                              <td className="px-3 py-1.5 text-end font-semibold tabular-nums"><bdi dir="ltr">{fmt(r.nominalBalance)}</bdi></td>
                              <td className="px-3 py-1.5 text-end tabular-nums text-emerald-700 dark:text-emerald-300"><bdi dir="ltr">{fmt(r.realBalance)}</bdi></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </>
      ) : (
        <div className="space-y-5">
          <ScenarioCompare
            title={copy.shared.deltaTitle}
            labelA={copy.shared.scenarioA}
            labelB={copy.shared.scenarioB}
            copyAToBLabel={copy.shared.copyAToB}
            resetLabel={copy.shared.reset}
            onCopyAToB={() => setRawB({ ...rawA })}
            onReset={() => {
              setRawA(createDefaultSavingsScenarioA());
              setRawB(createDefaultSavingsScenarioB());
            }}
            panelA={<SavingsFormPanel prefix={`${uid}-ca`} state={rawA} onChange={setRawA} copy={copy} compact />}
            panelB={<SavingsFormPanel prefix={`${uid}-cb`} state={rawB} onChange={setRawB} copy={copy} compact />}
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
            series={lineSeriesCompare}
            xLabel={copy.charts.lineX}
            yLabel={copy.charts.lineY}
            xFormat={(x) => `${Math.round(x)}`}
            yFormat={formatCompactMoney}
            emptyLabel={copy.charts.emptyChart}
          />
        </div>
      )}

      <p className="rounded-lg border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 text-[11px] leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-[#08111a] dark:text-slate-400">
        {copy.disclaimerNote}
      </p>
    </div>
  );
}
