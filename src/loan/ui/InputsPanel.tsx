"use client";

import React from "react";
import {
  LOAN_PRESETS,
  SUPPORTED_LOAN_CURRENCIES,
  type DayCountConvention,
  type LoanInput,
  type LoanPresetId,
  type PaymentFrequency,
  type RateStructure,
  type RoundingMode,
} from "../engine/types";
import { parseLocalizedNumber } from "../engine/money";
import type { LoanLocaleBundle } from "../i18n/types";

const fieldClass =
  "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-100";

const labelClass = "block text-xs font-semibold text-slate-700 dark:text-slate-300";

export function InputsPanel({
  input,
  onChange,
  copy,
}: {
  input: LoanInput;
  onChange: (patch: Partial<LoanInput>) => void;
  copy: LoanLocaleBundle;
}) {
  const applyPreset = (preset: LoanPresetId) => {
    const p = LOAN_PRESETS[preset];
    onChange({
      preset,
      principal: p.principal,
      annualRatePct: p.annualRatePct,
      termMonths: p.termMonths,
      escrow: { ...p.escrow },
      fees: p.fees.map((f) => ({ ...f })),
    });
  };

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0d1924]">
      <div>
        <div className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {copy.presetsLabel}
        </div>
        <div className="flex flex-wrap gap-2">
          {(["home", "auto", "personal", "student"] as LoanPresetId[]).map((id) => {
            const label =
              id === "home"
                ? copy.presetHome
                : id === "auto"
                  ? copy.presetAuto
                  : id === "personal"
                    ? copy.presetPersonal
                    : copy.presetStudent;
            return (
              <button
                key={id}
                type="button"
                onClick={() => applyPreset(id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  input.preset === id
                    ? "bg-amber-500 text-slate-950"
                    : "border border-slate-200 bg-slate-50 text-slate-700 hover:border-amber-400 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-300"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className={labelClass}>
          {copy.currencyLabel}
          <select
            value={input.currency}
            onChange={(e) => onChange({ currency: e.target.value })}
            className={fieldClass}
          >
            {SUPPORTED_LOAN_CURRENCIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>

        <label className={labelClass}>
          {copy.principalLabel}
          <input
            type="text"
            inputMode="decimal"
            dir="ltr"
            value={input.principal}
            onChange={(e) => onChange({ principal: Math.max(0, parseLocalizedNumber(e.target.value, 0)) })}
            className={fieldClass}
          />
        </label>

        <label className={labelClass}>
          {copy.rateLabel}
          <input
            type="number"
            min={0}
            max={60}
            step="0.05"
            dir="ltr"
            value={input.annualRatePct}
            onChange={(e) => onChange({ annualRatePct: Math.max(0, Math.min(60, Number(e.target.value) || 0)) })}
            className={fieldClass}
          />
        </label>

        <label className={labelClass}>
          {copy.termMonthsLabel}
          <input
            type="number"
            min={1}
            max={600}
            step={1}
            dir="ltr"
            value={input.termMonths}
            onChange={(e) =>
              onChange({ termMonths: Math.max(1, Math.min(600, Math.floor(Number(e.target.value) || 1))) })
            }
            className={fieldClass}
          />
        </label>

        <label className={labelClass}>
          {copy.startDateLabel}
          <input
            type="date"
            dir="ltr"
            value={input.startDate}
            onChange={(e) => onChange({ startDate: e.target.value })}
            className={fieldClass}
          />
        </label>

        <label className={labelClass}>
          {copy.firstDueDateLabel}
          <input
            type="date"
            dir="ltr"
            value={input.firstDueDate}
            onChange={(e) => onChange({ firstDueDate: e.target.value })}
            className={fieldClass}
          />
        </label>

        <label className={labelClass}>
          {copy.dueDayLabel}
          <input
            type="number"
            min={1}
            max={31}
            dir="ltr"
            value={input.dueDay}
            onChange={(e) =>
              onChange({ dueDay: Math.max(1, Math.min(31, Math.floor(Number(e.target.value) || 1))) })
            }
            className={fieldClass}
          />
        </label>

        <label className={labelClass}>
          {copy.frequencyLabel}
          <select
            value={input.frequency}
            onChange={(e) => onChange({ frequency: e.target.value as PaymentFrequency })}
            className={fieldClass}
          >
            <option value="MONTHLY">{copy.freqMonthly}</option>
            <option value="BIWEEKLY_TRUE">{copy.freqBiweeklyTrue}</option>
            <option value="BIWEEKLY_MONTHLY_EQUIV">{copy.freqBiweeklyEquiv}</option>
          </select>
        </label>

        <label className={labelClass}>
          {copy.dayCountLabel}
          <select
            value={input.dayCount}
            onChange={(e) => onChange({ dayCount: e.target.value as DayCountConvention })}
            className={fieldClass}
          >
            <option value="30_360">{copy.dayCount30360}</option>
            <option value="ACT_365">{copy.dayCountAct365}</option>
            <option value="ACT_360">{copy.dayCountAct360}</option>
            <option value="ACT_ACT">{copy.dayCountActAct}</option>
          </select>
        </label>

        <label className={labelClass}>
          {copy.roundingLabel}
          <select
            value={input.roundingMode}
            onChange={(e) => onChange({ roundingMode: e.target.value as RoundingMode })}
            className={fieldClass}
          >
            <option value="HALF_UP">{copy.roundHalfUp}</option>
            <option value="HALF_EVEN">{copy.roundHalfEven}</option>
          </select>
        </label>
      </div>

      {input.dayCount !== "30_360" && (
        <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-700 dark:bg-[#08111a]">
          <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={input.solvePmtForActual}
              onChange={(e) => onChange({ solvePmtForActual: e.target.checked })}
            />
            {copy.solvePmtActualLabel}
          </label>
          <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={input.chargeFirstPeriodStub}
              onChange={(e) => onChange({ chargeFirstPeriodStub: e.target.checked })}
            />
            {copy.stubInterestLabel}
          </label>
        </div>
      )}

      <div className="border-t border-slate-200 pt-3 dark:border-slate-800">
        <label className={labelClass}>
          {copy.rateStructureLabel}
          <select
            value={input.rateStructure}
            onChange={(e) => onChange({ rateStructure: e.target.value as RateStructure })}
            className={fieldClass}
          >
            <option value="FIXED">{copy.rateFixed}</option>
            <option value="STEP_RATE">{copy.rateStep}</option>
            <option value="ARM">{copy.rateArm}</option>
          </select>
        </label>

        {input.rateStructure === "ARM" && (
          <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl border border-amber-200 bg-amber-50/50 p-3 dark:border-amber-900/50 dark:bg-amber-950/20">
            <label className="text-[11px] font-medium text-slate-700 dark:text-slate-300">
              {copy.armInitialFixedLabel}
              <input
                type="number"
                dir="ltr"
                value={input.arm.initialFixedMonths}
                onChange={(e) =>
                  onChange({ arm: { ...input.arm, initialFixedMonths: Math.max(1, Math.floor(Number(e.target.value) || 60)) } })
                }
                className={fieldClass}
              />
            </label>
            <label className="text-[11px] font-medium text-slate-700 dark:text-slate-300">
              {copy.armResetFreqLabel}
              <input
                type="number"
                dir="ltr"
                value={input.arm.resetFrequencyMonths}
                onChange={(e) =>
                  onChange({ arm: { ...input.arm, resetFrequencyMonths: Math.max(1, Math.floor(Number(e.target.value) || 12)) } })
                }
                className={fieldClass}
              />
            </label>
            <label className="text-[11px] font-medium text-slate-700 dark:text-slate-300">
              {copy.armIndexLabel}
              <input
                type="number"
                step="0.1"
                dir="ltr"
                value={input.arm.indexRatePct}
                onChange={(e) => onChange({ arm: { ...input.arm, indexRatePct: Number(e.target.value) || 0 } })}
                className={fieldClass}
              />
            </label>
            <label className="text-[11px] font-medium text-slate-700 dark:text-slate-300">
              {copy.armMarginLabel}
              <input
                type="number"
                step="0.1"
                dir="ltr"
                value={input.arm.marginPct}
                onChange={(e) => onChange({ arm: { ...input.arm, marginPct: Number(e.target.value) || 0 } })}
                className={fieldClass}
              />
            </label>
            <label className="text-[11px] font-medium text-slate-700 dark:text-slate-300">
              {copy.armInitialCapLabel}
              <input
                type="number"
                step="0.25"
                dir="ltr"
                value={input.arm.initialCapPct}
                onChange={(e) => onChange({ arm: { ...input.arm, initialCapPct: Math.max(0, Number(e.target.value) || 0) } })}
                className={fieldClass}
              />
            </label>
            <label className="text-[11px] font-medium text-slate-700 dark:text-slate-300">
              {copy.armLifetimeCapLabel}
              <input
                type="number"
                step="0.25"
                dir="ltr"
                value={input.arm.lifetimeCapPct}
                onChange={(e) => onChange({ arm: { ...input.arm, lifetimeCapPct: Math.max(0, Number(e.target.value) || 0) } })}
                className={fieldClass}
              />
            </label>
            <p className="col-span-2 text-[11px] text-amber-800 dark:text-amber-300">{copy.armCaveat}</p>
          </div>
        )}
      </div>
    </div>
  );
}
