import assert from "node:assert/strict";
import {
  addMonths,
  buildLoanCsvExport,
  calculateTrueApr,
  comparePrepayStrategies,
  computeEffectiveRatesPct,
  computePmtMinor,
  DEFAULT_LOAN_INPUT,
  diffDays,
  fromMinor,
  generateSchedule,
  parseIsoDate,
  parseLocalizedNumber,
  periodRateMultiplier,
  toMinor,
  type LoanInput,
} from "../engine";
import { buildPlanIcs } from "../reminders/ics";
import { getPlanReminderStatus, markPlanPaid, undoLastPaid } from "../reminders/markPaid";
import { createLoanPlan } from "../reminders/planModel";
import { loadLoanPlans, parsePlansPayload, saveLoanPlans, type StorageLike } from "../reminders/storage";
import { getLoanBundle } from "../i18n";
import { LOCALE_CODES } from "@/i18n/translations";

function makeClean300k(): LoanInput {
  return {
    ...DEFAULT_LOAN_INPUT,
    currency: "USD",
    principal: 300000,
    annualRatePct: 6.0,
    termMonths: 360,
    startDate: "2027-01-01",
    firstDueDate: "2027-02-01",
    dueDay: 1,
    dayCount: "30_360",
    roundingMode: "HALF_UP",
    frequency: "MONTHLY",
    rateStructure: "FIXED",
    fees: [],
    escrow: {
      propertyValue: 0,
      downPayment: 0,
      propertyTaxMode: "AMOUNT",
      propertyTaxValue: 0,
      insuranceAnnual: 0,
      hoaMonthly: 0,
      pmiAnnualPct: 0,
      pmiDropLtvPct: 80,
      taxInsuranceEscalationPct: 0,
    },
    prepay: { ...DEFAULT_LOAN_INPUT.prepay },
  };
}

// 1. Baseline vector: P=300,000; 6.00%; 360m
const baseInput = makeClean300k();
const baseSched = generateSchedule(baseInput);
assert.equal(baseSched.blockedError, undefined);
assert.equal(baseSched.initialPaymentMinor, 179865, "PMT = 1,798.65");
assert.equal(baseSched.rows.length, 360);
assert.equal(baseSched.rows[359].closingMinor, 0, "Closing balance exactly 0.00");
assert.ok(
  Math.abs(fromMinor(baseSched.totalInterestMinor, "USD") - 347515.44) <= 1.0,
  `Total interest ~347,515.44 got ${fromMinor(baseSched.totalInterestMinor, "USD")}`
);
const ear = computeEffectiveRatesPct(6.0);
assert.ok(Math.abs(ear.earMonthlyPct - 6.1678) < 0.001, `EAR ~6.1678% got ${ear.earMonthlyPct}`);

// First 3 rows
assert.equal(baseSched.rows[0].interestMinor, 150000);
assert.equal(baseSched.rows[0].principalMinor, 29865);
assert.equal(baseSched.rows[0].closingMinor, 29970135);
assert.equal(baseSched.rows[1].interestMinor, 149851);
assert.equal(baseSched.rows[1].principalMinor, 30014);
assert.equal(baseSched.rows[1].closingMinor, 29940121);
assert.equal(baseSched.rows[2].interestMinor, 149701);
assert.equal(baseSched.rows[2].principalMinor, 30164);
assert.equal(baseSched.rows[2].closingMinor, 29909957);

// 2. Extra 200/mo from month 1
const extra200 = comparePrepayStrategies({
  ...baseInput,
  prepay: { ...baseInput.prepay, extraMonthlyAmount: 200, extraStartMonth: 1 },
});
assert.equal(extra200.accelerated.periodsCount, 279);
assert.equal(extra200.monthsSaved, 81);
assert.ok(Math.abs(fromMinor(extra200.accelerated.totalInterestMinor, "USD") - 256341.57) <= 1.0);
assert.ok(Math.abs(fromMinor(extra200.interestSavedMinor, "USD") - 91173.87) <= 1.0);

// 3. One-time lump 20,000 after month 24
const lump20 = comparePrepayStrategies({
  ...baseInput,
  prepay: { ...baseInput.prepay, oneTimeLumps: [{ id: "l1", month: 24, amount: 20000 }] },
});
assert.equal(lump20.accelerated.periodsCount, 308);
assert.equal(lump20.monthsSaved, 52);
assert.ok(Math.abs(fromMinor(lump20.accelerated.totalInterestMinor, "USD") - 273715.14) <= 1.0);

// 4. Lump 50,000 after month 60: TERM REDUCTION vs PAYMENT RECAST
const lump50Term = comparePrepayStrategies({
  ...baseInput,
  prepay: {
    ...baseInput.prepay,
    oneTimeLumps: [{ id: "l2", month: 60, amount: 50000 }],
    mode: "TERM_REDUCTION",
  },
});
assert.equal(lump50Term.accelerated.periodsCount, 264);
assert.equal(lump50Term.monthsSaved, 96);
assert.ok(Math.abs(fromMinor(lump50Term.accelerated.totalInterestMinor, "USD") - 223405.25) <= 1.0);

const lump50Recast = generateSchedule({
  ...baseInput,
  prepay: {
    ...baseInput.prepay,
    oneTimeLumps: [{ id: "l2", month: 60, amount: 50000 }],
    mode: "PAYMENT_RECAST",
  },
});
assert.ok(Math.abs(fromMinor(lump50Recast.rows[59].closingMinor, "USD") - 229163.14) <= 0.05);
assert.equal(lump50Recast.recastPaymentMinor, 147650, "Recast PMT = 1,476.50");
assert.equal(lump50Recast.periodsCount, 360);
assert.ok(Math.abs(fromMinor(lump50Recast.totalInterestMinor, "USD") - 300869.93) <= 1.5);

// 5. Annual lump 5,000 every 12th month
const annual5k = comparePrepayStrategies({
  ...baseInput,
  prepay: { ...baseInput.prepay, annualLumpAmount: 5000, annualLumpMonth: 0 },
});
assert.equal(annual5k.accelerated.periodsCount, 230);
assert.ok(Math.abs(fromMinor(annual5k.accelerated.totalInterestMinor, "USD") - 206908.74) <= 1.5);

// 6. True Bi-Weekly (26/yr)
const bwTrue = generateSchedule({ ...baseInput, frequency: "BIWEEKLY_TRUE" });
assert.equal(bwTrue.initialPaymentMinor, 89933);
assert.ok(Math.abs(bwTrue.periodsCount - 638) <= 2, `Biweekly periods ~638 got ${bwTrue.periodsCount}`);
assert.ok(Math.abs(fromMinor(bwTrue.totalInterestMinor, "USD") - 273079) <= 20);

// 7. True APR Newton-Raphson & Bisection fallback
const aprZeroFee = calculateTrueApr(baseInput, baseSched);
assert.ok(aprZeroFee.nominalAprPct !== null && Math.abs(aprZeroFee.nominalAprPct - 6.0) < 1e-4);

const feeInput: LoanInput = {
  ...baseInput,
  fees: [{ id: "f1", label: "Finance Charge", mode: "AMOUNT", value: 7500, treatment: "DEDUCTED_FROM_PROCEEDS", includeInApr: true }],
};
const feeSched = generateSchedule(feeInput);
const aprNewton = calculateTrueApr(feeInput, feeSched, false);
const aprBisect = calculateTrueApr(feeInput, feeSched, true);
assert.equal(aprNewton.method, "NEWTON");
assert.ok(aprNewton.iterations <= 10, `Expected <= 10 Newton iters, got ${aprNewton.iterations}`);
assert.ok(aprNewton.nominalAprPct !== null && Math.abs(aprNewton.nominalAprPct - 6.2378) < 0.005);
assert.ok(aprNewton.effectiveAprPct !== null && Math.abs(aprNewton.effectiveAprPct - 6.4193) < 0.005);
assert.ok(
  aprNewton.periodicRate !== null &&
    aprBisect.periodicRate !== null &&
    Math.abs(aprNewton.periodicRate - aprBisect.periodicRate) < 1e-10
);

// Undefined APR (fees >= principal)
const badFeeInput: LoanInput = {
  ...baseInput,
  fees: [{ id: "huge", label: "Huge", mode: "AMOUNT", value: 300001, treatment: "DEDUCTED_FROM_PROCEEDS", includeInApr: true }],
};
const badApr = calculateTrueApr(badFeeInput, { ...baseSched });
assert.equal(badApr.method, "ERROR");

// 8. Day-count ACT/365 vs 30/360 vs ACT/360 for 31 days
const d1 = parseIsoDate("2027-01-01")!;
const d2 = parseIsoDate("2027-02-01")!;
assert.equal(diffDays(d1, d2), 31);
assert.equal(Math.round(30000000 * periodRateMultiplier(0.06, "ACT_365", "MONTHLY", d1, d2).rate), 152877);
assert.equal(Math.round(30000000 * periodRateMultiplier(0.06, "ACT_360", "MONTHLY", d1, d2).rate), 155000);
assert.equal(Math.round(30000000 * periodRateMultiplier(0.06, "30_360", "MONTHLY", d1, d2).rate), 150000);

// 9. ARM 5/1: 5% fixed 60m -> reset to 7%
const armInput: LoanInput = {
  ...baseInput,
  annualRatePct: 5.0,
  rateStructure: "ARM",
  arm: {
    initialFixedMonths: 60,
    resetFrequencyMonths: 12,
    indexRatePct: 4.5,
    marginPct: 2.5,
    initialCapPct: 2.0,
    periodicCapPct: 2.0,
    lifetimeCapPct: 5.0,
    floorPct: 2.0,
  },
};
const armSched = generateSchedule(armInput);
assert.equal(armSched.initialPaymentMinor, 161046);
assert.ok(Math.abs(fromMinor(armSched.rows[59].closingMinor, "USD") - 275486.52) <= 0.1);
assert.equal(armSched.rows[60].scheduledPaymentMinor, 194708);
assert.ok(Math.abs(fromMinor(armSched.totalInterestMinor, "USD") - 380752) <= 10);

// 10. 0% loan & other PMT
const zeroSched = generateSchedule({ ...baseInput, principal: 12000, annualRatePct: 0, termMonths: 12 });
assert.equal(zeroSched.initialPaymentMinor, 100000);
assert.equal(zeroSched.totalInterestMinor, 0);
assert.equal(calculateTrueApr({ ...baseInput, principal: 12000, annualRatePct: 0, termMonths: 12 }, zeroSched).nominalAprPct, 0);
assert.equal(computePmtMinor(toMinor(250000, "USD"), 4.5, 180, "HALF_UP", 12), 191248);

// 11. Date clamping & localized digit parser
const jan31 = parseIsoDate("2027-01-31")!;
assert.deepEqual(addMonths(jan31, 1, 31), { y: 2027, m: 2, d: 28 });
assert.deepEqual(addMonths(parseIsoDate("2028-01-31")!, 1, 31), { y: 2028, m: 2, d: 29 });
assert.deepEqual(addMonths({ y: 2027, m: 2, d: 28 }, 1, 31), { y: 2027, m: 3, d: 31 });
assert.deepEqual(addMonths({ y: 2027, m: 3, d: 31 }, 1, 31), { y: 2027, m: 4, d: 30 });
assert.equal(parseLocalizedNumber("٣٠٠,٠٠٠"), 300000);
assert.equal(parseLocalizedNumber("6,25"), 6.25);

// 12. Reminders & localStorage fallback
const plan = createLoanPlan("قرض المنزل, test; \\1", baseInput, { dueDay: 31, nextDueDate: "2027-01-31", reminderDaysBefore: 5 });
assert.equal(getPlanReminderStatus(plan, parseIsoDate("2027-01-26")!).shouldShowBanner, true);
assert.equal(getPlanReminderStatus(plan, parseIsoDate("2027-01-25")!).shouldShowBanner, false);
assert.equal(getPlanReminderStatus(plan, parseIsoDate("2027-01-31")!).severity, "today");
assert.equal(getPlanReminderStatus(plan, parseIsoDate("2027-02-03")!).severity, "overdue");
const paid1 = markPlanPaid(plan, { amount: 1798.65, paidDate: "2027-01-31" });
assert.equal(paid1.nextDueDate, "2027-02-28");
const paid2 = markPlanPaid(paid1, { amount: 1798.65, paidDate: "2027-02-28" });
assert.equal(paid2.nextDueDate, "2027-03-31");
const undone = undoLastPaid(paid2);
assert.equal(undone.nextDueDate, "2027-02-28");
assert.equal(undone.paymentsMade, 1);

const paidOffPlan = { ...plan, paymentsMade: 360 };
assert.equal(getPlanReminderStatus(paidOffPlan).severity, "paid_off");
assert.equal(getPlanReminderStatus(paidOffPlan).shouldShowBanner, false);

// Corrupt JSON & quota fallback
assert.deepEqual(parsePlansPayload("{broken json"), { version: 1, plans: [] });
const throwingStore: StorageLike = {
  getItem: () => { throw new Error("quota"); },
  setItem: () => { throw new Error("quota"); },
  removeItem: () => { throw new Error("quota"); },
};
assert.equal(saveLoanPlans([plan], throwingStore).degraded, true);
assert.equal(loadLoanPlans(throwingStore).plans.length, 1);

// 13. RFC 5545 ICS test
const ics = buildPlanIcs(plan, {
  paymentAmountFormatted: "$1,798.65",
  remainingPayments: 360,
  payoffDateIso: "2057-01-01",
  includePayoffMilestone: true,
});
assert.ok(ics.includes("\r\n"), "ICS uses CRLF");
assert.ok(ics.includes("BYMONTHDAY=28,29,30,31;BYSETPOS=-1"), "dueDay 31 RRULE");
assert.ok(ics.includes(`UID:${plan.icsUid}`), "stable UID");
assert.ok(ics.includes("\\,"), "escaped comma");
assert.ok(ics.includes("\\;"), "escaped semicolon");
assert.ok(ics.includes("\\\\"), "escaped backslash");
const enc = new TextEncoder();
for (const line of ics.split("\r\n")) {
  assert.ok(enc.encode(line).length <= 75, `ICS line > 75 octets: ${enc.encode(line).length} bytes`);
}
const ics2 = buildPlanIcs(plan, { paymentAmountFormatted: "$1,798.65", remainingPayments: 360 });
assert.ok(ics2.includes(`UID:${plan.icsUid}`), "UID identical on re-export");

// 14. CSV UTF-8 BOM & row count
const csv = buildLoanCsvExport(baseInput, baseSched, baseSched, aprZeroFee, extra200);
assert.equal(csv.charCodeAt(0), 0xfeff, "UTF-8 BOM present");
const csvRows = csv.split("\r\n");
assert.ok(csvRows.length >= 360 + 4, "CSV row count includes all 360 rows");

// 15. 16-locale exact key parity
const enKeys = Object.keys(getLoanBundle("en")).sort();
for (const code of LOCALE_CODES) {
  const b = getLoanBundle(code);
  assert.deepEqual(Object.keys(b).sort(), enKeys, `Locale ${code} key mismatch`);
  assert.ok(b.seoDescription.length <= 160, `Locale ${code} seoDescription too long`);
}

// 16. 600-month performance benchmark
const t0 = performance.now();
const s600 = generateSchedule({ ...baseInput, termMonths: 600 });
const elapsedMs = performance.now() - t0;
assert.equal(s600.rows.length, 600);
assert.equal(s600.rows[599].closingMinor, 0);
assert.ok(elapsedMs < 100, `600-row schedule took ${elapsedMs.toFixed(1)}ms`);

console.log(JSON.stringify({
  status: "ALL_LOAN_TESTS_PASSED",
  localesVerified: LOCALE_CODES.length,
  aprNewtonIters: aprNewton.iterations,
  aprNominalPct: aprNewton.nominalAprPct?.toFixed(4),
  aprEffectivePct: aprNewton.effectiveAprPct?.toFixed(4),
  schedule600Ms: Number(elapsedMs.toFixed(2)),
}));
