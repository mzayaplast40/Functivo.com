/**
 * DST-safe pregnancy due date & gestational age math engine (client-side only).
 * All calendar arithmetic uses integer UTC epoch days parsed from YYYY-MM-DD
 * strings to prevent DST shifts and timezone off-by-one bugs.
 */

export type PregnancyMethod =
  | "lmp"
  | "conception"
  | "ivf"
  | "ultrasound"
  | "knownDueDate";

export type IvfTransferDay = 3 | 5;

export interface YmdParts {
  y: number;
  m: number;
  d: number;
}

export interface PregnancyInput {
  method: PregnancyMethod;
  /** Primary date in YYYY-MM-DD (LMP, conception, IVF transfer, ultrasound scan, or known EDD). */
  dateYmd: string;
  /** Average cycle length in days (20..45, default 28). Used for LMP method. */
  cycleLength?: number;
  /** IVF embryo transfer day (3 or 5). Used for IVF method. */
  ivfTransferDay?: IvfTransferDay;
  /** Ultrasound gestational age weeks (0..42). Used for ultrasound method. */
  ultrasoundWeeks?: number;
  /** Ultrasound gestational age days (0..6). Used for ultrasound method. */
  ultrasoundDays?: number;
  /** Reference "today" date in YYYY-MM-DD (defaults to local today). */
  todayYmd?: string;
}

export type PregnancyValidationError =
  | "invalid_date"
  | "future_date"
  | "too_far_past"
  | "cycle_out_of_range"
  | "ultrasound_ga_invalid";

export interface PregnancyMilestone {
  key:
    | "first_trimester_end"
    | "second_trimester_start"
    | "anatomy_scan"
    | "glucose_screen"
    | "third_trimester_start"
    | "week_36"
    | "early_term"
    | "full_term"
    | "edd";
  startWeek: number;
  startDay: number;
  endWeek?: number;
  endDay?: number;
  startDateYmd: string;
  endDateYmd?: string;
  trimester: 1 | 2 | 3;
  reached: boolean;
}

export interface PregnancyWeekRow {
  week: number;
  startDateYmd: string;
  endDateYmd: string;
  trimester: 1 | 2 | 3;
  isCurrent: boolean;
}

export interface PregnancyResultSuccess {
  valid: true;
  method: PregnancyMethod;
  /** Implied LMP (Day 0 of gestational age = 0w0d). */
  impliedLmpYmd: string;
  /** Estimated Due Date (40w0d = Day 280). */
  eddYmd: string;
  /** Estimated conception date (Day 14). */
  conceptionYmd: string;
  /** Gestational age in total days on todayYmd (may be negative or >294 if clamped in UI). */
  gaTotalDays: number;
  gaWeeks: number;
  gaDays: number;
  /** Trimester: 1 (<=13w6d, 0..97d), 2 (14w0d..27w6d, 98..195d), 3 (28w+, 196+d). */
  trimester: 1 | 2 | 3;
  /** Days remaining until EDD (negative if past due). */
  daysRemaining: number;
  /** Progress percentage 0..100 toward 280 days. */
  progressPct: number;
  /** Whether today is past the EDD (>280 days). */
  isPastDue: boolean;
  /** Cycle length applied (for LMP method). */
  cycleLength: number;
  /** Cycle adjustment applied (cycleLength - 28). */
  cycleAdjustmentDays: number;
  /** Naegele's manual rule breakdown: LMP + 7 days, - 3 months, + 1 year (+ cycle adj). */
  naegeleBreakdown: {
    baseLmpYmd: string;
    plus7DaysYmd: string;
    minus3MonthsPlus1YearYmd: string;
    adjustedEddYmd: string;
  };
  /** Term milestones (informational). */
  earlyTermStartYmd: string;
  earlyTermEndYmd: string;
  fullTermStartYmd: string;
  fullTermEndYmd: string;
  /** Key pregnancy milestones timeline. */
  milestones: PregnancyMilestone[];
  /** Week-by-week table (weeks 1..42). */
  weeks: PregnancyWeekRow[];
  todayYmd: string;
}

export interface PregnancyResultError {
  valid: false;
  error: PregnancyValidationError;
}

export type PregnancyResult = PregnancyResultSuccess | PregnancyResultError;

export const PREGNANCY_TOTAL_DAYS = 280;
export const PREGNANCY_MAX_DAYS = 294; // 42w0d
export const MIN_PREG_CYCLE = 20;
export const MAX_PREG_CYCLE = 45;
export const DEFAULT_PREG_CYCLE = 28;

const MS_PER_DAY = 86_400_000;

export function parseLocalYMD(ymd: string): YmdParts | null {
  if (!ymd || typeof ymd !== "string") return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd.trim());
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  if (!Number.isInteger(y) || !Number.isInteger(m) || !Number.isInteger(d)) {
    return null;
  }
  if (y < 1900 || y > 2200 || m < 1 || m > 12 || d < 1 || d > 31) {
    return null;
  }
  // Verify calendar validity (e.g. reject 2026-02-30)
  const check = new Date(Date.UTC(y, m - 1, d));
  if (
    check.getUTCFullYear() !== y ||
    check.getUTCMonth() !== m - 1 ||
    check.getUTCDate() !== d
  ) {
    return null;
  }
  return { y, m, d };
}

export function formatPartsYMD(parts: YmdParts): string {
  const y = String(parts.y).padStart(4, "0");
  const m = String(parts.m).padStart(2, "0");
  const d = String(parts.d).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function utcDayNumber(ymd: string): number | null {
  const p = parseLocalYMD(ymd);
  if (!p) return null;
  return Math.floor(Date.UTC(p.y, p.m - 1, p.d) / MS_PER_DAY);
}

export function ymdFromUtcDayNumber(dayNum: number): string {
  const dt = new Date(dayNum * MS_PER_DAY);
  return formatPartsYMD({
    y: dt.getUTCFullYear(),
    m: dt.getUTCMonth() + 1,
    d: dt.getUTCDate(),
  });
}

export function addDaysYMD(ymd: string, days: number): string {
  const base = utcDayNumber(ymd);
  if (base === null) return ymd;
  return ymdFromUtcDayNumber(base + Math.round(days));
}

export function diffDaysYMD(fromYmd: string, toYmd: string): number {
  const a = utcDayNumber(fromYmd);
  const b = utcDayNumber(toYmd);
  if (a === null || b === null) return 0;
  return b - a;
}

export function getTodayLocalYMD(): string {
  const now = new Date();
  return formatPartsYMD({
    y: now.getFullYear(),
    m: now.getMonth() + 1,
    d: now.getDate(),
  });
}

export function formatLongDateLocale(
  ymd: string,
  locale: string,
  includeWeekday = true
): string {
  const p = parseLocalYMD(ymd);
  if (!p) return ymd;
  const localDate = new Date(p.y, p.m - 1, p.d);
  try {
    return new Intl.DateTimeFormat(locale, {
      weekday: includeWeekday ? "long" : undefined,
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(localDate);
  } catch {
    return new Intl.DateTimeFormat("en", {
      weekday: includeWeekday ? "long" : undefined,
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(localDate);
  }
}

export function formatShortDateLocale(ymd: string, locale: string): string {
  const p = parseLocalYMD(ymd);
  if (!p) return ymd;
  const localDate = new Date(p.y, p.m - 1, p.d);
  try {
    return new Intl.DateTimeFormat(locale, {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(localDate);
  } catch {
    return new Intl.DateTimeFormat("en", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(localDate);
  }
}

export function getTrimesterForDay(gaTotalDays: number): 1 | 2 | 3 {
  if (gaTotalDays <= 97) return 1; // 0w0d .. 13w6d
  if (gaTotalDays <= 195) return 2; // 14w0d .. 27w6d
  return 3; // 28w0d+
}

function getTrimesterForWeek(week: number): 1 | 2 | 3 {
  if (week <= 13) return 1;
  if (week <= 27) return 2;
  return 3;
}

/**
 * Adds months to a calendar date and clamps the day if the target month is shorter.
 * Used only to display the traditional manual Naegele's rule steps (+7d, -3m, +1y).
 */
function addMonthsClamped(ymd: string, monthDelta: number): string {
  const p = parseLocalYMD(ymd);
  if (!p) return ymd;
  const totalMonths = p.y * 12 + (p.m - 1) + monthDelta;
  const targetYear = Math.floor(totalMonths / 12);
  const targetMonthIndex = ((totalMonths % 12) + 12) % 12;
  const lastDay = new Date(Date.UTC(targetYear, targetMonthIndex + 1, 0)).getUTCDate();
  return formatPartsYMD({
    y: targetYear,
    m: targetMonthIndex + 1,
    d: Math.min(p.d, lastDay),
  });
}

export function calculatePregnancy(input: PregnancyInput): PregnancyResult {
  const parsedDate = parseLocalYMD(input.dateYmd);
  if (!parsedDate) {
    return { valid: false, error: "invalid_date" };
  }

  const todayYmd =
    input.todayYmd && parseLocalYMD(input.todayYmd)
      ? input.todayYmd
      : getTodayLocalYMD();

  const cycleLength =
    input.cycleLength === undefined ? DEFAULT_PREG_CYCLE : Math.round(input.cycleLength);
  if (
    input.method === "lmp" &&
    (!Number.isFinite(cycleLength) ||
      cycleLength < MIN_PREG_CYCLE ||
      cycleLength > MAX_PREG_CYCLE)
  ) {
    return { valid: false, error: "cycle_out_of_range" };
  }

  const cycleAdj = input.method === "lmp" ? cycleLength - DEFAULT_PREG_CYCLE : 0;

  let impliedLmpYmd = input.dateYmd;
  let eddYmd = input.dateYmd;
  let conceptionYmd = input.dateYmd;

  switch (input.method) {
    case "lmp": {
      if (diffDaysYMD(todayYmd, input.dateYmd) > 0) {
        return { valid: false, error: "future_date" };
      }
      impliedLmpYmd = addDaysYMD(input.dateYmd, cycleAdj);
      eddYmd = addDaysYMD(input.dateYmd, PREGNANCY_TOTAL_DAYS + cycleAdj);
      conceptionYmd = addDaysYMD(impliedLmpYmd, 14);
      break;
    }
    case "conception": {
      if (diffDaysYMD(todayYmd, input.dateYmd) > 0) {
        return { valid: false, error: "future_date" };
      }
      eddYmd = addDaysYMD(input.dateYmd, 266);
      impliedLmpYmd = addDaysYMD(input.dateYmd, -14);
      conceptionYmd = input.dateYmd;
      break;
    }
    case "ivf": {
      if (diffDaysYMD(todayYmd, input.dateYmd) > 0) {
        return { valid: false, error: "future_date" };
      }
      const transferDay: IvfTransferDay = input.ivfTransferDay === 3 ? 3 : 5;
      const offsetToEdd = transferDay === 5 ? 261 : 263;
      eddYmd = addDaysYMD(input.dateYmd, offsetToEdd);
      impliedLmpYmd = addDaysYMD(eddYmd, -PREGANCY_TOTAL_DAYS_INTERNAL);
      conceptionYmd = addDaysYMD(input.dateYmd, -transferDay);
      break;
    }
    case "ultrasound": {
      if (diffDaysYMD(todayYmd, input.dateYmd) > 0) {
        return { valid: false, error: "future_date" };
      }
      const uw = Math.round(input.ultrasoundWeeks ?? 0);
      const ud = Math.round(input.ultrasoundDays ?? 0);
      if (
        !Number.isFinite(uw) ||
        !Number.isFinite(ud) ||
        uw < 0 ||
        uw > 42 ||
        ud < 0 ||
        ud > 6
      ) {
        return { valid: false, error: "ultrasound_ga_invalid" };
      }
      const scanGaDays = uw * 7 + ud;
      if (scanGaDays > PREGNANCY_MAX_DAYS) {
        return { valid: false, error: "ultrasound_ga_invalid" };
      }
      eddYmd = addDaysYMD(input.dateYmd, PREGNANCY_TOTAL_DAYS - scanGaDays);
      impliedLmpYmd = addDaysYMD(eddYmd, -PREGANCY_TOTAL_DAYS_INTERNAL);
      conceptionYmd = addDaysYMD(impliedLmpYmd, 14);
      break;
    }
    case "knownDueDate": {
      eddYmd = input.dateYmd;
      impliedLmpYmd = addDaysYMD(eddYmd, -PREGANCY_TOTAL_DAYS_INTERNAL);
      conceptionYmd = addDaysYMD(impliedLmpYmd, 14);
      break;
    }
  }

  const gaTotalDays = diffDaysYMD(impliedLmpYmd, todayYmd);

  // Reject dates where implied pregnancy is more than 42 weeks in the past
  if (gaTotalDays > PREGNANCY_MAX_DAYS) {
    return { valid: false, error: "too_far_past" };
  }

  // For knownDueDate, reject implied start far in the future (> 280d ahead means EDD > 560d ahead)
  if (gaTotalDays < -14) {
    return { valid: false, error: "future_date" };
  }

  const safeGaDays = Math.max(0, gaTotalDays);
  const gaWeeks = Math.floor(safeGaDays / 7);
  const gaDays = safeGaDays % 7;
  const trimester = getTrimesterForDay(safeGaDays);
  const daysRemaining = diffDaysYMD(todayYmd, eddYmd);
  const progressPct = Math.max(
    0,
    Math.min(100, (safeGaDays / PREGNANCY_TOTAL_DAYS) * 100)
  );

  // Manual Naegele breakdown for LMP method (uses impliedLmpYmd as base for other methods)
  const baseLmpYmd = input.method === "lmp" ? input.dateYmd : impliedLmpYmd;
  const plus7DaysYmd = addDaysYMD(baseLmpYmd, 7);
  const minus3MonthsPlus1YearYmd = addMonthsClamped(plus7DaysYmd, 9); // +12m - 3m = +9m

  const earlyTermStartYmd = addDaysYMD(impliedLmpYmd, 37 * 7); // 37w0d = day 259
  const earlyTermEndYmd = addDaysYMD(impliedLmpYmd, 38 * 7 + 6); // 38w6d = day 272
  const fullTermStartYmd = addDaysYMD(impliedLmpYmd, 39 * 7); // 39w0d = day 273
  const fullTermEndYmd = addDaysYMD(impliedLmpYmd, 40 * 7 + 6); // 40w6d = day 286

  const milestones: PregnancyMilestone[] = [
    {
      key: "first_trimester_end",
      startWeek: 13,
      startDay: 6,
      startDateYmd: addDaysYMD(impliedLmpYmd, 97),
      trimester: 1,
      reached: safeGaDays >= 97,
    },
    {
      key: "second_trimester_start",
      startWeek: 14,
      startDay: 0,
      startDateYmd: addDaysYMD(impliedLmpYmd, 98),
      trimester: 2,
      reached: safeGaDays >= 98,
    },
    {
      key: "anatomy_scan",
      startWeek: 18,
      startDay: 0,
      endWeek: 22,
      endDay: 0,
      startDateYmd: addDaysYMD(impliedLmpYmd, 18 * 7),
      endDateYmd: addDaysYMD(impliedLmpYmd, 22 * 7),
      trimester: 2,
      reached: safeGaDays >= 18 * 7,
    },
    {
      key: "glucose_screen",
      startWeek: 24,
      startDay: 0,
      endWeek: 28,
      endDay: 0,
      startDateYmd: addDaysYMD(impliedLmpYmd, 24 * 7),
      endDateYmd: addDaysYMD(impliedLmpYmd, 28 * 7),
      trimester: 2,
      reached: safeGaDays >= 24 * 7,
    },
    {
      key: "third_trimester_start",
      startWeek: 28,
      startDay: 0,
      startDateYmd: addDaysYMD(impliedLmpYmd, 196),
      trimester: 3,
      reached: safeGaDays >= 196,
    },
    {
      key: "week_36",
      startWeek: 36,
      startDay: 0,
      startDateYmd: addDaysYMD(impliedLmpYmd, 36 * 7),
      trimester: 3,
      reached: safeGaDays >= 36 * 7,
    },
    {
      key: "early_term",
      startWeek: 37,
      startDay: 0,
      endWeek: 38,
      endDay: 6,
      startDateYmd: earlyTermStartYmd,
      endDateYmd: earlyTermEndYmd,
      trimester: 3,
      reached: safeGaDays >= 37 * 7,
    },
    {
      key: "full_term",
      startWeek: 39,
      startDay: 0,
      endWeek: 40,
      endDay: 6,
      startDateYmd: fullTermStartYmd,
      endDateYmd: fullTermEndYmd,
      trimester: 3,
      reached: safeGaDays >= 39 * 7,
    },
    {
      key: "edd",
      startWeek: 40,
      startDay: 0,
      startDateYmd: eddYmd,
      trimester: 3,
      reached: daysRemaining <= 0,
    },
  ];

  const currentWeekNumber = Math.min(42, Math.max(1, Math.floor(safeGaDays / 7) + 1));
  const weeks: PregnancyWeekRow[] = [];
  for (let w = 1; w <= 42; w++) {
    const startOffset = (w - 1) * 7;
    weeks.push({
      week: w,
      startDateYmd: addDaysYMD(impliedLmpYmd, startOffset),
      endDateYmd: addDaysYMD(impliedLmpYmd, startOffset + 6),
      trimester: getTrimesterForWeek(w),
      isCurrent: w === currentWeekNumber && gaTotalDays >= 0,
    });
  }

  return {
    valid: true,
    method: input.method,
    impliedLmpYmd,
    eddYmd,
    conceptionYmd,
    gaTotalDays: safeGaDays,
    gaWeeks,
    gaDays,
    trimester,
    daysRemaining,
    progressPct,
    isPastDue: daysRemaining < 0,
    cycleLength,
    cycleAdjustmentDays: cycleAdj,
    naegeleBreakdown: {
      baseLmpYmd,
      plus7DaysYmd,
      minus3MonthsPlus1YearYmd,
      adjustedEddYmd: eddYmd,
    },
    earlyTermStartYmd,
    earlyTermEndYmd,
    fullTermStartYmd,
    fullTermEndYmd,
    milestones,
    weeks,
    todayYmd,
  };
}

const PREGANCY_TOTAL_DAYS_INTERNAL = PREGNANCY_TOTAL_DAYS;

export interface IcsEventInput {
  uid: string;
  title: string;
  description?: string;
  startDateYmd: string;
  /** Inclusive end date in YYYY-MM-DD (defaults to startDateYmd). */
  endDateYmd?: string;
}

function toIcsDate(ymd: string): string {
  return ymd.replace(/-/g, "");
}

function escapeIcsText(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

/**
 * Generates a valid RFC 5545 all-day iCalendar (.ics) file string.
 */
export function buildIcsCalendar(calName: string, events: IcsEventInput[]): string {
  const stamp = new Date()
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}Z$/, "Z");

  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Functivo//Viral Daily Calculators//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escapeIcsText(calName)}`,
  ];

  for (const ev of events) {
    const start = toIcsDate(ev.startDateYmd);
    // RFC 5545 DTEND for VALUE=DATE is exclusive (+1 day after inclusive endDateYmd)
    const endExclusive = toIcsDate(addDaysYMD(ev.endDateYmd ?? ev.startDateYmd, 1));
    lines.push(
      "BEGIN:VEVENT",
      `UID:${escapeIcsText(ev.uid)}`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${start}`,
      `DTEND;VALUE=DATE:${endExclusive}`,
      `SUMMARY:${escapeIcsText(ev.title)}`
    );
    if (ev.description) {
      lines.push(`DESCRIPTION:${escapeIcsText(ev.description)}`);
    }
    lines.push("END:VEVENT");
  }

  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}
