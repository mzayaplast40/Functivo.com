"use client";

import React, { useEffect, useMemo, useState } from "react";
import { LOCALES, type LocaleCode } from "@/i18n/translations";
import { getViralBundle } from "@/i18n/viral";
import { FX_CURRENCY_EVENT, FX_CURRENCY_STORAGE_KEY } from "@/i18n/world-currencies";
import {
  computePercentMode,
  QUICK_PERCENT_CHIPS,
  roundDecimal,
  safeParseNumber,
  type PercentMode,
  type StackedStep,
} from "@/lib/viral/percentMath";
import { CalculatorShell } from "@/components/viral/CalculatorShell";
import { NumberField } from "@/components/viral/NumberField";
import { ResultCard } from "@/components/viral/ResultCard";
import { SegmentedControl } from "@/components/viral/SegmentedControl";
import { SimpleChart } from "@/components/viral/SimpleChart";
import { DataTable, type DataTableColumn } from "@/components/viral/DataTable";
import { ShareButton } from "@/components/viral/ShareButton";

interface HistoryEntry {
  id: string;
  mode: PercentMode;
  summary: string;
  resultText: string;
  timestamp: string;
}

const HISTORY_KEY = "fx-viral-percent-history-v1";
const ALL_MODES: readonly PercentMode[] = [
  "pctOf",
  "isWhatPct",
  "pctChange",
  "addSub",
  "discount",
  "reverseDiscount",
  "stacked",
  "discountTax",
];

interface PercentageDiscountEnhancedProps {
  locale: LocaleCode;
  defaultMode?: PercentMode;
}

export function PercentageDiscountEnhanced({
  locale,
  defaultMode = "discount",
}: PercentageDiscountEnhancedProps) {
  const bundle = getViralBundle(locale);
  const t = bundle.percent;
  const s = bundle.shared;
  const meta = LOCALES[locale];
  const intlTag = meta.intlTag;

  const [mode, setMode] = useState<PercentMode>(defaultMode);
  const [x, setX] = useState<string>(defaultMode === "pctChange" ? "80" : "100");
  const [y, setY] = useState<string>(defaultMode === "pctChange" ? "100" : "20");
  const [op, setOp] = useState<"add" | "sub">("add");
  const [d1, setD1] = useState<string>("20");
  const [d2, setD2] = useState<string>("10");
  const [d3, setD3] = useState<string>("0");
  const [tax, setTax] = useState<string>("15");
  const [buyQty, setBuyQty] = useState<string>("0");
  const [freeQty, setFreeQty] = useState<string>("0");
  const [currency, setCurrency] = useState<string>(meta.defaultCurrency);
  const [copied, setCopied] = useState<boolean>(false);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  // Sync preferred site currency & history & URL state
  useEffect(() => {
    try {
      const storedCur = localStorage.getItem(FX_CURRENCY_STORAGE_KEY);
      if (storedCur) setCurrency(storedCur);
    } catch {
      // ignore
    }

    const onCurChange = (ev: Event) => {
      const custom = ev as CustomEvent<string | null>;
      setCurrency(custom.detail || meta.defaultCurrency);
    };
    window.addEventListener(FX_CURRENCY_EVENT, onCurChange);

    try {
      const saved = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
      if (Array.isArray(saved)) setHistory(saved.slice(0, 10));
    } catch {
      // ignore
    }

    try {
      const params = new URLSearchParams(window.location.search);
      const pm = params.get("pm") as PercentMode | null;
      if (pm && ALL_MODES.includes(pm)) setMode(pm);
      const px = params.get("x");
      const py = params.get("y");
      const pd1 = params.get("d1");
      const pd2 = params.get("d2");
      const pt = params.get("tax");
      if (px !== null) setX(px);
      if (py !== null) setY(py);
      if (pd1 !== null) setD1(pd1);
      if (pd2 !== null) setD2(pd2);
      if (pt !== null) setTax(pt);
    } catch {
      // ignore
    }

    return () => window.removeEventListener(FX_CURRENCY_EVENT, onCurChange);
  }, [meta.defaultCurrency]);

  const numFmt = useMemo(
    () => new Intl.NumberFormat(intlTag, { maximumFractionDigits: 4 }),
    [intlTag]
  );
  const pctFmt = useMemo(
    () => new Intl.NumberFormat(intlTag, { maximumFractionDigits: 2 }),
    [intlTag]
  );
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

  const result = useMemo(
    () =>
      computePercentMode({
        mode,
        x: safeParseNumber(x),
        y: safeParseNumber(y),
        op,
        d1: safeParseNumber(d1),
        d2: safeParseNumber(d2),
        d3: safeParseNumber(d3),
        tax: safeParseNumber(tax),
        buyQty: safeParseNumber(buyQty),
        freeQty: safeParseNumber(freeQty),
      }),
    [mode, x, y, op, d1, d2, d3, tax, buyQty, freeQty]
  );

  const formatKind = (value: number, kind: "number" | "percent" | "currency" | "direction") => {
    if (kind === "percent") return `${pctFmt.format(roundDecimal(value, 2))}%`;
    if (kind === "currency") return curFmt.format(value);
    if (kind === "direction") {
      return value > 0
        ? t.directionIncrease
        : value < 0
          ? t.directionDecrease
          : t.directionUnchanged;
    }
    return numFmt.format(roundDecimal(value, 4));
  };

  // Save valid results into local history (debounced)
  useEffect(() => {
    if (!result.valid) return;
    const timer = window.setTimeout(() => {
      const resultText = formatKind(result.primaryValue, result.primaryKind);
      const entry: HistoryEntry = {
        id: `${mode}-${result.formulaDisplay}`,
        mode,
        summary: result.formulaDisplay,
        resultText,
        timestamp: new Date().toISOString(),
      };
      setHistory((prev) => {
        if (prev[0]?.id === entry.id) return prev;
        const next = [entry, ...prev.filter((h) => h.id !== entry.id)].slice(0, 10);
        try {
          localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
        } catch {
          // ignore quota errors
        }
        return next;
      });
    }, 650);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result, mode]);

  const applyQuickPercent = (pctVal: number) => {
    const str = String(pctVal);
    if (mode === "pctOf") setX(str);
    else if (mode === "addSub") setY(str);
    else if (mode === "discount" || mode === "reverseDiscount" || mode === "stacked" || mode === "discountTax") {
      setD1(str);
    } else if (mode === "isWhatPct" || mode === "pctChange") {
      setY(str);
    }
  };

  const getShareUrl = () => {
    const url = new URL(window.location.href);
    url.searchParams.set("pm", mode);
    url.searchParams.set("x", x);
    url.searchParams.set("y", y);
    url.searchParams.set("d1", d1);
    url.searchParams.set("d2", d2);
    url.searchParams.set("tax", tax);
    return url.toString();
  };

  const handleCopy = async () => {
    if (!result.valid) return;
    const text = `${t.modeLabels[mode]}: ${formatKind(result.primaryValue, result.primaryKind)} (${result.formulaDisplay})`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const handleReset = () => {
    setMode(defaultMode);
    setX(defaultMode === "pctChange" ? "80" : "100");
    setY(defaultMode === "pctChange" ? "100" : "20");
    setOp("add");
    setD1("20");
    setD2("10");
    setD3("0");
    setTax("15");
    setBuyQty("0");
    setFreeQty("0");
  };

  const clearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem(HISTORY_KEY);
    } catch {
      // ignore
    }
  };

  const stackedColumns = useMemo<DataTableColumn<StackedStep & { step: number }>[]>(
    () => [
      {
        key: "step",
        header: t.colStep,
        sortValue: (r) => r.step,
        csvValue: (r) => r.step,
        render: (r) => <bdi dir="ltr">#{r.step}</bdi>,
      },
      {
        key: "discount",
        header: t.colDiscount,
        sortValue: (r) => r.discountPct,
        csvValue: (r) => `${r.discountPct}%`,
        render: (r) => <bdi dir="ltr">{pctFmt.format(r.discountPct)}%</bdi>,
      },
      {
        key: "before",
        header: t.colBefore,
        align: "end",
        sortValue: (r) => r.priceBefore,
        csvValue: (r) => r.priceBefore.toFixed(2),
        render: (r) => <bdi dir="ltr">{curFmt.format(r.priceBefore)}</bdi>,
      },
      {
        key: "saved",
        header: t.colSaved,
        align: "end",
        sortValue: (r) => r.saved,
        csvValue: (r) => r.saved.toFixed(2),
        render: (r) => (
          <bdi dir="ltr" className="font-semibold text-emerald-700 dark:text-emerald-300">
            −{curFmt.format(r.saved)}
          </bdi>
        ),
      },
      {
        key: "after",
        header: t.colAfter,
        align: "end",
        sortValue: (r) => r.priceAfter,
        csvValue: (r) => r.priceAfter.toFixed(2),
        render: (r) => <bdi dir="ltr" className="font-bold">{curFmt.format(r.priceAfter)}</bdi>,
      },
    ],
    [t, curFmt, pctFmt]
  );

  return (
    <CalculatorShell
      dir={meta.dir}
      badge={bundle.section.badgeEnhanced}
      title={t.title}
      subtitle={t.subtitle}
      actions={
        <>
          <button
            type="button"
            onClick={handleCopy}
            disabled={!result.valid}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 disabled:opacity-50 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
          >
            {copied ? s.copied : s.copy}
          </button>
          <ShareButton
            label={s.share}
            copiedLabel={s.copied}
            shareTitle={t.title}
            getShareUrl={getShareUrl}
          />
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-rose-500 hover:text-rose-600 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-rose-400 dark:hover:text-rose-300"
          >
            {s.reset}
          </button>
        </>
      }
      inputsPanel={
        <div className="space-y-4">
          <SegmentedControl<PercentMode>
            compact
            ariaLabel={t.title}
            value={mode}
            onChange={setMode}
            options={ALL_MODES.map((m) => ({ value: m, label: t.modeLabels[m] }))}
          />

          {/* Quick Percent Chips */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              {t.quickChipsLabel}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_PERCENT_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => applyQuickPercent(chip)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:bg-amber-500/10 hover:text-amber-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
                >
                  <bdi dir="ltr">{chip}%</bdi>
                </button>
              ))}
            </div>
          </div>

          {/* Dynamic Inputs per Mode */}
          {mode === "pctOf" && (
            <div className="grid gap-3 sm:grid-cols-2">
              <NumberField id="pct-x" label={t.labelPercentX} value={x} onChange={setX} suffix="%" />
              <NumberField id="pct-y" label={t.labelNumberY} value={y} onChange={setY} />
            </div>
          )}

          {mode === "isWhatPct" && (
            <div className="grid gap-3 sm:grid-cols-2">
              <NumberField id="pct-part" label={t.labelPartX} value={x} onChange={setX} />
              <NumberField id="pct-whole" label={t.labelWholeY} value={y} onChange={setY} />
            </div>
          )}

          {mode === "pctChange" && (
            <div className="grid gap-3 sm:grid-cols-2">
              <NumberField id="pct-old" label={t.labelOldValue} value={x} onChange={setX} />
              <NumberField id="pct-new" label={t.labelNewValue} value={y} onChange={setY} />
            </div>
          )}

          {mode === "addSub" && (
            <div className="space-y-3">
              <SegmentedControl<"add" | "sub">
                compact
                ariaLabel={t.modeLabels.addSub}
                value={op}
                onChange={setOp}
                options={[
                  { value: "add", label: t.addOp },
                  { value: "sub", label: t.subOp },
                ]}
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <NumberField id="pct-base" label={t.labelBaseValue} value={x} onChange={setX} />
                <NumberField id="pct-delta" label={t.labelChangePct} value={y} onChange={setY} suffix="%" />
              </div>
            </div>
          )}

          {mode === "discount" && (
            <div className="grid gap-3 sm:grid-cols-2">
              <NumberField id="disc-price" label={t.labelOriginalPrice} value={x} onChange={setX} min={0} prefix={currency} />
              <NumberField id="disc-d1" label={t.labelDiscount1} value={d1} onChange={setD1} min={0} max={100} suffix="%" />
            </div>
          )}

          {mode === "reverseDiscount" && (
            <div className="grid gap-3 sm:grid-cols-2">
              <NumberField id="rdisc-final" label={t.labelFinalPrice} value={x} onChange={setX} min={0} prefix={currency} />
              <NumberField id="rdisc-d1" label={t.labelDiscount1} value={d1} onChange={setD1} min={0} max={99.99} suffix="%" />
            </div>
          )}

          {mode === "stacked" && (
            <div className="space-y-3">
              <NumberField id="stk-price" label={t.labelOriginalPrice} value={x} onChange={setX} min={0} prefix={currency} />
              <div className="grid gap-3 sm:grid-cols-3">
                <NumberField id="stk-d1" label={t.labelDiscount1} value={d1} onChange={setD1} min={0} max={100} suffix="%" />
                <NumberField id="stk-d2" label={t.labelDiscount2} value={d2} onChange={setD2} min={0} max={100} suffix="%" />
                <NumberField id="stk-d3" label={t.labelDiscount3Optional} value={d3} onChange={setD3} min={0} max={100} suffix="%" />
              </div>
            </div>
          )}

          {mode === "discountTax" && (
            <div className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <NumberField id="dt-price" label={t.labelOriginalPrice} value={x} onChange={setX} min={0} prefix={currency} />
                <NumberField id="dt-tax" label={t.labelTaxPct} value={tax} onChange={setTax} min={0} suffix="%" />
                <NumberField id="dt-d1" label={t.labelDiscount1} value={d1} onChange={setD1} min={0} max={100} suffix="%" />
                <NumberField id="dt-d2" label={t.labelDiscount2} value={d2} onChange={setD2} min={0} max={100} suffix="%" />
              </div>
              <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#08111a]/75">
                <div className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                  {t.buyXGetYHeading}
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <NumberField id="dt-buy" label={t.buyQtyLabel} value={buyQty} onChange={setBuyQty} min={0} step="1" />
                  <NumberField id="dt-free" label={t.freeQtyLabel} value={freeQty} onChange={setFreeQty} min={0} step="1" />
                </div>
              </div>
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
            <ResultCard
              highlight
              label={`${t.resultLabel} · ${t.modeLabels[result.mode]}`}
              value={
                result.mode === "pctChange" && result.primaryValue > 0
                  ? `+${formatKind(result.primaryValue, result.primaryKind)}`
                  : formatKind(result.primaryValue, result.primaryKind)
              }
              subtext={
                result.direction === "increase"
                  ? t.directionIncrease
                  : result.direction === "decrease"
                    ? t.directionDecrease
                    : result.direction === "unchanged"
                      ? t.directionUnchanged
                      : undefined
              }
            />

            <div className="grid gap-2.5 sm:grid-cols-2">
              {result.secondaryValues.map((item) => (
                <ResultCard
                  key={item.labelKey}
                  tone={
                    item.labelKey === "savings" || item.labelKey === "effectiveDiscount" || item.labelKey === "buyGetEffectivePct"
                      ? "emerald"
                      : item.labelKey === "taxAmount"
                        ? "sky"
                        : "default"
                  }
                  ltrValue={item.kind !== "direction"}
                  label={t.secondaryLabels[item.labelKey]}
                  value={formatKind(item.value, item.kind)}
                />
              ))}
            </div>

            {result.breakdownBars && result.breakdownBars.length > 0 && (
              <SimpleChart
                ariaLabel={t.title}
                segments={result.breakdownBars.map((b) => ({
                  label: t.barLabels[b.key],
                  value: b.value,
                  displayValue: curFmt.format(b.value),
                  color: b.color,
                }))}
              />
            )}

            {/* Step-by-Step Formula Box */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/75">
              <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                {t.stepByStepTitle}
              </div>
              <p className="mt-1.5 font-mono text-xs font-semibold text-amber-700 dark:text-amber-300">
                <bdi dir="ltr">{result.formulaDisplay}</bdi>
              </p>
            </div>

            {result.stackedSteps && result.stackedSteps.length > 0 && (
              <DataTable
                caption={t.stackedStepTitle}
                columns={stackedColumns}
                rows={result.stackedSteps.map((st, idx) => ({ ...st, step: idx + 1 }))}
                rowKey={(r) => String(r.step)}
                exportLabel={s.exportCsv}
                exportFilename="stacked-discounts.csv"
              />
            )}
          </div>
        )
      }
      footerSlot={
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {s.historyTitle}
            </h3>
            {history.length > 0 && (
              <button
                type="button"
                onClick={clearHistory}
                className="text-[11px] font-semibold text-rose-600 hover:underline dark:text-rose-400"
              >
                {s.clearHistory}
              </button>
            )}
          </div>
          {history.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">{s.noHistory}</p>
          ) : (
            <ul className="grid gap-2 sm:grid-cols-2">
              {history.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs dark:border-slate-800 dark:bg-[#08111a]/75"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-700 dark:text-slate-300">
                      {t.modeLabels[item.mode]}
                    </div>
                    <div className="truncate font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      <bdi dir="ltr">{item.summary}</bdi>
                    </div>
                  </div>
                  <bdi dir="ltr" className="shrink-0 font-bold text-amber-700 tabular-nums dark:text-amber-300">
                    {item.resultText}
                  </bdi>
                </li>
              ))}
            </ul>
          )}
        </div>
      }
    />
  );
}
