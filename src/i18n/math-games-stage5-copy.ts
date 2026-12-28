import { IT_STAGE5_UI } from "@/i18n/it-math-games-ui";
import { BN_STAGE5_UI } from "@/i18n/bn-math-games-ui";
import { ID_STAGE5_UI } from "@/i18n/id-math-games-ui";
import { UR_STAGE5_UI } from "@/i18n/ur-math-games-ui";
import type { LocaleCode } from "@/i18n/translations";
import type { GameTranslation } from "@/i18n/games-copy";

export interface MathGameStage5Ui {
  convertMixedPrompt: string;
  orderAscPrompt: string;
  placeOnLinePrompt: string;
  selectedShort: string;
  shadeEquivalentPrompt: string;
  shadeGroupPrompt: string;
  solveBarPrompt: string;
  tapSlicesHint: string;
}

const EN_UI: MathGameStage5Ui = {
  convertMixedPrompt: "Convert between mixed and improper fractions",
  orderAscPrompt: "Order the fractions from least to greatest",
  placeOnLinePrompt: "Place the fraction on the number line",
  selectedShort: "Selected",
  shadeEquivalentPrompt: "Shade an equivalent fraction",
  shadeGroupPrompt: "Shade the fraction of the group",
  solveBarPrompt: "Solve using the fraction bar",
  tapSlicesHint: "Tap slices to shade",
};

const AR_UI: MathGameStage5Ui = {
  convertMixedPrompt: "حوّل بين الكسر المختلط والكسر غير الفعلي",
  orderAscPrompt: "رتّب الكسور من الأصغر إلى الأكبر",
  placeOnLinePrompt: "ضع الكسر على خط الأعداد",
  selectedShort: "المختار",
  shadeEquivalentPrompt: "ظلّل كسراً مكافئاً",
  shadeGroupPrompt: "ظلّل الكسر المطلوب من المجموعة",
  solveBarPrompt: "احسب باستخدام شريط الكسور",
  tapSlicesHint: "اضغط على الأجزاء للتظليل",
};

export const MATH_GAMES_STAGE5_UI: Partial<Record<LocaleCode, MathGameStage5Ui>> & {
  en: MathGameStage5Ui;
  ar: MathGameStage5Ui;
} = {
  it: IT_STAGE5_UI,
  bn: BN_STAGE5_UI,
  id: ID_STAGE5_UI,
  ur: UR_STAGE5_UI,
  en: EN_UI,
  ar: AR_UI,
};

export const MATH_GAMES_STAGE5_AR: Record<string, GameTranslation> = {};
export const MATH_GAMES_STAGE5_META: Partial<Record<LocaleCode, Record<string, GameTranslation>>> = {};
