import type { LocaleCode } from "@/i18n/translations";
import type { ViralPhase8Bundle } from "./types";
import { PHASE8_EN } from "./en";
import { PHASE8_AR } from "./ar";
import { PHASE8_ES } from "./es";
import { PHASE8_FR } from "./fr";
import { PHASE8_DE } from "./de";
import { PHASE8_PT } from "./pt";
import { PHASE8_TR } from "./tr";
import { PHASE8_ZH } from "./zh";
import { PHASE8_RU } from "./ru";
import { PHASE8_HI } from "./hi";
import { PHASE8_JA } from "./ja";
import { PHASE8_KO } from "./ko";
import { PHASE8_IT } from "./it";
import { PHASE8_BN } from "./bn";
import { PHASE8_ID } from "./id";
import { PHASE8_UR } from "./ur";

export type { ViralPhase8Bundle, ViralElectricityCopy, ViralAreaCopy } from "./types";

export const VIRAL_PHASE8_TRANSLATIONS: Record<LocaleCode, ViralPhase8Bundle> = {
  en: PHASE8_EN,
  ar: PHASE8_AR,
  es: PHASE8_ES,
  fr: PHASE8_FR,
  de: PHASE8_DE,
  pt: PHASE8_PT,
  tr: PHASE8_TR,
  zh: PHASE8_ZH,
  ru: PHASE8_RU,
  hi: PHASE8_HI,
  ja: PHASE8_JA,
  ko: PHASE8_KO,
  it: PHASE8_IT,
  bn: PHASE8_BN,
  id: PHASE8_ID,
  ur: PHASE8_UR,
};

export function getViralPhase8Bundle(locale: LocaleCode): ViralPhase8Bundle {
  return VIRAL_PHASE8_TRANSLATIONS[locale] ?? PHASE8_EN;
}
