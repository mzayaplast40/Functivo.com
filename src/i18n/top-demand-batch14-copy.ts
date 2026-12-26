import type { LocaleCode } from "@/i18n/translations";

type ExtraLocale = Exclude<LocaleCode, "en" | "ar">;
type CalcTuple = Record<ExtraLocale, [name: string, desc: string]>;
type LocaleText = Record<ExtraLocale, string>;

export const TOP_DEMAND_BATCH14_CALC: Record<string, CalcTuple> = {
  "final-grade-needed": {
    es: [
      "Calculadora de nota necesaria en el examen final",
      "Calcula la calificación exacta que necesitas en tu examen final para alcanzar la nota objetivo, con el máximo y mínimo posibles.",
    ],
    fr: [
      "Calculateur de note requise à l'examen final",
      "Calculez la note exacte nécessaire à votre examen final pour atteindre votre moyenne cible, avec les bornes min/max possibles.",
    ],
    de: [
      "Abschlussprüfungs-Notenrechner (Benötigte Note)",
      "Berechnet die exakt benötigte Note in der Abschlussprüfung für deine Wunschnote inkl. maximal und minimal erreichbarer Gesamtnote.",
    ],
    pt: [
      "Calculadora de nota necessária na prova final",
      "Calcule a pontuação exata necessária na prova final para atingir a média desejada, com nota máxima e mínima possíveis.",
    ],
    "pt-pt": [
      "Calculadora de nota necessária no exame final",
      "Calcule a nota exata necessária no exame final para atingir a classificação objetivo, com valores máximo e mínimo possíveis.",
    ],
    tr: [
      "Final Sınavı Gereken Not Hesaplayıcı",
      "Hedef ders notunuza ulaşmak için final sınavından almanız gereken tam puanı ve olası en yüksek/en düşük ortalamayı hesaplayın.",
    ],
    zh: [
      "期末考试目标分数计算器",
      "根据当前成绩与期末占比，精准算出达成目标总评所需的期末最低分数及最高/最低可能成绩。",
    ],
    ru: [
      "Калькулятор нужной оценки за финальный экзамен",
      "Вычисляет точный балл на итоговом экзамене для достижения целевой оценки с учётом веса экзамена и границ возможного.",
    ],
    hi: [
      "फ़ाइनल परीक्षा आवश्यक अंक कैलकुलेटर",
      "लक्ष्य ग्रेड पाने के लिए फ़ाइनल परीक्षा में ज़रूरी सटीक अंक, अधिकतम/न्यूनतम संभव परिणाम और परिदृश्य तालिका निकालें।",
    ],
    ja: [
      "期末試験・必要点数計算機",
      "現在の成績と期末配点から、目標評価に届くための必要点数と最高・最低の到達成績を即座に算出します。",
    ],
  },
  "ph-poh-concentration": {
    es: [
      "Calculadora de pH, pOH y concentración [H⁺] / [OH⁻]",
      "Convierte al instante entre pH, pOH, [H⁺] y [OH⁻] con clasificación de acidez/alcalinidad y comparación con sustancias cotidianas.",
    ],
    fr: [
      "Calculateur pH, pOH et concentration [H⁺] / [OH⁻]",
      "Convertissez instantanément pH, pOH, [H⁺] et [OH⁻] avec classification acide/basique et échelle de substances courantes.",
    ],
    de: [
      "pH-, pOH- & Ionenkonzentrations-Rechner",
      "Rechnet sofort zwischen pH, pOH, [H⁺] und [OH⁻] um, inkl. Säure-/Base-Einstufung und Vergleich mit Alltagssubstanzen.",
    ],
    pt: [
      "Calculadora de pH, pOH e concentração [H⁺] / [OH⁻]",
      "Converta instantaneamente entre pH, pOH, [H⁺] e [OH⁻] com classificação ácida/básica e tabela de substâncias comuns.",
    ],
    "pt-pt": [
      "Calculadora de pH, pOH e concentração [H⁺] / [OH⁻]",
      "Converta rapidamente entre pH, pOH, [H⁺] e [OH⁻] com classificação de acidez/alcalinidade e comparação prática.",
    ],
    tr: [
      "pH, pOH ve [H⁺] / [OH⁻] Derişim Hesaplayıcı",
      "pH, pOH, [H⁺] ve [OH⁻] değerleri arasında anında dönüşüm yapın; asit/baz sınıfını ve günlük maddelerle karşılaştırmayı görün.",
    ],
    zh: [
      "pH、pOH 与氢/氢氧根离子浓度计算器",
      "在 pH、pOH、[H⁺] 与 [OH⁻] 摩尔浓度之间即时换算，并提供酸碱性分级及常见物质对比表。",
    ],
    ru: [
      "Калькулятор pH, pOH и концентраций [H⁺] / [OH⁻]",
      "Мгновенно переводит pH, pOH, [H⁺] и [OH⁻] с определением кислотности и шкалой привычных веществ.",
    ],
    hi: [
      "pH, pOH और [H⁺] / [OH⁻] सांद्रता कैलकुलेटर",
      "pH, pOH, [H⁺] और [OH⁻] के बीच तुरंत रूपांतरण करें, अम्लता/क्षारीयता वर्गीकरण और सामान्य पदार्थों की तुलना देखें।",
    ],
    ja: [
      "pH・pOH・水素イオン濃度計算機",
      "pH・pOH・[H⁺]・[OH⁻] を相互変換し、酸性/塩基性の判定と身近な物質の比較表を表示します。",
    ],
  },
  "projectile-motion-physics": {
    es: [
      "Calculadora de movimiento parabólico (proyectiles)",
      "Calcula el tiempo de vuelo, altura máxima, alcance horizontal y velocidad de impacto según rapidez inicial, ángulo, altura y gravedad.",
    ],
    fr: [
      "Calculateur de mouvement parabolique (balistique)",
      "Calculez le temps de vol, la hauteur maximale, la portée horizontale et la vitesse d'impact selon la vitesse, l'angle et la gravité.",
    ],
    de: [
      "Schiefer-Wurf-Rechner (Wurfparabel-Kinematik)",
      "Berechnet Flugzeit, maximale Höhe, Wurfweite und Aufprallgeschwindigkeit aus Anfangsgeschwindigkeit, Winkel, Höhe und Schwerkraft.",
    ],
    pt: [
      "Calculadora de lançamento oblíquo (projéteis)",
      "Calcule tempo de voo, altura máxima, alcance horizontal e velocidade de impacto com velocidade inicial, ângulo e gravidade.",
    ],
    "pt-pt": [
      "Calculadora de movimento de projéteis",
      "Calcule o tempo de voo, altura máxima, alcance horizontal e velocidade de impacto a partir de velocidade, ângulo e gravidade.",
    ],
    tr: [
      "Eğik Atış (Mermi Hareketi) Fizik Hesaplayıcı",
      "İlk hız, atış açısı, başlangıç yüksekliği ve yerçekimine göre uçuş süresini, maksimum yüksekliği, menzili ve çarpma hızını hesaplayın.",
    ],
    zh: [
      "抛体运动物理计算器（射程/高度/时间）",
      "输入初速度、发射角、初始高度与重力加速度，精确计算飞行时间、最大高度、水平射程与落地速度。",
    ],
    ru: [
      "Калькулятор движения тела под углом к горизонту",
      "Вычисляет время полёта, максимальную высоту, дальность и скорость падения по начальной скорости, углу, высоте и g.",
    ],
    hi: [
      "प्रक्षेप्य गति (Projectile Motion) भौतिकी कैलकुलेटर",
      "प्रारंभिक वेग, कोण, ऊँचाई और गुरुत्वाकर्षण से उड़ान समय, अधिकतम ऊँचाई, क्षैतिज परास और टकराने की गति निकालें।",
    ],
    ja: [
      "放物運動（斜方投射）物理計算機",
      "初速度・投射角・初期高さ・重力加速度から滞空時間、最高到達高度、水平到達距離、着地速度を算出します。",
    ],
  },
  "bra-size-converter": {
    es: [
      "Calculadora y conversor internacional de talla de sujetador",
      "Convierte medidas de contorno y pecho (cm) a tallas exactas US, UK, EU, FR y AU con tabla de tallas hermanas.",
    ],
    fr: [
      "Calculateur et convertisseur de taille de soutien-gorge",
      "Convertissez vos mesures sous-poitrine et poitrine (cm) en tailles exactes EU, FR, US, UK et AU avec tailles sœurs.",
    ],
    de: [
      "Internationaler BH-Größenrechner & Umrechner",
      "Rechnet Unterbrust- und Brustumfang (cm) präzise in EU-, US-, UK-, FR- und AU-BH-Größen inkl. Schwestergrößen um.",
    ],
    pt: [
      "Calculadora e conversor de tamanho de sutiã",
      "Converta medidas de tórax e busto (cm) em tamanhos exatos BR/EU, US, UK, FR e AU com tabela de tamanhos equivalentes.",
    ],
    "pt-pt": [
      "Calculadora e conversor de tamanho de soutien",
      "Converta as medidas abaixo do peito e peito (cm) para tamanhos exatos EU, FR, US, UK e AU com tamanhos alternativos.",
    ],
    tr: [
      "Uluslararası Sütyen Bedeni Hesaplayıcı",
      "Göğüs altı ve göğüs çevresi (cm) ölçülerinizden EU, US, UK, FR ve AU bedenlerini ve kardeş bedenleri hesaplayın.",
    ],
    zh: [
      "国际内衣尺码换算器（含姐妹码）",
      "根据下胸围与上胸围（厘米），精确换算 EU、US、UK、FR 与 AU 文胸尺码并提供姐妹码对照表。",
    ],
    ru: [
      "Международный калькулятор размера бюстгальтера",
      "Переводит обхват под грудью и по груди (см) в точные размеры EU, US, UK, FR и AU с таблицей смежных размеров.",
    ],
    hi: [
      "अंतर्राष्ट्रीय ब्रा साइज़ कैलकुलेटर और कन्वर्टर",
      "अंडरबस्ट और फुल बस्ट माप (cm) से सटीक US, UK, EU, FR और AU ब्रा साइज़ तथा सिस्टर साइज़ निकालें।",
    ],
    ja: [
      "国際ブラジャーサイズ換算機（姉妹サイズ対応）",
      "アンダーバストとトップバスト（cm）からEU・US・UK・FR・AUサイズと姉妹サイズ一覧を即座に計算します。",
    ],
  },
};

export const TOP_DEMAND_BATCH14_FIELD_LABELS: Record<ExtraLocale, Record<string, string>> = {
  es: {
    fgCurrentPct: "Nota actual (%)",
    fgTargetPct: "Nota objetivo (%)",
    fgFinalWeightPct: "Peso del final (%)",
    phMode: "Valor conocido",
    phInputVal: "Valor",
    pmVelocity: "Velocidad inicial v₀ (m/s)",
    pmAngleDeg: "Ángulo θ (°)",
    pmHeightM: "Altura inicial h₀ (m)",
    pmGravity: "Gravedad g (m/s²)",
    bsUnderbustCm: "Contorno bajo pecho (cm)",
    bsBustCm: "Contorno de pecho (cm)",
    bsSystem: "Región principal",
  },
  fr: {
    fgCurrentPct: "Moyenne actuelle (%)",
    fgTargetPct: "Note cible (%)",
    fgFinalWeightPct: "Coefficient final (%)",
    phMode: "Valeur connue",
    phInputVal: "Valeur",
    pmVelocity: "Vitesse initiale v₀ (m/s)",
    pmAngleDeg: "Angle θ (°)",
    pmHeightM: "Hauteur initiale h₀ (m)",
    pmGravity: "Gravité g (m/s²)",
    bsUnderbustCm: "Tour sous-poitrine (cm)",
    bsBustCm: "Tour de poitrine (cm)",
    bsSystem: "Système principal",
  },
  de: {
    fgCurrentPct: "Aktuelle Note (%)",
    fgTargetPct: "Zielnote (%)",
    fgFinalWeightPct: "Gewichtung Prüfung (%)",
    phMode: "Bekannter Wert",
    phInputVal: "Wert",
    pmVelocity: "Starttempo v₀ (m/s)",
    pmAngleDeg: "Winkel θ (°)",
    pmHeightM: "Starthöhe h₀ (m)",
    pmGravity: "Schwerkraft g (m/s²)",
    bsUnderbustCm: "Unterbrustumfang (cm)",
    bsBustCm: "Brustumfang (cm)",
    bsSystem: "Hauptsystem",
  },
  pt: {
    fgCurrentPct: "Nota atual (%)",
    fgTargetPct: "Nota desejada (%)",
    fgFinalWeightPct: "Peso da final (%)",
    phMode: "Valor conhecido",
    phInputVal: "Valor",
    pmVelocity: "Velocidade inicial v₀ (m/s)",
    pmAngleDeg: "Ângulo θ (°)",
    pmHeightM: "Altura inicial h₀ (m)",
    pmGravity: "Gravidade g (m/s²)",
    bsUnderbustCm: "Abaixo do busto (cm)",
    bsBustCm: "Busto completo (cm)",
    bsSystem: "Sistema principal",
  },
  "pt-pt": {
    fgCurrentPct: "Nota atual (%)",
    fgTargetPct: "Nota objetivo (%)",
    fgFinalWeightPct: "Peso do exame (%)",
    phMode: "Valor conhecido",
    phInputVal: "Valor",
    pmVelocity: "Velocidade inicial v₀ (m/s)",
    pmAngleDeg: "Ângulo θ (°)",
    pmHeightM: "Altura inicial h₀ (m)",
    pmGravity: "Gravidade g (m/s²)",
    bsUnderbustCm: "Abaixo do peito (cm)",
    bsBustCm: "Peito completo (cm)",
    bsSystem: "Sistema principal",
  },
  tr: {
    fgCurrentPct: "Mevcut Not (%)",
    fgTargetPct: "Hedef Not (%)",
    fgFinalWeightPct: "Final Ağırlığı (%)",
    phMode: "Bilinen Değer",
    phInputVal: "Değer",
    pmVelocity: "İlk Hız v₀ (m/s)",
    pmAngleDeg: "Açı θ (°)",
    pmHeightM: "İlk Yükseklik h₀ (m)",
    pmGravity: "Yerçekimi g (m/s²)",
    bsUnderbustCm: "Göğüs Altı (cm)",
    bsBustCm: "Göğüs Çevresi (cm)",
    bsSystem: "Ana Sistem",
  },
  zh: {
    fgCurrentPct: "当前成绩 (%)",
    fgTargetPct: "目标总评 (%)",
    fgFinalWeightPct: "期末占比 (%)",
    phMode: "已知数值类型",
    phInputVal: "数值",
    pmVelocity: "初速度 v₀ (m/s)",
    pmAngleDeg: "发射角度 θ (°)",
    pmHeightM: "初始高度 h₀ (m)",
    pmGravity: "重力加速度 g (m/s²)",
    bsUnderbustCm: "下胸围 (cm)",
    bsBustCm: "上胸围 (cm)",
    bsSystem: "主显示尺码",
  },
  ru: {
    fgCurrentPct: "Текущая оценка (%)",
    fgTargetPct: "Целевая оценка (%)",
    fgFinalWeightPct: "Вес экзамена (%)",
    phMode: "Известная величина",
    phInputVal: "Значение",
    pmVelocity: "Нач. скорость v₀ (м/с)",
    pmAngleDeg: "Угол θ (°)",
    pmHeightM: "Нач. высота h₀ (м)",
    pmGravity: "Гравитация g (м/с²)",
    bsUnderbustCm: "Под грудью (см)",
    bsBustCm: "Обхват груди (см)",
    bsSystem: "Основная система",
  },
  hi: {
    fgCurrentPct: "वर्तमान अंक (%)",
    fgTargetPct: "लक्ष्य ग्रेड (%)",
    fgFinalWeightPct: "फ़ाइनल वेटेज (%)",
    phMode: "ज्ञात मान",
    phInputVal: "मान",
    pmVelocity: "प्रारंभिक वेग v₀ (m/s)",
    pmAngleDeg: "कोण θ (°)",
    pmHeightM: "प्रारंभिक ऊँचाई h₀ (m)",
    pmGravity: "गुरुत्वाकर्षण g (m/s²)",
    bsUnderbustCm: "अंडरबस्ट (cm)",
    bsBustCm: "फुल बस्ट (cm)",
    bsSystem: "मुख्य प्रणाली",
  },
  ja: {
    fgCurrentPct: "現在の成績 (%)",
    fgTargetPct: "目標成績 (%)",
    fgFinalWeightPct: "期末の配点 (%)",
    phMode: "入力する値",
    phInputVal: "数値",
    pmVelocity: "初速度 v₀ (m/s)",
    pmAngleDeg: "投射角 θ (°)",
    pmHeightM: "初期高さ h₀ (m)",
    pmGravity: "重力加速度 g (m/s²)",
    bsUnderbustCm: "アンダーバスト (cm)",
    bsBustCm: "トップバスト (cm)",
    bsSystem: "基準サイズ",
  },
};

export const TOP_DEMAND_BATCH14_SCHEDULE_AR: Record<string, string> = {
  "Target Grade": "المعدل المستهدف",
  "Min Final Score": "الدرجة المطلوبة",
  "Weighted Pts": "النقاط الموزونة",
  Feasibility: "الإمكانية",
  Substance: "المادة",
  pH: "pH",
  pOH: "pOH",
  Type: "النوع",
  Time: "الزمن",
  "X Distance": "المسافة الأفقية",
  "Y Height": "الارتفاع",
  Speed: "السرعة",
  "Fit Type": "نوع المقاس",
  EU: "EU",
  US: "US",
  UK: "UK",
  FR: "FR",
  AU: "AU",
};

export const TOP_DEMAND_BATCH14_SCHEDULE_EXTRA: Record<string, LocaleText> = {
  "Target Grade": { es: "Objetivo", fr: "Cible", de: "Zielnote", pt: "Meta", "pt-pt": "Meta", tr: "Hedef", zh: "目标总评", ru: "Цель", hi: "लक्ष्य", ja: "目標" },
  "Min Final Score": { es: "Nota final", fr: "Note req.", de: "Prüfung", pt: "Nota final", "pt-pt": "Nota final", tr: "Final Puan", zh: "所需期末", ru: "Экзамен", hi: "जरूरी अंक", ja: "必要点" },
  "Weighted Pts": { es: "Puntos", fr: "Points", de: "Punkte", pt: "Pontos", "pt-pt": "Pontos", tr: "Puan", zh: "折算分", ru: "Баллы", hi: "अंक", ja: "配点分" },
  Feasibility: { es: "Estado", fr: "Statut", de: "Status", pt: "Status", "pt-pt": "Estado", tr: "Durum", zh: "可行性", ru: "Статус", hi: "स्थिति", ja: "判定" },
  Substance: { es: "Sustancia", fr: "Substance", de: "Stoff", pt: "Substância", "pt-pt": "Substância", tr: "Madde", zh: "物质", ru: "Вещество", hi: "पदार्थ", ja: "物質" },
  pH: { es: "pH", fr: "pH", de: "pH", pt: "pH", "pt-pt": "pH", tr: "pH", zh: "pH", ru: "pH", hi: "pH", ja: "pH" },
  pOH: { es: "pOH", fr: "pOH", de: "pOH", pt: "pOH", "pt-pt": "pOH", tr: "pOH", zh: "pOH", ru: "pOH", hi: "pOH", ja: "pOH" },
  Type: { es: "Tipo", fr: "Type", de: "Typ", pt: "Tipo", "pt-pt": "Tipo", tr: "Tür", zh: "性质", ru: "Тип", hi: "प्रकार", ja: "分類" },
  Time: { es: "Tiempo", fr: "Temps", de: "Zeit", pt: "Tempo", "pt-pt": "Tempo", tr: "Süre", zh: "时间", ru: "Время", hi: "समय", ja: "時間" },
  "X Distance": { es: "Distancia X", fr: "Dist. X", de: "Weite X", pt: "Dist. X", "pt-pt": "Dist. X", tr: "Yatay X", zh: "水平 X", ru: "Дальн. X", hi: "दूरी X", ja: "水平 X" },
  "Y Height": { es: "Altura Y", fr: "Hauteur Y", de: "Höhe Y", pt: "Altura Y", "pt-pt": "Altura Y", tr: "Yükseklik Y", zh: "高度 Y", ru: "Высота Y", hi: "ऊँचाई Y", ja: "高さ Y" },
  Speed: { es: "Rapidez", fr: "Vitesse", de: "Tempo", pt: "Veloc.", "pt-pt": "Veloc.", tr: "Hız", zh: "速度", ru: "Скорость", hi: "गति", ja: "速さ" },
  "Fit Type": { es: "Ajuste", fr: "Coupe", de: "Passform", pt: "Ajuste", "pt-pt": "Ajuste", tr: "Beden Tipi", zh: "版型", ru: "Тип", hi: "फ़िट प्रकार", ja: "タイプ" },
  EU: { es: "EU", fr: "EU", de: "EU", pt: "EU", "pt-pt": "EU", tr: "EU", zh: "EU", ru: "EU", hi: "EU", ja: "EU" },
  US: { es: "US", fr: "US", de: "US", pt: "US", "pt-pt": "US", tr: "US", zh: "US", ru: "US", hi: "US", ja: "US" },
  UK: { es: "UK", fr: "UK", de: "UK", pt: "UK", "pt-pt": "UK", tr: "UK", zh: "UK", ru: "UK", hi: "UK", ja: "UK" },
  FR: { es: "FR", fr: "FR", de: "FR", pt: "FR", "pt-pt": "FR", tr: "FR", zh: "FR", ru: "FR", hi: "FR", ja: "FR" },
  AU: { es: "AU", fr: "AU", de: "AU", pt: "AU", "pt-pt": "AU", tr: "AU", zh: "AU", ru: "AU", hi: "AU", ja: "AU" },
};

export const TOP_DEMAND_BATCH14_BREAKDOWN_AR: Record<string, string> = {
  "Current Weighted Points": "النقاط المكتسبة حاليًا",
  "Final Points Needed": "النقاط المطلوبة من النهائي",
  "Remaining Margin to 100": "الهامش المتبقي حتى 100",
  "pH Position (0–14)": "موضع pH (0–14)",
  "pOH Balance (14 − pH)": "توازن pOH (14 − pH)",
  "Horizontal Velocity vₓ (m/s)": "السرعة الأفقية vₓ (م/ث)",
  "Vertical Velocity vᵧ₀ (m/s)": "السرعة الرأسية vᵧ₀ (م/ث)",
  "Underbust Band (cm)": "محيط أسفل الصدر (سم)",
  "Cup Difference (cm)": "فرق الكوب (سم)",
};

export const TOP_DEMAND_BATCH14_BREAKDOWN_EXTRA: Record<string, LocaleText> = {
  "Current Weighted Points": { es: "Puntos actuales", fr: "Points acquis", de: "Vorhanden", pt: "Pontos atuais", "pt-pt": "Pontos atuais", tr: "Mevcut Puan", zh: "已获分", ru: "Набрано", hi: "वर्तमान अंक", ja: "既得分" },
  "Final Points Needed": { es: "Puntos final", fr: "Points requis", de: "Benötigt", pt: "Pontos final", "pt-pt": "Pontos exame", tr: "Gereken", zh: "需补分", ru: "Нужно", hi: "आवश्यक अंक", ja: "必要分" },
  "Remaining Margin to 100": { es: "Margen a 100", fr: "Marge / 100", de: "Rest bis 100", pt: "Margem", "pt-pt": "Margem", tr: "Kalan Pay", zh: "距满分", ru: "До 100", hi: "शेष अंतर", ja: "余白" },
  "pH Position (0–14)": { es: "pH (0–14)", fr: "pH (0–14)", de: "pH (0–14)", pt: "pH (0–14)", "pt-pt": "pH (0–14)", tr: "pH (0–14)", zh: "pH值", ru: "pH (0–14)", hi: "pH (0–14)", ja: "pH値" },
  "pOH Balance (14 − pH)": { es: "pOH (14−pH)", fr: "pOH (14−pH)", de: "pOH (14−pH)", pt: "pOH (14−pH)", "pt-pt": "pOH (14−pH)", tr: "pOH", zh: "pOH值", ru: "pOH", hi: "pOH", ja: "pOH値" },
  "Horizontal Velocity vₓ (m/s)": { es: "Vel. horiz. vₓ", fr: "Vit. horiz. vₓ", de: "Horiz. vₓ", pt: "Vel. horiz. vₓ", "pt-pt": "Vel. horiz. vₓ", tr: "Yatay vₓ", zh: "水平速度", ru: "Гориз. vₓ", hi: "क्षैतिज vₓ", ja: "水平速度" },
  "Vertical Velocity vᵧ₀ (m/s)": { es: "Vel. vert. vᵧ₀", fr: "Vit. vert. vᵧ₀", de: "Vert. vᵧ₀", pt: "Vel. vert. vᵧ₀", "pt-pt": "Vel. vert. vᵧ₀", tr: "Dikey vᵧ₀", zh: "垂直速度", ru: "Верт. vᵧ₀", hi: "ऊर्ध्व vᵧ₀", ja: "鉛直速度" },
  "Underbust Band (cm)": { es: "Contorno (cm)", fr: "Bande (cm)", de: "Unterbrust", pt: "Faixa (cm)", "pt-pt": "Banda (cm)", tr: "Bant (cm)", zh: "下胸围", ru: "Обхват", hi: "बैंड (cm)", ja: "アンダー" },
  "Cup Difference (cm)": { es: "Diferencia (cm)", fr: "Écart (cm)", de: "Differenz", pt: "Diferença", "pt-pt": "Diferença", tr: "Fark (cm)", zh: "胸围差", ru: "Разница", hi: "अंतर (cm)", ja: "差寸" },
};
