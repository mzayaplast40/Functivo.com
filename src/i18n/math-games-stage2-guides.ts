import { getItalianMathGameGuide } from "@/i18n/it-math-games-guide-helper";
import { getBengaliMathGameGuide } from "@/i18n/bn-math-games-guide-helper";
import { getIndonesianMathGameGuide } from "@/i18n/id-math-games-guide-helper";
import type { LocaleCode } from "@/i18n/translations";
import type { MathGameStage2Slug } from "@/i18n/math-games-stage2-copy";
import type { MathGameGuideContent } from "@/i18n/math-games-stage1-guides";

const SECTION_LABELS: Record<LocaleCode, { c: string; h: string; e: string; f: string }> = {
  en: { c: "Math Rule & Concept", h: "How to Play", e: "Examples", f: "Frequently Asked Questions" },
  ar: { c: "القاعدة والمفهوم الرياضي", h: "طريقة اللعب", e: "أمثلة تطبيقية", f: "أسئلة شائعة" },
  es: { c: "Regla matemática", h: "Cómo jugar", e: "Ejemplos", f: "Preguntas frecuentes" },
  fr: { c: "Règle mathématique", h: "Comment jouer", e: "Exemples", f: "Questions fréquentes" },
  de: { c: "Mathe-Regel", h: "Spielanleitung", e: "Beispiele", f: "Häufige Fragen" },
  pt: { c: "Regra matemática", h: "Como jogar", e: "Exemplos", f: "Perguntas frequentes" },
  "pt-pt": { c: "Regra matemática", h: "Como jogar", e: "Exemplos", f: "Perguntas frequentes" },
  tr: { c: "Matematik Kuralı", h: "Nasıl Oynanır", e: "Örnekler", f: "Sıkça Sorulan Sorular" },
  zh: { c: "数学规则", h: "玩法说明", e: "示例", f: "常见问题" },
  ru: { c: "Правило и идея", h: "Как играть", e: "Примеры", f: "Частые вопросы" },
  hi: { c: "गणितीय नियम", h: "कैसे खेलें", e: "उदाहरण", f: "अक्सर पूछे जाने वाले प्रश्न" },
  ja: { c: "算数のルール", h: "あそび方", e: "例題", f: "よくある質問" },
  ko: { c: "수학 규칙", h: "게임 방법", e: "예시", f: "자주 묻는 질문" },
  it: { c: "Regola matematica", h: "Come si gioca", e: "Esempi", f: "Domande frequenti" },
  bn: { c: "গাণিতিক নিয়ম", h: "খেলার নিয়ম", e: "উদাহরণ", f: "সাধারণ প্রশ্নাবলি" },
  id: { c: "Aturan Matematika", h: "Cara Bermain", e: "Contoh", f: "Pertanyaan Umum" },
};

const RELATED_CALCS: Record<MathGameStage2Slug, string[]> = {
  "tens-and-ones-blocks": ["base-number-converter", "roman-numeral-converter"],
  "ordering-two-digit-numbers": ["test-score-percentage", "percentage-ratio"],
  "ocean-addition-10": ["percentage-ratio", "fraction-decimal-percent"],
  "subtraction-magic-10": ["percentage-ratio", "test-score-percentage"],
  "fact-families-triangle": ["gcd-lcm-prime-factors", "fraction-decimal-percent"],
};

const RELATED_GAMES: Record<MathGameStage2Slug, string[]> = {
  "tens-and-ones-blocks": ["counting-basket-20", "ordering-two-digit-numbers", "number-crocodile-compare", "number-sequence-path-120"],
  "ordering-two-digit-numbers": ["number-crocodile-compare", "tens-and-ones-blocks", "ordinal-numbers-race", "number-sequence-path-120"],
  "ocean-addition-10": ["subtraction-magic-10", "fact-families-triangle", "counting-basket-20", "math-sprint"],
  "subtraction-magic-10": ["ocean-addition-10", "fact-families-triangle", "counting-basket-20", "math-sprint"],
  "fact-families-triangle": ["ocean-addition-10", "subtraction-magic-10", "make-24", "math-sprint"],
};

type LocalizedCore = Record<
  MathGameStage2Slug,
  {
    concept: string;
    steps: [string, string, string];
    examples: [{ label: string; detail: string }, { label: string; detail: string }];
    faqs: [{ q: string; a: string }, { q: string; a: string }];
  }
>;

const GUIDES: Partial<Record<LocaleCode, LocalizedCore>> & { en: LocalizedCore } = {
  en: {
    "tens-and-ones-blocks": {
      concept: "Base-ten place value means every digit's position multiplies its value: 1 rod equals 10 unit cubes. Grouping cubes into tens prepares learners for regrouping (carrying and borrowing).",
      steps: [
        "Pick a level: Easy (11–30), Medium (20–69), or Hard (30–99).",
        "Tap +10 Rod and +1 Cube buttons to match the target number shown.",
        "Watch the live value update, then tap Check to earn stars.",
      ],
      examples: [
        { label: "34 = 3 Tens + 4 Ones", detail: "3 blue rods (30) plus 4 amber cubes (4) build 34." },
        { label: "70 = 7 Tens + 0 Ones", detail: "Zero in the ones place means no single unit cubes are needed." },
      ],
      faqs: [
        { q: "Why build with rods and cubes?", a: "Concrete place-value models prevent digit-reversal mistakes like mixing up 25 and 52." },
        { q: "Is there an optional timer?", a: "Yes. Click the Timer icon in the game bar anytime to track speed without stressing beginners." },
      ],
    },
    "ordering-two-digit-numbers": {
      concept: "To order two-digit numbers, compare the tens digit first; if tens match, compare the ones digit. Practicing both ascending (smallest→largest) and descending order builds number-line fluency.",
      steps: [
        "Choose level: Easy (3 numbers), Medium (4 numbers), or Hard (5 numbers).",
        "Read whether to order Smallest→Largest or Largest→Smallest.",
        "Tap the number cards in order and use Undo if you want to swap a choice.",
      ],
      examples: [
        { label: "Ascending: 18 < 34 < 57", detail: "Tens digits increase cleanly: 1 ten, 3 tens, 5 tens." },
        { label: "Same tens: 42 < 49", detail: "Both have 4 tens, so compare ones: 2 is smaller than 9." },
      ],
      faqs: [
        { q: "What is the fastest strategy?", a: "Scan the first digit (tens) across all cards before ever looking at the second digit (ones)." },
        { q: "Does Hard mode mix ascending and descending?", a: "Yes! Hard mode flips direction between rounds so learners read prompts carefully." },
      ],
    },
    "ocean-addition-10": {
      concept: "Addition combines two groups into a single total. Counting colorful fish in two ocean schools visually reinforces the commutative rule (3 + 2 = 2 + 3) and rapid sums within 10.",
      steps: [
        "Select difficulty: Easy (sums up to 5), Medium (up to 8), or Hard (up to 10).",
        "Count both groups of swimming fish on the left and right sides.",
        "Tap the correct total from the big answer buttons.",
      ],
      examples: [
        { label: "3 + 2 = 5", detail: "3 orange fish plus 2 pink fish swim together as 5 fish." },
        { label: "6 + 4 = 10", detail: "A classic 'make ten' bond essential for mental arithmetic." },
      ],
      faqs: [
        { q: "Why master sums within 10 first?", a: "Fluency inside 10 powers every larger addition problem via make-ten decomposition." },
        { q: "Does the game support sound effects?", a: "Yes, gentle chimes play on correct answers and can be muted anytime." },
      ],
    },
    "subtraction-magic-10": {
      concept: "Subtraction finds what remains when a part is taken away from a whole (Whole − Part = Remainder). Seeing orbs vanish visibly turns abstract minus equations into an intuitive picture.",
      steps: [
        "Select difficulty: Easy (within 5), Medium (within 8), or Hard (within 10).",
        "Tap orbs to make the subtracted amount vanish — or count the remaining glowing orbs.",
        "Choose the matching remainder from the large buttons.",
      ],
      examples: [
        { label: "6 − 2 = 4", detail: "Start with 6 orbs; 2 vanish, leaving 4 bright orbs." },
        { label: "9 − 5 = 4", detail: "Removing 5 from 9 leaves 4 — check it by adding 4 + 5 = 9." },
      ],
      faqs: [
        { q: "How can kids verify subtraction?", a: "Add the answer back to the subtracted number: if it equals the start, it is correct!" },
        { q: "Can learners tap the orbs directly?", a: "Yes! Tapping any glowing orb makes it vanish so children experience taking away hands-on." },
      ],
    },
    "fact-families-triangle": {
      concept: "A fact family links three related numbers into four equations (two additions and two subtractions). Knowing that 4, 5, and 9 belong together cuts memorization work in half.",
      steps: [
        "Choose level: Easy (sum ≤ 6), Medium (sum ≤ 10), or Hard (sum ≤ 18).",
        "Look at the Whole at the triangle peak and the two Parts at the base corners.",
        "Fill in the missing number in the shown addition or subtraction equation.",
      ],
      examples: [
        { label: "Triangle (9, 4, 5)", detail: "4+5=9, 5+4=9, 9−4=5, and 9−5=4 are all the same family." },
        { label: "Finding a missing part", detail: "In 9 − [?] = 4, use the triangle's third corner: 5." },
      ],
      faqs: [
        { q: "Why are fact families so powerful?", a: "Mastering one triangle instantly unlocks four math facts and teaches inverse operations." },
        { q: "What happens when a round uses doubles like 5+5=10?", a: "Doubles form a compact family: 5+5=10 and 10−5=5." },
      ],
    },
  },
  ar: {
    "tens-and-ones-blocks": {
      concept: "تعتمد القيمة المكانية في النظام العشري على أن كل عمود عشرات يساوي 10 مكعبات آحاد. بناء الأعداد بالأعمدة والمكعبات يهيئ المتعلم لفهم الحمل والاستلاف بدقة.",
      steps: [
        "اختر المستوى: سهل (11–30)، متوسط (20–69)، أو متقدم (30–99).",
        "استخدم أزرار «+10 عمود» و«+1 مكعب» لتكوين العدد المطلوب.",
        "راقب القيمة الحالية ثم اضغط «تحقق» لكسب النجوم.",
      ],
      examples: [
        { label: "34 = 3 عشرات + 4 آحاد", detail: "3 أعمدة زرقاء (30) مع 4 مكعبات ذهبية (4) تكوّن العدد 34." },
        { label: "70 = 7 عشرات + 0 آحاد", detail: "وجود صفر في الآحاد يعني عدم الحاجة لأي مكعبات مفردة." },
      ],
      faqs: [
        { q: "لماذا نتعلم باستخدام الأعمدة والمكعبات؟", a: "تمنع النماذج البصرية خطأ عكس الأرقام مثل الخلط بين 25 و52." },
        { q: "هل يتوفر مؤقت اختياري؟", a: "نعم، اضغط زر المؤقت في الشريط العلوي عند الرغبة دون أي ضغط افتراضي." },
      ],
    },
    "ordering-two-digit-numbers": {
      concept: "لترتيب الأعداد من رقمين قارن خانة العشرات أولًا، وإذا تساوت العشرات قارن خانة الآحاد. التبديل بين التصاعدي والتنازلي يقوي فهم خط الأعداد.",
      steps: [
        "اختر المستوى: سهل (3 أعداد)، متوسط (4 أعداد)، أو متقدم (5 أعداد).",
        "انتبه لاتجاه الترتيب المطلوب: تصاعديًا أم تنازليًا.",
        "اضغط بطاقات الأعداد بالترتيب الصحيح، ويمكنك استخدام «تراجع» للتعديل.",
      ],
      examples: [
        { label: "تصاعدي: 18 < 34 < 57", detail: "العشرات تزداد بوضوح: 1 ثم 3 ثم 5." },
        { label: "تساوي العشرات: 42 < 49", detail: "كلاهما يحمل 4 عشرات فنقارن الآحاد: 2 أصغر من 9." },
      ],
      faqs: [
        { q: "ما أسرع طريقة للمقارنة؟", a: "افحص الرقم الأول (العشرات) في جميع البطاقات قبل النظر إلى الآحاد." },
        { q: "هل يخلط المستوى المتقدم بين الاتجاهين؟", a: "نعم، يتغير بين التصاعدي والتنازلي لتدريب التركيز في قراءة المطلوب." },
      ],
    },
    "ocean-addition-10": {
      concept: "الجمع يدمج مجموعتين معًا لإيجاد المجموع الكلي. عدّ الأسماك الملونة يرسخ خاصية الإبدال (3 + 2 = 2 + 3) وإتقان أزواج العدد 10.",
      steps: [
        "اختر المستوى: سهل (حتى 5)، متوسط (حتى 8)، أو متقدم (حتى 10).",
        "عدّ مجموعتَي الأسماك على اليمين واليسار.",
        "اضغط الإجابة الصحيحة من الأزرار الكبيرة.",
      ],
      examples: [
        { label: "3 + 2 = 5", detail: "3 أسماك برتقالية + 2 ورديتان = 5 أسماك معًا." },
        { label: "6 + 4 = 10", detail: "من أهم أزواج «تكوين العشرة» للحساب الذهني السريع." },
      ],
      faqs: [
        { q: "لماذا نتقن الجمع ضمن 10 أولًا؟", a: "إتقان حدود العشرة يسهّل جميع عمليات الجمع الأكبر لاحقًا." },
        { q: "هل يمكن كتم الصوت؟", a: "نعم، زر الصوت في الأعلى يسمح بالتشغيل أو الكتم في أي لحظة." },
      ],
    },
    "subtraction-magic-10": {
      concept: "الطرح يكشف المتبقي عند أخذ جزء من الكل (الكل − الجزء = الباقي). رؤية العناصر تختفي بصريًا تحوّل علامة الناقص إلى صورة مفهومة فورًا.",
      steps: [
        "اختر المستوى: سهل (ضمن 5)، متوسط (ضمن 8)، أو متقدم (ضمن 10).",
        "اضغط الكرات لإخفاء العدد المطروح أو عدّ الكرات المتبقية المضيئة.",
        "اختر الناتج الصحيح من الأزرار.",
      ],
      examples: [
        { label: "6 − 2 = 4", detail: "نبدأ بـ 6 كرات؛ تختفي اثنتان فيبقى 4 كرات مضيئة." },
        { label: "9 − 5 = 4", detail: "للتأكد اجمع الباقي مع المطروح: 4 + 5 = 9." },
      ],
      faqs: [
        { q: "كيف يتحقق الطفل من ناتج الطرح؟", a: "بإعادة جمع الناتج مع العدد المطروح؛ إن عاد الكل فالإجابة صحيحة." },
        { q: "هل تتفاعل الكرات مع اللمس؟", a: "نعم، يمكنك لمس كل كرة مباشرة لإخفائها بمتعة." },
      ],
    },
    "fact-families-triangle": {
      concept: "تربط عائلة الحقائق ثلاثة أرقام في أربع عمليات مترابطة (جمعان وطرحان). فهم أن 4 و5 و9 عائلة واحدة يقلص جهد الحفظ إلى النصف.",
      steps: [
        "اختر المستوى: سهل (مجموع ≤ 6)، متوسط (≤ 10)، أو متقدم (≤ 18).",
        "لاحظ العدد الكلي في قمة المثلث والجزأين في القاعدة.",
        "اختر الرقم الناقص لإكمال المعادلة المعروضة.",
      ],
      examples: [
        { label: "مثلث (9، 4، 5)", detail: "4+5=9 و5+4=9 و9−4=5 و9−5=4 كلها من نفس العائلة." },
        { label: "إيجاد جزء ناقص", detail: "في 9 − [؟] = 4 يكون الجواب هو الزاوية الثالثة: 5." },
      ],
      faqs: [
        { q: "ما فائدة مثلث عائلات الحقائق؟", a: "يتقن المتعلم 4 معادلات من خلال علاقة واحدة ويفهم العلاقة العكسية." },
        { q: "ماذا عن المضاعفات مثل 5 + 5 = 10؟", a: "تشكّل عائلة مختصرة من معادلتين: 5+5=10 و10−5=5." },
      ],
    },
  },
  es: {
    "tens-and-ones-blocks": {
      concept: "Cada barra vale 10 cubos unitarios. Formar números con decenas y unidades fortalece el valor posicional.",
      steps: ["Elige 11–30, 20–69 o 30–99.", "Usa +10 y +1 para construir la meta.", "Pulsa Comprobar."],
      examples: [{ label: "34 = 3 dec + 4 uni", detail: "3 barras (30) + 4 cubos (4)." }, { label: "70 = 7 dec + 0 uni", detail: "No se necesitan cubos sueltos." }],
      faqs: [{ q: "¿Por qué usar bloques?", a: "Evita invertir cifras como 25 y 52." }, { q: "¿Hay cronómetro opcional?", a: "Sí, actívalo desde la barra superior." }],
    },
    "ordering-two-digit-numbers": {
      concept: "Compara primero las decenas; si coinciden, compara las unidades.",
      steps: ["Elige 3, 4 o 5 tarjetas.", "Revisa si es de menor a mayor o al revés.", "Toca las tarjetas en orden."],
      examples: [{ label: "18 < 34 < 57", detail: "Las decenas suben: 1, 3, 5." }, { label: "42 < 49", detail: "Igual decena (4), 2 < 9." }],
      faqs: [{ q: "¿Cuál es el truco?", a: "Mira siempre el dígito de las decenas primero." }, { q: "¿Puedo deshacer?", a: "Sí, pulsa Deshacer cuando quieras." }],
    },
    "ocean-addition-10": {
      concept: "Sumar reúne dos grupos de peces en un total dentro de 10.",
      steps: ["Elige rango hasta 5, 8 o 10.", "Cuenta ambos grupos de peces.", "Pulsa la suma correcta."],
      examples: [{ label: "3 + 2 = 5", detail: "3 peces + 2 peces = 5." }, { label: "6 + 4 = 10", detail: "Pareja clave para formar 10." }],
      faqs: [{ q: "¿Por qué hasta 10?", a: "Facilita todo el cálculo mental posterior." }, { q: "¿Tiene sonido opcional?", a: "Sí, se silencia con un clic." }],
    },
    "subtraction-magic-10": {
      concept: "Restar muestra cuántas esferas quedan al retirar una parte del total.",
      steps: ["Elige hasta 5, 8 o 10.", "Toca esferas para hacerlas desaparecer.", "Elige el resultado restante."],
      examples: [{ label: "6 − 2 = 4", detail: "6 menos 2 deja 4 esferas." }, { label: "9 − 5 = 4", detail: "Comprueba: 4 + 5 = 9." }],
      faqs: [{ q: "¿Cómo comprobar una resta?", a: "Suma el resultado con lo restado." }, { q: "¿Es táctil?", a: "Sí, toca las esferas directamente." }],
    },
    "fact-families-triangle": {
      concept: "Tres números forman hasta cuatro operaciones inversas de suma y resta.",
      steps: ["Elige suma ≤6, ≤10 o ≤18.", "Observa el todo arriba y las partes abajo.", "Completa el número faltante."],
      examples: [{ label: "(9, 4, 5)", detail: "4+5=9, 5+4=9, 9−4=5, 9−5=4." }, { label: "9 − ? = 4", detail: "La esquina faltante es 5." }],
      faqs: [{ q: "¿Qué ventaja ofrece?", a: "Un triángulo enseña cuatro operaciones a la vez." }, { q: "¿Incluye dobles?", a: "Sí, como 5+5=10 y 10−5=5." }],
    },
  },
  fr: {
    "tens-and-ones-blocks": {
      concept: "Une barre vaut 10 cubes unités. Manipuler dizaines et unités ancre la numération décimale.",
      steps: ["Choisis 11–30, 20–69 ou 30–99.", "Ajoute des barres +10 et des cubes +1.", "Clique Vérifier."],
      examples: [{ label: "34 = 3 diz + 4 uni", detail: "3 barres (30) + 4 cubes (4)." }, { label: "70 = 7 diz + 0 uni", detail: "Aucun cube isolé nécessaire." }],
      faqs: [{ q: "Pourquoi ce visuel ?", a: "Il évite les confusions comme 25 et 52." }, { q: "Y a-t-il un chrono ?", a: "Oui, activable à volonté." }],
    },
    "ordering-two-digit-numbers": {
      concept: "Compare d'abord les dizaines, puis les unités en cas d'égalité.",
      steps: ["Choisis 3, 4 ou 5 nombres.", "Lis le sens demandé.", "Touche les cartes dans l'ordre."],
      examples: [{ label: "18 < 34 < 57", detail: "Dizaines : 1, 3, 5." }, { label: "42 < 49", detail: "Même dizaine (4), 2 < 9." }],
      faqs: [{ q: "Astuce rapide ?", a: "Regarde toujours le chiffre des dizaines en premier." }, { q: "Puis-je annuler ?", a: "Oui, grâce au bouton Annuler." }],
    },
    "ocean-addition-10": {
      concept: "L'addition réunit deux bancs de poissons pour trouver le total jusqu'à 10.",
      steps: ["Choisis ≤5, ≤8 ou ≤10.", "Compte les deux groupes.", "Choisis la bonne somme."],
      examples: [{ label: "3 + 2 = 5", detail: "3 + 2 poissons = 5." }, { label: "6 + 4 = 10", detail: "Un complément à 10 essentiel." }],
      faqs: [{ q: "Pourquoi maîtriser 10 ?", a: "C'est la base du calcul mental." }, { q: "Son désactivable ?", a: "Oui, d'un simple clic." }],
    },
    "subtraction-magic-10": {
      concept: "La soustraction calcule ce qu'il reste quand une partie disparaît.",
      steps: ["Choisis ≤5, ≤8 ou ≤10.", "Touche les perles à retirer.", "Choisis le reste."],
      examples: [{ label: "6 − 2 = 4", detail: "Il reste 4 perles visibles." }, { label: "9 − 5 = 4", detail: "Vérifie : 4 + 5 = 9." }],
      faqs: [{ q: "Comment vérifier ?", a: "Additionne le résultat et le nombre retiré." }, { q: "Interactif au doigt ?", a: "Oui, chaque perle disparaît au toucher." }],
    },
    "fact-families-triangle": {
      concept: "Un triangle relie trois nombres en quatre calculs inverses.",
      steps: ["Choisis ≤6, ≤10 ou ≤18.", "Observe le sommet et la base.", "Complète le nombre manquant."],
      examples: [{ label: "(9, 4, 5)", detail: "4+5=9, 5+4=9, 9−4=5, 9−5=4." }, { label: "9 − ? = 4", detail: "Le troisième coin est 5." }],
      faqs: [{ q: "Quel est l'atout ?", a: "Retenir un seul lien pour quatre opérations." }, { q: "Et les doubles ?", a: "Oui, 5+5=10 et 10−5=5." }],
    },
  },
  de: {
    "tens-and-ones-blocks": {
      concept: "Eine Zehnerstange entspricht 10 Einerwürfeln. Das sichert den Stellenwert.",
      steps: ["Wähle 11–30, 20–69 oder 30–99.", "Baue mit +10 und +1.", "Tippe auf Prüfen."],
      examples: [{ label: "34 = 3 Z + 4 E", detail: "3 Stangen + 4 Würfel." }, { label: "70 = 7 Z + 0 E", detail: "Keine einzelnen Würfel nötig." }],
      faqs: [{ q: "Warum Blöcke?", a: "Sie verhindern Zahlendreher wie 25 und 52." }, { q: "Gibt es einen Timer?", a: "Ja, optional zuschaltbar." }],
    },
    "ordering-two-digit-numbers": {
      concept: "Vergleiche zuerst die Zehner, dann erst die Einer.",
      steps: ["Wähle 3, 4 oder 5 Karten.", "Achte auf auf- oder absteigend.", "Tippe die Karten der Reihe nach."],
      examples: [{ label: "18 < 34 < 57", detail: "Zehner steigen: 1, 3, 5." }, { label: "42 < 49", detail: "Gleiche Zehner, 2 < 9." }],
      faqs: [{ q: "Schnellster Trick?", a: "Immer zuerst die Zehnerziffer ansehen." }, { q: "Kann ich korrigieren?", a: "Ja, mit Zurück." }],
    },
    "ocean-addition-10": {
      concept: "Addition verbindet zwei Fischgruppen zu einer Gesamtsumme bis 10.",
      steps: ["Wähle bis 5, 8 oder 10.", "Zähle beide Gruppen.", "Tippe die Summe."],
      examples: [{ label: "3 + 2 = 5", detail: "3 Fische + 2 Fische = 5." }, { label: "6 + 4 = 10", detail: "Wichtige Verliebte Zahl zur 10." }],
      faqs: [{ q: "Warum bis 10?", a: "Stärkt alles spätere Kopfrechnen." }, { q: "Ton abschaltbar?", a: "Ja, jederzeit oben." }],
    },
    "subtraction-magic-10": {
      concept: "Subtraktion zeigt, was übrig bleibt, wenn ein Teil verschwindet.",
      steps: ["Wähle bis 5, 8 oder 10.", "Tippe Kugeln weg.", "Wähle den Rest."],
      examples: [{ label: "6 − 2 = 4", detail: "4 Kugeln bleiben übrig." }, { label: "9 − 5 = 4", detail: "Probe: 4 + 5 = 9." }],
      faqs: [{ q: "Wie prüfen?", a: "Umkehraufgabe rechnen: Rest + Abzug." }, { q: "Per Klick spielbar?", a: "Ja, jede Kugel verschwindet direkt." }],
    },
    "fact-families-triangle": {
      concept: "Drei Zahlen bilden im Dreieck vier zusammengehörige Plus- und Minusaufgaben.",
      steps: ["Wähle bis 6, 10 oder 18.", "Lies Spitze und Basis.", "Ergänze die Lücke."],
      examples: [{ label: "(9, 4, 5)", detail: "4+5=9, 5+4=9, 9−4=5, 9−5=4." }, { label: "9 − ? = 4", detail: "Die fehlende Ecke ist 5." }],
      faqs: [{ q: "Was bringt das?", a: "Ein Bild merkt sich vier Aufgaben." }, { q: "Gibt es Verdopplungen?", a: "Ja, etwa 5+5=10." }],
    },
  },
  pt: {
    "tens-and-ones-blocks": {
      concept: "Cada barra vale 10 cubos unitários, reforçando dezenas e unidades.",
      steps: ["Escolha 11–30, 20–69 ou 30–99.", "Use +10 e +1 para formar o valor.", "Toque em Verificar."],
      examples: [{ label: "34 = 3 dez + 4 uni", detail: "3 barras (30) + 4 cubos (4)." }, { label: "70 = 7 dez + 0 uni", detail: "Nenhum cubo solto necessário." }],
      faqs: [{ q: "Por que usar blocos?", a: "Evita trocas como 25 e 52." }, { q: "Tem timer opcional?", a: "Sim, no topo da tela." }],
    },
    "ordering-two-digit-numbers": {
      concept: "Compare primeiro as dezenas; se empatarem, compare as unidades.",
      steps: ["Escolha 3, 4 ou 5 números.", "Veja se é crescente ou decrescente.", "Toque na ordem certa."],
      examples: [{ label: "18 < 34 < 57", detail: "Dezenas: 1, 3 e 5." }, { label: "42 < 49", detail: "4 dezenas iguais; 2 < 9." }],
      faqs: [{ q: "Dica rápida?", a: "Olhe sempre o primeiro dígito antes." }, { q: "Posso desfazer?", a: "Sim, toque em Desfazer." }],
    },
    "ocean-addition-10": {
      concept: "A adição junta dois grupos de peixes para formar o total até 10.",
      steps: ["Escolha até 5, 8 ou 10.", "Conte os dois grupos.", "Escolha a soma."],
      examples: [{ label: "3 + 2 = 5", detail: "3 peixes + 2 peixes = 5." }, { label: "6 + 4 = 10", detail: "Dupla essencial do 10." }],
      faqs: [{ q: "Por que até 10?", a: "Facilita toda a aritmética mental." }, { q: "Tem som opcional?", a: "Sim, pode silenciar acima." }],
    },
    "subtraction-magic-10": {
      concept: "Subtrair mostra quantos itens sobram depois de retirar uma parte.",
      steps: ["Escolha até 5, 8 ou 10.", "Toque para sumir a parte subtraída.", "Escolha quantos sobram."],
      examples: [{ label: "6 − 2 = 4", detail: "Sobram 4 esferas acesas." }, { label: "9 − 5 = 4", detail: "Confira: 4 + 5 = 9." }],
      faqs: [{ q: "Como conferir?", a: "Some o resto com o valor retirado." }, { q: "Funciona por toque?", a: "Sim, basta tocar nas esferas." }],
    },
    "fact-families-triangle": {
      concept: "Três números geram quatro operações relacionadas de soma e subtração.",
      steps: ["Escolha ≤6, ≤10 ou ≤18.", "Observe o todo no topo.", "Complete o número faltante."],
      examples: [{ label: "(9, 4, 5)", detail: "4+5=9, 5+4=9, 9−4=5, 9−5=4." }, { label: "9 − ? = 4", detail: "O valor ausente é 5." }],
      faqs: [{ q: "Qual a vantagem?", a: "Aprende 4 contas de uma só vez." }, { q: "E números dobrados?", a: "Sim, como 5+5=10." }],
    },
  },
  "pt-pt": {
    "tens-and-ones-blocks": {
      concept: "Cada barra vale 10 cubos unitários, consolidando o valor posicional.",
      steps: ["Escolhe 11–30, 20–69 ou 30–99.", "Usa +10 e +1 para construir.", "Clica Verificar."],
      examples: [{ label: "34 = 3 dez + 4 uni", detail: "3 barras (30) + 4 cubos (4)." }, { label: "70 = 7 dez + 0 uni", detail: "Zero cubos soltos." }],
      faqs: [{ q: "Porquê usar blocos?", a: "Evita trocar algarismos como 25 e 52." }, { q: "Há cronómetro?", a: "Sim, opcional na barra." }],
    },
    "ordering-two-digit-numbers": {
      concept: "Compara primeiro as dezenas e depois as unidades.",
      steps: ["Escolhe 3, 4 ou 5 números.", "Lê o sentido pedido.", "Toca pela ordem certa."],
      examples: [{ label: "18 < 34 < 57", detail: "Dezenas: 1, 3, 5." }, { label: "42 < 49", detail: "Mesma dezena; 2 < 9." }],
      faqs: [{ q: "Estratégia rápida?", a: "Olha primeiro para o algarismo das dezenas." }, { q: "Posso anular?", a: "Sim, com o botão Anular." }],
    },
    "ocean-addition-10": {
      concept: "A adição junta dois grupos de peixes até ao total de 10.",
      steps: ["Escolhe até 5, 8 ou 10.", "Conta os dois grupos.", "Escolhe o total."],
      examples: [{ label: "3 + 2 = 5", detail: "3 peixes + 2 peixes = 5." }, { label: "6 + 4 = 10", detail: "Par essencial para fazer 10." }],
      faqs: [{ q: "Porquê até 10?", a: "Base de todo o cálculo mental." }, { q: "Som opcional?", a: "Sim, podes silenciar." }],
    },
    "subtraction-magic-10": {
      concept: "A subtração revela o que fica após retirar uma parte.",
      steps: ["Escolhe até 5, 8 ou 10.", "Toca para esconder as esferas.", "Escolhe o resto."],
      examples: [{ label: "6 − 2 = 4", detail: "Ficam 4 esferas visíveis." }, { label: "9 − 5 = 4", detail: "Confirma: 4 + 5 = 9." }],
      faqs: [{ q: "Como confirmar?", a: "Soma o resto ao valor retirado." }, { q: "Funciona ao toque?", a: "Sim, toca diretamente." }],
    },
    "fact-families-triangle": {
      concept: "Três números formam quatro operações inversas no triângulo.",
      steps: ["Escolhe ≤6, ≤10 ou ≤18.", "Observa o todo no topo.", "Completa o valor em falta."],
      examples: [{ label: "(9, 4, 5)", detail: "4+5=9, 5+4=9, 9−4=5, 9−5=4." }, { label: "9 − ? = 4", detail: "A resposta é 5." }],
      faqs: [{ q: "Porquê usar triângulos?", a: "Liga adição e subtração visualmente." }, { q: "Inclui duplos?", a: "Sim, como 5+5=10." }],
    },
  },
  tr: {
    "tens-and-ones-blocks": {
      concept: "Her onluk çubuk 10 birlik küpe eşittir; bu yapı basamak değerini somutlaştırır.",
      steps: ["11–30, 20–69 veya 30–99 seçin.", "+10 ve +1 ile hedefi oluşturun.", "Kontrol Et'e basın."],
      examples: [{ label: "34 = 3 onluk + 4 birlik", detail: "3 çubuk (30) + 4 küp (4)." }, { label: "70 = 7 onluk + 0 birlik", detail: "Tekli küpe gerek yok." }],
      faqs: [{ q: "Neden bloklar?", a: "25 ile 52 gibi ters okumaları önler." }, { q: "Sayaç isteğe bağlı mı?", a: "Evet, üst çubuktan açılır." }],
    },
    "ordering-two-digit-numbers": {
      concept: "Önce onlar basamağını, eşitse birler basamağını karşılaştırın.",
      steps: ["3, 4 veya 5 kart seçin.", "Sıralama yönünü okuyun.", "Doğru sırayla dokunun."],
      examples: [{ label: "18 < 34 < 57", detail: "Onluklar artar: 1, 3, 5." }, { label: "42 < 49", detail: "Onluklar eşit, 2 < 9." }],
      faqs: [{ q: "En hızlı yol?", a: "Hep ilk rakama (onlar) bakın." }, { q: "Geri alabilir miyim?", a: "Evet, Geri al tuşuyla." }],
    },
    "ocean-addition-10": {
      concept: "Toplama iki balık grubunu 10 içinde birleştirir.",
      steps: ["5, 8 veya 10 sınırı seçin.", "İki grubu da sayın.", "Doğru toplamı seçin."],
      examples: [{ label: "3 + 2 = 5", detail: "3 balık + 2 balık = 5." }, { label: "6 + 4 = 10", detail: "10'a tamamlayan temel çift." }],
      faqs: [{ q: "Neden önce 10 içi?", a: "Zihinden toplamanın temelidir." }, { q: "Ses kapatılabilir mi?", a: "Evet, tek dokunuşla." }],
    },
    "subtraction-magic-10": {
      concept: "Çıkarma, çıkarılan kısım kaybolunca geriye kaç tane kaldığını gösterir.",
      steps: ["5, 8 veya 10 sınırı seçin.", "Küreleri dokunarak gizleyin.", "Kalan sayıyı seçin."],
      examples: [{ label: "6 − 2 = 4", detail: "4 parlak küre kalır." }, { label: "9 − 5 = 4", detail: "Kontrol: 4 + 5 = 9." }],
      faqs: [{ q: "Nasıl doğrulanır?", a: "Kalan ile çıkarılanı tekrar toplayın." }, { q: "Dokunmatik mi?", a: "Evet, her küre etkileşimlidir." }],
    },
    "fact-families-triangle": {
      concept: "Üç sayı aynı üçgende dört bağlantılı toplama ve çıkarma işlemi kurar.",
      steps: ["≤6, ≤10 veya ≤18 seçin.", "Tepeye ve tabana bakın.", "Eksik sayıyı seçin."],
      examples: [{ label: "(9, 4, 5)", detail: "4+5=9, 5+4=9, 9−4=5, 9−5=4." }, { label: "9 − ? = 4", detail: "Eksik köşe 5'tir." }],
      faqs: [{ q: "Neden etkili?", a: "Tek üçgen dört işlemi öğretir." }, { q: "Çiftler var mı?", a: "Evet, 5+5=10 gibi." }],
    },
  },
  zh: {
    "tens-and-ones-blocks": {
      concept: "每根十位棒等于10个个位方块，直观理解十进制位值。",
      steps: ["选择 11–30、20–69 或 30–99。", "点击 +10 和 +1 拼出目标。", "点击检查。"],
      examples: [{ label: "34 = 3十 + 4个", detail: "3根棒(30)+4个方块(4)。" }, { label: "70 = 7十 + 0个", detail: "个位不需要方块。" }],
      faqs: [{ q: "为什么用积木？", a: "避免把 25 和 52 混淆。" }, { q: "有可选计时器吗？", a: "有，随时可在工具栏开启。" }],
    },
    "ordering-two-digit-numbers": {
      concept: "比较两位数时先看十位，相同再看个位。",
      steps: ["选择 3、4 或 5 张卡片。", "看清从小到大还是从大到小。", "按顺序点击。"],
      examples: [{ label: "18 < 34 < 57", detail: "十位依次为 1、3、5。" }, { label: "42 < 49", detail: "十位相同，2 < 9。" }],
      faqs: [{ q: "最快技巧？", a: "先扫视十位数字。" }, { q: "能撤销吗？", a: "可以，随时点撤销。" }],
    },
    "ocean-addition-10": {
      concept: "加法把两组小鱼合并成一个总数。",
      steps: ["选择上限 5、8 或 10。", "数出左右两组小鱼。", "点击正确答案。"],
      examples: [{ label: "3 + 2 = 5", detail: "3条 + 2条 = 5条。" }, { label: "6 + 4 = 10", detail: "凑十法的关键组合。" }],
      faqs: [{ q: "为何先练10以内？", a: "它是所有心算加减的基础。" }, { q: "能静音吗？", a: "可以随时关闭音效。" }],
    },
    "subtraction-magic-10": {
      concept: "减法求取走一部分后还剩多少。",
      steps: ["选择上限 5、8 或 10。", "点击魔法球将其变走。", "选出剩余数量。"],
      examples: [{ label: "6 − 2 = 4", detail: "剩下4颗发亮的球。" }, { label: "9 − 5 = 4", detail: "验算：4 + 5 = 9。" }],
      faqs: [{ q: "怎么验算？", a: "把差和减数相加看是否等于总数。" }, { q: "支持触屏吗？", a: "支持直接点击每颗球。" }],
    },
    "fact-families-triangle": {
      concept: "三个数字在三角形中组成四道互逆的加减算式。",
      steps: ["选择 ≤6、≤10 或 ≤18。", "看顶点总数和底角。", "填入缺失数字。"],
      examples: [{ label: "(9, 4, 5)", detail: "4+5=9, 5+4=9, 9−4=5, 9−5=4。" }, { label: "9 − ? = 4", detail: "缺失数字是 5。" }],
      faqs: [{ q: "有什么好处？", a: "记住一组数即可掌握四道题。" }, { q: "包含相同加数吗？", a: "包含，例如 5+5=10。" }],
    },
  },
  ru: {
    "tens-and-ones-blocks": {
      concept: "Одна полоска равна 10 кубикам единиц, что наглядно объясняет разряды.",
      steps: ["Выберите 11–30, 20–69 или 30–99.", "Собирайте кнопками +10 и +1.", "Нажмите Проверить."],
      examples: [{ label: "34 = 3 дес + 4 ед", detail: "3 полоски (30) + 4 кубика (4)." }, { label: "70 = 7 дес + 0 ед", detail: "Отдельные кубики не нужны." }],
      faqs: [{ q: "Зачем блоки?", a: "Помогают не путать 25 и 52." }, { q: "Есть ли таймер?", a: "Да, включается по желанию." }],
    },
    "ordering-two-digit-numbers": {
      concept: "Сначала сравнивайте десятки; если они равны — единицы.",
      steps: ["Выберите 3, 4 или 5 чисел.", "Проверьте порядок.", "Нажимайте карточки по очереди."],
      examples: [{ label: "18 < 34 < 57", detail: "Десятки растут: 1, 3, 5." }, { label: "42 < 49", detail: "Десятки равны, 2 < 9." }],
      faqs: [{ q: "Быстрый совет?", a: "Всегда смотрите на первую цифру." }, { q: "Можно отменить?", a: "Да, кнопкой Отменить." }],
    },
    "ocean-addition-10": {
      concept: "Сложение объединяет две группы рыбок в общую сумму до 10.",
      steps: ["Выберите предел 5, 8 или 10.", "Посчитайте обе группы.", "Выберите сумму."],
      examples: [{ label: "3 + 2 = 5", detail: "3 рыбки + 2 рыбки = 5." }, { label: "6 + 4 = 10", detail: "Важная пара до 10." }],
      faqs: [{ q: "Зачем счёт до 10?", a: "Основа устного счёта." }, { q: "Можно выключить звук?", a: "Да, в верхней панели." }],
    },
    "subtraction-magic-10": {
      concept: "Вычитание показывает остаток после исчезновения части предметов.",
      steps: ["Выберите предел 5, 8 или 10.", "Нажимайте на шары, чтобы убрать их.", "Выберите остаток."],
      examples: [{ label: "6 − 2 = 4", detail: "Остаётся 4 шара." }, { label: "9 − 5 = 4", detail: "Проверка: 4 + 5 = 9." }],
      faqs: [{ q: "Как проверить?", a: "Сложите остаток с вычитаемым." }, { q: "Интерактивно?", a: "Да, каждый шар убирается нажатием." }],
    },
    "fact-families-triangle": {
      concept: "Три числа в треугольнике образуют четыре обратных примера.",
      steps: ["Выберите ≤6, ≤10 или ≤18.", "Посмотрите на вершину и основание.", "Подставьте число."],
      examples: [{ label: "(9, 4, 5)", detail: "4+5=9, 5+4=9, 9−4=5, 9−5=4." }, { label: "9 − ? = 4", detail: "Недостающее число — 5." }],
      faqs: [{ q: "В чём польза?", a: "Один треугольник учит сразу четыре факта." }, { q: "Бывают двойные?", a: "Да, например 5+5=10." }],
    },
  },
  hi: {
    "tens-and-ones-blocks": {
      concept: "एक दहाई की छड़ 10 इकाई घनों के बराबर होती है।",
      steps: ["11–30, 20–69 या 30–99 चुनें।", "+10 और +1 से संख्या बनाएँ।", "जाँचें दबाएँ।"],
      examples: [{ label: "34 = 3 दहाई + 4 इकाई", detail: "3 छड़ें + 4 घन = 34।" }, { label: "70 = 7 दहाई + 0 इकाई", detail: "कोई अलग घन नहीं।" }],
      faqs: [{ q: "ब्लॉक क्यों?", a: "25 और 52 जैसी गलती रोकता है।" }, { q: "टाइमर है?", a: "हाँ, वैकल्पिक रूप से ऊपर उपलब्ध है।" }],
    },
    "ordering-two-digit-numbers": {
      concept: "पहले दहाई का अंक देखें; बराबर होने पर इकाई देखें।",
      steps: ["3, 4 या 5 संख्याएँ चुनें।", "बढ़ते/घटते क्रम को पढ़ें।", "सही क्रम में टैप करें।"],
      examples: [{ label: "18 < 34 < 57", detail: "दहाई: 1, 3, 5।" }, { label: "42 < 49", detail: "दहाई समान, 2 < 9।" }],
      faqs: [{ q: "तेज़ तरीका?", a: "हमेशा पहला अंक पहले देखें।" }, { q: "गलती सुधार सकते हैं?", a: "हाँ, पीछे बटन से।" }],
    },
    "ocean-addition-10": {
      concept: "जोड़ दो मछली समूहों को मिलाकर कुल संख्या बताता है।",
      steps: ["5, 8 या 10 सीमा चुनें।", "दोनों समूह गिनें।", "सही योग चुनें।"],
      examples: [{ label: "3 + 2 = 5", detail: "3 + 2 = 5 मछलियाँ।" }, { label: "6 + 4 = 10", detail: "10 बनाने की मुख्य जोड़ी।" }],
      faqs: [{ q: "10 तक क्यों?", a: "यह मानसिक गणित की नींव है।" }, { q: "आवाज़ बंद कर सकते हैं?", a: "हाँ, कभी भी।" }],
    },
    "subtraction-magic-10": {
      concept: "घटाव बताता है कि कुछ हटाने के बाद कितना बचा।",
      steps: ["5, 8 या 10 सीमा चुनें।", "गोले टैप करके गायब करें।", "बचा हुआ उत्तर चुनें।"],
      examples: [{ label: "6 − 2 = 4", detail: "4 गोले शेष रहते हैं।" }, { label: "9 − 5 = 4", detail: "जाँच: 4 + 5 = 9।" }],
      faqs: [{ q: "उत्तर कैसे जाँचें?", a: "बचे मान में घटाया गया जोड़ दें।" }, { q: "टच फ्रेंडली है?", a: "हाँ, सीधे गोलों पर टैप करें।" }],
    },
    "fact-families-triangle": {
      concept: "तीन संख्याएँ त्रिभुज में चार जोड़-घटाव वाक्य बनाती हैं।",
      steps: ["≤6, ≤10 या ≤18 चुनें।", "शीर्ष और आधार देखें।", "छूटी संख्या चुनें।"],
      examples: [{ label: "(9, 4, 5)", detail: "4+5=9, 5+4=9, 9−4=5, 9−5=4।" }, { label: "9 − ? = 4", detail: "छूटा कोना 5 है।" }],
      faqs: [{ q: "क्या लाभ है?", a: "एक त्रिभुज चार तथ्य सिखाता है।" }, { q: "युग्म आते हैं?", a: "हाँ, जैसे 5+5=10।" }],
    },
  },
  ja: {
    "tens-and-ones-blocks": {
      concept: "10のぼう1本は1のブロック10こ分です。位どりが目で見て分かります。",
      steps: ["11–30・20–69・30–99から選ぶ。", "+10と+1で作る。", "こたえ合わせを押す。"],
      examples: [{ label: "34 = 3十 + 4一", detail: "ぼう3本(30)＋ブロック4こ(4)。" }, { label: "70 = 7十 + 0一", detail: "1のブロックはいりません。" }],
      faqs: [{ q: "なぜブロックを使う？", a: "25と52の見まちがいを防ぎます。" }, { q: "タイマーはある？", a: "はい、上でいつでもオン/オフできます。" }],
    },
    "ordering-two-digit-numbers": {
      concept: "まず十の位をくらべ、同じなら一の位をくらべます。",
      steps: ["3・4・5まいから選ぶ。", "小さい順か大きい順か確認。", "順番にタップする。"],
      examples: [{ label: "18 < 34 < 57", detail: "十の位が 1, 3, 5。" }, { label: "42 < 49", detail: "十の位が同じ4で 2 < 9。" }],
      faqs: [{ q: "コツは？", a: "先に左の数字（十の位）を見る。" }, { q: "やり直せる？", a: "はい、戻すボタンが使えます。" }],
    },
    "ocean-addition-10": {
      concept: "たし算は2つの魚のグループを合わせた合計を求めます。",
      steps: ["5・8・10までから選ぶ。", "左右の魚をかぞえる。", "正しい合計を選ぶ。"],
      examples: [{ label: "3 + 2 = 5", detail: "魚3匹＋2匹＝5匹。" }, { label: "6 + 4 = 10", detail: "10を作る大切な組み合わせ。" }],
      faqs: [{ q: "なぜ10まで？", a: "くり上がり暗算の基礎になるからです。" }, { q: "音は消せる？", a: "はい、いつでも消音できます。" }],
    },
    "subtraction-magic-10": {
      concept: "ひき算はへった後ののこりの数を求めます。",
      steps: ["5・8・10までから選ぶ。", "玉をタップして消す。", "のこった数を選ぶ。"],
      examples: [{ label: "6 − 2 = 4", detail: "4こが光ってのこります。" }, { label: "9 − 5 = 4", detail: "たしかめ：4 + 5 = 9。" }],
      faqs: [{ q: "たしかめ方法は？", a: "のこりとひいた数を足し戻します。" }, { q: "タッチで動く？", a: "はい、玉を直接タップできます。" }],
    },
    "fact-families-triangle": {
      concept: "3つの数は三角形の中で4つのたし算・ひき算の式につながります。",
      steps: ["≤6・≤10・≤18を選ぶ。", "頂点と下の2つを見る。", "あてはまる数を選ぶ。"],
      examples: [{ label: "(9, 4, 5)", detail: "4+5=9, 5+4=9, 9−4=5, 9−5=4。" }, { label: "9 − ? = 4", detail: "かくれていた数は5。" }],
      faqs: [{ q: "いいところは？", a: "1つの図で4つの式を覚えられます。" }, { q: "同じ数もある？", a: "はい、5+5=10などが出ます。" }],
    },
  },
  ko: {
    "tens-and-ones-blocks": {
      concept: "10막대 1개는 1블록 10개와 같습니다. 자릿값을 눈으로 바로 이해할 수 있습니다.",
      steps: ["11–30·20–69·30–99 중 선택.", "+10과 +1로 만드세요.", "정답 확인을 누르세요."],
      examples: [{ label: "34 = 3십 + 4일", detail: "막대 3개(30) + 블록 4개(4)." }, { label: "70 = 7십 + 0일", detail: "1블록이 필요 없습니다." }],
      faqs: [{ q: "왜 블록을 쓰나요?", a: "25와 52를 헷갈리는 실수를 막아줍니다." }, { q: "타이머가 있나요?", a: "네, 위에서 언제든 켜고 끌 수 있습니다." }],
    },
    "ordering-two-digit-numbers": {
      concept: "먼저 십의 자리를 비교하고 같으면 일의 자리를 비교합니다.",
      steps: ["3·4·5장 중 선택.", "작은 순인지 큰 순인지 확인.", "순서대로 탭하세요."],
      examples: [{ label: "18 < 34 < 57", detail: "십의 자리가 1, 3, 5." }, { label: "42 < 49", detail: "십의 자리 4가 같고 2 < 9." }],
      faqs: [{ q: "꿀팁은?", a: "왼쪽 숫자(십의 자리)부터 먼저 보세요." }, { q: "다시 할 수 있나요?", a: "네, 되돌리기 버튼이 있습니다." }],
    },
    "ocean-addition-10": {
      concept: "덧셈은 두 물고기 무리를 합친 전체 개수를 구합니다.",
      steps: ["5·8·10까지 중 선택.", "왼쪽·오른쪽 물고기를 세세요.", "올바른 합을 고르세요."],
      examples: [{ label: "3 + 2 = 5", detail: "물고기 3마리 + 2마리 = 5마리." }, { label: "6 + 4 = 10", detail: "10을 만드는 중요한 짝꿍." }],
      faqs: [{ q: "왜 10까지인가요?", a: "받아올림 암산의 핵심 기초이기 때문입니다." }, { q: "소리를 끌 수 있나요?", a: "네, 언제든 음소거 가능합니다." }],
    },
    "subtraction-magic-10": {
      concept: "뺄셈은 줄어든 뒤 남은 개수를 구합니다.",
      steps: ["5·8·10까지 중 선택.", "구슬을 탭해서 없애세요.", "남은 개수를 고르세요."],
      examples: [{ label: "6 − 2 = 4", detail: "4개가 반짝이며 남습니다." }, { label: "9 − 5 = 4", detail: "검산: 4 + 5 = 9." }],
      faqs: [{ q: "검산 방법은?", a: "남은 수와 뺀 수를 다시 더해 봅니다." }, { q: "터치로 되나요?", a: "네, 구슬을 직접 탭할 수 있습니다." }],
    },
    "fact-families-triangle": {
      concept: "세 숫자는 삼각형 속에서 네 개의 덧셈·뺄셈 식으로 연결됩니다.",
      steps: ["≤6·≤10·≤18 선택.", "꼭짓점과 아래 두 수를 확인.", "빈칸에 맞는 수를 고르세요."],
      examples: [{ label: "(9, 4, 5)", detail: "4+5=9, 5+4=9, 9−4=5, 9−5=4." }, { label: "9 − ? = 4", detail: "숨은 수는 5입니다." }],
      faqs: [{ q: "좋은 점은?", a: "그림 하나로 식 4개를 한꺼번에 익힙니다." }, { q: "같은 수도 나오나요?", a: "네, 5+5=10 같은 문제도 나옵니다." }],
    },
  },
};

export function getMathGameStage2Guide(
  slug: string,
  locale: LocaleCode
): MathGameGuideContent | null {
  if (!(slug in RELATED_CALCS)) return null;
  const typed = slug as MathGameStage2Slug;
  if (locale === "it") {
    const it = getItalianMathGameGuide(slug, RELATED_CALCS[typed], RELATED_GAMES[typed]);
    if (it) return it;
  }
  if (locale === "bn") {
    const bn = getBengaliMathGameGuide(slug, RELATED_CALCS[typed], RELATED_GAMES[typed]);
    if (bn) return bn;
  }
  if (locale === "id") {
    const id = getIndonesianMathGameGuide(slug, RELATED_CALCS[typed], RELATED_GAMES[typed]);
    if (id) return id;
  }
  const core = GUIDES[locale]?.[typed] || GUIDES.en[typed];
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
    relatedCalcs: RELATED_CALCS[typed],
    relatedGames: RELATED_GAMES[typed],
  };
}
