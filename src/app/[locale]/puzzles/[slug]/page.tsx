import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PuzzleInteractiveClient } from "@/components/PuzzleInteractiveClient";
import { getLocalizedPuzzle, getPuzzleImageSrc, PUZZLES_CATALOG } from "@/lib/games-and-puzzles";
import { LOCALES, resolveLocale, TRANSLATIONS } from "@/i18n/translations";
import { buildPageMetadata, safeJsonLd } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: { locale: string; slug: string };
}): Promise<Metadata> {
  const locale = resolveLocale(params.locale);
  const rawPuzzle = PUZZLES_CATALOG.find((p) => p.slug === params.slug);
  if (!rawPuzzle) return { title: "Puzzle Not Found" };
  const puzzle = getLocalizedPuzzle(rawPuzzle, locale);

  return buildPageMetadata({
    title: `${puzzle.title} — ${TRANSLATIONS[locale].puzzles.title}`,
    description: puzzle.prompt,
    locale,
    pathWithoutLocale: `/puzzles/${puzzle.slug}`,
    ogImage: getPuzzleImageSrc(puzzle.fileStem, locale),
  });
}

export default function PuzzleDetailPage({
  params,
}: {
  params: { locale: string; slug: string };
}) {
  const locale = resolveLocale(params.locale);
  const index = PUZZLES_CATALOG.findIndex((p) => p.slug === params.slug);
  if (index === -1) notFound();

  const puzzle = getLocalizedPuzzle(PUZZLES_CATALOG[index], locale);
  const prevPuzzle = index > 0 ? getLocalizedPuzzle(PUZZLES_CATALOG[index - 1], locale) : null;
  const nextPuzzle = index < PUZZLES_CATALOG.length - 1 ? getLocalizedPuzzle(PUZZLES_CATALOG[index + 1], locale) : null;

  const dict = TRANSLATIONS[locale];
  const meta = LOCALES[locale];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        name: puzzle.title,
        description: puzzle.prompt,
        inLanguage: locale,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Functivo", item: `/${locale}` },
          { "@type": "ListItem", position: 2, name: dict.puzzles.title, item: `/${locale}/puzzles` },
          { "@type": "ListItem", position: 3, name: puzzle.title },
        ],
      },
    ],
  };

  return (
    <div dir={meta.dir} className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#08111a] dark:text-slate-100">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }} />
      <SiteHeader locale={locale} dict={dict} />

      <main className="mx-auto max-w-4xl space-y-8 px-5 py-8">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <Link href={`/${locale}`} className="hover:underline">
            Functivo
          </Link>
          <span aria-hidden="true">/</span>
          <Link href={`/${locale}/puzzles`} className="hover:underline">
            {dict.puzzles.title}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-slate-900 dark:text-slate-200">{puzzle.title}</span>
        </nav>

        <PuzzleInteractiveClient puzzle={puzzle} locale={locale} dict={dict} />

        <div className="flex items-center justify-between border-t border-slate-200 pt-6 text-sm dark:border-slate-800">
          {prevPuzzle ? (
            <Link
              href={`/${locale}/puzzles/${prevPuzzle.slug}`}
              className="font-medium text-sky-700 hover:underline dark:text-amber-400"
            >
              {prevPuzzle.title}
            </Link>
          ) : (
            <span />
          )}
          {nextPuzzle ? (
            <Link
              href={`/${locale}/puzzles/${nextPuzzle.slug}`}
              className="font-medium text-sky-700 hover:underline dark:text-amber-400"
            >
              {nextPuzzle.title}
            </Link>
          ) : (
            <span />
          )}
        </div>
      </main>
      <SiteFooter locale={locale} dict={dict} />
    </div>
  );
}
