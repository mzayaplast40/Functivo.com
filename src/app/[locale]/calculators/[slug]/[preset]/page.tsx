import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { EventCountdownEnhanced } from "@/components/viral/EventCountdownEnhanced";
import { TimeZoneMeetingEnhanced } from "@/components/viral/TimeZoneMeetingEnhanced";
import { ElectricityCostEnhanced } from "@/components/viral/ElectricityCostEnhanced";
import { AreaPaintTileEnhanced } from "@/components/viral/AreaPaintTileEnhanced";
import { PasswordStrengthGeneratorEnhanced } from "@/components/viral/PasswordStrengthGeneratorEnhanced";
import { ProfitMarginEnhanced } from "@/components/viral/ProfitMarginEnhanced";
import { AspectRatioEnhanced } from "@/components/viral/AspectRatioEnhanced";
import { RelatedDailyCalculators } from "@/components/viral/RelatedDailyCalculators";
import { HowToUse } from "@/components/viral/HowToUse";
import { FaqAccordion } from "@/components/viral/FaqAccordion";
import { LOCALES, resolveLocale, TRANSLATIONS } from "@/i18n/translations";
import { getViralBundle } from "@/i18n/viral";
import { getViralPhase5Bundle } from "@/i18n/viral/phase5";
import { getViralPhase7Bundle } from "@/i18n/viral/phase7";
import { getViralPhase8Bundle } from "@/i18n/viral/phase8";
import { getViralPhase9Bundle } from "@/i18n/viral/phase9";
import { getViralPhase10Bundle } from "@/i18n/viral/phase10";
import { buildPageMetadata, getPublicOrigin, safeJsonLd } from "@/lib/seo";
import {
  getPresetMeta,
  INDEXABLE_COUNTDOWN_PRESETS,
  type CountdownPresetId,
} from "@/lib/viral/countdownMath";
import {
  INDEXABLE_TIMEZONE_PAIR_PRESETS,
  type TimezonePairPreset,
} from "@/lib/viral/timezoneCities";
import {
  INDEXABLE_ELECTRICITY_PRESETS,
  type ElectricitySubPresetMeta,
} from "@/lib/viral/electricityConfig";
import {
  INDEXABLE_AREA_PRESETS,
  type AreaSubPresetMeta,
} from "@/lib/viral/areaPaintTileConfig";
import {
  INDEXABLE_PASSWORD_PRESETS,
  presetToPasswordTab,
  type PasswordSubPresetId,
} from "@/lib/viral/passwordMath";
import {
  INDEXABLE_PROFIT_PRESETS,
  presetToPlatform,
  presetToProfitTab,
  type ProfitSubPresetId,
} from "@/lib/viral/profitMarginConfig";
import {
  INDEXABLE_ASPECT_PRESETS,
  presetToAspectConfig,
  type AspectSubPresetId,
} from "@/lib/viral/aspectRatioConfig";

function resolvePreset(slug: string, rawPreset: string): CountdownPresetId | null {
  if (slug !== "countdown-to-event") return null;
  if (!(INDEXABLE_COUNTDOWN_PRESETS as readonly string[]).includes(rawPreset)) {
    return null;
  }
  return rawPreset as CountdownPresetId;
}

function resolveTimezonePair(slug: string, rawPreset: string): TimezonePairPreset | null {
  if (slug !== "timezone-converter") return null;
  return INDEXABLE_TIMEZONE_PAIR_PRESETS.find((p) => p.id === rawPreset) ?? null;
}

function resolveElectricityPreset(
  slug: string,
  rawPreset: string
): ElectricitySubPresetMeta | null {
  if (slug !== "electricity-cost") return null;
  return INDEXABLE_ELECTRICITY_PRESETS.find((p) => p.id === rawPreset) ?? null;
}

function resolveAreaPreset(slug: string, rawPreset: string): AreaSubPresetMeta | null {
  if (slug !== "paint-coverage") return null;
  return INDEXABLE_AREA_PRESETS.find((p) => p.id === rawPreset) ?? null;
}

function resolvePasswordPreset(slug: string, rawPreset: string): PasswordSubPresetId | null {
  if (slug !== "password-entropy") return null;
  if (!(INDEXABLE_PASSWORD_PRESETS as readonly string[]).includes(rawPreset)) {
    return null;
  }
  return rawPreset as PasswordSubPresetId;
}

function resolveProfitPreset(slug: string, rawPreset: string): ProfitSubPresetId | null {
  if (slug !== "margin-breakeven") return null;
  if (!(INDEXABLE_PROFIT_PRESETS as readonly string[]).includes(rawPreset)) {
    return null;
  }
  return rawPreset as ProfitSubPresetId;
}

function resolveAspectPreset(slug: string, rawPreset: string): AspectSubPresetId | null {
  if (slug !== "aspect-ratio") return null;
  if (!(INDEXABLE_ASPECT_PRESETS as readonly string[]).includes(rawPreset)) {
    return null;
  }
  return rawPreset as AspectSubPresetId;
}

export async function generateMetadata({
  params,
}: {
  params: { locale: string; slug: string; preset: string };
}): Promise<Metadata> {
  const locale = resolveLocale(params.locale);

  const tzPair = resolveTimezonePair(params.slug, params.preset);
  if (tzPair) {
    const copy = getViralPhase7Bundle(locale).timezone;
    const pairName = copy.pairs[tzPair.id];
    const title = copy.pairSubSeoTemplate.replace("{pair}", pairName);
    const description = copy.pairSubDescTemplate.replace("{pair}", pairName);
    return buildPageMetadata({
      title,
      description,
      locale,
      pathWithoutLocale: `/calculators/timezone-converter/${tzPair.id}`,
    });
  }

  const elecPreset = resolveElectricityPreset(params.slug, params.preset);
  if (elecPreset) {
    const copy = getViralPhase8Bundle(locale).electricity;
    const presetName = copy.presets[elecPreset.id];
    return buildPageMetadata({
      title: copy.presetSubSeoTemplate.replace("{preset}", presetName),
      description: copy.presetSubDescTemplate.replace("{preset}", presetName),
      locale,
      pathWithoutLocale: `/calculators/electricity-cost/${elecPreset.id}`,
    });
  }

  const areaPreset = resolveAreaPreset(params.slug, params.preset);
  if (areaPreset) {
    const copy = getViralPhase8Bundle(locale).area;
    const presetName = copy.presets[areaPreset.id];
    return buildPageMetadata({
      title: copy.presetSubSeoTemplate.replace("{preset}", presetName),
      description: copy.presetSubDescTemplate.replace("{preset}", presetName),
      locale,
      pathWithoutLocale: `/calculators/paint-coverage/${areaPreset.id}`,
    });
  }

  const pwPreset = resolvePasswordPreset(params.slug, params.preset);
  if (pwPreset) {
    const copy = getViralPhase9Bundle(locale).password;
    const presetName = copy.presets[pwPreset];
    return buildPageMetadata({
      title: copy.presetSubSeoTemplate.replace("{preset}", presetName),
      description: copy.presetSubDescTemplate.replace("{preset}", presetName),
      locale,
      pathWithoutLocale: `/calculators/password-entropy/${pwPreset}`,
    });
  }

  const profitPreset = resolveProfitPreset(params.slug, params.preset);
  if (profitPreset) {
    const copy = getViralPhase10Bundle(locale).profit;
    const presetName = copy.presets[profitPreset];
    return buildPageMetadata({
      title: copy.presetSubSeoTemplate.replace("{preset}", presetName),
      description: copy.presetSubDescTemplate.replace("{preset}", presetName),
      locale,
      pathWithoutLocale: `/calculators/margin-breakeven/${profitPreset}`,
    });
  }

  const aspectPreset = resolveAspectPreset(params.slug, params.preset);
  if (aspectPreset) {
    const copy = getViralPhase10Bundle(locale).aspect;
    const presetName = copy.presets[aspectPreset];
    return buildPageMetadata({
      title: copy.presetSubSeoTemplate.replace("{preset}", presetName),
      description: copy.presetSubDescTemplate.replace("{preset}", presetName),
      locale,
      pathWithoutLocale: `/calculators/aspect-ratio/${aspectPreset}`,
    });
  }

  const preset = resolvePreset(params.slug, params.preset);
  if (!preset) return { title: "Not Found" };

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
  const tzPair = resolveTimezonePair(params.slug, params.preset);
  if (tzPair) {
    const locale = resolveLocale(params.locale);
    const dict = TRANSLATIONS[locale];
    const meta = LOCALES[locale];
    const viralBundle = getViralBundle(locale);
    const copy = getViralPhase7Bundle(locale).timezone;
    const pairName = copy.pairs[tzPair.id];
    const pageTitle = copy.pairSubSeoTemplate.replace("{pair}", pairName).replace(" | Functivo", "");
    const pageDesc = copy.pairSubDescTemplate.replace("{pair}", pairName);
    const origin = getPublicOrigin();
    const pageUrl = origin
      ? `${origin}/${locale}/calculators/timezone-converter/${tzPair.id}`
      : `/${locale}/calculators/timezone-converter/${tzPair.id}`;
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
            { "@type": "ListItem", position: 2, name: copy.title, item: origin ? `${origin}/${locale}/calculators/timezone-converter` : `/${locale}/calculators/timezone-converter` },
            { "@type": "ListItem", position: 3, name: pairName },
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
            <Link href={`/${locale}/calculators/timezone-converter`} className="hover:underline">{copy.title}</Link>
            <span aria-hidden="true">/</span>
            <span className="text-slate-900 dark:text-slate-200">{pairName}</span>
          </nav>
          <header className="space-y-2">
            <Link
              href={`/${locale}/calculators/timezone-converter`}
              className="inline-flex items-center gap-1.5 rounded-md bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-800 hover:bg-amber-500/20 dark:bg-amber-500/15 dark:text-amber-300"
            >
              <span>{viralBundle.section.badgeEnhanced}</span>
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
          <TimeZoneMeetingEnhanced locale={locale} initialPair={tzPair} />
          <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">{copy.pairHeading}</h2>
            <div className="flex flex-wrap gap-2">
              {INDEXABLE_TIMEZONE_PAIR_PRESETS.map((p) => (
                <Link
                  key={p.id}
                  href={`/${locale}/calculators/timezone-converter/${p.id}`}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    p.id === tzPair.id
                      ? "border-amber-500 bg-amber-500/15 text-amber-900 dark:border-amber-400 dark:text-amber-200"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
                  }`}
                >
                  {copy.pairs[p.id]}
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
            formulaText="LocalTime = Intl.DateTimeFormat(IANA, UTCInstant) | Diff = OffsetTarget − OffsetSource"
          />
          <FaqAccordion heading={viralBundle.shared.faqTitle} items={copy.faqs} />
          <RelatedDailyCalculators locale={locale} currentSlug="timezone-converter" />
        </main>
        <SiteFooter locale={locale} dict={dict} />
      </div>
    );
  }

  const elecPreset = resolveElectricityPreset(params.slug, params.preset);
  if (elecPreset) {
    const locale = resolveLocale(params.locale);
    const dict = TRANSLATIONS[locale];
    const meta = LOCALES[locale];
    const viralBundle = getViralBundle(locale);
    const copy = getViralPhase8Bundle(locale).electricity;
    const presetName = copy.presets[elecPreset.id];
    const pageTitle = copy.presetSubSeoTemplate.replace("{preset}", presetName).replace(" | Functivo", "");
    const pageDesc = copy.presetSubDescTemplate.replace("{preset}", presetName);
    const origin = getPublicOrigin();
    const pageUrl = origin
      ? `${origin}/${locale}/calculators/electricity-cost/${elecPreset.id}`
      : `/${locale}/calculators/electricity-cost/${elecPreset.id}`;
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
            { "@type": "ListItem", position: 2, name: copy.title, item: origin ? `${origin}/${locale}/calculators/electricity-cost` : `/${locale}/calculators/electricity-cost` },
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
            <Link href={`/${locale}/calculators/electricity-cost`} className="hover:underline">{copy.title}</Link>
            <span aria-hidden="true">/</span>
            <span className="text-slate-900 dark:text-slate-200">{presetName}</span>
          </nav>
          <header className="space-y-2">
            <Link
              href={`/${locale}/calculators/electricity-cost`}
              className="inline-flex items-center gap-1.5 rounded-md bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-800 hover:bg-amber-500/20 dark:bg-amber-500/15 dark:text-amber-300"
            >
              <span>{viralBundle.section.badgeEnhanced}</span>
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
          <ElectricityCostEnhanced locale={locale} initialPreset={elecPreset} />
          <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">{copy.presetHeading}</h2>
            <div className="flex flex-wrap gap-2">
              {INDEXABLE_ELECTRICITY_PRESETS.map((p) => (
                <Link
                  key={p.id}
                  href={`/${locale}/calculators/electricity-cost/${p.id}`}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    p.id === elecPreset.id
                      ? "border-amber-500 bg-amber-500/15 text-amber-900 dark:border-amber-400 dark:text-amber-200"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
                  }`}
                >
                  {copy.presets[p.id]}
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
            formulaText="kWh/day = (W × Qty × Duty% × Hrs/day / 1000) × (Days/7) + Standby | Total = (Energy + Fixed) × (1 + Tax%)"
          />
          <FaqAccordion heading={viralBundle.shared.faqTitle} items={copy.faqs} />
          <RelatedDailyCalculators locale={locale} currentSlug="electricity-cost" />
        </main>
        <SiteFooter locale={locale} dict={dict} />
      </div>
    );
  }

  const areaPreset = resolveAreaPreset(params.slug, params.preset);
  if (areaPreset) {
    const locale = resolveLocale(params.locale);
    const dict = TRANSLATIONS[locale];
    const meta = LOCALES[locale];
    const viralBundle = getViralBundle(locale);
    const copy = getViralPhase8Bundle(locale).area;
    const presetName = copy.presets[areaPreset.id];
    const pageTitle = copy.presetSubSeoTemplate.replace("{preset}", presetName).replace(" | Functivo", "");
    const pageDesc = copy.presetSubDescTemplate.replace("{preset}", presetName);
    const origin = getPublicOrigin();
    const pageUrl = origin
      ? `${origin}/${locale}/calculators/paint-coverage/${areaPreset.id}`
      : `/${locale}/calculators/paint-coverage/${areaPreset.id}`;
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
            { "@type": "ListItem", position: 2, name: copy.title, item: origin ? `${origin}/${locale}/calculators/paint-coverage` : `/${locale}/calculators/paint-coverage` },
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
            <Link href={`/${locale}/calculators/paint-coverage`} className="hover:underline">{copy.title}</Link>
            <span aria-hidden="true">/</span>
            <span className="text-slate-900 dark:text-slate-200">{presetName}</span>
          </nav>
          <header className="space-y-2">
            <Link
              href={`/${locale}/calculators/paint-coverage`}
              className="inline-flex items-center gap-1.5 rounded-md bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-800 hover:bg-amber-500/20 dark:bg-amber-500/15 dark:text-amber-300"
            >
              <span>{viralBundle.section.badgeEnhanced}</span>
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
          <AreaPaintTileEnhanced locale={locale} defaultTab={areaPreset.defaultTab} />
          <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">{copy.presetHeading}</h2>
            <div className="flex flex-wrap gap-2">
              {INDEXABLE_AREA_PRESETS.map((p) => (
                <Link
                  key={p.id}
                  href={`/${locale}/calculators/paint-coverage/${p.id}`}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    p.id === areaPreset.id
                      ? "border-amber-500 bg-amber-500/15 text-amber-900 dark:border-amber-400 dark:text-amber-200"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:border-amber-500 hover:text-amber-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
                  }`}
                >
                  {copy.presets[p.id]}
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
            formulaText="NetWall = 2(L+W)H − Openings | Paint = (Area × Coats × (1+Waste)) / Coverage | Tiles = ceil((Area × (1+Waste)) / ((Lt+g)(Wt+g)))"
          />
          <FaqAccordion heading={viralBundle.shared.faqTitle} items={copy.faqs} />
          <RelatedDailyCalculators locale={locale} currentSlug="paint-coverage" />
        </main>
        <SiteFooter locale={locale} dict={dict} />
      </div>
    );
  }

  const pwPreset = resolvePasswordPreset(params.slug, params.preset);
  if (pwPreset) {
    const locale = resolveLocale(params.locale);
    const dict = TRANSLATIONS[locale];
    const meta = LOCALES[locale];
    const viralBundle = getViralBundle(locale);
    const copy = getViralPhase9Bundle(locale).password;
    const presetName = copy.presets[pwPreset];
    const pageTitle = copy.presetSubSeoTemplate.replace("{preset}", presetName).replace(" | Functivo", "");
    const pageDesc = copy.presetSubDescTemplate.replace("{preset}", presetName);
    const origin = getPublicOrigin();
    const pageUrl = origin
      ? `${origin}/${locale}/calculators/password-entropy/${pwPreset}`
      : `/${locale}/calculators/password-entropy/${pwPreset}`;
    const jsonLd = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "SoftwareApplication",
          name: pageTitle,
          description: pageDesc,
          url: pageUrl,
          applicationCategory: "SecurityApplication",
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
            { "@type": "ListItem", position: 2, name: copy.title, item: origin ? `${origin}/${locale}/calculators/password-entropy` : `/${locale}/calculators/password-entropy` },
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
            <Link href={`/${locale}/calculators/password-entropy`} className="hover:underline">{copy.title}</Link>
            <span aria-hidden="true">/</span>
            <span className="text-slate-900 dark:text-slate-200">{presetName}</span>
          </nav>
          <header className="space-y-2">
            <Link
              href={`/${locale}/calculators/password-entropy`}
              className="inline-flex items-center gap-1.5 rounded-md bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-800 hover:bg-amber-500/20 dark:bg-amber-500/15 dark:text-amber-300"
            >
              <span>{viralBundle.section.badgeEnhanced}</span>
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
          <PasswordStrengthGeneratorEnhanced locale={locale} defaultTab={presetToPasswordTab(pwPreset)} />
          <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">{copy.presetHeading}</h2>
            <div className="flex flex-wrap gap-2">
              {INDEXABLE_PASSWORD_PRESETS.map((p) => (
                <Link
                  key={p}
                  href={`/${locale}/calculators/password-entropy/${p}`}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    p === pwPreset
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
            formulaText="H = L × log2(N) | Passphrase H = Words × log2(2048) = Words × 11 bits"
          />
          <FaqAccordion heading={viralBundle.shared.faqTitle} items={copy.faqs} />
          <RelatedDailyCalculators locale={locale} currentSlug="password-entropy" />
        </main>
        <SiteFooter locale={locale} dict={dict} />
      </div>
    );
  }

  const profitPreset = resolveProfitPreset(params.slug, params.preset);
  if (profitPreset) {
    const locale = resolveLocale(params.locale);
    const dict = TRANSLATIONS[locale];
    const meta = LOCALES[locale];
    const viralBundle = getViralBundle(locale);
    const copy = getViralPhase10Bundle(locale).profit;
    const presetName = copy.presets[profitPreset];
    const pageTitle = copy.presetSubSeoTemplate.replace("{preset}", presetName).replace(" | Functivo", "");
    const pageDesc = copy.presetSubDescTemplate.replace("{preset}", presetName);
    const origin = getPublicOrigin();
    const pageUrl = origin
      ? `${origin}/${locale}/calculators/margin-breakeven/${profitPreset}`
      : `/${locale}/calculators/margin-breakeven/${profitPreset}`;
    const jsonLd = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "SoftwareApplication",
          name: pageTitle,
          description: pageDesc,
          url: pageUrl,
          applicationCategory: "BusinessApplication",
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
            { "@type": "ListItem", position: 2, name: copy.title, item: origin ? `${origin}/${locale}/calculators/margin-breakeven` : `/${locale}/calculators/margin-breakeven` },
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
            <Link href={`/${locale}/calculators/margin-breakeven`} className="hover:underline">{copy.title}</Link>
            <span aria-hidden="true">/</span>
            <span className="text-slate-900 dark:text-slate-200">{presetName}</span>
          </nav>
          <header className="space-y-2">
            <Link
              href={`/${locale}/calculators/margin-breakeven`}
              className="inline-flex items-center gap-1.5 rounded-md bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-800 hover:bg-amber-500/20 dark:bg-amber-500/15 dark:text-amber-300"
            >
              <span>{viralBundle.section.badgeEnhanced}</span>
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
          <ProfitMarginEnhanced
            locale={locale}
            defaultTab={presetToProfitTab(profitPreset)}
            initialPlatform={presetToPlatform(profitPreset)}
          />
          <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">{copy.presetHeading}</h2>
            <div className="flex flex-wrap gap-2">
              {INDEXABLE_PROFIT_PRESETS.map((p) => (
                <Link
                  key={p}
                  href={`/${locale}/calculators/margin-breakeven/${p}`}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    p === profitPreset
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
            formulaText="Margin = (Revenue − Cost) / Revenue | Markup = (Revenue − Cost) / Cost | BE Units = Fixed / (Price − VarCost)"
          />
          <FaqAccordion heading={viralBundle.shared.faqTitle} items={copy.faqs} />
          <RelatedDailyCalculators locale={locale} currentSlug="margin-breakeven" />
        </main>
        <SiteFooter locale={locale} dict={dict} />
      </div>
    );
  }

  const aspectPreset = resolveAspectPreset(params.slug, params.preset);
  if (aspectPreset) {
    const locale = resolveLocale(params.locale);
    const dict = TRANSLATIONS[locale];
    const meta = LOCALES[locale];
    const viralBundle = getViralBundle(locale);
    const copy = getViralPhase10Bundle(locale).aspect;
    const presetName = copy.presets[aspectPreset];
    const cfg = presetToAspectConfig(aspectPreset);
    const pageTitle = copy.presetSubSeoTemplate.replace("{preset}", presetName).replace(" | Functivo", "");
    const pageDesc = copy.presetSubDescTemplate.replace("{preset}", presetName);
    const origin = getPublicOrigin();
    const pageUrl = origin
      ? `${origin}/${locale}/calculators/aspect-ratio/${aspectPreset}`
      : `/${locale}/calculators/aspect-ratio/${aspectPreset}`;
    const jsonLd = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "SoftwareApplication",
          name: pageTitle,
          description: pageDesc,
          url: pageUrl,
          applicationCategory: "MultimediaApplication",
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
            { "@type": "ListItem", position: 2, name: copy.title, item: origin ? `${origin}/${locale}/calculators/aspect-ratio` : `/${locale}/calculators/aspect-ratio` },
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
            <Link href={`/${locale}/calculators/aspect-ratio`} className="hover:underline">{copy.title}</Link>
            <span aria-hidden="true">/</span>
            <span className="text-slate-900 dark:text-slate-200">{presetName}</span>
          </nav>
          <header className="space-y-2">
            <Link
              href={`/${locale}/calculators/aspect-ratio`}
              className="inline-flex items-center gap-1.5 rounded-md bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-800 hover:bg-amber-500/20 dark:bg-amber-500/15 dark:text-amber-300"
            >
              <span>{viralBundle.section.badgeEnhanced}</span>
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
          <AspectRatioEnhanced
            locale={locale}
            defaultTab={cfg.tab}
            initialW={cfg.w}
            initialH={cfg.h}
            initialDiagonalIn={cfg.diagonalIn}
          />
          <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">{copy.presetHeading}</h2>
            <div className="flex flex-wrap gap-2">
              {INDEXABLE_ASPECT_PRESETS.map((p) => (
                <Link
                  key={p}
                  href={`/${locale}/calculators/aspect-ratio/${p}`}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    p === aspectPreset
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
            formulaText="Ratio = (W / GCD(W,H)) : (H / GCD(W,H)) | PPI = √(W² + H²) / Diagonal(in)"
          />
          <FaqAccordion heading={viralBundle.shared.faqTitle} items={copy.faqs} />
          <RelatedDailyCalculators locale={locale} currentSlug="aspect-ratio" />
        </main>
        <SiteFooter locale={locale} dict={dict} />
      </div>
    );
  }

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
        <RelatedDailyCalculators locale={locale} currentSlug="countdown-to-event" />
      </main>

      <SiteFooter locale={locale} dict={dict} />
    </div>
  );
}
