"use client";

import React, { useMemo, useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import type { ScheduleResult } from "../engine/types";
import { fromMinor } from "../engine/money";
import type { LoanLocaleBundle } from "../i18n/types";
import { buildAreaPath, buildLinePath, formatCompactCurrency, formatCurrency, niceTicks } from "./svg";

export function BalanceCompare({
  baseline,
  accelerated,
  recast,
  currency,
  locale,
  copy,
}: {
  baseline: ScheduleResult;
  accelerated: ScheduleResult;
  recast?: ScheduleResult;
  currency: string;
  locale: LocaleCode;
  copy: LoanLocaleBundle;
}) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [showTable, setShowTable] = useState(false);

  const W = 720;
  const H = 260;
  const pad = { top: 20, right: 20, bottom: 34, left: 66 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const { maxN, maxBal, ticks, basePts, accelPts, recastPts, gapPath, sampled } = useMemo(() => {
    const nMax = Math.max(1, baseline.rows.length, accelerated.rows.length, recast?.rows.length ?? 0);
    const maxMinor = Math.max(
      baseline.effectivePrincipalMinor,
      accelerated.effectivePrincipalMinor,
      100
    );
    const maxMajor = fromMinor(maxMinor, currency);
    const tks = niceTicks(0, maxMajor, 4);
    const yTop = Math.max(maxMajor, tks[tks.length - 1] || maxMajor);

    const step = Math.max(1, Math.ceil(nMax / 120));
    const idxList: number[] = [];
    for (let i = 0; i < nMax; i += step) idxList.push(i);
    if (idxList[idxList.length - 1] !== nMax - 1) idxList.push(nMax - 1);

    const sx = (idx: number) => pad.left + (nMax <= 1 ? 0 : (idx / (nMax - 1)) * plotW);
    const sy = (val: number) => pad.top + plotH - (yTop > 0 ? (val / yTop) * plotH : 0);

    const getBal = (sched: ScheduleResult | undefined, idx: number) => {
      if (!sched || sched.rows.length === 0) return 0;
      if (idx >= sched.rows.length) return 0;
      return fromMinor(sched.rows[idx].closingMinor, currency);
    };

    const bPts = idxList.map((idx) => ({ x: sx(idx), y: sy(getBal(baseline, idx)) }));
    const aPts = idxList.map((idx) => ({ x: sx(idx), y: sy(getBal(accelerated, idx)) }));
    const rPts = recast ? idxList.map((idx) => ({ x: sx(idx), y: sy(getBal(recast, idx)) })) : [];
    const tableRows = idxList.map((idx) => ({
      period: idx + 1,
      date: baseline.rows[idx]?.dueDate ?? accelerated.rows[idx]?.dueDate ?? "",
      base: getBal(baseline, idx),
      accel: getBal(accelerated, idx),
      recast: recast ? getBal(recast, idx) : null,
    }));

    return {
      maxN: nMax,
      maxBal: yTop,
      ticks: tks,
      basePts: bPts,
      accelPts: aPts,
      recastPts: rPts,
      gapPath: buildAreaPath(bPts, aPts),
      sampled: tableRows,
    };
  }, [baseline, accelerated, recast, currency, plotW, plotH, pad.left, pad.top]);

  const active = hoverIdx !== null ? sampled[hoverIdx] : null;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0d1924]">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">{copy.chartBalanceTitle}</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">{copy.chartBalanceSub}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-400" /> {copy.chartStandard}
          </span>
          <span className="inline-flex items-center gap-1.5 text-teal-600 dark:text-teal-400">
            <span className="h-2.5 w-2.5 rounded-full bg-teal-500" /> {copy.chartAccelerated}
          </span>
          {recast && (
            <span className="inline-flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> {copy.chartRecast}
            </span>
          )}
          <button
            type="button"
            onClick={() => setShowTable((v) => !v)}
            className="rounded-md border border-slate-200 px-2 py-0.5 text-[11px] font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {showTable ? copy.hideDataTable : copy.viewDataTable}
          </button>
        </div>
      </div>

      <div className="relative overflow-hidden" dir="ltr">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full select-none" role="img" aria-label={copy.chartBalanceTitle}>
          {ticks.map((t) => {
            const y = pad.top + plotH - (maxBal > 0 ? (t / maxBal) * plotH : 0);
            return (
              <g key={t}>
                <line x1={pad.left} x2={W - pad.right} y1={y} y2={y} stroke="currentColor" strokeOpacity="0.1" />
                <text x={pad.left - 8} y={y + 4} textAnchor="end" fontSize="10" className="fill-slate-500 dark:fill-slate-400">
                  {formatCompactCurrency(t, currency, locale)}
                </text>
              </g>
            );
          })}

          <path d={gapPath} fill="#14b8a6" fillOpacity="0.14" />
          <path d={buildLinePath(basePts)} fill="none" stroke="#94a3b8" strokeWidth="2" strokeDasharray="5,4" />
          <path d={buildLinePath(accelPts)} fill="none" stroke="#14b8a6" strokeWidth="2.5" />
          {recast && recastPts.length > 0 && (
            <path d={buildLinePath(recastPts)} fill="none" stroke="#f59e0b" strokeWidth="2" />
          )}

          {/* X axis labels */}
          {[0, 0.25, 0.5, 0.75, 1].map((f) => {
            const idx = Math.round(f * Math.max(0, maxN - 1));
            const x = pad.left + f * plotW;
            return (
              <text key={f} x={x} y={H - 10} textAnchor="middle" fontSize="10" className="fill-slate-500 dark:fill-slate-400">
                {`#${idx + 1}`}
              </text>
            );
          })}

          {/* Hover hit rects */}
          {sampled.map((pt, i) => {
            const x = basePts[i].x;
            const colW = plotW / Math.max(1, sampled.length);
            return (
              <rect
                key={pt.period}
                x={x - colW / 2}
                y={pad.top}
                width={Math.max(4, colW)}
                height={plotH}
                fill="transparent"
                tabIndex={i % 6 === 0 ? 0 : -1}
                onMouseEnter={() => setHoverIdx(i)}
                onMouseLeave={() => setHoverIdx(null)}
                onFocus={() => setHoverIdx(i)}
                onBlur={() => setHoverIdx(null)}
              />
            );
          })}

          {active && hoverIdx !== null && (
            <g pointerEvents="none">
              <line x1={basePts[hoverIdx].x} x2={basePts[hoverIdx].x} y1={pad.top} y2={pad.top + plotH} stroke="#14b8a6" strokeOpacity="0.45" strokeDasharray="3,3" />
              <circle cx={basePts[hoverIdx].x} cy={basePts[hoverIdx].y} r="4" fill="#94a3b8" />
              <circle cx={accelPts[hoverIdx].x} cy={accelPts[hoverIdx].y} r="4.5" fill="#14b8a6" />
            </g>
          )}
        </svg>

        {active && (
          <div className="mt-2 flex flex-wrap gap-4 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-[#08111a]">
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              #{active.period} (<bdi dir="ltr">{active.date}</bdi>)
            </span>
            <span className="text-slate-600 dark:text-slate-300">
              {copy.chartStandard}: <bdi dir="ltr" className="font-semibold">{formatCurrency(active.base, currency, locale)}</bdi>
            </span>
            <span className="text-teal-700 dark:text-teal-300">
              {copy.chartAccelerated}: <bdi dir="ltr" className="font-semibold">{formatCurrency(active.accel, currency, locale)}</bdi>
            </span>
            <span className="text-emerald-700 dark:text-emerald-300">
              Δ: <bdi dir="ltr" className="font-semibold">{formatCurrency(Math.max(0, active.base - active.accel), currency, locale)}</bdi>
            </span>
          </div>
        )}
      </div>

      {showTable && (
        <div className="mt-3 max-h-56 overflow-auto rounded-lg border border-slate-200 dark:border-slate-700">
          <table className="w-full text-xs">
            <thead className="sticky top-0 bg-slate-100 dark:bg-slate-800">
              <tr>
                <th className="px-2 py-1 text-start">#</th>
                <th className="px-2 py-1 text-start">{copy.colDate}</th>
                <th className="px-2 py-1 text-end">{copy.chartStandard}</th>
                <th className="px-2 py-1 text-end">{copy.chartAccelerated}</th>
              </tr>
            </thead>
            <tbody>
              {sampled.slice(0, 60).map((r) => (
                <tr key={r.period} className="border-t border-slate-100 dark:border-slate-800">
                  <td className="px-2 py-1 tabular-nums">{r.period}</td>
                  <td className="px-2 py-1"><bdi dir="ltr">{r.date}</bdi></td>
                  <td className="px-2 py-1 text-end tabular-nums"><bdi dir="ltr">{formatCurrency(r.base, currency, locale)}</bdi></td>
                  <td className="px-2 py-1 text-end tabular-nums"><bdi dir="ltr">{formatCurrency(r.accel, currency, locale)}</bdi></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
