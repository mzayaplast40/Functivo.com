"use client";

import React, { useEffect, useMemo, useState } from "react";
import { LOCALES, type LocaleCode } from "@/i18n/translations";
import { getExpansionPhase6Bundle } from "@/i18n/expansion/phase6";
import {
  ABSORPTION_LAG_OPTIONS,
  CAFFEINE_LIMITS,
  CAFFEINE_PRESETS,
  FDA_DAILY_LIMIT_MG,
  HALF_LIFE_PRESETS,
  LB_TO_KG,
  type CaffeinePresetId,
} from "@/lib/expansion/caffeineIntakeConfig";
import {
  createDefaultCaffeineScenarioA,
  createDefaultCaffeineScenarioB,
  parseTimeToHours,
  simulateCaffeineIntake,
  type CaffeineDose,
  type CaffeineScenarioInput,
  type WeightUnit,
} from "@/lib/expansion/caffeineIntakeMath";
import { CalculatorShell } from "@/components/viral/CalculatorShell";
import { ResultCard } from "@/components/viral/ResultCard";
import { NumberField } from "@/components/viral/NumberField";
import { SegmentedControl } from "@/components/viral/SegmentedControl";
import { ShareButton } from "@/components/viral/ShareButton";
import { LiveBarChart, LiveLineChart } from "@/components/expansion/shared/LiveChart";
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

function validateScenario(s: CaffeineScenarioInput, errors: {
  invalidMg: string;
  invalidTime: string;
  invalidHalfLife: string;
  invalidThreshold: string;
  invalidWeight: string;
}) {
  const issues: Record<string, string> = {};
  if (!Number.isFinite(s.halfLifeHours) || s.halfLifeHours < CAFFEINE_LIMITS.minHalfLife || s.halfLifeHours > CAFFEINE_LIMITS.maxHalfLife) {
    issues.halfLife = errors.invalidHalfLife;
  }
  if (!Number.isFinite(s.thresholdMg) || s.thresholdMg < CAFFEINE_LIMITS.minThresholdMg || s.thresholdMg > CAFFEINE_LIMITS.maxThresholdMg) {
    issues.threshold = errors.invalidThreshold;
  }
  if (parseTimeToHours(s.bedtime) === null) {
    issues.bedtime = errors.invalidTime;
  }
  if (typeof s.weight === "number" && Number.isFinite(s.weight) && s.weight > 0) {
    const wKg = s.weightUnit === "lb" ? s.weight * LB_TO_KG : s.weight;
    if (wKg < CAFFEINE_LIMITS.minWeightKg || wKg > CAFFEINE_LIMITS.maxWeightKg) {
      issues.weight = errors.invalidWeight;
    }
  }
  for (const d of s.doses) {
    if (!Number.isFinite(d.mg) || d.mg < CAFFEINE_LIMITS.minDoseMg || d.mg > CAFFEINE_LIMITS.maxDoseMg) {
      issues[`dose-mg-${d.id}`] = errors.invalidMg;
    }
    if (parseTimeToHours(d.time) === null) {
      issues[`dose-time-${d.id}`] = errors.invalidTime;
    }
  }
  return issues;
}

export function CaffeineIntakeHalfLifeEnhanced({ locale }: { locale: LocaleCode }) {
  const c = getExpansionPhase6Bundle(locale).caffeineIntake;
  const dir = LOCALES[locale].dir;

  const [mode, setMode] = useState<ViewMode>("single");
  const [scenarioA, setScenarioA] = useState<CaffeineScenarioInput>(() => createDefaultCaffeineScenarioA());
  const [scenarioB, setScenarioB] = useState<CaffeineScenarioInput>(() => createDefaultCaffeineScenarioB());
  const [doseLimitMsg, setDoseLimitMsg] = useState<string | null>(null);

  const debouncedA = useDebouncedValue(scenarioA, 100);
  const debouncedB = useDebouncedValue(scenarioB, 100);

  const resultA = useMemo(() => simulateCaffeineIntake(debouncedA), [debouncedA]);
  const resultB = useMemo(() => simulateCaffeineIntake(debouncedB), [debouncedB]);

  const errorsA = useMemo(() => validateScenario(scenarioA, c.errors), [scenarioA, c.errors]);
  const errorsB = useMemo(() => validateScenario(scenarioB, c.errors), [scenarioB, c.errors]);

  const addPresetDose = (target: "A" | "B", presetId: CaffeinePresetId, mg: number, time: string, label: string) => {
    const updater = (prev: CaffeineScenarioInput): CaffeineScenarioInput => {
      if (prev.doses.length >= CAFFEINE_LIMITS.maxDoses) {
        setDoseLimitMsg(c.errors.maxDosesReached);
        return prev;
      }
      setDoseLimitMsg(null);
      const nextDose: CaffeineDose = {
        id: `${target.toLowerCase()}-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        preset: presetId,
        label,
        mg,
        time,
      };
      return { ...prev, doses: [...prev.doses, nextDose] };
    };
    if (target === "A") setScenarioA(updater);
    else setScenarioB(updater);
  };

  const updateDose = (target: "A" | "B", doseId: string, patch: Partial<CaffeineDose>) => {
    const updater = (prev: CaffeineScenarioInput): CaffeineScenarioInput => ({
      ...prev,
      doses: prev.doses.map((d) => (d.id === doseId ? { ...d, ...patch } : d)),
    });
    if (target === "A") setScenarioA(updater);
    else setScenarioB(updater);
  };

  const removeDose = (target: "A" | "B", doseId: string) => {
    setDoseLimitMsg(null);
    const updater = (prev: CaffeineScenarioInput): CaffeineScenarioInput => ({
      ...prev,
      doses: prev.doses.filter((d) => d.id !== doseId),
    });
    if (target === "A") setScenarioA(updater);
    else setScenarioB(updater);
  };

  const handleCopyAToB = () => {
    setScenarioB({
      ...scenarioA,
      doses: scenarioA.doses.map((d, i) => ({ ...d, id: `b-copy-${i}-${Date.now()}` })),
    });
  };

  const handleReset = () => {
    setScenarioA(createDefaultCaffeineScenarioA());
    setScenarioB(createDefaultCaffeineScenarioB());
    setDoseLimitMsg(null);
  };

  const formatCutoff = (res: typeof resultA) => {
    if (res.latestSafeCutoffHour === null) return c.outputs.cutoffAnytime;
    const suffix =
      res.latestSafeCutoffDayOffset < 0
        ? c.outputs.dayBeforeSuffix
        : res.latestSafeCutoffDayOffset > 0
          ? c.outputs.nextDaySuffix
          : "";
    return `${res.latestSafeCutoffLabel}${suffix}`;
  };

  const formatClearance = (res: typeof resultA) => {
    if (!res.clearanceTimeLabel) return c.outputs.clearanceImmediate;
    const suffix = res.clearanceDayOffset > 0 ? c.outputs.nextDaySuffix : "";
    return `${res.clearanceTimeLabel}${suffix}`;
  };

  const getCsvRows = (): CsvCell[][] => {
    const rows: CsvCell[][] = [
      [c.csv.sectionMeta, "caffeine-intake-half-life-calculator", new Date().toISOString()],
      [],
      [c.csv.sectionInputs, c.csv.colValueA, c.csv.colValueB],
      [c.labels.halfLife, csvNum(scenarioA.halfLifeHours, 1), csvNum(scenarioB.halfLifeHours, 1)],
      [c.labels.bedtime, scenarioA.bedtime, scenarioB.bedtime],
      [c.labels.threshold, csvNum(scenarioA.thresholdMg, 0), csvNum(scenarioB.thresholdMg, 0)],
      [c.labels.absorptionLag, scenarioA.absorptionLagEnabled ? scenarioA.absorptionLagHours : 0, scenarioB.absorptionLagEnabled ? scenarioB.absorptionLagHours : 0],
      [c.labels.weightOptional, scenarioA.weight ? `${csvNum(scenarioA.weight, 1)} ${scenarioA.weightUnit}` : "", scenarioB.weight ? `${csvNum(scenarioB.weight, 1)} ${scenarioB.weightUnit}` : ""],
      [c.labels.cutoffDoseRef, csvNum(scenarioA.cutoffDoseMg, 0), csvNum(scenarioB.cutoffDoseMg, 0)],
      [],
      [c.csv.sectionSummary, c.csv.colValueA, c.csv.colValueB, c.csv.colDelta],
      [c.outputs.totalDaily, csvNum(resultA.totalDailyMg, 1), csvNum(resultB.totalDailyMg, 1), csvNum(resultB.totalDailyMg - resultA.totalDailyMg, 1)],
      [c.outputs.fdaLimit, csvNum(resultA.fdaLimitPct, 1), csvNum(resultB.fdaLimitPct, 1), csvNum(resultB.fdaLimitPct - resultA.fdaLimitPct, 1)],
      [c.outputs.mgPerKg, csvNum(resultA.mgPerKg, 2), csvNum(resultB.mgPerKg, 2), resultA.mgPerKg !== null && resultB.mgPerKg !== null ? csvNum(resultB.mgPerKg - resultA.mgPerKg, 2) : ""],
      [c.outputs.atBedtime, csvNum(resultA.caffeineAtBedtimeMg, 2), csvNum(resultB.caffeineAtBedtimeMg, 2), csvNum(resultB.caffeineAtBedtimeMg - resultA.caffeineAtBedtimeMg, 2)],
      [c.outputs.peakLevel, csvNum(resultA.peakMg, 2), csvNum(resultB.peakMg, 2), csvNum(resultB.peakMg - resultA.peakMg, 2)],
      [c.outputs.latestSafeCutoff, formatCutoff(resultA), formatCutoff(resultB), ""],
      [c.outputs.clearanceTime, formatClearance(resultA), formatClearance(resultB), ""],
      [],
      [c.csv.sectionDoses, c.csv.colScenario, c.csv.colDrink, c.csv.colDoseMg, c.csv.colTime, c.csv.colBedtimeRemMg],
    ];
    for (const d of resultA.doseContributions) {
      rows.push(["", c.shared.aLabel, d.label, csvNum(d.doseMg, 1), d.time, csvNum(d.remainingAtBedtimeMg, 2)]);
    }
    for (const d of resultB.doseContributions) {
      rows.push(["", c.shared.bLabel, d.label, csvNum(d.doseMg, 1), d.time, csvNum(d.remainingAtBedtimeMg, 2)]);
    }
    rows.push([]);
    rows.push([c.csv.sectionSeries, c.csv.colHour, c.csv.colActiveMgA, c.csv.colActiveMgB]);
    for (let i = 0; i < resultA.series.length; i++) {
      const ptA = resultA.series[i];
      const ptB = resultB.series[i];
      rows.push(["", csvNum(ptA.hour, 2), csvNum(ptA.activeMg, 2), csvNum(ptB?.activeMg ?? 0, 2)]);
    }
    return rows;
  };

  const renderScenarioEditor = (target: "A" | "B", state: CaffeineScenarioInput, setState: React.Dispatch<React.SetStateAction<CaffeineScenarioInput>>, errs: Record<string, string>) => {
    const idPrefix = `caf-${target.toLowerCase()}`;
    return (
      <div className="space-y-4">
        {/* Quick-add drink presets */}
        <div className="space-y-1.5">
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">{c.labels.dosesHeading}</div>
          <div className="flex flex-wrap gap-1.5">
            {CAFFEINE_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => addPresetDose(target, p.id, p.mg, p.defaultTime, c.presets[p.id])}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 transition-colors hover:border-amber-500 hover:bg-amber-50 hover:text-amber-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:border-slate-700 dark:bg-[#0d1924] dark:text-slate-200 dark:hover:border-amber-400"
              >
                + {c.presets[p.id]}
              </button>
            ))}
            <button
              type="button"
              onClick={() => addPresetDose(target, "custom", 100, "10:00", c.customLabel)}
              className="rounded-lg border border-dashed border-amber-500/70 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-800 transition-colors hover:bg-amber-500/20 dark:text-amber-300"
            >
              + {c.labels.addDose}
            </button>
          </div>
          {doseLimitMsg && (
            <p role="alert" className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
              {doseLimitMsg}
            </p>
          )}
        </div>

        {/* Dose list */}
        {state.doses.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 p-3 text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
            {c.labels.noDoses}
          </p>
        ) : (
          <div className="space-y-2">
            {state.doses.map((d) => (
              <div
                key={d.id}
                className="grid grid-cols-12 items-end gap-2 rounded-xl border border-slate-200 bg-white/80 p-2.5 dark:border-slate-800 dark:bg-[#08111a]/80"
              >
                <div className="col-span-5">
                  <label htmlFor={`${idPrefix}-name-${d.id}`} className="mb-1 block text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                    {c.labels.doseName}
                  </label>
                  <input
                    id={`${idPrefix}-name-${d.id}`}
                    type="text"
                    value={d.label}
                    placeholder={c.placeholders.doseName}
                    onChange={(e) => updateDose(target, d.id, { label: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 bg-slate-50 px-2 py-1.5 text-xs text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
                  />
                </div>
                <div className="col-span-3">
                  <label htmlFor={`${idPrefix}-mg-${d.id}`} className="mb-1 block text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                    {c.labels.doseMg}
                  </label>
                  <input
                    id={`${idPrefix}-mg-${d.id}`}
                    type="number"
                    dir="ltr"
                    min={CAFFEINE_LIMITS.minDoseMg}
                    max={CAFFEINE_LIMITS.maxDoseMg}
                    value={Number.isFinite(d.mg) ? d.mg : ""}
                    onChange={(e) => updateDose(target, d.id, { mg: Number(e.target.value) })}
                    className={`w-full rounded-lg border px-2 py-1.5 text-xs font-semibold tabular-nums outline-none dark:bg-[#0d1924] dark:text-white ${
                      errs[`dose-mg-${d.id}`]
                        ? "border-rose-500"
                        : "border-slate-300 bg-slate-50 focus:border-amber-500 dark:border-slate-700"
                    }`}
                  />
                </div>
                <div className="col-span-3">
                  <label htmlFor={`${idPrefix}-time-${d.id}`} className="mb-1 block text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                    {c.labels.doseTime}
                  </label>
                  <input
                    id={`${idPrefix}-time-${d.id}`}
                    type="time"
                    dir="ltr"
                    value={d.time}
                    onChange={(e) => updateDose(target, d.id, { time: e.target.value })}
                    className={`w-full rounded-lg border px-1.5 py-1.5 text-xs tabular-nums outline-none dark:bg-[#0d1924] dark:text-white ${
                      errs[`dose-time-${d.id}`]
                        ? "border-rose-500"
                        : "border-slate-300 bg-slate-50 focus:border-amber-500 dark:border-slate-700"
                    }`}
                  />
                </div>
                <div className="col-span-1 flex justify-end">
                  <button
                    type="button"
                    aria-label={c.labels.removeDose}
                    onClick={() => removeDose(target, d.id)}
                    className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-500/10 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:hover:text-rose-400"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                </div>
                {(errs[`dose-mg-${d.id}`] || errs[`dose-time-${d.id}`]) && (
                  <p role="alert" className="col-span-12 text-[10px] font-medium text-rose-600 dark:text-rose-400">
                    {errs[`dose-mg-${d.id}`] || errs[`dose-time-${d.id}`]}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Half-life slider & presets */}
        <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#08111a]/60">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor={`${idPrefix}-hl`} className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              {c.labels.halfLife}
            </label>
            <bdi dir="ltr" className="text-xs font-bold text-amber-700 tabular-nums dark:text-amber-300">
              {fmtNum(state.halfLifeHours, locale, 1)} h
            </bdi>
          </div>
          <input
            id={`${idPrefix}-hl`}
            type="range"
            min={CAFFEINE_LIMITS.minHalfLife}
            max={CAFFEINE_LIMITS.maxHalfLife}
            step="0.5"
            value={state.halfLifeHours}
            onChange={(e) => setState((prev) => ({ ...prev, halfLifeHours: Number(e.target.value) }))}
            className="w-full accent-amber-500"
          />
          <div className="flex flex-wrap gap-1.5">
            {HALF_LIFE_PRESETS.map((hp) => (
              <button
                key={hp.id}
                type="button"
                onClick={() => setState((prev) => ({ ...prev, halfLifeHours: hp.hours }))}
                className={`rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                  Math.abs(state.halfLifeHours - hp.hours) < 0.05
                    ? "bg-amber-500 text-slate-950"
                    : "border border-slate-300 bg-white text-slate-600 hover:border-amber-400 dark:border-slate-700 dark:bg-[#0d1924] dark:text-slate-300"
                }`}
              >
                {c.halfLifePresets[hp.id]}
              </button>
            ))}
          </div>
          <p className="text-[11px] leading-snug text-slate-500 dark:text-slate-400">{c.metabolismNote}</p>
        </div>

        {/* Bedtime, Threshold, Cutoff Dose */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="space-y-1.5">
            <label htmlFor={`${idPrefix}-bedtime`} className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
              {c.labels.bedtime}
            </label>
            <input
              id={`${idPrefix}-bedtime`}
              type="time"
              dir="ltr"
              value={state.bedtime}
              onChange={(e) => setState((prev) => ({ ...prev, bedtime: e.target.value }))}
              className={`w-full rounded-xl border bg-slate-50 px-3 py-2 text-sm font-semibold tabular-nums outline-none dark:bg-[#08111a] dark:text-white ${
                errs.bedtime ? "border-rose-500" : "border-slate-300 focus:border-amber-500 dark:border-slate-700"
              }`}
            />
            {errs.bedtime && <p role="alert" className="text-[11px] text-rose-600 dark:text-rose-400">{errs.bedtime}</p>}
          </div>

          <NumberField
            id={`${idPrefix}-threshold`}
            label={c.labels.threshold}
            value={String(state.thresholdMg)}
            onChange={(v) => setState((prev) => ({ ...prev, thresholdMg: v === "" ? NaN : Number(v) }))}
            min={CAFFEINE_LIMITS.minThresholdMg}
            max={CAFFEINE_LIMITS.maxThresholdMg}
            step="5"
            suffix="mg"
            error={errs.threshold}
          />

          <NumberField
            id={`${idPrefix}-cutoff-ref`}
            label={c.labels.cutoffDoseRef}
            value={String(state.cutoffDoseMg)}
            onChange={(v) => setState((prev) => ({ ...prev, cutoffDoseMg: v === "" ? 100 : Number(v) }))}
            min={10}
            max={500}
            step="5"
            suffix="mg"
          />
        </div>

        {/* Optional Absorption Lag & Weight */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#08111a]/60">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
              <input
                type="checkbox"
                checked={state.absorptionLagEnabled}
                onChange={(e) => setState((prev) => ({ ...prev, absorptionLagEnabled: e.target.checked }))}
                className="h-4 w-4 rounded accent-amber-500"
              />
              <span>{c.labels.absorptionLag}</span>
            </label>
            {state.absorptionLagEnabled && (
              <div className="flex gap-1.5">
                {ABSORPTION_LAG_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setState((prev) => ({ ...prev, absorptionLagHours: opt }))}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-semibold ${
                      Math.abs(state.absorptionLagHours - opt) < 0.01
                        ? "bg-amber-500 text-slate-950"
                        : "border border-slate-300 bg-white text-slate-600 dark:border-slate-700 dark:bg-[#0d1924] dark:text-slate-300"
                    }`}
                  >
                    <bdi dir="ltr">{opt} h</bdi>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor={`${idPrefix}-weight`} className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                {c.labels.weightOptional}
              </label>
              <div className="flex gap-1">
                {(["kg", "lb"] as WeightUnit[]).map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setState((prev) => ({ ...prev, weightUnit: u }))}
                    className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                      state.weightUnit === u
                        ? "bg-amber-500 text-slate-950"
                        : "bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >
                    {u === "kg" ? c.labels.weightUnitKg : c.labels.weightUnitLb}
                  </button>
                ))}
              </div>
            </div>
            <input
              id={`${idPrefix}-weight`}
              type="number"
              dir="ltr"
              placeholder={c.placeholders.weight}
              value={typeof state.weight === "number" && Number.isFinite(state.weight) ? state.weight : ""}
              onChange={(e) => setState((prev) => ({ ...prev, weight: e.target.value === "" ? undefined : Number(e.target.value) }))}
              className={`w-full rounded-xl border bg-slate-50 px-3 py-2 text-sm font-semibold tabular-nums outline-none dark:bg-[#08111a] dark:text-white ${
                errs.weight ? "border-rose-500" : "border-slate-300 focus:border-amber-500 dark:border-slate-700"
              }`}
            />
            {errs.weight && <p role="alert" className="text-[11px] text-rose-600 dark:text-rose-400">{errs.weight}</p>}
          </div>
        </div>
      </div>
    );
  };

  const chartSeries = useMemo(() => {
    const base = [
      {
        id: "A",
        label: c.shared.aLabel,
        color: "#f59e0b",
        fillColor: "#f59e0b",
        points: resultA.series.map((p) => ({ x: p.hour, y: p.activeMg })),
      },
    ];
    if (mode === "compare") {
      base.push({
        id: "B",
        label: c.shared.bLabel,
        color: "#0ea5e9",
        fillColor: "#0ea5e9",
        points: resultB.series.map((p) => ({ x: p.hour, y: p.activeMg })),
      });
    }
    return base.map((s) => (s.id === "B" ? { ...s, dashed: true } : s));
  }, [mode, resultA.series, resultB.series, c.shared.aLabel, c.shared.bLabel]);

  const bedtimeBarItems = useMemo(
    () =>
      resultA.doseContributions.map((d) => ({
        label: d.label,
        sublabel: d.time,
        valueA: d.remainingAtBedtimeMg,
      })),
    [resultA.doseContributions]
  );

  const deltaRows: DeltaRow[] = useMemo(
    () => [
      {
        key: "total",
        label: c.outputs.totalDaily,
        displayA: `${fmtNum(resultA.totalDailyMg, locale, 0)} mg`,
        displayB: `${fmtNum(resultB.totalDailyMg, locale, 0)} mg`,
        valueA: resultA.totalDailyMg,
        valueB: resultB.totalDailyMg,
        formatDelta: (d) => `${fmtNum(d, locale, 0)} mg`,
        betterWhen: "lower",
      },
      {
        key: "bedtime",
        label: c.outputs.atBedtime,
        displayA: `${fmtNum(resultA.caffeineAtBedtimeMg, locale, 1)} mg`,
        displayB: `${fmtNum(resultB.caffeineAtBedtimeMg, locale, 1)} mg`,
        valueA: resultA.caffeineAtBedtimeMg,
        valueB: resultB.caffeineAtBedtimeMg,
        formatDelta: (d) => `${fmtNum(d, locale, 1)} mg`,
        betterWhen: "lower",
      },
      {
        key: "peak",
        label: c.outputs.peakLevel,
        displayA: `${fmtNum(resultA.peakMg, locale, 1)} mg`,
        displayB: `${fmtNum(resultB.peakMg, locale, 1)} mg`,
        valueA: resultA.peakMg,
        valueB: resultB.peakMg,
        formatDelta: (d) => `${fmtNum(d, locale, 1)} mg`,
        betterWhen: "lower",
      },
      {
        key: "fda",
        label: c.outputs.fdaLimit,
        displayA: `${fmtNum(resultA.fdaLimitPct, locale, 0)}%`,
        displayB: `${fmtNum(resultB.fdaLimitPct, locale, 0)}%`,
        valueA: resultA.fdaLimitPct,
        valueB: resultB.fdaLimitPct,
        formatDelta: (d) => `${fmtNum(d, locale, 0)}%`,
        betterWhen: "lower",
      },
    ],
    [resultA, resultB, locale, c.outputs]
  );

  const impactTone =
    resultA.sleepImpact === "low" ? "emerald" : resultA.sleepImpact === "moderate" ? "amber" : "rose";

  const resultsPanel = (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <ResultCard
          label={c.outputs.atBedtime}
          value={`${fmtNum(resultA.caffeineAtBedtimeMg, locale, 1)} mg`}
          subtext={`${c.outputs.sleepImpact}: ${c.sleepImpactLabels[resultA.sleepImpact]}`}
          highlight
          tone={impactTone}
        />
        <ResultCard
          label={c.outputs.totalDaily}
          value={`${fmtNum(resultA.totalDailyMg, locale, 0)} mg`}
          subtext={resultA.overFdaLimit ? c.outputs.fdaOverWarning : c.outputs.fdaWithinLimit}
          tone={resultA.overFdaLimit ? "rose" : "emerald"}
        />
        <ResultCard
          label={c.outputs.latestSafeCutoff}
          value={formatCutoff(resultA)}
          subtext={`${fmtNum(scenarioA.cutoffDoseMg, locale, 0)} mg → ${fmtNum(scenarioA.thresholdMg, locale, 0)} mg`}
          tone="sky"
        />
        <ResultCard
          label={c.outputs.clearanceTime}
          value={formatClearance(resultA)}
          subtext={resultA.mgPerKg !== null ? `${c.outputs.mgPerKg}: ${fmtNum(resultA.mgPerKg, locale, 2)} mg/kg` : `${c.outputs.peakLevel}: ${fmtNum(resultA.peakMg, locale, 1)} mg`}
        />
      </div>

      {/* FDA 400 mg Gauge */}
      <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#08111a]/75">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-700 dark:text-slate-200">{c.outputs.fdaLimit}</span>
          <bdi dir="ltr" className={`font-bold tabular-nums ${resultA.overFdaLimit ? "text-rose-600 dark:text-rose-400" : "text-emerald-700 dark:text-emerald-300"}`}>
            {`${fmtNum(resultA.totalDailyMg, locale, 0)} / ${FDA_DAILY_LIMIT_MG} mg (${fmtNum(resultA.fdaLimitPct, locale, 0)}%)`}
          </bdi>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
          <div
            className={`h-full transition-all duration-300 ${resultA.overFdaLimit ? "bg-rose-500" : resultA.fdaLimitPct >= 75 ? "bg-amber-500" : "bg-emerald-500"}`}
            style={{ width: `${Math.min(100, Math.max(0, resultA.fdaLimitPct))}%` }}
          />
        </div>
        <p className="text-[11px] leading-snug text-slate-500 dark:text-slate-400">{c.sleepResearchNote}</p>
      </div>

      {/* Live 48-hour active caffeine curve */}
      <LiveLineChart
        title={c.charts.curveTitle}
        ariaLabel={c.charts.curveAria}
        series={chartSeries}
        xLabel={c.charts.curveX}
        yLabel={c.charts.curveY}
        minX={0}
        maxX={48}
        xFormat={(x) => `${Math.round(x)}h`}
        yFormat={(y) => `${Math.round(y)} mg`}
        referenceHLines={[
          { y: scenarioA.thresholdMg, label: `${c.charts.thresholdLine} (${scenarioA.thresholdMg} mg)`, color: "#10b981", dashed: true },
        ]}
        referenceVLines={[
          { x: resultA.effectiveBedtimeHour, label: `${c.charts.bedtimeLine} (${scenarioA.bedtime})`, color: "#8b5cf6" },
        ]}
        markers={resultA.doseContributions.map((d) => ({
          x: d.timeHours,
          y: resultA.series.find((p) => p.hour >= d.timeHours)?.activeMg ?? d.doseMg,
          color: "#f59e0b",
          label: `${d.label} (${d.doseMg} mg @ ${d.time})`,
        }))}
        emptyLabel={c.charts.emptyChart}
      />

      {/* Per-dose bedtime contribution bar chart */}
      <LiveBarChart
        title={c.charts.contribTitle}
        ariaLabel={c.charts.contribAria}
        items={bedtimeBarItems}
        labelA={c.outputs.atBedtime}
        colorA="#f59e0b"
        yFormat={(v) => `${v.toFixed(1)} mg`}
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
            options={[
              { value: "single", label: c.labels.singleMode },
              { value: "compare", label: c.labels.compareMode },
            ]}
            value={mode}
            onChange={setMode}
            ariaLabel={c.shared.compareTitle}
            compact
          />
          <CsvExportButton
            label={c.shared.exportCsv}
            slug="caffeine-intake-half-life-calculator"
            getRows={getCsvRows}
          />
          <ShareButton
            label={c.shared.share}
            copiedLabel={c.shared.copied}
            shareTitle={c.heading}
          />
        </>
      }
      inputsPanel={renderScenarioEditor("A", scenarioA, setScenarioA, errorsA)}
      resultsPanel={resultsPanel}
      footerSlot={
        <div className="space-y-5">
          {mode === "compare" && (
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
                  <div className="flex justify-between"><span>{c.outputs.totalDaily}</span><bdi dir="ltr" className="font-bold tabular-nums">{fmtNum(resultA.totalDailyMg, locale, 0)} mg</bdi></div>
                  <div className="flex justify-between"><span>{c.outputs.atBedtime}</span><bdi dir="ltr" className="font-bold tabular-nums">{fmtNum(resultA.caffeineAtBedtimeMg, locale, 1)} mg</bdi></div>
                  <div className="flex justify-between"><span>{c.outputs.latestSafeCutoff}</span><bdi dir="ltr" className="font-bold tabular-nums">{formatCutoff(resultA)}</bdi></div>
                  <div className="flex justify-between"><span>{c.outputs.clearanceTime}</span><bdi dir="ltr" className="font-bold tabular-nums">{formatClearance(resultA)}</bdi></div>
                </div>
              }
              panelB={renderScenarioEditor("B", scenarioB, setScenarioB, errorsB)}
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

          <p className="rounded-xl border border-amber-300/60 bg-amber-50/70 px-4 py-2.5 text-[11px] leading-relaxed text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
            {c.disclaimer}
          </p>
        </div>
      }
    />
  );
}
