import fs from "fs";
import path from "path";
import { EXPANSION_PHASE5_EN } from "../src/i18n/expansion/phase5/en";
import type { ExpansionPhase5Bundle } from "../src/i18n/expansion/phase5/types";

// Translation dictionaries for remaining 14 locales:
// ur, es, fr, de, pt, tr, it, zh, ru, hi, ja, ko, bn, id

interface LocaleData {
  efNav: string;
  efDesc: string;
  efSeoTitle: string;
  efSeoDesc: string;
  efBadge: string;
  efHeading: string;
  efSubtitle: string;
  efTabs: [string, string, string, string];
  efPresets: [string, string, string];
  efStability: [string, string, string, string];
  efHousing: [string, string];
  efDependents: [string, string, string];
  efLabels: {
    curr: string; pre: string; exp: string; sav: string; con: string;
    hysa: string; chk: string; stab: string; dep: string; hous: string;
    goal: string; tax: string;
  };
  efResults: {
    runwayM: string; runwayD: string; status: string; target: string;
    gap: string; time: string; intEarned: string; hysaExtra: string;
    t1: string; t2: string; t3: string; progress: string;
  };
  efStatuses: [string, string, string, string, string];
  efSub: {
    runway: [string, string, string];
    target: [string, string, string];
    hysa: [string, string, string];
    tiered: [string, string, string];
  };
  efFaq: [string, string][];

  rfNav: string;
  rfDesc: string;
  rfSeoTitle: string;
  rfSeoDesc: string;
  rfBadge: string;
  rfHeading: string;
  rfSubtitle: string;
  rfTabs: [string, string, string, string];
  rfPresets: [string, string, string];
  rfLabels: {
    curr: string; pre: string; age: string; retAge: string; inv: string;
    exp: string; sav: string; ret: string; swr: string; inf: string;
    horiz: string;
  };
  rfResults: {
    nest: string; mult: string; yrs: string; targetAge: string;
    contrib: string; gains: string; coastNum: string; coastStat: string;
    lean: string; reg: string; fat: string; barista: string; drawSurv: string;
  };
  rfSub: {
    fire: [string, string, string];
    coast: [string, string, string];
    leanFat: [string, string, string];
    draw: [string, string, string];
  };
  rfFaq: [string, string][];

  hysaNav: string;
  hysaDesc: string;
  dpNav: string;
  dpDesc: string;

  common: {
    privacy: string; save: string; share: string; copied: string;
    reset: string; csv: string; updated: string; howToTitle: string;
    howToStepsEf: string[]; howToStepsRf: string[];
    faqTitleEf: string; faqTitleRf: string;
  };
}

const LOCALES: Record<string, LocaleData> = {
  ur: {
    efNav: "ایمرجنسی فنڈ اور نقد رن وے کیلکولیٹر",
    efDesc: "معلوم کریں کہ آپ کی بچت کتنے ماہ چلے گی، 3 تا 12 ماہ کا تحفظ ہدف بنائیں، اور ہائی ییلڈ بچت اکاؤنٹ کے منافع کا موازنہ کریں۔",
    efSeoTitle: "ایمرجنسی فنڈ اور نقد رن وے کیلکولیٹر | Functivo",
    efSeoDesc: "ایمرجنسی فنڈ کے مہینے، ذاتی بچت کا ہدف، ہائی ییلڈ بچت اکاؤنٹ کا منافع اور 3 سطحی ریزرو حکمت عملی کا درست حساب لگائیں۔",
    efBadge: "بہتر شدہ · مالیاتی تحفظ پلانر",
    efHeading: "ایمرجنسی فنڈ رن وے اور حفاظتی ریزرو پلانر",
    efSubtitle: "جانیے بحران کے وقت آپ کا پیسہ کتنے دن چلے گا، اپنے لیے موزوں 3 تا 12 ماہ کا ہدف طے کریں اور بچت کے منافع کا موازنہ کریں۔",
    efTabs: ["رن وے کیلکولیٹر", "استحکام کا ہدف", "ہائی ییلڈ بمقابلہ کرنٹ", "3 سطحی حکمت عملی"],
    efPresets: ["ملازمت پیشہ کرایہ دار ($3.2k/ماہ)", "گھر کا مالک خاندان ($5.4k/ماہ)", "فری لانسر متغیر آمدن ($4.2k/ماہ)"],
    efStability: ["دوہری تنخواہ دار آمدنی (بنیاد 3 ماہ)", "واحد تنخواہ دار کمانے والا (بنیاد 6 ماہ)", "فری لانس / کمیشن آمدن (بنیاد 9 ماہ)", "کاروبار / زیادہ اتار چڑھاؤ (بنیاد 12 ماہ)"],
    efHousing: ["کرایہ دار (گھر کی مرمت نہیں)", "گھر کا مالک (+1 ماہ مرمت)"],
    efDependents: ["کوئی زیر کفالت نہیں (0)", "1 تا 2 زیر کفالت (+1 ماہ)", "3 یا زیادہ زیر کفالت (+2 ماہ)"],
    efLabels: {
      curr: "کرنسی", pre: "فوری پروفائل", exp: "ماہانہ بنیادی اخراجات", sav: "موجودہ ایمرجنسی بچت", con: "ماہانہ جمع رقم",
      hysa: "ہائی ییلڈ بچت منافع (%)", chk: "عام کرنٹ اکاؤنٹ منافع (%)", stab: "آمدنی کا استحکام", dep: "زیر کفالت افراد",
      hous: "رہائش کی قسم", goal: "مطلوبہ کوریج (مہینے)", tax: "انکم ٹیکس شرح (%)"
    },
    efResults: {
      runwayM: "نقد رن وے (مہینے)", runwayD: "تخمینی بقا کے دن", status: "تحفظ کی صورتحال", target: "مطلوبہ ریزرو رقم",
      gap: "باقی بچت کا فرق", time: "ہدف تک مطلوبہ مہینے", intEarned: "دورانِ بچت حاصل منافع", hysaExtra: "اضافی بچت منافع (5 سال)",
      t1: "درجہ 1: فوری کرنٹ کیش", t2: "درجہ 2: ہائی ییلڈ بچت", t3: "درجہ 3: مختصر مدت ڈپازٹ", progress: "ہدف کی پیش رفت"
    },
    efStatuses: ["انتہائی تشویشناک (< 1 ماہ)", "کمزور (1 تا 3 ماہ)", "صحت مند (3 تا 6 ماہ)", "مضبوط (6 تا 12 ماہ)", "اضافی سرپلس (> 12 ماہ)"],
    efSub: {
      runway: ["نقد رن وے کیلکولیٹر | Functivo", "ایمرجنسی نقد رن وے کیلکولیٹر", "حساب لگائیں کہ موجودہ نقد بچت ناگہانی صورتحال میں آپ کے بنیادی گھریلو اخراجات کتنے دن چلا سکتی ہے۔"],
      target: ["ایمرجنسی فنڈ ہدف کیلکولیٹر | Functivo", "ذاتی ایمرجنسی فنڈ ہدف کیلکولیٹر", "اپنی ملازمت کے استحکام اور خاندان کے افراد کے مطابق بہترین بچت ہدف (3، 6، 9 یا 12 ماہ) طے کریں۔"],
      hysa: ["ہائی ییلڈ بمقابلہ عام کرنٹ اکاؤنٹ | Functivo", "ہائی ییلڈ بچت اکاؤنٹ بمقابلہ کرنٹ اکاؤنٹ", "جانیے کہ ایمرجنسی فنڈ کو 4%+ منافع بخش اکاؤنٹ میں رکھنے سے عام بینک کے مقابلے میں کتنا نفع ہوتا ہے۔"],
      tiered: ["3 سطحی ایمرجنسی فنڈ حکمت عملی | Functivo", "3 سطحی ایمرجنسی فنڈ تقسیم کی حکمت عملی", "اپنے ہنگامی فنڈ کو فوری کیش، ہائی ییلڈ اکاؤنٹ اور مختصر مدتی ٹریژری ڈپازٹ میں ہوشمندی سے تقسیم کریں۔"]
    },
    efFaq: [
      ["ایمرجنسی فنڈ کے لیے کتنے ماہ کے اخراجات بچانے چاہئیں؟", "مستقل تنخواہ دار ملازمین کے لیے 3 سے 6 ماہ، جبکہ فری لانسرز اور کاروباری افراد کے لیے 9 سے 12 ماہ کے بنیادی اخراجات محفوظ رکھنا تجویز کیا جاتا ہے۔"],
      ["ایمرجنسی فنڈ کہاں رکھنا چاہیے؟", "ایک ماہ کے اخراجات فوری ضرورت کے لیے کرنٹ اکاؤنٹ میں رکھیں اور باقی رقم حکومتی گارنٹی شدہ ہائی ییلڈ سیونگز اکاؤنٹ میں رکھیں۔"],
      ["کیا قرض اتارنے سے پہلے ایمرجنسی فنڈ بنانا چاہیے؟", "پہلے 1 ماہ کا بنیادی فنڈ بنائیں تاکہ نئی مصیبت پر مزید قرض نہ لینا پڑے، پھر سارا زور زیادہ سود والے قرض اتارنے پر لگائیں۔"],
      ["حقیقی ایمرجنسی کسے کہا جاتا ہے؟", "نوکری چھوٹ جانا، اچانک بیماری یا ہسپتال کا خرچہ، گاڑی کی فوری مرمت۔ تعطیلات یا خریداری ایمرجنسی نہیں ہیں۔"],
      ["کیا ایمرجنسی فنڈ کو اسٹاک مارکیٹ میں لگانا چاہیے؟", "ہرگز نہیں، کیونکہ مارکیٹ مندی کے وقت تیزی سے گر سکتی ہے اور ایمرجنسی فنڈ کا اصل مقصد منافع نہیں بلکہ نقد تحفظ ہے۔"]
    ],

    rfNav: "ریٹائرمنٹ اور مالیاتی خود مختاری (FIRE) پلانر",
    rfDesc: "اپنا FIRE ریٹائرمنٹ نمبر، وقت سے پہلے ریٹائرمنٹ کے سال، محفوظ اخراج شرح اور Coast، Lean، Fat ماڈلز کا حساب لگائیں۔",
    rfSeoTitle: "ریٹائرمنٹ اور مالیاتی خود مختاری FIRE | Functivo",
    rfSeoDesc: "محفوظ اخراج شرح اور 25 گنا اصول کے تحت ریٹائرمنٹ نمبر معلوم کریں، اور وقت سے پہلے مالی خود مختاری کا تفصیلی منصوبہ بنائیں۔",
    rfBadge: "بہتر شدہ · مالیاتی خود مختاری",
    rfHeading: "ریٹائرمنٹ اور قبل از وقت مالی خود مختاری (FIRE) پلانر",
    rfSubtitle: "حقیقی کمپاؤنڈ گروتھ، محفوظ اخراج شرح (SWR) اور Coast FIRE سنگ میل کے ساتھ مالی آزادی کا نقشہ بنائیں۔",
    rfTabs: ["FIRE نمبر", "Coast FIRE", "Lean بمقابلہ Fat", "محفوظ اخراج و دورانیہ"],
    rfPresets: ["نوجوان سرمایہ کار (عمر 28، $2.2k/ماہ)", "درمیانی عمر خاندان (عمر 38، $3.5k/ماہ)", "Coast FIRE سنگ میل (عمر 32)"],
    rfLabels: {
      curr: "کرنسی", pre: "فوری پروفائل", age: "موجودہ عمر", retAge: "مطلوبہ ریٹائرمنٹ عمر", inv: "موجودہ سرمایہ کاری پورٹ فولیو",
      exp: "سالانہ ریٹائرمنٹ اخراجات", sav: "ماہانہ سرمایہ کاری رقم", ret: "حقیقی سالانہ منافع (% بعد از افراط زر)",
      swr: "محفوظ سالانہ اخراج شرح (%)", inf: "ریٹائرمنٹ کے بعد متوقع افراط زر (%)", horiz: "ریٹائرمنٹ کا دورانیہ (سال)"
    },
    rfResults: {
      nest: "مطلوبہ کل ریٹائرمنٹ فنڈ", mult: "سالانہ اخراجات کا ضارب", yrs: "FIRE تک درکار سال", targetAge: "ریٹائرمنٹ کی عمر",
      contrib: "کل جمع کردہ اصل رقم", gains: "کمپاؤنڈ منافع کی کمائی", coastNum: "آج درکار Coast FIRE رقم", coastStat: "Coast FIRE کی صورتحال",
      lean: "سادہ Lean FIRE ہدف (75%)", reg: "معمول کا Regular ہدف (100%)", fat: "آسائش پسند Fat ہدف (150%)",
      barista: "جزوی Barista ہدف (50%)", drawSurv: "پورٹ فولیو کے بقا کے سال"
    },
    rfSub: {
      fire: ["FIRE نمبر کیلکولیٹر: 4% محفوظ شرح | Functivo", "FIRE نمبر اور محفوظ اخراج شرح کیلکولیٹر", "25 گنا اخراجات کے سنہری اصول یا اپنی مرضی کی محفوظ شرح (3% تا 5%) سے اپنا مالی آزادی ہدف معلوم کریں۔"],
      coast: ["Coast FIRE کیلکولیٹر اور گروتھ ماڈل | Functivo", "Coast FIRE سنگ میل اور خودکار گروتھ", "معلوم کریں کہ آج کتنی سرمایہ کاری کافی ہے تاکہ بغیر مزید رقم جمع کیے کمپاؤنڈ منافع آپ کو ریٹائر کر سکے۔"],
      leanFat: ["Lean بمقابلہ Fat FIRE طرز زندگی موازنہ | Functivo", "Lean، Regular، Fat اور Barista FIRE تقابل", "سادہ زندگی سے لے کر پرآسائش معیار تک 4 مختلف بجٹ ماڈلز کا موازنہ کریں اور ریٹائرمنٹ مدت پر اثر دیکھیں۔"],
      draw: ["پورٹ فولیو اخراج اور فنڈ بقا ٹیسٹ | Functivo", "پورٹ فولیو اخراج اور افراط زر تناؤ ٹیسٹ", "30 سے 50 سالہ ریٹائرمنٹ دورانیے میں فنڈ کے باقی رہنے کا تخمینہ سالانہ افراط زر کو مدنظر رکھ کر لگائیں۔"]
    },
    rfFaq: [
      ["FIRE کا 4% اصول کیا ہے؟", "ٹرینیٹی اسٹڈی کے مطابق پورٹ فولیو سے سالانہ 4% رقم افراط زر کے ساتھ نکالنے پر 95% سے زائد امکان ہوتا ہے کہ پیسہ 30 سال تک ختم نہیں ہوگا۔"],
      ["کیا 40 سال سے زیادہ کی قبل از وقت ریٹائرمنٹ کے لیے 4% شرح محفوظ ہے؟", "لمبے دورانیے کے لیے ماہرین 3.25% سے 3.5% (یعنی سالانہ اخراجات کا 28 سے 31 گنا) کی زیادہ محفوظ شرح تجویز کرتے ہیں۔"],
      ["Coast FIRE کا کیا مطلب ہے؟", "اس کا مطلب ہے کہ آپ نے اتنی رقم جمع کر لی ہے کہ اب مزید بچت کیے بغیر بھی وہ روایتی ریٹائرمنٹ کی عمر تک مطلوبہ فنڈ بن جائے گی۔"],
      ["Lean FIRE اور Fat FIRE میں کیا فرق ہے؟", "Lean FIRE کم ترین بنیادی ضروریات پوری کرنے کا نام ہے، جبکہ Fat FIRE مکمل مالی آسودگی، سفر اور پرتعیش زندگی کے لیے ہوتا ہے۔"],
      ["کیا اپنا ذاتی رہائشی مکان FIRE نمبر میں شامل کرنا چاہیے؟", "عام طور پر نہیں، کیونکہ ذاتی مکان روزمرہ راشن، ادویات اور بلوں کے لیے نقد آمدنی پیدا نہیں کرتا۔"]
    ],

    hysaNav: "ہائی ییلڈ بچت بمقابلہ روایتی بینک منافع",
    hysaDesc: "ہائی ییلڈ سیونگز اکاؤنٹ اور عام بینک کے منافع، ٹیکس اور کمپاؤنڈ منافع کا مکمل موازنہ کریں۔",
    dpNav: "گھر کی پیشگی ادائیگی اور اختتامی اخراجات بچت",
    dpDesc: "گھر خریدنے کے لیے ڈاؤن پیمنٹ اور قانونی فیسوں کا تخمینہ لگائیں اور ہائی ییلڈ بچت اکاؤنٹ کے ذریعے ہدف کا وقت جانیں۔",

    common: {
      privacy: "تمام اعداد و شمار آپ کے اپنے براؤزر میں کیلکولیٹ ہوتے ہیں اور کہیں محفوظ نہیں کیے جاتے۔",
      save: "میرے ان پٹ اس ڈیوائس پر محفوظ کریں",
      share: "پلان شیئر کریں",
      copied: "لنک کاپی ہو گیا",
      reset: "دوبارہ ترتیب دیں",
      csv: "CSV پلان ڈاؤن لوڈ کریں",
      updated: "معیارات مصدقہ",
      howToTitle: "ایمرجنسی فنڈ بنانے اور سنبھالنے کا طریقہ",
      howToStepsEf: [
        "اپنے لازمی ماہانہ اخراجات (کرایہ/قسط، بل، کھانا، ادویات، قرض) کا حساب لگائیں۔",
        "اپنی آمدنی کے استحکام کے مطابق 3 سے 12 ماہ کا تحفظ ہدف منتخب کریں۔",
        "ایک ماہ کی رقم فوری استعمال کے لیے کرنٹ اکاؤنٹ میں اور باقی محفوظ ہائی ییلڈ اکاؤنٹ میں رکھیں۔",
        "تنخواہ کے دن خودکار بینک ٹرانسفر لگا دیں تاکہ ہدف تیزی سے پورا ہو سکے۔"
      ],
      howToStepsRf: [
        "آج کی کرنسی قیمت کے حساب سے ریٹائرمنٹ کے بعد متوقع سالانہ اخراجات کا تخمینہ لگائیں۔",
        "سالانہ اخراجات کو محفوظ اخراج شرح پر تقسیم کریں (مثلاً 4% یعنی سالانہ اخراجات کو 25 سے ضرب دیں)۔",
        "کم لاگت والے وسیع انڈیکس فنڈز (اسٹاکس اور بانڈز) میں ماہانہ بنیاد پر باقاعدگی سے انویسٹ کریں۔",
        "اپنے Coast FIRE سنگ میل پر نظر رکھیں تاکہ جان سکیں کہ آپ کی بنیادی ریٹائرمنٹ کب یقینی ہو چکی ہے۔"
      ],
      faqTitleEf: "اکثر پوچھے گئے سوالات: ایمرجنسی فنڈ",
      faqTitleRf: "اکثر پوچھے گئے سوالات: ریٹائرمنٹ اور مالی خود مختاری"
    }
  },

  es: {
    efNav: "Fondo de Emergencia y Fondo de Maniobra",
    efDesc: "Calcula meses de cobertura de efectivo, metas de 3 a 12 meses según tu estabilidad y rentabilidad en cuentas remuneradas.",
    efSeoTitle: "Fondo de Emergencia y Fondo de Maniobra | Functivo",
    efSeoDesc: "Calcula con precisión meses de fondo de emergencia, objetivos de seguridad de 3 a 12 meses, intereses en cuentas remuneradas y 3 niveles.",
    efBadge: "Mejorado · Red de Seguridad",
    efHeading: "Planificador de Fondo de Emergencia y Reserva de Efectivo",
    efSubtitle: "Conoce cuántos días resiste tu dinero en imprevistos, personaliza tu objetivo de 3 a 12 meses y compara cuentas de alto rendimiento.",
    efTabs: ["Calculadora de Maniobra", "Objetivo de Estabilidad", "Remunerada vs. Corriente", "Estrategia en 3 Niveles"],
    efPresets: ["Asalariado en Alquiler ($3.2k/mes)", "Familia con Hipoteca ($5.4k/mes)", "Autónomo Variable ($4.2k/mes)"],
    efStability: ["Ingreso Doble Asalariado (Base 3 meses)", "Ingreso Único Asalariado (Base 6 meses)", "Autónomo / Comisiones (Base 9 meses)", "Empresario / Alto Riesgo (Base 12 meses)"],
    efHousing: ["Alquiler (Sin reparaciones)", "Propietario (+1 mes de mantenimiento)"],
    efDependents: ["Sin dependientes (0)", "1–2 dependientes (+1 mes)", "3+ dependientes (+2 meses)"],
    efLabels: {
      curr: "Moneda", pre: "Perfil Rápido", exp: "Gastos Básicos Mensuales", sav: "Ahorro de Emergencia Actual",
      con: "Aportación Mensual", hysa: "Rentabilidad Cuenta Remunerada (%)", chk: "Rentabilidad Cuenta Corriente (%)",
      stab: "Estabilidad Laboral", dep: "Personas a Cargo", hous: "Tipo de Vivienda",
      goal: "Meses de Cobertura Deseados", tax: "Tipo Impositivo IRPF (%)"
    },
    efResults: {
      runwayM: "Meses de Maniobra", runwayD: "Días Estimados de Resistencia", status: "Nivel de Seguridad",
      target: "Fondo Objetivo Total", gap: "Diferencia Pendiente", time: "Meses para la Meta",
      intEarned: "Intereses Durante el Ahorro", hysaExtra: "Ganancia Extra Remunerada (5 años)",
      t1: "Nivel 1: Cuenta Corriente Inmediata", t2: "Nivel 2: Cuenta Remunerada Líquida",
      t3: "Nivel 3: Depósitos a Corto Plazo", progress: "Progreso hacia la Meta"
    },
    efStatuses: ["Crítico (< 1 mes)", "Vulnerable (1–3 meses)", "Saludable (3–6 meses)", "Robusto (6–12 meses)", "Excedente (> 12 meses)"],
    efSub: {
      runway: ["Calculadora de Maniobra de Emergencia | Functivo", "Calculadora de Fondo de Maniobra en Efectivo", "Calcula con exactitud cuántos días, semanas y meses cubrirán tus ahorros líquidos tus gastos esenciales."],
      target: ["Calculadora de Meta de Fondo de Emergencia | Functivo", "Calculadora Personalizada de Fondo de Emergencia", "Define tu reserva ideal (3, 6, 9 o 12 meses) según tu estabilidad profesional, cargas familiares y vivienda."],
      hysa: ["Cuenta Remunerada vs Cuenta Corriente | Functivo", "Crecimiento en Cuenta Remunerada vs. Corriente", "Compara el interés compuesto y la protección contra la inflación al guardar tu colchón en una cuenta remunerada."],
      tiered: ["Estrategia de Reserva en 3 Niveles | Functivo", "Estrategia de Asignación de Reserva en 3 Niveles", "Organiza tu dinero entre liquidez inmediata, cuenta de alta rentabilidad y letras del tesoro a corto plazo."]
    },
    efFaq: [
      ["¿Cuántos meses de gastos debo tener en el fondo de emergencia?", "La regla general recomienda de 3 a 6 meses de gastos básicos para asalariados estables, elevándose a 9 o 12 meses para autónomos, comerciales y emprendedores."],
      ["¿Dónde debo guardar el fondo de emergencia?", "Guarda un mes de gastos en tu cuenta corriente habitual para imprevistos inmediatos y el resto en una cuenta remunerada garantizada por el Fondo de Garantía de Depósitos."],
      ["¿Pago deudas caras o creo primero el fondo de emergencia?", "Crea primero un fondo inicial de un mes de gastos (1.000 € a 3.000 €) para no endeudarte ante imprevistos, luego salda tarjetas caras y después completa el fondo."],
      ["¿Qué se considera una emergencia real?", "Pérdida de empleo, urgencias médicas, averías graves del vehículo de trabajo o daños urgentes en el hogar. Vacaciones y regalos no son emergencias."],
      ["¿Puedo invertir mi fondo de emergencia en bolsa o fondos indexados?", "No se recomienda, ya que la bolsa puede caer un 30% o 40% en recesiones, coincidiendo con despidos. El fondo busca preservar capital y liquidez, no rentabilidad."]
    ],

    rfNav: "Planificador de Jubilación e Independencia (FIRE)",
    rfDesc: "Calcula tu número FIRE, años para la jubilación anticipada, tasa de retiro seguro y modelos Coast, Lean y Fat FIRE.",
    rfSeoTitle: "Planificador de Jubilación y FIRE | Functivo",
    rfSeoDesc: "Calcula tu número FIRE con la tasa de retiro seguro y la regla del 25x, y proyecta años para la independencia financiera con Coast y Lean FIRE.",
    rfBadge: "Mejorado · Independencia Financiera",
    rfHeading: "Planificador de Jubilación e Independencia Financiera (FIRE)",
    rfSubtitle: "Modela tu camino a la libertad financiera con interés compuesto real, pruebas de estrés de retiro seguro y análisis Coast FIRE.",
    rfTabs: ["Número FIRE", "Coast FIRE", "Lean vs. Fat FIRE", "Retiro y Duración"],
    rfPresets: ["Joven Ahorrador (28 años, $2.2k/mes)", "Familia Intermedia (38 años, $3.5k/mes)", "Hito Coast FIRE (32 años)"],
    rfLabels: {
      curr: "Moneda", pre: "Perfil Rápido", age: "Edad Actual", retAge: "Edad Deseada de Jubilación",
      inv: "Patrimonio Invertido Actual", exp: "Gastos Anuales en Jubilación", sav: "Inversión Mensual",
      ret: "Rentabilidad Real Anual (% tras inflación)", swr: "Tasa de Retiro Seguro (%)",
      inf: "Inflación Estimada (%)", horiz: "Horizonte de Retiro (Años)"
    },
    rfResults: {
      nest: "Patrimonio FIRE Objetivo", mult: "Múltiplo de Gastos Anuales", yrs: "Años Faltantes para FIRE",
      targetAge: "Edad Estimada de Jubilación", contrib: "Capital Total Aportado", gains: "Ganancias por Interés Compuesto",
      coastNum: "Meta Coast FIRE a Día de Hoy", coastStat: "Estado Coast FIRE", lean: "Meta Lean FIRE Austero (75%)",
      reg: "Meta Regular FIRE Estándar (100%)", fat: "Meta Fat FIRE Abundante (150%)",
      barista: "Meta Barista FIRE Parcial (50%)", drawSurv: "Años de Supervivencia del Fondo"
    },
    rfSub: {
      fire: ["Calculadora Número FIRE: Regla del 4% | Functivo", "Calculadora de Número FIRE y Tasa de Retiro Seguro", "Calcula tu capital necesario para la libertad financiera con la regla de 25 veces gastos o tasas del 3% al 5%."],
      coast: ["Calculadora Coast FIRE y Crecimiento | Functivo", "Hito Coast FIRE y Crecimiento Compuesto", "Descubre cuánto capital necesitas hoy para que el interés compuesto financie tu jubilación sin aportar más."],
      leanFat: ["Comparativa de Estilos FIRE: Lean vs Fat | Functivo", "Comparativa de Niveles Lean, Regular, Fat y Barista", "Compara cuatro presupuestos de estilo de vida para ver cómo influyen tus gastos en la fecha de retiro."],
      draw: ["Desinversión Segura y Duración del Fondo | Functivo", "Prueba de Estrés de Retiro y Desinversión", "Simula el calendario de retiros ajustado a la inflación para verificar si tu cartera durará 30 a 50 años."]
    },
    rfFaq: [
      ["¿Qué es la regla del 4% de FIRE?", "Surgida del Estudio Trinity, establece que retirando el 4% en el primer año y ajustando por inflación, una cartera diversificada dura 30 años con más del 95% de probabilidad."],
      ["¿Es segura la tasa del 4% para jubilaciones de 40 o 50 años?", "Para plazos muy largos, se recomienda una tasa más prudente entre 3.25% y 3.5% (multiplicar gastos anuales por 28 a 31) o flexibilidad en años bajistas."],
      ["¿Qué significa Coast FIRE?", "Es alcanzar a una edad temprana una cantidad que, sin aportar un céntimo más, crecerá por interés compuesto hasta cubrir tu jubilación tradicional a los 65."],
      ["¿Cuál es la diferencia entre Lean FIRE y Fat FIRE?", "Lean FIRE cubre solo gastos esenciales con un presupuesto bajo; Fat FIRE permite un estilo de vida desahogado con viajes y ocio sin restricciones."],
      ["¿Debo incluir mi vivienda habitual en mi número FIRE?", "Normalmente no, porque tu casa no genera liquidez mensual para pagar comida, energía y suministros, salvo que planees mudarte o venderla."]
    ],

    hysaNav: "Cuenta Remunerada vs. Banco Tradicional",
    hysaDesc: "Compara los intereses ganados en cuentas remuneradas frente a cuentas tradicionales, incluyendo impuestos y capitalización.",
    dpNav: "Objetivo de Ahorro para Entrada de Vivienda",
    dpDesc: "Calcula el efectivo necesario para comprar casa (entrada y gastos) y proyecta el tiempo de ahorro en cuenta remunerada.",

    common: {
      privacy: "Los cálculos se realizan en tu navegador y no se guardan en ningún servidor externo.",
      save: "Guardar mis datos en este dispositivo",
      share: "Compartir Plan",
      copied: "Enlace copiado",
      reset: "Restablecer",
      csv: "Exportar Plan CSV",
      updated: "Parámetros actualizados",
      howToTitle: "Cómo crear y gestionar tu fondo de emergencia",
      howToStepsEf: [
        "Audita tus gastos básicos esenciales (alquiler/hipoteca, facturas, comida, seguros y cuotas de deuda).",
        "Calcula tu margen actual y selecciona una meta de 3 a 12 meses según tu estabilidad de ingresos.",
        "Coloca un mes de gastos en tu cuenta corriente habitual y el resto en una cuenta remunerada.",
        "Programa una transferencia periódica el día del cobro de tu nómina hasta completar el 100% de la reserva."
      ],
      howToStepsRf: [
        "Estima tus gastos anuales proyectados en jubilación valorados en moneda de hoy.",
        "Divide tus gastos anuales entre tu tasa de retiro seguro (por ejemplo 4% = multiplicar por 25) para obtener tu fondo meta.",
        "Invierte mensualmente en fondos indexados globales de bajo coste (acciones y bonos).",
        "Sigue de cerca tu hito Coast FIRE para saber cuándo tu jubilación básica ya está garantizada matemáticamente."
      ],
      faqTitleEf: "Preguntas frecuentes sobre fondos de emergencia",
      faqTitleRf: "Preguntas frecuentes sobre jubilación y movimiento FIRE"
    }
  }
};

// Next batch of languages: fr, de, pt, it, tr, ru, zh, hi, ja, ko, bn, id
// Let's populate and write them!

console.log("Ready to write locale bundles...");
