import type { LocaleCode } from "@/i18n/translations";

export interface PuzzleUiStrings {
  difficulty: { easy: string; medium: string; hard: string };
  solvedBadge: string;
  challengeMode: string;
  modeStopwatch: string;
  modeCountdown: string;
  stopChallenge: string;
  restartTimer: string;
  timesUp: string;
  solvedInLabel: string;
  bestTimeLabel: string;
  newBestBadge: string;
  shareAchievement: string;
  achievementCopied: string;
  shareMessageWithTime: string;
  shareMessageNoTime: string;
}

export function getPuzzleUiStrings(locale: LocaleCode): PuzzleUiStrings {
  if (locale === "ar") {
    return {
      difficulty: { easy: "سهل", medium: "متوسط", hard: "صعب" },
      solvedBadge: "تم الحل ✓",
      challengeMode: "وضع التحدي",
      modeStopwatch: "مؤقت تصاعدي",
      modeCountdown: "عد تنازلي",
      stopChallenge: "إيقاف التحدي",
      restartTimer: "إعادة المؤقت",
      timesUp: "انتهى الوقت!",
      solvedInLabel: "تم الحل خلال",
      bestTimeLabel: "أفضل وقت",
      newBestBadge: "رقم قياسي جديد!",
      shareAchievement: "مشاركة الإنجاز",
      achievementCopied: "تم نسخ رسالة الإنجاز",
      shareMessageWithTime: "حللت لغز «{title}» على Functivo خلال {time}! {url}",
      shareMessageNoTime: "حللت لغز «{title}» على Functivo! {url}",
    };
  }

  if (locale === "it") {
    return {
      difficulty: { easy: "Facile", medium: "Medio", hard: "Difficile" },
      solvedBadge: "Risolto ✓",
      challengeMode: "Modalità sfida",
      modeStopwatch: "Cronometro",
      modeCountdown: "Conto alla rovescia",
      stopChallenge: "Ferma",
      restartTimer: "Riavvia timer",
      timesUp: "Tempo scaduto!",
      solvedInLabel: "Risolto in",
      bestTimeLabel: "Miglior tempo",
      newBestBadge: "Nuovo record!",
      shareAchievement: "Condividi risultato",
      achievementCopied: "Risultato copiato!",
      shareMessageWithTime: 'Ho risolto "{title}" su Functivo in {time}! {url}',
      shareMessageNoTime: 'Ho risolto "{title}" su Functivo! {url}',
    };
  }

  if (locale === "bn") {
    return {
      difficulty: { easy: "সহজ", medium: "মাঝারি", hard: "কঠিন" },
      solvedBadge: "সমাধান হয়েছে ✓",
      challengeMode: "চ্যালেঞ্জ মোড",
      modeStopwatch: "স্টপওয়াচ",
      modeCountdown: "কাউন্টডাউন",
      stopChallenge: "থামান",
      restartTimer: "টাইমার রিস্টার্ট",
      timesUp: "সময় শেষ!",
      solvedInLabel: "সমাধানের সময়",
      bestTimeLabel: "সেরা সময়",
      newBestBadge: "নতুন রেকর্ড!",
      shareAchievement: "অর্জন শেয়ার করুন",
      achievementCopied: "অর্জনের বার্তা কপি হয়েছে!",
      shareMessageWithTime: 'আমি Functivo-তে "{title}" ধাঁধাটি {time}-এ সমাধান করেছি! {url}',
      shareMessageNoTime: 'আমি Functivo-তে "{title}" ধাঁধাটি সমাধান করেছি! {url}',
    };
  }

  if (locale === "id") {
    return {
      difficulty: { easy: "Mudah", medium: "Sedang", hard: "Sulit" },
      solvedBadge: "Terpecahkan ✓",
      challengeMode: "Mode Tantangan",
      modeStopwatch: "Stopwatch",
      modeCountdown: "Hitung Mundur",
      stopChallenge: "Berhenti",
      restartTimer: "Ulangi Timer",
      timesUp: "Waktu habis!",
      solvedInLabel: "Selesai dalam",
      bestTimeLabel: "Waktu terbaik",
      newBestBadge: "Rekor baru!",
      shareAchievement: "Bagikan Pencapaian",
      achievementCopied: "Pesan pencapaian disalin!",
      shareMessageWithTime: 'Saya berhasil memecahkan "{title}" di Functivo dalam {time}! {url}',
      shareMessageNoTime: 'Saya berhasil memecahkan "{title}" di Functivo! {url}',
    };
  }

  if (locale === "ur") {
    return {
      difficulty: { easy: "آسان", medium: "درمیانہ", hard: "مشکل" },
      solvedBadge: "حل ہو گیا ✓",
      challengeMode: "چیلنج موڈ",
      modeStopwatch: "اسٹاپ واچ",
      modeCountdown: "الٹی گنتی",
      stopChallenge: "روکیں",
      restartTimer: "ٹائمر دوبارہ شروع کریں",
      timesUp: "وقت ختم ہو گیا!",
      solvedInLabel: "حل کرنے کا وقت",
      bestTimeLabel: "بہترین وقت",
      newBestBadge: "نیا ریکارڈ!",
      shareAchievement: "کامیابی شیئر کریں",
      achievementCopied: "کامیابی کا پیغام کاپی ہو گیا!",
      shareMessageWithTime: 'میں نے Functivo پر "{title}" پہیلی {time} میں حل کی! {url}',
      shareMessageNoTime: 'میں نے Functivo پر "{title}" پہیلی حل کی! {url}',
    };
  }

  if (locale === "ru") {
    return {
      difficulty: { easy: "Лёгкий", medium: "Средний", hard: "Сложный" },
      solvedBadge: "Решено ✓",
      challengeMode: "Режим на время",
      modeStopwatch: "Секундомер",
      modeCountdown: "Обратный отсчёт",
      stopChallenge: "Стоп",
      restartTimer: "Сбросить таймер",
      timesUp: "Время вышло!",
      solvedInLabel: "Решено за",
      bestTimeLabel: "Лучшее время",
      newBestBadge: "Новый рекорд!",
      shareAchievement: "Поделиться результатом",
      achievementCopied: "Сообщение скопировано!",
      shareMessageWithTime: 'Я решил(а) задачу «{title}» на Functivo за {time}! {url}',
      shareMessageNoTime: 'Я решил(а) задачу «{title}» на Functivo! {url}',
    };
  }

  return {
    difficulty: { easy: "Easy", medium: "Medium", hard: "Hard" },
    solvedBadge: "Solved ✓",
    challengeMode: "Challenge Mode",
    modeStopwatch: "Stopwatch",
    modeCountdown: "Countdown",
    stopChallenge: "Stop",
    restartTimer: "Restart Timer",
    timesUp: "Time's up!",
    solvedInLabel: "Solved in",
    bestTimeLabel: "Best time",
    newBestBadge: "New best!",
    shareAchievement: "Share Achievement",
    achievementCopied: "Achievement copied!",
    shareMessageWithTime: 'I solved "{title}" on Functivo in {time}! {url}',
    shareMessageNoTime: 'I solved "{title}" on Functivo! {url}',
  };
}
