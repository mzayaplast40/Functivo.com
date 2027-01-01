"use client";

import React from "react";
import type { TornadoRow } from "../engine/solvers";
import type { FireLocaleBundle } from "../i18n/types";
import { linearScale } from "./svg";

interface TornadoProps {
  rows: readonly TornadoRow[];
  copy: FireLocaleBundle;
}

export function Tornado({ rows, copy }: TornadoProps) {
  if (rows.length === 0) return null;
  const labelMap: Record<string, string> = {
    annualExpenses: copy.labels.annualExpenses,
    nominalReturnPct: copy.labels.nominalReturnPct,
    monthlyContribution: copy.labels.monthlyContribution,
    inflationPct: copy.labels.inflationPct,
    volatilityPct: copy.labels.volatilityPct,
    retirementAge: copy.labels.retirementAge,
  };

  const svgW = 580;
  const rowH = 34;
  const pad = { top: 20, right: 24, bottom: 26, left: 168 };
  const svgH = pad.top + pad.bottom + rows.length * rowH;
  const plotW = svgW - pad.left - pad.right;

  const base = rows[0].baseSuccessPct;
  const maxDelta = Math.max(
    10,
    ...rows.map((r) => Math.max(Math.abs(r.lowSuccessPct - base), Math.abs(r.highSuccessPct - base)))
  );
  const xOf = linearScale(base - maxDelta, base + maxDelta, pad.left, pad.left + plotW);
  const centerX = xOf(base);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#08111a]/80">
      <h3 className="mb-2 text-sm font-bold text-slate-900 dark:text-white">{copy.charts.tornadoTitle}</h3>
      <div className="relative overflow-x-auto" dir="ltr">
        <svg viewBox={`0 0 ${svgW} ${svgH}`} className="h-auto w-full min-w-[420px]" role="img" aria-label={copy.charts.tornadoAria}>
          <line x1={centerX} y1={pad.top - 4} x2={centerX} y2={svgH - pad.bottom} stroke="#94a3b8" strokeWidth="1.25" strokeDasharray="3 3" />
          {rows.map((r, i) => {
            const y = pad.top + i * rowH + 6;
            const loX = xOf(Math.min(r.lowSuccessPct, r.highSuccessPct));
            const hiX = xOf(Math.max(r.lowSuccessPct, r.highSuccessPct));
            return (
              <g key={r.key}>
                <text x={pad.left - 8} y={y + 13} textAnchor="end" className="fill-slate-700 text-[10.5px] font-medium dark:fill-slate-300">
                  {labelMap[r.key] ?? r.key}
                </text>
                <rect x={loX} y={y} width={Math.max(2, centerX - loX)} height="18" rx="3" fill="#f43f5e" opacity="0.8" />
                <rect x={centerX} y={y} width={Math.max(2, hiX - centerX)} height="18" rx="3" fill="#10b981" opacity="0.8" />
                <text x={hiX + 4} y={y + 12.5} className="fill-slate-500 text-[9.5px] dark:fill-slate-400">
                  {r.swingPct.toFixed(1)} pp
                </text>
              </g>
            );
          })}
          <text x={centerX} y={svgH - 6} textAnchor="middle" className="fill-slate-500 text-[10px] dark:fill-slate-400">
            Base {base.toFixed(1)}%
          </text>
        </svg>
      </div>
    </div>
  );
}
