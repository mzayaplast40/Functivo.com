import type { LocaleCode } from "@/i18n/translations";

export const FX_CURRENCY_STORAGE_KEY = "fx-preferred-currency";
export const FX_CURRENCY_EVENT = "fx-currency-changed";

export interface WorldLanguageCurrency {
  id: string;
  languageNative: string;
  languageEn: string;
  countryEn: string;
  currencyCode: string;
  currencyName: string;
  siteLocaleCode?: LocaleCode;
  isPrimarySiteLocale?: boolean;
}

export const WORLD_LANGUAGE_CURRENCIES: WorldLanguageCurrency[] = [
  { id: "en-US", languageNative: "English", languageEn: "English", countryEn: "United States", currencyCode: "USD", currencyName: "US Dollar", siteLocaleCode: "en", isPrimarySiteLocale: true },
  { id: "ar-SA", languageNative: "العربية", languageEn: "Arabic", countryEn: "Saudi Arabia", currencyCode: "SAR", currencyName: "Saudi Riyal", siteLocaleCode: "ar", isPrimarySiteLocale: true },
  { id: "es-ES", languageNative: "Español", languageEn: "Spanish", countryEn: "Spain", currencyCode: "EUR", currencyName: "Euro", siteLocaleCode: "es", isPrimarySiteLocale: true },
  { id: "fr-FR", languageNative: "Français", languageEn: "French", countryEn: "France", currencyCode: "EUR", currencyName: "Euro", siteLocaleCode: "fr", isPrimarySiteLocale: true },
  { id: "de-DE", languageNative: "Deutsch", languageEn: "German", countryEn: "Germany", currencyCode: "EUR", currencyName: "Euro", siteLocaleCode: "de", isPrimarySiteLocale: true },
  { id: "pt-BR", languageNative: "Português (BR)", languageEn: "Portuguese (Brazil)", countryEn: "Brazil", currencyCode: "BRL", currencyName: "Brazilian Real", siteLocaleCode: "pt", isPrimarySiteLocale: true },
  { id: "pt-PT", languageNative: "Português (PT)", languageEn: "Portuguese (Portugal)", countryEn: "Portugal", currencyCode: "EUR", currencyName: "Euro", siteLocaleCode: "pt-pt", isPrimarySiteLocale: true },
  { id: "tr-TR", languageNative: "Türkçe", languageEn: "Turkish", countryEn: "Turkey", currencyCode: "TRY", currencyName: "Turkish Lira", siteLocaleCode: "tr", isPrimarySiteLocale: true },
  { id: "zh-CN", languageNative: "中文", languageEn: "Chinese", countryEn: "China", currencyCode: "CNY", currencyName: "Chinese Yuan", siteLocaleCode: "zh", isPrimarySiteLocale: true },
  { id: "ru-RU", languageNative: "Русский", languageEn: "Russian", countryEn: "Russia", currencyCode: "RUB", currencyName: "Russian Ruble", siteLocaleCode: "ru", isPrimarySiteLocale: true },
  { id: "hi-IN", languageNative: "हिन्दी", languageEn: "Hindi", countryEn: "India", currencyCode: "INR", currencyName: "Indian Rupee", siteLocaleCode: "hi", isPrimarySiteLocale: true },
  { id: "ja-JP", languageNative: "日本語", languageEn: "Japanese", countryEn: "Japan", currencyCode: "JPY", currencyName: "Japanese Yen", siteLocaleCode: "ja", isPrimarySiteLocale: true },
  { id: "ko-KR", languageNative: "한국어", languageEn: "Korean", countryEn: "South Korea", currencyCode: "KRW", currencyName: "South Korean Won", siteLocaleCode: "ko", isPrimarySiteLocale: true },
  { id: "it-IT", languageNative: "Italiano", languageEn: "Italian", countryEn: "Italy", currencyCode: "EUR", currencyName: "Euro", siteLocaleCode: "it", isPrimarySiteLocale: true },
  { id: "bn-BD", languageNative: "বাংলা", languageEn: "Bengali", countryEn: "Bangladesh", currencyCode: "BDT", currencyName: "Bangladeshi Taka", siteLocaleCode: "bn", isPrimarySiteLocale: true },
  { id: "id-ID", languageNative: "Bahasa Indonesia", languageEn: "Indonesian", countryEn: "Indonesia", currencyCode: "IDR", currencyName: "Indonesian Rupiah", siteLocaleCode: "id", isPrimarySiteLocale: true },
  { id: "en-GB", languageNative: "English (UK)", languageEn: "English", countryEn: "United Kingdom", currencyCode: "GBP", currencyName: "British Pound" },
  { id: "en-CA", languageNative: "English (CA)", languageEn: "English", countryEn: "Canada", currencyCode: "CAD", currencyName: "Canadian Dollar" },
  { id: "en-AU", languageNative: "English (AU)", languageEn: "English", countryEn: "Australia", currencyCode: "AUD", currencyName: "Australian Dollar" },
  { id: "ar-AE", languageNative: "العربية (الإمارات)", languageEn: "Arabic", countryEn: "United Arab Emirates", currencyCode: "AED", currencyName: "UAE Dirham" },
  { id: "ar-EG", languageNative: "العربية (مصر)", languageEn: "Arabic", countryEn: "Egypt", currencyCode: "EGP", currencyName: "Egyptian Pound" },
  { id: "ar-KW", languageNative: "العربية (الكويت)", languageEn: "Arabic", countryEn: "Kuwait", currencyCode: "KWD", currencyName: "Kuwaiti Dinar" },
  { id: "ar-QA", languageNative: "العربية (قطر)", languageEn: "Arabic", countryEn: "Qatar", currencyCode: "QAR", currencyName: "Qatari Riyal" },
  { id: "de-CH", languageNative: "Deutsch (CH)", languageEn: "German", countryEn: "Switzerland", currencyCode: "CHF", currencyName: "Swiss Franc" },
  { id: "es-MX", languageNative: "Español (MX)", languageEn: "Spanish", countryEn: "Mexico", currencyCode: "MXN", currencyName: "Mexican Peso" },
  { id: "en-SG", languageNative: "English (SG)", languageEn: "English", countryEn: "Singapore", currencyCode: "SGD", currencyName: "Singapore Dollar" },
  { id: "zh-HK", languageNative: "繁體中文 (HK)", languageEn: "Chinese", countryEn: "Hong Kong", currencyCode: "HKD", currencyName: "Hong Kong Dollar" },
];
