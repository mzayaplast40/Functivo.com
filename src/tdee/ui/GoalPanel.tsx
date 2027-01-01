"use client";

import React from "react";
import type { LocaleCode } from "@/i18n/translations";
import { isolateBidiPlainText, renderRtlBidi } from "@/lib/bidi";
import { parseLocalizedNumber } from "../engine/digits";
import { kgToLb, lbToKg } from "../engine/units";
import type {
  GoalMode,
  GoalSolverResult,
  TargetMode,
  TdeeProfileInput,
} from "../engine/types";
import type { TdeeLocaleBundle } from "../i18n/types";
import { formatKcalValue, massUnitLabel } from "../charts/svg";

const fieldCls =
  "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-100";

export function GoalPanel({
  input,
  solverResult,
  onChange,
  onApplySolved,
  locale,
  copy,
}: {
  input: TdeeProfileInput;
  solverResult: GoalSolverResult | null;
  onChange: (patch: Partial<TdeeProfileInput>) => void;
  onApplySolved: (solvedDeltaKcal: number) => void;
  locale: LocaleCode;
  copy: TdeeLocaleBundle;
}) {
  const isImp = input.unitSystem === "imperial";
  const unit = massUnitLabel(input.unitSystem);

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0d1924]">
      <h2 className="text-sm font-bold text-slate-900 dark:text-white">
        {renderRtlBidi(copy.goalHeading)}
      </h2>

      {/* Goal Mode Pills */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {(["lose", "maintain", "recomp", "gain"] as GoalMode[]).map((gm) => (
          <button
            key={gm}
            type="button"
            onClick={() => {
              const defaultDelta =
                gm === "lose" ? -500 : gm === "maintain" ? 0 : gm === "recomp" ? -200 : 250;
              onChange({ goalMode: gm, dailyCalorieDeltaKcal: defaultDelta });
            }}
            className={`rounded-xl px-2.5 py-2 text-xs font-bold transition ${
              input.goalMode === gm
                ? "bg-amber-500 text-slate-950"
                : "border border-slate-200 bg-slate-50 text-slate-700 hover:border-amber-400 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-300"
            }`}
          >
            {renderRtlBidi(copy.goalModes[gm])}
          </button>
        ))}
      </div>

      {/* Planning Target Mode */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
          {renderRtlBidi(copy.targetModeLabel)}
          <select
            value={input.targetMode}
            onChange={(e) => onChange({ targetMode: e.target.value as TargetMode })}
            className={fieldCls}
          >
            {(["rate", "targetWeight", "targetBodyFat"] as TargetMode[]).map((tm) => (
              <option key={tm} value={tm}>
                {isolateBidiPlainText(copy.targetModes[tm])}
              </option>
            ))}
          </select>
        </label>

        {input.targetMode === "rate" && (
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            {renderRtlBidi(copy.dailyDeltaLabel)}:{" "}
            <bdi dir="ltr" className="font-bold text-amber-600 dark:text-amber-300">
              {input.dailyCalorieDeltaKcal >= 0 ? "+" : ""}
              {Math.round(input.dailyCalorieDeltaKcal)} kcal
            </bdi>
            <input
              type="range"
              min={-1100}
              max={750}
              step={25}
              value={input.dailyCalorieDeltaKcal}
              onChange={(e) => onChange({ dailyCalorieDeltaKcal: Number(e.target.value) })}
              className="mt-2.5 w-full accent-amber-500"
            />
          </label>
        )}

        {input.targetMode === "targetWeight" && (
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            {renderRtlBidi(copy.targetWeightLabel)} (<bdi dir="ltr">{unit}</bdi>)
            <input
              type="text"
              inputMode="decimal"
              dir="ltr"
              value={
                isImp
                  ? kgToLb(input.targetWeightKg).toFixed(1)
                  : Number(input.targetWeightKg.toFixed(1))
              }
              onChange={(e) => {
                const n = parseLocalizedNumber(e.target.value, NaN);
                if (Number.isFinite(n) && n > 25) {
                  const kg = isImp ? lbToKg(n) : n;
                  if (kg >= 30 && kg <= 280) onChange({ targetWeightKg: kg });
                }
              }}
              className={fieldCls}
            />
          </label>
        )}

        {input.targetMode === "targetBodyFat" && (
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            {renderRtlBidi(copy.targetBfLabel)}
            <input
              type="text"
              inputMode="decimal"
              dir="ltr"
              value={input.targetBodyFatPct}
              onChange={(e) => {
                const n = parseLocalizedNumber(e.target.value, NaN);
                if (Number.isFinite(n) && n >= 4 && n <= 55) {
                  onChange({ targetBodyFatPct: n });
                }
              }}
              className={fieldCls}
            />
          </label>
        )}
      </div>

      {/* Horizon, Adherence, Weekend Delta */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
          {renderRtlBidi(copy.horizonWeeksLabel)}:{" "}
          <bdi dir="ltr" className="font-bold">
            {input.horizonWeeks}w
          </bdi>
          <input
            type="range"
            min={2}
            max={104}
            step={1}
            value={input.horizonWeeks}
            onChange={(e) => onChange({ horizonWeeks: Number(e.target.value) })}
            className="mt-2 w-full accent-amber-500"
          />
        </label>

        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
          {renderRtlBidi(copy.adherenceLabel)}:{" "}
          <bdi dir="ltr" className="font-bold">
            {input.adherencePct}%
          </bdi>
          <input
            type="range"
            min={50}
            max={100}
            step={5}
            value={input.adherencePct}
            onChange={(e) => onChange({ adherencePct: Number(e.target.value) })}
            className="mt-2 w-full accent-amber-500"
          />
        </label>

        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
          {renderRtlBidi(copy.weekendDeltaLabel)}
          <input
            type="text"
            inputMode="numeric"
            dir="ltr"
            value={input.weekendCalorieDeltaKcal}
            onChange={(e) =>
              onChange({
                weekendCalorieDeltaKcal: Math.max(
                  -1000,
                  Math.min(2500, parseLocalizedNumber(e.target.value, 0))
                ),
              })
            }
            className={fieldCls}
          />
        </label>
      </div>

      {/* Bisection Solver Card */}
      {solverResult && (
        <div className="space-y-2 rounded-xl border border-amber-300/70 bg-amber-50/60 p-3 dark:border-amber-500/30 dark:bg-amber-950/20">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-amber-900 dark:text-amber-200">
              {renderRtlBidi(copy.solverResultTitle)}
            </span>
            {solverResult.hitSafetyFloor && (
              <span className="rounded bg-rose-500/15 px-2 py-0.5 text-[11px] font-bold text-rose-700 dark:text-rose-300">
                {renderRtlBidi(copy.minSafeFloorBadge)}
              </span>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-lg bg-white/80 p-2 dark:bg-[#08111a]">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {renderRtlBidi(copy.solvedIntakeLabel)}
              </div>
              <div className="font-bold text-slate-900 dark:text-white">
                <bdi dir="ltr">
                  {formatKcalValue(solverResult.solvedIntakeKcal, locale)} kcal/d
                </bdi>
              </div>
            </div>
            <div className="rounded-lg bg-white/80 p-2 dark:bg-[#08111a]">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {renderRtlBidi(copy.minSafeWeeksLabel)}
              </div>
              <div className="font-bold text-slate-900 dark:text-white">
                <bdi dir="ltr">{solverResult.minSafeDurationWeeks} wk</bdi>
              </div>
            </div>
          </div>
          {input.targetMode !== "rate" && (
            <button
              type="button"
              onClick={() => onApplySolved(Math.round(solverResult.solvedDailyDeltaKcal))}
              className="w-full rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400"
            >
              {renderRtlBidi(copy.solveTargetBtn)}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
