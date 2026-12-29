"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LOCALES, type LocaleCode, type UIDictionary } from "@/i18n/translations";
import { getLocalizedThemeLabel } from "@/i18n/calculator-copy";
import { GlobeSelector } from "@/components/GlobeSelector";
import { FunctivoLogo } from "@/components/FunctivoLogo";
import { PWAInstallButton } from "@/components/PWAInstallButton";
import { OPEN_GLOBAL_SEARCH_EVENT } from "@/lib/search-events";
import { getViralBundle } from "@/i18n/viral";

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
  }, [pathname]);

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
  const navItems = [
    { href: `/${locale}/calculators`, label: dict.nav.calculators },
    { href: `/${locale}/top-viral-daily-calculators`, label: viralNavLabel },
    { href: `/${locale}/puzzles`, label: dict.nav.puzzles },
    { href: `/${locale}/games`, label: dict.nav.games },
    { href: `/${locale}/saved`, label: dict.nav.saved },
  ];

  const isNavActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-[#08111a]/95">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-2.5">
        <Link href={`/${locale}`}
          prefetch={false}
          className="fx-header-brand-link inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap text-lg font-bold tracking-tight text-slate-900 dark:text-white"
        >
          <FunctivoLogo className="h-[48px] w-auto shrink-0 md:h-[54px]" />
          <span>Functivo</span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
          {navItems.map((item) => {
            const active = isNavActive(item.href);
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
          dir={LOCALES[locale].dir}
          className="border-t border-slate-200 bg-white px-5 py-3 dark:border-slate-800 dark:bg-[#08111a] md:hidden"
        >
          <div className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active = isNavActive(item.href);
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
