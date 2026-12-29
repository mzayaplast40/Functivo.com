import type { LocaleCode } from "@/i18n/translations";
import type { ViralPhase2Bundle } from "@/i18n/viral/phase2/types";
import { PHASE2_EN } from "@/i18n/viral/phase2/en";
import { PHASE2_AR } from "@/i18n/viral/phase2/ar";
import { PHASE2_UR } from "@/i18n/viral/phase2/ur";
import { PHASE2_ES } from "@/i18n/viral/phase2/es";
import { PHASE2_FR } from "@/i18n/viral/phase2/fr";
import { PHASE2_DE } from "@/i18n/viral/phase2/de";
import { PHASE2_PT } from "@/i18n/viral/phase2/pt";
import { PHASE2_IT } from "@/i18n/viral/phase2/it";
import { PHASE2_RU } from "@/i18n/viral/phase2/ru";
import { PHASE2_TR } from "@/i18n/viral/phase2/tr";
import { PHASE2_ZH } from "@/i18n/viral/phase2/zh";
import { PHASE2_JA } from "@/i18n/viral/phase2/ja";
import { PHASE2_KO } from "@/i18n/viral/phase2/ko";
import { PHASE2_HI } from "@/i18n/viral/phase2/hi";
import { PHASE2_BN } from "@/i18n/viral/phase2/bn";
import { PHASE2_ID } from "@/i18n/viral/phase2/id";

export type { ViralPhase2Bundle } from "@/i18n/viral/phase2/types";

export const VIRAL_PHASE2_TRANSLATIONS: Record<LocaleCode, ViralPhase2Bundle> = {
  en: PHASE2_EN,
  ar: PHASE2_AR,
  es: PHASE2_ES,
  fr: PHASE2_FR,
  de: PHASE2_DE,
  pt: PHASE2_PT,
  tr: PHASE2_TR,
  zh: PHASE2_ZH,
  ru: PHASE2_RU,
  hi: PHASE2_HI,
  ja: PHASE2_JA,
  ko: PHASE2_KO,
  it: PHASE2_IT,
  bn: PHASE2_BN,
  id: PHASE2_ID,
  ur: PHASE2_UR,
};

export function getViralPhase2Bundle(locale: LocaleCode): ViralPhase2Bundle {
  return VIRAL_PHASE2_TRANSLATIONS[locale];
}
