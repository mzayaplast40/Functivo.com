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

  if (locale === "it") {
    return {
      methodologyHeading: "Metodologia e standard",
      methodologyBadge: "Deterministico · Lato client",
      methodologyBasisTitle: "Base della formula",
      methodologyNoteLabel: "Nota di verifica",
      methodologyRefsTitle: "Standard e riferimenti",
      methodologyClientSideNote: "Tutti i calcoli vengono eseguiti localmente nel browser per rapidità e privacy.",
      searchEmptyPrompt: "Inizia a digitare per cercare calcolatrici, enigmi e giochi.",
      searchHistoryLabel: "Ricerche recenti",
      searchHistoryClear: "Cancella",
      searchNoResults: "Nessun risultato trovato.",
      embedModalTitle: "Incorpora calcolatrice",
      embedModalSubtitle: "Personalizza tema, colore principale e altezza, poi copia il codice iframe.",
      embedClose: "Chiudi",
      embedThemeLabel: "Tema",
      embedThemeAuto: "Automatico",
      embedThemeLight: "Chiaro",
      embedThemeDark: "Scuro",
      embedAccentLabel: "Colore principale",
      embedHeightLabel: "Altezza",
      embedShowDescLabel: "Mostra descrizione",
      embedCodeLabel: "Codice di incorporamento",
      embedCopyBtn: "Copia codice",
      embedCopiedToast: "Codice di incorporamento copiato!",
      embedPreviewLabel: "Anteprima in tempo reale",
    };
  }

  if (locale === "bn") {
    return {
      methodologyHeading: "পদ্ধতি ও মানদণ্ড",
      methodologyBadge: "নির্ভুল · ব্রাউজার-ভিত্তিক",
      methodologyBasisTitle: "সূত্রের ভিত্তি",
      methodologyNoteLabel: "যাচাইকরণ নোট",
      methodologyRefsTitle: "মানদণ্ড ও তথ্যসূত্র",
      methodologyClientSideNote: "দ্রুততা ও গোপনীয়তার জন্য সকল হিসাব আপনার ব্রাউজারে স্থানীয়ভাবে সম্পন্ন হয়।",
      searchEmptyPrompt: "ক্যালকুলেটর, ধাঁধা এবং গেমস খুঁজতে টাইপ করা শুরু করুন।",
      searchHistoryLabel: "সাম্প্রতিক অনুসন্ধান",
      searchHistoryClear: "মুছে ফেলুন",
      searchNoResults: "কোনো মিল পাওয়া যায়নি।",
      embedModalTitle: "ক্যালকুলেটর এম্বেড করুন",
      embedModalSubtitle: "থিম, রঙ এবং উচ্চতা কাস্টমাইজ করে iframe কোডটি কপি করুন।",
      embedClose: "বন্ধ করুন",
      embedThemeLabel: "থিম",
      embedThemeAuto: "স্বয়ংক্রিয়",
      embedThemeLight: "হালকা",
      embedThemeDark: "গাঢ়",
      embedAccentLabel: "প্রধান রঙ",
      embedHeightLabel: "উচ্চতা",
      embedShowDescLabel: "বিবরণ দেখান",
      embedCodeLabel: "এম্বেড কোড",
      embedCopyBtn: "কোড কপি করুন",
      embedCopiedToast: "এম্বেড কোড কপি হয়েছে!",
      embedPreviewLabel: "তাৎক্ষণিক প্রিভিউ",
    };
  }

  if (locale === "id") {
    return {
      methodologyHeading: "Metodologi & Standar",
      methodologyBadge: "Deterministik · Sisi Klien",
      methodologyBasisTitle: "Dasar Rumus",
      methodologyNoteLabel: "Catatan Verifikasi",
      methodologyRefsTitle: "Standar & Referensi",
      methodologyClientSideNote: "Semua perhitungan dijalankan secara lokal di peramban Anda untuk kecepatan dan privasi.",
      searchEmptyPrompt: "Mulai mengetik untuk mencari kalkulator, teka-teki, dan permainan.",
      searchHistoryLabel: "Pencarian Terbaru",
      searchHistoryClear: "Hapus",
      searchNoResults: "Tidak ada hasil yang cocok.",
      embedModalTitle: "Sematkan Kalkulator",
      embedModalSubtitle: "Sesuaikan tema, warna aksen, dan tinggi, lalu salin cuplikan iframe.",
      embedClose: "Tutup",
      embedThemeLabel: "Tema",
      embedThemeAuto: "Otomatis",
      embedThemeLight: "Terang",
      embedThemeDark: "Gelap",
      embedAccentLabel: "Warna Aksen",
      embedHeightLabel: "Tinggi",
      embedShowDescLabel: "Tampilkan deskripsi",
      embedCodeLabel: "Kode Semat",
      embedCopyBtn: "Salin Kode",
      embedCopiedToast: "Kode semat disalin!",
      embedPreviewLabel: "Pratinjau Langsung",
    };
  }

  if (locale === "ur") {
    return {
      methodologyHeading: "طریقہ کار اور معیارات",
      methodologyBadge: "درست · براؤزر پر مبنی",
      methodologyBasisTitle: "فارمولے کی بنیاد",
      methodologyNoteLabel: "تصدیقی نوٹ",
      methodologyRefsTitle: "معیارات اور حوالہ جات",
      methodologyClientSideNote: "تیزی اور رازداری کے لیے تمام حسابات آپ کے براؤزر میں مقامی طور پر انجام پاتے ہیں۔",
      searchEmptyPrompt: "کیلکولیٹر، پہیلیاں اور گیمز تلاش کرنے کے لیے لکھنا شروع کریں۔",
      searchHistoryLabel: "حالیہ تلاشیں",
      searchHistoryClear: "صاف کریں",
      searchNoResults: "کوئی مماثل نتیجہ نہیں ملا۔",
      embedModalTitle: "کیلکولیٹر ایمبیڈ کریں",
      embedModalSubtitle: "تھیم، رنگ اور اونچائی اپنی مرضی کے مطابق ترتیب دیں، پھر iframe کوڈ کاپی کریں۔",
      embedClose: "بند کریں",
      embedThemeLabel: "تھیم",
      embedThemeAuto: "خودکار",
      embedThemeLight: "ہلکا",
      embedThemeDark: "گہرا",
      embedAccentLabel: "نمایاں رنگ",
      embedHeightLabel: "اونچائی",
      embedShowDescLabel: "تفصیل دکھائیں",
      embedCodeLabel: "ایمبیڈ کوڈ",
      embedCopyBtn: "کوڈ کاپی کریں",
      embedCopiedToast: "ایمبیڈ کوڈ کاپی ہو گیا!",
      embedPreviewLabel: "لائیو پیش نظارہ",
    };
  }

  if (locale === "ru") {
    return {
      methodologyHeading: "Методология и стандарты",
      methodologyBadge: "Точно · В браузере",
      methodologyBasisTitle: "Основа формулы",
      methodologyNoteLabel: "Примечание о проверке",
      methodologyRefsTitle: "Стандарты и источники",
      methodologyClientSideNote: "Все расчёты выполняются локально в вашем браузере для максимальной скорости и приватности.",
      searchEmptyPrompt: "Начните ввод для поиска калькуляторов, задач и игр.",
      searchHistoryLabel: "Недавние запросы",
      searchHistoryClear: "Очистить",
      searchNoResults: "Совпадений не найдено.",
      embedModalTitle: "Встроить калькулятор",
      embedModalSubtitle: "Настройте тему, цвет акцента и высоту, затем скопируйте код iframe.",
      embedClose: "Закрыть",
      embedThemeLabel: "Тема",
      embedThemeAuto: "Авто",
      embedThemeLight: "Светлая",
      embedThemeDark: "Тёмная",
      embedAccentLabel: "Акцентный цвет",
      embedHeightLabel: "Высота",
      embedShowDescLabel: "Показывать описание",
      embedCodeLabel: "Код встраивания",
      embedCopyBtn: "Копировать код",
      embedCopiedToast: "Код встраивания скопирован!",
      embedPreviewLabel: "Предпросмотр",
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
