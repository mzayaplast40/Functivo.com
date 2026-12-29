"use client";

import React, { useEffect, useMemo, useState } from "react";
import { LOCALES, type LocaleCode } from "@/i18n/translations";
import { getViralBundle } from "@/i18n/viral";
import { getViralPhase2Bundle } from "@/i18n/viral/phase2";
import { FX_CURRENCY_EVENT, FX_CURRENCY_STORAGE_KEY } from "@/i18n/world-currencies";
import {
  computeTipAndSplit,
  fromCents,
  QUICK_TIP_CHIPS,
  TIP_ETIQUETTE_KEYS,
  type TipBaseMode,
  type TipBillItem,
  type TipChargeInputMode,
  type TipPersonBreakdown,
  type TipRoundingMode,
  type TipSharePerson,
  type TipSplitMode,
} from "@/lib/viral/tipMath";
import { CalculatorShell } from "@/components/viral/CalculatorShell";
import { NumberField } from "@/components/viral/NumberField";
import { ResultCard } from "@/components/viral/ResultCard";
import { SegmentedControl } from "@/components/viral/SegmentedControl";
import { SimpleChart } from "@/components/viral/SimpleChart";
import { DataTable, type DataTableColumn } from "@/components/viral/DataTable";
import { ShareButton } from "@/components/viral/ShareButton";

interface TipHistoryEntry {
  id: string;
  label: string;
  totalText: string;
  perPersonText: string;
}

const TIP_HISTORY_KEY = "fx-viral-tip-history-v1";

interface TipBillSplitterEnhancedProps {
  locale: LocaleCode;
}

export function TipBillSplitterEnhanced({ locale }: TipBillSplitterEnhancedProps) {
  const shared = getViralBundle(locale).shared;
  const badge = getViralBundle(locale).section.badgeEnhanced;
  const t = getViralPhase2Bundle(locale).tip;
  const meta = LOCALES[locale];
  const intlTag = meta.intlTag;

  const [currency, setCurrency] = useState<string>(meta.defaultCurrency);
  const [subtotal, setSubtotal] = useState<string>("100");
  const [taxMode, setTaxMode] = useState<TipChargeInputMode>("pct");
  const [taxValue, setTaxValue] = useState<string>("0");
  const [serviceMode, setServiceMode] = useState<TipChargeInputMode>("pct");
  const [serviceValue, setServiceValue] = useState<string>("0");
  const [tipPct, setTipPct] = useState<string>("20");
  const [tipBase, setTipBase] = useState<TipBaseMode>("beforeTax");
  const [splitMode, setSplitMode] = useState<TipSplitMode>("equal");
  const [peopleCount, setPeopleCount] = useState<string>("3");
  const [rounding, setRounding] = useState<TipRoundingMode>("none");
  const [sharePeople, setSharePeople] = useState<TipSharePerson[]>([
    { id: "p1", name: "Alex", weight: 1 },
    { id: "p2", name: "Sam", weight: 1 },
    { id: "p3", name: "Maya", weight: 1 },
  ]);
  const [items, setItems] = useState<TipBillItem[]>([
    { id: "i1", name: "Main 1", price: 32, personIds: ["p1"] },
    { id: "i2", name: "Main 2", price: 28, personIds: ["p2"] },
    { id: "i3", name: "Shared Plate", price: 40, personIds: ["p1", "p2", "p3"] },
  ]);
  const [copied, setCopied] = useState<boolean>(false);
  const [history, setHistory] = useState<TipHistoryEntry[]>([]);

  useEffect(() => {
    try {
      const storedCur = localStorage.getItem(FX_CURRENCY_STORAGE_KEY);
      if (storedCur) setCurrency(storedCur);
      const saved = JSON.parse(localStorage.getItem(TIP_HISTORY_KEY) || "[]");
      if (Array.isArray(saved)) setHistory(saved.slice(0, 5));
    } catch {
      // ignore storage errors
    }
    const onCurChange = (ev: Event) => {
      const custom = ev as CustomEvent<string | null>;
      setCurrency(custom.detail || meta.defaultCurrency);
    };
    window.addEventListener(FX_CURRENCY_EVENT, onCurChange);
    return () => window.removeEventListener(FX_CURRENCY_EVENT, onCurChange);
  }, [meta.defaultCurrency]);

  const curFmt = useMemo(() => {
    try {
      return new Intl.NumberFormat(intlTag, {
        style: "currency",
        currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    } catch {
      return new Intl.NumberFormat(intlTag, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
  }, [intlTag, currency]);

  const pctFmt = useMemo(
    () => new Intl.NumberFormat(intlTag, { maximumFractionDigits: 2 }),
    [intlTag]
  );

  const result = useMemo(
    () =>
      computeTipAndSplit({
        subtotal: Number(subtotal),
        taxMode,
        taxValue: Number(taxValue || 0),
        serviceMode,
        serviceValue: Number(serviceValue || 0),
        tipPct: Number(tipPct || 0),
        tipBase,
        splitMode,
        peopleCount: Number(peopleCount || 0),
        sharePeople,
        items,
        rounding,
      }),
    [subtotal, taxMode, taxValue, serviceMode, serviceValue, tipPct, tipBase, splitMode, peopleCount, sharePeople, items, rounding]
  );

  // Save last 5 bills in localStorage
  useEffect(() => {
    if (result.valid === false) return;
    const timer = window.setTimeout(() => {
      const totalText = curFmt.format(fromCents(result.finalGrandTotalCents));
      const firstShare = result.people[0]
        ? curFmt.format(fromCents(result.people[0].finalTotalCents))
        : totalText;
      const id = `${result.subtotalCents}-${result.nominalTipPct}-${result.people.length}-${rounding}`;
      const entry: TipHistoryEntry = {
        id,
        label: `${t.splitModes[splitMode]} · ${result.people.length} · ${pctFmt.format(result.effectiveTipPct)}%`,
        totalText,
        perPersonText: firstShare,
      };
      setHistory((prev) => {
        if (prev[0]?.id === id) return prev;
        const next = [entry, ...prev.filter((h) => h.id !== id)].slice(0, 5);
        try {
          localStorage.setItem(TIP_HISTORY_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
    }, 700);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result, splitMode]);

  const handleCopySummary = async () => {
    if (result.valid === false) return;
    const lines = result.people.map(
      (p) => `${p.name} ${t.owesText} ${curFmt.format(fromCents(p.finalTotalCents))}`
    );
    const summary = `${t.grandTotalLabel}: ${curFmt.format(fromCents(result.finalGrandTotalCents))} (${t.effectiveTipLabel}: ${pctFmt.format(result.effectiveTipPct)}%)\n${lines.join("\n")}`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const handleReset = () => {
    setSubtotal("100");
    setTaxMode("pct");
    setTaxValue("0");
    setServiceMode("pct");
    setServiceValue("0");
    setTipPct("20");
    setTipBase("beforeTax");
    setSplitMode("equal");
    setPeopleCount("3");
    setRounding("none");
  };

  const addPerson = () => {
    const id = `p-${Date.now()}`;
    setSharePeople((prev) => [...prev, { id, name: `#${prev.length + 1}`, weight: 1 }]);
  };

  const removePerson = (id: string) => {
    setSharePeople((prev) => (prev.length <= 1 ? prev : prev.filter((p) => p.id !== id)));
    setItems((prev) => prev.map((it) => ({ ...it, personIds: it.personIds.filter((pid) => pid !== id) })));
  };

  const addItem = () => {
    const id = `i-${Date.now()}`;
    setItems((prev) => [
      ...prev,
      { id, name: `Item ${prev.length + 1}`, price: 15, personIds: sharePeople.map((p) => p.id) },
    ]);
  };

  const toggleItemPerson = (itemId: string, personId: string) => {
    setItems((prev) =>
      prev.map((it) => {
        if (it.id !== itemId) return it;
        const exists = it.personIds.includes(personId);
        const nextIds = exists ? it.personIds.filter((p) => p !== personId) : [...it.personIds, personId];
        return { ...it, personIds: nextIds };
      })
    );
  };

  const columns = useMemo<DataTableColumn<TipPersonBreakdown>[]>(
    () => [
      {
        key: "name",
        header: t.colPerson,
        sortValue: (r) => r.name,
        csvValue: (r) => r.name,
        render: (r) => <span className="font-semibold">{r.name}</span>,
      },
      {
        key: "subtotal",
        header: t.colSubtotal,
        align: "end",
        sortValue: (r) => r.subtotalCents,
        csvValue: (r) => fromCents(r.subtotalCents).toFixed(2),
        render: (r) => <bdi dir="ltr">{curFmt.format(fromCents(r.subtotalCents))}</bdi>,
      },
      {
        key: "taxSvc",
        header: t.colTaxService,
        align: "end",
        sortValue: (r) => r.taxCents + r.serviceCents,
        csvValue: (r) => fromCents(r.taxCents + r.serviceCents).toFixed(2),
        render: (r) => <bdi dir="ltr">{curFmt.format(fromCents(r.taxCents + r.serviceCents))}</bdi>,
      },
      {
        key: "tip",
        header: t.colTip,
        align: "end",
        sortValue: (r) => r.tipCents,
        csvValue: (r) => fromCents(r.tipCents).toFixed(2),
        render: (r) => <bdi dir="ltr">{curFmt.format(fromCents(r.tipCents))}</bdi>,
      },
      {
        key: "total",
        header: t.colTotal,
        align: "end",
        sortValue: (r) => r.finalTotalCents,
        csvValue: (r) => fromCents(r.finalTotalCents).toFixed(2),
        render: (r) => (
          <bdi dir="ltr" className="font-bold text-amber-700 dark:text-amber-300">
            {curFmt.format(fromCents(r.finalTotalCents))}
          </bdi>
        ),
      },
    ],
    [t, curFmt]
  );

  return (
    <CalculatorShell
      dir={meta.dir}
      badge={badge}
      title={t.title}
      subtitle={t.subtitle}
      actions={
        <>
          <button
            type="button"
            onClick={handleCopySummary}
            disabled={result.valid === false}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 disabled:opacity-50 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
          >
            {copied ? shared.copied : shared.copy}
          </button>
          <ShareButton
            label={shared.share}
            copiedLabel={shared.copied}
            shareTitle={t.title}
          />
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-rose-500 hover:text-rose-600 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-rose-400 dark:hover:text-rose-300"
          >
            {shared.reset}
          </button>
        </>
      }
      inputsPanel={
        <div className="space-y-4">
          <SegmentedControl<TipSplitMode>
            compact
            ariaLabel={t.splitModeLabel}
            value={splitMode}
            onChange={setSplitMode}
            options={[
              { value: "equal", label: t.splitModes.equal },
              { value: "shares", label: t.splitModes.shares },
              { value: "items", label: t.splitModes.items },
            ]}
          />

          {splitMode !== "items" && (
            <NumberField
              id="tip-subtotal"
              label={t.subtotalLabel}
              value={subtotal}
              onChange={setSubtotal}
              min={0}
              prefix={currency}
            />
          )}

          {/* Tax & Service */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <SegmentedControl<TipChargeInputMode>
                compact
                ariaLabel={t.taxLabel}
                value={taxMode}
                onChange={setTaxMode}
                options={[
                  { value: "pct", label: `${t.taxLabel} ${t.modePct}` },
                  { value: "amount", label: t.modeAmount },
                ]}
              />
              <NumberField
                id="tip-tax"
                label={t.taxLabel}
                value={taxValue}
                onChange={setTaxValue}
                min={0}
                suffix={taxMode === "pct" ? "%" : currency}
              />
            </div>
            <div className="space-y-1.5">
              <SegmentedControl<TipChargeInputMode>
                compact
                ariaLabel={t.serviceLabel}
                value={serviceMode}
                onChange={setServiceMode}
                options={[
                  { value: "pct", label: `${t.serviceLabel} ${t.modePct}` },
                  { value: "amount", label: t.modeAmount },
                ]}
              />
              <NumberField
                id="tip-service"
                label={t.serviceLabel}
                value={serviceValue}
                onChange={setServiceValue}
                min={0}
                suffix={serviceMode === "pct" ? "%" : currency}
              />
            </div>
          </div>

          {/* Tip % & Quick Chips */}
          <div className="space-y-2">
            <NumberField
              id="tip-pct"
              label={t.tipPctLabel}
              value={tipPct}
              onChange={setTipPct}
              min={0}
              suffix="%"
            />
            <div className="flex flex-wrap gap-1.5">
              {QUICK_TIP_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setTipPct(String(chip))}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                    Number(tipPct) === chip
                      ? "border-amber-500 bg-amber-500 text-slate-950"
                      : "border-slate-300 bg-white text-slate-700 hover:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
                  }`}
                >
                  <bdi dir="ltr">{chip}%</bdi>
                </button>
              ))}
            </div>
          </div>

          {/* Tip Base & Rounding */}
          <div className="space-y-2">
            <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
              {t.tipBaseLabel}
            </div>
            <SegmentedControl<TipBaseMode>
              compact
              ariaLabel={t.tipBaseLabel}
              value={tipBase}
              onChange={setTipBase}
              options={[
                { value: "beforeTax", label: t.beforeTax },
                { value: "afterTax", label: t.afterTax },
              ]}
            />
          </div>

          <div className="space-y-2">
            <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
              {t.roundingLabel}
            </div>
            <SegmentedControl<TipRoundingMode>
              compact
              ariaLabel={t.roundingLabel}
              value={rounding}
              onChange={setRounding}
              options={[
                { value: "none", label: t.roundingModes.none },
                { value: "totalUp", label: t.roundingModes.totalUp },
                { value: "eachUp", label: t.roundingModes.eachUp },
                { value: "eachNearest", label: t.roundingModes.eachNearest },
              ]}
            />
          </div>

          {/* People / Shares / Items */}
          {splitMode === "equal" && (
            <NumberField
              id="tip-people"
              label={t.peopleLabel}
              value={peopleCount}
              onChange={setPeopleCount}
              min={1}
              max={200}
              step="1"
            />
          )}

          {(splitMode === "shares" || splitMode === "items") && (
            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#08111a]/75">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  {t.peopleLabel}
                </span>
                <button
                  type="button"
                  onClick={addPerson}
                  className="rounded-md bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-800 hover:bg-amber-500/25 dark:text-amber-300"
                >
                  + {t.addPerson}
                </button>
              </div>
              {sharePeople.map((p) => (
                <div key={p.id} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={p.name}
                    placeholder={t.personNamePlaceholder}
                    onChange={(e) =>
                      setSharePeople((prev) =>
                        prev.map((x) => (x.id === p.id ? { ...x, name: e.target.value } : x))
                      )
                    }
                    className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
                  />
                  {splitMode === "shares" && (
                    <input
                      type="number"
                      dir="ltr"
                      min="0.1"
                      step="0.5"
                      value={p.weight}
                      aria-label={t.weightLabel}
                      onChange={(e) =>
                        setSharePeople((prev) =>
                          prev.map((x) =>
                            x.id === p.id ? { ...x, weight: Number(e.target.value) } : x
                          )
                        )
                      }
                      className="w-20 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs font-semibold tabular-nums dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => removePerson(p.id)}
                    aria-label={t.removePerson}
                    className="rounded-lg px-2 py-1 text-xs font-bold text-rose-500 hover:bg-rose-500/10"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}

          {splitMode === "items" && (
            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#08111a]/75">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  {t.splitModes.items}
                </span>
                <button
                  type="button"
                  onClick={addItem}
                  className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-500/25 dark:text-emerald-300"
                >
                  + {t.addItem}
                </button>
              </div>
              {items.map((item) => (
                <div
                  key={item.id}
                  className="space-y-2 rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-700 dark:bg-[#0d1924]"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={item.name}
                      placeholder={t.itemNamePlaceholder}
                      onChange={(e) =>
                        setItems((prev) =>
                          prev.map((x) => (x.id === item.id ? { ...x, name: e.target.value } : x))
                        )
                      }
                      className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-slate-50 px-2 py-1 text-xs dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
                    />
                    <input
                      type="number"
                      dir="ltr"
                      min="0"
                      step="0.01"
                      value={item.price}
                      aria-label={t.itemPriceLabel}
                      onChange={(e) =>
                        setItems((prev) =>
                          prev.map((x) =>
                            x.id === item.id ? { ...x, price: Number(e.target.value) } : x
                          )
                        )
                      }
                      className="w-24 rounded-lg border border-slate-300 bg-slate-50 px-2 py-1 text-xs font-semibold tabular-nums dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() => setItems((prev) => prev.filter((x) => x.id !== item.id))}
                      aria-label={t.removePerson}
                      className="px-1.5 text-xs font-bold text-rose-500"
                    >
                      ×
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] text-slate-500 dark:text-slate-400">
                      {t.sharedByLabel}:
                    </span>
                    {sharePeople.map((p) => {
                      const active = item.personIds.includes(p.id);
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => toggleItemPerson(item.id, p.id)}
                          className={`rounded-md px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                            active
                              ? "bg-amber-500 text-slate-950"
                              : "bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                          }`}
                        >
                          {p.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      }
      resultsPanel={
        result.valid === false ? (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm font-medium text-rose-700 dark:text-rose-300">
            {t.errors[result.error]}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <ResultCard
                highlight
                label={t.grandTotalLabel}
                value={curFmt.format(fromCents(result.finalGrandTotalCents))}
                subtext={`${t.exactTotalLabel}: ${curFmt.format(fromCents(result.exactGrandTotalCents))}`}
              />
              <ResultCard
                tone="emerald"
                label={t.tipAmountLabel}
                value={curFmt.format(fromCents(result.exactTipCents))}
                subtext={`${t.effectiveTipLabel}: ${pctFmt.format(result.effectiveTipPct)}%`}
              />
            </div>

            <div className="grid gap-2.5 sm:grid-cols-3">
              <ResultCard
                label={t.subtotalLabel}
                value={curFmt.format(fromCents(result.subtotalCents))}
              />
              <ResultCard
                label={t.roundingAdjLabel}
                value={`${result.roundingAdjustmentCents >= 0 ? "+" : ""}${curFmt.format(fromCents(result.roundingAdjustmentCents))}`}
              />
              <ResultCard
                tone="sky"
                label={t.roundingKittyLabel}
                value={curFmt.format(fromCents(result.roundingKittyCents))}
              />
            </div>

            <SimpleChart
              ariaLabel={t.title}
              segments={[
                {
                  label: t.colSubtotal,
                  value: result.subtotalCents,
                  displayValue: curFmt.format(fromCents(result.subtotalCents)),
                  color: "#0ea5e9",
                },
                {
                  label: t.colTaxService,
                  value: result.taxCents + result.serviceCents,
                  displayValue: curFmt.format(fromCents(result.taxCents + result.serviceCents)),
                  color: "#f59e0b",
                },
                {
                  label: t.colTip,
                  value: Math.max(0, result.exactTipCents + result.roundingAdjustmentCents),
                  displayValue: curFmt.format(
                    fromCents(Math.max(0, result.exactTipCents + result.roundingAdjustmentCents))
                  ),
                  color: "#10b981",
                },
              ]}
            />

            <DataTable
              caption={t.perPersonHeading}
              columns={columns}
              rows={result.people}
              rowKey={(r) => r.id}
              exportLabel={shared.exportCsv}
              exportFilename="bill-split.csv"
            />

            {/* Mental Math Hint */}
            <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 p-3.5 text-xs">
              <div className="font-bold text-amber-800 dark:text-amber-300">
                {t.mentalMathTitle}
              </div>
              <p className="mt-1 text-slate-700 dark:text-slate-200">{t.mentalMathBody}</p>
            </div>

            <p className="text-[11px] text-slate-500 dark:text-slate-400">{t.disclaimer}</p>
          </div>
        )
      }
      footerSlot={
        <div className="space-y-5">
          {/* Etiquette Guide */}
          <div className="space-y-2.5">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {t.etiquetteTitle}
            </h3>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {TIP_ETIQUETTE_KEYS.map((key) => (
                <div
                  key={key}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs dark:border-slate-800 dark:bg-[#08111a]/75"
                >
                  <div className="font-bold text-amber-700 dark:text-amber-300">
                    {t.etiquette[key].region}
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                    {t.etiquette[key].guide}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Last 5 Bills History */}
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {t.historyTitle}
            </h3>
            {history.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">{t.noHistory}</p>
            ) : (
              <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {history.map((h) => (
                  <li
                    key={h.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs dark:border-slate-800 dark:bg-[#08111a]/75"
                  >
                    <span className="truncate text-slate-600 dark:text-slate-300">{h.label}</span>
                    <bdi dir="ltr" className="shrink-0 font-bold text-amber-700 tabular-nums dark:text-amber-300">
                      {h.totalText}
                    </bdi>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      }
    />
  );
}
