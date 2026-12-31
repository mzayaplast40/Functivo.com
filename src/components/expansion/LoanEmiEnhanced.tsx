"use client";

import React, { useEffect, useId, useMemo, useState } from "react";
import { getModernPhase2Bundle } from "@/i18n/expansion/modern2";
import type { LocaleCode } from "@/i18n/translations";
import {
  CURRENCY_CODES,
  LOAN_PRESETS,
  formatMoney,
  type LoanFeeMode,
  type LoanTypePresetId,
  type PrepayStrategyId,
  type TenureUnit,
} from "@/lib/expansion/loanEmiConfig";
import {
  calculateLoanEmi,
  createDefaultLoanScenarioA,
  createDefaultLoanScenarioB,
  type LoanEmiInput,
} from "@/lib/expansion/loanEmiMath";
import { DonutChart } from "@/components/viral/SimpleChart";
import { LiveBarChart, LiveLineChart } from "@/components/expansion/shared/LiveChart";
import { ScenarioCompare, type DeltaRow } from "@/components/expansion/shared/ScenarioCompare";
import { CsvExportButton, csvNum, type CsvCell } from "@/components/expansion/shared/CsvExportButton";

interface LoanEmiEnhancedProps {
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

function LoanFormPanel({
  prefix,
  state,
  onChange,
  copy,
  compact = false,
}: {
  prefix: string;
  state: LoanEmiInput;
  onChange: (next: LoanEmiInput) => void;
  copy: ReturnType<typeof getModernPhase2Bundle>["loan"];
  compact?: boolean;
}) {
  const patch = <K extends keyof LoanEmiInput>(key: K, value: LoanEmiInput[K]) => {
    onChange({ ...state, [key]: value });
  };

  const applyPreset = (id: LoanTypePresetId) => {
    const p = LOAN_PRESETS[id];
    onChange({
      ...state,
      preset: id,
      principal: p.defaultAmount,
      annualRatePct: p.defaultRatePct,
      tenureUnit: p.defaultMonths % 12 === 0 ? "years" : "months",
      tenureYears: Math.max(1, Math.round(p.defaultMonths / 12)),
      tenureMonths: p.defaultMonths,
      processingFeeMode: "percent",
      processingFeeValue: p.defaultFeePct,
    });
  };

  const inputCls =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20 dark:border-slate-700 dark:bg-[#0b1521] dark:text-slate-100";
  const labelCls = "mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300";

  return (
    <div className="space-y-4">
      {/* Presets */}
      <div>
        <span className={labelCls}>{copy.labels.preset}</span>
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(LOAN_PRESETS) as LoanTypePresetId[]).map((id) => {
            const active = state.preset === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => applyPreset(id)}
                className={
                  active
                    ? "rounded-lg border border-amber-500 bg-amber-500/15 px-2.5 py-1.5 text-xs font-semibold text-amber-800 dark:border-amber-400 dark:bg-amber-400/20 dark:text-amber-200"
                    : "rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-amber-400 dark:border-slate-700 dark:bg-[#0b1521] dark:text-slate-300"
                }
              >
                {copy.presets[id]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Core inputs */}
      <div className={`grid grid-cols-1 gap-3 ${compact ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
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
          <label htmlFor={`${prefix}-principal`} className={labelCls}>
            {copy.labels.principal}
          </label>
          <input
            id={`${prefix}-principal`}
            type="number"
            min="1"
            step="100"
            className={inputCls}
            value={state.principal}
            onChange={(e) => patch("principal", numOrZero(e.target.value))}
          />
        </div>

        <div>
          <label htmlFor={`${prefix}-rate`} className={labelCls}>
            {copy.labels.annualRatePct}
          </label>
          <input
            id={`${prefix}-rate`}
            type="number"
            min="0"
            max="60"
            step="0.1"
            className={inputCls}
            value={state.annualRatePct}
            onChange={(e) => patch("annualRatePct", numOrZero(e.target.value))}
          />
        </div>

        <div>
          <label htmlFor={`${prefix}-tenure-unit`} className={labelCls}>
            {copy.labels.tenureUnit}
          </label>
          <select
            id={`${prefix}-tenure-unit`}
            className={inputCls}
            value={state.tenureUnit}
            onChange={(e) => {
              const nextUnit = e.target.value as TenureUnit;
              if (nextUnit === "years" && state.tenureUnit === "months") {
                onChange({
                  ...state,
                  tenureUnit: "years",
                  tenureYears: Math.max(0.5, Math.round((state.tenureMonths / 12) * 10) / 10),
                });
              } else if (nextUnit === "months" && state.tenureUnit === "years") {
                onChange({
                  ...state,
                  tenureUnit: "months",
                  tenureMonths: Math.max(1, Math.round(state.tenureYears * 12)),
                });
              }
            }}
          >
            <option value="months">{copy.tenureUnits.months}</option>
            <option value="years">{copy.tenureUnits.years}</option>
          </select>
        </div>

        {state.tenureUnit === "years" ? (
          <div>
            <label htmlFor={`${prefix}-years`} className={labelCls}>
              {copy.labels.tenureYears}
            </label>
            <input
              id={`${prefix}-years`}
              type="number"
              min="0.5"
              max="40"
              step="0.5"
              className={inputCls}
              value={state.tenureYears}
              onChange={(e) => patch("tenureYears", numOrZero(e.target.value))}
            />
          </div>
        ) : (
          <div>
            <label htmlFor={`${prefix}-months`} className={labelCls}>
              {copy.labels.tenureMonths}
            </label>
            <input
              id={`${prefix}-months`}
              type="number"
              min="1"
              max="480"
              step="1"
              className={inputCls}
              value={state.tenureMonths}
              onChange={(e) => patch("tenureMonths", Math.round(numOrZero(e.target.value)))}
            />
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

      {/* Fees & Financed Insurance */}
      <div className="space-y-3 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/60">
        <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100">{copy.labels.feesHeading}</h4>
        <div className={`grid grid-cols-1 gap-3 ${compact ? "sm:grid-cols-2" : "sm:grid-cols-3"}`}>
          <div>
            <label htmlFor={`${prefix}-fee-mode`} className={labelCls}>
              {copy.labels.processingFeeMode}
            </label>
            <select
              id={`${prefix}-fee-mode`}
              className={inputCls}
              value={state.processingFeeMode}
              onChange={(e) => patch("processingFeeMode", e.target.value as LoanFeeMode)}
            >
              <option value="percent">{copy.feeModes.percent}</option>
              <option value="fixed">{copy.feeModes.fixed}</option>
            </select>
          </div>
          <div>
            <label htmlFor={`${prefix}-fee-val`} className={labelCls}>
              {copy.labels.processingFeeValue}
            </label>
            <input
              id={`${prefix}-fee-val`}
              type="number"
              min="0"
              step="0.25"
              className={inputCls}
              value={state.processingFeeValue}
              onChange={(e) => patch("processingFeeValue", numOrZero(e.target.value))}
            />
          </div>
          <div>
            <label htmlFor={`${prefix}-other-fees`} className={labelCls}>
              {copy.labels.otherFees}
            </label>
            <input
              id={`${prefix}-other-fees`}
              type="number"
              min="0"
              step="25"
              className={inputCls}
              value={state.otherUpfrontFees}
              onChange={(e) => patch("otherUpfrontFees", numOrZero(e.target.value))}
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-slate-300 text-amber-500 focus:ring-amber-500"
              checked={state.financeInsurance}
              onChange={(e) => patch("financeInsurance", e.target.checked)}
            />
            {copy.labels.financeInsurance}
          </label>
          {state.financeInsurance && (
            <div className="w-44">
              <label htmlFor={`${prefix}-ins`} className={labelCls}>
                {copy.labels.insurancePremium}
              </label>
              <input
                id={`${prefix}-ins`}
                type="number"
                min="0"
                step="50"
                className={inputCls}
                value={state.insurancePremium}
                onChange={(e) => patch("insurancePremium", numOrZero(e.target.value))}
              />
            </div>
          )}
        </div>
      </div>

      {/* Prepayments & Rate Reset */}
      <div className="space-y-3 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/60">
        <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100">{copy.labels.prepayHeading}</h4>
        <div className={`grid grid-cols-1 gap-3 ${compact ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-4"}`}>
          <div>
            <label htmlFor={`${prefix}-extra`} className={labelCls}>
              {copy.labels.extraMonthly}
            </label>
            <input
              id={`${prefix}-extra`}
              type="number"
              min="0"
              step="25"
              className={inputCls}
              value={state.extraMonthly}
              onChange={(e) => patch("extraMonthly", numOrZero(e.target.value))}
            />
          </div>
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
              max="480"
              step="1"
              className={inputCls}
              value={state.lumpSumMonth}
              onChange={(e) => patch("lumpSumMonth", Math.max(1, Math.round(numOrZero(e.target.value))))}
            />
          </div>
          <div>
            <label htmlFor={`${prefix}-stepup`} className={labelCls}>
              {copy.labels.annualStepUpPct}
            </label>
            <input
              id={`${prefix}-stepup`}
              type="number"
              min="0"
              max="30"
              step="0.5"
              className={inputCls}
              value={state.annualStepUpPct}
              onChange={(e) => patch("annualStepUpPct", numOrZero(e.target.value))}
            />
          </div>
        </div>

        <div className={`grid grid-cols-1 gap-3 ${compact ? "" : "sm:grid-cols-2"}`}>
          <div>
            <label htmlFor={`${prefix}-strategy`} className={labelCls}>
              {copy.labels.strategy}
            </label>
            <select
              id={`${prefix}-strategy`}
              className={inputCls}
              value={state.strategy}
              onChange={(e) => patch("strategy", e.target.value as PrepayStrategyId)}
            >
              <option value="shortenTenure">{copy.strategies.shortenTenure}</option>
              <option value="reduceEmi">{copy.strategies.reduceEmi}</option>
            </select>
          </div>
          <div className="flex flex-col justify-end gap-2">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-slate-300 text-amber-500 focus:ring-amber-500"
                checked={state.enableRateReset}
                onChange={(e) => patch("enableRateReset", e.target.checked)}
              />
              {copy.labels.rateResetToggle}
            </label>
          </div>
        </div>

        {state.enableRateReset && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor={`${prefix}-reset-mo`} className={labelCls}>
                {copy.labels.rateResetMonth}
              </label>
              <input
                id={`${prefix}-reset-mo`}
                type="number"
                min="2"
                max="480"
                step="1"
                className={inputCls}
                value={state.rateResetMonth}
                onChange={(e) => patch("rateResetMonth", Math.max(2, Math.round(numOrZero(e.target.value))))}
              />
            </div>
            <div>
              <label htmlFor={`${prefix}-reset-pct`} className={labelCls}>
                {copy.labels.rateResetPct}
              </label>
              <input
                id={`${prefix}-reset-pct`}
                type="number"
                min="0"
                max="60"
                step="0.1"
                className={inputCls}
                value={state.rateResetPct}
                onChange={(e) => patch("rateResetPct", numOrZero(e.target.value))}
              />
            </div>
          </div>
        )}
      </div>

      {/* DTI & Affordability (single view) */}
      {!compact && (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          <div className="space-y-3 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/60">
            <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100">{copy.labels.dtiHeading}</h4>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor={`${prefix}-income`} className={labelCls}>
                  {copy.labels.monthlyIncome}
                </label>
                <input
                  id={`${prefix}-income`}
                  type="number"
                  min="0"
                  step="100"
                  className={inputCls}
                  value={state.monthlyIncome}
                  onChange={(e) => patch("monthlyIncome", numOrZero(e.target.value))}
                />
              </div>
              <div>
                <label htmlFor={`${prefix}-debts`} className={labelCls}>
                  {copy.labels.otherDebts}
                </label>
                <input
                  id={`${prefix}-debts`}
                  type="number"
                  min="0"
                  step="50"
                  className={inputCls}
                  value={state.otherMonthlyDebts}
                  onChange={(e) => patch("otherMonthlyDebts", numOrZero(e.target.value))}
                />
              </div>
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/60">
            <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100">{copy.labels.affordHeading}</h4>
            <div>
              <label htmlFor={`${prefix}-max-emi`} className={labelCls}>
                {copy.labels.affordMaxEmi}
              </label>
              <input
                id={`${prefix}-max-emi`}
                type="number"
                min="0"
                step="50"
                className={inputCls}
                value={state.affordMaxEmi}
                onChange={(e) => patch("affordMaxEmi", numOrZero(e.target.value))}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function LoanEmiEnhanced({ locale }: LoanEmiEnhancedProps) {
  const uid = useId();
  const bundle = getModernPhase2Bundle(locale);
  const copy = bundle.loan;

  const [mode, setMode] = useState<"single" | "compare">("single");
  const [rawA, setRawA] = useState<LoanEmiInput>(createDefaultLoanScenarioA);
  const [rawB, setRawB] = useState<LoanEmiInput>(createDefaultLoanScenarioB);
  const [debA, setDebA] = useState<LoanEmiInput>(rawA);
  const [debB, setDebB] = useState<LoanEmiInput>(rawB);
  const [showMonthly, setShowMonthly] = useState(false);
  const [page, setPage] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebA(rawA);
      setDebB(rawB);
    }, 100);
    return () => clearTimeout(t);
  }, [rawA, rawB]);

  const resA = useMemo(() => calculateLoanEmi(debA), [debA]);
  const resB = useMemo(() => calculateLoanEmi(debB), [debB]);

  const fmt = (val: number, cur = debA.currency) => formatMoney(val, cur, locale);

  const totalPages = Math.max(1, Math.ceil(resA.prepaySchedule.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const visibleRows = resA.prepaySchedule.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE);

  const lineSeriesSingle = useMemo(() => {
    if (!resA.isValid) return [];
    const basePts = [
      { x: 0, y: resA.financedPrincipal },
      ...resA.baseSchedule.map((r) => ({ x: r.month, y: r.closingBalance })),
    ];
    const prepayPts = [
      { x: 0, y: resA.financedPrincipal },
      ...resA.prepaySchedule.map((r) => ({ x: r.month, y: r.closingBalance })),
    ];
    return [
      { id: "base", label: copy.charts.lineBase, color: "#64748b", dashed: true, points: basePts },
      {
        id: "prepay",
        label: copy.charts.linePrepay,
        color: "#f59e0b",
        fillColor: "#f59e0b",
        points: prepayPts,
      },
    ];
  }, [resA, copy.charts.lineBase, copy.charts.linePrepay]);

  const lineSeriesCompare = useMemo(() => {
    const out = [];
    if (resA.isValid) {
      out.push({
        id: "a",
        label: copy.shared.scenarioA,
        color: "#f59e0b",
        fillColor: "#f59e0b",
        points: [
          { x: 0, y: resA.financedPrincipal },
          ...resA.prepaySchedule.map((r) => ({ x: r.month, y: r.closingBalance })),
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
          { x: 0, y: resB.financedPrincipal },
          ...resB.prepaySchedule.map((r) => ({ x: r.month, y: r.closingBalance })),
        ],
      });
    }
    return out;
  }, [resA, resB, copy.shared.scenarioA, copy.shared.scenarioB]);

  const barItems = useMemo(
    () =>
      resA.yearlySummary.map((y) => ({
        label: `Y${y.year}`,
        valueA: y.principalPaid,
        valueB: y.interestPaid,
      })),
    [resA.yearlySummary]
  );

  const deltaRows: DeltaRow[] = useMemo(
    () => [
      {
        key: "emi",
        label: copy.outputs.emi,
        displayA: fmt(resA.emi, debA.currency),
        displayB: fmt(resB.emi, debB.currency),
        valueA: resA.emi,
        valueB: resB.emi,
        formatDelta: (d) => fmt(Math.abs(d), debA.currency),
        betterWhen: "lower",
      },
      {
        key: "interest",
        label: copy.outputs.totalInterest,
        displayA: fmt(resA.activeOutcome.totalInterest, debA.currency),
        displayB: fmt(resB.activeOutcome.totalInterest, debB.currency),
        valueA: resA.activeOutcome.totalInterest,
        valueB: resB.activeOutcome.totalInterest,
        formatDelta: (d) => fmt(Math.abs(d), debA.currency),
        betterWhen: "lower",
      },
      {
        key: "totalPaid",
        label: copy.outputs.totalPayment,
        displayA: fmt(resA.activeOutcome.totalPaid + resA.totalUpfrontFees, debA.currency),
        displayB: fmt(resB.activeOutcome.totalPaid + resB.totalUpfrontFees, debB.currency),
        valueA: resA.activeOutcome.totalPaid + resA.totalUpfrontFees,
        valueB: resB.activeOutcome.totalPaid + resB.totalUpfrontFees,
        formatDelta: (d) => fmt(Math.abs(d), debA.currency),
        betterWhen: "lower",
      },
      {
        key: "apr",
        label: copy.outputs.aprNominalPct,
        displayA: resA.aprNominalPct !== null ? `${resA.aprNominalPct.toFixed(2)}%` : copy.outputs.aprNonConverged,
        displayB: resB.aprNominalPct !== null ? `${resB.aprNominalPct.toFixed(2)}%` : copy.outputs.aprNonConverged,
        valueA: resA.aprNominalPct ?? 0,
        valueB: resB.aprNominalPct ?? 0,
        formatDelta: (d) => `${Math.abs(d).toFixed(2)}%`,
        betterWhen: "lower",
      },
      {
        key: "months",
        label: copy.outputs.monthsToRepay,
        displayA: String(resA.activeOutcome.months),
        displayB: String(resB.activeOutcome.months),
        valueA: resA.activeOutcome.months,
        valueB: resB.activeOutcome.months,
        formatDelta: (d) => `${Math.abs(Math.round(d))}`,
        betterWhen: "lower",
      },
    ],
    [resA, resB, debA.currency, debB.currency, copy]
  );

  const getCsvRows = (): CsvCell[][] => {
    const rows: CsvCell[][] = [
      [copy.csv.sectionMeta, "Functivo", "personal-loan-apr", locale, new Date().toISOString().slice(0, 10)],
      [],
      [copy.csv.sectionSummary, copy.csv.colField, copy.csv.colValueA, copy.csv.colValueB, copy.csv.colDelta],
      ["Currency", debA.currency, debB.currency, ""],
      [copy.labels.principal, csvNum(resA.financedPrincipal), csvNum(resB.financedPrincipal), csvNum(resB.financedPrincipal - resA.financedPrincipal)],
      [copy.labels.annualRatePct, csvNum(debA.annualRatePct), csvNum(debB.annualRatePct), csvNum(debB.annualRatePct - debA.annualRatePct)],
      [copy.outputs.emi, csvNum(resA.emi), csvNum(resB.emi), csvNum(resB.emi - resA.emi)],
      [copy.outputs.totalInterest, csvNum(resA.activeOutcome.totalInterest), csvNum(resB.activeOutcome.totalInterest), csvNum(resB.activeOutcome.totalInterest - resA.activeOutcome.totalInterest)],
      [copy.outputs.totalFees, csvNum(resA.totalUpfrontFees), csvNum(resB.totalUpfrontFees), csvNum(resB.totalUpfrontFees - resA.totalUpfrontFees)],
      [copy.outputs.aprNominalPct, csvNum(resA.aprNominalPct), csvNum(resB.aprNominalPct), csvNum((resB.aprNominalPct ?? 0) - (resA.aprNominalPct ?? 0))],
      [copy.outputs.earPct, csvNum(resA.earPct), csvNum(resB.earPct), csvNum(resB.earPct - resA.earPct)],
      [copy.outputs.monthsToRepay, resA.activeOutcome.months, resB.activeOutcome.months, resB.activeOutcome.months - resA.activeOutcome.months],
      [],
      [copy.csv.sectionYearly, copy.outputs.colYear, copy.outputs.principalWord, copy.outputs.interestWord, copy.outputs.colClosing],
      ...resA.yearlySummary.map((y) => [copy.csv.sectionYearly, y.year, csvNum(y.principalPaid), csvNum(y.interestPaid), csvNum(y.closingBalance)]),
      [],
      [
        copy.csv.sectionMonthly,
        copy.outputs.colMonth,
        copy.outputs.colDate,
        copy.outputs.colOpening,
        copy.outputs.colEmi,
        copy.outputs.colExtra,
        copy.outputs.colInterest,
        copy.outputs.colPrincipal,
        copy.outputs.colClosing,
        copy.outputs.colRate,
      ],
      ...resA.prepaySchedule.map((r) => [
        copy.csv.sectionMonthly,
        r.month,
        r.date,
        csvNum(r.openingBalance),
        csvNum(r.emi),
        csvNum(r.extraPaid),
        csvNum(r.interest),
        csvNum(r.principalPaid),
        csvNum(r.closingBalance),
        csvNum(r.ratePct),
      ]),
    ];
    return rows;
  };

  const dtiBadgeCls =
    resA.dtiStatus === "healthy"
      ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
      : resA.dtiStatus === "caution"
        ? "bg-amber-500/15 text-amber-800 dark:text-amber-300"
        : resA.dtiStatus === "high"
          ? "bg-rose-500/15 text-rose-700 dark:text-rose-300"
          : "bg-slate-200/70 text-slate-600 dark:bg-slate-800 dark:text-slate-400";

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
          slug="personal-loan-apr"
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
          <LoanFormPanel prefix={`${uid}-a`} state={rawA} onChange={setRawA} copy={copy} />

          {resA.isValid && (
            <>
              {/* Hero KPIs */}
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <div className="rounded-xl border border-amber-300/70 bg-amber-50/70 p-4 dark:border-amber-500/35 dark:bg-amber-500/10">
                  <div className="text-[11px] font-medium text-amber-800 dark:text-amber-300">
                    {copy.outputs.emi}
                  </div>
                  <bdi dir="ltr" className="mt-1 block text-2xl font-extrabold text-slate-950 tabular-nums dark:text-white">
                    {fmt(resA.emi)}
                  </bdi>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-[#08111a]">
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {copy.outputs.aprNominalPct}
                  </div>
                  <bdi dir="ltr" className="mt-1 block text-2xl font-extrabold text-sky-700 tabular-nums dark:text-sky-300">
                    {resA.aprNominalPct !== null ? `${resA.aprNominalPct.toFixed(2)}%` : copy.outputs.aprNonConverged}
                  </bdi>
                  <div className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
                    {copy.outputs.earPct}: <bdi dir="ltr" className="font-semibold tabular-nums">{resA.earPct.toFixed(2)}%</bdi>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-[#08111a]">
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {copy.outputs.totalInterest}
                  </div>
                  <bdi dir="ltr" className="mt-1 block text-xl font-extrabold text-slate-950 tabular-nums dark:text-white">
                    {fmt(resA.activeOutcome.totalInterest)}
                  </bdi>
                  <div className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
                    {copy.outputs.effectiveCostPct}: <bdi dir="ltr" className="font-semibold tabular-nums">{resA.effectiveCostPct.toFixed(1)}%</bdi>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-[#08111a]">
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {copy.outputs.totalPayment}
                  </div>
                  <bdi dir="ltr" className="mt-1 block text-xl font-extrabold text-slate-950 tabular-nums dark:text-white">
                    {fmt(resA.activeOutcome.totalPaid + resA.totalUpfrontFees)}
                  </bdi>
                  <div className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
                    {copy.outputs.payoffDate}: <bdi dir="ltr" className="font-semibold tabular-nums">{resA.activeOutcome.payoffDate}</bdi>
                  </div>
                </div>
              </div>

              {/* Secondary Stats Strip */}
              <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 text-xs dark:border-slate-800 dark:bg-[#08111a]/60 sm:grid-cols-3 lg:grid-cols-6">
                <div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">{copy.outputs.netProceeds}</div>
                  <bdi dir="ltr" className="font-bold text-slate-900 tabular-nums dark:text-white">{fmt(resA.netProceeds)}</bdi>
                </div>
                <div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">{copy.outputs.totalFees}</div>
                  <bdi dir="ltr" className="font-bold text-slate-900 tabular-nums dark:text-white">{fmt(resA.totalUpfrontFees)}</bdi>
                </div>
                <div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">{copy.outputs.firstSplit}</div>
                  <bdi dir="ltr" className="font-bold text-slate-900 tabular-nums dark:text-white">
                    {fmt(resA.firstMonthSplit.principal)} / {fmt(resA.firstMonthSplit.interest)}
                  </bdi>
                </div>
                <div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">{copy.outputs.lastSplit}</div>
                  <bdi dir="ltr" className="font-bold text-slate-900 tabular-nums dark:text-white">
                    {fmt(resA.lastMonthSplit.principal)} / {fmt(resA.lastMonthSplit.interest)}
                  </bdi>
                </div>
                <div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">{copy.outputs.maxBorrowable}</div>
                  <bdi dir="ltr" className="font-bold text-slate-900 tabular-nums dark:text-white">{fmt(resA.maxBorrowable)}</bdi>
                </div>
                <div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">{copy.outputs.dtiLabel}</div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <bdi dir="ltr" className="font-bold text-slate-900 tabular-nums dark:text-white">
                      {resA.dtiPct !== null ? `${resA.dtiPct.toFixed(1)}%` : "—"}
                    </bdi>
                    <span className={`inline-flex rounded px-1.5 py-0.5 text-[10px] font-semibold ${dtiBadgeCls}`}>
                      {copy.dtiStatuses[resA.dtiStatus]}
                    </span>
                  </div>
                </div>
              </div>

              {/* Prepayment Strategy Comparison & Flat vs Reducing */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
                  <h4 className="mb-3 text-xs font-bold text-slate-900 dark:text-white">
                    {copy.outputs.prepayCompareTitle}
                  </h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-start text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
                          <th className="py-1.5 text-start">{copy.labels.strategy}</th>
                          <th className="py-1.5 text-end">{copy.outputs.interestSaved}</th>
                          <th className="py-1.5 text-end">{copy.outputs.monthsSaved}</th>
                          <th className="py-1.5 text-end">{copy.outputs.newPayoff}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                        <tr>
                          <td className="py-2 font-medium text-slate-800 dark:text-slate-200">{copy.strategies.shortenTenure}</td>
                          <td className="py-2 text-end font-semibold text-emerald-700 tabular-nums dark:text-emerald-300">
                            <bdi dir="ltr">{fmt(resA.shortenOutcome.interestSaved)}</bdi>
                          </td>
                          <td className="py-2 text-end tabular-nums text-slate-700 dark:text-slate-300">
                            <bdi dir="ltr">{resA.shortenOutcome.monthsSaved}</bdi>
                          </td>
                          <td className="py-2 text-end tabular-nums text-slate-600 dark:text-slate-400">
                            <bdi dir="ltr">{resA.shortenOutcome.payoffDate}</bdi>
                          </td>
                        </tr>
                        <tr>
                          <td className="py-2 font-medium text-slate-800 dark:text-slate-200">{copy.strategies.reduceEmi}</td>
                          <td className="py-2 text-end font-semibold text-emerald-700 tabular-nums dark:text-emerald-300">
                            <bdi dir="ltr">{fmt(resA.reduceOutcome.interestSaved)}</bdi>
                          </td>
                          <td className="py-2 text-end tabular-nums text-slate-700 dark:text-slate-300">
                            <bdi dir="ltr">{resA.reduceOutcome.monthsSaved}</bdi>
                          </td>
                          <td className="py-2 text-end tabular-nums text-slate-600 dark:text-slate-400">
                            <bdi dir="ltr">{resA.reduceOutcome.payoffDate}</bdi>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
                  <h4 className="mb-3 text-xs font-bold text-slate-900 dark:text-white">
                    {copy.outputs.flatTitle}
                  </h4>
                  <div className="grid grid-cols-3 gap-3 text-xs">
                    <div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">{copy.outputs.flatEmi}</div>
                      <bdi dir="ltr" className="mt-0.5 block font-bold text-slate-900 tabular-nums dark:text-white">
                        {fmt(resA.flatRate.flatEmi)}
                      </bdi>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">{copy.outputs.flatInterest}</div>
                      <bdi dir="ltr" className="mt-0.5 block font-bold text-slate-900 tabular-nums dark:text-white">
                        {fmt(resA.flatRate.totalInterest)}
                      </bdi>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">{copy.outputs.flatEquivRate}</div>
                      <bdi dir="ltr" className="mt-0.5 block font-bold text-rose-700 tabular-nums dark:text-rose-300">
                        {resA.flatRate.equivalentReducingPct !== null
                          ? `${resA.flatRate.equivalentReducingPct.toFixed(2)}%`
                          : copy.outputs.aprNonConverged}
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
                  emptyLabel={copy.charts.emptyChart}
                />
                <LiveBarChart
                  title={copy.charts.barTitle}
                  ariaLabel={copy.charts.barAria}
                  items={barItems.slice(0, 15)}
                  labelA={copy.outputs.principalWord}
                  labelB={copy.outputs.interestWord}
                  colorA="#0ea5e9"
                  colorB="#f59e0b"
                  yFormat={formatCompactMoney}
                  emptyLabel={copy.charts.emptyChart}
                />
              </div>

              <div>
                <h4 className="mb-2 text-xs font-bold text-slate-800 dark:text-slate-100">{copy.charts.donutTitle}</h4>
                <DonutChart
                  ariaLabel={copy.charts.donutAria}
                  centerLabel={copy.charts.donutCenter}
                  centerValue={fmt(resA.financedPrincipal + resA.activeOutcome.totalInterest + resA.totalUpfrontFees)}
                  segments={[
                    {
                      label: copy.outputs.principalWord,
                      value: resA.financedPrincipal,
                      displayValue: fmt(resA.financedPrincipal),
                      color: "#0ea5e9",
                    },
                    {
                      label: copy.outputs.interestWord,
                      value: resA.activeOutcome.totalInterest,
                      displayValue: fmt(resA.activeOutcome.totalInterest),
                      color: "#f59e0b",
                    },
                    {
                      label: copy.outputs.totalFees,
                      value: resA.totalUpfrontFees,
                      displayValue: fmt(resA.totalUpfrontFees),
                      color: "#10b981",
                    },
                  ]}
                />
              </div>

              {/* Yearly Summary Table */}
              <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                <div className="border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-800 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-100">
                  {copy.outputs.yearlyTitle}
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[420px] text-start text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] text-slate-600 dark:border-slate-800 dark:bg-slate-900/30 dark:text-slate-400">
                        <th className="px-3.5 py-2 text-start">{copy.outputs.colYear}</th>
                        <th className="px-3.5 py-2 text-end">{copy.outputs.principalWord}</th>
                        <th className="px-3.5 py-2 text-end">{copy.outputs.interestWord}</th>
                        <th className="px-3.5 py-2 text-end">{copy.outputs.colClosing}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                      {resA.yearlySummary.map((y) => (
                        <tr key={y.year}>
                          <td className="px-3.5 py-2 font-medium text-slate-800 dark:text-slate-200">{y.year}</td>
                          <td className="px-3.5 py-2 text-end tabular-nums text-slate-700 dark:text-slate-300">
                            <bdi dir="ltr">{fmt(y.principalPaid)}</bdi>
                          </td>
                          <td className="px-3.5 py-2 text-end tabular-nums text-slate-700 dark:text-slate-300">
                            <bdi dir="ltr">{fmt(y.interestPaid)}</bdi>
                          </td>
                          <td className="px-3.5 py-2 text-end font-semibold tabular-nums text-slate-900 dark:text-white">
                            <bdi dir="ltr">{fmt(y.closingBalance)}</bdi>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Collapsible Paginated Monthly Schedule */}
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => setShowMonthly((v) => !v)}
                  className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:border-amber-500 dark:border-slate-700 dark:bg-[#0b1521] dark:text-slate-200"
                >
                  {showMonthly ? copy.labels.hideMonthlyTable : copy.labels.showMonthlyTable} ({resA.prepaySchedule.length})
                </button>

                {showMonthly && (
                  <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                    <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2 text-xs dark:border-slate-800 dark:bg-slate-900/50">
                      <span className="font-bold text-slate-800 dark:text-slate-100">{copy.outputs.monthlyTitle}</span>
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
                      <table className="w-full min-w-[680px] text-start text-[11px]">
                        <thead>
                          <tr className="border-b border-slate-200 bg-slate-50/70 text-slate-600 dark:border-slate-800 dark:bg-slate-900/30 dark:text-slate-400">
                            <th className="px-2.5 py-2 text-start">{copy.outputs.colMonth}</th>
                            <th className="px-2.5 py-2 text-start">{copy.outputs.colDate}</th>
                            <th className="px-2.5 py-2 text-end">{copy.outputs.colOpening}</th>
                            <th className="px-2.5 py-2 text-end">{copy.outputs.colEmi}</th>
                            <th className="px-2.5 py-2 text-end">{copy.outputs.colExtra}</th>
                            <th className="px-2.5 py-2 text-end">{copy.outputs.colInterest}</th>
                            <th className="px-2.5 py-2 text-end">{copy.outputs.colPrincipal}</th>
                            <th className="px-2.5 py-2 text-end">{copy.outputs.colClosing}</th>
                            <th className="px-2.5 py-2 text-end">{copy.outputs.colRate}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                          {visibleRows.map((r) => (
                            <tr key={r.month}>
                              <td className="px-2.5 py-1.5 tabular-nums">{r.month}</td>
                              <td className="px-2.5 py-1.5 tabular-nums"><bdi dir="ltr">{r.date}</bdi></td>
                              <td className="px-2.5 py-1.5 text-end tabular-nums"><bdi dir="ltr">{fmt(r.openingBalance)}</bdi></td>
                              <td className="px-2.5 py-1.5 text-end tabular-nums"><bdi dir="ltr">{fmt(r.emi)}</bdi></td>
                              <td className="px-2.5 py-1.5 text-end tabular-nums"><bdi dir="ltr">{fmt(r.extraPaid)}</bdi></td>
                              <td className="px-2.5 py-1.5 text-end tabular-nums"><bdi dir="ltr">{fmt(r.interest)}</bdi></td>
                              <td className="px-2.5 py-1.5 text-end tabular-nums"><bdi dir="ltr">{fmt(r.principalPaid)}</bdi></td>
                              <td className="px-2.5 py-1.5 text-end font-semibold tabular-nums"><bdi dir="ltr">{fmt(r.closingBalance)}</bdi></td>
                              <td className="px-2.5 py-1.5 text-end tabular-nums"><bdi dir="ltr">{r.ratePct.toFixed(2)}%</bdi></td>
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
              setRawA(createDefaultLoanScenarioA());
              setRawB(createDefaultLoanScenarioB());
            }}
            panelA={<LoanFormPanel prefix={`${uid}-ca`} state={rawA} onChange={setRawA} copy={copy} compact />}
            panelB={<LoanFormPanel prefix={`${uid}-cb`} state={rawB} onChange={setRawB} copy={copy} compact />}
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
