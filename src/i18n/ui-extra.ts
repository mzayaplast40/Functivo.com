import { LOCALE_CODES, type LocaleCode } from "@/i18n/translations";

export interface FavoriteUiCopy {
  add: string;
  added: string;
}

export interface GlobeUiCopy {
  selectorLabel: string;
  dialogLabel: string;
  heading: string;
  reset: string;
  placeholder: string;
  empty: string;
  primaryHeading: string;
  worldHeading: string;
}

export interface DailyUiCopy {
  title: string;
  defaultPlayer: string;
  points: string;
  streak: string;
  daySuffix: string;
  enterResult: string;
  submitLabel: (left: number) => string;
  solvedPrefix: (explanation: string) => string;
  lostPrefix: (explanation: string) => string;
  player: string;
  addPlayer: string;
  questionOfDay: string;
  hideAnswer: string;
  revealAnswer: string;
  leaderboard: string;
  ptsUnit: string;
  pctPrompt: (pct: number, base: number) => string;
  riddles: { q: string; a: string }[];
}

const EN_FAV: FavoriteUiCopy = { add: "Favorite", added: "Favorited" };
const AR_FAV: FavoriteUiCopy = { add: "إضافة للمفضلة", added: "في المفضلة" };

const EN_GLOBE: GlobeUiCopy = {
  selectorLabel: "Language & currency",
  dialogLabel: "Select language and currency",
  heading: "Language & Currency",
  reset: "Reset currency",
  placeholder: "Search language, country, or currency...",
  empty: "No matching language or currency found.",
  primaryHeading: "Site Languages",
  worldHeading: "Additional Currencies",
};
const AR_GLOBE: GlobeUiCopy = {
  selectorLabel: "اللغة والعملة",
  dialogLabel: "اختر اللغة والعملة",
  heading: "اللغة والعملة",
  reset: "إعادة ضبط العملة",
  placeholder: "ابحث عن لغة أو دولة أو عملة...",
  empty: "لم يتم العثور على لغة أو عملة مطابقة.",
  primaryHeading: "لغات الموقع",
  worldHeading: "عملات إضافية",
};

const EN_DAILY: DailyUiCopy = {
  title: "Daily Challenge",
  defaultPlayer: "Player 1",
  points: "Points",
  streak: "Streak",
  daySuffix: "d",
  enterResult: "Enter result",
  submitLabel: (left) => `Submit (${left} left)`,
  solvedPrefix: (explanation) => `Solved! ${explanation}`,
  lostPrefix: (explanation) => `Try again tomorrow! ${explanation}`,
  player: "Player",
  addPlayer: "Add player",
  questionOfDay: "Riddle of the Day",
  hideAnswer: "Hide Answer",
  revealAnswer: "Reveal Answer",
  leaderboard: "Leaderboard",
  ptsUnit: "pts",
  pctPrompt: (pct, base) => `What is ${pct}% of ${base}?`,
  riddles: [
    { q: "What has hands but can't clap?", a: "A clock." },
    { q: "I am an odd number. Take away a letter and I become even. What number am I?", a: "Seven." },
    { q: "What single-digit number has no value when multiplied by anything?", a: "Zero." },
  ],
};
const AR_DAILY: DailyUiCopy = {
  title: "التحدي اليومي",
  defaultPlayer: "لاعب ١",
  points: "النقاط",
  streak: "السلسلة",
  daySuffix: " يوم",
  enterResult: "أدخل الناتج",
  submitLabel: (left) => `إرسال (${left} متبقية)`,
  solvedPrefix: (explanation) => `أحسنت! ${explanation}`,
  lostPrefix: (explanation) => `حاول غداً! ${explanation}`,
  player: "اللاعب",
  addPlayer: "إضافة لاعب",
  questionOfDay: "لغز اليوم",
  hideAnswer: "إخفاء الإجابة",
  revealAnswer: "إظهار الإجابة",
  leaderboard: "لوحة المتصدرين",
  ptsUnit: "نقطة",
  pctPrompt: (pct, base) => `كم يساوي ${pct}% من ${base}؟`,
  riddles: [
    { q: "له عقارب لكنه لا يلسع ولا يصفّق، ما هو؟", a: "الساعة." },
    { q: "ما هو العدد الذي إذا ضُرب في أي عدد أعطى نفسه دائماً؟", a: "الصفر." },
    { q: "ثلاثة أعداد متتالية حاصل جمعها 6، ما هي؟", a: "1 و 2 و 3." },
  ],
};

const IT_FAV: FavoriteUiCopy = { add: "Aggiungi ai preferiti", added: "Nei preferiti" };

const IT_GLOBE: GlobeUiCopy = {
  selectorLabel: "Lingua e valuta",
  dialogLabel: "Seleziona lingua e valuta",
  heading: "Lingua e valuta",
  reset: "Ripristina valuta",
  placeholder: "Cerca lingua, paese o valuta...",
  empty: "Nessuna lingua o valuta corrispondente trovata.",
  primaryHeading: "Lingue del sito",
  worldHeading: "Valute aggiuntive",
};

const IT_DAILY: DailyUiCopy = {
  title: "Sfida del giorno",
  defaultPlayer: "Giocatore 1",
  points: "Punti",
  streak: "Serie",
  daySuffix: "g",
  enterResult: "Inserisci il risultato",
  submitLabel: (left) => `Invia (${left} rimasti)`,
  solvedPrefix: (explanation) => `Risolto! ${explanation}`,
  lostPrefix: (explanation) => `Riprova domani! ${explanation}`,
  player: "Giocatore",
  addPlayer: "Aggiungi giocatore",
  questionOfDay: "Indovinello del giorno",
  hideAnswer: "Nascondi risposta",
  revealAnswer: "Mostra risposta",
  leaderboard: "Classifica",
  ptsUnit: "pt",
  pctPrompt: (pct, base) => `Quanto fa il ${pct}% di ${base}?`,
  riddles: [
    { q: "Ha le lancette ma non può battere le mani. Che cos'è?", a: "Un orologio." },
    { q: "Quale numero di una sola cifra non cambia valore moltiplicato per qualsiasi altro?", a: "Zero." },
    { q: "Quali tre numeri consecutivi hanno somma uguale a 6?", a: "1, 2 e 3." },
  ],
};

function fillLocales<T>(en: T, ar: T, it: T): Record<LocaleCode, T> {
  const out = {} as Record<LocaleCode, T>;
  for (const code of LOCALE_CODES) {
    out[code] = code === "ar" ? ar : code === "it" ? it : en;
  }
  return out;
}

export const FAVORITE_UI: Record<LocaleCode, FavoriteUiCopy> = fillLocales(EN_FAV, AR_FAV, IT_FAV);
export const GLOBE_UI: Record<LocaleCode, GlobeUiCopy> = fillLocales(EN_GLOBE, AR_GLOBE, IT_GLOBE);
export const DAILY_UI: Record<LocaleCode, DailyUiCopy> = fillLocales(EN_DAILY, AR_DAILY, IT_DAILY);
