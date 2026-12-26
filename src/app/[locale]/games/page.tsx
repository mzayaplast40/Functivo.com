import type { Metadata } from "next";
import { FunctivoWorkspace } from "@/components/FunctivoWorkspace";
import { resolveLocale, TRANSLATIONS } from "@/i18n/translations";
import { buildPageMetadata, safeJsonLd } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const locale = resolveLocale(params.locale);
  const dict = TRANSLATIONS[locale];
  return buildPageMetadata({
    title: `${dict.games.title} — Functivo`,
    description: dict.games.subtitle,
    locale,
    pathWithoutLocale: "/games",
    ogImage: "/games/social/2048.jpg",
  });
}

export default function LocaleGamesPage({ params }: { params: { locale: string } }) {
  const locale = resolveLocale(params.locale);
  const dict = TRANSLATIONS[locale];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: dict.games.title,
    description: dict.games.subtitle,
    inLanguage: locale,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <FunctivoWorkspace locale={locale} initialSection="games" />
    </>
  );
}
