"use client";

import React, { useEffect, useId, useMemo, useState } from "react";
import { getModernPhase6Bundle } from "@/i18n/expansion/modern6";
import type { EvChargingModernCopy } from "@/i18n/expansion/modern6/types";
import type { LocaleCode } from "@/i18n/translations";
import {
  CHARGER_POWER_PRESETS_KW,
  CURRENCY_META,
  EV_LIMITS,
  ICE_FUEL_PRESETS,
  VEHICLE_CLASS_PRESETS,
  type ChargeSourceKey,
  type CurrencyCode,
  type DrivingPeriod,
  type EvDistanceUnit,
  type EvEfficiencyUnit,
  type IceFuelType,
  type VehicleClassId,
} from "@/lib/expansion/evChargingConfig";
import {
  calculateEvCharging,
  convertEvDistanceUnits,
  convertEvEfficiencyUnit,
  createDefaultEvScenarioA,
  createDefaultEvScenarioB,
  kwhPer100KmToUnit,
  type EvScenarioInput,
} from "@/lib/expansion/evChargingMath";
import { LiveBarChart, LiveLineChart } from "@/components/expansion/shared/LiveChart";
import { DonutChart } from "@/components/viral/SimpleChart";
import { ScenarioCompare, type DeltaRow } from "@/components/expansion/shared/ScenarioCompare";
import { CsvExportButton, csvNum, type CsvCell } from "@/components/expansion/shared/CsvExportButton";

interface EvChargingCostEnhancedProps {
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

function EvFormPanel({
  prefix,
  state,
  onChange,
  copy,
  compact = false,
}: {
  prefix: string;
  state: EvScenarioInput;
  onChange: (next: EvScenarioInput) => void;
  copy: EvChargingModernCopy;
  compact?: boolean;
}) {
  const numField = (key: keyof EvScenarioInput, val: number) =>
    onChange({ ...state, [key]: Number.isFinite(val) ? val : 0 });

  const inputCls =
    "w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 tabular-nums focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20 dark:border-slate-700 dark:bg-[#0b1521] dark:text-slate-100";
  const labelCls = "mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300";

  return (
    <div className="space-y-4">
      {/* Distance unit + Currency + Vehicle Preset */}
      <div className={`grid grid-cols-1 gap-3 ${compact ? "sm:grid-cols-2" : "sm:grid-cols-3"}`}>
        <div>
          <span className={labelCls}>{copy.labels.distanceUnit}</span>
          <div className="flex rounded-lg border border-slate-300 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-slate-900">
            {(["km", "mi"] as EvDistanceUnit[]).map((du) => (
              <button
                key={du}
                type="button"
                onClick={() => onChange(convertEvDistanceUnits(state, du))}
                className={`flex-1 rounded-md px-2 py-1.5 text-xs font-semibold transition-colors ${
                  state.distanceUnit === du
                    ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400"
                }`}
              >
                {copy.distanceUnits[du]}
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
          <label htmlFor={`${prefix}-vclass`} className={labelCls}>{copy.labels.vehicleClass}</label>
          <select
            id={`${prefix}-vclass`}
            className={inputCls}
            value={state.vehicleClass}
            onChange={(e) => {
              const vc = e.target.value as VehicleClassId;
              const preset = VEHICLE_CLASS_PRESETS[vc];
              onChange({
                ...state,
                vehicleClass: vc,
                batteryKwh: preset.batteryKwh,
                efficiencyValue: Math.round(kwhPer100KmToUnit(preset.kwhPer100Km, state.efficiencyUnit) * 100) / 100,
              });
            }}
          >
            {(["compact", "sedan", "suv", "van"] as VehicleClassId[]).map((vc) => (
              <option key={vc} value={vc}>{copy.vehicleClasses[vc]}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Efficiency, Battery, Start/Target SoC, Distance, Cold */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <div>
          <label htmlFor={`${prefix}-eff`} className={labelCls}>{copy.labels.efficiencyValue}</label>
          <input id={`${prefix}-eff`} type="number" min={0.1} step="0.1" dir="ltr" className={inputCls} value={state.efficiencyValue} onChange={(e) => numField("efficiencyValue", Number(e.target.value))} />
        </div>
        <div>
          <label htmlFor={`${prefix}-effu`} className={labelCls}>{copy.labels.efficiencyUnit}</label>
          <select
            id={`${prefix}-effu`}
            className={inputCls}
            value={state.efficiencyUnit}
            onChange={(e) => onChange(convertEvEfficiencyUnit(state, e.target.value as EvEfficiencyUnit))}
          >
            {(["kwhPer100Km", "kwhPer100Mi", "miPerKwh", "kmPerKwh"] as EvEfficiencyUnit[]).map((eu) => (
              <option key={eu} value={eu}>{copy.efficiencyUnits[eu]}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`${prefix}-bat`} className={labelCls}>{copy.labels.batteryKwh}</label>
          <input id={`${prefix}-bat`} type="number" min={EV_LIMITS.minBatteryKwh} max={EV_LIMITS.maxBatteryKwh} step="1" dir="ltr" className={inputCls} value={state.batteryKwh} onChange={(e) => numField("batteryKwh", Number(e.target.value))} />
        </div>
        <div>
          <label htmlFor={`${prefix}-ssoc`} className={labelCls}>{copy.labels.startSocPct}</label>
          <input id={`${prefix}-ssoc`} type="number" min={0} max={99} step={5} dir="ltr" className={inputCls} value={state.startSocPct} onChange={(e) => numField("startSocPct", Number(e.target.value))} />
        </div>
        <div>
          <label htmlFor={`${prefix}-tsoc`} className={labelCls}>{copy.labels.targetSocPct}</label>
          <input id={`${prefix}-tsoc`} type="number" min={1} max={100} step={5} dir="ltr" className={inputCls} value={state.targetSocPct} onChange={(e) => numField("targetSocPct", Number(e.target.value))} />
        </div>
        <div>
          <label htmlFor={`${prefix}-cold`} className={labelCls}>{copy.labels.coldPenaltyPct}</label>
          <input id={`${prefix}-cold`} type="number" min={0} max={EV_LIMITS.maxColdPenaltyPct} step={5} dir="ltr" className={inputCls} value={state.coldPenaltyPct} onChange={(e) => numField("coldPenaltyPct", Number(e.target.value))} />
        </div>
      </div>

      {/* Driving distance + period */}
      <div className="grid grid-cols-2 gap-3 max-w-md">
        <div>
          <label htmlFor={`${prefix}-dist`} className={labelCls}>
            {copy.labels.drivingDistance} (<bdi dir="ltr">{state.distanceUnit}</bdi>)
          </label>
          <input id={`${prefix}-dist`} type="number" min={0} step="50" dir="ltr" className={inputCls} value={state.drivingDistance} onChange={(e) => numField("drivingDistance", Number(e.target.value))} />
        </div>
        <div>
          <label htmlFor={`${prefix}-per`} className={labelCls}>{copy.labels.drivingPeriod}</label>
          <select id={`${prefix}-per`} className={inputCls} value={state.drivingPeriod} onChange={(e) => onChange({ ...state, drivingPeriod: e.target.value as DrivingPeriod })}>
            {(["daily", "weekly", "monthly"] as DrivingPeriod[]).map((p) => (
              <option key={p} value={p}>{copy.drivingPeriods[p]}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Charging Mix Shares */}
      <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
        <span className="mb-2 block text-xs font-semibold text-slate-800 dark:text-slate-200">{copy.labels.chargingMixTitle}</span>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div>
            <label className={labelCls}>{copy.labels.homeSharePct}</label>
            <input type="number" min={0} max={100} step={5} dir="ltr" className={inputCls} value={state.homeSharePct} onChange={(e) => numField("homeSharePct", Number(e.target.value))} />
          </div>
          <div>
            <label className={labelCls}>{copy.labels.publicAcSharePct}</label>
            <input type="number" min={0} max={100} step={5} dir="ltr" className={inputCls} value={state.publicAcSharePct} onChange={(e) => numField("publicAcSharePct", Number(e.target.value))} />
          </div>
          <div>
            <label className={labelCls}>{copy.labels.dcFastSharePct}</label>
            <input type="number" min={0} max={100} step={5} dir="ltr" className={inputCls} value={state.dcFastSharePct} onChange={(e) => numField("dcFastSharePct", Number(e.target.value))} />
          </div>
          <div>
            <label className={labelCls}>{copy.labels.workplaceSharePct}</label>
            <input type="number" min={0} max={100} step={5} dir="ltr" className={inputCls} value={state.workplaceSharePct} onChange={(e) => numField("workplaceSharePct", Number(e.target.value))} />
          </div>
        </div>
      </div>

      {/* Tariffs + TOU + Solar */}
      <div className="space-y-3 rounded-xl border border-slate-200 p-3 dark:border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">{copy.labels.tariffsTitle}</span>
          <span className="text-[11px] text-amber-700 dark:text-amber-300">{copy.exampleTariffNote}</span>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div>
            <label className={labelCls}>{copy.labels.homePricePerKwh}</label>
            <input type="number" min={0} step="0.01" dir="ltr" className={inputCls} value={state.homePricePerKwh} onChange={(e) => numField("homePricePerKwh", Number(e.target.value))} disabled={state.useTouPricing} />
          </div>
          <div>
            <label className={labelCls}>{copy.labels.publicAcPricePerKwh}</label>
            <input type="number" min={0} step="0.01" dir="ltr" className={inputCls} value={state.publicAcPricePerKwh} onChange={(e) => numField("publicAcPricePerKwh", Number(e.target.value))} />
          </div>
          <div>
            <label className={labelCls}>{copy.labels.dcFastPricePerKwh}</label>
            <input type="number" min={0} step="0.01" dir="ltr" className={inputCls} value={state.dcFastPricePerKwh} onChange={(e) => numField("dcFastPricePerKwh", Number(e.target.value))} />
          </div>
          <div>
            <label className={labelCls}>{copy.labels.workplacePricePerKwh}</label>
            <input type="number" min={0} step="0.01" dir="ltr" className={inputCls} value={state.workplacePricePerKwh} onChange={(e) => numField("workplacePricePerKwh", Number(e.target.value))} />
          </div>
        </div>

        {!compact && (
          <div className="space-y-2 border-t border-slate-200 pt-2.5 dark:border-slate-800">
            <div className="flex flex-wrap gap-4">
              <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                <input type="checkbox" checked={state.useTouPricing} onChange={(e) => onChange({ ...state, useTouPricing: e.target.checked })} className="h-4 w-4 rounded text-amber-500" />
                <span>{copy.labels.useTouPricing}</span>
              </label>
              <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                <input type="checkbox" checked={state.useSolarSelfSupply} onChange={(e) => onChange({ ...state, useSolarSelfSupply: e.target.checked })} className="h-4 w-4 rounded text-amber-500" />
                <span>{copy.labels.useSolarSelfSupply}</span>
              </label>
            </div>

            {state.useTouPricing && (
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className={labelCls}>{copy.labels.homePeakPrice}</label>
                  <input type="number" min={0} step="0.01" dir="ltr" className={inputCls} value={state.homePeakPricePerKwh} onChange={(e) => numField("homePeakPricePerKwh", Number(e.target.value))} />
                </div>
                <div>
                  <label className={labelCls}>{copy.labels.homeOffPeakPrice}</label>
                  <input type="number" min={0} step="0.01" dir="ltr" className={inputCls} value={state.homeOffPeakPricePerKwh} onChange={(e) => numField("homeOffPeakPricePerKwh", Number(e.target.value))} />
                </div>
                <div>
                  <label className={labelCls}>{copy.labels.homeOffPeakShare}</label>
                  <input type="number" min={0} max={100} step={5} dir="ltr" className={inputCls} value={state.homeOffPeakSharePct} onChange={(e) => numField("homeOffPeakSharePct", Number(e.target.value))} />
                </div>
              </div>
            )}

            {state.useSolarSelfSupply && (
              <div className="grid grid-cols-2 gap-3 max-w-md">
                <div>
                  <label className={labelCls}>{copy.labels.solarSelfSupplyPct}</label>
                  <input type="number" min={0} max={100} step={5} dir="ltr" className={inputCls} value={state.solarSelfSupplyPct} onChange={(e) => numField("solarSelfSupplyPct", Number(e.target.value))} />
                </div>
                <div>
                  <label className={labelCls}>{copy.labels.solarFeedInOppCost}</label>
                  <input type="number" min={0} step="0.01" dir="ltr" className={inputCls} value={state.solarFeedInOppCost} onChange={(e) => numField("solarFeedInOppCost", Number(e.target.value))} />
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Losses, Fees, Charger Power */}
      {!compact && (
        <details className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
          <summary className="cursor-pointer text-xs font-semibold text-slate-800 dark:text-slate-200">
            {copy.labels.feesAndLossesTitle}
          </summary>
          <div className="mt-3 space-y-3">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div>
                <label className={labelCls}>{copy.labels.acLossPct}</label>
                <input type="number" min={0} max={EV_LIMITS.maxLossPctCap} step={1} dir="ltr" className={inputCls} value={state.acLossPct} onChange={(e) => numField("acLossPct", Number(e.target.value))} />
              </div>
              <div>
                <label className={labelCls}>{copy.labels.dcLossPct}</label>
                <input type="number" min={0} max={EV_LIMITS.maxLossPctCap} step={1} dir="ltr" className={inputCls} value={state.dcLossPct} onChange={(e) => numField("dcLossPct", Number(e.target.value))} />
              </div>
              <div>
                <label className={labelCls}>{copy.labels.workplaceLossPct}</label>
                <input type="number" min={0} max={EV_LIMITS.maxLossPctCap} step={1} dir="ltr" className={inputCls} value={state.workplaceLossPct} onChange={(e) => numField("workplaceLossPct", Number(e.target.value))} />
              </div>
              <div>
                <label className={labelCls}>{copy.labels.sessionSource}</label>
                <select className={inputCls} value={state.sessionSource} onChange={(e) => onChange({ ...state, sessionSource: e.target.value as ChargeSourceKey })}>
                  {(["home", "publicAc", "dcFast", "workplace"] as ChargeSourceKey[]).map((cs) => (
                    <option key={cs} value={cs}>{copy.chargeSources[cs]}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelCls}>{copy.labels.chargerPowerKw}</label>
                <input type="number" min={0.5} max={500} step="0.5" dir="ltr" className={inputCls} value={state.chargerPowerKw} onChange={(e) => numField("chargerPowerKw", Number(e.target.value))} />
              </div>
              <div>
                <label className={labelCls}>{copy.labels.dcTaperFactor}</label>
                <input type="number" min={0.1} max={1} step="0.05" dir="ltr" className={inputCls} value={state.dcTaperFactorAbove80} onChange={(e) => numField("dcTaperFactorAbove80", Number(e.target.value))} />
              </div>
              <div>
                <label className={labelCls}>{copy.labels.publicAcSessionFee}</label>
                <input type="number" min={0} step="0.25" dir="ltr" className={inputCls} value={state.publicAcSessionFee} onChange={(e) => numField("publicAcSessionFee", Number(e.target.value))} />
              </div>
              <div>
                <label className={labelCls}>{copy.labels.dcSessionFee}</label>
                <input type="number" min={0} step="0.25" dir="ltr" className={inputCls} value={state.dcSessionFee} onChange={(e) => numField("dcSessionFee", Number(e.target.value))} />
              </div>
              <div>
                <label className={labelCls}>{copy.labels.monthlySubscriptionFee}</label>
                <input type="number" min={0} step="1" dir="ltr" className={inputCls} value={state.monthlySubscriptionFee} onChange={(e) => numField("monthlySubscriptionFee", Number(e.target.value))} />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              {CHARGER_POWER_PRESETS_KW.map((kw) => (
                <button
                  key={kw}
                  type="button"
                  onClick={() => onChange({ ...state, chargerPowerKw: kw })}
                  className="rounded border border-slate-300 bg-slate-50 px-2 py-0.5 font-medium dark:border-slate-700 dark:bg-slate-800"
                >
                  <bdi dir="ltr">{kw} kW</bdi>
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">{copy.lossNote} · {copy.taperNote}</p>
          </div>
        </details>
      )}

      {/* ICE comparison & Emissions */}
      {!compact && (
        <details className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
          <summary className="cursor-pointer text-xs font-semibold text-slate-800 dark:text-slate-200">
            {copy.labels.iceTitle}
          </summary>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div>
              <label className={labelCls}>{copy.labels.iceFuelType}</label>
              <select
                className={inputCls}
                value={state.iceFuelType}
                onChange={(e) => {
                  const ft = e.target.value as IceFuelType;
                  const p = ICE_FUEL_PRESETS[ft];
                  onChange({
                    ...state,
                    iceFuelType: ft,
                    iceLPer100Km: p.lPer100Km,
                    iceCo2KgPerLiter: p.co2KgPerLiter,
                    fuelPricePerLiter: p.examplePricePerLiterUsd,
                  });
                }}
              >
                {(["petrol", "diesel", "hybrid"] as IceFuelType[]).map((ft) => (
                  <option key={ft} value={ft}>{copy.iceFuelTypes[ft]}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>{copy.labels.iceConsumption}</label>
              <input type="number" min={0.5} step="0.1" dir="ltr" className={inputCls} value={state.iceLPer100Km} onChange={(e) => numField("iceLPer100Km", Number(e.target.value))} />
            </div>
            <div>
              <label className={labelCls}>{copy.labels.fuelPricePerLiter}</label>
              <input type="number" min={0} step="0.05" dir="ltr" className={inputCls} value={state.fuelPricePerLiter} onChange={(e) => numField("fuelPricePerLiter", Number(e.target.value))} />
            </div>
            <div>
              <label className={labelCls}>{copy.labels.evPricePremium}</label>
              <input type="number" min={0} step="500" dir="ltr" className={inputCls} value={state.evPricePremium} onChange={(e) => numField("evPricePremium", Number(e.target.value))} />
            </div>
            <div>
              <label className={labelCls}>{copy.labels.horizonMonths}</label>
              <input type="number" min={12} max={60} step={12} dir="ltr" className={inputCls} value={state.horizonMonths} onChange={(e) => numField("horizonMonths", Number(e.target.value))} />
            </div>
            <div>
              <label className={labelCls}>{copy.labels.gridCo2GramsPerKwh}</label>
              <input type="number" min={0} step="10" dir="ltr" className={inputCls} value={state.gridCo2GramsPerKwh} onChange={(e) => numField("gridCo2GramsPerKwh", Number(e.target.value))} />
            </div>
          </div>
        </details>
      )}
    </div>
  );
}

export function EvChargingCostEnhanced({ locale }: EvChargingCostEnhancedProps) {
  const uid = useId();
  const copy = useMemo(() => getModernPhase6Bundle(locale).evCharging, [locale]);

  const [compareMode, setCompareMode] = useState(false);
  const [rawA, setRawA] = useState<EvScenarioInput>(() => createDefaultEvScenarioA());
  const [rawB, setRawB] = useState<EvScenarioInput>(() => createDefaultEvScenarioB());
  const [debouncedA, setDebouncedA] = useState<EvScenarioInput>(rawA);
  const [debouncedB, setDebouncedB] = useState<EvScenarioInput>(rawB);
  const [lineChartMode, setLineChartMode] = useState<"cumulative" | "charge">("cumulative");
  const [showTable, setShowTable] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => {
      setDebouncedA(rawA);
      setDebouncedB(rawB);
    }, 80);
    return () => clearTimeout(id);
  }, [rawA, rawB]);

  const resA = useMemo(() => calculateEvCharging(debouncedA), [debouncedA]);
  const resB = useMemo(() => calculateEvCharging(debouncedB), [debouncedB]);

  const isMiA = debouncedA.distanceUnit === "mi";
  const distUnit100A = isMiA ? "100 mi" : "100 km";
  const cost100A = isMiA ? resA.blendedCostPer100Mi : resA.blendedCostPer100Km;
  const cost100B = debouncedB.distanceUnit === "mi" ? resB.blendedCostPer100Mi : resB.blendedCostPer100Km;
  const wall100A = isMiA ? resA.blendedWallKwhPer100Mi : resA.blendedWallKwhPer100Km;

  const donutSegments = useMemo(() => {
    const colors: Record<ChargeSourceKey, string> = {
      home: "#10b981",
      publicAc: "#0ea5e9",
      dcFast: "#f59e0b",
      workplace: "#8b5cf6",
    };
    return resA.sources
      .filter((s) => s.monthlyTotalCost > 0 || s.normalizedSharePct > 0)
      .map((s) => ({
        label: copy.chargeSources[s.source],
        value: Math.max(0.0001, s.monthlyTotalCost),
        displayValue: fmtCurrency(s.monthlyTotalCost, debouncedA.currency, locale),
        color: colors[s.source],
      }));
  }, [resA.sources, debouncedA.currency, copy.chargeSources, locale]);

  const barItems = useMemo(() => {
    const iceCost100 = isMiA ? resA.iceCostPer100Mi : resA.iceCostPer100Km;
    return [
      ...resA.sources.map((s) => ({
        label: copy.chargeSources[s.source],
        valueA: isMiA ? s.costPerMi * 100 : s.costPer100Km,
      })),
      {
        label: copy.iceFuelTypes[debouncedA.iceFuelType],
        valueA: iceCost100,
      },
    ];
  }, [resA, isMiA, debouncedA.iceFuelType, copy.chargeSources, copy.iceFuelTypes]);

  const lineSeries = useMemo(() => {
    if (lineChartMode === "charge") {
      const out = [
        {
          id: "chgA",
          label: `${copy.shared.scenarioA} (${debouncedA.chargerPowerKw} kW)`,
          color: "#f59e0b",
          fillColor: "rgba(245,158,11,0.12)",
          points: resA.chargeTimeCurve.map((p) => ({ x: p.socPct, y: p.minutesElapsed })),
        },
      ];
      if (compareMode && resB.ok) {
        out.push({
          id: "chgB",
          label: `${copy.shared.scenarioB} (${debouncedB.chargerPowerKw} kW)`,
          color: "#0ea5e9",
          fillColor: "rgba(14,165,233,0.08)",
          points: resB.chargeTimeCurve.map((p) => ({ x: p.socPct, y: p.minutesElapsed })),
        });
      }
      return out;
    }

    const out = [
      {
        id: "evA",
        label: copy.charts.evSeriesLabel,
        color: "#10b981",
        fillColor: "rgba(16,185,129,0.10)",
        points: resA.horizonCurve.map((p) => ({ x: p.month, y: p.evCumulativeRunningCost })),
      },
      {
        id: "iceA",
        label: copy.charts.iceSeriesLabel,
        color: "#f59e0b",
        fillColor: "rgba(245,158,11,0.08)",
        points: resA.horizonCurve.map((p) => ({ x: p.month, y: p.iceCumulativeFuelCost })),
      },
      ...(debouncedA.evPricePremium > 0
        ? [
            {
              id: "evPremA",
              label: copy.charts.evWithPremiumLabel,
              color: "#0ea5e9",
              dashed: true,
              points: resA.horizonCurve.map((p) => ({ x: p.month, y: p.evCumulativeWithPremium })),
            },
          ]
        : []),
    ];
    return out;
  }, [lineChartMode, resA, resB, compareMode, debouncedA.chargerPowerKw, debouncedB.chargerPowerKw, debouncedA.evPricePremium, copy]);

  const deltaRows: DeltaRow[] = useMemo(
    () => [
      {
        key: "c100",
        label: `${copy.outputs.blendedCostPer100} (${distUnit100A})`,
        displayA: fmtCurrency(cost100A, debouncedA.currency, locale),
        displayB: fmtCurrency(cost100B, debouncedB.currency, locale),
        valueA: cost100A,
        valueB: cost100B,
        formatDelta: (d) => fmtCurrency(d, debouncedA.currency, locale),
        betterWhen: "lower",
      },
      {
        key: "monthly",
        label: copy.outputs.monthlyCost,
        displayA: fmtCurrency(resA.monthlyTotalEvCost, debouncedA.currency, locale),
        displayB: fmtCurrency(resB.monthlyTotalEvCost, debouncedB.currency, locale),
        valueA: resA.monthlyTotalEvCost,
        valueB: resB.monthlyTotalEvCost,
        formatDelta: (d) => fmtCurrency(d, debouncedA.currency, locale),
        betterWhen: "lower",
      },
      {
        key: "time",
        label: copy.outputs.chargeTime,
        displayA: `${resA.sessionChargeMinutes} min`,
        displayB: `${resB.sessionChargeMinutes} min`,
        valueA: resA.sessionChargeMinutes,
        valueB: resB.sessionChargeMinutes,
        formatDelta: (d) => `${Math.round(d)} min`,
        betterWhen: "lower",
      },
      {
        key: "savings",
        label: copy.outputs.annualSavingsVsIce,
        displayA: fmtCurrency(resA.annualSavings, debouncedA.currency, locale),
        displayB: fmtCurrency(resB.annualSavings, debouncedB.currency, locale),
        valueA: resA.annualSavings,
        valueB: resB.annualSavings,
        formatDelta: (d) => fmtCurrency(d, debouncedA.currency, locale),
        betterWhen: "higher",
      },
    ],
    [cost100A, cost100B, distUnit100A, resA, resB, debouncedA.currency, debouncedB.currency, copy.outputs, locale]
  );

  const handleCopySummary = () => {
    if (!resA.ok) return;
    const text = [
      copy.heading,
      `${copy.outputs.blendedCostPer100} (${distUnit100A}): ${fmtCurrency(cost100A, debouncedA.currency, locale)} (${fmtNum(wall100A, locale)} kWh)`,
      `${copy.outputs.oneChargeCost}: ${fmtCurrency(resA.sessionTotalCost, debouncedA.currency, locale)} · ${resA.sessionChargeMinutes} min`,
      `${copy.outputs.monthlyCost}: ${fmtCurrency(resA.monthlyTotalEvCost, debouncedA.currency, locale)} | ${copy.outputs.annualSavingsVsIce}: ${fmtCurrency(resA.annualSavings, debouncedA.currency, locale)}`,
    ].join("\n");
    navigator.clipboard?.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    }).catch(() => {});
  };

  const getCsvRows = (): CsvCell[][] => [
    [copy.csv.sectionMeta],
    [copy.csv.colField, copy.csv.colValueA, ...(compareMode ? [copy.csv.colValueB, copy.csv.colDelta] : [])],
    ["Calculator", "ev-charging-cost-time", ...(compareMode ? ["ev-charging-cost-time", ""] : [])],
    ["Distance Unit", debouncedA.distanceUnit, ...(compareMode ? [debouncedB.distanceUnit, ""] : [])],
    [],
    [copy.csv.sectionSummary],
    [`${copy.outputs.blendedCostPer100} (${distUnit100A})`, csvNum(cost100A, 2), ...(compareMode ? [csvNum(cost100B, 2), csvNum(cost100B - cost100A, 2)] : [])],
    [`${copy.outputs.blendedWallKwhPer100} (${distUnit100A})`, csvNum(wall100A, 2), ...(compareMode ? [csvNum(debouncedB.distanceUnit === "mi" ? resB.blendedWallKwhPer100Mi : resB.blendedWallKwhPer100Km, 2), ""] : [])],
    [copy.outputs.oneChargeCost, csvNum(resA.sessionTotalCost, 2), ...(compareMode ? [csvNum(resB.sessionTotalCost, 2), csvNum(resB.sessionTotalCost - resA.sessionTotalCost, 2)] : [])],
    [copy.outputs.monthlyCost, csvNum(resA.monthlyTotalEvCost, 2), ...(compareMode ? [csvNum(resB.monthlyTotalEvCost, 2), csvNum(resB.monthlyTotalEvCost - resA.monthlyTotalEvCost, 2)] : [])],
    [copy.outputs.annualSavingsVsIce, csvNum(resA.annualSavings, 2), ...(compareMode ? [csvNum(resB.annualSavings, 2), csvNum(resB.annualSavings - resA.annualSavings, 2)] : [])],
    [],
    [copy.csv.sectionSources],
    [copy.outputs.colSource, copy.outputs.colShare, copy.outputs.colLoss, copy.outputs.colWallKwh, copy.outputs.colCost100, copy.outputs.colMonthlyCost],
    ...resA.sources.map((s) => [
      copy.chargeSources[s.source],
      csvNum(s.normalizedSharePct, 1),
      csvNum(s.lossPct, 1),
      csvNum(s.wallKwhPer100Km, 2),
      csvNum(isMiA ? s.costPerMi * 100 : s.costPer100Km, 2),
      csvNum(s.monthlyTotalCost, 2),
    ]),
    [],
    [copy.csv.sectionHorizon],
    [copy.outputs.colMonth, copy.outputs.colEvCum, copy.outputs.colIceCum, copy.outputs.colSavingsCum],
    ...resA.horizonCurve.map((pt) => [
      pt.month,
      csvNum(pt.evCumulativeRunningCost, 2),
      csvNum(pt.iceCumulativeFuelCost, 2),
      csvNum(pt.cumulativeSavings, 2),
    ]),
  ];

  const errorMessages = resA.errors.map((e) => copy.errors[e] ?? e);

  return (
    <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-[#0b1521]">
      {/* Mode Bar + CSV */}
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
          <CsvExportButton label={copy.shared.exportCsv} slug="ev-charging-cost-time" getRows={getCsvRows} />
        </div>
      </div>

      {!compareMode ? (
        <>
          <EvFormPanel prefix={`${uid}-a`} state={rawA} onChange={setRawA} copy={copy} />

          {errorMessages.length > 0 && (
            <div className="rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs font-medium text-rose-800 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-200">
              {errorMessages.join(" ")}
            </div>
          )}

          {resA.ok && (resA.sharesNormalizedWarning || resA.highLossCappedWarning) && (
            <div className="space-y-1 rounded-xl border border-amber-300 bg-amber-50/80 p-3 text-xs text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200">
              {resA.sharesNormalizedWarning && (
                <p>
                  {copy.warnings.sharesNormalized} (<bdi dir="ltr">{fmtNum(resA.rawShareSumPct, locale, 1)}% → 100%</bdi>)
                </p>
              )}
              {resA.highLossCappedWarning && <p>{copy.warnings.highLossCapped}</p>}
            </div>
          )}

          {resA.ok && (
            <div className="space-y-6">
              {/* Primary KPI Cards */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-amber-300/70 bg-amber-50/70 p-4 dark:border-amber-500/35 dark:bg-amber-500/10">
                  <div className="text-xs font-medium text-amber-800 dark:text-amber-300">
                    {copy.outputs.blendedCostPer100} (<bdi dir="ltr">{distUnit100A}</bdi>)
                  </div>
                  <div className="mt-1 text-2xl font-extrabold tabular-nums text-slate-950 dark:text-white">
                    <bdi dir="ltr">{fmtCurrency(cost100A, debouncedA.currency, locale)}</bdi>
                  </div>
                  <div className="mt-1 text-[11px] text-slate-600 dark:text-slate-300">
                    <bdi dir="ltr">
                      {copy.outputs.blendedWallKwhPer100}: {fmtNum(wall100A, locale)} kWh
                    </bdi>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
                  <div className="text-xs font-medium text-slate-600 dark:text-slate-400">{copy.outputs.oneChargeCost}</div>
                  <div className="mt-1 text-2xl font-extrabold tabular-nums text-slate-950 dark:text-white">
                    <bdi dir="ltr">{fmtCurrency(resA.sessionTotalCost, debouncedA.currency, locale)}</bdi>
                  </div>
                  <div className="mt-1 text-[11px] text-slate-600 dark:text-slate-300">
                    <bdi dir="ltr">
                      {fmtNum(resA.sessionGridKwh, locale)} kWh · {Math.floor(resA.sessionChargeMinutes / 60)}h {resA.sessionChargeMinutes % 60}m
                    </bdi>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
                  <div className="text-xs font-medium text-slate-600 dark:text-slate-400">{copy.outputs.monthlyCost}</div>
                  <div className="mt-1 text-2xl font-extrabold tabular-nums text-slate-950 dark:text-white">
                    <bdi dir="ltr">{fmtCurrency(resA.monthlyTotalEvCost, debouncedA.currency, locale)}</bdi>
                  </div>
                  <div className="mt-1 text-[11px] text-slate-600 dark:text-slate-300">
                    <bdi dir="ltr">
                      {fmtNum(resA.monthlyWallKwh, locale, 1)} kWh/mo · {fmtCurrency(resA.annualTotalEvCost, debouncedA.currency, locale)}/yr
                    </bdi>
                  </div>
                </div>

                <div className="rounded-xl border border-emerald-300/60 bg-emerald-50/60 p-4 dark:border-emerald-500/35 dark:bg-emerald-500/10">
                  <div className="text-xs font-medium text-emerald-800 dark:text-emerald-300">{copy.outputs.annualSavingsVsIce}</div>
                  <div className="mt-1 text-2xl font-extrabold tabular-nums text-slate-950 dark:text-white">
                    <bdi dir="ltr">{fmtCurrency(resA.annualSavings, debouncedA.currency, locale)}</bdi>
                  </div>
                  <div className="mt-1 text-[11px] text-slate-600 dark:text-slate-300">
                    {resA.paybackYears === null ? (
                      copy.outputs.noSavingsPayback
                    ) : resA.paybackYears === 0 ? (
                      copy.outputs.immediatePayback
                    ) : (
                      <bdi dir="ltr">{copy.outputs.paybackYears}: {fmtNum(resA.paybackYears, locale, 1)} yr</bdi>
                    )}
                  </div>
                </div>
              </div>

              {/* Range & CO2 strip */}
              <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 text-xs sm:grid-cols-4 dark:border-slate-800 dark:bg-slate-900/40">
                <div>
                  <div className="text-slate-500 dark:text-slate-400">{copy.outputs.fullRange}</div>
                  <div className="mt-0.5 font-bold tabular-nums"><bdi dir="ltr">{fmtNum(isMiA ? resA.fullChargeRangeMi : resA.fullChargeRangeKm, locale, 0)} {debouncedA.distanceUnit}</bdi></div>
                </div>
                <div>
                  <div className="text-slate-500 dark:text-slate-400">{copy.outputs.sessionRange}</div>
                  <div className="mt-0.5 font-bold tabular-nums"><bdi dir="ltr">{fmtNum(isMiA ? resA.sessionRangeMi : resA.sessionRangeKm, locale, 0)} {debouncedA.distanceUnit}</bdi></div>
                </div>
                <div>
                  <div className="text-slate-500 dark:text-slate-400">{copy.outputs.annualCo2Saved}</div>
                  <div className="mt-0.5 font-bold tabular-nums"><bdi dir="ltr">{fmtNum(resA.annualCo2SavedKg, locale, 0)} kg CO₂</bdi></div>
                </div>
                <div>
                  <div className="text-slate-500 dark:text-slate-400">{copy.labels.homePricePerKwh}</div>
                  <div className="mt-0.5 font-bold tabular-nums"><bdi dir="ltr">{fmtCurrency(resA.effectiveHomePrice, debouncedA.currency, locale)}/kWh</bdi></div>
                </div>
              </div>

              {/* Per-Source Table */}
              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <div className="border-b border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-800 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-100">
                  {copy.outputs.sourceTableTitle}
                </div>
                <table className="w-full min-w-[540px] text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-600 dark:border-slate-800 dark:text-slate-400">
                      <th className="px-3 py-2 text-start">{copy.outputs.colSource}</th>
                      <th className="px-3 py-2 text-end">{copy.outputs.colShare}</th>
                      <th className="px-3 py-2 text-end">{copy.outputs.colLoss}</th>
                      <th className="px-3 py-2 text-end">{copy.outputs.colWallKwh}</th>
                      <th className="px-3 py-2 text-end">{copy.outputs.colCost100} ({distUnit100A})</th>
                      <th className="px-3 py-2 text-end">{copy.outputs.colMonthlyCost}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {resA.sources.map((s) => (
                      <tr key={s.source}>
                        <td className="px-3 py-2 font-medium">{copy.chargeSources[s.source]}</td>
                        <td className="px-3 py-2 text-end tabular-nums"><bdi dir="ltr">{fmtNum(s.normalizedSharePct, locale, 1)}%</bdi></td>
                        <td className="px-3 py-2 text-end tabular-nums"><bdi dir="ltr">{fmtNum(s.lossPct, locale, 0)}%</bdi></td>
                        <td className="px-3 py-2 text-end tabular-nums"><bdi dir="ltr">{fmtNum(s.wallKwhPer100Km, locale, 2)}</bdi></td>
                        <td className="px-3 py-2 text-end tabular-nums"><bdi dir="ltr">{fmtCurrency(isMiA ? s.costPerMi * 100 : s.costPer100Km, debouncedA.currency, locale)}</bdi></td>
                        <td className="px-3 py-2 text-end font-semibold tabular-nums"><bdi dir="ltr">{fmtCurrency(s.monthlyTotalCost, debouncedA.currency, locale)}</bdi></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* 3 Charts */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-slate-800 dark:text-slate-100">{copy.charts.donutTitle}</div>
                  <DonutChart
                    segments={donutSegments}
                    centerLabel={copy.outputs.monthlyCost}
                    centerValue={fmtCurrency(resA.monthlyTotalEvCost, debouncedA.currency, locale)}
                    ariaLabel={copy.charts.donutAria}
                  />
                </div>

                <LiveBarChart
                  title={copy.charts.barTitle}
                  ariaLabel={copy.charts.barAria}
                  items={barItems}
                  labelA={copy.charts.barEvLabel}
                  colorA="#f59e0b"
                  yFormat={(v) => fmtCurrency(v, debouncedA.currency, locale)}
                  emptyLabel={copy.charts.emptyChart}
                />
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-slate-900">
                    <button
                      type="button"
                      onClick={() => setLineChartMode("cumulative")}
                      className={`rounded-md px-2.5 py-1 text-[11px] font-semibold ${lineChartMode === "cumulative" ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white" : "text-slate-600 dark:text-slate-400"}`}
                    >
                      {copy.labels.chartModeCumulative}
                    </button>
                    <button
                      type="button"
                      onClick={() => setLineChartMode("charge")}
                      className={`rounded-md px-2.5 py-1 text-[11px] font-semibold ${lineChartMode === "charge" ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white" : "text-slate-600 dark:text-slate-400"}`}
                    >
                      {copy.labels.chartModeChargeCurve}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowTable((v) => !v)}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1 text-xs font-semibold text-slate-700 hover:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
                  >
                    {showTable ? copy.labels.hideDataTable : copy.labels.showDataTable}
                  </button>
                </div>

                <LiveLineChart
                  title={lineChartMode === "cumulative" ? copy.charts.lineTitleCum : copy.charts.lineTitleCharge}
                  ariaLabel={copy.charts.lineAria}
                  series={lineSeries}
                  xLabel={lineChartMode === "cumulative" ? copy.charts.lineXMonths : copy.charts.lineXSoc}
                  yLabel={lineChartMode === "cumulative" ? copy.charts.lineYCost : copy.charts.lineYMinutes}
                  xFormat={(x) => (lineChartMode === "cumulative" ? `${Math.round(x)}m` : `${Math.round(x)}%`)}
                  yFormat={(y) => (lineChartMode === "cumulative" ? fmtCurrency(y, debouncedA.currency, locale) : `${Math.round(y)} min`)}
                  markers={
                    lineChartMode === "cumulative" &&
                    resA.breakEvenWithPremiumMonth !== null &&
                    resA.breakEvenWithPremiumMonth > 0 &&
                    resA.breakEvenWithPremiumMonth <= debouncedA.horizonMonths
                      ? [
                          {
                            x: resA.breakEvenWithPremiumMonth,
                            y: resA.monthlyIceCost * resA.breakEvenWithPremiumMonth,
                            color: "#10b981",
                            label: `${copy.charts.breakEvenMarker}: ${resA.breakEvenWithPremiumMonth}m`,
                          },
                        ]
                      : []
                  }
                  emptyLabel={copy.charts.emptyChart}
                />

                {showTable && (
                  <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                    <table className="w-full min-w-[440px] text-xs">
                      <thead className="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        <tr>
                          <th className="px-3 py-2 text-start">{copy.outputs.colMonth}</th>
                          <th className="px-3 py-2 text-end">{copy.outputs.colEvCum}</th>
                          <th className="px-3 py-2 text-end">{copy.outputs.colIceCum}</th>
                          <th className="px-3 py-2 text-end">{copy.outputs.colSavingsCum}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {resA.horizonCurve.map((pt) => (
                          <tr key={pt.month}>
                            <td className="px-3 py-1.5 font-medium tabular-nums"><bdi dir="ltr">{pt.month}</bdi></td>
                            <td className="px-3 py-1.5 text-end tabular-nums"><bdi dir="ltr">{fmtCurrency(pt.evCumulativeRunningCost, debouncedA.currency, locale)}</bdi></td>
                            <td className="px-3 py-1.5 text-end tabular-nums"><bdi dir="ltr">{fmtCurrency(pt.iceCumulativeFuelCost, debouncedA.currency, locale)}</bdi></td>
                            <td className="px-3 py-1.5 text-end font-semibold tabular-nums"><bdi dir="ltr">{fmtCurrency(pt.cumulativeSavings, debouncedA.currency, locale)}</bdi></td>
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
              setRawA(createDefaultEvScenarioA());
              setRawB(createDefaultEvScenarioB());
            }}
            panelA={<EvFormPanel prefix={`${uid}-ca`} state={rawA} onChange={setRawA} copy={copy} compact />}
            panelB={<EvFormPanel prefix={`${uid}-cb`} state={rawB} onChange={setRawB} copy={copy} compact />}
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
            title={copy.charts.lineTitleCharge}
            ariaLabel={copy.charts.lineAria}
            series={[
              {
                id: "chgA",
                label: `${copy.shared.scenarioA} (${debouncedA.chargerPowerKw} kW)`,
                color: "#f59e0b",
                fillColor: "rgba(245,158,11,0.10)",
                points: resA.chargeTimeCurve.map((p) => ({ x: p.socPct, y: p.minutesElapsed })),
              },
              {
                id: "chgB",
                label: `${copy.shared.scenarioB} (${debouncedB.chargerPowerKw} kW)`,
                color: "#0ea5e9",
                fillColor: "rgba(14,165,233,0.06)",
                points: resB.chargeTimeCurve.map((p) => ({ x: p.socPct, y: p.minutesElapsed })),
              },
            ]}
            xLabel={copy.charts.lineXSoc}
            yLabel={copy.charts.lineYMinutes}
            xFormat={(x) => `${Math.round(x)}%`}
            yFormat={(y) => `${Math.round(y)} min`}
            emptyLabel={copy.charts.emptyChart}
          />
        </div>
      )}

      {/* Disclaimers */}
      <div className="space-y-1 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 text-[11px] leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-400">
        <p className="font-medium text-slate-700 dark:text-slate-300">{copy.disclaimerNote}</p>
      </div>
    </div>
  );
}
