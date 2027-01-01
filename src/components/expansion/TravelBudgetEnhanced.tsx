"use client";

import React, { useEffect, useMemo, useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import { getModernPhase10Bundle } from "@/i18n/expansion/modern10";
import {
  type TravelBudgetInput,
} from "@/lib/expansion/travelBudgetConfig";
import { calculateTravelBudget, type TravelBudgetResult } from "@/lib/expansion/travelBudgetMath";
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
import { CsvExportButton } from "@/components/expansion/shared/CsvExportButton";
import { HowToUse } from "@/components/viral/HowToUse";
import { FaqAccordion } from "@/components/viral/FaqAccordion";

const LOCAL_TRAVEL_PRESETS = [
  { id: "budget-backpack", label: "Budget Backpacker (7d)", travelers: 1, days: 7, flights: 350, hotelNight: 55, dailyPerson: 35, bufferPct: 10 },
  { id: "couple-getaway", label: "7-Day Couple Trip", travelers: 2, days: 7, flights: 1300, hotelNight: 160, dailyPerson: 75, bufferPct: 10 },
  { id: "family-comfort", label: "Family Vacation (10d)", travelers: 4, days: 10, flights: 2400, hotelNight: 280, dailyPerson: 120, bufferPct: 15 },
];

interface TravelBudgetEnhancedProps {
  locale: LocaleCode;
  initialPresetId?: string;
}

type TabType = "planner" | "categories" | "savings" | "split" | "compare";

export function TravelBudgetEnhanced({ locale, initialPresetId }: TravelBudgetEnhancedProps) {
  const isRtl = locale === "ar" || locale === "ur";
  const bundle = getModernPhase10Bundle(locale);
  const copy = bundle.travelBudget;

  const [tab, setTab] = useState<TabType>("planner");

  const [adults, setAdults] = useState<string>("2");
  const [children, setChildren] = useState<string>("0");
  const [childDiscountPct, setChildDiscountPct] = useState<string>("50");
  const [useManualDays, setUseManualDays] = useState<boolean>(true);
  const [manualDays, setManualDays] = useState<string>("7");
  const [startDate, setStartDate] = useState<string>("2026-06-01");
  const [endDate, setEndDate] = useState<string>("2026-06-08");

  const [flightCost, setFlightCost] = useState<string>("650");
  const [baggageFees, setBaggageFees] = useState<string>("80");
  const [airportTransfers, setAirportTransfers] = useState<string>("120");
  
  const [hotelRate, setHotelRate] = useState<string>("160");
  const [roomsCount, setRoomsCount] = useState<string>("1");
  const [taxesResortPct, setTaxesResortPct] = useState<string>("14");
  const [hotelExtras, setHotelExtras] = useState<string>("25");

  const [foodPerDay, setFoodPerDay] = useState<string>("75");
  const [activitiesPerDay, setActivitiesPerDay] = useState<string>("50");
  const [localTransportPerDay, setLocalTransportPerDay] = useState<string>("30");
  const [shoppingMiscTotal, setShoppingMiscTotal] = useState<string>("300");
  const [insuranceTotal, setInsuranceTotal] = useState<string>("90");
  const [visasFeesTotal, setVisasFeesTotal] = useState<string>("100");
  const [simCommsTotal, setSimCommsTotal] = useState<string>("45");

  const [fxFeePct, setFxFeePct] = useState<string>("1.5");
  const [bufferPct, setBufferPct] = useState<string>("10");
  const [monthsToSave, setMonthsToSave] = useState<string>("6");
  const [savingsApyPct, setSavingsApyPct] = useState<string>("4.5");

  const [bHotelRate, setBHotelRate] = useState<string>("240");
  const [bFoodPerDay, setBFoodPerDay] = useState<string>("110");
  const [bDays, setBDays] = useState<string>("10");

  useEffect(() => {
    if (!initialPresetId) return;
    const found = LOCAL_TRAVEL_PRESETS.find((p) => p.id === initialPresetId);
    if (found) {
      setAdults(String(found.travelers));
      setManualDays(String(found.days));
      setFlightCost(String(found.flights / found.travelers));
      setHotelRate(String(found.hotelNight));
      setFoodPerDay(String(found.dailyPerson));
      setBufferPct(String(found.bufferPct));
    }
  }, [initialPresetId]);

  const inputA: TravelBudgetInput = useMemo(() => {
    return {
      destination: "Global",
      startDate,
      endDate,
      manualDaysOverride: parseInt(manualDays) || 7,
      useManualDays,
      adults: parseInt(adults) || 2,
      children: parseInt(children) || 0,
      childDiscountPct: parseFloat(childDiscountPct) || 50,
      travelStyle: "midRange",
      currency: "USD",
      localCurrency: "USD",
      exchangeRateToLocal: 1,
      flightCostPerPerson: parseFloat(flightCost) || 650,
      baggageSeatFeesPerPerson: parseFloat(baggageFees) || 80,
      airportTransfersTotal: parseFloat(airportTransfers) || 120,
      localTransportPerDay: parseFloat(localTransportPerDay) || 30,
      hotelRatePerNight: parseFloat(hotelRate) || 160,
      roomsCount: parseInt(roomsCount) || 1,
      taxesResortFeesPct: parseFloat(taxesResortPct) || 14,
      hotelExtrasPerDay: parseFloat(hotelExtras) || 25,
      foodPerPersonPerDay: parseFloat(foodPerDay) || 75,
      activitiesPerPersonPerDay: parseFloat(activitiesPerDay) || 50,
      travelInsurancePerPerson: parseFloat(insuranceTotal) || 90,
      visasAndEntryFeesTotal: parseFloat(visasFeesTotal) || 100,
      simAndDataTotal: parseFloat(simCommsTotal) || 45,
      shoppingSouvenirsTotal: parseFloat(shoppingMiscTotal) || 300,
      tipsAndGratuitiesTotal: 50,
      preTripPurchasesTotal: 50,
      petHouseSittingTotal: 0,
      cardFxMarginPct: parseFloat(fxFeePct) || 1.5,
      foreignAtmFeeTotal: 20,
      bufferPct: parseFloat(bufferPct) || 10,
      alreadySaved: 0,
      savingsYieldPct: parseFloat(savingsApyPct) || 4.5,
      splitMode: "equal",
      travelers: [],
      perDiemLodgingBenchmark: 150,
      perDiemMealsBenchmark: 70,
    };
  }, [
    adults,
    children,
    childDiscountPct,
    useManualDays,
    manualDays,
    startDate,
    endDate,
    flightCost,
    baggageFees,
    airportTransfers,
    hotelRate,
    roomsCount,
    taxesResortPct,
    hotelExtras,
    foodPerDay,
    activitiesPerDay,
    localTransportPerDay,
    shoppingMiscTotal,
    insuranceTotal,
    visasFeesTotal,
    simCommsTotal,
    fxFeePct,
    bufferPct,
    monthsToSave,
    savingsApyPct,
  ]);

  const inputB: TravelBudgetInput = useMemo(() => {
    return {
      ...inputA,
      hotelRatePerNight: parseFloat(bHotelRate) || 240,
      foodPerPersonPerDay: parseFloat(bFoodPerDay) || 110,
      manualDaysOverride: parseInt(bDays) || 10,
    };
  }, [inputA, bHotelRate, bFoodPerDay, bDays]);

  const resultA = useMemo(() => calculateTravelBudget(inputA), [inputA]);
  const resultB = useMemo(() => calculateTravelBudget(inputB), [inputB]);

  const categoryDonutSlices = useMemo(() => {
    const colors = ["#3b82f6", "#22c55e", "#eab308", "#f97316", "#ef4444", "#8b5cf6", "#ec4899", "#14b8a6"];
    return resultA.categories.map((cat, idx) => ({
      label: cat.label,
      value: Number(cat.amount.toFixed(0)),
      color: colors[idx % colors.length],
    }));
  }, [resultA]);

  const dailyBarItems: GroupedBarItem[] = useMemo(() => {
    return resultA.dailySeries.map((pt) => ({
      label: `Day ${pt.dayIndex}`,
      valueA: pt.cumulativeCost,
      valueB: pt.savingsAccumulated,
    }));
  }, [resultA]);

  const savingsLineData: LineSeriesDef[] = useMemo(() => {
    return [
      {
        id: "savings",
        label: "Savings",
        color: "#3b82f6",
        points: resultA.dailySeries.map((pt) => ({ x: pt.dayIndex, y: pt.savingsAccumulated })),
      },
      {
        id: "cost",
        label: "Cumulative Cost",
        color: "#ef4444",
        dashed: true,
        points: resultA.dailySeries.map((pt) => ({ x: pt.dayIndex, y: pt.cumulativeCost })),
      },
    ];
  }, [resultA]);

  const csvCells: CsvCell[][] = useMemo(() => {
    const header = [
      { text: "Category", isHeader: true },
      { text: "Amount ($)", isHeader: true },
      { text: "Share (%)", isHeader: true },
    ];
    const rows = resultA.categories.map((c) => [
      { text: c.label },
      { text: c.amount.toFixed(2) },
      { text: `${c.sharePct.toFixed(1)}%` },
    ]);
    return [header, ...rows];
  }, [resultA]);

  const scenarioDeltaRows: DeltaRow[] = useMemo(() => {
    return [
      {
        key: "grandtotal",
        label: copy.outputs.grandTotal,
        displayA: `$${Math.round(resultA.grandTotal).toLocaleString()}`,
        displayB: `$${Math.round(resultB.grandTotal).toLocaleString()}`,
        valueA: resultA.grandTotal,
        valueB: resultB.grandTotal,
        formatDelta: (diff) => `$${Math.abs(Math.round(diff)).toLocaleString()}`,
        betterWhen: "lower",
      },
      {
        key: "costperday",
        label: copy.outputs.costPerDay,
        displayA: `$${Math.round(resultA.costPerDay)}`,
        displayB: `$${Math.round(resultB.costPerDay)}`,
        valueA: resultA.costPerDay,
        valueB: resultB.costPerDay,
        formatDelta: (diff) => `$${Math.abs(diff).toFixed(0)}`,
        betterWhen: "lower",
      },
      {
        key: "costperperson",
        label: copy.outputs.costPerPerson,
        displayA: `$${Math.round(resultA.costPerPerson)}`,
        displayB: `$${Math.round(resultB.costPerPerson)}`,
        valueA: resultA.costPerPerson,
        valueB: resultB.costPerPerson,
        formatDelta: (diff) => `$${Math.abs(diff).toFixed(0)}`,
        betterWhen: "lower",
      },
    ];
  }, [resultA, resultB, copy]);

  const tabOptions: SegmentedOption<TabType>[] = [
    { value: "planner", label: copy.tabs.budget },
    { value: "categories", label: copy.tabs.categories },
    { value: "savings", label: copy.tabs.savingsPlan },
    { value: "split", label: copy.tabs.travelerSplit },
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
            slug="travel-budget"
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
            ariaLabel="Travel Budget Tabs"
            options={tabOptions}
            value={tab}
            onChange={setTab}
          />

          {tab === "planner" && (
            <div className="space-y-3 pt-2">
              <NumberField label={copy.labels.adults} value={adults} onChange={setAdults} min={1} max={20} step={1} />
              <NumberField label={copy.labels.manualDaysOverride} value={manualDays} onChange={setManualDays} min={1} max={180} step={1} />
              <NumberField label={copy.labels.flightCostPerPerson} value={flightCost} onChange={setFlightCost} min={0} max={10000} step={25} unit="$" />
              <NumberField label={copy.labels.hotelRatePerNight} value={hotelRate} onChange={setHotelRate} min={0} max={2500} step={10} unit="$" />
              <NumberField label={copy.labels.foodPerPersonPerDay} value={foodPerDay} onChange={setFoodPerDay} min={10} max={500} step={5} unit="$" />
              <NumberField label={copy.labels.bufferPct} value={bufferPct} onChange={setBufferPct} min={0} max={30} step={1} unit="%" />
            </div>
          )}

          {tab === "categories" && (
            <div className="space-y-3 pt-2">
              <NumberField label={copy.labels.activitiesPerPersonPerDay} value={activitiesPerDay} onChange={setActivitiesPerDay} min={0} max={500} step={5} unit="$" />
              <NumberField label={copy.labels.localTransportPerDay} value={localTransportPerDay} onChange={setLocalTransportPerDay} min={0} max={200} step={5} unit="$" />
              <NumberField label={copy.labels.travelInsurancePerPerson} value={insuranceTotal} onChange={setInsuranceTotal} min={0} max={1000} step={10} unit="$" />
              <NumberField label={copy.labels.visasAndEntryFeesTotal} value={visasFeesTotal} onChange={setVisasFeesTotal} min={0} max={500} step={10} unit="$" />
            </div>
          )}

          {tab === "savings" && (
            <div className="space-y-3 pt-2">
              <NumberField label="Months to Save" value={monthsToSave} onChange={setMonthsToSave} min={1} max={36} step={1} unit="mo" />
              <NumberField label="Savings APY (%)" value={savingsApyPct} onChange={setSavingsApyPct} min={0} max={15} step={0.5} unit="%" />
            </div>
          )}

          {tab === "split" && (
            <div className="space-y-2 pt-2 text-xs text-muted-foreground">
              <p>Travelers: {resultA.totalTravelers} ({adults} adults, {children} children)</p>
              <p>Child discount: {childDiscountPct}%</p>
            </div>
          )}

          {tab === "compare" && (
            <div className="space-y-3 pt-2">
              <NumberField label="Scenario B Hotel ($/night)" value={bHotelRate} onChange={setBHotelRate} min={0} max={2500} step={10} unit="$" />
              <NumberField label="Scenario B Food ($/day)" value={bFoodPerDay} onChange={setBFoodPerDay} min={10} max={500} step={5} unit="$" />
            </div>
          )}
        </div>
      }
      resultsPanel={
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <ResultCard
              title={copy.outputs.grandTotal}
              value={<bdi dir="ltr">${Math.round(resultA.grandTotal).toLocaleString()}</bdi>}
              subtitle={`Subtotal: $${Math.round(resultA.subtotal).toLocaleString()}`}
              variant="primary"
            />
            <ResultCard
              title={copy.outputs.costPerPerson}
              value={<bdi dir="ltr">${Math.round(resultA.costPerPerson).toLocaleString()}</bdi>}
              subtitle={`${resultA.totalTravelers} travelers`}
            />
            <ResultCard
              title={copy.outputs.costPerDay}
              value={<bdi dir="ltr">${Math.round(resultA.costPerDay).toLocaleString()}</bdi>}
              subtitle={`${resultA.days} days`}
            />
          </div>

          {tab === "planner" && (
            <div className="bg-card border border-border p-5 rounded-2xl shadow-xs space-y-4">
              <LiveBarChart
                title={copy.charts.dailySpendLineTitle}
                ariaLabel={copy.charts.dailySpendLineTitle}
                items={dailyBarItems}
                labelA="Cumulative Cost"
                labelB="Savings"
                yFormat={(v) => `$${Math.round(v)}`}
              />
            </div>
          )}

          {tab === "categories" && (
            <div className="bg-card border border-border p-5 rounded-2xl shadow-xs space-y-4">
              <h4 className="font-semibold text-foreground text-sm">{copy.charts.categoryDonutTitle}</h4>
              <div className="h-64 flex items-center justify-center">
                <DonutChart
                  data={categoryDonutSlices.map((s) => ({ label: s.label, value: s.value, color: s.color }))}
                />
              </div>
            </div>
          )}

          {tab === "savings" && (
            <div className="bg-card border border-border p-5 rounded-2xl shadow-xs space-y-4">
              <div className="h-64">
                <LiveLineChart
                  title="Savings Trajectory"
                  ariaLabel="Savings Trajectory"
                  series={savingsLineData}
                  xLabel="Day"
                  yLabel="USD ($)"
                  height={250}
                />
              </div>
            </div>
          )}

          {tab === "split" && (
            <div className="space-y-4 bg-card border border-border p-5 rounded-2xl shadow-xs">
              <h4 className="font-semibold text-foreground text-sm">Traveler Cost Split</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {resultA.travelerSplits.map((split) => (
                  <div key={split.id} className="p-4 rounded-xl bg-secondary/40 border border-border flex justify-between items-center">
                    <div>
                      <h5 className="font-semibold text-sm text-foreground">{split.name}</h5>
                      <span className="text-xs text-muted-foreground">{split.isChild ? "Child" : "Adult"}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-primary text-base"><bdi dir="ltr">${split.shareAmount.toFixed(2)}</bdi></span>
                      <span className="text-xs text-muted-foreground block">{split.sharePct.toFixed(1)}%</span>
                    </div>
                  </div>
                ))}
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
              panelA={<div>Base: ${Math.round(resultA.grandTotal).toLocaleString()}</div>}
              panelB={<div>Alt: ${Math.round(resultB.grandTotal).toLocaleString()}</div>}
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
            formulaText="Total = Flights + Lodging + Food + Activities + Buffer"
          />
          <FaqAccordion heading={copy.faqTitle} items={copy.faqs} />
        </div>
      }
    />
  );
}
export default TravelBudgetEnhanced;
