import type { LocaleCode } from "@/i18n/translations";

type ExtraLocale = Exclude<LocaleCode, "en" | "ar" | "it" | "bn" | "id">;
type CalcTuple = Record<ExtraLocale, [name: string, desc: string]>;
type LocaleText = Record<ExtraLocale, string>;

export const HEALTH_STAGE3_CALC: Record<string, CalcTuple> = {
  "macros-goal-calculator": {
    es: ["Calculadora de Macros (Equilibrado, Keto, Atleta)", "Divide tus calorías en gramos de proteína, carbohidratos y grasas en 6 dietas y por comida."],
    fr: ["Calculateur de Macros (Équilibré, Keto, Sportif)", "Répartissez vos calories en protéines, glucides et lipides selon 6 profils et par repas."],
    de: ["Makro-Rechner (Ausgewogen, Keto & Athlet)", "Teilt Ihre Kalorien in Protein, Kohlenhydrate und Fett für 6 Ernährungsformen und pro Mahlzeit."],
    pt: ["Calculadora de Macros (Equilibrado, Keto e Atleta)", "Divida suas calorias em proteínas, carboidratos e gorduras em 6 dietas e por refeição."],
    "pt-pt": ["Calculadora de Macros (Equilibrado, Keto e Atleta)", "Divida as calorias em proteínas, hidratos e gorduras para 6 regimes e por refeição."],
    tr: ["Makro Hesaplayıcı (Dengeli, Keto ve Sporcu)", "Günlük kalorinizi 6 diyet şablonuyla protein, karbonhidrat ve yağ gramlarına bölün."],
    zh: ["宏量营养素计算器（均衡/生酮/运动）", "按 6 种饮食方案（均衡、生酮、运动、高蛋白等）精准拆分每日与每餐蛋白质、碳水和脂肪克数。"],
    ru: ["Калькулятор БЖУ (Баланс, Кето, Спорт)", "Разделение калорий на белки, жиры и углеводы по 6 диетам и на каждый приём пищи."],
    hi: ["मैक्रोज़ कैलकुलेटर (संतुलित, कीटो, एथलीट)", "6 आहार योजनाओं के अनुसार कैलोरी को प्रोटीन, कार्ब्स और वसा के ग्राम व प्रति भोजन में बाँटें।"],
    ja: ["マクロ栄養素計算機（バランス・ケト・競技者）", "6つの食事プラン別に1日および1食あたりのP・F・Cグラム数を算出します。"],
    ko: ["매크로 영양소 계산기 (균형·키토·운동선수)", "6가지 식단 패턴에 따라 일일 및 끼니별 단백질·탄수화물·지방(g)을 배분합니다."],
  },
  "daily-protein-intake": {
    es: ["Calculadora de Proteína Diaria (0,8–2,2 g/kg)", "Estima tus gramos diarios de proteína desde sedentarismo hasta ganancia muscular y por comida."],
    fr: ["Besoin Quotidien en Protéines (0,8–2,2 g/kg)", "Calculez vos protéines quotidiennes du niveau sédentaire à la prise de muscle."],
    de: ["Täglicher Proteinbedarf (0,8–2,2 g/kg)", "Berechnet die optimale Proteinmenge vom Mindestbedarf bis zum Muskelaufbau pro Mahlzeit."],
    pt: ["Calculadora de Proteína Diária (0,8–2,2 g/kg)", "Calcule sua meta diária de proteína de sedentário a hipertrofia e divisão por refeição."],
    "pt-pt": ["Proteína Diária Recomendada (0,8–2,2 g/kg)", "Calcule a proteína diária desde sedentarismo até ganho muscular e por refeição."],
    tr: ["Günlük Protein İhtiyacı (0,8–2,2 g/kg)", "Hareketsiz düzeyden kas yapımına kadar kilo başına günlük ve öğünlük proteini hesaplayın."],
    zh: ["每日蛋白质摄入计算器 (0.8–2.2 g/kg)", "根据体重与目标（久坐 0.8 至增肌 2.2 g/kg）计算每日及每餐所需蛋白质克数。"],
    ru: ["Суточная норма белка (0,8–2,2 г/кг)", "Расчёт граммов белка в день от базовой нормы до набора мышц с разбивкой по приёмам пищи."],
    hi: ["दैनिक प्रोटीन सेवन (0.8–2.2 ग्राम/किग्रा)", "वज़न और लक्ष्य के अनुसार 0.8 से 2.2 ग्राम/किग्रा तक दैनिक व प्रति भोजन प्रोटीन निकालें।"],
    ja: ["1日のタンパク質摂取量（0.8〜2.2 g/kg）", "運動不足の最低基準から筋肥大まで、体重あたりの必要量と1食目安を算出します。"],
    ko: ["일일 단백질 섭취량 계산기 (0.8–2.2 g/kg)", "좌식 기준부터 근비대 목표까지 체중당 일일 및 끼니별 권장 단백질을 계산합니다."],
  },
  "daily-fiber-intake": {
    es: ["Calculadora de Fibra Dietética Diaria", "Calcula tu objetivo diario de fibra (14 g/1.000 kcal) según edad, sexo y tipo soluble/insoluble."],
    fr: ["Calculateur de Fibres Alimentaires", "Estimez vos besoins quotidiens en fibres (14 g/1 000 kcal) solubles et insolubles."],
    de: ["Täglicher Ballaststoffbedarf (IOM / WHO)", "Berechnet Ballaststoffe nach Alter, Geschlecht und Kalorien (14 g/1.000 kcal) inkl. Wasser-Tipp."],
    pt: ["Calculadora de Fibras Diárias (IOM / OMS)", "Calcule a meta diária de fibras por idade, sexo e calorias com divisão solúvel/insolúvel."],
    "pt-pt": ["Calculadora de Fibra Diária", "Estime a necessidade diária de fibra solúvel e insolúvel por idade, sexo e calorias."],
    tr: ["Günlük Lif İhtiyacı Hesaplayıcı", "Yaş, cinsiyet ve kaloriye göre (14 g/1.000 kcal) çözünür ve çözünmez lif hedefini bulun."],
    zh: ["每日膳食纤维计算器 (IOM / WHO)", "依据年龄、性别与热量（每 1,000 千卡 14 克）测算可溶性与不可溶性纤维推荐摄入量。"],
    ru: ["Суточная норма клетчатки (IOM / ВОЗ)", "Расчёт растворимой и нерастворимой клетчатки по возрасту, полу и калориям (14 г/1000 ккал)."],
    hi: ["दैनिक फाइबर सेवन कैलकुलेटर", "आयु, लिंग और कैलोरी (14 ग्राम/1,000 kcal) के अनुसार घुलनशील व अघुलनशील फाइबर जानें।"],
    ja: ["1日の食物繊維目標量（IOM / WHO）", "年齢・性別・摂取カロリー（1,000 kcalあたり14g）から水溶性・不溶性バランスを算出。"],
    ko: ["일일 식이섬유 섭취량 계산기 (IOM / WHO)", "연령·성별·칼로리(1,000 kcal당 14g) 기준으로 수용성/불용성 식이섬유 목표를 계산합니다."],
  },
  "daily-sugar-intake-limit": {
    es: ["Límite Diario de Azúcar Añadido (OMS / AHA)", "Compara tu consumo de azúcar con límites OMS (<10% / <5%) y AHA para adultos y niños, con impacto anual y bebidas comunes."],
    fr: ["Limite Quotidienne de Sucre Ajouté (OMS / AHA)", "Comparez votre consommation aux seuils OMS (<10 % / <5 %) et AHA (adultes et enfants), avec bilan annuel et boissons."],
    de: ["Tägliches Zuckerlimit (WHO & AHA)", "Vergleicht Ihren Zuckerverbrauch mit WHO- (<10 % / <5 %) und AHA-Grenzen für Erwachsene & Kinder inkl. Jahresbilanz."],
    pt: ["Limite Diário de Açúcar Adicionado (OMS / AHA)", "Compare seu consumo aos limites da OMS (<10% / <5%) e AHA para adultos e crianças, com impacto anual e bebidas."],
    "pt-pt": ["Limite Diário de Açúcar (OMS / AHA)", "Compare o consumo de açúcar livre com os limites OMS (<10% / <5%) e AHA para adultos e crianças, incluindo total anual."],
    tr: ["Günlük İlave Şeker Sınırı (DSÖ / AHA)", "Tüketiminizi yetişkin ve çocuklar için DSÖ (<%10 / <%5) ve AHA sınırları, yıllık birikim ve içecek örnekleriyle karşılaştırın."],
    zh: ["每日游离糖/添加糖上限 (WHO / AHA)", "对比成人与儿童的添加糖摄入与世卫组织（<10% / <5%）及 AHA 上限，含年度累积与常见饮料对比。"],
    ru: ["Дневной лимит сахара (ВОЗ / AHA)", "Сравните добавленный сахар с нормами ВОЗ (<10% / <5%) и AHA для взрослых и детей с годовым итогом и напитками."],
    hi: ["दैनिक चीनी सीमा कैलकुलेटर (WHO / AHA)", "वयस्कों व बच्चों के लिए WHO (<10% / <5%) और AHA सीमा से चीनी की तुलना, वार्षिक संचय व पेय उदाहरण सहित करें।"],
    ja: ["1日の糖類上限チェック（WHO / AHA）", "大人・子ども別の砂糖摂取量をWHO（10% / 5%未満）・AHA上限、年間累積、飲料例と比較します。"],
    ko: ["일일 첨가당 제한량 계산기 (WHO / AHA)", "성인·어린이 당 섭취량을 WHO(<10% / <5%) 및 AHA 상한, 연간 누적량, 음료 예시와 비교합니다."],
  },
};

export const HEALTH_STAGE3_FIELD_LABELS: Record<ExtraLocale, Record<string, string>> = {
  es: { goal: "Objetivo calórico", dietPreset: "Patrón de macros", dailyCalories: "Calorías diarias (kcal)", dietStyle: "Dieta / Objetivo", mealsPerDay: "Comidas al día", proteinGoal: "Nivel de proteína", ageGroup: "Grupo de edad", currentSugarG: "Azúcar añadido diario (g)" },
  fr: { goal: "Objectif calorique", dietPreset: "Répartition macros", dailyCalories: "Calories quotidiennes (kcal)", dietStyle: "Régime / Objectif", mealsPerDay: "Repas par jour", proteinGoal: "Niveau de protéines", ageGroup: "Tranche d'âge", currentSugarG: "Sucre ajouté actuel (g)" },
  de: { goal: "Kalorienziel", dietPreset: "Makro-Profil", dailyCalories: "Tägliche Kalorien (kcal)", dietStyle: "Ernährungsform", mealsPerDay: "Mahlzeiten pro Tag", proteinGoal: "Protein-Ziel", ageGroup: "Altersgruppe", currentSugarG: "Aktueller Zucker (g)" },
  pt: { goal: "Meta calórica", dietPreset: "Divisão de macros", dailyCalories: "Calorias diárias (kcal)", dietStyle: "Dieta / Objetivo", mealsPerDay: "Refeições por dia", proteinGoal: "Meta de proteína", ageGroup: "Faixa etária", currentSugarG: "Açúcar adicionado diário (g)" },
  "pt-pt": { goal: "Objetivo calórico", dietPreset: "Perfil de macros", dailyCalories: "Calorias diárias (kcal)", dietStyle: "Regime / Objetivo", mealsPerDay: "Refeições por dia", proteinGoal: "Nível de proteína", ageGroup: "Grupo etário", currentSugarG: "Açúcar adicionado diário (g)" },
  tr: { goal: "Kalori hedefi", dietPreset: "Makro dağılımı", dailyCalories: "Günlük kalori (kcal)", dietStyle: "Diyet / Hedef", mealsPerDay: "Günlük öğün sayısı", proteinGoal: "Protein seviyesi", ageGroup: "Yaş grubu", currentSugarG: "Günlük ilave şeker (g)" },
  zh: { goal: "热量目标", dietPreset: "营养素比例", dailyCalories: "每日热量 (kcal)", dietStyle: "饮食模式 / 目标", mealsPerDay: "每日餐数", proteinGoal: "蛋白目标系数", ageGroup: "年龄段", currentSugarG: "当前每日添加糖 (g)" },
  ru: { goal: "Цель по калориям", dietPreset: "Баланс БЖУ", dailyCalories: "Калории в день (ккал)", dietStyle: "Диета / Цель", mealsPerDay: "Приёмов пищи в день", proteinGoal: "Уровень белка", ageGroup: "Возрастная группа", currentSugarG: "Добавленный сахар (г)" },
  hi: { goal: "कैलोरी लक्ष्य", dietPreset: "मैक्रो विभाजन", dailyCalories: "दैनिक कैलोरी (kcal)", dietStyle: "आहार प्रकार / लक्ष्य", mealsPerDay: "प्रति दिन भोजन", proteinGoal: "प्रोटीन स्तर", ageGroup: "आयु वर्ग", currentSugarG: "वर्तमान अतिरिक्त चीनी (ग्राम)" },
  ja: { goal: "カロリー目標", dietPreset: "PFCバランス", dailyCalories: "1日のカロリー (kcal)", dietStyle: "食事スタイル", mealsPerDay: "1日の食事回数", proteinGoal: "タンパク質係数", ageGroup: "年齢区分", currentSugarG: "1日の砂糖摂取量 (g)" },
  ko: { goal: "칼로리 목표", dietPreset: "매크로 패턴", dailyCalories: "일일 칼로리 (kcal)", dietStyle: "식단 유형 / 목표", mealsPerDay: "일일 식사 횟수", proteinGoal: "단백질 계수", ageGroup: "연령대", currentSugarG: "일일 첨가당 섭취량 (g)" },
};

export const HEALTH_STAGE3_METRICS_AR: Record<string, string> = {
  "Target Daily Calories": "السعرات اليومية المستهدفة",
  "Estimated Weekly Change": "التغير الأسبوعي المتوقع",
  "Total Deficit Needed": "إجمالي العجز المطلوب",
  "Protein Daily Target": "الهدف اليومي للبروتين",
  "Carbohydrates Daily Target": "الهدف اليومي للكربوهيدرات",
  "Fats Daily Target": "الهدف اليومي للدهون",
  "Per-Meal Macros (P / C / F)": "الماكروز لكل وجبة (P / C / F)",
  "Calories per Meal": "السعرات لكل وجبة",
  "Daily Protein Target": "احتياج البروتين اليومي",
  "Protein per Meal": "البروتين لكل وجبة",
  "Selected Factor": "المعامل المختار",
  "Recommended Range": "النطاق الموصى به",
  "Calories from Protein": "السعرات من البروتين",
  "Recommended Daily Fiber": "الألياف الغذائية الموصى بها",
  "By Calories (14 g / 1,000 kcal)": "وفق السعرات (14 جم / 1,000 سعرة)",
  "Age & Sex DRI Standard": "معيار DRI للعمر والجنس",
  "Soluble / Insoluble Split": "توزيع الذائبة / غير الذائبة",
  "Suggested Extra Water": "ماء إضافي مقترح",
  "WHO Standard Limit (<10%)": "حد WHO القياسي (أقل من 10%)",
  "WHO Ideal Target (<5%)": "هدف WHO المثالي (أقل من 5%)",
  "AHA Daily Limit": "حد جمعية القلب الأمريكية (AHA)",
  "Your Current Sugar Share": "نسبة استهلاكك الحالي من السكر",
  "Calories from Sugar": "السعرات من السكر المضاف",
};

export const HEALTH_STAGE3_SCHEDULE_AR: Record<string, string> = {
  "Calorie Goal": "الهدف اليومي",
  "Daily kcal": "سعرة يومياً",
  "Weekly Change": "التغير الأسبوعي",
  "Daily Deficit": "العجز اليومي",
  "Target kcal": "السعرات المستهدفة",
  "Weekly Loss": "الخسارة الأسبوعية",
  "Weeks to Goal": "أسابيع للهدف",
  "Diet Preset": "النظام الغذائي",
  "Protein (g)": "بروتين (جم)",
  "Carbs (g)": "كربوهيدرات (جم)",
  "Fats (g)": "دهون (جم)",
  "Factor (g/kg)": "المعامل (جم/كجم)",
  "Goal / Activity": "النشاط / الهدف",
  "Daily Protein (g)": "البروتين اليومي (جم)",
  "Per Meal": "لكل وجبة",
  "Women DRI": "معيار النساء (DRI)",
  "Men DRI": "معيار الرجال (DRI)",
  "Top Food Source": "أبرز المصادر الغذائية",
  "Guideline": "المعيار العلمي",
  "Daily Grams": "جرام يومياً",
  "Teaspoons": "ملاعق صغيرة",
  "Health Goal": "الفائدة الصحية",
};

export const HEALTH_STAGE3_BREAKDOWN_AR: Record<string, string> = {
  "Daily Intake (kcal)": "السعرات المتناولة",
  "Daily Deficit (kcal)": "العجز اليومي",
  "Target Protein (kcal)": "سعرات البروتين المستهدف",
  "RDA Baseline (0.8 g/kg)": "الحد الأدنى (0.8 جم/كجم)",
  "Soluble Fiber (25%)": "ألياف ذائبة (25%)",
  "Insoluble Fiber (75%)": "ألياف غير ذائبة (75%)",
  "Your Sugar Intake (g)": "استهلاكك الحالي (جم)",
  "Remaining to WHO 10%": "المتبقي حتى حد WHO (10%)",
};

export const HEALTH_STAGE3_SCHEDULE_EXTRA: Record<string, LocaleText> = {
  "Calorie Goal": { es: "Objetivo", fr: "Objectif", de: "Ziel", pt: "Objetivo", "pt-pt": "Objetivo", tr: "Hedef", zh: "热量目标", ru: "Цель", hi: "लक्ष्य", ja: "目標", ko: "칼로리 목표" },
  "Diet Preset": { es: "Dieta", fr: "Régime", de: "Diätform", pt: "Dieta", "pt-pt": "Regime", tr: "Diyet", zh: "饮食模式", ru: "Диета", hi: "आहार", ja: "食事プラン", ko: "식단 패턴" },
  "Goal / Activity": { es: "Actividad / Meta", fr: "Activité / Objectif", de: "Aktivität / Ziel", pt: "Atividade / Meta", "pt-pt": "Atividade / Meta", tr: "Aktivite / Hedef", zh: "活动 / 目标", ru: "Активность / Цель", hi: "गतिविधि / लक्ष्य", ja: "活動・目標", ko: "활동 / 목표" },
  "Guideline": { es: "Guía", fr: "Recommandation", de: "Richtwert", pt: "Diretriz", "pt-pt": "Diretriz", tr: "Öneri", zh: "指导标准", ru: "Норматив", hi: "मानक", ja: "ガイドライン", ko: "가이드라인" },
};

export const HEALTH_STAGE3_BREAKDOWN_EXTRA: Record<string, LocaleText> = {
  "Soluble Fiber (25%)": { es: "Fibra soluble (25%)", fr: "Fibres solubles (25 %)", de: "Lösliche Ballastst. (25 %)", pt: "Fibra solúvel (25%)", "pt-pt": "Fibra solúvel (25%)", tr: "Çözünür lif (%25)", zh: "可溶性纤维 (25%)", ru: "Растворимая (25%)", hi: "घुलनशील फाइबर (25%)", ja: "水溶性 (25%)", ko: "수용성 섬유 (25%)" },
  "Insoluble Fiber (75%)": { es: "Fibra insoluble (75%)", fr: "Fibres insolubles (75 %)", de: "Unlösliche Ballastst. (75 %)", pt: "Fibra insolúvel (75%)", "pt-pt": "Fibra insolúvel (75%)", tr: "Çözünmez lif (%75)", zh: "不可溶性纤维 (75%)", ru: "Нерастворимая (75%)", hi: "अघुलनशील फाइबर (75%)", ja: "不溶性 (75%)", ko: "불용성 섬유 (75%)" },
};
