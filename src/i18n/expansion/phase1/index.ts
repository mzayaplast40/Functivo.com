import type { LocaleCode } from "@/i18n/translations";
import type { ExpansionPhase1Bundle } from "./types";
import { EN_EXPANSION_PHASE1 } from "./en";
import { AR_EXPANSION_PHASE1 } from "./ar";
import { ES_EXPANSION_PHASE1 } from "./es";
import { FR_EXPANSION_PHASE1 } from "./fr";
import { DE_EXPANSION_PHASE1 } from "./de";
import { PT_EXPANSION_PHASE1 } from "./pt";
import { TR_EXPANSION_PHASE1 } from "./tr";
import { ZH_EXPANSION_PHASE1 } from "./zh";
import { RU_EXPANSION_PHASE1 } from "./ru";
import { HI_EXPANSION_PHASE1 } from "./hi";
import { JA_EXPANSION_PHASE1 } from "./ja";
import { KO_EXPANSION_PHASE1 } from "./ko";
import { IT_EXPANSION_PHASE1 } from "./it";
import { BN_EXPANSION_PHASE1 } from "./bn";
import { ID_EXPANSION_PHASE1 } from "./id";
import { UR_EXPANSION_PHASE1 } from "./ur";

const BUNDLES: Record<LocaleCode, ExpansionPhase1Bundle> = {
  en: EN_EXPANSION_PHASE1,
  ar: AR_EXPANSION_PHASE1,
  es: ES_EXPANSION_PHASE1,
  fr: FR_EXPANSION_PHASE1,
  de: DE_EXPANSION_PHASE1,
  pt: PT_EXPANSION_PHASE1,
  tr: TR_EXPANSION_PHASE1,
  zh: ZH_EXPANSION_PHASE1,
  ru: RU_EXPANSION_PHASE1,
  hi: HI_EXPANSION_PHASE1,
  ja: JA_EXPANSION_PHASE1,
  ko: KO_EXPANSION_PHASE1,
  it: IT_EXPANSION_PHASE1,
  bn: BN_EXPANSION_PHASE1,
  id: ID_EXPANSION_PHASE1,
  ur: UR_EXPANSION_PHASE1,
};

export function getExpansionPhase1Bundle(locale: LocaleCode): ExpansionPhase1Bundle {
  return BUNDLES[locale] ?? EN_EXPANSION_PHASE1;
}

export function getAllExpansionPhase1Bundles(): Record<LocaleCode, ExpansionPhase1Bundle> {
  return BUNDLES;
}

export type {
  ExpansionPhase1Bundle,
  CreatorEarningsCopy,
  AiTokenCostCopy,
  ApiRateLimitCopy,
  ExpansionFaqItem,
  ExpansionSubrouteSeo,
} from "./types";
