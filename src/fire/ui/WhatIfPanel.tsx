"use client";

import React, { useMemo } from "react";
import type { FireInput } from "../engine/types";
import type { RandomMatrix } from "../engine/prng";
import {
  computeOneMoreYear,
  computeSpendingAgeHeatmap,
  computeTornadoSensitivity,
  solveMaxSustainableSpending,
  solveMinSafeRetirementAge,
} from "../engine/solvers";
import type { FireLocaleBundle } from "../i18n/types";
import { Tornado } from "../charts/Tornado";
import { Heatmap } from "../charts/Heatmap";
import { formatFullCurrency } from "../charts/svg";

interface WhatIfPanelProps {
  input: FireInput;
  onChange: (patch: Partial<FireInput>) => void;
  matrix: RandomMatrix | null;
  currency: string;
  intlTag: string;
  copy: FireLocaleBundle;
}

export function WhatIfPanel({
  input,
  onChange,
  matrix,
  currency,
  intlTag,
  copy,
}: WhatIfPanelProps) {
  const fmt = (v: number) => formatFullCurrency(v, currency, intlTag);

  const solvers = useMemo(() => {
    const minAge = solveMinSafeRetirementAge(input, matrix, input.targetSuccessPct);
    const maxSpend = solveMaxSustainableSpending(input, matrix, input.targetSuccessPct);
    const oneMore = computeOneMoreYear(input, matrix);
    return { minAge, maxSpend, oneMore };
  }, [input, matrix]);

  const tornado = useMemo(() => computeTornadoSensitivity(input, matrix, 10), [input, matrix]);
  const heatmap = useMemo(() => computeSpendingAgeHeatmap(input, matrix), [input, matrix]);

  const sliders: Array<{
    key: keyof FireInput;
    label: string;
    min: number;
    max: number;
    step: number;
    val: number;
    suffix: string;
  }> = [
    { key: "retirementAge", label: copy.labels.retirementAge, min: Math.max(18, input.currentAge), max: Math.min(90, input.planningAge - 1), step: 1, val: input.retirementAge, suffix: "" },
    { key: "monthlyContribution", label: copy.labels.monthlyContribution, min: 0, max: Math.max(10000, input.monthlyContribution * 2), step: 100, val: input.monthlyContribution, suffix: "" },
    { key: "annualExpenses", label: copy.labels.annualExpenses, min: 10000, max: Math.max(150000, input.annualExpenses * 2), step: 1000, val: input.annualExpenses, suffix: "" },
    { key: "swrPct", label: copy.labels.swrPct, min: 2, max: 7, step: 0.1, val: input.swrPct, suffix: "%" },
    { key: "nominalReturnPct", label: copy.labels.nominalReturnPct, min: 0, max: 14, step: 0.25, val: input.nominalReturnPct, suffix: "%" },
    { key: "inflationPct", label: copy.labels.inflationPct, min: 0, max: 10, step: 0.25, val: input.inflationPct, suffix: "%" },
  ];

  return (
    <div className="space-y-4">
      {/* Live What-If Sliders */}
      <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2 dark:border-slate-800 dark:bg-[#08111a]/80">
        {sliders.map((s) => (
          <label key={String(s.key)} className="block space-y-1">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold text-slate-700 dark:text-slate-300">{s.label}</span>
              <bdi dir="ltr" className="font-bold tabular-nums text-amber-600 dark:text-amber-400">
                {s.val}{s.suffix}
              </bdi>
            </div>
            <input
              type="range"
              dir="ltr"
              min={s.min}
              max={s.max}
              step={s.step}
              value={s.val}
              onChange={(e) => onChange({ [s.key]: Number(e.target.value) } as Partial<FireInput>)}
              className="w-full accent-amber-500"
            />
          </label>
        ))}
      </div>

      {/* Solvers */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#08111a]/80">
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {copy.outputs.minSafeRetAge} (≥<bdi dir="ltr">{input.targetSuccessPct}%</bdi>)
          </div>
          <div className="mt-1 text-xl font-extrabold tabular-nums text-slate-950 dark:text-white">
            <bdi dir="ltr">{solvers.minAge !== null ? solvers.minAge : copy.outputs.notReachable}</bdi>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#08111a]/80">
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {copy.outputs.maxSafeSpend} (≥<bdi dir="ltr">{input.targetSuccessPct}%</bdi>)
          </div>
          <div className="mt-1 text-xl font-extrabold tabular-nums text-emerald-600 dark:text-emerald-400">
            <bdi dir="ltr">{fmt(solvers.maxSpend)}</bdi>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#08111a]/80">
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {copy.outputs.oneMoreYearDelta}
          </div>
          <div className="mt-1 text-xl font-extrabold tabular-nums text-sky-600 dark:text-sky-400">
            <bdi dir="ltr">+{solvers.oneMore.deltaSuccessPct.toFixed(1)} pp</bdi>
          </div>
          <div className="text-[10px] text-slate-500 dark:text-slate-400">
            {copy.outputs.impliedSwr}: <bdi dir="ltr">{solvers.oneMore.baseImpliedSwrPct.toFixed(2)}% → {solvers.oneMore.plusOneImpliedSwrPct.toFixed(2)}%</bdi>
          </div>
        </div>
      </div>

      <Tornado rows={tornado} copy={copy} />
      <Heatmap
        data={heatmap}
        greenThreshold={input.successGreenPct}
        amberThreshold={input.successAmberPct}
        copy={copy}
      />
    </div>
  );
}
