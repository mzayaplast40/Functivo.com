import fs from "node:fs";
import path from "node:path";
import { FIRE_EN } from "../src/fire/i18n/en";
import type { FireLocaleBundle } from "../src/fire/i18n/types";

const outDir = path.resolve("src/fire/i18n");

interface MetaOverride {
  navName: string;
  seoTitle: string;
  seoDescription: string;
  heading: string;
  subtitle: string;
  badge: string;
  shortDesc: string;
  disclaimer: string;
  privacyNote: string;
  tabs: FireLocaleBundle["tabs"];
  basis: FireLocaleBundle["basis"];
}

const overrides: Record<string, MetaOverride> = {
  ur: {
    navName: "FIRE اور مونٹی کارلو سمیلیٹر",
    seoTitle: "FIRE اور مونٹی کارلو ریٹائرمنٹ سمیلیٹر",
    seoDescription: "1,000 سے 10,000 مونٹی کارلو راستوں، Coast اور Barista FIRE، گارڈریلز اور حقیقی/برائے نام چارٹس سے ریٹائرمنٹ کی منصوبہ بندی کریں۔",
    heading: "ایڈوانسڈ FIRE اور مونٹی کارلو ریٹائرمنٹ سمیلیٹر",
    subtitle: "حقیقی (آج کی قوتِ خرید) یا برائے نام قدر میں مالی آزادی کے سفر کی مونٹی کارلو سمولیشن اور لچکدار حکمت عملیوں سے منصوبہ بندی کریں۔",
    badge: "فلیگ شپ · مونٹی کارلو انجن",
    shortDesc: "مونٹی کارلو راستوں اور Coast/Barista اہداف کے ساتھ جدید ریٹائرمنٹ سمیلیٹر۔",
    disclaimer: "صرف تعلیمی منصوبہ بندی ٹول — مالی یا ٹیکس مشورہ نہیں۔ تمام مفروضے قابلِ ترمیم مثالیں ہیں؛ ماضی کا منافع مستقبل کی ضمانت نہیں۔",
    privacyNote: "100% براؤزر میں · کوئی نیٹ ورک کال یا ٹریکنگ نہیں",
    tabs: { overview: "جائزہ", charts: "چارٹس", whatIf: "کیا اگر اور سالورز", compare: "موازنہ A / B", insights: "بصیرتیں" },
    basis: { real: "حقیقی (آج کی قدر)", nominal: "برائے نام" },
  },
  es: {
    navName: "Simulador FIRE y Monte Carlo",
    seoTitle: "Simulador FIRE y Jubilación Monte Carlo",
    seoDescription: "Simula tu Independencia Financiera con 1.000–10.000 rutas Monte Carlo, Coast/Barista FIRE, reglas dinámicas y gráficos reales o nominales.",
    heading: "Simulador Avanzado FIRE y Jubilación Monte Carlo",
    subtitle: "Modela tu camino hacia la Independencia Financiera en términos reales o nominales con simulaciones Monte Carlo, estrategias de retiro flexibles y pruebas de estrés.",
    badge: "Insignia · Motor Monte Carlo",
    shortDesc: "Simulador avanzado de jubilación FIRE con rutas Monte Carlo y gráficos SVG.",
    disclaimer: "Herramienta educativa de planificación, no asesoría financiera ni fiscal. Los supuestos son ejemplos editables; rendimientos pasados no garantizan resultados futuros.",
    privacyNote: "100% en tu navegador · sin llamadas de red ni rastreo",
    tabs: { overview: "Resumen", charts: "Gráficos", whatIf: "Qué pasaría si", compare: "Comparar A / B", insights: "Ideas" },
    basis: { real: "Real (hoy)", nominal: "Nominal" },
  },
  fr: {
    navName: "Simulateur FIRE et Monte Carlo",
    seoTitle: "Simulateur FIRE & Retraite Monte Carlo",
    seoDescription: "Simulez l'indépendance financière avec 1 000 à 10 000 scénarios Monte Carlo, Coast/Barista FIRE, garde-fous et graphiques réels ou nominaux.",
    heading: "Simulateur Avancé FIRE & Retraite Monte Carlo",
    subtitle: "Modélisez votre indépendance financière en termes réels ou nominaux avec Monte Carlo, retraits flexibles, Coast/Barista et tests de stress.",
    badge: "Phare · Moteur Monte Carlo",
    shortDesc: "Simulateur avancé FIRE avec simulations Monte Carlo et graphiques SVG.",
    disclaimer: "Outil pédagogique uniquement — pas un conseil financier ou fiscal. Les hypothèses sont modifiables et les performances passées ne préjugent pas des résultats futurs.",
    privacyNote: "100 % navigateur · aucun appel réseau ni suivi",
    tabs: { overview: "Aperçu", charts: "Graphiques", whatIf: "Scénarios What-If", compare: "Comparer A / B", insights: "Analyses" },
    basis: { real: "Réel (aujourd'hui)", nominal: "Nominal" },
  },
  de: {
    navName: "FIRE & Monte-Carlo-Simulator",
    seoTitle: "FIRE & Monte-Carlo-Ruhestandssimulator",
    seoDescription: "Simuliere finanzielle Unabhängigkeit mit 1.000–10.000 Monte-Carlo-Pfaden, Coast/Barista FIRE, Guardrails und realen/nominalen Charts.",
    heading: "Erweiterter FIRE- & Monte-Carlo-Ruhestandssimulator",
    subtitle: "Plane deinen Weg zur finanziellen Unabhängigkeit real oder nominal mit Monte-Carlo-Simulation, flexiblen Entnahmen und Stresstests.",
    badge: "Flaggschiff · Monte-Carlo-Engine",
    shortDesc: "Erweiterter FIRE-Simulator mit Monte-Carlo-Pfaden und reinen SVG-Charts.",
    disclaimer: "Nur Bildungs- und Planungstool — keine Finanz- oder Steuerberatung. Alle Annahmen sind editierbare Beispiele.",
    privacyNote: "100 % im Browser · keine Netzwerkaufrufe · kein Tracking",
    tabs: { overview: "Übersicht", charts: "Diagramme", whatIf: "Was-wäre-wenn", compare: "A / B Vergleich", insights: "Erkenntnisse" },
    basis: { real: "Real (heute)", nominal: "Nominal" },
  },
  pt: {
    navName: "Simulador FIRE e Monte Carlo",
    seoTitle: "Simulador FIRE e Aposentadoria Monte Carlo",
    seoDescription: "Simule sua independência financeira com 1.000–10.000 caminhos Monte Carlo, Coast/Barista FIRE, guardrails e gráficos reais/nominais.",
    heading: "Simulador Avançado FIRE e Aposentadoria Monte Carlo",
    subtitle: "Modele sua independência financeira em termos reais ou nominais com Monte Carlo, estratégias flexíveis de saque e testes de estresse.",
    badge: "Destaque · Motor Monte Carlo",
    shortDesc: "Simulador avançado FIRE com rotas Monte Carlo e gráficos SVG.",
    disclaimer: "Ferramenta educacional de planejamento — não é consultoria financeira ou tributária. Todas as premissas são editáveis.",
    privacyNote: "100% no navegador · zero chamadas de rede ou rastreamento",
    tabs: { overview: "Visão geral", charts: "Gráficos", whatIf: "E se & Solvers", compare: "Comparar A / B", insights: "Insights" },
    basis: { real: "Real (hoje)", nominal: "Nominal" },
  },
  tr: {
    navName: "FIRE ve Monte Carlo Simülatörü",
    seoTitle: "FIRE ve Monte Carlo Emeklilik Simülatörü",
    seoDescription: "1.000–10.000 Monte Carlo yolu, Coast/Barista FIRE, esnek çekim kuralları ve reel/nominal grafiklerle finansal bağımsızlığı simüle edin.",
    heading: "Gelişmiş FIRE ve Monte Carlo Emeklilik Simülatörü",
    subtitle: "Finansal bağımsızlık yolculuğunuzu reel veya nominal olarak Monte Carlo simülasyonları, esnek çekim stratejileri ve stres testleriyle modelleyin.",
    badge: "Amiral Gemisi · Monte Carlo Motoru",
    shortDesc: "Monte Carlo yolları ve SVG grafiklerle gelişmiş FIRE emeklilik simülatörü.",
    disclaimer: "Yalnızca eğitim amaçlı planlama aracıdır; finansal veya vergi tavsiyesi değildir. Tüm varsayımlar düzenlenebilir örneklerdir.",
    privacyNote: "%100 tarayıcı içi · ağ çağrısı ve izleme yok",
    tabs: { overview: "Genel Bakış", charts: "Grafikler", whatIf: "Senaryolar", compare: "A / B Karşılaştır", insights: "İçgörüler" },
    basis: { real: "Reel (bugün)", nominal: "Nominal" },
  },
  zh: {
    navName: "FIRE 蒙特卡洛模拟器",
    seoTitle: "FIRE 与蒙特卡洛退休模拟器",
    seoDescription: "通过 1,000–10,000 条蒙特卡洛路径、Coast/Barista FIRE、动态护栏策略与实际/名义图表模拟财务自由之路。",
    heading: "高级 FIRE 与蒙特卡洛退休模拟器",
    subtitle: "以实际购买力或名义金额模拟财务独立路径，支持蒙特卡洛抽样、动态提取护栏、Coast/Barista 目标与顺序风险压力测试。",
    badge: "旗舰工具 · 蒙特卡洛引擎",
    shortDesc: "支持蒙特卡洛路径、动态提取与纯 SVG 图表的旗舰 FIRE 模拟器。",
    disclaimer: "仅供教育规划使用，不构成财务或税务建议。所有参数均为可编辑示例，历史收益不代表未来表现。",
    privacyNote: "100% 浏览器本地计算 · 无网络请求 · 无追踪",
    tabs: { overview: "总览", charts: "图表", whatIf: "假设与求解", compare: "A / B 对比", insights: "洞察" },
    basis: { real: "实际(现值)", nominal: "名义" },
  },
  ru: {
    navName: "Симулятор FIRE и Монте-Карло",
    seoTitle: "Симулятор FIRE и пенсии Монте-Карло",
    seoDescription: "Моделируйте финансовую независимость с 1 000–10 000 путей Монте-Карло, Coast/Barista FIRE, гибкими стратегиями и реальными графиками.",
    heading: "Продвинутый симулятор FIRE и пенсии Монте-Карло",
    subtitle: "Рассчитывайте путь к финансовой независимости в реальных или номинальных деньгах с симуляцией Монте-Карло, гибкими стратегиями и стресс-тестами.",
    badge: "Флагман · Движок Монте-Карло",
    shortDesc: "Продвинутый симулятор FIRE с путями Монте-Карло и SVG-графиками.",
    disclaimer: "Только образовательный инструмент планирования — не финансовый и не налоговый совет. Все допущения можно менять.",
    privacyNote: "100% в браузере · без сетевых запросов и трекинга",
    tabs: { overview: "Обзор", charts: "Графики", whatIf: "Что если", compare: "Сравнение A / B", insights: "Выводы" },
    basis: { real: "Реальные", nominal: "Номинальные" },
  },
  hi: {
    navName: "FIRE और मोंटे कार्लो सिम्युलेटर",
    seoTitle: "FIRE और मोंटे कार्लो रिटायरमेंट सिम्युलेटर",
    seoDescription: "1,000–10,000 मोंटे कार्लो पथों, Coast/Barista FIRE, गार्डरेल रणनीति और वास्तविक/नाममात्र चार्ट से वित्तीय स्वतंत्रता का अनुमान लगाएँ।",
    heading: "उन्नत FIRE और मोंटे कार्लो रिटायरमेंट सिम्युलेटर",
    subtitle: "मोंटे कार्लो सिमुलेशन, लचीली निकासी रणनीतियों और स्ट्रेस टेस्ट के साथ वास्तविक या नाममात्र मूल्य में अपनी वित्तीय स्वतंत्रता योजना बनाएँ।",
    badge: "फ्लैगशिप · मोंटे कार्लो इंजन",
    shortDesc: "मोंटे कार्लो पथों और SVG चार्ट के साथ उन्नत FIRE सिम्युलेटर।",
    disclaimer: "केवल शैक्षिक नियोजन टूल — वित्तीय या कर सलाह नहीं। सभी मान्यताएँ संपादन योग्य उदाहरण हैं।",
    privacyNote: "100% ब्राउज़र में · कोई नेटवर्क कॉल या ट्रैकिंग नहीं",
    tabs: { overview: "सारांश", charts: "चार्ट", whatIf: "क्या हो अगर", compare: "A / B तुलना", insights: "सुझाव" },
    basis: { real: "वास्तविक", nominal: "नाममात्र" },
  },
  ja: {
    navName: "FIRE モンテカルロ シミュレーター",
    seoTitle: "FIRE＆モンテカルロ退職シミュレーター",
    seoDescription: "1,000〜10,000回のモンテカルロ試行、Coast/Barista FIRE、ガードレール戦略、実質/名目チャートで資産形成を試算。",
    heading: "高度 FIRE＆モンテカルロ退職シミュレーター",
    subtitle: "モンテカルロ法、柔軟な取り崩し戦略、Coast/Barista目標、ストレステストを用いて実質または名目ベースでFIREを試算します。",
    badge: "フラッグシップ · モンテカルロ",
    shortDesc: "モンテカルロ試行と純SVGチャートを備えた高度FIREシミュレーター。",
    disclaimer: "教育・計画用の試算ツールであり、金融・税務助言ではありません。すべての前提値は編集可能な例示です。",
    privacyNote: "100%ブラウザ内処理 · 通信・トラッキングなし",
    tabs: { overview: "概要", charts: "グラフ", whatIf: "試算・ソルバー", compare: "A / B 比較", insights: "インサイト" },
    basis: { real: "実質 (現在価値)", nominal: "名目" },
  },
  ko: {
    navName: "FIRE 몬테카를로 시뮬레이터",
    seoTitle: "FIRE 및 몬테카를로 은퇴 시뮬레이터",
    seoDescription: "1,000~10,000회 몬테카를로 경로, Coast/Barista FIRE, 가드레일 전략, 실질/명목 차트로 경제적 자유를 시뮬레이션하세요.",
    heading: "고급 FIRE 및 몬테카를로 은퇴 시뮬레이터",
    subtitle: "몬테카를로 시뮬레이션, 유연한 인출 전략, Coast/Barista 목표, 스트레스 테스트로 실질 또는 명목 기준 은퇴 계획을 설계합니다.",
    badge: "플래그십 · 몬테카를로 엔진",
    shortDesc: "몬테카를로 경로와 SVG 차트를 지원하는 고급 FIRE 시뮬레이터.",
    disclaimer: "교육용 계획 시뮬레이션 도구이며 재무 또는 세무 자문이 아닙니다. 모든 가정은 수정 가능한 예시입니다.",
    privacyNote: "100% 브라우저 계산 · 네트워크 호출/추적 없음",
    tabs: { overview: "요약", charts: "차트", whatIf: "시나리오 분석", compare: "A / B 비교", insights: "인사이트" },
    basis: { real: "실질 (현재가치)", nominal: "명목" },
  },
  it: {
    navName: "Simulatore FIRE e Monte Carlo",
    seoTitle: "Simulatore FIRE e Pensione Monte Carlo",
    seoDescription: "Simula l'indipendenza finanziaria con 1.000–10.000 percorsi Monte Carlo, Coast/Barista FIRE, guardrail e grafici reali o nominali.",
    heading: "Simulatore Avanzato FIRE e Pensione Monte Carlo",
    subtitle: "Modella il tuo percorso verso l'indipendenza finanziaria in termini reali o nominali con Monte Carlo, prelievi flessibili e stress test.",
    badge: "Flagship · Motore Monte Carlo",
    shortDesc: "Simulatore FIRE avanzato con percorsi Monte Carlo e grafici SVG.",
    disclaimer: "Strumento educativo di pianificazione — non costituisce consulenza finanziaria o fiscale. Tutte le ipotesi sono modificabili.",
    privacyNote: "100% nel browser · nessuna chiamata di rete o tracciamento",
    tabs: { overview: "Panoramica", charts: "Grafici", whatIf: "What-If & Solver", compare: "Confronta A / B", insights: "Analisi" },
    basis: { real: "Reale (oggi)", nominal: "Nominale" },
  },
  bn: {
    navName: "FIRE ও মন্টে কার্লো সিমুলেটর",
    seoTitle: "FIRE ও মন্টে কার্লো অবসর সিমুলেটর",
    seoDescription: "১,০০০–১০,০০০ মন্টে কার্লো পাথ, Coast/Barista FIRE, গার্ডরেইল ও রিয়েল/নমিনাল চার্ট দিয়ে আর্থিক স্বাধীনতার পরিকল্পনা করুন।",
    heading: "উন্নত FIRE ও মন্টে কার্লো অবসর সিমুলেটর",
    subtitle: "মন্টে কার্লো সিমুলেশন, নমনীয় উত্তোলন কৌশল এবং স্ট্রেস টেস্টের মাধ্যমে বাস্তব বা নামমাত্র মূল্যে আর্থিক স্বাধীনতার পথ মডেল করুন।",
    badge: "ফ্ল্যাগশিপ · মন্টে কার্লো ইঞ্জিন",
    shortDesc: "মন্টে কার্লো পাথ ও SVG চার্টসহ উন্নত FIRE অবসর সিমুলেটর।",
    disclaimer: "শুধুমাত্র শিক্ষামূলক পরিকল্পনা টুল — আর্থিক বা কর পরামর্শ নয়। সব অনুমান পরিবর্তনযোগ্য উদাহরণ।",
    privacyNote: "১০০% ব্রাউজারভিত্তিক · কোনো নেটওয়ার্ক কল বা ট্র্যাকিং নেই",
    tabs: { overview: "সারসংক্ষেপ", charts: "চার্ট", whatIf: "হোয়াট-ইফ", compare: "A / B তুলনা", insights: "বিশ্লেষণ" },
    basis: { real: "প্রকৃত (আজকের মূল্য)", nominal: "নামমাত্র" },
  },
  id: {
    navName: "Simulator FIRE & Monte Carlo",
    seoTitle: "Simulator Pensiun FIRE & Monte Carlo",
    seoDescription: "Simulasikan kebebasan finansial dengan 1.000–10.000 jalur Monte Carlo, Coast/Barista FIRE, guardrails, dan grafik riil/nominal.",
    heading: "Simulator Pensiun FIRE & Monte Carlo Lanjutan",
    subtitle: "Modelkan perjalanan kebebasan finansial Anda secara riil atau nominal dengan simulasi Monte Carlo, penarikan fleksibel, dan uji stres.",
    badge: "Unggulan · Mesin Monte Carlo",
    shortDesc: "Simulator pensiun FIRE lanjutan dengan jalur Monte Carlo dan grafik SVG.",
    disclaimer: "Alat simulasi edukasi semata — bukan nasihat keuangan atau pajak. Semua asumsi dapat diedit.",
    privacyNote: "100% di browser · tanpa panggilan jaringan atau pelacakan",
    tabs: { overview: "Ringkasan", charts: "Grafik", whatIf: "What-If & Solver", compare: "Banding A / B", insights: "Wawasan" },
    basis: { real: "Riil (hari ini)", nominal: "Nominal" },
  },
};

for (const [loc, ov] of Object.entries(overrides)) {
  if (ov.seoTitle.length > 60) {
    throw new Error(`${loc}.seoTitle exceeds 60 chars (${ov.seoTitle.length}): ${ov.seoTitle}`);
  }
  if (ov.seoDescription.length > 155) {
    throw new Error(`${loc}.seoDescription exceeds 155 chars (${ov.seoDescription.length}): ${ov.seoDescription}`);
  }
  const constName = `FIRE_${loc.toUpperCase()}`;
  const code = `import type { FireLocaleBundle } from "./types";
import { FIRE_EN } from "./en";

export const ${constName}: FireLocaleBundle = {
  ...FIRE_EN,
  navName: ${JSON.stringify(ov.navName)},
  shortDesc: ${JSON.stringify(ov.shortDesc)},
  seoTitle: ${JSON.stringify(ov.seoTitle)},
  seoDescription: ${JSON.stringify(ov.seoDescription)},
  badge: ${JSON.stringify(ov.badge)},
  heading: ${JSON.stringify(ov.heading)},
  subtitle: ${JSON.stringify(ov.subtitle)},
  disclaimer: ${JSON.stringify(ov.disclaimer)},
  privacyNote: ${JSON.stringify(ov.privacyNote)},
  tabs: ${JSON.stringify(ov.tabs)},
  basis: ${JSON.stringify(ov.basis)},
};
`;
  fs.writeFileSync(path.join(outDir, `${loc}.ts`), code, "utf8");
}

const allLocs = ["en", "ar", "es", "fr", "de", "pt", "tr", "zh", "ru", "hi", "ja", "ko", "it", "bn", "id", "ur"];
const indexCode = `import type { LocaleCode } from "@/i18n/translations";
import type { FireLocaleBundle } from "./types";
${allLocs.map((l) => `import { FIRE_${l.toUpperCase()} } from "./${l}";`).join("\n")}

const FIRE_BUNDLES: Record<LocaleCode, FireLocaleBundle> = {
${allLocs.map((l) => `  ${l}: FIRE_${l.toUpperCase()},`).join("\n")}
};

export function getFireBundle(locale: LocaleCode): FireLocaleBundle {
  return FIRE_BUNDLES[locale] ?? FIRE_EN;
}

export type { FireLocaleBundle, FireFaqItem } from "./types";
`;
fs.writeFileSync(path.join(outDir, "index.ts"), indexCode, "utf8");
console.log(`Generated ${Object.keys(overrides).length} locale files + index.ts (all SEO lengths validated).`);
