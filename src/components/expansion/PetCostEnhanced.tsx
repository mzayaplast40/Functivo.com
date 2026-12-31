"use client";

import React, { useEffect, useMemo, useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import { getExpansionPhase9Bundle } from "@/i18n/expansion/phase9";
import { CURRENCY_CODES, formatMoney } from "@/lib/expansion/roommateSplitConfig";
import {
  DOG_SIZE_IDS,
  PET_COST_LIMITS,
  PET_TYPE_IDS,
  type DogSizeId,
  type PetTypeId,
} from "@/lib/expansion/petCostConfig";
import {
  calculatePetOwnership,
  createDefaultPetScenarioA,
  createDefaultPetScenarioB,
  createPetProfileFromTemplate,
  type PetOwnershipInput,
  type PetProfile,
} from "@/lib/expansion/petCostMath";
import { LiveLineChart } from "@/components/expansion/shared/LiveChart";
import { StackedBarChart } from "@/components/expansion/shared/StackedBarChart";
import { ScenarioCompare, type DeltaRow } from "@/components/expansion/shared/ScenarioCompare";
import { CsvExportButton, csvNum, type CsvCell } from "@/components/expansion/shared/CsvExportButton";
import { DonutChart } from "@/components/viral/SimpleChart";

const SLUG = "pet-ownership-monthly-lifetime-cost-calculator";

function clonePetScenario(s: PetOwnershipInput): PetOwnershipInput {
  return {
    ...s,
    pets: s.pets.map((p) => ({
      ...p,
      oneTime: { ...p.oneTime },
      monthly: { ...p.monthly },
      annual: { ...p.annual },
    })),
  };
}

function useDebounced<T>(value: T, delayMs = 100): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(id);
  }, [value, delayMs]);
  return debounced;
}

interface EditorProps {
  input: PetOwnershipInput;
  onChange: (next: PetOwnershipInput) => void;
  locale: LocaleCode;
}

function PetScenarioEditor({ input, onChange, locale }: EditorProps) {
  const c = getExpansionPhase9Bundle(locale).petCost;
  const set = <K extends keyof PetOwnershipInput>(k: K, v: PetOwnershipInput[K]) =>
    onChange({ ...input, [k]: v });

  const updatePet = (id: string, patch: Partial<PetProfile>) =>
    set(
      "pets",
      input.pets.map((p) => (p.id === id ? { ...p, ...patch } : p))
    );

  const addPet = () => {
    if (input.pets.length >= PET_COST_LIMITS.maxPets) return;
    const newId = `p${Date.now()}`;
    set("pets", [
      ...input.pets,
      createPetProfileFromTemplate(newId, `${c.petTypes.cat} ${input.pets.length + 1}`, "cat", "medium", 0),
    ]);
  };

  const removePet = (id: string) => {
    if (input.pets.length <= 1) return;
    set(
      "pets",
      input.pets.filter((p) => p.id !== id)
    );
  };

  const applyTemplate = (p: PetProfile) => {
    const fresh = createPetProfileFromTemplate(p.id, p.name, p.petType, p.dogSize, p.ageNow);
    updatePet(p.id, fresh);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <label className="space-y-1 text-xs">
          <span className="font-medium text-slate-700 dark:text-slate-300">{c.labels.currency}</span>
          <select
            value={input.currency}
            onChange={(e) => set("currency", e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm dark:border-slate-700 dark:bg-[#08111a]"
          >
            {CURRENCY_CODES.map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-xs">
          <span className="font-medium text-slate-700 dark:text-slate-300">{c.labels.inflationPct}</span>
          <input
            type="number"
            min={0}
            max={PET_COST_LIMITS.maxInflationPct}
            step="0.5"
            value={input.inflationPct}
            onChange={(e) => set("inflationPct", Number(e.target.value))}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm tabular-nums dark:border-slate-700 dark:bg-[#08111a]"
          />
        </label>
        <label className="space-y-1 text-xs">
          <span className="font-medium text-slate-700 dark:text-slate-300">{c.labels.discountRatePct}</span>
          <input
            type="number"
            min={0}
            max={PET_COST_LIMITS.maxDiscountPct}
            step="0.5"
            value={input.discountRatePct}
            onChange={(e) => set("discountRatePct", Number(e.target.value))}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm tabular-nums dark:border-slate-700 dark:bg-[#08111a]"
          />
        </label>
        <label className="space-y-1 text-xs">
          <span className="font-medium text-slate-700 dark:text-slate-300">{c.labels.uninsuredReserveAnnual}</span>
          <input
            type="number"
            min={0}
            max={PET_COST_LIMITS.maxMoneyItem}
            step="50"
            value={input.uninsuredAnnualReserve}
            onChange={(e) => set("uninsuredAnnualReserve", Number(e.target.value))}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm tabular-nums dark:border-slate-700 dark:bg-[#08111a]"
          />
        </label>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100">{c.labels.petsHeading}</h4>
          <span className="text-[11px] text-amber-700 dark:text-amber-300">({c.examplePriceNote})</span>
        </div>
        <button
          type="button"
          onClick={addPet}
          disabled={input.pets.length >= PET_COST_LIMITS.maxPets}
          className="rounded-md bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-800 hover:bg-amber-500/25 disabled:opacity-40 dark:text-amber-300"
        >
          + {c.labels.addPet}
        </button>
      </div>

      <div className="space-y-3">
        {input.pets.map((p) => (
          <div key={p.id} className="space-y-3 rounded-xl border border-slate-200 bg-white p-3 text-xs dark:border-slate-800 dark:bg-[#08111a]">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-6">
              <input
                type="text"
                aria-label={c.labels.petName}
                value={p.name}
                onChange={(e) => updatePet(p.id, { name: e.target.value })}
                className="rounded border border-slate-300 bg-transparent px-2 py-1 font-medium dark:border-slate-700"
              />
              <select
                value={p.petType}
                onChange={(e) => updatePet(p.id, { petType: e.target.value as PetTypeId })}
                className="rounded border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-[#08111a]"
              >
                {PET_TYPE_IDS.map((t) => (
                  <option key={t} value={t}>
                    {c.petTypes[t]}
                  </option>
                ))}
              </select>
              {p.petType === "dog" && (
                <select
                  value={p.dogSize}
                  onChange={(e) => updatePet(p.id, { dogSize: e.target.value as DogSizeId })}
                  className="rounded border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-[#08111a]"
                >
                  {DOG_SIZE_IDS.map((sz) => (
                    <option key={sz} value={sz}>
                      {c.dogSizes[sz]}
                    </option>
                  ))}
                </select>
              )}
              <label className="flex items-center gap-1">
                <span className="shrink-0 text-[10px] text-slate-500">{c.labels.ageNow}</span>
                <input
                  type="number"
                  min={0}
                  max={50}
                  step="0.5"
                  value={p.ageNow}
                  onChange={(e) => updatePet(p.id, { ageNow: Number(e.target.value) })}
                  className="w-full rounded border border-slate-300 bg-transparent px-2 py-1 tabular-nums dark:border-slate-700"
                />
              </label>
              <label className="flex items-center gap-1">
                <span className="shrink-0 text-[10px] text-slate-500">{c.labels.lifespan}</span>
                <input
                  type="number"
                  min={0.5}
                  max={80}
                  step="0.5"
                  value={p.lifespan}
                  onChange={(e) => updatePet(p.id, { lifespan: Number(e.target.value) })}
                  className="w-full rounded border border-slate-300 bg-transparent px-2 py-1 tabular-nums dark:border-slate-700"
                />
              </label>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => applyTemplate(p)}
                  className="flex-1 rounded border border-sky-300/70 px-1.5 py-1 text-[10px] font-semibold text-sky-700 hover:bg-sky-50 dark:border-sky-500/40 dark:text-sky-300"
                >
                  {c.labels.applyTemplate}
                </button>
                <button
                  type="button"
                  onClick={() => removePet(p.id)}
                  disabled={input.pets.length <= 1}
                  className="rounded border border-rose-300/60 px-2 py-1 text-[10px] font-semibold text-rose-700 disabled:opacity-35 dark:border-rose-500/40 dark:text-rose-300"
                >
                  ×
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px]">
              <label className="inline-flex items-center gap-1.5">
                <input type="checkbox" checked={p.isNewPet} onChange={(e) => updatePet(p.id, { isNewPet: e.target.checked })} />
                {c.labels.isNewPet}
              </label>
              <label className="inline-flex items-center gap-1">
                <span className="text-slate-500">{c.labels.seniorAge}:</span>
                <input
                  type="number"
                  min={0}
                  max={40}
                  value={p.seniorAge}
                  onChange={(e) => updatePet(p.id, { seniorAge: Number(e.target.value) })}
                  className="w-12 rounded border border-slate-300 bg-transparent px-1 py-0.5 tabular-nums dark:border-slate-700"
                />
              </label>
              <label className="inline-flex items-center gap-1">
                <span className="text-slate-500">{c.labels.seniorIncreasePct}:</span>
                <input
                  type="number"
                  min={0}
                  max={50}
                  value={p.seniorMedicalIncreasePct}
                  onChange={(e) => updatePet(p.id, { seniorMedicalIncreasePct: Number(e.target.value) })}
                  className="w-12 rounded border border-slate-300 bg-transparent px-1 py-0.5 tabular-nums dark:border-slate-700"
                />
                <span>%</span>
              </label>
            </div>

            {/* Collapsible cost sections */}
            <details open className="rounded-lg border border-slate-200/80 p-2 dark:border-slate-800">
              <summary className="cursor-pointer font-semibold">{c.labels.monthlyHeading}</summary>
              <div className="mt-2 space-y-2">
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <button
                    type="button"
                    onClick={() => updatePet(p.id, { foodMode: "directMonthly" })}
                    className={`rounded px-2 py-0.5 font-medium ${p.foodMode === "directMonthly" ? "bg-amber-500/20 text-amber-800 dark:text-amber-300" : "text-slate-500"}`}
                  >
                    {c.labels.foodModeDirect}
                  </button>
                  <button
                    type="button"
                    onClick={() => updatePet(p.id, { foodMode: "byWeight" })}
                    className={`rounded px-2 py-0.5 font-medium ${p.foodMode === "byWeight" ? "bg-amber-500/20 text-amber-800 dark:text-amber-300" : "text-slate-500"}`}
                  >
                    {c.labels.foodModeWeight}
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {p.foodMode === "directMonthly" ? (
                    <label className="space-y-0.5">
                      <span className="text-[10px] text-slate-500">{c.labels.foodMonthly}</span>
                      <input type="number" min={0} value={p.monthly.foodMonthly} onChange={(e) => updatePet(p.id, { monthly: { ...p.monthly, foodMonthly: Number(e.target.value) } })} className="w-full rounded border border-slate-300 bg-transparent px-2 py-1 tabular-nums dark:border-slate-700" />
                    </label>
                  ) : (
                    <>
                      <label className="space-y-0.5">
                        <span className="text-[10px] text-slate-500">{c.labels.foodGramsPerDay}</span>
                        <input type="number" min={0} value={p.foodGramsPerDay} onChange={(e) => updatePet(p.id, { foodGramsPerDay: Number(e.target.value) })} className="w-full rounded border border-slate-300 bg-transparent px-2 py-1 tabular-nums dark:border-slate-700" />
                      </label>
                      <label className="space-y-0.5">
                        <span className="text-[10px] text-slate-500">{c.labels.foodPricePerKg}</span>
                        <input type="number" min={0} step="0.5" value={p.foodPricePerKg} onChange={(e) => updatePet(p.id, { foodPricePerKg: Number(e.target.value) })} className="w-full rounded border border-slate-300 bg-transparent px-2 py-1 tabular-nums dark:border-slate-700" />
                      </label>
                    </>
                  )}
                  <label className="space-y-0.5"><span className="text-[10px] text-slate-500">{c.labels.treats}</span><input type="number" min={0} value={p.monthly.treats} onChange={(e) => updatePet(p.id, { monthly: { ...p.monthly, treats: Number(e.target.value) } })} className="w-full rounded border border-slate-300 bg-transparent px-2 py-1 tabular-nums dark:border-slate-700" /></label>
                  <label className="space-y-0.5"><span className="text-[10px] text-slate-500">{c.labels.litterBedding}</span><input type="number" min={0} value={p.monthly.litterBedding} onChange={(e) => updatePet(p.id, { monthly: { ...p.monthly, litterBedding: Number(e.target.value) } })} className="w-full rounded border border-slate-300 bg-transparent px-2 py-1 tabular-nums dark:border-slate-700" /></label>
                  <label className="space-y-0.5"><span className="text-[10px] text-slate-500">{c.labels.grooming}</span><input type="number" min={0} value={p.monthly.grooming} onChange={(e) => updatePet(p.id, { monthly: { ...p.monthly, grooming: Number(e.target.value) } })} className="w-full rounded border border-slate-300 bg-transparent px-2 py-1 tabular-nums dark:border-slate-700" /></label>
                  <label className="space-y-0.5"><span className="text-[10px] text-slate-500">{c.labels.toys}</span><input type="number" min={0} value={p.monthly.toys} onChange={(e) => updatePet(p.id, { monthly: { ...p.monthly, toys: Number(e.target.value) } })} className="w-full rounded border border-slate-300 bg-transparent px-2 py-1 tabular-nums dark:border-slate-700" /></label>
                  <label className="space-y-0.5"><span className="text-[10px] text-slate-500">{c.labels.parasitePrevention}</span><input type="number" min={0} value={p.monthly.parasitePrevention} onChange={(e) => updatePet(p.id, { monthly: { ...p.monthly, parasitePrevention: Number(e.target.value) } })} className="w-full rounded border border-slate-300 bg-transparent px-2 py-1 tabular-nums dark:border-slate-700" /></label>
                  <label className="space-y-0.5"><span className="text-[10px] text-slate-500">{c.labels.insurance}</span><input type="number" min={0} value={p.monthly.insurance} onChange={(e) => updatePet(p.id, { monthly: { ...p.monthly, insurance: Number(e.target.value) } })} className="w-full rounded border border-slate-300 bg-transparent px-2 py-1 tabular-nums dark:border-slate-700" /></label>
                  <label className="space-y-0.5"><span className="text-[10px] text-slate-500">{c.labels.daycare}</span><input type="number" min={0} value={p.monthly.daycare} onChange={(e) => updatePet(p.id, { monthly: { ...p.monthly, daycare: Number(e.target.value) } })} className="w-full rounded border border-slate-300 bg-transparent px-2 py-1 tabular-nums dark:border-slate-700" /></label>
                </div>
              </div>
            </details>

            <details className="rounded-lg border border-slate-200/80 p-2 dark:border-slate-800">
              <summary className="cursor-pointer font-semibold">{c.labels.oneTimeHeading}</summary>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-5">
                <label className="space-y-0.5"><span className="text-[10px] text-slate-500">{c.labels.adoptionFee}</span><input type="number" min={0} value={p.oneTime.adoptionFee} onChange={(e) => updatePet(p.id, { oneTime: { ...p.oneTime, adoptionFee: Number(e.target.value) } })} className="w-full rounded border border-slate-300 bg-transparent px-2 py-1 tabular-nums dark:border-slate-700" /></label>
                <label className="space-y-0.5"><span className="text-[10px] text-slate-500">{c.labels.spayNeuter}</span><input type="number" min={0} value={p.oneTime.spayNeuter} onChange={(e) => updatePet(p.id, { oneTime: { ...p.oneTime, spayNeuter: Number(e.target.value) } })} className="w-full rounded border border-slate-300 bg-transparent px-2 py-1 tabular-nums dark:border-slate-700" /></label>
                <label className="space-y-0.5"><span className="text-[10px] text-slate-500">{c.labels.initialVaccines}</span><input type="number" min={0} value={p.oneTime.initialVaccinesMicrochip} onChange={(e) => updatePet(p.id, { oneTime: { ...p.oneTime, initialVaccinesMicrochip: Number(e.target.value) } })} className="w-full rounded border border-slate-300 bg-transparent px-2 py-1 tabular-nums dark:border-slate-700" /></label>
                <label className="space-y-0.5"><span className="text-[10px] text-slate-500">{c.labels.suppliesSetup}</span><input type="number" min={0} value={p.oneTime.suppliesSetup} onChange={(e) => updatePet(p.id, { oneTime: { ...p.oneTime, suppliesSetup: Number(e.target.value) } })} className="w-full rounded border border-slate-300 bg-transparent px-2 py-1 tabular-nums dark:border-slate-700" /></label>
                <label className="space-y-0.5"><span className="text-[10px] text-slate-500">{c.labels.training}</span><input type="number" min={0} value={p.oneTime.training} onChange={(e) => updatePet(p.id, { oneTime: { ...p.oneTime, training: Number(e.target.value) } })} className="w-full rounded border border-slate-300 bg-transparent px-2 py-1 tabular-nums dark:border-slate-700" /></label>
              </div>
            </details>

            <details className="rounded-lg border border-slate-200/80 p-2 dark:border-slate-800">
              <summary className="cursor-pointer font-semibold">{c.labels.annualHeading} & {c.labels.emergencyHeading}</summary>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                <label className="space-y-0.5"><span className="text-[10px] text-slate-500">{c.labels.routineVet}</span><input type="number" min={0} value={p.annual.routineVet} onChange={(e) => updatePet(p.id, { annual: { ...p.annual, routineVet: Number(e.target.value) } })} className="w-full rounded border border-slate-300 bg-transparent px-2 py-1 tabular-nums dark:border-slate-700" /></label>
                <label className="space-y-0.5"><span className="text-[10px] text-slate-500">{c.labels.boosters}</span><input type="number" min={0} value={p.annual.boosters} onChange={(e) => updatePet(p.id, { annual: { ...p.annual, boosters: Number(e.target.value) } })} className="w-full rounded border border-slate-300 bg-transparent px-2 py-1 tabular-nums dark:border-slate-700" /></label>
                <label className="space-y-0.5"><span className="text-[10px] text-slate-500">{c.labels.dental}</span><input type="number" min={0} value={p.annual.dental} onChange={(e) => updatePet(p.id, { annual: { ...p.annual, dental: Number(e.target.value) } })} className="w-full rounded border border-slate-300 bg-transparent px-2 py-1 tabular-nums dark:border-slate-700" /></label>
                <label className="space-y-0.5"><span className="text-[10px] text-slate-500">{c.labels.replacementSupplies}</span><input type="number" min={0} value={p.annual.replacementSupplies} onChange={(e) => updatePet(p.id, { annual: { ...p.annual, replacementSupplies: Number(e.target.value) } })} className="w-full rounded border border-slate-300 bg-transparent px-2 py-1 tabular-nums dark:border-slate-700" /></label>
                <label className="space-y-0.5"><span className="text-[10px] text-slate-500">{c.labels.boardingDaysPerYear}</span><input type="number" min={0} value={p.monthly.boardingSittingPerYearDays} onChange={(e) => updatePet(p.id, { monthly: { ...p.monthly, boardingSittingPerYearDays: Number(e.target.value) } })} className="w-full rounded border border-slate-300 bg-transparent px-2 py-1 tabular-nums dark:border-slate-700" /></label>
                <label className="space-y-0.5"><span className="text-[10px] text-slate-500">{c.labels.boardingDailyRate}</span><input type="number" min={0} value={p.monthly.boardingSittingDailyRate} onChange={(e) => updatePet(p.id, { monthly: { ...p.monthly, boardingSittingDailyRate: Number(e.target.value) } })} className="w-full rounded border border-slate-300 bg-transparent px-2 py-1 tabular-nums dark:border-slate-700" /></label>
                <label className="space-y-0.5">
                  <span className="text-[10px] text-slate-500">{c.labels.emergencyHeading}</span>
                  <select value={p.emergencyMode} onChange={(e) => updatePet(p.id, { emergencyMode: e.target.value === "percentOfAnnual" ? "percentOfAnnual" : "fixedAnnual" })} className="w-full rounded border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-[#08111a]">
                    <option value="fixedAnnual">{c.labels.reserveFixed}</option>
                    <option value="percentOfAnnual">{c.labels.reservePercent}</option>
                  </select>
                </label>
                {p.emergencyMode === "fixedAnnual" ? (
                  <label className="space-y-0.5"><span className="text-[10px] text-slate-500">{c.labels.reserveAnnualAmount}</span><input type="number" min={0} value={p.emergencyReserveAnnual} onChange={(e) => updatePet(p.id, { emergencyReserveAnnual: Number(e.target.value) })} className="w-full rounded border border-slate-300 bg-transparent px-2 py-1 tabular-nums dark:border-slate-700" /></label>
                ) : (
                  <label className="space-y-0.5"><span className="text-[10px] text-slate-500">{c.labels.reservePctValue}</span><input type="number" min={0} max={100} value={p.emergencyReservePct} onChange={(e) => updatePet(p.id, { emergencyReservePct: Number(e.target.value) })} className="w-full rounded border border-slate-300 bg-transparent px-2 py-1 tabular-nums dark:border-slate-700" /></label>
                )}
              </div>
            </details>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PetCostEnhanced({ locale }: { locale: LocaleCode }) {
  const c = getExpansionPhase9Bundle(locale).petCost;
  const [compareMode, setCompareMode] = useState(false);
  const [scenarioA, setScenarioA] = useState<PetOwnershipInput>(createDefaultPetScenarioA);
  const [scenarioB, setScenarioB] = useState<PetOwnershipInput>(createDefaultPetScenarioB);

  const dA = useDebounced(scenarioA, 100);
  const dB = useDebounced(scenarioB, 100);

  const resultA = useMemo(() => calculatePetOwnership(dA), [dA]);
  const resultB = useMemo(() => calculatePetOwnership(dB), [dB]);

  const fmtCur = (n: number, curCode = dA.currency) => formatMoney(n, curCode, locale);

  const donutSegments = useMemo(() => {
    const m = resultA.categoryMonthly;
    return [
      { label: c.categories.foodTreats, value: m.foodTreats, displayValue: fmtCur(m.foodTreats), color: "#f59e0b" },
      { label: c.categories.medicalPreventive, value: m.medicalPreventive, displayValue: fmtCur(m.medicalPreventive), color: "#10b981" },
      { label: c.categories.insurance, value: m.insurance, displayValue: fmtCur(m.insurance), color: "#0ea5e9" },
      { label: c.categories.emergencyReserve, value: m.emergencyReserve, displayValue: fmtCur(m.emergencyReserve), color: "#ef4444" },
      { label: c.categories.groomingDaycare, value: m.groomingDaycare, displayValue: fmtCur(m.groomingDaycare), color: "#8b5cf6" },
      { label: c.categories.suppliesLitter, value: m.suppliesLitter, displayValue: fmtCur(m.suppliesLitter), color: "#64748b" },
    ].filter((s) => s.value > 0);
  }, [resultA.categoryMonthly, c, dA.currency]);

  const lineSeries = useMemo(() => {
    const list = [
      {
        id: "a-nom",
        label: compareMode ? `${c.shared.scenarioA} (${c.charts.nominalLabel})` : c.charts.nominalLabel,
        color: "#f59e0b",
        fillColor: "#f59e0b",
        points: resultA.yearlyRows.map((r) => ({ x: r.yearIndex, y: r.cumulativeNominal })),
      },
      {
        id: "a-real",
        label: compareMode ? `${c.shared.scenarioA} (${c.charts.realLabel})` : c.charts.realLabel,
        color: "#10b981",
        dashed: true,
        points: resultA.yearlyRows.map((r) => ({ x: r.yearIndex, y: r.cumulativeReal })),
      },
    ];
    if (compareMode) {
      list.push({
        id: "b-nom",
        label: `${c.shared.scenarioB} (${c.charts.nominalLabel})`,
        color: "#0ea5e9",
        dashed: false,
        points: resultB.yearlyRows.map((r) => ({ x: r.yearIndex, y: r.cumulativeNominal })),
      });
    }
    return list;
  }, [resultA.yearlyRows, resultB.yearlyRows, compareMode, c]);

  const stackedColumns = useMemo(
    () =>
      resultA.yearlyRows.map((r) => ({
        key: String(r.yearIndex),
        label: `Y${r.yearIndex}`,
        values: {
          oneTime: r.oneTimeCost,
          food: r.foodCareCost,
          medical: r.medicalVetCost,
          insurance: r.insuranceCost,
          other: r.otherCost,
        },
      })),
    [resultA.yearlyRows]
  );

  const deltaRows: DeltaRow[] = useMemo(
    () => [
      {
        key: "lifetimeNominal",
        label: c.outputs.lifetimeNominal,
        displayA: fmtCur(resultA.lifetimeNominal, dA.currency),
        displayB: fmtCur(resultB.lifetimeNominal, dB.currency),
        valueA: resultA.lifetimeNominal,
        valueB: resultB.lifetimeNominal,
        formatDelta: (d) => fmtCur(d, dA.currency),
        betterWhen: "lower",
      },
      {
        key: "lifetimeReal",
        label: c.outputs.lifetimeReal,
        displayA: fmtCur(resultA.lifetimeReal, dA.currency),
        displayB: fmtCur(resultB.lifetimeReal, dB.currency),
        valueA: resultA.lifetimeReal,
        valueB: resultB.lifetimeReal,
        formatDelta: (d) => fmtCur(d, dA.currency),
        betterWhen: "lower",
      },
      {
        key: "monthly",
        label: c.outputs.monthlyRecurring,
        displayA: fmtCur(resultA.monthlyRecurringTotal, dA.currency),
        displayB: fmtCur(resultB.monthlyRecurringTotal, dB.currency),
        valueA: resultA.monthlyRecurringTotal,
        valueB: resultB.monthlyRecurringTotal,
        formatDelta: (d) => fmtCur(d, dA.currency),
        betterWhen: "lower",
      },
      {
        key: "firstYear",
        label: c.outputs.firstYearCost,
        displayA: fmtCur(resultA.firstYearCostNominal, dA.currency),
        displayB: fmtCur(resultB.firstYearCostNominal, dB.currency),
        valueA: resultA.firstYearCostNominal,
        valueB: resultB.firstYearCostNominal,
        formatDelta: (d) => fmtCur(d, dA.currency),
        betterWhen: "lower",
      },
    ],
    [resultA, resultB, dA.currency, dB.currency, c]
  );

  const getCsvRows = (): CsvCell[][] => {
    const rows: CsvCell[][] = [
      [c.csv.sectionMeta, SLUG, new Date().toISOString().slice(0, 10), dA.currency],
      [],
      [c.csv.sectionSummary, c.csv.colField, c.csv.colValueA, c.csv.colValueB, c.csv.colDelta],
      ["", c.outputs.lifetimeNominal, csvNum(resultA.lifetimeNominal), csvNum(resultB.lifetimeNominal), csvNum(resultB.lifetimeNominal - resultA.lifetimeNominal)],
      ["", c.outputs.lifetimeReal, csvNum(resultA.lifetimeReal), csvNum(resultB.lifetimeReal), csvNum(resultB.lifetimeReal - resultA.lifetimeReal)],
      ["", c.outputs.monthlyRecurring, csvNum(resultA.monthlyRecurringTotal), csvNum(resultB.monthlyRecurringTotal), csvNum(resultB.monthlyRecurringTotal - resultA.monthlyRecurringTotal)],
      ["", c.outputs.firstYearCost, csvNum(resultA.firstYearCostNominal), csvNum(resultB.firstYearCostNominal), csvNum(resultB.firstYearCostNominal - resultA.firstYearCostNominal)],
      [],
      [c.csv.sectionMonthly, c.csv.colCategory, c.csv.colValueA, c.csv.colValueB],
      ["", c.categories.foodTreats, csvNum(resultA.categoryMonthly.foodTreats), csvNum(resultB.categoryMonthly.foodTreats)],
      ["", c.categories.medicalPreventive, csvNum(resultA.categoryMonthly.medicalPreventive), csvNum(resultB.categoryMonthly.medicalPreventive)],
      ["", c.categories.insurance, csvNum(resultA.categoryMonthly.insurance), csvNum(resultB.categoryMonthly.insurance)],
      ["", c.categories.emergencyReserve, csvNum(resultA.categoryMonthly.emergencyReserve), csvNum(resultB.categoryMonthly.emergencyReserve)],
      ["", c.categories.groomingDaycare, csvNum(resultA.categoryMonthly.groomingDaycare), csvNum(resultB.categoryMonthly.groomingDaycare)],
      ["", c.categories.suppliesLitter, csvNum(resultA.categoryMonthly.suppliesLitter), csvNum(resultB.categoryMonthly.suppliesLitter)],
      [],
      [c.csv.sectionYearly, c.outputs.colYear, c.outputs.colAge, c.outputs.colOneTime, c.outputs.colFoodCare, c.outputs.colMedical, c.outputs.colInsurance, c.outputs.colOther, c.outputs.colTotal, c.outputs.colCumulative],
      ...resultA.yearlyRows.map((r) => [
        "A", r.yearIndex, csvNum(r.avgPetAge, 1), csvNum(r.oneTimeCost), csvNum(r.foodCareCost), csvNum(r.medicalVetCost), csvNum(r.insuranceCost), csvNum(r.otherCost), csvNum(r.nominalTotal), csvNum(r.cumulativeNominal),
      ]),
      ...resultB.yearlyRows.map((r) => [
        "B", r.yearIndex, csvNum(r.avgPetAge, 1), csvNum(r.oneTimeCost), csvNum(r.foodCareCost), csvNum(r.medicalVetCost), csvNum(r.insuranceCost), csvNum(r.otherCost), csvNum(r.nominalTotal), csvNum(r.cumulativeNominal),
      ]),
    ];
    return rows;
  };

  return (
    <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0d1924]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-[#08111a]">
          <button
            type="button"
            onClick={() => setCompareMode(false)}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${!compareMode ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white" : "text-slate-600 dark:text-slate-400"}`}
          >
            {c.labels.singleMode}
          </button>
          <button
            type="button"
            onClick={() => setCompareMode(true)}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${compareMode ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white" : "text-slate-600 dark:text-slate-400"}`}
          >
            {c.labels.compareMode}
          </button>
        </div>
        <CsvExportButton label={c.shared.exportCsv} slug={SLUG} getRows={getCsvRows} />
      </div>

      {resultA.errors.length > 0 && (
        <div role="alert" className="rounded-lg border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs text-rose-800 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-200">
          {resultA.errors.map((e) => c.errors[e as keyof typeof c.errors] ?? e).join(" ")}
        </div>
      )}
      {(resultA.warnings.lifespanShorterThanAge || resultA.warnings.highInflationWarning || resultA.warnings.zeroCostPet) && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200">
          {resultA.warnings.lifespanShorterThanAge && <div>{c.warnings.lifespanShorterThanAge}</div>}
          {resultA.warnings.highInflationWarning && <div>{c.warnings.highInflation}</div>}
          {resultA.warnings.zeroCostPet && <div>{c.warnings.zeroCostPet}</div>}
        </div>
      )}

      {!compareMode ? (
        <PetScenarioEditor input={scenarioA} onChange={setScenarioA} locale={locale} />
      ) : (
        <ScenarioCompare
          title={c.labels.compareMode}
          labelA={c.shared.scenarioA}
          labelB={c.shared.scenarioB}
          copyAToBLabel={c.shared.copyAToB}
          resetLabel={c.shared.reset}
          onCopyAToB={() => setScenarioB(clonePetScenario(scenarioA))}
          onReset={() => {
            setScenarioA(createDefaultPetScenarioA());
            setScenarioB(createDefaultPetScenarioB());
          }}
          panelA={<PetScenarioEditor input={scenarioA} onChange={setScenarioA} locale={locale} />}
          panelB={<PetScenarioEditor input={scenarioB} onChange={setScenarioB} locale={locale} />}
          deltaTitle={c.shared.deltaTitle}
          metricColLabel={c.shared.metricCol}
          deltaColLabel={c.shared.deltaCol}
          pctColLabel={c.shared.pctCol}
          statusColLabel={c.shared.statusCol}
          betterLabel={c.shared.better}
          worseLabel={c.shared.worse}
          sameLabel={c.shared.same}
          rows={deltaRows}
        />
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <div className="rounded-xl border border-amber-400/50 bg-amber-50/70 p-3 dark:bg-amber-500/10">
          <div className="text-[11px] font-medium text-amber-800 dark:text-amber-300">{c.outputs.lifetimeNominal}</div>
          <bdi dir="ltr" className="text-lg font-extrabold text-slate-950 tabular-nums dark:text-white">{fmtCur(resultA.lifetimeNominal)}</bdi>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#08111a]/70">
          <div className="text-[11px] text-slate-500">{c.outputs.lifetimeReal}</div>
          <bdi dir="ltr" className="text-base font-bold text-slate-900 tabular-nums dark:text-white">{fmtCur(resultA.lifetimeReal)}</bdi>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#08111a]/70">
          <div className="text-[11px] text-slate-500">{c.outputs.monthlyRecurring}</div>
          <bdi dir="ltr" className="text-base font-bold text-slate-900 tabular-nums dark:text-white">{fmtCur(resultA.monthlyRecurringTotal)}</bdi>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#08111a]/70">
          <div className="text-[11px] text-slate-500">{c.outputs.firstYearCost}</div>
          <bdi dir="ltr" className="text-base font-bold text-slate-900 tabular-nums dark:text-white">{fmtCur(resultA.firstYearCostNominal)}</bdi>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#08111a]/70">
          <div className="text-[11px] text-slate-500">{c.outputs.costPerDay}</div>
          <bdi dir="ltr" className="text-base font-bold text-slate-900 tabular-nums dark:text-white">{fmtCur(resultA.costPerDayNominal)}</bdi>
        </div>
      </div>

      {/* Live Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
          <h4 className="mb-3 text-xs font-semibold text-slate-800 dark:text-slate-100">{c.charts.donutTitle}</h4>
          <DonutChart
            ariaLabel={c.charts.donutAria}
            centerLabel="/ mo"
            centerValue={fmtCur(resultA.monthlyRecurringTotal)}
            segments={donutSegments}
          />
        </div>
        <LiveLineChart
          title={c.charts.cumTitle}
          ariaLabel={c.charts.cumAria}
          series={lineSeries}
          xLabel={c.charts.cumX}
          yLabel={c.charts.cumY}
          xFormat={(x) => `${Math.round(x)}`}
          yFormat={(y) => fmtCur(y)}
          emptyLabel={c.charts.emptyChart}
        />
      </div>

      <StackedBarChart
        title={c.charts.stackedTitle}
        ariaLabel={c.charts.stackedAria}
        segments={[
          { id: "oneTime", label: c.categories.oneTime, color: "#64748b" },
          { id: "food", label: c.categories.foodTreats, color: "#f59e0b" },
          { id: "medical", label: c.categories.medicalPreventive, color: "#10b981" },
          { id: "insurance", label: c.categories.insurance, color: "#0ea5e9" },
          { id: "other", label: c.categories.groomingDaycare, color: "#8b5cf6" },
        ]}
        columns={stackedColumns}
        yFormat={(v) => fmtCur(v)}
        emptyLabel={c.charts.emptyChart}
      />

      {/* Insurance Trade-Off Panel */}
      <div className="rounded-xl border border-sky-300/60 bg-sky-50/50 p-4 dark:border-sky-500/35 dark:bg-sky-500/10">
        <h4 className="text-xs font-bold text-sky-900 dark:text-sky-200">{c.outputs.insurancePanelTitle}</h4>
        <p className="mb-3 mt-1 text-[11px] text-sky-800/80 dark:text-sky-300/80">{c.outputs.insurancePanelNote}</p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
          <div className="rounded-lg bg-white p-2.5 dark:bg-[#08111a]">
            <div className="text-[11px] text-slate-500">{c.outputs.withInsurance}</div>
            <bdi dir="ltr" className="text-sm font-bold text-slate-950 tabular-nums dark:text-white">{fmtCur(resultA.insuranceTradeoff.withInsuranceCumulative)}</bdi>
          </div>
          <div className="rounded-lg bg-white p-2.5 dark:bg-[#08111a]">
            <div className="text-[11px] text-slate-500">{c.outputs.withoutInsurance}</div>
            <bdi dir="ltr" className="text-sm font-bold text-slate-950 tabular-nums dark:text-white">{fmtCur(resultA.insuranceTradeoff.withoutInsuranceCumulative)}</bdi>
          </div>
          <div className="rounded-lg bg-white p-2.5 dark:bg-[#08111a]">
            <div className="text-[11px] text-slate-500">{c.outputs.insuranceDiff}</div>
            <bdi dir="ltr" className="text-sm font-bold text-slate-950 tabular-nums dark:text-white">{fmtCur(resultA.insuranceTradeoff.differenceWithMinusWithout)}</bdi>
          </div>
        </div>
      </div>

      {/* Yearly Projection Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
        <div className="border-b border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-800 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-100">
          {c.outputs.yearlyTableTitle}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-start text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-900/30 dark:text-slate-400">
                <th className="px-2.5 py-2 text-start">{c.outputs.colYear}</th>
                <th className="px-2.5 py-2 text-end">{c.outputs.colAge}</th>
                <th className="px-2.5 py-2 text-end">{c.outputs.colOneTime}</th>
                <th className="px-2.5 py-2 text-end">{c.outputs.colFoodCare}</th>
                <th className="px-2.5 py-2 text-end">{c.outputs.colMedical}</th>
                <th className="px-2.5 py-2 text-end">{c.outputs.colInsurance}</th>
                <th className="px-2.5 py-2 text-end">{c.outputs.colOther}</th>
                <th className="px-2.5 py-2 text-end">{c.outputs.colTotal}</th>
                <th className="px-2.5 py-2 text-end">{c.outputs.colCumulative}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {resultA.yearlyRows.map((r) => (
                <tr key={r.yearIndex}>
                  <td className="px-2.5 py-1.5 font-semibold">{r.yearIndex}</td>
                  <td className="px-2.5 py-1.5 text-end tabular-nums"><bdi dir="ltr">{r.avgPetAge}</bdi></td>
                  <td className="px-2.5 py-1.5 text-end tabular-nums"><bdi dir="ltr">{fmtCur(r.oneTimeCost)}</bdi></td>
                  <td className="px-2.5 py-1.5 text-end tabular-nums"><bdi dir="ltr">{fmtCur(r.foodCareCost)}</bdi></td>
                  <td className="px-2.5 py-1.5 text-end tabular-nums"><bdi dir="ltr">{fmtCur(r.medicalVetCost)}</bdi></td>
                  <td className="px-2.5 py-1.5 text-end tabular-nums"><bdi dir="ltr">{fmtCur(r.insuranceCost)}</bdi></td>
                  <td className="px-2.5 py-1.5 text-end tabular-nums"><bdi dir="ltr">{fmtCur(r.otherCost)}</bdi></td>
                  <td className="px-2.5 py-1.5 text-end font-semibold tabular-nums"><bdi dir="ltr">{fmtCur(r.nominalTotal)}</bdi></td>
                  <td className="px-2.5 py-1.5 text-end font-bold tabular-nums text-amber-700 dark:text-amber-300"><bdi dir="ltr">{fmtCur(r.cumulativeNominal)}</bdi></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Disclaimer */}
      <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
        {c.disclaimerNote}
      </p>
    </section>
  );
}
