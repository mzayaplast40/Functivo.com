"use client";

import React from "react";
import type { FireLocaleBundle } from "../i18n/types";

interface GaugeProps {
  successRatePct: number;
  samplingErrorPct: number;
  greenThreshold: number;
  amberThreshold: number;
  copy: FireLocaleBundle;
}

export function Gauge({
  successRatePct,
  samplingErrorPct,
  greenThreshold,
  amberThreshold,
  copy,
}: GaugeProps) {
  const clamped = Math.max(0, Math.min(100, successRatePct));
  const r = 74;
  const cx = 100;
  const cy = 92;
  const circ = Math.PI * r;
  const dash = (clamped / 100) * circ;

  const isGreen = clamped >= greenThreshold;
  const isAmber = !isGreen && clamped >= amberThreshold;
  const stroke = isGreen ? "#10b981" : isAmber ? "#f59e0b" : "#f43f5e";
  const labelText = isGreen
    ? copy.outputs.bandHigh
    : isAmber
      ? copy.outputs.bandModerate
      : copy.outputs.bandLow;
  const badgeClass = isGreen
    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
    : isAmber
      ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
      : "bg-rose-500/15 text-rose-700 dark:text-rose-300";

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 text-center dark:border-slate-800 dark:bg-[#08111a]/80">
      <h3 className="mb-1 text-sm font-bold text-slate-900 dark:text-white">{copy.charts.gaugeTitle}</h3>
      <div className="mx-auto max-w-[220px]" dir="ltr">
        <svg viewBox="0 0 200 112" className="h-auto w-full" role="img" aria-label={copy.charts.gaugeAria}>
          <path
            d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
            fill="none"
            className="stroke-slate-200 dark:stroke-slate-800"
            strokeWidth="16"
            strokeLinecap="round"
          />
          <path
            d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
            fill="none"
            stroke={stroke}
            strokeWidth="16"
            strokeLinecap="round"
            strokeDasharray={`${dash} ${circ}`}
          />
          <text x={cx} y={cy - 16} textAnchor="middle" className="fill-slate-900 text-2xl font-extrabold dark:fill-white">
            {clamped.toFixed(1)}%
          </text>
          <text x={cx} y={cy + 3} textAnchor="middle" className="fill-slate-500 text-[10px] dark:fill-slate-400">
            ±{samplingErrorPct.toFixed(1)}% (95% CI)
          </text>
        </svg>
      </div>
      <div className="mt-1 inline-flex items-center gap-2">
        <span className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${badgeClass}`}>{labelText}</span>
        <span className="text-[11px] text-slate-500 dark:text-slate-400">{copy.outputs.samplingError}</span>
      </div>
    </div>
  );
}
