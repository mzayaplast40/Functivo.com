export const LOCALE_CODES = [
  "en",
  "ar",
  "es",
  "fr",
  "de",
  "pt",
  "pt-pt",
  "tr",
  "zh",
  "ru",
  "hi",
  "ja",
] as const;

export type LocaleCode = (typeof LOCALE_CODES)[number];

export interface LocaleMeta {
  code: LocaleCode;
  label: string;
  intlTag: string;
  defaultCurrency: string;
  dir: "ltr" | "rtl";
}

export const LOCALES: Record<LocaleCode, LocaleMeta> = {
  en: { code: "en", label: "English", intlTag: "en-US", defaultCurrency: "USD", dir: "ltr" },
  ar: { code: "ar", label: "العربية", intlTag: "ar-SA", defaultCurrency: "SAR", dir: "rtl" },
  es: { code: "es", label: "Español", intlTag: "es-ES", defaultCurrency: "EUR", dir: "ltr" },
  fr: { code: "fr", label: "Français", intlTag: "fr-FR", defaultCurrency: "EUR", dir: "ltr" },
  de: { code: "de", label: "Deutsch", intlTag: "de-DE", defaultCurrency: "EUR", dir: "ltr" },
  pt: { code: "pt", label: "Português (BR)", intlTag: "pt-BR", defaultCurrency: "BRL", dir: "ltr" },
  "pt-pt": { code: "pt-pt", label: "Português (PT)", intlTag: "pt-PT", defaultCurrency: "EUR", dir: "ltr" },
  tr: { code: "tr", label: "Türkçe", intlTag: "tr-TR", defaultCurrency: "TRY", dir: "ltr" },
  zh: { code: "zh", label: "简体中文", intlTag: "zh-CN", defaultCurrency: "CNY", dir: "ltr" },
  ru: { code: "ru", label: "Русский", intlTag: "ru-RU", defaultCurrency: "RUB", dir: "ltr" },
  hi: { code: "hi", label: "हिन्दी", intlTag: "hi-IN", defaultCurrency: "INR", dir: "ltr" },
  ja: { code: "ja", label: "日本語", intlTag: "ja-JP", defaultCurrency: "JPY", dir: "ltr" },
};

export function resolveLocale(raw?: string): LocaleCode {
  if (!raw) return "en";
  const normalized = raw.toLowerCase() as LocaleCode;
  return normalized in LOCALES ? normalized : "en";
}

export function formatLocalizedNumber(value: number, locale: LocaleCode, maxDigits = 2): string {
  if (!Number.isFinite(value)) return "—";
  return new Intl.NumberFormat(LOCALES[locale].intlTag, {
    maximumFractionDigits: maxDigits,
  }).format(value);
}

export function formatLocalizedCurrency(
  value: number,
  locale: LocaleCode,
  currencyCode?: string
): string {
  if (!Number.isFinite(value)) return "—";
  const currency = currencyCode || LOCALES[locale].defaultCurrency;
  try {
    return new Intl.NumberFormat(LOCALES[locale].intlTag, {
      style: "currency",
      currency,
      maximumFractionDigits: currency === "JPY" ? 0 : 2,
    }).format(value);
  } catch {
    return formatLocalizedNumber(value, locale, 2);
  }
}

export interface UIDictionary {
  nav: {
    calculators: string;
    puzzles: string;
    games: string;
    studio3d: string;
    saved: string;
    searchButton: string;
  };
  hero: {
    eyebrow: string;
    title: string;
    subtitle: string;
    openCalculators: string;
    openGames: string;
  };
  categories: {
    all: string;
    finance: string;
    currency: string;
    scientific: string;
    travel: string;
    construction: string;
    energy: string;
    health: string;
    publishing: string;
    tech: string;
    education: string;
    practical: string;
    datetime: string;
    ecommerce: string;
    trending: string;
  };
  workspace: {
    searchPlaceholder: string;
    noResults: string;
    inputs: string;
    liveOutput: string;
    formula: string;
    breakdown: string;
    schedule: string;
    saveSnapshot: string;
    savedToast: string;
    copyLink: string;
    copiedToast: string;
    exportCsv: string;
    embedCode: string;
    reset: string;
    compareTitle: string;
    compareEmpty: string;
    clearSaved: string;
    disclaimer: string;
    workedExamples: string;
    openStandalone: string;
  };
  games: {
    title: string;
    subtitle: string;
    playableLabel: string;
    score: string;
    moves: string;
    reset: string;
    openStudio: string;
  };
  puzzles: {
    title: string;
    subtitle: string;
    yourAnswer: string;
    check: string;
    correct: string;
    incorrect: string;
    showHint: string;
    hideHint: string;
    showSolution: string;
    hideSolution: string;
  };
  faq: {
    heading: string;
    items: { q: string; a: string }[];
  };
  footer: {
    about: string;
    privacy: string;
    terms: string;
    tagline: string;
  };
}

export const TRANSLATIONS: Record<LocaleCode, UIDictionary> = {
  en: {
    nav: {
      calculators: "Calculators",
      puzzles: "Puzzles",
      games: "Brain Arena",
      studio3d: "3D Studio",
      saved: "Saved",
      searchButton: "Search Tools",
    },
    hero: {
      eyebrow: "Global Precision Suite · 12 Languages",
      title: "Financial, scientific, and everyday calculators built for global accuracy.",
      subtitle:
        "Run deterministic calculations in your browser with live schedules, unit conversions, shareable links, math puzzles, and interactive logic games.",
      openCalculators: "Explore Calculators",
      openGames: "Open Brain Arena",
    },
    categories: {
      all: "All Tools",
      finance: "Finance",
      currency: "Currency & Forex",
      scientific: "Scientific & Math",
      travel: "Travel",
      construction: "Construction",
      energy: "Energy & Solar",
      health: "Health",
      publishing: "Web & Publishing",
      tech: "Tech, Cloud & AI",
      education: "Education & Study",
      practical: "Practical & Budgets",
      datetime: "Date & Time",
      ecommerce: "E-Commerce & Retail",
      trending: "Trending",
    },
    workspace: {
      searchPlaceholder: "Search calculators by name, formula, or topic...",
      noResults: "No calculators match your current filter.",
      inputs: "Inputs",
      liveOutput: "Live Results",
      formula: "Mathematical Formula",
      breakdown: "Visual Breakdown",
      schedule: "Projection Schedule",
      saveSnapshot: "Save Snapshot",
      savedToast: "Saved locally for comparison.",
      copyLink: "Share Link",
      copiedToast: "Shareable URL copied.",
      exportCsv: "Export CSV",
      embedCode: "Embed",
      reset: "Reset",
      compareTitle: "Saved Comparisons",
      compareEmpty: "Save at least one calculation snapshot to inspect or compare results side by side.",
      clearSaved: "Clear All",
      disclaimer:
        "Calculations run locally in your browser for planning and educational clarity. Verify tax, legal, medical, and execution quotes with an official provider.",
      workedExamples: "Worked Examples",
      openStandalone: "Dedicated Page",
    },
    games: {
      title: "Brain Arena",
      subtitle: "Playable logic, arithmetic, and spatial games running directly in your browser.",
      playableLabel: "Interactive",
      score: "Score",
      moves: "Moves",
      reset: "Reset",
      openStudio: "Launch 3D Studio",
    },
    puzzles: {
      title: "Math & Logic Puzzles",
      subtitle: "Step-by-step reasoning challenges with hints, verified solutions, and shareable cards.",
      yourAnswer: "Enter your answer",
      check: "Verify",
      correct: "Correct. Well reasoned.",
      incorrect: "Not quite. Review the hint or try another step.",
      showHint: "Show Hint",
      hideHint: "Hide Hint",
      showSolution: "Show Explanation",
      hideSolution: "Hide Explanation",
    },
    faq: {
      heading: "Frequently Asked Questions",
      items: [
        { q: "Are Functivo calculations performed privately?", a: "Yes. Every calculator formula runs locally inside your browser without uploading your personal financial or health inputs." },
        { q: "Can I share a calculation with pre-filled inputs?", a: "Yes. Use the Share Link button to copy a direct URL that preserves your exact parameters." },
        { q: "How many languages does Functivo support?", a: "Functivo provides native interfaces, number formatting, and localized SEO across 12 world languages including RTL Arabic." },
        { q: "Do the currency calculators use live market rates?", a: "When online, the FX converter fetches daily reference rates via our server proxy and clearly displays the observation date and fallback status." },
        { q: "Can I export schedules and compare scenarios?", a: "Yes. Save multiple calculation snapshots locally to compare scenarios side by side, or export schedules as CSV." },
        { q: "Can bloggers or educators embed these calculators?", a: "Yes. Append ?embed=1 to any calculator page URL or use the Embed button to copy a clean iframe snippet." },
      ],
    },
    footer: {
      about: "About",
      privacy: "Privacy",
      terms: "Terms & Disclaimer",
      tagline: "Functivo Global Workspace · Deterministic browser calculation engine.",
    },
  },
  ar: {
    nav: {
      calculators: "الحاسبات",
      puzzles: "الألغاز",
      games: "ساحة الذكاء",
      studio3d: "استوديو 3D",
      saved: "المحفوظات",
      searchButton: "بحث سريع",
    },
    hero: {
      eyebrow: "منظومة حساب عالمية · 12 لغة",
      title: "حاسبات مالية وعلمية وهندسية دقيقة مصممة للعمل عالميًا.",
      subtitle:
        "نفّذ حساباتك فورًا داخل المتصفح مع جداول السداد والرسوم التوضيحية ومشاركة الروابط، إلى جانب ألغاز الرياضيات وألعاب الذكاء التفاعلية.",
      openCalculators: "استعرض الحاسبات",
      openGames: "افتح ساحة الذكاء",
    },
    categories: {
      all: "كل الأدوات",
      finance: "المالية والاستثمار",
      currency: "العملات والفوركس",
      scientific: "العلمية والرياضيات",
      travel: "السفر والتنقل",
      construction: "البناء والهندسة",
      energy: "الكهرباء والطاقة",
      health: "الصحة واللياقة",
      publishing: "المواقع والناشرون",
      tech: "التقنية والذكاء الاصطناعي",
      education: "التعليم والدراسة",
      practical: "الميزانيات والعملية",
      datetime: "الوقت والتاريخ",
      ecommerce: "التجارة الإلكترونية والمبيعات",
      trending: "الأكثر رواجاً",
    },
    workspace: {
      searchPlaceholder: "ابحث عن حاسبة بالاسم أو المعادلة أو التخصص...",
      noResults: "لا توجد حاسبات مطابقة لخيار البحث الحالي.",
      inputs: "المدخلات",
      liveOutput: "النتائج الفورية",
      formula: "المعادلة الرياضية",
      breakdown: "التوزيع البصري",
      schedule: "الجدول التفصيلي",
      saveSnapshot: "حفظ للمقارنة",
      savedToast: "تم حفظ النتيجة محليًا للمقارنة.",
      copyLink: "نسخ رابط الحالة",
      copiedToast: "تم نسخ الرابط مع نفس المدخلات.",
      exportCsv: "تصدير CSV",
      embedCode: "تضمين",
      reset: "إعادة ضبط",
      compareTitle: "مقارنة النتائج المحفوظة",
      compareEmpty: "احفظ نتيجة واحدة على الأقل لمراجعة السيناريوهات ومقارنتها جنبًا إلى جنب.",
      clearSaved: "مسح المحفوظات",
      disclaimer:
        "تُجرى جميع الحسابات محليًا في متصفحك لأغراض التخطيط والتعليم. يُنصح بمراجعة الجهات المختصة للضرائب أو العقود أو القرارات الطبية.",
      workedExamples: "أمثلة محلولة",
      openStandalone: "صفحة مستقلة",
    },
    games: {
      title: "ساحة الذكاء",
      subtitle: "ألعاب منطق ورياضيات وتفكير استراتيجي تعمل مباشرة داخل المتصفح.",
      playableLabel: "تفاعلية",
      score: "النقاط",
      moves: "الحركات",
      reset: "إعادة اللعب",
      openStudio: "فتح استوديو 3D",
    },
    puzzles: {
      title: "ألغاز الرياضيات والمنطق",
      subtitle: "تحديات تفكير خطوة بخطوة مع تلميحات ذكية وشرح كامل وبطاقات للمشاركة.",
      yourAnswer: "أدخل إجابتك",
      check: "تحقق",
      correct: "إجابة صحيحة! أحسنت التفكير.",
      incorrect: "ليست دقيقة بعد. جرّب قراءة التلميح.",
      showHint: "إظهار التلميح",
      hideHint: "إخفاء التلميح",
      showSolution: "إظهار الشرح",
      hideSolution: "إخفاء الشرح",
    },
    faq: {
      heading: "الأسئلة الشائعة",
      items: [
        { q: "هل تحافظ حاسبات Functivo على خصوصية بياناتي؟", a: "نعم، تعمل كافة المعادلات محليًا داخل متصفحك دون إرسال بياناتك المالية أو الصحية إلى خوادم خارجية." },
        { q: "هل يمكنني مشاركة النتيجة بنفس الأرقام المدخلة؟", a: "نعم، عبر زر نسخ رابط الحالة يمكنك إرسال رابط يفتح الحاسبة محمّلة بنفس مدخلاتك." },
        { q: "ما اللغات المدعومة في المنصة؟", a: "يدعم الموقع 12 لغة عالمية مع ضبط اتجاه RTL للغة العربية وتنسيق الأرقام والعملات حسب المنطقة." },
        { q: "هل تعتمد حاسبة العملات على أسعار صرف حقيقية؟", a: "عند توفر الاتصال تجلب الحاسبة أسعارًا مرجعية يومية عبر الخادم مع إظهار تاريخ السعر بوضوح." },
        { q: "هل يمكنني مقارنة سيناريوهين مختلفين؟", a: "نعم، احفظ كل سيناريو بزر الحفظ وستظهر لك في قسم المحفوظات للمقارنة أو التصدير كملف CSV." },
        { q: "هل يمكن تضمين الحاسبات في موقعي أو مدونتي؟", a: "نعم، كل حاسبة تدعم وضع التضمين الخفيف عبر زر التضمين أو إضافة ?embed=1 إلى الرابط." },
      ],
    },
    footer: {
      about: "عن المنصة",
      privacy: "الخصوصية",
      terms: "الشروط وإخلاء المسؤولية",
      tagline: "منصة Functivo العالمية · محرك حساب دقيق يعمل داخل المتصفح.",
    },
  },
  es: {
    nav: { calculators: "Calculadoras", puzzles: "Acertijos", games: "Arena Mental", studio3d: "Estudio 3D", saved: "Guardados", searchButton: "Buscar" },
    hero: {
      eyebrow: "Suite Global de Precisión · 12 Idiomas",
      title: "Calculadoras financieras, científicas y prácticas diseñadas para uso global.",
      subtitle: "Ejecuta cálculos al instante en tu navegador con tablas de amortización, gráficos, enlaces compartibles, acertijos y juegos de lógica.",
      openCalculators: "Explorar Calculadoras",
      openGames: "Abrir Arena Mental",
    },
    categories: { all: "Todas", finance: "Finanzas", currency: "Divisas y Forex", scientific: "Científica", travel: "Viajes", construction: "Construcción", energy: "Energía y Solar", health: "Salud", publishing: "Web y Editores", tech: "Tecnología e IA", education: "Educación y Estudio", practical: "Prácticas y Presupuestos", datetime: "Fecha y Hora", ecommerce: "Comercio y Ventas", trending: "Tendencias" },
    workspace: {
      searchPlaceholder: "Buscar calculadoras por nombre o fórmula...",
      noResults: "No hay calculadoras que coincidan con tu búsqueda.",
      inputs: "Datos de entrada",
      liveOutput: "Resultados en vivo",
      formula: "Fórmula matemática",
      breakdown: "Desglose visual",
      schedule: "Tabla de proyección",
      saveSnapshot: "Guardar",
      savedToast: "Guardado localmente para comparar.",
      copyLink: "Compartir enlace",
      copiedToast: "Enlace copiado con tus datos.",
      exportCsv: "Exportar CSV",
      embedCode: "Incrustar",
      reset: "Reiniciar",
      compareTitle: "Comparaciones guardadas",
      compareEmpty: "Guarda al menos un resultado para comparar escenarios.",
      clearSaved: "Limpiar todo",
      disclaimer: "Los cálculos se ejecutan localmente con fines informativos. Verifica cifras fiscales, legales o médicas con un profesional.",
      workedExamples: "Ejemplos resueltos",
      openStandalone: "Página dedicada",
    },
    games: { title: "Arena Mental", subtitle: "Juegos interactivos de lógica y cálculo directo en el navegador.", playableLabel: "Interactivo", score: "Puntuación", moves: "Movimientos", reset: "Reiniciar", openStudio: "Abrir Estudio 3D" },
    puzzles: { title: "Acertijos Matemáticos", subtitle: "Retos de lógica con pistas y explicaciones paso a paso.", yourAnswer: "Tu respuesta", check: "Comprobar", correct: "¡Correcto! Buen razonamiento.", incorrect: "Aún no. Revisa la pista.", showHint: "Ver pista", hideHint: "Ocultar pista", showSolution: "Ver solución", hideSolution: "Ocultar solución" },
    faq: {
      heading: "Preguntas Frecuentes",
      items: [
        { q: "¿Son privados mis datos en Functivo?", a: "Sí. Todos los cálculos se realizan en tu navegador sin almacenar tus datos personales en un servidor." },
        { q: "¿Puedo compartir una calculadora con mis valores?", a: "Sí, el botón Compartir enlace copia la URL exacta con tus parámetros." },
        { q: "¿Qué idiomas soporta Functivo?", a: "Soporta 12 idiomas con formato numérico y SEO internacional completo." },
        { q: "¿Las divisas usan tasas reales?", a: "Sí, consulta tasas de referencia diarias mediante nuestro proxy con respaldo seguro." },
        { q: "¿Puedo exportar los resultados?", a: "Sí, puedes exportar las tablas a CSV y guardar escenarios en tu navegador." },
        { q: "¿Se pueden incrustar las calculadoras?", a: "Sí, usando el código iframe o añadiendo ?embed=1 a cualquier calculadora." },
      ],
    },
    footer: { about: "Acerca de", privacy: "Privacidad", terms: "Términos y Aviso", tagline: "Functivo Global Workspace · Motor de cálculo determinista." },
  },
  fr: {
    nav: { calculators: "Calculatrices", puzzles: "Énigmes", games: "Arène Cérébrale", studio3d: "Studio 3D", saved: "Enregistrés", searchButton: "Rechercher" },
    hero: {
      eyebrow: "Suite Mondiale de Précision · 12 Langues",
      title: "Des calculatrices financières, scientifiques et pratiques conçues pour le monde entier.",
      subtitle: "Obtenez des résultats instantanés avec tableaux d'amortissement, graphiques, liens partageables, énigmes mathématiques et jeux de logique.",
      openCalculators: "Explorer les Calculatrices",
      openGames: "Ouvrir l'Arène",
    },
    categories: { all: "Tous les outils", finance: "Finance", currency: "Devises & Forex", scientific: "Scientifique", travel: "Voyage", construction: "Construction", energy: "Énergie & Solaire", health: "Santé", publishing: "Web & Éditeurs", tech: "Tech, Cloud & IA", education: "Éducation & Études", practical: "Pratique & Budgets", datetime: "Date & Heure", ecommerce: "E-commerce & Vente", trending: "Tendances" },
    workspace: {
      searchPlaceholder: "Rechercher une calculatrice ou une formule...",
      noResults: "Aucune calculatrice ne correspond à votre recherche.",
      inputs: "Paramètres",
      liveOutput: "Résultats en direct",
      formula: "Formule mathématique",
      breakdown: "Répartition visuelle",
      schedule: "Tableau prévisionnel",
      saveSnapshot: "Enregistrer",
      savedToast: "Enregistré localement pour comparaison.",
      copyLink: "Partager le lien",
      copiedToast: "Lien avec paramètres copié.",
      exportCsv: "Exporter CSV",
      embedCode: "Intégrer",
      reset: "Réinitialiser",
      compareTitle: "Comparaisons enregistrées",
      compareEmpty: "Enregistrez un calcul pour comparer plusieurs scénarios côte à côte.",
      clearSaved: "Tout effacer",
      disclaimer: "Calculs exécutés localement à titre indicatif. Vérifiez les données fiscales ou médicales auprès d'un spécialiste.",
      workedExamples: "Exemples détaillés",
      openStandalone: "Page dédiée",
    },
    games: { title: "Arène Cérébrale", subtitle: "Jeux de logique, d'arithmétique et de réflexion directement dans votre navigateur.", playableLabel: "Interactif", score: "Score", moves: "Coups", reset: "Rejouer", openStudio: "Ouvrir Studio 3D" },
    puzzles: { title: "Énigmes Mathématiques", subtitle: "Défis de logique avec indices et explications détaillées.", yourAnswer: "Votre réponse", check: "Vérifier", correct: "Exact ! Excellent raisonnement.", incorrect: "Pas tout à fait. Consultez l'indice.", showHint: "Afficher l'indice", hideHint: "Masquer l'indice", showSolution: "Voir la solution", hideSolution: "Masquer la solution" },
    faq: {
      heading: "Questions Fréquentes",
      items: [
        { q: "Mes données restent-elles privées ?", a: "Oui. Chaque calcul s'exécute localement dans votre navigateur." },
        { q: "Puis-je partager mes simulations ?", a: "Oui, via le bouton Partager le lien qui conserve vos valeurs." },
        { q: "Combien de langues sont prises en charge ?", a: "12 langues mondiales avec formatage régional et balises hreflang." },
        { q: "Les taux de change sont-ils actualisés ?", a: "Oui, via une passerelle serveur sécurisée affichant la date de référence." },
        { q: "Puis-je exporter les tableaux ?", a: "Oui, au format CSV en un clic." },
        { q: "Puis-je intégrer un outil sur mon site ?", a: "Oui, grâce au mode d'intégration iframe (?embed=1)." },
      ],
    },
    footer: { about: "À propos", privacy: "Confidentialité", terms: "Conditions", tagline: "Functivo Global Workspace · Moteur de calcul local." },
  },
  de: {
    nav: { calculators: "Rechner", puzzles: "Rätsel", games: "Denkarena", studio3d: "3D-Studio", saved: "Gespeichert", searchButton: "Suchen" },
    hero: {
      eyebrow: "Globale Präzisions-Suite · 12 Sprachen",
      title: "Finanz-, Wissenschafts- und Alltagsrechner für weltweite Genauigkeit.",
      subtitle: "Berechnen Sie Ergebnisse sofort im Browser mit Tilgungsplänen, Diagrammen, teilbaren Links, Mathe-Rätseln und Logikspielen.",
      openCalculators: "Rechner öffnen",
      openGames: "Zur Denkarena",
    },
    categories: { all: "Alle Tools", finance: "Finanzen", currency: "Währung & Forex", scientific: "Wissenschaft", travel: "Reise", construction: "Bau & Praxis", energy: "Energie & Solar", health: "Gesundheit", publishing: "Web & Publisher", tech: "Tech, Cloud & KI", education: "Bildung & Studium", practical: "Alltag & Budgets", datetime: "Datum & Zeit", ecommerce: "E-Commerce & Handel", trending: "Beliebt" },
    workspace: {
      searchPlaceholder: "Rechner nach Name oder Formel suchen...",
      noResults: "Keine passenden Rechner gefunden.",
      inputs: "Eingaben",
      liveOutput: "Live-Ergebnisse",
      formula: "Mathematische Formel",
      breakdown: "Visuelle Aufschlüsselung",
      schedule: "Verlaufstabelle",
      saveSnapshot: "Speichern",
      savedToast: "Lokal zum Vergleich gespeichert.",
      copyLink: "Link teilen",
      copiedToast: "Link mit Eingaben kopiert.",
      exportCsv: "CSV exportieren",
      embedCode: "Einbetten",
      reset: "Zurücksetzen",
      compareTitle: "Gespeicherte Vergleiche",
      compareEmpty: "Speichern Sie mindestens eine Berechnung zum Vergleichen.",
      clearSaved: "Alle löschen",
      disclaimer: "Alle Berechnungen erfolgen lokal zur Orientierung. Steuer- oder Finanzentscheidungen bitte fachlich prüfen.",
      workedExamples: "Rechenbeispiele",
      openStandalone: "Einzelseite",
    },
    games: { title: "Denkarena", subtitle: "Interaktive Logik-, Rechen- und Strategiespiele direkt im Browser.", playableLabel: "Interaktiv", score: "Punkte", moves: "Züge", reset: "Neu starten", openStudio: "3D-Studio öffnen" },
    puzzles: { title: "Mathematik-Rätsel", subtitle: "Logikaufgaben mit Hinweisen und Schritt-für-Schritt-Lösungen.", yourAnswer: "Ihre Antwort", check: "Prüfen", correct: "Richtig gelöst!", incorrect: "Noch nicht korrekt. Nutzen Sie den Hinweis.", showHint: "Hinweis zeigen", hideHint: "Hinweis ausblenden", showSolution: "Lösung zeigen", hideSolution: "Lösung ausblenden" },
    faq: {
      heading: "Häufig gestellte Fragen",
      items: [
        { q: "Bleiben meine Eingaben privat?", a: "Ja, alle Berechnungen laufen vollständig lokal in Ihrem Browser." },
        { q: "Kann ich eine Berechnung mit Werten teilen?", a: "Ja, über Link teilen wird die URL mit Ihren Eingaben kopiert." },
        { q: "Welche Sprachen werden unterstützt?", a: "12 Weltsprachen inklusive regionaler Zahlen- und Währungsformate." },
        { q: "Nutzt der Währungsrechner aktuelle Kurse?", a: "Ja, über unseren Server-Proxy mit tagesaktuellem Referenzdatum." },
        { q: "Kann ich Ergebnisse exportieren?", a: "Ja, Tabellen lassen sich direkt als CSV herunterladen." },
        { q: "Gibt es einen Einbettungsmodus?", a: "Ja, über den Einbetten-Button oder den Parameter ?embed=1." },
      ],
    },
    footer: { about: "Über uns", privacy: "Datenschutz", terms: "Nutzungsbedingungen", tagline: "Functivo Global Workspace · Präzise Browser-Berechnungen." },
  },
  pt: {
    nav: { calculators: "Calculadoras", puzzles: "Desafios", games: "Arena Mental", studio3d: "Estúdio 3D", saved: "Salvos", searchButton: "Buscar" },
    hero: {
      eyebrow: "Suíte Global de Precisão · 12 Idiomas",
      title: "Calculadoras financeiras, científicas e práticas feitas para uso global.",
      subtitle: "Calcule em tempo real no navegador com tabelas de projeção, gráficos, links compartilháveis, desafios matemáticos e jogos de lógica.",
      openCalculators: "Ver Calculadoras",
      openGames: "Abrir Arena Mental",
    },
    categories: { all: "Todas", finance: "Finanças", currency: "Câmbio e Forex", scientific: "Científica", travel: "Viagem", construction: "Construção", energy: "Energia e Solar", health: "Saúde", publishing: "Web e Editores", tech: "Tecnologia e IA", education: "Educação e Estudo", practical: "Práticas e Orçamentos", datetime: "Data e Hora", ecommerce: "E-commerce e Vendas", trending: "Em Alta" },
    workspace: {
      searchPlaceholder: "Buscar calculadoras por nome ou fórmula...",
      noResults: "Nenhuma calculadora encontrada.",
      inputs: "Entradas",
      liveOutput: "Resultados ao vivo",
      formula: "Fórmula matemática",
      breakdown: "Distribuição visual",
      schedule: "Tabela de projeção",
      saveSnapshot: "Salvar",
      savedToast: "Salvo localmente para comparação.",
      copyLink: "Compartilhar link",
      copiedToast: "Link com parâmetros copiado.",
      exportCsv: "Exportar CSV",
      embedCode: "Incorporar",
      reset: "Redefinir",
      compareTitle: "Comparações salvas",
      compareEmpty: "Salve ao menos um cálculo para comparar cenários.",
      clearSaved: "Limpar tudo",
      disclaimer: "Os cálculos rodam localmente para planejamento. Confirme valores fiscais ou médicos com fontes oficiais.",
      workedExamples: "Exemplos resolvidos",
      openStandalone: "Página dedicada",
    },
    games: { title: "Arena Mental", subtitle: "Jogos interativos de lógica e matemática direto no navegador.", playableLabel: "Interativo", score: "Pontuação", moves: "Jogadas", reset: "Reiniciar", openStudio: "Abrir Estúdio 3D" },
    puzzles: { title: "Desafios de Matemática", subtitle: "Enigmas de lógica com dicas e explicações completas.", yourAnswer: "Sua resposta", check: "Verificar", correct: "Correto! Ótimo raciocínio.", incorrect: "Ainda não. Veja a dica.", showHint: "Ver dica", hideHint: "Ocultar dica", showSolution: "Ver solução", hideSolution: "Ocultar solução" },
    faq: {
      heading: "Perguntas Frequentes",
      items: [
        { q: "Meus dados ficam privados?", a: "Sim, todos os cálculos são processados localmente no seu navegador." },
        { q: "Posso compartilhar um cálculo preenchido?", a: "Sim, use Compartilhar link para copiar a URL com seus valores." },
        { q: "Quantos idiomas estão disponíveis?", a: "12 idiomas com formatação regional de moedas e números." },
        { q: "O conversor de moedas usa cotações reais?", a: "Sim, busca taxas de referência diárias com fallback seguro." },
        { q: "Posso exportar tabelas?", a: "Sim, exporte qualquer cronograma para CSV." },
        { q: "Posso incorporar uma calculadora?", a: "Sim, usando o código iframe ou ?embed=1." },
      ],
    },
    footer: { about: "Sobre", privacy: "Privacidade", terms: "Termos e Aviso", tagline: "Functivo Global Workspace · Motor de cálculo no navegador." },
  },
  "pt-pt": {
    nav: { calculators: "Calculadoras", puzzles: "Enigmas", games: "Arena Mental", studio3d: "Estúdio 3D", saved: "Guardados", searchButton: "Pesquisar" },
    hero: {
      eyebrow: "Conjunto Global de Precisão · 12 Idiomas",
      title: "Calculadoras financeiras, científicas e práticas concebidas à escala global.",
      subtitle: "Efetue cálculos instantâneos no navegador com tabelas detalhadas, gráficos, ligações partilháveis, enigmas e jogos de lógica.",
      openCalculators: "Explorar Calculadoras",
      openGames: "Abrir Arena Mental",
    },
    categories: { all: "Todas", finance: "Finanças", currency: "Divisas e Forex", scientific: "Científica", travel: "Viagens", construction: "Construção", energy: "Energia e Solar", health: "Saúde", publishing: "Web e Editores", tech: "Tecnologia e IA", education: "Educação e Estudo", practical: "Práticas e Orçamentos", datetime: "Data e Hora", ecommerce: "Comércio Eletrónico", trending: "Tendências" },
    workspace: {
      searchPlaceholder: "Pesquisar calculadoras por nome ou fórmula...",
      noResults: "Nenhuma calculadora corresponde à pesquisa.",
      inputs: "Dados",
      liveOutput: "Resultados em direto",
      formula: "Fórmula matemática",
      breakdown: "Decomposição visual",
      schedule: "Tabela de projeção",
      saveSnapshot: "Guardar",
      savedToast: "Guardado localmente para comparação.",
      copyLink: "Partilhar ligação",
      copiedToast: "Ligação copiada com os parâmetros.",
      exportCsv: "Exportar CSV",
      embedCode: "Incorporar",
      reset: "Repor",
      compareTitle: "Comparações guardadas",
      compareEmpty: "Guarde pelo menos um resultado para comparar cenários.",
      clearSaved: "Limpar tudo",
      disclaimer: "Os cálculos decorrem localmente no navegador. Confirme dados fiscais ou clínicos junto de entidades oficiais.",
      workedExamples: "Exemplos práticos",
      openStandalone: "Página dedicada",
    },
    games: { title: "Arena Mental", subtitle: "Jogos interativos de lógica e cálculo diretamente no navegador.", playableLabel: "Interativo", score: "Pontuação", moves: "Jogadas", reset: "Reiniciar", openStudio: "Abrir Estúdio 3D" },
    puzzles: { title: "Enigmas Matemáticos", subtitle: "Desafios de raciocínio com pistas e explicações passo a passo.", yourAnswer: "A sua resposta", check: "Validar", correct: "Correto! Excelente raciocínio.", incorrect: "Ainda não. Consulte a pista.", showHint: "Mostrar pista", hideHint: "Ocultar pista", showSolution: "Mostrar solução", hideSolution: "Ocultar solução" },
    faq: {
      heading: "Perguntas Frequentes",
      items: [
        { q: "Os meus dados permanecem privados?", a: "Sim, todos os cálculos são efetuados localmente no navegador." },
        { q: "Posso partilhar uma simulação preenchida?", a: "Sim, o botão Partilhar ligação copia o endereço com os seus valores." },
        { q: "Quantos idiomas são suportados?", a: "12 idiomas globais com formatação regional correta." },
        { q: "As taxas de câmbio são atualizadas?", a: "Sim, através de proxy seguro com taxas diárias de referência." },
        { q: "Posso exportar tabelas?", a: "Sim, com exportação direta para CSV." },
        { q: "É possível incorporar uma calculadora?", a: "Sim, através de iframe com ?embed=1." },
      ],
    },
    footer: { about: "Sobre", privacy: "Privacidade", terms: "Termos e Aviso", tagline: "Functivo Global Workspace · Motor de cálculo no navegador." },
  },
  tr: {
    nav: { calculators: "Hesaplayıcılar", puzzles: "Bulmacalar", games: "Zeka Arenası", studio3d: "3D Stüdyo", saved: "Kaydedilenler", searchButton: "Ara" },
    hero: {
      eyebrow: "Küresel Hassasiyet Paketi · 12 Dil",
      title: "Küresel doğruluk için tasarlanmış finans, bilim ve günlük yaşam hesaplayıcıları.",
      subtitle: "Tarayıcınızda anlık sonuçlar, ödeme planları, görsel dağılımlar, paylaşılabilir bağlantılar, matematik bulmacaları ve zeka oyunları.",
      openCalculators: "Hesaplayıcıları Aç",
      openGames: "Zeka Arenası",
    },
    categories: { all: "Tümü", finance: "Finans", currency: "Döviz ve Forex", scientific: "Bilimsel", travel: "Seyahat", construction: "İnşaat ve Pratik", energy: "Enerji ve Güneş", health: "Sağlık", publishing: "Web ve Yayıncılık", tech: "Teknoloji ve Yapay Zeka", education: "Eğitim ve Çalışma", practical: "Bütçe ve Günlük", datetime: "Tarih ve Saat", ecommerce: "E-Ticaret ve Satış", trending: "Popüler" },
    workspace: {
      searchPlaceholder: "Hesaplayıcı veya formül ara...",
      noResults: "Aramanızla eşleşen araç bulunamadı.",
      inputs: "Girdiler",
      liveOutput: "Canlı Sonuçlar",
      formula: "Matematiksel Formül",
      breakdown: "Görsel Dağılım",
      schedule: "Projeksiyon Tablosu",
      saveSnapshot: "Kaydet",
      savedToast: "Karşılaştırma için yerel olarak kaydedildi.",
      copyLink: "Bağlantıyı Paylaş",
      copiedToast: "Girdileri içeren bağlantı kopyalandı.",
      exportCsv: "CSV İndir",
      embedCode: "Yerleştir",
      reset: "Sıfırla",
      compareTitle: "Kayıtlı Karşılaştırmalar",
      compareEmpty: "Senaryoları karşılaştırmak için en az bir sonuç kaydedin.",
      clearSaved: "Tümünü Temizle",
      disclaimer: "Hesaplamalar tarayıcınızda yerel olarak yapılır. Vergi, hukuk veya tıbbi kararlar için uzman görüşü alın.",
      workedExamples: "Çözümlü Örnekler",
      openStandalone: "Özel Sayfa",
    },
    games: { title: "Zeka Arenası", subtitle: "Doğrudan tarayıcıda oynanan mantık ve sayı oyunları.", playableLabel: "Etkileşimli", score: "Puan", moves: "Hamle", reset: "Sıfırla", openStudio: "3D Stüdyoyu Aç" },
    puzzles: { title: "Matematik Bulmacaları", subtitle: "İpuçları ve adım adım açıklamalarla mantık soruları.", yourAnswer: "Cevabınız", check: "Kontrol Et", correct: "Doğru! Harika çözüm.", incorrect: "Henüz doğru değil. İpucuna bakın.", showHint: "İpucunu Göster", hideHint: "İpucunu Gizle", showSolution: "Çözümü Göster", hideSolution: "Çözümü Gizle" },
    faq: {
      heading: "Sıkça Sorulan Sorular",
      items: [
        { q: "Verilerim gizli kalıyor mu?", a: "Evet, tüm hesaplamalar sunucuya gönderilmeden tarayıcınızda çalışır." },
        { q: "Dolu bir hesaplamayı paylaşabilir miyim?", a: "Evet, Bağlantıyı Paylaş ile tüm girdiler URL olarak kopyalanır." },
        { q: "Kaç dil destekleniyor?", a: "Bölgesel sayı ve para biçimleriyle 12 dünya dili desteklenir." },
        { q: "Döviz kurları güncel mi?", a: "Evet, güvenli sunucu üzerinden günlük referans kurlar çekilir." },
        { q: "Tabloları dışa aktarabilir miyim?", a: "Evet, tek tıkla CSV olarak indirebilirsiniz." },
        { q: "Siteme gömebilir miyim?", a: "Evet, ?embed=1 parametresiyle temiz iframe kodu alabilirsiniz." },
      ],
    },
    footer: { about: "Hakkında", privacy: "Gizlilik", terms: "Koşullar", tagline: "Functivo Global Workspace · Tarayıcı tabanlı hassas hesaplama." },
  },
  zh: {
    nav: { calculators: "计算器", puzzles: "数学谜题", games: "脑力竞技场", studio3d: "3D 工作室", saved: "已保存", searchButton: "快速搜索" },
    hero: {
      eyebrow: "全球精密工具套件 · 支持 12 种语言",
      title: "面向全球标准打造的金融、科学与日常计算平台。",
      subtitle: "在浏览器中即时运算，支持分期明细表、可视化图表、参数链接分享、数学谜题与益智游戏。",
      openCalculators: "浏览计算器",
      openGames: "进入脑力竞技场",
    },
    categories: { all: "全部工具", finance: "金融投资", currency: "外汇货币", scientific: "科学数学", travel: "出行旅行", construction: "工程实用", energy: "能源电力", health: "健康科学", publishing: "网站与变现", tech: "科技与AI", education: "教育与学习", practical: "预算与生活", datetime: "日期与时间", ecommerce: "电商与零售", trending: "热门工具" },
    workspace: {
      searchPlaceholder: "按名称或公式搜索计算器...",
      noResults: "未找到匹配的计算器。",
      inputs: "输入参数",
      liveOutput: "实时结果",
      formula: "计算公式",
      breakdown: "结构占比",
      schedule: "明细表",
      saveSnapshot: "保存快照",
      savedToast: "已本地保存以便对比。",
      copyLink: "分享链接",
      copiedToast: "已复制带参数的链接。",
      exportCsv: "导出 CSV",
      embedCode: "嵌入代码",
      reset: "重置",
      compareTitle: "方案对比",
      compareEmpty: "保存至少一个计算结果即可在此并排对比。",
      clearSaved: "清空全部",
      disclaimer: "所有计算均在本地浏览器运行，仅供参考。税务、法律或医疗决策请咨询专业机构。",
      workedExamples: "典型算例",
      openStandalone: "独立页面",
    },
    games: { title: "脑力竞技场", subtitle: "无需安装，在浏览器中直接畅玩的逻辑与数理游戏。", playableLabel: "可交互", score: "得分", moves: "步数", reset: "重新开始", openStudio: "打开 3D 工作室" },
    puzzles: { title: "数学与逻辑谜题", subtitle: "配有思路提示与详细解析的经典数理挑战。", yourAnswer: "输入答案", check: "验证", correct: "回答正确！思路清晰。", incorrect: "再想想，可查看提示。", showHint: "显示提示", hideHint: "隐藏提示", showSolution: "显示解析", hideSolution: "隐藏解析" },
    faq: {
      heading: "常见问题",
      items: [
        { q: "我的输入数据会上传到服务器吗？", a: "不会，所有公式均在浏览器本地执行，保障隐私。" },
        { q: "可以分享带当前数值的页面吗？", a: "可以，点击“分享链接”即可复制包含所有参数 URL。" },
        { q: "支持哪些语言与地区格式？", a: "支持 12 种语言及对应的货币和数字格式化规则。" },
        { q: "汇率计算器使用实时参考汇率吗？", a: "是的，联网时通过服务端代理获取每日参考汇率并标注日期。" },
        { q: "支持导出数据表吗？", a: "支持一键导出 CSV 表格和本地保存多组对比。" },
        { q: "可以嵌入到外部网站吗？", a: "可以，通过 ?embed=1 嵌入干净的组件视图。" },
      ],
    },
    footer: { about: "关于", privacy: "隐私政策", terms: "条款与免责", tagline: "Functivo 全球工作台 · 本地精密计算引擎。" },
  },
  ru: {
    nav: { calculators: "Калькуляторы", puzzles: "Задачи", games: "Арена ума", studio3d: "3D-студия", saved: "Сохранённые", searchButton: "Поиск" },
    hero: {
      eyebrow: "Глобальная точность · 12 языков",
      title: "Финансовые, научные и практические калькуляторы мирового уровня.",
      subtitle: "Мгновенные расчёты в браузере с графиками платежей, диаграммами, ссылками с параметрами, математическими задачами и играми.",
      openCalculators: "Открыть калькуляторы",
      openGames: "Арена ума",
    },
    categories: { all: "Все инструменты", finance: "Финансы", currency: "Валюты и Форекс", scientific: "Наука и математика", travel: "Путешествия", construction: "Строительство", energy: "Энергетика", health: "Здоровье", publishing: "Сайты и издатели", tech: "ИТ, облако и ИИ", education: "Образование и учёба", practical: "Бюджеты и быт", datetime: "Дата и время", ecommerce: "E-commerce и продажи", trending: "Популярные" },
    workspace: {
      searchPlaceholder: "Поиск калькулятора или формулы...",
      noResults: "Подходящих калькуляторов не найдено.",
      inputs: "Входные данные",
      liveOutput: "Результаты",
      formula: "Математическая формула",
      breakdown: "Структура",
      schedule: "График расчёта",
      saveSnapshot: "Сохранить",
      savedToast: "Сохранено локально для сравнения.",
      copyLink: "Поделиться ссылкой",
      copiedToast: "Ссылка с параметрами скопирована.",
      exportCsv: "Экспорт CSV",
      embedCode: "Встроить",
      reset: "Сброс",
      compareTitle: "Сравнение расчётов",
      compareEmpty: "Сохраните хотя бы один расчёт, чтобы сравнить сценарии.",
      clearSaved: "Очистить",
      disclaimer: "Все вычисления выполняются локально в браузере. Проверяйте налоговые и юридические расчёты у специалистов.",
      workedExamples: "Разобранные примеры",
      openStandalone: "Отдельная страница",
    },
    games: { title: "Арена ума", subtitle: "Интерактивные игры на логику и устный счёт прямо в браузере.", playableLabel: "Интерактивно", score: "Счёт", moves: "Ходы", reset: "Сброс", openStudio: "Открыть 3D-студию" },
    puzzles: { title: "Математические задачи", subtitle: "Логические задачи с подсказками и пошаговыми решениями.", yourAnswer: "Ваш ответ", check: "Проверить", correct: "Верно! Отличное решение.", incorrect: "Пока неверно. Посмотрите подсказку.", showHint: "Показать подсказку", hideHint: "Скрыть подсказку", showSolution: "Показать решение", hideSolution: "Скрыть решение" },
    faq: {
      heading: "Частые вопросы",
      items: [
        { q: "Приватны ли мои расчёты?", a: "Да, все формулы выполняются локально в браузере." },
        { q: "Можно ли поделиться введёнными данными?", a: "Да, кнопка Поделиться копирует URL с вашими параметрами." },
        { q: "Сколько языков поддерживается?", a: "12 языков с региональным форматированием чисел и валют." },
        { q: "Актуальны ли курсы валют?", a: "Да, курсы загружаются через серверный прокси с датой обновления." },
        { q: "Можно ли выгрузить таблицу?", a: "Да, поддерживается экспорт в CSV." },
        { q: "Можно ли встроить калькулятор на сайт?", a: "Да, используйте iframe с параметром ?embed=1." },
      ],
    },
    footer: { about: "О проекте", privacy: "Конфиденциальность", terms: "Условия", tagline: "Functivo Global Workspace · Локальный движок вычислений." },
  },
  hi: {
    nav: { calculators: "कैलकुलेटर", puzzles: "पहेलियाँ", games: "ब्रेन एरिना", studio3d: "3D स्टूडियो", saved: "सहेजे गए", searchButton: "खोजें" },
    hero: {
      eyebrow: "वैश्विक सटीकता सूट · 12 भाषाएँ",
      title: "वैश्विक उपयोग के लिए सटीक वित्तीय, वैज्ञानिक और व्यावहारिक कैलकुलेटर।",
      subtitle: "अपने ब्राउज़र में तुरंत गणना करें—भुगतान तालिका, चार्ट, शेयर करने योग्य लिंक, गणित पहेलियाँ और इंटरैक्टिव गेम्स के साथ।",
      openCalculators: "कैलकुलेटर देखें",
      openGames: "ब्रेन एरिना खोलें",
    },
    categories: { all: "सभी उपकरण", finance: "वित्त", currency: "मुद्रा और फॉरेक्स", scientific: "विज्ञान और गणित", travel: "यात्रा", construction: "निर्माण", energy: "ऊर्जा और सौर", health: "स्वास्थ्य", publishing: "वेब और प्रकाशक", tech: "टेक और AI", education: "शिक्षा और अध्ययन", practical: "बजट और दैनिक", datetime: "तिथि और समय", ecommerce: "ई-कॉमर्स और बिक्री", trending: "ट्रेंडिंग" },
    workspace: {
      searchPlaceholder: "नाम या सूत्र से कैलकुलेटर खोजें...",
      noResults: "कोई कैलकुलेटर नहीं मिला।",
      inputs: "इनपुट",
      liveOutput: "लाइव परिणाम",
      formula: "गणितीय सूत्र",
      breakdown: "विजुअल विवरण",
      schedule: "अनुमानित तालिका",
      saveSnapshot: "सहेजें",
      savedToast: "तुलना के लिए स्थानीय रूप से सहेजा गया।",
      copyLink: "लिंक साझा करें",
      copiedToast: "इनपुट सहित लिंक कॉपी हो गया।",
      exportCsv: "CSV निर्यात",
      embedCode: "एम्बेड",
      reset: "रीसेट",
      compareTitle: "सहेजे गए परिणामों की तुलना",
      compareEmpty: "तुलना करने के लिए कम से कम एक परिणाम सहेजें।",
      clearSaved: "सभी हटाएँ",
      disclaimer: "सभी गणनाएँ आपके ब्राउज़र में स्थानीय रूप से चलती हैं। कर या चिकित्सा निर्णय विशेषज्ञ से सत्यापित करें।",
      workedExamples: "हल किए गए उदाहरण",
      openStandalone: "समर्पित पृष्ठ",
    },
    games: { title: "ब्रेन एरिना", subtitle: "सीधे ब्राउज़र में चलने वाले तर्क और गणित के खेल।", playableLabel: "इंटरैक्टिव", score: "स्कोर", moves: "चालें", reset: "रीसेट", openStudio: "3D स्टूडियो खोलें" },
    puzzles: { title: "गणित और तर्क पहेलियाँ", subtitle: "संकेत और पूर्ण व्याख्या के साथ रोचक पहेलियाँ।", yourAnswer: "अपना उत्तर लिखें", check: "जाँचें", correct: "सही उत्तर! शानदार तर्क।", incorrect: "अभी सही नहीं है। संकेत देखें।", showHint: "संकेत दिखाएँ", hideHint: "संकेत छिपाएँ", showSolution: "हल दिखाएँ", hideSolution: "हल छिपाएँ" },
    faq: {
      heading: "अक्सर पूछे जाने वाले प्रश्न",
      items: [
        { q: "क्या मेरा डेटा निजी रहता है?", a: "हाँ, सभी गणनाएँ आपके ब्राउज़र में ही होती हैं।" },
        { q: "क्या मैं अपने इनपुट के साथ लिंक साझा कर सकता हूँ?", a: "हाँ, लिंक साझा करें बटन आपके मानों सहित URL कॉपी करता है।" },
        { q: "कितनी भाषाएँ उपलब्ध हैं?", a: "क्षेत्रीय संख्या और मुद्रा प्रारूप सहित 12 भाषाएँ।" },
        { q: "क्या मुद्रा दरें लाइव हैं?", a: "हाँ, सर्वर प्रॉक्सी से दैनिक संदर्भ दरें प्राप्त होती हैं।" },
        { q: "क्या डेटा CSV में डाउनलोड हो सकता है?", a: "हाँ, आप तालिका को CSV में निर्यात कर सकते हैं।" },
        { q: "क्या इन्हें वेबसाइट में एम्बेड किया जा सकता है?", a: "हाँ, ?embed=1 के साथ iframe कोड उपलब्ध है।" },
      ],
    },
    footer: { about: "परिचय", privacy: "गोपनीयता", terms: "नियम व अस्वीकरण", tagline: "Functivo Global Workspace · स्थानीय सटीक गणना इंजन।" },
  },
  ja: {
    nav: { calculators: "計算ツール", puzzles: "数学パズル", games: "ブレインアリーナ", studio3d: "3Dスタジオ", saved: "保存済み", searchButton: "検索" },
    hero: {
      eyebrow: "グローバル精密スイート · 12言語対応",
      title: "世界基準の精度を備えた金融・科学・実務計算プラットフォーム。",
      subtitle: "償還表やグラフ、入力値を保持する共有リンク、数学パズル、論理ゲームまでブラウザ上で即座に実行できます。",
      openCalculators: "計算ツールを開く",
      openGames: "ブレインアリーナへ",
    },
    categories: { all: "すべて", finance: "金融・投資", currency: "為替・FX", scientific: "科学・数学", travel: "旅行・移動", construction: "建築・実務", energy: "エネルギー・電力", health: "健康", publishing: "Web・収益化", tech: "IT・クラウド・AI", education: "教育・学習", practical: "家計・実務", datetime: "日時・時間", ecommerce: "EC・小売・売上", trending: "人気ツール" },
    workspace: {
      searchPlaceholder: "計算ツール名や数式で検索...",
      noResults: "該当する計算ツールが見つかりません。",
      inputs: "入力項目",
      liveOutput: "リアルタイム結果",
      formula: "計算式",
      breakdown: "構成グラフ",
      schedule: "推移表",
      saveSnapshot: "保存",
      savedToast: "比較用にローカル保存しました。",
      copyLink: "リンクを共有",
      copiedToast: "入力値付きURLをコピーしました。",
      exportCsv: "CSV出力",
      embedCode: "埋め込み",
      reset: "リセット",
      compareTitle: "保存した計算の比較",
      compareEmpty: "比較するには少なくとも1つの計算結果を保存してください。",
      clearSaved: "すべて削除",
      disclaimer: "計算はブラウザ内でローカル実行されます。税務・法務・医療の最終判断は専門家へご確認ください。",
      workedExamples: "計算例",
      openStandalone: "専用ページ",
    },
    games: { title: "ブレインアリーナ", subtitle: "ブラウザでそのまま遊べる論理・暗算・戦略ゲーム。", playableLabel: "プレイ可能", score: "スコア", moves: "手数", reset: "リセット", openStudio: "3Dスタジオを開く" },
    puzzles: { title: "数学・論理パズル", subtitle: "ヒントと丁寧な解説付きの思考チャレンジ。", yourAnswer: "解答を入力", check: "判定", correct: "正解です！見事な解法です。", incorrect: "不正解です。ヒントを確認してください。", showHint: "ヒントを見る", hideHint: "ヒントを隠す", showSolution: "解説を見る", hideSolution: "解説を隠す" },
    faq: {
      heading: "よくある質問",
      items: [
        { q: "入力データのプライバシーは守られますか？", a: "はい。すべての計算はブラウザ内で完結し、外部へ送信されません。" },
        { q: "入力値を含めたURLを共有できますか？", a: "はい。「リンクを共有」で現在の入力条件を保持したURLをコピーできます。" },
        { q: "何言語に対応していますか？", a: "12言語に対応し、各地域の数値・通貨表記を自動調整します。" },
        { q: "為替レートは最新ですか？", a: "はい。日次の基準レートをサーバー経由で取得し基準日を表示します。" },
        { q: "CSVで出力できますか？", a: "はい。推移表や計算結果をCSVで保存できます。" },
        { q: "外部サイトへ埋め込めますか？", a: "はい。?embed=1 を使ったiframe埋め込みに対応しています。" },
      ],
    },
    footer: { about: "概要", privacy: "プライバシー", terms: "利用規約・免責", tagline: "Functivo Global Workspace · ローカル高精度計算エンジン。" },
  },
};
