import { getItalianMathGameGuide } from "@/i18n/it-math-games-guide-helper";
import { getBengaliMathGameGuide } from "@/i18n/bn-math-games-guide-helper";
import { getIndonesianMathGameGuide } from "@/i18n/id-math-games-guide-helper";
import type { LocaleCode } from "@/i18n/translations";
import type { MathGameGuideContent } from "@/i18n/math-games-stage1-guides";

type GuidePack = Omit<MathGameGuideContent, "relatedCalcs" | "relatedGames">;

const RELATED: Record<string, { relatedCalcs: string[]; relatedGames: string[] }> = {
  "decimals-grid-rounding": {
    relatedCalcs: ["fraction-decimal-percent", "percentage-ratio"],
    relatedGames: ["fractions-decimals-percents-match", "rounding-roller-10-100", "visual-equivalent-fractions", "place-value-hundreds-thousands"],
  },
  "fractions-decimals-percents-match": {
    relatedCalcs: ["fraction-decimal-percent", "test-score-percentage"],
    relatedGames: ["decimals-grid-rounding", "percent-of-a-number-hunt", "visual-equivalent-fractions", "comparing-ordering-fractions"],
  },
  "ratios-proportions-balance": {
    relatedCalcs: ["percentage-ratio", "aspect-ratio"],
    relatedGames: ["percent-of-a-number-hunt", "fractions-decimals-percents-match", "visual-equivalent-fractions", "multiplication-arena"],
  },
  "percent-of-a-number-hunt": {
    relatedCalcs: ["percentage-ratio", "test-score-percentage"],
    relatedGames: ["percent-change-discounts-shop", "fractions-decimals-percents-match", "ratios-proportions-balance", "fractions-of-a-group"],
  },
  "percent-change-discounts-shop": {
    relatedCalcs: ["discount-price-calculator", "product-pricing-margin"],
    relatedGames: ["percent-of-a-number-hunt", "fractions-decimals-percents-match", "ratios-proportions-balance", "decimals-grid-rounding"],
  },
};

const EN: Record<string, GuidePack> = {
  "decimals-grid-rounding": {
    conceptHeading: "Math Concept: Hundredths Grid & Decimal Rounding",
    conceptBody: "A 10×10 grid represents 1 whole divided into 100 equal hundredths (0.01 each) and 10 full columns of tenths (0.1 each). To round to the nearest tenth, inspect the hundredths digit: 5 or more rounds up, 4 or less stays.",
    howToHeading: "How to Play",
    howToSteps: [
      "Read the target decimal displayed above the 100-grid.",
      "Tap individual cells or full column buttons to shade tenths (0.1) and hundredths (0.01).",
      "On Medium and Hard levels, check the nearest tenth rounding target as well.",
      "Press Check across 5 rounds to earn up to 3 stars.",
    ],
    examplesHeading: "Examples",
    examples: [
      { label: "0.45 → 4 columns + 5 squares", detail: "Because the hundredths digit is 5, 0.45 rounds up to 0.5." },
      { label: "0.32 → 3 columns + 2 squares", detail: "Because 2 < 5, 0.32 rounds down to 0.3." },
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      { q: "Why does one full column equal 0.1?", a: "Each column contains 10 squares out of 100, and 10/100 simplifies to 1/10 = 0.1." },
      { q: "How do the difficulty levels differ?", a: "Easy uses clean tenths, Medium introduces hundredths, and Hard adds rounding to the nearest tenth." },
    ],
  },
  "fractions-decimals-percents-match": {
    conceptHeading: "Math Concept: Converting Fractions, Decimals & Percents",
    conceptBody: "Fractions, decimals, and percents are three languages for the exact same number. Divide numerator by denominator for the decimal, then multiply by 100 to get the percent.",
    howToHeading: "How to Play",
    howToSteps: [
      "Inspect the given value shown inside the spotlight card.",
      "Notice the target format badge (Fraction, Decimal, or Percent).",
      "Tap the exact matching equivalent card among the 4 choices.",
      "Complete 5 rounds to collect 3 stars.",
    ],
    examplesHeading: "Examples",
    examples: [
      { label: "3/4 = 0.75 = 75%", detail: "Three divided by four equals 0.75, which is 75 parts out of 100." },
      { label: "1/5 = 0.2 = 20%", detail: "Multiplying 1/5 by 20/20 gives 20/100 = 20%." },
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      { q: "What is the fastest way to turn a decimal into a percent?", a: "Move the decimal point two places to the right and add the % sign." },
      { q: "Are common benchmarks like 1/8 and 3/8 included?", a: "Yes, Hard mode includes eighths and twentieths such as 0.125 (12.5%) and 3/20 (15%)." },
    ],
  },
  "ratios-proportions-balance": {
    conceptHeading: "Math Concept: Equivalent Ratios & Proportions",
    conceptBody: "Two ratios form a proportion when both terms are scaled by the same multiplier (a : b = ka : kb). On a balance scale, equal ratios keep the beam completely level.",
    howToHeading: "How to Play",
    howToSteps: [
      "Look at the ratio shown on the left side of the balance scale.",
      "Compare the known term on the right side to discover the scale factor.",
      "Tap the missing value that levels the beam.",
      "Finish 5 balanced rounds for a 3-star score.",
    ],
    examplesHeading: "Examples",
    examples: [
      { label: "2 : 3 = 6 : ?", detail: "Since 2 × 3 = 6, multiply 3 × 3 to get 9." },
      { label: "4 : 5 = ? : 20", detail: "Since 5 × 4 = 20, multiply 4 × 4 to get 16." },
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      { q: "How do I know whether to multiply or divide?", a: "Moving from the smaller known term to the larger term multiplies; going from larger to smaller divides." },
      { q: "Can I check a proportion by cross-multiplying?", a: "Yes: a × d must equal b × c for any true proportion." },
    ],
  },
  "percent-of-a-number-hunt": {
    conceptHeading: "Math Concept: Finding a Percent of a Number",
    conceptBody: "Percent literally means 'per hundred'. Using benchmark bars like 10% (divide by 10), 25% (divide by 4), and 50% (divide by 2) makes mental percentage math visual and effortless.",
    howToHeading: "How to Play",
    howToSteps: [
      "Read the prompt (e.g., 25% of 80).",
      "Inspect the shaded portion on the visual 0%–100% ribbon bar.",
      "Pick the matching numerical value from the 4 answer tiles.",
      "Answer 5 rounds accurately to earn 3 stars.",
    ],
    examplesHeading: "Examples",
    examples: [
      { label: "25% of 80 = 20", detail: "25% is one quarter of the bar, and 80 ÷ 4 = 20." },
      { label: "10% of 250 = 25", detail: "Shifting the decimal one place left finds 10% instantly." },
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      { q: "How can I calculate 15% mentally?", a: "Find 10% first, take half of that for 5%, and add the two numbers together." },
      { q: "Does the bar scale match the exact percentage?", a: "Yes, the shaded ribbon reflects the true fraction of 100% visually." },
    ],
  },
  "percent-change-discounts-shop": {
    conceptHeading: "Math Concept: Discounts & Percent Change",
    conceptBody: "For a discount, calculate the percentage off and subtract it from the original price (or multiply by 100% − d%). For a markup or tax increase, add the percentage to the original price.",
    howToHeading: "How to Play",
    howToSteps: [
      "Check the original price tag and whether the badge shows a Discount (−%) or Increase (+%).",
      "Compute the dollar change mentally using the visual price breakdown bar.",
      "Select the exact final price from the 4 register buttons.",
      "Complete 5 checkout challenges to win up to 3 stars.",
    ],
    examplesHeading: "Examples",
    examples: [
      { label: "$80 with 25% discount = $60", detail: "25% of $80 is $20 off, so $80 − $20 = $60." },
      { label: "$50 with 20% increase = $60", detail: "20% of $50 is $10 added, so $50 + $10 = $60." },
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      { q: "Is a 20% discount followed by a 20% increase back to the original price?", a: "No! The 20% increase applies to the smaller discounted price, so it ends lower than you started." },
      { q: "What changes in Hard mode?", a: "Hard mode mixes both discounts and price increases/taxes with sharper percentages like 15% and 35%." },
    ],
  },
};

const AR: Record<string, GuidePack> = {
  "decimals-grid-rounding": {
    conceptHeading: "المفهوم الرياضي: شبكة المئة وتقريب الكسور العشرية",
    conceptBody: "تمثل شبكة 10×10 واحدًا صحيحًا مقسّمًا إلى 100 جزء من مئة (0.01 لكل مربع) و10 أعمدة كاملة من أجزاء العشرة (0.1 لكل عمود). للتقريب لأقرب جزء من عشرة ننظر لرقم المئات: 5 فأكثر يقرب للأعلى.",
    howToHeading: "طريقة اللعب",
    howToSteps: [
      "اقرأ العدد العشري المطلوب أعلى شبكة المئة.",
      "اضغط على المربعات أو أزرار الأعمدة الكاملة لتلوين الأعشار (0.1) وأجزاء المئة (0.01).",
      "في المستويين المتوسط والصعب، حدد أيضًا ناتج التقريب لأقرب جزء من عشرة.",
      "اضغط تحقق وأكمل 5 جولات لكسب 3 نجوم.",
    ],
    examplesHeading: "أمثلة محلولة",
    examples: [
      { label: "0.45 ← 4 أعمدة + 5 مربعات", detail: "بما أن رقم أجزاء المئة هو 5، يُقرّب 0.45 إلى 0.5." },
      { label: "0.32 ← 3 أعمدة + مربعان", detail: "بما أن 2 أصغر من 5، يُقرّب 0.32 إلى 0.3." },
    ],
    faqHeading: "الأسئلة الشائعة",
    faqs: [
      { q: "لماذا يساوي العمود الكامل 0.1؟", a: "لأنه يحتوي على 10 مربعات من أصل 100، وتبسيط 10/100 يعطي 1/10 = 0.1." },
      { q: "ما الفرق بين مستويات الصعوبة؟", a: "السهل يركز على الأعشار، والمتوسط يضيف أجزاء المئة، والصعب يضيف التقريب لأقرب عُشر." },
    ],
  },
  "fractions-decimals-percents-match": {
    conceptHeading: "المفهوم الرياضي: التحويل بين الكسر والعشري والنسبة المئوية",
    conceptBody: "الكسور والأعداد العشرية والنسب المئوية ثلاث طرق للتعبير عن القيمة نفسها. قسّم البسط على المقام للحصول على العشري، ثم اضرب في 100 للحصول على النسبة المئوية.",
    howToHeading: "طريقة اللعب",
    howToSteps: [
      "شاهد القيمة المعروضة داخل البطاقة الرئيسية.",
      "تعرّف على الصيغة المطلوبة (كسر، عشري، أو نسبة مئوية).",
      "اختر البطاقة المكافئة تمامًا من بين 4 خيارات.",
      "أكمل 5 جولات لتحصل على 3 نجوم.",
    ],
    examplesHeading: "أمثلة محلولة",
    examples: [
      { label: "3/4 = 0.75 = 75%", detail: "قسمة 3 على 4 تساوي 0.75 أي 75 جزءًا من 100." },
      { label: "1/5 = 0.2 = 20%", detail: "ضرب 1/5 في 20/20 يعطي 20/100 = 20%." },
    ],
    faqHeading: "الأسئلة الشائعة",
    faqs: [
      { q: "ما أسرع طريقة لتحويل العشري إلى نسبة مئوية؟", a: "حرّك الفاصلة العشرية منزلتين نحو اليمين وأضف رمز %." },
      { q: "هل يشمل المستوى الصعب كسورًا مثل الثُمن؟", a: "نعم، يتضمن قيمًا مثل 1/8 = 0.125 = 12.5%." },
    ],
  },
  "ratios-proportions-balance": {
    conceptHeading: "المفهوم الرياضي: النسب المتكافئة والتناسب",
    conceptBody: "تُشكّل النسبتان تناسبًا عند ضرب أو قسمة حدي النسبة الأولى بنفس المعامل (a:b = ka:kb). وعند تحقق التناسب تبقى كفتا الميزان في وضع أفقي متوازن تمامًا.",
    howToHeading: "طريقة اللعب",
    howToSteps: [
      "انظر إلى النسبة الكاملة على الكفة اليسرى من الميزان.",
      "قارن الحد المعلوم على الكفة اليمنى لاكتشاف معامل التكبير.",
      "اختر العدد الناقص لموازنة كفتي الميزان.",
      "أنهِ 5 جولات متوازنة لتحقيق العلامة الكاملة.",
    ],
    examplesHeading: "أمثلة محلولة",
    examples: [
      { label: "2 : 3 = 6 : ?", detail: "لأن 2 × 3 = 6، نضرب 3 × 3 فنحصل على 9." },
      { label: "4 : 5 = ? : 20", detail: "لأن 5 × 4 = 20، نضرب 4 × 4 فنحصل على 16." },
    ],
    faqHeading: "الأسئلة الشائعة",
    faqs: [
      { q: "كيف أتحقق من صحة التناسب؟", a: "اضرب الطرفين في الوسطين: يجب أن يساوي a × d حاصل b × c." },
      { q: "هل أستطيع القسمة أيضًا؟", a: "نعم، عند الانتقال من عدد أكبر إلى أصغر نقسم الطرفين على نفس العامل." },
    ],
  },
  "percent-of-a-number-hunt": {
    conceptHeading: "المفهوم الرياضي: إيجاد النسبة المئوية من عدد",
    conceptBody: "النسبة المئوية تعني «من كل مئة». تسهل النسب المرجعية مثل 10% (القسمة على 10)، و25% (الربع)، و50% (النصف) حساب النسب ذهنيًا بسرعة ودقة.",
    howToHeading: "طريقة اللعب",
    howToSteps: [
      "اقرأ السؤال مثل: 25% من 80.",
      "تأمل الجزء المظلّل على شريط النسبة من 0% إلى 100%.",
      "اختر القيمة العددية الصحيحة من بين الأزرار الأربعة.",
      "أجب عن 5 جولات لتفوز بـ 3 نجوم.",
    ],
    examplesHeading: "أمثلة محلولة",
    examples: [
      { label: "25% من 80 = 20", detail: "تمثل 25% ربع الشريط، و80 ÷ 4 = 20." },
      { label: "10% من 250 = 25", detail: "القسمة على 10 تعطي قيمة 10% فورًا." },
    ],
    faqHeading: "الأسئلة الشائعة",
    faqs: [
      { q: "كيف أحسب 15% ذهنيًا؟", a: "احسب 10% أولًا، ثم نصفها (5%) واجمع الناتجين معًا." },
      { q: "هل يمثل الشريط النسبة الحقيقية؟", a: "نعم، يطابق طول الجزء المظلّل النسبة المئوية بدقة." },
    ],
  },
  "percent-change-discounts-shop": {
    conceptHeading: "المفهوم الرياضي: الخصومات والتغير المئوي",
    conceptBody: "لحساب السعر بعد الخصم، اطرح قيمة الخصم المئوي من السعر الأصلي. أما عند الزيادة أو الضريبة فأضف النسبة المئوية إلى السعر الأصلي.",
    howToHeading: "طريقة اللعب",
    howToSteps: [
      "لاحظ السعر الأصلي وشارة الخصم (−%) أو الزيادة (+%).",
      "احسب مقدار التغيير باستخدام شريط المقارنة البصري.",
      "اضغط على زر السعر النهائي الصحيح.",
      "أكمل 5 عمليات شراء لتجمع 3 نجوم.",
    ],
    examplesHeading: "أمثلة محلولة",
    examples: [
      { label: "$80 مع خصم 25% = $60", detail: "25% من 80 تساوي 20، إذن 80 − 20 = 60." },
      { label: "$50 مع زيادة 20% = $60", detail: "20% من 50 تساوي 10، إذن 50 + 10 = 60." },
    ],
    faqHeading: "الأسئلة الشائعة",
    faqs: [
      { q: "هل خصم 20% ثم زيادة 20% يعيد السعر الأصلي؟", a: "لا، لأن الزيادة تُحسب من السعر الأقل بعد الخصم." },
      { q: "ماذا يتغير في المستوى الصعب؟", a: "يمزج بين الخصومات والزيادات بنسب مثل 15% و35%." },
    ],
  },
};

const COMPACT_PACKS: Partial<Record<LocaleCode, {
  howToHeading: string;
  examplesHeading: string;
  faqHeading: string;
  howToSteps: string[];
  faq1Q: string;
  faq1A: string;
  faq2Q: string;
  faq2A: string;
  games: Record<string, { conceptHeading: string; conceptBody: string; ex1L: string; ex1D: string; ex2L: string; ex2D: string }>;
}>> = {
  es: {
    howToHeading: "Cómo jugar",
    examplesHeading: "Ejemplos",
    faqHeading: "Preguntas frecuentes",
    howToSteps: ["Lee el objetivo visual en pantalla.", "Interactúa con la cuadrícula, barra o botones.", "Comprueba tu respuesta en cada ronda.", "Completa 5 rondas para ganar 3 estrellas."],
    faq1Q: "¿Funciona sin conexión?",
    faq1A: "Sí, el juego corre 100% localmente en tu navegador.",
    faq2Q: "¿Hay niveles de dificultad?",
    faq2A: "Sí: Fácil, Medio y Difícil con temporizador opcional y estrellas.",
    games: {
      "decimals-grid-rounding": { conceptHeading: "Concepto: Decimales y Redondeo", conceptBody: "Cada columna de la cuadrícula de 100 vale 0.1 y cada celda 0.01.", ex1L: "0.45 ≈ 0.5", ex1D: "El 5 en centésimas redondea hacia arriba.", ex2L: "0.32 ≈ 0.3", ex2D: "Como 2 < 5 se mantiene en 0.3." },
      "fractions-decimals-percents-match": { conceptHeading: "Concepto: Conversión equivalente", conceptBody: "Fracciones, decimales y porcentajes expresan el mismo valor de tres formas.", ex1L: "3/4 = 0.75 = 75%", ex1D: "Divide 3 entre 4 y multiplica por 100.", ex2L: "1/5 = 0.2 = 20%", ex2D: "Equivale a 20 partes de 100." },
      "ratios-proportions-balance": { conceptHeading: "Concepto: Proporciones equivalentes", conceptBody: "Multiplica ambos términos por el mismo factor para equilibrar la balanza.", ex1L: "2:3 = 6:9", ex1D: "Ambos lados se multiplican por 3.", ex2L: "4:5 = 16:20", ex2D: "Ambos términos se multiplican por 4." },
      "percent-of-a-number-hunt": { conceptHeading: "Concepto: Porcentaje de una cantidad", conceptBody: "Usa referencias como 10%, 25% y 50% sobre la barra visual.", ex1L: "25% de 80 = 20", ex1D: "Un cuarto de 80 es 20.", ex2L: "10% de 250 = 25", ex2D: "Divide entre 10." },
      "percent-change-discounts-shop": { conceptHeading: "Concepto: Descuentos y aumentos %", conceptBody: "Resta el porcentaje en descuentos y súmalo en aumentos.", ex1L: "$80 - 25% = $60", ex1D: "Se descuentan $20.", ex2L: "$50 + 20% = $60", ex2D: "Se suman $10." },
    },
  },
  fr: {
    howToHeading: "Comment jouer",
    examplesHeading: "Exemples",
    faqHeading: "Questions fréquentes",
    howToSteps: ["Lis l'objectif affiché à l'écran.", "Interagis avec la grille, la barre ou les cartes.", "Vérifie ta réponse.", "Réussis 5 manches pour obtenir 3 étoiles."],
    faq1Q: "Le jeu est-il 100 % local ?",
    faq1A: "Oui, tout fonctionne directement dans ton navigateur.",
    faq2Q: "Y a-t-il 3 niveaux ?",
    faq2A: "Oui : Facile, Moyen et Difficile avec minuteur optionnel.",
    games: {
      "decimals-grid-rounding": { conceptHeading: "Concept : Décimaux et arrondi", conceptBody: "Sur une grille de 100, une colonne vaut 0,1 et une case 0,01.", ex1L: "0.45 ≈ 0.5", ex1D: "Le 5 arrondit au dixième supérieur.", ex2L: "0.32 ≈ 0.3", ex2D: "2 est inférieur à 5." },
      "fractions-decimals-percents-match": { conceptHeading: "Concept : Équivalences", conceptBody: "Fraction, décimal et pourcentage désignent la même quantité.", ex1L: "3/4 = 0.75 = 75%", ex1D: "3 ÷ 4 = 0,75 = 75 %.", ex2L: "1/5 = 0.2 = 20%", ex2D: "20 parts sur 100." },
      "ratios-proportions-balance": { conceptHeading: "Concept : Proportions", conceptBody: "Multiplie les deux termes par le même facteur pour équilibrer la balance.", ex1L: "2:3 = 6:9", ex1D: "Facteur ×3.", ex2L: "4:5 = 16:20", ex2D: "Facteur ×4." },
      "percent-of-a-number-hunt": { conceptHeading: "Concept : Pourcentage d'un nombre", conceptBody: "Appuie-toi sur 10 %, 25 % et 50 % grâce à la barre visuelle.", ex1L: "25% de 80 = 20", ex1D: "Un quart de 80.", ex2L: "10% de 250 = 25", ex2D: "Division par 10." },
      "percent-change-discounts-shop": { conceptHeading: "Concept : Remises et variations %", conceptBody: "Soustrais la remise ou ajoute la hausse au prix initial.", ex1L: "$80 - 25% = $60", ex1D: "Remise de $20.", ex2L: "$50 + 20% = $60", ex2D: "Hausse de $10." },
    },
  },
  de: {
    howToHeading: "Spielanleitung",
    examplesHeading: "Beispiele",
    faqHeading: "Häufige Fragen",
    howToSteps: ["Lies die Aufgabe über dem Spielfeld.", "Nutze Gitter, Balken oder Antwortkarten.", "Prüfe deine Lösung.", "Schließe 5 Runden für 3 Sterne ab."],
    faq1Q: "Läuft das Spiel lokal?",
    faq1A: "Ja, komplett im Browser ohne Konto.",
    faq2Q: "Gibt es 3 Stufen?",
    faq2A: "Ja: Leicht, Mittel und Schwer mit optionalem Timer.",
    games: {
      "decimals-grid-rounding": { conceptHeading: "Begriff: Dezimalzahlen & Runden", conceptBody: "Eine Spalte im 100er-Feld ist 0,1, ein Kästchen 0,01.", ex1L: "0.45 ≈ 0.5", ex1D: "Bei 5 wird aufgerundet.", ex2L: "0.32 ≈ 0.3", ex2D: "2 wird abgerundet." },
      "fractions-decimals-percents-match": { conceptHeading: "Begriff: Umrechnungen", conceptBody: "Brüche, Dezimalzahlen und Prozente beschreiben denselben Wert.", ex1L: "3/4 = 0.75 = 75%", ex1D: "3 ÷ 4 = 0,75.", ex2L: "1/5 = 0.2 = 20%", ex2D: "20 von 100." },
      "ratios-proportions-balance": { conceptHeading: "Begriff: Proportionen", conceptBody: "Beide Seiten mit demselben Faktor erweitern hält die Waage eben.", ex1L: "2:3 = 6:9", ex1D: "Faktor ×3.", ex2L: "4:5 = 16:20", ex2D: "Faktor ×4." },
      "percent-of-a-number-hunt": { conceptHeading: "Begriff: Prozentwert", conceptBody: "Ankerwerte 10%, 25% und 50% erleichtern das Kopfrechnen.", ex1L: "25% von 80 = 20", ex1D: "Ein Viertel von 80.", ex2L: "10% von 250 = 25", ex2D: "Durch 10 teilen." },
      "percent-change-discounts-shop": { conceptHeading: "Begriff: Rabatt & Aufschlag", conceptBody: "Rabatt abziehen, Erhöhung zum Ausgangspreis addieren.", ex1L: "$80 - 25% = $60", ex1D: "$20 Ersparnis.", ex2L: "$50 + 20% = $60", ex2D: "$10 Aufschlag." },
    },
  },
  pt: {
    howToHeading: "Como jogar",
    examplesHeading: "Exemplos",
    faqHeading: "Perguntas frequentes",
    howToSteps: ["Leia a meta no topo.", "Interaja com a grade, barra ou opções.", "Verifique sua resposta.", "Complete 5 rodadas para 3 estrelas."],
    faq1Q: "Funciona offline?",
    faq1A: "Sim, roda localmente no navegador.",
    faq2Q: "Existem 3 níveis?",
    faq2A: "Sim: Fácil, Médio e Difícil com cronômetro opcional.",
    games: {
      "decimals-grid-rounding": { conceptHeading: "Conceito: Decimais e Arredondamento", conceptBody: "Cada coluna da grade 100 vale 0,1 e cada célula 0,01.", ex1L: "0.45 ≈ 0.5", ex1D: "O dígito 5 arredonda para cima.", ex2L: "0.32 ≈ 0.3", ex2D: "2 é menor que 5." },
      "fractions-decimals-percents-match": { conceptHeading: "Conceito: Conversão", conceptBody: "Fração, decimal e porcentagem representam a mesma quantia.", ex1L: "3/4 = 0.75 = 75%", ex1D: "3 ÷ 4 = 0,75.", ex2L: "1/5 = 0.2 = 20%", ex2D: "20 em 100." },
      "ratios-proportions-balance": { conceptHeading: "Conceito: Proporções", conceptBody: "Multiplique ambos os lados pelo mesmo fator.", ex1L: "2:3 = 6:9", ex1D: "Fator ×3.", ex2L: "4:5 = 16:20", ex2D: "Fator ×4." },
      "percent-of-a-number-hunt": { conceptHeading: "Conceito: Porcentagem de um número", conceptBody: "Use referências 10%, 25% e 50% na barra.", ex1L: "25% de 80 = 20", ex1D: "Um quarto de 80.", ex2L: "10% de 250 = 25", ex2D: "Divida por 10." },
      "percent-change-discounts-shop": { conceptHeading: "Conceito: Descontos e Aumentos %", conceptBody: "Subtraia no desconto e some no acréscimo.", ex1L: "$80 - 25% = $60", ex1D: "Desconto de $20.", ex2L: "$50 + 20% = $60", ex2D: "Aumento de $10." },
    },
  },
  "pt-pt": {
    howToHeading: "Como jogar",
    examplesHeading: "Exemplos",
    faqHeading: "Perguntas frequentes",
    howToSteps: ["Lê o objetivo.", "Interage com a grelha, barra ou botões.", "Verifica a resposta.", "Completa 5 rondas para 3 estrelas."],
    faq1Q: "Funciona no navegador?",
    faq1A: "Sim, totalmente local e sem registo.",
    faq2Q: "Tem 3 níveis?",
    faq2A: "Sim: Fácil, Médio e Difícil com cronómetro opcional.",
    games: {
      "decimals-grid-rounding": { conceptHeading: "Conceito: Decimais", conceptBody: "Uma coluna vale 0,1 e cada quadrado 0,01.", ex1L: "0.45 ≈ 0.5", ex1D: "5 arredonda para cima.", ex2L: "0.32 ≈ 0.3", ex2D: "2 arredonda para baixo." },
      "fractions-decimals-percents-match": { conceptHeading: "Conceito: Equivalência", conceptBody: "Fração, decimal e percentagem são três formas do mesmo número.", ex1L: "3/4 = 0.75 = 75%", ex1D: "3 ÷ 4 = 0,75.", ex2L: "1/5 = 0.2 = 20%", ex2D: "20 de 100." },
      "ratios-proportions-balance": { conceptHeading: "Conceito: Proporções", conceptBody: "Multiplica ambos os termos pelo mesmo fator.", ex1L: "2:3 = 6:9", ex1D: "Fator ×3.", ex2L: "4:5 = 16:20", ex2D: "Fator ×4." },
      "percent-of-a-number-hunt": { conceptHeading: "Conceito: Percentagem", conceptBody: "Usa 10%, 25% e 50% como referência visual.", ex1L: "25% de 80 = 20", ex1D: "Um quarto de 80.", ex2L: "10% de 250 = 25", ex2D: "Divide por 10." },
      "percent-change-discounts-shop": { conceptHeading: "Conceito: Descontos %", conceptBody: "Subtrai nos descontos e soma nos aumentos.", ex1L: "$80 - 25% = $60", ex1D: "Menos $20.", ex2L: "$50 + 20% = $60", ex2D: "Mais $10." },
    },
  },
  tr: {
    howToHeading: "Nasıl oynanır?",
    examplesHeading: "Örnekler",
    faqHeading: "Sıkça Sorulan Sorular",
    howToSteps: ["Üstteki hedefi okuyun.", "Izgara, çubuk veya seçenekleri kullanın.", "Yanıtınızı kontrol edin.", "3 yıldız için 5 turu tamamlayın."],
    faq1Q: "İnternetsiz çalışır mı?",
    faq1A: "Evet, tarayıcınızda yerel olarak çalışır.",
    faq2Q: "Zorluk seviyeleri var mı?",
    faq2A: "Evet: Kolay, Orta ve Zor.",
    games: {
      "decimals-grid-rounding": { conceptHeading: "Kavram: Ondalık ve Yuvarlama", conceptBody: "100'lük tabloda her sütun 0,1 ve her kare 0,01 değerindedir.", ex1L: "0.45 ≈ 0.5", ex1D: "5 yukarı yuvarlanır.", ex2L: "0.32 ≈ 0.3", ex2D: "2 aşağı yuvarlanır." },
      "fractions-decimals-percents-match": { conceptHeading: "Kavram: Dönüşümler", conceptBody: "Kesir, ondalık ve yüzde aynı değeri üç biçimde gösterir.", ex1L: "3/4 = 0.75 = 75%", ex1D: "3 ÷ 4 = 0,75.", ex2L: "1/5 = 0.2 = 20%", ex2D: "100'de 20." },
      "ratios-proportions-balance": { conceptHeading: "Kavram: Orantı", conceptBody: "İki terimi aynı sayıyla çarpmak teraziyi dengeler.", ex1L: "2:3 = 6:9", ex1D: "×3 katı.", ex2L: "4:5 = 16:20", ex2D: "×4 katı." },
      "percent-of-a-number-hunt": { conceptHeading: "Kavram: Yüzde Hesabı", conceptBody: "10%, 25% ve 50% çubuk üzerinde kolayca bulunur.", ex1L: "80'in %25'i = 20", ex1D: "Çeyreği 20 eder.", ex2L: "250'nin %10'u = 25", ex2D: "10'a bölün." },
      "percent-change-discounts-shop": { conceptHeading: "Kavram: İndirim ve Artış %", conceptBody: "İndirimde çıkarın, artışta ekleyin.", ex1L: "$80 - 25% = $60", ex1D: "$20 indirim.", ex2L: "$50 + 20% = $60", ex2D: "$10 artış." },
    },
  },
  zh: {
    howToHeading: "玩法说明",
    examplesHeading: "示例",
    faqHeading: "常见问题",
    howToSteps: ["查看题目要求。", "点击百格图、比例秤或答案卡。", "核对结果获得星星。", "完成 5 轮挑战。"],
    faq1Q: "是否本地运行？",
    faq1A: "是的，完全在浏览器本地执行。",
    faq2Q: "有难度分级吗？",
    faq2A: "有：简单、中等、困难三级并含可选计时器。",
    games: {
      "decimals-grid-rounding": { conceptHeading: "概念：小数与四舍五入", conceptBody: "百格图中每列代表 0.1，每小格代表 0.01。", ex1L: "0.45 ≈ 0.5", ex1D: "百分位是 5，向上入。", ex2L: "0.32 ≈ 0.3", ex2D: "2 小于 5，舍去。" },
      "fractions-decimals-percents-match": { conceptHeading: "概念：分小百互化", conceptBody: "分数、小数和百分数用不同形式表示相同大小。", ex1L: "3/4 = 0.75 = 75%", ex1D: "3÷4=0.75=75%。", ex2L: "1/5 = 0.2 = 20%", ex2D: "即 20/100。" },
      "ratios-proportions-balance": { conceptHeading: "概念：等比与比例", conceptBody: "前后项同乘相同倍数即可保持天平平衡。", ex1L: "2:3 = 6:9", ex1D: "同时乘以 3。", ex2L: "4:5 = 16:20", ex2D: "同时乘以 4。" },
      "percent-of-a-number-hunt": { conceptHeading: "概念：求百分数", conceptBody: "用 10%、25%、50% 等基准值配合进度条直观心算。", ex1L: "80 的 25% = 20", ex1D: "四分之一即 20。", ex2L: "250 的 10% = 25", ex2D: "除以 10。" },
      "percent-change-discounts-shop": { conceptHeading: "概念：折扣与涨跌", conceptBody: "打折减去百分比金额，涨价则加上。", ex1L: "$80 - 25% = $60", ex1D: "省下 $20。", ex2L: "$50 + 20% = $60", ex2D: "增加 $10。" },
    },
  },
  ru: {
    howToHeading: "Как играть",
    examplesHeading: "Примеры",
    faqHeading: "Частые вопросы",
    howToSteps: ["Прочитайте задание.", "Используйте сетку, шкалу или карточки.", "Проверьте ответ.", "Пройдите 5 раундов для 3 звёзд."],
    faq1Q: "Игра работает локально?",
    faq1A: "Да, полностью в браузере без регистрации.",
    faq2Q: "Есть уровни сложности?",
    faq2A: "Да: Лёгкий, Средний и Сложный.",
    games: {
      "decimals-grid-rounding": { conceptHeading: "Понятие: Десятичные дроби", conceptBody: "В сетке 10×10 столбец равен 0,1, а клетка 0,01.", ex1L: "0.45 ≈ 0.5", ex1D: "5 округляется вверх.", ex2L: "0.32 ≈ 0.3", ex2D: "2 округляется вниз." },
      "fractions-decimals-percents-match": { conceptHeading: "Понятие: Эквивалентность", conceptBody: "Дробь, десятичная запись и проценты выражают одно число.", ex1L: "3/4 = 0.75 = 75%", ex1D: "3 ÷ 4 = 0,75.", ex2L: "1/5 = 0.2 = 20%", ex2D: "20 из 100." },
      "ratios-proportions-balance": { conceptHeading: "Понятие: Пропорции", conceptBody: "Умножение обеих частей на одно число сохраняет равновесие.", ex1L: "2:3 = 6:9", ex1D: "Множитель ×3.", ex2L: "4:5 = 16:20", ex2D: "Множитель ×4." },
      "percent-of-a-number-hunt": { conceptHeading: "Понятие: Процент от числа", conceptBody: "Опирайтесь на ориентиры 10%, 25% и 50% на шкале.", ex1L: "25% от 80 = 20", ex1D: "Четверть от 80.", ex2L: "10% от 250 = 25", ex2D: "Деление на 10." },
      "percent-change-discounts-shop": { conceptHeading: "Понятие: Скидки и наценки", conceptBody: "Вычитайте скидку и прибавляйте процентную надбавку.", ex1L: "$80 - 25% = $60", ex1D: "Скидка $20.", ex2L: "$50 + 20% = $60", ex2D: "Наценка $10." },
    },
  },
  hi: {
    howToHeading: "कैसे खेलें",
    examplesHeading: "उदाहरण",
    faqHeading: "अक्सर पूछे जाने वाले प्रश्न",
    howToSteps: ["लक्ष्य पढ़ें।", "ग्रिड, बार या विकल्प चुनें।", "उत्तर जाँचें।", "3 स्टार हेतु 5 राउंड पूरे करें।"],
    faq1Q: "क्या यह ब्राउज़र में लोकल चलता है?",
    faq1A: "हाँ, बिना लॉगिन के पूरी तरह लोकल।",
    faq2Q: "क्या 3 स्तर हैं?",
    faq2A: "हाँ: आसान, मध्यम और कठिन।",
    games: {
      "decimals-grid-rounding": { conceptHeading: "अवधारणा: दशमलव और सन्निकटन", conceptBody: "100-ग्रिड में एक स्तंभ 0.1 और एक खाना 0.01 है।", ex1L: "0.45 ≈ 0.5", ex1D: "5 होने पर ऊपर गोल करें।", ex2L: "0.32 ≈ 0.3", ex2D: "2 होने पर नीचे।" },
      "fractions-decimals-percents-match": { conceptHeading: "अवधारणा: रूपांतरण", conceptBody: "भिन्न, दशमलव और प्रतिशत एक ही मान के तीन रूप हैं।", ex1L: "3/4 = 0.75 = 75%", ex1D: "3 ÷ 4 = 0.75।", ex2L: "1/5 = 0.2 = 20%", ex2D: "100 में 20।" },
      "ratios-proportions-balance": { conceptHeading: "अवधारणा: समानुपात", conceptBody: "दोनों पदों को समान संख्या से गुणा करने पर तराज़ू संतुलित रहता है।", ex1L: "2:3 = 6:9", ex1D: "×3 से गुणा।", ex2L: "4:5 = 16:20", ex2D: "×4 से गुणा।" },
      "percent-of-a-number-hunt": { conceptHeading: "अवधारणा: संख्या का प्रतिशत", conceptBody: "10%, 25% व 50% की मदद से पट्टी पर गणना करें।", ex1L: "80 का 25% = 20", ex1D: "चौथाई भाग 20।", ex2L: "250 का 10% = 25", ex2D: "10 से भाग।" },
      "percent-change-discounts-shop": { conceptHeading: "अवधारणा: छूट और वृद्धि %", conceptBody: "छूट घटाएँ और वृद्धि जोड़ें।", ex1L: "$80 - 25% = $60", ex1D: "$20 की छूट।", ex2L: "$50 + 20% = $60", ex2D: "$10 की वृद्धि।" },
    },
  },
  ja: {
    howToHeading: "遊び方",
    examplesHeading: "例題",
    faqHeading: "よくある質問",
    howToSteps: ["上の目標を読みます。", "グリッドやバー、選択肢を操作します。", "答えを確認します。", "5問クリアで星3つを目指しましょう。"],
    faq1Q: "オフラインでも遊べますか？",
    faq1A: "はい、ブラウザ内でローカル動作します。",
    faq2Q: "難易度は選べますか？",
    faq2A: "はい、かんたん・ふつう・むずかしいの3段階です。",
    games: {
      "decimals-grid-rounding": { conceptHeading: "ポイント：小数と四捨五入", conceptBody: "100マスの1列は0.1、1マスは0.01を表します。", ex1L: "0.45 ≈ 0.5", ex1D: "5以上は切り上げ。", ex2L: "0.32 ≈ 0.3", ex2D: "4以下は切り捨て。" },
      "fractions-decimals-percents-match": { conceptHeading: "ポイント：3つの変換", conceptBody: "分数・小数・百分率は同じ値を表します。", ex1L: "3/4 = 0.75 = 75%", ex1D: "3÷4=0.75。", ex2L: "1/5 = 0.2 = 20%", ex2D: "100分の20。" },
      "ratios-proportions-balance": { conceptHeading: "ポイント：等しい比", conceptBody: "両方を同じ倍率にすると天秤がつり合います。", ex1L: "2:3 = 6:9", ex1D: "3倍。", ex2L: "4:5 = 16:20", ex2D: "4倍。" },
      "percent-of-a-number-hunt": { conceptHeading: "ポイント：割合の計算", conceptBody: "10%・25%・50%を基準にバーで考えます。", ex1L: "80の25% = 20", ex1D: "4分の1。", ex2L: "250の10% = 25", ex2D: "10で割る。" },
      "percent-change-discounts-shop": { conceptHeading: "ポイント：割引と値上げ", conceptBody: "割引は引き、値上げは元の価格に足します。", ex1L: "$80 - 25% = $60", ex1D: "$20引き。", ex2L: "$50 + 20% = $60", ex2D: "$10アップ。" },
    },
  },
  ko: {
    howToHeading: "게임 방법",
    examplesHeading: "예제",
    faqHeading: "자주 묻는 질문",
    howToSteps: ["위의 목표를 읽으세요.", "격자·막대·선택지를 조작하세요.", "정답을 확인하세요.", "5문제를 풀어 별 3개에 도전하세요."],
    faq1Q: "오프라인에서도 되나요?",
    faq1A: "네, 브라우저 안에서 로컬로 작동합니다.",
    faq2Q: "난이도를 고를 수 있나요?",
    faq2A: "네, 쉬움·보통·어려움 3단계입니다.",
    games: {
      "decimals-grid-rounding": { conceptHeading: "포인트: 소수와 반올림", conceptBody: "100칸 격자에서 한 줄은 0.1, 한 칸은 0.01입니다.", ex1L: "0.45 ≈ 0.5", ex1D: "5 이상은 올림.", ex2L: "0.32 ≈ 0.3", ex2D: "4 이하는 버림." },
      "fractions-decimals-percents-match": { conceptHeading: "포인트: 3가지 변환", conceptBody: "분수·소수·백분율은 같은 값을 나타냅니다.", ex1L: "3/4 = 0.75 = 75%", ex1D: "3÷4=0.75.", ex2L: "1/5 = 0.2 = 20%", ex2D: "100분의 20." },
      "ratios-proportions-balance": { conceptHeading: "포인트: 같은 비율", conceptBody: "양쪽에 같은 배수를 적용하면 저울이 평형을 이룹니다.", ex1L: "2:3 = 6:9", ex1D: "3배.", ex2L: "4:5 = 16:20", ex2D: "4배." },
      "percent-of-a-number-hunt": { conceptHeading: "포인트: 비율 계산", conceptBody: "10%·25%·50% 기준 막대로 쉽게 계산하세요.", ex1L: "80의 25% = 20", ex1D: "4분의 1.", ex2L: "250의 10% = 25", ex2D: "10으로 나누기." },
      "percent-change-discounts-shop": { conceptHeading: "포인트: 할인과 인상", conceptBody: "할인은 빼고 인상은 원래 가격에 더합니다.", ex1L: "$80 - 25% = $60", ex1D: "$20 할인.", ex2L: "$50 + 20% = $60", ex2D: "$10 인상." },
    },
  },
};

export function getMathGameStage6Guide(slug: string, locale: LocaleCode): MathGameGuideContent | null {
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
  if (locale !== "en") {
    const p = COMPACT_PACKS[locale];
    const g = p?.games[slug];
    if (p && g) {
      return {
        conceptHeading: g.conceptHeading,
        conceptBody: g.conceptBody,
        howToHeading: p.howToHeading,
        howToSteps: p.howToSteps,
        examplesHeading: p.examplesHeading,
        examples: [
          { label: g.ex1L, detail: g.ex1D },
          { label: g.ex2L, detail: g.ex2D },
        ],
        faqHeading: p.faqHeading,
        faqs: [
          { q: p.faq1Q, a: p.faq1A },
          { q: p.faq2Q, a: p.faq2A },
        ],
        ...rel,
      };
    }
  }
  if (EN[slug]) {
    return { ...EN[slug], ...rel };
  }
  return null;
}
