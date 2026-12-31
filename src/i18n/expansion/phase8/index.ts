import type { LocaleCode } from "@/i18n/translations";
import type { ExpansionPhase8Bundle } from "./types";
import { EN_PHASE8 } from "./en";
import { AR_PHASE8 } from "./ar";
import { UR_PHASE8 } from "./ur";
import { ES_PHASE8 } from "./es";
import { FR_PHASE8 } from "./fr";
import { DE_PHASE8 } from "./de";
import { PT_PHASE8 } from "./pt";
import { TR_PHASE8 } from "./tr";
import { IT_PHASE8 } from "./it";
import { ZH_PHASE8 } from "./zh";
import { RU_PHASE8 } from "./ru";
import { HI_PHASE8 } from "./hi";
import { JA_PHASE8 } from "./ja";
import { KO_PHASE8 } from "./ko";
import { BN_PHASE8 } from "./bn";
import { ID_PHASE8 } from "./id";

export const EXPANSION_PHASE8_BUNDLES: Record<LocaleCode, ExpansionPhase8Bundle> = {
  en: EN_PHASE8,
  ar: AR_PHASE8,
  ur: UR_PHASE8,
  es: ES_PHASE8,
  fr: FR_PHASE8,
  de: DE_PHASE8,
  pt: PT_PHASE8,
  tr: TR_PHASE8,
  it: IT_PHASE8,
  zh: ZH_PHASE8,
  ru: RU_PHASE8,
  hi: HI_PHASE8,
  ja: JA_PHASE8,
  ko: KO_PHASE8,
  bn: BN_PHASE8,
  id: ID_PHASE8,
};

export function getExpansionPhase8Bundle(locale: LocaleCode): ExpansionPhase8Bundle {
  return EXPANSION_PHASE8_BUNDLES[locale] ?? EN_PHASE8;
}
