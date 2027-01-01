"use client";

import React, { useEffect, useMemo, useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import { getModernPhase9Bundle } from "@/i18n/expansion/modern9";
import {
  DayCountConvention,
  HoldingPeriodMode,
  ROI_CAGR_LIMITS,
} from "@/lib/expansion/roiCagrConfig";
import {
  calculateRoiCagr,
  calculateTwr,
  calculateXirr,
  CashFlowItem,
  createDefaultCashFlows,
  createDefaultSubPeriods,
  parseCashFlowSpreadsheet,
  RoiCagrInput,
  SubPeriodItem,
} from "@/lib/expansion/roiCagrMath";
import {
  GroupedBarItem,
  LineSeriesDef,
  LiveBarChart,
  LiveLineChart,
} from "@/components/expansion/shared/LiveChart";
import { ScenarioCompare, type DeltaRow } from "@/components/expansion/shared/ScenarioCompare";
import { CsvExportButton, csvNum, type CsvCell } from "@/components/expansion/shared/CsvExportButton";
import { DonutChart, type SimpleChartSegment } from "@/components/viral/SimpleChart";

interface RoiCagrEnhancedProps {
  locale: LocaleCode;
}

const STORAGE_KEY = "functivo_roi_cagr_v1";

type ActiveTab = "roiCagr" | "xirr" | "twr" | "compare";

const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: "$",
  EUR: "€",
  GBP: "£",
  JPY: "¥",
  CAD: "CA$",
  AUD: "A$",
  CHF: "CHF",
  CNY: "¥",
  INR: "₹",
  BRL: "R$",
  TRY: "₺",
  SAR: "﷼",
  PKR: "₨",
  BDT: "৳",
  IDR: "Rp",
};

function numOrZero(v: string | number): number {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}

function formatMoney(amount: number, currency: string): string {
  const sym = CURRENCY_SYMBOLS[currency] || `${currency} `;
  const sign = amount < 0 ? "-" : "";
  const abs = Math.abs(amount);
  const decimals = ["JPY", "KRW", "IDR"].includes(currency) ? 0 : 2;
  return `${sign}${sym}${abs.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

function compactMoney(amount: number, currency: string): string {
  const sym = CURRENCY_SYMBOLS[currency] || "";
  const sign = amount < 0 ? "-" : "";
  const abs = Math.abs(amount);
  if (abs >= 1_000_000) return `${sign}${sym}${(abs / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${sign}${sym}${(abs / 1_000).toFixed(0)}k`;
  return `${sign}${sym}${Math.round(abs)}`;
}

function defaultInputA(): RoiCagrInput {
  return {
    initial: 15000,
    final: 28500,
    costs: 0,
    income: 0,
    periodMode: "years",
    years: 4,
    months: 48,
    days: 1460,
    startDate: "2023-01-01",
    endDate: "2027-01-01",
    dayCount: "actual365",
    inflationPct: 2.5,
    targetEndingValue: 35000,
    targetCagrPct: 15,
    targetYears: 5,
  };
}

function defaultInputB(): RoiCagrInput {
  return {
    initial: 15000,
    final: 32000,
    costs: 500,
    income: 1200,
    periodMode: "years",
    years: 5,
    months: 60,
    days: 1825,
    startDate: "2023-01-01",
    endDate: "2028-01-01",
    dayCount: "actual365",
    inflationPct: 3.0,
    targetEndingValue: 40000,
    targetCagrPct: 18,
    targetYears: 6,
  };
}

export default function RoiCagrEnhanced({ locale }: RoiCagrEnhancedProps) {
  const bundle = useModernBundle(locale);
  const copy = bundle.roiCagr;
  const isRtl = locale === "ar" || locale === "ur";

  // Tab State
  const [activeTab, setActiveTab] = useState<ActiveTab>("roiCagr");

  // Inputs
  const [currency, setCurrency] = useState<string>("USD");
  const [inputA, setInputA] = useState<RoiCagrInput>(defaultInputA);
  const [inputB, setInputB] = useState<RoiCagrInput>(defaultInputB);

  // Cash flows and Sub-periods
  const [cashFlows, setCashFlows] = useState<CashFlowItem[]>(createDefaultCashFlows);
  const [subPeriods, setSubPeriods] = useState<SubPeriodItem[]>(createDefaultSubPeriods);
  const [pasteText, setPasteText] = useState<string>("");
  const [showPasteBox, setShowPasteBox] = useState<boolean>(false);
  const [showDataTable, setShowDataTable] = useState<boolean>(false);
  const [copyNotice, setCopyNotice] = useState<boolean>(false);

  // Load from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.currency) setCurrency(parsed.currency);
        if (parsed.inputA) setInputA(parsed.inputA);
        if (parsed.inputB) setInputB(parsed.inputB);
        if (Array.isArray(parsed.cashFlows) && parsed.cashFlows.length > 0) {
          setCashFlows(parsed.cashFlows);
        }
        if (Array.isArray(parsed.subPeriods) && parsed.subPeriods.length > 0) {
          setSubPeriods(parsed.subPeriods);
        }
      }
    } catch {
      // Ignore parse error
    }
  }, []);

  // Save to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ currency, inputA, inputB, cashFlows, subPeriods })
      );
    } catch {
      // Ignore quota error
    }
  }, [currency, inputA, inputB, cashFlows, subPeriods]);

  // Math Calculations
  const resultA = useMemo(() => calculateRoiCagr(inputA), [inputA]);
  const resultB = useMemo(() => calculateRoiCagr(inputB), [inputB]);
  const xirrResult = useMemo(() => calculateXirr(cashFlows), [cashFlows]);
  const twrResult = useMemo(() => calculateTwr(subPeriods), [subPeriods]);

  // Handlers for Input A
  const patchInputA = <K extends keyof RoiCagrInput>(key: K, val: RoiCagrInput[K]) => {
    setInputA((prev) => ({ ...prev, [key]: val }));
  };

  const patchInputB = <K extends keyof RoiCagrInput>(key: K, val: RoiCagrInput[K]) => {
    setInputB((prev) => ({ ...prev, [key]: val }));
  };

  const handleCopyAToB = () => {
    setInputB({ ...inputA });
  };

  const handleReset = () => {
    setInputA(defaultInputA());
    setInputB(defaultInputB());
    setCashFlows(createDefaultCashFlows());
    setSubPeriods(createDefaultSubPeriods());
  };

  const handleApplyPreset = (presetKey: string) => {
    switch (presetKey) {
      case "investmentAvsB":
        setInputA({ ...defaultInputA(), initial: 10000, final: 16000, years: 5, costs: 0 });
        setInputB({ ...defaultInputB(), initial: 10000, final: 21000, years: 5, costs: 500 });
        setActiveTab("compare");
        break;
      case "holding3Vs5":
        setInputA({ ...inputA, years: 3 });
        setInputB({ ...inputA, years: 5 });
        setActiveTab("compare");
        break;
      case "withVsWithoutFees":
        setInputA({ ...inputA, costs: 0 });
        setInputB({ ...inputA, costs: 600 });
        setActiveTab("compare");
        break;
      case "lumpVsMonthly":
        setActiveTab("xirr");
        setCashFlows([
          { id: "p-1", date: "2023-01-01", amount: -10000, note: "Initial" },
          { id: "p-2", date: "2023-04-01", amount: -1000, note: "Monthly SIP" },
          { id: "p-3", date: "2023-07-01", amount: -1000, note: "Monthly SIP" },
          { id: "p-4", date: "2023-10-01", amount: -1000, note: "Monthly SIP" },
          { id: "p-5", date: "2024-01-01", amount: 16500, note: "Ending Valuation" },
        ]);
        break;
      case "nominalVsReal":
        setInputA({ ...inputA, inflationPct: 0 });
        setInputB({ ...inputA, inflationPct: 4.5 });
        setActiveTab("roiCagr");
        break;
    }
  };

  const handleCopySummary = async () => {
    const text = [
      `Functivo ROI & CAGR Analysis:`,
      `Initial: ${formatMoney(inputA.initial, currency)}`,
      `Final Value: ${formatMoney(inputA.final, currency)}`,
      `Duration: ${resultA.effectiveYears.toFixed(2)} years`,
      `Total ROI: ${resultA.roiPct.toFixed(2)}%`,
      `Annualized CAGR: ${resultA.cagrPct.toFixed(2)}%`,
      `Real CAGR (after ${inputA.inflationPct}% inflation): ${resultA.realCagrPct !== null ? `${resultA.realCagrPct.toFixed(2)}%` : "N/A"}`,
      `Capital Multiple (MOIC): ${resultA.moic.toFixed(2)}x`,
      `Net Gain: ${formatMoney(resultA.netGain, currency)}`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
      setCopyNotice(true);
      setTimeout(() => setCopyNotice(false), 2500);
    } catch {
      // Ignore
    }
  };

  // Cash flow handlers
  const handleAddCashFlow = () => {
    const lastDate = cashFlows[cashFlows.length - 1]?.date || "2024-01-01";
    setCashFlows((prev) => [
      ...prev,
      { id: `cf-${Date.now()}`, date: lastDate, amount: 1000, note: "" },
    ]);
  };

  const handleRemoveCashFlow = (id: string) => {
    setCashFlows((prev) => prev.filter((cf) => cf.id !== id));
  };

  const handleUpdateCashFlow = (id: string, patch: Partial<CashFlowItem>) => {
    setCashFlows((prev) => prev.map((cf) => (cf.id === id ? { ...cf, ...patch } : cf)));
  };

  const handleImportPasted = () => {
    if (!pasteText.trim()) return;
    const parsed = parseCashFlowSpreadsheet(pasteText);
    if (parsed.length > 0) {
      setCashFlows(parsed);
      setShowPasteBox(false);
      setPasteText("");
    }
  };

  // Sub-period handlers
  const handleAddSubPeriod = () => {
    setSubPeriods((prev) => [
      ...prev,
      {
        id: `sp-${Date.now()}`,
        name: `Period ${prev.length + 1}`,
        returnPct: 5.0,
        durationMonths: 6,
      },
    ]);
  };

  const handleRemoveSubPeriod = (id: string) => {
    setSubPeriods((prev) => prev.filter((sp) => sp.id !== id));
  };

  const handleUpdateSubPeriod = (id: string, patch: Partial<SubPeriodItem>) => {
    setSubPeriods((prev) => prev.map((sp) => (sp.id === id ? { ...sp, ...patch } : sp)));
  };

  // Trajectory series for LiveLineChart
  const trajectorySeries = useMemo<LineSeriesDef[]>(() => {
    return [
      {
        id: "nominal",
        label: copy.charts.cagrPathSeries,
        color: "#10b981",
        points: resultA.yearlyTrajectory.map((pt) => ({
          x: pt.year,
          y: Math.round(pt.impliedValue),
        })),
      },
      {
        id: "real",
        label: copy.charts.realPathSeries,
        color: "#6366f1",
        dashed: true,
        points: resultA.yearlyTrajectory.map((pt) => ({
          x: pt.year,
          y: Math.round(pt.realValue),
        })),
      },
    ];
  }, [resultA.yearlyTrajectory, copy.charts]);

  // Bar chart items for LiveBarChart
  const barChartItems = useMemo<GroupedBarItem[]>(() => {
    const items: GroupedBarItem[] = [
      {
        label: copy.charts.metricRoi,
        valueA: Number(resultA.roiPct.toFixed(2)),
      },
      {
        label: copy.charts.metricCagr,
        valueA: Number(resultA.cagrPct.toFixed(2)),
      },
    ];
    if (resultA.realCagrPct !== null) {
      items.push({
        label: copy.outputs.realCagr,
        valueA: Number(resultA.realCagrPct.toFixed(2)),
      });
    }
    if (xirrResult.ok && xirrResult.xirrPct !== null) {
      items.push({
        label: copy.charts.metricXirr,
        valueA: Number(xirrResult.xirrPct.toFixed(2)),
      });
    }
    if (twrResult.ok) {
      items.push({
        label: copy.charts.metricTwr,
        valueA: Number(twrResult.annualizedTwrPct.toFixed(2)),
      });
    }
    return items;
  }, [resultA, xirrResult, twrResult, copy]);

  // Capital Composition Donut Segments
  const donutSegments = useMemo<SimpleChartSegment[]>(() => {
    const init = Math.max(0, inputA.initial);
    const costs = Math.max(0, inputA.costs);
    const gain = Math.max(0, resultA.netGain);
    return [
      {
        label: copy.charts.initialCapitalSlice,
        value: init,
        displayValue: formatMoney(init, currency),
        color: "#0ea5e9",
      },
      {
        label: copy.charts.contributionsSlice,
        value: costs,
        displayValue: formatMoney(costs, currency),
        color: "#f59e0b",
      },
      {
        label: copy.charts.growthSlice,
        value: gain,
        displayValue: formatMoney(gain, currency),
        color: "#10b981",
      },
    ].filter((s) => s.value > 0);
  }, [inputA, resultA.netGain, copy.charts, currency]);

  // Scenario Compare Rows
  const compareRows = useMemo<DeltaRow[]>(() => {
    return [
      {
        key: "cagr",
        label: copy.outputs.cagr,
        displayA: `${resultA.cagrPct.toFixed(2)}%`,
        displayB: `${resultB.cagrPct.toFixed(2)}%`,
        valueA: resultA.cagrPct,
        valueB: resultB.cagrPct,
        formatDelta: (diff) => `${diff >= 0 ? "+" : ""}${diff.toFixed(2)}%`,
        betterWhen: "higher",
      },
      {
        key: "roi",
        label: copy.outputs.roi,
        displayA: `${resultA.roiPct.toFixed(2)}%`,
        displayB: `${resultB.roiPct.toFixed(2)}%`,
        valueA: resultA.roiPct,
        valueB: resultB.roiPct,
        formatDelta: (diff) => `${diff >= 0 ? "+" : ""}${diff.toFixed(2)}%`,
        betterWhen: "higher",
      },
      {
        key: "netGain",
        label: copy.outputs.netGain,
        displayA: formatMoney(resultA.netGain, currency),
        displayB: formatMoney(resultB.netGain, currency),
        valueA: resultA.netGain,
        valueB: resultB.netGain,
        formatDelta: (diff) => formatMoney(diff, currency),
        betterWhen: "higher",
      },
      {
        key: "moic",
        label: copy.outputs.moic,
        displayA: `${resultA.moic.toFixed(2)}x`,
        displayB: `${resultB.moic.toFixed(2)}x`,
        valueA: resultA.moic,
        valueB: resultB.moic,
        formatDelta: (diff) => `${diff >= 0 ? "+" : ""}${diff.toFixed(2)}x`,
        betterWhen: "higher",
      },
      {
        key: "years",
        label: copy.labels.years,
        displayA: `${resultA.effectiveYears.toFixed(2)}`,
        displayB: `${resultB.effectiveYears.toFixed(2)}`,
        valueA: resultA.effectiveYears,
        valueB: resultB.effectiveYears,
        formatDelta: (diff) => `${diff.toFixed(2)}`,
        betterWhen: "neutral",
      },
    ];
  }, [resultA, resultB, copy, currency]);

  // CSV Generator Function
  const generateCsvRows = (): CsvCell[][] => {
    const rows: CsvCell[][] = [
      [copy.csv.sectionSummary],
      ["Metric", "Scenario A", "Scenario B"],
      [copy.labels.initialInvestment, csvNum(inputA.initial), csvNum(inputB.initial)],
      [copy.labels.endingValue, csvNum(inputA.final), csvNum(inputB.final)],
      [copy.labels.additionalCosts, csvNum(inputA.costs), csvNum(inputB.costs)],
      [copy.labels.dividendsIncome, csvNum(inputA.income), csvNum(inputB.income)],
      [copy.labels.years, csvNum(resultA.effectiveYears), csvNum(resultB.effectiveYears)],
      [copy.outputs.roi, `${resultA.roiPct.toFixed(2)}%`, `${resultB.roiPct.toFixed(2)}%`],
      [copy.outputs.cagr, `${resultA.cagrPct.toFixed(2)}%`, `${resultB.cagrPct.toFixed(2)}%`],
      [
        copy.outputs.realCagr,
        resultA.realCagrPct !== null ? `${resultA.realCagrPct.toFixed(2)}%` : "N/A",
        resultB.realCagrPct !== null ? `${resultB.realCagrPct.toFixed(2)}%` : "N/A",
      ],
      [copy.outputs.moic, `${resultA.moic.toFixed(2)}x`, `${resultB.moic.toFixed(2)}x`],
      [copy.outputs.netGain, csvNum(resultA.netGain), csvNum(resultB.netGain)],
      [],
      [copy.csv.sectionCashFlows],
      ["Date", "Amount", "Note"],
      ...cashFlows.map((cf) => [cf.date, csvNum(cf.amount), cf.note || ""]),
      [],
      [copy.csv.sectionTrajectory],
      ["Year", "Nominal Implied Value", "Inflation-Adjusted Real Value"],
      ...resultA.yearlyTrajectory.map((pt) => [
        pt.year,
        csvNum(Math.round(pt.impliedValue)),
        csvNum(Math.round(pt.realValue)),
      ]),
    ];
    return rows;
  };

  const inputClass =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100";
  const labelClass = "block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1";

  // Comparison panel elements
  const panelA = (
    <div className="space-y-3 text-xs">
      <div>
        <label className={labelClass}>{copy.labels.initialInvestment}</label>
        <input
          type="number"
          value={inputA.initial}
          onChange={(e) => patchInputA("initial", numOrZero(e.target.value))}
          className={inputClass}
          dir="ltr"
        />
      </div>
      <div>
        <label className={labelClass}>{copy.labels.endingValue}</label>
        <input
          type="number"
          value={inputA.final}
          onChange={(e) => patchInputA("final", numOrZero(e.target.value))}
          className={inputClass}
          dir="ltr"
        />
      </div>
      <div>
        <label className={labelClass}>{copy.labels.years}</label>
        <input
          type="number"
          value={inputA.years}
          onChange={(e) => patchInputA("years", numOrZero(e.target.value))}
          className={inputClass}
          dir="ltr"
        />
      </div>
      <div>
        <label className={labelClass}>{copy.labels.additionalCosts}</label>
        <input
          type="number"
          value={inputA.costs}
          onChange={(e) => patchInputA("costs", numOrZero(e.target.value))}
          className={inputClass}
          dir="ltr"
        />
      </div>
    </div>
  );

  const panelB = (
    <div className="space-y-3 text-xs">
      <div>
        <label className={labelClass}>{copy.labels.initialInvestment}</label>
        <input
          type="number"
          value={inputB.initial}
          onChange={(e) => patchInputB("initial", numOrZero(e.target.value))}
          className={inputClass}
          dir="ltr"
        />
      </div>
      <div>
        <label className={labelClass}>{copy.labels.endingValue}</label>
        <input
          type="number"
          value={inputB.final}
          onChange={(e) => patchInputB("final", numOrZero(e.target.value))}
          className={inputClass}
          dir="ltr"
        />
      </div>
      <div>
        <label className={labelClass}>{copy.labels.years}</label>
        <input
          type="number"
          value={inputB.years}
          onChange={(e) => patchInputB("years", numOrZero(e.target.value))}
          className={inputClass}
          dir="ltr"
        />
      </div>
      <div>
        <label className={labelClass}>{copy.labels.additionalCosts}</label>
        <input
          type="number"
          value={inputB.costs}
          onChange={(e) => patchInputB("costs", numOrZero(e.target.value))}
          className={inputClass}
          dir="ltr"
        />
      </div>
    </div>
  );

  return (
    <div className={`space-y-6 ${isRtl ? "rtl" : "ltr"}`}>
      {/* Top Controls: Currency & Preset Scenarios & CSV */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white/70 p-4 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/60">
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="currency-select" className="text-xs font-semibold text-slate-600 dark:text-slate-400">
            {copy.labels.currency}:
          </label>
          <select
            id="currency-select"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 shadow-sm focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            {Object.keys(CURRENCY_SYMBOLS).map((c) => (
              <option key={c} value={c}>
                {c} ({CURRENCY_SYMBOLS[c]})
              </option>
            ))}
          </select>

          {/* Quick Presets */}
          <div className="hidden sm:flex items-center gap-1.5">
            <span className="text-[11px] font-medium text-slate-400">|</span>
            <button
              type="button"
              onClick={() => handleApplyPreset("investmentAvsB")}
              className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              {copy.presets.investmentAvsB}
            </button>
            <button
              type="button"
              onClick={() => handleApplyPreset("nominalVsReal")}
              className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              {copy.presets.nominalVsReal}
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopySummary}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            {copyNotice ? copy.labels.copied : copy.labels.copySummary}
          </button>
          <CsvExportButton
            slug="roi-cagr"
            label={copy.csv.exportLabel}
            getRows={generateCsvRows}
          />
        </div>
      </div>

      {/* Modern Tabs */}
      <div className="border-b border-slate-200 dark:border-slate-800">
        <nav className="flex space-x-2 sm:space-x-4 overflow-x-auto" aria-label="Tabs">
          {(["roiCagr", "xirr", "twr", "compare"] as ActiveTab[]).map((tabKey) => {
            const isActive = activeTab === tabKey;
            return (
              <button
                key={tabKey}
                type="button"
                onClick={() => setActiveTab(tabKey)}
                className={`whitespace-nowrap pb-3 px-3 text-sm font-semibold transition border-b-2 ${
                  isActive
                    ? "border-emerald-600 text-emerald-600 dark:border-emerald-400 dark:text-emerald-400"
                    : "border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                }`}
              >
                {copy.tabs[tabKey]}
              </button>
            );
          })}
        </nav>
      </div>

      {/* TAB 1: ROI & CAGR Single Investment */}
      {activeTab === "roiCagr" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Input Form Column (5 cols) */}
            <div className="lg:col-span-5 space-y-5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {copy.sections.singleInvestment}
              </h2>

              {/* Capital Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="roi-initial" className={labelClass}>
                    {copy.labels.initialInvestment} ({CURRENCY_SYMBOLS[currency]})
                  </label>
                  <input
                    id="roi-initial"
                    type="number"
                    min={ROI_CAGR_LIMITS.minInitial}
                    step={100}
                    value={inputA.initial}
                    onChange={(e) => patchInputA("initial", numOrZero(e.target.value))}
                    className={inputClass}
                    dir="ltr"
                  />
                </div>

                <div>
                  <label htmlFor="roi-final" className={labelClass}>
                    {copy.labels.endingValue} ({CURRENCY_SYMBOLS[currency]})
                  </label>
                  <input
                    id="roi-final"
                    type="number"
                    min={0}
                    step={100}
                    value={inputA.final}
                    onChange={(e) => patchInputA("final", numOrZero(e.target.value))}
                    className={inputClass}
                    dir="ltr"
                  />
                </div>
              </div>

              {/* Costs & Income */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="roi-costs" className={labelClass}>
                    {copy.labels.additionalCosts}
                  </label>
                  <input
                    id="roi-costs"
                    type="number"
                    min={0}
                    step={50}
                    value={inputA.costs}
                    onChange={(e) => patchInputA("costs", numOrZero(e.target.value))}
                    className={inputClass}
                    dir="ltr"
                  />
                </div>

                <div>
                  <label htmlFor="roi-income" className={labelClass}>
                    {copy.labels.dividendsIncome}
                  </label>
                  <input
                    id="roi-income"
                    type="number"
                    min={0}
                    step={50}
                    value={inputA.income}
                    onChange={(e) => patchInputA("income", numOrZero(e.target.value))}
                    className={inputClass}
                    dir="ltr"
                  />
                </div>
              </div>

              {/* Holding Period Mode Selector */}
              <div>
                <label className={labelClass}>{copy.labels.periodMode}</label>
                <div className="grid grid-cols-4 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs">
                  {(["years", "months", "days", "dates"] as HoldingPeriodMode[]).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => patchInputA("periodMode", mode)}
                      className={`py-1.5 font-medium rounded-lg transition ${
                        inputA.periodMode === mode
                          ? "bg-white text-emerald-600 shadow-sm dark:bg-slate-700 dark:text-emerald-400"
                          : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                      }`}
                    >
                      {copy.options[`${mode}Mode` as keyof typeof copy.options]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Dynamic Period Inputs */}
              {inputA.periodMode === "years" && (
                <div>
                  <label htmlFor="roi-years" className={labelClass}>
                    {copy.labels.years}
                  </label>
                  <input
                    id="roi-years"
                    type="number"
                    min={0.01}
                    max={ROI_CAGR_LIMITS.maxYears}
                    step={0.5}
                    value={inputA.years}
                    onChange={(e) => patchInputA("years", numOrZero(e.target.value))}
                    className={inputClass}
                    dir="ltr"
                  />
                </div>
              )}

              {inputA.periodMode === "months" && (
                <div>
                  <label htmlFor="roi-months" className={labelClass}>
                    {copy.labels.months}
                  </label>
                  <input
                    id="roi-months"
                    type="number"
                    min={1}
                    step={1}
                    value={inputA.months}
                    onChange={(e) => patchInputA("months", numOrZero(e.target.value))}
                    className={inputClass}
                    dir="ltr"
                  />
                </div>
              )}

              {inputA.periodMode === "days" && (
                <div>
                  <label htmlFor="roi-days" className={labelClass}>
                    {copy.labels.days}
                  </label>
                  <input
                    id="roi-days"
                    type="number"
                    min={1}
                    step={10}
                    value={inputA.days}
                    onChange={(e) => patchInputA("days", numOrZero(e.target.value))}
                    className={inputClass}
                    dir="ltr"
                  />
                </div>
              )}

              {inputA.periodMode === "dates" && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="roi-start-date" className={labelClass}>
                        {copy.labels.startDate}
                      </label>
                      <input
                        id="roi-start-date"
                        type="date"
                        value={inputA.startDate}
                        onChange={(e) => patchInputA("startDate", e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="roi-end-date" className={labelClass}>
                        {copy.labels.endDate}
                      </label>
                      <input
                        id="roi-end-date"
                        type="date"
                        value={inputA.endDate}
                        onChange={(e) => patchInputA("endDate", e.target.value)}
                        className={inputClass}
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="roi-day-count" className={labelClass}>
                      {copy.labels.dayCount}
                    </label>
                    <select
                      id="roi-day-count"
                      value={inputA.dayCount}
                      onChange={(e) =>
                        patchInputA("dayCount", e.target.value as DayCountConvention)
                      }
                      className={inputClass}
                    >
                      <option value="actual365">{copy.options.actual365}</option>
                      <option value="months12">{copy.options.months12}</option>
                    </select>
                  </div>
                </div>
              )}

              {/* Inflation Input */}
              <div>
                <label htmlFor="roi-inflation" className={labelClass}>
                  {copy.labels.inflationRate}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="roi-inflation"
                    type="number"
                    min={ROI_CAGR_LIMITS.minInflation}
                    max={ROI_CAGR_LIMITS.maxInflation}
                    step={0.1}
                    value={inputA.inflationPct}
                    onChange={(e) => patchInputA("inflationPct", numOrZero(e.target.value))}
                    className={inputClass}
                    dir="ltr"
                  />
                  <span className="text-sm font-semibold text-slate-500">%</span>
                </div>
              </div>

              {/* Target Goal Tools Collapsible */}
              <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  {copy.sections.targetTools}
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="roi-target-value" className={labelClass}>
                      {copy.labels.targetValue}
                    </label>
                    <input
                      id="roi-target-value"
                      type="number"
                      min={0}
                      step={1000}
                      value={inputA.targetEndingValue}
                      onChange={(e) =>
                        patchInputA("targetEndingValue", numOrZero(e.target.value))
                      }
                      className={inputClass}
                      dir="ltr"
                    />
                  </div>
                  <div>
                    <label htmlFor="roi-target-years" className={labelClass}>
                      {copy.labels.targetYears}
                    </label>
                    <input
                      id="roi-target-years"
                      type="number"
                      min={1}
                      step={1}
                      value={inputA.targetYears}
                      onChange={(e) => patchInputA("targetYears", numOrZero(e.target.value))}
                      className={inputClass}
                      dir="ltr"
                    />
                  </div>
                </div>
                {resultA.requiredCagrForTargetValue !== null && (
                  <p className="mt-2 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                    {copy.outputs.requiredCagr}:{" "}
                    <bdi dir="ltr">{resultA.requiredCagrForTargetValue.toFixed(2)}%</bdi>
                  </p>
                )}
              </div>
            </div>

            {/* Results & Key Metrics Column (7 cols) */}
            <div className="lg:col-span-7 space-y-6">
              {/* Warnings */}
              {resultA.isExtrapolatedShortPeriod && (
                <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300">
                  ⚠️ {copy.labels.extrapolatedWarning}
                </div>
              )}

              {/* Metric Cards Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {copy.outputs.cagr}
                  </span>
                  <div className="mt-1 text-2xl font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
                    <bdi dir="ltr">{resultA.cagrPct.toFixed(2)}%</bdi>
                  </div>
                  <span className="text-[11px] text-slate-400">
                    {resultA.effectiveYears.toFixed(1)} {copy.outputs.yearsSuffix}
                  </span>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {copy.outputs.roi}
                  </span>
                  <div className="mt-1 text-2xl font-black text-blue-600 dark:text-blue-400 tabular-nums">
                    <bdi dir="ltr">{resultA.roiPct.toFixed(2)}%</bdi>
                  </div>
                  <span className="text-[11px] text-slate-400">
                    {copy.outputs.annualizedRoi}: <bdi dir="ltr">{resultA.annualizedRoiPct.toFixed(2)}%</bdi>
                  </span>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {copy.outputs.realCagr}
                  </span>
                  <div className="mt-1 text-2xl font-black text-indigo-600 dark:text-indigo-400 tabular-nums">
                    <bdi dir="ltr">
                      {resultA.realCagrPct !== null
                        ? `${resultA.realCagrPct.toFixed(2)}%`
                        : copy.outputs.notApplicable}
                    </bdi>
                  </div>
                  <span className="text-[11px] text-slate-400">
                    -{inputA.inflationPct}% inflation
                  </span>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {copy.outputs.moic}
                  </span>
                  <div className="mt-1 text-2xl font-black text-amber-600 dark:text-amber-400 tabular-nums">
                    <bdi dir="ltr">{resultA.moic.toFixed(2)}x</bdi>
                  </div>
                  <span className="text-[11px] text-slate-400">
                    {formatMoney(resultA.netGain, currency)} net
                  </span>
                </div>
              </div>

              {/* Secondary Details Bar */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-2xl bg-slate-50 p-3 text-xs text-slate-600 dark:bg-slate-800/50 dark:text-slate-300">
                <div>
                  <span className="text-slate-400 block">{copy.outputs.doublingTime}:</span>
                  <span className="font-bold text-slate-900 dark:text-slate-100">
                    <bdi dir="ltr">
                      {resultA.doublingTimeYears !== null
                        ? `${resultA.doublingTimeYears.toFixed(2)} ${copy.outputs.yearsSuffix}`
                        : copy.outputs.notApplicable}
                    </bdi>
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">{copy.outputs.ruleOf72}:</span>
                  <span className="font-bold text-slate-900 dark:text-slate-100">
                    <bdi dir="ltr">
                      {resultA.ruleOf72Years !== null
                        ? `~${resultA.ruleOf72Years.toFixed(1)} ${copy.outputs.yearsSuffix}`
                        : copy.outputs.notApplicable}
                    </bdi>
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">{copy.outputs.totalInvested}:</span>
                  <span className="font-bold text-slate-900 dark:text-slate-100">
                    {formatMoney(resultA.totalInvestment, currency)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">{copy.outputs.totalReceived}:</span>
                  <span className="font-bold text-slate-900 dark:text-slate-100">
                    {formatMoney(resultA.totalValue, currency)}
                  </span>
                </div>
              </div>

              {/* Trajectory Line Chart */}
              <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {copy.charts.trajectoryTitle}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowDataTable((prev) => !prev)}
                    className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 dark:text-emerald-400"
                  >
                    {showDataTable ? copy.labels.hideDataTable : copy.labels.showDataTable}
                  </button>
                </div>

                <div className="w-full">
                  <LiveLineChart
                    title={copy.charts.trajectoryTitle}
                    ariaLabel={copy.charts.trajectoryTitle}
                    series={trajectorySeries}
                    xLabel={copy.charts.colYear}
                    yLabel={copy.charts.yAmount}
                    xFormat={(x) => `${copy.charts.colYear} ${x}`}
                    yFormat={(y) => compactMoney(y, currency)}
                  />
                </div>

                {/* Optional Data Table */}
                {showDataTable && (
                  <div className="mt-4 max-h-52 overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-800">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 sticky top-0">
                        <tr>
                          <th className="p-2">{copy.charts.colYear}</th>
                          <th className="p-2">{copy.charts.colImpliedValue}</th>
                          <th className="p-2">{copy.charts.colRealValue}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {resultA.yearlyTrajectory.map((pt) => (
                          <tr key={pt.year} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                            <td className="p-2 font-medium">{pt.year}</td>
                            <td className="p-2 tabular-nums">
                              {formatMoney(Math.round(pt.impliedValue), currency)}
                            </td>
                            <td className="p-2 tabular-nums text-slate-500">
                              {formatMoney(Math.round(pt.realValue), currency)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Bar & Donut Visuals */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
                  <LiveBarChart
                    title={copy.charts.comparisonBarTitle}
                    ariaLabel={copy.charts.comparisonBarTitle}
                    items={barChartItems}
                    labelA="%"
                    colorA="#10b981"
                    yFormat={(v) => `${v}%`}
                  />
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/80 flex items-center justify-center">
                  <DonutChart
                    segments={donutSegments}
                    centerLabel={copy.charts.capitalDonutTitle}
                    centerValue={formatMoney(resultA.totalValue, currency)}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: XIRR for Cash Flows */}
      {activeTab === "xirr" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/80 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  {copy.sections.cashFlows}
                </h2>
                <p className="text-xs text-slate-500">
                  {copy.labels.smoothCagrWarning}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowPasteBox((prev) => !prev)}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
                >
                  {copy.labels.pasteSpreadsheet}
                </button>
                <button
                  type="button"
                  onClick={handleAddCashFlow}
                  className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700"
                >
                  {copy.labels.addRow}
                </button>
              </div>
            </div>

            {/* Paste Box Modal/Expander */}
            {showPasteBox && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3 space-y-2 dark:border-emerald-900/40 dark:bg-emerald-950/20">
                <label className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                  {copy.labels.pasteSpreadsheet} (YYYY-MM-DD, Amount, Note):
                </label>
                <textarea
                  rows={4}
                  value={pasteText}
                  onChange={(e) => setPasteText(e.target.value)}
                  placeholder={copy.labels.pastePlaceholder}
                  className="w-full font-mono text-xs rounded-lg border border-slate-300 p-2 dark:border-slate-700 dark:bg-slate-900"
                />
                <button
                  type="button"
                  onClick={handleImportPasted}
                  className="rounded-lg bg-emerald-600 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  {copy.labels.importPasted}
                </button>
              </div>
            )}

            {/* XIRR Result Banner */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800">
              <div>
                <span className="text-xs text-slate-500">{copy.outputs.xirr}:</span>
                <div className="text-xl font-black text-emerald-600 dark:text-emerald-400">
                  {xirrResult.ok && xirrResult.xirrPct !== null ? (
                    <bdi dir="ltr">{xirrResult.xirrPct.toFixed(2)}%</bdi>
                  ) : (
                    copy.outputs.notApplicable
                  )}
                </div>
              </div>
              <div>
                <span className="text-xs text-slate-500">{copy.outputs.totalInvested}:</span>
                <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {formatMoney(xirrResult.totalInvested, currency)}
                </div>
              </div>
              <div>
                <span className="text-xs text-slate-500">{copy.outputs.totalReceived}:</span>
                <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {formatMoney(xirrResult.totalReceived, currency)}
                </div>
              </div>
              <div>
                <span className="text-xs text-slate-500">{copy.outputs.netGain}:</span>
                <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {formatMoney(xirrResult.netGain, currency)}
                </div>
              </div>
            </div>

            {/* Error & Warning Notices */}
            {!xirrResult.ok && xirrResult.error && (
              <div className="rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-300">
                ⚠️ {copy.errors[xirrResult.error as keyof typeof copy.errors] || xirrResult.error}
              </div>
            )}
            {xirrResult.multipleSignChangesWarning && (
              <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300">
                ⚠️ {copy.labels.multipleIrrsWarning}
              </div>
            )}

            {/* Editable Cash Flow Rows */}
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  <tr>
                    <th className="p-2.5">{copy.labels.cashFlowDate}</th>
                    <th className="p-2.5">{copy.labels.cashFlowAmount} ({CURRENCY_SYMBOLS[currency]})</th>
                    <th className="p-2.5">{copy.labels.cashFlowNote}</th>
                    <th className="p-2.5 w-16"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {cashFlows.map((cf) => (
                    <tr key={cf.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                      <td className="p-2">
                        <input
                          type="date"
                          value={cf.date}
                          onChange={(e) => handleUpdateCashFlow(cf.id, { date: e.target.value })}
                          className="w-full rounded-md border border-slate-300 p-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="number"
                          step={100}
                          value={cf.amount}
                          onChange={(e) =>
                            handleUpdateCashFlow(cf.id, { amount: numOrZero(e.target.value) })
                          }
                          className="w-full rounded-md border border-slate-300 p-1.5 text-xs font-mono dark:border-slate-700 dark:bg-slate-900"
                          dir="ltr"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={cf.note || ""}
                          placeholder="Note / description"
                          onChange={(e) => handleUpdateCashFlow(cf.id, { note: e.target.value })}
                          className="w-full rounded-md border border-slate-300 p-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                        />
                      </td>
                      <td className="p-2 text-center">
                        <button
                          type="button"
                          onClick={() => handleRemoveCashFlow(cf.id)}
                          className="text-xs text-rose-500 hover:text-rose-700 font-semibold"
                        >
                          {copy.labels.removeRow}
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

      {/* TAB 3: Time-Weighted Return (TWR) */}
      {activeTab === "twr" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/80 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  {copy.sections.subPeriods}
                </h2>
                <p className="text-xs text-slate-500">
                  {copy.labels.twrExplainer}
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddSubPeriod}
                className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700"
              >
                {copy.labels.addSubPeriod}
              </button>
            </div>

            {/* Results Overview */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800">
              <div>
                <span className="text-xs text-slate-500">{copy.outputs.twrCumulative}:</span>
                <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                  <bdi dir="ltr">{twrResult.cumulativeTwrPct.toFixed(2)}%</bdi>
                </div>
              </div>
              <div>
                <span className="text-xs text-slate-500">{copy.outputs.twrAnnualized}:</span>
                <div className="text-2xl font-black text-blue-600 dark:text-blue-400">
                  <bdi dir="ltr">{twrResult.annualizedTwrPct.toFixed(2)}%</bdi>
                </div>
              </div>
              <div>
                <span className="text-xs text-slate-500">{copy.labels.years}:</span>
                <div className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  {twrResult.totalYears.toFixed(2)} {copy.outputs.yearsSuffix}
                </div>
              </div>
            </div>

            {/* Sub-Periods Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  <tr>
                    <th className="p-2.5">{copy.labels.subPeriodName}</th>
                    <th className="p-2.5">{copy.labels.subPeriodReturn} (%)</th>
                    <th className="p-2.5">{copy.labels.subPeriodMonths}</th>
                    <th className="p-2.5 w-16"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {subPeriods.map((sp) => (
                    <tr key={sp.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                      <td className="p-2">
                        <input
                          type="text"
                          value={sp.name}
                          onChange={(e) => handleUpdateSubPeriod(sp.id, { name: e.target.value })}
                          className="w-full rounded-md border border-slate-300 p-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="number"
                          step={0.1}
                          value={sp.returnPct}
                          onChange={(e) =>
                            handleUpdateSubPeriod(sp.id, {
                              returnPct: numOrZero(e.target.value),
                            })
                          }
                          className="w-full rounded-md border border-slate-300 p-1.5 text-xs font-mono dark:border-slate-700 dark:bg-slate-900"
                          dir="ltr"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="number"
                          min={1}
                          step={1}
                          value={sp.durationMonths}
                          onChange={(e) =>
                            handleUpdateSubPeriod(sp.id, {
                              durationMonths: numOrZero(e.target.value),
                            })
                          }
                          className="w-full rounded-md border border-slate-300 p-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                          dir="ltr"
                        />
                      </td>
                      <td className="p-2 text-center">
                        <button
                          type="button"
                          onClick={() => handleRemoveSubPeriod(sp.id)}
                          className="text-xs text-rose-500 hover:text-rose-700 font-semibold"
                        >
                          {copy.labels.removeRow}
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

      {/* TAB 4: A/B Scenario Compare */}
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
          ℹ️ {copy.labels.formulaNote}
        </p>
        <p>{copy.labels.planningDisclaimer}</p>
        <p>{copy.labels.privacyNote}</p>
      </div>
    </div>
  );
}

function useModernBundle(locale: LocaleCode) {
  return useMemo(() => getModernPhase9Bundle(locale), [locale]);
}
