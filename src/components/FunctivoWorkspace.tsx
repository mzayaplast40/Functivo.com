"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { HeroPrismBackdrop } from "@/components/HeroPrismBackdrop";
import { NeumorphicSearchInput } from "@/components/NeumorphicSearchInput";
import { CalculatorIcon } from "@/components/CalculatorIcon";
import { DailyArcadeChallenge } from "@/components/DailyArcadeChallenge";
import { FlagshipShowcase } from "@/components/FlagshipShowcase";
import {
  ALL_CATEGORIES,
  GLOBAL_CALCULATORS,
  type CategoryId,
} from "@/lib/calculators";
import {
  ARCADE_CATALOG,
  getLocalizedGame,
  getLocalizedPuzzle,
  getPuzzleImageSrc,
  PUZZLES_CATALOG,
} from "@/lib/games-and-puzzles";
import {
  getLocalizedCalcDescription,
  getLocalizedCalcName,
} from "@/i18n/calculator-copy";
import { LOCALES, TRANSLATIONS, type LocaleCode } from "@/i18n/translations";
import { evaluateInstantSearchMath } from "@/lib/instant-math";
import { OPEN_GLOBAL_SEARCH_EVENT } from "@/lib/search-events";
import type { SavedSnapshot } from "@/components/CalculatorWorkspace";

export type WorkspaceSection = "home" | "calculators" | "games" | "puzzles" | "saved";

interface FunctivoWorkspaceProps {
  locale: LocaleCode;
  initialSection?: WorkspaceSection;
  initialCategory?: "all" | CategoryId;
}

const SNAPSHOTS_STORAGE_KEY = "fx-saved-snapshots";

export function FunctivoWorkspace({
  locale,
  initialSection = "home",
  initialCategory = "all",
}: FunctivoWorkspaceProps) {
  const dict = TRANSLATIONS[locale];
  const meta = LOCALES[locale];
  const isRtl = meta.dir === "rtl";

  const [section] = useState<WorkspaceSection>(initialSection);
  const [selectedCategory, setSelectedCategory] = useState<"all" | CategoryId>(initialCategory);
  const [query, setQuery] = useState("");
  const [savedSnapshots, setSavedSnapshots] = useState<SavedSnapshot[]>([]);

  useEffect(() => {
    setSelectedCategory(initialCategory);
  }, [initialCategory]);

  useEffect(() => {
    if (section !== "saved") return;
    try {
      const raw = JSON.parse(localStorage.getItem(SNAPSHOTS_STORAGE_KEY) || "[]");
      if (Array.isArray(raw)) {
        setSavedSnapshots(raw);
      }
    } catch {
      setSavedSnapshots([]);
    }
  }, [section]);

  const instantMath = useMemo(() => {
    if (!query.trim()) return null;
    return evaluateInstantSearchMath(query);
  }, [query]);

  const localizedCalcs = useMemo(
    () =>
      GLOBAL_CALCULATORS.map((calc) => ({
        calc,
        title: getLocalizedCalcName(calc.slug, locale, calc.name, calc.nameAr),
        description: getLocalizedCalcDescription(
          calc.slug,
          locale,
          calc.description,
          calc.descriptionAr
        ),
      })),
    [locale]
  );

  const filteredCalcs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return localizedCalcs.filter(({ calc, title, description }) => {
      if (
        selectedCategory !== "all" &&
        calc.category !== selectedCategory &&
        !calc.tags?.includes(selectedCategory)
      ) {
        return false;
      }
      if (!q) return true;
      return (
        title.toLowerCase().includes(q) ||
        description.toLowerCase().includes(q) ||
        calc.slug.toLowerCase().includes(q) ||
        calc.category.toLowerCase().includes(q) ||
        Boolean(calc.tags?.some((t) => t.toLowerCase().includes(q))) ||
        Boolean(calc.keywords?.some((k) => k.toLowerCase().includes(q)))
      );
    });
  }, [localizedCalcs, selectedCategory, query]);

  const localizedGames = useMemo(
    () => ARCADE_CATALOG.map((g) => getLocalizedGame(g, locale)),
    [locale]
  );

  const filteredGames = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return localizedGames;
    return localizedGames.filter(
      (g) =>
        g.title.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q) ||
        g.description.toLowerCase().includes(q)
    );
  }, [localizedGames, query]);

  const localizedPuzzles = useMemo(
    () => PUZZLES_CATALOG.map((p) => getLocalizedPuzzle(p, locale)),
    [locale]
  );

  const filteredPuzzles = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return localizedPuzzles;
    return localizedPuzzles.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.prompt.toLowerCase().includes(q)
    );
  }, [localizedPuzzles, query]);

  const handleRemoveSnapshot = (id: string) => {
    setSavedSnapshots((prev) => {
      const next = prev.filter((item) => item.id !== id);
      try {
        localStorage.setItem(SNAPSHOTS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const handleClearSnapshots = () => {
    setSavedSnapshots([]);
    try {
      localStorage.removeItem(SNAPSHOTS_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  };

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: GLOBAL_CALCULATORS.length };
    for (const c of GLOBAL_CALCULATORS) {
      counts[c.category] = (counts[c.category] || 0) + 1;
      if (c.tags) {
        for (const t of c.tags) {
          if (t !== c.category) {
            counts[t] = (counts[t] || 0) + 1;
          }
        }
      }
    }
    return counts;
  }, []);

  return (
    <div
      dir={meta.dir}
      className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#08111a] dark:text-slate-100"
    >
      <SiteHeader
        locale={locale}
        dict={dict}
        onOpenSearch={() => window.dispatchEvent(new Event(OPEN_GLOBAL_SEARCH_EVENT))}
      />

      {section === "home" && (
        <section className="relative overflow-hidden border-b border-slate-200 bg-white py-16 dark:border-slate-800 dark:bg-[#08111a] sm:py-24">
          <HeroPrismBackdrop />
          <div className="relative z-10 mx-auto max-w-4xl space-y-6 px-5 text-center">
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-5xl">
              {dict.hero.title}
            </h1>
            <p className="mx-auto max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
              {dict.hero.subtitle}
            </p>
            <div className="mx-auto max-w-xl">
              <NeumorphicSearchInput
                value={query}
                onChange={setQuery}
                placeholder={
                  locale === "ar"
                    ? "ابحث عن حاسبة، لغز، لعبة، أو اكتب عملية حسابية..."
                    : locale === "ur"
                      ? "کیلکولیٹر، پہیلی یا گیم تلاش کریں، یا 15% * 240 لکھیں..."
                      : locale === "it"
                        ? "Cerca calcolatrici, enigmi, giochi o scrivi 15% * 240..."
                        : locale === "bn"
                          ? "ক্যালকুলেটর, ধাঁধা, গেম খুঁজুন বা লিখুন 15% * 240..."
                          : locale === "id"
                            ? "Cari kalkulator, teka-teki, permainan, atau ketik 15% * 240..."
                            : "Search calculators, puzzles, games, or type 15% * 240..."
                }
                clearLabel={locale === "ar" ? "مسح" : locale === "ur" ? "صاف کریں" : locale === "it" ? "Cancella" : locale === "bn" ? "মুছুন" : locale === "id" ? "Hapus" : "Clear"}
              />
              {instantMath && (
                <div className="mt-3 flex items-center justify-between rounded-xl border border-amber-500/40 bg-amber-50/90 px-4 py-2.5 text-sm dark:border-amber-400/40 dark:bg-amber-500/10">
                  <span className="font-mono text-xs text-slate-600 dark:text-slate-300" dir="ltr">
                    {instantMath.expression} =
                  </span>
                  <span className="font-mono text-base font-bold tabular-nums text-amber-800 dark:text-amber-300" dir="ltr">
                    {instantMath.formatted}
                  </span>
                </div>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href={`/${locale}/calculators`}
                className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400"
              >
                {dict.nav.calculators} ({GLOBAL_CALCULATORS.length})
              </Link>
              <Link
                href={`/${locale}/puzzles`}
                className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-[#0d1924] dark:text-slate-100 dark:hover:bg-slate-800"
              >
                {dict.nav.puzzles} ({PUZZLES_CATALOG.length})
              </Link>
              <Link
                href={`/${locale}/games`}
                className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-[#0d1924] dark:text-slate-100 dark:hover:bg-slate-800"
              >
                {dict.nav.games} ({ARCADE_CATALOG.length})
              </Link>
            </div>
          </div>
        </section>
      )}

      <main className="mx-auto max-w-7xl space-y-12 px-5 py-10">
        {section === "home" && <FlagshipShowcase locale={locale} />}
        {(section === "home" || section === "calculators") && (
          <section className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
                  {dict.nav.calculators}
                </h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 tabular-nums">
                  {filteredCalcs.length} / {GLOBAL_CALCULATORS.length}
                </p>
              </div>
              {section === "calculators" && (
                <div className="w-full max-w-sm">
                  <NeumorphicSearchInput
                    value={query}
                    onChange={setQuery}
                    placeholder={
                      locale === "ar"
                        ? "تصفية الحاسبات..."
                        : locale === "ur"
                          ? "کیلکولیٹر فلٹر کریں..."
                          : locale === "it"
                            ? "Filtra calcolatrici..."
                            : locale === "bn"
                              ? "ক্যালকুলেটর ফিল্টার করুন..."
                              : locale === "id"
                                ? "Saring kalkulator..."
                                : "Filter calculators..."
                    }
                    clearLabel={locale === "ar" ? "مسح" : locale === "ur" ? "صاف کریں" : locale === "it" ? "Cancella" : locale === "bn" ? "মুছুন" : locale === "id" ? "Hapus" : "Clear"}
                  />
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedCategory("all")}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  selectedCategory === "all"
                    ? "border-amber-500 bg-amber-500 text-slate-950"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-[#0d1924] dark:text-slate-300 dark:hover:bg-slate-800"
                }`}
              >
                {dict.categories.all} ({categoryCounts.all || 0})
              </button>
              {ALL_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    selectedCategory === cat
                      ? "border-amber-500 bg-amber-500 text-slate-950"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-[#0d1924] dark:text-slate-300 dark:hover:bg-slate-800"
                  }`}
                >
                  {dict.categories[cat]} ({categoryCounts[cat] || 0})
                </button>
              ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {(section === "home" && !query.trim() && selectedCategory === "all"
                ? [
                    ...filteredCalcs.filter(({ calc }) => calc.featured),
                    ...filteredCalcs.filter(({ calc }) => !calc.featured),
                  ].slice(0, 16)
                : filteredCalcs
              ).map(({ calc, title, description }) => (
                <Link
                  key={calc.slug}
                  prefetch={false}
                  href={`/${locale}/calculators/${calc.slug}`}
                  className="group flex flex-col gap-2.5 rounded-xl border border-slate-200 bg-white p-4 transition-all hover:border-amber-500/60 hover:shadow-md dark:border-slate-800 dark:bg-[#0d1924] dark:hover:border-amber-400/50"
                >
                  <div className="flex items-start gap-3">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-500/10 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                      <CalculatorIcon slug={calc.slug} category={calc.category} size="sm" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-semibold text-slate-900 group-hover:text-amber-700 dark:text-white dark:group-hover:text-amber-300">
                        {title}
                      </h3>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {dict.categories[calc.category]}
                      </div>
                    </div>
                  </div>
                  <p className="line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {description}
                  </p>
                </Link>
              ))}
            </div>

            {section === "home" && !query.trim() && selectedCategory === "all" && filteredCalcs.length > 16 && (
              <div className="text-center">
                <Link
                  href={`/${locale}/calculators`}
                  className="inline-flex items-center rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-[#0d1924] dark:text-slate-100 dark:hover:bg-slate-800"
                >
                  {dict.nav.calculators} ({GLOBAL_CALCULATORS.length}) {isRtl ? "←" : "→"}
                </Link>
              </div>
            )}
          </section>
        )}

        {section === "home" && <DailyArcadeChallenge locale={locale} />}

        {(section === "home" || section === "games") && (
          <section className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
                  {dict.games.title}
                </h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  {dict.games.subtitle}
                </p>
              </div>
              {section === "games" && (
                <div className="w-full max-w-sm">
                  <NeumorphicSearchInput
                    value={query}
                    onChange={setQuery}
                    placeholder={
                      locale === "ar"
                        ? "ابحث في الألعاب..."
                        : locale === "ur"
                          ? "گیمز تلاش کریں..."
                          : locale === "it"
                            ? "Cerca giochi..."
                            : locale === "bn"
                              ? "গেমস খুঁজুন..."
                              : locale === "id"
                                ? "Cari permainan..."
                                : "Search games..."
                    }
                    clearLabel={locale === "ar" ? "مسح" : locale === "ur" ? "صاف کریں" : locale === "it" ? "Cancella" : locale === "bn" ? "মুছুন" : locale === "id" ? "Hapus" : "Clear"}
                  />
                </div>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {(section === "home" ? filteredGames.slice(0, 8) : filteredGames).map((game) => (
                <Link
                  key={game.slug}
                  prefetch={false}
                  href={`/${locale}/games/${game.slug}`}
                  className="group overflow-hidden rounded-xl border border-slate-200 bg-white transition-all hover:border-amber-500/60 hover:shadow-md dark:border-slate-800 dark:bg-[#0d1924] dark:hover:border-amber-400/50"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100 dark:bg-[#08111a]">
                    <img
                      src={game.art}
                      alt={game.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="space-y-1 p-4">
                    <div className="text-[11px] font-medium text-amber-700 dark:text-amber-400">
                      {game.category}
                    </div>
                    <h3 className="truncate text-sm font-bold text-slate-900 dark:text-white">
                      {game.title}
                    </h3>
                    <p className="line-clamp-2 text-xs text-slate-600 dark:text-slate-300">
                      {game.description}
                    </p>
                  </div>
                </Link>
              ))}
            </div>

            {section === "home" && (
              <div className="text-center">
                <Link
                  href={`/${locale}/games`}
                  className="inline-flex items-center rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-[#0d1924] dark:text-slate-100 dark:hover:bg-slate-800"
                >
                  {dict.nav.games} ({ARCADE_CATALOG.length}) {isRtl ? "←" : "→"}
                </Link>
              </div>
            )}
          </section>
        )}

        {(section === "home" || section === "puzzles") && (
          <section className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
                  {dict.puzzles.title}
                </h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  {dict.puzzles.subtitle}
                </p>
              </div>
              {section === "puzzles" && (
                <div className="w-full max-w-sm">
                  <NeumorphicSearchInput
                    value={query}
                    onChange={setQuery}
                    placeholder={
                      locale === "ar"
                        ? "ابحث في الألغاز..."
                        : locale === "ur"
                          ? "پہیلیاں تلاش کریں..."
                          : locale === "it"
                            ? "Cerca enigmi..."
                            : locale === "bn"
                              ? "ধাঁধা খুঁজুন..."
                              : locale === "id"
                                ? "Cari teka-teki..."
                                : "Search puzzles..."
                    }
                    clearLabel={locale === "ar" ? "مسح" : locale === "ur" ? "صاف کریں" : locale === "it" ? "Cancella" : locale === "bn" ? "মুছুন" : locale === "id" ? "Hapus" : "Clear"}
                  />
                </div>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {(section === "home" ? filteredPuzzles.slice(0, 8) : filteredPuzzles).map((puzzle) => (
                <Link
                  key={puzzle.slug}
                  prefetch={false}
                  href={`/${locale}/puzzles/${puzzle.slug}`}
                  className="group overflow-hidden rounded-xl border border-slate-200 bg-white transition-all hover:border-amber-500/60 hover:shadow-md dark:border-slate-800 dark:bg-[#0d1924] dark:hover:border-amber-400/50"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100 dark:bg-[#08111a]">
                    <img
                      src={getPuzzleImageSrc(puzzle.fileStem, locale)}
                      alt={puzzle.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="space-y-1 p-4">
                    <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                      <span>{puzzle.category}</span>
                      <span dir="ltr" className="font-mono font-semibold tabular-nums">
                        #{String(puzzle.number).padStart(3, "0")}
                      </span>
                    </div>
                    <h3 className="truncate text-sm font-bold text-slate-900 dark:text-white">
                      {puzzle.title}
                    </h3>
                    <p className="line-clamp-2 text-xs text-slate-600 dark:text-slate-300">
                      {puzzle.prompt}
                    </p>
                  </div>
                </Link>
              ))}
            </div>

            {section === "home" && (
              <div className="text-center">
                <Link
                  href={`/${locale}/puzzles`}
                  className="inline-flex items-center rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-[#0d1924] dark:text-slate-100 dark:hover:bg-slate-800"
                >
                  {dict.nav.puzzles} ({PUZZLES_CATALOG.length}) {isRtl ? "←" : "→"}
                </Link>
              </div>
            )}
          </section>
        )}

        {section === "saved" && (
          <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
                  {dict.workspace.compareTitle}
                </h1>
              </div>
              {savedSnapshots.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearSnapshots}
                  className="rounded-lg border border-rose-300 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-300 dark:hover:bg-rose-950/40"
                >
                  {locale === "ar" ? "مسح الكل" : locale === "ur" ? "سب صاف کریں" : locale === "it" ? "Cancella tutto" : locale === "bn" ? "সব মুছে ফেলুন" : locale === "id" ? "Hapus Semua" : "Clear All"}
                </button>
              )}
            </div>

            {savedSnapshots.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600 dark:border-slate-700 dark:bg-[#0d1924] dark:text-slate-300">
                <p>{dict.workspace.compareEmpty}</p>
                <Link
                  href={`/${locale}/calculators`}
                  className="mt-4 inline-block rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-amber-500 dark:text-slate-950"
                >
                  {dict.nav.calculators}
                </Link>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {savedSnapshots.map((snap) => (
                  <div
                    key={snap.id}
                    className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          href={`/${locale}/calculators/${snap.slug}`}
                          className="text-sm font-bold text-slate-900 hover:underline dark:text-white"
                        >
                          {snap.name}
                        </Link>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {snap.savedAt}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveSnapshot(snap.id)}
                        className="rounded px-2 py-1 text-xs text-slate-400 hover:bg-slate-100 hover:text-rose-600 dark:hover:bg-slate-800"
                      >
                        ✕
                      </button>
                    </div>
                    <dl className="space-y-1.5 border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
                      {snap.metrics.map((m) => (
                        <div key={m.label} className="flex items-center justify-between gap-2">
                          <dt className="text-slate-500 dark:text-slate-400">{m.label}</dt>
                          <dd className="font-mono font-semibold tabular-nums text-slate-900 dark:text-amber-300">
                            {m.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      <SiteFooter locale={locale} dict={dict} />
    </div>
  );
}
