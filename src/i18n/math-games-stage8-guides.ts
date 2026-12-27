import { getItalianMathGameGuide } from "@/i18n/it-math-games-guide-helper";
import { getBengaliMathGameGuide } from "@/i18n/bn-math-games-guide-helper";
import { getIndonesianMathGameGuide } from "@/i18n/id-math-games-guide-helper";
import type { LocaleCode } from "@/i18n/translations";
import type { MathGameGuideContent } from "@/i18n/math-games-stage1-guides";

type GuidePack = Omit<MathGameGuideContent, "relatedCalcs" | "relatedGames">;

const RELATED: Record<string, { relatedCalcs: string[]; relatedGames: string[] }> = {
  "perimeter-area-grid-builder": {
    relatedCalcs: ["geometry-area-volume", "pool-volume"],
    relatedGames: ["triangle-circle-area-lab", "volume-packer-3d", "shape-monsters-2d", "symmetry-mirror-grid"],
  },
  "triangle-circle-area-lab": {
    relatedCalcs: ["geometry-area-volume", "pythagorean-triangle"],
    relatedGames: ["perimeter-area-grid-builder", "pythagorean-theorem-visual", "volume-packer-3d", "triangles-quadrilaterals-sorter"],
  },
  "volume-packer-3d": {
    relatedCalcs: ["geometry-area-volume", "cbm-container-volume"],
    relatedGames: ["solids-explorer-3d", "perimeter-area-grid-builder", "triangle-circle-area-lab", "arrays-repeated-addition"],
  },
  "pythagorean-theorem-visual": {
    relatedCalcs: ["pythagorean-triangle", "geometry-area-volume"],
    relatedGames: ["triangle-circle-area-lab", "triangles-quadrilaterals-sorter", "interactive-protractor-angles", "multiplication-arena"],
  },
  "parallel-lines-transversals": {
    relatedCalcs: ["geometry-area-volume", "pythagorean-triangle"],
    relatedGames: ["interactive-protractor-angles", "triangles-quadrilaterals-sorter", "symmetry-mirror-grid", "shape-monsters-2d"],
  },
};

const EN: Record<string, GuidePack> = {
  "perimeter-area-grid-builder": {
    conceptHeading: "Math Concept: Area vs. Perimeter",
    conceptBody: "Area counts the unit squares inside a shape (L × W for rectangles). Perimeter measures the total boundary length around the outside edges (adding every exposed side of every unit square).",
    howToHeading: "How to Play",
    howToSteps: [
      "Read the target Area (and Perimeter on Medium/Hard levels).",
      "Tap grid squares to build a connected shape.",
      "Watch both live Area and Perimeter badges update instantly.",
      "Press Check across 5 rounds to earn 3 stars.",
    ],
    examplesHeading: "Examples",
    examples: [
      { label: "3 × 4 Rectangle", detail: "Area = 12 squares, Perimeter = 2×(3+4) = 14 units." },
      { label: "2 × 2 Square", detail: "Area = 4 squares, Perimeter = 8 units." },
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      { q: "Can two shapes have the same area but different perimeters?", a: "Yes! A 1×6 strip has perimeter 14, while a 2×3 rectangle (same area 6) has perimeter 10." },
      { q: "Does the game require a rectangle?", a: "Any shape matching the exact live Area (and Perimeter when required) passes!" },
    ],
  },
  "triangle-circle-area-lab": {
    conceptHeading: "Math Concept: Triangle & Circle Area Formulas",
    conceptBody: "Triangle area equals half the base times the perpendicular height: A = ½ × b × h. Circle area uses radius squared times pi: A = π × r² (using π ≈ 3.14).",
    howToHeading: "How to Play",
    howToSteps: [
      "Inspect the labeled base/height or radius on the SVG diagram.",
      "Apply the formula shown beneath the shape.",
      "Select the matching area from the 4 options.",
      "Finish 5 rounds to earn 3 stars.",
    ],
    examplesHeading: "Examples",
    examples: [
      { label: "Triangle b=8, h=5 → A = 20", detail: "½ × 8 × 5 = 4 × 5 = 20 square units." },
      { label: "Circle r=2 → A ≈ 12.56", detail: "3.14 × 2² = 3.14 × 4 = 12.56 square units." },
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      { q: "Why is there a ½ in the triangle formula?", a: "Two identical triangles fit together to form a parallelogram of area b × h." },
      { q: "Which value of π does the lab use?", a: "Easy/Medium stick to clean triangles; Hard uses π = 3.14 for exact decimal checks." },
    ],
  },
  "volume-packer-3d": {
    conceptHeading: "Math Concept: Volume of Rectangular Prisms & Cylinders",
    conceptBody: "Volume measures 3D space inside a solid in cubic units (u³). For a rectangular prism, multiply Length × Width × Height. For a cylinder, multiply base circle area (πr²) by Height.",
    howToHeading: "How to Play",
    howToSteps: [
      "Read the L, W, and H dimensions (or r and h for cylinders) on the 3D diagram.",
      "Count how many unit cubes sit in one bottom layer and multiply by the number of layers.",
      "Pick the exact total volume from the 4 options.",
      "Complete 5 rounds to collect 3 stars.",
    ],
    examplesHeading: "Examples",
    examples: [
      { label: "3 × 2 × 4 Prism = 24 u³", detail: "Bottom layer holds 6 cubes; 4 layers give 6 × 4 = 24 cubes." },
      { label: "Cylinder r=2, h=5 ≈ 62.8 u³", detail: "Base ≈ 12.56, times height 5 equals 62.8 cubic units." },
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      { q: "What is the difference between area and volume?", a: "Area measures flat 2D surface (u²), while volume fills 3D space (u³)." },
      { q: "Does Hard mode include cylinders?", a: "Yes, Hard mode mixes both prisms and cylinders using π ≈ 3.14." },
    ],
  },
  "pythagorean-theorem-visual": {
    conceptHeading: "Math Concept: Pythagorean Theorem",
    conceptBody: "In any right triangle, the sum of the squares of the two legs equals the square of the hypotenuse: a² + b² = c². Taking the square root finds the missing side length directly.",
    howToHeading: "How to Play",
    howToSteps: [
      "Check which sides are given (legs a, b or hypotenuse c).",
      "Inspect the visual squares showing a², b², and c².",
      "Solve for the missing side marked with ?.",
      "Complete 5 right-triangle rounds to earn 3 stars.",
    ],
    examplesHeading: "Examples",
    examples: [
      { label: "3, 4, ? → c = 5", detail: "9 + 16 = 25, and √25 = 5." },
      { label: "6, 8, ? → c = 10", detail: "36 + 64 = 100, and √100 = 10." },
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      { q: "Which side is always c (the hypotenuse)?", a: "The longest side, directly opposite the 90° right-angle box." },
      { q: "Can this theorem find a missing leg too?", a: "Yes! Hard mode asks for legs using b = √(c² − a²)." },
    ],
  },
  "parallel-lines-transversals": {
    conceptHeading: "Math Concept: Parallel Lines Cut by a Transversal",
    conceptBody: "When a transversal crosses two parallel lines, corresponding and alternate interior angles are equal (=). Consecutive/supplementary angles along a straight line always add up to 180°.",
    howToHeading: "How to Play",
    howToSteps: [
      "Read the given angle measurement and rule hint (alternate, corresponding, or supplementary).",
      "Compare the shaded arc positions on the parallel-line diagram.",
      "Select the exact degree value of x from the 4 options.",
      "Complete 5 rounds accurately to earn 3 stars.",
    ],
    examplesHeading: "Examples",
    examples: [
      { label: "Alternate Interior: 65° → x = 65°", detail: "Matching inner corners on opposite sides of the transversal are congruent." },
      { label: "Supplementary: 115° → x = 65°", detail: "180° − 115° = 65° along a straight line." },
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      { q: "Do these rules work if the lines are NOT parallel?", a: "No, equal alternate and corresponding angles require the two lines to be parallel." },
      { q: "What is the sum of supplementary angles?", a: "Always exactly 180°." },
    ],
  },
};

const AR: Record<string, GuidePack> = {
  "perimeter-area-grid-builder": {
    conceptHeading: "المفهوم الرياضي: الفرق بين المحيط والمساحة",
    conceptBody: "تقيس المساحة عدد المربعات داخل الشكل، بينما يقيس المحيط طول الحدود الخارجية المحيطة به (مجموع جميع الحواف المكشوفة).",
    howToHeading: "طريقة اللعب",
    howToSteps: [
      "اقرأ قيمة المساحة المطلوبة (والمحيط أيضًا في المتوسط والصعب).",
      "اضغط على مربعات الشبكة لتكوين شكل متصل.",
      "تابع عدّاد المساحة والمحيط المباشر أثناء التلوين.",
      "اضغط تحقق وأكمل 5 جولات لكسب 3 نجوم.",
    ],
    examplesHeading: "أمثلة محلولة",
    examples: [
      { label: "مستطيل 3 × 4", detail: "المساحة = 12 وحدة مربعة، والمحيط = 2×(3+4) = 14." },
      { label: "مربع 2 × 2", detail: "المساحة = 4 وحدات مربعة، والمحيط = 8." },
    ],
    faqHeading: "الأسئلة الشائعة",
    faqs: [
      { q: "هل يمكن أن يتساوى شكلان في المساحة ويختلفا في المحيط؟", a: "نعم! شريط 1×6 مساحته 6 ومحيطه 14، بينما 2×3 مساحته 6 ومحيطه 10." },
      { q: "هل يُشترط أن يكون الشكل مستطيلًا؟", a: "لا، أي شكل يحقق المساحة (والمحيط المطلوب) يُقبل فورًا." },
    ],
  },
  "triangle-circle-area-lab": {
    conceptHeading: "المفهوم الرياضي: قانون مساحة المثلث والدائرة",
    conceptBody: "مساحة المثلث = نصف × القاعدة × الارتفاع (½ × b × h). ومساحة الدائرة = ط × مربع نصف القطر (π × r²) حيث π ≈ 3.14.",
    howToHeading: "طريقة اللعب",
    howToSteps: [
      "اقرأ أبعاد القاعدة والارتفاع أو نصف القطر على الرسم.",
      "طبّق القانون الموضّح أسفل الشكل.",
      "اختر المساحة الصحيحة من بين 4 خيارات.",
      "أكمل 5 جولات لتحصل على 3 نجوم.",
    ],
    examplesHeading: "أمثلة محلولة",
    examples: [
      { label: "مثلث b=8, h=5 ← 20", detail: "½ × 8 × 5 = 20 وحدة مربعة." },
      { label: "دائرة r=2 ← 12.56", detail: "3.14 × 4 = 12.56 وحدة مربعة." },
    ],
    faqHeading: "الأسئلة الشائعة",
    faqs: [
      { q: "لماذا نضرب في ½ في قانون المثلث؟", a: "لأن مثلثين متطابقين يكوّنان متوازي أضلاع مساحته القاعدة × الارتفاع." },
      { q: "متى تظهر الدائرة؟", a: "في المستوى الصعب لحساب π × r² باستخدام 3.14." },
    ],
  },
  "volume-packer-3d": {
    conceptHeading: "المفهوم الرياضي: حجم المنشور والأسطوانة",
    conceptBody: "يقيس الحجم الفراغ ثلاثي الأبعاد بالوحدات المكعبة (u³). حجم المنشور = الطول × العرض × الارتفاع، وحجم الأسطوانة = مساحة القاعدة (πr²) × الارتفاع.",
    howToHeading: "طريقة اللعب",
    howToSteps: [
      "اقرأ أبعاد الطول والعرض والارتفاع (أو نصف القطر والارتفاع للأسطوانة).",
      "اضرب عدد المكعبات في الطبقة الواحدة في عدد الطبقات.",
      "اختر الحجم الصحيح من الأزرار الأربعة.",
      "أنهِ 5 جولات للفوز بـ 3 نجوم.",
    ],
    examplesHeading: "أمثلة محلولة",
    examples: [
      { label: "منشور 3 × 2 × 4 = 24", detail: "الطبقة الواحدة بها 6 مكعبات × 4 طبقات = 24." },
      { label: "أسطوانة r=2, h=5 ≈ 62.8", detail: "12.56 × 5 = 62.8 وحدة مكعبة." },
    ],
    faqHeading: "الأسئلة الشائعة",
    faqs: [
      { q: "ما الفرق بين المساحة والحجم؟", a: "المساحة سطح ثنائي الأبعاد (u²) والحجم فراغ ثلاثي الأبعاد (u³)." },
      { q: "هل يتضمن المستوى الصعب الأسطوانة؟", a: "نعم، يمزج بين المنشور والأسطوانة." },
    ],
  },
  "pythagorean-theorem-visual": {
    conceptHeading: "المفهوم الرياضي: نظرية فيثاغورس",
    conceptBody: "في أي مثلث قائم الزاوية، مجموع مربعي ضلعي القائمة يساوي مربع الوتر: a² + b² = c². وبأخذ الجذر التربيعي نحصل على الضلع المجهول.",
    howToHeading: "طريقة اللعب",
    howToSteps: [
      "لاحظ الضلعين المعلومين والضلع المجهول (؟).",
      "تأمل المربعات الملونة التي تمثل المساحات a² وb² وc².",
      "احسب القيمة الصحيحة للضلع المجهول.",
      "أكمل 5 جولات لكسب 3 نجوم.",
    ],
    examplesHeading: "أمثلة محلولة",
    examples: [
      { label: "3، 4، ؟ ← 5", detail: "9 + 16 = 25 وجذرها التربيعي 5." },
      { label: "6، 8، ؟ ← 10", detail: "36 + 64 = 100 وجذرها التربيعي 10." },
    ],
    faqHeading: "الأسئلة الشائعة",
    faqs: [
      { q: "أي ضلع هو الوتر c؟", a: "هو أطول ضلع في المثلث القائم، ويقابل الزاوية القائمة 90° مباشرة." },
      { q: "هل يمكن إيجاد ضلع قائمة أيضًا؟", a: "نعم، في المستوى الصعب باستخدام c² − a²." },
    ],
  },
  "parallel-lines-transversals": {
    conceptHeading: "المفهوم الرياضي: المستقيمان المتوازيان والقاطع",
    conceptBody: "عندما يقطع مستقيم قاطع مستقيمين متوازيين تتساوى الزوايا المتبادلة داخليًا والمتناظرة، بينما تكوّن الزوايا المتجاورة على خط مستقيم مجموع 180°.",
    howToHeading: "طريقة اللعب",
    howToSteps: [
      "اقرأ قياس الزاوية المعطى ونوع العلاقة (متبادلة، متناظرة، متكاملة).",
      "قارن موقعي القوسين المظلّلين على الرسم.",
      "اختر قيمة الزاوية x الصحيحة.",
      "أكمل 5 جولات لتحقيق العلامة الكاملة.",
    ],
    examplesHeading: "أمثلة محلولة",
    examples: [
      { label: "متبادلتان: 65° ← x = 65°", detail: "الزاويتان المتبادلتان داخليًا متساويتان في القياس." },
      { label: "متكاملتان: 115° ← x = 65°", detail: "180° − 115° = 65°." },
    ],
    faqHeading: "الأسئلة الشائعة",
    faqs: [
      { q: "هل تتحقق هذه القواعد إذا لم يكن المستقيمان متوازيين؟", a: "لا، يجب أن يكون المستقيمان متوازيين تمامًا." },
      { q: "ما مجموع الزاويتين المتكاملتين؟", a: "180° دائمًا." },
    ],
  },
};

const COMPACT_PACKS: Partial<Record<LocaleCode, {
  howToHeading: string; examplesHeading: string; faqHeading: string; howToSteps: string[];
  faq1Q: string; faq1A: string; faq2Q: string; faq2A: string;
  games: Record<string, { conceptHeading: string; conceptBody: string; ex1L: string; ex1D: string; ex2L: string; ex2D: string }>;
}>> = {
  es: {
    howToHeading: "Cómo jugar", examplesHeading: "Ejemplos", faqHeading: "Preguntas frecuentes",
    howToSteps: ["Observa el objetivo o figura.", "Usa la cuadrícula o elige la respuesta.", "Verifica cada ronda.", "Completa 5 rondas para 3 estrellas."],
    faq1Q: "¿Funciona localmente?", faq1A: "Sí, 100% en el navegador.", faq2Q: "¿Hay 3 niveles?", faq2A: "Sí: Fácil, Medio y Difícil.",
    games: {
      "perimeter-area-grid-builder": { conceptHeading: "Área y Perímetro", conceptBody: "Área = cuadrados interiores; Perímetro = contorno exterior.", ex1L: "3×4", ex1D: "Área 12, Perímetro 14.", ex2L: "2×2", ex2D: "Área 4, Perímetro 8." },
      "triangle-circle-area-lab": { conceptHeading: "Área de triángulo y círculo", conceptBody: "Triángulo: ½bh. Círculo: πr² (π≈3.14).", ex1L: "b=8, h=5", ex1D: "A = 20.", ex2L: "r=2", ex2D: "A ≈ 12.56." },
      "volume-packer-3d": { conceptHeading: "Volumen 3D", conceptBody: "Prisma: L×W×H. Cilindro: πr²h.", ex1L: "3×2×4", ex1D: "V = 24 u³.", ex2L: "r=2, h=5", ex2D: "V ≈ 62.8 u³." },
      "pythagorean-theorem-visual": { conceptHeading: "Pitágoras", conceptBody: "a² + b² = c² en triángulos rectángulos.", ex1L: "3,4 → 5", ex1D: "9+16=25.", ex2L: "6,8 → 10", ex2D: "36+64=100." },
      "parallel-lines-transversals": { conceptHeading: "Paralelas y secante", conceptBody: "Alternos/correspondientes iguales; suplementarios suman 180°.", ex1L: "Alternos 65°", ex1D: "x = 65°.", ex2L: "Suplementarios 115°", ex2D: "x = 65°." },
    },
  },
  fr: {
    howToHeading: "Comment jouer", examplesHeading: "Exemples", faqHeading: "Questions fréquentes",
    howToSteps: ["Lis la consigne.", "Construis ou sélectionne la bonne réponse.", "Vérifie.", "Termine 5 manches."],
    faq1Q: "100 % local ?", faq1A: "Oui, dans ton navigateur.", faq2Q: "3 niveaux ?", faq2A: "Oui : Facile, Moyen, Difficile.",
    games: {
      "perimeter-area-grid-builder": { conceptHeading: "Aire & Périmètre", conceptBody: "Aire = carrés intérieurs ; Périmètre = contour.", ex1L: "3×4", ex1D: "Aire 12, Périmètre 14.", ex2L: "2×2", ex2D: "Aire 4, Périmètre 8." },
      "triangle-circle-area-lab": { conceptHeading: "Triangle et disque", conceptBody: "Triangle : ½bh. Disque : πr².", ex1L: "b=8, h=5", ex1D: "A = 20.", ex2L: "r=2", ex2D: "A ≈ 12.56." },
      "volume-packer-3d": { conceptHeading: "Volume 3D", conceptBody: "Prisme : L×l×h. Cylindre : πr²h.", ex1L: "3×2×4", ex1D: "V = 24 u³.", ex2L: "r=2, h=5", ex2D: "V ≈ 62.8 u³." },
      "pythagorean-theorem-visual": { conceptHeading: "Pythagore", conceptBody: "a² + b² = c².", ex1L: "3,4 → 5", ex1D: "9+16=25.", ex2L: "6,8 → 10", ex2D: "36+64=100." },
      "parallel-lines-transversals": { conceptHeading: "Parallèles", conceptBody: "Alternes égaux ; supplémentaires = 180°.", ex1L: "Alternes 65°", ex1D: "x = 65°.", ex2L: "Suppl. 115°", ex2D: "x = 65°." },
    },
  },
  de: {
    howToHeading: "Spielanleitung", examplesHeading: "Beispiele", faqHeading: "Häufige Fragen",
    howToSteps: ["Aufgabe lesen.", "Gitter bemalen oder Wert wählen.", "Prüfen.", "5 Runden spielen."],
    faq1Q: "Lokal?", faq1A: "Ja, direkt im Browser.", faq2Q: "3 Stufen?", faq2A: "Ja: Leicht, Mittel, Schwer.",
    games: {
      "perimeter-area-grid-builder": { conceptHeading: "Fläche & Umfang", conceptBody: "Fläche = Kästchen innen, Umfang = Rand.", ex1L: "3×4", ex1D: "A=12, U=14.", ex2L: "2×2", ex2D: "A=4, U=8." },
      "triangle-circle-area-lab": { conceptHeading: "Dreieck & Kreis", conceptBody: "Dreieck: ½bh, Kreis: πr².", ex1L: "b=8, h=5", ex1D: "A=20.", ex2L: "r=2", ex2D: "A≈12.56." },
      "volume-packer-3d": { conceptHeading: "3D-Volumen", conceptBody: "Quader: L×B×H, Zylinder: πr²h.", ex1L: "3×2×4", ex1D: "V=24 u³.", ex2L: "r=2, h=5", ex2D: "V≈62.8 u³." },
      "pythagorean-theorem-visual": { conceptHeading: "Pythagoras", conceptBody: "a² + b² = c².", ex1L: "3,4 → 5", ex1D: "9+16=25.", ex2L: "6,8 → 10", ex2D: "36+64=100." },
      "parallel-lines-transversals": { conceptHeading: "Parallelen", conceptBody: "Wechselwinkel gleich; Nebenwinkel 180°.", ex1L: "Wechsel 65°", ex1D: "x=65°.", ex2L: "Neben 115°", ex2D: "x=65°." },
    },
  },
  pt: {
    howToHeading: "Como jogar", examplesHeading: "Exemplos", faqHeading: "Perguntas frequentes",
    howToSteps: ["Leia a meta.", "Construa ou selecione.", "Verifique.", "5 rodadas para 3 estrelas."],
    faq1Q: "Local?", faq1A: "Sim, no navegador.", faq2Q: "3 níveis?", faq2A: "Sim: Fácil, Médio e Difícil.",
    games: {
      "perimeter-area-grid-builder": { conceptHeading: "Área e Perímetro", conceptBody: "Área = interior; Perímetro = borda.", ex1L: "3×4", ex1D: "A=12, P=14.", ex2L: "2×2", ex2D: "A=4, P=8." },
      "triangle-circle-area-lab": { conceptHeading: "Triângulo e Círculo", conceptBody: "Triângulo: ½bh. Círculo: πr².", ex1L: "b=8, h=5", ex1D: "A=20.", ex2L: "r=2", ex2D: "A≈12.56." },
      "volume-packer-3d": { conceptHeading: "Volume 3D", conceptBody: "Prisma: C×L×A. Cilindro: πr²h.", ex1L: "3×2×4", ex1D: "V=24 u³.", ex2L: "r=2, h=5", ex2D: "V≈62.8 u³." },
      "pythagorean-theorem-visual": { conceptHeading: "Pitágoras", conceptBody: "a² + b² = c².", ex1L: "3,4 → 5", ex1D: "9+16=25.", ex2L: "6,8 → 10", ex2D: "36+64=100." },
      "parallel-lines-transversals": { conceptHeading: "Paralelas", conceptBody: "Alternos iguais; suplementares 180°.", ex1L: "Alternos 65°", ex1D: "x=65°.", ex2L: "Supl. 115°", ex2D: "x=65°." },
    },
  },
  "pt-pt": {
    howToHeading: "Como jogar", examplesHeading: "Exemplos", faqHeading: "Perguntas frequentes",
    howToSteps: ["Lê o objetivo.", "Constrói ou escolhe.", "Verifica.", "Completa 5 rondas."],
    faq1Q: "Local?", faq1A: "Sim, no navegador.", faq2Q: "3 níveis?", faq2A: "Sim: Fácil, Médio e Difícil.",
    games: {
      "perimeter-area-grid-builder": { conceptHeading: "Área e Perímetro", conceptBody: "Área = interior; Perímetro = contorno.", ex1L: "3×4", ex1D: "A=12, P=14.", ex2L: "2×2", ex2D: "A=4, P=8." },
      "triangle-circle-area-lab": { conceptHeading: "Triângulo e Círculo", conceptBody: "Triângulo: ½bh. Círculo: πr².", ex1L: "b=8, h=5", ex1D: "A=20.", ex2L: "r=2", ex2D: "A≈12.56." },
      "volume-packer-3d": { conceptHeading: "Volume 3D", conceptBody: "Prisma: C×L×A. Cilindro: πr²h.", ex1L: "3×2×4", ex1D: "V=24 u³.", ex2L: "r=2, h=5", ex2D: "V≈62.8 u³." },
      "pythagorean-theorem-visual": { conceptHeading: "Pitágoras", conceptBody: "a² + b² = c².", ex1L: "3,4 → 5", ex1D: "9+16=25.", ex2L: "6,8 → 10", ex2D: "36+64=100." },
      "parallel-lines-transversals": { conceptHeading: "Paralelas", conceptBody: "Alternos iguais; suplementares 180°.", ex1L: "Alternos 65°", ex1D: "x=65°.", ex2L: "Supl. 115°", ex2D: "x=65°." },
    },
  },
  tr: {
    howToHeading: "Nasıl oynanır?", examplesHeading: "Örnekler", faqHeading: "SSS",
    howToSteps: ["Hedefi okuyun.", "Izgarayı boyayın veya seçin.", "Kontrol edin.", "5 turu bitirin."],
    faq1Q: "Yerel mi?", faq1A: "Evet, tarayıcıda.", faq2Q: "3 seviye?", faq2A: "Evet: Kolay, Orta, Zor.",
    games: {
      "perimeter-area-grid-builder": { conceptHeading: "Alan ve Çevre", conceptBody: "Alan iç kareler, çevre dış sınırdır.", ex1L: "3×4", ex1D: "A=12, Ç=14.", ex2L: "2×2", ex2D: "A=4, Ç=8." },
      "triangle-circle-area-lab": { conceptHeading: "Üçgen & Daire", conceptBody: "Üçgen: ½bh, Daire: πr².", ex1L: "b=8, h=5", ex1D: "A=20.", ex2L: "r=2", ex2D: "A≈12.56." },
      "volume-packer-3d": { conceptHeading: "3B Hacim", conceptBody: "Prizma: U×G×Y, Silindir: πr²h.", ex1L: "3×2×4", ex1D: "V=24 u³.", ex2L: "r=2, h=5", ex2D: "V≈62.8 u³." },
      "pythagorean-theorem-visual": { conceptHeading: "Pisagor", conceptBody: "a² + b² = c².", ex1L: "3,4 → 5", ex1D: "9+16=25.", ex2L: "6,8 → 10", ex2D: "36+64=100." },
      "parallel-lines-transversals": { conceptHeading: "Paralel Doğrular", conceptBody: "İç ters eşit, bütünler 180°.", ex1L: "İç ters 65°", ex1D: "x=65°.", ex2L: "Bütünler 115°", ex2D: "x=65°." },
    },
  },
  zh: {
    howToHeading: "玩法说明", examplesHeading: "示例", faqHeading: "常见问题",
    howToSteps: ["查看题目目标。", "涂色或选择答案。", "检查结果。", "完成 5 轮。"],
    faq1Q: "本地运行？", faq1A: "是的。", faq2Q: "3 个难度？", faq2A: "是的：简单、中等、困难。",
    games: {
      "perimeter-area-grid-builder": { conceptHeading: "面积与周长", conceptBody: "面积算内格，周长算外边。", ex1L: "3×4", ex1D: "面积12，周长14。", ex2L: "2×2", ex2D: "面积4，周长8。" },
      "triangle-circle-area-lab": { conceptHeading: "三角形与圆", conceptBody: "三角形 ½bh，圆 πr²。", ex1L: "b=8, h=5", ex1D: "A=20。", ex2L: "r=2", ex2D: "A≈12.56。" },
      "volume-packer-3d": { conceptHeading: "立体体积", conceptBody: "棱柱 L×W×H，圆柱 πr²h。", ex1L: "3×2×4", ex1D: "V=24 u³。", ex2L: "r=2, h=5", ex2D: "V≈62.8 u³。" },
      "pythagorean-theorem-visual": { conceptHeading: "勾股定理", conceptBody: "a² + b² = c²。", ex1L: "3,4 → 5", ex1D: "9+16=25。", ex2L: "6,8 → 10", ex2D: "36+64=100。" },
      "parallel-lines-transversals": { conceptHeading: "平行线角", conceptBody: "内错/同位相等，互补 180°。", ex1L: "内错 65°", ex1D: "x=65°。", ex2L: "互补 115°", ex2D: "x=65°。" },
    },
  },
  ru: {
    howToHeading: "Как играть", examplesHeading: "Примеры", faqHeading: "Вопросы",
    howToSteps: ["Прочитайте цель.", "Закрасьте или выберите ответ.", "Проверьте.", "Пройдите 5 раундов."],
    faq1Q: "Локально?", faq1A: "Да, в браузере.", faq2Q: "3 уровня?", faq2A: "Да.",
    games: {
      "perimeter-area-grid-builder": { conceptHeading: "Площадь и периметр", conceptBody: "Площадь внутри, периметр снаружи.", ex1L: "3×4", ex1D: "A=12, P=14.", ex2L: "2×2", ex2D: "A=4, P=8." },
      "triangle-circle-area-lab": { conceptHeading: "Треугольник и круг", conceptBody: "½bh и πr².", ex1L: "b=8, h=5", ex1D: "A=20.", ex2L: "r=2", ex2D: "A≈12.56." },
      "volume-packer-3d": { conceptHeading: "Объём 3D", conceptBody: "Призма L×W×H, цилиндр πr²h.", ex1L: "3×2×4", ex1D: "V=24 u³.", ex2L: "r=2, h=5", ex2D: "V≈62.8 u³." },
      "pythagorean-theorem-visual": { conceptHeading: "Пифагор", conceptBody: "a² + b² = c².", ex1L: "3,4 → 5", ex1D: "9+16=25.", ex2L: "6,8 → 10", ex2D: "36+64=100." },
      "parallel-lines-transversals": { conceptHeading: "Параллельные", conceptBody: "Накрест равны, смежные 180°.", ex1L: "Накрест 65°", ex1D: "x=65°.", ex2L: "Смежн. 115°", ex2D: "x=65°." },
    },
  },
  hi: {
    howToHeading: "कैसे खेलें", examplesHeading: "उदाहरण", faqHeading: "प्रश्न",
    howToSteps: ["लक्ष्य पढ़ें।", "वर्ग रंगें या विकल्प चुनें।", "जाँचें।", "5 राउंड खेलें।"],
    faq1Q: "लोकल?", faq1A: "हाँ।", faq2Q: "3 स्तर?", faq2A: "हाँ।",
    games: {
      "perimeter-area-grid-builder": { conceptHeading: "क्षेत्रफल व परिमाप", conceptBody: "भीतर क्षेत्रफल, बाहर परिमाप।", ex1L: "3×4", ex1D: "A=12, P=14।", ex2L: "2×2", ex2D: "A=4, P=8।" },
      "triangle-circle-area-lab": { conceptHeading: "त्रिभुज व वृत्त", conceptBody: "½bh और πr²।", ex1L: "b=8, h=5", ex1D: "A=20।", ex2L: "r=2", ex2D: "A≈12.56।" },
      "volume-packer-3d": { conceptHeading: "3D आयतन", conceptBody: "L×W×H और πr²h।", ex1L: "3×2×4", ex1D: "V=24 u³।", ex2L: "r=2, h=5", ex2D: "V≈62.8 u³।" },
      "pythagorean-theorem-visual": { conceptHeading: "पाइथागोरस", conceptBody: "a² + b² = c²।", ex1L: "3,4 → 5", ex1D: "9+16=25।", ex2L: "6,8 → 10", ex2D: "36+64=100।" },
      "parallel-lines-transversals": { conceptHeading: "समांतर कोण", conceptBody: "एकांतर बराबर, संपूरक 180°।", ex1L: "एकांतर 65°", ex1D: "x=65°।", ex2L: "संपूरक 115°", ex2D: "x=65°।" },
    },
  },
  ja: {
    howToHeading: "遊び方", examplesHeading: "例題", faqHeading: "よくある質問",
    howToSteps: ["目標を読みます。", "塗るか選択します。", "確認します。", "5問クリアしましょう。"],
    faq1Q: "ローカル動作？", faq1A: "はい。", faq2Q: "3段階？", faq2A: "はい。",
    games: {
      "perimeter-area-grid-builder": { conceptHeading: "面積と周囲", conceptBody: "内側が面積、外側が周囲。", ex1L: "3×4", ex1D: "A=12, P=14。", ex2L: "2×2", ex2D: "A=4, P=8。" },
      "triangle-circle-area-lab": { conceptHeading: "三角形と円", conceptBody: "½bh と πr²。", ex1L: "b=8, h=5", ex1D: "A=20。", ex2L: "r=2", ex2D: "A≈12.56。" },
      "volume-packer-3d": { conceptHeading: "3D体積", conceptBody: "L×W×H と πr²h。", ex1L: "3×2×4", ex1D: "V=24 u³。", ex2L: "r=2, h=5", ex2D: "V≈62.8 u³。" },
      "pythagorean-theorem-visual": { conceptHeading: "三平方の定理", conceptBody: "a² + b² = c²。", ex1L: "3,4 → 5", ex1D: "9+16=25。", ex2L: "6,8 → 10", ex2D: "36+64=100。" },
      "parallel-lines-transversals": { conceptHeading: "平行線と角", conceptBody: "錯角は等しく、補角は180°。", ex1L: "錯角 65°", ex1D: "x=65°。", ex2L: "補角 115°", ex2D: "x=65°。" },
    },
  },
  ko: {
    howToHeading: "게임 방법", examplesHeading: "예제", faqHeading: "자주 묻는 질문",
    howToSteps: ["목표를 읽으세요.", "칠하거나 선택하세요.", "확인 버튼을 누르세요.", "5문제를 완료하세요."],
    faq1Q: "로컬 동작인가요?", faq1A: "네.", faq2Q: "3단계인가요?", faq2A: "네.",
    games: {
      "perimeter-area-grid-builder": { conceptHeading: "넓이와 둘레", conceptBody: "안쪽 칸이 넓이, 바깥 테두리가 둘레.", ex1L: "3×4", ex1D: "A=12, P=14.", ex2L: "2×2", ex2D: "A=4, P=8." },
      "triangle-circle-area-lab": { conceptHeading: "삼각형과 원", conceptBody: "½bh와 πr².", ex1L: "b=8, h=5", ex1D: "A=20.", ex2L: "r=2", ex2D: "A≈12.56." },
      "volume-packer-3d": { conceptHeading: "3D 부피", conceptBody: "L×W×H와 πr²h.", ex1L: "3×2×4", ex1D: "V=24 u³.", ex2L: "r=2, h=5", ex2D: "V≈62.8 u³." },
      "pythagorean-theorem-visual": { conceptHeading: "피타고라스 정리", conceptBody: "a² + b² = c².", ex1L: "3,4 → 5", ex1D: "9+16=25.", ex2L: "6,8 → 10", ex2D: "36+64=100." },
      "parallel-lines-transversals": { conceptHeading: "평행선과 각", conceptBody: "엇각은 같고 보각 합은 180°.", ex1L: "엇각 65°", ex1D: "x=65°.", ex2L: "보각 115°", ex2D: "x=65°." },
    },
  },
};

export function getMathGameStage8Guide(slug: string, locale: LocaleCode): MathGameGuideContent | null {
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
