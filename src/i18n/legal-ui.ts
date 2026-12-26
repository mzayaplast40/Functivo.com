import type { LocaleCode } from "@/i18n/translations";

export interface LegalSection {
  heading: string;
  body: string;
}

export interface LegalUiCopy {
  about: {
    sections: LegalSection[];
    contactEmailLabel: string;
    contactEmail: string;
  };
  privacy: {
    sections: LegalSection[];
    storageLabel: string;
    storageKeys: string[];
    adsOptOutLabel: string;
    adsPolicyLabel: string;
    lastUpdatedLabel: string;
  };
  terms: {
    sections: LegalSection[];
    lastUpdatedLabel: string;
  };
}

export function getLegalUiCopy(locale: LocaleCode): LegalUiCopy {
  if (locale === "ar") {
    return {
      about: {
        sections: [
          {
            heading: "عن Functivo",
            body: "تجمع منصة Functivo مئات الحاسبات المتخصصة والألغاز المنطقية وألعاب الرياضيات التفاعلية في واجهة واحدة سريعة وخاصة تدعم 14 لغة.",
          },
          {
            heading: "الخصوصية والأداء",
            body: "تعمل جميع المعادلات الحسابية والألعاب مباشرة داخل متصفحك دون إرسال مدخلاتك الشخصية إلى خوادم خارجية.",
          },
        ],
        contactEmailLabel: "للتواصل والاستفسارات",
        contactEmail: "hello@functivo.app",
      },
      privacy: {
        sections: [
          {
            heading: "المعالجة المحلية",
            body: "لا يتطلب Functivo إنشاء حساب، وتُحفظ تفضيلاتك ونتائجك المحفوظة محلياً في المتصفح فقط.",
          },
          {
            heading: "العملات وأسعار الصرف",
            body: "عند استخدام حاسبات العملات قد يتم جلب أسعار صرف مرجعية عامة دون إرسال أي بيانات تعريف شخصية.",
          },
        ],
        storageLabel: "مفاتيح التخزين المحلي المستخدمة",
        storageKeys: [
          "fx-theme",
          "fx-preferred-currency",
          "fx-saved-snapshots",
          "fx-favorites",
          "fx-puzzle-progress",
        ],
        adsOptOutLabel: "إعدادات إعلانات Google",
        adsPolicyLabel: "سياسة الإعلانات",
        lastUpdatedLabel: "آخر تحديث: 2026",
      },
      terms: {
        sections: [
          {
            heading: "الاستخدام الإرشادي",
            body: "تُقدَّم نتائج الحاسبات لأغراض معلوماتية وتعليمية فقط ولا تُعد استشارة طبية أو مالية أو قانونية.",
          },
          {
            heading: "دقة النتائج",
            body: "نبذل قصارى جهدنا للتحقق من المعادلات وفق المعايير العالمية، لكن يُنصح بمراجعة المختصين قبل القرارات الحاسمة.",
          },
        ],
        lastUpdatedLabel: "آخر تحديث: 2026",
      },
    };
  }

  if (locale === "it") {
    return {
      about: {
        sections: [
          {
            heading: "Chi è Functivo",
            body: "Functivo riunisce centinaia di calcolatrici di precisione, enigmi logici classici e giochi matematici interattivi in un unico spazio veloce e privato disponibile in 14 lingue.",
          },
          {
            heading: "Architettura orientata alla privacy",
            body: "Tutte le formule, i confronti salvati, i preferiti e i giochi vengono eseguiti direttamente nel tuo browser senza inviare dati personali a server esterni.",
          },
        ],
        contactEmailLabel: "Contatti",
        contactEmail: "hello@functivo.app",
      },
      privacy: {
        sections: [
          {
            heading: "Elaborazione locale nel browser",
            body: "Functivo non richiede alcun account. Tema, valuta preferita, istantanee salvate, preferiti e progressi di gioco vengono memorizzati localmente nel tuo browser.",
          },
          {
            heading: "Consultazione dei tassi di cambio",
            body: "Le calcolatrici valutarie possono recuperare tassi di cambio di riferimento pubblici tramite la nostra API senza trasmettere informazioni personali identificabili.",
          },
        ],
        storageLabel: "Chiavi localStorage utilizzate da Functivo",
        storageKeys: [
          "fx-theme",
          "fx-preferred-currency",
          "fx-saved-snapshots",
          "fx-favorites",
          "fx-puzzle-progress",
        ],
        adsOptOutLabel: "Impostazioni annunci Google",
        adsPolicyLabel: "Norme sugli annunci Google",
        lastUpdatedLabel: "Ultimo aggiornamento: 2026",
      },
      terms: {
        sections: [
          {
            heading: "Solo a scopo informativo",
            body: "Tutti i risultati delle calcolatrici sono forniti esclusivamente a scopo informativo ed educativo e non costituiscono consulenza finanziaria, medica, fiscale o legale.",
          },
          {
            heading: "Precisione e verifica",
            body: "Sebbene le formule seguano standard riconosciuti, verifica sempre i valori critici con professionisti qualificati prima di prendere decisioni importanti.",
          },
        ],
        lastUpdatedLabel: "Ultimo aggiornamento: 2026",
      },
    };
  }

  return {
    about: {
      sections: [
        {
          heading: "About Functivo",
          body: "Functivo brings together hundreds of precision calculators, classic logic puzzles, and interactive math games in one fast, private workspace across 14 languages.",
        },
        {
          heading: "Privacy-First Architecture",
          body: "All calculator formulas, saved comparisons, favorites, and games run directly in your browser without sending personal inputs to external servers.",
        },
      ],
      contactEmailLabel: "Contact",
      contactEmail: "hello@functivo.app",
    },
    privacy: {
      sections: [
        {
          heading: "Local Browser Processing",
          body: "Functivo requires no account. Your theme, preferred currency, saved snapshots, favorites, and game progress are stored locally in your browser.",
        },
        {
          heading: "Exchange Rate Lookups",
          body: "Currency calculators may fetch public reference exchange rates via our API route without transmitting personally identifiable information.",
        },
      ],
      storageLabel: "LocalStorage keys used by Functivo",
      storageKeys: [
        "fx-theme",
        "fx-preferred-currency",
        "fx-saved-snapshots",
        "fx-favorites",
        "fx-puzzle-progress",
      ],
      adsOptOutLabel: "Google Ad Settings",
      adsPolicyLabel: "Google Ads Policy",
      lastUpdatedLabel: "Last updated: 2026",
    },
    terms: {
      sections: [
        {
          heading: "Informational Use Only",
          body: "All calculator outputs are provided for informational and educational purposes and do not constitute financial, medical, tax, or legal advice.",
        },
        {
          heading: "Accuracy & Verification",
          body: "While formulas follow recognized standards, always verify important numbers with qualified professionals before making critical decisions.",
        },
      ],
      lastUpdatedLabel: "Last updated: 2026",
    },
  };
}
