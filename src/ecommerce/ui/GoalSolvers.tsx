"use client";

import React from "react";
import type { LocaleCode } from "@/i18n/translations";
import { renderRtlBidi } from "@/lib/bidi";
import type { EcommerceInput, GoalSolversResult, ReachableNumber } from "../engine/types";
import type { EcommerceLocaleBundle } from "../i18n/types";
import { formatMoney, formatPercent, formatRatio } from "../charts/svg";
import { LocaleNumericInput } from "./FieldControls";

function SolverMetricRow({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-2 border-b border-slate-100 py-2 text-xs last:border-b-0 dark:border-slate-800/80">
      <span className="text-slate-600 dark:text-slate-300">{renderRtlBidi(label)}</span>
      <span className="font-bold text-slate-950 dark:text-white">{value}</span>
    </div>
  );
}

export function GoalSolvers({
  input,
  solvers,
  onChange,
  onApplyPatch,
  locale,
  copy,
}: {
  input: EcommerceInput;
  solvers: GoalSolversResult;
  onChange: (patch: Partial<EcommerceInput>) => void;
  onApplyPatch: (patch: Partial<EcommerceInput>) => void;
  locale: LocaleCode;
  copy: EcommerceLocaleBundle;
}) {
  const cur = input.currency;

  const renderReach = (
    r: ReachableNumber,
    fmt: (n: number) => string
  ): React.ReactNode => {
    if (r.status === "OK") return <bdi dir="ltr">{fmt(r.value)}</bdi>;
    const reason = copy.unreachableReasons[r.reason] ?? copy.unreachableLabel;
    return (
      <span title={reason} className="text-rose-600 dark:text-rose-300">
        {renderRtlBidi(copy.unreachableLabel)}
      </span>
    );
  };

  const cm3MinPrice = solvers.forTargetCm3.minListPrice;
  const reqSpend = solvers.forTargetProfit.requiredAdSpend;
  const reqRepeat = solvers.forTargetPayback.requiredRepeatRate;

  return (
    <section className="space-y-4">
      <h2 className="text-sm font-bold text-slate-900 dark:text-white">
        {renderRtlBidi(copy.solversHeading)}
      </h2>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Solver 1: Target CM3% */}
        <div className="flex flex-col justify-between space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0d1924]">
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {renderRtlBidi(copy.solverCm3Title)}
            </h3>
            <LocaleNumericInput
              id="ec-target-cm3"
              label={copy.targetCm3PctLabel}
              value={input.targetCm3Pct}
              scale={100}
              decimals={1}
              min={-0.5}
              max={0.9}
              suffix="%"
              onCommit={(v) => onChange({ targetCm3Pct: v })}
            />
            <div className="pt-1">
              <SolverMetricRow
                label={copy.solverMaxCpaLabel}
                value={<bdi dir="ltr">{formatMoney(solvers.forTargetCm3.maxCpa, cur, locale)}</bdi>}
              />
              <SolverMetricRow
                label={copy.solverMinPriceLabel}
                value={renderReach(cm3MinPrice, (v) => formatMoney(v, cur, locale))}
              />
              <SolverMetricRow
                label={copy.solverReqRoasLabel}
                value={renderReach(solvers.forTargetCm3.requiredGrossRoas, (v) =>
                  formatRatio(v, locale, 2)
                )}
              />
            </div>
            {cm3MinPrice.status === "UNREACHABLE" && (
              <p className="text-[11px] font-medium text-rose-600 dark:text-rose-300">
                {renderRtlBidi(copy.unreachableReasons[cm3MinPrice.reason])}
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={solvers.forTargetCm3.maxCpa <= 0}
              onClick={() =>
                onApplyPatch({
                  cpaMode: "direct",
                  directCpa: Number(solvers.forTargetCm3.maxCpa.toFixed(2)),
                })
              }
              className="rounded-xl border border-amber-400/70 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900 transition-colors hover:bg-amber-100 disabled:opacity-40 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-200"
            >
              {renderRtlBidi(copy.applySolvedBtn)} (<bdi dir="ltr">CPA</bdi>)
            </button>
            {cm3MinPrice.status === "OK" && (
              <button
                type="button"
                onClick={() =>
                  onApplyPatch({ listPrice: Number(cm3MinPrice.value.toFixed(2)) })
                }
                className="rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-bold text-slate-950 transition-colors hover:bg-amber-400"
              >
                {renderRtlBidi(copy.applySolvedBtn)} ({renderRtlBidi(copy.listPriceLabel)})
              </button>
            )}
          </div>
        </div>

        {/* Solver 2: Target Monthly Profit */}
        <div className="flex flex-col justify-between space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0d1924]">
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {renderRtlBidi(copy.solverProfitTitle)}
            </h3>
            <LocaleNumericInput
              id="ec-target-profit"
              label={copy.targetProfitLabel}
              value={input.targetMonthlyProfit}
              min={0}
              max={1e9}
              suffix={cur}
              onCommit={(v) => onChange({ targetMonthlyProfit: v })}
            />
            <div className="pt-1">
              <SolverMetricRow
                label={copy.solverReqSpendLabel}
                value={renderReach(reqSpend, (v) => formatMoney(v, cur, locale))}
              />
              <SolverMetricRow
                label={copy.solverCpaAtSpendLabel}
                value={renderReach(solvers.forTargetProfit.cpaAtRequiredSpend, (v) =>
                  formatMoney(v, cur, locale)
                )}
              />
              <SolverMetricRow
                label={copy.solverPeakProfitLabel}
                value={
                  <bdi dir="ltr">
                    {formatMoney(solvers.forTargetProfit.peakPossibleProfit, cur, locale)}
                  </bdi>
                }
              />
            </div>
            {reqSpend.status === "UNREACHABLE" && (
              <p className="text-[11px] font-medium text-rose-600 dark:text-rose-300">
                {renderRtlBidi(copy.unreachableReasons[reqSpend.reason])}
              </p>
            )}
          </div>

          <button
            type="button"
            disabled={reqSpend.status !== "OK"}
            onClick={() => {
              if (reqSpend.status === "OK") {
                onApplyPatch({ monthlyAdSpend: Math.round(reqSpend.value) });
              }
            }}
            className="rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-bold text-slate-950 transition-colors hover:bg-amber-400 disabled:opacity-40"
          >
            {renderRtlBidi(copy.applySolvedBtn)}
          </button>
        </div>

        {/* Solver 3: Target Payback Days */}
        <div className="flex flex-col justify-between space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0d1924]">
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {renderRtlBidi(copy.solverPaybackTitle)}
            </h3>
            <LocaleNumericInput
              id="ec-target-payback"
              label={copy.targetPaybackDaysLabel}
              value={input.targetPaybackDays}
              decimals={0}
              min={1}
              max={365}
              suffix={copy.daysUnit}
              onCommit={(v) => onChange({ targetPaybackDays: v })}
            />
            <div className="pt-1">
              <SolverMetricRow
                label={copy.solverReqRepeatLabel}
                value={renderReach(reqRepeat, (v) => formatPercent(v, locale, 1))}
              />
              <SolverMetricRow
                label={copy.solverReqCpaPaybackLabel}
                value={
                  <bdi dir="ltr">
                    {formatMoney(solvers.forTargetPayback.requiredCpa, cur, locale)}
                  </bdi>
                }
              />
            </div>
            {reqRepeat.status === "UNREACHABLE" && (
              <p className="text-[11px] font-medium text-rose-600 dark:text-rose-300">
                {renderRtlBidi(copy.unreachableReasons[reqRepeat.reason])}
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {reqRepeat.status === "OK" && (
              <button
                type="button"
                onClick={() =>
                  onApplyPatch({ repeatRate: Number(reqRepeat.value.toFixed(4)) })
                }
                className="rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-bold text-slate-950 transition-colors hover:bg-amber-400"
              >
                {renderRtlBidi(copy.applySolvedBtn)} ({renderRtlBidi(copy.repeatRateLabel)})
              </button>
            )}
            <button
              type="button"
              disabled={solvers.forTargetPayback.requiredCpa <= 0}
              onClick={() =>
                onApplyPatch({
                  cpaMode: "direct",
                  directCpa: Number(solvers.forTargetPayback.requiredCpa.toFixed(2)),
                })
              }
              className="rounded-xl border border-amber-400/70 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900 transition-colors hover:bg-amber-100 disabled:opacity-40 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-200"
            >
              {renderRtlBidi(copy.applySolvedBtn)} (<bdi dir="ltr">CPA</bdi>)
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
