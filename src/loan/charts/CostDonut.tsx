"use client";

import React from "react";
import type { LocaleCode } from "@/i18n/translations";
import type { ScheduleResult } from "../engine/types";
import { fromMinor } from "../engine/money";
import type { LoanLocaleBundle } from "../i18n/types";
import { describeArc, formatCompactCurrency, formatCurrency } from "./svg";

export function CostDonut({
  schedule,
  feesMinor,
  currency,
  locale,
  copy,
  title,
}: {
  schedule: ScheduleResult;
  feesMinor: number;
  currency: string;
  locale: LocaleCode;
  copy: LoanLocaleBundle;
  title?: string;
}) {
  const slices = [
    { key: "principal", label: copy.chartPrincipal, value: fromMinor(schedule.effectivePrincipalMinor, currency), color: "#14b8a6" },
    { key: "interest", label: copy.chartInterest, value: fromMinor(schedule.totalInterestMinor, currency), color: "#f59e0b" },
    { key: "fees", label: copy.chartFees, value: fromMinor(feesMinor + schedule.totalPenaltyMinor, currency), color: "#6366f1" },
    { key: "escrow", label: copy.chartEscrow, value: fromMinor(schedule.totalEscrowMinor, currency), color: "#64748b" },
    { key: "pmi", label: copy.chartPmi, value: fromMinor(schedule.totalPmiMinor, currency), color: "#f43f5e" },
  ].filter((s) => s.value > 0);

  const total = slices.reduce((sum, s) => sum + s.value, 0) || 1;
  const cx = 100;
  const cy = 100;
  let angle = -Math.PI / 2;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0d1924]">
      <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">{title ?? copy.chartDonutTitle}</h3>
      <div className="flex flex-col items-center gap-4 sm:flex-row">
        <div className="shrink-0" dir="ltr">
          <svg viewBox="0 0 200 200" className="h-44 w-44" role="img" aria-label={title ?? copy.chartDonutTitle}>
            {slices.map((s) => {
              const sweep = (s.value / total) * Math.PI * 2;
              const path = describeArc(cx, cy, 86, 56, angle, angle + sweep);
              angle += sweep;
              return <path key={s.key} d={path} fill={s.color} />;
            })}
            <text x={cx} y={cy - 4} textAnchor="middle" fontSize="11" className="fill-slate-500 dark:fill-slate-400">
              Total
            </text>
            <text x={cx} y={cy + 14} textAnchor="middle" fontSize="15" fontWeight="700" className="fill-slate-900 dark:fill-white">
              {formatCompactCurrency(total, currency, locale)}
            </text>
          </svg>
        </div>
        <div className="w-full space-y-2 text-xs">
          {slices.map((s) => {
            const pct = (s.value / total) * 100;
            return (
              <div key={s.key} className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 text-slate-700 dark:text-slate-300">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: s.color }} />
                  {s.label}
                </span>
                <span className="tabular-nums text-slate-900 dark:text-white">
                  <bdi dir="ltr" className="font-semibold">{formatCurrency(s.value, currency, locale)}</bdi>{" "}
                  <span className="text-slate-500 dark:text-slate-400">(<bdi dir="ltr">{pct.toFixed(1)}%</bdi>)</span>
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
