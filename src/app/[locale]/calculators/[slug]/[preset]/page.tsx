import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { EventCountdownEnhanced } from "@/components/viral/EventCountdownEnhanced";
import { HowToUse } from "@/components/viral/HowToUse";
import { FaqAccordion } from "@/components/viral/FaqAccordion";
import { LOCALES, resolveLocale, TRANSLATIONS } from "@/i18n/translations";
import { getViralBundle } from "@/i18n/viral";
import { getViralPhase5Bundle } from "@/i18n/viral/phase5";
import { buildPageMetadata, getPublicOrigin, safeJsonLd } from "@/lib/seo";
import {
  getPresetMeta,
  INDEXABLE_COUNTDOWN_PRESETS,
  type CountdownPresetId,
} from "@/lib/viral/countdownMath";

function resolvePreset(slug: string, rawPreset: string): CountdownPresetId | null {
  if (slug !== "countdown-to-event") return null;
  if (!(INDEXABLE_COUNTDOWN_PRESETS as readonly string[]).includes(rawPreset)) {
    return null;
  }
  return rawPreset as CountdownPresetId;
}

export async function generateMetadata({
  params,
}: {
  params: { locale: string; slug: string; preset: string };
}): Promise<Metadata> {
  const preset = resolvePreset(params.slug, params.preset);
  if (!preset) return { title: "Not Found" };

  const locale = resolveLocale(params.locale);
  const copy = getViralPhase5Bundle(locale).countdown;
  const eventName = copy.presets[preset];
  const title = copy.presetSubSeoTemplate.replace("{event}", eventName);
  const description = copy.presetSubDescTemplate.replace("{event}", eventName);

  return buildPageMetadata({
    title,
    description,
    locale,
    pathWithoutLocale: `/calculators/countdown-to-event/${preset}`,
  });
}

export default function CountdownPresetSubPage({
  params,
}: {
  params: { locale: string; slug: string; preset: string };
}) {
  const preset = resolvePreset(params.slug, params.preset);
  if (!preset) notFound();

  const locale = resolveLocale(params.locale);
  const dict = TRANSLATIONS[locale];
  const meta = LOCALES[locale];
  const viralBundle = getViralBundle(locale);
  const copy = getViralPhase5Bundle(locale).countdown;
  const eventName = copy.presets[preset];
  const presetMeta = getPresetMeta(preset);

  const pageTitle = copy.presetSubSeoTemplate.replace("{event}", eventName);
  const pageDesc = copy.presetSubDescTemplate.replace("{event}", eventName);

  const origin = getPublicOrigin();
  const pageUrl = origin
    ? `${origin}/${locale}/calculators/countdown-to-event/${preset}`
    : `/${locale}/calculators/countdown-to-event/${preset}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        name: pageTitle,
        description: pageDesc,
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
            name: copy.title,
            item: origin
              ? `${origin}/${locale}/calculators/countdown-to-event`
              : `/${locale}/calculators/countdown-to-event`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: eventName,
          },
        ],
      },
      {
        "@type": "FAQPage",
        inLanguage: locale,
        mainEntity: copy.faqs.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.a,
          },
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
          <Link
            href={`/${locale}/calculators/countdown-to-event`}
            className="hover:underline"
          >
            {copy.title}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-slate-900 dark:text-slate-200">{eventName}</span>
        </nav>

        <header className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/${locale}/calculators/countdown-to-event`}
              className="inline-flex items-center gap-1.5 rounded-md bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-800 hover:bg-amber-500/20 dark:bg-amber-500/15 dark:text-amber-300"
            >
              <span>{viralBundle.section.badgeEnhanced}</span>
              <span aria-hidden="true">·</span>
              <span>{copy.title}</span>
            </Link>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {presetMeta?.emoji ? `${presetMeta.emoji} ` : ""}
            {pageTitle}
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {pageDesc}
          </p>
        </header>

        <EventCountdownEnhanced locale={locale} initialPreset={preset} />

        <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            {copy.presetHeading}
          </h2>
          <div className="flex flex-wrap gap-2">
            {INDEXABLE_COUNTDOWN_PRESETS.map((p) => (
              <Link
                key={p}
                href={`/${locale}/calculators/countdown-to-event/${p}`}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  p === preset
                    ? "border-amber-500 bg-amber-500/15 text-amber-900 dark:border-amber-400 dark:text-amber-200"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
                }`}
              >
                {copy.presets[p]}
              </Link>
            ))}
          </div>
        </section>

        <HowToUse
          heading={viralBundle.shared.howToTitle}
          steps={copy.howToSteps}
          exampleLabel={viralBundle.shared.exampleTitle}
          exampleText={copy.workedExample}
          formulaLabel={viralBundle.shared.formulaTitle}
          formulaText="Δt = TargetUTC(IANA) − NowUTC | Progress = (Now − Prev) / (Target − Prev)"
        />

        <FaqAccordion heading={viralBundle.shared.faqTitle} items={copy.faqs} />
      </main>

      <SiteFooter locale={locale} dict={dict} />
    </div>
  );
}
