"use client";

import React from "react";
import type { GaugeZone, HealthGauge } from "@/lib/calc-suites/types";

const ZONE_BG: Record<GaugeZone["tone"], string> = {
  info: "bg-sky-500",
  safe: "bg-emerald-500",
  warn: "bg-amber-400",
  danger: "bg-rose-500",
};

const BADGE_STYLE: Record<GaugeZone["tone"], string> = {
  info: "border-sky-300 bg-sky-50 text-sky-800 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-200",
  safe: "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200",
  warn: "border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200",
  danger: "border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200",
};

export function HealthRiskGauge({ gauge }: { gauge: HealthGauge }) {
  const span = Math.max(0.0001, gauge.max - gauge.min);
  const clamped = Math.min(gauge.max, Math.max(gauge.min, gauge.value));
  const markerPct = ((clamped - gauge.min) / span) * 100;

  let prevEnd = gauge.min;
  const segments = gauge.zones.map((z) => {
    const start = Math.max(gauge.min, prevEnd);
    const end = Math.min(gauge.max, Math.max(start, z.end));
    prevEnd = end;
    const widthPct = ((end - start) / span) * 100;
    return { ...z, widthPct };
  });

  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-[#08111a]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          dir="ltr"
          className="font-mono text-sm font-extrabold tabular-nums text-slate-900 dark:text-white"
        >
          {gauge.value}
          {gauge.unit ? ` ${gauge.unit}` : ""}
        </span>
        <span
          className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-xs font-bold ${BADGE_STYLE[gauge.statusTone]}`}
        >
          {gauge.statusLabel}
        </span>
      </div>

      {/* Colored Risk Bar (always left-to-right numeric scale) */}
      <div className="relative pt-3 pb-1" dir="ltr">
        {/* Pointer Triangle */}
        <div
          className="absolute top-0 -translate-x-1/2 transition-all duration-300"
          style={{ left: `${markerPct}%` }}
          aria-hidden="true"
        >
          <div className="h-0 w-0 border-x-[6px] border-t-[8px] border-x-transparent border-t-slate-900 dark:border-t-white" />
        </div>

        <div className="flex h-4 w-full overflow-hidden rounded-full border border-slate-300/70 shadow-inner dark:border-slate-700">
          {segments.map((seg, i) => (
            <div
              key={`${seg.label}-${i}`}
              className={`${ZONE_BG[seg.tone]} h-full`}
              style={{ width: `${Math.max(0, seg.widthPct)}%` }}
              title={`${seg.label} (≤ ${seg.end})`}
            />
          ))}
        </div>

        {/* Zone Labels */}
        <div className="mt-1.5 flex w-full text-[11px] font-semibold text-slate-600 dark:text-slate-300">
          {segments.map((seg, i) => (
            <div
              key={`lbl-${seg.label}-${i}`}
              className="truncate px-0.5 text-center"
              style={{ width: `${Math.max(0, seg.widthPct)}%` }}
            >
              {seg.label}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
