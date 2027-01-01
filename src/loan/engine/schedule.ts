import type {
  DateOnly,
  LoanInput,
  ScheduleResult,
  ScheduleRow,
  ValidationIssue,
  YearlySummaryRow,
} from "./types";
import { buildMonthlyRateSeries } from "./arm";
import { addDays, addMonths, diffDays, formatIsoDate, parseIsoDate } from "./dates";
import { computeEffectiveRatesPct, periodRateMultiplier } from "./daycount";
import { computePeriodEscrow, resolveFees } from "./escrow";
import { roundMinor, toMinor } from "./money";
import { computePmtMinor } from "./payment";
import { computePrepayPenaltyMinor, getFeeTotalForBiweekly } from "./prepay";

export function validateLoanInput(input: LoanInput): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  if (!Number.isFinite(input.principal) || input.principal <= 0 || input.principal > 1e10) {
    issues.push({ field: "principal", code: "INVALID_PRINCIPAL", severity: "error" });
  }
  if (!Number.isFinite(input.annualRatePct) || input.annualRatePct < 0 || input.annualRatePct > 60) {
    issues.push({ field: "annualRatePct", code: "INVALID_RATE", severity: "error" });
  }
  if (!Number.isInteger(input.termMonths) || input.termMonths < 1) {
    issues.push({ field: "termMonths", code: "INVALID_TERM", severity: "error" });
  } else if (input.termMonths > 600) {
    issues.push({ field: "termMonths", code: "TERM_OVER_LIMIT", severity: "error" });
  }
  if (!parseIsoDate(input.firstDueDate)) {
    issues.push({ field: "firstDueDate", code: "INVALID_DATE", severity: "error" });
  }
  if (input.startDate && !parseIsoDate(input.startDate)) {
    issues.push({ field: "startDate", code: "INVALID_DATE", severity: "error" });
  }

  let totalFees = 0;
  for (const f of input.fees) {
    if (!Number.isFinite(f.value) || f.value < 0) {
      issues.push({ field: `fee:${f.id}`, code: "NEGATIVE_FEE", severity: "error", detail: f.label });
    } else {
      totalFees += f.mode === "PERCENT" ? (input.principal * f.value) / 100 : f.value;
    }
  }
  if (input.principal > 0 && totalFees >= input.principal) {
    issues.push({ field: "fees", code: "FEES_EXCEED_PRINCIPAL", severity: "error" });
  }

  if (input.rateStructure === "STEP_RATE" && input.stepRates.length > 0) {
    let prev = 0;
    for (const sr of input.stepRates) {
      if (!Number.isInteger(sr.fromMonth) || sr.fromMonth <= prev || sr.fromMonth > input.termMonths) {
        issues.push({ field: "stepRates", code: "STEP_RATE_ORDER", severity: "error" });
        break;
      }
      if (!Number.isFinite(sr.annualRatePct) || sr.annualRatePct < 0 || sr.annualRatePct > 60) {
        issues.push({ field: "stepRates", code: "INVALID_RATE", severity: "error" });
        break;
      }
      prev = sr.fromMonth;
    }
  }

  if (
    input.prepay.extraMonthlyAmount < 0 ||
    input.prepay.annualLumpAmount < 0 ||
    input.prepay.oneTimeLumps.some((l) => l.amount < 0)
  ) {
    issues.push({ field: "prepay", code: "NEGATIVE_PREPAY", severity: "error" });
  }

  return issues;
}

function solvePmtForActualSchedule(
  principalMinor: number,
  annualRatePct: number,
  termMonths: number,
  input: LoanInput,
  firstDue: DateOnly,
  anchorDay: number,
  startAnchor: DateOnly
): number {
  const approx = computePmtMinor(principalMinor, annualRatePct, termMonths, input.roundingMode, 12);
  let lo = Math.max(1, Math.floor(approx * 0.5));
  let hi = Math.ceil(approx * 1.6) + 100;

  const endBalance = (pmt: number): number => {
    let bal = principalMinor;
    let prev = startAnchor;
    for (let m = 1; m <= termMonths; m++) {
      const due = m === 1 ? firstDue : addMonths(firstDue, m - 1, anchorDay);
      const { rate } = periodRateMultiplier(annualRatePct / 100, input.dayCount, "MONTHLY", prev, due);
      const interest = roundMinor(bal * rate, input.roundingMode);
      bal = bal + interest - pmt;
      prev = due;
    }
    return bal;
  };

  for (let i = 0; i < 60 && hi - lo > 1; i++) {
    const mid = Math.floor((lo + hi) / 2);
    if (endBalance(mid) > 0) lo = mid;
    else hi = mid;
  }
  return Math.abs(endBalance(lo)) <= Math.abs(endBalance(hi)) ? lo : hi;
}

export function generateSchedule(
  input: LoanInput,
  options?: { armIndexShiftPct?: number; forceNoPrepay?: boolean }
): ScheduleResult {
  const warnings: ValidationIssue[] = [];
  const validation = validateLoanInput(input);
  const blocking = validation.find((v) => v.severity === "error");

  const ear = computeEffectiveRatesPct(input.annualRatePct);
  const empty: ScheduleResult = {
    rows: [],
    yearly: [],
    effectivePrincipalMinor: 0,
    initialPaymentMinor: 0,
    finalPaymentMinor: 0,
    totalScheduledPaymentsMinor: 0,
    totalInterestMinor: 0,
    totalPrincipalMinor: 0,
    totalExtraMinor: 0,
    totalLumpMinor: 0,
    totalPenaltyMinor: 0,
    totalEscrowMinor: 0,
    totalTaxMinor: 0,
    totalInsuranceMinor: 0,
    totalHoaMinor: 0,
    totalPmiMinor: 0,
    totalCashOutflowMinor: 0,
    totalCostOfBorrowingMinor: 0,
    periodsCount: 0,
    payoffDate: input.firstDueDate || input.startDate,
    pmiDropMonth: null,
    crossoverMonth: null,
    stubInterestMinor: 0,
    warnings,
    blockedError: blocking,
    ...ear,
    recastPaymentMinor: null,
  };
  if (blocking) return empty;

  const fees = resolveFees(input);
  const basePrincipalMinor = toMinor(input.principal, input.currency, input.roundingMode);
  const effectivePrincipalMinor = basePrincipalMinor + fees.financedMinor;
  const termMonths = Math.min(600, Math.max(1, Math.floor(input.termMonths)));

  const firstDue = parseIsoDate(input.firstDueDate) ?? { y: 2027, m: 2, d: 1 };
  const anchorDay = Math.max(1, Math.min(31, Math.floor(input.dueDay || firstDue.d)));
  const startDate = parseIsoDate(input.startDate) ?? addMonths(firstDue, -1, anchorDay);

  const isTrueBiweekly = !options?.forceNoPrepay && input.frequency === "BIWEEKLY_TRUE";
  const isBiweeklyEquiv = !options?.forceNoPrepay && input.frequency === "BIWEEKLY_MONTHLY_EQUIV";
  const ppy = isTrueBiweekly ? 26 : 12;
  const maxPeriods = isTrueBiweekly ? Math.ceil((termMonths * 26) / 12) + 52 : termMonths;

  const monthlyRateSeries = buildMonthlyRateSeries(
    input,
    termMonths,
    options?.armIndexShiftPct ?? 0
  );

  // Initial monthly level PMT (used both for monthly and halved for true bi-weekly)
  const monthlyInitialPmt =
    input.solvePmtForActual && input.dayCount !== "30_360" && input.rateStructure === "FIXED"
      ? solvePmtForActualSchedule(
          effectivePrincipalMinor,
          monthlyRateSeries.rates[0],
          termMonths,
          input,
          firstDue,
          anchorDay,
          startDate
        )
      : computePmtMinor(
          effectivePrincipalMinor,
          monthlyRateSeries.rates[0],
          termMonths,
          input.roundingMode,
          12
        );

  let currentPmtMinor = isTrueBiweekly
    ? roundMinor(monthlyInitialPmt / 2, input.roundingMode)
    : monthlyInitialPmt;

  const initialPaymentMinor = currentPmtMinor;
  const biweeklyEquivExtraMinor = isBiweeklyEquiv
    ? roundMinor(monthlyInitialPmt / 12, input.roundingMode)
    : 0;

  // Check negative amortization risk for FIXED non-IO loans
  const firstPeriodRate = monthlyRateSeries.rates[0] / 100 / ppy;
  const firstPeriodInterest = roundMinor(effectivePrincipalMinor * firstPeriodRate, input.roundingMode);
  const ioMonths = Math.max(0, Math.min(termMonths - 1, Math.floor(input.prepay.interestOnlyMonths || 0)));
  if (
    ioMonths === 0 &&
    input.rateStructure === "FIXED" &&
    currentPmtMinor <= firstPeriodInterest &&
    monthlyRateSeries.rates[0] > 0 &&
    effectivePrincipalMinor > 0
  ) {
    return {
      ...empty,
      blockedError: { field: "payment", code: "NEGATIVE_AMORTIZATION", severity: "error" },
    };
  }

  // Optional first period stub interest (funding date -> standard 1-month prior anchor)
  let stubInterestMinor = 0;
  if (input.chargeFirstPeriodStub && input.dayCount !== "30_360") {
    const standardPrior = addMonths(firstDue, -1, anchorDay);
    const stubDays = diffDays(startDate, firstDue) - diffDays(standardPrior, firstDue);
    if (stubDays > 0) {
      const denom = input.dayCount === "ACT_360" ? 360 : 365;
      stubInterestMinor = roundMinor(
        effectivePrincipalMinor * (monthlyRateSeries.rates[0] / 100) * (stubDays / denom),
        input.roundingMode
      );
    }
  }

  // Build map of one-time lump sums keyed by 1-based month index
  const lumpByMonth = new Map<number, number>();
  if (!options?.forceNoPrepay) {
    for (const l of input.prepay.oneTimeLumps) {
      if (!Number.isFinite(l.amount) || l.amount <= 0) continue;
      let targetMonth = Math.floor(l.month);
      if ((!targetMonth || targetMonth < 1) && l.date) {
        const ld = parseIsoDate(l.date);
        if (ld) {
          targetMonth = Math.max(1, (ld.y - firstDue.y) * 12 + (ld.m - firstDue.m) + 1);
        }
      }
      if (targetMonth < 1) continue;
      const amtMinor = toMinor(l.amount, input.currency, input.roundingMode);
      lumpByMonth.set(targetMonth, (lumpByMonth.get(targetMonth) ?? 0) + amtMinor);
    }
  }

  const rows: ScheduleRow[] = [];
  let balanceMinor = effectivePrincipalMinor;
  let cumInterestMinor = 0;
  let cumPrincipalMinor = 0;
  let totalScheduledPaymentsMinor = 0;
  let totalExtraMinor = 0;
  let totalLumpMinor = 0;
  let totalPenaltyMinor = 0;
  let totalTaxMinor = 0;
  let totalInsuranceMinor = 0;
  let totalHoaMinor = 0;
  let totalPmiMinor = 0;
  let pmiDropMonth: number | null = null;
  let sawPmiActive = false;
  let crossoverMonth: number | null = null;
  let recastPaymentMinor: number | null = null;
  let recastCount = 0;
  let prevDueDate: DateOnly = input.dayCount === "30_360" ? startDate : addMonths(firstDue, -1, anchorDay);
  let penaltyFreeUsedMinor = 0;
  let currentLoanYear = 1;
  let lumpAppliedMonths = new Set<number>();

  const extraBaseMinor = options?.forceNoPrepay
    ? 0
    : toMinor(Math.max(0, input.prepay.extraMonthlyAmount || 0), input.currency, input.roundingMode);
  const annualLumpBaseMinor = options?.forceNoPrepay
    ? 0
    : toMinor(Math.max(0, input.prepay.annualLumpAmount || 0), input.currency, input.roundingMode);

  for (let period = 1; period <= maxPeriods; period++) {
    if (balanceMinor <= 0) break;

    const dueDate =
      period === 1
        ? firstDue
        : isTrueBiweekly
          ? addDays(firstDue, (period - 1) * 14)
          : addMonths(firstDue, period - 1, anchorDay);

    const monthIndex = isTrueBiweekly
      ? Math.min(termMonths, Math.max(1, Math.floor(((period - 1) * 12) / 26) + 1))
      : Math.min(termMonths, period);

    const loanYear = Math.floor((period - 1) / ppy) + 1;
    if (loanYear !== currentLoanYear) {
      currentLoanYear = loanYear;
      penaltyFreeUsedMinor = 0;
    }

    const annualRatePct = monthlyRateSeries.rates[monthIndex - 1];
    const annualRateDec = annualRatePct / 100;

    // Re-amortize at STEP_RATE / ARM reset months
    if (!isTrueBiweekly && monthlyRateSeries.resetMonths.has(period)) {
      const remPeriods = Math.max(1, termMonths - (period - 1));
      currentPmtMinor = computePmtMinor(balanceMinor, annualRatePct, remPeriods, input.roundingMode, 12);
    }

    // Re-amortize right after interest-only period ends
    if (!isTrueBiweekly && ioMonths > 0 && period === ioMonths + 1) {
      const remPeriods = Math.max(1, termMonths - ioMonths);
      currentPmtMinor = computePmtMinor(balanceMinor, annualRatePct, remPeriods, input.roundingMode, 12);
    }

    const openingMinor = balanceMinor;
    const isIO = !isTrueBiweekly && ioMonths > 0 && period <= ioMonths;
    const { rate: pRate, days: daysInPeriod } = periodRateMultiplier(
      annualRateDec,
      input.dayCount,
      input.frequency,
      prevDueDate,
      dueDate
    );
    const interestMinor = roundMinor(openingMinor * pRate, input.roundingMode);

    // Escrow & PMI computed on opening balance
    const escrow = computePeriodEscrow(
      input.escrow,
      basePrincipalMinor,
      openingMinor,
      input.currency,
      input.roundingMode,
      period,
      ppy
    );
    if (escrow.pmiActive) {
      sawPmiActive = true;
    } else if (sawPmiActive && pmiDropMonth === null && input.escrow.pmiAnnualPct > 0) {
      pmiDropMonth = period;
    }

    // Scheduled payment (final contractual period absorbs rounding remainder)
    const isFinalContractual = !isTrueBiweekly && period === termMonths;
    let scheduledPaymentMinor = isIO ? interestMinor : currentPmtMinor;
    let principalMinor: number;

    if (isFinalContractual) {
      scheduledPaymentMinor = openingMinor + interestMinor;
      principalMinor = openingMinor;
    } else if (isIO) {
      principalMinor = 0;
    } else {
      principalMinor = scheduledPaymentMinor - interestMinor;
      if (principalMinor > openingMinor) {
        principalMinor = openingMinor;
        scheduledPaymentMinor = openingMinor + interestMinor;
      } else if (principalMinor < 0) {
        principalMinor = 0;
      }
    }

    let closingAfterScheduled = Math.max(0, openingMinor - principalMinor);

    // Extra periodic payment
    let extraMinor = 0;
    if (!options?.forceNoPrepay && closingAfterScheduled > 0) {
      if (isBiweeklyEquiv) {
        extraMinor += biweeklyEquivExtraMinor;
      }
      if (extraBaseMinor > 0) {
        const startM = Math.max(1, Math.floor(input.prepay.extraStartMonth || 1));
        const endM = input.prepay.extraEndMonth > 0 ? Math.floor(input.prepay.extraEndMonth) : maxPeriods;
        if (monthIndex >= startM && monthIndex <= endM) {
          const yearsElapsed = Math.floor((monthIndex - startM) / 12);
          const growth = Math.pow(1 + Math.max(0, input.prepay.extraAnnualGrowthPct) / 100, yearsElapsed);
          const rawExtra = roundMinor(extraBaseMinor * growth, input.roundingMode);
          extraMinor += isTrueBiweekly ? roundMinor((rawExtra * 12) / 26, input.roundingMode) : rawExtra;
        }
      }
      if (extraMinor > closingAfterScheduled) {
        extraMinor = closingAfterScheduled;
      }
    }

    let closingAfterExtra = Math.max(0, closingAfterScheduled - extraMinor);

    // Lump sums (one-time + annual)
    let lumpMinor = 0;
    if (!options?.forceNoPrepay && closingAfterExtra > 0) {
      if (!lumpAppliedMonths.has(monthIndex)) {
        const oneTime = lumpByMonth.get(monthIndex) ?? 0;
        if (oneTime > 0) {
          if (oneTime > closingAfterExtra) {
            warnings.push({ field: "oneTimeLumps", code: "LUMP_CLAMPED", severity: "warning", detail: String(monthIndex) });
          }
          lumpMinor += oneTime;
          lumpAppliedMonths.add(monthIndex);
        }
      }

      if (annualLumpBaseMinor > 0) {
        const matchesAnnual =
          input.prepay.annualLumpMonth === 0
            ? !isTrueBiweekly && period % 12 === 0
            : !isTrueBiweekly && dueDate.m === input.prepay.annualLumpMonth;
        if (matchesAnnual) {
          const yIdx = Math.max(0, loanYear - 1);
          const g = Math.pow(1 + Math.max(0, input.prepay.annualLumpGrowthPct) / 100, yIdx);
          lumpMinor += roundMinor(annualLumpBaseMinor * g, input.roundingMode);
        }
      }

      if (lumpMinor > closingAfterExtra) {
        lumpMinor = closingAfterExtra;
      }
    }

    const closingMinor = Math.max(0, closingAfterExtra - lumpMinor);

    // Prepayment penalty on extra + lump
    let penaltyMinor = 0;
    if (!options?.forceNoPrepay && extraMinor + lumpMinor > 0) {
      const pen = computePrepayPenaltyMinor(
        input.prepay,
        extraMinor + lumpMinor,
        openingMinor,
        annualRateDec / 12,
        penaltyFreeUsedMinor,
        basePrincipalMinor,
        input.roundingMode
      );
      penaltyMinor = pen.penaltyMinor;
      penaltyFreeUsedMinor = pen.nextPenaltyFreeUsedMinor;
    }

    // Payment Recast check
    let recastTriggered = false;
    if (
      !options?.forceNoPrepay &&
      !isTrueBiweekly &&
      input.prepay.mode === "PAYMENT_RECAST" &&
      closingMinor > 0 &&
      period < termMonths
    ) {
      const shouldRecast =
        input.prepay.recastAtMonth > 0
          ? period === input.prepay.recastAtMonth
          : lumpMinor > 0;
      if (shouldRecast) {
        const remMonths = Math.max(1, termMonths - period);
        const nextPmt = computePmtMinor(closingMinor, annualRatePct, remMonths, input.roundingMode, 12);
        currentPmtMinor = nextPmt;
        recastPaymentMinor = nextPmt;
        recastTriggered = true;
        recastCount += 1;
      }
    }

    if (crossoverMonth === null && principalMinor > interestMinor) {
      crossoverMonth = period;
    }

    cumInterestMinor += interestMinor;
    cumPrincipalMinor += principalMinor + extraMinor + lumpMinor;
    totalScheduledPaymentsMinor += scheduledPaymentMinor;
    totalExtraMinor += extraMinor;
    totalLumpMinor += lumpMinor;
    totalPenaltyMinor += penaltyMinor;
    totalTaxMinor += escrow.taxMinor;
    totalInsuranceMinor += escrow.insuranceMinor;
    totalHoaMinor += escrow.hoaMinor;
    totalPmiMinor += escrow.pmiMinor;

    const totalOutflowMinor =
      scheduledPaymentMinor +
      extraMinor +
      lumpMinor +
      penaltyMinor +
      escrow.taxMinor +
      escrow.insuranceMinor +
      escrow.hoaMinor +
      escrow.pmiMinor;

    rows.push({
      period,
      dueDate: formatIsoDate(dueDate),
      openingMinor,
      scheduledPaymentMinor,
      interestMinor,
      principalMinor,
      extraMinor,
      lumpMinor,
      penaltyMinor,
      escrowTaxMinor: escrow.taxMinor,
      escrowInsuranceMinor: escrow.insuranceMinor,
      escrowHoaMinor: escrow.hoaMinor,
      pmiMinor: escrow.pmiMinor,
      totalOutflowMinor,
      closingMinor,
      cumInterestMinor,
      cumPrincipalMinor,
      annualRatePct,
      isInterestOnly: isIO,
      recastTriggered,
      daysInPeriod,
    });

    balanceMinor = closingMinor;
    prevDueDate = dueDate;
  }

  // Warn if any one-time lump occurs after actual payoff
  if (!options?.forceNoPrepay) {
    const lastMonth = isTrueBiweekly
      ? Math.ceil((rows.length * 12) / 26)
      : rows.length;
    for (const m of Array.from(lumpByMonth.keys())) {
      if (m > lastMonth) {
        warnings.push({ field: "oneTimeLumps", code: "PREPAY_AFTER_PAYOFF", severity: "warning", detail: String(m) });
      }
    }
  }

  // Build yearly summary
  const yearlyMap = new Map<number, YearlySummaryRow>();
  for (const r of rows) {
    const loanYear = Math.floor((r.period - 1) / ppy) + 1;
    const calYear = Number(r.dueDate.slice(0, 4));
    let y = yearlyMap.get(loanYear);
    if (!y) {
      y = {
        year: calYear,
        loanYear,
        calendarYear: calYear,
        paymentsMinor: 0,
        principalMinor: 0,
        interestMinor: 0,
        extraMinor: 0,
        lumpMinor: 0,
        escrowMinor: 0,
        pmiMinor: 0,
        closingMinor: r.closingMinor,
        repaidPct: 0,
      };
      yearlyMap.set(loanYear, y);
    }
    y.paymentsMinor += r.scheduledPaymentMinor;
    y.principalMinor += r.principalMinor;
    y.interestMinor += r.interestMinor;
    y.extraMinor += r.extraMinor;
    y.lumpMinor += r.lumpMinor;
    y.escrowMinor += r.escrowTaxMinor + r.escrowInsuranceMinor + r.escrowHoaMinor;
    y.pmiMinor += r.pmiMinor;
    y.closingMinor = r.closingMinor;
    y.repaidPct =
      effectivePrincipalMinor > 0
        ? Math.min(100, ((effectivePrincipalMinor - r.closingMinor) / effectivePrincipalMinor) * 100)
        : 100;
  }

  const recastFeeMinor =
    !options?.forceNoPrepay && recastCount > 0
      ? toMinor(Math.max(0, input.prepay.recastFee || 0), input.currency, input.roundingMode) * recastCount
      : 0;
  const biweeklyFeeMinor = !options?.forceNoPrepay && isTrueBiweekly ? getFeeTotalForBiweekly(input) : 0;

  const totalEscrowMinor = totalTaxMinor + totalInsuranceMinor + totalHoaMinor;
  const totalInterestMinor = cumInterestMinor + stubInterestMinor;
  const totalCostOfBorrowingMinor =
    totalInterestMinor +
    fees.totalFeesMinor +
    totalPenaltyMinor +
    recastFeeMinor +
    biweeklyFeeMinor +
    (input.includePmiInCostOfBorrowing ? totalPmiMinor : 0);

  const totalCashOutflowMinor =
    totalScheduledPaymentsMinor +
    totalExtraMinor +
    totalLumpMinor +
    totalPenaltyMinor +
    totalEscrowMinor +
    totalPmiMinor +
    fees.upfrontMinor +
    fees.deductedMinor +
    stubInterestMinor +
    recastFeeMinor +
    biweeklyFeeMinor;

  return {
    rows,
    yearly: Array.from(yearlyMap.values()),
    effectivePrincipalMinor,
    initialPaymentMinor,
    finalPaymentMinor: rows.length > 0 ? rows[rows.length - 1].scheduledPaymentMinor : 0,
    totalScheduledPaymentsMinor,
    totalInterestMinor,
    totalPrincipalMinor: cumPrincipalMinor,
    totalExtraMinor,
    totalLumpMinor,
    totalPenaltyMinor: totalPenaltyMinor + recastFeeMinor + biweeklyFeeMinor,
    totalEscrowMinor,
    totalTaxMinor,
    totalInsuranceMinor,
    totalHoaMinor,
    totalPmiMinor,
    totalCashOutflowMinor,
    totalCostOfBorrowingMinor,
    periodsCount: rows.length,
    payoffDate: rows.length > 0 ? rows[rows.length - 1].dueDate : input.firstDueDate,
    pmiDropMonth,
    crossoverMonth,
    stubInterestMinor,
    warnings,
    ...ear,
    recastPaymentMinor,
  };
}
