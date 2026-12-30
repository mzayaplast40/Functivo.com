"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { LocaleCode } from "@/i18n/translations";
import { getExpansionPhase2Bundle } from "@/i18n/expansion/phase2";
import { CREATOR_CURRENCIES, CREATOR_CURRENCY_RATES } from "@/lib/expansion/creatorRates";
import {
  FREELANCE_CONFIG_LAST_UPDATED,
  FREELANCE_ROLE_PRESETS,
  FREELANCE_SUBROUTES,
  FREELANCE_TAX_PRESETS,
  FREELANCE_TAX_YEAR,
  getRolePreset,
  getTaxPreset,
  type FreelanceCountryPresetId,
  type FreelanceRolePresetId,
  type FreelanceSubroutePreset,
  type FreelanceToolTab,
} from "@/lib/expansion/freelanceConfig";
import {
  buildFreelanceSensitivityMatrix,
  calculateFreelanceRate,
  type HoursDerivationMode,
  type OverheadTiming,
  type RateRoundingMode,
} from "@/lib/expansion/freelanceRateMath";
import { CalculatorShell } from "@/components/viral/CalculatorShell";
import { ResultCard } from "@/components/viral/ResultCard";
import { NumberField } from "@/components/viral/NumberField";
import { SegmentedControl, type SegmentedOption } from "@/components/viral/SegmentedControl";
import { DataTable, type DataTableColumn } from "@/components/viral/DataTable";
import { DonutChart } from "@/components/viral/SimpleChart";
import { ShareButton } from "@/components/viral/ShareButton";

interface FreelanceState {
  tab: FreelanceToolTab;
  currency: string;
  country: FreelanceCountryPresetId;
  role: FreelanceRolePresetId;
  desiredNetAnnual: string;
  overheadAnnual: string;
  benefitsAnnual: string;
  taxRatePct: string;
  profitBufferPct: string;
  overheadTiming: OverheadTiming;
  hoursMode: HoursDerivationMode;
  billableHoursPerWeek: string;
  totalHoursPerWeek: string;
  nonBillablePct: string;
  hoursPerDay: string;
  vacationWeeks: string;
  holidayDays: string;
  sickDays: string;
  roundingMode: RateRoundingMode;
  projectEstimatedHours: string;
  projectContingencyPct: string;
  projectRevisions: string;
  projectHoursPerRevision: string;
  projectRiskMultiplier: string;
  projectValuePremiumPct: string;
  projectDepositPct: string;
  projectActualHours: string;
  targetNetAnnual: string;
  targetBillableHrs: string;
  targetTaxPct: string;
}

const STORAGE_KEY = "fx-freelance-rate-v1";

const DEFAULT_STATE: FreelanceState = {
  tab: "hourly",
  currency: "USD",
  country: "us",
  role: "developer",
  desiredNetAnnual: "85000",
  overheadAnnual: "10000",
  benefitsAnnual: "12000",
  taxRatePct: "30",
  profitBufferPct: "15",
  overheadTiming: "afterGrossUp",
  hoursMode: "directBillable",
  billableHoursPerWeek: "26",
  totalHoursPerWeek: "40",
  nonBillablePct: "35",
  hoursPerDay: "6",
  vacationWeeks: "4",
  holidayDays: "10",
  sickDays: "5",
  roundingMode: "whole",
  projectEstimatedHours: "25",
  projectContingencyPct: "20",
  projectRevisions: "2",
  projectHoursPerRevision: "2",
  projectRiskMultiplier: "1",
  projectValuePremiumPct: "0",
  projectDepositPct: "40",
  projectActualHours: "28",
  targetNetAnnual: "110000",
  targetBillableHrs: "24",
  targetTaxPct: "30",
};

function num(v: string, fallback = 0): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function fmtCurrency(amount: number, currency: string, locale: LocaleCode, maxDigits = 0): string {
  try {
    return new Intl.NumberFormat(locale === "ar" ? "ar-EG" : locale, {
      style: "currency",
      currency,
      maximumFractionDigits: maxDigits,
      minimumFractionDigits: maxDigits === 2 ? 2 : 0,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(maxDigits)}`;
  }
}

function buildInitialState(subroute?: FreelanceSubroutePreset): FreelanceState {
  const base = { ...DEFAULT_STATE };
  if (subroute === "project-rate") {
    base.tab = "project";
  } else if (subroute === "developer" || subroute === "designer") {
    const r = getRolePreset(subroute);
    base.role = subroute;
    base.desiredNetAnnual = String(r.desiredNet);
    base.overheadAnnual = String(r.overhead);
    base.benefitsAnnual = String(r.benefits);
    base.taxRatePct = String(r.taxPct);
    base.billableHoursPerWeek = String(r.billableHoursPerWeek);
    base.profitBufferPct = String(r.profitBufferPct);
  }
  return base;
}

interface FreelanceRateEnhancedProps {
  locale: LocaleCode;
  initialSubroute?: FreelanceSubroutePreset;
}

interface SensitivityRow {
  taxPct: number;
  rates: number[];
}

export function FreelanceRateEnhanced({
  locale,
  initialSubroute,
}: FreelanceRateEnhancedProps) {
  const bundle = getExpansionPhase2Bundle(locale);
  const copy = bundle.freelanceRate;
  const isRtl = locale === "ar" || locale === "ur";

  const [state, setState] = useState<FreelanceState>(() => buildInitialState(initialSubroute));
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      let loaded: Partial<FreelanceState> = {};

      if (params.has("net") || params.has("tax") || params.has("cur") || params.has("tab")) {
        const maybeTab = params.get("tab");
        if (maybeTab === "hourly" || maybeTab === "project" || maybeTab === "sensitivity" || maybeTab === "compare") {
          loaded.tab = maybeTab;
        }
        const cur = params.get("cur");
        if (cur && (CREATOR_CURRENCIES as readonly string[]).includes(cur)) loaded.currency = cur;
        if (params.get("net")) loaded.desiredNetAnnual = params.get("net")!;
        if (params.get("ovh")) loaded.overheadAnnual = params.get("ovh")!;
        if (params.get("ben")) loaded.benefitsAnnual = params.get("ben")!;
        if (params.get("tax")) loaded.taxRatePct = params.get("tax")!;
        if (params.get("buf")) loaded.profitBufferPct = params.get("buf")!;
        if (params.get("bh")) loaded.billableHoursPerWeek = params.get("bh")!;
        if (params.get("vac")) loaded.vacationWeeks = params.get("vac")!;
      } else {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved && !initialSubroute) {
          loaded = JSON.parse(saved) as Partial<FreelanceState>;
        }
      }

      if (Object.keys(loaded).length > 0) {
        setState((prev) => ({ ...prev, ...loaded }));
      }
    } catch {
      // ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, [initialSubroute]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [hydrated, state]);

  const update = <K extends keyof FreelanceState>(key: K, value: FreelanceState[K]) => {
    setState((prev) => ({ ...prev, [key]: value }));
  };

  const applyCountryPreset = (countryId: FreelanceCountryPresetId) => {
    const preset = getTaxPreset(countryId);
    setState((prev) => ({
      ...prev,
      country: countryId,
      taxRatePct: String(preset.combinedTaxPct),
      currency: (CREATOR_CURRENCIES as readonly string[]).includes(preset.defaultCurrency)
        ? preset.defaultCurrency
        : prev.currency,
    }));
  };

  const applyRolePreset = (roleId: FreelanceRolePresetId) => {
    const r = getRolePreset(roleId);
    setState((prev) => ({
      ...prev,
      role: roleId,
      desiredNetAnnual: String(r.desiredNet),
      overheadAnnual: String(r.overhead),
      benefitsAnnual: String(r.benefits),
      taxRatePct: String(r.taxPct),
      billableHoursPerWeek: String(r.billableHoursPerWeek),
      profitBufferPct: String(r.profitBufferPct),
    }));
  };

  const handleReset = () => {
    setState(buildInitialState(initialSubroute));
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const getShareUrl = () => {
    const url = new URL(window.location.href);
    url.search = "";
    url.searchParams.set("tab", state.tab);
    url.searchParams.set("cur", state.currency);
    url.searchParams.set("net", state.desiredNetAnnual);
    url.searchParams.set("ovh", state.overheadAnnual);
    url.searchParams.set("ben", state.benefitsAnnual);
    url.searchParams.set("tax", state.taxRatePct);
    url.searchParams.set("buf", state.profitBufferPct);
    url.searchParams.set("bh", state.billableHoursPerWeek);
    url.searchParams.set("vac", state.vacationWeeks);
    return url.toString();
  };

  const calcInput = useMemo(
    () => ({
      desiredNetAnnual: num(state.desiredNetAnnual),
      overheadAnnual: num(state.overheadAnnual),
      benefitsAnnual: num(state.benefitsAnnual),
      taxRatePct: num(state.taxRatePct),
      profitBufferPct: num(state.profitBufferPct),
      overheadTiming: state.overheadTiming,
      hoursMode: state.hoursMode,
      billableHoursPerWeek: num(state.billableHoursPerWeek, 26),
      totalHoursPerWeek: num(state.totalHoursPerWeek, 40),
      nonBillablePct: num(state.nonBillablePct, 35),
      hoursPerDay: num(state.hoursPerDay, 6),
      vacationWeeks: num(state.vacationWeeks, 4),
      holidayDays: num(state.holidayDays, 10),
      sickDays: num(state.sickDays, 5),
      roundingMode: state.roundingMode,
      projectEstimatedHours: num(state.projectEstimatedHours, 25),
      projectContingencyPct: num(state.projectContingencyPct, 20),
      projectRevisions: num(state.projectRevisions, 2),
      projectHoursPerRevision: num(state.projectHoursPerRevision, 2),
      projectRiskMultiplier: num(state.projectRiskMultiplier, 1),
      projectValuePremiumPct: num(state.projectValuePremiumPct, 0),
      projectDepositPct: num(state.projectDepositPct, 40),
      projectActualHours: num(state.projectActualHours, 28),
    }),
    [state]
  );

  const result = useMemo(() => calculateFreelanceRate(calcInput), [calcInput]);
  const targetResult = useMemo(
    () =>
      calculateFreelanceRate({
        ...calcInput,
        desiredNetAnnual: num(state.targetNetAnnual),
        billableHoursPerWeek: num(state.targetBillableHrs, 24),
        taxRatePct: num(state.targetTaxPct, 30),
        hoursMode: "directBillable",
      }),
    [calcInput, state.targetNetAnnual, state.targetBillableHrs, state.targetTaxPct]
  );

  const sensitivityMatrix = useMemo(
    () => buildFreelanceSensitivityMatrix(calcInput),
    [calcInput]
  );

  const sensitivityRows: SensitivityRow[] = useMemo(
    () =>
      sensitivityMatrix.taxRows.map((taxPct, idx) => ({
        taxPct,
        rates: sensitivityMatrix.rates[idx] ?? [],
      })),
    [sensitivityMatrix]
  );

  const sensitivityColumns: DataTableColumn<SensitivityRow>[] = useMemo(
    () => [
      {
        key: "tax",
        header: copy.labels.taxRowLabel,
        csvValue: (row) => `${row.taxPct}%`,
        render: (row) => (
          <bdi dir="ltr" className="font-bold text-slate-900 dark:text-white">
            {row.taxPct}%
          </bdi>
        ),
      },
      ...sensitivityMatrix.hoursColumns.map((hrs, colIdx) => ({
        key: `h${hrs}`,
        header: `${hrs}h`,
        align: "end" as const,
        csvValue: (row: SensitivityRow) => (row.rates[colIdx] ?? 0).toFixed(2),
        render: (row: SensitivityRow) => (
          <bdi dir="ltr" className="tabular-nums">
            {fmtCurrency(row.rates[colIdx] ?? 0, state.currency, locale, 0)}
          </bdi>
        ),
      })),
    ],
    [copy.labels.taxRowLabel, sensitivityMatrix.hoursColumns, state.currency, locale]
  );

  const tabOptions: SegmentedOption<FreelanceToolTab>[] = [
    { value: "hourly", label: copy.tabs.hourly },
    { value: "project", label: copy.tabs.project },
    { value: "sensitivity", label: copy.tabs.sensitivity },
    { value: "compare", label: copy.tabs.compare },
  ];

  const hoursModeOptions: SegmentedOption<HoursDerivationMode>[] = [
    { value: "directBillable", label: copy.hoursModes.directBillable },
    { value: "nonBillablePct", label: copy.hoursModes.nonBillablePct },
  ];

  const timingOptions: SegmentedOption<OverheadTiming>[] = [
    { value: "afterGrossUp", label: copy.overheadTimings.afterGrossUp },
    { value: "beforeGrossUp", label: copy.overheadTimings.beforeGrossUp },
  ];

  const roundingOptions: SegmentedOption<RateRoundingMode>[] = [
    { value: "none", label: copy.roundingModes.none },
    { value: "whole", label: copy.roundingModes.whole },
    { value: "five", label: copy.roundingModes.five },
  ];

  const activeRole = getRolePreset(state.role);
  const fxRate = CREATOR_CURRENCY_RATES[state.currency] ?? 1;

  const profitTone: "emerald" | "amber" | "rose" =
    result.projectProfitability === "aboveTarget"
      ? "emerald"
      : result.projectProfitability === "onTarget"
      ? "amber"
      : "rose";

  return (
    <div className="space-y-6">
      <CalculatorShell
        dir={isRtl ? "rtl" : "ltr"}
        badge={`${copy.badge} · ${copy.taxYearLabel} ${FREELANCE_TAX_YEAR}`}
        title={copy.heading}
        subtitle={copy.subtitle}
        actions={
          <>
            <button
              type="button"
              onClick={handleReset}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
            >
              {copy.resetLabel}
            </button>
            <ShareButton
              label={copy.shareLabel}
              copiedLabel={copy.copiedLabel}
              shareTitle={copy.heading}
              getShareUrl={getShareUrl}
            />
          </>
        }
        inputsPanel={
          <div className="space-y-4">
            <SegmentedControl<FreelanceToolTab>
              options={tabOptions}
              value={state.tab}
              onChange={(val) => update("tab", val)}
              ariaLabel={copy.heading}
              compact
            />

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {copy.labels.countryTaxPreset}
                </label>
                <select
                  value={state.country}
                  onChange={(e) => applyCountryPreset(e.target.value as FreelanceCountryPresetId)}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
                >
                  {FREELANCE_TAX_PRESETS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {copy.countries[p.id]} ({p.combinedTaxPct}%)
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {copy.labels.currency}
                </label>
                <select
                  value={state.currency}
                  onChange={(e) => update("currency", e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
                >
                  {CREATOR_CURRENCIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                {copy.labels.rolePreset}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {FREELANCE_ROLE_PRESETS.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => applyRolePreset(r.id)}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      state.role === r.id
                        ? "border-amber-500 bg-amber-500/15 text-amber-800 dark:border-amber-400 dark:text-amber-300"
                        : "border-slate-300 bg-white text-slate-600 hover:border-amber-400 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-300"
                    }`}
                  >
                    {copy.roles[r.id]}
                  </button>
                ))}
              </div>
            </div>

            {state.tab === "project" ? (
              <div className="grid gap-3 sm:grid-cols-2">
                <NumberField
                  id="fr-proj-hrs"
                  label={copy.labels.projectEstimatedHours}
                  value={state.projectEstimatedHours}
                  onChange={(v) => update("projectEstimatedHours", v)}
                  min={1}
                />
                <NumberField
                  id="fr-proj-cont"
                  label={copy.labels.projectContingencyPct}
                  value={state.projectContingencyPct}
                  onChange={(v) => update("projectContingencyPct", v)}
                  min={0}
                  max={200}
                  suffix="%"
                />
                <NumberField
                  id="fr-proj-rev"
                  label={copy.labels.projectRevisions}
                  value={state.projectRevisions}
                  onChange={(v) => update("projectRevisions", v)}
                  min={0}
                  max={50}
                />
                <NumberField
                  id="fr-proj-rev-h"
                  label={copy.labels.projectHoursPerRevision}
                  value={state.projectHoursPerRevision}
                  onChange={(v) => update("projectHoursPerRevision", v)}
                  min={0}
                />
                <NumberField
                  id="fr-proj-risk"
                  label={copy.labels.projectRiskMultiplier}
                  value={state.projectRiskMultiplier}
                  onChange={(v) => update("projectRiskMultiplier", v)}
                  min={0.5}
                  max={5}
                  step="0.1"
                  suffix="×"
                />
                <NumberField
                  id="fr-proj-val"
                  label={copy.labels.projectValuePremiumPct}
                  value={state.projectValuePremiumPct}
                  onChange={(v) => update("projectValuePremiumPct", v)}
                  min={0}
                  max={300}
                  suffix="%"
                />
                <NumberField
                  id="fr-proj-dep"
                  label={copy.labels.projectDepositPct}
                  value={state.projectDepositPct}
                  onChange={(v) => update("projectDepositPct", v)}
                  min={0}
                  max={100}
                  suffix="%"
                />
                <NumberField
                  id="fr-proj-act"
                  label={copy.labels.projectActualHours}
                  value={state.projectActualHours}
                  onChange={(v) => update("projectActualHours", v)}
                  min={0.5}
                />
              </div>
            ) : state.tab === "compare" ? (
              <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/75">
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  {copy.labels.targetScenario}
                </p>
                <NumberField
                  id="fr-tgt-net"
                  label={copy.labels.targetNetAnnual}
                  value={state.targetNetAnnual}
                  onChange={(v) => update("targetNetAnnual", v)}
                  min={0}
                />
                <NumberField
                  id="fr-tgt-bh"
                  label={copy.labels.targetBillableHrs}
                  value={state.targetBillableHrs}
                  onChange={(v) => update("targetBillableHrs", v)}
                  min={1}
                  max={80}
                />
                <NumberField
                  id="fr-tgt-tax"
                  label={copy.labels.targetTaxPct}
                  value={state.targetTaxPct}
                  onChange={(v) => update("targetTaxPct", v)}
                  min={0}
                  max={70}
                  suffix="%"
                />
              </div>
            ) : (
              <div className="space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <NumberField
                    id="fr-net"
                    label={copy.labels.desiredNetAnnual}
                    value={state.desiredNetAnnual}
                    onChange={(v) => update("desiredNetAnnual", v)}
                    min={0}
                  />
                  <NumberField
                    id="fr-ovh"
                    label={copy.labels.overheadAnnual}
                    value={state.overheadAnnual}
                    onChange={(v) => update("overheadAnnual", v)}
                    min={0}
                  />
                  <NumberField
                    id="fr-ben"
                    label={copy.labels.benefitsAnnual}
                    value={state.benefitsAnnual}
                    onChange={(v) => update("benefitsAnnual", v)}
                    min={0}
                  />
                  <NumberField
                    id="fr-tax"
                    label={copy.labels.taxRatePct}
                    value={state.taxRatePct}
                    onChange={(v) => update("taxRatePct", v)}
                    min={0}
                    max={70}
                    suffix="%"
                  />
                  <NumberField
                    id="fr-buf"
                    label={copy.labels.profitBufferPct}
                    value={state.profitBufferPct}
                    onChange={(v) => update("profitBufferPct", v)}
                    min={0}
                    max={100}
                    suffix="%"
                  />
                  <NumberField
                    id="fr-hday"
                    label={copy.labels.hoursPerDay}
                    value={state.hoursPerDay}
                    onChange={(v) => update("hoursPerDay", v)}
                    min={1}
                    max={16}
                  />
                </div>

                <div className="space-y-1.5">
                  <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {copy.labels.hoursMode}
                  </span>
                  <SegmentedControl<HoursDerivationMode>
                    options={hoursModeOptions}
                    value={state.hoursMode}
                    onChange={(val) => update("hoursMode", val)}
                    ariaLabel={copy.labels.hoursMode}
                    compact
                  />
                </div>

                {state.hoursMode === "directBillable" ? (
                  <NumberField
                    id="fr-bh"
                    label={copy.labels.billableHoursPerWeek}
                    value={state.billableHoursPerWeek}
                    onChange={(v) => update("billableHoursPerWeek", v)}
                    min={1}
                    max={80}
                  />
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <NumberField
                      id="fr-th"
                      label={copy.labels.totalHoursPerWeek}
                      value={state.totalHoursPerWeek}
                      onChange={(v) => update("totalHoursPerWeek", v)}
                      min={1}
                      max={80}
                    />
                    <NumberField
                      id="fr-nb"
                      label={copy.labels.nonBillablePct}
                      value={state.nonBillablePct}
                      onChange={(v) => update("nonBillablePct", v)}
                      min={0}
                      max={85}
                      suffix="%"
                    />
                  </div>
                )}

                <div className="grid gap-3 sm:grid-cols-3">
                  <NumberField
                    id="fr-vac"
                    label={copy.labels.vacationWeeks}
                    value={state.vacationWeeks}
                    onChange={(v) => update("vacationWeeks", v)}
                    min={0}
                    max={26}
                  />
                  <NumberField
                    id="fr-hol"
                    label={copy.labels.holidayDays}
                    value={state.holidayDays}
                    onChange={(v) => update("holidayDays", v)}
                    min={0}
                    max={30}
                  />
                  <NumberField
                    id="fr-sick"
                    label={copy.labels.sickDays}
                    value={state.sickDays}
                    onChange={(v) => update("sickDays", v)}
                    min={0}
                    max={30}
                  />
                </div>

                <div className="space-y-1.5">
                  <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {copy.labels.overheadTiming}
                  </span>
                  <SegmentedControl<OverheadTiming>
                    options={timingOptions}
                    value={state.overheadTiming}
                    onChange={(val) => update("overheadTiming", val)}
                    ariaLabel={copy.labels.overheadTiming}
                    compact
                  />
                </div>

                <div className="space-y-1.5">
                  <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {copy.labels.roundingMode}
                  </span>
                  <SegmentedControl<RateRoundingMode>
                    options={roundingOptions}
                    value={state.roundingMode}
                    onChange={(val) => update("roundingMode", val)}
                    ariaLabel={copy.labels.roundingMode}
                    compact
                  />
                </div>
              </div>
            )}

            <p className="rounded-lg border border-amber-300/60 bg-amber-50/70 px-3 py-2 text-[11px] leading-relaxed text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
              {copy.disclaimer} ({copy.lastUpdatedLabel}: <bdi dir="ltr">{FREELANCE_CONFIG_LAST_UPDATED}</bdi>)
            </p>
          </div>
        }
        resultsPanel={
          <div className="space-y-4">
            {state.tab === "project" ? (
              <>
                <div className="grid gap-3 sm:grid-cols-2">
                  <ResultCard
                    highlight
                    label={copy.labels.projectFixedFee}
                    value={fmtCurrency(result.projectFixedFee, state.currency, locale, 0)}
                    subtext={`${result.totalProjectHours.toFixed(1)} hrs × ${fmtCurrency(result.hourlyRate, state.currency, locale, 2)}/hr`}
                  />
                  <ResultCard
                    tone={profitTone}
                    label={copy.labels.effectiveHourlyRate}
                    value={`${fmtCurrency(result.effectiveHourlyRate, state.currency, locale, 2)}/h`}
                    subtext={copy.profitability[result.projectProfitability]}
                  />
                  <ResultCard
                    label={copy.labels.projectDepositAmount}
                    value={fmtCurrency(result.projectDepositAmount, state.currency, locale, 0)}
                    subtext={`${state.projectDepositPct}%`}
                  />
                  <ResultCard
                    label={copy.labels.projectFinalBalance}
                    value={fmtCurrency(result.projectFinalBalance, state.currency, locale, 0)}
                  />
                </div>
              </>
            ) : state.tab === "sensitivity" ? (
              <div className="space-y-3">
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {copy.labels.sensitivityHint}
                </p>
                <DataTable<SensitivityRow>
                  caption={copy.labels.sensitivityHeading}
                  columns={sensitivityColumns}
                  rows={sensitivityRows}
                  rowKey={(row) => String(row.taxPct)}
                  exportLabel={copy.exportCsvLabel}
                  exportFilename="functivo-freelance-sensitivity.csv"
                />
              </div>
            ) : state.tab === "compare" ? (
              <div className="grid gap-3 sm:grid-cols-3">
                <ResultCard
                  label={copy.labels.currentScenario}
                  value={`${fmtCurrency(result.hourlyRate, state.currency, locale, 0)}/h`}
                  subtext={`${fmtCurrency(result.requiredRevenue, state.currency, locale, 0)} / yr`}
                />
                <ResultCard
                  highlight
                  label={copy.labels.targetScenario}
                  value={`${fmtCurrency(targetResult.hourlyRate, state.currency, locale, 0)}/h`}
                  subtext={`${fmtCurrency(targetResult.requiredRevenue, state.currency, locale, 0)} / yr`}
                />
                <ResultCard
                  tone={targetResult.hourlyRate >= result.hourlyRate ? "emerald" : "sky"}
                  label={copy.labels.deltaLabel}
                  value={`${targetResult.hourlyRate - result.hourlyRate >= 0 ? "+" : ""}${fmtCurrency(
                    targetResult.hourlyRate - result.hourlyRate,
                    state.currency,
                    locale,
                    0
                  )}/h`}
                  subtext={`${fmtCurrency(targetResult.requiredRevenue - result.requiredRevenue, state.currency, locale, 0)} / yr`}
                />
              </div>
            ) : (
              <>
                <div className="grid gap-3 sm:grid-cols-2">
                  <ResultCard
                    highlight
                    label={copy.labels.hourlyRate}
                    value={`${fmtCurrency(result.hourlyRate, state.currency, locale, 2)}/h`}
                    subtext={`${copy.labels.rawHourlyRate}: ${fmtCurrency(result.rawHourlyRate, state.currency, locale, 2)}`}
                  />
                  <ResultCard
                    tone="sky"
                    label={copy.labels.dayRate}
                    value={fmtCurrency(result.dayRate, state.currency, locale, 0)}
                    subtext={`${state.hoursPerDay} hrs/day`}
                  />
                  <ResultCard
                    label={copy.labels.monthlyRetainer}
                    value={fmtCurrency(result.monthlyRetainer, state.currency, locale, 0)}
                    subtext={`${Math.round(result.annualBillableHours / 12)} hrs/mo`}
                  />
                  <ResultCard
                    label={copy.labels.requiredRevenue}
                    value={fmtCurrency(result.requiredRevenue, state.currency, locale, 0)}
                    subtext={`${result.workingWeeks.toFixed(1)} wk · ${Math.round(result.annualBillableHours)} hrs/yr`}
                  />
                  <ResultCard
                    label={copy.labels.equivalentSalaryGross}
                    value={fmtCurrency(result.equivalentEmployeeAnnualGross, state.currency, locale, 0)}
                    subtext={`${copy.labels.equivalentSalaryNet}: ${fmtCurrency(result.equivalentEmployeeNetEst, state.currency, locale, 0)}`}
                  />
                  <ResultCard
                    label={copy.labels.overheadTimingDiff}
                    value={fmtCurrency(Math.abs(result.overheadTimingDifference), state.currency, locale, 0)}
                    subtext={`${copy.labels.monthlyRevenue}: ${fmtCurrency(result.monthlyRevenue, state.currency, locale, 0)}`}
                  />
                </div>

                <DonutChart
                  segments={[
                    {
                      label: copy.labels.netIncomeSeg,
                      value: result.allocation.netIncome,
                      displayValue: fmtCurrency(result.allocation.netIncome, state.currency, locale, 0),
                      color: "#10b981",
                    },
                    {
                      label: copy.labels.taxesSeg,
                      value: result.allocation.taxes,
                      displayValue: fmtCurrency(result.allocation.taxes, state.currency, locale, 0),
                      color: "#f59e0b",
                    },
                    {
                      label: copy.labels.overheadSeg,
                      value: result.allocation.overhead,
                      displayValue: fmtCurrency(result.allocation.overhead, state.currency, locale, 0),
                      color: "#0ea5e9",
                    },
                    {
                      label: copy.labels.benefitsSeg,
                      value: result.allocation.benefits,
                      displayValue: fmtCurrency(result.allocation.benefits, state.currency, locale, 0),
                      color: "#6366f1",
                    },
                    {
                      label: copy.labels.bufferSeg,
                      value: result.allocation.profitBuffer,
                      displayValue: fmtCurrency(result.allocation.profitBuffer, state.currency, locale, 0),
                      color: "#ec4899",
                    },
                  ]}
                  centerLabel={copy.labels.requiredRevenue}
                  centerValue={fmtCurrency(result.requiredRevenue, state.currency, locale, 0)}
                  ariaLabel={copy.labels.allocationChartTitle}
                />

                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs dark:border-slate-800 dark:bg-[#08111a]/75">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {copy.labels.marketRangeHeading} — {copy.roles[state.role]}
                    </span>
                    <bdi dir="ltr" className="font-bold text-amber-700 tabular-nums dark:text-amber-300">
                      {fmtCurrency(activeRole.marketLowUsd * fxRate, state.currency, locale, 0)} –{" "}
                      {fmtCurrency(activeRole.marketMidUsd * fxRate, state.currency, locale, 0)} –{" "}
                      {fmtCurrency(activeRole.marketHighUsd * fxRate, state.currency, locale, 0)}
                    </bdi>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    {copy.marketHintDisclaimer}
                  </p>
                </div>
              </>
            )}
          </div>
        }
        footerSlot={
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                {copy.labels.subroutesHeading}
              </h3>
              <div className="flex flex-wrap gap-2">
                {FREELANCE_SUBROUTES.map((sr) => (
                  <Link
                    key={sr}
                    href={`/${locale}/calculators/freelance-rate/${sr}`}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      initialSubroute === sr
                        ? "border-amber-500 bg-amber-500/15 text-amber-800 dark:text-amber-300"
                        : "border-slate-200 bg-slate-50 text-slate-700 hover:border-amber-400 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-300"
                    }`}
                  >
                    {copy.subroutes[sr].h1}
                  </Link>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                {bundle.relatedHeading}
              </h3>
              <div className="flex flex-wrap gap-2">
                {[
                  { slug: "salary-hourly-converter", label: "Salary ↔ Hourly" },
                  { slug: "global-vat-gst", label: "VAT / GST" },
                  { slug: "currency-converter", label: "Currency Converter" },
                  { slug: "margin-breakeven", label: "Profit Margin" },
                ].map((rel) => (
                  <Link
                    key={rel.slug}
                    href={`/${locale}/calculators/${rel.slug}`}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-300 dark:hover:border-amber-400 dark:hover:text-amber-300"
                  >
                    {rel.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        }
      />
    </div>
  );
}
