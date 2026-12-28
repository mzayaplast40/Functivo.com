import { getItalianMathGameGuide } from "@/i18n/it-math-games-guide-helper";
import { getBengaliMathGameGuide } from "@/i18n/bn-math-games-guide-helper";
import { getIndonesianMathGameGuide } from "@/i18n/id-math-games-guide-helper";
import { getUrduMathGameGuide } from "@/i18n/ur-math-games-guide-helper";
import type { LocaleCode } from "@/i18n/translations";
import type { MathGameGuideContent } from "@/i18n/math-games-stage1-guides";

type GuidePack = Omit<MathGameGuideContent, "relatedCalcs" | "relatedGames">;

const RELATED: Record<string, { relatedCalcs: string[]; relatedGames: string[] }> = {
  "negative-numbers-submarine": {
    relatedCalcs: ["scientific-functions", "unit-converter"],
    relatedGames: ["absolute-value-distance", "number-crocodile-compare", "capacity-temperature-lab", "skip-counting-hopper"],
  },
  "absolute-value-distance": {
    relatedCalcs: ["scientific-functions", "quadratic-solver"],
    relatedGames: ["negative-numbers-submarine", "ordering-two-digit-numbers", "comparing-ordering-fractions", "number-crocodile-compare"],
  },
  "exponents-square-roots-tower": {
    relatedCalcs: ["scientific-functions", "quadratic-solver"],
    relatedGames: ["pythagorean-theorem-visual", "order-of-operations-pemdas", "scientific-notation-rocket", "multiplication-arena"],
  },
  "order-of-operations-pemdas": {
    relatedCalcs: ["scientific-functions", "compound-interest"],
    relatedGames: ["exponents-square-roots-tower", "multiplication-arena", "fact-families-triangle", "arrays-repeated-addition"],
  },
  "scientific-notation-rocket": {
    relatedCalcs: ["scientific-functions", "base-number-converter"],
    relatedGames: ["exponents-square-roots-tower", "decimals-grid-rounding", "place-value-hundreds-thousands", "rounding-roller-10-100"],
  },
};

const EN: Record<string, GuidePack> = {
  "negative-numbers-submarine": {
    conceptHeading: "Math Concept: Positive & Negative Integers",
    conceptBody: "Sea level represents 0. Positions above water are positive (+), while depths below sea level are negative (−). Adding moves up on the vertical number line; subtracting moves down.",
    howToHeading: "How to Play",
    howToSteps: [
      "Read the submarine's starting depth and the vertical movement instruction.",
      "Trace up for + and down for − along the vertical ocean number line.",
      "Choose the final integer position from the 4 choices.",
      "Finish 5 rounds to collect 3 stars.",
    ],
    examplesHeading: "Examples",
    examples: [
      { label: "Start −2, Move −4 → −6", detail: "Diving 4 units deeper from −2 reaches −6 m." },
      { label: "Start −5, Move +7 → +2", detail: "Rising 5 reaches sea level (0), then 2 more reaches +2 m." },
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      { q: "Which is smaller: −8 or −3?", a: "−8 is smaller because it sits lower (deeper underwater) on the number line." },
      { q: "What happens when you subtract a negative?", a: "Subtracting a negative flips direction and moves UP (adds), e.g., −2 − (−4) = +2." },
    ],
  },
  "absolute-value-distance": {
    conceptHeading: "Math Concept: Absolute Value as Distance",
    conceptBody: "Absolute value |x| measures a number's distance from 0 regardless of direction, so it is never negative. Both −5 and +5 sit exactly 5 units away from 0: |−5| = |5| = 5.",
    howToHeading: "How to Play",
    howToSteps: [
      "Observe the highlighted point (or pair of absolute values) on the number line.",
      "Count how many units separate each number from 0.",
      "Pick the exact distance or select <, =, > to compare.",
      "Complete 5 rounds to earn 3 stars.",
    ],
    examplesHeading: "Examples",
    examples: [
      { label: "|−9| = 9", detail: "−9 sits 9 units left of 0." },
      { label: "|−6| vs. |4| → >", detail: "6 > 4 even though −6 < 4." },
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      { q: "Can an absolute value be negative?", a: "No, distance is always zero or positive." },
      { q: "What is |0|?", a: "0 sits 0 units away from itself, so |0| = 0." },
    ],
  },
  "exponents-square-roots-tower": {
    conceptHeading: "Math Concept: Exponents, Square Roots & Cube Roots",
    conceptBody: "An exponent tells how many times to multiply the base by itself (2³ = 2×2×2 = 8). Square roots (√) and cube roots (∛) reverse that operation: √81 = 9 because 9² = 81.",
    howToHeading: "How to Play",
    howToSteps: [
      "Inspect the tower expression (square, cube, power, or root).",
      "Compute the repeated multiplication or find the matching inverse base.",
      "Choose the exact answer from the 4 buttons.",
      "Climb 5 rounds to earn 3 stars.",
    ],
    examplesHeading: "Examples",
    examples: [
      { label: "3³ = 27", detail: "3 × 3 × 3 = 27." },
      { label: "∛64 = 4", detail: "4 × 4 × 4 = 64." },
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      { q: "What is any nonzero number to the power of 0?", a: "Always 1 (for example, 5⁰ = 1)." },
      { q: "Are cube roots included on Easy?", a: "Easy covers squares and square roots; Hard introduces higher powers and cube roots." },
    ],
  },
  "order-of-operations-pemdas": {
    conceptHeading: "Math Concept: PEMDAS Order of Operations",
    conceptBody: "To get one consistent answer, always evaluate in order: 1) Parentheses ( ), 2) Exponents x², 3) Multiplication & Division × ÷ (left to right), 4) Addition & Subtraction + − (left to right).",
    howToHeading: "How to Play",
    howToSteps: [
      "Spot the highest-priority operation inside the expression.",
      "Simplify one layer at a time mentally.",
      "Pick the exact unlocked answer from the 4 options.",
      "Unlock 5 bridge locks to collect 3 stars.",
    ],
    examplesHeading: "Examples",
    examples: [
      { label: "3 + 4 × 2 = 11", detail: "Multiply first (4 × 2 = 8), then add 3." },
      { label: "(3 + 4) × 2 = 14", detail: "Parentheses first (7), then multiply by 2." },
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      { q: "Does multiplication always come before division?", a: "No! Multiplication and division share equal rank and run strictly left to right." },
      { q: "What about addition and subtraction?", a: "They also share equal rank and evaluate left to right." },
    ],
  },
  "scientific-notation-rocket": {
    conceptHeading: "Math Concept: Scientific Notation",
    conceptBody: "Scientific notation writes any number as a × 10ⁿ where 1 ≤ |a| < 10. Positive exponents describe huge numbers (decimal moved left), and negative exponents describe tiny decimals (decimal moved right).",
    howToHeading: "How to Play",
    howToSteps: [
      "Count how many places the decimal point shifts to leave one nonzero digit before it.",
      "Use a positive exponent for large numbers and a negative exponent for small decimals.",
      "Select the matching a × 10ⁿ option.",
      "Launch through 5 rounds to earn 3 stars.",
    ],
    examplesHeading: "Examples",
    examples: [
      { label: "4,500,000 = 4.5 × 10⁶", detail: "Decimal shifts 6 places left." },
      { label: "0.0032 = 3.2 × 10⁻³", detail: "Decimal shifts 3 places right." },
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      { q: "Why isn't 45 × 10⁵ valid scientific notation?", a: "The leading coefficient must satisfy 1 ≤ a < 10, so write 4.5 × 10⁶." },
      { q: "When do negative exponents appear?", a: "On Hard level when converting tiny decimals like 0.004." },
    ],
  },
};

const AR: Record<string, GuidePack> = {
  "negative-numbers-submarine": {
    conceptHeading: "القاعدة الرياضية: الأعداد الصحيحة السالبة والموجبة",
    conceptBody: "يمثل سطح البحر الصفر (0). الأعداد فوق السطح موجبة (+)، والأعماق تحت السطح سالبة (−). الجمع يصعد لأعلى والطرح ينزل لأسفل.",
    howToHeading: "طريقة اللعب",
    howToSteps: [
      "اقرأ عمق بداية الغواصة ومقدار الحركة.",
      "تحرّك للأعلى للجمع وللأسفل للطرح على خط الأعداد الرأسي.",
      "اختر الموقع النهائي الصحيح من الخيارات.",
      "أكمل 5 جولات لكسب 3 نجوم.",
    ],
    examplesHeading: "أمثلة",
    examples: [
      { label: "−2 ثم −4 → −6", detail: "النزول 4 خطوات أعمق من −2 يصل إلى −6." },
      { label: "−5 ثم +7 → +2", detail: "الصعود 5 يصل للصفر ثم 2 فوق السطح." },
    ],
    faqHeading: "أسئلة شائعة",
    faqs: [
      { q: "أيهما أصغر: −8 أم −3؟", a: "−8 أصغر لأنه أعمق على خط الأعداد." },
      { q: "ما ناتج طرح عدد سالب؟", a: "يتحول إلى جمع ويتجه للأعلى مثل −2 − (−4) = +2." },
    ],
  },
  "absolute-value-distance": {
    conceptHeading: "القاعدة الرياضية: القيمة المطلقة كبُعد عن الصفر",
    conceptBody: "القيمة المطلقة |x| تقيس بُعد العدد عن الصفر دون النظر للاتجاه، لذلك لا تكون سالبة أبدًا: |−5| = |5| = 5.",
    howToHeading: "طريقة اللعب",
    howToSteps: [
      "تأمّل العدد أو القيمتين على خط الأعداد.",
      "احسب المسافة بين كل عدد والصفر.",
      "اختر المسافة الصحيحة أو علامة المقارنة المناسبة.",
      "أنهِ 5 جولات لجمع النجوم الثلاث.",
    ],
    examplesHeading: "أمثلة",
    examples: [
      { label: "|−9| = 9", detail: "العدد −9 يبعد 9 وحدات عن الصفر." },
      { label: "|−6| مقابل |4| ← >", detail: "6 أكبر من 4 رغم أن −6 أصغر من 4." },
    ],
    faqHeading: "أسئلة شائعة",
    faqs: [
      { q: "هل يمكن أن تكون القيمة المطلقة سالبة؟", a: "لا، المسافة دائمًا صفر أو موجبة." },
      { q: "ما قيمة |0|؟", a: "تساوي 0." },
    ],
  },
  "exponents-square-roots-tower": {
    conceptHeading: "القاعدة الرياضية: الأسس والجذور التربيعية والتكعيبية",
    conceptBody: "الأس يحدد عدد مرات ضرب الأساس في نفسه (2³ = 8)، والجذر التربيعي أو التكعيبي يعكس هذه العملية (√81 = 9).",
    howToHeading: "طريقة اللعب",
    howToSteps: [
      "اقرأ التعبير الرياضي على البرج.",
      "احسب الضرب المتكرر أو الجذر العكسي.",
      "اختر الإجابة الصحيحة من الأزرار الأربعة.",
      "تجاوز 5 جولات لكسب 3 نجوم.",
    ],
    examplesHeading: "أمثلة",
    examples: [
      { label: "3³ = 27", detail: "3 × 3 × 3 = 27." },
      { label: "∛64 = 4", detail: "4 × 4 × 4 = 64." },
    ],
    faqHeading: "أسئلة شائعة",
    faqs: [
      { q: "ما ناتج أي عدد غير صفري مرفوع للأس 0؟", a: "يساوي 1 دائمًا." },
      { q: "متى تظهر الجذور التكعيبية؟", a: "في المستوى المتوسط والصعب." },
    ],
  },
  "order-of-operations-pemdas": {
    conceptHeading: "القاعدة الرياضية: ترتيب العمليات الحسابية (PEMDAS)",
    conceptBody: "1) الأقواس، 2) الأسس، 3) الضرب والقسمة من اليسار لليمين، 4) الجمع والطرح من اليسار لليمين.",
    howToHeading: "طريقة اللعب",
    howToSteps: [
      "حدد العملية الأعلى أولوية داخل العبارة.",
      "بسّط العبارة خطوة بخطوة.",
      "اختر الناتج النهائي الصحيح.",
      "افتح 5 أقفال لجمع النجوم.",
    ],
    examplesHeading: "أمثلة",
    examples: [
      { label: "3 + 4 × 2 = 11", detail: "نضرب أولًا (8) ثم نجمع 3." },
      { label: "(3 + 4) × 2 = 14", detail: "الأقواس أولًا (7) ثم × 2." },
    ],
    faqHeading: "أسئلة شائعة",
    faqs: [
      { q: "هل الضرب دائمًا قبل القسمة؟", a: "لا، هما بنفس الأولوية ويُحلان من اليسار لليمين." },
      { q: "ماذا عن الجمع والطرح؟", a: "بنفس الأولوية أيضًا." },
    ],
  },
  "scientific-notation-rocket": {
    conceptHeading: "القاعدة الرياضية: الترميز العلمي",
    conceptBody: "يُكتب العدد بالصورة a × 10ⁿ حيث 1 ≤ a < 10. الأس الموجب للأعداد الكبيرة، والسالب للأعداد الصغيرة جدًا.",
    howToHeading: "طريقة اللعب",
    howToSteps: [
      "احسب عدد خانات تحريك الفاصلة العشرية.",
      "استخدم أسًّا موجبًا للكبير وسالبًا للصغير.",
      "اختر الصيغة العلمية المطابقة.",
      "أطلق الصاروخ في 5 جولات لكسب 3 نجوم.",
    ],
    examplesHeading: "أمثلة",
    examples: [
      { label: "4,500,000 = 4.5 × 10⁶", detail: "نحرك الفاصلة 6 خانات يسارًا." },
      { label: "0.0032 = 3.2 × 10⁻³", detail: "نحرك الفاصلة 3 خانات يمينًا." },
    ],
    faqHeading: "أسئلة شائعة",
    faqs: [
      { q: "لماذا لا نكتب 45 × 10⁵؟", a: "يجب أن يكون المعامل بين 1 و10." },
      { q: "متى تظهر الأسس السالبة؟", a: "في المستوى الصعب." },
    ],
  },
};

function makePack(
  labels: { c: string; h: string; e: string; f: string },
  data: Record<string, { cb: string; hs: string[]; ex: { label: string; detail: string }[]; fq: { q: string; a: string }[] }>
): Record<string, GuidePack> {
  const out: Record<string, GuidePack> = {};
  for (const [k, v] of Object.entries(data)) {
    out[k] = {
      conceptHeading: labels.c,
      conceptBody: v.cb,
      howToHeading: labels.h,
      howToSteps: v.hs,
      examplesHeading: labels.e,
      examples: v.ex,
      faqHeading: labels.f,
      faqs: v.fq,
    };
  }
  return out;
}

const ES = makePack(
  { c: "Concepto matemático", h: "Cómo jugar", e: "Ejemplos", f: "Preguntas frecuentes" },
  {
    "negative-numbers-submarine": {
      cb: "El nivel del mar es 0; arriba es positivo y abajo es negativo.",
      hs: ["Lee el punto inicial y el movimiento.", "Elige la posición final.", "Completa 5 rondas."],
      ex: [{ label: "−2 − 4 = −6", detail: "Bajar 4 desde −2 llega a −6." }],
      fq: [{ q: "¿Cuál es menor, −8 o −3?", a: "−8 es menor porque está más abajo." }, { q: "¿Restar un negativo?", a: "Equivale a sumar." }],
    },
    "absolute-value-distance": {
      cb: "El valor absoluto |x| es la distancia al cero y nunca es negativo.",
      hs: ["Mide la distancia al 0.", "Elige valor o comparación.", "Completa 5 rondas."],
      ex: [{ label: "|−9| = 9", detail: "9 unidades desde cero." }],
      fq: [{ q: "¿Puede ser negativo?", a: "No, siempre ≥ 0." }, { q: "¿Qué es |0|?", a: "Es 0." }],
    },
    "exponents-square-roots-tower": {
      cb: "Los exponentes repiten la multiplicación; las raíces son su operación inversa.",
      hs: ["Lee la potencia o raíz.", "Elige la respuesta exacta.", "Sube 5 rondas."],
      ex: [{ label: "3³ = 27", detail: "3 × 3 × 3 = 27." }],
      fq: [{ q: "¿5⁰ cuánto es?", a: "Siempre 1." }, { q: "¿Hay raíces cúbicas?", a: "Sí, en nivel medio y difícil." }],
    },
    "order-of-operations-pemdas": {
      cb: "Orden: Paréntesis, Exponentes, Multiplicación/División, Suma/Resta.",
      hs: ["Aplica la regla PEMDAS.", "Elige el resultado exacto.", "Abre 5 candados."],
      ex: [{ label: "3 + 4 × 2 = 11", detail: "Primero 4×2=8, luego +3." }],
      fq: [{ q: "¿× siempre antes que ÷?", a: "No, de izquierda a derecha." }, { q: "¿Cuántas rondas?", a: "5 rondas." }],
    },
    "scientific-notation-rocket": {
      cb: "Escribe el número como a × 10ⁿ con 1 ≤ a < 10.",
      hs: ["Cuenta los saltos decimales.", "Elige la potencia correcta.", "Supera 5 rondas."],
      ex: [{ label: "4,500,000 = 4.5 × 10⁶", detail: "6 lugares a la izquierda." }],
      fq: [{ q: "¿Exponentes negativos?", a: "Para decimales pequeños." }, { q: "¿Rango de a?", a: "Entre 1 y 10." }],
    },
  }
);

const FR = makePack(
  { c: "Notion mathématique", h: "Comment jouer", e: "Exemples", f: "Questions fréquentes" },
  {
    "negative-numbers-submarine": {
      cb: "Le niveau de la mer vaut 0 ; au-dessus est positif, en dessous négatif.",
      hs: ["Lis le départ et le mouvement.", "Choisis la position finale.", "Joue 5 manches."],
      ex: [{ label: "−2 − 4 = −6", detail: "Descendre de 4 depuis −2 donne −6." }],
      fq: [{ q: "Plus petit : −8 ou −3 ?", a: "−8 est plus petit." }, { q: "Soustraire un négatif ?", a: "Cela revient à additionner." }],
    },
    "absolute-value-distance": {
      cb: "La valeur absolue |x| mesure la distance à zéro (toujours ≥ 0).",
      hs: ["Observe la droite graduée.", "Choisis la distance ou compare.", "5 manches."],
      ex: [{ label: "|−9| = 9", detail: "9 unités depuis 0." }],
      fq: [{ q: "Peut-elle être négative ?", a: "Jamais." }, { q: "Valeur de |0| ?", a: "0." }],
    },
    "exponents-square-roots-tower": {
      cb: "L'exposant multiplie la base par elle-même ; la racine inverse l'opération.",
      hs: ["Lis l'expression.", "Choisis le bon résultat.", "5 manches."],
      ex: [{ label: "3³ = 27", detail: "3×3×3 = 27." }],
      fq: [{ q: "Combien vaut 5⁰ ?", a: "Toujours 1." }, { q: "Racines cubiques ?", a: "Oui, en Moyen/Difficile." }],
    },
    "order-of-operations-pemdas": {
      cb: "Ordre : Parenthèses, Exposants, × et ÷, + et −.",
      hs: ["Respecte PEMDAS.", "Choisis la valeur exacte.", "5 serrures."],
      ex: [{ label: "3 + 4 × 2 = 11", detail: "4×2 puis +3." }],
      fq: [{ q: "× avant ÷ ?", a: "Non, de gauche à droite." }, { q: "Manches ?", a: "5." }],
    },
    "scientific-notation-rocket": {
      cb: "Forme a × 10ⁿ avec 1 ≤ a < 10.",
      hs: ["Compte le décalage de la virgule.", "Choisis la bonne écriture.", "5 manches."],
      ex: [{ label: "4 500 000 = 4.5 × 10⁶", detail: "6 rangs à gauche." }],
      fq: [{ q: "Exposants négatifs ?", a: "Pour les très petits nombres." }, { q: "Condition sur a ?", a: "1 ≤ a < 10." }],
    },
  }
);

const DE = makePack(
  { c: "Mathe-Konzept", h: "So wird gespielt", e: "Beispiele", f: "Häufige Fragen" },
  {
    "negative-numbers-submarine": {
      cb: "Meeresspiegel ist 0; darüber positiv, darunter negativ.",
      hs: ["Start und Bewegung ablesen.", "Endposition wählen.", "5 Runden."],
      ex: [{ label: "−2 − 4 = −6", detail: "4 tiefer ergibt −6." }],
      fq: [{ q: "Kleiner: −8 oder −3?", a: "−8 ist kleiner." }, { q: "Minus minus?", a: "Ergibt plus." }],
    },
    "absolute-value-distance": {
      cb: "Der Betrag |x| ist der Abstand zur Null (nie negativ).",
      hs: ["Abstand zu 0 bestimmen.", "Antwort oder Vergleich wählen.", "5 Runden."],
      ex: [{ label: "|−9| = 9", detail: "9 Einheiten bis 0." }],
      fq: [{ q: "Kann |x| negativ sein?", a: "Nein." }, { q: "Was ist |0|?", a: "0." }],
    },
    "exponents-square-roots-tower": {
      cb: "Potenzen multiplizieren wiederholt; Wurzeln kehren das um.",
      hs: ["Ausdruck lesen.", "Richtiges Ergebnis anklicken.", "5 Runden."],
      ex: [{ label: "3³ = 27", detail: "3×3×3 = 27." }],
      fq: [{ q: "Was ist 5⁰?", a: "Immer 1." }, { q: "Kubikwurzeln?", a: "Ja, ab Mittel/Schwer." }],
    },
    "order-of-operations-pemdas": {
      cb: "Klammern, Potenzen, Punkt vor Strich (links nach rechts).",
      hs: ["PEMDAS beachten.", "Ergebnis wählen.", "5 Runden."],
      ex: [{ label: "3 + 4 × 2 = 11", detail: "Erst 8, dann +3." }],
      fq: [{ q: "× immer vor ÷?", a: "Nein, links nach rechts." }, { q: "Runden?", a: "5." }],
    },
    "scientific-notation-rocket": {
      cb: "Schreibe jede Zahl als a × 10ⁿ mit 1 ≤ a < 10.",
      hs: ["Kommastellen zählen.", "Passende Option wählen.", "5 Runden."],
      ex: [{ label: "4,500,000 = 4.5 × 10⁶", detail: "6 Stellen links." }],
      fq: [{ q: "Negative Exponenten?", a: "Für kleine Dezimalzahlen." }, { q: "Bereich für a?", a: "1 ≤ a < 10." }],
    },
  }
);

const PT = makePack(
  { c: "Conceito matemático", h: "Como jogar", e: "Exemplos", f: "Perguntas frequentes" },
  {
    "negative-numbers-submarine": {
      cb: "O nível do mar é 0; acima é positivo e abaixo é negativo.",
      hs: ["Leia início e movimento.", "Escolha a posição final.", "5 rodadas."],
      ex: [{ label: "−2 − 4 = −6", detail: "Descer 4 chega a −6." }],
      fq: [{ q: "Menor: −8 ou −3?", a: "−8 é menor." }, { q: "Menos com menos?", a: "Vira soma." }],
    },
    "absolute-value-distance": {
      cb: "O valor absoluto |x| mede a distância ao zero (nunca negativo).",
      hs: ["Meça a distância até 0.", "Escolha o valor ou compare.", "5 rodadas."],
      ex: [{ label: "|−9| = 9", detail: "9 unidades até 0." }],
      fq: [{ q: "Pode ser negativo?", a: "Não." }, { q: "Quanto é |0|?", a: "0." }],
    },
    "exponents-square-roots-tower": {
      cb: "Potências multiplicam a base; raízes fazem o inverso.",
      hs: ["Leia a expressão.", "Escolha a resposta.", "5 rodadas."],
      ex: [{ label: "3³ = 27", detail: "3×3×3 = 27." }],
      fq: [{ q: "Quanto é 5⁰?", a: "1." }, { q: "Raiz cúbica?", a: "Sim, no nível difícil." }],
    },
    "order-of-operations-pemdas": {
      cb: "Parênteses, Potências, ×/÷ e +/−.",
      hs: ["Siga PEMDAS.", "Escolha o resultado.", "5 rodadas."],
      ex: [{ label: "3 + 4 × 2 = 11", detail: "8 + 3 = 11." }],
      fq: [{ q: "× antes de ÷?", a: "Da esquerda para a direita." }, { q: "Rodadas?", a: "5." }],
    },
    "scientific-notation-rocket": {
      cb: "Forma a × 10ⁿ com 1 ≤ a < 10.",
      hs: ["Conte o salto da vírgula.", "Escolha a forma certa.", "5 rodadas."],
      ex: [{ label: "4,500,000 = 4.5 × 10⁶", detail: "6 casas." }],
      fq: [{ q: "Expoente negativo?", a: "Para números pequenos." }, { q: "Regra de a?", a: "1 ≤ a < 10." }],
    },
  }
);

const TR = makePack(
  { c: "Matematik kavramı", h: "Nasıl oynanır", e: "Örnekler", f: "Sık sorulan sorular" },
  {
    "negative-numbers-submarine": {
      cb: "Deniz seviyesi 0'dır; üstü pozitif, altı negatiftir.",
      hs: ["Başlangıcı ve hareketi okuyun.", "Son konumu seçin.", "5 tur."],
      ex: [{ label: "−2 − 4 = −6", detail: "4 birim aşağı −6 olur." }],
      fq: [{ q: "Küçük olan: −8 mi −3 mü?", a: "−8 daha küçüktür." }, { q: "Negatif çıkarmak?", a: "Toplamaya döner." }],
    },
    "absolute-value-distance": {
      cb: "Mutlak değer |x|, sıfıra olan uzaklıktır ve negatif olmaz.",
      hs: ["0'a uzaklığı ölçün.", "Değeri seçin veya karşılaştırın.", "5 tur."],
      ex: [{ label: "|−9| = 9", detail: "9 birim uzak." }],
      fq: [{ q: "Negatif olabilir mi?", a: "Hayır." }, { q: "|0| nedir?", a: "0." }],
    },
    "exponents-square-roots-tower": {
      cb: "Üs tekrarlı çarpma, kök ise ters işlemidir.",
      hs: ["İfadeyi okuyun.", "Doğru cevabı seçin.", "5 tur."],
      ex: [{ label: "3³ = 27", detail: "3×3×3 = 27." }],
      fq: [{ q: "5⁰ kaçtır?", a: "1." }, { q: "Küpkök var mı?", a: "Evet." }],
    },
    "order-of-operations-pemdas": {
      cb: "Parantez, Üs, Çarpma/Bölme, Toplama/Çıkarma.",
      hs: ["İşlem önceliğini izleyin.", "Sonucu seçin.", "5 tur."],
      ex: [{ label: "3 + 4 × 2 = 11", detail: "8 + 3 = 11." }],
      fq: [{ q: "× hep ÷'den önce mi?", a: "Hayır, soldan sağa." }, { q: "Tur sayısı?", a: "5." }],
    },
    "scientific-notation-rocket": {
      cb: "1 ≤ a < 10 olacak şekilde a × 10ⁿ biçimi.",
      hs: ["Basamak kaydırmayı sayın.", "Doğru gösterimi seçin.", "5 tur."],
      ex: [{ label: "4,500,000 = 4.5 × 10⁶", detail: "6 basamak sola." }],
      fq: [{ q: "Negatif üs?", a: "Küçük ondalıklar için." }, { q: "a aralığı?", a: "1 ≤ a < 10." }],
    },
  }
);

const ZH = makePack(
  { c: "数学概念", h: "玩法说明", e: "示例", f: "常见问题" },
  {
    "negative-numbers-submarine": {
      cb: "海平面为 0，向上为正，向下为负。",
      hs: ["查看起点和移动方向。", "选出最终位置。", "完成 5 轮。"],
      ex: [{ label: "−2 − 4 = −6", detail: "再下潜 4 到达 −6。" }],
      fq: [{ q: "−8 和 −3 谁小？", a: "−8 更小。" }, { q: "减去负数？", a: "等于加上正数。" }],
    },
    "absolute-value-distance": {
      cb: "绝对值 |x| 表示到 0 的距离，永远非负。",
      hs: ["计算到原点的距离。", "选择数值或符号。", "完成 5 轮。"],
      ex: [{ label: "|−9| = 9", detail: "距原点 9 个单位。" }],
      fq: [{ q: "能是负数吗？", a: "不能。" }, { q: "|0| 是多少？", a: "0。" }],
    },
    "exponents-square-roots-tower": {
      cb: "指数是连乘，开方是它的逆运算。",
      hs: ["阅读幂或根式。", "选出正确答案。", "闯过 5 轮。"],
      ex: [{ label: "3³ = 27", detail: "3×3×3 = 27。" }],
      fq: [{ q: "5⁰ 等于多少？", a: "1。" }, { q: "有立方根吗？", a: "有。" }],
    },
    "order-of-operations-pemdas": {
      cb: "顺序：括号 → 指数 → 乘除 → 加减。",
      hs: ["按 PEMDAS 计算。", "选出最终结果。", "打开 5 道锁。"],
      ex: [{ label: "3 + 4 × 2 = 11", detail: "先算 8，再加 3。" }],
      fq: [{ q: "乘法一定在除法前？", a: "同级从左到右。" }, { q: "几轮？", a: "5 轮。" }],
    },
    "scientific-notation-rocket": {
      cb: "写成 a × 10ⁿ，其中 1 ≤ a < 10。",
      hs: ["数小数点移动位数。", "选择正确表达式。", "完成 5 轮。"],
      ex: [{ label: "4,500,000 = 4.5 × 10⁶", detail: "左移 6 位。" }],
      fq: [{ q: "负指数何时用？", a: "表示极小的小数。" }, { q: "a 范围？", a: "1 ≤ a < 10。" }],
    },
  }
);

const RU = makePack(
  { c: "Математическая идея", h: "Как играть", e: "Примеры", f: "Частые вопросы" },
  {
    "negative-numbers-submarine": {
      cb: "Уровень моря — 0; выше — положительные, ниже — отрицательные числа.",
      hs: ["Прочитайте старт и ход.", "Выберите итог.", "5 раундов."],
      ex: [{ label: "−2 − 4 = −6", detail: "Ещё ниже на 4 = −6." }],
      fq: [{ q: "Что меньше: −8 или −3?", a: "−8 меньше." }, { q: "Минус минус?", a: "Даёт плюс." }],
    },
    "absolute-value-distance": {
      cb: "Модуль |x| — это расстояние до 0 (всегда ≥ 0).",
      hs: ["Найдите расстояние до нуля.", "Выберите ответ.", "5 раундов."],
      ex: [{ label: "|−9| = 9", detail: "9 единиц до 0." }],
      fq: [{ q: "Бывает отрицательным?", a: "Нет." }, { q: "|0|?", a: "0." }],
    },
    "exponents-square-roots-tower": {
      cb: "Степень — повторное умножение, корень — обратное действие.",
      hs: ["Посмотрите пример.", "Выберите точный ответ.", "5 раундов."],
      ex: [{ label: "3³ = 27", detail: "3×3×3 = 27." }],
      fq: [{ q: "Чему равно 5⁰?", a: "1." }, { q: "Кубические корни?", a: "Да." }],
    },
    "order-of-operations-pemdas": {
      cb: "Скобки, степени, умножение/деление, сложение/вычитание.",
      hs: ["Соблюдайте порядок PEMDAS.", "Откройте 5 замков."],
      ex: [{ label: "3 + 4 × 2 = 11", detail: "8 + 3 = 11." }],
      fq: [{ q: "× всегда раньше ÷?", a: "Нет, слева направо." }, { q: "Раундов?", a: "5." }],
    },
    "scientific-notation-rocket": {
      cb: "Форма a × 10ⁿ, где 1 ≤ a < 10.",
      hs: ["Посчитайте сдвиг запятой.", "Выберите верную запись.", "5 раундов."],
      ex: [{ label: "4,500,000 = 4.5 × 10⁶", detail: "Сдвиг на 6." }],
      fq: [{ q: "Отрицательная степень?", a: "Для малых дробей." }, { q: "Условие на a?", a: "1 ≤ a < 10." }],
    },
  }
);

const HI = makePack(
  { c: "गणित अवधारणा", h: "कैसे खेलें", e: "उदाहरण", f: "अक्सर पूछे जाने वाले प्रश्न" },
  {
    "negative-numbers-submarine": {
      cb: "समुद्र तल 0 है; ऊपर धनात्मक, नीचे ऋणात्मक।",
      hs: ["शुरुआत व चाल पढ़ें।", "अंतिम स्थान चुनें।", "5 राउंड खेलें।"],
      ex: [{ label: "−2 − 4 = −6", detail: "4 और नीचे = −6।" }],
      fq: [{ q: "−8 और −3 में छोटा?", a: "−8 छोटा है।" }, { q: "ऋणात्मक घटाना?", a: "जोड़ बन जाता है।" }],
    },
    "absolute-value-distance": {
      cb: "निरपेक्ष मान |x| शून्य से दूरी है, कभी ऋणात्मक नहीं होता।",
      hs: ["0 से दूरी नापें।", "सही विकल्प चुनें।", "5 राउंड।"],
      ex: [{ label: "|−9| = 9", detail: "0 से 9 इकाई।" }],
      fq: [{ q: "क्या ऋणात्मक हो सकता है?", a: "नहीं।" }, { q: "|0| का मान?", a: "0।" }],
    },
    "exponents-square-roots-tower": {
      cb: "घात बार-बार गुणा है और मूल उसकी उलटी क्रिया।",
      hs: ["प्रश्न पढ़ें।", "सही उत्तर चुनें।", "5 राउंड।"],
      ex: [{ label: "3³ = 27", detail: "3×3×3 = 27।" }],
      fq: [{ q: "5⁰ क्या है?", a: "1।" }, { q: "घनमूल है?", a: "हाँ।" }],
    },
    "order-of-operations-pemdas": {
      cb: "कोष्ठक, घात, गुणा/भाग, जोड़/घटाना।",
      hs: ["PEMDAS क्रम अपनाएँ।", "5 ताले खोलें।"],
      ex: [{ label: "3 + 4 × 2 = 11", detail: "8 + 3 = 11।" }],
      fq: [{ q: "गुणा हमेशा पहले?", a: "बाएँ से दाएँ।" }, { q: "राउंड?", a: "5।" }],
    },
    "scientific-notation-rocket": {
      cb: "1 ≤ a < 10 के साथ a × 10ⁿ रूप।",
      hs: ["दशमलव स्थान गिनें।", "सही उत्तर चुनें।", "5 राउंड।"],
      ex: [{ label: "4,500,000 = 4.5 × 10⁶", detail: "6 स्थान बाएँ।" }],
      fq: [{ q: "ऋणात्मक घात?", a: "छोटे दशमलव के लिए।" }, { q: "a का मान?", a: "1 ≤ a < 10।" }],
    },
  }
);

const JA = makePack(
  { c: "算数の考え方", h: "遊び方", e: "例", f: "よくある質問" },
  {
    "negative-numbers-submarine": {
      cb: "海面が0、上が正、下が負の数です。",
      hs: ["開始位置と移動を確認。", "到着地点を選ぶ。", "5問挑戦。"],
      ex: [{ label: "−2 − 4 = −6", detail: "さらに4潜ると−6。" }],
      fq: [{ q: "−8と−3、小さい方は？", a: "−8です。" }, { q: "負の数を引く？", a: "足し算になります。" }],
    },
    "absolute-value-distance": {
      cb: "絶対値|x|は0からの距離で、負になりません。",
      hs: ["0からの距離を考える。", "答えや記号を選ぶ。", "5問。"],
      ex: [{ label: "|−9| = 9", detail: "0から9はなれている。" }],
      fq: [{ q: "負になる？", a: "なりません。" }, { q: "|0|は？", a: "0です。" }],
    },
    "exponents-square-roots-tower": {
      cb: "累乗はくり返しのかけ算、根はその逆です。",
      hs: ["式を読む。", "正しい答えを選ぶ。", "5問クリア。"],
      ex: [{ label: "3³ = 27", detail: "3×3×3 = 27。" }],
      fq: [{ q: "5⁰はいくつ？", a: "1です。" }, { q: "立方根もある？", a: "はい。" }],
    },
    "order-of-operations-pemdas": {
      cb: "かっこ → 累乗 → × ÷ → + − の順。",
      hs: ["PEMDASの順で解く。", "5つの鍵を開ける。"],
      ex: [{ label: "3 + 4 × 2 = 11", detail: "8 + 3 = 11。" }],
      fq: [{ q: "×がいつも先？", a: "左から右へ計算。" }, { q: "問題数？", a: "5問。" }],
    },
    "scientific-notation-rocket": {
      cb: "1 ≤ a < 10 のとき a × 10ⁿ で表します。",
      hs: ["小数点の移動を数える。", "正しい表記を選ぶ。", "5問。"],
      ex: [{ label: "4,500,000 = 4.5 × 10⁶", detail: "左に6桁移動。" }],
      fq: [{ q: "負の指数は？", a: "小さな小数に使います。" }, { q: "aの範囲は？", a: "1 ≤ a < 10。" }],
    },
  }
);

const KO = makePack(
  { c: "수학 개념", h: "게임 방법", e: "예시", f: "자주 묻는 질문" },
  {
    "negative-numbers-submarine": {
      cb: "해수면이 0, 위는 양수, 아래는 음수입니다.",
      hs: ["시작 위치와 이동을 확인하세요.", "도착 지점을 고르세요.", "5문제 도전."],
      ex: [{ label: "−2 − 4 = −6", detail: "4만큼 더 잠수하면 −6." }],
      fq: [{ q: "−8과 −3 중 작은 수는?", a: "−8입니다." }, { q: "음수를 빼면?", a: "덧셈이 됩니다." }],
    },
    "absolute-value-distance": {
      cb: "절댓값 |x|는 0에서의 거리이며 음수가 되지 않습니다.",
      hs: ["0에서의 거리를 생각하세요.", "답이나 기호를 고르세요.", "5문제."],
      ex: [{ label: "|−9| = 9", detail: "0에서 9만큼 떨어져 있음." }],
      fq: [{ q: "음수가 될 수 있나요?", a: "되지 않습니다." }, { q: "|0|은?", a: "0입니다." }],
    },
    "exponents-square-roots-tower": {
      cb: "거듭제곱은 반복 곱셈, 근은 그 반대입니다.",
      hs: ["식을 읽으세요.", "올바른 답을 고르세요.", "5문제 완료."],
      ex: [{ label: "3³ = 27", detail: "3×3×3 = 27." }],
      fq: [{ q: "5⁰은 얼마?", a: "1입니다." }, { q: "세제곱근도 있나요?", a: "네." }],
    },
    "order-of-operations-pemdas": {
      cb: "괄호 → 거듭제곱 → × ÷ → + − 순서.",
      hs: ["PEMDAS 순서로 푸세요.", "자물쇠 5개를 여세요."],
      ex: [{ label: "3 + 4 × 2 = 11", detail: "8 + 3 = 11." }],
      fq: [{ q: "×가 항상 먼저인가요?", a: "×와 ÷는 왼쪽부터 차례로 계산합니다." }, { q: "문제 수는?", a: "5문제." }],
    },
    "scientific-notation-rocket": {
      cb: "1 ≤ a < 10일 때 a × 10ⁿ으로 나타냅니다.",
      hs: ["소수점 이동 횟수를 세세요.", "올바른 표기법을 고르세요.", "5문제."],
      ex: [{ label: "4,500,000 = 4.5 × 10⁶", detail: "왼쪽으로 6자리 이동." }],
      fq: [{ q: "음수 지수는?", a: "아주 작은 소수에 씁니다." }, { q: "a의 범위는?", a: "1 ≤ a < 10." }],
    },
  });

const BY_LOCALE: Partial<Record<LocaleCode, Record<string, GuidePack>>> = {
  en: EN,
  ar: AR,
  es: ES,
  fr: FR,
  de: DE,
  pt: PT,
  tr: TR,
  zh: ZH,
  ru: RU,
  hi: HI,
  ja: JA,
  ko: KO,
};

export function getMathGameStage10Guide(slug: string, locale: LocaleCode): MathGameGuideContent | null {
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
  if (locale === "ur") {
    const ur = getUrduMathGameGuide(slug, rel.relatedCalcs, rel.relatedGames);
    if (ur) return ur;
  }
  const pack = BY_LOCALE[locale]?.[slug] || EN[slug];
  if (!pack) return null;
  return { ...pack, ...rel };
}
