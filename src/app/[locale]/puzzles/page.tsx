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
    title: `${dict.puzzles.title} — Functivo`,
    description: dict.puzzles.subtitle,
    locale,
    pathWithoutLocale: "/puzzles",
    ogImage: "/puzzle-share/en/classic-gauss-sum-1-to-100.jpg",
  });
}

export default function LocalePuzzlesPage({ params }: { params: { locale: string } }) {
  const locale = resolveLocale(params.locale);
  const dict = TRANSLATIONS[locale];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: dict.puzzles.title,
    description: dict.puzzles.subtitle,
    inLanguage: locale,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      <FunctivoWorkspace locale={locale} initialSection="puzzles" />
    </>
  );
}
