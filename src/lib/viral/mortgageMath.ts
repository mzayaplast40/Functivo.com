/**
 * Shared amortizing mortgage helper used by Mortgage Amortization,
 * Rent vs. Buy, Debt-to-Income (DTI), and Loan Payoff engines so that
 * monthly P&I payments agree to the cent across all calculators.
 */

export function calculateMonthlyMortgagePayment(
  principal: number,
  annualRatePct: number,
  years: number
): number {
  const safePrincipal = Math.max(0, Number.isFinite(principal) ? principal : 0);
  if (safePrincipal <= 0) return 0;

  const safeYears = Math.max(1 / 12, Number.isFinite(years) ? years : 30);
  const totalMonths = Math.max(1, Math.round(safeYears * 12));
  const safeRate = Math.max(0, Number.isFinite(annualRatePct) ? annualRatePct : 0);
  const monthlyRate = safeRate / 100 / 12;

  if (monthlyRate === 0) {
    return safePrincipal / totalMonths;
  }

  const factor = Math.pow(1 + monthlyRate, totalMonths);
  return (safePrincipal * monthlyRate * factor) / (factor - 1);
}

/**
 * Exact inverse of `calculateMonthlyMortgagePayment`: given a maximum
 * affordable monthly P&I payment, annual interest rate (%), and term (years),
 * returns the maximum supported loan principal rounded to the cent.
 */
export function calculateMaxLoanPrincipal(
  monthlyPIPayment: number,
  annualRatePct: number,
  years: number
): number {
  const safePayment = Math.max(0, Number.isFinite(monthlyPIPayment) ? monthlyPIPayment : 0);
  if (safePayment <= 0) return 0;

  const safeYears = Math.max(1 / 12, Number.isFinite(years) ? years : 30);
  const totalMonths = Math.max(1, Math.round(safeYears * 12));
  const safeRate = Math.max(0, Number.isFinite(annualRatePct) ? annualRatePct : 0);
  const monthlyRate = safeRate / 100 / 12;

  if (monthlyRate === 0) {
    return Math.round(safePayment * totalMonths * 100) / 100;
  }

  const factor = Math.pow(1 + monthlyRate, totalMonths);
  const principal = (safePayment * (factor - 1)) / (monthlyRate * factor);
  return Math.round(principal * 100) / 100;
}

export interface MortgageMonthStep {
  interestPaid: number;
  principalPaid: number;
  remainingBalance: number;
}

export function stepMortgageMonth(
  balance: number,
  monthlyRate: number,
  scheduledPIPayment: number,
  extraPrincipal = 0
): MortgageMonthStep {
  const safeBalance = Math.max(0, Number.isFinite(balance) ? balance : 0);
  if (safeBalance <= 0) {
    return { interestPaid: 0, principalPaid: 0, remainingBalance: 0 };
  }

  const interestPaid = safeBalance * Math.max(0, monthlyRate);
  const targetPrincipal = Math.max(
    0,
    scheduledPIPayment - interestPaid + Math.max(0, extraPrincipal)
  );
  const principalPaid = Math.min(safeBalance, targetPrincipal);
  const remainingBalance = Math.max(0, safeBalance - principalPaid);

  return {
    interestPaid,
    principalPaid,
    remainingBalance,
  };
}
