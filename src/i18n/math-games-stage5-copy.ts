import type { LocaleCode } from "@/i18n/translations";
import type { GameTranslation } from "@/i18n/games-copy";

export const MATH_GAMES_STAGE5_SLUGS = [
  "visual-equivalent-fractions",
  "comparing-ordering-fractions",
  "adding-subtracting-fractions",
  "mixed-improper-fractions",
  "fractions-of-a-group",
] as const;

export type MathGameStage5Slug = (typeof MATH_GAMES_STAGE5_SLUGS)[number];

export const MATH_GAMES_STAGE5_AR: Record<MathGameStage5Slug, GameTranslation> = {
  "visual-equivalent-fractions": {
    title: "الكسور المتكافئة البصرية",
    category: "ألعاب رياضيات تفاعلية",
    description: "لوّن وطابق شرائح الدوائر والبيتزا المتكافئة لاكتشاف الكسور المتساوية في القيمة.",
  },
  "comparing-ordering-fractions": {
    title: "مقارنة وترتيب الكسور",
    category: "ألعاب رياضيات تفاعلية",
    description: "حدّد موقع كل كسر على خط الأعداد من 0 إلى 1 ورتّب الكسور تصاعديًا بدقة.",
  },
  "adding-subtracting-fractions": {
    title: "جمع وطرح الكسور",
    category: "ألعاب رياضيات تفاعلية",
    description: "ادمج واطرح الأجزاء الملونة داخل أشرطة الكسور لإيجاد الناتج الصحيح بصريًا.",
  },
  "mixed-improper-fractions": {
    title: "الأعداد الكسرية والكسور غير الفعلية",
    category: "ألعاب رياضيات تفاعلية",
    description: "حوّل بين الأشكال الكاملة والأجزاء والكسور غير الفعلية بسهولة ووضوح.",
  },
  "fractions-of-a-group": {
    title: "كسور المجموعة",
    category: "ألعاب رياضيات تفاعلية",
    description: "ظلّل الكسر المطلوب من مجموعة العناصر الملونة وتدرّب على تبسيط الكسور.",
  },
};

export const MATH_GAMES_STAGE5_META: Partial<Record<LocaleCode, Record<string, GameTranslation>>> = {
  es: {
    "visual-equivalent-fractions": { title: "Fracciones Equivalentes Visuales", category: "Juegos Matemáticos", description: "Colorea porciones de pizza y círculos para igualar fracciones equivalentes." },
    "comparing-ordering-fractions": { title: "Comparar y Ordenar Fracciones", category: "Juegos Matemáticos", description: "Ubica cada fracción en su lugar correcto en la recta numérica de 0 a 1." },
    "adding-subtracting-fractions": { title: "Sumar y Restar Fracciones", category: "Juegos Matemáticos", description: "Combina o quita partes coloreadas en barras para resolver cada operación." },
    "mixed-improper-fractions": { title: "Números Mixtos y Fracciones Impropias", category: "Juegos Matemáticos", description: "Convierte visualmente entre círculos completos con resto y fracciones impropias." },
    "fractions-of-a-group": { title: "Fracciones de un Grupo", category: "Juegos Matemáticos", description: "Selecciona la fracción exacta de un conjunto de fichas coloridas." },
  },
  fr: {
    "visual-equivalent-fractions": { title: "Fractions Équivalentes Visuelles", category: "Jeux de Maths", description: "Colorie des parts de pizza pour former des fractions exactement équivalentes." },
    "comparing-ordering-fractions": { title: "Comparer et Ranger les Fractions", category: "Jeux de Maths", description: "Place chaque fraction au bon endroit sur la droite graduée de 0 à 1." },
    "adding-subtracting-fractions": { title: "Additionner et Soustraire des Fractions", category: "Jeux de Maths", description: "Assemble ou retire des parts colorées sur des barres de fractions." },
    "mixed-improper-fractions": { title: "Nombres Mixtes et Fractions Impropres", category: "Jeux de Maths", description: "Passe visuellement des entiers avec fraction aux fractions impropres." },
    "fractions-of-a-group": { title: "Fractions d'un Groupe", category: "Jeux de Maths", description: "Sélectionne exactement la fraction demandée parmi un groupe d'objets." },
  },
  de: {
    "visual-equivalent-fractions": { title: "Gleichwertige Brüche visuell", category: "Mathe-Spiele", description: "Färbe Pizzastücke passend ein, um gleichwertige Brüche zu finden." },
    "comparing-ordering-fractions": { title: "Brüche vergleichen & ordnen", category: "Mathe-Spiele", description: "Setze Brüche auf den richtigen Platz am Zahlenstrahl von 0 bis 1." },
    "adding-subtracting-fractions": { title: "Brüche addieren & subtrahieren", category: "Mathe-Spiele", description: "Kombiniere und entferne farbige Bruchbalken für das richtige Ergebnis." },
    "mixed-improper-fractions": { title: "Gemischte Zahlen & Unechte Brüche", category: "Mathe-Spiele", description: "Wandle ganze Kreise und Restteile in unechte Brüche um." },
    "fractions-of-a-group": { title: "Bruchteile einer Gruppe", category: "Mathe-Spiele", description: "Markiere den gesuchten Bruchteil aus einer Gruppe bunter Punkte." },
  },
  pt: {
    "visual-equivalent-fractions": { title: "Frações Equivalentes Visuais", category: "Jogos de Matemática", description: "Pinte fatias de pizza e círculos para igualar frações equivalentes." },
    "comparing-ordering-fractions": { title: "Comparar e Ordenar Frações", category: "Jogos de Matemática", description: "Coloque cada fração na posição certa da reta numérica de 0 a 1." },
    "adding-subtracting-fractions": { title: "Somar e Subtrair Frações", category: "Jogos de Matemática", description: "Junte ou retire partes coloridas em barras de frações." },
    "mixed-improper-fractions": { title: "Números Mistos e Frações Impróprias", category: "Jogos de Matemática", description: "Converta visualmente entre inteiros com frações e frações impróprias." },
    "fractions-of-a-group": { title: "Frações de um Grupo", category: "Jogos de Matemática", description: "Selecione a fração correta em um conjunto de peças coloridas." },
  },
  "pt-pt": {
    "visual-equivalent-fractions": { title: "Frações Equivalentes Visuais", category: "Jogos de Matemática", description: "Pinta fatias de pizza para obter frações com o mesmo valor." },
    "comparing-ordering-fractions": { title: "Comparar e Ordenar Frações", category: "Jogos de Matemática", description: "Posiciona cada fração no local correto da reta numérica." },
    "adding-subtracting-fractions": { title: "Adicionar e Subtrair Frações", category: "Jogos de Matemática", description: "Une ou retira segmentos coloridos nas barras de frações." },
    "mixed-improper-fractions": { title: "Números Mistos e Frações Impróprias", category: "Jogos de Matemática", description: "Converte círculos inteiros e partes em frações impróprias." },
    "fractions-of-a-group": { title: "Frações de um Grupo", category: "Jogos de Matemática", description: "Marca exatamente a fração pedida num conjunto de elementos." },
  },
  tr: {
    "visual-equivalent-fractions": { title: "Görsel Denk Kesirler", category: "Matematik Oyunları", description: "Eşdeğer kesirleri oluşturmak için pizza dilimlerini boyayıp eşleştirin." },
    "comparing-ordering-fractions": { title: "Kesirleri Karşılaştırma ve Sıralama", category: "Matematik Oyunları", description: "Her kesri 0 ile 1 arasındaki sayı doğrusunda doğru yere yerleştirin." },
    "adding-subtracting-fractions": { title: "Kesirlerle Toplama ve Çıkarma", category: "Matematik Oyunları", description: "Renkli kesir çubuklarını birleştirip çıkararak doğru sonucu bulun." },
    "mixed-improper-fractions": { title: "Tam Sayılı ve Bileşik Kesirler", category: "Matematik Oyunları", description: "Tam şekiller ve kalan parçaları bileşik kesirlere dönüştürün." },
    "fractions-of-a-group": { title: "Bir Grubun Kesirleri", category: "Matematik Oyunları", description: "Renkli nesneler arasından istenen kesri doğru seçin." },
  },
  zh: {
    "visual-equivalent-fractions": { title: "可视化等值分数", category: "互动数学游戏", description: "为披萨圆盘涂色，直观匹配大小相等的等值分数。" },
    "comparing-ordering-fractions": { title: "分数比较与排序", category: "互动数学游戏", description: "在 0 到 1 的数轴上准确摆放并排序分数。" },
    "adding-subtracting-fractions": { title: "分数加减可视化", category: "互动数学游戏", description: "合并或减去彩色分数条块，算出正确结果。" },
    "mixed-improper-fractions": { title: "带分数与假分数转换", category: "互动数学游戏", description: "通过完整圆盘与余块直观互化带分数和假分数。" },
    "fractions-of-a-group": { title: "整体中的分数", category: "互动数学游戏", description: "在一组彩色物品中选出指定分数对应的数量。" },
  },
  ru: {
    "visual-equivalent-fractions": { title: "Равные дроби наглядно", category: "Игры по математике", description: "Закрашивайте доли круга и пиццы, чтобы получить равные дроби." },
    "comparing-ordering-fractions": { title: "Сравнение и порядок дробей", category: "Игры по математике", description: "Ставьте дроби на правильные места числовой прямой от 0 до 1." },
    "adding-subtracting-fractions": { title: "Сложение и вычитание дробей", category: "Игры по математике", description: "Объединяйте и вычитайте цветные полоски дробей." },
    "mixed-improper-fractions": { title: "Смешанные и неправильные дроби", category: "Игры по математике", description: "Наглядно переводите целые круги с долями в неправильные дроби." },
    "fractions-of-a-group": { title: "Дробь от группы предметов", category: "Игры по математике", description: "Выберите нужную долю среди набора цветных элементов." },
  },
  hi: {
    "visual-equivalent-fractions": { title: "दृश्य समतुल्य भिन्न", category: "गणित खेल", description: "पिज़्ज़ा और वृत्त के हिस्सों को रंगकर समतुल्य भिन्न मिलाएँ।" },
    "comparing-ordering-fractions": { title: "भिन्नों की तुलना और क्रम", category: "गणित खेल", description: "0 से 1 की संख्या रेखा पर हर भिन्न को सही स्थान पर रखें।" },
    "adding-subtracting-fractions": { title: "भिन्नों का जोड़ और घटाव", category: "गणित खेल", description: "रंगीन पट्टियों को जोड़कर व घटाकर सही भिन्न उत्तर खोजें।" },
    "mixed-improper-fractions": { title: "मिश्रित और अनुचित भिन्न", category: "गणित खेल", description: "पूर्ण आकृतियों और बचे भागों को अनुचित भिन्न में बदलें।" },
    "fractions-of-a-group": { title: "समूह का भिन्न", category: "गणित खेल", description: "रंगीन वस्तुओं के समूह में से सही भिन्न का चयन करें।" },
  },
  ja: {
    "visual-equivalent-fractions": { title: "ひとしい分数のビジュアル", category: "算数ゲーム", description: "ピザや円をぬり分けて、同じ大きさの分数を見つけよう。" },
    "comparing-ordering-fractions": { title: "分数の大きさくらべ・ならびかえ", category: "算数ゲーム", description: "0〜1の数直線の上で分数の正しい位置を当てよう。" },
    "adding-subtracting-fractions": { title: "分数のたし算・ひき算", category: "算数ゲーム", description: "色のついた分数バーを合わせたり引いたりして答えよう。" },
    "mixed-improper-fractions": { title: "帯分数と仮分数へんかん", category: "算数ゲーム", description: "丸い図形とあまりの部分から帯分数と仮分数を変換しよう。" },
    "fractions-of-a-group": { title: "グループの分数", category: "算数ゲーム", description: "並んだアイテムから指定された分数だけ選び出そう。" },
  },
};

export interface MathGameStage5UiStrings {
  shadeEquivalentPrompt: string;
  tapSlicesHint: string;
  placeOnLinePrompt: string;
  orderAscPrompt: string;
  solveBarPrompt: string;
  convertMixedPrompt: string;
  shadeGroupPrompt: string;
  selectedShort: string;
  stage5BannerTitle: string;
  stage5BannerSub: string;
}

export const MATH_GAMES_STAGE5_UI: Record<LocaleCode, MathGameStage5UiStrings> = {
  en: {
    shadeEquivalentPrompt: "Shade slices on the right circle to match:",
    tapSlicesHint: "Tap slices to shade or unshade",
    placeOnLinePrompt: "Tap where this fraction belongs on the number line:",
    orderAscPrompt: "Compare the fraction positions between 0 and 1",
    solveBarPrompt: "Combine or subtract the shaded bars:",
    convertMixedPrompt: "Match this visual model to its improper fraction:",
    shadeGroupPrompt: "Select exactly",
    selectedShort: "Selected",
    stage5BannerTitle: "Interactive Math Games — Stages 1–5 of 12 (25 Games)",
    stage5BannerSub: "Equivalent fractions, number-line ordering, fraction addition, mixed numbers, and fractions of a group — all browser-first.",
  },
  ar: {
    shadeEquivalentPrompt: "لوّن شرائح الدائرة الثانية لتكافئ الكسر التالي:",
    tapSlicesHint: "اضغط الشرائح للتلوين أو الإلغاء",
    placeOnLinePrompt: "اضغط الموضع الصحيح لهذا الكسر على خط الأعداد:",
    orderAscPrompt: "قارن مواقع الكسور بين 0 و 1",
    solveBarPrompt: "ادمج أو اطرح الأجزاء الملونة في الشريطين:",
    convertMixedPrompt: "اختر الكسر غير الفعلي المطابق للشكل:",
    shadeGroupPrompt: "ظلّل بالضبط",
    selectedShort: "المختار",
    stage5BannerTitle: "ألعاب الرياضيات التفاعلية — المراحل 1–5 من 12 (25 لعبة)",
    stage5BannerSub: "الكسور المتكافئة، ترتيب الكسور، جمعها وطرحها، الأعداد الكسرية، وكسور المجموعة بـ 12 لغة.",
  },
  es: {
    shadeEquivalentPrompt: "Colorea porciones para igualar:",
    tapSlicesHint: "Toca cada porción para pintar o borrar",
    placeOnLinePrompt: "Toca el punto exacto de la recta numérica:",
    orderAscPrompt: "Compara posiciones entre 0 y 1",
    solveBarPrompt: "Combina o resta las barras coloreadas:",
    convertMixedPrompt: "Elige la fracción impropia equivalente:",
    shadeGroupPrompt: "Selecciona exactamente",
    selectedShort: "Elegidos",
    stage5BannerTitle: "Juegos Matemáticos — Etapas 1–5 de 12 (25 Juegos)",
    stage5BannerSub: "Fracciones equivalentes, recta numérica, sumas/restas, mixtos y grupos.",
  },
  fr: {
    shadeEquivalentPrompt: "Colorie les parts pour égaler :",
    tapSlicesHint: "Touche une part pour colorier ou effacer",
    placeOnLinePrompt: "Touche la bonne position sur la droite :",
    orderAscPrompt: "Compare les positions entre 0 et 1",
    solveBarPrompt: "Additionne ou soustrais les barres :",
    convertMixedPrompt: "Choisis la fraction impropre correspondante :",
    shadeGroupPrompt: "Sélectionne exactement",
    selectedShort: "Choisis",
    stage5BannerTitle: "Jeux de Maths — Étapes 1–5 sur 12 (25 Jeux)",
    stage5BannerSub: "Fractions équivalentes, droite graduée, calculs, nombres mixtes et groupes.",
  },
  de: {
    shadeEquivalentPrompt: "Färbe Stücke passend zu:",
    tapSlicesHint: "Tippe auf Stücke zum Färben oder Löschen",
    placeOnLinePrompt: "Tippe die richtige Stelle am Zahlenstrahl:",
    orderAscPrompt: "Vergleiche Positionen zwischen 0 und 1",
    solveBarPrompt: "Addiere oder subtrahiere die Balken:",
    convertMixedPrompt: "Wähle den passenden unechten Bruch:",
    shadeGroupPrompt: "Markiere genau",
    selectedShort: "Gewählt",
    stage5BannerTitle: "Mathe-Spiele — Stufen 1–5 von 12 (25 Spiele)",
    stage5BannerSub: "Gleichwertige Brüche, Zahlenstrahl, Bruchrechnen, gemischte Zahlen und Gruppen.",
  },
  pt: {
    shadeEquivalentPrompt: "Pinte fatias para igualar:",
    tapSlicesHint: "Toque para pintar ou limpar",
    placeOnLinePrompt: "Toque na posição correta da reta numérica:",
    orderAscPrompt: "Compare posições entre 0 e 1",
    solveBarPrompt: "Some ou subtraia as barras:",
    convertMixedPrompt: "Escolha a fração imprópria equivalente:",
    shadeGroupPrompt: "Selecione exatamente",
    selectedShort: "Escolhidos",
    stage5BannerTitle: "Jogos Matemáticos — Etapas 1–5 de 12 (25 Jogos)",
    stage5BannerSub: "Frações equivalentes, reta numérica, operações, mistos e grupos.",
  },
  "pt-pt": {
    shadeEquivalentPrompt: "Pinta fatias para igualar:",
    tapSlicesHint: "Toca para pintar ou limpar",
    placeOnLinePrompt: "Toca no ponto correto da reta numérica:",
    orderAscPrompt: "Compara posições entre 0 e 1",
    solveBarPrompt: "Soma ou subtrai as barras:",
    convertMixedPrompt: "Escolhe a fração imprópria equivalente:",
    shadeGroupPrompt: "Seleciona exatamente",
    selectedShort: "Escolhidos",
    stage5BannerTitle: "Jogos de Matemática — Etapas 1–5 de 12 (25 Jogos)",
    stage5BannerSub: "Frações equivalentes, reta numérica, cálculos, números mistos e grupos.",
  },
  tr: {
    shadeEquivalentPrompt: "Şu kesre denk dilimleri boya:",
    tapSlicesHint: "Boyamak veya silmek için dilimlere dokun",
    placeOnLinePrompt: "Sayı doğrusunda doğru noktaya dokun:",
    orderAscPrompt: "0 ile 1 arasındaki konumları karşılaştır",
    solveBarPrompt: "Boyalı çubukları topla veya çıkar:",
    convertMixedPrompt: "Eşleşen bileşik kesri seç:",
    shadeGroupPrompt: "Tam olarak seç:",
    selectedShort: "Seçili",
    stage5BannerTitle: "Matematik Oyunları — Aşama 1–5 / 12 (25 Oyun)",
    stage5BannerSub: "Denk kesirler, sayı doğrusu, kesir işlemleri, tam sayılı kesirler ve gruplar.",
  },
  zh: {
    shadeEquivalentPrompt: "给右侧扇形涂色以匹配：",
    tapSlicesHint: "点击扇形涂色或取消",
    placeOnLinePrompt: "点击数轴上该分数的正确位置：",
    orderAscPrompt: "比较 0 到 1 之间的位置",
    solveBarPrompt: "合并或减去彩色分数条：",
    convertMixedPrompt: "选择对应的假分数：",
    shadeGroupPrompt: "精确选出：",
    selectedShort: "已选",
    stage5BannerTitle: "互动数学游戏 — 第 1–5 / 12 阶段（25款）",
    stage5BannerSub: "等值分数、数轴排序、分数加减、带分数互化与整体分数。",
  },
  ru: {
    shadeEquivalentPrompt: "Закрась доли, чтобы получить равенство:",
    tapSlicesHint: "Нажми на долю, чтобы закрасить или очистить",
    placeOnLinePrompt: "Укажи верное место дроби на прямой:",
    orderAscPrompt: "Сравни позиции между 0 и 1",
    solveBarPrompt: "Сложи или вычти закрашенные полоски:",
    convertMixedPrompt: "Выбери равную неправильную дробь:",
    shadeGroupPrompt: "Выбери ровно",
    selectedShort: "Выбрано",
    stage5BannerTitle: "Интерактивная математика — Этапы 1–5 из 12 (25 игр)",
    stage5BannerSub: "Равные дроби, числовая прямая, действия с дробями, смешанные числа и группы.",
  },
  hi: {
    shadeEquivalentPrompt: "इस भिन्न के बराबर हिस्से रंगें:",
    tapSlicesHint: "रंगने या हटाने के लिए स्लाइस टैप करें",
    placeOnLinePrompt: "संख्या रेखा पर सही स्थान टैप करें:",
    orderAscPrompt: "0 और 1 के बीच स्थिति की तुलना करें",
    solveBarPrompt: "रंगीन पट्टियों को जोड़ें या घटाएँ:",
    convertMixedPrompt: "सही अनुचित भिन्न चुनें:",
    shadeGroupPrompt: "ठीक इतना चुनें:",
    selectedShort: "चयनित",
    stage5BannerTitle: "इंटरैक्टिव गणित खेल — चरण 1–5 / 12 (25 खेल)",
    stage5BannerSub: "समतुल्य भिन्न, संख्या रेखा, जोड़-घटाव, मिश्रित भिन्न और समूह भिन्न।",
  },
  ja: {
    shadeEquivalentPrompt: "同じ大きさになるようにぬろう：",
    tapSlicesHint: "タップしてぬる・けす",
    placeOnLinePrompt: "数直線で正しい位置をタップ：",
    orderAscPrompt: "0から1の位置をくらべよう",
    solveBarPrompt: "色ぬりバーをたす・ひく：",
    convertMixedPrompt: "合う仮分数を選ぼう：",
    shadeGroupPrompt: "ぴったり選ぼう：",
    selectedShort: "選択数",
    stage5BannerTitle: "インタラクティブ算数ゲーム — ステージ 1–5 / 12（25本）",
    stage5BannerSub: "等しい分数・数直線・たし算ひき算・帯分数・グループの分数。",
  },
};
