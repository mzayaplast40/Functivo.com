"use client";

import React, { useEffect, useMemo, useState } from "react";
import { LOCALES, type LocaleCode } from "@/i18n/translations";
import { getViralPhase4Bundle } from "@/i18n/viral/phase4";
import { CalculatorShell } from "@/components/viral/CalculatorShell";
import { ResultCard } from "@/components/viral/ResultCard";
import { DateField } from "@/components/viral/DateField";
import { NumberField } from "@/components/viral/NumberField";
import { SegmentedControl } from "@/components/viral/SegmentedControl";
import { DataTable, type DataTableColumn } from "@/components/viral/DataTable";
import { CountdownRing } from "@/components/viral/SimpleChart";
import { ShareButton } from "@/components/viral/ShareButton";
import {
  addDaysYMD,
  buildIcsCalendar,
  calculatePregnancy,
  DEFAULT_PREG_CYCLE,
  formatLongDateLocale,
  formatShortDateLocale,
  getTodayLocalYMD,
  MAX_PREG_CYCLE,
  MIN_PREG_CYCLE,
  type IvfTransferDay,
  type PregnancyMethod,
  type PregnancyWeekRow,
} from "@/lib/viral/pregnancyMath";

const STORAGE_KEY = "functivo_viral_pregnancy_v1";

interface SavedPregnancyState {
  method: PregnancyMethod;
  dateYmd: string;
  cycleLength: string;
  ivfTransferDay: IvfTransferDay;
  ultrasoundWeeks: string;
  ultrasoundDays: string;
}

function getDefaultLmp(): string {
  // Default to ~12 weeks ago so the user immediately sees a realistic timeline
  return addDaysYMD(getTodayLocalYMD(), -84);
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

export function PregnancyDueDateEnhanced({ locale }: { locale: LocaleCode }) {
  const meta = LOCALES[locale];
  const bundle = getViralPhase4Bundle(locale).pregnancy;

  const [todayYmd] = useState<string>(() => getTodayLocalYMD());
  const [method, setMethod] = useState<PregnancyMethod>("lmp");
  const [dateYmd, setDateYmd] = useState<string>(() => getDefaultLmp());
  const [cycleLength, setCycleLength] = useState<string>(String(DEFAULT_PREG_CYCLE));
  const [ivfTransferDay, setIvfTransferDay] = useState<IvfTransferDay>(5);
  const [ultrasoundWeeks, setUltrasoundWeeks] = useState<string>("12");
  const [ultrasoundDays, setUltrasoundDays] = useState<string>("0");
  const [rememberDates, setRememberDates] = useState<boolean>(false);
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);

  // Hydrate strictly only if the user previously opted in
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<SavedPregnancyState>;
      if (parsed.method) setMethod(parsed.method);
      if (typeof parsed.dateYmd === "string" && parsed.dateYmd) {
        setDateYmd(parsed.dateYmd);
      }
      if (typeof parsed.cycleLength === "string") setCycleLength(parsed.cycleLength);
      if (parsed.ivfTransferDay === 3 || parsed.ivfTransferDay === 5) {
        setIvfTransferDay(parsed.ivfTransferDay);
      }
      if (typeof parsed.ultrasoundWeeks === "string") {
        setUltrasoundWeeks(parsed.ultrasoundWeeks);
      }
      if (typeof parsed.ultrasoundDays === "string") {
        setUltrasoundDays(parsed.ultrasoundDays);
      }
      setRememberDates(true);
    } catch {
      // ignore corrupted storage
    }
  }, []);

  // Persist only when opted in; remove immediately when opted out
  useEffect(() => {
    try {
      if (!rememberDates) {
        window.localStorage.removeItem(STORAGE_KEY);
        return;
      }
      const payload: SavedPregnancyState = {
        method,
        dateYmd,
        cycleLength,
        ivfTransferDay,
        ultrasoundWeeks,
        ultrasoundDays,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage quota errors
    }
  }, [
    rememberDates,
    method,
    dateYmd,
    cycleLength,
    ivfTransferDay,
    ultrasoundWeeks,
    ultrasoundDays,
  ]);

  const result = useMemo(
    () =>
      calculatePregnancy({
        method,
        dateYmd,
        cycleLength: cycleLength.trim() === "" ? DEFAULT_PREG_CYCLE : Number(cycleLength),
        ivfTransferDay,
        ultrasoundWeeks: ultrasoundWeeks.trim() === "" ? 0 : Number(ultrasoundWeeks),
        ultrasoundDays: ultrasoundDays.trim() === "" ? 0 : Number(ultrasoundDays),
        todayYmd,
      }),
    [method, dateYmd, cycleLength, ivfTransferDay, ultrasoundWeeks, ultrasoundDays, todayYmd]
  );

  const handleMethodChange = (next: PregnancyMethod) => {
    setMethod(next);
    if (next === "knownDueDate") {
      setDateYmd(addDaysYMD(todayYmd, 196));
    } else if (next === "conception" || next === "ivf") {
      setDateYmd(addDaysYMD(todayYmd, -70));
    } else if (next === "ultrasound") {
      setDateYmd(todayYmd);
    } else {
      setDateYmd(addDaysYMD(todayYmd, -84));
    }
  };

  const handleReset = () => {
    setMethod("lmp");
    setDateYmd(getDefaultLmp());
    setCycleLength(String(DEFAULT_PREG_CYCLE));
    setIvfTransferDay(5);
    setUltrasoundWeeks("12");
    setUltrasoundDays("0");
    setRememberDates(false);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const handleExportIcs = () => {
    if (result.valid === false) return;
    const events = result.milestones.map((m) => ({
      uid: `functivo-pregnancy-${m.key}-${m.startDateYmd}@functivo.com`,
      title: bundle.milestoneLabels[m.key],
      description: bundle.disclaimer,
      startDateYmd: m.startDateYmd,
      endDateYmd: m.endDateYmd ?? m.startDateYmd,
    }));
    const ics = buildIcsCalendar(bundle.title, events);
    downloadIcs(`functivo-pregnancy-milestones-${result.eddYmd}.ics`, ics);
  };

  const summaryText = useMemo(() => {
    if (result.valid === false) return bundle.title;
    const eddFormatted = formatLongDateLocale(result.eddYmd, locale, true);
    const gaText = `${result.gaWeeks}${bundle.weeksShort} ${result.gaDays}${bundle.daysShort}`;
    return `${bundle.title}\n${bundle.eddLabel}: ${eddFormatted}\n${bundle.gestationalAgeLabel}: ${gaText}\n${bundle.trimesterLabel}: ${bundle.trimesterNames[result.trimester]}\n${bundle.estConceptionLabel}: ${formatShortDateLocale(result.conceptionYmd, locale)}`;
  }, [result, bundle, locale]);

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const dateLabel =
    method === "lmp"
      ? bundle.lmpDateLabel
      : method === "conception"
        ? bundle.conceptionDateLabel
        : method === "ivf"
          ? bundle.ivfDateLabel
          : method === "ultrasound"
            ? bundle.ultrasoundDateLabel
            : bundle.knownDueDateLabel;

  const trimesterBadgeClass = (tri: 1 | 2 | 3) => {
    if (tri === 1) {
      return "bg-sky-500/15 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300";
    }
    if (tri === 2) {
      return "bg-emerald-500/15 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300";
    }
    return "bg-amber-500/15 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300";
  };

  const weekColumns = useMemo<readonly DataTableColumn<PregnancyWeekRow>[]>(
    () => [
      {
        key: "week",
        header: bundle.colWeek,
        sortValue: (r) => r.week,
        csvValue: (r) => r.week,
        render: (r) => (
          <div className="inline-flex items-center gap-2 font-semibold tabular-nums">
            <bdi dir="ltr">{r.week}</bdi>
            {r.isCurrent && (
              <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 dark:text-amber-300">
                {bundle.currentWeekBadge}
              </span>
            )}
          </div>
        ),
      },
      {
        key: "start",
        header: bundle.colStartDate,
        sortValue: (r) => r.startDateYmd,
        csvValue: (r) => r.startDateYmd,
        render: (r) => (
          <span className="tabular-nums">{formatShortDateLocale(r.startDateYmd, locale)}</span>
        ),
      },
      {
        key: "end",
        header: bundle.colEndDate,
        sortValue: (r) => r.endDateYmd,
        csvValue: (r) => r.endDateYmd,
        render: (r) => (
          <span className="tabular-nums">{formatShortDateLocale(r.endDateYmd, locale)}</span>
        ),
      },
      {
        key: "trimester",
        header: bundle.colTrimester,
        sortValue: (r) => r.trimester,
        csvValue: (r) => bundle.trimesterNames[r.trimester],
        render: (r) => (
          <span
            className={`inline-flex rounded-md px-2 py-0.5 text-[11px] font-semibold ${trimesterBadgeClass(r.trimester)}`}
          >
            {bundle.trimesterNames[r.trimester]}
          </span>
        ),
      },
      {
        key: "status",
        header: bundle.colStatus,
        csvValue: (r) =>
          r.isCurrent
            ? bundle.currentWeekBadge
            : r.endDateYmd < todayYmd
              ? bundle.milestoneReached
              : bundle.milestoneUpcoming,
        render: (r) =>
          r.isCurrent ? (
            <span className="font-bold text-amber-700 dark:text-amber-300">
              {bundle.currentWeekBadge}
            </span>
          ) : r.endDateYmd < todayYmd ? (
            <span className="text-emerald-700 dark:text-emerald-400">
              {bundle.milestoneReached}
            </span>
          ) : (
            <span className="text-slate-500 dark:text-slate-400">
              {bundle.milestoneUpcoming}
            </span>
          ),
      },
    ],
    [bundle, locale, todayYmd]
  );

  const methodOptions = useMemo(
    () =>
      (
        [
          { value: "lmp", label: bundle.methods.lmp },
          { value: "conception", label: bundle.methods.conception },
          { value: "ivf", label: bundle.methods.ivf },
          { value: "ultrasound", label: bundle.methods.ultrasound },
          { value: "knownDueDate", label: bundle.methods.knownDueDate },
        ] as const
      ),
    [bundle.methods]
  );

  const ivfOptions = useMemo(
    () =>
      (
        [
          { value: "5", label: bundle.ivfDay5 },
          { value: "3", label: bundle.ivfDay3 },
        ] as const
      ),
    [bundle.ivfDay3, bundle.ivfDay5]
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
          {/* Disclaimer Banner */}
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-900 dark:border-amber-400/30 dark:bg-amber-500/10 dark:text-amber-200">
            {bundle.disclaimer}
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              {bundle.methodLabel}
            </div>
            <SegmentedControl
              options={methodOptions}
              value={method}
              onChange={handleMethodChange}
              ariaLabel={bundle.methodLabel}
              compact
            />
          </div>

          <DateField
            id="preg-date"
            label={dateLabel}
            value={dateYmd}
            onChange={setDateYmd}
            error={
              result.valid === false &&
              (result.error === "invalid_date" ||
                result.error === "future_date" ||
                result.error === "too_far_past")
                ? bundle.errors[result.error]
                : undefined
            }
          />

          {method === "lmp" && (
            <NumberField
              id="preg-cycle"
              label={bundle.cycleLengthLabel}
              value={cycleLength}
              onChange={setCycleLength}
              min={MIN_PREG_CYCLE}
              max={MAX_PREG_CYCLE}
              step="1"
              error={
                result.valid === false && result.error === "cycle_out_of_range"
                  ? bundle.errors.cycle_out_of_range
                  : undefined
              }
            />
          )}

          {method === "ivf" && (
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                {bundle.ivfTransferDayLabel}
              </div>
              <SegmentedControl
                options={ivfOptions}
                value={String(ivfTransferDay) as "3" | "5"}
                onChange={(v) => setIvfTransferDay(v === "3" ? 3 : 5)}
                ariaLabel={bundle.ivfTransferDayLabel}
                compact
              />
            </div>
          )}

          {method === "ultrasound" && (
            <div className="space-y-3">
              <div className="rounded-xl border border-sky-500/30 bg-sky-500/10 p-3 text-xs text-sky-900 dark:text-sky-200">
                {bundle.providerOverrideNote}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <NumberField
                  id="preg-us-weeks"
                  label={bundle.ultrasoundWeeksLabel}
                  value={ultrasoundWeeks}
                  onChange={setUltrasoundWeeks}
                  min={0}
                  max={42}
                  step="1"
                  error={
                    result.valid === false && result.error === "ultrasound_ga_invalid"
                      ? bundle.errors.ultrasound_ga_invalid
                      : undefined
                  }
                />
                <NumberField
                  id="preg-us-days"
                  label={bundle.ultrasoundDaysLabel}
                  value={ultrasoundDays}
                  onChange={setUltrasoundDays}
                  min={0}
                  max={6}
                  step="1"
                />
              </div>
            </div>
          )}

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

          {/* .ics Export CTA */}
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
            {/* Hero EDD + Progress Ring */}
            <div className="flex flex-col items-center gap-4 rounded-2xl border border-amber-400/40 bg-amber-500/10 p-4 dark:border-amber-400/30 dark:bg-amber-500/10 sm:flex-row">
              <CountdownRing
                progressPct={result.progressPct}
                centerTop={`${Math.round(result.progressPct)}%`}
                centerBottom={bundle.trimesterNames[result.trimester]}
                ariaLabel={`${bundle.progressLabel}: ${Math.round(result.progressPct)}%`}
              />
              <div className="min-w-0 flex-1 space-y-1.5 text-center sm:text-start">
                <div className="text-xs font-semibold text-amber-900 dark:text-amber-300">
                  {bundle.eddLabel}
                </div>
                <div className="text-xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-2xl">
                  {formatLongDateLocale(result.eddYmd, locale, true)}
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2 pt-1 sm:justify-start">
                  <span
                    className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${trimesterBadgeClass(result.trimester)}`}
                  >
                    {bundle.trimesterNames[result.trimester]}
                  </span>
                  <span className="rounded-md bg-white/80 px-2 py-0.5 text-[11px] font-semibold text-slate-800 tabular-nums dark:bg-[#08111a]/80 dark:text-slate-200">
                    <bdi dir="ltr">
                      {result.gaWeeks}
                      {bundle.weeksShort} {result.gaDays}
                      {bundle.daysShort}
                    </bdi>
                  </span>
                </div>
              </div>
            </div>

            {/* Key KPI Cards */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <ResultCard
                label={bundle.gestationalAgeLabel}
                value={`${result.gaWeeks}${bundle.weeksShort} ${result.gaDays}${bundle.daysShort}`}
                tone="emerald"
              />
              <ResultCard
                label={
                  result.isPastDue
                    ? bundle.daysPastDueLabel
                    : bundle.daysRemainingLabel
                }
                value={String(Math.abs(result.daysRemaining))}
                tone={result.isPastDue ? "rose" : "amber"}
              />
              <ResultCard
                label={bundle.estConceptionLabel}
                value={formatShortDateLocale(result.conceptionYmd, locale)}
                ltrValue={false}
              />
              <ResultCard
                label={bundle.impliedLmpLabel}
                value={formatShortDateLocale(result.impliedLmpYmd, locale)}
                ltrValue={false}
              />
              <ResultCard
                label={bundle.earlyTermLabel}
                value={formatShortDateLocale(result.earlyTermStartYmd, locale)}
                subtext={bundle.earlyTermRange}
                tone="sky"
                ltrValue={false}
              />
              <ResultCard
                label={bundle.fullTermLabel}
                value={formatShortDateLocale(result.fullTermStartYmd, locale)}
                subtext={bundle.fullTermRange}
                tone="emerald"
                ltrValue={false}
              />
            </div>

            {/* Manual Naegele Breakdown */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
              <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                {bundle.naegeleHeading}
              </h3>
              <dl className="mt-2.5 grid gap-2 text-xs sm:grid-cols-3">
                <div className="rounded-lg border border-slate-200/80 bg-white px-3 py-2 dark:border-slate-800 dark:bg-[#0d1924]">
                  <dt className="text-[11px] text-slate-500 dark:text-slate-400">
                    {bundle.naegelePlus7}
                  </dt>
                  <dd className="mt-0.5 font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                    {formatShortDateLocale(result.naegeleBreakdown.plus7DaysYmd, locale)}
                  </dd>
                </div>
                <div className="rounded-lg border border-slate-200/80 bg-white px-3 py-2 dark:border-slate-800 dark:bg-[#0d1924]">
                  <dt className="text-[11px] text-slate-500 dark:text-slate-400">
                    {bundle.naegeleMinus3mPlus1y}
                  </dt>
                  <dd className="mt-0.5 font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                    {formatShortDateLocale(
                      result.naegeleBreakdown.minus3MonthsPlus1YearYmd,
                      locale
                    )}
                  </dd>
                </div>
                <div className="rounded-lg border border-slate-200/80 bg-white px-3 py-2 dark:border-slate-800 dark:bg-[#0d1924]">
                  <dt className="text-[11px] text-slate-500 dark:text-slate-400">
                    {bundle.naegeleCycleAdj}
                  </dt>
                  <dd className="mt-0.5 font-semibold text-slate-900 tabular-nums dark:text-amber-300">
                    <bdi dir="ltr">
                      {result.cycleAdjustmentDays >= 0
                        ? `+${result.cycleAdjustmentDays}`
                        : result.cycleAdjustmentDays}{" "}
                      {bundle.daysShort}
                    </bdi>
                  </dd>
                </div>
              </dl>
            </div>

            {/* Key Milestone Timeline */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
              <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                {bundle.milestonesHeading}
              </h3>
              <ul className="mt-3 space-y-2">
                {result.milestones.map((m) => (
                  <li
                    key={m.key}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200/80 bg-white px-3 py-2 text-xs dark:border-slate-800 dark:bg-[#0d1924]"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                          m.reached
                            ? "bg-emerald-500"
                            : m.key === "edd"
                              ? "bg-amber-500"
                              : "bg-slate-400 dark:bg-slate-600"
                        }`}
                      />
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {bundle.milestoneLabels[m.key]}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 tabular-nums">
                      <span className="text-slate-600 dark:text-slate-300">
                        {formatShortDateLocale(m.startDateYmd, locale)}
                        {m.endDateYmd
                          ? ` – ${formatShortDateLocale(m.endDateYmd, locale)}`
                          : ""}
                      </span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                          m.reached
                            ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                            : "bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                        }`}
                      >
                        {m.reached ? bundle.milestoneReached : bundle.milestoneUpcoming}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )
      }
      footerSlot={
        result.valid === true ? (
          <DataTable
            caption={bundle.weekTableHeading}
            columns={weekColumns}
            rows={result.weeks}
            rowKey={(r) => `w-${r.week}`}
            exportLabel={bundle.exportCsvLabel}
            exportFilename={`functivo-pregnancy-42-weeks-${result.eddYmd}.csv`}
          />
        ) : undefined
      }
    />
  );
}
