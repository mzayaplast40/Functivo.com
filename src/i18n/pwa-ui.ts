import type { LocaleCode } from "@/i18n/translations";

export interface PwaUiStrings {
  installApp: string;
  iosTitle: string;
  iosStep1: string;
  iosStep2: string;
  close: string;
  offlineBanner: string;
  openOnFunctivo: string;
}

export function getPwaUiStrings(locale: LocaleCode): PwaUiStrings {
  if (locale === "ar") {
    return {
      installApp: "تثبيت التطبيق",
      iosTitle: "تثبيت على iOS",
      iosStep1: "اضغط على زر المشاركة في Safari.",
      iosStep2: "اختر إضافة إلى الشاشة الرئيسية.",
      close: "إغلاق",
      offlineBanner: "أنت غير متصل — الحاسبات تعمل محلياً",
      openOnFunctivo: "فتح في Functivo",
    };
  }
  if (locale === "it") {
    return {
      installApp: "Installa app",
      iosTitle: "Installa su iOS",
      iosStep1: "Tocca il pulsante Condividi in Safari.",
      iosStep2: "Scegli Aggiungi alla schermata Home.",
      close: "Chiudi",
      offlineBanner: "Modalità offline — le calcolatrici funzionano in locale",
      openOnFunctivo: "Apri su Functivo",
    };
  }
  return {
    installApp: "Install App",
    iosTitle: "Install on iOS",
    iosStep1: "Tap the Share button in Safari.",
    iosStep2: "Choose Add to Home Screen.",
    close: "Close",
    offlineBanner: "Offline mode — calculators run locally",
    openOnFunctivo: "Open on Functivo",
  };
}
