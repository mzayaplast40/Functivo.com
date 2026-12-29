/**
 * Event & Holiday Countdown math engine (DST-safe, timezone-aware, XSS-safe sharing).
 * Reuses holidayConfig.ts (Easter, nth-weekday, lunar tables) and dateDiffMath.ts
 * (business-days-left counter).
 */

import { isLeapYear } from "./ageMath";
import {
  calculateBusinessDays,
  formatWideISO,
  WORK_WEEK_PRESETS,
} from "./dateDiffMath";
import {
  computeEasterSunday,
  computeNthWeekdayOfMonth,
  getCountryNationalDay,
  LUNAR_DATES_TABLE,
  type SupportedCountryCode,
} from "./holidayConfig";

export type CountdownPresetId =
  | "new-year"
  | "valentines"
  | "easter"
  | "mothers-day"
  | "fathers-day"
  | "halloween"
  | "thanksgiving"
  | "black-friday"
  | "christmas"
  | "lunar-new-year"
  | "diwali"
  | "ramadan"
  | "eid-al-fitr"
  | "eid-al-adha"
  | "islamic-new-year"
  | "hanukkah"
  | "national-day";

export interface CountdownPresetMeta {
  id: CountdownPresetId;
  emoji: string;
  accentHex: string;
  isLunarEstimated: boolean;
  indexableSubRoute: boolean;
}

export const COUNTDOWN_PRESETS: readonly CountdownPresetMeta[] = [
  { id: "new-year", emoji: "🎆", accentHex: "#f59e0b", isLunarEstimated: false, indexableSubRoute: true },
  { id: "christmas", emoji: "🎄", accentHex: "#10b981", isLunarEstimated: false, indexableSubRoute: true },
  { id: "ramadan", emoji: "🌙", accentHex: "#14b8a6", isLunarEstimated: true, indexableSubRoute: true },
  { id: "eid-al-fitr", emoji: "🕌", accentHex: "#0ea5e9", isLunarEstimated: true, indexableSubRoute: true },
  { id: "eid-al-adha", emoji: "🐑", accentHex: "#06b6d4", isLunarEstimated: true, indexableSubRoute: true },
  { id: "islamic-new-year", emoji: "✨", accentHex: "#6366f1", isLunarEstimated: true, indexableSubRoute: false },
  { id: "easter", emoji: "🐣", accentHex: "#a855f7", isLunarEstimated: false, indexableSubRoute: true },
  { id: "lunar-new-year", emoji: "🧧", accentHex: "#ef4444", isLunarEstimated: true, indexableSubRoute: true },
  { id: "diwali", emoji: "🪔", accentHex: "#f97316", isLunarEstimated: true, indexableSubRoute: true },
  { id: "hanukkah", emoji: "🕎", accentHex: "#3b82f6", isLunarEstimated: true, indexableSubRoute: false },
  { id: "thanksgiving", emoji: "🦃", accentHex: "#d97706", isLunarEstimated: false, indexableSubRoute: true },
  { id: "black-friday", emoji: "🛍️", accentHex: "#ec4899", isLunarEstimated: false, indexableSubRoute: false },
  { id: "halloween", emoji: "🎃", accentHex: "#f97316", isLunarEstimated: false, indexableSubRoute: true },
  { id: "valentines", emoji: "❤️", accentHex: "#f43f5e", isLunarEstimated: false, indexableSubRoute: false },
  { id: "mothers-day", emoji: "💐", accentHex: "#ec4899", isLunarEstimated: false, indexableSubRoute: false },
  { id: "fathers-day", emoji: "👔", accentHex: "#0ea5e9", isLunarEstimated: false, indexableSubRoute: false },
  { id: "national-day", emoji: "🏳️", accentHex: "#22c55e", isLunarEstimated: false, indexableSubRoute: false },
];

export const INDEXABLE_COUNTDOWN_PRESETS: readonly CountdownPresetId[] =
  COUNTDOWN_PRESETS.filter((p) => p.indexableSubRoute).map((p) => p.id);

export function getPresetMeta(id: string): CountdownPresetMeta | undefined {
  return COUNTDOWN_PRESETS.find((p) => p.id === id);
}

/**
 * Returns the date YYYY-MM-DD of a preset event for a given Gregorian year.
 * Returns null if a lunar table entry is outside the static range (2024–2030).
 */
export function getPresetDateForYear(
  preset: CountdownPresetId,
  year: number,
  country: SupportedCountryCode = "US"
): string | null {
  switch (preset) {
    case "new-year":
      return formatWideISO({ year, month: 1, day: 1 });
    case "valentines":
      return formatWideISO({ year, month: 2, day: 14 });
    case "easter": {
      const e = computeEasterSunday(year);
      return formatWideISO({ year, month: e.month, day: e.day });
    }
    case "mothers-day": {
      // UK Mother's Day is 4th Sunday of Lent (Easter - 21 days); US/global = 2nd Sunday of May
      if (country === "GB") {
        const e = computeEasterSunday(year);
        const dt = new Date(0);
        dt.setUTCFullYear(year, e.month - 1, e.day - 21);
        return formatWideISO({
          year: dt.getUTCFullYear(),
          month: dt.getUTCMonth() + 1,
          day: dt.getUTCDate(),
        });
      }
      const p = computeNthWeekdayOfMonth(year, 5, 0, 2);
      return formatWideISO({ year: p.year, month: p.month, day: p.day });
    }
    case "fathers-day": {
      const p = computeNthWeekdayOfMonth(year, 6, 0, 3);
      return formatWideISO({ year: p.year, month: p.month, day: p.day });
    }
    case "halloween":
      return formatWideISO({ year, month: 10, day: 31 });
    case "thanksgiving": {
      const p = computeNthWeekdayOfMonth(year, 11, 4, 4);
      return formatWideISO({ year: p.year, month: p.month, day: p.day });
    }
    case "black-friday": {
      const p = computeNthWeekdayOfMonth(year, 11, 4, 4);
      return formatWideISO({ year: p.year, month: p.month, day: p.day + 1 });
    }
    case "christmas":
      return formatWideISO({ year, month: 12, day: 25 });
    case "lunar-new-year":
      return LUNAR_DATES_TABLE.lunarNewYear[year] ?? null;
    case "diwali":
      return LUNAR_DATES_TABLE.diwali[year] ?? null;
    case "ramadan":
      return LUNAR_DATES_TABLE.ramadanStart[year] ?? null;
    case "eid-al-fitr":
      return LUNAR_DATES_TABLE.eidAlFitr[year] ?? null;
    case "eid-al-adha":
      return LUNAR_DATES_TABLE.eidAlAdha[year] ?? null;
    case "islamic-new-year":
      return LUNAR_DATES_TABLE.islamicNewYear[year] ?? null;
    case "hanukkah":
      return LUNAR_DATES_TABLE.hanukkah[year] ?? null;
    case "national-day":
      return getCountryNationalDay(country, year);
  }
}

/**
 * Gets the current YYYY-MM-DD calendar date in any IANA timezone.
 */
export function getTodayYmdInTimezone(nowMs: number, timeZone: string): string {
  try {
    const fmt = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    const parts = fmt.formatToParts(new Date(nowMs));
    const y = parts.find((p) => p.type === "year")?.value ?? "2026";
    const m = parts.find((p) => p.type === "month")?.value ?? "01";
    const d = parts.find((p) => p.type === "day")?.value ?? "01";
    return `${y}-${m}-${d}`;
  } catch {
    const dt = new Date(nowMs);
    return formatWideISO({
      year: dt.getUTCFullYear(),
      month: dt.getUTCMonth() + 1,
      day: dt.getUTCDate(),
    });
  }
}

/**
 * Converts a wall-clock YYYY-MM-DD + HH:mm in an IANA timezone into exact UTC epoch milliseconds.
 * Two-pass offset adjustment ensures exact accuracy across DST transitions.
 */
export function zonedDateTimeToUtcMs(
  ymd: string,
  timeHHMM: string,
  timeZone: string
): number {
  const mDate = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd.trim());
  const mTime = /^(\d{2}):(\d{2})$/.exec((timeHHMM || "00:00").trim());
  if (!mDate) return Date.now();
  const y = Number(mDate[1]);
  const mo = Number(mDate[2]);
  const d = Number(mDate[3]);
  const hh = mTime ? Number(mTime[1]) : 0;
  const mm = mTime ? Number(mTime[2]) : 0;

  const nominalUtc = Date.UTC(y, mo - 1, d, hh, mm, 0, 0);

  const getOffsetMs = (utcProbe: number): number => {
    try {
      const fmt = new Intl.DateTimeFormat("en-US", {
        timeZone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hourCycle: "h23",
      });
      const parts = fmt.formatToParts(new Date(utcProbe));
      const py = Number(parts.find((p) => p.type === "year")?.value ?? y);
      const pm = Number(parts.find((p) => p.type === "month")?.value ?? mo);
      const pd = Number(parts.find((p) => p.type === "day")?.value ?? d);
      const ph = Number(parts.find((p) => p.type === "hour")?.value ?? hh);
      const pmi = Number(parts.find((p) => p.type === "minute")?.value ?? mm);
      const ps = Number(parts.find((p) => p.type === "second")?.value ?? 0);
      const asUtc = Date.UTC(py, pm - 1, pd, ph, pmi, ps, 0);
      return asUtc - utcProbe;
    } catch {
      return 0;
    }
  };

  // Two-pass refinement handles spring-forward & fall-back DST boundaries accurately
  const offset1 = getOffsetMs(nominalUtc);
  const candidate1 = nominalUtc - offset1;
  const offset2 = getOffsetMs(candidate1);
  return nominalUtc - offset2;
}

/** Resolves a recurring Feb 29 date in non-leap years to Feb 28 (or next leap year). */
export function resolveFeb29Occurrence(year: number, shiftToFeb28 = true): string {
  if (isLeapYear(year)) return formatWideISO({ year, month: 2, day: 29 });
  if (shiftToFeb28) return formatWideISO({ year, month: 2, day: 28 });
  let y = year + 1;
  while (!isLeapYear(y)) y++;
  return formatWideISO({ year: y, month: 2, day: 29 });
}

export interface NextPresetOccurrence {
  targetYmd: string;
  prevYmd: string;
  targetUtcMs: number;
  prevUtcMs: number;
  isToday: boolean;
}

export function getNextPresetOccurrence(
  preset: CountdownPresetId,
  nowMs: number,
  timeZone: string,
  country: SupportedCountryCode = "US"
): NextPresetOccurrence {
  const todayYmd = getTodayYmdInTimezone(nowMs, timeZone);
  const currentYear = Number(todayYmd.slice(0, 4));

  const thisYearDate = getPresetDateForYear(preset, currentYear, country);
  const prevYearDate = getPresetDateForYear(preset, currentYear - 1, country);
  const nextYearDate = getPresetDateForYear(preset, currentYear + 1, country);

  let targetYmd = thisYearDate ?? nextYearDate ?? formatWideISO({ year: currentYear + 1, month: 1, day: 1 });
  let prevYmd = prevYearDate ?? formatWideISO({ year: currentYear - 1, month: 1, day: 1 });
  let isToday = false;

  if (thisYearDate) {
    if (thisYearDate === todayYmd) {
      isToday = true;
      targetYmd = thisYearDate;
    } else if (thisYearDate < todayYmd) {
      prevYmd = thisYearDate;
      targetYmd = nextYearDate ?? formatWideISO({ year: currentYear + 1, month: 1, day: 1 });
    }
  }

  return {
    targetYmd,
    prevYmd,
    targetUtcMs: zonedDateTimeToUtcMs(targetYmd, "00:00", timeZone),
    prevUtcMs: zonedDateTimeToUtcMs(prevYmd, "00:00", timeZone),
    isToday,
  };
}

export interface CountdownSnapshot {
  status: "upcoming" | "today" | "passed";
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  weeks: number;
  extraDays: number;
  progressPct: number;
  businessDaysLeft: number;
}

export function computeCountdownSnapshot(params: {
  targetYmd: string;
  targetUtcMs: number;
  prevUtcMs?: number;
  nowMs: number;
  timeZone: string;
}): CountdownSnapshot {
  const todayYmd = getTodayYmdInTimezone(params.nowMs, params.timeZone);
  const isSameDay = params.targetYmd === todayYmd;
  const diffMs = params.targetUtcMs - params.nowMs;

  let status: CountdownSnapshot["status"] = "upcoming";
  if (isSameDay) {
    status = "today";
  } else if (diffMs < 0) {
    status = "passed";
  }

  const absMs = Math.max(0, Math.abs(diffMs));
  const totalSec = Math.floor(absMs / 1000);
  const days = Math.floor(totalSec / 86_400);
  const hours = Math.floor((totalSec % 86_400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;

  let progressPct = 0;
  if (params.prevUtcMs !== undefined && params.targetUtcMs > params.prevUtcMs) {
    progressPct = Math.min(
      100,
      Math.max(
        0,
        ((params.nowMs - params.prevUtcMs) / (params.targetUtcMs - params.prevUtcMs)) * 100
      )
    );
  }

  let businessDaysLeft = 0;
  if (status === "upcoming") {
    const biz = calculateBusinessDays({
      startRaw: todayYmd,
      endRaw: params.targetYmd,
      inclusive: false,
      workWeek: WORK_WEEK_PRESETS.monFri,
      country: "none",
      customHolidays: [],
      hoursPerDay: 8,
    });
    if (biz.valid) businessDaysLeft = biz.workingDays;
  }

  return {
    status,
    days,
    hours,
    minutes,
    seconds,
    weeks: Math.floor(days / 7),
    extraDays: days % 7,
    progressPct,
    businessDaysLeft,
  };
}

export interface CustomCountdownEvent {
  id: string;
  name: string;
  dateYmd: string;
  timeHHMM: string;
  timeZone: string;
  emoji: string;
  colorHex: string;
}

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^\d{2}:\d{2}$/;

/** Strictly sanitizes user-provided strings to strip control chars and angle brackets. */
export function sanitizeEventText(raw: string, maxLen = 60): string {
  return raw
    .replace(/[\u0000-\u001F\u007F<>]/g, "")
    .trim()
    .slice(0, maxLen);
}

export function sanitizeHexColor(raw: string): string {
  return HEX_COLOR_RE.test(raw.trim()) ? raw.trim() : "#f59e0b";
}

export function getSupportedTimezones(): string[] {
  try {
    const intlAny = Intl as typeof Intl & {
      supportedValuesOf?: (key: string) => string[];
    };
    if (typeof intlAny.supportedValuesOf === "function") {
      return intlAny.supportedValuesOf("timeZone");
    }
  } catch {
    // fallback below
  }
  return [
    "UTC",
    "America/New_York",
    "America/Chicago",
    "America/Denver",
    "America/Los_Angeles",
    "America/Toronto",
    "America/Sao_Paulo",
    "Europe/London",
    "Europe/Paris",
    "Europe/Berlin",
    "Europe/Madrid",
    "Europe/Rome",
    "Europe/Istanbul",
    "Europe/Moscow",
    "Africa/Cairo",
    "Asia/Riyadh",
    "Asia/Dubai",
    "Asia/Karachi",
    "Asia/Kolkata",
    "Asia/Dhaka",
    "Asia/Jakarta",
    "Asia/Shanghai",
    "Asia/Tokyo",
    "Asia/Seoul",
  ];
}

/** Encodes a custom event into URL query params (never raw HTML). */
export function encodeCustomEventToParams(ev: CustomCountdownEvent): URLSearchParams {
  const sp = new URLSearchParams();
  sp.set("cn", sanitizeEventText(ev.name, 60));
  sp.set("cd", DATE_RE.test(ev.dateYmd) ? ev.dateYmd : "2027-01-01");
  sp.set("ct", TIME_RE.test(ev.timeHHMM) ? ev.timeHHMM : "00:00");
  sp.set("cz", sanitizeEventText(ev.timeZone, 50));
  sp.set("ce", sanitizeEventText(ev.emoji, 8) || "🎉");
  sp.set("cc", sanitizeHexColor(ev.colorHex));
  return sp;
}

/** Decodes and strictly validates a custom event from URL query params. */
export function decodeCustomEventFromParams(
  sp: URLSearchParams
): CustomCountdownEvent | null {
  const name = sanitizeEventText(sp.get("cn") ?? "", 60);
  const dateYmd = (sp.get("cd") ?? "").trim();
  const timeHHMM = (sp.get("ct") ?? "00:00").trim();
  const timeZone = sanitizeEventText(sp.get("cz") ?? "UTC", 50);
  const emoji = sanitizeEventText(sp.get("ce") ?? "🎉", 8) || "🎉";
  const colorHex = sanitizeHexColor(sp.get("cc") ?? "#f59e0b");

  if (!name || !DATE_RE.test(dateYmd)) return null;
  // Validate timezone safely
  let validTz = "UTC";
  try {
    new Intl.DateTimeFormat("en", { timeZone }).format(new Date());
    validTz = timeZone;
  } catch {
    validTz = "UTC";
  }

  return {
    id: `shared-${dateYmd}`,
    name,
    dateYmd,
    timeHHMM: TIME_RE.test(timeHHMM) ? timeHHMM : "00:00",
    timeZone: validTz,
    emoji,
    colorHex,
  };
}
