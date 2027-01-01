"use client";

import React, { useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import { renderRtlBidi } from "@/lib/bidi";
import type { CohortLtvResult } from "../engine/types";
import type { EcommerceLocaleBundle } from "../i18n/types";
import { buildLinePath, formatDecimal, formatMoney, niceTicks } from "./svg";
import { EcommerceDataTable } from "./DataTable";

export function CashFlowChart({
  cohort,
  ghostCohort,
  currency,
  locale,
  copy,
}: {
  cohort: CohortLtvResult;
  ghostCohort?: CohortLtvResult;
  currency: string;
  locale: LocaleCode;
  copy: EcommerceLocaleBundle;
}) {
  const [showTable, setShowTable] = useState(false);

  const rows = cohort.rows;
  const ghostRows = ghostCohort?.rows ?? [];
  const allVals = [
    0,
    ...rows.flatMap((r) => [r.netCashFlow, r.cumulativeCashFlow]),
    ...ghostRows.flatMap((r) => [r.cumulativeCashFlow]),
  ];
  const ticks = niceTicks(Math.min(...allVals), Math.max(100, ...allVals), 4);
  const yMin = ticks[0];
  const yMax = ticks[ticks.length - 1];

  const W = 680;
  const H = 260;
  const padL = 74;
  const padR = 18;
  const padT = 22;
  const padB = 34;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const yOf = (v: number) => padT + ((yMax - v) / Math.max(1e-6, yMax - yMin)) * plotH;
  const zeroY = yOf(0);
  const stepW = plotW / Math.max(1, rows.length);
  const barW = Math.min(26, stepW * 0.52);

  const cumLine = buildLinePath(
    rows.map((r, i) => ({
      x: padL + i * stepW + stepW / 2,
      y: yOf(r.cumulativeCashFlow),
    }))
  );

  const ghostLine =
    ghostRows.length > 0
      ? buildLinePath(
          ghostRows.map((r, i) => ({
            x: padL + i * stepW + stepW / 2,
            y: yOf(r.cumulativeCashFlow),
          }))
        )
      : "";

  return (
    <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0d1924]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-1">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            {renderRtlBidi(copy.chartCashFlowTitle)}
          </h3>
          <div className="flex flex-wrap gap-3 text-[11px] font-medium text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-3 rounded-sm bg-sky-500/70" />
              {renderRtlBidi(copy.legendNetCash)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-4 rounded-sm bg-amber-500" />
              {renderRtlBidi(copy.legendCumCash)}
            </span>
            {ghostRows.length > 0 && (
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
          caption={copy.chartCashFlowTitle}
          headers={[
            copy.colMonth,
            copy.colNewOrders,
            copy.colRepeatOrders,
            copy.colCashIn,
            copy.colCogsOut,
            copy.colNetCash,
            copy.colCumCash,
          ]}
          rows={rows.map((r) => [
            `M${r.month}`,
            formatDecimal(r.newPaidOrders + r.newOrganicOrders, locale, 0),
            formatDecimal(r.repeatOrders, locale, 1),
            formatMoney(r.cashInflow, currency, locale),
            formatMoney(r.cogsOutflow + r.initialInventoryOutflow, currency, locale),
            formatMoney(r.netCashFlow, currency, locale),
            formatMoney(r.cumulativeCashFlow, currency, locale),
          ])}
        />
      ) : (
        <div dir="ltr" className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label={copy.chartCashFlowTitle}
            className="h-auto w-full min-w-[480px]"
          >
            <defs>
              <pattern id="cf-neg-hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <rect width="5" height="5" fill="#e11d48" fillOpacity="0.28" />
                <line x1="0" y1="0" x2="0" y2="5" stroke="#e11d48" strokeWidth="1.6" />
              </pattern>
            </defs>

            {ticks.map((t) => {
              const y = yOf(t);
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

            <line x1={padL} y1={zeroY} x2={W - padR} y2={zeroY} stroke="currentColor" strokeOpacity="0.4" />

            {rows.map((r, i) => {
              const cx = padL + i * stepW + stepW / 2;
              const yVal = yOf(r.netCashFlow);
              const barY = Math.min(zeroY, yVal);
              const barH = Math.max(2, Math.abs(zeroY - yVal));
              const isNeg = r.netCashFlow < 0;
              return (
                <g
                  key={r.month}
                  tabIndex={0}
                  aria-label={`M${r.month}: Net ${formatMoney(r.netCashFlow, currency, locale)}, Cum ${formatMoney(r.cumulativeCashFlow, currency, locale)}`}
                >
                  <rect
                    x={cx - barW / 2}
                    y={barY}
                    width={barW}
                    height={barH}
                    rx="2.5"
                    fill={isNeg ? "url(#cf-neg-hatch)" : "#0ea5e9"}
                    fillOpacity={isNeg ? 1 : 0.65}
                    stroke={isNeg ? "#e11d48" : "#0284c7"}
                    strokeWidth="1"
                  />
                  <text
                    x={cx}
                    y={H - 12}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="600"
                    fill="currentColor"
                    fillOpacity="0.78"
                  >
                    M{r.month}
                  </text>
                </g>
              );
            })}

            {ghostLine && (
              <path
                d={ghostLine}
                fill="none"
                stroke="#94a3b8"
                strokeWidth="2"
                strokeDasharray="3 4"
              />
            )}

            <path d={cumLine} fill="none" stroke="#f59e0b" strokeWidth="2.8" />
            {rows.map((r, i) => (
              <circle
                key={r.month}
                cx={padL + i * stepW + stepW / 2}
                cy={yOf(r.cumulativeCashFlow)}
                r="3.2"
                fill="#f59e0b"
              />
            ))}
          </svg>
        </div>
      )}
    </div>
  );
}
