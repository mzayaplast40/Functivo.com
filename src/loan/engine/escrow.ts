import type {
  AprJurisdiction,
  EscrowConfig,
  FeeItem,
  LoanInput,
  ResolvedFees,
} from "./types";
import { roundMinor, toMinor } from "./money";

export function applyAprJurisdictionDefaults(
  fees: FeeItem[],
  jurisdiction: AprJurisdiction
): FeeItem[] {
  if (jurisdiction === "CUSTOM") return fees;
  return fees.map((f) => {
    const lower = f.label.toLowerCase();
    if (jurisdiction === "EU_ANNEX") {
      // EU CCD/MCD includes nearly all mandatory costs required to obtain the loan
      return { ...f, includeInApr: true };
    }
    // US_REG_Z: finance charges included; pure optional appraisal/third-party may be excluded
    const isLikelyThirdParty =
      lower.includes("appraisal") || lower.includes("title") || lower.includes("inspection");
    return {
      ...f,
      includeInApr: !isLikelyThirdParty || f.treatment !== "UPFRONT",
    };
  });
}

export function resolveFees(input: LoanInput): ResolvedFees {
  const principalMinor = Math.max(0, toMinor(input.principal, input.currency, input.roundingMode));
  const items = input.fees.map((f) => {
    const val = Math.max(0, Number.isFinite(f.value) ? f.value : 0);
    const amountMinor =
      f.mode === "PERCENT"
        ? roundMinor((principalMinor * val) / 100, input.roundingMode)
        : toMinor(val, input.currency, input.roundingMode);
    return { ...f, amountMinor };
  });

  let upfrontMinor = 0;
  let financedMinor = 0;
  let deductedMinor = 0;
  let aprIncludedUpfrontMinor = 0;
  let aprIncludedDeductedMinor = 0;
  let aprIncludedFinancedMinor = 0;
  let pointsMinor = 0;

  for (const item of items) {
    if (item.isPoints) pointsMinor += item.amountMinor;
    if (item.treatment === "UPFRONT") {
      upfrontMinor += item.amountMinor;
      if (item.includeInApr) aprIncludedUpfrontMinor += item.amountMinor;
    } else if (item.treatment === "FINANCED") {
      financedMinor += item.amountMinor;
      if (item.includeInApr) aprIncludedFinancedMinor += item.amountMinor;
    } else {
      deductedMinor += item.amountMinor;
      if (item.includeInApr) aprIncludedDeductedMinor += item.amountMinor;
    }
  }

  return {
    items,
    upfrontMinor,
    financedMinor,
    deductedMinor,
    totalFeesMinor: upfrontMinor + financedMinor + deductedMinor,
    aprIncludedUpfrontMinor,
    aprIncludedDeductedMinor,
    aprIncludedFinancedMinor,
    pointsMinor,
  };
}

export interface PeriodEscrowResult {
  taxMinor: number;
  insuranceMinor: number;
  hoaMinor: number;
  pmiMinor: number;
  pmiActive: boolean;
}

export function computePeriodEscrow(
  escrow: EscrowConfig,
  originalPrincipalMinor: number,
  currentBalanceMinor: number,
  currency: string,
  roundingMode: "HALF_UP" | "HALF_EVEN",
  periodIndex: number, // 1-based
  periodsPerYear: number
): PeriodEscrowResult {
  const loanYearIndex = Math.floor((periodIndex - 1) / periodsPerYear); // 0 for year 1
  const escFactor = Math.pow(1 + Math.max(0, escrow.taxInsuranceEscalationPct) / 100, loanYearIndex);

  const propValMinor = Math.max(0, toMinor(escrow.propertyValue, currency, roundingMode));
  const annualTaxMinor =
    escrow.propertyTaxMode === "PERCENT"
      ? roundMinor((propValMinor * Math.max(0, escrow.propertyTaxValue)) / 100, roundingMode)
      : toMinor(Math.max(0, escrow.propertyTaxValue), currency, roundingMode);
  const annualInsMinor = toMinor(Math.max(0, escrow.insuranceAnnual), currency, roundingMode);
  const monthlyHoaMinor = toMinor(Math.max(0, escrow.hoaMonthly), currency, roundingMode);

  const taxMinor = roundMinor((annualTaxMinor * escFactor) / periodsPerYear, roundingMode);
  const insuranceMinor = roundMinor((annualInsMinor * escFactor) / periodsPerYear, roundingMode);
  const hoaMinor = roundMinor((monthlyHoaMinor * 12) / periodsPerYear, roundingMode);

  let pmiMinor = 0;
  let pmiActive = false;
  if (escrow.pmiAnnualPct > 0 && propValMinor > 0 && currentBalanceMinor > 0) {
    const ltvPct = (currentBalanceMinor / propValMinor) * 100;
    const dropThreshold = Math.max(0, Math.min(100, escrow.pmiDropLtvPct || 80));
    if (ltvPct > dropThreshold) {
      pmiActive = true;
      pmiMinor = roundMinor(
        (originalPrincipalMinor * (escrow.pmiAnnualPct / 100)) / periodsPerYear,
        roundingMode
      );
    }
  }

  return { taxMinor, insuranceMinor, hoaMinor, pmiMinor, pmiActive };
}
