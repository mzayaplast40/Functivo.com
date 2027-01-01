"use client";

import React from "react";
import type { LocaleCode } from "@/i18n/translations";
import type { AprResult, LoanInput, PrepayComparison, ScheduleResult } from "../engine/types";
import { fromMinor } from "../engine/money";
import { formatCurrency, formatPercent } from "../charts/svg";
import type { LoanLocaleBundle } from "../i18n/types";

export function ResultsSummary({
  input,
  baseline,
  accelerated,
  apr,
  comparison,
  locale,
  copy,
}: {
  input: LoanInput;
  baseline: ScheduleResult;
  accelerated: ScheduleResult;
  apr: AprResult;
  comparison: PrepayComparison;
  locale: LocaleCode;
  copy: LoanLocaleBundle;
}) {
  const firstRow = accelerated.rows[0];
  const pitiMinor = firstRow
    ? firstRow.scheduledPaymentMinor +
      firstRow.escrowTaxMinor +
      firstRow.escrowInsuranceMinor +
      firstRow.escrowHoaMinor +
      firstRow.pmiMinor
    : 0;

  const savedYears = Math.floor(comparison.monthsSaved / 12);
  const savedRemMonths = comparison.monthsSaved % 12;
  const timeSavedText =
    comparison.monthsSaved > 0
      ? `${savedYears}${copy.yearsShort} ${savedRemMonths}${copy.monthsShort}`
      : `0${copy.monthsShort}`;

  const kpis = [
    {
      label: copy.kpiMonthlyPayment,
      value: formatCurrency(fromMinor(baseline.initialPaymentMinor, input.currency), input.currency, locale),
      accent: true,
    },
    {
      label: copy.kpiMonthlyPiti,
      value: formatCurrency(fromMinor(pitiMinor, input.currency), input.currency, locale),
    },
    {
      label: copy.kpiUsApr,
      value: apr.nominalAprPct !== null ? formatPercent(apr.nominalAprPct, locale, 4) : copy.aprUndefinedError,
      sub: apr.spreadPct !== null ? `Δ ${(apr.spreadPct >= 0 ? "+" : "") + apr.spreadPct.toFixed(4)}%` : undefined,
    },
    {
      label: copy.kpiEuApr,
      value: apr.effectiveAprPct !== null ? formatPercent(apr.effectiveAprPct, locale, 4) : "—",
      sub: apr.method === "NEWTON" ? `${apr.iterations} iters` : undefined,
    },
    {
      label: copy.kpiTotalInterest,
      value: formatCurrency(fromMinor(accelerated.totalInterestMinor, input.currency), input.currency, locale),
    },
    {
      label: copy.kpiInterestSaved,
      value: formatCurrency(fromMinor(comparison.interestSavedMinor, input.currency), input.currency, locale),
      sub: timeSavedText,
      highlightGreen: comparison.interestSavedMinor > 0,
    },
    {
      label: copy.kpiPayoffDate,
      value: accelerated.payoffDate,
      sub: accelerated.pmiDropMonth ? `${copy.kpiPmiEnds}: #${accelerated.pmiDropMonth}` : undefined,
    },
    {
      label: copy.kpiTotalOutflow,
      value: formatCurrency(fromMinor(accelerated.totalCashOutflowMinor, input.currency), input.currency, locale),
    },
  ];

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {kpis.map((k) => (
          <div
            key={k.label}
            className={`rounded-2xl border p-3.5 shadow-sm ${
              k.accent
                ? "border-amber-300 bg-amber-50/70 dark:border-amber-700/60 dark:bg-amber-950/30"
                : k.highlightGreen
                  ? "border-emerald-300 bg-emerald-50/60 dark:border-emerald-700/60 dark:bg-emerald-950/30"
                  : "border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0d1924]"
            }`}
          >
            <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">{k.label}</div>
            <div className="mt-1 text-lg font-extrabold text-slate-900 tabular-nums dark:text-white">
              <bdi dir="ltr">{k.value}</bdi>
            </div>
            {k.sub && (
              <div className="mt-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                <bdi dir="ltr">{k.sub}</bdi>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* EAR & Holding-period APR strip */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs text-slate-600 dark:border-slate-800 dark:bg-[#08111a] dark:text-slate-300">
        <span>
          {copy.kpiEarMonthly}: <bdi dir="ltr" className="font-semibold text-slate-900 dark:text-white">{formatPercent(baseline.earMonthlyPct, locale, 4)}</bdi>
        </span>
        <span>
          {copy.kpiEarDaily}: <bdi dir="ltr" className="font-semibold text-slate-900 dark:text-white">{formatPercent(baseline.earDaily365Pct, locale, 4)}</bdi>
        </span>
        {comparison.effectiveReturnIrrPct !== null && (
          <span>
            {copy.kpiEffectiveReturn}: <bdi dir="ltr" className="font-semibold text-emerald-700 dark:text-emerald-300">{formatPercent(comparison.effectiveReturnIrrPct, locale, 2)}</bdi>
          </span>
        )}
        {accelerated.recastPaymentMinor !== null && (
          <span>
            {copy.kpiRecastPayment}: <bdi dir="ltr" className="font-semibold text-amber-700 dark:text-amber-300">{formatCurrency(fromMinor(accelerated.recastPaymentMinor, input.currency), input.currency, locale)}</bdi>
          </span>
        )}
        {apr.breakEvenMonths !== null && (
          <span>
            {copy.kpiBreakEven}: <bdi dir="ltr" className="font-semibold">{Math.ceil(apr.breakEvenMonths)} {copy.monthsShort}</bdi>
          </span>
        )}
      </div>

      {apr.holdingPeriodAprs.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-[#0d1924]">
          <div className="mb-2 text-[11px] font-bold text-slate-600 dark:text-slate-300">
            {copy.holdingPeriodAprTitle}
          </div>
          <div className="flex flex-wrap gap-2">
            {apr.holdingPeriodAprs.map((h) => (
              <div
                key={h.months}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] dark:border-slate-700 dark:bg-[#08111a]"
              >
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  <bdi dir="ltr">{h.months}{copy.monthsShort}</bdi>:
                </span>{" "}
                <bdi dir="ltr" className="font-bold text-amber-700 dark:text-amber-300">
                  {h.nominalAprPct !== null ? `${h.nominalAprPct.toFixed(3)}%` : "—"}
                </bdi>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
