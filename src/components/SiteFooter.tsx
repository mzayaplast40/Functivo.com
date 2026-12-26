import React from "react";
import Link from "next/link";
import { ALL_CATEGORIES, GLOBAL_CALCULATORS } from "@/lib/calculators";
import { ARCADE_CATALOG, PUZZLES_CATALOG } from "@/lib/games-and-puzzles";
import { LOCALES, type LocaleCode, type UIDictionary } from "@/i18n/translations";
import { PWAInstallButton } from "@/components/PWAInstallButton";

interface SiteFooterProps {
  locale: LocaleCode;
  dict: UIDictionary;
}

export function SiteFooter({ locale, dict }: SiteFooterProps) {
  const meta = LOCALES[locale];

  return (
    <footer
      dir={meta.dir}
      className="mt-12 border-t border-slate-200 bg-white/60 py-10 dark:border-slate-800 dark:bg-[#08111a]"
    >
      <div className="mx-auto max-w-7xl space-y-8 px-5">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-2.5">
            <Link
              prefetch={false}
              href={`/${locale}`}
              className="inline-flex items-center gap-2 text-base font-bold tracking-tight text-slate-900 dark:text-white"
            >
              <span
                aria-hidden="true"
                className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-slate-900 font-mono text-[11px] font-extrabold text-amber-400 dark:bg-amber-500 dark:text-slate-950"
              >
                F
              </span>
              <span>Functivo</span>
            </Link>
            <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {dict.footer.tagline}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
              {GLOBAL_CALCULATORS.length} {dict.nav.calculators} · {PUZZLES_CATALOG.length} {dict.nav.puzzles} · {ARCADE_CATALOG.length} {dict.nav.games}
            </p>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {dict.nav.calculators}
            </h3>
            <ul className="grid grid-cols-1 gap-1.5 text-xs">
              {ALL_CATEGORIES.slice(0, 6).map((cat) => (
                <li key={cat}>
                  <Link
                    prefetch={false}
                    href={`/${locale}/calculators?cat=${cat}`}
                    className="text-slate-600 transition-colors hover:text-slate-950 hover:underline dark:text-slate-300 dark:hover:text-amber-300"
                  >
                    {dict.categories[cat]}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {dict.categories.all}
            </h3>
            <ul className="grid grid-cols-1 gap-1.5 text-xs">
              {ALL_CATEGORIES.slice(6).map((cat) => (
                <li key={cat}>
                  <Link
                    prefetch={false}
                    href={`/${locale}/calculators?cat=${cat}`}
                    className="text-slate-600 transition-colors hover:text-slate-950 hover:underline dark:text-slate-300 dark:hover:text-amber-300"
                  >
                    {dict.categories[cat]}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  prefetch={false}
                  href={`/${locale}/calculators`}
                  className="font-semibold text-sky-700 hover:underline dark:text-amber-400"
                >
                  {dict.nav.calculators} ({GLOBAL_CALCULATORS.length})
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Functivo
            </h3>
            <ul className="space-y-1.5 text-xs">
              <li>
                <Link prefetch={false} href={`/${locale}/puzzles`} className="text-slate-600 hover:underline dark:text-slate-300">
                  {dict.nav.puzzles}
                </Link>
              </li>
              <li>
                <Link prefetch={false} href={`/${locale}/games`} className="text-slate-600 hover:underline dark:text-slate-300">
                  {dict.nav.games}
                </Link>
              </li>
              <li>
                <Link prefetch={false} href={`/${locale}/saved`} className="text-slate-600 hover:underline dark:text-slate-300">
                  {dict.nav.saved}
                </Link>
              </li>
              <li>
                <Link prefetch={false} href={`/${locale}/about`} className="text-slate-600 hover:underline dark:text-slate-300">
                  {dict.footer.about}
                </Link>
              </li>
              <li>
                <Link prefetch={false} href={`/${locale}/privacy`} className="text-slate-600 hover:underline dark:text-slate-300">
                  {dict.footer.privacy}
                </Link>
              </li>
              <li>
                <Link prefetch={false} href={`/${locale}/terms`} className="text-slate-600 hover:underline dark:text-slate-300">
                  {dict.footer.terms}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-3">
            <span>Functivo · {meta.label}</span>
            <PWAInstallButton locale={locale} />
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link prefetch={false} href={`/${locale}/about`} className="hover:underline">
              {dict.footer.about}
            </Link>
            <Link prefetch={false} href={`/${locale}/privacy`} className="hover:underline">
              {dict.footer.privacy}
            </Link>
            <Link prefetch={false} href={`/${locale}/terms`} className="hover:underline">
              {dict.footer.terms}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
