import { IT_STAGE1_UI } from "@/i18n/it-math-games-ui";
import { BN_STAGE1_UI } from "@/i18n/bn-math-games-ui";
import { ID_STAGE1_UI } from "@/i18n/id-math-games-ui";
import { UR_STAGE1_UI } from "@/i18n/ur-math-games-ui";
import type { LocaleCode } from "@/i18n/translations";
import type { GameTranslation } from "@/i18n/games-copy";

export const MATH_GAMES_STAGE1_SLUGS = [
  "counting-basket-20",
  "number-sequence-path-120",
  "skip-counting-hopper",
  "number-crocodile-compare",
  "ordinal-numbers-race",
] as const;

export type MathGameStage1Slug = (typeof MATH_GAMES_STAGE1_SLUGS)[number];

export interface MathGameUiStrings {
  round: string;
  easy: string;
  medium: string;
  hard: string;
  best: string;
  stars: string;
  soundOn: string;
  soundOff: string;
  reset: string;
  completedTitle: string;
  greatJob: string;
  nextLevel: string;
  playAgain: string;
  check: string;
  clearOne: string;
  comparePrompt: string;
  correct: string;
  dragOrTap: string;
  hopPrompt: string;
  inBasket: string;
  missingPrompt: string;
  ordinals: string[];
  raceAgain: string;
  relatedCalcsTitle: string;
  skipStepLabel: string;
  target: string;
  tryAgain: string;
  whoFinished: string;
}

const EN_UI: MathGameUiStrings = {
  round: "Round",
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
  best: "Best",
  stars: "Stars",
  soundOn: "Sound On",
  soundOff: "Sound Off",
  reset: "Reset",
  completedTitle: "Stage Complete!",
  greatJob: "Great job! You solved all rounds.",
  nextLevel: "Next Level",
  playAgain: "Play Again",
  check: "Check",
  clearOne: "Undo",
  comparePrompt: "Choose <, =, or > to compare the two numbers",
  correct: "Correct!",
  dragOrTap: "Tap or drag items into the basket",
  hopPrompt: "Pick the next number in the skip-counting hop",
  inBasket: "In basket",
  missingPrompt: "Tap the missing number on the path",
  ordinals: ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th", "10th"],
  raceAgain: "New Race",
  relatedCalcsTitle: "Related Calculators",
  skipStepLabel: "Step",
  target: "Target",
  tryAgain: "Try again!",
  whoFinished: "Who finished",
};

const AR_UI: MathGameUiStrings = {
  round: "الجولة",
  easy: "سهل",
  medium: "متوسط",
  hard: "صعب",
  best: "الأفضل",
  stars: "النجوم",
  soundOn: "تشغيل الصوت",
  soundOff: "كتم الصوت",
  reset: "إعادة",
  completedTitle: "أحسنت! اكتملت المرحلة",
  greatJob: "عمل رائع! لقد أنهيت جميع الجولات.",
  nextLevel: "المستوى التالي",
  playAgain: "العب مجدداً",
  check: "تحقق",
  clearOne: "تراجع",
  comparePrompt: "اختر الرمز الصحيح (< أو = أو >) للمقارنة",
  correct: "إجابة صحيحة!",
  dragOrTap: "اضغط أو اسحب العناصر إلى السلة",
  hopPrompt: "اختر العدد التالي في القفز العددي",
  inBasket: "في السلة",
  missingPrompt: "اختر العدد المفقود في المسار",
  ordinals: ["الأول", "الثاني", "الثالث", "الرابع", "الخامس", "السادس", "السابع", "الثامن", "التاسع", "العاشر"],
  raceAgain: "سباق جديد",
  relatedCalcsTitle: "حاسبات ذات صلة",
  skipStepLabel: "الخطوة",
  target: "المطلوب",
  tryAgain: "حاول مرة أخرى!",
  whoFinished: "من وصل في المركز",
};

export const MATH_GAMES_STAGE1_UI: Partial<Record<LocaleCode, MathGameUiStrings>> & {
  en: MathGameUiStrings;
  ar: MathGameUiStrings;
} = {
  it: IT_STAGE1_UI,
  bn: BN_STAGE1_UI,
  id: ID_STAGE1_UI,
  ur: UR_STAGE1_UI,
  en: EN_UI,
  ar: AR_UI,
};

export const MATH_GAMES_STAGE1_AR: Record<MathGameStage1Slug, GameTranslation> = {
  "counting-basket-20": { title: "سلة العد حتى 20", category: "ألعاب رياضيات تفاعلية", description: "ضع العدد المطلوب من العناصر داخل السلة للتدرب على العد." },
  "number-sequence-path-120": { title: "مسار الأعداد حتى 120", category: "ألعاب رياضيات تفاعلية", description: "اكتشف العدد المفقود في تسلسل الأعداد حتى 120." },
  "skip-counting-hopper": { title: "قفز العد المتتالي", category: "ألعاب رياضيات تفاعلية", description: "اقفز بخطوات متساوية بالعد 2 أو 5 أو 10 للوصول إلى العدد الصحيح." },
  "number-crocodile-compare": { title: "تمساح المقارنة", category: "ألعاب رياضيات تفاعلية", description: "قارن بين عددين باستخدام علامات أصغر من أو أكبر من أو يساوي." },
  "ordinal-numbers-race": { title: "سباق الأعداد الترتيبية", category: "ألعاب رياضيات تفاعلية", description: "حدد المتسابق الفائز بالمركز الترتيبي المطلوب." },
};

export const MATH_GAMES_STAGE1_META: Partial<Record<LocaleCode, Record<string, GameTranslation>>> = {};
