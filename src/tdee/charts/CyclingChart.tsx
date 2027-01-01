"use client";

import React, { useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import { hasRtlCharacters, isolateBidiPlainText, renderRtlBidi } from "@/lib/bidi";
import type { CyclingSplit } from "../engine/types";
import type { TdeeLocaleBundle } from "../i18n/types";
import { formatKcalValue } from "./svg";
import { ChartDataTable } from "./DataTable";

export function CyclingChart({
  cycling,
  locale,
  copy,
}: {
  cycling: CyclingSplit;
  locale: LocaleCode;
  copy: TdeeLocaleBundle;
}) {
  const [showTable, setShowTable] = useState(false);

  const avgMacros = {
    proteinG: cycling.trainingDayMacros.proteinG,
    carbsG:
      (cycling.trainingDaysPerWeek * cycling.trainingDayMacros.carbsG +
        cycling.restDaysPerWeek * cycling.restDayMacros.carbsG) /
      7,
    fatG: cycling.trainingDayMacros.fatG,
  };

  const bars = [
    { label: copy.cyclingTrainDay, kcal: cycling.trainingDayKcal, macros: cycling.trainingDayMacros },
    { label: copy.cyclingRestDay, kcal: cycling.restDayKcal, macros: cycling.restDayMacros },
    { label: copy.cyclingWeeklyAvg, kcal: cycling.weeklyAverageKcal, macros: avgMacros },
  ];

  const maxKcal = Math.max(1000, ...bars.map((b) => b.kcal)) * 1.1;

  return (
    <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0d1924]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
          {renderRtlBidi(copy.chartCyclingTitle)}
        </h3>
        <button
          type="button"
          onClick={() => setShowTable((s) => !s)}
          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-amber-400 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
        >
          {renderRtlBidi(showTable ? copy.chartViewSvgBtn : copy.chartViewTableBtn)}
        </button>
      </div>

      {showTable ? (
        <ChartDataTable
          caption={copy.chartCyclingTitle}
          headers={["Day Type", "kcal", copy.colProtein, copy.colCarbs, copy.colFat]}
          rows={bars.map((b) => [
            b.label,
            formatKcalValue(b.kcal, locale),
            Math.round(b.macros.proteinG),
            Math.round(b.macros.carbsG),
            Math.round(b.macros.fatG),
          ])}
        />
      ) : (
        <div dir="ltr" className="w-full">
          <svg
            viewBox="0 0 540 165"
            role="img"
            aria-label={copy.chartCyclingTitle}
            className="h-auto w-full"
          >
            {bars.map((b, i) => {
              const y = 18 + i * 48;
              const pKcal = b.macros.proteinG * 4;
              const cKcal = b.macros.carbsG * 4;
              const fKcal = b.macros.fatG * 9;
              const scale = 320 / maxKcal;
              const wP = pKcal * scale;
              const wC = cKcal * scale;
              const wF = fKcal * scale;
              const x0 = 138;
              return (
                <g key={b.label}>
                  <text
                    x={x0 - 10}
                    y={y + 17}
                    textAnchor="end"
                    fontSize="11"
                    fontWeight="600"
                    fill="currentColor"
                  >
                    {hasRtlCharacters(b.label)
                      ? `\u2067${isolateBidiPlainText(b.label)}\u2069`
                      : b.label}
                  </text>
                  <rect x={x0} y={y} width={wP} height={26} fill="#14b8a6" rx="3" />
                  <rect x={x0 + wP} y={y} width={wC} height={26} fill="#f59e0b" />
                  <rect x={x0 + wP + wC} y={y} width={wF} height={26} fill="#6366f1" rx="3" />
                  <text
                    x={x0 + wP + wC + wF + 8}
                    y={y + 17}
                    fontSize="11"
                    fontWeight="700"
                    fill="currentColor"
                  >
                    {Math.round(b.kcal)} kcal ({Math.round(b.macros.carbsG)}g C)
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      )}
    </div>
  );
}
