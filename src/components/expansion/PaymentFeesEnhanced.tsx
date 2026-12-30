"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { LocaleCode } from "@/i18n/translations";
import { getExpansionPhase2Bundle } from "@/i18n/expansion/phase2";
import { CREATOR_CURRENCIES } from "@/lib/expansion/creatorRates";
import {
  DEFAULT_CUSTOM_PROVIDER,
  getPaymentProvider,
  PAYMENT_COUNTRY_PRESETS,
  PAYMENT_EXAMPLE_PRESETS,
  PAYMENT_FEES_LAST_UPDATED,
  PAYMENT_PROVIDERS,
  PAYMENT_SUBROUTES,
  QUICK_PAYMENT_AMOUNTS,
  type PaymentFeeMode,
  type PaymentMethodType,
  type PaymentProviderConfig,
  type PaymentProviderId,
  type PaymentSubroutePreset,
} from "@/lib/expansion/paymentFees";
import {
  calculateForwardFee,
  calculateMonthlyProjection,
  calculateReverseFee,
  comparePaymentProviders,
  resolveEffectivePct,
  solveFeeBreakEven,
  type ProviderCompareEntry,
} from "@/lib/expansion/paymentFeeMath";
import { CalculatorShell } from "@/components/viral/CalculatorShell";
import { ResultCard } from "@/components/viral/ResultCard";
import { NumberField } from "@/components/viral/NumberField";
import { SegmentedControl, type SegmentedOption } from "@/components/viral/SegmentedControl";
import { DataTable, type DataTableColumn } from "@/components/viral/DataTable";
import { SimpleChart } from "@/components/viral/SimpleChart";
import { ShareButton } from "@/components/viral/ShareButton";

interface PaymentFeesState {
  mode: PaymentFeeMode;
  countryCode: string;
  currency: string;
  provider: PaymentProviderId;
  method: PaymentMethodType;
  amount: string;
  international: boolean;
  currencyConversion: boolean;
  fxSpreadPct: string;
  vatOnFees: boolean;
  vatRatePct: string;
  roundPerTransaction: boolean;
  refundFeeLost: boolean;
  ordersPerMonth: string;
  refundsPerMonth: string;
  customName: string;
  customPctFee: string;
  customFixedFee: string;
}

const STORAGE_KEY = "fx-payment-fees-v1";

const DEFAULT_STATE: PaymentFeesState = {
  mode: "forward",
  countryCode: "US",
  currency: "USD",
  provider: "stripe",
  method: "card",
  amount: "100",
  international: false,
  currencyConversion: false,
  fxSpreadPct: "1.0",
  vatOnFees: false,
  vatRatePct: "0",
  roundPerTransaction: true,
  refundFeeLost: true,
  ordersPerMonth: "100",
  refundsPerMonth: "2",
  customName: DEFAULT_CUSTOM_PROVIDER.name,
  customPctFee: String(DEFAULT_CUSTOM_PROVIDER.domesticPct),
  customFixedFee: String(DEFAULT_CUSTOM_PROVIDER.domesticFixed),
};

function num(v: string, fallback = 0): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function fmtMoney(amount: number, currency: string, locale: LocaleCode): string {
  try {
    return new Intl.NumberFormat(locale === "ar" ? "ar-EG" : locale, {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}

function buildInitialState(subroute?: PaymentSubroutePreset): PaymentFeesState {
  const base = { ...DEFAULT_STATE };
  if (subroute === "paypal") {
    base.provider = "paypal";
  } else if (subroute === "stripe") {
    base.provider = "stripe";
  } else if (subroute === "reverse-fee-calculator") {
    base.mode = "reverse";
    base.amount = "500";
  } else if (subroute === "stripe-vs-paypal") {
    base.mode = "compare";
  }
  return base;
}

interface PaymentFeesEnhancedProps {
  locale: LocaleCode;
  initialSubroute?: PaymentSubroutePreset;
}

export function PaymentFeesEnhanced({
  locale,
  initialSubroute,
}: PaymentFeesEnhancedProps) {
  const bundle = getExpansionPhase2Bundle(locale);
  const copy = bundle.paymentFees;
  const isRtl = locale === "ar" || locale === "ur";

  const [state, setState] = useState<PaymentFeesState>(() => buildInitialState(initialSubroute));
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      let loaded: Partial<PaymentFeesState> = {};

      if (params.has("amt") || params.has("mode") || params.has("prov") || params.has("cur")) {
        const m = params.get("mode");
        if (m === "forward" || m === "reverse" || m === "compare" || m === "projection") {
          loaded.mode = m;
        }
        const p = params.get("prov");
        if (p === "stripe" || p === "paypal" || p === "square" || p === "wise" || p === "payoneer" || p === "custom") {
          loaded.provider = p;
        }
        const c = params.get("cur");
        if (c && (CREATOR_CURRENCIES as readonly string[]).includes(c)) loaded.currency = c;
        if (params.get("amt")) loaded.amount = params.get("amt")!;
        if (params.get("intl") === "1") loaded.international = true;
        if (params.get("fx") === "1") loaded.currencyConversion = true;
        if (params.get("vat") === "1") loaded.vatOnFees = true;
      } else {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved && !initialSubroute) {
          loaded = JSON.parse(saved) as Partial<PaymentFeesState>;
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
      // ignore
    }
  }, [hydrated, state]);

  const update = <K extends keyof PaymentFeesState>(key: K, value: PaymentFeesState[K]) => {
    setState((prev) => ({ ...prev, [key]: value }));
  };

  const applyCountry = (code: string) => {
    const preset = PAYMENT_COUNTRY_PRESETS.find((c) => c.code === code);
    if (!preset) return;
    setState((prev) => ({
      ...prev,
      countryCode: preset.code,
      currency: preset.currency,
      vatRatePct: String(preset.defaultVatPct),
      vatOnFees: preset.defaultVatPct > 0 ? prev.vatOnFees : false,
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
    url.searchParams.set("mode", state.mode);
    url.searchParams.set("prov", state.provider);
    url.searchParams.set("cur", state.currency);
    url.searchParams.set("amt", state.amount);
    if (state.international) url.searchParams.set("intl", "1");
    if (state.currencyConversion) url.searchParams.set("fx", "1");
    if (state.vatOnFees) url.searchParams.set("vat", "1");
    return url.toString();
  };

  const activeProviderConfig: PaymentProviderConfig = useMemo(() => {
    if (state.provider === "custom") {
      return {
        ...DEFAULT_CUSTOM_PROVIDER,
        name: state.customName || copy.providers.custom,
        domesticPct: num(state.customPctFee, 2.5),
        domesticFixed: num(state.customFixedFee, 0.25),
      };
    }
    return getPaymentProvider(state.provider);
  }, [state.provider, state.customName, state.customPctFee, state.customFixedFee, copy.providers.custom]);

  const feeOptions = useMemo(() => {
    const basePct =
      state.provider === "custom"
        ? num(state.customPctFee, 2.5)
        : Math.max(
            0,
            activeProviderConfig.domesticPct +
              (activeProviderConfig.methodAdjustPct[state.method] ?? 0)
          );
    return {
      pctFee: basePct,
      fixedFee: activeProviderConfig.domesticFixed,
      international: state.international,
      internationalSurchargePct: activeProviderConfig.internationalSurchargePct,
      currencyConversion: state.currencyConversion,
      fxSpreadPct: num(state.fxSpreadPct, activeProviderConfig.fxConversionPct),
      vatOnFees: state.vatOnFees,
      vatRatePct: num(state.vatRatePct, 0),
      roundPerTransaction: state.roundPerTransaction,
    };
  }, [state, activeProviderConfig]);

  const amountVal = num(state.amount, 0);

  const singleResult = useMemo(() => {
    return state.mode === "reverse"
      ? calculateReverseFee(amountVal, feeOptions)
      : calculateForwardFee(amountVal, feeOptions);
  }, [amountVal, feeOptions, state.mode]);

  const compareRows: ProviderCompareEntry[] = useMemo(() => {
    const allProviders = [...PAYMENT_PROVIDERS];
    if (state.provider === "custom") allProviders.push(activeProviderConfig);
    return comparePaymentProviders(
      allProviders,
      Math.max(0.01, amountVal),
      state.mode === "reverse" ? "reverse" : "forward",
      state.method,
      {
        international: state.international,
        internationalSurchargePct: 0,
        currencyConversion: state.currencyConversion,
        fxSpreadPct: num(state.fxSpreadPct, 1.0),
        vatOnFees: state.vatOnFees,
        vatRatePct: num(state.vatRatePct, 0),
        roundPerTransaction: state.roundPerTransaction,
      }
    );
  }, [amountVal, state, activeProviderConfig]);

  const projection = useMemo(
    () =>
      calculateMonthlyProjection(
        Math.max(0.01, amountVal),
        num(state.ordersPerMonth, 100),
        feeOptions,
        state.refundFeeLost ? num(state.refundsPerMonth, 0) : 0
      ),
    [amountVal, state.ordersPerMonth, state.refundFeeLost, state.refundsPerMonth, feeOptions]
  );

  const stripeCfg = getPaymentProvider("stripe");
  const paypalCfg = getPaymentProvider("paypal");
  const stripePct = resolveEffectivePct(
    stripeCfg,
    state.method,
    state.international,
    state.currencyConversion,
    num(state.fxSpreadPct, stripeCfg.fxConversionPct)
  );
  const paypalPct = resolveEffectivePct(
    paypalCfg,
    state.method,
    state.international,
    state.currencyConversion,
    num(state.fxSpreadPct, paypalCfg.fxConversionPct)
  );
  const breakEvenAmount = solveFeeBreakEven(
    stripePct,
    stripeCfg.domesticFixed,
    paypalPct,
    paypalCfg.domesticFixed
  );

  const modeOptions: SegmentedOption<PaymentFeeMode>[] = [
    { value: "forward", label: copy.modes.forward },
    { value: "reverse", label: copy.modes.reverse },
    { value: "compare", label: copy.modes.compare },
    { value: "projection", label: copy.modes.projection },
  ];

  const compareColumns: DataTableColumn<ProviderCompareEntry>[] = useMemo(
    () => [
      {
        key: "provider",
        header: copy.labels.providerCol,
        csvValue: (r) => r.provider.name,
        render: (r) => (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-semibold text-slate-900 dark:text-white">
              {r.provider.id === "custom" ? r.provider.name : copy.providers[r.provider.id]}
            </span>
            {r.isCheapest && (
              <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                {copy.labels.cheapestBadge}
              </span>
            )}
            {!r.provider.verified && (
              <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-medium text-amber-800 dark:text-amber-300">
                {copy.unverifiedLabel}
              </span>
            )}
          </div>
        ),
      },
      {
        key: "rate",
        header: copy.labels.feeRateCol,
        align: "end",
        csvValue: (r) => `${r.effectivePct.toFixed(2)}% + ${r.fixedFee.toFixed(2)}`,
        render: (r) => (
          <bdi dir="ltr" className="tabular-nums">
            {r.effectivePct.toFixed(2)}% + {fmtMoney(r.fixedFee, state.currency, locale)}
          </bdi>
        ),
      },
      {
        key: "fee",
        header: copy.labels.totalFeeCol,
        align: "end",
        sortValue: (r) => r.result.totalFee,
        csvValue: (r) => r.result.totalFee.toFixed(2),
        render: (r) => (
          <bdi dir="ltr" className="font-semibold tabular-nums">
            {fmtMoney(r.result.totalFee, state.currency, locale)}
          </bdi>
        ),
      },
      {
        key: "net",
        header: copy.labels.netCol,
        align: "end",
        sortValue: (r) => r.result.netPayout,
        csvValue: (r) => r.result.netPayout.toFixed(2),
        render: (r) => (
          <bdi dir="ltr" className="tabular-nums">
            {fmtMoney(
              state.mode === "reverse" ? r.result.grossAmount : r.result.netPayout,
              state.currency,
              locale
            )}
          </bdi>
        ),
      },
      {
        key: "diff",
        header: copy.labels.diffCol,
        align: "end",
        sortValue: (r) => r.diffFromCheapest,
        csvValue: (r) => r.diffFromCheapest.toFixed(2),
        render: (r) => (
          <bdi dir="ltr" className="tabular-nums text-slate-600 dark:text-slate-400">
            {r.isCheapest ? "—" : `+${fmtMoney(r.diffFromCheapest, state.currency, locale)}`}
          </bdi>
        ),
      },
    ],
    [copy, state.currency, state.mode, locale]
  );

  const errorMessage = singleResult.error ? copy.errors[singleResult.error] : undefined;

  return (
    <div className="space-y-6">
      <CalculatorShell
        dir={isRtl ? "rtl" : "ltr"}
        badge={`${copy.badge} · ${copy.lastUpdatedLabel}: ${PAYMENT_FEES_LAST_UPDATED}`}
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
            <SegmentedControl<PaymentFeeMode>
              options={modeOptions}
              value={state.mode}
              onChange={(val) => update("mode", val)}
              ariaLabel={copy.heading}
              compact
            />

            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                {copy.labels.examplePresets}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {PAYMENT_EXAMPLE_PRESETS.map((ex) => (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() =>
                      setState((prev) => ({
                        ...prev,
                        amount: String(ex.amount),
                        ordersPerMonth: String(ex.ordersPerMonth),
                        provider: ex.provider,
                        mode: ex.mode,
                        international: ex.international,
                      }))
                    }
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-300 dark:hover:border-amber-400 dark:hover:text-amber-300"
                  >
                    {copy.examples[ex.id]}
                  </button>
                ))}
              </div>
            </div>

            <NumberField
              id="pf-amount"
              label={state.mode === "reverse" ? copy.labels.amountReverse : copy.labels.amountForward}
              value={state.amount}
              onChange={(v) => update("amount", v)}
              min={0.01}
              prefix={state.currency}
              error={errorMessage}
            />

            <div className="flex flex-wrap gap-1.5">
              {QUICK_PAYMENT_AMOUNTS.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => update("amount", String(amt))}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold tabular-nums transition-colors ${
                    num(state.amount) === amt
                      ? "border-amber-500 bg-amber-500/15 text-amber-800 dark:border-amber-400 dark:text-amber-300"
                      : "border-slate-300 bg-slate-50 text-slate-700 hover:border-amber-400 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-300"
                  }`}
                >
                  <bdi dir="ltr">{amt}</bdi>
                </button>
              ))}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {copy.labels.provider}
                </label>
                <select
                  value={state.provider}
                  onChange={(e) => update("provider", e.target.value as PaymentProviderId)}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
                >
                  {PAYMENT_PROVIDERS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {copy.providers[p.id]} ({p.domesticPct}% + {p.domesticFixed})
                    </option>
                  ))}
                  <option value="custom">{copy.providers.custom}</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {copy.labels.paymentMethod}
                </label>
                <select
                  value={state.method}
                  onChange={(e) => update("method", e.target.value as PaymentMethodType)}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
                >
                  {(["card", "wallet", "bankDebit", "sepa", "appleGooglePay"] as PaymentMethodType[]).map((m) => (
                    <option key={m} value={m}>
                      {copy.methods[m]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {copy.labels.countryPreset}
                </label>
                <select
                  value={state.countryCode}
                  onChange={(e) => applyCountry(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
                >
                  {PAYMENT_COUNTRY_PRESETS.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code} ({c.currency})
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

            {state.provider === "custom" && (
              <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#08111a]/75 sm:grid-cols-2">
                <NumberField
                  id="pf-cust-pct"
                  label={copy.labels.customPctFee}
                  value={state.customPctFee}
                  onChange={(v) => update("customPctFee", v)}
                  min={0}
                  max={99}
                  step="0.05"
                  suffix="%"
                />
                <NumberField
                  id="pf-cust-fix"
                  label={copy.labels.customFixedFee}
                  value={state.customFixedFee}
                  onChange={(v) => update("customFixedFee", v)}
                  min={0}
                  step="0.01"
                />
              </div>
            )}

            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs dark:border-slate-800 dark:bg-[#08111a]/75">
              <label className="flex items-center justify-between gap-2 font-medium text-slate-700 dark:text-slate-300">
                <span>{copy.labels.internationalToggle} (+{activeProviderConfig.internationalSurchargePct}%)</span>
                <input
                  type="checkbox"
                  checked={state.international}
                  onChange={(e) => update("international", e.target.checked)}
                  className="h-4 w-4 accent-amber-500"
                />
              </label>

              <label className="flex items-center justify-between gap-2 font-medium text-slate-700 dark:text-slate-300">
                <span>{copy.labels.fxToggle}</span>
                <input
                  type="checkbox"
                  checked={state.currencyConversion}
                  onChange={(e) => update("currencyConversion", e.target.checked)}
                  className="h-4 w-4 accent-amber-500"
                />
              </label>

              {state.currencyConversion && (
                <NumberField
                  id="pf-fx"
                  label={copy.labels.fxSpreadPct}
                  value={state.fxSpreadPct}
                  onChange={(v) => update("fxSpreadPct", v)}
                  min={0}
                  max={15}
                  step="0.1"
                  suffix="%"
                />
              )}

              <label className="flex items-center justify-between gap-2 font-medium text-slate-700 dark:text-slate-300">
                <span>{copy.labels.vatToggle}</span>
                <input
                  type="checkbox"
                  checked={state.vatOnFees}
                  onChange={(e) => update("vatOnFees", e.target.checked)}
                  className="h-4 w-4 accent-amber-500"
                />
              </label>

              {state.vatOnFees && (
                <NumberField
                  id="pf-vat"
                  label={copy.labels.vatRatePct}
                  value={state.vatRatePct}
                  onChange={(v) => update("vatRatePct", v)}
                  min={0}
                  max={40}
                  step="0.5"
                  suffix="%"
                />
              )}

              <label className="flex items-center justify-between gap-2 font-medium text-slate-700 dark:text-slate-300">
                <span>{copy.labels.roundPerTxToggle}</span>
                <input
                  type="checkbox"
                  checked={state.roundPerTransaction}
                  onChange={(e) => update("roundPerTransaction", e.target.checked)}
                  className="h-4 w-4 accent-amber-500"
                />
              </label>
            </div>

            {state.mode === "projection" && (
              <div className="grid gap-3 sm:grid-cols-2">
                <NumberField
                  id="pf-orders"
                  label={copy.labels.ordersPerMonth}
                  value={state.ordersPerMonth}
                  onChange={(v) => update("ordersPerMonth", v)}
                  min={1}
                />
                <NumberField
                  id="pf-refunds"
                  label={copy.labels.refundsPerMonth}
                  value={state.refundsPerMonth}
                  onChange={(v) => update("refundsPerMonth", v)}
                  min={0}
                />
              </div>
            )}

            <p className="rounded-lg border border-amber-300/60 bg-amber-50/70 px-3 py-2 text-[11px] leading-relaxed text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
              {copy.disclaimer} ({copy.lastUpdatedLabel}: <bdi dir="ltr">{PAYMENT_FEES_LAST_UPDATED}</bdi>)
            </p>
          </div>
        }
        resultsPanel={
          <div className="space-y-4">
            {!activeProviderConfig.verified && (
              <div className="inline-flex items-center gap-2 rounded-lg border border-amber-400/50 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300">
                <span>{copy.providers[activeProviderConfig.id]}</span>
                <span>·</span>
                <span>{copy.unverifiedLabel}</span>
              </div>
            )}

            {state.mode === "compare" ? (
              <div className="space-y-4">
                <DataTable<ProviderCompareEntry>
                  caption={copy.labels.compareHeading}
                  columns={compareColumns}
                  rows={compareRows}
                  rowKey={(r) => r.provider.id}
                  exportLabel={copy.exportCsvLabel}
                  exportFilename="functivo-payment-fees-compare.csv"
                />

                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
                  <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                    {copy.labels.breakEvenHeading}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                    {breakEvenAmount === null ? (
                      copy.labels.breakEvenParallel
                    ) : (
                      <>
                        {copy.labels.breakEvenHint}{" "}
                        <bdi dir="ltr" className="font-bold text-amber-700 tabular-nums dark:text-amber-300">
                          {fmtMoney(breakEvenAmount, state.currency, locale)}
                        </bdi>
                      </>
                    )}
                  </p>
                </div>
              </div>
            ) : state.mode === "projection" ? (
              <div className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <ResultCard
                    highlight
                    label={copy.labels.feesAnnual}
                    value={fmtMoney(projection.totalFeesAnnual, state.currency, locale)}
                    subtext={`${projection.effectiveRatePct.toFixed(2)}%`}
                  />
                  <ResultCard
                    tone="emerald"
                    label={copy.labels.netAnnual}
                    value={fmtMoney(projection.netAnnual, state.currency, locale)}
                    subtext={`${copy.labels.grossAnnual}: ${fmtMoney(projection.grossAnnual, state.currency, locale)}`}
                  />
                  <ResultCard
                    label={copy.labels.feesMonthly}
                    value={fmtMoney(projection.totalFeesMonthly, state.currency, locale)}
                    subtext={`${projection.ordersPerMonth} × ${fmtMoney(projection.feePerOrder, state.currency, locale)}`}
                  />
                  <ResultCard
                    label={copy.labels.netMonthly}
                    value={fmtMoney(projection.netMonthly, state.currency, locale)}
                  />
                  <ResultCard
                    tone="sky"
                    label={copy.labels.surchargePrice}
                    value={fmtMoney(projection.surchargeSuggestedPrice, state.currency, locale)}
                    subtext={copy.surchargeLegalityNote}
                  />
                  <ResultCard
                    tone="rose"
                    label={copy.labels.refundFeeLoss}
                    value={fmtMoney(projection.refundFeeLossIfNonRefunded, state.currency, locale)}
                  />
                </div>
              </div>
            ) : (
              <>
                <div className="grid gap-3 sm:grid-cols-2">
                  <ResultCard
                    highlight
                    label={
                      state.mode === "reverse"
                        ? copy.labels.chargeClientAmount
                        : copy.labels.netPayout
                    }
                    value={fmtMoney(
                      state.mode === "reverse" ? singleResult.grossAmount : singleResult.netPayout,
                      state.currency,
                      locale
                    )}
                    subtext={`${copy.labels.effectiveRate}: ${singleResult.effectiveFeeRatePct.toFixed(2)}%`}
                  />
                  <ResultCard
                    tone="rose"
                    label={copy.labels.totalFee}
                    value={fmtMoney(singleResult.totalFee, state.currency, locale)}
                    subtext={`${singleResult.effectivePctInput.toFixed(2)}% + ${fmtMoney(
                      activeProviderConfig.domesticFixed,
                      state.currency,
                      locale
                    )}`}
                  />
                  <ResultCard
                    label={copy.labels.grossAmount}
                    value={fmtMoney(singleResult.grossAmount, state.currency, locale)}
                  />
                  <ResultCard
                    label={copy.labels.vatAmount}
                    value={fmtMoney(singleResult.vatAmount, state.currency, locale)}
                    subtext={`${copy.labels.baseFee}: ${fmtMoney(singleResult.baseFee, state.currency, locale)}`}
                  />
                </div>

                <SimpleChart
                  segments={[
                    {
                      label: copy.labels.netSegment,
                      value: singleResult.netPayout,
                      displayValue: fmtMoney(singleResult.netPayout, state.currency, locale),
                      color: "#10b981",
                    },
                    {
                      label: copy.labels.feeSegment,
                      value: singleResult.baseFee,
                      displayValue: fmtMoney(singleResult.baseFee, state.currency, locale),
                      color: "#f59e0b",
                    },
                    {
                      label: copy.labels.vatSegment,
                      value: singleResult.vatAmount,
                      displayValue: fmtMoney(singleResult.vatAmount, state.currency, locale),
                      color: "#ef4444",
                    },
                  ]}
                  ariaLabel={copy.labels.breakdownChartTitle}
                />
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
                {PAYMENT_SUBROUTES.map((sr) => (
                  <Link
                    key={sr}
                    href={`/${locale}/calculators/payment-processing-fee/${sr}`}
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
                  { slug: "margin-breakeven", label: "Profit Margin" },
                  { slug: "global-vat-gst", label: "VAT / GST" },
                  { slug: "currency-converter", label: "Currency Converter" },
                  { slug: "percentage-ratio", label: "Percentage & Ratio" },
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
