import type { LoanPlan } from "./planModel";
import { addMonths, diffDays, formatIsoDate, parseIsoDate, todayLocalDateOnly } from "../engine/dates";

export type ReminderSeverity = "overdue" | "today" | "soon" | "none" | "paid_off";

export interface PlanReminderStatus {
  plan: LoanPlan;
  daysUntilDue: number;
  severity: ReminderSeverity;
  isPaidOff: boolean;
  shouldShowBanner: boolean;
  totalTermPayments: number;
  onTimeStreak: number;
}

export function getPlanReminderStatus(
  plan: LoanPlan,
  today = todayLocalDateOnly()
): PlanReminderStatus {
  const totalTermPayments = Math.max(1, Math.floor(plan.inputs.termMonths));
  const isPaidOff = plan.paymentsMade >= totalTermPayments;
  if (isPaidOff) {
    return {
      plan,
      daysUntilDue: 0,
      severity: "paid_off",
      isPaidOff: true,
      shouldShowBanner: false,
      totalTermPayments,
      onTimeStreak: computeOnTimeStreak(plan),
    };
  }

  const nextDue = parseIsoDate(plan.nextDueDate) ?? today;
  const daysUntilDue = diffDays(today, nextDue);
  const todayIso = formatIsoDate(today);

  const isSnoozed = Boolean(plan.snoozeUntil && plan.snoozeUntil > todayIso);
  const isDismissed = plan.dismissedForDueDate === plan.nextDueDate;

  let severity: ReminderSeverity = "none";
  if (daysUntilDue < 0) severity = "overdue";
  else if (daysUntilDue === 0) severity = "today";
  else if (daysUntilDue <= (plan.reminderDaysBefore ?? 5)) severity = "soon";

  return {
    plan,
    daysUntilDue,
    severity,
    isPaidOff: false,
    shouldShowBanner: severity !== "none" && !isSnoozed && !isDismissed,
    totalTermPayments,
    onTimeStreak: computeOnTimeStreak(plan),
  };
}

export function markPlanPaid(
  plan: LoanPlan,
  options?: { amount?: number; extra?: number; paidDate?: string }
): LoanPlan {
  const prevDue = parseIsoDate(plan.nextDueDate) ?? todayLocalDateOnly();
  const nextDue = addMonths(prevDue, 1, plan.dueDay);
  const paidDate =
    options?.paidDate && parseIsoDate(options.paidDate)
      ? options.paidDate
      : formatIsoDate(todayLocalDateOnly());

  return {
    ...plan,
    paymentsMade: plan.paymentsMade + 1,
    nextDueDate: formatIsoDate(nextDue),
    paidHistory: [
      ...plan.paidHistory,
      {
        date: paidDate,
        dueDate: plan.nextDueDate,
        amount: Math.max(0, Number.isFinite(options?.amount) ? (options?.amount as number) : 0),
        extra: Math.max(0, Number.isFinite(options?.extra) ? (options?.extra as number) : 0),
      },
    ],
    snoozeUntil: undefined,
    dismissedForDueDate: undefined,
    updatedAt: new Date().toISOString(),
    updatedCount: (plan.updatedCount ?? 0) + 1,
  };
}

export function undoLastPaid(plan: LoanPlan): LoanPlan {
  if (plan.paidHistory.length === 0 || plan.paymentsMade <= 0) return plan;
  const last = plan.paidHistory[plan.paidHistory.length - 1];
  return {
    ...plan,
    paymentsMade: Math.max(0, plan.paymentsMade - 1),
    nextDueDate: last.dueDate || plan.nextDueDate,
    paidHistory: plan.paidHistory.slice(0, -1),
    dismissedForDueDate: undefined,
    snoozeUntil: undefined,
    updatedAt: new Date().toISOString(),
    updatedCount: (plan.updatedCount ?? 0) + 1,
  };
}

export function snoozePlanUntilTomorrow(plan: LoanPlan, today = todayLocalDateOnly()): LoanPlan {
  const tomorrow = addMonths(today, 0);
  const dt = new Date(Date.UTC(tomorrow.y, tomorrow.m - 1, tomorrow.d + 1));
  const snoozeIso = formatIsoDate({
    y: dt.getUTCFullYear(),
    m: dt.getUTCMonth() + 1,
    d: dt.getUTCDate(),
  });
  return { ...plan, snoozeUntil: snoozeIso, updatedAt: new Date().toISOString() };
}

export function computeOnTimeStreak(plan: LoanPlan): number {
  let streak = 0;
  for (let i = plan.paidHistory.length - 1; i >= 0; i--) {
    const h = plan.paidHistory[i];
    const paid = parseIsoDate(h.date);
    const due = parseIsoDate(h.dueDate);
    if (!paid || !due) break;
    if (diffDays(paid, due) >= 0) streak += 1;
    else break;
  }
  return streak;
}
