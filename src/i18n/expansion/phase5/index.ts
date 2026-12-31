import type { LocaleCode } from "@/i18n/translations";
import type { ExpansionPhase5Bundle } from "@/i18n/expansion/phase5/types";
import { EXPANSION_PHASE5_EN } from "@/i18n/expansion/phase5/en";
import { EXPANSION_PHASE5_AR } from "@/i18n/expansion/phase5/ar";
import { EXPANSION_PHASE5_UR } from "@/i18n/expansion/phase5/ur";
import { EXPANSION_PHASE5_ES } from "@/i18n/expansion/phase5/es";
import { EXPANSION_PHASE5_FR } from "@/i18n/expansion/phase5/fr";
import { EXPANSION_PHASE5_DE } from "@/i18n/expansion/phase5/de";
import { EXPANSION_PHASE5_PT } from "@/i18n/expansion/phase5/pt";
import { EXPANSION_PHASE5_TR } from "@/i18n/expansion/phase5/tr";
import { EXPANSION_PHASE5_IT } from "@/i18n/expansion/phase5/it";
import { EXPANSION_PHASE5_ZH } from "@/i18n/expansion/phase5/zh";
import { EXPANSION_PHASE5_RU } from "@/i18n/expansion/phase5/ru";
import { EXPANSION_PHASE5_HI } from "@/i18n/expansion/phase5/hi";
import { EXPANSION_PHASE5_JA } from "@/i18n/expansion/phase5/ja";
import { EXPANSION_PHASE5_KO } from "@/i18n/expansion/phase5/ko";
import { EXPANSION_PHASE5_BN } from "@/i18n/expansion/phase5/bn";
import { EXPANSION_PHASE5_ID } from "@/i18n/expansion/phase5/id";

const BUNDLES: Record<LocaleCode, ExpansionPhase5Bundle> = {
  en: EXPANSION_PHASE5_EN,
  ar: EXPANSION_PHASE5_AR,
  ur: EXPANSION_PHASE5_UR,
  es: EXPANSION_PHASE5_ES,
  fr: EXPANSION_PHASE5_FR,
  de: EXPANSION_PHASE5_DE,
  pt: EXPANSION_PHASE5_PT,
  tr: EXPANSION_PHASE5_TR,
  it: EXPANSION_PHASE5_IT,
  zh: EXPANSION_PHASE5_ZH,
  ru: EXPANSION_PHASE5_RU,
  hi: EXPANSION_PHASE5_HI,
  ja: EXPANSION_PHASE5_JA,
  ko: EXPANSION_PHASE5_KO,
  bn: EXPANSION_PHASE5_BN,
  id: EXPANSION_PHASE5_ID,
};

export function getExpansionPhase5Bundle(locale: LocaleCode): ExpansionPhase5Bundle {
  return BUNDLES[locale] ?? EXPANSION_PHASE5_EN;
}

export function getAllExpansionPhase5Bundles(): Record<LocaleCode, ExpansionPhase5Bundle> {
  return BUNDLES;
}

export type {
  ExpansionPhase5Bundle,
  EmergencyFundCopy,
  RetirementFireCopy,
} from "@/i18n/expansion/phase5/types";
