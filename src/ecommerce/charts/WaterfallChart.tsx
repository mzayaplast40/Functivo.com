"use client";

import React, { useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import { hasRtlCharacters, isolateBidiPlainText, renderRtlBidi } from "@/lib/bidi";
import type { OrderEconomics } from "../engine/types";
import type { EcommerceLocaleBundle } from "../i18n/types";
import { formatMoney, niceTicks } from "./svg";
import { EcommerceDataTable } from "./DataTable";

interface WaterfallBar {
  id: string;
  label: string;
  start: number;
  end: number;
  preVal: number;
  kind: "subtotal" | "cost" | "profit" | "loss";
}

export function WaterfallChart({
  economics,
  currency,
  locale,
  copy,
}: {
  economics: OrderEconomics;
  currency: string;
  locale: LocaleCode;
  copy: EcommerceLocaleBundle;
}) {
  const [showTable, setShowTable] = useState(false);

  const g = economics.grossTotal;
  const afterVat = economics.preReturnRevenue;
  const afterReturns = economics.netRevenue;
  const cm1 = economics.cm1;
  const afterFulfillShip = cm1 - economics.fulfillmentCost - economics.shippingActualCost;
  const afterPayComm =
    afterFulfillShip - economics.paymentAndCodFee - economics.commissionCost;
  const cm2 = economics.cm2;
  const cm3 = economics.cm3Paid;

  const bars: WaterfallBar[] = [
    {
      id: "gross",
      label: copy.wfGross,
      start: 0,
      end: g,
      preVal: g,
      kind: "subtotal",
    },
    {
      id: "vat",
      label: copy.wfVat,
      start: afterVat,
      end: g,
      preVal: -economics.vatCollected,
      kind: "cost",
    },
    {
      id: "returns",
      label: copy.wfReturns,
      start: afterReturns,
      end: afterVat,
      preVal: 0,
      kind: "cost",
    },
    {
      id: "netRev",
      label: copy.wfNetRev,
      start: 0,
      end: afterReturns,
      preVal: afterVat,
      kind: "subtotal",
    },
    {
      id: "cogs",
      label: copy.wfCogs,
      start: cm1,
      end: afterReturns,
      preVal: -economics.preReturn.expectedCogs,
      kind: "cost",
    },
    {
      id: "cm1",
      label: copy.wfCm1,
      start: 0,
      end: cm1,
      preVal: economics.preReturn.cm1,
      kind: cm1 >= 0 ? "profit" : "loss",
    },
    {
      id: "fulfill",
      label: copy.wfFulfillShip,
      start: afterFulfillShip,
      end: cm1,
      preVal: -(economics.fulfillmentCost + economics.shippingActualCost),
      kind: "cost",
    },
    {
      id: "payComm",
      label: copy.wfPayComm,
      start: afterPayComm,
      end: afterFulfillShip,
      preVal: -(economics.preReturn.paymentAndCodFee + economics.preReturn.commissionCost),
      kind: "cost",
    },
    {
      id: "revLog",
      label: copy.wfRevLog,
      start: cm2,
      end: afterPayComm,
      preVal: 0,
      kind: "cost",
    },
    {
      id: "cm2",
      label: copy.wfCm2,
      start: 0,
      end: cm2,
      preVal: economics.preReturn.cm2,
      kind: cm2 >= 0 ? "profit" : "loss",
    },
    {
      id: "cpa",
      label: copy.wfCpa,
      start: cm3,
      end: cm2,
      preVal: -economics.effectivePaidCpa,
      kind: "cost",
    },
    {
      id: "cm3",
      label: copy.wfCm3,
      start: 0,
      end: cm3,
      preVal: economics.preReturn.cm3Paid,
      kind: cm3 >= 0 ? "profit" : "loss",
    },
  ];

  const allVals = bars.flatMap((b) => [0, b.start, b.end]);
  const minVal = Math.min(...allVals);
  const maxVal = Math.max(10, ...allVals);
  const ticks = niceTicks(minVal, maxVal, 4);
  const yMin = ticks[0];
  const yMax = ticks[ticks.length - 1];

  const W = 780;
  const H = 290;
  const padL = 70;
  const padR = 16;
  const padT = 22;
  const padB = 64;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const yOf = (v: number) => padT + ((yMax - v) / Math.max(1e-6, yMax - yMin)) * plotH;
  const zeroY = yOf(0);
  const stepW = plotW / bars.length;
  const barW = Math.min(38, stepW * 0.66);

  return (
    <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0d1924]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
          {renderRtlBidi(copy.chartWaterfallTitle)}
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
          caption={copy.chartWaterfallTitle}
          headers={[copy.colStep, copy.postReturnLabel, copy.preReturnLabel]}
          rows={bars.map((b) => {
            const val = b.kind === "cost" ? b.start - b.end : b.end;
            return [
              b.label,
              formatMoney(val, currency, locale),
              formatMoney(b.preVal, currency, locale),
            ];
          })}
        />
      ) : (
        <div dir="ltr" className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label={copy.chartWaterfallTitle}
            className="h-auto w-full min-w-[540px]"
          >
            <defs>
              <pattern id="wf-cost-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <rect width="6" height="6" fill="#f59e0b" fillOpacity="0.22" />
                <line x1="0" y1="0" x2="0" y2="6" stroke="#f59e0b" strokeWidth="2" strokeOpacity="0.7" />
              </pattern>
              <pattern id="wf-loss-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
                <rect width="6" height="6" fill="#e11d48" fillOpacity="0.25" />
                <line x1="0" y1="0" x2="0" y2="6" stroke="#e11d48" strokeWidth="2" strokeOpacity="0.75" />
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
                    strokeOpacity={Math.abs(t) < 1e-6 ? 0.45 : 0.1}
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

            <line x1={padL} y1={zeroY} x2={W - padR} y2={zeroY} stroke="currentColor" strokeOpacity="0.35" />

            {bars.map((b, i) => {
              const cx = padL + i * stepW + stepW / 2;
              const x = cx - barW / 2;
              const yTop = yOf(Math.max(b.start, b.end));
              const yBot = yOf(Math.min(b.start, b.end));
              const h = Math.max(2, yBot - yTop);
              const val = b.kind === "cost" ? b.start - b.end : b.end;
              const fill =
                b.kind === "subtotal"
                  ? "#0ea5e9"
                  : b.kind === "profit"
                    ? "#14b8a6"
                    : b.kind === "loss"
                      ? "url(#wf-loss-hatch)"
                      : "url(#wf-cost-hatch)";
              const stroke =
                b.kind === "subtotal"
                  ? "#0284c7"
                  : b.kind === "profit"
                    ? "#0d9488"
                    : b.kind === "loss"
                      ? "#e11d48"
                      : "#d97706";

              const labelText = hasRtlCharacters(b.label)
                ? `\u2067${isolateBidiPlainText(b.label)}\u2069`
                : b.label;

              return (
                <g
                  key={b.id}
                  tabIndex={0}
                  aria-label={`${b.label}: ${formatMoney(val, currency, locale)}`}
                  className="outline-none focus-visible:opacity-80"
                >
                  <rect
                    x={x}
                    y={yTop}
                    width={barW}
                    height={h}
                    rx="3"
                    fill={fill}
                    stroke={stroke}
                    strokeWidth="1.2"
                  />
                  <text
                    x={cx}
                    y={Math.max(12, yTop - 5)}
                    textAnchor="middle"
                    fontSize="9.5"
                    fontWeight="700"
                    fill="currentColor"
                  >
                    {formatMoney(val, currency, locale)}
                  </text>
                  <text
                    x={cx}
                    y={H - padB + 16}
                    textAnchor="end"
                    transform={`rotate(-28 ${cx} ${H - padB + 16})`}
                    fontSize="9.5"
                    fontWeight="600"
                    fill="currentColor"
                    fillOpacity="0.82"
                  >
                    {labelText}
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
