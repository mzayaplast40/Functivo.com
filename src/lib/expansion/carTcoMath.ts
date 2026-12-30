import {
  distanceToKm,
  fuelEconomyToLPer100Km,
  kmToMiles,
  pricePerUnitToPerLiter,
  type DistanceUnit,
  type FuelEconomyUnit,
  type VolumeUnit,
} from "@/lib/viral/unitConstants";
import { calculateEvCommuteCost } from "@/lib/viral/fuelMath";
import { calculateAutoLoanSummary } from "@/lib/expansion/autoLoanMath";
import type { PowertrainType } from "@/lib/expansion/carTcoConfig";

export type DepreciationCurveMethod = "declining" | "straightLine" | "manual";

export interface CarTcoVehicleInput {
  label: string;
  powertrain: PowertrainType;
  purchasePrice: number;
  salesTaxPct: number;
  feesAmount: number;
  enableIncentive: boolean;
  incentiveAmount: number;
  financingMode: "financed" | "cash";
  downPayment: number;
  tradeInValue: number;
  loanAprPct: number;
  loanTermMonths: number;
  horizonYears: number;
  curveMethod: DepreciationCurveMethod;
  annualDepPct: number;
  useSteeperYear1: boolean;
  year1DepPct: number;
  manualResaleValue: number;
  baselineAnnualKm?: number;
  mileagePenaltyPctPer1000Km?: number;
  annualDistance: number;
  distanceUnit: DistanceUnit;
  fuelEconomy: number;
  fuelEconomyUnit: FuelEconomyUnit;
  fuelPricePerUnit: number;
  fuelPriceUnit: VolumeUnit;
  evKwhPer100Km: number;
  electricityRatePerKwh: number;
  evChargingEfficiencyPct: number;
  annualInsurance: number;
  annualMaintenanceBase: number;
  maintEscalationPctPerYr: number;
  outOfWarrantyMaintBump: number;
  annualRegTax: number;
  annualParkingTolls: number;
  includeOpportunityCost: boolean;
  opportunityRatePct: number;
}

export interface CarTcoYearRow {
  year: number;
  endingValue: number;
  annualDepreciation: number;
  cumulativeDepreciation: number;
  fuelOrEnergyCost: number;
  maintenanceCost: number;
  insuranceAndFeesCost: number;
  loanPaymentOutflow: number;
  loanInterestPortion: number;
  opportunityCost: number;
  annualCashOutflow: number;
  cumulativeNetTco: number;
}

export interface CarTcoResult {
  valid: boolean;
  purchasePrice: number;
  salesTaxAmount: number;
  feesAmount: number;
  incentiveApplied: number;
  netPurchaseOutlay: number;
  downAndTradeIn: number;
  loanPrincipal: number;
  monthlyLoanPayment: number;
  loanInterestTotalHorizon: number;
  loanInterestFullTerm: number;
  endingResaleValue: number;
  totalDepreciation: number;
  annualDistanceKm: number;
  annualDistanceMiles: number;
  annualFuelOrEnergyBase: number;
  totalEnergyFuelCost: number;
  totalMaintenanceCost: number;
  totalInsuranceRegParking: number;
  totalOpportunityCost: number;
  totalTrueOwnershipCost: number;
  monthlyOwnershipCost: number;
  annualOwnershipCost: number;
  costPerKm: number;
  costPerMile: number;
  yearlyRows: CarTcoYearRow[];
}

export interface CarComparisonResult {
  carA: CarTcoResult;
  carB: CarTcoResult;
  cheaperVehicle: "A" | "B" | "tie";
  netSavings: number;
  monthlySavings: number;
  costPerKmDelta: number;
  breakEvenYear: number | null;
  yearlyCumulativeComparison: Array<{
    year: number;
    netTcoA: number;
    netTcoB: number;
    differenceAminusB: number;
  }>;
}

export interface KeepOrSellInput {
  currentCarMarketValue: number;
  annualRepairEstimate: number;
  annualDepreciationNextYr: number;
  annualRunningCostsExisting: number;
  replacementAnnualTco: number;
}

export interface KeepOrSellResult {
  keepAnnualCost: number;
  replaceAnnualCost: number;
  annualSavingsByKeeping: number;
  recommendation: "keep" | "replace" | "close";
}

function roundCents(n: number): number {
  return Math.round(n * 100) / 100;
}

function clamp(n: number, min: number, max: number): number {
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}

export function calculateCarTco(input: CarTcoVehicleInput): CarTcoResult {
  const price = Math.max(0, Number.isFinite(input.purchasePrice) ? input.purchasePrice : 0);
  const horizon = Math.round(clamp(input.horizonYears, 1, 15));
  const taxPct = clamp(input.salesTaxPct, 0, 40);
  const fees = Math.max(0, Number.isFinite(input.feesAmount) ? input.feesAmount : 0);
  const incentive = input.enableIncentive ? Math.max(0, Math.min(price, input.incentiveAmount || 0)) : 0;

  const downAndTrade = Math.min(
    price,
    Math.max(0, (input.downPayment || 0) + (input.tradeInValue || 0))
  );

  // Reuses shared Auto Loan calculation so principal, monthly P&I, and interest match auto-loan-payment
  const loanSummary =
    input.financingMode === "financed"
      ? calculateAutoLoanSummary({
          vehiclePrice: price,
          downPaymentAndTradeIn: downAndTrade,
          salesTaxPct: taxPct,
          feesRolledIn: fees - incentive,
          aprPct: input.loanAprPct,
          termMonths: input.loanTermMonths,
        })
      : {
          principal: 0,
          salesTaxAmount: roundCents(price * (taxPct / 100)),
          monthlyPayment: 0,
          totalPaid: 0,
          totalInterest: 0,
          totalOutlayWithDown: roundCents(Math.max(0, price + price * (taxPct / 100) + fees - incentive)),
          yearlySlices: [],
        };

  const taxAmt = loanSummary.salesTaxAmount;
  const effectiveAcquisitionBasis = Math.max(0, price + taxAmt + fees - incentive);

  // Annual distance & Energy/Fuel cost using unitConstants & fuelMath
  const rawDist = Math.max(0, Number.isFinite(input.annualDistance) ? input.annualDistance : 0);
  const annualDistanceKm = distanceToKm(rawDist, input.distanceUnit);
  const annualDistanceMiles = kmToMiles(annualDistanceKm);

  let annualFuelOrEnergyBase = 0;
  if (input.powertrain === "ev") {
    const ev = calculateEvCommuteCost({
      yearlyDistanceKm: annualDistanceKm,
      kwhPer100Km: Math.max(0, input.evKwhPer100Km || 0),
      ratePerKwh: Math.max(0, input.electricityRatePerKwh || 0),
      chargingEfficiencyPct: input.evChargingEfficiencyPct || 90,
    });
    annualFuelOrEnergyBase = ev.yearlyCost;
  } else {
    const lPer100 = fuelEconomyToLPer100Km(input.fuelEconomy, input.fuelEconomyUnit) ?? 0;
    const pricePerL = pricePerUnitToPerLiter(
      Math.max(0, input.fuelPricePerUnit || 0),
      input.fuelPriceUnit
    );
    annualFuelOrEnergyBase = ((annualDistanceKm * lPer100) / 100) * pricePerL;
  }
  annualFuelOrEnergyBase = roundCents(annualFuelOrEnergyBase);

  // Mileage-based depreciation adjustment relative to standard baseline (e.g. 15,000 km/yr)
  const baselineKm = input.baselineAnnualKm ?? 15000;
  const penaltyPer1000 = clamp(input.mileagePenaltyPctPer1000Km ?? 0.25, 0, 2);
  const excessKm = Math.max(0, annualDistanceKm - baselineKm);
  const extraAnnualKmPenaltyPct = (excessKm / 1000) * penaltyPer1000;

  const baseDepRate = clamp((input.annualDepPct + extraAnnualKmPenaltyPct) / 100, 0, 0.75);
  const yr1DepRate = input.useSteeperYear1
    ? clamp((input.year1DepPct + extraAnnualKmPenaltyPct) / 100, 0, 0.75)
    : baseDepRate;

  const oppRate = input.includeOpportunityCost ? clamp(input.opportunityRatePct, 0, 20) / 100 : 0;

  let prevValue = price;
  let totalMaintenance = 0;
  let totalFuel = 0;
  let totalInsRegPark = 0;
  let totalLoanInterestHorizon = 0;
  let totalOpportunityCost = 0;
  let cumDep = 0;
  let cumCashOutflow = input.financingMode === "cash" ? effectiveAcquisitionBasis : downAndTrade;

  const yearlyRows: CarTcoYearRow[] = [];

  for (let yr = 1; yr <= horizon; yr++) {
    let endingVal = prevValue;
    if (input.curveMethod === "declining") {
      const r = yr === 1 ? yr1DepRate : baseDepRate;
      endingVal = prevValue * (1 - r);
    } else if (input.curveMethod === "straightLine") {
      const targetResidual = Math.max(0, Math.min(price, input.manualResaleValue));
      const annualDrop = (price - targetResidual) / horizon;
      endingVal = Math.max(0, price - annualDrop * yr);
    } else {
      const targetResidual = Math.max(0, Math.min(price, input.manualResaleValue));
      const annualDrop = (price - targetResidual) / horizon;
      endingVal = Math.max(0, price - annualDrop * yr);
    }
    endingVal = roundCents(endingVal);
    const annDep = roundCents(Math.max(0, prevValue - endingVal));
    cumDep = roundCents(cumDep + annDep);

    const maintEsc = clamp(input.maintEscalationPctPerYr, 0, 30) / 100;
    const warrantyBump = yr >= 4 ? Math.max(0, input.outOfWarrantyMaintBump || 0) : 0;
    const yrMaint = roundCents(
      Math.max(0, input.annualMaintenanceBase || 0) * Math.pow(1 + maintEsc, yr - 1) + warrantyBump
    );

    const yrInsFees = roundCents(
      Math.max(0, input.annualInsurance || 0) +
        Math.max(0, input.annualRegTax || 0) +
        Math.max(0, input.annualParkingTolls || 0)
    );

    const loanSlice = loanSummary.yearlySlices.find((s) => s.year === yr);
    const yrLoanInt = loanSlice ? loanSlice.interestPaid : 0;
    const yrLoanPaymentOutflow = loanSlice
      ? roundCents(loanSlice.principalPaid + loanSlice.interestPaid)
      : 0;

    const yrOpp = roundCents(
      input.financingMode === "cash"
        ? effectiveAcquisitionBasis * oppRate
        : downAndTrade * oppRate
    );

    const yrCashOut = roundCents(
      annualFuelOrEnergyBase + yrMaint + yrInsFees + yrLoanPaymentOutflow + yrOpp
    );
    cumCashOutflow = roundCents(cumCashOutflow + yrCashOut);

    const remainingLoanBalAtYr = loanSlice
      ? loanSlice.endingBalance
      : yr > loanSummary.yearlySlices.length
        ? 0
        : loanSummary.principal;

    // True cumulative net TCO at year yr = cumulative cash outflow + remaining loan payoff - ending vehicle resale value
    const cumNetTco = roundCents(cumCashOutflow + remainingLoanBalAtYr - endingVal);

    totalFuel = roundCents(totalFuel + annualFuelOrEnergyBase);
    totalMaintenance = roundCents(totalMaintenance + yrMaint);
    totalInsRegPark = roundCents(totalInsRegPark + yrInsFees);
    totalLoanInterestHorizon = roundCents(totalLoanInterestHorizon + yrLoanInt);
    totalOpportunityCost = roundCents(totalOpportunityCost + yrOpp);
    prevValue = endingVal;

    yearlyRows.push({
      year: yr,
      endingValue: endingVal,
      annualDepreciation: annDep,
      cumulativeDepreciation: cumDep,
      fuelOrEnergyCost: annualFuelOrEnergyBase,
      maintenanceCost: yrMaint,
      insuranceAndFeesCost: yrInsFees,
      loanPaymentOutflow: yrLoanPaymentOutflow,
      loanInterestPortion: yrLoanInt,
      opportunityCost: yrOpp,
      annualCashOutflow: yrCashOut,
      cumulativeNetTco: cumNetTco,
    });
  }

  const finalRow = yearlyRows[yearlyRows.length - 1];
  const endingResaleValue = finalRow ? finalRow.endingValue : price;
  const totalDepreciation = roundCents(Math.max(0, price - endingResaleValue));

  // Total True Ownership Cost over horizon =
  // Depreciation + Purchase Taxes/Fees - Incentive + Loan Interest Paid (horizon) + Fuel/Energy + Maintenance + Insurance/Reg/Parking + Opportunity Cost
  const totalTrueOwnershipCost = roundCents(
    totalDepreciation +
      taxAmt +
      fees -
      incentive +
      totalLoanInterestHorizon +
      totalFuel +
      totalMaintenance +
      totalInsRegPark +
      totalOpportunityCost
  );

  const totalDistanceKm = annualDistanceKm * horizon;
  const totalDistanceMiles = annualDistanceMiles * horizon;

  return {
    valid: price > 0,
    purchasePrice: roundCents(price),
    salesTaxAmount: roundCents(taxAmt),
    feesAmount: roundCents(fees),
    incentiveApplied: roundCents(incentive),
    netPurchaseOutlay: roundCents(effectiveAcquisitionBasis),
    downAndTradeIn: roundCents(downAndTrade),
    loanPrincipal: loanSummary.principal,
    monthlyLoanPayment: loanSummary.monthlyPayment,
    loanInterestTotalHorizon: totalLoanInterestHorizon,
    loanInterestFullTerm: loanSummary.totalInterest,
    endingResaleValue,
    totalDepreciation,
    annualDistanceKm: roundCents(annualDistanceKm),
    annualDistanceMiles: roundCents(annualDistanceMiles),
    annualFuelOrEnergyBase,
    totalEnergyFuelCost: totalFuel,
    totalMaintenanceCost: totalMaintenance,
    totalInsuranceRegParking: totalInsRegPark,
    totalOpportunityCost,
    totalTrueOwnershipCost,
    monthlyOwnershipCost: roundCents(totalTrueOwnershipCost / (horizon * 12)),
    annualOwnershipCost: roundCents(totalTrueOwnershipCost / horizon),
    costPerKm: totalDistanceKm > 0 ? Math.round((totalTrueOwnershipCost / totalDistanceKm) * 1000) / 1000 : 0,
    costPerMile: totalDistanceMiles > 0 ? Math.round((totalTrueOwnershipCost / totalDistanceMiles) * 1000) / 1000 : 0,
    yearlyRows,
  };
}

export function compareTwoVehiclesTco(
  inputA: CarTcoVehicleInput,
  inputB: CarTcoVehicleInput
): CarComparisonResult {
  const carA = calculateCarTco(inputA);
  const carB = calculateCarTco(inputB);

  const len = Math.min(carA.yearlyRows.length, carB.yearlyRows.length);
  const yearlyCumulativeComparison = [];
  let breakEvenYear: number | null = null;

  for (let i = 0; i < len; i++) {
    const rowA = carA.yearlyRows[i];
    const rowB = carB.yearlyRows[i];
    const diff = roundCents(rowA.cumulativeNetTco - rowB.cumulativeNetTco);
    yearlyCumulativeComparison.push({
      year: rowA.year,
      netTcoA: rowA.cumulativeNetTco,
      netTcoB: rowB.cumulativeNetTco,
      differenceAminusB: diff,
    });

    if (i > 0 && breakEvenYear === null) {
      const prevDiff = yearlyCumulativeComparison[i - 1].differenceAminusB;
      if ((prevDiff > 0 && diff <= 0) || (prevDiff < 0 && diff >= 0)) {
        breakEvenYear = rowA.year;
      }
    }
  }

  const diffTotal = roundCents(carA.totalTrueOwnershipCost - carB.totalTrueOwnershipCost);
  const cheaperVehicle: "A" | "B" | "tie" =
    Math.abs(diffTotal) < 50 ? "tie" : diffTotal < 0 ? "A" : "B";

  return {
    carA,
    carB,
    cheaperVehicle,
    netSavings: Math.abs(diffTotal),
    monthlySavings: roundCents(Math.abs(carA.monthlyOwnershipCost - carB.monthlyOwnershipCost)),
    costPerKmDelta: Math.round((carA.costPerKm - carB.costPerKm) * 1000) / 1000,
    breakEvenYear,
    yearlyCumulativeComparison,
  };
}

export function evaluateKeepOrSell(input: KeepOrSellInput): KeepOrSellResult {
  const keepAnnual = roundCents(
    Math.max(0, input.annualRepairEstimate) +
      Math.max(0, input.annualDepreciationNextYr) +
      Math.max(0, input.annualRunningCostsExisting)
  );
  const replaceAnnual = roundCents(Math.max(0, input.replacementAnnualTco));
  const savings = roundCents(replaceAnnual - keepAnnual);
  const recommendation: KeepOrSellResult["recommendation"] =
    Math.abs(savings) < 250 ? "close" : savings > 0 ? "keep" : "replace";
  return {
    keepAnnualCost: keepAnnual,
    replaceAnnualCost: replaceAnnual,
    annualSavingsByKeeping: savings,
    recommendation,
  };
}
