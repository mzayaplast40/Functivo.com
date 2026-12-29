import {
  computeProgressiveTax,
  type TaxCountryCode,
} from "@/lib/viral/taxBracketsConfig";

export type SalaryPeriod =
  | "hourly"
  | "daily"
  | "weekly"
  | "biweekly"
  | "semiMonthly"
  | "monthly"
  | "yearly";

export type SalaryOutputPeriod = SalaryPeriod | "quarter";

export type SalaryErrorKey =
  | "invalidAmount"
  | "invalidHours"
  | "invalidWeeks"
  | "invalidTax";

export interface SalaryInputs {
  amount: number;
  period: SalaryPeriod;
  hoursPerWeek: number;
  daysPerWeek: number;
  paidWeeksPerYear: number;
  unpaidVacationWeeks: number;
  unpaidHolidaysDays: number;
  overtimeHoursPerWeek: number;
  overtimeMultiplier: number;
  unpaidExtraHoursPerWeek: number;
  commuteHoursPerWeek: number;
  taxMode: "simple" | "country";
  countryCode: TaxCountryCode;
  customTaxPct: number;
  usStateTaxPct: number;
}

export interface SalaryPeriodRow {
  period: SalaryOutputPeriod;
  gross: number;
  tax: number;
  net: number;
}

export interface SalarySuccessResult {
  valid: true;
  effectiveWeeks: number;
  annualBaseHours: number;
  annualOvertimeHours: number;
  annualTotalPaidHours: number;
  annualRealHours: number;
  baseHourlyGross: number;
  annualBaseGross: number;
  annualOvertimeGross: number;
  annualGrossTotal: number;
  annualIncomeTax: number;
  annualSocialTax: number;
  annualStateTax: number;
  annualTotalTax: number;
  annualNetTotal: number;
  effectiveTaxRatePct: number;
  realHourlyGross: number;
  realHourlyNet: number;
  taxYear: string;
  periods: SalaryPeriodRow[];
}

export interface SalaryErrorResult {
  valid: false;
  error: SalaryErrorKey;
}

export type SalaryResult = SalarySuccessResult | SalaryErrorResult;

export const QUICK_SALARY_STEPS = [
  30000, 40000, 50000, 60000, 75000, 90000, 100000, 120000, 150000, 200000,
] as const;

export function computeSalaryBreakdown(inputs: SalaryInputs): SalaryResult {
  const {
    amount,
    period,
    hoursPerWeek,
    daysPerWeek,
    paidWeeksPerYear,
    unpaidVacationWeeks,
    unpaidHolidaysDays,
    overtimeHoursPerWeek,
    overtimeMultiplier,
    unpaidExtraHoursPerWeek,
    commuteHoursPerWeek,
    taxMode,
    countryCode,
    customTaxPct,
    usStateTaxPct,
  } = inputs;

  if (!Number.isFinite(amount) || amount < 0) {
    return { valid: false, error: "invalidAmount" };
  }
  if (!Number.isFinite(hoursPerWeek) || hoursPerWeek < 1 || hoursPerWeek > 168) {
    return { valid: false, error: "invalidHours" };
  }
  if (!Number.isFinite(paidWeeksPerYear) || paidWeeksPerYear < 1 || paidWeeksPerYear > 52) {
    return { valid: false, error: "invalidWeeks" };
  }
  if (!Number.isFinite(customTaxPct) || customTaxPct < 0 || customTaxPct > 100) {
    return { valid: false, error: "invalidTax" };
  }

  const safeDays = Math.min(7, Math.max(1, Number.isFinite(daysPerWeek) ? daysPerWeek : 5));
  const holidayWeeks = Math.max(0, Number.isFinite(unpaidHolidaysDays) ? unpaidHolidaysDays : 0) / safeDays;
  const unpaidVac = Math.max(0, Number.isFinite(unpaidVacationWeeks) ? unpaidVacationWeeks : 0);

  // Effective working weeks for hourly/daily/weekly/overtime math
  const effectiveWeeks = Math.max(1, paidWeeksPerYear - unpaidVac - holidayWeeks);
  const annualBaseHours = hoursPerWeek * effectiveWeeks;

  // Convert input pay amount into base annual gross BEFORE overtime
  let annualBaseGross = 0;
  switch (period) {
    case "hourly":
      annualBaseGross = amount * annualBaseHours;
      break;
    case "daily":
      annualBaseGross = amount * safeDays * effectiveWeeks;
      break;
    case "weekly":
      annualBaseGross = amount * effectiveWeeks;
      break;
    case "biweekly":
      annualBaseGross = amount * 26;
      break;
    case "semiMonthly":
      annualBaseGross = amount * 24;
      break;
    case "monthly":
      annualBaseGross = amount * 12;
      break;
    case "yearly":
      annualBaseGross = amount;
      break;
  }

  const baseHourlyGross = annualBaseHours > 0 ? annualBaseGross / annualBaseHours : 0;

  const safeOtHrs = Math.max(0, Number.isFinite(overtimeHoursPerWeek) ? overtimeHoursPerWeek : 0);
  const safeOtMult = Math.max(1, Number.isFinite(overtimeMultiplier) ? overtimeMultiplier : 1.5);
  const annualOvertimeHours = safeOtHrs * effectiveWeeks;
  const annualOvertimeGross = safeOtHrs * baseHourlyGross * safeOtMult * effectiveWeeks;

  const annualGrossTotal = annualBaseGross + annualOvertimeGross;
  const annualTotalPaidHours = annualBaseHours + annualOvertimeHours;

  const taxResult =
    taxMode === "country"
      ? computeProgressiveTax(annualGrossTotal, countryCode, customTaxPct, usStateTaxPct)
      : computeProgressiveTax(annualGrossTotal, "custom", customTaxPct, 0);

  const annualNetTotal = taxResult.netAnnual;
  const annualTotalTax = taxResult.totalTax;
  const netRatio = annualGrossTotal > 0 ? annualNetTotal / annualGrossTotal : 0;

  const unpaidExtraAnnual =
    Math.max(0, Number.isFinite(unpaidExtraHoursPerWeek) ? unpaidExtraHoursPerWeek : 0) *
    effectiveWeeks;
  const commuteAnnual =
    Math.max(0, Number.isFinite(commuteHoursPerWeek) ? commuteHoursPerWeek : 0) *
    effectiveWeeks;
  const annualRealHours = Math.max(1, annualTotalPaidHours + unpaidExtraAnnual + commuteAnnual);

  const realHourlyGross = annualGrossTotal / annualRealHours;
  const realHourlyNet = annualNetTotal / annualRealHours;

  const hourlyGrossDisplay =
    annualTotalPaidHours > 0 ? annualGrossTotal / annualTotalPaidHours : 0;
  const weeklyGross = annualGrossTotal / effectiveWeeks;
  const dailyGross = weeklyGross / safeDays;
  const biweeklyGross = annualGrossTotal / 26;
  const semiMonthlyGross = annualGrossTotal / 24;
  const monthlyGross = annualGrossTotal / 12;
  const quarterGross = annualGrossTotal / 4;

  const makeRow = (p: SalaryOutputPeriod, gross: number): SalaryPeriodRow => {
    const net = gross * netRatio;
    return { period: p, gross, tax: gross - net, net };
  };

  const periods: SalaryPeriodRow[] = [
    makeRow("hourly", hourlyGrossDisplay),
    makeRow("daily", dailyGross),
    makeRow("weekly", weeklyGross),
    makeRow("biweekly", biweeklyGross),
    makeRow("semiMonthly", semiMonthlyGross),
    makeRow("monthly", monthlyGross),
    makeRow("quarter", quarterGross),
    makeRow("yearly", annualGrossTotal),
  ];

  return {
    valid: true,
    effectiveWeeks,
    annualBaseHours,
    annualOvertimeHours,
    annualTotalPaidHours,
    annualRealHours,
    baseHourlyGross,
    annualBaseGross,
    annualOvertimeGross,
    annualGrossTotal,
    annualIncomeTax: taxResult.incomeTax,
    annualSocialTax: taxResult.socialTax,
    annualStateTax: taxResult.stateTax,
    annualTotalTax,
    annualNetTotal,
    effectiveTaxRatePct: taxResult.effectiveTaxRatePct,
    realHourlyGross,
    realHourlyNet,
    taxYear: taxResult.taxYear,
    periods,
  };
}
