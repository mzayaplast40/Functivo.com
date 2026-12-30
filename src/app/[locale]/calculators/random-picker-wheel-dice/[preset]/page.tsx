import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { RandomPickerWheelDice } from "@/components/viral/RandomPickerWheelDice";
import { HowToUse } from "@/components/viral/HowToUse";
import { FaqAccordion } from "@/components/viral/FaqAccordion";
import { LOCALES, resolveLocale, TRANSLATIONS } from "@/i18n/translations";
import { getViralBundle } from "@/i18n/viral";
import { getViralPhase9Bundle } from "@/i18n/viral/phase9";
import { buildPageMetadata, getPublicOrigin, safeJsonLd } from "@/lib/seo";
import {
  INDEXABLE_RANDOM_PRESETS,
  presetToRandomTab,
  type RandomSubPresetId,
} from "@/lib/viral/randomPickerMath";

function resolveRandomPreset(rawPreset: string): RandomSubPresetId | null {
  if (!(INDEXABLE_RANDOM_PRESETS as readonly string[]).includes(rawPreset)) {
    return null;
  }
  return rawPreset as RandomSubPresetId;
}

export async function generateMetadata({
  params,
}: {
  params: { locale: string; preset: string };
}): Promise<Metadata> {
  const locale = resolveLocale(params.locale);
  const preset = resolveRandomPreset(params.preset);
  if (!preset) return { title: "Not Found" };

  const copy = getViralPhase9Bundle(locale).random;
  const presetName = copy.presets[preset];
  return buildPageMetadata({
    title: copy.presetSubSeoTemplate.replace("{preset}", presetName),
    description: copy.presetSubDescTemplate.replace("{preset}", presetName),
    locale,
    pathWithoutLocale: `/calculators/random-picker-wheel-dice/${preset}`,
  });
}

export default function RandomPickerPresetPage({
  params,
}: {
  params: { locale: string; preset: string };
}) {
  const preset = resolveRandomPreset(params.preset);
  if (!preset) notFound();

  const locale = resolveLocale(params.locale);
  const dict = TRANSLATIONS[locale];
  const meta = LOCALES[locale];
  const viralBundle = getViralBundle(locale);
  const copy = getViralPhase9Bundle(locale).random;
  const presetName = copy.presets[preset];
  const pageTitle = copy.presetSubSeoTemplate.replace("{preset}", presetName).replace(" | Functivo", "");
  const pageDesc = copy.presetSubDescTemplate.replace("{preset}", presetName);
  const origin = getPublicOrigin();
  const pageUrl = origin
    ? `${origin}/${locale}/calculators/random-picker-wheel-dice/${preset}`
    : `/${locale}/calculators/random-picker-wheel-dice/${preset}`;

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
          { "@type": "ListItem", position: 1, name: "Functivo", item: origin ? `${origin}/${locale}` : `/${locale}` },
          {
            "@type": "ListItem",
            position: 2,
            name: copy.title,
            item: origin
              ? `${origin}/${locale}/calculators/random-picker-wheel-dice`
              : `/${locale}/calculators/random-picker-wheel-dice`,
          },
          { "@type": "ListItem", position: 3, name: presetName },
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
    <div dir={meta.dir} className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#08111a] dark:text-slate-100">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }} />
      <SiteHeader locale={locale} dict={dict} />
      <main className="mx-auto max-w-6xl space-y-8 px-5 py-8">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <Link href={`/${locale}`} className="hover:underline">Functivo</Link>
          <span aria-hidden="true">/</span>
          <Link href={`/${locale}/top-viral-daily-calculators`} className="hover:underline">{viralBundle.section.navLabel}</Link>
          <span aria-hidden="true">/</span>
          <Link href={`/${locale}/calculators/random-picker-wheel-dice`} className="hover:underline">{copy.title}</Link>
          <span aria-hidden="true">/</span>
          <span className="text-slate-900 dark:text-slate-200">{presetName}</span>
        </nav>

        <header className="space-y-2">
          <Link
            href={`/${locale}/calculators/random-picker-wheel-dice`}
            className="inline-flex items-center gap-1.5 rounded-md bg-sky-500/10 px-2.5 py-1 text-[11px] font-semibold text-sky-800 hover:bg-sky-500/20 dark:bg-sky-500/15 dark:text-sky-300"
          >
            <span>{viralBundle.section.badgeNew}</span>
            <span aria-hidden="true">·</span>
            <span>{copy.title}</span>
          </Link>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {pageTitle}
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {pageDesc}
          </p>
        </header>

        <RandomPickerWheelDice locale={locale} defaultTab={presetToRandomTab(preset)} />

        <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">{copy.presetHeading}</h2>
          <div className="flex flex-wrap gap-2">
            {INDEXABLE_RANDOM_PRESETS.map((p) => (
              <Link
                key={p}
                href={`/${locale}/calculators/random-picker-wheel-dice/${p}`}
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
          formulaText="randomInt(M) = x mod M where x < floor(2^32 / M) × M (CSPRNG rejection sampling)"
        />
        <FaqAccordion heading={viralBundle.shared.faqTitle} items={copy.faqs} />
      </main>
      <SiteFooter locale={locale} dict={dict} />
    </div>
  );
}
