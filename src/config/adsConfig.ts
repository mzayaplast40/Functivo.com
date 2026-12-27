import type { LocaleCode } from "@/i18n/translations";

export type AdSlotName =
  | "belowCalculator"
  | "inArticleGuide"
  | "home-banner"
  | "calc-top"
  | "calc-bottom"
  | "calc-in-article"
  | "games-banner"
  | "puzzles-banner"
  | "sidebar";

export const ADS_CONFIG: {
  ADS_ENABLED: boolean;
  PUBLISHER_ID: string;
  SLOTS: Partial<Record<AdSlotName, string>>;
} = {
  ADS_ENABLED: false,
  PUBLISHER_ID: "",
  SLOTS: {},
};

export function isAdsActive(): boolean {
  return (
    ADS_CONFIG.ADS_ENABLED === true &&
    /^ca-pub-\d{10,}$/.test(ADS_CONFIG.PUBLISHER_ID.trim())
  );
}

export function getAdSlotId(slotName: AdSlotName): string {
  const raw = ADS_CONFIG.SLOTS[slotName];
  return typeof raw === "string" ? raw.trim() : "";
}

const DISCLOSURE_LABELS: Partial<Record<LocaleCode, string>> = {
  en: "Advertisement",
  ar: "إعلان",
  es: "Publicidad",
  fr: "Publicité",
  de: "Anzeige",
  pt: "Publicidade",
  "pt-pt": "Publicidade",
  tr: "Reklam",
  zh: "广告",
  ru: "Реклама",
  hi: "विज्ञापन",
  ja: "広告",
  ko: "광고",
  it: "Pubblicità",
  bn: "বিজ্ঞাপন",
  id: "Iklan",
};

export function getAdDisclosureLabel(locale: LocaleCode): string {
  return DISCLOSURE_LABELS[locale] || DISCLOSURE_LABELS.en || "Advertisement";
}
