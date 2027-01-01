"use client";

import React from "react";
import type { HistogramBin } from "../engine/percentiles";
import type { FireLocaleBundle } from "../i18n/types";
import { formatCompactCurrency, linearScale } from "./svg";

interface HistogramProps {
  bins: readonly HistogramBin[];
  currency: string;
  intlTag: string;
  copy: FireLocaleBundle;
}

export function Histogram({ bins, currency, intlTag, copy }: HistogramProps) {
  if (bins.length === 0) return null;
  const svgW = 520;
  const svgH = 220;
  const pad = { top: 18, right: 14, bottom: 34, left: 42 };
  const plotW = svgW - pad.left - pad.right;
  const plotH = svgH - pad.top - pad.bottom;

  const maxCount = Math.max(1, ...bins.map((b) => b.count));
  const yOf = linearScale(0, maxCount * 1.12, pad.top + plotH, pad.top);
  const barW = plotW / bins.length;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#08111a]/80">
      <h3 className="mb-2 text-sm font-bold text-slate-900 dark:text-white">{copy.charts.histogramTitle}</h3>
      <div className="relative overflow-hidden" dir="ltr">
        <svg viewBox={`0 0 ${svgW} ${svgH}`} className="h-auto w-full" role="img" aria-label={copy.charts.histogramAria}>
          <line x1={pad.left} y1={pad.top + plotH} x2={svgW - pad.right} y2={pad.top + plotH} className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="1" />
          {bins.map((b, i) => {
            const h = pad.top + plotH - yOf(b.count);
            const x = pad.left + i * barW + 1;
            const fill = b.midpoint <= 1 ? "#f43f5e" : "#0ea5e9";
            return (
              <rect
                key={i}
                x={x}
                y={yOf(b.count)}
                width={Math.max(1, barW - 2)}
                height={Math.max(0, h)}
                rx="2"
                fill={fill}
                opacity="0.82"
              >
                <title>{`${formatCompactCurrency(b.from, currency, intlTag)} – ${formatCompactCurrency(b.to, currency, intlTag)}: ${b.count} (${b.sharePct.toFixed(1)}%)`}</title>
              </rect>
            );
          })}
          <text x={pad.left} y={svgH - 8} className="fill-slate-500 text-[9.5px] dark:fill-slate-400">
            {formatCompactCurrency(bins[0].from, currency, intlTag)}
          </text>
          <text x={pad.left + plotW / 2} y={svgH - 8} textAnchor="middle" className="fill-slate-500 text-[9.5px] dark:fill-slate-400">
            {formatCompactCurrency(bins[Math.floor(bins.length / 2)].midpoint, currency, intlTag)}
          </text>
          <text x={svgW - pad.right} y={svgH - 8} textAnchor="end" className="fill-slate-500 text-[9.5px] dark:fill-slate-400">
            {formatCompactCurrency(bins[bins.length - 1].to, currency, intlTag)}
          </text>
          <text x={pad.left - 6} y={pad.top + 8} textAnchor="end" className="fill-slate-500 text-[9.5px] dark:fill-slate-400">
            {maxCount}
          </text>
        </svg>
      </div>
    </div>
  );
}
