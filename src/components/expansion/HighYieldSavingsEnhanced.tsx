"use client";

import React, { useEffect, useMemo, useState } from "react";
import { getModernPhase8Bundle } from "@/i18n/expansion/modern8";
import type { LocaleCode } from "@/i18n/translations";
import { CURRENCY_META, type CurrencyCode } from "@/lib/expansion/netWorthConfig";
import { formatMoneyIntl } from "@/lib/expansion/netWorthMath";
import {
  HYSA_CHART_COLORS,
  HYSA_LIMITS,
  HYSA_MARKET_EXAMPLES,
  type CompoundingFrequency,
  type ContributionFrequency,
  type ContributionTiming,
  type RateInputMode,
  type SavingsSolveMode,
} from "@/lib/expansion/highYieldSavingsConfig";
import {
  calculateHighYieldSavings,
  createDefaultHysaScenarioA,
  createDefaultHysaScenarioB,
  fdicApyFromInterestEarned,
  type HysaScenarioInput,
} from "@/lib/expansion/highYieldSavingsMath";
import { LiveBarChart, LiveLineChart } from "@/components/expansion/shared/LiveChart";
import { ScenarioCompare, type DeltaRow } from "@/components/expansion/shared/ScenarioCompare";
import { CsvExportButton, csvNum, type CsvCell } from "@/components/expansion/shared/CsvExportButton";
import { DonutChart } from "@/components/viral/SimpleChart";

interface HighYieldSavingsEnhancedProps {
  locale: LocaleCode;
}

const STORAGE_KEY = "functivo_hysa_v1";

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

function HysaScenarioForm({
  prefix,
  state,
  onChange,
  copy,
  compact = false,
}: {
  prefix: string;
  state: HysaScenarioInput;
  onChange: (next: HysaScenarioInput) => void;
  copy: ReturnType<typeof getModernPhase8Bundle>["highYieldSavings"];
  compact?: boolean;
}) {
  const patch = <K extends keyof HysaScenarioInput>(key: K, val: HysaScenarioInput[K]) => {
    onChange({ ...state, [key]: val });
  };

  const inputCls =
    "w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 tabular-nums focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20 dark:border-slate-700 dark:bg-[#0b1521] dark:text-slate-100";
  const labelCls = "mb-1 block text-[11px] font-medium text-slate-700 dark:text-slate-300";

  return (
    <div className="space-y-3 text-xs">
      <div className={`grid grid-cols-1 gap-2.5 ${compact ? "sm:grid-cols-2" : "sm:grid-cols-3"}`}>
        <div>
          <label htmlFor={`${prefix}-init`} className={labelCls}>
            {copy.labels.initialDeposit}
          </label>
          <input
            id={`${prefix}-init`}
            type="number"
            min={0}
            step={500}
            dir="ltr"
            className={inputCls}
            value={state.initialDeposit}
            onChange={(e) => patch("initialDeposit", Math.max(0, numOrZero(e.target.value)))}
          />
        </div>

        <div>
          <label htmlFor={`${prefix}-rec`} className={labelCls}>
            {copy.labels.recurringDeposit}
          </label>
          <input
            id={`${prefix}-rec`}
            type="number"
            min={0}
            step={50}
            dir="ltr"
            className={inputCls}
            value={state.recurringDeposit}
            onChange={(e) => patch("recurringDeposit", Math.max(0, numOrZero(e.target.value)))}
          />
        </div>

        <div>
          <label htmlFor={`${prefix}-yrs`} className={labelCls}>
            {copy.labels.horizonYears}
          </label>
          <input
            id={`${prefix}-yrs`}
            type="number"
            min={HYSA_LIMITS.minYears}
            max={HYSA_LIMITS.maxYears}
            dir="ltr"
            className={inputCls}
            value={state.horizonYears}
            onChange={(e) =>
              patch(
                "horizonYears",
                Math.min(HYSA_LIMITS.maxYears, Math.max(HYSA_LIMITS.minYears, numOrZero(e.target.value)))
              )
            }
          />
        </div>

        <div>
          <label htmlFor={`${prefix}-rate`} className={labelCls}>
            {copy.labels.myRatePct}
          </label>
          <input
            id={`${prefix}-rate`}
            type="number"
            min={HYSA_LIMITS.minRatePct}
            max={HYSA_LIMITS.maxRatePct}
            step={0.05}
            dir="ltr"
            className={inputCls}
            value={state.myRatePct}
            onChange={(e) => patch("myRatePct", numOrZero(e.target.value))}
          />
        </div>

        <div>
          <label htmlFor={`${prefix}-tax`} className={labelCls}>
            {copy.labels.marginalTaxPct}
          </label>
          <input
            id={`${prefix}-tax`}
            type="number"
            min={0}
            max={60}
            step={1}
            dir="ltr"
            className={inputCls}
            value={state.marginalTaxPct}
            onChange={(e) => patch("marginalTaxPct", Math.max(0, numOrZero(e.target.value)))}
          />
        </div>

        <div>
          <label htmlFor={`${prefix}-infl`} className={labelCls}>
            {copy.labels.inflationPct}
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
            onChange={(e) => patch("inflationPct", Math.max(0, numOrZero(e.target.value)))}
          />
        </div>

        <div>
          <label htmlFor={`${prefix}-shock`} className={labelCls}>
            {copy.labels.rateShockPct}
          </label>
          <input
            id={`${prefix}-shock`}
            type="number"
            min={HYSA_LIMITS.minShockPct}
            max={HYSA_LIMITS.maxShockPct}
            step={0.25}
            dir="ltr"
            className={inputCls}
            value={state.rateShockPct}
            onChange={(e) => patch("rateShockPct", numOrZero(e.target.value))}
          />
        </div>

        <div>
          <label htmlFor={`${prefix}-onetime-mo`} className={labelCls}>
            {copy.labels.oneTimeMonth}
          </label>
          <input
            id={`${prefix}-onetime-mo`}
            type="number"
            min={0}
            max={state.horizonYears * 12}
            dir="ltr"
            className={inputCls}
            value={state.oneTimeEventMonth}
            onChange={(e) =>
              patch("oneTimeEventMonth", Math.max(0, Math.round(numOrZero(e.target.value))))
            }
          />
        </div>

        <div>
          <label htmlFor={`${prefix}-onetime-amt`} className={labelCls}>
            {copy.labels.oneTimeAmount}
          </label>
          <input
            id={`${prefix}-onetime-amt`}
            type="number"
            step={500}
            dir="ltr"
            className={inputCls}
            value={state.oneTimeEventAmount}
            onChange={(e) => patch("oneTimeEventAmount", numOrZero(e.target.value))}
          />
        </div>
      </div>

      {/* Rate Schedule Toggle */}
      <div className="space-y-1.5 rounded-lg border border-slate-200/80 bg-white/75 p-2.5 dark:border-slate-800 dark:bg-[#08111a]/60">
        <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">
          {copy.labels.rateScheduleTitle}
        </div>
        {state.rateSteps.map((step, idx) => (
          <div key={idx} className="grid grid-cols-12 items-center gap-2">
            <label className="col-span-4 inline-flex items-center gap-1.5 text-[11px]">
              <input
                type="checkbox"
                checked={step.enabled}
                onChange={(e) => {
                  const nextSteps = [...state.rateSteps] as HysaScenarioInput["rateSteps"];
                  nextSteps[idx] = { ...step, enabled: e.target.checked };
                  patch("rateSteps", nextSteps);
                }}
              />
              {copy.labels.enableStep} {idx + 1}
            </label>
            <div className="col-span-4">
              <input
                type="number"
                min={1}
                aria-label={`${copy.labels.afterMonth} ${idx + 1}`}
                dir="ltr"
                className={inputCls}
                value={step.afterMonth}
                onChange={(e) => {
                  const nextSteps = [...state.rateSteps] as HysaScenarioInput["rateSteps"];
                  nextSteps[idx] = { ...step, afterMonth: Math.max(0, numOrZero(e.target.value)) };
                  patch("rateSteps", nextSteps);
                }}
              />
            </div>
            <div className="col-span-4">
              <input
                type="number"
                min={-5}
                max={25}
                step={0.1}
                aria-label={`${copy.labels.newRatePct} ${idx + 1}`}
                dir="ltr"
                className={inputCls}
                value={step.newRatePct}
                onChange={(e) => {
                  const nextSteps = [...state.rateSteps] as HysaScenarioInput["rateSteps"];
                  nextSteps[idx] = { ...step, newRatePct: numOrZero(e.target.value) };
                  patch("rateSteps", nextSteps);
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function HighYieldSavingsEnhanced({ locale }: HighYieldSavingsEnhancedProps) {
  const bundle = getModernPhase8Bundle(locale);
  const copy = bundle.highYieldSavings;

  const [activeTab, setActiveTab] = useState<"calculator" | "fdicHelper" | "compare">("calculator");
  const [scenarioA, setScenarioA] = useState<HysaScenarioInput>(createDefaultHysaScenarioA);
  const [scenarioB, setScenarioB] = useState<HysaScenarioInput>(createDefaultHysaScenarioB);
  const [showTable, setShowTable] = useState(false);
  const [copied, setCopied] = useState(false);

  // FDIC Interest-Earned Helper state
  const [fdicPrincipal, setFdicPrincipal] = useState(10000);
  const [fdicInterest, setFdicInterest] = useState(460);
  const [fdicDays, setFdicDays] = useState(365);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<{
          scenarioA: HysaScenarioInput;
          scenarioB: HysaScenarioInput;
        }>;
        if (parsed.scenarioA) setScenarioA((prev) => ({ ...prev, ...parsed.scenarioA }));
        if (parsed.scenarioB) setScenarioB((prev) => ({ ...prev, ...parsed.scenarioB }));
      }
    } catch {
      // ignore localStorage read errors
    }
  }, []);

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

  const resA = useMemo(() => calculateHighYieldSavings(scenarioA), [scenarioA]);
  const resB = useMemo(() => calculateHighYieldSavings(scenarioB), [scenarioB]);

  const computedFdicApy = useMemo(
    () => fdicApyFromInterestEarned(fdicPrincipal, fdicInterest, fdicDays),
    [fdicPrincipal, fdicInterest, fdicDays]
  );

  const currMeta = CURRENCY_META[scenarioA.currency] ?? CURRENCY_META.USD;
  const fmtA = (val: number, decimals?: number) =>
    formatMoneyIntl(val, scenarioA.currency, locale, decimals);
  const fmtB = (val: number, decimals?: number) =>
    formatMoneyIntl(val, scenarioB.currency, locale, decimals);

  const patchA = <K extends keyof HysaScenarioInput>(key: K, val: HysaScenarioInput[K]) => {
    setScenarioA((prev) => ({ ...prev, [key]: val }));
  };

  const handleClearSaved = () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setScenarioA(createDefaultHysaScenarioA());
    setScenarioB(createDefaultHysaScenarioB());
  };

  const handleCopySummary = async () => {
    if (!resA.ok) return;
    const lines = [
      copy.heading,
      `${copy.outputs.effectiveApyCol}: ${resA.effectiveInitialApyPct.toFixed(2)}% | ${copy.outputs.finalAfterTax}: ${fmtA(resA.finalBalanceAfterTax)}`,
      `${copy.outputs.finalReal}: ${fmtA(resA.finalBalanceReal)} | ${copy.outputs.totalInterestAfterTax}: ${fmtA(resA.totalInterestAfterTax)}`,
      `${copy.outputs.extraVsNationalAvg}: ${fmtA(resA.extraVsNationalAvg)}`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const applyPreset = (
    preset:
      | "hysaVsNational"
      | "fixedVsFalling"
      | "monthly300Vs500"
      | "withVsWithoutDrag"
      | "startNowVsWait6M"
  ) => {
    const base = createDefaultHysaScenarioA();
    if (preset === "hysaVsNational") {
      setScenarioA({ ...base, myRatePct: HYSA_MARKET_EXAMPLES.bestHysaApyPct });
      setScenarioB({ ...base, myRatePct: HYSA_MARKET_EXAMPLES.nationalAvgSavingsApyPct });
    } else if (preset === "fixedVsFalling") {
      setScenarioA(base);
      setScenarioB({
        ...base,
        rateSteps: [
          { enabled: true, afterMonth: 12, newRatePct: Number((base.myRatePct - 1).toFixed(2)) },
          { enabled: false, afterMonth: 24, newRatePct: 3.1 },
          { enabled: false, afterMonth: 36, newRatePct: 2.8 },
        ],
      });
    } else if (preset === "monthly300Vs500") {
      setScenarioA({ ...base, recurringDeposit: 300 });
      setScenarioB({ ...base, recurringDeposit: 500 });
    } else if (preset === "withVsWithoutDrag") {
      setScenarioA({ ...base, marginalTaxPct: 22, inflationPct: 2.5 });
      setScenarioB({ ...base, marginalTaxPct: 0, inflationPct: 0 });
    } else if (preset === "startNowVsWait6M") {
      setScenarioA(base);
      setScenarioB({
        ...base,
        rateSteps: [
          { enabled: true, afterMonth: 1, newRatePct: base.myRatePct },
          { enabled: false, afterMonth: 24, newRatePct: 3.1 },
          { enabled: false, afterMonth: 36, newRatePct: 2.8 },
        ],
        oneTimeEventMonth: 6,
        oneTimeEventAmount: base.initialDeposit,
        initialDeposit: 0,
      });
    }
    setActiveTab("compare");
  };

  // Charts Data
  const lineSeries = useMemo(
    () => [
      {
        id: "myAccount",
        label: copy.charts.myAccountLine,
        color: HYSA_CHART_COLORS.myAccount,
        fillColor: HYSA_CHART_COLORS.myAccount,
        points: resA.monthlySchedule.map((p) => ({ x: p.month, y: p.balanceAfterTax })),
      },
      {
        id: "competitor",
        label: copy.charts.competitorLine,
        color: HYSA_CHART_COLORS.competitor,
        points: resA.monthlySchedule.map((p) => ({ x: p.month, y: p.competitorBalance })),
      },
      {
        id: "nationalAvg",
        label: copy.charts.nationalAvgLine,
        color: HYSA_CHART_COLORS.nationalAvg,
        dashed: true,
        points: resA.monthlySchedule.map((p) => ({ x: p.month, y: p.nationalAvgBalance })),
      },
      {
        id: "deposits",
        label: copy.charts.depositsOnlyLine,
        color: HYSA_CHART_COLORS.depositsOnly,
        dashed: true,
        points: resA.monthlySchedule.map((p) => ({ x: p.month, y: p.totalContributions })),
      },
      {
        id: "realBal",
        label: copy.charts.realBalanceLine,
        color: HYSA_CHART_COLORS.realBalance,
        points: resA.monthlySchedule.map((p) => ({ x: p.month, y: p.balanceReal })),
      },
    ],
    [resA.monthlySchedule, copy.charts]
  );

  const yearlyBarItems = useMemo(() => {
    const step = resA.yearlyBars.length > 20 ? Math.ceil(resA.yearlyBars.length / 20) : 1;
    return resA.yearlyBars
      .filter((_, idx) => idx % step === 0 || idx === resA.yearlyBars.length - 1)
      .map((yr) => ({
        label: `Y${yr.year}`,
        valueA: yr.annualDeposits,
        valueB: yr.annualInterestAfterTax,
      }));
  }, [resA.yearlyBars]);

  const donutSegments = useMemo(() => {
    const recurringTotal = Math.max(0, resA.totalContributions - scenarioA.initialDeposit);
    return [
      {
        label: copy.charts.initialSlice,
        value: Math.max(0, scenarioA.initialDeposit),
        displayValue: fmtA(scenarioA.initialDeposit),
        color: "#0ea5e9",
      },
      {
        label: copy.charts.depositsSlice,
        value: recurringTotal,
        displayValue: fmtA(recurringTotal),
        color: "#f59e0b",
      },
      {
        label: copy.charts.interestSlice,
        value: Math.max(0, resA.totalInterestAfterTax),
        displayValue: fmtA(resA.totalInterestAfterTax),
        color: "#10b981",
      },
      {
        label: copy.charts.taxSlice,
        value: Math.max(0, resA.totalTaxPaid),
        displayValue: fmtA(resA.totalTaxPaid),
        color: "#ef4444",
      },
    ];
  }, [resA, scenarioA.initialDeposit, scenarioA.currency, locale, copy.charts]);

  const compareLineSeries = useMemo(
    () => [
      {
        id: "scenA",
        label: copy.labels.scenarioA,
        color: "#f59e0b",
        points: resA.monthlySchedule.map((p) => ({ x: p.month, y: p.balanceAfterTax })),
      },
      {
        id: "scenB",
        label: copy.labels.scenarioB,
        color: "#0ea5e9",
        dashed: true,
        points: resB.monthlySchedule.map((p) => ({ x: p.month, y: p.balanceAfterTax })),
      },
    ],
    [resA.monthlySchedule, resB.monthlySchedule, copy.labels]
  );

  const deltaRows: DeltaRow[] = useMemo(
    () => [
      {
        key: "finalAfterTax",
        label: copy.outputs.finalAfterTax,
        displayA: fmtA(resA.finalBalanceAfterTax),
        displayB: fmtB(resB.finalBalanceAfterTax),
        valueA: resA.finalBalanceAfterTax,
        valueB: resB.finalBalanceAfterTax,
        formatDelta: (d) => fmtA(d),
        betterWhen: "higher",
      },
      {
        key: "finalReal",
        label: copy.outputs.finalReal,
        displayA: fmtA(resA.finalBalanceReal),
        displayB: fmtB(resB.finalBalanceReal),
        valueA: resA.finalBalanceReal,
        valueB: resB.finalBalanceReal,
        formatDelta: (d) => fmtA(d),
        betterWhen: "higher",
      },
      {
        key: "interestNet",
        label: copy.outputs.totalInterestAfterTax,
        displayA: fmtA(resA.totalInterestAfterTax),
        displayB: fmtB(resB.totalInterestAfterTax),
        valueA: resA.totalInterestAfterTax,
        valueB: resB.totalInterestAfterTax,
        formatDelta: (d) => fmtA(d),
        betterWhen: "higher",
      },
      {
        key: "taxPaid",
        label: copy.outputs.totalTaxPaid,
        displayA: fmtA(resA.totalTaxPaid),
        displayB: fmtB(resB.totalTaxPaid),
        valueA: resA.totalTaxPaid,
        valueB: resB.totalTaxPaid,
        formatDelta: (d) => fmtA(d),
        betterWhen: "lower",
      },
      {
        key: "irr",
        label: copy.outputs.effectiveRealizedYield,
        displayA:
          resA.effectiveRealizedYieldPct !== null
            ? `${resA.effectiveRealizedYieldPct.toFixed(2)}%`
            : "—",
        displayB:
          resB.effectiveRealizedYieldPct !== null
            ? `${resB.effectiveRealizedYieldPct.toFixed(2)}%`
            : "—",
        valueA: resA.effectiveRealizedYieldPct ?? 0,
        valueB: resB.effectiveRealizedYieldPct ?? 0,
        formatDelta: (d) => `${d.toFixed(2)} pp`,
        betterWhen: "higher",
      },
    ],
    [resA, resB, scenarioA.currency, scenarioB.currency, locale, copy.outputs]
  );

  const getCsvRows = (): ReadonlyArray<ReadonlyArray<CsvCell>> => {
    const rows: CsvCell[][] = [
      [copy.csv.sectionSummary],
      [copy.compare.metricCol, copy.labels.scenarioA, copy.labels.scenarioB, copy.compare.deltaCol],
      [copy.labels.currency, scenarioA.currency, scenarioB.currency, ""],
      [copy.outputs.effectiveApyCol, csvNum(resA.effectiveInitialApyPct, 3), csvNum(resB.effectiveInitialApyPct, 3), csvNum(resB.effectiveInitialApyPct - resA.effectiveInitialApyPct, 3)],
      [copy.outputs.totalDeposits, csvNum(resA.totalContributions, 2), csvNum(resB.totalContributions, 2), csvNum(resB.totalContributions - resA.totalContributions, 2)],
      [copy.outputs.totalInterestPreTax, csvNum(resA.totalInterestPreTax, 2), csvNum(resB.totalInterestPreTax, 2), csvNum(resB.totalInterestPreTax - resA.totalInterestPreTax, 2)],
      [copy.outputs.totalTaxPaid, csvNum(resA.totalTaxPaid, 2), csvNum(resB.totalTaxPaid, 2), csvNum(resB.totalTaxPaid - resA.totalTaxPaid, 2)],
      [copy.outputs.totalInterestAfterTax, csvNum(resA.totalInterestAfterTax, 2), csvNum(resB.totalInterestAfterTax, 2), csvNum(resB.totalInterestAfterTax - resA.totalInterestAfterTax, 2)],
      [copy.outputs.finalNominal, csvNum(resA.finalBalanceNominal, 2), csvNum(resB.finalBalanceNominal, 2), csvNum(resB.finalBalanceNominal - resA.finalBalanceNominal, 2)],
      [copy.outputs.finalAfterTax, csvNum(resA.finalBalanceAfterTax, 2), csvNum(resB.finalBalanceAfterTax, 2), csvNum(resB.finalBalanceAfterTax - resA.finalBalanceAfterTax, 2)],
      [copy.outputs.finalReal, csvNum(resA.finalBalanceReal, 2), csvNum(resB.finalBalanceReal, 2), csvNum(resB.finalBalanceReal - resA.finalBalanceReal, 2)],
      [copy.outputs.insuredAmount, csvNum(resA.insuredAmount, 2), csvNum(resB.insuredAmount, 2), csvNum(resB.insuredAmount - resA.insuredAmount, 2)],
      [copy.outputs.uninsuredAmount, csvNum(resA.uninsuredAmount, 2), csvNum(resB.uninsuredAmount, 2), csvNum(resB.uninsuredAmount - resA.uninsuredAmount, 2)],
      [],
      [copy.csv.sectionAccounts],
      [copy.outputs.myAccountCol, copy.outputs.competitorCol, copy.outputs.nationalAvgCol, copy.outputs.extraVsNationalAvg],
      [csvNum(resA.finalBalanceAfterTax, 2), csvNum(resA.competitorFinalAfterTax, 2), csvNum(resA.nationalAvgFinalAfterTax, 2), csvNum(resA.extraVsNationalAvg, 2)],
      [],
      [copy.csv.sectionSchedule],
      [
        copy.charts.colMonth,
        `${copy.labels.scenarioA} ${copy.charts.colRatePct}`,
        `${copy.labels.scenarioA} ${copy.charts.colDeposit}`,
        `${copy.labels.scenarioA} ${copy.charts.colInterest}`,
        `${copy.labels.scenarioA} ${copy.charts.colTax}`,
        `${copy.labels.scenarioA} ${copy.charts.colBalanceAfterTax}`,
        `${copy.labels.scenarioA} ${copy.charts.colRealBalance}`,
        `${copy.labels.scenarioB} ${copy.charts.colBalanceAfterTax}`,
        `${copy.compare.deltaCol}`,
      ],
    ];

    const maxLen = Math.max(resA.monthlySchedule.length, resB.monthlySchedule.length);
    for (let i = 0; i < maxLen; i++) {
      const ma = resA.monthlySchedule[i];
      const mb = resB.monthlySchedule[i];
      rows.push([
        ma?.month ?? mb?.month ?? i + 1,
        ma ? csvNum(ma.appliedApyPct, 3) : "",
        ma ? csvNum(ma.deposit, 2) : "",
        ma ? csvNum(ma.interestPreTax, 2) : "",
        ma ? csvNum(ma.taxPaid, 2) : "",
        ma ? csvNum(ma.balanceAfterTax, 2) : "",
        ma ? csvNum(ma.balanceReal, 2) : "",
        mb ? csvNum(mb.balanceAfterTax, 2) : "",
        ma && mb ? csvNum(mb.balanceAfterTax - ma.balanceAfterTax, 2) : "",
      ]);
    }
    return rows;
  };

  const inputCls =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20 dark:border-slate-700 dark:bg-[#0b1521] dark:text-slate-100";
  const labelCls = "mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300";

  return (
    <div className="space-y-6 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0d1722] sm:p-6">
      {/* Top Tabs & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label={copy.heading}>
          {(
            [
              ["calculator", copy.tabs.calculator],
              ["fdicHelper", copy.tabs.fdicHelper],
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
            slug="high-yield-savings-calculator"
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

      {/* Withdrawal shortfall warning */}
      {resA.withdrawalShortfallWarning && (
        <div
          role="status"
          className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-900 dark:border-amber-500/40 dark:bg-amber-950/30 dark:text-amber-200"
        >
          {copy.outputs.withdrawalWarning}
        </div>
      )}

      {/* KPI Hero Row */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-emerald-300 bg-emerald-50/70 p-4 dark:border-emerald-500/40 dark:bg-emerald-950/25">
          <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            {copy.outputs.finalAfterTax}
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-950 dark:text-white">
            <bdi dir="ltr" className="tabular-nums">
              {fmtA(resA.finalBalanceAfterTax)}
            </bdi>
          </div>
          <div className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">
            {copy.outputs.finalNominal}: <bdi dir="ltr">{fmtA(resA.finalBalanceNominal)}</bdi>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
          <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            {copy.outputs.finalReal}
          </div>
          <div className="mt-2 text-xl font-extrabold text-violet-700 dark:text-violet-300">
            <bdi dir="ltr" className="tabular-nums">
              {fmtA(resA.finalBalanceReal)}
            </bdi>
          </div>
          <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            {copy.outputs.effectiveRealizedYield}:{" "}
            <bdi dir="ltr">
              {resA.effectiveRealizedYieldPct !== null
                ? `${resA.effectiveRealizedYieldPct.toFixed(2)}%`
                : "—"}
            </bdi>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
          <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            {copy.outputs.totalInterestAfterTax}
          </div>
          <div className="mt-2 text-xl font-extrabold text-emerald-700 dark:text-emerald-300">
            <bdi dir="ltr" className="tabular-nums">
              {fmtA(resA.totalInterestAfterTax)}
            </bdi>
          </div>
          <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            {copy.outputs.totalTaxPaid}: <bdi dir="ltr">{fmtA(resA.totalTaxPaid)}</bdi>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
          <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            {copy.outputs.extraVsNationalAvg}
          </div>
          <div className="mt-2 text-xl font-extrabold text-amber-700 dark:text-amber-300">
            <bdi dir="ltr" className="tabular-nums">
              {resA.extraVsNationalAvg >= 0 ? "+" : ""}
              {fmtA(resA.extraVsNationalAvg)}
            </bdi>
          </div>
          <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            {copy.outputs.extraVsCompetitor}:{" "}
            <bdi dir="ltr">
              {resA.extraVsCompetitor >= 0 ? "+" : ""}
              {fmtA(resA.extraVsCompetitor)}
            </bdi>
          </div>
        </div>
      </div>

      {/* TAB 1: PLANNER */}
      {activeTab === "calculator" && (
        <div className="space-y-6">
          {/* Deposits, Frequency & Horizon */}
          <section className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-[#08111a]/50">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {copy.sections.depositsAndHorizon}
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label htmlFor="hysa-init" className={labelCls}>
                  {copy.labels.initialDeposit}
                </label>
                <input
                  id="hysa-init"
                  type="number"
                  min={0}
                  step={500}
                  dir="ltr"
                  className={inputCls}
                  value={scenarioA.initialDeposit}
                  onChange={(e) =>
                    patchA("initialDeposit", Math.max(0, numOrZero(e.target.value)))
                  }
                />
              </div>

              <div>
                <label htmlFor="hysa-rec" className={labelCls}>
                  {copy.labels.recurringDeposit}
                </label>
                <input
                  id="hysa-rec"
                  type="number"
                  min={0}
                  step={50}
                  dir="ltr"
                  className={inputCls}
                  value={scenarioA.recurringDeposit}
                  onChange={(e) =>
                    patchA("recurringDeposit", Math.max(0, numOrZero(e.target.value)))
                  }
                />
              </div>

              <div>
                <label htmlFor="hysa-freq" className={labelCls}>
                  {copy.labels.contributionFrequency}
                </label>
                <select
                  id="hysa-freq"
                  className={inputCls}
                  value={scenarioA.contributionFrequency}
                  onChange={(e) =>
                    patchA("contributionFrequency", e.target.value as ContributionFrequency)
                  }
                >
                  <option value="weekly">{copy.options.weekly}</option>
                  <option value="biweekly">{copy.options.biweekly}</option>
                  <option value="monthly">{copy.options.monthly}</option>
                  <option value="yearly">{copy.options.yearly}</option>
                </select>
              </div>

              <div>
                <label htmlFor="hysa-timing" className={labelCls}>
                  {copy.labels.contributionTiming}
                </label>
                <select
                  id="hysa-timing"
                  className={inputCls}
                  value={scenarioA.contributionTiming}
                  onChange={(e) =>
                    patchA("contributionTiming", e.target.value as ContributionTiming)
                  }
                >
                  <option value="end">{copy.options.endOfPeriod}</option>
                  <option value="start">{copy.options.startOfPeriod}</option>
                </select>
              </div>

              <div>
                <label htmlFor="hysa-inc" className={labelCls}>
                  {copy.labels.annualIncreasePct}
                </label>
                <input
                  id="hysa-inc"
                  type="number"
                  min={0}
                  max={25}
                  step={0.5}
                  dir="ltr"
                  className={inputCls}
                  value={scenarioA.annualContributionIncreasePct}
                  onChange={(e) =>
                    patchA("annualContributionIncreasePct", Math.max(0, numOrZero(e.target.value)))
                  }
                />
              </div>

              <div>
                <label htmlFor="hysa-yrs" className={labelCls}>
                  {copy.labels.horizonYears}
                </label>
                <input
                  id="hysa-yrs"
                  type="number"
                  min={HYSA_LIMITS.minYears}
                  max={HYSA_LIMITS.maxYears}
                  dir="ltr"
                  className={inputCls}
                  value={scenarioA.horizonYears}
                  onChange={(e) =>
                    patchA(
                      "horizonYears",
                      Math.min(
                        HYSA_LIMITS.maxYears,
                        Math.max(HYSA_LIMITS.minYears, numOrZero(e.target.value))
                      )
                    )
                  }
                />
              </div>

              <div>
                <label htmlFor="hysa-solve" className={labelCls}>
                  {copy.labels.solveMode}
                </label>
                <select
                  id="hysa-solve"
                  className={inputCls}
                  value={scenarioA.solveMode}
                  onChange={(e) => patchA("solveMode", e.target.value as SavingsSolveMode)}
                >
                  <option value="balance">{copy.options.solveBalance}</option>
                  <option value="timeToTarget">{copy.options.solveTimeToTarget}</option>
                </select>
              </div>

              <div>
                <label htmlFor="hysa-target" className={labelCls}>
                  {copy.labels.targetBalance}
                </label>
                <input
                  id="hysa-target"
                  type="number"
                  min={100}
                  step={1000}
                  dir="ltr"
                  className={inputCls}
                  value={scenarioA.targetBalance}
                  onChange={(e) => patchA("targetBalance", Math.max(0, numOrZero(e.target.value)))}
                />
              </div>

              <div>
                <label htmlFor="hysa-ot-mo" className={labelCls}>
                  {copy.labels.oneTimeMonth}
                </label>
                <input
                  id="hysa-ot-mo"
                  type="number"
                  min={0}
                  max={scenarioA.horizonYears * 12}
                  dir="ltr"
                  className={inputCls}
                  value={scenarioA.oneTimeEventMonth}
                  onChange={(e) =>
                    patchA("oneTimeEventMonth", Math.max(0, Math.round(numOrZero(e.target.value))))
                  }
                />
              </div>

              <div>
                <label htmlFor="hysa-ot-amt" className={labelCls}>
                  {copy.labels.oneTimeAmount}
                </label>
                <input
                  id="hysa-ot-amt"
                  type="number"
                  step={500}
                  dir="ltr"
                  className={inputCls}
                  value={scenarioA.oneTimeEventAmount}
                  onChange={(e) => patchA("oneTimeEventAmount", numOrZero(e.target.value))}
                />
              </div>
            </div>
          </section>

          {/* Rates, APY/APR & Variable Schedule */}
          <section className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-[#08111a]/50">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {copy.sections.ratesAndSchedule}
              </h3>
              <span className="rounded-md bg-slate-200/80 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                <bdi dir="ltr">
                  APY: {resA.effectiveInitialApyPct.toFixed(2)}% | APR:{" "}
                  {resA.effectiveInitialAprPct.toFixed(2)}%
                </bdi>
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label htmlFor="hysa-ratemode" className={labelCls}>
                  {copy.labels.rateMode}
                </label>
                <select
                  id="hysa-ratemode"
                  className={inputCls}
                  value={scenarioA.rateMode}
                  onChange={(e) => patchA("rateMode", e.target.value as RateInputMode)}
                >
                  <option value="apy">{copy.options.apy}</option>
                  <option value="apr">{copy.options.apr}</option>
                </select>
              </div>

              <div>
                <label htmlFor="hysa-comp" className={labelCls}>
                  {copy.labels.compounding}
                </label>
                <select
                  id="hysa-comp"
                  className={inputCls}
                  value={scenarioA.compounding}
                  onChange={(e) => patchA("compounding", e.target.value as CompoundingFrequency)}
                >
                  <option value="daily">{copy.options.daily}</option>
                  <option value="monthly">{copy.options.monthly}</option>
                  <option value="quarterly">{copy.options.quarterly}</option>
                  <option value="annually">{copy.options.annually}</option>
                </select>
              </div>

              <div>
                <label htmlFor="hysa-myrate" className={labelCls}>
                  {copy.labels.myRatePct}
                </label>
                <input
                  id="hysa-myrate"
                  type="number"
                  min={HYSA_LIMITS.minRatePct}
                  max={HYSA_LIMITS.maxRatePct}
                  step={0.05}
                  dir="ltr"
                  className={inputCls}
                  value={scenarioA.myRatePct}
                  onChange={(e) => patchA("myRatePct", numOrZero(e.target.value))}
                />
              </div>

              <div>
                <label htmlFor="hysa-comprate" className={labelCls}>
                  {copy.labels.competitorRatePct}
                </label>
                <input
                  id="hysa-comprate"
                  type="number"
                  min={HYSA_LIMITS.minRatePct}
                  max={HYSA_LIMITS.maxRatePct}
                  step={0.05}
                  dir="ltr"
                  className={inputCls}
                  value={scenarioA.competitorRatePct}
                  onChange={(e) => patchA("competitorRatePct", numOrZero(e.target.value))}
                />
              </div>

              <div>
                <label htmlFor="hysa-natrate" className={labelCls}>
                  {copy.labels.nationalAvgRatePct}
                </label>
                <input
                  id="hysa-natrate"
                  type="number"
                  min={HYSA_LIMITS.minRatePct}
                  max={HYSA_LIMITS.maxRatePct}
                  step={0.05}
                  dir="ltr"
                  className={inputCls}
                  value={scenarioA.nationalAvgRatePct}
                  onChange={(e) => patchA("nationalAvgRatePct", numOrZero(e.target.value))}
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="hysa-shock" className={labelCls}>
                  {copy.labels.rateShockPct}:{" "}
                  <bdi dir="ltr" className="font-bold text-amber-700 dark:text-amber-300">
                    {scenarioA.rateShockPct > 0 ? `+${scenarioA.rateShockPct}` : scenarioA.rateShockPct} pp
                  </bdi>
                </label>
                <input
                  id="hysa-shock"
                  type="range"
                  min={HYSA_LIMITS.minShockPct}
                  max={HYSA_LIMITS.maxShockPct}
                  step={0.25}
                  dir="ltr"
                  value={scenarioA.rateShockPct}
                  onChange={(e) => patchA("rateShockPct", numOrZero(e.target.value))}
                  className="mt-2 w-full accent-amber-500"
                />
              </div>
            </div>

            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {copy.labels.apyTooltip} {copy.labels.exampleRatesNote}
            </p>

            {/* Rate steps & balance tiers */}
            <div className="grid grid-cols-1 gap-4 pt-1 lg:grid-cols-2">
              <div className="space-y-2 rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-[#0d1722]">
                <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
                  {copy.labels.rateScheduleTitle}
                </div>
                {scenarioA.rateSteps.map((st, idx) => (
                  <div key={idx} className="grid grid-cols-12 items-center gap-2 text-xs">
                    <label className="col-span-4 inline-flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={st.enabled}
                        onChange={(e) => {
                          const next = [...scenarioA.rateSteps] as HysaScenarioInput["rateSteps"];
                          next[idx] = { ...st, enabled: e.target.checked };
                          patchA("rateSteps", next);
                        }}
                      />
                      {copy.labels.enableStep} {idx + 1}
                    </label>
                    <input
                      type="number"
                      min={1}
                      dir="ltr"
                      aria-label={`${copy.labels.afterMonth} ${idx + 1}`}
                      value={st.afterMonth}
                      onChange={(e) => {
                        const next = [...scenarioA.rateSteps] as HysaScenarioInput["rateSteps"];
                        next[idx] = { ...st, afterMonth: Math.max(0, numOrZero(e.target.value)) };
                        patchA("rateSteps", next);
                      }}
                      className="col-span-4 rounded-lg border border-slate-300 px-2 py-1 text-xs tabular-nums dark:border-slate-700 dark:bg-[#0b1521]"
                    />
                    <input
                      type="number"
                      min={-5}
                      max={25}
                      step={0.1}
                      dir="ltr"
                      aria-label={`${copy.labels.newRatePct} ${idx + 1}`}
                      value={st.newRatePct}
                      onChange={(e) => {
                        const next = [...scenarioA.rateSteps] as HysaScenarioInput["rateSteps"];
                        next[idx] = { ...st, newRatePct: numOrZero(e.target.value) };
                        patchA("rateSteps", next);
                      }}
                      className="col-span-4 rounded-lg border border-slate-300 px-2 py-1 text-xs tabular-nums dark:border-slate-700 dark:bg-[#0b1521]"
                    />
                  </div>
                ))}
              </div>

              <div className="space-y-2 rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-[#0d1722]">
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-100">
                  <input
                    type="checkbox"
                    checked={scenarioA.useTieredRates}
                    onChange={(e) => patchA("useTieredRates", e.target.checked)}
                  />
                  {copy.labels.useTieredRates}
                </label>
                {scenarioA.tiers.map((tier, idx) => (
                  <div key={idx} className="grid grid-cols-12 items-center gap-2 text-xs">
                    <span className="col-span-4 text-[11px] text-slate-500">
                      {copy.labels.minBalance} {idx + 1}
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={5000}
                      dir="ltr"
                      disabled={!scenarioA.useTieredRates}
                      value={tier.minBalance}
                      onChange={(e) => {
                        const next = [...scenarioA.tiers] as HysaScenarioInput["tiers"];
                        next[idx] = { ...tier, minBalance: Math.max(0, numOrZero(e.target.value)) };
                        patchA("tiers", next);
                      }}
                      className="col-span-4 rounded-lg border border-slate-300 px-2 py-1 text-xs tabular-nums disabled:opacity-50 dark:border-slate-700 dark:bg-[#0b1521]"
                    />
                    <input
                      type="number"
                      min={-5}
                      max={25}
                      step={0.05}
                      dir="ltr"
                      disabled={!scenarioA.useTieredRates}
                      value={tier.ratePct}
                      onChange={(e) => {
                        const next = [...scenarioA.tiers] as HysaScenarioInput["tiers"];
                        next[idx] = { ...tier, ratePct: numOrZero(e.target.value) };
                        patchA("tiers", next);
                      }}
                      className="col-span-4 rounded-lg border border-slate-300 px-2 py-1 text-xs tabular-nums disabled:opacity-50 dark:border-slate-700 dark:bg-[#0b1521]"
                    />
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Taxes, Inflation, Fees & Deposit Insurance */}
          <section className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-[#08111a]/50">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {copy.sections.taxesFeesInsurance}
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label htmlFor="hysa-tax" className={labelCls}>
                  {copy.labels.marginalTaxPct}
                </label>
                <input
                  id="hysa-tax"
                  type="number"
                  min={0}
                  max={60}
                  step={1}
                  dir="ltr"
                  className={inputCls}
                  value={scenarioA.marginalTaxPct}
                  onChange={(e) => patchA("marginalTaxPct", Math.max(0, numOrZero(e.target.value)))}
                />
              </div>
              <div>
                <label htmlFor="hysa-infl" className={labelCls}>
                  {copy.labels.inflationPct}
                </label>
                <input
                  id="hysa-infl"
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
                <label htmlFor="hysa-fee" className={labelCls}>
                  {copy.labels.monthlyFee}
                </label>
                <input
                  id="hysa-fee"
                  type="number"
                  min={0}
                  step={1}
                  dir="ltr"
                  className={inputCls}
                  value={scenarioA.monthlyFee}
                  onChange={(e) => patchA("monthlyFee", Math.max(0, numOrZero(e.target.value)))}
                />
              </div>
              <div>
                <label htmlFor="hysa-ins" className={labelCls}>
                  {copy.labels.insuranceLimit}
                </label>
                <input
                  id="hysa-ins"
                  type="number"
                  min={0}
                  step={25000}
                  dir="ltr"
                  className={inputCls}
                  value={scenarioA.insuranceLimit}
                  onChange={(e) => patchA("insuranceLimit", Math.max(0, numOrZero(e.target.value)))}
                />
              </div>
            </div>

            <div
              className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-xs ${
                resA.exceedsInsuranceLimit
                  ? "border-amber-400 bg-amber-50 text-amber-900 dark:border-amber-500/40 dark:bg-amber-950/30 dark:text-amber-200"
                  : "border-emerald-300 bg-emerald-50/70 text-emerald-900 dark:border-emerald-500/40 dark:bg-emerald-950/25 dark:text-emerald-200"
              }`}
            >
              <span className="font-semibold">
                {resA.exceedsInsuranceLimit
                  ? copy.outputs.insuranceWarning
                  : copy.outputs.insuranceSafe}
              </span>
              <div className="flex flex-wrap items-center gap-3">
                <span>
                  {copy.outputs.insuredAmount}: <bdi dir="ltr" className="font-bold">{fmtA(resA.insuredAmount)}</bdi>
                </span>
                {resA.uninsuredAmount > 0 && (
                  <span>
                    {copy.outputs.uninsuredAmount}:{" "}
                    <bdi dir="ltr" className="font-bold text-rose-700 dark:text-rose-300">
                      {fmtA(resA.uninsuredAmount)}
                    </bdi>
                  </span>
                )}
              </div>
            </div>

            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {copy.labels.taxNote} {copy.labels.insuranceNote}
            </p>
          </section>

          {/* Doubling Time, Target Solve & Account Comparison */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {copy.sections.milestones}
              </h3>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-lg bg-white p-2.5 dark:bg-[#0d1722]">
                  <div className="text-[11px] text-slate-500">{copy.outputs.ruleOf72}</div>
                  <bdi dir="ltr" className="text-base font-bold tabular-nums">
                    {resA.ruleOf72Years !== null
                      ? `${resA.ruleOf72Years.toFixed(1)} ${copy.outputs.yearsSuffix}`
                      : "—"}
                  </bdi>
                </div>
                <div className="rounded-lg bg-white p-2.5 dark:bg-[#0d1722]">
                  <div className="text-[11px] text-slate-500">{copy.outputs.exactDoubling}</div>
                  <bdi dir="ltr" className="text-base font-bold tabular-nums">
                    {resA.exactDoublingYears !== null
                      ? `${resA.exactDoublingYears.toFixed(1)} ${copy.outputs.yearsSuffix}`
                      : "—"}
                  </bdi>
                </div>
                <div className="rounded-lg bg-white p-2.5 dark:bg-[#0d1722]">
                  <div className="text-[11px] text-slate-500">{copy.outputs.timeToTargetSim}</div>
                  <bdi dir="ltr" className="text-base font-bold tabular-nums">
                    {resA.simulatedMonthsToTarget !== null
                      ? `${resA.simulatedMonthsToTarget} ${copy.outputs.monthsSuffix}`
                      : copy.outputs.notReached}
                  </bdi>
                </div>
                <div className="rounded-lg bg-white p-2.5 dark:bg-[#0d1722]">
                  <div className="text-[11px] text-slate-500">{copy.outputs.closedFormMonths}</div>
                  <bdi dir="ltr" className="text-base font-bold tabular-nums">
                    {resA.closedFormMonthsToTarget !== null
                      ? `${resA.closedFormMonthsToTarget.toFixed(1)} ${copy.outputs.monthsSuffix}`
                      : "—"}
                  </bdi>
                </div>
              </div>

              <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
                <table className="w-full text-start text-xs">
                  <thead>
                    <tr className="bg-white text-[11px] font-semibold text-slate-600 dark:bg-[#0d1722] dark:text-slate-400">
                      <th className="px-2.5 py-1.5 text-start">{copy.outputs.yearCol}</th>
                      <th className="px-2.5 py-1.5 text-end">{copy.outputs.finalAfterTax}</th>
                      <th className="px-2.5 py-1.5 text-end">{copy.outputs.finalReal}</th>
                      <th className="px-2.5 py-1.5 text-end">{copy.outputs.nationalAvgCol}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {resA.milestones.map((m) => (
                      <tr key={m.years}>
                        <td className="px-2.5 py-1.5 font-semibold">
                          <bdi dir="ltr">{m.years} {copy.outputs.yearsSuffix}</bdi>
                        </td>
                        <td className="px-2.5 py-1.5 text-end tabular-nums">
                          <bdi dir="ltr">{fmtA(m.afterTaxBalance)}</bdi>
                        </td>
                        <td className="px-2.5 py-1.5 text-end tabular-nums">
                          <bdi dir="ltr">{fmtA(m.realBalance)}</bdi>
                        </td>
                        <td className="px-2.5 py-1.5 text-end tabular-nums">
                          <bdi dir="ltr">{fmtA(m.nationalAvgBalance)}</bdi>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {copy.sections.accountComparison}
              </h3>
              <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0d1722]">
                <table className="w-full text-start text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400">
                      <th className="px-3 py-2 text-start">{copy.compare.metricCol}</th>
                      <th className="px-3 py-2 text-end">{copy.outputs.myAccountCol}</th>
                      <th className="px-3 py-2 text-end">{copy.outputs.competitorCol}</th>
                      <th className="px-3 py-2 text-end">{copy.outputs.nationalAvgCol}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    <tr>
                      <td className="px-3 py-2 font-medium">{copy.outputs.effectiveApyCol}</td>
                      <td className="px-3 py-2 text-end font-bold text-emerald-700 tabular-nums dark:text-emerald-300">
                        <bdi dir="ltr">{resA.effectiveInitialApyPct.toFixed(2)}%</bdi>
                      </td>
                      <td className="px-3 py-2 text-end tabular-nums">
                        <bdi dir="ltr">{resA.competitorEffectiveApyPct.toFixed(2)}%</bdi>
                      </td>
                      <td className="px-3 py-2 text-end tabular-nums">
                        <bdi dir="ltr">{resA.nationalAvgEffectiveApyPct.toFixed(2)}%</bdi>
                      </td>
                    </tr>
                    <tr>
                      <td className="px-3 py-2 font-medium">{copy.outputs.finalAfterTax}</td>
                      <td className="px-3 py-2 text-end font-bold tabular-nums">
                        <bdi dir="ltr">{fmtA(resA.finalBalanceAfterTax)}</bdi>
                      </td>
                      <td className="px-3 py-2 text-end tabular-nums">
                        <bdi dir="ltr">{fmtA(resA.competitorFinalAfterTax)}</bdi>
                      </td>
                      <td className="px-3 py-2 text-end tabular-nums">
                        <bdi dir="ltr">{fmtA(resA.nationalAvgFinalAfterTax)}</bdi>
                      </td>
                    </tr>
                    <tr>
                      <td className="px-3 py-2 font-medium">{copy.outputs.totalDeposits}</td>
                      <td className="px-3 py-2 text-end tabular-nums" colSpan={3}>
                        <bdi dir="ltr">{fmtA(resA.totalContributions)}</bdi>
                      </td>
                    </tr>
                    <tr>
                      <td className="px-3 py-2 font-medium">{copy.outputs.totalFeesPaid}</td>
                      <td className="px-3 py-2 text-end tabular-nums" colSpan={3}>
                        <bdi dir="ltr">{fmtA(resA.totalFeesPaid)}</bdi>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <DonutChart
                segments={donutSegments}
                centerLabel={copy.outputs.finalAfterTax}
                centerValue={fmtA(resA.finalBalanceAfterTax)}
                ariaLabel={copy.charts.sourceDonutTitle}
              />
            </div>
          </div>

          {/* Interactive Charts */}
          <LiveLineChart
            title={copy.charts.growthLineTitle}
            ariaLabel={copy.charts.growthLineTitle}
            series={lineSeries}
            xLabel={copy.charts.xMonths}
            yLabel={copy.charts.yBalance}
            xFormat={(x) => `${Math.round(x)}m`}
            yFormat={(y) => compactMoney(y, currMeta.symbol)}
          />

          <LiveBarChart
            title={copy.charts.yearlyBarsTitle}
            ariaLabel={copy.charts.yearlyBarsTitle}
            items={yearlyBarItems}
            labelA={copy.charts.depositsBar}
            labelB={copy.charts.interestBar}
            colorA={HYSA_CHART_COLORS.depositBar}
            colorB={HYSA_CHART_COLORS.interestBar}
            yFormat={(v) => compactMoney(v, currMeta.symbol)}
          />

          {/* Monthly Data Table Toggle */}
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => setShowTable((p) => !p)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
            >
              {showTable ? copy.labels.hideDataTable : copy.labels.showDataTable}
            </button>

            {showTable && (
              <div className="max-h-96 overflow-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full min-w-[640px] text-start text-xs">
                  <thead className="sticky top-0 bg-slate-50 dark:bg-slate-900">
                    <tr className="border-b border-slate-200 text-[11px] font-semibold text-slate-600 dark:border-slate-800 dark:text-slate-400">
                      <th className="px-3 py-2 text-start">{copy.charts.colMonth}</th>
                      <th className="px-3 py-2 text-end">{copy.charts.colRatePct}</th>
                      <th className="px-3 py-2 text-end">{copy.charts.colDeposit}</th>
                      <th className="px-3 py-2 text-end">{copy.charts.colInterest}</th>
                      <th className="px-3 py-2 text-end">{copy.charts.colTax}</th>
                      <th className="px-3 py-2 text-end">{copy.charts.colBalanceAfterTax}</th>
                      <th className="px-3 py-2 text-end">{copy.charts.colRealBalance}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {resA.monthlySchedule.map((row) => (
                      <tr key={row.month} className="hover:bg-slate-50/70 dark:hover:bg-slate-900/30">
                        <td className="px-3 py-1.5 tabular-nums">
                          <bdi dir="ltr">{row.month}</bdi>
                        </td>
                        <td className="px-3 py-1.5 text-end tabular-nums">
                          <bdi dir="ltr">{row.appliedApyPct.toFixed(2)}%</bdi>
                        </td>
                        <td className="px-3 py-1.5 text-end tabular-nums">
                          <bdi dir="ltr">{fmtA(row.deposit)}</bdi>
                        </td>
                        <td className="px-3 py-1.5 text-end tabular-nums">
                          <bdi dir="ltr">{fmtA(row.interestPreTax, 2)}</bdi>
                        </td>
                        <td className="px-3 py-1.5 text-end tabular-nums">
                          <bdi dir="ltr">{fmtA(row.taxPaid, 2)}</bdi>
                        </td>
                        <td className="px-3 py-1.5 text-end font-semibold tabular-nums">
                          <bdi dir="ltr">{fmtA(row.balanceAfterTax, 2)}</bdi>
                        </td>
                        <td className="px-3 py-1.5 text-end tabular-nums">
                          <bdi dir="ltr">{fmtA(row.balanceReal, 2)}</bdi>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: FDIC APY FROM INTEREST EARNED */}
      {activeTab === "fdicHelper" && (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/60 p-5 dark:border-slate-800 dark:bg-[#08111a]/60">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {copy.fdicHelper.title}
            </h3>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
              {copy.fdicHelper.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="fdic-principal" className={labelCls}>
                {copy.fdicHelper.principal}
              </label>
              <input
                id="fdic-principal"
                type="number"
                min={1}
                step={500}
                dir="ltr"
                className={inputCls}
                value={fdicPrincipal}
                onChange={(e) => setFdicPrincipal(Math.max(0, numOrZero(e.target.value)))}
              />
            </div>

            <div>
              <label htmlFor="fdic-interest" className={labelCls}>
                {copy.fdicHelper.interestEarned}
              </label>
              <input
                id="fdic-interest"
                type="number"
                min={0}
                step={10}
                dir="ltr"
                className={inputCls}
                value={fdicInterest}
                onChange={(e) => setFdicInterest(Math.max(0, numOrZero(e.target.value)))}
              />
            </div>

            <div>
              <label htmlFor="fdic-days" className={labelCls}>
                {copy.fdicHelper.daysInTerm}
              </label>
              <input
                id="fdic-days"
                type="number"
                min={1}
                max={3650}
                dir="ltr"
                className={inputCls}
                value={fdicDays}
                onChange={(e) => setFdicDays(Math.max(1, numOrZero(e.target.value)))}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-emerald-300 bg-emerald-50/70 p-4 dark:border-emerald-500/40 dark:bg-emerald-950/25">
            <div>
              <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                {copy.fdicHelper.computedApy}
              </div>
              <div className="mt-1 text-3xl font-extrabold text-emerald-700 dark:text-emerald-300">
                <bdi dir="ltr" className="tabular-nums">
                  {computedFdicApy !== null ? `${computedFdicApy.toFixed(3)}%` : "—"}
                </bdi>
              </div>
              <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                <bdi dir="ltr">{copy.fdicHelper.formulaText}</bdi>
              </div>
            </div>

            <button
              type="button"
              disabled={computedFdicApy === null}
              onClick={() => {
                if (computedFdicApy === null) return;
                setScenarioA((prev) => ({
                  ...prev,
                  rateMode: "apy",
                  myRatePct: Number(computedFdicApy.toFixed(3)),
                }));
                setActiveTab("calculator");
              }}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-emerald-700 disabled:opacity-40"
            >
              {copy.fdicHelper.applyToMyRate}
            </button>
          </div>
        </div>
      )}

      {/* TAB 3: A/B COMPARE */}
      {activeTab === "compare" && (
        <div className="space-y-5">
          <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/60">
            <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
              {copy.sections.presets}
            </div>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["hysaVsNational", copy.presets.hysaVsNational],
                  ["fixedVsFalling", copy.presets.fixedVsFalling],
                  ["monthly300Vs500", copy.presets.monthly300Vs500],
                  ["withVsWithoutDrag", copy.presets.withVsWithoutDrag],
                  ["startNowVsWait6M", copy.presets.startNowVsWait6M],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => applyPreset(key)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-[#0d1722] dark:text-slate-200 dark:hover:border-amber-400"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <LiveLineChart
            title={copy.charts.growthLineTitle}
            ariaLabel={copy.compare.title}
            series={compareLineSeries}
            xLabel={copy.charts.xMonths}
            yLabel={copy.charts.yBalance}
            xFormat={(x) => `${Math.round(x)}m`}
            yFormat={(y) => compactMoney(y, currMeta.symbol)}
          />

          <ScenarioCompare
            title={copy.compare.title}
            labelA={copy.labels.scenarioA}
            labelB={copy.labels.scenarioB}
            copyAToBLabel={copy.labels.copyAToB}
            resetLabel={copy.labels.reset}
            onCopyAToB={() => setScenarioB(JSON.parse(JSON.stringify(scenarioA)))}
            onReset={() => {
              setScenarioA(createDefaultHysaScenarioA());
              setScenarioB(createDefaultHysaScenarioB());
            }}
            panelA={
              <HysaScenarioForm
                prefix="hysa-a"
                state={scenarioA}
                onChange={setScenarioA}
                copy={copy}
                compact={true}
              />
            }
            panelB={
              <HysaScenarioForm
                prefix="hysa-b"
                state={scenarioB}
                onChange={setScenarioB}
                copy={copy}
                compact={true}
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

      {/* Footer Notes & Disclaimers */}
      <div className="space-y-1.5 border-t border-slate-200 pt-4 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
        <p>{copy.labels.planningDisclaimer}</p>
        <p>{copy.labels.privacyNote}</p>
      </div>
    </div>
  );
}
