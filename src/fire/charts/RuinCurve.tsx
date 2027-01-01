"use client";

import React, { useState } from "react";
import type { PercentilePoint } from "../engine/montecarlo";
import type { FireLocaleBundle } from "../i18n/types";
import { buildLinePath, linearScale, niceTicks } from "./svg";

interface RuinCurveProps {
  trajectory: readonly PercentilePoint[];
  copy: FireLocaleBundle;
}

export function RuinCurve({ trajectory, copy }: RuinCurveProps) {
  const [showTable, setShowTable] = useState(false);
  if (trajectory.length === 0) return null;

  const svgW = 520;
  const svgH = 220;
  const pad = { top: 18, right: 16, bottom: 34, left: 46 };
  const plotW = svgW - pad.left - pad.right;
  const plotH = svgH - pad.top - pad.bottom;

  const minAge = trajectory[0].age;
  const maxAge = trajectory[trajectory.length - 1].age;
  const maxRuin = Math.max(10, ...trajectory.map((p) => p.ruinCumulativePct));

  const xOf = linearScale(minAge, maxAge, pad.left, pad.left + plotW);
  const yOf = linearScale(0, Math.min(100, maxRuin * 1.15), pad.top + plotH, pad.top);

  const pts = trajectory.map((p) => ({ x: xOf(p.age), y: yOf(p.ruinCumulativePct) }));
  const line = buildLinePath(pts);
  const area = `${line} L${xOf(maxAge).toFixed(1)},${(pad.top + plotH).toFixed(1)} L${xOf(minAge).toFixed(1)},${(pad.top + plotH).toFixed(1)} Z`;

  const yTicks = niceTicks(0, Math.min(100, maxRuin * 1.15), 5);
  const xTicks = niceTicks(minAge, maxAge, 6).filter((t) => t >= minAge && t <= maxAge);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#08111a]/80">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">{copy.charts.ruinTitle}</h3>
        <button
          type="button"
          onClick={() => setShowTable((v) => !v)}
          className="rounded-lg border border-slate-300 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300"
        >
          {showTable ? copy.labels.hideDataTable : copy.labels.viewDataTable}
        </button>
      </div>
      <div className="relative overflow-hidden" dir="ltr">
        <svg viewBox={`0 0 ${svgW} ${svgH}`} className="h-auto w-full" role="img" aria-label={copy.charts.ruinAria}>
          {yTicks.map((t) => (
            <g key={t}>
              <line x1={pad.left} y1={yOf(t)} x2={svgW - pad.right} y2={yOf(t)} className="stroke-slate-200 dark:stroke-slate-800" strokeWidth="1" />
              <text x={pad.left - 6} y={yOf(t) + 3} textAnchor="end" className="fill-slate-500 text-[10px] dark:fill-slate-400">
                {t.toFixed(0)}%
              </text>
            </g>
          ))}
          {xTicks.map((a) => (
            <text key={a} x={xOf(a)} y={pad.top + plotH + 15} textAnchor="middle" className="fill-slate-500 text-[10px] dark:fill-slate-400">
              {a}
            </text>
          ))}
          <path d={area} fill="rgb(244 63 94 / 0.16)" />
          <path d={line} fill="none" stroke="#f43f5e" strokeWidth="2.2" />
        </svg>
      </div>
      {showTable && (
        <div className="mt-2 max-h-40 overflow-y-auto rounded-lg border border-slate-200 dark:border-slate-800">
          <table className="w-full text-xs">
            <thead className="sticky top-0 bg-slate-100 dark:bg-slate-900">
              <tr>
                <th className="px-2 py-1 text-start">{copy.charts.colAge}</th>
                <th className="px-2 py-1 text-end">{copy.charts.colRuin}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {trajectory.map((pt) => (
                <tr key={pt.age}>
                  <td className="px-2 py-1"><bdi dir="ltr">{pt.age}</bdi></td>
                  <td className="px-2 py-1 text-end tabular-nums"><bdi dir="ltr">{pt.ruinCumulativePct.toFixed(2)}%</bdi></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
