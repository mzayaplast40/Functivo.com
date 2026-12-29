import type { LocaleCode } from "@/i18n/translations";
import type { ViralPhase6Bundle } from "@/i18n/viral/phase6/types";
import { PHASE6_EN } from "@/i18n/viral/phase6/en";
import { PHASE6_AR } from "@/i18n/viral/phase6/ar";
import { PHASE6_UR } from "@/i18n/viral/phase6/ur";
import { PHASE6_ES } from "@/i18n/viral/phase6/es";
import { PHASE6_FR } from "@/i18n/viral/phase6/fr";
import { PHASE6_DE } from "@/i18n/viral/phase6/de";
import { PHASE6_PT } from "@/i18n/viral/phase6/pt";
import { PHASE6_IT } from "@/i18n/viral/phase6/it";
import { PHASE6_RU } from "@/i18n/viral/phase6/ru";
import { PHASE6_TR } from "@/i18n/viral/phase6/tr";
import { PHASE6_ZH } from "@/i18n/viral/phase6/zh";
import { PHASE6_JA } from "@/i18n/viral/phase6/ja";
import { PHASE6_KO } from "@/i18n/viral/phase6/ko";
import { PHASE6_HI } from "@/i18n/viral/phase6/hi";
import { PHASE6_BN } from "@/i18n/viral/phase6/bn";
import { PHASE6_ID } from "@/i18n/viral/phase6/id";

export const VIRAL_PHASE6_TRANSLATIONS: Record<LocaleCode, ViralPhase6Bundle> = {
  en: PHASE6_EN,
  ar: PHASE6_AR,
  es: PHASE6_ES,
  fr: PHASE6_FR,
  de: PHASE6_DE,
  pt: PHASE6_PT,
  tr: PHASE6_TR,
  zh: PHASE6_ZH,
  ru: PHASE6_RU,
  hi: PHASE6_HI,
  ja: PHASE6_JA,
  ko: PHASE6_KO,
  it: PHASE6_IT,
  bn: PHASE6_BN,
  id: PHASE6_ID,
  ur: PHASE6_UR,
};

export function getViralPhase6Bundle(locale: LocaleCode): ViralPhase6Bundle {
  return VIRAL_PHASE6_TRANSLATIONS[locale];
}
