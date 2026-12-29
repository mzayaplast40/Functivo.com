import type { LocaleCode } from "@/i18n/translations";
import type { ViralLocaleBundle } from "@/i18n/viral/types";
import { VIRAL_EN } from "@/i18n/viral/en";
import { VIRAL_AR } from "@/i18n/viral/ar";
import { VIRAL_UR } from "@/i18n/viral/ur";
import { VIRAL_ES } from "@/i18n/viral/es";
import { VIRAL_FR } from "@/i18n/viral/fr";
import { VIRAL_DE } from "@/i18n/viral/de";
import { VIRAL_PT } from "@/i18n/viral/pt";
import { VIRAL_IT } from "@/i18n/viral/it";
import { VIRAL_RU } from "@/i18n/viral/ru";
import { VIRAL_TR } from "@/i18n/viral/tr";
import { VIRAL_ZH } from "@/i18n/viral/zh";
import { VIRAL_JA } from "@/i18n/viral/ja";
import { VIRAL_KO } from "@/i18n/viral/ko";
import { VIRAL_HI } from "@/i18n/viral/hi";
import { VIRAL_BN } from "@/i18n/viral/bn";
import { VIRAL_ID } from "@/i18n/viral/id";

export type { ViralLocaleBundle } from "@/i18n/viral/types";

export const VIRAL_TRANSLATIONS: Record<LocaleCode, ViralLocaleBundle> = {
  en: VIRAL_EN,
  ar: VIRAL_AR,
  es: VIRAL_ES,
  fr: VIRAL_FR,
  de: VIRAL_DE,
  pt: VIRAL_PT,
  tr: VIRAL_TR,
  zh: VIRAL_ZH,
  ru: VIRAL_RU,
  hi: VIRAL_HI,
  ja: VIRAL_JA,
  ko: VIRAL_KO,
  it: VIRAL_IT,
  bn: VIRAL_BN,
  id: VIRAL_ID,
  ur: VIRAL_UR,
};

export function getViralBundle(locale: LocaleCode): ViralLocaleBundle {
  return VIRAL_TRANSLATIONS[locale];
}
