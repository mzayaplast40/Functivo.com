import type { LocaleCode } from "@/i18n/translations";

type ExtraLocale = Exclude<LocaleCode, "en" | "ar">;
type CalcTuple = Record<ExtraLocale, [name: string, desc: string]>;
type LocaleText = Record<ExtraLocale, string>;

export const FINAL_EXTRA_CALC: Record<string, CalcTuple> = {
  "drywall-gypsum-estimator": {
    es: [
      "Estimador de paneles de yeso (Drywall)",
      "Calcula placas de yeso, masilla, cinta de juntas, tornillos y costo total según medidas y desperdicio.",
    ],
    fr: [
      "Calculateur de plaques de plâtre (Placo)",
      "Estimez le nombre de plaques, enduit, bandes à joint, vis et budget total selon les dimensions et chutes.",
    ],
    de: [
      "Trockenbau- & Gipskarton-Rechner",
      "Berechnet Gipskartonplatten, Spachtelmasse, Fugenband, Schrauben und Gesamtkosten inklusive Verschnitt.",
    ],
    pt: [
      "Calculadora de Drywall e Gesso Acartonado",
      "Estime chapas de drywall, massa, fita de juntas, parafusos e custo total conforme medidas e perdas.",
    ],
    "pt-pt": [
      "Estimador de Pladur e Gesso Cartonado",
      "Calcule placas de pladur, massa de juntas, fita, parafusos e custo total conforme dimensões e desperdício.",
    ],
    tr: [
      "Alçıpan ve Sarf Malzemesi Hesaplayıcı",
      "Duvar/tavan ölçülerine, plaka ebadına ve fire payına göre alçıpan, derz dolgu, bant ve vida adedini hesaplayın.",
    ],
    zh: [
      "石膏板吊顶隔墙用量与造价计算器",
      "根据墙面或吊顶尺寸、板材规格及损耗率自动计算石膏板张数、腻子、接缝带与螺丝成本。",
    ],
    ru: [
      "Калькулятор гипсокартона (ГКЛ) и крепежа",
      "Рассчитайте число листов ГКЛ, шпаклёвки, ленты, саморезов и итоговую стоимость с учётом запаса.",
    ],
    hi: [
      "ड्राईवॉल और जिप्सम बोर्ड अनुमानक",
      "दीवार/छत के आकार, बोर्ड साइज़ और वेस्टेज से जिप्सम बोर्ड, पुट्टी, टेप और स्क्रू की कुल लागत निकालें।",
    ],
    ja: [
      "石膏ボード・内装資材見積計算",
      "壁や天井の寸法・ボード規格・ロス率から必要枚数、パテ、テープ、ビス代を一括算出。",
    ],
  },
  "ideal-bedtime-wakeup": {
    es: [
      "Ciclos de sueño y hora ideal para despertar",
      "Calcula las mejores horas para dormir o despertar según ciclos de 90 minutos más 15 minutos para conciliar.",
    ],
    fr: [
      "Cycles de sommeil et réveil idéal",
      "Calculez les meilleures heures de coucher ou réveil selon des cycles de 90 minutes et le délai d'endormissement.",
    ],
    de: [
      "Schlafzyklen- & Aufwachzeit-Rechner",
      "Berechnet optimale Schlafens- oder Weckzeiten nach 90-Minuten-Zyklen inklusive Einschlafzeit.",
    ],
    pt: [
      "Ciclos de sono e hora ideal de acordar",
      "Calcule os melhores horários para dormir ou acordar com ciclos de 90 minutos mais 15 min para adormecer.",
    ],
    "pt-pt": [
      "Ciclos de sono e hora ideal de acordar",
      "Calcule as melhores horas para deitar ou acordar segundo ciclos de 90 min mais o tempo de adormecer.",
    ],
    tr: [
      "Uyku Döngüsü ve İdeal Uyanma Saati",
      "90 dakikalık doğal uyku döngüleri ve 15 dk uykuya dalma süresine göre en ideal yatış/kalkış saatlerini bulun.",
    ],
    zh: [
      "睡眠周期与最佳起床时间计算器",
      "基于 90 分钟自然睡眠周期与 15 分钟入睡时间，科学计算最佳入睡或唤醒时间表。",
    ],
    ru: [
      "Циклы сна и лучшее время пробуждения",
      "Подберите оптимальное время отхода ко сну или подъёма по 90-минутным циклам и времени засыпания.",
    ],
    hi: [
      "नींद चक्र और आदर्श जागने का समय",
      "90 मिनट के प्राकृतिक स्लीप साइकिल और 15 मिनट सोने के समय से सर्वोत्तम सोने/जागने का समय जानें।",
    ],
    ja: [
      "睡眠サイクル・最適な起床時間計算",
      "90分周期と入眠時間(15分)から、すっきり目覚められる就寝・起床時刻を一覧表示。",
    ],
  },
};

export const FINAL_EXTRA_FIELD_LABELS: Record<ExtraLocale, Record<string, string>> = {
  es: {
    dwLength: "Largo muro / techo (m)",
    dwHeight: "Alto / ancho (m)",
    dwOpeningsArea: "Descuento puertas/ventanas (m²)",
    dwSides: "Caras a cubrir",
    dwBoardSize: "Tamaño de placa",
    dwWastePct: "Desperdicio (%)",
    dwPricePerBoard: "Precio por placa",
    slMode: "Modo de cálculo",
    slTargetHour: "Hora objetivo (0–23)",
    slTargetMinute: "Minutos (0–59)",
    slFallAsleepMins: "Tiempo para dormir (min)",
    slCycleMins: "Duración del ciclo (min)",
  },
  fr: {
    dwLength: "Longueur mur/plafond (m)",
    dwHeight: "Hauteur / largeur (m)",
    dwOpeningsArea: "Déduction ouvertures (m²)",
    dwSides: "Faces couvertes",
    dwBoardSize: "Format de plaque",
    dwWastePct: "Marge de perte (%)",
    dwPricePerBoard: "Prix par plaque",
    slMode: "Mode de calcul",
    slTargetHour: "Heure cible (0–23)",
    slTargetMinute: "Minutes (0–59)",
    slFallAsleepMins: "Temps d'endormissement (min)",
    slCycleMins: "Durée d'un cycle (min)",
  },
  de: {
    dwLength: "Wand- / Deckenlänge (m)",
    dwHeight: "Höhe / Breite (m)",
    dwOpeningsArea: "Abzug Türen/Fenster (m²)",
    dwSides: "Beplankung",
    dwBoardSize: "Plattengröße",
    dwWastePct: "Verschnitt (%)",
    dwPricePerBoard: "Preis pro Platte",
    slMode: "Berechnungsmodus",
    slTargetHour: "Zielstunde (0–23)",
    slTargetMinute: "Minute (0–59)",
    slFallAsleepMins: "Einschlafzeit (Min.)",
    slCycleMins: "Zykluslänge (Min.)",
  },
  pt: {
    dwLength: "Comprimento (m)",
    dwHeight: "Altura / largura (m)",
    dwOpeningsArea: "Desconto portas/janelas (m²)",
    dwSides: "Faces cobertas",
    dwBoardSize: "Tamanho da chapa",
    dwWastePct: "Margem de perda (%)",
    dwPricePerBoard: "Preço por chapa",
    slMode: "Modo de cálculo",
    slTargetHour: "Hora alvo (0–23)",
    slTargetMinute: "Minutos (0–59)",
    slFallAsleepMins: "Tempo para adormecer (min)",
    slCycleMins: "Duração do ciclo (min)",
  },
  "pt-pt": {
    dwLength: "Comprimento (m)",
    dwHeight: "Altura / largura (m)",
    dwOpeningsArea: "Desconto vãos (m²)",
    dwSides: "Faces a revestir",
    dwBoardSize: "Tamanho da placa",
    dwWastePct: "Desperdício (%)",
    dwPricePerBoard: "Preço por placa",
    slMode: "Modo de cálculo",
    slTargetHour: "Hora alvo (0–23)",
    slTargetMinute: "Minutos (0–59)",
    slFallAsleepMins: "Tempo a adormecer (min)",
    slCycleMins: "Duração do ciclo (min)",
  },
  tr: {
    dwLength: "Duvar / Tavan Uzunluğu (m)",
    dwHeight: "Yükseklik / Genişlik (m)",
    dwOpeningsArea: "Kapı/Pencere Düşümü (m²)",
    dwSides: "Yüzey Sayısı",
    dwBoardSize: "Plaka Boyutu",
    dwWastePct: "Fire Payı (%)",
    dwPricePerBoard: "Plaka Birim Fiyatı",
    slMode: "Hesaplama Modu",
    slTargetHour: "Hedef Saat (0–23)",
    slTargetMinute: "Dakika (0–59)",
    slFallAsleepMins: "Uykuya Dalma Süresi (dk)",
    slCycleMins: "Uyku Döngüsü (dk)",
  },
  zh: {
    dwLength: "墙面/吊顶长度 (m)",
    dwHeight: "高度/宽度 (m)",
    dwOpeningsArea: "扣除门窗面积 (m²)",
    dwSides: "施工面数",
    dwBoardSize: "标准板规格",
    dwWastePct: "损耗率 (%)",
    dwPricePerBoard: "单张石膏板价格",
    slMode: "计算模式",
    slTargetHour: "目标小时 (0–23)",
    slTargetMinute: "目标分钟 (0–59)",
    slFallAsleepMins: "入睡耗时 (分钟)",
    slCycleMins: "单周期时长 (分钟)",
  },
  ru: {
    dwLength: "Длина стены / потолка (м)",
    dwHeight: "Высота / ширина (м)",
    dwOpeningsArea: "Вычет проёмов (м²)",
    dwSides: "Количество сторон",
    dwBoardSize: "Размер листа",
    dwWastePct: "Запас на обрезку (%)",
    dwPricePerBoard: "Цена за лист",
    slMode: "Режим расчёта",
    slTargetHour: "Целевой час (0–23)",
    slTargetMinute: "Минуты (0–59)",
    slFallAsleepMins: "Время засыпания (мин)",
    slCycleMins: "Длина цикла (мин)",
  },
  hi: {
    dwLength: "दीवार / छत लंबाई (m)",
    dwHeight: "ऊँचाई / चौड़ाई (m)",
    dwOpeningsArea: "दरवाजे/खिड़की कटौती (m²)",
    dwSides: "कवर साइड",
    dwBoardSize: "बोर्ड का आकार",
    dwWastePct: "वेस्टेज (%)",
    dwPricePerBoard: "प्रति बोर्ड कीमत",
    slMode: "गणना मोड",
    slTargetHour: "लक्ष्य घंटा (0–23)",
    slTargetMinute: "मिनट (0–59)",
    slFallAsleepMins: "सोने में समय (मिनट)",
    slCycleMins: "चक्र अवधि (मिनट)",
  },
  ja: {
    dwLength: "壁・天井の長さ (m)",
    dwHeight: "高さ・幅 (m)",
    dwOpeningsArea: "開口部控除面積 (m²)",
    dwSides: "施工面数",
    dwBoardSize: "ボード規格",
    dwWastePct: "ロス率 (%)",
    dwPricePerBoard: "ボード単価",
    slMode: "計算モード",
    slTargetHour: "目標時刻 (時 0–23)",
    slTargetMinute: "目標時刻 (分 0–59)",
    slFallAsleepMins: "入眠までの時間 (分)",
    slCycleMins: "睡眠周期 (分)",
  },
};

export const FINAL_EXTRA_SCHEDULE_AR: Record<string, string> = {
  "Board Size": "مقاس اللوح",
  "Board Area": "مساحة اللوح",
  "Boards Needed": "عدد الألواح",
  "Board Cost": "تكلفة الألواح",
  "Sleep Cycles": "دورات النوم",
  "Suggested Time": "الوقت المقترح",
  "Sleep Duration": "مدة النوم",
  "Alertness Quality": "جودة النشاط",
};

export const FINAL_EXTRA_SCHEDULE_EXTRA: Record<string, LocaleText> = {
  "Board Size": { es: "Formato", fr: "Format", de: "Maße", pt: "Formato", "pt-pt": "Formato", tr: "Boyut", zh: "规格", ru: "Размер", hi: "आकार", ja: "規格" },
  "Board Area": { es: "Área placa", fr: "Surface", de: "Fläche", pt: "Área", "pt-pt": "Área", tr: "Alan", zh: "单张面积", ru: "Площадь", hi: "क्षेत्रफल", ja: "面積" },
  "Boards Needed": { es: "Placas", fr: "Plaques", de: "Platten", pt: "Chapas", "pt-pt": "Placas", tr: "Adet", zh: "所需张数", ru: "Листы", hi: "संख्या", ja: "枚数" },
  "Board Cost": { es: "Costo placas", fr: "Coût plaques", de: "Plattenpreis", pt: "Custo chapas", "pt-pt": "Custo placas", tr: "Plaka Tutarı", zh: "板材成本", ru: "Стоимость", hi: "बोर्ड लागत", ja: "材料費" },
  "Sleep Cycles": { es: "Ciclos", fr: "Cycles", de: "Zyklen", pt: "Ciclos", "pt-pt": "Ciclos", tr: "Döngü", zh: "周期数", ru: "Циклы", hi: "चक्र", ja: "サイクル" },
  "Suggested Time": { es: "Hora", fr: "Heure", de: "Uhrzeit", pt: "Horário", "pt-pt": "Hora", tr: "Önerilen Saat", zh: "建议时间", ru: "Время", hi: "सुझाया समय", ja: "推奨時刻" },
  "Sleep Duration": { es: "Duración", fr: "Durée", de: "Schlafdauer", pt: "Duração", "pt-pt": "Duração", tr: "Uyku Süresi", zh: "睡眠时长", ru: "Длительность", hi: "अवधि", ja: "睡眠時間" },
  "Alertness Quality": { es: "Calidad", fr: "Qualité", de: "Erholung", pt: "Qualidade", "pt-pt": "Qualidade", tr: "Zindelik", zh: "清醒质量", ru: "Качество", hi: "गुणवत्ता", ja: "目覚め品質" },
};

export const FINAL_EXTRA_BREAKDOWN_AR: Record<string, string> = {
  "Gypsum Boards": "ألواح الجبس بورد",
  "Compound & Tape": "المعجون وشريط الفواصل",
  "Screws & Fasteners": "المسامير ومستلزمات التثبيت",
  "Light & REM Sleep": "النوم الخفيف وحركة العين",
  "Deep Sleep": "النوم العميق",
  "Fall-Asleep Time": "وقت الاستغراق في النوم",
};

export const FINAL_EXTRA_BREAKDOWN_EXTRA: Record<string, LocaleText> = {
  "Gypsum Boards": { es: "Placas yeso", fr: "Plaques plâtre", de: "Gipskarton", pt: "Chapas drywall", "pt-pt": "Placas pladur", tr: "Alçıpan", zh: "石膏板材", ru: "Листы ГКЛ", hi: "जिप्सम बोर्ड", ja: "石膏ボード" },
  "Compound & Tape": { es: "Masilla y cinta", fr: "Enduit et bande", de: "Spachtel/Band", pt: "Massa e fita", "pt-pt": "Massa e fita", tr: "Dolgu ve Bant", zh: "腻子与接缝带", ru: "Шпаклёвка", hi: "पुट्टी और टेप", ja: "パテ・テープ" },
  "Screws & Fasteners": { es: "Tornillos", fr: "Visserie", de: "Schrauben", pt: "Parafusos", "pt-pt": "Parafusos", tr: "Vidalar", zh: "螺丝紧固件", ru: "Саморезы", hi: "स्क्रू", ja: "ビス・留め具" },
  "Light & REM Sleep": { es: "Ligero y REM", fr: "Léger et REM", de: "Leicht/REM", pt: "Leve e REM", "pt-pt": "Leve e REM", tr: "Hafif ve REM", zh: "浅睡与 REM", ru: "Лёгкий и REM", hi: "हल्की व REM", ja: "浅眠・レム" },
  "Deep Sleep": { es: "Sueño profundo", fr: "Sommeil profond", de: "Tiefschlaf", pt: "Sono profundo", "pt-pt": "Sono profundo", tr: "Derin Uyku", zh: "深度睡眠", ru: "Глубокий сон", hi: "गहरी नींद", ja: "深い睡眠" },
  "Fall-Asleep Time": { es: "Conciliación", fr: "Endormissement", de: "Einschlafzeit", pt: "Latência", "pt-pt": "Adormecer", tr: "Dalma Süresi", zh: "入睡耗时", ru: "Засыпание", hi: "नींद आने का समय", ja: "入眠時間" },
};
