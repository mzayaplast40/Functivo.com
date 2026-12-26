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

const KEYS = [
  "fx-saved",
  "fx-favorites",
  "fx-recent",
  "fx-search-history",
  "fx-daily-players",
  "fx-theme",
  "fx-currency",
];

const CONTACT_EMAIL = "contact@functivo.com";

const BY_LOCALE: Record<LocaleCode, LegalUiCopy> = {
  en: {
    about: {
      sections: [
        { heading: "Platform Overview", body: "Functivo brings together 326 precision calculators across 14 practical domains, 125 math and logic puzzles, and 80 playable Brain Arena games in a single multilingual workspace supporting 12 world languages." },
        { heading: "Browser-First Design", body: "Every calculation executes locally inside your browser using deterministic formulas. You can bookmark parameters via shareable URLs, export schedules as CSV, print clean reports, and embed tools without creating an account." },
        { heading: "Reference Data Transparency", body: "Currency converters display the reference rate provider and observation date when online, and fall back gracefully when offline. All tax, legal, medical, engineering, and investment tools are for planning and educational clarity." },
        { heading: "Contact Us", body: "For technical inquiries, formula verification feedback, accessibility reports, or partnership requests, please reach out to our team via our official email address below." },
      ],
      contactEmailLabel: "Official Contact Email",
      contactEmail: CONTACT_EMAIL,
    },
    privacy: {
      sections: [
        { heading: "Zero Server Upload of Calculator Inputs (Client-Side)", body: "Your financial, health, travel, and personal planning values remain exclusively inside your browser. All calculator formulas run client-side and are never transmitted to or stored on our servers or application databases." },
        { heading: "Advertising & Cookies", body: "To keep Functivo free in the future, this site may use third-party advertising services such as Google AdSense. Google and its partners use cookies—including the DoubleClick DART cookie—to serve relevant advertisements based on a user’s prior visits to this website and other sites on the Internet. Users may opt out of personalized advertising at any time through Google’s Ads Settings." },
        { heading: "Global Privacy Rights (GDPR / CCPA)", body: "Under the EU General Data Protection Regulation (GDPR) and the California Consumer Privacy Act (CCPA), you have the right to know what data is processed, request deletion, and opt out of personalized advertising. Functivo does not sell personal information and processes calculator inputs solely on your device." },
        { heading: "Local Browser Storage", body: "Saved calculation snapshots, favorite tools, recent history, theme preference, selected currency, and Brain Arena daily challenge profiles are kept exclusively in your browser localStorage. Clearing site data removes them immediately." },
        { heading: "External Reference Requests", body: "Only the live exchange rate endpoint requests daily public reference FX quotes without sending any personal calculator values or account identifiers." },
      ],
      storageLabel: "Local storage keys used in this browser",
      storageKeys: KEYS,
      adsOptOutLabel: "Manage or Opt Out via Google Ads Settings",
      adsPolicyLabel: "How Google uses cookies in advertising",
      lastUpdatedLabel: "Last updated: December 2026",
    },
    terms: {
      sections: [
        { heading: "Financial, Medical & Engineering Disclaimer", body: "All calculator outputs, schedules, puzzle explanations, and conversion estimates on Functivo are provided strictly for educational, estimation, and planning purposes. They do not constitute licensed financial, investment, tax, legal, medical, health, or structural engineering advice and are not a substitute for consultation with a qualified professional." },
        { heading: "Independent Verification", body: "Always verify critical decisions—such as loan contracts, investment allocations, tax filings, medical or nutrition plans, electrical wiring, structural steel sizing, visa stay limits, and trade executions—with licensed professionals or official authorities." },
        { heading: "Availability & Accuracy", body: "Formulas are carefully verified against published standards (such as WHO, W3C WCAG, NOAA, ASTM/ISO, and CFA conventions), but third-party reference rates and local regulations can change without notice." },
        { heading: "Embedded Widgets & Attribution", body: "Publishers and bloggers may embed Functivo calculators using our Embed Customizer provided the “Powered by Functivo” attribution link remains visible and unaltered." },
      ],
      lastUpdatedLabel: "Last updated: December 2026",
    },
  },
  ar: {
    about: {
      sections: [
        { heading: "نبذة عن المنصة", body: "تجمع منصة Functivo بين 326 حاسبة دقيقة عبر 14 تخصصًا عمليًا، و125 لغزًا في الرياضيات والمنطق، و80 لعبة تفاعلية في ساحة الألعاب ضمن واجهة موحدة تدعم 12 لغة عالمية مع دعم كامل لاتجاه RTL للعربية." },
        { heading: "تشغيل فوري داخل المتصفح", body: "تعمل جميع المعادلات محليًا داخل متصفحك دون الحاجة لإنشاء حساب. يمكنك مشاركة رابط الحالة مع المدخلات، وتصدير الجداول بصيغة CSV، وطباعة النتائج بشكل مرتب، وحفظ السيناريوهات للمقارنة." },
        { heading: "شفافية بيانات المراجع", body: "تعرض أدوات العملات مصدر سعر الصرف وتاريخه المرجعي عند توفر الاتصال، وتظل جميع النتائج المالية والصحية والهندسية والضريبية لأغراض التخطيط والتوضيح التعليمي." },
        { heading: "تواصل معنا (Contact Us)", body: "للاستفسارات التقنية أو ملاحظات مراجعة المعادلات أو تقارير سهولة الوصول أو طلبات الشراكة والتعاون، يسعدنا تواصلك المباشر عبر البريد الإلكتروني الرسمي أدناه." },
      ],
      contactEmailLabel: "البريد الإلكتروني الرسمي للتواصل",
      contactEmail: CONTACT_EMAIL,
    },
    privacy: {
      sections: [
        { heading: "خصوصية المدخلات الحسابية (معالجة محلية في المتصفح)", body: "تبقى كافة بياناتك المالية والصحية والعملية داخل جهازك فقط؛ إذ تُنفَّذ جميع العمليات الحسابية محليًا في المتصفح (Client-Side) دون إرسالها أو تخزينها على خوادمنا أو أي قاعدة بيانات خارجية." },
        { heading: "الإعلانات وملفات تعريف الارتباط (Advertising & Cookies)", body: "قد يستخدم الموقع مستقبلاً خدمات إعلانية من أطراف ثالثة مثل Google AdSense للحفاظ على مجانية المنصة. تستخدم Google وشركاؤها ملفات تعريف الارتباط (بما في ذلك ملف تعريف الارتباط DART) لعرض إعلانات ملائمة بناءً على زيارات المستخدم السابقة لهذا الموقع أو لمواقع أخرى عبر الإنترنت. يمكنك في أي وقت تعطيل الإعلانات المخصصة من خلال إعدادات إعلانات Google." },
        { heading: "حقوق الخصوصية العالمية (GDPR / CCPA)", body: "وفقاً للائحة العامة لحماية البيانات (GDPR) وقانون خصوصية المستهلك في كاليفورنيا (CCPA)، يحق لك معرفة البيانات المعالجة وحذفها وإلغاء الاشتراك في الإعلانات المخصصة. لا تقوم منصة Functivo ببيع البيانات الشخصية ولا تجمع مدخلات الحاسبات." },
        { heading: "التخزين المحلي داخل المتصفح", body: "تُحفَظ اللقطات المحفوظة، والمفضلة، وسجل البحث والوصول الأخير، وتفضيل المظهر الداكن/الفاتح، والعملة المختارة، ونتائج التحدي اليومي محليًا عبر localStorage، ويمكنك مسحها في أي وقت من إعدادات المتصفح أو من صفحة المحفوظات." },
        { heading: "طلبات أسعار الصرف المرجعية", body: "تقتصر الطلبات الخارجية على جلب أسعار الصرف المرجعية اليومية العامة دون إرسال أي مدخلات شخصية أو معرفات حسابات." },
      ],
      storageLabel: "مفاتيح التخزين المحلي المستخدمة داخل المتصفح",
      storageKeys: KEYS,
      adsOptOutLabel: "إدارة أو تعطيل الإعلانات المخصصة في إعدادات Google",
      adsPolicyLabel: "كيف تستخدم Google ملفات تعريف الارتباط في الإعلانات",
      lastUpdatedLabel: "آخر تحديث: ديسمبر 2026",
    },
    terms: {
      sections: [
        { heading: "إخلاء المسؤولية للحاسبات المالية والطبية والهندسية", body: "تُقدَّم جميع نتائج الحاسبات والجداول وشروح الألغاز في Functivo لأغراض التقدير والتخطيط والتثقيف التعليمي فقط، ولا تُعد بأي حال استشارة مالية أو استثمارية أو ضريبية أو قانونية أو طبية أو هندسية معتمدة، وليست بديلاً عن استشارة المختصين المرخصين." },
        { heading: "التحقق الرسمي قبل التنفيذ", body: "يرجى التحقق دائمًا من القرارات الحساسة مثل عقود التمويل والاستثمار والإقرارات الضريبية والخطط الصحية والتمديدات الكهربائية والأوزان الإنشائية ومتطلبات التأشيرات عبر مختصين مرخصين أو الجهات الرسمية المعنية." },
        { heading: "البيانات المرجعية والتغيرات", body: "رغم الحرص على مطابقة المعادلات للمعايير العالمية المعتمدة (مثل WHO وW3C WCAG وNOAA وASTM/ISO وCFA)، قد تتغير أسعار الصرف المرجعية واللوائح المحلية دون إشعار مسبق." },
        { heading: "الأدوات المضمنة وحقوق الإسناد", body: "يُسمح لأصحاب المواقع والمدونات بتضمين حاسبات Functivo باستخدام مطور التضمين شريطة الإبقاء على رابط الإسناد «Powered by Functivo» ظاهراً ودون تعديل." },
      ],
      lastUpdatedLabel: "آخر تحديث: ديسمبر 2026",
    },
  },
  es: {
    about: {
      sections: [
        { heading: "Descripción de la plataforma", body: "Functivo reúne 326 calculadoras precisas en 14 áreas prácticas, 125 acertijos de matemáticas y lógica y 80 juegos interactivos en un solo espacio multilingüe compatible con 12 idiomas." },
        { heading: "Diseño centrado en el navegador", body: "Cada cálculo se ejecuta localmente en tu navegador con fórmulas deterministas. Puedes guardar parámetros con enlaces compartibles, exportar tablas en CSV e imprimir resultados sin crear cuenta." },
        { heading: "Transparencia de datos de referencia", body: "Los conversores de divisas muestran el proveedor y la fecha de referencia cuando hay conexión. Todas las herramientas fiscales, médicas, legales y financieras tienen fines informativos y de planificación." },
        { heading: "Contacto (Contact Us)", body: "Para consultas técnicas, revisiones de fórmulas o propuestas de colaboración, contáctanos a través de nuestro correo electrónico oficial." },
      ],
      contactEmailLabel: "Correo electrónico oficial",
      contactEmail: CONTACT_EMAIL,
    },
    privacy: {
      sections: [
        { heading: "Procesamiento local sin envío al servidor", body: "Tus datos financieros, médicos y de planificación permanecen exclusivamente en tu navegador. Todos los cálculos se ejecutan en el cliente sin almacenarse en nuestros servidores." },
        { heading: "Publicidad y cookies (Advertising & Cookies)", body: "En el futuro, este sitio puede mostrar anuncios mediante servicios de terceros como Google AdSense, que utilizan cookies (incluida la cookie DART) para mostrar publicidad relevante según visitas previas. Puedes desactivar los anuncios personalizados en la configuración de anuncios de Google." },
        { heading: "Derechos de privacidad (GDPR / CCPA)", body: "Conforme al RGPD europeo y la CCPA de California, tienes derecho a acceder, eliminar tus datos locales y rechazar publicidad personalizada. Functivo no vende información personal." },
        { heading: "Almacenamiento local del navegador", body: "Las instantáneas guardadas, favoritos, historial reciente, tema, divisa elegida y perfiles del reto diario se almacenan solo en localStorage. Al borrar los datos del sitio se eliminan de inmediato." },
        { heading: "Solicitudes externas de referencia", body: "Únicamente la consulta de tipos de cambio solicita cotizaciones públicas diarias sin transmitir datos personales ni identificadores." },
      ],
      storageLabel: "Claves de almacenamiento local usadas en este navegador",
      storageKeys: KEYS,
      adsOptOutLabel: "Gestionar anuncios en Google Ads Settings",
      adsPolicyLabel: "Cómo usa Google las cookies publicitarias",
      lastUpdatedLabel: "Última actualización: diciembre de 2026",
    },
    terms: {
      sections: [
        { heading: "Exención financiera, médica y de ingeniería", body: "Todos los resultados, tablas y explicaciones son estrictamente para fines de estimación, educación y planificación. No constituyen asesoramiento financiero, fiscal, legal, médico ni de ingeniería ni sustituyen la consulta con un profesional acreditado." },
        { heading: "Verificación independiente", body: "Verifica siempre decisiones críticas —como préstamos, impuestos, planes de salud, instalaciones eléctricas o visados— con profesionales certificados o autoridades oficiales." },
        { heading: "Disponibilidad y precisión", body: "Las fórmulas siguen estándares reconocidos (WHO, W3C WCAG, NOAA, ASTM/ISO, CFA), pero los tipos de cambio y normativas locales pueden cambiar sin previo aviso." },
        { heading: "Widgets integrados y atribución", body: "Puedes integrar calculadoras de Functivo en tu sitio siempre que el enlace de atribución «Powered by Functivo» permanezca visible." },
      ],
      lastUpdatedLabel: "Última actualización: diciembre de 2026",
    },
  },
  fr: {
    about: {
      sections: [
        { heading: "Présentation de la plateforme", body: "Functivo regroupe 326 calculatrices précises dans 14 domaines pratiques, 125 énigmes mathématiques et logiques et 80 jeux interactifs dans un espace multilingue disponible en 12 langues." },
        { heading: "Fonctionnement 100 % navigateur", body: "Chaque calcul s'exécute localement dans votre navigateur. Partagez vos paramètres par lien, exportez les tableaux en CSV et imprimez des rapports clairs sans créer de compte." },
        { heading: "Transparence des données de référence", body: "Les convertisseurs de devises indiquent la source et la date de référence en ligne. Les outils financiers, médicaux, juridiques et techniques sont destinés à la planification et à l'éducation." },
        { heading: "Nous contacter (Contact Us)", body: "Pour toute question technique, suggestion de formule ou partenariat, écrivez-nous à notre adresse e-mail officielle ci-dessous." },
      ],
      contactEmailLabel: "E-mail officiel de contact",
      contactEmail: CONTACT_EMAIL,
    },
    privacy: {
      sections: [
        { heading: "Traitement 100 % local côté client", body: "Vos données financières, de santé et de planification restent strictement dans votre navigateur et ne sont jamais envoyées ni stockées sur nos serveurs." },
        { heading: "Publicité et cookies (Advertising & Cookies)", body: "Ce site pourra utiliser à l’avenir des services publicitaires tels que Google AdSense, qui emploient des cookies (y compris le cookie DART) pour diffuser des annonces pertinentes selon vos visites. Vous pouvez désactiver la publicité personnalisée via les paramètres des annonces Google." },
        { heading: "Droits à la vie privée (GDPR / CCPA)", body: "Conformément au RGPD et à la CCPA, vous disposez d’un droit d’accès, de suppression et d’opposition à la publicité personnalisée. Functivo ne vend aucune donnée personnelle." },
        { heading: "Stockage local du navigateur", body: "Les calculs sauvegardés, favoris, historique, thème, devise choisie et scores quotidiens sont enregistrés uniquement dans localStorage. Effacer les données du site les supprime aussitôt." },
        { heading: "Requêtes externes de référence", body: "Seul le service de taux de change récupère les cotations publiques quotidiennes sans envoyer aucune information personnelle." },
      ],
      storageLabel: "Clés de stockage local utilisées par ce navigateur",
      storageKeys: KEYS,
      adsOptOutLabel: "Gérer les annonces dans Google Ads Settings",
      adsPolicyLabel: "Comment Google utilise les cookies publicitaires",
      lastUpdatedLabel: "Dernière mise à jour : décembre 2026",
    },
    terms: {
      sections: [
        { heading: "Avis de non-responsabilité financier, médical et technique", body: "Tous les résultats et explications sont fournis uniquement à des fins d’estimation, d’éducation et de planification. Ils ne constituent ni un conseil financier, fiscal, juridique, médical ou d’ingénierie, ni un substitut à un avis professionnel." },
        { heading: "Vérification indépendante", body: "Vérifiez toujours vos décisions importantes — crédits, impôts, santé, câblage électrique ou visas — auprès de professionnels agréés ou d'autorités officielles." },
        { heading: "Disponibilité et exactitude", body: "Les formules suivent des normes reconnues (WHO, W3C WCAG, NOAA, ASTM/ISO, CFA), mais les taux de change et réglementations locales peuvent évoluer sans préavis." },
        { heading: "Widgets intégrés et attribution", body: "L’intégration des calculatrices sur des sites tiers est autorisée à condition de conserver le lien « Powered by Functivo » visible." },
      ],
      lastUpdatedLabel: "Dernière mise à jour : décembre 2026",
    },
  },
  de: {
    about: {
      sections: [
        { heading: "Plattform-Überblick", body: "Functivo vereint 326 präzise Rechner aus 14 Fachbereichen, 125 Mathematik- und Logikrätsel sowie 80 spielbare Denkspiele in einer mehrsprachigen Oberfläche mit 12 Weltsprachen." },
        { heading: "Direkt im Browser", body: "Alle Berechnungen laufen lokal in Ihrem Browser ohne Benutzerkonto. Sie können Parameter per Link teilen, Tabellen als CSV exportieren und saubere Berichte drucken." },
        { heading: "Transparente Referenzdaten", body: "Währungsrechner zeigen Anbieter und Stichtag des Referenzkurses an. Alle Steuer-, Medizin-, Rechts- und Finanzwerkzeuge dienen der Planung und Veranschaulichung." },
        { heading: "Kontakt (Contact Us)", body: "Bei technischen Fragen, Formel-Feedback oder Kooperationsanfragen erreichen Sie uns über unsere offizielle E-Mail-Adresse." },
      ],
      contactEmailLabel: "Offizielle Kontakt-E-Mail",
      contactEmail: CONTACT_EMAIL,
    },
    privacy: {
      sections: [
        { heading: "Lokale Verarbeitung ohne Server-Upload", body: "Ihre Finanz-, Gesundheits- und Planungsdaten verlassen Ihren Browser nicht. Alle Berechnungen laufen clientseitig und werden nicht auf unseren Servern gespeichert." },
        { heading: "Werbung & Cookies (Advertising & Cookies)", body: "Diese Website kann künftig Werbedienste wie Google AdSense nutzen, die Cookies (einschließlich des DART-Cookies) einsetzen, um passende Anzeigen basierend auf vorherigen Besuchen anzuzeigen. Personalisierte Werbung kann jederzeit in den Google-Anzeigeneinstellungen deaktiviert werden." },
        { heading: "Datenschutzrechte (GDPR / CCPA)", body: "Nach DSGVO (GDPR) und CCPA haben Sie Rechte auf Auskunft, Löschung lokaler Daten und Widerspruch gegen personalisierte Werbung. Functivo verkauft keine personenbezogenen Daten." },
        { heading: "Lokaler Browserspeicher", body: "Gespeicherte Berechnungen, Favoriten, Verlauf, Farbschema, Währung und Tagesprofil liegen ausschließlich im localStorage Ihres Browsers und werden beim Löschen der Websitedaten entfernt." },
        { heading: "Externe Kursabrufe", body: "Lediglich der Währungsendpunkt lädt öffentliche tägliche Referenzkurse ohne persönliche Daten oder Kennungen." },
      ],
      storageLabel: "Verwendete lokale Speicherschlüssel",
      storageKeys: KEYS,
      adsOptOutLabel: "Google-Anzeigeneinstellungen verwalten / deaktivieren",
      adsPolicyLabel: "Wie Google Cookies für Werbung nutzt",
      lastUpdatedLabel: "Zuletzt aktualisiert: Dezember 2026",
    },
    terms: {
      sections: [
        { heading: "Haftungsausschluss (Finanzen, Medizin & Technik)", body: "Alle Ergebnisse, Pläne und Erklärungen dienen ausschließlich der Schätzung, Bildung und Planung. Sie stellen keine Finanz-, Steuer-, Rechts-, Medizin- oder Ingenieurberatung dar und ersetzen keinen qualifizierten Fachrat." },
        { heading: "Unabhängige Prüfung", body: "Prüfen Sie wichtige Entscheidungen — etwa Kreditverträge, Steuern, Gesundheitsfragen, Elektroinstallationen oder Visa — stets mit zugelassenen Fachleuten." },
        { heading: "Verfügbarkeit und Genauigkeit", body: "Formeln basieren auf etablierten Standards (WHO, W3C WCAG, NOAA, ASTM/ISO, CFA); Wechselkurse und lokale Vorschriften können sich jederzeit ändern." },
        { heading: "Eingebettete Widgets & Urheberhinweis", body: "Das Einbetten von Functivo-Rechnern ist gestattet, sofern der sichtbare Verweis „Powered by Functivo“ erhalten bleibt." },
      ],
      lastUpdatedLabel: "Zuletzt aktualisiert: Dezember 2026",
    },
  },
  pt: {
    about: {
      sections: [
        { heading: "Visão geral da plataforma", body: "O Functivo reúne 326 calculadoras precisas em 14 áreas práticas, 125 desafios de matemática e lógica e 80 jogos interativos em um ambiente multilíngue com 12 idiomas." },
        { heading: "Execução no navegador", body: "Todos os cálculos rodam localmente no navegador, sem precisar de conta. Compartilhe links com parâmetros, exporte tabelas em CSV e imprima relatórios limpos." },
        { heading: "Transparência de referência", body: "Os conversores de moedas exibem fonte e data de referência quando online. Ferramentas fiscais, médicas, jurídicas e financeiras têm finalidade educativa e de planejamento." },
        { heading: "Fale conosco (Contact Us)", body: "Para dúvidas técnicas, revisões de fórmulas ou parcerias, entre em contato pelo nosso e-mail oficial abaixo." },
      ],
      contactEmailLabel: "E-mail oficial de contato",
      contactEmail: CONTACT_EMAIL,
    },
    privacy: {
      sections: [
        { heading: "Processamento local sem envio ao servidor", body: "Seus dados financeiros, de saúde e planejamento permanecem apenas no navegador. Todas as fórmulas são executadas no cliente sem armazenamento em nossos servidores." },
        { heading: "Publicidade e cookies (Advertising & Cookies)", body: "No futuro, este site poderá utilizar serviços de publicidade como Google AdSense, que usam cookies (incluindo o cookie DART) para exibir anúncios relevantes com base em visitas anteriores. Você pode desativar anúncios personalizados nas Configurações de Anúncios do Google." },
        { heading: "Direitos de privacidade (GDPR / CCPA)", body: "De acordo com a GDPR e a CCPA, você tem direito de acesso, exclusão de dados locais e recusa de anúncios personalizados. O Functivo não vende informações pessoais." },
        { heading: "Armazenamento local", body: "Cálculos salvos, favoritos, histórico, tema, moeda selecionada e placares diários ficam apenas no localStorage. Limpar os dados do site apaga tudo imediatamente." },
        { heading: "Consultas externas de câmbio", body: "Apenas a consulta de moedas busca taxas públicas diárias, sem enviar dados pessoais ou identificadores." },
      ],
      storageLabel: "Chaves de armazenamento local usadas neste navegador",
      storageKeys: KEYS,
      adsOptOutLabel: "Gerenciar ou desativar anúncios no Google",
      adsPolicyLabel: "Como o Google usa cookies em anúncios",
      lastUpdatedLabel: "Última atualização: dezembro de 2026",
    },
    terms: {
      sections: [
        { heading: "Isenção financeira, médica e de engenharia", body: "Todos os resultados e explicações têm caráter meramente estimativo, educativo e de planejamento. Não substituem aconselhamento financeiro, tributário, jurídico, médico ou de engenharia prestado por profissional habilitado." },
        { heading: "Verificação independente", body: "Confirme sempre decisões críticas — contratos, impostos, saúde, instalações elétricas ou vistos — com profissionais habilitados ou órgãos oficiais." },
        { heading: "Disponibilidade e precisão", body: "As fórmulas seguem padrões consolidados (WHO, W3C WCAG, NOAA, ASTM/ISO, CFA), mas cotações e leis locais podem mudar sem aviso prévio." },
        { heading: "Widgets incorporados e atribuição", body: "A incorporação das calculadoras é permitida mantendo visível o link de atribuição «Powered by Functivo»." },
      ],
      lastUpdatedLabel: "Última atualização: dezembro de 2026",
    },
  },
  "pt-pt": {
    about: {
      sections: [
        { heading: "Visão geral da plataforma", body: "O Functivo junta 326 calculadoras de precisão em 14 áreas práticas, 125 enigmas de matemática e lógica e 80 jogos interativos numa interface multilingue com 12 idiomas." },
        { heading: "Execução no navegador", body: "Todos os cálculos correm localmente no seu navegador sem necessidade de conta. Partilhe ligações com parâmetros, exporte tabelas em CSV e imprima relatórios limpos." },
        { heading: "Transparência de dados", body: "Os conversores de divisas apresentam a fonte e a data de referência quando ligados. As ferramentas financeiras, fiscais e técnicas destinam-se apenas a planeamento e estudo." },
        { heading: "Contacte-nos (Contact Us)", body: "Para questões técnicas, revisão de fórmulas ou parcerias, utilize o nosso endereço de e-mail oficial abaixo." },
      ],
      contactEmailLabel: "E-mail oficial de contacto",
      contactEmail: CONTACT_EMAIL,
    },
    privacy: {
      sections: [
        { heading: "Processamento local sem envio para servidores", body: "Os seus dados financeiros, de saúde e planeamento ficam exclusivamente no navegador e nunca são gravados nos nossos servidores." },
        { heading: "Publicidade e cookies (Advertising & Cookies)", body: "No futuro, este site poderá utilizar serviços como o Google AdSense, que recorrem a cookies (incluindo o cookie DART) para apresentar anúncios relevantes. Pode desativar os anúncios personalizados nas Definições de Anúncios da Google." },
        { heading: "Direitos de privacidade (GDPR / CCPA)", body: "Ao abrigo do RGPD e da CCPA, tem direito de acesso, eliminação de dados locais e oposição à publicidade personalizada. O Functivo não vende dados pessoais." },
        { heading: "Armazenamento local", body: "Instantâneos guardados, favoritos, histórico, tema, moeda escolhida e perfis diários são mantidos apenas em localStorage e removidos ao limpar os dados do site." },
        { heading: "Pedidos externos de câmbio", body: "Apenas o serviço de câmbio obtém taxas públicas diárias, sem transmitir dados pessoais." },
      ],
      storageLabel: "Chaves de armazenamento local utilizadas neste navegador",
      storageKeys: KEYS,
      adsOptOutLabel: "Gerir ou desativar anúncios na Google",
      adsPolicyLabel: "Como a Google utiliza cookies publicitários",
      lastUpdatedLabel: "Última atualização: dezembro de 2026",
    },
    terms: {
      sections: [
        { heading: "Exoneração financeira, médica e técnica", body: "Todos os resultados e explicações têm fins estimativos, educativos e de planeamento, não substituindo aconselhamento financeiro, fiscal, jurídico, médico ou de engenharia certificado." },
        { heading: "Verificação independente", body: "Valide sempre decisões críticas — contratos, impostos, saúde, instalações elétricas ou vistos — junto de profissionais qualificados ou entidades oficiais." },
        { heading: "Disponibilidade e rigor", body: "As fórmulas seguem normas reconhecidas (WHO, W3C WCAG, NOAA, ASTM/ISO, CFA), mas taxas de câmbio e regras locais podem alterar-se sem aviso." },
        { heading: "Widgets incorporados e atribuição", body: "Pode incorporar calculadoras Functivo mantendo visível a ligação «Powered by Functivo»." },
      ],
      lastUpdatedLabel: "Última atualização: dezembro de 2026",
    },
  },
  tr: {
    about: {
      sections: [
        { heading: "Platforma Genel Bakış", body: "Functivo; 14 alanda 326 hassas hesaplayıcı, 125 matematik ve mantık bulmacası ile 80 oynanabilir zeka oyununu 12 dünya dilinde tek çatı altında sunar." },
        { heading: "Tarayıcı Öncelikli Çalışma", body: "Tüm hesaplamalar hesap açmadan doğrudan tarayıcınızda yerel olarak çalışır. Sonuçları bağlantıyla paylaşabilir, CSV indirebilir ve temiz şekilde yazdırabilirsiniz." },
        { heading: "Referans Veri Şeffaflığı", body: "Döviz dönüştürücüler çevrimiçiyken kaynak ve tarih bilgisini gösterir. Vergi, sağlık, hukuk ve finans araçları planlama ve eğitim amaçlıdır." },
        { heading: "İletişim (Contact Us)", body: "Teknik sorular, formül geri bildirimleri veya iş birliği talepleri için aşağıdaki resmi e-posta adresimizden bize ulaşabilirsiniz." },
      ],
      contactEmailLabel: "Resmi İletişim E-postası",
      contactEmail: CONTACT_EMAIL,
    },
    privacy: {
      sections: [
        { heading: "Veriler Sunucuya Gönderilmez (İstemci Taraflı)", body: "Finansal, sağlık ve kişisel planlama verileriniz yalnızca tarayıcınızda kalır; tüm hesaplamalar yerel olarak çalışır ve sunucularımızda saklanmaz." },
        { heading: "Reklamlar ve Çerezler (Advertising & Cookies)", body: "Site gelecekte Google AdSense gibi üçüncü taraf reklam hizmetleri kullanabilir. Google ve iş ortakları, önceki ziyaretlerinize göre alakalı reklamlar göstermek için DART çerezi dahil çerezler kullanabilir. Kişiselleştirilmiş reklamları Google Reklam Ayarları üzerinden kapatabilirsiniz." },
        { heading: "Küresel Gizlilik Hakları (GDPR / CCPA)", body: "GDPR ve CCPA kapsamında yerel verilerinizi silme ve kişiselleştirilmiş reklamları reddetme hakkına sahipsiniz. Functivo kişisel verileri satmaz." },
        { heading: "Yerel Tarayıcı Depolama", body: "Kayıtlı sonuçlar, favoriler, geçmiş, tema tercihi, para birimi ve günlük oyun profili sadece localStorage içinde tutulur. Site verilerini temizlediğinizde anında silinir." },
        { heading: "Harici Kur İstekleri", body: "Yalnızca döviz kuru servisi kişisel veri göndermeden günlük kamuya açık referans kurları alır." },
      ],
      storageLabel: "Bu tarayıcıda kullanılan yerel depolama anahtarları",
      storageKeys: KEYS,
      adsOptOutLabel: "Google Reklam Ayarları’ndan yönet / kapat",
      adsPolicyLabel: "Google’ın reklam çerezlerini kullanım şekli",
      lastUpdatedLabel: "Son güncelleme: Aralık 2026",
    },
    terms: {
      sections: [
        { heading: "Finansal, Tıbbi ve Mühendislik Feragatnamesi", body: "Tüm çıktılar ve açıklamalar yalnızca tahmin, eğitim ve planlama amaçlıdır; lisanslı finansal, vergisel, hukuki, tıbbi veya mühendislik tavsiyesi yerine geçmez." },
        { heading: "Bağımsız Doğrulama", body: "Kredi sözleşmeleri, vergi beyannameleri, sağlık planları, elektrik tesisatı veya vize kararlarını mutlaka lisanslı uzmanlarla doğrulayın." },
        { heading: "Erişilebilirlik ve Doğruluk", body: "Formüller uluslararası standartlara (WHO, W3C WCAG, NOAA, ASTM/ISO, CFA) uygundur; ancak döviz kurları ve yerel mevzuat değişebilir." },
        { heading: "Gömülü Araçlar ve Kaynak Gösterimi", body: "Functivo araçları, «Powered by Functivo» bağlantısı görünür bırakıldığı sürece web sitelerine gömülebilir." },
      ],
      lastUpdatedLabel: "Son güncelleme: Aralık 2026",
    },
  },
  zh: {
    about: {
      sections: [
        { heading: "平台简介", body: "Functivo 汇聚了 14 个专业领域的 326 款精准计算器、125 道数学与逻辑谜题以及 80 款可玩益智游戏，全面支持全球 12 种语言。" },
        { heading: "浏览器本地优先", body: "所有计算均在浏览器本地实时执行，无需注册账号。支持通过链接保存参数、导出 CSV 表格、打印清晰报告及收藏常用工具。" },
        { heading: "参考数据透明", body: "汇率工具在联网时显示参考汇率来源与日期。所有税务、医疗、法律、工程及投资工具仅用于规划与学习参考。" },
        { heading: "联系我们 (Contact Us)", body: "如有技术咨询、公式反馈或合作意向，请通过下方官方电子邮箱联系我们。" },
      ],
      contactEmailLabel: "官方联系邮箱",
      contactEmail: CONTACT_EMAIL,
    },
    privacy: {
      sections: [
        { heading: "客户端本地计算，不上传服务器", body: "您的财务、健康、出行与规划数据仅保留在本地浏览器中，所有公式在客户端运行，不会上传或存储到我们的服务器。" },
        { heading: "广告与 Cookie (Advertising & Cookies)", body: "为保持平台免费，本网站未来可能接入 Google AdSense 等第三方广告服务。Google 及其合作伙伴会使用 Cookie（包括 DART Cookie）根据您的访问记录展示相关广告。您可随时在 Google 广告设置中关闭个性化广告。" },
        { heading: "全球隐私权利 (GDPR / CCPA)", body: "根据欧盟 GDPR 及美国 CCPA，您有权了解并清除本地数据、选择退出个性化广告。Functivo 不出售任何个人信息。" },
        { heading: "本地浏览器存储", body: "保存的计算记录、收藏工具、最近搜索、主题偏好、货币设置和每日挑战进度仅存于 localStorage，清除网站数据即可立即删除。" },
        { heading: "外部汇率请求", body: "仅汇率接口会获取公开的每日参考汇率，不会发送任何个人数据或账户标识。" },
      ],
      storageLabel: "本浏览器使用的本地存储键名",
      storageKeys: KEYS,
      adsOptOutLabel: "前往 Google 广告设置管理或停用个性化广告",
      adsPolicyLabel: "了解 Google 如何在广告中使用 Cookie",
      lastUpdatedLabel: "最后更新：2026年12月",
    },
    terms: {
      sections: [
        { heading: "财务、医疗与工程免责声明", body: "所有计算结果、明细表和解析仅用于估算、学习与规划，不构成持证财务、税务、法律、医疗或工程建议，也不能替代专业人士咨询。" },
        { heading: "独立核实", body: "对于贷款合同、税务申报、健康计划、电气布线或签证等重要决策，请务必向持证专业人士或官方机构核实。" },
        { heading: "可用性与准确性", body: "公式遵循国际参考标准（WHO、W3C WCAG、NOAA、ASTM/ISO、CFA），但第三方汇率与法规可能随时调整。" },
        { heading: "嵌入组件与署名", body: "在第三方网站嵌入 Functivo 计算器时，请保留可见的 “Powered by Functivo” 来源链接。" },
      ],
      lastUpdatedLabel: "最后更新：2026年12月",
    },
  },
  ru: {
    about: {
      sections: [
        { heading: "О платформе", body: "Functivo объединяет 326 точных калькуляторов в 14 разделах, 125 математических и логических головоломок и 80 интерактивных игр на 12 мировых языках." },
        { heading: "Работа прямо в браузере", body: "Все расчёты выполняются локально в браузере без регистрации. Вы можете делиться ссылками с параметрами, экспортировать таблицы в CSV и печатать отчёты." },
        { heading: "Прозрачность справочных данных", body: "Конвертеры валют показывают источник и дату курса при наличии сети. Налоговые, медицинские, юридические и финансовые инструменты предназначены для планирования." },
        { heading: "Связаться с нами (Contact Us)", body: "По техническим вопросам, проверке формул и предложениям о сотрудничестве пишите на наш официальный адрес электронной почты." },
      ],
      contactEmailLabel: "Официальный e-mail",
      contactEmail: CONTACT_EMAIL,
    },
    privacy: {
      sections: [
        { heading: "Локальные вычисления без отправки данных", body: "Ваши финансовые, медицинские и личные расчёты остаются исключительно в браузере и не передаются на наши серверы." },
        { heading: "Реклама и файлы cookie (Advertising & Cookies)", body: "В будущем сайт может использовать рекламные сервисы, такие как Google AdSense. Google и его партнёры применяют файлы cookie (включая DART cookie) для показа релевантной рекламы на основе посещений. Вы можете отключить персонализированную рекламу в настройках рекламы Google." },
        { heading: "Права конфиденциальности (GDPR / CCPA)", body: "В соответствии с GDPR и CCPA вы имеете право удалить локальные данные и отказаться от персонализированной рекламы. Functivo не продаёт персональные данные." },
        { heading: "Локальное хранилище браузера", body: "Сохранённые расчёты, избранное, история, тема, выбранная валюта и профили хранятся только в localStorage и удаляются при очистке данных сайта." },
        { heading: "Внешние запросы курсов", body: "Только сервис валют запрашивает открытые ежедневные справочные котировки без передачи личных данных." },
      ],
      storageLabel: "Ключи локального хранилища в этом браузере",
      storageKeys: KEYS,
      adsOptOutLabel: "Управлять рекламой в Google Ads Settings",
      adsPolicyLabel: "Как Google использует cookie в рекламе",
      lastUpdatedLabel: "Обновлено: декабрь 2026",
    },
    terms: {
      sections: [
        { heading: "Отказ от ответственности (финансы, медицина, инженерия)", body: "Все результаты и разборы предназначены исключительно для оценки, обучения и планирования и не заменяют консультацию профильного специалиста." },
        { heading: "Независимая проверка", body: "Всегда проверяйте важные решения — кредиты, налоги, здоровье, электропроводку и визовые требования — у сертифицированных специалистов." },
        { heading: "Доступность и точность", body: "Формулы соответствуют стандартам (WHO, W3C WCAG, NOAA, ASTM/ISO, CFA), однако курсы валют и местные нормы могут меняться." },
        { heading: "Встраиваемые виджеты", body: "Использование виджетов Functivo на сторонних сайтах разрешено при сохранении видимой ссылки «Powered by Functivo»." },
      ],
      lastUpdatedLabel: "Обновлено: декабрь 2026",
    },
  },
  hi: {
    about: {
      sections: [
        { heading: "प्लेटफ़ॉर्म का परिचय", body: "Functivo 14 व्यावहारिक श्रेणियों में 326 सटीक कैलकुलेटर, 125 गणित व तर्क पहेलियाँ और 80 खेलने योग्य ब्रेन एरिना गेम को 12 विश्व भाषाओं में एक साथ प्रदान करता है।" },
        { heading: "ब्राउज़र-फर्स्ट डिज़ाइन", body: "हर गणना बिना खाता बनाए सीधे आपके ब्राउज़र में स्थानीय रूप से चलती है। आप लिंक द्वारा पैरामीटर साझा कर सकते हैं, CSV निर्यात कर सकते हैं और साफ रिपोर्ट प्रिंट कर सकते हैं।" },
        { heading: "संदर्भ डेटा की पारदर्शिता", body: "मुद्रा परिवर्तक ऑनलाइन होने पर संदर्भ दर स्रोत और तिथि दिखाते हैं। सभी कर, स्वास्थ्य, कानूनी और वित्तीय उपकरण केवल योजना और शिक्षा के उद्देश्य से हैं।" },
        { heading: "संपर्क करें (Contact Us)", body: "तकनीकी प्रश्नों, फ़ॉर्मूला समीक्षा या साझेदारी के लिए कृपया नीचे दिए गए हमारे आधिकारिक ईमेल पर संपर्क करें।" },
      ],
      contactEmailLabel: "आधिकारिक संपर्क ईमेल",
      contactEmail: CONTACT_EMAIL,
    },
    privacy: {
      sections: [
        { heading: "सर्वर पर कोई डेटा अपलोड नहीं (क्लाइंट-साइड)", body: "आपकी वित्तीय, स्वास्थ्य, यात्रा और व्यक्तिगत गणनाएँ केवल आपके ब्राउज़र में रहती हैं और हमारे सर्वर पर संग्रहीत नहीं होतीं।" },
        { heading: "विज्ञापन और कुकीज़ (Advertising & Cookies)", body: "भविष्य में यह साइट Google AdSense जैसी तृतीय-पक्ष विज्ञापन सेवाओं का उपयोग कर सकती है, जो प्रासंगिक विज्ञापन दिखाने हेतु DART कुकी सहित कुकीज़ का उपयोग करती हैं। आप Google विज्ञापन सेटिंग्स में जाकर वैयक्तिकृत विज्ञापन बंद कर सकते हैं।" },
        { heading: "वैश्विक गोपनीयता अधिकार (GDPR / CCPA)", body: "GDPR और CCPA के तहत आपको स्थानीय डेटा हटाने और वैयक्तिकृत विज्ञापनों से बाहर निकलने का अधिकार है। Functivo व्यक्तिगत जानकारी नहीं बेचता।" },
        { heading: "स्थानीय ब्राउज़र स्टोरेज", body: "सहेजे गए परिणाम, पसंदीदा टूल, इतिहास, थीम, चुनी गई मुद्रा और दैनिक चैलेंज प्रोफ़ाइल केवल localStorage में रखे जाते हैं। साइट डेटा साफ करते ही ये हट जाते हैं।" },
        { heading: "बाहरी विनिमय दर अनुरोध", body: "केवल लाइव करेंसी एंडपॉइंट बिना किसी व्यक्तिगत डेटा के दैनिक सार्वजनिक संदर्भ दरें प्राप्त करता है।" },
      ],
      storageLabel: "इस ब्राउज़र में उपयोग की गई स्थानीय स्टोरेज कुंजियाँ",
      storageKeys: KEYS,
      adsOptOutLabel: "Google विज्ञापन सेटिंग्स में प्रबंधित / बंद करें",
      adsPolicyLabel: "Google विज्ञापनों में कुकीज़ का उपयोग कैसे करता है",
      lastUpdatedLabel: "अंतिम अपडेट: दिसंबर 2026",
    },
    terms: {
      sections: [
        { heading: "वित्तीय, चिकित्सा और इंजीनियरिंग अस्वीकरण", body: "सभी कैलकुलेटर परिणाम केवल अनुमान, शिक्षा और योजना हेतु हैं; ये प्रमाणित वित्तीय, कर, कानूनी, चिकित्सा या इंजीनियरिंग सलाह का विकल्प नहीं हैं।" },
        { heading: "स्वतंत्र सत्यापन", body: "ऋण अनुबंध, कर फाइलिंग, स्वास्थ्य योजनाएँ, इलेक्ट्रिकल वायरिंग या वीज़ा सीमाओं जैसे निर्णय हमेशा प्रमाणित विशेषज्ञों से जाँचें।" },
        { heading: "उपलब्धता और सटीकता", body: "फ़ॉर्मूले मानक नियमों (WHO, W3C WCAG, NOAA, ASTM/ISO, CFA) पर आधारित हैं, पर दरें और स्थानीय नियम बदल सकते हैं।" },
        { heading: "एम्बेडेड विजेट और श्रेय", body: "Functivo कैलकुलेटर को अन्य वेबसाइटों पर एम्बेड करते समय «Powered by Functivo» लिंक दिखाई देना आवश्यक है।" },
      ],
      lastUpdatedLabel: "अंतिम अपडेट: दिसंबर 2026",
    },
  },
  ja: {
    about: {
      sections: [
        { heading: "プラットフォーム概要", body: "Functivoは、14分野の326種類の精密計算ツール、125の数学・論理パズル、80の脳トレゲームを世界12言語で提供する統合ワークスペースです。" },
        { heading: "ブラウザ完結の設計", body: "すべての計算はアカウント不要でブラウザ内にてローカル実行されます。URL共有、CSV書き出し、きれいな印刷レポートに対応しています。" },
        { heading: "参照データの透明性", body: "通貨換算ツールはオンライン時に参照レートの提供元と日付を表示します。税務・医療・法務・金融ツールは学習および計画作成を目的としています。" },
        { heading: "お問い合わせ (Contact Us)", body: "技術的なご質問、計算式に関するご意見、提携のご相談は下記の公式メールアドレスまでご連絡ください。" },
      ],
      contactEmailLabel: "公式連絡先メールアドレス",
      contactEmail: CONTACT_EMAIL,
    },
    privacy: {
      sections: [
        { heading: "入力値のサーバー送信ゼロ（クライアント実行）", body: "金融・健康・旅行・計画の入力値はブラウザ内のみに留まり、当サイトのサーバーや外部データベースへ送信・保存されません。" },
        { heading: "広告および Cookie (Advertising & Cookies)", body: "当サイトは将来的に Google AdSense などの第三者配信広告サービスを利用する場合があります。Google やそのパートナーは、過去のアクセス情報に基づき DART Cookie 等の Cookie を使用して適切な広告を配信することがあります。パーソナライズ広告は Google 広告設定からいつでも無効にできます。" },
        { heading: "グローバルなプライバシー権利 (GDPR / CCPA)", body: "GDPR および CCPA に基づき、ローカルデータの削除およびパーソナライズ広告のオプトアウトが可能です。Functivo は個人情報を販売しません。" },
        { heading: "ブラウザのローカル保存", body: "保存した計算結果、お気に入り、検索履歴、テーマ設定、通貨選択、デイリー記録はlocalStorageのみに保存され、サイトデータ削除で即座に消去されます。" },
        { heading: "外部為替レートの取得", body: "為替APIのみが個人情報を一切含めず公開の日次参照レートを取得します。" },
      ],
      storageLabel: "このブラウザで使用されるローカル保存キー",
      storageKeys: KEYS,
      adsOptOutLabel: "Google 広告設定で管理・オプトアウトする",
      adsPolicyLabel: "Google が広告で Cookie を利用する方法",
      lastUpdatedLabel: "最終更新：2026年12月",
    },
    terms: {
      sections: [
        { heading: "金融・医療・工学に関する免責事項", body: "すべての計算結果・表・解説は試算・学習・計画作成を目的としており、資格を持つ専門家による金融・税務・法務・医療・工学上の助言に代わるものではありません。" },
        { heading: "独立した確認", body: "ローン契約、確定申告、健康管理、電気配線、ビザ要件などの重要判断は必ず専門家や公的機関へご確認ください。" },
        { heading: "可用性と正確性", body: "計算式は標準基準（WHO、W3C WCAG、NOAA、ASTM/ISO、CFA）に基づき検証していますが、参照レートや現地規定は予告なく変更される場合があります。" },
        { heading: "埋め込みウィジェットと出典表示", body: "「Powered by Functivo」の出典リンクを表示したまま維持する場合に限り、他サイトへの埋め込みが可能です。" },
      ],
      lastUpdatedLabel: "最終更新：2026年12月",
    },
  },
};

export function getLegalUiCopy(locale: LocaleCode): LegalUiCopy {
  return BY_LOCALE[locale] || BY_LOCALE.en;
}
