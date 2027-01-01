"use client";

import React from "react";
import type { DeterministicYearRow } from "../engine/projection";
import type { FireLocaleBundle } from "../i18n/types";
import { buildBandPolygon, formatCompactCurrency, linearScale, niceTicks } from "./svg";

interface StackedAreaProps {
  detRows: readonly DeterministicYearRow[];
  initialPortfolio: number;
  currency: string;
  intlTag: string;
  copy: FireLocaleBundle;
}

export function StackedArea({ detRows, initialPortfolio, currency, intlTag, copy }: StackedAreaProps) {
  if (detRows.length === 0) return null;

  const svgW = 680;
  const svgH = 220;
  const pad = { top: 18, right: 16, bottom: 34, left: 60 };
  const plotW = svgW - pad.left - pad.right;
  const plotH = svgH - pad.top - pad.bottom;

  let cumContrib = initialPortfolio;
  const data = detRows.map((r) => {
    cumContrib += r.contributions;
    const contribClamped = Math.min(r.balanceReal, cumContrib);
    const growth = Math.max(0, r.balanceReal - contribClamped);
    return { age: r.age, contrib: contribClamped, growth, total: contribClamped + growth };
  });

  const minAge = data[0].age;
  const maxAge = data[data.length - 1].age;
  const maxY = Math.max(1000, ...data.map((d) => d.total)) * 1.08;

  const xOf = linearScale(minAge, maxAge, pad.left, pad.left + plotW);
  const yOf = linearScale(0, maxY, pad.top + plotH, pad.top);

  const contribPoly = buildBandPolygon(
    data.map((d) => ({ x: xOf(d.age), y: yOf(d.contrib) })),
    data.map((d) => ({ x: xOf(d.age), y: yOf(0) }))
  );
  const growthPoly = buildBandPolygon(
    data.map((d) => ({ x: xOf(d.age), y: yOf(d.total) })),
    data.map((d) => ({ x: xOf(d.age), y: yOf(d.contrib) }))
  );

  const yTicks = niceTicks(0, maxY, 4);
  const xTicks = niceTicks(minAge, maxAge, 6).filter((t) => t >= minAge && t <= maxAge);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#08111a]/80">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">{copy.charts.stackedTitle}</h3>
        <div className="flex gap-3 text-[11px] text-slate-600 dark:text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-3 rounded-sm bg-sky-500/70" />
            {copy.charts.seriesContrib}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-3 rounded-sm bg-emerald-500/70" />
            {copy.charts.seriesGrowth}
          </span>
        </div>
      </div>
      <div className="relative overflow-hidden" dir="ltr">
        <svg viewBox={`0 0 ${svgW} ${svgH}`} className="h-auto w-full" role="img" aria-label={copy.charts.stackedAria}>
          {yTicks.map((t) => (
            <g key={t}>
              <line x1={pad.left} y1={yOf(t)} x2={svgW - pad.right} y2={yOf(t)} className="stroke-slate-200 dark:stroke-slate-800" strokeWidth="1" />
              <text x={pad.left - 8} y={yOf(t) + 3} textAnchor="end" className="fill-slate-500 text-[10px] dark:fill-slate-400">
                {formatCompactCurrency(t, currency, intlTag)}
              </text>
            </g>
          ))}
          {xTicks.map((a) => (
            <text key={a} x={xOf(a)} y={pad.top + plotH + 15} textAnchor="middle" className="fill-slate-500 text-[10px] dark:fill-slate-400">
              {a}
            </text>
          ))}
          <path d={contribPoly} fill="rgb(14 165 233 / 0.55)" />
          <path d={growthPoly} fill="rgb(16 185 129 / 0.55)" />
        </svg>
      </div>
    </div>
  );
}
