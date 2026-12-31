"use client";

import React, { useEffect, useMemo, useState } from "react";
import { LOCALES, type LocaleCode } from "@/i18n/translations";
import { getExpansionPhase8Bundle } from "@/i18n/expansion/phase8";
import {
  BTU_FACTORS,
  BTU_LIMITS,
  type AreaInputMode,
  type AreaUnitMode,
  type ClimateZoneLevel,
  type GlazingType,
  type InsulationLevel,
  type SunExposureLevel,
} from "@/lib/expansion/btuAcConfig";
import {
  calculateBtuAcSizing,
  createDefaultBtuScenarioA,
  createDefaultBtuScenarioB,
  type BtuAcScenarioInput,
} from "@/lib/expansion/btuAcMath";
import { CalculatorShell } from "@/components/viral/CalculatorShell";
import { ResultCard } from "@/components/viral/ResultCard";
import { NumberField } from "@/components/viral/NumberField";
import { SegmentedControl } from "@/components/viral/SegmentedControl";
import { ShareButton } from "@/components/viral/ShareButton";
import {
  LiveBarChart,
  LiveLineChart,
  type ChartMarker,
  type LineSeriesDef,
} from "@/components/expansion/shared/LiveChart";
import { ScenarioCompare, type DeltaRow } from "@/components/expansion/shared/ScenarioCompare";
import { CsvExportButton, csvNum, type CsvCell } from "@/components/expansion/shared/CsvExportButton";

type ViewMode = "single" | "compare";

function useDebouncedValue<T>(value: T, delayMs = 100): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = window.setTimeout(() => setDebounced(value), delayMs);
    return () => window.clearTimeout(id);
  }, [value, delayMs]);
  return debounced;
}

function fmtNum(val: number, locale: LocaleCode, decimals = 0): string {
  if (!Number.isFinite(val)) return "—";
  try {
    return new Intl.NumberFormat(locale === "ar" ? "ar-EG" : locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(val);
  } catch {
    return val.toFixed(decimals);
  }
}

interface ValidationErrors {
  area?: string;
  dim?: string;
  ceiling?: string;
  windowPct?: string;
  occupants?: string;
  watts?: string;
  eer?: string;
  price?: string;
  hours?: string;
}

function validateScenario(
  s: BtuAcScenarioInput,
  errs: {
    invalidArea: string;
    invalidDim: string;
    invalidCeiling: string;
    invalidWindowPct: string;
    invalidOccupants: string;
    invalidWatts: string;
    invalidEer: string;
    invalidPrice: string;
    invalidHours: string;
  }
): ValidationErrors {
  const out: ValidationErrors = {};
  const isMetric = s.unitMode === "metric";
  if (s.areaInputMode === "direct") {
    const min = isMetric ? BTU_LIMITS.minAreaSqM : BTU_LIMITS.minAreaSqFt;
    const max = isMetric ? BTU_LIMITS.maxAreaSqM : BTU_LIMITS.maxAreaSqFt;
    if (!Number.isFinite(s.areaValue) || s.areaValue < min || s.areaValue > max) out.area = errs.invalidArea;
  } else {
    const min = isMetric ? BTU_LIMITS.minDimM : BTU_LIMITS.minDimFt;
    const max = isMetric ? BTU_LIMITS.maxDimM : BTU_LIMITS.maxDimFt;
    if (
      !Number.isFinite(s.lengthValue) ||
      !Number.isFinite(s.widthValue) ||
      s.lengthValue < min ||
      s.lengthValue > max ||
      s.widthValue < min ||
      s.widthValue > max
    ) {
      out.dim = errs.invalidDim;
    }
  }
  const minC = isMetric ? BTU_LIMITS.minCeilingM : BTU_LIMITS.minCeilingFt;
  const maxC = isMetric ? BTU_LIMITS.maxCeilingM : BTU_LIMITS.maxCeilingFt;
  if (!Number.isFinite(s.ceilingHeight) || s.ceilingHeight < minC || s.ceilingHeight > maxC) out.ceiling = errs.invalidCeiling;
  if (!Number.isFinite(s.windowAreaPct) || s.windowAreaPct < 0 || s.windowAreaPct > 100) out.windowPct = errs.invalidWindowPct;
  if (!Number.isFinite(s.occupants) || s.occupants < 0 || s.occupants > 100) out.occupants = errs.invalidOccupants;
  if (!Number.isFinite(s.equipmentWatts) || s.equipmentWatts < 0 || s.equipmentWatts > 50000) out.watts = errs.invalidWatts;
  if (!Number.isFinite(s.eer) || s.eer < 4 || s.eer > 35) out.eer = errs.invalidEer;
  if (!Number.isFinite(s.electricityPricePerKwh) || s.electricityPricePerKwh < 0) out.price = errs.invalidPrice;
  if (!Number.isFinite(s.hoursPerDay) || s.hoursPerDay < 0 || s.hoursPerDay > 24) out.hours = errs.invalidHours;
  return out;
}

export function BtuAcSizingEnhanced({ locale }: { locale: LocaleCode }) {
  const c = getExpansionPhase8Bundle(locale).btuAc;
  const dir = LOCALES[locale].dir;

  const [mode, setMode] = useState<ViewMode>("single");
  const [scenarioA, setScenarioA] = useState<BtuAcScenarioInput>(() => createDefaultBtuScenarioA());
  const [scenarioB, setScenarioB] = useState<BtuAcScenarioInput>(() => createDefaultBtuScenarioB());

  const debouncedA = useDebouncedValue(scenarioA, 100);
  const debouncedB = useDebouncedValue(scenarioB, 100);

  const errorsA = useMemo(() => validateScenario(scenarioA, c.errors), [scenarioA, c.errors]);
  const errorsB = useMemo(() => validateScenario(scenarioB, c.errors), [scenarioB, c.errors]);

  const resultA = useMemo(() => calculateBtuAcSizing(debouncedA), [debouncedA]);
  const resultB = useMemo(() => calculateBtuAcSizing(debouncedB), [debouncedB]);

  const hasValidA = !errorsA.area && !errorsA.dim && !errorsA.ceiling && resultA.requiredBtu > 0;
  const hasValidB = !errorsB.area && !errorsB.dim && !errorsB.ceiling && resultB.requiredBtu > 0;

  const handleCopyAToB = () => setScenarioB({ ...scenarioA });
  const handleReset = () => {
    setScenarioA(createDefaultBtuScenarioA());
    setScenarioB(createDefaultBtuScenarioB());
  };

  const renderForm = (
    prefix: string,
    s: BtuAcScenarioInput,
    setS: React.Dispatch<React.SetStateAction<BtuAcScenarioInput>>,
    errs: ValidationErrors
  ) => {
    const isMetric = s.unitMode === "metric";
    const areaUnit = isMetric ? "m²" : "ft²";
    const lenUnit = isMetric ? "m" : "ft";
    const update = <K extends keyof BtuAcScenarioInput>(k: K, v: BtuAcScenarioInput[K]) =>
      setS((prev) => ({ ...prev, [k]: v }));

    const handleUnitSwitch = (next: AreaUnitMode) => {
      if (next === s.unitMode) return;
      if (next === "metric") {
        setS((prev) => ({
          ...prev,
          unitMode: "metric",
          areaValue: Math.round((prev.areaValue / BTU_FACTORS.sqMToSqFt) * 10) / 10,
          lengthValue: Math.round((prev.lengthValue / BTU_FACTORS.mToFt) * 10) / 10,
          widthValue: Math.round((prev.widthValue / BTU_FACTORS.mToFt) * 10) / 10,
          ceilingHeight: Math.round((prev.ceilingHeight / BTU_FACTORS.mToFt) * 10) / 10,
        }));
      } else {
        setS((prev) => ({
          ...prev,
          unitMode: "imperial",
          areaValue: Math.round(prev.areaValue * BTU_FACTORS.sqMToSqFt),
          lengthValue: Math.round(prev.lengthValue * BTU_FACTORS.mToFt * 10) / 10,
          widthValue: Math.round(prev.widthValue * BTU_FACTORS.mToFt * 10) / 10,
          ceilingHeight: Math.round(prev.ceilingHeight * BTU_FACTORS.mToFt * 10) / 10,
        }));
      }
    };

    return (
      <div className="space-y-4">
        <SegmentedControl<AreaUnitMode>
          ariaLabel={c.labels.floorArea}
          compact
          value={s.unitMode}
          onChange={handleUnitSwitch}
          options={[
            { value: "imperial", label: c.labels.unitImperial },
            { value: "metric", label: c.labels.unitMetric },
          ]}
        />

        <SegmentedControl<AreaInputMode>
          ariaLabel={c.labels.floorArea}
          compact
          value={s.areaInputMode}
          onChange={(v) => update("areaInputMode", v)}
          options={[
            { value: "direct", label: c.labels.areaDirect },
            { value: "dimensions", label: c.labels.areaDimensions },
          ]}
        />

        {s.areaInputMode === "direct" ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <NumberField
              id={`${prefix}-area`}
              label={c.labels.floorArea}
              value={Number.isFinite(s.areaValue) ? String(s.areaValue) : ""}
              min={isMetric ? BTU_LIMITS.minAreaSqM : BTU_LIMITS.minAreaSqFt}
              max={isMetric ? BTU_LIMITS.maxAreaSqM : BTU_LIMITS.maxAreaSqFt}
              step="any"
              suffix={areaUnit}
              onChange={(v) => update("areaValue", v === "" ? NaN : Number(v))}
              error={errs.area}
            />
            <NumberField
              id={`${prefix}-ceil`}
              label={c.labels.ceilingHeight}
              value={Number.isFinite(s.ceilingHeight) ? String(s.ceilingHeight) : ""}
              min={isMetric ? BTU_LIMITS.minCeilingM : BTU_LIMITS.minCeilingFt}
              max={isMetric ? BTU_LIMITS.maxCeilingM : BTU_LIMITS.maxCeilingFt}
              step="0.1"
              suffix={lenUnit}
              onChange={(v) => update("ceilingHeight", v === "" ? NaN : Number(v))}
              error={errs.ceiling}
            />
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-3">
            <NumberField
              id={`${prefix}-len`}
              label={c.labels.roomLength}
              value={Number.isFinite(s.lengthValue) ? String(s.lengthValue) : ""}
              step="any"
              suffix={lenUnit}
              onChange={(v) => update("lengthValue", v === "" ? NaN : Number(v))}
              error={errs.dim}
            />
            <NumberField
              id={`${prefix}-wid`}
              label={c.labels.roomWidth}
              value={Number.isFinite(s.widthValue) ? String(s.widthValue) : ""}
              step="any"
              suffix={lenUnit}
              onChange={(v) => update("widthValue", v === "" ? NaN : Number(v))}
            />
            <NumberField
              id={`${prefix}-ceil-d`}
              label={c.labels.ceilingHeight}
              value={Number.isFinite(s.ceilingHeight) ? String(s.ceilingHeight) : ""}
              step="0.1"
              suffix={lenUnit}
              onChange={(v) => update("ceilingHeight", v === "" ? NaN : Number(v))}
              error={errs.ceiling}
            />
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="space-y-1.5">
            <label htmlFor={`${prefix}-ins`} className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
              {c.labels.insulation}
            </label>
            <select
              id={`${prefix}-ins`}
              value={s.insulation}
              onChange={(e) => update("insulation", e.target.value as InsulationLevel)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-2.5 py-2.5 text-xs font-semibold text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
            >
              {(["poor", "average", "good"] as const).map((k) => (
                <option key={k} value={k}>
                  {c.insulationOptions[k]}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor={`${prefix}-sun`} className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
              {c.labels.sunExposure}
            </label>
            <select
              id={`${prefix}-sun`}
              value={s.sunExposure}
              onChange={(e) => update("sunExposure", e.target.value as SunExposureLevel)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-2.5 py-2.5 text-xs font-semibold text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
            >
              {(["shaded", "average", "sunny"] as const).map((k) => (
                <option key={k} value={k}>
                  {c.sunOptions[k]}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor={`${prefix}-clim`} className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
              {c.labels.climateZone}
            </label>
            <select
              id={`${prefix}-clim`}
              value={s.climateZone}
              onChange={(e) => update("climateZone", e.target.value as ClimateZoneLevel)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-2.5 py-2.5 text-xs font-semibold text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
            >
              {(["mild", "moderate", "hot"] as const).map((k) => (
                <option key={k} value={k}>
                  {c.climateOptions[k]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <NumberField
            id={`${prefix}-win`}
            label={c.labels.windowAreaPct}
            value={Number.isFinite(s.windowAreaPct) ? String(s.windowAreaPct) : ""}
            min={0}
            max={100}
            step="1"
            suffix="%"
            onChange={(v) => update("windowAreaPct", v === "" ? NaN : Number(v))}
            error={errs.windowPct}
          />
          <div className="space-y-1.5">
            <label htmlFor={`${prefix}-glaz`} className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
              {c.labels.glazingType}
            </label>
            <select
              id={`${prefix}-glaz`}
              value={s.glazingType}
              onChange={(e) => update("glazingType", e.target.value as GlazingType)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-2.5 py-2.5 text-xs font-semibold text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
            >
              {(["single", "double", "lowE"] as const).map((k) => (
                <option key={k} value={k}>
                  {c.glazingOptions[k]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <NumberField
            id={`${prefix}-occ`}
            label={c.labels.occupants}
            value={Number.isFinite(s.occupants) ? String(s.occupants) : ""}
            min={0}
            max={100}
            step="1"
            onChange={(v) => update("occupants", v === "" ? NaN : Number(v))}
            error={errs.occupants}
          />
          <NumberField
            id={`${prefix}-watts`}
            label={c.labels.equipmentWatts}
            value={Number.isFinite(s.equipmentWatts) ? String(s.equipmentWatts) : ""}
            min={0}
            max={50000}
            step="10"
            suffix="W"
            onChange={(v) => update("equipmentWatts", v === "" ? NaN : Number(v))}
            error={errs.watts}
          />
        </div>

        <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-xs font-semibold text-slate-700 dark:border-slate-800 dark:bg-[#08111a]/70 dark:text-slate-200">
          <input
            type="checkbox"
            checked={s.hasKitchen}
            onChange={(e) => update("hasKitchen", e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-amber-500 focus:ring-amber-500"
          />
          <span>{c.labels.hasKitchen}</span>
        </label>

        <div className="grid grid-cols-3 gap-3">
          <NumberField
            id={`${prefix}-eer`}
            label={c.labels.eer}
            value={Number.isFinite(s.eer) ? String(s.eer) : ""}
            min={4}
            max={35}
            step="0.5"
            onChange={(v) => update("eer", v === "" ? NaN : Number(v))}
            error={errs.eer}
          />
          <NumberField
            id={`${prefix}-price`}
            label={c.labels.electricityPrice}
            value={Number.isFinite(s.electricityPricePerKwh) ? String(s.electricityPricePerKwh) : ""}
            min={0}
            step="0.01"
            onChange={(v) => update("electricityPricePerKwh", v === "" ? NaN : Number(v))}
            error={errs.price}
          />
          <NumberField
            id={`${prefix}-hrs`}
            label={c.labels.hoursPerDay}
            value={Number.isFinite(s.hoursPerDay) ? String(s.hoursPerDay) : ""}
            min={0}
            max={24}
            step="0.5"
            onChange={(v) => update("hoursPerDay", v === "" ? NaN : Number(v))}
            error={errs.hours}
          />
        </div>
      </div>
    );
  };

  // Waterfall bar items (shows absolute magnitude of each adjustment with signed sublabel)
  const waterfallItems = useMemo(() => {
    if (!hasValidA) return [];
    return resultA.waterfall
      .filter((w) => w.key === "base" || Math.abs(w.deltaBtu) >= 1)
      .map((w) => ({
        label: c.waterfallLabels[w.key],
        valueA: Math.abs(w.deltaBtu),
        sublabel: `${w.deltaBtu >= 0 ? "+" : "−"}${Math.round(Math.abs(w.deltaBtu))}`,
      }));
  }, [hasValidA, resultA.waterfall, c.waterfallLabels]);

  const areaSeries: LineSeriesDef[] = useMemo(() => {
    if (!hasValidA) return [];
    const list: LineSeriesDef[] = [
      {
        id: "A",
        label: c.shared.aLabel,
        color: "#f59e0b",
        fillColor: "#f59e0b",
        points: resultA.areaSeries.map((p) => ({ x: p.areaDisplay, y: p.requiredBtu })),
      },
    ];
    if (mode === "compare" && hasValidB) {
      list.push({
        id: "B",
        label: c.shared.bLabel,
        color: "#0ea5e9",
        fillColor: "#0ea5e9",
        dashed: true,
        points: resultB.areaSeries.map((p) => ({ x: p.areaDisplay, y: p.requiredBtu })),
      });
    }
    return list;
  }, [hasValidA, hasValidB, mode, resultA.areaSeries, resultB.areaSeries, c.shared.aLabel, c.shared.bLabel]);

  const currentAreaMarker: ChartMarker[] = useMemo(() => {
    if (!hasValidA) return [];
    const cur = resultA.areaSeries.find((p) => p.isCurrent);
    if (!cur) return [];
    return [
      {
        x: cur.areaDisplay,
        y: cur.requiredBtu,
        color: "#f59e0b",
        label: `${Math.round(cur.areaDisplay)} ${debouncedA.unitMode === "metric" ? "m²" : "ft²"}: ${Math.round(cur.requiredBtu)} BTU/h`,
      },
    ];
  }, [hasValidA, resultA.areaSeries, debouncedA.unitMode]);

  const statusTone =
    resultA.sizingStatus === "optimal"
      ? "emerald"
      : resultA.sizingStatus === "oversized"
        ? "amber"
        : "rose";

  const deltaRows: DeltaRow[] = useMemo(
    () => [
      {
        key: "btu",
        label: c.outputs.requiredBtu,
        displayA: `${fmtNum(resultA.requiredBtu, locale, 0)} BTU/h`,
        displayB: `${fmtNum(resultB.requiredBtu, locale, 0)} BTU/h`,
        valueA: resultA.requiredBtu,
        valueB: resultB.requiredBtu,
        formatDelta: (d) => `${Math.round(d)} BTU/h`,
        betterWhen: "lower",
      },
      {
        key: "std",
        label: c.outputs.recommendedSize,
        displayA: `${fmtNum(resultA.recommendedSizeBtu, locale, 0)} BTU/h`,
        displayB: `${fmtNum(resultB.recommendedSizeBtu, locale, 0)} BTU/h`,
        valueA: resultA.recommendedSizeBtu,
        valueB: resultB.recommendedSizeBtu,
        formatDelta: (d) => `${Math.round(d)} BTU/h`,
        betterWhen: "lower",
      },
      {
        key: "kw",
        label: c.outputs.coolingPowerKw,
        displayA: `${fmtNum(resultA.requiredKw, locale, 2)} kW`,
        displayB: `${fmtNum(resultB.requiredKw, locale, 2)} kW`,
        valueA: resultA.requiredKw,
        valueB: resultB.requiredKw,
        formatDelta: (d) => `${d.toFixed(2)} kW`,
        betterWhen: "lower",
      },
      {
        key: "monthly",
        label: c.outputs.monthlyCost,
        displayA: `$${fmtNum(resultA.monthlyCost, locale, 2)}`,
        displayB: `$${fmtNum(resultB.monthlyCost, locale, 2)}`,
        valueA: resultA.monthlyCost,
        valueB: resultB.monthlyCost,
        formatDelta: (d) => `$${d.toFixed(2)}`,
        betterWhen: "lower",
      },
    ],
    [c.outputs, resultA, resultB, locale]
  );

  const getCsvRows = (): CsvCell[][] => [
    [c.csv.sectionMeta, c.heading],
    [],
    [c.csv.sectionInputs, c.csv.colValueA, c.csv.colValueB],
    [c.labels.floorArea, `${csvNum(resultA.areaSqFt, 1)} ft²`, `${csvNum(resultB.areaSqFt, 1)} ft²`],
    [c.labels.ceilingHeight, `${csvNum(resultA.ceilingHeightFt, 2)} ft`, `${csvNum(resultB.ceilingHeightFt, 2)} ft`],
    [c.labels.insulation, scenarioA.insulation, scenarioB.insulation],
    [c.labels.sunExposure, scenarioA.sunExposure, scenarioB.sunExposure],
    [c.labels.climateZone, scenarioA.climateZone, scenarioB.climateZone],
    [c.labels.occupants, scenarioA.occupants, scenarioB.occupants],
    [c.labels.hasKitchen, scenarioA.hasKitchen ? 1 : 0, scenarioB.hasKitchen ? 1 : 0],
    [c.labels.equipmentWatts, csvNum(scenarioA.equipmentWatts, 0), csvNum(scenarioB.equipmentWatts, 0)],
    [c.labels.eer, csvNum(scenarioA.eer, 1), csvNum(scenarioB.eer, 1)],
    [],
    [c.csv.sectionSummary, c.csv.colValueA, c.csv.colValueB, c.csv.colDelta],
    [c.outputs.requiredBtu, csvNum(resultA.requiredBtu, 1), csvNum(resultB.requiredBtu, 1), csvNum(resultB.requiredBtu - resultA.requiredBtu, 1)],
    [c.outputs.recommendedSize, csvNum(resultA.recommendedSizeBtu, 0), csvNum(resultB.recommendedSizeBtu, 0), csvNum(resultB.recommendedSizeBtu - resultA.recommendedSizeBtu, 0)],
    [c.outputs.coolingPowerKw, csvNum(resultA.requiredKw, 3), csvNum(resultB.requiredKw, 3), csvNum(resultB.requiredKw - resultA.requiredKw, 3)],
    [c.outputs.coolingTons, csvNum(resultA.requiredTons, 3), csvNum(resultB.requiredTons, 3), csvNum(resultB.requiredTons - resultA.requiredTons, 3)],
    [c.outputs.dailyCost, csvNum(resultA.dailyCost, 2), csvNum(resultB.dailyCost, 2), csvNum(resultB.dailyCost - resultA.dailyCost, 2)],
    [c.outputs.monthlyCost, csvNum(resultA.monthlyCost, 2), csvNum(resultB.monthlyCost, 2), csvNum(resultB.monthlyCost - resultA.monthlyCost, 2)],
    [],
    [c.csv.sectionWaterfall, c.csv.colFactor, c.csv.colValueA, c.csv.colValueB],
    ...resultA.waterfall.map((w, i) => [
      "",
      c.waterfallLabels[w.key],
      csvNum(w.deltaBtu, 1),
      csvNum(resultB.waterfall[i]?.deltaBtu, 1),
    ]),
    [],
    [c.csv.sectionAreaSeries, c.csv.colArea, c.csv.colBtuA, c.csv.colBtuB],
    ...resultA.areaSeries.map((pt, i) => [
      "",
      csvNum(pt.areaDisplay, 1),
      csvNum(pt.requiredBtu, 1),
      csvNum(resultB.areaSeries[i]?.requiredBtu, 1),
    ]),
  ];

  const resultsPanel = (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <ResultCard
          label={c.outputs.requiredBtu}
          value={hasValidA ? `${fmtNum(resultA.requiredBtu, locale, 0)} BTU/h` : "—"}
          subtext={
            hasValidA
              ? `${fmtNum(resultA.requiredKw, locale, 2)} kW · ${fmtNum(resultA.requiredTons, locale, 2)} ton`
              : undefined
          }
          highlight
        />
        <ResultCard
          label={c.outputs.recommendedSize}
          value={hasValidA ? `${fmtNum(resultA.recommendedSizeBtu, locale, 0)} BTU/h` : "—"}
          subtext={hasValidA ? c.sizingStatus[resultA.sizingStatus] : undefined}
          tone={statusTone}
        />
      </div>

      {resultA.needsProfessionalCalc && (
        <div role="alert" className="rounded-xl border border-rose-400/60 bg-rose-500/10 px-3.5 py-2.5 text-xs font-semibold text-rose-800 dark:text-rose-200">
          {c.professionalCalcWarning}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <ResultCard
          label={c.outputs.sizeVariance}
          value={hasValidA ? `${resultA.sizeDiffPct >= 0 ? "+" : ""}${fmtNum(resultA.sizeDiffPct, locale, 1)}%` : "—"}
          tone={statusTone}
        />
        <ResultCard
          label={c.outputs.kwPerHour}
          value={hasValidA ? `${fmtNum(resultA.kwPerHour, locale, 2)} kW` : "—"}
        />
        <ResultCard
          label={c.outputs.dailyKwh}
          value={hasValidA ? `${fmtNum(resultA.dailyKwh, locale, 2)} kWh` : "—"}
        />
        <ResultCard
          label={c.outputs.dailyCost}
          value={hasValidA ? `$${fmtNum(resultA.dailyCost, locale, 2)}` : "—"}
        />
        <ResultCard
          label={c.outputs.monthlyCost}
          value={hasValidA ? `$${fmtNum(resultA.monthlyCost, locale, 2)}` : "—"}
          tone="sky"
        />
        <ResultCard
          label={c.outputs.areaSummary}
          value={hasValidA ? `${fmtNum(resultA.areaSqFt, locale, 0)} ft²` : "—"}
          subtext={hasValidA ? `${fmtNum(resultA.areaSqM, locale, 1)} m²` : undefined}
        />
      </div>

      <div className="space-y-2">
        <p className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-[11px] font-medium text-slate-600 dark:border-slate-800 dark:bg-[#08111a]/70 dark:text-slate-300">
          <bdi dir="ltr">{c.formulaNote}</bdi>
        </p>
        <p className="rounded-xl border border-amber-200/70 bg-amber-50/60 px-3.5 py-2 text-[11px] text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
          {c.estimateNote}
        </p>
      </div>

      <LiveBarChart
        title={c.charts.waterfallTitle}
        ariaLabel={c.charts.waterfallAria}
        items={waterfallItems}
        labelA={c.outputs.requiredBtu}
        yFormat={(v) => `${Math.round(v)}`}
        emptyLabel={c.charts.emptyChart}
      />

      <LiveLineChart
        title={c.charts.areaTitle}
        ariaLabel={c.charts.areaAria}
        series={areaSeries}
        xLabel={`${c.charts.areaX} (${debouncedA.unitMode === "metric" ? "m²" : "ft²"})`}
        yLabel={c.charts.areaY}
        xFormat={(x) => `${Math.round(x)}`}
        yFormat={(y) => `${Math.round(y)}`}
        markers={currentAreaMarker}
        emptyLabel={c.charts.emptyChart}
      />
    </div>
  );

  return (
    <CalculatorShell
      dir={dir}
      badge={c.badge}
      title={c.heading}
      subtitle={c.subtitle}
      actions={
        <>
          <SegmentedControl<ViewMode>
            ariaLabel={c.shared.compareTitle}
            compact
            value={mode}
            onChange={setMode}
            options={[
              { value: "single", label: c.labels.singleMode },
              { value: "compare", label: c.labels.compareMode },
            ]}
          />
          <CsvExportButton
            label={c.shared.exportCsv}
            slug="btu-room-air-conditioner-sizing-calculator"
            getRows={getCsvRows}
          />
          <ShareButton
            label={c.shared.share}
            copiedLabel={c.shared.copied}
            shareTitle={c.heading}
          />
        </>
      }
      inputsPanel={renderForm("btu-a", scenarioA, setScenarioA, errorsA)}
      resultsPanel={resultsPanel}
      footerSlot={
        mode === "compare" ? (
          <ScenarioCompare
            title={c.shared.compareTitle}
            labelA={c.shared.aLabel}
            labelB={c.shared.bLabel}
            copyAToBLabel={c.shared.copyAToB}
            resetLabel={c.shared.reset}
            onCopyAToB={handleCopyAToB}
            onReset={handleReset}
            panelA={
              <div className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                <div className="font-semibold text-slate-900 dark:text-white">
                  {`${fmtNum(resultA.requiredBtu, locale, 0)} BTU/h (${fmtNum(resultA.recommendedSizeBtu, locale, 0)} std)`}
                </div>
                <div>
                  <bdi dir="ltr">{`${fmtNum(resultA.areaSqFt, locale, 0)} ft² · ${scenarioA.insulation} · ${scenarioA.sunExposure} · ${scenarioA.occupants} occ`}</bdi>
                </div>
              </div>
            }
            panelB={renderForm("btu-b", scenarioB, setScenarioB, errorsB)}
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
        ) : undefined
      }
    />
  );
}
