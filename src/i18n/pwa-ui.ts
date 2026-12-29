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
  if (locale === "bn") {
    return {
      installApp: "অ্যাপ ইনস্টল করুন",
      iosTitle: "iOS-এ ইনস্টল করুন",
      iosStep1: "Safari-তে Share বাটনে ট্যাপ করুন।",
      iosStep2: "Add to Home Screen নির্বাচন করুন।",
      close: "বন্ধ করুন",
      offlineBanner: "অফলাইন মোড — ক্যালকুলেটরগুলো স্থানীয়ভাবে চলছে",
      openOnFunctivo: "Functivo-তে খুলুন",
    };
  }
  if (locale === "id") {
    return {
      installApp: "Pasang Aplikasi",
      iosTitle: "Pasang di iOS",
      iosStep1: "Ketuk tombol Bagikan di Safari.",
      iosStep2: "Pilih Tambah ke Layar Utama.",
      close: "Tutup",
      offlineBanner: "Mode luring — kalkulator berjalan secara lokal",
      openOnFunctivo: "Buka di Functivo",
    };
  }
  if (locale === "ur") {
    return {
      installApp: "ایپ انسٹال کریں",
      iosTitle: "iOS پر انسٹال کریں",
      iosStep1: "Safari میں شیئر بٹن پر ٹیپ کریں۔",
      iosStep2: "ہوم اسکرین میں شامل کریں (Add to Home Screen) منتخب کریں۔",
      close: "بند کریں",
      offlineBanner: "آف لائن موڈ — کیلکولیٹر مقامی طور پر کام کر رہے ہیں",
      openOnFunctivo: "Functivo پر کھولیں",
    };
  }
  if (locale === "ru") {
    return {
      installApp: "Установить приложение",
      iosTitle: "Установка на iOS",
      iosStep1: "Нажмите кнопку «Поделиться» в Safari.",
      iosStep2: "Выберите «На экран «Домой»».",
      close: "Закрыть",
      offlineBanner: "Офлайн-режим — калькуляторы работают локально",
      openOnFunctivo: "Открыть на Functivo",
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
