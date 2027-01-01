"use client";

import React, { useState } from "react";
import type { PercentilePoint } from "../engine/montecarlo";
import type { DeterministicYearRow } from "../engine/projection";
import type { DisplayBasis } from "../engine/types";
import type { FireLocaleBundle } from "../i18n/types";
import { buildBandPolygon, buildLinePath, formatCompactCurrency, formatFullCurrency, linearScale, logScale, niceTicks } from "./svg";

interface FanChartProps {
  trajectory: readonly PercentilePoint[];
  detRows: readonly DeterministicYearRow[];
  worst5Paths: readonly (readonly number[])[];
  fireTarget: number;
  retirementAge: number;
  basis: DisplayBasis;
  currency: string;
  intlTag: string;
  copy: FireLocaleBundle;
}

export function FanChart({
  trajectory,
  detRows,
  worst5Paths,
  fireTarget,
  retirementAge,
  basis,
  currency,
  intlTag,
  copy,
}: FanChartProps) {
  const [useLog, setUseLog] = useState(false);
  const [showTable, setShowTable] = useState(false);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  if (trajectory.length === 0) return null;

  const svgW = 680;
  const svgH = 310;
  const pad = { top: 24, right: 20, bottom: 42, left: 62 };
  const plotW = svgW - pad.left - pad.right;
  const plotH = svgH - pad.top - pad.bottom;

  const minAge = trajectory[0].age;
  const maxAge = trajectory[trajectory.length - 1].age;

  const getP10 = (p: PercentilePoint) => (basis === "real" ? p.p10Real : p.p10Nominal);
  const getP50 = (p: PercentilePoint) => (basis === "real" ? p.p50Real : p.p50Nominal);
  const getP90 = (p: PercentilePoint) => (basis === "real" ? p.p90Real : p.p90Nominal);
  const getDet = (r: DeterministicYearRow) => (basis === "real" ? r.balanceReal : r.balanceNominal);

  const rawMax = Math.max(
    fireTarget * 1.15,
    ...trajectory.map(getP90),
    ...detRows.map(getDet),
    1000
  );
  const yMin = useLog ? 1000 : 0;
  const yMax = rawMax * 1.08;

  const xOf = linearScale(minAge, maxAge, pad.left, pad.left + plotW);
  const yOf = useLog
    ? logScale(yMin, yMax, pad.top + plotH, pad.top)
    : linearScale(yMin, yMax, pad.top + plotH, pad.top);

  const bandPath = buildBandPolygon(
    trajectory.map((p) => ({ x: xOf(p.age), y: yOf(getP90(p)) })),
    trajectory.map((p) => ({ x: xOf(p.age), y: yOf(getP10(p)) }))
  );
  const p50Path = buildLinePath(trajectory.map((p) => ({ x: xOf(p.age), y: yOf(getP50(p)) })));
  const detPath = buildLinePath(detRows.map((r) => ({ x: xOf(r.age), y: yOf(getDet(r)) })));

  const yTicks = useLog
    ? [1000, 10000, 100000, 1000000, 10000000, 100000000].filter((t) => t <= yMax * 1.1)
    : niceTicks(0, yMax, 5);
  const xTicks = niceTicks(minAge, maxAge, 7).filter((t) => t >= minAge && t <= maxAge);

  const retX = xOf(Math.max(minAge, Math.min(maxAge, retirementAge)));
  const targetY = yOf(fireTarget);
  const hovered = hoverIdx !== null ? trajectory[hoverIdx] : null;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#08111a]/80">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">{copy.charts.fanTitle}</h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">{copy.charts.fanTooltipNote}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setUseLog((v) => !v)}
            className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
              useLog
                ? "border-amber-500 bg-amber-500/15 text-amber-700 dark:text-amber-300"
                : "border-slate-300 text-slate-600 hover:border-amber-400 dark:border-slate-700 dark:text-slate-300"
            }`}
          >
            {copy.labels.logScale}
          </button>
          <button
            type="button"
            onClick={() => setShowTable((v) => !v)}
            className="rounded-lg border border-slate-300 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:border-slate-400 dark:border-slate-700 dark:text-slate-300"
          >
            {showTable ? copy.labels.hideDataTable : copy.labels.viewDataTable}
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="mb-2 flex flex-wrap gap-3 text-[11px] text-slate-600 dark:text-slate-300">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-3 rounded-sm bg-sky-500/25 border border-sky-500/40" />
          {copy.charts.seriesBand}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-0.5 w-4 bg-amber-500" />
          {copy.charts.seriesP50}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-0.5 w-4 border-t-2 border-dashed border-emerald-500" />
          {copy.charts.seriesDet}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-0.5 w-4 border-t-2 border-dotted border-rose-500" />
          {copy.charts.seriesFireTarget}
        </span>
        {basis === "real" && worst5Paths.length > 0 && (
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-4 bg-rose-400/50" />
            {copy.charts.seriesWorst5}
          </span>
        )}
      </div>

      <div className="relative overflow-hidden" dir="ltr">
        <svg
          viewBox={`0 0 ${svgW} ${svgH}`}
          className="h-auto w-full select-none"
          role="img"
          aria-label={copy.charts.fanAria}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") {
              e.preventDefault();
              setHoverIdx((i) => Math.min(trajectory.length - 1, (i ?? -1) + 1));
            } else if (e.key === "ArrowLeft") {
              e.preventDefault();
              setHoverIdx((i) => Math.max(0, (i ?? 1) - 1));
            }
          }}
          onMouseLeave={() => setHoverIdx(null)}
        >
          {/* Grid */}
          {yTicks.map((t) => {
            const py = yOf(t);
            if (py < pad.top - 4 || py > pad.top + plotH + 4) return null;
            return (
              <g key={t}>
                <line x1={pad.left} y1={py} x2={svgW - pad.right} y2={py} className="stroke-slate-200 dark:stroke-slate-800" strokeWidth="1" />
                <text x={pad.left - 8} y={py + 3} textAnchor="end" className="fill-slate-500 text-[10px] dark:fill-slate-400">
                  {formatCompactCurrency(t, currency, intlTag)}
                </text>
              </g>
            );
          })}

          {xTicks.map((age) => {
            const px = xOf(age);
            return (
              <text key={age} x={px} y={pad.top + plotH + 16} textAnchor="middle" className="fill-slate-500 text-[10px] dark:fill-slate-400">
                {age}
              </text>
            );
          })}

          <text x={pad.left + plotW / 2} y={svgH - 6} textAnchor="middle" className="fill-slate-500 text-[10.5px] font-medium dark:fill-slate-400">
            {copy.charts.axisAge}
          </text>

          {/* P10–P90 Band */}
          <path d={bandPath} fill="rgb(14 165 233 / 0.18)" />

          {/* Worst 5 paths overlay (real basis only) */}
          {basis === "real" &&
            worst5Paths.map((path, k) => (
              <path
                key={k}
                d={buildLinePath(path.map((val, idx) => ({ x: xOf(trajectory[idx]?.age ?? minAge + idx), y: yOf(val) })))}
                fill="none"
                stroke="rgb(244 63 94 / 0.35)"
                strokeWidth="1"
              />
            ))}

          {/* Retirement Age Vertical Line */}
          <line x1={retX} y1={pad.top} x2={retX} y2={pad.top + plotH} stroke="#6366f1" strokeWidth="1.25" strokeDasharray="4 3" />
          <text x={retX + 4} y={pad.top + 11} className="fill-indigo-500 text-[9.5px] font-semibold">
            {retirementAge}
          </text>

          {/* FIRE Target Horizontal Line */}
          {targetY >= pad.top && targetY <= pad.top + plotH && (
            <line x1={pad.left} y1={targetY} x2={svgW - pad.right} y2={targetY} stroke="#f43f5e" strokeWidth="1.25" strokeDasharray="2 3" />
          )}

          {/* Deterministic Line */}
          <path d={detPath} fill="none" stroke="#10b981" strokeWidth="2" strokeDasharray="5 4" />

          {/* Median P50 Line */}
          <path d={p50Path} fill="none" stroke="#f59e0b" strokeWidth="2.5" />

          {/* Interactive hit zones */}
          {trajectory.map((pt, idx) => {
            const px = xOf(pt.age);
            const sliceW = Math.max(4, plotW / trajectory.length);
            return (
              <rect
                key={pt.age}
                x={px - sliceW / 2}
                y={pad.top}
                width={sliceW}
                height={plotH}
                fill="transparent"
                onMouseEnter={() => setHoverIdx(idx)}
              />
            );
          })}

          {hovered && (
            <g>
              <line x1={xOf(hovered.age)} y1={pad.top} x2={xOf(hovered.age)} y2={pad.top + plotH} stroke="#94a3b8" strokeWidth="1" />
              <circle cx={xOf(hovered.age)} cy={yOf(getP50(hovered))} r="4" fill="#f59e0b" className="stroke-white dark:stroke-[#08111a]" strokeWidth="1.5" />
            </g>
          )}
        </svg>

        {hovered && (
          <div className="pointer-events-none absolute top-2 start-16 rounded-lg border border-slate-200 bg-white/95 px-2.5 py-1.5 text-[11px] shadow-md dark:border-slate-700 dark:bg-slate-900/95">
            <div className="font-bold text-slate-800 dark:text-white">
              {copy.charts.colAge}: <bdi dir="ltr">{hovered.age}</bdi>
            </div>
            <div className="text-sky-600 dark:text-sky-400">
              P90: <bdi dir="ltr">{formatFullCurrency(getP90(hovered), currency, intlTag)}</bdi>
            </div>
            <div className="font-semibold text-amber-600 dark:text-amber-400">
              P50: <bdi dir="ltr">{formatFullCurrency(getP50(hovered), currency, intlTag)}</bdi>
            </div>
            <div className="text-slate-600 dark:text-slate-300">
              P10: <bdi dir="ltr">{formatFullCurrency(getP10(hovered), currency, intlTag)}</bdi>
            </div>
          </div>
        )}
      </div>

      {showTable && (
        <div className="mt-3 max-h-64 overflow-x-auto overflow-y-auto rounded-lg border border-slate-200 dark:border-slate-800">
          <table className="w-full min-w-[460px] text-xs">
            <thead className="sticky top-0 bg-slate-100 dark:bg-slate-900">
              <tr>
                <th className="px-2.5 py-1.5 text-start">{copy.charts.colAge}</th>
                <th className="px-2.5 py-1.5 text-end">{copy.charts.colP10}</th>
                <th className="px-2.5 py-1.5 text-end">{copy.charts.colP50}</th>
                <th className="px-2.5 py-1.5 text-end">{copy.charts.colP90}</th>
                <th className="px-2.5 py-1.5 text-end">{copy.charts.colRuin}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {trajectory.map((pt) => (
                <tr key={pt.age}>
                  <td className="px-2.5 py-1"><bdi dir="ltr">{pt.age}</bdi></td>
                  <td className="px-2.5 py-1 text-end tabular-nums"><bdi dir="ltr">{formatFullCurrency(getP10(pt), currency, intlTag)}</bdi></td>
                  <td className="px-2.5 py-1 text-end font-semibold tabular-nums"><bdi dir="ltr">{formatFullCurrency(getP50(pt), currency, intlTag)}</bdi></td>
                  <td className="px-2.5 py-1 text-end tabular-nums"><bdi dir="ltr">{formatFullCurrency(getP90(pt), currency, intlTag)}</bdi></td>
                  <td className="px-2.5 py-1 text-end tabular-nums"><bdi dir="ltr">{pt.ruinCumulativePct.toFixed(1)}%</bdi></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
