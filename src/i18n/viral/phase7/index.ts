import type { LocaleCode } from "@/i18n/translations";
import type { ViralPhase7Bundle } from "@/i18n/viral/phase7/types";
import { PHASE7_EN } from "@/i18n/viral/phase7/en";
import { PHASE7_AR } from "@/i18n/viral/phase7/ar";
import { PHASE7_UR } from "@/i18n/viral/phase7/ur";
import { PHASE7_ES } from "@/i18n/viral/phase7/es";
import { PHASE7_FR } from "@/i18n/viral/phase7/fr";
import { PHASE7_DE } from "@/i18n/viral/phase7/de";
import { PHASE7_PT } from "@/i18n/viral/phase7/pt";
import { PHASE7_IT } from "@/i18n/viral/phase7/it";
import { PHASE7_RU } from "@/i18n/viral/phase7/ru";
import { PHASE7_TR } from "@/i18n/viral/phase7/tr";
import { PHASE7_ZH } from "@/i18n/viral/phase7/zh";
import { PHASE7_JA } from "@/i18n/viral/phase7/ja";
import { PHASE7_KO } from "@/i18n/viral/phase7/ko";
import { PHASE7_HI } from "@/i18n/viral/phase7/hi";
import { PHASE7_BN } from "@/i18n/viral/phase7/bn";
import { PHASE7_ID } from "@/i18n/viral/phase7/id";

export const VIRAL_PHASE7_TRANSLATIONS: Record<LocaleCode, ViralPhase7Bundle> = {
  en: PHASE7_EN,
  ar: PHASE7_AR,
  es: PHASE7_ES,
  fr: PHASE7_FR,
  de: PHASE7_DE,
  pt: PHASE7_PT,
  tr: PHASE7_TR,
  zh: PHASE7_ZH,
  ru: PHASE7_RU,
  hi: PHASE7_HI,
  ja: PHASE7_JA,
  ko: PHASE7_KO,
  it: PHASE7_IT,
  bn: PHASE7_BN,
  id: PHASE7_ID,
  ur: PHASE7_UR,
};

export function getViralPhase7Bundle(locale: LocaleCode): ViralPhase7Bundle {
  return VIRAL_PHASE7_TRANSLATIONS[locale];
}
