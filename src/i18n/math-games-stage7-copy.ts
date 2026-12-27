import { IT_STAGE7_UI } from "@/i18n/it-math-games-ui";
import { BN_STAGE7_UI } from "@/i18n/bn-math-games-ui";
import { ID_STAGE7_UI } from "@/i18n/id-math-games-ui";
import type { LocaleCode } from "@/i18n/translations";
import type { GameTranslation } from "@/i18n/games-copy";

export const MATH_GAMES_STAGE7_SLUGS = [
  "shape-monsters-2d",
  "solids-explorer-3d",
  "interactive-protractor-angles",
  "symmetry-mirror-grid",
  "triangles-quadrilaterals-sorter",
] as const;

export type MathGameStage7Slug = (typeof MATH_GAMES_STAGE7_SLUGS)[number];

export const MATH_GAMES_STAGE7_AR: Record<MathGameStage7Slug, GameTranslation> = {
  "shape-monsters-2d": {
    title: "وحوش الأشكال ثنائية الأبعاد",
    category: "ألعاب رياضيات تفاعلية",
    description: "أطعم وحش الشكل الصحيح عبر مطابقة الأشكال الهندسية وعدد أضلاعها وزواياها.",
  },
  "solids-explorer-3d": {
    title: "مستكشف المجسمات ثلاثية الأبعاد",
    category: "ألعاب رياضيات تفاعلية",
    description: "طابق المجسمات ثلاثية الأبعاد (مكعب، أسطوانة، مخروط، هرم) مع شبكاتها المفردة الصحيحة.",
  },
  "interactive-protractor-angles": {
    title: "منقلة قياس ورسم الزوايا",
    category: "ألعاب رياضيات تفاعلية",
    description: "حرّك شعاع المنقلة التفاعلية لقياس وبناء الزوايا الحادة والقائمة والمنفرجة بدقة.",
  },
  "symmetry-mirror-grid": {
    title: "مرآة التماثل والانعكاس",
    category: "ألعاب رياضيات تفاعلية",
    description: "أكمل النصف المتماثل للشكل على الشبكة عبر خط التماثل الرأسي أو الأفقي.",
  },
  "triangles-quadrilaterals-sorter": {
    title: "تصنيف المثلثات والأشكال الرباعية",
    category: "ألعاب رياضيات تفاعلية",
    description: "افرز وصنّف المثلثات والأشكال الرباعية حسب قياسات الزوايا وتساوي الأضلاع.",
  },
};

export const MATH_GAMES_STAGE7_META: Partial<Record<LocaleCode, Record<string, GameTranslation>>> = {
  es: {
    "shape-monsters-2d": { title: "Monstruos de Figuras 2D", category: "Juegos Matemáticos", description: "Empareja figuras geométricas planas según su nombre y número de lados." },
    "solids-explorer-3d": { title: "Explorador de Sólidos 3D", category: "Juegos Matemáticos", description: "Relaciona cubos, cilindros, conos y pirámides con su desarrollo plano correcto." },
    "interactive-protractor-angles": { title: "Transportador de Ángulos", category: "Juegos Matemáticos", description: "Ajusta el transportador interactivo para medir ángulos agudos, rectos y obtusos." },
    "symmetry-mirror-grid": { title: "Espejo de Simetría", category: "Juegos Matemáticos", description: "Completa la mitad reflejada en la cuadrícula respetando el eje de simetría." },
    "triangles-quadrilaterals-sorter": { title: "Clasificar Triángulos y Cuadriláteros", category: "Juegos Matemáticos", description: "Clasifica triángulos y cuadriláteros según sus lados y ángulos." },
  },
  fr: {
    "shape-monsters-2d": { title: "Monstres des Formes 2D", category: "Jeux de Maths", description: "Associe les polygones 2D à leur nom et à leur nombre de côtés." },
    "solids-explorer-3d": { title: "Explorateur des Solides 3D", category: "Jeux de Maths", description: "Relie cube, cylindre, cône et pyramide à leur patron déplié." },
    "interactive-protractor-angles": { title: "Rapporteur d'Angles Interactif", category: "Jeux de Maths", description: "Déplace le rayon sur le rapporteur pour former des angles aigus, droits ou obtus." },
    "symmetry-mirror-grid": { title: "Miroir de Symétrie", category: "Jeux de Maths", description: "Complète le motif symétrique sur la grille par réflexion." },
    "triangles-quadrilaterals-sorter": { title: "Trier Triangles et Quadrilatères", category: "Jeux de Maths", description: "Classe triangles et quadrilatères selon leurs côtés et leurs angles." },
  },
  de: {
    "shape-monsters-2d": { title: "2D-Formen-Monster", category: "Mathe-Spiele", description: "Ordne ebene Formen ihrem Namen und ihrer Seitenzahl zu." },
    "solids-explorer-3d": { title: "3D-Körper-Entdecker", category: "Mathe-Spiele", description: "Ordne Würfel, Zylinder, Kegel und Pyramide ihrem passenden Netz zu." },
    "interactive-protractor-angles": { title: "Interaktiver Winkelmesser", category: "Mathe-Spiele", description: "Bewege den Schenkel für spitze, rechte und stumpfe Winkel." },
    "symmetry-mirror-grid": { title: "Symmetrie-Spiegelgitter", category: "Mathe-Spiele", description: "Ergänze die gespiegelte Hälfte exakt entlang der Symmetrieachse." },
    "triangles-quadrilaterals-sorter": { title: "Dreiecke & Vierecke sortieren", category: "Mathe-Spiele", description: "Sortiere Dreiecke und Vierecke nach Winkeln und Seitenlängen." },
  },
  pt: {
    "shape-monsters-2d": { title: "Monstros das Formas 2D", category: "Jogos de Matemática", description: "Combine polígonos 2D com seu nome e número de lados." },
    "solids-explorer-3d": { title: "Explorador de Sólidos 3D", category: "Jogos de Matemática", description: "Ligue cubos, cilindros, cones e pirâmides às suas planificações." },
    "interactive-protractor-angles": { title: "Transferidor Interativo de Ângulos", category: "Jogos de Matemática", description: "Mova o ponteiro para medir e criar ângulos agudos, retos e obtusos." },
    "symmetry-mirror-grid": { title: "Espelho de Simetria", category: "Jogos de Matemática", description: "Complete a metade espelhada na grade seguindo o eixo de simetria." },
    "triangles-quadrilaterals-sorter": { title: "Classificar Triângulos e Quadriláteros", category: "Jogos de Matemática", description: "Separe triângulos e quadriláteros pelos lados e ângulos." },
  },
  "pt-pt": {
    "shape-monsters-2d": { title: "Monstros das Formas 2D", category: "Jogos de Matemática", description: "Associa figuras planas ao nome e ao número correto de lados." },
    "solids-explorer-3d": { title: "Explorador de Sólidos 3D", category: "Jogos de Matemática", description: "Liga cubos, cilindros, cones e pirâmides às respetivas planificações." },
    "interactive-protractor-angles": { title: "Transferidor de Ângulos", category: "Jogos de Matemática", description: "Ajusta o raio do transferidor para formar ângulos agudos, retos e obtusos." },
    "symmetry-mirror-grid": { title: "Espelho de Simetria", category: "Jogos de Matemática", description: "Completa a metade simétrica da figura sobre a grelha." },
    "triangles-quadrilaterals-sorter": { title: "Classificar Triângulos e Quadriláteros", category: "Jogos de Matemática", description: "Ordena triângulos e quadriláteros conforme lados e ângulos." },
  },
  tr: {
    "shape-monsters-2d": { title: "2B Şekil Canavarları", category: "Matematik Oyunları", description: "Geometrik şekilleri adlarına ve kenar sayılarına göre eşleştirin." },
    "solids-explorer-3d": { title: "3B Cisimler Kaşifi", category: "Matematik Oyunları", description: "Küp, silindir, koni ve piramidi doğru açınımlarıyla eşleştirin." },
    "interactive-protractor-angles": { title: "Etkileşimli İletki ve Açılar", category: "Matematik Oyunları", description: "Dar, dik ve geniş açıları ölçmek için iletki kolunu hareket ettirin." },
    "symmetry-mirror-grid": { title: "Simetri Aynası Izgarası", category: "Matematik Oyunları", description: "Simetri doğrusuna göre şeklin yansıyan yarısını tamamlayın." },
    "triangles-quadrilaterals-sorter": { title: "Üçgen ve Dörtgen Sınıflandırma", category: "Matematik Oyunları", description: "Üçgen ve dörtgenleri açı ve kenar özelliklerine göre ayırın." },
  },
  zh: {
    "shape-monsters-2d": { title: "平面图形小怪兽", category: "互动数学游戏", description: "根据边数和特征匹配并喂养对应的二维几何小怪兽。" },
    "solids-explorer-3d": { title: "立体图形展开图探险", category: "互动数学游戏", description: "将正方体、圆柱、圆锥和棱锥与其正确的展开图配对。" },
    "interactive-protractor-angles": { title: "互动量角器与角度", category: "互动数学游戏", description: "拖动量角器指针，精确测量和构造锐角、直角与钝角。" },
    "symmetry-mirror-grid": { title: "镜像对称网格", category: "互动数学游戏", description: "沿对称轴在网格上补全图形的镜像另一半。" },
    "triangles-quadrilaterals-sorter": { title: "三角形与四边形分类", category: "互动数学游戏", description: "按角的大小与边的相等关系分类各种多边形。" },
  },
  ru: {
    "shape-monsters-2d": { title: "Монстры 2D-фигур", category: "Математические игры", description: "Сопоставляйте плоские фигуры по их названиям и числу сторон." },
    "solids-explorer-3d": { title: "Исследователь 3D-тел", category: "Математические игры", description: "Подбирайте верные развёртки для куба, цилиндра, конуса и пирамиды." },
    "interactive-protractor-angles": { title: "Интерактивный транспортир", category: "Математические игры", description: "Вращайте луч на транспортире, чтобы построить острый, прямой или тупой угол." },
    "symmetry-mirror-grid": { title: "Зеркало симметрии", category: "Математические игры", description: "Дорисуйте зеркальную половину фигуры относительно оси симметрии." },
    "triangles-quadrilaterals-sorter": { title: "Классификация треугольников и четырёхугольников", category: "Математические игры", description: "Сортируйте многоугольники по углам и равенству сторон." },
  },
  hi: {
    "shape-monsters-2d": { title: "2D आकृति मॉन्स्टर", category: "गणित खेल", description: "ज्यामितीय आकृतियों को उनकी भुजाओं की संख्या से मिलाएँ।" },
    "solids-explorer-3d": { title: "3D ठोस आकार अन्वेषक", category: "गणित खेल", description: "घन, बेलन, शंकु और पिरामिड को उनके सही खुले जाल (Net) से मिलाएँ।" },
    "interactive-protractor-angles": { title: "इंटरैक्टिव चांदा और कोण", category: "गणित खेल", description: "न्यून, सम व अधिक कोण मापने और बनाने हेतु चांदे को घुमाएँ।" },
    "symmetry-mirror-grid": { title: "सममिति दर्पण ग्रिड", category: "गणित खेल", description: "सममिति रेखा के दूसरी ओर आकृति का दर्पण भाग पूरा करें।" },
    "triangles-quadrilaterals-sorter": { title: "त्रिभुज और चतुर्भुज वर्गीकरण", category: "गणित खेल", description: "कोणों और भुजाओं के आधार पर बहुभुजों को छाँटें।" },
  },
  ja: {
    "shape-monsters-2d": { title: "2D図形モンスター", category: "算数ゲーム", description: "辺の数や特徴で平面図形モンスターを正しく見つけよう。" },
    "solids-explorer-3d": { title: "3D立体と展開図ハンター", category: "算数ゲーム", description: "立方体・円柱・円すい・角すいと展開図をペアにします。" },
    "interactive-protractor-angles": { title: "分度器と角度スタジオ", category: "算数ゲーム", description: "分度器の針を動かして鋭角・直角・鈍角を作ろう。" },
    "symmetry-mirror-grid": { title: "対称ミラーグリッド", category: "算数ゲーム", description: "対称軸に沿ってグリッドの鏡側を完成させよう。" },
    "triangles-quadrilaterals-sorter": { title: "三角形と四角形の分類", category: "算数ゲーム", description: "角の大きさや辺の長さで図形を正しく分類しよう。" },
  },
  ko: {
    "shape-monsters-2d": { title: "2D 도형 몬스터", category: "수학 게임", description: "변의 수와 특징으로 평면도형 몬스터를 찾아보세요." },
    "solids-explorer-3d": { title: "3D 입체와 전개도 헌터", category: "수학 게임", description: "정육면체·원기둥·원뿔·사각뿔과 전개도를 짝지으세요." },
    "interactive-protractor-angles": { title: "각도기와 각 스튜디오", category: "수학 게임", description: "각도기 바늘을 움직여 예각·직각·둔각을 만드세요." },
    "symmetry-mirror-grid": { title: "대칭 거울 그리드", category: "수학 게임", description: "대칭축에 따라 반대쪽 격자를 완성하세요." },
    "triangles-quadrilaterals-sorter": { title: "삼각형과 사각형 분류", category: "수학 게임", description: "각 크기와 변 길이로 도형을 올바르게 분류하세요." },
  },
};

export interface MathGamesStage7Ui {
  stage7BannerTitle: string;
  stage7BannerSub: string;
  // Shapes 2D
  shapePromptSides: string;
  sidesWord: string;
  shapes: {
    triangle: string;
    square: string;
    rectangle: string;
    pentagon: string;
    hexagon: string;
    heptagon: string;
    octagon: string;
    circle: string;
  };
  // Solids 3D
  solidPrompt: string;
  solids: {
    cube: string;
    cylinder: string;
    cone: string;
    pyramid: string;
  };
  // Protractor
  anglePrompt: string;
  acuteLabel: string;
  rightLabel: string;
  obtuseLabel: string;
  straightLabel: string;
  checkLabel: string;
  clearLabel: string;
  // Symmetry
  symmetryPrompt: string;
  // Sorter
  classifyPrompt: string;
  classes: {
    rightTri: string;
    acuteTri: string;
    obtuseTri: string;
    equilateralTri: string;
    isoscelesTri: string;
    scaleneTri: string;
    squareQuad: string;
    rectQuad: string;
    rhombusQuad: string;
    trapezoidQuad: string;
    parallelogramQuad: string;
  };
}

export const MATH_GAMES_STAGE7_UI: Partial<Record<LocaleCode, MathGamesStage7Ui>> & { en: MathGamesStage7Ui } = {
  it: IT_STAGE7_UI,
  bn: BN_STAGE7_UI,
  id: ID_STAGE7_UI,
  en: {
    stage7BannerTitle: "Interactive Math Games — Stages 1–7 (35 Playable Games)",
    stage7BannerSub: "New in Stage 7: 2D Shape Monsters, 3D Solids & Nets, Interactive Protractor, Symmetry Mirror & Triangle/Quadrilateral Sorter.",
    shapePromptSides: "Feed the monster with:",
    sidesWord: "sides",
    shapes: { triangle: "Triangle", square: "Square", rectangle: "Rectangle", pentagon: "Pentagon", hexagon: "Hexagon", heptagon: "Heptagon", octagon: "Octagon", circle: "Circle" },
    solidPrompt: "Which 3D solid folds from this net?",
    solids: { cube: "Cube", cylinder: "Cylinder", cone: "Cone", pyramid: "Square Pyramid" },
    anglePrompt: "Move the protractor ray to set:",
    acuteLabel: "Acute (< 90°)",
    rightLabel: "Right (90°)",
    obtuseLabel: "Obtuse (> 90°)",
    straightLabel: "Straight (180°)",
    checkLabel: "Check",
    clearLabel: "Clear",
    symmetryPrompt: "Mirror the blue pattern across the dashed line:",
    classifyPrompt: "Classify this polygon:",
    classes: {
      rightTri: "Right Triangle",
      acuteTri: "Acute Triangle",
      obtuseTri: "Obtuse Triangle",
      equilateralTri: "Equilateral",
      isoscelesTri: "Isosceles",
      scaleneTri: "Scalene",
      squareQuad: "Square",
      rectQuad: "Rectangle",
      rhombusQuad: "Rhombus",
      trapezoidQuad: "Trapezoid",
      parallelogramQuad: "Parallelogram",
    },
  },
  ar: {
    stage7BannerTitle: "ألعاب الرياضيات التفاعلية — المراحل 1–7 (35 لعبة)",
    stage7BannerSub: "جديد المرحلة 7: وحوش الأشكال 2D، مستكشف المجسمات 3D، المنقلة التفاعلية، مرآة التماثل، وتصنيف المثلثات والأشكال الرباعية.",
    shapePromptSides: "اختر وحش الشكل الذي له:",
    sidesWord: "أضلاع",
    shapes: { triangle: "مثلث", square: "مربع", rectangle: "مستطيل", pentagon: "خماسي", hexagon: "سداسي", heptagon: "سباعي", octagon: "ثماني", circle: "دائرة" },
    solidPrompt: "أي مجسم ثلاثي الأبعاد يتكوّن من هذه الشبكة؟",
    solids: { cube: "مكعب", cylinder: "أسطوانة", cone: "مخروط", pyramid: "هرم رباعي" },
    anglePrompt: "حرّك شعاع المنقلة لتشكيل الزاوية:",
    acuteLabel: "حادة (< 90°)",
    rightLabel: "قائمة (90°)",
    obtuseLabel: "منفرجة (> 90°)",
    straightLabel: "مستقيمة (180°)",
    checkLabel: "تحقق",
    clearLabel: "مسح",
    symmetryPrompt: "أكمل انعكاس النمط الأزرق عبر محور التماثل:",
    classifyPrompt: "صنّف هذا المضلع بدقة:",
    classes: {
      rightTri: "مثلث قائم الزاوية",
      acuteTri: "مثلث حاد الزوايا",
      obtuseTri: "مثلث منفرج الزاوية",
      equilateralTri: "متساوي الأضلاع",
      isoscelesTri: "متساوي الساقين",
      scaleneTri: "مختلف الأضلاع",
      squareQuad: "مربع",
      rectQuad: "مستطيل",
      rhombusQuad: "معين",
      trapezoidQuad: "شبه منحرف",
      parallelogramQuad: "متوازي أضلاع",
    },
  },
  es: {
    stage7BannerTitle: "Juegos Matemáticos — Etapas 1–7 (35 Juegos)",
    stage7BannerSub: "Nuevo Etapa 7: Figuras 2D, Sólidos 3D, Transportador, Simetría y Clasificación de Triángulos y Cuadriláteros.",
    shapePromptSides: "Elige el monstruo con:",
    sidesWord: "lados",
    shapes: { triangle: "Triángulo", square: "Cuadrado", rectangle: "Rectángulo", pentagon: "Pentágono", hexagon: "Hexágono", heptagon: "Heptágono", octagon: "Octágono", circle: "Círculo" },
    solidPrompt: "¿Qué sólido 3D forma este desarrollo?",
    solids: { cube: "Cubo", cylinder: "Cilindro", cone: "Cono", pyramid: "Pirámide" },
    anglePrompt: "Ajusta el transportador a:",
    acuteLabel: "Agudo (< 90°)",
    rightLabel: "Recto (90°)",
    obtuseLabel: "Obtuso (> 90°)",
    straightLabel: "Llano (180°)",
    checkLabel: "Comprobar",
    clearLabel: "Borrar",
    symmetryPrompt: "Refleja el patrón azul respecto al eje:",
    classifyPrompt: "Clasifica este polígono:",
    classes: { rightTri: "T. Rectángulo", acuteTri: "T. Acutángulo", obtuseTri: "T. Obtusángulo", equilateralTri: "Equilátero", isoscelesTri: "Isósceles", scaleneTri: "Escaleno", squareQuad: "Cuadrado", rectQuad: "Rectángulo", rhombusQuad: "Rombo", trapezoidQuad: "Trapecio", parallelogramQuad: "Paralelogramo" },
  },
  fr: {
    stage7BannerTitle: "Jeux de Maths — Étapes 1–7 (35 Jeux)",
    stage7BannerSub: "Nouveau Étape 7 : Formes 2D, Solides 3D, Rapporteur, Symétrie et Triangles/Quadrilatères.",
    shapePromptSides: "Choisis le monstre à :",
    sidesWord: "côtés",
    shapes: { triangle: "Triangle", square: "Carré", rectangle: "Rectangle", pentagon: "Pentagone", hexagon: "Hexagone", heptagon: "Heptagone", octagon: "Octogone", circle: "Cercle" },
    solidPrompt: "Quel solide 3D correspond à ce patron ?",
    solids: { cube: "Cube", cylinder: "Cylindre", cone: "Cône", pyramid: "Pyramide" },
    anglePrompt: "Règle le rapporteur sur :",
    acuteLabel: "Aigu (< 90°)",
    rightLabel: "Droit (90°)",
    obtuseLabel: "Obtus (> 90°)",
    straightLabel: "Plat (180°)",
    checkLabel: "Vérifier",
    clearLabel: "Effacer",
    symmetryPrompt: "Complète le symétrique du motif bleu :",
    classifyPrompt: "Classe ce polygone :",
    classes: { rightTri: "T. Rectangle", acuteTri: "T. Aigu", obtuseTri: "T. Obtus", equilateralTri: "Équilatéral", isoscelesTri: "Isocèle", scaleneTri: "Scalène", squareQuad: "Carré", rectQuad: "Rectangle", rhombusQuad: "Losange", trapezoidQuad: "Trapèze", parallelogramQuad: "Parallélogramme" },
  },
  de: {
    stage7BannerTitle: "Mathe-Spiele — Stufen 1–7 (35 Spiele)",
    stage7BannerSub: "Neu Stufe 7: 2D-Formen, 3D-Körper & Netze, Winkelmesser, Symmetrie & Dreiecke/Vierecke.",
    shapePromptSides: "Wähle das Monster mit:",
    sidesWord: "Seiten",
    shapes: { triangle: "Dreieck", square: "Quadrat", rectangle: "Rechteck", pentagon: "Fünfeck", hexagon: "Sechseck", heptagon: "Siebeneck", octagon: "Achteck", circle: "Kreis" },
    solidPrompt: "Welcher 3D-Körper entsteht aus diesem Netz?",
    solids: { cube: "Würfel", cylinder: "Zylinder", cone: "Kegel", pyramid: "Pyramide" },
    anglePrompt: "Stelle den Winkelmesser auf:",
    acuteLabel: "Spitz (< 90°)",
    rightLabel: "Recht (90°)",
    obtuseLabel: "Stumpf (> 90°)",
    straightLabel: "Gestreckt (180°)",
    checkLabel: "Prüfen",
    clearLabel: "Löschen",
    symmetryPrompt: "Spiegle das blaue Muster an der Achse:",
    classifyPrompt: "Bestimme dieses Vieleck:",
    classes: { rightTri: "Rechtwinklig", acuteTri: "Spitzwinklig", obtuseTri: "Stumpfwinklig", equilateralTri: "Gleichseitig", isoscelesTri: "Gleichschenklig", scaleneTri: "Ungleichseitig", squareQuad: "Quadrat", rectQuad: "Rechteck", rhombusQuad: "Raute", trapezoidQuad: "Trapez", parallelogramQuad: "Parallelogramm" },
  },
  pt: {
    stage7BannerTitle: "Jogos de Matemática — Etapas 1–7 (35 Jogos)",
    stage7BannerSub: "Novo Etapa 7: Formas 2D, Sólidos 3D, Transferidor, Simetria e Triângulos/Quadriláteros.",
    shapePromptSides: "Escolha o monstro com:",
    sidesWord: "lados",
    shapes: { triangle: "Triângulo", square: "Quadrado", rectangle: "Retângulo", pentagon: "Pentágono", hexagon: "Hexágono", heptagon: "Heptágono", octagon: "Octógono", circle: "Círculo" },
    solidPrompt: "Qual sólido 3D forma esta planificação?",
    solids: { cube: "Cubo", cylinder: "Cilindro", cone: "Cone", pyramid: "Pirâmide" },
    anglePrompt: "Ajuste o transferidor para:",
    acuteLabel: "Agudo (< 90°)",
    rightLabel: "Reto (90°)",
    obtuseLabel: "Obtuso (> 90°)",
    straightLabel: "Raso (180°)",
    checkLabel: "Verificar",
    clearLabel: "Limpar",
    symmetryPrompt: "Espelhe o padrão azul na grade:",
    classifyPrompt: "Classifique este polígono:",
    classes: { rightTri: "T. Retângulo", acuteTri: "T. Acutângulo", obtuseTri: "T. Obtusângulo", equilateralTri: "Equilátero", isoscelesTri: "Isósceles", scaleneTri: "Escaleno", squareQuad: "Quadrado", rectQuad: "Retângulo", rhombusQuad: "Losango", trapezoidQuad: "Trapézio", parallelogramQuad: "Paralelogramo" },
  },
  "pt-pt": {
    stage7BannerTitle: "Jogos de Matemática — Etapas 1–7 (35 Jogos)",
    stage7BannerSub: "Novo Etapa 7: Formas 2D, Sólidos 3D, Transferidor, Simetria e Triângulos/Quadriláteros.",
    shapePromptSides: "Escolhe o monstro com:",
    sidesWord: "lados",
    shapes: { triangle: "Triângulo", square: "Quadrado", rectangle: "Retângulo", pentagon: "Pentágono", hexagon: "Hexágono", heptagon: "Heptágono", octagon: "Octógono", circle: "Círculo" },
    solidPrompt: "Que sólido 3D se forma com esta planificação?",
    solids: { cube: "Cubo", cylinder: "Cilindro", cone: "Cone", pyramid: "Pirâmide" },
    anglePrompt: "Ajusta o transferidor para:",
    acuteLabel: "Agudo (< 90°)",
    rightLabel: "Reto (90°)",
    obtuseLabel: "Obtuso (> 90°)",
    straightLabel: "Raso (180°)",
    checkLabel: "Verificar",
    clearLabel: "Limpar",
    symmetryPrompt: "Reflete o padrão azul no eixo:",
    classifyPrompt: "Classifica este polígono:",
    classes: { rightTri: "T. Retângulo", acuteTri: "T. Acutângulo", obtuseTri: "T. Obtusângulo", equilateralTri: "Equilátero", isoscelesTri: "Isósceles", scaleneTri: "Escaleno", squareQuad: "Quadrado", rectQuad: "Retângulo", rhombusQuad: "Losango", trapezoidQuad: "Trapézio", parallelogramQuad: "Paralelogramo" },
  },
  tr: {
    stage7BannerTitle: "Matematik Oyunları — Aşama 1–7 (35 Oyun)",
    stage7BannerSub: "7. Aşama yeni: 2B Şekiller, 3B Cisimler, İletki, Simetri Aynası ve Üçgen/Dörtgen Sınıflandırma.",
    shapePromptSides: "Şu kenar sayılı canavarı seç:",
    sidesWord: "kenar",
    shapes: { triangle: "Üçgen", square: "Kare", rectangle: "Dikdörtgen", pentagon: "Beşgen", hexagon: "Altıgen", heptagon: "Yedigen", octagon: "Sekizgen", circle: "Daire" },
    solidPrompt: "Bu açınımdan hangi 3B cisim oluşur?",
    solids: { cube: "Küp", cylinder: "Silindir", cone: "Koni", pyramid: "Piramit" },
    anglePrompt: "İletkiyi şu açıya ayarlayın:",
    acuteLabel: "Dar (< 90°)",
    rightLabel: "Dik (90°)",
    obtuseLabel: "Geniş (> 90°)",
    straightLabel: "Doğru (180°)",
    checkLabel: "Kontrol Et",
    clearLabel: "Temizle",
    symmetryPrompt: "Mavi şekli kesik çizgiye göre yansıt:",
    classifyPrompt: "Bu çokgeni sınıflandırın:",
    classes: { rightTri: "Dik Üçgen", acuteTri: "Dar Açılı", obtuseTri: "Geniş Açılı", equilateralTri: "Eşkenar", isoscelesTri: "İkizkenar", scaleneTri: "Çeşitkenar", squareQuad: "Kare", rectQuad: "Dikdörtgen", rhombusQuad: "Eşkenar Dörtgen", trapezoidQuad: "Yamuk", parallelogramQuad: "Paralelkenar" },
  },
  zh: {
    stage7BannerTitle: "互动数学游戏 — 第 1–7 阶段（35 款）",
    stage7BannerSub: "第 7 阶段新增：平面图形怪兽、立体展开图、互动量角器、对称镜像与三角形/四边形分类。",
    shapePromptSides: "选出对应边数的小怪兽：",
    sidesWord: "条边",
    shapes: { triangle: "三角形", square: "正方形", rectangle: "长方形", pentagon: "五边形", hexagon: "六边形", heptagon: "七边形", octagon: "八边形", circle: "圆形" },
    solidPrompt: "该展开图能折成哪个立体图形？",
    solids: { cube: "正方体", cylinder: "圆柱", cone: "圆锥", pyramid: "四棱锥" },
    anglePrompt: "拖动量角器指针设置为：",
    acuteLabel: "锐角 (< 90°)",
    rightLabel: "直角 (90°)",
    obtuseLabel: "钝角 (> 90°)",
    straightLabel: "平角 (180°)",
    checkLabel: "检查",
    clearLabel: "清空",
    symmetryPrompt: "沿虚线镜像补全蓝色图案：",
    classifyPrompt: "给这个多边形分类：",
    classes: { rightTri: "直角三角形", acuteTri: "锐角三角形", obtuseTri: "钝角三角形", equilateralTri: "等边三角形", isoscelesTri: "等腰三角形", scaleneTri: "不等边三角形", squareQuad: "正方形", rectQuad: "长方形", rhombusQuad: "菱形", trapezoidQuad: "梯形", parallelogramQuad: "平行四边形" },
  },
  ru: {
    stage7BannerTitle: "Математические игры — Этапы 1–7 (35 игр)",
    stage7BannerSub: "Этап 7: 2D-монстры, 3D-развёртки, транспортир, зеркало симметрии и классификация треугольников/четырёхугольников.",
    shapePromptSides: "Выберите фигуру с числом сторон:",
    sidesWord: "сторон",
    shapes: { triangle: "Треугольник", square: "Квадрат", rectangle: "Прямоугольник", pentagon: "Пятиугольник", hexagon: "Шестиугольник", heptagon: "Семиугольник", octagon: "Восьмиугольник", circle: "Круг" },
    solidPrompt: "Какое 3D-тело сложится из этой развёртки?",
    solids: { cube: "Куб", cylinder: "Цилиндр", cone: "Конус", pyramid: "Пирамида" },
    anglePrompt: "Установите угол на транспортире:",
    acuteLabel: "Острый (< 90°)",
    rightLabel: "Прямой (90°)",
    obtuseLabel: "Тупой (> 90°)",
    straightLabel: "Развёрнутый (180°)",
    checkLabel: "Проверить",
    clearLabel: "Очистить",
    symmetryPrompt: "Отразите синий узор относительно оси:",
    classifyPrompt: "Определите тип многоугольника:",
    classes: { rightTri: "Прямоугольный", acuteTri: "Остроугольный", obtuseTri: "Тупоугольный", equilateralTri: "Равносторонний", isoscelesTri: "Равнобедренный", scaleneTri: "Разносторонний", squareQuad: "Квадрат", rectQuad: "Прямоугольник", rhombusQuad: "Ромб", trapezoidQuad: "Трапеция", parallelogramQuad: "Параллелограмм" },
  },
  hi: {
    stage7BannerTitle: "गणित खेल — चरण 1–7 (35 खेल)",
    stage7BannerSub: "चरण 7 नया: 2D आकृतियाँ, 3D ठोस व जाल, चांदा, सममिति दर्पण और त्रिभुज/चतुर्भुज वर्गीकरण।",
    shapePromptSides: "इस भुजा संख्या वाली आकृति चुनें:",
    sidesWord: "भुजाएँ",
    shapes: { triangle: "त्रिभुज", square: "वर्ग", rectangle: "आयत", pentagon: "पंचभुज", hexagon: "षट्भुज", heptagon: "सप्तभुज", octagon: "अष्टभुज", circle: "वृत्त" },
    solidPrompt: "इस जाल (Net) से कौन-सा 3D ठोस बनेगा?",
    solids: { cube: "घन", cylinder: "बेलन", cone: "शंकु", pyramid: "पिरामिड" },
    anglePrompt: "चांदे से यह कोण बनाएँ:",
    acuteLabel: "न्यून कोण (< 90°)",
    rightLabel: "समकोण (90°)",
    obtuseLabel: "अधिक कोण (> 90°)",
    straightLabel: "सरल कोण (180°)",
    checkLabel: "जाँचें",
    clearLabel: "साफ़ करें",
    symmetryPrompt: "रेखा के दूसरी ओर नीले पैटर्न का दर्पण भाग भरें:",
    classifyPrompt: "इस बहुभुज की पहचान करें:",
    classes: { rightTri: "समकोण त्रिभुज", acuteTri: "न्यूनकोण त्रिभुज", obtuseTri: "अधिककोण त्रिभुज", equilateralTri: "समबाहु", isoscelesTri: "समद्विबाहु", scaleneTri: "विषमबाहु", squareQuad: "वर्ग", rectQuad: "आयत", rhombusQuad: "समचतुर्भुज", trapezoidQuad: "समलंब", parallelogramQuad: "समांतर चतुर्भुज" },
  },
  ja: {
    stage7BannerTitle: "算数ゲーム — ステージ 1–7（35種類）",
    stage7BannerSub: "ステージ7新登場：2D図形モンスター・3D展開図・分度器・対称ミラー・三角形と四角形の分類。",
    shapePromptSides: "この辺の数のモンスターを選ぼう:",
    sidesWord: "辺",
    shapes: { triangle: "三角形", square: "正方形", rectangle: "長方形", pentagon: "五角形", hexagon: "六角形", heptagon: "七角形", octagon: "八角形", circle: "円" },
    solidPrompt: "この展開図からできる立体は？",
    solids: { cube: "立方体", cylinder: "円柱", cone: "円すい", pyramid: "四角すい" },
    anglePrompt: "分度器を動かして作ろう:",
    acuteLabel: "鋭角 (< 90°)",
    rightLabel: "直角 (90°)",
    obtuseLabel: "鈍角 (> 90°)",
    straightLabel: "平角 (180°)",
    checkLabel: "確認",
    clearLabel: "クリア",
    symmetryPrompt: "点線に対称になるよう右側を塗ろう:",
    classifyPrompt: "この図形を分類しよう:",
    classes: { rightTri: "直角三角形", acuteTri: "鋭角三角形", obtuseTri: "鈍角三角形", equilateralTri: "正三角形", isoscelesTri: "二等辺三角形", scaleneTri: "不等辺三角形", squareQuad: "正方形", rectQuad: "長方形", rhombusQuad: "ひし形", trapezoidQuad: "台形", parallelogramQuad: "平行四辺形" },
  },
  ko: {
    stage7BannerTitle: "수학 게임 — 단계 1–7 (35종)",
    stage7BannerSub: "단계 7 신규: 2D 도형·3D 전개도·각도기·대칭 거울·삼각형과 사각형 분류.",
    shapePromptSides: "이 변 개수의 몬스터를 고르세요:",
    sidesWord: "변",
    shapes: { triangle: "삼각형", square: "정사각형", rectangle: "직사각형", pentagon: "오각형", hexagon: "육각형", heptagon: "칠각형", octagon: "팔각형", circle: "원" },
    solidPrompt: "이 전개도로 만들어지는 입체도형은?",
    solids: { cube: "정육면체", cylinder: "원기둥", cone: "원뿔", pyramid: "사각뿔" },
    anglePrompt: "각도기를 움직여 만드세요:",
    acuteLabel: "예각 (< 90°)",
    rightLabel: "직각 (90°)",
    obtuseLabel: "둔각 (> 90°)",
    straightLabel: "평각 (180°)",
    checkLabel: "확인",
    clearLabel: "지우기",
    symmetryPrompt: "점선에 대칭이 되게 오른쪽을 칠하세요:",
    classifyPrompt: "이 도형을 분류하세요:",
    classes: { rightTri: "직각삼각형", acuteTri: "예각삼각형", obtuseTri: "둔각삼각형", equilateralTri: "정삼각형", isoscelesTri: "이등변삼각형", scaleneTri: "부등변삼각형", squareQuad: "정사각형", rectQuad: "직사각형", rhombusQuad: "마름모", trapezoidQuad: "사다리꼴", parallelogramQuad: "평행사변형" },
  },
};
