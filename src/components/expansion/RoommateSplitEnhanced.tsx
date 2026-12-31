"use client";

import React, { useEffect, useMemo, useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import { getExpansionPhase9Bundle } from "@/i18n/expansion/phase9";
import {
  CURRENCY_CODES,
  DEFAULT_AMENITY_PREMIUMS,
  formatMoney,
  ROOMMATE_LIMITS,
  SPLIT_METHOD_IDS,
  UTILITY_RULE_IDS,
  UTILITY_TYPE_IDS,
  type SplitMethodId,
  type UtilityRuleId,
  type UtilityTypeId,
} from "@/lib/expansion/roommateSplitConfig";
import {
  calculateRoommateSplit,
  createDefaultRoommateScenarioA,
  createDefaultRoommateScenarioB,
  type RoommateEntry,
  type RoommateSplitInput,
  type UtilityBill,
} from "@/lib/expansion/roommateSplitMath";
import { LiveBarChart } from "@/components/expansion/shared/LiveChart";
import { StackedBarChart } from "@/components/expansion/shared/StackedBarChart";
import { ScenarioCompare, type DeltaRow } from "@/components/expansion/shared/ScenarioCompare";
import { CsvExportButton, csvNum, type CsvCell } from "@/components/expansion/shared/CsvExportButton";
import { DonutChart } from "@/components/viral/SimpleChart";

const SLUG = "roommate-rent-utility-split-calculator";
const PERSON_COLORS = ["#f59e0b", "#0ea5e9", "#10b981", "#8b5cf6", "#ec4899", "#f97316", "#14b8a6", "#6366f1", "#84cc16", "#ef4444"];

function cloneScenario(s: RoommateSplitInput): RoommateSplitInput {
  return {
    ...s,
    premiums: { ...s.premiums },
    roommates: s.roommates.map((r) => ({ ...r })),
    utilities: s.utilities.map((u) => ({
      ...u,
      excludedIds: [...u.excludedIds],
      customPcts: { ...u.customPcts },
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
  input: RoommateSplitInput;
  onChange: (next: RoommateSplitInput) => void;
  locale: LocaleCode;
  idPrefix: string;
}

function RoommateScenarioEditor({ input, onChange, locale, idPrefix }: EditorProps) {
  const c = getExpansionPhase9Bundle(locale).roommateSplit;
  const set = <K extends keyof RoommateSplitInput>(k: K, v: RoommateSplitInput[K]) =>
    onChange({ ...input, [k]: v });

  const updateRoommate = (id: string, patch: Partial<RoommateEntry>) =>
    set(
      "roommates",
      input.roommates.map((r) => (r.id === id ? { ...r, ...patch } : r))
    );

  const addRoommate = () => {
    if (input.roommates.length >= ROOMMATE_LIMITS.maxRoommates) return;
    const nextIdx = input.roommates.length + 1;
    const newId = `r${Date.now()}-${nextIdx}`;
    set("roommates", [
      ...input.roommates,
      {
        id: newId,
        name: `${c.outputs.colPerson} ${nextIdx}`,
        area: input.areaUnit === "sqft" ? 140 : 13,
        privateBath: false,
        balcony: false,
        walkInCloset: false,
        parkingSpot: false,
        betterView: false,
        income: 4000,
        daysPresent: input.daysInMonth || 30,
      },
    ]);
  };

  const removeRoommate = (id: string) => {
    if (input.roommates.length <= ROOMMATE_LIMITS.minRoommates) return;
    set(
      "roommates",
      input.roommates.filter((r) => r.id !== id)
    );
  };

  const updateUtility = (id: string, patch: Partial<UtilityBill>) =>
    set(
      "utilities",
      input.utilities.map((u) => (u.id === id ? { ...u, ...patch } : u))
    );

  const addUtility = () => {
    const newId = `u${Date.now()}`;
    set("utilities", [
      ...input.utilities,
      {
        id: newId,
        type: "gas",
        customLabel: "",
        amount: 60,
        rule: "equal",
        paidById: input.roommates[0]?.id ?? "",
        excludedIds: [],
        customPcts: {},
      },
    ]);
  };

  const removeUtility = (id: string) =>
    set(
      "utilities",
      input.utilities.filter((u) => u.id !== id)
    );

  const unitTag = input.areaUnit === "sqft" ? "ft²" : "m²";

  return (
    <div className="space-y-4">
      {/* Core rent & method controls */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <label className="block space-y-1 text-xs">
          <span className="font-medium text-slate-700 dark:text-slate-300">{c.labels.totalRent}</span>
          <input
            type="number"
            min={1}
            max={ROOMMATE_LIMITS.maxRent}
            step="10"
            value={input.totalRent}
            onChange={(e) => set("totalRent", Number(e.target.value))}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm tabular-nums dark:border-slate-700 dark:bg-[#08111a]"
          />
        </label>

        <label className="block space-y-1 text-xs">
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

        <label className="block space-y-1 text-xs">
          <span className="font-medium text-slate-700 dark:text-slate-300">{c.labels.areaUnit}</span>
          <select
            value={input.areaUnit}
            onChange={(e) => set("areaUnit", e.target.value === "sqm" ? "sqm" : "sqft")}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm dark:border-slate-700 dark:bg-[#08111a]"
          >
            <option value="sqft">{c.labels.unitSqft}</option>
            <option value="sqm">{c.labels.unitSqm}</option>
          </select>
        </label>

        <label className="block space-y-1 text-xs">
          <span className="font-medium text-slate-700 dark:text-slate-300">{c.labels.commonArea} ({unitTag})</span>
          <input
            type="number"
            min={0}
            max={ROOMMATE_LIMITS.maxArea}
            value={input.commonArea}
            onChange={(e) => set("commonArea", Number(e.target.value))}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm tabular-nums dark:border-slate-700 dark:bg-[#08111a]"
          />
        </label>

        <label className="block space-y-1 text-xs">
          <span className="font-medium text-slate-700 dark:text-slate-300">{c.labels.selectedMethod}</span>
          <select
            value={input.selectedMethod}
            onChange={(e) => set("selectedMethod", e.target.value as SplitMethodId)}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm dark:border-slate-700 dark:bg-[#08111a]"
          >
            {SPLIT_METHOD_IDS.map((m) => (
              <option key={m} value={m}>
                {c.methods[m]}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1 text-xs">
          <span className="font-medium text-slate-700 dark:text-slate-300">{c.labels.rentPaidBy}</span>
          <select
            value={input.rentPaidById}
            onChange={(e) => set("rentPaidById", e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm dark:border-slate-700 dark:bg-[#08111a]"
          >
            <option value="">{c.labels.noneSelected}</option>
            {input.roommates.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Hybrid slider */}
      <div className="rounded-lg border border-slate-200 bg-white/70 p-2.5 dark:border-slate-800 dark:bg-[#08111a]/60">
        <div className="mb-1 flex items-center justify-between text-xs">
          <label htmlFor={`${idPrefix}-hybrid`} className="font-medium text-slate-700 dark:text-slate-300">
            {c.labels.hybridWeight}
          </label>
          <bdi dir="ltr" className="font-bold text-amber-600 tabular-nums dark:text-amber-400">
            {input.hybridSizeWeightPct}% / {100 - input.hybridSizeWeightPct}%
          </bdi>
        </div>
        <input
          id={`${idPrefix}-hybrid`}
          type="range"
          min={0}
          max={100}
          step={5}
          value={input.hybridSizeWeightPct}
          onChange={(e) => set("hybridSizeWeightPct", Number(e.target.value))}
          className="w-full accent-amber-500"
        />
      </div>

      {/* Roommates list */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100">{c.labels.roommatesHeading}</h4>
          <button
            type="button"
            onClick={addRoommate}
            disabled={input.roommates.length >= ROOMMATE_LIMITS.maxRoommates}
            className="rounded-md bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-800 hover:bg-amber-500/25 disabled:opacity-40 dark:text-amber-300"
          >
            + {c.labels.addRoommate}
          </button>
        </div>

        <div className="space-y-2">
          {input.roommates.map((r) => (
            <div
              key={r.id}
              className="space-y-2 rounded-lg border border-slate-200 bg-white p-2.5 text-xs dark:border-slate-800 dark:bg-[#08111a]"
            >
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                <input
                  type="text"
                  aria-label={c.labels.name}
                  value={r.name}
                  onChange={(e) => updateRoommate(r.id, { name: e.target.value })}
                  className="rounded border border-slate-300 bg-transparent px-2 py-1 font-medium dark:border-slate-700"
                />
                <label className="flex items-center gap-1">
                  <span className="shrink-0 text-[10px] text-slate-500">{unitTag}</span>
                  <input
                    type="number"
                    min={0}
                    max={ROOMMATE_LIMITS.maxArea}
                    aria-label={c.labels.bedroomArea}
                    value={r.area}
                    onChange={(e) => updateRoommate(r.id, { area: Number(e.target.value) })}
                    className="w-full rounded border border-slate-300 bg-transparent px-2 py-1 tabular-nums dark:border-slate-700"
                  />
                </label>
                <label className="flex items-center gap-1">
                  <span className="shrink-0 text-[10px] text-slate-500">{c.labels.daysPresent}</span>
                  <input
                    type="number"
                    min={0}
                    max={31}
                    value={r.daysPresent}
                    onChange={(e) => updateRoommate(r.id, { daysPresent: Number(e.target.value) })}
                    className="w-full rounded border border-slate-300 bg-transparent px-2 py-1 tabular-nums dark:border-slate-700"
                  />
                </label>
                <input
                  type="number"
                  min={0}
                  placeholder={c.labels.income}
                  aria-label={c.labels.income}
                  value={r.income || ""}
                  onChange={(e) => updateRoommate(r.id, { income: Number(e.target.value) })}
                  className="rounded border border-slate-300 bg-transparent px-2 py-1 tabular-nums dark:border-slate-700"
                />
                <button
                  type="button"
                  onClick={() => removeRoommate(r.id)}
                  disabled={input.roommates.length <= ROOMMATE_LIMITS.minRoommates}
                  className="rounded border border-rose-300/60 px-2 py-1 text-[11px] font-medium text-rose-700 hover:bg-rose-50 disabled:opacity-35 dark:border-rose-500/40 dark:text-rose-300 dark:hover:bg-rose-500/10"
                >
                  {c.labels.remove}
                </button>
              </div>
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-600 dark:text-slate-300">
                <label className="inline-flex items-center gap-1">
                  <input type="checkbox" checked={r.privateBath} onChange={(e) => updateRoommate(r.id, { privateBath: e.target.checked })} />
                  {c.labels.privateBath}
                </label>
                <label className="inline-flex items-center gap-1">
                  <input type="checkbox" checked={r.balcony} onChange={(e) => updateRoommate(r.id, { balcony: e.target.checked })} />
                  {c.labels.balcony}
                </label>
                <label className="inline-flex items-center gap-1">
                  <input type="checkbox" checked={r.walkInCloset} onChange={(e) => updateRoommate(r.id, { walkInCloset: e.target.checked })} />
                  {c.labels.walkInCloset}
                </label>
                <label className="inline-flex items-center gap-1">
                  <input type="checkbox" checked={r.parkingSpot} onChange={(e) => updateRoommate(r.id, { parkingSpot: e.target.checked })} />
                  {c.labels.parkingSpot}
                </label>
                <label className="inline-flex items-center gap-1">
                  <input type="checkbox" checked={r.betterView} onChange={(e) => updateRoommate(r.id, { betterView: e.target.checked })} />
                  {c.labels.betterView}
                </label>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Amenity premiums */}
      <details className="rounded-lg border border-slate-200 bg-white/70 p-2.5 text-xs dark:border-slate-800 dark:bg-[#08111a]/60">
        <summary className="cursor-pointer font-semibold text-slate-800 dark:text-slate-200">
          {c.labels.premiumsHeading}
        </summary>
        <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-3">
          <label className="space-y-1">
            <span className="text-[11px] text-slate-500">{c.labels.bathModePercent} / {c.labels.bathModeVirtual}</span>
            <select
              value={input.premiums.bathMode}
              onChange={(e) =>
                set("premiums", {
                  ...input.premiums,
                  bathMode: e.target.value === "virtualArea" ? "virtualArea" : "percent",
                })
              }
              className="w-full rounded border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-[#08111a]"
            >
              <option value="percent">{c.labels.bathModePercent}</option>
              <option value="virtualArea">{c.labels.bathModeVirtual}</option>
            </select>
          </label>
          {input.premiums.bathMode === "percent" ? (
            <label className="space-y-1">
              <span className="text-[11px] text-slate-500">{c.labels.bathPercent}</span>
              <input
                type="number"
                min={0}
                max={100}
                value={input.premiums.bathPercent}
                onChange={(e) => set("premiums", { ...input.premiums, bathPercent: Number(e.target.value) })}
                className="w-full rounded border border-slate-300 bg-transparent px-2 py-1 tabular-nums dark:border-slate-700"
              />
            </label>
          ) : (
            <label className="space-y-1">
              <span className="text-[11px] text-slate-500">{c.labels.bathVirtualArea}</span>
              <input
                type="number"
                min={0}
                max={500}
                value={input.premiums.bathVirtualSqft}
                onChange={(e) => set("premiums", { ...input.premiums, bathVirtualSqft: Number(e.target.value) })}
                className="w-full rounded border border-slate-300 bg-transparent px-2 py-1 tabular-nums dark:border-slate-700"
              />
            </label>
          )}
          <label className="space-y-1">
            <span className="text-[11px] text-slate-500">{c.labels.balconyPercent}</span>
            <input
              type="number"
              min={0}
              max={100}
              value={input.premiums.balconyPercent}
              onChange={(e) => set("premiums", { ...input.premiums, balconyPercent: Number(e.target.value) })}
              className="w-full rounded border border-slate-300 bg-transparent px-2 py-1 tabular-nums dark:border-slate-700"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[11px] text-slate-500">{c.labels.closetPercent}</span>
            <input
              type="number"
              min={0}
              max={100}
              value={input.premiums.closetPercent}
              onChange={(e) => set("premiums", { ...input.premiums, closetPercent: Number(e.target.value) })}
              className="w-full rounded border border-slate-300 bg-transparent px-2 py-1 tabular-nums dark:border-slate-700"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[11px] text-slate-500">{c.labels.viewPercent}</span>
            <input
              type="number"
              min={0}
              max={100}
              value={input.premiums.viewPercent}
              onChange={(e) => set("premiums", { ...input.premiums, viewPercent: Number(e.target.value) })}
              className="w-full rounded border border-slate-300 bg-transparent px-2 py-1 tabular-nums dark:border-slate-700"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[11px] text-slate-500">{c.labels.parkingFlat} ({input.currency})</span>
            <input
              type="number"
              min={0}
              max={ROOMMATE_LIMITS.maxPremiumFlat}
              value={input.premiums.parkingFlat}
              onChange={(e) => set("premiums", { ...input.premiums, parkingFlat: Number(e.target.value) })}
              className="w-full rounded border border-slate-300 bg-transparent px-2 py-1 tabular-nums dark:border-slate-700"
            />
          </label>
        </div>
      </details>

      {/* Utilities list */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100">{c.labels.utilitiesHeading}</h4>
          <button
            type="button"
            onClick={addUtility}
            className="rounded-md bg-sky-500/15 px-2.5 py-1 text-[11px] font-semibold text-sky-800 hover:bg-sky-500/25 dark:text-sky-300"
          >
            + {c.labels.addUtility}
          </button>
        </div>
        <div className="space-y-2">
          {input.utilities.map((u) => (
            <div key={u.id} className="space-y-2 rounded-lg border border-slate-200 bg-white p-2.5 text-xs dark:border-slate-800 dark:bg-[#08111a]">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                <select
                  value={u.type}
                  onChange={(e) => updateUtility(u.id, { type: e.target.value as UtilityTypeId })}
                  className="rounded border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-[#08111a]"
                >
                  {UTILITY_TYPE_IDS.map((ut) => (
                    <option key={ut} value={ut}>
                      {c.utilityTypes[ut]}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={0}
                  max={ROOMMATE_LIMITS.maxUtilityAmount}
                  aria-label={c.labels.billAmount}
                  value={u.amount}
                  onChange={(e) => updateUtility(u.id, { amount: Number(e.target.value) })}
                  className="rounded border border-slate-300 bg-transparent px-2 py-1 tabular-nums dark:border-slate-700"
                />
                <select
                  value={u.rule}
                  onChange={(e) => updateUtility(u.id, { rule: e.target.value as UtilityRuleId })}
                  className="rounded border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-[#08111a]"
                >
                  {UTILITY_RULE_IDS.map((ur) => (
                    <option key={ur} value={ur}>
                      {c.utilityRules[ur]}
                    </option>
                  ))}
                </select>
                <select
                  value={u.paidById}
                  onChange={(e) => updateUtility(u.id, { paidById: e.target.value })}
                  className="rounded border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-[#08111a]"
                >
                  <option value="">{c.labels.noneSelected}</option>
                  {input.roommates.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => removeUtility(u.id)}
                  className="rounded border border-rose-300/60 px-2 py-1 text-[11px] font-medium text-rose-700 hover:bg-rose-50 dark:border-rose-500/40 dark:text-rose-300"
                >
                  {c.labels.remove}
                </button>
              </div>
              {u.rule === "customPct" && (
                <div className="flex flex-wrap gap-2 text-[11px]">
                  {input.roommates.map((r) => (
                    <label key={r.id} className="inline-flex items-center gap-1">
                      <span>{r.name}:</span>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={u.customPcts[r.id] ?? 0}
                        onChange={(e) =>
                          updateUtility(u.id, {
                            customPcts: { ...u.customPcts, [r.id]: Number(e.target.value) },
                          })
                        }
                        className="w-14 rounded border border-slate-300 bg-transparent px-1 py-0.5 tabular-nums dark:border-slate-700"
                      />
                      <span>%</span>
                    </label>
                  ))}
                </div>
              )}
              {u.rule === "exclude" && (
                <div className="flex flex-wrap gap-3 text-[11px]">
                  <span className="text-slate-500">{c.labels.excludeLabel}:</span>
                  {input.roommates.map((r) => {
                    const checked = u.excludedIds.includes(r.id);
                    return (
                      <label key={r.id} className="inline-flex items-center gap-1">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            const next = e.target.checked
                              ? [...u.excludedIds, r.id]
                              : u.excludedIds.filter((id) => id !== r.id);
                            updateUtility(u.id, { excludedIds: next });
                          }}
                        />
                        {r.name}
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function RoommateSplitEnhanced({ locale }: { locale: LocaleCode }) {
  const c = getExpansionPhase9Bundle(locale).roommateSplit;
  const [compareMode, setCompareMode] = useState(false);
  const [copied, setCopied] = useState(false);
  const [scenarioA, setScenarioA] = useState<RoommateSplitInput>(createDefaultRoommateScenarioA);
  const [scenarioB, setScenarioB] = useState<RoommateSplitInput>(createDefaultRoommateScenarioB);

  const dA = useDebounced(scenarioA, 100);
  const dB = useDebounced(scenarioB, 100);

  const resultA = useMemo(() => calculateRoommateSplit(dA), [dA]);
  const resultB = useMemo(() => calculateRoommateSplit(dB), [dB]);

  const fmtCur = (n: number, curCode = dA.currency) => formatMoney(n, curCode, locale);

  const stackedColumns = useMemo(
    () =>
      resultA.people.map((p) => ({
        key: p.id,
        label: p.name,
        values: { rent: p.selectedRent, utilities: p.utilityTotal },
      })),
    [resultA.people]
  );

  const groupedItems = useMemo(
    () =>
      resultA.people.map((p, idx) => ({
        label: p.name,
        valueA: p.total,
        valueB: compareMode ? (resultB.people[idx]?.total ?? 0) : p.rentByMethod.equal + (resultA.totalUtilities / Math.max(1, resultA.people.length)),
      })),
    [resultA, resultB, compareMode]
  );

  const deltaRows: DeltaRow[] = useMemo(
    () => [
      {
        key: "grandTotal",
        label: c.outputs.grandTotal,
        displayA: fmtCur(resultA.grandTotal, dA.currency),
        displayB: fmtCur(resultB.grandTotal, dB.currency),
        valueA: resultA.grandTotal,
        valueB: resultB.grandTotal,
        formatDelta: (d) => fmtCur(d, dA.currency),
        betterWhen: "lower",
      },
      {
        key: "spread",
        label: c.outputs.fairnessSpread,
        displayA: fmtCur(resultA.fairnessSpreadSelected, dA.currency),
        displayB: fmtCur(resultB.fairnessSpreadSelected, dB.currency),
        valueA: resultA.fairnessSpreadSelected,
        valueB: resultB.fairnessSpreadSelected,
        formatDelta: (d) => fmtCur(d, dA.currency),
        betterWhen: "neutral",
      },
      {
        key: "topPerson",
        label: `${resultA.people[0]?.name ?? "#1"} (${c.outputs.colTotal})`,
        displayA: fmtCur(resultA.people[0]?.total ?? 0, dA.currency),
        displayB: fmtCur(resultB.people[0]?.total ?? 0, dB.currency),
        valueA: resultA.people[0]?.total ?? 0,
        valueB: resultB.people[0]?.total ?? 0,
        formatDelta: (d) => fmtCur(d, dA.currency),
        betterWhen: "lower",
      },
    ],
    [resultA, resultB, dA.currency, dB.currency, c]
  );

  const handleCopyShare = async () => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.searchParams.set("totalRent", String(scenarioA.totalRent));
    url.searchParams.set("method", scenarioA.selectedMethod);
    url.searchParams.set("cur", scenarioA.currency);
    try {
      await navigator.clipboard.writeText(url.toString());
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const getCsvRows = (): CsvCell[][] => {
    const rows: CsvCell[][] = [
      [c.csv.sectionMeta, SLUG, new Date().toISOString().slice(0, 10), dA.currency],
      [],
      [c.csv.sectionSummary, c.csv.colField, c.csv.colValueA, c.csv.colValueB, c.csv.colDelta],
      ["", c.outputs.totalRent, csvNum(resultA.totalRent), csvNum(resultB.totalRent), csvNum(resultB.totalRent - resultA.totalRent)],
      ["", c.outputs.totalUtilities, csvNum(resultA.totalUtilities), csvNum(resultB.totalUtilities), csvNum(resultB.totalUtilities - resultA.totalUtilities)],
      ["", c.outputs.grandTotal, csvNum(resultA.grandTotal), csvNum(resultB.grandTotal), csvNum(resultB.grandTotal - resultA.grandTotal)],
      ["", c.outputs.fairnessSpread, csvNum(resultA.fairnessSpreadSelected), csvNum(resultB.fairnessSpreadSelected), csvNum(resultB.fairnessSpreadSelected - resultA.fairnessSpreadSelected)],
      [],
      [c.csv.sectionPeople, c.outputs.colPerson, c.outputs.colRent, c.outputs.colUtilities, c.outputs.colTotal, c.outputs.colPctTotal, c.outputs.colDiffEqual],
      ...resultA.people.map((p) => [
        "A", p.name, csvNum(p.selectedRent), csvNum(p.utilityTotal), csvNum(p.total), csvNum(p.percentOfTotal, 1), csvNum(p.diffVsEqualTotal),
      ]),
      ...resultB.people.map((p) => [
        "B", p.name, csvNum(p.selectedRent), csvNum(p.utilityTotal), csvNum(p.total), csvNum(p.percentOfTotal, 1), csvNum(p.diffVsEqualTotal),
      ]),
      [],
      [c.csv.sectionMethods, c.outputs.colPerson, ...SPLIT_METHOD_IDS.map((m) => c.methods[m])],
      ...resultA.people.map((p) => [
        "A", p.name, ...SPLIT_METHOD_IDS.map((m) => csvNum(p.rentByMethod[m])),
      ]),
      [],
      [c.csv.sectionSettlement, c.csv.colFrom, c.csv.colTo, c.csv.colAmount],
      ...resultA.settlements.map((s) => ["A", s.fromName, s.toName, csvNum(s.amount)]),
    ];
    return rows;
  };

  return (
    <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0d1924]">
      {/* Mode & actions bar */}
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

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyShare}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
          >
            {copied ? c.labels.copied : c.labels.copyShareLink}
          </button>
          <CsvExportButton label={c.shared.exportCsv} slug={SLUG} getRows={getCsvRows} />
        </div>
      </div>

      {/* Validation errors & warnings */}
      {resultA.errors.length > 0 && (
        <div role="alert" className="rounded-lg border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs text-rose-800 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-200">
          {resultA.errors.map((e) => c.errors[e as keyof typeof c.errors] ?? e).join(" ")}
        </div>
      )}
      {(resultA.warnings.pctNormalizedBills.length > 0 || resultA.warnings.zeroAreaFallback) && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200">
          {resultA.warnings.pctNormalizedBills.length > 0 && <div>{c.warnings.pctNormalized}</div>}
          {resultA.warnings.zeroAreaFallback && <div>{c.warnings.zeroAreaFallback}</div>}
        </div>
      )}

      {/* Inputs: single or A/B */}
      {!compareMode ? (
        <RoommateScenarioEditor input={scenarioA} onChange={setScenarioA} locale={locale} idPrefix="rm-a" />
      ) : (
        <ScenarioCompare
          title={c.labels.compareMode}
          labelA={c.shared.scenarioA}
          labelB={c.shared.scenarioB}
          copyAToBLabel={c.shared.copyAToB}
          resetLabel={c.shared.reset}
          onCopyAToB={() => setScenarioB(cloneScenario(scenarioA))}
          onReset={() => {
            setScenarioA(createDefaultRoommateScenarioA());
            setScenarioB(createDefaultRoommateScenarioB());
          }}
          panelA={<RoommateScenarioEditor input={scenarioA} onChange={setScenarioA} locale={locale} idPrefix="rm-a" />}
          panelB={<RoommateScenarioEditor input={scenarioB} onChange={setScenarioB} locale={locale} idPrefix="rm-b" />}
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
          <div className="text-[11px] font-medium text-amber-800 dark:text-amber-300">{c.outputs.grandTotal}</div>
          <bdi dir="ltr" className="text-lg font-extrabold text-slate-950 tabular-nums dark:text-white">{fmtCur(resultA.grandTotal)}</bdi>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#08111a]/70">
          <div className="text-[11px] text-slate-500">{c.outputs.totalRent}</div>
          <bdi dir="ltr" className="text-base font-bold text-slate-900 tabular-nums dark:text-white">{fmtCur(resultA.totalRent)}</bdi>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#08111a]/70">
          <div className="text-[11px] text-slate-500">{c.outputs.totalUtilities}</div>
          <bdi dir="ltr" className="text-base font-bold text-slate-900 tabular-nums dark:text-white">{fmtCur(resultA.totalUtilities)}</bdi>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#08111a]/70">
          <div className="text-[11px] text-slate-500">{c.outputs.equalPerPerson}</div>
          <bdi dir="ltr" className="text-base font-bold text-slate-900 tabular-nums dark:text-white">{fmtCur(resultA.equalTotalPerPerson)}</bdi>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#08111a]/70">
          <div className="text-[11px] text-slate-500">{c.outputs.fairnessSpread}</div>
          <bdi dir="ltr" className="text-base font-bold text-slate-900 tabular-nums dark:text-white">{fmtCur(resultA.fairnessSpreadSelected)}</bdi>
        </div>
      </div>

      {/* Live Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <StackedBarChart
          title={c.charts.stackedTitle}
          ariaLabel={c.charts.stackedAria}
          segments={[
            { id: "rent", label: c.charts.rentLegend, color: "#f59e0b" },
            { id: "utilities", label: c.charts.utilitiesLegend, color: "#0ea5e9" },
          ]}
          columns={stackedColumns}
          yFormat={(v) => fmtCur(v)}
          emptyLabel={c.charts.emptyChart}
        />
        <LiveBarChart
          title={c.charts.methodsTitle}
          ariaLabel={c.charts.methodsAria}
          items={groupedItems}
          labelA={compareMode ? c.shared.scenarioA : c.methods[dA.selectedMethod]}
          labelB={compareMode ? c.shared.scenarioB : c.methods.equal}
          yFormat={(v) => fmtCur(v)}
          emptyLabel={c.charts.emptyChart}
        />
      </div>

      {/* Rent Share Donut */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/70">
        <h4 className="mb-3 text-xs font-semibold text-slate-800 dark:text-slate-100">{c.charts.pieTitle}</h4>
        <DonutChart
          ariaLabel={c.charts.pieAria}
          centerLabel={c.outputs.totalRent}
          centerValue={fmtCur(resultA.totalRent)}
          segments={resultA.people.map((p, idx) => ({
            label: p.name,
            value: p.selectedRent,
            displayValue: fmtCur(p.selectedRent),
            color: PERSON_COLORS[idx % PERSON_COLORS.length],
          }))}
        />
      </div>

      {/* All 6 Methods Side-by-Side Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
        <div className="border-b border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-800 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-100">
          {c.outputs.methodsTableTitle}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-start text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-900/30 dark:text-slate-400">
                <th className="px-3 py-2 text-start">{c.outputs.colPerson}</th>
                {SPLIT_METHOD_IDS.map((m) => (
                  <th key={m} className={`px-3 py-2 text-end ${dA.selectedMethod === m ? "text-amber-700 dark:text-amber-300" : ""}`}>
                    {c.methods[m]}
                  </th>
                ))}
                <th className="px-3 py-2 text-end">{c.outputs.colUtilities}</th>
                <th className="px-3 py-2 text-end">{c.outputs.colTotal}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {resultA.people.map((p) => (
                <tr key={p.id}>
                  <td className="px-3 py-2 font-semibold text-slate-900 dark:text-white">{p.name}</td>
                  {SPLIT_METHOD_IDS.map((m) => (
                    <td key={m} className={`px-3 py-2 text-end tabular-nums ${dA.selectedMethod === m ? "bg-amber-50/60 font-bold text-amber-900 dark:bg-amber-500/10 dark:text-amber-200" : "text-slate-700 dark:text-slate-300"}`}>
                      <bdi dir="ltr">{fmtCur(p.rentByMethod[m])}</bdi>
                    </td>
                  ))}
                  <td className="px-3 py-2 text-end tabular-nums text-sky-700 dark:text-sky-300">
                    <bdi dir="ltr">{fmtCur(p.utilityTotal)}</bdi>
                  </td>
                  <td className="px-3 py-2 text-end font-bold tabular-nums text-slate-950 dark:text-white">
                    <bdi dir="ltr">{fmtCur(p.total)}</bdi>
                  </td>
                </tr>
              ))}
              <tr className="bg-slate-50 font-bold dark:bg-slate-900/60">
                <td className="px-3 py-2">{c.outputs.colSumCheck}</td>
                {SPLIT_METHOD_IDS.map((m) => (
                  <td key={m} className="px-3 py-2 text-end tabular-nums">
                    <bdi dir="ltr">{fmtCur(resultA.methodTotals[m])}</bdi>
                  </td>
                ))}
                <td className="px-3 py-2 text-end tabular-nums">
                  <bdi dir="ltr">{fmtCur(resultA.totalUtilities)}</bdi>
                </td>
                <td className="px-3 py-2 text-end tabular-nums">
                  <bdi dir="ltr">{fmtCur(resultA.grandTotal)}</bdi>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Settlement Summary */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-[#08111a]/60">
        <h4 className="mb-2 text-xs font-bold text-slate-800 dark:text-slate-100">{c.outputs.settlementTitle}</h4>
        {resultA.settlements.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">{c.outputs.noSettlementNeeded}</p>
        ) : (
          <ul className="space-y-1.5 text-xs">
            {resultA.settlements.map((s, i) => (
              <li key={i} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-[#0d1924]">
                <span>
                  <strong className="text-slate-900 dark:text-white">{s.fromName}</strong>{" "}
                  <span className="text-slate-500">{c.outputs.owes}</span>{" "}
                  <strong className="text-emerald-700 dark:text-emerald-300">{s.toName}</strong>
                </span>
                <bdi dir="ltr" className="font-bold tabular-nums text-slate-950 dark:text-white">
                  {fmtCur(s.amount)}
                </bdi>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Disclaimer */}
      <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
        {c.disclaimerNote}
      </p>
    </section>
  );
}
