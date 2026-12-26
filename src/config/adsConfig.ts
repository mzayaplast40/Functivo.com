import type { LocaleCode } from "@/i18n/translations";

export type AdSlotName =
  | "headerBanner"
  | "sidebarAd"
  | "belowCalculator"
  | "inArticleGuide";

export interface AdsConfig {
  /** Master kill-switch. Keep `false` until Google AdSense account approval. */
  ADS_ENABLED: boolean;
  /** Google AdSense publisher ID, e.g. "ca-pub-1234567890123456". */
  PUBLISHER_ID: string;
  /** Ad unit slot IDs mapped by placement location. */
  SLOTS: Record<AdSlotName, string>;
}

/**
 * Central AdSense-ready configuration (Disabled by Default).
 * While ADS_ENABLED is `false` or PUBLISHER_ID is empty:
 * - Zero external AdSense scripts are loaded.
 * - Zero ad containers or empty whitespace are rendered (Zero CLS).
 */
export const ADS_CONFIG: AdsConfig = {
  ADS_ENABLED: false,
  PUBLISHER_ID: "",
  SLOTS: {
    headerBanner: "",
    sidebarAd: "",
    belowCalculator: "",
    inArticleGuide: "",
  },
};

export const AD_DISCLOSURE_LABELS: Record<LocaleCode, string> = {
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
};

const PUBLISHER_ID_RE = /^ca-pub-\d{10,20}$/;
const SLOT_ID_RE = /^\d{6,20}$/;

export function isAdsActive(): boolean {
  return (
    ADS_CONFIG.ADS_ENABLED === true &&
    PUBLISHER_ID_RE.test(ADS_CONFIG.PUBLISHER_ID.trim())
  );
}

export function getAdSlotId(slotName: AdSlotName): string {
  if (!isAdsActive()) return "";
  const raw = (ADS_CONFIG.SLOTS[slotName] || "").trim();
  return SLOT_ID_RE.test(raw) ? raw : "";
}

export function getAdDisclosureLabel(locale: LocaleCode): string {
  return AD_DISCLOSURE_LABELS[locale] || AD_DISCLOSURE_LABELS.en;
}
