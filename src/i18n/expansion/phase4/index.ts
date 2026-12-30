import type { LocaleCode } from "@/i18n/translations";
import type { ExpansionPhase4Bundle } from "@/i18n/expansion/phase4/types";
import { EXPANSION_PHASE4_EN } from "@/i18n/expansion/phase4/en";
import { EXPANSION_PHASE4_AR } from "@/i18n/expansion/phase4/ar";
import { EXPANSION_PHASE4_UR } from "@/i18n/expansion/phase4/ur";
import { EXPANSION_PHASE4_ES } from "@/i18n/expansion/phase4/es";
import { EXPANSION_PHASE4_FR } from "@/i18n/expansion/phase4/fr";
import { EXPANSION_PHASE4_DE } from "@/i18n/expansion/phase4/de";
import { EXPANSION_PHASE4_PT } from "@/i18n/expansion/phase4/pt";
import { EXPANSION_PHASE4_TR } from "@/i18n/expansion/phase4/tr";
import { EXPANSION_PHASE4_IT } from "@/i18n/expansion/phase4/it";
import { EXPANSION_PHASE4_ZH } from "@/i18n/expansion/phase4/zh";
import { EXPANSION_PHASE4_RU } from "@/i18n/expansion/phase4/ru";
import { EXPANSION_PHASE4_HI } from "@/i18n/expansion/phase4/hi";
import { EXPANSION_PHASE4_JA } from "@/i18n/expansion/phase4/ja";
import { EXPANSION_PHASE4_KO } from "@/i18n/expansion/phase4/ko";
import { EXPANSION_PHASE4_BN } from "@/i18n/expansion/phase4/bn";
import { EXPANSION_PHASE4_ID } from "@/i18n/expansion/phase4/id";

const BUNDLES: Record<LocaleCode, ExpansionPhase4Bundle> = {
  en: EXPANSION_PHASE4_EN,
  ar: EXPANSION_PHASE4_AR,
  ur: EXPANSION_PHASE4_UR,
  es: EXPANSION_PHASE4_ES,
  fr: EXPANSION_PHASE4_FR,
  de: EXPANSION_PHASE4_DE,
  pt: EXPANSION_PHASE4_PT,
  tr: EXPANSION_PHASE4_TR,
  it: EXPANSION_PHASE4_IT,
  zh: EXPANSION_PHASE4_ZH,
  ru: EXPANSION_PHASE4_RU,
  hi: EXPANSION_PHASE4_HI,
  ja: EXPANSION_PHASE4_JA,
  ko: EXPANSION_PHASE4_KO,
  bn: EXPANSION_PHASE4_BN,
  id: EXPANSION_PHASE4_ID,
};

export function getExpansionPhase4Bundle(locale: LocaleCode): ExpansionPhase4Bundle {
  return BUNDLES[locale] ?? EXPANSION_PHASE4_EN;
}

export function getAllExpansionPhase4Bundles(): Record<LocaleCode, ExpansionPhase4Bundle> {
  return BUNDLES;
}

export type {
  ExpansionPhase4Bundle,
  CardPayoffCopy,
  CarTcoCopy,
} from "@/i18n/expansion/phase4/types";
