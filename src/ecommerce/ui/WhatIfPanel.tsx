"use client";

import React from "react";
import type { LocaleCode } from "@/i18n/translations";
import { renderRtlBidi } from "@/lib/bidi";
import type { EcommerceInput } from "../engine/types";
import type { EcommerceLocaleBundle } from "../i18n/types";
import { formatMoney, formatPercent } from "../charts/svg";

function SliderLever({
  id,
  label,
  valueDisplay,
  value,
  min,
  max,
  step,
  onChange,
}: {
  id: string;
  label: string;
  valueDisplay: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (next: number) => void;
}) {
  return (
    <label htmlFor={id} className="block space-y-1.5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#08111a]">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-slate-700 dark:text-slate-200">
          {renderRtlBidi(label)}
        </span>
        <bdi dir="ltr" className="font-bold text-amber-700 dark:text-amber-300">
          {valueDisplay}
        </bdi>
      </div>
      <input
        id={id}
        type="range"
        dir="ltr"
        min={min}
        max={max}
        step={step}
        value={Math.min(max, Math.max(min, value))}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-amber-500"
      />
    </label>
  );
}

export function WhatIfPanel({
  input,
  onChange,
  onResetBaseline,
  locale,
  copy,
}: {
  input: EcommerceInput;
  onChange: (patch: Partial<EcommerceInput>) => void;
  onResetBaseline: () => void;
  locale: LocaleCode;
  copy: EcommerceLocaleBundle;
}) {
  const cur = input.currency;

  return (
    <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0d1924]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            {renderRtlBidi(copy.whatIfHeading)}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {renderRtlBidi(copy.whatIfSubtitle)}
          </p>
        </div>
        <button
          type="button"
          onClick={onResetBaseline}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-amber-400 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
        >
          {renderRtlBidi(copy.whatIfResetBtn)}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <SliderLever
          id="wi-price"
          label={copy.listPriceLabel}
          value={input.listPrice}
          min={Math.max(1, Math.round(input.listPrice * 0.4))}
          max={Math.max(200, Math.round(input.listPrice * 2))}
          step={1}
          valueDisplay={formatMoney(input.listPrice, cur, locale)}
          onChange={(v) => onChange({ listPrice: v })}
        />

        <SliderLever
          id="wi-discount"
          label={copy.discountRateLabel}
          value={input.discountRate}
          min={0}
          max={0.5}
          step={0.01}
          valueDisplay={formatPercent(input.discountRate, locale, 1)}
          onChange={(v) => onChange({ discountRate: v })}
        />

        <SliderLever
          id="wi-return"
          label={copy.returnRateLabel}
          value={input.returnRate}
          min={0}
          max={0.5}
          step={0.01}
          valueDisplay={formatPercent(input.returnRate, locale, 1)}
          onChange={(v) => onChange({ returnRate: v })}
        />

        <SliderLever
          id="wi-cogs"
          label={copy.landedCogsLabel}
          value={input.landedCogs}
          min={0}
          max={Math.max(100, Math.round(input.listPrice * 0.9))}
          step={0.5}
          valueDisplay={formatMoney(input.landedCogs, cur, locale)}
          onChange={(v) => onChange({ landedCogs: v })}
        />

        <SliderLever
          id="wi-ship"
          label={copy.shippingActualLabel}
          value={input.shippingActual}
          min={0}
          max={Math.max(40, Math.round(input.listPrice * 0.4))}
          step={0.5}
          valueDisplay={formatMoney(input.shippingActual, cur, locale)}
          onChange={(v) => onChange({ shippingActual: v })}
        />

        {input.cpaMode === "direct" ? (
          <SliderLever
            id="wi-cpa"
            label={copy.directCpaLabel}
            value={input.directCpa}
            min={0}
            max={Math.max(100, Math.round(input.listPrice))}
            step={0.5}
            valueDisplay={formatMoney(input.directCpa, cur, locale)}
            onChange={(v) => onChange({ directCpa: v })}
          />
        ) : (
          <SliderLever
            id="wi-cvr"
            label={copy.conversionRateLabel}
            value={input.conversionRate}
            min={0.002}
            max={0.12}
            step={0.001}
            valueDisplay={formatPercent(input.conversionRate, locale, 1)}
            onChange={(v) => onChange({ conversionRate: v })}
          />
        )}

        <SliderLever
          id="wi-spend"
          label={copy.monthlyAdSpendLabel}
          value={input.monthlyAdSpend}
          min={0}
          max={Math.max(50000, Math.round(input.monthlyAdSpend * 3))}
          step={500}
          valueDisplay={formatMoney(input.monthlyAdSpend, cur, locale)}
          onChange={(v) => onChange({ monthlyAdSpend: v })}
        />

        <SliderLever
          id="wi-repeat"
          label={copy.repeatRateLabel}
          value={input.repeatRate}
          min={0}
          max={0.85}
          step={0.01}
          valueDisplay={formatPercent(input.repeatRate, locale, 1)}
          onChange={(v) => onChange({ repeatRate: v })}
        />
      </div>
    </section>
  );
}
