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

const BN_FAV: FavoriteUiCopy = { add: "প্রিয়তে যোগ করুন", added: "প্রিয়তে সংরক্ষিত" };

const BN_GLOBE: GlobeUiCopy = {
  selectorLabel: "ভাষা ও মুদ্রা",
  dialogLabel: "ভাষা ও মুদ্রা নির্বাচন করুন",
  heading: "ভাষা ও মুদ্রা",
  reset: "মুদ্রা রিসেট করুন",
  placeholder: "ভাষা, দেশ বা মুদ্রা খুঁজুন...",
  empty: "কোনো মিল পাওয়া যায়নি।",
  primaryHeading: "সাইটের ভাষাসমূহ",
  worldHeading: "অতিরিক্ত মুদ্রাসমূহ",
};

const BN_DAILY: DailyUiCopy = {
  title: "দৈনিক চ্যালেঞ্জ",
  defaultPlayer: "খেলোয়াড় ১",
  points: "পয়েন্ট",
  streak: "ধারা",
  daySuffix: " দিন",
  enterResult: "ফলাফল লিখুন",
  submitLabel: (left) => `জমা দিন (${left}টি বাকি)`,
  solvedPrefix: (explanation) => `সমাধান হয়েছে! ${explanation}`,
  lostPrefix: (explanation) => `আগামীকাল আবার চেষ্টা করুন! ${explanation}`,
  player: "খেলোয়াড়",
  addPlayer: "খেলোয়াড় যোগ করুন",
  questionOfDay: "আজকের ধাঁধা",
  hideAnswer: "উত্তর লুকান",
  revealAnswer: "উত্তর দেখুন",
  leaderboard: "লিডারবোর্ড",
  ptsUnit: "পয়েন্ট",
  pctPrompt: (pct, base) => `${base}-এর ${pct}% কত?`,
  riddles: [
    { q: "কার হাত আছে কিন্তু তালি দিতে পারে না?", a: "ঘড়ি।" },
    { q: "কোন একক অঙ্কের সংখ্যা অন্য যেকোনো সংখ্যা দিয়ে গুণ করলে ফলাফল সবসময় শূন্য হয়?", a: "শূন্য (0)।" },
    { q: "কোন তিনটি ক্রমিক সংখ্যার যোগফল 6?", a: "1, 2 এবং 3।" },
  ],
};

const ID_FAV: FavoriteUiCopy = { add: "Tambah ke Favorit", added: "Di Favorit" };

const ID_GLOBE: GlobeUiCopy = {
  selectorLabel: "Bahasa & mata uang",
  dialogLabel: "Pilih bahasa dan mata uang",
  heading: "Bahasa & Mata Uang",
  reset: "Atur ulang mata uang",
  placeholder: "Cari bahasa, negara, atau mata uang...",
  empty: "Tidak ada bahasa atau mata uang yang cocok.",
  primaryHeading: "Bahasa Situs",
  worldHeading: "Mata Uang Tambahan",
};

const ID_DAILY: DailyUiCopy = {
  title: "Tantangan Harian",
  defaultPlayer: "Pemain 1",
  points: "Poin",
  streak: "Beruntun",
  daySuffix: "h",
  enterResult: "Masukkan hasil",
  submitLabel: (left) => `Kirim (${left} tersisa)`,
  solvedPrefix: (explanation) => `Terpecahkan! ${explanation}`,
  lostPrefix: (explanation) => `Coba lagi besok! ${explanation}`,
  player: "Pemain",
  addPlayer: "Tambah pemain",
  questionOfDay: "Teka-teki Hari Ini",
  hideAnswer: "Sembunyikan Jawaban",
  revealAnswer: "Tampilkan Jawaban",
  leaderboard: "Papan Peringkat",
  ptsUnit: "poin",
  pctPrompt: (pct, base) => `Berapa ${pct}% dari ${base}?`,
  riddles: [
    { q: "Punya jarum tapi tidak bisa menjahit atau bertepuk tangan. Benda apakah itu?", a: "Jam." },
    { q: "Angka satu digit mana yang selalu menghasilkan nol jika dikalikan angka apa pun?", a: "Nol (0)." },
    { q: "Tiga bilangan bulat berurutan mana yang jumlahnya sama dengan 6?", a: "1, 2, dan 3." },
  ],
};

const UR_FAV: FavoriteUiCopy = { add: "پسندیدہ میں شامل کریں", added: "پسندیدہ میں محفوظ" };

const UR_GLOBE: GlobeUiCopy = {
  selectorLabel: "زبان اور کرنسی",
  dialogLabel: "زبان اور کرنسی منتخب کریں",
  heading: "زبان اور کرنسی",
  reset: "کرنسی ری سیٹ کریں",
  placeholder: "زبان، ملک یا کرنسی تلاش کریں...",
  empty: "کوئی مماثل زبان یا کرنسی نہیں ملی۔",
  primaryHeading: "ویب سائٹ کی زبانیں",
  worldHeading: "اضافی کرنسیاں",
};

const UR_DAILY: DailyUiCopy = {
  title: "روزانہ چیلنج",
  defaultPlayer: "کھلاڑی 1",
  points: "پوائنٹس",
  streak: "تسلسل",
  daySuffix: " دن",
  enterResult: "نتیجہ درج کریں",
  submitLabel: (left) => `جمع کروائیں (${left} باقی)`,
  solvedPrefix: (explanation) => `شاباش! حل ہو گیا: ${explanation}`,
  lostPrefix: (explanation) => `کل دوبارہ کوشش کریں! ${explanation}`,
  player: "کھلاڑی",
  addPlayer: "کھلاڑی شامل کریں",
  questionOfDay: "آج کی پہیلی",
  hideAnswer: "جواب چھپائیں",
  revealAnswer: "جواب دکھائیں",
  leaderboard: "لیڈر بورڈ",
  ptsUnit: "پوائنٹس",
  pctPrompt: (pct, base) => `${base} کا ${pct}% کتنا ہوتا ہے؟`,
  riddles: [
    { q: "کس کے ہاتھ ہیں مگر وہ تالی نہیں بجا سکتا؟", a: "گھڑی۔" },
    { q: "وہ کون سا ایک ہندسے والا عدد ہے جسے کسی بھی عدد سے ضرب دیں تو جواب ہمیشہ صفر آتا ہے؟", a: "صفر (0)۔" },
    { q: "کون سے تین مسلسل اعداد کا مجموعہ 6 ہے؟", a: "1، 2 اور 3۔" },
  ],
};

const RU_FAV: FavoriteUiCopy = { add: "В избранное", added: "В избранном" };

const RU_GLOBE: GlobeUiCopy = {
  selectorLabel: "Язык и валюта",
  dialogLabel: "Выберите язык и валюту",
  heading: "Язык и валюта",
  reset: "Сбросить валюту",
  placeholder: "Поиск языка, страны или валюты...",
  empty: "Подходящий язык или валюта не найдены.",
  primaryHeading: "Языки сайта",
  worldHeading: "Дополнительные валюты",
};

const RU_DAILY: DailyUiCopy = {
  title: "Ежедневный вызов",
  defaultPlayer: "Игрок 1",
  points: "Очки",
  streak: "Серия",
  daySuffix: " дн.",
  enterResult: "Введите результат",
  submitLabel: (left) => `Отправить (осталось ${left})`,
  solvedPrefix: (explanation) => `Решено! ${explanation}`,
  lostPrefix: (explanation) => `Попробуйте завтра! ${explanation}`,
  player: "Игрок",
  addPlayer: "Добавить игрока",
  questionOfDay: "Загадка дня",
  hideAnswer: "Скрыть ответ",
  revealAnswer: "Показать ответ",
  leaderboard: "Таблица лидеров",
  ptsUnit: "очк.",
  pctPrompt: (pct, base) => `Сколько будет ${pct}% от ${base}?`,
  riddles: [
    { q: "Что имеет стрелки, но не умеет хлопать?", a: "Часы." },
    { q: "Какое однозначное число при умножении на любое другое всегда даёт само себя?", a: "Ноль (0)." },
    { q: "Какие три последовательных числа в сумме дают 6?", a: "1, 2 и 3." },
  ],
};

function fillLocales<T>(en: T, ar: T, it: T, bn: T, id: T, ur: T, ru: T): Record<LocaleCode, T> {
  const out = {} as Record<LocaleCode, T>;
  for (const code of LOCALE_CODES) {
    out[code] =
      code === "ar"
        ? ar
        : code === "it"
          ? it
          : code === "bn"
            ? bn
            : code === "id"
              ? id
              : code === "ur"
                ? ur
                : code === "ru"
                  ? ru
                  : en;
  }
  return out;
}

export const FAVORITE_UI: Record<LocaleCode, FavoriteUiCopy> = fillLocales(EN_FAV, AR_FAV, IT_FAV, BN_FAV, ID_FAV, UR_FAV, RU_FAV);
export const GLOBE_UI: Record<LocaleCode, GlobeUiCopy> = fillLocales(EN_GLOBE, AR_GLOBE, IT_GLOBE, BN_GLOBE, ID_GLOBE, UR_GLOBE, RU_GLOBE);
export const DAILY_UI: Record<LocaleCode, DailyUiCopy> = fillLocales(EN_DAILY, AR_DAILY, IT_DAILY, BN_DAILY, ID_DAILY, UR_DAILY, RU_DAILY);
