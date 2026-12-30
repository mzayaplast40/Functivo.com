import { calculateMonthlyMortgagePayment, stepMortgageMonth } from "@/lib/viral/mortgageMath";

export interface RentVsBuyInput {
  homePrice: number;
  downPaymentAmount: number;
  mortgageRatePct: number;
  loanTermYears: number;
  monthlyRent: number;
  stayHorizonYears: number;
  propertyTaxRatePct: number;
  homeInsuranceAnnual: number;
  maintenanceRatePct: number;
  hoaMonthly: number;
  buyingClosingCostPct: number;
  sellingCostPct: number;
  pmiRatePct: number;
  rentIncreasePct: number;
  rentersInsuranceAnnual: number;
  securityDepositMonths: number;
  homeAppreciationPct: number;
  investmentReturnPct: number;
  inflationPct: number;
  enableTaxDeduction: boolean;
  marginalTaxBracketPct: number;
}

export interface RentVsBuyYearRow {
  year: number;
  homeValue: number;
  remainingLoan: number;
  netSaleProceeds: number;
  renterPortfolio: number;
  annualBuyOutflow: number;
  annualRentOutflow: number;
  cumulativeBuyOutflow: number;
  cumulativeRentOutflow: number;
  cumulativeUnrecoverableBuy: number;
  cumulativeUnrecoverableRent: number;
  buyAdvantage: number;
  realBuyAdvantage: number;
  realNetSaleProceeds: number;
  realRenterWealth: number;
}

export interface RentVsBuyCostBreakdown {
  buyInitialUpfront: number;
  buyTotalMortgagePrincipalPaid: number;
  buyTotalMortgageInterestPaid: number;
  buyTotalPropertyTax: number;
  buyTotalInsurance: number;
  buyTotalMaintenance: number;
  buyTotalHoa: number;
  buyTotalPmi: number;
  buyTotalTaxSavings: number;
  buySellingCostAtExit: number;
  buyTotalUnrecoverable: number;
  rentTotalPaid: number;
  rentTotalInsurance: number;
  rentInvestmentGains: number;
}

export interface RentVsBuyResult {
  valid: true;
  homePrice: number;
  downPaymentAmount: number;
  downPaymentPct: number;
  loanAmount: number;
  loanTermYears: number;
  stayHorizonYears: number;
  monthlyMortgagePI: number;
  monthlyMortgagePIRaw: number;
  initialMonthlyBuyTotal: number;
  initialMonthlyRentTotal: number;
  initialMonthlyCashDiff: number;
  initialClosingCosts: number;
  securityDeposit: number;
  upfrontCashNeededToBuy: number;
  priceToRentRatio: number;
  grossRentalYieldPct: number;
  priceToRentBand: "buy" | "mixed" | "rent";
  breakEvenYear: number | null;
  breakEvenYearExact: number | null;
  winnerAtHorizon: "buy" | "rent" | "tie";
  buyAdvantageAtHorizon: number;
  realBuyAdvantageAtHorizon: number;
  buyerNetEquityAtHorizon: number;
  renterWealthAtHorizon: number;
  buyerNetCostAtHorizon: number;
  renterNetCostAtHorizon: number;
  breakdown: RentVsBuyCostBreakdown;
  years: RentVsBuyYearRow[];
}

export interface RentVsBuySensitivityCell {
  appreciationPct: number;
  investmentReturnPct: number;
  buyAdvantage: number;
  breakEvenYear: number | null;
}

export interface RentVsBuySensitivityMatrix {
  appreciationRates: number[];
  investmentReturns: number[];
  cells: RentVsBuySensitivityCell[][];
}

export interface MonteCarloSummary {
  runsCompleted: number;
  totalRuns: number;
  buyWinProbabilityPct: number;
  p10Advantage: number;
  p50Advantage: number;
  p90Advantage: number;
  meanAdvantage: number;
}

function roundCents(n: number): number {
  return Math.round(n * 100) / 100;
}

function clamp(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, val));
}

export function syncDownPaymentFromPercent(homePrice: number, pct: number): number {
  const safePrice = Math.max(0, Number.isFinite(homePrice) ? homePrice : 0);
  const safePct = clamp(pct, 0, 100);
  return roundCents((safePrice * safePct) / 100);
}

export function syncDownPaymentPercentFromAmount(homePrice: number, amount: number): number {
  const safePrice = Math.max(0, Number.isFinite(homePrice) ? homePrice : 0);
  if (safePrice <= 0) return 0;
  const safeAmount = clamp(amount, 0, safePrice);
  return roundCents((safeAmount / safePrice) * 100);
}

export function simulateRentVsBuy(raw: RentVsBuyInput): RentVsBuyResult {
  const homePrice = Math.max(1000, Number.isFinite(raw.homePrice) ? raw.homePrice : 400000);
  const downPaymentAmount = clamp(raw.downPaymentAmount, 0, homePrice);
  const downPaymentPct = roundCents((downPaymentAmount / homePrice) * 100);
  const loanAmount = Math.max(0, homePrice - downPaymentAmount);

  const mortgageRatePct = clamp(raw.mortgageRatePct, 0, 35);
  const loanTermYears = Math.round(clamp(raw.loanTermYears, 1, 40));
  const stayHorizonYears = Math.round(clamp(raw.stayHorizonYears, 1, 40));

  const monthlyRentBase = Math.max(0, Number.isFinite(raw.monthlyRent) ? raw.monthlyRent : 0);
  const propertyTaxRate = clamp(raw.propertyTaxRatePct, 0, 15) / 100;
  const homeInsAnnual = Math.max(0, Number.isFinite(raw.homeInsuranceAnnual) ? raw.homeInsuranceAnnual : 0);
  const maintenanceRate = clamp(raw.maintenanceRatePct, 0, 15) / 100;
  const hoaMonthlyBase = Math.max(0, Number.isFinite(raw.hoaMonthly) ? raw.hoaMonthly : 0);
  const buyingCloseRate = clamp(raw.buyingClosingCostPct, 0, 20) / 100;
  const sellingCloseRate = clamp(raw.sellingCostPct, 0, 20) / 100;
  const pmiRate = clamp(raw.pmiRatePct, 0, 5) / 100;
  const rentGrowth = clamp(raw.rentIncreasePct, -10, 30) / 100;
  const rentersInsAnnual = Math.max(0, Number.isFinite(raw.rentersInsuranceAnnual) ? raw.rentersInsuranceAnnual : 0);
  const depositMonths = clamp(raw.securityDepositMonths, 0, 12);
  const homeAppreciation = clamp(raw.homeAppreciationPct, -15, 25) / 100;
  const invReturnAnnual = clamp(raw.investmentReturnPct, -15, 25) / 100;
  const inflationAnnual = clamp(raw.inflationPct, -5, 20) / 100;
  const enableTax = Boolean(raw.enableTaxDeduction);
  const marginalTaxRate = clamp(raw.marginalTaxBracketPct, 0, 60) / 100;

  const monthlyMortgagePIRaw = calculateMonthlyMortgagePayment(
    loanAmount,
    mortgageRatePct,
    loanTermYears
  );
  const monthlyMortgagePI = roundCents(monthlyMortgagePIRaw);
  const monthlyMortRate = mortgageRatePct / 100 / 12;

  const monthlyInvRate = Math.pow(1 + invReturnAnnual, 1 / 12) - 1;
  const monthlyHomeRate = Math.pow(1 + homeAppreciation, 1 / 12) - 1;

  const initialClosingCosts = roundCents(homePrice * buyingCloseRate);
  const upfrontCashNeededToBuy = roundCents(downPaymentAmount + initialClosingCosts);
  const securityDeposit = roundCents(monthlyRentBase * depositMonths);

  // Renter invests the upfront capital differential (down payment + closing costs - refundable security deposit).
  let renterPortfolio = Math.max(0, upfrontCashNeededToBuy - securityDeposit);
  let renterPrincipalContributed = renterPortfolio;

  let currentHomeValue = homePrice;
  let remainingLoan = loanAmount;

  let cumulativeBuyOutflow = upfrontCashNeededToBuy;
  let cumulativeRentOutflow = securityDeposit;

  let totalPrincipalPaid = 0;
  let totalInterestPaid = 0;
  let totalPropTax = 0;
  let totalHomeIns = 0;
  let totalMaint = 0;
  let totalHoa = 0;
  let totalPmi = 0;
  let totalTaxSavings = 0;
  let totalRentPaid = 0;
  let totalRenterIns = 0;

  const years: RentVsBuyYearRow[] = [];
  let breakEvenYear: number | null = null;
  let breakEvenYearExact: number | null = null;
  let prevAdvantage = roundCents(
    homePrice * (1 - sellingCloseRate) - remainingLoan - (renterPortfolio + securityDeposit)
  );

  const initialMonthlyPmi = downPaymentPct < 20 && loanAmount > 0 ? (loanAmount * pmiRate) / 12 : 0;
  const initialMonthlyBuyTotal = roundCents(
    monthlyMortgagePIRaw +
      (homePrice * propertyTaxRate) / 12 +
      homeInsAnnual / 12 +
      (homePrice * maintenanceRate) / 12 +
      hoaMonthlyBase +
      initialMonthlyPmi
  );
  const initialMonthlyRentTotal = roundCents(monthlyRentBase + rentersInsAnnual / 12);

  for (let y = 1; y <= stayHorizonYears; y++) {
    let annualBuyOut = 0;
    let annualRentOut = 0;

    const yearGrowthFactor = Math.pow(1 + inflationAnnual, y - 1);
    const rentForYear = monthlyRentBase * Math.pow(1 + rentGrowth, y - 1);
    const rentersInsMonth = (rentersInsAnnual * yearGrowthFactor) / 12;
    const hoaMonth = hoaMonthlyBase * yearGrowthFactor;
    const homeInsMonth = (homeInsAnnual * yearGrowthFactor) / 12;

    for (let m = 1; m <= 12; m++) {
      currentHomeValue = currentHomeValue * (1 + monthlyHomeRate);

      // Mortgage amortization step (only while within loan term & balance > 0)
      const totalMonthsElapsed = (y - 1) * 12 + m;
      let monthInterest = 0;
      let monthPrincipal = 0;
      let monthPmi = 0;

      if (remainingLoan > 0.005 && totalMonthsElapsed <= loanTermYears * 12) {
        const step = stepMortgageMonth(remainingLoan, monthlyMortRate, monthlyMortgagePIRaw, 0);
        monthInterest = step.interestPaid;
        monthPrincipal = step.principalPaid;
        remainingLoan = step.remainingBalance;
      }

      // PMI applies only until LTV <= 78% of initial home value
      if (downPaymentPct < 20 && remainingLoan > homePrice * 0.78) {
        monthPmi = (loanAmount * pmiRate) / 12;
      }

      const monthPropTax = (currentHomeValue * propertyTaxRate) / 12;
      const monthMaint = (currentHomeValue * maintenanceRate) / 12;
      const monthTaxBenefit = enableTax ? (monthInterest + monthPropTax) * marginalTaxRate : 0;

      const buyMonthOut =
        monthPrincipal +
        monthInterest +
        monthPropTax +
        homeInsMonth +
        monthMaint +
        hoaMonth +
        monthPmi -
        monthTaxBenefit;

      const rentMonthOut = rentForYear + rentersInsMonth;

      // Parallel portfolio: compound at monthlyInvRate, then deposit (buyMonthOut - rentMonthOut)
      // If renting costs more in later years, difference is withdrawn from portfolio (clamped at 0;
      // shortfall is reflected as negative opportunity contribution or reduced ending wealth).
      renterPortfolio = Math.max(0, renterPortfolio * (1 + monthlyInvRate) + (buyMonthOut - rentMonthOut));
      renterPrincipalContributed += buyMonthOut - rentMonthOut;

      annualBuyOut += buyMonthOut;
      annualRentOut += rentMonthOut;
      cumulativeBuyOutflow += buyMonthOut;
      cumulativeRentOutflow += rentMonthOut;

      totalPrincipalPaid += monthPrincipal;
      totalInterestPaid += monthInterest;
      totalPropTax += monthPropTax;
      totalHomeIns += homeInsMonth;
      totalMaint += monthMaint;
      totalHoa += hoaMonth;
      totalPmi += monthPmi;
      totalTaxSavings += monthTaxBenefit;
      totalRentPaid += rentForYear;
      totalRenterIns += rentersInsMonth;
    }

    const sellingCostNow = currentHomeValue * sellingCloseRate;
    const netSaleProceeds = roundCents(currentHomeValue - sellingCostNow - remainingLoan);
    // Renter receives back the security deposit upon moving out
    const renterEndWealth = roundCents(renterPortfolio + securityDeposit);
    const buyAdvantage = roundCents(netSaleProceeds - renterEndWealth);

    const deflator = Math.pow(1 + inflationAnnual, y);
    const realNetSaleProceeds = roundCents(netSaleProceeds / deflator);
    const realRenterWealth = roundCents(renterEndWealth / deflator);
    const realBuyAdvantage = roundCents(buyAdvantage / deflator);

    const unrecoverableBuySoFar = roundCents(
      initialClosingCosts +
        sellingCostNow +
        totalInterestPaid +
        totalPropTax +
        totalHomeIns +
        totalMaint +
        totalHoa +
        totalPmi -
        totalTaxSavings
    );
    const unrecoverableRentSoFar = roundCents(totalRentPaid + totalRenterIns);

    if (breakEvenYear === null && buyAdvantage >= 0) {
      breakEvenYear = y;
      if (y === 1 && prevAdvantage >= 0) {
        breakEvenYearExact = 1;
      } else {
        const denom = buyAdvantage - prevAdvantage;
        const frac = denom > 0 ? Math.max(0, Math.min(1, -prevAdvantage / denom)) : 0;
        breakEvenYearExact = roundCents(y - 1 + frac);
      }
    }
    prevAdvantage = buyAdvantage;

    years.push({
      year: y,
      homeValue: roundCents(currentHomeValue),
      remainingLoan: roundCents(remainingLoan),
      netSaleProceeds,
      renterPortfolio: renterEndWealth,
      annualBuyOutflow: roundCents(annualBuyOut),
      annualRentOutflow: roundCents(annualRentOut),
      cumulativeBuyOutflow: roundCents(cumulativeBuyOutflow),
      cumulativeRentOutflow: roundCents(cumulativeRentOutflow),
      cumulativeUnrecoverableBuy: unrecoverableBuySoFar,
      cumulativeUnrecoverableRent: unrecoverableRentSoFar,
      buyAdvantage,
      realBuyAdvantage,
      realNetSaleProceeds,
      realRenterWealth,
    });
  }

  const lastYear = years[years.length - 1];
  const exitSellingCost = roundCents(currentHomeValue * sellingCloseRate);
  const priceToRentRatio = monthlyRentBase > 0 ? roundCents(homePrice / (monthlyRentBase * 12)) : 0;
  const grossRentalYieldPct = homePrice > 0 ? roundCents(((monthlyRentBase * 12) / homePrice) * 100) : 0;
  const priceToRentBand: "buy" | "mixed" | "rent" =
    priceToRentRatio <= 15 ? "buy" : priceToRentRatio <= 20 ? "mixed" : "rent";

  const buyAdvantageAtHorizon = lastYear.buyAdvantage;
  const winnerAtHorizon: "buy" | "rent" | "tie" =
    Math.abs(buyAdvantageAtHorizon) < 100 ? "tie" : buyAdvantageAtHorizon > 0 ? "buy" : "rent";

  const buyerNetCostAtHorizon = roundCents(cumulativeBuyOutflow - lastYear.netSaleProceeds);
  const renterNetCostAtHorizon = roundCents(cumulativeRentOutflow - lastYear.renterPortfolio);
  const rentInvestmentGains = roundCents(lastYear.renterPortfolio - securityDeposit - renterPrincipalContributed);

  return {
    valid: true,
    homePrice: roundCents(homePrice),
    downPaymentAmount: roundCents(downPaymentAmount),
    downPaymentPct,
    loanAmount: roundCents(loanAmount),
    loanTermYears,
    stayHorizonYears,
    monthlyMortgagePI,
    monthlyMortgagePIRaw,
    initialMonthlyBuyTotal,
    initialMonthlyRentTotal,
    initialMonthlyCashDiff: roundCents(initialMonthlyBuyTotal - initialMonthlyRentTotal),
    initialClosingCosts,
    securityDeposit,
    upfrontCashNeededToBuy,
    priceToRentRatio,
    grossRentalYieldPct,
    priceToRentBand,
    breakEvenYear,
    breakEvenYearExact,
    winnerAtHorizon,
    buyAdvantageAtHorizon,
    realBuyAdvantageAtHorizon: lastYear.realBuyAdvantage,
    buyerNetEquityAtHorizon: lastYear.netSaleProceeds,
    renterWealthAtHorizon: lastYear.renterPortfolio,
    buyerNetCostAtHorizon,
    renterNetCostAtHorizon,
    breakdown: {
      buyInitialUpfront: upfrontCashNeededToBuy,
      buyTotalMortgagePrincipalPaid: roundCents(totalPrincipalPaid),
      buyTotalMortgageInterestPaid: roundCents(totalInterestPaid),
      buyTotalPropertyTax: roundCents(totalPropTax),
      buyTotalInsurance: roundCents(totalHomeIns),
      buyTotalMaintenance: roundCents(totalMaint),
      buyTotalHoa: roundCents(totalHoa),
      buyTotalPmi: roundCents(totalPmi),
      buyTotalTaxSavings: roundCents(totalTaxSavings),
      buySellingCostAtExit: exitSellingCost,
      buyTotalUnrecoverable: lastYear.cumulativeUnrecoverableBuy,
      rentTotalPaid: roundCents(totalRentPaid),
      rentTotalInsurance: roundCents(totalRenterIns),
      rentInvestmentGains,
    },
    years,
  };
}

export function buildRentVsBuySensitivityMatrix(baseInput: RentVsBuyInput): RentVsBuySensitivityMatrix {
  const baseApp = clamp(baseInput.homeAppreciationPct, -5, 15);
  const baseInv = clamp(baseInput.investmentReturnPct, -5, 18);

  const appreciationRates = [-2, -1, 0, 1, 2].map((d) => roundCents(baseApp + d));
  const investmentReturns = [-2, -1, 0, 1, 2].map((d) => roundCents(baseInv + d));

  const cells: RentVsBuySensitivityCell[][] = appreciationRates.map((appRate) =>
    investmentReturns.map((invRate) => {
      const sim = simulateRentVsBuy({
        ...baseInput,
        homeAppreciationPct: appRate,
        investmentReturnPct: invRate,
      });
      return {
        appreciationPct: appRate,
        investmentReturnPct: invRate,
        buyAdvantage: sim.buyAdvantageAtHorizon,
        breakEvenYear: sim.breakEvenYear,
      };
    })
  );

  return { appreciationRates, investmentReturns, cells };
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function boxMullerNormal(rand: () => number): number {
  const u1 = Math.max(1e-7, rand());
  const u2 = rand();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

function runSingleMonteCarloTrial(baseInput: RentVsBuyInput, rand: () => number): number {
  const horizon = Math.round(clamp(baseInput.stayHorizonYears, 1, 40));
  const homePrice = Math.max(1000, baseInput.homePrice);
  const downPaymentAmount = clamp(baseInput.downPaymentAmount, 0, homePrice);
  const downPaymentPct = (downPaymentAmount / homePrice) * 100;
  const loanAmount = Math.max(0, homePrice - downPaymentAmount);
  const mortgageRatePct = clamp(baseInput.mortgageRatePct, 0, 35);
  const loanTermYears = Math.round(clamp(baseInput.loanTermYears, 1, 40));
  const monthlyMortRate = mortgageRatePct / 100 / 12;
  const monthlyMortgagePIRaw = calculateMonthlyMortgagePayment(loanAmount, mortgageRatePct, loanTermYears);

  const propTaxRate = clamp(baseInput.propertyTaxRatePct, 0, 15) / 100;
  const maintRate = clamp(baseInput.maintenanceRatePct, 0, 15) / 100;
  const buyCloseRate = clamp(baseInput.buyingClosingCostPct, 0, 20) / 100;
  const sellCloseRate = clamp(baseInput.sellingCostPct, 0, 20) / 100;
  const pmiRate = clamp(baseInput.pmiRatePct, 0, 5) / 100;
  const rentGrowth = clamp(baseInput.rentIncreasePct, -10, 30) / 100;
  const inflation = clamp(baseInput.inflationPct, -5, 20) / 100;
  const meanApp = clamp(baseInput.homeAppreciationPct, -15, 25) / 100;
  const meanInv = clamp(baseInput.investmentReturnPct, -15, 25) / 100;
  const marginalTax = baseInput.enableTaxDeduction ? clamp(baseInput.marginalTaxBracketPct, 0, 60) / 100 : 0;

  const upfrontCash = downPaymentAmount + homePrice * buyCloseRate;
  const deposit = baseInput.monthlyRent * clamp(baseInput.securityDepositMonths, 0, 12);
  let portfolio = Math.max(0, upfrontCash - deposit);
  let homeVal = homePrice;
  let remLoan = loanAmount;

  for (let y = 1; y <= horizon; y++) {
    // Annual stochastic shock: home appreciation std=4.5%, equity return std=14%
    const yearApp = clamp(meanApp + boxMullerNormal(rand) * 0.045, -0.35, 0.4);
    const yearInv = clamp(meanInv + boxMullerNormal(rand) * 0.14, -0.5, 0.55);
    const mHome = Math.pow(1 + yearApp, 1 / 12) - 1;
    const mInv = Math.pow(1 + yearInv, 1 / 12) - 1;

    const inflFactor = Math.pow(1 + inflation, y - 1);
    const rentM = baseInput.monthlyRent * Math.pow(1 + rentGrowth, y - 1);
    const rInsM = (baseInput.rentersInsuranceAnnual * inflFactor) / 12;
    const hoaM = baseInput.hoaMonthly * inflFactor;
    const hInsM = (baseInput.homeInsuranceAnnual * inflFactor) / 12;

    for (let m = 1; m <= 12; m++) {
      homeVal *= 1 + mHome;
      const elapsed = (y - 1) * 12 + m;
      let intP = 0;
      let prinP = 0;
      let pmiP = 0;
      if (remLoan > 0.005 && elapsed <= loanTermYears * 12) {
        const st = stepMortgageMonth(remLoan, monthlyMortRate, monthlyMortgagePIRaw, 0);
        intP = st.interestPaid;
        prinP = st.principalPaid;
        remLoan = st.remainingBalance;
      }
      if (downPaymentPct < 20 && remLoan > homePrice * 0.78) {
        pmiP = (loanAmount * pmiRate) / 12;
      }
      const taxP = (homeVal * propTaxRate) / 12;
      const maintP = (homeVal * maintRate) / 12;
      const taxSave = (intP + taxP) * marginalTax;
      const buyM = prinP + intP + taxP + hInsM + maintP + hoaM + pmiP - taxSave;
      const rentTotalM = rentM + rInsM;
      portfolio = Math.max(0, portfolio * (1 + mInv) + (buyM - rentTotalM));
    }
  }

  const netBuyerEquity = homeVal * (1 - sellCloseRate) - remLoan;
  const netRenterWealth = portfolio + deposit;
  return roundCents(netBuyerEquity - netRenterWealth);
}

function summarizeOutcomes(outcomes: number[], totalRuns: number): MonteCarloSummary {
  const sorted = [...outcomes].sort((a, b) => a - b);
  const n = sorted.length;
  if (n === 0) {
    return {
      runsCompleted: 0,
      totalRuns,
      buyWinProbabilityPct: 0,
      p10Advantage: 0,
      p50Advantage: 0,
      p90Advantage: 0,
      meanAdvantage: 0,
    };
  }
  const wins = outcomes.filter((v) => v >= 0).length;
  const sum = outcomes.reduce((acc, v) => acc + v, 0);
  const pickPct = (p: number) => sorted[Math.min(n - 1, Math.max(0, Math.floor((n - 1) * p)))];
  return {
    runsCompleted: n,
    totalRuns,
    buyWinProbabilityPct: roundCents((wins / n) * 100),
    p10Advantage: pickPct(0.1),
    p50Advantage: pickPct(0.5),
    p90Advantage: pickPct(0.9),
    meanAdvantage: roundCents(sum / n),
  };
}

export function runRentVsBuyMonteCarloSync(
  baseInput: RentVsBuyInput,
  totalRuns = 500,
  seed = 20250501
): MonteCarloSummary {
  const rand = mulberry32(seed);
  const outcomes: number[] = [];
  for (let i = 0; i < totalRuns; i++) {
    outcomes.push(runSingleMonteCarloTrial(baseInput, rand));
  }
  return summarizeOutcomes(outcomes, totalRuns);
}

/**
 * Runs Monte Carlo trials in small cancellable event-loop chunks so the main thread stays responsive.
 */
export function startRentVsBuyMonteCarloAsync(
  baseInput: RentVsBuyInput,
  totalRuns: number,
  onProgress: (summary: MonteCarloSummary, done: boolean) => void,
  seed = 20250501
): () => void {
  let cancelled = false;
  const rand = mulberry32(seed);
  const outcomes: number[] = [];
  const chunkSize = 100;
  let timerId: ReturnType<typeof setTimeout> | null = null;

  const step = () => {
    if (cancelled) return;
    const end = Math.min(totalRuns, outcomes.length + chunkSize);
    for (let i = outcomes.length; i < end; i++) {
      outcomes.push(runSingleMonteCarloTrial(baseInput, rand));
    }
    const done = outcomes.length >= totalRuns;
    onProgress(summarizeOutcomes(outcomes, totalRuns), done);
    if (!done && !cancelled) {
      timerId = setTimeout(step, 0);
    }
  };

  timerId = setTimeout(step, 0);

  return () => {
    cancelled = true;
    if (timerId !== null) clearTimeout(timerId);
  };
}
