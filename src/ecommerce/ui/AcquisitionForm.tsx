"use client";

import React from "react";
import { renderRtlBidi } from "@/lib/bidi";
import type { CpaMode, EcommerceInput, RepeatMarginMode } from "../engine/types";
import type { EcommerceLocaleBundle } from "../i18n/types";
import { LocaleNumericInput } from "./FieldControls";

export function AcquisitionForm({
  input,
  onChange,
  copy,
}: {
  input: EcommerceInput;
  onChange: (patch: Partial<EcommerceInput>) => void;
  copy: EcommerceLocaleBundle;
}) {
  return (
    <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0d1924]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white">
          {renderRtlBidi(copy.acqHeading)}
        </h2>

        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-[#08111a]">
          {(["direct", "funnel"] as CpaMode[]).map((mode) => {
            const active = input.cpaMode === mode;
            return (
              <button
                key={mode}
                type="button"
                onClick={() => onChange({ cpaMode: mode })}
                className={
                  active
                    ? "rounded-lg bg-amber-500 px-3 py-1 text-xs font-bold text-slate-950"
                    : "rounded-lg px-3 py-1 text-xs font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                }
              >
                {renderRtlBidi(mode === "direct" ? copy.cpaModeDirect : copy.cpaModeFunnel)}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {input.cpaMode === "direct" ? (
          <LocaleNumericInput
            id="ec-direct-cpa"
            label={copy.directCpaLabel}
            value={input.directCpa}
            min={0}
            max={1e6}
            suffix={input.currency}
            onCommit={(v) => onChange({ directCpa: v })}
          />
        ) : (
          <>
            <LocaleNumericInput
              id="ec-cpc"
              label={copy.cpcLabel}
              value={input.cpc}
              min={0}
              max={1e4}
              suffix={input.currency}
              onCommit={(v) => onChange({ cpc: v })}
            />
            <LocaleNumericInput
              id="ec-cvr"
              label={copy.conversionRateLabel}
              value={input.conversionRate}
              scale={100}
              decimals={2}
              min={0}
              max={1}
              suffix="%"
              onCommit={(v) => onChange({ conversionRate: v })}
            />
          </>
        )}

        <LocaleNumericInput
          id="ec-ad-spend"
          label={copy.monthlyAdSpendLabel}
          value={input.monthlyAdSpend}
          min={0}
          max={1e9}
          suffix={input.currency}
          onCommit={(v) => onChange({ monthlyAdSpend: v })}
        />

        <LocaleNumericInput
          id="ec-organic-share"
          label={copy.organicShareLabel}
          value={input.organicShare}
          scale={100}
          decimals={1}
          min={0}
          max={0.95}
          suffix="%"
          onCommit={(v) => onChange({ organicShare: v })}
        />

        <LocaleNumericInput
          id="ec-fatigue"
          label={copy.adFatigueThetaLabel}
          value={input.adFatigueTheta}
          decimals={2}
          min={0}
          max={0.85}
          onCommit={(v) => onChange({ adFatigueTheta: v })}
        />

        <LocaleNumericInput
          id="ec-cpa-drift"
          label={copy.cpaDriftLabel}
          value={input.cpaDriftMonthly}
          scale={100}
          decimals={1}
          min={-0.1}
          max={0.5}
          suffix="%"
          onCommit={(v) => onChange({ cpaDriftMonthly: v })}
        />

        <LocaleNumericInput
          id="ec-overhead"
          label={copy.fixedOverheadLabel}
          value={input.fixedMonthlyOverhead}
          min={0}
          max={1e8}
          suffix={input.currency}
          onCommit={(v) => onChange({ fixedMonthlyOverhead: v })}
        />

        <LocaleNumericInput
          id="ec-repeat-rate"
          label={copy.repeatRateLabel}
          value={input.repeatRate}
          scale={100}
          decimals={1}
          min={0}
          max={1}
          suffix="%"
          onCommit={(v) => onChange({ repeatRate: v })}
        />

        <LocaleNumericInput
          id="ec-avg-repeat"
          label={copy.avgRepeatOrdersLabel}
          value={input.avgRepeatOrders}
          decimals={2}
          min={0}
          max={20}
          onCommit={(v) => onChange({ avgRepeatOrders: v })}
        />

        <LocaleNumericInput
          id="ec-repeat-decay"
          label={copy.repeatDecayLabel}
          value={input.repeatDecayLambda}
          decimals={2}
          min={0.1}
          max={0.98}
          onCommit={(v) => onChange({ repeatDecayLambda: v })}
        />

        <label htmlFor="ec-repeat-margin-mode" className="block space-y-1">
          <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
            {renderRtlBidi(copy.repeatMarginModeLabel)}
          </span>
          <select
            id="ec-repeat-margin-mode"
            value={input.repeatMarginMode}
            onChange={(e) => onChange({ repeatMarginMode: e.target.value as RepeatMarginMode })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-white dark:focus:border-amber-400"
          >
            <option value="auto">{copy.repeatMarginAuto}</option>
            <option value="custom">{copy.repeatMarginCustom}</option>
          </select>
        </label>

        {input.repeatMarginMode === "custom" && (
          <LocaleNumericInput
            id="ec-repeat-margin-pct"
            label={copy.repeatMarginCustomLabel}
            value={input.repeatOrderMarginPct}
            scale={100}
            decimals={1}
            min={-1}
            max={1}
            suffix="%"
            onCommit={(v) => onChange({ repeatOrderMarginPct: v })}
          />
        )}

        <LocaleNumericInput
          id="ec-wacc"
          label={copy.discountRateAnnualLabel}
          value={input.discountRateAnnual}
          scale={100}
          decimals={1}
          min={0}
          max={1}
          suffix="%"
          onCommit={(v) => onChange({ discountRateAnnual: v })}
        />

        <label htmlFor="ec-restock-lead" className="block space-y-1">
          <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
            {renderRtlBidi(copy.restockLeadLabel)}
          </span>
          <select
            id="ec-restock-lead"
            dir="ltr"
            value={input.restockLeadMonths}
            onChange={(e) => onChange({ restockLeadMonths: Number(e.target.value) })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-white dark:focus:border-amber-400"
          >
            {[0, 1, 2, 3, 4, 5, 6].map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </label>

        <label htmlFor="ec-payout-lag" className="block space-y-1">
          <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
            {renderRtlBidi(copy.payoutLagLabel)}
          </span>
          <select
            id="ec-payout-lag"
            dir="ltr"
            value={input.payoutLagMonths}
            onChange={(e) => onChange({ payoutLagMonths: Number(e.target.value) })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-white dark:focus:border-amber-400"
          >
            {[0, 1, 2].map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </label>
      </div>
    </section>
  );
}
