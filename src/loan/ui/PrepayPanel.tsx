"use client";

import React, { useMemo, useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import type { LoanInput, PrepayMode, PrepayPenaltyType } from "../engine/types";
import { solveExtraMonthlyForTargetMonths, solveLumpSumForTargetMonths } from "../engine/solvers";
import { formatCurrency } from "../charts/svg";
import type { LoanLocaleBundle } from "../i18n/types";

const fieldClass =
  "mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-100";

export function PrepayPanel({
  input,
  onChange,
  locale,
  copy,
}: {
  input: LoanInput;
  onChange: (patch: Partial<LoanInput>) => void;
  locale: LocaleCode;
  copy: LoanLocaleBundle;
}) {
  const [targetMonths, setTargetMonths] = useState(Math.max(12, Math.floor(input.termMonths * 0.7)));

  const extraNeeded = useMemo(
    () => solveExtraMonthlyForTargetMonths(input, targetMonths),
    [input, targetMonths]
  );
  const lumpNeeded = useMemo(
    () => solveLumpSumForTargetMonths(input, targetMonths),
    [input, targetMonths]
  );

  const addLump = () => {
    onChange({
      prepay: {
        ...input.prepay,
        oneTimeLumps: [
          ...input.prepay.oneTimeLumps,
          { id: `lump-${Date.now()}`, month: 24, amount: 10000 },
        ],
      },
    });
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0d1924]">
        <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">{copy.prepayHeading}</h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            {copy.extraMonthlyLabel}
            <input
              type="number"
              min={0}
              dir="ltr"
              value={input.prepay.extraMonthlyAmount}
              onChange={(e) =>
                onChange({ prepay: { ...input.prepay, extraMonthlyAmount: Math.max(0, Number(e.target.value) || 0) } })
              }
              className={fieldClass}
            />
          </label>
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            {copy.extraStartMonthLabel}
            <input
              type="number"
              min={1}
              max={600}
              dir="ltr"
              value={input.prepay.extraStartMonth}
              onChange={(e) =>
                onChange({ prepay: { ...input.prepay, extraStartMonth: Math.max(1, Math.floor(Number(e.target.value) || 1)) } })
              }
              className={fieldClass}
            />
          </label>
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            {copy.extraGrowthLabel}
            <input
              type="number"
              min={0}
              max={30}
              step="0.5"
              dir="ltr"
              value={input.prepay.extraAnnualGrowthPct}
              onChange={(e) =>
                onChange({ prepay: { ...input.prepay, extraAnnualGrowthPct: Math.max(0, Number(e.target.value) || 0) } })
              }
              className={fieldClass}
            />
          </label>
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            {copy.annualLumpLabel}
            <input
              type="number"
              min={0}
              dir="ltr"
              value={input.prepay.annualLumpAmount}
              onChange={(e) =>
                onChange({ prepay: { ...input.prepay, annualLumpAmount: Math.max(0, Number(e.target.value) || 0) } })
              }
              className={fieldClass}
            />
          </label>
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            {copy.prepayModeLabel}
            <select
              value={input.prepay.mode}
              onChange={(e) => onChange({ prepay: { ...input.prepay, mode: e.target.value as PrepayMode } })}
              className={fieldClass}
            >
              <option value="TERM_REDUCTION">{copy.modeTermReduction}</option>
              <option value="PAYMENT_RECAST">{copy.modePaymentRecast}</option>
            </select>
          </label>
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            {copy.penaltyTypeLabel}
            <select
              value={input.prepay.penaltyType}
              onChange={(e) => onChange({ prepay: { ...input.prepay, penaltyType: e.target.value as PrepayPenaltyType } })}
              className={fieldClass}
            >
              <option value="NONE">{copy.penaltyNone}</option>
              <option value="PERCENT_OF_PREPAID">{copy.penaltyPercent}</option>
              <option value="MONTHS_OF_INTEREST">{copy.penaltyMonthsInterest}</option>
            </select>
          </label>
          {input.prepay.penaltyType !== "NONE" && (
            <>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {copy.penaltyValueLabel}
                <input
                  type="number"
                  min={0}
                  step="0.25"
                  dir="ltr"
                  value={input.prepay.penaltyValue}
                  onChange={(e) =>
                    onChange({ prepay: { ...input.prepay, penaltyValue: Math.max(0, Number(e.target.value) || 0) } })
                  }
                  className={fieldClass}
                />
              </label>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {copy.penaltyFreePctLabel}
                <input
                  type="number"
                  min={0}
                  max={100}
                  dir="ltr"
                  value={input.prepay.penaltyFreeAnnualPct}
                  onChange={(e) =>
                    onChange({ prepay: { ...input.prepay, penaltyFreeAnnualPct: Math.max(0, Number(e.target.value) || 0) } })
                  }
                  className={fieldClass}
                />
              </label>
            </>
          )}
        </div>

        <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-[11px] text-slate-600 dark:bg-[#08111a] dark:text-slate-400">
          {copy.biweeklyHoldNote}
        </p>

        <div className="mt-4 border-t border-slate-200 pt-3 dark:border-slate-800">
          <div className="mb-2 flex items-center justify-between">
            <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">{copy.oneTimeLumpHeading}</h4>
            <button
              type="button"
              onClick={addLump}
              className="rounded-lg border border-amber-400 px-2.5 py-1 text-xs font-semibold text-amber-700 hover:bg-amber-50 dark:text-amber-300 dark:hover:bg-amber-950/30"
            >
              + {copy.addLumpBtn}
            </button>
          </div>
          <div className="space-y-2">
            {input.prepay.oneTimeLumps.map((l) => (
              <div key={l.id} className="grid grid-cols-12 items-end gap-2">
                <label className="col-span-4 text-[11px] text-slate-600 dark:text-slate-300">
                  {copy.lumpMonthLabel}
                  <input
                    type="number"
                    min={1}
                    max={600}
                    dir="ltr"
                    value={l.month}
                    onChange={(e) =>
                      onChange({
                        prepay: {
                          ...input.prepay,
                          oneTimeLumps: input.prepay.oneTimeLumps.map((x) =>
                            x.id === l.id ? { ...x, month: Math.max(1, Math.floor(Number(e.target.value) || 1)) } : x
                          ),
                        },
                      })
                    }
                    className={fieldClass}
                  />
                </label>
                <label className="col-span-6 text-[11px] text-slate-600 dark:text-slate-300">
                  {copy.lumpAmountLabel}
                  <input
                    type="number"
                    min={0}
                    dir="ltr"
                    value={l.amount}
                    onChange={(e) =>
                      onChange({
                        prepay: {
                          ...input.prepay,
                          oneTimeLumps: input.prepay.oneTimeLumps.map((x) =>
                            x.id === l.id ? { ...x, amount: Math.max(0, Number(e.target.value) || 0) } : x
                          ),
                        },
                      })
                    }
                    className={fieldClass}
                  />
                </label>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      prepay: {
                        ...input.prepay,
                        oneTimeLumps: input.prepay.oneTimeLumps.filter((x) => x.id !== l.id),
                      },
                    })
                  }
                  className="col-span-2 rounded-lg py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 dark:text-rose-400"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-teal-200 bg-teal-50/40 p-4 dark:border-teal-900/50 dark:bg-teal-950/20">
        <h3 className="mb-3 text-sm font-bold text-teal-900 dark:text-teal-200">{copy.solverHeading}</h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            {copy.solverTargetMonthsLabel}
            <input
              type="number"
              min={1}
              max={input.termMonths}
              dir="ltr"
              value={targetMonths}
              onChange={(e) => setTargetMonths(Math.max(1, Math.min(input.termMonths, Math.floor(Number(e.target.value) || 12))))}
              className={fieldClass}
            />
          </label>
          <div className="rounded-xl bg-white p-3 dark:bg-[#0d1924]">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{copy.solverExtraNeededLabel}</div>
            <div className="mt-1 text-base font-bold text-teal-700 dark:text-teal-300 tabular-nums">
              <bdi dir="ltr">{extraNeeded !== null ? formatCurrency(extraNeeded, input.currency, locale) : "—"}</bdi>
            </div>
          </div>
          <div className="rounded-xl bg-white p-3 dark:bg-[#0d1924]">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{copy.solverLumpNeededLabel}</div>
            <div className="mt-1 text-base font-bold text-amber-700 dark:text-amber-300 tabular-nums">
              <bdi dir="ltr">{lumpNeeded !== null ? formatCurrency(lumpNeeded, input.currency, locale) : "—"}</bdi>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
