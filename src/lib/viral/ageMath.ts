export type LeapYearPolicy = "feb28" | "mar1";

export type ZodiacSignKey =
  | "capricorn"
  | "aquarius"
  | "pisces"
  | "aries"
  | "taurus"
  | "gemini"
  | "cancer"
  | "leo"
  | "virgo"
  | "libra"
  | "scorpio"
  | "sagittarius";

export type ChineseZodiacKey =
  | "rat"
  | "ox"
  | "tiger"
  | "rabbit"
  | "dragon"
  | "snake"
  | "horse"
  | "goat"
  | "monkey"
  | "rooster"
  | "dog"
  | "pig";

export type GenerationKey =
  | "greatest"
  | "silent"
  | "boomer"
  | "genX"
  | "millennial"
  | "genZ"
  | "genAlpha";

export type MilestoneKey =
  | "days10000"
  | "billionSeconds"
  | "age18"
  | "age21"
  | "age30"
  | "age50"
  | "age65";

export type AgeValidationError =
  | "invalidDob"
  | "invalidTarget"
  | "dobAfterTarget"
  | "invalidPersonB";

export interface LocalDateParts {
  year: number;
  month: number; // 1..12
  day: number; // 1..31
}

export interface AgeBreakdown {
  years: number;
  months: number;
  days: number;
}

export interface NextBirthdayInfo {
  date: LocalDateParts;
  iso: string;
  weekday: number; // 0=Sun..6=Sat
  turningAge: number;
  isToday: boolean;
  isObservedShifted: boolean;
  daysRemaining: number;
  hoursRemaining: number;
  minutesRemaining: number;
  secondsRemaining: number;
  progressPct: number; // 0..100 elapsed since previous birthday
}

export interface MilestoneItem {
  key: MilestoneKey;
  date: LocalDateParts;
  iso: string;
  reached: boolean;
  daysAway: number; // negative if in the past
}

export interface ExactAgeResult {
  valid: true;
  dob: LocalDateParts;
  target: LocalDateParts;
  isLeapDayBirth: boolean;
  leapPolicy: LeapYearPolicy;
  breakdown: AgeBreakdown;
  totals: {
    months: number;
    weeks: number;
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  };
  birthWeekday: number; // 0=Sun..6=Sat
  zodiac: ZodiacSignKey;
  chineseZodiac: ChineseZodiacKey;
  generation: GenerationKey;
  nextBirthday: NextBirthdayInfo;
  milestones: MilestoneItem[];
}

export interface AgeErrorResult {
  valid: false;
  error: AgeValidationError;
}

export interface AgeComparisonResult {
  older: "a" | "b" | "same";
  diff: AgeBreakdown;
  totalDaysDiff: number;
}

const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const MS_PER_DAY = 86_400_000;
const MS_PER_HOUR = 3_600_000;
const MS_PER_MIN = 60_000;
const ONE_BILLION_SECONDS_DAYS = 1_000_000_000 / 86_400; // ~11574.074 days

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function daysInMonth(year: number, month1Based: number): number {
  if (month1Based === 2) return isLeapYear(year) ? 29 : 28;
  if ([4, 6, 9, 11].includes(month1Based)) return 30;
  return 31;
}

export function parseLocalDate(raw: string): LocalDateParts | null {
  const trimmed = raw.trim();
  const match = ISO_DATE_RE.exec(trimmed);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (!Number.isInteger(year) || year < 1900 || year > 2200) return null;
  if (!Number.isInteger(month) || month < 1 || month > 12) return null;
  const maxDay = daysInMonth(year, month);
  if (!Number.isInteger(day) || day < 1 || day > maxDay) return null;
  return { year, month, day };
}

export function formatLocalDateISO(parts: LocalDateParts): string {
  const y = String(parts.year).padStart(4, "0");
  const m = String(parts.month).padStart(2, "0");
  const d = String(parts.day).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function toLocalDateObj(parts: LocalDateParts, hour = 0, minute = 0, second = 0): Date {
  return new Date(parts.year, parts.month - 1, parts.day, hour, minute, second, 0);
}

export function getTodayLocalDate(now: Date = new Date()): LocalDateParts {
  return {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
  };
}

/** Exact calendar day index independent of DST shifts. */
function toEpochDay(parts: LocalDateParts): number {
  return Math.floor(Date.UTC(parts.year, parts.month - 1, parts.day) / MS_PER_DAY);
}

function fromEpochDay(epochDay: number): LocalDateParts {
  const d = new Date(epochDay * MS_PER_DAY);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
  };
}

export function addDaysLocal(parts: LocalDateParts, deltaDays: number): LocalDateParts {
  return fromEpochDay(toEpochDay(parts) + deltaDays);
}

export function compareLocalDates(a: LocalDateParts, b: LocalDateParts): number {
  const da = toEpochDay(a);
  const db = toEpochDay(b);
  return da < db ? -1 : da > db ? 1 : 0;
}

export function getObservedBirthday(
  dob: LocalDateParts,
  year: number,
  leapPolicy: LeapYearPolicy
): { date: LocalDateParts; shifted: boolean } {
  if (dob.month === 2 && dob.day === 29 && !isLeapYear(year)) {
    if (leapPolicy === "mar1") {
      return { date: { year, month: 3, day: 1 }, shifted: true };
    }
    return { date: { year, month: 2, day: 28 }, shifted: true };
  }
  return { date: { year, month: dob.month, day: dob.day }, shifted: false };
}

/** Calendar-accurate Y/M/D difference borrowing days from previous calendar month. */
export function computeDateBreakdown(start: LocalDateParts, end: LocalDateParts): AgeBreakdown {
  let years = end.year - start.year;
  let months = end.month - start.month;
  let days = end.day - start.day;

  if (days < 0) {
    months -= 1;
    const prevMonth = end.month === 1 ? 12 : end.month - 1;
    const prevYear = end.month === 1 ? end.year - 1 : end.year;
    days += daysInMonth(prevYear, prevMonth);
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  return { years, months, days };
}

export function getWesternZodiac(month: number, day: number): ZodiacSignKey {
  if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) return "capricorn";
  if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) return "aquarius";
  if ((month === 2 && day >= 19) || (month === 3 && day <= 20)) return "pisces";
  if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) return "aries";
  if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) return "taurus";
  if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) return "gemini";
  if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) return "cancer";
  if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) return "leo";
  if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) return "virgo";
  if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) return "libra";
  if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) return "scorpio";
  return "sagittarius";
}

const CHINESE_ZODIAC_ORDER: readonly ChineseZodiacKey[] = [
  "rat",
  "ox",
  "tiger",
  "rabbit",
  "dragon",
  "snake",
  "horse",
  "goat",
  "monkey",
  "rooster",
  "dog",
  "pig",
];

export function getChineseZodiac(year: number): ChineseZodiacKey {
  const idx = ((year - 1900) % 12 + 12) % 12;
  return CHINESE_ZODIAC_ORDER[idx];
}

export function getGeneration(year: number): GenerationKey {
  if (year <= 1927) return "greatest";
  if (year <= 1945) return "silent";
  if (year <= 1964) return "boomer";
  if (year <= 1980) return "genX";
  if (year <= 1996) return "millennial";
  if (year <= 2012) return "genZ";
  return "genAlpha";
}

function getWeekdayUTC(parts: LocalDateParts): number {
  return new Date(Date.UTC(parts.year, parts.month - 1, parts.day)).getUTCDay();
}

export function computeExactAge(
  dobIso: string,
  targetIso: string,
  leapPolicy: LeapYearPolicy = "feb28",
  now: Date = new Date()
): ExactAgeResult | AgeErrorResult {
  const dob = parseLocalDate(dobIso);
  if (!dob) return { valid: false, error: "invalidDob" };

  const target = parseLocalDate(targetIso);
  if (!target) return { valid: false, error: "invalidTarget" };

  if (compareLocalDates(dob, target) > 0) {
    return { valid: false, error: "dobAfterTarget" };
  }

  const isLeapDayBirth = dob.month === 2 && dob.day === 29;
  const breakdown = computeDateBreakdown(dob, target);

  const dobEpochDay = toEpochDay(dob);
  const targetEpochDay = toEpochDay(target);
  const totalDays = targetEpochDay - dobEpochDay;
  const totalWeeks = totalDays / 7;
  const totalMonths = breakdown.years * 12 + breakdown.months;

  const today = getTodayLocalDate(now);
  const targetIsToday = compareLocalDates(target, today) === 0;
  const subDaySeconds = targetIsToday
    ? now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds()
    : 0;

  const totalHours = totalDays * 24 + (targetIsToday ? now.getHours() : 0);
  const totalMinutes = totalDays * 1440 + (targetIsToday ? now.getHours() * 60 + now.getMinutes() : 0);
  const totalSeconds = totalDays * 86_400 + subDaySeconds;

  // Next birthday relative to target date
  const candidateThisYear = getObservedBirthday(dob, target.year, leapPolicy);
  const cmpThisYear = compareLocalDates(candidateThisYear.date, target);
  const isToday = cmpThisYear === 0;

  let nextObs = candidateThisYear;
  let prevObs = getObservedBirthday(dob, target.year - 1, leapPolicy);

  if (cmpThisYear < 0) {
    prevObs = candidateThisYear;
    nextObs = getObservedBirthday(dob, target.year + 1, leapPolicy);
  }

  const turningAge = nextObs.date.year - dob.year;

  let daysRemaining = 0;
  let hoursRemaining = 0;
  let minutesRemaining = 0;
  let secondsRemaining = 0;
  let progressPct = 100;

  if (!isToday) {
    const nextDateLocal = toLocalDateObj(nextObs.date, 0, 0, 0);
    const refLocal = targetIsToday ? now : toLocalDateObj(target, 0, 0, 0);
    const diffMs = Math.max(0, nextDateLocal.getTime() - refLocal.getTime());

    daysRemaining = Math.floor(diffMs / MS_PER_DAY);
    hoursRemaining = Math.floor((diffMs % MS_PER_DAY) / MS_PER_HOUR);
    minutesRemaining = Math.floor((diffMs % MS_PER_HOUR) / MS_PER_MIN);
    secondsRemaining = Math.floor((diffMs % MS_PER_MIN) / 1000);

    const spanDays = Math.max(1, toEpochDay(nextObs.date) - toEpochDay(prevObs.date));
    const elapsedDays = Math.max(0, targetEpochDay - toEpochDay(prevObs.date));
    progressPct = Math.min(100, Math.max(0, (elapsedDays / spanDays) * 100));
  }

  const nextBirthday: NextBirthdayInfo = {
    date: nextObs.date,
    iso: formatLocalDateISO(nextObs.date),
    weekday: getWeekdayUTC(nextObs.date),
    turningAge,
    isToday,
    isObservedShifted: nextObs.shifted,
    daysRemaining,
    hoursRemaining,
    minutesRemaining,
    secondsRemaining,
    progressPct,
  };

  // Milestones relative to target date
  const buildMilestone = (key: MilestoneKey, date: LocalDateParts): MilestoneItem => {
    const daysAway = toEpochDay(date) - targetEpochDay;
    return {
      key,
      date,
      iso: formatLocalDateISO(date),
      reached: daysAway <= 0,
      daysAway,
    };
  };

  const milestones: MilestoneItem[] = [
    buildMilestone("days10000", addDaysLocal(dob, 10_000)),
    buildMilestone("billionSeconds", addDaysLocal(dob, Math.ceil(ONE_BILLION_SECONDS_DAYS))),
    buildMilestone("age18", getObservedBirthday(dob, dob.year + 18, leapPolicy).date),
    buildMilestone("age21", getObservedBirthday(dob, dob.year + 21, leapPolicy).date),
    buildMilestone("age30", getObservedBirthday(dob, dob.year + 30, leapPolicy).date),
    buildMilestone("age50", getObservedBirthday(dob, dob.year + 50, leapPolicy).date),
    buildMilestone("age65", getObservedBirthday(dob, dob.year + 65, leapPolicy).date),
  ];

  return {
    valid: true,
    dob,
    target,
    isLeapDayBirth,
    leapPolicy,
    breakdown,
    totals: {
      months: totalMonths,
      weeks: totalWeeks,
      days: totalDays,
      hours: totalHours,
      minutes: totalMinutes,
      seconds: totalSeconds,
    },
    birthWeekday: getWeekdayUTC(dob),
    zodiac: getWesternZodiac(dob.month, dob.day),
    chineseZodiac: getChineseZodiac(dob.year),
    generation: getGeneration(dob.year),
    nextBirthday,
    milestones,
  };
}

export function compareTwoBirthdates(
  dobAIso: string,
  dobBIso: string
): AgeComparisonResult | null {
  const a = parseLocalDate(dobAIso);
  const b = parseLocalDate(dobBIso);
  if (!a || !b) return null;

  const cmp = compareLocalDates(a, b);
  if (cmp === 0) {
    return {
      older: "same",
      diff: { years: 0, months: 0, days: 0 },
      totalDaysDiff: 0,
    };
  }
  const earlier = cmp < 0 ? a : b;
  const later = cmp < 0 ? b : a;
  return {
    older: cmp < 0 ? "a" : "b",
    diff: computeDateBreakdown(earlier, later),
    totalDaysDiff: toEpochDay(later) - toEpochDay(earlier),
  };
}
