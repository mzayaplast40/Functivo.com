import type { LoanInput, PrepayConfig } from "./types";
import { roundMinor, toMinor } from "./money";

export function computePrepayPenaltyMinor(
  prepay: PrepayConfig,
  prepaidMinor: number,
  openingBalanceMinor: number,
  monthlyRateDecimal: number,
  penaltyFreeUsedThisYearMinor: number,
  originalPrincipalMinor: number,
  roundingMode: "HALF_UP" | "HALF_EVEN"
): { penaltyMinor: number; nextPenaltyFreeUsedMinor: number } {
  if (prepay.penaltyType === "NONE" || prepay.penaltyValue <= 0 || prepaidMinor <= 0) {
    return { penaltyMinor: 0, nextPenaltyFreeUsedMinor: penaltyFreeUsedThisYearMinor };
  }
  const annualAllowanceMinor = roundMinor(
    (originalPrincipalMinor * Math.max(0, prepay.penaltyFreeAnnualPct)) / 100,
    roundingMode
  );
  const remainingAllowance = Math.max(0, annualAllowanceMinor - penaltyFreeUsedThisYearMinor);
  const penalizedMinor = Math.max(0, prepaidMinor - remainingAllowance);
  const nextUsed = penaltyFreeUsedThisYearMinor + Math.min(prepaidMinor, remainingAllowance);

  if (penalizedMinor <= 0) {
    return { penaltyMinor: 0, nextPenaltyFreeUsedMinor: nextUsed };
  }
  if (prepay.penaltyType === "PERCENT_OF_PREPAID") {
    return {
      penaltyMinor: roundMinor((penalizedMinor * prepay.penaltyValue) / 100, roundingMode),
      nextPenaltyFreeUsedMinor: nextUsed,
    };
  }
  // MONTHS_OF_INTEREST
  const base = Math.min(penalizedMinor, openingBalanceMinor);
  return {
    penaltyMinor: roundMinor(base * monthlyRateDecimal * prepay.penaltyValue, roundingMode),
    nextPenaltyFreeUsedMinor: nextUsed,
  };
}

export function stripPrepayments(input: LoanInput): LoanInput {
  return {
    ...input,
    frequency: input.frequency === "MONTHLY" ? "MONTHLY" : "MONTHLY",
    prepay: {
      ...input.prepay,
      extraMonthlyAmount: 0,
      annualLumpAmount: 0,
      oneTimeLumps: [],
      mode: "TERM_REDUCTION",
      recastFee: 0,
      biweeklyFee: 0,
      penaltyType: "NONE",
      penaltyValue: 0,
    },
  };
}

export function hasAnyPrepayment(input: LoanInput): boolean {
  const p = input.prepay;
  return (
    input.frequency !== "MONTHLY" ||
    p.extraMonthlyAmount > 0 ||
    p.annualLumpAmount > 0 ||
    p.oneTimeLumps.some((l) => l.amount > 0)
  );
}

export function getFeeTotalForBiweekly(input: LoanInput): number {
  return toMinor(Math.max(0, input.prepay.biweeklyFee || 0), input.currency, input.roundingMode);
}
