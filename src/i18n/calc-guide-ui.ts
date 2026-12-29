import type { LocaleCode } from "@/i18n/translations";

export interface CalcGuideInput {
  title: string;
  description: string;
  categoryLabel: string;
  formula: string;
  fieldLabels: string[];
  hasSchedule?: boolean;
}

export interface CalcGuideContent {
  guideHeading: string;
  guideBadge: string;
  aboutTitle: string;
  aboutBody: string;
  stepsTitle: string;
  stepsIntro: string;
  stepsItems: string[];
  stepsClosing: string;
  resultsTitle: string;
  resultsBody: string;
  formulaLabel: string;
  faqHeading: string;
  faqs: { q: string; a: string }[];
}

export function buildCalcGuideContent(
  locale: LocaleCode,
  input: CalcGuideInput
): CalcGuideContent {
  const fieldsList = input.fieldLabels.slice(0, 4).join(", ");
  if (locale === "ar") {
    return {
      guideHeading: `دليل استخدام ${input.title}`,
      guideBadge: input.categoryLabel,
      aboutTitle: "حول هذه الحاسبة",
      aboutBody: input.description,
      stepsTitle: "خطوات الحساب",
      stepsIntro: "للحصول على النتيجة الدقيقة اتبع الخطوات التالية:",
      stepsItems: [
        `أدخل القيم المطلوبة في الحقول: ${fieldsList || "المدخلات المتاحة"}.`,
        "تُحدَّث النتائج والمخططات تلقائياً فور تعديل أي قيمة.",
        input.hasSchedule
          ? "راجع جدول التفاصيل أسفل النتائج أو قم بتصديره بصيغة CSV."
          : "يمكنك حفظ لقطة للمقارنة أو مشاركة رابط النتيجة مباشرة.",
      ],
      stepsClosing: "جميع العمليات تتم محلياً داخل متصفحك بسرعة وخصوصية كاملة.",
      resultsTitle: "فهم النتائج",
      resultsBody: `تعتمد هذه الحاسبة على المعادلة ${input.formula} لإنتاج نتائج واضحة وقابلة للمقارنة.`,
      formulaLabel: "المعادلة المستخدمة",
      faqHeading: "أسئلة شائعة",
      faqs: [
        {
          q: `كيف تعمل حاسبة ${input.title}؟`,
          a: `تطبّق المعادلة ${input.formula} مباشرةً على المدخلات التي تختارها داخل متصفحك.`,
        },
        {
          q: "هل تُحفظ بياناتي على خادم؟",
          a: "لا، جميع الحسابات تجري محلياً ولا تُرسل مدخلاتك إلى أي جهة خارجية.",
        },
      ],
    };
  }

  if (locale === "it") {
    return {
      guideHeading: `Come usare ${input.title}`,
      guideBadge: input.categoryLabel,
      aboutTitle: "Informazioni su questa calcolatrice",
      aboutBody: input.description,
      stepsTitle: "Passaggi",
      stepsIntro: "Segui questi passaggi per ottenere risultati precisi:",
      stepsItems: [
        `Inserisci i valori per ${fieldsList || "i campi disponibili"}.`,
        "Risultati, metriche e ripartizioni grafiche si aggiornano istantaneamente.",
        input.hasSchedule
          ? "Consulta la tabella dettagliata qui sotto oppure esportala in formato CSV."
          : "Salva un'istantanea per confrontare scenari o copia un link condivisibile.",
      ],
      stepsClosing: "Ogni calcolo viene eseguito localmente nel tuo browser nella massima privacy.",
      resultsTitle: "Come leggere i risultati",
      resultsBody: `Questa calcolatrice applica la formula ${input.formula} per trasformare i dati inseriti in valori chiari e confrontabili.`,
      formulaLabel: "Formula",
      faqHeading: "Domande frequenti",
      faqs: [
        {
          q: `Come calcola i risultati ${input.title}?`,
          a: `Valuta la formula ${input.formula} in modo deterministico e in tempo reale in base ai valori inseriti.`,
        },
        {
          q: "I miei dati restano privati?",
          a: "Sì. Tutti i calcoli e i confronti salvati restano localmente nel tuo browser.",
        },
      ],
    };
  }

  if (locale === "bn") {
    return {
      guideHeading: `${input.title} ব্যবহারের নির্দেশিকা`,
      guideBadge: input.categoryLabel,
      aboutTitle: "এই ক্যালকুলেটর সম্পর্কে",
      aboutBody: input.description,
      stepsTitle: "ব্যবহারের ধাপসমূহ",
      stepsIntro: "সঠিক ফলাফল পেতে নিচের ধাপগুলো অনুসরণ করুন:",
      stepsItems: [
        `${fieldsList || "প্রয়োজনীয় ইনপুট ঘরগুলোতে"} আপনার মান লিখুন।`,
        "মান পরিবর্তনের সাথে সাথে ফলাফল ও চার্ট তাৎক্ষণিকভাবে হালনাগাদ হয়।",
        input.hasSchedule
          ? "নিচের বিস্তারিত সময়সূচি দেখুন অথবা CSV ফরম্যাটে এক্সপোর্ট করুন।"
          : "তুলনা করতে একটি স্ন্যাপশট সংরক্ষণ করুন বা শেয়ারযোগ্য লিঙ্ক কপি করুন।",
      ],
      stepsClosing: "সম্পূর্ণ গোপনীয়তা ও দ্রুততার সাথে সকল হিসাব আপনার ব্রাউজারে স্থানীয়ভাবে সম্পন্ন হয়।",
      resultsTitle: "ফলাফল বোঝার উপায়",
      resultsBody: `এই ক্যালকুলেটরটি ${input.formula} সূত্র ব্যবহার করে আপনার ইনপুট থেকে স্পষ্ট ও তুলনামূলক ফলাফল তৈরি করে।`,
      formulaLabel: "ব্যবহৃত সূত্র",
      faqHeading: "সাধারণ প্রশ্নাবলি",
      faqs: [
        {
          q: `${input.title} কীভাবে ফলাফল হিসাব করে?`,
          a: `এটি আপনার প্রদত্ত মানের ওপর ভিত্তি করে সরাসরি ব্রাউজারে ${input.formula} সূত্র প্রয়োগ করে।`,
        },
        {
          q: "আমার তথ্য কি নিরাপদ ও ব্যক্তিগত থাকে?",
          a: "হ্যাঁ। সকল হিসাব এবং সংরক্ষিত তুলনা কেবল আপনার ব্রাউজারেই থাকে।",
        },
      ],
    };
  }

  if (locale === "id") {
    return {
      guideHeading: `Cara Menggunakan ${input.title}`,
      guideBadge: input.categoryLabel,
      aboutTitle: "Tentang Kalkulator Ini",
      aboutBody: input.description,
      stepsTitle: "Langkah-Langkah",
      stepsIntro: "Ikuti langkah berikut untuk mendapatkan hasil akurat:",
      stepsItems: [
        `Masukkan nilai Anda pada kolom ${fieldsList || "input yang tersedia"}.`,
        "Hasil, metrik, dan rincian visual diperbarui secara otomatis saat Anda mengetik.",
        input.hasSchedule
          ? "Periksa tabel jadwal terperinci di bawah atau ekspor ke format CSV."
          : "Simpan cuplikan untuk membandingkan skenario atau salin tautan yang dapat dibagikan.",
      ],
      stepsClosing: "Setiap perhitungan dijalankan secara lokal di peramban Anda dengan privasi penuh.",
      resultsTitle: "Memahami Hasil",
      resultsBody: `Kalkulator ini menerapkan rumus ${input.formula} untuk mengubah data input menjadi angka yang jelas dan mudah dibandingkan.`,
      formulaLabel: "Rumus",
      faqHeading: "Pertanyaan yang Sering Diajukan",
      faqs: [
        {
          q: `Bagaimana cara kerja ${input.title}?`,
          a: `Alat ini mengevaluasi rumus ${input.formula} secara deterministik dan langsung berdasarkan input yang Anda berikan.`,
        },
        {
          q: "Apakah data saya tetap privat?",
          a: "Ya. Semua perhitungan dan perbandingan tersimpan dijalankan secara lokal di peramban Anda.",
        },
      ],
    };
  }

  if (locale === "ur") {
    return {
      guideHeading: `${input.title} کے استعمال کی رہنمائی`,
      guideBadge: input.categoryLabel,
      aboutTitle: "اس کیلکولیٹر کے بارے میں",
      aboutBody: input.description,
      stepsTitle: "استعمال کے مراحل",
      stepsIntro: "درست نتائج حاصل کرنے کے لیے درج ذیل مراحل پر عمل کریں:",
      stepsItems: [
        `${fieldsList || "مطلوبہ خانوں"} میں اپنی اقدار درج کریں۔`,
        "قدریں بدلتے ہی نتائج، اعدادوشمار اور چارٹس فوری طور پر اپ ڈیٹ ہو جاتے ہیں۔",
        input.hasSchedule
          ? "نیچے تفصیلی جدول دیکھیں یا اسے CSV فارمیٹ میں برآمد کریں۔"
          : "موازنہ کرنے کے لیے نتیجہ محفوظ کریں یا شیئر کرنے کے لیے لنک کاپی کریں۔",
      ],
      stepsClosing: "مکمل رازداری اور رفتار کے ساتھ تمام حسابات آپ کے براؤزر میں مقامی طور پر انجام پاتے ہیں۔",
      resultsTitle: "نتائج کو سمجھنا",
      resultsBody: `یہ کیلکولیٹر آپ کی اقدار سے واضح اور قابلِ موازنہ نتائج حاصل کرنے کے لیے فارمولا ${input.formula} استعمال کرتا ہے۔`,
      formulaLabel: "فارمولا",
      faqHeading: "عام سوالات",
      faqs: [
        {
          q: `${input.title} نتائج کیسے نکالتا ہے؟`,
          a: `یہ آپ کی فراہم کردہ اقدار پر براہِ راست آپ کے براؤزر میں فارمولا ${input.formula} لاگو کرتا ہے۔`,
        },
        {
          q: "کیا میرا ڈیٹا محفوظ اور نجی رہتا ہے؟",
          a: "جی ہاں۔ تمام حسابات اور محفوظ شدہ موازنے صرف آپ کے براؤزر میں ہی رہتے ہیں۔",
        },
      ],
    };
  }

  if (locale === "ru") {
    return {
      guideHeading: `Как пользоваться: ${input.title}`,
      guideBadge: input.categoryLabel,
      aboutTitle: "Об этом калькуляторе",
      aboutBody: input.description,
      stepsTitle: "Порядок расчёта",
      stepsIntro: "Выполните следующие шаги для получения точного результата:",
      stepsItems: [
        `Введите значения в поля: ${fieldsList || "доступные поля ввода"}.`,
        "Результаты, показатели и диаграммы обновляются мгновенно при вводе.",
        input.hasSchedule
          ? "Изучите подробную таблицу ниже или экспортируйте её в формат CSV."
          : "Сохраните снимок для сравнения сценариев или скопируйте ссылку.",
      ],
      stepsClosing: "Все вычисления выполняются локально в вашем браузере с полной приватностью.",
      resultsTitle: "Как читать результаты",
      resultsBody: `Этот калькулятор применяет формулу ${input.formula} для преобразования ваших данных в понятные и сопоставимые показатели.`,
      formulaLabel: "Формула",
      faqHeading: "Часто задаваемые вопросы",
      faqs: [
        {
          q: `Как ${input.title} вычисляет результат?`,
          a: `Он точно и в реальном времени вычисляет формулу ${input.formula} на основе введённых вами значений.`,
        },
        {
          q: "Сохраняются ли мои данные в безопасности?",
          a: "Да. Все расчёты и сохранённые сравнения выполняются локально внутри вашего браузера.",
        },
      ],
    };
  }

  return {
    guideHeading: `How to Use ${input.title}`,
    guideBadge: input.categoryLabel,
    aboutTitle: "About This Calculator",
    aboutBody: input.description,
    stepsTitle: "Steps",
    stepsIntro: "Follow these steps to compute accurate results:",
    stepsItems: [
      `Enter your values for ${fieldsList || "the available input fields"}.`,
      "Results, metrics, and visual breakdowns update instantly as you type.",
      input.hasSchedule
        ? "Inspect the detailed schedule table below or export it as CSV."
        : "Save a snapshot to compare scenarios or copy a shareable link.",
    ],
    stepsClosing: "Every calculation executes locally in your browser with full privacy.",
    resultsTitle: "Understanding the Results",
    resultsBody: `This calculator applies the formula ${input.formula} to turn your inputs into clear, actionable figures.`,
    formulaLabel: "Formula",
    faqHeading: "Frequently Asked Questions",
    faqs: [
      {
        q: `How does ${input.title} calculate results?`,
        a: `It evaluates ${input.formula} deterministically in real time based on the inputs you provide.`,
      },
      {
        q: "Is my data kept private?",
        a: "Yes. All calculations and saved comparisons run locally inside your browser.",
      },
    ],
  };
}
