/**
 * Reading Time, Book Finish-Date, Unicode/CJK Text Analyzer & Speed Test engine.
 * Reuses shared decimal rounding utility from Phase 1 percentMath.ts.
 */

import { roundDecimal } from "./percentMath";

export const READING_SPEED_PRESETS = {
  slow: 200,
  average: 238, // Adult silent non-fiction English baseline
  fast: 300,
} as const;

export const DEFAULT_WORDS_PER_PAGE = 250;
export const DEFAULT_SPEAKING_WPM = 140;
export const DAILY_MINUTE_SCHEDULE_OPTIONS = [10, 20, 30, 45, 60] as const;

export type CjkLocale = "zh" | "ja" | "ko";

export const CJK_CPM_PRESETS: Record<
  CjkLocale,
  { min: number; defaultCpm: number; max: number }
> = {
  zh: { min: 300, defaultCpm: 400, max: 500 },
  ja: { min: 400, defaultCpm: 500, max: 600 },
  ko: { min: 200, defaultCpm: 250, max: 300 },
};

export function isCjkLocale(locale: string): locale is CjkLocale {
  return locale === "zh" || locale === "ja" || locale === "ko";
}

export interface BookReadingInput {
  inputMode: "pages" | "words";
  pages: number;
  wordsPerPage: number;
  totalWords: number;
  wpm: number;
  dailyMinutes: number;
  startDateIso?: string;
}

export interface BookScheduleOption {
  dailyMinutes: number;
  daysToFinish: number;
  pagesPerDay: number;
  finishDateIso: string;
}

export interface BookReadingOutput {
  valid: boolean;
  totalWords: number;
  totalMinutes: number;
  hours: number;
  minutesRemainder: number;
  pagesPerHour: number;
  pagesPerDay: number;
  daysToFinish: number;
  finishDateIso: string;
  scheduleOptions: BookScheduleOption[];
}

function addDaysToIsoUtc(iso: string, deltaDays: number): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  const base = m
    ? new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12, 0, 0))
    : new Date();
  base.setUTCDate(base.getUTCDate() + Math.max(0, Math.round(deltaDays)));
  const y = String(base.getUTCFullYear()).padStart(4, "0");
  const mo = String(base.getUTCMonth() + 1).padStart(2, "0");
  const d = String(base.getUTCDate()).padStart(2, "0");
  return `${y}-${mo}-${d}`;
}

export function getTodayUtcIso(): string {
  const now = new Date();
  return `${String(now.getUTCFullYear()).padStart(4, "0")}-${String(
    now.getUTCMonth() + 1
  ).padStart(2, "0")}-${String(now.getUTCDate()).padStart(2, "0")}`;
}

export function calculateBookReadingTime(input: BookReadingInput): BookReadingOutput {
  const safeWpm = Number.isFinite(input.wpm) && input.wpm > 0 ? input.wpm : 0;
  const safeWpp =
    Number.isFinite(input.wordsPerPage) && input.wordsPerPage > 0
      ? input.wordsPerPage
      : DEFAULT_WORDS_PER_PAGE;
  const safeDaily =
    Number.isFinite(input.dailyMinutes) && input.dailyMinutes > 0
      ? input.dailyMinutes
      : 0;

  const totalWords =
    input.inputMode === "pages"
      ? Math.max(0, Number.isFinite(input.pages) ? input.pages : 0) * safeWpp
      : Math.max(0, Number.isFinite(input.totalWords) ? input.totalWords : 0);

  if (safeWpm <= 0 || totalWords <= 0) {
    return {
      valid: false,
      totalWords: 0,
      totalMinutes: 0,
      hours: 0,
      minutesRemainder: 0,
      pagesPerHour: safeWpm > 0 ? roundDecimal((60 * safeWpm) / safeWpp, 1) : 0,
      pagesPerDay: 0,
      daysToFinish: 0,
      finishDateIso: input.startDateIso || getTodayUtcIso(),
      scheduleOptions: [],
    };
  }

  const totalMinutes = totalWords / safeWpm;
  const roundedTotalMin = roundDecimal(totalMinutes, 1);
  const wholeMinutes = Math.round(totalMinutes);
  const hours = Math.floor(wholeMinutes / 60);
  const minutesRemainder = wholeMinutes % 60;
  const pagesPerHour = (60 * safeWpm) / safeWpp;
  const daysToFinish = safeDaily > 0 ? Math.ceil(totalMinutes / safeDaily) : 0;
  const pagesPerDay = safeDaily > 0 ? (pagesPerHour * safeDaily) / 60 : 0;
  const startIso =
    input.startDateIso && /^\d{4}-\d{2}-\d{2}$/.test(input.startDateIso)
      ? input.startDateIso
      : getTodayUtcIso();

  const finishDateIso =
    daysToFinish > 0 ? addDaysToIsoUtc(startIso, Math.max(0, daysToFinish - 1)) : startIso;

  const scheduleOptions: BookScheduleOption[] = DAILY_MINUTE_SCHEDULE_OPTIONS.map(
    (dm) => {
      const days = Math.ceil(totalMinutes / dm);
      return {
        dailyMinutes: dm,
        daysToFinish: days,
        pagesPerDay: roundDecimal((pagesPerHour * dm) / 60, 1),
        finishDateIso: addDaysToIsoUtc(startIso, Math.max(0, days - 1)),
      };
    }
  );

  return {
    valid: true,
    totalWords: Math.round(totalWords),
    totalMinutes: roundedTotalMin,
    hours,
    minutesRemainder,
    pagesPerHour: roundDecimal(pagesPerHour, 1),
    pagesPerDay: roundDecimal(pagesPerDay, 1),
    daysToFinish,
    finishDateIso,
    scheduleOptions,
  };
}

/** Reading Goal: How many daily minutes are required to finish N books/year? */
export function calculateReadingGoalDailyMinutes(params: {
  booksPerYear: number;
  avgPagesPerBook: number;
  wordsPerPage: number;
  wpm: number;
}): { valid: boolean; totalMinutesPerYear: number; requiredDailyMinutes: number } {
  const { booksPerYear, avgPagesPerBook, wordsPerPage, wpm } = params;
  if (
    !Number.isFinite(booksPerYear) ||
    booksPerYear <= 0 ||
    !Number.isFinite(avgPagesPerBook) ||
    avgPagesPerBook <= 0 ||
    !Number.isFinite(wordsPerPage) ||
    wordsPerPage <= 0 ||
    !Number.isFinite(wpm) ||
    wpm <= 0
  ) {
    return { valid: false, totalMinutesPerYear: 0, requiredDailyMinutes: 0 };
  }
  const totalWords = booksPerYear * avgPagesPerBook * wordsPerPage;
  const totalMinutesPerYear = totalWords / wpm;
  return {
    valid: true,
    totalMinutesPerYear: roundDecimal(totalMinutesPerYear, 1),
    requiredDailyMinutes: roundDecimal(totalMinutesPerYear / 365, 1),
  };
}

// Unicode-safe character and word counting (chunked for very large texts > 1M chars)
const CJK_CHAR_RE = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/gu;
const NON_CJK_WORD_RE = /[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu;
const SENTENCE_RE = /[.!?。！？؟]+/g;
const CHUNK_SIZE = 250_000;

export interface TextAnalysisOutput {
  charCount: number;
  charCountNoSpaces: number;
  wordCount: number;
  cjkCharCount: number;
  usesCjkMode: boolean;
  sentenceCount: number;
  silentMinutes: number;
  speakingMinutes: number;
  badgeMinutes: number;
  avgWordLength: number;
  levelHint: "easy" | "standard" | "dense";
}

export function countTextStatsChunked(text: string): {
  charCount: number;
  charCountNoSpaces: number;
  wordCount: number;
  cjkCharCount: number;
  nonCjkWordChars: number;
  sentenceCount: number;
} {
  if (!text) {
    return {
      charCount: 0,
      charCountNoSpaces: 0,
      wordCount: 0,
      cjkCharCount: 0,
      nonCjkWordChars: 0,
      sentenceCount: 0,
    };
  }

  let charCount = 0;
  let charCountNoSpaces = 0;
  let wordCount = 0;
  let cjkCharCount = 0;
  let nonCjkWordChars = 0;
  let sentenceCount = 0;

  let offset = 0;
  while (offset < text.length) {
    let end = Math.min(offset + CHUNK_SIZE, text.length);
    // Avoid splitting a word across chunk boundaries
    if (end < text.length) {
      const wsIdx = text.indexOf(" ", end);
      if (wsIdx !== -1 && wsIdx - end < 64) {
        end = wsIdx + 1;
      }
    }
    const slice = text.slice(offset, end);
    charCount += slice.length;
    charCountNoSpaces += slice.replace(/\s+/g, "").length;

    const cjkMatches = slice.match(CJK_CHAR_RE);
    if (cjkMatches) cjkCharCount += cjkMatches.length;

    // Strip CJK scripts before counting whitespace/punctuation-delimited words
    const nonCjkSlice = slice.replace(CJK_CHAR_RE, " ");
    const wordMatches = nonCjkSlice.match(NON_CJK_WORD_RE);
    if (wordMatches) {
      wordCount += wordMatches.length;
      for (const w of wordMatches) nonCjkWordChars += w.length;
    }

    const sentMatches = slice.match(SENTENCE_RE);
    if (sentMatches) sentenceCount += sentMatches.length;

    offset = end;
  }

  return {
    charCount,
    charCountNoSpaces,
    wordCount,
    cjkCharCount,
    nonCjkWordChars,
    sentenceCount,
  };
}

export function analyzeTextReading(params: {
  text: string;
  wpm: number;
  cpm: number;
  speakingWpm: number;
  forceCjkMode?: boolean;
}): TextAnalysisOutput {
  const trimmed = params.text.trim();
  if (!trimmed) {
    return {
      charCount: 0,
      charCountNoSpaces: 0,
      wordCount: 0,
      cjkCharCount: 0,
      usesCjkMode: Boolean(params.forceCjkMode),
      sentenceCount: 0,
      silentMinutes: 0,
      speakingMinutes: 0,
      badgeMinutes: 0,
      avgWordLength: 0,
      levelHint: "easy",
    };
  }

  const stats = countTextStatsChunked(trimmed);
  const cjkRatio =
    stats.charCountNoSpaces > 0 ? stats.cjkCharCount / stats.charCountNoSpaces : 0;
  const usesCjkMode = params.forceCjkMode ?? cjkRatio >= 0.3;

  const safeWpm = Math.max(1, Number.isFinite(params.wpm) ? params.wpm : READING_SPEED_PRESETS.average);
  const safeCpm = Math.max(1, Number.isFinite(params.cpm) ? params.cpm : 400);
  const safeSpeak = Math.max(1, Number.isFinite(params.speakingWpm) ? params.speakingWpm : DEFAULT_SPEAKING_WPM);

  let silentMinutes = 0;
  let speakingMinutes = 0;

  if (usesCjkMode) {
    // Combine CJK character time + any embedded Latin/numeric word time
    silentMinutes = stats.cjkCharCount / safeCpm + stats.wordCount / safeWpm;
    speakingMinutes = stats.cjkCharCount / (safeCpm * 0.65) + stats.wordCount / safeSpeak;
  } else {
    const effectiveWords = stats.wordCount + stats.cjkCharCount / 2;
    silentMinutes = effectiveWords / safeWpm;
    speakingMinutes = effectiveWords / safeSpeak;
  }

  const avgWordLength = stats.wordCount > 0 ? stats.nonCjkWordChars / stats.wordCount : 0;
  const wordsPerSentence =
    stats.sentenceCount > 0 ? stats.wordCount / stats.sentenceCount : stats.wordCount;

  let levelHint: TextAnalysisOutput["levelHint"] = "standard";
  if (usesCjkMode) {
    levelHint = stats.cjkCharCount > 800 ? "dense" : "standard";
  } else if (avgWordLength >= 5.8 || wordsPerSentence >= 22) {
    levelHint = "dense";
  } else if (avgWordLength <= 4.5 && wordsPerSentence <= 13) {
    levelHint = "easy";
  }

  return {
    charCount: stats.charCount,
    charCountNoSpaces: stats.charCountNoSpaces,
    wordCount: usesCjkMode ? stats.cjkCharCount + stats.wordCount : stats.wordCount,
    cjkCharCount: stats.cjkCharCount,
    usesCjkMode,
    sentenceCount: stats.sentenceCount,
    silentMinutes: roundDecimal(silentMinutes, 2),
    speakingMinutes: roundDecimal(speakingMinutes, 2),
    badgeMinutes: Math.max(1, Math.ceil(silentMinutes)),
    avgWordLength: roundDecimal(avgWordLength, 1),
    levelHint,
  };
}

export interface SpeedTestResult {
  rawWpm: number;
  adjustedWpm: number;
  accuracyPct: number;
  band: "slow" | "average" | "fast";
}

export function calculateSpeedTestResult(params: {
  wordCount: number;
  elapsedSeconds: number;
  correctCount: number;
  totalQuestions: number;
}): SpeedTestResult {
  const minutes = Math.max(1 / 60, params.elapsedSeconds / 60);
  const rawWpm = params.wordCount / minutes;
  const accuracy =
    params.totalQuestions > 0
      ? Math.min(1, Math.max(0, params.correctCount / params.totalQuestions))
      : 1;
  const adjustedWpm = rawWpm * accuracy;

  let band: SpeedTestResult["band"] = "average";
  if (rawWpm < 210) band = "slow";
  else if (rawWpm >= 285) band = "fast";

  return {
    rawWpm: Math.round(rawWpm),
    adjustedWpm: Math.round(adjustedWpm),
    accuracyPct: Math.round(accuracy * 100),
    band,
  };
}
