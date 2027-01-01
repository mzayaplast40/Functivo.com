"use client";

import React from "react";
import type { AprJurisdiction, FeeTreatment, LoanInput } from "../engine/types";
import { applyAprJurisdictionDefaults } from "../engine/escrow";
import type { LoanLocaleBundle } from "../i18n/types";

const fieldClass =
  "mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-100";

export function FeesPanel({
  input,
  onChange,
  copy,
}: {
  input: LoanInput;
  onChange: (patch: Partial<LoanInput>) => void;
  copy: LoanLocaleBundle;
}) {
  const addFee = () => {
    onChange({
      fees: [
        ...input.fees,
        {
          id: `fee-${Date.now()}`,
          label: "Processing Fee",
          mode: "AMOUNT",
          value: 500,
          treatment: "DEDUCTED_FROM_PROCEEDS",
          includeInApr: true,
        },
      ],
    });
  };

  const updateFee = (id: string, patch: Partial<LoanInput["fees"][number]>) => {
    onChange({
      fees: input.fees.map((f) => (f.id === id ? { ...f, ...patch } : f)),
    });
  };

  const removeFee = (id: string) => {
    onChange({ fees: input.fees.filter((f) => f.id !== id) });
  };

  const changeJurisdiction = (jurisdiction: AprJurisdiction) => {
    onChange({
      aprJurisdiction: jurisdiction,
      fees: applyAprJurisdictionDefaults(input.fees, jurisdiction),
    });
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0d1924]">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">{copy.feesHeading}</h3>
          <div className="flex items-center gap-2">
            <select
              aria-label={copy.jurisdictionLabel}
              value={input.aprJurisdiction}
              onChange={(e) => changeJurisdiction(e.target.value as AprJurisdiction)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-100"
            >
              <option value="US_REG_Z">{copy.jurisdictionUs}</option>
              <option value="EU_ANNEX">{copy.jurisdictionEu}</option>
              <option value="CUSTOM">{copy.jurisdictionCustom}</option>
            </select>
            <button
              type="button"
              onClick={addFee}
              className="rounded-lg bg-amber-500 px-3 py-1 text-xs font-bold text-slate-950 hover:bg-amber-400"
            >
              + {copy.addFeeBtn}
            </button>
          </div>
        </div>

        <div className="space-y-2.5">
          {input.fees.map((f) => (
            <div
              key={f.id}
              className="grid grid-cols-1 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-12 sm:items-end dark:border-slate-700 dark:bg-[#08111a]"
            >
              <label className="text-[11px] font-medium text-slate-600 sm:col-span-3 dark:text-slate-300">
                {copy.feeNameLabel}
                <input
                  type="text"
                  value={f.label}
                  onChange={(e) => updateFee(f.id, { label: e.target.value })}
                  className={fieldClass}
                />
              </label>
              <label className="text-[11px] font-medium text-slate-600 sm:col-span-2 dark:text-slate-300">
                % / $
                <select
                  value={f.mode}
                  onChange={(e) => updateFee(f.id, { mode: e.target.value as "AMOUNT" | "PERCENT" })}
                  className={fieldClass}
                >
                  <option value="AMOUNT">{input.currency}</option>
                  <option value="PERCENT">%</option>
                </select>
              </label>
              <label className="text-[11px] font-medium text-slate-600 sm:col-span-2 dark:text-slate-300">
                Value
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  dir="ltr"
                  value={f.value}
                  onChange={(e) => updateFee(f.id, { value: Math.max(0, Number(e.target.value) || 0) })}
                  className={fieldClass}
                />
              </label>
              <label className="text-[11px] font-medium text-slate-600 sm:col-span-3 dark:text-slate-300">
                {copy.feeTreatmentLabel}
                <select
                  value={f.treatment}
                  onChange={(e) => updateFee(f.id, { treatment: e.target.value as FeeTreatment })}
                  className={fieldClass}
                >
                  <option value="DEDUCTED_FROM_PROCEEDS">{copy.treatDeducted}</option>
                  <option value="UPFRONT">{copy.treatUpfront}</option>
                  <option value="FINANCED">{copy.treatFinanced}</option>
                </select>
              </label>
              <div className="flex items-center justify-between gap-2 sm:col-span-2">
                <label className="inline-flex items-center gap-1 text-[11px] text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={f.includeInApr}
                    onChange={(e) => updateFee(f.id, { includeInApr: e.target.checked })}
                  />
                  APR
                </label>
                <button
                  type="button"
                  onClick={() => removeFee(f.id)}
                  className="rounded px-2 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/30"
                >
                  ×
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0d1924]">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            {copy.propertyValueLabel}
            <input
              type="number"
              min={0}
              dir="ltr"
              value={input.escrow.propertyValue}
              onChange={(e) =>
                onChange({ escrow: { ...input.escrow, propertyValue: Math.max(0, Number(e.target.value) || 0) } })
              }
              className={fieldClass}
            />
          </label>
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            {copy.propertyTaxLabel}
            <input
              type="number"
              min={0}
              step="0.05"
              dir="ltr"
              value={input.escrow.propertyTaxValue}
              onChange={(e) =>
                onChange({ escrow: { ...input.escrow, propertyTaxValue: Math.max(0, Number(e.target.value) || 0) } })
              }
              className={fieldClass}
            />
          </label>
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            {copy.insuranceAnnualLabel}
            <input
              type="number"
              min={0}
              dir="ltr"
              value={input.escrow.insuranceAnnual}
              onChange={(e) =>
                onChange({ escrow: { ...input.escrow, insuranceAnnual: Math.max(0, Number(e.target.value) || 0) } })
              }
              className={fieldClass}
            />
          </label>
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            {copy.hoaMonthlyLabel}
            <input
              type="number"
              min={0}
              dir="ltr"
              value={input.escrow.hoaMonthly}
              onChange={(e) =>
                onChange({ escrow: { ...input.escrow, hoaMonthly: Math.max(0, Number(e.target.value) || 0) } })
              }
              className={fieldClass}
            />
          </label>
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            {copy.pmiPctLabel}
            <input
              type="number"
              min={0}
              step="0.05"
              dir="ltr"
              value={input.escrow.pmiAnnualPct}
              onChange={(e) =>
                onChange({ escrow: { ...input.escrow, pmiAnnualPct: Math.max(0, Number(e.target.value) || 0) } })
              }
              className={fieldClass}
            />
          </label>
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            {copy.pmiDropLtvLabel}
            <input
              type="number"
              min={50}
              max={100}
              dir="ltr"
              value={input.escrow.pmiDropLtvPct}
              onChange={(e) =>
                onChange({ escrow: { ...input.escrow, pmiDropLtvPct: Math.max(50, Math.min(100, Number(e.target.value) || 80)) } })
              }
              className={fieldClass}
            />
          </label>
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            {copy.escalationPctLabel}
            <input
              type="number"
              min={0}
              max={20}
              step="0.25"
              dir="ltr"
              value={input.escrow.taxInsuranceEscalationPct}
              onChange={(e) =>
                onChange({ escrow: { ...input.escrow, taxInsuranceEscalationPct: Math.max(0, Number(e.target.value) || 0) } })
              }
              className={fieldClass}
            />
          </label>
        </div>
      </div>
    </div>
  );
}
