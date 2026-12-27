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
            body: "تجمع منصة Functivo مئات الحاسبات المتخصصة والألغاز المنطقية وألعاب الرياضيات التفاعلية في واجهة واحدة سريعة وخاصة تدعم 15 لغة.",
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
            body: "Functivo riunisce centinaia di calcolatrici di precisione, enigmi logici classici e giochi matematici interattivi in un unico spazio veloce e privato disponibile in 15 lingue.",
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

  if (locale === "bn") {
    return {
      about: {
        sections: [
          {
            heading: "Functivo সম্পর্কে",
            body: "Functivo শত শত নির্ভুল ক্যালকুলেটর, ক্লাসিক যুক্তির ধাঁধা এবং ইন্টারঅ্যাক্টিভ গণিত গেমসকে ১৫টি ভাষায় একটি দ্রুত ও ব্যক্তিগত প্ল্যাটফর্মে একত্রিত করেছে।",
          },
          {
            heading: "গোপনীয়তা-প্রধান স্থাপত্য",
            body: "সকল সূত্র, সংরক্ষিত তুলনা, প্রিয় তালিকা এবং গেমস কোনো ব্যক্তিগত তথ্য বাইরের সার্ভারে না পাঠিয়ে সরাসরি আপনার ব্রাউজারে চলে।",
          },
        ],
        contactEmailLabel: "যোগাযোগ",
        contactEmail: "hello@functivo.app",
      },
      privacy: {
        sections: [
          {
            heading: "ব্রাউজারে স্থানীয় প্রক্রিয়াকরণ",
            body: "Functivo ব্যবহারের জন্য কোনো অ্যাকাউন্টের প্রয়োজন নেই। আপনার থিম, পছন্দের মুদ্রা, সংরক্ষিত স্ন্যাপশট, প্রিয় তালিকা ও গেমের অগ্রগতি কেবল আপনার ব্রাউজারে সংরক্ষিত থাকে।",
          },
          {
            heading: "বিনিময় হার অনুসন্ধান",
            body: "মুদ্রা ক্যালকুলেটরগুলো কোনো ব্যক্তিগত শনাক্তযোগ্য তথ্য না পাঠিয়েই সর্বজনীন রেফারেন্স বিনিময় হার সংগ্রহ করতে পারে।",
          },
        ],
        storageLabel: "Functivo ব্যবহৃত localStorage কী-সমূহ",
        storageKeys: [
          "fx-theme",
          "fx-preferred-currency",
          "fx-saved-snapshots",
          "fx-favorites",
          "fx-puzzle-progress",
        ],
        adsOptOutLabel: "Google বিজ্ঞাপন সেটিংস",
        adsPolicyLabel: "Google বিজ্ঞাপন নীতি",
        lastUpdatedLabel: "সর্বশেষ হালনাগাদ: ২০২৬",
      },
      terms: {
        sections: [
          {
            heading: "কেবল তথ্যমূলক ব্যবহারের জন্য",
            body: "সকল ক্যালকুলেটর ফলাফল কেবল তথ্যমূলক ও শিক্ষামূলক উদ্দেশ্যে প্রদান করা হয় এবং এটি আর্থিক, চিকিৎসা, কর বা আইনি পরামর্শ নয়।",
          },
          {
            heading: "নির্ভুলতা ও যাচাইকরণ",
            body: "সূত্রগুলো স্বীকৃত মানদণ্ড অনুসরণ করে তৈরি হলেও গুরুত্বপূর্ণ সিদ্ধান্ত নেওয়ার আগে সর্বদা যোগ্য বিশেষজ্ঞের সাথে সংখ্যাগুলো যাচাই করে নিন।",
          },
        ],
        lastUpdatedLabel: "সর্বশেষ হালনাগাদ: ২০২৬",
      },
    };
  }

  return {
    about: {
      sections: [
        {
          heading: "About Functivo",
          body: "Functivo brings together hundreds of precision calculators, classic logic puzzles, and interactive math games in one fast, private workspace across 15 languages.",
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
