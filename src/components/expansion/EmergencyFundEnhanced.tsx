"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { LocaleCode } from "@/i18n/translations";
import { getExpansionPhase5Bundle } from "@/i18n/expansion/phase5";
import { CREATOR_CURRENCIES } from "@/lib/expansion/creatorRates";
import {
  EMERGENCY_FUND_CONFIG_LAST_UPDATED,
  EMERGENCY_FUND_PRESETS,
  EMERGENCY_FUND_SUBROUTES,
  type DependentsCount,
  type EmergencyFundPreset,
  type EmergencyFundSubroutePreset,
  type EmergencyFundTab,
  type HousingType,
  type IncomeStability,
} from "@/lib/expansion/emergencyFundConfig";
import {
  calculateEmergencyGoal,
  calculateRunway,
  calculateTieredStrategy,
  compareHysaVsChecking,
  recommendTargetMonths,
} from "@/lib/expansion/emergencyFundMath";
import { CalculatorShell } from "@/components/viral/CalculatorShell";
import { ResultCard } from "@/components/viral/ResultCard";
import { NumberField } from "@/components/viral/NumberField";
import { SegmentedControl, type SegmentedOption } from "@/components/viral/SegmentedControl";
import { ShareButton } from "@/components/viral/ShareButton";

const STORAGE_KEY = "functivo_emergency_fund_state_v1";

interface EmergencyFundEnhancedProps {
  locale: LocaleCode;
  initialSubroute?: EmergencyFundSubroutePreset | null;
}

export function EmergencyFundEnhanced({
  locale,
  initialSubroute,
}: EmergencyFundEnhancedProps) {
  const isRtl = locale === "ar" || locale === "ur";
  const bundle = getExpansionPhase5Bundle(locale);
  const copy = bundle.emergencyFund;

  const defaultTab: EmergencyFundTab = useMemo(() => {
    if (initialSubroute === "runway") return "runway";
    if (initialSubroute === "target-months") return "target";
    if (initialSubroute === "hysa-growth") return "hysa";
    if (initialSubroute === "tiered-strategy") return "tiered";
    return "runway";
  }, [initialSubroute]);

  // Form State
  const [tab, setTab] = useState<EmergencyFundTab>(defaultTab);
  const [currency, setCurrency] = useState("USD");
  const [monthlyExpenses, setMonthlyExpenses] = useState("3200");
  const [currentSavings, setCurrentSavings] = useState("9600");
  const [monthlyContribution, setMonthlyContribution] = useState("500");
  const [hysaApyPct, setHysaApyPct] = useState("4.6");
  const [checkingApyPct, setCheckingApyPct] = useState("0.05");
  const [taxRatePct, setTaxRatePct] = useState("22");
  const [stability, setStability] = useState<IncomeStability>("single_salaried");
  const [dependents, setDependents] = useState<DependentsCount>("none");
  const [housing, setHousing] = useState<HousingType>("renter");
  const [targetMonthsInput, setTargetMonthsInput] = useState<string>("6");
  const [rememberLocal, setRememberLocal] = useState(false);

  // Load from localStorage or URL on mount
  useEffect(() => {
    try {
      const sp = new URLSearchParams(window.location.search);
      if (sp.has("expenses")) setMonthlyExpenses(sp.get("expenses") || "3200");
      if (sp.has("savings")) setCurrentSavings(sp.get("savings") || "9600");
      if (sp.has("add")) setMonthlyContribution(sp.get("add") || "500");
      if (sp.has("hysa")) setHysaApyPct(sp.get("hysa") || "4.6");
      if (sp.has("cur")) setCurrency(sp.get("cur") || "USD");

      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && !window.location.search) {
        const parsed = JSON.parse(saved);
        if (parsed.monthlyExpenses) setMonthlyExpenses(parsed.monthlyExpenses);
        if (parsed.currentSavings) setCurrentSavings(parsed.currentSavings);
        if (parsed.monthlyContribution) setMonthlyContribution(parsed.monthlyContribution);
        if (parsed.hysaApyPct) setHysaApyPct(parsed.hysaApyPct);
        if (parsed.currency) setCurrency(parsed.currency);
        setRememberLocal(true);
      }
    } catch {}
  }, []);

  // Sync to localStorage
  useEffect(() => {
    if (!rememberLocal) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          monthlyExpenses,
          currentSavings,
          monthlyContribution,
          hysaApyPct,
          currency,
        })
      );
    } catch {}
  }, [rememberLocal, monthlyExpenses, currentSavings, monthlyContribution, hysaApyPct, currency]);

  // Apply Preset
  const applyPreset = (preset: EmergencyFundPreset) => {
    setMonthlyExpenses(String(preset.monthlyExpenses));
    setCurrentSavings(String(preset.currentSavings));
    setMonthlyContribution(String(preset.monthlyContribution));
    setHysaApyPct(String(preset.hysaApyPct));
    setCheckingApyPct(String(preset.checkingApyPct));
    setStability(preset.stability);
    setDependents(preset.dependents);
    setHousing(preset.housing);
    setCurrency(preset.currency);
    const rec = recommendTargetMonths(preset.stability, preset.dependents, preset.housing);
    setTargetMonthsInput(String(rec));
  };

  // Calculations
  const expNum = Math.max(1, parseFloat(monthlyExpenses) || 3200);
  const savNum = Math.max(0, parseFloat(currentSavings) || 0);
  const addNum = Math.max(0, parseFloat(monthlyContribution) || 0);
  const hysaNum = Math.max(0, parseFloat(hysaApyPct) || 4.6);

  // Dynamic recommendation
  const recommendedMonths = useMemo(() => {
    return recommendTargetMonths(stability, dependents, housing);
  }, [stability, dependents, housing]);

  const targetMonthsVal = useMemo(() => {
    const custom = parseFloat(targetMonthsInput);
    return isNaN(custom) || custom <= 0 ? recommendedMonths : custom;
  }, [targetMonthsInput, recommendedMonths]);

  // Results
  const runwayResult = useMemo(() => {
    return calculateRunway(savNum, expNum);
  }, [savNum, expNum]);

  const goalResult = useMemo(() => {
    return calculateEmergencyGoal(expNum, targetMonthsVal, savNum, addNum, hysaNum);
  }, [expNum, targetMonthsVal, savNum, addNum, hysaNum]);

  // Formatter helper
  const fmtMoney = (val: number) => {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(val);
  };

  // Status badge styling
  const statusBadge = useMemo(() => {
    const s = runwayResult.status;
    if (s === "critical") return { bg: "bg-red-500/10 text-red-500 border-red-500/20", label: copy.statuses.critical };
    if (s === "vulnerable") return { bg: "bg-amber-500/10 text-amber-500 border-amber-500/20", label: copy.statuses.vulnerable };
    if (s === "healthy") return { bg: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20", label: copy.statuses.healthy };
    if (s === "robust") return { bg: "bg-teal-500/10 text-teal-500 border-teal-500/20", label: copy.statuses.robust };
    return { bg: "bg-sky-500/10 text-sky-500 border-sky-500/20", label: copy.statuses.surplus };
  }, [runwayResult.status, copy.statuses]);

  // Share link
  const shareUrl = useMemo(() => {
    if (typeof window === "undefined") return "";
    const p = new URLSearchParams();
    p.set("expenses", monthlyExpenses);
    p.set("savings", currentSavings);
    p.set("add", monthlyContribution);
    p.set("hysa", hysaApyPct);
    p.set("cur", currency);
    return `${window.location.origin}${window.location.pathname}?${p.toString()}`;
  }, [monthlyExpenses, currentSavings, monthlyContribution, hysaApyPct, currency]);

  const handleReset = () => {
    applyPreset(EMERGENCY_FUND_PRESETS[0]);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
    setRememberLocal(false);
  };

  // Tab options
  const tabOptions: SegmentedOption<EmergencyFundTab>[] = [
    { value: "runway", label: copy.tabs.runway },
    { value: "target", label: copy.tabs.target },
    { value: "hysa", label: copy.tabs.hysa },
    { value: "tiered", label: copy.tabs.tiered },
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
              {EMERGENCY_FUND_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => applyPreset(p)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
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
              onChange={(v) => setTab(v as EmergencyFundTab)}
              ariaLabel="Emergency Fund View Mode"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <NumberField
              id="monthlyExpenses"
              label={copy.labels.monthlyExpenses}
              value={monthlyExpenses}
              onChange={setMonthlyExpenses}
              min={100}
              max={100000}
              step="50"
              prefix={currency}
            />

            <NumberField
              id="currentSavings"
              label={copy.labels.currentSavings}
              value={currentSavings}
              onChange={setCurrentSavings}
              min={0}
              max={1000000}
              step="100"
              prefix={currency}
            />

            <NumberField
              id="monthlyContribution"
              label={copy.labels.monthlyContribution}
              value={monthlyContribution}
              onChange={setMonthlyContribution}
              min={0}
              max={50000}
              step="50"
              prefix={currency}
            />

            {tab === "target" && (
              <>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {copy.labels.incomeStability}
                  </label>
                  <select
                    value={stability}
                    onChange={(e) => setStability(e.target.value as IncomeStability)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <option value="dual_salaried">{copy.stabilityOptions.dual_salaried}</option>
                    <option value="single_salaried">{copy.stabilityOptions.single_salaried}</option>
                    <option value="commission_freelance">{copy.stabilityOptions.commission_freelance}</option>
                    <option value="business_volatile">{copy.stabilityOptions.business_volatile}</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {copy.labels.dependents}
                  </label>
                  <select
                    value={dependents}
                    onChange={(e) => setDependents(e.target.value as DependentsCount)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <option value="none">{copy.dependentOptions.none}</option>
                    <option value="one_two">{copy.dependentOptions.one_two}</option>
                    <option value="three_plus">{copy.dependentOptions.three_plus}</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {copy.labels.housingType}
                  </label>
                  <select
                    value={housing}
                    onChange={(e) => setHousing(e.target.value as HousingType)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <option value="renter">{copy.housingOptions.renter}</option>
                    <option value="homeowner">{copy.housingOptions.homeowner}</option>
                  </select>
                </div>
              </>
            )}

            {(tab === "hysa" || tab === "tiered") && (
              <>
                <NumberField
                  id="hysaApyPct"
                  label={copy.labels.hysaApyPct}
                  value={hysaApyPct}
                  onChange={setHysaApyPct}
                  min={0}
                  max={15}
                  step="0.05"
                  suffix="%"
                />

                <NumberField
                  id="checkingApyPct"
                  label={copy.labels.checkingApyPct}
                  value={checkingApyPct}
                  onChange={setCheckingApyPct}
                  min={0}
                  max={5}
                  step="0.01"
                  suffix="%"
                />

                <NumberField
                  id="taxRatePct"
                  label={copy.labels.taxRatePct}
                  value={taxRatePct}
                  onChange={setTaxRatePct}
                  min={0}
                  max={50}
                  step="1"
                  suffix="%"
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
              label={copy.results.runwayMonths}
              value={`${runwayResult.months} Mo`}
              subtext={`~${runwayResult.days} Days`}
              tone="emerald"
            />
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {copy.results.runwayStatus}
              </div>
              <div className="mt-2">
                <span className={`inline-block rounded-lg border px-3 py-1.5 text-sm font-bold ${statusBadge.bg}`}>
                  {statusBadge.label}
                </span>
              </div>
            </div>
            <ResultCard
              label={copy.results.targetSafetyNet}
              value={fmtMoney(goalResult.targetAmount)}
              subtext={`${targetMonthsVal} Months Coverage`}
              tone="sky"
            />
            <ResultCard
              label={copy.results.timeToGoal}
              value={goalResult.monthsToGoal === 0 ? "Fully Funded" : `${goalResult.monthsToGoal} Months`}
              subtext={goalResult.shortfall > 0 ? `Gap: ${fmtMoney(goalResult.shortfall)}` : "100% of Target"}
              tone="amber"
            />
          </div>

          {/* Subroutes pills */}
          <div className="flex flex-wrap items-center gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
            {EMERGENCY_FUND_SUBROUTES.map((sub) => (
              <Link
                key={sub}
                href={`/${locale}/calculators/emergency-fund/${sub}`}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:border-emerald-500 dark:border-slate-800 dark:bg-[#0d1924] dark:text-slate-300"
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
              className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 dark:border-slate-700"
            />
            <span>{copy.saveLocalLabel}</span>
          </label>
          <span className="italic">{copy.privacyNote}</span>
        </div>
      }
    />
  );
}
