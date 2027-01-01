"use client";

import React, { useMemo } from "react";
import { parseSafeNumber, type FireInput } from "../engine/types";
import type { RandomMatrix } from "../engine/prng";
import { calculateFireNumbers } from "../engine/fireNumbers";
import { runDeterministicProjection } from "../engine/projection";
import { runMonteCarloSync } from "../engine/montecarlo";
import type { FireLocaleBundle } from "../i18n/types";
import { formatFullCurrency } from "../charts/svg";

interface ScenarioCompareProps {
  inputA: FireInput;
  inputB: FireInput;
  onChangeB: (patch: Partial<FireInput>) => void;
  onCopyAToB: () => void;
  onResetB: () => void;
  matrix: RandomMatrix | null;
  intlTag: string;
  copy: FireLocaleBundle;
}

export function ScenarioCompare({
  inputA,
  inputB,
  onChangeB,
  onCopyAToB,
  onResetB,
  matrix,
  intlTag,
  copy,
}: ScenarioCompareProps) {
  const fmt = (v: number) => formatFullCurrency(v, inputA.currency, intlTag);

  const stats = useMemo(() => {
    const fireA = calculateFireNumbers(inputA);
    const fireB = calculateFireNumbers(inputB);
    const detA = runDeterministicProjection(inputA);
    const detB = runDeterministicProjection(inputB);
    const fastN = Math.min(inputA.iterations, 400);
    const mcA = runMonteCarloSync(inputA, matrix, { skipStressTest: true, maxIterations: fastN });
    const mcB = runMonteCarloSync(inputB, matrix, { skipStressTest: true, maxIterations: fastN });
    return { fireA, fireB, detA, detB, mcA, mcB };
  }, [inputA, inputB, matrix]);

  const rows: Array<{
    label: string;
    a: number;
    b: number;
    dispA: string;
    dispB: string;
    betterWhen: "higher" | "lower";
  }> = [
    {
      label: copy.outputs.fireReal,
      a: stats.fireA.fireReal,
      b: stats.fireB.fireReal,
      dispA: fmt(stats.fireA.fireReal),
      dispB: fmt(stats.fireB.fireReal),
      betterWhen: "lower",
    },
    {
      label: copy.outputs.fiAge,
      a: stats.detA.fiAge ?? 999,
      b: stats.detB.fiAge ?? 999,
      dispA: stats.detA.fiAge !== null ? stats.detA.fiAge.toFixed(1) : "—",
      dispB: stats.detB.fiAge !== null ? stats.detB.fiAge.toFixed(1) : "—",
      betterWhen: "lower",
    },
    {
      label: copy.outputs.successRate,
      a: stats.mcA.successRatePct,
      b: stats.mcB.successRatePct,
      dispA: `${stats.mcA.successRatePct.toFixed(1)}%`,
      dispB: `${stats.mcB.successRatePct.toFixed(1)}%`,
      betterWhen: "higher",
    },
    {
      label: copy.outputs.terminalP10,
      a: stats.mcA.terminalP10Real,
      b: stats.mcB.terminalP10Real,
      dispA: fmt(stats.mcA.terminalP10Real),
      dispB: fmt(stats.mcB.terminalP10Real),
      betterWhen: "higher",
    },
    {
      label: copy.outputs.terminalMedian,
      a: stats.mcA.terminalP50Real,
      b: stats.mcB.terminalP50Real,
      dispA: fmt(stats.mcA.terminalP50Real),
      dispB: fmt(stats.mcB.terminalP50Real),
      betterWhen: "higher",
    },
    {
      label: copy.outputs.terminalP90,
      a: stats.mcA.terminalP90Real,
      b: stats.mcB.terminalP90Real,
      dispA: fmt(stats.mcA.terminalP90Real),
      dispB: fmt(stats.mcB.terminalP90Real),
      betterWhen: "higher",
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
          {copy.labels.scenarioA} vs {copy.labels.scenarioB}
        </h3>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onCopyAToB}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
          >
            {copy.labels.copyAToB}
          </button>
          <button
            type="button"
            onClick={onResetB}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
          >
            {copy.labels.resetDefaults}
          </button>
        </div>
      </div>

      {/* Quick Scenario B Controls */}
      <div className="grid grid-cols-2 gap-3 rounded-xl border border-sky-300/70 bg-sky-50/40 p-4 sm:grid-cols-4 dark:border-sky-500/35 dark:bg-sky-500/5">
        <label className="block space-y-1">
          <span className="text-[11px] font-medium text-slate-700 dark:text-slate-300">{copy.labels.retirementAge} (B)</span>
          <input
            type="text"
            dir="ltr"
            value={inputB.retirementAge}
            onChange={(e) => onChangeB({ retirementAge: parseSafeNumber(e.target.value, inputB.retirementAge) })}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs tabular-nums dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-[11px] font-medium text-slate-700 dark:text-slate-300">{copy.labels.monthlyContribution} (B)</span>
          <input
            type="text"
            dir="ltr"
            value={inputB.monthlyContribution}
            onChange={(e) => onChangeB({ monthlyContribution: parseSafeNumber(e.target.value, inputB.monthlyContribution) })}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs tabular-nums dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-[11px] font-medium text-slate-700 dark:text-slate-300">{copy.labels.annualExpenses} (B)</span>
          <input
            type="text"
            dir="ltr"
            value={inputB.annualExpenses}
            onChange={(e) => onChangeB({ annualExpenses: parseSafeNumber(e.target.value, inputB.annualExpenses) })}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs tabular-nums dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-[11px] font-medium text-slate-700 dark:text-slate-300">{copy.labels.swrPct} (B)</span>
          <input
            type="text"
            dir="ltr"
            value={inputB.swrPct}
            onChange={(e) => onChangeB({ swrPct: parseSafeNumber(e.target.value, inputB.swrPct) })}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs tabular-nums dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
          />
        </label>
      </div>

      {/* Delta Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#08111a]/80">
        <table className="w-full min-w-[480px] text-xs">
          <thead className="bg-slate-50 dark:bg-slate-900/60">
            <tr>
              <th className="px-3.5 py-2 text-start">{copy.charts.colMetric}</th>
              <th className="px-3.5 py-2 text-end">{copy.labels.scenarioA}</th>
              <th className="px-3.5 py-2 text-end">{copy.labels.scenarioB}</th>
              <th className="px-3.5 py-2 text-center">{copy.charts.colStatus}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {rows.map((r) => {
              const diff = r.b - r.a;
              const isSame = Math.abs(diff) < 1e-4;
              const better = isSame ? null : r.betterWhen === "higher" ? diff > 0 : diff < 0;
              return (
                <tr key={r.label}>
                  <td className="px-3.5 py-2 font-medium text-slate-800 dark:text-slate-200">{r.label}</td>
                  <td className="px-3.5 py-2 text-end tabular-nums"><bdi dir="ltr">{r.dispA}</bdi></td>
                  <td className="px-3.5 py-2 text-end font-bold tabular-nums"><bdi dir="ltr">{r.dispB}</bdi></td>
                  <td className="px-3.5 py-2 text-center">
                    {better === null ? (
                      <span className="rounded bg-slate-200/70 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                        {copy.charts.same}
                      </span>
                    ) : better ? (
                      <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                        {copy.charts.better}
                      </span>
                    ) : (
                      <span className="rounded bg-rose-500/15 px-2 py-0.5 text-[10px] font-semibold text-rose-700 dark:text-rose-300">
                        {copy.charts.worse}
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
  );
}
