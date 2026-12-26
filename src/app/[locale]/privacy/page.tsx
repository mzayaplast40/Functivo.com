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
    title: `${dict.footer.privacy} — Functivo`,
    description: dict.faq.items[0]?.a || dict.hero.subtitle,
    locale,
    pathWithoutLocale: "/privacy",
  });
}

export default function PrivacyPage({ params }: { params: { locale: string } }) {
  const locale = resolveLocale(params.locale);
  const dict = TRANSLATIONS[locale];
  const meta = LOCALES[locale];
  const copy = getLegalUiCopy(locale).privacy;

  return (
    <div dir={meta.dir} className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#08111a] dark:text-slate-100">
      <SiteHeader locale={locale} dict={dict} />
      <main className="mx-auto max-w-3xl space-y-8 px-5 py-12">
        <div className="space-y-3">
          <h1 className="text-3xl font-bold text-slate-950 dark:text-white">{dict.footer.privacy}</h1>
          {dict.faq.items[0]?.a && (
            <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300">{dict.faq.items[0].a}</p>
          )}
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

          <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0d1924]">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">{copy.storageLabel}</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {copy.storageKeys.map((key) => (
                <li
                  key={key}
                  className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs text-slate-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-amber-300"
                >
                  {key}
                </li>
              ))}
            </ul>
          </section>

          <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-5 text-xs dark:border-slate-800 dark:bg-[#0d1924]">
            <div className="flex flex-wrap items-center gap-4">
              <a
                href="https://adssettings.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-sky-700 hover:underline dark:text-amber-400"
              >
                {copy.adsOptOutLabel} ↗
              </a>
              <a
                href="https://policies.google.com/technologies/ads"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-slate-600 hover:underline dark:text-slate-300"
              >
                {copy.adsPolicyLabel} ↗
              </a>
            </div>
            <span className="text-slate-500 dark:text-slate-400">{copy.lastUpdatedLabel}</span>
          </section>
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-2 text-sm font-medium">
          <Link href={`/${locale}/calculators`} className="text-sky-700 hover:underline dark:text-amber-400">
            {dict.nav.calculators}
          </Link>
          <Link href={`/${locale}/saved`} className="text-sky-700 hover:underline dark:text-amber-400">
            {dict.nav.saved}
          </Link>
        </div>
      </main>
      <SiteFooter locale={locale} dict={dict} />
    </div>
  );
}
