import { getItalianMathGameGuide } from "@/i18n/it-math-games-guide-helper";
import { getBengaliMathGameGuide } from "@/i18n/bn-math-games-guide-helper";
import { getIndonesianMathGameGuide } from "@/i18n/id-math-games-guide-helper";
import type { LocaleCode } from "@/i18n/translations";
import type { MathGameGuideContent } from "@/i18n/math-games-stage1-guides";

type GuidePack = Omit<MathGameGuideContent, "relatedCalcs" | "relatedGames">;

const RELATED: Record<string, { relatedCalcs: string[]; relatedGames: string[] }> = {
  "arrays-repeated-addition": {
    relatedCalcs: ["aspect-ratio", "percentage-ratio"],
    relatedGames: ["multiplication-arena", "equal-sharing-division", "skip-counting-hopper", "growing-number-patterns"],
  },
  "multiplication-arena": {
    relatedCalcs: ["scientific-functions", "test-score-percentage"],
    relatedGames: ["arrays-repeated-addition", "factors-multiples-primes", "equal-sharing-division", "math-sprint"],
  },
  "equal-sharing-division": {
    relatedCalcs: ["fraction-decimal-percent", "percentage-ratio"],
    relatedGames: ["division-with-remainders", "arrays-repeated-addition", "multiplication-arena", "counting-basket-20"],
  },
  "division-with-remainders": {
    relatedCalcs: ["gcd-lcm-prime-factors", "fraction-decimal-percent"],
    relatedGames: ["equal-sharing-division", "factors-multiples-primes", "even-odd-sorter", "multiplication-arena"],
  },
  "factors-multiples-primes": {
    relatedCalcs: ["gcd-lcm-prime-factors", "base-number-converter"],
    relatedGames: ["multiplication-arena", "division-with-remainders", "even-odd-sorter", "skip-counting-hopper"],
  },
};

const EN: Record<string, GuidePack> = {
  "arrays-repeated-addition": {
    conceptHeading: "Math Concept: Arrays & Repeated Addition",
    conceptBody: "A rectangular array arranges objects into equal rows and columns. Counting each row repeatedly turns addition (4 + 4 + 4) directly into multiplication (3 × 4 = 12).",
    howToHeading: "How to Play",
    howToSteps: [
      "Read the target multiplication sentence (rows × columns).",
      "Adjust the Rows and Columns controls to build the exact rectangular grid.",
      "Watch the live repeated-addition sentence update beside the dots.",
      "Press Check when your array matches across 5 rounds.",
    ],
    examplesHeading: "Examples",
    examples: [
      { label: "3 × 4 = 4 + 4 + 4 = 12", detail: "3 rows with 4 dots in each row gives 12 dots total." },
      { label: "2 × 5 = 5 + 5 = 10", detail: "2 equal rows of 5 dots match 5 columns of 2." },
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      { q: "Does rotating an array change the total?", a: "No! By the commutative property, 3 × 4 and 4 × 3 both hold 12 dots." },
      { q: "How do difficulty levels scale?", a: "Easy builds small grids up to 5×5, Medium reaches 7×7, and Hard reaches 9×9." },
    ],
  },
  "multiplication-arena": {
    conceptHeading: "Math Concept: Multiplication Fluency",
    conceptBody: "Instant recall of multiplication facts strengthens division, fractions, ratios, and algebra. Matching expressions with their products reinforces visual memory without rote boredom.",
    howToHeading: "How to Play",
    howToSteps: [
      "Tap a multiplication card on the left side of the arena.",
      "Tap its matching product card on the right side.",
      "Clear all 4 pairs per round without mistakes to earn stars.",
      "Switch from Easy (2s–5s) to Medium (3s–8s) or Hard (6s–12s).",
    ],
    examplesHeading: "Examples",
    examples: [
      { label: "7 × 8 = 56", detail: "Tip: remember 5-6-7-8 → 56 = 7 × 8." },
      { label: "6 × 9 = 54", detail: "6 × 10 = 60, then subtract one 6 to get 54." },
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      { q: "What happens if I match the wrong pair?", a: "The pair gently highlights with a feedback cue so you can try again without losing the round." },
      { q: "Can I race my own best time?", a: "Yes — toggle the optional timer in the top bar to track your speed across all 5 rounds." },
    ],
  },
  "equal-sharing-division": {
    conceptHeading: "Math Concept: Equal Sharing Division",
    conceptBody: "Division answers: if we share a total equally across groups, how many go in each group? Every basket must receive the exact same count so the split is fair.",
    howToHeading: "How to Play",
    howToSteps: [
      "Read the total items and the number of baskets in the equation.",
      "Tap +1 to each to deal one item fairly into every basket at once.",
      "Keep dealing until zero items remain outside the baskets.",
      "Press Check when every basket shows the exact quotient.",
    ],
    examplesHeading: "Examples",
    examples: [
      { label: "12 ÷ 3 = 4", detail: "Dealing 12 items evenly into 3 baskets places 4 in each." },
      { label: "20 ÷ 4 = 5", detail: "4 equal baskets of 5 multiply back to 4 × 5 = 20." },
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      { q: "How does division connect to multiplication?", a: "Division is the inverse of multiplication: 12 ÷ 3 = 4 because 3 × 4 = 12." },
      { q: "Are there leftovers in Equal Sharing?", a: "No — every round divides cleanly. For leftovers, try Division with Remainders!" },
    ],
  },
  "division-with-remainders": {
    conceptHeading: "Math Concept: Division with Remainders",
    conceptBody: "When a number does not split evenly into equal groups, the leftover amount is the remainder (R). The remainder is always smaller than the divisor.",
    howToHeading: "How to Play",
    howToSteps: [
      "Inspect the illustrated equal groups and the highlighted leftover tray.",
      "Count how many items fit in each full group (Quotient).",
      "Count the leftover items that cannot form another full group (Remainder).",
      "Select the matching Quotient and Remainder pair button.",
    ],
    examplesHeading: "Examples",
    examples: [
      { label: "14 ÷ 4 = 3 R 2", detail: "4 groups of 3 use 12 items, leaving 2 behind." },
      { label: "17 ÷ 5 = 3 R 2", detail: "5 × 3 = 15, and 17 − 15 = 2 left over." },
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      { q: "Can the remainder be equal to or larger than the divisor?", a: "No! If the remainder is at least as big as the divisor, you can form one more equal group." },
      { q: "How can I double-check my answer?", a: "Multiply Quotient × Divisor and add the Remainder — it must equal the starting total." },
    ],
  },
  "factors-multiples-primes": {
    conceptHeading: "Math Concept: Factors, Multiples & Primes",
    conceptBody: "Factors divide a number evenly with no remainder. Multiples are products of a number (like 4, 8, 12). Prime numbers are integers greater than 1 with exactly two factors: 1 and themselves.",
    howToHeading: "How to Play",
    howToSteps: [
      "Read the mission banner: find all Primes, all Factors, or all Multiples.",
      "Tap every matching number tile in the interactive grid.",
      "Tap a selected tile again if you want to unselect it.",
      "Press Check to verify all 5 rounds and earn up to 3 stars.",
    ],
    examplesHeading: "Examples",
    examples: [
      { label: "Primes: 2, 3, 5, 7, 11, 13", detail: "2 is the only even prime number." },
      { label: "Factors of 12: 1, 2, 3, 4, 6, 12", detail: "Each divides 12 evenly with remainder 0." },
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      { q: "Is 1 a prime number?", a: "No — prime numbers must have exactly two distinct positive factors, and 1 only has one." },
      { q: "What appears across difficulty levels?", a: "Easy focuses on primes & small multiples, Medium adds factors, and Hard mixes all three up to 48." },
    ],
  },
};

const AR: Record<string, GuidePack> = {
  "arrays-repeated-addition": {
    conceptHeading: "المفهوم الرياضي: المصفوفات والجمع المتكرر",
    conceptBody: "تنظم المصفوفة العناصر في صفوف وأعمدة متساوية. وجمع عدد العناصر في كل صف يحوّل الجمع المتكرر (4 + 4 + 4) مباشرةً إلى ضرب (3 × 4 = 12).",
    howToHeading: "طريقة اللعب",
    howToSteps: [
      "اقرأ جملة الضرب المطلوبة (الصفوف × الأعمدة).",
      "اضبط أزرار الصفوف والأعمدة لبناء الشبكة المطابقة تمامًا.",
      "راقب جملة الجمع المتكرر ومجموع النقاط أثناء التعديل.",
      "اضغط «تحقق» عندما تطابق المصفوفة العملية المطلوبة في الجولات الخمس.",
    ],
    examplesHeading: "أمثلة توضيحية",
    examples: [
      { label: "3 × 4 = 4 + 4 + 4 = 12", detail: "3 صفوف في كل صف 4 نقاط تعطي 12 نقطة." },
      { label: "2 × 5 = 5 + 5 = 10", detail: "صفان متساويان من 5 نقاط يطابقان 5 أعمدة من نقطتين." },
    ],
    faqHeading: "الأسئلة الشائعة",
    faqs: [
      { q: "هل يتغير المجموع عند تدوير المصفوفة؟", a: "لا، بفضل الخاصية الإبدالية فإن 3 × 4 و4 × 3 كلاهما يساوي 12." },
      { q: "كيف تتدرج مستويات الصعوبة؟", a: "السهل حتى 5×5، والمتوسط حتى 7×7، والصعب حتى 9×9." },
    ],
  },
  "multiplication-arena": {
    conceptHeading: "المفهوم الرياضي: إتقان جداول الضرب",
    conceptBody: "التمكن السريع من جداول الضرب يقوّي مهارات القسمة والكسور والنسب والجبر. مطابقة المسائل بنواتجها تثبّت الذاكرة البصرية بطريقة ممتعة.",
    howToHeading: "طريقة اللعب",
    howToSteps: [
      "اضغط على بطاقة مسألة الضرب من الجهة الأولى.",
      "اضغط على بطاقة الناتج المطابق لها.",
      "أنهِ جميع الأزواج الأربعة في كل جولة لكسب النجوم.",
      "تدرّج من السهل (2–5) إلى المتوسط (3–8) أو الصعب (6–12).",
    ],
    examplesHeading: "أمثلة توضيحية",
    examples: [
      { label: "7 × 8 = 56", detail: "تذكّر التسلسل السريع: 56 = 7 × 8." },
      { label: "6 × 9 = 54", detail: "احسب 6 × 10 = 60 ثم اطرح 6 لتجد 54." },
    ],
    faqHeading: "الأسئلة الشائعة",
    faqs: [
      { q: "ماذا يحدث عند اختيار زوج خاطئ؟", a: "يظهر تنبيه لطيف للمحاولة مجددًا دون إنهاء الجولة." },
      { q: "هل يوجد مؤقت لقياس السرعة؟", a: "نعم، يمكنك تشغيل المؤقت الاختياري من الشريط العلوي لتحدي سرعتك." },
    ],
  },
  "equal-sharing-division": {
    conceptHeading: "المفهوم الرياضي: القسمة بالتوزيع المتساوي",
    conceptBody: "تجيب القسمة عن سؤال: عند توزيع عدد من العناصر بالتساوي على سلال، كم عنصرًا يوضع في كل سلة؟ يجب أن تحتوي كل سلة على نفس العدد تمامًا.",
    howToHeading: "طريقة اللعب",
    howToSteps: [
      "اقرأ إجمالي العناصر وعدد السلال في المعادلة.",
      "اضغط «+1 لكل سلة» لتوزيع عنصر واحد بعدالة على جميع السلال معًا.",
      "استمر حتى يصل المتبقي خارج السلال إلى الصفر.",
      "اضغط «تحقق» لتأكيد خارج القسمة الصحيح.",
    ],
    examplesHeading: "أمثلة توضيحية",
    examples: [
      { label: "12 ÷ 3 = 4", detail: "توزيع 12 عنصرًا بالتساوي على 3 سلال يضع 4 في كل سلة." },
      { label: "20 ÷ 4 = 5", detail: "4 سلال متساوية في كل منها 5 تعود إلى 4 × 5 = 20." },
    ],
    faqHeading: "الأسئلة الشائعة",
    faqs: [
      { q: "كيف ترتبط القسمة بالضرب؟", a: "القسمة عكس الضرب: 12 ÷ 3 = 4 لأن 3 × 4 = 12." },
      { q: "هل يوجد باقٍ في هذه اللعبة؟", a: "لا، جميع الجولات تُقسم بدقة. وللتدرب على الباقي جرّب لعبة «القسمة مع باقٍ»." },
    ],
  },
  "division-with-remainders": {
    conceptHeading: "المفهوم الرياضي: القسمة مع باقٍ",
    conceptBody: "عندما لا ينقسم العدد بالتساوي على المجموعات، يُسمى ما يتبقى «الباقي» (R). ويجب أن يكون الباقي دائمًا أصغر من المقسوم عليه.",
    howToHeading: "طريقة اللعب",
    howToSteps: [
      "تأمل المجموعات المتساوية وصندوق العناصر المتبقية.",
      "اعرف عدد العناصر في كل مجموعة كاملة (خارج القسمة).",
      "عدّ العناصر المتبقية التي لا تكفي لتكوين مجموعة جديدة (الباقي).",
      "اضغط الخيار المطابق لزوج (خارج القسمة والباقي).",
    ],
    examplesHeading: "أمثلة توضيحية",
    examples: [
      { label: "14 ÷ 4 = 3 R 2", detail: "4 مجموعات من 3 تساوي 12، ويتبقى عنصران." },
      { label: "17 ÷ 5 = 3 R 2", detail: "5 × 3 = 15، ثم 17 − 15 = 2." },
    ],
    faqHeading: "الأسئلة الشائعة",
    faqs: [
      { q: "هل يمكن أن يكون الباقي أكبر من المقسوم عليه؟", a: "لا، لأنه لو كان كذلك لأمكننا تكوين مجموعة إضافية متساوية." },
      { q: "كيف أتحقق من صحة إجابتي؟", a: "اضرب خارج القسمة × المقسوم عليه ثم أضف الباقي ليعود العدد الأصلي." },
    ],
  },
  "factors-multiples-primes": {
    conceptHeading: "المفهوم الرياضي: العوامل والمضاعفات والأعداد الأولية",
    conceptBody: "العوامل تقسم العدد دون باقٍ، والمضاعفات هي نواتج ضرب العدد (مثل 4، 8، 12)، أما العدد الأولي فهو عدد أكبر من 1 له عاملان فقط: 1 ونفسه.",
    howToHeading: "طريقة اللعب",
    howToSteps: [
      "اقرأ المهمة المطلوبة أعلى الشبكة (أعداد أولية، أو عوامل، أو مضاعفات).",
      "اضغط على كل عدد مطابق داخل الشبكة التفاعلية.",
      "يمكنك إلغاء تحديد أي مربع بالضغط عليه مجددًا.",
      "اضغط «تحقق» لإكمال الجولات الخمس والفوز بالنجوم.",
    ],
    examplesHeading: "أمثلة توضيحية",
    examples: [
      { label: "أولية: 2, 3, 5, 7, 11, 13", detail: "العدد 2 هو العدد الزوجي الأولي الوحيد." },
      { label: "عوامل 12: 1, 2, 3, 4, 6, 12", detail: "كل منها يقسم 12 دون أي باقٍ." },
    ],
    faqHeading: "الأسئلة الشائعة",
    faqs: [
      { q: "هل العدد 1 عدد أولي؟", a: "لا، لأن العدد الأولي يجب أن يمتلك عاملين مختلفين تمامًا، بينما 1 له عامل واحد فقط." },
      { q: "ماذا يغطي المستوى الصعب؟", a: "يمزج الأعداد الأولية والعوامل والمضاعفات معًا بأعداد تصل إلى 48." },
    ],
  },
};

const SHORT_LOCALES: Partial<Record<LocaleCode, {
  conceptH: string;
  howH: string;
  exH: string;
  faqH: string;
  steps: string[];
  faqQ1: string;
  faqQ2: string;
  faqA2: string;
  entries: Record<string, { concept: string; ex1: [string, string]; ex2: [string, string]; a1: string }>;
}>> = {
  es: {
    conceptH: "Concepto matemático", howH: "Cómo jugar", exH: "Ejemplos", faqH: "Preguntas frecuentes",
    steps: ["Lee el reto en pantalla.", "Elige Fácil, Medio o Difícil.", "Usa los botones táctiles grandes.", "Completa 5 rondas para ganar 3 estrellas."],
    faqQ1: "¿Cuál es la regla clave?", faqQ2: "¿Funciona en el navegador sin registro?", faqA2: "Sí, 100 % local con reinicio y cronómetro opcional.",
    entries: {
      "arrays-repeated-addition": { concept: "Filas y columnas iguales convierten la suma repetida en multiplicación.", ex1: ["3 × 4 = 12", "4 + 4 + 4 = 12."], ex2: ["2 × 5 = 10", "5 + 5 = 10."], a1: "El orden 3×4 y 4×3 da siempre el mismo total." },
      "multiplication-arena": { concept: "Dominar las tablas facilita la división, las fracciones y el álgebra.", ex1: ["7 × 8 = 56", "Empareja operación y producto."], ex2: ["6 × 9 = 54", "60 − 6 = 54."], a1: "Puedes activar el cronómetro opcional para medir tu velocidad." },
      "equal-sharing-division": { concept: "Dividir reparte un total por igual entre varios grupos o cestas.", ex1: ["12 ÷ 3 = 4", "4 elementos en cada cesta."], ex2: ["20 ÷ 4 = 5", "4 × 5 = 20."], a1: "La división es la operación inversa de la multiplicación." },
      "division-with-remainders": { concept: "Cuando sobran elementos tras repartir por igual, ese sobrante es el resto (R).", ex1: ["14 ÷ 4 = 3 R 2", "4×3 = 12, sobran 2."], ex2: ["17 ÷ 5 = 3 R 2", "5×3 = 15, sobran 2."], a1: "El resto siempre es menor que el divisor." },
      "factors-multiples-primes": { concept: "Los factores dividen exacto; los primos solo tienen 2 factores: 1 y ellos mismos.", ex1: ["Primos: 2, 3, 5, 7", "2 es el único primo par."], ex2: ["Factores de 12", "1, 2, 3, 4, 6 y 12."], a1: "El 1 no es primo porque solo tiene un factor." },
    },
  },
  fr: {
    conceptH: "Concept mathématique", howH: "Comment jouer", exH: "Exemples", faqH: "Questions fréquentes",
    steps: ["Lis la consigne affichée.", "Choisis Facile, Moyen ou Difficile.", "Utilise les grands boutons tactiles.", "Termine 5 manches pour gagner 3 étoiles."],
    faqQ1: "Quelle est la règle clé ?", faqQ2: "Le jeu tourne-t-il sans compte ?", faqA2: "Oui, 100 % local avec chrono optionnel et remise à zéro.",
    entries: {
      "arrays-repeated-addition": { concept: "Lignes et colonnes égales relient l'addition répétée à la multiplication.", ex1: ["3 × 4 = 12", "4 + 4 + 4 = 12."], ex2: ["2 × 5 = 10", "5 + 5 = 10."], a1: "3 × 4 et 4 × 3 donnent toujours 12." },
      "multiplication-arena": { concept: "Connaître ses tables rend la division et les fractions rapides.", ex1: ["7 × 8 = 56", "Associe produit et résultat."], ex2: ["6 × 9 = 54", "60 − 6 = 54."], a1: "Active le chrono optionnel pour battre ton record." },
      "equal-sharing-division": { concept: "Diviser consiste à partager un total équitablement entre des paniers.", ex1: ["12 ÷ 3 = 4", "4 objets par panier."], ex2: ["20 ÷ 4 = 5", "4 × 5 = 20."], a1: "La division est l'inverse de la multiplication." },
      "division-with-remainders": { concept: "Le reste (R) correspond aux objets qui ne peuvent former un groupe complet.", ex1: ["14 ÷ 4 = 3 R 2", "4×3 = 12, reste 2."], ex2: ["17 ÷ 5 = 3 R 2", "5×3 = 15, reste 2."], a1: "Le reste est toujours inférieur au diviseur." },
      "factors-multiples-primes": { concept: "Un diviseur partage sans reste ; un nombre premier n'a que 2 diviseurs.", ex1: ["Premiers : 2, 3, 5, 7", "2 est le seul premier pair."], ex2: ["Diviseurs de 12", "1, 2, 3, 4, 6, 12."], a1: "1 n'est pas premier car il n'a qu'un seul diviseur." },
    },
  },
  de: {
    conceptH: "Mathematisches Konzept", howH: "Spielanleitung", exH: "Beispiele", faqH: "Häufige Fragen",
    steps: ["Lies die Aufgabe.", "Wähle Leicht, Mittel oder Schwer.", "Nutze die großen Schaltflächen.", "Spiele 5 Runden für 3 Sterne."],
    faqQ1: "Was ist die Hauptregel?", faqQ2: "Läuft alles lokal im Browser?", faqA2: "Ja, ohne Anmeldung, mit Reset und optionalem Timer.",
    entries: {
      "arrays-repeated-addition": { concept: "Reihen und Spalten verbinden wiederholte Addition direkt mit Multiplikation.", ex1: ["3 × 4 = 12", "4 + 4 + 4 = 12."], ex2: ["2 × 5 = 10", "5 + 5 = 10."], a1: "3×4 und 4×3 ergeben immer dasselbe Ergebnis." },
      "multiplication-arena": { concept: "Sicheres Einmaleins stärkt Division, Brüche und Algebra.", ex1: ["7 × 8 = 56", "Finde das richtige Paar."], ex2: ["6 × 9 = 54", "60 − 6 = 54."], a1: "Der optionale Timer hilft beim Tempo-Training." },
      "equal-sharing-division": { concept: "Teilen verteilt eine Gesamtmenge gerecht auf gleiche Körbe.", ex1: ["12 ÷ 3 = 4", "4 in jedem Korb."], ex2: ["20 ÷ 4 = 5", "4 × 5 = 20."], a1: "Division ist die Umkehrung der Multiplikation." },
      "division-with-remainders": { concept: "Was beim gleichmäßigen Teilen übrig bleibt, heißt Rest (R).", ex1: ["14 ÷ 4 = 3 R 2", "4×3 = 12, Rest 2."], ex2: ["17 ÷ 5 = 3 R 2", "5×3 = 15, Rest 2."], a1: "Der Rest ist stets kleiner als der Divisor." },
      "factors-multiples-primes": { concept: "Teiler teilen ohne Rest; Primzahlen haben genau zwei Teiler (1 und sich selbst).", ex1: ["Primzahlen: 2, 3, 5, 7", "2 ist die einzige gerade Primzahl."], ex2: ["Teiler von 12", "1, 2, 3, 4, 6, 12."], a1: "Die 1 ist keine Primzahl, da sie nur einen Teiler hat." },
    },
  },
  pt: {
    conceptH: "Conceito matemático", howH: "Como jogar", exH: "Exemplos", faqH: "Perguntas frequentes",
    steps: ["Leia o desafio na tela.", "Escolha Fácil, Médio ou Difícil.", "Toque nos botões grandes.", "Complete 5 rodadas para 3 estrelas."],
    faqQ1: "Qual é a regra principal?", faqQ2: "Funciona localmente no navegador?", faqA2: "Sim, sem conta, com botão Reset e timer opcional.",
    entries: {
      "arrays-repeated-addition": { concept: "Linhas e colunas ligam soma repetida à multiplicação.", ex1: ["3 × 4 = 12", "4 + 4 + 4 = 12."], ex2: ["2 × 5 = 10", "5 + 5 = 10."], a1: "3×4 e 4×3 dão sempre 12." },
      "multiplication-arena": { concept: "Memorizar a tabuada ajuda na divisão e nas frações.", ex1: ["7 × 8 = 56", "Associe conta e produto."], ex2: ["6 × 9 = 54", "60 − 6 = 54."], a1: "Use o timer opcional para testar sua agilidade." },
      "equal-sharing-division": { concept: "Dividir reparte itens igualmente entre as cestas.", ex1: ["12 ÷ 3 = 4", "4 em cada cesta."], ex2: ["20 ÷ 4 = 5", "4 × 5 = 20."], a1: "Divisão é o inverso da multiplicação." },
      "division-with-remainders": { concept: "O que sobra após formar grupos iguais é o resto (R).", ex1: ["14 ÷ 4 = 3 R 2", "4×3 = 12, resto 2."], ex2: ["17 ÷ 5 = 3 R 2", "5×3 = 15, resto 2."], a1: "O resto é sempre menor que o divisor." },
      "factors-multiples-primes": { concept: "Fatores dividem sem resto; primos têm apenas dois divisores.", ex1: ["Primos: 2, 3, 5, 7", "2 é o único primo par."], ex2: ["Fatores de 12", "1, 2, 3, 4, 6, 12."], a1: "O número 1 não é primo." },
    },
  },
  "pt-pt": {
    conceptH: "Conceito matemático", howH: "Como jogar", exH: "Exemplos", faqH: "Perguntas frequentes",
    steps: ["Lê o desafio no ecrã.", "Escolhe Fácil, Médio ou Difícil.", "Usa os botões grandes.", "Conclui 5 rondas para 3 estrelas."],
    faqQ1: "Qual é a regra essencial?", faqQ2: "Funciona diretamente no navegador?", faqA2: "Sim, localmente, com reinício e cronómetro opcional.",
    entries: {
      "arrays-repeated-addition": { concept: "Linhas e colunas ligam a adição repetida à multiplicação.", ex1: ["3 × 4 = 12", "4 + 4 + 4 = 12."], ex2: ["2 × 5 = 10", "5 + 5 = 10."], a1: "3×4 e 4×3 têm sempre o mesmo produto." },
      "multiplication-arena": { concept: "A tabuada rápida apoia divisões e frações.", ex1: ["7 × 8 = 56", "Liga operação e resultado."], ex2: ["6 × 9 = 54", "60 − 6 = 54."], a1: "Ativa o cronómetro opcional para medir o tempo." },
      "equal-sharing-division": { concept: "Dividir reparte um total em partes iguais pelos cestos.", ex1: ["12 ÷ 3 = 4", "4 por cesto."], ex2: ["20 ÷ 4 = 5", "4 × 5 = 20."], a1: "A divisão é a operação inversa da multiplicação." },
      "division-with-remainders": { concept: "A sobra após agrupar igualmente chama-se resto (R).", ex1: ["14 ÷ 4 = 3 R 2", "4×3 = 12, resto 2."], ex2: ["17 ÷ 5 = 3 R 2", "5×3 = 15, resto 2."], a1: "O resto é sempre menor do que o divisor." },
      "factors-multiples-primes": { concept: "Fatores dividem exato; primos têm só dois divisores.", ex1: ["Primos: 2, 3, 5, 7", "2 é o único primo par."], ex2: ["Fatores de 12", "1, 2, 3, 4, 6, 12."], a1: "O 1 não é primo." },
    },
  },
  tr: {
    conceptH: "Matematik Kavramı", howH: "Nasıl Oynanır", exH: "Örnekler", faqH: "Sıkça Sorulan Sorular",
    steps: ["Ekrandaki görevi oku.", "Kolay, Orta veya Zor seç.", "Büyük düğmeleri kullan.", "3 yıldız için 5 turu bitir."],
    faqQ1: "Temel kural nedir?", faqQ2: "Hesapsız tarayıcıda çalışır mı?", faqA2: "Evet, yerel olarak sıfırlama ve sayaç ile çalışır.",
    entries: {
      "arrays-repeated-addition": { concept: "Satır ve sütunlar tekrarlı toplamayı çarpmaya dönüştürür.", ex1: ["3 × 4 = 12", "4 + 4 + 4 = 12."], ex2: ["2 × 5 = 10", "5 + 5 = 10."], a1: "3×4 ile 4×3 her zaman 12 eder." },
      "multiplication-arena": { concept: "Çarpım tablosu bölme ve kesirleri hızlandırır.", ex1: ["7 × 8 = 56", "İşlemi ve sonucu eşleştir."], ex2: ["6 × 9 = 54", "60 − 6 = 54."], a1: "İsteğe bağlı sayaçla hızını ölçebilirsin." },
      "equal-sharing-division": { concept: "Bölme, toplamı sepetlere eşit olarak paylaştırmaktır.", ex1: ["12 ÷ 3 = 4", "Her sepette 4 nesne."], ex2: ["20 ÷ 4 = 5", "4 × 5 = 20."], a1: "Bölme, çarpmanın tersidir." },
      "division-with-remainders": { concept: "Eşit gruplardan artan sayıya kalan (R) denir.", ex1: ["14 ÷ 4 = 3 R 2", "4×3 = 12, kalan 2."], ex2: ["17 ÷ 5 = 3 R 2", "5×3 = 15, kalan 2."], a1: "Kalan daima bölenden küçüktür." },
      "factors-multiples-primes": { concept: "Çarpanlar kalansız böler; asal sayıların yalnızca 2 böleni vardır.", ex1: ["Asallar: 2, 3, 5, 7", "2 tek çift asal sayıdır."], ex2: ["12'nin çarpanları", "1, 2, 3, 4, 6, 12."], a1: "1 asal sayı değildir." },
    },
  },
  zh: {
    conceptH: "数学概念", howH: "玩法说明", exH: "示例", faqH: "常见问题",
    steps: ["阅读上方题目提示。", "选择简单、中等或困难。", "点击大号按钮作答。", "完成 5 轮赢取 3 颗星。"],
    faqQ1: "核心规则是什么？", faqQ2: "无需账号也能玩吗？", faqA2: "是的，完全在浏览器本地运行并支持计时与重置。",
    entries: {
      "arrays-repeated-addition": { concept: "行列点阵把连加直观转化为乘法。", ex1: ["3 × 4 = 12", "4 + 4 + 4 = 12。"], ex2: ["2 × 5 = 10", "5 + 5 = 10。"], a1: "3×4 与 4×3 结果都是 12。" },
      "multiplication-arena": { concept: "熟练掌握乘法有助于学习除法和分数。", ex1: ["7 × 8 = 56", "将算式和积配对。"], ex2: ["6 × 9 = 54", "60 − 6 = 54。"], a1: "开启计时器即可挑战解题速度。" },
      "equal-sharing-division": { concept: "平均分配就是把总数均分到每个篮子。", ex1: ["12 ÷ 3 = 4", "每篮 4 个。"], ex2: ["20 ÷ 4 = 5", "4 × 5 = 20。"], a1: "除法是乘法的逆运算。" },
      "division-with-remainders": { concept: "平均分组后剩下的数量称为余数 (R)。", ex1: ["14 ÷ 4 = 3 R 2", "4×3 = 12，余 2。"], ex2: ["17 ÷ 5 = 3 R 2", "5×3 = 15，余 2。"], a1: "余数一定小于除数。" },
      "factors-multiples-primes": { concept: "因数能整除；质数只有 1 和自身两个因数。", ex1: ["质数：2, 3, 5, 7", "2 是唯一的偶质数。"], ex2: ["12 的因数", "1, 2, 3, 4, 6, 12。"], a1: "1 不是质数。" },
    },
  },
  ru: {
    conceptH: "Математическая идея", howH: "Как играть", exH: "Примеры", faqH: "Частые вопросы",
    steps: ["Прочитай задание.", "Выбери Легко, Средне или Сложно.", "Нажимай крупные кнопки.", "Пройди 5 раундов за 3 звезды."],
    faqQ1: "Главное правило?", faqQ2: "Игра работает без регистрации?", faqA2: "Да, локально в браузере с таймером и сбросом.",
    entries: {
      "arrays-repeated-addition": { concept: "Строки и столбцы связывают повторное сложение с умножением.", ex1: ["3 × 4 = 12", "4 + 4 + 4 = 12."], ex2: ["2 × 5 = 10", "5 + 5 = 10."], a1: "3×4 и 4×3 всегда дают 12." },
      "multiplication-arena": { concept: "Знание таблицы умножения ускоряет деление и дроби.", ex1: ["7 × 8 = 56", "Найди верную пару."], ex2: ["6 × 9 = 54", "60 − 6 = 54."], a1: "Включи таймер, чтобы проверить скорость." },
      "equal-sharing-division": { concept: "Деление раскладывает общее количество поровну по корзинам.", ex1: ["12 ÷ 3 = 4", "По 4 в корзине."], ex2: ["20 ÷ 4 = 5", "4 × 5 = 20."], a1: "Деление обратно умножению." },
      "division-with-remainders": { concept: "Нераспределённый остаток обозначается буквой R.", ex1: ["14 ÷ 4 = 3 R 2", "4×3 = 12, ост. 2."], ex2: ["17 ÷ 5 = 3 R 2", "5×3 = 15, ост. 2."], a1: "Остаток всегда меньше делителя." },
      "factors-multiples-primes": { concept: "Делители делят без остатка; простые числа имеют ровно 2 делителя.", ex1: ["Простые: 2, 3, 5, 7", "2 — единственное чётное простое."], ex2: ["Делители 12", "1, 2, 3, 4, 6, 12."], a1: "1 не является простым числом." },
    },
  },
  hi: {
    conceptH: "गणितीय अवधारणा", howH: "कैसे खेलें", exH: "उदाहरण", faqH: "अक्सर पूछे जाने वाले प्रश्न",
    steps: ["ऊपर का प्रश्न पढ़ें।", "आसान, मध्यम या कठिन चुनें।", "बड़े बटन टैप करें।", "3 स्टार के लिए 5 राउंड पूरे करें।"],
    faqQ1: "मुख्य नियम क्या है?", faqQ2: "क्या यह बिना लॉगिन के चलता है?", faqA2: "हाँ, यह ब्राउज़र में टाइमर और Reset के साथ स्थानीय रूप से चलता है।",
    entries: {
      "arrays-repeated-addition": { concept: "पंक्तियाँ और स्तंभ बार-बार जोड़ को गुणा से जोड़ते हैं।", ex1: ["3 × 4 = 12", "4 + 4 + 4 = 12।"], ex2: ["2 × 5 = 10", "5 + 5 = 10।"], a1: "3×4 और 4×3 दोनों 12 देते हैं।" },
      "multiplication-arena": { concept: "पहाड़ों का अभ्यास भाग और भिन्न आसान बनाता है।", ex1: ["7 × 8 = 56", "सही जोड़ी मिलाएँ।"], ex2: ["6 × 9 = 54", "60 − 6 = 54।"], a1: "गति मापने के लिए वैकल्पिक टाइमर चालू करें।" },
      "equal-sharing-division": { concept: "भाग किसी संख्या को टोकरियों में बराबर बाँटना है।", ex1: ["12 ÷ 3 = 4", "हर टोकरी में 4।"], ex2: ["20 ÷ 4 = 5", "4 × 5 = 20।"], a1: "भाग, गुणा की विपरीत क्रिया है।" },
      "division-with-remainders": { concept: "बराबर समूह बनने के बाद बची संख्या शेषफल (R) कहलाती है।", ex1: ["14 ÷ 4 = 3 R 2", "4×3 = 12, शेष 2।"], ex2: ["17 ÷ 5 = 3 R 2", "5×3 = 15, शेष 2।"], a1: "शेषफल हमेशा भाजक से छोटा होता है।" },
      "factors-multiples-primes": { concept: "गुणनखंड पूरा भाग देते हैं; अभाज्य के केवल 2 गुणनखंड होते हैं।", ex1: ["अभाज्य: 2, 3, 5, 7", "2 एकमात्र सम अभाज्य है।"], ex2: ["12 के गुणनखंड", "1, 2, 3, 4, 6, 12।"], a1: "1 अभाज्य संख्या नहीं है।" },
    },
  },
  ja: {
    conceptH: "算数のポイント", howH: "あそび方", exH: "れい", faqH: "よくある質問",
    steps: ["問題文を確認しよう。", "かんたん・ふつう・むずかしいを選択。", "大きなボタンをタップ。", "5問クリアで最大3つの星！"],
    faqQ1: "いちばん大切なルールは？", faqQ2: "アカウント不要で遊べますか？", faqA2: "はい。ブラウザ内でローカル動作しタイマー・リセット対応です。",
    entries: {
      "arrays-repeated-addition": { concept: "行と列の並びで、くりかえしたし算とかけ算がつながります。", ex1: ["3 × 4 = 12", "4 + 4 + 4 = 12。"], ex2: ["2 × 5 = 10", "5 + 5 = 10。"], a1: "3×4も4×3も答えは同じ12です。" },
      "multiplication-arena": { concept: "九九をすらすら覚えるとわり算や分数が楽になります。", ex1: ["7 × 8 = 56", "式と答えをペアにしよう。"], ex2: ["6 × 9 = 54", "60 − 6 = 54。"], a1: "タイマーをオンにしてタイムにも挑戦できます。" },
      "equal-sharing-division": { concept: "わり算は全体を同じ数ずつバスケットに分ける計算です。", ex1: ["12 ÷ 3 = 4", "1かごに4こずつ。"], ex2: ["20 ÷ 4 = 5", "4 × 5 = 20。"], a1: "わり算はかけ算の逆算です。" },
      "division-with-remainders": { concept: "分けきれずに残った数が「あまり (R)」です。", ex1: ["14 ÷ 4 = 3 R 2", "4×3 = 12、あまり2。"], ex2: ["17 ÷ 5 = 3 R 2", "5×3 = 15、あまり2。"], a1: "あまりは必ずわる数より小さくなります。" },
      "factors-multiples-primes": { concept: "約数は割り切れる数、素数は1と自分自身の2つしか約数がない数です。", ex1: ["素数：2, 3, 5, 7", "2は唯一の偶数の素数。"], ex2: ["12の約数", "1, 2, 3, 4, 6, 12。"], a1: "1は素数ではありません。" },
    },
  },
  ko: {
    conceptH: "수학 포인트", howH: "게임 방법", exH: "예시", faqH: "자주 묻는 질문",
    steps: ["문제를 확인하세요.", "쉬움·보통·어려움 선택.", "큰 버튼을 탭하세요.", "5문제 완료 시 최대 별 3개!"],
    faqQ1: "가장 중요한 규칙은?", faqQ2: "계정 없이 할 수 있나요?", faqA2: "네, 브라우저에서 로컬로 동작하며 타이머·초기화를 지원합니다.",
    entries: {
      "arrays-repeated-addition": { concept: "행과 열 배열로 반복 덧셈과 곱셈이 자연스럽게 연결됩니다.", ex1: ["3 × 4 = 12", "4 + 4 + 4 = 12."], ex2: ["2 × 5 = 10", "5 + 5 = 10."], a1: "3×4와 4×3의 답은 모두 12로 같습니다." },
      "multiplication-arena": { concept: "구구단에 익숙해지면 나눗셈과 분수가 훨씬 쉬워집니다.", ex1: ["7 × 8 = 56", "식과 답을 짝지으세요."], ex2: ["6 × 9 = 54", "60 − 6 = 54."], a1: "타이머를 켜서 기록 도전도 해보세요." },
      "equal-sharing-division": { concept: "나눗셈은 전체를 같은 수씩 바구니에 나누는 계산입니다.", ex1: ["12 ÷ 3 = 4", "바구니당 4개씩."], ex2: ["20 ÷ 4 = 5", "4 × 5 = 20."], a1: "나눗셈은 곱셈의 거꾸로 계산입니다." },
      "division-with-remainders": { concept: "똑같이 나누고 남는 수가 '나머지(R)'입니다.", ex1: ["14 ÷ 4 = 3 R 2", "4×3 = 12, 나머지 2."], ex2: ["17 ÷ 5 = 3 R 2", "5×3 = 15, 나머지 2."], a1: "나머지는 언제나 나누는 수보다 작습니다." },
      "factors-multiples-primes": { concept: "약수는 나누어떨어지게 하는 수, 소수는 약수가 1과 자기 자신뿐인 수입니다.", ex1: ["소수: 2, 3, 5, 7", "2는 유일한 짝수 소수."], ex2: ["12의 약수", "1, 2, 3, 4, 6, 12."], a1: "1은 소수가 아닙니다." },
    },
  },
};

export function getMathGameStage4Guide(slug: string, locale: LocaleCode): MathGameGuideContent | null {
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
