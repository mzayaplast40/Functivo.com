"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { GLOBAL_CALCULATORS } from "@/lib/calculators";
import { CalculatorIcon } from "@/components/CalculatorIcon";
import { NeumorphicSearchInput } from "@/components/NeumorphicSearchInput";
import { getLocalizedCalcDescription, getLocalizedCalcName } from "@/i18n/calculator-copy";
import { getProductivityUiStrings } from "@/i18n/productivity-ui";
import { getPhase3UiStrings } from "@/i18n/phase3-ui";
import { LOCALES, LOCALE_CODES, TRANSLATIONS, type LocaleCode } from "@/i18n/translations";
import { evaluateInstantSearchMath } from "@/lib/instant-math";
import { LIVE_VIRAL_CALCULATORS } from "@/lib/viralDailyCalculators";
import { getViralDisplayMeta } from "@/lib/viral/viralTitleHelper";
import { VIRAL_SEARCH_ALIASES } from "@/lib/viral/viralSearchAliases";

import { OPEN_GLOBAL_SEARCH_EVENT } from "@/lib/search-events";
export { OPEN_GLOBAL_SEARCH_EVENT };
const HISTORY_STORAGE_KEY = "fx-search-history";

interface HistoryEntry {
  query: string;
  mathResult?: string;
}

interface SearchIndexEntry {
  slug: string;
  category: string;
  title: string;
  desc: string;
  searchText: string;
  lowerTitle: string;
  isViral: boolean;
}

function detectLocale(pathname: string | null): LocaleCode {
  if (!pathname) return "en";
  const seg = pathname.split("/").filter(Boolean)[0]?.toLowerCase();
  if (seg && (LOCALE_CODES as readonly string[]).includes(seg)) {
    return seg as LocaleCode;
  }
  return "en";
}

function readHistory(): HistoryEntry[] {
  try {
    const raw = JSON.parse(localStorage.getItem(HISTORY_STORAGE_KEY) || "[]");
    if (!Array.isArray(raw)) return [];
    return raw
      .filter((item): item is HistoryEntry => Boolean(item && typeof item.query === "string"))
      .slice(0, 5);
  } catch {
    return [];
  }
}

export function GlobalCommandSearch({ initialOpen = false }: { initialOpen?: boolean }) {
  const pathname = usePathname();
  const locale = useMemo(() => detectLocale(pathname), [pathname]);
  const dict = TRANSLATIONS[locale];
  const meta = LOCALES[locale];
  const productivityUi = useMemo(() => getProductivityUiStrings(locale), [locale]);
  const p3 = useMemo(() => getPhase3UiStrings(locale), [locale]);

  const [open, setOpen] = useState(initialOpen);
  const [query, setQuery] = useState("");
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [copiedInstant, setCopiedInstant] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === "Escape" && open) {
        setOpen(false);
      }
    };
    const onOpenEvent = () => setOpen(true);

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener(OPEN_GLOBAL_SEARCH_EVENT, onOpenEvent);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener(OPEN_GLOBAL_SEARCH_EVENT, onOpenEvent);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      setHistory(readHistory());
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  const recordHistory = (entryQuery: string, mathResult?: string) => {
    const clean = entryQuery.trim();
    if (!clean) return;
    setHistory((prev) => {
      const next: HistoryEntry[] = [
        { query: clean, mathResult },
        ...prev.filter((h) => h.query.toLowerCase() !== clean.toLowerCase()),
      ].slice(0, 5);
      try {
        localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const clearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  };

  const searchIndex = useMemo<SearchIndexEntry[]>(() => {
    const bySlug = new Map<string, SearchIndexEntry>();
    const viralBySlug = new Map(
      LIVE_VIRAL_CALCULATORS.map((item) => [item.existingSlug ?? item.targetSlug, item])
    );

    for (const c of GLOBAL_CALCULATORS) {
      const viralEntry = viralBySlug.get(c.slug);
      const viralMeta = viralEntry ? getViralDisplayMeta(viralEntry, locale) : null;
      const locName = viralMeta?.title ?? getLocalizedCalcName(c.slug, locale, c.name, c.nameAr);
      const locDesc = viralMeta?.shortDesc ?? getLocalizedCalcDescription(c.slug, locale, c.description, c.descriptionAr);
      const aliases = VIRAL_SEARCH_ALIASES[c.slug];
      const aliasTokens = aliases
        ? [...aliases.en, ...(aliases[locale] ?? [])].join(" ")
        : "";
      const searchText = [
        locName,
        locDesc,
        c.name,
        c.description,
        c.nameAr ?? "",
        c.slug,
        c.formula,
        aliasTokens,
        (c.keywords ?? []).join(" "),
        (c.tags ?? []).join(" "),
      ]
        .join(" ")
        .toLowerCase();
      bySlug.set(c.slug, {
        slug: c.slug,
        category: c.category,
        title: locName,
        desc: locDesc,
        searchText,
        lowerTitle: locName.toLowerCase(),
        isViral: Boolean(viralEntry),
      });
    }

    // Add any dedicated standalone viral routes (e.g. random-picker-wheel-dice) without duplicating catalog entries.
    for (const v of LIVE_VIRAL_CALCULATORS) {
      const slug = v.existingSlug ?? v.targetSlug;
      if (bySlug.has(slug)) continue;
      const vMeta = getViralDisplayMeta(v, locale);
      const aliases = VIRAL_SEARCH_ALIASES[slug];
      const aliasTokens = aliases
        ? [...aliases.en, ...(aliases[locale] ?? [])].join(" ")
        : "";
      bySlug.set(slug, {
        slug,
        category: v.category,
        title: vMeta.title,
        desc: vMeta.shortDesc,
        searchText: [vMeta.title, vMeta.shortDesc, slug, aliasTokens].join(" ").toLowerCase(),
        lowerTitle: vMeta.title.toLowerCase(),
        isViral: true,
      });
    }

    return Array.from(bySlug.values());
  }, [locale]);

  const instantMath = useMemo(() => evaluateInstantSearchMath(query), [query]);

  const filteredCalcs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      const viralFirst = searchIndex.filter((e) => e.isViral).slice(0, 12);
      return viralFirst.length >= 12 ? viralFirst : searchIndex.slice(0, 12);
    }

    const scored: Array<{ entry: SearchIndexEntry; score: number }> = [];
    for (const entry of searchIndex) {
      if (!entry.searchText.includes(q)) continue;
      let score = 0;
      if (entry.lowerTitle === q) score += 1000;
      else if (entry.lowerTitle.startsWith(q)) score += 500;
      else if (entry.lowerTitle.includes(q)) score += 250;
      if (entry.slug.toLowerCase() === q) score += 300;
      else if (entry.slug.toLowerCase().includes(q)) score += 100;
      if (entry.isViral) score += 50;
      scored.push({ entry, score });
    }

    scored.sort((a, b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title));
    return scored.slice(0, 24).map((s) => s.entry);
  }, [query, searchIndex]);

  const handleCopyInstant = async () => {
    if (!instantMath) return;
    try {
      await navigator.clipboard.writeText(instantMath.copyText);
      recordHistory(query, instantMath.formatted);
      setCopiedInstant(true);
      setTimeout(() => setCopiedInstant(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  if (!open) return null;

  return (
    <div
      dir={meta.dir}
      role="dialog"
      aria-modal="true"
      aria-label={dict.nav.searchButton}
      onClick={() => setOpen(false)}
      className="fx-no-print fixed inset-0 z-[120] flex items-start justify-center bg-slate-950/65 p-4 pt-16 backdrop-blur-sm sm:pt-20"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-[#0d1924]"
      >
        <div className="flex items-center gap-2.5 border-b border-slate-200 p-3 dark:border-slate-800">
          <div className="min-w-0 flex-1">
            <NeumorphicSearchInput
              ref={inputRef}
              size="lg"
              value={query}
              onChange={setQuery}
              placeholder={p3.searchEmptyPrompt}
              clearLabel={p3.searchHistoryClear}
            />
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="shrink-0 rounded-lg border border-slate-300/80 bg-white/80 px-2.5 py-2 font-mono text-[10px] font-semibold text-slate-600 transition-colors hover:bg-slate-100 dark:border-white/10 dark:bg-[#08111a] dark:text-slate-300 dark:hover:bg-slate-800"
          >
            ESC
          </button>
        </div>

        <div className="max-h-[65vh] space-y-3 overflow-y-auto p-3">
          {instantMath && (
            <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-amber-500/45 bg-amber-50/90 px-3.5 py-2.5 dark:border-amber-400/40 dark:bg-amber-500/10">
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-wide text-amber-800 dark:text-amber-300">
                  {productivityUi.instantCalcLabel}
                </div>
                <div dir="ltr" className="mt-0.5 flex flex-wrap items-baseline gap-1.5 font-mono tabular-nums">
                  <span className="text-xs text-slate-600 dark:text-slate-300">{instantMath.expression} =</span>
                  <span className="text-lg font-bold text-slate-950 dark:text-amber-300">{instantMath.formatted}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopyInstant}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400"
              >
                {copiedInstant ? productivityUi.instantCalcCopied : productivityUi.instantCalcCopy}
              </button>
            </div>
          )}

          {!query.trim() && history.length > 0 && (
            <div className="space-y-1.5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-2.5 dark:border-slate-800 dark:bg-[#08111a]/70">
              <div className="flex items-center justify-between px-1">
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {p3.searchHistoryLabel}
                </span>
                <button
                  type="button"
                  onClick={clearHistory}
                  className="text-[11px] font-medium text-amber-700 hover:underline dark:text-amber-400"
                >
                  {p3.searchHistoryClear}
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {history.map((item) => (
                  <button
                    key={item.query}
                    type="button"
                    onClick={() => setQuery(item.query)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-700 transition-colors hover:border-amber-500/60 hover:text-slate-950 dark:border-slate-700 dark:bg-[#0d1924] dark:text-slate-200 dark:hover:border-amber-400/60"
                  >
                    <span dir="ltr" className="max-w-[160px] truncate font-mono">
                      {item.query}
                    </span>
                    {item.mathResult && (
                      <span dir="ltr" className="font-mono text-[11px] font-bold text-amber-700 dark:text-amber-300">
                        = {item.mathResult}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-1">
            {filteredCalcs.length === 0 ? (
              <p className="px-3 py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                {p3.searchNoResults}
              </p>
            ) : (
              filteredCalcs.map((c) => (
                <Link
                  prefetch={false}
                  key={c.slug}
                  href={`/${locale}/calculators/${c.slug}`}
                  onClick={() => {
                    if (query.trim()) {
                      recordHistory(query.trim(), instantMath?.formatted);
                    }
                    setOpen(false);
                  }}
                  className="flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-sm transition-colors hover:bg-slate-100 dark:hover:bg-slate-800/80"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <CalculatorIcon slug={c.slug} category={c.category as never} size="sm" />
                    <span className="truncate font-medium text-slate-900 dark:text-white">
                      {c.title}
                    </span>
                  </span>
                  <span className="shrink-0 text-[11px] text-slate-500 dark:text-slate-400">
                    {dict.categories[c.category as keyof typeof dict.categories]}
                  </span>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
