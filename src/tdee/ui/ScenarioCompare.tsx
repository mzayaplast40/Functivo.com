"use client";

import React from "react";
import type { LocaleCode } from "@/i18n/translations";
import { renderRtlBidi } from "@/lib/bidi";
import { computeTdee } from "../engine/tdee";
import { simulateBodyComposition } from "../engine/simulate";
import { kgToLb } from "../engine/units";
import type { TdeeProfileInput } from "../engine/types";
import type { TdeeLocaleBundle } from "../i18n/types";
import { formatDecimal, formatKcalValue, formatMassValue, massUnitLabel } from "../charts/svg";

export function ScenarioCompare({
  scenarioA,
  scenarioB,
  onCopyAtoB,
  onResetB,
  onApplyPresetB,
  locale,
  copy,
}: {
  scenarioA: TdeeProfileInput;
  scenarioB: TdeeProfileInput;
  onCopyAtoB: () => void;
  onResetB: () => void;
  onApplyPresetB: (preset: "aggressive" | "recomp") => void;
  locale: LocaleCode;
  copy: TdeeLocaleBundle;
}) {
  const tdeeA = computeTdee(scenarioA);
  const tdeeB = computeTdee(scenarioB);
  const simA = simulateBodyComposition(scenarioA);
  const simB = simulateBodyComposition(scenarioB);
  const unit = massUnitLabel(scenarioA.unitSystem);
  const toDisp = (kg: number) =>
    scenarioA.unitSystem === "imperial" ? kgToLb(kg) : kg;

  const rows = [
    {
      label: copy.kpiTdee,
      valA: `${formatKcalValue(tdeeA.tdeeKcal, locale)} kcal`,
      valB: `${formatKcalValue(tdeeB.tdeeKcal, locale)} kcal`,
      delta: `${Math.round(tdeeB.tdeeKcal - tdeeA.tdeeKcal) >= 0 ? "+" : ""}${formatKcalValue(tdeeB.tdeeKcal - tdeeA.tdeeKcal, locale)} kcal`,
    },
    {
      label: copy.kpiEndWeight,
      valA: `${formatMassValue(simA.finalWeightKg, scenarioA.unitSystem, locale)} ${unit}`,
      valB: `${formatMassValue(simB.finalWeightKg, scenarioA.unitSystem, locale)} ${unit}`,
      delta: `${toDisp(simB.finalWeightKg - simA.finalWeightKg) >= 0 ? "+" : ""}${formatDecimal(toDisp(simB.finalWeightKg - simA.finalWeightKg), locale, 2)} ${unit}`,
    },
    {
      label: copy.kpiFatChange,
      valA: `${formatDecimal(toDisp(simA.fatChangeKg), locale, 2)} ${unit}`,
      valB: `${formatDecimal(toDisp(simB.fatChangeKg), locale, 2)} ${unit}`,
      delta: `${toDisp(simB.fatChangeKg - simA.fatChangeKg) >= 0 ? "+" : ""}${formatDecimal(toDisp(simB.fatChangeKg - simA.fatChangeKg), locale, 2)} ${unit}`,
    },
    {
      label: copy.kpiLeanChange,
      valA: `${formatDecimal(toDisp(simA.leanChangeKg), locale, 2)} ${unit}`,
      valB: `${formatDecimal(toDisp(simB.leanChangeKg), locale, 2)} ${unit}`,
      delta: `${toDisp(simB.leanChangeKg - simA.leanChangeKg) >= 0 ? "+" : ""}${formatDecimal(toDisp(simB.leanChangeKg - simA.leanChangeKg), locale, 2)} ${unit}`,
    },
    {
      label: copy.kpiEndBf,
      valA: `${formatDecimal(simA.finalBodyFatPct, locale, 1)}%`,
      valB: `${formatDecimal(simB.finalBodyFatPct, locale, 1)}%`,
      delta: `${simB.finalBodyFatPct - simA.finalBodyFatPct >= 0 ? "+" : ""}${formatDecimal(simB.finalBodyFatPct - simA.finalBodyFatPct, locale, 1)}%`,
    },
  ];

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0d1924]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white">
          {renderRtlBidi(copy.compareHeading)}
        </h2>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onCopyAtoB}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold hover:border-amber-400 dark:border-slate-700 dark:bg-[#08111a]"
          >
            {renderRtlBidi(copy.compareCopyAtoB)}
          </button>
          <button
            type="button"
            onClick={() => onApplyPresetB("aggressive")}
            className="rounded-lg bg-rose-500/15 px-2.5 py-1 text-xs font-bold text-rose-700 hover:bg-rose-500/25 dark:text-rose-300"
          >
            {renderRtlBidi(copy.comparePresetAggressive)}
          </button>
          <button
            type="button"
            onClick={() => onApplyPresetB("recomp")}
            className="rounded-lg bg-teal-500/15 px-2.5 py-1 text-xs font-bold text-teal-800 hover:bg-teal-500/25 dark:text-teal-300"
          >
            {renderRtlBidi(copy.comparePresetRecomp)}
          </button>
          <button
            type="button"
            onClick={onResetB}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold hover:border-amber-400 dark:border-slate-700 dark:bg-[#08111a]"
          >
            {renderRtlBidi(copy.compareResetB)}
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
        <table className="w-full border-collapse text-xs">
          <thead className="bg-slate-50 text-slate-700 dark:bg-[#08111a] dark:text-slate-200">
            <tr>
              <th scope="col" className="px-3 py-2.5 text-start font-bold">
                {renderRtlBidi(copy.compareMetricCol)}
              </th>
              <th scope="col" className="px-3 py-2.5 text-start font-bold text-amber-700 dark:text-amber-300">
                {renderRtlBidi(copy.compareScenarioA)}
              </th>
              <th scope="col" className="px-3 py-2.5 text-start font-bold text-teal-700 dark:text-teal-300">
                {renderRtlBidi(copy.compareScenarioB)}
              </th>
              <th scope="col" className="px-3 py-2.5 text-start font-bold">
                {renderRtlBidi(copy.compareDeltaCol)}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {rows.map((r) => (
              <tr key={r.label}>
                <td className="px-3 py-2.5 font-semibold text-slate-800 dark:text-slate-200">
                  {renderRtlBidi(r.label)}
                </td>
                <td className="px-3 py-2.5">
                  <bdi dir="ltr" className="tabular-nums font-medium">
                    {r.valA}
                  </bdi>
                </td>
                <td className="px-3 py-2.5">
                  <bdi dir="ltr" className="tabular-nums font-medium">
                    {r.valB}
                  </bdi>
                </td>
                <td className="px-3 py-2.5 font-bold text-slate-900 dark:text-white">
                  <bdi dir="ltr" className="tabular-nums">
                    {r.delta}
                  </bdi>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
