import { fisherRealRate } from "./types";

/**
 * Pure return-model math: lognormal parameterization, normal clipped at 0,
 * correlated two-asset portfolio with glidepath, stochastic inflation,
 * and optional user-provided CSV bootstrap sampler.
 */

export interface LognormalParams {
  muLn: number;
  sigmaLn: number;
  expectedGross: number; // m = 1 + mu
  medianGross: number; // exp(muLn)
  volDragApprox: number; // mu - sigma^2 / 2
}

/**
 * Given arithmetic mean real return mu (after fees) and annual SD sigma:
 *   m = 1 + mu
 *   sigma_ln^2 = ln(1 + sigma^2 / m^2)
 *   mu_ln = ln(m) - sigma_ln^2 / 2
 * Guarantees R = exp(mu_ln + sigma_ln * Z) > 0 and E[R] = m exactly.
 */
export function computeLognormalParams(mu: number, sigma: number): LognormalParams {
  const m = Math.max(1e-6, 1 + mu);
  const safeSigma = Math.max(0, sigma);
  if (safeSigma === 0) {
    const muLn = Math.log(m);
    return {
      muLn,
      sigmaLn: 0,
      expectedGross: m,
      medianGross: m,
      volDragApprox: mu,
    };
  }
  const sigmaLnSq = Math.log(1 + (safeSigma * safeSigma) / (m * m));
  const sigmaLn = Math.sqrt(sigmaLnSq);
  const muLn = Math.log(m) - sigmaLnSq / 2;
  return {
    muLn,
    sigmaLn,
    expectedGross: m,
    medianGross: Math.exp(muLn),
    volDragApprox: mu - (safeSigma * safeSigma) / 2,
  };
}

export function drawLognormalGross(params: LognormalParams, z: number): number {
  return Math.exp(params.muLn + params.sigmaLn * z);
}

export function drawNormalGross(mu: number, sigma: number, z: number): number {
  return Math.max(0.0001, 1 + mu + Math.max(0, sigma) * z);
}

/**
 * Computes annual equity weight under linear retirement glidepath.
 */
export function getGlidepathStockWeight(
  age: number,
  retirementAge: number,
  startPct: number,
  endPct: number,
  glidepathYears: number
): number {
  const w0 = Math.max(0, Math.min(1, startPct / 100));
  const w1 = Math.max(0, Math.min(1, endPct / 100));
  if (age < retirementAge || glidepathYears <= 0) return w0;
  const elapsed = age - retirementAge;
  if (elapsed >= glidepathYears) return w1;
  return w0 + (w1 - w0) * (elapsed / glidepathYears);
}

export function drawTwoAssetGross(
  stockParams: LognormalParams,
  bondParams: LognormalParams,
  stockWeight: number,
  corr: number,
  zStock: number,
  zIndep: number
): number {
  const rho = Math.max(-0.99, Math.min(0.99, corr));
  const zBond = rho * zStock + Math.sqrt(1 - rho * rho) * zIndep;
  const rs = drawLognormalGross(stockParams, zStock);
  const rb = drawLognormalGross(bondParams, zBond);
  return stockWeight * rs + (1 - stockWeight) * rb;
}

export function applyStochasticInflation(
  nominalGrossReturn: number,
  baseInflation: number,
  inflationVol: number,
  corr: number,
  zReturn: number,
  zInflation: number
): { realGross: number; inflationRate: number } {
  const rho = Math.max(-0.99, Math.min(0.99, corr));
  const zPi = rho * zReturn + Math.sqrt(1 - rho * rho) * zInflation;
  const pi = Math.max(-0.15, Math.min(0.5, baseInflation + inflationVol * zPi));
  const realReturn = fisherRealRate(nominalGrossReturn - 1, pi);
  return { realGross: Math.max(0.0001, 1 + realReturn), inflationRate: pi };
}
