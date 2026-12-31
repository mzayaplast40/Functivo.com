"use client";

import React, { useEffect, useId, useMemo, useState } from "react";
import { getModernPhase3Bundle } from "@/i18n/expansion/modern3";
import type { LocaleCode } from "@/i18n/translations";
import {
  CURRENCY_CODES,
  MATCH_PRESETS,
  RETIREMENT_IRS_LIMITS,
  RMD_INFO,
  formatMoney,
  type ContributionMode,
  type ContributionTiming,
  type IncomeGoalMode,
  type MatchTier,
  type PlanYear,
  type WithdrawalStrategy,
} from "@/lib/expansion/retirement401kConfig";
import {
  calculateRetirement401k,
  createDefaultRetirementScenarioA,
  createDefaultRetirementScenarioB,
  type Retirement401kInput,
} from "@/lib/expansion/retirement401kMath";
import { DonutChart } from "@/components/viral/SimpleChart";
import { LiveBarChart, LiveLineChart } from "@/components/expansion/shared/LiveChart";
import { ScenarioCompare, type DeltaRow } from "@/components/expansion/shared/ScenarioCompare";
import { CsvExportButton, csvNum, type CsvCell } from "@/components/expansion/shared/CsvExportButton";

interface Retirement401kEnhancedProps {
  locale: LocaleCode;
}

function numOrZero(val: string): number {
  const n = Number(val);
  return Number.isFinite(n) ? n : 0;
}

function formatCompactMoney(val: number): string {
  if (!Number.isFinite(val)) return "0";
  const abs = Math.abs(val);
  if (abs >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${(val / 1_000).toFixed(0)}k`;
  return String(Math.round(val));
}

function RetirementFormPanel({
  prefix,
  state,
  onChange,
  copy,
  compact = false,
}: {
  prefix: string;
  state: Retirement401kInput;
  onChange: (next: Retirement401kInput) => void;
  copy: ReturnType<typeof getModernPhase3Bundle>["retirement"];
  compact?: boolean;
}) {
  const patch = <K extends keyof Retirement401kInput>(key: K, value: Retirement401kInput[K]) => {
    onChange({ ...state, [key]: value });
  };

  const applyPreset = (presetKey: string) => {
    const preset = MATCH_PRESETS[presetKey];
    if (!preset) return;
    patch(
      "matchTiers",
      preset.tiers.map((t) => ({ ...t }))
    );
  };

  const updateTier = (idx: number, field: keyof MatchTier, value: number) => {
    const next = state.matchTiers.map((t, i) => (i === idx ? { ...t, [field]: value } : t));
    patch("matchTiers", next);
  };

  const addTier = () => {
    patch("matchTiers", [...state.matchTiers, { matchRatePct: 50, salarySlicePct: 2 }]);
  };

  const removeTier = (idx: number) => {
    patch(
      "matchTiers",
      state.matchTiers.filter((_, i) => i !== idx)
    );
  };

  const inputCls =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20 dark:border-slate-700 dark:bg-[#0b1521] dark:text-slate-100";
  const labelCls = "mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300";
  const gridCols = compact ? "sm:grid-cols-2" : "sm:grid-cols-3";

  return (
    <div className="space-y-4">
      {/* Core Plan & Age Inputs */}
      <div className={`grid grid-cols-1 gap-3 ${gridCols}`}>
        <div>
          <label htmlFor={`${prefix}-year`} className={labelCls}>
            {copy.labels.planYear}
          </label>
          <select
            id={`${prefix}-year`}
            className={inputCls}
            value={state.planYear}
            onChange={(e) => {
              const yr = (Number(e.target.value) === 2026 ? 2026 : 2027) as PlanYear;
              onChange({
                ...state,
                planYear: yr,
                rothCatchUpWageThreshold: RETIREMENT_IRS_LIMITS[yr].rothCatchUpWageThreshold,
              });
            }}
          >
            <option value={2027}>2027</option>
            <option value={2026}>2026</option>
          </select>
        </div>

        <div>
          <label htmlFor={`${prefix}-currency`} className={labelCls}>
            {copy.labels.currency}
          </label>
          <select
            id={`${prefix}-currency`}
            className={inputCls}
            value={state.currency}
            onChange={(e) => patch("currency", e.target.value)}
          >
            {CURRENCY_CODES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor={`${prefix}-balance`} className={labelCls}>
            {copy.labels.currentBalance}
          </label>
          <input
            id={`${prefix}-balance`}
            type="number"
            min={0}
            step={1000}
            dir="ltr"
            className={inputCls}
            value={state.currentBalance}
            onChange={(e) => patch("currentBalance", numOrZero(e.target.value))}
          />
        </div>

        <div>
          <label htmlFor={`${prefix}-age`} className={labelCls}>
            {copy.labels.currentAge}
          </label>
          <input
            id={`${prefix}-age`}
            type="number"
            min={18}
            max={85}
            dir="ltr"
            className={inputCls}
            value={state.currentAge}
            onChange={(e) => patch("currentAge", numOrZero(e.target.value))}
          />
        </div>

        <div>
          <label htmlFor={`${prefix}-retAge`} className={labelCls}>
            {copy.labels.retirementAge}
          </label>
          <input
            id={`${prefix}-retAge`}
            type="number"
            min={19}
            max={90}
            dir="ltr"
            className={inputCls}
            value={state.retirementAge}
            onChange={(e) => patch("retirementAge", numOrZero(e.target.value))}
          />
        </div>

        <div>
          <label htmlFor={`${prefix}-lifeExp`} className={labelCls}>
            {copy.labels.lifeExpectancy}
          </label>
          <input
            id={`${prefix}-lifeExp`}
            type="number"
            min={40}
            max={115}
            dir="ltr"
            className={inputCls}
            value={state.lifeExpectancy}
            onChange={(e) => patch("lifeExpectancy", numOrZero(e.target.value))}
          />
        </div>
      </div>

      {/* Salary & Contributions */}
      <div className={`grid grid-cols-1 gap-3 ${gridCols}`}>
        <div>
          <label htmlFor={`${prefix}-salary`} className={labelCls}>
            {copy.labels.annualSalary}
          </label>
          <input
            id={`${prefix}-salary`}
            type="number"
            min={0}
            step={1000}
            dir="ltr"
            className={inputCls}
            value={state.annualSalary}
            onChange={(e) => patch("annualSalary", numOrZero(e.target.value))}
          />
        </div>

        <div>
          <label htmlFor={`${prefix}-salGrowth`} className={labelCls}>
            {copy.labels.salaryGrowthPct}
          </label>
          <input
            id={`${prefix}-salGrowth`}
            type="number"
            min={0}
            max={20}
            step={0.1}
            dir="ltr"
            className={inputCls}
            value={state.salaryGrowthPct}
            onChange={(e) => patch("salaryGrowthPct", numOrZero(e.target.value))}
          />
        </div>

        <div>
          <label htmlFor={`${prefix}-contribMode`} className={labelCls}>
            {copy.labels.contributionMode}
          </label>
          <select
            id={`${prefix}-contribMode`}
            className={inputCls}
            value={state.contributionMode}
            onChange={(e) => patch("contributionMode", e.target.value as ContributionMode)}
          >
            <option value="percent">{copy.contributionModes.percent}</option>
            <option value="annualFixed">{copy.contributionModes.annualFixed}</option>
            <option value="perPayPeriod">{copy.contributionModes.perPayPeriod}</option>
          </select>
        </div>

        <div>
          <label htmlFor={`${prefix}-contribVal`} className={labelCls}>
            {copy.labels.contributionValue}
          </label>
          <input
            id={`${prefix}-contribVal`}
            type="number"
            min={0}
            step={state.contributionMode === "percent" ? 0.5 : 100}
            dir="ltr"
            className={inputCls}
            value={state.contributionValue}
            onChange={(e) => patch("contributionValue", numOrZero(e.target.value))}
          />
        </div>

        {state.contributionMode === "perPayPeriod" && (
          <div>
            <label htmlFor={`${prefix}-payPeriods`} className={labelCls}>
              {copy.labels.payPeriodsPerYear}
            </label>
            <input
              id={`${prefix}-payPeriods`}
              type="number"
              min={1}
              max={53}
              dir="ltr"
              className={inputCls}
              value={state.payPeriodsPerYear}
              onChange={(e) => patch("payPeriodsPerYear", numOrZero(e.target.value))}
            />
          </div>
        )}

        {state.contributionMode === "percent" && (
          <>
            <div>
              <label htmlFor={`${prefix}-esc`} className={labelCls}>
                {copy.labels.annualEscalationPct}
              </label>
              <input
                id={`${prefix}-esc`}
                type="number"
                min={0}
                max={10}
                step={0.5}
                dir="ltr"
                className={inputCls}
                value={state.annualEscalationPct}
                onChange={(e) => patch("annualEscalationPct", numOrZero(e.target.value))}
              />
            </div>

            <div>
              <label htmlFor={`${prefix}-escCap`} className={labelCls}>
                {copy.labels.escalationCapPct}
              </label>
              <input
                id={`${prefix}-escCap`}
                type="number"
                min={0}
                max={100}
                step={1}
                dir="ltr"
                className={inputCls}
                value={state.escalationCapPct}
                onChange={(e) => patch("escalationCapPct", numOrZero(e.target.value))}
              />
            </div>
          </>
        )}

        <div>
          <label htmlFor={`${prefix}-rothShare`} className={labelCls}>
            {copy.labels.rothSharePct}
          </label>
          <input
            id={`${prefix}-rothShare`}
            type="number"
            min={0}
            max={100}
            step={5}
            dir="ltr"
            className={inputCls}
            value={state.rothSharePct}
            onChange={(e) => patch("rothSharePct", Math.max(0, Math.min(100, numOrZero(e.target.value))))}
          />
        </div>
      </div>

      {/* Employer Match Presets & Tier Builder */}
      <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-700/70 dark:bg-slate-900/40">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            {copy.labels.matchPreset}
          </span>
          <div className="flex flex-wrap gap-1.5">
            {(["safeHarbor", "halfUpTo6", "fullUpTo4", "none"] as const).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => applyPreset(key)}
                className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:border-slate-700 dark:bg-[#0b1521] dark:text-slate-200 dark:hover:border-amber-400"
              >
                {copy.matchPresets[key]}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          {state.matchTiers.map((tier, idx) => (
            <div key={idx} className="grid grid-cols-[1fr_1fr_auto] items-end gap-2">
              <div>
                <label htmlFor={`${prefix}-tier-rate-${idx}`} className={labelCls}>
                  {copy.labels.matchRatePct}
                </label>
                <input
                  id={`${prefix}-tier-rate-${idx}`}
                  type="number"
                  min={0}
                  max={200}
                  step={5}
                  dir="ltr"
                  className={inputCls}
                  value={tier.matchRatePct}
                  onChange={(e) => updateTier(idx, "matchRatePct", numOrZero(e.target.value))}
                />
              </div>
              <div>
                <label htmlFor={`${prefix}-tier-slice-${idx}`} className={labelCls}>
                  {copy.labels.salarySlicePct}
                </label>
                <input
                  id={`${prefix}-tier-slice-${idx}`}
                  type="number"
                  min={0}
                  max={25}
                  step={0.5}
                  dir="ltr"
                  className={inputCls}
                  value={tier.salarySlicePct}
                  onChange={(e) => updateTier(idx, "salarySlicePct", numOrZero(e.target.value))}
                />
              </div>
              <button
                type="button"
                onClick={() => removeTier(idx)}
                className="rounded-lg border border-rose-300 px-2.5 py-2 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-50 dark:border-rose-500/40 dark:text-rose-300 dark:hover:bg-rose-500/10"
              >
                {copy.labels.removeTier}
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={addTier}
            className="rounded-lg border border-dashed border-slate-400 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-600 dark:text-slate-300"
          >
            + {copy.labels.addMatchTier}
          </button>
        </div>

        <div className={`grid grid-cols-1 gap-3 ${gridCols}`}>
          <div>
            <label htmlFor={`${prefix}-ps`} className={labelCls}>
              {copy.labels.profitSharingPct}
            </label>
            <input
              id={`${prefix}-ps`}
              type="number"
              min={0}
              max={25}
              step={0.5}
              dir="ltr"
              className={inputCls}
              value={state.profitSharingPct}
              onChange={(e) => patch("profitSharingPct", numOrZero(e.target.value))}
            />
          </div>
          <div>
            <label htmlFor={`${prefix}-vestYrs`} className={labelCls}>
              {copy.labels.vestingYears}
            </label>
            <input
              id={`${prefix}-vestYrs`}
              type="number"
              min={0}
              max={10}
              dir="ltr"
              className={inputCls}
              value={state.vestingYearsToFull}
              onChange={(e) => patch("vestingYearsToFull", numOrZero(e.target.value))}
            />
          </div>
          <div>
            <label htmlFor={`${prefix}-svcYrs`} className={labelCls}>
              {copy.labels.yearsOfService}
            </label>
            <input
              id={`${prefix}-svcYrs`}
              type="number"
              min={0}
              max={40}
              dir="ltr"
              className={inputCls}
              value={state.currentYearsOfService}
              onChange={(e) => patch("currentYearsOfService", numOrZero(e.target.value))}
            />
          </div>
        </div>
      </div>

      {/* Returns, Fees, Taxes & Limits Options */}
      <div className={`grid grid-cols-1 gap-3 ${gridCols}`}>
        <div>
          <label htmlFor={`${prefix}-ret`} className={labelCls}>
            {copy.labels.expectedReturnPct}
          </label>
          <input
            id={`${prefix}-ret`}
            type="number"
            min={-15}
            max={25}
            step={0.1}
            dir="ltr"
            className={inputCls}
            value={state.expectedReturnPct}
            onChange={(e) => patch("expectedReturnPct", numOrZero(e.target.value))}
          />
        </div>

        <div>
          <label htmlFor={`${prefix}-fee`} className={labelCls}>
            {copy.labels.expenseRatioPct}
          </label>
          <input
            id={`${prefix}-fee`}
            type="number"
            min={0}
            max={5}
            step={0.05}
            dir="ltr"
            className={inputCls}
            value={state.expenseRatioPct}
            onChange={(e) => patch("expenseRatioPct", numOrZero(e.target.value))}
          />
        </div>

        <div>
          <label htmlFor={`${prefix}-inf`} className={labelCls}>
            {copy.labels.inflationPct}
          </label>
          <input
            id={`${prefix}-inf`}
            type="number"
            min={0}
            max={15}
            step={0.1}
            dir="ltr"
            className={inputCls}
            value={state.inflationPct}
            onChange={(e) => patch("inflationPct", numOrZero(e.target.value))}
          />
        </div>

        <div>
          <label htmlFor={`${prefix}-curTax`} className={labelCls}>
            {copy.labels.currentTaxPct}
          </label>
          <input
            id={`${prefix}-curTax`}
            type="number"
            min={0}
            max={55}
            step={1}
            dir="ltr"
            className={inputCls}
            value={state.currentTaxRatePct}
            onChange={(e) => patch("currentTaxRatePct", numOrZero(e.target.value))}
          />
        </div>

        <div>
          <label htmlFor={`${prefix}-retTax`} className={labelCls}>
            {copy.labels.retirementTaxPct}
          </label>
          <input
            id={`${prefix}-retTax`}
            type="number"
            min={0}
            max={55}
            step={1}
            dir="ltr"
            className={inputCls}
            value={state.retirementTaxRatePct}
            onChange={(e) => patch("retirementTaxRatePct", numOrZero(e.target.value))}
          />
        </div>

        <div>
          <label htmlFor={`${prefix}-timing`} className={labelCls}>
            {copy.labels.timing}
          </label>
          <select
            id={`${prefix}-timing`}
            className={inputCls}
            value={state.timing}
            onChange={(e) => patch("timing", e.target.value as ContributionTiming)}
          >
            <option value="mid">{copy.timings.mid}</option>
            <option value="start">{copy.timings.start}</option>
            <option value="end">{copy.timings.end}</option>
          </select>
        </div>
      </div>

      {/* Retirement Income & Drawdown */}
      <div className={`grid grid-cols-1 gap-3 ${gridCols}`}>
        <div>
          <label htmlFor={`${prefix}-goalMode`} className={labelCls}>
            {copy.labels.incomeGoalMode}
          </label>
          <select
            id={`${prefix}-goalMode`}
            className={inputCls}
            value={state.incomeGoalMode}
            onChange={(e) => patch("incomeGoalMode", e.target.value as IncomeGoalMode)}
          >
            <option value="pctOfSalary">{copy.incomeGoalModes.pctOfSalary}</option>
            <option value="fixedTodayDollars">{copy.incomeGoalModes.fixedTodayDollars}</option>
          </select>
        </div>

        <div>
          <label htmlFor={`${prefix}-goalVal`} className={labelCls}>
            {copy.labels.incomeGoalValue}
          </label>
          <input
            id={`${prefix}-goalVal`}
            type="number"
            min={0}
            step={state.incomeGoalMode === "pctOfSalary" ? 1 : 1000}
            dir="ltr"
            className={inputCls}
            value={state.incomeGoalValue}
            onChange={(e) => patch("incomeGoalValue", numOrZero(e.target.value))}
          />
        </div>

        <div>
          <label htmlFor={`${prefix}-ss`} className={labelCls}>
            {copy.labels.socialSecurity}
          </label>
          <input
            id={`${prefix}-ss`}
            type="number"
            min={0}
            step={1000}
            dir="ltr"
            className={inputCls}
            value={state.socialSecurityTodayDollars}
            onChange={(e) => patch("socialSecurityTodayDollars", numOrZero(e.target.value))}
          />
        </div>

        <div>
          <label htmlFor={`${prefix}-ssAge`} className={labelCls}>
            {copy.labels.socialSecurityAge}
          </label>
          <input
            id={`${prefix}-ssAge`}
            type="number"
            min={62}
            max={70}
            dir="ltr"
            className={inputCls}
            value={state.socialSecurityClaimAge}
            onChange={(e) => patch("socialSecurityClaimAge", numOrZero(e.target.value))}
          />
        </div>

        <div>
          <label htmlFor={`${prefix}-retReturn`} className={labelCls}>
            {copy.labels.retirementReturnPct}
          </label>
          <input
            id={`${prefix}-retReturn`}
            type="number"
            min={-10}
            max={20}
            step={0.1}
            dir="ltr"
            className={inputCls}
            value={state.retirementReturnPct}
            onChange={(e) => patch("retirementReturnPct", numOrZero(e.target.value))}
          />
        </div>

        <div>
          <label htmlFor={`${prefix}-wdStrat`} className={labelCls}>
            {copy.labels.withdrawalStrategy}
          </label>
          <select
            id={`${prefix}-wdStrat`}
            className={inputCls}
            value={state.withdrawalStrategy}
            onChange={(e) => patch("withdrawalStrategy", e.target.value as WithdrawalStrategy)}
          >
            <option value="fixedPct">{copy.withdrawalStrategies.fixedPct}</option>
            <option value="depleteAtLifeExpectancy">{copy.withdrawalStrategies.depleteAtLifeExpectancy}</option>
          </select>
        </div>

        <div>
          <label htmlFor={`${prefix}-wdRate`} className={labelCls}>
            {copy.labels.withdrawalRatePct}
          </label>
          <input
            id={`${prefix}-wdRate`}
            type="number"
            min={0.5}
            max={15}
            step={0.1}
            dir="ltr"
            className={inputCls}
            value={state.withdrawalRatePct}
            onChange={(e) => patch("withdrawalRatePct", numOrZero(e.target.value))}
          />
        </div>
      </div>

      {/* Toggles: IRA, Roth Catch-Up, Limit Indexation */}
      <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 sm:grid-cols-2 dark:border-slate-700/70 dark:bg-slate-900/40">
        <div className="space-y-2">
          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={state.includeIraAddon}
              onChange={(e) => patch("includeIraAddon", e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-amber-500 focus:ring-amber-500"
            />
            <span>{copy.labels.includeIra}</span>
          </label>
          {state.includeIraAddon && (
            <div>
              <label htmlFor={`${prefix}-ira`} className={labelCls}>
                {copy.labels.iraContribution}
              </label>
              <input
                id={`${prefix}-ira`}
                type="number"
                min={0}
                max={10000}
                step={500}
                dir="ltr"
                className={inputCls}
                value={state.iraContribution}
                onChange={(e) => patch("iraContribution", numOrZero(e.target.value))}
              />
            </div>
          )}
        </div>

        <div className="space-y-2">
          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={state.indexLimits}
              onChange={(e) => patch("indexLimits", e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-amber-500 focus:ring-amber-500"
            />
            <span>{copy.labels.indexLimits}</span>
          </label>
          {state.indexLimits && (
            <div>
              <label htmlFor={`${prefix}-idxPct`} className={labelCls}>
                {copy.labels.limitIndexationPct}
              </label>
              <input
                id={`${prefix}-idxPct`}
                type="number"
                min={0}
                max={10}
                step={0.1}
                dir="ltr"
                className={inputCls}
                value={state.limitIndexationPct}
                onChange={(e) => patch("limitIndexationPct", numOrZero(e.target.value))}
              />
            </div>
          )}
        </div>

        <div className="space-y-2 sm:col-span-2">
          <div className="flex flex-wrap items-center gap-4">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={state.requireRothCatchUp}
                onChange={(e) => patch("requireRothCatchUp", e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-amber-500 focus:ring-amber-500"
              />
              <span>{copy.labels.requireRothCatchUp}</span>
            </label>
            <div className="flex items-center gap-2">
              <label htmlFor={`${prefix}-ficaThresh`} className="text-xs font-medium text-slate-600 dark:text-slate-400">
                {copy.labels.rothCatchUpThreshold}
              </label>
              <input
                id={`${prefix}-ficaThresh`}
                type="number"
                min={0}
                step={5000}
                dir="ltr"
                className="w-28 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-900 tabular-nums dark:border-slate-700 dark:bg-[#0b1521] dark:text-slate-100"
                value={state.rothCatchUpWageThreshold}
                onChange={(e) => patch("rothCatchUpWageThreshold", numOrZero(e.target.value))}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Retirement401kEnhanced({ locale }: Retirement401kEnhancedProps) {
  const uid = useId();
  const copy = useMemo(() => getModernPhase3Bundle(locale).retirement, [locale]);

  const [compareMode, setCompareMode] = useState(false);
  const [rawA, setRawA] = useState<Retirement401kInput>(() => createDefaultRetirementScenarioA());
  const [rawB, setRawB] = useState<Retirement401kInput>(() => createDefaultRetirementScenarioB());
  const [debouncedA, setDebouncedA] = useState<Retirement401kInput>(rawA);
  const [debouncedB, setDebouncedB] = useState<Retirement401kInput>(rawB);
  const [showAccumTable, setShowAccumTable] = useState(false);
  const [showDrawTable, setShowDrawTable] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => {
      setDebouncedA(rawA);
      setDebouncedB(rawB);
    }, 100);
    return () => clearTimeout(id);
  }, [rawA, rawB]);

  const resA = useMemo(() => calculateRetirement401k(debouncedA), [debouncedA]);
  const resB = useMemo(() => calculateRetirement401k(debouncedB), [debouncedB]);

  const fmt = (val: number, cur = debouncedA.currency) => formatMoney(val, cur, locale);

  const errorText = (code: string) => {
    const map = copy.errors as Record<string, string>;
    return map[code] ?? code;
  };

  const fullTimelineSeries = useMemo(() => {
    if (!resA.isValid) return [];
    const nominalPts = [
      { x: debouncedA.currentAge, y: debouncedA.currentBalance },
      ...resA.accumulationRows.map((r) => ({ x: r.age + 1, y: r.endingNominalBalance })),
      ...resA.drawdownRows.map((d) => ({ x: d.age + 1, y: d.endingNominal })),
    ];
    const realPts = [
      { x: debouncedA.currentAge, y: debouncedA.currentBalance },
      ...resA.accumulationRows.map((r) => ({ x: r.age + 1, y: r.endingRealBalance })),
      ...resA.drawdownRows.map((d) => ({ x: d.age + 1, y: d.endingReal })),
    ];
    return [
      { id: "nominal", label: copy.charts.lineNominal, color: "#f59e0b", fillColor: "rgba(245,158,11,0.12)", points: nominalPts },
      { id: "real", label: copy.charts.lineReal, color: "#0ea5e9", dashed: true, points: realPts },
    ];
  }, [resA, debouncedA.currentAge, debouncedA.currentBalance, copy.charts.lineNominal, copy.charts.lineReal]);

  const compareSeries = useMemo(() => {
    const out = [];
    if (resA.isValid) {
      out.push({
        id: "scenA",
        label: copy.shared.scenarioA,
        color: "#f59e0b",
        fillColor: "rgba(245,158,11,0.10)",
        points: [
          { x: debouncedA.currentAge, y: debouncedA.currentBalance },
          ...resA.accumulationRows.map((r) => ({ x: r.age + 1, y: r.endingRealBalance })),
          ...resA.drawdownRows.map((d) => ({ x: d.age + 1, y: d.endingReal })),
        ],
      });
    }
    if (resB.isValid) {
      out.push({
        id: "scenB",
        label: copy.shared.scenarioB,
        color: "#0ea5e9",
        dashed: true,
        points: [
          { x: debouncedB.currentAge, y: debouncedB.currentBalance },
          ...resB.accumulationRows.map((r) => ({ x: r.age + 1, y: r.endingRealBalance })),
          ...resB.drawdownRows.map((d) => ({ x: d.age + 1, y: d.endingReal })),
        ],
      });
    }
    return out;
  }, [resA, resB, debouncedA, debouncedB, copy.shared.scenarioA, copy.shared.scenarioB]);

  const barItems = useMemo(() => {
    return resA.accumulationRows.slice(0, 15).map((r) => ({
      label: String(r.age),
      valueA: r.employeeTotal + r.employerTotal + r.iraAdded,
      valueB: Math.max(0, r.growth),
    }));
  }, [resA.accumulationRows]);

  const donutSegments = useMemo(() => {
    const segs = [
      { label: copy.charts.donutStart, value: Math.max(0, debouncedA.currentBalance), displayValue: fmt(debouncedA.currentBalance), color: "#64748b" },
      { label: copy.outputs.totalEmployee, value: Math.max(0, resA.totalEmployeeContributions), displayValue: fmt(resA.totalEmployeeContributions), color: "#f59e0b" },
      { label: copy.outputs.totalEmployer, value: Math.max(0, resA.totalEmployerContributions), displayValue: fmt(resA.totalEmployerContributions), color: "#10b981" },
      { label: copy.outputs.totalGrowth, value: Math.max(0, resA.totalGrowth), displayValue: fmt(resA.totalGrowth), color: "#0ea5e9" },
    ];
    if (resA.totalIraContributions > 0) {
      segs.push({ label: "IRA", value: resA.totalIraContributions, displayValue: fmt(resA.totalIraContributions), color: "#8b5cf6" });
    }
    return segs;
  }, [debouncedA.currentBalance, debouncedA.currency, resA, copy, locale]);

  const deltaRows: DeltaRow[] = useMemo(
    () => [
      {
        key: "projNom",
        label: copy.outputs.projectedNominal,
        displayA: fmt(resA.projectedNominalBalance, debouncedA.currency),
        displayB: fmt(resB.projectedNominalBalance, debouncedB.currency),
        valueA: resA.projectedNominalBalance,
        valueB: resB.projectedNominalBalance,
        formatDelta: (d) => fmt(d, debouncedA.currency),
        betterWhen: "higher",
      },
      {
        key: "projReal",
        label: copy.outputs.projectedReal,
        displayA: fmt(resA.projectedRealBalance, debouncedA.currency),
        displayB: fmt(resB.projectedRealBalance, debouncedB.currency),
        valueA: resA.projectedRealBalance,
        valueB: resB.projectedRealBalance,
        formatDelta: (d) => fmt(d, debouncedA.currency),
        betterWhen: "higher",
      },
      {
        key: "funded",
        label: copy.outputs.fundedRatio,
        displayA: `${resA.fundedRatioPct.toFixed(1)}%`,
        displayB: `${resB.fundedRatioPct.toFixed(1)}%`,
        valueA: resA.fundedRatioPct,
        valueB: resB.fundedRatioPct,
        formatDelta: (d) => `${d >= 0 ? "+" : ""}${d.toFixed(1)}%`,
        betterWhen: "higher",
      },
      {
        key: "sustAnnual",
        label: copy.outputs.sustainableAnnual,
        displayA: fmt(resA.sustainableAnnualWithdrawalReal, debouncedA.currency),
        displayB: fmt(resB.sustainableAnnualWithdrawalReal, debouncedB.currency),
        valueA: resA.sustainableAnnualWithdrawalReal,
        valueB: resB.sustainableAnnualWithdrawalReal,
        formatDelta: (d) => fmt(d, debouncedA.currency),
        betterWhen: "higher",
      },
      {
        key: "emp",
        label: copy.outputs.totalEmployer,
        displayA: fmt(resA.totalEmployerContributions, debouncedA.currency),
        displayB: fmt(resB.totalEmployerContributions, debouncedB.currency),
        valueA: resA.totalEmployerContributions,
        valueB: resB.totalEmployerContributions,
        formatDelta: (d) => fmt(d, debouncedA.currency),
        betterWhen: "higher",
      },
      {
        key: "feeDrag",
        label: copy.outputs.feeDragReal,
        displayA: fmt(resA.feeDragReal, debouncedA.currency),
        displayB: fmt(resB.feeDragReal, debouncedB.currency),
        valueA: resA.feeDragReal,
        valueB: resB.feeDragReal,
        formatDelta: (d) => fmt(d, debouncedA.currency),
        betterWhen: "lower",
      },
      {
        key: "matchLeft",
        label: copy.outputs.matchLeftOnTable,
        displayA: fmt(resA.totalMatchLeftOnTable, debouncedA.currency),
        displayB: fmt(resB.totalMatchLeftOnTable, debouncedB.currency),
        valueA: resA.totalMatchLeftOnTable,
        valueB: resB.totalMatchLeftOnTable,
        formatDelta: (d) => fmt(d, debouncedA.currency),
        betterWhen: "lower",
      },
    ],
    [resA, resB, debouncedA.currency, debouncedB.currency, copy]
  );

  const getCsvRows = (): CsvCell[][] => {
    const rows: CsvCell[][] = [
      [copy.csv.sectionMeta],
      [copy.csv.colField, copy.csv.colValueA, ...(compareMode ? [copy.csv.colValueB] : [])],
      ["Calculator", "retirement-fire", ...(compareMode ? ["retirement-fire"] : [])],
      ["Locale", locale, ...(compareMode ? [locale] : [])],
      ["PlanYear", debouncedA.planYear, ...(compareMode ? [debouncedB.planYear] : [])],
      ["Currency", debouncedA.currency, ...(compareMode ? [debouncedB.currency] : [])],
      [],
      [copy.csv.sectionSummary],
      [copy.csv.colField, copy.csv.colValueA, ...(compareMode ? [copy.csv.colValueB, copy.csv.colDelta] : [])],
      [copy.outputs.projectedNominal, csvNum(resA.projectedNominalBalance), ...(compareMode ? [csvNum(resB.projectedNominalBalance), csvNum(resB.projectedNominalBalance - resA.projectedNominalBalance)] : [])],
      [copy.outputs.projectedReal, csvNum(resA.projectedRealBalance), ...(compareMode ? [csvNum(resB.projectedRealBalance), csvNum(resB.projectedRealBalance - resA.projectedRealBalance)] : [])],
      [copy.outputs.fundedRatio, csvNum(resA.fundedRatioPct, 1), ...(compareMode ? [csvNum(resB.fundedRatioPct, 1), csvNum(resB.fundedRatioPct - resA.fundedRatioPct, 1)] : [])],
      [copy.outputs.sustainableAnnual, csvNum(resA.sustainableAnnualWithdrawalReal), ...(compareMode ? [csvNum(resB.sustainableAnnualWithdrawalReal), csvNum(resB.sustainableAnnualWithdrawalReal - resA.sustainableAnnualWithdrawalReal)] : [])],
      [copy.outputs.totalEmployee, csvNum(resA.totalEmployeeContributions), ...(compareMode ? [csvNum(resB.totalEmployeeContributions), csvNum(resB.totalEmployeeContributions - resA.totalEmployeeContributions)] : [])],
      [copy.outputs.totalEmployer, csvNum(resA.totalEmployerContributions), ...(compareMode ? [csvNum(resB.totalEmployerContributions), csvNum(resB.totalEmployerContributions - resA.totalEmployerContributions)] : [])],
      [copy.outputs.feeDragReal, csvNum(resA.feeDragReal), ...(compareMode ? [csvNum(resB.feeDragReal), csvNum(resB.feeDragReal - resA.feeDragReal)] : [])],
      [],
      [copy.csv.sectionAccum],
      [
        copy.outputs.colYear,
        copy.outputs.colAge,
        copy.outputs.colSalary,
        copy.outputs.colEmployee,
        copy.outputs.colEmployer,
        copy.outputs.colCapFlag,
        copy.outputs.colGrowth,
        copy.outputs.colNominalBal,
        copy.outputs.colRealBal,
      ],
      ...resA.accumulationRows.map((r) => [
        r.calendarYear,
        r.age,
        csvNum(r.salary),
        csvNum(r.employeeTotal),
        csvNum(r.employerTotal),
        r.isCapped ? "YES" : "NO",
        csvNum(r.growth),
        csvNum(r.endingNominalBalance),
        csvNum(r.endingRealBalance),
      ]),
      [],
      [copy.csv.sectionDraw],
      [
        copy.outputs.colYear,
        copy.outputs.colAge,
        copy.outputs.colWithdrawNom,
        copy.outputs.colWithdrawReal,
        copy.outputs.colSocSec,
        copy.outputs.colNominalBal,
        copy.outputs.colRealBal,
      ],
      ...resA.drawdownRows.map((d) => [
        d.calendarYear,
        d.age,
        csvNum(d.withdrawalNominal),
        csvNum(d.withdrawalReal),
        csvNum(d.socialSecurityNominal),
        csvNum(d.endingNominal),
        csvNum(d.endingReal),
      ]),
    ];
    return rows;
  };

  return (
    <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-[#0b1521]">
      {/* Mode bar + CSV Export */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => setCompareMode(false)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              !compareMode
                ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            {copy.labels.singleMode}
          </button>
          <button
            type="button"
            onClick={() => setCompareMode(true)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              compareMode
                ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            {copy.labels.compareMode}
          </button>
        </div>

        <CsvExportButton label={copy.shared.exportCsv} slug="retirement-fire" getRows={getCsvRows} />
      </div>

      {!compareMode ? (
        <>
          <RetirementFormPanel prefix={`${uid}-a`} state={rawA} onChange={setRawA} copy={copy} />

          {!resA.isValid && (
            <div className="rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs font-medium text-rose-800 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-200">
              {resA.errors.map(errorText).join(" · ")}
            </div>
          )}

          {resA.isValid && (
            <div className="space-y-6">
              {/* Primary KPI Grid */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-amber-300/70 bg-amber-50/60 p-4 dark:border-amber-500/35 dark:bg-amber-500/10">
                  <div className="text-xs font-medium text-amber-800 dark:text-amber-300">{copy.outputs.projectedNominal}</div>
                  <div className="mt-1 text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                    <bdi dir="ltr">{fmt(resA.projectedNominalBalance)}</bdi>
                  </div>
                </div>

                <div className="rounded-xl border border-sky-300/70 bg-sky-50/60 p-4 dark:border-sky-500/35 dark:bg-sky-500/10">
                  <div className="text-xs font-medium text-sky-800 dark:text-sky-300">{copy.outputs.projectedReal}</div>
                  <div className="mt-1 text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                    <bdi dir="ltr">{fmt(resA.projectedRealBalance)}</bdi>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/50">
                  <div className="text-xs font-medium text-slate-600 dark:text-slate-400">{copy.outputs.fundedRatio}</div>
                  <div className="mt-1 text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                    <bdi dir="ltr">{resA.fundedRatioPct.toFixed(1)}%</bdi>
                  </div>
                  <div className="mt-0.5 text-[11px] font-medium text-slate-600 dark:text-slate-400">
                    {resA.surplusOrShortfallTodayDollars >= 0 ? (
                      <span className="text-emerald-700 dark:text-emerald-400">
                        {copy.outputs.surplus}: <bdi dir="ltr">{fmt(resA.surplusOrShortfallTodayDollars)}</bdi>
                      </span>
                    ) : (
                      <span className="text-rose-700 dark:text-rose-400">
                        {copy.outputs.shortfall}: <bdi dir="ltr">{fmt(Math.abs(resA.surplusOrShortfallTodayDollars))}</bdi>
                      </span>
                    )}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/50">
                  <div className="text-xs font-medium text-slate-600 dark:text-slate-400">{copy.outputs.sustainableMonthly}</div>
                  <div className="mt-1 text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                    <bdi dir="ltr">{fmt(resA.sustainableMonthlyWithdrawalReal)}</bdi>
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-400">
                    {copy.outputs.depletionAge}:{" "}
                    <bdi dir="ltr">{resA.depletionAge ?? copy.outputs.notDepleted}</bdi>
                  </div>
                </div>
              </div>

              {/* Detail Cards: IRS Limits, Traditional vs Roth, Fee Drag, Shortfall/Cap Alerts */}
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                {/* Year 1 IRS Limits Card */}
                <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs dark:border-slate-700/70 dark:bg-slate-900/40">
                  <div className="font-bold text-slate-900 dark:text-white">
                    {copy.outputs.limitsCardTitle} (<bdi dir="ltr">{debouncedA.planYear}</bdi>)
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-600 dark:text-slate-400">{copy.outputs.electiveLimit}</span>
                    <bdi dir="ltr" className="font-semibold tabular-nums">{fmt(resA.firstYearLimits.electiveDeferral)}</bdi>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-600 dark:text-slate-400">{copy.outputs.catchUpLimit}</span>
                    <bdi dir="ltr" className="font-semibold tabular-nums">{fmt(resA.firstYearLimits.applicableCatchUp)}</bdi>
                  </div>
                  {resA.firstYearLimits.isSuperCatchUp && (
                    <div className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                      {copy.outputs.superCatchUpBadge}
                    </div>
                  )}
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-600 dark:text-slate-400">{copy.outputs.limit415c}</span>
                    <bdi dir="ltr" className="font-semibold tabular-nums">{fmt(resA.firstYearLimits.section415c)}</bdi>
                  </div>
                  <div className="flex justify-between gap-2 border-t border-slate-200 pt-1.5 dark:border-slate-700">
                    <span className="text-slate-600 dark:text-slate-400">{copy.outputs.netReturnLabel}</span>
                    <bdi dir="ltr" className="font-semibold tabular-nums">{resA.netPreReturnPct.toFixed(2)}%</bdi>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-600 dark:text-slate-400">{copy.outputs.realReturnLabel}</span>
                    <bdi dir="ltr" className="font-semibold tabular-nums">{resA.realPreReturnPct.toFixed(2)}%</bdi>
                  </div>
                </div>

                {/* Traditional vs Roth Card */}
                <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs dark:border-slate-700/70 dark:bg-slate-900/40">
                  <div className="font-bold text-slate-900 dark:text-white">
                    {copy.outputs.tradAfterTax} vs {copy.outputs.rothEquivalent}
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-600 dark:text-slate-400">{copy.outputs.tradAfterTax}</span>
                    <bdi dir="ltr" className="font-semibold tabular-nums">{fmt(resA.traditionalAfterTaxAtRetirement)}</bdi>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-600 dark:text-slate-400">{copy.outputs.rothEquivalent}</span>
                    <bdi dir="ltr" className="font-semibold tabular-nums">{fmt(resA.rothEquivalentAtRetirement)}</bdi>
                  </div>
                  <div className="flex justify-between gap-2 border-t border-slate-200 pt-1.5 dark:border-slate-700">
                    <span className="text-slate-600 dark:text-slate-400">{copy.outputs.requiredNestEgg}</span>
                    <bdi dir="ltr" className="font-semibold tabular-nums">{fmt(resA.requiredNestEggTodayDollars)}</bdi>
                  </div>
                  {resA.extraMonthlySavingsNeeded > 0 && (
                    <div className="flex justify-between gap-2 text-rose-700 dark:text-rose-300">
                      <span>{copy.outputs.extraMonthlyNeeded}</span>
                      <bdi dir="ltr" className="font-bold tabular-nums">{fmt(resA.extraMonthlySavingsNeeded)}</bdi>
                    </div>
                  )}
                </div>

                {/* Fee Drag & Match Left Card */}
                <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs dark:border-slate-700/70 dark:bg-slate-900/40">
                  <div className="font-bold text-slate-900 dark:text-white">{copy.outputs.feeDragReal}</div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-600 dark:text-slate-400">{copy.outputs.balanceNoFees}</span>
                    <bdi dir="ltr" className="font-semibold tabular-nums">{fmt(resA.balanceWithoutFees)}</bdi>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-600 dark:text-slate-400">{copy.outputs.feeDragReal}</span>
                    <bdi dir="ltr" className="font-semibold text-rose-700 tabular-nums dark:text-rose-300">
                      {fmt(resA.feeDragReal)}
                    </bdi>
                  </div>
                  <div className="flex justify-between gap-2 border-t border-slate-200 pt-1.5 dark:border-slate-700">
                    <span className="text-slate-600 dark:text-slate-400">{copy.outputs.matchLeftOnTable}</span>
                    <bdi dir="ltr" className="font-semibold tabular-nums">{fmt(resA.totalMatchLeftOnTable)}</bdi>
                  </div>
                  {resA.cappedYearsCount > 0 && (
                    <div className="flex justify-between gap-2 text-amber-700 dark:text-amber-300">
                      <span>{copy.outputs.cappedLoss}</span>
                      <bdi dir="ltr" className="font-semibold tabular-nums">
                        {fmt(resA.totalCappedLoss)} (<bdi dir="ltr">{resA.cappedYearsCount}</bdi>)
                      </bdi>
                    </div>
                  )}
                </div>
              </div>

              {/* 3 Interactive Charts */}
              <div className="space-y-4">
                <LiveLineChart
                  title={copy.charts.lineTitle}
                  ariaLabel={copy.charts.lineAria}
                  series={fullTimelineSeries}
                  xLabel={copy.charts.lineX}
                  yLabel={copy.charts.lineY}
                  xFormat={(x) => String(Math.round(x))}
                  yFormat={formatCompactMoney}
                  emptyLabel={copy.charts.emptyChart}
                />

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  <LiveBarChart
                    title={copy.charts.barTitle}
                    ariaLabel={copy.charts.barAria}
                    items={barItems}
                    labelA={copy.outputs.totalEmployee}
                    labelB={copy.outputs.totalGrowth}
                    colorA="#f59e0b"
                    colorB="#0ea5e9"
                    yFormat={formatCompactMoney}
                    emptyLabel={copy.charts.emptyChart}
                  />

                  <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50/50 p-4 dark:border-slate-700/70 dark:bg-slate-900/30">
                    <h3 className="mb-3 self-start text-sm font-bold text-slate-900 dark:text-white">
                      {copy.charts.donutTitle}
                    </h3>
                    <DonutChart
                      segments={donutSegments}
                      centerLabel={copy.charts.donutCenter}
                      centerValue={formatCompactMoney(resA.projectedNominalBalance)}
                      ariaLabel={copy.charts.donutAria}
                    />
                  </div>
                </div>
              </div>

              {/* Collapsible Accumulation Table */}
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setShowAccumTable((v) => !v)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
                >
                  {showAccumTable ? copy.labels.hideAccumTable : copy.labels.showAccumTable}
                </button>
                {showAccumTable && (
                  <div className="max-h-96 overflow-auto rounded-xl border border-slate-200 dark:border-slate-700">
                    <table className="w-full min-w-[700px] border-collapse text-xs">
                      <thead className="sticky top-0 bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        <tr>
                          <th className="px-2 py-2 text-start">{copy.outputs.colYear}</th>
                          <th className="px-2 py-2 text-start">{copy.outputs.colAge}</th>
                          <th className="px-2 py-2 text-end">{copy.outputs.colSalary}</th>
                          <th className="px-2 py-2 text-end">{copy.outputs.colEmployee}</th>
                          <th className="px-2 py-2 text-end">{copy.outputs.colEmployer}</th>
                          <th className="px-2 py-2 text-center">{copy.outputs.colCapFlag}</th>
                          <th className="px-2 py-2 text-end">{copy.outputs.colGrowth}</th>
                          <th className="px-2 py-2 text-end">{copy.outputs.colNominalBal}</th>
                          <th className="px-2 py-2 text-end">{copy.outputs.colRealBal}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {resA.accumulationRows.map((r) => (
                          <tr key={r.yearIndex} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                            <td className="px-2 py-1.5 tabular-nums"><bdi dir="ltr">{r.calendarYear}</bdi></td>
                            <td className="px-2 py-1.5 tabular-nums"><bdi dir="ltr">{r.age}</bdi></td>
                            <td className="px-2 py-1.5 text-end tabular-nums"><bdi dir="ltr">{fmt(r.salary)}</bdi></td>
                            <td className="px-2 py-1.5 text-end tabular-nums"><bdi dir="ltr">{fmt(r.employeeTotal)}</bdi></td>
                            <td className="px-2 py-1.5 text-end tabular-nums"><bdi dir="ltr">{fmt(r.employerTotal)}</bdi></td>
                            <td className="px-2 py-1.5 text-center">
                              {r.isCapped ? copy.outputs.cappedYes : copy.outputs.cappedNo}
                            </td>
                            <td className="px-2 py-1.5 text-end tabular-nums"><bdi dir="ltr">{fmt(r.growth)}</bdi></td>
                            <td className="px-2 py-1.5 text-end font-medium tabular-nums"><bdi dir="ltr">{fmt(r.endingNominalBalance)}</bdi></td>
                            <td className="px-2 py-1.5 text-end tabular-nums"><bdi dir="ltr">{fmt(r.endingRealBalance)}</bdi></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Collapsible Drawdown Table */}
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setShowDrawTable((v) => !v)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
                >
                  {showDrawTable ? copy.labels.hideDrawTable : copy.labels.showDrawTable}
                </button>
                {showDrawTable && (
                  <div className="max-h-96 overflow-auto rounded-xl border border-slate-200 dark:border-slate-700">
                    <table className="w-full min-w-[640px] border-collapse text-xs">
                      <thead className="sticky top-0 bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        <tr>
                          <th className="px-2 py-2 text-start">{copy.outputs.colYear}</th>
                          <th className="px-2 py-2 text-start">{copy.outputs.colAge}</th>
                          <th className="px-2 py-2 text-end">{copy.outputs.colWithdrawNom}</th>
                          <th className="px-2 py-2 text-end">{copy.outputs.colWithdrawReal}</th>
                          <th className="px-2 py-2 text-end">{copy.outputs.colSocSec}</th>
                          <th className="px-2 py-2 text-end">{copy.outputs.colNominalBal}</th>
                          <th className="px-2 py-2 text-end">{copy.outputs.colRealBal}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {resA.drawdownRows.map((d) => (
                          <tr key={d.yearIndex} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                            <td className="px-2 py-1.5 tabular-nums"><bdi dir="ltr">{d.calendarYear}</bdi></td>
                            <td className="px-2 py-1.5 tabular-nums"><bdi dir="ltr">{d.age}</bdi></td>
                            <td className="px-2 py-1.5 text-end tabular-nums"><bdi dir="ltr">{fmt(d.withdrawalNominal)}</bdi></td>
                            <td className="px-2 py-1.5 text-end tabular-nums"><bdi dir="ltr">{fmt(d.withdrawalReal)}</bdi></td>
                            <td className="px-2 py-1.5 text-end tabular-nums"><bdi dir="ltr">{fmt(d.socialSecurityNominal)}</bdi></td>
                            <td className="px-2 py-1.5 text-end font-medium tabular-nums"><bdi dir="ltr">{fmt(d.endingNominal)}</bdi></td>
                            <td className="px-2 py-1.5 text-end tabular-nums"><bdi dir="ltr">{fmt(d.endingReal)}</bdi></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="space-y-6">
          <ScenarioCompare
            title={copy.labels.compareMode}
            labelA={copy.shared.scenarioA}
            labelB={copy.shared.scenarioB}
            copyAToBLabel={copy.shared.copyAToB}
            resetLabel={copy.shared.reset}
            onCopyAToB={() => setRawB({ ...rawA, matchTiers: rawA.matchTiers.map((t) => ({ ...t })) })}
            onReset={() => {
              setRawA(createDefaultRetirementScenarioA());
              setRawB(createDefaultRetirementScenarioB());
            }}
            panelA={<RetirementFormPanel prefix={`${uid}-ca`} state={rawA} onChange={setRawA} copy={copy} compact />}
            panelB={<RetirementFormPanel prefix={`${uid}-cb`} state={rawB} onChange={setRawB} copy={copy} compact />}
            deltaTitle={copy.shared.deltaTitle}
            metricColLabel={copy.shared.metricCol}
            deltaColLabel={copy.shared.deltaCol}
            pctColLabel={copy.shared.pctCol}
            statusColLabel={copy.shared.statusCol}
            betterLabel={copy.shared.better}
            worseLabel={copy.shared.worse}
            sameLabel={copy.shared.same}
            rows={deltaRows}
          />

          <LiveLineChart
            title={`${copy.charts.lineTitle} (${copy.charts.lineReal})`}
            ariaLabel={copy.charts.lineAria}
            series={compareSeries}
            xLabel={copy.charts.lineX}
            yLabel={copy.charts.lineY}
            xFormat={(x) => String(Math.round(x))}
            yFormat={formatCompactMoney}
            emptyLabel={copy.charts.emptyChart}
          />
        </div>
      )}

      {/* Statutory Notes & Disclaimers */}
      <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 text-[11px] leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-400">
        <p>{copy.limitsNote} (<bdi dir="ltr">{RETIREMENT_IRS_LIMITS[debouncedA.planYear].lastVerified}</bdi>)</p>
        <p>{copy.rmdNote} (<bdi dir="ltr">{RMD_INFO.currentStartAge} / {RMD_INFO.futureStartAge} in {RMD_INFO.futureEffectiveYear}</bdi>)</p>
        <p>{copy.rothCatchUpNote}</p>
        <p>{copy.swrNote}</p>
        <p className="font-medium text-slate-700 dark:text-slate-300">{copy.disclaimerNote}</p>
      </div>
    </div>
  );
}
