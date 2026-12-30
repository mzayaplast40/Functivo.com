import React from "react";
import Link from "next/link";
import { CalculatorIcon } from "@/components/CalculatorIcon";
import { LOCALES, type LocaleCode } from "@/i18n/translations";
import { getViralPhase10Bundle } from "@/i18n/viral/phase10";
import { getViralDisplayMeta } from "@/lib/viral/viralTitleHelper";
import {
  LIVE_VIRAL_CALCULATORS,
  VIRAL_RELATED_MAP,
  type ViralDailyCalculatorEntry,
} from "@/lib/viralDailyCalculators";

interface RelatedDailyCalculatorsProps {
  locale: LocaleCode;
  currentSlug: string;
}

function resolveCanonicalSlug(slug: string): string {
  if (slug === "percentage-ratio") return "discount-price-calculator";
  if (slug === "tile-flooring") return "paint-coverage";
  return slug;
}

export function RelatedDailyCalculators({
  locale,
  currentSlug,
}: RelatedDailyCalculatorsProps) {
  const dir = LOCALES[locale].dir;
  const nav = getViralPhase10Bundle(locale).nav;
  const canonical = resolveCanonicalSlug(currentSlug);

  const bySlug = new Map<string, ViralDailyCalculatorEntry>();
  for (const item of LIVE_VIRAL_CALCULATORS) {
    bySlug.set(item.existingSlug ?? item.targetSlug, item);
  }

  const relatedSlugs = VIRAL_RELATED_MAP[currentSlug] ?? VIRAL_RELATED_MAP[canonical] ?? [];
  const relatedItems = relatedSlugs
    .filter((s) => s !== currentSlug && s !== canonical)
    .map((s) => bySlug.get(s))
    .filter((item): item is ViralDailyCalculatorEntry => Boolean(item))
    .slice(0, 5);

  const currentIdx = LIVE_VIRAL_CALCULATORS.findIndex(
    (item) => (item.existingSlug ?? item.targetSlug) === canonical
  );
  const count = LIVE_VIRAL_CALCULATORS.length;
  const prevItem =
    currentIdx >= 0
      ? LIVE_VIRAL_CALCULATORS[(currentIdx - 1 + count) % count]
      : undefined;
  const nextItem =
    currentIdx >= 0
      ? LIVE_VIRAL_CALCULATORS[(currentIdx + 1) % count]
      : undefined;

  const prevMeta = prevItem ? getViralDisplayMeta(prevItem, locale) : null;
  const nextMeta = nextItem ? getViralDisplayMeta(nextItem, locale) : null;

  if (relatedItems.length === 0 && !prevItem && !nextItem) return null;

  return (
    <section
      dir={dir}
      className="fx-no-print space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0d1924] sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3.5 dark:border-slate-800">
        <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-white sm:text-lg">
          {nav.relatedHeading}
        </h2>
        <Link
          href={`/${locale}/top-viral-daily-calculators`}
          className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-500/20 dark:border-amber-400/35 dark:bg-amber-500/10 dark:text-amber-300"
        >
          <span aria-hidden="true" className={dir === "rtl" ? "rotate-180" : ""}>
            ←
          </span>
          <span>{nav.backToTop20}</span>
        </Link>
      </div>

      {relatedItems.length > 0 && (
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {relatedItems.map((item) => {
            const meta = getViralDisplayMeta(item, locale);
            return (
              <Link
                key={item.id}
                href={`/${locale}/calculators/${meta.hrefSlug}`}
                className="group flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 transition-colors hover:border-amber-500/70 hover:bg-white dark:border-slate-800 dark:bg-[#08111a]/75 dark:hover:border-amber-400/60 dark:hover:bg-[#112130]"
              >
                <CalculatorIcon slug={item.icon} category={item.category as never} size="sm" />
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="text-sm font-semibold leading-snug text-slate-900 transition-colors group-hover:text-amber-700 dark:text-white dark:group-hover:text-amber-300">
                    {meta.title}
                  </div>
                  <p className="line-clamp-2 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                    {meta.shortDesc}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {(prevItem || nextItem) && (
        <div className="grid gap-3 border-t border-slate-200 pt-4 dark:border-slate-800 sm:grid-cols-2">
          {prevItem && prevMeta ? (
            <Link
              href={`/${locale}/calculators/${prevMeta.hrefSlug}`}
              className="group flex items-center justify-start gap-3 rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-3 transition-colors hover:border-amber-500/70 hover:bg-white dark:border-slate-800 dark:bg-[#08111a]/60 dark:hover:border-amber-400/50 dark:hover:bg-[#112130]"
            >
              <span
                aria-hidden="true"
                className={`text-sm font-bold text-amber-600 dark:text-amber-400 ${
                  dir === "rtl" ? "rotate-180" : ""
                }`}
              >
                ←
              </span>
              <div className="min-w-0">
                <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {nav.prevLabel}
                </div>
                <div className="truncate text-xs font-bold text-slate-900 group-hover:text-amber-700 dark:text-white dark:group-hover:text-amber-300">
                  {prevMeta.title}
                </div>
              </div>
            </Link>
          ) : (
            <div />
          )}

          {nextItem && nextMeta ? (
            <Link
              href={`/${locale}/calculators/${nextMeta.hrefSlug}`}
              className="group flex items-center justify-end gap-3 rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-3 text-end transition-colors hover:border-amber-500/70 hover:bg-white dark:border-slate-800 dark:bg-[#08111a]/60 dark:hover:border-amber-400/50 dark:hover:bg-[#112130]"
            >
              <div className="min-w-0">
                <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {nav.nextLabel}
                </div>
                <div className="truncate text-xs font-bold text-slate-900 group-hover:text-amber-700 dark:text-white dark:group-hover:text-amber-300">
                  {nextMeta.title}
                </div>
              </div>
              <span
                aria-hidden="true"
                className={`text-sm font-bold text-amber-600 dark:text-amber-400 ${
                  dir === "rtl" ? "rotate-180" : ""
                }`}
              >
                →
              </span>
            </Link>
          ) : (
            <div />
          )}
        </div>
      )}
    </section>
  );
}
