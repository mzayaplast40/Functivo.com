import type { LocaleCode } from "@/i18n/translations";
import type { ViralPhase4Bundle } from "@/i18n/viral/phase4/types";
import { PHASE4_EN } from "@/i18n/viral/phase4/en";
import { PHASE4_AR } from "@/i18n/viral/phase4/ar";
import { PHASE4_UR } from "@/i18n/viral/phase4/ur";
import { PHASE4_ES } from "@/i18n/viral/phase4/es";
import { PHASE4_FR } from "@/i18n/viral/phase4/fr";
import { PHASE4_DE } from "@/i18n/viral/phase4/de";
import { PHASE4_PT } from "@/i18n/viral/phase4/pt";
import { PHASE4_IT } from "@/i18n/viral/phase4/it";
import { PHASE4_RU } from "@/i18n/viral/phase4/ru";
import { PHASE4_TR } from "@/i18n/viral/phase4/tr";
import { PHASE4_ZH } from "@/i18n/viral/phase4/zh";
import { PHASE4_JA } from "@/i18n/viral/phase4/ja";
import { PHASE4_KO } from "@/i18n/viral/phase4/ko";
import { PHASE4_HI } from "@/i18n/viral/phase4/hi";
import { PHASE4_BN } from "@/i18n/viral/phase4/bn";
import { PHASE4_ID } from "@/i18n/viral/phase4/id";

export const VIRAL_PHASE4_TRANSLATIONS: Record<LocaleCode, ViralPhase4Bundle> = {
  en: PHASE4_EN,
  ar: PHASE4_AR,
  es: PHASE4_ES,
  fr: PHASE4_FR,
  de: PHASE4_DE,
  pt: PHASE4_PT,
  tr: PHASE4_TR,
  zh: PHASE4_ZH,
  ru: PHASE4_RU,
  hi: PHASE4_HI,
  ja: PHASE4_JA,
  ko: PHASE4_KO,
  it: PHASE4_IT,
  bn: PHASE4_BN,
  id: PHASE4_ID,
  ur: PHASE4_UR,
};

export function getViralPhase4Bundle(locale: LocaleCode): ViralPhase4Bundle {
  return VIRAL_PHASE4_TRANSLATIONS[locale];
}
