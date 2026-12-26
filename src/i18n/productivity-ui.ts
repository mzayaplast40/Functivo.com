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
