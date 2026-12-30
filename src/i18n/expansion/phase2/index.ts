import type { LocaleCode } from "@/i18n/translations";
import type { ExpansionPhase2Bundle } from "./types";
import { EN_EXPANSION_PHASE2 } from "./en";
import { AR_EXPANSION_PHASE2 } from "./ar";
import { ES_EXPANSION_PHASE2 } from "./es";
import { FR_EXPANSION_PHASE2 } from "./fr";
import { DE_EXPANSION_PHASE2 } from "./de";
import { PT_EXPANSION_PHASE2 } from "./pt";
import { TR_EXPANSION_PHASE2 } from "./tr";
import { ZH_EXPANSION_PHASE2 } from "./zh";
import { RU_EXPANSION_PHASE2 } from "./ru";
import { HI_EXPANSION_PHASE2 } from "./hi";
import { JA_EXPANSION_PHASE2 } from "./ja";
import { KO_EXPANSION_PHASE2 } from "./ko";
import { IT_EXPANSION_PHASE2 } from "./it";
import { BN_EXPANSION_PHASE2 } from "./bn";
import { ID_EXPANSION_PHASE2 } from "./id";
import { UR_EXPANSION_PHASE2 } from "./ur";

const BUNDLES: Record<LocaleCode, ExpansionPhase2Bundle> = {
  en: EN_EXPANSION_PHASE2,
  ar: AR_EXPANSION_PHASE2,
  es: ES_EXPANSION_PHASE2,
  fr: FR_EXPANSION_PHASE2,
  de: DE_EXPANSION_PHASE2,
  pt: PT_EXPANSION_PHASE2,
  tr: TR_EXPANSION_PHASE2,
  zh: ZH_EXPANSION_PHASE2,
  ru: RU_EXPANSION_PHASE2,
  hi: HI_EXPANSION_PHASE2,
  ja: JA_EXPANSION_PHASE2,
  ko: KO_EXPANSION_PHASE2,
  it: IT_EXPANSION_PHASE2,
  bn: BN_EXPANSION_PHASE2,
  id: ID_EXPANSION_PHASE2,
  ur: UR_EXPANSION_PHASE2,
};

export function getExpansionPhase2Bundle(locale: LocaleCode): ExpansionPhase2Bundle {
  return BUNDLES[locale] ?? EN_EXPANSION_PHASE2;
}

export function getAllExpansionPhase2Bundles(): Record<LocaleCode, ExpansionPhase2Bundle> {
  return BUNDLES;
}
