"use client";

import React, { useEffect, useMemo, useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import { getModernPhase9Bundle } from "@/i18n/expansion/modern9";
import {
  CONVERTER_LIMITS,
  CURRENCY_FLAGS,
  CurrencyConverterTab,
  DEFAULT_MULTI_TARGETS,
  HistoryRange,
} from "@/lib/expansion/currencyConverterConfig";
import {
  BUNDLED_FALLBACK_RATES,
  calculateCrossRate,
  CurrencyRateSnapshot,
  fetchHistoricalTimeSeries,
  fetchLatestReferenceRates,
  formatCurrencyAmount,
  formatRateIntl,
  HistoricalRatePoint,
  normalizeLocalizedNumber,
  POPULAR_CURRENCIES,
} from "@/lib/expansion/currencyRates";
import {
  calculateBankMarkup,
  calculateHistoryStats,
  convertCurrency,
  convertTargetToSource,
} from "@/lib/expansion/currencyConverterMath";
import { LineSeriesDef, LiveLineChart } from "@/components/expansion/shared/LiveChart";
import { ScenarioCompare, type DeltaRow } from "@/components/expansion/shared/ScenarioCompare";
import { CsvExportButton, csvNum, type CsvCell } from "@/components/expansion/shared/CsvExportButton";

interface CurrencyConverterEnhancedProps {
  locale: LocaleCode;
}

const STORAGE_KEY = "functivo_currency_converter_v1";

interface ScenarioState {
  amount: number;
  fromCode: string;
  toCode: string;
  spreadPct: number;
  fixedFee: number;
}

export default function CurrencyConverterEnhanced({ locale }: CurrencyConverterEnhancedProps) {
  const bundle = useModernBundle(locale);
  const copy = bundle.currencyConverter;
  const isRtl = locale === "ar" || locale === "ur";

  // Tab State
  const [activeTab, setActiveTab] = useState<CurrencyConverterTab>("convert");

  // Conversion Inputs
  const [amountInput, setAmountInput] = useState<string>("1000");
  const [fromCode, setFromCode] = useState<string>("USD");
  const [toCode, setToCode] = useState<string>("EUR");
  const [direction, setDirection] = useState<"sourceToTarget" | "targetToSource">("sourceToTarget");
  const [spreadPct, setSpreadPct] = useState<number>(0.5);
  const [fixedFee, setFixedFee] = useState<number>(0);

  // Manual rate override
  const [useManualRate, setUseManualRate] = useState<boolean>(false);
  const [manualRateInput, setManualRateInput] = useState<string>("");

  // Bank Markup checker
  const [offeredRateInput, setOfferedRateInput] = useState<string>("");

  // Rates Snapshot
  const [snapshot, setSnapshot] = useState<CurrencyRateSnapshot>({
    source: "Bundled Reference Snapshot",
    date: "2026-12-01",
    base: "USD",
    rates: BUNDLED_FALLBACK_RATES,
    status: "offline",
  });
  const [isLoadingRates, setIsLoadingRates] = useState<boolean>(false);

  // Multi-targets
  const [multiTargets, setMultiTargets] = useState<string[]>(DEFAULT_MULTI_TARGETS);

  // History Range & Series
  const [historyRange, setHistoryRange] = useState<HistoryRange>("1M");
  const [historyPoints, setHistoryPoints] = useState<HistoricalRatePoint[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState<boolean>(false);

  // A/B Comparison Scenarios
  const [scenarioA, setScenarioA] = useState<ScenarioState>({
    amount: 1000,
    fromCode: "USD",
    toCode: "EUR",
    spreadPct: 0.5,
    fixedFee: 0,
  });
  const [scenarioB, setScenarioB] = useState<ScenarioState>({
    amount: 1000,
    fromCode: "USD",
    toCode: "GBP",
    spreadPct: 1.5,
    fixedFee: 5,
  });

  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);

  // Load latest reference rates
  useEffect(() => {
    let active = true;
    setIsLoadingRates(true);
    fetchLatestReferenceRates("USD")
      .then((data) => {
        if (active) {
          setSnapshot(data);
          setIsLoadingRates(false);
        }
      })
      .catch(() => {
        if (active) setIsLoadingRates(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Load from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.amountInput) setAmountInput(parsed.amountInput);
        if (parsed.fromCode) setFromCode(parsed.fromCode);
        if (parsed.toCode) setToCode(parsed.toCode);
        if (parsed.spreadPct !== undefined) setSpreadPct(parsed.spreadPct);
        if (parsed.fixedFee !== undefined) setFixedFee(parsed.fixedFee);
        if (Array.isArray(parsed.multiTargets)) setMultiTargets(parsed.multiTargets);
        if (parsed.scenarioA) setScenarioA(parsed.scenarioA);
        if (parsed.scenarioB) setScenarioB(parsed.scenarioB);
      }
    } catch {
      // ignore
    }
  }, []);

  // Save to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          amountInput,
          fromCode,
          toCode,
          spreadPct,
          fixedFee,
          multiTargets,
          scenarioA,
          scenarioB,
        })
      );
    } catch {
      // ignore
    }
  }, [amountInput, fromCode, toCode, spreadPct, fixedFee, multiTargets, scenarioA, scenarioB]);

  // Load history series when tab is 'history' or pair/range changes
  useEffect(() => {
    if (activeTab !== "history") return;
    let active = true;
    setIsLoadingHistory(true);
    fetchHistoricalTimeSeries(fromCode, toCode, historyRange)
      .then((res) => {
        if (active) {
          setHistoryPoints(res.points);
          setIsLoadingHistory(false);
        }
      })
      .catch(() => {
        if (active) setIsLoadingHistory(false);
      });
    return () => {
      active = false;
    };
  }, [activeTab, fromCode, toCode, historyRange]);

  // Normalized amount
  const parsedAmount = useMemo(() => {
    const clean = normalizeLocalizedNumber(amountInput);
    const n = parseFloat(clean);
    return Number.isFinite(n) && n >= 0 ? n : 0;
  }, [amountInput]);

  // Effective rates dictionary considering manual override
  const activeRates = useMemo(() => {
    if (!useManualRate || !manualRateInput) return snapshot.rates;
    const manualVal = parseFloat(normalizeLocalizedNumber(manualRateInput));
    if (!Number.isFinite(manualVal) || manualVal <= 0) return snapshot.rates;

    const copy = { ...snapshot.rates };
    const rateFrom = fromCode === "USD" ? 1.0 : copy[fromCode] || 1.0;
    copy[toCode] = rateFrom * manualVal;
    return copy;
  }, [snapshot.rates, useManualRate, manualRateInput, fromCode, toCode]);

  // Conversion calculations
  const forwardResult = useMemo(() => {
    return convertCurrency(
      parsedAmount,
      fromCode,
      toCode,
      activeRates,
      "USD",
      spreadPct,
      fixedFee
    );
  }, [parsedAmount, fromCode, toCode, activeRates, spreadPct, fixedFee]);

  const reverseResult = useMemo(() => {
    return convertTargetToSource(
      parsedAmount,
      fromCode,
      toCode,
      activeRates,
      "USD",
      spreadPct,
      fixedFee
    );
  }, [parsedAmount, fromCode, toCode, activeRates, spreadPct, fixedFee]);

  // Bank Markup calculation
  const parsedOfferedRate = useMemo(() => {
    if (!offeredRateInput) return forwardResult.midRate * 0.98;
    const n = parseFloat(normalizeLocalizedNumber(offeredRateInput));
    return Number.isFinite(n) && n > 0 ? n : forwardResult.midRate * 0.98;
  }, [offeredRateInput, forwardResult.midRate]);

  const bankMarkupResult = useMemo(() => {
    return calculateBankMarkup(
      forwardResult.midRate,
      parsedOfferedRate,
      parsedAmount,
      fixedFee
    );
  }, [forwardResult.midRate, parsedOfferedRate, parsedAmount, fixedFee]);

  // History stats
  const historyStats = useMemo(() => {
    return calculateHistoryStats(historyPoints);
  }, [historyPoints]);

  // History Line Series for LiveLineChart
  const historySeries = useMemo<LineSeriesDef[]>(() => {
    return [
      {
        id: "rate",
        label: `${fromCode} / ${toCode}`,
        color: "#2563eb",
        points: historyPoints.map((pt, idx) => ({
          x: idx,
          y: pt.rate,
        })),
      },
    ];
  }, [historyPoints, fromCode, toCode]);

  // Multi-target results
  const multiTargetRows = useMemo(() => {
    return multiTargets
      .filter((t) => t !== fromCode)
      .slice(0, CONVERTER_LIMITS.maxMultiTargets)
      .map((target) => {
        const midRate = calculateCrossRate(fromCode, target, activeRates, "USD") || 0;
        const converted = parsedAmount * midRate;
        return {
          code: target,
          flag: CURRENCY_FLAGS[target] || "🌐",
          midRate,
          converted,
          formattedRate: formatRateIntl(midRate),
          formattedConverted: formatCurrencyAmount(converted, target, locale),
        };
      });
  }, [multiTargets, fromCode, activeRates, parsedAmount, locale]);

  // Swap currencies
  const handleSwap = () => {
    setFromCode(toCode);
    setToCode(fromCode);
    if (useManualRate && manualRateInput) {
      const n = parseFloat(manualRateInput);
      if (n > 0) setManualRateInput((1 / n).toFixed(5));
    }
  };

  const handleCopyText = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopyFeedback(id);
      setTimeout(() => setCopyFeedback(null), 2000);
    } catch {
      // ignore
    }
  };

  // Preset Handlers
  const handleApplyPreset = (presetKey: string) => {
    switch (presetKey) {
      case "eurVsGbp":
        setFromCode("EUR");
        setToCode("GBP");
        setAmountInput("1000");
        setSpreadPct(0.5);
        setFixedFee(0);
        setActiveTab("convert");
        break;
      case "usdVsJpySpread":
        setFromCode("USD");
        setToCode("JPY");
        setAmountInput("1500");
        setSpreadPct(1.5);
        setFixedFee(0);
        setActiveTab("convert");
        break;
      case "sendVsReceive":
        setDirection("targetToSource");
        setAmountInput("1000");
        setActiveTab("convert");
        break;
      case "bankVsMidMarket":
        setActiveTab("markupCheck");
        setOfferedRateInput((forwardResult.midRate * 0.97).toFixed(4));
        break;
      case "travelVsRemittance":
        setScenarioA({
          amount: 2000,
          fromCode: "USD",
          toCode: "EUR",
          spreadPct: 3.5,
          fixedFee: 0,
        });
        setScenarioB({
          amount: 2000,
          fromCode: "USD",
          toCode: "EUR",
          spreadPct: 0.4,
          fixedFee: 3.5,
        });
        setActiveTab("compare");
        break;
    }
  };

  // Scenario Compare calculations
  const compareResA = useMemo(() => {
    return convertCurrency(
      scenarioA.amount,
      scenarioA.fromCode,
      scenarioA.toCode,
      snapshot.rates,
      "USD",
      scenarioA.spreadPct,
      scenarioA.fixedFee
    );
  }, [scenarioA, snapshot.rates]);

  const compareResB = useMemo(() => {
    return convertCurrency(
      scenarioB.amount,
      scenarioB.fromCode,
      scenarioB.toCode,
      snapshot.rates,
      "USD",
      scenarioB.spreadPct,
      scenarioB.fixedFee
    );
  }, [scenarioB, snapshot.rates]);

  const compareRows = useMemo<DeltaRow[]>(() => {
    return [
      {
        key: "netReceived",
        label: copy.outputs.netReceived,
        displayA: formatCurrencyAmount(compareResA.netTarget, scenarioA.toCode, locale),
        displayB: formatCurrencyAmount(compareResB.netTarget, scenarioB.toCode, locale),
        valueA: compareResA.netTarget,
        valueB: compareResB.netTarget,
        formatDelta: (diff) => formatCurrencyAmount(diff, scenarioB.toCode, locale),
        betterWhen: "higher",
      },
      {
        key: "midMarketRate",
        label: copy.outputs.midMarketRate,
        displayA: formatRateIntl(compareResA.midRate),
        displayB: formatRateIntl(compareResB.midRate),
        valueA: compareResA.midRate,
        valueB: compareResB.midRate,
        formatDelta: (diff) => formatRateIntl(diff),
        betterWhen: "neutral",
      },
      {
        key: "spreadFeeCost",
        label: copy.outputs.spreadFeeCost,
        displayA: formatCurrencyAmount(compareResA.spreadFee + compareResA.fixedFee, scenarioA.toCode, locale),
        displayB: formatCurrencyAmount(compareResB.spreadFee + compareResB.fixedFee, scenarioB.toCode, locale),
        valueA: compareResA.spreadFee + compareResA.fixedFee,
        valueB: compareResB.spreadFee + compareResB.fixedFee,
        formatDelta: (diff) => formatCurrencyAmount(diff, scenarioB.toCode, locale),
        betterWhen: "lower",
      },
      {
        key: "spreadPct",
        label: copy.labels.providerSpreadPct,
        displayA: `${scenarioA.spreadPct}%`,
        displayB: `${scenarioB.spreadPct}%`,
        valueA: scenarioA.spreadPct,
        valueB: scenarioB.spreadPct,
        formatDelta: (diff) => `${diff >= 0 ? "+" : ""}${diff.toFixed(2)}%`,
        betterWhen: "lower",
      },
    ];
  }, [compareResA, compareResB, scenarioA, scenarioB, copy, locale]);

  const handleCopyAToB = () => {
    setScenarioB({ ...scenarioA });
  };

  const handleReset = () => {
    setScenarioA({
      amount: 1000,
      fromCode: "USD",
      toCode: "EUR",
      spreadPct: 0.5,
      fixedFee: 0,
    });
    setScenarioB({
      amount: 1000,
      fromCode: "USD",
      toCode: "GBP",
      spreadPct: 1.5,
      fixedFee: 5,
    });
  };

  const allCurrencyCodes = useMemo(() => {
    const set = new Set([...POPULAR_CURRENCIES, ...Object.keys(BUNDLED_FALLBACK_RATES)]);
    return Array.from(set).sort();
  }, []);

  const inputClass =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100";
  const labelClass = "block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1";

  // Comparison panels
  const panelA = (
    <div className="space-y-3 text-xs">
      <div>
        <label className={labelClass}>{copy.labels.amount}</label>
        <input
          type="number"
          value={scenarioA.amount}
          onChange={(e) =>
            setScenarioA((p) => ({ ...p, amount: parseFloat(e.target.value) || 0 }))
          }
          className={inputClass}
          dir="ltr"
        />
      </div>
      <div>
        <label className={labelClass}>{copy.labels.toCurrency}</label>
        <select
          value={scenarioA.toCode}
          onChange={(e) => setScenarioA((p) => ({ ...p, toCode: e.target.value }))}
          className={inputClass}
        >
          {allCurrencyCodes.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>
      <div>
        <label className={labelClass}>{copy.labels.providerSpreadPct}</label>
        <input
          type="number"
          step={0.1}
          value={scenarioA.spreadPct}
          onChange={(e) =>
            setScenarioA((p) => ({ ...p, spreadPct: parseFloat(e.target.value) || 0 }))
          }
          className={inputClass}
          dir="ltr"
        />
      </div>
      <div>
        <label className={labelClass}>{copy.labels.fixedFee}</label>
        <input
          type="number"
          value={scenarioA.fixedFee}
          onChange={(e) =>
            setScenarioA((p) => ({ ...p, fixedFee: parseFloat(e.target.value) || 0 }))
          }
          className={inputClass}
          dir="ltr"
        />
      </div>
    </div>
  );

  const panelB = (
    <div className="space-y-3 text-xs">
      <div>
        <label className={labelClass}>{copy.labels.amount}</label>
        <input
          type="number"
          value={scenarioB.amount}
          onChange={(e) =>
            setScenarioB((p) => ({ ...p, amount: parseFloat(e.target.value) || 0 }))
          }
          className={inputClass}
          dir="ltr"
        />
      </div>
      <div>
        <label className={labelClass}>{copy.labels.toCurrency}</label>
        <select
          value={scenarioB.toCode}
          onChange={(e) => setScenarioB((p) => ({ ...p, toCode: e.target.value }))}
          className={inputClass}
        >
          {allCurrencyCodes.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>
      <div>
        <label className={labelClass}>{copy.labels.providerSpreadPct}</label>
        <input
          type="number"
          step={0.1}
          value={scenarioB.spreadPct}
          onChange={(e) =>
            setScenarioB((p) => ({ ...p, spreadPct: parseFloat(e.target.value) || 0 }))
          }
          className={inputClass}
          dir="ltr"
        />
      </div>
      <div>
        <label className={labelClass}>{copy.labels.fixedFee}</label>
        <input
          type="number"
          value={scenarioB.fixedFee}
          onChange={(e) =>
            setScenarioB((p) => ({ ...p, fixedFee: parseFloat(e.target.value) || 0 }))
          }
          className={inputClass}
          dir="ltr"
        />
      </div>
    </div>
  );

  // CSV Generator
  const generateCsvRows = (): CsvCell[][] => {
    const rows: CsvCell[][] = [
      [copy.csv.sectionSummary],
      ["Metric", "Value"],
      [copy.labels.amount, csvNum(parsedAmount), fromCode],
      [copy.labels.fromCurrency, fromCode],
      [copy.labels.toCurrency, toCode],
      [copy.outputs.midMarketRate, formatRateIntl(forwardResult.midRate)],
      [copy.outputs.inverseRate, formatRateIntl(forwardResult.inverseRate)],
      [copy.outputs.netReceived, csvNum(forwardResult.netTarget), toCode],
      [copy.outputs.spreadFeeCost, csvNum(forwardResult.spreadFee + forwardResult.fixedFee), toCode],
      [copy.outputs.effectiveRate, formatRateIntl(forwardResult.effectiveRate)],
      [],
      [copy.csv.sectionRates],
      ["Currency", "Rate to USD", "Status", "Date"],
      ...Object.entries(activeRates).slice(0, 30).map(([code, r]) => [code, csvNum(r), snapshot.status, snapshot.date]),
      [],
      [copy.csv.sectionMulti],
      ["Target Currency", "Exchange Rate", `Value for ${parsedAmount} ${fromCode}`],
      ...multiTargetRows.map((r) => [r.code, r.formattedRate, r.formattedConverted]),
      [],
      [copy.csv.sectionHistory],
      ["Date", `${fromCode} to ${toCode} Rate`],
      ...historyPoints.map((pt) => [pt.date, csvNum(pt.rate)]),
    ];
    return rows;
  };

  return (
    <div className={`space-y-6 ${isRtl ? "rtl" : "ltr"}`}>
      {/* Top Banner: Status, Date, Presets, and CSV */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white/70 p-4 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/60">
        <div className="flex flex-wrap items-center gap-2">
          {/* Live Status Badge */}
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              snapshot.status === "fresh"
                ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400"
                : snapshot.status === "cached"
                ? "bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-400"
                : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                snapshot.status === "fresh" ? "bg-emerald-500" : "bg-blue-500"
              }`}
            />
            {snapshot.status === "fresh"
              ? copy.labels.statusFresh
              : snapshot.status === "cached"
              ? copy.labels.statusCached
              : copy.labels.statusOffline}
          </span>

          <span className="text-xs text-slate-500">
            {copy.labels.ratesDateLabel}: <bdi dir="ltr">{snapshot.date}</bdi>
          </span>

          {/* Presets */}
          <div className="hidden sm:flex items-center gap-1.5 ml-2">
            <button
              type="button"
              onClick={() => handleApplyPreset("eurVsGbp")}
              className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              {copy.presets.eurVsGbp}
            </button>
            <button
              type="button"
              onClick={() => handleApplyPreset("bankVsMidMarket")}
              className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              {copy.presets.bankVsMidMarket}
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <CsvExportButton
            slug="currency-converter"
            label={copy.csv.exportLabel}
            getRows={generateCsvRows}
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-200 dark:border-slate-800">
        <nav className="flex space-x-2 sm:space-x-4 overflow-x-auto" aria-label="Tabs">
          {(["convert", "multiTarget", "history", "markupCheck", "compare"] as CurrencyConverterTab[]).map(
            (tabKey) => {
              const isActive = activeTab === tabKey;
              return (
                <button
                  key={tabKey}
                  type="button"
                  onClick={() => setActiveTab(tabKey)}
                  className={`whitespace-nowrap pb-3 px-3 text-sm font-semibold transition border-b-2 ${
                    isActive
                      ? "border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400"
                      : "border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                  }`}
                >
                  {copy.tabs[tabKey]}
                </button>
              );
            }
          )}
        </nav>
      </div>

      {/* TAB 1: Main Currency Converter */}
      {activeTab === "convert" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Form Column (5 cols) */}
            <div className="lg:col-span-5 space-y-5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {copy.sections.calculator}
              </h2>

              {/* Amount Input */}
              <div>
                <label htmlFor="curr-amount" className={labelClass}>
                  {direction === "sourceToTarget"
                    ? copy.labels.amount
                    : copy.labels.targetNeeded}
                </label>
                <div className="relative">
                  <input
                    id="curr-amount"
                    type="text"
                    inputMode="decimal"
                    value={amountInput}
                    onChange={(e) => setAmountInput(e.target.value)}
                    className={`${inputClass} text-lg font-bold pr-12`}
                    dir="ltr"
                    placeholder="1,000"
                  />
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-slate-400 text-xs font-bold">
                    {direction === "sourceToTarget" ? fromCode : toCode}
                  </div>
                </div>
              </div>

              {/* Currency Selector with Swap */}
              <div className="grid grid-cols-11 items-center gap-2">
                <div className="col-span-5">
                  <label htmlFor="curr-from" className={labelClass}>
                    {copy.labels.fromCurrency}
                  </label>
                  <div className="relative">
                    <select
                      id="curr-from"
                      value={fromCode}
                      onChange={(e) => setFromCode(e.target.value)}
                      className={inputClass}
                    >
                      {allCurrencyCodes.map((code) => (
                        <option key={code} value={code}>
                          {CURRENCY_FLAGS[code] || "🌐"} {code}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="col-span-1 flex justify-center pt-5">
                  <button
                    type="button"
                    onClick={handleSwap}
                    aria-label={copy.labels.swap}
                    title={copy.labels.swap}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 bg-white shadow-sm transition hover:bg-slate-100 hover:rotate-180 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
                  >
                    ⇄
                  </button>
                </div>

                <div className="col-span-5">
                  <label htmlFor="curr-to" className={labelClass}>
                    {copy.labels.toCurrency}
                  </label>
                  <div className="relative">
                    <select
                      id="curr-to"
                      value={toCode}
                      onChange={(e) => setToCode(e.target.value)}
                      className={inputClass}
                    >
                      {allCurrencyCodes.map((code) => (
                        <option key={code} value={code}>
                          {CURRENCY_FLAGS[code] || "🌐"} {code}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Direction Toggle */}
              <div>
                <label className={labelClass}>{copy.labels.modeDirection}</label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setDirection("sourceToTarget")}
                    className={`rounded-lg p-2 font-medium border text-left transition ${
                      direction === "sourceToTarget"
                        ? "border-blue-500 bg-blue-50/60 text-blue-700 dark:border-blue-500/60 dark:bg-blue-950/30 dark:text-blue-300"
                        : "border-slate-200 text-slate-600 dark:border-slate-800 dark:text-slate-400"
                    }`}
                  >
                    {copy.labels.sourceToTarget}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDirection("targetToSource")}
                    className={`rounded-lg p-2 font-medium border text-left transition ${
                      direction === "targetToSource"
                        ? "border-blue-500 bg-blue-50/60 text-blue-700 dark:border-blue-500/60 dark:bg-blue-950/30 dark:text-blue-300"
                        : "border-slate-200 text-slate-600 dark:border-slate-800 dark:text-slate-400"
                    }`}
                  >
                    {copy.labels.targetToSource}
                  </button>
                </div>
              </div>

              {/* Fee & Markup Inputs */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label htmlFor="curr-spread" className={labelClass}>
                    {copy.labels.providerSpreadPct}
                  </label>
                  <input
                    id="curr-spread"
                    type="number"
                    min={0}
                    max={50}
                    step={0.1}
                    value={spreadPct}
                    onChange={(e) => setSpreadPct(Math.max(0, parseFloat(e.target.value) || 0))}
                    className={inputClass}
                    dir="ltr"
                  />
                </div>
                <div>
                  <label htmlFor="curr-fee" className={labelClass}>
                    {copy.labels.fixedFee} ({CURRENCY_FLAGS[toCode] || ""} {toCode})
                  </label>
                  <input
                    id="curr-fee"
                    type="number"
                    min={0}
                    step={1}
                    value={fixedFee}
                    onChange={(e) => setFixedFee(Math.max(0, parseFloat(e.target.value) || 0))}
                    className={inputClass}
                    dir="ltr"
                  />
                </div>
              </div>

              {/* Manual Rate Toggle */}
              <div className="border-t border-slate-200 pt-3 dark:border-slate-800">
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="curr-use-manual" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {copy.labels.useManualRate}
                  </label>
                  <input
                    id="curr-use-manual"
                    type="checkbox"
                    checked={useManualRate}
                    onChange={(e) => setUseManualRate(e.target.checked)}
                    className="h-4 w-4 rounded text-blue-600 focus:ring-blue-500"
                  />
                </div>
                {useManualRate && (
                  <div>
                    <input
                      type="text"
                      inputMode="decimal"
                      placeholder={`1 ${fromCode} = ... ${toCode}`}
                      value={manualRateInput}
                      onChange={(e) => setManualRateInput(e.target.value)}
                      className={inputClass}
                      dir="ltr"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Results Column (7 cols) */}
            <div className="lg:col-span-7 space-y-6">
              {fromCode === toCode ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-slate-500 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                  {copy.labels.sameCurrencyNotice}
                </div>
              ) : (
                <>
                  {/* Hero Result Banner */}
                  <div className="rounded-2xl border border-blue-200/80 bg-gradient-to-br from-blue-50/60 to-indigo-50/30 p-6 shadow-sm dark:border-blue-900/40 dark:from-blue-950/20 dark:to-slate-900/40">
                    <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                      {direction === "sourceToTarget"
                        ? copy.outputs.netReceived
                        : copy.outputs.sourceRequired}
                    </span>

                    <div className="mt-2 flex flex-wrap items-baseline gap-2">
                      <span className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-slate-100 tabular-nums">
                        <bdi dir="ltr">
                          {direction === "sourceToTarget"
                            ? formatCurrencyAmount(forwardResult.netTarget, toCode, locale)
                            : formatCurrencyAmount(reverseResult.sourceRequired, fromCode, locale)}
                        </bdi>
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
                      <span>
                        <bdi dir="ltr">1 {fromCode} = {formatRateIntl(forwardResult.midRate)} {toCode}</bdi>
                      </span>
                      <span>•</span>
                      <span>
                        <bdi dir="ltr">1 {toCode} = {formatRateIntl(forwardResult.inverseRate)} {fromCode}</bdi>
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyText(
                            `${direction === "sourceToTarget" ? forwardResult.netTarget : reverseResult.sourceRequired}`,
                            "hero-result"
                          )
                        }
                        className="ml-auto text-blue-600 hover:text-blue-800 font-semibold dark:text-blue-400"
                      >
                        {copyFeedback === "hero-result" ? copy.labels.copied : copy.labels.copyResult}
                      </button>
                    </div>
                  </div>

                  {/* 4 Metric Cards */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
                      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {copy.outputs.midMarketRate}
                      </span>
                      <div className="mt-1 text-lg font-black text-slate-900 dark:text-slate-100 tabular-nums">
                        <bdi dir="ltr">{formatRateIntl(forwardResult.midRate)}</bdi>
                      </div>
                      <span className="text-[11px] text-slate-400">Official ECB / Mid</span>
                    </div>

                    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
                      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {copy.outputs.grossValue}
                      </span>
                      <div className="mt-1 text-lg font-black text-slate-900 dark:text-slate-100 tabular-nums">
                        <bdi dir="ltr">
                          {formatCurrencyAmount(forwardResult.grossTarget, toCode, locale)}
                        </bdi>
                      </div>
                      <span className="text-[11px] text-slate-400">0% fee value</span>
                    </div>

                    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
                      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {copy.outputs.spreadFeeCost}
                      </span>
                      <div className="mt-1 text-lg font-black text-rose-600 dark:text-rose-400 tabular-nums">
                        <bdi dir="ltr">
                          {formatCurrencyAmount(
                            forwardResult.spreadFee + forwardResult.fixedFee,
                            toCode,
                            locale
                          )}
                        </bdi>
                      </div>
                      <span className="text-[11px] text-slate-400">
                        {spreadPct}% + fee
                      </span>
                    </div>

                    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
                      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {copy.outputs.effectiveRate}
                      </span>
                      <div className="mt-1 text-lg font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
                        <bdi dir="ltr">{formatRateIntl(forwardResult.effectiveRate)}</bdi>
                      </div>
                      <span className="text-[11px] text-slate-400">Real rate delivered</span>
                    </div>
                  </div>

                  {/* Multi-Target Quick Preview */}
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/80 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                        {copy.tabs.multiTarget} ({parsedAmount} {fromCode})
                      </h3>
                      <button
                        type="button"
                        onClick={() => setActiveTab("multiTarget")}
                        className="text-xs font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400"
                      >
                        {copy.labels.manageMultiCurrencies} →
                      </button>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {multiTargetRows.slice(0, 4).map((row) => (
                        <div
                          key={row.code}
                          className="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800"
                        >
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                            <span>{row.flag}</span>
                            <span>{row.code}</span>
                          </div>
                          <div className="mt-1 text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                            <bdi dir="ltr">{row.formattedConverted}</bdi>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Multi-Currency Matrix */}
      {activeTab === "multiTarget" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/80 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  {copy.sections.multiResults}
                </h2>
                <p className="text-xs text-slate-500">
                  {parsedAmount} {fromCode} converted into top world currencies
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  <tr>
                    <th className="p-3">{copy.charts.colCurrency}</th>
                    <th className="p-3">{copy.charts.colRate}</th>
                    <th className="p-3">{copy.charts.colConverted}</th>
                    <th className="p-3 w-16"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {multiTargetRows.map((row) => (
                    <tr key={row.code} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="p-3 font-semibold text-slate-900 dark:text-slate-100">
                        <span className="mr-2">{row.flag}</span>
                        {row.code}
                      </td>
                      <td className="p-3 tabular-nums text-slate-600 dark:text-slate-400">
                        <bdi dir="ltr">1 {fromCode} = {row.formattedRate} {row.code}</bdi>
                      </td>
                      <td className="p-3 tabular-nums font-bold text-slate-900 dark:text-slate-100">
                        <bdi dir="ltr">{row.formattedConverted}</bdi>
                      </td>
                      <td className="p-3 text-center">
                        <button
                          type="button"
                          onClick={() => handleCopyText(row.formattedConverted, `copy-${row.code}`)}
                          className="text-xs text-blue-600 hover:text-blue-800 dark:text-blue-400 font-semibold"
                        >
                          {copyFeedback === `copy-${row.code}` ? copy.labels.copied : copy.labels.copyResult}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Historical Trend Charts */}
      {activeTab === "history" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/80 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  {copy.charts.historyTitle} ({fromCode} / {toCode})
                </h2>
                <p className="text-xs text-slate-500">
                  Historical rate movement and volatility analytics
                </p>
              </div>

              {/* Range Selector */}
              <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800 text-xs">
                {(["7D", "1M", "3M", "1Y", "5Y"] as HistoryRange[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setHistoryRange(r)}
                    className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                      historyRange === r
                        ? "bg-white text-blue-600 shadow-sm dark:bg-slate-700 dark:text-blue-400"
                        : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                    }`}
                  >
                    {copy.labels[`range${r}` as keyof typeof copy.labels]}
                  </button>
                ))}
              </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
              <div>
                <span className="text-xs text-slate-400 block">{copy.outputs.historyMin}</span>
                <span className="text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  <bdi dir="ltr">{formatRateIntl(historyStats.minRate)}</bdi>
                </span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block">{copy.outputs.historyMax}</span>
                <span className="text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  <bdi dir="ltr">{formatRateIntl(historyStats.maxRate)}</bdi>
                </span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block">{copy.outputs.historyAvg}</span>
                <span className="text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  <bdi dir="ltr">{formatRateIntl(historyStats.avgRate)}</bdi>
                </span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block">{copy.outputs.historyChange}</span>
                <span
                  className={`text-sm font-bold tabular-nums ${
                    historyStats.pctChange >= 0 ? "text-emerald-600" : "text-rose-600"
                  }`}
                >
                  <bdi dir="ltr">
                    {historyStats.pctChange >= 0 ? "+" : ""}
                    {historyStats.pctChange.toFixed(2)}%
                  </bdi>
                </span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block">{copy.outputs.historyVolatility}</span>
                <span className="text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  <bdi dir="ltr">{historyStats.volatilityPct.toFixed(2)}%</bdi>
                </span>
              </div>
            </div>

            {/* Live Chart */}
            <div className="w-full pt-2">
              {isLoadingHistory ? (
                <div className="flex h-64 items-center justify-center text-xs text-slate-400">
                  Loading rates...
                </div>
              ) : historyPoints.length > 0 ? (
                <LiveLineChart
                  title={`${copy.charts.historyTitle} (${fromCode} / ${toCode})`}
                  ariaLabel={copy.charts.historyTitle}
                  series={historySeries}
                  xLabel={copy.charts.xDate}
                  yLabel={copy.charts.yRate}
                  xFormat={(x) => historyPoints[Math.round(x)]?.date || ""}
                  yFormat={(y) => formatRateIntl(y, 3)}
                />
              ) : (
                <div className="flex h-64 items-center justify-center text-xs text-slate-400">
                  {copy.outputs.noHistoryData}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Bank Markup & Hidden Fee Checker */}
      {activeTab === "markupCheck" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/80 space-y-5">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {copy.sections.bankMarkup}
              </h2>
              <p className="text-xs text-slate-500">
                Compare the mid-market exchange rate against your bank or card's offered quote to calculate hidden margins.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>{copy.outputs.midMarketRate} (ECB Benchmark)</label>
                <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-bold text-slate-800 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-100">
                  <bdi dir="ltr">1 {fromCode} = {formatRateIntl(forwardResult.midRate)} {toCode}</bdi>
                </div>
              </div>

              <div>
                <label htmlFor="offered-rate" className={labelClass}>
                  {copy.labels.offeredRate}
                </label>
                <input
                  id="offered-rate"
                  type="text"
                  inputMode="decimal"
                  placeholder={formatRateIntl(forwardResult.midRate * 0.98)}
                  value={offeredRateInput}
                  onChange={(e) => setOfferedRateInput(e.target.value)}
                  className={inputClass}
                  dir="ltr"
                />
              </div>
            </div>

            {/* Markup Results Banner */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-5 rounded-xl bg-gradient-to-br from-amber-50 to-orange-50/40 border border-amber-200 dark:border-amber-900/40 dark:from-amber-950/20 dark:to-slate-900">
              <div>
                <span className="text-xs font-semibold text-amber-800 dark:text-amber-400">
                  {copy.outputs.markupPct}
                </span>
                <div className="mt-1 text-2xl font-black text-amber-900 dark:text-amber-200 tabular-nums">
                  <bdi dir="ltr">{bankMarkupResult.markupPct.toFixed(2)}%</bdi>
                </div>
              </div>

              <div>
                <span className="text-xs font-semibold text-amber-800 dark:text-amber-400">
                  {copy.outputs.extraCostTarget}
                </span>
                <div className="mt-1 text-xl font-bold text-amber-900 dark:text-amber-200 tabular-nums">
                  <bdi dir="ltr">
                    {formatCurrencyAmount(bankMarkupResult.extraCostTarget, toCode, locale)}
                  </bdi>
                </div>
              </div>

              <div>
                <span className="text-xs font-semibold text-amber-800 dark:text-amber-400">
                  {copy.outputs.totalCostWithFee}
                </span>
                <div className="mt-1 text-xl font-bold text-rose-600 dark:text-rose-400 tabular-nums">
                  <bdi dir="ltr">
                    {formatCurrencyAmount(bankMarkupResult.totalCostTarget, toCode, locale)}
                  </bdi>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: A/B Scenario Compare */}
      {activeTab === "compare" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
            <ScenarioCompare
              title={copy.compare.title}
              labelA={copy.labels.scenarioA}
              labelB={copy.labels.scenarioB}
              copyAToBLabel={copy.labels.copyAToB}
              resetLabel={copy.labels.reset}
              onCopyAToB={handleCopyAToB}
              onReset={handleReset}
              panelA={panelA}
              panelB={panelB}
              deltaTitle={copy.compare.deltaTitle}
              metricColLabel={copy.compare.metricCol}
              deltaColLabel={copy.compare.deltaCol}
              pctColLabel={copy.compare.pctCol}
              statusColLabel={copy.compare.statusCol}
              betterLabel={copy.compare.better}
              worseLabel={copy.compare.worse}
              sameLabel={copy.compare.same}
              rows={compareRows}
            />
          </div>
        </div>
      )}

      {/* Disclaimers & Methodology */}
      <div className="rounded-2xl border border-slate-200/60 bg-slate-50/70 p-4 text-xs text-slate-500 dark:border-slate-800/60 dark:bg-slate-900/40 space-y-1">
        <p className="font-semibold text-slate-700 dark:text-slate-300">
          ℹ️ {copy.labels.midMarketDisclaimer}
        </p>
        <p>{copy.labels.financialDisclaimer}</p>
      </div>
    </div>
  );
}

function useModernBundle(locale: LocaleCode) {
  return useMemo(() => getModernPhase9Bundle(locale), [locale]);
}
