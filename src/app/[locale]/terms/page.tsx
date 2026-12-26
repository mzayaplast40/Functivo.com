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
    title: `${dict.footer.terms} — Functivo`,
    description: dict.workspace.disclaimer,
    locale,
    pathWithoutLocale: "/terms",
  });
}

export default function TermsPage({ params }: { params: { locale: string } }) {
  const locale = resolveLocale(params.locale);
  const dict = TRANSLATIONS[locale];
  const meta = LOCALES[locale];
  const copy = getLegalUiCopy(locale).terms;

  return (
    <div dir={meta.dir} className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#08111a] dark:text-slate-100">
      <SiteHeader locale={locale} dict={dict} />
      <main className="mx-auto max-w-3xl space-y-8 px-5 py-12">
        <div className="space-y-3">
          <h1 className="text-3xl font-bold text-slate-950 dark:text-white">{dict.footer.terms}</h1>
          <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300">{dict.workspace.disclaimer}</p>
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
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400">{copy.lastUpdatedLabel}</p>

        <Link href={`/${locale}/calculators`} className="inline-block text-sm font-medium text-sky-700 hover:underline dark:text-amber-400">
          {dict.nav.calculators}
        </Link>
      </main>
      <SiteFooter locale={locale} dict={dict} />
    </div>
  );
}
