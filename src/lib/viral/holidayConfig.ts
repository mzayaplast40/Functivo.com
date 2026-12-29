/**
 * Data-driven public holiday definitions for 16 global countries.
 * - Fixed & rule-based holidays (nth weekday, Gregorian Easter) are computed algorithmically.
 * - Lunar/Hijri/Diwali/CNY holidays use a clearly labeled static table (2024–2030)
 *   because exact local dates may vary by moon sighting or regional authority.
 */

export const HOLIDAY_DATA_MIN_YEAR = 2024;
export const HOLIDAY_DATA_MAX_YEAR = 2030;
export const HOLIDAY_DATA_YEAR_RANGE = "2024–2030";

export type SupportedCountryCode =
  | "US"
  | "GB"
  | "CA"
  | "DE"
  | "FR"
  | "ES"
  | "IT"
  | "TR"
  | "EG"
  | "SA"
  | "AE"
  | "IN"
  | "JP"
  | "CN"
  | "BR"
  | "ID";

export const SUPPORTED_COUNTRY_CODES: readonly SupportedCountryCode[] = [
  "US",
  "GB",
  "CA",
  "DE",
  "FR",
  "ES",
  "IT",
  "TR",
  "EG",
  "SA",
  "AE",
  "IN",
  "JP",
  "CN",
  "BR",
  "ID",
];

export type HolidayNameKey =
  | "newYear"
  | "mlkDay"
  | "presidentsDay"
  | "memorialDay"
  | "juneteenth"
  | "independenceDay"
  | "laborDay"
  | "veteransDay"
  | "thanksgiving"
  | "christmas"
  | "goodFriday"
  | "easterSunday"
  | "easterMonday"
  | "mayDay"
  | "boxingDay"
  | "canadaDay"
  | "germanUnity"
  | "bastilleDay"
  | "ascensionDay"
  | "whitMonday"
  | "armisticeDay"
  | "hispanidad"
  | "constitutionDay"
  | "republicDay"
  | "ferragosto"
  | "liberationDay"
  | "allSaints"
  | "nationalSovereignty"
  | "youthSportsDay"
  | "victoryDay"
  | "turkeyRepublic"
  | "eidAlFitr"
  | "eidAlAdha"
  | "islamicNewYear"
  | "ramadanStart"
  | "mawlid"
  | "saudiNational"
  | "saudiFounding"
  | "uaeNational"
  | "egyptRevolution"
  | "diwali"
  | "gandhiJayanti"
  | "lunarNewYear"
  | "goldenWeek"
  | "chinaNational"
  | "japanFoundation"
  | "japanCulture"
  | "japanLabor"
  | "brazilIndependence"
  | "brazilRepublic"
  | "carnival"
  | "indonesiaIndependence"
  | "nationalDay";

export interface ComputedHoliday {
  ymd: string; // YYYY-MM-DD
  nameKey: HolidayNameKey;
  isLunarEstimated: boolean;
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function formatYmdRaw(year: number, month: number, day: number): string {
  return `${String(year).padStart(4, "0")}-${pad2(month)}-${pad2(day)}`;
}

/** Anonymous Gregorian algorithm (Meeus/Jones/Butcher) for Easter Sunday. */
export function computeEasterSunday(year: number): { month: number; day: number } {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return { month, day };
}

function shiftGregorianDate(
  year: number,
  month: number,
  day: number,
  deltaDays: number
): { year: number; month: number; day: number } {
  const dt = new Date(0);
  dt.setUTCFullYear(year, month - 1, day + deltaDays);
  dt.setUTCHours(0, 0, 0, 0);
  return {
    year: dt.getUTCFullYear(),
    month: dt.getUTCMonth() + 1,
    day: dt.getUTCDate(),
  };
}

/** Returns the Nth weekday (1..5, or -1 for last) in a month (weekday: 0=Sun..6=Sat). */
export function computeNthWeekdayOfMonth(
  year: number,
  month: number,
  weekday: number,
  nth: number
): { year: number; month: number; day: number } {
  if (nth > 0) {
    const first = new Date(0);
    first.setUTCFullYear(year, month - 1, 1);
    const firstDow = first.getUTCDay();
    const diff = (weekday - firstDow + 7) % 7;
    return { year, month, day: 1 + diff + (nth - 1) * 7 };
  }
  // Last weekday of month
  const last = new Date(0);
  last.setUTCFullYear(year, month, 0); // day 0 of next month = last day of `month`
  const lastDay = last.getUTCDate();
  const lastDow = last.getUTCDay();
  const diff = (lastDow - weekday + 7) % 7;
  return { year, month, day: lastDay - diff };
}

/**
 * Static table of estimated astronomical/lunar dates (2024–2030).
 * Dates for Islamic holidays may shift by ±1 day based on local moon sighting.
 */
export const LUNAR_DATES_TABLE: Record<
  "ramadanStart" | "eidAlFitr" | "eidAlAdha" | "islamicNewYear" | "mawlid" | "lunarNewYear" | "diwali" | "hanukkah",
  Partial<Record<number, string>>
> = {
  ramadanStart: {
    2024: "2024-03-11",
    2025: "2025-03-01",
    2026: "2026-02-18",
    2027: "2027-02-08",
    2028: "2028-01-28",
    2029: "2029-01-16",
    2030: "2030-01-05",
  },
  eidAlFitr: {
    2024: "2024-04-10",
    2025: "2025-03-30",
    2026: "2026-03-20",
    2027: "2027-03-09",
    2028: "2028-02-27",
    2029: "2029-02-14",
    2030: "2030-02-04",
  },
  eidAlAdha: {
    2024: "2024-06-16",
    2025: "2025-06-06",
    2026: "2026-05-27",
    2027: "2027-05-16",
    2028: "2028-05-05",
    2029: "2029-04-24",
    2030: "2030-04-13",
  },
  islamicNewYear: {
    2024: "2024-07-07",
    2025: "2025-06-26",
    2026: "2026-06-16",
    2027: "2027-06-06",
    2028: "2028-05-25",
    2029: "2029-05-14",
    2030: "2030-05-03",
  },
  mawlid: {
    2024: "2024-09-15",
    2025: "2025-09-04",
    2026: "2026-08-25",
    2027: "2027-08-14",
    2028: "2028-08-03",
    2029: "2029-07-23",
    2030: "2030-07-12",
  },
  lunarNewYear: {
    2024: "2024-02-10",
    2025: "2025-01-29",
    2026: "2026-02-17",
    2027: "2027-02-06",
    2028: "2028-01-26",
    2029: "2029-02-13",
    2030: "2030-02-03",
  },
  diwali: {
    2024: "2024-11-01",
    2025: "2025-10-20",
    2026: "2026-11-08",
    2027: "2027-10-29",
    2028: "2028-10-17",
    2029: "2029-11-05",
    2030: "2030-10-26",
  },
  hanukkah: {
    2024: "2024-12-25",
    2025: "2025-12-14",
    2026: "2026-12-04",
    2027: "2027-12-24",
    2028: "2028-12-12",
    2029: "2029-12-01",
    2030: "2030-12-20",
  },
};

export function getCountryNationalDay(
  country: SupportedCountryCode,
  year: number
): string {
  switch (country) {
    case "US":
      return formatYmdRaw(year, 7, 4);
    case "GB":
      return formatYmdRaw(year, 6, 15);
    case "CA":
      return formatYmdRaw(year, 7, 1);
    case "DE":
      return formatYmdRaw(year, 10, 3);
    case "FR":
      return formatYmdRaw(year, 7, 14);
    case "ES":
      return formatYmdRaw(year, 10, 12);
    case "IT":
      return formatYmdRaw(year, 6, 2);
    case "TR":
      return formatYmdRaw(year, 10, 29);
    case "EG":
      return formatYmdRaw(year, 7, 23);
    case "SA":
      return formatYmdRaw(year, 9, 23);
    case "AE":
      return formatYmdRaw(year, 12, 2);
    case "IN":
      return formatYmdRaw(year, 8, 15);
    case "JP":
      return formatYmdRaw(year, 2, 11);
    case "CN":
      return formatYmdRaw(year, 10, 1);
    case "BR":
      return formatYmdRaw(year, 9, 7);
    case "ID":
      return formatYmdRaw(year, 8, 17);
  }
}

export function getDefaultWorkWeekForCountry(
  country: SupportedCountryCode
): [boolean, boolean, boolean, boolean, boolean, boolean, boolean] {
  // Index: 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat
  if (country === "EG" || country === "SA") {
    // Sun–Thu work week
    return [true, true, true, true, true, false, false];
  }
  // Standard Mon–Fri work week
  return [false, true, true, true, true, true, false];
}

export function getCountryHolidaysForYear(
  country: SupportedCountryCode,
  year: number
): ComputedHoliday[] {
  const out: ComputedHoliday[] = [];
  const fixed = (m: number, d: number, nameKey: HolidayNameKey) => {
    out.push({ ymd: formatYmdRaw(year, m, d), nameKey, isLunarEstimated: false });
  };
  const nth = (m: number, wd: number, n: number, nameKey: HolidayNameKey) => {
    const p = computeNthWeekdayOfMonth(year, m, wd, n);
    out.push({ ymd: formatYmdRaw(p.year, p.month, p.day), nameKey, isLunarEstimated: false });
  };
  const easter = computeEasterSunday(year);
  const easterRel = (delta: number, nameKey: HolidayNameKey) => {
    const p = shiftGregorianDate(year, easter.month, easter.day, delta);
    out.push({ ymd: formatYmdRaw(p.year, p.month, p.day), nameKey, isLunarEstimated: false });
  };
  const lunar = (
    key: keyof typeof LUNAR_DATES_TABLE,
    nameKey: HolidayNameKey
  ) => {
    const d = LUNAR_DATES_TABLE[key][year];
    if (d) out.push({ ymd: d, nameKey, isLunarEstimated: true });
  };

  switch (country) {
    case "US":
      fixed(1, 1, "newYear");
      nth(1, 1, 3, "mlkDay");
      nth(2, 1, 3, "presidentsDay");
      nth(5, 1, -1, "memorialDay");
      fixed(6, 19, "juneteenth");
      fixed(7, 4, "independenceDay");
      nth(9, 1, 1, "laborDay");
      fixed(11, 11, "veteransDay");
      nth(11, 4, 4, "thanksgiving");
      fixed(12, 25, "christmas");
      break;
    case "GB":
      fixed(1, 1, "newYear");
      easterRel(-2, "goodFriday");
      easterRel(1, "easterMonday");
      nth(5, 1, 1, "mayDay");
      fixed(12, 25, "christmas");
      fixed(12, 26, "boxingDay");
      break;
    case "CA":
      fixed(1, 1, "newYear");
      easterRel(-2, "goodFriday");
      fixed(7, 1, "canadaDay");
      nth(9, 1, 1, "laborDay");
      nth(10, 1, 2, "thanksgiving");
      fixed(11, 11, "veteransDay");
      fixed(12, 25, "christmas");
      fixed(12, 26, "boxingDay");
      break;
    case "DE":
      fixed(1, 1, "newYear");
      easterRel(-2, "goodFriday");
      easterRel(1, "easterMonday");
      fixed(5, 1, "mayDay");
      easterRel(39, "ascensionDay");
      easterRel(50, "whitMonday");
      fixed(10, 3, "germanUnity");
      fixed(12, 25, "christmas");
      fixed(12, 26, "boxingDay");
      break;
    case "FR":
      fixed(1, 1, "newYear");
      easterRel(1, "easterMonday");
      fixed(5, 1, "mayDay");
      easterRel(39, "ascensionDay");
      easterRel(50, "whitMonday");
      fixed(7, 14, "bastilleDay");
      fixed(11, 1, "allSaints");
      fixed(11, 11, "armisticeDay");
      fixed(12, 25, "christmas");
      break;
    case "ES":
      fixed(1, 1, "newYear");
      easterRel(-2, "goodFriday");
      fixed(5, 1, "mayDay");
      fixed(10, 12, "hispanidad");
      fixed(11, 1, "allSaints");
      fixed(12, 6, "constitutionDay");
      fixed(12, 25, "christmas");
      break;
    case "IT":
      fixed(1, 1, "newYear");
      easterRel(1, "easterMonday");
      fixed(4, 25, "liberationDay");
      fixed(5, 1, "mayDay");
      fixed(6, 2, "republicDay");
      fixed(8, 15, "ferragosto");
      fixed(11, 1, "allSaints");
      fixed(12, 25, "christmas");
      fixed(12, 26, "boxingDay");
      break;
    case "TR":
      fixed(1, 1, "newYear");
      fixed(4, 23, "nationalSovereignty");
      fixed(5, 1, "mayDay");
      fixed(5, 19, "youthSportsDay");
      fixed(8, 30, "victoryDay");
      fixed(10, 29, "turkeyRepublic");
      lunar("eidAlFitr", "eidAlFitr");
      lunar("eidAlAdha", "eidAlAdha");
      break;
    case "EG":
      fixed(7, 23, "egyptRevolution");
      lunar("eidAlFitr", "eidAlFitr");
      lunar("eidAlAdha", "eidAlAdha");
      lunar("islamicNewYear", "islamicNewYear");
      lunar("mawlid", "mawlid");
      break;
    case "SA":
      fixed(2, 22, "saudiFounding");
      fixed(9, 23, "saudiNational");
      lunar("eidAlFitr", "eidAlFitr");
      lunar("eidAlAdha", "eidAlAdha");
      break;
    case "AE":
      fixed(1, 1, "newYear");
      fixed(12, 2, "uaeNational");
      lunar("eidAlFitr", "eidAlFitr");
      lunar("eidAlAdha", "eidAlAdha");
      lunar("islamicNewYear", "islamicNewYear");
      lunar("mawlid", "mawlid");
      break;
    case "IN":
      fixed(1, 26, "republicDay");
      fixed(8, 15, "independenceDay");
      fixed(10, 2, "gandhiJayanti");
      fixed(12, 25, "christmas");
      lunar("diwali", "diwali");
      lunar("eidAlFitr", "eidAlFitr");
      lunar("eidAlAdha", "eidAlAdha");
      break;
    case "JP":
      fixed(1, 1, "newYear");
      fixed(2, 11, "japanFoundation");
      fixed(5, 3, "constitutionDay");
      fixed(5, 5, "goldenWeek");
      fixed(11, 3, "japanCulture");
      fixed(11, 23, "japanLabor");
      break;
    case "CN":
      fixed(1, 1, "newYear");
      fixed(5, 1, "mayDay");
      fixed(10, 1, "chinaNational");
      lunar("lunarNewYear", "lunarNewYear");
      break;
    case "BR":
      fixed(1, 1, "newYear");
      easterRel(-47, "carnival");
      easterRel(-2, "goodFriday");
      fixed(5, 1, "mayDay");
      fixed(9, 7, "brazilIndependence");
      fixed(11, 15, "brazilRepublic");
      fixed(12, 25, "christmas");
      break;
    case "ID":
      fixed(1, 1, "newYear");
      easterRel(-2, "goodFriday");
      fixed(5, 1, "mayDay");
      fixed(8, 17, "indonesiaIndependence");
      fixed(12, 25, "christmas");
      lunar("lunarNewYear", "lunarNewYear");
      lunar("eidAlFitr", "eidAlFitr");
      lunar("eidAlAdha", "eidAlAdha");
      lunar("islamicNewYear", "islamicNewYear");
      break;
  }

  return out.sort((a, b) => a.ymd.localeCompare(b.ymd));
}
