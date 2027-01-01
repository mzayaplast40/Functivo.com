"use client";

import React, { useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import { renderRtlBidi } from "@/lib/bidi";
import type { FatigueAnalysis } from "../engine/types";
import type { EcommerceLocaleBundle } from "../i18n/types";
import { buildLinePath, formatMoney, formatRatio, niceTicks } from "./svg";
import { EcommerceDataTable } from "./DataTable";

export function ProfitRoasChart({
  fatigue,
  ghostFatigue,
  currentSpend,
  currency,
  locale,
  copy,
}: {
  fatigue: FatigueAnalysis;
  ghostFatigue?: FatigueAnalysis;
  currentSpend: number;
  currency: string;
  locale: LocaleCode;
  copy: EcommerceLocaleBundle;
}) {
  const [showTable, setShowTable] = useState(false);

  const pts = fatigue.curve;
  const ghostPts = ghostFatigue?.curve ?? [];
  const allSpends = [...pts, ...ghostPts].map((p) => p.spend);
  const allProfits = [...pts, ...ghostPts].map((p) => p.monthlyProfit);
  const allRoas = [...pts, ...ghostPts].map((p) => p.grossRoas);

  const maxSpend = Math.max(100, ...allSpends);
  const pMinRaw = Math.min(0, ...allProfits);
  const pMaxRaw = Math.max(100, ...allProfits);
  const pTicks = niceTicks(pMinRaw, pMaxRaw, 4);
  const pMin = pTicks[0];
  const pMax = pTicks[pTicks.length - 1];
  const rMax = Math.max(1, ...allRoas) * 1.15;

  const W = 680;
  const H = 260;
  const padL = 72;
  const padR = 54;
  const padT = 22;
  const padB = 38;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const xOf = (s: number) => padL + (s / Math.max(1e-6, maxSpend)) * plotW;
  const yProfit = (p: number) =>
    padT + ((pMax - p) / Math.max(1e-6, pMax - pMin)) * plotH;
  const yRoas = (r: number) => padT + ((rMax - r) / Math.max(1e-6, rMax)) * plotH;

  const profitPath = buildLinePath(pts.map((p) => ({ x: xOf(p.spend), y: yProfit(p.monthlyProfit) })));
  const roasPath = buildLinePath(pts.map((p) => ({ x: xOf(p.spend), y: yRoas(p.grossRoas) })));
  const ghostPath =
    ghostPts.length > 0
      ? buildLinePath(ghostPts.map((p) => ({ x: xOf(p.spend), y: yProfit(p.monthlyProfit) })))
      : "";

  const zeroY = yProfit(0);

  return (
    <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0d1924]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-1">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            {renderRtlBidi(copy.chartProfitRoasTitle)}
          </h3>
          <div className="flex flex-wrap gap-3 text-[11px] font-medium text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-4 rounded-sm bg-teal-500" />
              {renderRtlBidi(copy.legendMonthlyProfit)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-4 border-b-2 border-dashed border-amber-500" />
              {renderRtlBidi(copy.legendGrossRoas)}
            </span>
            {fatigue.optimalSpend > 0 && (
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                {renderRtlBidi(copy.legendOptimalSpend)}
              </span>
            )}
            {ghostPts.length > 0 && (
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-4 border-b-2 border-dotted border-slate-400" />
                {renderRtlBidi(copy.legendBaselineGhost)}
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowTable((s) => !s)}
          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-amber-400 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
        >
          {renderRtlBidi(showTable ? copy.chartViewSvgBtn : copy.chartViewTableBtn)}
        </button>
      </div>

      {showTable ? (
        <EcommerceDataTable
          caption={copy.chartProfitRoasTitle}
          headers={[copy.colSpend, copy.colCpa, copy.colMarginalCpa, copy.colRoas, copy.colProfit]}
          rows={pts.map((p) => [
            formatMoney(p.spend, currency, locale),
            formatMoney(p.cpa, currency, locale),
            formatMoney(p.marginalCpa, currency, locale),
            formatRatio(p.grossRoas, locale, 2),
            formatMoney(p.monthlyProfit, currency, locale),
          ])}
        />
      ) : (
        <div dir="ltr" className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label={copy.chartProfitRoasTitle}
            className="h-auto w-full min-w-[480px]"
          >
            {pTicks.map((t) => {
              const y = yProfit(t);
              return (
                <g key={t}>
                  <line
                    x1={padL}
                    y1={y}
                    x2={W - padR}
                    y2={y}
                    stroke="currentColor"
                    strokeOpacity={Math.abs(t) < 1e-6 ? 0.45 : 0.12}
                    strokeDasharray={Math.abs(t) < 1e-6 ? undefined : "3 3"}
                  />
                  <text
                    x={padL - 8}
                    y={y + 4}
                    textAnchor="end"
                    fontSize="10"
                    fill="currentColor"
                    fillOpacity="0.68"
                  >
                    {formatMoney(t, currency, locale)}
                  </text>
                </g>
              );
            })}

            {zeroY >= padT && zeroY <= H - padB && (
              <line x1={padL} y1={zeroY} x2={W - padR} y2={zeroY} stroke="currentColor" strokeOpacity="0.4" />
            )}

            {/* Right Y-axis ticks for ROAS */}
            {[0, 0.5, 1].map((frac) => {
              const rVal = rMax * frac;
              const y = yRoas(rVal);
              return (
                <text
                  key={frac}
                  x={W - padR + 8}
                  y={y + 4}
                  fontSize="10"
                  fill="#d97706"
                  fontWeight="600"
                >
                  {rVal.toFixed(1)}×
                </text>
              );
            })}

            {ghostPath && (
              <path
                d={ghostPath}
                fill="none"
                stroke="#94a3b8"
                strokeWidth="2"
                strokeDasharray="3 4"
              />
            )}

            <path d={profitPath} fill="none" stroke="#14b8a6" strokeWidth="2.8" />
            <path d={roasPath} fill="none" stroke="#f59e0b" strokeWidth="2" strokeDasharray="6 4" />

            {/* Current spend line */}
            {currentSpend > 0 && currentSpend <= maxSpend && (
              <line
                x1={xOf(currentSpend)}
                y1={padT}
                x2={xOf(currentSpend)}
                y2={H - padB}
                stroke="#0ea5e9"
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />
            )}

            {/* Optimal S* marker */}
            {fatigue.optimalSpend > 0 && fatigue.optimalSpend <= maxSpend && (
              <g
                tabIndex={0}
                aria-label={`S*: ${formatMoney(fatigue.optimalSpend, currency, locale)} -> ${formatMoney(fatigue.optimalProfit, currency, locale)}`}
              >
                <circle
                  cx={xOf(fatigue.optimalSpend)}
                  cy={yProfit(fatigue.optimalProfit)}
                  r="5.5"
                  fill="#e11d48"
                  stroke="#fff"
                  strokeWidth="1.5"
                />
                <text
                  x={xOf(fatigue.optimalSpend)}
                  y={Math.max(padT + 10, yProfit(fatigue.optimalProfit) - 10)}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="700"
                  fill="#e11d48"
                >
                  S* {formatMoney(fatigue.optimalSpend, currency, locale)}
                </text>
              </g>
            )}

            {/* X-axis spend labels */}
            {[0, 0.25, 0.5, 0.75, 1].map((f) => {
              const sVal = maxSpend * f;
              return (
                <text
                  key={f}
                  x={xOf(sVal)}
                  y={H - 12}
                  textAnchor="middle"
                  fontSize="10"
                  fill="currentColor"
                  fillOpacity="0.7"
                >
                  {formatMoney(sVal, currency, locale)}
                </text>
              );
            })}
          </svg>
        </div>
      )}
    </div>
  );
}
