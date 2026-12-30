import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { RandomPickerWheelDice } from "@/components/viral/RandomPickerWheelDice";
import { HowToUse } from "@/components/viral/HowToUse";
import { FaqAccordion } from "@/components/viral/FaqAccordion";
import { LOCALES, resolveLocale, TRANSLATIONS } from "@/i18n/translations";
import { getLocalizedCalcName } from "@/i18n/calculator-copy";
import { getViralBundle } from "@/i18n/viral";
import { getViralPhase9Bundle } from "@/i18n/viral/phase9";
import { getCalculatorBySlug } from "@/lib/calculators";
import { buildPageMetadata, getPublicOrigin, safeJsonLd } from "@/lib/seo";
import { RelatedDailyCalculators } from "@/components/viral/RelatedDailyCalculators";
import { INDEXABLE_RANDOM_PRESETS } from "@/lib/viral/randomPickerMath";

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const locale = resolveLocale(params.locale);
  const copy = getViralPhase9Bundle(locale).random;
  return buildPageMetadata({
    title: copy.seoTitle,
    description: copy.seoDescription,
    locale,
    pathWithoutLocale: "/calculators/random-picker-wheel-dice",
  });
}

export default function RandomPickerWheelDicePage({
  params,
}: {
  params: { locale: string };
}) {
  const locale = resolveLocale(params.locale);
  const dict = TRANSLATIONS[locale];
  const meta = LOCALES[locale];
  const viralBundle = getViralBundle(locale);
  const phase9 = getViralPhase9Bundle(locale);
  const copy = phase9.random;
  const origin = getPublicOrigin();
  const pageUrl = origin
    ? `${origin}/${locale}/calculators/random-picker-wheel-dice`
    : `/${locale}/calculators/random-picker-wheel-dice`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        name: copy.title,
        description: copy.seoDescription,
        url: pageUrl,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "All",
        browserRequirements: "Requires JavaScript",
        isAccessibleForFree: true,
        inLanguage: locale,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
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
            name: viralBundle.section.navLabel,
            item: origin
              ? `${origin}/${locale}/top-viral-daily-calculators`
              : `/${locale}/top-viral-daily-calculators`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: copy.title,
          },
        ],
      },
      {
        "@type": "FAQPage",
        inLanguage: locale,
        mainEntity: copy.faqs.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
    ],
  };

  return (
    <div
      dir={meta.dir}
      className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#08111a] dark:text-slate-100"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <SiteHeader locale={locale} dict={dict} />

      <main className="mx-auto max-w-6xl space-y-8 px-5 py-8">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400"
        >
          <Link href={`/${locale}`} className="hover:underline">
            Functivo
          </Link>
          <span aria-hidden="true">/</span>
          <Link href={`/${locale}/top-viral-daily-calculators`} className="hover:underline">
            {viralBundle.section.navLabel}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-slate-900 dark:text-slate-200">{copy.title}</span>
        </nav>

        <header className="space-y-2">
          <Link
            href={`/${locale}/top-viral-daily-calculators`}
            className="inline-flex items-center gap-1.5 rounded-md bg-sky-500/10 px-2.5 py-1 text-[11px] font-semibold text-sky-800 transition-colors hover:bg-sky-500/20 dark:bg-sky-500/15 dark:text-sky-300"
          >
            <span>{viralBundle.section.badgeNew}</span>
            <span aria-hidden="true">·</span>
            <span>{viralBundle.section.navLabel}</span>
          </Link>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {copy.title}
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {copy.subtitle}
          </p>
        </header>

        <RandomPickerWheelDice locale={locale} />

        <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            {copy.presetHeading}
          </h2>
          <div className="flex flex-wrap gap-2">
            {INDEXABLE_RANDOM_PRESETS.map((preset) => (
              <Link
                key={preset}
                href={`/${locale}/calculators/random-picker-wheel-dice/${preset}`}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
              >
                {copy.presets[preset]}
              </Link>
            ))}
          </div>
          <h3 className="pt-2 text-xs font-bold text-slate-700 dark:text-slate-300">
            {copy.relatedHeading}
          </h3>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/${locale}/calculators/password-entropy`}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
            >
              {phase9.password.title}
            </Link>
            {(
              [
                "statistics-normal",
                "probability-odds-calculator",
                "permutations-combinations",
                "z-score-normal-probability",
              ] as const
            ).map((slug) => {
              const target = getCalculatorBySlug(slug);
              if (!target) return null;
              return (
                <Link
                  key={slug}
                  href={`/${locale}/calculators/${slug}`}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
                >
                  {getLocalizedCalcName(target.slug, locale, target.name, target.nameAr)}
                </Link>
              );
            })}
          </div>
        </section>

        <HowToUse
          heading={viralBundle.shared.howToTitle}
          steps={copy.howToSteps}
          exampleLabel={viralBundle.shared.exampleTitle}
          exampleText={copy.workedExample}
          formulaLabel={viralBundle.shared.formulaTitle}
          formulaText="randomInt(M) = x mod M where x < floor(2^32 / M) × M (CSPRNG rejection sampling)"
        />

        <FaqAccordion heading={viralBundle.shared.faqTitle} items={copy.faqs} />

        <RelatedDailyCalculators locale={locale} currentSlug="random-picker-wheel-dice" />
      </main>

      <SiteFooter locale={locale} dict={dict} />
    </div>
  );
}
