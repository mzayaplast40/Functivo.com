import type { LocaleCode } from "@/i18n/translations";

type ExtraLocale = Exclude<LocaleCode, "en" | "ar" | "it" | "bn" | "id">;
type CalcTuple = Record<ExtraLocale, [name: string, desc: string]>;
type LocaleText = Record<ExtraLocale, string>;

export const HEALTH_STAGE2_CALC: Record<string, CalcTuple> = {
  "lean-body-mass-lbm": {
    es: ["Masa Corporal Magra (LBM — 3 Fórmulas)", "Estima tu masa libre de grasa con Boer, James y Hume, masa grasa y objetivo diario de proteína."],
    fr: ["Masse Maigre (LBM — 3 Formules)", "Estimez votre masse non grasse via Boer, James et Hume, la masse grasse et les besoins en protéines."],
    de: ["Magermasse (LBM — 3 Formeln)", "Berechnet die fettfreie Körpermasse nach Boer, James und Hume inkl. Fettmasse und Proteinziel."],
    pt: ["Massa Corporal Magra (LBM — 3 Fórmulas)", "Estime a massa livre de gordura com Boer, James e Hume, massa gorda e meta diária de proteína."],
    "pt-pt": ["Massa Corporal Magra (LBM)", "Estime a massa magra com Boer, James e Hume, massa gorda e referência diária de proteína."],
    tr: ["Yağsız Vücut Kütlesi (LBM — 3 Formül)", "Boer, James ve Hume formülleriyle yağsız kütle, yağ oranı ve günlük protein hedefini hesaplayın."],
    zh: ["瘦体重计算器 (LBM 三公式)", "使用 Boer、James 和 Hume 三种临床公式估算去脂体重、脂肪重量与每日蛋白质参考值。"],
    ru: ["Тощая масса тела (LBM — 3 формулы)", "Оценка безжировой массы по Boer, James и Hume, жировой массы и нормы белка в день."],
    hi: ["लीन बॉडी मास (LBM — 3 सूत्र)", "Boer, James और Hume सूत्रों से वसा-रहित वजन, वसा द्रव्यमान और दैनिक प्रोटीन लक्ष्य निकालें।"],
    ja: ["除脂肪体重（LBM）計算機", "Boer・James・Humeの3式で除脂肪体重、脂肪量、1日の推奨タンパク質量を算出します。"],
    ko: ["제지방량(LBM) 계산기 (3가지 공식)", "Boer·James·Hume 공식으로 제지방량, 체지방량, 일일 권장 단백질 목표를 계산합니다."],
  },
  "ffmi-muscle-index": {
    es: ["Índice de Masa Libre de Grasa (FFMI)", "Calcula el FFMI normalizado a 1,80 m para evaluar tu desarrollo muscular independiente de la grasa."],
    fr: ["Indice de Masse Maigre (FFMI)", "Calculez le FFMI normalisé à 1,80 m pour suivre votre développement musculaire sans biais adipeux."],
    de: ["Fettfreie-Masse-Index (FFMI)", "Berechnet den auf 1,80 m normierten FFMI zur Bewertung des Muskelaufbaus unabhängig vom Körperfett."],
    pt: ["Índice de Massa Livre de Gordura (FFMI)", "Calcule o FFMI normalizado para 1,80 m e acompanhe o desenvolvimento muscular com precisão."],
    "pt-pt": ["Índice de Massa Magra (FFMI)", "Calcule o FFMI normalizado a 1,80 m para avaliar o desenvolvimento muscular com rigor."],
    tr: ["Yağsız Kütle Endeksi (FFMI)", "Kas gelişiminizi yağ oranından bağımsız ölçmek için 1,80 m'ye normalize edilmiş FFMI hesaplayın."],
    zh: ["去脂体重指数计算器 (FFMI)", "根据身高、体重与体脂率计算标准及 1.8 米归一化 FFMI，科学评估肌肉发展水平。"],
    ru: ["Индекс тощей массы (FFMI)", "Рассчитайте нормированный на 1,80 м индекс FFMI для оценки мышечного развития без учёта жира."],
    hi: ["फ़ैट-फ़्री मास इंडेक्स (FFMI)", "मांसपेशियों के विकास को वसा से अलग मापने के लिए 1.8 मीटर सामान्यीकृत FFMI की गणना करें।"],
    ja: ["除脂肪量指数（FFMI）計算機", "身長・体重・体脂肪率から標準および1.8m補正FFMIを算出し、筋肉の発達度を評価します。"],
    ko: ["제지방량 지수(FFMI) 계산기", "신장·체중·체지방률로 표준 및 1.8m 정규화 FFMI를 계산해 근육 발달도를 평가합니다."],
  },
  "body-frame-size": {
    es: ["Tamaño de Complexión Ósea (Muñeca)", "Determina si tu estructura corporal es pequeña, mediana o grande según muñeca y altura."],
    fr: ["Gabarit Osseux (Tour de Poignet)", "Déterminez votre morphologie osseuse (petite, moyenne ou large) et le poids idéal ajusté."],
    de: ["Körperbau-Größe (Handgelenkumfang)", "Bestimmt anhand von Körpergröße und Handgelenk einen zierlichen, mittleren oder kräftigen Knochenbau."],
    pt: ["Porte Físico / Estrutura Óssea", "Descubra se sua estrutura é pequena, média ou grande pela razão entre altura e punho."],
    "pt-pt": ["Estrutura Óssea (Pulso e Altura)", "Determine se a sua estrutura corporal é pequena, média ou grande e veja o peso ideal ajustado."],
    tr: ["Vücut Çerçeve Boyutu (Bilek Ölçüsü)", "Boy ve bilek çevresi oranıyla kemik yapınızın küçük, orta veya büyük olduğunu belirleyin."],
    zh: ["骨架大小测试计算器（腕围法）", "通过身高与手腕围度的比值判定小、中、大骨架类型，并给出调整后的理想体重范围。"],
    ru: ["Размер телосложения (по запястью)", "Определите тип скелета (тонкокостный, нормостеник, ширококостный) по росту и обхвату запястья."],
    hi: ["शरीर की बनावट का आकार (कलाई माप)", "कलाई की परिधि और ऊँचाई से जानें कि आपका ढांचा छोटा, मध्यम या बड़ा है।"],
    ja: ["骨格サイズ判定（手首周囲径）", "身長と手首の太さの比率から骨格（小・中・大）を判定し、補正後の理想体重を表示します。"],
    ko: ["골격 크기 판정 계산기 (손목 둘레)", "신장과 손목 둘레 비율로 소형·중형·대형 골격을 판정하고 보정된 이상 체중을 표시합니다."],
  },
  "resting-metabolic-rate-compare": {
    es: ["Comparador de TMB / RMR (4 Fórmulas)", "Compara Mifflin-St Jeor, Harris-Benedict, Katch-McArdle y Cunningham en paralelo."],
    fr: ["Comparateur Métabolisme Basal (4 Formules)", "Comparez Mifflin-St Jeor, Harris-Benedict, Katch-McArdle et Cunningham côte à côte."],
    de: ["Grundumsatz-Vergleich (4 Formeln)", "Vergleicht Mifflin-St Jeor, Harris-Benedict, Katch-McArdle und Cunningham direkt nebeneinander."],
    pt: ["Comparador de TMB / RMR (4 Fórmulas)", "Compare Mifflin-St Jeor, Harris-Benedict, Katch-McArdle e Cunningham lado a lado."],
    "pt-pt": ["Comparação de Metabolismo Basal (4 Fórmulas)", "Compare Mifflin-St Jeor, Harris-Benedict, Katch-McArdle e Cunningham em paralelo."],
    tr: ["Bazal Metabolizma Karşılaştırma (4 Formül)", "Mifflin-St Jeor, Harris-Benedict, Katch-McArdle ve Cunningham denklemlerini yan yana karşılaştırın."],
    zh: ["基础代谢率 4 公式对比 (RMR / BMR)", "并行对比 Mifflin-St Jeor、Harris-Benedict、Katch-McArdle 与 Cunningham 四大权威代谢公式。"],
    ru: ["Сравнение BMR / RMR (4 формулы)", "Сравните уравнения Миффлина–Сан Жеора, Харриса–Бенедикта, Кэтча–МакАрдла и Каннингема."],
    hi: ["RMR / BMR 4-सूत्र तुलना कैलकुलेटर", "Mifflin-St Jeor, Harris-Benedict, Katch-McArdle और Cunningham की एक साथ तुलना करें।"],
    ja: ["基礎代謝量（RMR/BMR）4式比較", "Mifflin-St Jeor・Harris-Benedict・Katch-McArdle・Cunninghamの4式を横並びで比較します。"],
    ko: ["기초대사량(RMR/BMR) 4가지 공식 비교", "Mifflin-St Jeor, Harris-Benedict, Katch-McArdle, Cunningham 공식을 나란히 비교합니다."],
  },
};

export const HEALTH_STAGE2_FIELD_LABELS: Record<ExtraLocale, Record<string, string>> = {
  es: { bodyFatPct: "Grasa corporal (%)", wristCm: "Circunferencia de muñeca (cm)" },
  fr: { bodyFatPct: "Masse grasse (%)", wristCm: "Tour de poignet (cm)" },
  de: { bodyFatPct: "Körperfettanteil (%)", wristCm: "Handgelenkumfang (cm)" },
  pt: { bodyFatPct: "Gordura corporal (%)", wristCm: "Circunferência do punho (cm)" },
  "pt-pt": { bodyFatPct: "Massa gorda (%)", wristCm: "Perímetro do pulso (cm)" },
  tr: { bodyFatPct: "Vücut yağ oranı (%)", wristCm: "Bilek çevresi (cm)" },
  zh: { bodyFatPct: "体脂率 (%)", wristCm: "手腕围度 (cm)" },
  ru: { bodyFatPct: "Процент жира (%)", wristCm: "Обхват запястья (см)" },
  hi: { bodyFatPct: "शरीर में वसा (%)", wristCm: "कलाई की परिधि (सेमी)" },
  ja: { bodyFatPct: "体脂肪率 (%)", wristCm: "手首周囲径 (cm)" },
  ko: { bodyFatPct: "체지방률 (%)", wristCm: "손목 둘레 (cm)" },
};

export const HEALTH_STAGE2_METRICS_AR: Record<string, string> = {
  "Haycock BSA": "معادلة Haycock",
  "Gehan-George BSA": "معادلة Gehan-George",
  "4-Formula Average BSA": "متوسط المعادلات الأربع",
  "vs. 1.73 m² Clinical Reference": "مقارنة بالمرجع القياسي 1.73 م²",
  "Average Lean Body Mass": "متوسط الكتلة الجسمية الصافية",
  "Boer Formula LBM": "معادلة Boer للكتلة الصافية",
  "James Formula LBM": "معادلة James للكتلة الصافية",
  "Hume Formula LBM": "معادلة Hume للكتلة الصافية",
  "Estimated Fat Mass": "كتلة الدهون التقديرية",
  "Daily Protein Target (1.6–2.2 g/kg LBM)": "احتياج البروتين اليومي (1.6–2.2 جم/كجم)",
  "Normalized FFMI (1.8m Adj.)": "مؤشر FFMI المصحّح للطول (1.8 م)",
  "Raw FFMI": "مؤشر FFMI الخام",
  "Lean Body Mass (kg)": "الكتلة الصافية (كجم)",
  "Fat Mass (kg)": "كتلة الدهون (كجم)",
  "Body Frame Size": "حجم الهيكل العظمي",
  "Height ÷ Wrist Ratio (r)": "نسبة الطول إلى المعصم (r)",
  "Frame-Adjusted Ideal Weight": "الوزن المثالي المعدّل للهيكل",
  "Standard WHO BMI Weight Band": "نطاق الوزن الصحي القياسي (WHO)",
  "Ideal Weight Adjustment": "نسبة تعديل الوزن المثالي",
  "4-Formula Average RMR": "متوسط الأيض عبر 4 معادلات",
  "Mifflin-St Jeor": "معادلة Mifflin-St Jeor",
  "Harris-Benedict (Rev.)": "معادلة Harris-Benedict المعدّلة",
  "Katch-McArdle": "معادلة Katch-McArdle",
  "Cunningham (Athletes)": "معادلة Cunningham (رياضيون)",
  "Spread (Max − Min)": "مدى التفاوت بين المعادلات",
};

export const HEALTH_STAGE2_SCHEDULE_AR: Record<string, string> = {
  "Clinical Formula": "المعادلة الطبية",
  "BSA (m²)": "المساحة (م²)",
  "Primary Use": "الاستخدام الأساسي",
  "Formula": "المعادلة",
  "LBM (kg)": "الكتلة الصافية (كجم)",
  "Body Fat %": "نسبة الدهون %",
  "Clinical Strength": "أبرز ميزة سريرية",
  "FFMI Range": "نطاق FFMI",
  "Muscle Classification": "تصنيف الكتلة العضلية",
  "Training Context": "السياق التدريبي",
  "Frame Size": "حجم الهيكل",
  "Female r-Value": "قيمة r للنساء",
  "Male r-Value": "قيمة r للرجال",
  "Ideal Weight Factor": "معامل تعديل الوزن",
  "Equation": "المعادلة العلمية",
  "kcal / day": "سعرة / يوم",
  "Best Suited For": "الأنسب لمن",
};

export const HEALTH_STAGE2_BREAKDOWN_AR: Record<string, string> = {
  "Mosteller (m²)": "معادلة Mosteller (م²)",
  "Du Bois (m²)": "معادلة Du Bois (م²)",
  "Haycock (m²)": "معادلة Haycock (م²)",
  "Gehan-George (m²)": "معادلة Gehan-George (م²)",
  "Lean Body Mass (kg)": "الكتلة الجسمية الصافية (كجم)",
  "Mifflin-St Jeor": "Mifflin-St Jeor",
  "Harris-Benedict": "Harris-Benedict",
  "Katch-McArdle": "Katch-McArdle",
  "Cunningham": "Cunningham",
};

export const HEALTH_STAGE2_SCHEDULE_EXTRA: Record<string, LocaleText> = {
  "Clinical Formula": { es: "Fórmula clínica", fr: "Formule clinique", de: "Klinische Formel", pt: "Fórmula clínica", "pt-pt": "Fórmula clínica", tr: "Klinik Formül", zh: "临床公式", ru: "Клиническая формула", hi: "क्लिनिकल सूत्र", ja: "臨床計算式", ko: "임상 공식" },
  "Primary Use": { es: "Uso principal", fr: "Usage principal", de: "Hauptanwendung", pt: "Uso principal", "pt-pt": "Uso principal", tr: "Ana Kullanım", zh: "主要用途", ru: "Основное применение", hi: "मुख्य उपयोग", ja: "主な用途", ko: "주요 용도" },
  "FFMI Range": { es: "Rango FFMI", fr: "Plage FFMI", de: "FFMI-Bereich", pt: "Faixa FFMI", "pt-pt": "Intervalo FFMI", tr: "FFMI Aralığı", zh: "FFMI 范围", ru: "Диапазон FFMI", hi: "FFMI सीमा", ja: "FFMI範囲", ko: "FFMI 범위" },
  "Muscle Classification": { es: "Clasificación muscular", fr: "Catégorie musculaire", de: "Muskelklassifizierung", pt: "Classificação muscular", "pt-pt": "Classificação muscular", tr: "Kas Sınıfı", zh: "肌肉分级", ru: "Уровень мускулатуры", hi: "मांसपेशी श्रेणी", ja: "筋肉区分", ko: "근육 등급" },
  "Frame Size": { es: "Complexión", fr: "Gabarit", de: "Körperbau", pt: "Porte físico", "pt-pt": "Estrutura", tr: "Kemik Yapısı", zh: "骨架大小", ru: "Телосложение", hi: "शरीर ढांचा", ja: "骨格サイズ", ko: "골격 크기" },
  "Equation": { es: "Ecuación", fr: "Équation", de: "Gleichung", pt: "Equação", "pt-pt": "Equação", tr: "Denklem", zh: "方程", ru: "Формула", hi: "समीकरण", ja: "方程式", ko: "계산식" },
};

export const HEALTH_STAGE2_BREAKDOWN_EXTRA: Record<string, LocaleText> = {
  "Lean Body Mass (kg)": { es: "Masa magra (kg)", fr: "Masse maigre (kg)", de: "Magermasse (kg)", pt: "Massa magra (kg)", "pt-pt": "Massa magra (kg)", tr: "Yağsız kütle (kg)", zh: "瘦体重 (kg)", ru: "Тощая масса (кг)", hi: "लीन बॉडी मास (किग्रा)", ja: "除脂肪体重 (kg)", ko: "제지방량 (kg)" },
};
