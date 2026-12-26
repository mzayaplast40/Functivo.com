"use client";

import React from "react";
import type { TimelineChart, TimelinePoint } from "@/lib/calc-suites/types";

const DOT_FILL: Record<NonNullable<TimelinePoint["tone"]>, string> = {
  info: "#0ea5e9",
  safe: "#10b981",
  warn: "#f59e0b",
  danger: "#ef4444",
};

export function DecayTimelineChart({ chart }: { chart: TimelineChart }) {
  if (!chart.points || chart.points.length < 2) return null;

  const w = 640;
  const h = 210;
  const padL = 48;
  const padR = 20;
  const padT = 22;
  const padB = 34;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const maxData = Math.max(
    1,
    ...chart.points.map((p) => p.value),
    chart.thresholdValue ?? 0
  );
  const yMax = maxData * 1.12;

  const coords = chart.points.map((p, idx) => {
    const x = padL + (idx / (chart.points.length - 1)) * plotW;
    const y = padT + plotH - (Math.max(0, p.value) / yMax) * plotH;
    return { ...p, x, y };
  });

  const linePath = coords
    .map((c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(1)},${c.y.toFixed(1)}`)
    .join(" ");
  const areaPath = `${linePath} L${coords[coords.length - 1].x.toFixed(1)},${(padT + plotH).toFixed(1)} L${coords[0].x.toFixed(1)},${(padT + plotH).toFixed(1)} Z`;

  const threshY =
    chart.thresholdValue !== undefined
      ? padT + plotH - (Math.max(0, chart.thresholdValue) / yMax) * plotH
      : null;

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => ({
    val: Math.round(yMax * f),
    y: padT + plotH - f * plotH,
  }));

  const labelStep = Math.max(1, Math.ceil(coords.length / 9));

  return (
    <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-[#08111a]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
          {chart.title}
        </div>
        {chart.thresholdLabel && (
          <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-300/70 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200">
            <span className="h-0.5 w-3 border-t-2 border-dashed border-emerald-600 dark:border-emerald-400" />
            {chart.thresholdLabel}
          </span>
        )}
      </div>

      <div className="w-full overflow-x-auto" dir="ltr">
        <svg
          viewBox={`0 0 ${w} ${h}`}
          className="h-auto w-full min-w-[320px]"
          role="img"
          aria-label={chart.title}
        >
          <defs>
            <linearGradient id="decayAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {/* Horizontal Grid */}
          {yTicks.map((t) => (
            <g key={`tick-${t.val}`}>
              <line
                x1={padL}
                y1={t.y}
                x2={w - padR}
                y2={t.y}
                stroke="currentColor"
                strokeOpacity="0.1"
                strokeWidth="1"
              />
              <text
                x={padL - 8}
                y={t.y + 4}
                textAnchor="end"
                fontSize="10"
                className="fill-slate-500 dark:fill-slate-400"
              >
                {t.val}
              </text>
            </g>
          ))}

          {/* Area & Line */}
          <path d={areaPath} fill="url(#decayAreaGrad)" />
          <path
            d={linePath}
            fill="none"
            stroke="#0284c7"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Sleep-Safe / Threshold Line */}
          {threshY !== null && (
            <line
              x1={padL}
              y1={threshY}
              x2={w - padR}
              y2={threshY}
              stroke="#10b981"
              strokeWidth="1.6"
              strokeDasharray="6 4"
            />
          )}

          {/* Data Points & X Labels */}
          {coords.map((c, idx) => (
            <g key={`pt-${c.label}-${idx}`}>
              <circle
                cx={c.x}
                cy={c.y}
                r="4"
                fill={DOT_FILL[c.tone || "info"]}
                stroke="white"
                strokeWidth="1.5"
              >
                <title>{`${c.label}: ${Math.round(c.value)} ${chart.unit}`}</title>
              </circle>
              {(idx % labelStep === 0 || idx === coords.length - 1) && (
                <text
                  x={c.x}
                  y={h - 10}
                  textAnchor="middle"
                  fontSize="10"
                  className="fill-slate-500 dark:fill-slate-400"
                >
                  {c.label}
                </text>
              )}
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}
