export type SleepMode = "wakeUp" | "bedtime" | "now";

export type SleepAgeGroup =
  | "newborn"
  | "infant"
  | "toddler"
  | "preschool"
  | "schoolAge"
  | "teen"
  | "youngAdult"
  | "adult"
  | "olderAdult";

export type SleepQualityTier = "recommended" | "minimum" | "short";

export type SleepErrorKey = "invalidTime" | "invalidFallAsleep" | "invalidCycleLength";

export interface SleepInputs {
  mode: SleepMode;
  /** Time string "HH:MM" (24h internal representation). Ignored in "now" mode if liveMinutes is supplied. */
  timeValue: string;
  /** Current local minutes since midnight used in "now" mode. */
  nowMinutes?: number;
  fallAsleepMin: number;
  cycleLengthMin: number;
  ageGroup: SleepAgeGroup;
}

export interface SleepCycleOption {
  cycles: number;
  totalSleepMin: number;
  totalSleepHours: number;
  bedtimeMin: number;
  wakeMin: number;
  tier: SleepQualityTier;
  isBest: boolean;
  isUnder6h: boolean;
  /** Illustrative stage ratios per cycle (approximate only). */
  stagesApprox: {
    lightPct: number;
    deepPct: number;
    remPct: number;
  };
}

export interface SleepAgeGuideline {
  group: SleepAgeGroup;
  minHours: number;
  maxHours: number;
  idealCycles: number;
}

export interface SleepSuccessResult {
  valid: true;
  mode: SleepMode;
  anchorMinutes: number;
  fallAsleepMin: number;
  cycleLengthMin: number;
  options: SleepCycleOption[];
  recommendedBedMin: number;
  caffeineCutoffMin: number;
  napPowerStartMin: number;
  napPowerEndMin: number;
  napFullEndMin: number;
  ageGuideline: SleepAgeGuideline;
}

export interface SleepErrorResult {
  valid: false;
  error: SleepErrorKey;
}

export type SleepResult = SleepSuccessResult | SleepErrorResult;

export const MINUTES_PER_DAY = 1440;
export const DEFAULT_FALL_ASLEEP_MIN = 15;
export const DEFAULT_CYCLE_LENGTH_MIN = 90;
export const CAFFEINE_CUTOFF_HOURS = 8;
export const POWER_NAP_MIN = 20;

/**
 * General sleep duration guidelines (hours/night) based on
 * National Sleep Foundation & CDC public recommendations.
 */
export const SLEEP_AGE_GUIDELINES: readonly SleepAgeGuideline[] = [
  { group: "newborn", minHours: 14, maxHours: 17, idealCycles: 6 },
  { group: "infant", minHours: 12, maxHours: 15, idealCycles: 6 },
  { group: "toddler", minHours: 11, maxHours: 14, idealCycles: 6 },
  { group: "preschool", minHours: 10, maxHours: 13, idealCycles: 6 },
  { group: "schoolAge", minHours: 9, maxHours: 11, idealCycles: 6 },
  { group: "teen", minHours: 8, maxHours: 10, idealCycles: 6 },
  { group: "youngAdult", minHours: 7, maxHours: 9, idealCycles: 5 },
  { group: "adult", minHours: 7, maxHours: 9, idealCycles: 5 },
  { group: "olderAdult", minHours: 7, maxHours: 8, idealCycles: 5 },
];

export function wrapMinutes(minutes: number): number {
  return ((Math.round(minutes) % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
}

export function parseTimeToMinutes(value: string): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!m) return null;
  const hh = Number(m[1]);
  const mm = Number(m[2]);
  if (!Number.isInteger(hh) || !Number.isInteger(mm) || hh < 0 || hh > 23 || mm < 0 || mm > 59) {
    return null;
  }
  return hh * 60 + mm;
}

export function minutesToHHMM(minutes: number): string {
  const w = wrapMinutes(minutes);
  const hh = Math.floor(w / 60);
  const mm = w % 60;
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

export function formatMinutesLocale(
  minutes: number,
  locale: string,
  hour12Override?: boolean
): string {
  const w = wrapMinutes(minutes);
  const d = new Date(2026, 0, 1, Math.floor(w / 60), w % 60, 0, 0);
  return new Intl.DateTimeFormat(locale, {
    hour: "2-digit",
    minute: "2-digit",
    ...(hour12Override !== undefined ? { hour12: hour12Override } : {}),
  }).format(d);
}

export function computeSleepCycles(inputs: SleepInputs): SleepResult {
  const { mode, timeValue, nowMinutes, fallAsleepMin, cycleLengthMin, ageGroup } = inputs;

  if (!Number.isFinite(fallAsleepMin) || fallAsleepMin < 0 || fallAsleepMin > 60) {
    return { valid: false, error: "invalidFallAsleep" };
  }
  if (!Number.isFinite(cycleLengthMin) || cycleLengthMin < 70 || cycleLengthMin > 120) {
    return { valid: false, error: "invalidCycleLength" };
  }

  let anchorMinutes: number | null = null;
  if (mode === "now") {
    if (typeof nowMinutes === "number" && Number.isFinite(nowMinutes)) {
      anchorMinutes = wrapMinutes(nowMinutes);
    } else {
      const now = new Date();
      anchorMinutes = now.getHours() * 60 + now.getMinutes();
    }
  } else {
    anchorMinutes = parseTimeToMinutes(timeValue);
  }

  if (anchorMinutes === null) {
    return { valid: false, error: "invalidTime" };
  }

  const guideline =
    SLEEP_AGE_GUIDELINES.find((g) => g.group === ageGroup) ?? SLEEP_AGE_GUIDELINES[7];

  const cycleCounts = [6, 5, 4, 3];
  const options: SleepCycleOption[] = cycleCounts.map((cycles) => {
    const totalSleepMin = cycles * cycleLengthMin;
    const totalSleepHours = totalSleepMin / 60;

    let bedtimeMin: number;
    let wakeMin: number;
    if (mode === "wakeUp") {
      wakeMin = anchorMinutes;
      bedtimeMin = wrapMinutes(wakeMin - totalSleepMin - fallAsleepMin);
    } else {
      bedtimeMin = anchorMinutes;
      wakeMin = wrapMinutes(bedtimeMin + fallAsleepMin + totalSleepMin);
    }

    const tier: SleepQualityTier =
      cycles >= 5 ? "recommended" : cycles === 4 ? "minimum" : "short";

    // Approximate illustrative stage breakdown (early cycles have more deep, later have more REM)
    const deepPct = cycles <= 3 ? 25 : cycles === 4 ? 22 : cycles === 5 ? 19 : 17;
    const remPct = cycles <= 3 ? 18 : cycles === 4 ? 21 : cycles === 5 ? 24 : 26;
    const lightPct = 100 - deepPct - remPct;

    return {
      cycles,
      totalSleepMin,
      totalSleepHours,
      bedtimeMin,
      wakeMin,
      tier,
      isBest: cycles === guideline.idealCycles,
      isUnder6h: totalSleepMin < 360,
      stagesApprox: { lightPct, deepPct, remPct },
    };
  });

  const bestOption = options.find((o) => o.isBest) ?? options[1];
  const recommendedBedMin = bestOption.bedtimeMin;
  const caffeineCutoffMin = wrapMinutes(recommendedBedMin - CAFFEINE_CUTOFF_HOURS * 60);

  const napBase =
    typeof nowMinutes === "number" && Number.isFinite(nowMinutes)
      ? wrapMinutes(nowMinutes)
      : (() => {
          const n = new Date();
          return n.getHours() * 60 + n.getMinutes();
        })();

  return {
    valid: true,
    mode,
    anchorMinutes,
    fallAsleepMin,
    cycleLengthMin,
    options,
    recommendedBedMin,
    caffeineCutoffMin,
    napPowerStartMin: napBase,
    napPowerEndMin: wrapMinutes(napBase + POWER_NAP_MIN),
    napFullEndMin: wrapMinutes(napBase + cycleLengthMin),
    ageGuideline: guideline,
  };
}

/**
 * Generates an RFC 5545 `.ics` calendar reminder for a target bedtime or wake-up time.
 */
export function buildSleepIcsContent(params: {
  title: string;
  description: string;
  targetMinutes: number;
  now?: Date;
}): string {
  const base = params.now ? new Date(params.now.getTime()) : new Date();
  const target = new Date(base.getFullYear(), base.getMonth(), base.getDate(), 0, 0, 0, 0);
  const wrapped = wrapMinutes(params.targetMinutes);
  target.setHours(Math.floor(wrapped / 60), wrapped % 60, 0, 0);
  if (target.getTime() <= base.getTime()) {
    target.setDate(target.getDate() + 1);
  }
  const end = new Date(target.getTime() + 15 * 60 * 1000);

  const fmt = (d: Date) =>
    `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(
      d.getDate()
    ).padStart(2, "0")}T${String(d.getHours()).padStart(2, "0")}${String(
      d.getMinutes()
    ).padStart(2, "0")}00`;

  const esc = (s: string) => s.replace(/[\r\n]+/g, " ").replace(/([,;\\])/g, "\\$1");

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Functivo//Sleep Cycle Calculator//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:functivo-sleep-${fmt(target)}@functivo.com`,
    `DTSTAMP:${fmt(base)}`,
    `DTSTART:${fmt(target)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${esc(params.title)}`,
    `DESCRIPTION:${esc(params.description)}`,
    "BEGIN:VALARM",
    "TRIGGER:-PT15M",
    "ACTION:DISPLAY",
    `DESCRIPTION:${esc(params.title)}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
