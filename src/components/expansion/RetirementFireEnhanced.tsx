"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { LocaleCode } from "@/i18n/translations";
import { getExpansionPhase5Bundle } from "@/i18n/expansion/phase5";
import { CREATOR_CURRENCIES } from "@/lib/expansion/creatorRates";
import {
  RETIREMENT_FIRE_CONFIG_LAST_UPDATED,
  RETIREMENT_FIRE_PRESETS,
  RETIREMENT_FIRE_SUBROUTES,
  type RetirementFirePreset,
  type RetirementFireSubroutePreset,
  type RetirementFireTab,
} from "@/lib/expansion/retirementFireConfig";
import {
  calculateCoastFire,
  calculateFireTarget,
  compareFireTiers,
  projectFireTimeline,
  simulateDrawdown,
} from "@/lib/expansion/retirementFireMath";
import { CalculatorShell } from "@/components/viral/CalculatorShell";
import { ResultCard } from "@/components/viral/ResultCard";
import { NumberField } from "@/components/viral/NumberField";
import { SegmentedControl, type SegmentedOption } from "@/components/viral/SegmentedControl";
import { ShareButton } from "@/components/viral/ShareButton";

const STORAGE_KEY = "functivo_retirement_fire_state_v1";

interface RetirementFireEnhancedProps {
  locale: LocaleCode;
  initialSubroute?: RetirementFireSubroutePreset | null;
}

export function RetirementFireEnhanced({
  locale,
  initialSubroute,
}: RetirementFireEnhancedProps) {
  const isRtl = locale === "ar" || locale === "ur";
  const bundle = getExpansionPhase5Bundle(locale);
  const copy = bundle.retirementFire;

  const defaultTab: RetirementFireTab = useMemo(() => {
    if (initialSubroute === "fire-number") return "fire-number";
    if (initialSubroute === "coast-fire") return "coast-fire";
    if (initialSubroute === "lean-vs-fat") return "lean-fat";
    if (initialSubroute === "withdrawal-strategy") return "drawdown";
    return "fire-number";
  }, [initialSubroute]);

  // Form State
  const [tab, setTab] = useState<RetirementFireTab>(defaultTab);
  const [currency, setCurrency] = useState("USD");
  const [currentAge, setCurrentAge] = useState("28");
  const [targetRetirementAge, setTargetRetirementAge] = useState("45");
  const [currentInvested, setCurrentInvested] = useState("65000");
  const [annualExpenses, setAnnualExpenses] = useState("48000");
  const [monthlySavings, setMonthlySavings] = useState("2200");
  const [expectedReturnPct, setExpectedReturnPct] = useState("7.0");
  const [safeWithdrawalRatePct, setSafeWithdrawalRatePct] = useState("4.0");
  const [inflationRatePct, setInflationRatePct] = useState("2.5");
  const [drawdownYears, setDrawdownYears] = useState("35");
  const [rememberLocal, setRememberLocal] = useState(false);

  // Load from URL or localStorage
  useEffect(() => {
    try {
      const sp = new URLSearchParams(window.location.search);
      if (sp.has("age")) setCurrentAge(sp.get("age") || "28");
      if (sp.has("invested")) setCurrentInvested(sp.get("invested") || "65000");
      if (sp.has("expenses")) setAnnualExpenses(sp.get("expenses") || "48000");
      if (sp.has("savings")) setMonthlySavings(sp.get("savings") || "2200");
      if (sp.has("return")) setExpectedReturnPct(sp.get("return") || "7.0");
      if (sp.has("swr")) setSafeWithdrawalRatePct(sp.get("swr") || "4.0");
      if (sp.has("cur")) setCurrency(sp.get("cur") || "USD");

      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && !window.location.search) {
        const parsed = JSON.parse(saved);
        if (parsed.currentAge) setCurrentAge(parsed.currentAge);
        if (parsed.currentInvested) setCurrentInvested(parsed.currentInvested);
        if (parsed.annualExpenses) setAnnualExpenses(parsed.annualExpenses);
        if (parsed.monthlySavings) setMonthlySavings(parsed.monthlySavings);
        if (parsed.expectedReturnPct) setExpectedReturnPct(parsed.expectedReturnPct);
        if (parsed.safeWithdrawalRatePct) setSafeWithdrawalRatePct(parsed.safeWithdrawalRatePct);
        if (parsed.currency) setCurrency(parsed.currency);
        setRememberLocal(true);
      }
    } catch {}
  }, []);

  // Save to localStorage
  useEffect(() => {
    if (!rememberLocal) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          currentAge,
          currentInvested,
          annualExpenses,
          monthlySavings,
          expectedReturnPct,
          safeWithdrawalRatePct,
          currency,
        })
      );
    } catch {}
  }, [rememberLocal, currentAge, currentInvested, annualExpenses, monthlySavings, expectedReturnPct, safeWithdrawalRatePct, currency]);

  // Apply Preset
  const applyPreset = (preset: RetirementFirePreset) => {
    setCurrentAge(String(preset.currentAge));
    setTargetRetirementAge(String(preset.targetRetirementAge));
    setCurrentInvested(String(preset.currentInvested));
    setAnnualExpenses(String(preset.annualExpenses));
    setMonthlySavings(String(preset.monthlySavings));
    setExpectedReturnPct(String(preset.expectedReturnPct));
    setSafeWithdrawalRatePct(String(preset.safeWithdrawalRatePct));
    setCurrency(preset.currency);
  };

  // Parsed Numbers
  const ageNum = Math.max(18, Math.min(90, parseInt(currentAge) || 28));
  const investedNum = Math.max(0, parseFloat(currentInvested) || 0);
  const expensesNum = Math.max(1000, parseFloat(annualExpenses) || 48000);
  const savingsNum = Math.max(0, parseFloat(monthlySavings) || 0);
  const returnNum = Math.max(0, parseFloat(expectedReturnPct) || 7.0);
  const swrNum = Math.max(1.0, Math.min(10.0, parseFloat(safeWithdrawalRatePct) || 4.0));

  // Calculations
  const fireTarget = useMemo(() => {
    return calculateFireTarget(expensesNum, swrNum);
  }, [expensesNum, swrNum]);

  const timelineProjection = useMemo(() => {
    return projectFireTimeline(ageNum, investedNum, savingsNum, expensesNum, swrNum, returnNum);
  }, [ageNum, investedNum, savingsNum, expensesNum, swrNum, returnNum]);

  const coastFireResult = useMemo(() => {
    return calculateCoastFire(investedNum, expensesNum, swrNum, ageNum, 65, returnNum);
  }, [investedNum, expensesNum, swrNum, ageNum, returnNum]);

  // Currency Formatter
  const fmtMoney = (val: number) => {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(val);
  };

  // Share link
  const shareUrl = useMemo(() => {
    if (typeof window === "undefined") return "";
    const p = new URLSearchParams();
    p.set("age", currentAge);
    p.set("invested", currentInvested);
    p.set("expenses", annualExpenses);
    p.set("savings", monthlySavings);
    p.set("return", expectedReturnPct);
    p.set("swr", safeWithdrawalRatePct);
    p.set("cur", currency);
    return `${window.location.origin}${window.location.pathname}?${p.toString()}`;
  }, [currentAge, currentInvested, annualExpenses, monthlySavings, expectedReturnPct, safeWithdrawalRatePct, currency]);

  const handleReset = () => {
    applyPreset(RETIREMENT_FIRE_PRESETS[0]);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
    setRememberLocal(false);
  };

  const tabOptions: SegmentedOption<RetirementFireTab>[] = [
    { value: "fire-number", label: copy.tabs["fire-number"] },
    { value: "coast-fire", label: copy.tabs["coast-fire"] },
    { value: "lean-fat", label: copy.tabs["lean-fat"] },
    { value: "drawdown", label: copy.tabs.drawdown },
  ];

  return (
    <CalculatorShell
      badge={copy.badge}
      title={copy.heading}
      subtitle={copy.subtitle}
      dir={isRtl ? "rtl" : "ltr"}
      inputsPanel={
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/40">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                {copy.labels.quickPreset}:
              </span>
              {RETIREMENT_FIRE_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => applyPreset(p)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-amber-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  {copy.presets[p.id]}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {CREATOR_CURRENCIES.map((cCode) => (
                  <option key={cCode} value={cCode}>
                    {cCode}
                  </option>
                ))}
              </select>

              <ShareButton
                label={copy.shareLabel}
                copiedLabel={copy.copiedLabel}
                shareTitle={copy.heading}
                getShareUrl={() => shareUrl}
              />

              <button
                type="button"
                onClick={handleReset}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              >
                {copy.resetLabel}
              </button>
            </div>
          </div>

          <div className="mb-4">
            <SegmentedControl
              options={tabOptions}
              value={tab}
              onChange={(v) => setTab(v as RetirementFireTab)}
              ariaLabel="Retirement Fire View Mode"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <NumberField
              id="annualExpenses"
              label={copy.labels.annualExpenses}
              value={annualExpenses}
              onChange={setAnnualExpenses}
              min={5000}
              max={1000000}
              step="1000"
              prefix={currency}
            />

            <NumberField
              id="currentInvested"
              label={copy.labels.currentInvested}
              value={currentInvested}
              onChange={setCurrentInvested}
              min={0}
              max={10000000}
              step="2500"
              prefix={currency}
            />

            <NumberField
              id="monthlySavings"
              label={copy.labels.monthlySavings}
              value={monthlySavings}
              onChange={setMonthlySavings}
              min={0}
              max={100000}
              step="100"
              prefix={currency}
            />

            <NumberField
              id="currentAge"
              label={copy.labels.currentAge}
              value={currentAge}
              onChange={setCurrentAge}
              min={18}
              max={85}
              step="1"
              suffix="yrs"
            />

            <NumberField
              id="expectedReturnPct"
              label={copy.labels.expectedReturnPct}
              value={expectedReturnPct}
              onChange={setExpectedReturnPct}
              min={0}
              max={15}
              step="0.1"
              suffix="%"
            />

            <NumberField
              id="safeWithdrawalRatePct"
              label={copy.labels.safeWithdrawalRatePct}
              value={safeWithdrawalRatePct}
              onChange={setSafeWithdrawalRatePct}
              min={1}
              max={10}
              step="0.1"
              suffix="%"
            />

            {tab === "drawdown" && (
              <>
                <NumberField
                  id="inflationRatePct"
                  label={copy.labels.inflationRatePct}
                  value={inflationRatePct}
                  onChange={setInflationRatePct}
                  min={0}
                  max={10}
                  step="0.1"
                  suffix="%"
                />

                <NumberField
                  id="drawdownYears"
                  label={copy.labels.drawdownYears}
                  value={drawdownYears}
                  onChange={setDrawdownYears}
                  min={10}
                  max={60}
                  step="1"
                  suffix="yrs"
                />
              </>
            )}
          </div>
        </div>
      }
      resultsPanel={
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <ResultCard
              label={copy.results.targetNestEgg}
              value={fmtMoney(fireTarget.targetNestEgg)}
              subtext={`${fireTarget.expenseMultiple}x Annual Expenses (${swrNum}% SWR)`}
              tone="amber"
            />
            <ResultCard
              label={copy.results.yearsToFire}
              value={timelineProjection.yearsToFire === 0 ? "FIRE Achieved!" : `~${timelineProjection.yearsToFire} Years`}
              subtext={`Retire at Age ${timelineProjection.fireAge}`}
              tone="emerald"
            />
            <ResultCard
              label={copy.results.compoundGains}
              value={fmtMoney(timelineProjection.totalGains)}
              subtext={`Principal: ${fmtMoney(timelineProjection.totalContributions + investedNum)}`}
              tone="sky"
            />
            <ResultCard
              label={copy.results.coastFireNumber}
              value={fmtMoney(coastFireResult.coastFireTargetNow)}
              subtext={coastFireResult.hasReachedCoast ? "Coast FIRE Unlocked!" : `Gap: ${fmtMoney(Math.abs(coastFireResult.surplusOrShortfall))}`}
              tone="emerald"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
            {RETIREMENT_FIRE_SUBROUTES.map((sub) => (
              <Link
                key={sub}
                href={`/${locale}/calculators/retirement-fire/${sub}`}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:border-amber-500 dark:border-slate-800 dark:bg-[#0d1924] dark:text-slate-300"
              >
                {copy.subroutes[sub].heading}
              </Link>
            ))}
          </div>
        </div>
      }
      footerSlot={
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={rememberLocal}
              onChange={(e) => setRememberLocal(e.target.checked)}
              className="rounded border-slate-300 text-amber-600 focus:ring-amber-500 dark:border-slate-700"
            />
            <span>{copy.saveLocalLabel}</span>
          </label>
          <span className="italic">{copy.privacyNote}</span>
        </div>
      }
    />
  );
}
