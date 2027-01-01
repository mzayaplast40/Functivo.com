"use client";

import React, { useEffect, useMemo, useState } from "react";
import { getModernPhase7Bundle } from "@/i18n/expansion/modern7";
import type { LocaleCode } from "@/i18n/translations";
import {
  CURRENCY_META,
  EXPENSE_CATEGORY_COLORS,
  EXPENSE_CATEGORY_KEYS,
  type AccountType,
  type CurrencyCode,
  type EarnersMode,
  type IncomeType,
  type JobVolatilityLevel,
  type SolveForMode,
  type TargetMonthsMode,
} from "@/lib/expansion/emergencyFundPlannerConfig";
import {
  calculateEmergencyFund,
  createDefaultEmergencyScenarioA,
  createDefaultEmergencyScenarioB,
  formatMoneyIntl,
  type EmergencyScenarioInput,
} from "@/lib/expansion/emergencyFundPlannerMath";
import { LiveBarChart, LiveLineChart } from "@/components/expansion/shared/LiveChart";
import { ScenarioCompare, type DeltaRow } from "@/components/expansion/shared/ScenarioCompare";
import { CsvExportButton, csvNum, type CsvCell } from "@/components/expansion/shared/CsvExportButton";
import { DonutChart } from "@/components/viral/SimpleChart";

interface EmergencyFundPlannerEnhancedProps {
  locale: LocaleCode;
}

const STORAGE_KEY = "functivo_emergency_fund_v1";

export function EmergencyFundPlannerEnhanced({ locale }: EmergencyFundPlannerEnhancedProps) {
  const bundle = getModernPhase7Bundle(locale);
  const copy = bundle.emergencyFund;

  const [mode, setMode] = useState<"single" | "compare">("single");
  const [scenarioA, setScenarioA] = useState<EmergencyScenarioInput>(createDefaultEmergencyScenarioA);
  const [scenarioB, setScenarioB] = useState<EmergencyScenarioInput>(createDefaultEmergencyScenarioB);
  const [showTable, setShowTable] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<{
          scenarioA: EmergencyScenarioInput;
          scenarioB: EmergencyScenarioInput;
        }>;
        if (parsed.scenarioA) setScenarioA((prev) => ({ ...prev, ...parsed.scenarioA }));
        if (parsed.scenarioB) setScenarioB((prev) => ({ ...prev, ...parsed.scenarioB }));
      }
    } catch {
      // ignore storage failure
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ scenarioA, scenarioB }));
    } catch {
      // ignore storage failure
    }
  }, [scenarioA, scenarioB]);

  const resA = useMemo(() => calculateEmergencyFund(scenarioA), [scenarioA]);
  const resB = useMemo(() => calculateEmergencyFund(scenarioB), [scenarioB]);

  const fmtA = (val: number, decimals?: number) => formatMoneyIntl(val, scenarioA.currency, locale, decimals);
  const fmtB = (val: number, decimals?: number) => formatMoneyIntl(val, scenarioB.currency, locale, decimals);

  const handleClearSaved = () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setScenarioA(createDefaultEmergencyScenarioA());
    setScenarioB(createDefaultEmergencyScenarioB());
  };

  const handleCopySummary = async () => {
    if (!resA.ok) return;
    const text = [
      copy.heading,
      `${copy.outputs.targetMonths}: ${resA.targetMonthsUsed.toFixed(1)} mo | ${copy.outputs.baseTarget}: ${fmtA(resA.baseTargetAmount)}`,
      `${copy.outputs.inflatedTarget}: ${fmtA(resA.inflationAdjustedTarget)}`,
      `${copy.outputs.runwayCurrent}: ${resA.currentRunwayMonths.toFixed(1)} mo | ${copy.outputs.runwayLean}: ${resA.leanRunwayMonths.toFixed(1)} mo`,
      `${copy.outputs.monthlyNeeded}: ${fmtA(resA.solvedMonthlyContribution)} | ${copy.outputs.monthsToGoal}: ${resA.solvedMonthsToGoal !== null ? `${Math.ceil(resA.solvedMonthsToGoal)} mo` : copy.labels.notReached}`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const applyQuickPreset = (
    preset:
      | "stableVsFreelance"
      | "zeroVsTwoDependents"
      | "save300Vs500"
      | "zeroVs45Yield"
      | "leanVsCurrent"
      | "manual6VsRisk"
  ) => {
    const base = createDefaultEmergencyScenarioA();
    if (preset === "stableVsFreelance") {
      setScenarioA({ ...base, incomeType: "salariedStable" });
      setScenarioB({ ...base, incomeType: "selfEmployedFreelance" });
    } else if (preset === "zeroVsTwoDependents") {
      setScenarioA({ ...base, dependentsCount: 0 });
      setScenarioB({ ...base, dependentsCount: 2 });
    } else if (preset === "save300Vs500") {
      setScenarioA({ ...base, solveFor: "timeToGoal", monthlyContribution: 300 });
      setScenarioB({ ...base, solveFor: "timeToGoal", monthlyContribution: 500 });
    } else if (preset === "zeroVs45Yield") {
      setScenarioA({ ...base, apyPct: 0, monthlyContribution: 400 });
      setScenarioB({ ...base, apyPct: 4.5, monthlyContribution: 400 });
    } else if (preset === "leanVsCurrent") {
      setScenarioA({ ...base, leanMode: false });
      setScenarioB({ ...base, leanMode: true, leanFactorPct: 80 });
    } else if (preset === "manual6VsRisk") {
      setScenarioA({ ...base, targetMonthsMode: "manual", manualMonths: 6 });
      setScenarioB({
        ...base,
        targetMonthsMode: "riskAdjusted",
        incomeType: "selfEmployedFreelance",
        dependentsCount: 2,
      });
    }
  };

  const getCsvRows = (): ReadonlyArray<ReadonlyArray<CsvCell>> => {
    const rows: CsvCell[][] = [
      [copy.csv.sectionMeta],
      ["CFPB", copy.cfpbNote],
      ["Federal Reserve SHED", copy.fedShedNote],
      [],
      [copy.csv.sectionSummary],
      [copy.csv.colField, copy.csv.colValueA, copy.csv.colValueB, copy.csv.colDelta],
      [copy.labels.currency, scenarioA.currency, scenarioB.currency, ""],
      [copy.outputs.essentialTotal, csvNum(resA.rawEssentialMonthly, 2), csvNum(resB.rawEssentialMonthly, 2), csvNum(resB.rawEssentialMonthly - resA.rawEssentialMonthly, 2)],
      [copy.labels.nonEssentialMonthly, csvNum(resA.nonEssentialMonthly, 2), csvNum(resB.nonEssentialMonthly, 2), csvNum(resB.nonEssentialMonthly - resA.nonEssentialMonthly, 2)],
      [copy.outputs.targetMonths, csvNum(resA.targetMonthsUsed, 1), csvNum(resB.targetMonthsUsed, 1), csvNum(resB.targetMonthsUsed - resA.targetMonthsUsed, 1)],
      [copy.outputs.baseTarget, csvNum(resA.baseTargetAmount, 2), csvNum(resB.baseTargetAmount, 2), csvNum(resB.baseTargetAmount - resA.baseTargetAmount, 2)],
      [copy.outputs.inflatedTarget, csvNum(resA.inflationAdjustedTarget, 2), csvNum(resB.inflationAdjustedTarget, 2), csvNum(resB.inflationAdjustedTarget - resA.inflationAdjustedTarget, 2)],
      [copy.outputs.runwayCurrent, csvNum(resA.currentRunwayMonths, 2), csvNum(resB.currentRunwayMonths, 2), csvNum(resB.currentRunwayMonths - resA.currentRunwayMonths, 2)],
      [copy.outputs.runwayLean, csvNum(resA.leanRunwayMonths, 2), csvNum(resB.leanRunwayMonths, 2), csvNum(resB.leanRunwayMonths - resA.leanRunwayMonths, 2)],
      [copy.outputs.fundedPct, csvNum(resA.fundedPct, 1), csvNum(resB.fundedPct, 1), csvNum(resB.fundedPct - resA.fundedPct, 1)],
      [copy.outputs.monthlyNeeded, csvNum(resA.solvedMonthlyContribution, 2), csvNum(resB.solvedMonthlyContribution, 2), csvNum(resB.solvedMonthlyContribution - resA.solvedMonthlyContribution, 2)],
      [copy.outputs.monthsToGoal, resA.solvedMonthsToGoal !== null ? csvNum(resA.solvedMonthsToGoal, 1) : "", resB.solvedMonthsToGoal !== null ? csvNum(resB.solvedMonthsToGoal, 1) : "", resA.solvedMonthsToGoal !== null && resB.solvedMonthsToGoal !== null ? csvNum(resB.solvedMonthsToGoal - resA.solvedMonthsToGoal, 1) : ""],
      [copy.outputs.totalInterest, csvNum(resA.totalInterestEarned, 2), csvNum(resB.totalInterestEarned, 2), csvNum(resB.totalInterestEarned - resA.totalInterestEarned, 2)],
      [],
      [copy.csv.sectionFactors],
      [copy.csv.colField, copy.csv.colValueA, copy.csv.colValueB, copy.csv.colDelta],
      ...resA.factorBreakdown.map((fa, idx) => {
        const fb = resB.factorBreakdown[idx];
        return [
          copy.factorLabels[fa.key],
          csvNum(fa.monthsAdded, 1),
          csvNum(fb?.monthsAdded ?? 0, 1),
          csvNum((fb?.monthsAdded ?? 0) - fa.monthsAdded, 1),
        ];
      }),
      [],
      [copy.csv.sectionProjection],
      [
        copy.labels.monthHeader,
        copy.labels.dateHeader,
        copy.labels.contribHeader,
        copy.labels.interestHeader,
        copy.labels.balanceHeader,
        copy.labels.targetHeader,
        copy.labels.fundedHeader,
      ],
      ...resA.projection.map((pt) => [
        pt.month,
        pt.dateLabel,
        csvNum(pt.contribution, 2),
        csvNum(pt.interestEarned, 2),
        csvNum(pt.balance, 2),
        csvNum(pt.inflatedTarget, 2),
        csvNum(pt.fundedPct, 1),
      ]),
    ];
    return rows;
  };

  const renderScenarioInputs = (
    sc: EmergencyScenarioInput,
    onChange: (next: EmergencyScenarioInput) => void,
    compact = false
  ) => (
    <div className="space-y-4">
      {/* Currency + Current Savings + Yield + Inflation */}
      <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/70">
        <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
          {copy.labels.savingsSectionTitle}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block space-y-1 text-xs">
            <span className="font-medium text-slate-700 dark:text-slate-300">{copy.labels.currency}</span>
            <select
              value={sc.currency}
              onChange={(e) => onChange({ ...sc, currency: e.target.value as CurrencyCode })}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
            >
              {(Object.keys(CURRENCY_META) as CurrencyCode[]).map((c) => (
                <option key={c} value={c}>
                  {c} ({CURRENCY_META[c].symbol})
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1 text-xs">
            <span className="font-medium text-slate-700 dark:text-slate-300">{copy.labels.currentSavings}</span>
            <input
              type="number"
              min="0"
              step="any"
              dir="ltr"
              value={sc.currentSavings}
              onChange={(e) => onChange({ ...sc, currentSavings: Number(e.target.value) })}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm tabular-nums dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
            />
          </label>
          <label className="block space-y-1 text-xs">
            <span className="font-medium text-slate-700 dark:text-slate-300">{copy.labels.accountType}</span>
            <select
              value={sc.accountType}
              onChange={(e) => {
                const acc = e.target.value as AccountType;
                const suggestedApy = acc === "cash" ? 0.5 : acc === "hysa" ? 4.5 : 4.8;
                onChange({ ...sc, accountType: acc, apyPct: suggestedApy });
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
            >
              {(Object.keys(copy.accountTypes) as AccountType[]).map((a) => (
                <option key={a} value={a}>{copy.accountTypes[a]}</option>
              ))}
            </select>
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="block space-y-1 text-xs">
              <span className="font-medium text-slate-700 dark:text-slate-300">{copy.labels.apyPct}</span>
              <input
                type="number"
                min="-5"
                max="20"
                step="0.1"
                dir="ltr"
                value={sc.apyPct}
                onChange={(e) => onChange({ ...sc, apyPct: Number(e.target.value) })}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm tabular-nums dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
              />
            </label>
            <label className="block space-y-1 text-xs">
              <span className="font-medium text-slate-700 dark:text-slate-300">{copy.labels.inflationPct}</span>
              <input
                type="number"
                min="0"
                max="20"
                step="0.1"
                dir="ltr"
                value={sc.inflationPct}
                onChange={(e) => onChange({ ...sc, inflationPct: Number(e.target.value) })}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm tabular-nums dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
              />
            </label>
          </div>
        </div>
        <p className="text-[11px] text-slate-500 dark:text-slate-400">{copy.exampleRateNote}</p>
      </div>

      {/* Essential Monthly Expenses */}
      <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/70">
        <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
          {copy.labels.expensesSectionTitle}
        </div>
        <div className={`grid gap-2.5 ${compact ? "grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
          {EXPENSE_CATEGORY_KEYS.map((key) => (
            <label key={key} className="block space-y-1 text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: EXPENSE_CATEGORY_COLORS[key] }} />
                {copy.categories[key]}
              </span>
              <input
                type="number"
                min="0"
                step="any"
                dir="ltr"
                value={sc.expenses[key]}
                onChange={(e) =>
                  onChange({
                    ...sc,
                    expenses: { ...sc.expenses, [key]: Number(e.target.value) },
                  })
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm tabular-nums dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
              />
            </label>
          ))}
        </div>

        <div className="grid gap-3 border-t border-slate-200 pt-2.5 dark:border-slate-800 sm:grid-cols-2">
          <label className="block space-y-1 text-xs">
            <span className="font-medium text-slate-700 dark:text-slate-300">
              {copy.labels.nonEssentialMonthly}
            </span>
            <input
              type="number"
              min="0"
              step="any"
              dir="ltr"
              value={sc.nonEssentialMonthly}
              onChange={(e) => onChange({ ...sc, nonEssentialMonthly: Math.max(0, Number(e.target.value) || 0) })}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm tabular-nums dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
            />
            <span className="block text-[11px] text-slate-500 dark:text-slate-400">
              {copy.labels.nonEssentialHint}
            </span>
          </label>

          <div className="space-y-2 text-xs">
            <label className="inline-flex cursor-pointer items-center gap-2 font-semibold text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={sc.leanMode}
                onChange={(e) => onChange({ ...sc, leanMode: e.target.checked })}
                className="h-4 w-4 rounded border-slate-400 text-amber-500"
              />
              <span>{copy.labels.leanModeToggle}</span>
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] text-slate-600 dark:text-slate-400">
                {copy.labels.leanFactorPct}: <bdi dir="ltr" className="font-bold">{sc.leanFactorPct}%</bdi>
              </span>
              <input
                type="range"
                min="40"
                max="100"
                step="5"
                value={sc.leanFactorPct}
                onChange={(e) => onChange({ ...sc, leanFactorPct: Number(e.target.value) })}
                className="w-full accent-amber-500"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Household Risk Profile & Target Months Rule */}
      <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/70">
        <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
          {copy.labels.profileSectionTitle}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block space-y-1 text-xs">
            <span className="font-medium text-slate-700 dark:text-slate-300">{copy.labels.targetMonthsMode}</span>
            <select
              value={sc.targetMonthsMode}
              onChange={(e) => onChange({ ...sc, targetMonthsMode: e.target.value as TargetMonthsMode })}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
            >
              {(Object.keys(copy.ruleModes) as TargetMonthsMode[]).map((rm) => (
                <option key={rm} value={rm}>{copy.ruleModes[rm]}</option>
              ))}
            </select>
          </label>

          {sc.targetMonthsMode === "manual" ? (
            <label className="block space-y-1 text-xs">
              <span className="font-medium text-slate-700 dark:text-slate-300">{copy.labels.manualMonths}</span>
              <select
                value={sc.manualMonths}
                onChange={(e) => onChange({ ...sc, manualMonths: Number(e.target.value) })}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
              >
                {[3, 6, 9, 12].map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </label>
          ) : (
            <label className="block space-y-1 text-xs">
              <span className="font-medium text-slate-700 dark:text-slate-300">{copy.labels.incomeType}</span>
              <select
                value={sc.incomeType}
                onChange={(e) => onChange({ ...sc, incomeType: e.target.value as IncomeType })}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
              >
                {(Object.keys(copy.incomeTypes) as IncomeType[]).map((it) => (
                  <option key={it} value={it}>{copy.incomeTypes[it]}</option>
                ))}
              </select>
            </label>
          )}

          <label className="block space-y-1 text-xs">
            <span className="font-medium text-slate-700 dark:text-slate-300">{copy.labels.earners}</span>
            <select
              value={sc.earners}
              onChange={(e) => onChange({ ...sc, earners: e.target.value as EarnersMode })}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
            >
              {(Object.keys(copy.earnersModes) as EarnersMode[]).map((em) => (
                <option key={em} value={em}>{copy.earnersModes[em]}</option>
              ))}
            </select>
          </label>

          <div className="grid grid-cols-2 gap-2">
            <label className="block space-y-1 text-xs">
              <span className="font-medium text-slate-700 dark:text-slate-300">{copy.labels.dependentsCount}</span>
              <input
                type="number"
                min="0"
                max="15"
                dir="ltr"
                value={sc.dependentsCount}
                onChange={(e) => onChange({ ...sc, dependentsCount: Math.max(0, Number(e.target.value) || 0) })}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm tabular-nums dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
              />
            </label>

            <label className="block space-y-1 text-xs">
              <span className="font-medium text-slate-700 dark:text-slate-300">{copy.labels.jobVolatility}</span>
              <select
                value={sc.jobVolatility}
                onChange={(e) => onChange({ ...sc, jobVolatility: e.target.value as JobVolatilityLevel })}
                className="w-full rounded-lg border border-slate-300 bg-white px-2 py-2 text-sm dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
              >
                {(Object.keys(copy.volatilityLevels) as JobVolatilityLevel[]).map((v) => (
                  <option key={v} value={v}>{copy.volatilityLevels[v]}</option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="grid gap-2 pt-1 text-xs sm:grid-cols-3">
          <label className="inline-flex cursor-pointer items-center gap-2 text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={sc.hasDebtObligations}
              onChange={(e) => onChange({ ...sc, hasDebtObligations: e.target.checked })}
              className="h-4 w-4 rounded border-slate-400 text-amber-500"
            />
            <span>{copy.labels.debtObligations}</span>
          </label>
          <label className="inline-flex cursor-pointer items-center gap-2 text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={sc.isHomeownerNoRepairReserve}
              onChange={(e) => onChange({ ...sc, isHomeownerNoRepairReserve: e.target.checked })}
              className="h-4 w-4 rounded border-slate-400 text-amber-500"
            />
            <span>{copy.labels.homeownerNoReserve}</span>
          </label>
          <label className="inline-flex cursor-pointer items-center gap-2 text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={sc.hasCoverageGap}
              onChange={(e) => onChange({ ...sc, hasCoverageGap: e.target.checked })}
              className="h-4 w-4 rounded border-slate-400 text-amber-500"
            />
            <span>{copy.labels.coverageGap}</span>
          </label>
        </div>

        {!compact && (
          <details className="rounded-lg border border-slate-200 bg-white/80 p-2.5 text-xs dark:border-slate-800 dark:bg-[#0d1924]">
            <summary className="cursor-pointer font-semibold text-slate-700 dark:text-slate-200">
              {copy.labels.editRuleWeights}
            </summary>
            <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[
                { label: "Base Salaried", key: "ruleBaseSalaried" as const },
                { label: "Base Variable", key: "ruleBaseVariable" as const },
                { label: "Dependents (+)", key: "ruleDependentsAdd" as const },
                { label: "Single Earner (+)", key: "ruleSingleEarnerAdd" as const },
                { label: "Debt (+)", key: "ruleDebtAdd" as const },
                { label: "Homeowner (+)", key: "ruleHomeownerAdd" as const },
                { label: "Coverage Gap (+)", key: "ruleCoverageGapAdd" as const },
                { label: "Volatility (+)", key: "ruleHighVolatilityAdd" as const },
              ].map((w) => (
                <label key={w.key} className="space-y-0.5">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">{w.label}</span>
                  <input
                    type="number"
                    min="0"
                    max="12"
                    step="0.5"
                    dir="ltr"
                    value={sc[w.key]}
                    onChange={(e) => onChange({ ...sc, [w.key]: Math.max(0, Number(e.target.value) || 0) })}
                    className="w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs tabular-nums dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
                  />
                </label>
              ))}
            </div>
          </details>
        )}
      </div>

      {/* Solve Mode + Contribution/Timeline + Optional Offsets */}
      <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/70">
        <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
          {copy.labels.goalSectionTitle}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block space-y-1 text-xs">
            <span className="font-medium text-slate-700 dark:text-slate-300">{copy.labels.solveFor}</span>
            <select
              value={sc.solveFor}
              onChange={(e) => onChange({ ...sc, solveFor: e.target.value as SolveForMode })}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
            >
              {(Object.keys(copy.solveModes) as SolveForMode[]).map((sm) => (
                <option key={sm} value={sm}>{copy.solveModes[sm]}</option>
              ))}
            </select>
          </label>

          {sc.solveFor === "timeToGoal" ? (
            <label className="block space-y-1 text-xs">
              <span className="font-medium text-slate-700 dark:text-slate-300">{copy.labels.monthlyContribution}</span>
              <input
                type="number"
                min="0"
                step="any"
                dir="ltr"
                value={sc.monthlyContribution}
                onChange={(e) => onChange({ ...sc, monthlyContribution: Number(e.target.value) })}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm tabular-nums dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
              />
            </label>
          ) : (
            <label className="block space-y-1 text-xs">
              <span className="font-medium text-slate-700 dark:text-slate-300">{copy.labels.desiredGoalMonths}</span>
              <input
                type="number"
                min="1"
                max="240"
                step="1"
                dir="ltr"
                value={sc.desiredGoalMonths}
                onChange={(e) => onChange({ ...sc, desiredGoalMonths: Number(e.target.value) })}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm tabular-nums dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
              />
            </label>
          )}
        </div>

        {!compact && (
          <details className="rounded-lg border border-slate-200 bg-white/80 p-2.5 text-xs dark:border-slate-800 dark:bg-[#0d1924]">
            <summary className="cursor-pointer font-semibold text-slate-700 dark:text-slate-200">
              {copy.labels.unemploymentSectionTitle}
            </summary>
            <div className="mt-2.5 grid gap-3 sm:grid-cols-3">
              <label className="space-y-1">
                <span className="text-[11px] text-slate-600 dark:text-slate-400">{copy.labels.unemploymentBenefit}</span>
                <input
                  type="number"
                  min="0"
                  dir="ltr"
                  value={sc.unemploymentMonthlyBenefit}
                  onChange={(e) => onChange({ ...sc, unemploymentMonthlyBenefit: Math.max(0, Number(e.target.value) || 0) })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm tabular-nums dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[11px] text-slate-600 dark:text-slate-400">{copy.labels.unemploymentMonths}</span>
                <input
                  type="number"
                  min="0"
                  max="12"
                  dir="ltr"
                  value={sc.unemploymentMonthsCovered}
                  onChange={(e) => onChange({ ...sc, unemploymentMonthsCovered: Math.max(0, Number(e.target.value) || 0) })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm tabular-nums dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
                />
              </label>
              <div className="space-y-1">
                <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-medium text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={sc.useCustomStarterGoal}
                    onChange={(e) => onChange({ ...sc, useCustomStarterGoal: e.target.checked })}
                    className="h-3.5 w-3.5 rounded border-slate-400 text-amber-500"
                  />
                  <span>{copy.labels.useCustomStarterGoal}</span>
                </label>
                <input
                  type="number"
                  min="0"
                  dir="ltr"
                  disabled={!sc.useCustomStarterGoal}
                  value={sc.customStarterGoal}
                  aria-label={copy.labels.customStarterGoal}
                  onChange={(e) => onChange({ ...sc, customStarterGoal: Math.max(0, Number(e.target.value) || 0) })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm tabular-nums disabled:opacity-50 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
                />
              </div>
            </div>
          </details>
        )}
      </div>
    </div>
  );

  const compareRows: DeltaRow[] = useMemo(() => {
    if (!resA.ok || !resB.ok) return [];
    return [
      {
        key: "targetMonths",
        label: copy.outputs.targetMonths,
        displayA: `${resA.targetMonthsUsed.toFixed(1)} mo`,
        displayB: `${resB.targetMonthsUsed.toFixed(1)} mo`,
        valueA: resA.targetMonthsUsed,
        valueB: resB.targetMonthsUsed,
        formatDelta: (d) => `${d.toFixed(1)} mo`,
        betterWhen: "neutral",
      },
      {
        key: "baseTarget",
        label: copy.outputs.baseTarget,
        displayA: fmtA(resA.baseTargetAmount),
        displayB: fmtB(resB.baseTargetAmount),
        valueA: resA.baseTargetAmount,
        valueB: resB.baseTargetAmount,
        formatDelta: (d) => fmtA(d),
        betterWhen: "lower",
      },
      {
        key: "inflatedTarget",
        label: copy.outputs.inflatedTarget,
        displayA: fmtA(resA.inflationAdjustedTarget),
        displayB: fmtB(resB.inflationAdjustedTarget),
        valueA: resA.inflationAdjustedTarget,
        valueB: resB.inflationAdjustedTarget,
        formatDelta: (d) => fmtA(d),
        betterWhen: "lower",
      },
      {
        key: "monthlyNeeded",
        label: copy.outputs.monthlyNeeded,
        displayA: fmtA(resA.solvedMonthlyContribution),
        displayB: fmtB(resB.solvedMonthlyContribution),
        valueA: resA.solvedMonthlyContribution,
        valueB: resB.solvedMonthlyContribution,
        formatDelta: (d) => fmtA(d),
        betterWhen: "lower",
      },
      {
        key: "monthsToGoal",
        label: copy.outputs.monthsToGoal,
        displayA: resA.solvedMonthsToGoal !== null ? `${resA.solvedMonthsToGoal.toFixed(1)} mo` : "—",
        displayB: resB.solvedMonthsToGoal !== null ? `${resB.solvedMonthsToGoal.toFixed(1)} mo` : "—",
        valueA: resA.solvedMonthsToGoal ?? 0,
        valueB: resB.solvedMonthsToGoal ?? 0,
        formatDelta: (d) => `${d.toFixed(1)} mo`,
        betterWhen: "lower",
      },
      {
        key: "totalInterest",
        label: copy.outputs.totalInterest,
        displayA: fmtA(resA.totalInterestEarned),
        displayB: fmtB(resB.totalInterestEarned),
        valueA: resA.totalInterestEarned,
        valueB: resB.totalInterestEarned,
        formatDelta: (d) => fmtA(d),
        betterWhen: "higher",
      },
    ];
  }, [resA, resB, copy, scenarioA.currency, scenarioB.currency, locale]);

  const expenseSegments = useMemo(() => {
    return EXPENSE_CATEGORY_KEYS.filter((k) => scenarioA.expenses[k] > 0).map((k) => ({
      label: copy.categories[k],
      value: scenarioA.expenses[k],
      displayValue: fmtA(scenarioA.expenses[k]),
      color: EXPENSE_CATEGORY_COLORS[k],
    }));
  }, [scenarioA.expenses, scenarioA.currency, copy, locale]);

  return (
    <div className="space-y-5">
      {/* Institutional Notes & Top Actions */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0d1924]">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1 text-xs">
            <p className="text-slate-700 dark:text-slate-200">{copy.cfpbNote}</p>
            <p className="text-slate-600 dark:text-slate-300">{copy.fedShedNote}</p>
            <p className="font-medium text-emerald-700 dark:text-emerald-300">{copy.privacyNote}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <CsvExportButton label={copy.shared.exportCsv} slug="emergency-fund" getRows={getCsvRows} />
            <button
              type="button"
              onClick={handleCopySummary}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
            >
              {copied ? copy.labels.copied : copy.labels.copySummary}
            </button>
            <button
              type="button"
              onClick={handleClearSaved}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-rose-500 hover:text-rose-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
            >
              {copy.labels.clearSavedData}
            </button>
          </div>
        </div>
      </div>

      {/* Mode Switch */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        <button
          type="button"
          onClick={() => setMode("single")}
          className={`rounded-lg px-4 py-2 text-xs font-bold transition-colors ${
            mode === "single"
              ? "bg-amber-500 text-slate-950"
              : "border border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-[#0d1924] dark:text-slate-200"
          }`}
        >
          {copy.labels.singleMode}
        </button>
        <button
          type="button"
          onClick={() => setMode("compare")}
          className={`rounded-lg px-4 py-2 text-xs font-bold transition-colors ${
            mode === "compare"
              ? "bg-amber-500 text-slate-950"
              : "border border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-[#0d1924] dark:text-slate-200"
          }`}
        >
          {copy.labels.compareMode}
        </button>
      </div>

      {mode === "single" ? (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Inputs Column */}
            <div className="space-y-4 lg:col-span-6">
              {renderScenarioInputs(scenarioA, setScenarioA, false)}
              {!resA.ok && (
                <div className="rounded-xl border border-rose-500/40 bg-rose-50 p-3 text-xs font-medium text-rose-800 dark:bg-rose-500/10 dark:text-rose-200">
                  {resA.errors.map((err) => (
                    <div key={err}>{copy.errors[err]}</div>
                  ))}
                </div>
              )}
            </div>

            {/* Results Column */}
            <div className="space-y-4 lg:col-span-6">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-amber-400/45 bg-amber-500/10 p-4">
                  <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
                    {copy.outputs.targetMonths}
                  </div>
                  <bdi dir="ltr" className="mt-1 block text-2xl font-extrabold tabular-nums text-slate-950 dark:text-white">
                    {resA.targetMonthsUsed.toFixed(1)} mo
                  </bdi>
                  <div className="mt-1 text-xs text-slate-700 dark:text-slate-300">
                    {copy.outputs.baseTarget}:{" "}
                    <bdi dir="ltr" className="font-bold">{fmtA(resA.baseTargetAmount)}</bdi>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {copy.outputs.inflatedTarget}:{" "}
                    <bdi dir="ltr" className="font-semibold">{fmtA(resA.inflationAdjustedTarget)}</bdi>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0d1924]">
                  <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
                    {copy.outputs.fundedPct}
                  </div>
                  <bdi dir="ltr" className="mt-1 block text-2xl font-extrabold tabular-nums text-emerald-700 dark:text-emerald-300">
                    {resA.fundedPct.toFixed(1)}%
                  </bdi>
                  <div className="mt-1 text-xs text-slate-700 dark:text-slate-300">
                    {copy.outputs.remainingGap}:{" "}
                    <bdi dir="ltr" className="font-bold">{fmtA(resA.remainingGap)}</bdi>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {copy.outputs.essentialTotal}:{" "}
                    <bdi dir="ltr" className="font-semibold">{fmtA(resA.effectiveMonthlyExpenses)}/mo</bdi>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0d1924]">
                  <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
                    {copy.outputs.runwayCurrent} vs {copy.outputs.runwayLean}
                  </div>
                  <div className="mt-1 flex items-baseline gap-2">
                    <bdi dir="ltr" className="text-xl font-extrabold tabular-nums text-sky-700 dark:text-sky-300">
                      {resA.currentRunwayMonths.toFixed(1)} mo
                    </bdi>
                    <span className="text-xs text-slate-400">/</span>
                    <bdi dir="ltr" className="text-lg font-bold tabular-nums text-teal-700 dark:text-teal-300">
                      {resA.leanRunwayMonths.toFixed(1)} mo
                    </bdi>
                  </div>
                  <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    {copy.outputs.runwayLean} ({scenarioA.leanFactorPct}%):{" "}
                    <bdi dir="ltr">{fmtA(resA.leanEssentialMonthly)}/mo</bdi>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0d1924]">
                  <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
                    {scenarioA.solveFor === "contribution" ? copy.outputs.monthlyNeeded : copy.outputs.monthsToGoal}
                  </div>
                  <bdi dir="ltr" className="mt-1 block text-2xl font-extrabold tabular-nums text-slate-950 dark:text-white">
                    {scenarioA.solveFor === "contribution"
                      ? `${fmtA(resA.solvedMonthlyContribution)}/mo`
                      : resA.solvedMonthsToGoal !== null
                        ? `${Math.ceil(resA.solvedMonthsToGoal)} mo (${resA.solvedMonthsToGoal.toFixed(1)})`
                        : "—"}
                  </bdi>
                  <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    {copy.outputs.totalInterest}:{" "}
                    <bdi dir="ltr" className="font-semibold text-emerald-700 dark:text-emerald-300">
                      {fmtA(resA.totalInterestEarned)}
                    </bdi>
                  </div>
                </div>
              </div>

              {/* Why This Number? Breakdown */}
              <section className="space-y-2 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0d1924]">
                <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                  {copy.labels.whyThisNumberTitle}
                </h3>
                <div className="space-y-1.5 text-xs">
                  {resA.factorBreakdown.map((f) => (
                    <div
                      key={f.key}
                      className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 ${
                        f.active
                          ? "bg-amber-500/10 text-slate-900 dark:text-slate-100"
                          : "bg-slate-50 text-slate-500 dark:bg-[#08111a] dark:text-slate-500"
                      }`}
                    >
                      <span>{copy.factorLabels[f.key]}</span>
                      <bdi dir="ltr" className="font-bold tabular-nums">
                        +{f.monthsAdded} mo
                      </bdi>
                    </div>
                  ))}
                  {resA.unemploymentOffsetAmount > 0 && (
                    <div className="flex items-center justify-between rounded-lg bg-emerald-500/10 px-2.5 py-1.5 text-emerald-800 dark:text-emerald-200">
                      <span>{copy.outputs.unemploymentOffset}</span>
                      <bdi dir="ltr" className="font-bold tabular-nums">
                        -{fmtA(resA.unemploymentOffsetAmount)}
                      </bdi>
                    </div>
                  )}
                </div>
              </section>

              {/* Milestone Ladder */}
              <section className="space-y-2 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0d1924]">
                <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                  {copy.labels.milestoneLadderTitle}
                </h3>
                <div className="grid gap-2 sm:grid-cols-2">
                  {resA.milestones.map((ms) => (
                    <div
                      key={ms.key}
                      className="rounded-lg border border-slate-200 bg-slate-50/70 p-2.5 text-xs dark:border-slate-800 dark:bg-[#08111a]"
                    >
                      <div className="font-semibold text-slate-800 dark:text-slate-100">
                        {copy.milestoneLabels[ms.key]}
                      </div>
                      <bdi dir="ltr" className="mt-0.5 block font-bold tabular-nums text-amber-700 dark:text-amber-300">
                        {fmtA(ms.targetAmount)}
                      </bdi>
                      <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        {ms.reachedAlready ? (
                          <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                            {copy.labels.alreadyReached}
                          </span>
                        ) : ms.monthsNeeded !== null ? (
                          <bdi dir="ltr">
                            {ms.monthsNeeded} mo ({ms.estimatedDate})
                          </bdi>
                        ) : (
                          copy.labels.notReached
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>

          {/* Live Charts */}
          {resA.ok && (
            <div className="space-y-4">
              <LiveLineChart
                title={copy.labels.growthChartTitle}
                ariaLabel={copy.labels.growthChartTitle}
                xLabel={copy.labels.growthChartX}
                yLabel={copy.labels.growthChartY}
                xFormat={(x) => `${Math.round(x)}`}
                yFormat={(y) => fmtA(y, 0)}
                series={[
                  {
                    id: "balanceA",
                    label: copy.labels.balanceHeader,
                    color: "#10b981",
                    fillColor: "#10b981",
                    points: resA.projection.map((p) => ({ x: p.month, y: p.balance })),
                  },
                  {
                    id: "targetA",
                    label: copy.labels.targetHeader,
                    color: "#f59e0b",
                    dashed: true,
                    points: resA.projection.map((p) => ({ x: p.month, y: p.inflatedTarget })),
                  },
                ]}
              />

              <div className="grid gap-4 lg:grid-cols-2">
                {expenseSegments.length > 0 && (
                  <DonutChart
                    ariaLabel={copy.labels.expenseDonutTitle}
                    centerLabel={copy.outputs.essentialTotal}
                    centerValue={fmtA(resA.rawEssentialMonthly)}
                    segments={expenseSegments}
                  />
                )}

                <LiveBarChart
                  title={copy.labels.coverageBarTitle}
                  ariaLabel={copy.labels.coverageBarTitle}
                  labelA={copy.labels.balanceHeader}
                  yFormat={(v) => fmtA(v, 0)}
                  items={[
                    { label: copy.labels.currentSavings, valueA: scenarioA.currentSavings },
                    { label: copy.milestoneLabels.oneMonth, valueA: resA.effectiveMonthlyExpenses },
                    { label: copy.milestoneLabels.threeMonths, valueA: resA.effectiveMonthlyExpenses * 3 },
                    { label: copy.outputs.inflatedTarget, valueA: resA.inflationAdjustedTarget },
                  ]}
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowTable((v) => !v)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
                >
                  {showTable ? copy.labels.hideDataTable : copy.labels.showDataTable}
                </button>
              </div>

              {showTable && (
                <div className="max-h-72 overflow-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0d1924]">
                  <table className="w-full min-w-[540px] text-start text-xs">
                    <thead className="sticky top-0 bg-slate-100 text-[11px] font-semibold text-slate-700 dark:bg-slate-900 dark:text-slate-300">
                      <tr>
                        <th className="px-3 py-2 text-start">{copy.labels.monthHeader}</th>
                        <th className="px-3 py-2 text-start">{copy.labels.dateHeader}</th>
                        <th className="px-3 py-2 text-end">{copy.labels.contribHeader}</th>
                        <th className="px-3 py-2 text-end">{copy.labels.interestHeader}</th>
                        <th className="px-3 py-2 text-end">{copy.labels.balanceHeader}</th>
                        <th className="px-3 py-2 text-end">{copy.labels.targetHeader}</th>
                        <th className="px-3 py-2 text-end">{copy.labels.fundedHeader}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {resA.projection.map((pt) => (
                        <tr key={pt.month}>
                          <td className="px-3 py-1.5 tabular-nums"><bdi dir="ltr">{pt.month}</bdi></td>
                          <td className="px-3 py-1.5 tabular-nums"><bdi dir="ltr">{pt.dateLabel}</bdi></td>
                          <td className="px-3 py-1.5 text-end tabular-nums"><bdi dir="ltr">{fmtA(pt.contribution)}</bdi></td>
                          <td className="px-3 py-1.5 text-end tabular-nums"><bdi dir="ltr">{fmtA(pt.interestEarned)}</bdi></td>
                          <td className="px-3 py-1.5 text-end font-semibold tabular-nums"><bdi dir="ltr">{fmtA(pt.balance)}</bdi></td>
                          <td className="px-3 py-1.5 text-end tabular-nums"><bdi dir="ltr">{fmtA(pt.inflatedTarget)}</bdi></td>
                          <td className="px-3 py-1.5 text-end tabular-nums"><bdi dir="ltr">{pt.fundedPct.toFixed(1)}%</bdi></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          {/* 6 Quick One-Click A/B Comparison Examples */}
          <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#0d1924]">
            <div className="mb-2 text-xs font-bold text-slate-700 dark:text-slate-300">
              {copy.labels.abExamplePrefix}
            </div>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  "stableVsFreelance",
                  "zeroVsTwoDependents",
                  "save300Vs500",
                  "zeroVs45Yield",
                  "leanVsCurrent",
                  "manual6VsRisk",
                ] as const
              ).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => applyQuickPreset(preset)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
                >
                  {copy.abExamples[preset]}
                </button>
              ))}
            </div>
          </div>

          <ScenarioCompare
            title={copy.shared.deltaTitle}
            labelA={copy.shared.scenarioA}
            labelB={copy.shared.scenarioB}
            copyAToBLabel={copy.shared.copyAToB}
            resetLabel={copy.shared.reset}
            onCopyAToB={() => setScenarioB(JSON.parse(JSON.stringify(scenarioA)))}
            onReset={() => {
              setScenarioA(createDefaultEmergencyScenarioA());
              setScenarioB(createDefaultEmergencyScenarioB());
            }}
            panelA={renderScenarioInputs(scenarioA, setScenarioA, true)}
            panelB={renderScenarioInputs(scenarioB, setScenarioB, true)}
            deltaTitle={copy.shared.deltaTitle}
            metricColLabel={copy.shared.metricCol}
            deltaColLabel={copy.shared.deltaCol}
            pctColLabel={copy.shared.pctCol}
            statusColLabel={copy.shared.statusCol}
            betterLabel={copy.shared.better}
            worseLabel={copy.shared.worse}
            sameLabel={copy.shared.same}
            rows={compareRows}
          />

          {resA.ok && resB.ok && (
            <div className="grid gap-4 lg:grid-cols-2">
              <LiveLineChart
                title={copy.labels.growthChartTitle}
                ariaLabel={copy.labels.growthChartTitle}
                xLabel={copy.labels.growthChartX}
                yLabel={copy.labels.growthChartY}
                xFormat={(x) => `${Math.round(x)}`}
                yFormat={(y) => fmtA(y, 0)}
                series={[
                  {
                    id: "balA",
                    label: `${copy.shared.scenarioA} (${copy.labels.balanceHeader})`,
                    color: "#f59e0b",
                    points: resA.projection.map((p) => ({ x: p.month, y: p.balance })),
                  },
                  {
                    id: "balB",
                    label: `${copy.shared.scenarioB} (${copy.labels.balanceHeader})`,
                    color: "#0ea5e9",
                    dashed: true,
                    points: resB.projection.map((p) => ({ x: p.month, y: p.balance })),
                  },
                ]}
              />

              <LiveBarChart
                title={copy.labels.coverageBarTitle}
                ariaLabel={copy.labels.coverageBarTitle}
                labelA={copy.shared.scenarioA}
                labelB={copy.shared.scenarioB}
                yFormat={(v) => fmtA(v, 0)}
                items={[
                  { label: copy.outputs.baseTarget, valueA: resA.baseTargetAmount, valueB: resB.baseTargetAmount },
                  { label: copy.outputs.inflatedTarget, valueA: resA.inflationAdjustedTarget, valueB: resB.inflationAdjustedTarget },
                  { label: copy.outputs.monthlyNeeded, valueA: resA.solvedMonthlyContribution, valueB: resB.solvedMonthlyContribution },
                  { label: copy.outputs.totalInterest, valueA: resA.totalInterestEarned, valueB: resB.totalInterestEarned },
                ]}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
