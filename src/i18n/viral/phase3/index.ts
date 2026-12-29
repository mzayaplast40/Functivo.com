import type { LocaleCode } from "@/i18n/translations";
import type { ViralPhase3Bundle } from "@/i18n/viral/phase3/types";
import { PHASE3_EN } from "@/i18n/viral/phase3/en";
import { PHASE3_AR } from "@/i18n/viral/phase3/ar";
import { PHASE3_UR } from "@/i18n/viral/phase3/ur";
import { PHASE3_ES } from "@/i18n/viral/phase3/es";
import { PHASE3_FR } from "@/i18n/viral/phase3/fr";
import { PHASE3_DE } from "@/i18n/viral/phase3/de";
import { PHASE3_PT } from "@/i18n/viral/phase3/pt";
import { PHASE3_IT } from "@/i18n/viral/phase3/it";
import { PHASE3_RU } from "@/i18n/viral/phase3/ru";
import { PHASE3_TR } from "@/i18n/viral/phase3/tr";
import { PHASE3_ZH } from "@/i18n/viral/phase3/zh";
import { PHASE3_JA } from "@/i18n/viral/phase3/ja";
import { PHASE3_KO } from "@/i18n/viral/phase3/ko";
import { PHASE3_HI } from "@/i18n/viral/phase3/hi";
import { PHASE3_BN } from "@/i18n/viral/phase3/bn";
import { PHASE3_ID } from "@/i18n/viral/phase3/id";

export const VIRAL_PHASE3_TRANSLATIONS: Record<LocaleCode, ViralPhase3Bundle> = {
  en: PHASE3_EN,
  ar: PHASE3_AR,
  es: PHASE3_ES,
  fr: PHASE3_FR,
  de: PHASE3_DE,
  pt: PHASE3_PT,
  tr: PHASE3_TR,
  zh: PHASE3_ZH,
  ru: PHASE3_RU,
  hi: PHASE3_HI,
  ja: PHASE3_JA,
  ko: PHASE3_KO,
  it: PHASE3_IT,
  bn: PHASE3_BN,
  id: PHASE3_ID,
  ur: PHASE3_UR,
};

export function getViralPhase3Bundle(locale: LocaleCode): ViralPhase3Bundle {
  return VIRAL_PHASE3_TRANSLATIONS[locale];
}
