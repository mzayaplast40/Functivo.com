import { getItalianMathGameGuide } from "@/i18n/it-math-games-guide-helper";
import { getBengaliMathGameGuide } from "@/i18n/bn-math-games-guide-helper";
import { getIndonesianMathGameGuide } from "@/i18n/id-math-games-guide-helper";
import type { LocaleCode } from "@/i18n/translations";
import type { MathGameGuideContent } from "@/i18n/math-games-stage1-guides";

type GuidePack = Omit<MathGameGuideContent, "relatedCalcs" | "relatedGames">;

const RELATED: Record<string, { relatedCalcs: string[]; relatedGames: string[] }> = {
  "visual-equivalent-fractions": {
    relatedCalcs: ["fraction-decimal-percent", "percentage-ratio"],
    relatedGames: ["comparing-ordering-fractions", "adding-subtracting-fractions", "mixed-improper-fractions", "fractions-of-a-group"],
  },
  "comparing-ordering-fractions": {
    relatedCalcs: ["fraction-decimal-percent", "test-score-percentage"],
    relatedGames: ["visual-equivalent-fractions", "adding-subtracting-fractions", "ordering-two-digit-numbers", "number-crocodile-compare"],
  },
  "adding-subtracting-fractions": {
    relatedCalcs: ["fraction-decimal-percent", "gcd-lcm-prime-factors"],
    relatedGames: ["visual-equivalent-fractions", "mixed-improper-fractions", "ocean-addition-10", "subtraction-magic-10"],
  },
  "mixed-improper-fractions": {
    relatedCalcs: ["fraction-decimal-percent", "gcd-lcm-prime-factors"],
    relatedGames: ["visual-equivalent-fractions", "division-with-remainders", "adding-subtracting-fractions", "fractions-of-a-group"],
  },
  "fractions-of-a-group": {
    relatedCalcs: ["fraction-decimal-percent", "percentage-ratio"],
    relatedGames: ["equal-sharing-division", "visual-equivalent-fractions", "arrays-repeated-addition", "counting-basket-20"],
  },
};

const EN: Record<string, GuidePack> = {
  "visual-equivalent-fractions": {
    conceptHeading: "Math Concept: Equivalent Fractions",
    conceptBody: "Equivalent fractions represent the exact same portion of a whole using different numerators and denominators (for example, 1/2 = 2/4 = 4/8). Multiplying top and bottom by the same number preserves value.",
    howToHeading: "How to Play",
    howToSteps: [
      "Look at the shaded reference circle on the left.",
      "Tap slices on the right circle until the shaded area matches the exact same fraction.",
      "Watch the live numerator/denominator readout update.",
      "Press Check across 5 rounds to earn up to 3 stars.",
    ],
    examplesHeading: "Examples",
    examples: [
      { label: "1/2 = 3/6", detail: "Multiplying numerator and denominator by 3 keeps exactly half shaded." },
      { label: "2/3 = 4/6", detail: "Two thirds cover the same slice area as four sixths." },
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      { q: "Why do 1/2 and 4/8 look different yet equal the same amount?", a: "The whole is cut into smaller pieces, so you need more pieces to cover the exact same half." },
      { q: "What changes across difficulty levels?", a: "Easy uses halves/thirds/quarters, Medium adds sixths and eighths, and Hard includes tenths and twelfths." },
    ],
  },
  "comparing-ordering-fractions": {
    conceptHeading: "Math Concept: Fractions on a Number Line",
    conceptBody: "Every proper fraction between 0 and 1 sits at a precise position on the number line. Comparing distances from 0 makes it easy to see whether 3/4 is greater than 2/3 without guessing.",
    howToHeading: "How to Play",
    howToSteps: [
      "Read the target fraction shown above the 0–1 number line.",
      "Count the equally spaced tick marks from 0 to 1.",
      "Tap the tick marker matching the target fraction.",
      "Complete 5 rounds to unlock 3 stars and track your time.",
    ],
    examplesHeading: "Examples",
    examples: [
      { label: "1/4 < 1/2 < 3/4", detail: "Quarters divide 0 to 1 into four equal jumps of 0.25." },
      { label: "2/3 > 1/2", detail: "2/3 ≈ 0.67 sits clearly to the right of midpoint 1/2." },
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      { q: "How do I know which tick represents 1/2?", a: "Look for the exact middle tick halfway between 0 and 1 (such as 2/4, 3/6, or 4/8)." },
      { q: "Can fractions be compared visually with decimals?", a: "Yes — try our Fraction/Decimal/Percent Converter linked below!" },
    ],
  },
  "adding-subtracting-fractions": {
    conceptHeading: "Math Concept: Adding & Subtracting Like Fractions",
    conceptBody: "When fractions share the same denominator (equal-sized parts), simply add or subtract the numerators while keeping the denominator unchanged.",
    howToHeading: "How to Play",
    howToSteps: [
      "Inspect the two illustrated fraction bars and the + or − sign.",
      "Combine or remove the shaded pieces mentally.",
      "Tap the matching result fraction button.",
      "Finish 5 rounds across Easy (fifths/quarters), Medium (sixths/eighths), or Hard (mixed +/− up to twelfths).",
    ],
    examplesHeading: "Examples",
    examples: [
      { label: "2/5 + 1/5 = 3/5", detail: "Same denominator (5), so add numerators: 2 + 1 = 3." },
      { label: "5/6 − 2/6 = 3/6", detail: "Subtract numerators only: 5 − 2 = 3 sixths remain." },
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      { q: "Why don't we add the denominators?", a: "The denominator names the size of each piece — two fifths plus one fifth is three fifths, not three tenths." },
      { q: "Does Hard mode include subtraction too?", a: "Yes! Hard mode mixes both addition and subtraction across larger denominators." },
    ],
  },
  "mixed-improper-fractions": {
    conceptHeading: "Math Concept: Mixed Numbers & Improper Fractions",
    conceptBody: "A mixed number combines a whole number and a fraction (1 3/4). An improper fraction has a numerator larger than or equal to the denominator (7/4). Convert by multiplying Whole × Denominator + Numerator.",
    howToHeading: "How to Play",
    howToSteps: [
      "Count the fully shaded whole circles and the extra partial slices.",
      "Read the mixed number displayed beside the circles.",
      "Count the total shaded slices to find the equivalent improper fraction.",
      "Select the matching fraction button across 5 rounds.",
    ],
    examplesHeading: "Examples",
    examples: [
      { label: "1 3/4 = 7/4", detail: "(1 × 4) + 3 = 7 quarters total." },
      { label: "2 1/3 = 7/3", detail: "(2 × 3) + 1 = 7 thirds total." },
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      { q: "Is an improper fraction larger than 1?", a: "Whenever the numerator is greater than the denominator, the fraction equals more than 1 whole." },
      { q: "How does this connect to Division with Remainders?", a: "7 ÷ 4 = 1 R 3 gives the exact mixed number 1 3/4!" },
    ],
  },
  "fractions-of-a-group": {
    conceptHeading: "Math Concept: Fractions of a Set",
    conceptBody: "Fractions also describe parts of a group of objects. To find 2/3 of 9 items, divide 9 by the denominator (3) to get groups of 3, then select 2 of those groups (6 items).",
    howToHeading: "How to Play",
    howToSteps: [
      "Read the target fraction and total group size above the tiles.",
      "Calculate how many tiles equal that fraction.",
      "Tap tiles to highlight the exact count needed.",
      "Press Check across 5 rounds to earn up to 3 stars.",
    ],
    examplesHeading: "Examples",
    examples: [
      { label: "1/4 of 12 = 3", detail: "12 ÷ 4 = 3 items in one quarter." },
      { label: "2/3 of 9 = 6", detail: "9 ÷ 3 = 3 per third, then 2 × 3 = 6." },
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      { q: "Does it matter which specific tiles I select?", a: "No! Only the exact total count of highlighted tiles matters." },
      { q: "What group sizes appear?", a: "Easy uses 4–8 tiles, Medium uses 6–12 tiles, and Hard uses 9–16 tiles with non-unit fractions like 3/4 or 5/6." },
    ],
  },
};

const AR: Record<string, GuidePack> = {
  "visual-equivalent-fractions": {
    conceptHeading: "المفهوم الرياضي: الكسور المتكافئة البصرية",
    conceptBody: "الكسور المتكافئة تمثّل نفس الجزء تمامًا من الكل رغم اختلاف البسط والمقام (مثل 1/2 = 2/4 = 4/8). ضرب البسط والمقام في نفس العدد يحفظ قيمة الكسر.",
    howToHeading: "طريقة اللعب",
    howToSteps: [
      "تأمل الدائرة المرجعية الملوّنة على اليسار.",
      "اضغط على شرائح الدائرة الأخرى لتظليل نفس المساحة بدقة.",
      "راقب الكسر المباشر أثناء التلوين.",
      "اضغط «تحقق» لإكمال الجولات الخمس وكسب النجوم.",
    ],
    examplesHeading: "أمثلة توضيحية",
    examples: [
      { label: "1/2 = 3/6", detail: "ضرب البسط والمقام في 3 يحافظ على النصف بالضبط." },
      { label: "2/3 = 4/6", detail: "ثلثان يساويان تمامًا أربعة أسداس." },
    ],
    faqHeading: "الأسئلة الشائعة",
    faqs: [
      { q: "لماذا يساوي 1/2 نفس قيمة 4/8؟", a: "لأن الكل قُسّم إلى أجزاء أصغر، فاحتجنا لعدد أكبر من الأجزاء لتغطية نفس النصف." },
      { q: "كيف تتدرج مستويات الصعوبة؟", a: "السهل أنصاف وأثلاث وأرباع، والمتوسط أسداس وأثمان، والصعب حتى الأجزاء من 12." },
    ],
  },
  "comparing-ordering-fractions": {
    conceptHeading: "المفهوم الرياضي: مقارنة وترتيب الكسور على خط الأعداد",
    conceptBody: "كل كسر فعلي بين 0 و1 يملك موقعًا محددًا على خط الأعداد. ومقارنة البعد عن الصفر تساعدك على تمييز الكسر الأكبر والأصغر بدقة دون تخمين.",
    howToHeading: "طريقة اللعب",
    howToSteps: [
      "اقرأ الكسر المطلوب أعلى خط الأعداد بين 0 و1.",
      "عدّ العلامات المتساوية على الخط لتعرف المقام.",
      "اضغط العلامة المطابقة للكسر المطلوب.",
      "أنهِ 5 جولات لكسب 3 نجوم مع إمكانية تشغيل المؤقت.",
    ],
    examplesHeading: "أمثلة توضيحية",
    examples: [
      { label: "1/4 < 1/2 < 3/4", detail: "الأرباع تقسم المسافة من 0 إلى 1 إلى أربع قفزات متساوية." },
      { label: "2/3 > 1/2", detail: "الكسر 2/3 يقع بوضوح يمين المنتصف 1/2." },
    ],
    faqHeading: "الأسئلة الشائعة",
    faqs: [
      { q: "كيف أعرف موقع الكسر 1/2؟", a: "هو العلامة التي تقع في المنتصف تمامًا بين 0 و1 (مثل 2/4 أو 3/6 أو 4/8)." },
      { q: "هل أستطيع تحويل الكسر لعشري للمقارنة؟", a: "نعم، جرّب محوّل الكسور والأعداد العشرية والنسب المرتبط بالأسفل." },
    ],
  },
  "adding-subtracting-fractions": {
    conceptHeading: "المفهوم الرياضي: جمع وطرح الكسور متشابهة المقام",
    conceptBody: "عندما تتساوى المقامات (نفس حجم الجزء)، نجمع أو نطرح البسط فقط مع بقاء المقام كما هو دون تغيير.",
    howToHeading: "طريقة اللعب",
    howToSteps: [
      "راقب شريطي الكسور الملونين وعلامة (+) أو (−).",
      "ادمج أو اطرح الأجزاء الملونة بصريًا.",
      "اختر بطاقة الناتج الصحيحة من الخيارات الأربعة.",
      "أكمل 5 جولات للفوز بالنجوم وتجربة المستويات الأصعب.",
    ],
    examplesHeading: "أمثلة توضيحية",
    examples: [
      { label: "2/5 + 1/5 = 3/5", detail: "نفس المقام (5)، إذن 2 + 1 = 3 أخماس." },
      { label: "5/6 − 2/6 = 3/6", detail: "نطرح البسط فقط: 5 − 2 = 3 أسداس." },
    ],
    faqHeading: "الأسئلة الشائعة",
    faqs: [
      { q: "لماذا لا نجمع المقامين؟", a: "لأن المقام يصف حجم القطعة؛ خُمسان زائد خُمس يساوي ثلاثة أخماس وليس ثلاثة أعشار." },
      { q: "هل يمزج المستوى الصعب الجمع والطرح؟", a: "نعم، المستوى الصعب يتضمن الجمع والطرح بمقامات أكبر." },
    ],
  },
  "mixed-improper-fractions": {
    conceptHeading: "المفهوم الرياضي: الأعداد الكسرية والكسور غير الفعلية",
    conceptBody: "يجمع العدد الكسري بين عدد صحيح وكسر (1 3/4)، بينما الكسر غير الفعلي بسطه أكبر من مقامه أو يساويه (7/4). وللتحويل نضرب: (الصحيح × المقام) + البسط.",
    howToHeading: "طريقة اللعب",
    howToSteps: [
      "عدّ الدوائر الكاملة الملوّنة والأجزاء الإضافية.",
      "اقرأ العدد الكسري الظاهر بجانب الأشكال.",
      "احسب مجموع الأجزاء المظللة لإيجاد الكسر غير الفعلي.",
      "اختر الإجابة المطابقة عبر 5 جولات.",
    ],
    examplesHeading: "أمثلة توضيحية",
    examples: [
      { label: "1 3/4 = 7/4", detail: "(1 × 4) + 3 = 7 أرباع." },
      { label: "2 1/3 = 7/3", detail: "(2 × 3) + 1 = 7 أثلاث." },
    ],
    faqHeading: "الأسئلة الشائعة",
    faqs: [
      { q: "هل الكسر غير الفعلي أكبر من 1؟", a: "نعم، كلما زاد البسط عن المقام تكون قيمة الكسر أكبر من الواحد الصحيح." },
      { q: "ما علاقته بالقسمة مع باقٍ؟", a: "ناتج 7 ÷ 4 = 1 والباقي 3 يعطينا العدد الكسري 1 3/4 مباشرة." },
    ],
  },
  "fractions-of-a-group": {
    conceptHeading: "المفهوم الرياضي: كسور المجموعة",
    conceptBody: "تصف الكسور أيضًا جزءًا من مجموعة عناصر. لإيجاد 2/3 من 9 عناصر: نقسم 9 على المقام (3) فنجد 3، ثم نأخذ مجموعتين (2 × 3 = 6 عناصر).",
    howToHeading: "طريقة اللعب",
    howToSteps: [
      "اقرأ الكسر المطلوب وعدد عناصر المجموعة الكلي.",
      "احسب عدد العناصر التي تمثّل هذا الكسر.",
      "اضغط على العناصر لتحديد العدد الصحيح تمامًا.",
      "اضغط «تحقق» في كل جولة لكسب 3 نجوم.",
    ],
    examplesHeading: "أمثلة توضيحية",
    examples: [
      { label: "1/4 من 12 = 3", detail: "12 ÷ 4 = 3 عناصر." },
      { label: "2/3 من 9 = 6", detail: "9 ÷ 3 = 3 لكل ثلث، إذن 2 × 3 = 6." },
    ],
    faqHeading: "الأسئلة الشائعة",
    faqs: [
      { q: "هل يهم أي عناصر محددة أختار؟", a: "لا، المهم هو العدد الكلي الصحيح للعناصر المظللة فقط." },
      { q: "ما أحجام المجموعات؟", a: "السهل 4–8 عناصر، المتوسط 6–12 عنصرًا، الصعب 9–16 عنصرًا." },
    ],
  },
};

const SHORT_LOCALES: Partial<Record<LocaleCode, {
  conceptH: string; howH: string; exH: string; faqH: string;
  steps: string[]; faqQ1: string; faqQ2: string; faqA2: string;
  entries: Record<string, { concept: string; ex1: [string, string]; ex2: [string, string]; a1: string }>;
}>> = {
  es: {
    conceptH: "Concepto matemático", howH: "Cómo jugar", exH: "Ejemplos", faqH: "Preguntas frecuentes",
    steps: ["Observa el modelo visual.", "Elige Fácil, Medio o Difícil.", "Toca las piezas o la respuesta.", "Completa 5 rondas para ganar 3 estrellas."],
    faqQ1: "¿Cuál es la regla clave?", faqQ2: "¿Funciona localmente?", faqA2: "Sí, 100 % en tu navegador con reinicio y cronómetro opcional.",
    entries: {
      "visual-equivalent-fractions": { concept: "Las fracciones equivalentes cubren la misma área con distintas divisiones.", ex1: ["1/2 = 3/6", "Mitad exacta."], ex2: ["2/3 = 4/6", "Misma área."], a1: "Multiplica numerador y denominador por el mismo número." },
      "comparing-ordering-fractions": { concept: "Cada fracción entre 0 y 1 tiene una posición exacta en la recta.", ex1: ["1/4 < 1/2 < 3/4", "Saltos de cuarto."], ex2: ["2/3 > 1/2", "A la derecha del medio."], a1: "El punto medio entre 0 y 1 es siempre 1/2." },
      "adding-subtracting-fractions": { concept: "Con igual denominador se suman o restan solo los numeradores.", ex1: ["2/5 + 1/5 = 3/5", "2+1 = 3 quintos."], ex2: ["5/6 − 2/6 = 3/6", "5−2 = 3 sextos."], a1: "El denominador no se suma porque indica el tamaño de la parte." },
      "mixed-improper-fractions": { concept: "Convierte un número mixto multiplicando entero × denominador + numerador.", ex1: ["1 3/4 = 7/4", "4+3 = 7 cuartos."], ex2: ["2 1/3 = 7/3", "6+1 = 7 tercios."], a1: "Una fracción impropia tiene numerador ≥ denominador." },
      "fractions-of-a-group": { concept: "Divide el total por el denominador y multiplica por el numerador.", ex1: ["1/4 de 12 = 3", "12÷4 = 3."], ex2: ["2/3 de 9 = 6", "3×2 = 6."], a1: "Solo importa la cantidad exacta seleccionada." },
    },
  },
  fr: {
    conceptH: "Concept mathématique", howH: "Comment jouer", exH: "Exemples", faqH: "Questions fréquentes",
    steps: ["Observe le modèle visuel.", "Choisis Facile, Moyen ou Difficile.", "Touche les parts ou la réponse.", "Réussis 5 manches pour 3 étoiles."],
    faqQ1: "Quelle est la règle clé ?", faqQ2: "Sans compte ?", faqA2: "Oui, 100 % local avec chrono et remise à zéro.",
    entries: {
      "visual-equivalent-fractions": { concept: "Des fractions équivalentes représentent la même surface.", ex1: ["1/2 = 3/6", "Moitié exacte."], ex2: ["2/3 = 4/6", "Même aire."], a1: "Multiplie numérateur et dénominateur par le même facteur." },
      "comparing-ordering-fractions": { concept: "Chaque fraction entre 0 et 1 a sa place exacte sur la droite.", ex1: ["1/4 < 1/2 < 3/4", "Quarts égaux."], ex2: ["2/3 > 1/2", "À droite de 1/2."], a1: "Le milieu exact correspond toujours à 1/2." },
      "adding-subtracting-fractions": { concept: "À même dénominateur, on additionne ou soustrait les numérateurs.", ex1: ["2/5 + 1/5 = 3/5", "2+1 = 3."], ex2: ["5/6 − 2/6 = 3/6", "5−2 = 3."], a1: "Le dénominateur ne change pas." },
      "mixed-improper-fractions": { concept: "On convertit en calculant entier × dénominateur + numérateur.", ex1: ["1 3/4 = 7/4", "4+3 = 7 quarts."], ex2: ["2 1/3 = 7/3", "6+1 = 7 tiers."], a1: "Une fraction impropre vaut au moins 1." },
      "fractions-of-a-group": { concept: "Divise le total par le dénominateur puis multiplie par le numérateur.", ex1: ["1/4 de 12 = 3", "12÷4 = 3."], ex2: ["2/3 de 9 = 6", "3×2 = 6."], a1: "Seul le nombre total d'éléments choisis compte." },
    },
  },
  de: {
    conceptH: "Mathematisches Konzept", howH: "Spielanleitung", exH: "Beispiele", faqH: "Häufige Fragen",
    steps: ["Sieh dir das Modell an.", "Wähle Leicht, Mittel oder Schwer.", "Tippe Stücke oder Ergebnis an.", "Schaffe 5 Runden für 3 Sterne."],
    faqQ1: "Was ist die Hauptregel?", faqQ2: "Lokal im Browser?", faqA2: "Ja, ohne Anmeldung, mit Reset und Timer.",
    entries: {
      "visual-equivalent-fractions": { concept: "Gleichwertige Brüche zeigen denselben Anteil des Ganzen.", ex1: ["1/2 = 3/6", "Genau die Hälfte."], ex2: ["2/3 = 4/6", "Gleiche Fläche."], a1: "Zähler und Nenner mit derselben Zahl erweitern." },
      "comparing-ordering-fractions": { concept: "Brüche zwischen 0 und 1 liegen exakt auf dem Zahlenstrahl.", ex1: ["1/4 < 1/2 < 3/4", "Viertelschritte."], ex2: ["2/3 > 1/2", "Rechts von 1/2."], a1: "Die exakte Mitte ist immer 1/2." },
      "adding-subtracting-fractions": { concept: "Bei gleichem Nenner nur die Zähler addieren oder subtrahieren.", ex1: ["2/5 + 1/5 = 3/5", "2+1 = 3."], ex2: ["5/6 − 2/6 = 3/6", "5−2 = 3."], a1: "Der Nenner bleibt unverändert." },
      "mixed-improper-fractions": { concept: "Ganzzahl × Nenner + Zähler ergibt den unechten Bruch.", ex1: ["1 3/4 = 7/4", "4+3 = 7 Viertel."], ex2: ["2 1/3 = 7/3", "6+1 = 7 Drittel."], a1: "Ein unechter Bruch ist größer oder gleich 1." },
      "fractions-of-a-group": { concept: "Teile durch den Nenner und multipliziere mit dem Zähler.", ex1: ["1/4 von 12 = 3", "12÷4 = 3."], ex2: ["2/3 von 9 = 6", "3×2 = 6."], a1: "Es zählt nur die genaue Anzahl der markierten Teile." },
    },
  },
  pt: {
    conceptH: "Conceito matemático", howH: "Como jogar", exH: "Exemplos", faqH: "Perguntas frequentes",
    steps: ["Observe o modelo visual.", "Escolha Fácil, Médio ou Difícil.", "Toque nas partes ou resposta.", "Complete 5 rodadas para 3 estrelas."],
    faqQ1: "Qual é a regra principal?", faqQ2: "Roda no navegador?", faqA2: "Sim, 100% local com Reset e timer opcional.",
    entries: {
      "visual-equivalent-fractions": { concept: "Frações equivalentes representam a mesma parte do todo.", ex1: ["1/2 = 3/6", "Metade exata."], ex2: ["2/3 = 4/6", "Mesma área."], a1: "Multiplique cima e baixo pelo mesmo número." },
      "comparing-ordering-fractions": { concept: "Cada fração entre 0 e 1 ocupa uma posição exata na reta.", ex1: ["1/4 < 1/2 < 3/4", "Saltos iguais."], ex2: ["2/3 > 1/2", "À direita de 1/2."], a1: "O meio exato sempre vale 1/2." },
      "adding-subtracting-fractions": { concept: "Com denominadores iguais, some ou subtraia só os numeradores.", ex1: ["2/5 + 1/5 = 3/5", "2+1 = 3."], ex2: ["5/6 − 2/6 = 3/6", "5−2 = 3."], a1: "O denominador permanece igual." },
      "mixed-improper-fractions": { concept: "Converta fazendo inteiro × denominador + numerador.", ex1: ["1 3/4 = 7/4", "4+3 = 7 quartos."], ex2: ["2 1/3 = 7/3", "6+1 = 7 terços."], a1: "Frações impróprias têm numerador ≥ denominador." },
      "fractions-of-a-group": { concept: "Divida pelo denominador e multiplique pelo numerador.", ex1: ["1/4 de 12 = 3", "12÷4 = 3."], ex2: ["2/3 de 9 = 6", "3×2 = 6."], a1: "Apenas o total selecionado importa." },
    },
  },
  "pt-pt": {
    conceptH: "Conceito matemático", howH: "Como jogar", exH: "Exemplos", faqH: "Perguntas frequentes",
    steps: ["Observa o modelo visual.", "Escolhe Fácil, Médio ou Difícil.", "Toca nas fatias ou resposta.", "Conclui 5 rondas para 3 estrelas."],
    faqQ1: "Qual é a regra essencial?", faqQ2: "Funciona no navegador?", faqA2: "Sim, localmente com reinício e cronómetro opcional.",
    entries: {
      "visual-equivalent-fractions": { concept: "Frações equivalentes representam a mesma área do todo.", ex1: ["1/2 = 3/6", "Metade exata."], ex2: ["2/3 = 4/6", "Mesma área."], a1: "Multiplica numerador e denominador pelo mesmo número." },
      "comparing-ordering-fractions": { concept: "Cada fração entre 0 e 1 ocupa uma marca exata na reta.", ex1: ["1/4 < 1/2 < 3/4", "Quartos iguais."], ex2: ["2/3 > 1/2", "À direita de 1/2."], a1: "O ponto médio exato é 1/2." },
      "adding-subtracting-fractions": { concept: "Com igual denominador somam-se ou subtraem-se só os numeradores.", ex1: ["2/5 + 1/5 = 3/5", "2+1 = 3."], ex2: ["5/6 − 2/6 = 3/6", "5−2 = 3."], a1: "O denominador mantém-se igual." },
      "mixed-improper-fractions": { concept: "Converte fazendo inteiro × denominador + numerador.", ex1: ["1 3/4 = 7/4", "4+3 = 7."], ex2: ["2 1/3 = 7/3", "6+1 = 7."], a1: "Uma fração imprópria é ≥ 1." },
      "fractions-of-a-group": { concept: "Divide pelo denominador e multiplica pelo numerador.", ex1: ["1/4 de 12 = 3", "12÷4 = 3."], ex2: ["2/3 de 9 = 6", "3×2 = 6."], a1: "Só conta a quantidade exata selecionada." },
    },
  },
  tr: {
    conceptH: "Matematik Kavramı", howH: "Nasıl Oynanır", exH: "Örnekler", faqH: "Sıkça Sorulan Sorular",
    steps: ["Görsel modeli incele.", "Kolay, Orta veya Zor seç.", "Dilimleri veya yanıtı seç.", "3 yıldız için 5 turu bitir."],
    faqQ1: "Temel kural nedir?", faqQ2: "Hesapsız çalışır mı?", faqA2: "Evet, tarayıcıda yerel çalışır ve sayaç/sıfırlama içerir.",
    entries: {
      "visual-equivalent-fractions": { concept: "Denk kesirler bütünün aynı miktarını farklı bölünmelerle gösterir.", ex1: ["1/2 = 3/6", "Tam yarım."], ex2: ["2/3 = 4/6", "Aynı alan."], a1: "Pay ve paydayı aynı sayıyla çarp." },
      "comparing-ordering-fractions": { concept: "0 ile 1 arasındaki her kesrin sayı doğrusunda tek bir yeri vardır.", ex1: ["1/4 < 1/2 < 3/4", "Eşit çeyrekler."], ex2: ["2/3 > 1/2", "Yarımın sağında."], a1: "Tam orta nokta her zaman 1/2'dir." },
      "adding-subtracting-fractions": { concept: "Paydalar eşitse yalnızca paylar toplanır veya çıkarılır.", ex1: ["2/5 + 1/5 = 3/5", "2+1 = 3."], ex2: ["5/6 − 2/6 = 3/6", "5−2 = 3."], a1: "Payda parça boyutunu gösterdiği için değişmez." },
      "mixed-improper-fractions": { concept: "Tam × Payda + Pay formülü bileşik kesri verir.", ex1: ["1 3/4 = 7/4", "4+3 = 7."], ex2: ["2 1/3 = 7/3", "6+1 = 7."], a1: "Bileşik kesirde pay ≥ paydadır." },
      "fractions-of-a-group": { concept: "Toplamı paydaya böl, pay ile çarp.", ex1: ["12'nin 1/4'ü = 3", "12÷4 = 3."], ex2: ["9'un 2/3'ü = 6", "3×2 = 6."], a1: "Yalnızca seçilen toplam sayı önemlidir." },
    },
  },
  zh: {
    conceptH: "数学概念", howH: "玩法说明", exH: "示例", faqH: "常见问题",
    steps: ["观察左侧图形。", "选择简单、中等或困难。", "点击扇形或答案。", "完成 5 轮赢取 3 颗星。"],
    faqQ1: "核心规则是什么？", faqQ2: "无需账号吗？", faqA2: "是的，完全本地运行并支持计时与重置。",
    entries: {
      "visual-equivalent-fractions": { concept: "等值分数用不同分子分母表示相同的大小。", ex1: ["1/2 = 3/6", "正好一半。"], ex2: ["2/3 = 4/6", "面积相等。"], a1: "分子和分母同时乘以同一个数。" },
      "comparing-ordering-fractions": { concept: "0 到 1 之间的每个分数在数轴上都有唯一位置。", ex1: ["1/4 < 1/2 < 3/4", "四等分。"], ex2: ["2/3 > 1/2", "在中点右侧。"], a1: "正中间永远是 1/2。" },
      "adding-subtracting-fractions": { concept: "同分母分数相加减，只加减分子。", ex1: ["2/5 + 1/5 = 3/5", "2+1 = 3。"], ex2: ["5/6 − 2/6 = 3/6", "5−2 = 3。"], a1: "分母代表每份大小，保持不变。" },
      "mixed-improper-fractions": { concept: "整数 × 分母 + 分子即可得到假分数。", ex1: ["1 3/4 = 7/4", "4+3 = 7。"], ex2: ["2 1/3 = 7/3", "6+1 = 7。"], a1: "假分数的分子大于或等于分母。" },
      "fractions-of-a-group": { concept: "先用总数除以分母，再乘以分子。", ex1: ["12 的 1/4 = 3", "12÷4 = 3。"], ex2: ["9 的 2/3 = 6", "3×2 = 6。"], a1: "只要选中的总数量准确即可。" },
    },
  },
  ru: {
    conceptH: "Математическая идея", howH: "Как играть", exH: "Примеры", faqH: "Частые вопросы",
    steps: ["Посмотри на рисунок.", "Выбери Легко, Средне или Сложно.", "Нажми нужные доли или ответ.", "Пройди 5 раундов за 3 звезды."],
    faqQ1: "Главное правило?", faqQ2: "Без регистрации?", faqA2: "Да, игра работает локально с таймером и сбросом.",
    entries: {
      "visual-equivalent-fractions": { concept: "Равные дроби обозначают одну и ту же часть целого.", ex1: ["1/2 = 3/6", "Ровно половина."], ex2: ["2/3 = 4/6", "Та же площадь."], a1: "Умножь числитель и знаменатель на одно число." },
      "comparing-ordering-fractions": { concept: "Каждая дробь от 0 до 1 имеет точное место на прямой.", ex1: ["1/4 < 1/2 < 3/4", "Четверти."], ex2: ["2/3 > 1/2", "Правее 1/2."], a1: "Середина отрезка всегда равна 1/2." },
      "adding-subtracting-fractions": { concept: "При равных знаменателях складываем только числители.", ex1: ["2/5 + 1/5 = 3/5", "2+1 = 3."], ex2: ["5/6 − 2/6 = 3/6", "5−2 = 3."], a1: "Знаменатель остаётся неизменным." },
      "mixed-improper-fractions": { concept: "Целое × знаменатель + числитель даёт неправильную дробь.", ex1: ["1 3/4 = 7/4", "4+3 = 7."], ex2: ["2 1/3 = 7/3", "6+1 = 7."], a1: "У неправильной дроби числитель ≥ знаменателя." },
      "fractions-of-a-group": { concept: "Раздели общее число на знаменатель и умножь на числитель.", ex1: ["1/4 от 12 = 3", "12÷4 = 3."], ex2: ["2/3 от 9 = 6", "3×2 = 6."], a1: "Важно лишь точное количество выбранных элементов." },
    },
  },
  hi: {
    conceptH: "गणितीय अवधारणा", howH: "कैसे खेलें", exH: "उदाहरण", faqH: "अक्सर पूछे जाने वाले प्रश्न",
    steps: ["चित्र मॉडल देखें।", "आसान, मध्यम या कठिन चुनें।", "स्लाइस या सही उत्तर टैप करें।", "3 स्टार के लिए 5 राउंड पूरे करें।"],
    faqQ1: "मुख्य नियम क्या है?", faqQ2: "क्या यह बिना लॉगिन चलता है?", faqA2: "हाँ, टाइमर और Reset के साथ ब्राउज़र में स्थानीय रूप से चलता है।",
    entries: {
      "visual-equivalent-fractions": { concept: "समतुल्य भिन्न अलग अंकों से समान भाग दिखाती हैं।", ex1: ["1/2 = 3/6", "ठीक आधा।"], ex2: ["2/3 = 4/6", "समान क्षेत्र।"], a1: "अंश और हर को समान संख्या से गुणा करें।" },
      "comparing-ordering-fractions": { concept: "0 से 1 के बीच हर भिन्न का संख्या रेखा पर सही स्थान होता है।", ex1: ["1/4 < 1/2 < 3/4", "समान चतुर्थांश।"], ex2: ["2/3 > 1/2", "1/2 के दाईं ओर।"], a1: "ठीक मध्य बिंदु हमेशा 1/2 होता है।" },
      "adding-subtracting-fractions": { concept: "समान हर होने पर केवल अंश जोड़े या घटाए जाते हैं।", ex1: ["2/5 + 1/5 = 3/5", "2+1 = 3।"], ex2: ["5/6 − 2/6 = 3/6", "5−2 = 3।"], a1: "हर वही रहता है।" },
      "mixed-improper-fractions": { concept: "पूर्ण × हर + अंश से अनुचित भिन्न मिलती है।", ex1: ["1 3/4 = 7/4", "4+3 = 7।"], ex2: ["2 1/3 = 7/3", "6+1 = 7।"], a1: "अनुचित भिन्न का अंश ≥ हर होता है।" },
      "fractions-of-a-group": { concept: "कुल को हर से भाग दें और अंश से गुणा करें।", ex1: ["12 का 1/4 = 3", "12÷4 = 3।"], ex2: ["9 का 2/3 = 6", "3×2 = 6।"], a1: "केवल चयनित सही संख्या मायने रखती है।" },
    },
  },
  ja: {
    conceptH: "算数のポイント", howH: "あそび方", exH: "れい", faqH: "よくある質問",
    steps: ["図形モデルを見よう。", "かんたん・ふつう・むずかしいを選択。", "ピースか答えをタップ。", "5問クリアで最大3つの星！"],
    faqQ1: "大切なルールは？", faqQ2: "アカウント不要？", faqA2: "はい。ローカル動作し、タイマーとリセット対応です。",
    entries: {
      "visual-equivalent-fractions": { concept: "等しい分数は見た目や分母がちがっても同じ大きさです。", ex1: ["1/2 = 3/6", "ぴったり半分。"], ex2: ["2/3 = 4/6", "同じ広さ。"], a1: "分子と分母に同じ数をかけると等しい分数になります。" },
      "comparing-ordering-fractions": { concept: "0〜1の間の分数は数直線に1つずつ決まった位置があります。", ex1: ["1/4 < 1/2 < 3/4", "4等分。"], ex2: ["2/3 > 1/2", "1/2より右。"], a1: "まん中の点はいつでも1/2です。" },
      "adding-subtracting-fractions": { concept: "分母が同じときは分子だけをたしたりひいたりします。", ex1: ["2/5 + 1/5 = 3/5", "2+1 = 3。"], ex2: ["5/6 − 2/6 = 3/6", "5−2 = 3。"], a1: "分母はそのまま変えません。" },
      "mixed-improper-fractions": { concept: "整数×分母＋分子で仮分数になおせます。", ex1: ["1 3/4 = 7/4", "4+3 = 7。"], ex2: ["2 1/3 = 7/3", "6+1 = 7。"], a1: "仮分数は分子が分母以上になります。" },
      "fractions-of-a-group": { concept: "全体を分母でわってから分子をかけます。", ex1: ["12の1/4 = 3", "12÷4 = 3。"], ex2: ["9の2/3 = 6", "3×2 = 6。"], a1: "選んだ合計の数があっていれば正解です。" },
    },
  },
  ko: {
    conceptH: "수학 포인트", howH: "게임 방법", exH: "예시", faqH: "자주 묻는 질문",
    steps: ["도형 모델을 확인하세요.", "쉬움·보통·어려움 선택.", "조각이나 답을 탭하세요.", "5문제 완료 시 최대 별 3개!"],
    faqQ1: "중요한 규칙은?", faqQ2: "계정이 필요한가요?", faqA2: "아니요, 로컬로 실행되며 타이머와 초기화를 지원합니다.",
    entries: {
      "visual-equivalent-fractions": { concept: "동치 분수는 모양이나 분모가 달라도 크기가 같습니다.", ex1: ["1/2 = 3/6", "정확히 절반."], ex2: ["2/3 = 4/6", "같은 넓이."], a1: "분자와 분모에 같은 수를 곱하면 크기가 같은 분수가 됩니다." },
      "comparing-ordering-fractions": { concept: "0~1 사이 분수는 수직선에 하나씩 정해진 위치가 있습니다.", ex1: ["1/4 < 1/2 < 3/4", "4등분 위치."], ex2: ["2/3 > 1/2", "1/2보다 오른쪽."], a1: "가운데 지점은 언제나 1/2입니다." },
      "adding-subtracting-fractions": { concept: "분모가 같을 때는 분자끼리만 더하거나 뺍니다.", ex1: ["2/5 + 1/5 = 3/5", "2+1 = 3."], ex2: ["5/6 − 2/6 = 3/6", "5−2 = 3."], a1: "분모는 바꾸지 않고 그대로 둡니다." },
      "mixed-improper-fractions": { concept: "자연수×분모+분자로 가분수를 만듭니다.", ex1: ["1 3/4 = 7/4", "4+3 = 7."], ex2: ["2 1/3 = 7/3", "6+1 = 7."], a1: "가분수는 분자가 분모 이상입니다." },
      "fractions-of-a-group": { concept: "전체를 분모로 나눈 뒤 분자를 곱하세요.", ex1: ["12의 1/4 = 3", "12÷4 = 3."], ex2: ["9의 2/3 = 6", "3×2 = 6."], a1: "고른 전체 개수가 맞으면 정답입니다." },
    },
  },
};

export function getMathGameStage5Guide(slug: string, locale: LocaleCode): MathGameGuideContent | null {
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
  if (locale === "ar" && AR[slug]) return { ...AR[slug], ...rel };
  if (locale === "en" && EN[slug]) return { ...EN[slug], ...rel };
  const pack = SHORT_LOCALES[locale];
  const entry = pack?.entries[slug];
  if (pack && entry) {
    return {
      conceptHeading: pack.conceptH,
      conceptBody: entry.concept,
      howToHeading: pack.howH,
      howToSteps: pack.steps,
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
