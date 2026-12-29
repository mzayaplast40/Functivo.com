"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { LOCALES, type LocaleCode } from "@/i18n/translations";
import { getViralPhase6Bundle } from "@/i18n/viral/phase6";
import {
  analyzeTextReading,
  calculateBookReadingTime,
  calculateReadingGoalDailyMinutes,
  calculateSpeedTestResult,
  CJK_CPM_PRESETS,
  DEFAULT_SPEAKING_WPM,
  DEFAULT_WORDS_PER_PAGE,
  getTodayUtcIso,
  isCjkLocale,
  READING_SPEED_PRESETS,
  type BookScheduleOption,
} from "@/lib/viral/readingMath";
import { safeParseNumber } from "@/lib/viral/percentMath";
import { CalculatorShell } from "./CalculatorShell";
import { DateField } from "./DateField";
import { NumberField } from "./NumberField";
import { ResultCard } from "./ResultCard";
import { SegmentedControl } from "./SegmentedControl";
import { DataTable, type DataTableColumn } from "./DataTable";
import { ShareButton } from "./ShareButton";

type ReadingMode = "book" | "text" | "test";
type SpeedPreset = "slow" | "average" | "fast" | "custom";

interface TestHistoryItem {
  id: string;
  rawWpm: number;
  adjustedWpm: number;
  accuracyPct: number;
  elapsedSec: number;
  at: number;
}

const TEST_HISTORY_KEY = "functivo_viral_reading_test_history_v1";

function formatLocalizedDate(ymd: string, locale: LocaleCode): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd);
  if (!m) return ymd;
  const dt = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12, 0, 0));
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

export function ReadingTimeWpmEnhanced({ locale }: { locale: LocaleCode }) {
  const copy = getViralPhase6Bundle(locale).reading;
  const dir = LOCALES[locale].dir;
  const numFmt = useMemo(() => new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }), [locale]);

  const [mode, setMode] = useState<ReadingMode>("book");

  // Book mode
  const [inputMode, setInputMode] = useState<"pages" | "words">("pages");
  const [pages, setPages] = useState("300");
  const [wordsPerPage, setWordsPerPage] = useState(String(DEFAULT_WORDS_PER_PAGE));
  const [totalWords, setTotalWords] = useState("75000");
  const [speedPreset, setSpeedPreset] = useState<SpeedPreset>("average");
  const [customWpm, setCustomWpm] = useState(String(READING_SPEED_PRESETS.average));
  const [dailyMinutes, setDailyMinutes] = useState("20");
  const [startDate, setStartDate] = useState("2026-01-01");
  const [booksPerYear, setBooksPerYear] = useState("24");
  const [avgPagesBook, setAvgPagesBook] = useState("280");

  // Article / Text mode
  const defaultCjk = isCjkLocale(locale);
  const defaultCpmVal = defaultCjk ? CJK_CPM_PRESETS[locale].defaultCpm : 400;
  const [pastedText, setPastedText] = useState("");
  const [debouncedText, setDebouncedText] = useState("");
  const [useCjkMode, setUseCjkMode] = useState<boolean>(defaultCjk);
  const [cpm, setCpm] = useState(String(defaultCpmVal));
  const [speakingWpm, setSpeakingWpm] = useState(String(DEFAULT_SPEAKING_WPM));
  const [copiedBadge, setCopiedBadge] = useState(false);

  // Speed test mode
  const [testRunning, setTestRunning] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [finishedElapsedSec, setFinishedElapsedSec] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [testHistory, setTestHistory] = useState<TestHistoryItem[]>([]);
  const startTimeRef = useRef<number | null>(null);
  const intervalRef = useRef<number | null>(null);

  const [copiedSummary, setCopiedSummary] = useState(false);

  useEffect(() => {
    setStartDate(getTodayUtcIso());
    try {
      const raw = window.localStorage.getItem(TEST_HISTORY_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed)) {
          setTestHistory(parsed.slice(0, 10) as TestHistoryItem[]);
        }
      }
    } catch {
      // ignore
    }
    return () => {
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
      }
    };
  }, []);

  // Throttle/debounce text analysis cleanly for very large inputs
  useEffect(() => {
    const delay = pastedText.length > 50_000 ? 350 : 80;
    const t = window.setTimeout(() => setDebouncedText(pastedText), delay);
    return () => window.clearTimeout(t);
  }, [pastedText]);

  const effectiveWpm = useMemo(() => {
    if (speedPreset === "slow") return READING_SPEED_PRESETS.slow;
    if (speedPreset === "average") return READING_SPEED_PRESETS.average;
    if (speedPreset === "fast") return READING_SPEED_PRESETS.fast;
    const n = safeParseNumber(customWpm);
    return Number.isFinite(n) && n > 0 ? n : READING_SPEED_PRESETS.average;
  }, [speedPreset, customWpm]);

  const bookOut = useMemo(
    () =>
      calculateBookReadingTime({
        inputMode,
        pages: safeParseNumber(pages),
        wordsPerPage: safeParseNumber(wordsPerPage),
        totalWords: safeParseNumber(totalWords),
        wpm: effectiveWpm,
        dailyMinutes: safeParseNumber(dailyMinutes),
        startDateIso: startDate,
      }),
    [inputMode, pages, wordsPerPage, totalWords, effectiveWpm, dailyMinutes, startDate]
  );

  const goalOut = useMemo(
    () =>
      calculateReadingGoalDailyMinutes({
        booksPerYear: safeParseNumber(booksPerYear),
        avgPagesPerBook: safeParseNumber(avgPagesBook),
        wordsPerPage: safeParseNumber(wordsPerPage),
        wpm: effectiveWpm,
      }),
    [booksPerYear, avgPagesBook, wordsPerPage, effectiveWpm]
  );

  const textOut = useMemo(
    () =>
      analyzeTextReading({
        text: debouncedText,
        wpm: effectiveWpm,
        cpm: safeParseNumber(cpm),
        speakingWpm: safeParseNumber(speakingWpm),
        forceCjkMode: useCjkMode,
      }),
    [debouncedText, effectiveWpm, cpm, speakingWpm, useCjkMode]
  );

  const passageStats = useMemo(
    () =>
      analyzeTextReading({
        text: copy.testPassage,
        wpm: effectiveWpm,
        cpm: safeParseNumber(cpm),
        speakingWpm: safeParseNumber(speakingWpm),
        forceCjkMode: isCjkLocale(locale),
      }),
    [copy.testPassage, effectiveWpm, cpm, speakingWpm, locale]
  );

  const correctCount = useMemo(() => {
    let c = 0;
    copy.quizQuestions.forEach((q, idx) => {
      if (answers[idx] === q.correctIndex) c++;
    });
    return c;
  }, [answers, copy.quizQuestions]);

  const testResult = useMemo(() => {
    if (finishedElapsedSec === null) return null;
    return calculateSpeedTestResult({
      wordCount: passageStats.wordCount,
      elapsedSeconds: finishedElapsedSec,
      correctCount,
      totalQuestions: copy.quizQuestions.length,
    });
  }, [finishedElapsedSec, passageStats.wordCount, correctCount, copy.quizQuestions.length]);

  const handleStartTest = () => {
    if (intervalRef.current !== null) window.clearInterval(intervalRef.current);
    setFinishedElapsedSec(null);
    setAnswers({});
    setElapsedSec(0);
    setTestRunning(true);
    startTimeRef.current = Date.now();
    intervalRef.current = window.setInterval(() => {
      if (startTimeRef.current !== null) {
        setElapsedSec((Date.now() - startTimeRef.current) / 1000);
      }
    }, 200);
  };

  const handleStopTest = () => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    const finalSec =
      startTimeRef.current !== null
        ? Math.max(1, (Date.now() - startTimeRef.current) / 1000)
        : Math.max(1, elapsedSec);
    setTestRunning(false);
    setElapsedSec(finalSec);
    setFinishedElapsedSec(finalSec);

    const res = calculateSpeedTestResult({
      wordCount: passageStats.wordCount,
      elapsedSeconds: finalSec,
      correctCount,
      totalQuestions: copy.quizQuestions.length,
    });
    const entry: TestHistoryItem = {
      id: `rt-${Date.now()}`,
      rawWpm: res.rawWpm,
      adjustedWpm: res.adjustedWpm,
      accuracyPct: res.accuracyPct,
      elapsedSec: Math.round(finalSec),
      at: Date.now(),
    };
    setTestHistory((prev) => {
      const next = [entry, ...prev].slice(0, 10);
      try {
        window.localStorage.setItem(TEST_HISTORY_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleResetTest = () => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    startTimeRef.current = null;
    setTestRunning(false);
    setElapsedSec(0);
    setFinishedElapsedSec(null);
    setAnswers({});
  };

  const handleClearHistory = () => {
    setTestHistory([]);
    try {
      window.localStorage.removeItem(TEST_HISTORY_KEY);
    } catch {
      // ignore
    }
  };

  const badgeText = copy.badgeTemplate.replace("{min}", String(textOut.badgeMinutes));

  const handleCopyBadge = async () => {
    try {
      await navigator.clipboard.writeText(badgeText);
      setCopiedBadge(true);
      window.setTimeout(() => setCopiedBadge(false), 2000);
    } catch {
      // ignore
    }
  };

  const buildSummaryText = (): string => {
    if (mode === "book" && bookOut.valid) {
      return `${bookOut.hours}${copy.hoursShort} ${bookOut.minutesRemainder}${copy.minutesShort} | ${bookOut.pagesPerHour} ${copy.pagesPerHourLabel} | ${bookOut.daysToFinish} ${copy.daysToFinishLabel}`;
    }
    if (mode === "text") {
      return `${textOut.wordCount} ${copy.wordCountLabel} | ${textOut.silentMinutes} ${copy.minutesShort}`;
    }
    if (testResult) {
      return `${testResult.rawWpm} WPM (${testResult.accuracyPct}%)`;
    }
    return copy.title;
  };

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(buildSummaryText());
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleResetAll = () => {
    setInputMode("pages");
    setPages("300");
    setWordsPerPage(String(DEFAULT_WORDS_PER_PAGE));
    setTotalWords("75000");
    setSpeedPreset("average");
    setCustomWpm(String(READING_SPEED_PRESETS.average));
    setDailyMinutes("20");
    setStartDate(getTodayUtcIso());
    setPastedText("");
    handleResetTest();
  };

  const scheduleColumns: readonly DataTableColumn<BookScheduleOption>[] = useMemo(
    () => [
      { key: "dm", header: copy.colDailyMin, align: "end", csvValue: (r) => r.dailyMinutes, render: (r) => <bdi dir="ltr" className="font-semibold">{r.dailyMinutes}</bdi> },
      { key: "days", header: copy.colDays, align: "end", csvValue: (r) => r.daysToFinish, render: (r) => <bdi dir="ltr">{numFmt.format(r.daysToFinish)}</bdi> },
      { key: "ppd", header: copy.colPagesDay, align: "end", csvValue: (r) => r.pagesPerDay, render: (r) => <bdi dir="ltr">{numFmt.format(r.pagesPerDay)}</bdi> },
      { key: "date", header: copy.colFinishDate, csvValue: (r) => r.finishDateIso, render: (r) => <span>{formatLocalizedDate(r.finishDateIso, locale)}</span> },
    ],
    [copy, locale, numFmt]
  );

  const modeOptions = useMemo(
    () => [
      { value: "book" as const, label: copy.modeBook },
      { value: "text" as const, label: copy.modeText },
      { value: "test" as const, label: copy.modeTest },
    ],
    [copy.modeBook, copy.modeText, copy.modeTest]
  );

  const inputModeOptions = useMemo(
    () => [
      { value: "pages" as const, label: copy.inputPages },
      { value: "words" as const, label: copy.inputWords },
    ],
    [copy.inputPages, copy.inputWords]
  );

  const presetOptions = useMemo(
    () => [
      { value: "slow" as const, label: copy.presetSlow },
      { value: "average" as const, label: copy.presetAverage },
      { value: "fast" as const, label: copy.presetFast },
      { value: "custom" as const, label: copy.presetCustom },
    ],
    [copy.presetSlow, copy.presetAverage, copy.presetFast, copy.presetCustom]
  );

  const inputsPanel = (
    <div className="space-y-4">
      <SegmentedControl<ReadingMode>
        options={modeOptions}
        value={mode}
        onChange={(v) => setMode(v)}
        ariaLabel={copy.title}
      />

      {mode === "book" && (
        <div className="space-y-3">
          <SegmentedControl<"pages" | "words">
            options={inputModeOptions}
            value={inputMode}
            onChange={(v) => setInputMode(v)}
            ariaLabel={copy.inputPages}
            compact
          />
          {inputMode === "pages" ? (
            <div className="grid grid-cols-2 gap-3">
              <NumberField id="rd-pages" label={copy.pagesLabel} value={pages} onChange={setPages} min={1} step="1" />
              <NumberField id="rd-wpp" label={copy.wordsPerPageLabel} value={wordsPerPage} onChange={setWordsPerPage} min={1} step="1" />
            </div>
          ) : (
            <NumberField id="rd-words" label={copy.totalWordsLabel} value={totalWords} onChange={setTotalWords} min={1} step="100" />
          )}

          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">{copy.wpmLabel}</span>
            <SegmentedControl<SpeedPreset>
              options={presetOptions}
              value={speedPreset}
              onChange={(v) => setSpeedPreset(v)}
              ariaLabel={copy.wpmLabel}
              compact
            />
          </div>
          {speedPreset === "custom" && (
            <NumberField id="rd-custom-wpm" label={copy.wpmLabel} value={customWpm} onChange={setCustomWpm} min={10} max={2000} step="1" />
          )}

          <div className="grid grid-cols-2 gap-3">
            <NumberField id="rd-daily" label={copy.dailyMinutesLabel} value={dailyMinutes} onChange={setDailyMinutes} min={1} step="1" />
            <DateField id="rd-start" label={copy.startDateLabel} value={startDate} onChange={setStartDate} />
          </div>

          <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/70">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white">{copy.goalHeading}</h3>
            <div className="grid grid-cols-2 gap-2">
              <NumberField id="rd-bpy" label={copy.booksPerYearLabel} value={booksPerYear} onChange={setBooksPerYear} min={1} step="1" />
              <NumberField id="rd-apb" label={copy.avgPagesBookLabel} value={avgPagesBook} onChange={setAvgPagesBook} min={1} step="10" />
            </div>
          </div>
        </div>
      )}

      {mode === "text" && (
        <div className="space-y-3">
          <div className="space-y-1.5">
            <label htmlFor="rd-paste" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
              {copy.pasteLabel}
            </label>
            <textarea
              id="rd-paste"
              rows={7}
              value={pastedText}
              onChange={(e) => setPastedText(e.target.value)}
              placeholder={copy.pastePlaceholder}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-xs leading-relaxed text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
            />
            {pastedText.length > 100_000 && (
              <p className="text-[11px] text-amber-700 dark:text-amber-300">{copy.largeTextNote}</p>
            )}
          </div>
          <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-700 dark:text-slate-200">
            <input
              type="checkbox"
              checked={useCjkMode}
              onChange={(e) => setUseCjkMode(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-amber-500"
            />
            <span>{copy.cjkModeToggle}</span>
          </label>
          <div className="grid grid-cols-2 gap-3">
            {useCjkMode ? (
              <NumberField id="rd-cpm" label={copy.cpmLabel} value={cpm} onChange={setCpm} min={50} max={2000} step="10" />
            ) : (
              <NumberField id="rd-wpm-t" label={copy.wpmLabel} value={customWpm} onChange={(v) => { setSpeedPreset("custom"); setCustomWpm(v); }} min={50} max={2000} step="10" />
            )}
            <NumberField id="rd-speak" label={copy.speakingWpmLabel} value={speakingWpm} onChange={setSpeakingWpm} min={50} max={400} step="5" />
          </div>
        </div>
      )}

      {mode === "test" && (
        <div className="space-y-3">
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">{copy.testIntro}</p>
          <div className="flex flex-wrap gap-2">
            {!testRunning ? (
              <button
                type="button"
                onClick={handleStartTest}
                className="rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400"
              >
                {copy.startTestButton}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleStopTest}
                className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
              >
                {copy.stopTestButton}
              </button>
            )}
            <button
              type="button"
              onClick={handleResetTest}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-[#08111a]"
            >
              {copy.resetTestButton}
            </button>
          </div>
          <ResultCard label={copy.elapsedLabel} value={`${elapsedSec.toFixed(1)} s`} tone="sky" />
          <p className="text-[11px] text-slate-500 dark:text-slate-400">{copy.benchmarkCaveat}</p>
        </div>
      )}

      <button
        type="button"
        onClick={handleResetAll}
        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold hover:border-amber-500 dark:border-slate-700 dark:bg-[#08111a]"
      >
        {copy.resetLabel}
      </button>
    </div>
  );

  const resultsPanel = (
    <div className="space-y-4">
      {mode === "book" && (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <ResultCard
              label={copy.totalTimeLabel}
              value={`${bookOut.hours} ${copy.hoursShort} ${bookOut.minutesRemainder} ${copy.minutesShort}`}
              subtext={`${numFmt.format(bookOut.totalMinutes)} ${copy.minutesShort} · ${numFmt.format(bookOut.totalWords)}`}
              highlight
              ltrValue={false}
            />
            <ResultCard
              label={copy.finishDateLabel}
              value={bookOut.valid ? formatLocalizedDate(bookOut.finishDateIso, locale) : "—"}
              subtext={`${numFmt.format(bookOut.daysToFinish)} ${copy.daysToFinishLabel}`}
              tone="emerald"
              ltrValue={false}
            />
            <ResultCard label={copy.pagesPerHourLabel} value={numFmt.format(bookOut.pagesPerHour)} tone="sky" />
            <ResultCard label={copy.pagesPerDayLabel} value={numFmt.format(bookOut.pagesPerDay)} />
            <ResultCard
              label={copy.goalDailyMinLabel}
              value={goalOut.valid ? `${numFmt.format(goalOut.requiredDailyMinutes)} ${copy.minutesShort}` : "—"}
              tone="amber"
              ltrValue={false}
            />
          </div>
          {bookOut.scheduleOptions.length > 0 && (
            <DataTable
              caption={copy.scheduleCaption}
              columns={scheduleColumns}
              rows={bookOut.scheduleOptions}
              rowKey={(r) => String(r.dailyMinutes)}
            />
          )}
        </>
      )}

      {mode === "text" && (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <ResultCard
              label={copy.silentTimeLabel}
              value={`${numFmt.format(textOut.silentMinutes)} ${copy.minutesShort}`}
              highlight
              ltrValue={false}
            />
            <ResultCard
              label={copy.speakingTimeLabel}
              value={`${numFmt.format(textOut.speakingMinutes)} ${copy.minutesShort}`}
              tone="sky"
              ltrValue={false}
            />
            <ResultCard label={copy.wordCountLabel} value={numFmt.format(textOut.wordCount)} />
            <ResultCard label={copy.charCountLabel} value={numFmt.format(textOut.charCount)} />
            {textOut.cjkCharCount > 0 && (
              <ResultCard label={copy.cjkCharCountLabel} value={numFmt.format(textOut.cjkCharCount)} tone="emerald" />
            )}
            <ResultCard
              label={copy.levelHintLabel}
              value={
                textOut.levelHint === "easy"
                  ? copy.levelEasy
                  : textOut.levelHint === "dense"
                    ? copy.levelDense
                    : copy.levelStandard
              }
              ltrValue={false}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/75">
            <div className="space-y-0.5">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">{copy.badgeSnippetHeading}</div>
              <span className="inline-flex rounded-md bg-amber-500/15 px-2.5 py-1 text-xs font-bold text-amber-900 dark:text-amber-200">
                {badgeText}
              </span>
            </div>
            <button
              type="button"
              onClick={handleCopyBadge}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold hover:border-amber-500 dark:border-slate-700 dark:bg-[#0d1924]"
            >
              {copiedBadge ? copy.copiedLabel : copy.copyBadgeLabel}
            </button>
          </div>
        </div>
      )}

      {mode === "test" && (
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 text-sm leading-relaxed text-slate-800 dark:border-slate-800 dark:bg-[#08111a]/80 dark:text-slate-100">
            {copy.testPassage}
          </div>

          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0d1924]">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white">{copy.quizHeading}</h3>
            {copy.quizQuestions.map((q, qi) => (
              <div key={qi} className="space-y-1.5">
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {qi + 1}. {q.prompt}
                </p>
                <div className="flex flex-wrap gap-2">
                  {q.options.map((opt, oi) => (
                    <button
                      key={oi}
                      type="button"
                      onClick={() => setAnswers((prev) => ({ ...prev, [qi]: oi }))}
                      className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                        answers[qi] === oi
                          ? "border-amber-500 bg-amber-500/20 text-amber-900 dark:text-amber-200"
                          : "border-slate-200 bg-slate-50 text-slate-700 hover:border-amber-400 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-300"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {testResult && (
            <div className="grid gap-3 sm:grid-cols-2">
              <ResultCard label={copy.rawWpmLabel} value={`${testResult.rawWpm} WPM`} highlight />
              <ResultCard label={copy.adjustedWpmLabel} value={`${testResult.adjustedWpm} WPM`} tone="emerald" />
              <ResultCard label={copy.accuracyLabel} value={`${testResult.accuracyPct}%`} tone="sky" />
              <ResultCard
                label={copy.benchmarkLabel}
                value={
                  testResult.band === "slow"
                    ? copy.benchmarkSlow
                    : testResult.band === "fast"
                      ? copy.benchmarkFast
                      : copy.benchmarkAverage
                }
                ltrValue={false}
              />
            </div>
          )}

          {testHistory.length > 0 && (
            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/70">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-900 dark:text-white">{copy.testHistoryHeading}</h3>
                <button type="button" onClick={handleClearHistory} className="text-[11px] font-semibold text-rose-600 hover:underline">
                  {copy.clearHistoryLabel}
                </button>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {testHistory.map((h) => (
                  <div key={h.id} className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[11px] dark:border-slate-700 dark:bg-[#0d1924]">
                    <bdi dir="ltr" className="font-bold">{h.rawWpm} WPM</bdi>
                    <bdi dir="ltr" className="text-slate-500">{h.accuracyPct}% · {h.elapsedSec}s</bdi>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );

  return (
    <CalculatorShell
      dir={dir}
      badge={useCjkMode ? "CPM" : "WPM"}
      title={copy.title}
      subtitle={copy.subtitle}
      actions={
        <>
          <button
            type="button"
            onClick={handleCopySummary}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold hover:border-amber-500 dark:border-slate-700 dark:bg-[#08111a]"
          >
            {copiedSummary ? copy.copiedLabel : copy.copySummaryLabel}
          </button>
          <ShareButton
            label={copy.shareLinkLabel}
            copiedLabel={copy.copiedLabel}
            shareTitle={copy.title}
            shareText={buildSummaryText()}
          />
        </>
      }
      inputsPanel={inputsPanel}
      resultsPanel={resultsPanel}
      footerSlot={
        <p className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-[11px] leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-[#08111a]/70 dark:text-slate-300">
          {copy.clientSideNote}
        </p>
      }
    />
  );
}
