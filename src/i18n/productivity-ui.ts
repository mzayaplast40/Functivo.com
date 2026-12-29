import type { LocaleCode } from "@/i18n/translations";

export interface ProductivityUiStrings {
  closeCompare: string;
  compareDownloaded: string;
  compareExportFailed: string;
  compareExporting: string;
  compareFooterTagline: string;
  compareScenario: string;
  downloadComparePng: string;
  downloadReport: string;
  instantCalcCopied: string;
  instantCalcCopy: string;
  instantCalcLabel: string;
  quickCalcClear: string;
  quickCalcClose: string;
  quickCalcCopied: string;
  quickCalcCopy: string;
  quickCalcDeg: string;
  quickCalcError: string;
  quickCalcHint: string;
  quickCalcHistory: string;
  quickCalcOpen: string;
  quickCalcRad: string;
  quickCalcTitle: string;
  reportBreakdownHeading: string;
  reportDownloaded: string;
  reportExportFailed: string;
  reportExporting: string;
  reportFormulaHeading: string;
  reportGeneratedOn: string;
  reportInputsHeading: string;
  reportMoreRows: (shown: number, total: number) => string;
  reportResultsHeading: string;
  reportTableHeading: string;
  scenarioA: string;
  scenarioB: string;
  scenarioDiff: string;
  shareCopiedToast: string;
  shareUnified: string;
}

export function getProductivityUiStrings(locale: LocaleCode): ProductivityUiStrings {
  if (locale === "ar") {
    return {
      closeCompare: "إغلاق المقارنة",
      compareDownloaded: "تم تنزيل صورة المقارنة",
      compareExportFailed: "تعذر تصدير المقارنة",
      compareExporting: "جارٍ تصدير المقارنة...",
      compareFooterTagline: "تم الإنشاء محلياً عبر Functivo",
      compareScenario: "مقارنة السيناريوهات",
      downloadComparePng: "تنزيل المقارنة PNG",
      downloadReport: "تنزيل التقرير PNG",
      instantCalcCopied: "تم النسخ!",
      instantCalcCopy: "نسخ الناتج",
      instantCalcLabel: "حاسبة فورية",
      quickCalcClear: "مسح",
      quickCalcClose: "إغلاق",
      quickCalcCopied: "تم النسخ!",
      quickCalcCopy: "نسخ",
      quickCalcDeg: "DEG",
      quickCalcError: "خطأ في التعبير",
      quickCalcHint: "اكتب تعبيراً رياضياً مثل 15% * 240 أو sqrt(144)",
      quickCalcHistory: "السجل",
      quickCalcOpen: "حاسبة سريعة",
      quickCalcRad: "RAD",
      quickCalcTitle: "الحاسبة السريعة",
      reportBreakdownHeading: "التوزيع التفصيلي",
      reportDownloaded: "تم تنزيل التقرير",
      reportExportFailed: "تعذر إنشاء التقرير",
      reportExporting: "جارٍ إنشاء التقرير...",
      reportFormulaHeading: "المعادلة",
      reportGeneratedOn: "تاريخ الإنشاء",
      reportInputsHeading: "المدخلات",
      reportMoreRows: (shown, total) => `عرض ${shown} من ${total} صف`,
      reportResultsHeading: "النتائج",
      reportTableHeading: "الجدول",
      scenarioA: "السيناريو أ",
      scenarioB: "السيناريو ب",
      scenarioDiff: "الفرق",
      shareCopiedToast: "تم نسخ الرابط",
      shareUnified: "مشاركة",
    };
  }

  if (locale === "it") {
    return {
      closeCompare: "Chiudi confronto",
      compareDownloaded: "Immagine di confronto scaricata",
      compareExportFailed: "Impossibile esportare il confronto",
      compareExporting: "Esportazione del confronto...",
      compareFooterTagline: "Generato localmente con Functivo",
      compareScenario: "Confronta scenari",
      downloadComparePng: "Scarica confronto PNG",
      downloadReport: "Scarica report PNG",
      instantCalcCopied: "Copiato!",
      instantCalcCopy: "Copia risultato",
      instantCalcLabel: "Calcolo istantaneo",
      quickCalcClear: "Cancella",
      quickCalcClose: "Chiudi",
      quickCalcCopied: "Copiato!",
      quickCalcCopy: "Copia",
      quickCalcDeg: "DEG",
      quickCalcError: "Espressione non valida",
      quickCalcHint: "Prova 15% * 240, 2^10 o sqrt(144)",
      quickCalcHistory: "Recenti",
      quickCalcOpen: "Calcolatrice rapida",
      quickCalcRad: "RAD",
      quickCalcTitle: "Calcolatrice rapida",
      reportBreakdownHeading: "Ripartizione",
      reportDownloaded: "Report PNG scaricato",
      reportExportFailed: "Impossibile esportare il report",
      reportExporting: "Generazione del report...",
      reportFormulaHeading: "Formula",
      reportGeneratedOn: "Generato il",
      reportInputsHeading: "Parametri",
      reportMoreRows: (shown, total) => `${shown} di ${total} righe visualizzate`,
      reportResultsHeading: "Risultati",
      reportTableHeading: "Tabella",
      scenarioA: "Scenario A",
      scenarioB: "Scenario B",
      scenarioDiff: "Differenza",
      shareCopiedToast: "Link copiato!",
      shareUnified: "Condividi",
    };
  }

  if (locale === "bn") {
    return {
      closeCompare: "তুলনা বন্ধ করুন",
      compareDownloaded: "তুলনার PNG ছবি ডাউনলোড হয়েছে",
      compareExportFailed: "তুলনা এক্সপোর্ট করা যায়নি",
      compareExporting: "তুলনা এক্সপোর্ট হচ্ছে...",
      compareFooterTagline: "Functivo-তে স্থানীয়ভাবে তৈরি",
      compareScenario: "দৃশ্যপট তুলনা করুন",
      downloadComparePng: "তুলনা PNG ডাউনলোড করুন",
      downloadReport: "রিপোর্ট PNG ডাউনলোড করুন",
      instantCalcCopied: "কপি হয়েছে!",
      instantCalcCopy: "ফলাফল কপি করুন",
      instantCalcLabel: "তাৎক্ষণিক ক্যালকুলেটর",
      quickCalcClear: "মুছে ফেলুন",
      quickCalcClose: "বন্ধ করুন",
      quickCalcCopied: "কপি হয়েছে!",
      quickCalcCopy: "কপি",
      quickCalcDeg: "DEG",
      quickCalcError: "অবৈধ গাণিতিক রাশি",
      quickCalcHint: "লিখে দেখুন 15% * 240, 2^10 অথবা sqrt(144)",
      quickCalcHistory: "সাম্প্রতিক",
      quickCalcOpen: "দ্রুত ক্যালকুলেটর",
      quickCalcRad: "RAD",
      quickCalcTitle: "দ্রুত ক্যালকুলেটর",
      reportBreakdownHeading: "বিস্তারিত বিভাজন",
      reportDownloaded: "রিপোর্ট PNG ডাউনলোড হয়েছে",
      reportExportFailed: "রিপোর্ট তৈরি করা যায়নি",
      reportExporting: "রিপোর্ট তৈরি হচ্ছে...",
      reportFormulaHeading: "সূত্র",
      reportGeneratedOn: "তৈরির তারিখ",
      reportInputsHeading: "ইনপুট",
      reportMoreRows: (shown, total) => `${total}টি সারির মধ্যে ${shown}টি দেখানো হচ্ছে`,
      reportResultsHeading: "ফলাফল",
      reportTableHeading: "সময়সূচি",
      scenarioA: "দৃশ্যপট ক",
      scenarioB: "দৃশ্যপট খ",
      scenarioDiff: "পার্থক্য",
      shareCopiedToast: "লিঙ্ক কপি হয়েছে!",
      shareUnified: "শেয়ার",
    };
  }

  if (locale === "id") {
    return {
      closeCompare: "Tutup Perbandingan",
      compareDownloaded: "Gambar perbandingan PNG diunduh",
      compareExportFailed: "Gagal mengekspor perbandingan",
      compareExporting: "Mengekspor perbandingan...",
      compareFooterTagline: "Dibuat secara lokal dengan Functivo",
      compareScenario: "Bandingkan Skenario",
      downloadComparePng: "Unduh Perbandingan PNG",
      downloadReport: "Unduh Laporan PNG",
      instantCalcCopied: "Disalin!",
      instantCalcCopy: "Salin hasil",
      instantCalcLabel: "Kalkulator Instan",
      quickCalcClear: "Hapus",
      quickCalcClose: "Tutup",
      quickCalcCopied: "Disalin!",
      quickCalcCopy: "Salin",
      quickCalcDeg: "DEG",
      quickCalcError: "Ekspresi tidak valid",
      quickCalcHint: "Coba ketik 15% * 240, 2^10, atau sqrt(144)",
      quickCalcHistory: "Terbaru",
      quickCalcOpen: "Kalkulator Cepat",
      quickCalcRad: "RAD",
      quickCalcTitle: "Kalkulator Cepat",
      reportBreakdownHeading: "Rincian",
      reportDownloaded: "Laporan PNG diunduh",
      reportExportFailed: "Gagal membuat laporan",
      reportExporting: "Membuat laporan...",
      reportFormulaHeading: "Rumus",
      reportGeneratedOn: "Dibuat pada",
      reportInputsHeading: "Input",
      reportMoreRows: (shown, total) => `Menampilkan ${shown} dari ${total} baris`,
      reportResultsHeading: "Hasil",
      reportTableHeading: "Jadwal",
      scenarioA: "Skenario A",
      scenarioB: "Skenario B",
      scenarioDiff: "Selisih",
      shareCopiedToast: "Tautan disalin!",
      shareUnified: "Bagikan",
    };
  }

  if (locale === "ur") {
    return {
      closeCompare: "موازنہ بند کریں",
      compareDownloaded: "موازنے کی PNG تصویر ڈاؤن لوڈ ہو گئی",
      compareExportFailed: "موازنہ برآمد نہیں ہو سکا",
      compareExporting: "موازنہ برآمد کیا جا رہا ہے...",
      compareFooterTagline: "Functivo کے ذریعے مقامی طور پر تیار کردہ",
      compareScenario: "مناظر کا موازنہ کریں",
      downloadComparePng: "موازنہ PNG ڈاؤن لوڈ کریں",
      downloadReport: "رپورٹ PNG ڈاؤن لوڈ کریں",
      instantCalcCopied: "کاپی ہو گیا!",
      instantCalcCopy: "نتیجہ کاپی کریں",
      instantCalcLabel: "فوری کیلکولیٹر",
      quickCalcClear: "صاف کریں",
      quickCalcClose: "بند کریں",
      quickCalcCopied: "کاپی ہو گیا!",
      quickCalcCopy: "کاپی",
      quickCalcDeg: "DEG",
      quickCalcError: "غلط ریاضیاتی عبارت",
      quickCalcHint: "آزمائیں: 15% * 240، 2^10 یا sqrt(144)",
      quickCalcHistory: "حالیہ تاریخچہ",
      quickCalcOpen: "تیز کیلکولیٹر",
      quickCalcRad: "RAD",
      quickCalcTitle: "تیز کیلکولیٹر",
      reportBreakdownHeading: "تفصیلی تقسیم",
      reportDownloaded: "رپورٹ PNG ڈاؤن لوڈ ہو گئی",
      reportExportFailed: "رپورٹ تیار نہیں ہو سکی",
      reportExporting: "رپورٹ تیار کی جا رہی ہے...",
      reportFormulaHeading: "فارمولا",
      reportGeneratedOn: "تیاری کی تاریخ",
      reportInputsHeading: "ان پٹ",
      reportMoreRows: (shown, total) => `${total} میں سے ${shown} قطاریں دکھائی جا رہی ہیں`,
      reportResultsHeading: "نتائج",
      reportTableHeading: "جدول",
      scenarioA: "منظرنامہ الف",
      scenarioB: "منظرنامہ ب",
      scenarioDiff: "فرق",
      shareCopiedToast: "لنک کاپی ہو گیا!",
      shareUnified: "شیئر کریں",
    };
  }

  if (locale === "ru") {
    return {
      closeCompare: "Закрыть сравнение",
      compareDownloaded: "Изображение сравнения PNG загружено",
      compareExportFailed: "Не удалось экспортировать сравнение",
      compareExporting: "Экспорт сравнения...",
      compareFooterTagline: "Создано локально в Functivo",
      compareScenario: "Сравнить сценарии",
      downloadComparePng: "Скачать сравнение PNG",
      downloadReport: "Скачать отчёт PNG",
      instantCalcCopied: "Скопировано!",
      instantCalcCopy: "Копировать результат",
      instantCalcLabel: "Быстрый расчёт",
      quickCalcClear: "Очистить",
      quickCalcClose: "Закрыть",
      quickCalcCopied: "Скопировано!",
      quickCalcCopy: "Копировать",
      quickCalcDeg: "DEG",
      quickCalcError: "Некорректное выражение",
      quickCalcHint: "Например: 15% * 240, 2^10 или sqrt(144)",
      quickCalcHistory: "Недавние",
      quickCalcOpen: "Быстрый калькулятор",
      quickCalcRad: "RAD",
      quickCalcTitle: "Быстрый калькулятор",
      reportBreakdownHeading: "Разбивка",
      reportDownloaded: "Отчёт PNG загружен",
      reportExportFailed: "Не удалось создать отчёт",
      reportExporting: "Создание отчёта...",
      reportFormulaHeading: "Формула",
      reportGeneratedOn: "Дата создания",
      reportInputsHeading: "Исходные данные",
      reportMoreRows: (shown, total) => `Показано ${shown} из ${total} строк`,
      reportResultsHeading: "Результаты",
      reportTableHeading: "График расчётов",
      scenarioA: "Сценарий A",
      scenarioB: "Сценарий B",
      scenarioDiff: "Разница",
      shareCopiedToast: "Ссылка скопирована!",
      shareUnified: "Поделиться",
    };
  }

  return {
    closeCompare: "Close Compare",
    compareDownloaded: "Comparison PNG downloaded",
    compareExportFailed: "Failed to export comparison",
    compareExporting: "Exporting comparison...",
    compareFooterTagline: "Generated locally with Functivo",
    compareScenario: "Compare Scenarios",
    downloadComparePng: "Download Comparison PNG",
    downloadReport: "Download Report PNG",
    instantCalcCopied: "Copied!",
    instantCalcCopy: "Copy result",
    instantCalcLabel: "Instant Calculator",
    quickCalcClear: "Clear",
    quickCalcClose: "Close",
    quickCalcCopied: "Copied!",
    quickCalcCopy: "Copy",
    quickCalcDeg: "DEG",
    quickCalcError: "Invalid expression",
    quickCalcHint: "Try 15% * 240, 2^10, or sqrt(144)",
    quickCalcHistory: "Recent",
    quickCalcOpen: "Quick Calculator",
    quickCalcRad: "RAD",
    quickCalcTitle: "Quick Calculator",
    reportBreakdownHeading: "Breakdown",
    reportDownloaded: "Report PNG downloaded",
    reportExportFailed: "Failed to export report",
    reportExporting: "Generating report...",
    reportFormulaHeading: "Formula",
    reportGeneratedOn: "Generated on",
    reportInputsHeading: "Inputs",
    reportMoreRows: (shown, total) => `Showing ${shown} of ${total} rows`,
    reportResultsHeading: "Results",
    reportTableHeading: "Schedule",
    scenarioA: "Scenario A",
    scenarioB: "Scenario B",
    scenarioDiff: "Difference",
    shareCopiedToast: "Link copied!",
    shareUnified: "Share",
  };
}
