import type { LocaleCode } from "./translations";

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

export const GLOBE_UI: Record<LocaleCode, GlobeUiCopy> = {
  en: {
    selectorLabel: "World Language & Currency Selector",
    dialogLabel: "World Languages and Currencies",
    heading: "World Languages · Currency",
    reset: "Reset",
    placeholder: "Search by language, country, or currency (USD, EUR, SAR, EGP, JPY)...",
    empty: "No matching language or currency found.",
    primaryHeading: "Full Site Languages (12)",
    worldHeading: "All World Languages & Currencies",
  },
  ar: {
    selectorLabel: "اختيار لغة العملة العالمية",
    dialogLabel: "لغة العملة العالمية",
    heading: "لغة العملة العالمية",
    reset: "إعادة للافتراضي",
    placeholder: "ابحث باللغة أو الدولة أو رمز العملة (مثل EGP, SAR, USD, EUR)...",
    empty: "لا توجد نتائج مطابقة.",
    primaryHeading: "لغات الموقع الكاملة (12 لغة)",
    worldHeading: "جميع لغات وعملات العالم (لغة العملة)",
  },
  es: {
    selectorLabel: "Selector de idioma y moneda mundial",
    dialogLabel: "Idiomas y monedas del mundo",
    heading: "Idiomas · Moneda mundial",
    reset: "Restablecer",
    placeholder: "Buscar por idioma, país o moneda (USD, EUR, MXN, JPY)...",
    empty: "No se encontraron resultados.",
    primaryHeading: "Idiomas completos del sitio (12)",
    worldHeading: "Todos los idiomas y monedas del mundo",
  },
  fr: {
    selectorLabel: "Sélecteur de langue et devise mondiale",
    dialogLabel: "Langues et devises du monde",
    heading: "Langues · Devise mondiale",
    reset: "Réinitialiser",
    placeholder: "Rechercher par langue, pays ou devise (EUR, USD, MAD, JPY)...",
    empty: "Aucun résultat correspondant.",
    primaryHeading: "Langues complètes du site (12)",
    worldHeading: "Toutes les langues et devises du monde",
  },
  de: {
    selectorLabel: "Welt-Sprach- und Währungsauswahl",
    dialogLabel: "Weltsprachen und Währungen",
    heading: "Weltsprachen · Währung",
    reset: "Zurücksetzen",
    placeholder: "Nach Sprache, Land oder Währung suchen (EUR, USD, CHF, JPY)...",
    empty: "Keine passenden Ergebnisse gefunden.",
    primaryHeading: "Vollständige Seitensprachen (12)",
    worldHeading: "Alle Weltsprachen & Währungen",
  },
  pt: {
    selectorLabel: "Seletor de idioma e moeda global",
    dialogLabel: "Idiomas e moedas do mundo",
    heading: "Idiomas · Moeda global",
    reset: "Redefinir",
    placeholder: "Buscar por idioma, país ou moeda (BRL, USD, EUR, JPY)...",
    empty: "Nenhum resultado correspondente.",
    primaryHeading: "Idiomas completos do site (12)",
    worldHeading: "Todos os idiomas e moedas do mundo",
  },
  "pt-pt": {
    selectorLabel: "Seletor de idioma e moeda mundial",
    dialogLabel: "Idiomas e moedas do mundo",
    heading: "Idiomas · Moeda mundial",
    reset: "Repor",
    placeholder: "Pesquisar por idioma, país ou moeda (EUR, USD, BRL, JPY)...",
    empty: "Nenhum resultado encontrado.",
    primaryHeading: "Idiomas completos do site (12)",
    worldHeading: "Todos os idiomas e moedas do mundo",
  },
  tr: {
    selectorLabel: "Dünya Dil ve Para Birimi Seçici",
    dialogLabel: "Dünya Dilleri ve Para Birimleri",
    heading: "Dünya Dilleri · Para Birimi",
    reset: "Sıfırla",
    placeholder: "Dil, ülke veya para birimi ara (TRY, USD, EUR, JPY)...",
    empty: "Eşleşen sonuç bulunamadı.",
    primaryHeading: "Tam Site Dilleri (12)",
    worldHeading: "Tüm Dünya Dilleri ve Para Birimleri",
  },
  zh: {
    selectorLabel: "全球语言与货币选择器",
    dialogLabel: "全球语言与货币",
    heading: "全球语言 · 货币",
    reset: "重置",
    placeholder: "按语言、国家或货币代码搜索 (CNY, USD, EUR, JPY)...",
    empty: "未找到匹配的语言或货币。",
    primaryHeading: "完整支持语言 (12)",
    worldHeading: "全部世界语言与货币",
  },
  ru: {
    selectorLabel: "Выбор языка и мировой валюты",
    dialogLabel: "Языки и валюты мира",
    heading: "Языки мира · Валюта",
    reset: "Сбросить",
    placeholder: "Поиск по языку, стране или валюте (RUB, USD, EUR, JPY)...",
    empty: "Совпадений не найдено.",
    primaryHeading: "Полные языки сайта (12)",
    worldHeading: "Все языки и валюты мира",
  },
  hi: {
    selectorLabel: "विश्व भाषा और मुद्रा चयनकर्ता",
    dialogLabel: "विश्व की भाषाएँ और मुद्राएँ",
    heading: "विश्व भाषाएँ · मुद्रा",
    reset: "रीसेट करें",
    placeholder: "भाषा, देश या मुद्रा से खोजें (INR, USD, EUR, JPY)...",
    empty: "कोई मेल खाने वाला परिणाम नहीं मिला।",
    primaryHeading: "पूर्ण साइट भाषाएँ (12)",
    worldHeading: "दुनिया की सभी भाषाएँ और मुद्राएँ",
  },
  ja: {
    selectorLabel: "世界の言語・通貨セレクター",
    dialogLabel: "世界の言語と通貨",
    heading: "世界の言語 · 通貨",
    reset: "リセット",
    placeholder: "言語・国・通貨コードで検索 (JPY, USD, EUR)...",
    empty: "一致する結果が見つかりません。",
    primaryHeading: "完全対応言語 (12)",
    worldHeading: "世界のすべての言語と通貨",
  },
};

export interface DailyUiCopy {
  title: string;
  points: string;
  streak: string;
  enterResult: string;
  submitLabel: (left: number) => string;
  solvedPrefix: (explanation: string) => string;
  lostPrefix: (explanation: string) => string;
  player: string;
  addPlayer: string;
  defaultPlayer: string;
  questionOfDay: string;
  revealAnswer: string;
  hideAnswer: string;
  leaderboard: string;
  ptsUnit: string;
  daySuffix: string;
  pctPrompt: (pct: number, base: number) => string;
  riddles: { q: string; a: string }[];
}

export const DAILY_UI: Record<LocaleCode, DailyUiCopy> = {
  en: {
    title: "Daily Math Challenge",
    points: "Points:",
    streak: "Streak:",
    enterResult: "Enter result...",
    submitLabel: (left) => `Submit (${left} left)`,
    solvedPrefix: (exp) => `Solved (+10 pts): ${exp}`,
    lostPrefix: (exp) => `Out of attempts. Answer: ${exp}`,
    player: "Player:",
    addPlayer: "Add player...",
    defaultPlayer: "Player 1",
    questionOfDay: "Question of the Day",
    revealAnswer: "Reveal Answer",
    hideAnswer: "Hide Answer",
    leaderboard: "Device Leaderboard",
    ptsUnit: "pts",
    daySuffix: "d",
    pctPrompt: (pct, base) => `What is ${pct}% of ${base}?`,
    riddles: [
      {
        q: "A bat and a ball cost $1.10 in total. The bat costs $1.00 more than the ball. How many cents does the ball cost?",
        a: "5 cents ($0.05 ball + $1.05 bat = $1.10 total).",
      },
      {
        q: "If 5 machines take 5 minutes to make 5 widgets, how many minutes do 100 machines take to make 100 widgets?",
        a: "5 minutes (each machine works in parallel and takes 5 minutes per widget).",
      },
      {
        q: "In a lake, a patch of lily pads doubles in size every day. If it takes 48 days to cover the whole lake, on what day did it cover half?",
        a: "Day 47 (since doubling on day 48 covers the entire lake).",
      },
      {
        q: "What three-digit lock code matches: all digits differ, tens digit is double the hundreds digit, and units = tens + 1 (hundreds = 2)?",
        a: "245 (hundreds = 2, tens = 4, units = 5).",
      },
    ],
  },
  ar: {
    title: "التحدي الحسابي اليومي",
    points: "النقاط:",
    streak: "السلسلة:",
    enterResult: "اكتب الناتج...",
    submitLabel: (left) => `تحقق (${left} متبقية)`,
    solvedPrefix: (exp) => `ممتاز! أكملت تحدي اليوم (+10 نقاط): ${exp}`,
    lostPrefix: (exp) => `انتهت المحاولات الثلاث. الحل الصحيح: ${exp}`,
    player: "اللاعب:",
    addPlayer: "لاعب جديد...",
    defaultPlayer: "لاعب 1",
    questionOfDay: "سؤال اليوم الذكي",
    revealAnswer: "كشف الإجابة",
    hideAnswer: "إخفاء الإجابة",
    leaderboard: "ترتيب الجهاز المحلي",
    ptsUnit: "نقطة",
    daySuffix: "ي",
    pctPrompt: (pct, base) => `ما قيمة ${pct}% من ${base}؟`,
    riddles: [
      {
        q: "مضرب وكرة تكلفتهما معًا 1.10 دولار، والمضرب أغلى من الكرة بدولار واحد. كم سنتًا تكلفة الكرة؟",
        a: "5 سنتات (الكرة 0.05$ والمضرب 1.05$ والمجموع 1.10$).",
      },
      {
        q: "إذا احتاجت 5 آلات إلى 5 دقائق لصنع 5 قطع، فكم دقيقة تحتاج 100 آلة لصنع 100 قطعة؟",
        a: "5 دقائق (كل آلة تعمل بالتوازي وتصنع قطعة واحدة خلال 5 دقائق).",
      },
      {
        q: "تتضاعف مساحة زنابق الماء في بحيرة كل يوم. إذا غطّت البحيرة بالكامل في اليوم 48، في أي يوم غطّت نصفها؟",
        a: "في اليوم 47 (لأنها تتضاعف في اليوم 48 لتغطي البحيرة كاملة).",
      },
      {
        q: "ما رمز القفل المكوّن من 3 أرقام إذا كان رقم المئات 2، ورقم العشرات ضعف المئات، ورقم الآحاد أكبر من العشرات بواحد؟",
        a: "245 (المئات 2، العشرات 4، والآحاد 5).",
      },
    ],
  },
  es: {
    title: "Desafío matemático diario",
    points: "Puntos:",
    streak: "Racha:",
    enterResult: "Escribe el resultado...",
    submitLabel: (left) => `Enviar (${left} rest.)`,
    solvedPrefix: (exp) => `¡Resuelto! (+10 pts): ${exp}`,
    lostPrefix: (exp) => `Sin intentos. Respuesta: ${exp}`,
    player: "Jugador:",
    addPlayer: "Nuevo jugador...",
    defaultPlayer: "Jugador 1",
    questionOfDay: "Pregunta del día",
    revealAnswer: "Ver respuesta",
    hideAnswer: "Ocultar respuesta",
    leaderboard: "Clasificación local",
    ptsUnit: "pts",
    daySuffix: "d",
    pctPrompt: (pct, base) => `¿Cuánto es el ${pct}% de ${base}?`,
    riddles: [
      {
        q: "Un bate y una pelota cuestan $1.10 en total. El bate cuesta $1.00 más que la pelota. ¿Cuántos centavos cuesta la pelota?",
        a: "5 centavos (pelota $0.05 + bate $1.05 = $1.10).",
      },
      {
        q: "Si 5 máquinas tardan 5 minutos en hacer 5 piezas, ¿cuántos minutos tardan 100 máquinas en hacer 100 piezas?",
        a: "5 minutos (cada máquina trabaja en paralelo y tarda 5 minutos por pieza).",
      },
      {
        q: "En un lago, un grupo de nenúfares duplica su tamaño cada día. Si tarda 48 días en cubrir todo el lago, ¿qué día cubrió la mitad?",
        a: "El día 47 (al duplicarse el día 48 cubre el lago entero).",
      },
      {
        q: "¿Qué código de 3 dígitos cumple: centenas = 2, decenas es el doble de centenas y unidades = decenas + 1?",
        a: "245 (centenas = 2, decenas = 4, unidades = 5).",
      },
    ],
  },
  fr: {
    title: "Défi mathématique du jour",
    points: "Points :",
    streak: "Série :",
    enterResult: "Entrez le résultat...",
    submitLabel: (left) => `Valider (${left} rest.)`,
    solvedPrefix: (exp) => `Résolu (+10 pts) : ${exp}`,
    lostPrefix: (exp) => `Plus d'essais. Réponse : ${exp}`,
    player: "Joueur :",
    addPlayer: "Ajouter joueur...",
    defaultPlayer: "Joueur 1",
    questionOfDay: "Question du jour",
    revealAnswer: "Voir la réponse",
    hideAnswer: "Masquer la réponse",
    leaderboard: "Classement local",
    ptsUnit: "pts",
    daySuffix: "j",
    pctPrompt: (pct, base) => `Combien font ${pct}% de ${base} ?`,
    riddles: [
      {
        q: "Une batte et une balle coûtent 1,10 $ au total. La batte coûte 1,00 $ de plus que la balle. Combien de cents coûte la balle ?",
        a: "5 cents (balle 0,05 $ + batte 1,05 $ = 1,10 $).",
      },
      {
        q: "Si 5 machines mettent 5 minutes à fabriquer 5 pièces, combien de minutes faut-il à 100 machines pour en fabriquer 100 ?",
        a: "5 minutes (chaque machine travaille en parallèle en 5 minutes).",
      },
      {
        q: "Dans un lac, des nénuphars doublent de surface chaque jour. S'ils couvrent tout le lac en 48 jours, quel jour en couvrent-ils la moitié ?",
        a: "Le 47e jour (en doublant le 48e jour ils couvrent tout le lac).",
      },
      {
        q: "Quel code à 3 chiffres vérifie : centaines = 2, dizaines = double des centaines, unités = dizaines + 1 ?",
        a: "245 (centaines = 2, dizaines = 4, unités = 5).",
      },
    ],
  },
  de: {
    title: "Tägliche Mathe-Challenge",
    points: "Punkte:",
    streak: "Serie:",
    enterResult: "Ergebnis eingeben...",
    submitLabel: (left) => `Prüfen (${left} übrig)`,
    solvedPrefix: (exp) => `Gelöst (+10 Pkt.): ${exp}`,
    lostPrefix: (exp) => `Keine Versuche mehr. Antwort: ${exp}`,
    player: "Spieler:",
    addPlayer: "Spieler hinzufügen...",
    defaultPlayer: "Spieler 1",
    questionOfDay: "Frage des Tages",
    revealAnswer: "Antwort zeigen",
    hideAnswer: "Antwort verbergen",
    leaderboard: "Lokale Bestenliste",
    ptsUnit: "Pkt",
    daySuffix: "T",
    pctPrompt: (pct, base) => `Was sind ${pct}% von ${base}?`,
    riddles: [
      {
        q: "Ein Schläger und ein Ball kosten zusammen 1,10 $. Der Schläger kostet 1,00 $ mehr als der Ball. Wie viele Cent kostet der Ball?",
        a: "5 Cent (Ball 0,05 $ + Schläger 1,05 $ = 1,10 $).",
      },
      {
        q: "Wenn 5 Maschinen 5 Minuten für 5 Teile brauchen, wie lange brauchen 100 Maschinen für 100 Teile?",
        a: "5 Minuten (jede Maschine arbeitet parallel und braucht 5 Minuten).",
      },
      {
        q: "Ein Seerosenteppich verdoppelt sich jeden Tag. Wenn der ganze See nach 48 Tagen bedeckt ist, wann war er halb bedeckt?",
        a: "An Tag 47 (durch Verdopplung an Tag 48 ist der See voll bedeckt).",
      },
      {
        q: "Welcher dreistellige Code gilt: Hunderter = 2, Zehner = doppelt so groß, Einer = Zehner + 1?",
        a: "245 (Hunderter = 2, Zehner = 4, Einer = 5).",
      },
    ],
  },
  pt: {
    title: "Desafio matemático diário",
    points: "Pontos:",
    streak: "Sequência:",
    enterResult: "Digite o resultado...",
    submitLabel: (left) => `Enviar (${left} rest.)`,
    solvedPrefix: (exp) => `Resolvido (+10 pts): ${exp}`,
    lostPrefix: (exp) => `Sem tentativas. Resposta: ${exp}`,
    player: "Jogador:",
    addPlayer: "Novo jogador...",
    defaultPlayer: "Jogador 1",
    questionOfDay: "Pergunta do dia",
    revealAnswer: "Revelar resposta",
    hideAnswer: "Ocultar resposta",
    leaderboard: "Ranking local",
    ptsUnit: "pts",
    daySuffix: "d",
    pctPrompt: (pct, base) => `Quanto é ${pct}% de ${base}?`,
    riddles: [
      {
        q: "Um taco e uma bola custam $1,10 no total. O taco custa $1,00 a mais que a bola. Quantos centavos custa a bola?",
        a: "5 centavos (bola $0,05 + taco $1,05 = $1,10).",
      },
      {
        q: "Se 5 máquinas levam 5 minutos para fazer 5 peças, quantos minutos 100 máquinas levam para fazer 100 peças?",
        a: "5 minutos (cada máquina trabalha em paralelo em 5 minutos).",
      },
      {
        q: "Em um lago, vitórias-régias dobram de área todo dia. Se levam 48 dias para cobrir o lago todo, em que dia cobriram metade?",
        a: "No dia 47 (dobrando no dia 48 cobre todo o lago).",
      },
      {
        q: "Qual código de 3 dígitos tem centena = 2, dezena = dobro da centena e unidade = dezena + 1?",
        a: "245 (centena = 2, dezena = 4, unidade = 5).",
      },
    ],
  },
  "pt-pt": {
    title: "Desafio matemático diário",
    points: "Pontos:",
    streak: "Sequência:",
    enterResult: "Introduza o resultado...",
    submitLabel: (left) => `Submeter (${left} rest.)`,
    solvedPrefix: (exp) => `Resolvido (+10 pts): ${exp}`,
    lostPrefix: (exp) => `Sem tentativas. Resposta: ${exp}`,
    player: "Jogador:",
    addPlayer: "Novo jogador...",
    defaultPlayer: "Jogador 1",
    questionOfDay: "Pergunta do dia",
    revealAnswer: "Revelar resposta",
    hideAnswer: "Ocultar resposta",
    leaderboard: "Classificação local",
    ptsUnit: "pts",
    daySuffix: "d",
    pctPrompt: (pct, base) => `Quanto é ${pct}% de ${base}?`,
    riddles: [
      {
        q: "Um taco e uma bola custam 1,10 $ no total. O taco custa 1,00 $ mais do que a bola. Quantos cêntimos custa a bola?",
        a: "5 cêntimos (bola 0,05 $ + taco 1,05 $ = 1,10 $).",
      },
      {
        q: "Se 5 máquinas demoram 5 minutos a fazer 5 peças, quantos minutos demoram 100 máquinas a fazer 100 peças?",
        a: "5 minutos (cada máquina trabalha em paralelo em 5 minutos).",
      },
      {
        q: "Num lago, os nenúfares duplicam de tamanho todos os dias. Se demoram 48 dias a cobrir o lago, em que dia cobriram metade?",
        a: "No dia 47 (ao duplicar no dia 48 cobrem todo o lago).",
      },
      {
        q: "Qual é o código de 3 dígitos com centenas = 2, dezenas = dobro das centenas e unidades = dezenas + 1?",
        a: "245 (centenas = 2, dezenas = 4, unidades = 5).",
      },
    ],
  },
  tr: {
    title: "Günlük Matematik Meydan Okuması",
    points: "Puan:",
    streak: "Seri:",
    enterResult: "Sonucu girin...",
    submitLabel: (left) => `Gönder (${left} hak)`,
    solvedPrefix: (exp) => `Çözüldü (+10 puan): ${exp}`,
    lostPrefix: (exp) => `Hak bitti. Doğru cevap: ${exp}`,
    player: "Oyuncu:",
    addPlayer: "Oyuncu ekle...",
    defaultPlayer: "Oyuncu 1",
    questionOfDay: "Günün Sorusu",
    revealAnswer: "Cevabı Göster",
    hideAnswer: "Cevabı Gizle",
    leaderboard: "Cihaz Sıralaması",
    ptsUnit: "p",
    daySuffix: "g",
    pctPrompt: (pct, base) => `${base} sayısının %${pct}'i kaçtır?`,
    riddles: [
      {
        q: "Bir raket ve bir top toplam 1,10 $ tutuyor. Raket toptan 1,00 $ daha pahalı. Top kaç senttir?",
        a: "5 sent (top 0,05 $ + raket 1,05 $ = 1,10 $).",
      },
      {
        q: "5 makine 5 parçayı 5 dakikada üretiyorsa, 100 makine 100 parçayı kaç dakikada üretir?",
        a: "5 dakika (her makine paralel olarak 1 parçayı 5 dakikada üretir).",
      },
      {
        q: "Bir göldeki nilüferler her gün iki katına çıkıyor. Tüm gölü 48 günde kaplıyorlarsa yarısını hangi gün kaplarlar?",
        a: "47. gün (48. gün ikiye katlanarak tamamını kaplar).",
      },
      {
        q: "Yüzler basamağı 2, onlar yüzlerin iki katı, birler ise onlar + 1 olan 3 haneli şifre nedir?",
        a: "245 (yüzler = 2, onlar = 4, birler = 5).",
      },
    ],
  },
  zh: {
    title: "每日数学挑战",
    points: "积分：",
    streak: "连胜：",
    enterResult: "输入结果...",
    submitLabel: (left) => `提交 (剩${left}次)`,
    solvedPrefix: (exp) => `回答正确 (+10分)：${exp}`,
    lostPrefix: (exp) => `次数已用完，答案：${exp}`,
    player: "玩家：",
    addPlayer: "添加玩家...",
    defaultPlayer: "玩家 1",
    questionOfDay: "每日一问",
    revealAnswer: "显示答案",
    hideAnswer: "隐藏答案",
    leaderboard: "本机排行榜",
    ptsUnit: "分",
    daySuffix: "天",
    pctPrompt: (pct, base) => `${base} 的 ${pct}% 是多少？`,
    riddles: [
      {
        q: "球拍和球一共 1.10 美元，球拍比球贵 1.00 美元。请问球是多少美分？",
        a: "5 美分（球 0.05 + 球拍 1.05 = 1.10 美元）。",
      },
      {
        q: "如果 5 台机器 5 分钟生产 5 个零件，100 台机器生产 100 个零件需要几分钟？",
        a: "5 分钟（每台机器并行工作，各需 5 分钟）。",
      },
      {
        q: "湖中睡莲每天面积翻倍。若 48 天铺满全湖，第几天铺满一半？",
        a: "第 47 天（第 48 天翻倍即可铺满全湖）。",
      },
      {
        q: "百位为 2，十位是百位的 2 倍，个位比十位大 1 的三位密码是多少？",
        a: "245（百位 2，十位 4，个位 5）。",
      },
    ],
  },
  ru: {
    title: "Ежедневный математический вызов",
    points: "Очки:",
    streak: "Серия:",
    enterResult: "Введите ответ...",
    submitLabel: (left) => `Проверить (ост. ${left})`,
    solvedPrefix: (exp) => `Верно (+10 очк.): ${exp}`,
    lostPrefix: (exp) => `Попытки закончились. Ответ: ${exp}`,
    player: "Игрок:",
    addPlayer: "Добавить игрока...",
    defaultPlayer: "Игрок 1",
    questionOfDay: "Вопрос дня",
    revealAnswer: "Показать ответ",
    hideAnswer: "Скрыть ответ",
    leaderboard: "Локальный рейтинг",
    ptsUnit: "очк.",
    daySuffix: "д",
    pctPrompt: (pct, base) => `Сколько будет ${pct}% от ${base}?`,
    riddles: [
      {
        q: "Бита и мяч вместе стоят 1,10 $. Бита дороже мяча на 1,00 $. Сколько центов стоит мяч?",
        a: "5 центов (мяч 0,05 $ + бита 1,05 $ = 1,10 $).",
      },
      {
        q: "Если 5 станков делают 5 деталей за 5 минут, за сколько минут 100 станков сделают 100 деталей?",
        a: "5 минут (каждый станок работает параллельно за 5 минут).",
      },
      {
        q: "Кувшинки на озере удваиваются каждый день. Если за 48 дней они покроют всё озеро, в какой день покроют половину?",
        a: "На 47-й день (на 48-й они удвоятся и закроют озеро полностью).",
      },
      {
        q: "Какой трёхзначный код подходит: сотни = 2, десятки вдвое больше сотен, единицы = десятки + 1?",
        a: "245 (сотни = 2, десятки = 4, единицы = 5).",
      },
    ],
  },
  hi: {
    title: "दैनिक गणित चुनौती",
    points: "अंक:",
    streak: "लगातार:",
    enterResult: "उत्तर लिखें...",
    submitLabel: (left) => `जाँचें (${left} शेष)`,
    solvedPrefix: (exp) => `सही उत्तर (+10 अंक): ${exp}`,
    lostPrefix: (exp) => `प्रयास समाप्त। उत्तर: ${exp}`,
    player: "खिलाड़ी:",
    addPlayer: "नया खिलाड़ी...",
    defaultPlayer: "खिलाड़ी 1",
    questionOfDay: "आज का प्रश्न",
    revealAnswer: "उत्तर देखें",
    hideAnswer: "उत्तर छिपाएँ",
    leaderboard: "डिवाइस लीडरबोर्ड",
    ptsUnit: "अंक",
    daySuffix: "दि",
    pctPrompt: (pct, base) => `${base} का ${pct}% कितना होगा?`,
    riddles: [
      {
        q: "एक बैट और बॉल की कुल कीमत $1.10 है। बैट बॉल से $1.00 महंगा है। बॉल कितने सेंट की है?",
        a: "5 सेंट (बॉल $0.05 + बैट $1.05 = $1.10)।",
      },
      {
        q: "यदि 5 मशीनें 5 मिनट में 5 हिस्से बनाती हैं, तो 100 मशीनें 100 हिस्से कितने मिनट में बनाएँगी?",
        a: "5 मिनट (हर मशीन साथ में काम करके 5 मिनट लेती है)।",
      },
      {
        q: "झील में कमल रोज़ दुगने होते हैं। यदि पूरी झील भरने में 48 दिन लगते हैं, तो आधी कब भरी होगी?",
        a: "47वें दिन (48वें दिन दुगने होकर पूरी झील ढँक जाती है)।",
      },
      {
        q: "कौन-सा 3 अंकों का कोड है: सैकड़ा = 2, दहाई सैकड़े का दुगना, और इकाई = दहाई + 1?",
        a: "245 (सैकड़ा = 2, दहाई = 4, इकाई = 5)।",
      },
    ],
  },
  ja: {
    title: "デイリー計算チャレンジ",
    points: "スコア：",
    streak: "連続：",
    enterResult: "答えを入力...",
    submitLabel: (left) => `回答 (残り${left}回)`,
    solvedPrefix: (exp) => `正解 (+10pt)：${exp}`,
    lostPrefix: (exp) => `回数終了。答え：${exp}`,
    player: "プレイヤー：",
    addPlayer: "プレイヤー追加...",
    defaultPlayer: "プレイヤー 1",
    questionOfDay: "今日のひと問い",
    revealAnswer: "答えを見る",
    hideAnswer: "答えを隠す",
    leaderboard: "ローカルランキング",
    ptsUnit: "pt",
    daySuffix: "日",
    pctPrompt: (pct, base) => `${base} の ${pct}% はいくつですか？`,
    riddles: [
      {
        q: "バットとボールの合計は1.10ドル。バットはボールより1.00ドル高いです。ボールは何セント？",
        a: "5セント（ボール0.05ドル＋バット1.05ドル＝1.10ドル）。",
      },
      {
        q: "5台の機械で5個の部品を作るのに5分かかります。100台で100個作るには何分かかりますか？",
        a: "5分（各機械が並列に1個を5分で作るため）。",
      },
      {
        q: "湖のスイレンは毎日面積が2倍になります。48日で湖全体を覆うなら、半分を覆ったのは何日目？",
        a: "47日目（翌48日目に2倍になって全体を覆う）。",
      },
      {
        q: "百の位が2、十の位はその2倍、一の位は十の位+1の3桁の暗号は？",
        a: "245（百の位2・十の位4・一の位5）。",
      },
    ],
  },
};

export const FAVORITE_UI: Record<LocaleCode, { added: string; add: string }> = {
  en: { added: "★ Favorited", add: "☆ Favorite" },
  ar: { added: "★ بالمفضلة", add: "☆ تفضيل" },
  es: { added: "★ En favoritos", add: "☆ Favorito" },
  fr: { added: "★ Favori", add: "☆ Ajouter" },
  de: { added: "★ Gemerkt", add: "☆ Merken" },
  pt: { added: "★ Favorito", add: "☆ Favoritar" },
  "pt-pt": { added: "★ Favorito", add: "☆ Favoritar" },
  tr: { added: "★ Favorilerde", add: "☆ Favori" },
  zh: { added: "★ 已收藏", add: "☆ 收藏" },
  ru: { added: "★ В избранном", add: "☆ В избранное" },
  hi: { added: "★ पसंदीदा", add: "☆ सहेजें" },
  ja: { added: "★ お気に入り", add: "☆ お気に入り" },
};
