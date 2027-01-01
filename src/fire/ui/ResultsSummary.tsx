"use client";

import React from "react";
import type { FireNumbersResult } from "../engine/fireNumbers";
import type { DeterministicProjectionResult } from "../engine/projection";
import type { MonteCarloResult } from "../engine/montecarlo";
import type { HorizonComparisonRow } from "../engine/solvers";
import type { DisplayBasis } from "../engine/types";
import type { FireLocaleBundle } from "../i18n/types";
import { formatFullCurrency } from "../charts/svg";

interface ResultsSummaryProps {
  fire: FireNumbersResult;
  det: DeterministicProjectionResult;
  mc: MonteCarloResult;
  horizons: readonly HorizonComparisonRow[];
  basis: DisplayBasis;
  currency: string;
  intlTag: string;
  copy: FireLocaleBundle;
}

function MiniProgress({ label, pct, value, color }: { label: string; pct: number; value: string; color: string }) {
  const clamped = Math.max(0, Math.min(100, pct));
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[11px]">
        <span className="font-semibold text-slate-700 dark:text-slate-200">{label}</span>
        <span className="tabular-nums text-slate-600 dark:text-slate-300">
          <bdi dir="ltr">{value}</bdi> (<bdi dir="ltr">{Math.round(pct)}%</bdi>)
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${clamped}%` }} />
      </div>
    </div>
  );
}

export function ResultsSummary({
  fire,
  det,
  mc,
  horizons,
  basis,
  currency,
  intlTag,
  copy,
}: ResultsSummaryProps) {
  const fmt = (v: number) => formatFullCurrency(v, currency, intlTag);
  const p10 = basis === "real" ? mc.terminalP10Real : mc.terminalP10Nominal;
  const p50 = basis === "real" ? mc.terminalP50Real : mc.terminalP50Nominal;
  const p90 = basis === "real" ? mc.terminalP90Real : mc.terminalP90Nominal;

  return (
    <div className="space-y-4">
      {/* Status Banners */}
      {fire.isAlreadyRetired && (
        <div className="rounded-lg border border-sky-400/50 bg-sky-500/10 px-3 py-2 text-xs font-semibold text-sky-800 dark:text-sky-200">
          {copy.outputs.alreadyRetired}
        </div>
      )}
      {fire.isFiReached && (
        <div className="rounded-lg border border-emerald-400/50 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-800 dark:text-emerald-200">
          {copy.outputs.fiReached} — {copy.outputs.yearsToFi}: <bdi dir="ltr">0</bdi>
        </div>
      )}

      {/* Key FIRE Target Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-amber-400/50 bg-amber-50/70 p-3 dark:border-amber-500/40 dark:bg-amber-500/10">
          <div className="text-[11px] font-medium text-amber-800 dark:text-amber-300">{copy.outputs.fireReal}</div>
          <div className="mt-1 text-lg font-extrabold tabular-nums text-slate-950 dark:text-white">
            <bdi dir="ltr">{fmt(fire.fireReal)}</bdi>
          </div>
          <div className="text-[10px] text-slate-500 dark:text-slate-400">
            {copy.outputs.multiple}: <bdi dir="ltr">{fire.multiple.toFixed(1)}×</bdi>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-[#08111a]/80">
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{copy.outputs.fireNominal}</div>
          <div className="mt-1 text-lg font-extrabold tabular-nums text-slate-950 dark:text-white">
            <bdi dir="ltr">{fmt(fire.fireNominal)}</bdi>
          </div>
          <div className="text-[10px] text-slate-500 dark:text-slate-400">
            <bdi dir="ltr">{fire.yearsToRetirement.toFixed(0)} yr</bdi>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-[#08111a]/80">
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{copy.outputs.fiAge}</div>
          <div className="mt-1 text-lg font-extrabold tabular-nums text-slate-950 dark:text-white">
            <bdi dir="ltr">{det.fiAge !== null ? det.fiAge.toFixed(1) : "—"}</bdi>
          </div>
          <div className="text-[10px] text-slate-500 dark:text-slate-400">
            {det.yearsToFi !== null ? <bdi dir="ltr">{`${det.yearsToFi.toFixed(1)} yr`}</bdi> : copy.outputs.notReachable}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-[#08111a]/80">
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{copy.outputs.coastFire}</div>
          <div className="mt-1 text-base font-bold tabular-nums text-slate-900 dark:text-white">
            <bdi dir="ltr">{fmt(fire.coastFireReal)}</bdi>
          </div>
          <div className="text-[10px] font-semibold text-sky-600 dark:text-sky-400">
            {fire.coastStatus === "coasting"
              ? `${copy.outputs.coastStatusCoasting} ✓`
              : `${copy.outputs.coastStatusGap}: ${fmt(fire.coastGap)}`}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-[#08111a]/80">
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{copy.outputs.baristaPrecise}</div>
          <div className="mt-1 text-base font-bold tabular-nums text-slate-900 dark:text-white">
            <bdi dir="ltr">{fmt(fire.baristaPreciseReal)}</bdi>
          </div>
          <div className="text-[10px] text-slate-500 dark:text-slate-400">
            {copy.outputs.baristaSimple}: <bdi dir="ltr">{fmt(fire.baristaSimpleReal)}</bdi>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-[#08111a]/80">
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{copy.outputs.fireWithOffsets}</div>
          <div className="mt-1 text-base font-bold tabular-nums text-slate-900 dark:text-white">
            <bdi dir="ltr">{fmt(fire.fireWithOffsetsReal)}</bdi>
          </div>
          <div className="text-[10px] text-slate-500 dark:text-slate-400">
            {copy.outputs.depletionAge}: <bdi dir="ltr">{det.depletionAge !== null ? det.depletionAge.toFixed(1) : copy.outputs.neverDepleted}</bdi>
          </div>
        </div>
      </div>

      {/* 5 Progress Bars */}
      <div className="space-y-2.5 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#08111a]/80">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">{copy.sections.progress}</h3>
        <MiniProgress label={copy.outputs.coastFire} pct={fire.coastProgressPct} value={fmt(fire.coastFireReal)} color="bg-sky-500" />
        <MiniProgress label={copy.outputs.leanFire} pct={fire.leanProgressPct} value={fmt(fire.leanFireReal)} color="bg-teal-500" />
        <MiniProgress label={copy.outputs.baristaPrecise} pct={fire.baristaProgressPct} value={fmt(fire.baristaPreciseReal)} color="bg-indigo-500" />
        <MiniProgress label={copy.outputs.fireReal} pct={fire.progressPct} value={fmt(fire.fireReal)} color="bg-amber-500" />
        <MiniProgress label={copy.outputs.fatFire} pct={fire.fatProgressPct} value={fmt(fire.fatFireReal)} color="bg-emerald-500" />
      </div>

      {/* Terminal Wealth & Stress Test */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#08111a]/80">
          <h3 className="mb-2 text-sm font-bold text-slate-900 dark:text-white">{copy.outputs.terminalMedian}</h3>
          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between"><span>{copy.outputs.terminalP10}</span><bdi dir="ltr" className="font-semibold tabular-nums">{fmt(p10)}</bdi></div>
            <div className="flex justify-between"><span>{copy.outputs.terminalMedian}</span><bdi dir="ltr" className="font-bold tabular-nums text-amber-600 dark:text-amber-400">{fmt(p50)}</bdi></div>
            <div className="flex justify-between"><span>{copy.outputs.terminalP90}</span><bdi dir="ltr" className="font-semibold tabular-nums">{fmt(p90)}</bdi></div>
            <div className="flex justify-between border-t border-slate-100 pt-1.5 dark:border-slate-800">
              <span>{copy.outputs.probAbove2x}</span>
              <bdi dir="ltr" className="font-bold tabular-nums">{mc.probAbove2xFirePct.toFixed(1)}%</bdi>
            </div>
            <div className="flex justify-between">
              <span>{copy.outputs.medianRuinAge}</span>
              <bdi dir="ltr" className="font-semibold tabular-nums">{mc.medianRuinAge !== null ? mc.medianRuinAge.toFixed(1) : "—"}</bdi>
            </div>
          </div>
        </div>

        {mc.stressTest && (
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#08111a]/80">
            <h3 className="mb-2 text-sm font-bold text-slate-900 dark:text-white">{copy.sections.stressTest}</h3>
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between"><span>{copy.outputs.baseline}</span><bdi dir="ltr" className="font-bold tabular-nums">{mc.stressTest.baselineSuccessPct.toFixed(1)}%</bdi></div>
              <div className="flex justify-between"><span>{copy.outputs.earlyShock}</span><bdi dir="ltr" className="font-bold tabular-nums text-rose-600 dark:text-rose-400">{mc.stressTest.earlyShockSuccessPct.toFixed(1)}%</bdi></div>
              <div className="flex justify-between"><span>{copy.outputs.lateShock}</span><bdi dir="ltr" className="font-bold tabular-nums text-emerald-600 dark:text-emerald-400">{mc.stressTest.lateShockSuccessPct.toFixed(1)}%</bdi></div>
              <div className="flex justify-between border-t border-slate-100 pt-1.5 dark:border-slate-800">
                <span>Δ (Early − Late)</span>
                <bdi dir="ltr" className="font-extrabold tabular-nums">{mc.stressTest.earlyMinusLatePct.toFixed(1)} pp</bdi>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Horizon Check 30/40/50/60 yrs */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#08111a]/80">
        <h3 className="mb-2 text-sm font-bold text-slate-900 dark:text-white">{copy.sections.horizonCheck}</h3>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {horizons.map((h) => (
            <div key={h.horizonYears} className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-center dark:border-slate-800 dark:bg-slate-900/50">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <bdi dir="ltr">{h.horizonYears} yr</bdi>
              </div>
              <div className="mt-0.5 text-base font-extrabold tabular-nums text-slate-900 dark:text-white">
                <bdi dir="ltr">{h.successRatePct.toFixed(1)}%</bdi>
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400">
                <bdi dir="ltr">{fmt(h.terminalP50Real)}</bdi>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Deterministic Table */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#08111a]/80">
        <h3 className="mb-2 text-sm font-bold text-slate-900 dark:text-white">{copy.sections.detTable}</h3>
        <div className="max-h-72 overflow-x-auto overflow-y-auto rounded-lg border border-slate-200 dark:border-slate-800">
          <table className="w-full min-w-[540px] text-xs">
            <thead className="sticky top-0 bg-slate-100 dark:bg-slate-900">
              <tr>
                <th className="px-2.5 py-1.5 text-start">{copy.charts.colAge}</th>
                <th className="px-2.5 py-1.5 text-end">{copy.charts.colContrib}</th>
                <th className="px-2.5 py-1.5 text-end">{copy.charts.colGrowth}</th>
                <th className="px-2.5 py-1.5 text-end">{copy.charts.colWithdrawal}</th>
                <th className="px-2.5 py-1.5 text-end">{copy.charts.colBalReal}</th>
                <th className="px-2.5 py-1.5 text-end">{copy.charts.colBalNom}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {det.rows.map((r) => (
                <tr key={r.age} className={r.phase === "retirement" ? "bg-amber-50/30 dark:bg-amber-500/5" : ""}>
                  <td className="px-2.5 py-1 font-semibold"><bdi dir="ltr">{r.age}</bdi></td>
                  <td className="px-2.5 py-1 text-end tabular-nums"><bdi dir="ltr">{fmt(r.contributions)}</bdi></td>
                  <td className="px-2.5 py-1 text-end tabular-nums text-emerald-600 dark:text-emerald-400"><bdi dir="ltr">{fmt(r.growth)}</bdi></td>
                  <td className="px-2.5 py-1 text-end tabular-nums text-rose-600 dark:text-rose-400"><bdi dir="ltr">{fmt(r.withdrawal)}</bdi></td>
                  <td className="px-2.5 py-1 text-end font-semibold tabular-nums"><bdi dir="ltr">{fmt(r.balanceReal)}</bdi></td>
                  <td className="px-2.5 py-1 text-end tabular-nums text-slate-500 dark:text-slate-400"><bdi dir="ltr">{fmt(r.balanceNominal)}</bdi></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
