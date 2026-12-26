import type { LocaleCode } from "@/i18n/translations";

export interface Phase3UiStrings {
  methodologyHeading: string;
  methodologyBadge: string;
  methodologyBasisTitle: string;
  methodologyNoteLabel: string;
  methodologyRefsTitle: string;
  methodologyClientSideNote: string;
  searchEmptyPrompt: string;
  searchHistoryLabel: string;
  searchHistoryClear: string;
  searchNoResults: string;
  embedModalTitle: string;
  embedModalSubtitle: string;
  embedClose: string;
  embedThemeLabel: string;
  embedThemeAuto: string;
  embedThemeLight: string;
  embedThemeDark: string;
  embedAccentLabel: string;
  embedHeightLabel: string;
  embedShowDescLabel: string;
  embedCodeLabel: string;
  embedCopyBtn: string;
  embedCopiedToast: string;
  embedPreviewLabel: string;
}

export function getPhase3UiStrings(locale: LocaleCode): Phase3UiStrings {
  if (locale === "ar") {
    return {
      methodologyHeading: "المنهجية والمراجع المعتمدة",
      methodologyBadge: "محسوب محلياً بدقة عالية",
      methodologyBasisTitle: "أساس المعادلة",
      methodologyNoteLabel: "ملاحظة تحقق",
      methodologyRefsTitle: "المعايير والمراجع",
      methodologyClientSideNote: "تُنفَّذ الحسابات بالكامل داخل متصفحك لضمان السرعة والخصوصية.",
      searchEmptyPrompt: "ابدأ بالكتابة للبحث في الحاسبات والألغاز والألعاب.",
      searchHistoryLabel: "عمليات البحث الأخيرة",
      searchHistoryClear: "مسح",
      searchNoResults: "لا توجد نتائج مطابقة.",
      embedModalTitle: "تضمين الحاسبة",
      embedModalSubtitle: "خصّص مظهر الأداة وانسخ كود iframe لموقعك.",
      embedClose: "إغلاق",
      embedThemeLabel: "المظهر",
      embedThemeAuto: "تلقائي",
      embedThemeLight: "فاتح",
      embedThemeDark: "داكن",
      embedAccentLabel: "اللون الأساسي",
      embedHeightLabel: "الارتفاع",
      embedShowDescLabel: "إظهار الوصف",
      embedCodeLabel: "كود التضمين",
      embedCopyBtn: "نسخ الكود",
      embedCopiedToast: "تم نسخ كود التضمين",
      embedPreviewLabel: "معاينة مباشرة",
    };
  }

  return {
    methodologyHeading: "Methodology & Standards",
    methodologyBadge: "Deterministic · Client-Side",
    methodologyBasisTitle: "Formula Basis",
    methodologyNoteLabel: "Verification Note",
    methodologyRefsTitle: "Standards & References",
    methodologyClientSideNote: "All calculations execute locally in your browser for speed and privacy.",
    searchEmptyPrompt: "Start typing to search calculators, puzzles, and games.",
    searchHistoryLabel: "Recent Searches",
    searchHistoryClear: "Clear",
    searchNoResults: "No matching results found.",
    embedModalTitle: "Embed Calculator",
    embedModalSubtitle: "Customize theme, accent color, and height, then copy the iframe snippet.",
    embedClose: "Close",
    embedThemeLabel: "Theme",
    embedThemeAuto: "Auto",
    embedThemeLight: "Light",
    embedThemeDark: "Dark",
    embedAccentLabel: "Accent Color",
    embedHeightLabel: "Height",
    embedShowDescLabel: "Show description",
    embedCodeLabel: "Embed Code",
    embedCopyBtn: "Copy Code",
    embedCopiedToast: "Embed code copied!",
    embedPreviewLabel: "Live Preview",
  };
}
