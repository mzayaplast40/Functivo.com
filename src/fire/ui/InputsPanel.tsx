"use client";

import React, { useState } from "react";
import {
  parseSafeNumber,
  REFERENCE_CONSTANTS,
  type FireInput,
  type ReturnModel,
  type WithdrawalStrategy,
} from "../engine/types";
import type { FireLocaleBundle } from "../i18n/types";

interface InputsPanelProps {
  input: FireInput;
  onChange: (patch: Partial<FireInput>) => void;
  onRerun: () => void;
  onRandomSeed: () => void;
  copy: FireLocaleBundle;
}

const CURRENCIES = ["USD", "EUR", "GBP", "CAD", "AUD", "JPY", "CHF", "SAR", "AED", "INR", "TRY", "BRL", "CNY", "KRW", "PKR", "BDT", "IDR"];

function NumInput({
  id,
  label,
  value,
  onValue,
  step = "1",
  min,
  max,
  suffix,
}: {
  id: string;
  label: string;
  value: number;
  onValue: (n: number) => void;
  step?: string;
  min?: number;
  max?: number;
  suffix?: string;
}) {
  return (
    <label htmlFor={id} className="block space-y-1">
      <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">{label}</span>
      <div className="relative flex items-center">
        <input
          id={id}
          type="text"
          inputMode="decimal"
          dir="ltr"
          value={Number.isFinite(value) ? String(value) : "0"}
          onChange={(e) => {
            const parsed = parseSafeNumber(e.target.value, 0);
            let next = parsed;
            if (min !== undefined && next < min) next = min;
            if (max !== undefined && next > max) next = max;
            onValue(next);
          }}
          data-step={step}
          className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium tabular-nums text-slate-900 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
        />
        {suffix && (
          <span className="pointer-events-none absolute end-2.5 text-[10px] font-semibold text-slate-400">
            {suffix}
          </span>
        )}
      </div>
    </label>
  );
}

function Section({
  title,
  defaultOpen = false,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#08111a]/80">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between px-3.5 py-2.5 text-start text-xs font-bold text-slate-900 hover:bg-slate-50 dark:text-white dark:hover:bg-slate-900/50"
      >
        <span>{title}</span>
        <span className="text-slate-400">{open ? "−" : "+"}</span>
      </button>
      {open && <div className="space-y-3 border-t border-slate-100 p-3.5 dark:border-slate-800/80">{children}</div>}
    </div>
  );
}

export function InputsPanel({ input, onChange, onRerun, onRandomSeed, copy }: InputsPanelProps) {
  return (
    <div className="space-y-3">
      <Section title={copy.sections.profile} defaultOpen>
        <div className="grid grid-cols-2 gap-2.5">
          <NumInput id="fire-age" label={copy.labels.currentAge} value={input.currentAge} onValue={(v) => onChange({ currentAge: v })} min={18} max={110} />
          <NumInput id="fire-ret-age" label={copy.labels.retirementAge} value={input.retirementAge} onValue={(v) => onChange({ retirementAge: v })} min={18} max={115} />
          <NumInput id="fire-plan-age" label={copy.labels.planningAge} value={input.planningAge} onValue={(v) => onChange({ planningAge: v })} min={30} max={120} />
          <label className="block space-y-1">
            <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">{copy.labels.currency}</span>
            <select
              value={input.currency}
              onChange={(e) => onChange({ currency: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-900 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
            >
              {CURRENCIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>
        </div>
      </Section>

      <Section title={copy.sections.money} defaultOpen>
        <div className="grid grid-cols-2 gap-2.5">
          <NumInput id="fire-p0" label={copy.labels.portfolio} value={input.portfolio} onValue={(v) => onChange({ portfolio: v })} min={0} />
          <NumInput id="fire-exp" label={copy.labels.annualExpenses} value={input.annualExpenses} onValue={(v) => onChange({ annualExpenses: v })} min={0} />
          <NumInput id="fire-inc" label={copy.labels.annualIncome} value={input.annualIncome} onValue={(v) => onChange({ annualIncome: v })} min={0} />
          <NumInput id="fire-mc" label={copy.labels.monthlyContribution} value={input.monthlyContribution} onValue={(v) => onChange({ monthlyContribution: v })} min={0} />
          <NumInput id="fire-cg" label={copy.labels.contributionGrowthPct} value={input.contributionGrowthPct} onValue={(v) => onChange({ contributionGrowthPct: v })} suffix="%" />
          <label className="block space-y-1">
            <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">{copy.labels.contributionTiming}</span>
            <select
              value={input.contributionTiming}
              onChange={(e) => onChange({ contributionTiming: e.target.value as "start" | "end" })}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
            >
              <option value="end">{copy.labels.timingEnd}</option>
              <option value="start">{copy.labels.timingStart}</option>
            </select>
          </label>
          <NumInput id="fire-lean" label={copy.labels.leanExpenses} value={input.leanExpenses} onValue={(v) => onChange({ leanExpenses: v })} min={0} />
          <NumInput id="fire-fat" label={copy.labels.fatExpenses} value={input.fatExpenses} onValue={(v) => onChange({ fatExpenses: v })} min={0} />
        </div>
      </Section>

      <Section title={copy.sections.market} defaultOpen>
        <div className="grid grid-cols-2 gap-2.5">
          <NumInput id="fire-rnom" label={copy.labels.nominalReturnPct} value={input.nominalReturnPct} onValue={(v) => onChange({ nominalReturnPct: v })} suffix="%" />
          <NumInput id="fire-inf" label={copy.labels.inflationPct} value={input.inflationPct} onValue={(v) => onChange({ inflationPct: v })} suffix="%" />
          <NumInput id="fire-vol" label={copy.labels.volatilityPct} value={input.volatilityPct} onValue={(v) => onChange({ volatilityPct: v })} min={0} max={60} suffix="%" />
          <NumInput id="fire-fee" label={copy.labels.feePct} value={input.feePct} onValue={(v) => onChange({ feePct: v })} min={0} max={5} suffix="%" />
          <div className="col-span-2">
            <NumInput id="fire-swr" label={`${copy.labels.swrPct} (${copy.exampleLabel})`} value={input.swrPct} onValue={(v) => onChange({ swrPct: v })} min={0.1} max={15} suffix="%" />
            <p className="mt-1 text-[10px] leading-snug text-slate-500 dark:text-slate-400">
              {copy.morningstarNote} ({REFERENCE_CONSTANTS.morningstar2026SwrPct}% / {REFERENCE_CONSTANTS.morningstar2027SwrPct}%)
            </p>
          </div>
          <label className="col-span-2 flex items-center gap-2 text-[11px] font-medium text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={input.useRetirementReturn}
              onChange={(e) => onChange({ useRetirementReturn: e.target.checked })}
              className="rounded border-slate-300 text-amber-500 focus:ring-amber-500"
            />
            {copy.labels.useRetirementReturn}
          </label>
          {input.useRetirementReturn && (
            <div className="col-span-2">
              <NumInput id="fire-rret" label={copy.labels.nominalReturnRetPct} value={input.nominalReturnRetPct} onValue={(v) => onChange({ nominalReturnRetPct: v })} suffix="%" />
            </div>
          )}
          <NumInput id="fire-inf2" label={copy.labels.secondInflationPct} value={input.secondInflationPct} onValue={(v) => onChange({ secondInflationPct: v })} suffix="%" />
          <NumInput id="fire-inf2-share" label={copy.labels.secondInflationSharePct} value={input.secondInflationSharePct} onValue={(v) => onChange({ secondInflationSharePct: v })} min={0} max={100} suffix="%" />
          <label className="col-span-2 flex items-center gap-2 text-[11px] font-medium text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={input.spendingSmile}
              onChange={(e) => onChange({ spendingSmile: e.target.checked })}
              className="rounded border-slate-300 text-amber-500 focus:ring-amber-500"
            />
            {copy.labels.spendingSmile}
          </label>
        </div>
      </Section>

      <Section title={copy.sections.offsets}>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">{copy.labels.socialSecurity}</span>
            <button
              type="button"
              onClick={() =>
                onChange({
                  socialSecurity: [
                    ...input.socialSecurity,
                    { id: `ss-${Date.now()}`, label: `SS ${input.socialSecurity.length + 1}`, annualAmount: 12000, startAge: 67 },
                  ],
                })
              }
              className="rounded-md bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300"
            >
              + {copy.labels.addOffset}
            </button>
          </div>
          {input.socialSecurity.map((ss, idx) => (
            <div key={ss.id} className="grid grid-cols-[1fr_72px_auto] items-end gap-1.5">
              <NumInput
                id={`ss-amt-${ss.id}`}
                label={ss.label}
                value={ss.annualAmount}
                onValue={(v) => {
                  const next = [...input.socialSecurity];
                  next[idx] = { ...ss, annualAmount: v };
                  onChange({ socialSecurity: next });
                }}
              />
              <NumInput
                id={`ss-age-${ss.id}`}
                label={copy.labels.age}
                value={ss.startAge}
                onValue={(v) => {
                  const next = [...input.socialSecurity];
                  next[idx] = { ...ss, startAge: v };
                  onChange({ socialSecurity: next });
                }}
              />
              <button
                type="button"
                onClick={() => onChange({ socialSecurity: input.socialSecurity.filter((x) => x.id !== ss.id) })}
                className="mb-1 rounded border border-slate-300 px-2 py-1 text-[10px] text-rose-600 dark:border-slate-700"
              >
                ×
              </button>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2.5 pt-2">
          <NumInput id="fire-pt" label={copy.labels.partTimeIncome} value={input.partTimeIncome} onValue={(v) => onChange({ partTimeIncome: v })} min={0} />
          <NumInput id="fire-pt-end" label={copy.labels.partTimeEndAge} value={input.partTimeEndAge} onValue={(v) => onChange({ partTimeEndAge: v })} min={18} max={115} />
          <NumInput id="fire-hc" label={copy.labels.healthcareBridgePerYear} value={input.healthcareBridgePerYear} onValue={(v) => onChange({ healthcareBridgePerYear: v })} min={0} />
          <NumInput id="fire-hc-end" label={copy.labels.healthcareBridgeUntilAge} value={input.healthcareBridgeUntilAge} onValue={(v) => onChange({ healthcareBridgeUntilAge: v })} min={18} max={115} />
          <div className="col-span-2">
            <NumInput id="fire-tax" label={copy.labels.taxDragPct} value={input.taxDragPct} onValue={(v) => onChange({ taxDragPct: v })} min={0} max={60} suffix="%" />
          </div>
        </div>
        <div className="space-y-2 pt-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300">{copy.labels.oneOffExpenses}</span>
            <button
              type="button"
              onClick={() =>
                onChange({
                  oneOffExpenses: [
                    ...input.oneOffExpenses,
                    { id: `oo-${Date.now()}`, label: `Expense ${input.oneOffExpenses.length + 1}`, age: Math.max(input.currentAge, input.retirementAge), amount: 25000 },
                  ],
                })
              }
              className="rounded-md bg-sky-500/15 px-2 py-0.5 text-[10px] font-bold text-sky-700 dark:text-sky-300"
            >
              + {copy.labels.addOneOff}
            </button>
          </div>
          {input.oneOffExpenses.map((oo, idx) => (
            <div key={oo.id} className="grid grid-cols-[1fr_72px_auto] items-end gap-1.5">
              <NumInput
                id={`oo-amt-${oo.id}`}
                label={oo.label}
                value={oo.amount}
                onValue={(v) => {
                  const next = [...input.oneOffExpenses];
                  next[idx] = { ...oo, amount: v };
                  onChange({ oneOffExpenses: next });
                }}
              />
              <NumInput
                id={`oo-age-${oo.id}`}
                label={copy.labels.age}
                value={oo.age}
                onValue={(v) => {
                  const next = [...input.oneOffExpenses];
                  next[idx] = { ...oo, age: v };
                  onChange({ oneOffExpenses: next });
                }}
              />
              <button
                type="button"
                onClick={() => onChange({ oneOffExpenses: input.oneOffExpenses.filter((x) => x.id !== oo.id) })}
                className="mb-1 rounded border border-slate-300 px-2 py-1 text-[10px] text-rose-600 dark:border-slate-700"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      </Section>

      <Section title={copy.sections.strategy}>
        <label className="block space-y-1">
          <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">{copy.labels.strategy}</span>
          <select
            value={input.strategy}
            onChange={(e) => onChange({ strategy: e.target.value as WithdrawalStrategy })}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
          >
            <option value="FIXED_REAL">{copy.strategies.FIXED_REAL}</option>
            <option value="PERCENT_OF_PORTFOLIO">{copy.strategies.PERCENT_OF_PORTFOLIO}</option>
            <option value="GUARDRAILS">{copy.strategies.GUARDRAILS}</option>
            <option value="FLOOR_CEILING">{copy.strategies.FLOOR_CEILING}</option>
          </select>
        </label>
        {(input.strategy === "PERCENT_OF_PORTFOLIO" || input.strategy === "FLOOR_CEILING") && (
          <NumInput id="fire-pop" label={copy.labels.percentOfPortfolioPct} value={input.percentOfPortfolioPct} onValue={(v) => onChange({ percentOfPortfolioPct: v })} suffix="%" />
        )}
        {input.strategy === "FLOOR_CEILING" && (
          <div className="grid grid-cols-2 gap-2.5">
            <NumInput id="fire-floor" label={copy.labels.floorAnnual} value={input.floorAnnual} onValue={(v) => onChange({ floorAnnual: v })} min={0} />
            <NumInput id="fire-ceil" label={copy.labels.ceilingAnnual} value={input.ceilingAnnual} onValue={(v) => onChange({ ceilingAnnual: v })} min={0} />
          </div>
        )}
        {input.strategy === "GUARDRAILS" && (
          <div className="grid grid-cols-2 gap-2.5">
            <NumInput id="fire-gu" label={copy.labels.guardrailsUpper} value={input.guardrailsUpperMult} onValue={(v) => onChange({ guardrailsUpperMult: v })} min={1.01} max={3} />
            <NumInput id="fire-gl" label={copy.labels.guardrailsLower} value={input.guardrailsLowerMult} onValue={(v) => onChange({ guardrailsLowerMult: v })} min={0.1} max={0.99} />
            <NumInput id="fire-ga" label={copy.labels.guardrailsAdjust} value={input.guardrailsAdjustPct} onValue={(v) => onChange({ guardrailsAdjustPct: v })} suffix="%" />
            <NumInput id="fire-gm" label={copy.labels.guardrailsMaxCut} value={input.guardrailsMaxCutPct} onValue={(v) => onChange({ guardrailsMaxCutPct: v })} suffix="%" />
          </div>
        )}
      </Section>

      <Section title={copy.sections.monteCarlo}>
        <label className="block space-y-1">
          <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">{copy.labels.model}</span>
          <select
            value={input.model}
            onChange={(e) => onChange({ model: e.target.value as ReturnModel })}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
          >
            <option value="LOGNORMAL_SINGLE">{copy.models.LOGNORMAL_SINGLE}</option>
            <option value="NORMAL_SINGLE">{copy.models.NORMAL_SINGLE}</option>
            <option value="TWO_ASSET">{copy.models.TWO_ASSET}</option>
            <option value="BOOTSTRAP">{copy.models.BOOTSTRAP}</option>
          </select>
        </label>
        {input.model === "TWO_ASSET" && (
          <div className="grid grid-cols-2 gap-2.5">
            <NumInput id="fire-w0" label={copy.labels.stockWeightStart} value={input.stockWeightStartPct} onValue={(v) => onChange({ stockWeightStartPct: v })} min={0} max={100} suffix="%" />
            <NumInput id="fire-w1" label={copy.labels.stockWeightEnd} value={input.stockWeightEndPct} onValue={(v) => onChange({ stockWeightEndPct: v })} min={0} max={100} suffix="%" />
            <NumInput id="fire-gy" label={copy.labels.glidepathYears} value={input.glidepathYears} onValue={(v) => onChange({ glidepathYears: v })} min={0} max={50} />
          </div>
        )}
        {input.model === "BOOTSTRAP" && (
          <label className="block space-y-1">
            <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">{copy.labels.bootstrapCsv}</span>
            <textarea
              rows={3}
              dir="ltr"
              value={input.bootstrapCsv}
              placeholder={copy.labels.bootstrapPlaceholder}
              onChange={(e) => onChange({ bootstrapCsv: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
            />
          </label>
        )}
        <div className="grid grid-cols-2 gap-2.5">
          <NumInput id="fire-iter" label={copy.labels.iterations} value={input.iterations} onValue={(v) => onChange({ iterations: Math.round(v) })} min={100} max={10000} />
          <NumInput id="fire-seed" label={copy.labels.seed} value={input.seed} onValue={(v) => onChange({ seed: Math.max(1, Math.round(v)) })} />
        </div>
        <label className="flex items-center gap-2 text-[11px] font-medium text-slate-700 dark:text-slate-300">
          <input
            type="checkbox"
            checked={input.stochasticInflation}
            onChange={(e) => onChange({ stochasticInflation: e.target.checked })}
            className="rounded border-slate-300 text-amber-500 focus:ring-amber-500"
          />
          {copy.labels.stochasticInflation}
        </label>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onRandomSeed}
            className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
          >
            {copy.labels.randomSeed}
          </button>
          <button
            type="button"
            onClick={onRerun}
            className="flex-1 rounded-lg bg-amber-500 px-2.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400"
          >
            {copy.labels.rerun}
          </button>
        </div>
      </Section>
    </div>
  );
}
