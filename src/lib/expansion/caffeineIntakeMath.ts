import {
  DEFAULT_ABSORPTION_LAG_HOURS,
  DEFAULT_HALF_LIFE_HOURS,
  DEFAULT_SLEEP_THRESHOLD_MG,
  FDA_DAILY_LIMIT_MG,
  LB_TO_KG,
  TIMELINE_HOURS,
  TIMELINE_STEP_HOURS,
  type CaffeinePresetId,
} from "./caffeineIntakeConfig";

export type WeightUnit = "kg" | "lb";
export type SleepImpactLevel = "low" | "moderate" | "high";

export interface CaffeineDose {
  id: string;
  preset: CaffeinePresetId;
  label: string;
  mg: number;
  time: string; // HH:MM
}

export interface CaffeineScenarioInput {
  doses: CaffeineDose[];
  halfLifeHours: number;
  bedtime: string; // HH:MM
  thresholdMg: number;
  absorptionLagEnabled: boolean;
  absorptionLagHours: number;
  weight?: number; // optional
  weightUnit: WeightUnit;
  cutoffDoseMg: number; // reference dose size for "latest safe last dose" solver
}

export interface CaffeineTimePoint {
  hour: number; // 0..48 from midnight of Day 0
  activeMg: number;
}

export interface DoseBedtimeContribution {
  id: string;
  label: string;
  preset: CaffeinePresetId;
  doseMg: number;
  time: string;
  timeHours: number;
  remainingAtBedtimeMg: number;
  sharePct: number;
}

export interface CaffeineSimulationResult {
  totalDailyMg: number;
  fdaLimitPct: number;
  overFdaLimit: boolean;
  mgPerKg: number | null;
  weightKg: number | null;
  effectiveBedtimeHour: number;
  bedtimeRolledOver: boolean;
  caffeineAtBedtimeMg: number;
  sleepImpact: SleepImpactLevel;
  peakMg: number;
  peakHour: number;
  latestSafeCutoffHour: number | null; // null if cutoffDoseMg <= thresholdMg
  latestSafeCutoffLabel: string; // HH:MM (or "dayBefore" handled in UI via offset)
  latestSafeCutoffDayOffset: number; // -1 if previous day, 0 same day, +1 next day
  clearanceHour: number | null; // first time after max(lastDose, bedtime) where total <= threshold
  clearanceDayOffset: number;
  clearanceTimeLabel: string | null;
  series: CaffeineTimePoint[];
  doseContributions: DoseBedtimeContribution[];
}

/** Parse "HH:MM" into hours since midnight (0..24). Returns null if invalid. */
export function parseTimeToHours(time: string): number | null {
  if (!time || typeof time !== "string") return null;
  const match = time.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (!Number.isInteger(h) || !Number.isInteger(m) || h < 0 || h > 23 || m < 0 || m > 59) {
    return null;
  }
  return h + m / 60;
}

/** Format an arbitrary hour (may be negative or >= 24) as { label: "HH:MM", dayOffset }. */
export function formatHourToClock(rawHour: number): { label: string; dayOffset: number } {
  if (!Number.isFinite(rawHour)) {
    return { label: "00:00", dayOffset: 0 };
  }
  const totalMinutes = Math.round(rawHour * 60);
  const dayOffset = Math.floor(totalMinutes / 1440);
  const modMinutes = ((totalMinutes % 1440) + 1440) % 1440;
  const h = Math.floor(modMinutes / 60);
  const m = modMinutes % 60;
  return {
    label: `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`,
    dayOffset,
  };
}

/**
 * Compute remaining active caffeine from a single dose at time `t` (hours).
 * Pure first-order decay: C(t) = D * 0.5^((t - t_eff) / t_half) for t >= t_eff.
 * When absorption lag is enabled (> 0), linearly ramps during [t_0, t_0 + lag]
 * before beginning first-order elimination from the peak at t_eff = t_0 + lag.
 */
export function doseActiveAtHour(
  doseMg: number,
  doseHour: number,
  t: number,
  halfLifeHours: number,
  absorptionLagHours = 0
): number {
  if (doseMg <= 0 || halfLifeHours <= 0 || t < doseHour) return 0;
  const lag = Math.max(0, absorptionLagHours);
  const effectiveStart = doseHour + lag;
  if (t < effectiveStart) {
    return lag > 0 ? doseMg * ((t - doseHour) / lag) : doseMg;
  }
  const elapsed = t - effectiveStart;
  return doseMg * Math.pow(0.5, elapsed / halfLifeHours);
}

/**
 * Compute total active caffeine at time `t` (hours) from all doses.
 */
export function totalActiveAtHour(
  doses: ReadonlyArray<{ mg: number; timeHours: number }>,
  t: number,
  halfLifeHours: number,
  absorptionLagHours = 0
): number {
  let sum = 0;
  for (const d of doses) {
    sum += doseActiveAtHour(d.mg, d.timeHours, t, halfLifeHours, absorptionLagHours);
  }
  return sum;
}

/**
 * Latest safe time for a single dose `doseMg` to drop to `thresholdMg` by `bedtimeHour`.
 * Formula: t_cut = bedtime - t½ * log2(D / threshold) - absorptionLag.
 */
export function solveLatestSafeCutoff(
  bedtimeHour: number,
  doseMg: number,
  thresholdMg: number,
  halfLifeHours: number,
  absorptionLagHours = 0
): number | null {
  if (doseMg <= 0 || thresholdMg <= 0 || halfLifeHours <= 0) return null;
  if (doseMg <= thresholdMg) return null;
  const decayHours = halfLifeHours * Math.log2(doseMg / thresholdMg);
  return bedtimeHour - decayHours - Math.max(0, absorptionLagHours);
}

/**
 * Full 48-hour caffeine intake & half-life simulation.
 */
export function simulateCaffeineIntake(input: CaffeineScenarioInput): CaffeineSimulationResult {
  const halfLifeHours = Number.isFinite(input.halfLifeHours) && input.halfLifeHours > 0
    ? input.halfLifeHours
    : DEFAULT_HALF_LIFE_HOURS;
  const thresholdMg = Number.isFinite(input.thresholdMg) && input.thresholdMg > 0
    ? input.thresholdMg
    : DEFAULT_SLEEP_THRESHOLD_MG;
  const lagHours = input.absorptionLagEnabled
    ? Math.max(0, Number.isFinite(input.absorptionLagHours) ? input.absorptionLagHours : DEFAULT_ABSORPTION_LAG_HOURS)
    : 0;

  const parsedBedtime = parseTimeToHours(input.bedtime) ?? 22.5;

  const validDoses = input.doses
    .map((d) => ({
      ...d,
      mg: Number.isFinite(d.mg) && d.mg > 0 ? d.mg : 0,
      timeHours: parseTimeToHours(d.time) ?? 8,
    }))
    .filter((d) => d.mg > 0)
    .sort((a, b) => a.timeHours - b.timeHours);

  const totalDailyMg = validDoses.reduce((acc, d) => acc + d.mg, 0);
  const fdaLimitPct = (totalDailyMg / FDA_DAILY_LIMIT_MG) * 100;
  const overFdaLimit = totalDailyMg > FDA_DAILY_LIMIT_MG;

  let weightKg: number | null = null;
  let mgPerKg: number | null = null;
  if (typeof input.weight === "number" && Number.isFinite(input.weight) && input.weight > 0) {
    weightKg = input.weightUnit === "lb" ? input.weight * LB_TO_KG : input.weight;
    mgPerKg = totalDailyMg / weightKg;
  }

  // Handle midnight rollover for bedtime (e.g. bedtime 00:30 or 01:00 means next morning)
  const earliestDoseHour = validDoses.length > 0 ? validDoses[0].timeHours : 8;
  const bedtimeRolledOver = parsedBedtime <= earliestDoseHour || parsedBedtime < 5;
  const effectiveBedtimeHour = bedtimeRolledOver && parsedBedtime < 12 ? parsedBedtime + 24 : parsedBedtime;

  // Build 48-hour timeline (15-min steps)
  const series: CaffeineTimePoint[] = [];
  let peakMg = 0;
  let peakHour = 0;
  const steps = Math.round(TIMELINE_HOURS / TIMELINE_STEP_HOURS);
  for (let i = 0; i <= steps; i++) {
    const hour = Number((i * TIMELINE_STEP_HOURS).toFixed(2));
    const activeMg = totalActiveAtHour(validDoses, hour, halfLifeHours, lagHours);
    series.push({ hour, activeMg });
    if (activeMg > peakMg) {
      peakMg = activeMg;
      peakHour = hour;
    }
  }

  // Remaining caffeine at bedtime & per-dose contributions
  const rawContributions = validDoses.map((d) => {
    const rem = doseActiveAtHour(d.mg, d.timeHours, effectiveBedtimeHour, halfLifeHours, lagHours);
    return {
      id: d.id,
      label: d.label,
      preset: d.preset,
      doseMg: d.mg,
      time: d.time,
      timeHours: d.timeHours,
      remainingAtBedtimeMg: rem,
    };
  });

  const caffeineAtBedtimeMg = rawContributions.reduce((acc, c) => acc + c.remainingAtBedtimeMg, 0);
  const doseContributions: DoseBedtimeContribution[] = rawContributions.map((c) => ({
    ...c,
    sharePct: caffeineAtBedtimeMg > 0 ? (c.remainingAtBedtimeMg / caffeineAtBedtimeMg) * 100 : 0,
  }));

  const sleepImpact: SleepImpactLevel =
    caffeineAtBedtimeMg < thresholdMg
      ? "low"
      : caffeineAtBedtimeMg <= thresholdMg * 2
        ? "moderate"
        : "high";

  // Latest safe cutoff time for reference dose size
  const cutoffDoseMg = Number.isFinite(input.cutoffDoseMg) && input.cutoffDoseMg > 0 ? input.cutoffDoseMg : 100;
  const latestSafeCutoffHour = solveLatestSafeCutoff(
    effectiveBedtimeHour,
    cutoffDoseMg,
    thresholdMg,
    halfLifeHours,
    lagHours
  );
  const cutoffClock =
    latestSafeCutoffHour !== null
      ? formatHourToClock(latestSafeCutoffHour)
      : { label: "--:--", dayOffset: 0 };

  // Clearance time: first time after the last dose (effective peak) where total <= threshold
  let clearanceHour: number | null = null;
  if (validDoses.length > 0) {
    const lastEffectiveStart = Math.max(...validDoses.map((d) => d.timeHours + lagHours));
    const currentAtLastStart = totalActiveAtHour(validDoses, lastEffectiveStart, halfLifeHours, lagHours);
    if (currentAtLastStart <= thresholdMg) {
      clearanceHour = lastEffectiveStart;
    } else {
      // Scan with 5-minute precision up to 120 hours to be exact even for slow half-lives
      const maxSearchHour = lastEffectiveStart + 120;
      const dt = 1 / 12;
      for (let t = lastEffectiveStart; t <= maxSearchHour; t += dt) {
        if (totalActiveAtHour(validDoses, t, halfLifeHours, lagHours) <= thresholdMg) {
          clearanceHour = t;
          break;
        }
      }
    }
  }
  const clearanceClock = clearanceHour !== null ? formatHourToClock(clearanceHour) : null;

  return {
    totalDailyMg,
    fdaLimitPct,
    overFdaLimit,
    mgPerKg,
    weightKg,
    effectiveBedtimeHour,
    bedtimeRolledOver,
    caffeineAtBedtimeMg,
    sleepImpact,
    peakMg,
    peakHour,
    latestSafeCutoffHour,
    latestSafeCutoffLabel: cutoffClock.label,
    latestSafeCutoffDayOffset: cutoffClock.dayOffset,
    clearanceHour,
    clearanceDayOffset: clearanceClock?.dayOffset ?? 0,
    clearanceTimeLabel: clearanceClock?.label ?? null,
    series,
    doseContributions,
  };
}

export function createDefaultCaffeineScenarioA(): CaffeineScenarioInput {
  return {
    doses: [
      { id: "a-1", preset: "brewedCoffee", label: "Coffee", mg: 95, time: "08:00" },
      { id: "a-2", preset: "espresso", label: "Espresso", mg: 63, time: "13:00" },
      { id: "a-3", preset: "energyDrink", label: "Energy Drink", mg: 80, time: "16:30" },
    ],
    halfLifeHours: DEFAULT_HALF_LIFE_HOURS,
    bedtime: "22:30",
    thresholdMg: DEFAULT_SLEEP_THRESHOLD_MG,
    absorptionLagEnabled: false,
    absorptionLagHours: DEFAULT_ABSORPTION_LAG_HOURS,
    weight: 70,
    weightUnit: "kg",
    cutoffDoseMg: 95,
  };
}

export function createDefaultCaffeineScenarioB(): CaffeineScenarioInput {
  return {
    doses: [
      { id: "b-1", preset: "brewedCoffee", label: "Coffee", mg: 95, time: "08:00" },
      { id: "b-2", preset: "greenTea", label: "Green Tea", mg: 28, time: "12:00" },
    ],
    halfLifeHours: DEFAULT_HALF_LIFE_HOURS,
    bedtime: "22:30",
    thresholdMg: DEFAULT_SLEEP_THRESHOLD_MG,
    absorptionLagEnabled: false,
    absorptionLagHours: DEFAULT_ABSORPTION_LAG_HOURS,
    weight: 70,
    weightUnit: "kg",
    cutoffDoseMg: 95,
  };
}
