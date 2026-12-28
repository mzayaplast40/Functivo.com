import { IT_STAGE3_UI } from "@/i18n/it-math-games-ui";
import { BN_STAGE3_UI } from "@/i18n/bn-math-games-ui";
import { ID_STAGE3_UI } from "@/i18n/id-math-games-ui";
import { UR_STAGE3_UI } from "@/i18n/ur-math-games-ui";
import type { LocaleCode } from "@/i18n/translations";
import type { GameTranslation } from "@/i18n/games-copy";

export interface MathGameStage3Ui {
  evenLabel: string;
  expandedBuildPrompt: string;
  growingPrompt: string;
  hundredsLabel: string;
  lastDigitHint: string;
  midpointLabel: string;
  oddLabel: string;
  onesLabel: string;
  patternPrompt: string;
  pickRulePrompt: string;
  rollHint: string;
  roundTo10: string;
  roundTo100: string;
  sortPrompt: string;
  tensLabel: string;
  thousandsLabel: string;
}

const EN_UI: MathGameStage3Ui = {
  evenLabel: "Even",
  expandedBuildPrompt: "Build the number in expanded form",
  growingPrompt: "Find the next term in the growing pattern",
  hundredsLabel: "Hundreds",
  lastDigitHint: "Check the last digit",
  midpointLabel: "Midpoint",
  oddLabel: "Odd",
  onesLabel: "Ones",
  patternPrompt: "Complete the repeating pattern",
  pickRulePrompt: "Pick the rule for this pattern",
  rollHint: "Round to the nearest benchmark",
  roundTo10: "Round to nearest 10",
  roundTo100: "Round to nearest 100",
  sortPrompt: "Sort the numbers into Even and Odd",
  tensLabel: "Tens",
  thousandsLabel: "Thousands",
};

const AR_UI: MathGameStage3Ui = {
  evenLabel: "زوجي",
  expandedBuildPrompt: "كوّن العدد باستخدام الصيغة التحليلية",
  growingPrompt: "أوجد الحد التالي في النمط المتزايد",
  hundredsLabel: "المئات",
  lastDigitHint: "انظر إلى رقم الآحاد",
  midpointLabel: "نقطة المنتصف",
  oddLabel: "فردي",
  onesLabel: "الآحاد",
  patternPrompt: "أكمل النمط المتكرر",
  pickRulePrompt: "اختر قاعدة هذا النمط",
  rollHint: "قرّب العدد إلى أقرب عشرة أو مئة",
  roundTo10: "قرّب لأقرب 10",
  roundTo100: "قرّب لأقرب 100",
  sortPrompt: "صنّف الأعداد إلى زوجي وفردي",
  tensLabel: "العشرات",
  thousandsLabel: "الآلاف",
};

export const MATH_GAMES_STAGE3_UI: Partial<Record<LocaleCode, MathGameStage3Ui>> & {
  en: MathGameStage3Ui;
  ar: MathGameStage3Ui;
} = {
  it: IT_STAGE3_UI,
  bn: BN_STAGE3_UI,
  id: ID_STAGE3_UI,
  ur: UR_STAGE3_UI,
  en: EN_UI,
  ar: AR_UI,
};

export const MATH_GAMES_STAGE3_AR: Record<string, GameTranslation> = {};
export const MATH_GAMES_STAGE3_META: Partial<Record<LocaleCode, Record<string, GameTranslation>>> = {};
