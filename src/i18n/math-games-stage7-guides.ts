import { getItalianMathGameGuide } from "@/i18n/it-math-games-guide-helper";
import { getBengaliMathGameGuide } from "@/i18n/bn-math-games-guide-helper";
import { getIndonesianMathGameGuide } from "@/i18n/id-math-games-guide-helper";
import type { LocaleCode } from "@/i18n/translations";
import type { MathGameGuideContent } from "@/i18n/math-games-stage1-guides";

type GuidePack = Omit<MathGameGuideContent, "relatedCalcs" | "relatedGames">;

const RELATED: Record<string, { relatedCalcs: string[]; relatedGames: string[] }> = {
  "shape-monsters-2d": {
    relatedCalcs: ["geometry-area-volume", "pythagorean-triangle"],
    relatedGames: ["triangles-quadrilaterals-sorter", "solids-explorer-3d", "symmetry-mirror-grid", "repeating-patterns-builder"],
  },
  "solids-explorer-3d": {
    relatedCalcs: ["geometry-area-volume", "cbm-container-volume"],
    relatedGames: ["shape-monsters-2d", "triangles-quadrilaterals-sorter", "symmetry-mirror-grid", "place-value-hundreds-thousands"],
  },
  "interactive-protractor-angles": {
    relatedCalcs: ["pythagorean-triangle", "geometry-area-volume"],
    relatedGames: ["triangles-quadrilaterals-sorter", "shape-monsters-2d", "rounding-roller-10-100", "number-crocodile-compare"],
  },
  "symmetry-mirror-grid": {
    relatedCalcs: ["geometry-area-volume", "aspect-ratio"],
    relatedGames: ["shape-monsters-2d", "solids-explorer-3d", "repeating-patterns-builder", "decimals-grid-rounding"],
  },
  "triangles-quadrilaterals-sorter": {
    relatedCalcs: ["pythagorean-triangle", "geometry-area-volume"],
    relatedGames: ["shape-monsters-2d", "interactive-protractor-angles", "solids-explorer-3d", "even-odd-sorter"],
  },
};

const EN: Record<string, GuidePack> = {
  "shape-monsters-2d": {
    conceptHeading: "Math Concept: 2D Shapes & Polygon Sides",
    conceptBody: "Every flat polygon is named by its number of straight sides and vertices: 3 sides form a triangle, 4 sides form a quadrilateral (square/rectangle), 5 a pentagon, 6 a hexagon, 7 a heptagon, and 8 an octagon.",
    howToHeading: "How to Play",
    howToSteps: [
      "Read the target number of sides or shape name shown at the top.",
      "Count the straight edges on each friendly shape monster.",
      "Tap the matching monster to feed it.",
      "Clear 5 rounds to earn up to 3 stars.",
    ],
    examplesHeading: "Examples",
    examples: [
      { label: "Pentagon = 5 sides", detail: "Think of a house outline: 5 straight edges meeting at 5 corners." },
      { label: "Hexagon = 6 sides", detail: "Honeycomb cells form perfect 6-sided hexagons." },
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      { q: "How many sides does a circle have?", a: "A circle is a curved closed shape with 0 straight sides and 0 corners." },
      { q: "What changes across difficulty levels?", a: "Easy covers triangles/squares/circles, Medium adds pentagons & hexagons, and Hard introduces heptagons & octagons." },
    ],
  },
  "solids-explorer-3d": {
    conceptHeading: "Math Concept: 3D Solids & Unfolded Nets",
    conceptBody: "A net is a flat 2D pattern that folds cleanly into a 3D solid. Six connected squares fold into a cube, two circles plus a rectangle form a cylinder, a circle plus a sector form a cone, and a square with four triangles forms a pyramid.",
    howToHeading: "How to Play",
    howToSteps: [
      "Inspect the flat unfolded net drawn inside the explorer canvas.",
      "Count its flat faces (squares, triangles, or circles).",
      "Select the matching 3D solid from the 4 buttons below.",
      "Complete 5 rounds to unlock 3 stars.",
    ],
    examplesHeading: "Examples",
    examples: [
      { label: "6 Squares → Cube", detail: "Every face of a cube is an identical square." },
      { label: "2 Circles + 1 Rectangle → Cylinder", detail: "Rolling the rectangle wraps between the top and bottom circles." },
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      { q: "Can one 3D solid have more than one valid net?", a: "Yes! A cube actually has 11 distinct flat nets that all fold cleanly." },
      { q: "What makes a cone net special?", a: "It combines one circular base with a curved fan-shaped sector." },
    ],
  },
  "interactive-protractor-angles": {
    conceptHeading: "Math Concept: Measuring Angles with a Protractor",
    conceptBody: "Angles measure turn in degrees (°). Acute angles are smaller than 90°, a right angle is exactly 90°, obtuse angles are between 90° and 180°, and a straight angle measures 180°.",
    howToHeading: "How to Play",
    howToSteps: [
      "Read the target angle degree shown above the protractor.",
      "Use the slider or fine step buttons (−5° / +5°) to rotate the glowing ray.",
      "Watch the live classification badge switch between acute, right, and obtuse.",
      "Press Check across 5 rounds to earn 3 stars.",
    ],
    examplesHeading: "Examples",
    examples: [
      { label: "45° = Acute", detail: "Exactly half of a right angle corner." },
      { label: "135° = Obtuse", detail: "A right angle (90°) plus another 45° open turn." },
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      { q: "Where should the protractor center always sit?", a: "Place the midpoint right on the vertex where the two rays meet." },
      { q: "What tolerance counts as accurate?", a: "Snap steps match exact degree targets so you build crisp visual intuition." },
    ],
  },
  "symmetry-mirror-grid": {
    conceptHeading: "Math Concept: Line Symmetry & Reflection",
    conceptBody: "A shape has line symmetry when folding it across a mirror line makes both halves match identically. Every reflected square stays the same distance from the axis on the opposite side.",
    howToHeading: "How to Play",
    howToSteps: [
      "Observe the colored blue tiles on the left side of the dashed mirror line.",
      "Tap squares on the right side to mirror every tile across the axis.",
      "Use the exact column distance from the center line to stay accurate.",
      "Press Check across 5 rounds to collect 3 stars.",
    ],
    examplesHeading: "Examples",
    examples: [
      { label: "1 column left → 1 column right", detail: "Tiles touching the center line reflect right next to the center line." },
      { label: "3 columns left → 3 columns right", detail: "Outer edge tiles reflect onto the outer edge on the opposite side." },
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      { q: "What is a line of symmetry?", a: "It is an imaginary fold line dividing a figure into two congruent mirror halves." },
      { q: "Does difficulty increase the pattern size?", a: "Yes: Easy has 3–4 tiles, Medium 5–6 tiles, and Hard 7–8 intricate tiles." },
    ],
  },
  "triangles-quadrilaterals-sorter": {
    conceptHeading: "Math Concept: Classifying Triangles & Quadrilaterals",
    conceptBody: "Triangles are sorted by angles (acute, right, obtuse) or sides (equilateral, isosceles, scalene). Quadrilaterals are 4-sided polygons identified by parallel sides, right angles, and equal edges.",
    howToHeading: "How to Play",
    howToSteps: [
      "Examine the highlighted SVG polygon including right-angle boxes and tick marks.",
      "Compare its corner angles and equal side marks.",
      "Pick the exact geometric name from the 4 options.",
      "Complete 5 rounds accurately to earn 3 stars.",
    ],
    examplesHeading: "Examples",
    examples: [
      { label: "Right Triangle", detail: "Contains one exact 90° square corner marker." },
      { label: "Rhombus", detail: "All four sides are equal in length, like a tilted square." },
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      { q: "Is every square also a rectangle?", a: "Yes! A square has 4 right angles just like a rectangle, plus all 4 sides equal." },
      { q: "How many parallel pairs does a trapezoid have?", a: "A trapezoid has exactly one pair of parallel opposite sides." },
    ],
  },
};

const AR: Record<string, GuidePack> = {
  "shape-monsters-2d": {
    conceptHeading: "المفهوم الرياضي: الأشكال ثنائية الأبعاد وعدد الأضلاع",
    conceptBody: "يُسمّى كل مضلع مسطح حسب عدد أضلاعه المستقيمة ورؤوسه: 3 أضلاع للمثلث، 4 للمربع والمستطيل، 5 للخماسي، 6 للسداسي، 7 للسباعي، و8 للثماني.",
    howToHeading: "طريقة اللعب",
    howToSteps: [
      "اقرأ عدد الأضلاع أو اسم الشكل المطلوب في الأعلى.",
      "عُدّ الأضلاع المستقيمة حول كل وحش شكل.",
      "اضغط على الوحش المطابق لإطعامه.",
      "أكمل 5 جولات لكسب 3 نجوم.",
    ],
    examplesHeading: "أمثلة محلولة",
    examples: [
      { label: "الخماسي = 5 أضلاع", detail: "يتكون من 5 قطع مستقيمة تلتقي في 5 زوايا." },
      { label: "السداسي = 6 أضلاع", detail: "تشبه خلايا النحل أشكالًا سداسية منتظمة." },
    ],
    faqHeading: "الأسئلة الشائعة",
    faqs: [
      { q: "كم ضلعًا مستقيمًا للدائرة؟", a: "الدائرة شكل منحني مغلق ليس له أضلاع مستقيمة أو زوايا (0)." },
      { q: "ما الفرق بين المستويات؟", a: "السهل يركز على الأساسية، والمتوسط يضيف الخماسي والسداسي، والصعب يضيف السباعي والثماني." },
    ],
  },
  "solids-explorer-3d": {
    conceptHeading: "المفهوم الرياضي: المجسمات ثلاثية الأبعاد وشبكاتها",
    conceptBody: "الشبكة هي الشكل المسطح ثنائي الأبعاد الذي يُطوى ليكوّن مجسمًا ثلاثي الأبعاد: 6 مربعات للمكعب، دائرتان ومستطيل للأسطوانة، دائرة وقطاع للمخروط، ومربع و4 مثلثات للهرم الرباعي.",
    howToHeading: "طريقة اللعب",
    howToSteps: [
      "شاهد الشبكة المفردة المرسومة داخل لوحة المستكشف.",
      "لاحظ نوع وعدد الأوجه (مربعات، مثلثات، دوائر).",
      "اختر المجسم الثلاثي الأبعاد المطابق لها.",
      "أجب عن 5 جولات لتحصل على 3 نجوم.",
    ],
    examplesHeading: "أمثلة محلولة",
    examples: [
      { label: "6 مربعات ← مكعب", detail: "جميع أوجه المكعب مربعات متطابقة تمامًا." },
      { label: "دائرتان + مستطيل ← أسطوانة", detail: "يلتف المستطيل حول الدائرتين في الأعلى والأسفل." },
    ],
    faqHeading: "الأسئلة الشائعة",
    faqs: [
      { q: "هل للمكعب أكثر من شبكة صحيحة؟", a: "نعم، توجد 11 شبكة مختلفة تُطوى لتكوين مكعب كامل." },
      { q: "كيف أميز شبكة المخروط؟", a: "تضم قاعدة دائرية واحدة متصلة بقطاع دائري يشبه المروحة." },
    ],
  },
  "interactive-protractor-angles": {
    conceptHeading: "المفهوم الرياضي: قياس الزوايا بالمنقلة",
    conceptBody: "تُقاس الزوايا بالدرجات (°). الزاوية الحادة أقل من 90°، والقائمة تساوي 90° تمامًا، والمنفرجة بين 90° و180°، والمستقيمة تساوي 180°.",
    howToHeading: "طريقة اللعب",
    howToSteps: [
      "اقرأ قياس الزاوية المطلوب أعلى المنقلة.",
      "استخدم شريط التمرير أو أزرار الضبط (−5° / +5°) لتحريك الشعاع.",
      "لاحظ تغير نوع الزاوية تلقائيًا بين حادة وقائمة ومنفرجة.",
      "اضغط تحقق عبر 5 جولات للفوز بـ 3 نجوم.",
    ],
    examplesHeading: "أمثلة محلولة",
    examples: [
      { label: "45° = زاوية حادة", detail: "تساوي نصف الزاوية القائمة." },
      { label: "135° = زاوية منفرجة", detail: "تساوي زاوية قائمة (90°) مضافًا إليها 45°." },
    ],
    faqHeading: "الأسئلة الشائعة",
    faqs: [
      { q: "أين نضع مركز المنقلة عند القياس؟", a: "يوضع مباشرةً فوق رأس الزاوية حيث يلتقي الشعاعان." },
      { q: "هل يمكن اللعب باللمس على الجوال؟", a: "نعم، الشريط وأزرار الضبط مصممة بحجم لمس مريح." },
    ],
  },
  "symmetry-mirror-grid": {
    conceptHeading: "المفهوم الرياضي: التماثل المحوري والانعكاس",
    conceptBody: "يمتلك الشكل تماثلًا محوريًا إذا انطبق نصفاه تمامًا عند الطي حول خط التماثل. كل مربع منعكس يحتفظ بنفس المسافة عن المحور في الجهة المقابلة.",
    howToHeading: "طريقة اللعب",
    howToSteps: [
      "تأمل المربعات الزرقاء على يسار الخط المتقطع.",
      "اضغط على المربعات المقابلة في اليمين لعكس الشكل بدقة.",
      "احرص على أن يكون لكل مربع نفس البُعد عن محور التماثل.",
      "اضغط تحقق لإكمال 5 جولات وكسب 3 نجوم.",
    ],
    examplesHeading: "أمثلة محلولة",
    examples: [
      { label: "عمود واحد يسارًا ← عمود واحد يمينًا", detail: "المربع الملاصق لخط المرآة ينعكس ملاصقًا له في الجهة الأخرى." },
      { label: "3 أعمدة يسارًا ← 3 أعمدة يمينًا", detail: "المربع البعيد عند الحافة يظهر عند الحافة المقابلة." },
    ],
    faqHeading: "الأسئلة الشائعة",
    faqs: [
      { q: "ما هو محور التماثل؟", a: "هو خط وهمي يقسم الشكل إلى نصفين متطابقين تمامًا كالمرآة." },
      { q: "هل تزيد صعوبة الأنماط تدريجيًا؟", a: "نعم، السهل 3–4 مربعات والمتوسط 5–6 والصعب 7–8 مربعات." },
    ],
  },
  "triangles-quadrilaterals-sorter": {
    conceptHeading: "المفهوم الرياضي: تصنيف المثلثات والأشكال الرباعية",
    conceptBody: "تُصنّف المثلثات حسب زواياها (حاد، قائم، منفرج) أو أضلاعها (متساوي الأضلاع، متساوي الساقين، مختلف الأضلاع). وتُميز الأشكال الرباعية بالتوازي والزوايا القائمة وتساوي الأضلاع.",
    howToHeading: "طريقة اللعب",
    howToSteps: [
      "انظر إلى الشكل المرسوم وعلامات الزاوية القائمة والأضلاع المتساوية.",
      "قارن خصائص الشكل الهندسي المعروض.",
      "اختر الاسم الصحيح من بين 4 خيارات.",
      "أكمل 5 جولات بدقة لتربح 3 نجوم.",
    ],
    examplesHeading: "أمثلة محلولة",
    examples: [
      { label: "مثلث قائم الزاوية", detail: "يحتوي على علامة مربع صغيرة عند زاوية 90°." },
      { label: "معين", detail: "له 4 أضلاع متساوية في الطول بدون اشتراط زوايا قائمة." },
    ],
    faqHeading: "الأسئلة الشائعة",
    faqs: [
      { q: "هل كل مربع يُعد مستطيلًا أيضًا؟", a: "نعم، لأن المربع يملك 4 زوايا قائمة تمامًا كالمستطيل." },
      { q: "كم زوجًا من الأضلاع المتوازية في شبه المنحرف؟", a: "يمتلك زوجًا واحدًا فقط من الأضلاع المتقابلة المتوازية." },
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
    howToSteps: ["Observa el objetivo geométrico en pantalla.", "Interactúa con la figura, red o transportador.", "Verifica tu respuesta.", "Completa 5 rondas para 3 estrellas."],
    faq1Q: "¿Funciona localmente?", faq1A: "Sí, 100% en tu navegador sin cuenta.",
    faq2Q: "¿Hay 3 niveles?", faq2A: "Sí: Fácil, Medio y Difícil con temporizador opcional.",
    games: {
      "shape-monsters-2d": { conceptHeading: "Concepto: Polígonos 2D", conceptBody: "Cada polígono se nombra por su número de lados rectos.", ex1L: "Pentágono = 5", ex1D: "5 lados y 5 vértices.", ex2L: "Hexágono = 6", ex2D: "6 lados iguales o distintos." },
      "solids-explorer-3d": { conceptHeading: "Concepto: Desarrollos 3D", conceptBody: "Un desarrollo plano se pliega para formar un sólido 3D.", ex1L: "6 cuadrados → Cubo", ex1D: "Todas las caras iguales.", ex2L: "2 círculos + rectángulo → Cilindro", ex2D: "Base superior e inferior circulares." },
      "interactive-protractor-angles": { conceptHeading: "Concepto: Ángulos y grados", conceptBody: "Agudo < 90°, recto = 90°, obtuso > 90°.", ex1L: "45° = Agudo", ex1D: "Mitad de un ángulo recto.", ex2L: "135° = Obtuso", ex2D: "Mayor que 90° y menor que 180°." },
      "symmetry-mirror-grid": { conceptHeading: "Concepto: Simetría axial", conceptBody: "Cada cuadro reflejado conserva la misma distancia al eje.", ex1L: "1 col. izq. → 1 der.", ex1D: "Simetría inmediata.", ex2L: "3 col. izq. → 3 der.", ex2D: "Bordes exteriores reflejados." },
      "triangles-quadrilaterals-sorter": { conceptHeading: "Concepto: Triángulos y cuadriláteros", conceptBody: "Clasificación por ángulos rectos y lados iguales.", ex1L: "Triángulo rectángulo", ex1D: "Tiene un ángulo de 90°.", ex2L: "Rombo", ex2D: "4 lados iguales." },
    },
  },
  fr: {
    howToHeading: "Comment jouer",
    examplesHeading: "Exemples",
    faqHeading: "Questions fréquentes",
    howToSteps: ["Lis la consigne géométrique.", "Manipule la figure, le patron ou le rapporteur.", "Vérifie ta réponse.", "Réussis 5 manches pour 3 étoiles."],
    faq1Q: "Est-ce 100 % local ?", faq1A: "Oui, directement dans ton navigateur.",
    faq2Q: "Y a-t-il 3 niveaux ?", faq2A: "Oui : Facile, Moyen et Difficile.",
    games: {
      "shape-monsters-2d": { conceptHeading: "Concept : Polygones 2D", conceptBody: "Chaque polygone porte le nom de son nombre de côtés.", ex1L: "Pentagone = 5", ex1D: "5 côtés et 5 sommets.", ex2L: "Hexagone = 6", ex2D: "Forme d'alvéole à 6 côtés." },
      "solids-explorer-3d": { conceptHeading: "Concept : Patrons 3D", conceptBody: "Un patron plat se replie pour former un solide 3D.", ex1L: "6 carrés → Cube", ex1D: "6 faces carrées identiques.", ex2L: "2 disques + rectangle → Cylindre", ex2D: "Deux bases circulaires." },
      "interactive-protractor-angles": { conceptHeading: "Concept : Angles", conceptBody: "Aigu < 90°, droit = 90°, obtus > 90°.", ex1L: "45° = Aigu", ex1D: "Moitié d'un angle droit.", ex2L: "135° = Obtus", ex2D: "Entre 90° et 180°." },
      "symmetry-mirror-grid": { conceptHeading: "Concept : Symétrie axiale", conceptBody: "Chaque case réfléchie reste à égale distance de l'axe.", ex1L: "1 col. gauche → 1 droite", ex1D: "Juste près de l'axe.", ex2L: "3 col. gauche → 3 droite", ex2D: "Aux bords opposés." },
      "triangles-quadrilaterals-sorter": { conceptHeading: "Concept : Classification", conceptBody: "On classe les figures selon leurs angles et côtés égaux.", ex1L: "Triangle rectangle", ex1D: "Possède un angle droit.", ex2L: "Losange", ex2D: "4 côtés de même longueur." },
    },
  },
  de: {
    howToHeading: "Spielanleitung",
    examplesHeading: "Beispiele",
    faqHeading: "Häufige Fragen",
    howToSteps: ["Lies die Geometrie-Aufgabe.", "Nutze Form, Netz oder Winkelmesser.", "Prüfe deine Lösung.", "Spiele 5 Runden für 3 Sterne."],
    faq1Q: "Läuft das Spiel lokal?", faq1A: "Ja, komplett im Browser.",
    faq2Q: "Gibt es 3 Stufen?", faq2A: "Ja: Leicht, Mittel und Schwer.",
    games: {
      "shape-monsters-2d": { conceptHeading: "Begriff: 2D-Vielecke", conceptBody: "Vielecke werden nach ihrer Seitenzahl benannt.", ex1L: "Fünfeck = 5", ex1D: "5 gerade Seiten.", ex2L: "Sechseck = 6", ex2D: "6 Seiten wie eine Bienenwabe." },
      "solids-explorer-3d": { conceptHeading: "Begriff: Körpernetze", conceptBody: "Ein Netz lässt sich zu einem 3D-Körper falten.", ex1L: "6 Quadrate → Würfel", ex1D: "Identische Seitenflächen.", ex2L: "2 Kreise + Rechteck → Zylinder", ex2D: "Zwei Kreisflächen." },
      "interactive-protractor-angles": { conceptHeading: "Begriff: Winkelarten", conceptBody: "Spitz < 90°, recht = 90°, stumpf > 90°.", ex1L: "45° = Spitz", ex1D: "Halber rechter Winkel.", ex2L: "135° = Stumpf", ex2D: "Zwischen 90° und 180°." },
      "symmetry-mirror-grid": { conceptHeading: "Begriff: Achsensymmetrie", conceptBody: "Jedes gespiegelte Feld hat den gleichen Abstand zur Achse.", ex1L: "1 Spalte links → 1 rechts", ex1D: "Direkt an der Linie.", ex2L: "3 Spalten links → 3 rechts", ex2D: "Äußere Spalte gespiegelt." },
      "triangles-quadrilaterals-sorter": { conceptHeading: "Begriff: Dreiecke & Vierecke", conceptBody: "Sortierung nach Winkeln und Seitenlängen.", ex1L: "Rechtwinklig", ex1D: "Ein 90°-Winkel.", ex2L: "Raute", ex2D: "4 gleich lange Seiten." },
    },
  },
  pt: {
    howToHeading: "Como jogar", examplesHeading: "Exemplos", faqHeading: "Perguntas frequentes",
    howToSteps: ["Leia o desafio geométrico.", "Use a forma, planificação ou transferidor.", "Verifique sua resposta.", "Complete 5 rodadas para 3 estrelas."],
    faq1Q: "Funciona offline?", faq1A: "Sim, 100% no navegador.",
    faq2Q: "Tem 3 níveis?", faq2A: "Sim: Fácil, Médio e Difícil.",
    games: {
      "shape-monsters-2d": { conceptHeading: "Conceito: Polígonos 2D", conceptBody: "Cada polígono é nomeado pelo número de lados.", ex1L: "Pentágono = 5", ex1D: "5 lados retos.", ex2L: "Hexágono = 6", ex2D: "6 lados como um favo." },
      "solids-explorer-3d": { conceptHeading: "Conceito: Planificações", conceptBody: "Planificações dobram para formar sólidos 3D.", ex1L: "6 quadrados → Cubo", ex1D: "Faces iguais.", ex2L: "2 círculos + retângulo → Cilindro", ex2D: "Duas bases circulares." },
      "interactive-protractor-angles": { conceptHeading: "Conceito: Ângulos", conceptBody: "Agudo < 90°, reto = 90°, obtuso > 90°.", ex1L: "45° = Agudo", ex1D: "Metade de 90°.", ex2L: "135° = Obtuso", ex2D: "Entre 90° e 180°." },
      "symmetry-mirror-grid": { conceptHeading: "Conceito: Simetria", conceptBody: "Cada quadrado espelhado mantém a distância ao eixo.", ex1L: "1 col. esq. → 1 dir.", ex1D: "Ao lado do eixo.", ex2L: "3 col. esq. → 3 dir.", ex2D: "Bordas opostas." },
      "triangles-quadrilaterals-sorter": { conceptHeading: "Conceito: Classificação", conceptBody: "Identifique pelos ângulos e lados iguais.", ex1L: "Triângulo retângulo", ex1D: "Tem ângulo de 90°.", ex2L: "Losango", ex2D: "4 lados iguais." },
    },
  },
  "pt-pt": {
    howToHeading: "Como jogar", examplesHeading: "Exemplos", faqHeading: "Perguntas frequentes",
    howToSteps: ["Lê o desafio geométrico.", "Interage com a figura ou transferidor.", "Verifica a resposta.", "Completa 5 rondas."],
    faq1Q: "Funciona no navegador?", faq1A: "Sim, totalmente local.",
    faq2Q: "Tem 3 níveis?", faq2A: "Sim: Fácil, Médio e Difícil.",
    games: {
      "shape-monsters-2d": { conceptHeading: "Conceito: Polígonos 2D", conceptBody: "Nomeia-se cada polígono pelo número de lados.", ex1L: "Pentágono = 5", ex1D: "5 lados.", ex2L: "Hexágono = 6", ex2D: "6 lados." },
      "solids-explorer-3d": { conceptHeading: "Conceito: Planificações", conceptBody: "Ao dobrar a planificação obtém-se um sólido 3D.", ex1L: "6 quadrados → Cubo", ex1D: "Faces quadradas.", ex2L: "2 círculos + retângulo → Cilindro", ex2D: "Duas bases circulares." },
      "interactive-protractor-angles": { conceptHeading: "Conceito: Ângulos", conceptBody: "Agudo < 90°, reto = 90°, obtuso > 90°.", ex1L: "45° = Agudo", ex1D: "Metade de 90°.", ex2L: "135° = Obtuso", ex2D: "Maior que 90°." },
      "symmetry-mirror-grid": { conceptHeading: "Conceito: Simetria", conceptBody: "Mantém a distância igual ao eixo de simetria.", ex1L: "1 col. esq. → 1 dir.", ex1D: "Junto ao eixo.", ex2L: "3 col. esq. → 3 dir.", ex2D: "Bordo oposto." },
      "triangles-quadrilaterals-sorter": { conceptHeading: "Conceito: Classificação", conceptBody: "Classifica por lados e ângulos.", ex1L: "Triângulo retângulo", ex1D: "Ângulo reto.", ex2L: "Losango", ex2D: "4 lados iguais." },
    },
  },
  tr: {
    howToHeading: "Nasıl oynanır?", examplesHeading: "Örnekler", faqHeading: "Sıkça Sorulan Sorular",
    howToSteps: ["Hedefi okuyun.", "Şekil, açınım veya iletkiyle etkileşime geçin.", "Yanıtı kontrol edin.", "5 turda 3 yıldız kazanın."],
    faq1Q: "İnternetsiz çalışır mı?", faq1A: "Evet, tarayıcınızda yerel çalışır.",
    faq2Q: "3 seviye var mı?", faq2A: "Evet: Kolay, Orta ve Zor.",
    games: {
      "shape-monsters-2d": { conceptHeading: "Kavram: 2B Çokgenler", conceptBody: "Çokgenler kenar sayılarına göre adlandırılır.", ex1L: "Beşgen = 5", ex1D: "5 düz kenar.", ex2L: "Altıgen = 6", ex2D: "6 kenar." },
      "solids-explorer-3d": { conceptHeading: "Kavram: Açınımlar", conceptBody: "Düz açınımlar katlanarak 3B cisim oluşturur.", ex1L: "6 kare → Küp", ex1D: "Eşit yüzler.", ex2L: "2 daire + dikdörtgen → Silindir", ex2D: "İki dairesel taban." },
      "interactive-protractor-angles": { conceptHeading: "Kavram: Açılar", conceptBody: "Dar < 90°, dik = 90°, geniş > 90°.", ex1L: "45° = Dar", ex1D: "Dik açının yarısı.", ex2L: "135° = Geniş", ex2D: "90° ile 180° arası." },
      "symmetry-mirror-grid": { conceptHeading: "Kavram: Simetri", conceptBody: "Yansıyan kare eksene aynı uzaklıkta olur.", ex1L: "1 sol → 1 sağ", ex1D: "Eksene bitişik.", ex2L: "3 sol → 3 sağ", ex2D: "Dış kenarda." },
      "triangles-quadrilaterals-sorter": { conceptHeading: "Kavram: Sınıflandırma", conceptBody: "Açılara ve kenarlara göre ayırın.", ex1L: "Dik Üçgen", ex1D: "90° köşe içerir.", ex2L: "Eşkenar Dörtgen", ex2D: "4 eşit kenar." },
    },
  },
  zh: {
    howToHeading: "玩法说明", examplesHeading: "示例", faqHeading: "常见问题",
    howToSteps: ["查看几何目标。", "操作图形、展开图或量角器。", "核对答案。", "完成 5 轮赢取 3 颗星。"],
    faq1Q: "是否本地运行？", faq1A: "是的，100% 浏览器本地运行。",
    faq2Q: "有难度级别吗？", faq2A: "有：简单、中等、困难。",
    games: {
      "shape-monsters-2d": { conceptHeading: "概念：平面多边形", conceptBody: "多边形根据直边数量命名。", ex1L: "五边形 = 5", ex1D: "5 条边。", ex2L: "六边形 = 6", ex2D: "蜂巢形状。" },
      "solids-explorer-3d": { conceptHeading: "概念：展开图", conceptBody: "平面展开图可折叠成立体图形。", ex1L: "6 个正方形 → 正方体", ex1D: "面面相等。", ex2L: "2 圆 + 1 长方形 → 圆柱", ex2D: "上下圆形底面。" },
      "interactive-protractor-angles": { conceptHeading: "概念：角的分类", conceptBody: "锐角 < 90°，直角 = 90°，钝角 > 90°。", ex1L: "45° = 锐角", ex1D: "直角的一半。", ex2L: "135° = 钝角", ex2D: "大于 90°。" },
      "symmetry-mirror-grid": { conceptHeading: "概念：轴对称", conceptBody: "对称方格与中心轴距离相等。", ex1L: "左 1 → 右 1", ex1D: "紧贴对称轴。", ex2L: "左 3 → 右 3", ex2D: "外边缘对称。" },
      "triangles-quadrilaterals-sorter": { conceptHeading: "概念：图形分类", conceptBody: "按角的大小和边的相等关系判断。", ex1L: "直角三角形", ex1D: "含 90° 角。", ex2L: "菱形", ex2D: "四条边相等。" },
    },
  },
  ru: {
    howToHeading: "Как играть", examplesHeading: "Примеры", faqHeading: "Частые вопросы",
    howToSteps: ["Прочитайте задание.", "Используйте фигуру, развёртку или транспортир.", "Проверьте ответ.", "Пройдите 5 раундов."],
    faq1Q: "Игра локальная?", faq1A: "Да, работает прямо в браузере.",
    faq2Q: "Есть 3 уровня?", faq2A: "Да: Лёгкий, Средний и Сложный.",
    games: {
      "shape-monsters-2d": { conceptHeading: "Понятие: 2D-фигуры", conceptBody: "Многоугольники называют по числу сторон.", ex1L: "Пятиугольник = 5", ex1D: "5 сторон.", ex2L: "Шестиугольник = 6", ex2D: "6 сторон." },
      "solids-explorer-3d": { conceptHeading: "Понятие: Развёртки", conceptBody: "Плоская развёртка складывается в 3D-тело.", ex1L: "6 квадратов → Куб", ex1D: "Равные грани.", ex2L: "2 круга + прямоугольник → Цилиндр", ex2D: "Два основания." },
      "interactive-protractor-angles": { conceptHeading: "Понятие: Углы", conceptBody: "Острый < 90°, прямой = 90°, тупой > 90°.", ex1L: "45° = Острый", ex1D: "Половина прямого.", ex2L: "135° = Тупой", ex2D: "Больше 90°." },
      "symmetry-mirror-grid": { conceptHeading: "Понятие: Симметрия", conceptBody: "Клетки равноудалены от оси симметрии.", ex1L: "1 слева → 1 справа", ex1D: "Рядом с осью.", ex2L: "3 слева → 3 справа", ex2D: "У внешнего края." },
      "triangles-quadrilaterals-sorter": { conceptHeading: "Понятие: Классификация", conceptBody: "Сортировка по углам и сторонам.", ex1L: "Прямоугольный", ex1D: "Угол 90°.", ex2L: "Ромб", ex2D: "4 равные стороны." },
    },
  },
  hi: {
    howToHeading: "कैसे खेलें", examplesHeading: "उदाहरण", faqHeading: "अक्सर पूछे जाने वाले प्रश्न",
    howToSteps: ["लक्ष्य पढ़ें।", "आकृति, जाल या चांदे का उपयोग करें।", "उत्तर जाँचें।", "5 राउंड पूरे करें।"],
    faq1Q: "क्या यह लोकल है?", faq1A: "हाँ, पूरी तरह ब्राउज़र में चलता है।",
    faq2Q: "क्या 3 स्तर हैं?", faq2A: "हाँ: आसान, मध्यम और कठिन।",
    games: {
      "shape-monsters-2d": { conceptHeading: "अवधारणा: 2D बहुभुज", conceptBody: "बहुभुज भुजाओं की संख्या से पहचाने जाते हैं।", ex1L: "पंचभुज = 5", ex1D: "5 भुजाएँ।", ex2L: "षट्भुज = 6", ex2D: "6 भुजाएँ।" },
      "solids-explorer-3d": { conceptHeading: "अवधारणा: 3D जाल", conceptBody: "खुला जाल मुड़कर 3D ठोस बनाता है।", ex1L: "6 वर्ग → घन", ex1D: "समान फलक।", ex2L: "2 वृत्त + आयत → बेलन", ex2D: "दो गोल आधार।" },
      "interactive-protractor-angles": { conceptHeading: "अवधारणा: कोण", conceptBody: "न्यून < 90°, सम = 90°, अधिक > 90°।", ex1L: "45° = न्यून", ex1D: "समकोण का आधा।", ex2L: "135° = अधिक", ex2D: "90° से बड़ा।" },
      "symmetry-mirror-grid": { conceptHeading: "अवधारणा: सममिति", conceptBody: "दोनों ओर के खाने रेखा से बराबर दूरी पर होते हैं।", ex1L: "बाएँ 1 → दाएँ 1", ex1D: "रेखा के पास।", ex2L: "बाएँ 3 → दाएँ 3", ex2D: "बाहरी किनारे पर।" },
      "triangles-quadrilaterals-sorter": { conceptHeading: "अवधारणा: वर्गीकरण", conceptBody: "कोणों और भुजाओं से नाम पहचानें।", ex1L: "समकोण त्रिभुज", ex1D: "90° का कोण।", ex2L: "समचतुर्भुज", ex2D: "4 समान भुजाएँ।" },
    },
  },
  ja: {
    howToHeading: "遊び方", examplesHeading: "例題", faqHeading: "よくある質問",
    howToSteps: ["目標を読みます。", "図形や展開図、分度器を操作します。", "答えを確認します。", "5問で星3つ。"],
    faq1Q: "ローカルで動きますか？", faq1A: "はい、ブラウザ内で完結します。",
    faq2Q: "3段階ありますか？", faq2A: "はい、かんたん・ふつう・むずかしい。",
    games: {
      "shape-monsters-2d": { conceptHeading: "ポイント：2D多角形", conceptBody: "多角形は辺の数で名前が決まります。", ex1L: "五角形 = 5", ex1D: "5つの辺。", ex2L: "六角形 = 6", ex2D: "6つの辺。" },
      "solids-explorer-3d": { conceptHeading: "ポイント：展開図", conceptBody: "展開図を折ると立体になります。", ex1L: "正方形6枚 → 立方体", ex1D: "すべて同じ面。", ex2L: "円2枚＋長方形 → 円柱", ex2D: "上下が円。" },
      "interactive-protractor-angles": { conceptHeading: "ポイント：角度", conceptBody: "鋭角<90°、直角=90°、鈍角>90°。", ex1L: "45° = 鋭角", ex1D: "直角の半分。", ex2L: "135° = 鈍角", ex2D: "90°より大きい。" },
      "symmetry-mirror-grid": { conceptHeading: "ポイント：線対称", conceptBody: "軸から同じ距離に反対側のマスが来ます。", ex1L: "左1 → 右1", ex1D: "軸のすぐ横。", ex2L: "左3 → 右3", ex2D: "外側の端。" },
      "triangles-quadrilaterals-sorter": { conceptHeading: "ポイント：分類", conceptBody: "角や辺の等しさで見分けます。", ex1L: "直角三角形", ex1D: "90°の角あり。", ex2L: "ひし形", ex2D: "4辺が等しい。" },
    },
  },
  ko: {
    howToHeading: "게임 방법", examplesHeading: "예제", faqHeading: "자주 묻는 질문",
    howToSteps: ["목표를 읽으세요.", "도형·전개도·각도기를 조작하세요.", "정답을 확인하세요.", "5문제로 별 3개!"],
    faq1Q: "로컬로 동작하나요?", faq1A: "네, 브라우저 안에서 바로 실행됩니다.",
    faq2Q: "3단계 난이도가 있나요?", faq2A: "네, 쉬움·보통·어려움입니다.",
    games: {
      "shape-monsters-2d": { conceptHeading: "포인트: 2D 다각형", conceptBody: "다각형 이름은 변의 개수로 정해집니다.", ex1L: "오각형 = 5", ex1D: "변 5개.", ex2L: "육각형 = 6", ex2D: "변 6개." },
      "solids-explorer-3d": { conceptHeading: "포인트: 전개도", conceptBody: "전개도를 접으면 입체도형이 됩니다.", ex1L: "정사각형 6개 → 정육면체", ex1D: "모두 같은 면.", ex2L: "원 2개 + 직사각형 → 원기둥", ex2D: "위아래가 원." },
      "interactive-protractor-angles": { conceptHeading: "포인트: 각도", conceptBody: "예각<90°, 직각=90°, 둔각>90°.", ex1L: "45° = 예각", ex1D: "직각의 절반.", ex2L: "135° = 둔각", ex2D: "90°보다 큼." },
      "symmetry-mirror-grid": { conceptHeading: "포인트: 선대칭", conceptBody: "대칭축에서 같은 거리에 반대 칸이 옵니다.", ex1L: "왼쪽 1 → 오른쪽 1", ex1D: "축 바로 옆.", ex2L: "왼쪽 3 → 오른쪽 3", ex2D: "바깥 끝." },
      "triangles-quadrilaterals-sorter": { conceptHeading: "포인트: 분류", conceptBody: "각 크기와 변 길이로 구분합니다.", ex1L: "직각삼각형", ex1D: "90° 각이 있음.", ex2L: "마름모", ex2D: "네 변이 같음." },
    },
  },
};

export function getMathGameStage7Guide(slug: string, locale: LocaleCode): MathGameGuideContent | null {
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
