import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { GameDetailRunner } from "@/components/GameDetailRunner";
import { SharePrintActions } from "@/components/SharePrintActions";
import { ARCADE_CATALOG, getLocalizedGame } from "@/lib/games-and-puzzles";
import { getCalculatorBySlug } from "@/lib/calculators";
import { getLocalizedCalcName } from "@/i18n/calculator-copy";
import { getMathGameGuide } from "@/i18n/math-games-stage1-guides";
import { getMathGameStage2Guide } from "@/i18n/math-games-stage2-guides";
import { getMathGameStage3Guide } from "@/i18n/math-games-stage3-guides";
import { getMathGameStage4Guide } from "@/i18n/math-games-stage4-guides";
import { getMathGameStage5Guide } from "@/i18n/math-games-stage5-guides";
import { getMathGameStage6Guide } from "@/i18n/math-games-stage6-guides";
import { getMathGameStage7Guide } from "@/i18n/math-games-stage7-guides";
import { getMathGameStage8Guide } from "@/i18n/math-games-stage8-guides";
import { getMathGameStage9Guide } from "@/i18n/math-games-stage9-guides";
import { getMathGameStage10Guide } from "@/i18n/math-games-stage10-guides";
import { getMathGameStage11Guide } from "@/i18n/math-games-stage11-guides";
import { getMathGameStage12Guide } from "@/i18n/math-games-stage12-guides";
import { MATH_GAMES_STAGE1_UI } from "@/i18n/math-games-stage1-copy";
import { LOCALES, resolveLocale, TRANSLATIONS } from "@/i18n/translations";
import { buildPageMetadata, safeJsonLd } from "@/lib/seo";
import { getModernPhase7Bundle } from "@/i18n/expansion/modern7";
import { getViralBundle } from "@/i18n/viral";
import { HowToUse } from "@/components/viral/HowToUse";
import { FaqAccordion } from "@/components/viral/FaqAccordion";

export async function generateMetadata({
  params,
}: {
  params: { locale: string; slug: string };
}): Promise<Metadata> {
  const locale = resolveLocale(params.locale);
  const rawGame = ARCADE_CATALOG.find((g) => g.slug === params.slug);
  if (!rawGame) return { title: "Game Not Found" };
  const game = getLocalizedGame(rawGame, locale);

  const isIqUpgraded = game.slug === "iq-test";
  const iqCopy = isIqUpgraded ? getModernPhase7Bundle(locale).iqEstimator : null;

  return buildPageMetadata({
    title: iqCopy ? iqCopy.seoTitle : `${game.title} — ${TRANSLATIONS[locale].games.title}`,
    description: iqCopy ? iqCopy.seoDescription : game.description,
    locale,
    pathWithoutLocale: `/games/${game.slug}`,
    ogImage: game.socialImage,
  });
}

export default function GameDetailPage({
  params,
}: {
  params: { locale: string; slug: string };
}) {
  const locale = resolveLocale(params.locale);
  const rawGame = ARCADE_CATALOG.find((g) => g.slug === params.slug);
  if (!rawGame) notFound();
  const game = getLocalizedGame(rawGame, locale);
  const guide =
    getMathGameGuide(game.slug, locale) ||
    getMathGameStage2Guide(game.slug, locale) ||
    getMathGameStage3Guide(game.slug, locale) ||
    getMathGameStage4Guide(game.slug, locale) ||
    getMathGameStage5Guide(game.slug, locale) ||
    getMathGameStage6Guide(game.slug, locale) ||
    getMathGameStage7Guide(game.slug, locale) ||
    getMathGameStage8Guide(game.slug, locale) ||
    getMathGameStage9Guide(game.slug, locale) ||
    getMathGameStage10Guide(game.slug, locale) ||
    getMathGameStage11Guide(game.slug, locale) ||
    getMathGameStage12Guide(game.slug, locale);
  const mgUi = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;

  const dict = TRANSLATIONS[locale];
  const meta = LOCALES[locale];
  const isIqUpgraded = game.slug === "iq-test";
  const iqCopy = isIqUpgraded ? getModernPhase7Bundle(locale).iqEstimator : null;
  const viralShared = isIqUpgraded ? getViralBundle(locale).shared : null;

  const graph: Record<string, unknown>[] = [
    iqCopy
      ? {
          "@type": "WebApplication",
          name: iqCopy.heading,
          description: iqCopy.seoDescription,
          dateModified: "2027-01-01",
          applicationCategory: "EducationalApplication",
          applicationSubCategory: dict.categories.education,
          operatingSystem: "All",
          browserRequirements: "Requires JavaScript",
          isAccessibleForFree: true,
          inLanguage: locale,
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        }
      : {
          "@type": "VideoGame",
          name: game.title,
          genre: game.category,
          description: game.description,
          inLanguage: locale,
          playMode: "SinglePlayer",
          applicationCategory: rawGame.isMathGame ? "EducationalGame" : "Game",
          educationalUse: rawGame.isMathGame ? "Interactive Math Practice" : undefined,
        },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Functivo", item: `/${locale}` },
        { "@type": "ListItem", position: 2, name: dict.games.title, item: `/${locale}/games` },
        { "@type": "ListItem", position: 3, name: iqCopy ? iqCopy.navName : game.title },
      ],
    },
  ];

  if (iqCopy) {
    graph.push({
      "@type": "FAQPage",
      inLanguage: locale,
      mainEntity: iqCopy.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.q,
        acceptedAnswer: { "@type": "Answer", text: faq.a },
      })),
    });
  } else if (guide && guide.faqs.length > 0) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: guide.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.q,
        acceptedAnswer: { "@type": "Answer", text: faq.a },
      })),
    });
  }

  const jsonLd = { "@context": "https://schema.org", "@graph": graph };

  const otherGames = guide
    ? guide.relatedGames
        .map((s) => ARCADE_CATALOG.find((g) => g.slug === s))
        .filter((g): g is NonNullable<typeof g> => Boolean(g))
        .map((item) => getLocalizedGame(item, locale))
    : ARCADE_CATALOG.filter((g) => g.slug !== game.slug)
        .slice(0, 4)
        .map((item) => getLocalizedGame(item, locale));

  const relatedCalcs = guide
    ? guide.relatedCalcs
        .map((slug) => getCalculatorBySlug(slug))
        .filter((c): c is NonNullable<typeof c> => Boolean(c))
    : [];

  return (
    <div dir={meta.dir} className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#08111a] dark:text-slate-100">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }} />
      <SiteHeader locale={locale} dict={dict} />

      <main className="mx-auto max-w-5xl space-y-8 px-5 py-8">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <Link href={`/${locale}`} className="hover:underline">
            Functivo
          </Link>
          <span aria-hidden="true">/</span>
          <Link href={`/${locale}/games`} className="hover:underline">
            {dict.games.title}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-slate-900 dark:text-slate-200">{game.title}</span>
        </nav>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            {iqCopy ? (
              <div className="inline-flex items-center gap-1.5 rounded-md bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
                <span>{iqCopy.badge}</span>
              </div>
            ) : (
              <div className="text-xs text-slate-500 dark:text-slate-400">{game.category}</div>
            )}
            <h1 className="text-3xl font-bold text-slate-950 dark:text-white">
              {iqCopy ? iqCopy.heading : game.title}
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {iqCopy ? iqCopy.subtitle : game.description}
            </p>
          </div>
          <SharePrintActions
            title={iqCopy ? iqCopy.heading : game.title}
            text={iqCopy ? iqCopy.subtitle : game.description}
            locale={locale}
            size="md"
          />
        </div>

        <GameDetailRunner
          slug={game.slug}
          title={game.title}
          art={game.art}
          dict={dict}
          locale={locale}
        />

        {iqCopy && viralShared && (
          <div className="space-y-8">
            <HowToUse
              heading={iqCopy.howToTitle}
              steps={iqCopy.howToSteps}
              exampleLabel={viralShared.exampleTitle}
              exampleText={iqCopy.longSeoDesc}
              formulaLabel={viralShared.formulaTitle}
              formulaText="IQ = 100 + σ · z | SEM = σ · √(1 − rxx) | 95% CI = IQ ± 1.96 × SEM"
            />
            <FaqAccordion heading={iqCopy.faqTitle} items={iqCopy.faqs} />
          </div>
        )}

        {guide && (
          <div className="space-y-8 border-t border-slate-200 pt-8 dark:border-slate-800">
            {/* Math Concept + How to Play */}
            <div className="grid gap-6 md:grid-cols-2">
              <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]">
                <h2 className="text-base font-bold text-slate-950 dark:text-white">
                  {guide.conceptHeading}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {guide.conceptBody}
                </p>
              </section>

              <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]">
                <h2 className="text-base font-bold text-slate-950 dark:text-white">
                  {guide.howToHeading}
                </h2>
                <ol className="mt-2.5 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                  {guide.howToSteps.map((step, i) => (
                    <li key={i} className="flex gap-2.5">
                      <span className="font-bold tabular-nums text-sky-700 dark:text-amber-400">
                        {i + 1}.
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </section>
            </div>

            {/* Examples */}
            <section className="space-y-3">
              <h2 className="text-lg font-bold text-slate-950 dark:text-white">
                {guide.examplesHeading}
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {guide.examples.map((ex, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0d1924]"
                  >
                    <div className="text-sm font-bold text-slate-900 dark:text-amber-300">
                      {ex.label}
                    </div>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{ex.detail}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* FAQ */}
            <section className="space-y-3">
              <h2 className="text-lg font-bold text-slate-950 dark:text-white">
                {guide.faqHeading}
              </h2>
              <div className="space-y-3">
                {guide.faqs.map((faq, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0d1924]"
                  >
                    <h3 className="text-sm font-semibold text-slate-950 dark:text-white">
                      {faq.q}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {faq.a}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Related Calculators */}
            {relatedCalcs.length > 0 && (
              <section className="space-y-3">
                <h2 className="text-lg font-bold text-slate-950 dark:text-white">
                  {mgUi.relatedCalcsTitle}
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {relatedCalcs.map((calc) => (
                    <Link
                      key={calc.slug}
                      href={`/${locale}/calculators/${calc.slug}`}
                      className="rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-amber-500 dark:border-slate-800 dark:bg-[#0d1924]"
                    >
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {dict.categories[calc.category]}
                      </div>
                      <div className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                        {getLocalizedCalcName(calc.slug, locale, calc.name, calc.nameAr)}
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        <section className="space-y-4 border-t border-slate-200 pt-8 dark:border-slate-800">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">{dict.games.title}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {otherGames.map((item) => (
              <Link
                key={item.slug}
                href={`/${locale}/games/${item.slug}`}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white hover:border-amber-500 dark:border-slate-800 dark:bg-[#0d1924]"
              >
                <div className="h-24 w-full bg-slate-100 dark:bg-[#08111a]">
                  <img
                    src={item.art}
                    alt={item.title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-3.5">
                  <div className="text-xs text-slate-500 dark:text-slate-400">{item.category}</div>
                  <div className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white">
                    {item.title}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter locale={locale} dict={dict} />
    </div>
  );
}
