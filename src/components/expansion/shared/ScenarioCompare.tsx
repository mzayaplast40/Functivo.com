"use client";

import React from "react";

export interface DeltaRow {
  key: string;
  label: string;
  displayA: string;
  displayB: string;
  valueA: number;
  valueB: number;
  formatDelta: (diff: number) => string;
  /** "lower" means B < A is better (e.g., bedtime caffeine). "higher" means B > A is better (e.g., calories burned). */
  betterWhen: "lower" | "higher" | "neutral";
}

interface ScenarioCompareProps {
  title: string;
  labelA: string;
  labelB: string;
  copyAToBLabel: string;
  resetLabel: string;
  onCopyAToB: () => void;
  onReset: () => void;
  panelA: React.ReactNode;
  panelB: React.ReactNode;
  deltaTitle: string;
  metricColLabel: string;
  deltaColLabel: string;
  pctColLabel: string;
  statusColLabel: string;
  betterLabel: string;
  worseLabel: string;
  sameLabel: string;
  rows: readonly DeltaRow[];
}

export function ScenarioCompare({
  title,
  labelA,
  labelB,
  copyAToBLabel,
  resetLabel,
  onCopyAToB,
  onReset,
  panelA,
  panelB,
  deltaTitle,
  metricColLabel,
  deltaColLabel,
  pctColLabel,
  statusColLabel,
  betterLabel,
  worseLabel,
  sameLabel,
  rows,
}: ScenarioCompareProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">{title}</h3>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onCopyAToB}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
          >
            {copyAToBLabel}
          </button>
          <button
            type="button"
            onClick={onReset}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
          >
            {resetLabel}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="space-y-3 rounded-xl border border-amber-300/70 bg-amber-50/40 p-4 dark:border-amber-500/35 dark:bg-amber-500/5">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500" aria-hidden="true" />
            <span className="text-xs font-bold uppercase tracking-wide text-amber-800 dark:text-amber-300">
              {labelA}
            </span>
          </div>
          {panelA}
        </div>

        <div className="space-y-3 rounded-xl border border-sky-300/70 bg-sky-50/40 p-4 dark:border-sky-500/35 dark:bg-sky-500/5">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-sky-500" aria-hidden="true" />
            <span className="text-xs font-bold uppercase tracking-wide text-sky-800 dark:text-sky-300">
              {labelB}
            </span>
          </div>
          {panelB}
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#08111a]/75">
        <div className="border-b border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-800 dark:border-slate-800 dark:text-slate-100">
          {deltaTitle}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[540px] text-start text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400">
                <th className="px-3.5 py-2 text-start">{metricColLabel}</th>
                <th className="px-3.5 py-2 text-end">{labelA}</th>
                <th className="px-3.5 py-2 text-end">{labelB}</th>
                <th className="px-3.5 py-2 text-end">{deltaColLabel}</th>
                <th className="px-3.5 py-2 text-end">{pctColLabel}</th>
                <th className="px-3.5 py-2 text-center">{statusColLabel}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {rows.map((r) => {
                const diff = r.valueB - r.valueA;
                const pct =
                  Math.abs(r.valueA) > 1e-9
                    ? (diff / r.valueA) * 100
                    : Math.abs(r.valueB) > 1e-9
                      ? null
                      : 0;
                const isSame = Math.abs(diff) < 1e-6;
                let verdict: "better" | "worse" | "same" = "same";
                if (!isSame && r.betterWhen !== "neutral") {
                  if (r.betterWhen === "lower") verdict = diff < 0 ? "better" : "worse";
                  if (r.betterWhen === "higher") verdict = diff > 0 ? "better" : "worse";
                }
                const sign = diff > 0 ? "+" : "";
                return (
                  <tr key={r.key} className="hover:bg-slate-50/70 dark:hover:bg-slate-900/30">
                    <td className="px-3.5 py-2 font-medium text-slate-800 dark:text-slate-200">
                      {r.label}
                    </td>
                    <td className="px-3.5 py-2 text-end tabular-nums text-slate-700 dark:text-slate-300">
                      <bdi dir="ltr">{r.displayA}</bdi>
                    </td>
                    <td className="px-3.5 py-2 text-end tabular-nums text-slate-700 dark:text-slate-300">
                      <bdi dir="ltr">{r.displayB}</bdi>
                    </td>
                    <td className="px-3.5 py-2 text-end font-semibold tabular-nums text-slate-900 dark:text-white">
                      <bdi dir="ltr">{`${sign}${r.formatDelta(diff)}`}</bdi>
                    </td>
                    <td className="px-3.5 py-2 text-end tabular-nums text-slate-600 dark:text-slate-400">
                      <bdi dir="ltr">{pct === null ? "—" : `${pct > 0 ? "+" : ""}${pct.toFixed(1)}%`}</bdi>
                    </td>
                    <td className="px-3.5 py-2 text-center">
                      {verdict === "better" && (
                        <span className="inline-flex rounded-md bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                          {betterLabel}
                        </span>
                      )}
                      {verdict === "worse" && (
                        <span className="inline-flex rounded-md bg-rose-500/15 px-2 py-0.5 text-[10px] font-semibold text-rose-700 dark:text-rose-300">
                          {worseLabel}
                        </span>
                      )}
                      {verdict === "same" && (
                        <span className="inline-flex rounded-md bg-slate-200/70 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                          {sameLabel}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
