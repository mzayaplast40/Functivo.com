"use client";

import React, { useState } from "react";

export interface StackedSegmentDef {
  id: string;
  label: string;
  color: string;
}

export interface StackedBarColumn {
  key: string;
  label: string;
  values: Record<string, number>;
}

interface StackedBarChartProps {
  title: string;
  ariaLabel: string;
  segments: readonly StackedSegmentDef[];
  columns: readonly StackedBarColumn[];
  yFormat?: (v: number) => string;
  emptyLabel?: string;
}

/**
 * Lightweight, zero-dependency inline SVG vertical stacked bar chart
 * with dark/light theme support, hover tooltips, and RTL-safe numeric display.
 */
export function StackedBarChart({
  title,
  ariaLabel,
  segments,
  columns,
  yFormat = (v) => String(Math.round(v)),
  emptyLabel = "—",
}: StackedBarChartProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const svgW = 640;
  const svgH = 225;
  const pad = { top: 20, right: 16, bottom: 34, left: 56 };
  const plotW = svgW - pad.left - pad.right;
  const plotH = svgH - pad.top - pad.bottom;

  const columnTotals = columns.map((col) =>
    segments.reduce((sum, seg) => sum + Math.max(0, col.values[seg.id] ?? 0), 0)
  );
  const maxY = Math.max(1, ...columnTotals) * 1.14;
  const toY = (v: number) => pad.top + plotH - (Math.max(0, v) / maxY) * plotH;
  const groupW = columns.length > 0 ? plotW / columns.length : plotW;
  const barW = Math.min(44, Math.max(8, groupW * 0.58));

  return (
    <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/75">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-100">{title}</h4>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
          {segments.map((seg) => (
            <span key={seg.id} className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: seg.color }} />
              {seg.label}
            </span>
          ))}
        </div>
      </div>

      {columns.length === 0 ? (
        <div className="flex h-36 items-center justify-center text-xs text-slate-500 dark:text-slate-400">
          {emptyLabel}
        </div>
      ) : (
        <div className="relative" dir="ltr">
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="h-auto w-full select-none"
            role="img"
            aria-label={ariaLabel}
          >
            {[0, 0.25, 0.5, 0.75, 1].map((f) => {
              const v = maxY * f;
              const py = toY(v);
              return (
                <g key={f}>
                  <line
                    x1={pad.left}
                    y1={py}
                    x2={svgW - pad.right}
                    y2={py}
                    className="stroke-slate-200 dark:stroke-slate-800"
                    strokeWidth="1"
                  />
                  <text
                    x={pad.left - 7}
                    y={py + 4}
                    textAnchor="end"
                    className="fill-slate-500 text-[10px] tabular-nums dark:fill-slate-400"
                  >
                    {yFormat(v)}
                  </text>
                </g>
              );
            })}

            {columns.map((col, idx) => {
              const cx = pad.left + idx * groupW + groupW / 2;
              let running = 0;
              return (
                <g
                  key={col.key}
                  onPointerEnter={() => setHoverIdx(idx)}
                  onPointerLeave={() => setHoverIdx(null)}
                  className="cursor-pointer"
                >
                  <rect
                    x={pad.left + idx * groupW}
                    y={pad.top}
                    width={groupW}
                    height={plotH}
                    fill={hoverIdx === idx ? "rgba(148,163,184,0.12)" : "transparent"}
                  />
                  {segments.map((seg) => {
                    const val = Math.max(0, col.values[seg.id] ?? 0);
                    if (val <= 0) return null;
                    const yTop = toY(running + val);
                    const yBot = toY(running);
                    running += val;
                    return (
                      <rect
                        key={seg.id}
                        x={cx - barW / 2}
                        y={yTop}
                        width={barW}
                        height={Math.max(1, yBot - yTop)}
                        fill={seg.color}
                      >
                        <title>{`${col.label} — ${seg.label}: ${yFormat(val)}`}</title>
                      </rect>
                    );
                  })}
                  <text
                    x={cx}
                    y={pad.top + plotH + 16}
                    textAnchor="middle"
                    className="fill-slate-600 text-[10px] dark:fill-slate-400"
                  >
                    {col.label.length > 9 ? `${col.label.slice(0, 8)}…` : col.label}
                  </text>
                </g>
              );
            })}
          </svg>

          {hoverIdx !== null && columns[hoverIdx] && (
            <div className="pointer-events-none mt-1 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] text-slate-700 dark:text-slate-200">
              <span className="font-semibold">{columns[hoverIdx].label}:</span>
              {segments.map((seg) => {
                const v = Math.max(0, columns[hoverIdx].values[seg.id] ?? 0);
                if (v <= 0) return null;
                return (
                  <span key={seg.id} className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-sm" style={{ backgroundColor: seg.color }} />
                    {seg.label}:{" "}
                    <bdi dir="ltr" className="font-semibold tabular-nums">
                      {yFormat(v)}
                    </bdi>
                  </span>
                );
              })}
              <span className="font-bold text-slate-900 dark:text-white">
                = <bdi dir="ltr">{yFormat(columnTotals[hoverIdx])}</bdi>
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
