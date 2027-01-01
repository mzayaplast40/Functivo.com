"use client";

import React, { useMemo } from "react";
import type { LocaleCode } from "@/i18n/translations";
import type { LoanInput } from "../engine/types";
import { calculateTrueApr } from "../engine/apr";
import { fromMinor } from "../engine/money";
import { generateSchedule } from "../engine/schedule";
import { formatCurrency, formatPercent } from "../charts/svg";
import type { LoanLocaleBundle } from "../i18n/types";

const fieldClass =
  "mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-100";

export function ScenarioCompare({
  inputA,
  inputB,
  onChangeB,
  onCopyAtoB,
  onResetB,
  locale,
  copy,
}: {
  inputA: LoanInput;
  inputB: LoanInput;
  onChangeB: (patch: Partial<LoanInput>) => void;
  onCopyAtoB: () => void;
  onResetB: () => void;
  locale: LocaleCode;
  copy: LoanLocaleBundle;
}) {
  const resA = useMemo(() => {
    const s = generateSchedule(inputA);
    return { s, apr: calculateTrueApr(inputA, s) };
  }, [inputA]);
  const resB = useMemo(() => {
    const s = generateSchedule(inputB);
    return { s, apr: calculateTrueApr(inputB, s) };
  }, [inputB]);

  const rows = [
    {
      label: copy.kpiMonthlyPayment,
      a: fromMinor(resA.s.initialPaymentMinor, inputA.currency),
      b: fromMinor(resB.s.initialPaymentMinor, inputB.currency),
      type: "cur" as const,
    },
    {
      label: copy.kpiTotalInterest,
      a: fromMinor(resA.s.totalInterestMinor, inputA.currency),
      b: fromMinor(resB.s.totalInterestMinor, inputB.currency),
      type: "cur" as const,
    },
    {
      label: copy.kpiUsApr,
      a: resA.apr.nominalAprPct ?? 0,
      b: resB.apr.nominalAprPct ?? 0,
      type: "pct" as const,
    },
    {
      label: copy.kpiTotalOutflow,
      a: fromMinor(resA.s.totalCashOutflowMinor, inputA.currency),
      b: fromMinor(resB.s.totalCashOutflowMinor, inputB.currency),
      type: "cur" as const,
    },
  ];

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0d1924]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">{copy.compareTitle}</h3>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onCopyAtoB}
            className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {copy.copyAtoB}
          </button>
          <button
            type="button"
            onClick={onResetB}
            className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {copy.resetB}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-4 dark:border-slate-700 dark:bg-[#08111a]">
        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
          B: {copy.principalLabel}
          <input
            type="number"
            dir="ltr"
            value={inputB.principal}
            onChange={(e) => onChangeB({ principal: Math.max(1, Number(e.target.value) || 1) })}
            className={fieldClass}
          />
        </label>
        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
          B: {copy.rateLabel}
          <input
            type="number"
            step="0.05"
            dir="ltr"
            value={inputB.annualRatePct}
            onChange={(e) => onChangeB({ annualRatePct: Math.max(0, Math.min(60, Number(e.target.value) || 0)) })}
            className={fieldClass}
          />
        </label>
        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
          B: {copy.termMonthsLabel}
          <input
            type="number"
            min={1}
            max={600}
            dir="ltr"
            value={inputB.termMonths}
            onChange={(e) => onChangeB({ termMonths: Math.max(1, Math.min(600, Math.floor(Number(e.target.value) || 1))) })}
            className={fieldClass}
          />
        </label>
        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
          B: {copy.extraMonthlyLabel}
          <input
            type="number"
            min={0}
            dir="ltr"
            value={inputB.prepay.extraMonthlyAmount}
            onChange={(e) =>
              onChangeB({ prepay: { ...inputB.prepay, extraMonthlyAmount: Math.max(0, Number(e.target.value) || 0) } })
            }
            className={fieldClass}
          />
        </label>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead className="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
            <tr>
              <th className="px-3 py-2 text-start">Metric</th>
              <th className="px-3 py-2 text-end">{copy.scenarioA}</th>
              <th className="px-3 py-2 text-end">{copy.scenarioB}</th>
              <th className="px-3 py-2 text-end">{copy.deltaLabel}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const delta = r.b - r.a;
              const fmt = (v: number) =>
                r.type === "pct"
                  ? formatPercent(v, locale, 3)
                  : formatCurrency(v, inputA.currency, locale);
              return (
                <tr key={r.label} className="border-t border-slate-100 dark:border-slate-800">
                  <td className="px-3 py-2 font-semibold text-slate-700 dark:text-slate-200">{r.label}</td>
                  <td className="px-3 py-2 text-end tabular-nums"><bdi dir="ltr">{fmt(r.a)}</bdi></td>
                  <td className="px-3 py-2 text-end tabular-nums"><bdi dir="ltr">{fmt(r.b)}</bdi></td>
                  <td className={`px-3 py-2 text-end font-bold tabular-nums ${delta < 0 ? "text-emerald-600 dark:text-emerald-400" : delta > 0 ? "text-rose-600 dark:text-rose-400" : ""}`}>
                    <bdi dir="ltr">{delta > 0 ? "+" : ""}{fmt(delta)}</bdi>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
