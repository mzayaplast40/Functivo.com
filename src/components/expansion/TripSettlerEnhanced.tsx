"use client";

import React, { useEffect, useMemo, useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import { getExpansionPhase10Bundle } from "@/i18n/expansion/phase10";
import {
  CURRENCY_CODES,
  EXPENSE_CATEGORY_IDS,
  formatMoney,
  SETTLEMENT_MODE_IDS,
  SPLIT_RULE_IDS,
  TRIP_LIMITS,
  type ExpenseCategoryId,
  type SettlementModeId,
  type SplitRuleId,
} from "@/lib/expansion/tripSettlerConfig";
import {
  calculateTripSettlement,
  createDefaultTripScenarioA,
  createDefaultTripScenarioB,
  type TripExpense,
  type TripRepayment,
  type TripSettlerInput,
  type TripTraveler,
} from "@/lib/expansion/tripSettlerMath";
import { LiveBarChart } from "@/components/expansion/shared/LiveChart";
import { ScenarioCompare, type DeltaRow } from "@/components/expansion/shared/ScenarioCompare";
import { CsvExportButton, csvNum, type CsvCell } from "@/components/expansion/shared/CsvExportButton";
import { DonutChart } from "@/components/viral/SimpleChart";

const CAT_COLORS = [
  "#0ea5e9", "#f59e0b", "#10b981", "#8b5cf6", "#ec4899", "#14b8a6", "#f97316", "#6366f1", "#64748b",
];

function cloneTrip(inp: TripSettlerInput): TripSettlerInput {
  return {
    ...inp,
    travelers: inp.travelers.map((t) => ({ ...t })),
    expenses: inp.expenses.map((e) => ({
      ...e,
      multiPayers: { ...e.multiPayers },
      excludedIds: [...e.excludedIds],
      sharesById: { ...e.sharesById },
      exactById: { ...e.exactById },
      pctById: { ...e.pctById },
    })),
    repayments: inp.repayments.map((r) => ({ ...r })),
  };
}

function TripScenarioEditor({
  input,
  onChange,
  locale,
  idPrefix,
}: {
  input: TripSettlerInput;
  onChange: (next: TripSettlerInput) => void;
  locale: LocaleCode;
  idPrefix: string;
}) {
  const c = getExpansionPhase10Bundle(locale).tripSettler;

  const addTraveler = () => {
    if (input.travelers.length >= TRIP_LIMITS.maxTravelers) return;
    const id = `t-${Date.now()}-${input.travelers.length}`;
    const t: TripTraveler = { id, name: `T${input.travelers.length + 1}`, defaultShares: 1 };
    onChange({ ...input, travelers: [...input.travelers, t] });
  };

  const removeTraveler = (id: string) => {
    if (input.travelers.length <= TRIP_LIMITS.minTravelers) return;
    onChange({
      ...input,
      travelers: input.travelers.filter((t) => t.id !== id),
      expenses: input.expenses.map((e) => ({
        ...e,
        excludedIds: e.excludedIds.filter((x) => x !== id),
        paidById: e.paidById === id ? (input.travelers.find((t) => t.id !== id)?.id ?? "") : e.paidById,
      })),
    });
  };

  const addExpense = () => {
    const id = `e-${Date.now()}-${input.expenses.length}`;
    const exp: TripExpense = {
      id,
      description: `Expense ${input.expenses.length + 1}`,
      category: "food",
      amount: 100,
      currency: input.baseCurrency,
      exchangeRate: 1,
      taxTipPct: 0,
      date: "2026-06-15",
      multiPayerMode: false,
      paidById: input.travelers[0]?.id ?? "",
      multiPayers: {},
      splitRule: "equal",
      excludedIds: [],
      sharesById: {},
      exactById: {},
      pctById: {},
    };
    onChange({ ...input, expenses: [...input.expenses, exp] });
  };

  const addRepayment = () => {
    if (input.travelers.length < 2) return;
    const rep: TripRepayment = {
      id: `r-${Date.now()}`,
      fromId: input.travelers[1].id,
      toId: input.travelers[0].id,
      amount: 20,
      date: "2026-06-16",
    };
    onChange({ ...input, repayments: [...input.repayments, rep] });
  };

  return (
    <div className="space-y-4 text-xs">
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <label className="space-y-1">
          <span className="text-[11px] text-slate-600 dark:text-slate-400">{c.labels.tripName}</span>
          <input
            type="text"
            value={input.tripName}
            onChange={(e) => onChange({ ...input, tripName: e.target.value })}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </label>
        <label className="space-y-1">
          <span className="text-[11px] text-slate-600 dark:text-slate-400">{c.labels.baseCurrency}</span>
          <select
            value={input.baseCurrency}
            onChange={(e) => onChange({ ...input, baseCurrency: e.target.value })}
            className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          >
            {CURRENCY_CODES.map((code) => (
              <option key={code} value={code}>{code}</option>
            ))}
          </select>
        </label>
        <label className="space-y-1">
          <span className="text-[11px] text-slate-600 dark:text-slate-400">{c.labels.tripDays}</span>
          <input
            type="number"
            min={TRIP_LIMITS.minDays}
            max={TRIP_LIMITS.maxDays}
            value={input.tripDays}
            onChange={(e) => onChange({ ...input, tripDays: Math.max(1, Number(e.target.value) || 1) })}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </label>
        <label className="space-y-1">
          <span className="text-[11px] text-slate-600 dark:text-slate-400">{c.labels.settlementMode}</span>
          <select
            value={input.settlementMode}
            onChange={(e) => onChange({ ...input, settlementMode: e.target.value as SettlementModeId })}
            className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          >
            {SETTLEMENT_MODE_IDS.map((m) => (
              <option key={m} value={m}>{c.settlementModes[m]}</option>
            ))}
          </select>
        </label>
      </div>

      {/* Travelers */}
      <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/60 p-3 dark:border-slate-800 dark:bg-slate-900/40">
        <div className="flex items-center justify-between">
          <span className="font-semibold text-slate-800 dark:text-slate-100">{c.labels.travelersHeading}</span>
          <button
            type="button"
            onClick={addTraveler}
            disabled={input.travelers.length >= TRIP_LIMITS.maxTravelers}
            className="rounded-md bg-sky-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-sky-700 disabled:opacity-40"
          >
            + {c.labels.addTraveler}
          </button>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {input.travelers.map((t) => (
            <div key={t.id} className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white p-1.5 dark:border-slate-700 dark:bg-slate-900">
              <input
                type="text"
                aria-label={c.labels.name}
                value={t.name}
                onChange={(e) => onChange({ ...input, travelers: input.travelers.map((x) => x.id === t.id ? { ...x, name: e.target.value } : x) })}
                className="min-w-0 flex-1 rounded border border-slate-200 bg-transparent px-2 py-1 text-slate-900 dark:border-slate-700 dark:text-white"
              />
              <input
                type="number"
                min={0.5}
                step={0.5}
                aria-label={c.labels.defaultShares}
                value={t.defaultShares}
                onChange={(e) => onChange({ ...input, travelers: input.travelers.map((x) => x.id === t.id ? { ...x, defaultShares: Math.max(0.1, Number(e.target.value) || 1) } : x) })}
                className="w-14 rounded border border-slate-200 bg-transparent px-1.5 py-1 text-center tabular-nums text-slate-900 dark:border-slate-700 dark:text-white"
              />
              <button
                type="button"
                aria-label={c.labels.remove}
                onClick={() => removeTraveler(t.id)}
                disabled={input.travelers.length <= TRIP_LIMITS.minTravelers}
                className="rounded px-1.5 py-1 text-rose-600 hover:bg-rose-50 disabled:opacity-30 dark:hover:bg-rose-500/10"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Expenses */}
      <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/60 p-3 dark:border-slate-800 dark:bg-slate-900/40">
        <div className="flex items-center justify-between">
          <span className="font-semibold text-slate-800 dark:text-slate-100">{c.labels.expensesHeading}</span>
          <button
            type="button"
            onClick={addExpense}
            className="rounded-md bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700"
          >
            + {c.labels.addExpense}
          </button>
        </div>
        <div className="space-y-2.5">
          {input.expenses.map((exp, idx) => (
            <div key={exp.id} className="space-y-2 rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-700 dark:bg-slate-900">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-6">
                <input
                  type="text"
                  aria-label={`${c.labels.description} ${idx + 1}`}
                  value={exp.description}
                  onChange={(e) => onChange({ ...input, expenses: input.expenses.map((x) => x.id === exp.id ? { ...x, description: e.target.value } : x) })}
                  className="col-span-2 rounded border border-slate-300 bg-transparent px-2 py-1 text-slate-900 dark:border-slate-700 dark:text-white"
                />
                <select
                  aria-label={c.labels.category}
                  value={exp.category}
                  onChange={(e) => onChange({ ...input, expenses: input.expenses.map((x) => x.id === exp.id ? { ...x, category: e.target.value as ExpenseCategoryId } : x) })}
                  className="rounded border border-slate-300 bg-white px-1.5 py-1 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                >
                  {EXPENSE_CATEGORY_IDS.map((cat) => (
                    <option key={cat} value={cat}>{c.categories[cat]}</option>
                  ))}
                </select>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  aria-label={c.labels.amount}
                  value={exp.amount}
                  onChange={(e) => onChange({ ...input, expenses: input.expenses.map((x) => x.id === exp.id ? { ...x, amount: Math.max(0, Number(e.target.value) || 0) } : x) })}
                  className="rounded border border-slate-300 bg-transparent px-2 py-1 tabular-nums text-slate-900 dark:border-slate-700 dark:text-white"
                />
                <select
                  aria-label={c.labels.paidBy}
                  value={exp.paidById}
                  onChange={(e) => onChange({ ...input, expenses: input.expenses.map((x) => x.id === exp.id ? { ...x, paidById: e.target.value } : x) })}
                  className="rounded border border-slate-300 bg-white px-1.5 py-1 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                >
                  {input.travelers.map((t) => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
                <div className="flex items-center gap-1">
                  <select
                    aria-label={c.labels.splitRule}
                    value={exp.splitRule}
                    onChange={(e) => onChange({ ...input, expenses: input.expenses.map((x) => x.id === exp.id ? { ...x, splitRule: e.target.value as SplitRuleId } : x) })}
                    className="min-w-0 flex-1 rounded border border-slate-300 bg-white px-1.5 py-1 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  >
                    {SPLIT_RULE_IDS.map((r) => (
                      <option key={r} value={r}>{c.splitRules[r]}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    aria-label={c.labels.remove}
                    onClick={() => onChange({ ...input, expenses: input.expenses.filter((x) => x.id !== exp.id) })}
                    className="rounded px-1.5 py-1 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                  >
                    ×
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-600 dark:text-slate-400">
                <label className="inline-flex items-center gap-1">
                  {c.labels.currency}:
                  <select
                    value={exp.currency}
                    onChange={(e) => onChange({ ...input, expenses: input.expenses.map((x) => x.id === exp.id ? { ...x, currency: e.target.value, exchangeRate: e.target.value === input.baseCurrency ? 1 : x.exchangeRate } : x) })}
                    className="rounded border border-slate-300 bg-white px-1 py-0.5 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  >
                    {CURRENCY_CODES.map((code) => <option key={code} value={code}>{code}</option>)}
                  </select>
                </label>
                {exp.currency !== input.baseCurrency && (
                  <label className="inline-flex items-center gap-1">
                    {c.labels.exchangeRate}:
                    <input
                      type="number"
                      min={0.0001}
                      step="0.01"
                      value={exp.exchangeRate}
                      onChange={(e) => onChange({ ...input, expenses: input.expenses.map((x) => x.id === exp.id ? { ...x, exchangeRate: Math.max(0.0001, Number(e.target.value) || 1) } : x) })}
                      className="w-16 rounded border border-slate-300 bg-transparent px-1 py-0.5 tabular-nums text-slate-900 dark:border-slate-700 dark:text-white"
                    />
                  </label>
                )}
                <label className="inline-flex items-center gap-1">
                  {c.labels.taxTipPct}:
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step="0.5"
                    value={exp.taxTipPct}
                    onChange={(e) => onChange({ ...input, expenses: input.expenses.map((x) => x.id === exp.id ? { ...x, taxTipPct: Math.max(0, Number(e.target.value) || 0) } : x) })}
                    className="w-14 rounded border border-slate-300 bg-transparent px-1 py-0.5 tabular-nums text-slate-900 dark:border-slate-700 dark:text-white"
                  />
                </label>
                <label className="inline-flex items-center gap-1">
                  <input
                    type="checkbox"
                    id={`${idPrefix}-mp-${exp.id}`}
                    checked={exp.multiPayerMode}
                    onChange={(e) => onChange({ ...input, expenses: input.expenses.map((x) => x.id === exp.id ? { ...x, multiPayerMode: e.target.checked } : x) })}
                  />
                  {c.labels.multiPayer}
                </label>
              </div>

              {exp.multiPayerMode && (
                <div className="flex flex-wrap gap-2 rounded bg-slate-50 p-1.5 dark:bg-slate-800/50">
                  {input.travelers.map((t) => (
                    <label key={t.id} className="inline-flex items-center gap-1 text-[11px]">
                      <span>{t.name}:</span>
                      <input
                        type="number"
                        min={0}
                        value={exp.multiPayers[t.id] ?? 0}
                        onChange={(e) => onChange({
                          ...input,
                          expenses: input.expenses.map((x) => x.id === exp.id ? { ...x, multiPayers: { ...x.multiPayers, [t.id]: Math.max(0, Number(e.target.value) || 0) } } : x),
                        })}
                        className="w-16 rounded border border-slate-300 bg-white px-1 py-0.5 tabular-nums dark:border-slate-600 dark:bg-slate-900"
                      />
                    </label>
                  ))}
                </div>
              )}

              {(exp.splitRule === "shares" || exp.splitRule === "exact" || exp.splitRule === "percent" || exp.splitRule === "exclude") && (
                <div className="flex flex-wrap gap-2 rounded bg-sky-50/60 p-1.5 dark:bg-sky-900/20">
                  {input.travelers.map((t) => {
                    if (exp.splitRule === "exclude") {
                      const excluded = exp.excludedIds.includes(t.id);
                      return (
                        <label key={t.id} className="inline-flex items-center gap-1 text-[11px]">
                          <input
                            type="checkbox"
                            checked={!excluded}
                            onChange={() => onChange({
                              ...input,
                              expenses: input.expenses.map((x) => x.id === exp.id
                                ? { ...x, excludedIds: excluded ? x.excludedIds.filter((i) => i !== t.id) : [...x.excludedIds, t.id] }
                                : x),
                            })}
                          />
                          {t.name}
                        </label>
                      );
                    }
                    const fieldKey = exp.splitRule === "shares" ? "sharesById" : exp.splitRule === "exact" ? "exactById" : "pctById";
                    const curVal = exp[fieldKey][t.id] ?? (exp.splitRule === "shares" ? t.defaultShares : 0);
                    return (
                      <label key={t.id} className="inline-flex items-center gap-1 text-[11px]">
                        <span>{t.name}:</span>
                        <input
                          type="number"
                          min={0}
                          step={exp.splitRule === "shares" ? 0.5 : 1}
                          value={curVal}
                          onChange={(e) => onChange({
                            ...input,
                            expenses: input.expenses.map((x) => x.id === exp.id
                              ? { ...x, [fieldKey]: { ...x[fieldKey], [t.id]: Math.max(0, Number(e.target.value) || 0) } }
                              : x),
                          })}
                          className="w-16 rounded border border-slate-300 bg-white px-1 py-0.5 tabular-nums dark:border-slate-600 dark:bg-slate-900"
                        />
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Recorded Repayments */}
      <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/60 p-3 dark:border-slate-800 dark:bg-slate-900/40">
        <div className="flex items-center justify-between">
          <span className="font-semibold text-slate-800 dark:text-slate-100">{c.labels.repaymentsHeading}</span>
          <button
            type="button"
            onClick={addRepayment}
            className="rounded-md bg-slate-700 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-slate-800"
          >
            + {c.labels.addRepayment}
          </button>
        </div>
        {input.repayments.map((rep) => (
          <div key={rep.id} className="flex flex-wrap items-center gap-2 rounded border border-slate-200 bg-white p-1.5 dark:border-slate-700 dark:bg-slate-900">
            <select value={rep.fromId} onChange={(e) => onChange({ ...input, repayments: input.repayments.map((x) => x.id === rep.id ? { ...x, fromId: e.target.value } : x) })} className="rounded border border-slate-300 bg-white px-1.5 py-1 dark:border-slate-700 dark:bg-slate-900">
              {input.travelers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
            <span>→</span>
            <select value={rep.toId} onChange={(e) => onChange({ ...input, repayments: input.repayments.map((x) => x.id === rep.id ? { ...x, toId: e.target.value } : x) })} className="rounded border border-slate-300 bg-white px-1.5 py-1 dark:border-slate-700 dark:bg-slate-900">
              {input.travelers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
            <input type="number" min={0} step="0.01" value={rep.amount} onChange={(e) => onChange({ ...input, repayments: input.repayments.map((x) => x.id === rep.id ? { ...x, amount: Math.max(0, Number(e.target.value) || 0) } : x) })} className="w-20 rounded border border-slate-300 bg-transparent px-2 py-1 tabular-nums dark:border-slate-700" />
            <button type="button" onClick={() => onChange({ ...input, repayments: input.repayments.filter((x) => x.id !== rep.id) })} className="text-rose-600">×</button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TripSettlerEnhanced({ locale }: { locale: LocaleCode }) {
  const c = getExpansionPhase10Bundle(locale).tripSettler;
  const [compareMode, setCompareMode] = useState(false);
  const [scenarioA, setScenarioA] = useState<TripSettlerInput>(() => createDefaultTripScenarioA());
  const [scenarioB, setScenarioB] = useState<TripSettlerInput>(() => createDefaultTripScenarioB());
  const [dA, setDA] = useState<TripSettlerInput>(scenarioA);
  const [dB, setDB] = useState<TripSettlerInput>(scenarioB);

  useEffect(() => {
    const id = setTimeout(() => setDA(scenarioA), 100);
    return () => clearTimeout(id);
  }, [scenarioA]);

  useEffect(() => {
    const id = setTimeout(() => setDB(scenarioB), 100);
    return () => clearTimeout(id);
  }, [scenarioB]);

  const resA = useMemo(() => calculateTripSettlement(dA), [dA]);
  const resB = useMemo(() => calculateTripSettlement(dB), [dB]);
  const fmtCur = (v: number) => formatMoney(v, dA.baseCurrency, locale);

  const deltaRows = useMemo<DeltaRow[]>(() => {
    const mk = (key: string, label: string, a: number, b: number, isMoney = true): DeltaRow => {
      const fmt = (n: number) => isMoney ? formatMoney(n, dA.baseCurrency, locale) : String(Math.round(n));
      return {
        key,
        label,
        displayA: fmt(a),
        displayB: fmt(b),
        valueA: a,
        valueB: b,
        formatDelta: (diff) => `${diff > 0 ? "+" : ""}${fmt(diff)}`,
        betterWhen: "lower",
      };
    };
    return [
      mk("total", c.outputs.totalTripCost, resA.totalTripCost, resB.totalTripCost),
      mk("avg", c.outputs.avgPerPerson, resA.averagePerPerson, resB.averagePerPerson),
      mk("daily", c.outputs.dailyAvgPerPerson, resA.dailyAveragePerPerson, resB.dailyAveragePerPerson),
      mk("transfers", c.outputs.transferCount, resA.transferCount, resB.transferCount, false),
    ];
  }, [resA, resB, c, dA.baseCurrency, locale]);

  const donutSegments = useMemo(
    () =>
      EXPENSE_CATEGORY_IDS.map((cat, idx) => ({
        label: c.categories[cat],
        value: resA.categoryTotals[cat],
        displayValue: fmtCur(resA.categoryTotals[cat]),
        color: CAT_COLORS[idx % CAT_COLORS.length],
      })).filter((s) => s.value > 0),
    [resA.categoryTotals, c, dA.baseCurrency, locale]
  );

  const buildCsvRows = (): CsvCell[][] => {
    const rows: CsvCell[][] = [
      [c.csv.sectionMeta, dA.tripName, dA.baseCurrency, c.settlementModes[dA.settlementMode]],
      [],
      [c.csv.sectionSummary, c.csv.colField, c.csv.colValueA, c.csv.colValueB, c.csv.colDelta],
      ["", c.outputs.totalTripCost, csvNum(resA.totalTripCost), csvNum(resB.totalTripCost), csvNum(resB.totalTripCost - resA.totalTripCost)],
      ["", c.outputs.avgPerPerson, csvNum(resA.averagePerPerson), csvNum(resB.averagePerPerson), csvNum(resB.averagePerPerson - resA.averagePerPerson)],
      ["", c.outputs.transferCount, resA.transferCount, resB.transferCount, resB.transferCount - resA.transferCount],
      [],
      [c.csv.sectionBalances, c.outputs.colTraveler, c.outputs.colPaid, c.outputs.colShare, c.outputs.colNet],
      ...resA.balances.map((b) => ["", b.name, csvNum(b.paid), csvNum(b.share), csvNum(b.netBalance)]),
      [],
      [c.csv.sectionTransfers, c.csv.colFrom, c.csv.colTo, c.csv.colAmount],
      ...resA.activeTransfers.map((tr) => ["", tr.fromName, tr.toName, csvNum(tr.amount)]),
      [],
      [c.csv.sectionCategories, c.labels.category, c.csv.colValueA, c.csv.colValueB, c.csv.colDelta],
      ...EXPENSE_CATEGORY_IDS.map((cat) => [
        "", c.categories[cat], csvNum(resA.categoryTotals[cat]), csvNum(resB.categoryTotals[cat]),
        csvNum(resB.categoryTotals[cat] - resA.categoryTotals[cat]),
      ]),
      [],
      [c.csv.sectionExpenses, c.labels.description, c.labels.category, c.labels.amount, c.labels.currency, c.labels.taxTipPct],
      ...dA.expenses.map((e) => ["", e.description, c.categories[e.category], csvNum(e.amount), e.currency, csvNum(e.taxTipPct)]),
    ];
    return rows;
  };

  return (
    <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0d1926] sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs dark:border-slate-700 dark:bg-slate-800/70">
          <button type="button" onClick={() => setCompareMode(false)} className={`rounded-md px-3 py-1 font-semibold ${!compareMode ? "bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white" : "text-slate-600 dark:text-slate-300"}`}>
            {c.labels.singleMode}
          </button>
          <button type="button" onClick={() => setCompareMode(true)} className={`rounded-md px-3 py-1 font-semibold ${compareMode ? "bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white" : "text-slate-600 dark:text-slate-300"}`}>
            {c.labels.compareMode}
          </button>
        </div>
        <CsvExportButton label={c.shared.exportCsv} slug="group-trip-expense-debt-settler-calculator" getRows={buildCsvRows} />
      </div>

      {resA.errors.length > 0 && (
        <div role="alert" className="rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-xs text-rose-800 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-200">
          {resA.errors.map((e) => c.errors[e as keyof typeof c.errors] ?? e).join(" ")}
        </div>
      )}

      {(resA.warnings.unincludedTravelers.length > 0 || resA.warnings.normalizedExpenses.length > 0 || resA.warnings.exactMismatchExpenses.length > 0 || resA.warnings.zeroAmountExpenses.length > 0 || resA.warnings.missingRateExpenses.length > 0) && (
        <div className="space-y-1 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200">
          {resA.warnings.unincludedTravelers.length > 0 && <div>{c.warnings.unincluded} {resA.warnings.unincludedTravelers.join(", ")}</div>}
          {resA.warnings.normalizedExpenses.length > 0 && <div>{c.warnings.normalized} {resA.warnings.normalizedExpenses.join(", ")}</div>}
          {resA.warnings.exactMismatchExpenses.length > 0 && <div>{c.warnings.exactMismatch} {resA.warnings.exactMismatchExpenses.join(", ")}</div>}
          {resA.warnings.zeroAmountExpenses.length > 0 && <div>{c.warnings.zeroAmount} {resA.warnings.zeroAmountExpenses.join(", ")}</div>}
          {resA.warnings.missingRateExpenses.length > 0 && <div>{c.warnings.missingRate} {resA.warnings.missingRateExpenses.join(", ")}</div>}
        </div>
      )}

      {!compareMode ? (
        <TripScenarioEditor input={scenarioA} onChange={setScenarioA} locale={locale} idPrefix="tr-a" />
      ) : (
        <ScenarioCompare
          title={c.labels.compareMode}
          labelA={c.shared.scenarioA}
          labelB={c.shared.scenarioB}
          copyAToBLabel={c.shared.copyAToB}
          resetLabel={c.shared.reset}
          onCopyAToB={() => setScenarioB(cloneTrip(scenarioA))}
          onReset={() => { setScenarioA(createDefaultTripScenarioA()); setScenarioB(createDefaultTripScenarioB()); }}
          panelA={<TripScenarioEditor input={scenarioA} onChange={setScenarioA} locale={locale} idPrefix="tr-a" />}
          panelB={<TripScenarioEditor input={scenarioB} onChange={setScenarioB} locale={locale} idPrefix="tr-b" />}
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

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <div className="rounded-xl border border-sky-400/50 bg-sky-50/70 p-3 dark:bg-sky-500/10">
          <div className="text-[11px] font-medium text-sky-800 dark:text-sky-300">{c.outputs.totalTripCost}</div>
          <bdi dir="ltr" className="text-lg font-extrabold text-slate-950 tabular-nums dark:text-white">{fmtCur(resA.totalTripCost)}</bdi>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#08111a]/70">
          <div className="text-[11px] text-slate-500">{c.outputs.avgPerPerson}</div>
          <bdi dir="ltr" className="text-base font-bold text-slate-900 tabular-nums dark:text-white">{fmtCur(resA.averagePerPerson)}</bdi>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#08111a]/70">
          <div className="text-[11px] text-slate-500">{c.outputs.dailyAvgPerPerson}</div>
          <bdi dir="ltr" className="text-base font-bold text-slate-900 tabular-nums dark:text-white">{fmtCur(resA.dailyAveragePerPerson)}</bdi>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#08111a]/70">
          <div className="text-[11px] text-slate-500">{c.outputs.transferCount}</div>
          <bdi dir="ltr" className="text-base font-bold text-slate-900 tabular-nums dark:text-white">{resA.transferCount}</bdi>
        </div>
        <div className="rounded-xl border border-emerald-300/60 bg-emerald-50/70 p-3 dark:border-emerald-500/30 dark:bg-emerald-500/10">
          <div className="text-[11px] text-emerald-800 dark:text-emerald-300">{c.outputs.balanceCheck}</div>
          <bdi dir="ltr" className="text-base font-bold text-emerald-900 tabular-nums dark:text-emerald-200">{fmtCur(resA.balanceSum)}</bdi>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <LiveBarChart
          title={c.charts.paidVsShareTitle}
          ariaLabel={c.charts.paidVsShareAria}
          items={resA.balances.map((b) => ({ label: b.name, valueA: b.paid, valueB: b.share }))}
          labelA={c.charts.paidLabel}
          labelB={c.charts.shareLabel}
          yFormat={fmtCur}
          emptyLabel={c.charts.emptyChart}
        />
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
          <h4 className="mb-3 text-xs font-semibold text-slate-800 dark:text-slate-100">{c.charts.categoryTitle}</h4>
          <DonutChart
            ariaLabel={c.charts.categoryAria}
            centerLabel={c.outputs.totalTripCost}
            centerValue={fmtCur(resA.totalTripCost)}
            segments={donutSegments}
          />
        </div>
      </div>

      {/* Settlement Flow */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100">{c.outputs.transfersTitle} ({c.settlementModes[dA.settlementMode]})</h4>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">{c.settlementNote}</span>
        </div>
        {resA.activeTransfers.length === 0 ? (
          <p className="text-xs text-emerald-700 dark:text-emerald-300">{c.outputs.noTransfers}</p>
        ) : (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3" aria-label={c.charts.flowAria}>
            {resA.activeTransfers.map((tr, i) => (
              <div key={`${tr.fromId}-${tr.toId}-${i}`} className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900">
                <span className="font-semibold text-rose-700 dark:text-rose-300">{tr.fromName}</span>
                <span className="text-[11px] text-slate-500">→ {c.outputs.pays} →</span>
                <span className="font-semibold text-emerald-700 dark:text-emerald-300">{tr.toName}</span>
                <bdi dir="ltr" className="rounded bg-sky-100 px-2 py-0.5 font-bold tabular-nums text-sky-900 dark:bg-sky-500/20 dark:text-sky-200">
                  {fmtCur(tr.amount)}
                </bdi>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Balances Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
        <div className="border-b border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-800 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-100">
          {c.outputs.balancesTitle}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-start text-xs">
            <thead className="bg-slate-50/70 text-[11px] text-slate-600 dark:bg-slate-900/30 dark:text-slate-400">
              <tr>
                <th className="px-3 py-2 text-start">{c.outputs.colTraveler}</th>
                <th className="px-3 py-2 text-end">{c.outputs.colPaid}</th>
                <th className="px-3 py-2 text-end">{c.outputs.colShare}</th>
                <th className="px-3 py-2 text-end">{c.outputs.colRepaid}</th>
                <th className="px-3 py-2 text-end">{c.outputs.colNet}</th>
                <th className="px-3 py-2 text-center">{c.outputs.colStatus}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {resA.balances.map((b) => {
                const netColor = b.netBalance > 0.005 ? "text-emerald-700 dark:text-emerald-300" : b.netBalance < -0.005 ? "text-rose-700 dark:text-rose-300" : "text-slate-500";
                const status = b.netBalance > 0.005 ? c.outputs.owedStatus : b.netBalance < -0.005 ? c.outputs.owesStatus : c.outputs.settledStatus;
                return (
                  <tr key={b.id}>
                    <td className="px-3 py-2 font-semibold text-slate-900 dark:text-white">{b.name}</td>
                    <td className="px-3 py-2 text-end tabular-nums"><bdi dir="ltr">{fmtCur(b.paid)}</bdi></td>
                    <td className="px-3 py-2 text-end tabular-nums"><bdi dir="ltr">{fmtCur(b.share)}</bdi></td>
                    <td className="px-3 py-2 text-end tabular-nums"><bdi dir="ltr">{fmtCur(b.repaymentsOut - b.repaymentsIn)}</bdi></td>
                    <td className={`px-3 py-2 text-end font-bold tabular-nums ${netColor}`}><bdi dir="ltr">{b.netBalance > 0 ? "+" : ""}{fmtCur(b.netBalance)}</bdi></td>
                    <td className={`px-3 py-2 text-center text-[11px] font-semibold ${netColor}`}>{status}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <p className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] text-slate-600 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-400">
        {c.disclaimerNote}
      </p>
    </section>
  );
}
