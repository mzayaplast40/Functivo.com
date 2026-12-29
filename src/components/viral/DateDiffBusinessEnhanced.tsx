"use client";

import React, { useEffect, useMemo, useState } from "react";
import { LOCALES, type LocaleCode } from "@/i18n/translations";
import { getViralPhase5Bundle } from "@/i18n/viral/phase5";
import {
  addOrSubtractDays,
  calculateBusinessDays,
  calculateDateDifference,
  formatWideISO,
  WORK_WEEK_PRESETS,
  type CustomHolidayEntry,
  type DateDiffMode,
  type ExcludedHolidayItem,
  type WorkWeekMask,
  type WorkWeekPreset,
} from "@/lib/viral/dateDiffMath";
import {
  getDefaultWorkWeekForCountry,
  HOLIDAY_DATA_YEAR_RANGE,
  SUPPORTED_COUNTRY_CODES,
  type SupportedCountryCode,
} from "@/lib/viral/holidayConfig";
import { CalculatorShell } from "./CalculatorShell";
import { DateField } from "./DateField";
import { NumberField } from "./NumberField";
import { ResultCard } from "./ResultCard";
import { SegmentedControl } from "./SegmentedControl";
import { DataTable, type DataTableColumn } from "./DataTable";
import { ShareButton } from "./ShareButton";
import { SimpleChart } from "./SimpleChart";

interface HistoryEntry {
  id: string;
  mode: DateDiffMode;
  start: string;
  end: string;
  delta: string;
  unit: "calendar" | "business";
  country: SupportedCountryCode | "none";
  inclusive: boolean;
  summary: string;
  createdAt: number;
}

const HISTORY_KEY = "functivo_viral_datediff_history_v1";
const QUICK_PRESETS = [30, 60, 90, 180, 365] as const;

function getTodayUtcIso(): string {
  const now = new Date();
  return formatWideISO({
    year: now.getUTCFullYear(),
    month: now.getUTCMonth() + 1,
    day: now.getUTCDate(),
  });
}

function addMonthsNaiveIso(iso: string, months: number): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return iso;
  const dt = new Date(0);
  dt.setUTCFullYear(Number(m[1]), Number(m[2]) - 1 + months, Number(m[3]));
  return formatWideISO({
    year: dt.getUTCFullYear(),
    month: dt.getUTCMonth() + 1,
    day: dt.getUTCDate(),
  });
}

function detectWorkWeekPreset(mask: WorkWeekMask): WorkWeekPreset {
  const keys = Object.keys(WORK_WEEK_PRESETS) as Array<Exclude<WorkWeekPreset, "custom">>;
  for (const k of keys) {
    const p = WORK_WEEK_PRESETS[k];
    if (p.every((v, idx) => v === mask[idx])) return k;
  }
  return "custom";
}

function isSupportedCountry(val: string | null): val is SupportedCountryCode {
  return val !== null && (SUPPORTED_COUNTRY_CODES as readonly string[]).includes(val);
}

function formatLocalizedDate(ymd: string, locale: LocaleCode): string {
  const m = /^(\d{1,4})-(\d{2})-(\d{2})$/.exec(ymd);
  if (!m) return ymd;
  const dt = new Date(0);
  dt.setUTCFullYear(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  dt.setUTCHours(12, 0, 0, 0);
  try {
    return new Intl.DateTimeFormat(locale, {
      timeZone: "UTC",
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(dt);
  } catch {
    return ymd;
  }
}

function getWeekdayLabels(locale: LocaleCode): string[] {
  const fmt = new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" });
  // 2024-01-07 is Sunday (index 0)
  return Array.from({ length: 7 }, (_, i) => {
    const dt = new Date(Date.UTC(2024, 0, 7 + i, 12, 0, 0));
    try {
      return fmt.format(dt);
    } catch {
      return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][i] ?? "";
    }
  });
}

export function DateDiffBusinessEnhanced({ locale }: { locale: LocaleCode }) {
  const copy = getViralPhase5Bundle(locale).datediff;
  const dir = LOCALES[locale].dir;
  const isRtl = dir === "rtl";

  const [mode, setMode] = useState<DateDiffMode>("diff");
  const [startDate, setStartDate] = useState("2026-01-01");
  const [endDate, setEndDate] = useState("2026-12-31");
  const [inclusive, setInclusive] = useState(true);
  const [showTimes, setShowTimes] = useState(false);
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("17:00");

  const [workWeek, setWorkWeek] = useState<boolean[]>([...WORK_WEEK_PRESETS.monFri]);
  const [country, setCountry] = useState<SupportedCountryCode | "none">("US");
  const [hoursPerDay, setHoursPerDay] = useState("8");
  const [customHolidays, setCustomHolidays] = useState<CustomHolidayEntry[]>([]);
  const [newHolDate, setNewHolDate] = useState("2026-07-06");
  const [newHolName, setNewHolName] = useState("");

  const [delta, setDelta] = useState("30");
  const [unit, setUnit] = useState<"calendar" | "business">("business");

  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const weekdayLabels = useMemo(() => getWeekdayLabels(locale), [locale]);

  const regionNames = useMemo(() => {
    try {
      return new Intl.DisplayNames([locale], { type: "region" });
    } catch {
      return null;
    }
  }, [locale]);

  const getCountryLabel = (code: SupportedCountryCode): string => {
    try {
      return regionNames?.of(code) ?? code;
    } catch {
      return code;
    }
  };

  // Hydrate defaults, URL params, and local history on mount
  useEffect(() => {
    const today = getTodayUtcIso();
    let nextStart = today;
    let nextEnd = addMonthsNaiveIso(today, 1);

    try {
      const sp = new URLSearchParams(window.location.search);
      const qMode = sp.get("mode");
      if (qMode === "diff" || qMode === "business" || qMode === "addSub") {
        setMode(qMode);
      }
      const qStart = sp.get("start");
      if (qStart && /^\d{4}-\d{2}-\d{2}$/.test(qStart)) nextStart = qStart;
      const qEnd = sp.get("end");
      if (qEnd && /^\d{4}-\d{2}-\d{2}$/.test(qEnd)) nextEnd = qEnd;
      const qInc = sp.get("inc");
      if (qInc === "0" || qInc === "1") setInclusive(qInc === "1");
      const qCountry = sp.get("country");
      if (qCountry === "none") {
        setCountry("none");
      } else if (isSupportedCountry(qCountry)) {
        setCountry(qCountry);
        setWorkWeek([...getDefaultWorkWeekForCountry(qCountry)]);
      }
      const qDelta = sp.get("delta");
      if (qDelta && /^-?\d+$/.test(qDelta)) setDelta(qDelta);
      const qUnit = sp.get("unit");
      if (qUnit === "calendar" || qUnit === "business") setUnit(qUnit);
      const qHours = sp.get("hpd");
      if (qHours && !Number.isNaN(Number(qHours))) setHoursPerDay(qHours);
    } catch {
      // ignore URL parsing errors
    }

    setStartDate(nextStart);
    setEndDate(nextEnd);
    setNewHolDate(nextStart);

    try {
      const raw = window.localStorage.getItem(HISTORY_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed)) {
          setHistory(
            parsed
              .filter(
                (item): item is HistoryEntry =>
                  Boolean(item) &&
                  typeof item === "object" &&
                  typeof (item as HistoryEntry).id === "string" &&
                  typeof (item as HistoryEntry).summary === "string"
              )
              .slice(0, 10)
          );
        }
      }
    } catch {
      // ignore storage errors
    }

    setHydrated(true);
  }, []);

  const workWeekMask = workWeek as unknown as WorkWeekMask;
  const activePreset = useMemo(() => detectWorkWeekPreset(workWeekMask), [workWeekMask]);

  const diffResult = useMemo(
    () =>
      calculateDateDifference({
        startRaw: startDate,
        endRaw: endDate,
        inclusive,
        startTime: showTimes ? startTime : undefined,
        endTime: showTimes ? endTime : undefined,
      }),
    [startDate, endDate, inclusive, showTimes, startTime, endTime]
  );

  const bizResult = useMemo(
    () =>
      calculateBusinessDays({
        startRaw: startDate,
        endRaw: endDate,
        inclusive,
        workWeek: workWeekMask,
        country,
        customHolidays,
        hoursPerDay: Number(hoursPerDay) || 0,
      }),
    [startDate, endDate, inclusive, workWeekMask, country, customHolidays, hoursPerDay]
  );

  const addSubResult = useMemo(
    () =>
      addOrSubtractDays({
        startRaw: startDate,
        delta: Number(delta),
        unit,
        workWeek: workWeekMask,
        country,
        customHolidays,
      }),
    [startDate, delta, unit, workWeekMask, country, customHolidays]
  );

  const resolveHolidayName = (item: ExcludedHolidayItem): string => {
    if (item.customLabel) return item.customLabel;
    if (item.nameKey) return copy.holidays[item.nameKey] ?? item.nameKey;
    return item.ymd;
  };

  const resolveHolidaySource = (item: ExcludedHolidayItem): string => {
    if (item.customLabel) return copy.sourceCustom;
    if (item.isLunarEstimated) return copy.sourceLunarEst;
    return copy.sourceStatutory;
  };

  const holidayColumns: readonly DataTableColumn<ExcludedHolidayItem>[] = useMemo(
    () => [
      {
        key: "date",
        header: copy.colDate,
        sortValue: (r) => r.ymd,
        csvValue: (r) => r.ymd,
        render: (r) => (
          <div className="space-y-0.5">
            <bdi dir="ltr" className="font-mono font-semibold tabular-nums">
              {r.ymd}
            </bdi>
            <div className="text-[10px] text-slate-500 dark:text-slate-400">
              {formatLocalizedDate(r.ymd, locale)}
            </div>
          </div>
        ),
      },
      {
        key: "name",
        header: copy.colHoliday,
        sortValue: (r) => resolveHolidayName(r),
        csvValue: (r) => resolveHolidayName(r),
        render: (r) => <span className="font-medium">{resolveHolidayName(r)}</span>,
      },
      {
        key: "source",
        header: copy.colSource,
        sortValue: (r) => resolveHolidaySource(r),
        csvValue: (r) => resolveHolidaySource(r),
        render: (r) => (
          <span
            className={`inline-flex rounded-md px-2 py-0.5 text-[10px] font-semibold ${
              r.customLabel
                ? "bg-sky-500/15 text-sky-800 dark:text-sky-300"
                : r.isLunarEstimated
                  ? "bg-amber-500/15 text-amber-800 dark:text-amber-300"
                  : "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300"
            }`}
          >
            {resolveHolidaySource(r)}
          </span>
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [copy, locale]
  );

  const handleCountryChange = (val: SupportedCountryCode | "none") => {
    setCountry(val);
    if (val !== "none") {
      setWorkWeek([...getDefaultWorkWeekForCountry(val)]);
    }
  };

  const handlePresetClick = (preset: Exclude<WorkWeekPreset, "custom">) => {
    setWorkWeek([...WORK_WEEK_PRESETS[preset]]);
  };

  const handleToggleDay = (index: number) => {
    setWorkWeek((prev) => prev.map((v, i) => (i === index ? !v : v)));
  };

  const handleAddCustomHoliday = () => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(newHolDate)) return;
    const cleanLabel = newHolName.replace(/[<>]/g, "").trim().slice(0, 60) || copy.sourceCustom;
    setCustomHolidays((prev) => [
      ...prev.filter((h) => h.ymd !== newHolDate),
      { id: `${newHolDate}-${Date.now()}`, ymd: newHolDate, label: cleanLabel },
    ]);
    setNewHolName("");
  };

  const handleRemoveCustomHoliday = (id: string) => {
    setCustomHolidays((prev) => prev.filter((h) => h.id !== id));
  };

  const getShareUrl = () => {
    if (typeof window === "undefined") return "";
    const url = new URL(window.location.href);
    url.searchParams.set("mode", mode);
    url.searchParams.set("start", startDate);
    url.searchParams.set("end", endDate);
    url.searchParams.set("inc", inclusive ? "1" : "0");
    url.searchParams.set("country", country);
    url.searchParams.set("delta", delta);
    url.searchParams.set("unit", unit);
    url.searchParams.set("hpd", hoursPerDay);
    return url.toString();
  };

  const buildSummaryText = (): string => {
    if (mode === "diff" && diffResult.valid) {
      return `${diffResult.startIso} → ${diffResult.endIso}: ${diffResult.totalDays} ${copy.daysShort} (${diffResult.breakdown.years}${copy.yearsShort} ${diffResult.breakdown.months}${copy.monthsShort} ${diffResult.breakdown.days}${copy.daysShort})`;
    }
    if (mode === "business" && bizResult.valid) {
      return `${bizResult.startIso} → ${bizResult.endIso}: ${bizResult.workingDays} ${copy.workingDaysLabel} / ${bizResult.calendarDays} ${copy.calendarDaysLabel}`;
    }
    if (mode === "addSub" && addSubResult.valid) {
      const sign = addSubResult.delta >= 0 ? "+" : "";
      return `${addSubResult.startIso} ${sign}${addSubResult.delta} (${unit}) = ${addSubResult.resultIso}`;
    }
    return "";
  };

  const pushHistory = (summary: string) => {
    if (!summary) return;
    const entry: HistoryEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      mode,
      start: startDate,
      end: endDate,
      delta,
      unit,
      country,
      inclusive,
      summary,
      createdAt: Date.now(),
    };
    setHistory((prev) => {
      const next = [entry, ...prev.filter((h) => h.summary !== summary)].slice(0, 10);
      try {
        window.localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const handleCopySummary = async () => {
    const text = buildSummaryText();
    if (!text) return;
    pushHistory(text);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleExportJson = () => {
    const payload =
      mode === "diff"
        ? diffResult
        : mode === "business"
          ? {
              ...bizResult,
              country,
              holidayDataRange: HOLIDAY_DATA_YEAR_RANGE,
            }
          : addSubResult;
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `functivo-datediff-${mode}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    const today = getTodayUtcIso();
    setStartDate(today);
    setEndDate(addMonthsNaiveIso(today, 1));
    setInclusive(true);
    setShowTimes(false);
    setStartTime("09:00");
    setEndTime("17:00");
    setCountry("US");
    setWorkWeek([...WORK_WEEK_PRESETS.monFri]);
    setHoursPerDay("8");
    setCustomHolidays([]);
    setDelta("30");
    setUnit("business");
  };

  const handleClearHistory = () => {
    setHistory([]);
    try {
      window.localStorage.removeItem(HISTORY_KEY);
    } catch {
      // ignore
    }
  };

  const numFmt = useMemo(() => new Intl.NumberFormat(locale), [locale]);

  const modeOptions = useMemo(
    () => [
      { value: "diff" as const, label: copy.modes.diff },
      { value: "business" as const, label: copy.modes.business },
      { value: "addSub" as const, label: copy.modes.addSub },
    ],
    [copy.modes]
  );

  const unitOptions = useMemo(
    () => [
      { value: "business" as const, label: copy.unitBusiness },
      { value: "calendar" as const, label: copy.unitCalendar },
    ],
    [copy.unitBusiness, copy.unitCalendar]
  );

  const inputsPanel = (
    <div className="space-y-4">
      <SegmentedControl<DateDiffMode>
        options={modeOptions}
        value={mode}
        onChange={(v) => setMode(v)}
        ariaLabel={copy.modeLabel}
      />

      <DateField
        id="dd-start-date"
        label={copy.startDateLabel}
        value={startDate}
        onChange={setStartDate}
        min="0001-01-01"
        max="9999-12-31"
      />

      {mode !== "addSub" && (
        <DateField
          id="dd-end-date"
          label={copy.endDateLabel}
          value={endDate}
          onChange={setEndDate}
          min="0001-01-01"
          max="9999-12-31"
        />
      )}

      {mode !== "addSub" && (
        <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs font-medium text-slate-700 dark:border-slate-800 dark:bg-[#08111a]/75 dark:text-slate-200">
          <input
            type="checkbox"
            checked={inclusive}
            onChange={(e) => setInclusive(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-amber-500 focus:ring-amber-400"
          />
          <span>{copy.inclusiveToggle}</span>
        </label>
      )}

      {mode === "diff" && (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/60">
          <label className="flex cursor-pointer items-center gap-2.5 text-xs font-medium text-slate-700 dark:text-slate-200">
            <input
              type="checkbox"
              checked={showTimes}
              onChange={(e) => setShowTimes(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-amber-500 focus:ring-amber-400"
            />
            <span>{copy.optionalTimeToggle}</span>
          </label>
          {showTimes && (
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label
                  htmlFor="dd-start-time"
                  className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300"
                >
                  {copy.startTimeLabel}
                </label>
                <input
                  id="dd-start-time"
                  type="time"
                  dir="ltr"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold tabular-nums dark:border-slate-700 dark:bg-[#0d1924] dark:text-white dark:[color-scheme:dark]"
                />
              </div>
              <div className="space-y-1">
                <label
                  htmlFor="dd-end-time"
                  className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300"
                >
                  {copy.endTimeLabel}
                </label>
                <input
                  id="dd-end-time"
                  type="time"
                  dir="ltr"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold tabular-nums dark:border-slate-700 dark:bg-[#0d1924] dark:text-white dark:[color-scheme:dark]"
                />
              </div>
            </div>
          )}
        </div>
      )}

      {mode === "addSub" && (
        <div className="space-y-3">
          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
              {copy.unitLabel}
            </span>
            <SegmentedControl<"business" | "calendar">
              options={unitOptions}
              value={unit}
              onChange={(v) => setUnit(v)}
              ariaLabel={copy.unitLabel}
              compact
            />
          </div>

          <NumberField
            id="dd-delta"
            label={copy.deltaLabel}
            value={delta}
            onChange={setDelta}
            min={-36500}
            max={36500}
            step="1"
          />

          <div className="space-y-1.5">
            <span className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              {copy.quickPresetsLabel}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_PRESETS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setDelta(String(p))}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold tabular-nums transition-colors ${
                    delta === String(p)
                      ? "border-amber-500 bg-amber-500 text-slate-950"
                      : "border-slate-300 bg-white text-slate-700 hover:border-amber-400 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
                  }`}
                >
                  <bdi dir="ltr">+{p}</bdi>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {(mode === "business" || (mode === "addSub" && unit === "business")) && (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/60">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                {copy.workWeekLabel}
              </span>
              <div className="flex flex-wrap gap-1">
                {(
                  [
                    ["monFri", copy.presetMonFri],
                    ["sunThu", copy.presetSunThu],
                    ["satWed", copy.presetSatWed],
                    ["monSat", copy.presetMonSat],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handlePresetClick(key)}
                    className={`rounded-md px-2 py-1 text-[10px] font-semibold transition-colors ${
                      activePreset === key
                        ? "bg-amber-500 text-slate-950"
                        : "bg-white text-slate-600 ring-1 ring-slate-200 hover:text-slate-900 dark:bg-[#0d1924] dark:text-slate-300 dark:ring-slate-700"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1">
              {weekdayLabels.map((lbl, idx) => (
                <label
                  key={idx}
                  className={`flex cursor-pointer flex-col items-center gap-1 rounded-lg border py-1.5 text-[10px] font-semibold transition-colors ${
                    workWeek[idx]
                      ? "border-amber-500 bg-amber-500/15 text-amber-900 dark:border-amber-400 dark:text-amber-200"
                      : "border-slate-200 bg-white text-slate-500 dark:border-slate-700 dark:bg-[#0d1924] dark:text-slate-400"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={Boolean(workWeek[idx])}
                    onChange={() => handleToggleDay(idx)}
                    className="sr-only"
                  />
                  <span className="truncate px-0.5">{lbl}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="dd-country"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              {copy.countryHolidaysLabel}
            </label>
            <select
              id="dd-country"
              value={country}
              onChange={(e) =>
                handleCountryChange(e.target.value as SupportedCountryCode | "none")
              }
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
            >
              <option value="none">{copy.countryNone}</option>
              {SUPPORTED_COUNTRY_CODES.map((code) => (
                <option key={code} value={code}>
                  {getCountryLabel(code)} ({code})
                </option>
              ))}
            </select>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">
              {copy.dataYearRangeLabel}: <bdi dir="ltr">{HOLIDAY_DATA_YEAR_RANGE}</bdi>
            </p>
          </div>

          {mode === "business" && (
            <NumberField
              id="dd-hpd"
              label={copy.hoursPerDayLabel}
              value={hoursPerDay}
              onChange={setHoursPerDay}
              min={0}
              max={24}
              step="0.5"
            />
          )}

          <div className="space-y-2 border-t border-slate-200 pt-3 dark:border-slate-800">
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
              {copy.customHolidayHeading}
            </span>
            <div className="grid gap-2 sm:grid-cols-2">
              <input
                type="date"
                dir="ltr"
                value={newHolDate}
                onChange={(e) => setNewHolDate(e.target.value)}
                aria-label={copy.colDate}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs tabular-nums dark:border-slate-700 dark:bg-[#0d1924] dark:text-white dark:[color-scheme:dark]"
              />
              <input
                type="text"
                value={newHolName}
                onChange={(e) => setNewHolName(e.target.value)}
                placeholder={copy.customHolidayNamePlaceholder}
                maxLength={60}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
              />
            </div>
            <button
              type="button"
              onClick={handleAddCustomHoliday}
              className="rounded-lg border border-amber-500/60 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-900 transition-colors hover:bg-amber-500/25 dark:text-amber-200"
            >
              + {copy.addHolidayButton}
            </button>

            {customHolidays.length > 0 && (
              <ul className="space-y-1.5 pt-1">
                {customHolidays.map((ch) => (
                  <li
                    key={ch.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] dark:border-slate-700 dark:bg-[#0d1924]"
                  >
                    <span className="truncate">
                      <bdi dir="ltr" className="font-mono font-semibold">
                        {ch.ymd}
                      </bdi>{" "}
                      — {ch.label}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveCustomHoliday(ch.id)}
                      className="shrink-0 font-semibold text-rose-600 hover:underline dark:text-rose-400"
                    >
                      {copy.removeLabel}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={handleReset}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
        >
          {copy.resetLabel}
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
        >
          {copy.printLabel}
        </button>
      </div>
    </div>
  );

  const renderDiffResults = () => {
    if (diffResult.valid === false) {
      return (
        <div
          role="alert"
          className="rounded-xl border border-rose-300 bg-rose-500/10 p-4 text-xs font-medium text-rose-700 dark:border-rose-500/40 dark:text-rose-300"
        >
          {copy.errors[diffResult.error]}
        </div>
      );
    }

    const r = diffResult;
    const monthsText = `${numFmt.format(r.totalMonthsApprox)} ${copy.monthsShort} ${numFmt.format(r.remainingDaysInMonths)} ${copy.daysShort}`;
    const weeksText = `${numFmt.format(r.weeks)} ${copy.weeksShort} ${numFmt.format(r.remainingDaysAfterWeeks)} ${copy.daysShort}`;
    const ymdText = `${numFmt.format(r.breakdown.years)} ${copy.yearsShort} · ${numFmt.format(r.breakdown.months)} ${copy.monthsShort} · ${numFmt.format(r.breakdown.days)} ${copy.daysShort}`;

    return (
      <div className="space-y-4">
        {r.swapped && (
          <div className="rounded-xl border border-amber-400/50 bg-amber-500/10 px-3.5 py-2 text-xs font-medium text-amber-900 dark:text-amber-200">
            {copy.autoSwappedNotice}
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <ResultCard
            label={copy.totalDaysLabel}
            value={`${numFmt.format(r.totalDays)} ${copy.daysShort}`}
            subtext={`${r.startIso} → ${r.endIso}`}
            highlight
            ltrValue={false}
          />
          <ResultCard
            label={copy.ymdBreakdownLabel}
            value={ymdText}
            tone="sky"
            ltrValue={false}
          />
          <ResultCard
            label={copy.weeksDaysLabel}
            value={weeksText}
            ltrValue={false}
          />
          <ResultCard
            label={copy.monthsDaysLabel}
            value={monthsText}
            ltrValue={false}
          />
        </div>

        {r.totalHours !== null && r.totalMinutes !== null && (
          <div className="grid gap-3 sm:grid-cols-2">
            <ResultCard
              label={copy.totalHoursLabel}
              value={numFmt.format(Number(r.totalHours.toFixed(2)))}
              tone="emerald"
            />
            <ResultCard
              label={copy.totalMinutesLabel}
              value={numFmt.format(r.totalMinutes)}
              tone="emerald"
            />
          </div>
        )}

        {/* RTL-mirrored SVG Timeline */}
        <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            {copy.timelineHeading}
          </div>
          <svg
            viewBox="0 0 320 42"
            className={`h-11 w-full ${isRtl ? "scale-x-[-1]" : ""}`}
            role="img"
            aria-label={`${r.startIso} to ${r.endIso}`}
          >
            <line
              x1="24"
              y1="21"
              x2="296"
              y2="21"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
              className="text-slate-300 dark:text-slate-700"
            />
            <line
              x1="24"
              y1="21"
              x2="296"
              y2="21"
              stroke="#f59e0b"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="272"
            />
            <circle cx="24" cy="21" r="7" fill="#0ea5e9" />
            <circle cx="296" cy="21" r="7" fill="#10b981" />
          </svg>
          <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-300">
            <div>
              <bdi dir="ltr" className="font-mono font-semibold text-sky-700 dark:text-sky-300">
                {r.startIso}
              </bdi>
              <div className="text-[10px] text-slate-500">
                {copy.isoWeekLabel} <bdi dir="ltr">W{r.startMeta.isoWeek}</bdi> ·{" "}
                {copy.dayOfYearLabel} <bdi dir="ltr">{r.startMeta.dayOfYear}</bdi> ·{" "}
                {copy.quarterLabel} <bdi dir="ltr">Q{r.startMeta.quarter}</bdi>
              </div>
            </div>
            <div className="text-end">
              <bdi dir="ltr" className="font-mono font-semibold text-emerald-700 dark:text-emerald-300">
                {r.endIso}
              </bdi>
              <div className="text-[10px] text-slate-500">
                {copy.isoWeekLabel} <bdi dir="ltr">W{r.endMeta.isoWeek}</bdi> ·{" "}
                {copy.dayOfYearLabel} <bdi dir="ltr">{r.endMeta.dayOfYear}</bdi> ·{" "}
                {copy.quarterLabel} <bdi dir="ltr">Q{r.endMeta.quarter}</bdi>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderBusinessResults = () => {
    if (bizResult.valid === false) {
      return (
        <div
          role="alert"
          className="rounded-xl border border-rose-300 bg-rose-500/10 p-4 text-xs font-medium text-rose-700 dark:border-rose-500/40 dark:text-rose-300"
        >
          {copy.errors[bizResult.error]}
        </div>
      );
    }

    const b = bizResult;
    return (
      <div className="space-y-4">
        {b.swapped && (
          <div className="rounded-xl border border-amber-400/50 bg-amber-500/10 px-3.5 py-2 text-xs font-medium text-amber-900 dark:text-amber-200">
            {copy.autoSwappedNotice}
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <ResultCard
            label={copy.workingDaysLabel}
            value={numFmt.format(b.workingDays)}
            subtext={`${b.startIso} → ${b.endIso}`}
            highlight
            tone="emerald"
          />
          <ResultCard
            label={copy.workingHoursLabel}
            value={numFmt.format(b.workingHours)}
            tone="sky"
          />
          <ResultCard
            label={copy.calendarDaysLabel}
            value={numFmt.format(b.calendarDays)}
          />
          <ResultCard
            label={copy.weekendDaysLabel}
            value={numFmt.format(b.weekendDays)}
          />
          <ResultCard
            label={copy.holidaysExcludedLabel}
            value={numFmt.format(b.holidaysExcluded.length)}
            subtext={
              b.holidaysOnWeekend > 0
                ? `${copy.holidaysOnWeekendNote}: ${b.holidaysOnWeekend}`
                : undefined
            }
            tone="amber"
          />
        </div>

        <SimpleChart
          ariaLabel={copy.workingDaysLabel}
          segments={[
            {
              label: copy.workingDaysLabel,
              value: b.workingDays,
              displayValue: numFmt.format(b.workingDays),
              color: "#10b981",
            },
            {
              label: copy.weekendDaysLabel,
              value: b.weekendDays,
              displayValue: numFmt.format(b.weekendDays),
              color: "#64748b",
            },
            {
              label: copy.holidaysExcludedLabel,
              value: b.holidaysExcluded.length,
              displayValue: numFmt.format(b.holidaysExcluded.length),
              color: "#f59e0b",
            },
          ]}
        />

        {b.hasLunarEstimate && (
          <div className="rounded-xl border border-amber-400/40 bg-amber-500/10 p-3 text-[11px] leading-relaxed text-amber-900 dark:text-amber-200">
            {copy.moonSightingNote}
          </div>
        )}

        {b.holidaysExcluded.length > 0 && (
          <DataTable
            caption={copy.holidaysExcludedLabel}
            columns={holidayColumns}
            rows={b.holidaysExcluded}
            rowKey={(r) => `${r.ymd}-${r.nameKey ?? r.customLabel ?? "h"}`}
            exportLabel={copy.exportCsvLabel}
            exportFilename={`functivo-holidays-${country}-${b.startIso}.csv`}
          />
        )}
      </div>
    );
  };

  const renderAddSubResults = () => {
    if (addSubResult.valid === false) {
      return (
        <div
          role="alert"
          className="rounded-xl border border-rose-300 bg-rose-500/10 p-4 text-xs font-medium text-rose-700 dark:border-rose-500/40 dark:text-rose-300"
        >
          {copy.errors[addSubResult.error]}
        </div>
      );
    }

    const a = addSubResult;
    const sign = a.delta >= 0 ? "+" : "";
    return (
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <ResultCard
            label={copy.resultDateLabel}
            value={a.resultIso}
            subtext={formatLocalizedDate(a.resultIso, locale)}
            highlight
            tone="emerald"
          />
          <ResultCard
            label={copy.calendarSpanLabel}
            value={`${numFmt.format(a.calendarDaysSpanned)} ${copy.daysShort}`}
            subtext={`${a.startIso} ${sign}${numFmt.format(a.delta)}`}
            tone="sky"
            ltrValue={false}
          />
          <ResultCard
            label={copy.isoWeekLabel}
            value={`W${a.isoWeek} (${a.isoYear})`}
          />
          <ResultCard
            label={`${copy.dayOfYearLabel} / ${copy.quarterLabel}`}
            value={`${a.dayOfYear} · Q${a.quarter}`}
          />
        </div>

        {a.skippedHolidays.length > 0 && (
          <DataTable
            caption={copy.skippedHolidaysLabel}
            columns={holidayColumns}
            rows={a.skippedHolidays}
            rowKey={(r) => `${r.ymd}-${r.nameKey ?? r.customLabel ?? "s"}`}
            exportLabel={copy.exportCsvLabel}
            exportFilename={`functivo-skipped-holidays-${a.startIso}.csv`}
          />
        )}
      </div>
    );
  };

  return (
    <CalculatorShell
      dir={dir}
      badge={`${HOLIDAY_DATA_YEAR_RANGE}`}
      title={copy.title}
      subtitle={copy.subtitle}
      actions={
        <>
          <button
            type="button"
            onClick={handleCopySummary}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
          >
            {copiedSummary ? copy.copiedLabel : copy.copySummaryLabel}
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
          >
            {copy.exportJsonLabel}
          </button>
          <ShareButton
            label={copy.copyShareLinkLabel}
            copiedLabel={copy.copiedLabel}
            shareTitle={copy.title}
            getShareUrl={getShareUrl}
            shareText={buildSummaryText()}
          />
        </>
      }
      inputsPanel={inputsPanel}
      resultsPanel={
        mode === "diff"
          ? renderDiffResults()
          : mode === "business"
            ? renderBusinessResults()
            : renderAddSubResults()
      }
      footerSlot={
        <div className="space-y-4">
          <p className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-[11px] leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-[#08111a]/70 dark:text-slate-300">
            {copy.holidayInfoNote}
          </p>

          {hydrated && history.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                  {copy.historyHeading}
                </h3>
                <button
                  type="button"
                  onClick={handleClearHistory}
                  className="text-[11px] font-semibold text-rose-600 hover:underline dark:text-rose-400"
                >
                  {copy.clearHistoryLabel}
                </button>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {history.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => {
                      setMode(h.mode);
                      setStartDate(h.start);
                      setEndDate(h.end);
                      setDelta(h.delta);
                      setUnit(h.unit);
                      setCountry(h.country);
                      setInclusive(h.inclusive);
                    }}
                    className="rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-start text-[11px] text-slate-700 transition-colors hover:border-amber-500 dark:border-slate-800 dark:bg-[#08111a]/70 dark:text-slate-200"
                  >
                    <bdi dir="ltr" className="block truncate font-medium">
                      {h.summary}
                    </bdi>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      }
    />
  );
}
