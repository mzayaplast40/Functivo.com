import { fisherYatesShuffle, randomInt, randomUuidV4, randomBytes, bytesToBase64, bytesToHex } from "./cryptoRandom";

export const INDEXABLE_PASSWORD_PRESETS = [
  "password-generator",
  "passphrase-generator",
] as const;

export type PasswordSubPresetId = (typeof INDEXABLE_PASSWORD_PRESETS)[number];
export type PasswordToolTab = "checker" | "generator" | "passphrase" | "tokens";

export function presetToPasswordTab(preset: PasswordSubPresetId): PasswordToolTab {
  return preset === "passphrase-generator" ? "passphrase" : "generator";
}

export const CHAR_LOWER = "abcdefghijklmnopqrstuvwxyz";
export const CHAR_UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
export const CHAR_DIGITS = "0123456789";
// Exactly 32 printable ASCII symbols (26 + 26 + 10 + 32 = 94 total pool)
export const CHAR_SYMBOLS = "!\"#$%&'()*+,-./:;<=>?@[\\]^_`{|}~";
export const AMBIGUOUS_CHARS = "0O1lI|";

const KEYBOARD_WALKS: readonly string[] = [
  "qwerty",
  "qwertyuiop",
  "asdfgh",
  "asdfghjkl",
  "zxcvbn",
  "zxcvbnm",
  "1qaz",
  "2wsx",
  "qazwsx",
  "poiuyt",
  "lkjhgf",
  "mnbvcx",
  "123456",
  "1234567890",
  "0987654321",
  "987654",
];

const LEET_MAP: Readonly<Record<string, string>> = {
  "@": "a",
  "4": "a",
  "8": "b",
  "3": "e",
  "6": "g",
  "1": "l",
  "!": "i",
  "0": "o",
  "$": "s",
  "5": "s",
  "7": "t",
  "+": "t",
  "2": "z",
};

function normalizeLeet(input: string): string {
  let out = "";
  const lower = input.toLowerCase();
  for (let i = 0; i < lower.length; i += 1) {
    const ch = lower[i]!;
    out += LEET_MAP[ch] ?? ch;
  }
  return out;
}

export type StrengthScore = 0 | 1 | 2 | 3 | 4;
export type StrengthLevel = "veryWeak" | "weak" | "fair" | "strong" | "excellent";
export type SuggestionKey =
  | "useLonger"
  | "avoidCommon"
  | "avoidKeyboardWalk"
  | "avoidRepeats"
  | "avoidSequence"
  | "avoidYear"
  | "avoidReusedChunk"
  | "addVariety"
  | "considerPassphrase"
  | "looksStrong";

export type PatternFlag =
  | "commonPassword"
  | "keyboardWalk"
  | "repeatedChars"
  | "sequence"
  | "yearPattern"
  | "reusedChunk";

export interface CrackTimeScenarios {
  onlineThrottledSec: number; // 100 guesses / hour
  offlineSlowHashSec: number; // 1e4 guesses / second (bcrypt/Argon2 class)
  offlineFastGpuSec: number; // 1e10 guesses / second (unsalted fast hash GPU)
}

export interface PasswordStrengthReport {
  length: number;
  hasLower: boolean;
  hasUpper: boolean;
  hasDigits: boolean;
  hasSymbols: boolean;
  classCount: number;
  poolSize: number;
  rawEntropyBits: number;
  effectiveEntropyBits: number;
  score: StrengthScore;
  level: StrengthLevel;
  patterns: PatternFlag[];
  suggestions: SuggestionKey[];
  crackTimes: CrackTimeScenarios;
}

function hasKeyboardWalk(lower: string): boolean {
  for (const walk of KEYBOARD_WALKS) {
    const rev = walk.split("").reverse().join("");
    for (let i = 0; i <= walk.length - 4; i += 1) {
      const sub = walk.slice(i, i + 4);
      const revSub = rev.slice(i, i + 4);
      if (lower.includes(sub) || lower.includes(revSub)) return true;
    }
  }
  return false;
}

function hasRepeatedRun(pw: string): boolean {
  return /(.)\1{2,}/.test(pw);
}

function hasAlphaOrDigitSequence(lower: string): boolean {
  let ascRun = 1;
  let descRun = 1;
  for (let i = 1; i < lower.length; i += 1) {
    const prev = lower.charCodeAt(i - 1);
    const cur = lower.charCodeAt(i);
    const isAlnumPair =
      ((prev >= 48 && prev <= 57 && cur >= 48 && cur <= 57) ||
        (prev >= 97 && prev <= 122 && cur >= 97 && cur <= 122));
    if (isAlnumPair && cur === prev + 1) {
      ascRun += 1;
      descRun = 1;
      if (ascRun >= 4) return true;
    } else if (isAlnumPair && cur === prev - 1) {
      descRun += 1;
      ascRun = 1;
      if (descRun >= 4) return true;
    } else {
      ascRun = 1;
      descRun = 1;
    }
  }
  return false;
}

function hasYearOrDate(pw: string): boolean {
  return /(19[5-9]\d|20[0-3]\d)/.test(pw);
}

function hasReusedChunk(lower: string): boolean {
  if (lower.length < 6) return false;
  for (let len = 3; len <= Math.floor(lower.length / 2); len += 1) {
    for (let i = 0; i <= lower.length - len; i += 1) {
      const chunk = lower.slice(i, i + len);
      if (lower.indexOf(chunk, i + len) !== -1) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Local-only password strength & entropy analyzer.
 * Heuristic entropy adjustment:
 *  - Base raw entropy = length * log2(poolSize)
 *  - Blocklist hit (exact, stripped digits/symbols, or leet-normalized): capped to <= 12 bits
 *  - Keyboard walk: -18 bits penalty
 *  - Sequential run (4+ chars): -12 bits penalty
 *  - Repeated run (3+ identical): -10 bits penalty
 *  - Year/date (1950-2039): -8 bits penalty
 *  - Reused chunk (3+ chars repeated): -10 bits penalty
 * Note: This is an offline heuristic estimate (NIST-aligned), not a formal proof.
 */
export function analyzePasswordStrength(
  password: string,
  blocklist?: ReadonlySet<string>
): PasswordStrengthReport {
  const length = password.length;
  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasDigits = /[0-9]/.test(password);
  const hasSymbols = /[^A-Za-z0-9]/.test(password);
  const classCount = [hasLower, hasUpper, hasDigits, hasSymbols].filter(Boolean).length;

  let poolSize = 0;
  if (hasLower) poolSize += 26;
  if (hasUpper) poolSize += 26;
  if (hasDigits) poolSize += 10;
  if (hasSymbols) poolSize += 32;

  // Handle non-ASCII unicode characters conservatively
  if (/[^\x00-\x7F]/.test(password)) {
    poolSize = Math.max(poolSize, 128);
  }

  const rawEntropyBits = length > 0 && poolSize > 0 ? length * Math.log2(poolSize) : 0;
  let effective = rawEntropyBits;
  const patterns: PatternFlag[] = [];
  const suggestions = new Set<SuggestionKey>();

  if (length > 0) {
    const lower = password.toLowerCase();
    const leet = normalizeLeet(password);
    const strippedCore = lower.replace(/[^a-z]/g, "");
    const strippedLeetCore = leet.replace(/[^a-z]/g, "");

    const isBlocklistMatch = blocklist
      ? blocklist.has(lower) ||
        blocklist.has(leet) ||
        (strippedCore.length >= 4 && blocklist.has(strippedCore) && length <= strippedCore.length + 4) ||
        (strippedLeetCore.length >= 4 && blocklist.has(strippedLeetCore) && length <= strippedLeetCore.length + 4)
      : false;

    if (isBlocklistMatch) {
      patterns.push("commonPassword");
      suggestions.add("avoidCommon");
      effective = Math.min(effective, 10);
    }

    if (hasKeyboardWalk(lower)) {
      patterns.push("keyboardWalk");
      suggestions.add("avoidKeyboardWalk");
      effective -= 18;
    }

    if (hasAlphaOrDigitSequence(lower)) {
      patterns.push("sequence");
      suggestions.add("avoidSequence");
      effective -= 12;
    }

    if (hasRepeatedRun(password)) {
      patterns.push("repeatedChars");
      suggestions.add("avoidRepeats");
      effective -= 10;
    }

    if (hasYearOrDate(password)) {
      patterns.push("yearPattern");
      suggestions.add("avoidYear");
      effective -= 8;
    }

    if (hasReusedChunk(lower)) {
      patterns.push("reusedChunk");
      suggestions.add("avoidReusedChunk");
      effective -= 10;
    }

    if (length < 12) {
      suggestions.add("useLonger");
    }
    if (classCount < 3 && length < 16) {
      suggestions.add("addVariety");
    }
    if (effective < 60 && length < 16) {
      suggestions.add("considerPassphrase");
    }
  }

  const effectiveEntropyBits = Math.max(0, effective);

  let score: StrengthScore = 0;
  let level: StrengthLevel = "veryWeak";
  if (length === 0 || effectiveEntropyBits < 28) {
    score = 0;
    level = "veryWeak";
  } else if (effectiveEntropyBits < 45) {
    score = 1;
    level = "weak";
  } else if (effectiveEntropyBits < 65) {
    score = 2;
    level = "fair";
  } else if (effectiveEntropyBits < 90) {
    score = 3;
    level = "strong";
  } else {
    score = 4;
    level = "excellent";
  }

  if (patterns.includes("commonPassword")) {
    score = 0;
    level = "veryWeak";
  }

  if (score >= 3 && patterns.length === 0) {
    suggestions.add("looksStrong");
  }

  // Average guesses to crack = 2^(bits - 1)
  const avgGuesses = effectiveEntropyBits <= 0 ? 0 : Math.pow(2, Math.min(effectiveEntropyBits - 1, 200));
  const crackTimes: CrackTimeScenarios = {
    onlineThrottledSec: avgGuesses / (100 / 3600),
    offlineSlowHashSec: avgGuesses / 1e4,
    offlineFastGpuSec: avgGuesses / 1e10,
  };

  return {
    length,
    hasLower,
    hasUpper,
    hasDigits,
    hasSymbols,
    classCount,
    poolSize,
    rawEntropyBits,
    effectiveEntropyBits,
    score,
    level,
    patterns,
    suggestions: Array.from(suggestions),
    crackTimes,
  };
}

// ---------------------------------------------------------------------------
// Secure Password Generator
// ---------------------------------------------------------------------------

export interface PasswordGenOptions {
  length: number;
  lower: boolean;
  upper: boolean;
  digits: boolean;
  symbols: boolean;
  excludeAmbiguous: boolean;
  excludeCustom: string;
  noRepeat: boolean;
}

export type PasswordGenResult =
  | { ok: true; value: string; poolSize: number; entropyBits: number }
  | { ok: false; errorKey: "noClass" | "emptyPool" | "noRepeatOverflow" | "invalidLength" };

function filterChars(pool: string, excluded: ReadonlySet<string>): string {
  let out = "";
  for (let i = 0; i < pool.length; i += 1) {
    const ch = pool[i]!;
    if (!excluded.has(ch)) out += ch;
  }
  return out;
}

export function generatePassword(opts: PasswordGenOptions): PasswordGenResult {
  const length = Math.floor(opts.length);
  if (!Number.isInteger(length) || length < 8 || length > 128) {
    return { ok: false, errorKey: "invalidLength" };
  }

  const excluded = new Set<string>();
  if (opts.excludeAmbiguous) {
    for (const ch of AMBIGUOUS_CHARS) excluded.add(ch);
  }
  for (const ch of opts.excludeCustom) {
    excluded.add(ch);
  }

  const activePools: string[] = [];
  if (opts.lower) activePools.push(filterChars(CHAR_LOWER, excluded));
  if (opts.upper) activePools.push(filterChars(CHAR_UPPER, excluded));
  if (opts.digits) activePools.push(filterChars(CHAR_DIGITS, excluded));
  if (opts.symbols) activePools.push(filterChars(CHAR_SYMBOLS, excluded));

  if (activePools.length === 0) {
    return { ok: false, errorKey: "noClass" };
  }

  const nonEmptyPools = activePools.filter((p) => p.length > 0);
  const combinedSet = new Set<string>();
  for (const p of nonEmptyPools) {
    for (const ch of p) combinedSet.add(ch);
  }
  const combined = Array.from(combinedSet).join("");

  if (combined.length === 0) {
    return { ok: false, errorKey: "emptyPool" };
  }

  if (opts.noRepeat && length > combined.length) {
    return { ok: false, errorKey: "noRepeatOverflow" };
  }

  const chars: string[] = [];
  const used = new Set<string>();

  // Guarantee at least 1 character from each enabled non-empty class.
  for (const pool of nonEmptyPools) {
    if (chars.length >= length) break;
    if (!opts.noRepeat) {
      chars.push(pool[randomInt(pool.length)]!);
    } else {
      const avail = filterChars(pool, used);
      if (avail.length > 0) {
        const pick = avail[randomInt(avail.length)]!;
        chars.push(pick);
        used.add(pick);
      }
    }
  }

  // Fill the remainder from the combined pool.
  if (!opts.noRepeat) {
    while (chars.length < length) {
      chars.push(combined[randomInt(combined.length)]!);
    }
  } else {
    const remaining = fisherYatesShuffle(filterChars(combined, used).split(""));
    let idx = 0;
    while (chars.length < length && idx < remaining.length) {
      chars.push(remaining[idx]!);
      idx += 1;
    }
  }

  const finalChars = fisherYatesShuffle(chars);
  const entropyBits = length * Math.log2(combined.length);

  return {
    ok: true,
    value: finalChars.join(""),
    poolSize: combined.length,
    entropyBits,
  };
}

export function generatePasswordBatch(
  opts: PasswordGenOptions,
  count: number
): { ok: true; values: string[]; poolSize: number; entropyBits: number } | { ok: false; errorKey: "noClass" | "emptyPool" | "noRepeatOverflow" | "invalidLength" } {
  const safeCount = Math.min(20, Math.max(1, Math.floor(count)));
  const values: string[] = [];
  let poolSize = 0;
  let entropyBits = 0;
  for (let i = 0; i < safeCount; i += 1) {
    const res = generatePassword(opts);
    if (res.ok === false) return { ok: false, errorKey: res.errorKey };
    values.push(res.value);
    poolSize = res.poolSize;
    entropyBits = res.entropyBits;
  }
  return { ok: true, values, poolSize, entropyBits };
}

// ---------------------------------------------------------------------------
// Passphrase Generator
// ---------------------------------------------------------------------------

export type PassphraseSeparator = "-" | " " | "." | "_";
export type PassphraseCapitalize = "none" | "title" | "upper" | "random";

export interface PassphraseOptions {
  wordCount: number;
  separator: PassphraseSeparator;
  capitalize: PassphraseCapitalize;
  addNumber: boolean;
  addSymbol: boolean;
}

const PASSPHRASE_SYMBOLS = "!@#$%&*?";

export function generatePassphrase(
  wordlist: readonly string[],
  opts: PassphraseOptions
): { value: string; entropyBits: number; wordCount: number; listSize: number } {
  const count = Math.min(10, Math.max(3, Math.floor(opts.wordCount)));
  const listSize = wordlist.length;
  if (listSize < 2) {
    throw new Error("Wordlist is empty.");
  }

  const words: string[] = [];
  for (let i = 0; i < count; i += 1) {
    let word = wordlist[randomInt(listSize)]!;
    if (opts.capitalize === "title") {
      word = word.charAt(0).toUpperCase() + word.slice(1);
    } else if (opts.capitalize === "upper") {
      word = word.toUpperCase();
    } else if (opts.capitalize === "random") {
      word = randomInt(2) === 0 ? word.charAt(0).toUpperCase() + word.slice(1) : word;
    }
    words.push(word);
  }

  if (opts.addNumber) {
    const num = String(randomInt(100)).padStart(2, "0");
    const pos = randomInt(words.length);
    words[pos] = `${words[pos]}${num}`;
  }

  if (opts.addSymbol) {
    const sym = PASSPHRASE_SYMBOLS[randomInt(PASSPHRASE_SYMBOLS.length)]!;
    const pos = randomInt(words.length);
    words[pos] = `${words[pos]}${sym}`;
  }

  let entropyBits = count * Math.log2(listSize);
  if (opts.addNumber) entropyBits += Math.log2(100);
  if (opts.addSymbol) entropyBits += Math.log2(PASSPHRASE_SYMBOLS.length);

  return {
    value: words.join(opts.separator),
    entropyBits,
    wordCount: count,
    listSize,
  };
}

// ---------------------------------------------------------------------------
// PIN, Hex/Base64 Tokens & UUID v4
// ---------------------------------------------------------------------------

const COMMON_PINS = new Set<string>([
  "0000", "1111", "2222", "3333", "4444", "5555", "6666", "7777", "8888", "9999",
  "1234", "4321", "1212", "1122", "1313", "2580", "0852", "1004", "2000", "6969",
  "12345", "123456", "654321", "000000", "111111", "121212",
]);

export function generatePin(length: number): string {
  const safeLen = Math.min(12, Math.max(4, Math.floor(length)));
  let out = "";
  for (let i = 0; i < safeLen; i += 1) {
    out += String(randomInt(10));
  }
  return out;
}

export function isTrivialPin(pin: string): boolean {
  if (!pin || pin.length < 4) return true;
  if (COMMON_PINS.has(pin)) return true;
  if (/^(\d)\1+$/.test(pin)) return true;
  if (/^(\d\d)\1+$/.test(pin)) return true;
  if (/^(19[5-9]\d|20[0-3]\d)$/.test(pin)) return true;
  let asc = true;
  let desc = true;
  for (let i = 1; i < pin.length; i += 1) {
    const d = pin.charCodeAt(i) - pin.charCodeAt(i - 1);
    if (d !== 1) asc = false;
    if (d !== -1) desc = false;
  }
  return asc || desc;
}

export function generateToken(format: "hex" | "base64", byteLength: number): string {
  const safeBytes = Math.min(64, Math.max(8, Math.floor(byteLength)));
  const bytes = randomBytes(safeBytes);
  return format === "hex" ? bytesToHex(bytes) : bytesToBase64(bytes);
}

export function generateUuidToken(): string {
  return randomUuidV4();
}
