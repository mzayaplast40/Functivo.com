"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { LocaleCode } from "@/i18n/translations";
import { getExpansionPhase3Bundle } from "@/i18n/expansion/phase3";
import { getLocalizedCalcName } from "@/i18n/calculator-copy";
import { CREATOR_CURRENCIES } from "@/lib/expansion/creatorRates";
import {
  getRentVsBuyPreset,
  RENT_VS_BUY_CONFIG_LAST_UPDATED,
  RENT_VS_BUY_PRESETS,
  RENT_VS_BUY_SUBROUTES,
  type DownPaymentMode,
  type RentVsBuyPresetId,
  type RentVsBuySubroutePreset,
  type RentVsBuyTab,
} from "@/lib/expansion/rentVsBuyConfig";
import {
  buildRentVsBuySensitivityMatrix,
  simulateRentVsBuy,
  startRentVsBuyMonteCarloAsync,
  syncDownPaymentFromPercent,
  syncDownPaymentPercentFromAmount,
  type MonteCarloSummary,
  type RentVsBuyYearRow,
} from "@/lib/expansion/rentVsBuyMath";
import { CalculatorShell } from "@/components/viral/CalculatorShell";
import { ResultCard } from "@/components/viral/ResultCard";
import { NumberField } from "@/components/viral/NumberField";
import { SegmentedControl, type SegmentedOption } from "@/components/viral/SegmentedControl";
import { DataTable, type DataTableColumn } from "@/components/viral/DataTable";
import { DonutChart, SimpleChart } from "@/components/viral/SimpleChart";
import { ShareButton } from "@/components/viral/ShareButton";

interface RentVsBuyState {
  tab: RentVsBuyTab;
  preset: RentVsBuyPresetId;
  currency: string;
  downMode: DownPaymentMode;
  homePrice: string;
  downPaymentPct: string;
  downPaymentAmount: string;
  mortgageRatePct: string;
  loanTermYears: string;
  monthlyRent: string;
  stayHorizonYears: string;
  propertyTaxRatePct: string;
  homeInsuranceAnnual: string;
  maintenanceRatePct: string;
  hoaMonthly: string;
  buyingClosingCostPct: string;
  sellingCostPct: string;
  pmiRatePct: string;
  rentIncreasePct: string;
  rentersInsuranceAnnual: string;
  securityDepositMonths: string;
  homeAppreciationPct: string;
  investmentReturnPct: string;
  inflationPct: string;
  enableTaxDeduction: boolean;
  marginalTaxBracketPct: string;
  inflationAdjustedView: boolean;
}

interface SensitivityRow {
  appreciationPct: number;
  advantages: number[];
}

const STORAGE_KEY = "fx-rent-vs-buy-v1";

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

function stateFromPreset(presetId: RentVsBuyPresetId, subroute?: RentVsBuySubroutePreset): RentVsBuyState {
  const p = getRentVsBuyPreset(presetId);
  const downAmt = syncDownPaymentFromPercent(p.homePrice, p.downPaymentPct);
  return {
    tab: "compare",
    preset: p.id,
    currency: p.currency,
    downMode: "percent",
    homePrice: String(p.homePrice),
    downPaymentPct: String(p.downPaymentPct),
    downPaymentAmount: String(downAmt),
    mortgageRatePct: String(p.mortgageRatePct),
    loanTermYears: String(p.loanTermYears),
    monthlyRent: String(p.monthlyRent),
    stayHorizonYears: String(p.stayHorizonYears),
    propertyTaxRatePct: String(p.propertyTaxRatePct),
    homeInsuranceAnnual: String(p.homeInsuranceAnnual),
    maintenanceRatePct: String(p.maintenanceRatePct),
    hoaMonthly: String(p.hoaMonthly),
    buyingClosingCostPct: String(p.buyingClosingCostPct),
    sellingCostPct: String(p.sellingCostPct),
    pmiRatePct: String(p.pmiRatePct),
    rentIncreasePct: String(p.rentIncreasePct),
    rentersInsuranceAnnual: String(p.rentersInsuranceAnnual),
    securityDepositMonths: String(p.securityDepositMonths),
    homeAppreciationPct: String(p.homeAppreciationPct),
    investmentReturnPct: String(p.investmentReturnPct),
    inflationPct: String(p.inflationPct),
    enableTaxDeduction: false,
    marginalTaxBracketPct: "24",
    inflationAdjustedView: false,
  };
}

function buildInitialState(subroute?: RentVsBuySubroutePreset): RentVsBuyState {
  if (subroute === "first-time-buyer") {
    return stateFromPreset("firstTime", subroute);
  }
  return stateFromPreset("balanced", subroute);
}

interface RentVsBuyEnhancedProps {
  locale: LocaleCode;
  initialSubroute?: RentVsBuySubroutePreset;
}

export function RentVsBuyEnhanced({ locale, initialSubroute }: RentVsBuyEnhancedProps) {
  const bundle = getExpansionPhase3Bundle(locale);
  const copy = bundle.rentVsBuy;
  const isRtl = locale === "ar" || locale === "ur";

  const [state, setState] = useState<RentVsBuyState>(() => buildInitialState(initialSubroute));
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const [mcSummary, setMcSummary] = useState<MonteCarloSummary | null>(null);
  const [mcRunning, setMcRunning] = useState(false);
  const mcCancelRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      let loaded: Partial<RentVsBuyState> = {};

      if (params.has("hp") || params.has("rent") || params.has("cur") || params.has("tab")) {
        const maybeTab = params.get("tab");
        if (maybeTab === "compare" || maybeTab === "yearly" || maybeTab === "sensitivity" || maybeTab === "montecarlo") {
          loaded.tab = maybeTab;
        }
        const cur = params.get("cur");
        if (cur && (CREATOR_CURRENCIES as readonly string[]).includes(cur)) loaded.currency = cur;
        if (params.get("hp")) loaded.homePrice = params.get("hp")!;
        if (params.get("dp")) {
          loaded.downPaymentPct = params.get("dp")!;
          const defaultHp = initialSubroute === "first-time-buyer" ? "340000" : "400000";
          const price = num(params.get("hp") || defaultHp, 400000);
          loaded.downPaymentAmount = String(syncDownPaymentFromPercent(price, num(params.get("dp")!, 20)));
        }
        if (params.get("rate")) loaded.mortgageRatePct = params.get("rate")!;
        if (params.get("term")) loaded.loanTermYears = params.get("term")!;
        if (params.get("rent")) loaded.monthlyRent = params.get("rent")!;
        if (params.get("yrs")) loaded.stayHorizonYears = params.get("yrs")!;
        if (params.get("app")) loaded.homeAppreciationPct = params.get("app")!;
        if (params.get("inv")) loaded.investmentReturnPct = params.get("inv")!;
        if (params.get("real") === "1") loaded.inflationAdjustedView = true;
      } else if (!initialSubroute) {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved) {
          loaded = JSON.parse(saved) as Partial<RentVsBuyState>;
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialSubroute]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [hydrated, state]);

  useEffect(() => {
    return () => {
      mcCancelRef.current?.();
      mcCancelRef.current = null;
    };
  }, []);

  const update = <K extends keyof RentVsBuyState>(key: K, value: RentVsBuyState[K]) => {
    setState((prev) => ({ ...prev, [key]: value }));
  };

  const handleHomePriceChange = (val: string) => {
    setState((prev) => {
      const price = Math.max(0, num(val, 0));
      if (prev.downMode === "percent") {
        const nextAmt = syncDownPaymentFromPercent(price, num(prev.downPaymentPct, 20));
        return { ...prev, homePrice: val, downPaymentAmount: String(nextAmt) };
      }
      const nextPct = syncDownPaymentPercentFromAmount(price, num(prev.downPaymentAmount, 0));
      return { ...prev, homePrice: val, downPaymentPct: String(nextPct) };
    });
  };

  const handleDownPctChange = (val: string) => {
    setState((prev) => {
      const price = Math.max(0, num(prev.homePrice, 0));
      const nextAmt = syncDownPaymentFromPercent(price, num(val, 0));
      return { ...prev, downPaymentPct: val, downPaymentAmount: String(nextAmt) };
    });
  };

  const handleDownAmountChange = (val: string) => {
    setState((prev) => {
      const price = Math.max(0, num(prev.homePrice, 0));
      const nextPct = syncDownPaymentPercentFromAmount(price, num(val, 0));
      return { ...prev, downPaymentAmount: val, downPaymentPct: String(nextPct) };
    });
  };

  const applyPreset = (presetId: RentVsBuyPresetId) => {
    mcCancelRef.current?.();
    mcCancelRef.current = null;
    setMcRunning(false);
    setMcSummary(null);
    setState((prev) => ({
      ...stateFromPreset(presetId, initialSubroute),
      tab: prev.tab,
      currency: prev.currency,
    }));
  };

  const handleReset = () => {
    mcCancelRef.current?.();
    mcCancelRef.current = null;
    setMcRunning(false);
    setMcSummary(null);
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
    url.searchParams.set("hp", state.homePrice);
    url.searchParams.set("dp", state.downPaymentPct);
    url.searchParams.set("rate", state.mortgageRatePct);
    url.searchParams.set("term", state.loanTermYears);
    url.searchParams.set("rent", state.monthlyRent);
    url.searchParams.set("yrs", state.stayHorizonYears);
    url.searchParams.set("app", state.homeAppreciationPct);
    url.searchParams.set("inv", state.investmentReturnPct);
    if (state.inflationAdjustedView) url.searchParams.set("real", "1");
    return url.toString();
  };

  const calcInput = useMemo(
    () => ({
      homePrice: num(state.homePrice, 400000),
      downPaymentAmount: num(state.downPaymentAmount, 80000),
      mortgageRatePct: num(state.mortgageRatePct, 6.25),
      loanTermYears: num(state.loanTermYears, 30),
      monthlyRent: num(state.monthlyRent, 2200),
      stayHorizonYears: num(state.stayHorizonYears, 10),
      propertyTaxRatePct: num(state.propertyTaxRatePct, 1.2),
      homeInsuranceAnnual: num(state.homeInsuranceAnnual, 1500),
      maintenanceRatePct: num(state.maintenanceRatePct, 1.0),
      hoaMonthly: num(state.hoaMonthly, 0),
      buyingClosingCostPct: num(state.buyingClosingCostPct, 3.0),
      sellingCostPct: num(state.sellingCostPct, 6.0),
      pmiRatePct: num(state.pmiRatePct, 0.5),
      rentIncreasePct: num(state.rentIncreasePct, 3.0),
      rentersInsuranceAnnual: num(state.rentersInsuranceAnnual, 240),
      securityDepositMonths: num(state.securityDepositMonths, 1),
      homeAppreciationPct: num(state.homeAppreciationPct, 3.5),
      investmentReturnPct: num(state.investmentReturnPct, 7.0),
      inflationPct: num(state.inflationPct, 2.5),
      enableTaxDeduction: state.enableTaxDeduction,
      marginalTaxBracketPct: num(state.marginalTaxBracketPct, 24),
    }),
    [state]
  );

  // Cancel stale Monte Carlo run if inputs change
  useEffect(() => {
    mcCancelRef.current?.();
    mcCancelRef.current = null;
    setMcRunning(false);
    setMcSummary(null);
  }, [calcInput]);

  const result = useMemo(() => simulateRentVsBuy(calcInput), [calcInput]);

  const sensitivityMatrix = useMemo(
    () => buildRentVsBuySensitivityMatrix(calcInput),
    [calcInput]
  );

  const runMonteCarlo = () => {
    mcCancelRef.current?.();
    setMcRunning(true);
    mcCancelRef.current = startRentVsBuyMonteCarloAsync(
      calcInput,
      500,
      (summary, done) => {
        setMcSummary(summary);
        if (done) {
          setMcRunning(false);
          mcCancelRef.current = null;
        }
      }
    );
  };

  const lastRow = result.years[result.years.length - 1];
  const shownAdvantage = state.inflationAdjustedView
    ? result.realBuyAdvantageAtHorizon
    : result.buyAdvantageAtHorizon;
  const shownBuyerEquity = state.inflationAdjustedView && lastRow
    ? lastRow.realNetSaleProceeds
    : result.buyerNetEquityAtHorizon;
  const shownRenterWealth = state.inflationAdjustedView && lastRow
    ? lastRow.realRenterWealth
    : result.renterWealthAtHorizon;

  const winnerTone: "emerald" | "sky" | "amber" =
    result.winnerAtHorizon === "buy"
      ? "emerald"
      : result.winnerAtHorizon === "rent"
        ? "sky"
        : "amber";

  // SVG Dual-Line Wealth Trajectory Data
  const chartGeometry = useMemo(() => {
    const rows = result.years;
    const vals: number[] = [];
    for (const r of rows) {
      vals.push(state.inflationAdjustedView ? r.realNetSaleProceeds : r.netSaleProceeds);
      vals.push(state.inflationAdjustedView ? r.realRenterWealth : r.renterPortfolio);
    }
    const minVal = Math.min(0, ...vals);
    const maxVal = Math.max(100, ...vals);
    const span = Math.max(1, maxVal - minVal);
    const w = 520;
    const h = 180;
    const padX = 14;
    const padY = 14;
    const innerW = w - padX * 2;
    const innerH = h - padY * 2;

    const toX = (idx: number) =>
      rows.length <= 1 ? padX + innerW / 2 : padX + (idx / (rows.length - 1)) * innerW;
    const toY = (v: number) => padY + (1 - (v - minVal) / span) * innerH;

    const buyPts = rows
      .map((r, i) => `${toX(i).toFixed(1)},${toY(state.inflationAdjustedView ? r.realNetSaleProceeds : r.netSaleProceeds).toFixed(1)}`)
      .join(" ");
    const rentPts = rows
      .map((r, i) => `${toX(i).toFixed(1)},${toY(state.inflationAdjustedView ? r.realRenterWealth : r.renterPortfolio).toFixed(1)}`)
      .join(" ");

    const breakEvenIdx = result.breakEvenYear ? result.breakEvenYear - 1 : -1;
    const breakEvenX = breakEvenIdx >= 0 && breakEvenIdx < rows.length ? toX(breakEvenIdx) : null;
    const zeroY = toY(0);

    return { w, h, buyPts, rentPts, breakEvenX, zeroY, minVal, maxVal };
  }, [result.years, result.breakEvenYear, state.inflationAdjustedView]);

  const yearlyColumns: DataTableColumn<RentVsBuyYearRow>[] = useMemo(
    () => [
      {
        key: "year",
        header: copy.labels.yearCol,
        sortValue: (r) => r.year,
        csvValue: (r) => r.year,
        render: (r) => (
          <bdi dir="ltr" className="font-bold text-slate-900 tabular-nums dark:text-white">
            {r.year}
          </bdi>
        ),
      },
      {
        key: "buyOut",
        header: copy.labels.buyOutflowCol,
        align: "end",
        sortValue: (r) => r.annualBuyOutflow,
        csvValue: (r) => r.annualBuyOutflow.toFixed(0),
        render: (r) => (
          <bdi dir="ltr" className="tabular-nums">
            {fmtCurrency(r.annualBuyOutflow, state.currency, locale, 0)}
          </bdi>
        ),
      },
      {
        key: "rentOut",
        header: copy.labels.rentOutflowCol,
        align: "end",
        sortValue: (r) => r.annualRentOutflow,
        csvValue: (r) => r.annualRentOutflow.toFixed(0),
        render: (r) => (
          <bdi dir="ltr" className="tabular-nums">
            {fmtCurrency(r.annualRentOutflow, state.currency, locale, 0)}
          </bdi>
        ),
      },
      {
        key: "equity",
        header: copy.labels.homeEquityCol,
        align: "end",
        sortValue: (r) => (state.inflationAdjustedView ? r.realNetSaleProceeds : r.netSaleProceeds),
        csvValue: (r) => (state.inflationAdjustedView ? r.realNetSaleProceeds : r.netSaleProceeds).toFixed(0),
        render: (r) => (
          <bdi dir="ltr" className="font-semibold text-emerald-700 tabular-nums dark:text-emerald-300">
            {fmtCurrency(
              state.inflationAdjustedView ? r.realNetSaleProceeds : r.netSaleProceeds,
              state.currency,
              locale,
              0
            )}
          </bdi>
        ),
      },
      {
        key: "renter",
        header: copy.labels.renterWealthCol,
        align: "end",
        sortValue: (r) => (state.inflationAdjustedView ? r.realRenterWealth : r.renterPortfolio),
        csvValue: (r) => (state.inflationAdjustedView ? r.realRenterWealth : r.renterPortfolio).toFixed(0),
        render: (r) => (
          <bdi dir="ltr" className="font-semibold text-sky-700 tabular-nums dark:text-sky-300">
            {fmtCurrency(
              state.inflationAdjustedView ? r.realRenterWealth : r.renterPortfolio,
              state.currency,
              locale,
              0
            )}
          </bdi>
        ),
      },
      {
        key: "adv",
        header: copy.labels.advantageCol,
        align: "end",
        sortValue: (r) => (state.inflationAdjustedView ? r.realBuyAdvantage : r.buyAdvantage),
        csvValue: (r) => (state.inflationAdjustedView ? r.realBuyAdvantage : r.buyAdvantage).toFixed(0),
        render: (r) => {
          const val = state.inflationAdjustedView ? r.realBuyAdvantage : r.buyAdvantage;
          return (
            <bdi
              dir="ltr"
              className={`font-bold tabular-nums ${
                val >= 0
                  ? "text-emerald-700 dark:text-emerald-300"
                  : "text-rose-700 dark:text-rose-300"
              }`}
            >
              {val >= 0 ? "+" : ""}
              {fmtCurrency(val, state.currency, locale, 0)}
            </bdi>
          );
        },
      },
    ],
    [copy.labels, state.currency, state.inflationAdjustedView, locale]
  );

  const sensitivityRows: SensitivityRow[] = useMemo(
    () =>
      sensitivityMatrix.appreciationRates.map((appRate, rIdx) => ({
        appreciationPct: appRate,
        advantages: sensitivityMatrix.cells[rIdx]?.map((c) => c.buyAdvantage) ?? [],
      })),
    [sensitivityMatrix]
  );

  const sensitivityColumns: DataTableColumn<SensitivityRow>[] = useMemo(
    () => [
      {
        key: "app",
        header: copy.labels.appreciationAxis,
        csvValue: (r) => `${r.appreciationPct.toFixed(1)}%`,
        render: (r) => (
          <bdi dir="ltr" className="font-bold text-slate-900 tabular-nums dark:text-white">
            {r.appreciationPct.toFixed(1)}%
          </bdi>
        ),
      },
      ...sensitivityMatrix.investmentReturns.map((invRate, colIdx) => ({
        key: `inv-${colIdx}`,
        header: `${invRate.toFixed(1)}%`,
        align: "end" as const,
        csvValue: (r: SensitivityRow) => (r.advantages[colIdx] ?? 0).toFixed(0),
        render: (r: SensitivityRow) => {
          const adv = r.advantages[colIdx] ?? 0;
          return (
            <bdi
              dir="ltr"
              className={`font-semibold tabular-nums ${
                adv >= 0
                  ? "text-emerald-700 dark:text-emerald-300"
                  : "text-sky-700 dark:text-sky-300"
              }`}
            >
              {adv >= 0 ? "+" : ""}
              {fmtCurrency(adv, state.currency, locale, 0)}
            </bdi>
          );
        },
      })),
    ],
    [copy.labels.appreciationAxis, sensitivityMatrix.investmentReturns, state.currency, locale]
  );

  const tabOptions: SegmentedOption<RentVsBuyTab>[] = [
    { value: "compare", label: copy.tabs.compare },
    { value: "yearly", label: copy.tabs.yearly },
    { value: "sensitivity", label: copy.tabs.sensitivity },
    { value: "montecarlo", label: copy.tabs.montecarlo },
  ];

  const downModeOptions: SegmentedOption<DownPaymentMode>[] = [
    { value: "percent", label: copy.downModes.percent },
    { value: "amount", label: copy.downModes.amount },
  ];

  const breakEvenDisplay =
    result.breakEvenYear === null
      ? copy.labels.neverBreaksEven
      : result.breakEvenYearExact === 1
        ? copy.labels.winsYearOne
        : `${result.breakEvenYearExact ?? result.breakEvenYear}`;

  const unrecoverableTaxInsMaint =
    result.breakdown.buyTotalPropertyTax +
    result.breakdown.buyTotalInsurance +
    result.breakdown.buyTotalMaintenance +
    result.breakdown.buyTotalHoa +
    result.breakdown.buyTotalPmi;

  const closingSellingTotal =
    result.initialClosingCosts + result.breakdown.buySellingCostAtExit;

  const relatedCalculators = useMemo(
    () => [
      {
        slug: "mortgage-amortization",
        label: getLocalizedCalcName("mortgage-amortization", locale, "Mortgage & Extra Payment Amortization"),
      },
      {
        slug: "compound-interest",
        label: getLocalizedCalcName("compound-interest", locale, "Compound Interest & Inflation Growth"),
      },
      {
        slug: "progressive-income-tax",
        label: getLocalizedCalcName("progressive-income-tax", locale, "Progressive Income Tax Estimator"),
      },
      {
        slug: "debt-to-income",
        label: getLocalizedCalcName("debt-to-income", locale, bundle.dti.navName),
      },
      {
        slug: "net-worth-calculator",
        label: getLocalizedCalcName("net-worth-calculator", locale, bundle.netWorth.navName),
      },
    ],
    [locale, bundle.dti.navName, bundle.netWorth.navName]
  );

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
            <SegmentedControl<RentVsBuyTab>
              options={tabOptions}
              value={state.tab}
              onChange={(v) => update("tab", v)}
              ariaLabel={copy.heading}
              compact
            />

            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                {copy.labels.marketPreset}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {RENT_VS_BUY_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => applyPreset(p.id)}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      state.preset === p.id
                        ? "border-amber-500 bg-amber-500/15 text-amber-800 dark:border-amber-400 dark:text-amber-300"
                        : "border-slate-300 bg-white text-slate-600 hover:border-amber-400 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-300"
                    }`}
                  >
                    {copy.presets[p.id]}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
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

              <NumberField
                id="rvb-horizon"
                label={copy.labels.stayHorizonYears}
                value={state.stayHorizonYears}
                onChange={(v) => update("stayHorizonYears", v)}
                min={1}
                max={40}
                step="1"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <NumberField
                id="rvb-home-price"
                label={copy.labels.homePrice}
                value={state.homePrice}
                onChange={handleHomePriceChange}
                min={1000}
                prefix={state.currency}
              />
              <NumberField
                id="rvb-monthly-rent"
                label={copy.labels.monthlyRent}
                value={state.monthlyRent}
                onChange={(v) => update("monthlyRent", v)}
                min={0}
                prefix={state.currency}
              />
            </div>

            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#08111a]/75">
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                {copy.labels.downPaymentMode}
              </span>
              <SegmentedControl<DownPaymentMode>
                options={downModeOptions}
                value={state.downMode}
                onChange={(v) => update("downMode", v)}
                ariaLabel={copy.labels.downPaymentMode}
                compact
              />
              {state.downMode === "percent" ? (
                <NumberField
                  id="rvb-down-pct"
                  label={`${copy.labels.downPaymentPct} (${fmtCurrency(result.downPaymentAmount, state.currency, locale, 0)})`}
                  value={state.downPaymentPct}
                  onChange={handleDownPctChange}
                  min={0}
                  max={100}
                  step="0.5"
                  suffix="%"
                />
              ) : (
                <NumberField
                  id="rvb-down-amt"
                  label={`${copy.labels.downPaymentAmount} (${result.downPaymentPct.toFixed(1)}%)`}
                  value={state.downPaymentAmount}
                  onChange={handleDownAmountChange}
                  min={0}
                  prefix={state.currency}
                />
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <NumberField
                id="rvb-mort-rate"
                label={copy.labels.mortgageRatePct}
                value={state.mortgageRatePct}
                onChange={(v) => update("mortgageRatePct", v)}
                min={0}
                max={35}
                step="0.05"
                suffix="%"
              />
              <NumberField
                id="rvb-loan-term"
                label={copy.labels.loanTermYears}
                value={state.loanTermYears}
                onChange={(v) => update("loanTermYears", v)}
                min={1}
                max={40}
                step="1"
              />
            </div>

            <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs dark:border-slate-800 dark:bg-[#08111a]/75">
              <label htmlFor="rvb-real-toggle" className="font-medium text-slate-700 dark:text-slate-300">
                {copy.labels.inflationAdjustedView}
              </label>
              <input
                id="rvb-real-toggle"
                type="checkbox"
                checked={state.inflationAdjustedView}
                onChange={(e) => update("inflationAdjustedView", e.target.checked)}
                className="h-4 w-4 accent-amber-500"
              />
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setShowAdvanced((v) => !v)}
                aria-expanded={showAdvanced}
                className="flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-start text-xs font-bold text-slate-800 transition-colors hover:text-amber-700 dark:text-slate-200 dark:hover:text-amber-300"
              >
                <span>{copy.labels.advancedToggle}</span>
                <span aria-hidden="true">{showAdvanced ? "−" : "+"}</span>
              </button>

              {showAdvanced && (
                <div className="space-y-3 border-t border-slate-200 p-3.5 dark:border-slate-800">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <NumberField
                      id="rvb-prop-tax"
                      label={copy.labels.propertyTaxRatePct}
                      value={state.propertyTaxRatePct}
                      onChange={(v) => update("propertyTaxRatePct", v)}
                      min={0}
                      max={15}
                      step="0.05"
                      suffix="%"
                    />
                    <NumberField
                      id="rvb-home-ins"
                      label={copy.labels.homeInsuranceAnnual}
                      value={state.homeInsuranceAnnual}
                      onChange={(v) => update("homeInsuranceAnnual", v)}
                      min={0}
                      prefix={state.currency}
                    />
                    <NumberField
                      id="rvb-maint"
                      label={copy.labels.maintenanceRatePct}
                      value={state.maintenanceRatePct}
                      onChange={(v) => update("maintenanceRatePct", v)}
                      min={0}
                      max={15}
                      step="0.1"
                      suffix="%"
                    />
                    <NumberField
                      id="rvb-hoa"
                      label={copy.labels.hoaMonthly}
                      value={state.hoaMonthly}
                      onChange={(v) => update("hoaMonthly", v)}
                      min={0}
                      prefix={state.currency}
                    />
                    <NumberField
                      id="rvb-buy-close"
                      label={copy.labels.buyingClosingCostPct}
                      value={state.buyingClosingCostPct}
                      onChange={(v) => update("buyingClosingCostPct", v)}
                      min={0}
                      max={20}
                      step="0.1"
                      suffix="%"
                    />
                    <NumberField
                      id="rvb-sell-cost"
                      label={copy.labels.sellingCostPct}
                      value={state.sellingCostPct}
                      onChange={(v) => update("sellingCostPct", v)}
                      min={0}
                      max={20}
                      step="0.1"
                      suffix="%"
                    />
                    <NumberField
                      id="rvb-pmi"
                      label={copy.labels.pmiRatePct}
                      value={state.pmiRatePct}
                      onChange={(v) => update("pmiRatePct", v)}
                      min={0}
                      max={5}
                      step="0.05"
                      suffix="%"
                    />
                    <NumberField
                      id="rvb-rent-inc"
                      label={copy.labels.rentIncreasePct}
                      value={state.rentIncreasePct}
                      onChange={(v) => update("rentIncreasePct", v)}
                      min={-10}
                      max={30}
                      step="0.1"
                      suffix="%"
                    />
                    <NumberField
                      id="rvb-rent-ins"
                      label={copy.labels.rentersInsuranceAnnual}
                      value={state.rentersInsuranceAnnual}
                      onChange={(v) => update("rentersInsuranceAnnual", v)}
                      min={0}
                      prefix={state.currency}
                    />
                    <NumberField
                      id="rvb-dep-mo"
                      label={copy.labels.securityDepositMonths}
                      value={state.securityDepositMonths}
                      onChange={(v) => update("securityDepositMonths", v)}
                      min={0}
                      max={12}
                      step="0.5"
                    />
                    <NumberField
                      id="rvb-home-app"
                      label={copy.labels.homeAppreciationPct}
                      value={state.homeAppreciationPct}
                      onChange={(v) => update("homeAppreciationPct", v)}
                      min={-15}
                      max={25}
                      step="0.1"
                      suffix="%"
                    />
                    <NumberField
                      id="rvb-inv-ret"
                      label={copy.labels.investmentReturnPct}
                      value={state.investmentReturnPct}
                      onChange={(v) => update("investmentReturnPct", v)}
                      min={-15}
                      max={25}
                      step="0.1"
                      suffix="%"
                    />
                    <NumberField
                      id="rvb-infl"
                      label={copy.labels.inflationPct}
                      value={state.inflationPct}
                      onChange={(v) => update("inflationPct", v)}
                      min={-5}
                      max={20}
                      step="0.1"
                      suffix="%"
                    />
                  </div>

                  <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50/70 p-2.5 text-xs dark:border-slate-800 dark:bg-[#08111a]/75">
                    <label className="flex items-center justify-between gap-2 font-semibold text-slate-700 dark:text-slate-200">
                      <span>{copy.labels.enableTaxDeduction}</span>
                      <input
                        type="checkbox"
                        checked={state.enableTaxDeduction}
                        onChange={(e) => update("enableTaxDeduction", e.target.checked)}
                        className="h-4 w-4 accent-amber-500"
                      />
                    </label>
                    {state.enableTaxDeduction && (
                      <NumberField
                        id="rvb-tax-bracket"
                        label={copy.labels.marginalTaxBracketPct}
                        value={state.marginalTaxBracketPct}
                        onChange={(v) => update("marginalTaxBracketPct", v)}
                        min={0}
                        max={60}
                        step="1"
                        suffix="%"
                      />
                    )}
                    <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                      {copy.taxToggleNote}
                    </p>
                  </div>
                </div>
              )}
            </div>

            <p className="rounded-lg border border-amber-300/60 bg-amber-50/70 px-3 py-2 text-[11px] leading-relaxed text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
              {copy.assumptionDisclaimer} ({copy.lastUpdatedLabel}: <bdi dir="ltr">{RENT_VS_BUY_CONFIG_LAST_UPDATED}</bdi>)
            </p>
          </div>
        }
        resultsPanel={
          <div className="space-y-4">
            {state.tab === "yearly" ? (
              <DataTable<RentVsBuyYearRow>
                caption={copy.labels.yearlyTableCaption}
                columns={yearlyColumns}
                rows={result.years}
                rowKey={(r) => String(r.year)}
                exportLabel={copy.exportCsvLabel}
                exportFilename="functivo-rent-vs-buy-yearly.csv"
              />
            ) : state.tab === "sensitivity" ? (
              <div className="space-y-3">
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {copy.labels.sensitivityHint}
                </p>
                <DataTable<SensitivityRow>
                  caption={copy.labels.sensitivityHeading}
                  columns={sensitivityColumns}
                  rows={sensitivityRows}
                  rowKey={(r) => String(r.appreciationPct)}
                  exportLabel={copy.exportCsvLabel}
                  exportFilename="functivo-rent-vs-buy-sensitivity.csv"
                />
              </div>
            ) : state.tab === "montecarlo" ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
                  <div className="min-w-0 flex-1 space-y-1">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {copy.labels.monteCarloHeading}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      {copy.labels.monteCarloHint}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={runMonteCarlo}
                    disabled={mcRunning}
                    className="rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 transition-colors hover:bg-amber-400 disabled:opacity-60"
                  >
                    {mcRunning && mcSummary
                      ? `${copy.labels.runningLabel} (${mcSummary.runsCompleted}/${mcSummary.totalRuns})`
                      : copy.labels.runMonteCarloBtn}
                  </button>
                </div>

                {mcSummary && (
                  <>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <ResultCard
                        highlight
                        tone={mcSummary.buyWinProbabilityPct >= 50 ? "emerald" : "sky"}
                        label={copy.labels.buyWinProb}
                        value={`${mcSummary.buyWinProbabilityPct.toFixed(1)}%`}
                        subtext={`${mcSummary.runsCompleted}/${mcSummary.totalRuns}`}
                      />
                      <ResultCard
                        label={copy.labels.p50Label}
                        value={`${mcSummary.p50Advantage >= 0 ? "+" : ""}${fmtCurrency(
                          mcSummary.p50Advantage,
                          state.currency,
                          locale,
                          0
                        )}`}
                      />
                      <ResultCard
                        tone="rose"
                        label={copy.labels.p10Label}
                        value={`${mcSummary.p10Advantage >= 0 ? "+" : ""}${fmtCurrency(
                          mcSummary.p10Advantage,
                          state.currency,
                          locale,
                          0
                        )}`}
                      />
                      <ResultCard
                        tone="emerald"
                        label={copy.labels.p90Label}
                        value={`${mcSummary.p90Advantage >= 0 ? "+" : ""}${fmtCurrency(
                          mcSummary.p90Advantage,
                          state.currency,
                          locale,
                          0
                        )}`}
                      />
                    </div>

                    <SimpleChart
                      segments={[
                        {
                          label: copy.winners.buy,
                          value: mcSummary.buyWinProbabilityPct,
                          displayValue: `${mcSummary.buyWinProbabilityPct.toFixed(1)}%`,
                          color: "#10b981",
                        },
                        {
                          label: copy.winners.rent,
                          value: Math.max(0, 100 - mcSummary.buyWinProbabilityPct),
                          displayValue: `${Math.max(0, 100 - mcSummary.buyWinProbabilityPct).toFixed(1)}%`,
                          color: "#0ea5e9",
                        },
                      ]}
                      ariaLabel={copy.labels.monteCarloHeading}
                    />
                  </>
                )}
              </div>
            ) : (
              <>
                <div className="grid gap-3 sm:grid-cols-2">
                  <ResultCard
                    highlight
                    tone={winnerTone}
                    label={copy.labels.winnerHeadline}
                    value={copy.winners[result.winnerAtHorizon]}
                    ltrValue={false}
                    subtext={`${copy.labels.buyAdvantage}: ${shownAdvantage >= 0 ? "+" : ""}${fmtCurrency(
                      shownAdvantage,
                      state.currency,
                      locale,
                      0
                    )}`}
                  />
                  <ResultCard
                    highlight={initialSubroute === "break-even"}
                    tone="amber"
                    label={copy.labels.breakEvenYear}
                    value={breakEvenDisplay}
                    ltrValue={result.breakEvenYear !== null && result.breakEvenYearExact !== 1}
                    subtext={`${copy.labels.stayHorizonYears}: ${result.stayHorizonYears}`}
                  />
                  <ResultCard
                    highlight={initialSubroute === "price-to-rent-ratio"}
                    label={copy.labels.priceToRentRatio}
                    value={`${result.priceToRentRatio.toFixed(1)}×`}
                    subtext={`${copy.priceToRentBands[result.priceToRentBand]} · ${copy.labels.grossRentalYield}: ${result.grossRentalYieldPct.toFixed(1)}%`}
                  />
                  <ResultCard
                    tone="sky"
                    label={copy.labels.monthlyMortgagePI}
                    value={fmtCurrency(result.monthlyMortgagePI, state.currency, locale, 2)}
                    subtext={`${copy.labels.initialMonthlyBuy}: ${fmtCurrency(
                      result.initialMonthlyBuyTotal,
                      state.currency,
                      locale,
                      0
                    )} · ${copy.labels.initialMonthlyRent}: ${fmtCurrency(
                      result.initialMonthlyRentTotal,
                      state.currency,
                      locale,
                      0
                    )}`}
                  />
                  <ResultCard
                    tone="emerald"
                    label={copy.labels.buyerNetEquity}
                    value={fmtCurrency(shownBuyerEquity, state.currency, locale, 0)}
                    subtext={`${copy.labels.upfrontCashBuy}: ${fmtCurrency(
                      result.upfrontCashNeededToBuy,
                      state.currency,
                      locale,
                      0
                    )}`}
                  />
                  <ResultCard
                    tone="sky"
                    label={copy.labels.renterPortfolioWealth}
                    value={fmtCurrency(shownRenterWealth, state.currency, locale, 0)}
                    subtext={`${copy.labels.cumulativeRent}: ${fmtCurrency(
                      result.breakdown.rentTotalPaid,
                      state.currency,
                      locale,
                      0
                    )}`}
                  />
                </div>

                <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                        {copy.labels.chartHeading}
                      </h3>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {copy.labels.chartSubtext}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold">
                      <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300">
                        <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" aria-hidden="true" />
                        {copy.labels.buyNetCostLine}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-sky-700 dark:text-sky-300">
                        <span className="h-2.5 w-2.5 rounded-full bg-sky-500" aria-hidden="true" />
                        {copy.labels.rentNetCostLine}
                      </span>
                    </div>
                  </div>

                  <svg
                    viewBox={`0 0 ${chartGeometry.w} ${chartGeometry.h}`}
                    className="h-44 w-full overflow-visible"
                    role="img"
                    aria-label={copy.labels.chartHeading}
                  >
                    <line
                      x1={14}
                      y1={chartGeometry.zeroY}
                      x2={chartGeometry.w - 14}
                      y2={chartGeometry.zeroY}
                      stroke="currentColor"
                      strokeDasharray="4 4"
                      className="text-slate-300 dark:text-slate-700"
                    />
                    {chartGeometry.breakEvenX !== null && (
                      <line
                        x1={chartGeometry.breakEvenX}
                        y1={10}
                        x2={chartGeometry.breakEvenX}
                        y2={chartGeometry.h - 10}
                        stroke="#f59e0b"
                        strokeWidth="1.5"
                        strokeDasharray="3 3"
                      />
                    )}
                    <polyline
                      fill="none"
                      stroke="#0ea5e9"
                      strokeWidth="2.5"
                      strokeLinejoin="round"
                      strokeLinecap="round"
                      points={chartGeometry.rentPts}
                    />
                    <polyline
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="2.5"
                      strokeLinejoin="round"
                      strokeLinecap="round"
                      points={chartGeometry.buyPts}
                    />
                  </svg>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <bdi dir="ltr">Y1</bdi>
                    <bdi dir="ltr">
                      {fmtCurrency(chartGeometry.minVal, state.currency, locale, 0)} →{" "}
                      {fmtCurrency(chartGeometry.maxVal, state.currency, locale, 0)}
                    </bdi>
                    <bdi dir="ltr">Y{result.stayHorizonYears}</bdi>
                  </div>
                </div>

                <DonutChart
                  segments={[
                    {
                      label: copy.labels.interestSeg,
                      value: result.breakdown.buyTotalMortgageInterestPaid,
                      displayValue: fmtCurrency(
                        result.breakdown.buyTotalMortgageInterestPaid,
                        state.currency,
                        locale,
                        0
                      ),
                      color: "#f59e0b",
                    },
                    {
                      label: copy.labels.taxInsMaintSeg,
                      value: unrecoverableTaxInsMaint,
                      displayValue: fmtCurrency(unrecoverableTaxInsMaint, state.currency, locale, 0),
                      color: "#0ea5e9",
                    },
                    {
                      label: copy.labels.closingSellingSeg,
                      value: closingSellingTotal,
                      displayValue: fmtCurrency(closingSellingTotal, state.currency, locale, 0),
                      color: "#ef4444",
                    },
                  ]}
                  centerLabel={copy.labels.unrecoverableBuy}
                  centerValue={fmtCurrency(
                    result.breakdown.buyTotalUnrecoverable,
                    state.currency,
                    locale,
                    0
                  )}
                  ariaLabel={copy.labels.breakdownHeading}
                />

                <SimpleChart
                  segments={[
                    {
                      label: copy.labels.rentTotalSeg,
                      value: result.breakdown.rentTotalPaid + result.breakdown.rentTotalInsurance,
                      displayValue: fmtCurrency(
                        result.breakdown.rentTotalPaid + result.breakdown.rentTotalInsurance,
                        state.currency,
                        locale,
                        0
                      ),
                      color: "#6366f1",
                    },
                    {
                      label: copy.labels.investmentGainsSeg,
                      value: Math.max(0, result.breakdown.rentInvestmentGains),
                      displayValue: fmtCurrency(
                        result.breakdown.rentInvestmentGains,
                        state.currency,
                        locale,
                        0
                      ),
                      color: "#10b981",
                    },
                  ]}
                  ariaLabel={copy.labels.renterPortfolioWealth}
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
                {RENT_VS_BUY_SUBROUTES.map((sr) => (
                  <Link
                    key={sr}
                    href={`/${locale}/calculators/rent-vs-buy/${sr}`}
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
