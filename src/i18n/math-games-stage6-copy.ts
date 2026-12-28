import { IT_STAGE6_UI } from "@/i18n/it-math-games-ui";
import { BN_STAGE6_UI } from "@/i18n/bn-math-games-ui";
import { ID_STAGE6_UI } from "@/i18n/id-math-games-ui";
import { UR_STAGE6_UI } from "@/i18n/ur-math-games-ui";
import type { LocaleCode } from "@/i18n/translations";
import type { GameTranslation } from "@/i18n/games-copy";

export interface MathGameStage6Ui {
  balancedLabel: string;
  checkLabel: string;
  clearLabel: string;
  gridPrompt: string;
  gridRoundPrompt: string;
  matchPrompt: string;
  newPricePrompt: string;
  originalPriceLabel: string;
  percentPrompt: string;
  ratioPrompt: string;
  roundTenthLabel: string;
  shopDiscountLabel: string;
  shopIncreaseLabel: string;
  tiltedLabel: string;
}

const EN_UI: MathGameStage6Ui = {
  balancedLabel: "Balanced",
  checkLabel: "Check",
  clearLabel: "Clear",
  gridPrompt: "Shade the decimal value on the grid",
  gridRoundPrompt: "Round the decimal shown on the grid",
  matchPrompt: "Match the equivalent fraction, decimal, and percent",
  newPricePrompt: "Calculate the new price",
  originalPriceLabel: "Original Price",
  percentPrompt: "Find the percentage of the number",
  ratioPrompt: "Balance the equivalent ratio",
  roundTenthLabel: "Round to nearest tenth",
  shopDiscountLabel: "Discount",
  shopIncreaseLabel: "Increase",
  tiltedLabel: "Tilted",
};

const AR_UI: MathGameStage6Ui = {
  balancedLabel: "متوازن",
  checkLabel: "تحقق",
  clearLabel: "مسح",
  gridPrompt: "ظلّل القيمة العشرية على الشبكة",
  gridRoundPrompt: "قرّب العدد العشري على الشبكة",
  matchPrompt: "طابق الكسر والعدد العشري والنسبة المئوية",
  newPricePrompt: "احسب السعر الجديد",
  originalPriceLabel: "السعر الأصلي",
  percentPrompt: "أوجد النسبة المئوية من العدد",
  ratioPrompt: "وازن النسبة المكافئة",
  roundTenthLabel: "قرّب لأقرب جزء من عشرة",
  shopDiscountLabel: "خصم",
  shopIncreaseLabel: "زيادة",
  tiltedLabel: "غير متوازن",
};

export const MATH_GAMES_STAGE6_UI: Partial<Record<LocaleCode, MathGameStage6Ui>> & {
  en: MathGameStage6Ui;
  ar: MathGameStage6Ui;
} = {
  it: IT_STAGE6_UI,
  bn: BN_STAGE6_UI,
  id: ID_STAGE6_UI,
  ur: UR_STAGE6_UI,
  en: EN_UI,
  ar: AR_UI,
};

export const MATH_GAMES_STAGE6_AR: Record<string, GameTranslation> = {};
export const MATH_GAMES_STAGE6_META: Partial<Record<LocaleCode, Record<string, GameTranslation>>> = {};
