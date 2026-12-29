"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { LOCALES, type LocaleCode } from "@/i18n/translations";
import { getViralBundle } from "@/i18n/viral";
import { getViralPhase3Bundle } from "@/i18n/viral/phase3";
import { CalculatorShell } from "@/components/viral/CalculatorShell";
import { ResultCard } from "@/components/viral/ResultCard";
import { NumberField } from "@/components/viral/NumberField";
import { SegmentedControl } from "@/components/viral/SegmentedControl";
import { DataTable, type DataTableColumn } from "@/components/viral/DataTable";
import { DonutChart } from "@/components/viral/SimpleChart";
import { ShareButton } from "@/components/viral/ShareButton";
import { formatMinutesLocale, parseTimeToMinutes } from "@/lib/viral/sleepMath";
import type {
  CupStandard,
  WaterAgeBand,
  WaterClimate,
  WaterIntensity,
  WaterLifeStage,
  WaterOutputUnit,
  WaterSex,
  WaterWeightUnit,
} from "@/lib/viral/waterConfig";
import {
  computeWaterIntake,
  convertMlToUnit,
  fromKg,
  getLocalDateKey,
  QUICK_LOG_PRESETS_ML,
  toKg,
  type SipScheduleSlot,
} from "@/lib/viral/waterMath";

const LOG_STORAGE_KEY = "functivo_viral_water_log_v1";

interface WaterDailyLog {
  history: Record<string, number>;
  lastEntries: number[];
  lastDate: string;
}

function computeStreak(history: Record<string, number>, goalMl: number): number {
  let streak = 0;
  const cursor = new Date();
  // Count today if met, or start from yesterday if still in progress
  const todayKey = getLocalDateKey(cursor);
  if ((history[todayKey] ?? 0) >= Math.max(1000, goalMl * 0.8)) {
    streak = 1;
    cursor.setDate(cursor.getDate() - 1);
  } else {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (streak < 365) {
    const key = getLocalDateKey(cursor);
    if ((history[key] ?? 0) >= Math.max(1000, goalMl * 0.8)) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

export function WaterIntakeEnhanced({ locale }: { locale: LocaleCode }) {
  const meta = LOCALES[locale];
  const shared = getViralBundle(locale).shared;
  const t = getViralPhase3Bundle(locale).water;

  const [weight, setWeight] = useState("70");
  const [weightUnit, setWeightUnit] = useState<WaterWeightUnit>("kg");
  const [sex, setSex] = useState<WaterSex>("female");
  const [ageBand, setAgeBand] = useState<WaterAgeBand>("19_50");
  const [exerciseMin, setExerciseMin] = useState("30");
  const [intensity, setIntensity] = useState<WaterIntensity>("moderate");
  const [climate, setClimate] = useState<WaterClimate>("temperate");
  const [highAltitude, setHighAltitude] = useState(false);
  const [lifeStage, setLifeStage] = useState<WaterLifeStage>("none");
  const [caffeineCups, setCaffeineCups] = useState("2");
  const [alcoholCups, setAlcoholCups] = useState("0");
  const [bottleSizeMl, setBottleSizeMl] = useState("500");
  const [cupStandard, setCupStandard] = useState<CupStandard>("metric240");
  const [wakeTime, setWakeTime] = useState("07:00");
  const [hoursAwake, setHoursAwake] = useState("16");
  const [outputUnit, setOutputUnit] = useState<WaterOutputUnit>("l");

  // Tracker state persisted in localStorage
  const [dailyLog, setDailyLog] = useState<WaterDailyLog>({
    history: {},
    lastEntries: [],
    lastDate: "",
  });
  const [customMl, setCustomMl] = useState("250");
  const [reminderState, setReminderState] = useState<"off" | "active" | "denied" | "unsupported">("off");
  const reminderTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const today = getLocalDateKey();
    try {
      const raw = localStorage.getItem(LOG_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<WaterDailyLog>;
        setDailyLog({
          history: parsed.history && typeof parsed.history === "object" ? parsed.history : {},
          lastEntries:
            parsed.lastDate === today && Array.isArray(parsed.lastEntries)
              ? parsed.lastEntries
              : [],
          lastDate: today,
        });
      } else {
        setDailyLog({ history: {}, lastEntries: [], lastDate: today });
      }
    } catch {
      setDailyLog({ history: {}, lastEntries: [], lastDate: today });
    }
    return () => {
      if (reminderTimerRef.current !== null) {
        window.clearInterval(reminderTimerRef.current);
        reminderTimerRef.current = null;
      }
    };
  }, []);

  const persistLog = (next: WaterDailyLog) => {
    setDailyLog(next);
    try {
      localStorage.setItem(LOG_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const todayKey = dailyLog.lastDate || getLocalDateKey();
  const loggedTodayMl = dailyLog.history[todayKey] ?? 0;

  const handleWeightUnitChange = (nextUnit: WaterWeightUnit) => {
    if (nextUnit === weightUnit) return;
    const val = Number(weight);
    if (Number.isFinite(val) && val > 0) {
      const kg = toKg(val, weightUnit);
      setWeight(String(Math.round(fromKg(kg, nextUnit) * 10) / 10));
    }
    setWeightUnit(nextUnit);
  };

  const result = useMemo(
    () =>
      computeWaterIntake({
        weight: Number(weight),
        weightUnit,
        sex,
        ageBand,
        exerciseMin: Number(exerciseMin || 0),
        intensity,
        climate,
        highAltitude,
        lifeStage,
        alcoholCups: Number(alcoholCups || 0),
        caffeineCups: Number(caffeineCups || 0),
        bottleSizeMl: Number(bottleSizeMl),
        cupStandard,
        wakeMinutes: parseTimeToMinutes(wakeTime) ?? 420,
        hoursAwake: Number(hoursAwake || 16),
      }),
    [
      weight,
      weightUnit,
      sex,
      ageBand,
      exerciseMin,
      intensity,
      climate,
      highAltitude,
      lifeStage,
      alcoholCups,
      caffeineCups,
      bottleSizeMl,
      cupStandard,
      wakeTime,
      hoursAwake,
    ]
  );

  const fmtNumber = useMemo(
    () => new Intl.NumberFormat(locale, { maximumFractionDigits: outputUnit === "ml" ? 0 : 2 }),
    [locale, outputUnit]
  );
  const intFmt = useMemo(() => new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }), [locale]);

  const formatAmount = (ml: number, unit: WaterOutputUnit = outputUnit) => {
    const val = convertMlToUnit(ml, unit, {
      cupStandard,
      bottleSizeMl: Math.max(50, Number(bottleSizeMl) || 500),
    });
    const label = t.outputUnits[unit];
    if (unit === "ml") return `${intFmt.format(Math.round(val))} ${label}`;
    return `${fmtNumber.format(val)} ${label}`;
  };

  const handleLogWater = (ml: number) => {
    if (!Number.isFinite(ml) || ml <= 0) return;
    const key = getLocalDateKey();
    const cur = dailyLog.history[key] ?? 0;
    const next: WaterDailyLog = {
      history: { ...dailyLog.history, [key]: cur + Math.round(ml) },
      lastEntries: dailyLog.lastDate === key ? [...dailyLog.lastEntries, Math.round(ml)] : [Math.round(ml)],
      lastDate: key,
    };
    persistLog(next);
  };

  const handleUndo = () => {
    const key = getLocalDateKey();
    if (dailyLog.lastEntries.length === 0) return;
    const last = dailyLog.lastEntries[dailyLog.lastEntries.length - 1];
    const cur = dailyLog.history[key] ?? 0;
    const next: WaterDailyLog = {
      history: { ...dailyLog.history, [key]: Math.max(0, cur - last) },
      lastEntries: dailyLog.lastEntries.slice(0, -1),
      lastDate: key,
    };
    persistLog(next);
  };

  const handleClearToday = () => {
    const key = getLocalDateKey();
    persistLog({
      history: { ...dailyLog.history, [key]: 0 },
      lastEntries: [],
      lastDate: key,
    });
  };

  const handleToggleReminders = async () => {
    if (reminderState === "active") {
      if (reminderTimerRef.current !== null) {
        window.clearInterval(reminderTimerRef.current);
        reminderTimerRef.current = null;
      }
      setReminderState("off");
      return;
    }
    if (typeof window === "undefined" || typeof Notification === "undefined") {
      setReminderState("unsupported");
      return;
    }
    let perm = Notification.permission;
    if (perm === "default") {
      perm = await Notification.requestPermission();
    }
    if (perm !== "granted") {
      setReminderState("denied");
      return;
    }
    setReminderState("active");
    reminderTimerRef.current = window.setInterval(() => {
      try {
        new Notification(t.title, { body: t.reminderActive });
      } catch {
        // ignore notification errors in restricted contexts
      }
    }, 60 * 60 * 1000);
  };

  const handleReset = () => {
    setWeight("70");
    setWeightUnit("kg");
    setSex("female");
    setAgeBand("19_50");
    setExerciseMin("30");
    setIntensity("moderate");
    setClimate("temperate");
    setHighAltitude(false);
    setLifeStage("none");
    setCaffeineCups("2");
    setAlcoholCups("0");
    setBottleSizeMl("500");
    setCupStandard("metric240");
    setWakeTime("07:00");
    setHoursAwake("16");
    setOutputUnit("l");
  };

  const progressPct =
    result.valid === true
      ? Math.min(100, Math.round((loggedTodayMl / result.targetDrinkMl) * 100))
      : 0;
  const streak =
    result.valid === true ? computeStreak(dailyLog.history, result.targetDrinkMl) : 0;

  const scheduleColumns: readonly DataTableColumn<SipScheduleSlot>[] = [
    {
      key: "time",
      header: t.colTime,
      sortValue: (r) => r.minuteOfDay,
      csvValue: (r) => formatMinutesLocale(r.minuteOfDay, locale),
      render: (r) => (
        <bdi dir="ltr" className="font-semibold tabular-nums">
          {formatMinutesLocale(r.minuteOfDay, locale)}
        </bdi>
      ),
    },
    {
      key: "amount",
      header: t.colSipAmount,
      align: "end",
      sortValue: (r) => r.slotMl,
      csvValue: (r) => r.slotMl,
      render: (r) => (
        <bdi dir="ltr" className="tabular-nums">
          {formatAmount(r.slotMl)}
        </bdi>
      ),
    },
    {
      key: "cum",
      header: t.colCumulative,
      align: "end",
      sortValue: (r) => r.cumulativeMl,
      csvValue: (r) => r.cumulativeMl,
      render: (r) => (
        <bdi dir="ltr" className="font-semibold tabular-nums text-sky-700 dark:text-sky-300">
          {formatAmount(r.cumulativeMl)}
        </bdi>
      ),
    },
  ];

  const shareSummary =
    result.valid === true
      ? `${t.title}: ${formatAmount(result.targetDrinkMl)} (${intFmt.format(result.targetDrinkMl)} mL)`
      : t.title;

  return (
    <CalculatorShell
      dir={meta.dir}
      badge={t.methodBadge}
      title={t.title}
      subtitle={t.subtitle}
      actions={
        <>
          <ShareButton
            label={shared.share}
            copiedLabel={shared.copied}
            shareTitle={t.title}
            shareText={shareSummary}
          />
          <button
            type="button"
            onClick={handleReset}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
          >
            {shared.reset}
          </button>
        </>
      }
      inputsPanel={
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
            <div className="sm:col-span-8">
              <NumberField
                id="water-weight"
                label={t.weightLabel}
                value={weight}
                onChange={setWeight}
                min={weightUnit === "kg" ? 20 : 44}
                max={weightUnit === "kg" ? 300 : 660}
                suffix={t.weightUnits[weightUnit]}
              />
            </div>
            <div className="sm:col-span-4">
              <SegmentedControl<WaterWeightUnit>
                compact
                ariaLabel={t.weightLabel}
                value={weightUnit}
                onChange={handleWeightUnitChange}
                options={[
                  { value: "kg", label: t.weightUnits.kg },
                  { value: "lb", label: t.weightUnits.lb },
                ]}
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                {t.sexLabel}
              </span>
              <SegmentedControl<WaterSex>
                compact
                ariaLabel={t.sexLabel}
                value={sex}
                onChange={(v) => {
                  setSex(v);
                  if (v === "male") setLifeStage("none");
                }}
                options={[
                  { value: "female", label: t.sexes.female },
                  { value: "male", label: t.sexes.male },
                ]}
              />
            </div>
            <div className="space-y-1.5">
              <label
                htmlFor="water-age-band"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                {t.ageBandLabel}
              </label>
              <select
                id="water-age-band"
                value={ageBand}
                onChange={(e) => setAgeBand(e.target.value as WaterAgeBand)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
              >
                {(["14_18", "19_50", "51_64", "65plus"] as const).map((b) => (
                  <option key={b} value={b}>
                    {t.ageBands[b]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <NumberField
            id="water-exercise"
            label={t.exerciseLabel}
            value={exerciseMin}
            onChange={setExerciseMin}
            min={0}
            max={600}
            step="5"
          />

          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
              {t.intensityLabel}
            </span>
            <SegmentedControl<WaterIntensity>
              compact
              ariaLabel={t.intensityLabel}
              value={intensity}
              onChange={setIntensity}
              options={[
                { value: "light", label: t.intensities.light },
                { value: "moderate", label: t.intensities.moderate },
                { value: "hard", label: t.intensities.hard },
              ]}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="water-climate"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              {t.climateLabel}
            </label>
            <select
              id="water-climate"
              value={climate}
              onChange={(e) => setClimate(e.target.value as WaterClimate)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
            >
              <option value="temperate">{t.climates.temperate}</option>
              <option value="warm">{t.climates.warm}</option>
              <option value="hotHumid">{t.climates.hotHumid}</option>
            </select>
          </div>

          <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs font-semibold text-slate-700 dark:border-slate-800 dark:bg-[#08111a]/75 dark:text-slate-200">
            <span>{t.highAltitudeLabel}</span>
            <input
              type="checkbox"
              checked={highAltitude}
              onChange={(e) => setHighAltitude(e.target.checked)}
              className="h-4 w-4 accent-amber-500"
            />
          </label>

          {sex === "female" && (
            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                {t.lifeStageLabel}
              </span>
              <SegmentedControl<WaterLifeStage>
                compact
                ariaLabel={t.lifeStageLabel}
                value={lifeStage}
                onChange={setLifeStage}
                options={[
                  { value: "none", label: t.lifeStages.none },
                  { value: "pregnant", label: t.lifeStages.pregnant },
                  { value: "breastfeeding", label: t.lifeStages.breastfeeding },
                ]}
              />
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <NumberField
              id="water-caffeine"
              label={t.caffeineCupsLabel}
              value={caffeineCups}
              onChange={setCaffeineCups}
              min={0}
              max={20}
              step="1"
            />
            <NumberField
              id="water-alcohol"
              label={t.alcoholCupsLabel}
              value={alcoholCups}
              onChange={setAlcoholCups}
              min={0}
              max={20}
              step="1"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <NumberField
              id="water-bottle"
              label={t.bottleSizeLabel}
              value={bottleSizeMl}
              onChange={setBottleSizeMl}
              min={50}
              max={5000}
              step="50"
              suffix="mL"
            />
            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                {t.cupStandardLabel}
              </span>
              <SegmentedControl<CupStandard>
                compact
                ariaLabel={t.cupStandardLabel}
                value={cupStandard}
                onChange={setCupStandard}
                options={[
                  { value: "metric240", label: t.cupStandards.metric240 },
                  { value: "us8oz", label: t.cupStandards.us8oz },
                ]}
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="water-wake-time"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                {t.wakeUpLabel}
              </label>
              <input
                id="water-wake-time"
                type="time"
                dir="ltr"
                value={wakeTime}
                onChange={(e) => setWakeTime(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
              />
            </div>
            <NumberField
              id="water-hours-awake"
              label={t.hoursAwakeLabel}
              value={hoursAwake}
              onChange={setHoursAwake}
              min={8}
              max={20}
              step="1"
            />
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
              {t.outputUnitLabel}
            </span>
            <SegmentedControl<WaterOutputUnit>
              compact
              ariaLabel={t.outputUnitLabel}
              value={outputUnit}
              onChange={setOutputUnit}
              options={[
                { value: "l", label: t.outputUnits.l },
                { value: "ml", label: t.outputUnits.ml },
                { value: "flOz", label: t.outputUnits.flOz },
                { value: "cups", label: t.outputUnits.cups },
                { value: "bottles", label: t.outputUnits.bottles },
              ]}
            />
          </div>

          <p className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 text-[11px] leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-[#08111a]/60 dark:text-slate-400">
            {t.disclaimer}
          </p>
        </div>
      }
      resultsPanel={
        result.valid === false ? (
          <div role="alert" className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm font-medium text-rose-700 dark:text-rose-300">
            {t.errors[result.error]}
          </div>
        ) : (
          <div className="space-y-5 lg:sticky lg:top-20">
            <div className="grid gap-3 sm:grid-cols-2">
              <ResultCard
                highlight
                tone="sky"
                label={t.targetDrinkLabel}
                value={formatAmount(result.targetDrinkMl)}
                subtext={`${intFmt.format(result.targetDrinkMl)} mL`}
              />
              <ResultCard
                tone="emerald"
                label={t.totalFluidLabel}
                value={formatAmount(result.totalFluidInclFoodMl)}
                subtext={`${t.foodShareNote} (${intFmt.format(result.foodWaterMl)} mL)`}
              />
            </div>

            {result.showCautionBanner && (
              <div
                role="alert"
                className="rounded-xl border border-amber-400/50 bg-amber-500/10 p-3.5 text-xs text-amber-900 dark:text-amber-200"
              >
                <strong className="font-bold">{t.cautionTitle}: </strong>
                {t.cautionBody}
              </div>
            )}

            {/* US NASEM Reference Comparison */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs dark:border-slate-800 dark:bg-[#08111a]/75">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  {t.nasemRefLabel}
                </span>
                <bdi dir="ltr" className="font-bold tabular-nums text-sky-700 dark:text-sky-300">
                  {formatAmount(result.nasemTotalRefMl)}
                </bdi>
              </div>
              {result.alcoholOffsetHintMl > 0 && (
                <p className="mt-1.5 text-[11px] text-amber-700 dark:text-amber-300">
                  {t.alcoholHintLabel}{" "}
                  <bdi dir="ltr" className="font-semibold">
                    +{formatAmount(result.alcoholOffsetHintMl)}
                  </bdi>
                </p>
              )}
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                {t.caffeineNote}
              </p>
            </div>

            {/* Animated Fill Progress Tracker */}
            <div className="rounded-2xl border border-sky-500/25 bg-sky-500/5 p-4 dark:bg-[#08111a]/90">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {t.trackerHeading}
                </h3>
                <span className="rounded-md bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 dark:text-emerald-300">
                  {t.streakLabel}: <bdi dir="ltr">{streak}</bdi> {t.daysUnit}
                </span>
              </div>

              <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row">
                {/* Animated SVG bottle */}
                <div className="relative h-36 w-20 shrink-0 overflow-hidden rounded-b-2xl rounded-t-lg border-2 border-sky-500/60 bg-slate-200/70 dark:bg-slate-900">
                  <div
                    className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-sky-600 via-sky-500 to-cyan-400 transition-[height] duration-500 motion-reduce:transition-none"
                    style={{ height: `${progressPct}%` }}
                  />
                  <div className="relative z-10 flex h-full items-center justify-center">
                    <span className="rounded bg-slate-950/60 px-1.5 py-0.5 text-xs font-extrabold text-white tabular-nums">
                      <bdi dir="ltr">{progressPct}%</bdi>
                    </span>
                  </div>
                </div>

                <div className="min-w-0 flex-1 space-y-3">
                  <div className="grid grid-cols-2 gap-2.5">
                    <ResultCard
                      label={t.loggedTodayLabel}
                      value={formatAmount(loggedTodayMl)}
                      tone="sky"
                    />
                    <ResultCard
                      label={t.remainingLabel}
                      value={formatAmount(Math.max(0, result.targetDrinkMl - loggedTodayMl))}
                    />
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_LOG_PRESETS_ML.map((ml) => (
                      <button
                        key={ml}
                        type="button"
                        onClick={() => handleLogWater(ml)}
                        className="rounded-lg bg-sky-500 px-2.5 py-1.5 text-xs font-bold text-slate-950 transition-colors hover:bg-sky-400"
                      >
                        <bdi dir="ltr">+{ml} mL</bdi>
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="number"
                      dir="ltr"
                      min={10}
                      max={3000}
                      value={customMl}
                      onChange={(e) => setCustomMl(e.target.value)}
                      aria-label={t.customAddLabel}
                      className="w-24 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 tabular-nums dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() => handleLogWater(Number(customMl))}
                      className="rounded-lg border border-sky-500/60 bg-sky-500/10 px-2.5 py-1.5 text-xs font-semibold text-sky-800 hover:bg-sky-500/20 dark:text-sky-300"
                    >
                      {t.addButton}
                    </button>
                    <button
                      type="button"
                      onClick={handleUndo}
                      disabled={dailyLog.lastEntries.length === 0}
                      className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-700 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200"
                    >
                      {t.undoButton}
                    </button>
                    <button
                      type="button"
                      onClick={handleClearToday}
                      className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
                    >
                      {t.clearDayButton}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Breakdown Donut + Reminder toggle */}
            <div className="grid gap-4 sm:grid-cols-12">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75 sm:col-span-7">
                <h4 className="mb-3 text-xs font-bold text-slate-900 dark:text-white">
                  {t.chartHeading}
                </h4>
                <DonutChart
                  ariaLabel={t.chartHeading}
                  centerLabel={t.targetDrinkLabel}
                  centerValue={formatAmount(result.targetDrinkMl)}
                  segments={[
                    { label: t.partBase, value: result.baseMl, displayValue: formatAmount(result.baseMl), color: "#0ea5e9" },
                    { label: t.partExercise, value: result.exerciseMl, displayValue: formatAmount(result.exerciseMl), color: "#10b981" },
                    { label: t.partClimate, value: result.climateMl, displayValue: formatAmount(result.climateMl), color: "#fbbf24" },
                    { label: t.partAltitude, value: result.altitudeMl, displayValue: formatAmount(result.altitudeMl), color: "#818cf8" },
                    { label: t.partLifeStage, value: result.lifeStageMl, displayValue: formatAmount(result.lifeStageMl), color: "#fb7185" },
                  ].filter((s) => s.value > 0)}
                />
              </div>

              <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75 sm:col-span-5">
                <div className="space-y-1.5">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                    {t.reminderHeading}
                  </h4>
                  <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                    {reminderState === "active"
                      ? t.reminderActive
                      : reminderState === "denied"
                        ? t.reminderDenied
                        : reminderState === "unsupported"
                          ? t.reminderUnsupported
                          : t.foodShareNote}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleToggleReminders}
                  className={`rounded-lg px-3 py-2 text-xs font-bold transition-colors ${
                    reminderState === "active"
                      ? "bg-rose-500/15 text-rose-700 hover:bg-rose-500/25 dark:text-rose-300"
                      : "bg-amber-500 text-slate-950 hover:bg-amber-400"
                  }`}
                >
                  {reminderState === "active" ? t.disableReminders : t.enableReminders}
                </button>
              </div>
            </div>
          </div>
        )
      }
      footerSlot={
        result.valid === true ? (
          <DataTable<SipScheduleSlot>
            caption={t.scheduleHeading}
            columns={scheduleColumns}
            rows={result.schedule}
            rowKey={(r) => String(r.minuteOfDay)}
            exportLabel={shared.exportCsv}
            exportFilename="functivo-water-schedule.csv"
          />
        ) : undefined
      }
    />
  );
}
