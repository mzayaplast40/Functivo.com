"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { LOCALES, type LocaleCode } from "@/i18n/translations";
import { msUntilNextLocalMidnight, todayLocalDateOnly } from "../engine/dates";
import { fromMinor } from "../engine/money";
import { generateSchedule } from "../engine/schedule";
import type { LoanPlan } from "./planModel";
import { getPlanReminderStatus, markPlanPaid, snoozePlanUntilTomorrow, type PlanReminderStatus } from "./markPaid";
import { LOAN_PLANS_CHANGE_EVENT, loadLoanPlans, saveLoanPlans } from "./storage";
import { getLoanBundle } from "../i18n";

function formatMoney(amount: number, currency: string, locale: LocaleCode): string {
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: currency || "USD",
      maximumFractionDigits: currency === "JPY" || currency === "KRW" ? 0 : 2,
    }).format(Number.isFinite(amount) ? amount : 0);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}

export function LoanReminderBanner({
  locale,
  onOpenPlan,
}: {
  locale: LocaleCode;
  onOpenPlan?: (plan: LoanPlan) => void;
}) {
  const copy = useMemo(() => getLoanBundle(locale), [locale]);
  const isRtl = LOCALES[locale].dir === "rtl";

  const [plans, setPlans] = useState<LoanPlan[]>([]);
  const [expanded, setExpanded] = useState(false);
  const [confirmPlan, setConfirmPlan] = useState<LoanPlan | null>(null);
  const [paidAmount, setPaidAmount] = useState("");
  const [paidExtra, setPaidExtra] = useState("0");
  const [tick, setTick] = useState(0);
  const confirmBtnRef = useRef<HTMLButtonElement | null>(null);

  const refresh = useCallback(() => {
    setPlans(loadLoanPlans().plans);
  }, []);

  useEffect(() => {
    refresh();
    const onStorage = () => refresh();
    const onCustom = () => refresh();
    const onVis = () => {
      if (document.visibilityState === "visible") {
        setTick((t) => t + 1);
        refresh();
      }
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener(LOAN_PLANS_CHANGE_EVENT, onCustom);
    document.addEventListener("visibilitychange", onVis);

    const timer = window.setTimeout(() => {
      setTick((t) => t + 1);
    }, msUntilNextLocalMidnight());

    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(LOAN_PLANS_CHANGE_EVENT, onCustom);
      document.removeEventListener("visibilitychange", onVis);
      window.clearTimeout(timer);
    };
  }, [refresh, tick]);

  useEffect(() => {
    if (confirmPlan) {
      confirmBtnRef.current?.focus();
    }
  }, [confirmPlan]);

  const urgent: PlanReminderStatus[] = useMemo(() => {
    const today = todayLocalDateOnly();
    return plans
      .map((p) => getPlanReminderStatus(p, today))
      .filter((s) => s.shouldShowBanner)
      .sort((a, b) => a.daysUntilDue - b.daysUntilDue);
  }, [plans]);

  if (urgent.length === 0) return null;

  const visible = expanded || urgent.length <= 3 ? urgent : urgent.slice(0, 3);

  const openMarkPaid = (plan: LoanPlan) => {
    const sched = generateSchedule(plan.inputs);
    const pmt = fromMinor(sched.initialPaymentMinor, plan.inputs.currency);
    setPaidAmount(String(pmt));
    setPaidExtra("0");
    setConfirmPlan(plan);
  };

  const commitMarkPaid = () => {
    if (!confirmPlan) return;
    const amt = Math.max(0, Number(paidAmount) || 0);
    const ext = Math.max(0, Number(paidExtra) || 0);
    const updated = plans.map((p) =>
      p.id === confirmPlan.id ? markPlanPaid(p, { amount: amt, extra: ext }) : p
    );
    saveLoanPlans(updated);
    setPlans(updated);
    setConfirmPlan(null);
  };

  const handleSnooze = (planId: string) => {
    const updated = plans.map((p) => (p.id === planId ? snoozePlanUntilTomorrow(p) : p));
    saveLoanPlans(updated);
    setPlans(updated);
  };

  const handleDismiss = (planId: string) => {
    const updated = plans.map((p) =>
      p.id === planId ? { ...p, dismissedForDueDate: p.nextDueDate } : p
    );
    saveLoanPlans(updated);
    setPlans(updated);
  };

  return (
    <div dir={isRtl ? "rtl" : "ltr"} className="mx-auto mb-3 max-w-7xl space-y-2 px-4 pt-3">
      {visible.map((s) => {
        const sched = generateSchedule(s.plan.inputs);
        const amtStr = formatMoney(
          fromMinor(sched.initialPaymentMinor, s.plan.inputs.currency),
          s.plan.inputs.currency,
          locale
        );
        const isOverdue = s.severity === "overdue";
        const isToday = s.severity === "today";
        const boxClass = isOverdue
          ? "border-rose-400 bg-rose-50 text-rose-950 dark:border-rose-700/70 dark:bg-rose-950/50 dark:text-rose-100"
          : isToday
            ? "border-orange-400 bg-orange-50 text-orange-950 dark:border-orange-700/70 dark:bg-orange-950/50 dark:text-orange-100"
            : "border-amber-400 bg-amber-50 text-amber-950 dark:border-amber-700/70 dark:bg-amber-950/50 dark:text-amber-100";

        const statusText = isOverdue
          ? copy.reminderOverdue.replace("{days}", String(Math.abs(s.daysUntilDue)))
          : isToday
            ? copy.reminderDueToday
            : copy.reminderDueIn.replace("{days}", String(s.daysUntilDue));

        return (
          <div
            key={s.plan.id}
            role={isOverdue ? "alert" : "status"}
            className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-sm shadow-sm ${boxClass}`}
          >
            <div className="flex items-center gap-2.5">
              <span aria-hidden="true" className="text-base font-bold">
                {isOverdue ? "⚠" : isToday ? "⏰" : "🔔"}
              </span>
              <div className="leading-snug">
                <strong className="font-bold">{s.plan.nickname}</strong>:{" "}
                <bdi dir="ltr" className="font-semibold tabular-nums">
                  {amtStr}
                </bdi>{" "}
                — <span>{statusText}</span>{" "}
                <span className="opacity-80">
                  (<bdi dir="ltr">{s.plan.nextDueDate}</bdi>)
                </span>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => openMarkPaid(s.plan)}
                className="rounded-lg bg-slate-900 px-3 py-1 text-xs font-semibold text-white transition hover:bg-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
              >
                {copy.markPaidBtn}
              </button>
              <button
                type="button"
                onClick={() => handleSnooze(s.plan.id)}
                className="rounded-lg border border-current/25 px-2.5 py-1 text-xs font-medium hover:bg-black/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 dark:hover:bg-white/10"
              >
                {copy.snoozeBtn}
              </button>
              {onOpenPlan ? (
                <button
                  type="button"
                  onClick={() => onOpenPlan(s.plan)}
                  className="rounded-lg border border-current/25 px-2.5 py-1 text-xs font-medium hover:bg-black/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 dark:hover:bg-white/10"
                >
                  {copy.openPlanBtn}
                </button>
              ) : (
                <Link
                  href={`/${locale}/calculators/enterprise-loan-amortization-apr-simulator`}
                  className="rounded-lg border border-current/25 px-2.5 py-1 text-xs font-medium hover:bg-black/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 dark:hover:bg-white/10"
                >
                  {copy.openPlanBtn}
                </Link>
              )}
              <button
                type="button"
                onClick={() => handleDismiss(s.plan.id)}
                className="rounded-lg px-2 py-1 text-xs font-medium opacity-75 hover:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                {copy.dismissBtn}
              </button>
            </div>
          </div>
        );
      })}

      {urgent.length > 3 && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="text-xs font-semibold text-amber-700 underline dark:text-amber-300"
        >
          {expanded ? copy.collapseReminders : `${copy.showAllReminders} (${urgent.length})`}
        </button>
      )}

      {confirmPlan && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="loan-mark-paid-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-700 dark:bg-[#0d1924]">
            <h3 id="loan-mark-paid-title" className="text-base font-bold text-slate-900 dark:text-white">
              {copy.markPaidBtn} — {confirmPlan.nickname}
            </h3>
            <div className="mt-4 space-y-3">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                {copy.paidAmountLabel}
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={paidAmount}
                  onChange={(e) => setPaidAmount(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
                />
              </label>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                {copy.extraPaidLabel}
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={paidExtra}
                  onChange={(e) => setPaidExtra(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
                />
              </label>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmPlan(null)}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
              >
                {copy.cancelBtn}
              </button>
              <button
                ref={confirmBtnRef}
                type="button"
                onClick={commitMarkPaid}
                className="rounded-lg bg-amber-500 px-4 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400"
              >
                {copy.confirmPaidBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
