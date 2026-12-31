import {
  allocateLargestRemainder,
  EXPENSE_CATEGORY_IDS,
  round2,
  TRIP_LIMITS,
  type ExpenseCategoryId,
  type SettlementModeId,
  type SplitRuleId,
} from "@/lib/expansion/tripSettlerConfig";

export interface TripTraveler {
  id: string;
  name: string;
  defaultShares: number;
}

export interface TripExpense {
  id: string;
  description: string;
  category: ExpenseCategoryId;
  amount: number;
  currency: string;
  /** Units of base currency per 1 unit of expense currency (1.0 when same as base currency). */
  exchangeRate: number;
  taxTipPct: number;
  date: string;
  /** If true, use `multiPayers`; otherwise `paidById` pays the full amount. */
  multiPayerMode: boolean;
  paidById: string;
  multiPayers: Record<string, number>;
  splitRule: SplitRuleId;
  excludedIds: string[];
  sharesById: Record<string, number>;
  exactById: Record<string, number>;
  pctById: Record<string, number>;
}

export interface TripRepayment {
  id: string;
  fromId: string;
  toId: string;
  amount: number;
  date: string;
}

export interface TripSettlerInput {
  tripName: string;
  baseCurrency: string;
  tripDays: number;
  settlementMode: SettlementModeId;
  travelers: TripTraveler[];
  expenses: TripExpense[];
  repayments: TripRepayment[];
}

export interface TripTransfer {
  fromId: string;
  fromName: string;
  toId: string;
  toName: string;
  amount: number;
}

export interface TravelerBalanceRow {
  id: string;
  name: string;
  paid: number;
  share: number;
  repaymentsOut: number;
  repaymentsIn: number;
  /** B_i = paid - share + repaymentsOut - repaymentsIn. Positive = owed money; negative = owes money. */
  netBalance: number;
  includedExpensesCount: number;
}

export interface TripSettlerResult {
  isValid: boolean;
  errors: string[];
  warnings: {
    unincludedTravelers: string[];
    normalizedExpenses: string[];
    exactMismatchExpenses: string[];
    zeroAmountExpenses: string[];
    missingRateExpenses: string[];
  };
  totalTripCost: number;
  averagePerPerson: number;
  dailyAveragePerPerson: number;
  categoryTotals: Record<ExpenseCategoryId, number>;
  balances: TravelerBalanceRow[];
  balanceSum: number;
  minimalTransfers: TripTransfer[];
  directTransfers: TripTransfer[];
  activeTransfers: TripTransfer[];
  transferCount: number;
}

function emptyCategoryTotals(): Record<ExpenseCategoryId, number> {
  return EXPENSE_CATEGORY_IDS.reduce((acc, k) => {
    acc[k] = 0;
    return acc;
  }, {} as Record<ExpenseCategoryId, number>);
}

/**
 * Greedy minimal-transfer settlement:
 * Repeatedly match largest debtor (most negative balance) against largest creditor
 * (most positive balance), transfer min(|debt|, credit), and drop whoever reaches zero.
 * Produces at most (n - 1) valid transfers (not guaranteed globally minimum in NP-hard subsets).
 */
function buildMinimalTransfers(balances: TravelerBalanceRow[]): TripTransfer[] {
  const debtors = balances
    .filter((b) => b.netBalance < -0.005)
    .map((b) => ({ id: b.id, name: b.name, remainingCents: Math.round(Math.abs(b.netBalance) * 100) }))
    .sort((a, b) => b.remainingCents - a.remainingCents);

  const creditors = balances
    .filter((b) => b.netBalance > 0.005)
    .map((b) => ({ id: b.id, name: b.name, remainingCents: Math.round(b.netBalance * 100) }))
    .sort((a, b) => b.remainingCents - a.remainingCents);

  const out: TripTransfer[] = [];
  let di = 0;
  let ci = 0;
  while (di < debtors.length && ci < creditors.length) {
    const d = debtors[di];
    const c = creditors[ci];
    const transferCents = Math.min(d.remainingCents, c.remainingCents);
    if (transferCents > 0) {
      out.push({
        fromId: d.id,
        fromName: d.name,
        toId: c.id,
        toName: c.name,
        amount: round2(transferCents / 100),
      });
    }
    d.remainingCents -= transferCents;
    c.remainingCents -= transferCents;
    if (d.remainingCents <= 0) di++;
    if (c.remainingCents <= 0) ci++;
  }
  return out;
}

/** Net pairwise debts without multi-person simplification. */
function buildDirectTransfers(
  pairwiseCents: Record<string, number>,
  nameMap: Map<string, string>
): TripTransfer[] {
  const pairs = Object.keys(pairwiseCents);
  const visited = new Set<string>();
  const out: TripTransfer[] = [];

  for (const key of pairs) {
    const [fromId, toId] = key.split("->");
    const pairKey = [fromId, toId].sort().join("|");
    if (visited.has(pairKey)) continue;
    visited.add(pairKey);

    const forward = pairwiseCents[`${fromId}->${toId}`] ?? 0;
    const reverse = pairwiseCents[`${toId}->${fromId}`] ?? 0;
    const net = forward - reverse;
    if (Math.abs(net) < 1) continue;

    if (net > 0) {
      out.push({
        fromId,
        fromName: nameMap.get(fromId) ?? fromId,
        toId,
        toName: nameMap.get(toId) ?? toId,
        amount: round2(net / 100),
      });
    } else {
      out.push({
        fromId: toId,
        fromName: nameMap.get(toId) ?? toId,
        toId: fromId,
        toName: nameMap.get(fromId) ?? fromId,
        amount: round2(Math.abs(net) / 100),
      });
    }
  }

  return out.sort((a, b) => b.amount - a.amount);
}

/**
 * Pure, unit-testable computation for the Group Trip Expense & Debt Settler.
 * All per-expense shares use largest-remainder (Hamilton) cent rounding so Σ share_i = total_expense.
 */
export function calculateTripSettlement(input: TripSettlerInput): TripSettlerResult {
  const errors: string[] = [];
  const warnings: TripSettlerResult["warnings"] = {
    unincludedTravelers: [],
    normalizedExpenses: [],
    exactMismatchExpenses: [],
    zeroAmountExpenses: [],
    missingRateExpenses: [],
  };

  const travelers = input.travelers.slice(0, TRIP_LIMITS.maxTravelers);
  if (travelers.length < TRIP_LIMITS.minTravelers) {
    errors.push("minTravelers");
  }
  const safeDays = Math.max(TRIP_LIMITS.minDays, Math.min(TRIP_LIMITS.maxDays, Math.round(input.tripDays || 1)));

  const nameMap = new Map<string, string>();
  const paidMap = new Map<string, number>();
  const shareMap = new Map<string, number>();
  const repayOutMap = new Map<string, number>();
  const repayInMap = new Map<string, number>();
  const countMap = new Map<string, number>();

  for (const t of travelers) {
    nameMap.set(t.id, t.name || t.id);
    paidMap.set(t.id, 0);
    shareMap.set(t.id, 0);
    repayOutMap.set(t.id, 0);
    repayInMap.set(t.id, 0);
    countMap.set(t.id, 0);
  }

  const categoryTotals = emptyCategoryTotals();
  const pairwiseCents: Record<string, number> = {};
  let totalTripCostCents = 0;

  if (errors.length === 0) {
    for (const exp of input.expenses) {
      const label = exp.description || exp.id;
      const rawAmount = Number.isFinite(exp.amount) ? exp.amount : 0;
      if (rawAmount <= 0) {
        warnings.zeroAmountExpenses.push(label);
        continue;
      }

      const needsRate = exp.currency && exp.currency !== input.baseCurrency;
      let rate = Number.isFinite(exp.exchangeRate) && exp.exchangeRate > 0 ? exp.exchangeRate : 1;
      if (needsRate && (!Number.isFinite(exp.exchangeRate) || exp.exchangeRate <= 0)) {
        warnings.missingRateExpenses.push(label);
        rate = 1;
      }

      const taxPct = Math.max(0, Math.min(TRIP_LIMITS.maxTaxTipPct, Number.isFinite(exp.taxTipPct) ? exp.taxTipPct : 0));
      const baseWithTax = round2(rawAmount * rate * (1 + taxPct / 100));
      const baseCents = Math.round(baseWithTax * 100);
      if (baseCents <= 0) continue;

      // Determine participants
      const excluded = new Set(exp.excludedIds ?? []);
      const participants = travelers.filter((t) => !excluded.has(t.id));
      const activeParticipants = participants.length > 0 ? participants : travelers;

      // Determine shares using Hamilton largest-remainder rounding
      let weights: number[];
      if (exp.splitRule === "shares") {
        weights = activeParticipants.map((t) => {
          const w = exp.sharesById?.[t.id] ?? t.defaultShares ?? 1;
          return Number.isFinite(w) && w > 0 ? w : 0;
        });
        if (weights.reduce((a, b) => a + b, 0) <= 0) {
          weights = activeParticipants.map(() => 1);
          warnings.normalizedExpenses.push(label);
        }
      } else if (exp.splitRule === "percent") {
        weights = activeParticipants.map((t) => {
          const p = exp.pctById?.[t.id] ?? 0;
          return Number.isFinite(p) && p > 0 ? p : 0;
        });
        const sumPct = weights.reduce((a, b) => a + b, 0);
        if (sumPct <= 0) {
          weights = activeParticipants.map(() => 1);
          warnings.normalizedExpenses.push(label);
        } else if (Math.abs(sumPct - 100) > 0.05) {
          warnings.normalizedExpenses.push(label);
        }
      } else if (exp.splitRule === "exact") {
        weights = activeParticipants.map((t) => {
          const v = exp.exactById?.[t.id] ?? 0;
          return Number.isFinite(v) && v > 0 ? v : 0;
        });
        const sumExact = weights.reduce((a, b) => a + b, 0);
        if (sumExact <= 0) {
          weights = activeParticipants.map(() => 1);
          warnings.exactMismatchExpenses.push(label);
        } else if (Math.abs(sumExact * rate * (1 + taxPct / 100) - baseWithTax) > 0.02) {
          warnings.exactMismatchExpenses.push(label);
        }
      } else {
        // equal or exclude
        weights = activeParticipants.map(() => 1);
      }

      const shareAlloc = allocateLargestRemainder(baseWithTax, weights);
      const payerWeights: number[] = [];
      const payerIds: string[] = [];

      if (exp.multiPayerMode) {
        for (const t of travelers) {
          const v = exp.multiPayers?.[t.id] ?? 0;
          if (Number.isFinite(v) && v > 0) {
            payerIds.push(t.id);
            payerWeights.push(v);
          }
        }
      }

      if (payerIds.length === 0) {
        const fallbackPayer = nameMap.has(exp.paidById) ? exp.paidById : travelers[0].id;
        payerIds.push(fallbackPayer);
        payerWeights.push(1);
      }

      const payerAlloc = allocateLargestRemainder(baseWithTax, payerWeights);
      const totalPayerWeight = payerWeights.reduce((a, b) => a + b, 0);

      for (let i = 0; i < payerIds.length; i++) {
        const pid = payerIds[i];
        paidMap.set(pid, round2((paidMap.get(pid) ?? 0) + payerAlloc[i]));
      }

      for (let i = 0; i < activeParticipants.length; i++) {
        const t = activeParticipants[i];
        shareMap.set(t.id, round2((shareMap.get(t.id) ?? 0) + shareAlloc[i]));
        countMap.set(t.id, (countMap.get(t.id) ?? 0) + 1);

        // Pairwise direct debt ledger (participant owes each payer proportionally)
        for (let j = 0; j < payerIds.length; j++) {
          const pid = payerIds[j];
          if (pid === t.id) continue;
          const owedPortionCents = Math.round(shareAlloc[i] * 100 * (payerWeights[j] / totalPayerWeight));
          if (owedPortionCents > 0) {
            const k = `${t.id}->${pid}`;
            pairwiseCents[k] = (pairwiseCents[k] ?? 0) + owedPortionCents;
          }
        }
      }

      categoryTotals[exp.category] = round2((categoryTotals[exp.category] ?? 0) + baseWithTax);
      totalTripCostCents += baseCents;
    }

    // Apply recorded repayments
    for (const rep of input.repayments) {
      if (!nameMap.has(rep.fromId) || !nameMap.has(rep.toId) || rep.fromId === rep.toId) continue;
      const amt = round2(Math.max(0, Number.isFinite(rep.amount) ? rep.amount : 0));
      if (amt <= 0) continue;
      repayOutMap.set(rep.fromId, round2((repayOutMap.get(rep.fromId) ?? 0) + amt));
      repayInMap.set(rep.toId, round2((repayInMap.get(rep.toId) ?? 0) + amt));
      const k = `${rep.toId}->${rep.fromId}`;
      pairwiseCents[k] = (pairwiseCents[k] ?? 0) + Math.round(amt * 100);
    }

    for (const t of travelers) {
      if ((countMap.get(t.id) ?? 0) === 0 && input.expenses.length > 0) {
        warnings.unincludedTravelers.push(t.name || t.id);
      }
    }
  }

  const totalTripCost = round2(totalTripCostCents / 100);
  const averagePerPerson = travelers.length > 0 ? round2(totalTripCost / travelers.length) : 0;
  const dailyAveragePerPerson = round2(averagePerPerson / safeDays);

  const balances: TravelerBalanceRow[] = travelers.map((t) => {
    const paid = round2(paidMap.get(t.id) ?? 0);
    const share = round2(shareMap.get(t.id) ?? 0);
    const repaymentsOut = round2(repayOutMap.get(t.id) ?? 0);
    const repaymentsIn = round2(repayInMap.get(t.id) ?? 0);
    const netBalance = round2(paid - share + repaymentsOut - repaymentsIn);
    return {
      id: t.id,
      name: t.name || t.id,
      paid,
      share,
      repaymentsOut,
      repaymentsIn,
      netBalance,
      includedExpensesCount: countMap.get(t.id) ?? 0,
    };
  });

  const balanceSum = round2(balances.reduce((sum, b) => sum + b.netBalance, 0));
  const minimalTransfers = buildMinimalTransfers(balances);
  const directTransfers = buildDirectTransfers(pairwiseCents, nameMap);
  const activeTransfers = input.settlementMode === "minimal" ? minimalTransfers : directTransfers;

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    totalTripCost,
    averagePerPerson,
    dailyAveragePerPerson,
    categoryTotals,
    balances,
    balanceSum,
    minimalTransfers,
    directTransfers,
    activeTransfers,
    transferCount: activeTransfers.length,
  };
}

export function createDefaultTripScenarioA(): TripSettlerInput {
  return {
    tripName: "Lisbon Weekend",
    baseCurrency: "USD",
    tripDays: 4,
    settlementMode: "minimal",
    travelers: [
      { id: "t1", name: "Alice", defaultShares: 1 },
      { id: "t2", name: "Bob", defaultShares: 1 },
      { id: "t3", name: "Carol", defaultShares: 1 },
      { id: "t4", name: "Dan", defaultShares: 1 },
    ],
    expenses: [
      {
        id: "e1",
        description: "Boutique Hotel",
        category: "lodging",
        amount: 640,
        currency: "USD",
        exchangeRate: 1,
        taxTipPct: 0,
        date: "2026-06-12",
        multiPayerMode: false,
        paidById: "t1",
        multiPayers: {},
        splitRule: "equal",
        excludedIds: [],
        sharesById: { t1: 1, t2: 1, t3: 1, t4: 1 },
        exactById: {},
        pctById: {},
      },
      {
        id: "e2",
        description: "Group Dinners",
        category: "food",
        amount: 240,
        currency: "USD",
        exchangeRate: 1,
        taxTipPct: 10,
        date: "2026-06-13",
        multiPayerMode: false,
        paidById: "t2",
        multiPayers: {},
        splitRule: "equal",
        excludedIds: [],
        sharesById: { t1: 1, t2: 1, t3: 1, t4: 1 },
        exactById: {},
        pctById: {},
      },
      {
        id: "e3",
        description: "Airport Transfers & Metro",
        category: "transport",
        amount: 120,
        currency: "USD",
        exchangeRate: 1,
        taxTipPct: 0,
        date: "2026-06-14",
        multiPayerMode: false,
        paidById: "t3",
        multiPayers: {},
        splitRule: "equal",
        excludedIds: [],
        sharesById: { t1: 1, t2: 1, t3: 1, t4: 1 },
        exactById: {},
        pctById: {},
      },
    ],
    repayments: [],
  };
}

export function createDefaultTripScenarioB(): TripSettlerInput {
  const base = createDefaultTripScenarioA();
  base.settlementMode = "direct";
  base.expenses = base.expenses.map((e, idx) =>
    idx === 0
      ? { ...e, splitRule: "shares", sharesById: { t1: 2, t2: 1, t3: 1, t4: 1 } }
      : { ...e }
  );
  return base;
}
