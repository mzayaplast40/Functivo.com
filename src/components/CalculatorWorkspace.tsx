"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { getCalculatorBySlug, GLOBAL_CALCULATORS } from "@/lib/calculators";
import {
  getLocalizedBreakdownLabel,
  getLocalizedCalcDescription,
  getLocalizedCalcName,
  getLocalizedFieldLabel,
  getLocalizedMetricLabel,
  getLocalizedOptionLabel,
  getLocalizedScheduleHeader,
} from "@/i18n/calculator-copy";
import { translateCalcLabelToBengali } from "@/i18n/bn-calc-labels";
import { translateCalcLabelToIndonesian } from "@/i18n/id-calc-labels";
import { translateCalcLabelToUrdu, translateCalcValueToUrdu } from "@/i18n/ur-calc-labels";
import { translateCalcLabelToRussian, translateCalcValueToRussian } from "@/i18n/ru-calc-labels";
import { LOCALES, type LocaleCode, type UIDictionary } from "@/i18n/translations";
import { FX_CURRENCY_EVENT, FX_CURRENCY_STORAGE_KEY } from "@/i18n/world-currencies";
import { CalculatorIcon } from "@/components/CalculatorIcon";
import { SharePrintActions } from "@/components/SharePrintActions";
import { FAVORITE_UI } from "@/i18n/ui-extra";
import { getHomeUiStrings } from "@/i18n/home-ui";
import { getProductivityUiStrings } from "@/i18n/productivity-ui";
import { FunctivoLogo } from "@/components/FunctivoLogo";
import { exportCalculatorReportPng } from "@/lib/report-export";
import { exportComparisonCardPng } from "@/lib/export-comparison-png";
import { HealthRiskGauge } from "@/components/HealthRiskGauge";
import { DecayTimelineChart } from "@/components/DecayTimelineChart";
import { CycleCalendarCard } from "@/components/CycleCalendarCard";

const QrShareModal = dynamic(
  () => import("@/components/QrShareModal").then((m) => m.QrShareModal),
  { ssr: false }
);

const EmbedCustomizerModal = dynamic(
  () => import("@/components/EmbedCustomizerModal").then((m) => m.EmbedCustomizerModal),
  { ssr: false }
);

export interface SavedSnapshot {
  id: string;
  slug: string;
  name: string;
  locale: LocaleCode;
  metrics: { label: string; value: string }[];
  savedAt: string;
}

interface CalculatorWorkspaceProps {
  calcSlug: string;
  locale: LocaleCode;
  dict: UIDictionary;
  initialInputs?: Record<string, string | number>;
  standalone?: boolean;
  embedAccent?: string;
  hideDescription?: boolean;
  onSaved?: (snap: SavedSnapshot) => void;
}

const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

function parseMetricNumber(raw: string): number | null {
  if (!raw) return null;
  let normalized = "";
  for (const ch of raw) {
    const idx = ARABIC_DIGITS.indexOf(ch);
    if (idx !== -1) {
      normalized += String(idx);
    } else if (ch === "٫") {
      normalized += ".";
    } else if (ch === "٬" || ch === "\u00a0" || ch === "\u202f") {
      // ignore thousands spaces/separators
    } else if (ch === "−" || ch === "–") {
      normalized += "-";
    } else {
      normalized += ch;
    }
  }
  const match = normalized.match(/-?\d[\d.,]*/);
  if (!match) return null;
  let token = match[0];
  const lastDot = token.lastIndexOf(".");
  const lastComma = token.lastIndexOf(",");
  if (lastDot !== -1 && lastComma !== -1) {
    if (lastComma > lastDot) {
      token = token.replace(/\./g, "").replace(",", ".");
    } else {
      token = token.replace(/,/g, "");
    }
  } else if (lastComma !== -1) {
    if (/,\d{1,2}$/.test(token)) {
      token = token.replace(",", ".");
    } else {
      token = token.replace(/,/g, "");
    }
  }
  const num = Number(token);
  return Number.isFinite(num) ? num : null;
}

function formatDiffNumber(diff: number, sampleRaw: string): string {
  const sign = diff > 0 ? "+" : diff < 0 ? "−" : "";
  const abs = Math.abs(diff);
  const hasPercent = sampleRaw.includes("%");
  const decimals = abs >= 1000 ? 0 : abs >= 1 ? 2 : abs === 0 ? 0 : 4;
  const formatted = abs.toLocaleString("en-US", {
    minimumFractionDigits: decimals === 2 ? 2 : 0,
    maximumFractionDigits: decimals,
  });
  return `${sign}${formatted}${hasPercent ? "%" : ""}`;
}

export function CalculatorWorkspace({
  calcSlug,
  locale,
  dict,
  initialInputs,
  standalone = false,
  embedAccent,
  hideDescription = false,
  onSaved,
}: CalculatorWorkspaceProps) {
  const calc = useMemo(
    () => getCalculatorBySlug(calcSlug) || GLOBAL_CALCULATORS[0],
    [calcSlug]
  );
  const defaultMap = useMemo(
    () =>
      Object.fromEntries(
        calc.fields.map((f) => [
          f.key,
          initialInputs && initialInputs[f.key] !== undefined ? initialInputs[f.key] : f.defaultValue,
        ])
      ),
    [calc, initialInputs]
  );

  const [values, setValues] = useState<Record<string, string | number>>(defaultMap);
  const [fxMeta, setFxMeta] = useState<{
    rates: Record<string, number>;
    source: string;
    date: string;
    live: boolean;
  } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [qrUrl, setQrUrl] = useState<string | null>(null);
  const [embedModalOpen, setEmbedModalOpen] = useState(false);
  const [preferredCurrency, setPreferredCurrency] = useState<string | undefined>(undefined);
  const [isFavorite, setIsFavorite] = useState(false);
  const [exportingReport, setExportingReport] = useState(false);
  const [exportingComparePng, setExportingComparePng] = useState(false);
  const [printDate, setPrintDate] = useState("");
  const [compareMode, setCompareMode] = useState(false);
  const [valuesB, setValuesB] = useState<Record<string, string | number>>(defaultMap);

  useEffect(() => {
    setPrintDate(new Date().toLocaleDateString(LOCALES[locale].intlTag));
  }, [locale]);

  const homeUi = useMemo(() => getHomeUiStrings(locale), [locale]);
  const productivityUi = useMemo(() => getProductivityUiStrings(locale), [locale]);
  const relatedCalcs = useMemo(
    () =>
      GLOBAL_CALCULATORS.filter(
        (c) => c.category === calc.category && c.slug !== calc.slug
      ).slice(0, 3),
    [calc.category, calc.slug]
  );

  useEffect(() => {
    try {
      const favs = JSON.parse(localStorage.getItem("fx-favorites") || "[]");
      setIsFavorite(Array.isArray(favs) && favs.includes(calc.slug));
    } catch {
      setIsFavorite(false);
    }

    try {
      const raw = JSON.parse(localStorage.getItem("fx-recent") || "[]");
      const prev = Array.isArray(raw) ? raw.filter((s): s is string => typeof s === "string") : [];
      const next = [calc.slug, ...prev.filter((s) => s !== calc.slug)].slice(0, 5);
      localStorage.setItem("fx-recent", JSON.stringify(next));
      window.dispatchEvent(new Event("fx-recent-updated"));
    } catch {
      // ignore storage errors
    }
  }, [calc.slug]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(FX_CURRENCY_STORAGE_KEY);
      setPreferredCurrency(stored || undefined);
    } catch {
      setPreferredCurrency(undefined);
    }

    const onCurrencyChange = (ev: Event) => {
      const custom = ev as CustomEvent<string | null>;
      setPreferredCurrency(custom.detail || undefined);
    };
    window.addEventListener(FX_CURRENCY_EVENT, onCurrencyChange);
    return () => window.removeEventListener(FX_CURRENCY_EVENT, onCurrencyChange);
  }, [locale]);

  useEffect(() => {
    setValues(defaultMap);
    setValuesB(defaultMap);
  }, [defaultMap]);

  useEffect(() => {
    if (calc.slug === "currency-converter" && preferredCurrency && !initialInputs?.to) {
      setValues((prev) => ({
        ...prev,
        to: preferredCurrency,
        from: prev.from === preferredCurrency ? (preferredCurrency === "USD" ? "EUR" : "USD") : prev.from,
      }));
    }
  }, [calc.slug, preferredCurrency, initialInputs]);

  useEffect(() => {
    if (calc.slug !== "currency-converter") return;
    let active = true;
    fetch("/api/rates")
      .then((r) => r.json())
      .then((data) => {
        if (active && data?.rates) {
          setFxMeta({
            rates: data.rates,
            source: data.source,
            date: data.date,
            live: Boolean(data.live),
          });
        }
      })
      .catch(() => {
        // fallback handled inside compute()
      });
    return () => {
      active = false;
    };
  }, [calc.slug]);

  const result = useMemo(
    () => calc.compute(values, locale, fxMeta?.rates, preferredCurrency),
    [calc, values, locale, fxMeta, preferredCurrency]
  );

  const resultB = useMemo(
    () => (compareMode ? calc.compute(valuesB, locale, fxMeta?.rates, preferredCurrency) : null),
    [compareMode, calc, valuesB, locale, fxMeta, preferredCurrency]
  );

  const scenarioComparisons = useMemo(() => {
    if (!compareMode || !resultB) return [];
    return result.metrics
      .map((mA, idx) => {
        const mB = resultB.metrics[idx];
        if (!mB) return null;
        const nA = parseMetricNumber(mA.value);
        const nB = parseMetricNumber(mB.value);
        if (nA === null || nB === null) return null;
        const diff = nB - nA;
        const pct = nA !== 0 ? (diff / Math.abs(nA)) * 100 : null;
        return {
          label: getLocalizedMetricLabel(mA.label, locale),
          valA: mA.value,
          valB: mB.value,
          diff,
          diffFormatted: formatDiffNumber(diff, mA.value),
          pct,
          highlight: Boolean(mA.highlight),
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));
  }, [compareMode, result, resultB, locale]);

  const localizedName = getLocalizedCalcName(calc.slug, locale, calc.name, calc.nameAr);
  const localizedDescription = getLocalizedCalcDescription(calc.slug, locale, calc.description, calc.descriptionAr);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const handleSaveSnapshot = () => {
    try {
      const existing: SavedSnapshot[] = JSON.parse(localStorage.getItem("fx-saved") || "[]");
      const snap: SavedSnapshot = {
        id: `${calc.slug}-${Date.now()}`,
        slug: calc.slug,
        name: localizedName,
        locale,
        metrics: result.metrics.map((m) => ({
          label: getLocalizedMetricLabel(m.label, locale),
          value: m.value,
        })),
        savedAt: new Date().toISOString(),
      };
      const updated = [snap, ...existing].slice(0, 12);
      localStorage.setItem("fx-saved", JSON.stringify(updated));
      onSaved?.(snap);
      showToast(dict.workspace.savedToast);
    } catch {
      showToast("Storage unavailable");
    }
  };

  const handleDownloadReport = async () => {
    if (exportingReport) return;
    setExportingReport(true);
    try {
      const shareUrl = getParameterizedShareUrl();
      await exportCalculatorReportPng({
        slug: calc.slug,
        title: localizedName,
        category: dict.categories[calc.category],
        formula: calc.formula,
        url: shareUrl,
        dateLabel: new Date().toLocaleDateString(LOCALES[locale].intlTag),
        dir: LOCALES[locale].dir,
        headings: {
          inputs: productivityUi.reportInputsHeading,
          results: productivityUi.reportResultsHeading,
          formula: productivityUi.reportFormulaHeading,
          breakdown: productivityUi.reportBreakdownHeading,
          table: productivityUi.reportTableHeading,
          generatedOn: productivityUi.reportGeneratedOn,
          moreRows: productivityUi.reportMoreRows,
        },
        inputs: calc.fields.map((f) => ({
          label: getLocalizedFieldLabel(f.key, locale, f.label, f.labelAr),
          value: String(values[f.key] ?? f.defaultValue),
        })),
        metrics: result.metrics.map((m) => ({
          label: getLocalizedMetricLabel(m.label, locale),
          value: m.value,
        })),
        breakdown: result.breakdown?.map((s) => ({
          label: getLocalizedBreakdownLabel(s.label, locale),
          value: s.value,
          color: s.color,
        })),
        schedule: result.schedule
          ? {
              headers: result.schedule.headers.map((h) => getLocalizedScheduleHeader(h, locale)),
              rows: result.schedule.rows,
            }
          : undefined,
      });
      showToast(productivityUi.reportDownloaded);
    } catch {
      showToast(productivityUi.reportExportFailed);
    } finally {
      setExportingReport(false);
    }
  };

  const handleDownloadComparePng = async () => {
    if (exportingComparePng || scenarioComparisons.length === 0) return;
    setExportingComparePng(true);
    try {
      const shareUrl = getParameterizedShareUrl();
      await exportComparisonCardPng({
        slug: calc.slug,
        title: localizedName,
        category: dict.categories[calc.category],
        url: shareUrl,
        dateLabel: printDate || new Date().toLocaleDateString(LOCALES[locale].intlTag),
        dir: LOCALES[locale].dir,
        theme: document.documentElement.classList.contains("dark") ? "dark" : "light",
        labels: {
          scenarioA: productivityUi.scenarioA,
          scenarioB: productivityUi.scenarioB,
          difference: productivityUi.scenarioDiff,
          metricCol: dict.workspace.liveOutput,
          tagline: productivityUi.compareFooterTagline,
        },
        rows: scenarioComparisons,
      });
      showToast(productivityUi.compareDownloaded);
    } catch {
      showToast(productivityUi.compareExportFailed);
    } finally {
      setExportingComparePng(false);
    }
  };

  const handleCopyEmbed = () => {
    setEmbedModalOpen(true);
  };

  const handleExportCsv = () => {
    const lines: string[] = [];
    if (result.schedule) {
      lines.push(result.schedule.headers.join(","));
      for (const row of result.schedule.rows) {
        lines.push(row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(","));
      }
    } else {
      lines.push("Metric,Value");
      for (const m of result.metrics) {
        lines.push(`"${m.label}","${m.value}"`);
      }
    }
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${calc.slug}-functivo.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const breakdownTotal = result.breakdown
    ? result.breakdown.reduce((acc, s) => acc + Math.max(0, s.value), 0)
    : 0;

  const primaryMetric = result.metrics[0];
  const shareSummary = primaryMetric
    ? `${getLocalizedMetricLabel(primaryMetric.label, locale)}: ${primaryMetric.value}`
    : localizedDescription;

  const getParameterizedShareUrl = () => {
    const params = new URLSearchParams();
    for (const f of calc.fields) {
      params.set(f.key, String(values[f.key] ?? f.defaultValue));
    }
    return `${window.location.origin}/${locale}/calculators/${calc.slug}?${params.toString()}`;
  };

  const validAccent = embedAccent && /^#[0-9a-fA-F]{6}$/.test(embedAccent) ? embedAccent : undefined;

  return (
    <div
      id={`calc-ws-${calc.slug}`}
      style={validAccent ? { borderTopWidth: "4px", borderTopColor: validAccent } : undefined}
      className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0d1924]"
    >
      {/* Clean Functivo-branded report header (visible when printing) */}
      <div className="mb-5 hidden items-center justify-between gap-4 border-b-2 border-amber-500 pb-3 print:flex">
        <div className="flex items-center gap-3 text-slate-900">
          <FunctivoLogo className="h-9 w-auto text-slate-900" />
          <div>
            <div className="text-lg font-extrabold leading-tight tracking-tight text-slate-900">Functivo</div>
            <div className="text-[11px] font-medium text-amber-700">{dict.categories[calc.category]}</div>
          </div>
        </div>
        <div className="text-end text-[11px] text-slate-600">
          {printDate && <div>{printDate}</div>}
          <div className="font-mono text-[10px] text-slate-500">/{locale}/calculators/{calc.slug}</div>
        </div>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800">
        <div className="flex max-w-2xl items-start gap-4">
          <CalculatorIcon slug={calc.slug} category={calc.category} size="lg" active />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>{dict.categories[calc.category]}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{calc.slug}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{preferredCurrency || LOCALES[locale].defaultCurrency}</span>
              {fxMeta && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>
                    {fxMeta.source} ({fxMeta.date})
                  </span>
                </>
              )}
            </div>
            <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
              {localizedName}
            </h2>
            {!hideDescription && (
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{localizedDescription}</p>
            )}
          </div>
        </div>

        <div className="fx-no-print flex flex-wrap items-center gap-2">
          <SharePrintActions
            locale={locale}
            title={localizedName}
            text={shareSummary}
            getShareUrl={getParameterizedShareUrl}
            printElementId={standalone ? undefined : `calc-ws-${calc.slug}`}
            shareLabel={productivityUi.shareUnified}
            autoCopyOnOpen
            onCopied={() => showToast(productivityUi.shareCopiedToast)}
          />
          <button
            type="button"
            onClick={() => {
              if (!compareMode) {
                setValuesB({ ...values });
                setCompareMode(true);
              } else {
                setCompareMode(false);
              }
            }}
            aria-pressed={compareMode}
            className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
              compareMode
                ? "border-amber-500 bg-amber-500 text-slate-950 dark:border-amber-400 dark:bg-amber-400 dark:text-slate-950"
                : "border-slate-300 bg-white text-slate-700 hover:border-amber-500 hover:bg-amber-50 dark:border-slate-700 dark:bg-[#0d1924] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:bg-amber-500/15 dark:hover:text-amber-300"
            }`}
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="4" width="7.5" height="16" rx="1.5" />
              <rect x="13.5" y="4" width="7.5" height="16" rx="1.5" />
            </svg>
            <span>{productivityUi.compareScenario}</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadReport}
            disabled={exportingReport}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:bg-amber-50 disabled:opacity-60 dark:border-slate-700 dark:bg-[#0d1924] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:bg-amber-500/15 dark:hover:text-amber-300"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 3v12m0 0l4.5-4.5M12 15l-4.5-4.5" />
              <path d="M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2" />
            </svg>
            <span>{exportingReport ? productivityUi.reportExporting : productivityUi.downloadReport}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              try {
                const raw = JSON.parse(localStorage.getItem("fx-favorites") || "[]");
                const list: string[] = Array.isArray(raw) ? raw : [];
                const next = isFavorite ? list.filter((s) => s !== calc.slug) : [calc.slug, ...list];
                localStorage.setItem("fx-favorites", JSON.stringify(next));
                setIsFavorite(!isFavorite);
                window.dispatchEvent(new Event("fx-favorites-changed"));
              } catch {
                // ignore
              }
            }}
            aria-pressed={isFavorite}
            className={`min-h-[40px] whitespace-nowrap shrink-0 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
              isFavorite
                ? "border-amber-500 bg-amber-50 text-amber-800 dark:border-amber-400 dark:bg-amber-500/15 dark:text-amber-300"
                : "border-slate-300 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            }`}
          >
            {isFavorite ? FAVORITE_UI[locale].added : FAVORITE_UI[locale].add}
          </button>
          <button
            type="button"
            onClick={handleSaveSnapshot}
            className="min-h-[40px] whitespace-nowrap shrink-0 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400"
          >
            {dict.workspace.saveSnapshot}
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="min-h-[40px] whitespace-nowrap shrink-0 rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {dict.workspace.exportCsv}
          </button>
          <button
            type="button"
            onClick={handleCopyEmbed}
            className="min-h-[40px] whitespace-nowrap shrink-0 rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {dict.workspace.embedCode}
          </button>
          <button
            type="button"
            onClick={() => {
              const params = new URLSearchParams();
              for (const f of calc.fields) {
                params.set(f.key, String(values[f.key] ?? f.defaultValue));
              }
              setQrUrl(`${window.location.origin}/${locale}/calculators/${calc.slug}?${params.toString()}`);
            }}
            className="min-h-[40px] whitespace-nowrap shrink-0 rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            QR
          </button>
          {!standalone && (
            <Link
              prefetch={false}
              href={`/${locale}/calculators/${calc.slug}`}
              className="inline-flex min-h-[40px] items-center whitespace-nowrap shrink-0 rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {dict.workspace.openStandalone}
            </Link>
          )}
        </div>
      </div>

      {toast && (
        <div className="mt-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-xs font-medium text-emerald-700 dark:text-emerald-300">
          {toast}
        </div>
      )}

      {compareMode && resultB ? (
        <div className="mt-6 space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Scenario A */}
            <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/60 p-5 dark:border-slate-700/80 dark:bg-[#08111a]/70">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-slate-900 font-mono text-xs font-bold text-white dark:bg-slate-200 dark:text-slate-950">
                    A
                  </span>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {productivityUi.scenarioA}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setValues(Object.fromEntries(calc.fields.map((f) => [f.key, f.defaultValue])))}
                  className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                >
                  {dict.workspace.reset}
                </button>
              </div>

              <div className="space-y-3">
                {calc.fields.map((field) => (
                  <label key={`a-${field.key}`} className="block">
                    <span className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                      {getLocalizedFieldLabel(field.key, locale, field.label, field.labelAr)}
                    </span>
                    {field.type === "select" && field.options ? (
                      <select
                        value={String(values[field.key] ?? field.defaultValue)}
                        onChange={(e) => setValues((prev) => ({ ...prev, [field.key]: e.target.value }))}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
                      >
                        {field.options.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {getLocalizedOptionLabel(opt.label, locale, opt.labelAr)}
                          </option>
                        ))}
                      </select>
                    ) : field.type === "text" ? (
                      <input
                        type="text"
                        dir="ltr"
                        value={String(values[field.key] ?? "")}
                        onChange={(e) => setValues((prev) => ({ ...prev, [field.key]: e.target.value }))}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
                      />
                    ) : (
                      <input
                        type="number"
                        inputMode="decimal"
                        dir="ltr"
                        step={field.step || "any"}
                        min={field.min}
                        max={field.max}
                        value={values[field.key] ?? 0}
                        onChange={(e) =>
                          setValues((prev) => ({
                            ...prev,
                            [field.key]: e.target.value === "" ? 0 : Number(e.target.value),
                          }))
                        }
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm tabular-nums text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
                      />
                    )}
                  </label>
                ))}
              </div>

              <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white p-4 dark:divide-slate-800 dark:border-slate-800 dark:bg-[#0d1924]">
                {result.metrics.map((metric) => (
                  <div key={`ra-${metric.label}`} className="flex flex-col items-start gap-0.5 py-2.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                    <span className="text-xs text-slate-600 dark:text-slate-300">
                      {getLocalizedMetricLabel(metric.label, locale)}
                    </span>
                    <span
                      dir="ltr"
                      className={`font-mono tabular-nums ${
                        metric.highlight
                          ? "text-lg font-bold text-slate-950 dark:text-white"
                          : "text-sm font-semibold text-slate-800 dark:text-slate-200"
                      }`}
                    >
                      {metric.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Scenario B */}
            <div className="space-y-4 rounded-xl border border-amber-500/40 bg-amber-50/30 p-5 dark:border-amber-400/35 dark:bg-amber-500/5">
              <div className="flex items-center justify-between border-b border-amber-500/20 pb-3 dark:border-amber-400/20">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-amber-500 font-mono text-xs font-bold text-slate-950">
                    B
                  </span>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {productivityUi.scenarioB}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setValuesB({ ...values })}
                  className="text-xs font-medium text-amber-700 hover:underline dark:text-amber-400"
                >
                  {dict.workspace.reset}
                </button>
              </div>

              <div className="space-y-3">
                {calc.fields.map((field) => (
                  <label key={`b-${field.key}`} className="block">
                    <span className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                      {getLocalizedFieldLabel(field.key, locale, field.label, field.labelAr)}
                    </span>
                    {field.type === "select" && field.options ? (
                      <select
                        value={String(valuesB[field.key] ?? field.defaultValue)}
                        onChange={(e) => setValuesB((prev) => ({ ...prev, [field.key]: e.target.value }))}
                        className="w-full rounded-lg border border-amber-500/35 bg-white px-3 py-2 text-sm text-slate-900 focus:border-amber-500 focus:outline-none dark:border-amber-400/30 dark:bg-[#0d1924] dark:text-white"
                      >
                        {field.options.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {getLocalizedOptionLabel(opt.label, locale, opt.labelAr)}
                          </option>
                        ))}
                      </select>
                    ) : field.type === "text" ? (
                      <input
                        type="text"
                        dir="ltr"
                        value={String(valuesB[field.key] ?? "")}
                        onChange={(e) => setValuesB((prev) => ({ ...prev, [field.key]: e.target.value }))}
                        className="w-full rounded-lg border border-amber-500/35 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-amber-500 focus:outline-none dark:border-amber-400/30 dark:bg-[#0d1924] dark:text-white"
                      />
                    ) : (
                      <input
                        type="number"
                        inputMode="decimal"
                        dir="ltr"
                        step={field.step || "any"}
                        min={field.min}
                        max={field.max}
                        value={valuesB[field.key] ?? 0}
                        onChange={(e) =>
                          setValuesB((prev) => ({
                            ...prev,
                            [field.key]: e.target.value === "" ? 0 : Number(e.target.value),
                          }))
                        }
                        className="w-full rounded-lg border border-amber-500/35 bg-white px-3 py-2 font-mono text-sm tabular-nums text-slate-900 focus:border-amber-500 focus:outline-none dark:border-amber-400/30 dark:bg-[#0d1924] dark:text-white"
                      />
                    )}
                  </label>
                ))}
              </div>

              <div className="divide-y divide-slate-200 rounded-xl border border-amber-500/30 bg-white p-4 dark:divide-slate-800 dark:border-amber-400/25 dark:bg-[#0d1924]">
                {resultB.metrics.map((metric) => (
                  <div key={`rb-${metric.label}`} className="flex flex-col items-start gap-0.5 py-2.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                    <span className="text-xs text-slate-600 dark:text-slate-300">
                      {getLocalizedMetricLabel(metric.label, locale)}
                    </span>
                    <span
                      dir="ltr"
                      className={`font-mono tabular-nums ${
                        metric.highlight
                          ? "text-lg font-bold text-amber-700 dark:text-amber-400"
                          : "text-sm font-semibold text-slate-800 dark:text-slate-200"
                      }`}
                    >
                      {metric.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Difference Summary Card */}
          <div className="rounded-xl border border-slate-300 bg-slate-900 p-5 text-white shadow-sm dark:border-amber-400/40 dark:bg-[#08111a]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-700/80 pb-3.5">
              <h3 className="text-sm font-bold text-amber-400">
                {productivityUi.scenarioDiff}
              </h3>
              <div className="fx-no-print flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadComparePng}
                  disabled={exportingComparePng || scenarioComparisons.length === 0}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                  {exportingComparePng ? productivityUi.compareExporting : productivityUi.downloadComparePng}
                </button>
                <button
                  type="button"
                  onClick={() => setCompareMode(false)}
                  className="rounded-lg border border-slate-600 px-3 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:border-amber-400 hover:bg-amber-400 hover:text-slate-950"
                >
                  {productivityUi.closeCompare}
                </button>
              </div>
            </div>

            {scenarioComparisons.length > 0 && (() => {
              const primary =
                scenarioComparisons.find((c) => c.highlight) || scenarioComparisons[0];
              const pctLabel =
                primary.pct !== null
                  ? `${primary.pct > 0 ? "+" : primary.pct < 0 ? "−" : ""}${Math.abs(primary.pct).toFixed(2)}%`
                  : null;
              const diffColor =
                primary.diff > 0
                  ? "text-emerald-400"
                  : primary.diff < 0
                    ? "text-rose-400"
                    : "text-slate-300";

              return (
                <div className="mt-4 space-y-4">
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="rounded-lg border border-slate-700/80 bg-slate-800/60 p-3.5">
                      <div className="text-[11px] font-medium text-slate-400">
                        {productivityUi.scenarioA} · {primary.label}
                      </div>
                      <div dir="ltr" className="mt-1 font-mono text-lg font-bold tabular-nums text-white">
                        {primary.valA}
                      </div>
                    </div>
                    <div className="rounded-lg border border-amber-400/35 bg-amber-500/10 p-3.5">
                      <div className="text-[11px] font-medium text-amber-300/90">
                        {productivityUi.scenarioB} · {primary.label}
                      </div>
                      <div dir="ltr" className="mt-1 font-mono text-lg font-bold tabular-nums text-amber-300">
                        {primary.valB}
                      </div>
                    </div>
                    <div className="rounded-lg border border-slate-700/80 bg-slate-800/80 p-3.5">
                      <div className="text-[11px] font-medium text-slate-400">
                        {productivityUi.scenarioDiff} (B − A)
                      </div>
                      <div dir="ltr" className={`mt-1 flex flex-wrap items-baseline gap-2 font-mono text-lg font-bold tabular-nums ${diffColor}`}>
                        <span>{primary.diffFormatted}</span>
                        {pctLabel && (
                          <span className="rounded-md bg-white/10 px-2 py-0.5 text-xs font-semibold">
                            {pctLabel}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {scenarioComparisons.length > 1 && (
                    <div className="overflow-x-auto rounded-lg border border-slate-800">
                      <table className="w-full text-xs tabular-nums">
                        <thead className="bg-slate-800/80 text-slate-300">
                          <tr>
                            <th className="px-3 py-2 text-start font-semibold">{dict.workspace.liveOutput}</th>
                            <th className="px-3 py-2 text-end font-semibold">{productivityUi.scenarioA}</th>
                            <th className="px-3 py-2 text-end font-semibold">{productivityUi.scenarioB}</th>
                            <th className="px-3 py-2 text-end font-semibold">B − A</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800">
                          {scenarioComparisons.slice(0, 5).map((row) => {
                            const rColor =
                              row.diff > 0
                                ? "text-emerald-400"
                                : row.diff < 0
                                  ? "text-rose-400"
                                  : "text-slate-300";
                            const rPct =
                              row.pct !== null
                                ? ` (${row.pct > 0 ? "+" : row.pct < 0 ? "−" : ""}${Math.abs(row.pct).toFixed(1)}%)`
                                : "";
                            return (
                              <tr key={row.label} className="hover:bg-slate-800/40">
                                <td className="px-3 py-2 text-slate-200">{row.label}</td>
                                <td dir="ltr" className="whitespace-nowrap px-3 py-2 text-end font-mono text-slate-300">{row.valA}</td>
                                <td dir="ltr" className="whitespace-nowrap px-3 py-2 text-end font-mono text-amber-300">{row.valB}</td>
                                <td dir="ltr" className={`whitespace-nowrap px-3 py-2 text-end font-mono font-semibold ${rColor}`}>
                                  {row.diffFormatted}{rPct}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-[#08111a] dark:text-slate-300">
            <span className="font-semibold text-slate-900 dark:text-white">{dict.workspace.formula}: </span>
            <span dir="ltr" className="font-mono text-slate-700 dark:text-amber-300">
              {calc.formula}
            </span>
          </div>
        </div>
      ) : (
      <div className="mt-6 grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {dict.workspace.inputs}
            </h3>
            <button
              type="button"
              onClick={() => setValues(Object.fromEntries(calc.fields.map((f) => [f.key, f.defaultValue])))}
              className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            >
              {dict.workspace.reset}
            </button>
          </div>

          {calc.fields.map((field) => (
            <label key={field.key} className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                {getLocalizedFieldLabel(field.key, locale, field.label, field.labelAr)}
              </span>
              {field.type === "select" && field.options ? (
                <select
                  value={String(values[field.key] ?? field.defaultValue)}
                  onChange={(e) => setValues((prev) => ({ ...prev, [field.key]: e.target.value }))}
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
                >
                  {field.options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {getLocalizedOptionLabel(opt.label, locale, opt.labelAr)}
                    </option>
                  ))}
                </select>
              ) : field.type === "text" ? (
                <input
                  type="text"
                  dir="ltr"
                  value={String(values[field.key] ?? "")}
                  onChange={(e) => setValues((prev) => ({ ...prev, [field.key]: e.target.value }))}
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 font-mono text-sm text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
                />
              ) : (
                <input
                  type="number"
                  inputMode="decimal"
                  dir="ltr"
                  step={field.step || "any"}
                  min={field.min}
                  max={field.max}
                  value={values[field.key] ?? 0}
                  onChange={(e) =>
                    setValues((prev) => ({
                      ...prev,
                      [field.key]: e.target.value === "" ? 0 : Number(e.target.value),
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 font-mono text-sm tabular-nums text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
                />
              )}
            </label>
          ))}
        </div>

        <div className="space-y-5 lg:col-span-7">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-[#08111a]">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {dict.workspace.liveOutput}
            </h3>
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {result.metrics.map((metric) => {
                const displayVal =
                  locale === "ur"
                    ? translateCalcValueToUrdu(metric.value)
                    : locale === "ru"
                      ? translateCalcValueToRussian(metric.value)
                      : metric.value;
                const valIsUr = locale === "ur" && /[\u0600-\u06FF]/.test(displayVal);
                return (
                <div key={metric.label} className="flex flex-col items-start gap-1 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                  <span className="text-sm text-slate-600 dark:text-slate-300">
                    {getLocalizedMetricLabel(metric.label, locale)}
                  </span>
                  <span
                    dir={valIsUr ? "rtl" : "ltr"}
                    className={`break-all sm:break-normal sm:text-end ${valIsUr ? "" : "font-mono tabular-nums"} ${
                      metric.highlight
                        ? "text-xl font-bold text-slate-950 dark:text-amber-400"
                        : "text-sm font-semibold text-slate-900 dark:text-slate-100"
                    }`}
                  >
                    {displayVal}
                  </span>
                </div>
                );
              })}
            </div>
          </div>

          {result.gauge && <HealthRiskGauge gauge={result.gauge} />}
          {result.timeline && <DecayTimelineChart chart={result.timeline} />}
          {result.calendar && <CycleCalendarCard calendar={result.calendar} />}

          {result.breakdown && breakdownTotal > 0 && (
            <div className="space-y-2.5">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {dict.workspace.breakdown}
              </div>
              <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                {result.breakdown.map((seg) => {
                  const pct = (Math.max(0, seg.value) / breakdownTotal) * 100;
                  const locLabel = getLocalizedBreakdownLabel(seg.label, locale);
                  return (
                    <div
                      key={seg.label}
                      style={{ width: `${pct}%`, backgroundColor: seg.color }}
                      title={`${locLabel}: ${pct.toFixed(1)}%`}
                    />
                  );
                })}
              </div>
              <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-600 dark:text-slate-300">
                {result.breakdown.map((seg) => {
                  const pct = (Math.max(0, seg.value) / breakdownTotal) * 100;
                  const locLabel = getLocalizedBreakdownLabel(seg.label, locale);
                  return (
                    <span key={seg.label} className="inline-flex items-center gap-1.5 tabular-nums">
                      <span
                        className="inline-block h-2.5 w-2.5 rounded-sm"
                        style={{ backgroundColor: seg.color }}
                      />
                      {locLabel} ({pct.toFixed(1)}%)
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-[#08111a] dark:text-slate-300">
            <span className="font-semibold text-slate-900 dark:text-white">{dict.workspace.formula}: </span>
            <span dir="ltr" className="font-mono text-slate-700 dark:text-amber-300">
              {calc.formula}
            </span>
          </div>

          {calc.examples.length > 0 && (
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                {dict.workspace.workedExamples}:
              </span>
              {calc.examples.map((ex) => (
                <Link
                  prefetch={false}
                  key={ex.slug}
                  href={`/${locale}/calculators/${calc.slug}/examples/${ex.slug}`}
                  className="text-sky-700 underline-offset-2 hover:underline dark:text-amber-400"
                >
                  {locale === "ar" && ex.titleAr
                    ? ex.titleAr
                    : locale === "bn"
                      ? translateCalcLabelToBengali(ex.title)
                      : locale === "id"
                        ? translateCalcLabelToIndonesian(ex.title)
                        : locale === "ur"
                          ? translateCalcLabelToUrdu(ex.title)
                          : locale === "ru"
                            ? translateCalcLabelToRussian(ex.title)
                            : ex.title}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
      )}

      {result.schedule && result.schedule.rows.length > 0 && (
        <div className="mt-8 border-t border-slate-200 pt-6 dark:border-slate-800">
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {dict.workspace.schedule}
          </h3>
          <div className="max-h-72 overflow-auto rounded-lg border border-slate-200 dark:border-slate-800 print:max-h-none print:overflow-visible">
            <table className="w-full text-left text-xs tabular-nums" dir="ltr">
              <thead className="sticky top-0 bg-slate-100 text-slate-700 dark:bg-[#08111a] dark:text-slate-300">
                <tr>
                  {result.schedule.headers.map((h) => (
                    <th key={h} className="whitespace-nowrap px-3 py-2.5 font-semibold">
                      {getLocalizedScheduleHeader(h, locale)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {result.schedule.rows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-900/50">
                    {row.map((cell, cIdx) => {
                      const displayCell =
                        locale === "ur"
                          ? translateCalcValueToUrdu(cell)
                          : locale === "ru"
                            ? translateCalcValueToRussian(cell)
                            : cell;
                      const cellIsUr = locale === "ur" && /[\u0600-\u06FF]/.test(displayCell);
                      return (
                      <td
                        key={cIdx}
                        dir={cellIsUr ? "rtl" : undefined}
                        className={`whitespace-nowrap px-3 py-2 text-slate-800 dark:text-slate-200 ${cellIsUr ? "" : "font-mono"}`}
                      >
                        {displayCell}
                      </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {relatedCalcs.length > 0 && (
        <div className="fx-no-print mt-8 border-t border-slate-200 pt-6 dark:border-slate-800">
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {homeUi.relatedToolsTitle}
          </h3>
          <div className="grid gap-3 sm:grid-cols-3">
            {relatedCalcs.map((rel) => (
              <Link
                prefetch={false}
                key={rel.slug}
                href={`/${locale}/calculators/${rel.slug}`}
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 transition-colors hover:border-amber-500/60 dark:border-slate-800 dark:bg-[#08111a]/70 dark:hover:border-amber-400/50"
              >
                <CalculatorIcon slug={rel.slug} category={rel.category} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {dict.categories[rel.category]}
                  </div>
                  <div className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                    {getLocalizedCalcName(rel.slug, locale, rel.name, rel.nameAr)}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      <p className="mt-6 text-xs text-slate-500 dark:text-slate-400">{dict.workspace.disclaimer}</p>
      {qrUrl && <QrShareModal url={qrUrl} title={localizedName} onClose={() => setQrUrl(null)} />}
      {embedModalOpen && (
        <EmbedCustomizerModal
          calcSlug={calc.slug}
          calcTitle={localizedName}
          locale={locale}
          onClose={() => setEmbedModalOpen(false)}
          onCopied={(msg) => showToast(msg)}
        />
      )}
    </div>
  );
}
