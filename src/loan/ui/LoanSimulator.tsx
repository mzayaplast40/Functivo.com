"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { LOCALES, type LocaleCode } from "@/i18n/translations";
import { DEFAULT_LOAN_INPUT, type LoanInput } from "../engine/types";
import { calculateTrueApr } from "../engine/apr";
import { resolveFees } from "../engine/escrow";
import { buildLoanCsvExport } from "../engine/index";
import { fromMinor } from "../engine/money";
import { generateSchedule } from "../engine/schedule";
import { comparePrepayStrategies } from "../engine/solvers";
import { getLoanBundle } from "../i18n";
import { BalanceCompare } from "../charts/BalanceCompare";
import { CostDonut } from "../charts/CostDonut";
import { StackedArea } from "../charts/StackedArea";
import { formatCurrency } from "../charts/svg";
import { LoanReminderBanner } from "../reminders/banner";
import { buildPlanIcs, downloadPlanIcs } from "../reminders/ics";
import { getPlanReminderStatus, markPlanPaid, undoLastPaid } from "../reminders/markPaid";
import { createLoanPlan, slugifyPlanNickname, type LoanPlan } from "../reminders/planModel";
import {
  clearAllLoanPlans,
  exportPlansJson,
  importPlansJson,
  isStorageFallbackActive,
  loadLoanPlans,
  saveLoanPlans,
} from "../reminders/storage";
import { FeesPanel } from "./FeesPanel";
import { InputsPanel } from "./InputsPanel";
import { PrepayPanel } from "./PrepayPanel";
import { ResultsSummary } from "./ResultsSummary";
import { ScenarioCompare } from "./ScenarioCompare";
import { ScheduleTable } from "./ScheduleTable";

type ActiveTab = "overview" | "fees" | "prepay" | "schedule" | "compare" | "reminders";

export function LoanSimulator({ locale }: { locale: LocaleCode }) {
  const copy = useMemo(() => getLoanBundle(locale), [locale]);
  const meta = LOCALES[locale];
  const isRtl = meta.dir === "rtl";

  const [inputA, setInputA] = useState<LoanInput>(() => ({
    ...DEFAULT_LOAN_INPUT,
    currency: meta.defaultCurrency || "USD",
  }));
  const [inputB, setInputB] = useState<LoanInput>(() => ({
    ...DEFAULT_LOAN_INPUT,
    currency: meta.defaultCurrency || "USD",
    termMonths: 180,
    annualRatePct: 5.25,
  }));
  const [tab, setTab] = useState<ActiveTab>("overview");
  const [copied, setCopied] = useState(false);

  // Saved Plans / Reminders state
  const [plans, setPlans] = useState<LoanPlan[]>([]);
  const [nickname, setNickname] = useState("");
  const [reminderDays, setReminderDays] = useState(5);
  const [explicitDatesIcs, setExplicitDatesIcs] = useState(false);
  const [includeMilestoneIcs, setIncludeMilestoneIcs] = useState(true);
  const [notifStatus, setNotifStatus] = useState<"idle" | "granted" | "blocked">("idle");
  const importRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setPlans(loadLoanPlans().plans);
  }, []);

  const updateA = useCallback((patch: Partial<LoanInput>) => {
    setInputA((prev) => ({ ...prev, ...patch }));
  }, []);

  const updateB = useCallback((patch: Partial<LoanInput>) => {
    setInputB((prev) => ({ ...prev, ...patch }));
  }, []);

  const comparison = useMemo(() => comparePrepayStrategies(inputA), [inputA]);
  const baseline = comparison.baseline;
  const accelerated = comparison.accelerated;
  const apr = useMemo(() => calculateTrueApr(inputA, baseline), [inputA, baseline]);
  const fees = useMemo(() => resolveFees(inputA), [inputA]);

  const handleExportCsv = () => {
    const csv = buildLoanCsvExport(inputA, baseline, accelerated, apr, comparison, {
      period: copy.colPeriod,
      dueDate: copy.colDate,
      opening: copy.colOpening,
      payment: copy.colPayment,
      interest: copy.colInterest,
      principal: copy.colPrincipal,
      extra: copy.colExtra,
      lump: copy.colLump,
      escrow: copy.colEscrow,
      pmi: copy.colPmi,
      closing: copy.colClosing,
      cumInterest: copy.colCumInterest,
      rate: copy.colRate,
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    a.href = url;
    a.download = `functivo-loan-simulator-${stamp}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleCopySummary = async () => {
    const text = `${copy.heading}\n${copy.kpiMonthlyPayment}: ${formatCurrency(fromMinor(baseline.initialPaymentMinor, inputA.currency), inputA.currency, locale)}\n${copy.kpiUsApr}: ${apr.nominalAprPct?.toFixed(4) ?? "N/A"}%\n${copy.kpiEuApr}: ${apr.effectiveAprPct?.toFixed(4) ?? "N/A"}%\n${copy.kpiInterestSaved}: ${formatCurrency(fromMinor(comparison.interestSavedMinor, inputA.currency), inputA.currency, locale)}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const handleSavePlan = () => {
    const plan = createLoanPlan(nickname || copy.presetHome, inputA, {
      dueDay: inputA.dueDay,
      reminderDaysBefore: reminderDays,
    });
    const next = [plan, ...plans].slice(0, 20);
    saveLoanPlans(next);
    setPlans(next);
    setNickname("");
    setTab("reminders");
  };

  const handleExportIcs = (plan: LoanPlan) => {
    const sched = generateSchedule(plan.inputs);
    const amtStr = formatCurrency(fromMinor(sched.initialPaymentMinor, plan.inputs.currency), plan.inputs.currency, locale);
    const remaining = Math.max(1, sched.periodsCount - plan.paymentsMade);
    const ics = buildPlanIcs(plan, {
      paymentAmountFormatted: amtStr,
      remainingPayments: remaining,
      payoffDateIso: sched.payoffDate,
      explicitDates: explicitDatesIcs,
      includePayoffMilestone: includeMilestoneIcs,
      tipText: `Track progress locally at Functivo.`,
    });
    downloadPlanIcs(ics, `functivo-${slugifyPlanNickname(plan.nickname)}-payment-reminder.ics`);
  };

  const handleExportPlansJson = () => {
    const blob = new Blob([exportPlansJson(plans)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "functivo-loan-plans.json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleImportPlansJson = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const imported = importPlansJson(String(reader.result ?? ""));
      if (imported.length > 0) {
        const next = [...imported, ...plans].slice(0, 20);
        saveLoanPlans(next);
        setPlans(next);
      }
    };
    reader.readAsText(file);
  };

  const requestNotifications = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setNotifStatus("blocked");
      return;
    }
    const perm = await Notification.requestPermission();
    setNotifStatus(perm === "granted" ? "granted" : "blocked");
  };

  const tabs: Array<{ id: ActiveTab; label: string }> = [
    { id: "overview", label: copy.tabOverview },
    { id: "fees", label: copy.tabFees },
    { id: "prepay", label: copy.tabPrepay },
    { id: "schedule", label: copy.tabSchedule },
    { id: "compare", label: copy.tabCompare },
    { id: "reminders", label: `${copy.tabReminders} (${plans.length})` },
  ];

  return (
    <div dir={isRtl ? "rtl" : "ltr"} className="space-y-5">
      <LoanReminderBanner
        locale={locale}
        onOpenPlan={(plan) => {
          setInputA(plan.inputs);
          setTab("reminders");
        }}
      />

      {/* Disclaimer & Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-2.5 text-xs text-amber-950 dark:border-amber-900/50 dark:bg-amber-950/25 dark:text-amber-200">
        <p className="max-w-3xl leading-relaxed">{copy.disclaimer}</p>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopySummary}
            className="rounded-lg border border-amber-400 bg-white px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-50 dark:bg-[#0d1924] dark:text-amber-200"
          >
            {copied ? copy.copiedLabel : copy.copyShareBtn}
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400"
          >
            {copy.exportCsvBtn}
          </button>
        </div>
      </div>

      {baseline.blockedError && (
        <div role="alert" className="rounded-xl border border-rose-400 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-900 dark:border-rose-700 dark:bg-rose-950/40 dark:text-rose-200">
          {baseline.blockedError.code}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2 dark:border-slate-800">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-lg px-3.5 py-2 text-xs font-bold transition ${
              tab === t.id
                ? "bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950"
                : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <ResultsSummary
        input={inputA}
        baseline={baseline}
        accelerated={accelerated}
        apr={apr}
        comparison={comparison}
        locale={locale}
        copy={copy}
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <InputsPanel input={inputA} onChange={updateA} copy={copy} />

          {/* Quick Save Plan Box */}
          <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0d1924]">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white">{copy.savePlanHeading}</h3>
            <div className="mt-2.5 space-y-2">
              <input
                type="text"
                maxLength={40}
                placeholder={copy.planNicknameLabel}
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
              />
              <div className="flex items-center justify-between gap-2">
                <label className="text-[11px] text-slate-600 dark:text-slate-400">
                  {copy.reminderDaysLabel}:
                  <input
                    type="number"
                    min={0}
                    max={30}
                    value={reminderDays}
                    onChange={(e) => setReminderDays(Math.max(0, Math.min(30, Math.floor(Number(e.target.value) || 5))))}
                    className="ms-1.5 w-14 rounded border border-slate-300 px-1.5 py-0.5 text-xs dark:border-slate-700 dark:bg-[#08111a]"
                  />
                </label>
                <button
                  type="button"
                  onClick={handleSavePlan}
                  className="rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-teal-500"
                >
                  {copy.savePlanBtn}
                </button>
              </div>
              <p className="text-[10.5px] text-slate-500 dark:text-slate-400">{copy.privacyNote}</p>
            </div>
          </div>
        </div>

        <div className="space-y-5 lg:col-span-8">
          {tab === "overview" && (
            <>
              <BalanceCompare
                baseline={baseline}
                accelerated={accelerated}
                recast={comparison.recast}
                currency={inputA.currency}
                locale={locale}
                copy={copy}
              />
              <StackedArea
                schedule={accelerated}
                currency={inputA.currency}
                locale={locale}
                copy={copy}
              />
              <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                <CostDonut
                  schedule={baseline}
                  feesMinor={fees.totalFeesMinor}
                  currency={inputA.currency}
                  locale={locale}
                  copy={copy}
                  title={`${copy.chartDonutTitle} (${copy.chartStandard})`}
                />
                <CostDonut
                  schedule={accelerated}
                  feesMinor={fees.totalFeesMinor}
                  currency={inputA.currency}
                  locale={locale}
                  copy={copy}
                  title={`${copy.chartDonutTitle} (${copy.chartAccelerated})`}
                />
              </div>
            </>
          )}

          {tab === "fees" && <FeesPanel input={inputA} onChange={updateA} copy={copy} />}

          {tab === "prepay" && <PrepayPanel input={inputA} onChange={updateA} locale={locale} copy={copy} />}

          {tab === "schedule" && (
            <ScheduleTable schedule={accelerated} currency={inputA.currency} locale={locale} copy={copy} />
          )}

          {tab === "compare" && (
            <ScenarioCompare
              inputA={inputA}
              inputB={inputB}
              onChangeB={updateB}
              onCopyAtoB={() => setInputB(JSON.parse(JSON.stringify(inputA)) as LoanInput)}
              onResetB={() =>
                setInputB({ ...DEFAULT_LOAN_INPUT, currency: inputA.currency, termMonths: 180, annualRatePct: 5.25 })
              }
              locale={locale}
              copy={copy}
            />
          )}

          {tab === "reminders" && (
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0d1924]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">{copy.savedPlansTitle}</h3>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={handleExportPlansJson} className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold dark:border-slate-700">
                    {copy.exportPlansJsonBtn}
                  </button>
                  <button type="button" onClick={() => importRef.current?.click()} className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold dark:border-slate-700">
                    {copy.importPlansJsonBtn}
                  </button>
                  <input
                    ref={importRef}
                    type="file"
                    accept="application/json"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleImportPlansJson(f);
                    }}
                  />
                  {plans.length > 0 && (
                    <button
                      type="button"
                      onClick={() => { clearAllLoanPlans(); setPlans([]); }}
                      className="rounded-lg border border-rose-300 px-2.5 py-1 text-xs font-semibold text-rose-600 dark:border-rose-800 dark:text-rose-400"
                    >
                      {copy.clearAllPlansBtn}
                    </button>
                  )}
                </div>
              </div>

              {isStorageFallbackActive() && (
                <div className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:bg-amber-950/30 dark:text-amber-300">
                  {copy.storageFallbackNotice}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-300">
                <label className="inline-flex items-center gap-1.5">
                  <input type="checkbox" checked={explicitDatesIcs} onChange={(e) => setExplicitDatesIcs(e.target.checked)} />
                  {copy.explicitDatesLabel}
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <input type="checkbox" checked={includeMilestoneIcs} onChange={(e) => setIncludeMilestoneIcs(e.target.checked)} />
                  {copy.includePayoffMilestoneLabel}
                </label>
                <button
                  type="button"
                  onClick={requestNotifications}
                  className="rounded-lg border border-slate-300 px-2.5 py-1 text-[11px] font-semibold dark:border-slate-700"
                >
                  {notifStatus === "granted"
                    ? copy.notificationsGranted
                    : notifStatus === "blocked"
                      ? copy.notificationsBlocked
                      : copy.enableNotificationsBtn}
                </button>
              </div>

              {plans.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-xs text-slate-500 dark:border-slate-700">
                  {copy.noSavedPlans}
                </p>
              ) : (
                <div className="space-y-3">
                  {plans.map((plan) => {
                    const st = getPlanReminderStatus(plan);
                    const pct = Math.min(100, (plan.paymentsMade / st.totalTermPayments) * 100);
                    return (
                      <div key={plan.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-700 dark:bg-[#08111a]">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="text-sm font-bold text-slate-900 dark:text-white">{plan.nickname}</span>
                            {st.isPaidOff && (
                              <span className="ms-2 rounded bg-emerald-500 px-2 py-0.5 text-[10px] font-bold text-white">
                                {copy.paidOffBadge}
                              </span>
                            )}
                            <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                              <bdi dir="ltr">{plan.inputs.currency} {plan.inputs.principal.toLocaleString()}</bdi> ·{" "}
                              <bdi dir="ltr">{plan.inputs.annualRatePct}%</bdi> ·{" "}
                              <bdi dir="ltr">{plan.nextDueDate}</bdi> · {copy.streakLabel}: <bdi dir="ltr">{st.onTimeStreak}</bdi>
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleExportIcs(plan)}
                              className="rounded-lg bg-amber-500 px-2.5 py-1 text-[11px] font-bold text-slate-950 hover:bg-amber-400"
                            >
                              {copy.exportIcsBtn}
                            </button>
                            {!st.isPaidOff && (
                              <button
                                type="button"
                                onClick={() => {
                                  const next = plans.map((p) => (p.id === plan.id ? markPlanPaid(p) : p));
                                  saveLoanPlans(next);
                                  setPlans(next);
                                }}
                                className="rounded-lg bg-teal-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-teal-500"
                              >
                                {copy.markPaidBtn}
                              </button>
                            )}
                            {plan.paidHistory.length > 0 && (
                              <button
                                type="button"
                                onClick={() => {
                                  const next = plans.map((p) => (p.id === plan.id ? undoLastPaid(p) : p));
                                  saveLoanPlans(next);
                                  setPlans(next);
                                }}
                                className="rounded-lg border border-slate-300 px-2.5 py-1 text-[11px] font-semibold dark:border-slate-700"
                              >
                                {copy.undoPaidBtn}
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                const next = plans.filter((p) => p.id !== plan.id);
                                saveLoanPlans(next);
                                setPlans(next);
                              }}
                              className="rounded-lg px-2 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-400"
                            >
                              {copy.deleteBtn}
                            </button>
                          </div>
                        </div>

                        <div className="mt-2.5">
                          <div className="mb-1 flex justify-between text-[11px] text-slate-600 dark:text-slate-400">
                            <span>{copy.progressLabel}</span>
                            <bdi dir="ltr">{plan.paymentsMade} / {st.totalTermPayments} ({pct.toFixed(1)}%)</bdi>
                          </div>
                          <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                            <div className="h-full bg-teal-500 transition-all" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
