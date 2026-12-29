/**
 * Pure UTC day-number date difference, business-days & add/subtract math engine.
 * Reuses shared calendar helpers from ageMath.ts to avoid duplicating date logic.
 * Supports years 1..9999 safely using setUTCFullYear (never 2-digit 1900s coercion).
 */

import {
  computeDateBreakdown,
  daysInMonth,
  isLeapYear,
  type AgeBreakdown,
  type LocalDateParts,
} from "./ageMath";
import {
  getCountryHolidaysForYear,
  type HolidayNameKey,
  type SupportedCountryCode,
} from "./holidayConfig";

export type DateDiffMode = "diff" | "business" | "addSub";
export type WorkWeekMask = readonly [
  boolean,
  boolean,
  boolean,
  boolean,
  boolean,
  boolean,
  boolean,
]; // 0=Sun..6=Sat

export type WorkWeekPreset = "monFri" | "sunThu" | "satWed" | "monSat" | "custom";

export const WORK_WEEK_PRESETS: Record<
  Exclude<WorkWeekPreset, "custom">,
  WorkWeekMask
> = {
  monFri: [false, true, true, true, true, true, false],
  sunThu: [true, true, true, true, true, false, false],
  satWed: [true, true, true, true, false, false, true],
  monSat: [false, true, true, true, true, true, true],
};

export interface CustomHolidayEntry {
  id: string;
  ymd: string;
  label: string;
}

export interface ExcludedHolidayItem {
  ymd: string;
  nameKey?: HolidayNameKey;
  customLabel?: string;
  isLunarEstimated: boolean;
}

export type DateDiffErrorKey =
  | "invalidStart"
  | "invalidEnd"
  | "yearOutOfRange"
  | "noWorkdaysSelected"
  | "rangeTooLarge"
  | "invalidDelta";

const MS_PER_DAY = 86_400_000;
const ISO_WIDE_RE = /^(\d{1,4})-(\d{2})-(\d{2})$/;
const MAX_SAFE_YEAR_SPAN = 100;

export function parseWideDate(raw: string): LocalDateParts | null {
  const m = ISO_WIDE_RE.exec(raw.trim());
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  if (!Number.isInteger(year) || year < 1 || year > 9999) return null;
  if (!Number.isInteger(month) || month < 1 || month > 12) return null;
  if (!Number.isInteger(day) || day < 1 || day > daysInMonth(year, month)) {
    return null;
  }
  return { year, month, day };
}

export function formatWideISO(parts: LocalDateParts): string {
  const y = String(parts.year).padStart(4, "0");
  const m = String(parts.month).padStart(2, "0");
  const d = String(parts.day).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function toWideUtcDay(parts: LocalDateParts): number {
  const dt = new Date(0);
  dt.setUTCFullYear(parts.year, parts.month - 1, parts.day);
  dt.setUTCHours(0, 0, 0, 0);
  return Math.floor(dt.getTime() / MS_PER_DAY);
}

export function fromWideUtcDay(utcDay: number): LocalDateParts {
  const dt = new Date(utcDay * MS_PER_DAY);
  return {
    year: dt.getUTCFullYear(),
    month: dt.getUTCMonth() + 1,
    day: dt.getUTCDate(),
  };
}

/** Returns weekday index 0=Sun..6=Sat for any UTC day number (1970-01-01 was Thursday=4). */
export function weekdayFromUtcDay(utcDay: number): number {
  return (((utcDay + 4) % 7) + 7) % 7;
}

export function getIsoWeekNumber(parts: LocalDateParts): {
  isoYear: number;
  week: number;
} {
  const target = new Date(0);
  target.setUTCFullYear(parts.year, parts.month - 1, parts.day);
  target.setUTCHours(0, 0, 0, 0);
  // Shift to nearest Thursday: current date + 4 - current day number (Mon=1..Sun=7)
  const dayNr = (target.getUTCDay() + 6) % 7;
  target.setUTCDate(target.getUTCDate() - dayNr + 3);
  const isoYear = target.getUTCFullYear();
  const firstThu = new Date(0);
  firstThu.setUTCFullYear(isoYear, 0, 4);
  const firstDayNr = (firstThu.getUTCDay() + 6) % 7;
  firstThu.setUTCDate(firstThu.getUTCDate() - firstDayNr + 3);
  const week =
    1 + Math.round((target.getTime() - firstThu.getTime()) / (7 * MS_PER_DAY));
  return { isoYear, week };
}

export function getDayOfYear(parts: LocalDateParts): number {
  const start = toWideUtcDay({ year: parts.year, month: 1, day: 1 });
  return toWideUtcDay(parts) - start + 1;
}

export function getQuarter(parts: LocalDateParts): 1 | 2 | 3 | 4 {
  return (Math.floor((parts.month - 1) / 3) + 1) as 1 | 2 | 3 | 4;
}

/**
 * O(1) loop-free weekday count across an inclusive UTC day range [startDay, endDay].
 */
export function countWorkingDaysLoopFree(
  startDay: number,
  endDay: number,
  workWeek: WorkWeekMask
): number {
  if (endDay < startDay) return 0;
  const totalDays = endDay - startDay + 1;
  const fullWeeks = Math.floor(totalDays / 7);
  const remainder = totalDays % 7;

  let workDaysPerWeek = 0;
  for (let i = 0; i < 7; i++) {
    if (workWeek[i]) workDaysPerWeek++;
  }

  let count = fullWeeks * workDaysPerWeek;
  const startDow = weekdayFromUtcDay(startDay);
  for (let r = 0; r < remainder; r++) {
    if (workWeek[(startDow + r) % 7]) count++;
  }
  return count;
}

/** Builds a deduplicated map of holidays keyed by YYYY-MM-DD for a year range. */
export function collectHolidaysInRange(
  startParts: LocalDateParts,
  endParts: LocalDateParts,
  country: SupportedCountryCode | "none",
  customHolidays: readonly CustomHolidayEntry[]
): Map<string, ExcludedHolidayItem> {
  const map = new Map<string, ExcludedHolidayItem>();
  if (country !== "none") {
    const startYear = Math.max(1, startParts.year);
    const endYear = Math.min(9999, endParts.year);
    // Avoid massive loops if user enters extreme spans
    if (endYear - startYear <= MAX_SAFE_YEAR_SPAN) {
      for (let y = startYear; y <= endYear; y++) {
        for (const h of getCountryHolidaysForYear(country, y)) {
          if (!map.has(h.ymd)) {
            map.set(h.ymd, {
              ymd: h.ymd,
              nameKey: h.nameKey,
              isLunarEstimated: h.isLunarEstimated,
            });
          }
        }
      }
    }
  }
  for (const ch of customHolidays) {
    const p = parseWideDate(ch.ymd);
    if (!p) continue;
    const normalized = formatWideISO(p);
    // Custom holidays override or add uniquely
    map.set(normalized, {
      ymd: normalized,
      customLabel: ch.label.trim().slice(0, 80) || "Custom holiday",
      isLunarEstimated: false,
    });
  }
  return map;
}

export interface DateDiffResult {
  valid: true;
  swapped: boolean;
  start: LocalDateParts;
  end: LocalDateParts;
  startIso: string;
  endIso: string;
  inclusive: boolean;
  totalDays: number;
  weeks: number;
  remainingDaysAfterWeeks: number;
  breakdown: AgeBreakdown;
  totalMonthsApprox: number;
  remainingDaysInMonths: number;
  totalHours: number | null;
  totalMinutes: number | null;
  startMeta: { isoWeek: number; isoYear: number; dayOfYear: number; quarter: 1 | 2 | 3 | 4; weekday: number };
  endMeta: { isoWeek: number; isoYear: number; dayOfYear: number; quarter: 1 | 2 | 3 | 4; weekday: number };
}

export interface DateErrorResult {
  valid: false;
  error: DateDiffErrorKey;
}

function parseTimeMinutes(raw?: string): number | null {
  if (!raw || !raw.trim()) return null;
  const m = /^(\d{2}):(\d{2})$/.exec(raw.trim());
  if (!m) return null;
  const hh = Number(m[1]);
  const mm = Number(m[2]);
  if (hh < 0 || hh > 23 || mm < 0 || mm > 59) return null;
  return hh * 60 + mm;
}

export function calculateDateDifference(params: {
  startRaw: string;
  endRaw: string;
  inclusive: boolean;
  startTime?: string;
  endTime?: string;
}): DateDiffResult | DateErrorResult {
  const s = parseWideDate(params.startRaw);
  if (!s) return { valid: false, error: "invalidStart" };
  const e = parseWideDate(params.endRaw);
  if (!e) return { valid: false, error: "invalidEnd" };

  let start = s;
  let end = e;
  let sDay = toWideUtcDay(start);
  let eDay = toWideUtcDay(end);
  let swapped = false;
  if (sDay > eDay) {
    swapped = true;
    start = e;
    end = s;
    const tmp = sDay;
    sDay = eDay;
    eDay = tmp;
  }

  const rawDiff = eDay - sDay;
  const totalDays = params.inclusive ? rawDiff + 1 : rawDiff;

  // For calendar breakdown, inclusive mode treats end as +1 day when matching day-span expectations
  const breakdownEnd = params.inclusive ? fromWideUtcDay(eDay + 1) : end;
  const breakdown = computeDateBreakdown(start, breakdownEnd);

  const weeks = Math.floor(totalDays / 7);
  const remainingDaysAfterWeeks = totalDays % 7;

  const stMin = parseTimeMinutes(params.startTime);
  const etMin = parseTimeMinutes(params.endTime);
  let totalHours: number | null = null;
  let totalMinutes: number | null = null;
  if (stMin !== null && etMin !== null) {
    const mins = Math.max(0, rawDiff * 1440 + (swapped ? stMin - etMin : etMin - stMin));
    totalMinutes = mins;
    totalHours = mins / 60;
  }

  const startIsoInfo = getIsoWeekNumber(start);
  const endIsoInfo = getIsoWeekNumber(end);

  return {
    valid: true,
    swapped,
    start,
    end,
    startIso: formatWideISO(start),
    endIso: formatWideISO(end),
    inclusive: params.inclusive,
    totalDays,
    weeks,
    remainingDaysAfterWeeks,
    breakdown,
    totalMonthsApprox: breakdown.years * 12 + breakdown.months,
    remainingDaysInMonths: breakdown.days,
    totalHours,
    totalMinutes,
    startMeta: {
      isoWeek: startIsoInfo.week,
      isoYear: startIsoInfo.isoYear,
      dayOfYear: getDayOfYear(start),
      quarter: getQuarter(start),
      weekday: weekdayFromUtcDay(sDay),
    },
    endMeta: {
      isoWeek: endIsoInfo.week,
      isoYear: endIsoInfo.isoYear,
      dayOfYear: getDayOfYear(end),
      quarter: getQuarter(end),
      weekday: weekdayFromUtcDay(eDay),
    },
  };
}

export interface BusinessDaysResult {
  valid: true;
  swapped: boolean;
  startIso: string;
  endIso: string;
  inclusive: boolean;
  calendarDays: number;
  weekendDays: number;
  holidaysExcluded: ExcludedHolidayItem[];
  holidaysOnWeekend: number;
  workingDays: number;
  workingHours: number;
  hasLunarEstimate: boolean;
}

export function calculateBusinessDays(params: {
  startRaw: string;
  endRaw: string;
  inclusive: boolean;
  workWeek: WorkWeekMask;
  country: SupportedCountryCode | "none";
  customHolidays: readonly CustomHolidayEntry[];
  hoursPerDay: number;
}): BusinessDaysResult | DateErrorResult {
  const s = parseWideDate(params.startRaw);
  if (!s) return { valid: false, error: "invalidStart" };
  const e = parseWideDate(params.endRaw);
  if (!e) return { valid: false, error: "invalidEnd" };

  if (!params.workWeek.some(Boolean)) {
    return { valid: false, error: "noWorkdaysSelected" };
  }

  let start = s;
  let end = e;
  let sDay = toWideUtcDay(start);
  let eDay = toWideUtcDay(end);
  let swapped = false;
  if (sDay > eDay) {
    swapped = true;
    start = e;
    end = s;
    const tmp = sDay;
    sDay = eDay;
    eDay = tmp;
  }

  if (end.year - start.year > MAX_SAFE_YEAR_SPAN) {
    return { valid: false, error: "rangeTooLarge" };
  }

  // Inclusive range is [sDay, eDay]; exclusive drops the final day -> [sDay, eDay - 1]
  const effEndDay = params.inclusive ? eDay : eDay - 1;
  const calendarDays = Math.max(0, effEndDay - sDay + 1);

  if (calendarDays === 0) {
    return {
      valid: true,
      swapped,
      startIso: formatWideISO(start),
      endIso: formatWideISO(end),
      inclusive: params.inclusive,
      calendarDays: 0,
      weekendDays: 0,
      holidaysExcluded: [],
      holidaysOnWeekend: 0,
      workingDays: 0,
      workingHours: 0,
      hasLunarEstimate: false,
    };
  }

  const grossWorkDays = countWorkingDaysLoopFree(sDay, effEndDay, params.workWeek);
  const weekendDays = calendarDays - grossWorkDays;

  const holidayMap = collectHolidaysInRange(
    start,
    fromWideUtcDay(effEndDay),
    params.country,
    params.customHolidays
  );

  const holidaysExcluded: ExcludedHolidayItem[] = [];
  let holidaysOnWeekend = 0;

  for (const h of holidayMap.values()) {
    const hp = parseWideDate(h.ymd);
    if (!hp) continue;
    const hDay = toWideUtcDay(hp);
    if (hDay < sDay || hDay > effEndDay) continue;
    const dow = weekdayFromUtcDay(hDay);
    if (params.workWeek[dow]) {
      holidaysExcluded.push(h);
    } else {
      holidaysOnWeekend++;
    }
  }
  holidaysExcluded.sort((a, b) => a.ymd.localeCompare(b.ymd));

  const workingDays = Math.max(0, grossWorkDays - holidaysExcluded.length);
  const safeHours = Number.isFinite(params.hoursPerDay)
    ? Math.max(0, Math.min(24, params.hoursPerDay))
    : 8;

  return {
    valid: true,
    swapped,
    startIso: formatWideISO(start),
    endIso: formatWideISO(end),
    inclusive: params.inclusive,
    calendarDays,
    weekendDays,
    holidaysExcluded,
    holidaysOnWeekend,
    workingDays,
    workingHours: Number((workingDays * safeHours).toFixed(2)),
    hasLunarEstimate: holidaysExcluded.some((h) => h.isLunarEstimated),
  };
}

export interface AddSubtractResult {
  valid: true;
  startIso: string;
  resultIso: string;
  resultParts: LocalDateParts;
  resultWeekday: number;
  isoWeek: number;
  isoYear: number;
  dayOfYear: number;
  quarter: 1 | 2 | 3 | 4;
  delta: number;
  unit: "calendar" | "business";
  skippedHolidays: ExcludedHolidayItem[];
  calendarDaysSpanned: number;
}

export function addOrSubtractDays(params: {
  startRaw: string;
  delta: number;
  unit: "calendar" | "business";
  workWeek: WorkWeekMask;
  country: SupportedCountryCode | "none";
  customHolidays: readonly CustomHolidayEntry[];
}): AddSubtractResult | DateErrorResult {
  const start = parseWideDate(params.startRaw);
  if (!start) return { valid: false, error: "invalidStart" };

  if (!Number.isFinite(params.delta) || Math.abs(Math.round(params.delta)) > 36500) {
    return { valid: false, error: "invalidDelta" };
  }
  const delta = Math.round(params.delta);
  const startDay = toWideUtcDay(start);

  if (params.unit === "calendar" || delta === 0) {
    const resultDay = startDay + delta;
    const resultParts = fromWideUtcDay(resultDay);
    if (resultParts.year < 1 || resultParts.year > 9999) {
      return { valid: false, error: "yearOutOfRange" };
    }
    const isoInfo = getIsoWeekNumber(resultParts);
    return {
      valid: true,
      startIso: formatWideISO(start),
      resultIso: formatWideISO(resultParts),
      resultParts,
      resultWeekday: weekdayFromUtcDay(resultDay),
      isoWeek: isoInfo.week,
      isoYear: isoInfo.isoYear,
      dayOfYear: getDayOfYear(resultParts),
      quarter: getQuarter(resultParts),
      delta,
      unit: params.unit,
      skippedHolidays: [],
      calendarDaysSpanned: Math.abs(delta),
    };
  }

  if (!params.workWeek.some(Boolean)) {
    return { valid: false, error: "noWorkdaysSelected" };
  }

  // Start date is day zero; step forward or backward skipping non-working days and holidays
  const step = delta > 0 ? 1 : -1;
  const target = Math.abs(delta);
  const estimatedCalendarSpan = Math.ceil(target * 2.2) + 30;
  const boundA = startDay;
  const boundB = startDay + step * estimatedCalendarSpan;
  const minParts = fromWideUtcDay(Math.min(boundA, boundB));
  const maxParts = fromWideUtcDay(Math.max(boundA, boundB));

  const holidayMap = collectHolidaysInRange(
    minParts,
    maxParts,
    params.country,
    params.customHolidays
  );

  let currentDay = startDay;
  let counted = 0;
  const skippedHolidays: ExcludedHolidayItem[] = [];
  let safetyCounter = 0;

  while (counted < target && safetyCounter < 100000) {
    currentDay += step;
    safetyCounter++;
    const dow = weekdayFromUtcDay(currentDay);
    if (!params.workWeek[dow]) continue;
    const curParts = fromWideUtcDay(currentDay);
    const curIso = formatWideISO(curParts);
    const hol = holidayMap.get(curIso);
    if (hol) {
      skippedHolidays.push(hol);
      continue;
    }
    counted++;
  }

  const resultParts = fromWideUtcDay(currentDay);
  if (resultParts.year < 1 || resultParts.year > 9999) {
    return { valid: false, error: "yearOutOfRange" };
  }
  const isoInfo = getIsoWeekNumber(resultParts);

  return {
    valid: true,
    startIso: formatWideISO(start),
    resultIso: formatWideISO(resultParts),
    resultParts,
    resultWeekday: weekdayFromUtcDay(currentDay),
    isoWeek: isoInfo.week,
    isoYear: isoInfo.isoYear,
    dayOfYear: getDayOfYear(resultParts),
    quarter: getQuarter(resultParts),
    delta,
    unit: "business",
    skippedHolidays,
    calendarDaysSpanned: Math.abs(currentDay - startDay),
  };
}

export { isLeapYear, daysInMonth, type LocalDateParts };
