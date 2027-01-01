"use client";

import React from "react";
import type { LocaleCode } from "@/i18n/translations";
import { renderRtlBidi } from "@/lib/bidi";
import { MACRO_PRESETS } from "../engine/constants";
import { parseLocalizedNumber } from "../engine/digits";
import type {
  CyclingSplit,
  HydrationResult,
  MacroPresetId,
  MacroTargets,
  TdeeProfileInput,
} from "../engine/types";
import type { TdeeLocaleBundle } from "../i18n/types";
import { formatKcalValue } from "../charts/svg";

const fieldCls =
  "mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 shadow-sm focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-100";

export function MacroPanel({
  input,
  macros,
  cycling,
  hydration,
  onChange,
  locale,
  copy,
}: {
  input: TdeeProfileInput;
  macros: MacroTargets;
  cycling: CyclingSplit;
  hydration: HydrationResult;
  onChange: (patch: Partial<TdeeProfileInput>) => void;
  locale: LocaleCode;
  copy: TdeeLocaleBundle;
}) {
  const mCfg = input.macros;

  const updateMacros = (patch: Partial<typeof mCfg>) => {
    onChange({ macros: { ...mCfg, ...patch } });
  };

  const applyPreset = (preset: MacroPresetId) => {
    if (preset === "custom") {
      updateMacros({ preset: "custom" });
    } else {
      const p = MACRO_PRESETS[preset];
      updateMacros({
        preset,
        proteinPct: p.proteinPct,
        carbPct: p.carbPct,
        fatPct: p.fatPct,
      });
    }
  };

  return (
    <div className="space-y-4">
      {/* Macros & Protein Anchor Card */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0d1924]">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white">
          {renderRtlBidi(copy.macrosHeading)}
        </h2>

        <div className="flex flex-wrap gap-2">
          {(
            ["balanced", "highProtein", "athletic", "lowerCarb", "custom"] as MacroPresetId[]
          ).map((pid) => (
            <button
              key={pid}
              type="button"
              onClick={() => applyPreset(pid)}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                mCfg.preset === pid
                  ? "bg-amber-500 text-slate-950"
                  : "border border-slate-200 bg-slate-50 text-slate-700 hover:border-amber-400 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-300"
              }`}
            >
              {renderRtlBidi(copy.macroPresets[pid])}
            </button>
          ))}
        </div>

        {/* Custom % sliders */}
        <div className="grid grid-cols-3 gap-2 text-xs">
          <label className="font-semibold">
            {renderRtlBidi(copy.proteinPctLabel)}
            <input
              type="text"
              inputMode="numeric"
              dir="ltr"
              value={mCfg.proteinPct}
              onChange={(e) =>
                updateMacros({
                  preset: "custom",
                  proteinPct: Math.max(5, Math.min(70, parseLocalizedNumber(e.target.value, 30))),
                })
              }
              className={fieldCls}
            />
          </label>
          <label className="font-semibold">
            {renderRtlBidi(copy.carbPctLabel)}
            <input
              type="text"
              inputMode="numeric"
              dir="ltr"
              value={mCfg.carbPct}
              onChange={(e) =>
                updateMacros({
                  preset: "custom",
                  carbPct: Math.max(0, Math.min(80, parseLocalizedNumber(e.target.value, 40))),
                })
              }
              className={fieldCls}
            />
          </label>
          <label className="font-semibold">
            {renderRtlBidi(copy.fatPctLabel)}
            <input
              type="text"
              inputMode="numeric"
              dir="ltr"
              value={mCfg.fatPct}
              onChange={(e) =>
                updateMacros({
                  preset: "custom",
                  fatPct: Math.max(10, Math.min(75, parseLocalizedNumber(e.target.value, 30))),
                })
              }
              className={fieldCls}
            />
          </label>
        </div>

        {/* Protein Anchor Controls */}
        <div className="space-y-2 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 text-xs dark:border-slate-800 dark:bg-[#08111a]">
          <label className="flex items-center gap-2 font-semibold">
            <input
              type="checkbox"
              checked={mCfg.useProteinAnchor}
              onChange={(e) => updateMacros({ useProteinAnchor: e.target.checked })}
              className="h-4 w-4 accent-amber-500"
            />
            <span>{renderRtlBidi(copy.useProteinAnchorLabel)}</span>
          </label>

          {mCfg.useProteinAnchor && (
            <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
              <label className="block font-semibold">
                {renderRtlBidi(copy.proteinPerKgLabel)}:{" "}
                <bdi dir="ltr">{mCfg.proteinGramsPerKg.toFixed(1)} g/kg</bdi>
                <input
                  type="range"
                  min={1.0}
                  max={3.0}
                  step={0.1}
                  value={mCfg.proteinGramsPerKg}
                  onChange={(e) =>
                    updateMacros({ proteinGramsPerKg: Number(e.target.value) })
                  }
                  className="mt-1.5 w-full accent-amber-500"
                />
              </label>

              <label className="block font-semibold">
                {renderRtlBidi(copy.fatFloorLabel)}:{" "}
                <bdi dir="ltr">{mCfg.fatFloorGramsPerKg.toFixed(2)} g/kg</bdi>
                <input
                  type="range"
                  min={0.4}
                  max={1.2}
                  step={0.05}
                  value={mCfg.fatFloorGramsPerKg}
                  onChange={(e) =>
                    updateMacros({ fatFloorGramsPerKg: Number(e.target.value) })
                  }
                  className="mt-1.5 w-full accent-amber-500"
                />
              </label>

              <label className="flex items-center gap-2 sm:col-span-2">
                <input
                  type="checkbox"
                  checked={mCfg.anchorToLeanMass}
                  onChange={(e) => updateMacros({ anchorToLeanMass: e.target.checked })}
                  className="h-4 w-4 accent-amber-500"
                />
                <span>{renderRtlBidi(copy.anchorLeanLabel)}</span>
              </label>
            </div>
          )}

          {macros.carbConflict && (
            <div
              role="alert"
              className="rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 font-semibold text-rose-900 dark:border-rose-700/60 dark:bg-rose-950/50 dark:text-rose-200"
            >
              ▲ {renderRtlBidi(copy.carbConflictAlert)}
            </div>
          )}
        </div>

        {/* Training/Rest Day Carb Cycling & Meal Timing */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="block text-xs font-semibold">
            {renderRtlBidi(copy.cyclingBoostLabel)}:{" "}
            <bdi dir="ltr" className="text-amber-600 dark:text-amber-300">
              +{mCfg.trainingDayCalorieBoostPct}%
            </bdi>
            <input
              type="range"
              min={0}
              max={30}
              step={5}
              value={mCfg.trainingDayCalorieBoostPct}
              onChange={(e) =>
                updateMacros({ trainingDayCalorieBoostPct: Number(e.target.value) })
              }
              className="mt-2 w-full accent-amber-500"
            />
          </label>

          <label className="block text-xs font-semibold">
            {renderRtlBidi(copy.mealsPerDayLabel)}
            <select
              value={mCfg.mealsPerDay}
              onChange={(e) =>
                updateMacros({ mealsPerDay: Number(e.target.value) as 3 | 4 | 5 })
              }
              className={fieldCls}
            >
              <option value={3}>3</option>
              <option value={4}>4</option>
              <option value={5}>5</option>
            </select>
          </label>
        </div>

        {/* Cycling Summary */}
        <div className="grid grid-cols-3 gap-2 text-xs">
          <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-2.5 dark:border-slate-800 dark:bg-[#08111a]">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {renderRtlBidi(copy.cyclingTrainDay)} (<bdi dir="ltr">{cycling.trainingDaysPerWeek}d</bdi>)
            </div>
            <div className="font-bold text-slate-900 dark:text-white">
              <bdi dir="ltr">{formatKcalValue(cycling.trainingDayKcal, locale)} kcal</bdi>
            </div>
            <div className="text-[11px] text-amber-700 dark:text-amber-300">
              <bdi dir="ltr">{Math.round(cycling.trainingDayMacros.carbsG)}g C</bdi>
            </div>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-2.5 dark:border-slate-800 dark:bg-[#08111a]">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {renderRtlBidi(copy.cyclingRestDay)} (<bdi dir="ltr">{cycling.restDaysPerWeek}d</bdi>)
            </div>
            <div className="font-bold text-slate-900 dark:text-white">
              <bdi dir="ltr">{formatKcalValue(cycling.restDayKcal, locale)} kcal</bdi>
            </div>
            <div className="text-[11px] text-teal-700 dark:text-teal-300">
              <bdi dir="ltr">{Math.round(cycling.restDayMacros.carbsG)}g C</bdi>
            </div>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-2.5 dark:border-slate-800 dark:bg-[#08111a]">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {renderRtlBidi(copy.cyclingWeeklyAvg)}
            </div>
            <div className="font-bold text-slate-900 dark:text-white">
              <bdi dir="ltr">{formatKcalValue(cycling.weeklyAverageKcal, locale)} kcal</bdi>
            </div>
            <div className="text-[11px] text-slate-500">
              <bdi dir="ltr">{Math.round(macros.fiberG)} g</bdi>{" "}
              <span>{renderRtlBidi(copy.kpiFiber)}</span>
            </div>
          </div>
        </div>

        {/* Meal Timing Readout */}
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 text-xs dark:border-slate-800 dark:bg-[#08111a]">
          <div className="mb-1.5 font-bold text-slate-800 dark:text-slate-200">
            {renderRtlBidi(copy.mealTimingTitle)}
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <span className="text-slate-500 dark:text-slate-400">
                {renderRtlBidi(copy.mealPre)}:{" "}
              </span>
              <bdi dir="ltr" className="font-semibold">
                {Math.round(macros.perMeal.proteinPerMealG)}P /{" "}
                {Math.round(macros.perMeal.carbsPreWorkoutG)}C
              </bdi>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400">
                {renderRtlBidi(copy.mealPost)}:{" "}
              </span>
              <bdi dir="ltr" className="font-semibold">
                {Math.round(macros.perMeal.proteinPerMealG)}P /{" "}
                {Math.round(macros.perMeal.carbsPostWorkoutG)}C
              </bdi>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400">
                {renderRtlBidi(copy.mealOther)}:{" "}
              </span>
              <bdi dir="ltr" className="font-semibold">
                {Math.round(macros.perMeal.proteinPerMealG)}P /{" "}
                {Math.round(macros.perMeal.carbsOtherMealG)}C
              </bdi>
            </div>
          </div>
        </div>
      </div>

      {/* Hydration & Creatine Card */}
      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0d1924]">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white">
          {renderRtlBidi(copy.hydrationHeading)}
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="block text-xs font-semibold">
            {renderRtlBidi(copy.sweatRateLabel)}:{" "}
            <bdi dir="ltr">{input.hydration.sweatRateLPerHr.toFixed(1)} L/h</bdi>
            <input
              type="range"
              min={0.3}
              max={2.0}
              step={0.1}
              value={input.hydration.sweatRateLPerHr}
              onChange={(e) =>
                onChange({
                  hydration: {
                    ...input.hydration,
                    sweatRateLPerHr: Number(e.target.value),
                  },
                })
              }
              className="mt-2 w-full accent-sky-500"
            />
          </label>
          <label className="flex items-center gap-2 pt-3 text-xs font-semibold">
            <input
              type="checkbox"
              checked={input.hydration.hotClimate}
              onChange={(e) =>
                onChange({
                  hydration: { ...input.hydration, hotClimate: e.target.checked },
                })
              }
              className="h-4 w-4 accent-sky-500"
            />
            <span>{renderRtlBidi(copy.hotClimateLabel)}</span>
          </label>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
          <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-[#08111a]">
            <div className="text-[11px] text-slate-500">{renderRtlBidi(copy.hydrationBaseline)}</div>
            <div className="font-bold">
              <bdi dir="ltr">{hydration.baselineMl} ml</bdi>
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-[#08111a]">
            <div className="text-[11px] text-slate-500">{renderRtlBidi(copy.hydrationExercise)}</div>
            <div className="font-bold">
              <bdi dir="ltr">+{hydration.exerciseMl} ml</bdi>
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-[#08111a]">
            <div className="text-[11px] text-slate-500">{renderRtlBidi(copy.hydrationClimate)}</div>
            <div className="font-bold">
              <bdi dir="ltr">+{hydration.climateMl} ml</bdi>
            </div>
          </div>
          <div className="rounded-xl border border-sky-300/60 bg-sky-50/70 p-2.5 dark:border-sky-700/50 dark:bg-sky-950/30">
            <div className="text-[11px] text-sky-800 dark:text-sky-300">
              {renderRtlBidi(copy.hydrationTotal)}
            </div>
            <div className="font-extrabold text-sky-950 dark:text-white">
              <bdi dir="ltr">
                {hydration.totalLiters} L ({hydration.totalOz} oz)
              </bdi>
            </div>
          </div>
        </div>

        <p className="text-[11px] text-slate-600 dark:text-slate-400">
          {renderRtlBidi(
            copy.sodiumNote
              .replace("{low}", String(hydration.sodiumContextMgLow))
              .replace("{high}", String(hydration.sodiumContextMgHigh))
          )}
        </p>

        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 text-xs dark:border-slate-800 dark:bg-[#08111a]">
          <div className="font-bold text-slate-900 dark:text-white">
            {renderRtlBidi(copy.creatineTitle)}
          </div>
          <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-300">
            {renderRtlBidi(
              copy.creatineDesc
                .replace("{low}", String(macros.creatine.maintenanceGramsLow))
                .replace("{high}", String(macros.creatine.maintenanceGramsHigh))
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
