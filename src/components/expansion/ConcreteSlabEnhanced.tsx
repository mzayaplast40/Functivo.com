"use client";

import React, { useEffect, useId, useMemo, useState } from "react";
import { getModernPhase6Bundle } from "@/i18n/expansion/modern6";
import type { ConcreteSlabModernCopy } from "@/i18n/expansion/modern6/types";
import type { LocaleCode } from "@/i18n/translations";
import {
  BAG_SPECS,
  CONCRETE_LIMITS,
  CURRENCY_META,
  REBAR_SPACING_PRESETS_IN,
  SITE_MIX_PRESETS,
  THICKNESS_PRESETS_IN,
  type ConcreteMaterialMode,
  type CurrencyCode,
  type ImperialBagSize,
  type MetricBagSize,
  type RebarBarSize,
  type ReinforcementType,
  type SlabShape,
  type SlabUnitSystem,
} from "@/lib/expansion/concreteSlabConfig";
import {
  calculateConcreteSlab,
  convertSlabScenarioUnits,
  createDefaultSlabScenarioA,
  createDefaultSlabScenarioB,
  type SlabScenarioInput,
} from "@/lib/expansion/concreteSlabMath";
import { LiveBarChart, LiveLineChart } from "@/components/expansion/shared/LiveChart";
import { DonutChart } from "@/components/viral/SimpleChart";
import { ScenarioCompare, type DeltaRow } from "@/components/expansion/shared/ScenarioCompare";
import { CsvExportButton, csvNum, type CsvCell } from "@/components/expansion/shared/CsvExportButton";

interface ConcreteSlabEnhancedProps {
  locale: LocaleCode;
}

const CURRENCIES = Object.keys(CURRENCY_META) as CurrencyCode[];

function fmtNum(val: number, locale: LocaleCode, maxDecimals = 2): string {
  if (!Number.isFinite(val)) return "—";
  return new Intl.NumberFormat(locale, { maximumFractionDigits: maxDecimals }).format(val);
}

function fmtCurrency(val: number, currency: CurrencyCode, locale: LocaleCode): string {
  if (!Number.isFinite(val)) return "—";
  const dec = CURRENCY_META[currency]?.decimals ?? 2;
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      maximumFractionDigits: dec,
    }).format(val);
  } catch {
    return `${CURRENCY_META[currency]?.symbol ?? currency}${val.toFixed(dec)}`;
  }
}

function SlabFormPanel({
  prefix,
  state,
  onChange,
  copy,
  compact = false,
}: {
  prefix: string;
  state: SlabScenarioInput;
  onChange: (next: SlabScenarioInput) => void;
  copy: ConcreteSlabModernCopy;
  compact?: boolean;
}) {
  const isImp = state.unitSystem === "imperial";
  const lenUnit = isImp ? "ft" : "m";
  const thickUnit = isImp ? "in" : "cm";
  const volUnit = isImp ? "yd³" : "m³";
  const areaUnit = isImp ? "ft²" : "m²";
  const wtUnit = isImp ? "ton" : "t";

  const numField = (key: keyof SlabScenarioInput, val: number) =>
    onChange({ ...state, [key]: Number.isFinite(val) ? val : 0 });

  const inputCls =
    "w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 tabular-nums focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20 dark:border-slate-700 dark:bg-[#0b1521] dark:text-slate-100";
  const labelCls = "mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300";

  const updateCustomSection = (
    idx: number,
    patch: Partial<SlabScenarioInput["customSections"][number]>
  ) => {
    const next = state.customSections.map((s, i) => (i === idx ? { ...s, ...patch } : s));
    onChange({ ...state, customSections: next });
  };

  return (
    <div className="space-y-4">
      {/* Unit System + Currency + Quantity */}
      <div className={`grid grid-cols-1 gap-3 ${compact ? "sm:grid-cols-2" : "sm:grid-cols-3"}`}>
        <div>
          <label htmlFor={`${prefix}-unit`} className={labelCls}>{copy.labels.unitSystem}</label>
          <div className="flex rounded-lg border border-slate-300 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-slate-900">
            {(["imperial", "metric"] as SlabUnitSystem[]).map((sys) => (
              <button
                key={sys}
                type="button"
                onClick={() => onChange(convertSlabScenarioUnits(state, sys))}
                className={`flex-1 rounded-md px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                  state.unitSystem === sys
                    ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400"
                }`}
              >
                {copy.unitSystems[sys]}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor={`${prefix}-cur`} className={labelCls}>{copy.labels.currency}</label>
          <select
            id={`${prefix}-cur`}
            className={inputCls}
            value={state.currency}
            onChange={(e) => onChange({ ...state, currency: e.target.value as CurrencyCode })}
          >
            {CURRENCIES.map((c) => (
              <option key={c} value={c}>
                {c} ({CURRENCY_META[c].symbol})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor={`${prefix}-qty`} className={labelCls}>{copy.labels.quantity}</label>
          <input
            id={`${prefix}-qty`}
            type="number"
            min={1}
            max={CONCRETE_LIMITS.maxQuantity}
            step={1}
            dir="ltr"
            className={inputCls}
            value={state.quantity}
            onChange={(e) => numField("quantity", Number(e.target.value))}
          />
        </div>
      </div>

      {/* Shape selector */}
      <div>
        <span className={labelCls}>{copy.labels.shape}</span>
        <div className="flex flex-wrap gap-1.5">
          {(["rectangle", "circle", "lShape", "custom"] as SlabShape[]).map((sh) => (
            <button
              key={sh}
              type="button"
              onClick={() => onChange({ ...state, shape: sh })}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                state.shape === sh
                  ? "border-amber-500 bg-amber-500 text-white"
                  : "border-slate-300 bg-white text-slate-700 hover:border-amber-400 dark:border-slate-700 dark:bg-[#0b1521] dark:text-slate-200"
              }`}
            >
              {copy.shapes[sh]}
            </button>
          ))}
        </div>
      </div>

      {/* Dimensions per shape */}
      {state.shape === "rectangle" && (
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor={`${prefix}-len`} className={labelCls}>
              {copy.labels.length} (<bdi dir="ltr">{lenUnit}</bdi>)
            </label>
            <input
              id={`${prefix}-len`}
              type="number"
              min={0}
              step="0.1"
              dir="ltr"
              className={inputCls}
              value={state.length}
              onChange={(e) => numField("length", Number(e.target.value))}
            />
          </div>
          <div>
            <label htmlFor={`${prefix}-wid`} className={labelCls}>
              {copy.labels.width} (<bdi dir="ltr">{lenUnit}</bdi>)
            </label>
            <input
              id={`${prefix}-wid`}
              type="number"
              min={0}
              step="0.1"
              dir="ltr"
              className={inputCls}
              value={state.width}
              onChange={(e) => numField("width", Number(e.target.value))}
            />
          </div>
        </div>
      )}

      {state.shape === "circle" && (
        <div className="max-w-xs">
          <label htmlFor={`${prefix}-dia`} className={labelCls}>
            {copy.labels.diameter} (<bdi dir="ltr">{lenUnit}</bdi>)
          </label>
          <input
            id={`${prefix}-dia`}
            type="number"
            min={0}
            step="0.1"
            dir="ltr"
            className={inputCls}
            value={state.diameter}
            onChange={(e) => numField("diameter", Number(e.target.value))}
          />
        </div>
      )}

      {state.shape === "lShape" && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div>
            <label htmlFor={`${prefix}-la`} className={labelCls}>{copy.labels.legALength} ({lenUnit})</label>
            <input id={`${prefix}-la`} type="number" min={0} step="0.1" dir="ltr" className={inputCls} value={state.lLengthA} onChange={(e) => numField("lLengthA", Number(e.target.value))} />
          </div>
          <div>
            <label htmlFor={`${prefix}-wa`} className={labelCls}>{copy.labels.legAWidth} ({lenUnit})</label>
            <input id={`${prefix}-wa`} type="number" min={0} step="0.1" dir="ltr" className={inputCls} value={state.lWidthA} onChange={(e) => numField("lWidthA", Number(e.target.value))} />
          </div>
          <div>
            <label htmlFor={`${prefix}-lb`} className={labelCls}>{copy.labels.legBLength} ({lenUnit})</label>
            <input id={`${prefix}-lb`} type="number" min={0} step="0.1" dir="ltr" className={inputCls} value={state.lLengthB} onChange={(e) => numField("lLengthB", Number(e.target.value))} />
          </div>
          <div>
            <label htmlFor={`${prefix}-wb`} className={labelCls}>{copy.labels.legBWidth} ({lenUnit})</label>
            <input id={`${prefix}-wb`} type="number" min={0} step="0.1" dir="ltr" className={inputCls} value={state.lWidthB} onChange={(e) => numField("lWidthB", Number(e.target.value))} />
          </div>
        </div>
      )}

      {state.shape === "custom" && (
        <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">{copy.labels.customSectionsTitle}</span>
            {state.customSections.length < CONCRETE_LIMITS.maxCustomSections && (
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...state,
                    customSections: [
                      ...state.customSections,
                      {
                        id: `s-${Date.now()}`,
                        label: `S${state.customSections.length + 1}`,
                        length: isImp ? 10 : 3,
                        width: isImp ? 10 : 3,
                        thicknessOverride: null,
                      },
                    ],
                  })
                }
                className="rounded-md border border-amber-400 bg-amber-50 px-2 py-1 text-[11px] font-semibold text-amber-800 hover:bg-amber-100 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-200"
              >
                {copy.labels.addSection}
              </button>
            )}
          </div>
          <div className="space-y-2">
            {state.customSections.map((sec, idx) => (
              <div key={sec.id} className="grid grid-cols-2 gap-2 sm:grid-cols-[1.2fr_1fr_1fr_1fr_auto] items-end">
                <div>
                  <label className="text-[10px] text-slate-500">{copy.labels.sectionName}</label>
                  <input type="text" className={inputCls} value={sec.label} onChange={(e) => updateCustomSection(idx, { label: e.target.value })} />
                </div>
                <div>
                  <label className="text-[10px] text-slate-500">{copy.labels.length} ({lenUnit})</label>
                  <input type="number" min={0} step="0.1" dir="ltr" className={inputCls} value={sec.length} onChange={(e) => updateCustomSection(idx, { length: Number(e.target.value) })} />
                </div>
                <div>
                  <label className="text-[10px] text-slate-500">{copy.labels.width} ({lenUnit})</label>
                  <input type="number" min={0} step="0.1" dir="ltr" className={inputCls} value={sec.width} onChange={(e) => updateCustomSection(idx, { width: Number(e.target.value) })} />
                </div>
                <div>
                  <label className="text-[10px] text-slate-500">{copy.labels.thicknessOverride} ({thickUnit})</label>
                  <input
                    type="number"
                    min={0}
                    step="0.5"
                    dir="ltr"
                    placeholder={String(state.thickness)}
                    className={inputCls}
                    value={sec.thicknessOverride ?? ""}
                    onChange={(e) =>
                      updateCustomSection(idx, {
                        thicknessOverride: e.target.value === "" ? null : Number(e.target.value),
                      })
                    }
                  />
                </div>
                {state.customSections.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...state,
                        customSections: state.customSections.filter((_, i) => i !== idx),
                      })
                    }
                    className="rounded-lg border border-rose-300 px-2 py-1.5 text-[11px] font-medium text-rose-700 hover:bg-rose-50 dark:border-rose-500/40 dark:text-rose-300"
                  >
                    {copy.labels.removeSection}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Thickness + Presets + Waste */}
      <div className="space-y-2">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor={`${prefix}-thick`} className={labelCls}>
              {copy.labels.thickness} (<bdi dir="ltr">{thickUnit}</bdi>)
            </label>
            <input
              id={`${prefix}-thick`}
              type="number"
              min={0.5}
              step={isImp ? 0.5 : 1}
              dir="ltr"
              className={inputCls}
              value={state.thickness}
              onChange={(e) => numField("thickness", Number(e.target.value))}
            />
          </div>
          <div>
            <label htmlFor={`${prefix}-waste`} className={labelCls}>{copy.labels.wastePct}</label>
            <input
              id={`${prefix}-waste`}
              type="number"
              min={0}
              max={CONCRETE_LIMITS.maxWastePct}
              step={1}
              dir="ltr"
              className={inputCls}
              value={state.wastePct}
              onChange={(e) => numField("wastePct", Number(e.target.value))}
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 text-[11px]">
          {THICKNESS_PRESETS_IN.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() =>
                onChange({
                  ...state,
                  thickness: isImp ? p.inches : p.mm / 10,
                })
              }
              className="rounded-md border border-slate-300 bg-slate-50 px-2 py-0.5 font-medium text-slate-700 hover:border-amber-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              {copy.thicknessPresets[p.id]}
            </button>
          ))}
        </div>
      </div>

      {/* Thickened Edge Footing */}
      <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
        <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
          <input
            type="checkbox"
            checked={state.hasThickenedEdge}
            onChange={(e) => onChange({ ...state, hasThickenedEdge: e.target.checked })}
            className="h-4 w-4 rounded border-slate-300 text-amber-500"
          />
          <span>{copy.labels.thickenedEdge}</span>
        </label>
        {state.hasThickenedEdge && (
          <div className="mt-2.5 grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>{copy.labels.edgeWidth} ({thickUnit})</label>
              <input type="number" min={0} step={1} dir="ltr" className={inputCls} value={state.edgeWidth} onChange={(e) => numField("edgeWidth", Number(e.target.value))} />
            </div>
            <div>
              <label className={labelCls}>{copy.labels.edgeExtraDepth} ({thickUnit})</label>
              <input type="number" min={0} step={1} dir="ltr" className={inputCls} value={state.edgeExtraDepth} onChange={(e) => numField("edgeExtraDepth", Number(e.target.value))} />
            </div>
          </div>
        )}
      </div>

      {/* Material Supply Mode */}
      <div className="space-y-3 rounded-xl border border-slate-200 p-3 dark:border-slate-800">
        <div>
          <span className={labelCls}>{copy.labels.materialMode}</span>
          <div className="flex flex-wrap gap-1.5">
            {(["readyMix", "bagged", "siteMixed"] as ConcreteMaterialMode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => onChange({ ...state, materialMode: m })}
                className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                  state.materialMode === m
                    ? "border-amber-500 bg-amber-500 text-white"
                    : "border-slate-300 bg-white text-slate-700 hover:border-amber-400 dark:border-slate-700 dark:bg-[#0b1521] dark:text-slate-200"
                }`}
              >
                {copy.materialModes[m]}
              </button>
            ))}
          </div>
        </div>

        {state.materialMode === "readyMix" && (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>{copy.labels.truckCapacity} ({volUnit})</label>
              <input type="number" min={1} step="0.5" dir="ltr" className={inputCls} value={state.truckCapacity} onChange={(e) => numField("truckCapacity", Number(e.target.value))} />
            </div>
            <div>
              <label className={labelCls}>{copy.labels.concreteDensity} ({isImp ? "lb/ft³" : "kg/m³"})</label>
              <input type="number" min={50} step={5} dir="ltr" className={inputCls} value={state.concreteDensity} onChange={(e) => numField("concreteDensity", Number(e.target.value))} />
            </div>
          </div>
        )}

        {state.materialMode === "bagged" && (
          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>{copy.labels.bagSize}</label>
                {isImp ? (
                  <select
                    className={inputCls}
                    value={state.imperialBagSize}
                    onChange={(e) => onChange({ ...state, imperialBagSize: e.target.value as ImperialBagSize })}
                  >
                    {(["40lb", "50lb", "60lb", "80lb"] as ImperialBagSize[]).map((b) => (
                      <option key={b} value={b}>{BAG_SPECS[b].weightDisplay}</option>
                    ))}
                  </select>
                ) : (
                  <select
                    className={inputCls}
                    value={state.metricBagSize}
                    onChange={(e) => {
                      const nextBag = e.target.value as MetricBagSize;
                      onChange({
                        ...state,
                        metricBagSize: nextBag,
                        metricBagYieldLiters: BAG_SPECS[nextBag].yieldM3 * 1000,
                      });
                    }}
                  >
                    {(["20kg", "25kg", "30kg"] as MetricBagSize[]).map((b) => (
                      <option key={b} value={b}>{BAG_SPECS[b].weightDisplay}</option>
                    ))}
                  </select>
                )}
              </div>

              {!isImp && (
                <div>
                  <label className={labelCls}>{copy.labels.metricBagYieldL}</label>
                  <input
                    type="number"
                    min={5}
                    max={40}
                    step="0.5"
                    dir="ltr"
                    className={inputCls}
                    value={state.metricBagYieldLiters}
                    onChange={(e) => numField("metricBagYieldLiters", Number(e.target.value))}
                  />
                </div>
              )}
            </div>
            {!isImp && <p className="text-[11px] text-slate-500 dark:text-slate-400">{copy.bagYieldNote}</p>}
          </div>
        )}

        {state.materialMode === "siteMixed" && (
          <div className="space-y-2">
            <div className="flex flex-wrap gap-1.5 text-[11px]">
              {SITE_MIX_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() =>
                    onChange({
                      ...state,
                      mixCementRatio: p.cement,
                      mixSandRatio: p.sand,
                      mixAggRatio: p.aggregate,
                    })
                  }
                  className="rounded-md border border-slate-300 bg-slate-50 px-2 py-0.5 font-medium text-slate-700 hover:border-amber-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <bdi dir="ltr">{p.label}</bdi>
                </button>
              ))}
            </div>
            <div className="grid grid-cols-4 gap-2">
              <div>
                <label className="text-[10px] text-slate-500">C</label>
                <input type="number" min={0.1} step="0.1" dir="ltr" className={inputCls} value={state.mixCementRatio} onChange={(e) => numField("mixCementRatio", Number(e.target.value))} />
              </div>
              <div>
                <label className="text-[10px] text-slate-500">S</label>
                <input type="number" min={0} step="0.1" dir="ltr" className={inputCls} value={state.mixSandRatio} onChange={(e) => numField("mixSandRatio", Number(e.target.value))} />
              </div>
              <div>
                <label className="text-[10px] text-slate-500">A</label>
                <input type="number" min={0} step="0.1" dir="ltr" className={inputCls} value={state.mixAggRatio} onChange={(e) => numField("mixAggRatio", Number(e.target.value))} />
              </div>
              <div>
                <label className="text-[10px] text-slate-500">{copy.labels.dryVolumeFactor}</label>
                <input type="number" min={1} max={2} step="0.02" dir="ltr" className={inputCls} value={state.dryVolumeFactor} onChange={(e) => numField("dryVolumeFactor", Number(e.target.value))} />
              </div>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">{copy.dryVolumeNote}</p>
          </div>
        )}
      </div>

      {/* Reinforcement */}
      {!compact && (
        <div className="space-y-3 rounded-xl border border-slate-200 p-3 dark:border-slate-800">
          <div>
            <span className={labelCls}>{copy.labels.reinforcement}</span>
            <div className="flex flex-wrap gap-1.5">
              {(["rebar", "mesh", "none"] as ReinforcementType[]).map((rt) => (
                <button
                  key={rt}
                  type="button"
                  onClick={() => onChange({ ...state, reinforcementType: rt })}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                    state.reinforcementType === rt
                      ? "border-amber-500 bg-amber-500 text-white"
                      : "border-slate-300 bg-white text-slate-700 hover:border-amber-400 dark:border-slate-700 dark:bg-[#0b1521] dark:text-slate-200"
                  }`}
                >
                  {copy.reinforcementTypes[rt]}
                </button>
              ))}
            </div>
          </div>

          {state.reinforcementType === "rebar" && (
            <div className="space-y-2.5">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div>
                  <label className={labelCls}>{copy.labels.rebarBarSize}</label>
                  <select className={inputCls} value={state.rebarBarSize} onChange={(e) => onChange({ ...state, rebarBarSize: e.target.value as RebarBarSize })}>
                    {(["3", "4", "5"] as RebarBarSize[]).map((b) => (
                      <option key={b} value={b}>{copy.rebarBars[b]}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>{copy.labels.rebarSpacing} ({thickUnit})</label>
                  <input type="number" min={3} step={1} dir="ltr" className={inputCls} value={state.rebarSpacing} onChange={(e) => numField("rebarSpacing", Number(e.target.value))} />
                </div>
                <div>
                  <label className={labelCls}>{copy.labels.rebarStockLength} ({lenUnit})</label>
                  <input type="number" min={2} step={1} dir="ltr" className={inputCls} value={state.rebarStockLength} onChange={(e) => numField("rebarStockLength", Number(e.target.value))} />
                </div>
                <div>
                  <label className={labelCls}>{copy.labels.rebarLapWastePct}</label>
                  <input type="number" min={0} max={30} step={1} dir="ltr" className={inputCls} value={state.rebarLapWastePct} onChange={(e) => numField("rebarLapWastePct", Number(e.target.value))} />
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-[11px]">
                {REBAR_SPACING_PRESETS_IN.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => onChange({ ...state, rebarSpacing: isImp ? s : Math.round(s * 2.54) })}
                    className="rounded border border-slate-300 bg-slate-50 px-2 py-0.5 font-medium dark:border-slate-700 dark:bg-slate-800"
                  >
                    <bdi dir="ltr">{isImp ? `${s} in` : `${Math.round(s * 2.54)} cm`}</bdi>
                  </button>
                ))}
                <label className="flex cursor-pointer items-center gap-1.5 text-slate-700 dark:text-slate-300">
                  <input type="checkbox" checked={state.rebarEdgeBars} onChange={(e) => onChange({ ...state, rebarEdgeBars: e.target.checked })} className="h-3.5 w-3.5 rounded text-amber-500" />
                  <span>{copy.labels.rebarEdgeBars}</span>
                </label>
                <label className="flex cursor-pointer items-center gap-1.5 text-slate-700 dark:text-slate-300">
                  <input type="checkbox" checked={state.includeChairs} onChange={(e) => onChange({ ...state, includeChairs: e.target.checked })} className="h-3.5 w-3.5 rounded text-amber-500" />
                  <span>{copy.labels.includeChairs}</span>
                </label>
              </div>
            </div>
          )}

          {state.reinforcementType === "mesh" && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>{copy.labels.meshSheetArea} ({areaUnit})</label>
                <input type="number" min={1} step="1" dir="ltr" className={inputCls} value={state.meshSheetArea} onChange={(e) => numField("meshSheetArea", Number(e.target.value))} />
              </div>
              <div>
                <label className={labelCls}>{copy.labels.meshLapPct}</label>
                <input type="number" min={0} max={30} step={1} dir="ltr" className={inputCls} value={state.meshLapPct} onChange={(e) => numField("meshLapPct", Number(e.target.value))} />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Subbase & Forms */}
      {!compact && (
        <details className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
          <summary className="cursor-pointer text-xs font-semibold text-slate-800 dark:text-slate-200">
            {copy.labels.subbaseTitle}
          </summary>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div>
              <label className={labelCls}>{copy.labels.gravelDepth} ({thickUnit})</label>
              <input type="number" min={0} step="0.5" dir="ltr" className={inputCls} value={state.gravelDepth} onChange={(e) => numField("gravelDepth", Number(e.target.value))} />
            </div>
            <div>
              <label className={labelCls}>{copy.labels.gravelCompaction}</label>
              <input type="number" min={1} max={1.6} step="0.05" dir="ltr" className={inputCls} value={state.gravelCompactionFactor} onChange={(e) => numField("gravelCompactionFactor", Number(e.target.value))} />
            </div>
            <div>
              <label className={labelCls}>{copy.labels.vaporOverlapPct}</label>
              <input type="number" min={0} max={30} step={1} dir="ltr" className={inputCls} value={state.vaporBarrierOverlapPct} onChange={(e) => numField("vaporBarrierOverlapPct", Number(e.target.value))} />
            </div>
            <div>
              <label className={labelCls}>{copy.labels.formBoardLength} ({lenUnit})</label>
              <input type="number" min={1} step="1" dir="ltr" className={inputCls} value={state.formBoardLength} onChange={(e) => numField("formBoardLength", Number(e.target.value))} />
            </div>
            <div>
              <label className={labelCls}>{copy.labels.stakeSpacing} ({lenUnit})</label>
              <input type="number" min={1} step="0.5" dir="ltr" className={inputCls} value={state.stakeSpacing} onChange={(e) => numField("stakeSpacing", Number(e.target.value))} />
            </div>
            <div className="flex items-end">
              <label className="flex cursor-pointer items-center gap-2 pb-1.5 text-xs text-slate-700 dark:text-slate-300">
                <input type="checkbox" checked={state.includeInsulation} onChange={(e) => onChange({ ...state, includeInsulation: e.target.checked })} className="h-4 w-4 rounded text-amber-500" />
                <span>{copy.labels.includeInsulation}</span>
              </label>
            </div>
          </div>
        </details>
      )}

      {/* Costs */}
      {!compact && (
        <details className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
          <summary className="cursor-pointer text-xs font-semibold text-slate-800 dark:text-slate-200">
            {copy.labels.costsTitle}
          </summary>
          <p className="mt-2 text-[11px] text-amber-700 dark:text-amber-300">{copy.examplePricesNote}</p>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div>
              <label className={labelCls}>{copy.labels.readyMixPrice} ({volUnit})</label>
              <input type="number" min={0} step="1" dir="ltr" className={inputCls} value={state.readyMixPricePerUnit} onChange={(e) => numField("readyMixPricePerUnit", Number(e.target.value))} />
            </div>
            <div>
              <label className={labelCls}>{copy.labels.bagPrice}</label>
              <input type="number" min={0} step="0.25" dir="ltr" className={inputCls} value={state.bagPrice} onChange={(e) => numField("bagPrice", Number(e.target.value))} />
            </div>
            <div>
              <label className={labelCls}>{copy.labels.rebarPricePerStick}</label>
              <input type="number" min={0} step="0.5" dir="ltr" className={inputCls} value={state.rebarPricePerStick} onChange={(e) => numField("rebarPricePerStick", Number(e.target.value))} />
            </div>
            <div>
              <label className={labelCls}>{copy.labels.meshPricePerSheet}</label>
              <input type="number" min={0} step="0.5" dir="ltr" className={inputCls} value={state.meshPricePerSheet} onChange={(e) => numField("meshPricePerSheet", Number(e.target.value))} />
            </div>
            <div>
              <label className={labelCls}>{copy.labels.gravelPricePerTon} ({wtUnit})</label>
              <input type="number" min={0} step="1" dir="ltr" className={inputCls} value={state.gravelPricePerTon} onChange={(e) => numField("gravelPricePerTon", Number(e.target.value))} />
            </div>
            <div>
              <label className={labelCls}>{copy.labels.deliveryFee}</label>
              <input type="number" min={0} step="5" dir="ltr" className={inputCls} value={state.deliveryFee} onChange={(e) => numField("deliveryFee", Number(e.target.value))} />
            </div>
            <div>
              <label className={labelCls}>{copy.labels.shortLoadFee}</label>
              <input type="number" min={0} step="5" dir="ltr" className={inputCls} value={state.shortLoadFee} onChange={(e) => numField("shortLoadFee", Number(e.target.value))} />
            </div>
            <div>
              <label className={labelCls}>{copy.labels.pumpOrLaborFee}</label>
              <input type="number" min={0} step="25" dir="ltr" className={inputCls} value={state.pumpOrLaborFee} onChange={(e) => numField("pumpOrLaborFee", Number(e.target.value))} />
            </div>
          </div>
        </details>
      )}
    </div>
  );
}

export function ConcreteSlabEnhanced({ locale }: ConcreteSlabEnhancedProps) {
  const uid = useId();
  const copy = useMemo(() => getModernPhase6Bundle(locale).concreteSlab, [locale]);

  const [compareMode, setCompareMode] = useState(false);
  const [rawA, setRawA] = useState<SlabScenarioInput>(() => createDefaultSlabScenarioA());
  const [rawB, setRawB] = useState<SlabScenarioInput>(() => createDefaultSlabScenarioB());
  const [debouncedA, setDebouncedA] = useState<SlabScenarioInput>(rawA);
  const [debouncedB, setDebouncedB] = useState<SlabScenarioInput>(rawB);
  const [showCurveTable, setShowCurveTable] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => {
      setDebouncedA(rawA);
      setDebouncedB(rawB);
    }, 80);
    return () => clearTimeout(id);
  }, [rawA, rawB]);

  const resA = useMemo(() => calculateConcreteSlab(debouncedA), [debouncedA]);
  const resB = useMemo(() => calculateConcreteSlab(debouncedB), [debouncedB]);

  const isImpA = debouncedA.unitSystem === "imperial";
  const volLabelA = isImpA ? "yd³" : "m³";
  const primaryVolA = isImpA ? resA.totalWithWasteYd3 : resA.totalWithWasteM3;
  const primaryVolB = debouncedB.unitSystem === "imperial" ? resB.totalWithWasteYd3 : resB.totalWithWasteM3;

  const donutSegments = useMemo(() => {
    if (resA.hasAnyCost) {
      return [
        {
          label: copy.materialModes[debouncedA.materialMode],
          value: resA.concreteCost,
          displayValue: fmtCurrency(resA.concreteCost, debouncedA.currency, locale),
          color: "#f59e0b",
        },
        {
          label: copy.labels.reinforcement,
          value: resA.reinforcementCost,
          displayValue: fmtCurrency(resA.reinforcementCost, debouncedA.currency, locale),
          color: "#0ea5e9",
        },
        {
          label: copy.outputs.gravelCompacted,
          value: resA.gravelCost,
          displayValue: fmtCurrency(resA.gravelCost, debouncedA.currency, locale),
          color: "#10b981",
        },
        {
          label: copy.outputs.formBoards,
          value: resA.formsVaporInsCost + resA.deliveryLaborCost,
          displayValue: fmtCurrency(resA.formsVaporInsCost + resA.deliveryLaborCost, debouncedA.currency, locale),
          color: "#8b5cf6",
        },
      ].filter((s) => s.value > 0);
    }

    const netV = isImpA ? resA.netSlabVolFt3 / 27 : resA.netSlabVolFt3 * 0.028316846592;
    const wasteV = isImpA ? resA.wasteVolFt3 / 27 : resA.wasteVolFt3 * 0.028316846592;
    const edgeV = isImpA ? resA.thickenedEdgeVolFt3 / 27 : resA.thickenedEdgeVolFt3 * 0.028316846592;
    return [
      { label: copy.outputs.netVolume, value: netV, displayValue: `${fmtNum(netV, locale)} ${volLabelA}`, color: "#f59e0b" },
      { label: copy.outputs.wasteVolume, value: wasteV, displayValue: `${fmtNum(wasteV, locale)} ${volLabelA}`, color: "#0ea5e9" },
      ...(edgeV > 0
        ? [{ label: copy.outputs.edgeVolume, value: edgeV, displayValue: `${fmtNum(edgeV, locale)} ${volLabelA}`, color: "#10b981" }]
        : []),
    ];
  }, [resA, debouncedA, isImpA, volLabelA, copy, locale]);

  const methodBarItems = useMemo(
    () => [
      { label: copy.materialModes.readyMix, valueA: resA.readyMixMethodCost },
      { label: copy.materialModes.bagged, valueA: resA.baggedMethodCost },
      { label: copy.materialModes.siteMixed, valueA: resA.siteMixedMethodCost },
    ],
    [resA, copy.materialModes]
  );

  const lineSeries = useMemo(() => {
    const out = [
      {
        id: "volA",
        label: `${copy.shared.scenarioA} (${volLabelA})`,
        color: "#f59e0b",
        fillColor: "rgba(245,158,11,0.12)",
        points: resA.thicknessCurve.map((p) => ({
          x: p.thicknessDisplay,
          y: isImpA ? p.volumeWithWasteYd3 : p.volumeWithWasteM3,
        })),
      },
    ];
    if (compareMode && resB.ok) {
      out.push({
        id: "volB",
        label: `${copy.shared.scenarioB} (${debouncedB.unitSystem === "imperial" ? "yd³" : "m³"})`,
        color: "#0ea5e9",
        fillColor: "rgba(14,165,233,0.08)",
        points: resB.thicknessCurve.map((p) => ({
          x: p.thicknessDisplay,
          y: debouncedB.unitSystem === "imperial" ? p.volumeWithWasteYd3 : p.volumeWithWasteM3,
        })),
      });
    }
    return out;
  }, [resA.thicknessCurve, resB.thicknessCurve, resB.ok, compareMode, isImpA, debouncedB.unitSystem, volLabelA, copy.shared]);

  const deltaRows: DeltaRow[] = useMemo(
    () => [
      {
        key: "vol",
        label: copy.outputs.totalVolume,
        displayA: `${fmtNum(primaryVolA, locale)} ${volLabelA}`,
        displayB: `${fmtNum(primaryVolB, locale)} ${debouncedB.unitSystem === "imperial" ? "yd³" : "m³"}`,
        valueA: primaryVolA,
        valueB: primaryVolB,
        formatDelta: (d) => `${fmtNum(d, locale)} ${volLabelA}`,
        betterWhen: "lower",
      },
      {
        key: "bags",
        label: copy.outputs.bagsNeeded,
        displayA: fmtNum(resA.bagsNeeded, locale, 0),
        displayB: fmtNum(resB.bagsNeeded, locale, 0),
        valueA: resA.bagsNeeded,
        valueB: resB.bagsNeeded,
        formatDelta: (d) => fmtNum(d, locale, 0),
        betterWhen: "lower",
      },
      {
        key: "cost",
        label: copy.outputs.totalCost,
        displayA: fmtCurrency(resA.totalProjectCost, debouncedA.currency, locale),
        displayB: fmtCurrency(resB.totalProjectCost, debouncedB.currency, locale),
        valueA: resA.totalProjectCost,
        valueB: resB.totalProjectCost,
        formatDelta: (d) => fmtCurrency(d, debouncedA.currency, locale),
        betterWhen: "lower",
      },
    ],
    [primaryVolA, primaryVolB, volLabelA, resA, resB, debouncedA.currency, debouncedB.currency, debouncedB.unitSystem, copy.outputs, locale]
  );

  const handleCopySummary = () => {
    if (!resA.ok) return;
    const text = [
      `${copy.heading}`,
      `${copy.outputs.totalVolume}: ${fmtNum(primaryVolA, locale)} ${volLabelA} (${fmtNum(resA.totalWithWasteFt3, locale)} ft³ / ${fmtNum(resA.totalWithWasteM3, locale)} m³)`,
      `${copy.outputs.bagsNeeded}: ${resA.bagsNeeded} | ${copy.outputs.rebarSticks}: ${resA.rebarSticks}`,
      `${copy.outputs.totalCost}: ${fmtCurrency(resA.totalProjectCost, debouncedA.currency, locale)}`,
    ].join("\n");
    navigator.clipboard?.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    }).catch(() => {});
  };

  const getCsvRows = (): CsvCell[][] => [
    [copy.csv.sectionMeta],
    [copy.csv.colField, copy.csv.colValueA, ...(compareMode ? [copy.csv.colValueB, copy.csv.colDelta] : [])],
    ["Calculator", "concrete-slab", ...(compareMode ? ["concrete-slab", ""] : [])],
    ["Unit System", debouncedA.unitSystem, ...(compareMode ? [debouncedB.unitSystem, ""] : [])],
    ["Shape", debouncedA.shape, ...(compareMode ? [debouncedB.shape, ""] : [])],
    [],
    [copy.csv.sectionSummary],
    [copy.outputs.area, csvNum(isImpA ? resA.areaFt2 : resA.areaM2, 2), ...(compareMode ? [csvNum(debouncedB.unitSystem === "imperial" ? resB.areaFt2 : resB.areaM2, 2), ""] : [])],
    [copy.outputs.netVolume, csvNum(isImpA ? resA.netTotalVolYd3 : resA.netTotalVolM3, 3), ...(compareMode ? [csvNum(debouncedB.unitSystem === "imperial" ? resB.netTotalVolYd3 : resB.netTotalVolM3, 3), ""] : [])],
    [copy.outputs.totalVolume, csvNum(primaryVolA, 3), ...(compareMode ? [csvNum(primaryVolB, 3), csvNum(primaryVolB - primaryVolA, 3)] : [])],
    [copy.outputs.bagsNeeded, resA.bagsNeeded, ...(compareMode ? [resB.bagsNeeded, resB.bagsNeeded - resA.bagsNeeded] : [])],
    [copy.outputs.rebarTotalLength, csvNum(isImpA ? resA.rebarLengthTotalFt : resA.rebarLengthTotalM, 2), ...(compareMode ? [csvNum(debouncedB.unitSystem === "imperial" ? resB.rebarLengthTotalFt : resB.rebarLengthTotalM, 2), ""] : [])],
    [copy.outputs.totalCost, csvNum(resA.totalProjectCost, 2), ...(compareMode ? [csvNum(resB.totalProjectCost, 2), csvNum(resB.totalProjectCost - resA.totalProjectCost, 2)] : [])],
    [],
    [copy.csv.sectionCurve],
    [copy.outputs.colThick, copy.outputs.colVol, copy.outputs.bagsNeeded, copy.outputs.totalCost],
    ...resA.thicknessCurve.map((pt) => [
      pt.thicknessDisplay,
      csvNum(isImpA ? pt.volumeWithWasteYd3 : pt.volumeWithWasteM3, 3),
      pt.bagsCount,
      csvNum(pt.totalCost, 2),
    ]),
  ];

  const errorMessages = resA.errors.map((e) => copy.errors[e] ?? e);
  const currentThickX = isImpA ? debouncedA.thickness : debouncedA.thickness * 10;

  return (
    <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-[#0b1521]">
      {/* Mode bar + CSV */}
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

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopySummary}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
          >
            {copied ? copy.labels.copied : copy.labels.copySummary}
          </button>
          <CsvExportButton label={copy.shared.exportCsv} slug="concrete-slab" getRows={getCsvRows} />
        </div>
      </div>

      {!compareMode ? (
        <>
          <SlabFormPanel prefix={`${uid}-a`} state={rawA} onChange={setRawA} copy={copy} />

          {/* Errors / Warnings */}
          {errorMessages.length > 0 && (
            <div className="rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs font-medium text-rose-800 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-200">
              {errorMessages.join(" ")}
            </div>
          )}

          {resA.ok && (resA.thinWarning || resA.thickWarning || resA.shortLoadTriggered) && (
            <div className="space-y-1 rounded-xl border border-amber-300 bg-amber-50/80 p-3 text-xs text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200">
              {resA.thinWarning && <p>{copy.warnings.thinSlab}</p>}
              {resA.thickWarning && <p>{copy.warnings.thickSlab}</p>}
              {resA.shortLoadTriggered && <p>{copy.warnings.shortLoadTriggered}</p>}
            </div>
          )}

          {resA.ok && (
            <div className="space-y-6">
              {/* KPI Grid */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-amber-300/70 bg-amber-50/70 p-4 dark:border-amber-500/35 dark:bg-amber-500/10">
                  <div className="text-xs font-medium text-amber-800 dark:text-amber-300">{copy.outputs.totalVolume}</div>
                  <div className="mt-1 text-2xl font-extrabold tabular-nums text-slate-950 dark:text-white">
                    <bdi dir="ltr">{fmtNum(primaryVolA, locale)} {volLabelA}</bdi>
                  </div>
                  <div className="mt-1 text-[11px] text-slate-600 dark:text-slate-300">
                    <bdi dir="ltr">
                      {fmtNum(resA.totalWithWasteFt3, locale)} ft³ · {fmtNum(resA.totalWithWasteM3, locale)} m³
                    </bdi>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
                  <div className="text-xs font-medium text-slate-600 dark:text-slate-400">
                    {debouncedA.materialMode === "readyMix"
                      ? copy.outputs.truckLoads
                      : debouncedA.materialMode === "bagged"
                        ? copy.outputs.bagsNeeded
                        : copy.outputs.cementNeeded}
                  </div>
                  <div className="mt-1 text-2xl font-extrabold tabular-nums text-slate-950 dark:text-white">
                    {debouncedA.materialMode === "readyMix" && (
                      <bdi dir="ltr">{fmtNum(resA.truckLoads, locale, 0)}</bdi>
                    )}
                    {debouncedA.materialMode === "bagged" && (
                      <bdi dir="ltr">{fmtNum(resA.bagsNeeded, locale, 0)}</bdi>
                    )}
                    {debouncedA.materialMode === "siteMixed" && (
                      <bdi dir="ltr">{isImpA ? `${fmtNum(resA.cementBags94lb, locale, 0)} × 94 lb` : `${fmtNum(resA.cementBags50kg, locale, 0)} × 50 kg`}</bdi>
                    )}
                  </div>
                  <div className="mt-1 text-[11px] text-slate-600 dark:text-slate-300">
                    <bdi dir="ltr">
                      {copy.outputs.bagsEquivalents}: {resA.bags40LbEq} (40lb) · {resA.bags60LbEq} (60lb) · {resA.bags80LbEq} (80lb)
                    </bdi>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
                  <div className="text-xs font-medium text-slate-600 dark:text-slate-400">
                    {debouncedA.reinforcementType === "rebar"
                      ? copy.outputs.rebarSticks
                      : debouncedA.reinforcementType === "mesh"
                        ? copy.outputs.meshSheets
                        : copy.outputs.area}
                  </div>
                  <div className="mt-1 text-2xl font-extrabold tabular-nums text-slate-950 dark:text-white">
                    {debouncedA.reinforcementType === "rebar" && (
                      <bdi dir="ltr">{fmtNum(resA.rebarSticks, locale, 0)}</bdi>
                    )}
                    {debouncedA.reinforcementType === "mesh" && (
                      <bdi dir="ltr">{fmtNum(resA.meshSheets, locale, 0)}</bdi>
                    )}
                    {debouncedA.reinforcementType === "none" && (
                      <bdi dir="ltr">{fmtNum(isImpA ? resA.areaFt2 : resA.areaM2, locale)} {isImpA ? "ft²" : "m²"}</bdi>
                    )}
                  </div>
                  <div className="mt-1 text-[11px] text-slate-600 dark:text-slate-300">
                    {debouncedA.reinforcementType === "rebar" ? (
                      <bdi dir="ltr">
                        {fmtNum(isImpA ? resA.rebarLengthTotalFt : resA.rebarLengthTotalM, locale, 1)} {isImpA ? "ft" : "m"} · {fmtNum(isImpA ? resA.rebarWeightLb : resA.rebarWeightKg, locale, 0)} {isImpA ? "lb" : "kg"}
                      </bdi>
                    ) : (
                      <bdi dir="ltr">
                        {copy.outputs.gravelCompacted}: {fmtNum(isImpA ? resA.gravelCompactedVolYd3 : resA.gravelCompactedVolM3, locale)} {volLabelA}
                      </bdi>
                    )}
                  </div>
                </div>

                <div className="rounded-xl border border-emerald-300/60 bg-emerald-50/60 p-4 dark:border-emerald-500/35 dark:bg-emerald-500/10">
                  <div className="text-xs font-medium text-emerald-800 dark:text-emerald-300">{copy.outputs.totalCost}</div>
                  <div className="mt-1 text-2xl font-extrabold tabular-nums text-slate-950 dark:text-white">
                    <bdi dir="ltr">
                      {resA.hasAnyCost
                        ? fmtCurrency(resA.totalProjectCost, debouncedA.currency, locale)
                        : copy.outputs.costNotEntered}
                    </bdi>
                  </div>
                  <div className="mt-1 text-[11px] text-slate-600 dark:text-slate-300">
                    <bdi dir="ltr">
                      {copy.outputs.costPerArea}: {fmtCurrency(isImpA ? resA.costPerSqFt : resA.costPerSqM, debouncedA.currency, locale)}/{isImpA ? "ft²" : "m²"}
                    </bdi>
                  </div>
                </div>
              </div>

              {/* Detailed Engineering Spec Strip */}
              <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 text-xs sm:grid-cols-4 dark:border-slate-800 dark:bg-slate-900/40">
                <div>
                  <div className="text-slate-500 dark:text-slate-400">{copy.outputs.area} &amp; {copy.outputs.perimeter}</div>
                  <div className="mt-0.5 font-bold tabular-nums"><bdi dir="ltr">{fmtNum(isImpA ? resA.areaFt2 : resA.areaM2, locale, 1)} {isImpA ? "ft²" : "m²"} · {fmtNum(isImpA ? resA.perimeterFt : resA.perimeterM, locale, 1)} {isImpA ? "ft" : "m"}</bdi></div>
                </div>
                <div>
                  <div className="text-slate-500 dark:text-slate-400">{copy.outputs.totalWeight}</div>
                  <div className="mt-0.5 font-bold tabular-nums"><bdi dir="ltr">{fmtNum(isImpA ? resA.concreteWeightShortTons : resA.concreteWeightMetricTonnes, locale)} {isImpA ? "short tons" : "t"}</bdi></div>
                </div>
                <div>
                  <div className="text-slate-500 dark:text-slate-400">{copy.outputs.gravelCompacted}</div>
                  <div className="mt-0.5 font-bold tabular-nums"><bdi dir="ltr">{fmtNum(isImpA ? resA.gravelWeightShortTons : resA.gravelWeightMetricTonnes, locale)} {isImpA ? "tons" : "t"} ({fmtNum(isImpA ? resA.gravelCompactedVolYd3 : resA.gravelCompactedVolM3, locale)} {volLabelA})</bdi></div>
                </div>
                <div>
                  <div className="text-slate-500 dark:text-slate-400">{copy.outputs.controlJointSpacing}</div>
                  <div className="mt-0.5 font-bold tabular-nums"><bdi dir="ltr">{isImpA ? `${fmtNum(resA.controlJointSpacingMinIn / 12, locale, 1)}–${fmtNum(resA.controlJointSpacingMaxIn / 12, locale, 1)} ft` : `${fmtNum(resA.controlJointSpacingMinMm / 1000, locale, 2)}–${fmtNum(resA.controlJointSpacingMaxMm / 1000, locale, 2)} m`}</bdi></div>
                </div>
                {debouncedA.materialMode === "siteMixed" && (
                  <>
                    <div>
                      <div className="text-slate-500 dark:text-slate-400">{copy.outputs.sandNeeded}</div>
                      <div className="mt-0.5 font-bold tabular-nums"><bdi dir="ltr">{fmtNum(isImpA ? resA.sandVolYd3 : resA.sandVolM3, locale)} {volLabelA}</bdi></div>
                    </div>
                    <div>
                      <div className="text-slate-500 dark:text-slate-400">{copy.outputs.aggregateNeeded}</div>
                      <div className="mt-0.5 font-bold tabular-nums"><bdi dir="ltr">{fmtNum(isImpA ? resA.aggregateVolYd3 : resA.aggregateVolM3, locale)} {volLabelA}</bdi></div>
                    </div>
                  </>
                )}
                <div>
                  <div className="text-slate-500 dark:text-slate-400">{copy.outputs.formBoards} &amp; {copy.outputs.stakesCount}</div>
                  <div className="mt-0.5 font-bold tabular-nums"><bdi dir="ltr">{resA.formBoards} / {resA.stakesCount}</bdi></div>
                </div>
                <div>
                  <div className="text-slate-500 dark:text-slate-400">{copy.outputs.vaporBarrierArea}</div>
                  <div className="mt-0.5 font-bold tabular-nums"><bdi dir="ltr">{fmtNum(isImpA ? resA.vaporBarrierFt2 : resA.vaporBarrierM2, locale, 1)} {isImpA ? "ft²" : "m²"}</bdi></div>
                </div>
              </div>

              {/* Method comparison table */}
              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <div className="border-b border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-800 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-100">
                  {copy.outputs.methodCompareTitle}
                </div>
                <table className="w-full min-w-[440px] text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-600 dark:border-slate-800 dark:text-slate-400">
                      <th className="px-3 py-2 text-start">{copy.outputs.colMethod}</th>
                      <th className="px-3 py-2 text-end">{copy.outputs.colQty}</th>
                      <th className="px-3 py-2 text-end">{copy.outputs.colCost}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    <tr>
                      <td className="px-3 py-2 font-medium">{copy.materialModes.readyMix}</td>
                      <td className="px-3 py-2 text-end tabular-nums"><bdi dir="ltr">{fmtNum(primaryVolA, locale)} {volLabelA} ({resA.truckLoads})</bdi></td>
                      <td className="px-3 py-2 text-end font-semibold tabular-nums"><bdi dir="ltr">{fmtCurrency(resA.readyMixMethodCost, debouncedA.currency, locale)}</bdi></td>
                    </tr>
                    <tr>
                      <td className="px-3 py-2 font-medium">{copy.materialModes.bagged}</td>
                      <td className="px-3 py-2 text-end tabular-nums"><bdi dir="ltr">{resA.bagsNeeded}</bdi></td>
                      <td className="px-3 py-2 text-end font-semibold tabular-nums"><bdi dir="ltr">{fmtCurrency(resA.baggedMethodCost, debouncedA.currency, locale)}</bdi></td>
                    </tr>
                    <tr>
                      <td className="px-3 py-2 font-medium">{copy.materialModes.siteMixed}</td>
                      <td className="px-3 py-2 text-end tabular-nums"><bdi dir="ltr">{isImpA ? `${resA.cementBags94lb} × 94 lb` : `${resA.cementBags50kg} × 50 kg`}</bdi></td>
                      <td className="px-3 py-2 text-end font-semibold tabular-nums"><bdi dir="ltr">{fmtCurrency(resA.siteMixedMethodCost, debouncedA.currency, locale)}</bdi></td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* 3 Charts */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                    {resA.hasAnyCost ? copy.charts.donutTitleCost : copy.charts.donutTitleVol}
                  </div>
                  <DonutChart
                    segments={donutSegments}
                    centerLabel={resA.hasAnyCost ? copy.outputs.totalCost : copy.outputs.totalVolume}
                    centerValue={
                      resA.hasAnyCost
                        ? fmtCurrency(resA.totalProjectCost, debouncedA.currency, locale)
                        : `${fmtNum(primaryVolA, locale)} ${volLabelA}`
                    }
                    ariaLabel={copy.charts.donutAria}
                  />
                </div>

                <LiveBarChart
                  title={copy.charts.barTitle}
                  ariaLabel={copy.charts.barAria}
                  items={methodBarItems}
                  labelA={copy.charts.barCostLabel}
                  colorA="#f59e0b"
                  yFormat={(v) => fmtCurrency(v, debouncedA.currency, locale)}
                  emptyLabel={copy.charts.emptyChart}
                />
              </div>

              <div className="space-y-2">
                <LiveLineChart
                  title={copy.charts.lineTitle}
                  ariaLabel={copy.charts.lineAria}
                  series={lineSeries}
                  xLabel={`${copy.charts.lineX} (${isImpA ? "in" : "mm"})`}
                  yLabel={`${copy.charts.lineYVol} (${volLabelA})`}
                  xFormat={(x) => `${Math.round(x * 10) / 10} ${isImpA ? "in" : "mm"}`}
                  yFormat={(y) => `${fmtNum(y, locale, 2)} ${volLabelA}`}
                  markers={[{ x: currentThickX, y: primaryVolA, color: "#10b981", label: copy.charts.currentMarker }]}
                  emptyLabel={copy.charts.emptyChart}
                />

                <button
                  type="button"
                  onClick={() => setShowCurveTable((v) => !v)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
                >
                  {showCurveTable ? copy.labels.hideDataTable : copy.labels.showDataTable}
                </button>

                {showCurveTable && (
                  <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                    <table className="w-full min-w-[440px] text-xs">
                      <thead className="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        <tr>
                          <th className="px-3 py-2 text-start">{copy.outputs.colThick} ({isImpA ? "in" : "mm"})</th>
                          <th className="px-3 py-2 text-end">{copy.outputs.colVol} ({volLabelA})</th>
                          <th className="px-3 py-2 text-end">{copy.outputs.bagsNeeded}</th>
                          <th className="px-3 py-2 text-end">{copy.outputs.totalCost}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {resA.thicknessCurve.map((pt) => (
                          <tr key={pt.thicknessDisplay}>
                            <td className="px-3 py-1.5 font-medium tabular-nums"><bdi dir="ltr">{pt.thicknessDisplay}</bdi></td>
                            <td className="px-3 py-1.5 text-end tabular-nums"><bdi dir="ltr">{fmtNum(isImpA ? pt.volumeWithWasteYd3 : pt.volumeWithWasteM3, locale, 2)}</bdi></td>
                            <td className="px-3 py-1.5 text-end tabular-nums"><bdi dir="ltr">{pt.bagsCount}</bdi></td>
                            <td className="px-3 py-1.5 text-end font-semibold tabular-nums"><bdi dir="ltr">{fmtCurrency(pt.totalCost, debouncedA.currency, locale)}</bdi></td>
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
              setRawA(createDefaultSlabScenarioA());
              setRawB(createDefaultSlabScenarioB());
            }}
            panelA={<SlabFormPanel prefix={`${uid}-ca`} state={rawA} onChange={setRawA} copy={copy} compact />}
            panelB={<SlabFormPanel prefix={`${uid}-cb`} state={rawB} onChange={setRawB} copy={copy} compact />}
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
            xLabel={`${copy.charts.lineX} (${isImpA ? "in" : "mm"})`}
            yLabel={`${copy.charts.lineYVol} (${volLabelA})`}
            xFormat={(x) => `${Math.round(x * 10) / 10}`}
            yFormat={(y) => `${fmtNum(y, locale, 2)}`}
            emptyLabel={copy.charts.emptyChart}
          />
        </div>
      )}

      {/* Disclaimers */}
      <div className="space-y-1 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 text-[11px] leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-400">
        <p>{copy.controlJointNote}</p>
        <p className="font-medium text-slate-700 dark:text-slate-300">{copy.disclaimerNote}</p>
      </div>
    </div>
  );
}
