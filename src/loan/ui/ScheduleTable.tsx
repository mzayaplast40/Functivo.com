"use client";

import React, { useMemo, useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import type { ScheduleResult } from "../engine/types";
import { fromMinor } from "../engine/money";
import { formatCurrency } from "../charts/svg";
import type { LoanLocaleBundle } from "../i18n/types";

const PAGE_SIZE = 24;

export function ScheduleTable({
  schedule,
  currency,
  locale,
  copy,
}: {
  schedule: ScheduleResult;
  currency: string;
  locale: LocaleCode;
  copy: LoanLocaleBundle;
}) {
  const [view, setView] = useState<"monthly" | "yearly">("monthly");
  const [yearFilter, setYearFilter] = useState<string>("all");
  const [page, setPage] = useState(0);

  const years = useMemo(
    () => Array.from(new Set(schedule.rows.map((r) => r.dueDate.slice(0, 4)))),
    [schedule.rows]
  );

  const filteredRows = useMemo(() => {
    if (yearFilter === "all") return schedule.rows;
    return schedule.rows.filter((r) => r.dueDate.startsWith(yearFilter));
  }, [schedule.rows, yearFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const pageRows = filteredRows.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0d1924]">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 print:hidden">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => { setView("monthly"); setPage(0); }}
            className={`rounded-lg px-3 py-1 text-xs font-semibold ${view === "monthly" ? "bg-amber-500 text-slate-950" : "border border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300"}`}
          >
            {copy.monthlyView}
          </button>
          <button
            type="button"
            onClick={() => setView("yearly")}
            className={`rounded-lg px-3 py-1 text-xs font-semibold ${view === "yearly" ? "bg-amber-500 text-slate-950" : "border border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300"}`}
          >
            {copy.yearlyView}
          </button>
        </div>

        <div className="flex items-center gap-2">
          {view === "monthly" && (
            <select
              aria-label={copy.filterYearLabel}
              value={yearFilter}
              onChange={(e) => { setYearFilter(e.target.value); setPage(0); }}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
            >
              <option value="all">{copy.allYears}</option>
              {years.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          )}
          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {copy.printBtn}
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
        {view === "monthly" ? (
          <table className="w-full min-w-[760px] text-xs">
            <thead className="sticky top-0 bg-slate-100 text-slate-700 dark:bg-slate-800/90 dark:text-slate-200">
              <tr>
                <th className="px-2.5 py-2 text-start">{copy.colPeriod}</th>
                <th className="px-2.5 py-2 text-start">{copy.colDate}</th>
                <th className="px-2.5 py-2 text-end">{copy.colOpening}</th>
                <th className="px-2.5 py-2 text-end">{copy.colPayment}</th>
                <th className="px-2.5 py-2 text-end">{copy.colInterest}</th>
                <th className="px-2.5 py-2 text-end">{copy.colPrincipal}</th>
                <th className="px-2.5 py-2 text-end">{copy.colExtra}/{copy.colLump}</th>
                <th className="px-2.5 py-2 text-end">{copy.colClosing}</th>
                <th className="px-2.5 py-2 text-end">{copy.colRate}</th>
              </tr>
            </thead>
            <tbody>
              {pageRows.map((r) => (
                <tr key={r.period} className="border-t border-slate-100 hover:bg-slate-50 dark:border-slate-800/80 dark:hover:bg-slate-800/40">
                  <td className="px-2.5 py-1.5 font-medium tabular-nums">{r.period}</td>
                  <td className="px-2.5 py-1.5"><bdi dir="ltr">{r.dueDate}</bdi></td>
                  <td className="px-2.5 py-1.5 text-end tabular-nums"><bdi dir="ltr">{formatCurrency(fromMinor(r.openingMinor, currency), currency, locale)}</bdi></td>
                  <td className="px-2.5 py-1.5 text-end tabular-nums"><bdi dir="ltr">{formatCurrency(fromMinor(r.scheduledPaymentMinor, currency), currency, locale)}</bdi></td>
                  <td className="px-2.5 py-1.5 text-end tabular-nums text-amber-700 dark:text-amber-300"><bdi dir="ltr">{formatCurrency(fromMinor(r.interestMinor, currency), currency, locale)}</bdi></td>
                  <td className="px-2.5 py-1.5 text-end tabular-nums text-teal-700 dark:text-teal-300"><bdi dir="ltr">{formatCurrency(fromMinor(r.principalMinor, currency), currency, locale)}</bdi></td>
                  <td className="px-2.5 py-1.5 text-end tabular-nums"><bdi dir="ltr">{formatCurrency(fromMinor(r.extraMinor + r.lumpMinor, currency), currency, locale)}</bdi></td>
                  <td className="px-2.5 py-1.5 text-end font-semibold tabular-nums"><bdi dir="ltr">{formatCurrency(fromMinor(r.closingMinor, currency), currency, locale)}</bdi></td>
                  <td className="px-2.5 py-1.5 text-end tabular-nums"><bdi dir="ltr">{r.annualRatePct.toFixed(2)}%</bdi></td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table className="w-full min-w-[640px] text-xs">
            <thead className="sticky top-0 bg-slate-100 text-slate-700 dark:bg-slate-800/90 dark:text-slate-200">
              <tr>
                <th className="px-2.5 py-2 text-start">{copy.colDate}</th>
                <th className="px-2.5 py-2 text-end">{copy.colPayment}</th>
                <th className="px-2.5 py-2 text-end">{copy.colPrincipal}</th>
                <th className="px-2.5 py-2 text-end">{copy.colInterest}</th>
                <th className="px-2.5 py-2 text-end">{copy.colExtra}/{copy.colLump}</th>
                <th className="px-2.5 py-2 text-end">{copy.colClosing}</th>
                <th className="px-2.5 py-2 text-end">%</th>
              </tr>
            </thead>
            <tbody>
              {schedule.yearly.map((y) => (
                <tr key={y.loanYear} className="border-t border-slate-100 dark:border-slate-800/80">
                  <td className="px-2.5 py-1.5 font-medium"><bdi dir="ltr">{y.calendarYear}</bdi></td>
                  <td className="px-2.5 py-1.5 text-end tabular-nums"><bdi dir="ltr">{formatCurrency(fromMinor(y.paymentsMinor, currency), currency, locale)}</bdi></td>
                  <td className="px-2.5 py-1.5 text-end tabular-nums text-teal-700 dark:text-teal-300"><bdi dir="ltr">{formatCurrency(fromMinor(y.principalMinor, currency), currency, locale)}</bdi></td>
                  <td className="px-2.5 py-1.5 text-end tabular-nums text-amber-700 dark:text-amber-300"><bdi dir="ltr">{formatCurrency(fromMinor(y.interestMinor, currency), currency, locale)}</bdi></td>
                  <td className="px-2.5 py-1.5 text-end tabular-nums"><bdi dir="ltr">{formatCurrency(fromMinor(y.extraMinor + y.lumpMinor, currency), currency, locale)}</bdi></td>
                  <td className="px-2.5 py-1.5 text-end font-semibold tabular-nums"><bdi dir="ltr">{formatCurrency(fromMinor(y.closingMinor, currency), currency, locale)}</bdi></td>
                  <td className="px-2.5 py-1.5 text-end tabular-nums"><bdi dir="ltr">{y.repaidPct.toFixed(1)}%</bdi></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {view === "monthly" && totalPages > 1 && (
        <div className="mt-3 flex items-center justify-between text-xs print:hidden">
          <button
            type="button"
            disabled={safePage === 0}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            className="rounded-lg border border-slate-300 px-3 py-1 disabled:opacity-40 dark:border-slate-700"
          >
            {copy.prevPage}
          </button>
          <span className="text-slate-600 dark:text-slate-400">
            {copy.pageLabel} <bdi dir="ltr">{safePage + 1} / {totalPages}</bdi> ({filteredRows.length})
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages - 1}
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            className="rounded-lg border border-slate-300 px-3 py-1 disabled:opacity-40 dark:border-slate-700"
          >
            {copy.nextPage}
          </button>
        </div>
      )}
    </div>
  );
}
