import { getRealReturn, type ContributionTiming, type FireInput } from "./types";
import {
  calculateFireNumbers,
  getAnnualOffsetsAtAge,
  getAnnualSpendingAtAge,
} from "./fireNumbers";

/**
 * Deterministic projection engine with closed-form oracles (for testing)
 * and unified month/year simulation loop.
 */

export function monthlyRateFromAnnual(annualRealRate: number): number {
  return Math.pow(Math.max(1e-9, 1 + annualRealRate), 1 / 12) - 1;
}

/**
 * Closed-form FV for constant monthly contribution C, real monthly rate r_m, n months.
 * Ordinary annuity (end of month) or annuity due (start of month).
 */
export function closedFormFutureValue(
  p0: number,
  monthlyContribution: number,
  annualRealRate: number,
  months: number,
  timing: ContributionTiming = "end"
): number {
  const n = Math.max(0, months);
  const rM = monthlyRateFromAnnual(annualRealRate);
  if (Math.abs(rM) < 1e-12) {
    return p0 + monthlyContribution * n;
  }
  const growth = Math.pow(1 + rM, n);
  let annuity = monthlyContribution * ((growth - 1) / rM);
  if (timing === "start") annuity *= 1 + rM;
  return p0 * growth + annuity;
}

/**
 * Closed-form months to reach target F with constant monthly contribution C.
 * Returns 0 if F <= P0, null if unreachable.
 */
export function closedFormMonthsToTarget(
  p0: number,
  monthlyContribution: number,
  annualRealRate: number,
  targetF: number,
  timing: ContributionTiming = "end"
): number | null {
  if (targetF <= p0) return 0;
  const rM = monthlyRateFromAnnual(annualRealRate);
  const cEff = timing === "start" ? monthlyContribution * (1 + rM) : monthlyContribution;
  if (Math.abs(rM) < 1e-12) {
    if (cEff <= 0) return null;
    return (targetF - p0) / cEff;
  }
  const denom = p0 * rM + cEff;
  const numer = targetF * rM + cEff;
  if (denom <= 0 || numer <= 0) return null;
  const ratio = numer / denom;
  if (ratio <= 0) return null;
  const months = Math.log(ratio) / Math.log(1 + rM);
  return Number.isFinite(months) && months >= 0 ? months : null;
}

export interface DeterministicYearRow {
  yearIndex: number;
  age: number;
  phase: "accumulation" | "retirement";
  contributions: number;
  growth: number;
  withdrawal: number;
  incomeOffsets: number;
  unfundedSpending: number;
  balanceReal: number;
  balanceNominal: number;
  savingsRatePct: number | null;
}

export interface DeterministicProjectionResult {
  rows: DeterministicYearRow[];
  fiAge: number | null;
  yearsToFi: number | null;
  balanceAtRetirementReal: number;
  balanceAtRetirementNominal: number;
  depletionAge: number | null; // null = never depleted before planningAge
  depletionYearIndex: number | null;
  lastDollarAge: number | null;
  totalShortfallYears: number;
  totalUnfundedSpending: number;
  finalBalanceReal: number;
  finalBalanceNominal: number;
}

export function runDeterministicProjection(input: FireInput): DeterministicProjectionResult {
  const fire = calculateFireNumbers(input);
  const rRealPre = getRealReturn(input, false);
  const rRealRet = getRealReturn(input, true);
  const rMPre = monthlyRateFromAnnual(rRealPre);
  const pi = input.inflationPct / 100;
  const g = input.contributionGrowthPct / 100;
  const taxDenom = Math.max(0.2, 1 - input.taxDragPct / 100);

  const startAge = Math.floor(input.currentAge);
  const retAge = Math.floor(input.retirementAge);
  const endAge = Math.max(startAge + 1, Math.floor(input.planningAge));

  let bal = Math.max(0, input.portfolio);
  let monthlyC = Math.max(0, input.monthlyContribution);
  let fiAge: number | null = bal >= fire.fireReal ? input.currentAge : null;
  let depletionAge: number | null = null;
  let depletionYearIndex: number | null = null;
  let lastDollarAge: number | null = null;
  let totalShortfallYears = 0;
  let totalUnfundedSpending = 0;
  let balanceAtRetirementReal = bal;

  const rows: DeterministicYearRow[] = [];

  for (let age = startAge; age <= endAge; age++) {
    const yearIndex = age - startAge;
    const inflFactor = Math.pow(1 + pi, yearIndex);

    if (age < retAge) {
      const startBal = bal;
      let yearContrib = 0;
      for (let m = 0; m < 12; m++) {
        yearContrib += monthlyC;
        if (input.contributionTiming === "start") {
          bal = (bal + monthlyC) * (1 + rMPre);
        } else {
          bal = bal * (1 + rMPre) + monthlyC;
        }
        if (fiAge === null && bal >= fire.fireReal) {
          fiAge = Number((age + (m + 1) / 12).toFixed(2));
        }
      }
      const growth = bal - startBal - yearContrib;
      rows.push({
        yearIndex,
        age,
        phase: "accumulation",
        contributions: yearContrib,
        growth,
        withdrawal: 0,
        incomeOffsets: 0,
        unfundedSpending: 0,
        balanceReal: bal,
        balanceNominal: bal * inflFactor,
        savingsRatePct: input.annualIncome > 0 ? (yearContrib / input.annualIncome) * 100 : null,
      });
      monthlyC *= 1 + g;
      if (age + 1 === retAge) {
        balanceAtRetirementReal = bal;
      }
    } else {
      if (age === retAge && yearIndex === 0) {
        balanceAtRetirementReal = bal;
      }
      const startBal = bal;
      const spend = getAnnualSpendingAtAge(input, age);
      const offsets = getAnnualOffsetsAtAge(input, age, true).total;
      const afterOffset = Math.max(0, spend - offsets);
      const needGross = afterOffset / taxDenom;

      let actualWithdrawal = 0;
      let unfunded = 0;
      let growth = 0;

      // Start-of-year withdrawal (conservative, matching PRD §3)
      if (bal <= 0) {
        actualWithdrawal = 0;
        unfunded = afterOffset;
        totalShortfallYears++;
        totalUnfundedSpending += unfunded;
      } else {
        bal -= needGross;
        if (bal <= 0) {
          const shortfallGross = Math.abs(bal);
          actualWithdrawal = startBal;
          unfunded = shortfallGross * taxDenom;
          bal = 0;
          if (depletionAge === null) {
            depletionAge = age + (needGross > 0 ? startBal / needGross : 0);
            depletionYearIndex = yearIndex + 1;
            lastDollarAge = age;
          }
          totalShortfallYears++;
          totalUnfundedSpending += unfunded;
        } else {
          actualWithdrawal = needGross;
          const postDraw = bal;
          bal *= 1 + rRealRet;
          growth = bal - postDraw;
        }
      }

      if (fiAge === null && bal >= fire.fireReal) {
        fiAge = age;
      }

      rows.push({
        yearIndex,
        age,
        phase: "retirement",
        contributions: 0,
        growth,
        withdrawal: actualWithdrawal,
        incomeOffsets: offsets,
        unfundedSpending: unfunded,
        balanceReal: bal,
        balanceNominal: bal * inflFactor,
        savingsRatePct: null,
      });
    }
  }

  const lastRow = rows[rows.length - 1];
  const yearsToFi = fiAge !== null ? Math.max(0, fiAge - input.currentAge) : null;

  return {
    rows,
    fiAge,
    yearsToFi,
    balanceAtRetirementReal,
    balanceAtRetirementNominal: balanceAtRetirementReal * Math.pow(1 + pi, Math.max(0, retAge - startAge)),
    depletionAge,
    depletionYearIndex,
    lastDollarAge,
    totalShortfallYears,
    totalUnfundedSpending,
    finalBalanceReal: lastRow ? lastRow.balanceReal : 0,
    finalBalanceNominal: lastRow ? lastRow.balanceNominal : 0,
  };
}
