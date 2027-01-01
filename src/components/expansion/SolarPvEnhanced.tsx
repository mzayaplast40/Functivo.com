"use client";

import React, { useEffect, useMemo, useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import { getModernPhase10Bundle } from "@/i18n/expansion/modern10";
import {
  type SolarPvInput,
  type SolarLossBudgetInput,
} from "@/lib/expansion/solarPvConfig";
import { calculateSolarPv, type SolarPvResult } from "@/lib/expansion/solarPvMath";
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
import { DonutChart } from "@/components/viral/SimpleChart";
import { ScenarioCompare, type DeltaRow } from "@/components/expansion/shared/ScenarioCompare";
import { CsvExportButton, type CsvCell } from "@/components/expansion/shared/CsvExportButton";
import { HowToUse } from "@/components/viral/HowToUse";
import { FaqAccordion } from "@/components/viral/FaqAccordion";

const LOCAL_SOLAR_PRESETS = [
  { id: "home-standard", label: "Home Standard (900 kWh)", monthlyKwh: 900, sunHours: 5.2, tariff: 0.22, costPerKw: 1600 },
  { id: "commercial", label: "Commercial (4,500 kWh)", monthlyKwh: 4500, sunHours: 5.5, tariff: 0.18, costPerKw: 1400 },
  { id: "off-grid", label: "Off-Grid Cabin (400 kWh)", monthlyKwh: 400, sunHours: 4.8, tariff: 0.30, costPerKw: 2200 },
];

interface SolarPvEnhancedProps {
  locale: LocaleCode;
  initialPresetId?: string;
}

type TabType = "sizing" | "losses" | "battery" | "economics" | "compare";

export function SolarPvEnhanced({ locale, initialPresetId }: SolarPvEnhancedProps) {
  const isRtl = locale === "ar" || locale === "ur";
  const bundle = getModernPhase10Bundle(locale);
  const copy = bundle.solarPv;

  const [tab, setTab] = useState<TabType>("sizing");

  const [energyMode, setEnergyMode] = useState<"monthlyBill" | "dailyKwh" | "appliances" | "offsetTarget">("monthlyBill");
  const [monthlyBillKwh, setMonthlyBillKwh] = useState<string>("900");
  const [dailyKwhInput, setDailyKwhInput] = useState<string>("30");
  const [offsetTargetPct, setOffsetTargetPct] = useState<string>("100");
  const [futureLoadGrowthPct, setFutureLoadGrowthPct] = useState<string>("5");
  
  const [pshMode, setPshMode] = useState<"direct" | "seasonal">("direct");
  const [directPsh, setDirectPsh] = useState<string>("5.2");
  
  const [prMode, setPrMode] = useState<"itemized" | "direct">("itemized");
  const [directPr, setDirectPr] = useState<string>("0.78");
  const [tiltLossPct, setTiltLossPct] = useState<string>("3");
  const [shadingLossPct, setShadingLossPct] = useState<string>("2");

  const [tempDerating, setTempDerating] = useState<string>("8");
  const [soiling, setSoiling] = useState<string>("3");
  const [shading, setShading] = useState<string>("2");
  const [mismatch, setMismatch] = useState<string>("2");
  const [dcWiring, setDcWiring] = useState<string>("1.5");
  const [inverterLoss, setInverterLoss] = useState<string>("3");
  const [acWiring, setAcWiring] = useState<string>("1");
  const [availability, setAvailability] = useState<string>("99");

  const [panelWattage, setPanelWattage] = useState<string>("450");
  const [panelEfficiencyPct, setPanelEfficiencyPct] = useState<string>("21.5");
  const [roofAreaM2, setRoofAreaM2] = useState<string>("50");

  const [systemType, setSystemType] = useState<"gridTied" | "gridTiedBattery" | "offGrid">("gridTied");
  const [backupDays, setBackupDays] = useState<string>("1.5");
  const [dodPct, setDodPct] = useState<string>("80");
  const [systemVoltage, setSystemVoltage] = useState<string>("48");

  const [costPerKw, setCostPerKw] = useState<string>("1600");
  const [tariffRate, setTariffRate] = useState<string>("0.22");
  const [feedInTariff, setFeedInTariff] = useState<string>("0.08");
  const [inflationRatePct, setInflationRatePct] = useState<string>("3.5");
  const [degradationPct, setDegradationPct] = useState<string>("0.5");
  const [incentiveRebate, setIncentiveRebate] = useState<string>("1500");

  const [bPanelWattage, setBPanelWattage] = useState<string>("550");
  const [bCostPerKw, setBCostPerKw] = useState<string>("1450");
  const [bOffsetTarget, setBOffsetTarget] = useState<string>("120");

  useEffect(() => {
    if (!initialPresetId) return;
    const found = LOCAL_SOLAR_PRESETS.find((p) => p.id === initialPresetId);
    if (found) {
      setMonthlyBillKwh(String(found.monthlyKwh));
      setDirectPsh(String(found.sunHours));
      setTariffRate(String(found.tariff));
      setCostPerKw(String(found.costPerKw));
    }
  }, [initialPresetId]);

  const inputA: SolarPvInput = useMemo(() => {
    const losses: SolarLossBudgetInput = {
      tempDeratingPct: parseFloat(tempDerating) || 8,
      soilingPct: parseFloat(soiling) || 3,
      shadingPct: parseFloat(shading) || 2,
      mismatchPct: parseFloat(mismatch) || 2,
      dcWiringPct: parseFloat(dcWiring) || 1.5,
      inverterLossPct: parseFloat(inverterLoss) || 3,
      acWiringPct: parseFloat(acWiring) || 1,
      availabilityPct: parseFloat(availability) || 99,
      annualDegradationPct: parseFloat(degradationPct) || 0.5,
    };
    return {
      energySourceMode: energyMode,
      monthlyBillKwh: parseFloat(monthlyBillKwh) || 900,
      dailyKwhInput: parseFloat(dailyKwhInput) || 30,
      appliances: [],
      offsetTargetPct: parseFloat(offsetTargetPct) || 100,
      futureLoadGrowthPct: parseFloat(futureLoadGrowthPct) || 0,
      pshMode,
      directPsh: parseFloat(directPsh) || 5.2,
      monthlyPsh: [4.2, 4.8, 5.5, 6.0, 6.5, 6.8, 6.6, 6.2, 5.6, 4.9, 4.3, 4.0],
      panelWp: parseFloat(panelWattage) || 450,
      panelWidthM: 1.1,
      panelHeightM: 1.8,
      tiltOrientationLossPct: parseFloat(tiltLossPct) || 3,
      shadingLossPct: parseFloat(shadingLossPct) || 2,
      roofAreaAvailableM2: parseFloat(roofAreaM2) || 50,
      installType: "fixedRoof",
      trackerGainPct: 20,
      prMode,
      directPr: parseFloat(directPr) || 0.78,
      losses,
      systemType,
      autonomyDays: parseFloat(backupDays) || 1.5,
      batteryChemistry: "liFePO4",
      batteryDodPct: parseFloat(dodPct) || 80,
      systemVoltageV: parseFloat(systemVoltage) || 48,
      chargeControllerEffPct: 95,
      dcAcRatio: 1.2,
      costPerW: (parseFloat(costPerKw) || 1600) / 1000,
      fixedPrice: 0,
      tariffPerKwh: parseFloat(tariffRate) || 0.22,
      tariffEscalationPct: 3,
      exportRatePerKwh: parseFloat(feedInTariff) || 0.08,
      selfConsumptionPct: 80,
      incentives: parseFloat(incentiveRebate) || 0,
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
    inflationRatePct,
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

  const inputB: SolarPvInput = useMemo(() => {
    return {
      ...inputA,
      panelWp: parseFloat(bPanelWattage) || 550,
      costPerW: (parseFloat(bCostPerKw) || 1450) / 1000,
      offsetTargetPct: parseFloat(bOffsetTarget) || 120,
    };
  }, [inputA, bPanelWattage, bCostPerKw, bOffsetTarget]);

  const resultA = useMemo(() => calculateSolarPv(inputA), [inputA]);
  const resultB = useMemo(() => calculateSolarPv(inputB), [inputB]);

  const monthlyBarItems: GroupedBarItem[] = useMemo(() => {
    return resultA.monthlyTable.map((pt) => ({
      label: pt.monthName,
      valueA: pt.productionKwh,
      valueB: pt.consumptionKwh,
    }));
  }, [resultA]);

  const cashFlowLineData: LineSeriesDef[] = useMemo(() => {
    return [
      {
        id: "cashflow",
        label: copy.charts.cashSeries,
        color: "#22c55e",
        points: resultA.cashFlowTable.map((cf) => ({ x: cf.year, y: cf.cumulativeCashFlow })),
      },
    ];
  }, [resultA, copy]);

  const lossDonutSegments = useMemo(() => {
    const colors = ["#22c55e", "#eab308", "#f97316", "#ef4444", "#3b82f6", "#8b5cf6", "#ec4899", "#14b8a6"];
    return resultA.prLossBreakdown.map((item, idx) => ({
      label: item.label,
      value: Number(item.lossPct.toFixed(1)),
      color: colors[idx % colors.length],
    }));
  }, [resultA]);

  const csvCells: CsvCell[][] = useMemo(() => {
    const header = [
      { text: "Year", isHeader: true },
      { text: "Production (kWh)", isHeader: true },
      { text: "Savings ($)", isHeader: true },
      { text: "O&M ($)", isHeader: true },
      { text: "Net Cash Flow ($)", isHeader: true },
      { text: "Cumulative ($)", isHeader: true },
    ];
    const rows = resultA.cashFlowTable.map((cf) => [
      { text: String(cf.year) },
      { text: cf.productionKwh.toFixed(0) },
      { text: cf.savings.toFixed(2) },
      { text: cf.omCost.toFixed(2) },
      { text: cf.netCashFlow.toFixed(2) },
      { text: cf.cumulativeCashFlow.toFixed(2) },
    ]);
    return [header, ...rows];
  }, [resultA]);

  const scenarioDeltaRows: DeltaRow[] = useMemo(() => {
    return [
      {
        key: "kwp",
        label: copy.outputs.requiredKwP,
        displayA: `${resultA.requiredKwP.toFixed(2)} kWp`,
        displayB: `${resultB.requiredKwP.toFixed(2)} kWp`,
        valueA: resultA.requiredKwP,
        valueB: resultB.requiredKwP,
        formatDelta: (diff) => `${diff > 0 ? "+" : ""}${diff.toFixed(2)} kWp`,
        betterWhen: "lower",
      },
      {
        key: "panels",
        label: copy.outputs.panelCount,
        displayA: `${resultA.panelCount}`,
        displayB: `${resultB.panelCount}`,
        valueA: resultA.panelCount,
        valueB: resultB.panelCount,
        formatDelta: (diff) => `${diff > 0 ? "+" : ""}${diff}`,
        betterWhen: "lower",
      },
      {
        key: "netcost",
        label: copy.outputs.netCost,
        displayA: `$${Math.round(resultA.netCost).toLocaleString()}`,
        displayB: `$${Math.round(resultB.netCost).toLocaleString()}`,
        valueA: resultA.netCost,
        valueB: resultB.netCost,
        formatDelta: (diff) => `$${Math.abs(Math.round(diff)).toLocaleString()}`,
        betterWhen: "lower",
      },
      {
        key: "payback",
        label: copy.outputs.simplePayback,
        displayA: resultA.simplePaybackYears ? `${resultA.simplePaybackYears.toFixed(1)} yrs` : "N/A",
        displayB: resultB.simplePaybackYears ? `${resultB.simplePaybackYears.toFixed(1)} yrs` : "N/A",
        valueA: resultA.simplePaybackYears ?? 99,
        valueB: resultB.simplePaybackYears ?? 99,
        formatDelta: (diff) => `${Math.abs(diff).toFixed(1)} yrs`,
        betterWhen: "lower",
      },
      {
        key: "npv",
        label: copy.outputs.npv,
        displayA: `$${Math.round(resultA.npv).toLocaleString()}`,
        displayB: `$${Math.round(resultB.npv).toLocaleString()}`,
        valueA: resultA.npv,
        valueB: resultB.npv,
        formatDelta: (diff) => `$${Math.abs(Math.round(diff)).toLocaleString()}`,
        betterWhen: "higher",
      },
    ];
  }, [resultA, resultB, copy]);

  const tabOptions: SegmentedOption<TabType>[] = [
    { value: "sizing", label: copy.tabs.sizing },
    { value: "losses", label: copy.tabs.lossBudget },
    { value: "battery", label: copy.tabs.offGrid },
    { value: "economics", label: copy.tabs.economics },
    { value: "compare", label: copy.tabs.compare },
  ];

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
            getRows={() => csvCells}
          />
          <ShareButton
            shareTitle={copy.heading}
            copiedLabel="Copied!"
            label="Share"
          />
        </>
      }
      inputsPanel={
        <div className="space-y-4 bg-card border border-border p-5 rounded-2xl shadow-xs">
          <SegmentedControl<TabType>
            ariaLabel="Solar PV Tabs"
            options={tabOptions}
            value={tab}
            onChange={setTab}
          />

          {tab === "sizing" && (
            <div className="space-y-3 pt-2">
              <NumberField label="Monthly Usage (kWh)" value={monthlyBillKwh} onChange={setMonthlyBillKwh} min={50} max={10000} step={10} unit="kWh" />
              <NumberField label="Peak Sun Hours / Day" value={directPsh} onChange={setDirectPsh} min={2} max={9} step={0.1} unit="hrs" />
              <NumberField label="Panel Wattage (W)" value={panelWattage} onChange={setPanelWattage} min={300} max={700} step={5} unit="W" />
              <NumberField label="Roof Area Available (m²)" value={roofAreaM2} onChange={setRoofAreaM2} min={10} max={500} step={5} unit="m²" />
            </div>
          )}

          {tab === "losses" && (
            <div className="space-y-3 pt-2">
              <NumberField label="Temperature Derating (%)" value={tempDerating} onChange={setTempDerating} min={0} max={20} step={0.5} unit="%" />
              <NumberField label="Soiling Loss (%)" value={soiling} onChange={setSoiling} min={0} max={15} step={0.5} unit="%" />
              <NumberField label="Shading Loss (%)" value={shading} onChange={setShading} min={0} max={20} step={0.5} unit="%" />
              <NumberField label="Inverter Efficiency Loss (%)" value={inverterLoss} onChange={setInverterLoss} min={1} max={10} step={0.5} unit="%" />
              <NumberField label="DC Wiring Drop (%)" value={dcWiring} onChange={setDcWiring} min={0.5} max={8} step={0.5} unit="%" />
            </div>
          )}

          {tab === "battery" && (
            <div className="space-y-3 pt-2">
              <div>
                <label className="text-xs font-medium text-muted-foreground block mb-1">System Type</label>
                <select
                  value={systemType}
                  onChange={(e) => setSystemType(e.target.value as any)}
                  aria-label="System Type"
                  className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-hidden focus:ring-2 focus:ring-primary"
                >
                  <option value="gridTied">{copy.options.gridTied}</option>
                  <option value="gridTiedBattery">{copy.options.gridTiedBattery}</option>
                  <option value="offGrid">{copy.options.offGrid}</option>
                </select>
              </div>
              <NumberField label="Autonomy Backup (Days)" value={backupDays} onChange={setBackupDays} min={0.5} max={5} step={0.5} unit="days" />
              <NumberField label="Battery Depth of Discharge (%)" value={dodPct} onChange={setDodPct} min={50} max={100} step={5} unit="%" />
              <NumberField label="System Voltage (V)" value={systemVoltage} onChange={setSystemVoltage} min={12} max={400} step={12} unit="V" />
            </div>
          )}

          {tab === "economics" && (
            <div className="space-y-3 pt-2">
              <NumberField label="Installed Cost ($/kW)" value={costPerKw} onChange={setCostPerKw} min={800} max={3500} step={50} unit="$/kW" />
              <NumberField label="Electricity Tariff ($/kWh)" value={tariffRate} onChange={setTariffRate} min={0.05} max={0.60} step={0.01} unit="$/kWh" />
              <NumberField label="Feed-in Tariff ($/kWh)" value={feedInTariff} onChange={setFeedInTariff} min={0} max={0.30} step={0.01} unit="$/kWh" />
              <NumberField label="Rebate / Incentive ($)" value={incentiveRebate} onChange={setIncentiveRebate} min={0} max={10000} step={100} unit="$" />
            </div>
          )}

          {tab === "compare" && (
            <div className="space-y-3 pt-2">
              <NumberField label="Scenario B Panel (W)" value={bPanelWattage} onChange={setBPanelWattage} min={300} max={700} step={5} unit="W" />
              <NumberField label="Scenario B Cost ($/kW)" value={bCostPerKw} onChange={setBCostPerKw} min={800} max={3500} step={50} unit="$/kW" />
            </div>
          )}
        </div>
      }
      resultsPanel={
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <ResultCard
              label={copy.outputs.requiredKwP}
              value={`${resultA.requiredKwP.toFixed(2)} kWp`}
              subtext={`${resultA.panelCount} panels`}
              highlight
            />
            <ResultCard
              label={copy.outputs.annualProductionYear1Kwh}
              value={`${Math.round(resultA.annualProductionYear1Kwh).toLocaleString()} kWh`}
              subtext={`${resultA.capacityFactorPct.toFixed(1)}% CF`}
            />
            <ResultCard
              label={copy.outputs.offsetAchieved}
              value={`${resultA.offsetAchievedPct.toFixed(0)}%`}
              subtext="Bill Offset"
            />
          </div>

          {tab === "sizing" && (
            <div className="bg-card border border-border p-5 rounded-2xl shadow-xs space-y-4">
              <LiveBarChart
                title={copy.charts.monthlyProductionTitle}
                ariaLabel={copy.charts.monthlyProductionTitle}
                items={monthlyBarItems}
                labelA={copy.charts.prodSeries}
                labelB={copy.charts.consSeries}
                yFormat={(v) => `${Math.round(v)} kWh`}
              />
            </div>
          )}

          {tab === "losses" && (
            <div className="bg-card border border-border p-5 rounded-2xl shadow-xs space-y-4">
              <h4 className="font-semibold text-foreground text-sm">{copy.charts.lossWaterFallTitle}</h4>
              <div className="h-64 flex items-center justify-center">
                <DonutChart
                  segments={lossDonutSegments}
                  centerLabel="Losses"
                  centerValue={`${(100 - resultA.effectivePr * 100).toFixed(1)}%`}
                />
              </div>
            </div>
          )}

          {tab === "battery" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <ResultCard
                label={copy.outputs.batteryUsableWh}
                value={resultA.batteryNominalWh >= 1000 ? `${(resultA.batteryNominalWh / 1000).toFixed(1)} kWh` : `${resultA.batteryNominalWh.toFixed(0)} Wh`}
                subtext={`${resultA.batteryAhAtVoltage.toFixed(0)} Ah @ ${systemVoltage}V`}
                highlight
              />
              <ResultCard
                label={copy.outputs.chargeControllerAmps}
                value={`${resultA.chargeControllerAmps.toFixed(0)} A`}
                subtext="Charge Controller"
              />
            </div>
          )}

          {tab === "economics" && (
            <div className="bg-card border border-border p-5 rounded-2xl shadow-xs space-y-4">
              <div className="h-64">
                <LiveLineChart
                  title={copy.charts.cashFlowTitle}
                  ariaLabel={copy.charts.cashFlowTitle}
                  series={cashFlowLineData}
                  xLabel="Year"
                  yLabel="USD ($)"
                  height={250}
                />
              </div>
            </div>
          )}

          {tab === "compare" && (
            <ScenarioCompare
              title={copy.compare.title}
              labelA="Scenario A (Baseline)"
              labelB="Scenario B (Alternative)"
              copyAToBLabel="Copy A → B"
              resetLabel="Reset"
              onCopyAToB={() => {}}
              onReset={() => {}}
              panelA={<div>Base: {resultA.requiredKwP.toFixed(2)} kWp</div>}
              panelB={<div>Alt: {resultB.requiredKwP.toFixed(2)} kWp</div>}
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
        </div>
      }
      footerSlot={
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          <HowToUse
            heading={copy.howToTitle}
            steps={copy.howToSteps}
            exampleLabel="Example"
            exampleText={copy.longSeoDesc}
            formulaLabel="Formula"
            formulaText="kWp = Daily kWh / (PSH × PR)"
          />
          <FaqAccordion heading={copy.faqTitle} items={copy.faqs} />
        </div>
      }
    />
  );
}
export default SolarPvEnhanced;
