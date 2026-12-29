/**
 * DST-safe ovulation & fertile window math engine (client-side only).
 * All date offsets use integer UTC epoch days from pregnancyMath.ts helpers.
 */

import {
  addDaysYMD,
  diffDaysYMD,
  formatPartsYMD,
  getTodayLocalYMD,
  parseLocalYMD,
  type IcsEventInput,
} from "./pregnancyMath";

export const MIN_OVULATION_CYCLE = 21;
export const MAX_OVULATION_CYCLE = 45;
export const DEFAULT_OVULATION_CYCLE = 28;

export const MIN_LUTEAL_DAYS = 8;
export const MAX_LUTEAL_DAYS = 16;
export const DEFAULT_LUTEAL_DAYS = 14;

export const MIN_FORECAST_CYCLES = 3;
export const MAX_FORECAST_CYCLES = 12;
export const DEFAULT_FORECAST_CYCLES = 6;

export interface OvulationInput {
  /** First day of last menstrual period (YYYY-MM-DD). */
  lastPeriodYmd: string;
  /** Average cycle length in days (21..45, default 28). */
  cycleLength: number;
  /** Luteal phase length in days (8..16, default 14). */
  lutealPhase: number;
  /** Number of cycles to forecast (3..12, default 6). */
  forecastCycles: number;
  /** Reference "today" date in YYYY-MM-DD (defaults to local today). */
  todayYmd?: string;
}

export type OvulationValidationError =
  | "invalid_date"
  | "future_date"
  | "cycle_out_of_range"
  | "luteal_out_of_range"
  | "forecast_out_of_range";

export interface OvulationCycleEntry {
  cycleNumber: number;
  periodStartYmd: string;
  /** Typical 5-day period range for calendar highlighting (periodStart .. periodStart + 4). */
  periodEndYmd: string;
  fertileStartYmd: string;
  fertileEndYmd: string;
  peakStartYmd: string;
  peakEndYmd: string;
  ovulationYmd: string;
  nextPeriodYmd: string;
  eddIfConceiveYmd: string;
  /** Cycle day index (1-based) on which ovulation occurs. */
  ovulationCycleDay: number;
}

export interface OvulationResultSuccess {
  valid: true;
  todayYmd: string;
  cycleLength: number;
  lutealPhase: number;
  forecastCycles: number;
  /** Current (or next upcoming) highlighted cycle entry. */
  primaryCycle: OvulationCycleEntry;
  /** All forecasted cycle entries (length === forecastCycles). */
  cycles: OvulationCycleEntry[];
  /** Countdown in days until the next upcoming ovulation from todayYmd (0 if today). */
  daysUntilNextOvulation: number;
  /** Which cycle entry is the next upcoming ovulation. */
  nextUpcomingCycle: OvulationCycleEntry;
  /** Irregular-cycle estimate (cycle ± 3 days) based on primary cycle start. */
  irregularRange: {
    earliestOvulationYmd: string;
    latestOvulationYmd: string;
    earliestFertileStartYmd: string;
    latestFertileEndYmd: string;
  };
}

export interface OvulationResultError {
  valid: false;
  error: OvulationValidationError;
}

export type OvulationResult = OvulationResultSuccess | OvulationResultError;

export function calculateOvulation(input: OvulationInput): OvulationResult {
  if (!parseLocalYMD(input.lastPeriodYmd)) {
    return { valid: false, error: "invalid_date" };
  }

  const todayYmd =
    input.todayYmd && parseLocalYMD(input.todayYmd)
      ? input.todayYmd
      : getTodayLocalYMD();

  if (diffDaysYMD(todayYmd, input.lastPeriodYmd) > 0) {
    return { valid: false, error: "future_date" };
  }

  const cycleLength = Math.round(input.cycleLength);
  if (
    !Number.isFinite(cycleLength) ||
    cycleLength < MIN_OVULATION_CYCLE ||
    cycleLength > MAX_OVULATION_CYCLE
  ) {
    return { valid: false, error: "cycle_out_of_range" };
  }

  const lutealPhase = Math.round(input.lutealPhase);
  if (
    !Number.isFinite(lutealPhase) ||
    lutealPhase < MIN_LUTEAL_DAYS ||
    lutealPhase > MAX_LUTEAL_DAYS ||
    lutealPhase >= cycleLength - 3
  ) {
    return { valid: false, error: "luteal_out_of_range" };
  }

  const forecastCycles = Math.round(input.forecastCycles);
  if (
    !Number.isFinite(forecastCycles) ||
    forecastCycles < MIN_FORECAST_CYCLES ||
    forecastCycles > MAX_FORECAST_CYCLES
  ) {
    return { valid: false, error: "forecast_out_of_range" };
  }

  const cycles: OvulationCycleEntry[] = [];
  const ovulationOffset = cycleLength - lutealPhase;

  for (let i = 0; i < forecastCycles; i++) {
    const periodStartYmd = addDaysYMD(input.lastPeriodYmd, i * cycleLength);
    const ovulationYmd = addDaysYMD(periodStartYmd, ovulationOffset);
    const fertileStartYmd = addDaysYMD(ovulationYmd, -5);
    const fertileEndYmd = ovulationYmd;
    const peakStartYmd = addDaysYMD(ovulationYmd, -2);
    const peakEndYmd = ovulationYmd;
    const nextPeriodYmd = addDaysYMD(periodStartYmd, cycleLength);
    const eddIfConceiveYmd = addDaysYMD(ovulationYmd, 266);

    cycles.push({
      cycleNumber: i + 1,
      periodStartYmd,
      periodEndYmd: addDaysYMD(periodStartYmd, 4),
      fertileStartYmd,
      fertileEndYmd,
      peakStartYmd,
      peakEndYmd,
      ovulationYmd,
      nextPeriodYmd,
      eddIfConceiveYmd,
      ovulationCycleDay: ovulationOffset + 1,
    });
  }

  const primaryCycle = cycles[0];
  let nextUpcomingCycle = cycles[0];
  let daysUntilNextOvulation = diffDaysYMD(todayYmd, cycles[0].ovulationYmd);

  if (daysUntilNextOvulation < 0) {
    const found = cycles.find((c) => diffDaysYMD(todayYmd, c.ovulationYmd) >= 0);
    if (found) {
      nextUpcomingCycle = found;
      daysUntilNextOvulation = diffDaysYMD(todayYmd, found.ovulationYmd);
    } else {
      // Compute the next cycle strictly beyond the forecast window
      let extraIndex = forecastCycles;
      while (extraIndex < forecastCycles + 24) {
        const start = addDaysYMD(input.lastPeriodYmd, extraIndex * cycleLength);
        const ov = addDaysYMD(start, ovulationOffset);
        const delta = diffDaysYMD(todayYmd, ov);
        if (delta >= 0) {
          nextUpcomingCycle = {
            cycleNumber: extraIndex + 1,
            periodStartYmd: start,
            periodEndYmd: addDaysYMD(start, 4),
            fertileStartYmd: addDaysYMD(ov, -5),
            fertileEndYmd: ov,
            peakStartYmd: addDaysYMD(ov, -2),
            peakEndYmd: ov,
            ovulationYmd: ov,
            nextPeriodYmd: addDaysYMD(start, cycleLength),
            eddIfConceiveYmd: addDaysYMD(ov, 266),
            ovulationCycleDay: ovulationOffset + 1,
          };
          daysUntilNextOvulation = delta;
          break;
        }
        extraIndex++;
      }
      if (daysUntilNextOvulation < 0) {
        daysUntilNextOvulation = 0;
      }
    }
  }

  // Irregular-cycle spread (± 3 days) anchored on primary cycle start
  const earliestOvulationYmd = addDaysYMD(
    primaryCycle.periodStartYmd,
    Math.max(5, ovulationOffset - 3)
  );
  const latestOvulationYmd = addDaysYMD(
    primaryCycle.periodStartYmd,
    ovulationOffset + 3
  );

  return {
    valid: true,
    todayYmd,
    cycleLength,
    lutealPhase,
    forecastCycles,
    primaryCycle,
    cycles,
    daysUntilNextOvulation,
    nextUpcomingCycle,
    irregularRange: {
      earliestOvulationYmd,
      latestOvulationYmd,
      earliestFertileStartYmd: addDaysYMD(earliestOvulationYmd, -5),
      latestFertileEndYmd: latestOvulationYmd,
    },
  };
}

export type DayMarkerKind =
  | "none"
  | "period"
  | "fertile"
  | "peak"
  | "ovulation"
  | "dueDate";

export interface CalendarCell {
  ymd: string | null;
  dayNumber: number | null;
  isToday: boolean;
  kind: DayMarkerKind;
}

export interface CalendarMonthGrid {
  year: number;
  monthIndex: number; // 0..11
  label: string;
  weekdayLabels: string[];
  cells: CalendarCell[];
}

/**
 * Resolves the locale's first day of week (0 = Sunday .. 6 = Saturday).
 * Falls back cleanly when Intl.Locale.prototype.getWeekInfo is unavailable.
 */
export function getLocaleFirstDayOfWeek(locale: string): number {
  try {
    const loc = new Intl.Locale(locale) as Intl.Locale & {
      getWeekInfo?: () => { firstDay?: number };
      weekInfo?: { firstDay?: number };
    };
    const info =
      typeof loc.getWeekInfo === "function" ? loc.getWeekInfo() : loc.weekInfo;
    if (info && typeof info.firstDay === "number") {
      // Intl weekInfo uses 1=Mon..7=Sun; convert to JS 0=Sun..6=Sat
      return info.firstDay % 7;
    }
  } catch {
    // Fallback heuristic below
  }

  const base = locale.toLowerCase().split("-")[0];
  // Saturday start for Arabic; Sunday for US/JP/KO/HI/BN/ID/UR/PT-BR; Monday for Europe/TR/RU/ZH
  if (base === "ar") return 6;
  if (["en", "ja", "ko", "hi", "bn", "id", "ur"].includes(base)) return 0;
  return 1;
}

/**
 * Builds 3 consecutive calendar month grids starting at the month of `anchorYmd`.
 */
export function buildThreeMonthCalendar(
  anchorYmd: string,
  cycles: OvulationCycleEntry[],
  locale: string,
  todayYmd: string,
  highlightDueDateYmd?: string
): CalendarMonthGrid[] {
  const parsed = parseLocalYMD(anchorYmd) ?? parseLocalYMD(todayYmd);
  if (!parsed) return [];

  const firstDay = getLocaleFirstDayOfWeek(locale);

  // Build lookup map of day -> highest-priority marker
  const dayMarkers = new Map<string, DayMarkerKind>();
  const setMarker = (ymd: string, kind: DayMarkerKind) => {
    const priority: Record<DayMarkerKind, number> = {
      none: 0,
      period: 1,
      fertile: 2,
      peak: 3,
      ovulation: 4,
      dueDate: 5,
    };
    const prev = dayMarkers.get(ymd) ?? "none";
    if (priority[kind] >= priority[prev]) {
      dayMarkers.set(ymd, kind);
    }
  };

  for (const c of cycles) {
    for (let d = 0; d < 5; d++) {
      setMarker(addDaysYMD(c.periodStartYmd, d), "period");
    }
    for (let d = 0; d <= 5; d++) {
      setMarker(addDaysYMD(c.fertileStartYmd, d), "fertile");
    }
    for (let d = 0; d <= 2; d++) {
      setMarker(addDaysYMD(c.peakStartYmd, d), "peak");
    }
    setMarker(c.ovulationYmd, "ovulation");
  }
  if (highlightDueDateYmd) {
    setMarker(highlightDueDateYmd, "dueDate");
  }

  // Localized narrow/short weekday labels ordered by `firstDay`
  const weekdayLabels: string[] = [];
  let weekdayFmt: Intl.DateTimeFormat;
  try {
    weekdayFmt = new Intl.DateTimeFormat(locale, { weekday: "short" });
  } catch {
    weekdayFmt = new Intl.DateTimeFormat("en", { weekday: "short" });
  }
  // 2024-01-07 is a Sunday
  for (let i = 0; i < 7; i++) {
    const dayIdx = (firstDay + i) % 7;
    weekdayLabels.push(weekdayFmt.format(new Date(2024, 0, 7 + dayIdx)));
  }

  let monthFmt: Intl.DateTimeFormat;
  try {
    monthFmt = new Intl.DateTimeFormat(locale, {
      month: "long",
      year: "numeric",
    });
  } catch {
    monthFmt = new Intl.DateTimeFormat("en", {
      month: "long",
      year: "numeric",
    });
  }

  const months: CalendarMonthGrid[] = [];
  for (let offset = 0; offset < 3; offset++) {
    const totalMonths = parsed.y * 12 + (parsed.m - 1) + offset;
    const year = Math.floor(totalMonths / 12);
    const monthIndex = totalMonths % 12;
    const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
    const startWeekday = new Date(year, monthIndex, 1).getDay(); // 0=Sun..6=Sat
    const leadingEmpty = (startWeekday - firstDay + 7) % 7;

    const cells: CalendarCell[] = [];
    for (let b = 0; b < leadingEmpty; b++) {
      cells.push({ ymd: null, dayNumber: null, isToday: false, kind: "none" });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const ymd = formatPartsYMD({ y: year, m: monthIndex + 1, d: day });
      cells.push({
        ymd,
        dayNumber: day,
        isToday: ymd === todayYmd,
        kind: dayMarkers.get(ymd) ?? "none",
      });
    }
    while (cells.length % 7 !== 0) {
      cells.push({ ymd: null, dayNumber: null, isToday: false, kind: "none" });
    }

    months.push({
      year,
      monthIndex,
      label: monthFmt.format(new Date(year, monthIndex, 1)),
      weekdayLabels,
      cells,
    });
  }

  return months;
}

export function buildOvulationIcsEvents(
  cycles: OvulationCycleEntry[],
  labels: {
    fertilePrefix: string;
    ovulationPrefix: string;
    periodPrefix: string;
    note: string;
  }
): IcsEventInput[] {
  const events: IcsEventInput[] = [];
  for (const c of cycles) {
    events.push({
      uid: `functivo-fertile-c${c.cycleNumber}-${c.fertileStartYmd}@functivo.com`,
      title: `${labels.fertilePrefix} (#${c.cycleNumber})`,
      description: labels.note,
      startDateYmd: c.fertileStartYmd,
      endDateYmd: c.fertileEndYmd,
    });
    events.push({
      uid: `functivo-ovulation-c${c.cycleNumber}-${c.ovulationYmd}@functivo.com`,
      title: `${labels.ovulationPrefix} (#${c.cycleNumber})`,
      description: labels.note,
      startDateYmd: c.ovulationYmd,
      endDateYmd: c.ovulationYmd,
    });
    events.push({
      uid: `functivo-period-c${c.cycleNumber}-${c.nextPeriodYmd}@functivo.com`,
      title: `${labels.periodPrefix} (#${c.cycleNumber + 1})`,
      description: labels.note,
      startDateYmd: c.nextPeriodYmd,
      endDateYmd: c.nextPeriodYmd,
    });
  }
  return events;
}
