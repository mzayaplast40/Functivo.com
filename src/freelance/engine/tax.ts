import type { FreelanceInput } from "./types";

export interface TaxBreakdown {
  selfEmploymentTax: number;
  halfSeDeductionAmount: number;
  taxableIncome: number;
  incomeTax: number;
}

export function computeSelfEmploymentTax(
  businessProfit: number,
  input: FreelanceInput
): number {
  const bPlus = Math.max(0, businessProfit);
  if (bPlus <= 0) return 0;

  if (input.taxMode === "us_se_helper") {
    // US-style SE tax:
    // Net earnings from self-employment NE = 92.35% of B
    // Social Security: 12.4% on min(NE, wageBase)
    // Medicare: 2.9% on all NE
    const netEarnings = 0.9235 * bPlus;
    const wageBase = input.usWageBase > 0 ? input.usWageBase : 192300;
    const socialSecurity = 0.124 * Math.min(netEarnings, wageBase);
    const medicare = 0.029 * netEarnings;
    return socialSecurity + medicare;
  }

  // FLAT mode:
  const tauSe = Math.max(0, input.seTaxEffectivePct / 100);
  return tauSe * bPlus;
}

export function computeTaxBreakdown(
  businessProfit: number,
  healthInsurance: number,
  retirementAmount: number,
  input: FreelanceInput
): TaxBreakdown {
  const bPlus = Math.max(0, businessProfit);
  const seTax = computeSelfEmploymentTax(businessProfit, input);

  const deltaH = input.healthDeductible ? 1 : 0;
  const deltaR = input.retirementDeductible ? 1 : 0;
  const d = input.taxMode === "us_se_helper" ? 0.5 : input.halfSeDeduction ? 0.5 : 0;

  const halfSeDeductionAmount = d * seTax;
  const taxableIncome = Math.max(
    0,
    bPlus - deltaH * healthInsurance - deltaR * retirementAmount - halfSeDeductionAmount
  );

  const tauInc = Math.max(0, input.incomeTaxEffectivePct / 100);
  const incomeTax = tauInc * taxableIncome;

  return {
    selfEmploymentTax: seTax,
    halfSeDeductionAmount,
    taxableIncome,
    incomeTax,
  };
}
