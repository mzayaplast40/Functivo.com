/**
 * Pure TypeScript IANA Time Zone & Meeting Overlap engine.
 * Reuses Phase 5 date/timezone utilities (countdownMath.ts & dateDiffMath.ts).
 * Zero external date libraries; all DST rules come directly from Intl.DateTimeFormat.
 */

import { formatWideISO } from "./dateDiffMath";
import { getTodayYmdInTimezone, zonedDateTimeToUtcMs } from "./countdownMath";
import type { WorldCity } from "./timezoneCities";

export function isValidTimeZone(iana: string): boolean {
  if (!iana || typeof iana !== "string") return false;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: iana }).format(new Date(0));
    return true;
  } catch {
    return false;
  }
}

export function safeTimeZone(iana: string): string {
  return isValidTimeZone(iana) ? iana : "UTC";
}

export function getDefaultUserTimeZone(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return isValidTimeZone(tz) ? tz : "UTC";
  } catch {
    return "UTC";
  }
}

export function getLocalizedCountryName(countryCode: string, locale: string): string {
  try {
    const dn = new Intl.DisplayNames([locale, "en"], { type: "region" });
    return dn.of(countryCode) ?? countryCode;
  } catch {
    return countryCode;
  }
}

const WEEKDAY_MAP: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

export interface ZonedParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  weekday: number; // 0 = Sun .. 6 = Sat
  ymd: string;
  hhmm: string;
  offsetMinutes: number;
  abbr: string;
  isDst: boolean;
}

export function getOffsetMinutesAt(utcMs: number, rawTz: string): number {
  const timeZone = safeTimeZone(rawTz);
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
  const parts = fmt.formatToParts(new Date(utcMs));
  const y = Number(parts.find((p) => p.type === "year")?.value ?? 1970);
  const m = Number(parts.find((p) => p.type === "month")?.value ?? 1);
  const d = Number(parts.find((p) => p.type === "day")?.value ?? 1);
  const h = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
  const mi = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
  const s = Number(parts.find((p) => p.type === "second")?.value ?? 0);
  const asUtc = Date.UTC(y, m - 1, d, h, mi, s, 0);
  // Round to nearest minute to eliminate ms truncation drift
  return Math.round((asUtc - utcMs) / 60000);
}

export function isDstAt(utcMs: number, rawTz: string): boolean {
  const timeZone = safeTimeZone(rawTz);
  const year = new Date(utcMs).getUTCFullYear();
  const janOffset = getOffsetMinutesAt(Date.UTC(year, 0, 15, 12, 0, 0), timeZone);
  const julOffset = getOffsetMinutesAt(Date.UTC(year, 6, 15, 12, 0, 0), timeZone);
  if (janOffset === julOffset) return false; // Zone does not observe DST
  const standardOffset = Math.min(janOffset, julOffset);
  return getOffsetMinutesAt(utcMs, timeZone) > standardOffset;
}

export function formatUtcOffset(offsetMinutes: number): string {
  const sign = offsetMinutes >= 0 ? "+" : "-";
  const abs = Math.abs(Math.round(offsetMinutes));
  const hh = String(Math.floor(abs / 60)).padStart(2, "0");
  const mm = String(abs % 60).padStart(2, "0");
  return `UTC${sign}${hh}:${mm}`;
}

export function getZonedParts(utcMs: number, rawTz: string): ZonedParts {
  const timeZone = safeTimeZone(rawTz);
  const dt = new Date(utcMs);
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    weekday: "short",
    timeZoneName: "short",
    hourCycle: "h23",
  });
  const parts = fmt.formatToParts(dt);
  const year = Number(parts.find((p) => p.type === "year")?.value ?? 1970);
  const month = Number(parts.find((p) => p.type === "month")?.value ?? 1);
  const day = Number(parts.find((p) => p.type === "day")?.value ?? 1);
  const hourRaw = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
  const hour = hourRaw === 24 ? 0 : hourRaw;
  const minute = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
  const second = Number(parts.find((p) => p.type === "second")?.value ?? 0);
  const wdStr = parts.find((p) => p.type === "weekday")?.value ?? "Mon";
  const abbr = parts.find((p) => p.type === "timeZoneName")?.value ?? "";
  const offsetMinutes = getOffsetMinutesAt(utcMs, timeZone);

  return {
    year,
    month,
    day,
    hour,
    minute,
    second,
    weekday: WEEKDAY_MAP[wdStr] ?? 1,
    ymd: formatWideISO({ year, month, day }),
    hhmm: `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`,
    offsetMinutes,
    abbr,
    isDst: isDstAt(utcMs, timeZone),
  };
}

export function formatTimeDisplay(
  utcMs: number,
  rawTz: string,
  locale: string,
  use24Hour: boolean,
  withSeconds = false
): string {
  const timeZone = safeTimeZone(rawTz);
  try {
    return new Intl.DateTimeFormat(locale, {
      timeZone,
      hour: "2-digit",
      minute: "2-digit",
      ...(withSeconds ? { second: "2-digit" } : {}),
      hour12: !use24Hour,
    }).format(new Date(utcMs));
  } catch {
    return getZonedParts(utcMs, timeZone).hhmm;
  }
}

export function formatShortDate(
  utcMs: number,
  rawTz: string,
  locale: string
): string {
  const timeZone = safeTimeZone(rawTz);
  try {
    return new Intl.DateTimeFormat(locale, {
      timeZone,
      weekday: "short",
      month: "short",
      day: "numeric",
    }).format(new Date(utcMs));
  } catch {
    return getZonedParts(utcMs, timeZone).ymd;
  }
}

export function getDayDelta(sourceYmd: string, targetYmd: string): number {
  const parse = (s: string) => {
    const [y, m, d] = s.split("-").map(Number);
    return Date.UTC(y ?? 1970, (m ?? 1) - 1, d ?? 1);
  };
  return Math.round((parse(targetYmd) - parse(sourceYmd)) / 86_400_000);
}

export interface DstResolution {
  utcMs: number;
  status: "exact" | "gap" | "overlap";
  resolvedHHMM: string;
  alternativeUtcMs?: number;
}

/**
 * Resolves a local wall-clock time while explicitly detecting DST spring-forward
 * gaps (nonexistent times) and fall-back overlaps (ambiguous times).
 */
export function resolveLocalDateTimeWithDstCheck(
  ymd: string,
  timeHHMM: string,
  rawTz: string
): DstResolution {
  const timeZone = safeTimeZone(rawTz);
  const utcBase = zonedDateTimeToUtcMs(ymd, timeHHMM, timeZone);
  const check = getZonedParts(utcBase, timeZone);
  const mTime = /^(\d{2}):(\d{2})$/.exec(timeHHMM.trim());
  const reqHHMM = mTime ? `${mTime[1]}:${mTime[2]}` : "00:00";

  // Spring-forward gap: wall clock time does not exist, Intl shifts it forward
  if (check.ymd !== ymd || check.hhmm !== reqHHMM) {
    return {
      utcMs: utcBase,
      status: "gap",
      resolvedHHMM: check.hhmm,
    };
  }

  // Fall-back overlap: probe -1h and +1h offsets to see if a second instant matches the same wall time
  for (const deltaHours of [-1, 1]) {
    const probeMs = utcBase + deltaHours * 3_600_000;
    const p = getZonedParts(probeMs, timeZone);
    if (p.ymd === ymd && p.hhmm === reqHHMM) {
      const earlier = Math.min(utcBase, probeMs);
      const later = Math.max(utcBase, probeMs);
      return {
        utcMs: earlier,
        status: "overlap",
        resolvedHHMM: reqHHMM,
        alternativeUtcMs: later,
      };
    }
  }

  return {
    utcMs: utcBase,
    status: "exact",
    resolvedHHMM: reqHHMM,
  };
}

export interface ConvertedCityRow {
  city: WorldCity;
  parts: ZonedParts;
  offsetLabel: string;
  dayDelta: number;
  timeDiffHours: number;
}

export function convertInstantToCities(
  utcMs: number,
  sourceTz: string,
  targetCities: readonly WorldCity[]
): ConvertedCityRow[] {
  const srcParts = getZonedParts(utcMs, sourceTz);
  return targetCities.map((city) => {
    const parts = getZonedParts(utcMs, city.iana);
    return {
      city,
      parts,
      offsetLabel: formatUtcOffset(parts.offsetMinutes),
      dayDelta: getDayDelta(srcParts.ymd, parts.ymd),
      timeDiffHours: (parts.offsetMinutes - srcParts.offsetMinutes) / 60,
    };
  });
}

export interface TimeDifferenceResult {
  nowDiffHours: number;
  dateDiffHours: number;
  srcParts: ZonedParts;
  tgtParts: ZonedParts;
  dstChangeWithin30Days: boolean;
  dstChangeDateYmd: string | null;
  mismatchDiffHours: number | null;
}

export function calculateTimeDifference(
  srcTz: string,
  tgtTz: string,
  ymd: string,
  nowMs: number = Date.now()
): TimeDifferenceResult {
  const safeSrc = safeTimeZone(srcTz);
  const safeTgt = safeTimeZone(tgtTz);
  const dateUtc = zonedDateTimeToUtcMs(ymd, "12:00", safeSrc);

  const nowDiffHours =
    (getOffsetMinutesAt(nowMs, safeTgt) - getOffsetMinutesAt(nowMs, safeSrc)) / 60;
  const srcParts = getZonedParts(dateUtc, safeSrc);
  const tgtParts = getZonedParts(dateUtc, safeTgt);
  const dateDiffHours = (tgtParts.offsetMinutes - srcParts.offsetMinutes) / 60;

  let dstChangeWithin30Days = false;
  let dstChangeDateYmd: string | null = null;
  let mismatchDiffHours: number | null = null;

  for (let absDelta = 1; absDelta <= 30; absDelta++) {
    let found = false;
    for (const sign of [1, -1]) {
      const probeMs = dateUtc + sign * absDelta * 86_400_000;
      const d =
        (getOffsetMinutesAt(probeMs, safeTgt) - getOffsetMinutesAt(probeMs, safeSrc)) / 60;
      if (Math.abs(d - dateDiffHours) > 0.01) {
        dstChangeWithin30Days = true;
        dstChangeDateYmd = getTodayYmdInTimezone(probeMs, safeSrc);
        mismatchDiffHours = d;
        found = true;
        break;
      }
    }
    if (found) break;
  }

  return {
    nowDiffHours,
    dateDiffHours,
    srcParts,
    tgtParts,
    dstChangeWithin30Days,
    dstChangeDateYmd,
    mismatchDiffHours,
  };
}

export type HourBand = "working" | "fringe" | "night" | "weekend";

export type WeekendPreset = "sat-sun" | "fri-sat" | "fri-only" | "sun-only";

export const WEEKEND_PRESET_DAYS: Record<WeekendPreset, readonly number[]> = {
  "sat-sun": [0, 6],
  "fri-sat": [5, 6],
  "fri-only": [5],
  "sun-only": [0],
};

export interface MeetingParticipant {
  id: string;
  label: string;
  cityId: string;
  iana: string;
  workStartHour: number; // 0..23
  workEndHour: number; // 1..24
  weekendPreset: WeekendPreset;
}

export function classifyLocalHour(
  localHourFloat: number,
  weekday: number,
  workStart: number,
  workEnd: number,
  weekendPreset: WeekendPreset
): HourBand {
  if (WEEKEND_PRESET_DAYS[weekendPreset].includes(weekday)) return "weekend";
  if (localHourFloat >= workStart && localHourFloat < workEnd) return "working";
  // Comfortable early/late fringe: 2 hours before start and up to 4 hours after end (capped 07..21)
  const fringeStart = Math.max(6, workStart - 2);
  const fringeEnd = Math.min(22, workEnd + 3);
  if (localHourFloat >= fringeStart && localHourFloat < fringeEnd) return "fringe";
  return "night";
}

function bandScore(band: HourBand): number {
  switch (band) {
    case "working":
      return 3;
    case "fringe":
      return 1;
    case "night":
      return -4;
    case "weekend":
      return -6;
  }
}

export interface MeetingSlotParticipantStatus {
  participantId: string;
  label: string;
  iana: string;
  startBand: HourBand;
  endBand: HourBand;
  worstBand: HourBand;
  localStartParts: ZonedParts;
  localEndParts: ZonedParts;
  isFullyWorking: boolean;
}

export interface MeetingCandidateSlot {
  startUtcMs: number;
  endUtcMs: number;
  score: number;
  maxPossibleScore: number;
  allWorking: boolean;
  hasNightOrWeekend: boolean;
  statuses: MeetingSlotParticipantStatus[];
}

function worseBand(a: HourBand, b: HourBand): HourBand {
  const rank: Record<HourBand, number> = {
    working: 0,
    fringe: 1,
    night: 2,
    weekend: 3,
  };
  return rank[b] > rank[a] ? b : a;
}

/**
 * Evaluates candidate meeting slots across the selected day in the anchor zone.
 * Strictly verifies the ENTIRE duration [start, end) inside working hours:
 * e.g., a 60-minute meeting starting at 16:30 in a 09:00–17:00 schedule ends at 17:30 -> NOT fully working!
 */
export function findBestMeetingSlots(params: {
  participants: readonly MeetingParticipant[];
  ymd: string;
  anchorTz: string;
  durationMinutes: number;
  stepMinutes?: 15 | 30;
}): {
  topSlots: MeetingCandidateSlot[];
  hasFullWorkingOverlap: boolean;
} {
  const { participants, ymd, anchorTz, durationMinutes } = params;
  const step = params.stepMinutes ?? 30;
  if (participants.length === 0) {
    return { topSlots: [], hasFullWorkingOverlap: false };
  }

  const dayStartUtc = zonedDateTimeToUtcMs(ymd, "00:00", safeTimeZone(anchorTz));
  const durationMs = Math.max(15, Math.min(240, durationMinutes)) * 60_000;
  const maxPossibleScore = participants.length * 3;
  const candidates: MeetingCandidateSlot[] = [];

  for (let offsetMin = 0; offsetMin < 24 * 60; offsetMin += step) {
    const startUtcMs = dayStartUtc + offsetMin * 60_000;
    const endUtcMs = startUtcMs + durationMs;

    let score = 0;
    let allWorking = true;
    let hasNightOrWeekend = false;
    const statuses: MeetingSlotParticipantStatus[] = [];

    for (const p of participants) {
      const sp = getZonedParts(startUtcMs, p.iana);
      // Sample 1 minute before end to treat 17:00 end as inside [09:00, 17:00]
      const epCheck = getZonedParts(endUtcMs - 60_000, p.iana);
      const epDisplay = getZonedParts(endUtcMs, p.iana);

      const startHourF = sp.hour + sp.minute / 60;
      const endCheckHourF = epCheck.hour + epCheck.minute / 60;

      const startBand = classifyLocalHour(
        startHourF,
        sp.weekday,
        p.workStartHour,
        p.workEndHour,
        p.weekendPreset
      );
      const endBand = classifyLocalHour(
        endCheckHourF,
        epCheck.weekday,
        p.workStartHour,
        p.workEndHour,
        p.weekendPreset
      );
      // Also guard against crossing midnight inside the meeting
      const crossesDay = sp.ymd !== epCheck.ymd;
      const worst = crossesDay ? worseBand(worseBand(startBand, endBand), "night") : worseBand(startBand, endBand);
      const isFullyWorking = worst === "working";

      if (!isFullyWorking) allWorking = false;
      if (worst === "night" || worst === "weekend") hasNightOrWeekend = true;
      score += bandScore(worst);

      statuses.push({
        participantId: p.id,
        label: p.label,
        iana: p.iana,
        startBand,
        endBand,
        worstBand: worst,
        localStartParts: sp,
        localEndParts: epDisplay,
        isFullyWorking,
      });
    }

    candidates.push({
      startUtcMs,
      endUtcMs,
      score,
      maxPossibleScore,
      allWorking,
      hasNightOrWeekend,
      statuses,
    });
  }

  candidates.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    // Tie-break closer to midday UTC/anchor (09:00..15:00)
    const aMid = Math.abs((a.startUtcMs - dayStartUtc) / 3_600_000 - 12);
    const bMid = Math.abs((b.startUtcMs - dayStartUtc) / 3_600_000 - 12);
    return aMid - bMid;
  });

  const hasFullWorkingOverlap = candidates.some((c) => c.allWorking);

  // Deduplicate adjacent 30-min starts? Keep distinct top 5 best options spaced sensibly
  const picked: MeetingCandidateSlot[] = [];
  for (const cand of candidates) {
    if (picked.length >= 5) break;
    const tooClose = picked.some(
      (p) => Math.abs(p.startUtcMs - cand.startUtcMs) < 30 * 60_000
    );
    if (!tooClose) picked.push(cand);
  }

  return {
    topSlots: picked,
    hasFullWorkingOverlap,
  };
}

function toIcsUtcStamp(utcMs: number): string {
  const d = new Date(utcMs);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(
    d.getUTCHours()
  )}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`;
}

function escapeIcsText(s: string): string {
  return s
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

export function generateMeetingIcs(params: {
  title: string;
  description: string;
  startUtcMs: number;
  endUtcMs: number;
  uidSuffix?: string;
}): string {
  const nowStamp = toIcsUtcStamp(Date.now());
  const startStamp = toIcsUtcStamp(params.startUtcMs);
  const endStamp = toIcsUtcStamp(params.endUtcMs);
  const uid = `functivo-meeting-${startStamp}-${params.uidSuffix ?? "1"}@functivo.com`;
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Functivo//World Time Zone & Meeting Planner//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${nowStamp}`,
    `DTSTART:${startStamp}`,
    `DTEND:${endStamp}`,
    `SUMMARY:${escapeIcsText(params.title)}`,
    `DESCRIPTION:${escapeIcsText(params.description)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
