import type { LocaleCode } from "./translations";

type ExtraLocale = Exclude<LocaleCode, "en" | "ar">;

export const SCHEDULE_HEADERS_EXTRA: Record<string, Record<ExtraLocale, string>> = {
  Year: { es: "Año", fr: "Année", de: "Jahr", pt: "Ano", "pt-pt": "Ano", tr: "Yıl", zh: "年份", ru: "Год", hi: "वर्ष", ja: "年" },
  Contributed: { es: "Aportado", fr: "Versé", de: "Eingezahlt", pt: "Aportado", "pt-pt": "Contribuído", tr: "Katkı", zh: "累计投入", ru: "Внесено", hi: "योगदान", ja: "積立額" },
  Interest: { es: "Interés", fr: "Intérêts", de: "Zinsen", pt: "Juros", "pt-pt": "Juros", tr: "Faiz", zh: "利息", ru: "Проценты", hi: "ब्याज", ja: "利息" },
  Balance: { es: "Saldo", fr: "Solde", de: "Saldo", pt: "Saldo", "pt-pt": "Saldo", tr: "Bakiye", zh: "余额", ru: "Баланс", hi: "शेष राशि", ja: "残高" },
  "Real Value": { es: "Valor real", fr: "Valeur réelle", de: "Realwert", pt: "Valor real", "pt-pt": "Valor real", tr: "Reel Değer", zh: "实际价值", ru: "Реальная ст.", hi: "वास्तविक मूल्य", ja: "実質価値" },
  "Principal Paid": { es: "Capital pagado", fr: "Capital remb.", de: "Tilgung", pt: "Principal pago", "pt-pt": "Capital pago", tr: "Ödenen Anapara", zh: "已还本金", ru: "Осн. долг", hi: "मूलधन भुगतान", ja: "元金返済" },
  "Interest Paid": { es: "Interés pagado", fr: "Intérêts payés", de: "Zinsanteil", pt: "Juros pagos", "pt-pt": "Juros pagos", tr: "Ödenen Faiz", zh: "已付利息", ru: "Упл. проценты", hi: "ब्याज भुगतान", ja: "利息支払" },
  "Remaining Balance": { es: "Saldo pendiente", fr: "Reste dû", de: "Restschuld", pt: "Saldo devedor", "pt-pt": "Saldo restante", tr: "Kalan Borç", zh: "剩余本金", ru: "Остаток долга", hi: "बकाया राशि", ja: "残高" },
  Period: { es: "Período", fr: "Période", de: "Periode", pt: "Período", "pt-pt": "Período", tr: "Dönem", zh: "期次", ru: "Период", hi: "अवधि", ja: "期間" },
  "Cash Flow": { es: "Flujo de caja", fr: "Flux de trés.", de: "Cashflow", pt: "Fluxo de caixa", "pt-pt": "Fluxo de caixa", tr: "Nakit Akışı", zh: "现金流", ru: "Денежный поток", hi: "नकदी प्रवाह", ja: "キャッシュフロー" },
  "Present Value": { es: "Valor actual", fr: "Valeur act.", de: "Barwert", pt: "Valor presente", "pt-pt": "Valor atual", tr: "Bugünkü Değer", zh: "现值", ru: "Текущая ст.", hi: "वर्तमान मूल्य", ja: "現在価値" },
  "Cumulative Cash": { es: "Flujo acumulado", fr: "Flux cumulé", de: "Kum. Cashflow", pt: "Fluxo acum.", "pt-pt": "Fluxo acum.", tr: "Kümülatif Akış", zh: "累计现金流", ru: "Накопл. поток", hi: "संचयी प्रवाह", ja: "累計キャッシュ" },
};

export const BREAKDOWN_LABELS_EXTRA: Record<string, Record<ExtraLocale, string>> = {
  "Initial Principal": { es: "Capital inicial", fr: "Capital initial", de: "Startkapital", pt: "Capital inicial", "pt-pt": "Capital inicial", tr: "Başlangıç Anaparası", zh: "初始本金", ru: "Начальный капитал", hi: "प्रारंभिक मूलधन", ja: "初期元本" },
  Contributions: { es: "Aportaciones", fr: "Versements", de: "Einzahlungen", pt: "Aportes", "pt-pt": "Contribuições", tr: "Düzenli Katkılar", zh: "定期投入", ru: "Пополнения", hi: "नियमित योगदान", ja: "追加積立" },
  "Interest Earned": { es: "Interés ganado", fr: "Intérêts acquis", de: "Erhaltene Zinsen", pt: "Juros obtidos", "pt-pt": "Juros ganhos", tr: "Kazanılan Faiz", zh: "累计利息收益", ru: "Начисленные проценты", hi: "अर्जित ब्याज", ja: "運用益・利息" },
  "Loan Principal": { es: "Capital del préstamo", fr: "Montant emprunté", de: "Darlehensbetrag", pt: "Valor do empréstimo", "pt-pt": "Capital do crédito", tr: "Kredi Anaparası", zh: "贷款本金", ru: "Сумма кредита", hi: "ऋण मूलधन", ja: "借入元本" },
  "Interest Paid": { es: "Intereses pagados", fr: "Intérêts payés", de: "Gezahlte Zinsen", pt: "Juros pagos", "pt-pt": "Juros pagos", tr: "Ödenen Faiz", zh: "总支付利息", ru: "Уплаченные проценты", hi: "कुल ब्याज भुगतान", ja: "支払利息総額" },
  "Initial Outlay": { es: "Inversión inicial", fr: "Investissement initial", de: "Anfangsinvestition", pt: "Desembolso inicial", "pt-pt": "Investimento inicial", tr: "İlk Yatırım", zh: "初始投入成本", ru: "Начальные вложения", hi: "प्रारंभिक निवेश", ja: "初期投資額" },
  "Total Inflows": { es: "Entradas totales", fr: "Encaissements totaux", de: "Gesamte Zuflüsse", pt: "Entradas totais", "pt-pt": "Entradas totais", tr: "Toplam Giriş", zh: "总现金流入", ru: "Всего поступлений", hi: "कुल आवक", ja: "総流入額" },
  "Funded Today": { es: "Financiado hoy", fr: "Financé aujourd'hui", de: "Bereits gedeckt", pt: "Financiado hoje", "pt-pt": "Coberto hoje", tr: "Bugün Karşılanan", zh: "当前已储备", ru: "Накоплено сейчас", hi: "आज तक संचित", ja: "現在の達成額" },
  "Remaining Gap": { es: "Brecha restante", fr: "Écart restant", de: "Restlücke", pt: "Diferença restante", "pt-pt": "Lacuna restante", tr: "Kalan Açık", zh: "剩余缺口", ru: "Осталось накопить", hi: "शेष अंतर", ja: "残り必要額" },
  "Net Value": { es: "Valor neto", fr: "Valeur nette", de: "Nettowert", pt: "Valor líquido", "pt-pt": "Valor líquido", tr: "Net Değer", zh: "净值", ru: "Чистая стоимость", hi: "शुद्ध मूल्य", ja: "純価額" },
  "VAT / GST": { es: "IVA / Impuesto", fr: "TVA / Taxe", de: "MwSt. / Steuer", pt: "IVA / Imposto", "pt-pt": "IVA", tr: "KDV / Vergi", zh: "增值税 / 消费税", ru: "НДС / Налог", hi: "VAT / GST कर", ja: "消費税 / VAT" },
  "Net Take-Home": { es: "Ingreso neto", fr: "Salaire net", de: "Nettoeinkommen", pt: "Salário líquido", "pt-pt": "Rendimento líquido", tr: "Net Ele Geçen", zh: "税后到手收入", ru: "Чистый доход", hi: "शुद्ध प्राप्त आय", ja: "手取り額" },
  "Total Tax": { es: "Impuesto total", fr: "Impôt total", de: "Gesamtsteuer", pt: "Imposto total", "pt-pt": "Imposto total", tr: "Toplam Vergi", zh: "总税款", ru: "Всего налогов", hi: "कुल कर", ja: "総税額" },
  "Protein (30%)": { es: "Proteína (30%)", fr: "Protéines (30%)", de: "Protein (30%)", pt: "Proteína (30%)", "pt-pt": "Proteína (30%)", tr: "Protein (%30)", zh: "蛋白质 (30%)", ru: "Белки (30%)", hi: "प्रोटीन (30%)", ja: "タンパク質 (30%)" },
  "Carbs (40%)": { es: "Carbohidratos (40%)", fr: "Glucides (40%)", de: "Kohlenhydrate (40%)", pt: "Carboidratos (40%)", "pt-pt": "Hidratos (40%)", tr: "Karbonhidrat (%40)", zh: "碳水化合物 (40%)", ru: "Углеводы (40%)", hi: "कार्ब्स (40%)", ja: "炭水化物 (40%)" },
  "Fats (30%)": { es: "Grasas (30%)", fr: "Lipides (30%)", de: "Fette (30%)", pt: "Gorduras (30%)", "pt-pt": "Gorduras (30%)", tr: "Yağ (%30)", zh: "脂肪 (30%)", ru: "Жиры (30%)", hi: "वसा (30%)", ja: "脂質 (30%)" },
  "Cost Basis": { es: "Costo base", fr: "Prix de revient", de: "Einstandskosten", pt: "Custo base", "pt-pt": "Custo base", tr: "Maliyet Esası", zh: "持仓成本", ru: "База затрат", hi: "लागत आधार", ja: "取得原価" },
  "Net Gain": { es: "Ganancia neta", fr: "Gain net", de: "Nettogewinn", pt: "Ganho líquido", "pt-pt": "Ganho líquido", tr: "Net Kazanç", zh: "净收益", ru: "Чистая прибыль", hi: "शुद्ध लाभ", ja: "純利益" },
  "Regular Earnings": { es: "Salario regular", fr: "Salaire de base", de: "Regulärer Lohn", pt: "Salário base", "pt-pt": "Salário base", tr: "Normal Kazanç", zh: "基础薪资", ru: "Базовый оклад", hi: "नियमित वेतन", ja: "基本給" },
  "Overtime Earnings": { es: "Horas extra", fr: "Heures suppl.", de: "Überstunden", pt: "Horas extras", "pt-pt": "Horas extra", tr: "Fazla Mesai", zh: "加班收入", ru: "Сверхурочные", hi: "ओवरटाइम वेतन", ja: "残業代" },
  "Variable Costs": { es: "Costos variables", fr: "Coûts variables", de: "Variable Kosten", pt: "Custos variáveis", "pt-pt": "Custos variáveis", tr: "Değişken Maliyet", zh: "变动成本", ru: "Переменные расходы", hi: "परिवर्ती लागत", ja: "変動費" },
  "Fixed Costs": { es: "Costos fijos", fr: "Coûts fixes", de: "Fixkosten", pt: "Custos fixos", "pt-pt": "Custos fixos", tr: "Sabit Maliyet", zh: "固定成本", ru: "Постоянные расходы", hi: "निश्चित लागत", ja: "固定費" },
  "Net Profit": { es: "Beneficio neto", fr: "Bénéfice net", de: "Nettogewinn", pt: "Lucro líquido", "pt-pt": "Lucro líquido", tr: "Net Kâr", zh: "净利润", ru: "Чистая прибыль", hi: "शुद्ध मुनाफ़ा", ja: "純利益" },
  "Acquisition Cost (CAC)": { es: "Costo adquisición (CAC)", fr: "Coût d'acquisition (CAC)", de: "Akquisekosten (CAC)", pt: "Custo de aquisição (CAC)", "pt-pt": "Custo de aquisição (CAC)", tr: "Müşteri Maliyeti (CAC)", zh: "获客成本 (CAC)", ru: "Стоимость привлечения (CAC)", hi: "ग्राहक अधिग्रहण लागत (CAC)", ja: "顧客獲得単価 (CAC)" },
  "Net Lifetime Profit": { es: "Ganancia neta de por vida", fr: "Profit net sur cycle de vie", de: "Netto-Lebenszeitgewinn", pt: "Lucro líquido vitalício", "pt-pt": "Lucro líquido total", tr: "Yaşam Boyu Net Kâr", zh: "客户生命周期净利", ru: "Чистая прибыль за LTV", hi: "आजीवन शुद्ध लाभ", ja: "LTV純利益" },
};
