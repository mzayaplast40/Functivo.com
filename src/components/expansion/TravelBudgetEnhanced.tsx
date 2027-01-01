"use client";

import React, { useEffect, useMemo, useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import { getModernPhase10Bundle } from "@/i18n/expansion/modern10";
import {
  TRAVEL_CONSTANTS,
  type SplitMode,
  type TravelBudgetInput,
  type TravelStyle,
} from "@/lib/expansion/travelBudgetConfig";
import { calculateTravelBudget } from "@/lib/expansion/travelBudgetMath";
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

interface TravelBudgetEnhancedProps {
  locale: LocaleCode;
  initialPresetId?: string;
}

type TabType = "planner" | "categories" | "savings" | "split" | "compare";

const CAT_COLORS = [
  "#3b82f6",
  "#10b981",
  "#f59e0b",
  "#f97316",
  "#8b5cf6",
  "#ec4899",
  "#14b8a6",
];

function num(value: string, fallback: number): number {
  const n = parseFloat(value);
  return Number.isFinite(n) ? n : fallback;
}

export function TravelBudgetEnhanced({ locale, initialPresetId }: TravelBudgetEnhancedProps) {
  const isRtl = locale === "ar" || locale === "ur";
  const bundle = getModernPhase10Bundle(locale);
  const copy = bundle.travelBudget;

  const [tab, setTab] = useState<TabType>("planner");

  const [adults, setAdults] = useState<string>("2");
  const [children, setChildren] = useState<string>("0");
  const [childDiscountPct, setChildDiscountPct] = useState<string>("50");
  const [useManualDays, setUseManualDays] = useState<boolean>(true);
  const [manualDays, setManualDays] = useState<string>("8");
  const [startDate, setStartDate] = useState<string>("2027-06-01");
  const [endDate, setEndDate] = useState<string>("2027-06-08");
  const [travelStyle, setTravelStyle] = useState<TravelStyle>("midRange");
  const [splitMode, setSplitMode] = useState<SplitMode>("equal");

  const [flightCost, setFlightCost] = useState<string>("500");
  const [baggageFees, setBaggageFees] = useState<string>("0");
  const [airportTransfers, setAirportTransfers] = useState<string>("0");

  const [hotelRate, setHotelRate] = useState<string>("140");
  const [roomsCount, setRoomsCount] = useState<string>("1");
  const [taxesResortPct, setTaxesResortPct] = useState<string>("12");
  const [hotelExtras, setHotelExtras] = useState<string>("0");

  const [foodPerDay, setFoodPerDay] = useState<string>("75");
  const [activitiesPerDay, setActivitiesPerDay] = useState<string>("40");
  const [localTransportPerDay, setLocalTransportPerDay] = useState<string>("35");
  const [shoppingMiscTotal, setShoppingMiscTotal] = useState<string>("200");
  const [insuranceTotal, setInsuranceTotal] = useState<string>("45");
  const [visasFeesTotal, setVisasFeesTotal] = useState<string>("50");
  const [simCommsTotal, setSimCommsTotal] = useState<string>("30");

  const [fxFeePct, setFxFeePct] = useState<string>("1.5");
  const [atmFeeTotal, setAtmFeeTotal] = useState<string>("15");
  const [bufferPct, setBufferPct] = useState<string>("10");
  const [alreadySaved, setAlreadySaved] = useState<string>("500");
  const [savingsApyPct, setSavingsApyPct] = useState<string>("4.5");

  const [bHotelRate, setBHotelRate] = useState<string>("220");
  const [bFoodPerDay, setBFoodPerDay] = useState<string>("110");
  const [bDays, setBDays] = useState<string>("8");

  const presets = useMemo(
    () => [
      { id: "budget", label: copy.presets.budgetBackpacker, style: "budget" as TravelStyle, adults: 1, children: 0, days: 7, flight: 350, hotel: 55, food: 30, act: 15, trans: 15, buf: 10 },
      { id: "couple", label: copy.presets.midRangeCouple, style: "midRange" as TravelStyle, adults: 2, children: 0, days: 10, flight: 650, hotel: 140, food: 75, act: 40, trans: 35, buf: 10 },
      { id: "family", label: copy.presets.comfortFamily, style: "comfort" as TravelStyle, adults: 2, children: 2, days: 14, flight: 600, hotel: 280, food: 140, act: 80, trans: 70, buf: 15 },
      { id: "luxury", label: copy.presets.luxuryGetaway, style: "luxury" as TravelStyle, adults: 2, children: 0, days: 7, flight: 1800, hotel: 650, food: 300, act: 200, trans: 180, buf: 15 },
    ],
    [copy.presets]
  );

  const applyPreset = (id: string) => {
    const found = presets.find((p) => p.id === id);
    if (!found) return;
    setTravelStyle(found.style);
    setAdults(String(found.adults));
    setChildren(String(found.children));
    setUseManualDays(true);
    setManualDays(String(found.days));
    setFlightCost(String(found.flight));
    setHotelRate(String(found.hotel));
    setFoodPerDay(String(found.food));
    setActivitiesPerDay(String(found.act));
    setLocalTransportPerDay(String(found.trans));
    setBufferPct(String(found.buf));
  };

  useEffect(() => {
    if (initialPresetId) applyPreset(initialPresetId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPresetId]);

  const inputA: TravelBudgetInput = useMemo(
    () => ({
      destination: "Global",
      startDate,
      endDate,
      manualDaysOverride: Math.max(1, Math.round(num(manualDays, 8))),
      useManualDays,
      adults: Math.max(1, Math.round(num(adults, 2))),
      children: Math.max(0, Math.round(num(children, 0))),
      childDiscountPct: num(childDiscountPct, 50),
      travelStyle,
      currency: "USD",
      localCurrency: "USD",
      exchangeRateToLocal: 1,
      flightCostPerPerson: num(flightCost, 0),
      baggageSeatFeesPerPerson: num(baggageFees, 0),
      airportTransfersTotal: num(airportTransfers, 0),
      localTransportPerDay: num(localTransportPerDay, 0),
      hotelRatePerNight: num(hotelRate, 0),
      roomsCount: Math.max(1, Math.round(num(roomsCount, 1))),
      taxesResortFeesPct: num(taxesResortPct, 0),
      hotelExtrasPerDay: num(hotelExtras, 0),
      foodPerPersonPerDay: num(foodPerDay, 0),
      activitiesPerPersonPerDay: num(activitiesPerDay, 0),
      travelInsurancePerPerson: num(insuranceTotal, 0),
      visasAndEntryFeesTotal: num(visasFeesTotal, 0),
      simAndDataTotal: num(simCommsTotal, 0),
      shoppingSouvenirsTotal: num(shoppingMiscTotal, 0),
      tipsAndGratuitiesTotal: 0,
      preTripPurchasesTotal: 0,
      petHouseSittingTotal: 0,
      cardFxMarginPct: num(fxFeePct, 0),
      foreignAtmFeeTotal: num(atmFeeTotal, 0),
      bufferPct: num(bufferPct, 10),
      alreadySaved: num(alreadySaved, 0),
      savingsYieldPct: num(savingsApyPct, 4.5),
      splitMode,
      travelers: [],
      perDiemLodgingBenchmark: TRAVEL_CONSTANTS.defaultPerDiemLodging,
      perDiemMealsBenchmark: TRAVEL_CONSTANTS.defaultPerDiemMeals,
    }),
    [
      startDate,
      endDate,
      manualDays,
      useManualDays,
      adults,
      children,
      childDiscountPct,
      travelStyle,
      flightCost,
      baggageFees,
      airportTransfers,
      localTransportPerDay,
      hotelRate,
      roomsCount,
      taxesResortPct,
      hotelExtras,
      foodPerDay,
      activitiesPerDay,
      insuranceTotal,
      visasFeesTotal,
      simCommsTotal,
      shoppingMiscTotal,
      fxFeePct,
      atmFeeTotal,
      bufferPct,
      alreadySaved,
      savingsApyPct,
      splitMode,
    ]
  );

  const inputB: TravelBudgetInput = useMemo(
    () => ({
      ...inputA,
      hotelRatePerNight: num(bHotelRate, 220),
      foodPerPersonPerDay: num(bFoodPerDay, 110),
      manualDaysOverride: Math.max(1, Math.round(num(bDays, 8))),
    }),
    [inputA, bHotelRate, bFoodPerDay, bDays]
  );

  const resultA = useMemo(() => calculateTravelBudget(inputA), [inputA]);
  const resultB = useMemo(() => calculateTravelBudget(inputB), [inputB]);

  const categoryDonutSegments: SimpleChartSegment[] = useMemo(
    () =>
      resultA.categories
        .filter((cat) => cat.amount > 0)
        .map((cat, idx) => ({
          label: cat.label,
          value: Number(cat.amount.toFixed(0)),
          displayValue: `$${Math.round(cat.amount).toLocaleString()} (${cat.sharePct.toFixed(0)}%)`,
          color: CAT_COLORS[idx % CAT_COLORS.length],
        })),
    [resultA]
  );

  const dailyBarItems: GroupedBarItem[] = useMemo(
    () =>
      resultA.dailySeries.slice(0, 14).map((pt) => ({
        label: `D${pt.dayIndex}`,
        valueA: pt.cumulativeCost,
        valueB: pt.savingsAccumulated,
      })),
    [resultA]
  );

  const savingsLineData: LineSeriesDef[] = useMemo(
    () => [
      {
        id: "cost",
        label: copy.outputs.grandTotal,
        color: "#f59e0b",
        fillColor: "#f59e0b",
        points: resultA.dailySeries.map((pt) => ({ x: pt.dayIndex, y: pt.cumulativeCost })),
      },
      {
        id: "savings",
        label: copy.labels.alreadySaved,
        color: "#10b981",
        dashed: true,
        points: resultA.dailySeries.map((pt) => ({ x: pt.dayIndex, y: pt.savingsAccumulated })),
      },
    ],
    [resultA, copy.outputs.grandTotal, copy.labels.alreadySaved]
  );

  const getCsvRows = (): ReadonlyArray<ReadonlyArray<CsvCell>> => [
    [copy.csv.sectionSummary],
    [copy.outputs.grandTotal, csvNum(resultA.grandTotal, 2)],
    [copy.outputs.subtotal, csvNum(resultA.subtotal, 2)],
    [copy.outputs.contingencyAmount, csvNum(resultA.contingencyAmount, 2)],
    [copy.outputs.costPerPerson, csvNum(resultA.costPerPerson, 2)],
    [copy.outputs.costPerDay, csvNum(resultA.costPerDay, 2)],
    [],
    [copy.csv.sectionCategories],
    [copy.charts.colCategory, copy.charts.colAmount, copy.charts.colShare],
    ...resultA.categories.map((c) => [c.label, csvNum(c.amount, 2), `${csvNum(c.sharePct, 1)}%`]),
    [],
    [copy.csv.sectionSplits],
    ["Traveler", "Type", "Share", "Percent"],
    ...resultA.travelerSplits.map((s) => [s.name, s.isChild ? "Child" : "Adult", csvNum(s.shareAmount, 2), `${csvNum(s.sharePct, 1)}%`]),
  ];

  const handleCopyAToB = () => {
    setBHotelRate(hotelRate);
    setBFoodPerDay(foodPerDay);
    setBDays(manualDays);
  };

  const handleReset = () => {
    setAdults("2");
    setChildren("0");
    setManualDays("8");
    setFlightCost("500");
    setHotelRate("140");
    setFoodPerDay("75");
    setActivitiesPerDay("40");
    setLocalTransportPerDay("35");
    setBufferPct("10");
    setAlreadySaved("500");
    setBHotelRate("220");
    setBFoodPerDay("110");
    setBDays("8");
  };

  const scenarioDeltaRows: DeltaRow[] = useMemo(
    () => [
      {
        key: "grandtotal",
        label: copy.outputs.grandTotal,
        displayA: `$${Math.round(resultA.grandTotal).toLocaleString()}`,
        displayB: `$${Math.round(resultB.grandTotal).toLocaleString()}`,
        valueA: resultA.grandTotal,
        valueB: resultB.grandTotal,
        formatDelta: (diff) => `$${Math.round(diff).toLocaleString()}`,
        betterWhen: "lower",
      },
      {
        key: "costperday",
        label: copy.outputs.costPerDay,
        displayA: `$${Math.round(resultA.costPerDay).toLocaleString()}`,
        displayB: `$${Math.round(resultB.costPerDay).toLocaleString()}`,
        valueA: resultA.costPerDay,
        valueB: resultB.costPerDay,
        formatDelta: (diff) => `$${Math.round(diff).toLocaleString()}`,
        betterWhen: "lower",
      },
      {
        key: "costperperson",
        label: copy.outputs.costPerPerson,
        displayA: `$${Math.round(resultA.costPerPerson).toLocaleString()}`,
        displayB: `$${Math.round(resultB.costPerPerson).toLocaleString()}`,
        valueA: resultA.costPerPerson,
        valueB: resultB.costPerPerson,
        formatDelta: (diff) => `$${Math.round(diff).toLocaleString()}`,
        betterWhen: "lower",
      },
      {
        key: "buffer",
        label: copy.outputs.contingencyAmount,
        displayA: `$${Math.round(resultA.contingencyAmount).toLocaleString()}`,
        displayB: `$${Math.round(resultB.contingencyAmount).toLocaleString()}`,
        valueA: resultA.contingencyAmount,
        valueB: resultB.contingencyAmount,
        formatDelta: (diff) => `$${Math.round(diff).toLocaleString()}`,
        betterWhen: "neutral",
      },
    ],
    [resultA, resultB, copy.outputs]
  );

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

          {tab === "planner" && (
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
              <div className="grid grid-cols-2 gap-3">
                <NumberField id="tb-adults" label={copy.labels.adults} value={adults} onChange={setAdults} min={1} max={50} step="1" />
                <NumberField id="tb-children" label={copy.labels.children} value={children} onChange={setChildren} min={0} max={20} step="1" />
              </div>
              <NumberField id="tb-days" label={copy.labels.manualDaysOverride} value={manualDays} onChange={setManualDays} min={1} max={365} step="1" />
              <NumberField id="tb-flight" label={copy.labels.flightCostPerPerson} value={flightCost} onChange={setFlightCost} min={0} max={20000} step="25" prefix="$" />
              <NumberField id="tb-hotel" label={copy.labels.hotelRatePerNight} value={hotelRate} onChange={setHotelRate} min={0} max={5000} step="10" prefix="$" />
              <NumberField id="tb-food" label={copy.labels.foodPerPersonPerDay} value={foodPerDay} onChange={setFoodPerDay} min={0} max={1000} step="5" prefix="$" />
              <NumberField id="tb-buffer" label={copy.labels.bufferPct} value={bufferPct} onChange={setBufferPct} min={0} max={40} step="1" suffix="%" />
            </div>
          )}

          {tab === "categories" && (
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
              <NumberField id="tb-activities" label={copy.labels.activitiesPerPersonPerDay} value={activitiesPerDay} onChange={setActivitiesPerDay} min={0} max={1000} step="5" prefix="$" />
              <NumberField id="tb-transit" label={copy.labels.localTransportPerDay} value={localTransportPerDay} onChange={setLocalTransportPerDay} min={0} max={500} step="5" prefix="$" />
              <NumberField id="tb-rooms" label={copy.labels.roomsCount} value={roomsCount} onChange={setRoomsCount} min={1} max={20} step="1" />
              <NumberField id="tb-taxes" label={copy.labels.taxesResortFeesPct} value={taxesResortPct} onChange={setTaxesResortPct} min={0} max={40} step="1" suffix="%" />
              <NumberField id="tb-insurance" label={copy.labels.travelInsurancePerPerson} value={insuranceTotal} onChange={setInsuranceTotal} min={0} max={2000} step="10" prefix="$" />
              <NumberField id="tb-visas" label={copy.labels.visasAndEntryFeesTotal} value={visasFeesTotal} onChange={setVisasFeesTotal} min={0} max={2000} step="10" prefix="$" />
              <NumberField id="tb-sim" label={copy.labels.simAndDataTotal} value={simCommsTotal} onChange={setSimCommsTotal} min={0} max={500} step="5" prefix="$" />
              <NumberField id="tb-shopping" label={copy.labels.shoppingSouvenirsTotal} value={shoppingMiscTotal} onChange={setShoppingMiscTotal} min={0} max={10000} step="25" prefix="$" />
              <NumberField id="tb-fx" label={copy.labels.cardFxMarginPct} value={fxFeePct} onChange={setFxFeePct} min={0} max={10} step="0.1" suffix="%" />
              <NumberField id="tb-atm" label={copy.labels.foreignAtmFeeTotal} value={atmFeeTotal} onChange={setAtmFeeTotal} min={0} max={500} step="5" prefix="$" />
              <NumberField id="tb-baggage" label={copy.labels.baggageSeatFeesPerPerson} value={baggageFees} onChange={setBaggageFees} min={0} max={1000} step="10" prefix="$" />
              <NumberField id="tb-transfers" label={copy.labels.airportTransfersTotal} value={airportTransfers} onChange={setAirportTransfers} min={0} max={1000} step="10" prefix="$" />
              <NumberField id="tb-hotel-extras" label={copy.labels.hotelExtrasPerDay} value={hotelExtras} onChange={setHotelExtras} min={0} max={500} step="5" prefix="$" />
            </div>
          )}

          {tab === "savings" && (
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
              <NumberField id="tb-saved" label={copy.labels.alreadySaved} value={alreadySaved} onChange={setAlreadySaved} min={0} max={100000} step="100" prefix="$" />
              <NumberField id="tb-apy" label={copy.labels.savingsYieldPct} value={savingsApyPct} onChange={setSavingsApyPct} min={0} max={15} step="0.25" suffix="%" />
            </div>
          )}

          {tab === "split" && (
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
              <div className="space-y-1.5">
                <label htmlFor="tb-split-mode" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {copy.labels.splitMode}
                </label>
                <select
                  id="tb-split-mode"
                  value={splitMode}
                  onChange={(e) => setSplitMode(e.target.value as SplitMode)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
                >
                  <option value="equal">{copy.options.equalSplit}</option>
                  <option value="weighted">{copy.options.weightedSplit}</option>
                </select>
              </div>
              <NumberField id="tb-child-disc" label={copy.labels.childDiscountPct} value={childDiscountPct} onChange={setChildDiscountPct} min={0} max={100} step="5" suffix="%" />
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                <bdi dir="ltr">{`${resultA.totalTravelers} (${adults} / ${children})`}</bdi>
              </p>
            </div>
          )}

          {tab === "compare" && (
            <div className="space-y-3 rounded-xl border border-sky-300/60 bg-sky-50/40 p-4 dark:border-sky-500/30 dark:bg-sky-500/5">
              <NumberField id="tb-b-hotel" label={`${copy.labels.scenarioB} — ${copy.labels.hotelRatePerNight}`} value={bHotelRate} onChange={setBHotelRate} min={0} max={5000} step="10" prefix="$" />
              <NumberField id="tb-b-food" label={`${copy.labels.scenarioB} — ${copy.labels.foodPerPersonPerDay}`} value={bFoodPerDay} onChange={setBFoodPerDay} min={0} max={1000} step="5" prefix="$" />
              <NumberField id="tb-b-days" label={`${copy.labels.scenarioB} — ${copy.labels.manualDaysOverride}`} value={bDays} onChange={setBDays} min={1} max={365} step="1" />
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
              label={copy.outputs.grandTotal}
              value={`$${Math.round(resultA.grandTotal).toLocaleString()}`}
              subtext={`${copy.outputs.subtotal}: $${Math.round(resultA.subtotal).toLocaleString()}`}
              highlight
            />
            <ResultCard
              label={copy.outputs.costPerPerson}
              value={`$${Math.round(resultA.costPerPerson).toLocaleString()}`}
              subtext={`${resultA.totalTravelers} travelers`}
              tone="sky"
            />
            <ResultCard
              label={copy.outputs.costPerDay}
              value={`$${Math.round(resultA.costPerDay).toLocaleString()}`}
              subtext={`${resultA.days}d / ${resultA.nights}n`}
              tone="emerald"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <ResultCard label={copy.outputs.flightTotal} value={`$${Math.round(resultA.flightTotal).toLocaleString()}`} />
            <ResultCard label={copy.outputs.lodgingTotal} value={`$${Math.round(resultA.lodgingTotal).toLocaleString()}`} />
            <ResultCard label={copy.outputs.foodTotal} value={`$${Math.round(resultA.foodTotal).toLocaleString()}`} />
            <ResultCard label={copy.outputs.contingencyAmount} value={`$${Math.round(resultA.contingencyAmount).toLocaleString()}`} />
          </div>

          {tab === "planner" && (
            <LiveBarChart
              title={copy.charts.dailySpendLineTitle}
              ariaLabel={copy.charts.dailySpendLineTitle}
              items={dailyBarItems}
              labelA={copy.outputs.grandTotal}
              labelB={copy.labels.alreadySaved}
              yFormat={(v) => `$${Math.round(v)}`}
            />
          )}

          {tab === "categories" && (
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
              <h4 className="mb-3 text-xs font-semibold text-slate-800 dark:text-slate-100">
                {copy.charts.categoryDonutTitle}
              </h4>
              <DonutChart
                segments={categoryDonutSegments}
                centerLabel={copy.outputs.subtotal}
                centerValue={`$${Math.round(resultA.subtotal).toLocaleString()}`}
                ariaLabel={copy.charts.categoryDonutTitle}
              />
            </div>
          )}

          {tab === "savings" && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <ResultCard
                  label={copy.outputs.monthlySavingNeeded}
                  value={`$${Math.round(resultA.monthlySavingNeeded).toLocaleString()}`}
                  highlight
                />
                <ResultCard
                  label={copy.outputs.costPerPersonPerDay}
                  value={`$${resultA.costPerPersonPerDay.toFixed(0)}`}
                  tone="emerald"
                />
              </div>
              <LiveLineChart
                title={copy.charts.dailySpendLineTitle}
                ariaLabel={copy.charts.dailySpendLineTitle}
                series={savingsLineData}
                xLabel="Day"
                yLabel="$"
                xFormat={(x) => `D${Math.round(x)}`}
                yFormat={(y) => `$${Math.round(y)}`}
                height={240}
              />
            </div>
          )}

          {tab === "split" && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {resultA.travelerSplits.map((split) => (
                <div
                  key={split.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/75"
                >
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">{split.name}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {split.isChild ? copy.labels.children : copy.labels.adults}
                    </div>
                  </div>
                  <div className="text-end">
                    <div className="text-sm font-bold text-amber-700 tabular-nums dark:text-amber-300">
                      <bdi dir="ltr">{`$${split.shareAmount.toFixed(2)}`}</bdi>
                    </div>
                    <div className="text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                      <bdi dir="ltr">{`${split.sharePct.toFixed(1)}%`}</bdi>
                    </div>
                  </div>
                </div>
              ))}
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
                  <bdi dir="ltr">{`${resultA.days}d · $${Math.round(resultA.grandTotal).toLocaleString()} total`}</bdi>
                </div>
              }
              panelB={
                <div className="text-xs text-slate-700 dark:text-slate-300">
                  <bdi dir="ltr">{`${resultB.days}d · $${Math.round(resultB.grandTotal).toLocaleString()} total`}</bdi>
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

export default TravelBudgetEnhanced;
