import type { FreelanceInput } from "./types";
import { computeTimeAllocation } from "./time";

export interface ValidationIssue {
  field?: keyof FreelanceInput;
  code: string;
  params?: Record<string, string | number>;
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
}

export function validateFreelanceInput(input: FreelanceInput): ValidationResult {
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];

  // 1. Time bounds
  if (input.hoursPerWeek < 1 || input.hoursPerWeek > 80) {
    errors.push({
      field: "hoursPerWeek",
      code: "hoursPerWeekOutOfRange",
      params: { min: 1, max: 80 },
    });
  }

  if (input.daysPerWeek < 1 || input.daysPerWeek > 7) {
    errors.push({
      field: "daysPerWeek",
      code: "daysPerWeekOutOfRange",
      params: { min: 1, max: 7 },
    });
  }

  const time = computeTimeAllocation(input);
  if (time.billableHours < 1) {
    errors.push({
      field: "nonBillablePct",
      code: "insufficientBillableHours",
      params: { billableHours: time.billableHours.toFixed(1) },
    });
  }

  // 2. Percentages 0-100
  const pctFields: (keyof FreelanceInput)[] = [
    "nonBillablePct",
    "retirementPct",
    "benchBufferPct",
    "incomeTaxEffectivePct",
    "seTaxEffectivePct",
    "platformFeePct",
    "badDebtPct",
    "vatRatePct",
    "scopeBufferPct",
    "rushPct",
    "retainerDiscountPct",
    "projectRiskPct",
    "unbilledOverrunPct",
  ];

  for (const f of pctFields) {
    const val = Number(input[f]);
    if (val < 0 || val > 100) {
      errors.push({
        field: f,
        code: "percentageOutOfRange",
        params: { field: f },
      });
    }
  }

  // 3. Fee + Bad Debt sum < 100%
  if (input.platformFeePct + input.badDebtPct >= 100) {
    errors.push({
      field: "platformFeePct",
      code: "feesExceedHundred",
      params: { total: input.platformFeePct + input.badDebtPct },
    });
  }

  // 4. Warnings
  const utilization = time.utilizationPct / 100;
  if (utilization < 0.55) {
    warnings.push({
      field: "nonBillablePct",
      code: "utilizationLowWarning",
      params: { utilization: Math.round(time.utilizationPct) },
    });
  } else if (utilization > 0.85) {
    warnings.push({
      field: "nonBillablePct",
      code: "utilizationHighWarning",
      params: { utilization: Math.round(time.utilizationPct) },
    });
  }

  if (input.platformFeePct > 15) {
    warnings.push({
      field: "platformFeePct",
      code: "platformFeeHighWarning",
      params: { fee: input.platformFeePct },
    });
  }

  if (input.retirementPct < 5) {
    warnings.push({
      field: "retirementPct",
      code: "retirementLowWarning",
      params: { retirement: input.retirementPct },
    });
  }

  if (input.vacationWeeks < 2) {
    warnings.push({
      field: "vacationWeeks",
      code: "vacationLowWarning",
      params: { weeks: input.vacationWeeks },
    });
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}
