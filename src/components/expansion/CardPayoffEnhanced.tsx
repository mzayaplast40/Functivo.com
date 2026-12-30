"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { LocaleCode } from "@/i18n/translations";
import { getExpansionPhase4Bundle } from "@/i18n/expansion/phase4";
import { getLocalizedCalcName } from "@/i18n/calculator-copy";
import { CREATOR_CURRENCIES } from "@/lib/expansion/creatorRates";
import {
  CARD_PAYOFF_CONFIG_LAST_UPDATED,
  CARD_PAYOFF_PRESETS,
  CARD_PAYOFF_SUBROUTES,
  type CardPayoffPreset,
  type CardPayoffSubroutePreset,
  type CardPayoffTab,
} from "@/lib/expansion/cardPayoffConfig";
import {
  calculatePaymentForTargetMonths,
  compareMultiDebtStrategies,
  comparePlannedVsMinimum,
  simulateBalanceTransfer,
  simulateSingleCardFixedPayoff,
  type InterestCompoundingMode,
  type MinPaymentFormula,
  type MonthlySchedulePoint,
  type MultiDebtItemInput,
  type MultiDebtStrategy,
  type MultiDebtStrategyResult,
} from "@/lib/expansion/cardPayoffMath";
import { CalculatorShell } from "@/components/viral/CalculatorShell";
import { ResultCard } from "@/components/viral/ResultCard";
import { NumberField } from "@/components/viral/NumberField";
import { SegmentedControl, type SegmentedOption } from "@/components/viral/SegmentedControl";
import { DataTable, type DataTableColumn } from "@/components/viral/DataTable";
import { DonutChart } from "@/components/viral/SimpleChart";
import { ShareButton } from "@/components/viral/ShareButton";

interface DebtRowState {
  id: string;
  name: string;
  balance: string;
  aprPct: string;
  minPayment: string;
}

interface CardPayoffState {
  tab: CardPayoffTab;
  currency: string;
  compoundingMode: InterestCompoundingMode;
  balance: string;
  aprPct: string;
  monthlyPayment: string;
  extraMonthly: string;
  lumpSumAmount: string;
  lumpSumMonth: string;
  useTargetMonths: boolean;
  targetMonths: string;
  minPct: string;
  minFloor: string;
  minFormula: MinPaymentFormula;
  strategy: MultiDebtStrategy;
  rolloverEnabled: boolean;
  multiExtraMonthly: string;
  debts: DebtRowState[];
  transferFeePct: string;
  promoMonths: string;
  promoAprPct: string;
  postPromoAprPct: string;
}

interface StrategyCompareRow {
  key: string;
  label: string;
  months: number;
  interest: number;
  totalPaid: number;
  savedVsMin: number;
}

const STORAGE_KEY = "fx-card-payoff-v1";
const MAX_DEBTS = 15;

function num(v: string, fallback = 0): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function fmtCurrency(amount: number, currency: string, locale: LocaleCode, decimals = 2): string {
  if (!Number.isFinite(amount)) return "∞";
  try {
    return new Intl.NumberFormat(locale === "ar" ? "ar-EG" : locale, {
      style: "currency",
      currency,
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(decimals)}`;
  }
}

function defaultDebts(): DebtRowState[] {
  return [
    { id: "c1", name: "Card A (Rewards)", balance: "3200", aprPct: "24.99", minPayment: "85" },
    { id: "c2", name: "Card B (Store)", balance: "1100", aprPct: "27.99", minPayment: "45" },
    { id: "c3", name: "Card C (Bank)", balance: "2200", aprPct: "16.90", minPayment: "60" },
  ];
}

function buildInitialState(subroute?: CardPayoffSubroutePreset): CardPayoffState {
  const tab: CardPayoffTab =
    subroute === "snowball" || subroute === "avalanche"
      ? "multi"
      : subroute === "minimum-payment"
        ? "minimum"
        : subroute === "balance-transfer"
          ? "transfer"
          : "single";

  const strategy: MultiDebtStrategy = subroute === "snowball" ? "snowball" : "avalanche";

  return {
    tab,
    currency: "USD",
    compoundingMode: "monthly",
    balance: "5000",
    aprPct: "21.99",
    monthlyPayment: "200",
    extraMonthly: "0",
    lumpSumAmount: "0",
    lumpSumMonth: "1",
    useTargetMonths: false,
    targetMonths: "24",
    minPct: "2",
    minFloor: "25",
    minFormula: "pctOrFloor",
    strategy,
    rolloverEnabled: true,
    multiExtraMonthly: "150",
    debts: defaultDebts(),
    transferFeePct: "3",
    promoMonths: "18",
    promoAprPct: "0",
    postPromoAprPct: "22.99",
  };
}

interface CardPayoffEnhancedProps {
  locale: LocaleCode;
  initialSubroute?: CardPayoffSubroutePreset;
}

export function CardPayoffEnhanced({ locale, initialSubroute }: CardPayoffEnhancedProps) {
  const bundle = getExpansionPhase4Bundle(locale);
  const copy = bundle.cardPayoff;
  const isRtl = locale === "ar" || locale === "ur";

  const [state, setState] = useState<CardPayoffState>(() => buildInitialState(initialSubroute));
  const [persistLocal, setPersistLocal] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      let loaded: Partial<CardPayoffState> = {};

      if (params.has("bal") || params.has("apr") || params.has("pay") || params.has("tab")) {
        const tb = params.get("tab");
        if (tb === "single" || tb === "multi" || tb === "transfer" || tb === "minimum") {
          loaded.tab = tb;
        }
        const cur = params.get("cur");
        if (cur && (CREATOR_CURRENCIES as readonly string[]).includes(cur)) loaded.currency = cur;
        if (params.get("bal")) loaded.balance = params.get("bal")!;
        if (params.get("apr")) loaded.aprPct = params.get("apr")!;
        if (params.get("pay")) loaded.monthlyPayment = params.get("pay")!;
        if (params.get("ext")) loaded.extraMonthly = params.get("ext")!;
        const st = params.get("st");
        if (st === "avalanche" || st === "snowball" || st === "custom") loaded.strategy = st;
        const cmp = params.get("cmp");
        if (cmp === "monthly" || cmp === "dailyAdb") loaded.compoundingMode = cmp;
      } else if (!initialSubroute) {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved) {
          loaded = JSON.parse(saved) as Partial<CardPayoffState>;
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
      // ignore storage errors
    }
  }, [hydrated, persistLocal, state]);

  const update = <K extends keyof CardPayoffState>(key: K, value: CardPayoffState[K]) => {
    setState((prev) => ({ ...prev, [key]: value }));
  };

  const applyPreset = (preset: CardPayoffPreset) => {
    setState((prev) => ({
      ...prev,
      currency: preset.currency,
      balance: String(preset.balance),
      aprPct: String(preset.aprPct),
      monthlyPayment: String(preset.monthlyPayment),
      minPct: String(preset.minPct),
      minFloor: String(preset.minFloor),
      useTargetMonths: false,
      tab:
        preset.id === "three_card_mix"
          ? "multi"
          : preset.id === "promo_transfer"
            ? "transfer"
            : "single",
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
    url.searchParams.set("tab", state.tab);
    url.searchParams.set("cur", state.currency);
    url.searchParams.set("bal", state.balance);
    url.searchParams.set("apr", state.aprPct);
    url.searchParams.set("pay", state.monthlyPayment);
    url.searchParams.set("st", state.strategy);
    url.searchParams.set("cmp", state.compoundingMode);
    return url.toString();
  };

  const solvedTargetPayment = useMemo(() => {
    return calculatePaymentForTargetMonths(
      Math.max(0, num(state.balance, 0)),
      Math.max(0, num(state.aprPct, 0)),
      Math.max(1, Math.round(num(state.targetMonths, 24)))
    );
  }, [state.balance, state.aprPct, state.targetMonths]);

  const effectivePlannedPayment = state.useTargetMonths
    ? solvedTargetPayment
    : Math.max(0, num(state.monthlyPayment, 0));

  const singleResult = useMemo(() => {
    return simulateSingleCardFixedPayoff({
      balance: Math.max(0, num(state.balance, 0)),
      aprPct: Math.max(0, num(state.aprPct, 0)),
      monthlyPayment: effectivePlannedPayment,
      extraMonthly: state.useTargetMonths ? 0 : Math.max(0, num(state.extraMonthly, 0)),
      lumpSumAmount: Math.max(0, num(state.lumpSumAmount, 0)),
      lumpSumMonth: Math.max(1, Math.round(num(state.lumpSumMonth, 1))),
      compoundingMode: state.compoundingMode,
    });
  }, [
    state.balance,
    state.aprPct,
    effectivePlannedPayment,
    state.useTargetMonths,
    state.extraMonthly,
    state.lumpSumAmount,
    state.lumpSumMonth,
    state.compoundingMode,
  ]);

  const minimumComparison = useMemo(() => {
    return comparePlannedVsMinimum({
      balance: Math.max(0, num(state.balance, 0)),
      aprPct: Math.max(0, num(state.aprPct, 0)),
      monthlyPayment: effectivePlannedPayment,
      extraMonthly: state.useTargetMonths ? 0 : Math.max(0, num(state.extraMonthly, 0)),
      minPct: Math.max(0.5, num(state.minPct, 2)),
      minFloor: Math.max(1, num(state.minFloor, 25)),
      minFormula: state.minFormula,
      compoundingMode: state.compoundingMode,
    });
  }, [
    state.balance,
    state.aprPct,
    effectivePlannedPayment,
    state.useTargetMonths,
    state.extraMonthly,
    state.minPct,
    state.minFloor,
    state.minFormula,
    state.compoundingMode,
  ]);

  const multiResult = useMemo(() => {
    const items: MultiDebtItemInput[] = state.debts.map((d, idx) => ({
      id: d.id,
      name: d.name.trim() || `Card ${idx + 1}`,
      balance: Math.max(0, num(d.balance, 0)),
      aprPct: Math.max(0, num(d.aprPct, 0)),
      minPayment: Math.max(1, num(d.minPayment, 25)),
      enabled: true,
    }));
    return compareMultiDebtStrategies({
      debts: items,
      extraMonthly: Math.max(0, num(state.multiExtraMonthly, 0)),
      rolloverEnabled: state.rolloverEnabled,
      compoundingMode: state.compoundingMode,
    });
  }, [state.debts, state.multiExtraMonthly, state.rolloverEnabled, state.compoundingMode]);

  const activeMultiStrategy: MultiDebtStrategyResult =
    state.strategy === "snowball"
      ? multiResult.snowball
      : state.strategy === "custom"
        ? multiResult.custom
        : multiResult.avalanche;

  const transferResult = useMemo(() => {
    return simulateBalanceTransfer({
      balance: Math.max(0, num(state.balance, 0)),
      currentAprPct: Math.max(0, num(state.aprPct, 0)),
      monthlyPayment: effectivePlannedPayment,
      transferFeePct: Math.max(0, num(state.transferFeePct, 3)),
      promoMonths: Math.max(0, Math.round(num(state.promoMonths, 18))),
      promoAprPct: Math.max(0, num(state.promoAprPct, 0)),
      postPromoAprPct: Math.max(0, num(state.postPromoAprPct, 22.99)),
      compoundingMode: state.compoundingMode,
    });
  }, [
    state.balance,
    state.aprPct,
    effectivePlannedPayment,
    state.transferFeePct,
    state.promoMonths,
    state.promoAprPct,
    state.postPromoAprPct,
    state.compoundingMode,
  ]);

  const formatPayoffMonths = (m: number) => {
    if (!Number.isFinite(m)) return copy.labels.neverLabel;
    const yrs = (m / 12).toFixed(1);
    return `${m} ${copy.labels.monthsSuffix} (${yrs} ${copy.labels.yearsSuffix})`;
  };

  const tabOptions: SegmentedOption<CardPayoffTab>[] = [
    { value: "single", label: copy.tabs.single },
    { value: "multi", label: copy.tabs.multi },
    { value: "transfer", label: copy.tabs.transfer },
    { value: "minimum", label: copy.tabs.minimum },
  ];

  const compoundingOptions: SegmentedOption<InterestCompoundingMode>[] = [
    { value: "monthly", label: copy.compoundingModes.monthly },
    { value: "dailyAdb", label: copy.compoundingModes.dailyAdb },
  ];

  const strategyOptions: SegmentedOption<MultiDebtStrategy>[] = [
    { value: "avalanche", label: copy.strategies.avalanche },
    { value: "snowball", label: copy.strategies.snowball },
    { value: "custom", label: copy.strategies.custom },
  ];

  const minFormulaOptions: SegmentedOption<MinPaymentFormula>[] = [
    { value: "pctOrFloor", label: copy.minFormulas.pctOrFloor },
    { value: "pctPlusInterestOrFloor", label: copy.minFormulas.pctPlusInterestOrFloor },
  ];

  const addDebtRow = () => {
    if (state.debts.length >= MAX_DEBTS) return;
    setState((prev) => ({
      ...prev,
      debts: [
        ...prev.debts,
        {
          id: `c-${Date.now()}-${prev.debts.length}`,
          name: `Card ${prev.debts.length + 1}`,
          balance: "1500",
          aprPct: "19.99",
          minPayment: "45",
        },
      ],
    }));
  };

  const updateDebtRow = (id: string, patch: Partial<DebtRowState>) => {
    setState((prev) => ({
      ...prev,
      debts: prev.debts.map((d) => (d.id === id ? { ...d, ...patch } : d)),
    }));
  };

  const removeDebtRow = (id: string) => {
    if (state.debts.length <= 1) return;
    setState((prev) => ({
      ...prev,
      debts: prev.debts.filter((d) => d.id !== id),
    }));
  };

  const moveDebtRow = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= state.debts.length) return;
    setState((prev) => {
      const next = [...prev.debts];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return { ...prev, debts: next };
    });
  };

  const scheduleColumns: readonly DataTableColumn<MonthlySchedulePoint>[] = [
    {
      key: "month",
      header: copy.labels.monthCol,
      align: "start",
      sortValue: (r) => r.month,
      csvValue: (r) => r.month,
      render: (r) => <bdi dir="ltr">{r.month}</bdi>,
    },
    {
      key: "startBal",
      header: copy.labels.startBalCol,
      align: "end",
      sortValue: (r) => r.startingBalance,
      csvValue: (r) => r.startingBalance.toFixed(2),
      render: (r) => <bdi dir="ltr">{fmtCurrency(r.startingBalance, state.currency, locale)}</bdi>,
    },
    {
      key: "payment",
      header: copy.labels.paymentCol,
      align: "end",
      sortValue: (r) => r.paymentMade,
      csvValue: (r) => r.paymentMade.toFixed(2),
      render: (r) => <bdi dir="ltr">{fmtCurrency(r.paymentMade, state.currency, locale)}</bdi>,
    },
    {
      key: "principal",
      header: copy.labels.principalColShort,
      align: "end",
      sortValue: (r) => r.principalPaid,
      csvValue: (r) => r.principalPaid.toFixed(2),
      render: (r) => <bdi dir="ltr">{fmtCurrency(r.principalPaid, state.currency, locale)}</bdi>,
    },
    {
      key: "interest",
      header: copy.labels.interestColShort,
      align: "end",
      sortValue: (r) => r.interestCharged,
      csvValue: (r) => r.interestCharged.toFixed(2),
      render: (r) => <bdi dir="ltr">{fmtCurrency(r.interestCharged, state.currency, locale)}</bdi>,
    },
    {
      key: "endBal",
      header: copy.labels.endBalCol,
      align: "end",
      sortValue: (r) => r.endingBalance,
      csvValue: (r) => r.endingBalance.toFixed(2),
      render: (r) => <bdi dir="ltr">{fmtCurrency(r.endingBalance, state.currency, locale)}</bdi>,
    },
  ];

  const strategyCompareRows: StrategyCompareRow[] = useMemo(() => {
    const minInt = multiResult.minimumOnly.totalInterest;
    const saved = (intVal: number) =>
      Number.isFinite(minInt) && Number.isFinite(intVal) ? Math.max(0, minInt - intVal) : 0;

    return [
      {
        key: "avalanche",
        label: copy.strategies.avalanche,
        months: multiResult.avalanche.totalMonths,
        interest: multiResult.avalanche.totalInterest,
        totalPaid: multiResult.avalanche.totalPaid,
        savedVsMin: saved(multiResult.avalanche.totalInterest),
      },
      {
        key: "snowball",
        label: copy.strategies.snowball,
        months: multiResult.snowball.totalMonths,
        interest: multiResult.snowball.totalInterest,
        totalPaid: multiResult.snowball.totalPaid,
        savedVsMin: saved(multiResult.snowball.totalInterest),
      },
      {
        key: "custom",
        label: copy.strategies.custom,
        months: multiResult.custom.totalMonths,
        interest: multiResult.custom.totalInterest,
        totalPaid: multiResult.custom.totalPaid,
        savedVsMin: saved(multiResult.custom.totalInterest),
      },
      {
        key: "minOnly",
        label: copy.labels.minPayoffMonths,
        months: multiResult.minimumOnly.totalMonths,
        interest: multiResult.minimumOnly.totalInterest,
        totalPaid: multiResult.minimumOnly.totalPaid,
        savedVsMin: 0,
      },
    ];
  }, [multiResult, copy]);

  const strategyCompareColumns: readonly DataTableColumn<StrategyCompareRow>[] = [
    {
      key: "strategy",
      header: copy.labels.strategyCol,
      align: "start",
      csvValue: (r) => r.label,
      render: (r) => <span className="font-semibold">{r.label}</span>,
    },
    {
      key: "months",
      header: copy.labels.payoffMonthsCol,
      align: "end",
      csvValue: (r) => (Number.isFinite(r.months) ? r.months : "Never"),
      render: (r) => <bdi dir="ltr">{formatPayoffMonths(r.months)}</bdi>,
    },
    {
      key: "interest",
      header: copy.labels.interestCol,
      align: "end",
      csvValue: (r) => (Number.isFinite(r.interest) ? r.interest.toFixed(2) : "∞"),
      render: (r) => <bdi dir="ltr">{fmtCurrency(r.interest, state.currency, locale)}</bdi>,
    },
    {
      key: "totalPaid",
      header: copy.labels.totalPaidCol,
      align: "end",
      csvValue: (r) => (Number.isFinite(r.totalPaid) ? r.totalPaid.toFixed(2) : "∞"),
      render: (r) => <bdi dir="ltr">{fmtCurrency(r.totalPaid, state.currency, locale)}</bdi>,
    },
    {
      key: "saved",
      header: copy.labels.savedVsMinCol,
      align: "end",
      csvValue: (r) => r.savedVsMin.toFixed(2),
      render: (r) => <bdi dir="ltr">{fmtCurrency(r.savedVsMin, state.currency, locale)}</bdi>,
    },
  ];

  const activeSingleOrTransferSchedule =
    state.tab === "transfer" ? transferResult.transferSim.schedule : singleResult.schedule;

  const activeNeverPaysOff =
    state.tab === "multi"
      ? activeMultiStrategy.neverPaysOff
      : state.tab === "transfer"
        ? transferResult.transferSim.neverPaysOff
        : singleResult.neverPaysOff;

  const activeMinCover =
    state.tab === "transfer"
      ? transferResult.transferSim.minPaymentToCoverInterest
      : singleResult.minPaymentToCoverInterest;

  const relatedSlugs = [
    "debt-payoff-snowball-avalanche",
    "loan-comparison-calculator",
    "debt-to-income",
    "student-loan-payoff",
    "auto-loan-payment",
  ];

  const inputsPanel = (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-1">
          <span className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
            {copy.labels.currency}
          </span>
          <select
            value={state.currency}
            onChange={(e) => update("currency", e.target.value)}
            className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
          >
            {CREATOR_CURRENCIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <span className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
            {copy.labels.quickPreset}
          </span>
          <div className="flex flex-wrap gap-1.5">
            {CARD_PAYOFF_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p)}
                className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition-colors hover:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
              >
                {copy.presets[p.id]}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-1.5">
        <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
          {copy.labels.compoundingMethod}
        </span>
        <SegmentedControl
          compact
          options={compoundingOptions}
          value={state.compoundingMode}
          onChange={(v) => update("compoundingMode", v)}
          ariaLabel={copy.labels.compoundingMethod}
        />
      </div>

      {state.tab !== "multi" ? (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/60">
          <NumberField
            id="cc-balance"
            label={copy.labels.currentBalance}
            value={state.balance}
            onChange={(v) => update("balance", v)}
            min={0}
            prefix={state.currency}
          />
          <NumberField
            id="cc-apr"
            label={copy.labels.aprPct}
            value={state.aprPct}
            onChange={(v) => update("aprPct", v)}
            min={0}
            max={99}
            step="0.01"
            suffix="%"
          />

          {state.tab === "single" && (
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={state.useTargetMonths}
                onChange={(e) => update("useTargetMonths", e.target.checked)}
                className="h-4 w-4 accent-amber-500"
              />
              <span>{copy.labels.useTargetPayoffDate}</span>
            </label>
          )}

          {state.tab === "single" && state.useTargetMonths ? (
            <NumberField
              id="cc-target-months"
              label={copy.labels.targetMonths}
              value={state.targetMonths}
              onChange={(v) => update("targetMonths", v)}
              min={1}
              max={600}
              suffix={copy.labels.monthsSuffix}
            />
          ) : (
            <NumberField
              id="cc-monthly-pay"
              label={copy.labels.plannedMonthlyPay}
              value={state.monthlyPayment}
              onChange={(v) => update("monthlyPayment", v)}
              min={0}
              prefix={state.currency}
            />
          )}

          {state.tab === "single" && !state.useTargetMonths && (
            <div className="grid gap-3 sm:grid-cols-2">
              <NumberField
                id="cc-extra-monthly"
                label={copy.labels.extraMonthlyPay}
                value={state.extraMonthly}
                onChange={(v) => update("extraMonthly", v)}
                min={0}
                prefix={state.currency}
              />
              <NumberField
                id="cc-lump-sum"
                label={copy.labels.lumpSumPay}
                value={state.lumpSumAmount}
                onChange={(v) => update("lumpSumAmount", v)}
                min={0}
                prefix={state.currency}
              />
            </div>
          )}

          {state.tab === "single" && num(state.lumpSumAmount, 0) > 0 && (
            <NumberField
              id="cc-lump-month"
              label={copy.labels.lumpSumMonth}
              value={state.lumpSumMonth}
              onChange={(v) => update("lumpSumMonth", v)}
              min={1}
              max={600}
            />
          )}

          {state.tab === "minimum" && (
            <div className="space-y-3 border-t border-slate-200 pt-3 dark:border-slate-800">
              <div className="grid gap-3 sm:grid-cols-2">
                <NumberField
                  id="cc-min-pct"
                  label={copy.labels.minPaymentPct}
                  value={state.minPct}
                  onChange={(v) => update("minPct", v)}
                  min={0.5}
                  max={20}
                  step="0.25"
                  suffix="%"
                />
                <NumberField
                  id="cc-min-floor"
                  label={copy.labels.minPaymentFloor}
                  value={state.minFloor}
                  onChange={(v) => update("minFloor", v)}
                  min={1}
                  prefix={state.currency}
                />
              </div>
              <div className="space-y-1">
                <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {copy.labels.minPaymentFormula}
                </span>
                <SegmentedControl
                  compact
                  options={minFormulaOptions}
                  value={state.minFormula}
                  onChange={(v) => update("minFormula", v)}
                  ariaLabel={copy.labels.minPaymentFormula}
                />
              </div>
            </div>
          )}

          {state.tab === "transfer" && (
            <div className="grid gap-3 border-t border-slate-200 pt-3 dark:border-slate-800 sm:grid-cols-2">
              <NumberField
                id="cc-bt-fee"
                label={copy.labels.transferFeePct}
                value={state.transferFeePct}
                onChange={(v) => update("transferFeePct", v)}
                min={0}
                max={20}
                step="0.5"
                suffix="%"
              />
              <NumberField
                id="cc-bt-promo-mo"
                label={copy.labels.promoMonths}
                value={state.promoMonths}
                onChange={(v) => update("promoMonths", v)}
                min={0}
                max={48}
                suffix={copy.labels.monthsSuffix}
              />
              <NumberField
                id="cc-bt-promo-apr"
                label={copy.labels.promoAprPct}
                value={state.promoAprPct}
                onChange={(v) => update("promoAprPct", v)}
                min={0}
                max={40}
                step="0.1"
                suffix="%"
              />
              <NumberField
                id="cc-bt-post-apr"
                label={copy.labels.postPromoAprPct}
                value={state.postPromoAprPct}
                onChange={(v) => update("postPromoAprPct", v)}
                min={0}
                max={60}
                step="0.01"
                suffix="%"
              />
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/60">
          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
              {copy.labels.strategyCol}
            </span>
            <SegmentedControl
              compact
              options={strategyOptions}
              value={state.strategy}
              onChange={(v) => update("strategy", v)}
              ariaLabel={copy.labels.strategyCol}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <NumberField
              id="cc-multi-extra"
              label={copy.labels.extraMonthlyPay}
              value={state.multiExtraMonthly}
              onChange={(v) => update("multiExtraMonthly", v)}
              min={0}
              prefix={state.currency}
            />
            <label className="flex cursor-pointer items-center gap-2 pt-5 text-xs font-medium text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={state.rolloverEnabled}
                onChange={(e) => update("rolloverEnabled", e.target.checked)}
                className="h-4 w-4 accent-amber-500"
              />
              <span>{copy.labels.rolloverToggle}</span>
            </label>
          </div>

          <div className="space-y-2">
            {state.debts.map((debt, idx) => (
              <div
                key={debt.id}
                className="space-y-2 rounded-xl border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-[#0d1924]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <input
                    type="text"
                    value={debt.name}
                    placeholder={copy.labels.cardNamePlaceholder}
                    onChange={(e) => updateDebtRow(debt.id, { name: e.target.value })}
                    className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
                  />
                  <div className="flex items-center gap-1">
                    {state.strategy === "custom" && (
                      <>
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveDebtRow(idx, -1)}
                          title={copy.labels.moveUpLabel}
                          aria-label={copy.labels.moveUpLabel}
                          className="rounded border border-slate-300 px-1.5 py-0.5 text-[11px] font-bold disabled:opacity-40 dark:border-slate-700"
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          disabled={idx === state.debts.length - 1}
                          onClick={() => moveDebtRow(idx, 1)}
                          title={copy.labels.moveDownLabel}
                          aria-label={copy.labels.moveDownLabel}
                          className="rounded border border-slate-300 px-1.5 py-0.5 text-[11px] font-bold disabled:opacity-40 dark:border-slate-700"
                        >
                          ↓
                        </button>
                      </>
                    )}
                    {state.debts.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeDebtRow(debt.id)}
                        className="rounded px-2 py-0.5 text-[11px] font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
                      >
                        {copy.labels.removeBtn}
                      </button>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[10px] font-medium text-slate-500">
                      {copy.labels.currentBalance}
                    </label>
                    <input
                      type="number"
                      dir="ltr"
                      min={0}
                      value={debt.balance}
                      onChange={(e) => updateDebtRow(debt.id, { balance: e.target.value })}
                      className="mt-0.5 w-full rounded-lg border border-slate-300 bg-slate-50 px-2 py-1 text-xs font-semibold tabular-nums dark:border-slate-700 dark:bg-[#08111a]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-medium text-slate-500">
                      {copy.labels.aprPct}
                    </label>
                    <input
                      type="number"
                      dir="ltr"
                      min={0}
                      max={99}
                      step="0.01"
                      value={debt.aprPct}
                      onChange={(e) => updateDebtRow(debt.id, { aprPct: e.target.value })}
                      className="mt-0.5 w-full rounded-lg border border-slate-300 bg-slate-50 px-2 py-1 text-xs font-semibold tabular-nums dark:border-slate-700 dark:bg-[#08111a]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-medium text-slate-500">
                      {copy.labels.minPaymentCol}
                    </label>
                    <input
                      type="number"
                      dir="ltr"
                      min={1}
                      value={debt.minPayment}
                      onChange={(e) => updateDebtRow(debt.id, { minPayment: e.target.value })}
                      className="mt-0.5 w-full rounded-lg border border-slate-300 bg-slate-50 px-2 py-1 text-xs font-semibold tabular-nums dark:border-slate-700 dark:bg-[#08111a]"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {state.debts.length < MAX_DEBTS && (
            <button
              type="button"
              onClick={addDebtRow}
              className="w-full rounded-xl border border-dashed border-amber-500/60 bg-amber-500/5 py-2 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-500/15 dark:text-amber-300"
            >
              {copy.labels.addCardBtn}
            </button>
          )}
        </div>
      )}

      <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-[11px] text-slate-600 dark:border-slate-800 dark:bg-[#08111a]/60 dark:text-slate-400">
        <label className="flex cursor-pointer items-center gap-2 font-semibold text-slate-700 dark:text-slate-300">
          <input
            type="checkbox"
            checked={persistLocal}
            onChange={(e) => setPersistLocal(e.target.checked)}
            className="h-3.5 w-3.5 accent-amber-500"
          />
          <span>{copy.saveLocalLabel}</span>
        </label>
        <p>{copy.privacyNote}</p>
        <p className="text-[10px] opacity-80">
          {copy.lastUpdatedLabel}: <bdi dir="ltr">{CARD_PAYOFF_CONFIG_LAST_UPDATED}</bdi>
        </p>
      </div>
    </div>
  );

  const resultsPanel = (
    <div className="space-y-4">
      {activeNeverPaysOff && (
        <div
          role="alert"
          className="rounded-xl border border-rose-400/60 bg-rose-500/10 p-3.5 text-xs text-rose-900 dark:border-rose-500/40 dark:text-rose-200"
        >
          <p className="font-bold">{copy.warnings.neverPaysOff}</p>
          {state.tab !== "multi" && activeMinCover > 0 && (
            <p className="mt-1">
              {copy.warnings.minCoverHint}{" "}
              <bdi dir="ltr" className="font-bold underline">
                {fmtCurrency(activeMinCover, state.currency, locale)}
              </bdi>
            </p>
          )}
        </div>
      )}

      {state.tab === "single" && (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <ResultCard
              highlight
              label={
                state.useTargetMonths
                  ? copy.labels.solvedMonthlyPay
                  : copy.labels.payoffTimeHeadline
              }
              value={
                state.useTargetMonths
                  ? fmtCurrency(solvedTargetPayment, state.currency, locale)
                  : formatPayoffMonths(singleResult.months)
              }
              subtext={
                state.useTargetMonths
                  ? formatPayoffMonths(singleResult.months)
                  : undefined
              }
            />
            <ResultCard
              tone={singleResult.neverPaysOff ? "rose" : "amber"}
              label={copy.labels.totalInterestPaid}
              value={fmtCurrency(singleResult.totalInterest, state.currency, locale)}
            />
            <ResultCard
              label={copy.labels.totalAmountPaid}
              value={fmtCurrency(singleResult.totalPaid, state.currency, locale)}
            />
            <ResultCard
              tone="sky"
              label={copy.labels.firstMonthInterest}
              value={fmtCurrency(singleResult.firstMonthInterest, state.currency, locale)}
            />
          </div>

          {!singleResult.neverPaysOff && singleResult.totalPrincipalPaid > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                {copy.labels.breakdownHeading}
              </h3>
              <DonutChart
                centerLabel={copy.labels.totalAmountPaid}
                centerValue={fmtCurrency(singleResult.totalPaid, state.currency, locale, 0)}
                segments={[
                  {
                    label: copy.labels.principalSeg,
                    value: singleResult.totalPrincipalPaid,
                    displayValue: fmtCurrency(singleResult.totalPrincipalPaid, state.currency, locale, 0),
                    color: "#f59e0b",
                  },
                  {
                    label: copy.labels.interestSeg,
                    value: singleResult.totalInterest,
                    displayValue: fmtCurrency(singleResult.totalInterest, state.currency, locale, 0),
                    color: "#0ea5e9",
                  },
                ]}
              />
            </div>
          )}
        </>
      )}

      {state.tab === "minimum" && (
        <>
          <div className="rounded-xl border border-amber-400/50 bg-amber-500/10 p-3 text-xs font-medium text-amber-950 dark:text-amber-200">
            {copy.warnings.highInterestTrap}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <ResultCard
              highlight
              tone="emerald"
              label={copy.labels.interestSavedVsMin}
              value={fmtCurrency(minimumComparison.interestSaved, state.currency, locale)}
            />
            <ResultCard
              tone="sky"
              label={copy.labels.monthsSavedVsMin}
              value={
                Number.isFinite(minimumComparison.monthsSaved)
                  ? `${minimumComparison.monthsSaved} ${copy.labels.monthsSuffix}`
                  : copy.labels.neverLabel
              }
            />
            <ResultCard
              label={copy.labels.initialMinPayment}
              value={fmtCurrency(minimumComparison.initialMinPayment, state.currency, locale)}
            />
            <ResultCard
              tone="rose"
              label={copy.labels.minPayoffMonths}
              value={formatPayoffMonths(minimumComparison.minimumOnly.months)}
              subtext={`${copy.labels.minTotalInterest}: ${fmtCurrency(minimumComparison.minimumOnly.totalInterest, state.currency, locale)}`}
            />
          </div>
        </>
      )}

      {state.tab === "transfer" && (
        <>
          <div
            className={`rounded-xl border p-3.5 text-xs font-semibold ${
              transferResult.recommendation === "transfer"
                ? "border-emerald-400/60 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200"
                : "border-slate-300 bg-slate-100 text-slate-800 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
            }`}
          >
            <div>
              {transferResult.recommendation === "transfer"
                ? copy.labels.transferVerdictGood
                : copy.labels.transferVerdictStay}
            </div>
            <div className="mt-1 text-[11px] font-normal opacity-90">
              {transferResult.paidOffDuringPromo
                ? copy.labels.paidInPromoYes
                : copy.labels.paidInPromoNo}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <ResultCard
              highlight
              tone={transferResult.netInterestAndFeeSavings > 0 ? "emerald" : "rose"}
              label={copy.labels.netTransferSavings}
              value={fmtCurrency(transferResult.netInterestAndFeeSavings, state.currency, locale)}
            />
            <ResultCard
              label={copy.labels.transferFeeAmount}
              value={fmtCurrency(transferResult.transferFeeAmount, state.currency, locale)}
            />
            <ResultCard
              tone="sky"
              label={copy.labels.payoffTimeHeadline}
              value={formatPayoffMonths(transferResult.transferSim.months)}
            />
            <ResultCard
              label={copy.labels.totalInterestPaid}
              value={fmtCurrency(transferResult.transferSim.totalInterest, state.currency, locale)}
            />
          </div>
        </>
      )}

      {state.tab === "multi" && (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <ResultCard
              highlight
              label={copy.labels.payoffTimeHeadline}
              value={formatPayoffMonths(activeMultiStrategy.totalMonths)}
            />
            <ResultCard
              tone="amber"
              label={copy.labels.totalInterestPaid}
              value={fmtCurrency(activeMultiStrategy.totalInterest, state.currency, locale)}
            />
            <ResultCard
              tone="emerald"
              label={copy.labels.avalancheVsSnowball}
              value={fmtCurrency(multiResult.avalancheVsSnowballSavings, state.currency, locale)}
            />
            <ResultCard
              tone="sky"
              label={copy.labels.combinedMonthlyBudget}
              value={fmtCurrency(activeMultiStrategy.totalMonthlyBudget, state.currency, locale)}
            />
          </div>

          {!activeMultiStrategy.neverPaysOff && activeMultiStrategy.debtSummaries.length > 0 && (
            <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/75">
              <h3 className="text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                {copy.labels.ganttTimelineHeading}
              </h3>
              <div className="space-y-2">
                {activeMultiStrategy.debtSummaries.map((item) => {
                  const maxMo = Math.max(1, activeMultiStrategy.totalMonths);
                  const pct = Number.isFinite(item.payoffMonth)
                    ? Math.max(8, Math.min(100, (item.payoffMonth / maxMo) * 100))
                    : 100;
                  return (
                    <div key={item.id} className="space-y-1">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="truncate font-semibold text-slate-800 dark:text-slate-200">
                          <bdi dir="ltr">#{item.priorityOrder}</bdi> · {item.name} (
                          <bdi dir="ltr">{item.aprPct}%</bdi>)
                        </span>
                        <span className="shrink-0 text-[11px] font-medium text-slate-600 dark:text-slate-400">
                          {copy.labels.ganttMonthLabel}{" "}
                          <bdi dir="ltr" className="font-bold text-slate-900 dark:text-amber-300">
                            {Number.isFinite(item.payoffMonth) ? item.payoffMonth : "∞"}
                          </bdi>
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                        <div
                          className="h-full rounded-full bg-amber-500 transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <DataTable
            caption={copy.labels.strategyComparisonHeading}
            columns={strategyCompareColumns}
            rows={strategyCompareRows}
            rowKey={(r) => r.key}
          />
        </>
      )}
    </div>
  );

  const footerSlot = (
    <div className="space-y-6">
      {state.tab !== "multi" && activeSingleOrTransferSchedule.length > 0 && (
        <DataTable
          caption={copy.labels.scheduleCaption}
          columns={scheduleColumns}
          rows={activeSingleOrTransferSchedule}
          rowKey={(r) => String(r.month)}
          exportLabel={copy.exportCsvLabel}
          exportFilename={`functivo-card-payoff-${state.tab}.csv`}
        />
      )}

      <div className="space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {copy.labels.subroutesHeading}
        </h3>
        <div className="flex flex-wrap gap-2">
          {CARD_PAYOFF_SUBROUTES.map((sub) => (
            <Link
              key={sub}
              href={`/${locale}/calculators/credit-card-payoff/${sub}`}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                initialSubroute === sub
                  ? "border-amber-500 bg-amber-500 text-slate-950"
                  : "border-slate-200 bg-slate-50 text-slate-700 hover:border-amber-500 dark:border-slate-800 dark:bg-[#08111a] dark:text-slate-200"
              }`}
            >
              {copy.subroutes[sub].heading}
            </Link>
          ))}
        </div>
      </div>

      <div className="space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {bundle.relatedHeading}
        </h3>
        <div className="flex flex-wrap gap-2">
          {relatedSlugs.map((slug) => (
            <Link
              key={slug}
              href={`/${locale}/calculators/${slug}`}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-800 dark:bg-[#0d1924] dark:text-slate-200"
            >
              {getLocalizedCalcName(slug, locale, slug)}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <SegmentedControl
        options={tabOptions}
        value={state.tab}
        onChange={(v) => update("tab", v)}
        ariaLabel={copy.heading}
      />
      <CalculatorShell
        dir={isRtl ? "rtl" : "ltr"}
        badge={copy.badge}
        title={copy.heading}
        subtitle={copy.subtitle}
        actions={
          <>
            <ShareButton
              label={copy.shareLabel}
              copiedLabel={copy.copiedLabel}
              shareTitle={copy.heading}
              getShareUrl={getShareUrl}
            />
            <button
              type="button"
              onClick={handleReset}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-rose-400 hover:text-rose-600 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
            >
              {copy.resetLabel}
            </button>
          </>
        }
        inputsPanel={inputsPanel}
        resultsPanel={resultsPanel}
        footerSlot={footerSlot}
      />
    </div>
  );
}
