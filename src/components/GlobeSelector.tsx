"use client";

import React, { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { LOCALES, LOCALE_CODES, type LocaleCode } from "@/i18n/translations";
import {
  FX_CURRENCY_EVENT,
  FX_CURRENCY_STORAGE_KEY,
  WORLD_LANGUAGE_CURRENCIES,
  type WorldLanguageCurrency,
} from "@/i18n/world-currencies";
import { GLOBE_UI } from "@/i18n/ui-extra";
import { getPhase3UiStrings } from "@/i18n/phase3-ui";
import { NeumorphicSearchInput } from "@/components/NeumorphicSearchInput";

interface GlobeSelectorProps {
  locale: LocaleCode;
}

export function GlobeSelector({ locale }: GlobeSelectorProps) {
  const pathname = usePathname() || `/${locale}`;
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [activeCurrency, setActiveCurrency] = useState<string>(LOCALES[locale].defaultCurrency);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(FX_CURRENCY_STORAGE_KEY);
      setActiveCurrency(saved || LOCALES[locale].defaultCurrency);
    } catch {
      setActiveCurrency(LOCALES[locale].defaultCurrency);
    }

    const onCurrencyChange = (ev: Event) => {
      const custom = ev as CustomEvent<string | null>;
      setActiveCurrency(custom.detail || LOCALES[locale].defaultCurrency);
    };
    window.addEventListener(FX_CURRENCY_EVENT, onCurrencyChange);
    return () => window.removeEventListener(FX_CURRENCY_EVENT, onCurrencyChange);
  }, [locale]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return WORLD_LANGUAGE_CURRENCIES;
    return WORLD_LANGUAGE_CURRENCIES.filter(
      (item) =>
        item.languageNative.toLowerCase().includes(q) ||
        item.languageEn.toLowerCase().includes(q) ||
        item.countryEn.toLowerCase().includes(q) ||
        item.currencyCode.toLowerCase().includes(q) ||
        item.currencyName.toLowerCase().includes(q)
    );
  }, [search]);

  const primaryItems = useMemo(() => filtered.filter((item) => item.isPrimarySiteLocale), [filtered]);
  const worldItems = useMemo(() => filtered.filter((item) => !item.isPrimarySiteLocale), [filtered]);

  const buildLocaleHref = (nextLocale: LocaleCode) => {
    const segments = pathname.split("/").filter(Boolean);
    if (segments.length > 0 && (LOCALE_CODES as readonly string[]).includes(segments[0])) {
      segments[0] = nextLocale;
      return `/${segments.join("/")}`;
    }
    return `/${nextLocale}${pathname === "/" ? "" : pathname}`;
  };

  const applyCurrency = (code: string | null) => {
    try {
      if (code) {
        localStorage.setItem(FX_CURRENCY_STORAGE_KEY, code);
      } else {
        localStorage.removeItem(FX_CURRENCY_STORAGE_KEY);
      }
    } catch {
      // ignore storage errors
    }
    const nextCode = code || LOCALES[locale].defaultCurrency;
    setActiveCurrency(nextCode);
    window.dispatchEvent(new CustomEvent<string | null>(FX_CURRENCY_EVENT, { detail: code }));
  };

  const handleSelect = (item: WorldLanguageCurrency) => {
    applyCurrency(item.currencyCode);
    setOpen(false);
    setSearch("");

    if (item.siteLocaleCode && item.siteLocaleCode !== locale) {
      window.location.assign(buildLocaleHref(item.siteLocaleCode));
    }
  };

  const handleResetCurrency = () => {
    applyCurrency(null);
  };

  const ui = GLOBE_UI[locale];
  const isDefaultCurrency = activeCurrency === LOCALES[locale].defaultCurrency;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`${ui.selectorLabel}: ${locale.toUpperCase()} ${LOCALES[locale].label}`}
        title={`${locale.toUpperCase()} · ${LOCALES[locale].label} · ${activeCurrency}`}
        className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-800 transition-colors hover:border-amber-500/70 hover:bg-slate-100 hover:text-slate-950 dark:border-slate-700 dark:bg-[#0d1924] dark:text-slate-100 dark:hover:border-amber-400/60 dark:hover:bg-slate-800 dark:hover:text-white"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="shrink-0 text-amber-600 dark:text-amber-400"
        >
          <circle cx="12" cy="12" r="10" />
          <path d="M2 12h20" />
          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>
        <span dir="ltr" className="font-mono text-[11px] font-bold tracking-wide text-slate-900 dark:text-white">
          {locale.toUpperCase()}
        </span>
        <span className="hidden text-slate-300 dark:text-slate-600 sm:inline" aria-hidden="true">
          ·
        </span>
        <span className="hidden max-w-[110px] truncate font-medium text-slate-700 dark:text-slate-200 sm:inline">
          {LOCALES[locale].label}
        </span>
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="shrink-0 opacity-60"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 p-4 pt-14 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={ui.dialogLabel}
            dir={LOCALES[locale].dir}
            className="w-full max-w-2xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-[#0d1924]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  {ui.heading}
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {LOCALES[locale].label} · {activeCurrency}
                  {!isDefaultCurrency && (
                    <>
                      {" "}
                      <button
                        type="button"
                        onClick={handleResetCurrency}
                        className="font-medium text-amber-600 hover:underline dark:text-amber-400"
                      >
                        ({ui.reset})
                      </button>
                    </>
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg px-2.5 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                ESC
              </button>
            </div>

            <div className="border-b border-slate-200 px-5 py-3 dark:border-slate-800">
              <NeumorphicSearchInput
                autoFocus
                value={search}
                onChange={setSearch}
                placeholder={ui.placeholder}
                clearLabel={getPhase3UiStrings(locale).searchHistoryClear}
              />
            </div>

            <div className="max-h-[62vh] space-y-6 overflow-y-auto p-5">
              {filtered.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
                  {ui.empty}
                </p>
              ) : (
                <>
                  {primaryItems.length > 0 && (
                    <section className="space-y-2.5">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        {ui.primaryHeading}
                      </h3>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {primaryItems.map((item) => {
                          const isActive =
                            item.siteLocaleCode === locale && activeCurrency === item.currencyCode;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => handleSelect(item)}
                              className={`flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-start transition-colors ${
                                isActive
                                  ? "border-amber-500 bg-amber-500/10 text-slate-950 dark:text-white"
                                  : "border-slate-200 bg-slate-50/70 text-slate-800 hover:border-slate-400 dark:border-slate-800 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-slate-600"
                              }`}
                            >
                              <span className="truncate text-sm font-medium">{item.languageNative}</span>
                              <span
                                dir="ltr"
                                className="shrink-0 font-mono text-xs font-semibold tabular-nums text-amber-700 dark:text-amber-400"
                              >
                                {item.currencyCode}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </section>
                  )}

                  {worldItems.length > 0 && (
                    <section className="space-y-2.5">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        {ui.worldHeading}
                      </h3>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {worldItems.map((item) => {
                          const isActive =
                            activeCurrency === item.currencyCode &&
                            (!item.siteLocaleCode || item.siteLocaleCode === locale);
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => handleSelect(item)}
                              className={`flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2 text-start transition-colors ${
                                isActive
                                  ? "border-amber-500 bg-amber-500/10 text-slate-950 dark:text-white"
                                  : "border-slate-200 bg-white text-slate-800 hover:border-slate-400 dark:border-slate-800 dark:bg-[#08111a]/70 dark:text-slate-200 dark:hover:border-slate-600"
                              }`}
                            >
                              <div className="min-w-0">
                                <div className="truncate text-xs font-medium text-slate-900 dark:text-white">
                                  {item.languageNative}
                                </div>
                                <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                                  {item.countryEn} · {item.currencyName}
                                </div>
                              </div>
                              <span
                                dir="ltr"
                                className="shrink-0 font-mono text-xs font-semibold tabular-nums text-amber-700 dark:text-amber-400"
                              >
                                {item.currencyCode}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </section>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
