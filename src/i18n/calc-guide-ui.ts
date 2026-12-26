import type { LocaleCode } from "@/i18n/translations";

export interface CalcGuideInput {
  title: string;
  description: string;
  categoryLabel: string;
  formula: string;
  fieldLabels: string[];
  hasSchedule: boolean;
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

interface CalcGuideTemplates {
  guideHeading: string;
  guideBadge: string;
  aboutTitle: string;
  aboutBody: (d: CalcGuideInput) => string;
  stepsTitle: string;
  stepsIntro: (d: CalcGuideInput) => string;
  stepsClosing: (d: CalcGuideInput) => string;
  resultsTitle: string;
  resultsBody: (d: CalcGuideInput) => string;
  formulaLabel: string;
  faqHeading: string;
  faqs: (d: CalcGuideInput) => { q: string; a: string }[];
}

function joinFields(fields: string[], sep = ", "): string {
  return fields.slice(0, 8).join(sep);
}

const GUIDE_TEMPLATES: Record<LocaleCode, CalcGuideTemplates> = {
  en: {
    guideHeading: "How to Use This Calculator",
    guideBadge: "Practical Guide",
    aboutTitle: "Overview & Purpose",
    aboutBody: (d) =>
      `${d.title} is part of the ${d.categoryLabel} toolkit on Functivo. ${d.description} Every update recalculates instantly in your browser using deterministic math so you can evaluate options with confidence.`,
    stepsTitle: "How to Enter Your Data",
    stepsIntro: (d) =>
      `Complete or adjust the following fields for ${d.title}:`,
    stepsClosing: () =>
      "Leave defaults to preview an example scenario, or use Compare Scenario to test alternative inputs side by side.",
    resultsTitle: "Reading Results & Making Decisions",
    resultsBody: (d) =>
      `Focus first on the highlighted primary result, then review the supporting breakdown${d.hasSchedule ? " and detailed table" : ""} to see how each input impacts the final outcome. You can save snapshots, download a branded report image, or share a direct link containing your exact values.`,
    formulaLabel: "Formula Used",
    faqHeading: "Frequently Asked Questions",
    faqs: (d) => [
      {
        q: `How is ${d.title} calculated?`,
        a: `It takes your entered values (${joinFields(d.fieldLabels)}) and runs them immediately in your browser using the standard formula: ${d.formula}. Results update in real time whenever any input changes.`,
      },
      {
        q: `What mathematical formula does ${d.title} use?`,
        a: `${d.title} applies the formula ${d.formula}. All calculations run deterministically without rounding intermediate steps, making it reliable for planning and comparison.`,
      },
      {
        q: `Is the data I enter in ${d.title} kept private?`,
        a: `Yes. Every calculation executes locally inside your browser—none of your numbers are uploaded to a server or tied to an account. Saved snapshots and recent history remain strictly in your device storage.`,
      },
    ],
  },
  ar: {
    guideHeading: "دليل الاستخدام والشرح العملي",
    guideBadge: "شرح مبسّط",
    aboutTitle: "نبذة عن وظيفة الحاسبة",
    aboutBody: (d) =>
      `تندرج «${d.title}» ضمن قسم ${d.categoryLabel} في منصة Functivo. ${d.description} تتم جميع الحسابات لحظياً داخل متصفحك بمعادلات دقيقة لمساعدتك على تقييم خياراتك بوضوح.`,
    stepsTitle: "خطوات إدخال البيانات",
    stepsIntro: (d) =>
      `أدخل القيم المناسبة لحالتك في الحقول التالية داخل ${d.title}:`,
    stepsClosing: () =>
      "يمكنك تعديل القيم الافتراضية مباشرة أو الضغط على «مقارنة سيناريو» لاختبار بديلين جنباً إلى جنب.",
    resultsTitle: "كيفية قراءة النتائج واتخاذ القرار",
    resultsBody: (d) =>
      `ابدأ بقراءة النتيجة الأساسية المميّزة، ثم راجع التوزيع التفصيلي${d.hasSchedule ? " والجدول المرفق" : ""} لفهم أثر كل مدخل على الإجمالي. يمكنك حفظ لقطة للنتيجة أو تحميل تقرير مصوّر أو مشاركة رابط مباشر يحمل نفس الأرقام.`,
    formulaLabel: "المعادلة المستخدمة",
    faqHeading: "الأسئلة الشائعة",
    faqs: (d) => [
      {
        q: `كيف يتم حساب ${d.title}؟`,
        a: `تعتمد الحاسبة على القيم التي تدخلها (${joinFields(d.fieldLabels, "، ")}) وتطبّق عليها المعادلة: ${d.formula}، مع تحديث فوري للنتائج بمجرد تعديل أي رقم.`,
      },
      {
        q: `ما هي المعادلة الرياضية المستخدمة في ${d.title}؟`,
        a: `تستخدم الحاسبة المعادلة الدقيقة: ${d.formula}. تُجرى العمليات محلياً دون تقريب مبكر للقيم الوسيطة لضمان دقة التخطيط والمقارنة.`,
      },
      {
        q: `هل البيانات المدخلة في ${d.title} محفوظة بخصوصية؟`,
        a: `نعم. جميع الحسابات تُنفَّذ داخل متصفحك مباشرة دون إرسال أي أرقام إلى الخادم أو طلب إنشاء حساب، كما تبقى اللقطات المحفوظة وسجل الاستخدام على جهازك فقط.`,
      },
    ],
  },
  es: {
    guideHeading: "Cómo usar esta calculadora",
    guideBadge: "Guía práctica",
    aboutTitle: "Descripción y propósito",
    aboutBody: (d) =>
      `${d.title} forma parte de la categoría ${d.categoryLabel} en Functivo. ${d.description} Todos los resultados se calculan al instante en tu navegador con fórmulas precisas.`,
    stepsTitle: "Cómo introducir los datos",
    stepsIntro: (d) => `Completa o ajusta los siguientes campos en ${d.title}:`,
    stepsClosing: () =>
      "Puedes usar los valores predeterminados como ejemplo o activar Comparar escenario para evaluar dos opciones lado a lado.",
    resultsTitle: "Cómo interpretar los resultados",
    resultsBody: (d) =>
      `Revisa primero el resultado principal destacado y luego consulta el desglose${d.hasSchedule ? " y la tabla de resumen" : ""} para tomar decisiones informadas. También puedes descargar un informe en imagen o compartir el enlace directo con tus valores.`,
    formulaLabel: "Fórmula utilizada",
    faqHeading: "Preguntas frecuentes",
    faqs: (d) => [
      {
        q: `¿Cómo se calcula ${d.title}?`,
        a: `Utiliza los valores introducidos (${joinFields(d.fieldLabels)}) y aplica en tiempo real la fórmula: ${d.formula}.`,
      },
      {
        q: `¿Qué fórmula usa ${d.title}?`,
        a: `Esta herramienta emplea la fórmula matemática: ${d.formula}, garantizando precisión en cada actualización.`,
      },
      {
        q: `¿Mis datos en ${d.title} son privados?`,
        a: `Sí. Todo el cálculo se ejecuta localmente en tu navegador sin enviar datos a ningún servidor ni requerir una cuenta.`,
      },
    ],
  },
  fr: {
    guideHeading: "Guide d’utilisation pratique",
    guideBadge: "Mode d’emploi",
    aboutTitle: "Présentation et objectif",
    aboutBody: (d) =>
      `${d.title} appartient à la catégorie ${d.categoryLabel} sur Functivo. ${d.description} Chaque calcul est exécuté instantanément dans votre navigateur.`,
    stepsTitle: "Comment saisir vos données",
    stepsIntro: (d) => `Renseignez ou modifiez les champs suivants pour ${d.title} :`,
    stepsClosing: () =>
      "Testez librement les valeurs par défaut ou activez Comparer un scénario pour confronter deux hypothèses côte à côte.",
    resultsTitle: "Lire les résultats et décider",
    resultsBody: (d) =>
      `Observez d’abord l’indicateur principal, puis analysez la répartition${d.hasSchedule ? " et le tableau détaillé" : ""}. Vous pouvez enregistrer un instantané, télécharger un rapport image ou partager le lien paramétré.`,
    formulaLabel: "Formule utilisée",
    faqHeading: "Questions fréquentes",
    faqs: (d) => [
      {
        q: `Comment fonctionne le calcul de ${d.title} ?`,
        a: `Le calculateur traite vos entrées (${joinFields(d.fieldLabels)}) en temps réel à l’aide de la formule : ${d.formula}.`,
      },
      {
        q: `Quelle formule mathématique utilise ${d.title} ?`,
        a: `L’outil applique la formule ${d.formula} directement dans votre navigateur pour des résultats fiables et reproductibles.`,
      },
      {
        q: `Mes données saisies dans ${d.title} restent-elles confidentielles ?`,
        a: `Oui. Tous les calculs sont réalisés localement sur votre appareil, sans envoi de vos chiffres vers un serveur.`,
      },
    ],
  },
  de: {
    guideHeading: "So verwenden Sie diesen Rechner",
    guideBadge: "Praxisleitfaden",
    aboutTitle: "Überblick & Funktion",
    aboutBody: (d) =>
      `${d.title} gehört zur Kategorie ${d.categoryLabel} auf Functivo. ${d.description} Alle Berechnungen erfolgen sofort im Browser.`,
    stepsTitle: "Eingabeschritte",
    stepsIntro: (d) => `Passen Sie die folgenden Felder für ${d.title} an:`,
    stepsClosing: () =>
      "Nutzen Sie die Standardwerte als Beispiel oder aktivieren Sie Szenario vergleichen für einen direkten Vergleich.",
    resultsTitle: "Ergebnisse richtig deuten",
    resultsBody: (d) =>
      `Prüfen Sie zunächst das hervorgehobene Hauptergebnis und anschließend die Aufschlüsselung${d.hasSchedule ? " sowie die Übersichtstabelle" : ""}. Ergebnisse lassen sich als Berichtsbild speichern oder per Direktlink teilen.`,
    formulaLabel: "Verwendete Formel",
    faqHeading: "Häufig gestellte Fragen",
    faqs: (d) => [
      {
        q: `Wie wird ${d.title} berechnet?`,
        a: `Der Rechner verwendet Ihre Eingaben (${joinFields(d.fieldLabels)}) und wendet sofort die Formel ${d.formula} an.`,
      },
      {
        q: `Welche Formel nutzt ${d.title}?`,
        a: `Es gilt die mathematische Formel: ${d.formula}. Jede Änderung aktualisiert das Ergebnis in Echtzeit.`,
      },
      {
        q: `Bleiben meine Eingaben in ${d.title} privat?`,
        a: `Ja. Die Berechnung läuft vollständig lokal in Ihrem Browser, ohne Übertragung Ihrer Zahlen an einen Server.`,
      },
    ],
  },
  pt: {
    guideHeading: "Como usar esta calculadora",
    guideBadge: "Guia prático",
    aboutTitle: "Visão geral e objetivo",
    aboutBody: (d) =>
      `${d.title} faz parte da categoria ${d.categoryLabel} na Functivo. ${d.description} Todos os cálculos são feitos instantaneamente no navegador.`,
    stepsTitle: "Passos para preencher os dados",
    stepsIntro: (d) => `Preencha ou ajuste os seguintes campos em ${d.title}:`,
    stepsClosing: () =>
      "Use os valores padrão como exemplo ou clique em Comparar cenário para avaliar duas opções lado a lado.",
    resultsTitle: "Como interpretar os resultados",
    resultsBody: (d) =>
      `Observe primeiro o resultado principal e depois confira o detalhamento${d.hasSchedule ? " e a tabela completa" : ""} para tomar decisões mais seguras. Você pode baixar um relatório em imagem ou compartilhar o link direto.`,
    formulaLabel: "Fórmula utilizada",
    faqHeading: "Perguntas frequentes",
    faqs: (d) => [
      {
        q: `Como ${d.title} é calculado?`,
        a: `Os dados informados (${joinFields(d.fieldLabels)}) são processados em tempo real pela fórmula: ${d.formula}.`,
      },
      {
        q: `Qual fórmula ${d.title} utiliza?`,
        a: `A calculadora aplica exatamente a fórmula matemática: ${d.formula}.`,
      },
      {
        q: `Meus dados em ${d.title} ficam protegidos?`,
        a: `Sim. Todos os cálculos ocorrem localmente no seu navegador, sem enviar números para servidores externos.`,
      },
    ],
  },
  "pt-pt": {
    guideHeading: "Como utilizar esta calculadora",
    guideBadge: "Guia prático",
    aboutTitle: "Resumo e finalidade",
    aboutBody: (d) =>
      `${d.title} integra a categoria ${d.categoryLabel} na Functivo. ${d.description} Todos os cálculos decorrem de imediato no navegador.`,
    stepsTitle: "Passos para introduzir os dados",
    stepsIntro: (d) => `Preencha ou ajuste os seguintes campos em ${d.title}:`,
    stepsClosing: () =>
      "Pode usar os valores predefinidos como exemplo ou ativar Comparar cenário para comparar duas hipóteses lado a lado.",
    resultsTitle: "Como ler os resultados",
    resultsBody: (d) =>
      `Analise primeiro o resultado principal e depois a discriminação${d.hasSchedule ? " e a tabela de resumo" : ""}. Pode transferir o relatório em imagem ou partilhar a ligação direta.`,
    formulaLabel: "Fórmula utilizada",
    faqHeading: "Perguntas frequentes",
    faqs: (d) => [
      {
        q: `Como é calculado ${d.title}?`,
        a: `Os valores introduzidos (${joinFields(d.fieldLabels)}) são calculados em tempo real com a fórmula: ${d.formula}.`,
      },
      {
        q: `Que fórmula usa ${d.title}?`,
        a: `Esta calculadora aplica a fórmula matemática: ${d.formula}.`,
      },
      {
        q: `Os dados inseridos em ${d.title} são privados?`,
        a: `Sim. Todos os cálculos são efetuados localmente no seu navegador, sem envio de dados para um servidor.`,
      },
    ],
  },
  tr: {
    guideHeading: "Bu Hesaplayıcı Nasıl Kullanılır?",
    guideBadge: "Pratik Rehber",
    aboutTitle: "Genel Bakış ve Amaç",
    aboutBody: (d) =>
      `${d.title}, Functivo platformundaki ${d.categoryLabel} kategorisinde yer alır. ${d.description} Tüm hesaplamalar tarayıcınızda anında yapılır.`,
    stepsTitle: "Veri Giriş Adımları",
    stepsIntro: (d) => `${d.title} için aşağıdaki alanları doldurun veya düzenleyin:`,
    stepsClosing: () =>
      "Varsayılan değerlerle örnek sonucu görebilir veya Senaryo Karşılaştır ile iki seçeneği yan yana test edebilirsiniz.",
    resultsTitle: "Sonuçları Okuma ve Karar Verme",
    resultsBody: (d) =>
      `Önce öne çıkan ana sonuca, ardından dağılım${d.hasSchedule ? " ve özet tabloya" : ""} göz atın. Sonucu rapor görseli olarak indirebilir veya doğrudan bağlantıyı paylaşabilirsiniz.`,
    formulaLabel: "Kullanılan Formül",
    faqHeading: "Sıkça Sorulan Sorular",
    faqs: (d) => [
      {
        q: `${d.title} nasıl hesaplanır?`,
        a: `Girdiğiniz değerler (${joinFields(d.fieldLabels)}) şu formülle gerçek zamanlı olarak hesaplanır: ${d.formula}.`,
      },
      {
        q: `${d.title} hangi formülü kullanır?`,
        a: `Bu araç ${d.formula} matematiksel formülünü uygular ve her değişiklikte sonucu anında günceller.`,
      },
      {
        q: `${d.title} içine girdiğim veriler gizli mi?`,
        a: `Evet. Tüm işlemler doğrudan tarayıcınızda yerel olarak yapılır; verileriniz sunucuya gönderilmez.`,
      },
    ],
  },
  zh: {
    guideHeading: "使用指南与实操说明",
    guideBadge: "实用指南",
    aboutTitle: "工具简介",
    aboutBody: (d) =>
      `“${d.title}”隶属于 Functivo 的${d.categoryLabel}分类。${d.description} 所有计算均在浏览器本地实时完成。`,
    stepsTitle: "输入步骤",
    stepsIntro: (d) => `请填写或调整“${d.title}”中的以下参数：`,
    stepsClosing: () =>
      "您可以直接查看默认示例，或点击“对比方案”并排测试两组不同参数。",
    resultsTitle: "解读结果与决策建议",
    resultsBody: (d) =>
      `建议先查看高亮的核心指标，再结合构成明细${d.hasSchedule ? "与汇总表格" : ""}评估各项因素的影响。您还可以下载报告图片或复制包含当前数值的直达链接。`,
    formulaLabel: "计算公式",
    faqHeading: "常见问题",
    faqs: (d) => [
      {
        q: `${d.title}是如何计算的？`,
        a: `系统会根据您输入的参数（${joinFields(d.fieldLabels, "、")}），按公式 ${d.formula} 在浏览器中实时计算结果。`,
      },
      {
        q: `${d.title}使用了什么数学公式？`,
        a: `该计算器采用公式：${d.formula}。修改任意输入时，所有结果都会即时更新。`,
      },
      {
        q: `我在${d.title}中输入的数据会保密吗？`,
        a: `会。所有计算均在您的设备浏览器本地执行，不会将您的数值上传至服务器，也无需注册账号。`,
      },
    ],
  },
  ru: {
    guideHeading: "Руководство по использованию",
    guideBadge: "Практический гид",
    aboutTitle: "Назначение калькулятора",
    aboutBody: (d) =>
      `${d.title} входит в раздел «${d.categoryLabel}» на платформе Functivo. ${d.description} Все вычисления выполняются мгновенно в вашем браузере.`,
    stepsTitle: "Как ввести данные",
    stepsIntro: (d) => `Заполните или измените следующие поля для «${d.title}»:`,
    stepsClosing: () =>
      "Используйте значения по умолчанию как пример или включите «Сравнить сценарий» для сопоставления двух вариантов рядом.",
    resultsTitle: "Как читать результаты",
    resultsBody: (d) =>
      `Сначала изучите основной выделенный показатель, затем посмотрите структуру${d.hasSchedule ? " и подробную таблицу" : ""}. Итог можно скачать в виде отчёта или отправить ссылкой с вашими числами.`,
    formulaLabel: "Используемая формула",
    faqHeading: "Часто задаваемые вопросы",
    faqs: (d) => [
      {
        q: `Как рассчитывается ${d.title}?`,
        a: `Калькулятор принимает ваши значения (${joinFields(d.fieldLabels)}) и в реальном времени применяет формулу: ${d.formula}.`,
      },
      {
        q: `Какая формула используется в ${d.title}?`,
        a: `Применяется математическая формула: ${d.formula}. При изменении любого параметра результат обновляется сразу.`,
      },
      {
        q: `Сохраняются ли мои данные в ${d.title} конфиденциально?`,
        a: `Да. Все расчёты происходят локально в браузере — ваши числа не отправляются на сервер и не привязываются к аккаунту.`,
      },
    ],
  },
  hi: {
    guideHeading: "इस कैलकुलेटर का उपयोग कैसे करें",
    guideBadge: "व्यावहारिक गाइड",
    aboutTitle: "परिचय और उद्देश्य",
    aboutBody: (d) =>
      `${d.title} Functivo की ${d.categoryLabel} श्रेणी का हिस्सा है। ${d.description} सभी गणनाएँ आपके ब्राउज़र में तुरंत पूरी होती हैं।`,
    stepsTitle: "डेटा दर्ज करने के चरण",
    stepsIntro: (d) => `${d.title} के लिए निम्न फ़ील्ड भरें या बदलें:`,
    stepsClosing: () =>
      "डिफ़ॉल्ट मानों को उदाहरण के रूप में देखें या दो विकल्पों की तुलना के लिए परिदृश्य तुलना चालू करें।",
    resultsTitle: "परिणाम समझें और निर्णय लें",
    resultsBody: (d) =>
      `सबसे पहले मुख्य हाइलाइट किए गए परिणाम को देखें, फिर विभाजन${d.hasSchedule ? " और विस्तृत तालिका" : ""} का विश्लेषण करें। आप रिपोर्ट छवि डाउनलोड कर सकते हैं या मानों सहित लिंक साझा कर सकते हैं।`,
    formulaLabel: "प्रयुक्त सूत्र",
    faqHeading: "अक्सर पूछे जाने वाले प्रश्न",
    faqs: (d) => [
      {
        q: `${d.title} की गणना कैसे की जाती है?`,
        a: `यह आपके दर्ज मानों (${joinFields(d.fieldLabels)}) को सूत्र ${d.formula} का उपयोग करके तुरंत ब्राउज़र में गणना करता है।`,
      },
      {
        q: `${d.title} में कौन-सा सूत्र उपयोग होता है?`,
        a: `इस कैलकुलेटर में सूत्र ${d.formula} लागू होता है, और किसी भी इनपुट के बदलते ही परिणाम अपडेट हो जाता है।`,
      },
      {
        q: `क्या ${d.title} में दर्ज मेरा डेटा सुरक्षित और निजी है?`,
        a: `हाँ। सभी गणनाएँ पूरी तरह आपके ब्राउज़र में स्थानीय रूप से होती हैं और आपका कोई भी डेटा सर्वर पर नहीं भेजा जाता।`,
      },
    ],
  },
  ja: {
    guideHeading: "この計算ツールの使い方",
    guideBadge: "実践ガイド",
    aboutTitle: "概要と用途",
    aboutBody: (d) =>
      `「${d.title}」は Functivo の「${d.categoryLabel}」カテゴリに含まれる計算ツールです。${d.description} すべての計算はブラウザ内で即座に実行されます。`,
    stepsTitle: "入力手順",
    stepsIntro: (d) => `「${d.title}」では以下の項目を入力または調整してください。`,
    stepsClosing: () =>
      "初期値はサンプルとしてそのまま確認でき、「シナリオ比較」で2つの条件を並べて比べることもできます。",
    resultsTitle: "結果の見方と判断のポイント",
    resultsBody: (d) =>
      `まずハイライトされた主要結果を確認し、続けて内訳${d.hasSchedule ? "や集計テーブル" : ""}で各条件の影響を把握してください。レポート画像の保存や入力値付きリンクの共有にも対応しています。`,
    formulaLabel: "使用されている計算式",
    faqHeading: "よくある質問",
    faqs: (d) => [
      {
        q: `${d.title}はどのように計算されますか？`,
        a: `入力された値（${joinFields(d.fieldLabels, "、")}）をもとに、計算式 ${d.formula} をブラウザ内でリアルタイムに適用して算出します。`,
      },
      {
        q: `${d.title}で使われている数式は何ですか？`,
        a: `計算式は ${d.formula} です。入力を変更するとすべての結果が即座に更新されます。`,
      },
      {
        q: `${d.title}に入力したデータは安全ですか？`,
        a: `はい。計算はすべてお使いのブラウザ内でローカルに処理され、数値が外部サーバーへ送信されることはありません。`,
      },
    ],
  },
};

export function buildCalcGuideContent(locale: LocaleCode, input: CalcGuideInput): CalcGuideContent {
  const t = GUIDE_TEMPLATES[locale] || GUIDE_TEMPLATES.en;
  return {
    guideHeading: t.guideHeading,
    guideBadge: t.guideBadge,
    aboutTitle: t.aboutTitle,
    aboutBody: t.aboutBody(input),
    stepsTitle: t.stepsTitle,
    stepsIntro: t.stepsIntro(input),
    stepsItems: input.fieldLabels,
    stepsClosing: t.stepsClosing(input),
    resultsTitle: t.resultsTitle,
    resultsBody: t.resultsBody(input),
    formulaLabel: t.formulaLabel,
    faqHeading: t.faqHeading,
    faqs: t.faqs(input),
  };
}
