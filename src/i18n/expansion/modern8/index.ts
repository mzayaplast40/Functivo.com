import type { LocaleCode } from "@/i18n/translations";
import type { ModernPhase8Bundle } from "@/i18n/expansion/modern8/types";
import { MODERN8_EN } from "@/i18n/expansion/modern8/en";
import { MODERN8_AR } from "@/i18n/expansion/modern8/ar";
import { MODERN8_UR } from "@/i18n/expansion/modern8/ur";
import { MODERN8_ES } from "@/i18n/expansion/modern8/es";
import { MODERN8_FR } from "@/i18n/expansion/modern8/fr";
import { MODERN8_DE } from "@/i18n/expansion/modern8/de";
import { MODERN8_PT } from "@/i18n/expansion/modern8/pt";
import { MODERN8_TR } from "@/i18n/expansion/modern8/tr";
import { MODERN8_IT } from "@/i18n/expansion/modern8/it";
import { MODERN8_ZH } from "@/i18n/expansion/modern8/zh";
import { MODERN8_RU } from "@/i18n/expansion/modern8/ru";
import { MODERN8_HI } from "@/i18n/expansion/modern8/hi";
import { MODERN8_JA } from "@/i18n/expansion/modern8/ja";
import { MODERN8_KO } from "@/i18n/expansion/modern8/ko";
import { MODERN8_BN } from "@/i18n/expansion/modern8/bn";
import { MODERN8_ID } from "@/i18n/expansion/modern8/id";

const BUNDLES: Record<LocaleCode, ModernPhase8Bundle> = {
  en: MODERN8_EN,
  ar: MODERN8_AR,
  ur: MODERN8_UR,
  es: MODERN8_ES,
  fr: MODERN8_FR,
  de: MODERN8_DE,
  pt: MODERN8_PT,
  tr: MODERN8_TR,
  it: MODERN8_IT,
  zh: MODERN8_ZH,
  ru: MODERN8_RU,
  hi: MODERN8_HI,
  ja: MODERN8_JA,
  ko: MODERN8_KO,
  bn: MODERN8_BN,
  id: MODERN8_ID,
};

export function getModernPhase8Bundle(locale: LocaleCode): ModernPhase8Bundle {
  return BUNDLES[locale] ?? MODERN8_EN;
}
