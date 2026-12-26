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
