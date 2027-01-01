"use client";

import React from "react";
import type { HeatmapData } from "../engine/solvers";
import type { FireLocaleBundle } from "../i18n/types";

interface HeatmapProps {
  data: HeatmapData;
  greenThreshold: number;
  amberThreshold: number;
  copy: FireLocaleBundle;
}

export function Heatmap({ data, greenThreshold, amberThreshold, copy }: HeatmapProps) {
  if (data.cells.length === 0) return null;

  const cellClass = (v: number) => {
    if (v >= greenThreshold) return "bg-emerald-500/20 text-emerald-800 dark:text-emerald-200 border-emerald-500/30";
    if (v >= amberThreshold) return "bg-amber-500/20 text-amber-800 dark:text-amber-200 border-amber-500/30";
    return "bg-rose-500/20 text-rose-800 dark:text-rose-200 border-rose-500/30";
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#08111a]/80">
      <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">{copy.charts.heatmapTitle}</h3>
      <div className="overflow-x-auto" dir="ltr">
        <table className="w-full min-w-[380px] border-separate border-spacing-1 text-center text-xs" aria-label={copy.charts.heatmapAria}>
          <thead>
            <tr>
              <th className="px-2 py-1 text-start text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                Spend \ Age
              </th>
              {data.colLabels.map((c) => (
                <th key={c} className="px-2 py-1 text-[11px] font-bold text-slate-700 dark:text-slate-300">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.rowLabels.map((rLabel, ri) => (
              <tr key={rLabel}>
                <td className="px-2 py-1.5 text-start text-[11px] font-bold text-slate-700 dark:text-slate-300">
                  {rLabel}
                </td>
                {data.cells[ri].map((val, ci) => (
                  <td
                    key={ci}
                    className={`rounded-md border px-2 py-2 font-bold tabular-nums ${cellClass(val)}`}
                  >
                    <bdi dir="ltr">{val.toFixed(0)}%</bdi>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
