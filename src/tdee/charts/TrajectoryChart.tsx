"use client";

import React, { useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import { renderRtlBidi } from "@/lib/bidi";
import type { SimulationPoint, UnitSystem } from "../engine/types";
import type { TdeeLocaleBundle } from "../i18n/types";
import { kgToLb } from "../engine/units";
import {
  buildAreaPath,
  buildLinePath,
  formatDecimal,
  formatKcalValue,
  formatMassValue,
  massUnitLabel,
  niceTicks,
} from "./svg";
import { ChartDataTable } from "./DataTable";

export function TrajectoryChart({
  weeklyPoints,
  ghostPoints,
  unitSystem,
  locale,
  copy,
}: {
  weeklyPoints: SimulationPoint[];
  ghostPoints?: SimulationPoint[];
  unitSystem: UnitSystem;
  locale: LocaleCode;
  copy: TdeeLocaleBundle;
}) {
  const [showTable, setShowTable] = useState(false);
  const [activeIdx, setActiveIdx] = useState<number>(Math.max(0, weeklyPoints.length - 1));

  const safeIdx = Math.min(activeIdx, Math.max(0, weeklyPoints.length - 1));
  const activePt = weeklyPoints[safeIdx] ?? weeklyPoints[0];
  const unit = massUnitLabel(unitSystem);
  const toDisp = (kg: number) => (unitSystem === "imperial" ? kgToLb(kg) : kg);

  const W = 720;
  const H = 310;
  const padL = 54;
  const padR = 24;
  const padT = 22;
  const padB = 42;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const allYVals: number[] = [];
  for (const p of weeklyPoints) {
    allYVals.push(toDisp(p.bandHighKg), toDisp(p.bandLowKg), toDisp(p.fatMassKg), toDisp(p.leanMassKg));
  }
  if (ghostPoints) {
    for (const gp of ghostPoints) allYVals.push(toDisp(gp.weightKg));
  }

  const rawMin = Math.min(...allYVals, 0);
  const rawMax = Math.max(...allYVals, 10);
  const ticks = niceTicks(Math.max(0, rawMin * 0.92), rawMax * 1.04, 5);
  const minY = ticks[0] ?? 0;
  const maxY = ticks[ticks.length - 1] ?? 100;
  const spanY = Math.max(1, maxY - minY);

  const maxWeek = Math.max(1, weeklyPoints[weeklyPoints.length - 1]?.week ?? 1);
  const xPos = (week: number) => padL + (week / maxWeek) * plotW;
  const yPos = (valDisp: number) => padT + plotH - ((valDisp - minY) / spanY) * plotH;

  const weightPts = weeklyPoints.map((p) => ({ x: xPos(p.week), y: yPos(toDisp(p.weightKg)) }));
  const bandHighPts = weeklyPoints.map((p) => ({ x: xPos(p.week), y: yPos(toDisp(p.bandHighKg)) }));
  const bandLowPts = weeklyPoints.map((p) => ({ x: xPos(p.week), y: yPos(toDisp(p.bandLowKg)) }));
  const fatPts = weeklyPoints.map((p) => ({ x: xPos(p.week), y: yPos(toDisp(p.fatMassKg)) }));
  const leanPts = weeklyPoints.map((p) => ({ x: xPos(p.week), y: yPos(toDisp(p.leanMassKg)) }));
  const ghostPts = ghostPoints?.map((p) => ({ x: xPos(p.week), y: yPos(toDisp(p.weightKg)) }));

  const stepEvery = Math.max(1, Math.ceil(weeklyPoints.length / 8));

  return (
    <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0d1924]">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            {renderRtlBidi(copy.chartTrajectoryTitle)}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {renderRtlBidi(copy.chartTrajectorySubtitle)}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowTable((s) => !s)}
          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-amber-400 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
        >
          {renderRtlBidi(showTable ? copy.chartViewSvgBtn : copy.chartViewTableBtn)}
        </button>
      </div>

      {/* Legend (markers + dash shapes so never color-only) */}
      <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-600 dark:text-slate-300">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-5 rounded-sm bg-amber-500/25 ring-1 ring-amber-500/40" aria-hidden="true" />
          {renderRtlBidi(copy.legendUncertaintyBand)}
        </span>
        <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900 dark:text-white">
          <span className="inline-block h-0.5 w-5 bg-amber-500" aria-hidden="true" />
          {renderRtlBidi(copy.legendMedianWeight)}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-0.5 w-5 border-t-2 border-dashed border-emerald-500" aria-hidden="true" />
          {renderRtlBidi(copy.legendLeanMass)}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-0.5 w-5 border-t-2 border-dotted border-rose-500" aria-hidden="true" />
          {renderRtlBidi(copy.legendFatMass)}
        </span>
        {ghostPoints && (
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-0.5 w-5 border-t-2 border-dashed border-slate-400" aria-hidden="true" />
            {renderRtlBidi(copy.legendBaselineGhost)}
          </span>
        )}
      </div>

      {/* Active Node Readout Bar */}
      {activePt && !showTable && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700/70 dark:bg-[#08111a]">
          <span className="font-bold text-amber-700 dark:text-amber-300">
            {renderRtlBidi(copy.colWeek)} <bdi dir="ltr">{Math.round(activePt.week)}</bdi>
          </span>
          <span>
            {renderRtlBidi(copy.colWeight)}:{" "}
            <strong className="text-slate-900 dark:text-white">
              <bdi dir="ltr">
                {formatMassValue(activePt.weightKg, unitSystem, locale)} {unit}
              </bdi>
            </strong>{" "}
            <span className="text-slate-500 dark:text-slate-400">
              (<bdi dir="ltr">
                {formatMassValue(activePt.bandLowKg, unitSystem, locale)}–
                {formatMassValue(activePt.bandHighKg, unitSystem, locale)} {unit}
              </bdi>)
            </span>
          </span>
          <span>
            {renderRtlBidi(copy.colLeanMass)}:{" "}
            <bdi dir="ltr" className="font-semibold text-emerald-700 dark:text-emerald-300">
              {formatMassValue(activePt.leanMassKg, unitSystem, locale)} {unit}
            </bdi>
          </span>
          <span>
            {renderRtlBidi(copy.colFatMass)}:{" "}
            <bdi dir="ltr" className="font-semibold text-rose-700 dark:text-rose-300">
              {formatMassValue(activePt.fatMassKg, unitSystem, locale)} {unit}
            </bdi>{" "}
            (<bdi dir="ltr">{formatDecimal(activePt.bodyFatPct, locale)}%</bdi>)
          </span>
          <span>
            {renderRtlBidi(copy.colTdee)}:{" "}
            <bdi dir="ltr" className="font-semibold">
              {formatKcalValue(activePt.tdeeKcal, locale)} kcal
            </bdi>
          </span>
        </div>
      )}

      {showTable ? (
        <ChartDataTable
          caption={copy.chartTrajectoryTitle}
          headers={[
            copy.colWeek,
            `${copy.colWeight} (${unit})`,
            `${copy.legendUncertaintyBand} (${unit})`,
            `${copy.colFatMass} (${unit})`,
            `${copy.colLeanMass} (${unit})`,
            copy.colBodyFatPct,
            `${copy.colTdee} (kcal)`,
            `${copy.colIntake} (kcal)`,
          ]}
          rows={weeklyPoints.map((pt) => [
            Math.round(pt.week),
            formatMassValue(pt.weightKg, unitSystem, locale, 2),
            `${formatMassValue(pt.bandLowKg, unitSystem, locale, 1)}–${formatMassValue(pt.bandHighKg, unitSystem, locale, 1)}`,
            formatMassValue(pt.fatMassKg, unitSystem, locale, 2),
            formatMassValue(pt.leanMassKg, unitSystem, locale, 2),
            `${formatDecimal(pt.bodyFatPct, locale, 1)}%`,
            formatKcalValue(pt.tdeeKcal, locale),
            formatKcalValue(pt.intakeKcal, locale),
          ])}
        />
      ) : (
        <div dir="ltr" className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label={copy.chartTrajectoryTitle}
            className="h-auto w-full min-w-[520px] select-none"
          >
            <defs>
              <pattern
                id="tdee-band-hatch"
                width="8"
                height="8"
                patternTransform="rotate(45 0 0)"
                patternUnits="userSpaceOnUse"
              >
                <rect width="8" height="8" fill="#f59e0b" fillOpacity="0.11" />
                <line x1="0" y1="0" x2="0" y2="8" stroke="#f59e0b" strokeOpacity="0.22" strokeWidth="1.5" />
              </pattern>
            </defs>

            {/* Horizontal gridlines & Y ticks */}
            {ticks.map((t) => {
              const yy = yPos(t);
              return (
                <g key={t}>
                  <line
                    x1={padL}
                    y1={yy}
                    x2={W - padR}
                    y2={yy}
                    stroke="currentColor"
                    strokeOpacity="0.12"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={padL - 8}
                    y={yy + 4}
                    textAnchor="end"
                    fontSize="10"
                    fill="currentColor"
                    fillOpacity="0.65"
                  >
                    {t.toFixed(0)} {unit}
                  </text>
                </g>
              );
            })}

            {/* X axis labels */}
            {weeklyPoints.map((pt, i) => {
              if (i % stepEvery !== 0 && i !== weeklyPoints.length - 1) return null;
              const xx = xPos(pt.week);
              return (
                <text
                  key={pt.day}
                  x={xx}
                  y={H - 14}
                  textAnchor="middle"
                  fontSize="10"
                  fill="currentColor"
                  fillOpacity="0.65"
                >
                  W{Math.round(pt.week)}
                </text>
              );
            })}

            {/* ±10% Uncertainty Band */}
            <path
              d={buildAreaPath(bandHighPts, bandLowPts)}
              fill="url(#tdee-band-hatch)"
              stroke="none"
            />

            {/* Ghost Baseline if What-If changed */}
            {ghostPts && (
              <path
                d={buildLinePath(ghostPts)}
                fill="none"
                stroke="#94a3b8"
                strokeWidth="2"
                strokeDasharray="5 5"
              />
            )}

            {/* Lean Mass (dashed emerald) */}
            <path
              d={buildLinePath(leanPts)}
              fill="none"
              stroke="#10b981"
              strokeWidth="2"
              strokeDasharray="6 3"
            />

            {/* Fat Mass (dotted rose) */}
            <path
              d={buildLinePath(fatPts)}
              fill="none"
              stroke="#f43f5e"
              strokeWidth="2"
              strokeDasharray="2 3"
            />

            {/* Median Weight (solid amber) */}
            <path
              d={buildLinePath(weightPts)}
              fill="none"
              stroke="#f59e0b"
              strokeWidth="3"
            />

            {/* Active vertical guide */}
            {weightPts[safeIdx] && (
              <line
                x1={weightPts[safeIdx].x}
                y1={padT}
                x2={weightPts[safeIdx].x}
                y2={H - padB}
                stroke="#f59e0b"
                strokeOpacity="0.45"
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />
            )}

            {/* Interactive focusable nodes */}
            {weeklyPoints.map((pt, idx) => {
              const pW = weightPts[idx];
              const pL = leanPts[idx];
              const pF = fatPts[idx];
              const isSelected = idx === safeIdx;
              const label = `Week ${Math.round(pt.week)}: Weight ${formatMassValue(pt.weightKg, unitSystem, locale)} ${unit}, Fat ${formatMassValue(pt.fatMassKg, unitSystem, locale)} ${unit}, Lean ${formatMassValue(pt.leanMassKg, unitSystem, locale)} ${unit}`;
              return (
                <g
                  key={pt.day}
                  tabIndex={0}
                  role="button"
                  aria-label={label}
                  onFocus={() => setActiveIdx(idx)}
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => setActiveIdx(idx)}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowRight") setActiveIdx(Math.min(weeklyPoints.length - 1, idx + 1));
                    else if (e.key === "ArrowLeft") setActiveIdx(Math.max(0, idx - 1));
                  }}
                  className="cursor-pointer focus:outline-none"
                >
                  <circle cx={pW.x} cy={pW.y} r="10" fill="transparent" />
                  {(isSelected || idx % stepEvery === 0 || idx === weeklyPoints.length - 1) && (
                    <>
                      <circle
                        cx={pW.x}
                        cy={pW.y}
                        r={isSelected ? 5 : 3.2}
                        fill="#f59e0b"
                        stroke="#08111a"
                        strokeWidth="1.2"
                      />
                      <rect
                        x={pL.x - 2.5}
                        y={pL.y - 2.5}
                        width="5"
                        height="5"
                        fill="#10b981"
                      />
                      <polygon
                        points={`${pF.x},${pF.y - 3.5} ${pF.x + 3.5},${pF.y} ${pF.x},${pF.y + 3.5} ${pF.x - 3.5},${pF.y}`}
                        fill="#f43f5e"
                      />
                    </>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      )}
    </div>
  );
}
