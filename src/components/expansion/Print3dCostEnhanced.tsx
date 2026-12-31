"use client";

import React, { useEffect, useMemo, useState } from "react";
import { LOCALES, type LocaleCode } from "@/i18n/translations";
import { getExpansionPhase7Bundle } from "@/i18n/expansion/phase7";
import {
  CURRENCY_OPTIONS,
  FILAMENT_MATERIALS,
  PRINT3D_LIMITS,
  PRINTER_POWER_PRESETS,
  type FilamentDiameterMm,
  type FilamentMaterialId,
  type SupportedCurrencyCode,
  type WasteMode,
} from "@/lib/expansion/print3dConfig";
import {
  calculatePrint3dCost,
  createDefaultPrint3dScenarioA,
  createDefaultPrint3dScenarioB,
  type Print3dScenarioInput,
} from "@/lib/expansion/print3dMath";
import { CalculatorShell } from "@/components/viral/CalculatorShell";
import { ResultCard } from "@/components/viral/ResultCard";
import { NumberField } from "@/components/viral/NumberField";
import { SegmentedControl } from "@/components/viral/SegmentedControl";
import { ShareButton } from "@/components/viral/ShareButton";
import { DonutChart } from "@/components/viral/SimpleChart";
import { LiveLineChart, type ChartMarker } from "@/components/expansion/shared/LiveChart";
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

function fmtMoney(val: number, currency: SupportedCurrencyCode, locale: LocaleCode): string {
  if (!Number.isFinite(val)) return "—";
  try {
    return new Intl.NumberFormat(locale === "ar" ? "ar-EG" : locale, {
      style: "currency",
      currency,
      minimumFractionDigits: currency === "JPY" ? 0 : 2,
      maximumFractionDigits: currency === "JPY" ? 0 : 2,
    }).format(val);
  } catch {
    return `${currency} ${val.toFixed(2)}`;
  }
}

function fmtNum(val: number, locale: LocaleCode, decimals = 2): string {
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
  modelGrams?: string;
  spoolGrams?: string;
  spoolPrice?: string;
  printTime?: string;
  watts?: string;
  electricityPrice?: string;
  lifetimeHours?: string;
  failureRate?: string;
  quantity?: string;
  markupPct?: string;
  density?: string;
}

function validateScenario(
  s: Print3dScenarioInput,
  errs: {
    invalidGrams: string;
    invalidSpool: string;
    invalidPrice: string;
    invalidTime: string;
    invalidWatts: string;
    invalidLifetime: string;
    invalidFailure: string;
    invalidQuantity: string;
    invalidMarkup: string;
    invalidDensity: string;
  }
): ValidationErrors {
  const out: ValidationErrors = {};
  if (
    !Number.isFinite(s.modelGrams) ||
    s.modelGrams < PRINT3D_LIMITS.minGrams ||
    s.modelGrams > PRINT3D_LIMITS.maxGrams
  ) {
    out.modelGrams = errs.invalidGrams;
  }
  if (
    !Number.isFinite(s.spoolGrams) ||
    s.spoolGrams < PRINT3D_LIMITS.minSpoolGrams ||
    s.spoolGrams > PRINT3D_LIMITS.maxSpoolGrams
  ) {
    out.spoolGrams = errs.invalidSpool;
  }
  if (!Number.isFinite(s.spoolPrice) || s.spoolPrice < 0) {
    out.spoolPrice = errs.invalidPrice;
  }
  if (
    !Number.isFinite(s.printHours) ||
    s.printHours < PRINT3D_LIMITS.minHours ||
    s.printHours > PRINT3D_LIMITS.maxHours ||
    !Number.isFinite(s.printMinutes) ||
    s.printMinutes < PRINT3D_LIMITS.minMinutes ||
    s.printMinutes > PRINT3D_LIMITS.maxMinutes
  ) {
    out.printTime = errs.invalidTime;
  }
  if (!Number.isFinite(s.watts) || s.watts < PRINT3D_LIMITS.minWatts || s.watts > PRINT3D_LIMITS.maxWatts) {
    out.watts = errs.invalidWatts;
  }
  if (!Number.isFinite(s.electricityPricePerKwh) || s.electricityPricePerKwh < 0) {
    out.electricityPrice = errs.invalidPrice;
  }
  if (
    !Number.isFinite(s.lifetimeHours) ||
    s.lifetimeHours < PRINT3D_LIMITS.minLifetimeHours ||
    s.lifetimeHours > PRINT3D_LIMITS.maxLifetimeHours
  ) {
    out.lifetimeHours = errs.invalidLifetime;
  }
  if (
    !Number.isFinite(s.failureRatePct) ||
    s.failureRatePct < PRINT3D_LIMITS.minFailurePct ||
    s.failureRatePct > PRINT3D_LIMITS.maxFailurePct
  ) {
    out.failureRate = errs.invalidFailure;
  }
  if (
    !Number.isFinite(s.quantity) ||
    s.quantity < PRINT3D_LIMITS.minQuantity ||
    s.quantity > PRINT3D_LIMITS.maxQuantity
  ) {
    out.quantity = errs.invalidQuantity;
  }
  if (
    !Number.isFinite(s.markupPct) ||
    s.markupPct < PRINT3D_LIMITS.minMarkupPct ||
    s.markupPct > PRINT3D_LIMITS.maxMarkupPct
  ) {
    out.markupPct = errs.invalidMarkup;
  }
  if (
    !Number.isFinite(s.densityGcm3) ||
    s.densityGcm3 < PRINT3D_LIMITS.minDensity ||
    s.densityGcm3 > PRINT3D_LIMITS.maxDensity
  ) {
    out.density = errs.invalidDensity;
  }
  return out;
}

export function Print3dCostEnhanced({ locale }: { locale: LocaleCode }) {
  const c = getExpansionPhase7Bundle(locale).print3d;
  const dir = LOCALES[locale].dir;

  const [mode, setMode] = useState<ViewMode>("single");
  const [scenarioA, setScenarioA] = useState<Print3dScenarioInput>(() => createDefaultPrint3dScenarioA());
  const [scenarioB, setScenarioB] = useState<Print3dScenarioInput>(() => createDefaultPrint3dScenarioB());

  const debouncedA = useDebouncedValue(scenarioA, 100);
  const debouncedB = useDebouncedValue(scenarioB, 100);

  const errorsA = useMemo(() => validateScenario(scenarioA, c.errors), [scenarioA, c.errors]);
  const errorsB = useMemo(() => validateScenario(scenarioB, c.errors), [scenarioB, c.errors]);

  const resultA = useMemo(() => calculatePrint3dCost(debouncedA), [debouncedA]);
  const resultB = useMemo(() => calculatePrint3dCost(debouncedB), [debouncedB]);

  const hasValidA = !errorsA.modelGrams && !errorsA.spoolGrams && !errorsA.printTime && resultA.totalBatchCost >= 0;
  const hasValidB = !errorsB.modelGrams && !errorsB.spoolGrams && !errorsB.printTime && resultB.totalBatchCost >= 0;

  const handleCopyAToB = () => setScenarioB({ ...scenarioA });
  const handleReset = () => {
    setScenarioA(createDefaultPrint3dScenarioA());
    setScenarioB(createDefaultPrint3dScenarioB());
  };

  const renderScenarioForm = (
    prefix: string,
    s: Print3dScenarioInput,
    setS: React.Dispatch<React.SetStateAction<Print3dScenarioInput>>,
    errs: ValidationErrors
  ) => {
    const update = <K extends keyof Print3dScenarioInput>(key: K, val: Print3dScenarioInput[K]) =>
      setS((prev) => ({ ...prev, [key]: val }));

    const handleMaterialChange = (matId: FilamentMaterialId) => {
      const preset = FILAMENT_MATERIALS.find((m) => m.id === matId);
      if (!preset) return;
      setS((prev) => ({
        ...prev,
        material: matId,
        densityGcm3: preset.densityGcm3,
        spoolPrice: preset.defaultPricePerKg,
        watts: preset.typicalWatts,
      }));
    };

    return (
      <div className="space-y-4">
        {/* Currency & Material */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor={`${prefix}-currency`}
              className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              {c.labels.currency}
            </label>
            <select
              id={`${prefix}-currency`}
              value={s.currency}
              onChange={(e) => update("currency", e.target.value as SupportedCurrencyCode)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/25 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
            >
              {CURRENCY_OPTIONS.map((cur) => (
                <option key={cur} value={cur}>
                  {cur}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor={`${prefix}-material`}
              className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              {c.labels.material}
            </label>
            <select
              id={`${prefix}-material`}
              value={s.material}
              onChange={(e) => handleMaterialChange(e.target.value as FilamentMaterialId)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/25 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
            >
              {FILAMENT_MATERIALS.map((m) => (
                <option key={m.id} value={m.id}>
                  {c.materials[m.id]}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Diameter & Density */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              {c.labels.diameter}
            </div>
            <SegmentedControl<"1.75" | "2.85">
              ariaLabel={c.labels.diameter}
              compact
              value={String(s.diameterMm) as "1.75" | "2.85"}
              onChange={(v) => update("diameterMm", Number(v) as FilamentDiameterMm)}
              options={[
                { value: "1.75", label: "1.75 mm" },
                { value: "2.85", label: "2.85 mm" },
              ]}
            />
          </div>
          <NumberField
            id={`${prefix}-density`}
            label={c.labels.density}
            value={Number.isFinite(s.densityGcm3) ? String(s.densityGcm3) : ""}
            min={PRINT3D_LIMITS.minDensity}
            max={PRINT3D_LIMITS.maxDensity}
            step="0.01"
            onChange={(v) => update("densityGcm3", v === "" ? NaN : Number(v))}
            error={errs.density}
          />
        </div>

        {/* Weight & waste */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <NumberField
            id={`${prefix}-grams`}
            label={c.labels.modelGrams}
            value={Number.isFinite(s.modelGrams) ? String(s.modelGrams) : ""}
            min={PRINT3D_LIMITS.minGrams}
            max={PRINT3D_LIMITS.maxGrams}
            step="any"
            suffix="g"
            onChange={(v) => update("modelGrams", v === "" ? NaN : Number(v))}
            error={errs.modelGrams}
          />
          <div className="space-y-1.5">
            <SegmentedControl<WasteMode>
              ariaLabel={c.labels.wastePct}
              compact
              value={s.wasteMode}
              onChange={(v) => update("wasteMode", v)}
              options={[
                { value: "percent", label: c.labels.wastePctMode },
                { value: "grams", label: c.labels.wasteGramsMode },
              ]}
            />
            {s.wasteMode === "percent" ? (
              <NumberField
                id={`${prefix}-waste-pct`}
                label={c.labels.wastePct}
                value={Number.isFinite(s.wastePct) ? String(s.wastePct) : ""}
                min={0}
                max={500}
                step="1"
                suffix="%"
                onChange={(v) => update("wastePct", v === "" ? NaN : Number(v))}
              />
            ) : (
              <NumberField
                id={`${prefix}-waste-g`}
                label={c.labels.wasteGrams}
                value={Number.isFinite(s.wasteGrams) ? String(s.wasteGrams) : ""}
                min={0}
                max={50000}
                step="any"
                suffix="g"
                onChange={(v) => update("wasteGrams", v === "" ? NaN : Number(v))}
              />
            )}
          </div>
        </div>

        {/* Spool price & weight */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <NumberField
            id={`${prefix}-spool-price`}
            label={c.labels.spoolPrice}
            value={Number.isFinite(s.spoolPrice) ? String(s.spoolPrice) : ""}
            min={0}
            step="any"
            prefix={s.currency}
            onChange={(v) => update("spoolPrice", v === "" ? NaN : Number(v))}
            error={errs.spoolPrice}
          />
          <NumberField
            id={`${prefix}-spool-g`}
            label={c.labels.spoolGrams}
            value={Number.isFinite(s.spoolGrams) ? String(s.spoolGrams) : ""}
            min={PRINT3D_LIMITS.minSpoolGrams}
            max={PRINT3D_LIMITS.maxSpoolGrams}
            step="50"
            suffix="g"
            onChange={(v) => update("spoolGrams", v === "" ? NaN : Number(v))}
            error={errs.spoolGrams}
          />
        </div>

        {/* Print time & Power presets */}
        <div className="grid grid-cols-2 gap-3">
          <NumberField
            id={`${prefix}-hours`}
            label={c.labels.printHours}
            value={Number.isFinite(s.printHours) ? String(s.printHours) : ""}
            min={PRINT3D_LIMITS.minHours}
            max={PRINT3D_LIMITS.maxHours}
            step="1"
            onChange={(v) => update("printHours", v === "" ? NaN : Number(v))}
            error={errs.printTime}
          />
          <NumberField
            id={`${prefix}-mins`}
            label={c.labels.printMinutes}
            value={Number.isFinite(s.printMinutes) ? String(s.printMinutes) : ""}
            min={PRINT3D_LIMITS.minMinutes}
            max={PRINT3D_LIMITS.maxMinutes}
            step="1"
            onChange={(v) => update("printMinutes", v === "" ? NaN : Number(v))}
          />
        </div>

        <div className="space-y-2">
          <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
            {c.labels.powerPresetsHeading}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PRINTER_POWER_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => update("watts", p.watts)}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                  Math.abs(s.watts - p.watts) < 1
                    ? "border-amber-500 bg-amber-500/15 text-amber-800 dark:border-amber-400 dark:text-amber-200"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:border-amber-400 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-300"
                }`}
              >
                {c.powerPresets[p.id]}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <NumberField
              id={`${prefix}-watts`}
              label={c.labels.watts}
              value={Number.isFinite(s.watts) ? String(s.watts) : ""}
              min={PRINT3D_LIMITS.minWatts}
              max={PRINT3D_LIMITS.maxWatts}
              step="10"
              suffix="W"
              onChange={(v) => update("watts", v === "" ? NaN : Number(v))}
              error={errs.watts}
            />
            <NumberField
              id={`${prefix}-kwh`}
              label={c.labels.electricityPrice}
              value={Number.isFinite(s.electricityPricePerKwh) ? String(s.electricityPricePerKwh) : ""}
              min={0}
              step="0.01"
              prefix={s.currency}
              onChange={(v) => update("electricityPricePerKwh", v === "" ? NaN : Number(v))}
              error={errs.electricityPrice}
            />
          </div>
        </div>

        {/* Depreciation & maintenance */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <NumberField
            id={`${prefix}-printer-price`}
            label={c.labels.printerPrice}
            value={Number.isFinite(s.printerPrice) ? String(s.printerPrice) : ""}
            min={0}
            step="any"
            onChange={(v) => update("printerPrice", v === "" ? NaN : Number(v))}
          />
          <NumberField
            id={`${prefix}-lifetime`}
            label={c.labels.lifetimeHours}
            value={Number.isFinite(s.lifetimeHours) ? String(s.lifetimeHours) : ""}
            min={PRINT3D_LIMITS.minLifetimeHours}
            max={PRINT3D_LIMITS.maxLifetimeHours}
            step="100"
            onChange={(v) => update("lifetimeHours", v === "" ? NaN : Number(v))}
            error={errs.lifetimeHours}
          />
          <NumberField
            id={`${prefix}-maint`}
            label={c.labels.maintenancePerHour}
            value={Number.isFinite(s.maintenancePerHour) ? String(s.maintenancePerHour) : ""}
            min={0}
            step="0.05"
            onChange={(v) => update("maintenancePerHour", v === "" ? NaN : Number(v))}
          />
        </div>

        {/* Labor, Failure, Batch, Markup */}
        <div className="grid grid-cols-2 gap-3">
          <NumberField
            id={`${prefix}-labor-min`}
            label={c.labels.laborMinutes}
            value={Number.isFinite(s.laborMinutes) ? String(s.laborMinutes) : ""}
            min={0}
            step="1"
            onChange={(v) => update("laborMinutes", v === "" ? NaN : Number(v))}
          />
          <NumberField
            id={`${prefix}-hourly`}
            label={c.labels.hourlyRate}
            value={Number.isFinite(s.hourlyRate) ? String(s.hourlyRate) : ""}
            min={0}
            step="1"
            onChange={(v) => update("hourlyRate", v === "" ? NaN : Number(v))}
          />
          <NumberField
            id={`${prefix}-fail`}
            label={c.labels.failureRate}
            value={Number.isFinite(s.failureRatePct) ? String(s.failureRatePct) : ""}
            min={PRINT3D_LIMITS.minFailurePct}
            max={PRINT3D_LIMITS.maxFailurePct}
            step="1"
            suffix="%"
            onChange={(v) => update("failureRatePct", v === "" ? NaN : Number(v))}
            error={errs.failureRate}
          />
          <NumberField
            id={`${prefix}-qty`}
            label={c.labels.quantity}
            value={Number.isFinite(s.quantity) ? String(s.quantity) : ""}
            min={PRINT3D_LIMITS.minQuantity}
            max={PRINT3D_LIMITS.maxQuantity}
            step="1"
            onChange={(v) => update("quantity", v === "" ? NaN : Number(v))}
            error={errs.quantity}
          />
          <div className="col-span-2">
            <NumberField
              id={`${prefix}-markup`}
              label={c.labels.markupPct}
              value={Number.isFinite(s.markupPct) ? String(s.markupPct) : ""}
              min={PRINT3D_LIMITS.minMarkupPct}
              max={PRINT3D_LIMITS.maxMarkupPct}
              step="5"
              suffix="%"
              onChange={(v) => update("markupPct", v === "" ? NaN : Number(v))}
              error={errs.markupPct}
            />
          </div>
        </div>
      </div>
    );
  };

  // Donut segments for Scenario A cost breakdown
  const donutSegments = useMemo(
    () =>
      [
        {
          label: c.outputs.filamentCost,
          value: resultA.filamentCost,
          displayValue: fmtMoney(resultA.filamentCost, debouncedA.currency, locale),
          color: "#f59e0b",
        },
        {
          label: c.outputs.electricityCost,
          value: resultA.electricityCost,
          displayValue: fmtMoney(resultA.electricityCost, debouncedA.currency, locale),
          color: "#0ea5e9",
        },
        {
          label: c.outputs.depreciationCost,
          value: resultA.depreciationCost,
          displayValue: fmtMoney(resultA.depreciationCost, debouncedA.currency, locale),
          color: "#8b5cf6",
        },
        {
          label: c.outputs.maintenanceCost,
          value: resultA.maintenanceCost,
          displayValue: fmtMoney(resultA.maintenanceCost, debouncedA.currency, locale),
          color: "#64748b",
        },
        {
          label: c.outputs.laborCost,
          value: resultA.laborCost,
          displayValue: fmtMoney(resultA.laborCost, debouncedA.currency, locale),
          color: "#10b981",
        },
        {
          label: c.outputs.failureAllowance,
          value: resultA.failureAllowanceCost,
          displayValue: fmtMoney(resultA.failureAllowanceCost, debouncedA.currency, locale),
          color: "#f43f5e",
        },
      ].filter((seg) => seg.value > 0),
    [c.outputs, resultA, debouncedA.currency, locale]
  );

  // Line chart series: Total cost vs quantity (1–50)
  const qtySeries = useMemo(() => {
    if (!hasValidA) return [];
    const list = [
      {
        id: "A",
        label: c.shared.aLabel,
        color: "#f59e0b",
        fillColor: "#f59e0b",
        points: resultA.quantitySeries.map((pt) => ({ x: pt.quantity, y: pt.totalCost })),
      },
    ];
    if (mode === "compare" && hasValidB) {
      list.push({
        id: "B",
        label: c.shared.bLabel,
        color: "#0ea5e9",
        fillColor: "#0ea5e9",
        dashed: true,
        points: resultB.quantitySeries.map((pt) => ({ x: pt.quantity, y: pt.totalCost })),
      } as (typeof list)[number] & { dashed?: boolean });
    }
    return list;
  }, [hasValidA, hasValidB, mode, resultA.quantitySeries, resultB.quantitySeries, c.shared.aLabel, c.shared.bLabel]);

  const currentQtyMarker: ChartMarker[] = useMemo(() => {
    if (!hasValidA || debouncedA.quantity < 1 || debouncedA.quantity > 50) return [];
    return [
      {
        x: debouncedA.quantity,
        y: resultA.totalBatchCost,
        color: "#f59e0b",
        label: `×${debouncedA.quantity}: ${fmtMoney(resultA.totalBatchCost, debouncedA.currency, locale)}`,
      },
    ];
  }, [hasValidA, debouncedA.quantity, debouncedA.currency, resultA.totalBatchCost, locale]);

  const deltaRows: DeltaRow[] = useMemo(
    () => [
      {
        key: "total",
        label: c.outputs.totalBatchCost,
        displayA: fmtMoney(resultA.totalBatchCost, debouncedA.currency, locale),
        displayB: fmtMoney(resultB.totalBatchCost, debouncedB.currency, locale),
        valueA: resultA.totalBatchCost,
        valueB: resultB.totalBatchCost,
        formatDelta: (d) => fmtMoney(d, debouncedA.currency, locale),
        betterWhen: "lower",
      },
      {
        key: "perPart",
        label: c.outputs.costPerPart,
        displayA: fmtMoney(resultA.costPerPart, debouncedA.currency, locale),
        displayB: fmtMoney(resultB.costPerPart, debouncedB.currency, locale),
        valueA: resultA.costPerPart,
        valueB: resultB.costPerPart,
        formatDelta: (d) => fmtMoney(d, debouncedA.currency, locale),
        betterWhen: "lower",
      },
      {
        key: "elec",
        label: c.outputs.electricityCost,
        displayA: fmtMoney(resultA.electricityCost, debouncedA.currency, locale),
        displayB: fmtMoney(resultB.electricityCost, debouncedB.currency, locale),
        valueA: resultA.electricityCost,
        valueB: resultB.electricityCost,
        formatDelta: (d) => fmtMoney(d, debouncedA.currency, locale),
        betterWhen: "lower",
      },
      {
        key: "price",
        label: c.outputs.suggestedPrice,
        displayA: fmtMoney(resultA.suggestedPrice, debouncedA.currency, locale),
        displayB: fmtMoney(resultB.suggestedPrice, debouncedB.currency, locale),
        valueA: resultA.suggestedPrice,
        valueB: resultB.suggestedPrice,
        formatDelta: (d) => fmtMoney(d, debouncedA.currency, locale),
        betterWhen: "neutral",
      },
    ],
    [c.outputs, resultA, resultB, debouncedA.currency, debouncedB.currency, locale]
  );

  const getCsvRows = (): CsvCell[][] => [
    [c.csv.sectionMeta, c.heading],
    [],
    [c.csv.sectionInputs, c.csv.colValueA, c.csv.colValueB],
    [c.labels.currency, scenarioA.currency, scenarioB.currency],
    [c.labels.material, scenarioA.material, scenarioB.material],
    [c.labels.diameter, scenarioA.diameterMm, scenarioB.diameterMm],
    [c.labels.modelGrams, csvNum(scenarioA.modelGrams, 2), csvNum(scenarioB.modelGrams, 2)],
    [c.labels.wastePct, scenarioA.wasteMode === "percent" ? `${scenarioA.wastePct}%` : `${scenarioA.wasteGrams}g`, scenarioB.wasteMode === "percent" ? `${scenarioB.wastePct}%` : `${scenarioB.wasteGrams}g`],
    [c.labels.spoolPrice, csvNum(scenarioA.spoolPrice, 2), csvNum(scenarioB.spoolPrice, 2)],
    [c.labels.spoolGrams, csvNum(scenarioA.spoolGrams, 0), csvNum(scenarioB.spoolGrams, 0)],
    [c.labels.printHours, csvNum(scenarioA.printHours + scenarioA.printMinutes / 60, 2), csvNum(scenarioB.printHours + scenarioB.printMinutes / 60, 2)],
    [c.labels.watts, csvNum(scenarioA.watts, 0), csvNum(scenarioB.watts, 0)],
    [c.labels.electricityPrice, csvNum(scenarioA.electricityPricePerKwh, 4), csvNum(scenarioB.electricityPricePerKwh, 4)],
    [c.labels.failureRate, csvNum(scenarioA.failureRatePct, 1), csvNum(scenarioB.failureRatePct, 1)],
    [c.labels.quantity, scenarioA.quantity, scenarioB.quantity],
    [c.labels.markupPct, csvNum(scenarioA.markupPct, 1), csvNum(scenarioB.markupPct, 1)],
    [],
    [c.csv.sectionSummary, c.csv.colValueA, c.csv.colValueB, c.csv.colDelta],
    [c.outputs.totalBatchCost, csvNum(resultA.totalBatchCost, 2), csvNum(resultB.totalBatchCost, 2), csvNum(resultB.totalBatchCost - resultA.totalBatchCost, 2)],
    [c.outputs.costPerPart, csvNum(resultA.costPerPart, 2), csvNum(resultB.costPerPart, 2), csvNum(resultB.costPerPart - resultA.costPerPart, 2)],
    [c.outputs.suggestedPrice, csvNum(resultA.suggestedPrice, 2), csvNum(resultB.suggestedPrice, 2), csvNum(resultB.suggestedPrice - resultA.suggestedPrice, 2)],
    [c.outputs.profit, csvNum(resultA.profit, 2), csvNum(resultB.profit, 2), csvNum(resultB.profit - resultA.profit, 2)],
    [c.outputs.kwhUsed, csvNum(resultA.kwhUsed, 3), csvNum(resultB.kwhUsed, 3), csvNum(resultB.kwhUsed - resultA.kwhUsed, 3)],
    [c.outputs.filamentLength, csvNum(resultA.filamentLengthMeters, 2), csvNum(resultB.filamentLengthMeters, 2), csvNum(resultB.filamentLengthMeters - resultA.filamentLengthMeters, 2)],
    [],
    [c.csv.sectionBreakdown, c.csv.colCategory, c.csv.colValueA, c.csv.colValueB],
    ["", c.outputs.filamentCost, csvNum(resultA.filamentCost, 2), csvNum(resultB.filamentCost, 2)],
    ["", c.outputs.electricityCost, csvNum(resultA.electricityCost, 2), csvNum(resultB.electricityCost, 2)],
    ["", c.outputs.depreciationCost, csvNum(resultA.depreciationCost, 2), csvNum(resultB.depreciationCost, 2)],
    ["", c.outputs.maintenanceCost, csvNum(resultA.maintenanceCost, 2), csvNum(resultB.maintenanceCost, 2)],
    ["", c.outputs.laborCost, csvNum(resultA.laborCost, 2), csvNum(resultB.laborCost, 2)],
    ["", c.outputs.failureAllowance, csvNum(resultA.failureAllowanceCost, 2), csvNum(resultB.failureAllowanceCost, 2)],
    [],
    [c.csv.sectionQuantity, c.csv.colQty, c.csv.colTotalA, c.csv.colPerPartA, c.csv.colTotalB, c.csv.colPerPartB],
    ...resultA.quantitySeries.map((pt, i) => [
      "",
      pt.quantity,
      csvNum(pt.totalCost, 2),
      csvNum(pt.costPerPart, 2),
      csvNum(resultB.quantitySeries[i]?.totalCost, 2),
      csvNum(resultB.quantitySeries[i]?.costPerPart, 2),
    ]),
  ];

  const resultsPanel = (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <ResultCard
          label={c.outputs.totalBatchCost}
          value={hasValidA ? fmtMoney(resultA.totalBatchCost, debouncedA.currency, locale) : "—"}
          subtext={
            hasValidA
              ? `${c.outputs.costPerPart}: ${fmtMoney(resultA.costPerPart, debouncedA.currency, locale)}`
              : undefined
          }
          highlight
        />
        <ResultCard
          label={c.outputs.suggestedPrice}
          value={hasValidA ? fmtMoney(resultA.suggestedPrice, debouncedA.currency, locale) : "—"}
          subtext={
            hasValidA
              ? `${c.outputs.profit}: ${fmtMoney(resultA.profit, debouncedA.currency, locale)}`
              : undefined
          }
          tone="emerald"
        />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <ResultCard
          label={c.outputs.filamentCost}
          value={hasValidA ? fmtMoney(resultA.filamentCost, debouncedA.currency, locale) : "—"}
          subtext={hasValidA ? `${fmtNum(resultA.totalGrams, locale, 1)} g` : undefined}
        />
        <ResultCard
          label={c.outputs.electricityCost}
          value={hasValidA ? fmtMoney(resultA.electricityCost, debouncedA.currency, locale) : "—"}
          subtext={
            hasValidA
              ? `${fmtNum(resultA.kwhUsed, locale, 2)} kWh (${fmtNum(resultA.electricitySharePct, locale, 1)}%)`
              : undefined
          }
          tone="sky"
        />
        <ResultCard
          label={c.outputs.failureAllowance}
          value={hasValidA ? fmtMoney(resultA.failureAllowanceCost, debouncedA.currency, locale) : "—"}
          tone="rose"
        />
        <ResultCard
          label={c.outputs.filamentLength}
          value={hasValidA ? `${fmtNum(resultA.filamentLengthMeters, locale, 1)} m` : "—"}
        />
        <ResultCard
          label={c.outputs.costPerGram}
          value={hasValidA ? fmtMoney(resultA.costPerGram, debouncedA.currency, locale) : "—"}
        />
        <ResultCard
          label={c.outputs.costPerHour}
          value={hasValidA ? fmtMoney(resultA.costPerHour, debouncedA.currency, locale) : "—"}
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

      {/* Cost breakdown DonutChart */}
      <div className="space-y-2">
        <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-100">
          {c.charts.breakdownTitle}
        </h4>
        {donutSegments.length > 0 ? (
          <DonutChart
            segments={donutSegments}
            centerLabel={c.charts.breakdownCenter}
            centerValue={fmtMoney(resultA.totalBatchCost, debouncedA.currency, locale)}
            ariaLabel={c.charts.breakdownAria}
          />
        ) : (
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-6 text-center text-xs text-slate-500 dark:border-slate-800 dark:bg-[#08111a]/75">
            {c.charts.emptyChart}
          </div>
        )}
      </div>

      {/* Total cost vs Quantity line chart */}
      <LiveLineChart
        title={c.charts.qtyTitle}
        ariaLabel={c.charts.qtyAria}
        series={qtySeries}
        xLabel={c.charts.qtyX}
        yLabel={c.charts.qtyY}
        xFormat={(x) => `${Math.round(x)}`}
        yFormat={(y) => fmtMoney(y, debouncedA.currency, locale)}
        markers={currentQtyMarker}
        minX={1}
        maxX={50}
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
            slug="3d-printing-filament-electricity-cost-calculator"
            getRows={getCsvRows}
          />
          <ShareButton
            label={c.shared.share}
            copiedLabel={c.shared.copied}
            shareTitle={c.heading}
          />
        </>
      }
      inputsPanel={renderScenarioForm("p3d-a", scenarioA, setScenarioA, errorsA)}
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
                  {fmtMoney(resultA.totalBatchCost, debouncedA.currency, locale)}
                </div>
                <div>
                  <bdi dir="ltr">{`${scenarioA.material.toUpperCase()} · ${scenarioA.modelGrams}g · ${scenarioA.printHours}h ${scenarioA.printMinutes}m · ${scenarioA.watts}W · ${scenarioA.failureRatePct}%`}</bdi>
                </div>
              </div>
            }
            panelB={renderScenarioForm("p3d-b", scenarioB, setScenarioB, errorsB)}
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
