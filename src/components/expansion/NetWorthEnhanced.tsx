"use client";

import React, { useEffect, useMemo, useState } from "react";
import { getModernPhase8Bundle } from "@/i18n/expansion/modern8";
import type { LocaleCode } from "@/i18n/translations";
import {
  ASSET_CATEGORY_KEYS,
  ASSET_CATEGORY_META,
  CURRENCY_META,
  LIABILITY_CATEGORY_KEYS,
  LIABILITY_CATEGORY_META,
  NET_WORTH_ASSUMPTIONS,
  SCF_2022_BENCHMARKS,
  type AssetCategoryKey,
  type CurrencyCode,
  type LiabilityCategoryKey,
} from "@/lib/expansion/netWorthConfig";
import {
  calculateNetWorth,
  createAssetRow,
  createDefaultNetWorthScenarioA,
  createDefaultNetWorthScenarioB,
  createLiabilityRow,
  formatMoneyIntl,
  type AssetRowInput,
  type LiabilityRowInput,
  type NetWorthScenarioInput,
} from "@/lib/expansion/netWorthMath";
import { LiveBarChart, LiveLineChart } from "@/components/expansion/shared/LiveChart";
import { ScenarioCompare, type DeltaRow } from "@/components/expansion/shared/ScenarioCompare";
import { CsvExportButton, csvNum, type CsvCell } from "@/components/expansion/shared/CsvExportButton";
import { DonutChart } from "@/components/viral/SimpleChart";

interface NetWorthEnhancedProps {
  locale: LocaleCode;
}

const STORAGE_KEY = "functivo_net_worth_v1";

function numOrZero(val: string): number {
  const n = Number(val);
  return Number.isFinite(n) ? n : 0;
}

function compactMoney(val: number, symbol: string): string {
  if (!Number.isFinite(val)) return "0";
  const sign = val < 0 ? "-" : "";
  const abs = Math.abs(val);
  if (abs >= 1_000_000) return `${sign}${symbol}${(abs / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${sign}${symbol}${(abs / 1_000).toFixed(0)}k`;
  return `${sign}${symbol}${Math.round(abs)}`;
}

function ScenarioQuickEditor({
  prefix,
  state,
  onChange,
  copy,
  locale,
}: {
  prefix: string;
  state: NetWorthScenarioInput;
  onChange: (next: NetWorthScenarioInput) => void;
  copy: ReturnType<typeof getModernPhase8Bundle>["netWorth"];
  locale: LocaleCode;
}) {
  const inputCls =
    "w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 tabular-nums focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20 dark:border-slate-700 dark:bg-[#0b1521] dark:text-slate-100";
  const labelCls = "mb-1 block text-[11px] font-medium text-slate-700 dark:text-slate-300";

  const updateAssetAmount = (id: string, amount: number) => {
    onChange({
      ...state,
      assets: state.assets.map((a) => (a.id === id ? { ...a, amount: Math.max(0, amount) } : a)),
    });
  };

  const updateAssetGrowth = (id: string, annualGrowthPct: number) => {
    onChange({
      ...state,
      assets: state.assets.map((a) => (a.id === id ? { ...a, annualGrowthPct } : a)),
    });
  };

  const updateLiabilityAmount = (id: string, amount: number) => {
    onChange({
      ...state,
      liabilities: state.liabilities.map((l) =>
        l.id === id ? { ...l, amount: Math.max(0, amount) } : l
      ),
    });
  };

  const updateLiabilityPayment = (id: string, monthlyPayment: number) => {
    onChange({
      ...state,
      liabilities: state.liabilities.map((l) =>
        l.id === id ? { ...l, monthlyPayment: Math.max(0, monthlyPayment) } : l
      ),
    });
  };

  const res = useMemo(() => calculateNetWorth(state), [state]);
  const fmt = (v: number) => formatMoneyIntl(v, state.currency, locale);

  return (
    <div className="space-y-3 text-xs">
      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label htmlFor={`${prefix}-projYrs`} className={labelCls}>
            {copy.labels.projectionYears}
          </label>
          <input
            id={`${prefix}-projYrs`}
            type="number"
            min={NET_WORTH_ASSUMPTIONS.minYears}
            max={NET_WORTH_ASSUMPTIONS.maxYears}
            dir="ltr"
            className={inputCls}
            value={state.projectionYears}
            onChange={(e) =>
              onChange({
                ...state,
                projectionYears: Math.min(
                  NET_WORTH_ASSUMPTIONS.maxYears,
                  Math.max(NET_WORTH_ASSUMPTIONS.minYears, numOrZero(e.target.value))
                ),
              })
            }
          />
        </div>
        <div>
          <label htmlFor={`${prefix}-contrib`} className={labelCls}>
            {copy.labels.monthlyContribution}
          </label>
          <input
            id={`${prefix}-contrib`}
            type="number"
            min={0}
            step={50}
            dir="ltr"
            className={inputCls}
            value={state.monthlyContribution}
            onChange={(e) =>
              onChange({ ...state, monthlyContribution: Math.max(0, numOrZero(e.target.value)) })
            }
          />
        </div>
        <div>
          <label htmlFor={`${prefix}-infl`} className={labelCls}>
            {copy.labels.inflationRate}
          </label>
          <input
            id={`${prefix}-infl`}
            type="number"
            min={0}
            max={25}
            step={0.1}
            dir="ltr"
            className={inputCls}
            value={state.inflationPct}
            onChange={(e) =>
              onChange({ ...state, inflationPct: Math.max(0, numOrZero(e.target.value)) })
            }
          />
        </div>
        <div>
          <label htmlFor={`${prefix}-goal`} className={labelCls}>
            {copy.labels.goalNetWorth}
          </label>
          <input
            id={`${prefix}-goal`}
            type="number"
            min={0}
            step={10000}
            dir="ltr"
            className={inputCls}
            value={state.goalNetWorth}
            onChange={(e) =>
              onChange({ ...state, goalNetWorth: Math.max(0, numOrZero(e.target.value)) })
            }
          />
        </div>
      </div>

      <div className="space-y-1.5 rounded-lg border border-slate-200/80 bg-white/75 p-2.5 dark:border-slate-800 dark:bg-[#08111a]/60">
        <div className="font-semibold text-slate-700 dark:text-slate-200">
          {copy.sections.assets}
        </div>
        {state.assets.map((a) => (
          <div key={a.id} className="grid grid-cols-12 items-center gap-1.5">
            <span className="col-span-5 truncate text-[11px] text-slate-600 dark:text-slate-300">
              {a.name || copy.assetCategories[a.category]}
            </span>
            <input
              type="number"
              min={0}
              step={500}
              dir="ltr"
              aria-label={`${a.name} ${copy.labels.amount}`}
              className={`col-span-4 ${inputCls}`}
              value={a.amount}
              onChange={(e) => updateAssetAmount(a.id, numOrZero(e.target.value))}
            />
            <input
              type="number"
              min={-50}
              max={100}
              step={0.5}
              dir="ltr"
              aria-label={`${a.name} ${copy.labels.annualGrowth}`}
              className={`col-span-3 ${inputCls}`}
              value={a.annualGrowthPct}
              onChange={(e) => updateAssetGrowth(a.id, numOrZero(e.target.value))}
            />
          </div>
        ))}
      </div>

      <div className="space-y-1.5 rounded-lg border border-slate-200/80 bg-white/75 p-2.5 dark:border-slate-800 dark:bg-[#08111a]/60">
        <div className="font-semibold text-slate-700 dark:text-slate-200">
          {copy.sections.liabilities}
        </div>
        {state.liabilities.map((l) => (
          <div key={l.id} className="grid grid-cols-12 items-center gap-1.5">
            <span className="col-span-5 truncate text-[11px] text-slate-600 dark:text-slate-300">
              {l.name || copy.liabilityCategories[l.category]}
            </span>
            <input
              type="number"
              min={0}
              step={500}
              dir="ltr"
              aria-label={`${l.name} ${copy.labels.amount}`}
              className={`col-span-4 ${inputCls}`}
              value={l.amount}
              onChange={(e) => updateLiabilityAmount(l.id, numOrZero(e.target.value))}
            />
            <input
              type="number"
              min={0}
              step={25}
              dir="ltr"
              aria-label={`${l.name} ${copy.labels.monthlyPayment}`}
              className={`col-span-3 ${inputCls}`}
              value={l.monthlyPayment}
              onChange={(e) => updateLiabilityPayment(l.id, numOrZero(e.target.value))}
            />
          </div>
        ))}
      </div>

      {res.ok && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-100/80 px-2.5 py-1.5 text-[11px] dark:bg-slate-900/60">
          <span className="text-slate-600 dark:text-slate-300">{copy.outputs.netWorth}:</span>
          <bdi
            dir="ltr"
            className={`font-bold tabular-nums ${
              res.netWorth < 0
                ? "text-rose-700 dark:text-rose-300"
                : "text-emerald-700 dark:text-emerald-300"
            }`}
          >
            {fmt(res.netWorth)}
          </bdi>
        </div>
      )}
    </div>
  );
}

export function NetWorthEnhanced({ locale }: NetWorthEnhancedProps) {
  const bundle = getModernPhase8Bundle(locale);
  const copy = bundle.netWorth;

  const [activeTab, setActiveTab] = useState<"balanceSheet" | "projection" | "compare">(
    "balanceSheet"
  );
  const [scenarioA, setScenarioA] = useState<NetWorthScenarioInput>(
    createDefaultNetWorthScenarioA
  );
  const [scenarioB, setScenarioB] = useState<NetWorthScenarioInput>(
    createDefaultNetWorthScenarioB
  );
  const [showRealDollars, setShowRealDollars] = useState(true);
  const [showDataTable, setShowDataTable] = useState(false);
  const [copied, setCopied] = useState(false);

  // Restore saved scenarios cleanly from localStorage on mount
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<{
          scenarioA: NetWorthScenarioInput;
          scenarioB: NetWorthScenarioInput;
        }>;
        if (parsed.scenarioA && Array.isArray(parsed.scenarioA.assets)) {
          setScenarioA((prev) => ({ ...prev, ...parsed.scenarioA }));
        }
        if (parsed.scenarioB && Array.isArray(parsed.scenarioB.assets)) {
          setScenarioB((prev) => ({ ...prev, ...parsed.scenarioB }));
        }
      }
    } catch {
      // ignore localStorage read errors
    }
  }, []);

  // Debounced localStorage save (120ms)
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ scenarioA, scenarioB }));
      } catch {
        // ignore localStorage write errors
      }
    }, 120);
    return () => clearTimeout(t);
  }, [scenarioA, scenarioB]);

  const resA = useMemo(() => calculateNetWorth(scenarioA), [scenarioA]);
  const resB = useMemo(() => calculateNetWorth(scenarioB), [scenarioB]);

  const currMeta = CURRENCY_META[scenarioA.currency] ?? CURRENCY_META.USD;
  const fmtA = (val: number, decimals?: number) =>
    formatMoneyIntl(val, scenarioA.currency, locale, decimals);
  const fmtB = (val: number, decimals?: number) =>
    formatMoneyIntl(val, scenarioB.currency, locale, decimals);

  const patchA = <K extends keyof NetWorthScenarioInput>(
    key: K,
    value: NetWorthScenarioInput[K]
  ) => {
    setScenarioA((prev) => ({ ...prev, [key]: value }));
  };

  const addAssetRow = () => {
    if (scenarioA.assets.length >= NET_WORTH_ASSUMPTIONS.maxRowsPerSide) return;
    const id = `a-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const nextRow = createAssetRow(id, copy.assetCategories.cashChecking, "cashChecking", 5000);
    patchA("assets", [...scenarioA.assets, nextRow]);
  };

  const updateAssetRow = (id: string, patch: Partial<AssetRowInput>) => {
    patchA(
      "assets",
      scenarioA.assets.map((row) => {
        if (row.id !== id) return row;
        if (patch.category && patch.category !== row.category) {
          const meta = ASSET_CATEGORY_META[patch.category];
          return {
            ...row,
            ...patch,
            isLiquid: meta.defaultLiquid,
            annualGrowthPct: meta.defaultGrowthPct,
          };
        }
        return { ...row, ...patch };
      })
    );
  };

  const removeAssetRow = (id: string) => {
    if (scenarioA.assets.length <= 1) return;
    const nextAssets = scenarioA.assets.filter((r) => r.id !== id);
    const nextTarget =
      scenarioA.contributionTargetAssetId === id
        ? nextAssets[0]?.id ?? ""
        : scenarioA.contributionTargetAssetId;
    setScenarioA((prev) => ({
      ...prev,
      assets: nextAssets,
      contributionTargetAssetId: nextTarget,
    }));
  };

  const addLiabilityRow = () => {
    if (scenarioA.liabilities.length >= NET_WORTH_ASSUMPTIONS.maxRowsPerSide) return;
    const id = `l-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const nextRow = createLiabilityRow(
      id,
      copy.liabilityCategories.creditCards,
      "creditCards",
      1500,
      75
    );
    patchA("liabilities", [...scenarioA.liabilities, nextRow]);
  };

  const updateLiabilityRow = (id: string, patch: Partial<LiabilityRowInput>) => {
    patchA(
      "liabilities",
      scenarioA.liabilities.map((row) => {
        if (row.id !== id) return row;
        if (patch.category && patch.category !== row.category) {
          const meta = LIABILITY_CATEGORY_META[patch.category];
          return {
            ...row,
            ...patch,
            termGroup: meta.termGroup,
            annualRatePct: meta.defaultAprPct,
          };
        }
        return { ...row, ...patch };
      })
    );
  };

  const removeLiabilityRow = (id: string) => {
    patchA(
      "liabilities",
      scenarioA.liabilities.filter((r) => r.id !== id)
    );
  };

  const handleClearSaved = () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setScenarioA(createDefaultNetWorthScenarioA());
    setScenarioB(createDefaultNetWorthScenarioB());
  };

  const handleCopySummary = async () => {
    if (!resA.ok) return;
    const finalPt = resA.projection[resA.projection.length - 1];
    const lines = [
      copy.heading,
      `${copy.outputs.netWorth}: ${fmtA(resA.netWorth)} (${copy.outputs.liquidNetWorth}: ${fmtA(resA.liquidNetWorth)})`,
      `${copy.outputs.totalAssets}: ${fmtA(resA.totalAssets)} | ${copy.outputs.totalLiabilities}: ${fmtA(resA.totalLiabilities)}`,
      resA.debtToAssetRatio !== null
        ? `${copy.outputs.debtToAsset}: ${(resA.debtToAssetRatio * 100).toFixed(1)}%`
        : "",
      finalPt
        ? `${scenarioA.projectionYears} ${copy.outputs.yearsSuffix}: ${fmtA(finalPt.nominalNetWorth)} (${copy.charts.realSeries}: ${fmtA(finalPt.realNetWorth)})`
        : "",
    ].filter(Boolean);
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const applyWhatIfPreset = (
    preset:
      | "nowVsPayCard"
      | "keepVsSellCar"
      | "investVsMortgage"
      | "growth5Vs7"
      | "currentVsBuyHome"
  ) => {
    const base = createDefaultNetWorthScenarioA();
    if (preset === "nowVsPayCard") {
      setScenarioA(base);
      setScenarioB({
        ...base,
        assets: base.assets.map((a) =>
          a.id === "a-cash" ? { ...a, amount: Math.max(0, a.amount - 4500) } : a
        ),
        liabilities: base.liabilities.map((l) =>
          l.id === "l-card" ? { ...l, amount: 0, monthlyPayment: 0 } : l
        ),
        monthlyContribution: base.monthlyContribution + 250,
      });
    } else if (preset === "keepVsSellCar") {
      setScenarioA(base);
      setScenarioB({
        ...base,
        assets: base.assets
          .filter((a) => a.id !== "a-car")
          .map((a) => (a.id === "a-cash" ? { ...a, amount: a.amount + 8000 } : a)),
        liabilities: base.liabilities.map((l) =>
          l.id === "l-auto" ? { ...l, amount: 0, monthlyPayment: 0 } : l
        ),
        monthlyContribution: base.monthlyContribution + 380,
      });
    } else if (preset === "investVsMortgage") {
      setScenarioA({
        ...base,
        monthlyContribution: base.monthlyContribution + 500,
      });
      setScenarioB({
        ...base,
        liabilities: base.liabilities.map((l) =>
          l.id === "l-mortgage" ? { ...l, monthlyPayment: l.monthlyPayment + 500 } : l
        ),
      });
    } else if (preset === "growth5Vs7") {
      setScenarioA({
        ...base,
        assets: base.assets.map((a) =>
          a.category === "taxableBrokerage" || a.category === "retirementAccounts"
            ? { ...a, annualGrowthPct: 5 }
            : a
        ),
      });
      setScenarioB({
        ...base,
        assets: base.assets.map((a) =>
          a.category === "taxableBrokerage" || a.category === "retirementAccounts"
            ? { ...a, annualGrowthPct: 7 }
            : a
        ),
      });
    } else if (preset === "currentVsBuyHome") {
      const renterBase: NetWorthScenarioInput = {
        ...base,
        isHomeowner: false,
        assets: [
          createAssetRow("a-cash", "Cash & HYSA", "savingsEmergency", 95000),
          createAssetRow("a-brokerage", "Taxable Brokerage", "taxableBrokerage", 40000),
          createAssetRow("a-retire", "Retirement (401k / IRA)", "retirementAccounts", 74000),
        ],
        liabilities: [createLiabilityRow("l-auto", "Auto Loan", "autoLoans", 12000, 350)],
        contributionTargetAssetId: "a-brokerage",
      };
      setScenarioA(renterBase);
      setScenarioB({
        ...renterBase,
        isHomeowner: true,
        assets: [
          createAssetRow("a-cash", "Cash & HYSA", "savingsEmergency", 25000),
          createAssetRow("a-brokerage", "Taxable Brokerage", "taxableBrokerage", 40000),
          createAssetRow("a-retire", "Retirement (401k / IRA)", "retirementAccounts", 74000),
          createAssetRow("a-home", "Primary Home", "homeValue", 350000),
        ],
        liabilities: [
          createLiabilityRow("l-auto", "Auto Loan", "autoLoans", 12000, 350),
          createLiabilityRow("l-mortgage", "Primary Mortgage", "mortgage", 280000, 1850),
        ],
      });
    }
    setActiveTab("compare");
  };

  // Charts Data
  const assetDonutSegments = useMemo(
    () =>
      resA.assetBreakdown.map((item) => ({
        label: copy.assetCategories[item.category as AssetCategoryKey],
        value: item.amount,
        displayValue: fmtA(item.amount),
        color: item.color,
      })),
    [resA.assetBreakdown, copy.assetCategories, scenarioA.currency, locale]
  );

  const liabilityDonutSegments = useMemo(
    () =>
      resA.liabilityBreakdown.map((item) => ({
        label: copy.liabilityCategories[item.category as LiabilityCategoryKey],
        value: item.amount,
        displayValue: fmtA(item.amount),
        color: item.color,
      })),
    [resA.liabilityBreakdown, copy.liabilityCategories, scenarioA.currency, locale]
  );

  const barItems = useMemo(() => {
    const base = [
      { label: copy.charts.assetsBar, valueA: resA.totalAssets },
      { label: copy.charts.liabilitiesBar, valueA: resA.totalLiabilities },
      {
        label: copy.charts.netWorthBar,
        valueA: Math.max(0, resA.netWorth),
        sublabel: resA.netWorth < 0 ? fmtA(resA.netWorth) : undefined,
      },
    ];
    if (resA.benchmark) {
      base.push({
        label: copy.charts.ageMedianBar,
        valueA: Math.max(0, resA.benchmark.medianAmount),
        sublabel: fmtA(resA.benchmark.medianAmount),
      });
    }
    return base;
  }, [resA, copy.charts, scenarioA.currency, locale]);

  const projectionSeries = useMemo(() => {
    const out = [
      {
        id: "nominal",
        label: copy.charts.nominalSeries,
        color: "#10b981",
        fillColor: "#10b981",
        points: resA.projection.map((p) => ({ x: p.year, y: p.nominalNetWorth })),
      },
    ];
    if (showRealDollars) {
      out.push({
        id: "real",
        label: copy.charts.realSeries,
        color: "#0ea5e9",
        fillColor: "",
        dashed: true,
        points: resA.projection.map((p) => ({ x: p.year, y: p.realNetWorth })),
      } as typeof out[number] & { dashed?: boolean });
    }
    return out;
  }, [resA.projection, showRealDollars, copy.charts]);

  const compareLineSeries = useMemo(
    () => [
      {
        id: "scenA",
        label: copy.charts.scenarioALine,
        color: "#f59e0b",
        points: resA.projection.map((p) => ({ x: p.year, y: p.nominalNetWorth })),
      },
      {
        id: "scenB",
        label: copy.charts.scenarioBLine,
        color: "#0ea5e9",
        dashed: true,
        points: resB.projection.map((p) => ({ x: p.year, y: p.nominalNetWorth })),
      },
    ],
    [resA.projection, resB.projection, copy.charts]
  );

  const deltaRows: DeltaRow[] = useMemo(() => {
    const endA = resA.projection[resA.projection.length - 1];
    const endB = resB.projection[resB.projection.length - 1];
    return [
      {
        key: "nw",
        label: copy.outputs.netWorth,
        displayA: fmtA(resA.netWorth),
        displayB: fmtB(resB.netWorth),
        valueA: resA.netWorth,
        valueB: resB.netWorth,
        formatDelta: (d) => fmtA(d),
        betterWhen: "higher",
      },
      {
        key: "liqNw",
        label: copy.outputs.liquidNetWorth,
        displayA: fmtA(resA.liquidNetWorth),
        displayB: fmtB(resB.liquidNetWorth),
        valueA: resA.liquidNetWorth,
        valueB: resB.liquidNetWorth,
        formatDelta: (d) => fmtA(d),
        betterWhen: "higher",
      },
      {
        key: "liab",
        label: copy.outputs.totalLiabilities,
        displayA: fmtA(resA.totalLiabilities),
        displayB: fmtB(resB.totalLiabilities),
        valueA: resA.totalLiabilities,
        valueB: resB.totalLiabilities,
        formatDelta: (d) => fmtA(d),
        betterWhen: "lower",
      },
      {
        key: "projNom",
        label: `${copy.charts.nominalSeries} (${scenarioA.projectionYears} ${copy.outputs.yearsSuffix})`,
        displayA: fmtA(endA?.nominalNetWorth ?? resA.netWorth),
        displayB: fmtB(endB?.nominalNetWorth ?? resB.netWorth),
        valueA: endA?.nominalNetWorth ?? resA.netWorth,
        valueB: endB?.nominalNetWorth ?? resB.netWorth,
        formatDelta: (d) => fmtA(d),
        betterWhen: "higher",
      },
      {
        key: "projReal",
        label: `${copy.charts.realSeries} (${scenarioA.projectionYears} ${copy.outputs.yearsSuffix})`,
        displayA: fmtA(endA?.realNetWorth ?? resA.netWorth),
        displayB: fmtB(endB?.realNetWorth ?? resB.netWorth),
        valueA: endA?.realNetWorth ?? resA.netWorth,
        valueB: endB?.realNetWorth ?? resB.netWorth,
        formatDelta: (d) => fmtA(d),
        betterWhen: "higher",
      },
    ];
  }, [resA, resB, scenarioA.projectionYears, scenarioA.currency, scenarioB.currency, locale, copy]);

  const getCsvRows = (): ReadonlyArray<ReadonlyArray<CsvCell>> => {
    const endA = resA.projection[resA.projection.length - 1];
    const endB = resB.projection[resB.projection.length - 1];
    const rows: CsvCell[][] = [
      [copy.csv.sectionSummary],
      [copy.compare.metricCol, copy.labels.scenarioA, copy.labels.scenarioB, copy.compare.deltaCol],
      [copy.labels.currency, scenarioA.currency, scenarioB.currency, ""],
      [copy.outputs.totalAssets, csvNum(resA.totalAssets, 2), csvNum(resB.totalAssets, 2), csvNum(resB.totalAssets - resA.totalAssets, 2)],
      [copy.outputs.totalLiabilities, csvNum(resA.totalLiabilities, 2), csvNum(resB.totalLiabilities, 2), csvNum(resB.totalLiabilities - resA.totalLiabilities, 2)],
      [copy.outputs.netWorth, csvNum(resA.netWorth, 2), csvNum(resB.netWorth, 2), csvNum(resB.netWorth - resA.netWorth, 2)],
      [copy.outputs.liquidNetWorth, csvNum(resA.liquidNetWorth, 2), csvNum(resB.liquidNetWorth, 2), csvNum(resB.liquidNetWorth - resA.liquidNetWorth, 2)],
      [copy.outputs.debtToAsset, resA.debtToAssetRatio !== null ? csvNum(resA.debtToAssetRatio * 100, 2) : "", resB.debtToAssetRatio !== null ? csvNum(resB.debtToAssetRatio * 100, 2) : "", ""],
      [copy.outputs.debtToIncome, resA.debtToIncomeRatio !== null ? csvNum(resA.debtToIncomeRatio * 100, 2) : "", resB.debtToIncomeRatio !== null ? csvNum(resB.debtToIncomeRatio * 100, 2) : "", ""],
      [copy.outputs.liquidityRunway, resA.liquidityRunwayMonths !== null ? csvNum(resA.liquidityRunwayMonths, 1) : "", resB.liquidityRunwayMonths !== null ? csvNum(resB.liquidityRunwayMonths, 1) : "", ""],
      [copy.charts.nominalSeries, csvNum(endA?.nominalNetWorth ?? resA.netWorth, 2), csvNum(endB?.nominalNetWorth ?? resB.netWorth, 2), csvNum((endB?.nominalNetWorth ?? resB.netWorth) - (endA?.nominalNetWorth ?? resA.netWorth), 2)],
      [copy.charts.realSeries, csvNum(endA?.realNetWorth ?? resA.netWorth, 2), csvNum(endB?.realNetWorth ?? resB.netWorth, 2), csvNum((endB?.realNetWorth ?? resB.netWorth) - (endA?.realNetWorth ?? resA.netWorth), 2)],
    ];

    if (resA.benchmark) {
      rows.push([
        `${copy.sections.benchmark} (${copy.ageBands[resA.benchmark.bandKey]})`,
        csvNum(resA.benchmark.medianAmount, 0),
        csvNum(resB.benchmark?.medianAmount ?? resA.benchmark.medianAmount, 0),
        csvNum(resA.benchmark.diffVsMedian, 0),
      ]);
    }

    rows.push([]);
    rows.push([copy.csv.sectionRows]);
    rows.push([
      copy.csv.colScenario,
      copy.csv.colType,
      copy.csv.colName,
      copy.csv.colCategory,
      copy.csv.colAmount,
      copy.csv.colIncluded,
      copy.csv.colLiquid,
      copy.csv.colRate,
      copy.csv.colPayment,
    ]);

    for (const [scenLabel, scen] of [
      ["A", scenarioA],
      ["B", scenarioB],
    ] as const) {
      for (const a of scen.assets) {
        rows.push([
          scenLabel,
          "Asset",
          a.name,
          copy.assetCategories[a.category],
          csvNum(a.amount, 2),
          a.included ? "Yes" : "No",
          a.isLiquid ? "Yes" : "No",
          csvNum(a.annualGrowthPct, 2),
          "",
        ]);
      }
      for (const l of scen.liabilities) {
        rows.push([
          scenLabel,
          "Liability",
          l.name,
          copy.liabilityCategories[l.category],
          csvNum(l.amount, 2),
          l.included ? "Yes" : "No",
          l.termGroup,
          csvNum(l.annualRatePct, 2),
          csvNum(l.monthlyPayment, 2),
        ]);
      }
    }

    rows.push([]);
    rows.push([copy.csv.sectionProjection]);
    rows.push([
      copy.charts.colYear,
      `${copy.labels.scenarioA} ${copy.charts.colNominalAssets}`,
      `${copy.labels.scenarioA} ${copy.charts.colNominalLiabilities}`,
      `${copy.labels.scenarioA} ${copy.charts.colNominalNetWorth}`,
      `${copy.labels.scenarioA} ${copy.charts.colRealNetWorth}`,
      `${copy.labels.scenarioB} ${copy.charts.colNominalNetWorth}`,
      `${copy.compare.deltaCol}`,
    ]);

    const maxLen = Math.max(resA.projection.length, resB.projection.length);
    for (let i = 0; i < maxLen; i++) {
      const pa = resA.projection[i];
      const pb = resB.projection[i];
      const yr = pa?.year ?? pb?.year ?? i;
      const nwA = pa?.nominalNetWorth ?? null;
      const nwB = pb?.nominalNetWorth ?? null;
      rows.push([
        yr,
        pa ? csvNum(pa.nominalAssets, 2) : "",
        pa ? csvNum(pa.nominalLiabilities, 2) : "",
        pa ? csvNum(pa.nominalNetWorth, 2) : "",
        pa ? csvNum(pa.realNetWorth, 2) : "",
        pb ? csvNum(pb.nominalNetWorth, 2) : "",
        nwA !== null && nwB !== null ? csvNum(nwB - nwA, 2) : "",
      ]);
    }

    return rows;
  };

  const inputCls =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20 dark:border-slate-700 dark:bg-[#0b1521] dark:text-slate-100";
  const labelCls = "mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300";

  const endProjA = resA.projection[resA.projection.length - 1];

  return (
    <div className="space-y-6 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0d1722] sm:p-6">
      {/* Top Action & Tabs Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label={copy.heading}>
          {(
            [
              ["balanceSheet", copy.tabs.balanceSheet],
              ["projection", copy.tabs.projection],
              ["compare", copy.tabs.compare],
            ] as const
          ).map(([tabKey, tabLabel]) => {
            const active = activeTab === tabKey;
            return (
              <button
                key={tabKey}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tabKey)}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                  active
                    ? "bg-amber-500 text-slate-950 shadow-sm"
                    : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:bg-slate-800"
                }`}
              >
                {tabLabel}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label={copy.labels.currency}
            value={scenarioA.currency}
            onChange={(e) => {
              const c = e.target.value as CurrencyCode;
              setScenarioA((p) => ({ ...p, currency: c }));
              setScenarioB((p) => ({ ...p, currency: c }));
            }}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
          >
            {(Object.keys(CURRENCY_META) as CurrencyCode[]).map((c) => (
              <option key={c} value={c}>
                {c} ({CURRENCY_META[c].symbol})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleCopySummary}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
          >
            {copied ? copy.labels.copied : copy.labels.copySummary}
          </button>

          <button
            type="button"
            onClick={handleClearSaved}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-rose-400 hover:text-rose-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-300"
          >
            {copy.labels.clearSaved}
          </button>

          <CsvExportButton
            label={copy.csv.exportLabel}
            slug="net-worth-calculator"
            getRows={getCsvRows}
          />
        </div>
      </div>

      {/* Validation Errors */}
      {!resA.ok && (
        <div
          role="alert"
          className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800 dark:border-rose-500/40 dark:bg-rose-950/40 dark:text-rose-200"
        >
          {resA.errors.map((err) => copy.errors[err]).join(" ")}
        </div>
      )}

      {/* Negative Amortization Warning */}
      {resA.negativeAmortizationWarnings.length > 0 && (
        <div
          role="status"
          className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-900 dark:border-amber-500/40 dark:bg-amber-950/30 dark:text-amber-200"
        >
          <span>{copy.warnings.negativeAmortization} </span>
          <strong>{resA.negativeAmortizationWarnings.join(", ")}</strong>
        </div>
      )}

      {/* Top Hero Summary KPI Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div
          className={`rounded-xl border p-4 ${
            resA.netWorth < 0
              ? "border-rose-300 bg-rose-50/70 dark:border-rose-500/40 dark:bg-rose-950/25"
              : "border-emerald-300 bg-emerald-50/70 dark:border-emerald-500/40 dark:bg-emerald-950/25"
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              {copy.outputs.netWorth}
            </span>
            <span
              className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                resA.netWorth < 0
                  ? "bg-rose-600 text-white"
                  : "bg-emerald-600 text-white"
              }`}
            >
              {resA.netWorth < 0 ? copy.labels.negativeBadge : copy.labels.positiveBadge}
            </span>
          </div>
          <div className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white">
            <bdi dir="ltr" className="tabular-nums">
              {fmtA(resA.netWorth)}
            </bdi>
          </div>
          {endProjA && (
            <div className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">
              <bdi dir="ltr">
                {scenarioA.projectionYears} {copy.outputs.yearsSuffix}: {fmtA(endProjA.nominalNetWorth)}
              </bdi>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
          <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            {copy.outputs.liquidNetWorth}
          </div>
          <div className="mt-2 text-xl font-extrabold text-slate-950 dark:text-white">
            <bdi dir="ltr" className="tabular-nums">
              {fmtA(resA.liquidNetWorth)}
            </bdi>
          </div>
          <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            <bdi dir="ltr">
              {fmtA(resA.liquidAssets)} − {fmtA(resA.shortTermLiabilities)}
            </bdi>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
          <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            {copy.outputs.totalAssets}
          </div>
          <div className="mt-2 text-xl font-extrabold text-emerald-700 dark:text-emerald-300">
            <bdi dir="ltr" className="tabular-nums">
              {fmtA(resA.totalAssets)}
            </bdi>
          </div>
          <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            {copy.outputs.investableShare}:{" "}
            <bdi dir="ltr">
              {resA.investableSharePct !== null ? `${resA.investableSharePct.toFixed(1)}%` : "—"}
            </bdi>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
          <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            {copy.outputs.totalLiabilities}
          </div>
          <div className="mt-2 text-xl font-extrabold text-rose-700 dark:text-rose-300">
            <bdi dir="ltr" className="tabular-nums">
              {fmtA(resA.totalLiabilities)}
            </bdi>
          </div>
          <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            {copy.outputs.debtToAsset}:{" "}
            <bdi dir="ltr">
              {resA.debtToAssetRatio !== null ? `${(resA.debtToAssetRatio * 100).toFixed(1)}%` : "—"}
            </bdi>
          </div>
        </div>
      </div>

      {/* TAB 1: BALANCE SHEET & RATIOS */}
      {activeTab === "balanceSheet" && (
        <div className="space-y-6">
          {/* Dynamic Assets Editor */}
          <section className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-[#08111a]/50">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {copy.sections.assets}
              </h3>
              <button
                type="button"
                onClick={addAssetRow}
                disabled={scenarioA.assets.length >= NET_WORTH_ASSUMPTIONS.maxRowsPerSide}
                className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-500/20 disabled:opacity-40 dark:text-emerald-200"
              >
                {copy.labels.addAsset}
              </button>
            </div>

            <div className="space-y-2.5">
              {scenarioA.assets.map((row) => {
                const meta = ASSET_CATEGORY_META[row.category];
                return (
                  <div
                    key={row.id}
                    className="grid grid-cols-1 gap-2 rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-[#0d1722] md:grid-cols-12 md:items-center"
                  >
                    <div className="md:col-span-3">
                      <label className="mb-0.5 block text-[10px] font-medium text-slate-500 md:hidden">
                        {copy.labels.rowName}
                      </label>
                      <input
                        type="text"
                        value={row.name}
                        aria-label={copy.labels.rowName}
                        onChange={(e) => updateAssetRow(row.id, { name: e.target.value })}
                        className={inputCls}
                      />
                    </div>

                    <div className="md:col-span-3">
                      <label className="mb-0.5 block text-[10px] font-medium text-slate-500 md:hidden">
                        {copy.labels.category}
                      </label>
                      <select
                        value={row.category}
                        aria-label={copy.labels.category}
                        onChange={(e) =>
                          updateAssetRow(row.id, { category: e.target.value as AssetCategoryKey })
                        }
                        className={inputCls}
                      >
                        {ASSET_CATEGORY_KEYS.map((k) => (
                          <option key={k} value={k}>
                            {copy.assetCategories[k]}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="md:col-span-2">
                      <label className="mb-0.5 block text-[10px] font-medium text-slate-500 md:hidden">
                        {copy.labels.amount}
                      </label>
                      <input
                        type="number"
                        min={0}
                        step={500}
                        dir="ltr"
                        value={row.amount}
                        aria-label={copy.labels.amount}
                        onChange={(e) =>
                          updateAssetRow(row.id, { amount: Math.max(0, numOrZero(e.target.value)) })
                        }
                        className={inputCls}
                      />
                    </div>

                    <div className="md:col-span-1">
                      <label className="mb-0.5 block text-[10px] font-medium text-slate-500 md:hidden">
                        {copy.labels.annualGrowth}
                      </label>
                      <input
                        type="number"
                        min={-50}
                        max={100}
                        step={0.5}
                        dir="ltr"
                        value={row.annualGrowthPct}
                        aria-label={copy.labels.annualGrowth}
                        onChange={(e) =>
                          updateAssetRow(row.id, { annualGrowthPct: numOrZero(e.target.value) })
                        }
                        className={inputCls}
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 md:col-span-3">
                      <label className="inline-flex items-center gap-1 text-[11px] text-slate-700 dark:text-slate-300">
                        <input
                          type="checkbox"
                          checked={row.included}
                          onChange={(e) => updateAssetRow(row.id, { included: e.target.checked })}
                        />
                        {copy.labels.include}
                      </label>
                      <label className="inline-flex items-center gap-1 text-[11px] text-slate-700 dark:text-slate-300">
                        <input
                          type="checkbox"
                          checked={row.isLiquid}
                          onChange={(e) => updateAssetRow(row.id, { isLiquid: e.target.checked })}
                        />
                        {copy.labels.liquidFlag}
                      </label>
                      {meta.isVolatile && (
                        <span className="rounded bg-violet-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-violet-700 dark:text-violet-300">
                          {copy.labels.volatileTag}
                        </span>
                      )}
                      {meta.isDepreciating && (
                        <span className="rounded bg-pink-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-pink-700 dark:text-pink-300">
                          {copy.labels.depreciatingTag}
                        </span>
                      )}
                      {meta.isIlliquid && !meta.isDepreciating && (
                        <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          {copy.labels.illiquidTag}
                        </span>
                      )}
                      {scenarioA.assets.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeAssetRow(row.id)}
                          className="text-[11px] font-medium text-rose-600 hover:underline dark:text-rose-400"
                        >
                          {copy.labels.remove}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Dynamic Liabilities Editor */}
          <section className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-[#08111a]/50">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {copy.sections.liabilities}
              </h3>
              <button
                type="button"
                onClick={addLiabilityRow}
                disabled={scenarioA.liabilities.length >= NET_WORTH_ASSUMPTIONS.maxRowsPerSide}
                className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-800 hover:bg-rose-500/20 disabled:opacity-40 dark:text-rose-200"
              >
                {copy.labels.addLiability}
              </button>
            </div>

            <div className="space-y-2.5">
              {scenarioA.liabilities.map((row) => (
                <div
                  key={row.id}
                  className="grid grid-cols-1 gap-2 rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-[#0d1722] md:grid-cols-12 md:items-center"
                >
                  <div className="md:col-span-3">
                    <label className="mb-0.5 block text-[10px] font-medium text-slate-500 md:hidden">
                      {copy.labels.rowName}
                    </label>
                    <input
                      type="text"
                      value={row.name}
                      aria-label={copy.labels.rowName}
                      onChange={(e) => updateLiabilityRow(row.id, { name: e.target.value })}
                      className={inputCls}
                    />
                  </div>

                  <div className="md:col-span-3">
                    <label className="mb-0.5 block text-[10px] font-medium text-slate-500 md:hidden">
                      {copy.labels.category}
                    </label>
                    <select
                      value={row.category}
                      aria-label={copy.labels.category}
                      onChange={(e) =>
                        updateLiabilityRow(row.id, {
                          category: e.target.value as LiabilityCategoryKey,
                        })
                      }
                      className={inputCls}
                    >
                      {LIABILITY_CATEGORY_KEYS.map((k) => (
                        <option key={k} value={k}>
                          {copy.liabilityCategories[k]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label className="mb-0.5 block text-[10px] font-medium text-slate-500 md:hidden">
                      {copy.labels.amount}
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={500}
                      dir="ltr"
                      value={row.amount}
                      aria-label={copy.labels.amount}
                      onChange={(e) =>
                        updateLiabilityRow(row.id, {
                          amount: Math.max(0, numOrZero(e.target.value)),
                        })
                      }
                      className={inputCls}
                    />
                  </div>

                  <div className="md:col-span-1">
                    <label className="mb-0.5 block text-[10px] font-medium text-slate-500 md:hidden">
                      {copy.labels.annualRate}
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      step={0.1}
                      dir="ltr"
                      value={row.annualRatePct}
                      aria-label={copy.labels.annualRate}
                      onChange={(e) =>
                        updateLiabilityRow(row.id, {
                          annualRatePct: Math.max(0, numOrZero(e.target.value)),
                        })
                      }
                      className={inputCls}
                    />
                  </div>

                  <div className="md:col-span-1">
                    <label className="mb-0.5 block text-[10px] font-medium text-slate-500 md:hidden">
                      {copy.labels.monthlyPayment}
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={25}
                      dir="ltr"
                      value={row.monthlyPayment}
                      aria-label={copy.labels.monthlyPayment}
                      onChange={(e) =>
                        updateLiabilityRow(row.id, {
                          monthlyPayment: Math.max(0, numOrZero(e.target.value)),
                        })
                      }
                      className={inputCls}
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 md:col-span-2">
                    <label className="inline-flex items-center gap-1 text-[11px] text-slate-700 dark:text-slate-300">
                      <input
                        type="checkbox"
                        checked={row.included}
                        onChange={(e) => updateLiabilityRow(row.id, { included: e.target.checked })}
                      />
                      {copy.labels.include}
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        updateLiabilityRow(row.id, {
                          termGroup: row.termGroup === "shortTerm" ? "longTerm" : "shortTerm",
                        })
                      }
                      className="rounded border border-slate-300 px-1.5 py-0.5 text-[10px] font-medium text-slate-700 dark:border-slate-700 dark:text-slate-300"
                    >
                      {row.termGroup === "shortTerm"
                        ? copy.labels.shortTerm
                        : copy.labels.longTerm}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeLiabilityRow(row.id)}
                      className="text-[11px] font-medium text-rose-600 hover:underline dark:text-rose-400"
                    >
                      {copy.labels.remove}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Profile & Projection Context */}
          <section className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-[#08111a]/50">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {copy.sections.profileAndProjection}
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label htmlFor="nw-age" className={labelCls}>
                  {copy.labels.age}
                </label>
                <input
                  id="nw-age"
                  type="number"
                  min={NET_WORTH_ASSUMPTIONS.minAge}
                  max={NET_WORTH_ASSUMPTIONS.maxAge}
                  dir="ltr"
                  className={inputCls}
                  value={scenarioA.age}
                  onChange={(e) => patchA("age", numOrZero(e.target.value))}
                />
              </div>
              <div>
                <label htmlFor="nw-income" className={labelCls}>
                  {copy.labels.annualGrossIncome}
                </label>
                <input
                  id="nw-income"
                  type="number"
                  min={0}
                  step={1000}
                  dir="ltr"
                  className={inputCls}
                  value={scenarioA.annualGrossIncome}
                  onChange={(e) => patchA("annualGrossIncome", Math.max(0, numOrZero(e.target.value)))}
                />
              </div>
              <div>
                <label htmlFor="nw-expenses" className={labelCls}>
                  {copy.labels.monthlyExpenses}
                </label>
                <input
                  id="nw-expenses"
                  type="number"
                  min={0}
                  step={100}
                  dir="ltr"
                  className={inputCls}
                  value={scenarioA.monthlyExpenses}
                  onChange={(e) => patchA("monthlyExpenses", Math.max(0, numOrZero(e.target.value)))}
                />
              </div>
              <div className="flex items-end pb-2">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={scenarioA.isHomeowner}
                    onChange={(e) => patchA("isHomeowner", e.target.checked)}
                  />
                  {copy.labels.homeowner}
                </label>
              </div>
            </div>
          </section>

          {/* Ratios & SCF Benchmark */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {copy.sections.keyRatios}
              </h3>
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-lg bg-white p-2.5 dark:bg-[#0d1722]">
                  <div className="text-[11px] text-slate-500">{copy.outputs.debtToAsset}</div>
                  <bdi dir="ltr" className="text-base font-bold text-slate-900 tabular-nums dark:text-white">
                    {resA.debtToAssetRatio !== null
                      ? `${(resA.debtToAssetRatio * 100).toFixed(1)}%`
                      : "—"}
                  </bdi>
                </div>
                <div className="rounded-lg bg-white p-2.5 dark:bg-[#0d1722]">
                  <div className="text-[11px] text-slate-500">{copy.outputs.debtToIncome}</div>
                  <bdi dir="ltr" className="text-base font-bold text-slate-900 tabular-nums dark:text-white">
                    {resA.debtToIncomeRatio !== null
                      ? `${(resA.debtToIncomeRatio * 100).toFixed(1)}%`
                      : "—"}
                  </bdi>
                </div>
                <div className="rounded-lg bg-white p-2.5 dark:bg-[#0d1722]">
                  <div className="text-[11px] text-slate-500">{copy.outputs.liquidityRunway}</div>
                  <bdi dir="ltr" className="text-base font-bold text-slate-900 tabular-nums dark:text-white">
                    {resA.liquidityRunwayMonths !== null
                      ? `${resA.liquidityRunwayMonths.toFixed(1)} ${copy.outputs.monthsSuffix}`
                      : "—"}
                  </bdi>
                </div>
                <div className="rounded-lg bg-white p-2.5 dark:bg-[#0d1722]">
                  <div className="text-[11px] text-slate-500">{copy.outputs.homeEquity}</div>
                  <bdi dir="ltr" className="text-base font-bold text-slate-900 tabular-nums dark:text-white">
                    {resA.homeEquityPct !== null ? `${resA.homeEquityPct.toFixed(1)}%` : "—"}
                  </bdi>
                </div>
                <div className="col-span-2 rounded-lg bg-white p-2.5 dark:bg-[#0d1722]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] text-slate-500">{copy.outputs.fireCoverage}</span>
                    <bdi dir="ltr" className="text-base font-bold text-slate-900 tabular-nums dark:text-white">
                      {resA.yearsOfExpensesCovered !== null
                        ? `${resA.yearsOfExpensesCovered.toFixed(1)} ${copy.outputs.yearsSuffix}`
                        : "—"}
                    </bdi>
                  </div>
                  <p className="mt-1 text-[10px] text-slate-500 dark:text-slate-400">
                    {copy.outputs.fireRuleNote}
                  </p>
                </div>
              </div>
            </div>

            {/* SCF Benchmark Card */}
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {copy.sections.benchmark}
                </h3>
                <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={scenarioA.showBenchmark}
                    onChange={(e) => patchA("showBenchmark", e.target.checked)}
                  />
                  {copy.labels.showBenchmark}
                </label>
              </div>

              {scenarioA.showBenchmark && resA.benchmark && (
                <div className="space-y-2.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white p-3 dark:bg-[#0d1722]">
                    <div>
                      <div className="text-[11px] text-slate-500">
                        {copy.ageBands[resA.benchmark.bandKey]}
                      </div>
                      <div className="text-sm font-bold text-slate-900 dark:text-white">
                        {resA.benchmark.diffVsMedian > 0
                          ? copy.outputs.aboveMedianBy
                          : resA.benchmark.diffVsMedian < 0
                            ? copy.outputs.belowMedianBy
                            : copy.outputs.atMedian}{" "}
                        {resA.benchmark.pctVsMedian !== null && (
                          <bdi dir="ltr" className="tabular-nums">
                            {`${Math.abs(resA.benchmark.pctVsMedian).toFixed(1)}%`}
                          </bdi>
                        )}
                      </div>
                    </div>
                    <div className="text-end">
                      <div className="text-[11px] text-slate-500">{copy.charts.ageMedianBar}</div>
                      <bdi dir="ltr" className="text-base font-extrabold text-amber-600 tabular-nums dark:text-amber-400">
                        {formatMoneyIntl(
                          resA.benchmark.medianAmount,
                          scenarioA.useCustomBenchmark ? scenarioA.currency : "USD",
                          locale
                        )}
                      </bdi>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 dark:text-slate-400">
                    <span>{copy.outputs.scfMeanLabel}:</span>
                    <bdi dir="ltr" className="font-semibold tabular-nums">
                      {formatMoneyIntl(resA.benchmark.meanAmount, "USD", locale)}
                    </bdi>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300">
                      <input
                        type="checkbox"
                        checked={scenarioA.useCustomBenchmark}
                        onChange={(e) => patchA("useCustomBenchmark", e.target.checked)}
                      />
                      {copy.labels.useCustomBenchmark}
                    </label>
                    {scenarioA.useCustomBenchmark && (
                      <input
                        type="number"
                        min={0}
                        step={5000}
                        dir="ltr"
                        aria-label={copy.labels.customBenchmarkAmount}
                        value={scenarioA.customBenchmarkAmount}
                        onChange={(e) =>
                          patchA("customBenchmarkAmount", Math.max(0, numOrZero(e.target.value)))
                        }
                        className="w-36 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs tabular-nums dark:border-slate-700 dark:bg-[#0b1521] dark:text-slate-100"
                      />
                    )}
                  </div>

                  <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                    {copy.benchmarkNotes.skewCaution} {copy.benchmarkNotes.usOnlyNote} (
                    {SCF_2022_BENCHMARKS.lastVerified})
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Donuts & Comparison Bar */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <DonutChart
              segments={assetDonutSegments}
              centerLabel={copy.outputs.totalAssets}
              centerValue={fmtA(resA.totalAssets)}
              ariaLabel={copy.charts.assetDonutTitle}
            />
            <DonutChart
              segments={liabilityDonutSegments}
              centerLabel={copy.outputs.totalLiabilities}
              centerValue={fmtA(resA.totalLiabilities)}
              ariaLabel={copy.charts.liabilityDonutTitle}
            />
          </div>

          <LiveBarChart
            title={copy.charts.balanceVsMedianTitle}
            ariaLabel={copy.charts.balanceVsMedianTitle}
            items={barItems}
            labelA={copy.charts.yourNetWorthBar}
            colorA="#10b981"
            yFormat={(v) => compactMoney(v, currMeta.symbol)}
          />

          {/* Top 3 Drivers */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
              <h4 className="mb-2.5 text-xs font-bold text-slate-900 dark:text-white">
                {copy.outputs.topAssets}
              </h4>
              <div className="space-y-2 text-xs">
                {resA.topAssets.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-lg bg-white px-3 py-2 dark:bg-[#0d1722]"
                  >
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {item.name}
                    </span>
                    <div className="flex items-center gap-2">
                      <bdi dir="ltr" className="font-bold text-emerald-700 tabular-nums dark:text-emerald-300">
                        {fmtA(item.amount)}
                      </bdi>
                      <bdi dir="ltr" className="text-[11px] text-slate-500 tabular-nums">
                        ({item.sharePct.toFixed(1)}%)
                      </bdi>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
              <h4 className="mb-2.5 text-xs font-bold text-slate-900 dark:text-white">
                {copy.outputs.topLiabilities}
              </h4>
              <div className="space-y-2 text-xs">
                {resA.topLiabilities.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-lg bg-white px-3 py-2 dark:bg-[#0d1722]"
                  >
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {item.name}
                    </span>
                    <div className="flex items-center gap-2">
                      <bdi dir="ltr" className="font-bold text-rose-700 tabular-nums dark:text-rose-300">
                        {fmtA(item.amount)}
                      </bdi>
                      <bdi dir="ltr" className="text-[11px] text-slate-500 tabular-nums">
                        ({item.sharePct.toFixed(1)}%)
                      </bdi>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: MULTI-YEAR PROJECTION */}
      {activeTab === "projection" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-[#08111a]/60 sm:grid-cols-2 lg:grid-cols-5">
            <div>
              <label htmlFor="nw-horizon" className={labelCls}>
                {copy.labels.projectionYears}
              </label>
              <input
                id="nw-horizon"
                type="number"
                min={NET_WORTH_ASSUMPTIONS.minYears}
                max={NET_WORTH_ASSUMPTIONS.maxYears}
                dir="ltr"
                className={inputCls}
                value={scenarioA.projectionYears}
                onChange={(e) =>
                  patchA(
                    "projectionYears",
                    Math.min(
                      NET_WORTH_ASSUMPTIONS.maxYears,
                      Math.max(NET_WORTH_ASSUMPTIONS.minYears, numOrZero(e.target.value))
                    )
                  )
                }
              />
            </div>

            <div>
              <label htmlFor="nw-inflation" className={labelCls}>
                {copy.labels.inflationRate}
              </label>
              <input
                id="nw-inflation"
                type="number"
                min={0}
                max={25}
                step={0.1}
                dir="ltr"
                className={inputCls}
                value={scenarioA.inflationPct}
                onChange={(e) => patchA("inflationPct", Math.max(0, numOrZero(e.target.value)))}
              />
            </div>

            <div>
              <label htmlFor="nw-contrib" className={labelCls}>
                {copy.labels.monthlyContribution}
              </label>
              <input
                id="nw-contrib"
                type="number"
                min={0}
                step={50}
                dir="ltr"
                className={inputCls}
                value={scenarioA.monthlyContribution}
                onChange={(e) =>
                  patchA("monthlyContribution", Math.max(0, numOrZero(e.target.value)))
                }
              />
            </div>

            <div>
              <label htmlFor="nw-target-asset" className={labelCls}>
                {copy.labels.contributionTarget}
              </label>
              <select
                id="nw-target-asset"
                className={inputCls}
                value={scenarioA.contributionTargetAssetId}
                onChange={(e) => patchA("contributionTargetAssetId", e.target.value)}
              >
                {scenarioA.assets.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name || copy.assetCategories[a.category]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="nw-goal" className={labelCls}>
                {copy.labels.goalNetWorth}
              </label>
              <input
                id="nw-goal"
                type="number"
                min={0}
                step={25000}
                dir="ltr"
                className={inputCls}
                value={scenarioA.goalNetWorth}
                onChange={(e) => patchA("goalNetWorth", Math.max(0, numOrZero(e.target.value)))}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-4 text-xs">
              <label className="inline-flex items-center gap-2 font-medium text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={showRealDollars}
                  onChange={(e) => setShowRealDollars(e.target.checked)}
                />
                {copy.labels.showRealDollars}
              </label>
              {resA.zeroCrossingYear !== null && (
                <span className="rounded-md bg-emerald-500/15 px-2.5 py-1 font-semibold text-emerald-700 dark:text-emerald-300">
                  {copy.outputs.zeroCrossing}:{" "}
                  <bdi dir="ltr">{resA.zeroCrossingYear} {copy.outputs.yearsSuffix}</bdi>
                </span>
              )}
              <span className="rounded-md bg-amber-500/15 px-2.5 py-1 font-semibold text-amber-800 dark:text-amber-200">
                {copy.outputs.goalReached}:{" "}
                <bdi dir="ltr">
                  {resA.goalReachedYear !== null
                    ? `${resA.goalReachedYear} ${copy.outputs.yearsSuffix}`
                    : copy.outputs.notInHorizon}
                </bdi>
              </span>
            </div>

            <button
              type="button"
              onClick={() => setShowDataTable((p) => !p)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
            >
              {showDataTable ? copy.labels.hideDataTable : copy.labels.showDataTable}
            </button>
          </div>

          <LiveLineChart
            title={copy.charts.projectionLineTitle}
            ariaLabel={copy.charts.projectionLineTitle}
            series={projectionSeries}
            xLabel={copy.charts.xYears}
            yLabel={copy.charts.yAmount}
            xFormat={(x) => `${Math.round(x)}`}
            yFormat={(y) => compactMoney(y, currMeta.symbol)}
            allowNegativeY={true}
            referenceHLines={
              scenarioA.goalNetWorth > 0
                ? [
                    {
                      y: scenarioA.goalNetWorth,
                      label: `${copy.labels.goalNetWorth}: ${compactMoney(scenarioA.goalNetWorth, currMeta.symbol)}`,
                      color: "#f59e0b",
                      dashed: true,
                    },
                  ]
                : []
            }
            referenceVLines={[
              ...(resA.zeroCrossingYear !== null
                ? [
                    {
                      x: resA.zeroCrossingYear,
                      label: `${copy.outputs.zeroCrossing} (${resA.zeroCrossingYear}y)`,
                      color: "#10b981",
                    },
                  ]
                : []),
              ...(resA.goalReachedYear !== null
                ? [
                    {
                      x: resA.goalReachedYear,
                      label: `${copy.outputs.goalReached} (${resA.goalReachedYear}y)`,
                      color: "#f59e0b",
                    },
                  ]
                : []),
            ]}
          />

          {showDataTable && (
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full min-w-[560px] text-start text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
                    <th className="px-3 py-2 text-start">{copy.charts.colYear}</th>
                    <th className="px-3 py-2 text-end">{copy.charts.colNominalAssets}</th>
                    <th className="px-3 py-2 text-end">{copy.charts.colNominalLiabilities}</th>
                    <th className="px-3 py-2 text-end">{copy.charts.colNominalNetWorth}</th>
                    <th className="px-3 py-2 text-end">{copy.charts.colRealNetWorth}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                  {resA.projection.map((p) => (
                    <tr key={p.year} className="hover:bg-slate-50/70 dark:hover:bg-slate-900/30">
                      <td className="px-3 py-2 font-medium tabular-nums">
                        <bdi dir="ltr">{p.year}</bdi>
                      </td>
                      <td className="px-3 py-2 text-end tabular-nums">
                        <bdi dir="ltr">{fmtA(p.nominalAssets)}</bdi>
                      </td>
                      <td className="px-3 py-2 text-end tabular-nums">
                        <bdi dir="ltr">{fmtA(p.nominalLiabilities)}</bdi>
                      </td>
                      <td className="px-3 py-2 text-end font-semibold tabular-nums">
                        <bdi dir="ltr">{fmtA(p.nominalNetWorth)}</bdi>
                      </td>
                      <td className="px-3 py-2 text-end tabular-nums">
                        <bdi dir="ltr">{fmtA(p.realNetWorth)}</bdi>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: A/B WHAT-IF COMPARE */}
      {activeTab === "compare" && (
        <div className="space-y-5">
          <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/60">
            <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
              {copy.sections.presets}
            </div>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["nowVsPayCard", copy.presets.nowVsPayCard],
                  ["keepVsSellCar", copy.presets.keepVsSellCar],
                  ["investVsMortgage", copy.presets.investVsMortgage],
                  ["growth5Vs7", copy.presets.growth5Vs7],
                  ["currentVsBuyHome", copy.presets.currentVsBuyHome],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => applyWhatIfPreset(key)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-[#0d1722] dark:text-slate-200 dark:hover:border-amber-400"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <LiveLineChart
            title={copy.charts.projectionLineTitle}
            ariaLabel={copy.compare.title}
            series={compareLineSeries}
            xLabel={copy.charts.xYears}
            yLabel={copy.charts.yAmount}
            xFormat={(x) => `${Math.round(x)}`}
            yFormat={(y) => compactMoney(y, currMeta.symbol)}
            allowNegativeY={true}
          />

          <ScenarioCompare
            title={copy.compare.title}
            labelA={copy.labels.scenarioA}
            labelB={copy.labels.scenarioB}
            copyAToBLabel={copy.labels.copyAToB}
            resetLabel={copy.labels.reset}
            onCopyAToB={() => setScenarioB(JSON.parse(JSON.stringify(scenarioA)))}
            onReset={() => {
              setScenarioA(createDefaultNetWorthScenarioA());
              setScenarioB(createDefaultNetWorthScenarioB());
            }}
            panelA={
              <ScenarioQuickEditor
                prefix="nw-a"
                state={scenarioA}
                onChange={setScenarioA}
                copy={copy}
                locale={locale}
              />
            }
            panelB={
              <ScenarioQuickEditor
                prefix="nw-b"
                state={scenarioB}
                onChange={setScenarioB}
                copy={copy}
                locale={locale}
              />
            }
            deltaTitle={copy.compare.deltaTitle}
            metricColLabel={copy.compare.metricCol}
            deltaColLabel={copy.compare.deltaCol}
            pctColLabel={copy.compare.pctCol}
            statusColLabel={copy.compare.statusCol}
            betterLabel={copy.compare.better}
            worseLabel={copy.compare.worse}
            sameLabel={copy.compare.same}
            rows={deltaRows}
          />
        </div>
      )}

      {/* Footer Disclaimers & Formula Notes */}
      <div className="space-y-1.5 border-t border-slate-200 pt-4 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
        <p>
          <bdi dir="ltr">{copy.labels.formulaNote}</bdi>
        </p>
        <p>{copy.labels.exampleAssumptions}</p>
        <p>{copy.labels.planningDisclaimer}</p>
        <p>{copy.labels.privacyNote}</p>
      </div>
    </div>
  );
}
