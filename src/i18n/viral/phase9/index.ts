import type { LocaleCode } from "@/i18n/translations";
import type { ViralPhase9Bundle } from "./types";
import { PHASE9_EN } from "./en";
import { PHASE9_AR } from "./ar";
import { PHASE9_ES } from "./es";
import { PHASE9_FR } from "./fr";
import { PHASE9_DE } from "./de";
import { PHASE9_PT } from "./pt";
import { PHASE9_TR } from "./tr";
import { PHASE9_ZH } from "./zh";
import { PHASE9_RU } from "./ru";
import { PHASE9_HI } from "./hi";
import { PHASE9_JA } from "./ja";
import { PHASE9_KO } from "./ko";
import { PHASE9_IT } from "./it";
import { PHASE9_BN } from "./bn";
import { PHASE9_ID } from "./id";
import { PHASE9_UR } from "./ur";

export type { ViralPhase9Bundle, ViralRandomCopy, ViralPasswordCopy } from "./types";

export const VIRAL_PHASE9_TRANSLATIONS: Record<LocaleCode, ViralPhase9Bundle> = {
  en: PHASE9_EN,
  ar: PHASE9_AR,
  es: PHASE9_ES,
  fr: PHASE9_FR,
  de: PHASE9_DE,
  pt: PHASE9_PT,
  tr: PHASE9_TR,
  zh: PHASE9_ZH,
  ru: PHASE9_RU,
  hi: PHASE9_HI,
  ja: PHASE9_JA,
  ko: PHASE9_KO,
  it: PHASE9_IT,
  bn: PHASE9_BN,
  id: PHASE9_ID,
  ur: PHASE9_UR,
};

export function getViralPhase9Bundle(locale: LocaleCode): ViralPhase9Bundle {
  return VIRAL_PHASE9_TRANSLATIONS[locale] ?? PHASE9_EN;
}
