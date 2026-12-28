import { getItalianMathGameGuide } from "@/i18n/it-math-games-guide-helper";
import { getBengaliMathGameGuide } from "@/i18n/bn-math-games-guide-helper";
import { getIndonesianMathGameGuide } from "@/i18n/id-math-games-guide-helper";
import { getUrduMathGameGuide } from "@/i18n/ur-math-games-guide-helper";
import type { LocaleCode } from "@/i18n/translations";
import type { MathGameGuideContent } from "@/i18n/math-games-stage1-guides";

type GuidePack = Omit<MathGameGuideContent, "relatedCalcs" | "relatedGames">;

const RELATED: Record<string, { relatedCalcs: string[]; relatedGames: string[] }> = {
  "combining-like-terms": {
    relatedCalcs: ["quadratic-solver", "scientific-functions"],
    relatedGames: ["one-step-equations-balance", "multi-step-equations-solver", "order-of-operations-pemdas", "negative-numbers-submarine"],
  },
  "one-step-equations-balance": {
    relatedCalcs: ["quadratic-solver", "scientific-functions"],
    relatedGames: ["combining-like-terms", "multi-step-equations-solver", "fact-families-triangle", "negative-numbers-submarine"],
  },
  "multi-step-equations-solver": {
    relatedCalcs: ["quadratic-solver", "matrix-determinant"],
    relatedGames: ["one-step-equations-balance", "combining-like-terms", "order-of-operations-pemdas", "exponents-square-roots-tower"],
  },
  "inequalities-number-line": {
    relatedCalcs: ["quadratic-solver", "scientific-functions"],
    relatedGames: ["negative-numbers-submarine", "absolute-value-distance", "number-crocodile-compare", "comparing-ordering-fractions"],
  },
  "coordinate-plane-slope-finder": {
    relatedCalcs: ["pythagorean-triangle", "geometry-area-volume"],
    relatedGames: ["pythagorean-theorem-visual", "parallel-lines-transversals", "ratios-proportions-balance", "negative-numbers-submarine"],
  },
};

const EN: Record<string, GuidePack> = {
  "combining-like-terms": {
    conceptHeading: "Math Concept: Combining Like Terms",
    conceptBody: "Like terms share the exact same variable raised to the exact same exponent (such as 3x and 2x). Combine only their coefficients while keeping constants and different powers separate.",
    howToHeading: "How to Play",
    howToSteps: [
      "Read the algebraic expression displayed inside the sorting tray.",
      "Group x terms together, x²/y terms together, and plain numbers together.",
      "Select the fully simplified equivalent expression.",
      "Complete 5 rounds to earn 3 stars.",
    ],
    examplesHeading: "Examples",
    examples: [
      { label: "3x + 5 + 2x − 1", detail: "(3x + 2x) + (5 − 1) = 5x + 4." },
      { label: "4y + 2x − y", detail: "3y + 2x (x and y cannot merge)." },
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      { q: "Can you combine x and x²?", a: "No! Different exponents mean they are unlike terms." },
      { q: "Does the sign belong to the term after it?", a: "Yes — in 5x − 2x, the term is negative 2x." },
    ],
  },
  "one-step-equations-balance": {
    conceptHeading: "Math Concept: Balancing One-Step Equations",
    conceptBody: "An equation works like a balance scale: whatever operation you apply to one side, you must apply to the other. Use the inverse operation (+ ↔ −, × ↔ ÷) to isolate x.",
    howToHeading: "How to Play",
    howToSteps: [
      "Observe both pans of the balanced scale.",
      "Undo the operation attached to x on both sides.",
      "Select the exact value of x from the 4 choices.",
      "Solve 5 balanced scales to collect 3 stars.",
    ],
    examplesHeading: "Examples",
    examples: [
      { label: "x + 4 = 11 → x = 7", detail: "Subtract 4 from both sides." },
      { label: "3x = 18 → x = 6", detail: "Divide both sides by 3." },
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      { q: "How do I check my answer?", a: "Plug x back into the original equation and verify both sides match." },
      { q: "What is the inverse of multiplication?", a: "Division." },
    ],
  },
  "multi-step-equations-solver": {
    conceptHeading: "Math Concept: Solving Multi-Step Equations",
    conceptBody: "Undo addition/subtraction first to isolate the variable term, then undo multiplication/division. When parentheses or x terms on both sides appear, distribute or combine like terms first.",
    howToHeading: "How to Play",
    howToSteps: [
      "Read the equation carefully and tap Show Hint if you need the first step.",
      "Peel away constants before dividing by the coefficient.",
      "Pick the matching value of x from the 4 options.",
      "Finish 5 rounds to earn 3 stars.",
    ],
    examplesHeading: "Examples",
    examples: [
      { label: "2x + 5 = 17 → x = 6", detail: "Subtract 5 (2x = 12), then divide by 2 (x = 6)." },
      { label: "3(x − 2) = 9 → x = 5", detail: "Divide by 3 (x − 2 = 3), then add 2 (x = 5)." },
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      { q: "Why undo +/− before ×/÷?", a: "Solving runs PEMDAS in reverse to unwrap x cleanly." },
      { q: "Does Hard mode include variables on both sides?", a: "Yes! Subtract the smaller x term from both sides first." },
    ],
  },
  "inequalities-number-line": {
    conceptHeading: "Math Concept: Inequalities on the Number Line",
    conceptBody: "An open circle excludes the boundary point (< or >), while a closed filled circle includes it (≤ or ≥). Arrows pointing right mean greater than; arrows pointing left mean less than.",
    howToHeading: "How to Play",
    howToSteps: [
      "Look at the boundary number on the number line.",
      "Check whether the circle is open or closed.",
      "Check whether the green ray points right or left.",
      "Select the matching inequality across 5 rounds.",
    ],
    examplesHeading: "Examples",
    examples: [
      { label: "Open circle at 2, arrow right", detail: "Represents x > 2." },
      { label: "Closed circle at −3, arrow left", detail: "Represents x ≤ −3." },
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      { q: "Does x ≥ 4 include the number 4?", a: "Yes, because the circle is closed (filled)." },
      { q: "What does an open circle mean?", a: "The boundary number itself is excluded (< or >)." },
    ],
  },
  "coordinate-plane-slope-finder": {
    conceptHeading: "Math Concept: Coordinates & Slope (m)",
    conceptBody: "Ordered pairs (x, y) locate points from the origin (0, 0): move horizontally by x, then vertically by y. Slope measures steepness between two points: m = (y₂ − y₁) / (x₂ − x₁) = rise / run.",
    howToHeading: "How to Play",
    howToSteps: [
      "Read the plotted point (or two connected points) on the 4-quadrant SVG grid.",
      "Count horizontal shift (x / run) before vertical shift (y / rise).",
      "Pick the exact ordered pair or slope value.",
      "Complete 5 rounds to earn 3 stars.",
    ],
    examplesHeading: "Examples",
    examples: [
      { label: "Point (−3, 2)", detail: "3 units left, 2 units up (Quadrant II)." },
      { label: "(0, 1) to (2, 5) → m = 2", detail: "rise = 4, run = 2 → m = 4/2 = 2." },
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      { q: "Which coordinate comes first?", a: "Always x (horizontal) before y (vertical)." },
      { q: "Can slope be negative?", a: "Yes! A line falling from left to right has negative slope." },
    ],
  },
};

const AR: Record<string, GuidePack> = {
  "combining-like-terms": {
    conceptHeading: "القاعدة الرياضية: تجميع الحدود المتشابهة",
    conceptBody: "الحدود المتشابهة تشترك في نفس المتغير ونفس الأس (مثل 3x و2x). نجمع معاملاتها فقط ولا ندمج حدودًا مختلفة.",
    howToHeading: "طريقة اللعب",
    howToSteps: [
      "اقرأ العبارة الجبرية المعروضة.",
      "اجمع حدود x معًا والأرقام الثابتة معًا.",
      "اختر الصيغة المبسّطة الصحيحة.",
      "أنهِ 5 جولات لكسب 3 نجوم.",
    ],
    examplesHeading: "أمثلة",
    examples: [
      { label: "3x + 5 + 2x − 1", detail: "يساوي 5x + 4." },
      { label: "4y + 2x − y", detail: "يساوي 3y + 2x." },
    ],
    faqHeading: "أسئلة شائعة",
    faqs: [
      { q: "هل يمكن جمع x مع x²؟", a: "لا، اختلاف الأس يعني أنهما غير متشابهين." },
      { q: "هل تتبع الإشارة الحد الذي يليها؟", a: "نعم، في 5x − 2x تكون الإشارة سالبة للحد 2x." },
    ],
  },
  "one-step-equations-balance": {
    conceptHeading: "القاعدة الرياضية: ميزان المعادلات ذات الخطوة الواحدة",
    conceptBody: "المعادلة كالميزان: ما تفعله بطرف يجب فعله بالطرف الآخر باستخدام العملية العكسية لعزل x.",
    howToHeading: "طريقة اللعب",
    howToSteps: [
      "راقب كفتي الميزان المتعادلتين.",
      "طبّق العملية العكسية لإيجاد x.",
      "اختر القيمة الصحيحة من الخيارات.",
      "أكمل 5 جولات لجمع النجوم.",
    ],
    examplesHeading: "أمثلة",
    examples: [
      { label: "x + 4 = 11 → x = 7", detail: "بطرح 4 من الطرفين." },
      { label: "3x = 18 → x = 6", detail: "بقسمة الطرفين على 3." },
    ],
    faqHeading: "أسئلة شائعة",
    faqs: [
      { q: "كيف أتحقق من إجابتي؟", a: "عوّض بقيمة x في المعادلة الأصلية." },
      { q: "ما عكس عملية الضرب؟", a: "القسمة." },
    ],
  },
  "multi-step-equations-solver": {
    conceptHeading: "القاعدة الرياضية: حل المعادلات متعددة الخطوات",
    conceptBody: "نتخلص من الجمع/الطرح أولًا ثم من الضرب/القسمة، وإذا وجدت أقواس نفكها أو نقسم عليها أولًا.",
    howToHeading: "طريقة اللعب",
    howToSteps: [
      "اقرأ المعادلة واضغط التلميح عند الحاجة.",
      "اعزل حد المتغير ثم اقسم على معامله.",
      "اختر قيمة x الصحيحة.",
      "تجاوز 5 جولات لكسب 3 نجوم.",
    ],
    examplesHeading: "أمثلة",
    examples: [
      { label: "2x + 5 = 17 → x = 6", detail: "2x = 12 ثم x = 6." },
      { label: "3(x − 2) = 9 → x = 5", detail: "x − 2 = 3 ثم x = 5." },
    ],
    faqHeading: "أسئلة شائعة",
    faqs: [
      { q: "لماذا نعكس الجمع قبل الضرب؟", a: "لأن الحل يسير عكس ترتيب العمليات PEMDAS." },
      { q: "ماذا يضيف المستوى الصعب؟", a: "متغير x في كلا الطرفين." },
    ],
  },
  "inequalities-number-line": {
    conceptHeading: "القاعدة الرياضية: المتباينات على خط الأعداد",
    conceptBody: "الدائرة المفتوحة تستثني العدد (< أو >)، والمغلقة تشمله (≤ أو ≥). السهم يمينًا يعني أكبر، ويسارًا يعني أصغر.",
    howToHeading: "طريقة اللعب",
    howToSteps: [
      "اقرأ العدد الحدّي على خط الأعداد.",
      "لاحظ هل الدائرة مفتوحة أم مغلقة.",
      "حدد اتجاه السهم الملوّن.",
      "اختر المتباينة المطابقة في 5 جولات.",
    ],
    examplesHeading: "أمثلة",
    examples: [
      { label: "مفتوحة عند 2 يمينًا", detail: "تمثل x > 2." },
      { label: "مغلقة عند −3 يسارًا", detail: "تمثل x ≤ −3." },
    ],
    faqHeading: "أسئلة شائعة",
    faqs: [
      { q: "هل تشمل x ≥ 4 العدد 4؟", a: "نعم لأن الدائرة مغلقة." },
      { q: "ماذا تعني الدائرة المفتوحة؟", a: "أن العدد نفسه غير مشمول في الحل." },
    ],
  },
  "coordinate-plane-slope-finder": {
    conceptHeading: "القاعدة الرياضية: الإحداثيات والميل (m)",
    conceptBody: "الزوج المرتب (x, y) يحدد حركة أفقية ثم رأسية من (0,0). والميل هو الفرق الرأسي مقسومًا على الأفقي: m = rise / run.",
    howToHeading: "طريقة اللعب",
    howToSteps: [
      "تأمّل النقطة أو الخط على شبكة الأرباع الأربعة.",
      "اقرأ x أفقيًا ثم y رأسيًا، أو احسب rise / run.",
      "اختر الإجابة الصحيحة من الخيارات.",
      "أنهِ 5 جولات لكسب 3 نجوم.",
    ],
    examplesHeading: "أمثلة",
    examples: [
      { label: "النقطة (−3, 2)", detail: "3 يسارًا و2 للأعلى." },
      { label: "(0, 1) إلى (2, 5) → m = 2", detail: "rise=4, run=2 ← m=2." },
    ],
    faqHeading: "أسئلة شائعة",
    faqs: [
      { q: "أي إحداثي يأتي أولًا؟", a: "دائمًا x (الأفقي) قبل y (الرأسي)." },
      { q: "هل يمكن أن يكون الميل سالبًا؟", a: "نعم عندما ينحدر المستقيم من اليسار لليمين." },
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
    "combining-like-terms": { cb: "Solo se suman términos con la misma variable y exponente.", hs: ["Agrupa términos iguales.", "Elige la forma simplificada."], ex: [{ label: "3x+5+2x−1", detail: "5x+4" }], fq: [{ q: "¿Se suma x y x²?", a: "No." }, { q: "¿Rondas?", a: "5." }] },
    "one-step-equations-balance": { cb: "Aplica la operación inversa en ambos lados.", hs: ["Observa la balanza.", "Halla el valor de x."], ex: [{ label: "x+4=11", detail: "x=7" }], fq: [{ q: "¿Cómo comprobar?", a: "Sustituye x." }, { q: "¿Inversa de ×?", a: "÷." }] },
    "multi-step-equations-solver": { cb: "Despeja primero +/− y luego ×/÷.", hs: ["Usa la pista si la necesitas.", "Elige x."], ex: [{ label: "2x+5=17", detail: "x=6" }], fq: [{ q: "¿Hay paréntesis?", a: "Sí." }, { q: "¿Rondas?", a: "5." }] },
    "inequalities-number-line": { cb: "Círculo abierto (<, >); cerrado (≤, ≥).", hs: ["Mira punto y flecha.", "Elige la desigualdad."], ex: [{ label: "Abierto en 2 derecha", detail: "x > 2" }], fq: [{ q: "¿x ≥ 4 incluye 4?", a: "Sí." }, { q: "¿Abierto?", a: "Excluye." }] },
    "coordinate-plane-slope-finder": { cb: "(x, y) marca eje horizontal luego vertical; m = rise / run.", hs: ["Lee el plano.", "Elige punto o pendiente."], ex: [{ label: "(0,1) a (2,5)", detail: "m = 2" }], fq: [{ q: "¿Primero x?", a: "Sí." }, { q: "¿Pendiente negativa?", a: "Sí, bajando." }] },
  }
);

const FR = makePack(
  { c: "Notion mathématique", h: "Comment jouer", e: "Exemples", f: "Questions fréquentes" },
  {
    "combining-like-terms": { cb: "On additionne uniquement les termes de même variable et exposant.", hs: ["Regroupe les termes.", "Choisis la simplification."], ex: [{ label: "3x+5+2x−1", detail: "5x+4" }], fq: [{ q: "x et x² ?", a: "Non." }, { q: "Manches ?", a: "5." }] },
    "one-step-equations-balance": { cb: "Utilise l'opération inverse des deux côtés.", hs: ["Observe la balance.", "Trouve x."], ex: [{ label: "x+4=11", detail: "x=7" }], fq: [{ q: "Vérifier ?", a: "Remplace x." }, { q: "Inverse de × ?", a: "÷." }] },
    "multi-step-equations-solver": { cb: "Isole le terme en x puis divise.", hs: ["Clique Indice au besoin.", "Trouve x."], ex: [{ label: "2x+5=17", detail: "x=6" }], fq: [{ q: "Parenthèses ?", a: "Oui." }, { q: "Manches ?", a: "5." }] },
    "inequalities-number-line": { cb: "Ouvert (<, >) ; fermé (≤, ≥).", hs: ["Regarde point et flèche.", "Choisis l'inéquation."], ex: [{ label: "Ouvert à 2 droite", detail: "x > 2" }], fq: [{ q: "4 inclus dans ≥ ?", a: "Oui." }, { q: "Ouvert ?", a: "Exclu." }] },
    "coordinate-plane-slope-finder": { cb: "(x, y) horizontal puis vertical ; m = rise / run.", hs: ["Lis le repère.", "Choisis point ou pente."], ex: [{ label: "(0,1) vers (2,5)", detail: "m = 2" }], fq: [{ q: "x d'abord ?", a: "Oui." }, { q: "Pente négative ?", a: "Oui." }] },
  }
);

const DE = makePack(
  { c: "Mathe-Konzept", h: "So wird gespielt", e: "Beispiele", f: "Häufige Fragen" },
  {
    "combining-like-terms": { cb: "Nur Terme mit gleicher Variable und Potenz addieren.", hs: ["Terme sortieren.", "Ergebnis wählen."], ex: [{ label: "3x+5+2x−1", detail: "5x+4" }], fq: [{ q: "x + x²?", a: "Nein." }, { q: "Runden?", a: "5." }] },
    "one-step-equations-balance": { cb: "Umkehroperation auf beiden Seiten anwenden.", hs: ["Waage lesen.", "x finden."], ex: [{ label: "x+4=11", detail: "x=7" }], fq: [{ q: "Prüfen?", a: "x einsetzen." }, { q: "Gegen ×?", a: "÷." }] },
    "multi-step-equations-solver": { cb: "Erst +/−, dann ×/÷ auflösen.", hs: ["Hinweis nutzen.", "x wählen."], ex: [{ label: "2x+5=17", detail: "x=6" }], fq: [{ q: "Klammern?", a: "Ja." }, { q: "Runden?", a: "5." }] },
    "inequalities-number-line": { cb: "Offen (<, >); geschlossen (≤, ≥).", hs: ["Punkt und Pfeil lesen.", "Ungleichung wählen."], ex: [{ label: "Offen bei 2 rechts", detail: "x > 2" }], fq: [{ q: "4 bei ≥ dabei?", a: "Ja." }, { q: "Offen?", a: "Nicht dabei." }] },
    "coordinate-plane-slope-finder": { cb: "(x, y) waagerecht dann senkrecht; m = rise / run.", hs: ["Gitter lesen.", "Punkt oder Steigung wählen."], ex: [{ label: "(0,1) bis (2,5)", detail: "m = 2" }], fq: [{ q: "x zuerst?", a: "Ja." }, { q: "Negative Steigung?", a: "Ja." }] },
  }
);

const PT = makePack(
  { c: "Conceito matemático", h: "Como jogar", e: "Exemplos", f: "Perguntas frequentes" },
  {
    "combining-like-terms": { cb: "Some apenas termos com mesma variável e expoente.", hs: ["Agrupe os termos.", "Escolha a simplificação."], ex: [{ label: "3x+5+2x−1", detail: "5x+4" }], fq: [{ q: "x e x²?", a: "Não." }, { q: "Rodadas?", a: "5." }] },
    "one-step-equations-balance": { cb: "Use a operação inversa nos dois lados.", hs: ["Veja a balança.", "Encontre x."], ex: [{ label: "x+4=11", detail: "x=7" }], fq: [{ q: "Conferir?", a: "Substitua x." }, { q: "Inversa de ×?", a: "÷." }] },
    "multi-step-equations-solver": { cb: "Desfaça +/− antes de ×/÷.", hs: ["Use dica se precisar.", "Escolha x."], ex: [{ label: "2x+5=17", detail: "x=6" }], fq: [{ q: "Parênteses?", a: "Sim." }, { q: "Rodadas?", a: "5." }] },
    "inequalities-number-line": { cb: "Aberto (<, >); fechado (≤, ≥).", hs: ["Observe ponto e seta.", "Escolha a inequação."], ex: [{ label: "Aberto em 2 direita", detail: "x > 2" }], fq: [{ q: "≥ inclui o número?", a: "Sim." }, { q: "Aberto?", a: "Exclui." }] },
    "coordinate-plane-slope-finder": { cb: "(x, y) horizontal depois vertical; m = rise / run.", hs: ["Leia o gráfico.", "Escolha ponto ou inclinação."], ex: [{ label: "(0,1) a (2,5)", detail: "m = 2" }], fq: [{ q: "x primeiro?", a: "Sim." }, { q: "Inclinação negativa?", a: "Sim." }] },
  }
);

const TR = makePack(
  { c: "Matematik kavramı", h: "Nasıl oynanır", e: "Örnekler", f: "Sık sorulan sorular" },
  {
    "combining-like-terms": { cb: "Aynı değişken ve üsse sahip terimler toplanır.", hs: ["Benzer terimleri birleştirin.", "Doğru cevabı seçin."], ex: [{ label: "3x+5+2x−1", detail: "5x+4" }], fq: [{ q: "x ve x²?", a: "Hayır." }, { q: "Tur?", a: "5." }] },
    "one-step-equations-balance": { cb: "Her iki tarafa ters işlem uygulayın.", hs: ["Teraziye bakın.", "x değerini bulun."], ex: [{ label: "x+4=11", detail: "x=7" }], fq: [{ q: "Kontrol?", a: "x'i yerine koyun." }, { q: "× tersi?", a: "÷." }] },
    "multi-step-equations-solver": { cb: "Önce +/− sonra ×/÷ çözülür.", hs: ["İpucu alabilirsiniz.", "x seçin."], ex: [{ label: "2x+5=17", detail: "x=6" }], fq: [{ q: "Parantez var mı?", a: "Evet." }, { q: "Tur?", a: "5." }] },
    "inequalities-number-line": { cb: "Açık daire (<, >); kapalı daire (≤, ≥).", hs: ["Daire ve yönü okuyun.", "Eşitsizliği seçin."], ex: [{ label: "2'de açık sağ", detail: "x > 2" }], fq: [{ q: "≥ dahil mi?", a: "Evet." }, { q: "Açık?", a: "Hariç." }] },
    "coordinate-plane-slope-finder": { cb: "(x, y) önce yatay sonra dikey; m = rise / run.", hs: ["Düzlemi okuyun.", "Koordinat veya eğim seçin."], ex: [{ label: "(0,1)-(2,5)", detail: "m = 2" }], fq: [{ q: "Önce x mi?", a: "Evet." }, { q: "Negatif eğim?", a: "Evet." }] },
  }
);

const ZH = makePack(
  { c: "数学概念", h: "玩法说明", e: "示例", f: "常见问题" },
  {
    "combining-like-terms": { cb: "只有字母与指数完全相同的项才能合并。", hs: ["归类同类项。", "选出化简结果。"], ex: [{ label: "3x+5+2x−1", detail: "5x+4" }], fq: [{ q: "x 与 x² 能合吗？", a: "不能。" }, { q: "几轮？", a: "5。" }] },
    "one-step-equations-balance": { cb: "等式两边同时做逆运算保持平衡。", hs: ["观察天平。", "求出 x。"], ex: [{ label: "x+4=11", detail: "x=7" }], fq: [{ q: "如何验算？", a: "代回 x。" }, { q: "乘的逆运算？", a: "除。" }] },
    "multi-step-equations-solver": { cb: "先去加减，再去乘除。", hs: ["可点提示。", "选出 x。"], ex: [{ label: "2x+5=17", detail: "x=6" }], fq: [{ q: "有括号吗？", a: "有。" }, { q: "几轮？", a: "5。" }] },
    "inequalities-number-line": { cb: "空心 (<, >)；实心 (≤, ≥)。", hs: ["看圆点与方向。", "选不等式。"], ex: [{ label: "2 处空心向右", detail: "x > 2" }], fq: [{ q: "≥ 包含边界吗？", a: "包含。" }, { q: "空心？", a: "不包含。" }] },
    "coordinate-plane-slope-finder": { cb: "(x, y) 先横后纵；斜率 m = rise / run。", hs: ["读网格。", "选坐标或斜率。"], ex: [{ label: "(0,1) 到 (2,5)", detail: "m = 2" }], fq: [{ q: "先读 x？", a: "是的。" }, { q: "有负斜率？", a: "有。" }] },
  }
);

const RU = makePack(
  { c: "Математическая идея", h: "Как играть", e: "Примеры", f: "Частые вопросы" },
  {
    "combining-like-terms": { cb: "Складываются только члены с одинаковой переменной и степенью.", hs: ["Сгруппируйте члены.", "Выберите ответ."], ex: [{ label: "3x+5+2x−1", detail: "5x+4" }], fq: [{ q: "x и x²?", a: "Нет." }, { q: "Раундов?", a: "5." }] },
    "one-step-equations-balance": { cb: "Применяйте обратное действие к обеим частям.", hs: ["Смотрите на весы.", "Найдите x."], ex: [{ label: "x+4=11", detail: "x=7" }], fq: [{ q: "Как проверить?", a: "Подставьте x." }, { q: "Обратное к ×?", a: "÷." }] },
    "multi-step-equations-solver": { cb: "Сначала уберите +/−, затем ×/÷.", hs: ["Используйте подсказку.", "Найдите x."], ex: [{ label: "2x+5=17", detail: "x=6" }], fq: [{ q: "Есть скобки?", a: "Да." }, { q: "Раундов?", a: "5." }] },
    "inequalities-number-line": { cb: "Открытая (<, >); закрытая (≤, ≥).", hs: ["Смотрите на точку и луч.", "Выберите неравенство."], ex: [{ label: "Открытая 2 вправо", detail: "x > 2" }], fq: [{ q: "4 входит в ≥?", a: "Да." }, { q: "Открытая?", a: "Нет." }] },
    "coordinate-plane-slope-finder": { cb: "(x, y) по горизонтали, затем вертикали; m = rise / run.", hs: ["Прочитайте сетку.", "Выберите точку или наклон."], ex: [{ label: "(0,1)–(2,5)", detail: "m = 2" }], fq: [{ q: "Сначала x?", a: "Да." }, { q: "Отрицательный наклон?", a: "Да." }] },
  }
);

const HI = makePack(
  { c: "गणित अवधारणा", h: "कैसे खेलें", e: "उदाहरण", f: "अक्सर पूछे जाने वाले प्रश्न" },
  {
    "combining-like-terms": { cb: "केवल समान चर व घात वाले पद जुड़ते हैं।", hs: ["समान पद छाँटें।", "सही रूप चुनें।"], ex: [{ label: "3x+5+2x−1", detail: "5x+4" }], fq: [{ q: "x और x²?", a: "नहीं।" }, { q: "राउंड?", a: "5।" }] },
    "one-step-equations-balance": { cb: "दोनों ओर उलटी क्रिया करें।", hs: ["तराजू देखें।", "x खोजें।"], ex: [{ label: "x+4=11", detail: "x=7" }], fq: [{ q: "जाँच कैसे करें?", a: "x का मान रखें।" }, { q: "× का उलटा?", a: "÷।" }] },
    "multi-step-equations-solver": { cb: "पहले +/− फिर ×/÷ हटाएँ।", hs: ["संकेत लें।", "x चुनें।"], ex: [{ label: "2x+5=17", detail: "x=6" }], fq: [{ q: "कोष्ठक हैं?", a: "हाँ।" }, { q: "राउंड?", a: "5।" }] },
    "inequalities-number-line": { cb: "खुला (<, >); बंद (≤, ≥)।", hs: ["वृत्त व दिशा देखें।", "असमानता चुनें।"], ex: [{ label: "2 पर खुला दाएँ", detail: "x > 2" }], fq: [{ q: "≥ में शामिल?", a: "हाँ।" }, { q: "खुला?", a: "नहीं।" }] },
    "coordinate-plane-slope-finder": { cb: "(x, y) पहले क्षैतिज फिर ऊर्ध्वाधर; m = rise / run।", hs: ["ग्रिड पढ़ें।", "बिंदु या ढाल चुनें।"], ex: [{ label: "(0,1) से (2,5)", detail: "m = 2" }], fq: [{ q: "पहले x?", a: "हाँ।" }, { q: "ऋणात्मक ढाल?", a: "हाँ।" }] },
  }
);

const JA = makePack(
  { c: "算数の考え方", h: "遊び方", e: "例", f: "よくある質問" },
  {
    "combining-like-terms": { cb: "同じ文字・同じ指数の項だけをまとめます。", hs: ["同類項を整理。", "正しい式を選択。"], ex: [{ label: "3x+5+2x−1", detail: "5x+4" }], fq: [{ q: "xとx²は？", a: "まとめられません。" }, { q: "問題数？", a: "5問。" }] },
    "one-step-equations-balance": { cb: "両辺に同じ逆演算をしてxを求めます。", hs: ["てんびんを見る。", "xを選ぶ。"], ex: [{ label: "x+4=11", detail: "x=7" }], fq: [{ q: "確かめ方は？", a: "xを代入。" }, { q: "×の逆は？", a: "÷。" }] },
    "multi-step-equations-solver": { cb: "先に+−、次に×÷をはずします。", hs: ["ヒントを活用。", "xを選ぶ。"], ex: [{ label: "2x+5=17", detail: "x=6" }], fq: [{ q: "かっこはある？", a: "はい。" }, { q: "問題数？", a: "5問。" }] },
    "inequalities-number-line": { cb: "白丸 (<, >)、黒丸 (≤, ≥)。", hs: ["丸と矢印を確認。", "不等式を選ぶ。"], ex: [{ label: "2で白丸右向き", detail: "x > 2" }], fq: [{ q: "≥はその数を含む？", a: "はい。" }, { q: "白丸は？", a: "含みません。" }] },
    "coordinate-plane-slope-finder": { cb: "(x, y)は横から縦、傾き m = rise / run。", hs: ["座標を読む。", "座標か傾きを選ぶ。"], ex: [{ label: "(0,1)→(2,5)", detail: "m = 2" }], fq: [{ q: "xが先？", a: "はい。" }, { q: "負の傾きは？", a: "右下がりです。" }] },
  }
);

const KO = makePack(
  { c: "수학 개념", h: "게임 방법", e: "예시", f: "자주 묻는 질문" },
  {
    "combining-like-terms": { cb: "같은 문자·같은 지수의 항끼리만 모읍니다.", hs: ["동류항 정리.", "올바른 식 선택."], ex: [{ label: "3x+5+2x−1", detail: "5x+4" }], fq: [{ q: "x와 x²는?", a: "합칠 수 없습니다." }, { q: "문제 수는?", a: "5문제." }] },
    "one-step-equations-balance": { cb: "양변에 같은 역연산을 해 x를 구합니다.", hs: ["저울을 확인.", "x 선택."], ex: [{ label: "x+4=11", detail: "x=7" }], fq: [{ q: "검산 방법은?", a: "x를 대입하세요." }, { q: "×의 역연산은?", a: "÷." }] },
    "multi-step-equations-solver": { cb: "먼저 +−, 다음 ×÷를 없앱니다.", hs: ["힌트 활용.", "x 선택."], ex: [{ label: "2x+5=17", detail: "x=6" }], fq: [{ q: "괄호도 나오나요?", a: "네." }, { q: "문제 수는?", a: "5문제." }] },
    "inequalities-number-line": { cb: "빈 점 (<, >), 색칠한 점 (≤, ≥).", hs: ["점과 화살표 확인.", "부등식 선택."], ex: [{ label: "2에서 빈 점 오른쪽", detail: "x > 2" }], fq: [{ q: "≥는 그 수를 포함?", a: "네." }, { q: "빈 점은?", a: "포함하지 않습니다." }] },
    "coordinate-plane-slope-finder": { cb: "(x, y)는 가로 후 세로, 기울기 m = rise / run.", hs: ["좌표 읽기.", "좌표 또는 기울기 선택."], ex: [{ label: "(0,1)→(2,5)", detail: "m = 2" }], fq: [{ q: "x가 먼저인가요?", a: "네." }, { q: "음수 기울기는?", a: "오른쪽 아래로 내려갑니다." }] },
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

export function getMathGameStage11Guide(slug: string, locale: LocaleCode): MathGameGuideContent | null {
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
