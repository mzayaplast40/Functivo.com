"use client";

import React, { useEffect, useMemo, useState } from "react";
import { LOCALES, type LocaleCode } from "@/i18n/translations";
import { getViralPhase7Bundle } from "@/i18n/viral/phase7";
import { CalculatorShell } from "@/components/viral/CalculatorShell";
import { SegmentedControl } from "@/components/viral/SegmentedControl";
import { NumberField } from "@/components/viral/NumberField";
import { ResultCard } from "@/components/viral/ResultCard";
import { SimpleChart } from "@/components/viral/SimpleChart";
import { ShareButton } from "@/components/viral/ShareButton";
import {
  calculateCommuteProjection,
  calculateEvCommuteCost,
  calculateFillUpMetrics,
  calculateTripCost,
  DIESEL_CO2_KG_PER_L,
  GASOLINE_CO2_KG_PER_L,
  serializeFuelCsv,
  VEHICLE_PRESETS,
  type FillUpEntry,
  type FuelType,
  type TripLegInput,
} from "@/lib/viral/fuelMath";
import {
  distanceToKm,
  fuelEconomyToLPer100Km,
  pricePerUnitToPerLiter,
  type DistanceUnit,
  type FuelEconomyUnit,
  type VolumeUnit,
} from "@/lib/viral/unitConstants";
import { safeParseNumber } from "@/lib/viral/percentMath";

type FuelMode = "trip" | "fillup" | "commute";

const LOG_STORAGE_KEY = "functivo:viral:fuel:fillups:v1";
const LEG_COLORS = ["#f59e0b", "#0ea5e9", "#10b981", "#a855f7", "#ec4899", "#06b6d4"];

export function FuelCostTripEnhanced({ locale }: { locale: LocaleCode }) {
  const copy = getViralPhase7Bundle(locale).fuel;
  const isRtl = LOCALES[locale].dir === "rtl";

  const [mode, setMode] = useState<FuelMode>("trip");
  const [distanceUnit, setDistanceUnit] = useState<DistanceUnit>("km");
  const [economyRaw, setEconomyRaw] = useState("7.5");
  const [economyUnit, setEconomyUnit] = useState<FuelEconomyUnit>("lPer100km");
  const [priceUnit, setPriceUnit] = useState<VolumeUnit>("L");
  const [fuelType, setFuelType] = useState<FuelType>("gasoline");
  const [co2Raw, setCo2Raw] = useState(String(GASOLINE_CO2_KG_PER_L));
  const [roundTrip, setRoundTrip] = useState(false);
  const [passengers, setPassengers] = useState(4);
  const [driverPaysShare, setDriverPaysShare] = useState(true);
  const [tollsRaw, setTollsRaw] = useState("0");
  const [tankRaw, setTankRaw] = useState("55");

  const [legs, setLegs] = useState<TripLegInput[]>([
    { id: "leg-1", label: "Leg 1", distanceRaw: "400", priceRaw: "1.80" },
  ]);

  // Fill-up log
  const [fillMode, setFillMode] = useState<"odometer" | "trip">("odometer");
  const [odoStartRaw, setOdoStartRaw] = useState("12000");
  const [odoEndRaw, setOdoEndRaw] = useState("12480");
  const [tripDistRaw, setTripDistRaw] = useState("480");
  const [fuelAddedRaw, setFuelAddedRaw] = useState("36");
  const [fillPriceRaw, setFillPriceRaw] = useState("1.80");
  const [fillLog, setFillLog] = useState<FillUpEntry[]>([]);

  // Commute & compare
  const [oneWayRaw, setOneWayRaw] = useState("25");
  const [daysPerWeekRaw, setDaysPerWeekRaw] = useState("5");
  const [weeksPerYearRaw, setWeeksPerYearRaw] = useState("48");
  const [carBEcoRaw, setCarBEcoRaw] = useState("5.2");
  const [compareEv, setCompareEv] = useState(true);
  const [evKwhRaw, setEvKwhRaw] = useState("17");
  const [evRateRaw, setEvRateRaw] = useState("0.18");

  const [copiedSummary, setCopiedSummary] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LOG_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as FillUpEntry[];
        if (Array.isArray(parsed)) setFillLog(parsed.slice(0, 40));
      }
    } catch {
      // Ignore storage failures
    }
  }, []);

  const tripResult = useMemo(
    () =>
      calculateTripCost({
        legs,
        distanceUnit,
        economyRaw,
        economyUnit,
        priceUnit,
        roundTrip,
        passengers,
        driverPaysShare,
        tollsParkingRaw: tollsRaw,
        fuelType,
        customCo2KgPerL: safeParseNumber(co2Raw),
        tankLitersRaw: tankRaw,
      }),
    [legs, distanceUnit, economyRaw, economyUnit, priceUnit, roundTrip, passengers, driverPaysShare, tollsRaw, fuelType, co2Raw, tankRaw]
  );

  const previewFillUp = useMemo(
    () =>
      calculateFillUpMetrics({
        mode: fillMode,
        odoStartRaw,
        odoEndRaw,
        tripDistanceRaw: tripDistRaw,
        distanceUnit,
        fuelAddedRaw,
        volumeUnit: priceUnit,
        pricePerUnitRaw: fillPriceRaw,
      }),
    [fillMode, odoStartRaw, odoEndRaw, tripDistRaw, distanceUnit, fuelAddedRaw, priceUnit, fillPriceRaw]
  );

  const logStats = useMemo(() => {
    if (fillLog.length === 0) return null;
    const vals = fillLog.map((e) => e.lPer100km);
    const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
    return {
      avg: avg.toFixed(2),
      best: Math.min(...vals).toFixed(2),
      worst: Math.max(...vals).toFixed(2),
    };
  }, [fillLog]);

  const commuteStats = useMemo(() => {
    const l100 = fuelEconomyToLPer100Km(safeParseNumber(economyRaw), economyUnit) ?? 7.5;
    const firstPrice = safeParseNumber(legs[0]?.priceRaw ?? "1.80");
    const pricePerL = pricePerUnitToPerLiter(Number.isFinite(firstPrice) ? firstPrice : 1.8, priceUnit);
    const co2Factor = Number.isFinite(safeParseNumber(co2Raw)) ? safeParseNumber(co2Raw) : GASOLINE_CO2_KG_PER_L;
    const oneWayKm = distanceToKm(safeParseNumber(oneWayRaw) || 0, distanceUnit);
    const days = safeParseNumber(daysPerWeekRaw) || 0;
    const weeks = safeParseNumber(weeksPerYearRaw) || 0;

    const carA = calculateCommuteProjection({
      oneWayDistanceKm: oneWayKm,
      roundTrip: true,
      daysPerWeek: days,
      weeksPerYear: weeks,
      lPer100km: l100,
      pricePerLiter: pricePerL,
      co2KgPerLiter: co2Factor,
    });

    const carB = calculateCommuteProjection({
      oneWayDistanceKm: oneWayKm,
      roundTrip: true,
      daysPerWeek: days,
      weeksPerYear: weeks,
      lPer100km: Math.max(0.1, safeParseNumber(carBEcoRaw) || 5.2),
      pricePerLiter: pricePerL,
      co2KgPerLiter: co2Factor,
    });

    const ev = calculateEvCommuteCost({
      yearlyDistanceKm: carA.yearlyDistanceKm,
      kwhPer100Km: safeParseNumber(evKwhRaw) || 17,
      ratePerKwh: safeParseNumber(evRateRaw) || 0.18,
      chargingEfficiencyPct: 90,
    });

    return { carA, carB, ev };
  }, [economyRaw, economyUnit, legs, priceUnit, co2Raw, oneWayRaw, distanceUnit, daysPerWeekRaw, weeksPerYearRaw, carBEcoRaw, evKwhRaw, evRateRaw]);

  const applyPreset = (id: (typeof VEHICLE_PRESETS)[number]["id"]) => {
    const p = VEHICLE_PRESETS.find((x) => x.id === id);
    if (!p) return;
    setEconomyUnit("lPer100km");
    setEconomyRaw(String(p.lPer100km));
    setTankRaw(String(p.tankLiters));
    setFuelType(p.fuelType);
    setCo2Raw(String(p.fuelType === "diesel" ? DIESEL_CO2_KG_PER_L : GASOLINE_CO2_KG_PER_L));
  };

  const handleSaveFillUp = () => {
    if (!previewFillUp) return;
    const entry: FillUpEntry = {
      id: `fill-${Date.now()}`,
      dateIso: new Date().toISOString().slice(0, 10),
      ...previewFillUp,
    };
    const next = [entry, ...fillLog].slice(0, 40);
    setFillLog(next);
    try {
      localStorage.setItem(LOG_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
  };

  const handleExportCsv = () => {
    if (!tripResult.valid) return;
    const csv = serializeFuelCsv(tripResult.legs);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "functivo-fuel-trip.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleCopySummary = async () => {
    const text = `${copy.title}: ${tripResult.totalDistanceKm} km | ${tripResult.fuelLiters} L | ${tripResult.totalTripCost.toFixed(2)} total | ${tripResult.costPerPerson.toFixed(2)}/person`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 1800);
    } catch {
      // Ignore
    }
  };

  const handleReset = () => {
    setDistanceUnit("km");
    setEconomyUnit("lPer100km");
    setEconomyRaw("7.5");
    setPriceUnit("L");
    setFuelType("gasoline");
    setCo2Raw(String(GASOLINE_CO2_KG_PER_L));
    setRoundTrip(false);
    setPassengers(4);
    setDriverPaysShare(true);
    setTollsRaw("0");
    setTankRaw("55");
    setLegs([{ id: "leg-1", label: "Leg 1", distanceRaw: "400", priceRaw: "1.80" }]);
  };

  const chartSegments = tripResult.legs.map((leg, i) => ({
    label: leg.label,
    value: leg.fuelCost,
    displayValue: leg.fuelCost.toFixed(2),
    color: LEG_COLORS[i % LEG_COLORS.length]!,
  }));

  const fillChartPoints = useMemo(() => {
    const rev = [...fillLog].reverse();
    if (rev.length === 0) return [];
    const maxV = Math.max(...rev.map((r) => r.lPer100km), 1);
    const minV = Math.min(...rev.map((r) => r.lPer100km), 0);
    const span = Math.max(0.5, maxV - minV);
    return rev.map((r, i) => {
      const ratioX = rev.length === 1 ? 0.5 : i / (rev.length - 1);
      const x = isRtl ? 100 - ratioX * 100 : ratioX * 100;
      const y = 36 - ((r.lPer100km - minV) / span) * 28;
      return { x, y, val: r.lPer100km, date: r.dateIso };
    });
  }, [fillLog, isRtl]);

  return (
    <CalculatorShell
      dir={isRtl ? "rtl" : "ltr"}
      badge="Phase 7 · MPG / L/100km"
      title={copy.title}
      subtitle={copy.subtitle}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
          >
            {copy.exportCsvLabel}
          </button>
          <button
            type="button"
            onClick={handleCopySummary}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
          >
            {copiedSummary ? copy.copiedLabel : copy.copySummaryLabel}
          </button>
          <ShareButton
            label={copy.shareLinkLabel}
            copiedLabel={copy.copiedLabel}
            shareTitle={copy.title}
          />
          <button
            type="button"
            onClick={handleReset}
            className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 dark:border-slate-700 dark:text-slate-400 dark:hover:text-white"
          >
            {copy.resetLabel}
          </button>
        </div>
      }
      inputsPanel={
        <div className="space-y-4">
          <SegmentedControl<FuelMode>
            ariaLabel={copy.title}
            value={mode}
            onChange={setMode}
            options={[
              { value: "trip", label: copy.modeTrip },
              { value: "fillup", label: copy.modeFillUp },
              { value: "commute", label: copy.modeCommute },
            ]}
          />

          {/* Quick vehicle presets */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-400">
              <span>{copy.presetHeading}</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {VEHICLE_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => applyPreset(p.id)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[10px] font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-300 dark:hover:border-amber-400"
                >
                  {copy.presets[p.id]}
                </button>
              ))}
            </div>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">
              {copy.presetApproxNote}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <NumberField
              id="fuel-economy"
              label={copy.economyLabel}
              value={economyRaw}
              onChange={setEconomyRaw}
              min={0.1}
              step="0.1"
            />
            <div className="space-y-1.5">
              <label htmlFor="fuel-eco-unit" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {copy.economyUnitLabel}
              </label>
              <select
                id="fuel-eco-unit"
                value={economyUnit}
                onChange={(e) => setEconomyUnit(e.target.value as FuelEconomyUnit)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
              >
                <option value="lPer100km">{copy.economyUnits.lPer100km}</option>
                <option value="kmPerL">{copy.economyUnits.kmPerL}</option>
                <option value="mpgUs">{copy.economyUnits.mpgUs}</option>
                <option value="mpgUk">{copy.economyUnits.mpgUk}</option>
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {copy.distanceUnitLabel}
              </label>
              <SegmentedControl<DistanceUnit>
                ariaLabel={copy.distanceUnitLabel}
                compact
                value={distanceUnit}
                onChange={setDistanceUnit}
                options={[
                  { value: "km", label: "km" },
                  { value: "mi", label: "mi" },
                ]}
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="fuel-price-unit" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {copy.priceUnitLabel}
              </label>
              <select
                id="fuel-price-unit"
                value={priceUnit}
                onChange={(e) => setPriceUnit(e.target.value as VolumeUnit)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
              >
                <option value="L">{copy.priceUnits.L}</option>
                <option value="usGal">{copy.priceUnits.usGal}</option>
                <option value="ukGal">{copy.priceUnits.ukGal}</option>
              </select>
            </div>
          </div>

          {mode === "trip" && (
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/60">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 dark:text-white">
                  {copy.legsHeading}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setLegs((prev) => [
                      ...prev,
                      {
                        id: `leg-${Date.now()}`,
                        label: `Leg ${prev.length + 1}`,
                        distanceRaw: "150",
                        priceRaw: prev[prev.length - 1]?.priceRaw ?? "1.80",
                      },
                    ])
                  }
                  className="text-xs font-bold text-amber-700 hover:underline dark:text-amber-300"
                >
                  {copy.addLegButton}
                </button>
              </div>
              {legs.map((leg) => (
                <div key={leg.id} className="grid grid-cols-12 items-end gap-2">
                  <input
                    type="text"
                    value={leg.label}
                    placeholder={copy.legNamePlaceholder}
                    onChange={(e) =>
                      setLegs((prev) =>
                        prev.map((x) => (x.id === leg.id ? { ...x, label: e.target.value } : x))
                      )
                    }
                    className="col-span-4 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
                  />
                  <input
                    type="number"
                    dir="ltr"
                    min={0}
                    step="any"
                    aria-label={copy.legDistanceLabel}
                    value={leg.distanceRaw}
                    onChange={(e) =>
                      setLegs((prev) =>
                        prev.map((x) =>
                          x.id === leg.id ? { ...x, distanceRaw: e.target.value } : x
                        )
                      )
                    }
                    className="col-span-4 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs tabular-nums dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
                  />
                  <input
                    type="number"
                    dir="ltr"
                    min={0}
                    step="0.01"
                    aria-label={copy.legPriceLabel}
                    value={leg.priceRaw}
                    onChange={(e) =>
                      setLegs((prev) =>
                        prev.map((x) =>
                          x.id === leg.id ? { ...x, priceRaw: e.target.value } : x
                        )
                      )
                    }
                    className="col-span-3 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs tabular-nums dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
                  />
                  {legs.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setLegs((prev) => prev.filter((x) => x.id !== leg.id))}
                      aria-label={copy.removeLabel}
                      className="col-span-1 py-1.5 text-center text-sm text-slate-400 hover:text-rose-500"
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}

              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs">
                <label className="inline-flex items-center gap-1.5 font-medium">
                  <input
                    type="checkbox"
                    checked={roundTrip}
                    onChange={(e) => setRoundTrip(e.target.checked)}
                    className="accent-amber-500"
                  />
                  {copy.roundTripToggle}
                </label>
                <label className="inline-flex items-center gap-1.5 font-medium">
                  <input
                    type="checkbox"
                    checked={driverPaysShare}
                    onChange={(e) => setDriverPaysShare(e.target.checked)}
                    className="accent-amber-500"
                  />
                  {copy.driverPaysToggle}
                </label>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <NumberField
                  id="fuel-passengers"
                  label={copy.passengersLabel}
                  value={String(passengers)}
                  onChange={(v) => setPassengers(Math.max(1, Math.min(12, Math.floor(Number(v) || 1))))}
                  min={1}
                  max={12}
                />
                <NumberField
                  id="fuel-tolls"
                  label={copy.tollsParkingLabel}
                  value={tollsRaw}
                  onChange={setTollsRaw}
                  min={0}
                  step="0.5"
                />
                <NumberField
                  id="fuel-tank"
                  label={copy.tankSizeLabel}
                  value={tankRaw}
                  onChange={setTankRaw}
                  min={1}
                  step="1"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {copy.fuelTypeLabel}
                  </label>
                  <SegmentedControl<FuelType>
                    ariaLabel={copy.fuelTypeLabel}
                    compact
                    value={fuelType}
                    onChange={(ft) => {
                      setFuelType(ft);
                      setCo2Raw(String(ft === "diesel" ? DIESEL_CO2_KG_PER_L : GASOLINE_CO2_KG_PER_L));
                    }}
                    options={[
                      { value: "gasoline", label: copy.fuelTypes.gasoline },
                      { value: "diesel", label: copy.fuelTypes.diesel },
                    ]}
                  />
                </div>
                <NumberField
                  id="fuel-co2"
                  label={copy.co2FactorLabel}
                  value={co2Raw}
                  onChange={setCo2Raw}
                  min={0}
                  step="0.01"
                />
              </div>
            </div>
          )}

          {mode === "fillup" && (
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/60">
              <SegmentedControl<"odometer" | "trip">
                ariaLabel={copy.modeFillUp}
                compact
                value={fillMode}
                onChange={setFillMode}
                options={[
                  { value: "odometer", label: copy.fillModeOdometer },
                  { value: "trip", label: copy.fillModeTrip },
                ]}
              />
              {fillMode === "odometer" ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  <NumberField id="odo-start" label={copy.odoStartLabel} value={odoStartRaw} onChange={setOdoStartRaw} min={0} />
                  <NumberField id="odo-end" label={copy.odoEndLabel} value={odoEndRaw} onChange={setOdoEndRaw} min={0} />
                </div>
              ) : (
                <NumberField id="trip-dist" label={copy.tripDistanceLabel} value={tripDistRaw} onChange={setTripDistRaw} min={0.1} />
              )}
              <div className="grid gap-3 sm:grid-cols-2">
                <NumberField id="fuel-added" label={copy.fuelAddedLabel} value={fuelAddedRaw} onChange={setFuelAddedRaw} min={0.1} step="0.1" />
                <NumberField id="fill-price" label={copy.fuelPriceLabel} value={fillPriceRaw} onChange={setFillPriceRaw} min={0} step="0.01" />
              </div>
              <button
                type="button"
                disabled={!previewFillUp}
                onClick={handleSaveFillUp}
                className="w-full rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-40"
              >
                {copy.saveFillUpButton}
              </button>
            </div>
          )}

          {mode === "commute" && (
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/60">
              <div className="grid gap-3 sm:grid-cols-3">
                <NumberField id="cm-dist" label={copy.oneWayDistanceLabel} value={oneWayRaw} onChange={setOneWayRaw} min={0.1} />
                <NumberField id="cm-days" label={copy.daysPerWeekLabel} value={daysPerWeekRaw} onChange={setDaysPerWeekRaw} min={1} max={7} />
                <NumberField id="cm-weeks" label={copy.weeksPerYearLabel} value={weeksPerYearRaw} onChange={setWeeksPerYearRaw} min={1} max={52} />
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={compareEv}
                  onChange={(e) => setCompareEv(e.target.checked)}
                  className="accent-amber-500"
                />
                {copy.compareEvToggle}
              </label>
              {compareEv ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  <NumberField id="ev-kwh" label={copy.evKwhLabel} value={evKwhRaw} onChange={setEvKwhRaw} min={1} step="0.5" />
                  <NumberField id="ev-rate" label={copy.evRateLabel} value={evRateRaw} onChange={setEvRateRaw} min={0} step="0.01" />
                </div>
              ) : (
                <NumberField id="car-b-eco" label={copy.compareCarBLabel} value={carBEcoRaw} onChange={setCarBEcoRaw} min={0.1} step="0.1" />
              )}
            </div>
          )}

          <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
            {copy.estimateDisclaimer}
          </p>
        </div>
      }
      resultsPanel={
        <div className="space-y-4">
          {mode === "trip" && !tripResult.valid && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3.5 text-xs font-semibold text-rose-800 dark:text-rose-200">
              {tripResult.error === "invalidEconomy"
                ? copy.errorInvalidEconomy
                : copy.errorInvalidDistance}
            </div>
          )}

          {mode === "trip" && tripResult.valid && (
            <>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <ResultCard
                  highlight
                  label={copy.totalTripCostLabel}
                  value={tripResult.totalTripCost.toFixed(2)}
                  subtext={`${copy.totalFuelCostLabel}: ${tripResult.fuelCost.toFixed(2)}`}
                />
                <ResultCard
                  tone="emerald"
                  label={copy.costPerPersonLabel}
                  value={tripResult.costPerPerson.toFixed(2)}
                  subtext={`${tripResult.splitCount} ×`}
                />
                <ResultCard
                  tone="sky"
                  label={copy.fuelNeededLabel}
                  value={`${tripResult.fuelLiters.toFixed(2)} L`}
                  subtext={`${tripResult.fuelUsGal.toFixed(2)} US gal · ${tripResult.fuelUkGal.toFixed(2)} UK gal`}
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <ResultCard label={copy.costPerKmLabel} value={tripResult.costPerKm.toFixed(3)} />
                <ResultCard label={copy.costPerMileLabel} value={tripResult.costPerMile.toFixed(3)} />
                <ResultCard label={copy.co2Label} value={`${tripResult.co2Kg.toFixed(1)} kg`} />
                <ResultCard
                  label={copy.tankRangeLabel}
                  value={tripResult.tankRangeKm !== null ? `${tripResult.tankRangeKm} km` : "—"}
                  subtext={
                    tripResult.refuelStops !== null
                      ? `${copy.refuelStopsLabel}: ${tripResult.refuelStops}`
                      : undefined
                  }
                />
              </div>

              {/* Equivalent economies */}
              <div className="flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs dark:border-slate-800 dark:bg-[#08111a]/75">
                <bdi dir="ltr" className="font-semibold">{tripResult.lPer100km.toFixed(2)} L/100km</bdi>
                <span aria-hidden="true">·</span>
                <bdi dir="ltr" className="font-semibold">{tripResult.kmPerL.toFixed(2)} km/L</bdi>
                <span aria-hidden="true">·</span>
                <bdi dir="ltr" className="font-semibold">{tripResult.mpgUs.toFixed(2)} US MPG</bdi>
                <span aria-hidden="true">·</span>
                <bdi dir="ltr" className="font-semibold">{tripResult.mpgUk.toFixed(2)} UK MPG</bdi>
              </div>

              {chartSegments.length > 0 && (
                <div className="space-y-1.5">
                  <h3 className="text-xs font-bold text-slate-800 dark:text-white">
                    {copy.legChartTitle}
                  </h3>
                  <SimpleChart segments={chartSegments} ariaLabel={copy.legChartTitle} />
                </div>
              )}

              {/* Per-person table */}
              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-xs">
                  <caption className="bg-slate-100 px-3 py-2 text-start text-[11px] font-bold text-slate-700 dark:bg-[#08111a] dark:text-slate-300">
                    {copy.splitTableCaption}
                  </caption>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {Array.from({ length: tripResult.splitCount }, (_, idx) => (
                      <tr key={idx}>
                        <td className="px-3 py-2 font-medium text-slate-800 dark:text-slate-200">
                          {idx === 0 && driverPaysShare
                            ? copy.driverLabel
                            : `${copy.passengerLabel} ${idx + 1}`}
                        </td>
                        <td className="px-3 py-2 text-end font-bold tabular-nums text-amber-700 dark:text-amber-300">
                          <bdi dir="ltr">{tripResult.costPerPerson.toFixed(2)}</bdi>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {mode === "fillup" && (
            <div className="space-y-4">
              {previewFillUp ? (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <ResultCard highlight label="L/100km" value={previewFillUp.lPer100km.toFixed(2)} />
                  <ResultCard tone="sky" label="km/L" value={previewFillUp.kmPerL.toFixed(2)} />
                  <ResultCard label="US MPG" value={previewFillUp.mpgUs.toFixed(2)} />
                  <ResultCard label="UK MPG" value={previewFillUp.mpgUk.toFixed(2)} />
                </div>
              ) : (
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-900 dark:text-amber-200">
                  {copy.errorInvalidDistance}
                </div>
              )}

              {logStats && (
                <div className="grid gap-3 sm:grid-cols-3">
                  <ResultCard label={copy.avgEconomyLabel} value={`${logStats.avg} L/100km`} />
                  <ResultCard tone="emerald" label={copy.bestEconomyLabel} value={`${logStats.best} L/100km`} />
                  <ResultCard tone="rose" label={copy.worstEconomyLabel} value={`${logStats.worst} L/100km`} />
                </div>
              )}

              {fillChartPoints.length >= 2 && (
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#08111a]/75">
                  <div className="mb-2 text-xs font-bold">{copy.fillChartTitle}</div>
                  <svg viewBox="0 0 100 42" className="h-24 w-full" role="img" aria-label={copy.fillChartTitle}>
                    <polyline
                      fill="none"
                      stroke="#f59e0b"
                      strokeWidth="1.8"
                      points={fillChartPoints.map((p) => `${p.x},${p.y}`).join(" ")}
                    />
                    {fillChartPoints.map((p, i) => (
                      <circle key={i} cx={p.x} cy={p.y} r="1.8" fill="#10b981" />
                    ))}
                  </svg>
                </div>
              )}

              {fillLog.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold">{copy.fillLogHeading}</h3>
                    <button
                      type="button"
                      onClick={() => {
                        setFillLog([]);
                        try {
                          localStorage.removeItem(LOG_STORAGE_KEY);
                        } catch {
                          // Ignore
                        }
                      }}
                      className="text-[11px] font-semibold text-rose-600 hover:underline dark:text-rose-400"
                    >
                      {copy.clearLogLabel}
                    </button>
                  </div>
                  <div className="max-h-48 overflow-auto rounded-xl border border-slate-200 dark:border-slate-800">
                    <table className="w-full text-xs">
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {fillLog.map((e) => (
                          <tr key={e.id}>
                            <td className="px-3 py-1.5 text-slate-500">
                              <bdi dir="ltr">{e.dateIso}</bdi>
                            </td>
                            <td className="px-3 py-1.5">
                              <bdi dir="ltr">{e.distanceKm} km · {e.fuelLiters} L</bdi>
                            </td>
                            <td className="px-3 py-1.5 text-end font-bold text-amber-700 dark:text-amber-300">
                              <bdi dir="ltr">{e.lPer100km.toFixed(2)} L/100km</bdi>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {mode === "commute" && (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <ResultCard label={copy.dailyCostLabel} value={commuteStats.carA.dailyCost.toFixed(2)} />
                <ResultCard label={copy.weeklyCostLabel} value={commuteStats.carA.weeklyCost.toFixed(2)} />
                <ResultCard tone="sky" label={copy.monthlyCostLabel} value={commuteStats.carA.monthlyCost.toFixed(2)} />
                <ResultCard
                  highlight
                  label={copy.yearlyCostLabel}
                  value={commuteStats.carA.yearlyCost.toFixed(2)}
                  subtext={`${commuteStats.carA.yearlyDistanceKm} km · ${commuteStats.carA.yearlyCo2Kg} kg CO₂`}
                />
              </div>

              <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
                <h3 className="text-xs font-bold">{copy.compareHeading}</h3>
                <div className="grid gap-3 sm:grid-cols-3">
                  <ResultCard
                    label={copy.carALabel}
                    value={`${commuteStats.carA.yearlyCost.toFixed(2)}`}
                    subtext={`${commuteStats.carA.monthlyCost.toFixed(2)} / mo`}
                  />
                  <ResultCard
                    tone="sky"
                    label={compareEv ? copy.evLabel : copy.carBLabel}
                    value={`${(compareEv ? commuteStats.ev.yearlyCost : commuteStats.carB.yearlyCost).toFixed(2)}`}
                    subtext={
                      compareEv
                        ? `${commuteStats.ev.yearlyKwh.toFixed(0)} kWh / yr`
                        : `${commuteStats.carB.monthlyCost.toFixed(2)} / mo`
                    }
                  />
                  <ResultCard
                    tone="emerald"
                    label={copy.yearlySavingsLabel}
                    value={`${(
                      commuteStats.carA.yearlyCost -
                      (compareEv ? commuteStats.ev.yearlyCost : commuteStats.carB.yearlyCost)
                    ).toFixed(2)}`}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      }
    />
  );
}
