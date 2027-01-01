"use client";

import React, { useEffect, useMemo, useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import { getModernPhase10Bundle } from "@/i18n/expansion/modern10";
import {
  SOLAR_CONSTANTS,
  type SolarPvInput,
  type SolarLossBudgetInput,
} from "@/lib/expansion/solarPvConfig";
import { calculateSolarPv } from "@/lib/expansion/solarPvMath";
import { CalculatorShell } from "@/components/viral/CalculatorShell";
import { ResultCard } from "@/components/viral/ResultCard";
import { NumberField } from "@/components/viral/NumberField";
import { SegmentedControl, type SegmentedOption } from "@/components/viral/SegmentedControl";
import { ShareButton } from "@/components/viral/ShareButton";
import {
  LiveLineChart,
  LiveBarChart,
  type LineSeriesDef,
  type GroupedBarItem,
} from "@/components/expansion/shared/LiveChart";
import { DonutChart, type SimpleChartSegment } from "@/components/viral/SimpleChart";
import { ScenarioCompare, type DeltaRow } from "@/components/expansion/shared/ScenarioCompare";
import { CsvExportButton, csvNum, type CsvCell } from "@/components/expansion/shared/CsvExportButton";

interface SolarPvEnhancedProps {
  locale: LocaleCode;
  initialPresetId?: string;
}

type TabType = "sizing" | "losses" | "battery" | "economics" | "compare";

const LOSS_COLORS = [
  "#f59e0b",
  "#eab308",
  "#f97316",
  "#ef4444",
  "#3b82f6",
  "#8b5cf6",
  "#ec4899",
  "#14b8a6",
];

function num(value: string, fallback: number): number {
  const n = parseFloat(value);
  return Number.isFinite(n) ? n : fallback;
}

export function SolarPvEnhanced({ locale, initialPresetId }: SolarPvEnhancedProps) {
  const isRtl = locale === "ar" || locale === "ur";
  const bundle = getModernPhase10Bundle(locale);
  const copy = bundle.solarPv;

  const [tab, setTab] = useState<TabType>("sizing");

  const [energyMode, setEnergyMode] = useState<"monthlyBill" | "dailyKwh" | "appliances" | "offsetTarget">("monthlyBill");
  const [monthlyBillKwh, setMonthlyBillKwh] = useState<string>("900");
  const [dailyKwhInput, setDailyKwhInput] = useState<string>("30");
  const [offsetTargetPct, setOffsetTargetPct] = useState<string>("100");
  const [futureLoadGrowthPct, setFutureLoadGrowthPct] = useState<string>("0");

  const [pshMode, setPshMode] = useState<"direct" | "seasonal">("direct");
  const [directPsh, setDirectPsh] = useState<string>("5.2");

  const [prMode, setPrMode] = useState<"itemized" | "direct">("itemized");
  const [directPr, setDirectPr] = useState<string>("0.78");
  const [tiltLossPct, setTiltLossPct] = useState<string>("3");
  const [shadingLossPct, setShadingLossPct] = useState<string>("2");

  const [tempDerating, setTempDerating] = useState<string>(String(SOLAR_CONSTANTS.defaultLosses.tempDeratingPct));
  const [soiling, setSoiling] = useState<string>(String(SOLAR_CONSTANTS.defaultLosses.soilingPct));
  const [shading, setShading] = useState<string>(String(SOLAR_CONSTANTS.defaultLosses.shadingPct));
  const [mismatch, setMismatch] = useState<string>(String(SOLAR_CONSTANTS.defaultLosses.mismatchPct));
  const [dcWiring, setDcWiring] = useState<string>(String(SOLAR_CONSTANTS.defaultLosses.dcWiringPct));
  const [inverterLoss, setInverterLoss] = useState<string>(String(SOLAR_CONSTANTS.defaultLosses.inverterLossPct));
  const [acWiring, setAcWiring] = useState<string>(String(SOLAR_CONSTANTS.defaultLosses.acWiringPct));
  const [availability, setAvailability] = useState<string>(String(SOLAR_CONSTANTS.defaultLosses.availabilityPct));

  const [panelWattage, setPanelWattage] = useState<string>("450");
  const [roofAreaM2, setRoofAreaM2] = useState<string>("50");

  const [systemType, setSystemType] = useState<"gridTied" | "gridTiedBattery" | "offGrid">("gridTied");
  const [backupDays, setBackupDays] = useState<string>("1.5");
  const [dodPct, setDodPct] = useState<string>("80");
  const [systemVoltage, setSystemVoltage] = useState<string>("48");

  const [costPerKw, setCostPerKw] = useState<string>("1600");
  const [tariffRate, setTariffRate] = useState<string>("0.22");
  const [feedInTariff, setFeedInTariff] = useState<string>("0.08");
  const [degradationPct, setDegradationPct] = useState<string>("0.5");
  const [incentiveRebate, setIncentiveRebate] = useState<string>("1500");

  const [bPanelWattage, setBPanelWattage] = useState<string>("550");
  const [bCostPerKw, setBCostPerKw] = useState<string>("1450");
  const [bOffsetTarget, setBOffsetTarget] = useState<string>("100");
  const [showTable, setShowTable] = useState(false);

  const presets = useMemo(
    () => [
      { id: "home-standard", label: copy.presets.homeStandard, monthlyKwh: 900, sunHours: 5.2, tariff: 0.22, costPerKw: 1600, panelWp: 450, sys: "gridTied" as const },
      { id: "commercial", label: copy.presets.commercialRooftop, monthlyKwh: 12000, sunHours: 5.5, tariff: 0.18, costPerKw: 1350, panelWp: 550, sys: "gridTied" as const },
      { id: "off-grid", label: copy.presets.offGridCabin, monthlyKwh: 450, sunHours: 4.8, tariff: 0.30, costPerKw: 2200, panelWp: 400, sys: "offGrid" as const },
      { id: "high-eff", label: copy.presets.highEfficiencyPanels, monthlyKwh: 900, sunHours: 5.2, tariff: 0.22, costPerKw: 1750, panelWp: 450, sys: "gridTiedBattery" as const },
    ],
    [copy.presets]
  );

  const applyPreset = (id: string) => {
    const found = presets.find((p) => p.id === id);
    if (!found) return;
    setEnergyMode("monthlyBill");
    setMonthlyBillKwh(String(found.monthlyKwh));
    setDirectPsh(String(found.sunHours));
    setTariffRate(String(found.tariff));
    setCostPerKw(String(found.costPerKw));
    setPanelWattage(String(found.panelWp));
    setSystemType(found.sys);
  };

  useEffect(() => {
    if (initialPresetId) applyPreset(initialPresetId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPresetId]);

  const inputA: SolarPvInput = useMemo(() => {
    const losses: SolarLossBudgetInput = {
      tempDeratingPct: num(tempDerating, 8),
      soilingPct: num(soiling, 2),
      shadingPct: num(shading, 3),
      mismatchPct: num(mismatch, 2),
      dcWiringPct: num(dcWiring, 2),
      inverterLossPct: num(inverterLoss, 3),
      acWiringPct: num(acWiring, 1),
      availabilityPct: num(availability, 99),
      annualDegradationPct: num(degradationPct, 0.5),
    };
    return {
      energySourceMode: energyMode,
      monthlyBillKwh: num(monthlyBillKwh, 900),
      dailyKwhInput: num(dailyKwhInput, 30),
      appliances: [],
      offsetTargetPct: num(offsetTargetPct, 100),
      futureLoadGrowthPct: num(futureLoadGrowthPct, 0),
      pshMode,
      directPsh: num(directPsh, 5.2),
      monthlyPsh: SOLAR_CONSTANTS.defaultMonthlyPsh,
      panelWp: num(panelWattage, 450),
      panelWidthM: 1.134,
      panelHeightM: 1.722,
      tiltOrientationLossPct: num(tiltLossPct, 3),
      shadingLossPct: num(shadingLossPct, 2),
      roofAreaAvailableM2: num(roofAreaM2, 50),
      installType: "fixedRoof",
      trackerGainPct: 20,
      prMode,
      directPr: num(directPr, 0.78),
      losses,
      systemType,
      autonomyDays: num(backupDays, 1.5),
      batteryChemistry: "liFePO4",
      batteryDodPct: num(dodPct, 80),
      systemVoltageV: num(systemVoltage, 48),
      chargeControllerEffPct: 95,
      dcAcRatio: 1.2,
      costPerW: num(costPerKw, 1600) / 1000,
      fixedPrice: 0,
      tariffPerKwh: num(tariffRate, 0.22),
      tariffEscalationPct: 3,
      exportRatePerKwh: num(feedInTariff, 0.08),
      selfConsumptionPct: 80,
      incentives: num(incentiveRebate, 0),
      omCostPerYear: 150,
      discountRatePct: 5,
      lifetimeYears: 25,
      inverterReplaceYear: 12,
      inverterReplaceCost: 2000,
      loanAmount: 0,
      loanRatePct: 5,
      loanTermYears: 10,
      emissionFactorGCo2PerKwh: 400,
    };
  }, [
    energyMode,
    monthlyBillKwh,
    dailyKwhInput,
    offsetTargetPct,
    futureLoadGrowthPct,
    pshMode,
    directPsh,
    prMode,
    directPr,
    tiltLossPct,
    shadingLossPct,
    panelWattage,
    roofAreaM2,
    systemType,
    backupDays,
    dodPct,
    systemVoltage,
    costPerKw,
    tariffRate,
    feedInTariff,
    degradationPct,
    incentiveRebate,
    tempDerating,
    soiling,
    shading,
    mismatch,
    dcWiring,
    inverterLoss,
    acWiring,
    availability,
  ]);

  const inputB: SolarPvInput = useMemo(
    () => ({
      ...inputA,
      panelWp: num(bPanelWattage, 550),
      costPerW: num(bCostPerKw, 1450) / 1000,
      offsetTargetPct: num(bOffsetTarget, 100),
    }),
    [inputA, bPanelWattage, bCostPerKw, bOffsetTarget]
  );

  const resultA = useMemo(() => calculateSolarPv(inputA), [inputA]);
  const resultB = useMemo(() => calculateSolarPv(inputB), [inputB]);

  const monthlyBarItems: GroupedBarItem[] = useMemo(
    () =>
      resultA.monthlyTable.map((pt) => ({
        label: pt.monthName,
        valueA: Math.round(pt.productionKwh),
        valueB: Math.round(pt.consumptionKwh),
      })),
    [resultA]
  );

  const cashFlowLineData: LineSeriesDef[] = useMemo(
    () => [
      {
        id: "cashflow",
        label: copy.charts.cashSeries,
        color: "#10b981",
        fillColor: "#10b981",
        points: resultA.cashFlowTable.map((cf) => ({ x: cf.year, y: cf.cumulativeCashFlow })),
      },
    ],
    [resultA, copy.charts.cashSeries]
  );

  const lossDonutSegments: SimpleChartSegment[] = useMemo(
    () =>
      resultA.prLossBreakdown
        .filter((item) => item.lossPct > 0)
        .map((item, idx) => ({
          label: item.label,
          value: Number(item.lossPct.toFixed(1)),
          displayValue: `${item.lossPct.toFixed(1)}%`,
          color: LOSS_COLORS[idx % LOSS_COLORS.length],
        })),
    [resultA]
  );

  const getCsvRows = (): ReadonlyArray<ReadonlyArray<CsvCell>> => {
    const rows: CsvCell[][] = [
      [copy.csv.sectionSummary],
      [copy.outputs.requiredKwP, csvNum(resultA.requiredKwP, 2)],
      [copy.outputs.panelCount, resultA.panelCount],
      [copy.outputs.installedKwP, csvNum(resultA.installedKwP, 2)],
      [copy.outputs.effectivePr, csvNum(resultA.effectivePr * 100, 1)],
      [copy.outputs.annualProductionYear1Kwh, csvNum(resultA.annualProductionYear1Kwh, 0)],
      [copy.outputs.netCost, csvNum(resultA.netCost, 2)],
      [copy.outputs.simplePayback, resultA.simplePaybackYears !== null ? csvNum(resultA.simplePaybackYears, 2) : ""],
      [copy.outputs.npv, csvNum(resultA.npv, 2)],
      [copy.outputs.lcoe, csvNum(resultA.lcoePerKwh, 4)],
      [],
      [copy.csv.sectionCashFlow],
      ["Year", "Production (kWh)", "Savings", "O&M", "Net Cash Flow", "Cumulative Cash Flow"],
      ...resultA.cashFlowTable.map((cf) => [
        cf.year,
        csvNum(cf.productionKwh, 0),
        csvNum(cf.savings, 2),
        csvNum(cf.omCost, 2),
        csvNum(cf.netCashFlow, 2),
        csvNum(cf.cumulativeCashFlow, 2),
      ]),
    ];
    return rows;
  };

  const handleCopyAToB = () => {
    setBPanelWattage(panelWattage);
    setBCostPerKw(costPerKw);
    setBOffsetTarget(offsetTargetPct);
  };

  const handleReset = () => {
    setEnergyMode("monthlyBill");
    setMonthlyBillKwh("900");
    setDailyKwhInput("30");
    setOffsetTargetPct("100");
    setFutureLoadGrowthPct("0");
    setPshMode("direct");
    setDirectPsh("5.2");
    setPrMode("itemized");
    setDirectPr("0.78");
    setPanelWattage("450");
    setRoofAreaM2("50");
    setSystemType("gridTied");
    setCostPerKw("1600");
    setTariffRate("0.22");
    setFeedInTariff("0.08");
    setIncentiveRebate("1500");
    setBPanelWattage("550");
    setBCostPerKw("1450");
    setBOffsetTarget("100");
  };

  const scenarioDeltaRows: DeltaRow[] = useMemo(
    () => [
      {
        key: "kwp",
        label: copy.outputs.requiredKwP,
        displayA: `${resultA.requiredKwP.toFixed(2)} kWp`,
        displayB: `${resultB.requiredKwP.toFixed(2)} kWp`,
        valueA: resultA.requiredKwP,
        valueB: resultB.requiredKwP,
        formatDelta: (diff) => `${diff.toFixed(2)} kWp`,
        betterWhen: "neutral",
      },
      {
        key: "panels",
        label: copy.outputs.panelCount,
        displayA: `${resultA.panelCount}`,
        displayB: `${resultB.panelCount}`,
        valueA: resultA.panelCount,
        valueB: resultB.panelCount,
        formatDelta: (diff) => `${Math.round(diff)}`,
        betterWhen: "lower",
      },
      {
        key: "netcost",
        label: copy.outputs.netCost,
        displayA: `$${Math.round(resultA.netCost).toLocaleString()}`,
        displayB: `$${Math.round(resultB.netCost).toLocaleString()}`,
        valueA: resultA.netCost,
        valueB: resultB.netCost,
        formatDelta: (diff) => `$${Math.round(diff).toLocaleString()}`,
        betterWhen: "lower",
      },
      {
        key: "payback",
        label: copy.outputs.simplePayback,
        displayA: resultA.simplePaybackYears !== null ? `${resultA.simplePaybackYears.toFixed(1)} yrs` : copy.outputs.notApplicable,
        displayB: resultB.simplePaybackYears !== null ? `${resultB.simplePaybackYears.toFixed(1)} yrs` : copy.outputs.notApplicable,
        valueA: resultA.simplePaybackYears ?? 99,
        valueB: resultB.simplePaybackYears ?? 99,
        formatDelta: (diff) => `${diff.toFixed(1)} yrs`,
        betterWhen: "lower",
      },
      {
        key: "npv",
        label: copy.outputs.npv,
        displayA: `$${Math.round(resultA.npv).toLocaleString()}`,
        displayB: `$${Math.round(resultB.npv).toLocaleString()}`,
        valueA: resultA.npv,
        valueB: resultB.npv,
        formatDelta: (diff) => `$${Math.round(diff).toLocaleString()}`,
        betterWhen: "higher",
      },
    ],
    [resultA, resultB, copy.outputs]
  );

  const tabOptions: SegmentedOption<TabType>[] = [
    { value: "sizing", label: copy.tabs.sizing },
    { value: "losses", label: copy.tabs.lossBudget },
    { value: "battery", label: copy.tabs.offGrid },
    { value: "economics", label: copy.tabs.economics },
    { value: "compare", label: copy.tabs.compare },
  ];

  const roofFits = resultA.requiredAreaM2 <= num(roofAreaM2, 50);

  return (
    <CalculatorShell
      title={copy.heading}
      subtitle={copy.subtitle}
      badge={copy.badge}
      dir={isRtl ? "rtl" : "ltr"}
      actions={
        <>
          <CsvExportButton
            label={copy.csv.exportLabel}
            slug="solar-pv-sizing"
            getRows={getCsvRows}
          />
          <ShareButton
            shareTitle={copy.heading}
            copiedLabel={copy.labels.copied}
            label={copy.labels.copySummary}
          />
        </>
      }
      inputsPanel={
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {presets.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p.id)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
              >
                {p.label}
              </button>
            ))}
          </div>

          <SegmentedControl<TabType>
            ariaLabel={copy.heading}
            options={tabOptions}
            value={tab}
            onChange={setTab}
            compact
          />

          {tab === "sizing" && (
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
              <div className="space-y-1.5">
                <label htmlFor="solar-energy-mode" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {copy.labels.energySourceMode}
                </label>
                <select
                  id="solar-energy-mode"
                  value={energyMode}
                  onChange={(e) => setEnergyMode(e.target.value as typeof energyMode)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
                >
                  <option value="monthlyBill">{copy.options.monthlyBill}</option>
                  <option value="dailyKwh">{copy.options.dailyKwh}</option>
                </select>
              </div>
              {energyMode === "monthlyBill" ? (
                <NumberField
                  id="solar-monthly-kwh"
                  label={copy.labels.monthlyBillKwh}
                  value={monthlyBillKwh}
                  onChange={setMonthlyBillKwh}
                  min={1}
                  max={50000}
                  step="10"
                  suffix="kWh"
                />
              ) : (
                <NumberField
                  id="solar-daily-kwh"
                  label={copy.labels.dailyKwhInput}
                  value={dailyKwhInput}
                  onChange={setDailyKwhInput}
                  min={1}
                  max={2000}
                  step="1"
                  suffix="kWh"
                />
              )}
              <NumberField
                id="solar-offset-target"
                label={copy.labels.offsetTargetPct}
                value={offsetTargetPct}
                onChange={setOffsetTargetPct}
                min={10}
                max={200}
                step="5"
                suffix="%"
              />
              <div className="space-y-1.5">
                <label htmlFor="solar-psh-mode" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {copy.labels.pshMode}
                </label>
                <select
                  id="solar-psh-mode"
                  value={pshMode}
                  onChange={(e) => setPshMode(e.target.value as "direct" | "seasonal")}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
                >
                  <option value="direct">{copy.options.directPsh}</option>
                  <option value="seasonal">{copy.options.seasonalPsh}</option>
                </select>
              </div>
              {pshMode === "direct" && (
                <NumberField
                  id="solar-psh"
                  label={copy.labels.directPsh}
                  value={directPsh}
                  onChange={setDirectPsh}
                  min={0.5}
                  max={9}
                  step="0.1"
                  suffix="h"
                />
              )}
              <NumberField
                id="solar-panel-wp"
                label={copy.labels.panelWp}
                value={panelWattage}
                onChange={setPanelWattage}
                min={100}
                max={800}
                step="5"
                suffix="W"
              />
              <NumberField
                id="solar-roof-area"
                label={copy.labels.roofAreaAvailableM2}
                value={roofAreaM2}
                onChange={setRoofAreaM2}
                min={5}
                max={5000}
                step="5"
                suffix="m²"
              />
            </div>
          )}

          {tab === "losses" && (
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
              <div className="space-y-1.5">
                <label htmlFor="solar-pr-mode" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {copy.labels.prMode}
                </label>
                <select
                  id="solar-pr-mode"
                  value={prMode}
                  onChange={(e) => setPrMode(e.target.value as "itemized" | "direct")}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
                >
                  <option value="itemized">{copy.options.itemizedPr}</option>
                  <option value="direct">{copy.options.directPr}</option>
                </select>
              </div>
              {prMode === "direct" ? (
                <NumberField
                  id="solar-direct-pr"
                  label={copy.labels.directPr}
                  value={directPr}
                  onChange={setDirectPr}
                  min={0.3}
                  max={0.95}
                  step="0.01"
                />
              ) : (
                <>
                  <NumberField id="solar-loss-temp" label="Temperature Derating" value={tempDerating} onChange={setTempDerating} min={0} max={25} step="0.5" suffix="%" />
                  <NumberField id="solar-loss-soiling" label="Soiling & Dust" value={soiling} onChange={setSoiling} min={0} max={15} step="0.5" suffix="%" />
                  <NumberField id="solar-loss-shading" label={copy.labels.shadingLossPct} value={shading} onChange={setShading} min={0} max={25} step="0.5" suffix="%" />
                  <NumberField id="solar-loss-inverter" label="Inverter Efficiency Loss" value={inverterLoss} onChange={setInverterLoss} min={1} max={12} step="0.5" suffix="%" />
                  <NumberField id="solar-loss-dc" label="DC Wiring Drop" value={dcWiring} onChange={setDcWiring} min={0.5} max={10} step="0.5" suffix="%" />
                  <NumberField id="solar-loss-ac" label="AC Wiring Drop" value={acWiring} onChange={setAcWiring} min={0} max={5} step="0.5" suffix="%" />
                  <NumberField id="solar-loss-mismatch" label="Module Mismatch" value={mismatch} onChange={setMismatch} min={0} max={10} step="0.5" suffix="%" />
                  <NumberField id="solar-loss-tilt" label={copy.labels.tiltOrientationLossPct} value={tiltLossPct} onChange={setTiltLossPct} min={0} max={25} step="0.5" suffix="%" />
                  <NumberField id="solar-loss-avail" label="System Availability" value={availability} onChange={setAvailability} min={80} max={100} step="0.5" suffix="%" />
                </>
              )}
            </div>
          )}

          {tab === "battery" && (
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
              <div className="space-y-1.5">
                <label htmlFor="solar-system-type" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {copy.labels.systemType}
                </label>
                <select
                  id="solar-system-type"
                  value={systemType}
                  onChange={(e) => setSystemType(e.target.value as typeof systemType)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
                >
                  <option value="gridTied">{copy.options.gridTied}</option>
                  <option value="gridTiedBattery">{copy.options.gridTiedBattery}</option>
                  <option value="offGrid">{copy.options.offGrid}</option>
                </select>
              </div>
              <NumberField id="solar-backup-days" label={copy.labels.autonomyDays} value={backupDays} onChange={setBackupDays} min={0.5} max={7} step="0.5" suffix="d" />
              <NumberField id="solar-dod" label={copy.labels.batteryDodPct} value={dodPct} onChange={setDodPct} min={30} max={100} step="5" suffix="%" />
              <NumberField id="solar-voltage" label={copy.labels.systemVoltageV} value={systemVoltage} onChange={setSystemVoltage} min={12} max={400} step="12" suffix="V" />
            </div>
          )}

          {tab === "economics" && (
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
              <NumberField id="solar-cost-kw" label="Installed Cost ($/kW)" value={costPerKw} onChange={setCostPerKw} min={400} max={6000} step="50" prefix="$" />
              <NumberField id="solar-tariff" label={copy.labels.tariffPerKwh} value={tariffRate} onChange={setTariffRate} min={0.02} max={1.5} step="0.01" prefix="$" />
              <NumberField id="solar-export-rate" label={copy.labels.exportRatePerKwh} value={feedInTariff} onChange={setFeedInTariff} min={0} max={0.8} step="0.01" prefix="$" />
              <NumberField id="solar-incentive" label={copy.labels.incentives} value={incentiveRebate} onChange={setIncentiveRebate} min={0} max={50000} step="100" prefix="$" />
              <NumberField id="solar-degradation" label="Annual Panel Degradation" value={degradationPct} onChange={setDegradationPct} min={0} max={2} step="0.1" suffix="%" />
            </div>
          )}

          {tab === "compare" && (
            <div className="space-y-3 rounded-xl border border-sky-300/60 bg-sky-50/40 p-4 dark:border-sky-500/30 dark:bg-sky-500/5">
              <NumberField id="solar-b-wp" label={`${copy.labels.scenarioB} — ${copy.labels.panelWp}`} value={bPanelWattage} onChange={setBPanelWattage} min={100} max={800} step="5" suffix="W" />
              <NumberField id="solar-b-cost" label={`${copy.labels.scenarioB} — $/kW`} value={bCostPerKw} onChange={setBCostPerKw} min={400} max={6000} step="50" prefix="$" />
              <NumberField id="solar-b-offset" label={`${copy.labels.scenarioB} — ${copy.labels.offsetTargetPct}`} value={bOffsetTarget} onChange={setBOffsetTarget} min={10} max={200} step="5" suffix="%" />
            </div>
          )}

          <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
            {copy.labels.privacyNote}
          </p>
        </div>
      }
      resultsPanel={
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <ResultCard
              label={copy.outputs.requiredKwP}
              value={`${resultA.requiredKwP.toFixed(2)} kWp`}
              subtext={`${resultA.panelCount} × ${inputA.panelWp}W · ${resultA.installedKwP.toFixed(2)} kWp`}
              highlight
            />
            <ResultCard
              label={copy.outputs.annualProductionYear1Kwh}
              value={`${Math.round(resultA.annualProductionYear1Kwh).toLocaleString()} kWh`}
              subtext={`${copy.outputs.capacityFactor}: ${resultA.capacityFactorPct.toFixed(1)}%`}
              tone="emerald"
            />
            <ResultCard
              label={copy.outputs.offsetAchieved}
              value={`${resultA.offsetAchievedPct.toFixed(0)}%`}
              subtext={`${copy.outputs.effectivePr}: ${(resultA.effectivePr * 100).toFixed(1)}%`}
              tone="sky"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <ResultCard
              label={copy.outputs.inverterSizeKwAc}
              value={`${resultA.inverterSizeKwAc.toFixed(2)} kW`}
            />
            <ResultCard
              label={copy.outputs.requiredAreaM2}
              value={`${resultA.requiredAreaM2.toFixed(1)} m²`}
              tone={roofFits ? "default" : "rose"}
            />
            <ResultCard
              label={copy.outputs.simplePayback}
              value={resultA.simplePaybackYears !== null ? `${resultA.simplePaybackYears.toFixed(1)} yrs` : copy.outputs.notApplicable}
            />
            <ResultCard
              label={copy.outputs.co2Avoided}
              value={`${(resultA.lifetimeCo2AvoidedKg / 1000).toFixed(1)} t`}
              tone="emerald"
            />
          </div>

          {tab === "sizing" && (
            <div className="space-y-3">
              <LiveBarChart
                title={copy.charts.monthlyProductionTitle}
                ariaLabel={copy.charts.monthlyProductionTitle}
                items={monthlyBarItems}
                labelA={copy.charts.prodSeries}
                labelB={copy.charts.consSeries}
                yFormat={(v) => `${Math.round(v)}`}
              />
              <button
                type="button"
                onClick={() => setShowTable((s) => !s)}
                className="text-xs font-semibold text-amber-700 hover:underline dark:text-amber-300"
              >
                {showTable ? copy.labels.hideDataTable : copy.labels.showDataTable}
              </button>
              {showTable && (
                <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                  <table className="w-full text-start text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400">
                        <th className="px-3 py-2 text-start">{copy.charts.colMonth}</th>
                        <th className="px-3 py-2 text-end">{copy.charts.colPsh}</th>
                        <th className="px-3 py-2 text-end">{copy.charts.colCons}</th>
                        <th className="px-3 py-2 text-end">{copy.charts.colProd}</th>
                        <th className="px-3 py-2 text-end">{copy.charts.colSurplus}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                      {resultA.monthlyTable.map((pt) => (
                        <tr key={pt.monthIndex}>
                          <td className="px-3 py-1.5 font-medium">{pt.monthName}</td>
                          <td className="px-3 py-1.5 text-end tabular-nums"><bdi dir="ltr">{pt.psh.toFixed(1)}</bdi></td>
                          <td className="px-3 py-1.5 text-end tabular-nums"><bdi dir="ltr">{Math.round(pt.consumptionKwh)}</bdi></td>
                          <td className="px-3 py-1.5 text-end tabular-nums"><bdi dir="ltr">{Math.round(pt.productionKwh)}</bdi></td>
                          <td className="px-3 py-1.5 text-end tabular-nums"><bdi dir="ltr">{pt.surplusDeficitKwh >= 0 ? "+" : ""}{Math.round(pt.surplusDeficitKwh)}</bdi></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {tab === "losses" && (
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
              <h4 className="mb-3 text-xs font-semibold text-slate-800 dark:text-slate-100">
                {copy.charts.lossWaterFallTitle}
              </h4>
              <DonutChart
                segments={lossDonutSegments}
                centerLabel={copy.outputs.effectivePr}
                centerValue={`${(resultA.effectivePr * 100).toFixed(1)}%`}
                ariaLabel={copy.charts.lossWaterFallTitle}
              />
            </div>
          )}

          {tab === "battery" && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <ResultCard
                label={copy.outputs.batteryUsableWh}
                value={resultA.batteryNominalWh >= 1000 ? `${(resultA.batteryNominalWh / 1000).toFixed(1)} kWh` : `${Math.round(resultA.batteryNominalWh)} Wh`}
                subtext={`${Math.round(resultA.batteryAhAtVoltage)} Ah @ ${systemVoltage}V`}
                highlight
              />
              <ResultCard
                label={copy.outputs.chargeControllerAmps}
                value={`${Math.ceil(resultA.chargeControllerAmps)} A`}
                subtext={`${systemType === "gridTied" ? copy.options.gridTied : systemType === "gridTiedBattery" ? copy.options.gridTiedBattery : copy.options.offGrid}`}
                tone="sky"
              />
            </div>
          )}

          {tab === "economics" && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <ResultCard
                  label={copy.outputs.netCost}
                  value={`$${Math.round(resultA.netCost).toLocaleString()}`}
                  subtext={`${copy.outputs.grossCost}: $${Math.round(resultA.grossCost).toLocaleString()}`}
                />
                <ResultCard
                  label={copy.outputs.npv}
                  value={`$${Math.round(resultA.npv).toLocaleString()}`}
                  subtext={`${copy.outputs.irr}: ${resultA.irrPct !== null ? `${resultA.irrPct.toFixed(1)}%` : copy.outputs.notApplicable}`}
                  tone={resultA.npv >= 0 ? "emerald" : "rose"}
                />
                <ResultCard
                  label={copy.outputs.lcoe}
                  value={`$${resultA.lcoePerKwh.toFixed(3)}/kWh`}
                  subtext={`${copy.outputs.year1Savings}: $${Math.round(resultA.year1Savings).toLocaleString()}`}
                />
              </div>
              <LiveLineChart
                title={copy.charts.cashFlowTitle}
                ariaLabel={copy.charts.cashFlowTitle}
                series={cashFlowLineData}
                xLabel="Year"
                yLabel="$"
                allowNegativeY
                xFormat={(x) => `Yr ${Math.round(x)}`}
                yFormat={(y) => `$${Math.round(y / 1000)}k`}
                height={240}
              />
            </div>
          )}

          {tab === "compare" && (
            <ScenarioCompare
              title={copy.compare.title}
              labelA={copy.labels.scenarioA}
              labelB={copy.labels.scenarioB}
              copyAToBLabel={copy.labels.copyAToB}
              resetLabel={copy.labels.reset}
              onCopyAToB={handleCopyAToB}
              onReset={handleReset}
              panelA={
                <div className="text-xs text-slate-700 dark:text-slate-300">
                  <bdi dir="ltr">{`${resultA.requiredKwP.toFixed(2)} kWp · ${resultA.panelCount} × ${inputA.panelWp}W · $${Math.round(resultA.netCost).toLocaleString()}`}</bdi>
                </div>
              }
              panelB={
                <div className="text-xs text-slate-700 dark:text-slate-300">
                  <bdi dir="ltr">{`${resultB.requiredKwP.toFixed(2)} kWp · ${resultB.panelCount} × ${inputB.panelWp}W · $${Math.round(resultB.netCost).toLocaleString()}`}</bdi>
                </div>
              }
              deltaTitle={copy.compare.deltaTitle}
              metricColLabel={copy.compare.metricCol}
              deltaColLabel={copy.compare.deltaCol}
              pctColLabel={copy.compare.pctCol}
              statusColLabel={copy.compare.statusCol}
              betterLabel={copy.compare.better}
              worseLabel={copy.compare.worse}
              sameLabel={copy.compare.same}
              rows={scenarioDeltaRows}
            />
          )}

          <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
            {copy.labels.planningDisclaimer}
          </p>
        </div>
      }
    />
  );
}

export default SolarPvEnhanced;
