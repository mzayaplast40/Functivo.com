"use client";

import React from "react";
import type { LocaleCode } from "@/i18n/translations";
import { renderRtlBidi } from "@/lib/bidi";
import { SCENARIO_PRESETS } from "../engine/constants";
import type { EcommerceInput, FullEcommerceAnalysis, ReachableNumber } from "../engine/types";
import type { EcommerceLocaleBundle } from "../i18n/types";
import {
  formatMoney,
  formatPercent,
  formatRatio,
  formatReachable,
} from "../charts/svg";
import { LocaleNumericInput } from "./FieldControls";

export function ScenarioCompare({
  analysisA,
  analysisB,
  onChangeB,
  onCopyAtoB,
  onResetB,
  locale,
  copy,
}: {
  analysisA: FullEcommerceAnalysis;
  analysisB: FullEcommerceAnalysis;
  onChangeB: (patch: Partial<EcommerceInput>) => void;
  onCopyAtoB: () => void;
  onResetB: () => void;
  locale: LocaleCode;
  copy: EcommerceLocaleBundle;
}) {
  const curA = analysisA.input.currency;
  const curB = analysisB.input.currency;

  const fmtReach = (r: ReachableNumber, kind: "ratio" | "days", cur: string) =>
    formatReachable(r, kind, cur, locale, copy.unreachableLabel, copy.daysUnit);

  const deltaMoney = (a: number, b: number) => {
    const d = b - a;
    const prefix = d > 0 ? "+" : "";
    return `${prefix}${formatMoney(d, curA, locale)}`;
  };

  const deltaPct = (a: number, b: number) => {
    const d = (b - a) * 100;
    const prefix = d > 0 ? "+" : "";
    return `${prefix}${d.toFixed(1)} pp`;
  };

  const deltaReachRatio = (a: ReachableNumber, b: ReachableNumber) => {
    if (a.status !== "OK" || b.status !== "OK") return "—";
    const d = b.value - a.value;
    return `${d > 0 ? "+" : ""}${d.toFixed(2)}×`;
  };

  const rows: Array<{
    label: string;
    a: string;
    b: string;
    delta: string;
    positive?: boolean;
  }> = [
    {
      label: copy.kpiCm1,
      a: formatMoney(analysisA.economics.cm1, curA, locale),
      b: formatMoney(analysisB.economics.cm1, curB, locale),
      delta: deltaMoney(analysisA.economics.cm1, analysisB.economics.cm1),
      positive: analysisB.economics.cm1 >= analysisA.economics.cm1,
    },
    {
      label: copy.kpiCm2,
      a: `${formatMoney(analysisA.economics.cm2, curA, locale)} (${formatPercent(analysisA.economics.cm2MarginPct, locale, 1)})`,
      b: `${formatMoney(analysisB.economics.cm2, curB, locale)} (${formatPercent(analysisB.economics.cm2MarginPct, locale, 1)})`,
      delta: deltaPct(analysisA.economics.cm2MarginPct, analysisB.economics.cm2MarginPct),
      positive: analysisB.economics.cm2 >= analysisA.economics.cm2,
    },
    {
      label: copy.kpiCm3Paid,
      a: formatMoney(analysisA.economics.cm3Paid, curA, locale),
      b: formatMoney(analysisB.economics.cm3Paid, curB, locale),
      delta: deltaMoney(analysisA.economics.cm3Paid, analysisB.economics.cm3Paid),
      positive: analysisB.economics.cm3Paid >= analysisA.economics.cm3Paid,
    },
    {
      label: copy.kpiBeGrossRoas,
      a: fmtReach(analysisA.breakeven.breakEvenGrossRoas, "ratio", curA),
      b: fmtReach(analysisB.breakeven.breakEvenGrossRoas, "ratio", curB),
      delta: deltaReachRatio(
        analysisA.breakeven.breakEvenGrossRoas,
        analysisB.breakeven.breakEvenGrossRoas
      ),
    },
    {
      label: copy.kpiCurrentRoas,
      a: fmtReach(analysisA.breakeven.currentGrossRoas, "ratio", curA),
      b: fmtReach(analysisB.breakeven.currentGrossRoas, "ratio", curB),
      delta: deltaReachRatio(
        analysisA.breakeven.currentGrossRoas,
        analysisB.breakeven.currentGrossRoas
      ),
    },
    {
      label: copy.kpiMonthlyProfit,
      a: formatMoney(analysisA.breakeven.monthlyFirstOrderProfit, curA, locale),
      b: formatMoney(analysisB.breakeven.monthlyFirstOrderProfit, curB, locale),
      delta: deltaMoney(
        analysisA.breakeven.monthlyFirstOrderProfit,
        analysisB.breakeven.monthlyFirstOrderProfit
      ),
      positive:
        analysisB.breakeven.monthlyFirstOrderProfit >=
        analysisA.breakeven.monthlyFirstOrderProfit,
    },
    {
      label: copy.kpiLtv12,
      a: formatMoney(analysisA.cohort.ltv12Discounted, curA, locale),
      b: formatMoney(analysisB.cohort.ltv12Discounted, curB, locale),
      delta: deltaMoney(
        analysisA.cohort.ltv12Discounted,
        analysisB.cohort.ltv12Discounted
      ),
      positive:
        analysisB.cohort.ltv12Discounted >= analysisA.cohort.ltv12Discounted,
    },
    {
      label: copy.kpiLtvCac,
      a: fmtReach(analysisA.cohort.ltvToPaidCac, "ratio", curA),
      b: fmtReach(analysisB.cohort.ltvToPaidCac, "ratio", curB),
      delta: deltaReachRatio(
        analysisA.cohort.ltvToPaidCac,
        analysisB.cohort.ltvToPaidCac
      ),
    },
    {
      label: copy.kpiCashPayback,
      a: fmtReach(analysisA.cohort.cashPaybackDays, "days", curA),
      b: fmtReach(analysisB.cohort.cashPaybackDays, "days", curB),
      delta:
        analysisA.cohort.cashPaybackDays.status === "OK" &&
        analysisB.cohort.cashPaybackDays.status === "OK"
          ? `${Math.round(
              analysisB.cohort.cashPaybackDays.value -
                analysisA.cohort.cashPaybackDays.value
            )} ${copy.daysUnit}`
          : "—",
    },
    {
      label: copy.kpiWcTrough,
      a: formatMoney(analysisA.cohort.maxWorkingCapitalTrough, curA, locale),
      b: formatMoney(analysisB.cohort.maxWorkingCapitalTrough, curB, locale),
      delta: deltaMoney(
        analysisA.cohort.maxWorkingCapitalTrough,
        analysisB.cohort.maxWorkingCapitalTrough
      ),
      positive:
        analysisB.cohort.maxWorkingCapitalTrough >=
        analysisA.cohort.maxWorkingCapitalTrough,
    },
  ];

  return (
    <section className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0d1924]">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            {renderRtlBidi(copy.compareHeading)}
          </h2>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onCopyAtoB}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-amber-400 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
            >
              {renderRtlBidi(copy.compareCopyAtoB)}
            </button>
            <button
              type="button"
              onClick={onResetB}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-amber-400 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
            >
              {renderRtlBidi(copy.compareResetB)}
            </button>
            <button
              type="button"
              onClick={() => onChangeB(SCENARIO_PRESETS.brandedHighMargin)}
              className="rounded-lg bg-amber-500/15 px-2.5 py-1 text-xs font-bold text-amber-800 hover:bg-amber-500/25 dark:text-amber-200"
            >
              {renderRtlBidi(copy.comparePresetBranded)}
            </button>
            <button
              type="button"
              onClick={() => onChangeB(SCENARIO_PRESETS.highVolumeCod)}
              className="rounded-lg bg-sky-500/15 px-2.5 py-1 text-xs font-bold text-sky-800 hover:bg-sky-500/25 dark:text-sky-200"
            >
              {renderRtlBidi(copy.comparePresetCod)}
            </button>
          </div>
        </div>

        {/* Inline Scenario B Key Levers */}
        <div className="mb-4 grid grid-cols-2 gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#08111a] md:grid-cols-3 lg:grid-cols-6">
          <LocaleNumericInput
            id="cmp-b-price"
            label={`${copy.listPriceLabel} (B)`}
            value={analysisB.input.listPrice}
            min={0.01}
            suffix={curB}
            onCommit={(v) => onChangeB({ listPrice: v })}
          />
          <LocaleNumericInput
            id="cmp-b-cogs"
            label={`${copy.landedCogsLabel} (B)`}
            value={analysisB.input.landedCogs}
            min={0}
            suffix={curB}
            onCommit={(v) => onChangeB({ landedCogs: v })}
          />
          <LocaleNumericInput
            id="cmp-b-ret"
            label={`${copy.returnRateLabel} (B)`}
            value={analysisB.input.returnRate}
            scale={100}
            decimals={1}
            min={0}
            max={1}
            suffix="%"
            onCommit={(v) => onChangeB({ returnRate: v })}
          />
          <LocaleNumericInput
            id="cmp-b-cod"
            label={`${copy.codShareLabel} (B)`}
            value={analysisB.input.codShare}
            scale={100}
            decimals={1}
            min={0}
            max={1}
            suffix="%"
            onCommit={(v) => onChangeB({ codShare: v })}
          />
          <LocaleNumericInput
            id="cmp-b-cpa"
            label={`${copy.directCpaLabel} (B)`}
            value={analysisB.input.directCpa}
            min={0}
            suffix={curB}
            onCommit={(v) => onChangeB({ cpaMode: "direct", directCpa: v })}
          />
          <LocaleNumericInput
            id="cmp-b-repeat"
            label={`${copy.repeatRateLabel} (B)`}
            value={analysisB.input.repeatRate}
            scale={100}
            decimals={1}
            min={0}
            max={1}
            suffix="%"
            onCommit={(v) => onChangeB({ repeatRate: v })}
          />
        </div>

        {/* Comparison Table */}
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700/80">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 text-[11px] font-bold text-slate-700 dark:bg-[#08111a] dark:text-slate-200">
              <tr>
                <th className="px-3 py-2.5">{renderRtlBidi(copy.compareMetricCol)}</th>
                <th className="px-3 py-2.5 text-end">{renderRtlBidi(copy.compareScenarioA)}</th>
                <th className="px-3 py-2.5 text-end">{renderRtlBidi(copy.compareScenarioB)}</th>
                <th className="px-3 py-2.5 text-end">{renderRtlBidi(copy.compareDeltaCol)}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800">
              {rows.map((r) => (
                <tr key={r.label} className="hover:bg-slate-50/70 dark:hover:bg-[#112130]/50">
                  <td className="px-3 py-2 font-semibold text-slate-700 dark:text-slate-200">
                    {renderRtlBidi(r.label)}
                  </td>
                  <td className="px-3 py-2 text-end font-semibold text-slate-900 dark:text-white">
                    <bdi dir="ltr">{r.a}</bdi>
                  </td>
                  <td className="px-3 py-2 text-end font-semibold text-slate-900 dark:text-white">
                    <bdi dir="ltr">{r.b}</bdi>
                  </td>
                  <td
                    className={`px-3 py-2 text-end font-bold ${
                      r.positive === undefined
                        ? "text-slate-700 dark:text-slate-300"
                        : r.positive
                        ? "text-emerald-700 dark:text-emerald-300"
                        : "text-rose-600 dark:text-rose-300"
                    }`}
                  >
                    <bdi dir="ltr">{r.delta}</bdi>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
