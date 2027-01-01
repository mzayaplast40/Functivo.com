"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { LOCALES, type LocaleCode } from "@/i18n/translations";
import { getFlagshipShowcaseCopy } from "@/i18n/flagship-showcase";
import { renderRtlBidi } from "@/lib/bidi";

const STORAGE_KEY = "functivo.loanPlans.v1";
const CHANGE_EVENT = "functivo:loan-plans-change";

interface PlanSummary {
  totalPlans: number;
  dueSoon: number;
  overdue: number;
}

function readLocalPlanSummary(): PlanSummary {
  try {
    if (typeof window === "undefined" || !window.localStorage) {
      return { totalPlans: 0, dueSoon: 0, overdue: 0 };
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { totalPlans: 0, dueSoon: 0, overdue: 0 };
    const parsed = JSON.parse(raw) as {
      plans?: Array<{
        nextDueDate?: string;
        paymentsMade?: number;
        reminderDaysBefore?: number;
        inputs?: { termMonths?: number };
      }>;
    };
    if (!Array.isArray(parsed?.plans) || parsed.plans.length === 0) {
      return { totalPlans: 0, dueSoon: 0, overdue: 0 };
    }
    const now = new Date();
    const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    let dueSoon = 0;
    let overdue = 0;
    for (const p of parsed.plans) {
      const totalTerm = Math.max(1, Number(p?.inputs?.termMonths) || 1);
      if ((Number(p?.paymentsMade) || 0) >= totalTerm) continue;
      if (typeof p?.nextDueDate !== "string") continue;
      const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(p.nextDueDate);
      if (!m) continue;
      const dueUtc = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
      const diff = Math.round((dueUtc - todayUtc) / 86_400_000);
      const windowDays = Number.isFinite(p?.reminderDaysBefore) ? Number(p.reminderDaysBefore) : 5;
      if (diff < 0) overdue += 1;
      else if (diff <= windowDays) dueSoon += 1;
    }
    return { totalPlans: parsed.plans.length, dueSoon, overdue };
  } catch {
    return { totalPlans: 0, dueSoon: 0, overdue: 0 };
  }
}

function renderWithLtrNumbers(text: string): React.ReactNode {
  return renderRtlBidi(text);
}

export function FlagshipShowcase({ locale }: { locale: LocaleCode }) {
  const copy = useMemo(() => getFlagshipShowcaseCopy(locale), [locale]);
  const isRtl = LOCALES[locale].dir === "rtl";
  const [summary, setSummary] = useState<PlanSummary>({ totalPlans: 0, dueSoon: 0, overdue: 0 });

  useEffect(() => {
    const sync = () => setSummary(readLocalPlanSummary());
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener(CHANGE_EVENT, sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener(CHANGE_EVENT, sync);
    };
  }, []);

  const loanAlertBadge =
    summary.overdue > 0
      ? {
          text: copy.overdueReminderBadge.replace("{count}", String(summary.overdue)),
          cls: "border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-700/60 dark:bg-rose-950/50 dark:text-rose-200",
        }
      : summary.dueSoon > 0
        ? {
            text: copy.activeReminderBadge.replace("{count}", String(summary.dueSoon)),
            cls: "border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-700/60 dark:bg-amber-950/50 dark:text-amber-200",
          }
        : summary.totalPlans > 0
          ? {
              text: copy.savedPlansBadge.replace("{count}", String(summary.totalPlans)),
              cls: "border-teal-300 bg-teal-50 text-teal-800 dark:border-teal-700/60 dark:bg-teal-950/40 dark:text-teal-200",
            }
          : null;

  return (
    <section
      dir={isRtl ? "rtl" : "ltr"}
      aria-labelledby="flagship-simulators-heading"
      className="space-y-5"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:border-amber-400/30 dark:bg-amber-500/10 dark:text-amber-300">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" aria-hidden="true" />
            {copy.eyebrow}
          </span>
          <h2
            id="flagship-simulators-heading"
            className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-3xl"
          >
            {copy.heading}
          </h2>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {copy.subtitle}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
        {/* Card A: FIRE & Monte Carlo Retirement Simulator */}
        <article className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-amber-200/80 bg-gradient-to-br from-white via-amber-50/35 to-white p-6 shadow-sm transition hover:border-amber-400 hover:shadow-lg dark:border-amber-500/25 dark:from-[#0d1924] dark:via-[#111e2b] dark:to-[#0a1520] dark:hover:border-amber-400/60">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 ring-1 ring-amber-500/30 dark:text-amber-300">
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M3 17l6-6 4 4 8-8" />
                    <path d="M17 7h4v4" />
                  </svg>
                </span>
                <span className="rounded-md bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-amber-800 dark:text-amber-300">
                  {copy.fireBadge}
                </span>
              </div>
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {renderWithLtrNumbers(copy.fireStatsLabel)}
              </span>
            </div>

            <div>
              <h3 className="text-lg font-extrabold leading-snug text-slate-950 transition group-hover:text-amber-700 dark:text-white dark:group-hover:text-amber-300 sm:text-xl">
                {renderRtlBidi(copy.fireTitle)}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {renderWithLtrNumbers(copy.fireDesc)}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {copy.firePills.map((pill) => (
                <span
                  key={pill}
                  className="rounded-lg border border-amber-200 bg-white/80 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
                >
                  {renderWithLtrNumbers(pill)}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between gap-3 border-t border-amber-200/60 pt-4 dark:border-slate-800">
            <Link
              href={`/${locale}/calculators/fire-monte-carlo-simulator`}
              className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-slate-950 shadow-sm transition hover:bg-amber-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
            >
              <span>{renderRtlBidi(copy.fireCta)}</span>
              <span aria-hidden="true" className={isRtl ? "rotate-180 inline-block" : ""}>→</span>
            </Link>
          </div>
        </article>

        {/* Card B: Enterprise Mortgage & Loan Amortization, True APR & Prepayment Simulator */}
        <article className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-teal-200/80 bg-gradient-to-br from-white via-teal-50/35 to-white p-6 shadow-sm transition hover:border-teal-400 hover:shadow-lg dark:border-teal-500/25 dark:from-[#0d1924] dark:via-[#0d2029] dark:to-[#0a1520] dark:hover:border-teal-400/60">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-500/15 text-teal-600 ring-1 ring-teal-500/30 dark:text-teal-300">
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M3 10.5L12 3l9 7.5" />
                    <path d="M5 9.5V20h14V9.5" />
                    <path d="M9 20v-6h6v6" />
                  </svg>
                </span>
                <span className="rounded-md bg-teal-500/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-teal-800 dark:text-teal-300">
                  {renderRtlBidi(copy.loanBadge)}
                </span>
              </div>
              {loanAlertBadge ? (
                <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${loanAlertBadge.cls}`}>
                  <span aria-hidden="true">{summary.overdue > 0 ? "⚠" : summary.dueSoon > 0 ? "🔔" : "✓"}</span>
                  {renderWithLtrNumbers(loanAlertBadge.text)}
                </span>
              ) : (
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {renderRtlBidi(copy.loanStatsLabel)}
                </span>
              )}
            </div>

            <div>
              <h3 className="text-lg font-extrabold leading-snug text-slate-950 transition group-hover:text-teal-700 dark:text-white dark:group-hover:text-teal-300 sm:text-xl">
                {renderRtlBidi(copy.loanTitle)}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {renderWithLtrNumbers(copy.loanDesc)}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {copy.loanPills.map((pill) => (
                <span
                  key={pill}
                  className="rounded-lg border border-teal-200 bg-white/80 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
                >
                  {renderWithLtrNumbers(pill)}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between gap-3 border-t border-teal-200/60 pt-4 dark:border-slate-800">
            <Link
              href={`/${locale}/calculators/enterprise-loan-amortization-apr-simulator`}
              className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-teal-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500"
            >
              <span>{renderRtlBidi(copy.loanCta)}</span>
              <span aria-hidden="true" className={isRtl ? "rotate-180 inline-block" : ""}>→</span>
            </Link>
          </div>
        </article>

        {/* Card C: Precision TDEE, Macro & Body Recomposition Simulator */}
        <article className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-white via-emerald-50/35 to-white p-6 shadow-sm transition hover:border-emerald-400 hover:shadow-lg dark:border-emerald-500/25 dark:from-[#0d1924] dark:via-[#0d211d] dark:to-[#0a1520] dark:hover:border-emerald-400/60">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 ring-1 ring-emerald-500/30 dark:text-emerald-300">
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 20V10" />
                    <path d="M18 20V4" />
                    <path d="M6 20v-4" />
                  </svg>
                </span>
                <span className="rounded-md bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-emerald-800 dark:text-emerald-300">
                  {renderRtlBidi(copy.tdeeBadge)}
                </span>
              </div>
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {renderWithLtrNumbers(copy.tdeeStatsLabel)}
              </span>
            </div>

            <div>
              <h3 className="text-lg font-extrabold leading-snug text-slate-950 transition group-hover:text-emerald-700 dark:text-white dark:group-hover:text-emerald-300 sm:text-xl">
                {renderRtlBidi(copy.tdeeTitle)}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {renderWithLtrNumbers(copy.tdeeDesc)}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {copy.tdeePills.map((pill) => (
                <span
                  key={pill}
                  className="rounded-lg border border-emerald-200 bg-white/80 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
                >
                  {renderWithLtrNumbers(pill)}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between gap-3 border-t border-emerald-200/60 pt-4 dark:border-slate-800">
            <Link
              href={`/${locale}/calculators/precision-tdee-recomp-simulator`}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
            >
              <span>{renderRtlBidi(copy.tdeeCta)}</span>
              <span aria-hidden="true" className={isRtl ? "rotate-180 inline-block" : ""}>→</span>
            </Link>
          </div>
        </article>

        {/* Card D: E-Commerce Unit Economics, ROAS & Break-Even Simulator */}
        <article className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-white via-indigo-50/35 to-white p-6 shadow-sm transition hover:border-indigo-400 hover:shadow-lg dark:border-indigo-500/25 dark:from-[#0d1924] dark:via-[#131b2e] dark:to-[#0a1520] dark:hover:border-indigo-400/60">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-600 ring-1 ring-indigo-500/30 dark:text-indigo-300">
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="9" cy="21" r="1" />
                    <circle cx="20" cy="21" r="1" />
                    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                  </svg>
                </span>
                <span className="rounded-md bg-indigo-500/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-indigo-800 dark:text-indigo-300">
                  {renderRtlBidi(copy.ecomBadge)}
                </span>
              </div>
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {renderWithLtrNumbers(copy.ecomStatsLabel)}
              </span>
            </div>

            <div>
              <h3 className="text-lg font-extrabold leading-snug text-slate-950 transition group-hover:text-indigo-700 dark:text-white dark:group-hover:text-indigo-300 sm:text-xl">
                {renderRtlBidi(copy.ecomTitle)}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {renderWithLtrNumbers(copy.ecomDesc)}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {copy.ecomPills.map((pill) => (
                <span
                  key={pill}
                  className="rounded-lg border border-indigo-200 bg-white/80 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
                >
                  {renderWithLtrNumbers(pill)}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between gap-3 border-t border-indigo-200/60 pt-4 dark:border-slate-800">
            <Link
              href={`/${locale}/calculators/ecommerce-unit-economics-roas-simulator`}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
            >
              <span>{renderRtlBidi(copy.ecomCta)}</span>
              <span aria-hidden="true" className={isRtl ? "rotate-180 inline-block" : ""}>→</span>
            </Link>
          </div>
        </article>
      </div>
    </section>
  );
}
