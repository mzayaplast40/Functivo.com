import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { getLegalUiCopy } from "@/i18n/legal-ui";
import { LOCALES, resolveLocale, TRANSLATIONS } from "@/i18n/translations";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: { locale: string } }): Promise<Metadata> {
  const locale = resolveLocale(params.locale);
  const dict = TRANSLATIONS[locale];
  return buildPageMetadata({
    title: `${dict.footer.about} — Functivo`,
    description: dict.hero.subtitle,
    locale,
    pathWithoutLocale: "/about",
  });
}

export default function AboutPage({ params }: { params: { locale: string } }) {
  const locale = resolveLocale(params.locale);
  const dict = TRANSLATIONS[locale];
  const meta = LOCALES[locale];
  const copy = getLegalUiCopy(locale).about;

  return (
    <div dir={meta.dir} className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#08111a] dark:text-slate-100">
      <SiteHeader locale={locale} dict={dict} />
      <main className="mx-auto max-w-3xl space-y-8 px-5 py-12">
        <div className="space-y-3">
          <h1 className="text-3xl font-bold text-slate-950 dark:text-white">{dict.footer.about}</h1>
          <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300">{dict.hero.subtitle}</p>
        </div>

        <div className="space-y-5">
          {copy.sections.map((section) => (
            <section
              key={section.heading}
              className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0d1924]"
            >
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">{section.heading}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{section.body}</p>
            </section>
          ))}

          <section className="rounded-xl border border-amber-500/35 bg-amber-50/70 p-5 dark:border-amber-400/30 dark:bg-amber-500/10">
            <div className="text-xs font-semibold text-amber-800 dark:text-amber-300">
              {copy.contactEmailLabel}
            </div>
            <a
              href={`mailto:${copy.contactEmail}`}
              dir="ltr"
              className="mt-1 inline-block font-mono text-sm font-bold text-slate-900 hover:underline dark:text-white"
            >
              {copy.contactEmail}
            </a>
          </section>
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-2 text-sm font-medium">
          <Link href={`/${locale}/calculators`} className="text-sky-700 hover:underline dark:text-amber-400">
            {dict.nav.calculators}
          </Link>
          <Link href={`/${locale}/puzzles`} className="text-sky-700 hover:underline dark:text-amber-400">
            {dict.nav.puzzles}
          </Link>
          <Link href={`/${locale}/games`} className="text-sky-700 hover:underline dark:text-amber-400">
            {dict.nav.games}
          </Link>
        </div>
      </main>
      <SiteFooter locale={locale} dict={dict} />
    </div>
  );
}
