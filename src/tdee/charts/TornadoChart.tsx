"use client";

import React, { useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import { hasRtlCharacters, isolateBidiPlainText, renderRtlBidi } from "@/lib/bidi";
import type { SensitivityDriver, UnitSystem } from "../engine/types";
import type { TdeeLocaleBundle } from "../i18n/types";
import { kgToLb } from "../engine/units";
import { formatMassValue, massUnitLabel } from "./svg";
import { ChartDataTable } from "./DataTable";

export function TornadoChart({
  drivers,
  unitSystem,
  locale,
  copy,
}: {
  drivers: SensitivityDriver[];
  unitSystem: UnitSystem;
  locale: LocaleCode;
  copy: TdeeLocaleBundle;
}) {
  const [showTable, setShowTable] = useState(false);
  const unit = massUnitLabel(unitSystem);
  const toDisp = (kg: number) => (unitSystem === "imperial" ? kgToLb(kg) : kg);

  const baseW = drivers[0]?.baseWeightKg ?? 80;
  const maxSwing = Math.max(0.5, ...drivers.map((d) => toDisp(d.swingKg)));
  const maxHalfDev = Math.max(
    0.5,
    ...drivers.map((d) =>
      Math.max(Math.abs(toDisp(d.lowWeightKg - baseW)), Math.abs(toDisp(d.highWeightKg - baseW)))
    )
  );

  const W = 640;
  const rowH = 38;
  const H = 36 + drivers.length * rowH;
  const centerX = 360;
  const maxBarW = 190;

  return (
    <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0d1924]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
          {renderRtlBidi(copy.chartTornadoTitle)}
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
          caption={copy.chartTornadoTitle}
          headers={["Driver", `Low (${unit})`, `Base (${unit})`, `High (${unit})`, `Swing (${unit})`]}
          rows={drivers.map((d) => [
            copy.sensitivityDrivers[d.id],
            formatMassValue(d.lowWeightKg, unitSystem, locale, 2),
            formatMassValue(d.baseWeightKg, unitSystem, locale, 2),
            formatMassValue(d.highWeightKg, unitSystem, locale, 2),
            formatMassValue(d.swingKg, unitSystem, locale, 2),
          ])}
        />
      ) : (
        <div dir="ltr" className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label={copy.chartTornadoTitle}
            className="h-auto w-full min-w-[460px]"
          >
            <line
              x1={centerX}
              y1={14}
              x2={centerX}
              y2={H - 10}
              stroke="currentColor"
              strokeOpacity="0.35"
              strokeDasharray="3 3"
            />
            {drivers.map((d, i) => {
              const y = 20 + i * rowH;
              const lowDelta = toDisp(d.lowWeightKg - baseW);
              const highDelta = toDisp(d.highWeightKg - baseW);
              const leftX = centerX + (Math.min(lowDelta, 0) / maxHalfDev) * maxBarW;
              const rightX = centerX + (Math.max(highDelta, 0) / maxHalfDev) * maxBarW;
              const swingDisp = toDisp(d.swingKg);
              return (
                <g key={d.id}>
                  <text
                    x={160}
                    y={y + 16}
                    textAnchor="end"
                    fontSize="11"
                    fontWeight="600"
                    fill="currentColor"
                  >
                    {hasRtlCharacters(copy.sensitivityDrivers[d.id])
                      ? `\u2067${isolateBidiPlainText(copy.sensitivityDrivers[d.id])}\u2069`
                      : copy.sensitivityDrivers[d.id]}
                  </text>
                  <rect
                    x={leftX}
                    y={y + 3}
                    width={Math.max(2, centerX - leftX)}
                    height={18}
                    fill="#14b8a6"
                    rx="3"
                  />
                  <rect
                    x={centerX}
                    y={y + 3}
                    width={Math.max(2, rightX - centerX)}
                    height={18}
                    fill="#f59e0b"
                    rx="3"
                  />
                  <text
                    x={Math.max(rightX + 8, centerX + 12)}
                    y={y + 16}
                    fontSize="10.5"
                    fontWeight="700"
                    fill="currentColor"
                  >
                    ±{((swingDisp / Math.max(0.01, maxSwing)) * 0 + swingDisp).toFixed(2)} {unit}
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
