import type { LocaleCode } from "@/i18n/translations";
import type { ExpansionPhase3Bundle } from "@/i18n/expansion/phase3/types";
import { EXPANSION_PHASE3_EN } from "@/i18n/expansion/phase3/en";
import { EXPANSION_PHASE3_AR } from "@/i18n/expansion/phase3/ar";
import { EXPANSION_PHASE3_UR } from "@/i18n/expansion/phase3/ur";
import { EXPANSION_PHASE3_ES } from "@/i18n/expansion/phase3/es";
import { EXPANSION_PHASE3_FR } from "@/i18n/expansion/phase3/fr";
import { EXPANSION_PHASE3_DE } from "@/i18n/expansion/phase3/de";
import { EXPANSION_PHASE3_PT } from "@/i18n/expansion/phase3/pt";
import { EXPANSION_PHASE3_TR } from "@/i18n/expansion/phase3/tr";
import { EXPANSION_PHASE3_IT } from "@/i18n/expansion/phase3/it";
import { EXPANSION_PHASE3_ZH } from "@/i18n/expansion/phase3/zh";
import { EXPANSION_PHASE3_RU } from "@/i18n/expansion/phase3/ru";
import { EXPANSION_PHASE3_HI } from "@/i18n/expansion/phase3/hi";
import { EXPANSION_PHASE3_JA } from "@/i18n/expansion/phase3/ja";
import { EXPANSION_PHASE3_KO } from "@/i18n/expansion/phase3/ko";
import { EXPANSION_PHASE3_BN } from "@/i18n/expansion/phase3/bn";
import { EXPANSION_PHASE3_ID } from "@/i18n/expansion/phase3/id";

const BUNDLES: Record<LocaleCode, ExpansionPhase3Bundle> = {
  en: EXPANSION_PHASE3_EN,
  ar: EXPANSION_PHASE3_AR,
  ur: EXPANSION_PHASE3_UR,
  es: EXPANSION_PHASE3_ES,
  fr: EXPANSION_PHASE3_FR,
  de: EXPANSION_PHASE3_DE,
  pt: EXPANSION_PHASE3_PT,
  tr: EXPANSION_PHASE3_TR,
  it: EXPANSION_PHASE3_IT,
  zh: EXPANSION_PHASE3_ZH,
  ru: EXPANSION_PHASE3_RU,
  hi: EXPANSION_PHASE3_HI,
  ja: EXPANSION_PHASE3_JA,
  ko: EXPANSION_PHASE3_KO,
  bn: EXPANSION_PHASE3_BN,
  id: EXPANSION_PHASE3_ID,
};

export function getExpansionPhase3Bundle(locale: LocaleCode): ExpansionPhase3Bundle {
  return BUNDLES[locale] ?? EXPANSION_PHASE3_EN;
}

export function getAllExpansionPhase3Bundles(): Record<LocaleCode, ExpansionPhase3Bundle> {
  return BUNDLES;
}

export type { ExpansionPhase3Bundle, RentVsBuyCopy, DtiCopy } from "@/i18n/expansion/phase3/types";
