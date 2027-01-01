import type { FireInput, WithdrawalStrategy } from "./types";

/**
 * Withdrawal strategy state & step logic for Monte Carlo decumulation.
 * Supports FIXED_REAL, PERCENT_OF_PORTFOLIO, GUARDRAILS (Guyton–Klinger), and FLOOR_CEILING.
 */

export interface WithdrawalState {
  initialWithdrawal: number; // W0 (real)
  initialRate: number; // w0 = W0 / balanceAtRetirement
  prevWithdrawal: number;
  prevRealReturn: number; // e.g., -0.05 or +0.08
}

export function initWithdrawalState(
  balanceAtRetirement: number,
  input: FireInput,
  baseAnnualSpending: number
): WithdrawalState {
  const swr = input.swrPct / 100;
  const w0 =
    input.strategy === "FIXED_REAL" && input.fixedTargetMode === "swr"
      ? Math.max(0, balanceAtRetirement * swr)
      : Math.max(0, baseAnnualSpending);
  const w0Rate = balanceAtRetirement > 0 ? w0 / balanceAtRetirement : swr;
  return {
    initialWithdrawal: w0,
    initialRate: Math.max(0.0001, w0Rate),
    prevWithdrawal: w0,
    prevRealReturn: 0.05,
  };
}

export interface StrategyStepResult {
  grossSpendTarget: number; // target portfolio-level spending before offsets (real)
  netPortfolioNeed: number; // after income offsets & tax drag
  unfundedSpending: number;
  newState: WithdrawalState;
}

export function computeStrategyWithdrawal(
  strategy: WithdrawalStrategy,
  balance: number,
  state: WithdrawalState,
  input: FireInput,
  scheduledSpending: number,
  incomeOffsets: number,
  taxDrag: number
): StrategyStepResult {
  let spend = Math.max(0, scheduledSpending);
  const nextState: WithdrawalState = { ...state };
  const safeTax = Math.max(0, Math.min(0.8, taxDrag));
  const denom = 1 - safeTax;

  if (strategy === "FIXED_REAL") {
    spend =
      input.fixedTargetMode === "swr"
        ? Math.max(0, state.initialWithdrawal)
        : Math.max(0, scheduledSpending);
  } else if (strategy === "PERCENT_OF_PORTFOLIO") {
    const p = input.percentOfPortfolioPct / 100;
    spend = Math.max(0, balance * p);
  } else if (strategy === "FLOOR_CEILING") {
    const p = input.percentOfPortfolioPct / 100;
    const raw = Math.max(0, balance * p);
    const lo = Math.max(0, input.floorAnnual);
    const hi = Math.max(lo, input.ceilingAnnual);
    spend = Math.max(lo, Math.min(hi, raw));
  } else if (strategy === "GUARDRAILS") {
    // Guyton–Klinger style guardrails (real terms):
    // Skip inflation step-up after negative real return year (reduce real withdrawal by inflation amount).
    let w = state.prevWithdrawal;
    if (state.prevRealReturn < 0) {
      const pi = Math.max(0, input.inflationPct / 100);
      w = w / (1 + pi);
    }
    const currentRate = balance > 0 ? w / balance : Infinity;
    const adj = input.guardrailsAdjustPct / 100;
    if (currentRate > state.initialRate * input.guardrailsUpperMult) {
      w = w * (1 - adj);
    } else if (currentRate < state.initialRate * input.guardrailsLowerMult) {
      w = w * (1 + adj);
    }
    const maxCutFloor = state.initialWithdrawal * (1 - input.guardrailsMaxCutPct / 100);
    w = Math.max(maxCutFloor, w);
    spend = Math.max(0, w);
    nextState.prevWithdrawal = spend;
  }

  const afterOffset = Math.max(0, spend - Math.max(0, incomeOffsets));
  const netPortfolioNeed = afterOffset / denom;
  const unfundedSpending =
    balance <= 0 ? afterOffset : netPortfolioNeed > balance ? (netPortfolioNeed - balance) * denom : 0;

  return {
    grossSpendTarget: spend,
    netPortfolioNeed,
    unfundedSpending,
    newState: nextState,
  };
}
