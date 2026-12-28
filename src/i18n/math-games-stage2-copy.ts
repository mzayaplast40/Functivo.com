import { IT_STAGE2_UI } from "@/i18n/it-math-games-ui";
import { BN_STAGE2_UI } from "@/i18n/bn-math-games-ui";
import { ID_STAGE2_UI } from "@/i18n/id-math-games-ui";
import { UR_STAGE2_UI } from "@/i18n/ur-math-games-ui";
import type { LocaleCode } from "@/i18n/translations";
import type { GameTranslation } from "@/i18n/games-copy";

export const MATH_GAMES_STAGE2_SLUGS = [
  "tens-and-ones-blocks",
  "ordering-two-digit-numbers",
  "ocean-addition-10",
  "subtraction-magic-10",
  "fact-families-triangle",
] as const;

export type MathGameStage2Slug = (typeof MATH_GAMES_STAGE2_SLUGS)[number];

export interface MathGameStage2Ui {
  addOne: string;
  addTen: string;
  ascending: string;
  buildTarget: string;
  currentValue: string;
  descending: string;
  familyPrompt: string;
  hidePrompt: string;
  leftCount: string;
  onesLabel: string;
  pickDiff: string;
  pickSum: string;
  remOne: string;
  remTen: string;
  tapOrderPrompt: string;
  tensLabel: string;
  timerOff: string;
  timerOn: string;
  undo: string;
}

const EN_UI: MathGameStage2Ui = {
  addOne: "+1",
  addTen: "+10",
  ascending: "Smallest → Largest",
  buildTarget: "Build the target number using tens and ones blocks",
  currentValue: "Current",
  descending: "Largest → Smallest",
  familyPrompt: "Complete the fact family triangle",
  hidePrompt: "Click to hide",
  leftCount: "Remaining",
  onesLabel: "Ones",
  pickDiff: "Pick the difference",
  pickSum: "Pick the sum",
  remOne: "-1",
  remTen: "-10",
  tapOrderPrompt: "Tap the numbers in order",
  tensLabel: "Tens",
  timerOff: "Timer Off",
  timerOn: "Timer On",
  undo: "Undo",
};

const AR_UI: MathGameStage2Ui = {
  addOne: "+1",
  addTen: "+10",
  ascending: "من الأصغر للأكبر",
  buildTarget: "كوّن العدد المطلوب باستخدام مكعبات العشرات والآحاد",
  currentValue: "الحالي",
  descending: "من الأكبر للأصغر",
  familyPrompt: "أكمل مثلث عائلة الحقائق",
  hidePrompt: "اضغط للإخفاء",
  leftCount: "المتبقي",
  onesLabel: "الآحاد",
  pickDiff: "اختر ناتج الطرح",
  pickSum: "اختر ناتج الجمع",
  remOne: "-1",
  remTen: "-10",
  tapOrderPrompt: "اضغط على الأعداد بالترتيب الصحيح",
  tensLabel: "العشرات",
  timerOff: "بدون مؤقت",
  timerOn: "مع مؤقت",
  undo: "تراجع",
};

export const MATH_GAMES_STAGE2_UI: Partial<Record<LocaleCode, MathGameStage2Ui>> & {
  en: MathGameStage2Ui;
  ar: MathGameStage2Ui;
} = {
  it: IT_STAGE2_UI,
  bn: BN_STAGE2_UI,
  id: ID_STAGE2_UI,
  ur: UR_STAGE2_UI,
  en: EN_UI,
  ar: AR_UI,
};

export const MATH_GAMES_STAGE2_AR: Record<MathGameStage2Slug, GameTranslation> = {
  "tens-and-ones-blocks": { title: "مكعبات العشرات والآحاد", category: "ألعاب رياضيات تفاعلية", description: "كوّن الأعداد من منزلتين باستخدام كتل العشرات والآحاد." },
  "ordering-two-digit-numbers": { title: "ترتيب الأعداد من رقمين", category: "ألعاب رياضيات تفاعلية", description: "رتّب الأعداد تصاعدياً أو تنازلياً بدقة وسرعة." },
  "ocean-addition-10": { title: "محيط الجمع", category: "ألعاب رياضيات تفاعلية", description: "تدرّب على جمع الأعداد البسيطة بطريقة بصرية ممتعة." },
  "subtraction-magic-10": { title: "سحر الطرح", category: "ألعاب رياضيات تفاعلية", description: "اكتشف الباقي عند إخفاء العناصر من المجموعة." },
  "fact-families-triangle": { title: "مثلث عائلة الحقائق", category: "ألعاب رياضيات تفاعلية", description: "اربط بين الجمع والطرح في مثلث الحقائق الرياضية." },
};

export const MATH_GAMES_STAGE2_META: Partial<Record<LocaleCode, Record<string, GameTranslation>>> = {};
