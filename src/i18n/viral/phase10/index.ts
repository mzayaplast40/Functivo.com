import type { LocaleCode } from "@/i18n/translations";
import type { ViralPhase10Bundle } from "./types";
import { EN_PHASE10 } from "./en";
import { AR_PHASE10 } from "./ar";
import { ES_PHASE10 } from "./es";
import { FR_PHASE10 } from "./fr";
import { DE_PHASE10 } from "./de";
import { PT_PHASE10 } from "./pt";
import { TR_PHASE10 } from "./tr";
import { ZH_PHASE10 } from "./zh";
import { RU_PHASE10 } from "./ru";
import { HI_PHASE10 } from "./hi";
import { JA_PHASE10 } from "./ja";
import { KO_PHASE10 } from "./ko";
import { IT_PHASE10 } from "./it";
import { BN_PHASE10 } from "./bn";
import { ID_PHASE10 } from "./id";
import { UR_PHASE10 } from "./ur";

const PHASE10_BUNDLES: Record<LocaleCode, ViralPhase10Bundle> = {
  en: EN_PHASE10,
  ar: AR_PHASE10,
  es: ES_PHASE10,
  fr: FR_PHASE10,
  de: DE_PHASE10,
  pt: PT_PHASE10,
  tr: TR_PHASE10,
  zh: ZH_PHASE10,
  ru: RU_PHASE10,
  hi: HI_PHASE10,
  ja: JA_PHASE10,
  ko: KO_PHASE10,
  it: IT_PHASE10,
  bn: BN_PHASE10,
  id: ID_PHASE10,
  ur: UR_PHASE10,
};

export function getViralPhase10Bundle(locale: LocaleCode): ViralPhase10Bundle {
  return PHASE10_BUNDLES[locale] ?? EN_PHASE10;
}

export type { ViralPhase10Bundle, ViralProfitCopy, ViralAspectCopy, ViralNavGroupLabels } from "./types";
