import { type CalculatorDefinition, cur, fmt, num, pct, pick, safeDiv } from "@/lib/calc-suites/types";

export const TRAVEL_CURRENCY_EXTRA_CALCULATORS: CalculatorDefinition[] = [
  // ─── Currency & Forex (6 unique additions) ───────────────────────────────
  {
    slug: "crypto-converter",
    category: "currency",
    name: "Crypto Asset Valuation & Swap",
    nameAr: "محوّل العملات الرقمية والمشفرة",
    description: "Convert crypto holdings into fiat value with network transfer fee and exchange spread adjustment.",
    descriptionAr: "حوّل الأصول الرقمية إلى قيمتها النقدية مع احتساب رسوم الشبكة وهامش المنصة.",
    formula: "Net Fiat = (Units × Spot Price × (1 − Spread %)) − Network Fee",
    fields: [
      { key: "units", label: "Crypto Units", labelAr: "الكمية (وحدة)", defaultValue: 0.45, min: 0.00001, step: "any" },
      { key: "spotPrice", label: "Unit Spot Price", labelAr: "سعر الوحدة الحالي", defaultValue: 88500, min: 0.0001 },
      { key: "spreadPct", label: "Exchange Spread (%)", labelAr: "عمولة/سبريد المنصة (%)", defaultValue: 0.4, min: 0, step: "0.05" },
      { key: "netFee", label: "Fixed Withdrawal Fee", labelAr: "رسوم الشبكة الثابتة", defaultValue: 12, min: 0 },
    ],
    examples: [
      {
        slug: "045-btc-cashout",
        title: "0.45 BTC Swap Quote",
        titleAr: "تحويل 0.45 وحدة مشفرة",
        summary: "Includes 0.4% platform fee and 12 network fee.",
        summaryAr: "يشمل عمولة 0.4% ورسوم سحب ثابتة 12.",
        inputs: { units: 0.45, spotPrice: 88500, spreadPct: 0.4, netFee: 12 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const gross = Math.max(0, num(v.units, 0.45)) * Math.max(0, num(v.spotPrice, 88500));
      const spreadCost = gross * (Math.max(0, num(v.spreadPct, 0.4)) / 100);
      const net = Math.max(0, gross - spreadCost - Math.max(0, num(v.netFee, 12)));
      return {
        metrics: [
          { label: pick(locale, "صافي القيمة المستلمة", "Net Proceeds"), value: cur(net, locale, pref), highlight: true },
          { label: pick(locale, "القيمة السوقية الإجمالية", "Gross Spot Value"), value: cur(gross, locale, pref) },
          { label: pick(locale, "إجمالي التكاليف والسبريد", "Total Fees"), value: cur(gross - net, locale, pref) },
        ],
      };
    },
  },
  {
    slug: "multi-currency-converter",
    category: "currency",
    name: "Multi-Currency Simultaneous Matrix",
    nameAr: "محوّل عدة عملات في وقت واحد",
    description: "Convert a base amount across EUR, GBP, SAR, AED, JPY, and CNY simultaneously.",
    descriptionAr: "حوّل مبلغاً واحداً إلى عدة عملات عالمية وعربية رئيسية في نفس اللحظة.",
    formula: "Converted = Base Amount × Reference Rate",
    fields: [
      { key: "amountUsd", label: "Amount in USD", labelAr: "المبلغ بالدولار الأمريكي (USD)", defaultValue: 1000, min: 0 },
    ],
    examples: [
      {
        slug: "1000-usd-basket",
        title: "1,000 USD Multi-Currency View",
        titleAr: "مقابل 1,000 دولار بـ 6 عملات",
        summary: "Instant basket conversion across EUR, GBP, SAR, AED, and JPY.",
        summaryAr: "تحويل فوري إلى اليورو والجنيه والريال والدرهم والين.",
        inputs: { amountUsd: 1000 },
      },
    ],
    compute: (v, locale, fxRates) => {
      const amt = Math.max(0, num(v.amountUsd, 1000));
      const r = fxRates || { EUR: 0.92, GBP: 0.79, SAR: 3.75, AED: 3.6725, JPY: 152 };
      const eur = amt * (r.EUR || 0.92);
      const sar = amt * (r.SAR || 3.75);
      const aed = amt * (r.AED || 3.6725);
      const gbp = amt * (r.GBP || 0.79);
      const jpy = amt * (r.JPY || 152);
      return {
        metrics: [
          { label: pick(locale, "اليورو (EUR)", "Euro (EUR)"), value: `€${fmt(eur, locale, 2)}`, highlight: true },
          { label: pick(locale, "الريال السعودي (SAR)", "Saudi Riyal (SAR)"), value: `${fmt(sar, locale, 2)} SAR` },
          { label: pick(locale, "الدرهم الإماراتي (AED)", "UAE Dirham (AED)"), value: `${fmt(aed, locale, 2)} AED` },
          { label: pick(locale, "الجنيه الإسترليني / الين", "GBP / JPY"), value: `£${fmt(gbp, locale, 2)} · ¥${fmt(jpy, locale, 0)}` },
        ],
      };
    },
  },
  {
    slug: "currency-exchange-fee",
    category: "currency",
    name: "Bureau de Change Fee & Markup",
    nameAr: "حاسبة رسوم الصرافة وهامش الصرف",
    description: "Measure the true percentage cost of exchange desk markups and fixed counter commissions.",
    descriptionAr: "اكتشف التكلفة الحقيقية لعمولات مكاتب الصرافة وفرق سعر الصرف الخفي.",
    formula: "Effective Cost % = (Mid-Market − Net Received) ÷ Mid-Market × 100",
    fields: [
      { key: "send", label: "Source Amount", labelAr: "المبلغ المراد تحويله", defaultValue: 2000, min: 1 },
      { key: "midRate", label: "Mid-Market Rate", labelAr: "سعر الصرف الحقيقي (الوسطي)", defaultValue: 3.75, min: 0.0001, step: "any" },
      { key: "deskRate", label: "Exchange Counter Rate", labelAr: "سعر الصراف المعروض", defaultValue: 3.66, min: 0.0001, step: "any" },
      { key: "fixedFee", label: "Fixed Counter Fee", labelAr: "الرسوم الثابتة للصرافة", defaultValue: 15, min: 0 },
    ],
    examples: [
      {
        slug: "airport-desk-audit",
        title: "Exchange Desk Hidden Cost",
        titleAr: "كشف التكلفة الخفية للصرافة",
        summary: "Compares 3.66 counter rate + 15 fee vs 3.75 mid-market.",
        summaryAr: "مقارنة سعر 3.66 مع رسوم 15 بالسعر الوسطي 3.75.",
        inputs: { send: 2000, midRate: 3.75, deskRate: 3.66, fixedFee: 15 },
      },
    ],
    compute: (v, locale) => {
      const send = Math.max(1, num(v.send, 2000));
      const mid = Math.max(0.0001, num(v.midRate, 3.75));
      const desk = Math.max(0.0001, num(v.deskRate, 3.66));
      const fee = Math.max(0, num(v.fixedFee, 15));
      const ideal = send * mid;
      const actual = Math.max(0, send * desk - fee);
      const lossTarget = ideal - actual;
      const costPct = (lossTarget / ideal) * 100;
      return {
        metrics: [
          { label: pick(locale, "التكلفة الفعلية الإجمالية (%)", "True Exchange Cost (%)"), value: pct(costPct, locale), highlight: true },
          { label: pick(locale, "المبلغ المستلم فعلياً", "Net Foreign Received"), value: fmt(actual, locale, 2) },
          { label: pick(locale, "الفرق المفقود عن السعر الوسطي", "Value Lost vs Mid-Market"), value: fmt(lossTarget, locale, 2) },
        ],
      };
    },
  },
  {
    slug: "international-money-transfer",
    category: "currency",
    name: "International Wire Transfer Cost",
    nameAr: "حاسبة الحوالات المالية الدولية",
    description: "Calculate net recipient payout after sender wire fees, intermediary bank deductions, and FX margin.",
    descriptionAr: "احسب صافي المبلغ الذي يصل للمستفيد بعد خصم رسوم التحويل البنكي وهامش الصرف.",
    formula: "Recipient Net = (Send − Wire Fee) × Spot Rate × (1 − FX Margin %)",
    fields: [
      { key: "send", label: "Amount Sent", labelAr: "مبلغ الحوالة المرسل", defaultValue: 5000, min: 1 },
      { key: "wireFee", label: "Bank / Wire Fee", labelAr: "رسوم الحوالة الثابتة", defaultValue: 35, min: 0 },
      { key: "spotRate", label: "Mid-Market FX Rate", labelAr: "سعر الصرف السوقي", defaultValue: 0.92, min: 0.0001, step: "any" },
      { key: "marginPct", label: "Bank FX Markup (%)", labelAr: "هامش البنك على الصرف (%)", defaultValue: 1.8, min: 0, step: "0.1" },
    ],
    examples: [
      {
        slug: "5000-wire-18pct",
        title: "5,000 International Bank Wire",
        titleAr: "حوالة دولية بقيمة 5,000",
        summary: "35 flat fee plus 1.8% FX markup.",
        summaryAr: "رسوم ثابتة 35 وهامش صرف 1.8%.",
        inputs: { send: 5000, wireFee: 35, spotRate: 0.92, marginPct: 1.8 },
      },
    ],
    compute: (v, locale) => {
      const send = Math.max(1, num(v.send, 5000));
      const wire = Math.max(0, num(v.wireFee, 35));
      const spot = Math.max(0.0001, num(v.spotRate, 0.92));
      const marg = Math.min(25, Math.max(0, num(v.marginPct, 1.8))) / 100;
      const delivered = Math.max(0, send - wire) * spot * (1 - marg);
      const effRate = delivered / send;
      return {
        metrics: [
          { label: pick(locale, "صافي المبلغ الواصل للمستفيد", "Recipient Receives"), value: fmt(delivered, locale, 2), highlight: true },
          { label: pick(locale, "سعر الصرف الفعلي للحوالة", "All-In Effective Rate"), value: fmt(effRate, locale, 4) },
          { label: pick(locale, "تكلفة الحوالة الإجمالية (%)", "Total Transfer Drag"), value: pct((1 - effRate / spot) * 100, locale) },
        ],
      };
    },
  },
  {
    slug: "forex-margin",
    category: "currency",
    name: "Forex Required Margin & Free Equity",
    nameAr: "حاسبة هامش الفوركس والرافعة المالية",
    description: "Calculate initial required margin, free margin buffer, and margin level percentage for leveraged FX positions.",
    descriptionAr: "احسب الهامش المحجوز للصفقة والهامش الحر ونسبة مستوى الهامش وفق الرافعة المالية.",
    formula: "Required Margin = (Lots × 100,000 × Pair Price) ÷ Leverage",
    fields: [
      { key: "equity", label: "Account Equity", labelAr: "رصيد الحساب (Equity)", defaultValue: 5000, min: 1 },
      { key: "lots", label: "Position Size (Lots)", labelAr: "حجم الصفقة (لوت قياسي)", defaultValue: 0.5, min: 0.01, step: "0.01" },
      { key: "price", label: "Base-to-Account Price", labelAr: "سعر العملة الأساس", defaultValue: 1.085, min: 0.01, step: "0.0001" },
      { key: "leverage", label: "Account Leverage (e.g. 30)", labelAr: "الرافعة المالية (مثل 30 أو 100)", defaultValue: 30, min: 1 },
    ],
    examples: [
      {
        slug: "05-lot-1to30",
        title: "0.50 Lot at 1:30 Leverage",
        titleAr: "صفقة 0.50 لوت برافعة 1:30",
        summary: "Requires 1,808.33 margin leaving 3,191.67 free margin.",
        summaryAr: "تحجز هامش 1,808 وتترك هامشاً حراً 3,192.",
        inputs: { equity: 5000, lots: 0.5, price: 1.085, leverage: 30 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const eq = Math.max(1, num(v.equity, 5000));
      const lots = Math.max(0.01, num(v.lots, 0.5));
      const price = Math.max(0.01, num(v.price, 1.085));
      const lev = Math.max(1, num(v.leverage, 30));
      const req = (lots * 100000 * price) / lev;
      const free = eq - req;
      const level = safeDiv(eq, req, 0) * 100;
      return {
        metrics: [
          { label: pick(locale, "الهامش المحجوز المطلوب", "Required Margin"), value: cur(req, locale, pref), highlight: true },
          { label: pick(locale, "الهامش الحر المتاح", "Free Margin"), value: cur(free, locale, pref) },
          { label: pick(locale, "مستوى الهامش (%)", "Margin Level"), value: pct(level, locale, 1) },
        ],
      };
    },
  },
  {
    slug: "forex-spread-cost",
    category: "currency",
    name: "Forex Spread Cost Calculator",
    nameAr: "حاسبة تكلفة السبريد في الفوركس",
    description: "Measure upfront entry spread cost across lot sizes and active trading frequency per month.",
    descriptionAr: "احسب تكلفة السبريد الفورية لكل صفقة والتكلفة الشهرية الإجمالية بناءً على عدد الصفقات.",
    formula: "Spread Cost = Lots × Pip Value per Lot × Spread (pips)",
    fields: [
      { key: "lots", label: "Lots per Trade", labelAr: "حجم اللوت لكل صفقة", defaultValue: 0.5, min: 0.01, step: "0.01" },
      { key: "spreadPips", label: "Broker Spread (Pips)", labelAr: "السبريد بالنقاط (Pips)", defaultValue: 1.4, min: 0.1, step: "0.1" },
      { key: "pipVal", label: "Pip Value per 1 Lot", labelAr: "قيمة النقطة لـ 1 لوت", defaultValue: 10, min: 0.1 },
      { key: "tradesMonth", label: "Trades per Month", labelAr: "عدد الصفقات شهرياً", defaultValue: 40, min: 1 },
    ],
    examples: [
      {
        slug: "40-trades-14pips",
        title: "40 Monthly Trades Spread Impact",
        titleAr: "أثر السبريد على 40 صفقة شهرية",
        summary: "0.5 lot at 1.4 pip spread costs 7/trade (280/month).",
        summaryAr: "0.5 لوت بسبريد 1.4 نقطة يكلف 7 للصفقة.",
        inputs: { lots: 0.5, spreadPips: 1.4, pipVal: 10, tradesMonth: 40 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const perTrade = Math.max(0.01, num(v.lots, 0.5)) * Math.max(0, num(v.spreadPips, 1.4)) * Math.max(0.1, num(v.pipVal, 10));
      const monthly = perTrade * Math.max(1, num(v.tradesMonth, 40));
      return {
        metrics: [
          { label: pick(locale, "تكلفة السبريد للصفقة الواحدة", "Spread Cost / Trade"), value: cur(perTrade, locale, pref), highlight: true },
          { label: pick(locale, "التكلفة الشهرية للسبريد", "Monthly Spread Cost"), value: cur(monthly, locale, pref) },
          { label: pick(locale, "التكلفة السنوية", "Annualized Cost"), value: cur(monthly * 12, locale, pref) },
        ],
      };
    },
  },

  // ─── Travel (10 unique additions) ────────────────────────────────────────
  {
    slug: "travel-budget",
    category: "travel",
    name: "Complete Trip & Holiday Budget",
    nameAr: "حاسبة ميزانية السفر والرحلات",
    description: "Plan flights, hotels, daily food, local transport, and contingency reserve for solo or group trips.",
    descriptionAr: "خطط ميزانية الطيران والفنادق والطعام والتنقلات والأنشطة مع هامش احتياطي للرحلة.",
    formula: "Total Trip = Flights + (Nights × Hotel) + (Travelers × Days × Daily) + Buffer %",
    fields: [
      { key: "travelers", label: "Travelers", labelAr: "عدد المسافرين", defaultValue: 2, min: 1 },
      { key: "days", label: "Trip Days", labelAr: "عدد أيام الرحلة", defaultValue: 7, min: 1 },
      { key: "flights", label: "Total Flights / Transport", labelAr: "إجمالي تذاكر الطيران", defaultValue: 1300, min: 0 },
      { key: "hotelNight", label: "Hotel Rate / Night", labelAr: "سعر الفندق لليلة", defaultValue: 160, min: 0 },
      { key: "dailyPerson", label: "Food & Activities / Person / Day", labelAr: "الطعام والأنشطة للفرد يومياً", defaultValue: 75, min: 0 },
      { key: "bufferPct", label: "Buffer (%)", labelAr: "احتياطي الطوارئ (%)", defaultValue: 10, min: 0, max: 40 },
    ],
    examples: [
      {
        slug: "7day-couple-trip",
        title: "7-Day Couple Getaway",
        titleAr: "رحلة لشخصين لمدة 7 أيام",
        summary: "1,300 flights, 160/night hotel, and 75/day per person.",
        summaryAr: "طيران 1,300 وفندق 160/ليلة ومصروف يومي 75 للفرد.",
        inputs: { travelers: 2, days: 7, flights: 1300, hotelNight: 160, dailyPerson: 75, bufferPct: 10 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const tr = Math.max(1, num(v.travelers, 2));
      const days = Math.max(1, num(v.days, 7));
      const flights = Math.max(0, num(v.flights, 1300));
      const hotel = Math.max(0, days - 1) * Math.max(0, num(v.hotelNight, 160));
      const daily = tr * days * Math.max(0, num(v.dailyPerson, 75));
      const sub = flights + hotel + daily;
      const total = sub * (1 + Math.max(0, num(v.bufferPct, 10)) / 100);
      return {
        metrics: [
          { label: pick(locale, "إجمالي ميزانية الرحلة", "Total Trip Budget"), value: cur(total, locale, pref), highlight: true },
          { label: pick(locale, "التكلفة للشخص الواحد", "Cost per Traveler"), value: cur(total / tr, locale, pref) },
          { label: pick(locale, "تكلفة الإقامة والطعام", "Stay + Living Expenses"), value: cur(hotel + daily, locale, pref) },
        ],
      };
    },
  },
  {
    slug: "flight-duration",
    category: "travel",
    name: "Flight Elapsed Time Across Time Zones",
    nameAr: "حاسبة مدة الرحلة الجوية عبر المناطق الزمنية",
    description: "Compute true elapsed flight hours and jet-lag offset between departure and arrival UTC zones.",
    descriptionAr: "احسب مدة الطيران الفعلية بالساعات والدقائق مع مراعاة فرق التوقيت بين مدينتي الإقلاع والهبوط.",
    formula: "Elapsed = (Arrival Local − Arr UTC) − (Departure Local − Dep UTC)",
    fields: [
      { key: "depHour", label: "Departure Local Hour (0–23.5)", labelAr: "ساعة الإقلاع المحلية (0–23.5)", defaultValue: 14.5, min: 0, max: 23.9, step: "0.5" },
      { key: "depUtc", label: "Departure UTC Offset (hrs)", labelAr: "فرق توقيت الإقلاع عن UTC", defaultValue: 3, min: -12, max: 14, step: "0.5" },
      { key: "arrHour", label: "Arrival Local Hour (0–23.5)", labelAr: "ساعة الوصول المحلية (0–23.5)", defaultValue: 19.0, min: 0, max: 23.9, step: "0.5" },
      { key: "arrUtc", label: "Arrival UTC Offset (hrs)", labelAr: "فرق توقيت الوصول عن UTC", defaultValue: 1, min: -12, max: 14, step: "0.5" },
    ],
    examples: [
      {
        slug: "riyadh-to-paris",
        title: "UTC+3 to UTC+1 Flight",
        titleAr: "رحلة من الرياض (+3) إلى باريس (+1)",
        summary: "14:30 departure arriving 19:00 local = 6h 30m flight.",
        summaryAr: "إقلاع 14:30 ووصول 19:00 = 6 ساعات ونصف.",
        inputs: { depHour: 14.5, depUtc: 3, arrHour: 19.0, arrUtc: 1 },
      },
    ],
    compute: (v, locale) => {
      const depUtcT = num(v.depHour, 14.5) - num(v.depUtc, 3);
      let arrUtcT = num(v.arrHour, 19.0) - num(v.arrUtc, 1);
      while (arrUtcT <= depUtcT) arrUtcT += 24;
      const elapsed = arrUtcT - depUtcT;
      const h = Math.floor(elapsed);
      const m = Math.round((elapsed - h) * 60);
      const tzDiff = num(v.arrUtc, 1) - num(v.depUtc, 3);
      return {
        metrics: [
          { label: pick(locale, "مدة الرحلة الفعلية", "True Flight Duration"), value: `${h}h ${m}m`, highlight: true },
          { label: pick(locale, "فرق التوقيت بين المدينتين", "Time Zone Shift"), value: `${tzDiff >= 0 ? "+" : ""}${fmt(tzDiff, locale, 1)} h` },
        ],
      };
    },
  },
  {
    slug: "flight-layover",
    category: "travel",
    name: "Flight Connection & Layover Margin",
    nameAr: "حاسبة الترانزيت والربط بين الرحلات",
    description: "Check whether your airport layover leaves enough buffer after customs, security, and gate transfer.",
    descriptionAr: "تحقق من أمان وقت الانتظار في المطار بعد احتساب الوقت اللازم للنزول والجوازات وبوابة الصعود.",
    formula: "Net Margin = Total Layover (min) − Required Transfer Buffer (min)",
    fields: [
      { key: "layoverMin", label: "Scheduled Layover (Minutes)", labelAr: "مدة الترانزيت المجدولة (دقيقة)", defaultValue: 135, min: 10 },
      { key: "minConnect", label: "Minimum Airport Transfer (Min)", labelAr: "الحد الأدنى للانتقال بالمطار (دقيقة)", defaultValue: 75, min: 10 },
      { key: "boardClose", label: "Gate Close Before Departure (Min)", labelAr: "إغلاق البوابة قبل الإقلاع (دقيقة)", defaultValue: 20, min: 5 },
    ],
    examples: [
      {
        slug: "intl-hub-135m",
        title: "135-Min International Transfer",
        titleAr: "ترانزيت دولي 135 دقيقة",
        summary: "75m transfer + 20m gate close leaves 40m buffer.",
        summaryAr: "انتقال 75 دقيقة وإغلاق 20 دقيقة يترك هامش 40 دقيقة.",
        inputs: { layoverMin: 135, minConnect: 75, boardClose: 20 },
      },
    ],
    compute: (v, locale) => {
      const lay = Math.max(0, num(v.layoverMin, 135));
      const req = Math.max(0, num(v.minConnect, 75)) + Math.max(0, num(v.boardClose, 20));
      const margin = lay - req;
      const status = margin >= 30
        ? pick(locale, "آمن ومريح", "Comfortable Buffer")
        : margin >= 0
          ? pick(locale, "ضيق — التزم بالسرعة", "Tight Connection")
          : pick(locale, "خطر فوات الرحلة", "Insufficient Layover");
      return {
        metrics: [
          { label: pick(locale, "هامش الأمان المتاح", "Safety Margin"), value: `${margin} ${pick(locale, "دقيقة", "min")} · ${status}`, highlight: true },
          { label: pick(locale, "إجمالي الوقت المطلوب بالمطار", "Required Transfer + Gate"), value: `${req} min` },
        ],
      };
    },
  },
  {
    slug: "passport-validity",
    category: "travel",
    name: "Passport 6-Month Validity Checker",
    nameAr: "فاحص صلاحية جواز السفر",
    description: "Check remaining passport days on your return date against 3-month or 6-month entry rules.",
    descriptionAr: "تحقق من عدد الأيام المتبقية في صلاحية جواز سفرك عند العودة مقارنة بشرط الـ 6 أشهر.",
    formula: "Remaining Days = Passport Expiry Date − Planned Return Date",
    fields: [
      { key: "returnDate", label: "Planned Return Date (YYYY-MM-DD)", labelAr: "تاريخ العودة المخطط", type: "text", defaultValue: "2026-08-20" },
      { key: "expiryDate", label: "Passport Expiry Date (YYYY-MM-DD)", labelAr: "تاريخ انتهاء الجواز", type: "text", defaultValue: "2027-03-15" },
      { key: "ruleMonths", label: "Destination Validity Rule (Months)", labelAr: "شرط الوجهة (بالأشهر)", defaultValue: 6, min: 1, max: 12 },
    ],
    examples: [
      {
        slug: "6mo-passport-check",
        title: "6-Month Passport Rule Check",
        titleAr: "فحص شرط صلاحية 6 أشهر",
        summary: "Verifies days left on return against 180-day buffer.",
        summaryAr: "يتحقق من الأيام المتبقية عند العودة مقابل 180 يوماً.",
        inputs: { returnDate: "2026-08-20", expiryDate: "2027-03-15", ruleMonths: 6 },
      },
    ],
    compute: (v, locale) => {
      const ret = Date.parse(String(v.returnDate || "2026-08-20"));
      const exp = Date.parse(String(v.expiryDate || "2027-03-15"));
      const ruleDays = Math.round(Math.max(1, num(v.ruleMonths, 6)) * 30.4);
      const diffDays = Number.isFinite(ret) && Number.isFinite(exp) ? Math.round((exp - ret) / 86400000) : 0;
      const ok = diffDays >= ruleDays;
      return {
        metrics: [
          {
            label: pick(locale, "حالة الصلاحية عند العودة", "Validity Status"),
            value: ok ? pick(locale, "صالح ومطابق للشرط", "Meets Requirement") : pick(locale, "يحتاج تجديد قبل السفر", "Renew Before Travel"),
            highlight: true,
          },
          { label: pick(locale, "الأيام المتبقية بعد العودة", "Days Remaining After Return"), value: `${diffDays} d` },
          { label: pick(locale, "الحد المطلوب بالوجهة", "Required Buffer"), value: `${ruleDays} d` },
        ],
      };
    },
  },
  {
    slug: "visa-stay-days",
    category: "travel",
    name: "Visa Stay Duration & Allowance",
    nameAr: "حاسبة مدة الإقامة بالتأشيرة",
    description: "Count inclusive stay days plus prior rolling-window stays against Schengen 90-day or visa limits.",
    descriptionAr: "احسب إجمالي أيام الإقامة الفعلية مضافاً إليها الأيام السابقة ومقارنتها بحد التأشيرة.",
    formula: "Remaining Allowance = Visa Limit − (Current Stay + Prior Days)",
    fields: [
      { key: "entryDate", label: "Entry Date (YYYY-MM-DD)", labelAr: "تاريخ الدخول", type: "text", defaultValue: "2026-07-01" },
      { key: "exitDate", label: "Planned Exit Date (YYYY-MM-DD)", labelAr: "تاريخ المغادرة", type: "text", defaultValue: "2026-07-24" },
      { key: "priorDays", label: "Prior Days Used in Window", labelAr: "أيام مستخدمة مسبقاً", defaultValue: 18, min: 0 },
      { key: "limitDays", label: "Maximum Allowed Days", labelAr: "الحد الأقصى للتأشيرة (يوم)", defaultValue: 90, min: 1 },
    ],
    examples: [
      {
        slug: "schengen-90-stay",
        title: "90-Day Schengen Stay Check",
        titleAr: "فحص إقامة 90 يوماً",
        summary: "24-day trip plus 18 prior days against 90-day limit.",
        summaryAr: "رحلة 24 يوماً مع 18 يوماً سابقة من حد 90 يوماً.",
        inputs: { entryDate: "2026-07-01", exitDate: "2026-07-24", priorDays: 18, limitDays: 90 },
      },
    ],
    compute: (v, locale) => {
      const d1 = Date.parse(String(v.entryDate || "2026-07-01"));
      const d2 = Date.parse(String(v.exitDate || "2026-07-24"));
      const stay = Number.isFinite(d1) && Number.isFinite(d2) ? Math.max(1, Math.round((d2 - d1) / 86400000) + 1) : 1;
      const used = stay + Math.max(0, num(v.priorDays, 18));
      const limit = Math.max(1, num(v.limitDays, 90));
      const left = limit - used;
      return {
        metrics: [
          { label: pick(locale, "إجمالي أيام الإقامة المحسوبة", "Total Days Used"), value: `${used} / ${limit} d`, highlight: true },
          { label: pick(locale, "أيام هذه الرحلة", "This Trip (Inclusive)"), value: `${stay} d` },
          { label: pick(locale, "الرصيد المتبقي من التأشيرة", "Remaining Allowance"), value: `${left} d` },
        ],
      };
    },
  },
  {
    slug: "hotel-comparison",
    category: "travel",
    name: "Hotel Quote & Resort Fee Comparator",
    nameAr: "مقارنة أسعار وعروض الفنادق",
    description: "Compare two hotel stays side-by-side after nightly rate, city taxes, and fixed resort/cleaning fees.",
    descriptionAr: "قارن عرضين فندقيين بدقة بعد إضافة ضرائب الليالي ورسوم المنتجع والخدمة الثابتة.",
    formula: "All-In Stay = Nights × Rate × (1 + Tax %) + Fixed Fees",
    fields: [
      { key: "nights", label: "Number of Nights", labelAr: "عدد الليالي", defaultValue: 5, min: 1 },
      { key: "rateA", label: "Hotel A Nightly Rate", labelAr: "سعر الليلة — فندق A", defaultValue: 185, min: 1 },
      { key: "feesA", label: "Hotel A Fixed + Tax Total", labelAr: "ضرائب ورسوم فندق A", defaultValue: 140, min: 0 },
      { key: "rateB", label: "Hotel B Nightly Rate", labelAr: "سعر الليلة — فندق B", defaultValue: 198, min: 1 },
      { key: "feesB", label: "Hotel B Fixed + Tax Total", labelAr: "ضرائب ورسوم فندق B", defaultValue: 45, min: 0 },
    ],
    examples: [
      {
        slug: "compare-5-nights",
        title: "5-Night Hotel All-In Check",
        titleAr: "مقارنة إقامة 5 ليالٍ شاملة الرسوم",
        summary: "Finds hidden resort fee impact between two quotes.",
        summaryAr: "يكشف تأثير الرسوم الخفية بين عرضين فندقيين.",
        inputs: { nights: 5, rateA: 185, feesA: 140, rateB: 198, feesB: 45 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const n = Math.max(1, num(v.nights, 5));
      const totA = n * Math.max(0, num(v.rateA, 185)) + Math.max(0, num(v.feesA, 140));
      const totB = n * Math.max(0, num(v.rateB, 198)) + Math.max(0, num(v.feesB, 45));
      const better = totA <= totB ? pick(locale, "فندق A أوفر", "Hotel A is Cheaper") : pick(locale, "فندق B أوفر", "Hotel B is Cheaper");
      return {
        metrics: [
          { label: pick(locale, "العرض الأفضل", "Better All-In Offer"), value: `${better} (${cur(Math.abs(totA - totB), locale, pref)})`, highlight: true },
          { label: pick(locale, "إجمالي فندق A", "Hotel A Total"), value: cur(totA, locale, pref) },
          { label: pick(locale, "إجمالي فندق B", "Hotel B Total"), value: cur(totB, locale, pref) },
        ],
      };
    },
  },
  {
    slug: "car-rental-cost",
    category: "travel",
    name: "Car Rental All-In Cost",
    nameAr: "حاسبة تكلفة استئجار سيارة",
    description: "Calculate true rental bill including daily base rate, CDW insurance, extra driver, and airport surcharge.",
    descriptionAr: "احسب التكلفة الإجمالية لاستئجار سيارة شاملة التأمين والسائق الإضافي والضرائب.",
    formula: "Total = Days × (Daily + Insurance + Extra Driver) × (1 + Tax %)",
    fields: [
      { key: "days", label: "Rental Days", labelAr: "عدد أيام الاستئجار", defaultValue: 6, min: 1 },
      { key: "daily", label: "Daily Base Rate", labelAr: "السعر اليومي الأساسي", defaultValue: 48, min: 1 },
      { key: "insurance", label: "Insurance / Day", labelAr: "التأمين الشامل يومياً", defaultValue: 16, min: 0 },
      { key: "airportFee", label: "Airport / Pickup Fee", labelAr: "رسوم المطار والاستلام", defaultValue: 35, min: 0 },
      { key: "taxPct", label: "Tax & VAT (%)", labelAr: "الضريبة (%)", defaultValue: 15, min: 0 },
    ],
    examples: [
      {
        slug: "6day-airport-rental",
        title: "6-Day Airport Rental Quote",
        titleAr: "إيجار سيارة 6 أيام من المطار",
        summary: "48/day + 16 insurance + 35 airport fee + 15% tax.",
        summaryAr: "48 يومياً + 16 تأمين + 35 رسوم مطار + 15% ضريبة.",
        inputs: { days: 6, daily: 48, insurance: 16, airportFee: 35, taxPct: 15 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const days = Math.max(1, num(v.days, 6));
      const sub = days * (Math.max(0, num(v.daily, 48)) + Math.max(0, num(v.insurance, 16))) + Math.max(0, num(v.airportFee, 35));
      const total = sub * (1 + Math.max(0, num(v.taxPct, 15)) / 100);
      return {
        metrics: [
          { label: pick(locale, "إجمالي تكلفة الاستئجار", "Total Rental Cost"), value: cur(total, locale, pref), highlight: true },
          { label: pick(locale, "المتوسط الفعلي لليوم", "Effective Daily Rate"), value: cur(total / days, locale, pref) },
        ],
      };
    },
  },
  {
    slug: "baggage-allowance",
    category: "travel",
    name: "Airline Baggage Weight & Excess Fee",
    nameAr: "حاسبة وزن الأمتعة والرسوم الزائدة",
    description: "Check combined suitcase and cabin weight vs airline allowance and estimate overweight fees.",
    descriptionAr: "تحقق من مجموع أوزان حقائبك مقابل الحد المسموح واحسب غرامة الوزن الزائد المتوقعة.",
    formula: "Excess Fee = max(0, Total Weight − Allowance) × Fee per kg",
    fields: [
      { key: "bag1", label: "Checked Bag 1 (kg)", labelAr: "وزن الحقيبة الأولى (كجم)", defaultValue: 21.5, min: 0, step: "0.5" },
      { key: "bag2", label: "Carry-On / Bag 2 (kg)", labelAr: "حقيبة اليد / الثانية (كجم)", defaultValue: 8.5, min: 0, step: "0.5" },
      { key: "allowance", label: "Total Ticket Allowance (kg)", labelAr: "الحد المسموح بالتذكرة (كجم)", defaultValue: 28, min: 5 },
      { key: "feePerKg", label: "Overweight Fee / kg", labelAr: "رسوم الكيلوجرام الزائد", defaultValue: 18, min: 0 },
    ],
    examples: [
      {
        slug: "2kg-overweight-check",
        title: "Airline Bag Check (30 vs 28 kg)",
        titleAr: "فحص وزن أمتعة 30 كجم",
        summary: "2 kg over limit at 18/kg excess charge.",
        summaryAr: "وزن زائد 2 كجم برسوم 18 للكيلو.",
        inputs: { bag1: 21.5, bag2: 8.5, allowance: 28, feePerKg: 18 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const tot = Math.max(0, num(v.bag1, 21.5)) + Math.max(0, num(v.bag2, 8.5));
      const allow = Math.max(1, num(v.allowance, 28));
      const excess = Math.max(0, tot - allow);
      const fee = excess * Math.max(0, num(v.feePerKg, 18));
      return {
        metrics: [
          { label: pick(locale, "إجمالي وزن الأمتعة", "Total Luggage Weight"), value: `${fmt(tot, locale, 1)} kg`, highlight: true },
          { label: pick(locale, "الوزن الزائد عن المسموح", "Overweight"), value: `${fmt(excess, locale, 1)} kg` },
          { label: pick(locale, "رسوم الوزن الزائد المتوقعة", "Estimated Excess Fee"), value: cur(fee, locale, pref) },
        ],
      };
    },
  },
  {
    slug: "esim-data-planner",
    category: "travel",
    name: "Travel eSIM Data & Roaming Planner",
    nameAr: "حاسبة باقة بيانات eSIM والتجوال",
    description: "Estimate GB needed for maps, social media, messaging, and video during your international trip.",
    descriptionAr: "قدّر حجم باقة البيانات (GB) التي تحتاجها للخرائط والتواصل والفيديو طوال مدة السفر.",
    formula: "GB Needed = Days × (Maps + Social + Video GB/Day) × 1.2 Margin",
    fields: [
      { key: "days", label: "Trip Days", labelAr: "عدد أيام السفر", defaultValue: 10, min: 1 },
      { key: "mapsMsgMb", label: "Maps & Messaging (MB/day)", labelAr: "الخرائط والمحادثات (MB/يوم)", defaultValue: 250, min: 0 },
      { key: "socialVideoMb", label: "Social & Video (MB/day)", labelAr: "التواصل والفيديو (MB/يوم)", defaultValue: 650, min: 0 },
      { key: "marginPct", label: "Safety Buffer (%)", labelAr: "هامش أمان إضافي (%)", defaultValue: 20, min: 0 },
    ],
    examples: [
      {
        slug: "10day-europe-esim",
        title: "10-Day Moderate Data eSIM",
        titleAr: "باقة eSIM لرحلة 10 أيام",
        summary: "900 MB/day active usage recommends a 10–15 GB plan.",
        summaryAr: "استهلاك 900 ميجا يومياً يرشح باقة 10–15 جيجا.",
        inputs: { days: 10, mapsMsgMb: 250, socialVideoMb: 650, marginPct: 20 },
      },
    ],
    compute: (v, locale) => {
      const days = Math.max(1, num(v.days, 10));
      const mbDay = Math.max(0, num(v.mapsMsgMb, 250)) + Math.max(0, num(v.socialVideoMb, 650));
      const gbRaw = (days * mbDay) / 1024;
      const gbSafe = gbRaw * (1 + Math.max(0, num(v.marginPct, 20)) / 100);
      const tier = [1, 3, 5, 10, 15, 20, 30, 50].find((g) => g >= gbSafe) || Math.ceil(gbSafe);
      return {
        metrics: [
          { label: pick(locale, "حجم الباقة المقترح", "Recommended eSIM Plan"), value: `${tier} GB`, highlight: true },
          { label: pick(locale, "الاستهلاك المتوقع بالهامش", "Estimated Need (+Buffer)"), value: `${fmt(gbSafe, locale, 2)} GB` },
        ],
      };
    },
  },
  {
    slug: "customs-duty",
    category: "travel",
    name: "Travel Customs Duty & Import VAT",
    nameAr: "حاسبة الرسوم الجمركية والضريبة للمسافرين",
    description: "Calculate dutiable balance above personal duty-free exemption, customs tariff, and import VAT.",
    descriptionAr: "احسب القيمة الخاضعة للجمارك بعد خصم حد الإعفاء الشخصي والرسوم الجمركية وضريبة القيمة المضافة.",
    formula: "Total Tax = Dutiable × Duty % + (Dutiable × (1 + Duty %)) × VAT %",
    fields: [
      { key: "goodsVal", label: "Declared Purchases Value", labelAr: "قيمة المشتريات المصرح بها", defaultValue: 1800, min: 0 },
      { key: "exemption", label: "Personal Duty-Free Allowance", labelAr: "حد الإعفاء الجمركي الشخصي", defaultValue: 800, min: 0 },
      { key: "dutyPct", label: "Customs Duty Rate (%)", labelAr: "نسبة الجمارك (%)", defaultValue: 5, min: 0, max: 100 },
      { key: "vatPct", label: "Import VAT (%)", labelAr: "ضريبة القيمة المضافة (%)", defaultValue: 15, min: 0, max: 40 },
    ],
    examples: [
      {
        slug: "1800-electronics-import",
        title: "1,800 Declared Goods Check",
        titleAr: "حساب جمارك لمشتريات بقيمة 1,800",
        summary: "800 exemption, 5% duty, and 15% import VAT.",
        summaryAr: "إعفاء 800 مع جمارك 5% وضريبة 15%.",
        inputs: { goodsVal: 1800, exemption: 800, dutyPct: 5, vatPct: 15 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const val = Math.max(0, num(v.goodsVal, 1800));
      const ex = Math.max(0, num(v.exemption, 800));
      const dutiable = Math.max(0, val - ex);
      const duty = dutiable * (Math.max(0, num(v.dutyPct, 5)) / 100);
      const vat = (dutiable + duty) * (Math.max(0, num(v.vatPct, 15)) / 100);
      return {
        metrics: [
          { label: pick(locale, "إجمالي الجمارك والضرائب", "Total Duty + VAT"), value: cur(duty + vat, locale, pref), highlight: true },
          { label: pick(locale, "المبلغ الخاضع للرسوم", "Dutiable Value"), value: cur(dutiable, locale, pref) },
          { label: pick(locale, "الرسوم الجمركية / الضريبة", "Duty / VAT"), value: `${cur(duty, locale, pref)} / ${cur(vat, locale, pref)}` },
        ],
      };
    },
  },
];
