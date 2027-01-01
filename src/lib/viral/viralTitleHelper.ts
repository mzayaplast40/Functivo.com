import type { LocaleCode } from "@/i18n/translations";
import { VIRAL_DISPLAY_META } from "@/i18n/nav-labels";
import type { ViralDailyCalculatorEntry } from "@/lib/viralDailyCalculators";

export interface ViralDisplayMeta {
  title: string;
  shortDesc: string;
  applicationCategory: string;
  hrefSlug: string;
}

export function getViralDisplayMeta(
  item: ViralDailyCalculatorEntry,
  locale: LocaleCode
): ViralDisplayMeta {
  const entry = VIRAL_DISPLAY_META[locale]?.[item.id] ?? VIRAL_DISPLAY_META.en[item.id];
  if (entry) return entry;
  return {
    title: item.id,
    shortDesc: "",
    applicationCategory: "UtilitiesApplication",
    hrefSlug: item.existingSlug ?? item.targetSlug,
  };
}

