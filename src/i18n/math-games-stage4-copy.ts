import { IT_STAGE4_UI } from "@/i18n/it-math-games-ui";
import { BN_STAGE4_UI } from "@/i18n/bn-math-games-ui";
import { ID_STAGE4_UI } from "@/i18n/id-math-games-ui";
import { UR_STAGE4_UI } from "@/i18n/ur-math-games-ui";
import type { LocaleCode } from "@/i18n/translations";
import type { GameTranslation } from "@/i18n/games-copy";

export interface MathGameStage4Ui {
  buildArrayPrompt: string;
  colsLabel: string;
  dealOneAll: string;
  findFactorsPrompt: string;
  findMultiplesPrompt: string;
  findPrimesPrompt: string;
  foundCount: string;
  matchPrompt: string;
  perBasket: string;
  pickQuotientRem: string;
  rowsLabel: string;
  sharePrompt: string;
  undoDeal: string;
}

const EN_UI: MathGameStage4Ui = {
  buildArrayPrompt: "Build the multiplication array",
  colsLabel: "Columns",
  dealOneAll: "Deal 1 to each",
  findFactorsPrompt: "Find all factors of the number",
  findMultiplesPrompt: "Select all multiples",
  findPrimesPrompt: "Select all prime numbers",
  foundCount: "Found",
  matchPrompt: "Match the multiplication fact",
  perBasket: "Per basket",
  pickQuotientRem: "Pick the quotient and remainder",
  rowsLabel: "Rows",
  sharePrompt: "Share equally among baskets",
  undoDeal: "Undo",
};

const AR_UI: MathGameStage4Ui = {
  buildArrayPrompt: "ابنِ مصفوفة الضرب المطلوبة",
  colsLabel: "الأعمدة",
  dealOneAll: "وزّع واحدة لكل سلة",
  findFactorsPrompt: "اختر جميع عوامل العدد",
  findMultiplesPrompt: "اختر جميع المضاعفات",
  findPrimesPrompt: "اختر جميع الأعداد الأولية",
  foundCount: "المكتشف",
  matchPrompt: "طابق عملية الضرب بالنتيجة",
  perBasket: "في كل سلة",
  pickQuotientRem: "اختر خارج القسمة والباقي",
  rowsLabel: "الصفوف",
  sharePrompt: "وزّع بالتساوي على السلال",
  undoDeal: "تراجع",
};

export const MATH_GAMES_STAGE4_UI: Partial<Record<LocaleCode, MathGameStage4Ui>> & {
  en: MathGameStage4Ui;
  ar: MathGameStage4Ui;
} = {
  it: IT_STAGE4_UI,
  bn: BN_STAGE4_UI,
  id: ID_STAGE4_UI,
  ur: UR_STAGE4_UI,
  en: EN_UI,
  ar: AR_UI,
};

export const MATH_GAMES_STAGE4_AR: Record<string, GameTranslation> = {};
export const MATH_GAMES_STAGE4_META: Partial<Record<LocaleCode, Record<string, GameTranslation>>> = {};
