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

const PWA_UI_BY_LOCALE: Record<LocaleCode, PwaUiStrings> = {
  en: {
    installApp: "Install App",
    iosTitle: "Install Functivo on iPhone / iPad",
    iosStep1: "Tap the Share button in your browser toolbar.",
    iosStep2: "Scroll down and choose Add to Home Screen.",
    close: "Close",
    offlineBanner: "Offline mode — cached tools remain available.",
    openOnFunctivo: "Open full calculator on Functivo",
  },
  ar: {
    installApp: "تثبيت التطبيق",
    iosTitle: "تثبيت Functivo على الآيفون والآيباد",
    iosStep1: "اضغط على زر المشاركة في شريط المتصفح.",
    iosStep2: "مرّر للأسفل واختر «إضافة إلى الشاشة الرئيسية».",
    close: "إغلاق",
    offlineBanner: "وضع عدم الاتصال — الأدوات المحفوظة متاحة للاستخدام.",
    openOnFunctivo: "فتح الحاسبة الكاملة على Functivo",
  },
  es: {
    installApp: "Instalar app",
    iosTitle: "Instalar Functivo en iPhone / iPad",
    iosStep1: "Pulsa el botón Compartir en la barra del navegador.",
    iosStep2: "Desplázate y elige Añadir a pantalla de inicio.",
    close: "Cerrar",
    offlineBanner: "Modo sin conexión: las herramientas guardadas siguen disponibles.",
    openOnFunctivo: "Abrir calculadora completa en Functivo",
  },
  fr: {
    installApp: "Installer l’app",
    iosTitle: "Installer Functivo sur iPhone / iPad",
    iosStep1: "Appuyez sur le bouton Partager de votre navigateur.",
    iosStep2: "Faites défiler et choisissez Sur l’écran d’accueil.",
    close: "Fermer",
    offlineBanner: "Mode hors ligne — les outils en cache restent disponibles.",
    openOnFunctivo: "Ouvrir le calculateur complet sur Functivo",
  },
  de: {
    installApp: "App installieren",
    iosTitle: "Functivo auf iPhone / iPad installieren",
    iosStep1: "Tippen Sie in der Browserleiste auf Teilen.",
    iosStep2: "Scrollen Sie nach unten und wählen Sie Zum Home-Bildschirm.",
    close: "Schließen",
    offlineBanner: "Offline-Modus — gespeicherte Tools bleiben verfügbar.",
    openOnFunctivo: "Vollständigen Rechner auf Functivo öffnen",
  },
  pt: {
    installApp: "Instalar app",
    iosTitle: "Instalar o Functivo no iPhone / iPad",
    iosStep1: "Toque no botão Compartilhar na barra do navegador.",
    iosStep2: "Role para baixo e toque em Adicionar à Tela de Início.",
    close: "Fechar",
    offlineBanner: "Modo offline — as ferramentas em cache continuam disponíveis.",
    openOnFunctivo: "Abrir calculadora completa no Functivo",
  },
  "pt-pt": {
    installApp: "Instalar app",
    iosTitle: "Instalar o Functivo no iPhone / iPad",
    iosStep1: "Toque no botão Partilhar na barra do navegador.",
    iosStep2: "Desloque-se para baixo e escolha Adicionar ao ecrã principal.",
    close: "Fechar",
    offlineBanner: "Modo offline — as ferramentas em cache continuam disponíveis.",
    openOnFunctivo: "Abrir calculadora completa no Functivo",
  },
  tr: {
    installApp: "Uygulamayı Yükle",
    iosTitle: "Functivo’yu iPhone / iPad’e Yükleyin",
    iosStep1: "Tarayıcı araç çubuğundaki Paylaş düğmesine dokunun.",
    iosStep2: "Aşağı kaydırıp Ana Ekrana Ekle’yi seçin.",
    close: "Kapat",
    offlineBanner: "Çevrimdışı mod — önbelleğe alınan araçlar kullanılabilir.",
    openOnFunctivo: "Tam hesaplayıcıyı Functivo’da aç",
  },
  zh: {
    installApp: "安装应用",
    iosTitle: "在 iPhone / iPad 上安装 Functivo",
    iosStep1: "点击浏览器工具栏中的“分享”按钮。",
    iosStep2: "向下滑动并选择“添加到主屏幕”。",
    close: "关闭",
    offlineBanner: "离线模式 — 已缓存的计算器仍可使用。",
    openOnFunctivo: "在 Functivo 打开完整计算器",
  },
  ru: {
    installApp: "Установить",
    iosTitle: "Установить Functivo на iPhone / iPad",
    iosStep1: "Нажмите кнопку «Поделиться» в панели браузера.",
    iosStep2: "Прокрутите вниз и выберите «На экран “Домой”».",
    close: "Закрыть",
    offlineBanner: "Офлайн-режим — сохранённые инструменты доступны.",
    openOnFunctivo: "Открыть полный калькулятор на Functivo",
  },
  hi: {
    installApp: "ऐप इंस्टॉल करें",
    iosTitle: "iPhone / iPad पर Functivo इंस्टॉल करें",
    iosStep1: "ब्राउज़र टूलबार में शेयर बटन पर टैप करें।",
    iosStep2: "नीचे स्क्रॉल करें और होम स्क्रीन पर जोड़ें चुनें।",
    close: "बंद करें",
    offlineBanner: "ऑफ़लाइन मोड — कैश किए गए टूल उपलब्ध हैं।",
    openOnFunctivo: "Functivo पर पूरा कैलकुलेटर खोलें",
  },
  ja: {
    installApp: "アプリをインストール",
    iosTitle: "iPhone / iPad に Functivo をインストール",
    iosStep1: "ブラウザの共有ボタンをタップします。",
    iosStep2: "下にスクロールして「ホーム画面に追加」を選択します。",
    close: "閉じる",
    offlineBanner: "オフラインモード — キャッシュ済みのツールを利用できます。",
    openOnFunctivo: "Functivo で完全版を開く",
  },
};

export function getPwaUiStrings(locale: LocaleCode): PwaUiStrings {
  return PWA_UI_BY_LOCALE[locale] || PWA_UI_BY_LOCALE.en;
}
