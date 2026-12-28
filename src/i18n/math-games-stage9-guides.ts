import { getItalianMathGameGuide } from "@/i18n/it-math-games-guide-helper";
import { getBengaliMathGameGuide } from "@/i18n/bn-math-games-guide-helper";
import { getIndonesianMathGameGuide } from "@/i18n/id-math-games-guide-helper";
import { getUrduMathGameGuide } from "@/i18n/ur-math-games-guide-helper";
import type { LocaleCode } from "@/i18n/translations";
import type { MathGameGuideContent } from "@/i18n/math-games-stage1-guides";

type GuidePack = Omit<MathGameGuideContent, "relatedCalcs" | "relatedGames">;

const RELATED: Record<string, { relatedCalcs: string[]; relatedGames: string[] }> = {
  "interactive-analog-digital-clock": {
    relatedCalcs: ["timezone-converter", "time-duration-adder"],
    relatedGames: ["elapsed-time-journey", "skip-counting-hopper", "rounding-roller-10-100", "number-sequence-path-120"],
  },
  "elapsed-time-journey": {
    relatedCalcs: ["time-duration-adder", "work-hours-timesheet"],
    relatedGames: ["interactive-analog-digital-clock", "ocean-addition-10", "subtraction-magic-10", "growing-number-patterns"],
  },
  "counting-money-making-change": {
    relatedCalcs: ["currency-converter", "bill-splitter"],
    relatedGames: ["percent-change-discounts-shop", "decimals-grid-rounding", "tens-and-ones-blocks", "place-value-hundreds-thousands"],
  },
  "length-mass-unit-converter-game": {
    relatedCalcs: ["unit-converter", "price-per-unit"],
    relatedGames: ["capacity-temperature-lab", "ratios-proportions-balance", "multiplication-arena", "place-value-hundreds-thousands"],
  },
  "capacity-temperature-lab": {
    relatedCalcs: ["unit-converter", "pool-volume"],
    relatedGames: ["length-mass-unit-converter-game", "volume-packer-3d", "decimals-grid-rounding", "number-crocodile-compare"],
  },
};

const EN: Record<string, GuidePack> = {
  "interactive-analog-digital-clock": {
    conceptHeading: "Math Concept: Reading Analog & Digital Clocks",
    conceptBody: "The short hour hand rotates once every 12 hours, while the long minute hand advances 5 minutes at every numbered tick (12 ticks × 5 = 60 minutes). For example, 3:15 places the hour hand slightly past 3 and the minute hand directly on 3.",
    howToHeading: "How to Play",
    howToSteps: [
      "Read the target digital time displayed above the clock.",
      "Use the Hour and Minute step controls to move the clock hands.",
      "Notice how the hour hand glides forward slightly as minutes increase.",
      "Press Check across 5 rounds to earn up to 3 stars.",
    ],
    examplesHeading: "Examples",
    examples: [
      { label: "Half past 4 → 04:30", detail: "Hour hand sits halfway between 4 and 5; minute hand points straight down to 6." },
      { label: "Quarter to 9 → 08:45", detail: "Hour hand is near 9; minute hand points to 9 (45 minutes)." },
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      { q: "Why does the hour hand move between numbers?", a: "As minutes pass from 0 to 59, the hour hand smoothly travels toward the next hour." },
      { q: "What precision do the 3 levels use?", a: "Easy uses whole hours/half hours, Medium uses 15-minute steps, and Hard uses 5-minute steps." },
    ],
  },
  "elapsed-time-journey": {
    conceptHeading: "Math Concept: Elapsed Time on a Number Line",
    conceptBody: "Elapsed time is the duration between a start time and an end time. Jump forward in whole hours first, then add remaining minutes (remembering 60 minutes = 1 hour).",
    howToHeading: "How to Play",
    howToSteps: [
      "Compare the Start and End times on the journey timeline.",
      "Count the full-hour jumps, then add leftover minutes.",
      "Select the matching elapsed duration from the 4 choices.",
      "Complete 5 rounds to earn 3 stars.",
    ],
    examplesHeading: "Examples",
    examples: [
      { label: "08:20 → 09:55", detail: "Jump +1h to 09:20, then +35m to 09:55 = 1h 35m." },
      { label: "10:45 → 12:15", detail: "+15m to 11:00, +1h to 12:00, +15m to 12:15 = 1h 30m." },
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      { q: "Why can't I subtract minutes like base-10 numbers?", a: "Time uses base-60 for minutes, so crossing the hour trades 1 hour for 60 minutes." },
      { q: "What if the start minute is bigger than the end minute?", a: "Jump up to the next whole hour first, then add the end minutes." },
    ],
  },
  "counting-money-making-change": {
    conceptHeading: "Math Concept: Counting Up to Make Change",
    conceptBody: "Change due equals Amount Paid minus Item Price. Cashiers often count up from the price to the amount paid using the largest coins and bills first for the fewest pieces.",
    howToHeading: "How to Play",
    howToSteps: [
      "Check the Price, Paid amount, and Change Due target.",
      "Tap bills and coins to add them to your cashier tray.",
      "Click Clear anytime if you overshoot the target.",
      "Submit exact change across 5 rounds to collect 3 stars.",
    ],
    examplesHeading: "Examples",
    examples: [
      { label: "Price $6.50, Paid $10.00", detail: "Change due = $3.50 (e.g., three $1 bills + two 25¢ coins)." },
      { label: "Price $2.25, Paid $5.00", detail: "Change due = $2.75 ($1 + $1 + 25¢ + 25¢ + 25¢)." },
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      { q: "Do I have to use the fewest coins?", a: "Any combination totaling the exact change passes the round." },
      { q: "What coins appear on Hard level?", a: "Hard adds dimes (10¢) and nickels (5¢) alongside bills and quarters." },
    ],
  },
  "length-mass-unit-converter-game": {
    conceptHeading: "Math Concept: Metric Length & Mass Conversions",
    conceptBody: "The metric system scales by powers of 10: 1 m = 100 cm, 1 km = 1,000 m, and 1 kg = 1,000 g. Multiply when moving to a smaller unit and divide when moving to a larger unit.",
    howToHeading: "How to Play",
    howToSteps: [
      "Check whether the round asks to convert a value or compare two quantities on the balance scale.",
      "Convert both sides to the same unit when comparing.",
      "Select the exact answer from the available options.",
      "Finish 5 rounds to earn 3 stars.",
    ],
    examplesHeading: "Examples",
    examples: [
      { label: "3 m → 300 cm", detail: "3 × 100 = 300 centimeters." },
      { label: "2 kg vs. 1,500 g", detail: "2 kg = 2,000 g, so 2 kg > 1,500 g." },
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      { q: "How do I remember whether to multiply or divide?", a: "Larger unit to smaller unit creates MORE pieces (multiply); smaller to larger merges pieces (divide)." },
      { q: "Which units appear in this game?", a: "Centimeters (cm), meters (m), kilometers (km), grams (g), and kilograms (kg)." },
    ],
  },
  "capacity-temperature-lab": {
    conceptHeading: "Math Concept: Liquid Capacity & Celsius Thermometer",
    conceptBody: "Capacity measures liquid volume: 1 liter (L) = 1,000 milliliters (mL). On a Celsius thermometer, water freezes at 0°C, room temperature is around 20–22°C, and water boils at 100°C.",
    howToHeading: "How to Play",
    howToSteps: [
      "Observe the highlighted beaker meniscus or red thermometer column.",
      "Check the labeled scale ticks carefully (some marks sit halfway between numbers).",
      "Choose the matching volume or temperature (or convert L ↔ mL on Hard).",
      "Complete 5 rounds to earn 3 stars.",
    ],
    examplesHeading: "Examples",
    examples: [
      { label: "750 mL beaker", detail: "Three-quarters full toward the 1,000 mL (1 L) mark." },
      { label: "25°C thermometer", detail: "Halfway between 20°C and 30°C — a warm sunny day." },
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      { q: "How many milliliters are in half a liter?", a: "Half of 1,000 mL is 500 mL (0.5 L)." },
      { q: "Are negative temperatures included?", a: "Yes! Hard mode introduces sub-zero readings like −5°C and −10°C." },
    ],
  },
};

const AR: Record<string, GuidePack> = {
  "interactive-analog-digital-clock": {
    conceptHeading: "القاعدة الرياضية: قراءة الساعة التناظرية والرقمية",
    conceptBody: "يدور عقرب الساعات القصير دورة كاملة كل 12 ساعة، بينما يتقدم عقرب الدقائق الطويل 5 دقائق عند كل رقم (12 × 5 = 60 دقيقة).",
    howToHeading: "طريقة اللعب",
    howToSteps: [
      "اقرأ الوقت الرقمي المطلوب أعلى الساعة.",
      "استخدم أزرار الساعة والدقيقة لتحريك العقارب بدقة.",
      "لاحظ تحرك عقرب الساعات تدريجيًا مع زيادة الدقائق.",
      "أجب عن 5 جولات لجمع النجوم الثلاث.",
    ],
    examplesHeading: "أمثلة",
    examples: [
      { label: "الرابعة والنصف → 04:30", detail: "عقرب الساعات بين 4 و5 وعقرب الدقائق على 6." },
      { label: "التاسعة إلا ربع → 08:45", detail: "عقرب الساعات قريب من 9 وعقرب الدقائق على 9." },
    ],
    faqHeading: "أسئلة شائعة",
    faqs: [
      { q: "لماذا يتحرك عقرب الساعات بين رقمين؟", a: "لأنه ينتقل بسلاسة نحو الساعة التالية كلما زادت الدقائق." },
      { q: "ما فرق الصعوبة بين المستويات الثلاثة؟", a: "السهل ساعات وأنصاف، والمتوسط ربع ساعة، والصعب خطوات كل 5 دقائق." },
    ],
  },
  "elapsed-time-journey": {
    conceptHeading: "القاعدة الرياضية: حساب الوقت المنقضي",
    conceptBody: "الوقت المنقضي هو الفرق الزمني بين وقت البداية ووقت النهاية. اقفز بالساعات الكاملة أولًا ثم أضف الدقائق المتبقية (60 دقيقة = ساعة واحدة).",
    howToHeading: "طريقة اللعب",
    howToSteps: [
      "تأمّل وقت البداية والنهاية على خط الزمن.",
      "احسب عدد الساعات الكاملة ثم الدقائق المتبقية.",
      "اختر الإجابة الصحيحة من بين الخيارات الأربعة.",
      "أنهِ 5 جولات لكسب 3 نجوم.",
    ],
    examplesHeading: "أمثلة",
    examples: [
      { label: "08:20 → 09:55", detail: "ساعة واحدة إلى 09:20 ثم 35 دقيقة إلى 09:55 = 1س 35د." },
      { label: "10:45 → 12:15", detail: "15د إلى 11:00 ثم ساعة إلى 12:00 ثم 15د = 1س 30د." },
    ],
    faqHeading: "أسئلة شائعة",
    faqs: [
      { q: "لماذا لا نطرح الدقائق مثل الأعداد العشرية؟", a: "لأن الساعة تتكون من 60 دقيقة وليس 100." },
      { q: "ماذا نفعل إذا كانت دقائق البداية أكبر؟", a: "اقفز إلى الساعة الكاملة التالية أولًا ثم أضف دقائق النهاية." },
    ],
  },
  "counting-money-making-change": {
    conceptHeading: "القاعدة الرياضية: عدّ النقود وإرجاع الباقي",
    conceptBody: "الباقي يساوي المبلغ المدفوع ناقص السعر. يمكنك العدّ تصاعديًا من السعر حتى تصل إلى المبلغ المدفوع باستخدام الأوراق والعملات.",
    howToHeading: "طريقة اللعب",
    howToSteps: [
      "تحقق من السعر والمبلغ المدفوع وقيمة الباقي المطلوب.",
      "اضغط على الأوراق والعملات لإضافتها إلى الدرج.",
      "استخدم زر المسح إذا تجاوزت المبلغ.",
      "سلّم الباقي الصحيح في 5 جولات لجمع النجوم.",
    ],
    examplesHeading: "أمثلة",
    examples: [
      { label: "السعر 6.50$، المدفوع 10.00$", detail: "الباقي = 3.50$ (ثلاث أوراق 1$ وقطعتا 25¢)." },
      { label: "السعر 2.25$، المدفوع 5.00$", detail: "الباقي = 2.75$." },
    ],
    faqHeading: "أسئلة شائعة",
    faqs: [
      { q: "هل يجب استخدام أقل عدد ممكن من العملات؟", a: "أي توليفة تعطي المبلغ الصحيح تُحتسب إجابة صحيحة." },
      { q: "ماذا يضيف المستوى الصعب؟", a: "عملات 10¢ و5¢ مع الأوراق النقدية." },
    ],
  },
  "length-mass-unit-converter-game": {
    conceptHeading: "القاعدة الرياضية: التحويل بين وحدات الطول والكتلة",
    conceptBody: "1 متر = 100 سم، 1 كيلومتر = 1000 متر، و1 كيلوجرام = 1000 جرام. نضرب عند التحويل من وحدة كبيرة إلى صغيرة ونقسم في العكس.",
    howToHeading: "طريقة اللعب",
    howToSteps: [
      "اقرأ ما إذا كان السؤال يطلب تحويلًا أم مقارنة على الميزان.",
      "وحّد الوحدات قبل المقارنة.",
      "اختر الإجابة الدقيقة من الخيارات.",
      "أكمل 5 جولات للحصول على 3 نجوم.",
    ],
    examplesHeading: "أمثلة",
    examples: [
      { label: "3 م → 300 سم", detail: "3 × 100 = 300 سنتيمتر." },
      { label: "2 كجم مقابل 1500 جم", detail: "2 كجم = 2000 جم، إذًا 2 كجم أكبر." },
    ],
    faqHeading: "أسئلة شائعة",
    faqs: [
      { q: "كيف أتذكر الضرب أم القسمة؟", a: "من الوحدة الكبيرة إلى الصغيرة نضرب، ومن الصغيرة إلى الكبيرة نقسم." },
      { q: "ما الوحدات الموجودة؟", a: "سم، م، كم للطول؛ جم، كجم للكتلة." },
    ],
  },
  "capacity-temperature-lab": {
    conceptHeading: "القاعدة الرياضية: السعة وقراءة الترمومتر",
    conceptBody: "1 لتر = 1000 مليلتر. على مقياس الحرارة المئوي (°C) يتجمد الماء عند 0°C ويغلي عند 100°C.",
    howToHeading: "طريقة اللعب",
    howToSteps: [
      "راقب مستوى السائل في المخبار أو العمود الأحمر في الترمومتر.",
      "انتبه للتدريجات الفرعية بين الأرقام.",
      "اختر القراءة الصحيحة أو التحويل بين L وmL.",
      "أنهِ 5 جولات لكسب 3 نجوم.",
    ],
    examplesHeading: "أمثلة",
    examples: [
      { label: "750 mL", detail: "ثلاثة أرباع اللتر (0.75 L)." },
      { label: "25°C", detail: "منتصف المسافة بين 20°C و30°C." },
    ],
    faqHeading: "أسئلة شائعة",
    faqs: [
      { q: "كم مليلتر في نصف لتر؟", a: "500 مليلتر (0.5 L)." },
      { q: "هل توجد درجات حرارة تحت الصفر؟", a: "نعم، في المستوى الصعب تظهر قيم سالبة مثل −5°C." },
    ],
  },
};

function makePack(
  labels: { c: string; h: string; e: string; f: string },
  data: Record<string, { cb: string; hs: string[]; ex: { label: string; detail: string }[]; fq: { q: string; a: string }[] }>
): Record<string, GuidePack> {
  const out: Record<string, GuidePack> = {};
  for (const [k, v] of Object.entries(data)) {
    out[k] = {
      conceptHeading: labels.c,
      conceptBody: v.cb,
      howToHeading: labels.h,
      howToSteps: v.hs,
      examplesHeading: labels.e,
      examples: v.ex,
      faqHeading: labels.f,
      faqs: v.fq,
    };
  }
  return out;
}

const ES = makePack(
  { c: "Concepto matemático", h: "Cómo jugar", e: "Ejemplos", f: "Preguntas frecuentes" },
  {
    "interactive-analog-digital-clock": {
      cb: "La manecilla corta marca las horas y la larga avanza de 5 en 5 minutos (12 × 5 = 60).",
      hs: ["Lee la hora digital objetivo.", "Usa los botones de Hora y Minuto.", "Comprueba tu reloj en 5 rondas."],
      ex: [{ label: "04:30", detail: "Hora entre 4 y 5; minutos en 6." }, { label: "08:45", detail: "Hora cerca de 9; minutos en 9." }],
      fq: [{ q: "¿Por qué se mueve la manecilla corta?", a: "Avanza suavemente hacia la siguiente hora." }, { q: "¿Qué pasos usa el modo difícil?", a: "Intervalos de 5 minutos." }],
    },
    "elapsed-time-journey": {
      cb: "Suma primero las horas enteras y luego los minutos restantes (60 min = 1 hora).",
      hs: ["Mira la hora de inicio y fin.", "Calcula saltos de horas y minutos.", "Elige la duración correcta en 5 rondas."],
      ex: [{ label: "08:20 → 09:55", detail: "1h + 35m = 1h 35m." }],
      fq: [{ q: "¿Por qué usar base 60?", a: "Cada hora tiene exactamente 60 minutos." }, { q: "¿Cuántas rondas hay?", a: "5 rondas por nivel." }],
    },
    "counting-money-making-change": {
      cb: "El cambio es igual al dinero pagado menos el precio del artículo.",
      hs: ["Revisa el cambio requerido.", "Pulsa billetes y monedas.", "Entrega la suma exacta en 5 rondas."],
      ex: [{ label: "Precio $6.50, Pagado $10.00", detail: "Cambio = $3.50." }],
      fq: [{ q: "¿Valen varias combinaciones?", a: "Sí, cualquier suma exacta es válida." }, { q: "¿Qué incluye el nivel difícil?", a: "Monedas de 10¢ y 5¢." }],
    },
    "length-mass-unit-converter-game": {
      cb: "1 m = 100 cm, 1 km = 1000 m, 1 kg = 1000 g. Multiplica al pasar a una unidad menor.",
      hs: ["Lee si debes convertir o comparar.", "Usa la misma unidad para comparar.", "Completa 5 rondas."],
      ex: [{ label: "3 m → 300 cm", detail: "3 × 100 = 300 cm." }],
      fq: [{ q: "¿Cuándo multiplicar?", a: "De unidad grande a pequeña." }, { q: "¿Cuándo dividir?", a: "De unidad pequeña a grande." }],
    },
    "capacity-temperature-lab": {
      cb: "1 L = 1000 mL. En Celsius el agua se congela a 0°C y hierve a 100°C.",
      hs: ["Observa el nivel del líquido o termómetro.", "Elige la lectura correcta.", "Supera 5 rondas."],
      ex: [{ label: "750 mL", detail: "Equivale a 0.75 L." }],
      fq: [{ q: "¿Cuánto es medio litro?", a: "500 mL." }, { q: "¿Hay temperaturas negativas?", a: "Sí, en el nivel difícil." }],
    },
  }
);

const FR = makePack(
  { c: "Notion mathématique", h: "Comment jouer", e: "Exemples", f: "Questions fréquentes" },
  {
    "interactive-analog-digital-clock": {
      cb: "La petite aiguille indique l'heure, la grande avance de 5 minutes à chaque chiffre (12 × 5 = 60).",
      hs: ["Lis l'heure numérique cible.", "Règle les heures et les minutes.", "Valide sur 5 manches."],
      ex: [{ label: "04:30", detail: "Heures entre 4 et 5, minutes sur 6." }],
      fq: [{ q: "Pourquoi la petite aiguille bouge-t-elle ?", a: "Elle avance vers l'heure suivante." }, { q: "Quelle précision en Difficile ?", a: "Pas de 5 minutes." }],
    },
    "elapsed-time-journey": {
      cb: "Ajoute d'abord les heures entières puis les minutes restantes (60 min = 1 h).",
      hs: ["Compare départ et arrivée.", "Compte heures et minutes.", "Choisis la bonne durée."],
      ex: [{ label: "08:20 → 09:55", detail: "1h + 35m = 1h 35m." }],
      fq: [{ q: "Pourquoi base 60 ?", a: "Une heure compte 60 minutes." }, { q: "Combien de manches ?", a: "5 manches." }],
    },
    "counting-money-making-change": {
      cb: "La monnaie à rendre égale le montant payé moins le prix.",
      hs: ["Regarde la somme à rendre.", "Clique sur billets et pièces.", "Valide le montant exact."],
      ex: [{ label: "6,50 $ payé 10 $", detail: "À rendre = 3,50 $." }],
      fq: [{ q: "Toute combinaison valide marche ?", a: "Oui, tant que le total est exact." }, { q: "Pièces en Difficile ?", a: "Pièces de 10¢ et 5¢ ajoutées." }],
    },
    "length-mass-unit-converter-game": {
      cb: "1 m = 100 cm, 1 km = 1000 m, 1 kg = 1000 g.",
      hs: ["Convertis ou compare les valeurs.", "Ramène à la même unité.", "Termine 5 manches."],
      ex: [{ label: "3 m → 300 cm", detail: "3 × 100 = 300 cm." }],
      fq: [{ q: "Multiplier ou diviser ?", a: "Grande vers petite : multiplier." }, { q: "Quelles unités ?", a: "cm, m, km, g et kg." }],
    },
    "capacity-temperature-lab": {
      cb: "1 L = 1000 mL. L'eau gèle à 0°C et bout à 100°C.",
      hs: ["Lis le bécher ou le thermomètre.", "Choisis la bonne valeur.", "Réussis 5 manches."],
      ex: [{ label: "750 mL", detail: "0,75 L." }],
      fq: [{ q: "Un demi-litre ?", a: "500 mL." }, { q: "Températures négatives ?", a: "Oui, en Difficile." }],
    },
  }
);

const DE = makePack(
  { c: "Mathe-Konzept", h: "So wird gespielt", e: "Beispiele", f: "Häufige Fragen" },
  {
    "interactive-analog-digital-clock": {
      cb: "Der kleine Zeiger zeigt Stunden, der große Minuten (je Zahl 5 Minuten).",
      hs: ["Zielzeit ablesen.", "Stunden und Minuten einstellen.", "5 Runden meistern."],
      ex: [{ label: "04:30", detail: "Stundenzeiger zwischen 4 und 5." }],
      fq: [{ q: "Warum wandert der Stundenzeiger?", a: "Er bewegt sich stetig zur nächsten Stunde." }, { q: "Schwere Stufe?", a: "5-Minuten-Schritte." }],
    },
    "elapsed-time-journey": {
      cb: "Addiere erst volle Stunden, dann die restlichen Minuten (60 min = 1 h).",
      hs: ["Start und Ende vergleichen.", "Zeitspanne bestimmen.", "Richtige Antwort wählen."],
      ex: [{ label: "08:20 → 09:55", detail: "1h 35m." }],
      fq: [{ q: "Warum 60 Minuten?", a: "Das Zeitmaß nutzt die Basis 60." }, { q: "Wie viele Runden?", a: "5 Runden." }],
    },
    "counting-money-making-change": {
      cb: "Wechselgeld = bezahlter Betrag minus Preis.",
      hs: ["Zielbetrag prüfen.", "Scheine und Münzen anklicken.", "Exakt bestätigen."],
      ex: [{ label: "6,50 $ bezahlt 10 $", detail: "Wechselgeld 3,50 $." }],
      fq: [{ q: "Zählen alle Kombinationen?", a: "Ja, solange die Summe stimmt." }, { q: "Schwere Stufe?", a: "Mit 10¢ und 5¢." }],
    },
    "length-mass-unit-converter-game": {
      cb: "1 m = 100 cm, 1 km = 1000 m, 1 kg = 1000 g.",
      hs: ["Umrechnen oder vergleichen.", "Einheiten angleichen.", "5 Runden spielen."],
      ex: [{ label: "3 m → 300 cm", detail: "3 × 100 = 300 cm." }],
      fq: [{ q: "Wann malnehmen?", a: "Von groß nach klein." }, { q: "Welche Einheiten?", a: "cm, m, km, g, kg." }],
    },
    "capacity-temperature-lab": {
      cb: "1 L = 1000 mL. Wasser gefriert bei 0°C und kocht bei 100°C.",
      hs: ["Skala genau ablesen.", "Passende Option wählen.", "5 Runden lösen."],
      ex: [{ label: "750 mL", detail: "0,75 L." }],
      fq: [{ q: "Halber Liter?", a: "500 mL." }, { q: "Minusgrade?", a: "Ja, auf Stufe Schwer." }],
    },
  }
);

const PT = makePack(
  { c: "Conceito matemático", h: "Como jogar", e: "Exemplos", f: "Perguntas frequentes" },
  {
    "interactive-analog-digital-clock": {
      cb: "O ponteiro curto marca horas e o longo avança de 5 em 5 minutos.",
      hs: ["Leia a hora digital.", "Ajuste horas e minutos.", "Complete 5 rodadas."],
      ex: [{ label: "04:30", detail: "Hora entre 4 e 5; minuto no 6." }],
      fq: [{ q: "Por que o ponteiro curto anda?", a: "Ele se aproxima da próxima hora." }, { q: "Nível difícil?", a: "Passos de 5 minutos." }],
    },
    "elapsed-time-journey": {
      cb: "Some primeiro as horas cheias e depois os minutos (60 min = 1 h).",
      hs: ["Compare início e fim.", "Calcule a diferença.", "Escolha a opção certa."],
      ex: [{ label: "08:20 → 09:55", detail: "1h 35m." }],
      fq: [{ q: "Por que base 60?", a: "Cada hora tem 60 minutos." }, { q: "Quantas rodadas?", a: "5 rodadas." }],
    },
    "counting-money-making-change": {
      cb: "Troco = valor pago menos preço.",
      hs: ["Veja o troco devido.", "Toque em notas e moedas.", "Envie o valor exato."],
      ex: [{ label: "$6.50 pago $10", detail: "Troco = $3.50." }],
      fq: [{ q: "Qualquer combinação vale?", a: "Sim, se somar o valor exato." }, { q: "Modo difícil?", a: "Inclui moedas de 10¢ e 5¢." }],
    },
    "length-mass-unit-converter-game": {
      cb: "1 m = 100 cm, 1 km = 1000 m, 1 kg = 1000 g.",
      hs: ["Converta ou compare.", "Iguale as unidades.", "Acerte 5 rodadas."],
      ex: [{ label: "3 m → 300 cm", detail: "3 × 100 = 300 cm." }],
      fq: [{ q: "Multiplicar ou dividir?", a: "Maior para menor: multiplique." }, { q: "Unidades?", a: "cm, m, km, g e kg." }],
    },
    "capacity-temperature-lab": {
      cb: "1 L = 1000 mL. A água congela a 0°C e ferve a 100°C.",
      hs: ["Observe o béquer ou termômetro.", "Escolha o valor exato.", "Complete 5 rodadas."],
      ex: [{ label: "750 mL", detail: "0,75 L." }],
      fq: [{ q: "Meio litro?", a: "500 mL." }, { q: "Há negativos?", a: "Sim, no difícil." }],
    },
  }
);

const TR = makePack(
  { c: "Matematik kavramı", h: "Nasıl oynanır", e: "Örnekler", f: "Sık sorulan sorular" },
  {
    "interactive-analog-digital-clock": {
      cb: "Akrep saati, yelkovan her rakamda 5 dakikayı gösterir.",
      hs: ["Dijital hedefi okuyun.", "Saat ve dakika tuşlarını kullanın.", "5 turu tamamlayın."],
      ex: [{ label: "04:30", detail: "Akrep 4-5 arası, yelkovan 6'da." }],
      fq: [{ q: "Akrep neden kayar?", a: "Dakikalar ilerledikçe sonraki saate yaklaşır." }, { q: "Zor seviye?", a: "5 dakikalık adımlar." }],
    },
    "elapsed-time-journey": {
      cb: "Önce tam saatleri, sonra kalan dakikaları sayın (60 dk = 1 sa).",
      hs: ["Başlangıç ve bitişi karşılaştırın.", "Doğru süreyi seçin.", "5 turu bitirin."],
      ex: [{ label: "08:20 → 09:55", detail: "1sa 35dk." }],
      fq: [{ q: "Neden 60 tabanı?", a: "Bir saat 60 dakikadır." }, { q: "Kaç tur var?", a: "5 tur." }],
    },
    "counting-money-making-change": {
      cb: "Para üstü = ödenen tutar eksi fiyat.",
      hs: ["Hedef para üstünü görün.", "Banknot ve madeni para seçin.", "Tam tutarı onaylayın."],
      ex: [{ label: "$6.50, ödenen $10", detail: "Para üstü $3.50." }],
      fq: [{ q: "Her kombinasyon olur mu?", a: "Evet, toplam doğruysa geçerlidir." }, { q: "Zor mod?", a: "10¢ ve 5¢ eklenir." }],
    },
    "length-mass-unit-converter-game": {
      cb: "1 m = 100 cm, 1 km = 1000 m, 1 kg = 1000 g.",
      hs: ["Dönüştürün veya karşılaştırın.", "Aynı birime çevirin.", "5 turu tamamlayın."],
      ex: [{ label: "3 m → 300 cm", detail: "3 × 100 = 300 cm." }],
      fq: [{ q: "Ne zaman çarpılır?", a: "Büyük birimden küçüğe." }, { q: "Birimler?", a: "cm, m, km, g, kg." }],
    },
    "capacity-temperature-lab": {
      cb: "1 L = 1000 mL. Su 0°C'de donar, 100°C'de kaynar.",
      hs: ["Ölçek çizgilerini okuyun.", "Doğru cevabı seçin.", "5 turu tamamlayın."],
      ex: [{ label: "750 mL", detail: "0,75 L." }],
      fq: [{ q: "Yarım litre?", a: "500 mL." }, { q: "Eksi derece var mı?", a: "Evet, zor seviyede." }],
    },
  }
);

const ZH = makePack(
  { c: "数学概念", h: "玩法说明", e: "示例", f: "常见问题" },
  {
    "interactive-analog-digital-clock": {
      cb: "短时针指示小时，长分针每过一个数字增加 5 分钟。",
      hs: ["查看目标数字时间。", "点击按钮调节时针与分针。", "完成 5 轮赢取三星。"],
      ex: [{ label: "04:30", detail: "时针在 4 和 5 之间，分针指向 6。" }],
      fq: [{ q: "时针为什么会慢慢移动？", a: "分钟增加时它会平稳移向下一小时。" }, { q: "困难模式步长？", a: "5 分钟。" }],
    },
    "elapsed-time-journey": {
      cb: "先数整小时，再加剩余分钟（60 分钟 = 1 小时）。",
      hs: ["比较出发和结束时间。", "选择正确的经过时间。", "完成 5 轮挑战。"],
      ex: [{ label: "08:20 → 09:55", detail: "1 小时 35 分。" }],
      fq: [{ q: "为什么用 60 进制？", a: "1 小时等于 60 分钟。" }, { q: "一共几轮？", a: "5 轮。" }],
    },
    "counting-money-making-change": {
      cb: "找零 = 实付金额 − 商品价格。",
      hs: ["查看应找零目标。", "点击纸币和硬币凑数。", "确认提交准确金额。"],
      ex: [{ label: "价格 $6.50，付 $10", detail: "找零 $3.50。" }],
      fq: [{ q: "不同组合都算对吗？", a: "只要总额准确即通过。" }, { q: "困难模式有啥？", a: "新增 10¢ 和 5¢ 硬币。" }],
    },
    "length-mass-unit-converter-game": {
      cb: "1 m = 100 cm，1 km = 1000 m，1 kg = 1000 g。",
      hs: ["换算数值或比较天平两端。", "先统一单位再比较。", "完成 5 轮。"],
      ex: [{ label: "3 m → 300 cm", detail: "3 × 100 = 300 cm。" }],
      fq: [{ q: "何时用乘法？", a: "大单位换小单位。" }, { q: "包含哪些单位？", a: "cm、m、km、g、kg。" }],
    },
    "capacity-temperature-lab": {
      cb: "1 L = 1000 mL。水在 0°C 结冰，100°C 沸腾。",
      hs: ["读取量杯或温度计刻度。", "选出正确数值。", "完成 5 轮。"],
      ex: [{ label: "750 mL", detail: "等于 0.75 L。" }],
      fq: [{ q: "半升是多少毫升？", a: "500 mL。" }, { q: "有零下温度吗？", a: "有，在困难模式中。" }],
    },
  }
);

const RU = makePack(
  { c: "Математическая идея", h: "Как играть", e: "Примеры", f: "Частые вопросы" },
  {
    "interactive-analog-digital-clock": {
      cb: "Короткая стрелка показывает часы, длинная — минуты (5 минут на цифру).",
      hs: ["Прочитайте целевое время.", "Настройте часы и минуты.", "Пройдите 5 раундов."],
      ex: [{ label: "04:30", detail: "Часы между 4 и 5, минуты на 6." }],
      fq: [{ q: "Почему двигается часовая стрелка?", a: "Она плавно идёт к следующему часу." }, { q: "Сложный режим?", a: "Шаг 5 минут." }],
    },
    "elapsed-time-journey": {
      cb: "Сначала считайте полные часы, затем оставшиеся минуты (60 мин = 1 ч).",
      hs: ["Сравните старт и финиш.", "Выберите верную длительность.", "Завершите 5 раундов."],
      ex: [{ label: "08:20 → 09:55", detail: "1ч 35м." }],
      fq: [{ q: "Почему 60 минут?", a: "В часе ровно 60 минут." }, { q: "Сколько раундов?", a: "5 раундов." }],
    },
    "counting-money-making-change": {
      cb: "Сдача = оплаченная сумма минус цена.",
      hs: ["Посмотрите сумму сдачи.", "Нажимайте банкноты и монеты.", "Подтвердите точную сдачу."],
      ex: [{ label: "Цена $6.50, оплата $10", detail: "Сдача $3.50." }],
      fq: [{ q: "Подходит любая комбинация?", a: "Да, важна точная сумма." }, { q: "Сложный уровень?", a: "Добавляются 10¢ и 5¢." }],
    },
    "length-mass-unit-converter-game": {
      cb: "1 м = 100 см, 1 км = 1000 м, 1 кг = 1000 г.",
      hs: ["Переведите или сравните величины.", "Приведите к одной единице.", "Пройдите 5 раундов."],
      ex: [{ label: "3 м → 300 см", detail: "3 × 100 = 300 см." }],
      fq: [{ q: "Когда умножать?", a: "Из крупной единицы в мелкую." }, { q: "Какие единицы?", a: "см, м, км, г, кг." }],
    },
    "capacity-temperature-lab": {
      cb: "1 л = 1000 мл. Вода замерзает при 0°C и кипит при 100°C.",
      hs: ["Посмотрите деления шкалы.", "Выберите правильный ответ.", "Завершите 5 раундов."],
      ex: [{ label: "750 мл", detail: "0,75 л." }],
      fq: [{ q: "Пол-литра — это сколько?", a: "500 мл." }, { q: "Есть отрицательные?", a: "Да, на сложном уровне." }],
    },
  }
);

const HI = makePack(
  { c: "गणित अवधारणा", h: "कैसे खेलें", e: "उदाहरण", f: "अक्सर पूछे जाने वाले प्रश्न" },
  {
    "interactive-analog-digital-clock": {
      cb: "छोटी सुई घंटे और बड़ी सुई हर अंक पर 5 मिनट दिखाती है।",
      hs: ["लक्षित समय पढ़ें।", "घंटे व मिनट बटन दबाएँ।", "5 राउंड पूरे करें।"],
      ex: [{ label: "04:30", detail: "घंटे की सुई 4-5 के बीच, मिनट की 6 पर।" }],
      fq: [{ q: "घंटे की सुई क्यों सरकती है?", a: "मिनट बढ़ने पर वह अगले घंटे की ओर चलती है।" }, { q: "कठिन स्तर?", a: "5-मिनट कदम।" }],
    },
    "elapsed-time-journey": {
      cb: "पहले पूरे घंटे गिनें, फिर बचे हुए मिनट जोड़ें (60 मिनट = 1 घंटा)।",
      hs: ["शुरुआती व अंतिम समय देखें।", "सही अंतर चुनें।", "5 राउंड खेलें।"],
      ex: [{ label: "08:20 → 09:55", detail: "1घं 35मि।" }],
      fq: [{ q: "60 मिनट ही क्यों?", a: "1 घंटे में 60 मिनट होते हैं।" }, { q: "कितने राउंड?", a: "5 राउंड।" }],
    },
    "counting-money-making-change": {
      cb: "बाकी राशि = दी गई राशि − कीमत।",
      hs: ["बाकी राशि लक्ष्य देखें।", "नोट और सिक्के चुनें।", "सही रकम जाँचें।"],
      ex: [{ label: "कीमत $6.50, दिया $10", detail: "बाकी $3.50।" }],
      fq: [{ q: "क्या कोई भी संयोजन चलेगा?", a: "हाँ, कुल राशि सही होनी चाहिए।" }, { q: "कठिन स्तर?", a: "10¢ और 5¢ जुड़ते हैं।" }],
    },
    "length-mass-unit-converter-game": {
      cb: "1 m = 100 cm, 1 km = 1000 m, 1 kg = 1000 g।",
      hs: ["बदलें या तुलना करें।", "समान इकाई में लाएँ।", "5 राउंड जीतें।"],
      ex: [{ label: "3 m → 300 cm", detail: "3 × 100 = 300 cm।" }],
      fq: [{ q: "गुणा कब करें?", a: "बड़ी इकाई से छोटी इकाई में।" }, { q: "कौन सी इकाइयाँ?", a: "cm, m, km, g, kg।" }],
    },
    "capacity-temperature-lab": {
      cb: "1 L = 1000 mL। पानी 0°C पर जमता और 100°C पर उबलता है।",
      hs: ["बीकर या थर्मामीटर पढ़ें।", "सही विकल्प चुनें।", "5 राउंड पूरे करें।"],
      ex: [{ label: "750 mL", detail: "0.75 L।" }],
      fq: [{ q: "आधा लीटर?", a: "500 mL।" }, { q: "ऋणात्मक तापमान?", a: "हाँ, कठिन स्तर में।" }],
    },
  }
);

const JA = makePack(
  { c: "算数の考え方", h: "遊び方", e: "例", f: "よくある質問" },
  {
    "interactive-analog-digital-clock": {
      cb: "短い針が時、長い針が1目盛り5分の分を示します。",
      hs: ["デジタル時刻を確認します。", "時と分のボタンで針を動かします。", "5問クリアで星3つ。"],
      ex: [{ label: "04:30", detail: "短針は4と5の間、長針は6。" }],
      fq: [{ q: "なぜ短針も動くの？", a: "分が進むにつれて次の数字へ向かうためです。" }, { q: "むずかしいモードは？", a: "5分刻みです。" }],
    },
    "elapsed-time-journey": {
      cb: "まず時間、次に残りの分を数えます（60分 = 1時間）。",
      hs: ["開始と終了の時刻を比べます。", "正しい経過時間を選びます。", "5問に挑戦しましょう。"],
      ex: [{ label: "08:20 → 09:55", detail: "1時間35分。" }],
      fq: [{ q: "なぜ60進法？", a: "1時間は60分だからです。" }, { q: "何問ありますか？", a: "5問です。" }],
    },
    "counting-money-making-change": {
      cb: "おつり = 支払い金額 − 値段。",
      hs: ["必要なおつりを確認します。", "お札や硬貨をタップします。", "ぴったりになったら判定。"],
      ex: [{ label: "値段$6.50、支払い$10", detail: "おつり$3.50。" }],
      fq: [{ q: "どの組み合わせでも正解？", a: "合計がぴったりなら正解です。" }, { q: "むずかしいでは？", a: "10¢と5¢が加わります。" }],
    },
    "length-mass-unit-converter-game": {
      cb: "1 m = 100 cm、1 km = 1000 m、1 kg = 1000 g。",
      hs: ["換算するか重さを比べます。", "単位をそろえて考えます。", "5問クリアしよう。"],
      ex: [{ label: "3 m → 300 cm", detail: "3 × 100 = 300 cm。" }],
      fq: [{ q: "いつかけ算？", a: "大きい単位から小さい単位へ変えるとき。" }, { q: "登場する単位は？", a: "cm, m, km, g, kg。" }],
    },
    "capacity-temperature-lab": {
      cb: "1 L = 1000 mL。水は0°Cで凍り、100°Cで沸騰します。",
      hs: ["目盛りをよく読みます。", "正しい答えを選びます。", "5問クリアを目指そう。"],
      ex: [{ label: "750 mL", detail: "0.75 L。" }],
      fq: [{ q: "0.5 Lは何mL？", a: "500 mLです。" }, { q: "マイナスの温度もある？", a: "はい、むずかしいに出ます。" }],
    },
  }
);

const KO = makePack(
  { c: "수학 개념", h: "게임 방법", e: "예시", f: "자주 묻는 질문" },
  {
    "interactive-analog-digital-clock": {
      cb: "짧은 바늘은 시, 긴 바늘은 한 눈금당 5분의 분을 나타냅니다.",
      hs: ["디지털 시각을 확인하세요.", "시·분 버튼으로 바늘을 움직이세요.", "5문제 완료 시 별 3개."],
      ex: [{ label: "04:30", detail: "짧은 바늘은 4와 5 사이, 긴 바늘은 6." }],
      fq: [{ q: "왜 짧은 바늘도 움직이나요?", a: "분이 지날수록 다음 숫자 쪽으로 이동하기 때문입니다." }, { q: "어려움 모드는?", a: "5분 단위 문제입니다." }],
    },
    "elapsed-time-journey": {
      cb: "먼저 시간을 세고 남은 분을 셉니다 (60분 = 1시간).",
      hs: ["시작과 종료 시각을 비교하세요.", "올바른 경과 시간을 고르세요.", "5문제에 도전하세요."],
      ex: [{ label: "08:20 → 09:55", detail: "1시간 35분." }],
      fq: [{ q: "왜 60진법인가요?", a: "1시간이 60분이기 때문입니다." }, { q: "몇 문제인가요?", a: "5문제입니다." }],
    },
    "counting-money-making-change": {
      cb: "거스름돈 = 지불 금액 − 가격.",
      hs: ["필요한 거스름돈을 확인하세요.", "지폐와 동전을 탭하세요.", "금액이 맞으면 확인!"],
      ex: [{ label: "가격 $6.50, 지불 $10", detail: "거스름돈 $3.50." }],
      fq: [{ q: "어떤 조합이든 정답인가요?", a: "합계만 정확하면 정답입니다." }, { q: "어려움 단계에서는?", a: "10¢와 5¢가 추가됩니다." }],
    },
    "length-mass-unit-converter-game": {
      cb: "1 m = 100 cm, 1 km = 1000 m, 1 kg = 1000 g.",
      hs: ["환산하거나 무게를 비교하세요.", "단위를 맞춰 생각하세요.", "5문제를 완료하세요."],
      ex: [{ label: "3 m → 300 cm", detail: "3 × 100 = 300 cm." }],
      fq: [{ q: "언제 곱하나요?", a: "큰 단위를 작은 단위로 바꿀 때입니다." }, { q: "어떤 단위가 나오나요?", a: "cm, m, km, g, kg." }],
    },
    "capacity-temperature-lab": {
      cb: "1 L = 1000 mL. 물은 0°C에서 얼고 100°C에서 끓습니다.",
      hs: ["눈금을 자세히 읽으세요.", "올바른 답을 고르세요.", "5문제 완료에 도전하세요."],
      ex: [{ label: "750 mL", detail: "0.75 L." }],
      fq: [{ q: "0.5 L는 몇 mL?", a: "500 mL입니다." }, { q: "영하 온도도 나오나요?", a: "네, 어려움 단계에 나옵니다." }],
    },
  });

const BY_LOCALE: Partial<Record<LocaleCode, Record<string, GuidePack>>> = {
  en: EN,
  ar: AR,
  es: ES,
  fr: FR,
  de: DE,
  pt: PT,
  tr: TR,
  zh: ZH,
  ru: RU,
  hi: HI,
  ja: JA,
  ko: KO,
};

export function getMathGameStage9Guide(slug: string, locale: LocaleCode): MathGameGuideContent | null {
  const rel = RELATED[slug];
  if (!rel) return null;
  if (locale === "it") {
    const it = getItalianMathGameGuide(slug, rel.relatedCalcs, rel.relatedGames);
    if (it) return it;
  }
  if (locale === "bn") {
    const bn = getBengaliMathGameGuide(slug, rel.relatedCalcs, rel.relatedGames);
    if (bn) return bn;
  }
  if (locale === "id") {
    const id = getIndonesianMathGameGuide(slug, rel.relatedCalcs, rel.relatedGames);
    if (id) return id;
  }
  if (locale === "ur") {
    const ur = getUrduMathGameGuide(slug, rel.relatedCalcs, rel.relatedGames);
    if (ur) return ur;
  }
  const pack = BY_LOCALE[locale]?.[slug] || EN[slug];
  if (!pack) return null;
  return { ...pack, ...rel };
}
