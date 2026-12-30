import { fisherYatesShuffle, randomInt, randomIntInRange } from "./cryptoRandom";

export const INDEXABLE_RANDOM_PRESETS = [
  "dice-roller",
  "coin-flip",
  "random-number-generator",
  "team-generator",
] as const;

export type RandomSubPresetId = (typeof INDEXABLE_RANDOM_PRESETS)[number];

export type RandomToolTab = "wheel" | "dice" | "coin" | "numbers" | "teams";

export function presetToRandomTab(preset: RandomSubPresetId): RandomToolTab {
  switch (preset) {
    case "dice-roller":
      return "dice";
    case "coin-flip":
      return "coin";
    case "random-number-generator":
      return "numbers";
    case "team-generator":
      return "teams";
  }
}

export const MAX_WHEEL_ENTRIES = 500;
export const MAX_WHEEL_LABEL_LENGTH = 80;
export const MAX_WHEEL_WEIGHT = 100;
export const MAX_WHEEL_SHARE_PARAM_LEN = 1800;

export interface WheelEntry {
  id: string;
  label: string;
  weight: number;
}

export const WHEEL_PALETTE: readonly string[] = [
  "#f59e0b",
  "#0284c7",
  "#10b981",
  "#e11d48",
  "#8b5cf6",
  "#0ea5e9",
  "#f97316",
  "#14b8a6",
  "#ec4899",
  "#6366f1",
  "#84cc16",
  "#d97706",
];

/** Compute accessible foreground color (#0f172a or #ffffff) for a hex slice fill. */
export function contrastTextColor(hex: string): "#0f172a" | "#ffffff" {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return "#ffffff";
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const lum = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  const L = 0.2126 * lum(r) + 0.7152 * lum(g) + 0.0722 * lum(b);
  return L > 0.36 ? "#0f172a" : "#ffffff";
}

/** Strip control chars and collapse whitespace safely for wheel labels. */
export function sanitizeEntryLabel(raw: string): string {
  return raw
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_WHEEL_LABEL_LENGTH);
}

/**
 * Parse newline- or comma-separated wheel entries (CSV friendly).
 * Supports optional weight suffix like `Alice x3` or `Alice ×3`.
 */
export function parseWheelEntries(raw: string): WheelEntry[] {
  const lines = raw
    .split(/\r?\n/)
    .flatMap((line) => {
      // Split by comma only when a line doesn't look like a single weighted label
      const trimmed = line.trim();
      if (!trimmed) return [];
      if (trimmed.includes(",")) {
        return trimmed.split(",");
      }
      return [trimmed];
    });

  const out: WheelEntry[] = [];
  for (let i = 0; i < lines.length && out.length < MAX_WHEEL_ENTRIES; i += 1) {
    const cleaned = sanitizeEntryLabel(lines[i]!);
    if (!cleaned) continue;

    const match = cleaned.match(/^(.*?)\s+[x×]\s*(\d+)$/i);
    if (match && match[1] && match[1].trim().length > 0) {
      const label = sanitizeEntryLabel(match[1]);
      const parsedWeight = Number(match[2]);
      const weight = Number.isFinite(parsedWeight)
        ? Math.min(MAX_WHEEL_WEIGHT, Math.max(1, Math.floor(parsedWeight)))
        : 1;
      out.push({ id: `${out.length}-${label}`, label, weight });
    } else {
      out.push({ id: `${out.length}-${cleaned}`, label: cleaned, weight: 1 });
    }
  }
  return out;
}

export function formatWheelEntries(entries: readonly WheelEntry[]): string {
  return entries
    .map((e) => (e.weight > 1 ? `${e.label} x${e.weight}` : e.label))
    .join("\n");
}

export function dedupeWheelEntries(entries: readonly WheelEntry[]): WheelEntry[] {
  const seen = new Map<string, WheelEntry>();
  for (const e of entries) {
    const key = e.label.toLocaleLowerCase();
    if (!seen.has(key)) {
      seen.set(key, { ...e });
    }
  }
  return Array.from(seen.values());
}

export function sortWheelEntries(entries: readonly WheelEntry[]): WheelEntry[] {
  return [...entries].sort((a, b) => a.label.localeCompare(b.label));
}

export function shuffleWheelEntries(entries: readonly WheelEntry[]): WheelEntry[] {
  return fisherYatesShuffle(entries);
}

/** Encode wheel list into a sanitized, length-capped URL parameter string. */
export function encodeWheelListForUrl(entries: readonly WheelEntry[]): string {
  const lines = entries
    .slice(0, MAX_WHEEL_ENTRIES)
    .map((e) => {
      const safe = sanitizeEntryLabel(e.label);
      return e.weight > 1 ? `${safe} x${e.weight}` : safe;
    })
    .filter(Boolean);
  const raw = lines.join("\n");
  const encoded = encodeURIComponent(raw);
  if (encoded.length <= MAX_WHEEL_SHARE_PARAM_LEN) return raw;

  // Trim entries gracefully to stay within URL safety cap
  const kept: string[] = [];
  for (const line of lines) {
    const candidate = [...kept, line].join("\n");
    if (encodeURIComponent(candidate).length > MAX_WHEEL_SHARE_PARAM_LEN) break;
    kept.push(line);
  }
  return kept.join("\n");
}

export function decodeWheelListFromUrl(param: string | null | undefined): WheelEntry[] {
  if (!param || param.length > MAX_WHEEL_SHARE_PARAM_LEN * 2) return [];
  try {
    return parseWheelEntries(param).slice(0, MAX_WHEEL_ENTRIES);
  } catch {
    return [];
  }
}

export interface WheelSlice {
  entry: WheelEntry;
  index: number;
  startDeg: number;
  endDeg: number;
  centerDeg: number;
  sweepDeg: number;
  color: string;
  textColor: "#0f172a" | "#ffffff";
}

export function buildWheelSlices(entries: readonly WheelEntry[]): WheelSlice[] {
  const totalWeight = entries.reduce((sum, e) => sum + Math.max(1, e.weight), 0);
  if (totalWeight <= 0) return [];
  let cursor = 0;
  return entries.map((entry, index) => {
    const sweepDeg = (Math.max(1, entry.weight) / totalWeight) * 360;
    const startDeg = cursor;
    const endDeg = cursor + sweepDeg;
    cursor = endDeg;
    const color = WHEEL_PALETTE[index % WHEEL_PALETTE.length]!;
    return {
      entry,
      index,
      startDeg,
      endDeg,
      centerDeg: startDeg + sweepDeg / 2,
      sweepDeg,
      color,
      textColor: contrastTextColor(color),
    };
  });
}

export interface WeightedPickResult {
  index: number;
  winner: WheelEntry;
  totalWeight: number;
  slice: WheelSlice;
}

/**
 * Draw a weighted winner FIRST using CSPRNG randomInt(totalWeight).
 * Visual wheel animation then targets the winning slice angle.
 */
export function pickWeightedWinner(entries: readonly WheelEntry[]): WeightedPickResult {
  if (entries.length === 0) {
    throw new Error("Cannot pick from an empty list.");
  }
  const slices = buildWheelSlices(entries);
  const totalWeight = entries.reduce((sum, e) => sum + Math.max(1, e.weight), 0);
  const ticket = randomInt(totalWeight);
  let acc = 0;
  for (let i = 0; i < entries.length; i += 1) {
    acc += Math.max(1, entries[i]!.weight);
    if (ticket < acc) {
      return {
        index: i,
        winner: entries[i]!,
        totalWeight,
        slice: slices[i]!,
      };
    }
  }
  const last = entries.length - 1;
  return {
    index: last,
    winner: entries[last]!,
    totalWeight,
    slice: slices[last]!,
  };
}

/** Compute next clockwise CSS rotation angle so `sliceCenterDeg` lands at top pointer (0°). */
export function computeWheelSpinRotation(
  currentDeg: number,
  sliceCenterDeg: number,
  extraTurns = 5
): number {
  const desiredMod = ((360 - (sliceCenterDeg % 360)) + 360) % 360;
  const currentMod = ((currentDeg % 360) + 360) % 360;
  const deltaToTarget = ((desiredMod - currentMod) + 360) % 360;
  return currentDeg + Math.max(1, extraTurns) * 360 + deltaToTarget;
}

// ---------------------------------------------------------------------------
// Dice Roller
// ---------------------------------------------------------------------------

export interface DiceSpec {
  raw: string;
  count: number;
  sides: number;
  keepMode: "all" | "high" | "low";
  keepCount: number;
  modifier: number;
}

export interface SingleDieRoll {
  index: number;
  value: number;
  kept: boolean;
}

export interface DiceRollResult {
  spec: DiceSpec;
  rolls: SingleDieRoll[];
  keptSubtotal: number;
  total: number;
  mean: number;
  min: number;
  max: number;
  timestamp: number;
}

export const MAX_DICE_COUNT = 10;
export const MIN_DICE_SIDES = 2;
export const MAX_DICE_SIDES = 1000;

/**
 * Parse standard RPG dice notation: `NdM`, `NdM+K`, `NdM-K`, `NdMkhX`, `NdMklX`, `dM`.
 */
export function parseDiceNotation(input: string): DiceSpec | null {
  const trimmed = input.trim().toLowerCase().replace(/\s+/g, "");
  const m = trimmed.match(/^(\d*)d(\d+)(?:k([hl])(\d+))?([+-]\d+)?$/);
  if (!m) return null;

  const count = m[1] === "" ? 1 : Number(m[1]);
  const sides = Number(m[2]);
  if (!Number.isInteger(count) || count < 1 || count > MAX_DICE_COUNT) return null;
  if (!Number.isInteger(sides) || sides < MIN_DICE_SIDES || sides > MAX_DICE_SIDES) return null;

  let keepMode: "all" | "high" | "low" = "all";
  let keepCount = count;
  if (m[3] && m[4]) {
    keepMode = m[3] === "h" ? "high" : "low";
    keepCount = Number(m[4]);
    if (!Number.isInteger(keepCount) || keepCount < 1 || keepCount > count) return null;
  }

  const modifier = m[5] ? Number(m[5]) : 0;
  if (!Number.isInteger(modifier) || modifier < -10000 || modifier > 10000) return null;

  return {
    raw: formatDiceSpec({ count, sides, keepMode, keepCount, modifier }),
    count,
    sides,
    keepMode,
    keepCount,
    modifier,
  };
}

export function formatDiceSpec(s: Omit<DiceSpec, "raw">): string {
  let out = `${s.count}d${s.sides}`;
  if (s.keepMode === "high") out += `kh${s.keepCount}`;
  if (s.keepMode === "low") out += `kl${s.keepCount}`;
  if (s.modifier > 0) out += `+${s.modifier}`;
  if (s.modifier < 0) out += `${s.modifier}`;
  return out;
}

export function rollDiceNotation(spec: DiceSpec): DiceRollResult {
  const rawValues: number[] = [];
  for (let i = 0; i < spec.count; i += 1) {
    rawValues.push(randomInt(spec.sides) + 1);
  }

  const keptIndices = new Set<number>();
  if (spec.keepMode === "all" || spec.keepCount >= spec.count) {
    for (let i = 0; i < spec.count; i += 1) keptIndices.add(i);
  } else {
    const indexed = rawValues.map((value, index) => ({ value, index }));
    indexed.sort((a, b) => (spec.keepMode === "high" ? b.value - a.value : a.value - b.value));
    for (let i = 0; i < spec.keepCount; i += 1) {
      keptIndices.add(indexed[i]!.index);
    }
  }

  const rolls: SingleDieRoll[] = rawValues.map((value, index) => ({
    index,
    value,
    kept: keptIndices.has(index),
  }));

  const keptSubtotal = rolls.filter((r) => r.kept).reduce((s, r) => s + r.value, 0);
  const total = keptSubtotal + spec.modifier;
  const mean = rawValues.reduce((s, v) => s + v, 0) / rawValues.length;
  const min = Math.min(...rawValues);
  const max = Math.max(...rawValues);

  return {
    spec,
    rolls,
    keptSubtotal,
    total,
    mean,
    min,
    max,
    timestamp: Date.now(),
  };
}

// ---------------------------------------------------------------------------
// Coin Flipper
// ---------------------------------------------------------------------------

export interface CoinFlipBatchResult {
  flips: ("heads" | "tails")[];
  headsCount: number;
  tailsCount: number;
  headsPct: number;
  tailsPct: number;
  longestStreak: number;
  longestSide: "heads" | "tails";
}

export function flipCoins(count: number): CoinFlipBatchResult {
  const safeCount = Math.min(100, Math.max(1, Math.floor(count)));
  const flips: ("heads" | "tails")[] = [];
  let headsCount = 0;
  let longestStreak = 0;
  let longestSide: "heads" | "tails" = "heads";
  let currentStreak = 0;
  let currentSide: "heads" | "tails" | null = null;

  for (let i = 0; i < safeCount; i += 1) {
    const side: "heads" | "tails" = randomInt(2) === 0 ? "heads" : "tails";
    flips.push(side);
    if (side === "heads") headsCount += 1;
    if (side === currentSide) {
      currentStreak += 1;
    } else {
      currentSide = side;
      currentStreak = 1;
    }
    if (currentStreak > longestStreak) {
      longestStreak = currentStreak;
      longestSide = side;
    }
  }

  const tailsCount = safeCount - headsCount;
  return {
    flips,
    headsCount,
    tailsCount,
    headsPct: (headsCount / safeCount) * 100,
    tailsPct: (tailsCount / safeCount) * 100,
    longestStreak,
    longestSide,
  };
}

// ---------------------------------------------------------------------------
// Random Number Generator & Lottery Presets
// ---------------------------------------------------------------------------

export interface RandomNumberOptions {
  min: number;
  max: number;
  count: number;
  noRepeat: boolean;
  sort: boolean;
  decimals: number;
}

export type RandomNumberResult =
  | { ok: true; values: number[]; bonus?: number }
  | { ok: false; errorKey: "invalidRange" | "tooManyUnique" | "invalidCount" };

export function generateRandomNumbers(opts: RandomNumberOptions): RandomNumberResult {
  const count = Math.floor(opts.count);
  const decimals = Math.min(6, Math.max(0, Math.floor(opts.decimals)));
  if (!Number.isFinite(opts.min) || !Number.isFinite(opts.max) || opts.max < opts.min) {
    return { ok: false, errorKey: "invalidRange" };
  }
  if (!Number.isInteger(count) || count < 1 || count > 200) {
    return { ok: false, errorKey: "invalidCount" };
  }

  const scale = Math.pow(10, decimals);
  const scaledMin = Math.round(opts.min * scale);
  const scaledMax = Math.round(opts.max * scale);
  if (!Number.isSafeInteger(scaledMin) || !Number.isSafeInteger(scaledMax) || scaledMax < scaledMin) {
    return { ok: false, errorKey: "invalidRange" };
  }

  const span = scaledMax - scaledMin + 1;
  if (!Number.isSafeInteger(span) || span < 1) {
    return { ok: false, errorKey: "invalidRange" };
  }
  if (opts.noRepeat && count > span) {
    return { ok: false, errorKey: "tooManyUnique" };
  }

  let scaledValues: number[];
  if (!opts.noRepeat) {
    scaledValues = [];
    for (let i = 0; i < count; i += 1) {
      scaledValues.push(randomIntInRange(scaledMin, scaledMax));
    }
  } else if (span <= 5000 && count > span / 3) {
    const pool: number[] = [];
    for (let v = scaledMin; v <= scaledMax; v += 1) pool.push(v);
    scaledValues = fisherYatesShuffle(pool).slice(0, count);
  } else {
    const seen = new Set<number>();
    while (seen.size < count) {
      seen.add(randomIntInRange(scaledMin, scaledMax));
    }
    scaledValues = Array.from(seen);
  }

  if (opts.sort) {
    scaledValues.sort((a, b) => a - b);
  }

  return {
    ok: true,
    values: scaledValues.map((v) => v / scale),
  };
}

export function generateLotteryPreset(preset: "lotto649" | "powerball"): {
  values: number[];
  bonus?: number;
} {
  if (preset === "lotto649") {
    const res = generateRandomNumbers({ min: 1, max: 49, count: 6, noRepeat: true, sort: true, decimals: 0 });
    return { values: res.ok ? res.values : [] };
  }
  const main = generateRandomNumbers({ min: 1, max: 69, count: 5, noRepeat: true, sort: true, decimals: 0 });
  const bonus = randomIntInRange(1, 26);
  return { values: main.ok ? main.values : [], bonus };
}

// ---------------------------------------------------------------------------
// Team Splitter & Secret Santa Derangement
// ---------------------------------------------------------------------------

export function splitIntoTeams(
  names: readonly string[],
  mode: "byCount" | "bySize",
  value: number
): string[][] {
  const clean = names.map(sanitizeEntryLabel).filter(Boolean);
  if (clean.length === 0) return [];
  const shuffled = fisherYatesShuffle(clean);
  const safeVal = Math.max(1, Math.floor(value));
  const teamCount =
    mode === "byCount"
      ? Math.min(clean.length, safeVal)
      : Math.max(1, Math.ceil(clean.length / safeVal));

  const teams: string[][] = Array.from({ length: teamCount }, () => []);
  shuffled.forEach((person, idx) => {
    teams[idx % teamCount]!.push(person);
  });
  return teams;
}

export interface SecretSantaPair {
  giver: string;
  receiver: string;
}

export interface ExclusionPair {
  a: string;
  b: string;
}

export type SecretSantaResult =
  | { ok: true; pairs: SecretSantaPair[] }
  | { ok: false; errorKey: "needTwo" | "impossible" };

/**
 * Generate a valid Secret Santa derangement with optional exclusion pairs.
 * Uses bounded CSPRNG Fisher-Yates shuffle-and-check retries.
 */
export function generateSecretSanta(
  names: readonly string[],
  exclusions: readonly ExclusionPair[] = [],
  maxAttempts = 2000
): SecretSantaResult {
  const clean = names.map(sanitizeEntryLabel).filter(Boolean);
  if (clean.length < 2) {
    return { ok: false, errorKey: "needTwo" };
  }

  // Normalize exclusion sets by lowercase name (bidirectional)
  const blocked = new Set<string>();
  for (const ex of exclusions) {
    const a = sanitizeEntryLabel(ex.a).toLocaleLowerCase();
    const b = sanitizeEntryLabel(ex.b).toLocaleLowerCase();
    if (a && b) {
      blocked.add(`${a}\u0000${b}`);
      blocked.add(`${b}\u0000${a}`);
    }
  }

  const normalized = clean.map((n) => n.toLocaleLowerCase());
  // Quick feasibility check: every giver must have at least 1 allowed receiver.
  for (let i = 0; i < clean.length; i += 1) {
    let options = 0;
    for (let j = 0; j < clean.length; j += 1) {
      if (i !== j && !blocked.has(`${normalized[i]}\u0000${normalized[j]}`)) {
        options += 1;
      }
    }
    if (options === 0) return { ok: false, errorKey: "impossible" };
  }

  const indices = clean.map((_, i) => i);
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const perm = fisherYatesShuffle(indices);
    let valid = true;
    for (let i = 0; i < clean.length; i += 1) {
      const giverIdx = i;
      const receiverIdx = perm[i]!;
      if (giverIdx === receiverIdx) {
        valid = false;
        break;
      }
      if (blocked.has(`${normalized[giverIdx]}\u0000${normalized[receiverIdx]}`)) {
        valid = false;
        break;
      }
    }
    if (valid) {
      return {
        ok: true,
        pairs: clean.map((giver, i) => ({
          giver,
          receiver: clean[perm[i]!]!,
        })),
      };
    }
  }

  return { ok: false, errorKey: "impossible" };
}
