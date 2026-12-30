"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LOCALES, type LocaleCode, type UIDictionary } from "@/i18n/translations";
import { getLocalizedThemeLabel } from "@/i18n/calculator-copy";
import { GlobeSelector } from "@/components/GlobeSelector";
import { FunctivoLogo } from "@/components/FunctivoLogo";
import { PWAInstallButton } from "@/components/PWAInstallButton";
import { OPEN_GLOBAL_SEARCH_EVENT } from "@/lib/search-events";
import { getViralBundle } from "@/i18n/viral";
import { getViralPhase10Bundle } from "@/i18n/viral/phase10";
import { getExpansionPhase1Bundle } from "@/i18n/expansion/phase1";
import { getExpansionPhase2Bundle } from "@/i18n/expansion/phase2";
import { getExpansionPhase3Bundle } from "@/i18n/expansion/phase3";
import { getExpansionPhase4Bundle } from "@/i18n/expansion/phase4";
import { getViralDisplayMeta } from "@/lib/viral/viralTitleHelper";
import {
  LIVE_VIRAL_CALCULATORS,
  VIRAL_NAV_GROUP_ORDER,
} from "@/lib/viralDailyCalculators";

export const THEME_STORAGE_KEY = "fx-theme";
export const THEME_CHANGE_EVENT = "fx-theme-changed";

interface SiteHeaderProps {
  locale: LocaleCode;
  dict: UIDictionary;
  onOpenSearch?: () => void;
}

export function SiteHeader({ locale, dict, onOpenSearch }: SiteHeaderProps) {
  const pathname = usePathname() || `/${locale}`;
  const [darkMode, setDarkMode] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileMegaOpen, setMobileMegaOpen] = useState(false);
  const megaContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const meta = LOCALES[locale];
    document.documentElement.lang = locale;
    document.documentElement.dir = meta.dir;
  }, [locale]);

  useEffect(() => {
    const syncFromDom = () => {
      setDarkMode(document.documentElement.classList.contains("dark"));
    };
    syncFromDom();

    const onThemeEvent = (ev: Event) => {
      const custom = ev as CustomEvent<boolean>;
      if (typeof custom.detail === "boolean") {
        setDarkMode(custom.detail);
      } else {
        syncFromDom();
      }
    };
    window.addEventListener(THEME_CHANGE_EVENT, onThemeEvent);
    return () => window.removeEventListener(THEME_CHANGE_EVENT, onThemeEvent);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setMegaOpen(false);
    setMobileMegaOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!megaOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMegaOpen(false);
    };
    const onMouseDown = (e: MouseEvent) => {
      if (
        megaContainerRef.current &&
        !megaContainerRef.current.contains(e.target as Node)
      ) {
        setMegaOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onMouseDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onMouseDown);
    };
  }, [megaOpen]);

  const toggleTheme = () => {
    const next = !darkMode;
    setDarkMode(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next ? "dark" : "light");
    } catch {
      // ignore storage errors
    }
    window.dispatchEvent(new CustomEvent<boolean>(THEME_CHANGE_EVENT, { detail: next }));
  };

  const viralNavLabel = getViralBundle(locale).section.navLabel;
  const navPhase10 = getViralPhase10Bundle(locale).nav;
  const exp1 = getExpansionPhase1Bundle(locale);
  const exp2 = getExpansionPhase2Bundle(locale);
  const exp3 = getExpansionPhase3Bundle(locale);
  const exp4 = getExpansionPhase4Bundle(locale);
  const viralHref = `/${locale}/top-viral-daily-calculators`;
  const featuredNewLinks = useMemo(
    () => [
      { href: `/${locale}/calculators/creator-earnings-calculator`, label: exp1.creatorEarnings.navName },
      { href: `/${locale}/calculators/ai-token-cost`, label: exp1.aiTokenCost.navName },
      { href: `/${locale}/calculators/api-rate-limit-capacity`, label: exp1.apiRateLimit.navName },
      { href: `/${locale}/calculators/freelance-rate`, label: exp2.freelanceRate.navName },
      { href: `/${locale}/calculators/payment-processing-fee`, label: exp2.paymentFees.navName },
      { href: `/${locale}/calculators/invoice-late-fee-calculator`, label: exp2.invoiceLateFee.navName },
      { href: `/${locale}/calculators/chargeback-dispute-ratio`, label: exp2.chargebackRatio.navName },
      { href: `/${locale}/calculators/rent-vs-buy`, label: exp3.rentVsBuy.navName },
      { href: `/${locale}/calculators/debt-to-income`, label: exp3.dti.navName },
      { href: `/${locale}/calculators/net-worth-calculator`, label: exp3.netWorth.navName },
      { href: `/${locale}/calculators/student-loan-payoff`, label: exp3.studentLoanPayoff.navName },
      { href: `/${locale}/calculators/credit-card-payoff`, label: exp4.cardPayoff.navName },
      { href: `/${locale}/calculators/car-ownership-cost`, label: exp4.carOwnership.navName },
      { href: `/${locale}/calculators/loan-comparison-calculator`, label: exp4.loanComparison.navName },
      { href: `/${locale}/calculators/road-trip-cost-split`, label: exp4.roadTripCostSplit.navName },
    ],
    [locale, exp1, exp2, exp3, exp4]
  );

  const groupedViral = useMemo(() => {
    return VIRAL_NAV_GROUP_ORDER.map((group) => ({
      group,
      label: navPhase10.groups[group],
      items: LIVE_VIRAL_CALCULATORS.filter((item) => item.navGroup === group).map((item) => ({
        item,
        meta: getViralDisplayMeta(item, locale),
      })),
    }));
  }, [locale, navPhase10.groups]);

  const navItems = [
    { href: `/${locale}/calculators`, label: dict.nav.calculators },
    { href: viralHref, label: viralNavLabel, isMega: true },
    { href: `/${locale}/puzzles`, label: dict.nav.puzzles },
    { href: `/${locale}/games`, label: dict.nav.games },
    { href: `/${locale}/saved`, label: dict.nav.saved },
  ];

  const isNavActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  const dir = LOCALES[locale].dir;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-[#08111a]/95">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-2.5">
        <Link
          href={`/${locale}`}
          prefetch={false}
          className="fx-header-brand-link inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap text-lg font-bold tracking-tight text-slate-900 dark:text-white"
        >
          <FunctivoLogo className="h-[48px] w-auto shrink-0 md:h-[54px]" />
          <span>Functivo</span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
          {navItems.map((item) => {
            const active = isNavActive(item.href);
            if (item.isMega) {
              return (
                <div
                  key={item.href}
                  ref={megaContainerRef}
                  className="relative"
                  onMouseEnter={() => setMegaOpen(true)}
                  onMouseLeave={() => setMegaOpen(false)}
                >
                  <button
                    type="button"
                    aria-expanded={megaOpen}
                    aria-haspopup="true"
                    data-active={active || megaOpen ? "true" : "false"}
                    onClick={() => setMegaOpen((v) => !v)}
                    className="fx-header-nav-link inline-flex shrink-0 items-center gap-1 whitespace-nowrap py-1.5 text-sm leading-normal"
                  >
                    <span className="inline-grid place-items-center">
                      <span
                        aria-hidden="true"
                        className="invisible col-start-1 row-start-1 select-none font-extrabold"
                      >
                        {item.label}
                      </span>
                      <span className="col-start-1 row-start-1">{item.label}</span>
                    </span>
                    <svg
                      viewBox="0 0 24 24"
                      className={`h-3.5 w-3.5 transition-transform ${megaOpen ? "rotate-180" : ""}`}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  </button>

                  {megaOpen && (
                    <div
                      dir={dir}
                      role="region"
                      aria-label={navPhase10.megaMenuTitle}
                      className="fixed inset-x-0 top-[68px] z-50 mx-auto max-w-6xl px-5"
                    >
                      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-700 dark:bg-[#0d1924]">
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
                          <div>
                            <div className="text-sm font-bold text-slate-900 dark:text-white">
                              {navPhase10.megaMenuTitle}
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                              {navPhase10.megaMenuSubtitle}
                            </p>
                          </div>
                          <Link
                            href={viralHref}
                            prefetch={false}
                            onClick={() => setMegaOpen(false)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400"
                          >
                            <span>{navPhase10.viewAllLabel}</span>
                            <span aria-hidden="true" className={dir === "rtl" ? "rotate-180" : ""}>
                              →
                            </span>
                          </Link>
                        </div>

                        <div className="grid grid-cols-5 gap-4">
                          {groupedViral.map(({ group, label, items }) => (
                            <div key={group} className="space-y-2">
                              <div className="text-[11px] font-bold uppercase tracking-wide text-amber-700 dark:text-amber-300">
                                {label}
                              </div>
                              <ul className="space-y-1">
                                {items.map(({ item: entry, meta: entryMeta }) => (
                                  <li key={entry.id}>
                                    <Link
                                      href={`/${locale}/calculators/${entryMeta.hrefSlug}`}
                                      prefetch={false}
                                      onClick={() => setMegaOpen(false)}
                                      className="block rounded-lg px-2 py-1.5 text-xs font-medium leading-snug text-slate-700 transition-colors hover:bg-slate-100 hover:text-amber-700 dark:text-slate-200 dark:hover:bg-[#112130] dark:hover:text-amber-300"
                                    >
                                      {entryMeta.title}
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>

                        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-200 pt-3 dark:border-slate-800">
                          <span className="text-[11px] font-bold uppercase tracking-wide text-amber-700 dark:text-amber-300">
                            {exp1.exploreNewHeading}:
                          </span>
                          {featuredNewLinks.map((lnk) => (
                            <Link
                              key={lnk.href}
                              href={lnk.href}
                              prefetch={false}
                              onClick={() => setMegaOpen(false)}
                              className="rounded-lg border border-amber-500/35 bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-900 transition-colors hover:bg-amber-500/20 dark:border-amber-400/35 dark:text-amber-200"
                            >
                              {lnk.label}
                            </Link>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={false}
                data-active={active ? "true" : "false"}
                aria-current={active ? "page" : undefined}
                className="fx-header-nav-link whitespace-nowrap shrink-0 py-1.5 text-sm leading-normal"
              >
                <span className="inline-grid place-items-center">
                  <span
                    aria-hidden="true"
                    className="invisible col-start-1 row-start-1 select-none font-extrabold"
                  >
                    {item.label}
                  </span>
                  <span className="col-start-1 row-start-1">{item.label}</span>
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden xl:block">
            <PWAInstallButton locale={locale} />
          </div>
          <GlobeSelector locale={locale} />

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={getLocalizedThemeLabel(darkMode, locale)}
            title={getLocalizedThemeLabel(darkMode, locale)}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-950 dark:border-slate-700 dark:bg-[#0d1924] dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            {darkMode ? (
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
              </svg>
            ) : (
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
              </svg>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              if (onOpenSearch) {
                onOpenSearch();
              } else {
                window.dispatchEvent(new Event(OPEN_GLOBAL_SEARCH_EVENT));
              }
            }}
            className="hidden whitespace-nowrap shrink-0 items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400 sm:inline-flex"
          >
            <span>{dict.nav.searchButton}</span>
            <kbd className="hidden rounded border border-white/25 px-1 font-mono text-[10px] opacity-80 dark:border-slate-950/30 lg:inline">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-label={
              mobileOpen
                ? locale === "ar"
                  ? "إغلاق القائمة"
                  : locale === "ur"
                    ? "مینو بند کریں"
                    : locale === "it"
                      ? "Chiudi menu"
                      : locale === "bn"
                        ? "মেনু বন্ধ করুন"
                        : locale === "id"
                          ? "Tutup menu"
                          : "Close menu"
                : locale === "ar"
                  ? "فتح القائمة"
                  : locale === "ur"
                    ? "مینو کھولیں"
                    : locale === "it"
                      ? "Apri menu"
                      : locale === "bn"
                        ? "মেনু খুলুন"
                        : locale === "id"
                          ? "Buka menu"
                          : "Open menu"
            }
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-[#0d1924] dark:text-slate-200 dark:hover:bg-slate-800 md:hidden"
          >
            {mobileOpen ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile"
          dir={dir}
          className="max-h-[75vh] overflow-y-auto border-t border-slate-200 bg-white px-5 py-3 dark:border-slate-800 dark:bg-[#08111a] md:hidden"
        >
          <div className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active = isNavActive(item.href);
              if (item.isMega) {
                return (
                  <div key={item.href} className="space-y-1">
                    <button
                      type="button"
                      aria-expanded={mobileMegaOpen}
                      onClick={() => setMobileMegaOpen((v) => !v)}
                      className="fx-header-nav-link fx-header-nav-link--mobile flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm leading-normal"
                    >
                      <span>{item.label}</span>
                      <svg
                        viewBox="0 0 24 24"
                        className={`h-4 w-4 transition-transform ${mobileMegaOpen ? "rotate-180" : ""}`}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M6 9l6 6 6-6" />
                      </svg>
                    </button>
                    {mobileMegaOpen && (
                      <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#0d1924]">
                        <Link
                          href={viralHref}
                          prefetch={false}
                          onClick={() => setMobileOpen(false)}
                          className="block rounded-lg bg-amber-500 px-3 py-2 text-center text-xs font-semibold text-slate-950"
                        >
                          {navPhase10.viewAllLabel}
                        </Link>
                        {groupedViral.map(({ group, label, items }) => (
                          <div key={group} className="space-y-1">
                            <div className="px-1 text-[10px] font-bold uppercase tracking-wide text-amber-700 dark:text-amber-300">
                              {label}
                            </div>
                            {items.map(({ item: entry, meta: entryMeta }) => (
                              <Link
                                key={entry.id}
                                href={`/${locale}/calculators/${entryMeta.hrefSlug}`}
                                prefetch={false}
                                onClick={() => setMobileOpen(false)}
                                className="block rounded-lg px-2 py-1.5 text-xs text-slate-700 hover:bg-white dark:text-slate-200 dark:hover:bg-[#112130]"
                              >
                                {entryMeta.title}
                              </Link>
                            ))}
                          </div>
                        ))}
                        <div className="space-y-1 border-t border-slate-200 pt-2 dark:border-slate-800">
                          <div className="px-1 text-[10px] font-bold uppercase tracking-wide text-amber-700 dark:text-amber-300">
                            {exp1.exploreNewHeading}
                          </div>
                          {featuredNewLinks.map((lnk) => (
                            <Link
                              key={lnk.href}
                              href={lnk.href}
                              prefetch={false}
                              onClick={() => setMobileOpen(false)}
                              className="block rounded-lg px-2 py-1.5 text-xs font-semibold text-amber-800 hover:bg-white dark:text-amber-300 dark:hover:bg-[#112130]"
                            >
                              {lnk.label}
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={false}
                  data-active={active ? "true" : "false"}
                  aria-current={active ? "page" : undefined}
                  className="fx-header-nav-link fx-header-nav-link--mobile rounded-lg px-3 py-2.5 text-sm leading-normal"
                >
                  <span>{item.label}</span>
                </Link>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                if (onOpenSearch) {
                  onOpenSearch();
                } else {
                  window.dispatchEvent(new Event(OPEN_GLOBAL_SEARCH_EVENT));
                }
              }}
              className="mt-2 rounded-lg bg-slate-900 px-3 py-2.5 text-center text-xs font-semibold text-white hover:bg-slate-800 dark:bg-amber-500 dark:text-slate-950"
            >
              {dict.nav.searchButton}
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
