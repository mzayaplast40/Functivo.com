import { getItalianMathGameGuide } from "@/i18n/it-math-games-guide-helper";
import { getBengaliMathGameGuide } from "@/i18n/bn-math-games-guide-helper";
import { getIndonesianMathGameGuide } from "@/i18n/id-math-games-guide-helper";
import { getUrduMathGameGuide } from "@/i18n/ur-math-games-guide-helper";
import type { LocaleCode } from "@/i18n/translations";
import type { MathGameGuideContent } from "@/i18n/math-games-stage1-guides";

type GuidePack = Omit<MathGameGuideContent, "relatedCalcs" | "relatedGames">;

const RELATED: Record<string, { relatedCalcs: string[]; relatedGames: string[] }> = {
  "bar-graphs-line-plots-explorer": {
    relatedCalcs: ["statistics-normal", "standard-deviation-calc"],
    relatedGames: ["mean-median-mode-lab", "coordinate-plane-slope-finder", "decimals-grid-rounding", "ratios-proportions-balance"],
  },
  "mean-median-mode-lab": {
    relatedCalcs: ["statistics-normal", "standard-deviation-calc", "z-score-normal-probability"],
    relatedGames: ["bar-graphs-line-plots-explorer", "probability-spinner-dice", "order-of-operations-pemdas", "visual-equivalent-fractions"],
  },
  "probability-spinner-dice": {
    relatedCalcs: ["probability-odds-calculator", "permutations-combinations"],
    relatedGames: ["permutations-combinations-vault", "mean-median-mode-lab", "visual-equivalent-fractions", "ratios-proportions-balance"],
  },
  "permutations-combinations-vault": {
    relatedCalcs: ["permutations-combinations", "probability-odds-calculator"],
    relatedGames: ["probability-spinner-dice", "exponents-square-roots-tower", "order-of-operations-pemdas", "mean-median-mode-lab"],
  },
  "unit-circle-trigonometry-explorer": {
    relatedCalcs: ["scientific-functions", "pythagorean-triangle"],
    relatedGames: ["pythagorean-theorem-visual", "coordinate-plane-slope-finder", "parallel-lines-transversals", "ratios-proportions-balance"],
  },
};

function makePack(
  h: { c: string; h: string; e: string; f: string },
  data: Record<string, { cb: string; hs: string[]; ex: { label: string; detail: string }[]; fq: { q: string; a: string }[] }>
): Record<string, GuidePack> {
  const out: Record<string, GuidePack> = {};
  for (const [slug, d] of Object.entries(data)) {
    out[slug] = {
      conceptHeading: h.c,
      conceptBody: d.cb,
      howToHeading: h.h,
      howToSteps: d.hs,
      examplesHeading: h.e,
      examples: d.ex,
      faqHeading: h.f,
      faqs: d.fq,
    };
  }
  return out;
}

const EN: Record<string, GuidePack> = {
  "bar-graphs-line-plots-explorer": {
    conceptHeading: "Math Concept: Bar Graphs & Line Plots",
    conceptBody: "Bar graphs compare discrete categories using vertical bar heights against a labeled numerical axis. Overlaying a line plot connects each category's value so you can spot peaks, gaps, totals, and differences at a glance.",
    howToHeading: "How to Play",
    howToSteps: [
      "In Build rounds, tap the + and − controls under each bar until its height matches the target data table.",
      "In Read rounds, inspect the bars and trend line carefully to compute the sum, difference, maximum, or range.",
      "Complete 5 rounds on Easy, Medium, or Hard to earn up to 3 stars.",
      "Use Reset anytime to start fresh with new datasets.",
    ],
    examplesHeading: "Examples",
    examples: [
      { label: "Bar A = 3, Bar B = 7", detail: "Difference is 7 − 3 = 4, and combined total is 10." },
      { label: "Range of [2, 5, 8, 4]", detail: "Maximum (8) − Minimum (2) = 6." },
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      { q: "What is the difference between a bar graph and a line plot?", a: "Bars compare distinct categories visually; the connecting line emphasizes rising and falling trends across them." },
      { q: "Does Hard mode include scaled intervals?", a: "Yes! Hard mode asks multi-category totals, differences, and ranges using larger values." },
    ],
  },
  "mean-median-mode-lab": {
    conceptHeading: "Math Concept: Mean, Median & Mode",
    conceptBody: "The Mean is the arithmetic balance point (sum ÷ count). The Median is the exact middle value when data is sorted in order. The Mode is the value that appears most frequently.",
    howToHeading: "How to Play",
    howToSteps: [
      "Move the interactive data dots left or right on the number line using − and + buttons.",
      "Watch the live Mean fulcrum, Median highlight, and Mode counter update instantaneously.",
      "Adjust the dots until the requested statistic matches the round's target value (or solve the target readout).",
      "Finish 5 rounds to collect 3 stars.",
    ],
    examplesHeading: "Examples",
    examples: [
      { label: "Data: [2, 4, 4, 6, 9]", detail: "Mean = 25 ÷ 5 = 5, Median = 4, Mode = 4." },
      { label: "Data: [1, 3, 5, 7]", detail: "Mean = 4, Median = (3 + 5) ÷ 2 = 4." },
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      { q: "Which measure changes most with an outlier?", a: "The Mean shifts strongly toward extreme values, whereas the Median stays much more resistant." },
      { q: "Can a dataset have no mode?", a: "Yes — if every value occurs exactly once, there is no mode." },
    ],
  },
  "probability-spinner-dice": {
    conceptHeading: "Math Concept: Theoretical vs. Experimental Probability",
    conceptBody: "Theoretical probability equals favorable outcomes ÷ total equally likely outcomes, written as a simplified fraction, decimal, or percent. Running trials lets you compare experimental frequencies against theory.",
    howToHeading: "How to Play",
    howToSteps: [
      "Inspect the colored SVG spinner or dice probability scenario shown on screen.",
      "Click Spin Wheel or Roll Dice to run real random simulations and watch the empirical rate converge.",
      "Select the exact simplified theoretical probability from the 4 options.",
      "Score 5 accurate rounds to unlock 3 stars.",
    ],
    examplesHeading: "Examples",
    examples: [
      { label: "3 red slices out of 8 total", detail: "P(Red) = 3/8 (37.5%)." },
      { label: "Rolling an even number on a die", detail: "3 favorable faces (2, 4, 6) out of 6 → 3/6 = 1/2." },
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      { q: "Why doesn't a small sample always match the exact fraction?", a: "Randomness fluctuates in small trials; as trials grow large, results tend toward the theoretical probability." },
      { q: "Should probabilities be simplified?", a: "Yes! Fractions like 2/6 are written in lowest terms as 1/3." },
    ],
  },
  "permutations-combinations-vault": {
    conceptHeading: "Math Concept: Permutations (nPr) vs. Combinations (nCr)",
    conceptBody: "When order matters (PIN codes, race rankings, passwords), use Permutations: nPr = n! / (n − r)!. When order does NOT matter (teams, committees, toppings), use Combinations: nCr = n! / (r!(n − r)!).",
    howToHeading: "How to Play",
    howToSteps: [
      "Read whether order matters (gold badge nPr) or does not matter (blue badge nCr).",
      "Compute the exact number of distinct ways from n items choosing r.",
      "Pick the matching vault code to unlock the dial across 5 rounds.",
      "Earn 3 stars by cracking all 5 locks on the first attempt.",
    ],
    examplesHeading: "Examples",
    examples: [
      { label: "3-digit lock from 4 unique digits (nPr)", detail: "4P3 = 4 × 3 × 2 = 24 codes." },
      { label: "Choose 2 captains from 5 players (nCr)", detail: "5C2 = (5 × 4) ÷ 2 = 10 pairs." },
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      { q: "Why is nPr always ≥ nCr for the same n and r?", a: "Because permutations count every reordering separately, while combinations divide by r! to remove duplicate orders." },
      { q: "What is 0! (zero factorial)?", a: "By definition, 0! = 1." },
    ],
  },
  "unit-circle-trigonometry-explorer": {
    conceptHeading: "Math Concept: Unit Circle & Trigonometry",
    conceptBody: "On a circle of radius r = 1 centered at (0, 0), every point at angle θ has coordinates (cos θ, sin θ). The ratio tan θ = sin θ / cos θ gives the slope of the terminal ray.",
    howToHeading: "How to Play",
    howToSteps: [
      "Slide the angle or tap quick presets (0°, 30°, 45°, 60°, 90°, etc.) to watch the right triangle move live.",
      "Observe how the blue horizontal leg equals cos θ and the rose vertical leg equals sin θ.",
      "Select the exact trigonometric value requested for the target angle.",
      "Complete 5 rounds to earn 3 stars and finish Stage 12!",
    ],
    examplesHeading: "Examples",
    examples: [
      { label: "θ = 30°", detail: "cos 30° = √3/2 ≈ 0.866, sin 30° = 1/2 = 0.5." },
      { label: "θ = 45°", detail: "sin 45° = cos 45° = √2/2 ≈ 0.707, tan 45° = 1." },
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      { q: "Why is sin²θ + cos²θ always equal to 1?", a: "Because the right triangle inside the unit circle has legs cos θ and sin θ and hypotenuse 1 (Pythagorean theorem)." },
      { q: "Why is tan 90° undefined?", a: "At 90°, cos 90° = 0, and division by zero is undefined." },
    ],
  },
};

const AR: Record<string, GuidePack> = {
  "bar-graphs-line-plots-explorer": {
    conceptHeading: "المفهوم الرياضي: الأعمدة البيانية والمخطط الخطي",
    conceptBody: "تُقارن الأعمدة البيانية الفئات المختلفة عبر ارتفاع كل عمود مقابل المحور الرأسي، بينما يربط المخطط الخطي بين القمم لإظهار الاتجاه والفرق والمجموع بلمحة بصرية سريعة.",
    howToHeading: "طريقة اللعب",
    howToSteps: [
      "في جولات البناء: استخدم أزرار + و − لضبط ارتفاع كل عمود ليطابق الجدول.",
      "في جولات القراءة: افحص الرسم لحساب المجموع أو الفرق أو المدى.",
      "أكمل 5 جولات للحصول على 3 نجوم.",
      "استخدم زر Reset لإعادة التحدي ببيانات جديدة.",
    ],
    examplesHeading: "أمثلة",
    examples: [
      { label: "العمود A = 3 والعمود B = 7", detail: "الفرق = 4، والمجموع = 10." },
      { label: "المدى للبيانات [2, 5, 8, 4]", detail: "أكبر قيمة (8) − أصغر قيمة (2) = 6." },
    ],
    faqHeading: "الأسئلة الشائعة",
    faqs: [
      { q: "ما الفرق بين العمود البياني والخط البياني؟", a: "الأعمدة تقارن القيم المنفصلة، والخط يُبرز الارتفاع والانخفاض بينها." },
      { q: "هل توجد 3 مستويات صعوبة؟", a: "نعم: سهل، متوسط، وصعب بأسئلة مقارنة ومدى متعددة." },
    ],
  },
  "mean-median-mode-lab": {
    conceptHeading: "المفهوم الرياضي: المتوسط والوسيط والمنوال",
    conceptBody: "المتوسط الحسابي هو نقطة التوازن (مجموع القيم ÷ عددها)، الوسيط هو القيمة الوسطى بعد الترتيب، والمنوال هو القيمة الأكثر تكرارًا.",
    howToHeading: "طريقة اللعب",
    howToSteps: [
      "حرّك النقاط على خط الأعداد باستخدام + و −.",
      "راقب تغير المتوسط والوسيط والمنوال مباشرةً.",
      "طابق القيمة المطلوبة أو اختر الإجابة الصحيحة.",
      "أنهِ 5 جولات لجمع 3 نجوم.",
    ],
    examplesHeading: "أمثلة",
    examples: [
      { label: "[2, 4, 4, 6, 9]", detail: "المتوسط = 5، الوسيط = 4، المنوال = 4." },
      { label: "[1, 3, 5, 7]", detail: "المتوسط = 4، الوسيط = (3 + 5) ÷ 2 = 4." },
    ],
    faqHeading: "الأسئلة الشائعة",
    faqs: [
      { q: "أي مقياس يتأثر أكثر بالقيمة الشاذة؟", a: "المتوسط يتأثر بشدة، بينما يبقى الوسيط أكثر ثباتًا." },
      { q: "هل يمكن ألا يوجد منوال؟", a: "نعم، إذا لم تتكرر أي قيمة." },
    ],
  },
  "probability-spinner-dice": {
    conceptHeading: "المفهوم الرياضي: الاحتمال النظري والتجريبي",
    conceptBody: "الاحتمال النظري = عدد النواتج المواتية ÷ إجمالي النواتج الممكنة المتساوية في الفرص، ويُكتب في أبسط صورة كسرية.",
    howToHeading: "طريقة اللعب",
    howToSteps: [
      "تفحّص أجزاء عجلة الحظ الملونة أو تجربة النرد.",
      "اضغط تدوير العجلة أو رمي النرد لتشغيل محاكاة عشوائية فعلية.",
      "اختر الكسر الصحيح الممثل للاحتمال النظري.",
      "أكمل 5 جولات للحصول على 3 نجوم.",
    ],
    examplesHeading: "أمثلة",
    examples: [
      { label: "3 أجزاء حمراء من 8", detail: "P = 3/8 = 37.5%." },
      { label: "ظهور عدد زوجي عند رمي نرد", detail: "3 نواتج من 6 = 1/2." },
    ],
    faqHeading: "الأسئلة الشائعة",
    faqs: [
      { q: "لماذا قد يختلف التكرار التجريبي عن النظري؟", a: "لأن العشوائية تتذبذب في المحاولات القليلة، لكنها تقترب من القيمة النظرية بزيادة العدد." },
      { q: "هل يجب تبسيط الكسر؟", a: "نعم، مثل تبسيط 2/6 إلى 1/3." },
    ],
  },
  "permutations-combinations-vault": {
    conceptHeading: "المفهوم الرياضي: التباديل (nPr) والتوافيق (nCr)",
    conceptBody: "إذا كان الترتيب مهمًا (أرقام سرية أو مراكز سباق) نستخدم التباديل nPr = n!/(n−r)!، أما إذا كان الترتيب غير مهم (اختيار فريق) فنستخدم التوافيق nCr = n!/(r!(n−r)!).",
    howToHeading: "طريقة اللعب",
    howToSteps: [
      "تحقق من شارة المسألة: هل الترتيب مهم (nPr) أم غير مهم (nCr)؟",
      "احسب عدد الطرق الممكنة لاختيار r من أصل n.",
      "اختر رمز الفتح الصحيح للخزنة.",
      "افتح 5 خزنات متتالية لتحصد 3 نجوم.",
    ],
    examplesHeading: "أمثلة",
    examples: [
      { label: "رمز من 3 أرقام من بين 4 (nPr)", detail: "4 × 3 × 2 = 24 طريقة." },
      { label: "اختيار 2 من 5 طلاب (nCr)", detail: "(5 × 4) ÷ 2 = 10 مجموعات." },
    ],
    faqHeading: "الأسئلة الشائعة",
    faqs: [
      { q: "لماذا التباديل أكبر من التوافيق غالبًا؟", a: "لأن التباديل تحسب كل ترتيب مختلف بشكل مستقل." },
      { q: "ما قيمة !0؟", a: "رياضيًا !0 = 1." },
    ],
  },
  "unit-circle-trigonometry-explorer": {
    conceptHeading: "المفهوم الرياضي: دائرة الوحدة والنسب المثلثية",
    conceptBody: "في دائرة نصف قطرها 1 ومركزها (0, 0)، إحداثيات أي نقطة بزاوية θ هي (cos θ, sin θ)، وقيمة الظل tan θ = sin θ / cos θ.",
    howToHeading: "طريقة اللعب",
    howToSteps: [
      "حرّك شريط الزاوية أو اختر الزوايا الشهيرة (30°، 45°، 60°، 90°...).",
      "لاحظ تغيّر الضلع الأفقي (cos θ) والرأسي (sin θ) فورًا.",
      "اختر النسبة المثلثية الدقيقة المطلوبة.",
      "أكمل 5 جولات لإتمام المرحلة 12 والـ 60 لعبة كاملة!",
    ],
    examplesHeading: "أمثلة",
    examples: [
      { label: "θ = 30°", detail: "sin 30° = 1/2، و cos 30° = √3/2." },
      { label: "θ = 45°", detail: "sin 45° = cos 45° = √2/2، و tan 45° = 1." },
    ],
    faqHeading: "الأسئلة الشائعة",
    faqs: [
      { q: "لماذا sin²θ + cos²θ = 1 دائمًا؟", a: "تطبيق مباشر لنظرية فيثاغورس داخل دائرة نصف قطرها 1." },
      { q: "لماذا tan 90° غير معرّف؟", a: "لأن cos 90° = 0 ولا يمكن القسمة على صفر." },
    ],
  },
};

const ES = makePack(
  { c: "Concepto Matemático", h: "Cómo jugar", e: "Ejemplos", f: "Preguntas frecuentes" },
  {
    "bar-graphs-line-plots-explorer": { cb: "Las barras comparan categorías y la línea muestra tendencias.", hs: ["Ajusta o lee las barras.", "Responde 5 rondas."], ex: [{ label: "A=3, B=7", detail: "Diferencia 4, total 10" }], fq: [{ q: "¿Hay 3 niveles?", a: "Sí: fácil, medio y difícil." }, { q: "¿Qué es el rango?", a: "Máximo menos mínimo." }] },
    "mean-median-mode-lab": { cb: "Media: promedio; Mediana: centro ordenado; Moda: más frecuente.", hs: ["Mueve los puntos (+/−).", "Alcanza el objetivo en 5 rondas."], ex: [{ label: "[2,4,4,6,9]", detail: "Media 5, Mediana 4, Moda 4" }], fq: [{ q: "¿Qué cambia más con valores extremos?", a: "La media." }, { q: "¿Puede no haber moda?", a: "Sí." }] },
    "probability-spinner-dice": { cb: "P(E) = resultados favorables / resultados totales.", hs: ["Gira o lanza dados.", "Elige la fracción exacta."], ex: [{ label: "3/8 rojo", detail: "37.5%" }], fq: [{ q: "¿Se simplifican las fracciones?", a: "Sí." }, { q: "¿Hay simulación real?", a: "Sí." }] },
    "permutations-combinations-vault": { cb: "Si importa el orden: nPr. Si no importa: nCr.", hs: ["Identifica nPr o nCr.", "Abre 5 bóvedas."], ex: [{ label: "4P3", detail: "24" }, { label: "5C2", detail: "10" }], fq: [{ q: "¿Qué vale 0!?", a: "1." }, { q: "¿Rondas?", a: "5." }] },
    "unit-circle-trigonometry-explorer": { cb: "En el círculo unitario cada punto es (cos θ, sin θ).", hs: ["Mueve el ángulo.", "Elige el valor exacto."], ex: [{ label: "30°", detail: "sin=1/2, cos=√3/2" }], fq: [{ q: "¿sin²+cos²=?", a: "1." }, { q: "¿tan 90°?", a: "Indefinido." }] },
  }
);

const FR = makePack(
  { c: "Concept Mathématique", h: "Comment jouer", e: "Exemples", f: "Questions fréquentes" },
  {
    "bar-graphs-line-plots-explorer": { cb: "Les barres comparent les catégories; la courbe suit la tendance.", hs: ["Ajuste ou lis les barres.", "Termine 5 manches."], ex: [{ label: "A=3, B=7", detail: "Écart 4, total 10" }], fq: [{ q: "3 niveaux ?", a: "Oui." }, { q: "Étendue ?", a: "Max − Min." }] },
    "mean-median-mode-lab": { cb: "Moyenne = somme/effectif; Médiane = milieu; Mode = plus fréquent.", hs: ["Déplace les points (+/−).", "Atteins la cible."], ex: [{ label: "[2,4,4,6,9]", detail: "Moy 5, Méd 4, Mode 4" }], fq: [{ q: "Sensible aux extrêmes ?", a: "La moyenne." }, { q: "Sans mode ?", a: "Oui." }] },
    "probability-spinner-dice": { cb: "P(E) = cas favorables / cas possibles.", hs: ["Lance la roue ou les dés.", "Choisis la fraction."], ex: [{ label: "3/8", detail: "37,5 %" }], fq: [{ q: "Simplifier ?", a: "Oui." }, { q: "Simulation réelle ?", a: "Oui." }] },
    "permutations-combinations-vault": { cb: "Ordre important : nPr. Sans ordre : nCr.", hs: ["Choisis nPr ou nCr.", "Ouvre 5 coffres."], ex: [{ label: "4P3", detail: "24" }, { label: "5C2", detail: "10" }], fq: [{ q: "0! = ?", a: "1." }, { q: "Manches ?", a: "5." }] },
    "unit-circle-trigonometry-explorer": { cb: "Sur le cercle de rayon 1 : (cos θ, sin θ).", hs: ["Tourne l'angle.", "Trouve la valeur exacte."], ex: [{ label: "45°", detail: "sin=cos=√2/2" }], fq: [{ q: "sin²+cos²=?", a: "1." }, { q: "tan 90° ?", a: "Non défini." }] },
  }
);

const DE = makePack(
  { c: "Mathe-Konzept", h: "Spielanleitung", e: "Beispiele", f: "Häufige Fragen" },
  {
    "bar-graphs-line-plots-explorer": { cb: "Säulen vergleichen Kategorien, Linien zeigen Trends.", hs: ["Balken einstellen oder ablesen.", "5 Runden lösen."], ex: [{ label: "A=3, B=7", detail: "Differenz 4" }], fq: [{ q: "3 Stufen?", a: "Ja." }, { q: "Spannweite?", a: "Max − Min." }] },
    "mean-median-mode-lab": { cb: "Mittelwert, Median (Mitte) und Modus (häufigster Wert).", hs: ["Punkte verschieben.", "Zielwert treffen."], ex: [{ label: "[2,4,4,6,9]", detail: "Mittel 5, Median 4" }], fq: [{ q: "Empfindlich auf Ausreißer?", a: "Mittelwert." }, { q: "Kein Modus?", a: "Möglich." }] },
    "probability-spinner-dice": { cb: "P(E) = günstige / mögliche Ergebnisse.", hs: ["Drehen oder würfeln.", "Bruch wählen."], ex: [{ label: "3/8", detail: "37,5%" }], fq: [{ q: "Kürzen?", a: "Ja." }, { q: "Zufallssimulation?", a: "Ja." }] },
    "permutations-combinations-vault": { cb: "Mit Reihenfolge: nPr; ohne: nCr.", hs: ["nPr/nCr bestimmen.", "5 Tresore öffnen."], ex: [{ label: "4P3", detail: "24" }, { label: "5C2", detail: "10" }], fq: [{ q: "0!?", a: "1." }, { q: "Runden?", a: "5." }] },
    "unit-circle-trigonometry-explorer": { cb: "Am Einheitskreis liegt jeder Punkt bei (cos θ, sin θ).", hs: ["Winkel wählen.", "Exakten Wert klicken."], ex: [{ label: "30°", detail: "sin=1/2" }], fq: [{ q: "sin²+cos²=?", a: "1." }, { q: "tan 90°?", a: "Nicht definiert." }] },
  }
);

const PT = makePack(
  { c: "Conceito Matemático", h: "Como jogar", e: "Exemplos", f: "Perguntas frequentes" },
  {
    "bar-graphs-line-plots-explorer": { cb: "Barras comparam categorias e linhas mostram tendências.", hs: ["Ajuste ou leia as barras.", "Complete 5 rodadas."], ex: [{ label: "A=3, B=7", detail: "Diferença 4" }], fq: [{ q: "3 níveis?", a: "Sim." }, { q: "Amplitude?", a: "Máx − Mín." }] },
    "mean-median-mode-lab": { cb: "Média, Mediana (meio) e Moda (mais frequente).", hs: ["Mova os pontos (+/−).", "Acerte o alvo."], ex: [{ label: "[2,4,4,6,9]", detail: "Média 5, Mediana 4" }], fq: [{ q: "Mais sensível?", a: "A média." }, { q: "Sem moda?", a: "Possível." }] },
    "probability-spinner-dice": { cb: "P(E) = favoráveis / total de casos.", hs: ["Gire ou role dados.", "Escolha a fração."], ex: [{ label: "3/8", detail: "37,5%" }], fq: [{ q: "Simplificar?", a: "Sim." }, { q: "Simulação?", a: "Sim." }] },
    "permutations-combinations-vault": { cb: "Ordem importa: nPr; não importa: nCr.", hs: ["Calcule nPr ou nCr.", "Abra 5 cofres."], ex: [{ label: "4P3", detail: "24" }, { label: "5C2", detail: "10" }], fq: [{ q: "0!?", a: "1." }, { q: "Rodadas?", a: "5." }] },
    "unit-circle-trigonometry-explorer": { cb: "No círculo unitário cada ponto é (cos θ, sen θ).", hs: ["Gire o ângulo.", "Escolha a razão exata."], ex: [{ label: "45°", detail: "sen=cos=√2/2" }], fq: [{ q: "sen²+cos²=?", a: "1." }, { q: "tg 90°?", a: "Indefinida." }] },
  }
);

const TR = makePack(
  { c: "Matematik Kavramı", h: "Nasıl Oynanır", e: "Örnekler", f: "Sıkça Sorulan Sorular" },
  {
    "bar-graphs-line-plots-explorer": { cb: "Sütunlar kategorileri, çizgiler eğilimleri gösterir.", hs: ["Sütunları ayarla veya oku.", "5 tur tamamla."], ex: [{ label: "A=3, B=7", detail: "Fark 4" }], fq: [{ q: "3 seviye?", a: "Evet." }, { q: "Açıklık?", a: "En büyük − En küçük." }] },
    "mean-median-mode-lab": { cb: "Ortalama, Medyan (ortanca) ve Mod (en sık).", hs: ["Noktaları taşı.", "Hedefi yakala."], ex: [{ label: "[2,4,4,6,9]", detail: "Ort 5, Med 4" }], fq: [{ q: "Aykırı değerden etkilenen?", a: "Ortalama." }, { q: "Mod olmayabilir mi?", a: "Evet." }] },
    "probability-spinner-dice": { cb: "P(E) = istenen / tüm eşit olası durumlar.", hs: ["Çarkı çevir veya zar at.", "Kesri seç."], ex: [{ label: "3/8", detail: "%37,5" }], fq: [{ q: "Sadeleştirme?", a: "Evet." }, { q: "Simülasyon?", a: "Evet." }] },
    "permutations-combinations-vault": { cb: "Sıra önemliyse nPr, değilse nCr.", hs: ["nPr/nCr seç.", "5 kasayı aç."], ex: [{ label: "4P3", detail: "24" }, { label: "5C2", detail: "10" }], fq: [{ q: "0!?", a: "1." }, { q: "Tur sayısı?", a: "5." }] },
    "unit-circle-trigonometry-explorer": { cb: "Birim çemberde nokta (cos θ, sin θ) olur.", hs: ["Açıyı değiştir.", "Tam değeri seç."], ex: [{ label: "30°", detail: "sin=1/2" }], fq: [{ q: "sin²+cos²=?", a: "1." }, { q: "tan 90°?", a: "Tanımsız." }] },
  }
);

const ZH = makePack(
  { c: "数学概念", h: "玩法说明", e: "示例", f: "常见问题" },
  {
    "bar-graphs-line-plots-explorer": { cb: "条形图比较类别，折线图体现变化趋势。", hs: ["调整或读取柱高。", "完成5轮挑战。"], ex: [{ label: "A=3, B=7", detail: "差值 4，总计 10" }], fq: [{ q: "有3种难度吗？", a: "是的。" }, { q: "什么是极差？", a: "最大值减最小值。" }] },
    "mean-median-mode-lab": { cb: "平均数=总和/个数；中位数=中间值；众数=出现最多。", hs: ["移动数据点。", "匹配目标值。"], ex: [{ label: "[2,4,4,6,9]", detail: "均5 中4 众4" }], fq: [{ q: "受极端值影响最大？", a: "平均数。" }, { q: "可以无众数吗？", a: "可以。" }] },
    "probability-spinner-dice": { cb: "理论概率 = 有利结果 ÷ 总等可能结果。", hs: ["转动转盘或掷骰子。", "选择最简分数。"], ex: [{ label: "3/8", detail: "37.5%" }], fq: [{ q: "需要约分吗？", a: "需要。" }, { q: "支持随机模拟吗？", a: "支持。" }] },
    "permutations-combinations-vault": { cb: "有序用排列 nPr，无序用组合 nCr。", hs: ["判断类型并计算。", "解锁5道金库。"], ex: [{ label: "4P3", detail: "24" }, { label: "5C2", detail: "10" }], fq: [{ q: "0!是多少？", a: "1。" }, { q: "每局几轮？", a: "5轮。" }] },
    "unit-circle-trigonometry-explorer": { cb: "单位圆上的点坐标为 (cos θ, sin θ)。", hs: ["拖动角度。", "选择精确三角比。"], ex: [{ label: "45°", detail: "sin=cos=√2/2" }], fq: [{ q: "sin²+cos²=?", a: "1。" }, { q: "tan 90°?", a: "无定义。" }] },
  }
);

const RU = makePack(
  { c: "Математическая идея", h: "Как играть", e: "Примеры", f: "Частые вопросы" },
  {
    "bar-graphs-line-plots-explorer": { cb: "Столбцы сравнивают категории, линия показывает тренд.", hs: ["Настройте или прочитайте столбцы.", "Пройдите 5 раундов."], ex: [{ label: "A=3, B=7", detail: "Разность 4" }], fq: [{ q: "3 уровня?", a: "Да." }, { q: "Размах?", a: "Макс − Мин." }] },
    "mean-median-mode-lab": { cb: "Среднее, медиана (середина) и мода (частое значение).", hs: ["Двигайте точки.", "Достигните цели."], ex: [{ label: "[2,4,4,6,9]", detail: "Ср 5, Мед 4" }], fq: [{ q: "Чувствительнее к выбросам?", a: "Среднее." }, { q: "Без моды?", a: "Да." }] },
    "probability-spinner-dice": { cb: "P(E) = благоприятные / все исходы.", hs: ["Крутите колесо или бросайте кубики.", "Выберите дробь."], ex: [{ label: "3/8", detail: "37,5%" }], fq: [{ q: "Сокращать дробь?", a: "Да." }, { q: "Есть симуляция?", a: "Да." }] },
    "permutations-combinations-vault": { cb: "Порядок важен: nPr; не важен: nCr.", hs: ["Найдите число способов.", "Откройте 5 сейфов."], ex: [{ label: "4P3", detail: "24" }, { label: "5C2", detail: "10" }], fq: [{ q: "0!?", a: "1." }, { q: "Раундов?", a: "5." }] },
    "unit-circle-trigonometry-explorer": { cb: "На единичной окружности точка равна (cos θ, sin θ).", hs: ["Двигайте угол.", "Выберите точное значение."], ex: [{ label: "30°", detail: "sin=1/2" }], fq: [{ q: "sin²+cos²=?", a: "1." }, { q: "tan 90°?", a: "Не определён." }] },
  }
);

const HI = makePack(
  { c: "गणितीय अवधारणा", h: "कैसे खेलें", e: "उदाहरण", f: "अक्सर पूछे जाने वाले प्रश्न" },
  {
    "bar-graphs-line-plots-explorer": { cb: "स्तंभ श्रेणियों की तुलना करते हैं और रेखा रुझान दिखाती है।", hs: ["स्तंभ सेट करें या पढ़ें।", "5 राउंड पूरे करें।"], ex: [{ label: "A=3, B=7", detail: "अंतर 4" }], fq: [{ q: "3 स्तर?", a: "हाँ।" }, { q: "परिसर?", a: "अधिकतम − न्यूनतम।" }] },
    "mean-median-mode-lab": { cb: "माध्य, माध्यिका और बहुलक के बीच संबंध।", hs: ["बिंदु खिसकाएँ।", "लक्ष्य प्राप्त करें।"], ex: [{ label: "[2,4,4,6,9]", detail: "माध्य 5, माध्यिका 4" }], fq: [{ q: "चरम मान का प्रभाव?", a: "माध्य पर सबसे अधिक।" }, { q: "बहुलक न हो?", a: "संभव है।" }] },
    "probability-spinner-dice": { cb: "P(E) = अनुकूल परिणाम / कुल परिणाम।", hs: ["चक्र घुमाएँ या पासा फेंकें।", "सही भिन्न चुनें।"], ex: [{ label: "3/8", detail: "37.5%" }], fq: [{ q: "सरलीकरण?", a: "हाँ।" }, { q: "अनुकरण?", a: "हाँ।" }] },
    "permutations-combinations-vault": { cb: "क्रम जरूरी हो तो nPr, न हो तो nCr।", hs: ["मान निकालें।", "5 तिजोरियाँ खोलें।"], ex: [{ label: "4P3", detail: "24" }, { label: "5C2", detail: "10" }], fq: [{ q: "0!?", a: "1।" }, { q: "राउंड?", a: "5।" }] },
    "unit-circle-trigonometry-explorer": { cb: "इकाई वृत्त पर बिंदु (cos θ, sin θ) होता है।", hs: ["कोण घुमाएँ।", "सही मान चुनें।"], ex: [{ label: "30°", detail: "sin=1/2" }], fq: [{ q: "sin²+cos²=?", a: "1।" }, { q: "tan 90°?", a: "अपरिभाषित।" }] },
  }
);

const JA = makePack(
  { c: "算数の考え方", h: "遊び方", e: "例", f: "よくある質問" },
  {
    "bar-graphs-line-plots-explorer": { cb: "棒グラフは量の比較、折れ線は変化の流れを表します。", hs: ["棒の高さを合わせるか読み取る。", "5問クリアで達成。"], ex: [{ label: "A=3, B=7", detail: "差は4、合計は10" }], fq: [{ q: "3段階の難易度？", a: "はい。" }, { q: "範囲とは？", a: "最大値−最小値。" }] },
    "mean-median-mode-lab": { cb: "平均値・中央値・最頻値の特徴を体感できます。", hs: ["点を左右に動かす。", "目標値に合わせる。"], ex: [{ label: "[2,4,4,6,9]", detail: "平均5 中央4 最頻4" }], fq: [{ q: "外れ値の影響は？", a: "平均値が大きいです。" }, { q: "最頻値がないことも？", a: "あります。" }] },
    "probability-spinner-dice": { cb: "確率 = 当てはまる場合の数 ÷ すべての場合の数。", hs: ["ルーレットやサイコロを振る。", "既約分数を選ぶ。"], ex: [{ label: "3/8", detail: "37.5%" }], fq: [{ q: "約分しますか？", a: "はい。" }, { q: "実際の試行？", a: "はい。" }] },
    "permutations-combinations-vault": { cb: "順番が関係するなら nPr、関係ないなら nCr。", hs: ["違いを見分けて計算。", "5つの金庫を開ける。"], ex: [{ label: "4P3", detail: "24" }, { label: "5C2", detail: "10" }], fq: [{ q: "0! は？", a: "1です。" }, { q: "問題数？", a: "5問。" }] },
    "unit-circle-trigonometry-explorer": { cb: "単位円上の点は (cos θ, sin θ) で表されます。", hs: ["角度を動かす。", "正確な値を選ぶ。"], ex: [{ label: "45°", detail: "sin=cos=√2/2" }], fq: [{ q: "sin²+cos²=?", a: "1です。" }, { q: "tan 90°は？", a: "未定義です。" }] },
  }
);

const KO = makePack(
  { c: "수학 개념", h: "게임 방법", e: "예시", f: "자주 묻는 질문" },
  {
    "bar-graphs-line-plots-explorer": { cb: "막대그래프는 크기 비교, 꺾은선그래프는 변화를 보여줍니다.", hs: ["막대 높이를 맞추거나 읽으세요.", "5문제 완료."], ex: [{ label: "A=3, B=7", detail: "차이 4, 합계 10" }], fq: [{ q: "3단계 난이도인가요?", a: "네." }, { q: "범위란?", a: "최댓값 − 최솟값." }] },
    "mean-median-mode-lab": { cb: "평균·중앙값·최빈값의 특징을 직접 체험하세요.", hs: ["점을 좌우로 이동.", "목표값에 맞추세요."], ex: [{ label: "[2,4,4,6,9]", detail: "평균 5, 중앙값 4, 최빈값 4" }], fq: [{ q: "이상치 영향이 큰 값은?", a: "평균입니다." }, { q: "최빈값이 없을 수도?", a: "네." }] },
    "probability-spinner-dice": { cb: "확률 = 해당 경우의 수 ÷ 전체 경우의 수.", hs: ["돌림판/주사위 실행.", "기약분수 선택."], ex: [{ label: "3/8", detail: "37.5%" }], fq: [{ q: "약분하나요?", a: "네." }, { q: "실제 시뮬레이션?", a: "네." }] },
    "permutations-combinations-vault": { cb: "순서가 중요하면 nPr, 중요하지 않으면 nCr.", hs: ["차이를 구분해 계산.", "금고 5개 열기."], ex: [{ label: "4P3", detail: "24" }, { label: "5C2", detail: "10" }], fq: [{ q: "0!은?", a: "1입니다." }, { q: "문제 수는?", a: "5문제." }] },
    "unit-circle-trigonometry-explorer": { cb: "단위원 위의 점은 (cos θ, sin θ)입니다.", hs: ["각도를 이동.", "정확한 값 선택."], ex: [{ label: "45°", detail: "sin=cos=√2/2" }], fq: [{ q: "sin²+cos²=?", a: "1입니다." }, { q: "tan 90°는?", a: "정의되지 않습니다." }] },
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

export function getMathGameStage12Guide(slug: string, locale: LocaleCode): MathGameGuideContent | null {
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
