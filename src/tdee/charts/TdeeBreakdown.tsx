"use client";

import React, { useState } from "react";
import { LOCALES, type LocaleCode } from "@/i18n/translations";
import { isolateBidiPlainText, renderRtlBidi } from "@/lib/bidi";
import type { TdeeBreakdownResult } from "../engine/types";
import type { TdeeLocaleBundle } from "../i18n/types";
import { formatDecimal, formatKcalValue } from "./svg";
import { ChartDataTable } from "./DataTable";

export function TdeeBreakdown({
  tdee,
  locale,
  copy,
}: {
  tdee: TdeeBreakdownResult;
  locale: LocaleCode;
  copy: TdeeLocaleBundle;
}) {
  const [showTable, setShowTable] = useState(false);
  const isRtl = LOCALES[locale].dir === "rtl";

  const segments = [
    { key: "BMR", label: copy.kpiBmr, kcal: tdee.bmrKcal, color: "#14b8a6", pattern: "none" },
    { key: "OccNEAT", label: copy.occupationLabel, kcal: tdee.occNeatKcal, color: "#0ea5e9", pattern: "diag" },
    { key: "Steps", label: copy.dailyStepsLabel, kcal: tdee.stepsKcal, color: "#f59e0b", pattern: "dots" },
    { key: "EAT", label: copy.exercisesHeading, kcal: tdee.eatKcal, color: "#a855f7", pattern: "vert" },
    { key: "TEF", label: "TEF", kcal: tdee.tefKcal, color: "#10b981", pattern: "none" },
  ];

  const total = Math.max(1, tdee.tdeeKcal);
  let cursor = 0;

  return (
    <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0d1924]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
          {renderRtlBidi(copy.chartTdeeBreakdownTitle)}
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
          caption={copy.chartTdeeBreakdownTitle}
          headers={["Component", "kcal/day", "% TDEE"]}
          rows={segments.map((s) => [
            s.label,
            formatKcalValue(s.kcal, locale),
            `${formatDecimal((s.kcal / total) * 100, locale, 1)}%`,
          ])}
        />
      ) : (
        <>
          <div dir="ltr" className="w-full">
            <svg
              viewBox="0 0 600 44"
              role="img"
              aria-label={copy.chartTdeeBreakdownTitle}
              className="h-11 w-full overflow-hidden rounded-xl"
            >
              <defs>
                <pattern id="pat-diag" width="6" height="6" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
                  <rect width="6" height="6" fill="#0ea5e9" />
                  <line x1="0" y1="0" x2="0" y2="6" stroke="#ffffff" strokeOpacity="0.28" strokeWidth="2" />
                </pattern>
                <pattern id="pat-dots" width="6" height="6" patternUnits="userSpaceOnUse">
                  <rect width="6" height="6" fill="#f59e0b" />
                  <circle cx="3" cy="3" r="1.1" fill="#08111a" fillOpacity="0.25" />
                </pattern>
                <pattern id="pat-vert" width="5" height="5" patternUnits="userSpaceOnUse">
                  <rect width="5" height="5" fill="#a855f7" />
                  <line x1="0" y1="0" x2="0" y2="5" stroke="#ffffff" strokeOpacity="0.25" strokeWidth="1.5" />
                </pattern>
              </defs>
              {segments.map((seg) => {
                const w = (seg.kcal / total) * 600;
                const x = cursor;
                cursor += w;
                const fill =
                  seg.pattern === "diag"
                    ? "url(#pat-diag)"
                    : seg.pattern === "dots"
                      ? "url(#pat-dots)"
                      : seg.pattern === "vert"
                        ? "url(#pat-vert)"
                        : seg.color;
                return (
                  <g key={seg.key}>
                    <rect x={x} y={0} width={Math.max(0, w)} height={44} fill={fill}>
                      <title>{`${isolateBidiPlainText(seg.label)}: ${Math.round(seg.kcal)} kcal (${((seg.kcal / total) * 100).toFixed(1)}%)`}</title>
                    </rect>
                    {w > 54 && (
                      <text
                        x={x + w / 2}
                        y={26}
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight="700"
                        fill={seg.key === "Steps" ? "#08111a" : "#ffffff"}
                      >
                        {Math.round((seg.kcal / total) * 100)}%
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-5">
            {segments.map((seg) => (
              <div
                key={seg.key}
                className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-2.5 dark:border-slate-800 dark:bg-[#08111a]"
              >
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  <span
                    className="inline-block h-2.5 w-2.5 shrink-0 rounded-sm"
                    style={{ backgroundColor: seg.color }}
                    aria-hidden="true"
                  />
                  <span className="truncate">{renderRtlBidi(seg.label, isRtl)}</span>
                </div>
                <div className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                  <bdi dir="ltr">{formatKcalValue(seg.kcal, locale)} kcal</bdi>
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  <bdi dir="ltr">{formatDecimal((seg.kcal / total) * 100, locale, 1)}%</bdi>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
