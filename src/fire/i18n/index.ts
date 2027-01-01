import type { LocaleCode } from "@/i18n/translations";
import type { FireLocaleBundle } from "./types";
import { FIRE_EN } from "./en";
import { FIRE_AR } from "./ar";
import { FIRE_ES } from "./es";
import { FIRE_FR } from "./fr";
import { FIRE_DE } from "./de";
import { FIRE_PT } from "./pt";
import { FIRE_TR } from "./tr";
import { FIRE_ZH } from "./zh";
import { FIRE_RU } from "./ru";
import { FIRE_HI } from "./hi";
import { FIRE_JA } from "./ja";
import { FIRE_KO } from "./ko";
import { FIRE_IT } from "./it";
import { FIRE_BN } from "./bn";
import { FIRE_ID } from "./id";
import { FIRE_UR } from "./ur";

const FIRE_BUNDLES: Record<LocaleCode, FireLocaleBundle> = {
  en: FIRE_EN,
  ar: FIRE_AR,
  es: FIRE_ES,
  fr: FIRE_FR,
  de: FIRE_DE,
  pt: FIRE_PT,
  tr: FIRE_TR,
  zh: FIRE_ZH,
  ru: FIRE_RU,
  hi: FIRE_HI,
  ja: FIRE_JA,
  ko: FIRE_KO,
  it: FIRE_IT,
  bn: FIRE_BN,
  id: FIRE_ID,
  ur: FIRE_UR,
};

export function getFireBundle(locale: LocaleCode): FireLocaleBundle {
  return FIRE_BUNDLES[locale] ?? FIRE_EN;
}

export type { FireLocaleBundle, FireFaqItem } from "./types";
