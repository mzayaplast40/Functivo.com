"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { LocaleCode } from "@/i18n/translations";
import { getExpansionPhase4Bundle } from "@/i18n/expansion/phase4";
import { getLocalizedCalcName } from "@/i18n/calculator-copy";
import { CREATOR_CURRENCIES } from "@/lib/expansion/creatorRates";
import {
  CAR_TCO_CONFIG_LAST_UPDATED,
  CAR_TCO_SUBROUTES,
  getVehicleTcoPreset,
  VEHICLE_TCO_PRESETS,
  type CarTcoSubroutePreset,
  type CarTcoTab,
  type PowertrainType,
  type VehicleCategoryPresetId,
} from "@/lib/expansion/carTcoConfig";
import {
  calculateCarTco,
  compareTwoVehiclesTco,
  evaluateKeepOrSell,
  type CarTcoVehicleInput,
  type CarTcoYearRow,
  type DepreciationCurveMethod,
} from "@/lib/expansion/carTcoMath";
import type { DistanceUnit } from "@/lib/viral/unitConstants";
import { CalculatorShell } from "@/components/viral/CalculatorShell";
import { ResultCard } from "@/components/viral/ResultCard";
import { NumberField } from "@/components/viral/NumberField";
import { SegmentedControl, type SegmentedOption } from "@/components/viral/SegmentedControl";
import { DataTable, type DataTableColumn } from "@/components/viral/DataTable";
import { DonutChart } from "@/components/viral/SimpleChart";
import { ShareButton } from "@/components/viral/ShareButton";

interface VehicleFormState {
  presetId: VehicleCategoryPresetId;
  powertrain: PowertrainType;
  purchasePrice: string;
  salesTaxPct: string;
  feesAmount: string;
  enableIncentive: boolean;
  incentiveAmount: string;
  financingMode: "financed" | "cash";
  downPayment: string;
  tradeInValue: string;
  loanAprPct: string;
  loanTermMonths: string;
  horizonYears: string;
  curveMethod: DepreciationCurveMethod;
  annualDepPct: string;
  useSteeperYear1: boolean;
  year1DepPct: string;
  manualResaleValue: string;
  annualDistance: string;
  distanceUnit: DistanceUnit;
  fuelEconomyLPer100Km: string;
  fuelPricePerLiter: string;
  evKwhPer100Km: string;
  electricityRatePerKwh: string;
  evChargingEfficiencyPct: string;
  annualInsurance: string;
  annualMaintenanceBase: string;
  maintEscalationPct: string;
  outOfWarrantyBump: string;
  annualRegTax: string;
  annualParkingTolls: string;
  includeOpportunityCost: boolean;
  opportunityRatePct: string;
}

interface CarTcoUiState {
  tab: CarTcoTab;
  currency: string;
  carA: VehicleFormState;
  carB: VehicleFormState;
  keepCurrentValue: string;
  keepAnnualRepairs: string;
  keepNextYrDep: string;
  keepRunningCosts: string;
}

function num(v: string, fallback = 0): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function fmtCurrency(amount: number, currency: string, locale: LocaleCode, decimals = 0): string {
  try {
    return new Intl.NumberFormat(locale === "ar" ? "ar-EG" : locale, {
      style: "currency",
      currency,
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(decimals)}`;
  }
}

function buildVehicleForm(presetId: VehicleCategoryPresetId): VehicleFormState {
  const p = getVehicleTcoPreset(presetId);
  return {
    presetId: p.id,
    powertrain: p.powertrain,
    purchasePrice: String(p.defaultPriceUsd),
    salesTaxPct: "7",
    feesAmount: "750",
    enableIncentive: false,
    incentiveAmount: p.powertrain === "ev" ? "4000" : "0",
    financingMode: "financed",
    downPayment: String(Math.round(p.defaultPriceUsd * 0.15)),
    tradeInValue: "0",
    loanAprPct: "6.5",
    loanTermMonths: "60",
    horizonYears: "5",
    curveMethod: "declining",
    annualDepPct: String(p.annualDepPct),
    useSteeperYear1: true,
    year1DepPct: String(p.year1DropPct),
    manualResaleValue: String(Math.round(p.defaultPriceUsd * 0.45)),
    annualDistance: "15000",
    distanceUnit: "km",
    fuelEconomyLPer100Km: String(p.defaultFuelLPer100Km || 7.0),
    fuelPricePerLiter: "1.50",
    evKwhPer100Km: String(p.defaultEvKwhPer100Km || 16.5),
    electricityRatePerKwh: "0.16",
    evChargingEfficiencyPct: "90",
    annualInsurance: String(p.annualInsuranceUsd),
    annualMaintenanceBase: String(p.annualMaintBaseUsd),
    maintEscalationPct: "6",
    outOfWarrantyBump: p.powertrain === "ev" ? "200" : "450",
    annualRegTax: String(p.annualRegTaxUsd),
    annualParkingTolls: "0",
    includeOpportunityCost: false,
    opportunityRatePct: "5",
  };
}

function toVehicleInput(label: string, form: VehicleFormState): CarTcoVehicleInput {
  return {
    label,
    powertrain: form.powertrain,
    purchasePrice: Math.max(0, num(form.purchasePrice, 0)),
    salesTaxPct: Math.max(0, num(form.salesTaxPct, 0)),
    feesAmount: Math.max(0, num(form.feesAmount, 0)),
    enableIncentive: form.enableIncentive,
    incentiveAmount: Math.max(0, num(form.incentiveAmount, 0)),
    financingMode: form.financingMode,
    downPayment: Math.max(0, num(form.downPayment, 0)),
    tradeInValue: Math.max(0, num(form.tradeInValue, 0)),
    loanAprPct: Math.max(0, num(form.loanAprPct, 0)),
    loanTermMonths: Math.max(12, Math.round(num(form.loanTermMonths, 60))),
    horizonYears: Math.max(1, Math.min(15, Math.round(num(form.horizonYears, 5)))),
    curveMethod: form.curveMethod,
    annualDepPct: Math.max(0, num(form.annualDepPct, 15)),
    useSteeperYear1: form.useSteeperYear1,
    year1DepPct: Math.max(0, num(form.year1DepPct, 19)),
    manualResaleValue: Math.max(0, num(form.manualResaleValue, 0)),
    annualDistance: Math.max(0, num(form.annualDistance, 15000)),
    distanceUnit: form.distanceUnit,
    fuelEconomy: Math.max(0, num(form.fuelEconomyLPer100Km, 7.0)),
    fuelEconomyUnit: "lPer100km",
    fuelPricePerUnit: Math.max(0, num(form.fuelPricePerLiter, 1.5)),
    fuelPriceUnit: "L",
    evKwhPer100Km: Math.max(0, num(form.evKwhPer100Km, 16.5)),
    electricityRatePerKwh: Math.max(0, num(form.electricityRatePerKwh, 0.16)),
    evChargingEfficiencyPct: Math.max(50, Math.min(100, num(form.evChargingEfficiencyPct, 90))),
    annualInsurance: Math.max(0, num(form.annualInsurance, 0)),
    annualMaintenanceBase: Math.max(0, num(form.annualMaintenanceBase, 0)),
    maintEscalationPctPerYr: Math.max(0, num(form.maintEscalationPct, 6)),
    outOfWarrantyMaintBump: Math.max(0, num(form.outOfWarrantyBump, 0)),
    annualRegTax: Math.max(0, num(form.annualRegTax, 0)),
    annualParkingTolls: Math.max(0, num(form.annualParkingTolls, 0)),
    includeOpportunityCost: form.includeOpportunityCost,
    opportunityRatePct: Math.max(0, num(form.opportunityRatePct, 5)),
  };
}

function buildInitialState(subroute?: CarTcoSubroutePreset): CarTcoUiState {
  const tab: CarTcoTab =
    subroute === "depreciation"
      ? "depreciation"
      : subroute === "ev-vs-petrol"
        ? "compare"
        : "tco";

  return {
    tab,
    currency: "USD",
    carA: buildVehicleForm("mainstream_sedan"),
    carB: buildVehicleForm("ev_sedan"),
    keepCurrentValue: "14500",
    keepAnnualRepairs: "1350",
    keepNextYrDep: "1600",
    keepRunningCosts: "2950",
  };
}

interface CarTcoEnhancedProps {
  locale: LocaleCode;
  initialSubroute?: CarTcoSubroutePreset;
}

export function CarTcoEnhanced({ locale, initialSubroute }: CarTcoEnhancedProps) {
  const bundle = getExpansionPhase4Bundle(locale);
  const copy = bundle.carOwnership;
  const isRtl = locale === "ar" || locale === "ur";

  const [state, setState] = useState<CarTcoUiState>(() => buildInitialState(initialSubroute));
  const [showAdvanced, setShowAdvanced] = useState(false);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const tb = params.get("tab");
      const cur = params.get("cur");
      const price = params.get("price");
      const yrs = params.get("yrs");
      const pt = params.get("pt") as PowertrainType | null;
      const km = params.get("km");

      setState((prev) => {
        const nextCarA = { ...prev.carA };
        if (price) nextCarA.purchasePrice = price;
        if (yrs) nextCarA.horizonYears = yrs;
        if (pt && (pt === "petrol" || pt === "diesel" || pt === "hybrid" || pt === "ev")) {
          nextCarA.powertrain = pt;
        }
        if (km) nextCarA.annualDistance = km;
        return {
          ...prev,
          tab:
            tb === "tco" || tb === "depreciation" || tb === "compare" || tb === "keepOrSell"
              ? tb
              : prev.tab,
          currency:
            cur && (CREATOR_CURRENCIES as readonly string[]).includes(cur) ? cur : prev.currency,
          carA: nextCarA,
        };
      });
    } catch {
      // ignore URL error
    }
  }, []);

  const updateCarA = (patch: Partial<VehicleFormState>) => {
    setState((prev) => ({ ...prev, carA: { ...prev.carA, ...patch } }));
  };

  const updateCarB = (patch: Partial<VehicleFormState>) => {
    setState((prev) => ({ ...prev, carB: { ...prev.carB, ...patch } }));
  };

  const applyPresetToCarA = (presetId: VehicleCategoryPresetId) => {
    const form = buildVehicleForm(presetId);
    setState((prev) => ({
      ...prev,
      carA: { ...form, horizonYears: prev.carA.horizonYears, distanceUnit: prev.carA.distanceUnit },
    }));
  };

  const loadEvBenchmarkIntoB = () => {
    setState((prev) => ({
      ...prev,
      carB: {
        ...buildVehicleForm("ev_sedan"),
        horizonYears: prev.carA.horizonYears,
        annualDistance: prev.carA.annualDistance,
        distanceUnit: prev.carA.distanceUnit,
      },
    }));
  };

  const handleReset = () => {
    setState(buildInitialState(initialSubroute));
  };

  const getShareUrl = () => {
    const url = new URL(window.location.href);
    url.searchParams.set("tab", state.tab);
    url.searchParams.set("cur", state.currency);
    url.searchParams.set("price", state.carA.purchasePrice);
    url.searchParams.set("yrs", state.carA.horizonYears);
    url.searchParams.set("pt", state.carA.powertrain);
    url.searchParams.set("km", state.carA.annualDistance);
    return url.toString();
  };

  const tcoA = useMemo(
    () => calculateCarTco(toVehicleInput(copy.labels.compareCarATitle, state.carA)),
    [state.carA, copy.labels.compareCarATitle]
  );

  const comparison = useMemo(() => {
    const alignedCarB: VehicleFormState = {
      ...state.carB,
      horizonYears: state.carA.horizonYears,
      annualDistance: state.carA.annualDistance,
      distanceUnit: state.carA.distanceUnit,
    };
    return compareTwoVehiclesTco(
      toVehicleInput(copy.labels.compareCarATitle, state.carA),
      toVehicleInput(copy.labels.compareCarBTitle, alignedCarB)
    );
  }, [state.carA, state.carB, copy.labels.compareCarATitle, copy.labels.compareCarBTitle]);

  const keepOrSellResult = useMemo(() => {
    return evaluateKeepOrSell({
      currentCarMarketValue: Math.max(0, num(state.keepCurrentValue, 14500)),
      annualRepairEstimate: Math.max(0, num(state.keepAnnualRepairs, 1350)),
      annualDepreciationNextYr: Math.max(0, num(state.keepNextYrDep, 1600)),
      annualRunningCostsExisting: Math.max(0, num(state.keepRunningCosts, 2950)),
      replacementAnnualTco: tcoA.annualOwnershipCost,
    });
  }, [
    state.keepCurrentValue,
    state.keepAnnualRepairs,
    state.keepNextYrDep,
    state.keepRunningCosts,
    tcoA.annualOwnershipCost,
  ]);

  const tabOptions: SegmentedOption<CarTcoTab>[] = [
    { value: "tco", label: copy.tabs.tco },
    { value: "depreciation", label: copy.tabs.depreciation },
    { value: "compare", label: copy.tabs.compare },
    { value: "keepOrSell", label: copy.tabs.keepOrSell },
  ];

  const powertrainOptions: SegmentedOption<PowertrainType>[] = [
    { value: "petrol", label: copy.powertrains.petrol },
    { value: "diesel", label: copy.powertrains.diesel },
    { value: "hybrid", label: copy.powertrains.hybrid },
    { value: "ev", label: copy.powertrains.ev },
  ];

  const curveOptions: SegmentedOption<DepreciationCurveMethod>[] = [
    { value: "declining", label: copy.curveMethods.declining },
    { value: "straightLine", label: copy.curveMethods.straightLine },
    { value: "manual", label: copy.curveMethods.manual },
  ];

  const financingOptions: SegmentedOption<"financed" | "cash">[] = [
    { value: "financed", label: copy.financingModes.financed },
    { value: "cash", label: copy.financingModes.cash },
  ];

  const distanceUnitOptions: SegmentedOption<DistanceUnit>[] = [
    { value: "km", label: copy.labels.distanceKm },
    { value: "mi", label: copy.labels.distanceMi },
  ];

  const yearlyColumns: readonly DataTableColumn<CarTcoYearRow>[] = [
    {
      key: "year",
      header: copy.labels.yearCol,
      align: "start",
      sortValue: (r) => r.year,
      csvValue: (r) => r.year,
      render: (r) => <bdi dir="ltr">{r.year}</bdi>,
    },
    {
      key: "resale",
      header: copy.labels.resaleValCol,
      align: "end",
      sortValue: (r) => r.endingValue,
      csvValue: (r) => r.endingValue.toFixed(2),
      render: (r) => <bdi dir="ltr">{fmtCurrency(r.endingValue, state.currency, locale)}</bdi>,
    },
    {
      key: "dep",
      header: copy.labels.annDepCol,
      align: "end",
      sortValue: (r) => r.annualDepreciation,
      csvValue: (r) => r.annualDepreciation.toFixed(2),
      render: (r) => <bdi dir="ltr">{fmtCurrency(r.annualDepreciation, state.currency, locale)}</bdi>,
    },
    {
      key: "energy",
      header: copy.labels.energyCol,
      align: "end",
      sortValue: (r) => r.fuelOrEnergyCost,
      csvValue: (r) => r.fuelOrEnergyCost.toFixed(2),
      render: (r) => <bdi dir="ltr">{fmtCurrency(r.fuelOrEnergyCost, state.currency, locale)}</bdi>,
    },
    {
      key: "maint",
      header: copy.labels.maintCol,
      align: "end",
      sortValue: (r) => r.maintenanceCost,
      csvValue: (r) => r.maintenanceCost.toFixed(2),
      render: (r) => <bdi dir="ltr">{fmtCurrency(r.maintenanceCost, state.currency, locale)}</bdi>,
    },
    {
      key: "ins",
      header: copy.labels.insFeesCol,
      align: "end",
      sortValue: (r) => r.insuranceAndFeesCost,
      csvValue: (r) => r.insuranceAndFeesCost.toFixed(2),
      render: (r) => <bdi dir="ltr">{fmtCurrency(r.insuranceAndFeesCost, state.currency, locale)}</bdi>,
    },
    {
      key: "cumTco",
      header: copy.labels.cumTcoCol,
      align: "end",
      sortValue: (r) => r.cumulativeNetTco,
      csvValue: (r) => r.cumulativeNetTco.toFixed(2),
      render: (r) => (
        <bdi dir="ltr" className="font-bold text-amber-700 dark:text-amber-300">
          {fmtCurrency(r.cumulativeNetTco, state.currency, locale)}
        </bdi>
      ),
    },
  ];

  const relatedSlugs = [
    "vehicle-depreciation",
    "auto-loan-payment",
    "auto-lease-vs-buy",
    "fuel-efficiency",
    "ev-charging-cost-time",
    "road-trip-cost-split",
  ];

  const inputsPanel = (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-1">
          <span className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
            {copy.labels.currency}
          </span>
          <select
            value={state.currency}
            onChange={(e) => setState((prev) => ({ ...prev, currency: e.target.value }))}
            className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
          >
            {CREATOR_CURRENCIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <span className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
            {copy.labels.vehiclePreset}
          </span>
          <select
            value={state.carA.presetId}
            onChange={(e) => applyPresetToCarA(e.target.value as VehicleCategoryPresetId)}
            className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
          >
            {VEHICLE_TCO_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {copy.vehiclePresets[p.id]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {state.tab !== "keepOrSell" ? (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/60">
          {state.tab === "compare" && (
            <div className="text-xs font-bold text-amber-700 dark:text-amber-300">
              {copy.labels.compareCarATitle}
            </div>
          )}

          <div className="space-y-1">
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
              {copy.labels.powertrainType}
            </span>
            <SegmentedControl
              compact
              options={powertrainOptions}
              value={state.carA.powertrain}
              onChange={(v) => updateCarA({ powertrain: v })}
              ariaLabel={copy.labels.powertrainType}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <NumberField
              id="car-price"
              label={copy.labels.purchasePrice}
              value={state.carA.purchasePrice}
              onChange={(v) => updateCarA({ purchasePrice: v })}
              min={0}
              prefix={state.currency}
            />
            <NumberField
              id="car-horizon"
              label={copy.labels.horizonYears}
              value={state.carA.horizonYears}
              onChange={(v) => updateCarA({ horizonYears: v })}
              min={1}
              max={15}
            />
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
              {copy.labels.curveMethod}
            </span>
            <SegmentedControl
              compact
              options={curveOptions}
              value={state.carA.curveMethod}
              onChange={(v) => updateCarA({ curveMethod: v })}
              ariaLabel={copy.labels.curveMethod}
            />
          </div>

          {state.carA.curveMethod === "declining" ? (
            <div className="space-y-2.5">
              <div className="grid gap-3 sm:grid-cols-2">
                <NumberField
                  id="car-dep-rate"
                  label={copy.labels.annualDepPct}
                  value={state.carA.annualDepPct}
                  onChange={(v) => updateCarA({ annualDepPct: v })}
                  min={0}
                  max={60}
                  step="0.5"
                  suffix="%"
                />
                {state.carA.useSteeperYear1 && (
                  <NumberField
                    id="car-y1-dep"
                    label={copy.labels.year1DepPct}
                    value={state.carA.year1DepPct}
                    onChange={(v) => updateCarA({ year1DepPct: v })}
                    min={0}
                    max={65}
                    step="0.5"
                    suffix="%"
                  />
                )}
              </div>
              <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={state.carA.useSteeperYear1}
                  onChange={(e) => updateCarA({ useSteeperYear1: e.target.checked })}
                  className="h-4 w-4 accent-amber-500"
                />
                <span>{copy.labels.useSteeperYear1}</span>
              </label>
            </div>
          ) : (
            <NumberField
              id="car-manual-resale"
              label={copy.labels.manualResaleValue}
              value={state.carA.manualResaleValue}
              onChange={(v) => updateCarA({ manualResaleValue: v })}
              min={0}
              prefix={state.currency}
            />
          )}

          {state.tab !== "depreciation" && (
            <>
              <div className="grid gap-3 border-t border-slate-200 pt-3 dark:border-slate-800 sm:grid-cols-2">
                <NumberField
                  id="car-dist"
                  label={copy.labels.annualDistance}
                  value={state.carA.annualDistance}
                  onChange={(v) => updateCarA({ annualDistance: v })}
                  min={0}
                />
                <div className="space-y-1">
                  <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Unit
                  </span>
                  <SegmentedControl
                    compact
                    options={distanceUnitOptions}
                    value={state.carA.distanceUnit}
                    onChange={(v) => updateCarA({ distanceUnit: v })}
                    ariaLabel={copy.labels.annualDistance}
                  />
                </div>
              </div>

              {state.carA.powertrain === "ev" ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  <NumberField
                    id="car-ev-eff"
                    label={copy.labels.evKwhPer100Km}
                    value={state.carA.evKwhPer100Km}
                    onChange={(v) => updateCarA({ evKwhPer100Km: v })}
                    min={1}
                    step="0.5"
                  />
                  <NumberField
                    id="car-elec-rate"
                    label={copy.labels.electricityRatePerKwh}
                    value={state.carA.electricityRatePerKwh}
                    onChange={(v) => updateCarA({ electricityRatePerKwh: v })}
                    min={0}
                    step="0.01"
                    prefix={state.currency}
                  />
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  <NumberField
                    id="car-fuel-econ"
                    label={copy.labels.fuelEconomy}
                    value={state.carA.fuelEconomyLPer100Km}
                    onChange={(v) => updateCarA({ fuelEconomyLPer100Km: v })}
                    min={0.5}
                    step="0.1"
                  />
                  <NumberField
                    id="car-fuel-price"
                    label={copy.labels.fuelPricePerUnit}
                    value={state.carA.fuelPricePerLiter}
                    onChange={(v) => updateCarA({ fuelPricePerLiter: v })}
                    min={0}
                    step="0.05"
                    prefix={state.currency}
                  />
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                <NumberField
                  id="car-ins"
                  label={copy.labels.annualInsurance}
                  value={state.carA.annualInsurance}
                  onChange={(v) => updateCarA({ annualInsurance: v })}
                  min={0}
                  prefix={state.currency}
                />
                <NumberField
                  id="car-maint"
                  label={copy.labels.annualMaintenanceBase}
                  value={state.carA.annualMaintenanceBase}
                  onChange={(v) => updateCarA({ annualMaintenanceBase: v })}
                  min={0}
                  prefix={state.currency}
                />
              </div>

              <button
                type="button"
                onClick={() => setShowAdvanced((s) => !s)}
                className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-[#0d1924] dark:text-slate-200"
              >
                <span>{copy.labels.advancedToggle}</span>
                <span>{showAdvanced ? "−" : "+"}</span>
              </button>

              {showAdvanced && (
                <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-[#0d1924]">
                  <div className="space-y-1">
                    <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {copy.labels.financingMode}
                    </span>
                    <SegmentedControl
                      compact
                      options={financingOptions}
                      value={state.carA.financingMode}
                      onChange={(v) => updateCarA({ financingMode: v })}
                      ariaLabel={copy.labels.financingMode}
                    />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <NumberField
                      id="car-tax"
                      label={copy.labels.salesTaxPct}
                      value={state.carA.salesTaxPct}
                      onChange={(v) => updateCarA({ salesTaxPct: v })}
                      min={0}
                      max={40}
                      suffix="%"
                    />
                    <NumberField
                      id="car-fees"
                      label={copy.labels.feesAmount}
                      value={state.carA.feesAmount}
                      onChange={(v) => updateCarA({ feesAmount: v })}
                      min={0}
                      prefix={state.currency}
                    />
                  </div>
                  {state.carA.financingMode === "financed" && (
                    <div className="grid gap-3 sm:grid-cols-2">
                      <NumberField
                        id="car-down"
                        label={copy.labels.downPayment}
                        value={state.carA.downPayment}
                        onChange={(v) => updateCarA({ downPayment: v })}
                        min={0}
                        prefix={state.currency}
                      />
                      <NumberField
                        id="car-trade"
                        label={copy.labels.tradeInValue}
                        value={state.carA.tradeInValue}
                        onChange={(v) => updateCarA({ tradeInValue: v })}
                        min={0}
                        prefix={state.currency}
                      />
                      <NumberField
                        id="car-apr"
                        label={copy.labels.loanAprPct}
                        value={state.carA.loanAprPct}
                        onChange={(v) => updateCarA({ loanAprPct: v })}
                        min={0}
                        max={40}
                        step="0.1"
                        suffix="%"
                      />
                      <NumberField
                        id="car-term"
                        label={copy.labels.loanTermMonths}
                        value={state.carA.loanTermMonths}
                        onChange={(v) => updateCarA({ loanTermMonths: v })}
                        min={12}
                        max={96}
                      />
                    </div>
                  )}
                  <div className="grid gap-3 sm:grid-cols-2">
                    <NumberField
                      id="car-reg"
                      label={copy.labels.annualRegTax}
                      value={state.carA.annualRegTax}
                      onChange={(v) => updateCarA({ annualRegTax: v })}
                      min={0}
                      prefix={state.currency}
                    />
                    <NumberField
                      id="car-park"
                      label={copy.labels.annualParkingTolls}
                      value={state.carA.annualParkingTolls}
                      onChange={(v) => updateCarA({ annualParkingTolls: v })}
                      min={0}
                      prefix={state.currency}
                    />
                    <NumberField
                      id="car-maint-esc"
                      label={copy.labels.maintEscalationPct}
                      value={state.carA.maintEscalationPct}
                      onChange={(v) => updateCarA({ maintEscalationPct: v })}
                      min={0}
                      max={25}
                      suffix="%"
                    />
                    <NumberField
                      id="car-warranty-bump"
                      label={copy.labels.outOfWarrantyBump}
                      value={state.carA.outOfWarrantyBump}
                      onChange={(v) => updateCarA({ outOfWarrantyBump: v })}
                      min={0}
                      prefix={state.currency}
                    />
                  </div>
                  <div className="space-y-2 border-t border-slate-200 pt-2 dark:border-slate-800">
                    <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
                      <input
                        type="checkbox"
                        checked={state.carA.enableIncentive}
                        onChange={(e) => updateCarA({ enableIncentive: e.target.checked })}
                        className="h-4 w-4 accent-amber-500"
                      />
                      <span>{copy.labels.enableIncentive}</span>
                    </label>
                    <p className="text-[10px] text-slate-500">{copy.labels.incentiveNote}</p>
                    {state.carA.enableIncentive && (
                      <NumberField
                        id="car-incentive"
                        label={copy.labels.incentiveAmount}
                        value={state.carA.incentiveAmount}
                        onChange={(v) => updateCarA({ incentiveAmount: v })}
                        min={0}
                        prefix={state.currency}
                      />
                    )}
                    <label className="flex cursor-pointer items-center gap-2 pt-1 text-xs font-medium">
                      <input
                        type="checkbox"
                        checked={state.carA.includeOpportunityCost}
                        onChange={(e) => updateCarA({ includeOpportunityCost: e.target.checked })}
                        className="h-4 w-4 accent-amber-500"
                      />
                      <span>{copy.labels.includeOppCost}</span>
                    </label>
                    {state.carA.includeOpportunityCost && (
                      <NumberField
                        id="car-opp-rate"
                        label={copy.labels.oppRatePct}
                        value={state.carA.opportunityRatePct}
                        onChange={(v) => updateCarA({ opportunityRatePct: v })}
                        min={0}
                        max={15}
                        step="0.25"
                        suffix="%"
                      />
                    )}
                  </div>
                </div>
              )}
            </>
          )}

          {state.tab === "compare" && (
            <div className="space-y-3 border-t border-slate-200 pt-3 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-sky-700 dark:text-sky-300">
                  {copy.labels.compareCarBTitle}
                </span>
                <button
                  type="button"
                  onClick={loadEvBenchmarkIntoB}
                  className="rounded-lg border border-sky-400/50 bg-sky-500/10 px-2.5 py-1 text-[11px] font-semibold text-sky-800 hover:bg-sky-500/20 dark:text-sky-300"
                >
                  {copy.labels.compareSwapPresetEv}
                </button>
              </div>
              <SegmentedControl
                compact
                options={powertrainOptions}
                value={state.carB.powertrain}
                onChange={(v) => updateCarB({ powertrain: v })}
                ariaLabel={copy.labels.compareCarBTitle}
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <NumberField
                  id="carb-price"
                  label={copy.labels.purchasePrice}
                  value={state.carB.purchasePrice}
                  onChange={(v) => updateCarB({ purchasePrice: v })}
                  min={0}
                  prefix={state.currency}
                />
                <NumberField
                  id="carb-dep"
                  label={copy.labels.annualDepPct}
                  value={state.carB.annualDepPct}
                  onChange={(v) => updateCarB({ annualDepPct: v })}
                  min={0}
                  max={60}
                  step="0.5"
                  suffix="%"
                />
                {state.carB.powertrain === "ev" ? (
                  <>
                    <NumberField
                      id="carb-ev-eff"
                      label={copy.labels.evKwhPer100Km}
                      value={state.carB.evKwhPer100Km}
                      onChange={(v) => updateCarB({ evKwhPer100Km: v })}
                      min={1}
                    />
                    <NumberField
                      id="carb-elec"
                      label={copy.labels.electricityRatePerKwh}
                      value={state.carB.electricityRatePerKwh}
                      onChange={(v) => updateCarB({ electricityRatePerKwh: v })}
                      min={0}
                      step="0.01"
                      prefix={state.currency}
                    />
                  </>
                ) : (
                  <>
                    <NumberField
                      id="carb-fuel"
                      label={copy.labels.fuelEconomy}
                      value={state.carB.fuelEconomyLPer100Km}
                      onChange={(v) => updateCarB({ fuelEconomyLPer100Km: v })}
                      min={0.5}
                      step="0.1"
                    />
                    <NumberField
                      id="carb-fuel-p"
                      label={copy.labels.fuelPricePerUnit}
                      value={state.carB.fuelPricePerLiter}
                      onChange={(v) => updateCarB({ fuelPricePerLiter: v })}
                      min={0}
                      step="0.05"
                      prefix={state.currency}
                    />
                  </>
                )}
                <NumberField
                  id="carb-ins"
                  label={copy.labels.annualInsurance}
                  value={state.carB.annualInsurance}
                  onChange={(v) => updateCarB({ annualInsurance: v })}
                  min={0}
                  prefix={state.currency}
                />
                <NumberField
                  id="carb-maint"
                  label={copy.labels.annualMaintenanceBase}
                  value={state.carB.annualMaintenanceBase}
                  onChange={(v) => updateCarB({ annualMaintenanceBase: v })}
                  min={0}
                  prefix={state.currency}
                />
              </div>
              <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
                <input
                  type="checkbox"
                  checked={state.carB.enableIncentive}
                  onChange={(e) => updateCarB({ enableIncentive: e.target.checked })}
                  className="h-4 w-4 accent-amber-500"
                />
                <span>{copy.labels.enableIncentive} (B)</span>
              </label>
              {state.carB.enableIncentive && (
                <NumberField
                  id="carb-inc"
                  label={copy.labels.incentiveAmount}
                  value={state.carB.incentiveAmount}
                  onChange={(v) => updateCarB({ incentiveAmount: v })}
                  min={0}
                  prefix={state.currency}
                />
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/60">
          <NumberField
            id="keep-val"
            label={copy.labels.keepCurrentValue}
            value={state.keepCurrentValue}
            onChange={(v) => setState((p) => ({ ...p, keepCurrentValue: v }))}
            min={0}
            prefix={state.currency}
          />
          <NumberField
            id="keep-rep"
            label={copy.labels.keepAnnualRepairs}
            value={state.keepAnnualRepairs}
            onChange={(v) => setState((p) => ({ ...p, keepAnnualRepairs: v }))}
            min={0}
            prefix={state.currency}
          />
          <NumberField
            id="keep-dep"
            label={copy.labels.keepNextYrDep}
            value={state.keepNextYrDep}
            onChange={(v) => setState((p) => ({ ...p, keepNextYrDep: v }))}
            min={0}
            prefix={state.currency}
          />
          <NumberField
            id="keep-run"
            label={copy.labels.keepRunningCosts}
            value={state.keepRunningCosts}
            onChange={(v) => setState((p) => ({ ...p, keepRunningCosts: v }))}
            min={0}
            prefix={state.currency}
          />
        </div>
      )}

      <div className="space-y-1 rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-[11px] text-slate-600 dark:border-slate-800 dark:bg-[#08111a]/60 dark:text-slate-400">
        <p>{copy.assumptionDisclaimer}</p>
        <p className="text-[10px] opacity-80">
          {copy.lastUpdatedLabel}: <bdi dir="ltr">{CAR_TCO_CONFIG_LAST_UPDATED}</bdi>
        </p>
      </div>
    </div>
  );

  const resultsPanel = (
    <div className="space-y-4">
      {(state.tab === "tco" || state.tab === "depreciation") && (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <ResultCard
              highlight
              label={
                state.tab === "depreciation"
                  ? copy.labels.endingResaleLabel
                  : copy.labels.totalTrueCostHeadline
              }
              value={fmtCurrency(
                state.tab === "depreciation" ? tcoA.endingResaleValue : tcoA.totalTrueOwnershipCost,
                state.currency,
                locale
              )}
            />
            <ResultCard
              tone="amber"
              label={
                state.tab === "depreciation"
                  ? copy.labels.totalDepLabel
                  : copy.labels.monthlyCostLabel
              }
              value={fmtCurrency(
                state.tab === "depreciation" ? tcoA.totalDepreciation : tcoA.monthlyOwnershipCost,
                state.currency,
                locale
              )}
            />
            <ResultCard
              tone="sky"
              label={copy.labels.costPerKmLabel}
              value={fmtCurrency(tcoA.costPerKm, state.currency, locale, 3)}
              subtext={`${copy.labels.costPerMileLabel}: ${fmtCurrency(tcoA.costPerMile, state.currency, locale, 3)}`}
            />
            <ResultCard
              label={
                state.tab === "depreciation"
                  ? copy.labels.annualCostLabel
                  : copy.labels.endingResaleLabel
              }
              value={fmtCurrency(
                state.tab === "depreciation" ? tcoA.annualOwnershipCost : tcoA.endingResaleValue,
                state.currency,
                locale
              )}
              subtext={`${copy.labels.annualEnergyCostLabel}: ${fmtCurrency(tcoA.annualFuelOrEnergyBase, state.currency, locale)}`}
            />
            {state.carA.financingMode === "financed" && state.tab === "tco" && (
              <>
                <ResultCard
                  label={copy.labels.loanMonthlyLabel}
                  value={fmtCurrency(tcoA.monthlyLoanPayment, state.currency, locale, 2)}
                />
                <ResultCard
                  label={copy.labels.loanInterestHorizonLabel}
                  value={fmtCurrency(tcoA.loanInterestTotalHorizon, state.currency, locale)}
                  subtext={`${copy.labels.loanInterestFullTermLabel}: ${fmtCurrency(tcoA.loanInterestFullTerm, state.currency, locale)}`}
                />
              </>
            )}
          </div>

          {tcoA.totalTrueOwnershipCost > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                {copy.labels.breakdownHeading}
              </h3>
              <DonutChart
                centerLabel={copy.labels.annualCostLabel}
                centerValue={fmtCurrency(tcoA.annualOwnershipCost, state.currency, locale)}
                segments={[
                  {
                    label: copy.labels.depreciationSeg,
                    value: tcoA.totalDepreciation,
                    displayValue: fmtCurrency(tcoA.totalDepreciation, state.currency, locale),
                    color: "#f59e0b",
                  },
                  {
                    label: copy.labels.fuelEnergySeg,
                    value: tcoA.totalEnergyFuelCost,
                    displayValue: fmtCurrency(tcoA.totalEnergyFuelCost, state.currency, locale),
                    color: "#10b981",
                  },
                  {
                    label: copy.labels.maintenanceSeg,
                    value: tcoA.totalMaintenanceCost,
                    displayValue: fmtCurrency(tcoA.totalMaintenanceCost, state.currency, locale),
                    color: "#0ea5e9",
                  },
                  {
                    label: copy.labels.insuranceRegSeg,
                    value: tcoA.totalInsuranceRegParking,
                    displayValue: fmtCurrency(tcoA.totalInsuranceRegParking, state.currency, locale),
                    color: "#8b5cf6",
                  },
                  {
                    label: copy.labels.interestTaxFeesSeg,
                    value: Math.max(
                      0,
                      tcoA.salesTaxAmount + tcoA.feesAmount + tcoA.loanInterestTotalHorizon - tcoA.incentiveApplied
                    ),
                    displayValue: fmtCurrency(
                      Math.max(
                        0,
                        tcoA.salesTaxAmount + tcoA.feesAmount + tcoA.loanInterestTotalHorizon - tcoA.incentiveApplied
                      ),
                      state.currency,
                      locale
                    ),
                    color: "#f43f5e",
                  },
                ]}
              />
            </div>
          )}
        </>
      )}

      {state.tab === "compare" && (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <ResultCard
              highlight
              tone="emerald"
              label={copy.labels.compareWinnerHeadline}
              value={
                comparison.cheaperVehicle === "B"
                  ? `${copy.labels.compareCarBTitle} (${copy.powertrains[state.carB.powertrain]})`
                  : comparison.cheaperVehicle === "A"
                    ? `${copy.labels.compareCarATitle} (${copy.powertrains[state.carA.powertrain]})`
                    : "≈ Tie"
              }
              ltrValue={false}
              subtext={`${copy.labels.compareNetSavingsLabel}: ${fmtCurrency(comparison.netSavings, state.currency, locale)}`}
            />
            <ResultCard
              tone="sky"
              label={copy.labels.compareBreakEvenLabel}
              value={
                comparison.breakEvenYear !== null
                  ? `${copy.labels.yearCol} ${comparison.breakEvenYear}`
                  : copy.labels.compareNoBreakEven
              }
              subtext={`${copy.labels.comparePerKmDelta}: ${fmtCurrency(Math.abs(comparison.costPerKmDelta), state.currency, locale, 3)}`}
            />
            <ResultCard
              label={copy.labels.compareCarATitle}
              value={fmtCurrency(comparison.carA.totalTrueOwnershipCost, state.currency, locale)}
              subtext={`${fmtCurrency(comparison.carA.monthlyOwnershipCost, state.currency, locale)}/mo · ${fmtCurrency(comparison.carA.annualFuelOrEnergyBase, state.currency, locale)}/yr`}
            />
            <ResultCard
              label={copy.labels.compareCarBTitle}
              value={fmtCurrency(comparison.carB.totalTrueOwnershipCost, state.currency, locale)}
              subtext={`${fmtCurrency(comparison.carB.monthlyOwnershipCost, state.currency, locale)}/mo · ${fmtCurrency(comparison.carB.annualFuelOrEnergyBase, state.currency, locale)}/yr`}
            />
          </div>

          <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/75">
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
              {copy.labels.cumTcoCol} ({copy.labels.compareCarATitle} vs. {copy.labels.compareCarBTitle})
            </h3>
            {comparison.yearlyCumulativeComparison.map((row) => {
              const peak = Math.max(1, row.netTcoA, row.netTcoB);
              return (
                <div key={row.year} className="space-y-1 text-[11px]">
                  <div className="flex justify-between font-semibold">
                    <span>
                      {copy.labels.yearCol} <bdi dir="ltr">{row.year}</bdi>
                    </span>
                    <bdi dir="ltr">
                      A: {fmtCurrency(row.netTcoA, state.currency, locale)} | B:{" "}
                      {fmtCurrency(row.netTcoB, state.currency, locale)}
                    </bdi>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-amber-500"
                        style={{ width: `${Math.max(4, (row.netTcoA / peak) * 100)}%` }}
                      />
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-sky-500"
                        style={{ width: `${Math.max(4, (row.netTcoB / peak) * 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {state.tab === "keepOrSell" && (
        <div className="space-y-4">
          <div
            className={`rounded-xl border p-4 text-sm font-bold ${
              keepOrSellResult.recommendation === "keep"
                ? "border-emerald-400/60 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200"
                : keepOrSellResult.recommendation === "replace"
                  ? "border-sky-400/60 bg-sky-500/10 text-sky-900 dark:text-sky-200"
                  : "border-amber-400/60 bg-amber-500/10 text-amber-900 dark:text-amber-200"
            }`}
          >
            {keepOrSellResult.recommendation === "keep"
              ? copy.labels.keepRecommendKeep
              : keepOrSellResult.recommendation === "replace"
                ? copy.labels.keepRecommendReplace
                : copy.labels.keepRecommendClose}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <ResultCard
              highlight
              label={copy.labels.keepAnnualCostOut}
              value={fmtCurrency(keepOrSellResult.keepAnnualCost, state.currency, locale)}
            />
            <ResultCard
              tone="sky"
              label={copy.labels.keepReplaceAnnualTco}
              value={fmtCurrency(keepOrSellResult.replaceAnnualCost, state.currency, locale)}
            />
          </div>
        </div>
      )}
    </div>
  );

  const footerSlot = (
    <div className="space-y-6">
      <DataTable
        caption={copy.labels.yearlyTableCaption}
        columns={yearlyColumns}
        rows={tcoA.yearlyRows}
        rowKey={(r) => String(r.year)}
        exportLabel={copy.exportCsvLabel}
        exportFilename="functivo-car-ownership-tco.csv"
      />

      <div className="space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {copy.labels.subroutesHeading}
        </h3>
        <div className="flex flex-wrap gap-2">
          {CAR_TCO_SUBROUTES.map((sub) => (
            <Link
              key={sub}
              href={`/${locale}/calculators/car-ownership-cost/${sub}`}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                initialSubroute === sub
                  ? "border-amber-500 bg-amber-500 text-slate-950"
                  : "border-slate-200 bg-slate-50 text-slate-700 hover:border-amber-500 dark:border-slate-800 dark:bg-[#08111a] dark:text-slate-200"
              }`}
            >
              {copy.subroutes[sub].heading}
            </Link>
          ))}
        </div>
      </div>

      <div className="space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {bundle.relatedHeading}
        </h3>
        <div className="flex flex-wrap gap-2">
          {relatedSlugs.map((slug) => (
            <Link
              key={slug}
              href={`/${locale}/calculators/${slug}`}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-800 dark:bg-[#0d1924] dark:text-slate-200"
            >
              {getLocalizedCalcName(slug, locale, slug)}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <SegmentedControl
        options={tabOptions}
        value={state.tab}
        onChange={(v) => setState((p) => ({ ...p, tab: v }))}
        ariaLabel={copy.heading}
      />
      <CalculatorShell
        dir={isRtl ? "rtl" : "ltr"}
        badge={copy.badge}
        title={copy.heading}
        subtitle={copy.subtitle}
        actions={
          <>
            <ShareButton
              label={copy.shareLabel}
              copiedLabel={copy.copiedLabel}
              shareTitle={copy.heading}
              getShareUrl={getShareUrl}
            />
            <button
              type="button"
              onClick={handleReset}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-rose-400 hover:text-rose-600 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
            >
              {copy.resetLabel}
            </button>
          </>
        }
        inputsPanel={inputsPanel}
        resultsPanel={resultsPanel}
        footerSlot={footerSlot}
      />
    </div>
  );
}
