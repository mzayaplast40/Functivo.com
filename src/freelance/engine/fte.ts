import type { FreelanceInput, FteEquivalence, RevenueWaterfall, TimeAllocation } from "./types";
import { CALENDAR_WEEKS } from "./constants";
import { computeAnnualOverhead, solveRevenueFromBusinessProfit } from "./waterfall";

export function computeFteEquivalence(
  input: FreelanceInput,
  time: TimeAllocation,
  waterfall: RevenueWaterfall
): FteEquivalence {
  const Hb = Math.max(0.1, time.billableHours);
  const O = computeAnnualOverhead(input);
  const H = Math.max(0, input.annualHealthInsurance);
  const rho = Math.max(0, input.retirementPct / 100);
  const psi = Math.max(0, Math.min(1, input.employerHealthSharePct / 100));
  const mu = Math.max(0, input.employerRetirementMatchPct / 100);
  const tauW = Math.max(0, input.employeePayrollTaxPct / 100);
  const tauInc = Math.max(0, input.employeeIncomeTaxPct / 100);
  const deltaH = input.healthDeductible ? 1 : 0;
  const deltaR = input.retirementDeductible ? 1 : 0;

  // 1. Freelance package value (spendable net + retirement savings)
  const W_f = waterfall.netTakeHome + waterfall.retirementAmount;

  // 2. Employee side equivalent salary:
  // Employee health insurance portion
  const H_w = H * (1 - psi);

  // Closed form:
  // S_eq = (W_f + H_w * (1 - tau_inc * delta_H)) / (1 - tau_inc * (1 - delta_R * rho) - tau_w + mu)
  const denominator = 1 - tauInc * (1 - deltaR * rho) - tauW + mu;
  const numerator = W_f + H_w * (1 - tauInc * deltaH);

  const equivalentSalary = denominator > 0 ? numerator / denominator : 0;
  const annualHours = Math.max(1, input.hoursPerWeek) * CALENDAR_WEEKS;
  const equivalentSalaryHourly = annualHours > 0 ? equivalentSalary / annualHours : 0;

  // 3. Reverse ("compare an offer S")
  const S_offer = Math.max(0, input.compareSalaryOffer);
  const employeeTaxable = Math.max(0, S_offer * (1 - deltaR * rho) - deltaH * H_w);
  const employeeIncomeTax = tauInc * employeeTaxable;
  const employeePayrollTax = tauW * S_offer;
  const employeeTakeHome = S_offer - rho * S_offer - H_w - employeeIncomeTax - employeePayrollTax;
  const employeeMatchAmount = mu * S_offer;
  const reverseEmployeePackageValue = employeeTakeHome + rho * S_offer + employeeMatchAmount;

  // Freelance B needed to match W_e:
  // W_f = B * (k + rho) - H * (1 - tau_inc * delta_H)
  const beta = Math.max(0, input.benchBufferPct / 100);
  let k = 0.5287; // fallback
  if (input.taxMode === "flat") {
    const tauSe = Math.max(0, input.seTaxEffectivePct / 100);
    const d = input.halfSeDeduction ? 0.5 : 0;
    k = 1 - rho * (1 - tauInc * deltaR) - tauSe * (1 - tauInc * d) - tauInc - beta;
  } else {
    // US helper effective k approximation around $150k
    k = 1 - rho * (1 - tauInc * deltaR) - 0.1413 * (1 - tauInc * 0.5) - tauInc - beta;
  }

  const bDenominator = k + rho;
  const reverseBusinessProfit =
    bDenominator > 0
      ? (reverseEmployeePackageValue + H * (1 - tauInc * deltaH)) / bDenominator
      : 0;

  const reverseRequiredRevenue = solveRevenueFromBusinessProfit(reverseBusinessProfit, O, input);
  const reverseFreelanceHourlyToMatchOffer = Hb > 0 ? reverseRequiredRevenue / Hb : 0;

  return {
    freelancePackageValue: W_f,
    equivalentSalary,
    equivalentSalaryHourly,
    reverseFreelanceHourlyToMatchOffer,
    reverseRequiredRevenue,
    reverseBusinessProfit,
    reverseEmployeePackageValue,
    employeeHealthCost: H_w,
    employeeTaxable,
    employeeIncomeTax,
    employeePayrollTax,
    employeeTakeHome,
    employeeMatchAmount,
  };
}
