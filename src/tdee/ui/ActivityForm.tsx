"use client";

import React, { useState } from "react";
import { LOCALES, type LocaleCode } from "@/i18n/translations";
import { isolateBidiPlainText, renderRtlBidi } from "@/lib/bidi";
import { EXERCISE_LIBRARY_PRESETS } from "../engine/constants";
import { parseLocalizedNumber } from "../engine/digits";
import { calibrateTdeeFromLog } from "../engine/tdee";
import { kgToLb, lbToKg } from "../engine/units";
import type { ExerciseEntry, OccupationLevel, TdeeProfileInput } from "../engine/types";
import type { TdeeLocaleBundle } from "../i18n/types";
import { formatKcalValue, massUnitLabel } from "../charts/svg";

const fieldCls =
  "mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 shadow-sm focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-100";

export function ActivityForm({
  input,
  onChange,
  locale,
  copy,
}: {
  input: TdeeProfileInput;
  onChange: (patch: Partial<TdeeProfileInput>) => void;
  locale: LocaleCode;
  copy: TdeeLocaleBundle;
}) {
  const [calIntake, setCalIntake] = useState("2200");
  const [calStartW, setCalStartW] = useState(
    input.unitSystem === "imperial"
      ? kgToLb(input.weightKg).toFixed(1)
      : input.weightKg.toFixed(1)
  );
  const [calEndW, setCalEndW] = useState(
    input.unitSystem === "imperial"
      ? kgToLb(input.weightKg - 1.2).toFixed(1)
      : (input.weightKg - 1.2).toFixed(1)
  );
  const [calDays, setCalDays] = useState("21");

  const unit = massUnitLabel(input.unitSystem);
  const isImp = input.unitSystem === "imperial";
  const isRtl = LOCALES[locale].dir === "rtl";

  const calStartKg = isImp
    ? lbToKg(parseLocalizedNumber(calStartW, 176))
    : parseLocalizedNumber(calStartW, input.weightKg);
  const calEndKg = isImp
    ? lbToKg(parseLocalizedNumber(calEndW, 173))
    : parseLocalizedNumber(calEndW, input.weightKg - 1);

  const calibrated = calibrateTdeeFromLog({
    loggedAvgDailyIntakeKcal: parseLocalizedNumber(calIntake, 2200),
    startWeightKg: calStartKg,
    endWeightKg: calEndKg,
    elapsedDays: Math.max(1, parseLocalizedNumber(calDays, 21)),
  });

  const addExercise = () => {
    const preset = EXERCISE_LIBRARY_PRESETS[input.exercises.length % EXERCISE_LIBRARY_PRESETS.length];
    const next: ExerciseEntry = {
      id: `ex-${Date.now()}-${input.exercises.length}`,
      labelKey: preset.key,
      met: preset.met,
      minutesPerSession: preset.defaultMinutes,
      sessionsPerWeek: preset.defaultSessions,
      isResistance: preset.isResistance,
    };
    onChange({ exercises: [...input.exercises, next] });
  };

  const updateExercise = (id: string, patch: Partial<ExerciseEntry>) => {
    onChange({
      exercises: input.exercises.map((ex) => (ex.id === id ? { ...ex, ...patch } : ex)),
    });
  };

  const removeExercise = (id: string) => {
    onChange({ exercises: input.exercises.filter((ex) => ex.id !== id) });
  };

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0d1924]">
      <h2 className="text-sm font-bold text-slate-900 dark:text-white">
        {renderRtlBidi(copy.activityHeading)}
      </h2>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
          {renderRtlBidi(copy.occupationLabel)}
          <select
            value={input.occupation}
            onChange={(e) => onChange({ occupation: e.target.value as OccupationLevel })}
            className={fieldCls}
          >
            {(["desk", "light", "moderate", "heavy"] as OccupationLevel[]).map((occ) => (
              <option key={occ} value={occ}>
                {isolateBidiPlainText(copy.occupations[occ])}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
          {renderRtlBidi(copy.dailyStepsLabel)}:{" "}
          <bdi dir="ltr" className="font-bold text-amber-600 dark:text-amber-300">
            {input.dailySteps.toLocaleString(locale)}
          </bdi>
          <input
            type="range"
            min={1000}
            max={25000}
            step={500}
            value={input.dailySteps}
            onChange={(e) => onChange({ dailySteps: Number(e.target.value) })}
            className="mt-2.5 w-full accent-amber-500"
          />
        </label>
      </div>

      {/* Weekly Exercise Builder */}
      <div className="space-y-2.5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#08111a]">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
            {renderRtlBidi(copy.exercisesHeading)}
          </span>
          <button
            type="button"
            onClick={addExercise}
            className="rounded-lg bg-teal-600 px-2.5 py-1 text-xs font-bold text-white hover:bg-teal-500"
          >
            {renderRtlBidi(copy.addExerciseBtn)}
          </button>
        </div>

        <div className="space-y-2">
          {input.exercises.map((ex) => (
            <div
              key={ex.id}
              className="grid grid-cols-2 gap-2 rounded-lg border border-slate-200 bg-white p-2.5 text-xs dark:border-slate-700/80 dark:bg-[#0d1924] sm:grid-cols-6 sm:items-end"
            >
              <label className="col-span-2 block font-semibold text-slate-700 dark:text-slate-300">
                {renderRtlBidi(copy.exerciseTypeLabel)}
                <select
                  value={ex.labelKey}
                  onChange={(e) => {
                    const p = EXERCISE_LIBRARY_PRESETS.find((pr) => pr.key === e.target.value);
                    updateExercise(ex.id, {
                      labelKey: e.target.value,
                      met: p?.met ?? ex.met,
                      isResistance: p?.isResistance ?? ex.isResistance,
                    });
                  }}
                  className={fieldCls}
                >
                  {EXERCISE_LIBRARY_PRESETS.map((p) => (
                    <option key={p.key} value={p.key}>
                      {isolateBidiPlainText(copy.exercisePresets[p.key] ?? p.key)}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block font-semibold text-slate-700 dark:text-slate-300">
                {renderRtlBidi(copy.exerciseMetLabel, isRtl)}
                <input
                  type="text"
                  inputMode="decimal"
                  dir="ltr"
                  value={ex.met}
                  onChange={(e) =>
                    updateExercise(ex.id, {
                      met: Math.max(1, parseLocalizedNumber(e.target.value, ex.met)),
                    })
                  }
                  className={fieldCls}
                />
              </label>

              <label className="block font-semibold text-slate-700 dark:text-slate-300">
                {copy.exerciseMinLabel}
                <input
                  type="text"
                  inputMode="numeric"
                  dir="ltr"
                  value={ex.minutesPerSession}
                  onChange={(e) =>
                    updateExercise(ex.id, {
                      minutesPerSession: Math.max(
                        0,
                        parseLocalizedNumber(e.target.value, ex.minutesPerSession)
                      ),
                    })
                  }
                  className={fieldCls}
                />
              </label>

              <label className="block font-semibold text-slate-700 dark:text-slate-300">
                {copy.exerciseSessLabel}
                <input
                  type="text"
                  inputMode="numeric"
                  dir="ltr"
                  value={ex.sessionsPerWeek}
                  onChange={(e) =>
                    updateExercise(ex.id, {
                      sessionsPerWeek: Math.max(
                        0,
                        parseLocalizedNumber(e.target.value, ex.sessionsPerWeek)
                      ),
                    })
                  }
                  className={fieldCls}
                />
              </label>

              <div className="flex items-center justify-between gap-2 pb-1">
                <label className="inline-flex items-center gap-1 text-[11px] font-semibold">
                  <input
                    type="checkbox"
                    checked={ex.isResistance}
                    onChange={(e) => updateExercise(ex.id, { isResistance: e.target.checked })}
                    className="h-3.5 w-3.5 accent-amber-500"
                  />
                  <span>{copy.exerciseResistanceLabel}</span>
                </label>
                <button
                  type="button"
                  onClick={() => removeExercise(ex.id)}
                  className="rounded px-1.5 py-0.5 text-[11px] font-bold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Empirical Log Calibrator */}
      <div className="space-y-2.5 rounded-xl border border-teal-200/80 bg-teal-50/40 p-3 dark:border-teal-800/50 dark:bg-teal-950/20">
        <div>
          <div className="text-xs font-bold text-teal-900 dark:text-teal-200">
            {renderRtlBidi(copy.calibrateHeading)}
          </div>
          <p className="text-[11px] text-slate-600 dark:text-slate-400">
            {renderRtlBidi(copy.calibrateDesc)}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <label className="block text-[11px] font-semibold">
            {renderRtlBidi(copy.calibrateIntakeLabel)}
            <input
              type="text"
              inputMode="numeric"
              dir="ltr"
              value={calIntake}
              onChange={(e) => setCalIntake(e.target.value)}
              className={fieldCls}
            />
          </label>
          <label className="block text-[11px] font-semibold">
            {renderRtlBidi(copy.calibrateStartWLabel)} (<bdi dir="ltr">{unit}</bdi>)
            <input
              type="text"
              inputMode="decimal"
              dir="ltr"
              value={calStartW}
              onChange={(e) => setCalStartW(e.target.value)}
              className={fieldCls}
            />
          </label>
          <label className="block text-[11px] font-semibold">
            {renderRtlBidi(copy.calibrateEndWLabel)} (<bdi dir="ltr">{unit}</bdi>)
            <input
              type="text"
              inputMode="decimal"
              dir="ltr"
              value={calEndW}
              onChange={(e) => setCalEndW(e.target.value)}
              className={fieldCls}
            />
          </label>
          <label className="block text-[11px] font-semibold">
            {renderRtlBidi(copy.calibrateDaysLabel)}
            <input
              type="text"
              inputMode="numeric"
              dir="ltr"
              value={calDays}
              onChange={(e) => setCalDays(e.target.value)}
              className={fieldCls}
            />
          </label>
        </div>
        <div className="flex items-center justify-between rounded-lg bg-white/80 px-3 py-2 text-xs dark:bg-[#08111a]">
          <span className="font-semibold text-slate-700 dark:text-slate-300">
            {renderRtlBidi(copy.calibrateResultLabel)}:
          </span>
          <strong className="text-sm font-extrabold text-teal-700 dark:text-teal-300">
            <bdi dir="ltr">{formatKcalValue(calibrated.calibratedTdeeKcal, locale)} kcal/d</bdi>
          </strong>
        </div>
      </div>
    </div>
  );
}
