"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { SiteHeader, THEME_CHANGE_EVENT, THEME_STORAGE_KEY } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { CalculatorWorkspace, type SavedSnapshot } from "@/components/CalculatorWorkspace";
import { CalculatorIcon } from "@/components/CalculatorIcon";
import { SharePrintActions } from "@/components/SharePrintActions";
import { HeroPrismBackdrop } from "@/components/HeroPrismBackdrop";
import { AdSlot } from "@/components/AdSlot";
import { OPEN_GLOBAL_SEARCH_EVENT } from "@/lib/search-events";
import { ALL_CATEGORIES, GLOBAL_CALCULATORS, getCalculatorBySlug, type CategoryId } from "@/lib/calculators";
import {
  ARCADE_CATALOG,
  checkPuzzleAnswer,
  getLocalizedGame,
  getLocalizedPuzzle,
  getPuzzleImageSrc,
  getPuzzleOfTheDay,
  PUZZLE_CATEGORIES,
  PUZZLES_CATALOG,
  type PuzzleCategoryId,
} from "@/lib/games-and-puzzles";
import { getPuzzleUiStrings } from "@/i18n/puzzle-ui";
import { usePuzzleProgress } from "@/lib/puzzle-progress";
import {
  PuzzleChallengeBar,
  PuzzleShareResultCard,
  usePuzzleTimer,
} from "@/components/PuzzleChallengeControls";
import { getHomeUiStrings } from "@/i18n/home-ui";
import { MATH_GAMES_STAGE1_UI } from "@/i18n/math-games-stage1-copy";
import { MATH_GAMES_STAGE2_UI } from "@/i18n/math-games-stage2-copy";
import { MATH_GAMES_STAGE3_UI } from "@/i18n/math-games-stage3-copy";
import { MATH_GAMES_STAGE4_UI } from "@/i18n/math-games-stage4-copy";
import { MATH_GAMES_STAGE5_UI } from "@/i18n/math-games-stage5-copy";
import { MATH_GAMES_STAGE6_UI } from "@/i18n/math-games-stage6-copy";
import { MATH_GAMES_STAGE7_UI } from "@/i18n/math-games-stage7-copy";
import { MATH_GAMES_STAGE8_UI } from "@/i18n/math-games-stage8-copy";
import { MATH_GAMES_STAGE9_UI } from "@/i18n/math-games-stage9-copy";
import { MATH_GAMES_STAGE10_UI } from "@/i18n/math-games-stage10-copy";
import { MATH_GAMES_STAGE11_UI } from "@/i18n/math-games-stage11-copy";
import { MATH_GAMES_STAGE12_UI } from "@/i18n/math-games-stage12-copy";
import { getProductivityUiStrings } from "@/i18n/productivity-ui";
import { getPhase3UiStrings } from "@/i18n/phase3-ui";
import { NeumorphicSearchInput } from "@/components/NeumorphicSearchInput";
import { getLocalizedCalcDescription, getLocalizedCalcName, getLocalizedThemeLabel } from "@/i18n/calculator-copy";
import { LOCALES, LOCALE_CODES, TRANSLATIONS, type LocaleCode, type UIDictionary } from "@/i18n/translations";
import { FX_CURRENCY_EVENT, FX_CURRENCY_STORAGE_KEY } from "@/i18n/world-currencies";
import { evaluateInstantSearchMath } from "@/lib/instant-math";

const GAMES_SEARCH_PLACEHOLDER: Record<LocaleCode, string> = {
  en: "Search 80 Brain Arena games by title or skill...",
  ar: "ابحث في 80 لعبة بالعنوان أو المهارة...",
  es: "Buscar entre 80 juegos por título o categoría...",
  fr: "Rechercher parmi 80 jeux par titre ou catégorie...",
  de: "80 Denkspiele nach Titel oder Kategorie suchen...",
  pt: "Buscar entre 80 jogos por título ou categoria...",
  "pt-pt": "Pesquisar 80 jogos por título ou categoria...",
  tr: "80 zeka oyunu içinde başlık veya beceri ara...",
  zh: "按名称或类型搜索 80 款脑力竞技游戏...",
  ru: "Поиск среди 80 игр по названию или жанру...",
  hi: "शीर्षक या कौशल से 80 गेम खोजें...",
  ja: "タイトルやジャンルで80ゲームを検索...",
};

const DailyArcadeChallenge = dynamic(
  () => import("@/components/DailyArcadeChallenge").then((m) => m.DailyArcadeChallenge),
  { ssr: false }
);

const Game2048 = dynamic(() => import("@/components/PlayableArcade").then((m) => m.Game2048), { ssr: false });
const GameMake24 = dynamic(() => import("@/components/PlayableArcade").then((m) => m.GameMake24), { ssr: false });
const GameMinesweeper = dynamic(() => import("@/components/PlayableArcade").then((m) => m.GameMinesweeper), { ssr: false });
const GameSudoku = dynamic(() => import("@/components/PlayableArcade").then((m) => m.GameSudoku), { ssr: false });
const GameTicTacToe = dynamic(() => import("@/components/PlayableArcade").then((m) => m.GameTicTacToe), { ssr: false });
const GameTowerOfHanoi = dynamic(() => import("@/components/PlayableArcade").then((m) => m.GameTowerOfHanoi), { ssr: false });

const FLAGSHIP_SLUGS = [
  "compound-interest",
  "mortgage-loan",
  "currency-converter",
  "solar-pv-sizing",
  "website-earnings",
  "flight-duration",
  "bmi-body-fat",
  "business-days",
];

const HOME_GAME_SPOTLIGHT_SLUGS = new Set([
  "2048",
  "chess",
  "sudoku",
  "make-24",
]);

interface FunctivoWorkspaceProps {
  locale: LocaleCode;
  initialSection?: "home" | "calculators" | "games" | "puzzles" | "saved";
  initialCategory?: "all" | CategoryId;
}

export function FunctivoWorkspace({
  locale,
  initialSection = "home",
  initialCategory = "all",
}: FunctivoWorkspaceProps) {
  const router = useRouter();
  const dict = TRANSLATIONS[locale];
  const meta = LOCALES[locale];
  const homeUi = getHomeUiStrings(locale);
  const productivityUi = useMemo(() => getProductivityUiStrings(locale), [locale]);
  const p3 = useMemo(() => getPhase3UiStrings(locale), [locale]);

  const [category, setCategory] = useState<"all" | CategoryId>(initialCategory);
  const [query, setQuery] = useState("");
  const [gameQuery, setGameQuery] = useState("");
  const [selectedSlug, setSelectedSlug] = useState(() => {
    if (initialCategory !== "all") {
      return GLOBAL_CALCULATORS.find((c) => c.category === initialCategory)?.slug || GLOBAL_CALCULATORS[0].slug;
    }
    return GLOBAL_CALCULATORS[0].slug;
  });
  const [viewMode, setViewMode] = useState<"workbench" | "directory">(
    initialSection === "calculators" ? "directory" : "workbench"
  );
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [copiedInstant, setCopiedInstant] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const [savedSnapshots, setSavedSnapshots] = useState<SavedSnapshot[]>([]);
  const [favoriteSlugs, setFavoriteSlugs] = useState<string[]>([]);
  const [recentSlugs, setRecentSlugs] = useState<string[]>([]);
  const [gameFilter, setGameFilter] = useState<"all" | "math" | "classic">("all");
  const mathGamesUi = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const mathGamesStage2Ui = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;
  const mathGamesStage3Ui = MATH_GAMES_STAGE3_UI[locale] || MATH_GAMES_STAGE3_UI.en;
  const mathGamesStage4Ui = MATH_GAMES_STAGE4_UI[locale] || MATH_GAMES_STAGE4_UI.en;
  const mathGamesStage5Ui = MATH_GAMES_STAGE5_UI[locale] || MATH_GAMES_STAGE5_UI.en;
  const mathGamesStage6Ui = MATH_GAMES_STAGE6_UI[locale] || MATH_GAMES_STAGE6_UI.en;
  const mathGamesStage7Ui = MATH_GAMES_STAGE7_UI[locale] || MATH_GAMES_STAGE7_UI.en;
  const mathGamesStage8Ui = MATH_GAMES_STAGE8_UI[locale] || MATH_GAMES_STAGE8_UI.en;
  const mathGamesStage9Ui = MATH_GAMES_STAGE9_UI[locale] || MATH_GAMES_STAGE9_UI.en;
  const mathGamesStage10Ui = MATH_GAMES_STAGE10_UI[locale] || MATH_GAMES_STAGE10_UI.en;
  const mathGamesStage11Ui = MATH_GAMES_STAGE11_UI[locale] || MATH_GAMES_STAGE11_UI.en;
  const mathGamesStage12Ui = MATH_GAMES_STAGE12_UI[locale] || MATH_GAMES_STAGE12_UI.en;

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("fx-saved") || "[]");
      if (Array.isArray(saved)) setSavedSnapshots(saved);
    } catch {
      // ignore
    }

    const syncFavorites = () => {
      try {
        const favs = JSON.parse(localStorage.getItem("fx-favorites") || "[]");
        if (Array.isArray(favs)) setFavoriteSlugs(favs);
      } catch {
        // ignore
      }
    };

    const syncRecent = () => {
      try {
        const rec = JSON.parse(localStorage.getItem("fx-recent") || "[]");
        if (Array.isArray(rec)) {
          setRecentSlugs(rec.filter((s): s is string => typeof s === "string").slice(0, 5));
        }
      } catch {
        // ignore
      }
    };

    syncFavorites();
    syncRecent();
    window.addEventListener("fx-favorites-changed", syncFavorites);
    window.addEventListener("fx-recent-updated", syncRecent);
    window.addEventListener("storage", syncRecent);
    return () => {
      window.removeEventListener("fx-favorites-changed", syncFavorites);
      window.removeEventListener("fx-recent-updated", syncRecent);
      window.removeEventListener("storage", syncRecent);
    };
  }, []);

  useEffect(() => {
    const syncTheme = () => {
      setDarkMode(document.documentElement.classList.contains("dark"));
    };
    syncTheme();
    window.addEventListener(THEME_CHANGE_EVENT, syncTheme);
    return () => window.removeEventListener(THEME_CHANGE_EVENT, syncTheme);
  }, []);

  const toggleTheme = () => {
    const next = !darkMode;
    setDarkMode(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next ? "dark" : "light");
    } catch {
      // ignore storage errors
    }
    window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
  };

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: GLOBAL_CALCULATORS.length };
    for (const c of GLOBAL_CALCULATORS) {
      counts[c.category] = (counts[c.category] || 0) + 1;
    }
    return counts;
  }, []);

  const filteredCalcs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GLOBAL_CALCULATORS.filter((c) => {
      if (category !== "all" && c.category !== category) return false;
      if (!q) return true;
      const locName = getLocalizedCalcName(c.slug, locale, c.name, c.nameAr).toLowerCase();
      const locDesc = getLocalizedCalcDescription(c.slug, locale, c.description, c.descriptionAr).toLowerCase();
      return (
        locName.includes(q) ||
        locDesc.includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        (c.nameAr?.toLowerCase().includes(q) ?? false) ||
        c.slug.toLowerCase().includes(q) ||
        c.formula.toLowerCase().includes(q)
      );
    });
  }, [category, query, locale]);

  const instantMath = useMemo(() => evaluateInstantSearchMath(query), [query]);

  const handleCopyInstant = async () => {
    if (!instantMath) return;
    try {
      await navigator.clipboard.writeText(instantMath.copyText);
      setCopiedInstant(true);
      setTimeout(() => setCopiedInstant(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const workbenchCalcs = useMemo(() => {
    if (initialSection === "home" && category === "all" && !query.trim()) {
      const flagged = FLAGSHIP_SLUGS.map((s) => getCalculatorBySlug(s)).filter(
        (c): c is NonNullable<typeof c> => Boolean(c)
      );
      return flagged.length > 0 ? flagged : filteredCalcs.slice(0, 8);
    }
    if (initialSection === "home") {
      return filteredCalcs.slice(0, 10);
    }
    return filteredCalcs;
  }, [initialSection, category, query, filteredCalcs]);

  const activeCalc =
    GLOBAL_CALCULATORS.find((c) => c.slug === selectedSlug) ||
    workbenchCalcs[0] ||
    filteredCalcs[0] ||
    GLOBAL_CALCULATORS[0];

  const handleLocaleSwitch = (nextLocale: string) => {
    try {
      localStorage.removeItem(FX_CURRENCY_STORAGE_KEY);
    } catch {
      // ignore
    }
    window.dispatchEvent(new CustomEvent<string | null>(FX_CURRENCY_EVENT, { detail: null }));

    if (initialSection === "games") {
      window.location.assign(`/${nextLocale}/games`);
    } else if (initialSection === "puzzles") {
      window.location.assign(`/${nextLocale}/puzzles`);
    } else if (initialSection === "calculators") {
      window.location.assign(`/${nextLocale}/calculators`);
    } else if (initialSection === "saved") {
      window.location.assign(`/${nextLocale}/saved`);
    } else {
      window.location.assign(`/${nextLocale}`);
    }
  };

  const handleClearSaved = () => {
    setSavedSnapshots([]);
    try {
      localStorage.removeItem("fx-saved");
    } catch {
      // ignore
    }
  };

  const handleClearRecent = () => {
    setRecentSlugs([]);
    try {
      localStorage.removeItem("fx-recent");
      window.dispatchEvent(new Event("fx-recent-updated"));
    } catch {
      // ignore
    }
  };

  return (
    <div dir={meta.dir} className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#08111a] dark:text-slate-100">
      <SiteHeader
        locale={locale}
        dict={dict}
        onOpenSearch={() => window.dispatchEvent(new Event(OPEN_GLOBAL_SEARCH_EVENT))}
      />

      <main className="mx-auto max-w-7xl px-5 py-8 space-y-14">
        {/* Hero & Regional Workspace Toolbar */}
        <section
          className={
            initialSection === "home"
              ? "relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white/85 px-6 py-10 shadow-sm dark:border-slate-800/90 dark:bg-[#08111a] dark:shadow-none sm:px-8 sm:py-12 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between"
              : "flex flex-col gap-6 border-b border-slate-200 pb-8 dark:border-slate-800 lg:flex-row lg:items-end lg:justify-between"
          }
        >
          {initialSection === "home" && <HeroPrismBackdrop />}
          <div className="relative z-10 max-w-3xl space-y-3">
            <p className="text-xs font-medium text-amber-700 dark:text-amber-400">
              {dict.hero.eyebrow}
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-4xl [text-wrap:balance]">
              {initialSection === "games"
                ? dict.games.title
                : initialSection === "puzzles"
                  ? dict.puzzles.title
                  : initialSection === "saved"
                    ? dict.workspace.compareTitle
                    : initialSection === "calculators"
                      ? `${dict.nav.calculators} (${GLOBAL_CALCULATORS.length})`
                      : dict.hero.title}
            </h1>
            <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300">
              {initialSection === "games"
                ? dict.games.subtitle
                : initialSection === "puzzles"
                  ? dict.puzzles.subtitle
                  : dict.hero.subtitle}
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 pt-1 text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
              <span>
                <strong className="font-semibold text-slate-900 dark:text-white">{GLOBAL_CALCULATORS.length}</strong>{" "}
                {dict.nav.calculators}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                <strong className="font-semibold text-slate-900 dark:text-white">{ALL_CATEGORIES.length}</strong>{" "}
                {homeUi.categoriesCountLabel}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                <strong className="font-semibold text-slate-900 dark:text-white">{ARCADE_CATALOG.length}</strong>{" "}
                {dict.nav.games}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                <strong className="font-semibold text-slate-900 dark:text-white">{PUZZLES_CATALOG.length}</strong>{" "}
                {dict.nav.puzzles}
              </span>
            </div>

            {initialSection === "home" && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  document.getElementById("calculators")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="pt-2 max-w-xl"
              >
                <NeumorphicSearchInput
                  size="lg"
                  value={query}
                  onChange={setQuery}
                  placeholder={p3.searchEmptyPrompt}
                  clearLabel={p3.searchHistoryClear}
                />
              </form>
            )}
          </div>

          <div className="relative z-10 flex flex-wrap items-center gap-3 shrink-0">
            <select
              aria-label="Language"
              value={locale}
              onChange={(e) => handleLocaleSwitch(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-[#0d1924] dark:text-slate-100"
            >
              {LOCALE_CODES.map((code) => (
                <option key={code} value={code}>
                  {LOCALES[code].label} ({LOCALES[code].defaultCurrency})
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={toggleTheme}
              className="whitespace-nowrap shrink-0 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-[#0d1924] dark:text-slate-100 dark:hover:bg-slate-800"
            >
              {getLocalizedThemeLabel(darkMode, locale)}
            </button>
          </div>
        </section>

        {/* Calculators Workbench (Curated on Home, Complete Directory on /calculators) */}
        {(initialSection === "home" || initialSection === "calculators") && (
          <section id="calculators" className="space-y-5">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div
                className={`flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-100/80 p-1.5 dark:border-slate-800 dark:bg-[#0d1924] max-w-full overflow-x-auto flex-nowrap ${
                  initialSection === "home" ? "" : "md:flex-wrap"
                }`}
              >
                {(["all", ...ALL_CATEGORIES] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`whitespace-nowrap shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors tabular-nums ${
                      category === cat
                        ? "bg-white text-slate-950 shadow-sm dark:bg-amber-500 dark:text-slate-950"
                        : "text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
                    }`}
                  >
                    {dict.categories[cat]} ({categoryCounts[cat] || 0})
                  </button>
                ))}
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center shrink-0">
                <div className="w-full min-w-0 lg:w-72">
                  <NeumorphicSearchInput
                    value={query}
                    onChange={setQuery}
                    placeholder={dict.workspace.searchPlaceholder}
                    clearLabel={p3.searchHistoryClear}
                  />
                </div>
                {initialSection === "home" ? (
                  <Link
                    prefetch={false}
                    href={`/${locale}/calculators${category !== "all" ? `?cat=${category}` : ""}`}
                    className="whitespace-nowrap shrink-0 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400 tabular-nums"
                  >
                    {homeUi.allToolsButton(GLOBAL_CALCULATORS.length)}
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => setViewMode((m) => (m === "workbench" ? "directory" : "workbench"))}
                    className="whitespace-nowrap shrink-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#0d1924] dark:text-slate-100 dark:hover:bg-slate-800 tabular-nums"
                  >
                    {viewMode === "workbench"
                      ? homeUi.gridViewButton(filteredCalcs.length)
                      : homeUi.workbenchButton}
                  </button>
                )}
              </div>
            </div>

            {instantMath && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/45 bg-amber-50/90 px-4 py-3 shadow-sm dark:border-amber-400/40 dark:bg-amber-500/10">
                <div className="flex min-w-0 flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-3">
                  <span className="inline-flex w-fit items-center gap-1.5 rounded-md bg-amber-500/20 px-2 py-0.5 text-[11px] font-bold text-amber-800 dark:bg-amber-400/20 dark:text-amber-300">
                    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="4" y="2" width="16" height="20" rx="2" />
                      <line x1="8" y1="6" x2="16" y2="6" />
                      <line x1="8" y1="11" x2="8.01" y2="11" />
                      <line x1="12" y1="11" x2="12.01" y2="11" />
                      <line x1="16" y1="11" x2="16.01" y2="11" />
                      <line x1="8" y1="15" x2="8.01" y2="15" />
                      <line x1="12" y1="15" x2="12.01" y2="15" />
                      <line x1="16" y1="15" x2="16.01" y2="15" />
                      <line x1="8" y1="19" x2="16" y2="19" />
                    </svg>
                    {productivityUi.instantCalcLabel}
                  </span>
                  <div dir="ltr" className="flex flex-wrap items-baseline gap-2 font-mono tabular-nums">
                    <span className="text-xs text-slate-600 dark:text-slate-300">{instantMath.expression} =</span>
                    <span className="text-xl font-bold text-slate-950 dark:text-amber-300">{instantMath.formatted}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyInstant}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400"
                >
                  {copiedInstant ? (
                    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  ) : (
                    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                    </svg>
                  )}
                  {copiedInstant ? productivityUi.instantCalcCopied : productivityUi.instantCalcCopy}
                </button>
              </div>
            )}

            {viewMode === "directory" && initialSection === "calculators" ? (
              <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                {filteredCalcs.length === 0 ? (
                  <p className="col-span-full rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500 dark:border-slate-800 dark:bg-[#0d1924] dark:text-slate-400">
                    {dict.workspace.noResults}
                  </p>
                ) : (
                  filteredCalcs.map((calc) => {
                    const isSelected = activeCalc.slug === calc.slug;
                    const calcName = getLocalizedCalcName(calc.slug, locale, calc.name, calc.nameAr);
                    const calcDesc = getLocalizedCalcDescription(calc.slug, locale, calc.description, calc.descriptionAr);
                    return (
                      <div
                        key={calc.slug}
                        id={`calc-card-${calc.slug}`}
                        className={`group flex flex-col justify-between gap-3 rounded-xl border p-4 text-start transition-colors ${
                          isSelected
                            ? "border-amber-500/70 bg-amber-50/60 dark:border-amber-400/60 dark:bg-[#122232]"
                            : "border-slate-200 bg-white hover:border-amber-500/50 hover:bg-slate-50/80 dark:border-slate-800 dark:bg-[#0d1924] dark:hover:border-amber-400/40 dark:hover:bg-[#10202e]"
                        }`}
                      >
                        <Link
                          prefetch={false}
                          href={`/${locale}/calculators/${calc.slug}`}
                          className="flex items-start gap-3.5 focus-visible:outline-none"
                        >
                          <CalculatorIcon slug={calc.slug} category={calc.category} size="md" active={isSelected} />
                          <div className="min-w-0 flex-1">
                            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                              {dict.categories[calc.category]}
                            </div>
                            <div className="mt-0.5 truncate text-sm font-semibold text-slate-900 group-hover:text-amber-700 dark:text-white dark:group-hover:text-amber-300">
                              {calcName}
                            </div>
                            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                              {calcDesc}
                            </p>
                          </div>
                        </Link>
                        <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5 dark:border-slate-800/70">
                          <Link
                            prefetch={false}
                            href={`/${locale}/calculators/${calc.slug}`}
                            className="text-[11px] font-semibold text-sky-700 hover:underline dark:text-amber-400"
                          >
                            {dict.workspace.openStandalone}
                          </Link>
                          <SharePrintActions
                            locale={locale}
                            title={calcName}
                            text={calcDesc}
                            sharePath={`/${locale}/calculators/${calc.slug}`}
                            printElementId={`calc-card-${calc.slug}`}
                            size="sm"
                          />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            ) : (
              <div className="grid gap-6 lg:grid-cols-12">
                <aside className="space-y-2 lg:col-span-4">
                  <div className="flex items-center justify-between px-1 pb-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <span>
                      {initialSection === "home" && category === "all" && !query.trim()
                        ? homeUi.flagshipLabel
                        : `${homeUi.resultsLabel} ${workbenchCalcs.length}`}
                    </span>
                    <Link
                      prefetch={false}
                      href={`/${locale}/calculators${category !== "all" ? `?cat=${category}` : ""}`}
                      className="inline-flex items-center gap-1 font-semibold text-sky-700 hover:underline dark:text-amber-400"
                    >
                      {homeUi.fullDirectoryLink}
                      <span aria-hidden="true" className="rtl:rotate-180">→</span>
                    </Link>
                  </div>

                  {workbenchCalcs.length === 0 ? (
                    <p className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-500 dark:border-slate-800 dark:bg-[#0d1924] dark:text-slate-400">
                      {dict.workspace.noResults}
                    </p>
                  ) : (
                    <div className={`space-y-2 ${initialSection === "calculators" ? "lg:max-h-[760px] lg:overflow-y-auto lg:pe-1" : ""}`}>
                      {workbenchCalcs.map((calc) => {
                        const isSelected = activeCalc.slug === calc.slug;
                        return (
                          <button
                            key={calc.slug}
                            type="button"
                            onClick={() => {
                              setSelectedSlug(calc.slug);
                              if (typeof window !== "undefined" && window.innerWidth < 1024) {
                                requestAnimationFrame(() => {
                                  document.getElementById("active-calculator-panel")?.scrollIntoView({
                                    behavior: "smooth",
                                    block: "start",
                                  });
                                });
                              }
                            }}
                            className={`group flex w-full items-center gap-3.5 rounded-xl border p-3 text-start transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/60 ${
                              isSelected
                                ? "border-amber-500/70 bg-amber-50/70 shadow-sm dark:border-amber-400/60 dark:bg-[#122232]"
                                : "border-slate-200/90 bg-white hover:border-slate-300 hover:bg-slate-50/80 dark:border-slate-800 dark:bg-[#0d1924] dark:hover:border-slate-700 dark:hover:bg-[#10202e]"
                            }`}
                          >
                            <CalculatorIcon slug={calc.slug} category={calc.category} size="md" active={isSelected} />
                            <div className="min-w-0 flex-1">
                              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                                {dict.categories[calc.category]}
                              </div>
                              <div className="mt-0.5 truncate text-sm font-semibold leading-snug text-slate-900 dark:text-white">
                                {getLocalizedCalcName(calc.slug, locale, calc.name, calc.nameAr)}
                              </div>
                              <div className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                                {getLocalizedCalcDescription(calc.slug, locale, calc.description, calc.descriptionAr)}
                              </div>
                            </div>
                            <svg
                              viewBox="0 0 16 16"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.75"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                              className={`h-4 w-4 shrink-0 transition-opacity rtl:rotate-180 ${
                                isSelected
                                  ? "text-amber-600 opacity-100 dark:text-amber-400"
                                  : "text-slate-400 opacity-0 group-hover:opacity-100"
                              }`}
                            >
                              <path d="M6 3.5L10.5 8 6 12.5" />
                            </svg>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </aside>

                <div id="active-calculator-panel" className="scroll-mt-20 lg:col-span-8">
                  <CalculatorWorkspace
                    key={`${activeCalc.slug}-${locale}`}
                    calcSlug={activeCalc.slug}
                    locale={locale}
                    dict={dict}
                    onSaved={(snap) => setSavedSnapshots((prev) => [snap, ...prev].slice(0, 12))}
                  />
                </div>
              </div>
            )}
          </section>
        )}

        {/* Global 11-Domain Category Directory Cards on Home */}
        {initialSection === "home" && (
          <section className="space-y-5 border-t border-slate-200 pt-10 dark:border-slate-800">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                  {homeUi.domainsHeading}
                </h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                  {homeUi.domainsSubtitle}
                </p>
              </div>
              <Link
                prefetch={false}
                href={`/${locale}/calculators`}
                className="whitespace-nowrap shrink-0 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#0d1924] dark:text-slate-100 dark:hover:bg-slate-800 tabular-nums"
              >
                {homeUi.openFullDirectory(GLOBAL_CALCULATORS.length)}
              </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {ALL_CATEGORIES.map((cat) => {
                const domainCalcs = GLOBAL_CALCULATORS.filter((c) => c.category === cat);
                const leadCalc = domainCalcs[0];
                return (
                  <div
                    key={cat}
                    onPointerMove={(e) => {
                      if (e.pointerType === "touch") return;
                      const rect = e.currentTarget.getBoundingClientRect();
                      e.currentTarget.style.setProperty("--fx-card-x", `${e.clientX - rect.left}px`);
                      e.currentTarget.style.setProperty("--fx-card-y", `${e.clientY - rect.top}px`);
                    }}
                    className="fx-card-glow flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 hover:border-amber-500/40 dark:border-slate-800 dark:bg-[#0d1924] dark:hover:border-amber-400/35"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          {leadCalc && (
                            <CalculatorIcon slug={leadCalc.slug} category={cat} size="sm" />
                          )}
                          <h3 className="truncate text-sm font-bold text-slate-900 dark:text-white">
                            {dict.categories[cat]}
                          </h3>
                        </div>
                        <span className="shrink-0 font-mono text-xs font-semibold text-slate-500 dark:text-amber-400 tabular-nums">
                          {domainCalcs.length}
                        </span>
                      </div>

                      <ul className="mt-3 space-y-1.5 border-t border-slate-100 pt-3 dark:border-slate-800/80">
                        {domainCalcs.slice(0, 3).map((item) => (
                          <li key={item.slug}>
                            <Link
                              prefetch={false}
                              href={`/${locale}/calculators/${item.slug}`}
                              className="block truncate text-xs text-slate-600 transition-colors hover:text-slate-950 hover:underline dark:text-slate-300 dark:hover:text-amber-300"
                            >
                              {getLocalizedCalcName(item.slug, locale, item.name, item.nameAr)}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-4 pt-2">
                      <Link
                        prefetch={false}
                        href={`/${locale}/calculators?cat=${cat}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline dark:text-amber-400"
                      >
                        {homeUi.exploreDomain}
                        <span aria-hidden="true" className="rtl:rotate-180">→</span>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Saved Snapshots, Recent Tools & Favorites */}
        {((initialSection === "home" && (savedSnapshots.length > 0 || favoriteSlugs.length > 0 || recentSlugs.length > 0)) ||
          initialSection === "saved") && (
          <section id="saved" className="space-y-6 border-t border-slate-200 pt-10 dark:border-slate-800">
            {(recentSlugs.length > 0 || initialSection === "saved") && (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    {homeUi.recentToolsTitle} ({recentSlugs.length})
                  </h2>
                  {recentSlugs.length > 0 && (
                    <button
                      type="button"
                      onClick={handleClearRecent}
                      className="text-xs font-medium text-rose-600 hover:underline dark:text-rose-400"
                    >
                      {homeUi.clearRecent}
                    </button>
                  )}
                </div>
                {recentSlugs.length === 0 ? (
                  <p className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500 dark:border-slate-800 dark:bg-[#0d1924] dark:text-slate-400">
                    {homeUi.noRecentTools}
                  </p>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                    {recentSlugs
                      .map((slug) => getCalculatorBySlug(slug))
                      .filter((c): c is NonNullable<typeof c> => Boolean(c))
                      .slice(0, 5)
                      .map((rec) => (
                        <Link
                          prefetch={false}
                          key={rec.slug}
                          href={`/${locale}/calculators/${rec.slug}`}
                          className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3.5 transition-colors hover:border-amber-500/60 dark:border-slate-800 dark:bg-[#0d1924] dark:hover:border-amber-400/50"
                        >
                          <CalculatorIcon slug={rec.slug} category={rec.category} size="sm" />
                          <div className="min-w-0 flex-1">
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">
                              {dict.categories[rec.category]}
                            </div>
                            <div className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                              {getLocalizedCalcName(rec.slug, locale, rec.name, rec.nameAr)}
                            </div>
                          </div>
                        </Link>
                      ))}
                  </div>
                )}
              </div>
            )}

            {favoriteSlugs.length > 0 && (
              <div className="space-y-3">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {homeUi.favoritesTitle} ({favoriteSlugs.length})
                </h2>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {favoriteSlugs
                    .map((slug) => getCalculatorBySlug(slug))
                    .filter((c): c is NonNullable<typeof c> => Boolean(c))
                    .map((fav) => (
                      <Link
                        prefetch={false}
                        key={fav.slug}
                        href={`/${locale}/calculators/${fav.slug}`}
                        className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3.5 transition-colors hover:border-amber-500/60 dark:border-slate-800 dark:bg-[#0d1924] dark:hover:border-amber-400/50"
                      >
                        <CalculatorIcon slug={fav.slug} category={fav.category} size="sm" active />
                        <div className="min-w-0 flex-1">
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {dict.categories[fav.category]}
                          </div>
                          <div className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                            {getLocalizedCalcName(fav.slug, locale, fav.name, fav.nameAr)}
                          </div>
                        </div>
                      </Link>
                    ))}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">{dict.workspace.compareTitle}</h2>
                {initialSection === "home" && (
                  <Link prefetch={false} href={`/${locale}/saved`} className="text-xs font-medium text-sky-700 hover:underline dark:text-sky-400">
                    {homeUi.openSavedPage}
                  </Link>
                )}
              </div>
              {savedSnapshots.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearSaved}
                  className="text-xs font-medium text-rose-600 hover:underline dark:text-rose-400"
                >
                  {dict.workspace.clearSaved}
                </button>
              )}
            </div>

            {savedSnapshots.length === 0 ? (
              <p className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500 dark:border-slate-800 dark:bg-[#0d1924] dark:text-slate-400">
                {dict.workspace.compareEmpty}
              </p>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {savedSnapshots.slice(0, initialSection === "saved" ? 12 : 6).map((snap) => {
                  const snapCategory = getCalculatorBySlug(snap.slug)?.category || "finance";
                  return (
                  <div
                    key={snap.id}
                    className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0d1924]"
                  >
                    <div className="flex items-start gap-3 border-b border-slate-100 pb-3 dark:border-slate-800/80">
                      <CalculatorIcon slug={snap.slug} category={snapCategory} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          {new Date(snap.savedAt).toLocaleDateString(LOCALES[locale].intlTag)}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            if (initialSection === "saved") {
                              router.push(`/${locale}/calculators/${snap.slug}`);
                            } else {
                              setSelectedSlug(snap.slug);
                              document.getElementById("calculators")?.scrollIntoView({ behavior: "smooth" });
                            }
                          }}
                          className="mt-0.5 block w-full truncate text-start text-sm font-semibold text-slate-900 hover:underline dark:text-white"
                        >
                          {snap.name}
                        </button>
                      </div>
                    </div>
                    <div className="mt-3 space-y-1.5 text-xs">
                      {snap.metrics.slice(0, 3).map((m) => (
                        <div key={m.label} className="flex items-center justify-between gap-2">
                          <span className="text-slate-500 dark:text-slate-400">{m.label}</span>
                          <span dir="ltr" className="font-mono font-semibold tabular-nums text-slate-900 dark:text-amber-300">
                            {m.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {initialSection === "home" && (
          <AdSlot slotName="headerBanner" format="horizontal" locale={locale} />
        )}

        {/* Playable Brain Arena (Compact 4-Card Spotlight on Home, Full 21-Game Arena on /games) */}
        {(initialSection === "home" || initialSection === "games") && (
          <section className="space-y-6 border-t border-slate-200 pt-10 dark:border-slate-800">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{dict.games.title}</h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{dict.games.subtitle}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                {initialSection === "home" && (
                  <Link
                    prefetch={false}
                    href={`/${locale}/games`}
                    className="whitespace-nowrap shrink-0 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#0d1924] dark:text-slate-100 dark:hover:bg-slate-800 tabular-nums"
                  >
                    {homeUi.openArena(ARCADE_CATALOG.length)}
                  </Link>
                )}
              </div>
            </div>

            {initialSection === "games" && (
              <>
                <DailyArcadeChallenge locale={locale} />
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-sky-50 p-5 dark:border-emerald-900/60 dark:from-[#0b2321] dark:to-[#0a1d2c]">
                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-slate-950 dark:text-white">
                      {mathGamesStage12Ui.stage12BannerTitle}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      {mathGamesStage12Ui.stage12BannerSub}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                  <div
                    role="tablist"
                    aria-label="Game categories"
                    className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/80 p-1 dark:bg-slate-800/80"
                  >
                    {(
                      [
                        { id: "all", label: `${mathGamesUi.filterAll} (${ARCADE_CATALOG.length})` },
                        {
                          id: "math",
                          label: `${mathGamesUi.filterMath} (${ARCADE_CATALOG.filter((g) => g.isMathGame).length})`,
                        },
                        {
                          id: "classic",
                          label: `${mathGamesUi.filterClassic} (${ARCADE_CATALOG.filter((g) => !g.isMathGame).length})`,
                        },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={gameFilter === tab.id}
                        onClick={() => setGameFilter(tab.id)}
                        className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold tabular-nums transition-colors ${
                          gameFilter === tab.id
                            ? "bg-white text-slate-950 shadow-sm dark:bg-amber-400 dark:text-slate-950"
                            : "text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                  <div className="w-full min-w-0 lg:w-80">
                    <NeumorphicSearchInput
                      value={gameQuery}
                      onChange={setGameQuery}
                      placeholder={GAMES_SEARCH_PLACEHOLDER[locale] || GAMES_SEARCH_PLACEHOLDER.en}
                      clearLabel={p3.searchHistoryClear}
                    />
                  </div>
                </div>
                {gameFilter !== "math" && !gameQuery.trim() && (
                  <div className="grid gap-5 md:grid-cols-2">
                    <Game2048 labels={{ score: dict.games.score, reset: dict.games.reset }} />
                    <GameMake24 labels={{ reset: dict.games.reset }} />
                    <GameTowerOfHanoi labels={{ moves: dict.games.moves, reset: dict.games.reset }} />
                    <GameTicTacToe labels={{ reset: dict.games.reset }} />
                    <GameSudoku labels={{ reset: dict.games.reset }} />
                    <GameMinesweeper labels={{ reset: dict.games.reset }} />
                  </div>
                )}
              </>
            )}

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {(initialSection === "home"
                ? ARCADE_CATALOG.filter((g) => HOME_GAME_SPOTLIGHT_SLUGS.has(g.slug))
                : ARCADE_CATALOG.filter((g) => {
                    const passType =
                      gameFilter === "math"
                        ? Boolean(g.isMathGame)
                        : gameFilter === "classic"
                          ? !g.isMathGame
                          : true;
                    if (!passType) return false;
                    const gq = gameQuery.trim().toLowerCase();
                    if (!gq) return true;
                    const locG = getLocalizedGame(g, locale);
                    return (
                      locG.title.toLowerCase().includes(gq) ||
                      locG.description.toLowerCase().includes(gq) ||
                      locG.category.toLowerCase().includes(gq) ||
                      g.slug.toLowerCase().includes(gq)
                    );
                  })
              ).map((rawGame) => {
                const game = getLocalizedGame(rawGame, locale);
                return (
                <div
                  key={game.slug}
                  className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0d1924]"
                >
                  <Link prefetch={false} href={`/${locale}/games/${game.slug}`} className="block h-36 w-full bg-slate-100 dark:bg-[#08111a]">
                    <img
                      src={game.art}
                      alt={game.title}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col p-4">
                    <div className="text-xs text-slate-500 dark:text-slate-400">{game.category}</div>
                    <h3 className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white">
                      <Link prefetch={false} href={`/${locale}/games/${game.slug}`} className="hover:underline">
                        {game.title}
                      </Link>
                    </h3>
                    <p className="mt-1 flex-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {game.description}
                    </p>
                    <div className="mt-3 flex gap-2">
                      <Link
                        prefetch={false}
                        href={`/${locale}/games/${game.slug}`}
                        className="inline-flex flex-1 justify-center rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        {dict.games.playableLabel}
                      </Link>
                    </div>
                  </div>
                </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Math Puzzles (Daily Spotlight on Home, Full Puzzle Academy on /puzzles) */}
        {(initialSection === "home" || initialSection === "puzzles") && (
          <PuzzleGrid locale={locale} dict={dict} isDedicatedPage={initialSection === "puzzles"} />
        )}

        {/* Localized FAQ Section */}
        <section className="space-y-4 border-t border-slate-200 pt-10 dark:border-slate-800">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{dict.faq.heading}</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {dict.faq.items.map((item) => (
              <div
                key={item.q}
                className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]"
              >
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{item.q}</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">{item.a}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter locale={locale} dict={dict} />

      {/* Quick Command Search Modal */}
      {searchModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 p-4 pt-20 backdrop-blur-sm"
          onClick={() => setSearchModalOpen(false)}
        >
          <div
            className="w-full max-w-xl rounded-xl border border-slate-200 bg-white p-4 shadow-xl dark:border-slate-700 dark:bg-[#0d1924]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 border-b border-slate-200 pb-3 dark:border-slate-800">
              <div className="min-w-0 flex-1">
                <NeumorphicSearchInput
                  autoFocus
                  size="lg"
                  value={query}
                  onChange={setQuery}
                  placeholder={dict.workspace.searchPlaceholder}
                  clearLabel={p3.searchHistoryClear}
                />
              </div>
              <button
                type="button"
                onClick={() => setSearchModalOpen(false)}
                className="shrink-0 rounded-lg border border-slate-300/80 bg-white/80 px-2.5 py-2 font-mono text-[10px] font-semibold text-slate-600 transition-colors hover:bg-slate-100 dark:border-white/10 dark:bg-[#08111a] dark:text-slate-300 dark:hover:bg-slate-800"
              >
                ESC
              </button>
            </div>
            <div className="mt-3 max-h-72 space-y-1 overflow-auto">
              {instantMath && (
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/45 bg-amber-50/90 px-3 py-2.5 dark:border-amber-400/40 dark:bg-amber-500/10">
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
                    className="inline-flex shrink-0 items-center gap-1 rounded-md bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400"
                  >
                    {copiedInstant ? (
                      <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    ) : (
                      <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                      </svg>
                    )}
                    {copiedInstant ? productivityUi.instantCalcCopied : productivityUi.instantCalcCopy}
                  </button>
                </div>
              )}
              {filteredCalcs.map((c) => (
                <Link
                  prefetch={false}
                  key={c.slug}
                  href={`/${locale}/calculators/${c.slug}`}
                  onClick={() => setSearchModalOpen(false)}
                  className="flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <CalculatorIcon slug={c.slug} category={c.category} size="sm" />
                      <span className="truncate font-medium text-slate-900 dark:text-white">
                      {getLocalizedCalcName(c.slug, locale, c.name, c.nameAr)}
                    </span>
                  </span>
                  <span className="shrink-0 text-xs text-slate-500 dark:text-slate-400">{dict.categories[c.category]}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PuzzleGrid({
  locale,
  dict,
  isDedicatedPage,
}: {
  locale: LocaleCode;
  dict: UIDictionary;
  isDedicatedPage: boolean;
}) {
  const ui = getPuzzleUiStrings(locale);
  const [puzzleCategory, setPuzzleCategory] = useState<"all" | PuzzleCategoryId>("all");
  const [puzzleQuery, setPuzzleQuery] = useState("");
  const [visibleLimit, setVisibleLimit] = useState(isDedicatedPage ? 24 : 9);

  const [daily, setDaily] = useState<{
    puzzle: (typeof PUZZLES_CATALOG)[number];
    dateKey: string;
  } | null>(null);

  useEffect(() => {
    setDaily(getPuzzleOfTheDay());
  }, []);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: PUZZLES_CATALOG.length };
    for (const p of PUZZLES_CATALOG) {
      counts[p.puzzleCategory] = (counts[p.puzzleCategory] || 0) + 1;
    }
    return counts;
  }, []);

  const filteredPuzzles = useMemo(() => {
    const q = puzzleQuery.trim().toLowerCase();
    return PUZZLES_CATALOG.filter((p) => {
      if (puzzleCategory !== "all" && p.puzzleCategory !== puzzleCategory) return false;
      if (!q) return true;
      const loc = getLocalizedPuzzle(p, locale);
      const numStr = `#${String(p.number).padStart(3, "0")}`;
      return (
        loc.title.toLowerCase().includes(q) ||
        loc.prompt.toLowerCase().includes(q) ||
        loc.category.toLowerCase().includes(q) ||
        p.title.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        numStr.includes(q) ||
        String(p.number) === q
      );
    });
  }, [puzzleCategory, puzzleQuery, locale]);

  const displayedPuzzles = filteredPuzzles.slice(0, visibleLimit);
  const hasMore = displayedPuzzles.length < filteredPuzzles.length;
  const { solvedCount, points, streak } = usePuzzleProgress();
  const progressPct = Math.min(100, Math.round((solvedCount / Math.max(1, PUZZLES_CATALOG.length)) * 100));

  return (
    <section className="space-y-6 border-t border-slate-200 pt-10 dark:border-slate-800">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{dict.puzzles.title}</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{dict.puzzles.subtitle}</p>
        </div>
        {!isDedicatedPage && (
          <Link
            prefetch={false}
            href={`/${locale}/puzzles`}
            className="whitespace-nowrap shrink-0 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#0d1924] dark:text-slate-100 dark:hover:bg-slate-800 tabular-nums"
          >
            {ui.showAll}
          </Link>
        )}
      </div>

      {/* Progress Stats Bar (Dedicated /puzzles page) */}
      {isDedicatedPage && (
        <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0d1924] sm:grid-cols-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>{ui.statsSolvedLabel}</span>
              <span dir="ltr" className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                {solvedCount} / {PUZZLES_CATALOG.length}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3.5 py-2.5 dark:bg-[#08111a]">
            <span className="text-xs text-slate-500 dark:text-slate-400">{ui.statsPointsLabel}</span>
            <span dir="ltr" className="font-mono text-base font-bold text-amber-600 dark:text-amber-400 tabular-nums">
              {points.toLocaleString("en-US")} {ui.ptsSuffix}
            </span>
          </div>

          <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3.5 py-2.5 dark:bg-[#08111a]">
            <span className="text-xs text-slate-500 dark:text-slate-400">{ui.statsStreakLabel}</span>
            <span dir="ltr" className="font-mono text-base font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
              🔥 {streak}
            </span>
          </div>
        </div>
      )}

      {/* Puzzle of the Day (لغز اليوم) */}
      {daily ? (
        <PuzzleOfTheDayCard puzzle={daily.puzzle} dateKey={daily.dateKey} locale={locale} dict={dict} ui={ui} />
      ) : (
        <div
          aria-hidden="true"
          className="h-[260px] w-full animate-pulse rounded-2xl border border-slate-200 bg-white/70 dark:border-slate-800 dark:bg-[#0d1924]"
        />
      )}

      {/* Full Puzzle Library Grid & Filters (Rendered on dedicated /puzzles page) */}
      {isDedicatedPage && (
        <>
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-slate-100/80 p-1.5 dark:border-slate-800 dark:bg-[#0d1924]">
              {(["all", ...PUZZLE_CATEGORIES] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setPuzzleCategory(cat);
                    setVisibleLimit(24);
                  }}
                  className={`whitespace-nowrap shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors tabular-nums ${
                    puzzleCategory === cat
                      ? "bg-white text-slate-950 shadow-sm dark:bg-amber-500 dark:text-slate-950"
                      : "text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
                  }`}
                >
                  {ui.categories[cat]} ({categoryCounts[cat] || 0})
                </button>
              ))}
            </div>

            <div className="w-full min-w-0 lg:w-80">
              <NeumorphicSearchInput
                value={puzzleQuery}
                onChange={setPuzzleQuery}
                placeholder={ui.searchPlaceholder}
                clearLabel={getPhase3UiStrings(locale).searchHistoryClear}
              />
            </div>
          </div>

          {displayedPuzzles.length === 0 ? (
            <p className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500 dark:border-slate-800 dark:bg-[#0d1924] dark:text-slate-400">
              {ui.noResults}
            </p>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {displayedPuzzles.map((p) => (
                <PuzzleInteractiveCard key={p.slug} puzzle={p} locale={locale} dict={dict} />
              ))}
            </div>
          )}

          {hasMore && (
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setVisibleLimit((n) => n + 24)}
                className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#0d1924] dark:text-slate-100 dark:hover:bg-slate-800 tabular-nums"
              >
                {ui.showMore} ({displayedPuzzles.length} / {filteredPuzzles.length})
              </button>
              {filteredPuzzles.length - displayedPuzzles.length > 24 && (
                <button
                  type="button"
                  onClick={() => setVisibleLimit(filteredPuzzles.length)}
                  className="rounded-lg bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400 tabular-nums"
                >
                  {ui.showAll}
                </button>
              )}
            </div>
          )}
        </>
      )}
    </section>
  );
}

function PuzzleOfTheDayCard({
  puzzle,
  dateKey,
  locale,
  dict,
  ui,
}: {
  puzzle: (typeof PUZZLES_CATALOG)[number];
  dateKey: string;
  locale: LocaleCode;
  dict: UIDictionary;
  ui: ReturnType<typeof getPuzzleUiStrings>;
}) {
  const [answer, setAnswer] = useState("");
  const [status, setStatus] = useState<"idle" | "ok" | "err">("idle");
  const [showHint, setShowHint] = useState(false);
  const [showSol, setShowSol] = useState(false);
  const [solvedElapsed, setSolvedElapsed] = useState<number | undefined>(undefined);
  const [isNewBest, setIsNewBest] = useState(false);
  const locPuzzle = getLocalizedPuzzle(puzzle, locale);
  const { isSolved, getBestTime, markSolved } = usePuzzleProgress();
  const solved = isSolved(puzzle.slug);
  const bestTimeSec = getBestTime(puzzle.slug);
  const timer = usePuzzleTimer();

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = checkPuzzleAnswer(puzzle, answer);
    setStatus(ok ? "ok" : "err");
    if (ok) {
      const captured = timer.finishAndCapture();
      const { isNewBest: newBest } = markSolved(puzzle, captured);
      setSolvedElapsed(captured);
      setIsNewBest(newBest);
    }
  };

  return (
    <div
      id={`puzzle-daily-${puzzle.slug}`}
      className="overflow-hidden rounded-xl border border-amber-500/50 bg-white dark:border-amber-400/40 dark:bg-[#0d1924]"
    >
      <div className="grid lg:grid-cols-12">
        <Link
          prefetch={false}
          href={`/${locale}/puzzles/${puzzle.slug}`}
          className="block h-56 w-full bg-slate-100 dark:bg-[#08111a] lg:col-span-5 lg:h-full lg:min-h-[260px]"
        >
          <img
            src={getPuzzleImageSrc(puzzle.fileStem, locale)}
            alt={locPuzzle.title}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        </Link>

        <div className="flex flex-col justify-between space-y-4 p-5 sm:p-6 lg:col-span-7">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-2 font-semibold text-amber-700 dark:text-amber-400">
                <span>{ui.puzzleOfTheDay} · {locPuzzle.category}</span>
                {puzzle.difficulty && (
                  <span
                    className={
                      puzzle.difficulty === "easy"
                        ? "rounded px-1.5 py-0.5 text-[10px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                        : puzzle.difficulty === "medium"
                          ? "rounded px-1.5 py-0.5 text-[10px] font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-300"
                          : "rounded px-1.5 py-0.5 text-[10px] font-semibold bg-rose-500/15 text-rose-700 dark:text-rose-300"
                    }
                  >
                    {ui.difficulty[puzzle.difficulty]}
                  </span>
                )}
              </span>
              <div className="flex flex-wrap items-center gap-2.5">
                {solved && (
                  <span className="rounded-md border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                    {ui.solvedBadge}
                  </span>
                )}
                <span dir="ltr" className="font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                  #{String(puzzle.number).padStart(3, "0")} · {dateKey}
                </span>
                <SharePrintActions
                  locale={locale}
                  title={locPuzzle.title}
                  text={locPuzzle.prompt}
                  sharePath={`/${locale}/puzzles/${puzzle.slug}`}
                  printElementId={`puzzle-daily-${puzzle.slug}`}
                  size="sm"
                />
              </div>
            </div>
            <h3 className="text-xl font-bold text-slate-950 dark:text-white">
              <Link prefetch={false} href={`/${locale}/puzzles/${puzzle.slug}`} className="hover:underline">
                {locPuzzle.title}
              </Link>
            </h3>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {locPuzzle.prompt}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{ui.dailySubtitle}</p>
          </div>

          <div className="space-y-3">
            <PuzzleChallengeBar timer={timer} bestTimeSec={bestTimeSec} ui={ui} />

            <form onSubmit={handleCheck} className="fx-no-print flex flex-wrap gap-2.5">
              <input
                type="text"
                dir="ltr"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder={dict.puzzles.yourAnswer}
                className="min-w-[180px] flex-1 rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 font-mono text-sm text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
              />
              <button
                type="submit"
                className="shrink-0 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400"
              >
                {dict.puzzles.check}
              </button>
              <Link
                prefetch={false}
                href={`/${locale}/puzzles/${puzzle.slug}`}
                className="shrink-0 rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {ui.openPuzzle}
              </Link>
            </form>

            {status === "ok" && (
              <PuzzleShareResultCard
                title={locPuzzle.title}
                puzzleNumber={puzzle.number}
                sharePath={`/${locale}/puzzles/${puzzle.slug}`}
                solvedMessage={dict.puzzles.correct}
                elapsedSec={solvedElapsed}
                bestTimeSec={bestTimeSec}
                isNewBest={isNewBest}
                ui={ui}
              />
            )}
            {status === "err" && (
              <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{dict.puzzles.incorrect}</p>
            )}

            <div className="fx-no-print flex gap-4 text-xs">
              <button
                type="button"
                onClick={() => setShowHint((v) => !v)}
                className="font-medium text-sky-700 hover:underline dark:text-sky-400"
              >
                {showHint ? dict.puzzles.hideHint : dict.puzzles.showHint}
              </button>
              <button
                type="button"
                onClick={() => setShowSol((v) => !v)}
                className="font-medium text-amber-700 hover:underline dark:text-amber-400"
              >
                {showSol ? dict.puzzles.hideSolution : dict.puzzles.showSolution}
              </button>
            </div>

            {showHint && (
              <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600 dark:bg-[#08111a] dark:text-slate-300">
                {locPuzzle.hint}
              </p>
            )}
            {showSol && (
              <p className="rounded-lg bg-emerald-500/10 p-3 text-xs text-emerald-800 dark:text-emerald-200">
                {locPuzzle.explanation}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function PuzzleInteractiveCard({
  puzzle,
  locale,
  dict,
}: {
  puzzle: (typeof PUZZLES_CATALOG)[number];
  locale: LocaleCode;
  dict: UIDictionary;
}) {
  const [answer, setAnswer] = useState("");
  const [status, setStatus] = useState<"idle" | "ok" | "err">("idle");
  const [showHint, setShowHint] = useState(false);
  const [showSol, setShowSol] = useState(false);
  const [solvedElapsed, setSolvedElapsed] = useState<number | undefined>(undefined);
  const [isNewBest, setIsNewBest] = useState(false);
  const locPuzzle = getLocalizedPuzzle(puzzle, locale);
  const puzzleUi = getPuzzleUiStrings(locale);
  const { isSolved, getBestTime, markSolved } = usePuzzleProgress();
  const solved = isSolved(puzzle.slug);
  const bestTimeSec = getBestTime(puzzle.slug);
  const timer = usePuzzleTimer();

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = checkPuzzleAnswer(puzzle, answer);
    setStatus(ok ? "ok" : "err");
    if (ok) {
      const captured = timer.finishAndCapture();
      const { isNewBest: newBest } = markSolved(puzzle, captured);
      setSolvedElapsed(captured);
      setIsNewBest(newBest);
    }
  };

  return (
    <div
      id={`puzzle-card-${puzzle.slug}`}
      className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0d1924]"
    >
      <Link prefetch={false} href={`/${locale}/puzzles/${puzzle.slug}`} className="block h-44 w-full bg-slate-100 dark:bg-[#08111a]">
        <img
          src={getPuzzleImageSrc(puzzle.fileStem, locale)}
          alt={locPuzzle.title}
          referrerPolicy="no-referrer"
          loading="lazy"
          className="h-full w-full object-cover"
        />
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <span>{locPuzzle.category}</span>
            {puzzle.difficulty && (
              <span
                className={
                  puzzle.difficulty === "easy"
                    ? "rounded px-1.5 py-0.5 text-[10px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                    : puzzle.difficulty === "medium"
                      ? "rounded px-1.5 py-0.5 text-[10px] font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-300"
                      : "rounded px-1.5 py-0.5 text-[10px] font-semibold bg-rose-500/15 text-rose-700 dark:text-rose-300"
                }
              >
                {getPuzzleUiStrings(locale).difficulty[puzzle.difficulty]}
              </span>
            )}
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {solved && (
              <span className="rounded border border-emerald-500/40 bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                {puzzleUi.solvedBadge}
              </span>
            )}
            <span dir="ltr" className="font-mono tabular-nums">
              #{String(puzzle.number).padStart(3, "0")}
            </span>
            <SharePrintActions
              locale={locale}
              title={locPuzzle.title}
              text={locPuzzle.prompt}
              sharePath={`/${locale}/puzzles/${puzzle.slug}`}
              printElementId={`puzzle-card-${puzzle.slug}`}
              size="sm"
            />
          </div>
        </div>
        <h3 className="mt-0.5 text-base font-semibold text-slate-900 dark:text-white">
          <Link prefetch={false} href={`/${locale}/puzzles/${puzzle.slug}`} className="hover:underline">
            {locPuzzle.title}
          </Link>
        </h3>
        <p className="mt-1.5 flex-1 text-sm text-slate-600 dark:text-slate-300">{locPuzzle.prompt}</p>

        <PuzzleChallengeBar timer={timer} bestTimeSec={bestTimeSec} ui={puzzleUi} compact />

        <form onSubmit={handleCheck} className="fx-no-print mt-2.5 flex gap-2">
          <input
            type="text"
            dir="ltr"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder={dict.puzzles.yourAnswer}
            className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 font-mono text-sm text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
          />
          <button
            type="submit"
            className="shrink-0 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400"
          >
            {dict.puzzles.check}
          </button>
        </form>

        {status === "ok" && (
          <PuzzleShareResultCard
            title={locPuzzle.title}
            puzzleNumber={puzzle.number}
            sharePath={`/${locale}/puzzles/${puzzle.slug}`}
            solvedMessage={dict.puzzles.correct}
            elapsedSec={solvedElapsed}
            bestTimeSec={bestTimeSec}
            isNewBest={isNewBest}
            ui={puzzleUi}
            compact
          />
        )}
        {status === "err" && (
          <p className="mt-2 text-xs font-medium text-rose-600 dark:text-rose-400">{dict.puzzles.incorrect}</p>
        )}

        <div className="fx-no-print mt-3 flex gap-4 text-xs">
          <button
            type="button"
            onClick={() => setShowHint((v) => !v)}
            className="font-medium text-sky-700 hover:underline dark:text-sky-400"
          >
            {showHint ? dict.puzzles.hideHint : dict.puzzles.showHint}
          </button>
          <button
            type="button"
            onClick={() => setShowSol((v) => !v)}
            className="font-medium text-amber-700 hover:underline dark:text-amber-400"
          >
            {showSol ? dict.puzzles.hideSolution : dict.puzzles.showSolution}
          </button>
        </div>

        {showHint && (
          <p className="mt-2 rounded-lg bg-slate-50 p-2.5 text-xs text-slate-600 dark:bg-[#08111a] dark:text-slate-300">
            {locPuzzle.hint}
          </p>
        )}
        {showSol && (
          <p className="mt-2 rounded-lg bg-emerald-500/10 p-2.5 text-xs text-emerald-800 dark:text-emerald-200">
            {locPuzzle.explanation}
          </p>
        )}
      </div>
    </div>
  );
}
