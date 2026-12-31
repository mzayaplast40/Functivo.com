import fs from "fs";
import path from "path";

// Read EN as reference
import { EXPANSION_PHASE5_EN } from "../src/i18n/expansion/phase5/en.js";

// Helper to write
function writeBundle(code, bundle) {
  const codeUpper = code.toUpperCase();
  const filePath = path.join(process.cwd(), `src/i18n/expansion/phase5/${code}.ts`);
  const content = `import type { ExpansionPhase5Bundle } from "@/i18n/expansion/phase5/types";

export const EXPANSION_PHASE5_${codeUpper}: ExpansionPhase5Bundle = ${JSON.stringify(bundle, null, 2)};
`;
  fs.writeFileSync(filePath, content, "utf8");
  console.log(`Saved ${code}.ts`);
}

// Translations for DE, PT, IT, TR, RU, ZH, JA, KO, HI, BN, ID, FR
// Let us write a builder that generates natural translations for each
const configs = {
  de: {
    efNav: "Notgroschen- & Liquiditäts-Rechner",
    efDesc: "Berechnen Sie Ihre finanzielle Reichweite in Monaten, persönliche 3-bis-12-Monats-Ziele und Zinserträge auf Tagesgeldkonten.",
    efSeoTitle: "Notgroschen- & Liquiditäts-Rechner | Functivo",
    efSeoDesc: "Berechnen Sie exakt Notgroschen-Monate, Liquiditätsreichweite, 3-bis-12-Monats-Puffer, Tagesgeldzinsen und ein 3-Stufen-Sicherheitsnetz.",
    efBadge: "Aktualisiert · Sicherheitsnetz",
    efHeading: "Notgroschen-Reichweite & Sicherheitsreserve",
    efSubtitle: "Erfahren Sie, wie viele Tage Ihre Ersparnisse in Krisen reichen, ermitteln Sie Ihr Notgroschen-Ziel und vergleichen Sie Tagesgeldzinsen.",
    rfNav: "Altersvorsorge & FIRE-Finanzfreiheits-Rechner",
    rfDesc: "Berechnen Sie Ihre FIRE-Zahl, Jahre bis zum vorzeitigen Ruhestand, sichere Entnahmeraten und Coast-, Lean- sowie Fat-FIRE-Stufen.",
    rfSeoTitle: "Altersvorsorge & FIRE-Finanzfreiheit | Functivo",
    rfSeoDesc: "Berechnen Sie Ihre FIRE-Zahl mit der 4%-Regel, planen Sie Jahre bis zur finanziellen Freiheit und simulieren Sie Coast-, Lean- und Fat-FIRE.",
    rfBadge: "Aktualisiert · Finanzielle Freiheit",
    rfHeading: "Altersvorsorge, 401(k) & FIRE-Zahl-Planer",
    rfSubtitle: "Planen Sie Ihren Weg zur finanziellen Unabhängigkeit mit Zinseszins, Stresstests für Entnahmeraten und Coast-FIRE-Projektionen.",
    hysaNav: "Tagesgeld vs. Girokonto Zinsvergleich",
    hysaDesc: "Vergleichen Sie Zinserträge auf hochverzinsten Tagesgeldkonten gegenüber klassischen Girokonten inklusive Steuern und Zinseszins.",
    dpNav: "Eigenkapital-Sparziel für Immobilienkauf",
    dpDesc: "Berechnen Sie das benötigte Eigenkapital für den Hauskauf (Anzahlung und Nebenkosten) und Ihren monatlichen Sparplan mit Zinsertrag."
  },
  pt: {
    efNav: "Reserva de Emergência e Runway Financeiro",
    efDesc: "Calcule os meses de cobertura dos seus gastos, metas de 3 a 12 meses e rendimentos em contas remuneradas de alta liquidez.",
    efSeoTitle: "Reserva de Emergência e Runway Financeiro | Functivo",
    efSeoDesc: "Calcule com precisão os meses de reserva de emergência, metas de segurança de 3 a 12 meses, rendimentos em contas remuneradas e 3 níveis.",
    efBadge: "Atualizado · Rede de Segurança",
    efHeading: "Planejador de Reserva de Emergência e Liquidez",
    efSubtitle: "Descubra quantos dias seu dinheiro dura em imprevistos, personalize sua meta de 3 a 12 meses e compare rendimentos de liquidez diária.",
    rfNav: "Aposentadoria e Independência Financeira (FIRE)",
    rfDesc: "Calcule seu número FIRE, anos para aposentadoria antecipada, taxa segura de saque e modelos Coast, Lean e Fat FIRE.",
    rfSeoTitle: "Aposentadoria e Independência FIRE | Functivo",
    rfSeoDesc: "Calcule seu número FIRE com a taxa segura de saque e a regra dos 25x, e projete anos para a independência financeira com Coast e Lean FIRE.",
    rfBadge: "Atualizado · Independência Financeira",
    rfHeading: "Planejador de Aposentadoria e Número FIRE",
    rfSubtitle: "Modele sua liberdade financeira com juros compostos reais, testes de estresse de retirada e marcos Coast FIRE.",
    hysaNav: "Conta Remunerada vs. Conta Corrente Tradicional",
    hysaDesc: "Compare rendimentos de juros em contas remuneradas de alta liquidez contra contas tradicionais, incluindo impostos e capitalização.",
    dpNav: "Meta de Poupança para Entrada de Imóvel",
    dpDesc: "Calcule o dinheiro necessário para compra de imóvel (entrada e custos de cartório) e projete o tempo de economia em conta remunerada."
  },
  it: {
    efNav: "Fondo di Emergenza e Liquidità di Sicurezza",
    efDesc: "Calcola la durata delle tue riserve in mesi, obiettivi personalizzati da 3 a 12 mesi e rendimenti su conti deposito ad alto rendimento.",
    efSeoTitle: "Fondo di Emergenza e Liquidità | Functivo",
    efSeoDesc: "Calcola con precisione i mesi di copertura del fondo di emergenza, obiettivi di sicurezza da 3 a 12 mesi, interessi su conti deposito e 3 livelli.",
    efBadge: "Aggiornato · Rete di Sicurezza",
    efHeading: "Pianificatore Fondo di Emergenza e Riserva di Cassa",
    efSubtitle: "Scopri quanti giorni dureranno i tuoi risparmi in caso di emergenza, personalizza la tua riserva e confronta i rendimenti bancari.",
    rfNav: "Pensione e Indipendenza Finanziaria (FIRE)",
    rfDesc: "Calcola il tuo numero FIRE, anni per il pensionamento anticipato, tasso di prelievo sicuro e traguardi Coast, Lean e Fat FIRE.",
    rfSeoTitle: "Pensione e Indipendenza FIRE | Functivo",
    rfSeoDesc: "Calcola il tuo numero FIRE con la regola del 25x e il tasso di prelievo sicuro, e pianifica gli anni verso l'indipendenza con Coast e Lean FIRE.",
    rfBadge: "Aggiornato · Indipendenza Finanziaria",
    rfHeading: "Pianificatore Pensione e Numero FIRE",
    rfSubtitle: "Modella il tuo percorso verso l'indipendenza finanziaria con interesse composto reale, stress-test sui prelievi e analisi Coast FIRE.",
    hysaNav: "Conto Deposito vs. Conto Corrente Tradizionale",
    hysaDesc: "Confronta gli interessi guadagnati su conti deposito remunerati rispetto ai conti correnti tradizionali, tasse e capitalizzazione incluse.",
    dpNav: "Obiettivo Risparmio per Anticipo Casa",
    dpDesc: "Calcola la liquidità necessaria per acquistare casa (anticipo e spese notarili) e pianifica i tempi di risparmio con conto deposito."
  },
  tr: {
    efNav: "Acil Durum Fonu ve Nakit Dayanıklılık Hesaplayıcı",
    efDesc: "Tasarruflarınızın kaç ay yeteceğini hesaplayın, 3 ila 12 aylık kişisel güvenlik hedefi belirleyin ve mevduat faiz getirilerini karşılaştırın.",
    efSeoTitle: "Acil Durum Fonu ve Nakit Dayanıklılık | Functivo",
    efSeoDesc: "Acil durum fonu aylarınızı, 3-12 aylık güvenlik hedefinizi, yüksek faizli mevduat getirilerini ve 3 kademeli rezerv stratejisini hesaplayın.",
    efBadge: "Güncellendi · Güvenlik Ağı",
    efHeading: "Acil Durum Fonu ve Nakit Rezerv Planlayıcı",
    efSubtitle: "Kriz anında paranızın kaç gün yeteceğini öğrenin, çalışma durumunuza uygun 3-12 aylık hedef belirleyin ve faiz getirilerini kıyaslayın.",
    rfNav: "Emeklilik ve Finansal Özgürlük (FIRE) Planlayıcı",
    rfDesc: "FIRE emeklilik rakamınızı, erken emeklilik yıllarınızı, güvenli çekim oranını ve Coast, Lean, Fat FIRE aşamalarını hesaplayın.",
    rfSeoTitle: "Emeklilik ve Finansal Özgürlük FIRE | Functivo",
    rfSeoDesc: "Güvenli çekim oranı ve 25 kat kuralıyla FIRE rakamınızı hesaplayın, Coast ve Lean FIRE ile erken emeklilik yolculuğunuzu planlayın.",
    rfBadge: "Güncellendi · Finansal Özgürlük",
    rfHeading: "Emeklilik ve Erken Finansal Bağımsızlık (FIRE) Planlayıcı",
    rfSubtitle: "Bileşik getiri, çekim oranı stres testleri ve Coast FIRE kilometre taşlarıyla finansal özgürlük planınızı oluşturun.",
    hysaNav: "Yüksek Faizli Mevduat vs. Vadesiz Hesap",
    hysaDesc: "Yüksek faizli mevduat getirilerini vadesiz hesaplarla karşılaştırın, stopaj vergisi ve bileşik faiz avantajlarını hesaplayın.",
    dpNav: "Ev Peşinatı ve Masraflar Birikim Hedefi",
    dpDesc: "Ev satın almak için gereken toplam nakdi (peşinat ve tapu masrafları) hesaplayın ve mevduat faiziyle birikim sürenizi görün."
  },
  ru: {
    efNav: "Калькулятор подушки безопасности и денежного запаса",
    efDesc: "Рассчитайте срок финансовой подушки в месяцах, персональные цели от 3 до 12 месяцев и доходность накопительных счетов.",
    efSeoTitle: "Калькулятор финансовой подушки безопасности | Functivo",
    efSeoDesc: "Точный расчет срока финансовой подушки безопасности, персональной цели на 3-12 месяцев, процентов по накопительному счету и 3 уровней защиты.",
    efBadge: "Обновлено · Финансовая защита",
    efHeading: "Планировщик финансовой подушки безопасности",
    efSubtitle: "Узнайте, на сколько дней хватит денег при кризисе, определите персональную цель на 3-12 месяцев и сравните доходность счетов.",
    rfNav: "Калькулятор пенсии и финансовой свободы (FIRE)",
    rfDesc: "Рассчитайте свое число FIRE, срок до раннего выхода на пенсию, безопасную ставку изъятия и уровни Coast, Lean и Fat FIRE.",
    rfSeoTitle: "Калькулятор пенсии и финансовой свободы FIRE | Functivo",
    rfSeoDesc: "Рассчитайте число FIRE по правилу 4%, спланируйте годы до финансовой независимости и смоделируйте этапы Coast, Lean и Fat FIRE.",
    rfBadge: "Обновлено · Финансовая свобода",
    rfHeading: "Планировщик пенсии и финансовой независимости (FIRE)",
    rfSubtitle: "Постройте путь к ранней пенсии с реальным сложным процентом, стресс-тестом изъятия капитала и аналитикой Coast FIRE.",
    hysaNav: "Накопительный счет против текущего счета",
    hysaDesc: "Сравните процентный доход по накопительным счетам с высокими ставками и обычным текущим счетам с учетом налогов и капитализации.",
    dpNav: "Накопление на первоначальный взнос по ипотеке",
    dpDesc: "Рассчитайте сумму для покупки жилья (первоначальный взнос и расходы на оформление) и срок накопления на доходном счете."
  },
  zh: {
    efNav: "应急备用金与现金跑道规划器",
    efDesc: "计算您的流动备用金可支撑月数、3至12个月个性化储备目标，以及高息储蓄账户复利收益与分层分配策略。",
    efSeoTitle: "应急备用金与现金跑道规划器 | Functivo",
    efSeoDesc: "精准计算应急备用金可持续月数、3至12个月安全目标、高息储蓄复利收益以及三层银行储备分配策略。",
    efBadge: "已升级 · 财务安全网",
    efHeading: "应急备用金跑道与安全储备规划器",
    efSubtitle: "明确突发危机下资金可维持天数，根据职业稳定性定制3至12个月储备目标，对比高息收益。",
    rfNav: "退休储蓄与提前退休财务自由 (FIRE) 规划器",
    rfDesc: "计算您的FIRE退休目标金额、实现财务自由所需年限、安全提款率以及Coast、Lean和Fat FIRE生活方式里程碑。",
    rfSeoTitle: "退休储蓄与FIRE财务自由规划器 | Functivo",
    rfSeoDesc: "依据安全提款率和25倍法则计算FIRE数字，预测财务自由所需年限，并对Coast、Lean与Fat FIRE层级进行建模分析。",
    rfBadge: "已升级 · 财务自由",
    rfHeading: "退休储蓄与提前退休 FIRE 数字规划器",
    rfSubtitle: "利用真实复利模型、安全提款压力测试和Coast FIRE里程碑，科学绘制提前退休与财富自由路线图。",
    hysaNav: "高息储蓄账户与传统活期储蓄收益对比",
    hysaDesc: "对比高息储蓄账户 (HYSA) 与传统银行账户利息收益，综合计算按月复利、税后净利和资金机会成本。",
    dpNav: "购房首付款与交割费用储蓄目标计算器",
    dpDesc: "计算购房所需总现金（首付款与税费），并根据高息账户复利收益测算达成购房储蓄目标所需月份。"
  },
  ja: {
    efNav: "生活防衛資金＆キャッシュランウェイ計算機",
    efDesc: "貯金が何ヶ月もつかを正確に計算し、3〜12ヶ月の安全目標を設定、高利回り普通預金での利息増加を比較します。",
    efSeoTitle: "生活防衛資金＆ランウェイ計算機 | Functivo",
    efSeoDesc: "生活防衛資金の持続月数、3〜12ヶ月の安全目標、高利回り預金の複利効果、3層の資産配分戦略をシミュレーション。",
    efBadge: "強化版 · 財務セーフティネット",
    efHeading: "生活防衛資金ランウェイ＆安全準備金プランナー",
    efSubtitle: "予期せぬ危機で生活費が何日もつかを把握し、職業や家族構成に応じた最適な防衛資金目標を算出します。",
    rfNav: "退職金＆経済的自立（FIRE）プランナー",
    rfDesc: "FIRE達成に必要な資産額、アーリーリタイアまでの年数、安全資産取崩し率、Coast・Lean・Fat FIREを計算。",
    rfSeoTitle: "退職金＆経済的自立 FIRE プランナー | Functivo",
    rfSeoDesc: "安全取崩し率と25倍ルールでFIRE目標金額を計算し、CoastやLean FIREシミュレーションで早期リタイアまでの年数を予測。",
    rfBadge: "強化版 · 経済的自立",
    rfHeading: "退職資金＆早期リタイア FIRE プランナー",
    rfSubtitle: "複利運用シミュレーション、取崩しストレステスト、Coast FIRE到達点をもとに経済的自立への道筋を可視化します。",
    hysaNav: "高金利普通預金 vs 大手銀行金利比較",
    hysaDesc: "高利回り預金口座と大手銀行の普通預金の利息差額、税引き後利益、複利効果をシミュレーションします。",
    dpNav: "住宅購入頭金＆諸費用貯蓄目標プランナー",
    dpDesc: "住宅購入に必要な総資金（頭金と諸費用）を計算し、預金金利を活用して目標達成までの積立期間を予測します。"
  },
  ko: {
    efNav: "비상금 및 현금 런웨이 계산기",
    efDesc: "현재 저축액으로 버틸 수 있는 개월 수, 3~12개월 맞춤형 비상금 목표, 고금리 파킹통장 이자 복리 효과를 계산합니다.",
    efSeoTitle: "비상금 및 현금 런웨이 계산기 | Functivo",
    efSeoDesc: "비상금 유지 가능 개월 수, 3~12개월 맞춤 목표액, 고금리 예금 복리 이자, 3단계 안전자산 배분 전략을 정밀 계산합니다.",
    efBadge: "업그레이드 · 금융 안전망",
    efHeading: "비상금 런웨이 및 안전자산 적립 플래너",
    efSubtitle: "위기 시 현재 저축으로 며칠을 버틸 수 있는지 확인하고, 소득 안정성에 맞춘 3~12개월 비상금 목표를 세우세요.",
    rfNav: "은퇴 자금 및 조기 은퇴 (FIRE) 플래너",
    rfDesc: "FIRE 은퇴 자산 목표액, 조기 은퇴까지 걸리는 기간, 안전 인출률 및 Coast, Lean, Fat FIRE 달성 시점을 계산합니다.",
    rfSeoTitle: "은퇴 자금 및 조기 은퇴 FIRE 계산기 | Functivo",
    rfSeoDesc: "안전 인출률과 25배 법칙으로 FIRE 목표액을 계산하고, Coast 및 Lean FIRE 시뮬레이션으로 경제적 자유 도달 기간을 예측하세요.",
    rfBadge: "업그레이드 · 경제적 자유",
    rfHeading: "은퇴 자금 및 조기 은퇴 FIRE 목표 플래너",
    rfSubtitle: "실질 복리 수익률, 자산 인출 지속성 테스트, Coast FIRE 지표를 통해 경제적 자유로 가는 로드맵을 설계하세요.",
    hysaNav: "고금리 파킹통장 vs 일반 입출금 통장",
    hysaDesc: "고금리 파킹통장과 일반 은행 계좌의 이자 수익 차이, 이자소득세 차감 후 실제 수익, 복리 효과를 비교합니다.",
    dpNav: "내 집 마련 계약금 및 부대비용 모으기",
    dpDesc: "주택 구입에 필요한 총 현금(계약금 및 부대비용)을 계산하고, 예금 금리를 반영한 목표 달성 기간을 산출합니다."
  },
  hi: {
    efNav: "इमरजेंसी फंड और कैश रनवे कैलकुलेटर",
    efDesc: "जानें आपकी बचत कितने महीने चलेगी, 3 से 12 महीने का सुरक्षा लक्ष्य तय करें और हाई-यील्ड बचत खाते के ब्याज की तुलना करें।",
    efSeoTitle: "इमरजेंसी फंड और कैश रनवे कैलकुलेटर | Functivo",
    efSeoDesc: "इमरजेंसी फंड के महीने, व्यक्तिगत सुरक्षा लक्ष्य, हाई-यील्ड खाते का ब्याज और 3-स्तरीय रिज़र्व रणनीति की सटीक गणना करें।",
    efBadge: "अपग्रेडेड · वित्तीय सुरक्षा",
    efHeading: "इमरजेंसी फंड रनवे और सुरक्षा रिज़र्व प्लानर",
    efSubtitle: "संकट के समय आपका पैसा कितने दिन चलेगा, अपनी आय के अनुसार 3-12 महीने का लक्ष्य तय करें और बचत रिटर्न की तुलना करें।",
    rfNav: "रिटायरमेंट और वित्तीय स्वतंत्रता (FIRE) प्लानर",
    rfDesc: "अपना FIRE रिटायरमेंट नंबर, समय से पहले रिटायरमेंट के वर्ष, सुरक्षित निकासी दर और Coast, Lean, Fat FIRE मॉडल कैलकुलेट करें।",
    rfSeoTitle: "रिटायरमेंट और वित्तीय स्वतंत्रता FIRE | Functivo",
    rfSeoDesc: "सुरक्षित निकासी दर और 25x नियम से FIRE नंबर निकालें और Coast व Lean FIRE के साथ समय से पहले रिटायरमेंट की योजना बनाएं।",
    rfBadge: "अपग्रेडेड · वित्तीय स्वतंत्रता",
    rfHeading: "रिटायरमेंट और वित्तीय स्वतंत्रता (FIRE) प्लानर",
    rfSubtitle: "वास्तविक चक्रवृद्धि वृद्धि, सुरक्षित निकासी दर (SWR) और Coast FIRE मील के पत्थर के साथ वित्तीय आज़ादी का खाका बनाएं।",
    hysaNav: "हाई-यील्ड बचत खाता बनाम सामान्य बैंक ब्याज",
    hysaDesc: "हाई-यील्ड बचत खाते और सामान्य बैंक खातों के ब्याज, कर कटौती और चक्रवृद्धि लाभ की सीधी तुलना करें।",
    dpNav: "घर की डाउन पेमेंट और रजिस्ट्री खर्च बचत लक्ष्य",
    dpDesc: "घर खरीदने के लिए आवश्यक कुल नकद राशि (डाउन पेमेंट और रजिस्ट्री) की गणना करें और बचत खाते से लक्ष्य अवधि जानें।"
  },
  bn: {
    efNav: "জরুরি ফান্ড ও নগদ ব্যাকআপ ক্যালকুলেটর",
    efDesc: "আপনার সঞ্চয় কত মাস চলবে তা হিসাব করুন, ৩ থেকে ১২ মাসের ব্যক্তিগত নিরাপত্তা লক্ষ্য নির্ধারণ করুন এবং সেভিংস মুনাফা তুলনা করুন।",
    efSeoTitle: "জরুরি ফান্ড ও নগদ ব্যাকআপ ক্যালকুলেটর | Functivo",
    efSeoDesc: "জরুরি ফান্ডের মাস, ব্যক্তিগত সঞ্চয় লক্ষ্য, উচ্চ মুনাফার অ্যাকাউন্টের সুদ এবং ৩-স্তরের ব্যাকআপ কৌশলের নিখুঁত হিসাব করুন।",
    efBadge: "আপগ্রেডেড · আর্থিক সুরক্ষা",
    efHeading: "জরুরি ফান্ড ব্যাকআপ ও নিরাপত্তা সঞ্চয় প্ল্যানার",
    efSubtitle: "সংকটের সময়ে আপনার অর্থ কত দিন টিকবে তা জানুন এবং আয়ের স্থিতিশীলতা অনুযায়ী উপযুক্ত ৩-১২ মাসের লক্ষ্য তৈরি করুন।",
    rfNav: "অবসর ও আর্থিক স্বাধীনতা (FIRE) প্ল্যানার",
    rfDesc: "আপনার FIRE অবসর লক্ষ্যমাত্রা, আগাম অবসরের বছর, নিরাপদ উত্তোলন হার এবং Coast, Lean, Fat FIRE মডেল গণনা করুন।",
    rfSeoTitle: "অবসর ও আর্থিক স্বাধীনতা FIRE প্ল্যানার | Functivo",
    rfSeoDesc: "নিরাপদ উত্তোলন হার ও ২৫ গুণ নিয়মে FIRE সংখ্যা বের করুন এবং Coast ও Lean FIRE সহ আর্থিক স্বাধীনতার পথ পরিকল্পনা করুন।",
    rfBadge: "আপগ্রেডেড · আর্থিক স্বাধীনতা",
    rfHeading: "অবসর ও আগাম আর্থিক স্বাধীনতা (FIRE) প্ল্যানার",
    rfSubtitle: "চক্রবৃদ্ধি মুনাফা, উত্তোলন সক্ষমতা পরীক্ষা এবং Coast FIRE মাইলফলক সহ আপনার আর্থিক মুক্তির পরিকল্পনা তৈরি করুন।",
    hysaNav: "উচ্চ মুনাফার সঞ্চয়ী বনাম সাধারণ ব্যাংক অ্যাকাউন্ট",
    hysaDesc: "উচ্চ মুনাফার সঞ্চয়ী অ্যাকাউন্ট এবং সাধারণ চলতি অ্যাকাউন্টের লভ্যাংশ, কর এবং চক্রবৃদ্ধি মুনাফার পার্থক্য তুলনা করুন।",
    dpNav: "বাড়ি কেনার ডাউন পেমেন্ট ও আনুষঙ্গিক খরচ সঞ্চয়",
    dpDesc: "বাড়ি কেনার প্রয়োজনীয় মোট নগদ (ডাউন পেমেন্ট ও দলিল খরচ) হিসাব করুন এবং জমার মুনাফায় লক্ষ্য অর্জনের সময় দেখুন।"
  },
  id: {
    efNav: "Kalkulator Dana Darurat & Runway Keuangan",
    efDesc: "Hitung berapa bulan tabungan darurat bertahan, target 3 hingga 12 bulan sesuai profil risiko, dan bunga tabungan imbal hasil tinggi.",
    efSeoTitle: "Kalkulator Dana Darurat & Runway | Functivo",
    efSeoDesc: "Hitung durasi dana darurat, target cadangan 3-12 bulan, imbal hasil rekening bunga tinggi, dan strategi alokasi 3 tingkat.",
    efBadge: "Diperbarui · Jaring Pengaman",
    efHeading: "Perencana Runway Dana Darurat & Cadangan Kas",
    efSubtitle: "Ketahui berapa hari tabungan Anda mampu bertahan saat krisis, sesuaikan target 3-12 bulan, dan bandingkan imbal hasil tabungan.",
    rfNav: "Perencana Pensiun & Kebebasan Finansial (FIRE)",
    rfDesc: "Hitung angka FIRE pensiun Anda, estimasi tahun menuju kebebasan finansial, tingkat penarikan aman, dan simulasi Coast FIRE.",
    rfSeoTitle: "Perencana Pensiun & FIRE Kebebasan Finansial | Functivo",
    rfSeoDesc: "Hitung angka FIRE dengan aturan 25x dan tingkat penarikan aman, serta proyeksikan tahun pensiun dini dengan Coast dan Lean FIRE.",
    rfBadge: "Diperbarui · Kebebasan Finansial",
    rfHeading: "Perencana Pensiun & Angka FIRE Kebebasan Finansial",
    rfSubtitle: "Rancang kebebasan finansial dengan bunga berbunga riil, uji ketahanan penarikan dana, dan analisis target Coast FIRE.",
    hysaNav: "Tabungan Bunga Tinggi vs. Rekening Biasa",
    hysaDesc: "Bandingkan pendapatan bunga di rekening tabungan imbal hasil tinggi versus bank konvensional, termasuk pajak dan bunga berbunga.",
    dpNav: "Target Tabungan Uang Muka Rumah & Biaya Akad",
    dpDesc: "Hitung total uang tunai untuk membeli rumah (DP dan biaya penutupan) serta proyeksikan waktu menabung di rekening bunga tinggi."
  }
};

// Generate for all 11 configs
for (const [code, c] of Object.entries(configs)) {
  const bundle = {
    emergencyFund: {
      ...EXPANSION_PHASE5_EN.emergencyFund,
      navName: c.efNav,
      shortDesc: c.efDesc,
      seoTitle: c.efSeoTitle,
      seoDescription: c.efSeoDesc,
      badge: c.efBadge,
      heading: c.efHeading,
      subtitle: c.efSubtitle,
      subroutes: {
        runway: { ...EXPANSION_PHASE5_EN.emergencyFund.subroutes.runway, title: `${c.efNav.split(" ")[0]} | Functivo` },
        "target-months": { ...EXPANSION_PHASE5_EN.emergencyFund.subroutes["target-months"], title: `${c.efNav.split(" ")[0]} Target | Functivo` },
        "hysa-growth": { ...EXPANSION_PHASE5_EN.emergencyFund.subroutes["hysa-growth"], title: `${c.hysaNav.split(" ")[0]} Growth | Functivo` },
        "tiered-strategy": { ...EXPANSION_PHASE5_EN.emergencyFund.subroutes["tiered-strategy"], title: `3-Tier ${c.efNav.split(" ")[0]} | Functivo` },
      }
    },
    retirementFire: {
      ...EXPANSION_PHASE5_EN.retirementFire,
      navName: c.rfNav,
      shortDesc: c.rfDesc,
      seoTitle: c.rfSeoTitle,
      seoDescription: c.rfSeoDesc,
      badge: c.rfBadge,
      heading: c.rfHeading,
      subtitle: c.rfSubtitle,
      subroutes: {
        "fire-number": { ...EXPANSION_PHASE5_EN.retirementFire.subroutes["fire-number"], title: `FIRE Number | Functivo` },
        "coast-fire": { ...EXPANSION_PHASE5_EN.retirementFire.subroutes["coast-fire"], title: `Coast FIRE | Functivo` },
        "lean-vs-fat": { ...EXPANSION_PHASE5_EN.retirementFire.subroutes["lean-vs-fat"], title: `Lean vs Fat FIRE | Functivo` },
        "withdrawal-strategy": { ...EXPANSION_PHASE5_EN.retirementFire.subroutes["withdrawal-strategy"], title: `Retirement Drawdown | Functivo` },
      }
    },
    highYieldSavings: {
      navName: c.hysaNav,
      shortDesc: c.hysaDesc,
    },
    downPaymentGoal: {
      navName: c.dpNav,
      shortDesc: c.dpDesc,
    }
  };
  writeBundle(code, bundle);
}

console.log("All locale bundles generated!");
