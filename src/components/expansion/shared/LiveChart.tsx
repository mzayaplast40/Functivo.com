"use client";

import React, { useMemo, useState } from "react";

export interface LineSeriesPoint {
  x: number;
  y: number;
}

export interface LineSeriesDef {
  id: string;
  label: string;
  color: string;
  fillColor?: string;
  dashed?: boolean;
  dotsOnly?: boolean;
  points: readonly LineSeriesPoint[];
}

export interface ShadedBand {
  fromX: number;
  toX: number;
  color?: string;
}

export interface ReferenceHLine {
  y: number;
  label: string;
  color: string;
  dashed?: boolean;
}

export interface ReferenceVLine {
  x: number;
  label: string;
  color: string;
}

export interface ChartMarker {
  x: number;
  y: number;
  color: string;
  label: string;
}

interface LiveLineChartProps {
  title: string;
  ariaLabel: string;
  series: readonly LineSeriesDef[];
  xLabel: string;
  yLabel: string;
  xFormat?: (x: number) => string;
  yFormat?: (y: number) => string;
  referenceHLines?: readonly ReferenceHLine[];
  referenceVLines?: readonly ReferenceVLine[];
  markers?: readonly ChartMarker[];
  shadedBand?: ShadedBand;
  minX?: number;
  maxX?: number;
  yMinOverride?: number;
  yMaxOverride?: number;
  allowNegativeY?: boolean;
  breakOnDiscontinuity?: boolean;
  emptyLabel?: string;
  height?: number;
}

/**
 * Lightweight, zero-dependency responsive inline SVG line/area chart.
 * Supports dual overlaid A/B series, dashed patterns, reference lines, markers,
 * asymptote breaks, negative Y ranges, shaded bands, and dark/light Tailwind styling.
 */
export function LiveLineChart({
  title,
  ariaLabel,
  series,
  xLabel,
  yLabel,
  xFormat = (x) => String(Math.round(x * 10) / 10),
  yFormat = (y) => String(Math.round(y)),
  referenceHLines = [],
  referenceVLines = [],
  markers = [],
  shadedBand,
  minX: minXProp,
  maxX: maxXProp,
  yMinOverride,
  yMaxOverride,
  allowNegativeY = false,
  breakOnDiscontinuity = false,
  emptyLabel = "—",
  height = 250,
}: LiveLineChartProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const svgW = 640;
  const svgH = height;
  const pad = { top: 22, right: 20, bottom: 38, left: 54 };
  const plotW = svgW - pad.left - pad.right;
  const plotH = svgH - pad.top - pad.bottom;

  const bounds = useMemo(() => {
    const allPoints = series.flatMap((s) => s.points).filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y));
    const minX = minXProp ?? (allPoints.length > 0 ? Math.min(...allPoints.map((p) => p.x)) : 0);
    const maxX = maxXProp ?? (allPoints.length > 0 ? Math.max(...allPoints.map((p) => p.x)) : 10);
    const refMaxY = referenceHLines.reduce((m, r) => Math.max(m, r.y), -Infinity);
    const refMinY = referenceHLines.reduce((m, r) => Math.min(m, r.y), Infinity);
    const dataMaxY = allPoints.length > 0 ? Math.max(...allPoints.map((p) => p.y)) : 10;
    const dataMinY = allPoints.length > 0 ? Math.min(...allPoints.map((p) => p.y)) : 0;

    if (!allowNegativeY && yMinOverride === undefined) {
      const rawMaxY = yMaxOverride ?? Math.max(dataMaxY, Number.isFinite(refMaxY) ? refMaxY : 0, 10);
      const maxY = rawMaxY <= 0 ? 10 : rawMaxY * 1.12;
      return { minX, maxX: maxX <= minX ? minX + 1 : maxX, minY: 0, maxY };
    }

    const rawMin = yMinOverride ?? Math.min(dataMinY, Number.isFinite(refMinY) ? refMinY : dataMinY);
    const rawMax = yMaxOverride ?? Math.max(dataMaxY, Number.isFinite(refMaxY) ? refMaxY : dataMaxY);
    const span = Math.max(1e-6, rawMax - rawMin);
    const padY = yMinOverride !== undefined && yMaxOverride !== undefined ? 0 : span * 0.1;
    const minY = rawMin - padY;
    const maxY = rawMax + padY;
    return {
      minX,
      maxX: maxX <= minX ? minX + 1 : maxX,
      minY,
      maxY: maxY <= minY ? minY + 1 : maxY,
    };
  }, [series, minXProp, maxXProp, referenceHLines, yMinOverride, yMaxOverride, allowNegativeY]);

  const toX = (x: number) => pad.left + ((x - bounds.minX) / (bounds.maxX - bounds.minX)) * plotW;
  const toY = (y: number) => {
    const clampedY = allowNegativeY || yMinOverride !== undefined ? y : Math.max(0, y);
    const norm = (clampedY - bounds.minY) / (bounds.maxY - bounds.minY);
    return pad.top + plotH - norm * plotH;
  };

  const yTicks = useMemo(() => {
    const count = 4;
    return Array.from({ length: count + 1 }, (_, i) => bounds.minY + ((bounds.maxY - bounds.minY) / count) * i);
  }, [bounds.minY, bounds.maxY]);

  const xTicks = useMemo(() => {
    const count = 6;
    return Array.from({ length: count + 1 }, (_, i) => bounds.minX + ((bounds.maxX - bounds.minX) / count) * i);
  }, [bounds.minX, bounds.maxX]);

  const primarySeries = series[0];
  const sampleCount = primarySeries?.points.length ?? 0;

  const activePoint = useMemo(() => {
    if (hoverIdx === null || !primarySeries || hoverIdx < 0 || hoverIdx >= primarySeries.points.length) {
      return null;
    }
    const xVal = primarySeries.points[hoverIdx].x;
    const values = series.map((s) => {
      // Find closest x in series
      let best = s.points[hoverIdx];
      if (!best || Math.abs(best.x - xVal) > 1e-6) {
        best = s.points.reduce(
          (acc, p) => (Math.abs(p.x - xVal) < Math.abs(acc.x - xVal) ? p : acc),
          s.points[0]
        );
      }
      return { id: s.id, label: s.label, color: s.color, y: best ? best.y : 0 };
    });
    return { x: xVal, svgX: toX(xVal), values };
  }, [hoverIdx, primarySeries, series, bounds]);

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!primarySeries || sampleCount === 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * svgW;
    const clampedX = Math.max(pad.left, Math.min(svgW - pad.right, relX));
    const dataX = bounds.minX + ((clampedX - pad.left) / plotW) * (bounds.maxX - bounds.minX);
    let closest = 0;
    let bestDist = Infinity;
    for (let i = 0; i < sampleCount; i++) {
      const dist = Math.abs(primarySeries.points[i].x - dataX);
      if (dist < bestDist) {
        bestDist = dist;
        closest = i;
      }
    }
    setHoverIdx(closest);
  };

  return (
    <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/75">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-100">{title}</h4>
        <div className="flex flex-wrap items-center gap-3 text-[11px]">
          {series.map((s) => (
            <div key={s.id} className="inline-flex items-center gap-1.5">
              <svg width="18" height="8" aria-hidden="true">
                <line
                  x1="0"
                  y1="4"
                  x2="18"
                  y2="4"
                  stroke={s.color}
                  strokeWidth="2.5"
                  strokeDasharray={s.dashed ? "4 3" : undefined}
                />
              </svg>
              <span className="text-slate-600 dark:text-slate-300">{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="relative overflow-hidden" dir="ltr">
        {sampleCount === 0 ? (
          <div className="flex h-40 items-center justify-center text-xs text-slate-500 dark:text-slate-400">
            {emptyLabel}
          </div>
        ) : (
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="h-auto w-full select-none overflow-visible"
            role="img"
            aria-label={ariaLabel}
            tabIndex={0}
            onPointerMove={handlePointerMove}
            onPointerLeave={() => setHoverIdx(null)}
            onBlur={() => setHoverIdx(null)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") {
                e.preventDefault();
                setHoverIdx((prev) => Math.min(sampleCount - 1, (prev ?? -1) + 1));
              } else if (e.key === "ArrowLeft") {
                e.preventDefault();
                setHoverIdx((prev) => Math.max(0, (prev ?? 1) - 1));
              } else if (e.key === "Escape") {
                setHoverIdx(null);
              }
            }}
          >
            {/* Horizontal grid lines */}
            {yTicks.map((tick, idx) => {
              const py = toY(tick);
              return (
                <g key={idx}>
                  <line
                    x1={pad.left}
                    y1={py}
                    x2={svgW - pad.right}
                    y2={py}
                    className="stroke-slate-200 dark:stroke-slate-800"
                    strokeWidth="1"
                  />
                  <text
                    x={pad.left - 8}
                    y={py + 4}
                    textAnchor="end"
                    className="fill-slate-500 text-[10px] tabular-nums dark:fill-slate-400"
                  >
                    {yFormat(tick)}
                  </text>
                </g>
              );
            })}

            {/* X-axis ticks */}
            {xTicks.map((tick, idx) => {
              const px = toX(tick);
              return (
                <g key={idx}>
                  <line
                    x1={px}
                    y1={pad.top + plotH}
                    x2={px}
                    y2={pad.top + plotH + 4}
                    className="stroke-slate-300 dark:stroke-slate-700"
                    strokeWidth="1"
                  />
                  <text
                    x={px}
                    y={pad.top + plotH + 17}
                    textAnchor="middle"
                    className="fill-slate-500 text-[10px] tabular-nums dark:fill-slate-400"
                  >
                    {xFormat(tick)}
                  </text>
                </g>
              );
            })}

            {/* Axis labels */}
            <text
              x={pad.left + plotW / 2}
              y={svgH - 4}
              textAnchor="middle"
              className="fill-slate-600 text-[10px] font-medium dark:fill-slate-400"
            >
              {xLabel}
            </text>
            <text
              x={14}
              y={pad.top + plotH / 2}
              textAnchor="middle"
              transform={`rotate(-90 14 ${pad.top + plotH / 2})`}
              className="fill-slate-600 text-[10px] font-medium dark:fill-slate-400"
            >
              {yLabel}
            </text>

            {/* Reference horizontal lines */}
            {referenceHLines.map((rl) => {
              const py = toY(rl.y);
              if (py < pad.top - 2 || py > pad.top + plotH + 2) return null;
              return (
                <g key={rl.label}>
                  <line
                    x1={pad.left}
                    y1={py}
                    x2={svgW - pad.right}
                    y2={py}
                    stroke={rl.color}
                    strokeWidth="1.25"
                    strokeDasharray={rl.dashed ? "5 4" : undefined}
                    opacity="0.85"
                  />
                  <text
                    x={svgW - pad.right - 2}
                    y={Math.max(pad.top + 10, py - 4)}
                    textAnchor="end"
                    fill={rl.color}
                    className="text-[9.5px] font-semibold"
                  >
                    {rl.label}
                  </text>
                </g>
              );
            })}

            {/* Reference vertical lines */}
            {referenceVLines.map((rv) => {
              if (rv.x < bounds.minX || rv.x > bounds.maxX) return null;
              const px = toX(rv.x);
              return (
                <g key={rv.label}>
                  <line
                    x1={px}
                    y1={pad.top}
                    x2={px}
                    y2={pad.top + plotH}
                    stroke={rv.color}
                    strokeWidth="1.25"
                    strokeDasharray="3 3"
                    opacity="0.9"
                  />
                  <text
                    x={px + 3}
                    y={pad.top + 10}
                    textAnchor={px > svgW - 95 ? "end" : "start"}
                    fill={rv.color}
                    className="text-[9.5px] font-semibold"
                  >
                    {rv.label}
                  </text>
                </g>
              );
            })}

            {/* Optional shaded probability band */}
            {shadedBand && primarySeries && primarySeries.points.length > 1 && (() => {
              const bandPts = primarySeries.points.filter(
                (p) => Number.isFinite(p.y) && p.x >= shadedBand.fromX - 1e-9 && p.x <= shadedBand.toX + 1e-9
              );
              if (bandPts.length < 2) return null;
              const baseLineY = toY(Math.max(bounds.minY, Math.min(bounds.maxY, 0))).toFixed(1);
              const d = [
                `M${toX(bandPts[0].x).toFixed(1)},${baseLineY}`,
                ...bandPts.map((p) => `L${toX(p.x).toFixed(1)},${toY(p.y).toFixed(1)}`),
                `L${toX(bandPts[bandPts.length - 1].x).toFixed(1)},${baseLineY}`,
                "Z",
              ].join(" ");
              return <path d={d} fill={shadedBand.color ?? primarySeries.color} opacity="0.24" />;
            })()}

            {/* Zero axis when range spans negative and positive */}
            {bounds.minY < 0 && bounds.maxY > 0 && (
              <line
                x1={pad.left}
                y1={toY(0)}
                x2={svgW - pad.right}
                y2={toY(0)}
                className="stroke-slate-400/70 dark:stroke-slate-600"
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />
            )}

            {/* Series areas, lines, or scatter dots */}
            {series.map((s) => {
              if (s.points.length === 0) return null;
              if (s.dotsOnly) {
                return (
                  <g key={s.id}>
                    {s.points.map((p, idx) =>
                      Number.isFinite(p.y) ? (
                        <circle
                          key={idx}
                          cx={toX(p.x)}
                          cy={toY(p.y)}
                          r="3.8"
                          fill={s.color}
                          className="stroke-white dark:stroke-[#08111a]"
                          strokeWidth="1.2"
                        />
                      ) : null
                    )}
                  </g>
                );
              }

              const cmds: string[] = [];
              let started = false;
              for (let i = 0; i < s.points.length; i++) {
                const p = s.points[i];
                if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) {
                  if (breakOnDiscontinuity) {
                    started = false;
                  }
                  continue;
                }
                const cmd = !started ? "M" : "L";
                cmds.push(`${cmd}${toX(p.x).toFixed(1)},${toY(p.y).toFixed(1)}`);
                started = true;
              }
              const dLine = cmds.join(" ");
              if (!dLine) return null;
              const finitePts = s.points.filter((p) => Number.isFinite(p.y));
              const dArea =
                s.fillColor && !breakOnDiscontinuity && finitePts.length > 1
                  ? `${dLine} L${toX(finitePts[finitePts.length - 1].x).toFixed(1)},${(pad.top + plotH).toFixed(1)} L${toX(finitePts[0].x).toFixed(1)},${(pad.top + plotH).toFixed(1)} Z`
                  : null;
              return (
                <g key={s.id}>
                  {dArea && <path d={dArea} fill={s.fillColor} opacity="0.16" />}
                  <path
                    d={dLine}
                    fill="none"
                    stroke={s.color}
                    strokeWidth="2.4"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    strokeDasharray={s.dashed ? "6 4" : undefined}
                  />
                </g>
              );
            })}

            {/* Optional dose / point markers */}
            {markers.map((m, i) => {
              if (!Number.isFinite(m.y) || m.x < bounds.minX || m.x > bounds.maxX) return null;
              return (
                <circle
                  key={`${m.label}-${i}`}
                  cx={toX(m.x)}
                  cy={toY(m.y)}
                  r="4"
                  fill={m.color}
                  className="stroke-white dark:stroke-[#08111a]"
                  strokeWidth="1.5"
                >
                  <title>{m.label}</title>
                </circle>
              );
            })}

            {/* Hover cursor */}
            {activePoint && (
              <g>
                <line
                  x1={activePoint.svgX}
                  y1={pad.top}
                  x2={activePoint.svgX}
                  y2={pad.top + plotH}
                  className="stroke-slate-400 dark:stroke-slate-500"
                  strokeWidth="1"
                  strokeDasharray="2 2"
                />
                {activePoint.values.map((v) =>
                  Number.isFinite(v.y) ? (
                    <circle
                      key={v.id}
                      cx={activePoint.svgX}
                      cy={toY(v.y)}
                      r="4.5"
                      fill={v.color}
                      className="stroke-white dark:stroke-[#08111a]"
                      strokeWidth="2"
                    />
                  ) : null
                )}
              </g>
            )}
          </svg>
        )}

        {activePoint && (
          <div
            className="pointer-events-none absolute top-2 z-10 rounded-lg border border-slate-200 bg-white/95 px-2.5 py-1.5 text-[11px] shadow-md backdrop-blur dark:border-slate-700 dark:bg-slate-900/95"
            style={{
              left: activePoint.svgX > svgW * 0.62 ? undefined : `${Math.min(72, (activePoint.svgX / svgW) * 100 + 2)}%`,
              right: activePoint.svgX > svgW * 0.62 ? `${Math.max(4, ((svgW - activePoint.svgX) / svgW) * 100 + 2)}%` : undefined,
            }}
          >
            <div className="mb-1 font-semibold text-slate-700 tabular-nums dark:text-slate-200">
              <bdi dir="ltr">{xFormat(activePoint.x)}</bdi>
            </div>
            <div className="space-y-0.5">
              {activePoint.values.map((v) => (
                <div key={v.id} className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: v.color }} />
                    {v.label}
                  </span>
                  <bdi dir="ltr" className="font-semibold text-slate-900 tabular-nums dark:text-white">
                    {yFormat(v.y)}
                  </bdi>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export interface GroupedBarItem {
  label: string;
  valueA: number;
  valueB?: number;
  sublabel?: string;
}

interface LiveBarChartProps {
  title: string;
  ariaLabel: string;
  items: readonly GroupedBarItem[];
  labelA: string;
  labelB?: string;
  colorA?: string;
  colorB?: string;
  yFormat?: (v: number) => string;
  emptyLabel?: string;
}

/**
 * Lightweight inline SVG vertical bar chart supporting single or paired A/B bars.
 */
export function LiveBarChart({
  title,
  ariaLabel,
  items,
  labelA,
  labelB,
  colorA = "#f59e0b",
  colorB = "#0ea5e9",
  yFormat = (v) => String(Math.round(v)),
  emptyLabel = "—",
}: LiveBarChartProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const svgW = 640;
  const svgH = 210;
  const pad = { top: 20, right: 16, bottom: 34, left: 50 };
  const plotW = svgW - pad.left - pad.right;
  const plotH = svgH - pad.top - pad.bottom;

  const hasB = Boolean(labelB && items.some((it) => typeof it.valueB === "number"));
  const maxY = Math.max(
    1,
    ...items.map((it) => Math.max(it.valueA, hasB ? (it.valueB ?? 0) : 0))
  ) * 1.15;

  const toY = (v: number) => pad.top + plotH - (Math.max(0, v) / maxY) * plotH;
  const groupW = items.length > 0 ? plotW / items.length : plotW;
  const barW = Math.min(hasB ? 22 : 34, Math.max(8, (groupW * (hasB ? 0.36 : 0.56))));

  return (
    <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/75">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-100">{title}</h4>
        <div className="flex flex-wrap items-center gap-3 text-[11px]">
          <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: colorA }} />
            {labelA}
          </span>
          {hasB && labelB && (
            <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: colorB }} />
              {labelB}
            </span>
          )}
        </div>
      </div>

      {items.length === 0 ? (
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

            {items.map((it, idx) => {
              const cx = pad.left + idx * groupW + groupW / 2;
              const xA = hasB ? cx - barW - 2 : cx - barW / 2;
              const xB = cx + 2;
              const yA = toY(it.valueA);
              const hA = Math.max(0, pad.top + plotH - yA);
              const yB = hasB ? toY(it.valueB ?? 0) : pad.top + plotH;
              const hB = hasB ? Math.max(0, pad.top + plotH - yB) : 0;

              return (
                <g
                  key={`${it.label}-${idx}`}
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
                  <rect
                    x={xA}
                    y={yA}
                    width={barW}
                    height={hA}
                    rx="3"
                    fill={colorA}
                  >
                    <title>{`${it.label} (${labelA}): ${yFormat(it.valueA)}`}</title>
                  </rect>
                  {hasB && (
                    <rect
                      x={xB}
                      y={yB}
                      width={barW}
                      height={hB}
                      rx="3"
                      fill={colorB}
                    >
                      <title>{`${it.label} (${labelB}): ${yFormat(it.valueB ?? 0)}`}</title>
                    </rect>
                  )}
                  <text
                    x={cx}
                    y={pad.top + plotH + 15}
                    textAnchor="middle"
                    className="fill-slate-600 text-[10px] dark:fill-slate-400"
                  >
                    {it.label.length > 10 ? `${it.label.slice(0, 9)}…` : it.label}
                  </text>
                  {it.sublabel && (
                    <text
                      x={cx}
                      y={pad.top + plotH + 27}
                      textAnchor="middle"
                      className="fill-slate-400 text-[9px] tabular-nums dark:fill-slate-500"
                    >
                      {it.sublabel}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>

          {hoverIdx !== null && items[hoverIdx] && (
            <div className="pointer-events-none mt-1 flex flex-wrap items-center justify-center gap-4 text-[11px] text-slate-700 dark:text-slate-200">
              <span className="font-semibold">{items[hoverIdx].label}</span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-sm" style={{ backgroundColor: colorA }} />
                {labelA}: <bdi dir="ltr" className="font-semibold tabular-nums">{yFormat(items[hoverIdx].valueA)}</bdi>
              </span>
              {hasB && labelB && (
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-sm" style={{ backgroundColor: colorB }} />
                  {labelB}: <bdi dir="ltr" className="font-semibold tabular-nums">{yFormat(items[hoverIdx].valueB ?? 0)}</bdi>
                </span>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
