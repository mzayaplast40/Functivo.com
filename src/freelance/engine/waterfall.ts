import type { FreelanceInput, RevenueWaterfall, SolverResult } from "./types";
import { computeTimeAllocation } from "./time";
import { computeTaxBreakdown } from "./tax";

export function computeAnnualOverhead(input: FreelanceInput): number {
  const monthlySum =
    Math.max(0, input.monthlySoftware) +
    Math.max(0, input.monthlyCoworking) +
    Math.max(0, input.monthlyAccounting) +
    Math.max(0, input.monthlyMarketing);

  const lifespan = Math.max(0.1, input.equipmentLifespanYears);
  const equipmentAnnual = Math.max(0, input.equipmentCost) / lifespan;

  return 12 * monthlySum + equipmentAnnual;
}

/**
 * Compute net take-home N directly as a pure function of business profit B >= 0.
 */
export function computeNetTakeHomeFromB(
  b: number,
  input: FreelanceInput,
  overrideHealth?: number,
  overrideRho?: number,
  overrideBeta?: number
): number {
  if (b <= 0) {
    const H = overrideHealth ?? Math.max(0, input.annualHealthInsurance);
    return b - H;
  }

  const H = overrideHealth ?? Math.max(0, input.annualHealthInsurance);
  const rho = (overrideRho ?? Math.max(0, input.retirementPct)) / 100;
  const beta = (overrideBeta ?? Math.max(0, input.benchBufferPct)) / 100;

  const Ret = rho * b;
  const Buf = beta * b;

  const tax = computeTaxBreakdown(b, H, Ret, input);
  return b - H - Ret - tax.selfEmploymentTax - tax.incomeTax - Buf;
}

/**
 * Solve required business profit B from target net take-home N.
 */
export function solveBusinessProfitFromTargetNet(
  targetNet: number,
  input: FreelanceInput,
  overrideHealth?: number,
  overrideRho?: number,
  overrideBeta?: number
): SolverResult<number> {
  const H = overrideHealth ?? Math.max(0, input.annualHealthInsurance);
  const rho = (overrideRho ?? Math.max(0, input.retirementPct)) / 100;
  const beta = (overrideBeta ?? Math.max(0, input.benchBufferPct)) / 100;
  const deltaH = input.healthDeductible ? 1 : 0;
  const deltaR = input.retirementDeductible ? 1 : 0;
  const tauInc = Math.max(0, input.incomeTaxEffectivePct / 100);

  if (input.taxMode === "flat") {
    const tauSe = Math.max(0, input.seTaxEffectivePct / 100);
    const d = input.halfSeDeduction ? 0.5 : 0;

    // Closed-form k:
    const k = 1 - rho * (1 - tauInc * deltaR) - tauSe * (1 - tauInc * d) - tauInc - beta;

    if (k <= 0) {
      return {
        status: "UNREACHABLE",
        reason: "Taxes, deductions and reserves exceed 100% of profit",
      };
    }

    let b = (targetNet + H * (1 - tauInc * deltaH)) / k;

    // Check if taxable base T < 0 (tiny income edge-case)
    const Ret = rho * b;
    const SE = tauSe * b;
    const T = b - deltaH * H - deltaR * Ret - d * SE;
    if (T < 0) {
      // Re-solve on IncTax = 0 branch
      const k0 = 1 - rho - tauSe - beta;
      if (k0 <= 0) {
        return {
          status: "UNREACHABLE",
          reason: "Deductions exceed 100% on zero-tax branch",
        };
      }
      b = (targetNet + H) / k0;
    }

    return { status: "OK", value: b };
  }

  // US_SE_HELPER mode: monotonic increasing bisection on [0, 1e8]
  let low = 0;
  let high = 1e8;

  // Verify boundary
  const nLow = computeNetTakeHomeFromB(low, input, H, overrideRho, overrideBeta);
  const nHigh = computeNetTakeHomeFromB(high, input, H, overrideRho, overrideBeta);

  if (targetNet < nLow) {
    return { status: "OK", value: 0 };
  }
  if (targetNet > nHigh) {
    return {
      status: "UNREACHABLE",
      reason: "Target net income exceeds maximum supported solver range",
      bestAchievable: nHigh,
    };
  }

  for (let i = 0; i < 200; i++) {
    const mid = (low + high) / 2;
    const nMid = computeNetTakeHomeFromB(mid, input, H, overrideRho, overrideBeta);

    if (Math.abs(nMid - targetNet) < 0.005) {
      return { status: "OK", value: mid };
    }

    if (nMid < targetNet) {
      low = mid;
    } else {
      high = mid;
    }
  }

  return { status: "OK", value: (low + high) / 2 };
}

/**
 * Solve required gross invoiced revenue R from business profit B.
 */
export function solveRevenueFromBusinessProfit(
  b: number,
  overhead: number,
  input: FreelanceInput
): number {
  const theta = Math.max(0, Math.min(0.99, input.badDebtPct / 100));
  const phi = Math.max(0, Math.min(0.99, input.platformFeePct / 100));

  const netDenominator = (1 - theta) * (1 - phi);
  if (netDenominator <= 0) return 0;

  let r = (b + overhead) / netDenominator;

  if (input.vatMode === "absorbed") {
    const vatRate = Math.max(0, input.vatRatePct / 100);
    r = r * (1 + vatRate);
  }

  return r;
}

/**
 * Forward computation of full revenue waterfall from invoiced revenue R.
 */
export function computeWaterfallFromRevenue(
  invoicedRevenue: number,
  input: FreelanceInput,
  billableHours?: number
): RevenueWaterfall {
  const time = billableHours !== undefined ? null : computeTimeAllocation(input);
  const Hb = billableHours ?? time!.billableHours;
  const O = computeAnnualOverhead(input);

  let R = Math.max(0, invoicedRevenue);
  let vatExcludedAmount = 0;

  if (input.vatMode === "absorbed" && input.vatRatePct > 0) {
    const vatRate = input.vatRatePct / 100;
    const rNet = R / (1 + vatRate);
    vatExcludedAmount = R - rNet;
    R = rNet;
  }

  const theta = Math.max(0, Math.min(0.99, input.badDebtPct / 100));
  const phi = Math.max(0, Math.min(0.99, input.platformFeePct / 100));

  const collectedRevenue = R * (1 - theta);
  const badDebtAmount = R * theta;

  const platformFeeAmount = collectedRevenue * phi;
  const revenueAfterPlatform = collectedRevenue * (1 - phi);

  const businessNetProfit = revenueAfterPlatform - O;
  const isLoss = businessNetProfit < 0;

  const H = Math.max(0, input.annualHealthInsurance);
  const rho = Math.max(0, input.retirementPct / 100);
  const beta = Math.max(0, input.benchBufferPct / 100);

  let retirementAmount = 0;
  let benchReserveAmount = 0;
  let selfEmploymentTax = 0;
  let taxableIncome = 0;
  let incomeTax = 0;
  let netTakeHome = 0;

  if (isLoss) {
    // In loss state: no taxes, no savings, negative profit absorbs health
    netTakeHome = businessNetProfit - H;
  } else {
    retirementAmount = rho * businessNetProfit;
    benchReserveAmount = beta * businessNetProfit;

    const tax = computeTaxBreakdown(businessNetProfit, H, retirementAmount, input);
    selfEmploymentTax = tax.selfEmploymentTax;
    taxableIncome = tax.taxableIncome;
    incomeTax = tax.incomeTax;

    netTakeHome =
      businessNetProfit -
      H -
      retirementAmount -
      selfEmploymentTax -
      incomeTax -
      benchReserveAmount;
  }

  const monthlyNetTakeHome = netTakeHome / 12;
  const grossUpFactor = netTakeHome > 0 ? R / netTakeHome : 0;
  const taxAndFeeDragPct = R > 0 ? ((platformFeeAmount + selfEmploymentTax + incomeTax) / R) * 100 : 0;
  const totalLeakagePct = R > 0 ? ((R - netTakeHome) / R) * 100 : 0;
  const effectiveHourlyAfterAllCosts = Hb > 0 ? netTakeHome / Hb : 0;
  const cashFloat = (R / 365) * Math.max(0, input.dsoDays);

  const monthlyBaselineLiving = Math.max(0, input.baselineLivingNet) / 12;
  const monthlyExpensesToCover = O / 12 + H / 12 + monthlyBaselineLiving;
  const runwayMonths =
    monthlyExpensesToCover > 0 ? Math.max(0, input.currentCashReserve) / monthlyExpensesToCover : 0;

  return {
    invoicedRevenue,
    vatExcludedAmount,
    collectedRevenue,
    badDebtAmount,
    platformFeeAmount,
    revenueAfterPlatform,
    annualOverhead: O,
    businessNetProfit,
    retirementAmount,
    healthInsurance: H,
    selfEmploymentTax,
    taxableIncome,
    incomeTax,
    benchReserveAmount,
    netTakeHome,
    monthlyNetTakeHome,
    grossUpFactor,
    taxAndFeeDragPct,
    totalLeakagePct,
    effectiveHourlyAfterAllCosts,
    cashFloat,
    runwayMonths,
    isLoss,
  };
}

/**
 * Main engine entry for the revenue waterfall:
 * - If Mode A (Reverse): solves R from targetNetIncome, then computes waterfall.
 * - If Mode B (Forward): computes R from forward rate / project fee, then computes waterfall.
 */
export function computeRevenueWaterfall(
  input: FreelanceInput,
  billableHours?: number
): RevenueWaterfall {
  const time = billableHours !== undefined ? null : computeTimeAllocation(input);
  const Hb = billableHours ?? time!.billableHours;
  const O = computeAnnualOverhead(input);

  if (input.mode === "reverse") {
    const targetNet = Math.max(0, input.targetNetIncome);
    const bSolved = solveBusinessProfitFromTargetNet(targetNet, input);

    const b = bSolved.status === "OK" ? bSolved.value : 0;
    const requiredR = solveRevenueFromBusinessProfit(b, O, input);
    return computeWaterfallFromRevenue(requiredR, input, Hb);
  }

  // Forward Mode
  let hourlyRate = input.forwardHourlyRate;
  if (input.forwardBasis === "project") {
    const estHours = Math.max(0.1, input.forwardProjectHours);
    hourlyRate = Math.max(0, input.forwardProjectFee) / estHours;
  }

  const R = Math.max(0, hourlyRate) * Hb;
  return computeWaterfallFromRevenue(R, input, Hb);
}
