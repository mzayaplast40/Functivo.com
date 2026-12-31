import type { LocaleCode } from "@/i18n/translations";
import type { ModernPhase1Bundle } from "@/i18n/expansion/modern1/types";
import { en } from "@/i18n/expansion/modern1/en";
import { ar } from "@/i18n/expansion/modern1/ar";
import { ur } from "@/i18n/expansion/modern1/ur";
import { es } from "@/i18n/expansion/modern1/es";
import { fr } from "@/i18n/expansion/modern1/fr";
import { de } from "@/i18n/expansion/modern1/de";
import { pt } from "@/i18n/expansion/modern1/pt";
import { tr } from "@/i18n/expansion/modern1/tr";
import { it } from "@/i18n/expansion/modern1/it";
import { zh } from "@/i18n/expansion/modern1/zh";
import { ru } from "@/i18n/expansion/modern1/ru";
import { hi } from "@/i18n/expansion/modern1/hi";
import { ja } from "@/i18n/expansion/modern1/ja";
import { ko } from "@/i18n/expansion/modern1/ko";
import { bn } from "@/i18n/expansion/modern1/bn";
import { id } from "@/i18n/expansion/modern1/id";

export const MODERN_PHASE1_BUNDLES: Record<LocaleCode, ModernPhase1Bundle> = {
  en,
  ar,
  ur,
  es,
  fr,
  de,
  pt,
  tr,
  it,
  zh,
  ru,
  hi,
  ja,
  ko,
  bn,
  id,
};

export function getModernPhase1Bundle(locale: LocaleCode): ModernPhase1Bundle {
  return MODERN_PHASE1_BUNDLES[locale] ?? en;
}

export type { ModernPhase1Bundle, BmiModernCopy, VatModernCopy } from "@/i18n/expansion/modern1/types";
