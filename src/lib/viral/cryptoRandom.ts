/**
 * Cryptographically secure randomness utilities (CSPRNG only).
 * Never falls back to Math.random().
 */

const UINT32_RANGE = 0x100000000; // 2^32

export function isCryptoAvailable(): boolean {
  return (
    typeof globalThis !== "undefined" &&
    typeof globalThis.crypto !== "undefined" &&
    typeof globalThis.crypto.getRandomValues === "function"
  );
}

export function getCrypto(): Crypto {
  if (!isCryptoAvailable()) {
    throw new Error("Secure randomness (crypto.getRandomValues) is unavailable in this environment.");
  }
  return globalThis.crypto;
}

/** Fill a fresh Uint8Array of `length` bytes using crypto.getRandomValues. */
export function randomBytes(length: number): Uint8Array {
  if (!Number.isInteger(length) || length < 0 || length > 65536) {
    throw new RangeError(`Invalid byte length: ${length}`);
  }
  const out = new Uint8Array(length);
  if (length > 0) {
    getCrypto().getRandomValues(out);
  }
  return out;
}

/**
 * Return a uniformly distributed integer in [0, maxExclusive).
 * Uses rejection sampling over Uint32Array to eliminate modulo bias.
 */
export function randomInt(maxExclusive: number): number {
  if (!Number.isInteger(maxExclusive) || maxExclusive < 1 || maxExclusive > UINT32_RANGE) {
    throw new RangeError(`maxExclusive must be an integer between 1 and ${UINT32_RANGE}, got ${maxExclusive}`);
  }
  if (maxExclusive === 1) return 0;

  const cryptoApi = getCrypto();
  const buf = new Uint32Array(1);
  // Largest multiple of maxExclusive that fits in 2^32 without exceeding it.
  const limit = Math.floor(UINT32_RANGE / maxExclusive) * maxExclusive;

  while (true) {
    cryptoApi.getRandomValues(buf);
    const sample = buf[0]!;
    if (sample < limit) {
      return sample % maxExclusive;
    }
  }
}

/**
 * Return a uniformly distributed integer in [minInclusive, maxInclusive].
 * Supports safe integer ranges up to 2^53 - 1 using rejection sampling.
 */
export function randomIntInRange(minInclusive: number, maxInclusive: number): number {
  if (!Number.isSafeInteger(minInclusive) || !Number.isSafeInteger(maxInclusive)) {
    throw new RangeError("Bounds must be safe integers.");
  }
  if (maxInclusive < minInclusive) {
    throw new RangeError("maxInclusive must be greater than or equal to minInclusive.");
  }
  const span = maxInclusive - minInclusive + 1;
  if (!Number.isSafeInteger(span) || span <= 0) {
    throw new RangeError("Requested integer range is too large.");
  }
  if (span <= UINT32_RANGE) {
    return minInclusive + randomInt(span);
  }
  // 53-bit rejection sampling for spans > 2^32
  const max53 = 0x20000000000000; // 2^53
  const limit = Math.floor(max53 / span) * span;
  const cryptoApi = getCrypto();
  const buf = new Uint32Array(2);
  while (true) {
    cryptoApi.getRandomValues(buf);
    const hi = buf[0]! & 0x001fffff; // 21 bits
    const lo = buf[1]!; // 32 bits
    const sample = hi * UINT32_RANGE + lo;
    if (sample < limit) {
      return minInclusive + (sample % span);
    }
  }
}

/** Return a uniformly distributed float in [0, 1) with 53 bits of precision. */
export function randomUnitFloat(): number {
  const cryptoApi = getCrypto();
  const buf = new Uint32Array(2);
  cryptoApi.getRandomValues(buf);
  const hi = buf[0]! >>> 5; // 27 bits
  const lo = buf[1]! >>> 6; // 26 bits
  return (hi * 67108864 + lo) / 9007199254740992;
}

/** Pure Fisher-Yates shuffle backed exclusively by CSPRNG randomInt(). */
export function fisherYatesShuffle<T>(items: readonly T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = randomInt(i + 1);
    const tmp = out[i]!;
    out[i] = out[j]!;
    out[j] = tmp;
  }
  return out;
}

/** RFC 4122 UUID v4 using crypto.randomUUID() when available, else CSPRNG bytes. */
export function randomUuidV4(): string {
  const cryptoApi = getCrypto();
  if (typeof cryptoApi.randomUUID === "function") {
    return cryptoApi.randomUUID();
  }
  const bytes = randomBytes(16);
  bytes[6] = (bytes[6]! & 0x0f) | 0x40; // version 4
  bytes[8] = (bytes[8]! & 0x3f) | 0x80; // variant 10
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/** Encode bytes to standard Base64 without Node Buffer dependency. */
export function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]!);
  }
  if (typeof btoa === "function") {
    return btoa(binary);
  }
  // Safe pure fallback for non-browser JS runtimes
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  let out = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i]!;
    const b = i + 1 < bytes.length ? bytes[i + 1]! : 0;
    const c = i + 2 < bytes.length ? bytes[i + 2]! : 0;
    const triplet = (a << 16) | (b << 8) | c;
    out += chars[(triplet >>> 18) & 63];
    out += chars[(triplet >>> 12) & 63];
    out += i + 1 < bytes.length ? chars[(triplet >>> 6) & 63] : "=";
    out += i + 2 < bytes.length ? chars[triplet & 63] : "=";
  }
  return out;
}

/** Encode bytes to lowercase hex. */
export function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Rejection-sampling metadata exposed for transparent testing/verification. */
export function getRejectionLimit(maxExclusive: number): number {
  if (!Number.isInteger(maxExclusive) || maxExclusive < 1 || maxExclusive > UINT32_RANGE) {
    throw new RangeError("Invalid maxExclusive");
  }
  return Math.floor(UINT32_RANGE / maxExclusive) * maxExclusive;
}
