import type { LocaleCode } from "@/i18n/translations";
import type { ExpansionPhase9Bundle } from "./types";
import { EN_PHASE9 } from "./en";
import { AR_PHASE9 } from "./ar";
import { UR_PHASE9 } from "./ur";
import { ES_PHASE9 } from "./es";
import { FR_PHASE9 } from "./fr";
import { DE_PHASE9 } from "./de";
import { PT_PHASE9 } from "./pt";
import { TR_PHASE9 } from "./tr";
import { IT_PHASE9 } from "./it";
import { ZH_PHASE9 } from "./zh";
import { RU_PHASE9 } from "./ru";
import { HI_PHASE9 } from "./hi";
import { JA_PHASE9 } from "./ja";
import { KO_PHASE9 } from "./ko";
import { BN_PHASE9 } from "./bn";
import { ID_PHASE9 } from "./id";

const BUNDLES: Record<LocaleCode, ExpansionPhase9Bundle> = {
  en: EN_PHASE9,
  ar: AR_PHASE9,
  ur: UR_PHASE9,
  es: ES_PHASE9,
  fr: FR_PHASE9,
  de: DE_PHASE9,
  pt: PT_PHASE9,
  tr: TR_PHASE9,
  it: IT_PHASE9,
  zh: ZH_PHASE9,
  ru: RU_PHASE9,
  hi: HI_PHASE9,
  ja: JA_PHASE9,
  ko: KO_PHASE9,
  bn: BN_PHASE9,
  id: ID_PHASE9,
};

export function getExpansionPhase9Bundle(locale: LocaleCode): ExpansionPhase9Bundle {
  return BUNDLES[locale] ?? EN_PHASE9;
}

export type { ExpansionPhase9Bundle, RoommateSplitCopy, PetCostCopy } from "./types";
