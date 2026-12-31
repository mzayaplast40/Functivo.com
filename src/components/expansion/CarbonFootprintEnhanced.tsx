"use client";

import React, { useEffect, useMemo, useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import { getExpansionPhase10Bundle } from "@/i18n/expansion/phase10";
import {
  CURRENCY_CODES,
  formatMoney,
  GRID_PRESETS,
  OFFSET_PRICE_PRESETS,
  type DietPresetId,
  type FlightClassId,
  type FuelTypeId,
  type OffsetTypeId,
  type PeriodUnit,
  type RecyclingLevelId,
} from "@/lib/expansion/carbonFootprintConfig";
import {
  calculateCarbonFootprint,
  createDefaultCarbonScenarioA,
  createDefaultCarbonScenarioB,
  type CarbonFootprintInput,
} from "@/lib/expansion/carbonFootprintMath";
import { LiveBarChart, LiveLineChart } from "@/components/expansion/shared/LiveChart";
import { ScenarioCompare, type DeltaRow } from "@/components/expansion/shared/ScenarioCompare";
import { CsvExportButton, csvNum, type CsvCell } from "@/components/expansion/shared/CsvExportButton";
import { DonutChart } from "@/components/viral/SimpleChart";

function cloneCarbon(inp: CarbonFootprintInput): CarbonFootprintInput {
  return { ...inp, foodKgPerWeek: { ...inp.foodKgPerWeek } };
}

function CarbonScenarioEditor({
  input,
  onChange,
  locale,
}: {
  input: CarbonFootprintInput;
  onChange: (next: CarbonFootprintInput) => void;
  locale: LocaleCode;
}) {
  const c = getExpansionPhase10Bundle(locale).carbonFootprint;

  return (
    <div className="space-y-4 text-xs">
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <label className="space-y-1">
          <span className="text-[11px] text-slate-600 dark:text-slate-400">{c.labels.currency}</span>
          <select value={input.currency} onChange={(e) => onChange({ ...input, currency: e.target.value })} className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 dark:border-slate-700 dark:bg-slate-900">
            {CURRENCY_CODES.map((code) => <option key={code} value={code}>{code}</option>)}
          </select>
        </label>
        <label className="space-y-1">
          <span className="text-[11px] text-slate-600 dark:text-slate-400">{c.labels.displayPeriod}</span>
          <select value={input.displayPeriod} onChange={(e) => onChange({ ...input, displayPeriod: e.target.value as PeriodUnit })} className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 dark:border-slate-700 dark:bg-slate-900">
            {(["daily", "monthly", "yearly"] as const).map((p) => <option key={p} value={p}>{c.periods[p]}</option>)}
          </select>
        </label>
        <label className="space-y-1">
          <span className="text-[11px] text-slate-600 dark:text-slate-400">{c.labels.distanceUnit}</span>
          <select value={input.distanceUnit} onChange={(e) => onChange({ ...input, distanceUnit: e.target.value as "km" | "mi" })} className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 dark:border-slate-700 dark:bg-slate-900">
            <option value="km">{c.labels.unitKm}</option>
            <option value="mi">{c.labels.unitMi}</option>
          </select>
        </label>
        <label className="space-y-1">
          <span className="text-[11px] text-slate-600 dark:text-slate-400">{c.labels.referenceRegion}</span>
          <select value={input.referenceRegion} onChange={(e) => onChange({ ...input, referenceRegion: e.target.value as CarbonFootprintInput["referenceRegion"] })} className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 dark:border-slate-700 dark:bg-slate-900">
            {(["world", "eu", "us", "parisTarget"] as const).map((r) => <option key={r} value={r}>{c.regions[r]}</option>)}
          </select>
        </label>
      </div>

      {/* Transport */}
      <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/60 p-3 dark:border-slate-800 dark:bg-slate-900/40">
        <div className="font-semibold text-slate-800 dark:text-slate-100">{c.labels.transportHeading}</div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <label className="space-y-1">
            <span className="text-[11px] text-slate-500">{c.labels.carDistanceYr} ({input.distanceUnit})</span>
            <input type="number" min={0} value={input.carDistancePerYear} onChange={(e) => onChange({ ...input, carDistancePerYear: Math.max(0, Number(e.target.value) || 0) })} className="w-full rounded border border-slate-300 bg-white px-2 py-1 tabular-nums dark:border-slate-700 dark:bg-slate-900" />
          </label>
          <label className="space-y-1">
            <span className="text-[11px] text-slate-500">{c.labels.fuelType}</span>
            <select value={input.fuelType} onChange={(e) => onChange({ ...input, fuelType: e.target.value as FuelTypeId })} className="w-full rounded border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-900">
              {(["petrol", "diesel", "hybrid", "electric", "none"] as const).map((f) => <option key={f} value={f}>{c.fuelTypes[f]}</option>)}
            </select>
          </label>
          <label className="space-y-1">
            <span className="text-[11px] text-slate-500">{c.labels.passengers}</span>
            <input type="number" min={1} max={12} value={input.carPassengers} onChange={(e) => onChange({ ...input, carPassengers: Math.max(1, Number(e.target.value) || 1) })} className="w-full rounded border border-slate-300 bg-white px-2 py-1 tabular-nums dark:border-slate-700 dark:bg-slate-900" />
          </label>
          <label className="space-y-1">
            <span className="text-[11px] text-slate-500">{c.labels.customFactor}</span>
            <input type="number" min={0} step="0.01" value={input.customFactorKgPerKm} onChange={(e) => onChange({ ...input, customFactorKgPerKm: Math.max(0, Number(e.target.value) || 0) })} className="w-full rounded border border-slate-300 bg-white px-2 py-1 tabular-nums dark:border-slate-700 dark:bg-slate-900" />
          </label>
          <label className="space-y-1">
            <span className="text-[11px] text-slate-500">{c.labels.busKm}</span>
            <input type="number" min={0} value={input.busKmPerYear} onChange={(e) => onChange({ ...input, busKmPerYear: Math.max(0, Number(e.target.value) || 0) })} className="w-full rounded border border-slate-300 bg-white px-2 py-1 tabular-nums dark:border-slate-700 dark:bg-slate-900" />
          </label>
          <label className="space-y-1">
            <span className="text-[11px] text-slate-500">{c.labels.trainKm}</span>
            <input type="number" min={0} value={input.trainKmPerYear} onChange={(e) => onChange({ ...input, trainKmPerYear: Math.max(0, Number(e.target.value) || 0) })} className="w-full rounded border border-slate-300 bg-white px-2 py-1 tabular-nums dark:border-slate-700 dark:bg-slate-900" />
          </label>
          <label className="space-y-1">
            <span className="text-[11px] text-slate-500">{c.labels.metroKm}</span>
            <input type="number" min={0} value={input.metroKmPerYear} onChange={(e) => onChange({ ...input, metroKmPerYear: Math.max(0, Number(e.target.value) || 0) })} className="w-full rounded border border-slate-300 bg-white px-2 py-1 tabular-nums dark:border-slate-700 dark:bg-slate-900" />
          </label>
          <label className="space-y-1">
            <span className="text-[11px] text-slate-500">{c.labels.flightClass}</span>
            <select value={input.flightClass} onChange={(e) => onChange({ ...input, flightClass: e.target.value as FlightClassId })} className="w-full rounded border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-900">
              <option value="economy">{c.flightClasses.economy}</option>
              <option value="business">{c.flightClasses.business}</option>
            </select>
          </label>
          <label className="space-y-1">
            <span className="text-[11px] text-slate-500">{c.labels.shortFlights}</span>
            <input type="number" min={0} value={input.shortHaulFlightsPerYear} onChange={(e) => onChange({ ...input, shortHaulFlightsPerYear: Math.max(0, Number(e.target.value) || 0) })} className="w-full rounded border border-slate-300 bg-white px-2 py-1 tabular-nums dark:border-slate-700 dark:bg-slate-900" />
          </label>
          <label className="space-y-1">
            <span className="text-[11px] text-slate-500">{c.labels.medFlights}</span>
            <input type="number" min={0} value={input.mediumHaulFlightsPerYear} onChange={(e) => onChange({ ...input, mediumHaulFlightsPerYear: Math.max(0, Number(e.target.value) || 0) })} className="w-full rounded border border-slate-300 bg-white px-2 py-1 tabular-nums dark:border-slate-700 dark:bg-slate-900" />
          </label>
          <label className="space-y-1">
            <span className="text-[11px] text-slate-500">{c.labels.longFlights}</span>
            <input type="number" min={0} value={input.longHaulFlightsPerYear} onChange={(e) => onChange({ ...input, longHaulFlightsPerYear: Math.max(0, Number(e.target.value) || 0) })} className="w-full rounded border border-slate-300 bg-white px-2 py-1 tabular-nums dark:border-slate-700 dark:bg-slate-900" />
          </label>
          <label className="flex items-end gap-1.5 pb-1 text-[11px]">
            <input type="checkbox" checked={input.includeRadiativeForcing} onChange={(e) => onChange({ ...input, includeRadiativeForcing: e.target.checked })} />
            {c.labels.radiativeForcing}
          </label>
        </div>
      </div>

      {/* Home Energy */}
      <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/60 p-3 dark:border-slate-800 dark:bg-slate-900/40">
        <div className="font-semibold text-slate-800 dark:text-slate-100">{c.labels.energyHeading}</div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <label className="space-y-1">
            <span className="text-[11px] text-slate-500">{c.labels.electricityKwhMo}</span>
            <input type="number" min={0} value={input.electricityKwhPerMonth} onChange={(e) => onChange({ ...input, electricityKwhPerMonth: Math.max(0, Number(e.target.value) || 0) })} className="w-full rounded border border-slate-300 bg-white px-2 py-1 tabular-nums dark:border-slate-700 dark:bg-slate-900" />
          </label>
          <label className="space-y-1">
            <span className="text-[11px] text-slate-500">{c.labels.gridPreset}</span>
            <select
              value={input.gridPresetId}
              onChange={(e) => {
                const p = GRID_PRESETS.find((g) => g.id === e.target.value);
                onChange({ ...input, gridPresetId: e.target.value, gridFactorKgPerKwh: p ? p.kgPerKwh : input.gridFactorKgPerKwh });
              }}
              className="w-full rounded border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
            >
              {GRID_PRESETS.map((g) => <option key={g.id} value={g.id}>{g.id.toUpperCase()} ({g.kgPerKwh})</option>)}
            </select>
          </label>
          <label className="space-y-1">
            <span className="text-[11px] text-slate-500">{c.labels.gridFactor}</span>
            <input type="number" min={0} step="0.01" value={input.gridFactorKgPerKwh} onChange={(e) => onChange({ ...input, gridFactorKgPerKwh: Math.max(0, Number(e.target.value) || 0) })} className="w-full rounded border border-slate-300 bg-white px-2 py-1 tabular-nums dark:border-slate-700 dark:bg-slate-900" />
          </label>
          <label className="space-y-1">
            <span className="text-[11px] text-slate-500">{c.labels.renewablePct}</span>
            <input type="number" min={0} max={100} value={input.renewablePct} onChange={(e) => onChange({ ...input, renewablePct: Math.max(0, Math.min(100, Number(e.target.value) || 0)) })} className="w-full rounded border border-slate-300 bg-white px-2 py-1 tabular-nums dark:border-slate-700 dark:bg-slate-900" />
          </label>
          <label className="space-y-1">
            <span className="text-[11px] text-slate-500">{c.labels.naturalGasMo}</span>
            <input type="number" min={0} value={input.naturalGasKwhPerMonth} onChange={(e) => onChange({ ...input, naturalGasKwhPerMonth: Math.max(0, Number(e.target.value) || 0) })} className="w-full rounded border border-slate-300 bg-white px-2 py-1 tabular-nums dark:border-slate-700 dark:bg-slate-900" />
          </label>
          <label className="space-y-1">
            <span className="text-[11px] text-slate-500">{c.labels.householdSize}</span>
            <input type="number" min={1} max={30} value={input.householdSize} onChange={(e) => onChange({ ...input, householdSize: Math.max(1, Number(e.target.value) || 1) })} className="w-full rounded border border-slate-300 bg-white px-2 py-1 tabular-nums dark:border-slate-700 dark:bg-slate-900" />
          </label>
        </div>
      </div>

      {/* Food & Consumption */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/60 p-3 dark:border-slate-800 dark:bg-slate-900/40">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-slate-800 dark:text-slate-100">{c.labels.foodHeading}</span>
            <label className="inline-flex items-center gap-1 text-[11px]">
              <input type="checkbox" checked={input.useDetailedFood} onChange={(e) => onChange({ ...input, useDetailedFood: e.target.checked })} />
              {c.labels.detailedFoodToggle}
            </label>
          </div>
          {!input.useDetailedFood ? (
            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1">
                <span className="text-[11px] text-slate-500">{c.labels.dietPreset}</span>
                <select value={input.dietPreset} onChange={(e) => onChange({ ...input, dietPreset: e.target.value as DietPresetId })} className="w-full rounded border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-900">
                  {(["vegan", "vegetarian", "pescatarian", "average", "highMeat"] as const).map((d) => <option key={d} value={d}>{c.dietPresets[d]}</option>)}
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-[11px] text-slate-500">{c.labels.foodWastePct}</span>
                <input type="number" min={0} max={80} value={input.foodWastePct} onChange={(e) => onChange({ ...input, foodWastePct: Math.max(0, Math.min(80, Number(e.target.value) || 0)) })} className="w-full rounded border border-slate-300 bg-white px-2 py-1 tabular-nums dark:border-slate-700 dark:bg-slate-900" />
              </label>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {(["beef", "lamb", "pork", "chicken", "fish", "dairy", "eggs", "plantFoods"] as const).map((k) => (
                <label key={k} className="space-y-0.5">
                  <span className="text-[10px] text-slate-500">{c.labels[k]}</span>
                  <input
                    type="number" min={0} step="0.1"
                    value={input.foodKgPerWeek[k]}
                    onChange={(e) => onChange({ ...input, foodKgPerWeek: { ...input.foodKgPerWeek, [k]: Math.max(0, Number(e.target.value) || 0) } })}
                    className="w-full rounded border border-slate-300 bg-white px-1.5 py-1 tabular-nums dark:border-slate-700 dark:bg-slate-900"
                  />
                </label>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/60 p-3 dark:border-slate-800 dark:bg-slate-900/40">
          <div className="font-semibold text-slate-800 dark:text-slate-100">{c.labels.consumptionHeading} & {c.labels.offsetHeading}</div>
          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span className="text-[11px] text-slate-500">{c.labels.shoppingSpendMo}</span>
              <input type="number" min={0} value={input.shoppingSpendPerMonth} onChange={(e) => onChange({ ...input, shoppingSpendPerMonth: Math.max(0, Number(e.target.value) || 0) })} className="w-full rounded border border-slate-300 bg-white px-2 py-1 tabular-nums dark:border-slate-700 dark:bg-slate-900" />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] text-slate-500">{c.labels.recyclingLevel}</span>
              <select value={input.recyclingLevel} onChange={(e) => onChange({ ...input, recyclingLevel: e.target.value as RecyclingLevelId })} className="w-full rounded border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-900">
                {(["low", "average", "high"] as const).map((lvl) => <option key={lvl} value={lvl}>{c.recyclingLevels[lvl]}</option>)}
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-[11px] text-slate-500">{c.labels.offsetPrice}</span>
              <input type="number" min={0} value={input.offsetPricePerTonne} onChange={(e) => onChange({ ...input, offsetPricePerTonne: Math.max(0, Number(e.target.value) || 0) })} className="w-full rounded border border-slate-300 bg-white px-2 py-1 tabular-nums dark:border-slate-700 dark:bg-slate-900" />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] text-slate-500">{c.labels.offsetType}</span>
              <select value={input.offsetType} onChange={(e) => onChange({ ...input, offsetType: e.target.value as OffsetTypeId })} className="w-full rounded border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-900">
                {(["trees", "renewables", "removal"] as const).map((t) => <option key={t} value={t}>{c.offsetTypes[t]}</option>)}
              </select>
            </label>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            {(["low", "medium", "high"] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => onChange({ ...input, offsetPricePerTonne: OFFSET_PRICE_PRESETS[p] })}
                className="rounded border border-slate-300 bg-white px-2 py-0.5 text-[10px] hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
              >
                {p === "low" ? c.labels.presetLow : p === "medium" ? c.labels.presetMed : c.labels.presetHigh}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function CarbonFootprintEnhanced({ locale }: { locale: LocaleCode }) {
  const c = getExpansionPhase10Bundle(locale).carbonFootprint;
  const [compareMode, setCompareMode] = useState(false);
  const [scenarioA, setScenarioA] = useState<CarbonFootprintInput>(() => createDefaultCarbonScenarioA());
  const [scenarioB, setScenarioB] = useState<CarbonFootprintInput>(() => createDefaultCarbonScenarioB());
  const [dA, setDA] = useState<CarbonFootprintInput>(scenarioA);
  const [dB, setDB] = useState<CarbonFootprintInput>(scenarioB);

  useEffect(() => {
    const id = setTimeout(() => setDA(scenarioA), 100);
    return () => clearTimeout(id);
  }, [scenarioA]);

  useEffect(() => {
    const id = setTimeout(() => setDB(scenarioB), 100);
    return () => clearTimeout(id);
  }, [scenarioB]);

  const resA = useMemo(() => calculateCarbonFootprint(dA), [dA]);
  const resB = useMemo(() => calculateCarbonFootprint(dB), [dB]);
  const fmtCur = (v: number) => formatMoney(v, dA.currency, locale);

  const periodKg = dA.displayPeriod === "daily" ? resA.totalKgPerDay : dA.displayPeriod === "monthly" ? resA.totalKgPerMonth : resA.totalKgPerYear;

  const deltaRows = useMemo<DeltaRow[]>(() => {
    const mk = (key: string, label: string, a: number, b: number, unit: string, isMoney = false): DeltaRow => {
      const fmt = (n: number) => isMoney ? formatMoney(n, dA.currency, locale) : `${n.toFixed(2)}${unit ? ` ${unit}` : ""}`;
      return {
        key,
        label,
        displayA: fmt(a),
        displayB: fmt(b),
        valueA: a,
        valueB: b,
        formatDelta: (diff) => `${diff > 0 ? "+" : ""}${fmt(diff)}`,
        betterWhen: "lower",
      };
    };
    return [
      mk("annual", c.outputs.totalAnnual, resA.totalTonnesPerYear, resB.totalTonnesPerYear, c.outputs.tonnesUnit),
      mk("monthly", c.outputs.totalMonthly, resA.totalKgPerMonth, resB.totalKgPerMonth, c.outputs.kgUnit),
      mk("offset", c.outputs.offsetCostYr, resA.offsetCostPerYear, resB.offsetCostPerYear, "", true),
      mk("trees", c.outputs.treesEquivalent, resA.treesEquivalentPerYear, resB.treesEquivalentPerYear, ""),
    ];
  }, [resA, resB, c, dA.currency, locale]);

  const donutSegments = useMemo(
    () => [
      { label: c.domains.transport, value: resA.groupedKgPerYear.transport, displayValue: `${(resA.groupedKgPerYear.transport / 1000).toFixed(2)} t`, color: "#0ea5e9" },
      { label: c.domains.homeEnergy, value: resA.groupedKgPerYear.homeEnergy, displayValue: `${(resA.groupedKgPerYear.homeEnergy / 1000).toFixed(2)} t`, color: "#f59e0b" },
      { label: c.domains.food, value: resA.groupedKgPerYear.food, displayValue: `${(resA.groupedKgPerYear.food / 1000).toFixed(2)} t`, color: "#10b981" },
      { label: c.domains.consumption, value: resA.groupedKgPerYear.consumption, displayValue: `${(resA.groupedKgPerYear.consumption / 1000).toFixed(2)} t`, color: "#8b5cf6" },
    ].filter((s) => s.value > 0),
    [resA.groupedKgPerYear, c]
  );

  const lineSeries = useMemo(() => {
    const list = [
      {
        id: "base",
        label: compareMode ? `${c.shared.scenarioA} (${c.charts.baselineLabel})` : c.charts.baselineLabel,
        color: "#f59e0b",
        points: resA.projectionYears.map((p) => ({ x: p.year, y: p.baselineCumulativeTonnes })),
      },
      {
        id: "levers",
        label: compareMode ? `${c.shared.scenarioA} (${c.charts.withLeversLabel})` : c.charts.withLeversLabel,
        color: "#10b981",
        dashed: true,
        points: resA.projectionYears.map((p) => ({ x: p.year, y: p.withLeversCumulativeTonnes })),
      },
    ];
    if (compareMode) {
      list.push({
        id: "b-base",
        label: `${c.shared.scenarioB} (${c.charts.baselineLabel})`,
        color: "#0ea5e9",
        dashed: false,
        points: resB.projectionYears.map((p) => ({ x: p.year, y: p.baselineCumulativeTonnes })),
      });
    }
    return list;
  }, [resA.projectionYears, resB.projectionYears, compareMode, c]);

  const buildCsvRows = (): CsvCell[][] => [
    [c.csv.sectionMeta, dA.currency, dA.displayPeriod, dA.distanceUnit],
    [],
    [c.csv.sectionSummary, c.csv.colField, c.csv.colValueA, c.csv.colValueB, c.csv.colDelta],
    ["", c.outputs.totalAnnual, csvNum(resA.totalTonnesPerYear), csvNum(resB.totalTonnesPerYear), csvNum(resB.totalTonnesPerYear - resA.totalTonnesPerYear)],
    ["", c.outputs.offsetCostYr, csvNum(resA.offsetCostPerYear), csvNum(resB.offsetCostPerYear), csvNum(resB.offsetCostPerYear - resA.offsetCostPerYear)],
    ["", c.outputs.treesEquivalent, csvNum(resA.treesEquivalentPerYear), csvNum(resB.treesEquivalentPerYear), csvNum(resB.treesEquivalentPerYear - resA.treesEquivalentPerYear)],
    [],
    [c.csv.sectionDomains, c.csv.colDomain, c.csv.colValueA, c.csv.colValueB, c.csv.colDelta],
    ...(["transport", "homeEnergy", "food", "consumption"] as const).map((k) => [
      "", c.domains[k], csvNum(resA.groupedKgPerYear[k]), csvNum(resB.groupedKgPerYear[k]),
      csvNum(resB.groupedKgPerYear[k] - resA.groupedKgPerYear[k]),
    ]),
    [],
    [c.csv.sectionLevers, c.csv.colField, c.outputs.saveYr],
    ...resA.topLevers.map((l) => ["", c.leverLabels[l.id], csvNum(l.annualSavingsTonnes)]),
  ];

  return (
    <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0d1926] sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs dark:border-slate-700 dark:bg-slate-800/70">
          <button type="button" onClick={() => setCompareMode(false)} className={`rounded-md px-3 py-1 font-semibold ${!compareMode ? "bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white" : "text-slate-600 dark:text-slate-300"}`}>
            {c.labels.singleMode}
          </button>
          <button type="button" onClick={() => setCompareMode(true)} className={`rounded-md px-3 py-1 font-semibold ${compareMode ? "bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white" : "text-slate-600 dark:text-slate-300"}`}>
            {c.labels.compareMode}
          </button>
        </div>
        <CsvExportButton label={c.shared.exportCsv} slug="personal-carbon-footprint-offset-calculator" getRows={buildCsvRows} />
      </div>

      {(resA.warnings.highEmissions || resA.warnings.zeroHouseholdFallback || resA.warnings.zeroPassengersFallback) && (
        <div className="space-y-1 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200">
          {resA.warnings.highEmissions && <div>{c.warnings.highEmissions}</div>}
          {resA.warnings.zeroHouseholdFallback && <div>{c.warnings.zeroHousehold}</div>}
          {resA.warnings.zeroPassengersFallback && <div>{c.warnings.zeroPassengers}</div>}
        </div>
      )}

      {!compareMode ? (
        <CarbonScenarioEditor input={scenarioA} onChange={setScenarioA} locale={locale} />
      ) : (
        <ScenarioCompare
          title={c.labels.compareMode}
          labelA={c.shared.scenarioA}
          labelB={c.shared.scenarioB}
          copyAToBLabel={c.shared.copyAToB}
          resetLabel={c.shared.reset}
          onCopyAToB={() => setScenarioB(cloneCarbon(scenarioA))}
          onReset={() => { setScenarioA(createDefaultCarbonScenarioA()); setScenarioB(createDefaultCarbonScenarioB()); }}
          panelA={<CarbonScenarioEditor input={scenarioA} onChange={setScenarioA} locale={locale} />}
          panelB={<CarbonScenarioEditor input={scenarioB} onChange={setScenarioB} locale={locale} />}
          deltaTitle={c.shared.deltaTitle}
          metricColLabel={c.shared.metricCol}
          deltaColLabel={c.shared.deltaCol}
          pctColLabel={c.shared.pctCol}
          statusColLabel={c.shared.statusCol}
          betterLabel={c.shared.better}
          worseLabel={c.shared.worse}
          sameLabel={c.shared.same}
          rows={deltaRows}
        />
      )}

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <div className="rounded-xl border border-emerald-400/50 bg-emerald-50/70 p-3 dark:bg-emerald-500/10">
          <div className="text-[11px] font-medium text-emerald-800 dark:text-emerald-300">{c.outputs.totalAnnual}</div>
          <bdi dir="ltr" className="text-lg font-extrabold text-slate-950 tabular-nums dark:text-white">{resA.totalTonnesPerYear.toFixed(2)} {c.outputs.tonnesUnit}</bdi>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#08111a]/70">
          <div className="text-[11px] text-slate-500">{c.periods[dA.displayPeriod]}</div>
          <bdi dir="ltr" className="text-base font-bold text-slate-900 tabular-nums dark:text-white">{periodKg.toFixed(1)} {c.outputs.kgUnit}</bdi>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#08111a]/70">
          <div className="text-[11px] text-slate-500">{c.outputs.offsetCostYr}</div>
          <bdi dir="ltr" className="text-base font-bold text-slate-900 tabular-nums dark:text-white">{fmtCur(resA.offsetCostPerYear)}</bdi>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#08111a]/70">
          <div className="text-[11px] text-slate-500">{c.outputs.treesEquivalent}</div>
          <bdi dir="ltr" className="text-base font-bold text-slate-900 tabular-nums dark:text-white">{Math.round(resA.treesEquivalentPerYear)}</bdi>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#08111a]/70">
          <div className="text-[11px] text-slate-500">{c.outputs.vsReference}</div>
          <bdi dir="ltr" className={`text-base font-bold tabular-nums ${resA.vsReferencePct <= 0 ? "text-emerald-700 dark:text-emerald-300" : "text-rose-700 dark:text-rose-300"}`}>
            {resA.vsReferencePct > 0 ? "+" : ""}{resA.vsReferencePct.toFixed(0)}%
          </bdi>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
          <h4 className="mb-3 text-xs font-semibold text-slate-800 dark:text-slate-100">{c.charts.donutTitle}</h4>
          <DonutChart
            ariaLabel={c.charts.donutAria}
            centerLabel={c.outputs.tonnesUnit}
            centerValue={resA.totalTonnesPerYear.toFixed(2)}
            segments={donutSegments}
          />
        </div>
        <LiveBarChart
          title={c.charts.compareTitle}
          ariaLabel={c.charts.compareAria}
          items={[
            { label: c.charts.youLabel, valueA: resA.totalTonnesPerYear, valueB: compareMode ? resB.totalTonnesPerYear : undefined },
            { label: c.charts.refLabel, valueA: resA.referenceTonnesPerYear },
            { label: c.charts.targetLabel, valueA: resA.targetTonnesPerYear },
          ]}
          labelA={compareMode ? c.shared.scenarioA : c.charts.youLabel}
          labelB={compareMode ? c.shared.scenarioB : undefined}
          yFormat={(v) => `${v.toFixed(1)} t`}
          emptyLabel={c.charts.emptyChart}
        />
      </div>

      <LiveLineChart
        title={c.charts.projectionTitle}
        ariaLabel={c.charts.projectionAria}
        series={lineSeries}
        xLabel={c.charts.projX}
        yLabel={c.charts.projY}
        xFormat={(x) => `${Math.round(x)}`}
        yFormat={(y) => `${y.toFixed(1)} t`}
        emptyLabel={c.charts.emptyChart}
      />

      {/* Top 3 Reduction Levers */}
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 dark:border-emerald-500/30 dark:bg-emerald-500/5">
        <h4 className="mb-2 text-xs font-bold text-emerald-900 dark:text-emerald-200">{c.outputs.leversTitle}</h4>
        {resA.topLevers.length === 0 ? (
          <p className="text-xs text-slate-600 dark:text-slate-300">{c.outputs.noLevers}</p>
        ) : (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {resA.topLevers.map((l, idx) => (
              <div key={l.id} className="rounded-lg border border-emerald-200 bg-white p-3 text-xs dark:border-emerald-500/20 dark:bg-slate-900">
                <div className="font-semibold text-slate-900 dark:text-white">{idx + 1}. {c.leverLabels[l.id]}</div>
                <bdi dir="ltr" className="mt-1 inline-block font-bold text-emerald-700 tabular-nums dark:text-emerald-300">
                  −{l.annualSavingsTonnes.toFixed(2)} {c.outputs.tonnesUnit} ({l.pctOfTotal.toFixed(0)}%)
                </bdi>
              </div>
            ))}
          </div>
        )}
        <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">{c.treesNote}</p>
      </div>

      <p className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] text-slate-600 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-400">
        {c.disclaimerNote}
      </p>
    </section>
  );
}
