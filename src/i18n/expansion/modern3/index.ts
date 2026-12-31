import type { LocaleCode } from "@/i18n/translations";
import type { ModernPhase3Bundle } from "@/i18n/expansion/modern3/types";
import { en } from "@/i18n/expansion/modern3/en";
import { ar } from "@/i18n/expansion/modern3/ar";
import { ur } from "@/i18n/expansion/modern3/ur";
import { es } from "@/i18n/expansion/modern3/es";
import { fr } from "@/i18n/expansion/modern3/fr";
import { de } from "@/i18n/expansion/modern3/de";
import { pt } from "@/i18n/expansion/modern3/pt";
import { tr } from "@/i18n/expansion/modern3/tr";
import { it } from "@/i18n/expansion/modern3/it";
import { zh } from "@/i18n/expansion/modern3/zh";
import { ru } from "@/i18n/expansion/modern3/ru";
import { hi } from "@/i18n/expansion/modern3/hi";
import { ja } from "@/i18n/expansion/modern3/ja";
import { ko } from "@/i18n/expansion/modern3/ko";
import { bn } from "@/i18n/expansion/modern3/bn";
import { id } from "@/i18n/expansion/modern3/id";

export const MODERN_PHASE3_BUNDLES: Record<LocaleCode, ModernPhase3Bundle> = {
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

export function getModernPhase3Bundle(locale: LocaleCode): ModernPhase3Bundle {
  return MODERN_PHASE3_BUNDLES[locale] ?? en;
}

export type {
  ModernPhase3Bundle,
  RetirementModernCopy,
  InflationModernCopy,
} from "@/i18n/expansion/modern3/types";
