"use client";

import React, { useEffect, useMemo, useState } from "react";
import { LOCALES, type LocaleCode } from "@/i18n/translations";
import { getViralBundle } from "@/i18n/viral";
import { getViralPhase3Bundle } from "@/i18n/viral/phase3";
import { CalculatorShell } from "@/components/viral/CalculatorShell";
import { ResultCard } from "@/components/viral/ResultCard";
import { NumberField } from "@/components/viral/NumberField";
import { SegmentedControl } from "@/components/viral/SegmentedControl";
import { DataTable, type DataTableColumn } from "@/components/viral/DataTable";
import { ShareButton } from "@/components/viral/ShareButton";
import {
  buildSleepIcsContent,
  computeSleepCycles,
  DEFAULT_CYCLE_LENGTH_MIN,
  DEFAULT_FALL_ASLEEP_MIN,
  formatMinutesLocale,
  minutesToHHMM,
  SLEEP_AGE_GUIDELINES,
  type SleepAgeGroup,
  type SleepAgeGuideline,
  type SleepCycleOption,
  type SleepMode,
} from "@/lib/viral/sleepMath";

const STORAGE_KEY = "functivo_viral_sleep_v1";

type ClockFormatPref = "auto" | "12h" | "24h";

interface PersistedSleepState {
  mode: SleepMode;
  timeValue: string;
  fallAsleep: string;
  cycleLength: string;
  ageGroup: SleepAgeGroup;
  clockPref: ClockFormatPref;
}

const DEFAULT_STATE: PersistedSleepState = {
  mode: "wakeUp",
  timeValue: "07:00",
  fallAsleep: String(DEFAULT_FALL_ASLEEP_MIN),
  cycleLength: String(DEFAULT_CYCLE_LENGTH_MIN),
  ageGroup: "adult",
  clockPref: "auto",
};

function downloadIcs(content: string, filename: string) {
  const blob = new Blob([content], { type: "text/calendar;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function SleepCycleEnhanced({ locale }: { locale: LocaleCode }) {
  const meta = LOCALES[locale];
  const shared = getViralBundle(locale).shared;
  const t = getViralPhase3Bundle(locale).sleep;

  const [mode, setMode] = useState<SleepMode>(DEFAULT_STATE.mode);
  const [timeValue, setTimeValue] = useState<string>(DEFAULT_STATE.timeValue);
  const [fallAsleep, setFallAsleep] = useState<string>(DEFAULT_STATE.fallAsleep);
  const [cycleLength, setCycleLength] = useState<string>(DEFAULT_STATE.cycleLength);
  const [ageGroup, setAgeGroup] = useState<SleepAgeGroup>(DEFAULT_STATE.ageGroup);
  const [clockPref, setClockPref] = useState<ClockFormatPref>(DEFAULT_STATE.clockPref);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [nowMinutes, setNowMinutes] = useState<number>(22 * 60 + 30);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate saved preferences & current local time
  useEffect(() => {
    const syncNow = () => {
      const n = new Date();
      setNowMinutes(n.getHours() * 60 + n.getMinutes());
    };
    syncNow();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedSleepState>;
        if (parsed.mode === "wakeUp" || parsed.mode === "bedtime" || parsed.mode === "now") {
          setMode(parsed.mode);
        }
        if (typeof parsed.timeValue === "string" && /^\d{2}:\d{2}$/.test(parsed.timeValue)) {
          setTimeValue(parsed.timeValue);
        }
        if (typeof parsed.fallAsleep === "string") setFallAsleep(parsed.fallAsleep);
        if (typeof parsed.cycleLength === "string") setCycleLength(parsed.cycleLength);
        if (typeof parsed.ageGroup === "string") setAgeGroup(parsed.ageGroup as SleepAgeGroup);
        if (parsed.clockPref === "auto" || parsed.clockPref === "12h" || parsed.clockPref === "24h") {
          setClockPref(parsed.clockPref);
        }
      }
    } catch {
      // ignore storage errors
    }
    setHydrated(true);

    const interval = window.setInterval(syncNow, 30_000);
    return () => window.clearInterval(interval);
  }, []);

  // Persist user inputs
  useEffect(() => {
    if (!hydrated) return;
    try {
      const payload: PersistedSleepState = {
        mode,
        timeValue,
        fallAsleep,
        cycleLength,
        ageGroup,
        clockPref,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore
    }
  }, [hydrated, mode, timeValue, fallAsleep, cycleLength, ageGroup, clockPref]);

  const hour12Override =
    clockPref === "12h" ? true : clockPref === "24h" ? false : undefined;

  const fmtTime = (minutes: number) =>
    formatMinutesLocale(minutes, locale, hour12Override);

  const numFmt = useMemo(
    () => new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }),
    [locale]
  );

  const result = useMemo(
    () =>
      computeSleepCycles({
        mode,
        timeValue,
        nowMinutes,
        fallAsleepMin: Number(fallAsleep),
        cycleLengthMin: Number(cycleLength),
        ageGroup,
      }),
    [mode, timeValue, nowMinutes, fallAsleep, cycleLength, ageGroup]
  );

  const handleReset = () => {
    setMode(DEFAULT_STATE.mode);
    setTimeValue(DEFAULT_STATE.timeValue);
    setFallAsleep(DEFAULT_STATE.fallAsleep);
    setCycleLength(DEFAULT_STATE.cycleLength);
    setAgeGroup(DEFAULT_STATE.ageGroup);
    setClockPref(DEFAULT_STATE.clockPref);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const handleDownloadOption = (opt: SleepCycleOption) => {
    const targetMin = mode === "wakeUp" ? opt.bedtimeMin : opt.wakeMin;
    const labelTime = fmtTime(targetMin);
    const title =
      mode === "wakeUp"
        ? `${t.bedTimeLabel}: ${labelTime} (${opt.cycles} ${t.cyclesUnit})`
        : `${t.wakeTimeLabel}: ${labelTime} (${opt.cycles} ${t.cyclesUnit})`;
    const description = `${t.totalSleepLabel}: ${numFmt.format(opt.totalSleepHours)} ${shared.hours}. ${t.disclaimer}`;
    const ics = buildSleepIcsContent({ title, description, targetMinutes: targetMin });
    downloadIcs(ics, `functivo-sleep-${opt.cycles}-cycles-${minutesToHHMM(targetMin).replace(":", "")}.ics`);
  };

  const shareSummary = useMemo(() => {
    if (result.valid === false) return t.title;
    const best = result.options.find((o) => o.isBest) ?? result.options[0];
    return `${t.title}: ${fmtTime(best.bedtimeMin)} → ${fmtTime(best.wakeMin)} (${best.cycles} ${t.cyclesUnit}, ${numFmt.format(best.totalSleepHours)} ${shared.hours})`;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result, locale, clockPref]);

  const ageColumns: readonly DataTableColumn<SleepAgeGuideline>[] = [
    {
      key: "group",
      header: t.colAgeGroup,
      csvValue: (r) => t.ageGroups[r.group],
      render: (r) => (
        <span className={r.group === ageGroup ? "font-bold text-amber-700 dark:text-amber-300" : ""}>
          {t.ageGroups[r.group]}
        </span>
      ),
    },
    {
      key: "hours",
      header: t.colRecommended,
      align: "end",
      sortValue: (r) => r.minHours,
      csvValue: (r) => `${r.minHours}–${r.maxHours}`,
      render: (r) => (
        <bdi dir="ltr" className="tabular-nums font-semibold">
          {r.minHours}–{r.maxHours} h
        </bdi>
      ),
    },
  ];

  // Build 24h bar segments for the best option
  const bestOption = result.valid === true ? result.options.find((o) => o.isBest) ?? result.options[1] : null;

  return (
    <CalculatorShell
      dir={meta.dir}
      badge={t.title}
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
          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
              {t.modeLabel}
            </span>
            <SegmentedControl<SleepMode>
              ariaLabel={t.modeLabel}
              value={mode}
              onChange={setMode}
              options={[
                { value: "wakeUp", label: t.modes.wakeUp },
                { value: "bedtime", label: t.modes.bedtime },
                { value: "now", label: t.modes.now },
              ]}
            />
          </div>

          {mode === "now" ? (
            <div className="rounded-xl border border-amber-400/35 bg-amber-500/10 p-3.5">
              <div className="text-[11px] font-medium text-amber-800 dark:text-amber-300">
                {t.nowTimeLabel}
              </div>
              <div className="mt-1 text-2xl font-extrabold tabular-nums text-slate-950 dark:text-white">
                <bdi dir="ltr">{fmtTime(nowMinutes)}</bdi>
              </div>
            </div>
          ) : (
            <div className="space-y-1.5">
              <label
                htmlFor="sleep-anchor-time"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                {mode === "wakeUp" ? t.wakeTimeLabel : t.bedTimeLabel}
              </label>
              <input
                id="sleep-anchor-time"
                type="time"
                dir="ltr"
                value={timeValue}
                onChange={(e) => setTimeValue(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-base font-bold text-slate-900 outline-none tabular-nums focus:border-amber-500 focus:ring-2 focus:ring-amber-500/25 dark:border-slate-700 dark:bg-[#08111a] dark:text-white dark:focus:border-amber-400"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="sleep-age-group"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              {t.ageGroupLabel}
            </label>
            <select
              id="sleep-age-group"
              value={ageGroup}
              onChange={(e) => setAgeGroup(e.target.value as SleepAgeGroup)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/25 dark:border-slate-700 dark:bg-[#08111a] dark:text-white dark:focus:border-amber-400"
            >
              {SLEEP_AGE_GUIDELINES.map((g) => (
                <option key={g.group} value={g.group}>
                  {t.ageGroups[g.group]}
                </option>
              ))}
            </select>
          </div>

          <NumberField
            id="sleep-fall-asleep"
            label={t.fallAsleepLabel}
            value={fallAsleep}
            onChange={setFallAsleep}
            min={0}
            max={60}
            step="1"
            suffix={shared.minutes}
          />

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#08111a]/70">
            <button
              type="button"
              onClick={() => setShowAdvanced((v) => !v)}
              aria-expanded={showAdvanced}
              className="flex w-full items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              <span>{t.advancedLabel}</span>
              <span aria-hidden="true">{showAdvanced ? "−" : "+"}</span>
            </button>
            {showAdvanced && (
              <div className="mt-3 space-y-3 border-t border-slate-200 pt-3 dark:border-slate-800">
                <NumberField
                  id="sleep-cycle-length"
                  label={t.cycleLengthLabel}
                  value={cycleLength}
                  onChange={setCycleLength}
                  min={70}
                  max={120}
                  step="1"
                  suffix={shared.minutes}
                />
                <div className="space-y-1.5">
                  <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {t.timeFormatLabel}
                  </span>
                  <SegmentedControl<ClockFormatPref>
                    compact
                    ariaLabel={t.timeFormatLabel}
                    value={clockPref}
                    onChange={setClockPref}
                    options={[
                      { value: "auto", label: t.formatAuto },
                      { value: "12h", label: t.format12h },
                      { value: "24h", label: t.format24h },
                    ]}
                  />
                </div>
              </div>
            )}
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
            {/* Suggested cycle cards */}
            <div className="space-y-2.5">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {t.resultsHeading}
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {result.options.map((opt) => {
                  const displayTime =
                    mode === "wakeUp" ? fmtTime(opt.bedtimeMin) : fmtTime(opt.wakeMin);
                  const tierStyles =
                    opt.tier === "recommended"
                      ? "border-emerald-400/50 bg-emerald-500/10"
                      : opt.tier === "minimum"
                        ? "border-amber-400/40 bg-amber-500/10"
                        : "border-slate-300 bg-slate-50/70 dark:border-slate-800 dark:bg-[#08111a]/75";

                  return (
                    <div
                      key={opt.cycles}
                      className={`flex flex-col justify-between gap-2.5 rounded-xl border p-4 transition-colors ${tierStyles} ${
                        opt.isBest ? "ring-2 ring-amber-400/70" : ""
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="rounded-md bg-slate-900/10 px-2 py-0.5 text-[10px] font-bold text-slate-800 dark:bg-white/10 dark:text-slate-100">
                              {t.tiers[opt.tier]}
                            </span>
                            {opt.isBest && (
                              <span className="rounded-md bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-slate-950">
                                {t.bestBadge}
                              </span>
                            )}
                          </div>
                          <div className="mt-2 text-2xl font-extrabold tabular-nums text-slate-950 dark:text-white">
                            <bdi dir="ltr">{displayTime}</bdi>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDownloadOption(opt)}
                          className="shrink-0 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-[#0d1924] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
                        >
                          {t.addToCalendar}
                        </button>
                      </div>

                      <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
                        <span>
                          <bdi dir="ltr">{opt.cycles}</bdi> {t.cyclesUnit}
                        </span>
                        <span className="font-semibold tabular-nums">
                          <bdi dir="ltr">
                            {numFmt.format(opt.totalSleepHours)} {shared.hours}
                          </bdi>
                        </span>
                      </div>

                      {/* Approximate stage bar */}
                      <div className="flex h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                        <div
                          className="bg-sky-500"
                          style={{ width: `${opt.stagesApprox.lightPct}%` }}
                          title={t.stageLight}
                        />
                        <div
                          className="bg-indigo-500"
                          style={{ width: `${opt.stagesApprox.deepPct}%` }}
                          title={t.stageDeep}
                        />
                        <div
                          className="bg-amber-400"
                          style={{ width: `${opt.stagesApprox.remPct}%` }}
                          title={t.stageRem}
                        />
                      </div>

                      {opt.isUnder6h && (
                        <p className="text-[11px] font-medium text-amber-800 dark:text-amber-300">
                          {t.under6hNotice}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
              <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-sky-500" />
                  {t.stageLight}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-indigo-500" />
                  {t.stageDeep}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-amber-400" />
                  {t.stageRem}
                </span>
                <span>— {t.stageLegendNote}</span>
              </div>
            </div>

            {/* 24h Visual Timeline */}
            {bestOption && (
              <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                    {t.timelineHeading}
                  </h4>
                  <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                    <bdi dir="ltr">
                      {fmtTime(bestOption.bedtimeMin)} → {fmtTime(bestOption.wakeMin)}
                    </bdi>
                  </span>
                </div>
                <div className="relative h-6 w-full overflow-hidden rounded-lg bg-slate-200 dark:bg-slate-800">
                  {(() => {
                    const startPct = (bestOption.bedtimeMin / 1440) * 100;
                    const durPct = (bestOption.totalSleepMin / 1440) * 100;
                    const wraps = startPct + durPct > 100;
                    if (!wraps) {
                      return (
                        <div
                          className="absolute top-0 bottom-0 bg-gradient-to-r from-indigo-500 via-sky-500 to-amber-400"
                          style={{ insetInlineStart: `${startPct}%`, width: `${durPct}%` }}
                        />
                      );
                    }
                    const partA = 100 - startPct;
                    const partB = durPct - partA;
                    return (
                      <>
                        <div
                          className="absolute top-0 bottom-0 bg-indigo-500"
                          style={{ insetInlineStart: `${startPct}%`, width: `${partA}%` }}
                        />
                        <div
                          className="absolute top-0 bottom-0 bg-gradient-to-r from-sky-500 to-amber-400"
                          style={{ insetInlineStart: "0%", width: `${partB}%` }}
                        />
                      </>
                    );
                  })()}
                </div>
                <div className="flex justify-between text-[10px] font-medium tabular-nums text-slate-500 dark:text-slate-400">
                  <span><bdi dir="ltr">00:00</bdi></span>
                  <span><bdi dir="ltr">06:00</bdi></span>
                  <span><bdi dir="ltr">12:00</bdi></span>
                  <span><bdi dir="ltr">18:00</bdi></span>
                  <span><bdi dir="ltr">24:00</bdi></span>
                </div>
              </div>
            )}

            {/* Caffeine cut-off + Nap planner */}
            <div className="grid gap-3 sm:grid-cols-2">
              <ResultCard
                label={t.caffeineTitle}
                value={fmtTime(result.caffeineCutoffMin)}
                subtext={`${t.caffeineBody} ${fmtTime(result.recommendedBedMin)}`}
                tone="amber"
              />
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/75">
                <div className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  {t.napHeading}
                </div>
                <div className="mt-2 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-600 dark:text-slate-300">{t.powerNapLabel}</span>
                    <bdi dir="ltr" className="font-bold tabular-nums text-slate-900 dark:text-white">
                      {fmtTime(result.napPowerEndMin)}
                    </bdi>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-600 dark:text-slate-300">{t.fullNapLabel}</span>
                    <bdi dir="ltr" className="font-bold tabular-nums text-emerald-700 dark:text-emerald-300">
                      {fmtTime(result.napFullEndMin)}
                    </bdi>
                  </div>
                </div>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {t.consistencyTip}
            </p>
          </div>
        )
      }
      footerSlot={
        <DataTable<SleepAgeGuideline>
          caption={t.ageTableHeading}
          columns={ageColumns}
          rows={SLEEP_AGE_GUIDELINES}
          rowKey={(r) => r.group}
          exportLabel={shared.exportCsv}
          exportFilename="functivo-sleep-guidelines.csv"
        />
      }
    />
  );
}
