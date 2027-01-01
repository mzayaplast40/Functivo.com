"use client";

import React from "react";
import type { LocaleCode } from "@/i18n/translations";
import { renderRtlBidi } from "@/lib/bidi";
import type { FullEcommerceAnalysis, ReachableNumber } from "../engine/types";
import type { EcommerceLocaleBundle } from "../i18n/types";
import {
  formatDecimal,
  formatMoney,
  formatOrderCount,
  formatPercent,
  formatRatio,
  formatReachable,
} from "../charts/svg";

function ReachableValue({
  r,
  kind,
  currency,
  locale,
  copy,
  fallbackText,
}: {
  r: ReachableNumber;
  kind: "money" | "ratio" | "percent" | "orders" | "days";
  currency: string;
  locale: LocaleCode;
  copy: EcommerceLocaleBundle;
  fallbackText?: string;
}) {
  if (r.status === "OK") {
    return (
      <bdi dir="ltr">
        {formatReachable(r, kind, currency, locale, copy.unreachableLabel, copy.daysUnit)}
      </bdi>
    );
  }
  const msg = fallbackText ?? copy.unreachableReasons[r.reason] ?? copy.unreachableLabel;
  return (
    <span title={msg} className="text-rose-600 dark:text-rose-300">
      {renderRtlBidi(fallbackText ?? copy.unreachableLabel)}
    </span>
  );
}

export function KpiPanel({
  analysis,
  locale,
  copy,
}: {
  analysis: FullEcommerceAnalysis;
  locale: LocaleCode;
  copy: EcommerceLocaleBundle;
}) {
  const { input, economics: econ, breakeven: be, fatigue, cohort } = analysis;
  const cur = input.currency;

  return (
    <section className="space-y-3">
      {/* Row 1: Core Unit Economics (Post-Return Headline + Pre-Return Comparison) */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-2xl border border-amber-300/70 bg-amber-50/60 p-3.5 dark:border-amber-500/30 dark:bg-amber-950/20">
          <div className="text-[11px] font-semibold text-amber-800 dark:text-amber-300">
            {renderRtlBidi(copy.kpiCm2)}
          </div>
          <div
            className={`mt-1 text-xl font-extrabold ${
              econ.cm2 >= 0
                ? "text-slate-950 dark:text-white"
                : "text-rose-600 dark:text-rose-300"
            }`}
          >
            <bdi dir="ltr">{formatMoney(econ.cm2, cur, locale)}</bdi>
          </div>
          <div className="text-[11px] text-slate-600 dark:text-slate-400">
            <bdi dir="ltr">{formatPercent(econ.cm2MarginPct, locale, 1)}</bdi> ·{" "}
            {renderRtlBidi(copy.preReturnLabel)}:{" "}
            <bdi dir="ltr">{formatMoney(econ.preReturn.cm2, cur, locale)}</bdi>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#0d1924]">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            {renderRtlBidi(copy.kpiCm3Paid)}
          </div>
          <div
            className={`mt-1 text-xl font-extrabold ${
              econ.cm3Paid >= 0
                ? "text-emerald-700 dark:text-emerald-300"
                : "text-rose-600 dark:text-rose-300"
            }`}
          >
            <bdi dir="ltr">{formatMoney(econ.cm3Paid, cur, locale)}</bdi>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            {renderRtlBidi(copy.kpiCm3Blended)}:{" "}
            <bdi dir="ltr">{formatMoney(econ.cm3Blended, cur, locale)}</bdi>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#0d1924]">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            {renderRtlBidi(copy.kpiBeGrossRoas)}
          </div>
          <div className="mt-1 text-xl font-extrabold text-slate-950 dark:text-white">
            <ReachableValue
              r={be.breakEvenGrossRoas}
              kind="ratio"
              currency={cur}
              locale={locale}
              copy={copy}
            />
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            {renderRtlBidi(copy.kpiBeNetRoas)}:{" "}
            <ReachableValue
              r={be.breakEvenNetRoas}
              kind="ratio"
              currency={cur}
              locale={locale}
              copy={copy}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#0d1924]">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            {renderRtlBidi(copy.kpiCurrentRoas)}
          </div>
          <div className="mt-1 text-xl font-extrabold text-sky-700 dark:text-sky-300">
            <ReachableValue
              r={be.currentGrossRoas}
              kind="ratio"
              currency={cur}
              locale={locale}
              copy={copy}
            />
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            {renderRtlBidi(copy.kpiPoas)}:{" "}
            <ReachableValue
              r={be.currentPoas}
              kind="ratio"
              currency={cur}
              locale={locale}
              copy={copy}
            />{" "}
            · {renderRtlBidi(copy.kpiMer)}:{" "}
            <ReachableValue
              r={be.mer}
              kind="ratio"
              currency={cur}
              locale={locale}
              copy={copy}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#0d1924]">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            {renderRtlBidi(copy.kpiMonthlyProfit)}
          </div>
          <div
            className={`mt-1 text-xl font-extrabold ${
              be.monthlyFirstOrderProfit >= 0
                ? "text-teal-700 dark:text-teal-300"
                : "text-rose-600 dark:text-rose-300"
            }`}
          >
            <bdi dir="ltr">{formatMoney(be.monthlyFirstOrderProfit, cur, locale)}</bdi>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            {renderRtlBidi(copy.kpiSteadyProfit)}:{" "}
            <bdi dir="ltr">{formatMoney(be.monthlySteadyStateProfit, cur, locale)}</bdi>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#0d1924]">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            {renderRtlBidi(copy.kpiLtv12)}
          </div>
          <div className="mt-1 text-xl font-extrabold text-slate-950 dark:text-white">
            <bdi dir="ltr">{formatMoney(cohort.ltv12Discounted, cur, locale)}</bdi>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            {renderRtlBidi(copy.kpiLtvCac)}:{" "}
            <ReachableValue
              r={cohort.ltvToPaidCac}
              kind="ratio"
              currency={cur}
              locale={locale}
              copy={copy}
            />
          </div>
        </div>
      </div>

      {/* Row 2: Secondary Diagnostics Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2 dark:border-slate-800 dark:bg-[#08111a]">
          <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
            {renderRtlBidi(copy.kpiCm1)}
          </div>
          <div className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
            <bdi dir="ltr">{formatMoney(econ.cm1, cur, locale)}</bdi>{" "}
            <span className="text-[10px] font-medium text-slate-500">
              (<bdi dir="ltr">{formatPercent(econ.cm1MarginPct, locale, 1)}</bdi>)
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2 dark:border-slate-800 dark:bg-[#08111a]">
          <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
            {renderRtlBidi(copy.kpiReturnDrag)}
          </div>
          <div className="mt-0.5 text-sm font-bold text-rose-600 dark:text-rose-300">
            <bdi dir="ltr">−{formatMoney(econ.returnDragPerOrder, cur, locale)}</bdi>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2 dark:border-slate-800 dark:bg-[#08111a]">
          <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
            {renderRtlBidi(copy.kpiBeOrders)}
          </div>
          <div className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
            <ReachableValue
              r={be.breakEvenTotalOrders}
              kind="orders"
              currency={cur}
              locale={locale}
              copy={copy}
            />{" "}
            <span className="text-[10px] font-medium text-slate-500">
              /{" "}
              <bdi dir="ltr">
                {formatOrderCount(Math.round(be.monthlyTotalFirstOrders), locale)}
              </bdi>
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2 dark:border-slate-800 dark:bg-[#08111a]">
          <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
            {renderRtlBidi(copy.kpiOptimalSpend)}
          </div>
          <div className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
            <bdi dir="ltr">{formatMoney(fatigue.optimalSpend, cur, locale)}</bdi>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2 dark:border-slate-800 dark:bg-[#08111a]">
          <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
            {renderRtlBidi(copy.kpiCashPayback)}
          </div>
          <div className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
            <ReachableValue
              r={cohort.cashPaybackDays}
              kind="days"
              currency={cur}
              locale={locale}
              copy={copy}
              fallbackText={copy.over12MonthsLabel}
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2 dark:border-slate-800 dark:bg-[#08111a]">
          <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
            {renderRtlBidi(copy.kpiWcTrough)}
          </div>
          <div className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
            <bdi dir="ltr">{formatMoney(cohort.maxWorkingCapitalTrough, cur, locale)}</bdi>{" "}
            <span className="text-[10px] font-medium text-slate-500">
              (<bdi dir="ltr">M{cohort.troughMonth}</bdi>)
            </span>
          </div>
        </div>
      </div>

      {/* Explicit Margin Ladder & CPA Summary */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white px-4 py-2 text-xs text-slate-600 dark:border-slate-800 dark:bg-[#0d1924] dark:text-slate-300">
        <span>
          <bdi dir="ltr">CPA</bdi>:{" "}
          <strong className="text-slate-900 dark:text-white">
            <bdi dir="ltr">{formatMoney(econ.effectivePaidCpa, cur, locale)}</bdi>
          </strong>{" "}
          · <bdi dir="ltr">BE CPA</bdi>:{" "}
          <strong className="text-slate-900 dark:text-white">
            <bdi dir="ltr">{formatMoney(be.breakEvenCpa, cur, locale)}</bdi>
          </strong>
        </span>
        <span>
          {renderRtlBidi(copy.colMarginalCpa)}:{" "}
          <strong className="text-slate-900 dark:text-white">
            <bdi dir="ltr">{formatMoney(fatigue.currentMarginalCpa, cur, locale)}</bdi>
          </strong>{" "}
          ·{" "}
          {be.organicRoasLift.status === "OK" && (
            <>
              <bdi dir="ltr">MER / ROAS</bdi>:{" "}
              <strong className="text-slate-900 dark:text-white">
                <bdi dir="ltr">
                  +{formatDecimal(be.organicRoasLift.value, locale, 2)}×
                </bdi>
              </strong>
            </>
          )}
        </span>
      </div>
    </section>
  );
}
