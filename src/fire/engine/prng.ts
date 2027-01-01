/**
 * Seeded PRNG (mulberry32), Box–Muller standard normal sampler with spare caching,
 * and Common Random Numbers (CRN) Float32Array matrix generator.
 * Pure TypeScript, zero dependencies.
 */

export type Prng = () => number;

export function mulberry32(seed: number): Prng {
  let a = seed >>> 0;
  return function next(): number {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    const raw = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    // Clamp strictly inside (0, 1)
    return raw <= 0 ? 1e-12 : raw >= 1 ? 1 - 1e-12 : raw;
  };
}

export interface NormalSampler {
  next(): number;
}

/**
 * Box–Muller transform producing standard normal Z ~ N(0, 1).
 * Uses both Z0 and Z1 by caching Z1.
 */
export function createBoxMuller(rng: Prng): NormalSampler {
  let hasSpare = false;
  let spare = 0;

  return {
    next(): number {
      if (hasSpare) {
        hasSpare = false;
        return spare;
      }
      const u1 = Math.max(rng(), 1e-12);
      const u2 = rng();
      const r = Math.sqrt(-2.0 * Math.log(u1));
      const theta = 2.0 * Math.PI * u2;
      spare = r * Math.sin(theta);
      hasSpare = true;
      return r * Math.cos(theta);
    },
  };
}

export interface RandomMatrix {
  seed: number;
  iterations: number;
  years: number;
  assets: number; // 3 channels: 0 = stock/single, 1 = bond/indep, 2 = inflation
  data: Float32Array;
}

/**
 * Pre-generates standard normals into a flat Float32Array indexed by:
 *   offset = (iter * years + year) * assets + asset
 * Reused across slider drags so Monte Carlo charts do not jitter (Common Random Numbers).
 */
export function generateRandomMatrix(
  seed: number,
  iterations: number,
  years: number,
  assets = 3
): RandomMatrix {
  const safeIter = Math.max(1, Math.floor(iterations));
  const safeYears = Math.max(1, Math.floor(years));
  const data = new Float32Array(safeIter * safeYears * assets);
  const sampler = createBoxMuller(mulberry32(seed));
  for (let i = 0; i < data.length; i++) {
    data[i] = sampler.next();
  }
  return { seed, iterations: safeIter, years: safeYears, assets, data };
}

export function randomSeed(): number {
  return ((Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0) || 42;
}
