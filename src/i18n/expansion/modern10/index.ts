import type { LocaleCode } from "@/i18n/translations";
import type { ModernPhase10Bundle } from "@/i18n/expansion/modern10/types";
import { MODERN10_EN } from "@/i18n/expansion/modern10/en";
import { MODERN10_AR } from "@/i18n/expansion/modern10/ar";
import { MODERN10_UR } from "@/i18n/expansion/modern10/ur";
import { MODERN10_ES } from "@/i18n/expansion/modern10/es";
import { MODERN10_FR } from "@/i18n/expansion/modern10/fr";
import { MODERN10_DE } from "@/i18n/expansion/modern10/de";
import { MODERN10_PT } from "@/i18n/expansion/modern10/pt";
import { MODERN10_TR } from "@/i18n/expansion/modern10/tr";
import { MODERN10_IT } from "@/i18n/expansion/modern10/it";
import { MODERN10_ZH } from "@/i18n/expansion/modern10/zh";
import { MODERN10_RU } from "@/i18n/expansion/modern10/ru";
import { MODERN10_HI } from "@/i18n/expansion/modern10/hi";
import { MODERN10_JA } from "@/i18n/expansion/modern10/ja";
import { MODERN10_KO } from "@/i18n/expansion/modern10/ko";
import { MODERN10_BN } from "@/i18n/expansion/modern10/bn";
import { MODERN10_ID } from "@/i18n/expansion/modern10/id";

const BUNDLES: Record<LocaleCode, ModernPhase10Bundle> = {
  en: MODERN10_EN,
  ar: MODERN10_AR,
  ur: MODERN10_UR,
  es: MODERN10_ES,
  fr: MODERN10_FR,
  de: MODERN10_DE,
  pt: MODERN10_PT,
  tr: MODERN10_TR,
  it: MODERN10_IT,
  zh: MODERN10_ZH,
  ru: MODERN10_RU,
  hi: MODERN10_HI,
  ja: MODERN10_JA,
  ko: MODERN10_KO,
  bn: MODERN10_BN,
  id: MODERN10_ID,
};

export function getModernPhase10Bundle(locale: LocaleCode): ModernPhase10Bundle {
  return BUNDLES[locale] ?? MODERN10_EN;
}
