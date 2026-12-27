import { getItalianMathGameGuide } from "@/i18n/it-math-games-guide-helper";
import { getBengaliMathGameGuide } from "@/i18n/bn-math-games-guide-helper";
import { getIndonesianMathGameGuide } from "@/i18n/id-math-games-guide-helper";
import type { LocaleCode } from "@/i18n/translations";
import type { MathGameStage1Slug } from "@/i18n/math-games-stage1-copy";

export interface MathGameGuideContent {
  conceptHeading: string;
  conceptBody: string;
  howToHeading: string;
  howToSteps: string[];
  examplesHeading: string;
  examples: { label: string; detail: string }[];
  faqHeading: string;
  faqs: { q: string; a: string }[];
  relatedCalcs: string[];
  relatedGames: string[];
}

type GuideDict = Record<MathGameStage1Slug, MathGameGuideContent>;

const SECTION_LABELS: Record<LocaleCode, { c: string; h: string; e: string; f: string }> = {
  en: { c: "Math Concept", h: "How to Play", e: "Examples", f: "Frequently Asked Questions" },
  ar: { c: "المفهوم الرياضي", h: "طريقة اللعب", e: "أمثلة تطبيقية", f: "أسئلة شائعة" },
  es: { c: "Concepto matemático", h: "Cómo jugar", e: "Ejemplos", f: "Preguntas frecuentes" },
  fr: { c: "Notion mathématique", h: "Comment jouer", e: "Exemples", f: "Questions fréquentes" },
  de: { c: "Mathe-Konzept", h: "Spielanleitung", e: "Beispiele", f: "Häufige Fragen" },
  pt: { c: "Conceito matemático", h: "Como jogar", e: "Exemplos", f: "Perguntas frequentes" },
  "pt-pt": { c: "Conceito matemático", h: "Como jogar", e: "Exemplos", f: "Perguntas frequentes" },
  tr: { c: "Matematik Kavramı", h: "Nasıl Oynanır", e: "Örnekler", f: "Sıkça Sorulan Sorular" },
  zh: { c: "数学概念", h: "玩法说明", e: "示例", f: "常见问题" },
  ru: { c: "Математическая идея", h: "Как играть", e: "Примеры", f: "Частые вопросы" },
  hi: { c: "गणितीय अवधारणा", h: "कैसे खेलें", e: "उदाहरण", f: "अक्सर पूछे जाने वाले प्रश्न" },
  ja: { c: "算数のポイント", h: "あそび方", e: "例題", f: "よくある質問" },
  ko: { c: "수학 포인트", h: "게임 방법", e: "예시", f: "자주 묻는 질문" },
  it: { c: "Concetto matematico", h: "Come si gioca", e: "Esempi", f: "Domande frequenti" },
  bn: { c: "গাণিতিক ধারণা", h: "খেলার নিয়ম", e: "উদাহরণ", f: "সাধারণ প্রশ্নাবলি" },
  id: { c: "Konsep Matematika", h: "Cara Bermain", e: "Contoh", f: "Pertanyaan Umum" },
};

const RELATED_CALCS_MAP: Record<MathGameStage1Slug, string[]> = {
  "counting-basket-20": ["percentage-ratio", "test-score-percentage"],
  "number-sequence-path-120": ["gcd-lcm-prime-factors", "roman-numeral-converter"],
  "skip-counting-hopper": ["gcd-lcm-prime-factors", "percentage-ratio"],
  "number-crocodile-compare": ["fraction-decimal-percent", "percentage-ratio"],
  "ordinal-numbers-race": ["roman-numeral-converter", "test-score-percentage"],
};

const RELATED_GAMES_MAP: Record<MathGameStage1Slug, string[]> = {
  "counting-basket-20": ["number-sequence-path-120", "skip-counting-hopper", "number-crocodile-compare", "math-sprint"],
  "number-sequence-path-120": ["skip-counting-hopper", "number-sequences", "counting-basket-20", "15-puzzle"],
  "skip-counting-hopper": ["number-sequence-path-120", "counting-basket-20", "math-sprint", "number-sequences"],
  "number-crocodile-compare": ["counting-basket-20", "ordinal-numbers-race", "make-24", "math-sprint"],
  "ordinal-numbers-race": ["number-sequence-path-120", "number-crocodile-compare", "counting-basket-20", "15-puzzle"],
};

type LocalizedCore = Record<
  MathGameStage1Slug,
  {
    concept: string;
    steps: [string, string, string];
    examples: [{ label: string; detail: string }, { label: string; detail: string }];
    faqs: [{ q: string; a: string }, { q: string; a: string }];
  }
>;

const GUIDES_BY_LOCALE: Partial<Record<LocaleCode, LocalizedCore>> & { en: LocalizedCore } = {
  en: {
    "counting-basket-20": {
      concept: "One-to-one correspondence and ten-frames build strong number sense up to 20. Grouping objects into fives and tens helps learners recognize quantities instantly instead of recounting from one.",
      steps: [
        "Choose a level: Easy (1–5), Medium (1–10), or Hard (1–20).",
        "Drag each apple, shell, or star into the basket — or tap them to move one by one.",
        "Watch the live ten-frame fill up, then press Check to earn stars.",
      ],
      examples: [
        { label: "Target 7", detail: "Fill 5 slots on the top row plus 2 more slots (5 + 2 = 7)." },
        { label: "Target 14", detail: "Complete 1 full ten-frame plus 4 items on the second frame (10 + 4 = 14)." },
      ],
      faqs: [
        { q: "Why use a ten-frame for counting to 20?", a: "Ten-frames visually connect counting to place value, preparing learners for addition, subtraction, and mental tens." },
        { q: "Can children play on phones or tablets?", a: "Yes. Every item works smoothly with both drag-and-drop and single-tap touch controls." },
      ],
    },
    "number-sequence-path-120": {
      concept: "Counting past 100 strengthens place-value intuition across tens boundaries (like 29→30 and 99→100→101). Recognizing forward sequences up to 120 prepares early learners for multi-digit arithmetic.",
      steps: [
        "Pick a path range: Easy (1–30), Medium (1–60), or Hard (1–120).",
        "Spot the highlighted golden stone marked with a question mark.",
        "Tap the missing number from the large answer buttons to complete the stepping-stone trail.",
      ],
      examples: [
        { label: "Crossing 40", detail: "38, 39, [40], 41, 42 — the ones digit resets to 0 and tens increase by 1." },
        { label: "Past 100", detail: "99, 100, [101], 102, 103 — after 100 the pattern repeats starting at 1." },
      ],
      faqs: [
        { q: "Why stop at 120 instead of 100?", a: "Extending to 120 prevents learners from getting stuck at 100 and clarifies how 101–120 mirror 1–20." },
        { q: "How is this different from Number Sequences?", a: "This path focuses on visual counting order 1–120, while the classic game drills Fibonacci and geometric algebra." },
      ],
    },
    "skip-counting-hopper": {
      concept: "Skip counting by 2s, 5s, and 10s reveals equal-group patterns that directly underpin multiplication tables, telling time on analog clocks (5s), and counting coins quickly.",
      steps: [
        "Select your hop step: Easy (+2), Medium (+5), or Hard (+10 & mixed starts).",
        "Read the jump rule shown on the frog banner above the pond.",
        "Tap the next lily pad in order and watch the frog leap across the water.",
      ],
      examples: [
        { label: "Skip by 2s", detail: "2 → 4 → 6 → 8 → 10 (every number is even)." },
        { label: "Skip by 5s", detail: "15 → 20 → 25 → 30 (last digit alternates 5 and 0)." },
      ],
      faqs: [
        { q: "What skills does skip counting help build?", a: "It accelerates multiplication fluency, mental addition, money counting, and clock reading." },
        { q: "Does Hard mode include off-multiple starts?", a: "Yes! Hard mode mixes +2, +5, and +10 hops from higher starting stones to test true pattern mastery." },
      ],
    },
    "number-crocodile-compare": {
      concept: "Comparison symbols (<, =, >) show how two numbers relate in magnitude. Picturing a hungry crocodile opening its jaws toward the larger number turns abstract inequality signs into an unforgettable visual rule.",
      steps: [
        "Choose a range: Easy (1–10), Medium (1–20), or Hard (1–100).",
        "Compare the two number crates using their dots or tens-and-ones blocks.",
        "Drag or tap <, =, or > into the center slot to feed the crocodile the bigger crate.",
      ],
      examples: [
        { label: "8 > 3", detail: "8 has more blocks than 3, so the wide jaws open toward 8." },
        { label: "45 < 54", detail: "Compare the tens place first: 4 tens is less than 5 tens." },
      ],
      faqs: [
        { q: "How do kids remember < versus >?", a: "The wide open side always faces the bigger number, while the pointed tip points to the smaller number." },
        { q: "Are the dot blocks accurate for large numbers?", a: "In Hard mode (1–100), crates display clean base-ten rods (tens) and unit cubes (ones) for fast comparison." },
      ],
    },
    "ordinal-numbers-race": {
      concept: "Ordinal numbers (1st, 2nd, 3rd … 10th) describe position and order in a sequence rather than quantity. Animated race lanes make the difference between cardinal count and finish rank immediately clear.",
      steps: [
        "Choose track size: Easy (5 racers), Medium (8 racers), or Hard (10 racers).",
        "Press Start Race and watch every racer dash toward the checkered finish line.",
        "Tap the racer matching the requested ordinal rank (like 3rd or 7th).",
      ],
      examples: [
        { label: "1st vs. 3rd", detail: "The racer closest to the finish line is 1st; two places behind is 3rd." },
        { label: "Cardinal vs. Ordinal", detail: "There are 10 racers in total (cardinal), and the last one finishes 10th (ordinal)." },
      ],
      faqs: [
        { q: "Why learn ordinal numbers early?", a: "Ordinal language is used daily for calendar dates, floor numbers, step-by-step instructions, and rankings." },
        { q: "Can I replay the animation before answering?", a: "Yes. Press Run Again anytime to watch the finish order smoothly replay." },
      ],
    },
  },
  ar: {
    "counting-basket-20": {
      concept: "يبني مبدأ العدّ الواحد مقابل الواحد مع «إطار العشرة» حسًا عدديًا قويًا حتى 20. تجميع العناصر في مجموعات من 5 و10 يساعد الطفل على إدراك الكمية بسرعة دون إعادة العدّ من البداية.",
      steps: [
        "اختر مستوى الصعوبة: سهل (1–5)، متوسط (1–10)، أو متقدم (1–20).",
        "اسحب كل تفاحة أو نجمة إلى السلة أو اضغط عليها لنقلها واحدةً تلو الأخرى.",
        "تابع امتلاء إطار العشرة التفاعلي، ثم اضغط «تحقق» لتحصل على النجوم.",
      ],
      examples: [
        { label: "الهدف 7", detail: "املأ الصف الأول بـ 5 عناصر ثم أضف عنصرين (5 + 2 = 7)." },
        { label: "الهدف 14", detail: "أكمل إطار عشرة كامل ثم 4 عناصر في الإطار الثاني (10 + 4 = 14)." },
      ],
      faqs: [
        { q: "لماذا نستخدم إطار العشرة للعدّ حتى 20؟", a: "يربط إطار العشرة بين العدّ والقيمة المكانية، مما يسهّل تعلم الجمع والطرح الذهني لاحقًا." },
        { q: "هل تعمل اللعبة على الجوال والآيباد؟", a: "نعم، تدعم جميع العناصر السحب والإفلات وكذلك النقر المباشر بأزرار لمس كبيرة." },
      ],
    },
    "number-sequence-path-120": {
      concept: "العدّ المتسلسل حتى 120 يرسّخ فهم العشرات والانتقال السلس بينها (مثل 29 ← 30 و99 ← 100 ← 101)، ويهيئ المتعلم للعمليات الحسابية على الأعداد متعددة المنازل.",
      steps: [
        "اختر نطاق المسار: سهل (1–30)، متوسط (1–60)، أو متقدم (1–120).",
        "راقب الحجر الذهبي الذي يحمل علامة الاستفهام (؟) في المسار.",
        "اضغط الرقم الصحيح من خيارات الإجابة الكبيرة لإكمال طريق الحجارة.",
      ],
      examples: [
        { label: "العبور عند 40", detail: "38، 39، [40]، 41، 42 — تتجدد الآحاد إلى 0 وتزيد العشرات بمقدار 1." },
        { label: "تجاوز المئة", detail: "99، 100، [101]، 102، 103 — بعد 100 يتكرر نمط الآحاد من جديد." },
      ],
      faqs: [
        { q: "لماذا نصل إلى 120 وليس 100 فقط؟", a: "الاستمرار حتى 120 يمنع التوقف الذهني عند المئة ويوضح كيف تتشابه 101–120 مع 1–20." },
        { q: "ما الفرق بينها وبين لعبة المتتاليات العددية؟", a: "هذه اللعبة تركز على تسلسل العدّ البصري حتى 120، بينما الكلاسيكية تتحدى في فيبوناتشي والهندسة." },
      ],
    },
    "skip-counting-hopper": {
      concept: "يكشف العدّ القفزي بـ 2 و5 و10 عن أنماط المجموعات المتساوية التي تشكّل الأساس المباشر لجداول الضرب، وقراءة الساعة التناظرية (بمقدار 5)، وعدّ النقود بسرعة.",
      steps: [
        "اختر مقدار القفزة: سهل (+2)، متوسط (+5)، أو متقدم (+10 وقفزات متنوعة).",
        "اقرأ قاعدة القفز الظاهرة فوق البحيرة.",
        "اضغط ورقة الزنبق التالية الصحيحة وشاهد الضفدع يقفز عبر الماء.",
      ],
      examples: [
        { label: "القفز بـ 2", detail: "2 ← 4 ← 6 ← 8 ← 10 (جميعها أعداد زوجية)." },
        { label: "القفز بـ 5", detail: "15 ← 20 ← 25 ← 30 (الآحاد تتبادل بين 5 و0)." },
      ],
      faqs: [
        { q: "ما المهارات التي ينميها العدّ القفزي؟", a: "يسرّع إتقان جدول الضرب والجمع الذهني وحساب الفئات النقدية وقراءة الدقائق." },
        { q: "هل يشمل المستوى المتقدم بدايات متنوعة؟", a: "نعم، يمزج بين قفزات +2 و+5 و+10 من أرقام أعلى لاختبار إتقان النمط." },
      ],
    },
    "number-crocodile-compare": {
      concept: "توضح رموز المقارنة (< ، = ، >) العلاقة بين مقدار عددين. تشبيه الرمز بفم تمساح جائع يتجه دائمًا نحو العدد الأكبر يحوّل الرموز المجردة إلى قاعدة بصرية سهلة الحفظ.",
      steps: [
        "اختر النطاق: سهل (1–10)، متوسط (1–20)، أو متقدم (1–100).",
        "قارن بين الصندوقين عبر النقاط أو أعمدة العشرات والآحاد.",
        "اسحب أو اضغط العلامة الصحيحة إلى مكان التمساح في المنتصف.",
      ],
      examples: [
        { label: "8 > 3", detail: "العدد 8 أكبر من 3 لذا ينفتح فم التمساح باتجاه 8." },
        { label: "45 < 54", detail: "قارن العشرات أولًا: 4 عشرات أقل من 5 عشرات." },
      ],
      faqs: [
        { q: "كيف يتذكر الطفل الفرق بين أكبر من وأصغر من؟", a: "تُفتح الفتحة الواسعة دائمًا نحو العدد الأكبر، بينما يشير الرأس المدبب نحو الأصغر." },
        { q: "كيف تُعرض الأعداد الكبيرة بصريًا؟", a: "في المستوى المتقدم (1–100) تظهر أعمدة العشرات ومكعبات الآحاد لتسهيل المقارنة." },
      ],
    },
    "ordinal-numbers-race": {
      concept: "تصف الأعداد الترتيبية (الأول، الثاني، الثالث … العاشر) موقع الشيء وترتيبه لا كميته. تجعل حارات السباق المتحركة الفرق بين العدد الكمي والترتيبي واضحًا تمامًا.",
      steps: [
        "اختر عدد المتسابقين: سهل (5)، متوسط (8)، أو متقدم (10 متسابقين).",
        "اضغط «ابدأ السباق» وشاهد المتسابقين يتجهون نحو خط النهاية.",
        "اضغط المتسابق الذي وصل في المركز الترتيبي المطلوب.",
      ],
      examples: [
        { label: "الأول مقابل الثالث", detail: "الأقرب لخط النهاية هو الأول، والذي يتأخر عنه بمتسابقَين هو الثالث." },
        { label: "كمي مقابل ترتيبي", detail: "يوجد 10 متسابقين إجمالًا (كمي)، والأخير يصل في المركز العاشر (ترتيبي)." },
      ],
      faqs: [
        { q: "لماذا نتعلم الأعداد الترتيبية مبكرًا؟", a: "تُستخدم يوميًا في التواريخ وترتيب الطوابق والتعليمات المتسلسلة ونتائج المسابقات." },
        { q: "هل يمكن إعادة حركة السباق قبل الإجابة؟", a: "نعم، اضغط «أعد السباق» في أي وقت لمشاهدة خط النهاية مرة أخرى." },
      ],
    },
  },
  es: {
    "counting-basket-20": {
      concept: "La correspondencia uno a uno y el tablero de diez refuerzan el sentido numérico hasta 20 agrupando en 5 y 10.",
      steps: ["Elige nivel: Fácil (1–5), Medio (1–10) o Difícil (1–20).", "Arrastra o toca los objetos para meterlos en la cesta.", "Mira el tablero de diez y pulsa Comprobar para ganar estrellas."],
      examples: [{ label: "Meta 7", detail: "5 en la fila superior + 2 más = 7." }, { label: "Meta 14", detail: "10 en el primer tablero + 4 en el segundo = 14." }],
      faqs: [{ q: "¿Para qué sirve el tablero de diez?", a: "Conecta el conteo con la decena y facilita la suma y la resta mental." }, { q: "¿Funciona en pantallas táctiles?", a: "Sí, admite arrastrar y también tocar con un solo dedo." }],
    },
    "number-sequence-path-120": {
      concept: "Contar hasta 120 afianza el valor posicional al cruzar decenas y centenas (29→30, 99→100→101).",
      steps: ["Elige rango: 1–30, 1–60 o 1–120.", "Localiza la piedra dorada con signo ?.", "Toca el número correcto para completar el sendero."],
      examples: [{ label: "Cruce del 40", detail: "38, 39, [40], 41, 42." }, { label: "Pasar de 100", detail: "99, 100, [101], 102, 103." }],
      faqs: [{ q: "¿Por qué hasta 120?", a: "Ayuda a comprender cómo 101–120 repiten el patrón de 1–20." }, { q: "¿En qué se diferencia del juego clásico?", a: "Este practica el conteo secuencial visual hasta 120." }],
    },
    "skip-counting-hopper": {
      concept: "Contar de 2 en 2, 5 en 5 y 10 en 10 crea la base para las tablas de multiplicar, el reloj y el dinero.",
      steps: ["Elige salto: +2, +5 o +10.", "Lee la regla sobre el estanque.", "Toca el siguiente nenúfar para que la rana salte."],
      examples: [{ label: "De 2 en 2", detail: "2 → 4 → 6 → 8 → 10." }, { label: "De 5 en 5", detail: "15 → 20 → 25 → 30." }],
      faqs: [{ q: "¿Qué habilidades mejora?", a: "Multiplicación, cálculo mental y lectura de minutos en el reloj." }, { q: "¿Hay inicios variados en Difícil?", a: "Sí, combina saltos +2, +5 y +10 desde números mayores." }],
    },
    "number-crocodile-compare": {
      concept: "Los signos <, = y > comparan cantidades. El cocodrilo hambriento siempre abre la boca hacia el número mayor.",
      steps: ["Elige rango: 1–10, 1–20 o 1–100.", "Compara puntos o barras de decenas y unidades.", "Arrastra o pulsa <, = o > al centro."],
      examples: [{ label: "8 > 3", detail: "La boca abierta señala al 8 porque es mayor." }, { label: "45 < 54", detail: "4 decenas son menos que 5 decenas." }],
      faqs: [{ q: "¿Cómo recordar < y >?", a: "El lado abierto siempre mira al número más grande." }, { q: "¿Cómo se muestran números grandes?", a: "Con barras de decenas y cubos de unidades." }],
    },
    "ordinal-numbers-race": {
      concept: "Los números ordinales (1.º al 10.º) indican la posición o el orden de llegada, no la cantidad total.",
      steps: ["Elige 5, 8 o 10 corredores.", "Pulsa Iniciar carrera y observa la meta.", "Toca al corredor en el puesto indicado."],
      examples: [{ label: "1.º frente a 3.º", detail: "Quien llega primero es 1.º; dos detrás es 3.º." }, { label: "Cantidad vs orden", detail: "10 corredores en total; el último es el 10.º." }],
      faqs: [{ q: "¿Dónde se usan los ordinales?", a: "En fechas, pisos de edificios, filas e instrucciones." }, { q: "¿Puedo repetir la carrera?", a: "Sí, pulsa Correr de nuevo para volver a ver el orden." }],
    },
  },
  fr: {
    "counting-basket-20": {
      concept: "La correspondance terme à terme et la grille de dix aident à reconnaître les quantités jusqu'à 20.",
      steps: ["Choisis un niveau : 1–5, 1–10 ou 1–20.", "Glisse ou touche les objets vers le panier.", "Vérifie la grille de dix puis clique Vérifier."],
      examples: [{ label: "Objectif 7", detail: "5 en haut + 2 en bas = 7." }, { label: "Objectif 14", detail: "1 grille de 10 + 4 = 14." }],
      faqs: [{ q: "Pourquoi la grille de dix ?", a: "Elle prépare au calcul mental et aux dizaines." }, { q: "Adapté aux tablettes ?", a: "Oui, glisser-déposer et appui simple fonctionnent." }],
    },
    "number-sequence-path-120": {
      concept: "Compter jusqu'à 120 clarifie le passage des dizaines et de la centaine (99 → 100 → 101).",
      steps: ["Choisis 1–30, 1–60 ou 1–120.", "Repère la pierre dorée ?.", "Touche le nombre manquant."],
      examples: [{ label: "Passage à 40", detail: "38, 39, [40], 41, 42." }, { label: "Après 100", detail: "99, 100, [101], 102, 103." }],
      faqs: [{ q: "Pourquoi aller à 120 ?", a: "Pour montrer que 101–120 reprennent le modèle de 1–20." }, { q: "Différence avec Suites Numériques ?", a: "Ce sentier travaille l'ordre de comptage visuel." }],
    },
    "skip-counting-hopper": {
      concept: "Compter de 2 en 2, 5 en 5 et 10 en 10 prépare directement aux tables de multiplication et à l'heure.",
      steps: ["Choisis le pas : +2, +5 ou +10.", "Lis la règle de saut.", "Touche le bon nénuphar suivant."],
      examples: [{ label: "Par 2", detail: "2 → 4 → 6 → 8 → 10." }, { label: "Par 5", detail: "15 → 20 → 25 → 30." }],
      faqs: [{ q: "Quel est l'intérêt ?", a: "Mieux maîtriser la multiplication, les minutes et la monnaie." }, { q: "Le mode Difficile varie-t-il ?", a: "Oui, il mélange les pas depuis des nombres plus grands." }],
    },
    "number-crocodile-compare": {
      concept: "Les symboles <, =, > comparent les grandeurs. Le crocodile ouvre sa bouche vers le plus grand nombre.",
      steps: ["Choisis 1–10, 1–20 ou 1–100.", "Compare les points ou barres de dizaines.", "Place <, = ou > au centre."],
      examples: [{ label: "8 > 3", detail: "La bouche s'ouvre vers 8." }, { label: "45 < 54", detail: "4 dizaines sont inférieures à 5 dizaines." }],
      faqs: [{ q: "Comment retenir < et > ?", a: "Le côté large regarde toujours le plus grand nombre." }, { q: "Et pour 1–100 ?", a: "Des barres de dix et cubes d'unités aident visuellement." }],
    },
    "ordinal-numbers-race": {
      concept: "Les ordinaux (1er au 10e) indiquent un rang d'arrivée, différent d'une simple quantité.",
      steps: ["Choisis 5, 8 ou 10 coureurs.", "Lance la course animée.", "Touche le coureur au rang demandé."],
      examples: [{ label: "1er vs 3e", detail: "Le plus près de la ligne est 1er." }, { label: "Cardinal vs ordinal", detail: "10 coureurs au total ; le dernier est 10e." }],
      faqs: [{ q: "Pourquoi les apprendre tôt ?", a: "Ils servent pour les dates, les étages et les classements." }, { q: "Peut-on revoir la course ?", a: "Oui, clique sur Recourir à tout moment." }],
    },
  },
  de: {
    "counting-basket-20": {
      concept: "Eins-zu-eins-Zuordnung und Zehnerfelder stärken das Mengenverständnis bis 20.",
      steps: ["Wähle 1–5, 1–10 oder 1–20.", "Ziehe oder tippe die Objekte in den Korb.", "Zähle im Zehnerfeld mit und prüfe."],
      examples: [{ label: "Ziel 7", detail: "5 oben + 2 unten = 7." }, { label: "Ziel 14", detail: "1 volles Zehnerfeld + 4 = 14." }],
      faqs: [{ q: "Warum Zehnerfelder?", a: "Sie bereiten Plus, Minus und den Zehnerübergang vor." }, { q: "Funktioniert es auf Touchgeräten?", a: "Ja, Ziehen und einfaches Tippen klappen beide." }],
    },
    "number-sequence-path-120": {
      concept: "Zählen bis 120 festigt Zehner- und Hunderterübergänge wie 29→30 und 99→100→101.",
      steps: ["Wähle 1–30, 1–60 oder 1–120.", "Finde den goldenen Stein mit ?.", "Tippe die fehlende Zahl."],
      examples: [{ label: "Übergang 40", detail: "38, 39, [40], 41, 42." }, { label: "Nach 100", detail: "99, 100, [101], 102, 103." }],
      faqs: [{ q: "Warum bis 120?", a: "So wird klar, dass 101–120 wie 1–20 funktionieren." }, { q: "Unterschied zu Zahlenfolgen?", a: "Dieser Pfad trainiert das visuelle Zählen bis 120." }],
    },
    "skip-counting-hopper": {
      concept: "Sprungzählen in 2ern, 5ern und 10ern bereitet auf das Einmaleins, die Uhrzeit und Geld vor.",
      steps: ["Wähle +2, +5 oder +10.", "Lies die Sprungregel.", "Tippe auf die nächste Seerose."],
      examples: [{ label: "In 2ern", detail: "2 → 4 → 6 → 8 → 10." }, { label: "In 5ern", detail: "15 → 20 → 25 → 30." }],
      faqs: [{ q: "Was bringt Sprungzählen?", a: "Schnelleres Kopfrechnen und sicheres Multiplizieren." }, { q: "Wechselt Schwer die Starts?", a: "Ja, gemischte Sprünge ab höheren Zahlen." }],
    },
    "number-crocodile-compare": {
      concept: "Das hungrige Krokodil öffnet sein Maul (<, =, >) stets zur größeren Zahl.",
      steps: ["Wähle 1–10, 1–20 oder 1–100.", "Vergleiche Punkte oder Zehnerstangen.", "Ziehe oder tippe das passende Zeichen."],
      examples: [{ label: "8 > 3", detail: "Das Maul zeigt offen auf die 8." }, { label: "45 < 54", detail: "4 Zehner sind kleiner als 5 Zehner." }],
      faqs: [{ q: "Wie merkt man sich < und >?", a: "Die offene Seite zeigt immer zur größeren Zahl." }, { q: "Wie werden große Zahlen gezeigt?", a: "Als Zehnerstangen und Einerwürfel." }],
    },
    "ordinal-numbers-race": {
      concept: "Ordnungszahlen (1. bis 10.) beschreiben die Reihenfolge beim Zieleinlauf.",
      steps: ["Wähle 5, 8 oder 10 Läufer.", "Starte das Rennen.", "Tippe den Läufer auf dem gefragten Platz."],
      examples: [{ label: "1. vs. 3.", detail: "Wer vorn liegt ist 1., zwei dahinter 3." }, { label: "Anzahl vs. Rang", detail: "10 Läufer insgesamt; der letzte ist 10." }],
      faqs: [{ q: "Wo braucht man Ordnungszahlen?", a: "Bei Daten, Stockwerken und Platzierungen." }, { q: "Kann ich das Rennen wiederholen?", a: "Ja, tippe auf Nochmal starten." }],
    },
  },
  pt: {
    "counting-basket-20": {
      concept: "A correspondência um a um e o quadro de dez fortalecem a contagem até 20 em grupos de 5 e 10.",
      steps: ["Escolha 1–5, 1–10 ou 1–20.", "Arraste ou toque nos itens para a cesta.", "Confira o quadro de dez e toque em Verificar."],
      examples: [{ label: "Meta 7", detail: "5 em cima + 2 embaixo = 7." }, { label: "Meta 14", detail: "1 quadro de 10 + 4 = 14." }],
      faqs: [{ q: "Por que usar quadro de dez?", a: "Prepara para soma, subtração e cálculo mental." }, { q: "Funciona no celular?", a: "Sim, por arrastar ou toque simples." }],
    },
    "number-sequence-path-120": {
      concept: "Contar até 120 ajuda a dominar a troca de dezenas e centenas (99→100→101).",
      steps: ["Escolha 1–30, 1–60 ou 1–120.", "Encontre a pedra dourada com ?.", "Toque no número que falta."],
      examples: [{ label: "Passando por 40", detail: "38, 39, [40], 41, 42." }, { label: "Após 100", detail: "99, 100, [101], 102, 103." }],
      faqs: [{ q: "Por que até 120?", a: "Mostra que 101–120 seguem o mesmo padrão de 1–20." }, { q: "É igual a Sequências Numéricas?", a: "Não, este foca na ordem visual 1–120." }],
    },
    "skip-counting-hopper": {
      concept: "Contar de 2, 5 e 10 em 10 constrói a base da tabuada, das horas e do dinheiro.",
      steps: ["Escolha +2, +5 ou +10.", "Veja a regra de pulo.", "Toque na próxima folha."],
      examples: [{ label: "De 2 em 2", detail: "2 → 4 → 6 → 8 → 10." }, { label: "De 5 em 5", detail: "15 → 20 → 25 → 30." }],
      faqs: [{ q: "O que desenvolve?", a: "Multiplicação, soma mental e leitura do relógio." }, { q: "O nível Difícil varia?", a: "Sim, mistura passos e números maiores." }],
    },
    "number-crocodile-compare": {
      concept: "Os sinais <, = e > comparam valores: a boca do crocodilo vira sempre para o número maior.",
      steps: ["Escolha 1–10, 1–20 ou 1–100.", "Compare pontos ou barras de dezenas.", "Arraste ou escolha o sinal no centro."],
      examples: [{ label: "8 > 3", detail: "A boca aberta aponta para 8." }, { label: "45 < 54", detail: "4 dezenas é menor que 5 dezenas." }],
      faqs: [{ q: "Como lembrar < e >?", a: "O lado aberto fica sempre para o maior número." }, { q: "E até 100?", a: "Exibe barras de 10 e cubos de 1." }],
    },
    "ordinal-numbers-race": {
      concept: "Os números ordinais (1.º ao 10.º) mostram a posição de chegada, não a quantidade.",
      steps: ["Escolha 5, 8 ou 10 corredores.", "Toque em Iniciar corrida.", "Escolha o corredor da posição pedida."],
      examples: [{ label: "1.º vs 3.º", detail: "O mais próximo da linha é o 1.º." }, { label: "Cardinal vs ordinal", detail: "10 corredores; o último é o 10.º." }],
      faqs: [{ q: "Onde usamos ordinais?", a: "Em datas, andares, filas e classificações." }, { q: "Posso rever a corrida?", a: "Sim, toque em Correr de novo." }],
    },
  },
  "pt-pt": {
    "counting-basket-20": {
      concept: "A correspondência um a um e o quadro de dez reforçam a contagem até 20 em grupos de 5 e 10.",
      steps: ["Escolhe 1–5, 1–10 ou 1–20.", "Arrasta ou toca nos objetos para o cesto.", "Observa o quadro de dez e verifica."],
      examples: [{ label: "Objetivo 7", detail: "5 em cima + 2 em baixo = 7." }, { label: "Objetivo 14", detail: "1 quadro de 10 + 4 = 14." }],
      faqs: [{ q: "Porquê o quadro de dez?", a: "Prepara a soma e o cálculo mental." }, { q: "Funciona no telemóvel?", a: "Sim, arrastar ou tocar funcionam." }],
    },
    "number-sequence-path-120": {
      concept: "Contar até 120 consolida a passagem das dezenas e da centena (99→100→101).",
      steps: ["Escolhe 1–30, 1–60 ou 1–120.", "Procura a pedra dourada com ?.", "Toca no número em falta."],
      examples: [{ label: "Passagem dos 40", detail: "38, 39, [40], 41, 42." }, { label: "Depois de 100", detail: "99, 100, [101], 102, 103." }],
      faqs: [{ q: "Porquê até 120?", a: "Mostra que 101–120 espelham 1–20." }, { q: "Diferença para o jogo clássico?", a: "Este foca na contagem visual até 120." }],
    },
    "skip-counting-hopper": {
      concept: "Contar de 2, 5 e 10 em 10 prepara para a tabuada, o relógio e o dinheiro.",
      steps: ["Escolhe +2, +5 ou +10.", "Lê a regra de salto.", "Toca no nenúfar seguinte."],
      examples: [{ label: "De 2 em 2", detail: "2 → 4 → 6 → 8 → 10." }, { label: "De 5 em 5", detail: "15 → 20 → 25 → 30." }],
      faqs: [{ q: "Que competências trabalha?", a: "Multiplicação e cálculo mental rápido." }, { q: "O modo Difícil mistura saltos?", a: "Sim, com números iniciais maiores." }],
    },
    "number-crocodile-compare": {
      concept: "Os sinais <, = e > comparam números: a boca abre-se sempre para o maior.",
      steps: ["Escolhe 1–10, 1–20 ou 1–100.", "Compara pontos ou barras de dezenas.", "Coloca <, = ou > no centro."],
      examples: [{ label: "8 > 3", detail: "A boca vira para o 8." }, { label: "45 < 54", detail: "4 dezenas são menos que 5." }],
      faqs: [{ q: "Como recordar < e >?", a: "O lado aberto aponta sempre ao maior número." }, { q: "E até 100?", a: "Mostra barras de 10 e cubos de 1." }],
    },
    "ordinal-numbers-race": {
      concept: "Os números ordinais (1.º ao 10.º) indicam a ordem de chegada.",
      steps: ["Escolhe 5, 8 ou 10 corredores.", "Inicia a corrida.", "Toca no corredor do lugar pedido."],
      examples: [{ label: "1.º vs 3.º", detail: "O mais perto da meta é 1.º." }, { label: "Cardinal vs ordinal", detail: "10 corredores; o último é 10.º." }],
      faqs: [{ q: "Onde se usam ordinais?", a: "Datas, andares e classificações." }, { q: "Posso repetir a corrida?", a: "Sim, carrega em Correr novamente." }],
    },
  },
  tr: {
    "counting-basket-20": {
      concept: "Bire bir sayma ve onluk çerçeve, 20'ye kadar sayıları 5'li ve 10'lu gruplar hâlinde kavramayı sağlar.",
      steps: ["Seviye seçin: 1–5, 1–10 veya 1–20.", "Nesneleri sepete sürükleyin veya dokunun.", "Onluk çerçeveyi izleyip Kontrol Et'e basın."],
      examples: [{ label: "Hedef 7", detail: "Üst sırada 5 + altta 2 = 7." }, { label: "Hedef 14", detail: "1 tam onluk + 4 = 14." }],
      faqs: [{ q: "Neden onluk çerçeve?", a: "Toplama ve zihinden işlem becerisini güçlendirir." }, { q: "Telefonda oynanır mı?", a: "Evet, sürükleme ve tek dokunuş desteklenir." }],
    },
    "number-sequence-path-120": {
      concept: "120'ye kadar saymak, 29→30 ve 99→100→101 gibi basamak geçişlerini netleştirir.",
      steps: ["Aralık seçin: 1–30, 1–60 veya 1–120.", "Soru işaretli altın taşı bulun.", "Eksik sayıyı seçerek yolu tamamlayın."],
      examples: [{ label: "40 geçişi", detail: "38, 39, [40], 41, 42." }, { label: "100 sonrası", detail: "99, 100, [101], 102, 103." }],
      faqs: [{ q: "Neden 120?", a: "101–120 örüntüsünün 1–20 ile aynı olduğunu gösterir." }, { q: "Sayı Dizileri oyunundan farkı?", a: "Bu oyun 1–120 arası görsel sayma sırasına odaklanır." }],
    },
    "skip-counting-hopper": {
      concept: "2'şer, 5'er ve 10'ar ritmik sayma çarpım tablosunun, saatin ve para hesabının temelidir.",
      steps: ["Artışı seçin: +2, +5 veya +10.", "Kuralı okuyun.", "Doğru sıradaki nilüfere dokunun."],
      examples: [{ label: "2'şer sayma", detail: "2 → 4 → 6 → 8 → 10." }, { label: "5'er sayma", detail: "15 → 20 → 25 → 30." }],
      faqs: [{ q: "Hangi becerileri geliştirir?", a: "Çarpma, zihinden toplama ve saat okuma." }, { q: "Zor mod farklı mı?", a: "Evet, daha yüksek sayılardan karışık adımlar içerir." }],
    },
    "number-crocodile-compare": {
      concept: "<, = ve > işaretleri sayıları karşılaştırır; timsahın ağzı hep büyük sayıya açılır.",
      steps: ["Aralık seçin: 1–10, 1–20 veya 1–100.", "Noktaları veya onluk çubukları karşılaştırın.", "Doğru işareti ortaya sürükleyin veya seçin."],
      examples: [{ label: "8 > 3", detail: "Açık ağız büyük sayı olan 8'e döner." }, { label: "45 < 54", detail: "4 onluk, 5 onluktan küçüktür." }],
      faqs: [{ q: "< ve > nasıl hatırlanır?", a: "Geniş taraf her zaman büyük sayıya bakar." }, { q: "100'e kadar nasıl gösterilir?", a: "Onluk çubuklar ve birlik küplerle gösterilir." }],
    },
    "ordinal-numbers-race": {
      concept: "Sıra sayıları (1.–10.) miktarı değil yarışmadaki sırayı gösterir.",
      steps: ["5, 8 veya 10 yarışmacı seçin.", "Yarışı Başlat'a basın.", "İstenen sıradaki yarışmacıya dokunun."],
      examples: [{ label: "1. ve 3.", detail: "Çizgiye en yakın 1.'dir." }, { label: "Adet vs sıra", detail: "Toplam 10 koşucu vardır; sonuncu 10.'dur." }],
      faqs: [{ q: "Günlük hayatta nerede kullanılır?", a: "Tarihlerde, kat numaralarında ve sıralamalarda." }, { q: "Yarış tekrar izlenebilir mi?", a: "Evet, Tekrar Yarış'a dokunmanız yeterli." }],
    },
  },
  zh: {
    "counting-basket-20": {
      concept: "一一对应与十格阵能帮助孩子通过 5 和 10 的分组快速建立 20 以内的数感。",
      steps: ["选择难度：1–5、1–10 或 1–20。", "拖拽或点击物品放入篮子。", "观察十格阵并点击检查赢取星星。"],
      examples: [{ label: "目标 7", detail: "上排 5 个 + 下排 2 个 = 7。" }, { label: "目标 14", detail: "1 满格 10 个 + 4 个 = 14。" }],
      faqs: [{ q: "为什么用十格阵？", a: "它把数数和十进制结合，为加减心算打基础。" }, { q: "支持触屏吗？", a: "支持拖拽和单击两种操作方式。" }],
    },
    "number-sequence-path-120": {
      concept: "数到 120 能突破整十与整百的拐点（如 29→30、99→100→101）。",
      steps: ["选择范围：1–30、1–60 或 1–120。", "找到带问号的金色石子。", "点击正确数字补全小路。"],
      examples: [{ label: "跨过 40", detail: "38, 39, [40], 41, 42。" }, { label: "超过 100", detail: "99, 100, [101], 102, 103。" }],
      faqs: [{ q: "为什么延伸到 120？", a: "帮助理解 101–120 与 1–20 的重复规律。" }, { q: "和数列推理有什么区别？", a: "本题专注直观顺序数数，难度更适合启蒙。" }],
    },
    "skip-counting-hopper": {
      concept: "按 2、5、10 跳数是乘法口诀、看钟表分钟和快速数钱的基础。",
      steps: ["选择步长：+2、+5 或 +10。", "查看荷塘上方的跳数规则。", "点击下一片正确荷叶。"],
      examples: [{ label: "2 个一跳", detail: "2 → 4 → 6 → 8 → 10。" }, { label: "5 个一跳", detail: "15 → 20 → 25 → 30。" }],
      faqs: [{ q: "能提升什么能力？", a: "乘法流畅度、心算速度与时间观念。" }, { q: "挑战模式有什么不同？", a: "会混合 +2、+5、+10 并从更大数字开始。" }],
    },
    "number-crocodile-compare": {
      concept: "比较符号 <、=、> 可通过“鳄鱼大嘴永远朝向大数”轻松记忆。",
      steps: ["选择范围：1–10、1–20 或 1–100。", "观察点阵或十位棒与个位块。", "拖动或点击正确符号。"],
      examples: [{ label: "8 > 3", detail: "大嘴朝向更大的 8。" }, { label: "45 < 54", detail: "4 个十小于 5 个十。" }],
      faqs: [{ q: "怎么记住 < 和 >？", a: "开口永远对着较大的数字。" }, { q: "大数字怎么直观比较？", a: "用十位小棒和个位方块显示。" }],
    },
    "ordinal-numbers-race": {
      concept: "序数（第 1 到第 10）表示位置和名次，与表示总量的基数不同。",
      steps: ["选择 5、8 或 10 名选手。", "点击开始赛跑观看冲线。", "点击题目指定名次的选手。"],
      examples: [{ label: "第 1 与第 3", detail: "最先接近终点线的是第 1。" }, { label: "基数与序数", detail: "共有 10 名选手，最后一名是第 10。" }],
      faqs: [{ q: "生活中哪里用到序数？", a: "日期、楼层、排队和比赛名次。" }, { q: "可以重播比赛吗？", a: "可以，随时点击再跑一次。" }],
    },
  },
  ru: {
    "counting-basket-20": {
      concept: "Счёт один-к-одному и рамка десятков развивают чувство числа до 20 через группы по 5 и 10.",
      steps: ["Выберите уровень: 1–5, 1–10 или 1–20.", "Перетащите или нажмите на предметы.", "Сверьте рамку десятков и нажмите Проверить."],
      examples: [{ label: "Цель 7", detail: "5 в верхнем ряду + 2 в нижнем = 7." }, { label: "Цель 14", detail: "1 полная рамка из 10 + 4 = 14." }],
      faqs: [{ q: "Зачем нужна рамка десятков?", a: "Она помогает быстро освоить сложение и вычитание в уме." }, { q: "Работает ли на телефоне?", a: "Да, поддерживаются и перетаскивание, и касание." }],
    },
    "number-sequence-path-120": {
      concept: "Счёт до 120 закрепляет переход через десятки и сотню (29→30, 99→100→101).",
      steps: ["Выберите диапазон: 1–30, 1–60 или 1–120.", "Найдите золотой камень со знаком ?.", "Выберите пропущенное число."],
      examples: [{ label: "Переход через 40", detail: "38, 39, [40], 41, 42." }, { label: "После 100", detail: "99, 100, [101], 102, 103." }],
      faqs: [{ q: "Почему именно до 120?", a: "Показывает, как 101–120 повторяют 1–20." }, { q: "Чем отличается от Числовых рядов?", a: "Здесь тренируется наглядный счёт по порядку до 120." }],
    },
    "skip-counting-hopper": {
      concept: "Счёт шагами по 2, 5 и 10 — фундамент таблицы умножения, часов и счёта денег.",
      steps: ["Выберите шаг: +2, +5 или +10.", "Прочитайте правило над прудом.", "Нажмите на следующую верную кувшинку."],
      examples: [{ label: "Шаг +2", detail: "2 → 4 → 6 → 8 → 10." }, { label: "Шаг +5", detail: "15 → 20 → 25 → 30." }],
      faqs: [{ q: "Что развивает игра?", a: "Умножение, устный счёт и понимание времени." }, { q: "Есть ли смешанный режим?", a: "Да, сложный уровень чередует +2, +5 и +10." }],
    },
    "number-crocodile-compare": {
      concept: "Знаки <, = и > легко запомнить: рот крокодила всегда открыт в сторону большего числа.",
      steps: ["Выберите диапазон: 1–10, 1–20 или 1–100.", "Сравните точки или десятки и единицы.", "Перетащите или нажмите нужный знак."],
      examples: [{ label: "8 > 3", detail: "Открытый рот направлен к 8." }, { label: "45 < 54", detail: "4 десятка меньше, чем 5 десятков." }],
      faqs: [{ q: "Как не путать < и >?", a: "Широкая сторона всегда смотрит на большее число." }, { q: "Как показаны большие числа?", a: "Полосками десятков и кубиками единиц." }],
    },
    "ordinal-numbers-race": {
      concept: "Порядковые числа (с 1-го по 10-е) показывают позицию участника, а не количество.",
      steps: ["Выберите 5, 8 или 10 бегунов.", "Нажмите Старт забега.", "Укажите бегуна на нужном месте."],
      examples: [{ label: "1-й и 3-й", detail: "Ближайший к финишу — 1-й." }, { label: "Счёт и порядок", detail: "Всего 10 бегунов, последний — 10-й." }],
      faqs: [{ q: "Где нужны порядковые числа?", a: "В датах, этажах и турнирных таблицах." }, { q: "Можно пересмотреть финиш?", a: "Да, нажмите Забег снова." }],
    },
  },
  hi: {
    "counting-basket-20": {
      concept: "एक-से-एक मिलान और दस-फ़्रेम बच्चों को 5 और 10 के समूहों में 20 तक गिनना सिखाते हैं।",
      steps: ["स्तर चुनें: 1–5, 1–10 या 1–20।", "वस्तुओं को टोकरी में खींचें या टैप करें।", "दस-फ़्रेम देखकर जाँचें दबाएँ।"],
      examples: [{ label: "लक्ष्य 7", detail: "ऊपर 5 + नीचे 2 = 7।" }, { label: "लक्ष्य 14", detail: "1 पूरा दस-फ़्रेम + 4 = 14।" }],
      faqs: [{ q: "दस-फ़्रेम क्यों उपयोगी है?", a: "यह जोड़-घटाव और मानसिक गणित की नींव रखता है।" }, { q: "क्या मोबाइल पर चलेगा?", a: "हाँ, ड्रैग और टैप दोनों आसानी से काम करते हैं।" }],
    },
    "number-sequence-path-120": {
      concept: "120 तक गिनने से दहाई और सैकड़े के बदलाव (29→30, 99→100→101) स्पष्ट होते हैं।",
      steps: ["सीमा चुनें: 1–30, 1–60 या 1–120।", "? वाले सुनहरे पत्थर को पहचानें।", "सही संख्या दबाकर पथ पूरा करें।"],
      examples: [{ label: "40 का पार", detail: "38, 39, [40], 41, 42।" }, { label: "100 के बाद", detail: "99, 100, [101], 102, 103।" }],
      faqs: [{ q: "120 तक क्यों?", a: "यह दिखाता है कि 101–120 का पैटर्न 1–20 जैसा ही है।" }, { q: "क्लासिक गेम से अंतर?", a: "यह 1–120 की दृश्य गिनती पर केंद्रित है।" }],
    },
    "skip-counting-hopper": {
      concept: "2, 5 और 10 के अंतराल से गिनना पहाड़े, घड़ी और पैसे गिनने की बुनियाद है।",
      steps: ["कदम चुनें: +2, +5 या +10।", "नियम पढ़ें।", "अगले सही कमल के पत्ते को चुनें।"],
      examples: [{ label: "2 के अंतराल से", detail: "2 → 4 → 6 → 8 → 10।" }, { label: "5 के अंतराल से", detail: "15 → 20 → 25 → 30।" }],
      faqs: [{ q: "क्या कौशल बढ़ते हैं?", a: "गुणा, तेज़ मानसिक गणित और समय पहचान।" }, { q: "कठिन स्तर कैसा है?", a: "इसमें बड़ी संख्याओं से +2, +5, +10 मिले हुए हैं।" }],
    },
    "number-crocodile-compare": {
      concept: "<, = और > चिह्न तुलना दर्शाते हैं — मगरमच्छ का मुँह हमेशा बड़ी संख्या की ओर खुलता है।",
      steps: ["सीमा चुनें: 1–10, 1–20 या 1–100।", "बिंदुओं या दहाई-इकाई ब्लॉकों की तुलना करें।", "सही चिह्न को बीच में रखें या चुनें।"],
      examples: [{ label: "8 > 3", detail: "खुला मुँह बड़ी संख्या 8 की ओर रहता है।" }, { label: "45 < 54", detail: "4 दहाई, 5 दहाई से छोटी है।" }],
      faqs: [{ q: "< और > कैसे याद रखें?", a: "खुला हिस्सा हमेशा बड़ी संख्या की तरफ होता है।" }, { q: "बड़ी संख्याएँ कैसे दिखती हैं?", a: "दस की छड़ियों और एक के घनों के रूप में।" }],
    },
    "ordinal-numbers-race": {
      concept: "क्रमसूचक संख्याएँ (पहला से दसवाँ) मात्रा नहीं बल्कि स्थान व क्रम बताती हैं।",
      steps: ["5, 8 या 10 धावक चुनें।", "दौड़ शुरू करें दबाएँ।", "पूछे गए स्थान वाले धावक को चुनें।"],
      examples: [{ label: "पहला बनाम तीसरा", detail: "फिनिश लाइन के सबसे पास वाला पहला है।" }, { label: "संख्या बनाम क्रम", detail: "कुल 10 धावक; अंतिम दसवाँ है।" }],
      faqs: [{ q: "क्रमसूचक कहाँ काम आते हैं?", a: "तारीख़, मंज़िल और रैंकिंग बताने में।" }, { q: "क्या दौड़ दोबारा देख सकते हैं?", a: "हाँ, फिर दौड़ाएँ बटन दबाएँ।" }],
    },
  },
  ja: {
    "counting-basket-20": {
      concept: "1対1対応と10の枠により、5や10のまとまりで20までの数を直感的に捉えます。",
      steps: ["レベルを選ぶ：1–5・1–10・1–20。", "アイテムをカゴにドラッグまたはタップ。", "10の枠を確認してこたえ合わせ。"],
      examples: [{ label: "もくひょう 7", detail: "上段5＋下段2＝7。" }, { label: "もくひょう 14", detail: "10の枠1つ＋4＝14。" }],
      faqs: [{ q: "10の枠を使う理由は？", a: "たし算・ひき算や暗算の土台になるからです。" }, { q: "スマホでも遊べますか？", a: "はい、ドラッグもタップも対応しています。" }],
    },
    "number-sequence-path-120": {
      concept: "120まで数えることで、29→30や99→100→101といった位上がりが身につきます。",
      steps: ["範囲を選ぶ：1–30・1–60・1–120。", "？のついた金色の石を見つける。", "あてはまる数字をタップする。"],
      examples: [{ label: "40のまたぎ", detail: "38, 39, [40], 41, 42。" }, { label: "100のつぎ", detail: "99, 100, [101], 102, 103。" }],
      faqs: [{ q: "なぜ120まで？", a: "101–120が1–20と同じくり返しだと分かるからです。" }, { q: "数列パズルとの違いは？", a: "こちらは1〜120の順番を楽しく学ぶ入門ゲームです。" }],
    },
    "skip-counting-hopper": {
      concept: "2・5・10のとび数えは、かけ算九九・時計の読み方・お金の数え方の基礎です。",
      steps: ["ふえる数を選ぶ：+2・+5・+10。", "上のルールを見る。", "つぎの正しいハスの葉をタップ。"],
      examples: [{ label: "2とび", detail: "2 → 4 → 6 → 8 → 10。" }, { label: "5とび", detail: "15 → 20 → 25 → 30。" }],
      faqs: [{ q: "どんな力がつきますか？", a: "九九・暗算・時間の感覚が育ちます。" }, { q: "むずかしいモードは？", a: "大きな数から+2・+5・+10がまざって出題されます。" }],
    },
    "number-crocodile-compare": {
      concept: "不等号（<・=・>）は、ワニの口がいつも大きい数字に向かって開くと覚えると簡単です。",
      steps: ["範囲を選ぶ：1–10・1–20・1–100。", "ドットや10の束ブロックを見比べる。", "記号を真ん中へドラッグかタップ。"],
      examples: [{ label: "8 > 3", detail: "大きい8の方に口が開きます。" }, { label: "45 < 54", detail: "十の位を比べると4より5が大きいです。" }],
      faqs: [{ q: "記号の見分け方は？", a: "大きく開いた側がつねに大きい数字です。" }, { q: "100までの数はどう表示？", a: "10のぼうと1のブロックで表します。" }],
    },
    "ordinal-numbers-race": {
      concept: "順序数（1番目〜10番目）は「いくつ」ではなく「なん番目」を表します。",
      steps: ["人数を選ぶ：5・8・10人。", "レース開始を押してゴールを見る。", "聞かれた順位の選手をタップする。"],
      examples: [{ label: "1番目と3番目", detail: "ゴールに一番近いのが1番目です。" }, { label: "個数と順序", detail: "ぜんぶで10人、最後が10番目です。" }],
      faqs: [{ q: "日常でどこに使いますか？", a: "日付・階数・並び順などで毎日使います。" }, { q: "もう一度レースを見られる？", a: "はい、「もういちど走る」で再生できます。" }],
    },
  },
  ko: {
    "counting-basket-20": {
      concept: "일대일 대응과 10의 틀을 이용해 5와 10 묶음으로 20까지 수를 직관적으로 익힙니다.",
      steps: ["단계 선택: 1–5·1–10·1–20.", "아이템을 바구니에 끌거나 탭하세요.", "10의 틀을 확인하고 정답을 맞히세요."],
      examples: [{ label: "목표 7", detail: "윗줄 5 + 아랫줄 2 = 7." }, { label: "목표 14", detail: "10의 틀 1개 + 4 = 14." }],
      faqs: [{ q: "10의 틀을 쓰는 이유는?", a: "덧셈·뺄셈과 암산 감각의 탄탄한 기초가 되기 때문입니다." }, { q: "모바일에서도 되나요?", a: "네, 드래그와 탭을 모두 지원합니다." }],
    },
    "number-sequence-path-120": {
      concept: "120까지 세면서 29→30, 99→100→101 같은 자릿값 전환을 자연스럽게 익힙니다.",
      steps: ["범위 선택: 1–30·1–60·1–120.", "물음표가 붙은 황금 돌을 찾으세요.", "알맞은 숫자를 탭하세요."],
      examples: [{ label: "40 넘기기", detail: "38, 39, [40], 41, 42." }, { label: "100 다음", detail: "99, 100, [101], 102, 103." }],
      faqs: [{ q: "왜 120까지인가요?", a: "101–120이 1–20과 같은 패턴으로 반복됨을 알게 해줍니다." }, { q: "수열 퍼즐과 차이는?", a: "1~120 순서를 쉽고 재미있게 배우는 입문 게임입니다." }],
    },
    "skip-counting-hopper": {
      concept: "2·5·10 뛰어세기는 구구단, 시계 보기, 돈 세기의 기본 토대입니다.",
      steps: ["커지는 수 선택: +2·+5·+10.", "위쪽 규칙을 확인하세요.", "다음에 맞는 연잎을 탭하세요."],
      examples: [{ label: "2씩 뛰기", detail: "2 → 4 → 6 → 8 → 10." }, { label: "5씩 뛰기", detail: "15 → 20 → 25 → 30." }],
      faqs: [{ q: "어떤 능력이 길러지나요?", a: "구구단·암산·시간 감각이 함께 자랍니다." }, { q: "어려움 모드는?", a: "큰 수에서 +2·+5·+10이 섞여 나옵니다." }],
    },
    "number-crocodile-compare": {
      concept: "부등호(<·=·>)는 악어 입이 항상 더 큰 숫자 쪽으로 벌어진다고 기억하면 쉽습니다.",
      steps: ["범위 선택: 1–10·1–20·1–100.", "점이나 10묶음 블록을 비교하세요.", "기호를 가운데로 끌거나 탭하세요."],
      examples: [{ label: "8 > 3", detail: "큰 수 8 쪽으로 입이 열립니다." }, { label: "45 < 54", detail: "십의 자리 4보다 5가 더 큽니다." }],
      faqs: [{ q: "기호 구분 팁은?", a: "넓게 벌어진 쪽이 언제나 큰 숫자입니다." }, { q: "100까지는 어떻게 표시하나요?", a: "10막대와 1블록으로 보여줍니다." }],
    },
    "ordinal-numbers-race": {
      concept: "순서수(1번째~10번째)는 '몇 개'가 아니라 '몇 번째 위치'를 나타냅니다.",
      steps: ["인원 선택: 5·8·10명.", "경주 시작을 눌러 도착을 지켜보세요.", "물어본 순위의 선수를 탭하세요."],
      examples: [{ label: "1등과 3등", detail: "결승선에 가장 가까운 선수가 1번째입니다." }, { label: "개수와 순서", detail: "모두 10명이고 마지막이 10번째입니다." }],
      faqs: [{ q: "일상에서 어디에 쓰나요?", a: "날짜, 층수, 대기 줄 등에서 매일 씁니다." }, { q: "다시 볼 수 있나요?", a: "네, '다시 달리기'로 재생할 수 있습니다." }],
    },
  },
};

export function getMathGameGuide(
  slug: string,
  locale: LocaleCode
): MathGameGuideContent | null {
  if (!(slug in RELATED_CALCS_MAP)) return null;
  const typedSlug = slug as MathGameStage1Slug;
  if (locale === "it") {
    const it = getItalianMathGameGuide(slug, RELATED_CALCS_MAP[typedSlug], RELATED_GAMES_MAP[typedSlug]);
    if (it) return it;
  }
  if (locale === "bn") {
    const bn = getBengaliMathGameGuide(slug, RELATED_CALCS_MAP[typedSlug], RELATED_GAMES_MAP[typedSlug]);
    if (bn) return bn;
  }
  if (locale === "id") {
    const id = getIndonesianMathGameGuide(slug, RELATED_CALCS_MAP[typedSlug], RELATED_GAMES_MAP[typedSlug]);
    if (id) return id;
  }
  const core = GUIDES_BY_LOCALE[locale]?.[typedSlug] || GUIDES_BY_LOCALE.en[typedSlug];
  const labels = SECTION_LABELS[locale] || SECTION_LABELS.en;
  return {
    conceptHeading: labels.c,
    conceptBody: core.concept,
    howToHeading: labels.h,
    howToSteps: core.steps,
    examplesHeading: labels.e,
    examples: core.examples,
    faqHeading: labels.f,
    faqs: core.faqs,
    relatedCalcs: RELATED_CALCS_MAP[typedSlug],
    relatedGames: RELATED_GAMES_MAP[typedSlug],
  };
}
