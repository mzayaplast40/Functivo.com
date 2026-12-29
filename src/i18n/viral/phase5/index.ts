import type { LocaleCode } from "@/i18n/translations";
import type { ViralPhase5Bundle } from "@/i18n/viral/phase5/types";
import { PHASE5_EN } from "@/i18n/viral/phase5/en";
import { PHASE5_AR } from "@/i18n/viral/phase5/ar";
import { PHASE5_UR } from "@/i18n/viral/phase5/ur";
import { PHASE5_ES } from "@/i18n/viral/phase5/es";
import { PHASE5_FR } from "@/i18n/viral/phase5/fr";
import { PHASE5_DE } from "@/i18n/viral/phase5/de";
import { PHASE5_PT } from "@/i18n/viral/phase5/pt";
import { PHASE5_IT } from "@/i18n/viral/phase5/it";
import { PHASE5_RU } from "@/i18n/viral/phase5/ru";
import { PHASE5_TR } from "@/i18n/viral/phase5/tr";
import { PHASE5_ZH } from "@/i18n/viral/phase5/zh";
import { PHASE5_JA } from "@/i18n/viral/phase5/ja";
import { PHASE5_KO } from "@/i18n/viral/phase5/ko";
import { PHASE5_HI } from "@/i18n/viral/phase5/hi";
import { PHASE5_BN } from "@/i18n/viral/phase5/bn";
import { PHASE5_ID } from "@/i18n/viral/phase5/id";

export const VIRAL_PHASE5_TRANSLATIONS: Record<LocaleCode, ViralPhase5Bundle> = {
  en: PHASE5_EN,
  ar: PHASE5_AR,
  es: PHASE5_ES,
  fr: PHASE5_FR,
  de: PHASE5_DE,
  pt: PHASE5_PT,
  tr: PHASE5_TR,
  zh: PHASE5_ZH,
  ru: PHASE5_RU,
  hi: PHASE5_HI,
  ja: PHASE5_JA,
  ko: PHASE5_KO,
  it: PHASE5_IT,
  bn: PHASE5_BN,
  id: PHASE5_ID,
  ur: PHASE5_UR,
};

export function getViralPhase5Bundle(locale: LocaleCode): ViralPhase5Bundle {
  return VIRAL_PHASE5_TRANSLATIONS[locale];
}
