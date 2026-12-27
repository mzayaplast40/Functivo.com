import type { LocaleCode } from "@/i18n/translations";

type ExtraLocale = Exclude<LocaleCode, "en" | "ar" | "it" | "bn" | "id">;
type CalcTuple = Record<ExtraLocale, [name: string, desc: string]>;
type LocaleText = Record<ExtraLocale, string>;

export const HEALTH_EXTRA_CALC: Record<string, CalcTuple> = {
  "daily-water-intake": {
    es: [
      "Calculadora inteligente de hidratación y agua",
      "Aplica la fórmula de peso (30–35 ml/kg), ejercicio, temperatura, cafeína, tamaño de botella y horario acumulado.",
    ],
    fr: [
      "Calculateur d'hydratation intelligente",
      "Combine la règle de poids (30–35 ml/kg), le sport, la température, la taille de gourde et le planning cumulé.",
    ],
    de: [
      "Intelligenter Trink- & Hydrationsrechner",
      "Berechnet Ihren Wasserbedarf (30–35 ml/kg), Training, Wetter, Flaschenanzahl und den stündlichen Trinkplan.",
    ],
    pt: [
      "Calculadora inteligente de hidratação e água",
      "Usa a fórmula de peso (30–35 ml/kg), exercício, clima, cafeína, tamanho da garrafa e cronograma diário.",
    ],
    "pt-pt": [
      "Calculadora inteligente de hidratação",
      "Aplica a regra de peso (30–35 ml/kg), exercício, calor, tamanho da garrafa e plano diário acumulado.",
    ],
    tr: [
      "Akıllı Su ve Hidrasyon Hesaplayıcı",
      "Kilo formülü (30–35 ml/kg), egzersiz, sıcaklık, şişe boyutu ve saatlik birikimli içme planını hesaplar.",
    ],
    zh: [
      "智能饮水与全天补水计算器",
      "结合体重公式 (30–35 ml/kg)、运动时长、气温、咖啡因及水瓶容量计算瓶数与分时段累计补水表。",
    ],
    ru: [
      "Умный калькулятор воды и гидратации",
      "Учитывает формулу веса (30–35 мл/кг), тренировки, климат, объём бутылки и почасовой график питья.",
    ],
    hi: [
      "स्मार्ट हाइड्रेशन व दैनिक पानी कैलकुलेटर",
      "वज़न नियम (30–35 ml/kg), व्यायाम, तापमान, बोतल आकार और प्रति घंटे की संचयी जल योजना निकालें।",
    ],
    ja: [
      "スマート水分補給・必要飲水量計算機",
      "体重基準（30〜35 ml/kg）・運動時間・気温・マイボトル容量から必要本数と時間割を算出します。",
    ],
    ko: [
      "스마트 일일 수분 섭취량 계산기",
      "체중 기준(30–35 ml/kg), 운동 시간, 기온, 카페인, 물병 용량을 반영해 필요 물병 수와 시간대별 음수표를 계산합니다.",
    ],
  },
  "target-heart-rate-zones": {
    es: [
      "Zonas de frecuencia cardíaca (Karvonen)",
      "Calcula tus rangos de pulso para quemar grasa, cardio, umbral y esfuerzo máximo según tu edad.",
    ],
    fr: [
      "Zones de fréquence cardiaque (Karvonen)",
      "Calculez vos plages de pouls (brûle-graisse, cardio, seuil, pic) selon l'âge et le pouls au repos.",
    ],
    de: [
      "Ziel-Herzfrequenzzonen (Karvonen)",
      "Berechnet Trainingszonen für Fettverbrennung, Ausdauer, Schwelle und Maximum nach Alter & Ruhepuls.",
    ],
    pt: [
      "Zonas de frequência cardíaca (Karvonen)",
      "Calcule faixas ideais de batimentos para queima de gordura, cardio e pico com a fórmula Karvonen.",
    ],
    "pt-pt": [
      "Zonas de frequência cardíaca (Karvonen)",
      "Calcule os intervalos de batimentos para queima de gordura, cardio e esforço máximo pela idade.",
    ],
    tr: [
      "Hedef Kalp Atış Hızı Bölgeleri",
      "Karvonen formülüyle yaş ve dinlenik nabza göre yağ yakımı, kardiyo ve maksimum bölgeleri hesaplayın.",
    ],
    zh: [
      "目标心率区间计算器（卡氏公式）",
      "基于年龄与静息心率，采用 Karvonen 公式计算燃脂、有氧、乳酸阈值及极限心率区间。",
    ],
    ru: [
      "Целевые зоны пульса (Карвонен)",
      "Расчёт зон пульса для жиросжигания, кардио и пиковой нагрузки по возрасту и пульсу покоя.",
    ],
    hi: [
      "लक्ष्य हृदय गति ज़ोन (कार्वोनेन)",
      "आयु और विश्राम नाड़ी से फ़ैट-बर्न, कार्डियो, थ्रेशोल्ड और पीक हार्ट रेट ज़ोन की गणना करें।",
    ],
    ja: [
      "目標心拍数ゾーン（カルボーネン法）",
      "年齢と安静時心拍数から脂肪燃焼・有酸素・閾値・最大強度ゾーンを算出。",
    ],
    ko: [
      "목표 심박수 구간 계산기 (카르보넨)",
      "나이와 안정 시 심박수를 바탕으로 지방 연소, 유산소, 젖산 역치, 최대 강도 심박 구간을 계산합니다.",
    ],
  },
};

export const HEALTH_EXTRA_FIELD_LABELS: Record<ExtraLocale, Record<string, string>> = {
  es: {
    bodyWeightKg: "Peso corporal (kg)",
    activityLevel: "Nivel de actividad",
    exerciseMinutes: "Ejercicio diario (min)",
    weatherClimate: "Clima / temperatura",
    coffeeCups: "Tazas de café / té al día",
    hrAge: "Edad (años)",
    restingHr: "Frecuencia en reposo (lpm)",
    hrMaxFormula: "Fórmula de FC máx.",
    trainingGoal: "Objetivo principal",
  },
  fr: {
    bodyWeightKg: "Poids corporel (kg)",
    activityLevel: "Niveau d'activité",
    exerciseMinutes: "Exercice quotidien (min)",
    weatherClimate: "Climat / température",
    coffeeCups: "Tasses de café / thé par jour",
    hrAge: "Âge (ans)",
    restingHr: "Pouls au repos (bpm)",
    hrMaxFormula: "Formule FC max.",
    trainingGoal: "Objectif d'entraînement",
  },
  de: {
    bodyWeightKg: "Körpergewicht (kg)",
    activityLevel: "Aktivitätsniveau",
    exerciseMinutes: "Tägliches Training (Min.)",
    weatherClimate: "Klima / Temperatur",
    coffeeCups: "Tassen Kaffee / Tee pro Tag",
    hrAge: "Alter (Jahre)",
    restingHr: "Ruhepuls (bpm)",
    hrMaxFormula: "HFmax-Formel",
    trainingGoal: "Trainingsziel",
  },
  pt: {
    bodyWeightKg: "Peso corporal (kg)",
    activityLevel: "Nível de atividade",
    exerciseMinutes: "Exercício diário (min)",
    weatherClimate: "Clima / temperatura",
    coffeeCups: "Xícaras de café / chá por dia",
    hrAge: "Idade (anos)",
    restingHr: "Batimentos em repouso (bpm)",
    hrMaxFormula: "Fórmula de FC máx.",
    trainingGoal: "Objetivo do treino",
  },
  "pt-pt": {
    bodyWeightKg: "Peso corporal (kg)",
    activityLevel: "Nível de atividade",
    exerciseMinutes: "Exercício diário (min)",
    weatherClimate: "Clima / temperatura",
    coffeeCups: "Chávenas de café / chá por dia",
    hrAge: "Idade (anos)",
    restingHr: "Batimentos em repouso (bpm)",
    hrMaxFormula: "Fórmula de FC máx.",
    trainingGoal: "Objetivo de treino",
  },
  tr: {
    bodyWeightKg: "Vücut Ağırlığı (kg)",
    activityLevel: "Aktivite Düzeyi",
    exerciseMinutes: "Günlük Egzersiz (dk)",
    weatherClimate: "İklim / Sıcaklık",
    coffeeCups: "Günlük Kahve / Çay Fincanı",
    hrAge: "Yaş",
    restingHr: "Dinlenik Nabız (bpm)",
    hrMaxFormula: "Maks. Nabız Formülü",
    trainingGoal: "Antrenman Hedefi",
  },
  zh: {
    bodyWeightKg: "体重 (kg)",
    activityLevel: "日常活动水平",
    exerciseMinutes: "每日运动时长 (分钟)",
    weatherClimate: "气候 / 温度",
    coffeeCups: "每日咖啡/茶杯数",
    hrAge: "年龄 (岁)",
    restingHr: "静息心率 (bpm)",
    hrMaxFormula: "最大心率公式",
    trainingGoal: "主要训练目标",
  },
  ru: {
    bodyWeightKg: "Вес тела (кг)",
    activityLevel: "Уровень активности",
    exerciseMinutes: "Тренировки в день (мин)",
    weatherClimate: "Климат / температура",
    coffeeCups: "Чашки кофе / чая в день",
    hrAge: "Возраст (лет)",
    restingHr: "Пульс в покое (уд/мин)",
    hrMaxFormula: "Формула ЧСС макс.",
    trainingGoal: "Цель тренировки",
  },
  hi: {
    bodyWeightKg: "शरीर का वज़न (kg)",
    activityLevel: "गतिविधि स्तर",
    exerciseMinutes: "दैनिक व्यायाम (मिनट)",
    weatherClimate: "जलवायु / तापमान",
    coffeeCups: "दैनिक कॉफ़ी / चाय कप",
    hrAge: "आयु (वर्ष)",
    restingHr: "विश्राम हृदय गति (bpm)",
    hrMaxFormula: "अधिकतम HR सूत्र",
    trainingGoal: "मुख्य प्रशिक्षण लक्ष्य",
  },
  ja: {
    bodyWeightKg: "体重 (kg)",
    activityLevel: "活動レベル",
    exerciseMinutes: "1日の運動時間 (分)",
    weatherClimate: "気候 / 気温",
    coffeeCups: "1日のコーヒー/茶杯数",
    hrAge: "年齢 (歳)",
    restingHr: "安静時心拍数 (bpm)",
    hrMaxFormula: "最大心拍数公式",
    trainingGoal: "主なトレーニング目的",
  },
  ko: {
    bodyWeightKg: "체중 (kg)",
    activityLevel: "활동 수준",
    exerciseMinutes: "일일 운동 시간 (분)",
    weatherClimate: "기후 / 기온",
    coffeeCups: "일일 커피/차 잔 수",
    hrAge: "나이 (세)",
    restingHr: "안정 시 심박수 (bpm)",
    hrMaxFormula: "최대 심박수 공식",
    trainingGoal: "주요 운동 목표",
  },
};

export const HEALTH_EXTRA_SCHEDULE_AR: Record<string, string> = {
  "Volume (ml)": "الكمية (مل)",
  Zone: "النطاق",
  Intensity: "شدة الجهد",
  "Min BPM": "أدنى نبض",
  "Max BPM": "أعلى نبض",
  Focus: "التركيز التدريبي",
};

export const HEALTH_EXTRA_SCHEDULE_EXTRA: Record<string, LocaleText> = {
  "Volume (ml)": { es: "Volumen (ml)", fr: "Volume (ml)", de: "Menge (ml)", pt: "Volume (ml)", "pt-pt": "Volume (ml)", tr: "Miktar (ml)", zh: "饮水量 (ml)", ru: "Объём (мл)", hi: "मात्रा (ml)", ja: "量 (ml)", ko: "섭취량 (ml)" },
  Zone: { es: "Zona", fr: "Zone", de: "Zone", pt: "Zona", "pt-pt": "Zona", tr: "Bölge", zh: "区间", ru: "Зона", hi: "ज़ोन", ja: "ゾーン", ko: "구간" },
  Intensity: { es: "Intensidad", fr: "Intensité", de: "Intensität", pt: "Intensidade", "pt-pt": "Intensidade", tr: "Yoğunluk", zh: "强度", ru: "Интенсивность", hi: "तीव्रता", ja: "強度", ko: "강도" },
  "Min BPM": { es: "BPM mín.", fr: "BPM min", de: "Min. BPM", pt: "BPM mín.", "pt-pt": "BPM mín.", tr: "Min. Nabız", zh: "最低心率", ru: "Мин. ЧСС", hi: "न्यूनतम BPM", ja: "下限BPM", ko: "최소 BPM" },
  "Max BPM": { es: "BPM máx.", fr: "BPM max", de: "Max. BPM", pt: "BPM máx.", "pt-pt": "BPM máx.", tr: "Maks. Nabız", zh: "最高心率", ru: "Макс. ЧСС", hi: "अधिकतम BPM", ja: "上限BPM", ko: "최대 BPM" },
  Focus: { es: "Enfoque", fr: "Objectif", de: "Fokus", pt: "Foco", "pt-pt": "Foco", tr: "Odak", zh: "训练重点", ru: "Цель", hi: "फ़ोकस", ja: "効果", ko: "운동 효과" },
};

export const HEALTH_EXTRA_BREAKDOWN_AR: Record<string, string> = {
  "Activity & Exercise": "النشاط والتمرين",
  "Climate Adjustment": "تأثير المناخ",
  "Caffeine Offset": "تعويض الكافيين",
  "Resting Base": "نبض الراحة الأساسي",
  "Warm-Up Band": "نطاق الإحماء",
  "Fat Burn Band": "نطاق حرق الدهون",
  "Cardio Band": "نطاق اللياقة القلبية",
  "Threshold & Peak": "العتبة والجهد الأقصى",
};

export const HEALTH_EXTRA_BREAKDOWN_EXTRA: Record<string, LocaleText> = {
  "Activity & Exercise": { es: "Actividad y ejercicio", fr: "Activité et sport", de: "Aktivität & Training", pt: "Atividade e treino", "pt-pt": "Atividade e treino", tr: "Aktivite ve Egzersiz", zh: "活动与运动补充", ru: "Активность и спорт", hi: "गतिविधि और व्यायाम", ja: "活動・運動分", ko: "활동·운동" },
  "Climate Adjustment": { es: "Ajuste climático", fr: "Climat", de: "Klimaausgleich", pt: "Ajuste climático", "pt-pt": "Ajuste climático", tr: "İklim Payı", zh: "气候高温调节", ru: "Поправка на климат", hi: "जलवायु समायोजन", ja: "気候補正", ko: "기후 보정" },
  "Caffeine Offset": { es: "Compensación cafeína", fr: "Caféine", de: "Koffein-Ausgleich", pt: "Compensação cafeína", "pt-pt": "Compensação cafeína", tr: "Kafein Dengesi", zh: "咖啡因补偿", ru: "Компенсация кофеина", hi: "कैफीन संतुलन", ja: "カフェイン補正", ko: "카페인 보정" },
  "Resting Base": { es: "Base en reposo", fr: "Base repos", de: "Ruhepuls-Basis", pt: "Base em repouso", "pt-pt": "Base em repouso", tr: "Dinlenik Taban", zh: "静息心率基础", ru: "База покоя", hi: "विश्राम आधार", ja: "安静時ベース", ko: "안정 시 기본" },
  "Warm-Up Band": { es: "Calentamiento", fr: "Échauffement", de: "Aufwärmzone", pt: "Aquecimento", "pt-pt": "Aquecimento", tr: "Isınma Bandı", zh: "热身区间", ru: "Разминка", hi: "वॉर्म-अप बैंड", ja: "ウォームアップ", ko: "워밍업 구간" },
  "Fat Burn Band": { es: "Quema grasa", fr: "Brûle-graisse", de: "Fettverbrennung", pt: "Queima gordura", "pt-pt": "Queima gordura", tr: "Yağ Yakım Bandı", zh: "燃脂区间", ru: "Жиросжигание", hi: "फ़ैट बर्न बैंड", ja: "脂肪燃焼", ko: "지방 연소 구간" },
  "Cardio Band": { es: "Cardio aeróbico", fr: "Cardio", de: "Ausdauerzone", pt: "Cardio aeróbico", "pt-pt": "Cardio aeróbico", tr: "Kardiyo Bandı", zh: "有氧区间", ru: "Кардио", hi: "कार्डियो बैंड", ja: "有酸素", ko: "유산소 구간" },
  "Threshold & Peak": { es: "Umbral y pico", fr: "Seuil et pic", de: "Schwelle & Peak", pt: "Limiar e pico", "pt-pt": "Limiar e pico", tr: "Eşik ve Zirve", zh: "阈值与极限", ru: "Порог и пик", hi: "थ्रेशोल्ड व पीक", ja: "閾値・ピーク", ko: "역치·최대 구간" },
};
