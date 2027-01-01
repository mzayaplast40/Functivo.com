"use client";

import React, { useEffect, useRef, useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import { renderRtlBidi } from "@/lib/bidi";
import type { TdeeProfileInput } from "../engine/types";
import type { TdeeLocaleBundle } from "../i18n/types";

export function WhatIfPanel({
  input,
  onApply,
  onReset,
  locale,
  copy,
}: {
  input: TdeeProfileInput;
  onApply: (patch: Partial<TdeeProfileInput>) => void;
  onReset: () => void;
  locale: LocaleCode;
  copy: TdeeLocaleBundle;
}) {
  const [delta, setDelta] = useState(input.dailyCalorieDeltaKcal);
  const [adherence, setAdherence] = useState(input.adherencePct);
  const [steps, setSteps] = useState(input.dailySteps);
  const [sleep, setSleep] = useState(input.sleepHours);
  const [weekend, setWeekend] = useState(input.weekendCalorieDeltaKcal);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setDelta(input.dailyCalorieDeltaKcal);
    setAdherence(input.adherencePct);
    setSteps(input.dailySteps);
    setSleep(input.sleepHours);
    setWeekend(input.weekendCalorieDeltaKcal);
  }, [
    input.dailyCalorieDeltaKcal,
    input.adherencePct,
    input.dailySteps,
    input.sleepHours,
    input.weekendCalorieDeltaKcal,
  ]);

  const scheduleUpdate = (patch: Partial<TdeeProfileInput>) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      onApply(patch);
    }, 120);
  };

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0d1924]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            {renderRtlBidi(copy.whatIfHeading)}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {renderRtlBidi(copy.whatIfSubtitle)}
          </p>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-amber-400 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
        >
          {renderRtlBidi(copy.whatIfResetBtn)}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <label className="block rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 text-xs font-semibold dark:border-slate-800 dark:bg-[#08111a]">
          <div className="flex justify-between">
            <span>{renderRtlBidi(copy.dailyDeltaLabel)}</span>
            <bdi dir="ltr" className="font-bold text-amber-600 dark:text-amber-300">
              {delta >= 0 ? "+" : ""}
              {Math.round(delta)} kcal
            </bdi>
          </div>
          <input
            type="range"
            min={-1000}
            max={750}
            step={25}
            value={delta}
            onChange={(e) => {
              const v = Number(e.target.value);
              setDelta(v);
              scheduleUpdate({ dailyCalorieDeltaKcal: v });
            }}
            className="mt-2 w-full accent-amber-500"
          />
        </label>

        <label className="block rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 text-xs font-semibold dark:border-slate-800 dark:bg-[#08111a]">
          <div className="flex justify-between">
            <span>{renderRtlBidi(copy.adherenceLabel)}</span>
            <bdi dir="ltr" className="font-bold text-amber-600 dark:text-amber-300">
              {adherence}%
            </bdi>
          </div>
          <input
            type="range"
            min={50}
            max={100}
            step={5}
            value={adherence}
            onChange={(e) => {
              const v = Number(e.target.value);
              setAdherence(v);
              scheduleUpdate({ adherencePct: v });
            }}
            className="mt-2 w-full accent-amber-500"
          />
        </label>

        <label className="block rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 text-xs font-semibold dark:border-slate-800 dark:bg-[#08111a]">
          <div className="flex justify-between">
            <span>{renderRtlBidi(copy.dailyStepsLabel)}</span>
            <bdi dir="ltr" className="font-bold text-amber-600 dark:text-amber-300">
              {steps.toLocaleString(locale)}
            </bdi>
          </div>
          <input
            type="range"
            min={1000}
            max={20000}
            step={500}
            value={steps}
            onChange={(e) => {
              const v = Number(e.target.value);
              setSteps(v);
              scheduleUpdate({ dailySteps: v });
            }}
            className="mt-2 w-full accent-amber-500"
          />
        </label>

        <label className="block rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 text-xs font-semibold dark:border-slate-800 dark:bg-[#08111a]">
          <div className="flex justify-between">
            <span>{renderRtlBidi(copy.sleepHoursLabel)}</span>
            <bdi dir="ltr" className="font-bold text-amber-600 dark:text-amber-300">
              {sleep.toFixed(1)} h
            </bdi>
          </div>
          <input
            type="range"
            min={4}
            max={10}
            step={0.5}
            value={sleep}
            onChange={(e) => {
              const v = Number(e.target.value);
              setSleep(v);
              scheduleUpdate({ sleepHours: v });
            }}
            className="mt-2 w-full accent-amber-500"
          />
        </label>

        <label className="block rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 text-xs font-semibold dark:border-slate-800 dark:bg-[#08111a] sm:col-span-2">
          <div className="flex justify-between">
            <span>{renderRtlBidi(copy.weekendDeltaLabel)}</span>
            <bdi dir="ltr" className="font-bold text-amber-600 dark:text-amber-300">
              {weekend >= 0 ? "+" : ""}
              {weekend} kcal
            </bdi>
          </div>
          <input
            type="range"
            min={-500}
            max={2000}
            step={50}
            value={weekend}
            onChange={(e) => {
              const v = Number(e.target.value);
              setWeekend(v);
              scheduleUpdate({ weekendCalorieDeltaKcal: v });
            }}
            className="mt-2 w-full accent-amber-500"
          />
        </label>
      </div>
    </div>
  );
}
