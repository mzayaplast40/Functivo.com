import { getItalianMathGameGuide } from "@/i18n/it-math-games-guide-helper";
import { getBengaliMathGameGuide } from "@/i18n/bn-math-games-guide-helper";
import { getIndonesianMathGameGuide } from "@/i18n/id-math-games-guide-helper";
import type { LocaleCode } from "@/i18n/translations";
import type { MathGameGuideContent } from "@/i18n/math-games-stage1-guides";

type GuidePack = Omit<MathGameGuideContent, "relatedCalcs" | "relatedGames">;

const RELATED: Record<string, { relatedCalcs: string[]; relatedGames: string[] }> = {
  "place-value-hundreds-thousands": {
    relatedCalcs: ["base-number-converter", "roman-numeral-converter"],
    relatedGames: ["tens-and-ones-blocks", "ordering-two-digit-numbers", "number-sequence-path-120", "counting-basket-20"],
  },
  "rounding-roller-10-100": {
    relatedCalcs: ["percentage-ratio", "test-score-percentage"],
    relatedGames: ["place-value-hundreds-thousands", "ordering-two-digit-numbers", "number-crocodile-compare", "number-sequence-path-120"],
  },
  "even-odd-sorter": {
    relatedCalcs: ["gcd-lcm-prime-factors", "fraction-decimal-percent"],
    relatedGames: ["skip-counting-hopper", "growing-number-patterns", "counting-basket-20", "number-sequences"],
  },
  "repeating-patterns-builder": {
    relatedCalcs: ["golden-ratio-phi", "aspect-ratio"],
    relatedGames: ["growing-number-patterns", "skip-counting-hopper", "ordinal-numbers-race", "memory-match"],
  },
  "growing-number-patterns": {
    relatedCalcs: ["scientific-functions", "gcd-lcm-prime-factors"],
    relatedGames: ["repeating-patterns-builder", "skip-counting-hopper", "number-sequence-path-120", "number-sequences"],
  },
};

const EN: Record<string, GuidePack> = {
  "place-value-hundreds-thousands": {
    conceptHeading: "Math Concept: Place Value to 1,000+",
    conceptBody: "Every digit in a multi-digit number carries a value multiplied by its position: ones (×1), tens (×10), hundreds (×100), and thousands (×1,000). Expanded form splits a number into the sum of those parts.",
    howToHeading: "How to Play",
    howToSteps: [
      "Read the target number shown in the top banner.",
      "Tap +1000, +100, +10, or +1 buttons to place matching blocks in each column.",
      "Watch the live expanded-form sum update as you build.",
      "Press Check when your blocks equal the target across 5 rounds.",
    ],
    examplesHeading: "Examples",
    examples: [
      { label: "342 = 300 + 40 + 2", detail: "3 hundreds flats, 4 tens rods, and 2 unit cubes." },
      { label: "2,405 = 2000 + 400 + 0 + 5", detail: "Zero holds the tens place so 4 stays in the hundreds place." },
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      { q: "Why is zero important in place value?", a: "Zero acts as a placeholder so neighboring digits keep their true value (e.g., 2,050 is different from 250)." },
      { q: "What changes across difficulty levels?", a: "Easy focuses on 3-digit numbers (100–499), Medium goes up to 999, and Hard introduces thousands (1,000–4,999)." },
    ],
  },
  "rounding-roller-10-100": {
    conceptHeading: "Math Concept: Rounding to 10 & 100",
    conceptBody: "Rounding replaces a number with its nearest multiple of 10 or 100 to make mental estimation fast. On a curved number line, numbers below the midpoint roll back down, while numbers at or above the midpoint roll forward.",
    howToHeading: "How to Play",
    howToSteps: [
      "Check whether the round asks for the nearest 10 or nearest 100.",
      "Look at the ball's position relative to the midpoint flag (ending in 5 or 50).",
      "Tap the landmark circle (lower or upper multiple) where the ball rolls.",
      "Complete 5 rounds to earn up to 3 stars and track your time.",
    ],
    examplesHeading: "Examples",
    examples: [
      { label: "47 → 50 (nearest 10)", detail: "47 sits above midpoint 45, so it rolls forward to 50." },
      { label: "340 → 300 (nearest 100)", detail: "340 is below midpoint 350, so it rolls back to 300." },
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      { q: "What happens when a number lands exactly on 5 or 50?", a: "By standard rounding (round half up), numbers right on the midpoint always round upward to the larger multiple." },
      { q: "Can I practice both 10s and 100s?", a: "Yes — Easy rounds to 10, Medium rounds to 100, and Hard mixes both with larger 3-digit numbers." },
    ],
  },
  "even-odd-sorter": {
    conceptHeading: "Math Concept: Even & Odd Numbers",
    conceptBody: "An even number splits into two equal whole groups and always ends in 0, 2, 4, 6, or 8. An odd number leaves one leftover when paired and always ends in 1, 3, 5, 7, or 9 — no matter how many digits it has.",
    howToHeading: "How to Play",
    howToSteps: [
      "Look closely at the highlighted ones (last) digit of the active number orb.",
      "Tap the EVEN bin if it ends in 0, 2, 4, 6, or 8.",
      "Tap the ODD bin if it ends in 1, 3, 5, 7, or 9.",
      "Sort all 5 numbers accurately to win stars (use the optional timer for speed drills!).",
    ],
    examplesHeading: "Examples",
    examples: [
      { label: "248 → Even", detail: "Even with three digits, the last digit 8 proves 248 is even." },
      { label: "715 → Odd", detail: "The final digit 5 is odd, leaving 1 unpaired item." },
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      { q: "Is zero even or odd?", a: "Zero is even because 0 ÷ 2 = 0 with no remainder, and numbers ending in 0 like 10, 20, and 100 are even." },
      { q: "Do I need to check the hundreds or tens digits?", a: "No! Only the ones digit determines whether any whole number is even or odd." },
    ],
  },
  "repeating-patterns-builder": {
    conceptHeading: "Math Concept: Repeating Patterns (Core Unit)",
    conceptBody: "A repeating pattern is built from a fixed core unit — such as AB, AAB, ABC, or AABB — that repeats over and over in the exact same order. Finding the core lets you predict what comes next.",
    howToHeading: "How to Play",
    howToSteps: [
      "Scan the illustrated sequence of colored shapes or numbers from left to right.",
      "Spot the shortest group of items that repeats identically.",
      "Select the tile that belongs in the dashed ? slot.",
      "Finish 5 sequences across Easy (AB/ABB), Medium (ABC/AAB), or Hard (ABCD/numeric).",
    ],
    examplesHeading: "Examples",
    examples: [
      { label: "● ▲ ● ▲ ● ?", detail: "Core unit is (● ▲), so the next item is ▲." },
      { label: "2, 5, 8, 2, 5, ?", detail: "Core unit is (2, 5, 8), so the missing value is 8." },
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      { q: "How are repeating patterns different from growing patterns?", a: "Repeating patterns cycle through the same core forever, while growing patterns increase or change by a rule each step." },
      { q: "Does this support keyboard or touch?", a: "Yes — all pattern choices are large touch-friendly buttons that work cleanly on phones, tablets, and desktops." },
    ],
  },
  "growing-number-patterns": {
    conceptHeading: "Math Concept: Growing Number Patterns",
    conceptBody: "In a growing pattern, each term changes by a consistent mathematical rule — such as adding +3, adding +7, or multiplying ×2. Checking the gap between consecutive numbers reveals the rule.",
    howToHeading: "How to Play",
    howToSteps: [
      "Compare two neighboring numbers in the ascending bar sequence.",
      "Choose the correct growth rule (e.g., +4 or ×2) if prompted.",
      "Apply that rule to the last visible bar to pick the next number.",
      "Complete 5 rounds to unlock 3 stars and move to harder rules.",
    ],
    examplesHeading: "Examples",
    examples: [
      { label: "3, 7, 11, 15, ?", detail: "Each step adds +4, so 15 + 4 = 19." },
      { label: "2, 4, 8, 16, ?", detail: "Each step multiplies by ×2, so 16 × 2 = 32." },
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      { q: "How can I quickly identify the rule?", a: "Subtract the first number from the second and check whether the same difference works between the next pair; if not, test doubling (×2)." },
      { q: "What rules appear in Hard mode?", a: "Hard mode mixes larger addition steps (+6 to +12) and doubling/tripling rules (×2, ×3)." },
    ],
  },
};

const AR: Record<string, GuidePack> = {
  "place-value-hundreds-thousands": {
    conceptHeading: "المفهوم الرياضي: القيمة المكانية للمئات والآلاف",
    conceptBody: "تتحدد قيمة كل رقم في العدد حسب منزلته: الآحاد (×1)، والعشرات (×10)، والمئات (×100)، والآلاف (×1000). وتقوم الصيغة الممتدة بتفكيك العدد إلى مجموع قيم منازله.",
    howToHeading: "طريقة اللعب",
    howToSteps: [
      "اقرأ العدد المطلوب في الشريط العلوي.",
      "اضغط أزرار +1000 و+100 و+10 و+1 لإضافة المكعبات المناسبة لكل عمود.",
      "تابع الصيغة الممتدة والمجموع المباشر أثناء البناء.",
      "اضغط «تحقق» عندما تطابق مكعباتك العدد المطلوب في الجولات الخمس.",
    ],
    examplesHeading: "أمثلة توضيحية",
    examples: [
      { label: "342 = 300 + 40 + 2", detail: "3 ألواح مئات و4 أعمدة عشرات ومكعبان آحاد." },
      { label: "2,405 = 2000 + 400 + 0 + 5", detail: "الصفر يحفظ منزلة العشرات حتى تبقى 4 في المئات." },
    ],
    faqHeading: "الأسئلة الشائعة",
    faqs: [
      { q: "لماذا يعد الصفر مهمًا في القيمة المكانية؟", a: "يعمل الصفر كحافظ للمنزلة لكي تحتفظ الأرقام المجاورة بقيمتها الحقيقية (فمثلاً 2,050 يختلف عن 250)." },
      { q: "ما الفرق بين مستويات الصعوبة؟", a: "السهل يركز على 3 أرقام (100–499)، والمتوسط حتى 999، والصعب يدخل منزلة الآلاف (1,000–4,999)." },
    ],
  },
  "rounding-roller-10-100": {
    conceptHeading: "المفهوم الرياضي: التقريب لأقرب 10 و100",
    conceptBody: "يساعد التقريب على استبدال العدد بأقرب مضاعف للعدد 10 أو 100 لتسهيل التقدير الذهني. فوق منحنى خط الأعداد، تتدحرج الأعداد الأقل من المنتصف نحو الخلف، أما المنتصف فأكثر فتتدحرج للأمام.",
    howToHeading: "طريقة اللعب",
    howToSteps: [
      "تحقق مما إذا كان السؤال يطلب التقريب لأقرب 10 أو لأقرب 100.",
      "راقب موقع الكرة مقارنةً بعلامة المنتصف (التي تنتهي بـ 5 أو 50).",
      "اضغط الدائرة المناسبة (المضاعف الأصغر أو الأكبر) التي تهبط نحوها الكرة.",
      "أكمل 5 جولات لكسب 3 نجوم مع إمكانية تشغيل المؤقت الاختياري.",
    ],
    examplesHeading: "أمثلة توضيحية",
    examples: [
      { label: "47 → 50 (لأقرب 10)", detail: "العدد 47 أعلى من المنتصف 45 لذلك يتدحرج نحو 50." },
      { label: "340 → 300 (لأقرب 100)", detail: "العدد 340 أقل من المنتصف 350 لذلك يعود نحو 300." },
    ],
    faqHeading: "الأسئلة الشائعة",
    faqs: [
      { q: "ماذا يحدث عندما يقع العدد في المنتصف تمامًا (5 أو 50)؟", a: "وفق قاعدة التقريب القياسية، يُقرَّب المنتصف دائمًا للأعلى نحو المضاعف الأكبر." },
      { q: "هل يمكن التدرب على التقريب لـ 10 و100 معًا؟", a: "نعم، المستوى السهل لأقرب 10، والمتوسط لأقرب 100، والصعب يمزج الاثنين مع أعداد أكبر." },
    ],
  },
  "even-odd-sorter": {
    conceptHeading: "المفهوم الرياضي: الأعداد الزوجية والفردية",
    conceptBody: "العدد الزوجي ينقسم إلى مجموعتين متساويتين وينتهي دائمًا بـ 0 أو 2 أو 4 أو 6 أو 8. أما العدد الفردي فيبقى منه واحد عند التقسيم وينتهي دائمًا بـ 1 أو 3 أو 5 أو 7 أو 9 مهما بلغ عدد منازله.",
    howToHeading: "طريقة اللعب",
    howToSteps: [
      "انظر إلى رقم الآحاد (الرقم الأخير) المميّز داخل كرة العدد.",
      "اضغط صندوق «زوجي» إذا انتهى العدد بـ 0 أو 2 أو 4 أو 6 أو 8.",
      "اضغط صندوق «فردي» إذا انتهى العدد بـ 1 أو 3 أو 5 أو 7 أو 9.",
      "صنّف الجولات الخمس بدقة للفوز بالنجوم وتجربة تحدي المؤقت.",
    ],
    examplesHeading: "أمثلة توضيحية",
    examples: [
      { label: "248 → زوجي", detail: "رغم أنه من 3 منازل، يكفي رقم الآحاد 8 لإثبات أنه زوجي." },
      { label: "715 → فردي", detail: "رقم الآحاد 5 فردي، لذلك العدد كله فردي." },
    ],
    faqHeading: "الأسئلة الشائعة",
    faqs: [
      { q: "هل الصفر عدد زوجي أم فردي؟", a: "الصفر عدد زوجي لأن 0 ÷ 2 = 0 دون باقٍ، ولذلك كل عدد ينتهي بصفر مثل 10 و20 و100 زوجي." },
      { q: "هل أحتاج لفحص خانة المئات أو العشرات؟", a: "لا، رقم الآحاد وحده يحدد إن كان العدد الصحيح زوجيًا أم فرديًا." },
    ],
  },
  "repeating-patterns-builder": {
    conceptHeading: "المفهوم الرياضي: الأنماط المتكررة (وحدة التكرار)",
    conceptBody: "يتكون النمط المتكرر من وحدة أساسية ثابتة مثل AB أو AAB أو ABC تتكرر بنفس الترتيب باستمرار. اكتشاف هذه الوحدة يمكّنك من التنبؤ بالعنصر التالي بسهولة.",
    howToHeading: "طريقة اللعب",
    howToSteps: [
      "تأمل تسلسل الأشكال الملونة أو الأرقام من اليسار إلى اليمين.",
      "حدد أقصر مجموعة عناصر تتكرر بنفس الترتيب تمامًا.",
      "اختر البطاقة المناسبة لملء الخانة المفقودة (؟).",
      "أكمل 5 سلاسل عبر المستويات السهل والمتوسط والصعب.",
    ],
    examplesHeading: "أمثلة توضيحية",
    examples: [
      { label: "● ▲ ● ▲ ● ؟", detail: "وحدة التكرار هي (● ▲)، لذا العنصر التالي هو ▲." },
      { label: "2, 5, 8, 2, 5, ؟", detail: "وحدة التكرار هي (2, 5, 8)، لذا العدد الناقص هو 8." },
    ],
    faqHeading: "الأسئلة الشائعة",
    faqs: [
      { q: "ما الفرق بين النمط المتكرر والنمط المتزايد؟", a: "المتكرر يعيد نفس الوحدة إلى الأبد، بينما المتزايد يتغير بقاعدة حسابية مثل +4 أو ×2 في كل خطوة." },
      { q: "هل تعمل اللعبة بسهولة باللمس على الهواتف؟", a: "نعم، جميع الخيارات مصممة بأزرار لمس كبيرة واضحة للهواتف والأجهزة اللوحية والحواسيب." },
    ],
  },
  "growing-number-patterns": {
    conceptHeading: "المفهوم الرياضي: الأنماط المتزايدة والقواعد",
    conceptBody: "في النمط المتزايد، يتغير كل حد وفق قاعدة رياضية ثابتة مثل إضافة +3 أو المضاعفة ×2. وتساعد مقارنة الفرق بين عددين متتاليين في اكتشاف القاعدة سريعًا.",
    howToHeading: "طريقة اللعب",
    howToSteps: [
      "قارن بين عمودين متجاورين في السلسلة التصاعدية.",
      "حدد قاعدة الزيادة الصحيحة (مثل +4 أو ×2) عند ظهور سؤال القاعدة.",
      "طبّق القاعدة على آخر عدد معروض لاختيار الحد التالي.",
      "أنهِ 5 جولات للحصول على 3 نجوم والانتقال للمستوى التالي.",
    ],
    examplesHeading: "أمثلة توضيحية",
    examples: [
      { label: "3, 7, 11, 15, ؟", detail: "كل خطوة تضيف +4، إذن 15 + 4 = 19." },
      { label: "2, 4, 8, 16, ؟", detail: "كل خطوة تضرب ×2، إذن 16 × 2 = 32." },
    ],
    faqHeading: "الأسئلة الشائعة",
    faqs: [
      { q: "كيف أكتشف القاعدة بسرعة؟", a: "اطرح العدد الأول من الثاني وتحقق من ثبات الفرق؛ وإذا تغيّر الفرق فجرّب الضرب في 2 أو 3." },
      { q: "ما القواعد الموجودة في المستوى الصعب؟", a: "يمزج المستوى الصعب خطوات جمع أكبر (+6 إلى +12) مع قواعد المضاعفة (×2 و×3)." },
    ],
  },
};

const SHORT_LOCALES: Partial<Record<LocaleCode, {
  conceptH: string;
  howH: string;
  exH: string;
  faqH: string;
  stepTemplate: (title: string) => string[];
  faqQ1: string;
  faqQ2: string;
  faqA2: string;
  entries: Record<string, { concept: string; ex1: [string, string]; ex2: [string, string]; a1: string }>;
}>> = {
  es: {
    conceptH: "Concepto matemático",
    howH: "Cómo jugar",
    exH: "Ejemplos",
    faqH: "Preguntas frecuentes",
    stepTemplate: () => [
      "Observa el reto visual en la pantalla.",
      "Elige el nivel Fácil, Medio o Difícil.",
      "Aplica la regla con botones táctiles grandes.",
      "Completa 5 rondas para ganar hasta 3 estrellas.",
    ],
    faqQ1: "¿Cómo funciona la regla principal?",
    faqQ2: "¿Funciona sin conexión en el navegador?",
    faqA2: "Sí, el juego se ejecuta 100 % localmente en tu navegador con reinicio y cronómetro opcional.",
    entries: {
      "place-value-hundreds-thousands": { concept: "Cada dígito vale según su posición: millares (×1000), centenas (×100), decenas (×10) y unidades (×1).", ex1: ["342 = 300 + 40 + 2", "3 centenas, 4 decenas y 2 unidades."], ex2: ["2,405 = 2000 + 400 + 0 + 5", "El cero conserva la posición de las decenas."], a1: "El cero mantiene el valor de las demás cifras en su lugar." },
      "rounding-roller-10-100": { concept: "Redondear acerca un número al múltiplo de 10 o 100 más próximo usando el punto medio (5 o 50).", ex1: ["47 → 50", "47 supera el medio 45."], ex2: ["340 → 300", "340 queda bajo el medio 350."], a1: "Cuando termina exactamente en 5 o 50, se redondea hacia arriba." },
      "even-odd-sorter": { concept: "Los números pares terminan en 0, 2, 4, 6 u 8; los impares terminan en 1, 3, 5, 7 o 9.", ex1: ["248 → Par", "Termina en 8."], ex2: ["715 → Impar", "Termina en 5."], a1: "Solo el último dígito determina si un entero es par o impar." },
      "repeating-patterns-builder": { concept: "Un patrón repetitivo repite el mismo bloque base (AB, ABC, AAB) una y otra vez.", ex1: ["● ▲ ● ▲ ● ?", "La base es (● ▲), sigue ▲."], ex2: ["2, 5, 8, 2, 5, ?", "Falta el 8."], a1: "Identifica la secuencia más corta que se repite idéntica." },
      "growing-number-patterns": { concept: "Los patrones crecientes avanzan mediante una regla constante como +4 o ×2.", ex1: ["3, 7, 11, 15, ?", "Suma +4 → 19."], ex2: ["2, 4, 8, 16, ?", "Multiplica ×2 → 32."], a1: "Resta dos términos seguidos o prueba duplicar para hallar la regla." },
    },
  },
  fr: {
    conceptH: "Concept mathématique",
    howH: "Comment jouer",
    exH: "Exemples",
    faqH: "Questions fréquentes",
    stepTemplate: () => [
      "Observe la consigne visuelle affichée.",
      "Choisis entre Facile, Moyen ou Difficile.",
      "Réponds à l'aide des grands boutons tactiles.",
      "Termine 5 manches pour gagner jusqu'à 3 étoiles.",
    ],
    faqQ1: "Quelle est la règle essentielle ?",
    faqQ2: "Le jeu fonctionne-t-il sans compte ?",
    faqA2: "Oui, tout tourne localement dans votre navigateur avec chrono optionnel et remise à zéro.",
    entries: {
      "place-value-hundreds-thousands": { concept: "Chaque chiffre dépend de son rang : milliers (×1000), centaines (×100), dizaines (×10) et unités (×1).", ex1: ["342 = 300 + 40 + 2", "3 centaines, 4 dizaines, 2 unités."], ex2: ["2 405 = 2000 + 400 + 0 + 5", "Le zéro garde la place des dizaines."], a1: "Le zéro sert de repère pour ne pas décaler les autres chiffres." },
      "rounding-roller-10-100": { concept: "Arrondir remplace un nombre par la dizaine ou centaine la plus proche selon le milieu (5 ou 50).", ex1: ["47 → 50", "47 dépasse le milieu 45."], ex2: ["340 → 300", "340 est sous le milieu 350."], a1: "Au milieu exact (5 ou 50), on arrondit vers le haut." },
      "even-odd-sorter": { concept: "Un nombre pair finit par 0, 2, 4, 6 ou 8 ; un nombre impair finit par 1, 3, 5, 7 ou 9.", ex1: ["248 → Pair", "Dernier chiffre 8."], ex2: ["715 → Impair", "Dernier chiffre 5."], a1: "Seul le chiffre des unités décide de la parité." },
      "repeating-patterns-builder": { concept: "Un motif répétitif boucle sans cesse sur le même noyau (AB, ABC, AAB).", ex1: ["● ▲ ● ▲ ● ?", "Noyau (● ▲) → ▲."], ex2: ["2, 5, 8, 2, 5, ?", "Le nombre manquant est 8."], a1: "Repère le plus petit groupe qui se répète à l'identique." },
      "growing-number-patterns": { concept: "Une suite croissante applique une règle fixe comme +4 ou ×2 à chaque étape.", ex1: ["3, 7, 11, 15, ?", "Règle +4 → 19."], ex2: ["2, 4, 8, 16, ?", "Règle ×2 → 32."], a1: "Calcule l'écart entre deux nombres voisins pour révéler la règle." },
    },
  },
  de: {
    conceptH: "Mathematisches Konzept",
    howH: "Spielanleitung",
    exH: "Beispiele",
    faqH: "Häufige Fragen",
    stepTemplate: () => [
      "Lies die visuelle Aufgabe im Spielfeld.",
      "Wähle Leicht, Mittel oder Schwer.",
      "Tippe auf die großen Antwortflächen.",
      "Meistere 5 Runden für bis zu 3 Sterne.",
    ],
    faqQ1: "Was ist die wichtigste Regel?",
    faqQ2: "Läuft das Spiel direkt im Browser?",
    faqA2: "Ja, 100 % lokal ohne Anmeldung, mit Reset-Button und optionalem Timer.",
    entries: {
      "place-value-hundreds-thousands": { concept: "Jede Ziffer erhält ihren Wert durch die Stelle: Tausender, Hunderter, Zehner und Einer.", ex1: ["342 = 300 + 40 + 2", "3 Hunderter, 4 Zehner, 2 Einer."], ex2: ["2.405 = 2000 + 400 + 0 + 5", "Die Null hält den Zehnerplatz frei."], a1: "Die Null sichert die Stellenwerte der anderen Ziffern." },
      "rounding-roller-10-100": { concept: "Beim Runden sucht man den nächsten Zehner oder Hunderter rund um die Mitte (5 oder 50).", ex1: ["47 → 50", "47 liegt über 45."], ex2: ["340 → 300", "340 liegt unter 350."], a1: "Genau in der Mitte (5/50) wird aufgerundet." },
      "even-odd-sorter": { concept: "Gerade Zahlen enden auf 0, 2, 4, 6 oder 8; ungerade auf 1, 3, 5, 7 oder 9.", ex1: ["248 → Gerade", "Endziffer 8."], ex2: ["715 → Ungerade", "Endziffer 5."], a1: "Nur die letzte Ziffer entscheidet über gerade oder ungerade." },
      "repeating-patterns-builder": { concept: "Wiederkehrende Muster wiederholen denselben Kernblock (AB, ABC, AAB).", ex1: ["● ▲ ● ▲ ● ?", "Kern (● ▲) → ▲."], ex2: ["2, 5, 8, 2, 5, ?", "Es fehlt die 8."], a1: "Suche die kürzeste Gruppe, die exakt wiederkehrt." },
      "growing-number-patterns": { concept: "Wachsende Muster folgen einer festen Rechenregel wie +4 oder ×2.", ex1: ["3, 7, 11, 15, ?", "Regel +4 → 19."], ex2: ["2, 4, 8, 16, ?", "Regel ×2 → 32."], a1: "Vergleiche benachbarte Zahlen, um Differenz oder Faktor zu finden." },
    },
  },
  pt: {
    conceptH: "Conceito matemático",
    howH: "Como jogar",
    exH: "Exemplos",
    faqH: "Perguntas frequentes",
    stepTemplate: () => [
      "Observe o desafio visual na tela.",
      "Escolha Fácil, Médio ou Difícil.",
      "Use os botões grandes para responder.",
      "Complete 5 rodadas para ganhar até 3 estrelas.",
    ],
    faqQ1: "Qual é a regra principal?",
    faqQ2: "Funciona direto no navegador?",
    faqA2: "Sim, executa 100% localmente com cronômetro opcional e botão Reset.",
    entries: {
      "place-value-hundreds-thousands": { concept: "Cada algarismo muda de valor conforme sua posição: milhar, centena, dezena e unidade.", ex1: ["342 = 300 + 40 + 2", "3 centenas, 4 dezenas e 2 unidades."], ex2: ["2.405 = 2000 + 400 + 0 + 5", "O zero guarda a casa das dezenas."], a1: "O zero evita que os demais dígitos mudem de valor." },
      "rounding-roller-10-100": { concept: "Arredondar aproxima o número da dezena ou centena mais próxima usando o meio (5 ou 50).", ex1: ["47 → 50", "47 passa do meio 45."], ex2: ["340 → 300", "340 fica abaixo de 350."], a1: "Exatamente no meio (5 ou 50), arredonda-se para cima." },
      "even-odd-sorter": { concept: "Números pares terminam em 0, 2, 4, 6 ou 8; ímpares terminam em 1, 3, 5, 7 ou 9.", ex1: ["248 → Par", "Termina em 8."], ex2: ["715 → Ímpar", "Termina em 5."], a1: "Apenas o algarismo das unidades define par ou ímpar." },
      "repeating-patterns-builder": { concept: "Um padrão repetitivo repete sempre a mesma base (AB, ABC, AAB).", ex1: ["● ▲ ● ▲ ● ?", "Base (● ▲) → ▲."], ex2: ["2, 5, 8, 2, 5, ?", "Falta o 8."], a1: "Encontre o menor grupo que se repete sem mudar." },
      "growing-number-patterns": { concept: "Padrões crescentes seguem uma regra fixa como +4 ou ×2.", ex1: ["3, 7, 11, 15, ?", "Soma +4 → 19."], ex2: ["2, 4, 8, 16, ?", "Dobra ×2 → 32."], a1: "Subtraia dois termos vizinhos ou teste multiplicar por 2." },
    },
  },
  "pt-pt": {
    conceptH: "Conceito matemático",
    howH: "Como jogar",
    exH: "Exemplos",
    faqH: "Perguntas frequentes",
    stepTemplate: () => [
      "Observa o desafio visual no ecrã.",
      "Escolhe Fácil, Médio ou Difícil.",
      "Usa os botões táteis grandes para responder.",
      "Conclui 5 rondas para ganhar até 3 estrelas.",
    ],
    faqQ1: "Qual é a regra essencial?",
    faqQ2: "Funciona diretamente no navegador?",
    faqA2: "Sim, corre localmente com cronómetro opcional e botão de reinício.",
    entries: {
      "place-value-hundreds-thousands": { concept: "Cada algarismo tem valor consoante a sua ordem: milhares, centenas, dezenas e unidades.", ex1: ["342 = 300 + 40 + 2", "3 centenas, 4 dezenas e 2 unidades."], ex2: ["2405 = 2000 + 400 + 0 + 5", "O zero mantém a ordem das dezenas."], a1: "O zero assegura que os outros dígitos mantêm o seu valor." },
      "rounding-roller-10-100": { concept: "Arredondar aproxima um número da dezena ou centena mais próxima face ao meio (5 ou 50).", ex1: ["47 → 50", "Acima de 45."], ex2: ["340 → 300", "Abaixo de 350."], a1: "No ponto médio exato (5 ou 50) arredonda-se para cima." },
      "even-odd-sorter": { concept: "Os pares acabam em 0, 2, 4, 6 ou 8; os ímpares acabam em 1, 3, 5, 7 ou 9.", ex1: ["248 → Par", "Acaba em 8."], ex2: ["715 → Ímpar", "Acaba em 5."], a1: "Basta olhar para o algarismo das unidades." },
      "repeating-patterns-builder": { concept: "Um padrão repetitivo repete sempre o mesmo núcleo (AB, ABC, AAB).", ex1: ["● ▲ ● ▲ ● ?", "Núcleo (● ▲) → ▲."], ex2: ["2, 5, 8, 2, 5, ?", "Falta o 8."], a1: "Identifica o menor bloco que se repete." },
      "growing-number-patterns": { concept: "As sequências crescentes seguem uma regra fixa como +4 ou ×2.", ex1: ["3, 7, 11, 15, ?", "Regra +4 → 19."], ex2: ["2, 4, 8, 16, ?", "Regra ×2 → 32."], a1: "Calcula a diferença entre termos consecutivos." },
    },
  },
  tr: {
    conceptH: "Matematik Kavramı",
    howH: "Nasıl Oynanır",
    exH: "Örnekler",
    faqH: "Sıkça Sorulan Sorular",
    stepTemplate: () => [
      "Ekrandaki görsel soruyu incele.",
      "Kolay, Orta veya Zor seviyeyi seç.",
      "Büyük dokunmatik düğmelerle yanıtla.",
      "3 yıldıza kadar kazanmak için 5 turu tamamla.",
    ],
    faqQ1: "Temel kural nedir?",
    faqQ2: "Tarayıcıda ücretsiz ve yerel çalışır mı?",
    faqA2: "Evet, hesap gerekmeden isteğe bağlı sayaç ve sıfırlama düğmesiyle yerel çalışır.",
    entries: {
      "place-value-hundreds-thousands": { concept: "Her rakam bulunduğu basamağa göre değer alır: binlik, yüzlük, onluk ve birlik.", ex1: ["342 = 300 + 40 + 2", "3 yüzlük, 4 onluk, 2 birlik."], ex2: ["2.405 = 2000 + 400 + 0 + 5", "Sıfır onluk basamağını korur."], a1: "Sıfır yer tutucu olarak diğer rakamların değerini korur." },
      "rounding-roller-10-100": { concept: "Yuvarlama, orta noktayı (5 veya 50) kullanarak sayıyı en yakın 10'a veya 100'e taşır.", ex1: ["47 → 50", "45 orta noktasının üstünde."], ex2: ["340 → 300", "350 orta noktasının altında."], a1: "Tam ortadaki sayılar (5/50) yukarı yuvarlanır." },
      "even-odd-sorter": { concept: "Çift sayılar 0, 2, 4, 6, 8 ile; tek sayılar 1, 3, 5, 7, 9 ile biter.", ex1: ["248 → Çift", "Son rakam 8."], ex2: ["715 → Tek", "Son rakam 5."], a1: "Yalnızca birler basamağına bakmak yeterlidir." },
      "repeating-patterns-builder": { concept: "Tekrarlayan örüntüler aynı çekirdek diziyi (AB, ABC, AAB) tekrar eder.", ex1: ["● ▲ ● ▲ ● ?", "Çekirdek (● ▲) → ▲."], ex2: ["2, 5, 8, 2, 5, ?", "Eksik sayı 8."], a1: "Aynı kalan en kısa grubu bulun." },
      "growing-number-patterns": { concept: "Büyüyen örüntüler +4 veya ×2 gibi sabit bir kural izler.", ex1: ["3, 7, 11, 15, ?", "Kural +4 → 19."], ex2: ["2, 4, 8, 16, ?", "Kural ×2 → 32."], a1: "Ardışık iki terim arasındaki farkı veya katı kontrol edin." },
    },
  },
  zh: {
    conceptH: "数学概念",
    howH: "玩法说明",
    exH: "示例",
    faqH: "常见问题",
    stepTemplate: () => [
      "观察屏幕上的图形或数字提示。",
      "选择简单、中等或困难难度。",
      "点击大号按钮完成作答。",
      "完成 5 轮即可赢得最多 3 颗星。",
    ],
    faqQ1: "核心规则是什么？",
    faqQ2: "无需账号即可游玩吗？",
    faqA2: "是的，完全在浏览器本地运行，支持可选计时器和重置按钮。",
    entries: {
      "place-value-hundreds-thousands": { concept: "数字的数值取决于数位：千位、百位、十位与个位。", ex1: ["342 = 300 + 40 + 2", "3 个百、4 个十、2 个一。"], ex2: ["2,405 = 2000 + 400 + 0 + 5", "0 占据十位以保持百位数值。"], a1: "0 作为占位符确保相邻数字保持正确位值。" },
      "rounding-roller-10-100": { concept: "四舍五入根据中点（5 或 50）将数字近似到最近的 10 或 100。", ex1: ["47 → 50", "47 高于中点 45。"], ex2: ["340 → 300", "340 低于中点 350。"], a1: "正好落在 5 或 50 时向上进位。" },
      "even-odd-sorter": { concept: "偶数末位是 0、2、4、6、8；奇数末位是 1、3、5、7、9。", ex1: ["248 → 偶数", "末位是 8。"], ex2: ["715 → 奇数", "末位是 5。"], a1: "只需观察个位即可判断奇偶。" },
      "repeating-patterns-builder": { concept: "重复规律由固定的核心单元（如 AB、ABC）循环组成。", ex1: ["● ▲ ● ▲ ● ?", "核心 (● ▲) → ▲。"], ex2: ["2, 5, 8, 2, 5, ?", "缺少 8。"], a1: "找出最短且不断重复的一组元素。" },
      "growing-number-patterns": { concept: "递增规律每一步按固定规则变化，例如 +4 或 ×2。", ex1: ["3, 7, 11, 15, ?", "规律 +4 → 19。"], ex2: ["2, 4, 8, 16, ?", "规律 ×2 → 32。"], a1: "比较相邻两数的差或倍数即可发现规则。" },
    },
  },
  ru: {
    conceptH: "Математическая идея",
    howH: "Как играть",
    exH: "Примеры",
    faqH: "Частые вопросы",
    stepTemplate: () => [
      "Посмотрите на наглядное задание.",
      "Выберите уровень: Легко, Средне или Сложно.",
      "Отвечайте с помощью крупных кнопок.",
      "Пройдите 5 раундов и получите до 3 звёзд.",
    ],
    faqQ1: "В чём главное правило?",
    faqQ2: "Игра работает прямо в браузере?",
    faqA2: "Да, 100% локально без регистрации, с таймером и кнопкой сброса.",
    entries: {
      "place-value-hundreds-thousands": { concept: "Значение цифры зависит от разряда: тысячи, сотни, десятки и единицы.", ex1: ["342 = 300 + 40 + 2", "3 сотни, 4 десятка и 2 единицы."], ex2: ["2 405 = 2000 + 400 + 0 + 5", "Ноль удерживает разряд десятков."], a1: "Ноль сохраняет правильные разряды соседних цифр." },
      "rounding-roller-10-100": { concept: "Округление находит ближайший десяток или сотню относительно середины (5 или 50).", ex1: ["47 → 50", "47 больше середины 45."], ex2: ["340 → 300", "340 меньше середины 350."], a1: "Ровно в середине (5/50) число округляется вверх." },
      "even-odd-sorter": { concept: "Чётные оканчиваются на 0, 2, 4, 6, 8; нечётные — на 1, 3, 5, 7, 9.", ex1: ["248 → Чётное", "Последняя цифра 8."], ex2: ["715 → Нечётное", "Последняя цифра 5."], a1: "Достаточно проверить только разряд единиц." },
      "repeating-patterns-builder": { concept: "Повторяющийся узор снова и снова повторяет одно ядро (AB, ABC, AAB).", ex1: ["● ▲ ● ▲ ● ?", "Ядро (● ▲) → ▲."], ex2: ["2, 5, 8, 2, 5, ?", "Пропущено 8."], a1: "Найдите самый короткий повторяющийся фрагмент." },
      "growing-number-patterns": { concept: "Растущие ряды меняются по правилу, например +4 или ×2.", ex1: ["3, 7, 11, 15, ?", "Правило +4 → 19."], ex2: ["2, 4, 8, 16, ?", "Правило ×2 → 32."], a1: "Сравните соседние числа по разности или умножению." },
    },
  },
  hi: {
    conceptH: "गणितीय अवधारणा",
    howH: "कैसे खेलें",
    exH: "उदाहरण",
    faqH: "अक्सर पूछे जाने वाले प्रश्न",
    stepTemplate: () => [
      "स्क्रीन पर दिए गए चित्र या संख्या प्रश्न को देखें।",
      "आसान, मध्यम या कठिन स्तर चुनें।",
      "बड़े टच बटन से अपना उत्तर चुनें।",
      "3 स्टार जीतने के लिए 5 राउंड पूरे करें।",
    ],
    faqQ1: "मुख्य नियम क्या है?",
    faqQ2: "क्या यह बिना लॉगिन के चलता है?",
    faqA2: "हाँ, यह ब्राउज़र में स्थानीय रूप से वैकल्पिक टाइमर और Reset के साथ चलता है।",
    entries: {
      "place-value-hundreds-thousands": { concept: "किसी अंक का मान उसके स्थान (हज़ार, सैकड़ा, दहाई, इकाई) पर निर्भर करता है।", ex1: ["342 = 300 + 40 + 2", "3 सैकड़े, 4 दहाइयाँ और 2 इकाइयाँ।"], ex2: ["2,405 = 2000 + 400 + 0 + 5", "शून्य दहाई का स्थान बचाए रखता है।"], a1: "शून्य अन्य अंकों का सही स्थानीय मान बनाए रखता है।" },
      "rounding-roller-10-100": { concept: "सन्निकटन मध्य बिंदु (5 या 50) देखकर निकटतम 10 या 100 चुनने में मदद करता है।", ex1: ["47 → 50", "45 से अधिक है।"], ex2: ["340 → 300", "350 से कम है।"], a1: "ठीक मध्य (5 या 50) पर संख्या ऊपर की ओर सन्निकट होती है।" },
      "even-odd-sorter": { concept: "सम संख्याएँ 0, 2, 4, 6, 8 पर और विषम संख्याएँ 1, 3, 5, 7, 9 पर समाप्त होती हैं।", ex1: ["248 → सम", "इकाई अंक 8 है।"], ex2: ["715 → विषम", "इकाई अंक 5 है।"], a1: "सम या विषम जानने के लिए केवल अंतिम अंक देखें।" },
      "repeating-patterns-builder": { concept: "दोहराने वाले पैटर्न एक ही मूल इकाई (AB, ABC, AAB) को बार-बार दोहराते हैं।", ex1: ["● ▲ ● ▲ ● ?", "इकाई (● ▲) → ▲।"], ex2: ["2, 5, 8, 2, 5, ?", "लुप्त संख्या 8 है।"], a1: "सबसे छोटा समान रूप से दोहराने वाला समूह पहचानें।" },
      "growing-number-patterns": { concept: "बढ़ते पैटर्न +4 या ×2 जैसे निश्चित नियम का पालन करते हैं।", ex1: ["3, 7, 11, 15, ?", "नियम +4 → 19।"], ex2: ["2, 4, 8, 16, ?", "नियम ×2 → 32।"], a1: "लगातार दो संख्याओं का अंतर या गुणन देखें।" },
    },
  },
  ja: {
    conceptH: "算数のポイント",
    howH: "あそび方",
    exH: "れい",
    faqH: "よくある質問",
    stepTemplate: () => [
      "画面の問題やイラストをよく見よう。",
      "かんたん・ふつう・むずかしいから選ぼう。",
      "大きなボタンをタップして答えよう。",
      "5問クリアで最大3つの星をゲット！",
    ],
    faqQ1: "いちばん大切なルールは？",
    faqQ2: "アカウント不要で遊べますか？",
    faqA2: "はい。ブラウザ内でローカル動作し、タイマーとリセット機能が使えます。",
    entries: {
      "place-value-hundreds-thousands": { concept: "数字の価値は千・百・十・一の位によって決まります。", ex1: ["342 = 300 + 40 + 2", "100が3つ、10が4つ、1が2つ。"], ex2: ["2,405 = 2000 + 400 + 0 + 5", "0が十の位を守っています。"], a1: "0はとなりの数字の位がずれないようにする大切な数です。" },
      "rounding-roller-10-100": { concept: "四捨五入は真ん中（5や50）を見て近い10や100を求めます。", ex1: ["47 → 50", "45より大きいので50へ。"], ex2: ["340 → 300", "350より小さいので300へ。"], a1: "ちょうど5や50のときは大きい方へくり上げます。" },
      "even-odd-sorter": { concept: "偶数は一の位が0,2,4,6,8、奇数は1,3,5,7,9です。", ex1: ["248 → 偶数", "一の位が8。"], ex2: ["715 → 奇数", "一の位が5。"], a1: "一の位だけを見れば偶数・奇数がわかります。" },
      "repeating-patterns-builder": { concept: "くりかえしパターンは同じかたまり（AB・ABCなど）がくりかえされます。", ex1: ["● ▲ ● ▲ ● ?", "(● ▲)のくりかえしで ▲。"], ex2: ["2, 5, 8, 2, 5, ?", "入る数は8。"], a1: "同じ並びでくりかえされるいちばん小さなかたまりを探そう。" },
      "growing-number-patterns": { concept: "ふえるパターンは +4 や ×2 など一定のルールで変化します。", ex1: ["3, 7, 11, 15, ?", "+4ずつで 19。"], ex2: ["2, 4, 8, 16, ?", "×2ずつで 32。"], a1: "となり合う数の差や倍を比べるとルールが見つかります。" },
    },
  },
  ko: {
    conceptH: "수학 포인트",
    howH: "게임 방법",
    exH: "예시",
    faqH: "자주 묻는 질문",
    stepTemplate: () => [
      "화면의 문제와 그림을 잘 살펴보세요.",
      "쉬움·보통·어려움 중에서 고르세요.",
      "큰 버튼을 탭해서 답을 선택하세요.",
      "5문제를 풀면 최대 별 3개 획득!",
    ],
    faqQ1: "가장 중요한 규칙은?",
    faqQ2: "계정 없이 무료로 할 수 있나요?",
    faqA2: "네, 브라우저 안에서 로컬로 실행되며 타이머와 초기화 기능을 지원합니다.",
    entries: {
      "place-value-hundreds-thousands": { concept: "숫자의 가치는 천·백·십·일의 자리에 따라 결정됩니다.", ex1: ["342 = 300 + 40 + 2", "100이 3개, 10이 4개, 1이 2개."], ex2: ["2,405 = 2000 + 400 + 0 + 5", "0이 십의 자리를 지켜줍니다."], a1: "0은 옆 숫자의 자리가 밀리지 않게 하는 중요한 자리 표시자입니다." },
      "rounding-roller-10-100": { concept: "반올림은 가운데 값(5 또는 50)을 기준으로 가까운 10이나 100을 찾습니다.", ex1: ["47 → 50", "45보다 크므로 50으로."], ex2: ["340 → 300", "350보다 작으므로 300으로."], a1: "정확히 5나 50일 때는 큰 쪽으로 올림합니다." },
      "even-odd-sorter": { concept: "짝수는 일의 자리가 0,2,4,6,8이고 홀수는 1,3,5,7,9입니다.", ex1: ["248 → 짝수", "일의 자리가 8."], ex2: ["715 → 홀수", "일의 자리가 5."], a1: "일의 자리만 보면 짝수·홀수를 바로 알 수 있습니다." },
      "repeating-patterns-builder": { concept: "반복 패턴은 같은 묶음(AB, ABC 등)이 계속 이어집니다.", ex1: ["● ▲ ● ▲ ● ?", "(● ▲) 반복이므로 ▲."], ex2: ["2, 5, 8, 2, 5, ?", "들어갈 수는 8."], a1: "같은 순서로 되풀이되는 가장 작은 묶음을 찾아보세요." },
      "growing-number-patterns": { concept: "커지는 패턴은 +4나 ×2처럼 일정한 규칙으로 변합니다.", ex1: ["3, 7, 11, 15, ?", "+4씩 늘어 19."], ex2: ["2, 4, 8, 16, ?", "×2씩 늘어 32."], a1: "이웃한 수의 차이나 배수를 비교하면 규칙이 보입니다." },
    },
  },
};

export function getMathGameStage3Guide(slug: string, locale: LocaleCode): MathGameGuideContent | null {
  const rel = RELATED[slug];
  if (!rel) return null;
  if (locale === "it") {
    const it = getItalianMathGameGuide(slug, rel.relatedCalcs, rel.relatedGames);
    if (it) return it;
  }
  if (locale === "bn") {
    const bn = getBengaliMathGameGuide(slug, rel.relatedCalcs, rel.relatedGames);
    if (bn) return bn;
  }
  if (locale === "id") {
    const id = getIndonesianMathGameGuide(slug, rel.relatedCalcs, rel.relatedGames);
    if (id) return id;
  }

  if (locale === "ar" && AR[slug]) {
    return { ...AR[slug], ...rel };
  }
  if (locale === "en" && EN[slug]) {
    return { ...EN[slug], ...rel };
  }
  const pack = SHORT_LOCALES[locale];
  const entry = pack?.entries[slug];
  if (pack && entry) {
    return {
      conceptHeading: pack.conceptH,
      conceptBody: entry.concept,
      howToHeading: pack.howH,
      howToSteps: pack.stepTemplate(slug),
      examplesHeading: pack.exH,
      examples: [
        { label: entry.ex1[0], detail: entry.ex1[1] },
        { label: entry.ex2[0], detail: entry.ex2[1] },
      ],
      faqHeading: pack.faqH,
      faqs: [
        { q: pack.faqQ1, a: entry.a1 },
        { q: pack.faqQ2, a: pack.faqA2 },
      ],
      ...rel,
    };
  }
  return EN[slug] ? { ...EN[slug], ...rel } : null;
}
