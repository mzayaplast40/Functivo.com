"use client";

import React, { useEffect, useMemo, useState } from "react";
import { LOCALES, type LocaleCode } from "@/i18n/translations";
import { getViralPhase4Bundle } from "@/i18n/viral/phase4";
import { CalculatorShell } from "@/components/viral/CalculatorShell";
import { ResultCard } from "@/components/viral/ResultCard";
import { DateField } from "@/components/viral/DateField";
import { NumberField } from "@/components/viral/NumberField";
import { DataTable, type DataTableColumn } from "@/components/viral/DataTable";
import { ShareButton } from "@/components/viral/ShareButton";
import {
  addDaysYMD,
  buildIcsCalendar,
  formatLongDateLocale,
  formatShortDateLocale,
  getTodayLocalYMD,
} from "@/lib/viral/pregnancyMath";
import {
  buildOvulationIcsEvents,
  buildThreeMonthCalendar,
  calculateOvulation,
  DEFAULT_FORECAST_CYCLES,
  DEFAULT_LUTEAL_DAYS,
  DEFAULT_OVULATION_CYCLE,
  MAX_FORECAST_CYCLES,
  MAX_LUTEAL_DAYS,
  MAX_OVULATION_CYCLE,
  MIN_FORECAST_CYCLES,
  MIN_LUTEAL_DAYS,
  MIN_OVULATION_CYCLE,
  type DayMarkerKind,
  type OvulationCycleEntry,
} from "@/lib/viral/ovulationMath";

const STORAGE_KEY = "functivo_viral_ovulation_v1";

interface SavedOvulationState {
  lastPeriodYmd: string;
  cycleLength: string;
  lutealPhase: string;
  forecastCycles: string;
}

function getDefaultPeriod(): string {
  return addDaysYMD(getTodayLocalYMD(), -5);
}

function downloadIcs(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

const MARKER_GLYPH: Record<DayMarkerKind, string> = {
  none: "",
  period: "●",
  fertile: "◆",
  peak: "▲",
  ovulation: "★",
  dueDate: "♥",
};

const MARKER_CLASS: Record<DayMarkerKind, string> = {
  none: "border-transparent bg-white/70 text-slate-700 dark:bg-[#0d1924] dark:text-slate-300",
  period:
    "border-rose-400/70 bg-rose-500/15 font-bold text-rose-900 dark:border-rose-500/60 dark:bg-rose-500/20 dark:text-rose-200",
  fertile:
    "border-emerald-400/60 bg-emerald-500/10 font-semibold text-emerald-900 dark:border-emerald-500/50 dark:bg-emerald-500/15 dark:text-emerald-200",
  peak:
    "border-teal-500 bg-teal-500/25 font-bold text-teal-950 dark:border-teal-400 dark:bg-teal-500/25 dark:text-teal-100",
  ovulation:
    "border-amber-500 bg-amber-500/30 font-extrabold text-slate-950 ring-1 ring-amber-500 dark:border-amber-400 dark:bg-amber-400/25 dark:text-amber-100",
  dueDate:
    "border-sky-500 bg-sky-500/20 font-bold text-sky-950 dark:border-sky-400 dark:bg-sky-500/25 dark:text-sky-100",
};

export function OvulationFertilityEnhanced({ locale }: { locale: LocaleCode }) {
  const meta = LOCALES[locale];
  const bundle = getViralPhase4Bundle(locale).ovulation;

  const [todayYmd] = useState<string>(() => getTodayLocalYMD());
  const [lastPeriodYmd, setLastPeriodYmd] = useState<string>(() => getDefaultPeriod());
  const [cycleLength, setCycleLength] = useState<string>(String(DEFAULT_OVULATION_CYCLE));
  const [lutealPhase, setLutealPhase] = useState<string>(String(DEFAULT_LUTEAL_DAYS));
  const [forecastCycles, setForecastCycles] = useState<string>(
    String(DEFAULT_FORECAST_CYCLES)
  );
  const [advancedOpen, setAdvancedOpen] = useState<boolean>(false);
  const [rememberDates, setRememberDates] = useState<boolean>(false);
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);

  // Hydrate strictly only when user opted in
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<SavedOvulationState>;
      if (typeof parsed.lastPeriodYmd === "string" && parsed.lastPeriodYmd) {
        setLastPeriodYmd(parsed.lastPeriodYmd);
      }
      if (typeof parsed.cycleLength === "string") setCycleLength(parsed.cycleLength);
      if (typeof parsed.lutealPhase === "string") setLutealPhase(parsed.lutealPhase);
      if (typeof parsed.forecastCycles === "string") {
        setForecastCycles(parsed.forecastCycles);
      }
      setRememberDates(true);
    } catch {
      // ignore corrupted storage
    }
  }, []);

  useEffect(() => {
    try {
      if (!rememberDates) {
        window.localStorage.removeItem(STORAGE_KEY);
        return;
      }
      const payload: SavedOvulationState = {
        lastPeriodYmd,
        cycleLength,
        lutealPhase,
        forecastCycles,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage quota errors
    }
  }, [rememberDates, lastPeriodYmd, cycleLength, lutealPhase, forecastCycles]);

  const result = useMemo(
    () =>
      calculateOvulation({
        lastPeriodYmd,
        cycleLength: cycleLength.trim() === "" ? DEFAULT_OVULATION_CYCLE : Number(cycleLength),
        lutealPhase: lutealPhase.trim() === "" ? DEFAULT_LUTEAL_DAYS : Number(lutealPhase),
        forecastCycles:
          forecastCycles.trim() === "" ? DEFAULT_FORECAST_CYCLES : Number(forecastCycles),
        todayYmd,
      }),
    [lastPeriodYmd, cycleLength, lutealPhase, forecastCycles, todayYmd]
  );

  const calendarMonths = useMemo(() => {
    if (result.valid === false) return [];
    return buildThreeMonthCalendar(
      result.primaryCycle.periodStartYmd,
      result.cycles,
      locale,
      todayYmd,
      result.primaryCycle.eddIfConceiveYmd
    );
  }, [result, locale, todayYmd]);

  const handleReset = () => {
    setLastPeriodYmd(getDefaultPeriod());
    setCycleLength(String(DEFAULT_OVULATION_CYCLE));
    setLutealPhase(String(DEFAULT_LUTEAL_DAYS));
    setForecastCycles(String(DEFAULT_FORECAST_CYCLES));
    setRememberDates(false);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const handleExportIcs = () => {
    if (result.valid === false) return;
    const events = buildOvulationIcsEvents(result.cycles, {
      fertilePrefix: bundle.icsFertilePrefix,
      ovulationPrefix: bundle.icsOvulationPrefix,
      periodPrefix: bundle.icsPeriodPrefix,
      note: `${bundle.disclaimer} ${bundle.notContraceptiveWarning}`,
    });
    const ics = buildIcsCalendar(bundle.title, events);
    downloadIcs(`functivo-ovulation-calendar-${lastPeriodYmd}.ics`, ics);
  };

  const summaryText = useMemo(() => {
    if (result.valid === false) return bundle.title;
    const nextOv = result.nextUpcomingCycle;
    return `${bundle.title}\n${bundle.nextOvulationLabel}: ${formatLongDateLocale(nextOv.ovulationYmd, locale, true)}\n${bundle.fertileWindowLabel}: ${formatShortDateLocale(nextOv.fertileStartYmd, locale)} – ${formatShortDateLocale(nextOv.fertileEndYmd, locale)}\n${bundle.nextPeriodLabel}: ${formatShortDateLocale(nextOv.nextPeriodYmd, locale)}\n${bundle.notContraceptiveWarning}`;
  }, [result, bundle, locale]);

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      // ignore
    }
  };

  const markerAriaLabel = (kind: DayMarkerKind): string => {
    switch (kind) {
      case "period":
        return bundle.legendPeriod;
      case "fertile":
        return bundle.legendFertile;
      case "peak":
        return bundle.legendPeak;
      case "ovulation":
        return bundle.legendOvulation;
      case "dueDate":
        return bundle.legendDueDate;
      default:
        return "";
    }
  };

  const forecastColumns = useMemo<readonly DataTableColumn<OvulationCycleEntry>[]>(
    () => [
      {
        key: "cycle",
        header: bundle.colCycle,
        sortValue: (c) => c.cycleNumber,
        csvValue: (c) => c.cycleNumber,
        render: (c) => (
          <bdi dir="ltr" className="font-bold tabular-nums">
            #{c.cycleNumber}
          </bdi>
        ),
      },
      {
        key: "period",
        header: bundle.colPeriodStart,
        sortValue: (c) => c.periodStartYmd,
        csvValue: (c) => c.periodStartYmd,
        render: (c) => (
          <span className="tabular-nums">{formatShortDateLocale(c.periodStartYmd, locale)}</span>
        ),
      },
      {
        key: "fertile",
        header: bundle.colFertileWindow,
        sortValue: (c) => c.fertileStartYmd,
        csvValue: (c) => `${c.fertileStartYmd} - ${c.fertileEndYmd}`,
        render: (c) => (
          <span className="font-medium text-emerald-700 tabular-nums dark:text-emerald-300">
            {formatShortDateLocale(c.fertileStartYmd, locale)} –{" "}
            {formatShortDateLocale(c.fertileEndYmd, locale)}
          </span>
        ),
      },
      {
        key: "ovulation",
        header: bundle.colOvulation,
        sortValue: (c) => c.ovulationYmd,
        csvValue: (c) => c.ovulationYmd,
        render: (c) => (
          <span className="font-bold text-amber-700 tabular-nums dark:text-amber-300">
            ★ {formatShortDateLocale(c.ovulationYmd, locale)}
          </span>
        ),
      },
      {
        key: "nextPeriod",
        header: bundle.colNextPeriod,
        sortValue: (c) => c.nextPeriodYmd,
        csvValue: (c) => c.nextPeriodYmd,
        render: (c) => (
          <span className="tabular-nums">{formatShortDateLocale(c.nextPeriodYmd, locale)}</span>
        ),
      },
      {
        key: "edd",
        header: bundle.colDueDate,
        sortValue: (c) => c.eddIfConceiveYmd,
        csvValue: (c) => c.eddIfConceiveYmd,
        render: (c) => (
          <span className="text-sky-700 tabular-nums dark:text-sky-300">
            {formatShortDateLocale(c.eddIfConceiveYmd, locale)}
          </span>
        ),
      },
    ],
    [bundle, locale]
  );

  return (
    <CalculatorShell
      dir={meta.dir}
      title={bundle.title}
      subtitle={bundle.subtitle}
      actions={
        <>
          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
          >
            <span>{copiedSummary ? bundle.copiedSummaryLabel : bundle.copySummaryButton}</span>
          </button>
          <ShareButton
            label={bundle.copySummaryButton}
            copiedLabel={bundle.copiedSummaryLabel}
            shareTitle={bundle.title}
            shareText={summaryText}
          />
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:border-rose-400 hover:text-rose-600 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-300 dark:hover:border-rose-500 dark:hover:text-rose-400"
          >
            {bundle.resetButton}
          </button>
        </>
      }
      inputsPanel={
        <div className="space-y-4">
          {/* Mandatory NOT-a-contraceptive warning */}
          <div
            role="note"
            className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs font-semibold leading-relaxed text-rose-900 dark:border-rose-400/40 dark:bg-rose-500/15 dark:text-rose-200"
          >
            {bundle.notContraceptiveWarning}
          </div>

          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-900 dark:border-amber-400/30 dark:bg-amber-500/10 dark:text-amber-200">
            {bundle.disclaimer}
          </div>

          <DateField
            id="ov-lmp"
            label={bundle.lastPeriodLabel}
            value={lastPeriodYmd}
            onChange={setLastPeriodYmd}
            error={
              result.valid === false &&
              (result.error === "invalid_date" || result.error === "future_date")
                ? bundle.errors[result.error]
                : undefined
            }
          />

          <NumberField
            id="ov-cycle"
            label={bundle.cycleLengthLabel}
            value={cycleLength}
            onChange={setCycleLength}
            min={MIN_OVULATION_CYCLE}
            max={MAX_OVULATION_CYCLE}
            step="1"
            error={
              result.valid === false && result.error === "cycle_out_of_range"
                ? bundle.errors.cycle_out_of_range
                : undefined
            }
          />

          <NumberField
            id="ov-forecast"
            label={bundle.forecastCyclesLabel}
            value={forecastCycles}
            onChange={setForecastCycles}
            min={MIN_FORECAST_CYCLES}
            max={MAX_FORECAST_CYCLES}
            step="1"
            error={
              result.valid === false && result.error === "forecast_out_of_range"
                ? bundle.errors.forecast_out_of_range
                : undefined
            }
          />

          {/* Advanced collapsible for luteal phase */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-[#08111a]/75">
            <button
              type="button"
              onClick={() => setAdvancedOpen((v) => !v)}
              aria-expanded={advancedOpen}
              className="flex w-full items-center justify-between px-3.5 py-2.5 text-xs font-semibold text-slate-800 dark:text-slate-200"
            >
              <span>{bundle.advancedLabel}</span>
              <span
                aria-hidden="true"
                className={`transition-transform ${advancedOpen ? "rotate-180" : ""}`}
              >
                ▾
              </span>
            </button>
            {advancedOpen && (
              <div className="space-y-1.5 border-t border-slate-200 p-3.5 dark:border-slate-800">
                <NumberField
                  id="ov-luteal"
                  label={bundle.lutealPhaseLabel}
                  value={lutealPhase}
                  onChange={setLutealPhase}
                  min={MIN_LUTEAL_DAYS}
                  max={MAX_LUTEAL_DAYS}
                  step="1"
                  error={
                    result.valid === false && result.error === "luteal_out_of_range"
                      ? bundle.errors.luteal_out_of_range
                      : undefined
                  }
                />
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {bundle.lutealPhaseHint}
                </p>
              </div>
            )}
          </div>

          {/* Opt-in localStorage toggle */}
          <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#08111a]/75">
            <input
              type="checkbox"
              checked={rememberDates}
              onChange={(e) => setRememberDates(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-amber-500"
            />
            <span className="space-y-0.5 text-xs">
              <span className="block font-semibold text-slate-800 dark:text-slate-100">
                {bundle.rememberDatesLabel}
              </span>
              <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                {bundle.rememberDatesHint}
              </span>
            </span>
          </label>

          {result.valid === true && (
            <button
              type="button"
              onClick={handleExportIcs}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-bold text-slate-950 transition-colors hover:bg-amber-400"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <path d="M16 2v4M8 2v4M3 10h18M12 14v4m0 0l-2-2m2 2l2-2" />
              </svg>
              <span>{bundle.exportIcsButton}</span>
            </button>
          )}
        </div>
      }
      resultsPanel={
        result.valid === false ? (
          <div
            role="alert"
            className="rounded-xl border border-rose-400/50 bg-rose-500/10 p-4 text-sm font-medium text-rose-800 dark:text-rose-200"
          >
            {bundle.errors[result.error]}
          </div>
        ) : (
          <div className="space-y-4">
            {/* Primary KPI Grid */}
            <div className="grid gap-3 sm:grid-cols-2">
              <ResultCard
                label={bundle.nextOvulationLabel}
                value={formatLongDateLocale(result.nextUpcomingCycle.ovulationYmd, locale, true)}
                subtext={`${bundle.cycleDayPrefix} ${result.nextUpcomingCycle.ovulationCycleDay}`}
                highlight
                tone="amber"
                ltrValue={false}
              />
              <ResultCard
                label={bundle.countdownLabel}
                value={
                  result.daysUntilNextOvulation === 0
                    ? bundle.countdownToday
                    : String(result.daysUntilNextOvulation)
                }
                subtext={formatShortDateLocale(result.nextUpcomingCycle.ovulationYmd, locale)}
                highlight
                tone="emerald"
                ltrValue={result.daysUntilNextOvulation > 0}
              />
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <ResultCard
                label={bundle.fertileWindowLabel}
                value={`${formatShortDateLocale(result.nextUpcomingCycle.fertileStartYmd, locale)} – ${formatShortDateLocale(result.nextUpcomingCycle.fertileEndYmd, locale)}`}
                tone="emerald"
                ltrValue={false}
              />
              <ResultCard
                label={bundle.mostFertileLabel}
                value={`${formatShortDateLocale(result.nextUpcomingCycle.peakStartYmd, locale)} – ${formatShortDateLocale(result.nextUpcomingCycle.peakEndYmd, locale)}`}
                tone="sky"
                ltrValue={false}
              />
              <ResultCard
                label={bundle.nextPeriodLabel}
                value={formatShortDateLocale(result.nextUpcomingCycle.nextPeriodYmd, locale)}
                tone="rose"
                ltrValue={false}
              />
              <ResultCard
                label={bundle.eddIfConceiveLabel}
                value={formatShortDateLocale(result.nextUpcomingCycle.eddIfConceiveYmd, locale)}
                ltrValue={false}
              />
            </div>

            {/* Irregular-cycle note (±3 days) */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs dark:border-slate-800 dark:bg-[#08111a]/75">
              <div className="font-bold text-slate-900 dark:text-white">
                {bundle.irregularTitle}
              </div>
              <p className="mt-1 text-slate-600 dark:text-slate-300">
                {bundle.irregularBody}
              </p>
              <div className="mt-2 flex flex-wrap gap-3 text-[11px] font-semibold tabular-nums">
                <span className="rounded-md bg-amber-500/15 px-2.5 py-1 text-amber-900 dark:text-amber-300">
                  ★ {formatShortDateLocale(result.irregularRange.earliestOvulationYmd, locale)} –{" "}
                  {formatShortDateLocale(result.irregularRange.latestOvulationYmd, locale)}
                </span>
                <span className="rounded-md bg-emerald-500/15 px-2.5 py-1 text-emerald-900 dark:text-emerald-300">
                  ◆ {formatShortDateLocale(result.irregularRange.earliestFertileStartYmd, locale)} –{" "}
                  {formatShortDateLocale(result.irregularRange.latestFertileEndYmd, locale)}
                </span>
              </div>
            </div>

            {/* Accessible 3-Month Fertility Calendar Grid */}
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                  {bundle.calendarHeading}
                </h3>
                <div className="flex flex-wrap gap-2 text-[10px] font-semibold">
                  <span className="rounded border border-rose-400/60 bg-rose-500/15 px-1.5 py-0.5 text-rose-800 dark:text-rose-200">
                    {bundle.legendPeriod}
                  </span>
                  <span className="rounded border border-emerald-400/60 bg-emerald-500/10 px-1.5 py-0.5 text-emerald-800 dark:text-emerald-200">
                    {bundle.legendFertile}
                  </span>
                  <span className="rounded border border-teal-500 bg-teal-500/20 px-1.5 py-0.5 text-teal-900 dark:text-teal-200">
                    {bundle.legendPeak}
                  </span>
                  <span className="rounded border border-amber-500 bg-amber-500/25 px-1.5 py-0.5 text-amber-900 dark:text-amber-200">
                    {bundle.legendOvulation}
                  </span>
                  <span className="rounded border border-sky-500 bg-sky-500/20 px-1.5 py-0.5 text-sky-900 dark:text-sky-200">
                    {bundle.legendDueDate}
                  </span>
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-3">
                {calendarMonths.map((month) => (
                  <div
                    key={`${month.year}-${month.monthIndex}`}
                    className="rounded-xl border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-[#0d1924]"
                  >
                    <div className="mb-2 text-center text-xs font-bold text-slate-900 dark:text-white">
                      {month.label}
                    </div>
                    <div
                      role="grid"
                      aria-label={month.label}
                      className="grid grid-cols-7 gap-1 text-center text-[10px]"
                    >
                      {month.weekdayLabels.map((wd) => (
                        <div
                          key={wd}
                          role="columnheader"
                          className="pb-1 font-semibold text-slate-500 dark:text-slate-400"
                        >
                          {wd}
                        </div>
                      ))}
                      {month.cells.map((cell, idx) => {
                        if (!cell.ymd || cell.dayNumber === null) {
                          return <div key={`e-${idx}`} aria-hidden="true" className="h-8" />;
                        }
                        const ariaKind = markerAriaLabel(cell.kind);
                        const fullLabel = `${formatLongDateLocale(cell.ymd, locale, false)}${cell.isToday ? `, ${bundle.todayLabel}` : ""}${ariaKind ? `, ${ariaKind}` : ""}`;
                        return (
                          <div
                            key={cell.ymd}
                            role="gridcell"
                            aria-label={fullLabel}
                            title={fullLabel}
                            className={`flex h-8 flex-col items-center justify-center rounded-md border text-[10px] leading-none tabular-nums ${MARKER_CLASS[cell.kind]} ${
                              cell.isToday
                                ? "ring-2 ring-slate-900 dark:ring-white"
                                : ""
                            }`}
                          >
                            <span>
                              <bdi dir="ltr">{cell.dayNumber}</bdi>
                            </span>
                            {cell.kind !== "none" && (
                              <span
                                aria-hidden="true"
                                className="mt-0.5 text-[8px] leading-none"
                              >
                                {MARKER_GLYPH[cell.kind]}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )
      }
      footerSlot={
        result.valid === true ? (
          <DataTable
            caption={bundle.forecastHeading}
            columns={forecastColumns}
            rows={result.cycles}
            rowKey={(c) => `c-${c.cycleNumber}`}
            exportLabel={bundle.exportCsvLabel}
            exportFilename={`functivo-ovulation-forecast-${lastPeriodYmd}.csv`}
          />
        ) : undefined
      }
    />
  );
}
