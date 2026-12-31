"use client";

import React, { useEffect, useMemo, useState } from "react";
import { LOCALES, type LocaleCode } from "@/i18n/translations";
import { getExpansionPhase8Bundle } from "@/i18n/expansion/phase8";
import {
  APPLIANCE_PRESETS,
  BATTERY_CHEMISTRIES,
  BATTERY_LIMITS,
  NOMINAL_VOLTAGES,
  type BatteryCalcMode,
  type BatteryChemistryId,
  type CapacityInputUnit,
  type LoadInputMode,
} from "@/lib/expansion/batteryBankConfig";
import {
  calculateBatteryBank,
  createDefaultBatteryScenarioA,
  createDefaultBatteryScenarioB,
  formatRuntimeDHM,
  type ApplianceItem,
  type BatteryBankScenarioInput,
} from "@/lib/expansion/batteryBankMath";
import { CalculatorShell } from "@/components/viral/CalculatorShell";
import { ResultCard } from "@/components/viral/ResultCard";
import { NumberField } from "@/components/viral/NumberField";
import { SegmentedControl } from "@/components/viral/SegmentedControl";
import { ShareButton } from "@/components/viral/ShareButton";
import {
  LiveBarChart,
  LiveLineChart,
  type LineSeriesDef,
  type ReferenceHLine,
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

function fmtNum(val: number, locale: LocaleCode, decimals = 1): string {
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
  voltage?: string;
  capacity?: string;
  count?: string;
  dod?: string;
  peukert?: string;
  eff?: string;
  watts?: string;
  derating?: string;
  target?: string;
  margin?: string;
  sunHours?: string;
}

function validateScenario(
  s: BatteryBankScenarioInput,
  errs: {
    invalidVoltage: string;
    invalidCapacity: string;
    invalidCount: string;
    invalidDod: string;
    invalidPeukert: string;
    invalidEff: string;
    invalidWatts: string;
    invalidDerating: string;
    invalidTarget: string;
    invalidMargin: string;
    invalidSunHours: string;
  }
): ValidationErrors {
  const out: ValidationErrors = {};
  if (!Number.isFinite(s.nominalVoltage) || s.nominalVoltage < BATTERY_LIMITS.minVoltage || s.nominalVoltage > BATTERY_LIMITS.maxVoltage) {
    out.voltage = errs.invalidVoltage;
  }
  if (!Number.isFinite(s.capacityPerBattery) || s.capacityPerBattery < BATTERY_LIMITS.minCapacity) {
    out.capacity = errs.invalidCapacity;
  }
  if (
    !Number.isFinite(s.seriesCount) ||
    s.seriesCount < 1 ||
    s.seriesCount > 100 ||
    !Number.isFinite(s.parallelCount) ||
    s.parallelCount < 1 ||
    s.parallelCount > 100
  ) {
    out.count = errs.invalidCount;
  }
  if (!Number.isFinite(s.dodPct) || s.dodPct < BATTERY_LIMITS.minDodPct || s.dodPct > BATTERY_LIMITS.maxDodPct) {
    out.dod = errs.invalidDod;
  }
  if (!Number.isFinite(s.peukertExponent) || s.peukertExponent < BATTERY_LIMITS.minPeukert || s.peukertExponent > BATTERY_LIMITS.maxPeukert) {
    out.peukert = errs.invalidPeukert;
  }
  if (!Number.isFinite(s.inverterEfficiencyPct) || s.inverterEfficiencyPct < BATTERY_LIMITS.minEffPct || s.inverterEfficiencyPct > BATTERY_LIMITS.maxEffPct) {
    out.eff = errs.invalidEff;
  }
  if (s.loadMode === "watts" && (!Number.isFinite(s.totalLoadWatts) || s.totalLoadWatts < 0 || s.totalLoadWatts > BATTERY_LIMITS.maxWatts)) {
    out.watts = errs.invalidWatts;
  }
  if (!Number.isFinite(s.agingDeratingPct) || s.agingDeratingPct < 0 || s.agingDeratingPct > BATTERY_LIMITS.maxDeratingPct) {
    out.derating = errs.invalidDerating;
  }
  if (!Number.isFinite(s.targetHours) || s.targetHours < BATTERY_LIMITS.minTargetHours || s.targetHours > BATTERY_LIMITS.maxTargetHours) {
    out.target = errs.invalidTarget;
  }
  if (!Number.isFinite(s.safetyMarginPct) || s.safetyMarginPct < 0 || s.safetyMarginPct > 100) {
    out.margin = errs.invalidMargin;
  }
  if (!Number.isFinite(s.sunHours) || s.sunHours < 0 || s.sunHours > BATTERY_LIMITS.maxSunHours) {
    out.sunHours = errs.invalidSunHours;
  }
  return out;
}

export function BatteryBankEnhanced({ locale }: { locale: LocaleCode }) {
  const c = getExpansionPhase8Bundle(locale).batteryBank;
  const dir = LOCALES[locale].dir;

  const [viewMode, setViewMode] = useState<ViewMode>("single");
  const [scenarioA, setScenarioA] = useState<BatteryBankScenarioInput>(() => createDefaultBatteryScenarioA());
  const [scenarioB, setScenarioB] = useState<BatteryBankScenarioInput>(() => createDefaultBatteryScenarioB());

  const debouncedA = useDebouncedValue(scenarioA, 100);
  const debouncedB = useDebouncedValue(scenarioB, 100);

  const errorsA = useMemo(() => validateScenario(scenarioA, c.errors), [scenarioA, c.errors]);
  const errorsB = useMemo(() => validateScenario(scenarioB, c.errors), [scenarioB, c.errors]);

  const resultA = useMemo(() => calculateBatteryBank(debouncedA), [debouncedA]);
  const resultB = useMemo(() => calculateBatteryBank(debouncedB), [debouncedB]);

  const hasValidA = !errorsA.voltage && !errorsA.capacity && !errorsA.count && resultA.totalLoadW > 0 && resultA.nominalWh > 0;
  const hasValidB = !errorsB.voltage && !errorsB.capacity && !errorsB.count && resultB.totalLoadW > 0 && resultB.nominalWh > 0;

  const handleCopyAToB = () => setScenarioB({ ...scenarioA, appliances: scenarioA.appliances.map((a) => ({ ...a })) });
  const handleReset = () => {
    setScenarioA(createDefaultBatteryScenarioA());
    setScenarioB(createDefaultBatteryScenarioB());
  };

  const renderForm = (
    prefix: string,
    s: BatteryBankScenarioInput,
    setS: React.Dispatch<React.SetStateAction<BatteryBankScenarioInput>>,
    errs: ValidationErrors
  ) => {
    const update = <K extends keyof BatteryBankScenarioInput>(k: K, v: BatteryBankScenarioInput[K]) =>
      setS((prev) => ({ ...prev, [k]: v }));

    const handleChemistryChange = (chemId: BatteryChemistryId) => {
      const preset = BATTERY_CHEMISTRIES.find((p) => p.id === chemId);
      if (!preset) return;
      setS((prev) => ({
        ...prev,
        chemistry: chemId,
        dodPct: preset.defaultDodPct,
        peukertExponent: preset.peukertExponent,
        nominalVoltage: preset.defaultNominalVoltage,
      }));
    };

    const addAppliancePreset = (presetId: (typeof APPLIANCE_PRESETS)[number]["id"]) => {
      const p = APPLIANCE_PRESETS.find((x) => x.id === presetId);
      if (!p) return;
      const item: ApplianceItem = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: c.appliancePresets[presetId],
        watts: p.watts,
        qty: p.qty,
        hoursPerDay: p.hoursPerDay,
        surgeMultiplier: p.surgeMultiplier,
      };
      setS((prev) => ({ ...prev, loadMode: "appliances", appliances: [...prev.appliances, item] }));
    };

    const updateApp = (id: string, patch: Partial<ApplianceItem>) => {
      setS((prev) => ({
        ...prev,
        appliances: prev.appliances.map((a) => (a.id === id ? { ...a, ...patch } : a)),
      }));
    };

    const removeApp = (id: string) => {
      setS((prev) => ({ ...prev, appliances: prev.appliances.filter((a) => a.id !== id) }));
    };

    return (
      <div className="space-y-4">
        <SegmentedControl<BatteryCalcMode>
          ariaLabel={c.labels.modeRuntime}
          compact
          value={s.mode}
          onChange={(v) => update("mode", v)}
          options={[
            { value: "runtime", label: c.labels.modeRuntime },
            { value: "capacity", label: c.labels.modeCapacity },
          ]}
        />

        <div className="space-y-1.5">
          <label htmlFor={`${prefix}-chem`} className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
            {c.labels.chemistry}
          </label>
          <select
            id={`${prefix}-chem`}
            value={s.chemistry}
            onChange={(e) => handleChemistryChange(e.target.value as BatteryChemistryId)}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
          >
            {BATTERY_CHEMISTRIES.map((ch) => (
              <option key={ch.id} value={ch.id}>
                {c.chemistries[ch.id]}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <NumberField
            id={`${prefix}-dod`}
            label={c.labels.dodPct}
            value={Number.isFinite(s.dodPct) ? String(s.dodPct) : ""}
            min={10}
            max={100}
            step="5"
            suffix="%"
            onChange={(v) => update("dodPct", v === "" ? NaN : Number(v))}
            error={errs.dod}
          />
          <NumberField
            id={`${prefix}-peuk`}
            label={c.labels.peukert}
            value={Number.isFinite(s.peukertExponent) ? String(s.peukertExponent) : ""}
            min={1.0}
            max={1.6}
            step="0.01"
            onChange={(v) => update("peukertExponent", v === "" ? NaN : Number(v))}
            error={errs.peukert}
          />
        </div>

        {/* Nominal Voltage quick picks + custom */}
        <div className="space-y-2">
          <div className="flex flex-wrap gap-1.5">
            {NOMINAL_VOLTAGES.map((nv) => (
              <button
                key={nv}
                type="button"
                onClick={() => update("nominalVoltage", nv)}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  Math.abs(s.nominalVoltage - nv) < 0.05
                    ? "border-amber-500 bg-amber-500/15 text-amber-800 dark:text-amber-200"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:border-amber-400 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-300"
                }`}
              >
                {`${nv} V`}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-3">
            <NumberField
              id={`${prefix}-volt`}
              label={c.labels.nominalVoltage}
              value={Number.isFinite(s.nominalVoltage) ? String(s.nominalVoltage) : ""}
              step="0.1"
              suffix="V"
              onChange={(v) => update("nominalVoltage", v === "" ? NaN : Number(v))}
              error={errs.voltage}
            />
            <NumberField
              id={`${prefix}-cap`}
              label={c.labels.capacityPerBattery}
              value={Number.isFinite(s.capacityPerBattery) ? String(s.capacityPerBattery) : ""}
              step="any"
              suffix={s.capacityUnit}
              onChange={(v) => update("capacityPerBattery", v === "" ? NaN : Number(v))}
              error={errs.capacity}
            />
            <div className="space-y-1.5">
              <label htmlFor={`${prefix}-capunit`} className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                {c.labels.capacityUnit}
              </label>
              <select
                id={`${prefix}-capunit`}
                value={s.capacityUnit}
                onChange={(e) => update("capacityUnit", e.target.value as CapacityInputUnit)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-2.5 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
              >
                <option value="Ah">Ah</option>
                <option value="Wh">Wh</option>
              </select>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <NumberField
            id={`${prefix}-ser`}
            label={c.labels.seriesCount}
            value={Number.isFinite(s.seriesCount) ? String(s.seriesCount) : ""}
            min={1}
            max={100}
            step="1"
            onChange={(v) => update("seriesCount", v === "" ? NaN : Number(v))}
            error={errs.count}
          />
          <NumberField
            id={`${prefix}-par`}
            label={c.labels.parallelCount}
            value={Number.isFinite(s.parallelCount) ? String(s.parallelCount) : ""}
            min={1}
            max={100}
            step="1"
            onChange={(v) => update("parallelCount", v === "" ? NaN : Number(v))}
          />
        </div>

        {/* Load mode */}
        <SegmentedControl<LoadInputMode>
          ariaLabel={c.labels.totalLoadWatts}
          compact
          value={s.loadMode}
          onChange={(v) => update("loadMode", v)}
          options={[
            { value: "watts", label: c.labels.loadWattsMode },
            { value: "appliances", label: c.labels.loadAppliancesMode },
          ]}
        />

        {s.loadMode === "watts" ? (
          <NumberField
            id={`${prefix}-loadw`}
            label={c.labels.totalLoadWatts}
            value={Number.isFinite(s.totalLoadWatts) ? String(s.totalLoadWatts) : ""}
            min={0}
            max={100000}
            step="10"
            suffix="W"
            onChange={(v) => update("totalLoadWatts", v === "" ? NaN : Number(v))}
            error={errs.watts}
          />
        ) : (
          <div className="space-y-2.5">
            <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
              {c.labels.addPresetHeading}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {APPLIANCE_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => addAppliancePreset(p.id)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700 hover:border-amber-500 hover:bg-amber-500/10 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-300"
                >
                  {`+ ${c.appliancePresets[p.id]}`}
                </button>
              ))}
            </div>
            <div className="space-y-2">
              {s.appliances.map((app) => (
                <div key={app.id} className="grid grid-cols-12 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50/70 p-2 text-xs dark:border-slate-800 dark:bg-[#08111a]/70">
                  <input
                    type="text"
                    value={app.name}
                    aria-label={c.labels.applianceName}
                    onChange={(e) => updateApp(app.id, { name: e.target.value })}
                    className="col-span-4 rounded-md border border-slate-300 bg-white px-2 py-1 text-[11px] dark:border-slate-700 dark:bg-slate-900"
                  />
                  <input
                    type="number"
                    dir="ltr"
                    min={0}
                    value={app.watts}
                    aria-label={c.labels.applianceWatts}
                    onChange={(e) => updateApp(app.id, { watts: Number(e.target.value) || 0 })}
                    className="col-span-2 rounded-md border border-slate-300 bg-white px-1.5 py-1 text-[11px] tabular-nums dark:border-slate-700 dark:bg-slate-900"
                  />
                  <input
                    type="number"
                    dir="ltr"
                    min={1}
                    value={app.qty}
                    aria-label={c.labels.applianceQty}
                    onChange={(e) => updateApp(app.id, { qty: Math.max(1, Number(e.target.value) || 1) })}
                    className="col-span-2 rounded-md border border-slate-300 bg-white px-1.5 py-1 text-[11px] tabular-nums dark:border-slate-700 dark:bg-slate-900"
                  />
                  <input
                    type="number"
                    dir="ltr"
                    min={0}
                    max={24}
                    step="0.5"
                    value={app.hoursPerDay}
                    aria-label={c.labels.applianceHours}
                    onChange={(e) => updateApp(app.id, { hoursPerDay: Math.max(0, Math.min(24, Number(e.target.value) || 0)) })}
                    className="col-span-2 rounded-md border border-slate-300 bg-white px-1.5 py-1 text-[11px] tabular-nums dark:border-slate-700 dark:bg-slate-900"
                  />
                  <button
                    type="button"
                    onClick={() => removeApp(app.id)}
                    aria-label={c.labels.removeItem}
                    className="col-span-2 rounded-md px-1.5 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-500/10 dark:text-rose-400"
                  >
                    {c.labels.removeItem}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Inverter & Derating */}
        <div className="grid grid-cols-3 gap-3">
          <NumberField
            id={`${prefix}-eff`}
            label={c.labels.inverterEff}
            value={Number.isFinite(s.inverterEfficiencyPct) ? String(s.inverterEfficiencyPct) : ""}
            min={80}
            max={98}
            step="1"
            suffix="%"
            onChange={(v) => update("inverterEfficiencyPct", v === "" ? NaN : Number(v))}
            error={errs.eff}
          />
          <NumberField
            id={`${prefix}-idle`}
            label={c.labels.standbyWatts}
            value={Number.isFinite(s.standbyWatts) ? String(s.standbyWatts) : ""}
            min={0}
            step="1"
            suffix="W"
            onChange={(v) => update("standbyWatts", v === "" ? NaN : Number(v))}
          />
          <NumberField
            id={`${prefix}-aging`}
            label={c.labels.agingDerating}
            value={Number.isFinite(s.agingDeratingPct) ? String(s.agingDeratingPct) : ""}
            min={0}
            max={60}
            step="1"
            suffix="%"
            onChange={(v) => update("agingDeratingPct", v === "" ? NaN : Number(v))}
            error={errs.derating}
          />
        </div>

        {/* Mode 2 sizing inputs */}
        {s.mode === "capacity" && (
          <div className="grid grid-cols-3 gap-3 rounded-xl border border-sky-200/80 bg-sky-50/50 p-3 dark:border-sky-500/30 dark:bg-sky-500/10">
            <NumberField
              id={`${prefix}-th`}
              label={c.labels.targetHours}
              value={Number.isFinite(s.targetHours) ? String(s.targetHours) : ""}
              min={0.1}
              max={720}
              step="0.5"
              onChange={(v) => update("targetHours", v === "" ? NaN : Number(v))}
              error={errs.target}
            />
            <NumberField
              id={`${prefix}-days`}
              label={c.labels.autonomyDays}
              value={Number.isFinite(s.autonomyDays) ? String(s.autonomyDays) : ""}
              min={1}
              max={30}
              step="1"
              onChange={(v) => update("autonomyDays", v === "" ? NaN : Number(v))}
            />
            <NumberField
              id={`${prefix}-marg`}
              label={c.labels.safetyMargin}
              value={Number.isFinite(s.safetyMarginPct) ? String(s.safetyMarginPct) : ""}
              min={0}
              max={100}
              step="5"
              suffix="%"
              onChange={(v) => update("safetyMarginPct", v === "" ? NaN : Number(v))}
              error={errs.margin}
            />
          </div>
        )}

        {/* Solar optional */}
        <div className="grid grid-cols-2 gap-3">
          <NumberField
            id={`${prefix}-solw`}
            label={c.labels.solarWatts}
            value={Number.isFinite(s.solarWatts) ? String(s.solarWatts) : ""}
            min={0}
            step="50"
            suffix="W"
            onChange={(v) => update("solarWatts", v === "" ? NaN : Number(v))}
          />
          <NumberField
            id={`${prefix}-sunh`}
            label={c.labels.sunHours}
            value={Number.isFinite(s.sunHours) ? String(s.sunHours) : ""}
            min={0}
            max={16}
            step="0.5"
            onChange={(v) => update("sunHours", v === "" ? NaN : Number(v))}
            error={errs.sunHours}
          />
        </div>
      </div>
    );
  };

  // SoC chart
  const socSeries: LineSeriesDef[] = useMemo(() => {
    if (!hasValidA) return [];
    const list: LineSeriesDef[] = [
      {
        id: "A",
        label: c.shared.aLabel,
        color: "#f59e0b",
        fillColor: "#f59e0b",
        points: resultA.socSeries.map((p) => ({ x: p.hour, y: p.socPct })),
      },
    ];
    if (viewMode === "compare" && hasValidB) {
      list.push({
        id: "B",
        label: c.shared.bLabel,
        color: "#0ea5e9",
        fillColor: "#0ea5e9",
        dashed: true,
        points: resultB.socSeries.map((p) => ({ x: p.hour, y: p.socPct })),
      });
    }
    return list;
  }, [hasValidA, hasValidB, viewMode, resultA.socSeries, resultB.socSeries, c.shared.aLabel, c.shared.bLabel]);

  const dodRefLines: ReferenceHLine[] = useMemo(
    () => [
      {
        y: Math.max(0, 100 - debouncedA.dodPct),
        label: `${c.charts.dodLimitLabel} (${Math.max(0, 100 - debouncedA.dodPct)}%)`,
        color: "#f43f5e",
        dashed: true,
      },
    ],
    [debouncedA.dodPct, c.charts.dodLimitLabel]
  );

  // Chemistry runtime comparison OR required batteries curve
  const secondBarItems = useMemo(() => {
    if (!hasValidA) return [];
    if (debouncedA.mode === "capacity") {
      return resultA.requiredCurve.map((pt, i) => ({
        label: `${pt.targetHours}h`,
        valueA: pt.batteriesNeeded,
        valueB: viewMode === "compare" && hasValidB ? resultB.requiredCurve[i]?.batteriesNeeded : undefined,
      }));
    }
    return resultA.chemistryComparisons.map((cc, i) => ({
      label: cc.chemistry.toUpperCase(),
      valueA: cc.runtimeHours,
      valueB: viewMode === "compare" && hasValidB ? resultB.chemistryComparisons[i]?.runtimeHours : undefined,
    }));
  }, [hasValidA, hasValidB, viewMode, debouncedA.mode, resultA, resultB]);

  const deltaRows: DeltaRow[] = useMemo(
    () => [
      {
        key: "rt",
        label: c.outputs.estimatedRuntime,
        displayA: formatRuntimeDHM(resultA.runtimeHours),
        displayB: formatRuntimeDHM(resultB.runtimeHours),
        valueA: resultA.runtimeHours,
        valueB: resultB.runtimeHours,
        formatDelta: (d) => `${d < 0 ? "-" : ""}${formatRuntimeDHM(Math.abs(d))}`,
        betterWhen: "higher",
      },
      {
        key: "usable",
        label: c.outputs.usableEnergy,
        displayA: `${fmtNum(resultA.usableWh, locale, 0)} Wh`,
        displayB: `${fmtNum(resultB.usableWh, locale, 0)} Wh`,
        valueA: resultA.usableWh,
        valueB: resultB.usableWh,
        formatDelta: (d) => `${Math.round(d)} Wh`,
        betterWhen: "higher",
      },
      {
        key: "crate",
        label: c.outputs.cRateLabel,
        displayA: `${fmtNum(resultA.cRate, locale, 2)}C`,
        displayB: `${fmtNum(resultB.cRate, locale, 2)}C`,
        valueA: resultA.cRate,
        valueB: resultB.cRate,
        formatDelta: (d) => `${d.toFixed(2)}C`,
        betterWhen: "lower",
      },
      {
        key: "req",
        label: c.outputs.requiredEnergy,
        displayA: `${fmtNum(resultA.requiredWh, locale, 0)} Wh`,
        displayB: `${fmtNum(resultB.requiredWh, locale, 0)} Wh`,
        valueA: resultA.requiredWh,
        valueB: resultB.requiredWh,
        formatDelta: (d) => `${Math.round(d)} Wh`,
        betterWhen: "lower",
      },
    ],
    [c.outputs, resultA, resultB, locale]
  );

  const getCsvRows = (): CsvCell[][] => [
    [c.csv.sectionMeta, c.heading],
    [],
    [c.csv.sectionInputs, c.csv.colValueA, c.csv.colValueB],
    [c.labels.chemistry, scenarioA.chemistry, scenarioB.chemistry],
    [c.labels.nominalVoltage, csvNum(resultA.bankVoltage, 2), csvNum(resultB.bankVoltage, 2)],
    [c.labels.capacityPerBattery, csvNum(resultA.bankAh, 2), csvNum(resultB.bankAh, 2)],
    [c.labels.dodPct, csvNum(scenarioA.dodPct, 1), csvNum(scenarioB.dodPct, 1)],
    [c.labels.peukert, csvNum(scenarioA.peukertExponent, 2), csvNum(scenarioB.peukertExponent, 2)],
    [c.labels.totalLoadWatts, csvNum(resultA.totalLoadW, 1), csvNum(resultB.totalLoadW, 1)],
    [c.labels.inverterEff, csvNum(scenarioA.inverterEfficiencyPct, 1), csvNum(scenarioB.inverterEfficiencyPct, 1)],
    [],
    [c.csv.sectionSummary, c.csv.colValueA, c.csv.colValueB, c.csv.colDelta],
    [c.outputs.estimatedRuntime, csvNum(resultA.runtimeHours, 3), csvNum(resultB.runtimeHours, 3), csvNum(resultB.runtimeHours - resultA.runtimeHours, 3)],
    [c.outputs.usableEnergy, csvNum(resultA.usableWh, 1), csvNum(resultB.usableWh, 1), csvNum(resultB.usableWh - resultA.usableWh, 1)],
    [c.outputs.nominalEnergy, csvNum(resultA.nominalWh, 1), csvNum(resultB.nominalWh, 1), csvNum(resultB.nominalWh - resultA.nominalWh, 1)],
    [c.outputs.currentDraw, csvNum(resultA.currentDrawA, 2), csvNum(resultB.currentDrawA, 2), csvNum(resultB.currentDrawA - resultA.currentDrawA, 2)],
    [c.outputs.requiredEnergy, csvNum(resultA.requiredWh, 1), csvNum(resultB.requiredWh, 1), csvNum(resultB.requiredWh - resultA.requiredWh, 1)],
    [c.outputs.batteriesNeeded, resultA.totalBatteriesNeeded, resultB.totalBatteriesNeeded, resultB.totalBatteriesNeeded - resultA.totalBatteriesNeeded],
    [],
    [c.csv.sectionAppliances, c.labels.applianceName, c.labels.applianceWatts, c.labels.applianceQty, c.labels.applianceHours],
    ...scenarioA.appliances.map((a) => ["", a.name, csvNum(a.watts, 1), a.qty, csvNum(a.hoursPerDay, 1)]),
    [],
    [c.csv.sectionSoc, c.csv.colHour, c.csv.colSocA, c.csv.colSocB],
    ...resultA.socSeries.map((pt, i) => [
      "",
      csvNum(pt.hour, 2),
      csvNum(pt.socPct, 1),
      csvNum(resultB.socSeries[i]?.socPct, 1),
    ]),
    [],
    [c.csv.sectionChemistries, c.csv.colChemistry, c.csv.colRuntimeA, c.csv.colRuntimeB],
    ...resultA.chemistryComparisons.map((cc, i) => [
      "",
      cc.chemistry,
      csvNum(cc.runtimeHours, 2),
      csvNum(resultB.chemistryComparisons[i]?.runtimeHours, 2),
    ]),
  ];

  const resultsPanel = (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {debouncedA.mode === "runtime" ? (
          <>
            <ResultCard
              label={c.outputs.estimatedRuntime}
              value={hasValidA ? formatRuntimeDHM(resultA.runtimeHours) : "—"}
              subtext={hasValidA ? `${fmtNum(resultA.runtimeHours, locale, 2)} h (${fmtNum(resultA.autonomyDaysActual, locale, 2)} d)` : undefined}
              highlight
            />
            <ResultCard
              label={c.outputs.usableEnergy}
              value={hasValidA ? `${fmtNum(resultA.effectiveUsableWh, locale, 0)} Wh` : "—"}
              subtext={hasValidA ? `${c.outputs.nominalEnergy}: ${fmtNum(resultA.nominalWh, locale, 0)} Wh` : undefined}
              tone="sky"
            />
          </>
        ) : (
          <>
            <ResultCard
              label={c.outputs.batteriesNeeded}
              value={hasValidA ? `${resultA.totalBatteriesNeeded} (${debouncedA.seriesCount}S × ${resultA.parallelStringsNeeded}P)` : "—"}
              subtext={hasValidA ? `${fmtNum(resultA.requiredAh, locale, 1)} Ah @ ${fmtNum(resultA.bankVoltage, locale, 1)} V` : undefined}
              highlight
            />
            <ResultCard
              label={c.outputs.requiredEnergy}
              value={hasValidA ? `${fmtNum(resultA.requiredWh, locale, 0)} Wh` : "—"}
              tone="sky"
            />
          </>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <ResultCard
          label={c.outputs.bankConfig}
          value={hasValidA ? `${fmtNum(resultA.bankVoltage, locale, 1)} V / ${fmtNum(resultA.bankAh, locale, 0)} Ah` : "—"}
        />
        <ResultCard
          label={c.outputs.currentDraw}
          value={hasValidA ? `${fmtNum(resultA.currentDrawA, locale, 1)} A` : "—"}
          subtext={hasValidA ? `${c.outputs.cRateLabel}: ${fmtNum(resultA.cRate, locale, 2)}C` : undefined}
          tone={resultA.cRateWarning ? "rose" : "default"}
        />
        <ResultCard
          label={c.outputs.surgePeak}
          value={hasValidA ? `${fmtNum(resultA.surgePeakW, locale, 0)} W` : "—"}
        />
        <ResultCard
          label={c.outputs.dailyLoad}
          value={hasValidA ? `${fmtNum(resultA.dailyEnergyWh, locale, 0)} Wh` : "—"}
        />
        <ResultCard
          label={c.outputs.solarDaily}
          value={`${fmtNum(resultA.solarDailyWh, locale, 0)} Wh`}
          tone={resultA.solarDailyWh > 0 ? "emerald" : "default"}
        />
        <ResultCard
          label={c.outputs.netBalance}
          value={`${resultA.netDailyWh >= 0 ? "+" : ""}${fmtNum(resultA.netDailyWh, locale, 0)} Wh`}
          tone={resultA.netDailyWh >= 0 ? "emerald" : "amber"}
        />
      </div>

      {resultA.peukertApplied && (
        <p className="rounded-xl border border-sky-200 bg-sky-50/70 px-3.5 py-2 text-xs text-sky-900 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-200">
          {c.peukertNote}
        </p>
      )}
      {resultA.cRateWarning && (
        <div role="alert" className="rounded-xl border border-rose-400/60 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-800 dark:text-rose-200">
          {c.cRateWarning}
        </div>
      )}

      <p className="rounded-xl border border-amber-200/70 bg-amber-50/60 px-3.5 py-2 text-[11px] text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
        {c.estimateNote}
      </p>

      <LiveLineChart
        title={c.charts.socTitle}
        ariaLabel={c.charts.socAria}
        series={socSeries}
        xLabel={c.charts.socX}
        yLabel={c.charts.socY}
        xFormat={(x) => `${x.toFixed(1)}h`}
        yFormat={(y) => `${Math.round(y)}%`}
        referenceHLines={dodRefLines}
        yMaxOverride={100}
        emptyLabel={c.charts.emptyChart}
      />

      <LiveBarChart
        title={debouncedA.mode === "capacity" ? c.charts.reqTitle : c.charts.chemTitle}
        ariaLabel={debouncedA.mode === "capacity" ? c.charts.reqAria : c.charts.chemAria}
        items={secondBarItems}
        labelA={c.shared.aLabel}
        labelB={viewMode === "compare" ? c.shared.bLabel : undefined}
        yFormat={(v) => (debouncedA.mode === "capacity" ? `${Math.round(v)}` : `${v.toFixed(1)}h`)}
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
            value={viewMode}
            onChange={setViewMode}
            options={[
              { value: "single", label: c.labels.singleMode },
              { value: "compare", label: c.labels.compareMode },
            ]}
          />
          <CsvExportButton
            label={c.shared.exportCsv}
            slug="battery-bank-capacity-backup-runtime-calculator"
            getRows={getCsvRows}
          />
          <ShareButton
            label={c.shared.share}
            copiedLabel={c.shared.copied}
            shareTitle={c.heading}
          />
        </>
      }
      inputsPanel={renderForm("bat-a", scenarioA, setScenarioA, errorsA)}
      resultsPanel={resultsPanel}
      footerSlot={
        viewMode === "compare" ? (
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
                  {formatRuntimeDHM(resultA.runtimeHours)}
                </div>
                <div>
                  <bdi dir="ltr">{`${scenarioA.chemistry.toUpperCase()} · ${fmtNum(resultA.bankVoltage, locale, 1)}V ${fmtNum(resultA.bankAh, locale, 0)}Ah · ${fmtNum(resultA.totalLoadW, locale, 0)}W`}</bdi>
                </div>
              </div>
            }
            panelB={renderForm("bat-b", scenarioB, setScenarioB, errorsB)}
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
