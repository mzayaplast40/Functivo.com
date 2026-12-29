import type { CategoryId } from "@/lib/calc-suites/types";

export const LOCALE_CODES = [
  "en",
  "ar",
  "es",
  "fr",
  "de",
  "pt",
  "tr",
  "zh",
  "ru",
  "hi",
  "ja",
  "ko",
  "it",
  "bn",
  "id",
  "ur",
] as const;

export type LocaleCode = (typeof LOCALE_CODES)[number];

export interface LocaleMeta {
  label: string;
  dir: "ltr" | "rtl";
  intlTag: string;
  defaultCurrency: string;
  cls?: string;
}

export const LOCALES: Record<LocaleCode, LocaleMeta> = {
  en: { label: "English", dir: "ltr", intlTag: "en-US", defaultCurrency: "USD" },
  ar: { label: "العربية", dir: "rtl", intlTag: "ar-EG", defaultCurrency: "SAR" },
  es: { label: "Español", dir: "ltr", intlTag: "es-ES", defaultCurrency: "EUR" },
  fr: { label: "Français", dir: "ltr", intlTag: "fr-FR", defaultCurrency: "EUR" },
  de: { label: "Deutsch", dir: "ltr", intlTag: "de-DE", defaultCurrency: "EUR" },
  pt: { label: "Português (BR)", dir: "ltr", intlTag: "pt-BR", defaultCurrency: "BRL" },
  tr: { label: "Türkçe", dir: "ltr", intlTag: "tr-TR", defaultCurrency: "TRY" },
  zh: { label: "中文", dir: "ltr", intlTag: "zh-CN", defaultCurrency: "CNY" },
  ru: { label: "Русский", dir: "ltr", intlTag: "ru-RU", defaultCurrency: "RUB" },
  hi: { label: "हिन्दी", dir: "ltr", intlTag: "hi-IN", defaultCurrency: "INR" },
  ja: { label: "日本語", dir: "ltr", intlTag: "ja-JP", defaultCurrency: "JPY" },
  ko: { label: "한국어", dir: "ltr", intlTag: "ko-KR", defaultCurrency: "KRW" },
  it: { label: "Italiano", dir: "ltr", intlTag: "it-IT", defaultCurrency: "EUR" },
  bn: { label: "বাংলা", dir: "ltr", intlTag: "bn-BD", defaultCurrency: "BDT" },
  id: { label: "Bahasa Indonesia", dir: "ltr", intlTag: "id-ID", defaultCurrency: "IDR" },
  ur: { label: "اردو", dir: "rtl", intlTag: "ur-PK", defaultCurrency: "PKR" },
};

export interface UIDictionary {
  nav: {
    calculators: string;
    puzzles: string;
    games: string;
    saved: string;
    searchButton: string;
  };
  hero: {
    title: string;
    subtitle: string;
  };
  categories: Record<CategoryId | "all", string>;
  workspace: {
    inputs: string;
    liveOutput: string;
    formula: string;
    breakdown: string;
    schedule: string;
    workedExamples: string;
    reset: string;
    copyLink: string;
    copiedToast: string;
    saveSnapshot: string;
    savedToast: string;
    compareTitle: string;
    compareEmpty: string;
    exportCsv: string;
    embedCode: string;
    openStandalone: string;
    disclaimer: string;
  };
  games: {
    title: string;
    subtitle: string;
    score: string;
    moves: string;
    reset: string;
  };
  puzzles: {
    title: string;
    subtitle: string;
    yourAnswer: string;
    check: string;
    correct: string;
    incorrect: string;
    showHint: string;
    hideHint: string;
    showSolution: string;
    hideSolution: string;
  };
  faq: {
    items: { q: string; a: string }[];
  };
  footer: {
    tagline: string;
    about: string;
    privacy: string;
    terms: string;
  };
}

const EN_DICT: UIDictionary = {
  nav: {
    calculators: "Calculators",
    puzzles: "Puzzles",
    games: "Games",
    saved: "Saved",
    searchButton: "Search",
  },
  hero: {
    title: "Precision Calculators, Logic Puzzles & Interactive Math Games",
    subtitle:
      "Fast, private, browser-based calculators for finance, health, science, currency, engineering, and more — paired with classic puzzles and interactive games in 16 languages.",
  },
  categories: {
    all: "All Categories",
    finance: "Finance",
    ecommerce: "E-Commerce",
    energy: "Energy",
    publishing: "Publishing",
    tech: "Tech & Dev",
    education: "Education",
    practical: "Practical",
    currency: "Currency",
    travel: "Travel",
    scientific: "Scientific",
    construction: "Construction",
    health: "Health & Fitness",
    datetime: "Date & Time",
    trending: "Trending",
  },
  workspace: {
    inputs: "Inputs",
    liveOutput: "Live Results",
    formula: "Formula",
    breakdown: "Breakdown",
    schedule: "Schedule",
    workedExamples: "Worked Examples",
    reset: "Reset",
    copyLink: "Copy Link",
    copiedToast: "Link copied to clipboard",
    saveSnapshot: "Save Snapshot",
    savedToast: "Saved to comparison board",
    compareTitle: "Saved Comparisons",
    compareEmpty: "No saved snapshots yet. Open any calculator and click Save Snapshot to compare results side by side.",
    exportCsv: "Export CSV",
    embedCode: "Embed",
    openStandalone: "Open Full Page",
    disclaimer: "Calculations run locally in your browser for informational purposes only and do not constitute financial, medical, or legal advice.",
  },
  games: {
    title: "Arcade & Math Games",
    subtitle: "Interactive logic, strategy, sports, and curriculum-aligned math games right in your browser.",
    score: "Score",
    moves: "Moves",
    reset: "Reset",
  },
  puzzles: {
    title: "Math & Logic Puzzles",
    subtitle: "Challenge yourself with classic math riddles, hints, worked solutions, and timed solves.",
    yourAnswer: "Your answer",
    check: "Check",
    correct: "Correct!",
    incorrect: "Not quite — try again or view the hint.",
    showHint: "Show Hint",
    hideHint: "Hide Hint",
    showSolution: "Show Solution",
    hideSolution: "Hide Solution",
  },
  faq: {
    items: [
      {
        q: "Are my calculations sent to a server?",
        a: "No. All calculator formulas, saved snapshots, favorites, and puzzle progress run locally in your browser using client-side storage.",
      },
      {
        q: "Can I use Functivo in multiple languages and currencies?",
        a: "Yes. Use the globe selector in the top bar to switch between 16 languages and world currencies at any time.",
      },
      {
        q: "Is Functivo free to use?",
        a: "Yes. Every calculator, worked example, puzzle, and interactive game is completely free with no account required.",
      },
    ],
  },
  footer: {
    tagline: "Precision calculators, visual puzzles, and interactive math games running fast and privately in your browser.",
    about: "About",
    privacy: "Privacy",
    terms: "Terms",
  },
};

const AR_DICT: UIDictionary = {
  nav: {
    calculators: "الحاسبات",
    puzzles: "الألغاز",
    games: "الألعاب",
    saved: "المحفوظات",
    searchButton: "بحث",
  },
  hero: {
    title: "حاسبات دقيقة، ألغاز منطقية، وألعاب رياضيات تفاعلية",
    subtitle:
      "أدوات حساب سريعة وخاصة تعمل مباشرة في متصفحك للمال والصحة والعلوم والعملات والهندسة وغيرها — إلى جانب ألغاز كلاسيكية وألعاب تفاعلية بـ 16 لغة.",
  },
  categories: {
    all: "جميع الفئات",
    finance: "المال والتمويل",
    ecommerce: "التجارة الإلكترونية",
    energy: "الطاقة",
    publishing: "النشر والطباعة",
    tech: "التقنية والبرمجة",
    education: "التعليم",
    practical: "حاسبات عملية",
    currency: "العملات",
    travel: "السفر",
    scientific: "علمية وهندسية",
    construction: "البناء والمواد",
    health: "الصحة واللياقة",
    datetime: "التاريخ والوقت",
    trending: "الأكثر طلباً",
  },
  workspace: {
    inputs: "المدخلات",
    liveOutput: "النتائج الفورية",
    formula: "المعادلة",
    breakdown: "التوزيع التفصيلي",
    schedule: "الجدول",
    workedExamples: "أمثلة محلولة",
    reset: "إعادة ضبط",
    copyLink: "نسخ الرابط",
    copiedToast: "تم نسخ الرابط إلى الحافظة",
    saveSnapshot: "حفظ للمقارنة",
    savedToast: "تم حفظ النتيجة في المحفوظات",
    compareTitle: "المقارنات المحفوظة",
    compareEmpty: "لا توجد نتائج محفوظة بعد. افتح أي حاسبة واضغط حفظ للمقارنة لمتابعة النتائج جنباً إلى جنب.",
    exportCsv: "تصدير CSV",
    embedCode: "تضمين",
    openStandalone: "فتح في صفحة مستقلة",
    disclaimer: "تُنفَّذ جميع العمليات الحسابية محلياً داخل متصفحك لأغراض إرشادية فقط ولا تُعد استشارة مالية أو طبية أو قانونية.",
  },
  games: {
    title: "ألعاب الأركيد والرياضيات",
    subtitle: "ألعاب منطق واستراتيجية ورياضة ورياضيات تفاعلية تعمل مباشرة داخل متصفحك.",
    score: "النقاط",
    moves: "الحركات",
    reset: "إعادة",
  },
  puzzles: {
    title: "ألغاز الرياضيات والمنطق",
    subtitle: "اختبر ذكاءك بألغاز رياضية كلاسيكية مع تلميحات وحلول مشروحة وتحديات موقّتة.",
    yourAnswer: "إجابتك",
    check: "تحقق",
    correct: "إجابة صحيحة!",
    incorrect: "ليست دقيقة — حاول مرة أخرى أو اعرض التلميح.",
    showHint: "إظهار التلميح",
    hideHint: "إخفاء التلميح",
    showSolution: "إظهار الحل",
    hideSolution: "إخفاء الحل",
  },
  faq: {
    items: [
      {
        q: "هل تُرسل بياناتي أو حساباتي إلى خادم خارجي؟",
        a: "لا. جميع الحاسبات والمحفوظات والمفضلة وتقدم الألغاز تُنفَّذ وتُحفظ محلياً داخل متصفحك فقط.",
      },
      {
        q: "هل يمكنني تغيير اللغة والعملة؟",
        a: "نعم. استخدم أيقونة الكرة الأرضية في الشريط العلوي للتبديل بين 16 لغة وعملات العالم في أي وقت.",
      },
      {
        q: "هل المنصة مجانية؟",
        a: "نعم، جميع الحاسبات والأمثلة والألغاز والألعاب مجانية بالكامل دون الحاجة إلى إنشاء حساب.",
      },
    ],
  },
  footer: {
    tagline: "حاسبات دقيقة وألغاز بصرية وألعاب رياضيات تفاعلية تعمل بسرعة وخصوصية كاملة داخل متصفحك.",
    about: "حول المنصة",
    privacy: "الخصوصية",
    terms: "الشروط",
  },
};

function makeDict(overrides: {
  nav?: Partial<UIDictionary["nav"]>;
  hero?: Partial<UIDictionary["hero"]>;
  categories?: Partial<UIDictionary["categories"]>;
  games?: Partial<UIDictionary["games"]>;
  puzzles?: Partial<UIDictionary["puzzles"]>;
  footer?: Partial<UIDictionary["footer"]>;
  workspace?: Partial<UIDictionary["workspace"]>;
}): UIDictionary {
  return {
    nav: { ...EN_DICT.nav, ...overrides.nav },
    hero: { ...EN_DICT.hero, ...overrides.hero },
    categories: { ...EN_DICT.categories, ...overrides.categories },
    workspace: { ...EN_DICT.workspace, ...overrides.workspace },
    games: { ...EN_DICT.games, ...overrides.games },
    puzzles: { ...EN_DICT.puzzles, ...overrides.puzzles },
    faq: EN_DICT.faq,
    footer: { ...EN_DICT.footer, ...overrides.footer },
  };
}

export const TRANSLATIONS: Record<LocaleCode, UIDictionary> = {
  en: EN_DICT,
  ar: AR_DICT,
  es: makeDict({
    nav: { calculators: "Calculadoras", puzzles: "Puzles", games: "Juegos", saved: "Guardados", searchButton: "Buscar" },
    games: { title: "Juegos y Matemáticas", subtitle: "Juegos interactivos de lógica, estrategia y matemáticas en tu navegador.", score: "Puntos", moves: "Mov.", reset: "Reiniciar" },
    puzzles: { title: "Puzles de Lógica", subtitle: "Acertijos matemáticos clásicos con pistas y soluciones.", yourAnswer: "Tu respuesta", check: "Comprobar", correct: "¡Correcto!", incorrect: "Intenta de nuevo.", showHint: "Pista", hideHint: "Ocultar pista", showSolution: "Solución", hideSolution: "Ocultar solución" },
    footer: { about: "Acerca de", privacy: "Privacidad", terms: "Términos" },
  }),
  fr: makeDict({
    nav: { calculators: "Calculatrices", puzzles: "Énigmes", games: "Jeux", saved: "Enregistrés", searchButton: "Rechercher" },
    games: { title: "Jeux & Maths", subtitle: "Jeux interactifs de logique, stratégie et mathématiques.", score: "Score", moves: "Coups", reset: "Réinitialiser" },
    puzzles: { title: "Énigmes Mathématiques", subtitle: "Défis logiques classiques avec indices et solutions.", yourAnswer: "Votre réponse", check: "Vérifier", correct: "Correct !", incorrect: "Essayez encore.", showHint: "Indice", hideHint: "Masquer l'indice", showSolution: "Solution", hideSolution: "Masquer la solution" },
    footer: { about: "À propos", privacy: "Confidentialité", terms: "Conditions" },
  }),
  de: makeDict({
    nav: { calculators: "Rechner", puzzles: "Rätsel", games: "Spiele", saved: "Gespeichert", searchButton: "Suchen" },
    games: { title: "Spiele & Mathe", subtitle: "Interaktive Logik-, Strategie- und Mathespiele im Browser.", score: "Punkte", moves: "Züge", reset: "Zurücksetzen" },
    puzzles: { title: "Mathe- & Logikrätsel", subtitle: "Klassische Knobeleien mit Hinweisen und Lösungen.", yourAnswer: "Deine Antwort", check: "Prüfen", correct: "Richtig!", incorrect: "Nochmal versuchen.", showHint: "Hinweis", hideHint: "Hinweis ausblenden", showSolution: "Lösung", hideSolution: "Lösung ausblenden" },
    footer: { about: "Über uns", privacy: "Datenschutz", terms: "Nutzungsbedingungen" },
  }),
  pt: makeDict({
    nav: { calculators: "Calculadoras", puzzles: "Desafios", games: "Jogos", saved: "Salvos", searchButton: "Buscar" },
    games: { title: "Jogos e Matemática", subtitle: "Jogos interativos de lógica, estratégia e matemática.", score: "Pontos", moves: "Jogadas", reset: "Reiniciar" },
    puzzles: { title: "Desafios Matemáticos", subtitle: "Enigmas clássicos com dicas e soluções passo a passo.", yourAnswer: "Sua resposta", check: "Verificar", correct: "Correto!", incorrect: "Tente novamente.", showHint: "Dica", hideHint: "Ocultar dica", showSolution: "Solução", hideSolution: "Ocultar solução" },
    footer: { about: "Sobre", privacy: "Privacidade", terms: "Termos" },
  }),
  tr: makeDict({
    nav: { calculators: "Hesaplayıcılar", puzzles: "Bulmacalar", games: "Oyunlar", saved: "Kaydedilenler", searchButton: "Ara" },
    games: { title: "Oyunlar ve Matematik", subtitle: "Tarayıcıda etkileşimli mantık, strateji ve matematik oyunları.", score: "Skor", moves: "Hamle", reset: "Sıfırla" },
    puzzles: { title: "Matematik Bulmacaları", subtitle: "İpuçlu ve çözümlü klasik mantık bulmacaları.", yourAnswer: "Cevabınız", check: "Kontrol Et", correct: "Doğru!", incorrect: "Tekrar deneyin.", showHint: "İpucu", hideHint: "İpucunu gizle", showSolution: "Çözüm", hideSolution: "Çözümü gizle" },
    footer: { about: "Hakkında", privacy: "Gizlilik", terms: "Koşullar" },
  }),
  zh: makeDict({
    nav: { calculators: "计算器", puzzles: "谜题", games: "游戏", saved: "已保存", searchButton: "搜索" },
    games: { title: "益智与数学游戏", subtitle: "浏览器端互动逻辑、策略与数学游戏。", score: "得分", moves: "步数", reset: "重置" },
    puzzles: { title: "数学与逻辑谜题", subtitle: "经典数学谜题，附提示与详细解析。", yourAnswer: "你的答案", check: "检查", correct: "回答正确！", incorrect: "再试一次。", showHint: "显示提示", hideHint: "隐藏提示", showSolution: "显示解析", hideSolution: "隐藏解析" },
    footer: { about: "关于", privacy: "隐私", terms: "条款" },
  }),
  ru: {
    nav: { calculators: "Калькуляторы", puzzles: "Задачи", games: "Игры", saved: "Сохранённые", searchButton: "Поиск" },
    hero: {
      title: "Точные калькуляторы, логические задачи и интерактивные математические игры",
      subtitle:
        "Быстрые и приватные калькуляторы в браузере для финансов, здоровья, науки, валют, строительства и многого другого — вместе с классическими задачами и играми на 16 языках.",
    },
    categories: {
      all: "Все категории",
      finance: "Финансы",
      ecommerce: "Электронная коммерция",
      energy: "Энергетика",
      publishing: "Издательство",
      tech: "Технологии и разработка",
      education: "Образование",
      practical: "Повседневные",
      currency: "Валюты",
      travel: "Путешествия",
      scientific: "Наука",
      construction: "Строительство",
      health: "Здоровье и фитнес",
      datetime: "Дата и время",
      trending: "Популярное",
    },
    workspace: {
      inputs: "Исходные данные",
      liveOutput: "Мгновенные результаты",
      formula: "Формула",
      breakdown: "Разбивка",
      schedule: "График расчётов",
      workedExamples: "Разобранные примеры",
      reset: "Сбросить",
      copyLink: "Копировать ссылку",
      copiedToast: "Ссылка скопирована в буфер обмена",
      saveSnapshot: "Сохранить для сравнения",
      savedToast: "Сохранено на доске сравнений",
      compareTitle: "Сохранённые сравнения",
      compareEmpty: "Сохранённых снимков пока нет. Откройте любой калькулятор и нажмите «Сохранить для сравнения», чтобы сравнить результаты рядом.",
      exportCsv: "Экспорт CSV",
      embedCode: "Встроить",
      openStandalone: "Открыть полностью",
      disclaimer: "Все расчёты выполняются локально в вашем браузере исключительно в информационных целях и не являются финансовой, медицинской или юридической консультацией.",
    },
    games: { title: "Игры и математика", subtitle: "Интерактивные логические, стратегические, спортивные и учебные математические игры прямо в браузере.", score: "Счёт", moves: "Ходы", reset: "Сброс" },
    puzzles: { title: "Математические и логические задачи", subtitle: "Классические головоломки с подсказками, подробными решениями и режимом на время.", yourAnswer: "Ваш ответ", check: "Проверить", correct: "Верно!", incorrect: "Попробуйте ещё раз или откройте подсказку.", showHint: "Показать подсказку", hideHint: "Скрыть подсказку", showSolution: "Показать решение", hideSolution: "Скрыть решение" },
    faq: {
      items: [
        {
          q: "Отправляются ли мои расчёты на сервер?",
          a: "Нет. Все формулы калькуляторов, сохранённые снимки, избранное и прогресс в задачах работают локально в вашем браузере.",
        },
        {
          q: "Можно ли использовать Functivo на разных языках и в разных валютах?",
          a: "Да. Используйте переключатель с глобусом в верхней панели, чтобы в любой момент выбрать любой из 16 языков и мировых валют.",
        },
        {
          q: "Является ли Functivo бесплатным?",
          a: "Да. Все калькуляторы, разобранные примеры, задачи и интерактивные игры полностью бесплатны и не требуют регистрации.",
        },
      ],
    },
    footer: {
      tagline: "Точные калькуляторы, наглядные задачи и интерактивные математические игры — быстро и приватно прямо в вашем браузере.",
      about: "О сайте",
      privacy: "Конфиденциальность",
      terms: "Условия",
    },
  },
  hi: makeDict({
    nav: { calculators: "कैलकुलेटर", puzzles: "पहेलियाँ", games: "खेल", saved: "सहेजे गए", searchButton: "खोजें" },
    games: { title: "खेल और गणित", subtitle: "इंटरैक्टिव तर्क, रणनीति और गणित खेल।", score: "स्कोर", moves: "चालें", reset: "रीसेट" },
    puzzles: { title: "गणित पहेलियाँ", subtitle: "संकेत और समाधान के साथ क्लासिक पहेलियाँ।", yourAnswer: "आपका उत्तर", check: "जाँचें", correct: "सही!", incorrect: "फिर कोशिश करें।", showHint: "संकेत", hideHint: "संकेत छुपाएँ", showSolution: "समाधान", hideSolution: "समाधान छुपाएँ" },
    footer: { about: "परिचय", privacy: "गोपनीयता", terms: "शर्तें" },
  }),
  ja: makeDict({
    nav: { calculators: "計算機", puzzles: "パズル", games: "ゲーム", saved: "保存済み", searchButton: "検索" },
    games: { title: "ゲーム・算数", subtitle: "ブラウザで遊べる論理・戦略・算数ゲーム。", score: "スコア", moves: "手数", reset: "リセット" },
    puzzles: { title: "数学・論理パズル", subtitle: "ヒント・解説付きのクラシックなパズル。", yourAnswer: "回答", check: "確認", correct: "正解！", incorrect: "もう一度試してください。", showHint: "ヒント", hideHint: "ヒントを隠す", showSolution: "解説", hideSolution: "解説を隠す" },
    footer: { about: "概要", privacy: "プライバシー", terms: "利用規約" },
  }),
  ko: makeDict({
    nav: { calculators: "계산기", puzzles: "퍼즐", games: "게임", saved: "저장됨", searchButton: "검색" },
    games: { title: "게임 및 수학", subtitle: "브라우저에서 즐기는 논리·전략·수학 게임.", score: "점수", moves: "이동", reset: "초기화" },
    puzzles: { title: "수학 및 논리 퍼즐", subtitle: "힌트와 풀이가 있는 클래식 퍼즐.", yourAnswer: "정답 입력", check: "확인", correct: "정답!", incorrect: "다시 시도해 보세요.", showHint: "힌트", hideHint: "힌트 숨기기", showSolution: "풀이", hideSolution: "풀이 숨기기" },
    footer: { about: "소개", privacy: "개인정보처리방침", terms: "이용약관" },
  }),
  it: {
    nav: {
      calculators: "Calcolatrici",
      puzzles: "Enigmi",
      games: "Giochi",
      saved: "Salvati",
      searchButton: "Cerca",
    },
    hero: {
      title: "Calcolatrici di precisione, enigmi logici e giochi matematici interattivi",
      subtitle:
        "Strumenti di calcolo rapidi e privati direttamente nel browser per finanza, salute, scienza, valute, ingegneria e molto altro — insieme a enigmi classici e giochi interattivi in 16 lingue.",
    },
    categories: {
      all: "Tutte le categorie",
      finance: "Finanza",
      ecommerce: "E-commerce",
      energy: "Energia",
      publishing: "Editoria",
      tech: "Tecnologia e Sviluppo",
      education: "Istruzione",
      practical: "Uso quotidiano",
      currency: "Valute",
      travel: "Viaggi",
      scientific: "Scientifica",
      construction: "Edilizia",
      health: "Salute e Fitness",
      datetime: "Data e Ora",
      trending: "Di tendenza",
    },
    workspace: {
      inputs: "Parametri",
      liveOutput: "Risultati in tempo reale",
      formula: "Formula",
      breakdown: "Ripartizione",
      schedule: "Tabella",
      workedExamples: "Esempi svolti",
      reset: "Reimposta",
      copyLink: "Copia link",
      copiedToast: "Link copiato negli appunti",
      saveSnapshot: "Salva istantanea",
      savedToast: "Salvato nella bacheca di confronto",
      compareTitle: "Confronti salvati",
      compareEmpty:
        "Nessuna istantanea salvata al momento. Apri una calcolatrice e fai clic su Salva istantanea per confrontare i risultati fianco a fianco.",
      exportCsv: "Esporta CSV",
      embedCode: "Incorpora",
      openStandalone: "Apri pagina completa",
      disclaimer:
        "I calcoli vengono eseguiti localmente nel browser solo a scopo informativo e non costituiscono consulenza finanziaria, medica o legale.",
    },
    games: {
      title: "Giochi arcade e matematici",
      subtitle:
        "Giochi interattivi di logica, strategia, sport e matematica didattica direttamente nel browser.",
      score: "Punteggio",
      moves: "Mosse",
      reset: "Ricomincia",
    },
    puzzles: {
      title: "Enigmi matematici e logici",
      subtitle:
        "Mettiti alla prova con indovinelli matematici classici, suggerimenti, soluzioni spiegate e sfide a tempo.",
      yourAnswer: "La tua risposta",
      check: "Verifica",
      correct: "Esatto!",
      incorrect: "Non esattamente — riprova oppure guarda il suggerimento.",
      showHint: "Mostra suggerimento",
      hideHint: "Nascondi suggerimento",
      showSolution: "Mostra soluzione",
      hideSolution: "Nascondi soluzione",
    },
    faq: {
      items: [
        {
          q: "I miei calcoli vengono inviati a un server?",
          a: "No. Tutte le formule delle calcolatrici, le istantanee salvate, i preferiti e i progressi negli enigmi restano localmente nel tuo browser.",
        },
        {
          q: "Posso usare Functivo in più lingue e valute?",
          a: "Sì. Usa il selettore a globo nella barra in alto per passare in qualsiasi momento tra 16 lingue e valute mondiali.",
        },
        {
          q: "Functivo è gratuito?",
          a: "Sì. Ogni calcolatrice, esempio svolto, enigma e gioco interattivo è completamente gratuito e non richiede registrazione.",
        },
      ],
    },
    footer: {
      tagline:
        "Calcolatrici di precisione, enigmi visivi e giochi matematici interattivi, rapidi e privati nel tuo browser.",
      about: "Chi siamo",
      privacy: "Privacy",
      terms: "Termini",
    },
  },
  bn: {
    nav: {
      calculators: "ক্যালকুলেটর",
      puzzles: "ধাঁধা",
      games: "গেমস",
      saved: "সংরক্ষিত",
      searchButton: "অনুসন্ধান",
    },
    hero: {
      title: "নির্ভুল ক্যালকুলেটর, যুক্তির ধাঁধা ও ইন্টারঅ্যাক্টিভ গণিত গেমস",
      subtitle:
        "অর্থনীতি, স্বাস্থ্য, বিজ্ঞান, মুদ্রা, প্রকৌশল এবং আরও অনেক কিছুর জন্য দ্রুত ও ব্যক্তিগত ব্রাউজার-ভিত্তিক ক্যালকুলেটর — সাথে ১৬টি ভাষায় ক্লাসিক ধাঁধা ও ইন্টারঅ্যাক্টিভ গেমস।",
    },
    categories: {
      all: "সকল বিভাগ",
      finance: "অর্থ ও বিনিয়োগ",
      ecommerce: "ই-কমার্স",
      energy: "জ্বালানি ও শক্তি",
      publishing: "প্রকাশনা ও মুদ্রণ",
      tech: "প্রযুক্তি ও ডেভেলপমেন্ট",
      education: "শিক্ষা",
      practical: "ব্যবহারিক",
      currency: "মুদ্রা",
      travel: "ভ্রমণ",
      scientific: "বৈজ্ঞানিক",
      construction: "নির্মাণ ও উপকরণ",
      health: "স্বাস্থ্য ও ফিটনেস",
      datetime: "তারিখ ও সময়",
      trending: "জনপ্রিয়",
    },
    workspace: {
      inputs: "ইনপুট",
      liveOutput: "তাৎক্ষণিক ফলাফল",
      formula: "সূত্র",
      breakdown: "বিস্তারিত বিভাজন",
      schedule: "সময়সূচি",
      workedExamples: "সমাধানকৃত উদাহরণ",
      reset: "রিসেট",
      copyLink: "লিঙ্ক কপি করুন",
      copiedToast: "লিঙ্ক ক্লিপবোর্ডে কপি হয়েছে",
      saveSnapshot: "তুলনার জন্য সংরক্ষণ করুন",
      savedToast: "তুলনা বোর্ডে সংরক্ষিত হয়েছে",
      compareTitle: "সংরক্ষিত তুলনা",
      compareEmpty:
        "এখনও কোনো স্ন্যাপশট সংরক্ষিত নেই। যেকোনো ক্যালকুলেটর খুলে 'তুলনার জন্য সংরক্ষণ করুন' বাটনে ক্লিক করে পাশাপাশি ফলাফল তুলনা করুন।",
      exportCsv: "CSV এক্সপোর্ট",
      embedCode: "এম্বেড",
      openStandalone: "পূর্ণ পৃষ্ঠায় খুলুন",
      disclaimer:
        "সকল হিসাব কেবল তথ্যমূলক উদ্দেশ্যে আপনার ব্রাউজারে স্থানীয়ভাবে সম্পন্ন হয় এবং এটি আর্থিক, চিকিৎসা বা আইনি পরামর্শ নয়।",
    },
    games: {
      title: "আর্কেড ও গণিত গেমস",
      subtitle:
        "আপনার ব্রাউজারেই যুক্তি, কৌশল, খেলাধুলা এবং পাঠ্যক্রম-অনুযায়ী ইন্টারঅ্যাক্টিভ গণিত গেমস খেলুন।",
      score: "স্কোর",
      moves: "চাল",
      reset: "পুনরায় শুরু",
    },
    puzzles: {
      title: "গণিত ও যুক্তির ধাঁধা",
      subtitle:
        "ইঙ্গিত, সমাধান এবং সময়-নিয়ন্ত্রিত চ্যালেঞ্জসহ ক্লাসিক গণিত ধাঁধায় নিজেকে যাচাই করুন।",
      yourAnswer: "আপনার উত্তর",
      check: "যাচাই করুন",
      correct: "সঠিক উত্তর!",
      incorrect: "সঠিক হয়নি — আবার চেষ্টা করুন অথবা ইঙ্গিত দেখুন।",
      showHint: "ইঙ্গিত দেখুন",
      hideHint: "ইঙ্গিত লুকান",
      showSolution: "সমাধান দেখুন",
      hideSolution: "সমাধান লুকান",
    },
    faq: {
      items: [
        {
          q: "আমার হিসাব কি কোনো সার্ভারে পাঠানো হয়?",
          a: "না। সকল ক্যালকুলেটর সূত্র, সংরক্ষিত স্ন্যাপশট, প্রিয় তালিকা এবং ধাঁধার অগ্রগতি আপনার ব্রাউজারের লোকাল স্টোরেজে সংরক্ষিত থাকে।",
        },
        {
          q: "আমি কি একাধিক ভাষা ও মুদ্রায় Functivo ব্যবহার করতে পারব?",
          a: "হ্যাঁ। উপরের বারের ভাষা নির্বাচক বাটন ব্যবহার করে যেকোনো সময় ১৬টি ভাষা এবং বিশ্বের বিভিন্ন মুদ্রার মধ্যে পরিবর্তন করতে পারেন।",
        },
        {
          q: "Functivo কি সম্পূর্ণ বিনামূল্যে?",
          a: "হ্যাঁ। প্রতিটি ক্যালকুলেটর, সমাধানকৃত উদাহরণ, ধাঁধা এবং ইন্টারঅ্যাক্টিভ গেম অ্যাকাউন্ট ছাড়াই সম্পূর্ণ বিনামূল্যে ব্যবহার করা যায়।",
        },
      ],
    },
    footer: {
      tagline:
        "দ্রুত ও ব্যক্তিগতভাবে আপনার ব্রাউজারে চলমান নির্ভুল ক্যালকুলেটর, দৃশ্যমান ধাঁধা এবং ইন্টারঅ্যাক্টিভ গণিত গেমস।",
      about: "আমাদের সম্পর্কে",
      privacy: "গোপনীয়তা",
      terms: "শর্তাবলি",
    },
  },
  id: {
    nav: {
      calculators: "Kalkulator",
      puzzles: "Teka-teki",
      games: "Permainan",
      saved: "Tersimpan",
      searchButton: "Cari",
    },
    hero: {
      title: "Kalkulator Presisi, Teka-teki Logika & Permainan Matematika Interaktif",
      subtitle:
        "Kalkulator cepat dan privat berbasis peramban untuk keuangan, kesehatan, sains, mata uang, teknik, dan lainnya — dilengkapi teka-teki klasik dan permainan interaktif dalam 16 bahasa.",
    },
    categories: {
      all: "Semua Kategori",
      finance: "Keuangan & Investasi",
      ecommerce: "E-Commerce",
      energy: "Energi & Listrik",
      publishing: "Penerbitan & Cetak",
      tech: "Teknologi & Pengembangan",
      education: "Pendidikan",
      practical: "Praktis",
      currency: "Mata Uang",
      travel: "Perjalanan",
      scientific: "Ilmiah",
      construction: "Konstruksi & Material",
      health: "Kesehatan & Kebugaran",
      datetime: "Tanggal & Waktu",
      trending: "Populer",
    },
    workspace: {
      inputs: "Input",
      liveOutput: "Hasil Langsung",
      formula: "Rumus",
      breakdown: "Rincian Lengkap",
      schedule: "Jadwal",
      workedExamples: "Contoh Perhitungan",
      reset: "Atur Ulang",
      copyLink: "Salin Tautan",
      copiedToast: "Tautan disalin ke papan klip",
      saveSnapshot: "Simpan untuk Bandingkan",
      savedToast: "Disimpan ke papan perbandingan",
      compareTitle: "Perbandingan Tersimpan",
      compareEmpty:
        "Belum ada cuplikan tersimpan. Buka kalkulator apa saja lalu klik 'Simpan untuk Bandingkan' untuk membandingkan hasil secara berdampingan.",
      exportCsv: "Ekspor CSV",
      embedCode: "Sematkan",
      openStandalone: "Buka Halaman Penuh",
      disclaimer:
        "Semua perhitungan diproses secara lokal di peramban Anda hanya untuk tujuan informasi dan bukan merupakan nasihat keuangan, medis, atau hukum.",
    },
    games: {
      title: "Permainan Arkade & Matematika",
      subtitle:
        "Mainkan permainan logika, strategi, olahraga, dan matematika interaktif berbasis kurikulum langsung di peramban Anda.",
      score: "Skor",
      moves: "Langkah",
      reset: "Ulangi",
    },
    puzzles: {
      title: "Teka-teki Matematika & Logika",
      subtitle:
        "Uji diri Anda dengan teka-teki matematika klasik lengkap dengan petunjuk, pembahasan, dan tantangan berbatas waktu.",
      yourAnswer: "Jawaban Anda",
      check: "Periksa",
      correct: "Benar!",
      incorrect: "Belum tepat — coba lagi atau lihat petunjuk.",
      showHint: "Tampilkan Petunjuk",
      hideHint: "Sembunyikan Petunjuk",
      showSolution: "Tampilkan Solusi",
      hideSolution: "Sembunyikan Solusi",
    },
    faq: {
      items: [
        {
          q: "Apakah perhitungan saya dikirim ke server?",
          a: "Tidak. Semua rumus kalkulator, cuplikan tersimpan, daftar favorit, dan progres teka-teki disimpan di penyimpanan lokal peramban Anda.",
        },
        {
          q: "Apakah saya bisa memakai Functivo dalam berbagai bahasa dan mata uang?",
          a: "Ya. Gunakan tombol pemilih bahasa di bilah atas untuk beralih antara 16 bahasa dan mata uang dunia kapan saja.",
        },
        {
          q: "Apakah Functivo sepenuhnya gratis?",
          a: "Ya. Setiap kalkulator, contoh perhitungan, teka-teki, dan permainan interaktif dapat digunakan gratis tanpa akun.",
        },
      ],
    },
    footer: {
      tagline:
        "Kalkulator presisi, teka-teki visual, dan permainan matematika interaktif yang berjalan cepat dan privat langsung di peramban Anda.",
      about: "Tentang Kami",
      privacy: "Privasi",
      terms: "Ketentuan",
    },
  },
  ur: {
    nav: {
      calculators: "کیلکولیٹر",
      puzzles: "پہیلیاں",
      games: "گیمز",
      saved: "محفوظ شدہ",
      searchButton: "تلاش",
    },
    hero: {
      title: "درست کیلکولیٹر، منطقی پہیلیاں اور انٹرایکٹو ریاضی کے گیمز",
      subtitle:
        "مالیات، صحت، سائنس، کرنسی، انجینئرنگ اور بہت سے شعبوں کے لیے تیز اور محفوظ براؤزر پر مبنی کیلکولیٹر — 16 زبانوں میں کلاسک پہیلیوں اور انٹرایکٹو گیمز کے ساتھ۔",
    },
    categories: {
      all: "تمام زمرے",
      finance: "مالیات اور سرمایہ کاری",
      ecommerce: "ای کامرس",
      energy: "توانائی",
      publishing: "اشاعت اور پرنٹنگ",
      tech: "ٹیکنالوجی اور ڈیولپمنٹ",
      education: "تعلیم",
      practical: "عملی کیلکولیٹر",
      currency: "کرنسی",
      travel: "سفر",
      scientific: "سائنسی اور انجینئرنگ",
      construction: "تعمیرات اور مواد",
      health: "صحت اور فٹنس",
      datetime: "تاریخ اور وقت",
      trending: "مقبول ترین",
    },
    workspace: {
      inputs: "ان پٹ",
      liveOutput: "فوری نتائج",
      formula: "فارمولا",
      breakdown: "تفصیلی تقسیم",
      schedule: "جدول",
      workedExamples: "حل شدہ مثالیں",
      reset: "ری سیٹ",
      copyLink: "لنک کاپی کریں",
      copiedToast: "لنک کلپ بورڈ پر کاپی ہو گیا",
      saveSnapshot: "موازنہ کے لیے محفوظ کریں",
      savedToast: "نتیجہ محفوظ شدہ فہرست میں شامل ہو گیا",
      compareTitle: "محفوظ شدہ موازنے",
      compareEmpty:
        "ابھی تک کوئی نتیجہ محفوظ نہیں کیا گیا۔ کسی بھی کیلکولیٹر کو کھولیں اور نتائج کا آمنے سامنے موازنہ کرنے کے لیے محفوظ کریں پر کلک کریں۔",
      exportCsv: "CSV برآمد کریں",
      embedCode: "ایمبیڈ",
      openStandalone: "مکمل صفحہ کھولیں",
      disclaimer:
        "تمام حسابات صرف معلوماتی اور تعلیمی مقاصد کے لیے آپ کے براؤزر میں مقامی طور پر انجام پاتے ہیں اور مالی، طبی یا قانونی مشورے کا متبادل نہیں ہیں۔",
    },
    games: {
      title: "آرکیڈ اور ریاضی کے گیمز",
      subtitle:
        "اپنے براؤزر میں براہِ راست منطق، حکمتِ عملی، کھیلوں اور انٹرایکٹو ریاضی کے گیمز کھیلیں۔",
      score: "اسکور",
      moves: "چالیں",
      reset: "دوبارہ شروع کریں",
    },
    puzzles: {
      title: "ریاضی اور منطقی پہیلیاں",
      subtitle:
        "اشاروں، تفصیلی حل اور وقت کے چیلنجز کے ساتھ کلاسک ریاضیاتی پہیلیوں سے اپنی ذہانت آزمائیں۔",
      yourAnswer: "آپ کا جواب",
      check: "جانچیں",
      correct: "درست جواب!",
      incorrect: "درست نہیں — دوبارہ کوشش کریں یا اشارہ دیکھیں۔",
      showHint: "اشارہ دکھائیں",
      hideHint: "اشارہ چھپائیں",
      showSolution: "حل دکھائیں",
      hideSolution: "حل چھپائیں",
    },
    faq: {
      items: [
        {
          q: "کیا میرے حسابات کسی سرور پر بھیجے جاتے ہیں؟",
          a: "نہیں۔ تمام کیلکولیٹر فارمولے، محفوظ شدہ نتائج، پسندیدہ فہرست اور پہیلیوں کی پیشرفت صرف آپ کے براؤزر میں مقامی طور پر محفوظ رہتی ہے۔",
        },
        {
          q: "کیا میں Functivo کو مختلف زبانوں اور کرنسیوں میں استعمال کر سکتا ہوں؟",
          a: "جی ہاں۔ کسی بھی وقت 16 زبانوں اور عالمی کرنسیوں کے درمیان سوئچ کرنے کے لیے اوپری بار میں گلوب آئیکن کا استعمال کریں۔",
        },
        {
          q: "کیا Functivo مکمل طور پر مفت ہے؟",
          a: "جی ہاں۔ تمام کیلکولیٹر، حل شدہ مثالیں، پہیلیاں اور انٹرایکٹو گیمز بغیر کسی اکاؤنٹ کے مکمل طور پر مفت ہیں۔",
        },
      ],
    },
    footer: {
      tagline:
        "درست کیلکولیٹر، بصری پہیلیاں اور انٹرایکٹو ریاضی کے گیمز جو آپ کے براؤزر میں تیزی اور مکمل رازداری کے ساتھ چلتے ہیں۔",
      about: "ہمارے بارے میں",
      privacy: "رازداری",
      terms: "شرائط",
    },
  },
};

export function resolveLocale(raw?: string | null): LocaleCode {
  if (!raw) return "en";
  const normalized = raw.trim().toLowerCase();
  if ((LOCALE_CODES as readonly string[]).includes(normalized)) {
    return normalized as LocaleCode;
  }
  const base = normalized.split("-")[0];
  if ((LOCALE_CODES as readonly string[]).includes(base)) {
    return base as LocaleCode;
  }
  return "en";
}

export function formatLocalizedNumber(
  value: number,
  locale: LocaleCode,
  digits = 2
): string {
  if (!Number.isFinite(value)) return "—";
  const intlTag = LOCALES[locale]?.intlTag || "en-US";
  try {
    return new Intl.NumberFormat(intlTag, {
      minimumFractionDigits: 0,
      maximumFractionDigits: Math.max(0, Math.min(8, digits)),
    }).format(value);
  } catch {
    return value.toFixed(Math.max(0, Math.min(8, digits)));
  }
}

export function formatLocalizedCurrency(
  value: number,
  locale: LocaleCode,
  currencyCode?: string
): string {
  if (!Number.isFinite(value)) return "—";
  const meta = LOCALES[locale] || LOCALES.en;
  const code = (currencyCode || meta.defaultCurrency || "USD").toUpperCase();
  try {
    return new Intl.NumberFormat(meta.intlTag, {
      style: "currency",
      currency: code,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `${formatLocalizedNumber(value, locale, 2)} ${code}`;
  }
}
