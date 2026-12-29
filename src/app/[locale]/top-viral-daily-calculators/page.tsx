import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { CalculatorIcon } from "@/components/CalculatorIcon";
import { SeoHead } from "@/components/viral/SeoHead";
import { LOCALES, resolveLocale, TRANSLATIONS } from "@/i18n/translations";
import { getViralBundle } from "@/i18n/viral";
import { getViralPhase3Bundle } from "@/i18n/viral/phase3";
import { getViralPhase4Bundle } from "@/i18n/viral/phase4";
import { getViralPhase5Bundle } from "@/i18n/viral/phase5";
import { getViralPhase6Bundle } from "@/i18n/viral/phase6";
import { buildPageMetadata, getPublicOrigin } from "@/lib/seo";
import {
  LIVE_VIRAL_CALCULATORS,
  VIRAL_DAILY_CALCULATORS,
  type ViralBadge,
} from "@/lib/viralDailyCalculators";

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const locale = resolveLocale(params.locale);
  const bundle = getViralBundle(locale);
  return buildPageMetadata({
    title: bundle.section.seoTitle,
    description: bundle.section.seoDescription,
    locale,
    pathWithoutLocale: "/top-viral-daily-calculators",
  });
}

function getBadgeStyle(badge: ViralBadge): string {
  switch (badge) {
    case "popular":
      return "bg-amber-500/15 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300";
    case "enhanced":
      return "bg-emerald-500/15 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300";
    case "new":
      return "bg-sky-500/15 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300";
    case "comingSoon":
      return "bg-slate-200/80 text-slate-600 dark:bg-slate-800 dark:text-slate-400";
  }
}

export default function TopViralDailyCalculatorsPage({
  params,
}: {
  params: { locale: string };
}) {
  const locale = resolveLocale(params.locale);
  const dict = TRANSLATIONS[locale];
  const meta = LOCALES[locale];
  const bundle = getViralBundle(locale);
  const phase3 = getViralPhase3Bundle(locale);
  const phase4 = getViralPhase4Bundle(locale);
  const phase5 = getViralPhase5Bundle(locale);
  const phase6 = getViralPhase6Bundle(locale);
  const sec = bundle.section;
  const origin = getPublicOrigin();
  const pageUrl = origin
    ? `${origin}/${locale}/top-viral-daily-calculators`
    : `/${locale}/top-viral-daily-calculators`;

  const badgeLabel = (b: ViralBadge) => {
    switch (b) {
      case "popular":
        return sec.badgePopular;
      case "enhanced":
        return sec.badgeEnhanced;
      case "new":
        return sec.badgeNew;
      case "comingSoon":
        return sec.badgeComingSoon;
    }
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: sec.title,
        description: sec.seoDescription,
        url: pageUrl,
        inLanguage: locale,
        hasPart: LIVE_VIRAL_CALCULATORS.map((item) => ({
          "@type": "SoftwareApplication",
          name:
            item.phase3Slot === "water"
              ? phase3.water.title
              : item.phase4Slot === "ovulation"
                ? phase4.ovulation.title
                : item.phase6Slot === "reading"
                  ? phase6.reading.title
                  : item.id === "gpa-calculator"
                    ? phase6.gpa.title
                    : item.id === "pregnancy-due-date"
                      ? phase4.pregnancy.title
                      : item.id === "business-days"
                        ? phase5.datediff.title
                        : item.id === "countdown-event"
                          ? phase5.countdown.title
                          : sec.slots[item.i18nKey].title,
          url: origin
            ? `${origin}/${locale}/calculators/${item.existingSlug ?? item.targetSlug}`
            : `/${locale}/calculators/${item.existingSlug ?? item.targetSlug}`,
          applicationCategory:
            item.id === "gpa-calculator"
              ? "EducationalApplication"
              : item.phase3Slot === "water" ||
                  item.phase4Slot === "ovulation" ||
                  item.id === "sleep-cycle" ||
                  item.id === "pregnancy-due-date"
                ? "HealthApplication"
                : "UtilitiesApplication",
          operatingSystem: "All",
          isAccessibleForFree: true,
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Functivo",
            item: origin ? `${origin}/${locale}` : `/${locale}`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: sec.title,
          },
        ],
      },
    ],
  };

  const upcomingSlots = VIRAL_DAILY_CALCULATORS.filter((item) => item.status === "coming-soon");

  return (
    <div
      dir={meta.dir}
      className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#08111a] dark:text-slate-100"
    >
      <SeoHead jsonLd={jsonLd} />
      <SiteHeader locale={locale} dict={dict} />

      <main className="mx-auto max-w-6xl space-y-10 px-5 py-8">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400"
        >
          <Link href={`/${locale}`} className="hover:underline">
            Functivo
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-slate-900 dark:text-slate-200">{sec.navLabel}</span>
        </nav>

        {/* Hero */}
        <section className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0d1924] sm:p-8">
          <div className="max-w-3xl space-y-3">
            <span className="inline-flex items-center gap-2 rounded-md bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
              <span>{sec.heroEyebrow}</span>
              <span aria-hidden="true">·</span>
              <span>{sec.liveCountLabel}</span>
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              {sec.title}
            </h1>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
              {sec.subtitle}
            </p>
          </div>
          <div className="mt-5 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3.5 text-xs">
            <span className="font-bold text-emerald-800 dark:text-emerald-300">
              {sec.mergedBannerTitle}:{" "}
            </span>
            <span className="text-slate-700 dark:text-slate-200">
              {sec.mergedBannerBody}
            </span>
          </div>
        </section>

        {/* Live Phase 1 Cards */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white sm:text-xl">
              {sec.liveHeading}
            </h2>
            <span className="rounded-md bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
              <bdi dir="ltr">{LIVE_VIRAL_CALCULATORS.length} / {VIRAL_DAILY_CALCULATORS.length}</bdi>
            </span>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {LIVE_VIRAL_CALCULATORS.map((item) => {
              const copy =
                item.phase3Slot === "water"
                  ? { title: phase3.water.title, shortDesc: phase3.water.subtitle }
                  : item.phase4Slot === "ovulation"
                    ? { title: phase4.ovulation.title, shortDesc: phase4.ovulation.subtitle }
                    : item.phase6Slot === "reading"
                      ? { title: phase6.reading.title, shortDesc: phase6.reading.subtitle }
                      : item.id === "gpa-calculator"
                        ? { title: phase6.gpa.title, shortDesc: phase6.gpa.subtitle }
                        : item.id === "pregnancy-due-date"
                          ? { title: phase4.pregnancy.title, shortDesc: phase4.pregnancy.subtitle }
                          : item.id === "business-days"
                            ? { title: phase5.datediff.title, shortDesc: phase5.datediff.subtitle }
                            : item.id === "countdown-event"
                              ? { title: phase5.countdown.title, shortDesc: phase5.countdown.subtitle }
                              : sec.slots[item.i18nKey];
              return (
                <Link
                  key={item.id}
                  href={`/${locale}/calculators/${item.existingSlug ?? item.targetSlug}`}
                  className="group flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:border-amber-500/70 hover:bg-slate-50/70 dark:border-slate-800 dark:bg-[#0d1924] dark:hover:border-amber-400/60 dark:hover:bg-[#112130]"
                >
                  <div className="flex items-start gap-4">
                    <CalculatorIcon slug={item.icon} category={item.category as never} size="lg" />
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {item.badges.map((b) => (
                          <span
                            key={b}
                            className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${getBadgeStyle(b)}`}
                          >
                            {badgeLabel(b)}
                          </span>
                        ))}
                      </div>
                      <h3 className="text-base font-bold text-slate-900 transition-colors group-hover:text-amber-700 dark:text-white dark:group-hover:text-amber-300">
                        {copy.title}
                      </h3>
                      <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {copy.shortDesc}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between border-t border-slate-200 pt-3 text-xs font-semibold text-amber-700 dark:border-slate-800 dark:text-amber-300">
                    <span>{sec.openCalculator}</span>
                    <span aria-hidden="true" className={meta.dir === "rtl" ? "rotate-180" : ""}>
                      →
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Full 20-Tool Roadmap (Disabled Coming Soon Cards) */}
        <section className="space-y-4 border-t border-slate-200 pt-8 dark:border-slate-800">
          <div className="space-y-1">
            <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              {sec.roadmapHeading}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {sec.roadmapSubtitle}
            </p>
          </div>
          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {upcomingSlots.map((item) => {
              const copy = sec.slots[item.i18nKey];
              return (
                <div
                  key={item.id}
                  aria-disabled="true"
                  className="flex items-start gap-3.5 rounded-xl border border-slate-200/80 bg-white/70 p-4 opacity-75 dark:border-slate-800/80 dark:bg-[#0d1924]/70"
                >
                  <CalculatorIcon slug={item.icon} category={item.category as never} size="md" />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                        <bdi dir="ltr">#{item.order}</bdi>
                      </span>
                      <span className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${getBadgeStyle("comingSoon")}`}>
                        {sec.comingSoon}
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                      {copy.title}
                    </h3>
                    <p className="line-clamp-2 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                      {copy.shortDesc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>
      <SiteFooter locale={locale} dict={dict} />
    </div>
  );
}
