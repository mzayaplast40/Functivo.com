import type { LocaleCode } from "@/i18n/translations";
import type { ModernPhase7Bundle } from "@/i18n/expansion/modern7/types";
import { MODERN7_EN } from "@/i18n/expansion/modern7/en";
import { MODERN7_AR } from "@/i18n/expansion/modern7/ar";
import { MODERN7_UR } from "@/i18n/expansion/modern7/ur";
import { MODERN7_ES } from "@/i18n/expansion/modern7/es";
import { MODERN7_FR } from "@/i18n/expansion/modern7/fr";
import { MODERN7_DE } from "@/i18n/expansion/modern7/de";
import { MODERN7_PT } from "@/i18n/expansion/modern7/pt";
import { MODERN7_TR } from "@/i18n/expansion/modern7/tr";
import { MODERN7_IT } from "@/i18n/expansion/modern7/it";
import { MODERN7_ZH } from "@/i18n/expansion/modern7/zh";
import { MODERN7_RU } from "@/i18n/expansion/modern7/ru";
import { MODERN7_HI } from "@/i18n/expansion/modern7/hi";
import { MODERN7_JA } from "@/i18n/expansion/modern7/ja";
import { MODERN7_KO } from "@/i18n/expansion/modern7/ko";
import { MODERN7_BN } from "@/i18n/expansion/modern7/bn";
import { MODERN7_ID } from "@/i18n/expansion/modern7/id";

const BUNDLES: Record<LocaleCode, ModernPhase7Bundle> = {
  en: MODERN7_EN,
  ar: MODERN7_AR,
  ur: MODERN7_UR,
  es: MODERN7_ES,
  fr: MODERN7_FR,
  de: MODERN7_DE,
  pt: MODERN7_PT,
  tr: MODERN7_TR,
  it: MODERN7_IT,
  zh: MODERN7_ZH,
  ru: MODERN7_RU,
  hi: MODERN7_HI,
  ja: MODERN7_JA,
  ko: MODERN7_KO,
  bn: MODERN7_BN,
  id: MODERN7_ID,
};

export function getModernPhase7Bundle(locale: LocaleCode): ModernPhase7Bundle {
  return BUNDLES[locale] ?? MODERN7_EN;
}
