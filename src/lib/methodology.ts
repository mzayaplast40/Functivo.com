import type { CategoryId } from "@/lib/calc-suites/types";
import type { LocaleCode } from "@/i18n/translations";
import { METHODOLOGY_KO_BY_CATEGORY } from "@/i18n/methodology-ko";
import { METHODOLOGY_IT_BY_CATEGORY } from "@/i18n/methodology-it";
import { METHODOLOGY_BN_BY_CATEGORY } from "@/i18n/methodology-bn";
import { METHODOLOGY_ID_BY_CATEGORY } from "@/i18n/methodology-id";
import { METHODOLOGY_UR_BY_CATEGORY } from "@/i18n/methodology-ur";
import { METHODOLOGY_RU_BY_CATEGORY } from "@/i18n/methodology-ru";

export interface MethodologyReference {
  source: string;
  standard: string;
  url?: string;
}

export interface CalcMethodology {
  basis: string;
  verificationNote: string;
  references: MethodologyReference[];
}

const DEFAULT_REFS: Record<CategoryId, MethodologyReference[]> = {
  finance: [{ source: "CFA Institute", standard: "Time Value of Money & Amortization Standards" }],
  currency: [{ source: "ISO 4217", standard: "International Currency Codes & ECB Reference Rates" }],
  ecommerce: [{ source: "GAAP / Retail KPIs", standard: "Margin, Markup, ROAS & Break-Even Formulas" }],
  publishing: [{ source: "BISG / KDP", standard: "Print Spine, Bleed & Royalty Specifications" }],
  health: [{ source: "WHO / NIH", standard: "Evidence-Based Clinical & Nutritional Equations" }],
  construction: [{ source: "SI / Imperial", standard: "Area, Volume & Material Waste Estimation" }],
  energy: [{ source: "IEA / EIA", standard: "Power Consumption, Solar Output & Efficiency" }],
  tech: [{ source: "IEEE / IEC", standard: "Binary/Decimal Units & Networking Standards" }],
  scientific: [{ source: "NIST / SI", standard: "Standard Mathematical & Physical Constants" }],
  education: [{ source: "Academic Standards", standard: "Weighted GPA & Grading Scale Calculations" }],
  practical: [{ source: "Everyday Math", standard: "Percentage, Ratio & Unit Conversions" }],
  datetime: [{ source: "ISO 8601", standard: "Gregorian Calendar & Elapsed Time Arithmetic" }],
  travel: [{ source: "IATA / Great-Circle", standard: "Distance, Fuel, Pace & Trip Budgeting" }],
  trending: [{ source: "Standard Formulas", standard: "Verified Client-Side Mathematical Models" }],
};

const DEFAULT_REFS_IT: Record<CategoryId, MethodologyReference[]> = {
  finance: [{ source: "CFA Institute", standard: "Standard per valore temporale del denaro e ammortamento" }],
  currency: [{ source: "ISO 4217", standard: "Codici valutari internazionali e tassi di riferimento BCE" }],
  ecommerce: [{ source: "GAAP / KPI retail", standard: "Formule per margine, ricarico, ROAS e punto di pareggio" }],
  publishing: [{ source: "BISG / KDP", standard: "Specifiche di dorso, abbondanza (bleed) e royalty di stampa" }],
  health: [{ source: "OMS / NIH", standard: "Equazioni cliniche e nutrizionali basate su evidenze" }],
  construction: [{ source: "SI / Imperiale", standard: "Stima di aree, volumi e percentuali di sfrido materiali" }],
  energy: [{ source: "IEA / EIA", standard: "Consumi elettrici, resa fotovoltaica ed efficienza" }],
  tech: [{ source: "IEEE / IEC", standard: "Unità binarie/decimali e standard di rete" }],
  scientific: [{ source: "NIST / SI", standard: "Costanti matematiche e fisiche standard" }],
  education: [{ source: "Standard accademici", standard: "Calcoli per medie ponderate e scale di valutazione" }],
  practical: [{ source: "Matematica pratica", standard: "Percentuali, rapporti e conversioni di unità" }],
  datetime: [{ source: "ISO 8601", standard: "Calendario gregoriano e aritmetica degli intervalli di tempo" }],
  travel: [{ source: "IATA / Ortodromica", standard: "Distanze, consumi carburante, ritmi e budget di viaggio" }],
  trending: [{ source: "Formule standard", standard: "Modelli matematici verificati lato client" }],
};

const DEFAULT_REFS_BN: Record<CategoryId, MethodologyReference[]> = {
  finance: [{ source: "CFA Institute", standard: "অর্থের সময়-মূল্য ও কিস্তি পরিশোধ মানদণ্ড" }],
  currency: [{ source: "ISO 4217", standard: "আন্তর্জাতিক মুদ্রা কোড ও ECB রেফারেন্স হার" }],
  ecommerce: [{ source: "GAAP / খুচরা KPI", standard: "মার্জিন, মার্কআপ, ROAS ও ব্রেক-ইভেন সূত্র" }],
  publishing: [{ source: "BISG / KDP", standard: "বইয়ের মেরুদণ্ড, ব্লিড ও মুদ্রণ রয়্যালটি মানদণ্ড" }],
  health: [{ source: "WHO / NIH", standard: "প্রমাণভিত্তিক ক্লিনিক্যাল ও পুষ্টি সমীকরণ" }],
  construction: [{ source: "SI / ইম্পেরিয়াল", standard: "ক্ষেত্রফল, আয়তন ও উপকরণ অপচয় অনুমান" }],
  energy: [{ source: "IEA / EIA", standard: "বিদ্যুৎ খরচ, সৌর উৎপাদন ও দক্ষতা" }],
  tech: [{ source: "IEEE / IEC", standard: "বাইনারি/ডেসিমাল একক ও নেটওয়ার্কিং মানদণ্ড" }],
  scientific: [{ source: "NIST / SI", standard: "মানক গাণিতিক ও ভৌত ধ্রুবক" }],
  education: [{ source: "একাডেমিক মানদণ্ড", standard: "ওজনযুক্ত GPA ও গ্রেডিং স্কেল হিসাব" }],
  practical: [{ source: "ব্যবহারিক গণিত", standard: "শতকরা, অনুপাত ও একক রূপান্তর" }],
  datetime: [{ source: "ISO 8601", standard: "গ্রেগরিয়ান ক্যালেন্ডার ও সময়ের পার্থক্য" }],
  travel: [{ source: "IATA / গ্রেট-সার্কেল", standard: "দূরত্ব, জ্বালানি, গতি ও ভ্রমণ বাজেট" }],
  trending: [{ source: "মানক সূত্রাবলি", standard: "যাচাইকৃত ব্রাউজার-ভিত্তিক গাণিতিক মডেল" }],
};

const DEFAULT_REFS_ID: Record<CategoryId, MethodologyReference[]> = {
  finance: [{ source: "CFA Institute", standard: "Standar Nilai Waktu Uang & Amortisasi" }],
  currency: [{ source: "ISO 4217", standard: "Kode Mata Uang Internasional & Kurs Referensi ECB" }],
  ecommerce: [{ source: "GAAP / KPI Ritel", standard: "Rumus Margin, Markup, ROAS & Titik Impas" }],
  publishing: [{ source: "BISG / KDP", standard: "Spesifikasi Punggung Buku, Bleed & Royalti Cetak" }],
  health: [{ source: "WHO / NIH", standard: "Persamaan Klinis & Nutrisi Berbasis Bukti" }],
  construction: [{ source: "SI / Imperial", standard: "Estimasi Luas, Volume & Limbah Material" }],
  energy: [{ source: "IEA / EIA", standard: "Konsumsi Daya, Keluaran Surya & Efisiensi" }],
  tech: [{ source: "IEEE / IEC", standard: "Satuan Biner/Desimal & Standar Jaringan" }],
  scientific: [{ source: "NIST / SI", standard: "Konstanta Matematika & Fisika Standar" }],
  education: [{ source: "Standar Akademik", standard: "Perhitungan IPK Berbobot & Skala Nilai" }],
  practical: [{ source: "Matematika Harian", standard: "Persentase, Rasio & Konversi Satuan" }],
  datetime: [{ source: "ISO 8601", standard: "Kalender Gregorian & Selisih Waktu" }],
  travel: [{ source: "IATA / Lingkaran Besar", standard: "Jarak, Bahan Bakar, Kecepatan & Anggaran Perjalanan" }],
  trending: [{ source: "Rumus Standar", standard: "Model Matematika Terverifikasi Sisi Klien" }],
};

const DEFAULT_REFS_UR: Record<CategoryId, MethodologyReference[]> = {
  finance: [{ source: "CFA Institute", standard: "رقم کی وقتی قدر اور اقساط کے معیارات" }],
  currency: [{ source: "ISO 4217", standard: "بین الاقوامی کرنسی کوڈز اور ECB حوالہ شرحیں" }],
  ecommerce: [{ source: "GAAP / ریٹیل KPI", standard: "مارجن، مارک اپ، ROAS اور بریک ایون فارمولے" }],
  publishing: [{ source: "BISG / KDP", standard: "کتاب کی ریڑھ، بلیڈ اور پرنٹ رائلٹی معیارات" }],
  health: [{ source: "WHO / NIH", standard: "شواہد پر مبنی طبی اور غذائی مساوات" }],
  construction: [{ source: "SI / امپیریل", standard: "رقبہ، حجم اور مواد کے ضیاع کا تخمینہ" }],
  energy: [{ source: "IEA / EIA", standard: "بجلی کی کھپت، سولر پیداوار اور کارکردگی" }],
  tech: [{ source: "IEEE / IEC", standard: "بائنری/اعشاریہ اکائیاں اور نیٹ ورکنگ معیارات" }],
  scientific: [{ source: "NIST / SI", standard: "معیاری ریاضیاتی اور طبیعی مستقلات" }],
  education: [{ source: "تعلیمی معیارات", standard: "وزن دار GPA اور گریڈنگ اسکیل حسابات" }],
  practical: [{ source: "روزمرہ ریاضی", standard: "فیصد، تناسب اور اکائیوں کی تبدیلی" }],
  datetime: [{ source: "ISO 8601", standard: "گریگورین کیلنڈر اور وقت کے فرق کا حساب" }],
  travel: [{ source: "IATA / گریٹ سرکل", standard: "مسافت، ایندھن، رفتار اور سفر کا بجٹ" }],
  trending: [{ source: "معیاری فارمولے", standard: "تصدیق شدہ کلائنٹ سائیڈ ریاضیاتی ماڈلز" }],
};

const DEFAULT_REFS_RU: Record<CategoryId, MethodologyReference[]> = {
  finance: [{ source: "CFA Institute", standard: "Стандарты стоимости денег во времени и амортизации" }],
  currency: [{ source: "ISO 4217", standard: "Международные коды валют и справочные курсы ЕЦБ" }],
  ecommerce: [{ source: "GAAP / KPI ритейла", standard: "Формулы маржи, наценки, ROAS и точки безубыточности" }],
  publishing: [{ source: "BISG / KDP", standard: "Стандарты корешка, вылетов и роялти печати" }],
  health: [{ source: "ВОЗ / NIH", standard: "Доказательные клинические и нутриционные формулы" }],
  construction: [{ source: "СИ / Имперская система", standard: "Расчёт площади, объёма и запаса материалов" }],
  energy: [{ source: "IEA / EIA", standard: "Потребление энергии, солнечная генерация и КПД" }],
  tech: [{ source: "IEEE / IEC", standard: "Двоичные/десятичные единицы и сетевые стандарты" }],
  scientific: [{ source: "NIST / СИ", standard: "Стандартные математические и физические константы" }],
  education: [{ source: "Академические стандарты", standard: "Расчёт взвешенного среднего балла и шкал оценок" }],
  practical: [{ source: "Практическая математика", standard: "Проценты, пропорции и перевод единиц" }],
  datetime: [{ source: "ISO 8601", standard: "Григорианский календарь и расчёт интервалов времени" }],
  travel: [{ source: "IATA / Ортодромия", standard: "Расстояния, расход топлива, темп и бюджет поездок" }],
  trending: [{ source: "Стандартные формулы", standard: "Проверенные математические модели в браузере" }],
};

export function getCalcMethodology(
  _slug: string,
  category: CategoryId,
  locale: LocaleCode
): CalcMethodology {
  if (locale === "ko" && METHODOLOGY_KO_BY_CATEGORY[category]) {
    const ko = METHODOLOGY_KO_BY_CATEGORY[category];
    return {
      basis: ko.basis,
      verificationNote: ko.verificationNote,
      references: DEFAULT_REFS[category] || DEFAULT_REFS.practical,
    };
  }

  if (locale === "it" && METHODOLOGY_IT_BY_CATEGORY[category]) {
    const it = METHODOLOGY_IT_BY_CATEGORY[category];
    return {
      basis: it.basis,
      verificationNote: it.verificationNote,
      references: DEFAULT_REFS_IT[category] || DEFAULT_REFS_IT.practical,
    };
  }

  if (locale === "bn" && METHODOLOGY_BN_BY_CATEGORY[category]) {
    const bn = METHODOLOGY_BN_BY_CATEGORY[category];
    return {
      basis: bn.basis,
      verificationNote: bn.verificationNote,
      references: DEFAULT_REFS_BN[category] || DEFAULT_REFS_BN.practical,
    };
  }

  if (locale === "id" && METHODOLOGY_ID_BY_CATEGORY[category]) {
    const idMeta = METHODOLOGY_ID_BY_CATEGORY[category];
    return {
      basis: idMeta.basis,
      verificationNote: idMeta.verificationNote,
      references: DEFAULT_REFS_ID[category] || DEFAULT_REFS_ID.practical,
    };
  }

  if (locale === "ur" && METHODOLOGY_UR_BY_CATEGORY[category]) {
    const urMeta = METHODOLOGY_UR_BY_CATEGORY[category];
    return {
      basis: urMeta.basis,
      verificationNote: urMeta.verificationNote,
      references: DEFAULT_REFS_UR[category] || DEFAULT_REFS_UR.practical,
    };
  }

  if (locale === "ru" && METHODOLOGY_RU_BY_CATEGORY[category]) {
    const ruMeta = METHODOLOGY_RU_BY_CATEGORY[category];
    return {
      basis: ruMeta.basis,
      verificationNote: ruMeta.verificationNote,
      references: DEFAULT_REFS_RU[category] || DEFAULT_REFS_RU.practical,
    };
  }

  if (locale === "ar") {
    return {
      basis:
        "تعتمد هذه الحاسبة على معادلات قياسية وحتمية يتم تنفيذها محلياً بدقة الفاصلة العائمة دون تقريب مسبق.",
      verificationNote:
        "النتائج استرشادية لأغراض التخطيط والتعليم فقط. راجع المختص قبل القرارات المالية أو الطبية الحاسمة.",
      references: DEFAULT_REFS[category] || DEFAULT_REFS.practical,
    };
  }

  return {
    basis:
      "This calculator uses deterministic, standard mathematical formulas evaluated directly in your browser using full IEEE-754 floating-point precision.",
    verificationNote:
      "Results are informational estimates. Always verify critical financial, medical, tax, or engineering figures with a qualified professional.",
    references: DEFAULT_REFS[category] || DEFAULT_REFS.practical,
  };
}

export function getSchemaApplicationCategory(category: CategoryId): string {
  switch (category) {
    case "finance":
    case "currency":
    case "ecommerce":
      return "FinanceApplication";
    case "health":
      return "HealthApplication";
    case "education":
      return "EducationalApplication";
    case "tech":
      return "DeveloperApplication";
    case "travel":
      return "TravelApplication";
    default:
      return "UtilitiesApplication";
  }
}
