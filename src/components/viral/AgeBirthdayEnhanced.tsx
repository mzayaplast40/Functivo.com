"use client";

import React, { useEffect, useMemo, useState } from "react";
import { LOCALES, type LocaleCode } from "@/i18n/translations";
import { getViralBundle } from "@/i18n/viral";
import {
  compareTwoBirthdates,
  computeExactAge,
  formatLocalDateISO,
  getTodayLocalDate,
  toLocalDateObj,
  type LeapYearPolicy,
  type MilestoneItem,
} from "@/lib/viral/ageMath";
import { CalculatorShell } from "@/components/viral/CalculatorShell";
import { DateField } from "@/components/viral/DateField";
import { ResultCard } from "@/components/viral/ResultCard";
import { SegmentedControl } from "@/components/viral/SegmentedControl";
import { CountdownRing } from "@/components/viral/SimpleChart";
import { DataTable, type DataTableColumn } from "@/components/viral/DataTable";
import { ShareButton } from "@/components/viral/ShareButton";

interface AgeBirthdayEnhancedProps {
  locale: LocaleCode;
  defaultDob?: string;
}

export function AgeBirthdayEnhanced({
  locale,
  defaultDob = "1998-04-09",
}: AgeBirthdayEnhancedProps) {
  const bundle = getViralBundle(locale);
  const t = bundle.age;
  const s = bundle.shared;
  const meta = LOCALES[locale];
  const intlTag = meta.intlTag;

  const [todayIso, setTodayIso] = useState<string>("2026-09-01");
  const [dob, setDob] = useState<string>(defaultDob);
  const [targetDate, setTargetDate] = useState<string>("2026-09-01");
  const [leapPolicy, setLeapPolicy] = useState<LeapYearPolicy>("feb28");
  const [compareEnabled, setCompareEnabled] = useState<boolean>(false);
  const [dobB, setDobB] = useState<string>("2000-01-15");
  const [nowTick, setNowTick] = useState<Date>(() => new Date());
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);

  // Hydrate today & URL query state safely on client mount
  useEffect(() => {
    const localToday = formatLocalDateISO(getTodayLocalDate(new Date()));
    setTodayIso(localToday);
    setTargetDate(localToday);
    setNowTick(new Date());

    try {
      const params = new URLSearchParams(window.location.search);
      const qDob = params.get("dob");
      const qTarget = params.get("target");
      const qLeap = params.get("leap");
      const qDobB = params.get("dob2");
      if (qDob && /^\d{4}-\d{2}-\d{2}$/.test(qDob)) setDob(qDob);
      if (qTarget && /^\d{4}-\d{2}-\d{2}$/.test(qTarget)) setTargetDate(qTarget);
      if (qLeap === "feb28" || qLeap === "mar1") setLeapPolicy(qLeap);
      if (qDobB && /^\d{4}-\d{2}-\d{2}$/.test(qDobB)) {
        setDobB(qDobB);
        setCompareEnabled(true);
      }
    } catch {
      // ignore URL parsing issues
    }
  }, []);

  // Live 1-second timer that pauses when tab is hidden
  useEffect(() => {
    if (targetDate !== todayIso) return;
    let timerId: number | null = null;

    const start = () => {
      if (timerId !== null) return;
      setNowTick(new Date());
      timerId = window.setInterval(() => {
        setNowTick(new Date());
      }, 1000);
    };
    const stop = () => {
      if (timerId !== null) {
        window.clearInterval(timerId);
        timerId = null;
      }
    };
    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };

    if (!document.hidden) start();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [targetDate, todayIso]);

  const ageResult = useMemo(
    () => computeExactAge(dob, targetDate, leapPolicy, nowTick),
    [dob, targetDate, leapPolicy, nowTick]
  );

  const compareResult = useMemo(
    () => (compareEnabled ? compareTwoBirthdates(dob, dobB) : null),
    [compareEnabled, dob, dobB]
  );

  const numFmt = useMemo(
    () => new Intl.NumberFormat(intlTag, { maximumFractionDigits: 0 }),
    [intlTag]
  );
  const weekFmt = useMemo(
    () => new Intl.NumberFormat(intlTag, { maximumFractionDigits: 1 }),
    [intlTag]
  );
  const weekdayFormatter = useMemo(
    () => new Intl.DateTimeFormat(intlTag, { weekday: "long" }),
    [intlTag]
  );
  const dateFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat(intlTag, {
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
    [intlTag]
  );

  const formatPartsDate = (parts: { year: number; month: number; day: number }) =>
    dateFormatter.format(toLocalDateObj(parts));

  const formatPartsWeekday = (parts: { year: number; month: number; day: number }) =>
    weekdayFormatter.format(toLocalDateObj(parts));

  const getShareUrl = () => {
    const url = new URL(window.location.href);
    url.searchParams.set("dob", dob);
    url.searchParams.set("target", targetDate);
    url.searchParams.set("leap", leapPolicy);
    if (compareEnabled) url.searchParams.set("dob2", dobB);
    else url.searchParams.delete("dob2");
    return url.toString();
  };

  const handleCopySummary = async () => {
    if (!ageResult.valid) return;
    const text = `${t.exactAgeLabel}: ${ageResult.breakdown.years} ${s.years}, ${ageResult.breakdown.months} ${s.months}, ${ageResult.breakdown.days} ${s.days} (${numFmt.format(ageResult.totals.days)} ${s.days})`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleReset = () => {
    setDob(defaultDob);
    setTargetDate(todayIso);
    setLeapPolicy("feb28");
    setCompareEnabled(false);
    setDobB("2000-01-15");
  };

  const milestoneColumns = useMemo<DataTableColumn<MilestoneItem>[]>(
    () => [
      {
        key: "name",
        header: t.milestoneColumn,
        sortValue: (row) => t.milestoneNames[row.key],
        csvValue: (row) => t.milestoneNames[row.key],
        render: (row) => <span className="font-semibold">{t.milestoneNames[row.key]}</span>,
      },
      {
        key: "date",
        header: t.dateColumn,
        sortValue: (row) => row.iso,
        csvValue: (row) => row.iso,
        render: (row) => <bdi dir="ltr">{formatPartsDate(row.date)}</bdi>,
      },
      {
        key: "status",
        header: t.statusColumn,
        align: "end",
        sortValue: (row) => row.daysAway,
        csvValue: (row) =>
          row.reached
            ? `${t.reached} (${Math.abs(row.daysAway)} ${s.days} ${t.daysAgo})`
            : `${t.upcoming} (${t.inDays} ${row.daysAway} ${s.days})`,
        render: (row) =>
          row.reached ? (
            <span className="inline-flex items-center rounded-md bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
              {t.reached} · <bdi dir="ltr">{numFmt.format(Math.abs(row.daysAway))}</bdi> {s.days} {t.daysAgo}
            </span>
          ) : (
            <span className="inline-flex items-center rounded-md bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:text-amber-300">
              {t.upcoming} · {t.inDays} <bdi dir="ltr">{numFmt.format(row.daysAway)}</bdi> {s.days}
            </span>
          ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t, s, intlTag]
  );

  const errorKey = ageResult.valid === false ? ageResult.error : undefined;
  const errorText = errorKey ? t.errors[errorKey] : undefined;

  return (
    <CalculatorShell
      dir={meta.dir}
      badge={bundle.section.badgeEnhanced}
      title={t.title}
      subtitle={t.subtitle}
      actions={
        <>
          <button
            type="button"
            onClick={handleCopySummary}
            disabled={!ageResult.valid}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 disabled:opacity-50 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
          >
            {copiedSummary ? s.copied : s.copy}
          </button>
          <ShareButton
            label={s.share}
            copiedLabel={s.copied}
            shareTitle={t.title}
            getShareUrl={getShareUrl}
          />
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-rose-500 hover:text-rose-600 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-rose-400 dark:hover:text-rose-300"
          >
            {s.reset}
          </button>
        </>
      }
      inputsPanel={
        <div className="space-y-4">
          <DateField
            id="viral-age-dob"
            label={compareEnabled ? t.personALabel : t.dobLabel}
            value={dob}
            onChange={setDob}
            error={errorKey && errorKey !== "invalidTarget" ? errorText : undefined}
          />

          <DateField
            id="viral-age-target"
            label={t.targetDateLabel}
            value={targetDate}
            onChange={setTargetDate}
            error={errorKey === "invalidTarget" ? errorText : undefined}
            actionButton={
              <button
                type="button"
                onClick={() => setTargetDate(todayIso)}
                className="rounded-md bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-800 transition-colors hover:bg-amber-500/25 dark:text-amber-300"
              >
                {t.useToday}
              </button>
            }
          />

          {ageResult.valid && ageResult.isLeapDayBirth && (
            <div className="space-y-2 rounded-xl border border-amber-400/40 bg-amber-500/10 p-3.5">
              <div className="text-xs font-bold text-amber-900 dark:text-amber-300">
                {t.leapPolicyLabel}
              </div>
              <SegmentedControl<LeapYearPolicy>
                compact
                ariaLabel={t.leapPolicyLabel}
                value={leapPolicy}
                onChange={setLeapPolicy}
                options={[
                  { value: "feb28", label: t.leapFeb28 },
                  { value: "mar1", label: t.leapMar1 },
                ]}
              />
              <p className="text-[11px] leading-relaxed text-amber-900/90 dark:text-amber-100/80">
                {t.leapExplain}
              </p>
            </div>
          )}

          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/75">
            <label className="flex cursor-pointer items-center gap-2.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
              <input
                type="checkbox"
                checked={compareEnabled}
                onChange={(e) => setCompareEnabled(e.target.checked)}
                className="h-4 w-4 rounded border-slate-400 text-amber-500 focus:ring-amber-400"
              />
              <span>{t.compareToggle}</span>
            </label>

            {compareEnabled && (
              <DateField
                id="viral-age-dob-b"
                label={t.personBLabel}
                value={dobB}
                onChange={setDobB}
                error={!compareResult ? t.errors.invalidPersonB : undefined}
              />
            )}
          </div>
        </div>
      }
      resultsPanel={
        !ageResult.valid ? (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm font-medium text-rose-700 dark:text-rose-300">
            {errorText}
          </div>
        ) : (
          <div className="space-y-4">
            {/* Primary Exact Age */}
            <div className="grid gap-3 sm:grid-cols-3">
              <ResultCard
                highlight
                label={t.exactAgeLabel}
                value={`${numFmt.format(ageResult.breakdown.years)}`}
                subtext={s.years}
              />
              <ResultCard
                tone="sky"
                label={s.months}
                value={`${numFmt.format(ageResult.breakdown.months)}`}
                subtext={`${numFmt.format(ageResult.totals.months)} ${s.months}`}
              />
              <ResultCard
                tone="emerald"
                label={s.days}
                value={`${numFmt.format(ageResult.breakdown.days)}`}
                subtext={`${numFmt.format(ageResult.totals.days)} ${s.days}`}
              />
            </div>

            {/* Next Birthday Countdown Ring */}
            <div className="flex flex-col items-center gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75 sm:flex-row">
              {ageResult.nextBirthday.isToday ? (
                <div className="flex-1 space-y-1 text-center sm:text-start">
                  <div className="text-lg font-extrabold text-amber-600 dark:text-amber-300">
                    🎉 {t.birthdayTodayTitle}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {t.birthdayTodayBody}
                  </p>
                  <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    {t.turningAgeLabel}: <bdi dir="ltr">{numFmt.format(ageResult.nextBirthday.turningAge)}</bdi>
                  </div>
                </div>
              ) : (
                <>
                  <CountdownRing
                    progressPct={ageResult.nextBirthday.progressPct}
                    centerTop={numFmt.format(ageResult.nextBirthday.daysRemaining)}
                    centerBottom={s.days}
                    ariaLabel={t.nextBirthdayHeading}
                  />
                  <div className="flex-1 space-y-2 text-center sm:text-start">
                    <div className="text-sm font-bold text-slate-900 dark:text-white">
                      {t.nextBirthdayHeading}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300">
                      <bdi dir="ltr">{formatPartsDate(ageResult.nextBirthday.date)}</bdi> ·{" "}
                      <span>{formatPartsWeekday(ageResult.nextBirthday.date)}</span>
                    </div>
                    <div className="text-xs font-semibold text-amber-700 dark:text-amber-300">
                      {t.turningAgeLabel}:{" "}
                      <bdi dir="ltr">{numFmt.format(ageResult.nextBirthday.turningAge)}</bdi>
                    </div>
                    <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                      <div className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 dark:border-slate-700 dark:bg-[#0d1924]">
                        <div className="text-sm font-bold text-slate-900 tabular-nums dark:text-white">
                          <bdi dir="ltr">{String(ageResult.nextBirthday.hoursRemaining).padStart(2, "0")}</bdi>
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">{s.hours}</div>
                      </div>
                      <div className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 dark:border-slate-700 dark:bg-[#0d1924]">
                        <div className="text-sm font-bold text-slate-900 tabular-nums dark:text-white">
                          <bdi dir="ltr">{String(ageResult.nextBirthday.minutesRemaining).padStart(2, "0")}</bdi>
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">{s.minutes}</div>
                      </div>
                      <div className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 dark:border-slate-700 dark:bg-[#0d1924]">
                        <div className="text-sm font-bold text-amber-600 tabular-nums dark:text-amber-300">
                          <bdi dir="ltr">{String(ageResult.nextBirthday.secondsRemaining).padStart(2, "0")}</bdi>
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">{s.seconds}</div>
                      </div>
                    </div>
                    {ageResult.nextBirthday.isObservedShifted && (
                      <p className="text-[11px] text-amber-700 dark:text-amber-300">
                        {t.observedNote}
                      </p>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Live Totals Grid */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                {t.totalsHeading}
              </h3>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                <ResultCard label={s.months} value={numFmt.format(ageResult.totals.months)} />
                <ResultCard label={s.weeks} value={weekFmt.format(ageResult.totals.weeks)} />
                <ResultCard label={s.days} value={numFmt.format(ageResult.totals.days)} />
                <ResultCard label={s.hours} value={numFmt.format(ageResult.totals.hours)} />
                <ResultCard label={s.minutes} value={numFmt.format(ageResult.totals.minutes)} />
                <ResultCard label={s.seconds} value={numFmt.format(ageResult.totals.seconds)} />
              </div>
            </div>

            {/* Birth Profile */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                {t.extrasHeading}
              </h3>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <ResultCard
                  ltrValue={false}
                  label={t.birthWeekdayLabel}
                  value={formatPartsWeekday(ageResult.dob)}
                />
                <ResultCard
                  ltrValue={false}
                  label={t.zodiacLabel}
                  value={t.zodiacNames[ageResult.zodiac]}
                />
                <ResultCard
                  ltrValue={false}
                  label={t.chineseZodiacLabel}
                  value={t.chineseZodiacNames[ageResult.chineseZodiac]}
                />
                <ResultCard
                  ltrValue={false}
                  label={t.generationLabel}
                  value={t.generationNames[ageResult.generation]}
                />
              </div>
            </div>

            {/* Comparison Summary */}
            {compareEnabled && compareResult && (
              <div className="rounded-xl border border-sky-400/35 bg-sky-500/10 p-4 text-xs">
                <div className="font-bold text-sky-900 dark:text-sky-300">
                  {t.compareHeading}
                </div>
                <p className="mt-1 font-semibold text-slate-900 dark:text-white">
                  {compareResult.older === "a"
                    ? t.olderPersonA
                    : compareResult.older === "b"
                      ? t.olderPersonB
                      : t.sameAge}
                </p>
                {compareResult.older !== "same" && (
                  <p className="mt-1 text-slate-700 dark:text-slate-300">
                    {t.diffLabel}:{" "}
                    <bdi dir="ltr" className="font-bold tabular-nums">
                      {numFmt.format(compareResult.diff.years)} {s.years},{" "}
                      {numFmt.format(compareResult.diff.months)} {s.months},{" "}
                      {numFmt.format(compareResult.diff.days)} {s.days}
                    </bdi>{" "}
                    (<bdi dir="ltr">{numFmt.format(compareResult.totalDaysDiff)}</bdi> {s.days})
                  </p>
                )}
              </div>
            )}
          </div>
        )
      }
      footerSlot={
        ageResult.valid ? (
          <DataTable
            caption={t.milestonesHeading}
            columns={milestoneColumns}
            rows={ageResult.milestones}
            rowKey={(r) => r.key}
            exportLabel={s.exportCsv}
            exportFilename={`age-milestones-${dob}.csv`}
          />
        ) : undefined
      }
    />
  );
}
