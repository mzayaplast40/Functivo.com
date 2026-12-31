import type { LocaleCode } from "@/i18n/translations";
import type { ExpansionPhase10Bundle } from "@/i18n/expansion/phase10/types";
import { PHASE10_EN } from "@/i18n/expansion/phase10/en";
import { PHASE10_AR } from "@/i18n/expansion/phase10/ar";
import { PHASE10_UR } from "@/i18n/expansion/phase10/ur";
import { PHASE10_ES } from "@/i18n/expansion/phase10/es";
import { PHASE10_FR } from "@/i18n/expansion/phase10/fr";
import { PHASE10_DE } from "@/i18n/expansion/phase10/de";
import { PHASE10_PT } from "@/i18n/expansion/phase10/pt";
import { PHASE10_TR } from "@/i18n/expansion/phase10/tr";
import { PHASE10_IT } from "@/i18n/expansion/phase10/it";
import { PHASE10_ZH } from "@/i18n/expansion/phase10/zh";
import { PHASE10_RU } from "@/i18n/expansion/phase10/ru";
import { PHASE10_HI } from "@/i18n/expansion/phase10/hi";
import { PHASE10_JA } from "@/i18n/expansion/phase10/ja";
import { PHASE10_KO } from "@/i18n/expansion/phase10/ko";
import { PHASE10_BN } from "@/i18n/expansion/phase10/bn";
import { PHASE10_ID } from "@/i18n/expansion/phase10/id";

const BUNDLES: Record<LocaleCode, ExpansionPhase10Bundle> = {
  en: PHASE10_EN,
  ar: PHASE10_AR,
  ur: PHASE10_UR,
  es: PHASE10_ES,
  fr: PHASE10_FR,
  de: PHASE10_DE,
  pt: PHASE10_PT,
  tr: PHASE10_TR,
  it: PHASE10_IT,
  zh: PHASE10_ZH,
  ru: PHASE10_RU,
  hi: PHASE10_HI,
  ja: PHASE10_JA,
  ko: PHASE10_KO,
  bn: PHASE10_BN,
  id: PHASE10_ID,
};

export function getExpansionPhase10Bundle(locale: LocaleCode): ExpansionPhase10Bundle {
  return BUNDLES[locale] ?? PHASE10_EN;
}
