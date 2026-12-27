import type { LocaleCode } from "./translations";
import type { MathPuzzleMeta, PuzzleCategoryId } from "@/lib/puzzles-catalog";
import { CLASSIC_PUZZLE_EXTRA } from "./puzzles-classic-extra";
import { localizeItalianPuzzle } from "./it-puzzles";
import { localizeBengaliPuzzle } from "./bn-puzzles";
import { localizeIndonesianPuzzle } from "./id-puzzles";

export type ExtraLocale = Exclude<LocaleCode, "en" | "ar" | "it" | "bn" | "id">;

const CATEGORY_EXTRA: Record<PuzzleCategoryId, Record<Exclude<LocaleCode, "en" | "ar">, string>> = {
  classic: {
    es: "Lógica clásica",
    fr: "Énigme classique",
    de: "Klassisches Rätsel",
    pt: "Lógica clássica",
    "pt-pt": "Lógica clássica",
    tr: "Klasik Zekâ",
    zh: "经典数学谜题",
    ru: "Классическая задача",
    hi: "क्लासिक गणित पहेली",
    ja: "定番パズル",
    ko: "클래식 퍼즐",
    it: "Logica classica",
    bn: "ক্লাসিক যুক্তি",
    id: "Logika klasik",
  },
  finance: {
    es: "Puzzles financieros",
    fr: "Énigmes financières",
    de: "Finanzrätsel",
    pt: "Desafios financeiros",
    "pt-pt": "Desafios financeiros",
    tr: "Finans Bulmacaları",
    zh: "金融计算谜题",
    ru: "Финансовые задачи",
    hi: "वित्तीय पहेलियाँ",
    ja: "マネー・金融パズル",
    ko: "금융·돈 퍼즐",
    it: "Enigmi finanziari",
    bn: "আর্থিক ধাঁধা",
    id: "Teka-teki keuangan",
  },
  mental: {
    es: "Cálculo mental",
    fr: "Calcul mental",
    de: "Kopfrechnen",
    pt: "Cálculo mental",
    "pt-pt": "Cálculo mental",
    tr: "Zihinden Matematik",
    zh: "心算挑战",
    ru: "Устный счёт",
    hi: "मानसिक गणित",
    ja: "暗算チャレンジ",
    ko: "암산 챌린지",
    it: "Calcolo mentale",
    bn: "মানসিক গণিত",
    id: "Hitung cepat",
  },
  science: {
    es: "Lógica científica",
    fr: "Logique scientifique",
    de: "Wissenschaftslogik",
    pt: "Lógica científica",
    "pt-pt": "Lógica científica",
    tr: "Bilimsel Mantık",
    zh: "科学逻辑",
    ru: "Научная логика",
    hi: "वैज्ञानिक तर्क",
    ja: "科学ロジック",
    ko: "과학 논리",
    it: "Logica scientifica",
    bn: "বৈজ্ঞানিক যুক্তি",
    id: "Logika ilmiah",
  },
};

interface TemplateStrings {
  title: string;
  prompt: (...args: string[]) => string;
  hint: (...args: string[]) => string;
  explanation: (...args: string[]) => string;
}

const TEMPLATES: Record<string, Record<ExtraLocale, TemplateStrings>> = {
  "mental-next-number": {
    es: {
      title: "Encuentra el siguiente número",
      prompt: (seq) => `¿Qué número sigue en esta secuencia? ${seq} -> ?`,
      hint: (d) => `Observa la diferencia constante sumada en cada paso (+${d}).`,
      explanation: (last, d, ans) => `Cada paso suma ${d}: ${last} + ${d} = ${ans}.`,
    },
    fr: {
      title: "Trouver le nombre suivant",
      prompt: (seq) => `Quel nombre suit dans cette suite ? ${seq} -> ?`,
      hint: (d) => `Repérez l'écart constant ajouté à chaque étape (+${d}).`,
      explanation: (last, d, ans) => `Chaque étape ajoute ${d} : ${last} + ${d} = ${ans}.`,
    },
    de: {
      title: "Nächste Zahl finden",
      prompt: (seq) => `Welche Zahl folgt in dieser Reihe? ${seq} -> ?`,
      hint: (d) => `Achte auf die konstante Differenz (+${d}) pro Schritt.`,
      explanation: (last, d, ans) => `Jeder Schritt addiert ${d}: ${last} + ${d} = ${ans}.`,
    },
    pt: {
      title: "Encontre o próximo número",
      prompt: (seq) => `Qual número vem a seguir? ${seq} -> ?`,
      hint: (d) => `Note a diferença constante somada a cada passo (+${d}).`,
      explanation: (last, d, ans) => `Cada passo soma ${d}: ${last} + ${d} = ${ans}.`,
    },
    "pt-pt": {
      title: "Encontre o número seguinte",
      prompt: (seq) => `Qual é o número seguinte na sequência? ${seq} -> ?`,
      hint: (d) => `Repare na diferença constante somada (+${d}).`,
      explanation: (last, d, ans) => `Cada passo soma ${d}: ${last} + ${d} = ${ans}.`,
    },
    tr: {
      title: "Sonraki sayıyı bul",
      prompt: (seq) => `Bu dizide sonraki sayı kaçtır? ${seq} -> ?`,
      hint: (d) => `Her adımda eklenen sabit farka dikkat edin (+${d}).`,
      explanation: (last, d, ans) => `Her adımda ${d} eklenir: ${last} + ${d} = ${ans}.`,
    },
    zh: {
      title: "找出下一个数字",
      prompt: (seq) => `以下数列的下一个数字是多少？${seq} -> ?`,
      hint: (d) => `注意每一步增加的固定差值 (+${d})。`,
      explanation: (last, d, ans) => `每步加 ${d}：${last} + ${d} = ${ans}。`,
    },
    ru: {
      title: "Найдите следующее число",
      prompt: (seq) => `Какое число продолжает ряд? ${seq} -> ?`,
      hint: (d) => `Обратите внимание на постоянный шаг (+${d}).`,
      explanation: (last, d, ans) => `На каждом шаге прибавляется ${d}: ${last} + ${d} = ${ans}.`,
    },
    hi: {
      title: "अगली संख्या खोजें",
      prompt: (seq) => `इस श्रेणी में अगली संख्या क्या होगी? ${seq} -> ?`,
      hint: (d) => `हर चरण में जुड़ने वाले समान अंतर (+${d}) को देखें।`,
      explanation: (last, d, ans) => `हर बार ${d} जुड़ता है: ${last} + ${d} = ${ans}।`,
    },
    ja: {
      title: "次の数を求める",
      prompt: (seq) => `この数列の次の数はいくつですか？ ${seq} -> ?`,
      hint: (d) => `毎回足される一定の差 (+${d}) に注目しましょう。`,
      explanation: (last, d, ans) => `毎回 ${d} を足します: ${last} + ${d} = ${ans}。`,
    },
    ko: {
      title: "다음 수 찾기",
      prompt: (seq) => `이 수열의 다음 수는 무엇인가요? ${seq} -> ?`,
      hint: (d) => `매번 더해지는 일정한 차이 (+${d})를 살펴보세요.`,
      explanation: (last, d, ans) => `매번 ${d}씩 더합니다: ${last} + ${d} = ${ans}.`,
    },
  },
  "finance-discount-price": {
    es: {
      title: "Precio final tras un descuento",
      prompt: (p, d) => `Un artículo cuesta ${p} y tiene un ${d}% de descuento. ¿Cuál es el precio final?`,
      hint: (p, d) => `Multiplica ${p} por (1 - ${d}/100) o resta el ${d}%.`,
      explanation: (p, d, ans) => `${p} × (1 - ${d}/100) = ${ans}.`,
    },
    fr: {
      title: "Calculer le prix après remise",
      prompt: (p, d) => `Un article coûte ${p} avec une remise de ${d}%. Quel est le prix soldé ?`,
      hint: (p, d) => `Multipliez ${p} par (1 - ${d}/100).`,
      explanation: (p, d, ans) => `${p} × (1 - ${d}/100) = ${ans}.`,
    },
    de: {
      title: "Rabattpreis berechnen",
      prompt: (p, d) => `Ein Artikel kostet ${p} und hat ${d}% Rabatt. Wie hoch ist der Endpreis?`,
      hint: (p, d) => `Multipliziere ${p} mit (1 - ${d}/100).`,
      explanation: (p, d, ans) => `${p} × (1 - ${d}/100) = ${ans}.`,
    },
    pt: {
      title: "Calcular preço com desconto",
      prompt: (p, d) => `Um item custa ${p} e tem ${d}% de desconto. Qual é o preço final?`,
      hint: (p, d) => `Multiplique ${p} por (1 - ${d}/100).`,
      explanation: (p, d, ans) => `${p} × (1 - ${d}/100) = ${ans}.`,
    },
    "pt-pt": {
      title: "Calcular preço com desconto",
      prompt: (p, d) => `Um artigo custa ${p} e tem ${d}% de desconto. Qual é o preço final?`,
      hint: (p, d) => `Multiplique ${p} por (1 - ${d}/100).`,
      explanation: (p, d, ans) => `${p} × (1 - ${d}/100) = ${ans}.`,
    },
    tr: {
      title: "İndirimli fiyatı hesapla",
      prompt: (p, d) => `Fiyatı ${p} olan bir üründe %${d} indirim var. İndirimli fiyat nedir?`,
      hint: (p, d) => `${p} değerini (1 - ${d}/100) ile çarpın.`,
      explanation: (p, d, ans) => `${p} × (1 - ${d}/100) = ${ans}.`,
    },
    zh: {
      title: "计算折后价格",
      prompt: (p, d) => `某商品原价 ${p}，优惠 ${d}%。折后价格是多少？`,
      hint: (p, d) => `用 ${p} 乘以 (1 - ${d}/100)。`,
      explanation: (p, d, ans) => `${p} × (1 - ${d}/100) = ${ans}。`,
    },
    ru: {
      title: "Цена со скидкой",
      prompt: (p, d) => `Товар стоит ${p}, скидка ${d}%. Какова итоговая цена?`,
      hint: (p, d) => `Умножьте ${p} на (1 - ${d}/100).`,
      explanation: (p, d, ans) => `${p} × (1 - ${d}/100) = ${ans}.`,
    },
    hi: {
      title: "छूट के बाद मूल्य निकालें",
      prompt: (p, d) => `एक वस्तु की कीमत ${p} है और इस पर ${d}% छूट है। अंतिम मूल्य क्या है?`,
      hint: (p, d) => `${p} को (1 - ${d}/100) से गुणा करें।`,
      explanation: (p, d, ans) => `${p} × (1 - ${d}/100) = ${ans}।`,
    },
    ja: {
      title: "割引後の価格を計算",
      prompt: (p, d) => `定価 ${p} の商品が ${d}% 引きです。販売価格はいくらですか？`,
      hint: (p, d) => `${p} に (1 - ${d}/100) を掛けます。`,
      explanation: (p, d, ans) => `${p} × (1 - ${d}/100) = ${ans}。`,
    },
    ko: {
      title: "할인 후 가격 계산",
      prompt: (p, d) => `정가 ${p}인 상품이 ${d}% 할인됩니다. 판매 가격은 얼마인가요?`,
      hint: (p, d) => `${p}에 (1 - ${d}/100)을 곱하세요.`,
      explanation: (p, d, ans) => `${p} × (1 - ${d}/100) = ${ans}.`,
    },
  },
  "science-average-speed": {
    es: {
      title: "Calcular la velocidad media",
      prompt: (dist, hrs) => `Un vehículo recorre ${dist} km en ${hrs} horas. ¿Cuál es su velocidad media en km/h?`,
      hint: () => "Velocidad media = distancia total ÷ tiempo total.",
      explanation: (dist, hrs, ans) => `${dist} ÷ ${hrs} = ${ans} km/h.`,
    },
    fr: {
      title: "Calculer la vitesse moyenne",
      prompt: (dist, hrs) => `Un véhicule parcourt ${dist} km en ${hrs} heures. Quelle est sa vitesse moyenne (km/h) ?`,
      hint: () => "Vitesse moyenne = distance totale ÷ temps total.",
      explanation: (dist, hrs, ans) => `${dist} ÷ ${hrs} = ${ans} km/h.`,
    },
    de: {
      title: "Durchschnittsgeschwindigkeit",
      prompt: (dist, hrs) => `Ein Fahrzeug legt ${dist} km in ${hrs} Stunden zurück. Wie hoch ist das Tempo (km/h)?`,
      hint: () => "Durchschnittsgeschwindigkeit = Gesamtstrecke ÷ Gesamtzeit.",
      explanation: (dist, hrs, ans) => `${dist} ÷ ${hrs} = ${ans} km/h.`,
    },
    pt: {
      title: "Calcular velocidade média",
      prompt: (dist, hrs) => `Um veículo percorre ${dist} km em ${hrs} horas. Qual é a velocidade média (km/h)?`,
      hint: () => "Velocidade média = distância total ÷ tempo total.",
      explanation: (dist, hrs, ans) => `${dist} ÷ ${hrs} = ${ans} km/h.`,
    },
    "pt-pt": {
      title: "Calcular velocidade média",
      prompt: (dist, hrs) => `Um veículo percorre ${dist} km em ${hrs} horas. Qual é a velocidade média (km/h)?`,
      hint: () => "Velocidade média = distância total ÷ tempo total.",
      explanation: (dist, hrs, ans) => `${dist} ÷ ${hrs} = ${ans} km/h.`,
    },
    tr: {
      title: "Ortalama hızı hesapla",
      prompt: (dist, hrs) => `Bir araç ${hrs} saatte ${dist} km yol alıyor. Ortalama hızı (km/sa) nedir?`,
      hint: () => "Ortalama hız = toplam mesafe ÷ toplam süre.",
      explanation: (dist, hrs, ans) => `${dist} ÷ ${hrs} = ${ans} km/sa.`,
    },
    zh: {
      title: "计算平均速度",
      prompt: (dist, hrs) => `一辆车在 ${hrs} 小时内行驶 ${dist} 公里，平均速度是多少 (km/h)？`,
      hint: () => "平均速度 = 总距离 ÷ 总时间。",
      explanation: (dist, hrs, ans) => `${dist} ÷ ${hrs} = ${ans} km/h。`,
    },
    ru: {
      title: "Вычислить среднюю скорость",
      prompt: (dist, hrs) => `Транспорт проезжает ${dist} км за ${hrs} ч. Какова средняя скорость (км/ч)?`,
      hint: () => "Средняя скорость = общее расстояние ÷ общее время.",
      explanation: (dist, hrs, ans) => `${dist} ÷ ${hrs} = ${ans} км/ч.`,
    },
    hi: {
      title: "औसत गति निकालें",
      prompt: (dist, hrs) => `एक वाहन ${hrs} घंटे में ${dist} किमी चलता है। औसत गति (km/h) क्या है?`,
      hint: () => "औसत गति = कुल दूरी ÷ कुल समय।",
      explanation: (dist, hrs, ans) => `${dist} ÷ ${hrs} = ${ans} km/h।`,
    },
    ja: {
      title: "平均速度を計算",
      prompt: (dist, hrs) => `車が ${hrs} 時間で ${dist} km 進みます。平均時速(km/h)は？`,
      hint: () => "平均速度 = 総距離 ÷ 総時間。",
      explanation: (dist, hrs, ans) => `${dist} ÷ ${hrs} = ${ans} km/h。`,
    },
    ko: {
      title: "평균 속도 계산",
      prompt: (dist, hrs) => `자동차가 ${hrs}시간 동안 ${dist}km를 달립니다. 평균 시속(km/h)은?`,
      hint: () => "평균 속도 = 총 거리 ÷ 총 시간.",
      explanation: (dist, hrs, ans) => `${dist} ÷ ${hrs} = ${ans} km/h.`,
    },
  },
  "mental-multiplication-sequence": {
    es: {
      title: "Completa la secuencia geométrica",
      prompt: (seq) => `¿Qué número reemplaza el signo? ${seq} -> ?`,
      hint: (r) => `Cada término se multiplica por ${r} para obtener el siguiente.`,
      explanation: (last, r, ans) => `${last} × ${r} = ${ans}.`,
    },
    fr: {
      title: "Compléter la suite géométrique",
      prompt: (seq) => `Quel nombre remplace le point d'interrogation ? ${seq} -> ?`,
      hint: (r) => `Chaque terme est multiplié par ${r}.`,
      explanation: (last, r, ans) => `${last} × ${r} = ${ans}.`,
    },
    de: {
      title: "Multiplikationsreihe ergänzen",
      prompt: (seq) => `Welche Zahl ersetzt das Fragezeichen? ${seq} -> ?`,
      hint: (r) => `Jedes Glied wird mit ${r} multipliziert.`,
      explanation: (last, r, ans) => `${last} × ${r} = ${ans}.`,
    },
    pt: {
      title: "Complete a sequência de multiplicação",
      prompt: (seq) => `Qual número substitui a interrogação? ${seq} -> ?`,
      hint: (r) => `Cada termo é multiplicado por ${r}.`,
      explanation: (last, r, ans) => `${last} × ${r} = ${ans}.`,
    },
    "pt-pt": {
      title: "Complete a sequência geométrica",
      prompt: (seq) => `Que número substitui o ponto de interrogação? ${seq} -> ?`,
      hint: (r) => `Cada termo é multiplicado por ${r}.`,
      explanation: (last, r, ans) => `${last} × ${r} = ${ans}.`,
    },
    tr: {
      title: "Çarpım dizisini tamamla",
      prompt: (seq) => `Soru işaretinin yerine hangi sayı gelir? ${seq} -> ?`,
      hint: (r) => `Her terim ${r} ile çarpılır.`,
      explanation: (last, r, ans) => `${last} × ${r} = ${ans}.`,
    },
    zh: {
      title: "补全等比数列",
      prompt: (seq) => `问号处应填什么数字？${seq} -> ?`,
      hint: (r) => `每一项乘以 ${r} 得到下一项。`,
      explanation: (last, r, ans) => `${last} × ${r} = ${ans}。`,
    },
    ru: {
      title: "Продолжите геометрический ряд",
      prompt: (seq) => `Какое число заменит знак вопроса? ${seq} -> ?`,
      hint: (r) => `Каждый член умножается на ${r}.`,
      explanation: (last, r, ans) => `${last} × ${r} = ${ans}.`,
    },
    hi: {
      title: "गुणन श्रेणी पूरी करें",
      prompt: (seq) => `प्रश्नवाचक चिह्न पर कौन-सी संख्या आएगी? ${seq} -> ?`,
      hint: (r) => `हर पद को ${r} से गुणा किया जा रहा है।`,
      explanation: (last, r, ans) => `${last} × ${r} = ${ans}।`,
    },
    ja: {
      title: "等比数列の次を求める",
      prompt: (seq) => `？に入る数はいくつですか？ ${seq} -> ?`,
      hint: (r) => `各項に ${r} を掛けて次の項を作ります。`,
      explanation: (last, r, ans) => `${last} × ${r} = ${ans}。`,
    },
    ko: {
      title: "등비수열 다음 수 찾기",
      prompt: (seq) => `?에 들어갈 수는 무엇인가요? ${seq} -> ?`,
      hint: (r) => `각 항에 ${r}을 곱해 다음 항을 만듭니다.`,
      explanation: (last, r, ans) => `${last} × ${r} = ${ans}.`,
    },
  },
  "finance-compound-interest": {
    es: {
      title: "Resuelve el interés compuesto",
      prompt: (p, r, t) => `Una inversión de ${p} crece ${r}% anual durante ${t} años con interés compuesto. ¿Valor final?`,
      hint: (p, r, t) => `Usa A = ${p} × (1 + ${r}/100)^${t}.`,
      explanation: (p, r, t, ans) => `${p} × (1 + ${r}/100)^${t} = ${ans}.`,
    },
    fr: {
      title: "Calculer les intérêts composés",
      prompt: (p, r, t) => `Un capital de ${p} croît de ${r}% par an pendant ${t} ans (composé). Quelle est sa valeur finale ?`,
      hint: (p, r, t) => `Utilisez A = ${p} × (1 + ${r}/100)^${t}.`,
      explanation: (p, r, t, ans) => `${p} × (1 + ${r}/100)^${t} = ${ans}.`,
    },
    de: {
      title: "Zinseszins berechnen",
      prompt: (p, r, t) => `Eine Anlage von ${p} wächst ${t} Jahre lang um ${r}% jährlich. Wie hoch ist der Endwert?`,
      hint: (p, r, t) => `Nutze A = ${p} × (1 + ${r}/100)^${t}.`,
      explanation: (p, r, t, ans) => `${p} × (1 + ${r}/100)^${t} = ${ans}.`,
    },
    pt: {
      title: "Calcular juros compostos",
      prompt: (p, r, t) => `Um investimento de ${p} rende ${r}% ao ano por ${t} anos (compostos). Qual o valor final?`,
      hint: (p, r, t) => `Use A = ${p} × (1 + ${r}/100)^${t}.`,
      explanation: (p, r, t, ans) => `${p} × (1 + ${r}/100)^${t} = ${ans}.`,
    },
    "pt-pt": {
      title: "Calcular juros compostos",
      prompt: (p, r, t) => `Um investimento de ${p} cresce ${r}% ao ano durante ${t} anos. Qual o valor final?`,
      hint: (p, r, t) => `Use A = ${p} × (1 + ${r}/100)^${t}.`,
      explanation: (p, r, t, ans) => `${p} × (1 + ${r}/100)^${t} = ${ans}.`,
    },
    tr: {
      title: "Bileşik faiz hesapla",
      prompt: (p, r, t) => `${p} tutarındaki yatırım ${t} yıl boyunca yıllık %${r} bileşik büyürse son değeri nedir?`,
      hint: (p, r, t) => `A = ${p} × (1 + ${r}/100)^${t} formülünü kullanın.`,
      explanation: (p, r, t, ans) => `${p} × (1 + ${r}/100)^${t} = ${ans}.`,
    },
    zh: {
      title: "计算复利终值",
      prompt: (p, r, t) => `本金 ${p} 按年利率 ${r}% 复利增长 ${t} 年，最终价值是多少？`,
      hint: (p, r, t) => `公式：${p} × (1 + ${r}/100)^${t}。`,
      explanation: (p, r, t, ans) => `${p} × (1 + ${r}/100)^${t} = ${ans}。`,
    },
    ru: {
      title: "Сложный процент",
      prompt: (p, r, t) => `Вложение ${p} растёт на ${r}% в год ${t} г. с капитализацией. Итоговая сумма?`,
      hint: (p, r, t) => `Используйте A = ${p} × (1 + ${r}/100)^${t}.`,
      explanation: (p, r, t, ans) => `${p} × (1 + ${r}/100)^${t} = ${ans}.`,
    },
    hi: {
      title: "चक्रवृद्धि ब्याज हल करें",
      prompt: (p, r, t) => `${p} का निवेश ${t} वर्षों तक ${r}% वार्षिक चक्रवृद्धि ब्याज से बढ़ता है। अंतिम मान क्या है?`,
      hint: (p, r, t) => `सूत्र: ${p} × (1 + ${r}/100)^${t}।`,
      explanation: (p, r, t, ans) => `${p} × (1 + ${r}/100)^${t} = ${ans}।`,
    },
    ja: {
      title: "複利の将来価値を計算",
      prompt: (p, r, t) => `元本 ${p} を年利 ${r}% で ${t} 年複利運用すると最終金額はいくらですか？`,
      hint: (p, r, t) => `式: ${p} × (1 + ${r}/100)^${t}。`,
      explanation: (p, r, t, ans) => `${p} × (1 + ${r}/100)^${t} = ${ans}。`,
    },
    ko: {
      title: "복리 미래 가치 계산",
      prompt: (p, r, t) => `원금 ${p}을 연리 ${r}%로 ${t}년 복리 운용하면 최종 금액은?`,
      hint: (p, r, t) => `공식: ${p} × (1 + ${r}/100)^${t}.`,
      explanation: (p, r, t, ans) => `${p} × (1 + ${r}/100)^${t} = ${ans}.`,
    },
  },
  "science-density": {
    es: {
      title: "Calcular la densidad del material",
      prompt: (m, v) => `Una muestra tiene masa ${m} g y volumen ${v} cm³. ¿Cuál es su densidad en g/cm³?`,
      hint: () => "Densidad = masa ÷ volumen.",
      explanation: (m, v, ans) => `${m} ÷ ${v} = ${ans} g/cm³.`,
    },
    fr: {
      title: "Calculer la masse volumique",
      prompt: (m, v) => `Un échantillon pèse ${m} g pour ${v} cm³. Quelle est sa densité (g/cm³) ?`,
      hint: () => "Densité = masse ÷ volume.",
      explanation: (m, v, ans) => `${m} ÷ ${v} = ${ans} g/cm³.`,
    },
    de: {
      title: "Materialdichte berechnen",
      prompt: (m, v) => `Eine Probe hat ${m} g Masse und ${v} cm³ Volumen. Wie groß ist die Dichte (g/cm³)?`,
      hint: () => "Dichte = Masse ÷ Volumen.",
      explanation: (m, v, ans) => `${m} ÷ ${v} = ${ans} g/cm³.`,
    },
    pt: {
      title: "Calcular densidade do material",
      prompt: (m, v) => `Uma amostra tem massa de ${m} g e volume de ${v} cm³. Qual é a densidade (g/cm³)?`,
      hint: () => "Densidade = massa ÷ volume.",
      explanation: (m, v, ans) => `${m} ÷ ${v} = ${ans} g/cm³.`,
    },
    "pt-pt": {
      title: "Calcular densidade do material",
      prompt: (m, v) => `Uma amostra tem massa de ${m} g e volume de ${v} cm³. Qual é a densidade (g/cm³)?`,
      hint: () => "Densidade = massa ÷ volume.",
      explanation: (m, v, ans) => `${m} ÷ ${v} = ${ans} g/cm³.`,
    },
    tr: {
      title: "Madde yoğunluğunu hesapla",
      prompt: (m, v) => `Kütlesi ${m} g, hacmi ${v} cm³ olan örneğin yoğunluğu (g/cm³) nedir?`,
      hint: () => "Yoğunluk = kütle ÷ hacim.",
      explanation: (m, v, ans) => `${m} ÷ ${v} = ${ans} g/cm³.`,
    },
    zh: {
      title: "计算物质密度",
      prompt: (m, v) => `样品质量为 ${m} g，体积为 ${v} cm³。密度是多少 (g/cm³)？`,
      hint: () => "密度 = 质量 ÷ 体积。",
      explanation: (m, v, ans) => `${m} ÷ ${v} = ${ans} g/cm³。`,
    },
    ru: {
      title: "Плотность вещества",
      prompt: (m, v) => `Масса образца ${m} г, объём ${v} см³. Какова его плотность (г/см³)?`,
      hint: () => "Плотность = масса ÷ объём.",
      explanation: (m, v, ans) => `${m} ÷ ${v} = ${ans} г/см³.`,
    },
    hi: {
      title: "पदार्थ का घनत्व निकालें",
      prompt: (m, v) => `एक नमूने का द्रव्यमान ${m} g और आयतन ${v} cm³ है। घनत्व (g/cm³) क्या है?`,
      hint: () => "घनत्व = द्रव्यमान ÷ आयतन।",
      explanation: (m, v, ans) => `${m} ÷ ${v} = ${ans} g/cm³।`,
    },
    ja: {
      title: "物質の密度を計算",
      prompt: (m, v) => `質量 ${m} g、体積 ${v} cm³ の試料の密度(g/cm³)は？`,
      hint: () => "密度 = 質量 ÷ 体積。",
      explanation: (m, v, ans) => `${m} ÷ ${v} = ${ans} g/cm³。`,
    },
    ko: {
      title: "물질의 밀도 계산",
      prompt: (m, v) => `질량 ${m}g, 부피 ${v}cm³인 시료의 밀도(g/cm³)는?`,
      hint: () => "밀도 = 질량 ÷ 부피.",
      explanation: (m, v, ans) => `${m} ÷ ${v} = ${ans} g/cm³.`,
    },
  },
  "mental-missing-number": {
    es: {
      title: "Halla el número que falta",
      prompt: (a, b) => `¿Qué número hace correcta la ecuación? ${a} + ? = ${b}`,
      hint: (a, b) => `Resta ${a} de ${b}.`,
      explanation: (a, b, ans) => `${b} - ${a} = ${ans}.`,
    },
    fr: {
      title: "Trouver le nombre manquant",
      prompt: (a, b) => `Quel nombre complète cette équation ? ${a} + ? = ${b}`,
      hint: (a, b) => `Soustrayez ${a} de ${b}.`,
      explanation: (a, b, ans) => `${b} - ${a} = ${ans}.`,
    },
    de: {
      title: "Fehlende Zahl finden",
      prompt: (a, b) => `Welche Zahl löst die Gleichung? ${a} + ? = ${b}`,
      hint: (a, b) => `Ziehe ${a} von ${b} ab.`,
      explanation: (a, b, ans) => `${b} - ${a} = ${ans}.`,
    },
    pt: {
      title: "Encontre o número faltante",
      prompt: (a, b) => `Qual número torna a equação correta? ${a} + ? = ${b}`,
      hint: (a, b) => `Subtraia ${a} de ${b}.`,
      explanation: (a, b, ans) => `${b} - ${a} = ${ans}.`,
    },
    "pt-pt": {
      title: "Encontre o número em falta",
      prompt: (a, b) => `Que número torna a equação correta? ${a} + ? = ${b}`,
      hint: (a, b) => `Subtraia ${a} de ${b}.`,
      explanation: (a, b, ans) => `${b} - ${a} = ${ans}.`,
    },
    tr: {
      title: "Eksik sayıyı bul",
      prompt: (a, b) => `Denklemi doğru yapan sayı nedir? ${a} + ? = ${b}`,
      hint: (a, b) => `${b} sayısından ${a} çıkarın.`,
      explanation: (a, b, ans) => `${b} - ${a} = ${ans}.`,
    },
    zh: {
      title: "找出缺失的数字",
      prompt: (a, b) => `哪个数使等式成立？${a} + ? = ${b}`,
      hint: (a, b) => `用 ${b} 减去 ${a}。`,
      explanation: (a, b, ans) => `${b} - ${a} = ${ans}。`,
    },
    ru: {
      title: "Найдите пропущенное число",
      prompt: (a, b) => `Какое число делает равенство верным? ${a} + ? = ${b}`,
      hint: (a, b) => `Вычтите ${a} из ${b}.`,
      explanation: (a, b, ans) => `${b} - ${a} = ${ans}.`,
    },
    hi: {
      title: "लुप्त संख्या खोजें",
      prompt: (a, b) => `कौन-सी संख्या इस समीकरण को सही बनाती है? ${a} + ? = ${b}`,
      hint: (a, b) => `${b} में से ${a} घटाएँ।`,
      explanation: (a, b, ans) => `${b} - ${a} = ${ans}।`,
    },
    ja: {
      title: "空欄の数を求める",
      prompt: (a, b) => `式を成り立たせる数はいくつ？ ${a} + ? = ${b}`,
      hint: (a, b) => `${b} から ${a} を引きます。`,
      explanation: (a, b, ans) => `${b} - ${a} = ${ans}。`,
    },
    ko: {
      title: "빈칸의 수 찾기",
      prompt: (a, b) => `식을 성립시키는 수는? ${a} + ? = ${b}`,
      hint: (a, b) => `${b}에서 ${a}를 빼세요.`,
      explanation: (a, b, ans) => `${b} - ${a} = ${ans}.`,
    },
  },
  "finance-price-before-vat": {
    es: {
      title: "Precio antes de impuestos (IVA)",
      prompt: (g, v) => `Un total de ${g} incluye ${v}% de IVA. ¿Cuál era el precio neto?`,
      hint: (g, v) => `Divide ${g} entre (1 + ${v}/100).`,
      explanation: (g, v, ans) => `${g} ÷ (1 + ${v}/100) = ${ans}.`,
    },
    fr: {
      title: "Retrouver le prix HT",
      prompt: (g, v) => `Un total de ${g} inclut ${v}% de TVA. Quel était le prix hors taxe ?`,
      hint: (g, v) => `Divisez ${g} par (1 + ${v}/100).`,
      explanation: (g, v, ans) => `${g} ÷ (1 + ${v}/100) = ${ans}.`,
    },
    de: {
      title: "Nettopreis vor MwSt.",
      prompt: (g, v) => `Ein Gesamtbetrag von ${g} enthält ${v}% MwSt. Wie hoch war der Nettopreis?`,
      hint: (g, v) => `Teile ${g} durch (1 + ${v}/100).`,
      explanation: (g, v, ans) => `${g} ÷ (1 + ${v}/100) = ${ans}.`,
    },
    pt: {
      title: "Preço antes do imposto",
      prompt: (g, v) => `Um total de ${g} inclui ${v}% de imposto. Qual era o preço sem imposto?`,
      hint: (g, v) => `Divida ${g} por (1 + ${v}/100).`,
      explanation: (g, v, ans) => `${g} ÷ (1 + ${v}/100) = ${ans}.`,
    },
    "pt-pt": {
      title: "Preço antes do IVA",
      prompt: (g, v) => `Um total de ${g} inclui ${v}% de IVA. Qual era o preço sem IVA?`,
      hint: (g, v) => `Divida ${g} por (1 + ${v}/100).`,
      explanation: (g, v, ans) => `${g} ÷ (1 + ${v}/100) = ${ans}.`,
    },
    tr: {
      title: "KDV hariç fiyatı bul",
      prompt: (g, v) => `%${v} KDV dahil toplam ${g} tutarın vergi öncesi fiyatı nedir?`,
      hint: (g, v) => `${g} değerini (1 + ${v}/100) sayısına bölün.`,
      explanation: (g, v, ans) => `${g} ÷ (1 + ${v}/100) = ${ans}.`,
    },
    zh: {
      title: "反推税前价格",
      prompt: (g, v) => `含税总额 ${g} 包含 ${v}% 增值税。税前价格是多少？`,
      hint: (g, v) => `用 ${g} 除以 (1 + ${v}/100)。`,
      explanation: (g, v, ans) => `${g} ÷ (1 + ${v}/100) = ${ans}。`,
    },
    ru: {
      title: "Цена без НДС",
      prompt: (g, v) => `Сумма ${g} включает НДС ${v}%. Какова цена до налога?`,
      hint: (g, v) => `Разделите ${g} на (1 + ${v}/100).`,
      explanation: (g, v, ans) => `${g} ÷ (1 + ${v}/100) = ${ans}.`,
    },
    hi: {
      title: "कर से पहले मूल्य निकालें",
      prompt: (g, v) => `${g} के कुल मूल्य में ${v}% VAT शामिल है। कर पूर्व कीमत क्या थी?`,
      hint: (g, v) => `${g} को (1 + ${v}/100) से विभाजित करें।`,
      explanation: (g, v, ans) => `${g} ÷ (1 + ${v}/100) = ${ans}।`,
    },
    ja: {
      title: "税抜価格を逆算する",
      prompt: (g, v) => `税込合計 ${g} に消費税 ${v}% が含まれています。税抜価格はいくら？`,
      hint: (g, v) => `${g} を (1 + ${v}/100) で割ります。`,
      explanation: (g, v, ans) => `${g} ÷ (1 + ${v}/100) = ${ans}。`,
    },
    ko: {
      title: "세전 가격 역산",
      prompt: (g, v) => `부가세 ${v}%가 포함된 금액이 ${g}입니다. 세전 가격은?`,
      hint: (g, v) => `${g}를 (1 + ${v}/100)으로 나누세요.`,
      explanation: (g, v, ans) => `${g} ÷ (1 + ${v}/100) = ${ans}.`,
    },
  },
  "science-doubling": {
    es: {
      title: "Problema de duplicación científica",
      prompt: (c, h) => `Un cultivo empieza con ${c} células y se duplica cada hora. ¿Cuántas habrá tras ${h} horas?`,
      hint: (c, h) => `Multiplica ${c} por 2^${h}.`,
      explanation: (c, h, ans) => `${c} × 2^${h} = ${ans}.`,
    },
    fr: {
      title: "Énigme de doublement cellulaire",
      prompt: (c, h) => `Une culture démarre avec ${c} cellules et double chaque heure. Combien après ${h} heures ?`,
      hint: (c, h) => `Multipliez ${c} par 2^${h}.`,
      explanation: (c, h, ans) => `${c} × 2^${h} = ${ans}.`,
    },
    de: {
      title: "Verdopplungsrätsel lösen",
      prompt: (c, h) => `Eine Kultur startet mit ${c} Zellen und verdoppelt sich stündlich. Wie viele nach ${h} Std.?`,
      hint: (c, h) => `Multipliziere ${c} mit 2^${h}.`,
      explanation: (c, h, ans) => `${c} × 2^${h} = ${ans}.`,
    },
    pt: {
      title: "Desafio de duplicação celular",
      prompt: (c, h) => `Uma cultura começa com ${c} células e dobra a cada hora. Quantas após ${h} horas?`,
      hint: (c, h) => `Multiplique ${c} por 2^${h}.`,
      explanation: (c, h, ans) => `${c} × 2^${h} = ${ans}.`,
    },
    "pt-pt": {
      title: "Desafio de duplicação científica",
      prompt: (c, h) => `Uma cultura começa com ${c} células e duplica por hora. Quantas após ${h} horas?`,
      hint: (c, h) => `Multiplique ${c} por 2^${h}.`,
      explanation: (c, h, ans) => `${c} × 2^${h} = ${ans}.`,
    },
    tr: {
      title: "İkiye katlanma bulmacası",
      prompt: (c, h) => `${c} hücreyle başlayan kültür her saat ikiye katlanıyor. ${h} saat sonra kaç hücre olur?`,
      hint: (c, h) => `${c} sayısını 2^${h} ile çarpın.`,
      explanation: (c, h, ans) => `${c} × 2^${h} = ${ans}.`,
    },
    zh: {
      title: "细胞倍增科学谜题",
      prompt: (c, h) => `培养皿初始有 ${c} 个细胞，每小时翻倍。${h} 小时后有多少个？`,
      hint: (c, h) => `用 ${c} 乘以 2^${h}。`,
      explanation: (c, h, ans) => `${c} × 2^${h} = ${ans}。`,
    },
    ru: {
      title: "Задача на удвоение",
      prompt: (c, h) => `Культура начинается с ${c} клеток и удваивается каждый час. Сколько через ${h} ч.?`,
      hint: (c, h) => `Умножьте ${c} на 2^${h}.`,
      explanation: (c, h, ans) => `${c} × 2^${h} = ${ans}.`,
    },
    hi: {
      title: "वैज्ञानिक दोगुना पहेली",
      prompt: (c, h) => `एक कल्चर ${c} कोशिकाओं से शुरू होकर हर घंटे दोगुना होता है। ${h} घंटे बाद कितनी कोशिकाएँ होंगी?`,
      hint: (c, h) => `${c} को 2^${h} से गुणा करें।`,
      explanation: (c, h, ans) => `${c} × 2^${h} = ${ans}।`,
    },
    ja: {
      title: "細胞倍増の計算パズル",
      prompt: (c, h) => `${c} 個の細胞が毎時間2倍になります。${h} 時間後は何個ですか？`,
      hint: (c, h) => `${c} に 2^${h} を掛けます。`,
      explanation: (c, h, ans) => `${c} × 2^${h} = ${ans}。`,
    },
    ko: {
      title: "세포 배양 배수 퍼즐",
      prompt: (c, h) => `${c}개의 세포가 매시간 2배씩 늘어납니다. ${h}시간 후에는 몇 개일까요?`,
      hint: (c, h) => `${c}에 2^${h}을 곱하세요.`,
      explanation: (c, h, ans) => `${c} × 2^${h} = ${ans}.`,
    },
  },
  "mental-percent-of-number": {
    es: {
      title: "Calcula el porcentaje mentalmente",
      prompt: (p, b) => `¿Cuánto es el ${p}% de ${b}?`,
      hint: (p, b) => `Halla el 1% de ${b} y multiplica por ${p}.`,
      explanation: (p, b, ans) => `(${p} / 100) × ${b} = ${ans}.`,
    },
    fr: {
      title: "Calculer un pourcentage de tête",
      prompt: (p, b) => `Combien font ${p}% de ${b} ?`,
      hint: (p, b) => `Trouvez 1% de ${b} puis multipliez par ${p}.`,
      explanation: (p, b, ans) => `(${p} / 100) × ${b} = ${ans}.`,
    },
    de: {
      title: "Prozent im Kopf berechnen",
      prompt: (p, b) => `Wie viel sind ${p}% von ${b}?`,
      hint: (p, b) => `Bestimme 1% von ${b} und multipliziere mit ${p}.`,
      explanation: (p, b, ans) => `(${p} / 100) × ${b} = ${ans}.`,
    },
    pt: {
      title: "Calcule a porcentagem de cabeça",
      prompt: (p, b) => `Quanto é ${p}% de ${b}?`,
      hint: (p, b) => `Encontre 1% de ${b} e multiplique por ${p}.`,
      explanation: (p, b, ans) => `(${p} / 100) × ${b} = ${ans}.`,
    },
    "pt-pt": {
      title: "Calcule a percentagem mentalmente",
      prompt: (p, b) => `Quanto é ${p}% de ${b}?`,
      hint: (p, b) => `Calcule 1% de ${b} e multiplique por ${p}.`,
      explanation: (p, b, ans) => `(${p} / 100) × ${b} = ${ans}.`,
    },
    tr: {
      title: "Zihinden yüzde hesapla",
      prompt: (p, b) => `${b} sayısının %${p}'i kaçtır?`,
      hint: (p, b) => `${b} sayısının %1'ini bulup ${p} ile çarpın.`,
      explanation: (p, b, ans) => `(${p} / 100) × ${b} = ${ans}.`,
    },
    zh: {
      title: "心算百分比",
      prompt: (p, b) => `${b} 的 ${p}% 是多少？`,
      hint: (p, b) => `先求 ${b} 的 1%，再乘以 ${p}。`,
      explanation: (p, b, ans) => `(${p} / 100) × ${b} = ${ans}。`,
    },
    ru: {
      title: "Процент в уме",
      prompt: (p, b) => `Сколько составит ${p}% от ${b}?`,
      hint: (p, b) => `Найдите 1% от ${b} и умножьте на ${p}.`,
      explanation: (p, b, ans) => `(${p} / 100) × ${b} = ${ans}.`,
    },
    hi: {
      title: "मानसिक रूप से प्रतिशत निकालें",
      prompt: (p, b) => `${b} का ${p}% कितना होता है?`,
      hint: (p, b) => `${b} का 1% निकालकर ${p} से गुणा करें।`,
      explanation: (p, b, ans) => `(${p} / 100) × ${b} = ${ans}।`,
    },
    ja: {
      title: "パーセントを暗算する",
      prompt: (p, b) => `${b} の ${p}% はいくつですか？`,
      hint: (p, b) => `${b} の 1% を求めて ${p} 倍します。`,
      explanation: (p, b, ans) => `(${p} / 100) × ${b} = ${ans}。`,
    },
    ko: {
      title: "퍼센트 암산하기",
      prompt: (p, b) => `${b}의 ${p}%는 얼마인가요?`,
      hint: (p, b) => `${b}의 1%를 구해 ${p}를 곱하세요.`,
      explanation: (p, b, ans) => `(${p} / 100) × ${b} = ${ans}.`,
    },
  },
};

export function localizeExtraPuzzle(
  puzzle: MathPuzzleMeta,
  locale: Exclude<LocaleCode, "en" | "ar">
): MathPuzzleMeta {
  const category = CATEGORY_EXTRA[puzzle.puzzleCategory]?.[locale] || puzzle.category;

  if (locale === "it") {
    return localizeItalianPuzzle(puzzle);
  }
  if (locale === "bn") {
    return localizeBengaliPuzzle(puzzle);
  }
  if (locale === "id") {
    return localizeIndonesianPuzzle(puzzle);
  }

  // Classic 20 puzzles
  const classic = CLASSIC_PUZZLE_EXTRA[puzzle.slug]?.[locale];
  if (classic) {
    return {
      ...puzzle,
      title: classic[0],
      category,
      prompt: classic[1],
      hint: classic[2],
      explanation: classic[3],
    };
  }

  // Templated 100 puzzles (strip -XX suffix)
  const prefix = puzzle.slug.replace(/-\d{2}$/, "");
  const tpl = TEMPLATES[prefix]?.[locale];
  if (!tpl) {
    return { ...puzzle, category };
  }

  const nums: string[] = puzzle.prompt.replace(/,/g, "").match(/\d+(?:\.\d+)?/g) ?? [];
  const [n0 = "", n1 = "", n2 = "", n3 = ""] = nums;
  if (prefix === "mental-next-number" && nums.length >= 4) {
    const seq = nums.slice(0, 4).join(" -> ");
    const d = String(Number(n1) - Number(n0));
    return {
      ...puzzle,
      title: tpl.title,
      category,
      prompt: tpl.prompt(seq),
      hint: tpl.hint(d),
      explanation: tpl.explanation(n3, d, puzzle.answer),
    };
  }
  if (prefix === "mental-multiplication-sequence" && nums.length >= 4) {
    const seq = nums.slice(0, 4).join(" -> ");
    const r = String(Number(n1) / Number(n0));
    return {
      ...puzzle,
      title: tpl.title,
      category,
      prompt: tpl.prompt(seq),
      hint: tpl.hint(r),
      explanation: tpl.explanation(n3, r, puzzle.answer),
    };
  }
  if (prefix === "finance-compound-interest" && nums.length >= 3) {
    return {
      ...puzzle,
      title: tpl.title,
      category,
      prompt: tpl.prompt(n0, n1, n2),
      hint: tpl.hint(n0, n1, n2),
      explanation: tpl.explanation(n0, n1, n2, puzzle.answer),
    };
  }
  if (nums.length >= 2) {
    return {
      ...puzzle,
      title: tpl.title,
      category,
      prompt: tpl.prompt(n0, n1),
      hint: tpl.hint(n0, n1),
      explanation: tpl.explanation(n0, n1, puzzle.answer),
    };
  }

  return { ...puzzle, title: tpl.title, category };
}
