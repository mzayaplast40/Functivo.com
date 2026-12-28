import type { LocaleCode } from "@/i18n/translations";

type ExtraLocale = Exclude<LocaleCode, "en" | "ar" | "it" | "bn" | "id" | "ur">;
type CalcTuple = Record<ExtraLocale, [name: string, desc: string]>;
type LocaleText = Record<ExtraLocale, string>;

export const TOP_DEMAND_BATCH18_CALC: Record<string, CalcTuple> = {
  "life-path-number": {
    es: [
      "Calculadora del número de camino de vida (numerología)",
      "Calcula tu número pitagórico de camino de vida (conservando 11, 22 y 33), día natal, año personal y guía de arquetipos.",
    ],
    fr: [
      "Calculateur du chemin de vie (numérologie)",
      "Calculez votre chemin de vie pythagoricien (nombres maîtres 11, 22 et 33 inclus), jour de naissance et année personnelle.",
    ],
    de: [
      "Lebenszahl- & Numerologie-Rechner",
      "Berechnet deine pythagoreische Lebenszahl (inkl. Meisterzahlen 11, 22, 33), persönliches Jahr und Bedeutungsübersicht.",
    ],
    pt: [
      "Calculadora do número de caminho de vida (numerologia)",
      "Calcule seu número pitagórico de destino (mantendo 11, 22 e 33), dia natal, ano pessoal e guia completo.",
    ],
    tr: [
      "Yaşam Yolu Sayısı ve Numeroloji Hesaplayıcı",
      "Doğum tarihinizden Pisagor yaşam yolu sayınızı (11, 22, 33 dahil), kişisel yılınızı ve arketip anlamını hesaplayın.",
    ],
    zh: [
      "生命灵数（生命路径数字）计算器",
      "根据出生日期按毕达哥拉斯法计算生命灵数（保留大师数 11、22、33）、个人流年及全部数字解析。",
    ],
    ru: [
      "Калькулятор числа жизненного пути (нумерология)",
      "Рассчитывает пифагорейское число жизненного пути (включая мастер-числа 11, 22, 33), личный год и описание архетипа.",
    ],
    hi: [
      "लाइफ पाथ नंबर व अंकज्योतिष कैलकुलेटर",
      "जन्म तिथि से पाइथागोरस लाइफ पाथ नंबर (11, 22, 33 सहित), व्यक्तिगत वर्ष और सभी अंकों का विवरण निकालें।",
    ],
    ja: [
      "ライフパスナンバー・数秘術計算機",
      "生年月日からピタゴラス式ライフパスナンバー（マスター数11・22・33対応）、パーソナルイヤー、意味一覧を算出します。",
    ],
    ko: [
      "인생 경로 수·수비학 계산기",
      "생년월일로 피타고라스식 라이프 패스 넘버(마스터 수 11·22·33 포함), 개인의 해, 의미표를 계산합니다.",
    ],
  },
  "deck-board-joist": {
    es: [
      "Calculadora de tarima, rastreles y tornillos (deck)",
      "Estima filas de tablas, metros lineales con desperdicio, rastreles de soporte, tornillos y costo total para tarimas de madera o composite.",
    ],
    fr: [
      "Calculateur de lames de terrasse, lambourdes et vis",
      "Estimez le nombre de rangées, mètres linéaires avec chute, lambourdes, visserie et budget pour terrasse bois ou composite.",
    ],
    de: [
      "Terrassendielen-, Unterkonstruktions- & Schraubenrechner",
      "Berechnet Dielenreihen, Laufmeter inkl. Verschnitt, Tragbalken, Schraubenmenge und Materialkosten für Holz oder WPC.",
    ],
    pt: [
      "Calculadora de deck, vigas e parafusos",
      "Calcule fileiras de tábuas, metros lineares com perda, vigas de apoio, parafusos e custo total para deck de madeira ou composto.",
    ],
    tr: [
      "Deck Tahtası, Kiriş ve Vida Hesaplayıcı",
      "Ahşap veya kompozit teras için tahta sırası, fire dahil toplam metretül, taşıyıcı kiriş, vida sayısı ve maliyeti hesaplayın.",
    ],
    zh: [
      "户外木塑地板 (Deck) 龙骨与螺丝用量计算器",
      "测算防腐木/塑木地板排数、含损耗总米数、龙骨根数、紧固螺丝及预估材料总价。",
    ],
    ru: [
      "Калькулятор террасной доски, лаг и саморезов",
      "Считает ряды доски, погонные метры с запасом, количество лаг, крепёж и стоимость террасы из дерева или ДПК.",
    ],
    hi: [
      "डेक बोर्ड, जॉइस्ट व स्क्रू कैलकुलेटर",
      "लकड़ी या कम्पोज़िट डेक के लिए बोर्ड पंक्तियाँ, वेस्टेज सहित कुल मीटर, सपोर्ट जॉइस्ट, स्क्रू और लागत निकालें।",
    ],
    ja: [
      "ウッドデッキ材・根太・ビス本数計算機",
      "天然木/人工木デッキの板列数、ロス込み総延長(m)、根太本数、ビス目安、概算材料費を算出します。",
    ],
    ko: [
      "데크재·장선·피스 수량 계산기",
      "천연목/합성목 데크의 판재 열 수, 여유 포함 총 길이(m), 장선 수, 나사 수량, 예상 자재비를 계산합니다.",
    ],
  },
  "wavelength-frequency-photon": {
    es: [
      "Calculadora de longitud de onda, frecuencia y fotones",
      "Convierte al instante entre longitud de onda (λ), frecuencia (f), energía del fotón (eV y J), número de onda y banda electromagnética.",
    ],
    fr: [
      "Calculateur longueur d'onde, fréquence et photon",
      "Convertissez instantanément longueur d'onde (λ), fréquence (f), énergie du photon (eV/J) et bande du spectre électromagnétique.",
    ],
    de: [
      "Wellenlängen-, Frequenz- & Photonenenergie-Rechner",
      "Rechnet sofort zwischen Wellenlänge (λ), Frequenz (f), Photonenenergie (eV & J), Wellenzahl und EM-Spektrum um.",
    ],
    pt: [
      "Calculadora de comprimento de onda, frequência e fóton",
      "Converta instantaneamente entre λ, frequência (f), energia do fóton (eV e J), número de onda e faixa do espectro eletromagnético.",
    ],
    tr: [
      "Dalga Boyu, Frekans ve Foton Enerjisi Hesaplayıcı",
      "Dalga boyu (λ), frekans (f), foton enerjisi (eV ve J) ve dalga sayısı arasında dönüşüm yapıp elektromanyetik bandı bulun.",
    ],
    zh: [
      "波长、频率与光子能量计算器 (c = λf)",
      "在波长、频率、光子能量 (eV/J) 与波数之间即时换算，并自动识别所属电磁波谱波段。",
    ],
    ru: [
      "Калькулятор длины волны, частоты и энергии фотона",
      "Мгновенно пересчитывает длину волны (λ), частоту (f), энергию фотона (эВ и Дж), волновое число и диапазон спектра.",
    ],
    hi: [
      "तरंगदैर्ध्य, आवृत्ति व फ़ोटॉन ऊर्जा कैलकुलेटर",
      "तरंगदैर्ध्य (λ), आवृत्ति (f), फ़ोटॉन ऊर्जा (eV/J) व तरंग संख्या के बीच रूपांतरण करें और विद्युत चुम्बकीय बैंड जानें।",
    ],
    ja: [
      "波長・周波数・光子エネルギー計算機（c = λf）",
      "波長(λ)・周波数(f)・光子エネルギー(eV/J)・波数を相互変換し、電磁波スペクトル帯域を即座に判定します。",
    ],
    ko: [
      "파장·주파수·광자 에너지 계산기(c = λf)",
      "파장(λ), 주파수(f), 광자 에너지(eV/J), 파수를 상호 변환하고 전자기파 스펙트럼 대역을 판정합니다.",
    ],
  },
  "isbn-check-digit": {
    es: [
      "Validador y conversor ISBN-10 / ISBN-13",
      "Verifica cualquier suma de comprobación ISBN-10 o ISBN-13, convierte entre formatos y calcula el dígito de control exacto.",
    ],
    fr: [
      "Validateur et convertisseur ISBN-10 / ISBN-13",
      "Vérifiez la clé de contrôle ISBN-10 ou ISBN-13, convertissez entre les deux formats et inspectez le calcul pondéré.",
    ],
    de: [
      "ISBN-10 / ISBN-13 Prüfer, Umrechner & Prüfziffer",
      "Prüft jede ISBN-10/13-Prüfsumme, konvertiert zwischen beiden Formaten und zeigt die gewichtete Prüfziffernberechnung.",
    ],
    pt: [
      "Validador e conversor ISBN-10 / ISBN-13",
      "Valide o dígito verificador de qualquer ISBN-10 ou ISBN-13, converta entre formatos e veja o cálculo ponderado.",
    ],
    tr: [
      "ISBN-10 / ISBN-13 Doğrulayıcı ve Dönüştürücü",
      "ISBN-10 veya ISBN-13 kontrol basamağını doğrulayın, iki format arasında dönüşüm yapın ve ağırlıklı toplam tablosunu görün.",
    ],
    zh: [
      "ISBN-10 / ISBN-13 校验与互转计算器",
      "验证任意 ISBN-10 或 ISBN-13 校验位是否正确，一键互转两种格式并展示逐位加权计算明细。",
    ],
    ru: [
      "Проверка и конвертер ISBN-10 / ISBN-13",
      "Проверяет контрольную цифру ISBN-10/13, конвертирует между форматами и выводит таблицу взвешенных произведений.",
    ],
    hi: [
      "ISBN-10 / ISBN-13 सत्यापक व कन्वर्टर",
      "किसी भी ISBN-10 या ISBN-13 चेकसम की जाँच करें, प्रारूप बदलें और सटीक चेक डिजिट तालिका देखें।",
    ],
    ja: [
      "ISBN-10 / ISBN-13 チェックデジット検証・変換機",
      "ISBN-10・ISBN-13のチェックサム検証、相互変換、重み付け計算表を即座に表示します。",
    ],
    ko: [
      "ISBN-10 / ISBN-13 체크디지트 검증·변환기",
      "ISBN-10/ISBN-13 체크섬 검증, 상호 변환, 가중치 계산표를 즉시 표시합니다.",
    ],
  },
};

export const TOP_DEMAND_BATCH18_FIELD_LABELS: Record<ExtraLocale, Record<string, string>> = {
  es: {
    lpYear: "Año nacimiento",
    lpMonth: "Mes nacimiento",
    lpDay: "Día (1–31)",
    dkLengthM: "Largo (m)",
    dkWidthM: "Ancho (m)",
    dkBoardWidthMm: "Ancho tabla (mm)",
    dkGapMm: "Separación (mm)",
    dkJoistSpacingCm: "Espacio rastrel (cm)",
    dkWastePct: "Desperdicio (%)",
    dkCostPerM: "Precio / m lineal",
    wlMode: "Valor conocido",
    wlInput: "Valor",
    isbnInput: "ISBN-10 o ISBN-13",
  },
  fr: {
    lpYear: "Année naissance",
    lpMonth: "Mois naissance",
    lpDay: "Jour (1–31)",
    dkLengthM: "Longueur (m)",
    dkWidthM: "Largeur (m)",
    dkBoardWidthMm: "Largeur lame (mm)",
    dkGapMm: "Écartement (mm)",
    dkJoistSpacingCm: "Entraxe lambourde (cm)",
    dkWastePct: "Chute (%)",
    dkCostPerM: "Prix / m linéaire",
    wlMode: "Grandeur connue",
    wlInput: "Valeur",
    isbnInput: "ISBN-10 ou ISBN-13",
  },
  de: {
    lpYear: "Geburtsjahr",
    lpMonth: "Geburtsmonat",
    lpDay: "Tag (1–31)",
    dkLengthM: "Länge (m)",
    dkWidthM: "Breite (m)",
    dkBoardWidthMm: "Dielenbreite (mm)",
    dkGapMm: "Fuge (mm)",
    dkJoistSpacingCm: "Balkenabstand (cm)",
    dkWastePct: "Verschnitt (%)",
    dkCostPerM: "Preis / Laufmeter",
    wlMode: "Bekannter Wert",
    wlInput: "Wert",
    isbnInput: "ISBN-10 oder ISBN-13",
  },
  pt: {
    lpYear: "Ano nascimento",
    lpMonth: "Mês nascimento",
    lpDay: "Dia (1–31)",
    dkLengthM: "Comprimento (m)",
    dkWidthM: "Largura (m)",
    dkBoardWidthMm: "Largura tábua (mm)",
    dkGapMm: "Espaçamento (mm)",
    dkJoistSpacingCm: "Espaço viga (cm)",
    dkWastePct: "Perda (%)",
    dkCostPerM: "Preço / m linear",
    wlMode: "Valor conhecido",
    wlInput: "Valor",
    isbnInput: "ISBN-10 ou ISBN-13",
  },
  tr: {
    lpYear: "Doğum yılı",
    lpMonth: "Doğum ayı",
    lpDay: "Gün (1–31)",
    dkLengthM: "Uzunluk (m)",
    dkWidthM: "Genişlik (m)",
    dkBoardWidthMm: "Tahta eni (mm)",
    dkGapMm: "Aralık (mm)",
    dkJoistSpacingCm: "Kiriş aralığı (cm)",
    dkWastePct: "Fire (%)",
    dkCostPerM: "Metretül fiyatı",
    wlMode: "Bilinen büyüklük",
    wlInput: "Değer",
    isbnInput: "ISBN-10 veya ISBN-13",
  },
  zh: {
    lpYear: "出生年份",
    lpMonth: "出生月份",
    lpDay: "出生日期 (1–31)",
    dkLengthM: "长度 (m)",
    dkWidthM: "宽度 (m)",
    dkBoardWidthMm: "板宽 (mm)",
    dkGapMm: "板缝 (mm)",
    dkJoistSpacingCm: "龙骨间距 (cm)",
    dkWastePct: "损耗率 (%)",
    dkCostPerM: "每延米单价",
    wlMode: "已知物理量",
    wlInput: "输入数值",
    isbnInput: "ISBN-10 或 ISBN-13",
  },
  ru: {
    lpYear: "Год рождения",
    lpMonth: "Месяц рождения",
    lpDay: "День (1–31)",
    dkLengthM: "Длина (м)",
    dkWidthM: "Ширина (м)",
    dkBoardWidthMm: "Ширина доски (мм)",
    dkGapMm: "Зазор (мм)",
    dkJoistSpacingCm: "Шаг лаг (см)",
    dkWastePct: "Запас (%)",
    dkCostPerM: "Цена за п. м",
    wlMode: "Известная величина",
    wlInput: "Значение",
    isbnInput: "ISBN-10 или ISBN-13",
  },
  hi: {
    lpYear: "जन्म वर्ष",
    lpMonth: "जन्म माह",
    lpDay: "दिन (1–31)",
    dkLengthM: "लंबाई (m)",
    dkWidthM: "चौड़ाई (m)",
    dkBoardWidthMm: "बोर्ड चौड़ाई (mm)",
    dkGapMm: "गैप (mm)",
    dkJoistSpacingCm: "जॉइस्ट दूरी (cm)",
    dkWastePct: "वेस्टेज (%)",
    dkCostPerM: "प्रति मीटर दर",
    wlMode: "ज्ञात मान",
    wlInput: "मान",
    isbnInput: "ISBN-10 या ISBN-13",
  },
  ja: {
    lpYear: "生まれ年",
    lpMonth: "生まれ月",
    lpDay: "日 (1–31)",
    dkLengthM: "長さ (m)",
    dkWidthM: "幅 (m)",
    dkBoardWidthMm: "板幅 (mm)",
    dkGapMm: "目地隙間 (mm)",
    dkJoistSpacingCm: "根太間隔 (cm)",
    dkWastePct: "ロス率 (%)",
    dkCostPerM: "1m単価",
    wlMode: "入力項目",
    wlInput: "数値",
    isbnInput: "ISBN-10 / ISBN-13",
  },
  ko: {
    lpYear: "출생 연도",
    lpMonth: "출생 월",
    lpDay: "일 (1–31)",
    dkLengthM: "길이 (m)",
    dkWidthM: "폭 (m)",
    dkBoardWidthMm: "판재 폭 (mm)",
    dkGapMm: "줄눈 간격 (mm)",
    dkJoistSpacingCm: "장선 간격 (cm)",
    dkWastePct: "여유율 (%)",
    dkCostPerM: "1m 단가",
    wlMode: "입력 항목",
    wlInput: "수치",
    isbnInput: "ISBN-10 / ISBN-13",
  },
};

export const TOP_DEMAND_BATCH18_SCHEDULE_AR: Record<string, string> = {
  Number: "الرقم",
  Archetype: "النمط",
  "Core Traits": "الصفات الأساسية",
  "Board Width": "عرض اللوح",
  Rows: "الصفوف",
  "Linear m": "الأمتار الطولية",
  "Est. Cost": "التكلفة",
  Band: "النطاق",
  Wavelength: "الطول الموجي",
  Frequency: "التردد",
  Energy: "الطاقة",
  Pos: "الخانة",
  Digit: "الرقم",
  Weight: "الوزن",
  Product: "الناتج",
};

export const TOP_DEMAND_BATCH18_SCHEDULE_EXTRA: Record<string, LocaleText> = {
  Number: { es: "Núm.", fr: "Nb.", de: "Zahl", pt: "Núm.", tr: "Sayı", zh: "数字", ru: "Число", hi: "अंक", ja: "数字", ko: "숫자" },
  Archetype: { es: "Arquetipo", fr: "Archétype", de: "Archetyp", pt: "Arquétipo", tr: "Arketip", zh: "原型", ru: "Архетип", hi: "प्रकार", ja: "タイプ", ko: "유형" },
  "Core Traits": { es: "Rasgos", fr: "Traits", de: "Merkmale", pt: "Traços", tr: "Özellikler", zh: "特质", ru: "Черты", hi: "गुण", ja: "特性", ko: "특성" },
  "Board Width": { es: "Ancho", fr: "Largeur", de: "Breite", pt: "Largura", tr: "Genişlik", zh: "板宽", ru: "Ширина", hi: "चौड़ाई", ja: "板幅", ko: "판재 폭" },
  Rows: { es: "Filas", fr: "Rangées", de: "Reihen", pt: "Fileiras", tr: "Sıra", zh: "排数", ru: "Ряды", hi: "पंक्ति", ja: "列数", ko: "열 수" },
  "Linear m": { es: "m lin.", fr: "m lin.", de: "Lfm", pt: "m lin.", tr: "Metretül", zh: "米数", ru: "п. м", hi: "मीटर", ja: "総m", ko: "총 m" },
  "Est. Cost": { es: "Costo", fr: "Coût", de: "Kosten", pt: "Custo", tr: "Maliyet", zh: "成本", ru: "Цена", hi: "लागत", ja: "費用", ko: "비용" },
  Band: { es: "Banda", fr: "Bande", de: "Bereich", pt: "Faixa", tr: "Bant", zh: "波段", ru: "Диапазон", hi: "बैंड", ja: "帯域", ko: "대역" },
  Wavelength: { es: "Longitud", fr: "Long. onde", de: "Wellenl.", pt: "Compr.", tr: "Dalga Boyu", zh: "波长", ru: "Длина", hi: "तरंगदैर्ध्य", ja: "波長", ko: "파장" },
  Frequency: { es: "Frec.", fr: "Fréq.", de: "Frequenz", pt: "Freq.", tr: "Frekans", zh: "频率", ru: "Частота", hi: "आवृत्ति", ja: "周波数", ko: "주파수" },
  Energy: { es: "Energía", fr: "Énergie", de: "Energie", pt: "Energia", tr: "Enerji", zh: "能量", ru: "Энергия", hi: "ऊर्जा", ja: "エネルギー", ko: "에너지" },
  Pos: { es: "Pos.", fr: "Pos.", de: "Pos.", pt: "Pos.", tr: "Sıra", zh: "位序", ru: "Поз.", hi: "क्रम", ja: "位置", ko: "위치" },
  Digit: { es: "Dígito", fr: "Chiffre", de: "Ziffer", pt: "Dígito", tr: "Rakam", zh: "数字", ru: "Цифра", hi: "अंक", ja: "桁", ko: "자릿수" },
  Weight: { es: "Peso", fr: "Poids", de: "Gewicht", pt: "Peso", tr: "Ağırlık", zh: "权重", ru: "Вес", hi: "भार", ja: "重み", ko: "가중치" },
  Product: { es: "Prod.", fr: "Prod.", de: "Produkt", pt: "Prod.", tr: "Çarpım", zh: "乘积", ru: "Произв.", hi: "गुणन", ja: "積", ko: "곱" },
};

export const TOP_DEMAND_BATCH18_BREAKDOWN_AR: Record<string, string> = {
  "Month Component": "مكون الشهر",
  "Day Component": "مكون اليوم",
  "Year Component": "مكون السنة",
  "Net Decking (m)": "صافي الأمتار (م)",
  "Waste Allowance (m)": "هامش الهدر (م)",
  "Log Wavelength (nm)": "لوغاريتم الطول الموجي",
  "Log Frequency (GHz)": "لوغاريتم التردد",
  "Weighted Sum": "المجموع الموزون",
  "Check Value": "قيمة التحقق",
};

export const TOP_DEMAND_BATCH18_BREAKDOWN_EXTRA: Record<string, LocaleText> = {
  "Month Component": { es: "Mes", fr: "Mois", de: "Monat", pt: "Mês", tr: "Ay", zh: "月数", ru: "Месяц", hi: "माह", ja: "月", ko: "월" },
  "Day Component": { es: "Día", fr: "Jour", de: "Tag", pt: "Dia", tr: "Gün", zh: "日数", ru: "День", hi: "दिन", ja: "日", ko: "일" },
  "Year Component": { es: "Año", fr: "Année", de: "Jahr", pt: "Ano", tr: "Yıl", zh: "年数", ru: "Год", hi: "वर्ष", ja: "年", ko: "년" },
  "Net Decking (m)": { es: "Neto (m)", fr: "Net (m)", de: "Netto (m)", pt: "Líq. (m)", tr: "Net (m)", zh: "净米数", ru: "Нетто", hi: "शुद्ध (m)", ja: "正味", ko: "순 길이" },
  "Waste Allowance (m)": { es: "Merma (m)", fr: "Chute (m)", de: "Verschnitt", pt: "Perda (m)", tr: "Fire (m)", zh: "损耗米", ru: "Запас", hi: "वेस्टेज", ja: "ロス", ko: "여유분" },
  "Log Wavelength (nm)": { es: "log λ (nm)", fr: "log λ (nm)", de: "log λ", pt: "log λ", tr: "log λ", zh: "log波长", ru: "log λ", hi: "log λ", ja: "log波長", ko: "log 파장" },
  "Log Frequency (GHz)": { es: "log f (GHz)", fr: "log f", de: "log f", pt: "log f", tr: "log f", zh: "log频率", ru: "log f", hi: "log f", ja: "log周波", ko: "log 주파수" },
  "Weighted Sum": { es: "Suma pond.", fr: "Somme", de: "Summe", pt: "Soma", tr: "Toplam", zh: "加权和", ru: "Сумма", hi: "योग", ja: "合計", ko: "합계" },
  "Check Value": { es: "Control", fr: "Clé", de: "Prüfz.", pt: "Dígito", tr: "Kontrol", zh: "校验值", ru: "Ключ", hi: "चेक", ja: "検査値", ko: "검증값" },
};
