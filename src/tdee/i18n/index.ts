import type { LocaleCode } from "@/i18n/translations";
import type { TdeeLocaleBundle } from "./types";
import { TDEE_EN } from "./en";
import { TDEE_AR } from "./ar";
import { TDEE_ES } from "./es";
import { TDEE_FR } from "./fr";
import { TDEE_DE } from "./de";
import { TDEE_PT } from "./pt";
import { TDEE_TR } from "./tr";
import { TDEE_ZH } from "./zh";
import { TDEE_RU } from "./ru";
import { TDEE_HI } from "./hi";
import { TDEE_JA } from "./ja";
import { TDEE_KO } from "./ko";
import { TDEE_IT } from "./it";
import { TDEE_BN } from "./bn";
import { TDEE_ID } from "./id";
import { TDEE_UR } from "./ur";

export type { TdeeLocaleBundle, TdeeFaqItem } from "./types";

export const TDEE_BUNDLES: Record<LocaleCode, TdeeLocaleBundle> = {
  en: TDEE_EN,
  ar: TDEE_AR,
  es: TDEE_ES,
  fr: TDEE_FR,
  de: TDEE_DE,
  pt: TDEE_PT,
  tr: TDEE_TR,
  zh: TDEE_ZH,
  ru: TDEE_RU,
  hi: TDEE_HI,
  ja: TDEE_JA,
  ko: TDEE_KO,
  it: TDEE_IT,
  bn: TDEE_BN,
  id: TDEE_ID,
  ur: TDEE_UR,
};

export function getTdeeBundle(locale: LocaleCode): TdeeLocaleBundle {
  return TDEE_BUNDLES[locale] ?? TDEE_EN;
}
