/**
 * Shared amortizing Auto Loan calculation helper used by both
 * `auto-loan-payment` (world-top.ts) and Car Depreciation & TCO (`carTcoMath.ts`)
 * so monthly payment, principal, and interest match to the cent.
 */

export interface AutoLoanInput {
  vehiclePrice: number;
  downPaymentAndTradeIn: number;
  salesTaxPct: number;
  feesRolledIn?: number;
  aprPct: number;
  termMonths: number;
}

export interface AutoLoanYearSlice {
  year: number;
  monthsInYear: number;
  principalPaid: number;
  interestPaid: number;
  endingBalance: number;
}

export interface AutoLoanSummary {
  principal: number;
  salesTaxAmount: number;
  monthlyPayment: number;
  totalPaid: number;
  totalInterest: number;
  totalOutlayWithDown: number;
  yearlySlices: AutoLoanYearSlice[];
}

function roundCents(n: number): number {
  return Math.round(n * 100) / 100;
}

export function calculateAutoLoanSummary(input: AutoLoanInput): AutoLoanSummary {
  const price = Math.max(0, Number.isFinite(input.vehiclePrice) ? input.vehiclePrice : 0);
  const down = Math.min(
    price,
    Math.max(0, Number.isFinite(input.downPaymentAndTradeIn) ? input.downPaymentAndTradeIn : 0)
  );
  const taxRate = Math.max(0, Number.isFinite(input.salesTaxPct) ? input.salesTaxPct : 0) / 100;
  const fees = Math.max(0, Number.isFinite(input.feesRolledIn) ? input.feesRolledIn! : 0);
  const apr = Math.max(0, Number.isFinite(input.aprPct) ? input.aprPct : 0) / 100;
  const months = Math.min(120, Math.max(1, Math.round(Number.isFinite(input.termMonths) ? input.termMonths : 60)));

  const salesTaxAmount = price * taxRate;
  const principal = Math.max(0, price + salesTaxAmount + fees - down);
  const r = apr / 12;

  const monthlyPayment =
    principal <= 0
      ? 0
      : r > 0
        ? (principal * (r * Math.pow(1 + r, months))) / (Math.pow(1 + r, months) - 1)
        : principal / months;

  const totalPaid = monthlyPayment * months;
  const totalInterest = Math.max(0, totalPaid - principal);
  const totalOutlayWithDown = totalPaid + down;

  const yearlySlices: AutoLoanYearSlice[] = [];
  let bal = principal;
  const totalYears = Math.ceil(months / 12);

  for (let yr = 1; yr <= totalYears; yr++) {
    let yrInt = 0;
    let yrPrin = 0;
    const mEnd = Math.min(12, months - (yr - 1) * 12);
    for (let m = 0; m < mEnd; m++) {
      const interest = bal * r;
      const prin = Math.min(bal, monthlyPayment - interest);
      yrInt += interest;
      yrPrin += prin;
      bal = Math.max(0, bal - prin);
    }
    yearlySlices.push({
      year: yr,
      monthsInYear: mEnd,
      principalPaid: roundCents(yrPrin),
      interestPaid: roundCents(yrInt),
      endingBalance: roundCents(bal),
    });
  }

  return {
    principal: roundCents(principal),
    salesTaxAmount: roundCents(salesTaxAmount),
    monthlyPayment: roundCents(monthlyPayment),
    totalPaid: roundCents(totalPaid),
    totalInterest: roundCents(totalInterest),
    totalOutlayWithDown: roundCents(totalOutlayWithDown),
    yearlySlices,
  };
}
