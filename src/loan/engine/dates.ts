import type { DateOnly } from "./types";

const MS_PER_DAY = 86_400_000;

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function daysInMonth(year: number, month: number): number {
  switch (month) {
    case 2:
      return isLeapYear(year) ? 29 : 28;
    case 4:
    case 6:
    case 9:
    case 11:
      return 30;
    default:
      return 31;
  }
}

export function isValidDateOnly(d: DateOnly): boolean {
  if (!Number.isInteger(d.y) || !Number.isInteger(d.m) || !Number.isInteger(d.d)) return false;
  if (d.y < 1900 || d.y > 2200) return false;
  if (d.m < 1 || d.m > 12) return false;
  if (d.d < 1 || d.d > daysInMonth(d.y, d.m)) return false;
  return true;
}

export function parseIsoDate(iso: string): DateOnly | null {
  if (typeof iso !== "string") return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return null;
  const d: DateOnly = { y: Number(m[1]), m: Number(m[2]), d: Number(m[3]) };
  return isValidDateOnly(d) ? d : null;
}

export function formatIsoDate(d: DateOnly): string {
  const y = String(d.y).padStart(4, "0");
  const m = String(d.m).padStart(2, "0");
  const day = String(d.d).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function formatIcsDate(d: DateOnly): string {
  const y = String(d.y).padStart(4, "0");
  const m = String(d.m).padStart(2, "0");
  const day = String(d.d).padStart(2, "0");
  return `${y}${m}${day}`;
}

export function toUtcEpochMs(d: DateOnly): number {
  return Date.UTC(d.y, d.m - 1, d.d);
}

export function fromUtcEpochMs(ms: number): DateOnly {
  const dt = new Date(ms);
  return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() };
}

/**
 * Exact integer day delta (b - a) using UTC midnight epochs to eliminate DST errors.
 */
export function diffDays(a: DateOnly, b: DateOnly): number {
  return Math.round((toUtcEpochMs(b) - toUtcEpochMs(a)) / MS_PER_DAY);
}

export function addDays(d: DateOnly, days: number): DateOnly {
  return fromUtcEpochMs(toUtcEpochMs(d) + Math.round(days) * MS_PER_DAY);
}

/**
 * Add k calendar months, clamping day to month end (e.g. Jan 31 + 1 = Feb 28/29).
 * If anchorDay is provided (e.g. 31), future months preserve that target day.
 */
export function addMonths(d: DateOnly, k: number, anchorDay?: number): DateOnly {
  const totalMonths = d.y * 12 + (d.m - 1) + Math.trunc(k);
  const y = Math.floor(totalMonths / 12);
  const m = ((totalMonths % 12) + 12) % 12 + 1;
  const targetDay = anchorDay ?? d.d;
  const clampedDay = Math.min(Math.max(1, targetDay), daysInMonth(y, m));
  return { y, m, d: clampedDay };
}

export function todayLocalDateOnly(now: Date = new Date()): DateOnly {
  return { y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() };
}

export function formatUtcTimestamp(now: Date = new Date()): string {
  const y = String(now.getUTCFullYear()).padStart(4, "0");
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  const hh = String(now.getUTCHours()).padStart(2, "0");
  const mm = String(now.getUTCMinutes()).padStart(2, "0");
  const ss = String(now.getUTCSeconds()).padStart(2, "0");
  return `${y}${m}${d}T${hh}${mm}${ss}Z`;
}

export function msUntilNextLocalMidnight(now: Date = new Date()): number {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 1, 0);
  return Math.max(1000, next.getTime() - now.getTime());
}
