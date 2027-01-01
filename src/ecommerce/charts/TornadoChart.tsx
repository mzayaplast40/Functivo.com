"use client";

import React, { useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import { hasRtlCharacters, isolateBidiPlainText, renderRtlBidi } from "@/lib/bidi";
import type { TornadoDriver } from "../engine/types";
import type { EcommerceLocaleBundle } from "../i18n/types";
import { formatMoney } from "./svg";
import { EcommerceDataTable } from "./DataTable";

export function TornadoChart({
  drivers,
  currency,
  locale,
  copy,
}: {
  drivers: TornadoDriver[];
  currency: string;
  locale: LocaleCode;
  copy: EcommerceLocaleBundle;
}) {
  const [showTable, setShowTable] = useState(false);

  const maxHalfDev = Math.max(
    100,
    ...drivers.map((d) => Math.max(Math.abs(d.lowDelta), Math.abs(d.highDelta)))
  );

  const W = 660;
  const rowH = 38;
  const H = 36 + drivers.length * rowH;
  const centerX = 370;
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
        <EcommerceDataTable
          caption={copy.chartTornadoTitle}
          headers={[copy.colDriver, copy.colLow, copy.colBase, copy.colHigh, copy.colSwing]}
          rows={drivers.map((d) => [
            copy.sensitivityDrivers[d.id],
            formatMoney(d.lowProfit, currency, locale),
            formatMoney(d.baseCm3OrProfit, currency, locale),
            formatMoney(d.highProfit, currency, locale),
            formatMoney(d.swing, currency, locale),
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
            <defs>
              <pattern id="ec-tor-neg" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <rect width="5" height="5" fill="#f59e0b" fillOpacity="0.25" />
                <line x1="0" y1="0" x2="0" y2="5" stroke="#d97706" strokeWidth="1.6" />
              </pattern>
            </defs>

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
              const minD = Math.min(d.lowDelta, d.highDelta, 0);
              const maxD = Math.max(d.lowDelta, d.highDelta, 0);
              const leftX = centerX + (minD / maxHalfDev) * maxBarW;
              const rightX = centerX + (maxD / maxHalfDev) * maxBarW;
              const driverLabel = copy.sensitivityDrivers[d.id];
              return (
                <g
                  key={d.id}
                  tabIndex={0}
                  aria-label={`${driverLabel}: ${formatMoney(d.swing, currency, locale)}`}
                >
                  <text
                    x={168}
                    y={y + 16}
                    textAnchor="end"
                    fontSize="11"
                    fontWeight="600"
                    fill="currentColor"
                  >
                    {hasRtlCharacters(driverLabel)
                      ? `\u2067${isolateBidiPlainText(driverLabel)}\u2069`
                      : driverLabel}
                  </text>
                  <rect
                    x={leftX}
                    y={y + 3}
                    width={Math.max(2, centerX - leftX)}
                    height={18}
                    fill="url(#ec-tor-neg)"
                    stroke="#d97706"
                    strokeWidth="1"
                    rx="3"
                  />
                  <rect
                    x={centerX}
                    y={y + 3}
                    width={Math.max(2, rightX - centerX)}
                    height={18}
                    fill="#14b8a6"
                    rx="3"
                  />
                  <text
                    x={Math.max(rightX + 8, centerX + 12)}
                    y={y + 16}
                    fontSize="10.5"
                    fontWeight="700"
                    fill="currentColor"
                  >
                    ±{formatMoney(d.swing / 2, currency, locale)}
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
