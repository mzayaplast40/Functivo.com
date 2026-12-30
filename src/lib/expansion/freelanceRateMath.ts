/**
 * Pure TypeScript calculation engine for Freelance Hourly, Day & Project Rates.
 * Reuses Functivo's salaryMath utility for equivalent employee salary context.
 */
import { computeSalaryBreakdown } from "@/lib/viral/salaryMath";

export type OverheadTiming = "afterGrossUp" | "beforeGrossUp";
export type RateRoundingMode = "none" | "whole" | "five";
export type HoursDerivationMode = "directBillable" | "nonBillablePct";

export interface FreelanceRateInput {
  desiredNetAnnual: number;
  overheadAnnual: number;
  benefitsAnnual: number;
  taxRatePct: number; // 0..70
  profitBufferPct: number; // 0..100
  overheadTiming: OverheadTiming;
  hoursMode: HoursDerivationMode;
  billableHoursPerWeek: number; // 1..80
  totalHoursPerWeek: number; // 1..80
  nonBillablePct: number; // 0..85
  hoursPerDay: number; // 1..16
  vacationWeeks: number; // 0..26
  holidayDays: number; // 0..30
  sickDays: number; // 0..30
  roundingMode: RateRoundingMode;

  // Project pricing
  projectEstimatedHours: number;
  projectContingencyPct: number;
  projectRevisions: number;
  projectHoursPerRevision: number;
  projectRiskMultiplier: number;
  projectValuePremiumPct: number;
  projectDepositPct: number;
  projectActualHours: number;
}

export interface FreelanceRateResult {
  workingWeeks: number;
  annualBillableHours: number;
  preTaxIncomeNeeded: number;
  estimatedTaxes: number;
  requiredRevenueBeforeBuffer: number;
  requiredRevenue: number;
  otherTimingRevenue: number;
  overheadTimingDifference: number;
  bufferAmount: number;
  rawHourlyRate: number;
  hourlyRate: number;
  dayRate: number;
  weeklyRevenue: number;
  monthlyRevenue: number;
  monthlyRetainer: number;
  equivalentEmployeeAnnualGross: number;
  equivalentEmployeeNetEst: number;

  // Project quote
  totalProjectHours: number;
  projectFixedFee: number;
  projectDepositAmount: number;
  projectFinalBalance: number;
  effectiveHourlyRate: number;
  projectProfitability: "aboveTarget" | "onTarget" | "belowTarget";

  // Allocation segments
  allocation: {
    netIncome: number;
    taxes: number;
    overhead: number;
    benefits: number;
    profitBuffer: number;
  };
}

export interface SensitivityMatrix {
  hoursColumns: readonly number[];
  taxRows: readonly number[];
  rates: number[][]; // [taxIdx][hourIdx]
}

function clamp(v: number, min: number, max: number): number {
  if (!Number.isFinite(v)) return min;
  return Math.min(max, Math.max(min, v));
}

export function roundRateFloor(rate: number, mode: RateRoundingMode): number {
  if (!Number.isFinite(rate) || rate <= 0) return 0;
  if (mode === "whole") return Math.ceil(rate - 1e-9);
  if (mode === "five") return Math.ceil((rate - 1e-9) / 5) * 5;
  return rate;
}

/**
 * Simple additive self-check helper:
 * e.g. 90,000 net + 12,000 overhead + 18,000 benefits + 21,000 taxes = 141,000.
 */
export function calcAdditiveRequiredRevenue(
  net: number,
  overhead: number,
  benefits: number,
  taxes: number,
  profitBufferPct = 0
): number {
  const base = Math.max(0, net) + Math.max(0, overhead) + Math.max(0, benefits) + Math.max(0, taxes);
  return base * (1 + clamp(profitBufferPct, 0, 100) / 100);
}

/** Fixed-fee helper: hours * hourly * (1 + bufferPct/100). */
export function calcSimpleProjectFee(
  hours: number,
  hourlyRate: number,
  bufferPct: number
): number {
  return Math.max(0, hours) * Math.max(0, hourlyRate) * (1 + clamp(bufferPct, 0, 200) / 100);
}

export function calculateWorkingWeeks(
  vacationWeeks: number,
  holidayDays: number,
  sickDays: number
): number {
  const daysOffWeeks = (clamp(holidayDays, 0, 30) + clamp(sickDays, 0, 30)) / 5;
  return clamp(52 - clamp(vacationWeeks, 0, 26) - daysOffWeeks, 1, 52);
}

export function calculateFreelanceRate(input: FreelanceRateInput): FreelanceRateResult {
  const net = Math.max(0, clamp(input.desiredNetAnnual, 0, 1e8));
  const overhead = Math.max(0, clamp(input.overheadAnnual, 0, 1e8));
  const benefits = Math.max(0, clamp(input.benefitsAnnual, 0, 1e8));
  const taxRate = clamp(input.taxRatePct, 0, 70) / 100;
  const bufferRate = clamp(input.profitBufferPct, 0, 100) / 100;
  const hrsDay = clamp(input.hoursPerDay, 1, 16);

  const workingWeeks = calculateWorkingWeeks(
    input.vacationWeeks,
    input.holidayDays,
    input.sickDays
  );

  const annualBillableHours =
    input.hoursMode === "directBillable"
      ? Math.max(1, clamp(input.billableHoursPerWeek, 1, 80) * workingWeeks)
      : Math.max(
          1,
          clamp(input.totalHoursPerWeek, 1, 80) *
            workingWeeks *
            (1 - clamp(input.nonBillablePct, 0, 85) / 100)
        );

  const denom = Math.max(0.05, 1 - taxRate);

  const preTaxA = net / denom;
  const taxA = preTaxA - net;
  const beforeBufA = preTaxA + benefits + overhead;
  const revA = beforeBufA * (1 + bufferRate);

  const preTaxB = (net + overhead) / denom;
  const taxB = preTaxB - (net + overhead);
  const beforeBufB = preTaxB + benefits;
  const revB = beforeBufB * (1 + bufferRate);

  const isAfter = input.overheadTiming === "afterGrossUp";
  const preTaxIncomeNeeded = isAfter ? preTaxA : preTaxB;
  const estimatedTaxes = isAfter ? taxA : taxB;
  const requiredRevenueBeforeBuffer = isAfter ? beforeBufA : beforeBufB;
  const requiredRevenue = isAfter ? revA : revB;
  const otherTimingRevenue = isAfter ? revB : revA;
  const overheadTimingDifference = revB - revA;
  const bufferAmount = requiredRevenue - requiredRevenueBeforeBuffer;

  const rawHourlyRate = requiredRevenue / annualBillableHours;
  const hourlyRate = roundRateFloor(rawHourlyRate, input.roundingMode);
  const dayRate = hourlyRate * hrsDay;
  const weeklyRevenue = requiredRevenue / workingWeeks;
  const monthlyRevenue = requiredRevenue / 12;
  const monthlyRetainer = (annualBillableHours / 12) * hourlyRate;

  const equivalentEmployeeAnnualGross = hourlyRate * 2080;
  const salaryCheck = computeSalaryBreakdown({
    amount: hourlyRate,
    period: "hourly",
    hoursPerWeek: 40,
    daysPerWeek: 5,
    paidWeeksPerYear: 52,
    unpaidVacationWeeks: 0,
    unpaidHolidaysDays: 0,
    overtimeHoursPerWeek: 0,
    overtimeMultiplier: 1.5,
    unpaidExtraHoursPerWeek: 0,
    commuteHoursPerWeek: 0,
    taxMode: "simple",
    countryCode: "us",
    customTaxPct: input.taxRatePct,
    usStateTaxPct: 0,
  });
  const equivalentEmployeeNetEst = salaryCheck.valid
    ? salaryCheck.annualNetTotal
    : equivalentEmployeeAnnualGross * (1 - taxRate);

  const baseProjHours = Math.max(0, clamp(input.projectEstimatedHours, 0, 100000));
  const revHours =
    Math.max(0, clamp(input.projectRevisions, 0, 50)) *
    Math.max(0, clamp(input.projectHoursPerRevision, 0, 100));
  const totalProjectHours = baseProjHours + revHours;
  const contingencyMult = 1 + clamp(input.projectContingencyPct, 0, 200) / 100;
  const riskMult = clamp(input.projectRiskMultiplier, 0.5, 5);
  const valueMult = 1 + clamp(input.projectValuePremiumPct, 0, 300) / 100;
  const projectFixedFee = totalProjectHours * hourlyRate * contingencyMult * riskMult * valueMult;

  const depositShare = clamp(input.projectDepositPct, 0, 100) / 100;
  const projectDepositAmount = projectFixedFee * depositShare;
  const projectFinalBalance = projectFixedFee - projectDepositAmount;

  const actualHrs = Math.max(0.1, clamp(input.projectActualHours, 0.1, 100000));
  const effectiveHourlyRate = projectFixedFee / actualHrs;
  const projectProfitability: FreelanceRateResult["projectProfitability"] =
    effectiveHourlyRate >= hourlyRate * 1.05
      ? "aboveTarget"
      : effectiveHourlyRate >= hourlyRate * 0.95
      ? "onTarget"
      : "belowTarget";

  return {
    workingWeeks,
    annualBillableHours,
    preTaxIncomeNeeded,
    estimatedTaxes,
    requiredRevenueBeforeBuffer,
    requiredRevenue,
    otherTimingRevenue,
    overheadTimingDifference,
    bufferAmount,
    rawHourlyRate,
    hourlyRate,
    dayRate,
    weeklyRevenue,
    monthlyRevenue,
    monthlyRetainer,
    equivalentEmployeeAnnualGross,
    equivalentEmployeeNetEst,
    totalProjectHours,
    projectFixedFee,
    projectDepositAmount,
    projectFinalBalance,
    effectiveHourlyRate,
    projectProfitability,
    allocation: {
      netIncome: net,
      taxes: estimatedTaxes,
      overhead,
      benefits,
      profitBuffer: bufferAmount,
    },
  };
}

export function buildFreelanceSensitivityMatrix(
  input: FreelanceRateInput
): SensitivityMatrix {
  const hoursColumns = [800, 1000, 1200, 1400, 1600, 1800] as const;
  const taxRows = [10, 20, 25, 30, 40] as const;

  const rates = taxRows.map((taxPct) => {
    const res = calculateFreelanceRate({
      ...input,
      taxRatePct: taxPct,
      roundingMode: "none",
    });
    return hoursColumns.map((hrs) => res.requiredRevenue / hrs);
  });

  return { hoursColumns, taxRows, rates };
}
