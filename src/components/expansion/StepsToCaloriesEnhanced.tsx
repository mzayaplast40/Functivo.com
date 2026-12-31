"use client";

import React, { useEffect, useMemo, useState } from "react";
import { LOCALES, type LocaleCode } from "@/i18n/translations";
import { getExpansionPhase6Bundle } from "@/i18n/expansion/phase6";
import {
  STEP_PRESETS,
  STEPS_LIMITS,
  type InclineId,
  type SexFactorId,
  type UnitSystemId,
  type WalkingPaceId,
} from "@/lib/expansion/stepsCaloriesConfig";
import {
  calculateStepsCalories,
  cmToInches,
  createDefaultStepsScenarioA,
  createDefaultStepsScenarioB,
  inchesToCm,
  kgToLb,
  kmhToMph,
  lbToKg,
  mphToKmh,
  type StepsScenarioInput,
} from "@/lib/expansion/stepsCaloriesMath";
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

function validateStepsScenario(s: StepsScenarioInput, errs: {
  invalidSteps: string;
  invalidGoal: string;
  invalidWeight: string;
  invalidHeight: string;
  invalidAge: string;
  invalidSpeed: string;
  invalidStride: string;
}) {
  const issues: Record<string, string> = {};
  if (!Number.isFinite(s.steps) || s.steps < STEPS_LIMITS.minSteps || s.steps > STEPS_LIMITS.maxSteps) {
    issues.steps = errs.invalidSteps;
  }
  if (!Number.isFinite(s.dailyGoal) || s.dailyGoal < STEPS_LIMITS.minGoal || s.dailyGoal > STEPS_LIMITS.maxGoal) {
    issues.dailyGoal = errs.invalidGoal;
  }
  if (!Number.isFinite(s.weightKg) || s.weightKg < STEPS_LIMITS.minWeightKg || s.weightKg > STEPS_LIMITS.maxWeightKg) {
    issues.weight = errs.invalidWeight;
  }
  if (!Number.isFinite(s.heightCm) || s.heightCm < STEPS_LIMITS.minHeightCm || s.heightCm > STEPS_LIMITS.maxHeightCm) {
    issues.height = errs.invalidHeight;
  }
  if (!Number.isFinite(s.age) || s.age < STEPS_LIMITS.minAge || s.age > STEPS_LIMITS.maxAge) {
    issues.age = errs.invalidAge;
  }
  if (
    s.pace === "custom" &&
    (!Number.isFinite(s.customSpeedKmh) ||
      s.customSpeedKmh < STEPS_LIMITS.minCustomSpeedKmh ||
      s.customSpeedKmh > STEPS_LIMITS.maxCustomSpeedKmh)
  ) {
    issues.speed = errs.invalidSpeed;
  }
  if (
    s.customStrideEnabled &&
    (!Number.isFinite(s.customStrideCm) ||
      s.customStrideCm < STEPS_LIMITS.minCustomStrideCm ||
      s.customStrideCm > STEPS_LIMITS.maxCustomStrideCm)
  ) {
    issues.stride = errs.invalidStride;
  }
  return issues;
}

export function StepsToCaloriesEnhanced({ locale }: { locale: LocaleCode }) {
  const c = getExpansionPhase6Bundle(locale).stepsCalories;
  const dir = LOCALES[locale].dir;

  const [mode, setMode] = useState<ViewMode>("single");
  const [scenarioA, setScenarioA] = useState<StepsScenarioInput>(() => createDefaultStepsScenarioA());
  const [scenarioB, setScenarioB] = useState<StepsScenarioInput>(() => createDefaultStepsScenarioB());

  const debouncedA = useDebouncedValue(scenarioA, 100);
  const debouncedB = useDebouncedValue(scenarioB, 100);

  const resultA = useMemo(() => calculateStepsCalories(debouncedA), [debouncedA]);
  const resultB = useMemo(() => calculateStepsCalories(debouncedB), [debouncedB]);

  const errorsA = useMemo(() => validateStepsScenario(scenarioA, c.errors), [scenarioA, c.errors]);
  const errorsB = useMemo(() => validateStepsScenario(scenarioB, c.errors), [scenarioB, c.errors]);

  const handleCopyAToB = () => setScenarioB({ ...scenarioA });
  const handleReset = () => {
    setScenarioA(createDefaultStepsScenarioA());
    setScenarioB(createDefaultStepsScenarioB());
  };

  const formatDist = (km: number, mi: number, unitSystem: UnitSystemId) =>
    unitSystem === "imperial"
      ? `${fmtNum(mi, locale, 2)} ${c.labels.unitMi}`
      : `${fmtNum(km, locale, 2)} ${c.labels.unitKm}`;

  const getCsvRows = (): CsvCell[][] => {
    const rows: CsvCell[][] = [
      [c.csv.sectionMeta, "steps-to-calories-distance-calculator", new Date().toISOString()],
      [],
      [c.csv.sectionInputs, c.csv.colValueA, c.csv.colValueB],
      [c.labels.steps, scenarioA.steps, scenarioB.steps],
      [c.labels.dailyGoal, scenarioA.dailyGoal, scenarioB.dailyGoal],
      [`${c.labels.weight} (${c.labels.unitKg})`, csvNum(scenarioA.weightKg, 1), csvNum(scenarioB.weightKg, 1)],
      [`${c.labels.height} (${c.labels.unitCm})`, csvNum(scenarioA.heightCm, 1), csvNum(scenarioB.heightCm, 1)],
      [c.labels.sex, c.sexLabels[scenarioA.sex], c.sexLabels[scenarioB.sex]],
      [c.labels.age, scenarioA.age, scenarioB.age],
      [c.labels.pace, c.paceLabels[scenarioA.pace], c.paceLabels[scenarioB.pace]],
      [c.labels.incline, c.inclineLabels[scenarioA.incline], c.inclineLabels[scenarioB.incline]],
      [],
      [c.csv.sectionSummary, c.csv.colValueA, c.csv.colValueB, c.csv.colDelta],
      [c.outputs.grossCalories, csvNum(resultA.grossKcal, 1), csvNum(resultB.grossKcal, 1), csvNum(resultB.grossKcal - resultA.grossKcal, 1)],
      [c.outputs.netCalories, csvNum(resultA.netKcal, 1), csvNum(resultB.netKcal, 1), csvNum(resultB.netKcal - resultA.netKcal, 1)],
      [`${c.outputs.distance} (km)`, csvNum(resultA.distanceKm, 3), csvNum(resultB.distanceKm, 3), csvNum(resultB.distanceKm - resultA.distanceKm, 3)],
      [`${c.outputs.distance} (mi)`, csvNum(resultA.distanceMi, 3), csvNum(resultB.distanceMi, 3), csvNum(resultB.distanceMi - resultA.distanceMi, 3)],
      [c.outputs.activeTime, csvNum(resultA.activeMinutes, 1), csvNum(resultB.activeMinutes, 1), csvNum(resultB.activeMinutes - resultA.activeMinutes, 1)],
      [c.outputs.strideLength, csvNum(resultA.strideMeters * 100, 1), csvNum(resultB.strideMeters * 100, 1), csvNum((resultB.strideMeters - resultA.strideMeters) * 100, 1)],
      [c.outputs.kcalPer1000, csvNum(resultA.kcalPer1000Steps, 2), csvNum(resultB.kcalPer1000Steps, 2), csvNum(resultB.kcalPer1000Steps - resultA.kcalPer1000Steps, 2)],
      [c.outputs.effectiveMet, csvNum(resultA.effectiveMet, 2), csvNum(resultB.effectiveMet, 2), csvNum(resultB.effectiveMet - resultA.effectiveMet, 2)],
      [c.outputs.weeklyProj, csvNum(resultA.weeklyNetKcal, 1), csvNum(resultB.weeklyNetKcal, 1), csvNum(resultB.weeklyNetKcal - resultA.weeklyNetKcal, 1)],
      [c.outputs.monthlyProj, csvNum(resultA.monthlyNetKcal, 1), csvNum(resultB.monthlyNetKcal, 1), csvNum(resultB.monthlyNetKcal - resultA.monthlyNetKcal, 1)],
      [c.outputs.yearlyProj, csvNum(resultA.yearlyNetKcal, 1), csvNum(resultB.yearlyNetKcal, 1), csvNum(resultB.yearlyNetKcal - resultA.yearlyNetKcal, 1)],
      [],
      [c.csv.sectionWeekly, c.csv.colDay, c.csv.colNetA, c.csv.colNetB],
    ];
    for (let i = 0; i < resultA.weeklySeries.length; i++) {
      rows.push([
        "",
        resultA.weeklySeries[i].day,
        csvNum(resultA.weeklySeries[i].cumulativeNetKcal, 1),
        csvNum(resultB.weeklySeries[i]?.cumulativeNetKcal ?? 0, 1),
      ]);
    }
    rows.push([]);
    rows.push([
      c.csv.sectionLadder,
      c.csv.colSteps,
      c.csv.colDistKmA,
      c.csv.colGrossA,
      c.csv.colNetA,
      c.csv.colGrossB,
      c.csv.colNetB,
    ]);
    const maxLen = Math.max(resultA.stepLadder.length, resultB.stepLadder.length);
    for (let i = 0; i < maxLen; i++) {
      const a = resultA.stepLadder[i];
      const b = resultB.stepLadder[i];
      if (!a && !b) continue;
      rows.push([
        "",
        a?.steps ?? b?.steps ?? 0,
        a ? csvNum(a.distanceKm, 2) : "",
        a ? csvNum(a.grossKcal, 1) : "",
        a ? csvNum(a.netKcal, 1) : "",
        b ? csvNum(b.grossKcal, 1) : "",
        b ? csvNum(b.netKcal, 1) : "",
      ]);
    }
    return rows;
  };

  const renderScenarioEditor = (
    target: "A" | "B",
    state: StepsScenarioInput,
    setState: React.Dispatch<React.SetStateAction<StepsScenarioInput>>,
    errs: Record<string, string>
  ) => {
    const idPrefix = `steps-${target.toLowerCase()}`;
    const isImp = state.unitSystem === "imperial";
    const totalInches = cmToInches(state.heightCm);
    const feet = Math.floor(totalInches / 12);
    const inches = Math.round(totalInches - feet * 12);

    return (
      <div className="space-y-4">
        {/* Step presets */}
        <div className="space-y-2">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <NumberField
              id={`${idPrefix}-steps`}
              label={c.labels.steps}
              value={Number.isFinite(state.steps) ? String(state.steps) : ""}
              onChange={(v) => setState((prev) => ({ ...prev, steps: v === "" ? NaN : Number(v) }))}
              min={STEPS_LIMITS.minSteps}
              max={STEPS_LIMITS.maxSteps}
              step="500"
              error={errs.steps}
            />
            <NumberField
              id={`${idPrefix}-goal`}
              label={c.labels.dailyGoal}
              value={Number.isFinite(state.dailyGoal) ? String(state.dailyGoal) : ""}
              onChange={(v) => setState((prev) => ({ ...prev, dailyGoal: v === "" ? NaN : Number(v) }))}
              min={STEPS_LIMITS.minGoal}
              max={STEPS_LIMITS.maxGoal}
              step="500"
              error={errs.dailyGoal}
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {STEP_PRESETS.map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => setState((prev) => ({ ...prev, steps: sp }))}
                className={`rounded-md px-2.5 py-1 text-[11px] font-semibold tabular-nums transition-colors ${
                  state.steps === sp
                    ? "bg-amber-500 text-slate-950"
                    : "border border-slate-300 bg-white text-slate-700 hover:border-amber-400 dark:border-slate-700 dark:bg-[#0d1924] dark:text-slate-200"
                }`}
              >
                <bdi dir="ltr">{fmtNum(sp, locale, 0)}</bdi>
              </button>
            ))}
          </div>
        </div>

        {/* Unit System */}
        <SegmentedControl<UnitSystemId>
          options={[
            { value: "metric", label: c.labels.unitMetric },
            { value: "imperial", label: c.labels.unitImperial },
          ]}
          value={state.unitSystem}
          onChange={(u) => setState((prev) => ({ ...prev, unitSystem: u }))}
          ariaLabel={c.labels.unitMetric}
          compact
        />

        {/* Weight, Height, Sex, Age */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <NumberField
            id={`${idPrefix}-weight`}
            label={c.labels.weight}
            value={
              Number.isFinite(state.weightKg)
                ? String(Math.round((isImp ? kgToLb(state.weightKg) : state.weightKg) * 10) / 10)
                : ""
            }
            onChange={(v) =>
              setState((prev) => ({
                ...prev,
                weightKg: v === "" ? NaN : isImp ? lbToKg(Number(v)) : Number(v),
              }))
            }
            suffix={isImp ? c.labels.unitLb : c.labels.unitKg}
            step="0.5"
            error={errs.weight}
          />

          {!isImp ? (
            <NumberField
              id={`${idPrefix}-height`}
              label={c.labels.height}
              value={Number.isFinite(state.heightCm) ? String(Math.round(state.heightCm * 10) / 10) : ""}
              onChange={(v) => setState((prev) => ({ ...prev, heightCm: v === "" ? NaN : Number(v) }))}
              suffix={c.labels.unitCm}
              step="1"
              error={errs.height}
            />
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <NumberField
                id={`${idPrefix}-height-ft`}
                label={c.labels.heightFt}
                value={Number.isFinite(feet) ? String(feet) : ""}
                onChange={(v) => {
                  const newFt = Number(v) || 0;
                  setState((prev) => ({ ...prev, heightCm: inchesToCm(newFt * 12 + inches) }));
                }}
                min={3}
                max={8}
                step="1"
                error={errs.height}
              />
              <NumberField
                id={`${idPrefix}-height-in`}
                label={c.labels.heightIn}
                value={Number.isFinite(inches) ? String(inches) : ""}
                onChange={(v) => {
                  const newIn = Number(v) || 0;
                  setState((prev) => ({ ...prev, heightCm: inchesToCm(feet * 12 + newIn) }));
                }}
                min={0}
                max={11}
                step="1"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor={`${idPrefix}-sex`} className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
              {c.labels.sex}
            </label>
            <select
              id={`${idPrefix}-sex`}
              value={state.sex}
              onChange={(e) => setState((prev) => ({ ...prev, sex: e.target.value as SexFactorId }))}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
            >
              {(["unspecified", "male", "female"] as SexFactorId[]).map((sx) => (
                <option key={sx} value={sx}>
                  {c.sexLabels[sx]}
                </option>
              ))}
            </select>
          </div>

          <NumberField
            id={`${idPrefix}-age`}
            label={c.labels.age}
            value={Number.isFinite(state.age) ? String(state.age) : ""}
            onChange={(v) => setState((prev) => ({ ...prev, age: v === "" ? NaN : Number(v) }))}
            min={STEPS_LIMITS.minAge}
            max={STEPS_LIMITS.maxAge}
            step="1"
            error={errs.age}
          />
        </div>

        {/* Pace & Incline */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor={`${idPrefix}-pace`} className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
              {c.labels.pace}
            </label>
            <select
              id={`${idPrefix}-pace`}
              value={state.pace}
              onChange={(e) => setState((prev) => ({ ...prev, pace: e.target.value as WalkingPaceId }))}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
            >
              {(["slow", "average", "brisk", "custom"] as WalkingPaceId[]).map((p) => (
                <option key={p} value={p}>
                  {c.paceLabels[p]}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor={`${idPrefix}-incline`} className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
              {c.labels.incline}
            </label>
            <select
              id={`${idPrefix}-incline`}
              value={state.incline}
              onChange={(e) => setState((prev) => ({ ...prev, incline: e.target.value as InclineId }))}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
            >
              {(["flat", "lightHill"] as InclineId[]).map((inc) => (
                <option key={inc} value={inc}>
                  {c.inclineLabels[inc]}
                </option>
              ))}
            </select>
          </div>
        </div>

        {state.pace === "custom" && (
          <NumberField
            id={`${idPrefix}-speed`}
            label={c.labels.customSpeed}
            value={
              Number.isFinite(state.customSpeedKmh)
                ? String(Math.round((isImp ? kmhToMph(state.customSpeedKmh) : state.customSpeedKmh) * 100) / 100)
                : ""
            }
            onChange={(v) =>
              setState((prev) => ({
                ...prev,
                customSpeedKmh: v === "" ? NaN : isImp ? mphToKmh(Number(v)) : Number(v),
              }))
            }
            suffix={isImp ? c.labels.unitMph : c.labels.unitKmh}
            step="0.1"
            error={errs.speed}
          />
        )}

        {/* Custom stride override */}
        <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#08111a]/60">
          <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
            <input
              type="checkbox"
              checked={state.customStrideEnabled}
              onChange={(e) => setState((prev) => ({ ...prev, customStrideEnabled: e.target.checked }))}
              className="h-4 w-4 rounded accent-amber-500"
            />
            <span>{c.labels.strideOverride}</span>
          </label>
          {state.customStrideEnabled && (
            <NumberField
              id={`${idPrefix}-stride`}
              label={c.labels.customStride}
              value={
                Number.isFinite(state.customStrideCm)
                  ? String(Math.round((isImp ? cmToInches(state.customStrideCm) : state.customStrideCm) * 10) / 10)
                  : ""
              }
              onChange={(v) =>
                setState((prev) => ({
                  ...prev,
                  customStrideCm: v === "" ? NaN : isImp ? inchesToCm(Number(v)) : Number(v),
                }))
              }
              suffix={isImp ? c.labels.unitIn : c.labels.unitCm}
              step="0.5"
              error={errs.stride}
            />
          )}
          <p className="text-[11px] leading-snug text-slate-500 dark:text-slate-400">{c.formulaNote}</p>
        </div>
      </div>
    );
  };

  const ladderSeries = useMemo(() => {
    const out = [
      {
        id: "A",
        label: c.shared.aLabel,
        color: "#f59e0b",
        fillColor: "#f59e0b",
        points: resultA.stepLadder.map((pt) => ({ x: pt.steps, y: pt.grossKcal })),
      },
    ];
    if (mode === "compare") {
      out.push({
        id: "B",
        label: c.shared.bLabel,
        color: "#0ea5e9",
        fillColor: "#0ea5e9",
        points: resultB.stepLadder.map((pt) => ({ x: pt.steps, y: pt.grossKcal })),
      });
    }
    return out.map((s) => (s.id === "B" ? { ...s, dashed: true } : s));
  }, [mode, resultA.stepLadder, resultB.stepLadder, c.shared.aLabel, c.shared.bLabel]);

  const weeklyBars = useMemo(
    () =>
      resultA.weeklySeries.map((pt, i) => ({
        label: `${c.charts.dayPrefix}${pt.day}`,
        valueA: pt.cumulativeNetKcal,
        valueB: mode === "compare" ? resultB.weeklySeries[i]?.cumulativeNetKcal : undefined,
      })),
    [mode, resultA.weeklySeries, resultB.weeklySeries, c.charts.dayPrefix]
  );

  const deltaRows: DeltaRow[] = useMemo(
    () => [
      {
        key: "steps",
        label: c.labels.steps,
        displayA: fmtNum(resultA.steps, locale, 0),
        displayB: fmtNum(resultB.steps, locale, 0),
        valueA: resultA.steps,
        valueB: resultB.steps,
        formatDelta: (d) => fmtNum(d, locale, 0),
        betterWhen: "higher",
      },
      {
        key: "gross",
        label: c.outputs.grossCalories,
        displayA: `${fmtNum(resultA.grossKcal, locale, 0)} ${c.labels.unitKcal}`,
        displayB: `${fmtNum(resultB.grossKcal, locale, 0)} ${c.labels.unitKcal}`,
        valueA: resultA.grossKcal,
        valueB: resultB.grossKcal,
        formatDelta: (d) => `${fmtNum(d, locale, 0)} ${c.labels.unitKcal}`,
        betterWhen: "higher",
      },
      {
        key: "net",
        label: c.outputs.netCalories,
        displayA: `${fmtNum(resultA.netKcal, locale, 0)} ${c.labels.unitKcal}`,
        displayB: `${fmtNum(resultB.netKcal, locale, 0)} ${c.labels.unitKcal}`,
        valueA: resultA.netKcal,
        valueB: resultB.netKcal,
        formatDelta: (d) => `${fmtNum(d, locale, 0)} ${c.labels.unitKcal}`,
        betterWhen: "higher",
      },
      {
        key: "dist",
        label: c.outputs.distance,
        displayA: formatDist(resultA.distanceKm, resultA.distanceMi, scenarioA.unitSystem),
        displayB: formatDist(resultB.distanceKm, resultB.distanceMi, scenarioA.unitSystem),
        valueA: scenarioA.unitSystem === "imperial" ? resultA.distanceMi : resultA.distanceKm,
        valueB: scenarioA.unitSystem === "imperial" ? resultB.distanceMi : resultB.distanceKm,
        formatDelta: (d) =>
          `${fmtNum(d, locale, 2)} ${scenarioA.unitSystem === "imperial" ? c.labels.unitMi : c.labels.unitKm}`,
        betterWhen: "higher",
      },
      {
        key: "yearly",
        label: c.outputs.yearlyProj,
        displayA: `${fmtNum(resultA.yearlyNetKcal, locale, 0)} ${c.labels.unitKcal}`,
        displayB: `${fmtNum(resultB.yearlyNetKcal, locale, 0)} ${c.labels.unitKcal}`,
        valueA: resultA.yearlyNetKcal,
        valueB: resultB.yearlyNetKcal,
        formatDelta: (d) => `${fmtNum(d, locale, 0)} ${c.labels.unitKcal}`,
        betterWhen: "higher",
      },
    ],
    [resultA, resultB, scenarioA.unitSystem, locale, c]
  );

  const isImpA = scenarioA.unitSystem === "imperial";

  const resultsPanel = (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <ResultCard
          label={c.outputs.grossCalories}
          value={`${fmtNum(resultA.grossKcal, locale, 0)} ${c.labels.unitKcal}`}
          subtext={`${c.outputs.netCalories}: ${fmtNum(resultA.netKcal, locale, 0)} ${c.labels.unitKcal}`}
          highlight
          tone="amber"
        />
        <ResultCard
          label={c.outputs.distance}
          value={formatDist(resultA.distanceKm, resultA.distanceMi, scenarioA.unitSystem)}
          subtext={`${c.outputs.strideLength}: ${
            isImpA
              ? `${fmtNum(resultA.strideInches, locale, 1)} ${c.labels.unitIn}`
              : `${fmtNum(resultA.strideMeters * 100, locale, 1)} ${c.labels.unitCm}`
          }`}
          tone="sky"
        />
        <ResultCard
          label={c.outputs.activeTime}
          value={`${fmtNum(resultA.activeMinutes, locale, 0)} ${c.labels.unitMin}`}
          subtext={`${fmtNum(resultA.timeHours, locale, 2)} ${c.labels.unitHrs} · ${c.outputs.effectiveMet}: ${fmtNum(resultA.effectiveMet, locale, 1)}`}
          tone="emerald"
        />
        <ResultCard
          label={c.outputs.kcalPer1000}
          value={`${fmtNum(resultA.kcalPer1000Steps, locale, 1)} ${c.labels.unitKcal}`}
          subtext={`${fmtNum(resultA.netKcalPer1000Steps, locale, 1)} net / 1k`}
        />
      </div>

      {/* Daily goal progress bar */}
      <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#08111a]/75">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-700 dark:text-slate-200">{c.outputs.goalProgress}</span>
          <bdi dir="ltr" className={`font-bold tabular-nums ${resultA.goalProgressPct >= 100 ? "text-emerald-700 dark:text-emerald-300" : "text-amber-700 dark:text-amber-300"}`}>
            {`${fmtNum(resultA.goalProgressPct, locale, 0)}%${resultA.goalProgressPct >= 100 ? ` · ${c.outputs.goalReached}` : ""}`}
          </bdi>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
          <div
            className={`h-full transition-all duration-300 ${resultA.goalProgressPct >= 100 ? "bg-emerald-500" : "bg-amber-500"}`}
            style={{ width: `${Math.min(100, Math.max(0, resultA.goalProgressPct))}%` }}
          />
        </div>
      </div>

      {/* Weekly / Monthly / Yearly projections */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {[
          {
            label: c.outputs.weeklyProj,
            net: resultA.weeklyNetKcal,
            fatKg: resultA.weeklyFatLossKg,
            fatLb: resultA.weeklyFatLossLb,
          },
          {
            label: c.outputs.monthlyProj,
            net: resultA.monthlyNetKcal,
            fatKg: resultA.monthlyFatLossKg,
            fatLb: resultA.monthlyFatLossLb,
          },
          {
            label: c.outputs.yearlyProj,
            net: resultA.yearlyNetKcal,
            fatKg: resultA.yearlyFatLossKg,
            fatLb: resultA.yearlyFatLossLb,
          },
        ].map((p) => (
          <div
            key={p.label}
            className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#08111a]/75"
          >
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{p.label}</div>
            <div className="mt-0.5 text-sm font-bold text-slate-900 tabular-nums dark:text-white">
              <bdi dir="ltr">{`${fmtNum(p.net, locale, 0)} ${c.labels.unitKcal}`}</bdi>
            </div>
            <div className="mt-0.5 text-[10px] text-emerald-700 tabular-nums dark:text-emerald-300">
              {c.outputs.fatLossEquiv}:{" "}
              <bdi dir="ltr">
                {isImpA
                  ? `${fmtNum(p.fatLb, locale, 2)} ${c.labels.unitLb}`
                  : `${fmtNum(p.fatKg, locale, 2)} ${c.labels.unitKg}`}
              </bdi>
            </div>
          </div>
        ))}
      </div>

      {/* Live step ladder chart */}
      <LiveLineChart
        title={c.charts.ladderTitle}
        ariaLabel={c.charts.ladderAria}
        series={ladderSeries}
        xLabel={c.charts.ladderX}
        yLabel={c.charts.ladderY}
        xFormat={(x) => `${Math.round(x / 1000)}k`}
        yFormat={(y) => `${Math.round(y)}`}
        referenceVLines={[{ x: resultA.dailyGoal, label: `${fmtNum(resultA.dailyGoal, locale, 0)}`, color: "#10b981" }]}
        markers={[{ x: resultA.steps, y: resultA.grossKcal, color: "#f59e0b", label: `${fmtNum(resultA.steps, locale, 0)}` }]}
        emptyLabel={c.charts.emptyChart}
      />

      {/* Cumulative 7-day net calorie bar chart */}
      <LiveBarChart
        title={c.charts.weeklyTitle}
        ariaLabel={c.charts.weeklyAria}
        items={weeklyBars}
        labelA={c.shared.aLabel}
        labelB={mode === "compare" ? c.shared.bLabel : undefined}
        colorA="#f59e0b"
        colorB="#0ea5e9"
        yFormat={(v) => `${Math.round(v)}`}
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
            slug="steps-to-calories-distance-calculator"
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
                  <div className="flex justify-between"><span>{c.labels.steps}</span><bdi dir="ltr" className="font-bold tabular-nums">{fmtNum(resultA.steps, locale, 0)}</bdi></div>
                  <div className="flex justify-between"><span>{c.outputs.grossCalories}</span><bdi dir="ltr" className="font-bold tabular-nums">{fmtNum(resultA.grossKcal, locale, 0)} {c.labels.unitKcal}</bdi></div>
                  <div className="flex justify-between"><span>{c.outputs.netCalories}</span><bdi dir="ltr" className="font-bold tabular-nums">{fmtNum(resultA.netKcal, locale, 0)} {c.labels.unitKcal}</bdi></div>
                  <div className="flex justify-between"><span>{c.outputs.distance}</span><bdi dir="ltr" className="font-bold tabular-nums">{formatDist(resultA.distanceKm, resultA.distanceMi, scenarioA.unitSystem)}</bdi></div>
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
