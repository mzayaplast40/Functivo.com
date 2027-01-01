import type { Metadata } from "next";
import { resolveLocale } from "@/i18n/translations";
import { buildPageMetadata } from "@/lib/seo";
import { ECOMMERCE_FLAGSHIP_CALCULATORS } from "@/lib/calc-suites/ecommerce-flagship";
import { getEcommerceBundle } from "@/ecommerce/i18n";
import { FlagshipCalculatorShellPage } from "@/components/flagship/FlagshipCalculatorShellPage";
import { EcommerceSimulatorLoader } from "@/components/flagship/EcommerceSimulatorLoader";

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const locale = resolveLocale(params.locale);
  const b = getEcommerceBundle(locale);
  return buildPageMetadata({
    title: b.seoTitle,
    description: b.seoDescription,
    locale,
    pathWithoutLocale: "/calculators/ecommerce-unit-economics-roas-simulator",
  });
}

export default function EcommerceUnitEconomicsSimulatorPage({
  params,
}: {
  params: { locale: string };
}) {
  const locale = resolveLocale(params.locale);
  const bundle = getEcommerceBundle(locale);
  return (
    <FlagshipCalculatorShellPage
      rawLocale={params.locale}
      calc={ECOMMERCE_FLAGSHIP_CALCULATORS[0]}
      bundle={bundle}
      simulatorNode={<EcommerceSimulatorLoader locale={locale} />}
    />
  );
}
