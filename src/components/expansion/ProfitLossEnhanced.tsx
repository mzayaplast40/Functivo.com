"use client";

import React, { useEffect, useId, useMemo, useState } from "react";
import { getModernPhase4Bundle } from "@/i18n/expansion/modern4";
import type { LocaleCode } from "@/i18n/translations";
import {
  CHANNEL_PRESETS,
  CURRENCY_CODES,
  PROFIT_LOSS_META,
  SENSITIVITY_PRICE_DELTAS,
  SENSITIVITY_RETURN_RATES,
  formatMoney,
  type AdCostMode,
  type SalesChannelPreset,
} from "@/lib/expansion/profitLossConfig";
import {
  calculateProfitLoss,
  createDefaultProfitScenarioA,
  createDefaultProfitScenarioB,
  type ProfitLossInput,
} from "@/lib/expansion/profitLossMath";
import { DonutChart } from "@/components/viral/SimpleChart";
import { LiveBarChart, LiveLineChart } from "@/components/expansion/shared/LiveChart";
import { ScenarioCompare, type DeltaRow } from "@/components/expansion/shared/ScenarioCompare";
import { CsvExportButton, csvNum, type CsvCell } from "@/components/expansion/shared/CsvExportButton";

interface ProfitLossEnhancedProps {
  locale: LocaleCode;
}

function numOrZero(val: string): number {
  const n = Number(val);
  return Number.isFinite(n) ? n : 0;
}

function ProfitLossFormPanel({
  prefix,
  state,
  onChange,
  copy,
  compact = false,
}: {
  prefix: string;
  state: ProfitLossInput;
  onChange: (next: ProfitLossInput) => void;
  copy: ReturnType<typeof getModernPhase4Bundle>["profitLoss"];
  compact?: boolean;
}) {
  const patch = <K extends keyof ProfitLossInput>(key: K, value: ProfitLossInput[K]) => {
    onChange({ ...state, [key]: value });
  };

  const applyPreset = (presetId: SalesChannelPreset) => {
    const preset = CHANNEL_PRESETS[presetId];
    onChange({
      ...state,
      channelPreset: presetId,
      referralFeePct: preset.referralPct,
      fulfillmentFeePerUnit: preset.fulfillmentFee,
      storagePerUnit: preset.storagePerUnit,
      paymentFeePct: preset.paymentPct,
      paymentFixedPerOrder: preset.paymentFixedFee,
    });
  };

  const inputCls =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20 dark:border-slate-700 dark:bg-[#0b1521] dark:text-slate-100";
  const labelCls = "mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300";
  const gridCols = compact ? "sm:grid-cols-2" : "sm:grid-cols-3";

  return (
    <div className="space-y-4">
      {/* Presets & Currency */}
      <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-700/70 dark:bg-slate-900/40">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            {copy.labels.channelPreset}
          </span>
          <div className="flex flex-wrap gap-1.5">
            {(["ownWebsite", "marketplace", "marketplaceFulfilled", "socialLive"] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => applyPreset(p)}
                className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  state.channelPreset === p
                    ? "border-amber-500 bg-amber-500 text-white"
                    : "border-slate-300 bg-white text-slate-700 hover:border-amber-400 dark:border-slate-700 dark:bg-[#0b1521] dark:text-slate-200"
                }`}
              >
                {copy.channels[p]}
              </button>
            ))}
          </div>
        </div>
        <p className="text-[11px] text-slate-500 dark:text-slate-400">{copy.feePresetNote}</p>
      </div>

      {/* Pricing & Cost */}
      <div className={`grid grid-cols-1 gap-3 ${gridCols}`}>
        <div>
          <label htmlFor={`${prefix}-cur`} className={labelCls}>{copy.labels.currency}</label>
          <select id={`${prefix}-cur`} className={inputCls} value={state.currency} onChange={(e) => patch("currency", e.target.value)}>
            {CURRENCY_CODES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div>
          <label htmlFor={`${prefix}-price`} className={labelCls}>{copy.labels.sellingPrice}</label>
          <input id={`${prefix}-price`} type="number" min={0} step={0.5} dir="ltr" className={inputCls} value={state.sellingPrice} onChange={(e) => patch("sellingPrice", numOrZero(e.target.value))} />
        </div>

        <div>
          <label htmlFor={`${prefix}-disc`} className={labelCls}>{copy.labels.discountPct}</label>
          <input id={`${prefix}-disc`} type="number" min={0} max={99} step={0.5} dir="ltr" className={inputCls} value={state.discountPct} onChange={(e) => patch("discountPct", numOrZero(e.target.value))} />
        </div>

        <div>
          <label htmlFor={`${prefix}-cogs`} className={labelCls}>{copy.labels.cogsPerUnit}</label>
          <input id={`${prefix}-cogs`} type="number" min={0} step={0.5} dir="ltr" className={inputCls} value={state.cogsPerUnit} onChange={(e) => patch("cogsPerUnit", numOrZero(e.target.value))} />
        </div>

        <div>
          <label htmlFor={`${prefix}-inbound`} className={labelCls}>{copy.labels.inboundShipping}</label>
          <input id={`${prefix}-inbound`} type="number" min={0} step={0.25} dir="ltr" className={inputCls} value={state.inboundShippingPerUnit} onChange={(e) => patch("inboundShippingPerUnit", numOrZero(e.target.value))} />
        </div>

        <div>
          <label htmlFor={`${prefix}-pack`} className={labelCls}>{copy.labels.packaging}</label>
          <input id={`${prefix}-pack`} type="number" min={0} step={0.1} dir="ltr" className={inputCls} value={state.packagingPerUnit} onChange={(e) => patch("packagingPerUnit", numOrZero(e.target.value))} />
        </div>

        <div>
          <label htmlFor={`${prefix}-tax`} className={labelCls}>{copy.labels.taxRatePct}</label>
          <input id={`${prefix}-tax`} type="number" min={0} max={50} step={0.5} dir="ltr" className={inputCls} value={state.taxRatePct} onChange={(e) => patch("taxRatePct", numOrZero(e.target.value))} />
        </div>

        <div className="flex items-end pb-2">
          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
            <input type="checkbox" checked={state.taxInclusive} onChange={(e) => patch("taxInclusive", e.target.checked)} className="h-4 w-4 rounded border-slate-300 text-amber-500" />
            <span>{copy.labels.taxInclusive}</span>
          </label>
        </div>

        <div>
          <label htmlFor={`${prefix}-targetM`} className={labelCls}>{copy.labels.targetMarginPct}</label>
          <input id={`${prefix}-targetM`} type="number" min={-50} max={95} step={1} dir="ltr" className={inputCls} value={state.targetMarginPct} onChange={(e) => patch("targetMarginPct", numOrZero(e.target.value))} />
        </div>
      </div>

      {/* Fees & Shipping */}
      <div className={`grid grid-cols-1 gap-3 ${gridCols}`}>
        <div>
          <label htmlFor={`${prefix}-ref`} className={labelCls}>{copy.labels.referralFeePct}</label>
          <input id={`${prefix}-ref`} type="number" min={0} max={80} step={0.5} dir="ltr" className={inputCls} value={state.referralFeePct} onChange={(e) => patch("referralFeePct", numOrZero(e.target.value))} />
        </div>

        <div>
          <label htmlFor={`${prefix}-ful`} className={labelCls}>{copy.labels.fulfillmentFee}</label>
          <input id={`${prefix}-ful`} type="number" min={0} step={0.1} dir="ltr" className={inputCls} value={state.fulfillmentFeePerUnit} onChange={(e) => patch("fulfillmentFeePerUnit", numOrZero(e.target.value))} />
        </div>

        <div>
          <label htmlFor={`${prefix}-stor`} className={labelCls}>{copy.labels.storagePerUnit}</label>
          <input id={`${prefix}-stor`} type="number" min={0} step={0.05} dir="ltr" className={inputCls} value={state.storagePerUnit} onChange={(e) => patch("storagePerUnit", numOrZero(e.target.value))} />
        </div>

        <div>
          <label htmlFor={`${prefix}-payPct`} className={labelCls}>{copy.labels.paymentFeePct}</label>
          <input id={`${prefix}-payPct`} type="number" min={0} max={20} step={0.1} dir="ltr" className={inputCls} value={state.paymentFeePct} onChange={(e) => patch("paymentFeePct", numOrZero(e.target.value))} />
        </div>

        <div>
          <label htmlFor={`${prefix}-payFix`} className={labelCls}>{copy.labels.paymentFixed}</label>
          <input id={`${prefix}-payFix`} type="number" min={0} step={0.05} dir="ltr" className={inputCls} value={state.paymentFixedPerOrder} onChange={(e) => patch("paymentFixedPerOrder", numOrZero(e.target.value))} />
        </div>

        <div>
          <label htmlFor={`${prefix}-upo`} className={labelCls}>{copy.labels.unitsPerOrder}</label>
          <input id={`${prefix}-upo`} type="number" min={1} max={100} step={1} dir="ltr" className={inputCls} value={state.unitsPerOrder} onChange={(e) => patch("unitsPerOrder", numOrZero(e.target.value))} />
        </div>

        <div>
          <label htmlFor={`${prefix}-shipChg`} className={labelCls}>{copy.labels.shippingCharged}</label>
          <input id={`${prefix}-shipChg`} type="number" min={0} step={0.5} dir="ltr" className={inputCls} value={state.shippingChargedPerOrder} onChange={(e) => patch("shippingChargedPerOrder", numOrZero(e.target.value))} />
        </div>

        <div>
          <label htmlFor={`${prefix}-shipPaid`} className={labelCls}>{copy.labels.shippingPaid}</label>
          <input id={`${prefix}-shipPaid`} type="number" min={0} step={0.5} dir="ltr" className={inputCls} value={state.shippingPaidPerOrder} onChange={(e) => patch("shippingPaidPerOrder", numOrZero(e.target.value))} />
        </div>
      </div>

      {/* Returns */}
      <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-700/70 dark:bg-slate-900/40">
        <div className={`grid grid-cols-1 gap-3 ${gridCols}`}>
          <div>
            <label htmlFor={`${prefix}-retRate`} className={labelCls}>{copy.labels.returnRatePct}</label>
            <input id={`${prefix}-retRate`} type="number" min={0} max={100} step={0.5} dir="ltr" className={inputCls} value={state.returnRatePct} onChange={(e) => patch("returnRatePct", numOrZero(e.target.value))} />
          </div>
          <div>
            <label htmlFor={`${prefix}-resale`} className={labelCls}>{copy.labels.resalablePct}</label>
            <input id={`${prefix}-resale`} type="number" min={0} max={100} step={5} dir="ltr" className={inputCls} value={state.resalablePct} onChange={(e) => patch("resalablePct", numOrZero(e.target.value))} />
          </div>
          <div>
            <label htmlFor={`${prefix}-retShip`} className={labelCls}>{copy.labels.returnShipping}</label>
            <input id={`${prefix}-retShip`} type="number" min={0} step={0.5} dir="ltr" className={inputCls} value={state.returnShippingPerUnit} onChange={(e) => patch("returnShippingPerUnit", numOrZero(e.target.value))} />
          </div>
          <div>
            <label htmlFor={`${prefix}-restock`} className={labelCls}>{copy.labels.restocking}</label>
            <input id={`${prefix}-restock`} type="number" min={0} step={0.25} dir="ltr" className={inputCls} value={state.restockingPerUnit} onChange={(e) => patch("restockingPerUnit", numOrZero(e.target.value))} />
          </div>
          <div className="flex items-end pb-2">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              <input type="checkbox" checked={state.fullRefund} onChange={(e) => patch("fullRefund", e.target.checked)} className="h-4 w-4 rounded border-slate-300 text-amber-500" />
              <span>{copy.labels.fullRefund}</span>
            </label>
          </div>
          <div className="flex items-end pb-2">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              <input type="checkbox" checked={state.processingFeeLostOnReturn} onChange={(e) => patch("processingFeeLostOnReturn", e.target.checked)} className="h-4 w-4 rounded border-slate-300 text-amber-500" />
              <span>{copy.labels.processingFeeLost}</span>
            </label>
          </div>
        </div>
      </div>

      {/* Ads & Monthly Scale */}
      <div className={`grid grid-cols-1 gap-3 ${gridCols}`}>
        <div>
          <label htmlFor={`${prefix}-adMode`} className={labelCls}>{copy.labels.adMode}</label>
          <select id={`${prefix}-adMode`} className={inputCls} value={state.adMode} onChange={(e) => patch("adMode", e.target.value as AdCostMode)}>
            <option value="cpa">{copy.adModes.cpa}</option>
            <option value="adSpend">{copy.adModes.adSpend}</option>
            <option value="acos">{copy.adModes.acos}</option>
          </select>
        </div>

        {state.adMode === "cpa" && (
          <div>
            <label htmlFor={`${prefix}-cpa`} className={labelCls}>{copy.labels.cpaPerOrder}</label>
            <input id={`${prefix}-cpa`} type="number" min={0} step={0.5} dir="ltr" className={inputCls} value={state.cpaPerOrder} onChange={(e) => patch("cpaPerOrder", numOrZero(e.target.value))} />
          </div>
        )}
        {state.adMode === "adSpend" && (
          <div>
            <label htmlFor={`${prefix}-adSpend`} className={labelCls}>{copy.labels.monthlyAdSpend}</label>
            <input id={`${prefix}-adSpend`} type="number" min={0} step={50} dir="ltr" className={inputCls} value={state.monthlyAdSpend} onChange={(e) => patch("monthlyAdSpend", numOrZero(e.target.value))} />
          </div>
        )}
        {state.adMode === "acos" && (
          <div>
            <label htmlFor={`${prefix}-acos`} className={labelCls}>{copy.labels.acosTargetPct}</label>
            <input id={`${prefix}-acos`} type="number" min={0} max={200} step={1} dir="ltr" className={inputCls} value={state.acosTargetPct} onChange={(e) => patch("acosTargetPct", numOrZero(e.target.value))} />
          </div>
        )}

        <div>
          <label htmlFor={`${prefix}-vol`} className={labelCls}>{copy.labels.monthlyUnits}</label>
          <input id={`${prefix}-vol`} type="number" min={0} step={10} dir="ltr" className={inputCls} value={state.monthlyUnits} onChange={(e) => patch("monthlyUnits", numOrZero(e.target.value))} />
        </div>

        <div>
          <label htmlFor={`${prefix}-oh`} className={labelCls}>{copy.labels.fixedOverhead}</label>
          <input id={`${prefix}-oh`} type="number" min={0} step={50} dir="ltr" className={inputCls} value={state.fixedMonthlyOverhead} onChange={(e) => patch("fixedMonthlyOverhead", numOrZero(e.target.value))} />
        </div>

        <div>
          <label htmlFor={`${prefix}-launch`} className={labelCls}>{copy.labels.launchCost}</label>
          <input id={`${prefix}-launch`} type="number" min={0} step={100} dir="ltr" className={inputCls} value={state.launchCost} onChange={(e) => patch("launchCost", numOrZero(e.target.value))} />
        </div>

        <div>
          <label htmlFor={`${prefix}-incTax`} className={labelCls}>{copy.labels.incomeTaxPct}</label>
          <input id={`${prefix}-incTax`} type="number" min={0} max={60} step={1} dir="ltr" className={inputCls} value={state.incomeTaxRatePct} onChange={(e) => patch("incomeTaxRatePct", numOrZero(e.target.value))} />
        </div>
      </div>
    </div>
  );
}

export function ProfitLossEnhanced({ locale }: ProfitLossEnhancedProps) {
  const uid = useId();
  const copy = useMemo(() => getModernPhase4Bundle(locale).profitLoss, [locale]);

  const [compareMode, setCompareMode] = useState(false);
  const [rawA, setRawA] = useState<ProfitLossInput>(() => createDefaultProfitScenarioA());
  const [rawB, setRawB] = useState<ProfitLossInput>(() => createDefaultProfitScenarioB());
  const [debouncedA, setDebouncedA] = useState<ProfitLossInput>(rawA);
  const [debouncedB, setDebouncedB] = useState<ProfitLossInput>(rawB);
  const [showSensitivity, setShowSensitivity] = useState(true);
  const [showMonthlyPnl, setShowMonthlyPnl] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => {
      setDebouncedA(rawA);
      setDebouncedB(rawB);
    }, 100);
    return () => clearTimeout(id);
  }, [rawA, rawB]);

  const resA = useMemo(() => calculateProfitLoss(debouncedA), [debouncedA]);
  const resB = useMemo(() => calculateProfitLoss(debouncedB), [debouncedB]);

  const fmt = (val: number, cur = debouncedA.currency) => formatMoney(val, cur, locale);

  const errorText = (code: string) => {
    const map = copy.errors as Record<string, string>;
    return map[code] ?? code;
  };

  const waterfallBarItems = useMemo(() => {
    const labels: Record<string, string> = {
      revenue: copy.outputs.netRevenue,
      cogs: copy.outputs.cogs,
      inboundPack: copy.outputs.inboundPack,
      shipping: copy.outputs.shippingPaid,
      fees: copy.outputs.channelFees,
      returns: copy.outputs.returnsCost,
      ads: copy.outputs.adCost,
      profit: copy.outputs.profitPerUnit,
    };
    return resA.waterfall.map((w) => ({
      label: labels[w.key] ?? w.key,
      valueA: Math.max(0, Math.abs(w.amount)),
    }));
  }, [resA.waterfall, copy.outputs]);

  const lineSeries = useMemo(() => {
    const out = [
      {
        id: "profA",
        label: compareMode ? copy.shared.scenarioA : copy.charts.lineProfit,
        color: "#f59e0b",
        fillColor: "rgba(245,158,11,0.12)",
        points: resA.monthlySeries.map((pt) => ({ x: pt.units, y: pt.profit })),
      },
    ];
    if (compareMode && resB.isValid) {
      out.push({
        id: "profB",
        label: copy.shared.scenarioB,
        color: "#0ea5e9",
        fillColor: "rgba(14,165,233,0.08)",
        points: resB.monthlySeries.map((pt) => ({ x: pt.units, y: pt.profit })),
      });
    }
    return out;
  }, [resA.monthlySeries, resB.monthlySeries, resB.isValid, compareMode, copy]);

  const donutSegments = useMemo(
    () => [
      { label: copy.outputs.cogs, value: Math.max(0, resA.cogsPerUnit + resA.inboundPerUnit + resA.packagingPerUnit), displayValue: fmt(resA.cogsPerUnit + resA.inboundPerUnit + resA.packagingPerUnit), color: "#64748b" },
      { label: copy.outputs.shippingPaid, value: Math.max(0, resA.shippingPaidPerUnit), displayValue: fmt(resA.shippingPaidPerUnit), color: "#f97316" },
      { label: copy.outputs.channelFees, value: Math.max(0, resA.channelFeesPerUnit), displayValue: fmt(resA.channelFeesPerUnit), color: "#8b5cf6" },
      { label: copy.outputs.returnsCost, value: Math.max(0, resA.returnsCostPerUnit), displayValue: fmt(resA.returnsCostPerUnit), color: "#f43f5e" },
      { label: copy.outputs.adCost, value: Math.max(0, resA.adCostPerUnit), displayValue: fmt(resA.adCostPerUnit), color: "#0ea5e9" },
      { label: copy.outputs.profitPerUnit, value: Math.max(0, resA.profitPerUnit), displayValue: fmt(resA.profitPerUnit), color: "#10b981" },
    ],
    [resA, debouncedA.currency, copy.outputs, locale]
  );

  const deltaRows: DeltaRow[] = useMemo(
    () => [
      {
        key: "profit",
        label: copy.outputs.profitPerUnit,
        displayA: fmt(resA.profitPerUnit, debouncedA.currency),
        displayB: fmt(resB.profitPerUnit, debouncedB.currency),
        valueA: resA.profitPerUnit,
        valueB: resB.profitPerUnit,
        formatDelta: (d) => fmt(d, debouncedA.currency),
        betterWhen: "higher",
      },
      {
        key: "margin",
        label: copy.outputs.marginPct,
        displayA: `${resA.marginPct.toFixed(2)}%`,
        displayB: `${resB.marginPct.toFixed(2)}%`,
        valueA: resA.marginPct,
        valueB: resB.marginPct,
        formatDelta: (d) => `${d >= 0 ? "+" : ""}${d.toFixed(2)}%`,
        betterWhen: "higher",
      },
      {
        key: "fees",
        label: copy.outputs.channelFees,
        displayA: fmt(resA.channelFeesPerUnit, debouncedA.currency),
        displayB: fmt(resB.channelFeesPerUnit, debouncedB.currency),
        valueA: resA.channelFeesPerUnit,
        valueB: resB.channelFeesPerUnit,
        formatDelta: (d) => fmt(d, debouncedA.currency),
        betterWhen: "lower",
      },
      {
        key: "beRoas",
        label: copy.outputs.breakEvenRoas,
        displayA: resA.breakEvenRoas !== null ? `${resA.breakEvenRoas.toFixed(2)}×` : "—",
        displayB: resB.breakEvenRoas !== null ? `${resB.breakEvenRoas.toFixed(2)}×` : "—",
        valueA: resA.breakEvenRoas ?? 0,
        valueB: resB.breakEvenRoas ?? 0,
        formatDelta: (d) => `${d >= 0 ? "+" : ""}${d.toFixed(2)}×`,
        betterWhen: "lower",
      },
      {
        key: "monthlyNet",
        label: copy.outputs.monthlyNet,
        displayA: fmt(resA.monthlyNetProfit, debouncedA.currency),
        displayB: fmt(resB.monthlyNetProfit, debouncedB.currency),
        valueA: resA.monthlyNetProfit,
        valueB: resB.monthlyNetProfit,
        formatDelta: (d) => fmt(d, debouncedA.currency),
        betterWhen: "higher",
      },
    ],
    [resA, resB, debouncedA.currency, debouncedB.currency, copy]
  );

  const getCsvRows = (): CsvCell[][] => {
    const labelMap: Record<string, string> = {
      revenue: copy.outputs.netRevenue,
      cogs: copy.outputs.cogs,
      inboundPack: copy.outputs.inboundPack,
      shipping: copy.outputs.shippingPaid,
      fees: copy.outputs.channelFees,
      returns: copy.outputs.returnsCost,
      ads: copy.outputs.adCost,
      profit: copy.outputs.profitPerUnit,
    };
    return [
      [copy.csv.sectionMeta],
      [copy.csv.colField, copy.csv.colValueA, ...(compareMode ? [copy.csv.colValueB] : [])],
      ["Calculator", "marketplace-seller-profit", ...(compareMode ? ["marketplace-seller-profit"] : [])],
      ["Locale", locale, ...(compareMode ? [locale] : [])],
      ["Currency", debouncedA.currency, ...(compareMode ? [debouncedB.currency] : [])],
      [],
      [copy.csv.sectionSummary],
      [copy.csv.colField, copy.csv.colValueA, ...(compareMode ? [copy.csv.colValueB, copy.csv.colDelta] : [])],
      [copy.outputs.profitPerUnit, csvNum(resA.profitPerUnit), ...(compareMode ? [csvNum(resB.profitPerUnit), csvNum(resB.profitPerUnit - resA.profitPerUnit)] : [])],
      [copy.outputs.marginPct, csvNum(resA.marginPct), ...(compareMode ? [csvNum(resB.marginPct), csvNum(resB.marginPct - resA.marginPct)] : [])],
      [copy.outputs.breakEvenRoas, csvNum(resA.breakEvenRoas), ...(compareMode ? [csvNum(resB.breakEvenRoas), csvNum((resB.breakEvenRoas ?? 0) - (resA.breakEvenRoas ?? 0))] : [])],
      [copy.outputs.maxCpa, csvNum(resA.maxCpaPerUnit), ...(compareMode ? [csvNum(resB.maxCpaPerUnit), csvNum(resB.maxCpaPerUnit - resA.maxCpaPerUnit)] : [])],
      [copy.outputs.requiredPrice, csvNum(resA.requiredPriceForTargetMargin), ...(compareMode ? [csvNum(resB.requiredPriceForTargetMargin), csvNum((resB.requiredPriceForTargetMargin ?? 0) - (resA.requiredPriceForTargetMargin ?? 0))] : [])],
      [copy.outputs.monthlyNet, csvNum(resA.monthlyNetProfit), ...(compareMode ? [csvNum(resB.monthlyNetProfit), csvNum(resB.monthlyNetProfit - resA.monthlyNetProfit)] : [])],
      [],
      [copy.csv.sectionWaterfall],
      [copy.outputs.waterfallStep, copy.csv.colValueA, ...(compareMode ? [copy.csv.colValueB] : [])],
      ...resA.waterfall.map((w, i) => [labelMap[w.key] ?? w.key, csvNum(w.amount), ...(compareMode ? [csvNum(resB.waterfall[i]?.amount)] : [])]),
      [],
      [copy.csv.sectionMonthly],
      [copy.csv.colField, copy.csv.colValueA, ...(compareMode ? [copy.csv.colValueB] : [])],
      [copy.outputs.monthlyRevenue, csvNum(resA.monthlyRevenue), ...(compareMode ? [csvNum(resB.monthlyRevenue)] : [])],
      [copy.outputs.monthlyOperating, csvNum(resA.monthlyOperatingProfit), ...(compareMode ? [csvNum(resB.monthlyOperatingProfit)] : [])],
      [copy.outputs.monthlyTax, csvNum(resA.monthlyIncomeTax), ...(compareMode ? [csvNum(resB.monthlyIncomeTax)] : [])],
      [copy.outputs.monthlyNet, csvNum(resA.monthlyNetProfit), ...(compareMode ? [csvNum(resB.monthlyNetProfit)] : [])],
      [],
      [copy.csv.sectionSensitivity],
      [copy.outputs.returnRateCol, ...SENSITIVITY_PRICE_DELTAS.map((d) => `${d >= 0 ? "+" : ""}${d}%`)],
      ...resA.sensitivity.map((row, rIdx) => [`${SENSITIVITY_RETURN_RATES[rIdx]}%`, ...row.map((cell) => csvNum(cell.profitPerUnit))]),
      [],
      [copy.csv.sectionCurve],
      [copy.charts.lineX, copy.csv.colValueA, ...(compareMode ? [copy.csv.colValueB] : [])],
      ...resA.monthlySeries.map((pt, i) => [pt.units, csvNum(pt.profit), ...(compareMode ? [csvNum(resB.monthlySeries[i]?.profit)] : [])]),
    ];
  };

  return (
    <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-[#0b1521]">
      {/* Mode bar + CSV Export */}
      <div className="flex flex-wrap items-center justify-between gap-3">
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

        <CsvExportButton label={copy.shared.exportCsv} slug="marketplace-seller-profit" getRows={getCsvRows} />
      </div>

      {!compareMode ? (
        <>
          <ProfitLossFormPanel prefix={`${uid}-a`} state={rawA} onChange={setRawA} copy={copy} />

          {!resA.isValid && (
            <div className="rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs font-medium text-rose-800 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-200">
              {resA.errors.map(errorText).join(" · ")}
            </div>
          )}

          {resA.isValid && (
            <div className="space-y-6">
              {resA.isLoss && (
                <div className="rounded-xl border border-rose-400 bg-rose-50 p-3 text-xs font-bold text-rose-800 dark:border-rose-500/50 dark:bg-rose-500/15 dark:text-rose-200">
                  [{copy.outputs.lossTag}] {copy.lossAlert}: <bdi dir="ltr">{fmt(resA.profitPerUnit)}</bdi>
                </div>
              )}

              {/* Primary KPI Grid */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className={`rounded-xl border p-4 ${resA.isLoss ? "border-rose-300 bg-rose-50/70 dark:border-rose-500/40 dark:bg-rose-500/10" : "border-emerald-300/70 bg-emerald-50/60 dark:border-emerald-500/35 dark:bg-emerald-500/10"}`}>
                  <div className="text-xs font-medium text-slate-700 dark:text-slate-300">{copy.outputs.profitPerUnit}</div>
                  <div className={`mt-1 text-xl font-bold tabular-nums ${resA.isLoss ? "text-rose-700 dark:text-rose-300" : "text-slate-900 dark:text-white"}`}>
                    <bdi dir="ltr">{fmt(resA.profitPerUnit)}</bdi>
                  </div>
                  <div className="mt-0.5 text-[11px] font-medium text-slate-600 dark:text-slate-400">
                    {copy.outputs.marginPct}: <bdi dir="ltr">{resA.marginPct.toFixed(2)}%</bdi>
                    {resA.isLoss ? ` · ${copy.outputs.lossTag}` : ""}
                  </div>
                </div>

                <div className="rounded-xl border border-amber-300/70 bg-amber-50/60 p-4 dark:border-amber-500/35 dark:bg-amber-500/10">
                  <div className="text-xs font-medium text-amber-800 dark:text-amber-300">{copy.outputs.breakEvenRoas}</div>
                  <div className="mt-1 text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                    <bdi dir="ltr">{resA.breakEvenRoas !== null ? `${resA.breakEvenRoas.toFixed(2)}×` : copy.notReachable}</bdi>
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-400">
                    {copy.outputs.maxCpa}: <bdi dir="ltr">{fmt(resA.maxCpaPerUnit)}</bdi>
                  </div>
                </div>

                <div className="rounded-xl border border-sky-300/70 bg-sky-50/60 p-4 dark:border-sky-500/35 dark:bg-sky-500/10">
                  <div className="text-xs font-medium text-sky-800 dark:text-sky-300">{copy.outputs.requiredPrice}</div>
                  <div className="mt-1 text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                    <bdi dir="ltr">{resA.requiredPriceForTargetMargin !== null ? fmt(resA.requiredPriceForTargetMargin) : copy.notReachable}</bdi>
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-400">
                    {copy.labels.targetMarginPct}: <bdi dir="ltr">{debouncedA.targetMarginPct}%</bdi>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/50">
                  <div className="text-xs font-medium text-slate-600 dark:text-slate-400">{copy.outputs.monthlyNet}</div>
                  <div className={`mt-1 text-xl font-bold tabular-nums ${resA.monthlyNetProfit < 0 ? "text-rose-700 dark:text-rose-300" : "text-slate-900 dark:text-white"}`}>
                    <bdi dir="ltr">{fmt(resA.monthlyNetProfit)}</bdi>
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-400">
                    {copy.outputs.breakEvenUnits}:{" "}
                    <bdi dir="ltr">{resA.breakEvenUnits !== null ? resA.breakEvenUnits : copy.notReachable}</bdi>
                  </div>
                </div>
              </div>

              {/* Metrics Detail Row */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
                <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-700 dark:bg-slate-900/40">
                  <div className="text-slate-500 dark:text-slate-400">{copy.outputs.cmPreAd}</div>
                  <div className="font-bold tabular-nums"><bdi dir="ltr">{fmt(resA.contributionMarginPreAd)}</bdi></div>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-700 dark:bg-slate-900/40">
                  <div className="text-slate-500 dark:text-slate-400">{copy.outputs.markupPct}</div>
                  <div className="font-bold tabular-nums"><bdi dir="ltr">{resA.markupPct.toFixed(2)}%</bdi></div>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-700 dark:bg-slate-900/40">
                  <div className="text-slate-500 dark:text-slate-400">{copy.outputs.roiPct}</div>
                  <div className="font-bold tabular-nums"><bdi dir="ltr">{resA.roiPct.toFixed(2)}%</bdi></div>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-700 dark:bg-slate-900/40">
                  <div className="text-slate-500 dark:text-slate-400">{copy.outputs.paybackMonths}</div>
                  <div className="font-bold tabular-nums"><bdi dir="ltr">{resA.paybackMonths !== null ? resA.paybackMonths.toFixed(1) : "—"}</bdi></div>
                </div>
              </div>

              {/* 3 Live Charts */}
              <div className="space-y-4">
                <LiveBarChart
                  title={copy.charts.barTitle}
                  ariaLabel={copy.charts.barAria}
                  items={waterfallBarItems}
                  labelA={copy.outputs.waterfallAmount}
                  colorA="#f59e0b"
                  yFormat={(y) => String(Math.round(y))}
                  emptyLabel={copy.charts.emptyChart}
                />

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  <LiveLineChart
                    title={copy.charts.lineTitle}
                    ariaLabel={copy.charts.lineAria}
                    series={lineSeries}
                    xLabel={copy.charts.lineX}
                    yLabel={copy.charts.lineY}
                    xFormat={(x) => String(Math.round(x))}
                    yFormat={(y) => String(Math.round(y))}
                    referenceHLines={[{ y: 0, label: "0", color: "#64748b", dashed: true }]}
                    emptyLabel={copy.charts.emptyChart}
                  />

                  <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50/50 p-4 dark:border-slate-700/70 dark:bg-slate-900/30">
                    <h3 className="mb-3 self-start text-sm font-bold text-slate-900 dark:text-white">
                      {copy.charts.donutTitle}
                    </h3>
                    <DonutChart
                      segments={donutSegments}
                      centerLabel={copy.charts.donutCenter}
                      centerValue={fmt(resA.netRevenuePerUnit)}
                      ariaLabel={copy.charts.donutAria}
                    />
                  </div>
                </div>
              </div>

              {/* Collapsible Sensitivity Grid */}
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setShowSensitivity((v) => !v)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
                >
                  {showSensitivity ? copy.labels.hideSensitivity : copy.labels.showSensitivity}
                </button>
                {showSensitivity && (
                  <div className="overflow-auto rounded-xl border border-slate-200 dark:border-slate-700">
                    <table className="w-full min-w-[520px] border-collapse text-xs">
                      <thead className="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        <tr>
                          <th className="px-3 py-2 text-start">{copy.outputs.returnRateCol}</th>
                          {SENSITIVITY_PRICE_DELTAS.map((d) => (
                            <th key={d} className="px-3 py-2 text-end tabular-nums">
                              <bdi dir="ltr">{d >= 0 ? `+${d}%` : `${d}%`}</bdi>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {resA.sensitivity.map((row, rIdx) => (
                          <tr key={rIdx}>
                            <td className="px-3 py-2 font-semibold tabular-nums">
                              <bdi dir="ltr">{SENSITIVITY_RETURN_RATES[rIdx]}%</bdi>
                            </td>
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`px-3 py-2 text-end font-medium tabular-nums ${
                                  cell.profitPerUnit < 0
                                    ? "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300"
                                    : "bg-emerald-50/40 text-emerald-800 dark:bg-emerald-500/5 dark:text-emerald-300"
                                }`}
                              >
                                <bdi dir="ltr">{fmt(cell.profitPerUnit)}</bdi>
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Collapsible Monthly P&L */}
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setShowMonthlyPnl((v) => !v)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
                >
                  {showMonthlyPnl ? copy.labels.hideMonthlyPnl : copy.labels.showMonthlyPnl}
                </button>
                {showMonthlyPnl && (
                  <div className="grid grid-cols-1 gap-2 rounded-xl border border-slate-200 bg-slate-50/60 p-4 text-xs sm:grid-cols-2 dark:border-slate-700 dark:bg-slate-900/40">
                    <div className="flex justify-between"><span>{copy.outputs.monthlyRevenue}</span><bdi dir="ltr" className="font-semibold tabular-nums">{fmt(resA.monthlyRevenue)}</bdi></div>
                    <div className="flex justify-between"><span>{copy.outputs.cogs}</span><bdi dir="ltr" className="tabular-nums">{fmt(-resA.monthlyCogs)}</bdi></div>
                    <div className="flex justify-between"><span>{copy.outputs.channelFees}</span><bdi dir="ltr" className="tabular-nums">{fmt(-resA.monthlyFees)}</bdi></div>
                    <div className="flex justify-between"><span>{copy.outputs.returnsCost}</span><bdi dir="ltr" className="tabular-nums">{fmt(-resA.monthlyReturns)}</bdi></div>
                    <div className="flex justify-between"><span>{copy.outputs.adCost}</span><bdi dir="ltr" className="tabular-nums">{fmt(-resA.monthlyAds)}</bdi></div>
                    <div className="flex justify-between"><span>{copy.labels.fixedOverhead}</span><bdi dir="ltr" className="tabular-nums">{fmt(-resA.monthlyOverhead)}</bdi></div>
                    <div className="flex justify-between border-t border-slate-200 pt-2 font-bold dark:border-slate-700"><span>{copy.outputs.monthlyOperating}</span><bdi dir="ltr" className="tabular-nums">{fmt(resA.monthlyOperatingProfit)}</bdi></div>
                    <div className="flex justify-between border-t border-slate-200 pt-2 font-bold dark:border-slate-700"><span>{copy.outputs.monthlyNet}</span><bdi dir="ltr" className="tabular-nums">{fmt(resA.monthlyNetProfit)}</bdi></div>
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
              setRawA(createDefaultProfitScenarioA());
              setRawB(createDefaultProfitScenarioB());
            }}
            panelA={<ProfitLossFormPanel prefix={`${uid}-ca`} state={rawA} onChange={setRawA} copy={copy} compact />}
            panelB={<ProfitLossFormPanel prefix={`${uid}-cb`} state={rawB} onChange={setRawB} copy={copy} compact />}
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
            xFormat={(x) => String(Math.round(x))}
            yFormat={(y) => String(Math.round(y))}
            referenceHLines={[{ y: 0, label: "0", color: "#64748b", dashed: true }]}
            emptyLabel={copy.charts.emptyChart}
          />
        </div>
      )}

      {/* Disclaimer */}
      <div className="space-y-1 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 text-[11px] leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-400">
        <p>{PROFIT_LOSS_META.sourceNote} (<bdi dir="ltr">{PROFIT_LOSS_META.lastVerified}</bdi>)</p>
        <p className="font-medium text-slate-700 dark:text-slate-300">{copy.disclaimerNote}</p>
      </div>
    </div>
  );
}
