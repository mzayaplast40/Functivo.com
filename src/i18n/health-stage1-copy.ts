import type { LocaleCode } from "@/i18n/translations";

type ExtraLocale = Exclude<LocaleCode, "en" | "ar" | "it" | "bn" | "id">;
type CalcTuple = Record<ExtraLocale, [name: string, desc: string]>;
type LocaleText = Record<ExtraLocale, string>;

export const HEALTH_STAGE1_CALC: Record<string, CalcTuple> = {
  "body-roundness-index": {
    es: ["Índice de Redondez Corporal (BRI)", "Calcula tu BRI (1–20), excentricidad y relación cintura-altura para evaluar grasa visceral."],
    fr: ["Indice de Rondeur Corporelle (BRI)", "Calculez votre BRI (1–20), l'excentricité et le ratio taille/hauteur pour évaluer la graisse viscérale."],
    de: ["Körperrundungsindex (BRI-Rechner)", "Berechnet BRI (1–20), Exzentrizität und Taille-Höhe-Verhältnis für präzises Viszeralfett-Screening."],
    pt: ["Índice de Redondez Corporal (BRI)", "Calcule o BRI (1–20), excentricidade e razão cintura-altura para avaliar gordura visceral."],
    "pt-pt": ["Índice de Redondez Corporal (BRI)", "Calcule o BRI (1–20), excentricidade e rácio cintura-altura para avaliar gordura visceral."],
    tr: ["Vücut Yuvarlaklık Endeksi (BRI)", "İç organ yağlanmasını ve sağlık riskini değerlendirmek için BRI (1–20) ve bel-boy oranını hesaplayın."],
    zh: ["身体圆度指数计算器 (BRI)", "计算 BRI 指数（1–20）、偏心率与腰高比，比 BMI 更精准地评估内脏脂肪风险。"],
    ru: ["Индекс округлости тела (BRI)", "Рассчитайте индекс BRI (1–20), эксцентриситет и отношение талии к росту для оценки висцерального жира."],
    hi: ["बॉडी राउंडनेस इंडेक्स (BRI) कैलकुलेटर", "आंत के वसा और स्वास्थ्य जोखिम के सटीक मूल्यांकन के लिए BRI (1–20) और कमर-लंबाई अनुपात निकालें।"],
    ja: ["体丸み指数（BRI）計算機", "BRI（1〜20）・離心率・身長腹囲比を算出し、内臓脂肪と健康リスクを高精度に評価します。"],
    ko: ["신체 원형도 지수(BRI) 계산기", "BRI(1–20), 이심률, 허리-신장 비율을 계산해 내장지방과 건강 위험도를 정밀 평가합니다."],
  },
  "ponderal-index": {
    es: ["Índice Ponderal (Corpulencia / Rohrer)", "Evalúa la delgadez 3D (W/H³) en adultos y recién nacidos reduciendo el sesgo de estatura del IMC."],
    fr: ["Indice Pondéral (Corpulence / Rohrer)", "Mesurez la corpulence 3D (P/T³) chez l'adulte et le nouveau-né sans biais de taille."],
    de: ["Ponderal-Index (Rohrer-Index)", "Misst die 3D-Körperproportion (G/L³) für Erwachsene und Neugeborene genauer als der BMI."],
    pt: ["Índice Ponderal (Corpulência / Rohrer)", "Avalie a proporção 3D (P/A³) em adultos e recém-nascidos com menor distorção pela altura."],
    "pt-pt": ["Índice Ponderal (Rohrer)", "Avalie a proporcionalidade 3D (P/A³) em adultos e recém-nascidos reduzindo o viés da altura."],
    tr: ["Ponderal İndeks (Rohrer Endeksi)", "Yetişkinler ve yenidoğanlar için 3B vücut oranı (A/B³) ile daha dengeli kilo değerlendirmesi."],
    zh: ["庞德尔指数计算器 (Ponderal Index)", "采用三维比例公式 W/H³ 评估成人与新生儿体格匀称度，减少身高对 BMI 的偏差。"],
    ru: ["Пондераловый индекс (Рорера)", "Трёхмерная оценка телосложения (M/H³) для взрослых и новорождённых с меньшим искажением роста."],
    hi: ["पोंडराल इंडेक्स (कोरपुलेंस / रोहरर)", "वयस्कों व नवजातों के लिए 3D सूत्र W/H³ से ऊँचाई के प्रभाव के बिना शरीर संतुलन मापें।"],
    ja: ["ポンデラル指数（ローレル指数）", "成人・新生児向けに3次元比率 W/H³ で体格バランスを評価し、身長による誤差を軽減します。"],
    ko: ["폰데랄 지수(로러 지수) 계산기", "성인과 신생아의 3차원 체격 비율(W/H³)을 계산해 신장으로 인한 BMI 편향을 줄입니다."],
  },
  "metabolic-age-calculator": {
    es: ["Calculadora de Edad Metabólica", "Compara tu TMB (Mifflin-St Jeor) y nivel de actividad con el promedio poblacional."],
    fr: ["Calculateur d'Âge Métabolique", "Comparez votre métabolisme de base (Mifflin-St Jeor) aux références de votre âge."],
    de: ["Stoffwechselalter-Rechner", "Vergleicht Ihren Grundumsatz (Mifflin-St Jeor) und Aktivität mit dem Altersdurchschnitt."],
    pt: ["Calculadora de Idade Metabólica", "Compare sua TMB (Mifflin-St Jeor) e atividade com a média populacional da sua idade."],
    "pt-pt": ["Calculadora de Idade Metabólica", "Compare o metabolismo basal (Mifflin-St Jeor) e atividade com os valores médios da idade."],
    tr: ["Metabolik Yaş Hesaplayıcı", "Bazal metabolizma hızınızı (Mifflin-St Jeor) ve aktivite düzeyinizi yaş ortalamasıyla karşılaştırın."],
    zh: ["代谢年龄计算器", "基于 Mifflin-St Jeor 基础代谢率与活动水平，对比同龄人群评估您的代谢年龄。"],
    ru: ["Калькулятор метаболического возраста", "Сравните ваш базовый обмен (Миффлина–Сан Жеора) с возрастной нормой."],
    hi: ["मेटाबोलिक आयु कैलकुलेटर", "अपनी BMR (Mifflin-St Jeor) और गतिविधि की तुलना आयु-मानकों से कर मेटाबोलिक उम्र जानें।"],
    ja: ["代謝年齢（体内年齢）計算機", "基礎代謝量（Mifflin-St Jeor法）と活動レベルを同年代の基準値と比較して代謝年齢を推定します。"],
    ko: ["대사 나이(신체 나이) 계산기", "Mifflin-St Jeor 기초대사량과 활동 수준을 동년배 기준치와 비교해 대사 나이를 추정합니다."],
  },
  "body-adiposity-index": {
    es: ["Índice de Adiposidad Corporal (BAI) y ABSI", "Estima tu % de grasa usando solo cadera y altura (Bergman) junto al índice de riesgo ABSI."],
    fr: ["Indice d'Adiposité Corporelle (BAI & ABSI)", "Estimez votre % de graisse grâce aux hanches et à la taille (Bergman) plus le score ABSI."],
    de: ["Körperfett-Adipositas-Index (BAI & ABSI)", "Schätzt den Körperfettanteil ohne Waage über Hüfte & Größe sowie das ABSI-Risiko."],
    pt: ["Índice de Adiposidade Corporal (BAI & ABSI)", "Estime o % de gordura apenas com quadril e altura (Bergman) junto ao índice ABSI."],
    "pt-pt": ["Índice de Adiposidade Corporal (BAI & ABSI)", "Estime a massa gorda através da anca e altura (Bergman) e consulte o risco ABSI."],
    tr: ["Vücut Yağlanma Endeksi (BAI & ABSI)", "Tartısız olarak kalça ve boy ölçüsüyle yağ oranını (BAI) ve ABSI riskini hesaplayın."],
    zh: ["身体肥胖指数计算器 (BAI & ABSI)", "无需体重秤，仅通过臀围与身高估算体脂率（BAI），并评估 ABSI 腹型肥胖风险。"],
    ru: ["Индекс ожирения тела (BAI и ABSI)", "Оценка процента жира по обхвату бёдер и росту без весов, плюс индекс риска ABSI."],
    hi: ["बॉडी एडिपोसिटी इंडेक्स (BAI एवं ABSI)", "बिना तराजू के कूल्हे और लंबाई से शरीर में वसा % (BAI) और ABSI जोखिम की गणना करें।"],
    ja: ["体脂肪指数（BAI & ABSI）計算機", "体重計を使わずヒップと身長から体脂肪率（BAI）を推定し、ABSIで腹部リスクも評価します。"],
    ko: ["체지방 지수(BAI & ABSI) 계산기", "체중계 없이 엉덩이 둘레와 신장만으로 체지방률(BAI)을 추정하고 ABSI 복부 위험도를 평가합니다."],
  },
};

export const HEALTH_STAGE1_FIELD_LABELS: Record<ExtraLocale, Record<string, string>> = {
  es: { unitSystem: "Unidades de medida", waistCm: "Cintura (opcional, 0 para omitir)", mode: "Modo de evaluación", age: "Edad (años)", hipCm: "Circunferencia de cadera (cm)", heightCm: "Altura (cm / pulg)", weightKg: "Peso (kg / lb)", activityLevel: "Nivel de actividad" },
  fr: { unitSystem: "Système d'unités", waistCm: "Tour de taille (optionnel, 0 = ignorer)", mode: "Mode d'évaluation", age: "Âge (ans)", hipCm: "Tour de hanches (cm)", heightCm: "Taille (cm / po)", weightKg: "Poids (kg / lb)", activityLevel: "Niveau d'activité" },
  de: { unitSystem: "Maßeinheiten", waistCm: "Taillenumfang (optional, 0 = überspringen)", mode: "Bewertungsmodus", age: "Alter (Jahre)", hipCm: "Hüftumfang (cm)", heightCm: "Größe (cm / Zoll)", weightKg: "Gewicht (kg / lb)", activityLevel: "Aktivitätslevel" },
  pt: { unitSystem: "Sistema de unidades", waistCm: "Cintura (opcional, 0 para pular)", mode: "Modo de avaliação", age: "Idade (anos)", hipCm: "Circunferência do quadril (cm)", heightCm: "Altura (cm / pol)", weightKg: "Peso (kg / lb)", activityLevel: "Nível de atividade" },
  "pt-pt": { unitSystem: "Sistema de unidades", waistCm: "Cintura (opcional, 0 = ignorar)", mode: "Modo de avaliação", age: "Idade (anos)", hipCm: "Perímetro da anca (cm)", heightCm: "Altura (cm / pol)", weightKg: "Peso (kg / lb)", activityLevel: "Nível de atividade" },
  tr: { unitSystem: "Ölçü birimi", waistCm: "Bel çevresi (isteğe bağlı, 0 = atla)", mode: "Değerlendirme modu", age: "Yaş (yıl)", hipCm: "Kalça çevresi (cm)", heightCm: "Boy (cm / inç)", weightKg: "Kilo (kg / lb)", activityLevel: "Aktivite düzeyi" },
  zh: { unitSystem: "计量单位", waistCm: "腰围（可选，填 0 跳过）", mode: "评估模式", age: "年龄（岁）", hipCm: "臀围 (cm)", heightCm: "身高 (cm / in)", weightKg: "体重 (kg / lb)", activityLevel: "活动强度" },
  ru: { unitSystem: "Единицы измерения", waistCm: "Талия (необязательно, 0 — пропустить)", mode: "Режим оценки", age: "Возраст (лет)", hipCm: "Обхват бёдер (см)", heightCm: "Рост (см / дюйм)", weightKg: "Вес (кг / фунт)", activityLevel: "Уровень активности" },
  hi: { unitSystem: "माप की इकाई", waistCm: "कमर की माप (वैकल्पिक, 0 छोड़ने के लिए)", mode: "मूल्यांकन मोड", age: "आयु (वर्ष)", hipCm: "कूल्हे की परिधि (सेमी)", heightCm: "ऊँचाई (सेमी / इंच)", weightKg: "वज़न (किग्रा / पाउंड)", activityLevel: "गतिविधि स्तर" },
  ja: { unitSystem: "単位系", waistCm: "ウエスト（任意、0でスキップ）", mode: "評価モード", age: "年齢（歳）", hipCm: "ヒップ周囲径 (cm)", heightCm: "身長 (cm / in)", weightKg: "体重 (kg / lb)", activityLevel: "活動レベル" },
  ko: { unitSystem: "단위계", waistCm: "허리 둘레 (선택, 0 = 생략)", mode: "평가 모드", age: "나이 (세)", hipCm: "엉덩이 둘레 (cm)", heightCm: "신장 (cm / in)", weightKg: "체중 (kg / lb)", activityLevel: "활동 수준" },
};

export const HEALTH_STAGE1_METRICS_AR: Record<string, string> = {
  "BRI Score (1–20)": "درجة مؤشر استدارة الجسم (1–20)",
  "Visceral Risk Level": "مستوى خطر الدهون الحشوية",
  "Waist-to-Height Ratio": "نسبة الخصر إلى الطول (WHtR)",
  "Body Eccentricity (e)": "معامل الانحراف الإهليلجي (e)",
  "Ideal Waist Target (<0.5×H)": "محيط الخصر المثالي (<0.5 × الطول)",
  "Ponderal Index": "مؤشر بوندرال (السمنة الثلاثي)",
  "Classification": "التصنيف الصحي",
  "Weight (grams)": "الوزن بالجرام",
  "Normal Length Weight Range": "نطاق الوزن الطبيعي للطول",
  "Optimal Weight Range (PI 11–14)": "نطاق الوزن المثالي (PI 11–14)",
  "Equivalent BMI": "مؤشر BMI المكافئ",
  "Estimated Metabolic Age": "العمر الأيضي التقديري",
  "Age Gap vs Chronological": "الفرق عن العمر الزمني",
  "Basal Metabolic Rate (BMR)": "معدل الأيض الأساسي (BMR)",
  "Daily Energy (TDEE)": "إجمالي الطاقة اليومية (TDEE)",
  "Healthy Reference BMR": "المعدل المرجعي الصحي",
  "Body Adiposity Index (BAI)": "مؤشر السمنة الجسدي (BAI)",
  "Healthy BAI Range": "نطاق BAI الصحي",
  "Estimated Fat / Lean Mass": "كتلة الدهون / الكتلة الصافية",
  "ABSI Shape Index": "مؤشر شكل الجسم (ABSI)",
  "Miller / Hamwi": "معادلتا ميلر / هاموي",
  "BMI Midpoint (21.7)": "الوزن الوسطي لـ BMI (21.7)",
  "FFMI (Muscle Index)": "مؤشر الكتلة العضلية الصافية (FFMI)",
  "BMI Comparison": "مقارنة مع BMI",
};

export const HEALTH_STAGE1_SCHEDULE_AR: Record<string, string> = {
  "BRI Range": "نطاق BRI",
  "Risk Classification": "تصنيف المخاطر",
  "WHtR Equivalent": "المكافئ في WHtR",
  "PI Range (g/cm³)": "نطاق المؤشر (جم/سم³)",
  "Newborn Interpretation": "تفسير المولود",
  "PI Range (kg/m³)": "نطاق المؤشر (كجم/م³)",
  "Adult Interpretation": "تفسير البالغين",
  "Gap vs Age": "الفرق عن العمر",
  "Metabolic Meaning": "المعنى الأيضي",
  "Action Plan": "التوصية",
  "Age Group": "الفئة العمرية",
  "Women Healthy": "نطاق النساء الصحي",
  "Men Healthy": "نطاق الرجال الصحي",
  "Women High Risk": "خطر مرتفع للنساء",
  "Men High Risk": "خطر مرتفع للرجال",
  "WHO Category": "فئة منظمة الصحة العالمية",
  "BMI Range (kg/m²)": "نطاق BMI",
  "Risk Status": "مستوى الخطر",
};

export const HEALTH_STAGE1_BREAKDOWN_AR: Record<string, string> = {
  "Current BRI": "مؤشر BRI الحالي",
  "Remaining Scale (to 20)": "المتبقي على المقياس (20)",
  "Basal Metabolism (BMR)": "الأيض الأساسي (BMR)",
  "Activity Burn": "حرق النشاط البدني",
  "Estimated Fat Mass (kg)": "كتلة الدهون التقديرية (كجم)",
};

export const HEALTH_STAGE1_SCHEDULE_EXTRA: Record<string, LocaleText> = {
  "WHO Category": { es: "Categoría OMS", fr: "Catégorie OMS", de: "WHO-Kategorie", pt: "Categoria OMS", "pt-pt": "Categoria OMS", tr: "DSÖ Kategorisi", zh: "WHO 分类", ru: "Категория ВОЗ", hi: "WHO श्रेणी", ja: "WHO分類", ko: "WHO 분류" },
  "Risk Status": { es: "Riesgo", fr: "Risque", de: "Risikostatus", pt: "Risco", "pt-pt": "Risco", tr: "Risk Durumu", zh: "风险等级", ru: "Уровень риска", hi: "जोखिम स्तर", ja: "リスク区分", ko: "위험 수준" },
  "BRI Range": { es: "Rango BRI", fr: "Plage BRI", de: "BRI-Bereich", pt: "Faixa BRI", "pt-pt": "Intervalo BRI", tr: "BRI Aralığı", zh: "BRI 范围", ru: "Диапазон BRI", hi: "BRI सीमा", ja: "BRI範囲", ko: "BRI 범위" },
  "Age Group": { es: "Grupo de edad", fr: "Tranche d'âge", de: "Altersgruppe", pt: "Faixa etária", "pt-pt": "Faixa etária", tr: "Yaş Grubu", zh: "年龄段", ru: "Возраст", hi: "आयु वर्ग", ja: "年齢層", ko: "연령대" },
};

export const HEALTH_STAGE1_BREAKDOWN_EXTRA: Record<string, LocaleText> = {
  "Current BRI": { es: "BRI actual", fr: "BRI actuel", de: "Aktueller BRI", pt: "BRI atual", "pt-pt": "BRI atual", tr: "Mevcut BRI", zh: "当前 BRI", ru: "Текущий BRI", hi: "वर्तमान BRI", ja: "現在のBRI", ko: "현재 BRI" },
  "Activity Burn": { es: "Gasto por actividad", fr: "Dépense d'activité", de: "Aktivitätsverbrauch", pt: "Gasto por atividade", "pt-pt": "Gasto por atividade", tr: "Aktivite Harcaması", zh: "活动消耗", ru: "Расход на активность", hi: "गतिविधि खर्च", ja: "活動消費", ko: "활동 소비" },
};
