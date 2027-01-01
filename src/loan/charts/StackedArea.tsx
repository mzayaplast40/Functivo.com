"use client";

import React, { useMemo, useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import type { ScheduleResult } from "../engine/types";
import { fromMinor } from "../engine/money";
import type { LoanLocaleBundle } from "../i18n/types";
import { buildAreaPath, formatCompactCurrency, formatCurrency, niceTicks } from "./svg";

export function StackedArea({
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
  const [mode, setMode] = useState<"yearly" | "monthly">("yearly");
  const [includeEscrow, setIncludeEscrow] = useState(false);
  const [showTable, setShowTable] = useState(false);

  const W = 720;
  const H = 250;
  const pad = { top: 20, right: 20, bottom: 34, left: 66 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const data = useMemo(() => {
    if (mode === "yearly") {
      return schedule.yearly.map((y) => ({
        label: String(y.calendarYear),
        principal: fromMinor(y.principalMinor + y.extraMinor + y.lumpMinor, currency),
        interest: fromMinor(y.interestMinor, currency),
        escrow: includeEscrow ? fromMinor(y.escrowMinor + y.pmiMinor, currency) : 0,
      }));
    }
    const step = Math.max(1, Math.ceil(schedule.rows.length / 180));
    const rows = [];
    for (let i = 0; i < schedule.rows.length; i += step) {
      const r = schedule.rows[i];
      rows.push({
        label: `#${r.period}`,
        principal: fromMinor(r.principalMinor + r.extraMinor + r.lumpMinor, currency),
        interest: fromMinor(r.interestMinor, currency),
        escrow: includeEscrow ? fromMinor(r.escrowTaxMinor + r.escrowInsuranceMinor + r.escrowHoaMinor + r.pmiMinor, currency) : 0,
      });
    }
    return rows;
  }, [schedule, mode, includeEscrow, currency]);

  const maxTotal = Math.max(
    1,
    ...data.map((d) => d.principal + d.interest + d.escrow)
  );
  const ticks = niceTicks(0, maxTotal, 4);
  const yTop = Math.max(maxTotal, ticks[ticks.length - 1] || maxTotal);

  const sy = (v: number) => pad.top + plotH - (yTop > 0 ? (v / yTop) * plotH : 0);
  const sx = (i: number) => pad.left + (data.length <= 1 ? plotW / 2 : (i / (data.length - 1)) * plotW);

  const pArea =
    mode === "monthly" && data.length > 1
      ? buildAreaPath(
          data.map((d, i) => ({ x: sx(i), y: sy(d.principal) })),
          data.map((_, i) => ({ x: sx(i), y: sy(0) }))
        )
      : "";
  const iArea =
    mode === "monthly" && data.length > 1
      ? buildAreaPath(
          data.map((d, i) => ({ x: sx(i), y: sy(d.principal + d.interest) })),
          data.map((d, i) => ({ x: sx(i), y: sy(d.principal) }))
        )
      : "";
  const eArea =
    mode === "monthly" && includeEscrow && data.length > 1
      ? buildAreaPath(
          data.map((d, i) => ({ x: sx(i), y: sy(d.principal + d.interest + d.escrow) })),
          data.map((d, i) => ({ x: sx(i), y: sy(d.principal + d.interest) }))
        )
      : "";

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0d1924]">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">{copy.chartStackedTitle}</h3>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => setMode("yearly")}
            className={`rounded-md px-2.5 py-1 text-[11px] font-semibold ${mode === "yearly" ? "bg-amber-500 text-slate-950" : "border border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300"}`}
          >
            {copy.chartStackedYearly}
          </button>
          <button
            type="button"
            onClick={() => setMode("monthly")}
            className={`rounded-md px-2.5 py-1 text-[11px] font-semibold ${mode === "monthly" ? "bg-amber-500 text-slate-950" : "border border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300"}`}
          >
            {copy.chartStackedMonthly}
          </button>
          <label className="inline-flex items-center gap-1 text-[11px] text-slate-600 dark:text-slate-300">
            <input type="checkbox" checked={includeEscrow} onChange={(e) => setIncludeEscrow(e.target.checked)} />
            {copy.chartEscrow}
          </label>
          <button
            type="button"
            onClick={() => setShowTable((v) => !v)}
            className="rounded-md border border-slate-200 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:border-slate-700 dark:text-slate-300"
          >
            {showTable ? copy.hideDataTable : copy.viewDataTable}
          </button>
        </div>
      </div>

      <div className="mb-2 flex flex-wrap gap-3 text-xs">
        <span className="inline-flex items-center gap-1.5 text-teal-600 dark:text-teal-400">
          <span className="h-2.5 w-2.5 rounded-sm bg-teal-500" /> {copy.chartPrincipal}
        </span>
        <span className="inline-flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
          <span className="h-2.5 w-2.5 rounded-sm bg-amber-500" /> {copy.chartInterest}
        </span>
        {includeEscrow && (
          <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
            <span className="h-2.5 w-2.5 rounded-sm bg-slate-400" /> {copy.chartEscrow}
          </span>
        )}
      </div>

      <div className="overflow-hidden" dir="ltr">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={copy.chartStackedTitle}>
          {ticks.map((t) => {
            const y = sy(t);
            return (
              <g key={t}>
                <line x1={pad.left} x2={W - pad.right} y1={y} y2={y} stroke="currentColor" strokeOpacity="0.1" />
                <text x={pad.left - 8} y={y + 4} textAnchor="end" fontSize="10" className="fill-slate-500 dark:fill-slate-400">
                  {formatCompactCurrency(t, currency, locale)}
                </text>
              </g>
            );
          })}

          {mode === "yearly" ? (
            data.map((d, i) => {
              const barW = Math.max(2, plotW / Math.max(1, data.length) - 2);
              const x = pad.left + (i / Math.max(1, data.length)) * plotW + 1;
              const yP = sy(d.principal);
              const hP = Math.max(0, sy(0) - yP);
              const yI = sy(d.principal + d.interest);
              const hI = Math.max(0, yP - yI);
              const yE = sy(d.principal + d.interest + d.escrow);
              const hE = Math.max(0, yI - yE);
              return (
                <g key={d.label}>
                  <rect x={x} y={yP} width={barW} height={hP} fill="#14b8a6" rx="1" />
                  <rect x={x} y={yI} width={barW} height={hI} fill="#f59e0b" rx="1" />
                  {includeEscrow && hE > 0 && <rect x={x} y={yE} width={barW} height={hE} fill="#94a3b8" rx="1" />}
                  {(i === 0 || i === data.length - 1 || i % Math.max(1, Math.ceil(data.length / 6)) === 0) && (
                    <text x={x + barW / 2} y={H - 10} textAnchor="middle" fontSize="9.5" className="fill-slate-500 dark:fill-slate-400">
                      {d.label}
                    </text>
                  )}
                </g>
              );
            })
          ) : (
            <>
              <path d={pArea} fill="#14b8a6" fillOpacity="0.85" />
              <path d={iArea} fill="#f59e0b" fillOpacity="0.82" />
              {includeEscrow && <path d={eArea} fill="#94a3b8" fillOpacity="0.7" />}
            </>
          )}
        </svg>
      </div>

      {showTable && (
        <div className="mt-3 max-h-56 overflow-auto rounded-lg border border-slate-200 dark:border-slate-700">
          <table className="w-full text-xs">
            <thead className="sticky top-0 bg-slate-100 dark:bg-slate-800">
              <tr>
                <th className="px-2 py-1 text-start">{copy.colDate}</th>
                <th className="px-2 py-1 text-end">{copy.chartPrincipal}</th>
                <th className="px-2 py-1 text-end">{copy.chartInterest}</th>
                {includeEscrow && <th className="px-2 py-1 text-end">{copy.chartEscrow}</th>}
              </tr>
            </thead>
            <tbody>
              {data.slice(0, 60).map((r) => (
                <tr key={r.label} className="border-t border-slate-100 dark:border-slate-800">
                  <td className="px-2 py-1">{r.label}</td>
                  <td className="px-2 py-1 text-end tabular-nums"><bdi dir="ltr">{formatCurrency(r.principal, currency, locale)}</bdi></td>
                  <td className="px-2 py-1 text-end tabular-nums"><bdi dir="ltr">{formatCurrency(r.interest, currency, locale)}</bdi></td>
                  {includeEscrow && <td className="px-2 py-1 text-end tabular-nums"><bdi dir="ltr">{formatCurrency(r.escrow, currency, locale)}</bdi></td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
