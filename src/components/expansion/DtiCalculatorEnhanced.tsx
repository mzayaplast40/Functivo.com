"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { LocaleCode } from "@/i18n/translations";
import { getExpansionPhase3Bundle } from "@/i18n/expansion/phase3";
import { getLocalizedCalcName } from "@/i18n/calculator-copy";
import { CREATOR_CURRENCIES } from "@/lib/expansion/creatorRates";
import type { SalaryPeriod } from "@/lib/viral/salaryMath";
import {
  DTI_CONFIG_LAST_UPDATED,
  DTI_LENDER_PROFILES,
  DTI_SUBROUTES,
  getDtiLenderProfile,
  type DtiCountryProfileId,
  type DtiSubroutePreset,
  type DtiTab,
} from "@/lib/expansion/dtiConfig";
import {
  calculateDtiAnalysis,
  type DtiDebtCategory,
  type DtiPayoffImpactRow,
} from "@/lib/expansion/dtiMath";
import { CalculatorShell } from "@/components/viral/CalculatorShell";
import { ResultCard } from "@/components/viral/ResultCard";
import { NumberField } from "@/components/viral/NumberField";
import { SegmentedControl, type SegmentedOption } from "@/components/viral/SegmentedControl";
import { DataTable, type DataTableColumn } from "@/components/viral/DataTable";
import { DonutChart } from "@/components/viral/SimpleChart";
import { ShareButton } from "@/components/viral/ShareButton";

interface IncomeRowState {
  id: string;
  role: "primary" | "coborrower" | "other";
  amount: string;
  period: SalaryPeriod;
  enabled: boolean;
}

interface DebtRowState {
  id: string;
  category: Exclude<DtiDebtCategory, "housing">;
  name: string;
  customNamed: boolean;
  monthlyPayment: string;
  balance: string;
  aprPct: string;
  enabled: boolean;
}

interface DtiState {
  tab: DtiTab;
  profileId: DtiCountryProfileId;
  currency: string;
  customFrontCap: string;
  customIdealBack: string;
  customMaxBack: string;
  incomes: IncomeRowState[];
  housingMode: "direct" | "mortgageBuilder";
  directHousingMonthly: string;
  targetHomePrice: string;
  targetDownPayment: string;
  housingEscrowMonthly: string;
  mortgageRatePct: string;
  mortgageTermYears: string;
  debts: DebtRowState[];
  whatIfExtraIncome: string;
  whatIfDebtReduced: string;
  whatIfNewDebt: string;
}

interface GlobalBenchmarkRow {
  profileId: DtiCountryProfileId;
  frontCapPct: number;
  idealBackPct: number;
  maxBackPct: number;
  statusKey: "excellent" | "moderate" | "stretched" | "high";
}

const STORAGE_KEY = "fx-dti-v1";
const INCOME_PERIODS: readonly SalaryPeriod[] = [
  "monthly",
  "yearly",
  "biweekly",
  "semiMonthly",
  "weekly",
  "daily",
  "hourly",
];
const DEBT_CATEGORIES: readonly Exclude<DtiDebtCategory, "housing">[] = [
  "auto",
  "student",
  "creditCard",
  "personal",
  "childSupport",
  "other",
];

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

function buildInitialState(subroute?: DtiSubroutePreset): DtiState {
  const tab: DtiTab = subroute === "max-loan-by-dti" ? "maxloan" : "ratio";
  const housingMode: "direct" | "mortgageBuilder" =
    subroute === "mortgage" ? "mortgageBuilder" : "direct";

  return {
    tab,
    profileId: "us_qm",
    currency: "USD",
    customFrontCap: "28",
    customIdealBack: "36",
    customMaxBack: "43",
    incomes: [
      { id: "inc-1", role: "primary", amount: "7500", period: "monthly", enabled: true },
    ],
    housingMode,
    directHousingMonthly: "1850",
    targetHomePrice: "380000",
    targetDownPayment: "76000",
    housingEscrowMonthly: "420",
    mortgageRatePct: "6.25",
    mortgageTermYears: "30",
    debts: [
      {
        id: "debt-1",
        category: "auto",
        name: "",
        customNamed: false,
        monthlyPayment: "420",
        balance: "14500",
        aprPct: "5.9",
        enabled: true,
      },
      {
        id: "debt-2",
        category: "creditCard",
        name: "",
        customNamed: false,
        monthlyPayment: "180",
        balance: "4500",
        aprPct: "21.9",
        enabled: true,
      },
      {
        id: "debt-3",
        category: "student",
        name: "",
        customNamed: false,
        monthlyPayment: "250",
        balance: "22000",
        aprPct: "5.2",
        enabled: true,
      },
    ],
    whatIfExtraIncome: "0",
    whatIfDebtReduced: "0",
    whatIfNewDebt: "0",
  };
}

interface DtiCalculatorEnhancedProps {
  locale: LocaleCode;
  initialSubroute?: DtiSubroutePreset;
}

export function DtiCalculatorEnhanced({
  locale,
  initialSubroute,
}: DtiCalculatorEnhancedProps) {
  const bundle = getExpansionPhase3Bundle(locale);
  const copy = bundle.dti;
  const isRtl = locale === "ar" || locale === "ur";

  const [state, setState] = useState<DtiState>(() => buildInitialState(initialSubroute));
  const [persistLocal, setPersistLocal] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      let loaded: Partial<DtiState> = {};

      if (params.has("inc") || params.has("hou") || params.has("prof") || params.has("tab")) {
        const maybeTab = params.get("tab");
        if (maybeTab === "ratio" || maybeTab === "maxloan" || maybeTab === "payoff" || maybeTab === "profiles") {
          loaded.tab = maybeTab;
        }
        const prof = params.get("prof") as DtiCountryProfileId | null;
        if (prof && DTI_LENDER_PROFILES.some((p) => p.id === prof)) {
          loaded.profileId = prof;
        }
        const cur = params.get("cur");
        if (cur && (CREATOR_CURRENCIES as readonly string[]).includes(cur)) loaded.currency = cur;
        if (params.get("inc")) {
          loaded.incomes = [
            { id: "inc-1", role: "primary", amount: params.get("inc")!, period: "monthly", enabled: true },
          ];
        }
        if (params.get("hou")) loaded.directHousingMonthly = params.get("hou")!;
        if (params.get("hm") === "mortgageBuilder") loaded.housingMode = "mortgageBuilder";
        if (params.get("rate")) loaded.mortgageRatePct = params.get("rate")!;
        if (params.get("term")) loaded.mortgageTermYears = params.get("term")!;
      } else if (!initialSubroute) {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved) {
          loaded = JSON.parse(saved) as Partial<DtiState>;
          setPersistLocal(true);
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
      if (persistLocal) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } else {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // ignore storage quota errors
    }
  }, [hydrated, persistLocal, state]);

  const update = <K extends keyof DtiState>(key: K, value: DtiState[K]) => {
    setState((prev) => ({ ...prev, [key]: value }));
  };

  const handleProfileChange = (profileId: DtiCountryProfileId) => {
    const profile = getDtiLenderProfile(profileId);
    setState((prev) => ({
      ...prev,
      profileId,
      currency:
        profileId !== "custom" && (CREATOR_CURRENCIES as readonly string[]).includes(profile.defaultCurrency)
          ? profile.defaultCurrency
          : prev.currency,
    }));
  };

  const handleReset = () => {
    setState(buildInitialState(initialSubroute));
    setPersistLocal(false);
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
    url.searchParams.set("prof", state.profileId);
    url.searchParams.set("cur", state.currency);
    url.searchParams.set("inc", String(result.totalGrossMonthlyIncome));
    url.searchParams.set("hou", String(result.housingMonthly));
    url.searchParams.set("hm", state.housingMode);
    url.searchParams.set("rate", state.mortgageRatePct);
    url.searchParams.set("term", state.mortgageTermYears);
    return url.toString();
  };

  const addIncomeRow = () => {
    const nextRole = state.incomes.length === 1 ? "coborrower" : "other";
    update("incomes", [
      ...state.incomes,
      {
        id: `inc-${Date.now()}`,
        role: nextRole,
        amount: "1500",
        period: "monthly",
        enabled: true,
      },
    ]);
  };

  const updateIncomeRow = (id: string, patch: Partial<IncomeRowState>) => {
    update(
      "incomes",
      state.incomes.map((row) => (row.id === id ? { ...row, ...patch } : row))
    );
  };

  const removeIncomeRow = (id: string) => {
    if (state.incomes.length <= 1) return;
    update(
      "incomes",
      state.incomes.filter((row) => row.id !== id)
    );
  };

  const addDebtRow = () => {
    update("debts", [
      ...state.debts,
      {
        id: `debt-${Date.now()}`,
        category: "personal",
        name: "",
        customNamed: false,
        monthlyPayment: "200",
        balance: "5000",
        aprPct: "10",
        enabled: true,
      },
    ]);
  };

  const updateDebtRow = (id: string, patch: Partial<DebtRowState>) => {
    update(
      "debts",
      state.debts.map((row) => (row.id === id ? { ...row, ...patch } : row))
    );
  };

  const removeDebtRow = (id: string) => {
    update(
      "debts",
      state.debts.filter((row) => row.id !== id)
    );
  };

  const resolveDebtLabel = (d: DebtRowState) =>
    d.customNamed && d.name.trim().length > 0 ? d.name : copy.debtCategories[d.category];

  const calcInput = useMemo(
    () => ({
      profileId: state.profileId,
      customFrontEndCapPct: num(state.customFrontCap, 28),
      customIdealBackEndPct: num(state.customIdealBack, 36),
      customMaxBackEndCapPct: num(state.customMaxBack, 43),
      incomes: state.incomes.map((i) => ({
        id: i.id,
        role: i.role,
        amount: num(i.amount, 0),
        period: i.period,
        enabled: i.enabled,
      })),
      housingMode: state.housingMode,
      directHousingMonthly: num(state.directHousingMonthly, 0),
      targetHomePrice: num(state.targetHomePrice, 380000),
      targetDownPaymentAmount: num(state.targetDownPayment, 76000),
      housingEscrowMonthly: num(state.housingEscrowMonthly, 0),
      mortgageRatePct: num(state.mortgageRatePct, 6.25),
      mortgageTermYears: num(state.mortgageTermYears, 30),
      debts: state.debts.map((d) => ({
        id: d.id,
        category: d.category,
        name: d.customNamed && d.name.trim() ? d.name : copy.debtCategories[d.category],
        monthlyPayment: num(d.monthlyPayment, 0),
        balance: num(d.balance, 0),
        aprPct: num(d.aprPct, 0),
        enabled: d.enabled,
      })),
      whatIfExtraIncomeMonthly: num(state.whatIfExtraIncome, 0),
      whatIfDebtReducedMonthly: num(state.whatIfDebtReduced, 0),
      whatIfNewDebtMonthly: num(state.whatIfNewDebt, 0),
    }),
    [state, copy.debtCategories]
  );

  const result = useMemo(() => calculateDtiAnalysis(calcInput), [calcInput]);

  const ratingTone: "emerald" | "sky" | "amber" | "rose" =
    result.ratingTier === "excellent"
      ? "emerald"
      : result.ratingTier === "moderate"
        ? "sky"
        : result.ratingTier === "stretched"
          ? "amber"
          : "rose";

  const benchmarkRows: GlobalBenchmarkRow[] = useMemo(
    () =>
      DTI_LENDER_PROFILES.filter((p) => p.id !== "custom").map((p) => {
        const statusKey: GlobalBenchmarkRow["statusKey"] =
          !result.valid || result.backEndDtiPct > p.stretchedCapPct
            ? "high"
            : result.backEndDtiPct <= p.idealBackEndPct
              ? "excellent"
              : result.backEndDtiPct <= p.maxBackEndCapPct
                ? "moderate"
                : "stretched";
        return {
          profileId: p.id,
          frontCapPct: p.frontEndCapPct,
          idealBackPct: p.idealBackEndPct,
          maxBackPct: p.maxBackEndCapPct,
          statusKey,
        };
      }),
    [result.valid, result.backEndDtiPct]
  );

  const payoffColumns: DataTableColumn<DtiPayoffImpactRow>[] = useMemo(
    () => [
      {
        key: "debt",
        header: copy.labels.debtCol,
        csvValue: (r) => r.name,
        render: (r) => <span className="font-semibold text-slate-900 dark:text-white">{r.name}</span>,
      },
      {
        key: "pmt",
        header: copy.labels.monthlyPaymentCol,
        align: "end",
        sortValue: (r) => r.monthlyPayment,
        csvValue: (r) => r.monthlyPayment.toFixed(0),
        render: (r) => (
          <bdi dir="ltr" className="tabular-nums">
            {fmtCurrency(r.monthlyPayment, state.currency, locale, 0)}
          </bdi>
        ),
      },
      {
        key: "bal",
        header: copy.labels.balanceCol,
        align: "end",
        sortValue: (r) => r.balance,
        csvValue: (r) => r.balance.toFixed(0),
        render: (r) => (
          <bdi dir="ltr" className="tabular-nums">
            {r.balance > 0 ? fmtCurrency(r.balance, state.currency, locale, 0) : "—"}
          </bdi>
        ),
      },
      {
        key: "drop",
        header: copy.labels.dtiDropCol,
        align: "end",
        sortValue: (r) => r.dtiDropPct,
        csvValue: (r) => `-${r.dtiDropPct.toFixed(1)}%`,
        render: (r) => (
          <bdi dir="ltr" className="font-bold text-emerald-700 tabular-nums dark:text-emerald-300">
            -{r.dtiDropPct.toFixed(1)}%
          </bdi>
        ),
      },
      {
        key: "newdti",
        header: copy.labels.newDtiCol,
        align: "end",
        sortValue: (r) => r.newBackEndDtiPct,
        csvValue: (r) => `${r.newBackEndDtiPct.toFixed(1)}%`,
        render: (r) => (
          <bdi dir="ltr" className="tabular-nums">
            {r.newBackEndDtiPct.toFixed(1)}%
          </bdi>
        ),
      },
      {
        key: "unlock",
        header: copy.labels.unlockedLoanCol,
        align: "end",
        sortValue: (r) => r.unlockedLoanPrincipal,
        csvValue: (r) => r.unlockedLoanPrincipal.toFixed(0),
        render: (r) => (
          <bdi dir="ltr" className="font-semibold text-amber-700 tabular-nums dark:text-amber-300">
            +{fmtCurrency(r.unlockedLoanPrincipal, state.currency, locale, 0)}
          </bdi>
        ),
      },
    ],
    [copy.labels, state.currency, locale]
  );

  const profileColumns: DataTableColumn<GlobalBenchmarkRow>[] = useMemo(
    () => [
      {
        key: "profile",
        header: copy.labels.profileCol,
        csvValue: (r) => copy.profiles[r.profileId],
        render: (r) => (
          <span className="font-semibold text-slate-900 dark:text-white">
            {copy.profiles[r.profileId]}
          </span>
        ),
      },
      {
        key: "front",
        header: copy.labels.frontCapCol,
        align: "end",
        csvValue: (r) => `${r.frontCapPct}%`,
        render: (r) => (
          <bdi dir="ltr" className="tabular-nums">
            {r.frontCapPct}%
          </bdi>
        ),
      },
      {
        key: "ideal",
        header: copy.labels.idealBackCol,
        align: "end",
        csvValue: (r) => `${r.idealBackPct}%`,
        render: (r) => (
          <bdi dir="ltr" className="tabular-nums">
            {r.idealBackPct}%
          </bdi>
        ),
      },
      {
        key: "max",
        header: copy.labels.maxCapCol,
        align: "end",
        csvValue: (r) => `${r.maxBackPct}%`,
        render: (r) => (
          <bdi dir="ltr" className="font-bold tabular-nums">
            {r.maxBackPct}%
          </bdi>
        ),
      },
      {
        key: "status",
        header: copy.labels.yourStatusCol,
        csvValue: (r) => copy.ratings[r.statusKey],
        render: (r) => (
          <span
            className={`inline-flex rounded px-2 py-0.5 text-[11px] font-semibold ${
              r.statusKey === "excellent"
                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                : r.statusKey === "moderate"
                  ? "bg-sky-500/15 text-sky-700 dark:text-sky-300"
                  : r.statusKey === "stretched"
                    ? "bg-amber-500/15 text-amber-800 dark:text-amber-300"
                    : "bg-rose-500/15 text-rose-700 dark:text-rose-300"
            }`}
          >
            {copy.ratings[r.statusKey]}
          </span>
        ),
      },
    ],
    [copy.labels, copy.profiles, copy.ratings]
  );

  const tabOptions: SegmentedOption<DtiTab>[] = [
    { value: "ratio", label: copy.tabs.ratio },
    { value: "maxloan", label: copy.tabs.maxloan },
    { value: "payoff", label: copy.tabs.payoff },
    { value: "profiles", label: copy.tabs.profiles },
  ];

  const housingModeOptions: SegmentedOption<"direct" | "mortgageBuilder">[] = [
    { value: "direct", label: copy.housingModes.direct },
    { value: "mortgageBuilder", label: copy.housingModes.mortgageBuilder },
  ];

  const relatedCalculators = useMemo(
    () => [
      {
        slug: "mortgage-amortization",
        label: getLocalizedCalcName("mortgage-amortization", locale, "Mortgage & Extra Payment Amortization"),
      },
      {
        slug: "rent-vs-buy",
        label: getLocalizedCalcName("rent-vs-buy", locale, bundle.rentVsBuy.navName),
      },
      {
        slug: "salary-hourly-converter",
        label: getLocalizedCalcName("salary-hourly-converter", locale, "Salary to Hourly Converter"),
      },
      {
        slug: "debt-payoff-snowball-avalanche",
        label: getLocalizedCalcName(
          "debt-payoff-snowball-avalanche",
          locale,
          "Debt Payoff Calculator (Snowball vs. Avalanche)",
          "حاسبة سداد الديون وبطاقات الائتمان (كرة الثلج مقابل الانهيار)"
        ),
      },
      {
        slug: "student-loan-payoff",
        label: getLocalizedCalcName("student-loan-payoff", locale, bundle.studentLoanPayoff.navName),
      },
    ],
    [locale, bundle.rentVsBuy.navName, bundle.studentLoanPayoff.navName]
  );

  const gaugeScaleMax = Math.max(65, Math.ceil(result.backEndDtiPct + 10));
  const toGaugePct = (val: number) => Math.min(100, Math.max(0, (val / gaugeScaleMax) * 100));

  return (
    <div className="space-y-6">
      <CalculatorShell
        dir={isRtl ? "rtl" : "ltr"}
        badge={copy.badge}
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
            <SegmentedControl<DtiTab>
              options={tabOptions}
              value={state.tab}
              onChange={(v) => update("tab", v)}
              ariaLabel={copy.heading}
              compact
            />

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {copy.labels.lenderProfile}
                </label>
                <select
                  value={state.profileId}
                  onChange={(e) => handleProfileChange(e.target.value as DtiCountryProfileId)}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
                >
                  {DTI_LENDER_PROFILES.map((p) => (
                    <option key={p.id} value={p.id}>
                      {copy.profiles[p.id]}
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

            {state.profileId === "custom" && (
              <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#08111a]/75 sm:grid-cols-3">
                <NumberField
                  id="dti-cust-front"
                  label={copy.labels.customFrontCap}
                  value={state.customFrontCap}
                  onChange={(v) => update("customFrontCap", v)}
                  min={5}
                  max={80}
                  suffix="%"
                />
                <NumberField
                  id="dti-cust-ideal"
                  label={copy.labels.customIdealBack}
                  value={state.customIdealBack}
                  onChange={(v) => update("customIdealBack", v)}
                  min={5}
                  max={85}
                  suffix="%"
                />
                <NumberField
                  id="dti-cust-max"
                  label={copy.labels.customMaxBack}
                  value={state.customMaxBack}
                  onChange={(v) => update("customMaxBack", v)}
                  min={5}
                  max={95}
                  suffix="%"
                />
              </div>
            )}

            {/* Income Section */}
            <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#08111a]/75">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  {copy.labels.incomeSection}
                </span>
                <button
                  type="button"
                  onClick={addIncomeRow}
                  className="rounded-lg border border-amber-500/50 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-800 transition-colors hover:bg-amber-500/20 dark:text-amber-300"
                >
                  {copy.labels.addIncomeBtn}
                </button>
              </div>

              <div className="space-y-2">
                {state.incomes.map((inc, idx) => (
                  <div
                    key={inc.id}
                    className="grid gap-2 rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-[#0d1924]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <select
                        value={inc.role}
                        onChange={(e) =>
                          updateIncomeRow(inc.id, {
                            role: e.target.value as IncomeRowState["role"],
                          })
                        }
                        className="rounded-lg border border-slate-300 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-800 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
                      >
                        <option value="primary">{copy.incomeRoles.primary}</option>
                        <option value="coborrower">{copy.incomeRoles.coborrower}</option>
                        <option value="other">{copy.incomeRoles.other}</option>
                      </select>

                      {state.incomes.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeIncomeRow(inc.id)}
                          className="text-[11px] font-semibold text-rose-600 hover:underline dark:text-rose-400"
                        >
                          {copy.labels.removeBtn}
                        </button>
                      )}
                    </div>

                    <div className="grid gap-2 sm:grid-cols-2">
                      <NumberField
                        id={`dti-inc-${idx}`}
                        label={copy.labels.amountCol}
                        value={inc.amount}
                        onChange={(v) => updateIncomeRow(inc.id, { amount: v })}
                        min={0}
                        prefix={state.currency}
                        error={idx === 0 && !result.valid ? copy.errors.zeroIncome : undefined}
                      />
                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                          {copy.labels.periodCol}
                        </label>
                        <select
                          value={inc.period}
                          onChange={(e) =>
                            updateIncomeRow(inc.id, {
                              period: e.target.value as SalaryPeriod,
                            })
                          }
                          className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
                        >
                          {INCOME_PERIODS.map((p) => (
                            <option key={p} value={p}>
                              {copy.incomePeriods[p]}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Housing Section */}
            <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#08111a]/75">
              <span className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                {copy.labels.housingSection}
              </span>
              <SegmentedControl<"direct" | "mortgageBuilder">
                options={housingModeOptions}
                value={state.housingMode}
                onChange={(v) => update("housingMode", v)}
                ariaLabel={copy.labels.housingMode}
                compact
              />

              {state.housingMode === "direct" ? (
                <NumberField
                  id="dti-direct-hou"
                  label={copy.labels.directHousingMonthly}
                  value={state.directHousingMonthly}
                  onChange={(v) => update("directHousingMonthly", v)}
                  min={0}
                  prefix={state.currency}
                />
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  <NumberField
                    id="dti-home-price"
                    label={copy.labels.targetHomePrice}
                    value={state.targetHomePrice}
                    onChange={(v) => update("targetHomePrice", v)}
                    min={0}
                    prefix={state.currency}
                  />
                  <NumberField
                    id="dti-down-amt"
                    label={copy.labels.targetDownPayment}
                    value={state.targetDownPayment}
                    onChange={(v) => update("targetDownPayment", v)}
                    min={0}
                    prefix={state.currency}
                  />
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-3">
                <NumberField
                  id="dti-escrow"
                  label={copy.labels.housingEscrowMonthly}
                  value={state.housingEscrowMonthly}
                  onChange={(v) => update("housingEscrowMonthly", v)}
                  min={0}
                  prefix={state.currency}
                />
                <NumberField
                  id="dti-rate"
                  label={copy.labels.mortgageRatePct}
                  value={state.mortgageRatePct}
                  onChange={(v) => update("mortgageRatePct", v)}
                  min={0}
                  max={35}
                  step="0.05"
                  suffix="%"
                />
                <NumberField
                  id="dti-term"
                  label={copy.labels.mortgageTermYears}
                  value={state.mortgageTermYears}
                  onChange={(v) => update("mortgageTermYears", v)}
                  min={1}
                  max={40}
                  step="1"
                />
              </div>
            </div>

            {/* Recurring Debts Section */}
            <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#08111a]/75">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  {copy.labels.debtsSection}
                </span>
                <button
                  type="button"
                  onClick={addDebtRow}
                  className="rounded-lg border border-amber-500/50 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-800 transition-colors hover:bg-amber-500/20 dark:text-amber-300"
                >
                  {copy.labels.addDebtBtn}
                </button>
              </div>

              <div className="space-y-2">
                {state.debts.map((debt, idx) => (
                  <div
                    key={debt.id}
                    className="space-y-2 rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-[#0d1924]"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="checkbox"
                        checked={debt.enabled}
                        onChange={(e) => updateDebtRow(debt.id, { enabled: e.target.checked })}
                        aria-label={resolveDebtLabel(debt)}
                        className="h-4 w-4 accent-amber-500"
                      />
                      <select
                        value={debt.category}
                        onChange={(e) =>
                          updateDebtRow(debt.id, {
                            category: e.target.value as DebtRowState["category"],
                          })
                        }
                        className="rounded-lg border border-slate-300 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-800 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
                      >
                        {DEBT_CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {copy.debtCategories[c]}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={debt.customNamed ? debt.name : resolveDebtLabel(debt)}
                        placeholder={copy.labels.debtNamePlaceholder}
                        onChange={(e) =>
                          updateDebtRow(debt.id, {
                            name: e.target.value,
                            customNamed: true,
                          })
                        }
                        className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-900 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
                      />
                      <button
                        type="button"
                        onClick={() => removeDebtRow(debt.id)}
                        className="text-[11px] font-semibold text-rose-600 hover:underline dark:text-rose-400"
                      >
                        {copy.labels.removeBtn}
                      </button>
                    </div>

                    <div className="grid gap-2 sm:grid-cols-3">
                      <NumberField
                        id={`dti-d-pmt-${idx}`}
                        label={copy.labels.monthlyPaymentCol}
                        value={debt.monthlyPayment}
                        onChange={(v) => updateDebtRow(debt.id, { monthlyPayment: v })}
                        min={0}
                        prefix={state.currency}
                      />
                      <NumberField
                        id={`dti-d-bal-${idx}`}
                        label={copy.labels.balanceCol}
                        value={debt.balance}
                        onChange={(v) => updateDebtRow(debt.id, { balance: v })}
                        min={0}
                        prefix={state.currency}
                      />
                      <NumberField
                        id={`dti-d-apr-${idx}`}
                        label={copy.labels.aprCol}
                        value={debt.aprPct}
                        onChange={(v) => updateDebtRow(debt.id, { aprPct: v })}
                        min={0}
                        max={100}
                        step="0.1"
                        suffix="%"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Opt-in local persistence + disclaimers */}
            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs dark:border-slate-800 dark:bg-[#08111a]/75">
              <label className="flex items-center justify-between gap-2 font-semibold text-slate-700 dark:text-slate-200">
                <span>{copy.saveLocalLabel}</span>
                <input
                  type="checkbox"
                  checked={persistLocal}
                  onChange={(e) => setPersistLocal(e.target.checked)}
                  className="h-4 w-4 accent-amber-500"
                />
              </label>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {copy.privacyNote}
              </p>
            </div>

            <p className="rounded-lg border border-amber-300/60 bg-amber-50/70 px-3 py-2 text-[11px] leading-relaxed text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
              {copy.disclaimer} ({copy.lastUpdatedLabel}: <bdi dir="ltr">{DTI_CONFIG_LAST_UPDATED}</bdi>)
            </p>
          </div>
        }
        resultsPanel={
          <div className="space-y-4">
            {!result.valid ? (
              <div
                role="alert"
                className="rounded-xl border border-rose-300 bg-rose-50 p-4 text-sm font-semibold text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-300"
              >
                {copy.errors.zeroIncome}
              </div>
            ) : state.tab === "maxloan" ? (
              <div className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <ResultCard
                    highlight
                    tone="amber"
                    label={copy.labels.maxLoanPrincipal}
                    value={fmtCurrency(result.maxLoanPrincipal, state.currency, locale, 0)}
                    subtext={`${copy.labels.maxMortgagePI}: ${fmtCurrency(
                      result.maxMortgagePIAllowed,
                      state.currency,
                      locale,
                      0
                    )} (${copy.incomePeriods.monthly})`}
                  />
                  <ResultCard
                    tone="emerald"
                    label={copy.labels.estimatedMaxHome}
                    value={fmtCurrency(result.estimatedMaxHomePrice, state.currency, locale, 0)}
                    subtext={`${copy.labels.maxHousingAllowed}: ${fmtCurrency(
                      result.maxTotalHousingAllowed,
                      state.currency,
                      locale,
                      0
                    )} (${copy.incomePeriods.monthly})`}
                  />
                  <ResultCard
                    tone="sky"
                    label={copy.labels.remainingCapacityMax}
                    value={`${fmtCurrency(result.remainingCapacityAtMax, state.currency, locale, 0)} (${copy.incomePeriods.monthly})`}
                    subtext={`${copy.labels.remainingCapacityIdeal}: ${fmtCurrency(
                      result.remainingCapacityAtIdeal,
                      state.currency,
                      locale,
                      0
                    )}`}
                  />
                  <ResultCard
                    label={copy.labels.postDebtIncome}
                    value={`${fmtCurrency(result.postDebtMonthlyIncome, state.currency, locale, 0)} (${copy.incomePeriods.monthly})`}
                    subtext={`${copy.labels.totalMonthlyIncome}: ${fmtCurrency(
                      result.totalGrossMonthlyIncome,
                      state.currency,
                      locale,
                      0
                    )}`}
                  />
                </div>
              </div>
            ) : state.tab === "payoff" ? (
              <DataTable<DtiPayoffImpactRow>
                caption={copy.labels.payoffTableCaption}
                columns={payoffColumns}
                rows={result.payoffImpacts}
                rowKey={(r) => r.id}
                exportLabel={copy.exportCsvLabel}
                exportFilename="functivo-dti-payoff-optimizer.csv"
              />
            ) : state.tab === "profiles" ? (
              <DataTable<GlobalBenchmarkRow>
                caption={copy.labels.profilesTableCaption}
                columns={profileColumns}
                rows={benchmarkRows}
                rowKey={(r) => r.profileId}
                exportLabel={copy.exportCsvLabel}
                exportFilename="functivo-dti-global-benchmarks.csv"
              />
            ) : (
              <>
                <div className="grid gap-3 sm:grid-cols-2">
                  <ResultCard
                    highlight
                    tone={ratingTone}
                    label={copy.labels.backEndDti}
                    value={`${result.backEndDtiPct.toFixed(1)}%`}
                    subtext={copy.ratings[result.ratingTier]}
                  />
                  <ResultCard
                    highlight={initialSubroute === "front-end-dti"}
                    tone={result.frontEndStatus === "within" ? "emerald" : "rose"}
                    label={copy.labels.frontEndDti}
                    value={`${result.frontEndDtiPct.toFixed(1)}%`}
                    subtext={`${copy.frontEndStatuses[result.frontEndStatus]} (≤ ${result.frontEndCapPct}%)`}
                  />
                  <ResultCard
                    label={copy.labels.totalMonthlyIncome}
                    value={fmtCurrency(result.totalGrossMonthlyIncome, state.currency, locale, 0)}
                    subtext={`${copy.labels.totalMonthlyDebt}: ${fmtCurrency(
                      result.totalMonthlyDebt,
                      state.currency,
                      locale,
                      0
                    )} (${copy.incomePeriods.monthly})`}
                  />
                  <ResultCard
                    tone="sky"
                    label={copy.labels.remainingCapacityMax}
                    value={`${fmtCurrency(result.remainingCapacityAtMax, state.currency, locale, 0)} (${copy.incomePeriods.monthly})`}
                    subtext={`${copy.labels.maxLoanPrincipal}: ${fmtCurrency(
                      result.maxLoanPrincipal,
                      state.currency,
                      locale,
                      0
                    )}`}
                  />
                </div>

                {/* DTI Risk Gauge */}
                <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-slate-900 dark:text-white">
                      {copy.labels.gaugeHeading}
                    </span>
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600 dark:text-slate-300">
                      <span>
                        {copy.labels.gaugeIdealMark}: <bdi dir="ltr" className="font-bold">{result.idealBackEndPct}%</bdi>
                      </span>
                      <span>
                        {copy.labels.gaugeMaxMark}: <bdi dir="ltr" className="font-bold">{result.maxBackEndCapPct}%</bdi>
                      </span>
                    </div>
                  </div>

                  <div dir="ltr" className="relative h-4 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div
                      className="absolute inset-y-0 left-0 bg-emerald-500/35"
                      style={{ width: `${toGaugePct(result.idealBackEndPct)}%` }}
                    />
                    <div
                      className="absolute inset-y-0 bg-sky-500/35"
                      style={{
                        left: `${toGaugePct(result.idealBackEndPct)}%`,
                        width: `${Math.max(0, toGaugePct(result.maxBackEndCapPct) - toGaugePct(result.idealBackEndPct))}%`,
                      }}
                    />
                    <div
                      className="absolute inset-y-0 bg-rose-500/30"
                      style={{
                        left: `${toGaugePct(result.maxBackEndCapPct)}%`,
                        right: 0,
                      }}
                    />
                    {/* Markers */}
                    <div
                      className="absolute inset-y-0 w-0.5 bg-emerald-600 dark:bg-emerald-300"
                      style={{ left: `${toGaugePct(result.idealBackEndPct)}%` }}
                    />
                    <div
                      className="absolute inset-y-0 w-0.5 bg-rose-600 dark:bg-rose-300"
                      style={{ left: `${toGaugePct(result.maxBackEndCapPct)}%` }}
                    />
                    {/* Current DTI needle */}
                    <div
                      className="absolute top-0 bottom-0 w-1.5 -translate-x-1/2 rounded-full bg-slate-950 shadow dark:bg-amber-400"
                      style={{ left: `${toGaugePct(result.backEndDtiPct)}%` }}
                    />
                  </div>
                </div>

                <DonutChart
                  segments={[
                    {
                      label: copy.debtCategories.housing,
                      value: result.housingMonthly,
                      displayValue: fmtCurrency(result.housingMonthly, state.currency, locale, 0),
                      color: "#f59e0b",
                    },
                    {
                      label: copy.labels.totalMonthlyDebt,
                      value: result.nonHousingMonthlyDebt,
                      displayValue: fmtCurrency(result.nonHousingMonthlyDebt, state.currency, locale, 0),
                      color: "#ef4444",
                    },
                    {
                      label: copy.labels.postDebtIncome,
                      value: result.postDebtMonthlyIncome,
                      displayValue: fmtCurrency(result.postDebtMonthlyIncome, state.currency, locale, 0),
                      color: "#10b981",
                    },
                  ]}
                  centerLabel={copy.labels.backEndDti}
                  centerValue={`${result.backEndDtiPct.toFixed(1)}%`}
                  ariaLabel={copy.labels.gaugeHeading}
                />

                {/* Live What-If Simulator */}
                <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
                  <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                    {copy.labels.whatIfHeading}
                  </h3>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <NumberField
                      id="dti-wi-inc"
                      label={copy.labels.whatIfExtraIncome}
                      value={state.whatIfExtraIncome}
                      onChange={(v) => update("whatIfExtraIncome", v)}
                      min={0}
                      prefix={state.currency}
                    />
                    <NumberField
                      id="dti-wi-red"
                      label={copy.labels.whatIfDebtReduced}
                      value={state.whatIfDebtReduced}
                      onChange={(v) => update("whatIfDebtReduced", v)}
                      min={0}
                      prefix={state.currency}
                    />
                    <NumberField
                      id="dti-wi-new"
                      label={copy.labels.whatIfNewDebt}
                      value={state.whatIfNewDebt}
                      onChange={(v) => update("whatIfNewDebt", v)}
                      min={0}
                      prefix={state.currency}
                    />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <ResultCard
                      label={copy.labels.whatIfBefore}
                      value={`${result.backEndDtiPct.toFixed(1)}%`}
                    />
                    <ResultCard
                      tone={result.whatIf.dtiChangePct <= 0 ? "emerald" : "rose"}
                      label={copy.labels.whatIfAfter}
                      value={`${result.whatIf.backEndDtiPct.toFixed(1)}%`}
                      subtext={`${result.whatIf.dtiChangePct >= 0 ? "+" : ""}${result.whatIf.dtiChangePct.toFixed(1)}%`}
                    />
                    <ResultCard
                      tone={result.whatIf.loanPowerDelta >= 0 ? "emerald" : "rose"}
                      label={copy.labels.whatIfLoanDelta}
                      value={`${result.whatIf.loanPowerDelta >= 0 ? "+" : ""}${fmtCurrency(
                        result.whatIf.loanPowerDelta,
                        state.currency,
                        locale,
                        0
                      )}`}
                    />
                  </div>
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
                {DTI_SUBROUTES.map((sr) => (
                  <Link
                    key={sr}
                    href={`/${locale}/calculators/debt-to-income/${sr}`}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      initialSubroute === sr
                        ? "border-amber-500 bg-amber-500/15 text-amber-800 dark:text-amber-300"
                        : "border-slate-200 bg-slate-50 text-slate-700 hover:border-amber-400 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-300"
                    }`}
                  >
                    {copy.subroutes[sr].heading}
                  </Link>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                {bundle.relatedHeading}
              </h3>
              <div className="flex flex-wrap gap-2">
                {relatedCalculators.map((rel) => (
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
