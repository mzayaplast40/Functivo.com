"use client";

import React from "react";
import type { CycleCalendar } from "@/lib/calc-suites/types";

const TAG_STYLES: Record<CycleCalendar["days"][number]["tag"], string> = {
  period:
    "border-rose-300 bg-rose-500/15 text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/20 dark:text-rose-200",
  fertile:
    "border-emerald-300 bg-emerald-500/15 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/20 dark:text-emerald-200",
  ovulation:
    "border-violet-500 bg-violet-600 text-white shadow-sm ring-2 ring-violet-400/40 dark:border-violet-400 dark:bg-violet-500",
  next:
    "border-sky-300 bg-sky-500/15 text-sky-700 dark:border-sky-500/40 dark:bg-sky-500/20 dark:text-sky-200",
  normal:
    "border-slate-200/80 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400",
};

export function CycleCalendarCard({ calendar }: { calendar: CycleCalendar }) {
  return (
    <div className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
          {calendar.title}
        </div>
        <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium text-slate-600 dark:text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
            {calendar.legend.period}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            {calendar.legend.fertile}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-violet-600 ring-2 ring-violet-300/60" />
            {calendar.legend.ovulation}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
            {calendar.legend.next}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {calendar.days.map((d) => (
          <div
            key={`${d.dayNum}-${d.dateLabel}`}
            title={d.tooltip || `${d.dayNum} — ${d.dateLabel}`}
            className={`flex flex-col items-center justify-center rounded-lg border px-1 py-2 text-center transition hover:scale-[1.03] ${TAG_STYLES[d.tag]}`}
          >
            <span className="text-xs font-bold leading-none tabular-nums">
              {d.tag === "ovulation" ? `★ ${d.dayNum}` : d.dayNum}
            </span>
            <span className="mt-1 text-[9px] leading-none opacity-85 tabular-nums">
              {d.dateLabel}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
