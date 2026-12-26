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
