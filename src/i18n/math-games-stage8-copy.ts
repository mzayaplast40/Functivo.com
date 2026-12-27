import { IT_STAGE8_UI } from "@/i18n/it-math-games-ui";
import { BN_STAGE8_UI } from "@/i18n/bn-math-games-ui";
import { ID_STAGE8_UI } from "@/i18n/id-math-games-ui";
import type { LocaleCode } from "@/i18n/translations";
import type { GameTranslation } from "@/i18n/games-copy";

export const MATH_GAMES_STAGE8_SLUGS = [
  "perimeter-area-grid-builder",
  "triangle-circle-area-lab",
  "volume-packer-3d",
  "pythagorean-theorem-visual",
  "parallel-lines-transversals",
] as const;

export type MathGameStage8Slug = (typeof MATH_GAMES_STAGE8_SLUGS)[number];

export const MATH_GAMES_STAGE8_AR: Record<MathGameStage8Slug, GameTranslation> = {
  "perimeter-area-grid-builder": {
    title: "مهندس المحيط والمساحة",
    category: "ألعاب رياضيات تفاعلية",
    description: "صمّم أشكالًا هندسية على شبكة المربعات لتحقيق المساحة والمحيط المطلوبين بدقة.",
  },
  "triangle-circle-area-lab": {
    title: "مساحة المثلث والدائرة",
    category: "ألعاب رياضيات تفاعلية",
    description: "احسب مساحة المثلث والدائرة بأبعاد تفاعلية متغيرة وتعلّم القوانين بصريًا.",
  },
  "volume-packer-3d": {
    title: "مكعبات الحجم للمنشور والأسطوانة",
    category: "ألعاب رياضيات تفاعلية",
    description: "املأ المنشور المستطيل والأسطوانة بوحدات مكعبة وطبقات لحساب الحجم بدقة.",
  },
  "pythagorean-theorem-visual": {
    title: "مثلث فيثاغورس التفاعلي",
    category: "ألعاب رياضيات تفاعلية",
    description: "استكشف إثبات فيثاغورس البصري بالمربعات واحسب طول الوتر أو الضلع المجهول.",
  },
  "parallel-lines-transversals": {
    title: "مستكشف التوازي والزوايا المتبادلة",
    category: "ألعاب رياضيات تفاعلية",
    description: "أوجد قياس الزوايا المتبادلة والمتناظرة والمتكاملة بين خطين متوازيين وقاطع.",
  },
};

export const MATH_GAMES_STAGE8_META: Partial<Record<LocaleCode, Record<string, GameTranslation>>> = {
  es: {
    "perimeter-area-grid-builder": { title: "Constructor de Perímetro y Área", category: "Juegos Matemáticos", description: "Construye figuras en la cuadrícula para lograr el área y perímetro indicados." },
    "triangle-circle-area-lab": { title: "Área del Triángulo y Círculo", category: "Juegos Matemáticos", description: "Calcula áreas con base, altura y radio visuales e interactivos." },
    "volume-packer-3d": { title: "Cubos de Volumen 3D", category: "Juegos Matemáticos", description: "Calcula el volumen de prismas y cilindros apilando capas de unidades cúbicas." },
    "pythagorean-theorem-visual": { title: "Teorema de Pitágoras Visual", category: "Juegos Matemáticos", description: "Demuestra y halla la hipotenusa o cateto usando cuadrados sobre el triángulo." },
    "parallel-lines-transversals": { title: "Rectas Paralelas y Secante", category: "Juegos Matemáticos", description: "Encuentra ángulos alternos, correspondientes y suplementarios." },
  },
  fr: {
    "perimeter-area-grid-builder": { title: "Architecte Aire & Périmètre", category: "Jeux de Maths", description: "Construis des figures sur la grille pour obtenir l'aire et le périmètre demandés." },
    "triangle-circle-area-lab": { title: "Aire du Triangle et du Disque", category: "Jeux de Maths", description: "Calcule les aires avec base, hauteur et rayon interactifs." },
    "volume-packer-3d": { title: "Cubes de Volume 3D", category: "Jeux de Maths", description: "Empile des unités cubiques pour mesurer le volume des prismes et cylindres." },
    "pythagorean-theorem-visual": { title: "Théorème de Pythagore Visuel", category: "Jeux de Maths", description: "Visualise a² + b² = c² et calcule le côté manquant du triangle rectangle." },
    "parallel-lines-transversals": { title: "Parallèles et Sécante", category: "Jeux de Maths", description: "Détermine les angles alternes, correspondants et supplémentaires." },
  },
  de: {
    "perimeter-area-grid-builder": { title: "Umfang- & Flächen-Architekt", category: "Mathe-Spiele", description: "Baue Formen im Gitter mit genau vorgegebenem Umfang und Flächeninhalt." },
    "triangle-circle-area-lab": { title: "Dreiecks- & Kreisfläche", category: "Mathe-Spiele", description: "Berechne Flächen anschaulich mit Grundseite, Höhe und Radius." },
    "volume-packer-3d": { title: "3D-Volumen-Packer", category: "Mathe-Spiele", description: "Bestimme das Volumen von Quadern und Zylindern mit Einheitswürfeln." },
    "pythagorean-theorem-visual": { title: "Satz des Pythagoras visuell", category: "Mathe-Spiele", description: "Beweise und berechne Hypotenuse oder Kathete mit farbigen Quadraten." },
    "parallel-lines-transversals": { title: "Parallelen & Wechselwinkel", category: "Mathe-Spiele", description: "Finde fehlende Wechsel-, Stufen- und Nebenwinkel an Parallelen." },
  },
  pt: {
    "perimeter-area-grid-builder": { title: "Arquiteto de Área e Perímetro", category: "Jogos de Matemática", description: "Monte figuras na grade com área e perímetro exatos." },
    "triangle-circle-area-lab": { title: "Área do Triângulo e Círculo", category: "Jogos de Matemática", description: "Calcule áreas visualmente usando base, altura e raio." },
    "volume-packer-3d": { title: "Empacotador de Volume 3D", category: "Jogos de Matemática", description: "Empilhe cubos unitários para calcular o volume de prismas e cilindros." },
    "pythagorean-theorem-visual": { title: "Teorema de Pitágoras Visual", category: "Jogos de Matemática", description: "Explore quadrados visuais e encontre a hipotenusa do triângulo retângulo." },
    "parallel-lines-transversals": { title: "Paralelas e Transversal", category: "Jogos de Matemática", description: "Descubra ângulos alternos, correspondentes e suplementares." },
  },
  "pt-pt": {
    "perimeter-area-grid-builder": { title: "Arquiteto de Área e Perímetro", category: "Jogos de Matemática", description: "Constrói figuras na grelha para atingir a área e perímetro pedidos." },
    "triangle-circle-area-lab": { title: "Área do Triângulo e Círculo", category: "Jogos de Matemática", description: "Calcula áreas com base, altura e raio interativos." },
    "volume-packer-3d": { title: "Volume 3D com Cubos", category: "Jogos de Matemática", description: "Preenche prismas e cilindros para calcular o volume." },
    "pythagorean-theorem-visual": { title: "Teorema de Pitágoras Visual", category: "Jogos de Matemática", description: "Visualiza a² + b² = c² e calcula o lado desconhecido." },
    "parallel-lines-transversals": { title: "Paralelas e Transversal", category: "Jogos de Matemática", description: "Identifica ângulos alternos, correspondentes e suplementares." },
  },
  tr: {
    "perimeter-area-grid-builder": { title: "Çevre ve Alan Mimarı", category: "Matematik Oyunları", description: "Kareli ızgarada hedef çevre ve alana sahip şekiller oluşturun." },
    "triangle-circle-area-lab": { title: "Üçgen ve Daire Alan Laboratuvarı", category: "Matematik Oyunları", description: "Taban, yükseklik ve yarıçapla alanları görsel olarak hesaplayın." },
    "volume-packer-3d": { title: "3B Hacim Küpleri", category: "Matematik Oyunları", description: "Prizma ve silindirlerin hacmini birim küplerle bulun." },
    "pythagorean-theorem-visual": { title: "Görsel Pisagor Teoremi", category: "Matematik Oyunları", description: "Renkli karelerle a² + b² = c² bağlantısını keşfedip hipotenüsü bulun." },
    "parallel-lines-transversals": { title: "Paralel Doğrular ve Kesen", category: "Matematik Oyunları", description: "İç ters, yöndeş ve bütünler açıları hesaplayın." },
  },
  zh: {
    "perimeter-area-grid-builder": { title: "周长与面积网格工程师", category: "互动数学游戏", description: "在方格纸上搭出符合指定面积与周长的几何图形。" },
    "triangle-circle-area-lab": { title: "三角形与圆面积实验室", category: "互动数学游戏", description: "直观使用底、高和半径计算三角形与圆的面积。" },
    "volume-packer-3d": { title: "立体体积积木箱", category: "互动数学游戏", description: "用单位小正方体填充长方体和圆柱以计算体积。" },
    "pythagorean-theorem-visual": { title: "可视化勾股定理", category: "互动数学游戏", description: "借助三边正方形面积直观验证并求解直角三角形斜边。" },
    "parallel-lines-transversals": { title: "平行线与截线角探索", category: "互动数学游戏", description: "找出内错角、同位角和互补角的准确度数。" },
  },
  ru: {
    "perimeter-area-grid-builder": { title: "Инженер периметра и площади", category: "Математические игры", description: "Стройте фигуры по клеткам с заданными площадью и периметром." },
    "triangle-circle-area-lab": { title: "Площадь треугольника и круга", category: "Математические игры", description: "Вычисляйте площади по основанию, высоте и радиусу." },
    "volume-packer-3d": { title: "3D-объём из кубиков", category: "Математические игры", description: "Заполняйте призмы и цилиндры единичными кубами для расчёта объёма." },
    "pythagorean-theorem-visual": { title: "Теорема Пифагора наглядно", category: "Математические игры", description: "Изучите доказательство квадратами и найдите гипотенузу." },
    "parallel-lines-transversals": { title: "Параллельные прямые и секущая", category: "Математические игры", description: "Определяйте накрест лежащие, соответственные и смежные углы." },
  },
  hi: {
    "perimeter-area-grid-builder": { title: "परिमाप और क्षेत्रफल निर्माता", category: "गणित खेल", description: "ग्रिड पर निश्चित क्षेत्रफल व परिमाप वाली आकृतियाँ बनाएँ।" },
    "triangle-circle-area-lab": { title: "त्रिभुज और वृत्त क्षेत्रफल प्रयोगशाला", category: "गणित खेल", description: "आधार, ऊँचाई और त्रिज्या की मदद से क्षेत्रफल निकालें।" },
    "volume-packer-3d": { title: "3D आयतन घन पैकर", category: "गणित खेल", description: "प्रिज़्म व बेलन का आयतन इकाई घनों से गिनकर निकालें।" },
    "pythagorean-theorem-visual": { title: "दृश्य पाइथागोरस प्रमेय", category: "गणित खेल", description: "रंगीन वर्गों के साथ कर्ण या अज्ञात भुजा ज्ञात करें।" },
    "parallel-lines-transversals": { title: "समांतर रेखाएँ और तिर्यक रेखा", category: "गणित खेल", description: "एकांतर, संगत और संपूरक कोणों का माप खोजें।" },
  },
  ja: {
    "perimeter-area-grid-builder": { title: "周囲と面積の設計士", category: "算数ゲーム", description: "方眼グリッドで指定された面積と周囲の図形を作ろう。" },
    "triangle-circle-area-lab": { title: "三角形と円の面積ラボ", category: "算数ゲーム", description: "底辺・高さ・半径から面積を視覚的に計算しよう。" },
    "volume-packer-3d": { title: "3D体積キューブパッカー", category: "算数ゲーム", description: "立方体ブロックを積んで角柱や円柱の体積を求めよう。" },
    "pythagorean-theorem-visual": { title: "三平方の定理ビジュアル", category: "算数ゲーム", description: "正方形で面積を確認しながら斜辺の長さを求めよう。" },
    "parallel-lines-transversals": { title: "平行線と錯角・同位角", category: "算数ゲーム", description: "錯角・同位角・補角から未知の角度を当てよう。" },
  },
  ko: {
    "perimeter-area-grid-builder": { title: "둘레와 넓이 설계사", category: "수학 게임", description: "모눈 격자에 지정된 넓이와 둘레의 도형을 만드세요." },
    "triangle-circle-area-lab": { title: "삼각형과 원의 넓이 랩", category: "수학 게임", description: "밑변·높이·반지름으로 넓이를 시각적으로 계산하세요." },
    "volume-packer-3d": { title: "3D 부피 큐브 패커", category: "수학 게임", description: "정육면체 블록을 쌓아 기둥의 부피를 구하세요." },
    "pythagorean-theorem-visual": { title: "피타고라스 정리 비주얼", category: "수학 게임", description: "정사각형 넓이를 확인하며 빗변 길이를 구하세요." },
    "parallel-lines-transversals": { title: "평행선과 엇각·동위각", category: "수학 게임", description: "엇각·동위각·보각으로 미지의 각을 찾아보세요." },
  },
};

export interface MathGamesStage8Ui {
  stage8BannerTitle: string;
  stage8BannerSub: string;
  // Perimeter & Area
  paPrompt: string;
  areaLabel: string;
  perimeterLabel: string;
  // Triangle & Circle
  tcPrompt: string;
  // Volume
  volPrompt: string;
  layersLabel: string;
  // Pythagorean
  pythPrompt: string;
  // Parallel lines
  transPrompt: string;
  altInterior: string;
  corresponding: string;
  supplementary: string;
  checkLabel: string;
  clearLabel: string;
}

export const MATH_GAMES_STAGE8_UI: Partial<Record<LocaleCode, MathGamesStage8Ui>> & { en: MathGamesStage8Ui } = {
  it: IT_STAGE8_UI,
  bn: BN_STAGE8_UI,
  id: ID_STAGE8_UI,
  en: {
    stage8BannerTitle: "Interactive Math Games — Stages 1–8 (40 Playable Games)",
    stage8BannerSub: "New in Stage 8: Perimeter & Area Grid, Triangle & Circle Area, 3D Volume Packer, Pythagorean Visual & Parallel Lines Angles.",
    paPrompt: "Paint squares on the grid to build:",
    areaLabel: "Area",
    perimeterLabel: "Perimeter",
    tcPrompt: "Calculate the exact area:",
    volPrompt: "Find the total volume (unit cubes):",
    layersLabel: "layers",
    pythPrompt: "Solve the missing side using a² + b² = c²:",
    transPrompt: "Find the unknown angle x:",
    altInterior: "Alternate interior (=)",
    corresponding: "Corresponding (=)",
    supplementary: "Supplementary (180° − θ)",
    checkLabel: "Check",
    clearLabel: "Clear",
  },
  ar: {
    stage8BannerTitle: "ألعاب الرياضيات التفاعلية — المراحل 1–8 (40 لعبة)",
    stage8BannerSub: "جديد المرحلة 8: مهندس المحيط والمساحة، مساحة المثلث والدائرة، مكعبات الحجم 3D، مثلث فيثاغورس، ومستكشف التوازي والزوايا.",
    paPrompt: "لوّن مربعات الشبكة لبناء شكل يحقق:",
    areaLabel: "المساحة",
    perimeterLabel: "المحيط",
    tcPrompt: "احسب المساحة الدقيقة للشكل:",
    volPrompt: "أوجد الحجم الكلي (وحدات مكعبة):",
    layersLabel: "طبقات",
    pythPrompt: "أوجد الضلع المجهول عبر a² + b² = c²:",
    transPrompt: "أوجد قياس الزاوية المجهولة x:",
    altInterior: "متبادلة داخليًا (=)",
    corresponding: "متناظرة (=)",
    supplementary: "متكاملة (180° − θ)",
    checkLabel: "تحقق",
    clearLabel: "مسح",
  },
  es: {
    stage8BannerTitle: "Juegos Matemáticos — Etapas 1–8 (40 Juegos)",
    stage8BannerSub: "Nuevo Etapa 8: Área/Perímetro, Triángulo y Círculo, Volumen 3D, Pitágoras y Rectas Paralelas.",
    paPrompt: "Pinta cuadrados para lograr:",
    areaLabel: "Área", perimeterLabel: "Perímetro",
    tcPrompt: "Calcula el área exacta:",
    volPrompt: "Halla el volumen total (u³):", layersLabel: "capas",
    pythPrompt: "Halla el lado usando a² + b² = c²:",
    transPrompt: "Halla el ángulo desconocido x:",
    altInterior: "Alternos internos (=)", corresponding: "Correspondientes (=)", supplementary: "Suplementarios (180° − θ)",
    checkLabel: "Comprobar", clearLabel: "Borrar",
  },
  fr: {
    stage8BannerTitle: "Jeux de Maths — Étapes 1–8 (40 Jeux)",
    stage8BannerSub: "Nouveau Étape 8 : Aire & Périmètre, Triangle & Disque, Volume 3D, Pythagore et Parallèles.",
    paPrompt: "Colorie la grille pour obtenir :",
    areaLabel: "Aire", perimeterLabel: "Périmètre",
    tcPrompt: "Calcule l'aire exacte :",
    volPrompt: "Trouve le volume total (u³) :", layersLabel: "couches",
    pythPrompt: "Trouve le côté via a² + b² = c² :",
    transPrompt: "Trouve l'angle inconnu x :",
    altInterior: "Alternes-internes (=)", corresponding: "Correspondants (=)", supplementary: "Supplémentaires (180° − θ)",
    checkLabel: "Vérifier", clearLabel: "Effacer",
  },
  de: {
    stage8BannerTitle: "Mathe-Spiele — Stufen 1–8 (40 Spiele)",
    stage8BannerSub: "Neu Stufe 8: Umfang & Fläche, Dreieck & Kreis, 3D-Volumen, Pythagoras & Parallelenwinkel.",
    paPrompt: "Färbe Felder für:",
    areaLabel: "Fläche", perimeterLabel: "Umfang",
    tcPrompt: "Berechne den Flächeninhalt:",
    volPrompt: "Bestimme das Gesamtvolumen (u³):", layersLabel: "Schichten",
    pythPrompt: "Finde die fehlende Seite (a² + b² = c²):",
    transPrompt: "Bestimme den Winkel x:",
    altInterior: "Wechselwinkel (=)", corresponding: "Stufenwinkel (=)", supplementary: "Nebenwinkel (180° − θ)",
    checkLabel: "Prüfen", clearLabel: "Löschen",
  },
  pt: {
    stage8BannerTitle: "Jogos de Matemática — Etapas 1–8 (40 Jogos)",
    stage8BannerSub: "Novo Etapa 8: Área/Perímetro, Triângulo e Círculo, Volume 3D, Pitágoras e Paralelas.",
    paPrompt: "Pinte quadrados para atingir:",
    areaLabel: "Área", perimeterLabel: "Perímetro",
    tcPrompt: "Calcule a área exata:",
    volPrompt: "Encontre o volume total (u³):", layersLabel: "camadas",
    pythPrompt: "Ache o lado usando a² + b² = c²:",
    transPrompt: "Encontre o ângulo x:",
    altInterior: "Alternos internos (=)", corresponding: "Correspondentes (=)", supplementary: "Suplementares (180° − θ)",
    checkLabel: "Verificar", clearLabel: "Limpar",
  },
  "pt-pt": {
    stage8BannerTitle: "Jogos de Matemática — Etapas 1–8 (40 Jogos)",
    stage8BannerSub: "Novo Etapa 8: Área/Perímetro, Triângulo e Círculo, Volume 3D, Pitágoras e Paralelas.",
    paPrompt: "Pinta quadrados para obter:",
    areaLabel: "Área", perimeterLabel: "Perímetro",
    tcPrompt: "Calcula a área exata:",
    volPrompt: "Calcula o volume total (u³):", layersLabel: "camadas",
    pythPrompt: "Determina o lado com a² + b² = c²:",
    transPrompt: "Encontra o ângulo x:",
    altInterior: "Alternos internos (=)", corresponding: "Correspondentes (=)", supplementary: "Suplementares (180° − θ)",
    checkLabel: "Verificar", clearLabel: "Limpar",
  },
  tr: {
    stage8BannerTitle: "Matematik Oyunları — Aşama 1–8 (40 Oyun)",
    stage8BannerSub: "8. Aşama yeni: Çevre/Alan, Üçgen ve Daire, 3B Hacim, Pisagor ve Paralel Açılar.",
    paPrompt: "Şunu elde etmek için kareleri boyayın:",
    areaLabel: "Alan", perimeterLabel: "Çevre",
    tcPrompt: "Tam alanı hesaplayın:",
    volPrompt: "Toplam hacmi bulun (birim³):", layersLabel: "kat",
    pythPrompt: "a² + b² = c² ile eksik kenarı bulun:",
    transPrompt: "Bilinmeyen x açısını bulun:",
    altInterior: "İç ters (=)", corresponding: "Yöndeş (=)", supplementary: "Bütünler (180° − θ)",
    checkLabel: "Kontrol Et", clearLabel: "Temizle",
  },
  zh: {
    stage8BannerTitle: "互动数学游戏 — 第 1–8 阶段（40 款）",
    stage8BannerSub: "第 8 阶段新增：周长面积网格、三角形与圆面积、立体体积、勾股定理与平行线角。",
    paPrompt: "涂色方格以拼出：",
    areaLabel: "面积", perimeterLabel: "周长",
    tcPrompt: "计算精确面积：",
    volPrompt: "求总体积（立方单位）：", layersLabel: "层",
    pythPrompt: "用 a² + b² = c² 求未知边：",
    transPrompt: "求未知角 x：",
    altInterior: "内错角 (=)", corresponding: "同位角 (=)", supplementary: "互补角 (180° − θ)",
    checkLabel: "检查", clearLabel: "清空",
  },
  ru: {
    stage8BannerTitle: "Математические игры — Этапы 1–8 (40 игр)",
    stage8BannerSub: "Этап 8: Периметр и площадь, Треугольник и круг, 3D-объём, Пифагор и Параллельные прямые.",
    paPrompt: "Закрасьте клетки, чтобы получить:",
    areaLabel: "Площадь", perimeterLabel: "Периметр",
    tcPrompt: "Вычислите точную площадь:",
    volPrompt: "Найдите общий объём (ед³):", layersLabel: "слоёв",
    pythPrompt: "Найдите сторону (a² + b² = c²):",
    transPrompt: "Найдите угол x:",
    altInterior: "Накрест лежащие (=)", corresponding: "Соответственные (=)", supplementary: "Смежные (180° − θ)",
    checkLabel: "Проверить", clearLabel: "Очистить",
  },
  hi: {
    stage8BannerTitle: "गणित खेल — चरण 1–8 (40 खेल)",
    stage8BannerSub: "चरण 8 नया: परिमाप/क्षेत्रफल, त्रिभुज व वृत्त क्षेत्रफल, 3D आयतन, पाइथागोरस व समांतर कोण।",
    paPrompt: "ग्रिड के वर्ग रंगकर बनाएँ:",
    areaLabel: "क्षेत्रफल", perimeterLabel: "परिमाप",
    tcPrompt: "सही क्षेत्रफल निकालें:",
    volPrompt: "कुल आयतन बताएँ (घन इकाई):", layersLabel: "परतें",
    pythPrompt: "a² + b² = c² से भुजा निकालें:",
    transPrompt: "अज्ञात कोण x खोजें:",
    altInterior: "एकांतर कोण (=)", corresponding: "संगत कोण (=)", supplementary: "संपूरक (180° − θ)",
    checkLabel: "जाँचें", clearLabel: "साफ़ करें",
  },
  ja: {
    stage8BannerTitle: "算数ゲーム — ステージ 1–8（40種類）",
    stage8BannerSub: "ステージ8新登場：周囲と面積・三角形と円の面積・3D体積・三平方の定理・平行線と角。",
    paPrompt: "マスを塗って作ろう:",
    areaLabel: "面積", perimeterLabel: "周囲",
    tcPrompt: "面積を計算しよう:",
    volPrompt: "体積（立方単位）を求めよう:", layersLabel: "段",
    pythPrompt: "a² + b² = c² で求めよう:",
    transPrompt: "角 x を求めよう:",
    altInterior: "錯角 (=)", corresponding: "同位角 (=)", supplementary: "補角 (180° − θ)",
    checkLabel: "確認", clearLabel: "クリア",
  },
  ko: {
    stage8BannerTitle: "수학 게임 — 단계 1–8 (40종)",
    stage8BannerSub: "단계 8 신규: 둘레와 넓이·삼각형/원 넓이·3D 부피·피타고라스·평행선과 각.",
    paPrompt: "칸을 칠해 만드세요:",
    areaLabel: "넓이", perimeterLabel: "둘레",
    tcPrompt: "넓이를 계산하세요:",
    volPrompt: "부피(세제곱 단위)를 구하세요:", layersLabel: "층",
    pythPrompt: "a² + b² = c²로 구하세요:",
    transPrompt: "각 x를 구하세요:",
    altInterior: "엇각 (=)", corresponding: "동위각 (=)", supplementary: "보각 (180° − θ)",
    checkLabel: "확인", clearLabel: "지우기",
  },
};
