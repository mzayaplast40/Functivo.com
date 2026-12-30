import { type CalculatorDefinition, cur, fmt, num, pct, pick, safeDiv } from "@/lib/calc-suites/types";

export const PRACTICAL_CALCULATORS: CalculatorDefinition[] = [
  {
    slug: "wedding-budget",
    category: "practical",
    name: "Wedding Budget & Per-Guest Cost",
    nameAr: "حاسبة ميزانية الزفاف وتكلفة الفرد",
    description: "Plan venue, catering, attire, photography, and contingency reserve with per-guest cost breakdown.",
    descriptionAr: "خطط ميزانية القاعة والضيافة والتصوير والملابس والاحتياطي مع حساب التكلفة لكل ضيف.",
    formula: "Total = Venue + Catering + Attire + Photo/Music + Misc + Reserve %",
    fields: [
      { key: "guests", label: "Guest Count", labelAr: "عدد الضيوف", defaultValue: 180, min: 1 },
      { key: "venue", label: "Venue & Catering", labelAr: "القاعة والضيافة والطعام", defaultValue: 14500, min: 0 },
      { key: "attire", label: "Attire, Flowers & Decor", labelAr: "الملابس والزهور والديكور", defaultValue: 4800, min: 0 },
      { key: "media", label: "Photo, Video & Music", labelAr: "التصوير والموسيقى", defaultValue: 3200, min: 0 },
      { key: "reservePct", label: "Contingency Buffer (%)", labelAr: "نسبة الاحتياطي (%)", defaultValue: 10, min: 0, max: 40 },
    ],
    examples: [
      {
        slug: "180-guest-wedding",
        title: "180-Guest Wedding Budget",
        titleAr: "ميزانية زفاف لـ 180 ضيفاً",
        summary: "Includes 10% emergency buffer and per-guest cost.",
        summaryAr: "تتضمن احتياطي 10% وحساب تكلفة الضيف الواحد.",
        inputs: { guests: 180, venue: 14500, attire: 4800, media: 3200, reservePct: 10 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const g = Math.max(1, num(v.guests, 180));
      const base = Math.max(0, num(v.venue, 14500)) + Math.max(0, num(v.attire, 4800)) + Math.max(0, num(v.media, 3200));
      const res = base * (Math.max(0, num(v.reservePct, 10)) / 100);
      const total = base + res;
      return {
        metrics: [
          { label: pick(locale, "إجمالي ميزانية الزفاف", "Total Wedding Budget"), value: cur(total, locale, pref), highlight: true },
          { label: pick(locale, "التكلفة لكل ضيف", "Cost per Guest"), value: cur(total / g, locale, pref) },
          { label: pick(locale, "مبلغ الاحتياطي الطارئ", "Contingency Reserve"), value: cur(res, locale, pref) },
        ],
      };
    },
  },
  {
    slug: "wedding-guest-count",
    category: "practical",
    name: "Wedding Guest Attendance & Tables",
    nameAr: "حاسبة عدد ضيوف الزفاف والطاولات",
    description: "Estimate final RSVP attendance, required banquet tables, and catering cost from invitations sent.",
    descriptionAr: "قدّر عدد الحضور الفعلي وعدد الطاولات المطلوبة وتكلفة الضيافة بناءً على الدعوات ونسبة الحضور.",
    formula: "Confirmed Guests = Invitations × Avg Party × Attendance %",
    fields: [
      { key: "invites", label: "Invitations Sent", labelAr: "عدد الدعوات المرسلة", defaultValue: 130, min: 1 },
      { key: "partySize", label: "Avg Guests per Invite", labelAr: "متوسط الأفراد لكل دعوة", defaultValue: 1.8, min: 1, step: "0.1" },
      { key: "rsvpPct", label: "Expected Attendance (%)", labelAr: "نسبة الحضور المتوقعة (%)", defaultValue: 82, min: 10, max: 100 },
      { key: "perTable", label: "Seats per Table", labelAr: "سعة كل طاولة", defaultValue: 10, min: 4, max: 20 },
      { key: "plateCost", label: "Catering Cost / Guest", labelAr: "تكلفة الضيافة للفرد", defaultValue: 65, min: 0 },
    ],
    examples: [
      {
        slug: "130-invites-rsvp",
        title: "130-Invitation Table Plan",
        titleAr: "تخطيط طاولات لـ 130 دعوة",
        summary: "82% RSVP rate with 10-seat banquet tables.",
        summaryAr: "نسبة حضور 82% وطاولات تتسع لـ 10 أشخاص.",
        inputs: { invites: 130, partySize: 1.8, rsvpPct: 82, perTable: 10, plateCost: 65 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const invitedTotal = Math.max(1, num(v.invites, 130)) * Math.max(1, num(v.partySize, 1.8));
      const confirmed = Math.round(invitedTotal * (Math.min(100, Math.max(1, num(v.rsvpPct, 82))) / 100));
      const tables = Math.ceil(confirmed / Math.max(1, num(v.perTable, 10)));
      const catering = confirmed * Math.max(0, num(v.plateCost, 65));
      return {
        metrics: [
          { label: pick(locale, "الحضور المتوقع", "Expected Guests"), value: fmt(confirmed, locale, 0), highlight: true },
          { label: pick(locale, "عدد الطاولات المطلوبة", "Tables Needed"), value: fmt(tables, locale, 0) },
          { label: pick(locale, "تكلفة الضيافة الإجمالية", "Estimated Catering"), value: cur(catering, locale, pref) },
        ],
      };
    },
  },
  {
    slug: "event-budget",
    category: "practical",
    name: "Conference & Event Budget Planner",
    nameAr: "حاسبة ميزانية الفعاليات والمؤتمرات",
    description: "Calculate venue, catering, AV gear, staffing, permits, and ticket break-even price for events.",
    descriptionAr: "قدّر ميزانية الفعاليات والمعدات والتصاريح والتسويق وسعر التذكرة اللازم للتعادل.",
    formula: "Break-Even Ticket = Total Event Cost ÷ Expected Attendees",
    fields: [
      { key: "attendees", label: "Expected Attendees", labelAr: "عدد الحضور المتوقع", defaultValue: 250, min: 1 },
      { key: "venueAv", label: "Venue, Stage & AV Equipment", labelAr: "القاعة والصوتيات والمعدات", defaultValue: 6500, min: 0 },
      { key: "cateringStaff", label: "Catering, Staff & Permits", labelAr: "الضيافة والموظفون والتصاريح", defaultValue: 5800, min: 0 },
      { key: "marketing", label: "Marketing & Reserve", labelAr: "التسويق والاحتياطي", defaultValue: 2100, min: 0 },
    ],
    examples: [
      {
        slug: "250-attendee-summit",
        title: "250-Person Seminar Budget",
        titleAr: "ميزانية فعالية لـ 250 مشاركاً",
        summary: "Calculates total cost and break-even ticket rate.",
        summaryAr: "يحسب التكلفة الكلية وسعر التذكرة المغطي للتكاليف.",
        inputs: { attendees: 250, venueAv: 6500, cateringStaff: 5800, marketing: 2100 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const att = Math.max(1, num(v.attendees, 250));
      const total = Math.max(0, num(v.venueAv, 6500)) + Math.max(0, num(v.cateringStaff, 5800)) + Math.max(0, num(v.marketing, 2100));
      return {
        metrics: [
          { label: pick(locale, "إجمالي ميزانية الفعالية", "Total Event Budget"), value: cur(total, locale, pref), highlight: true },
          { label: pick(locale, "سعر التذكرة للتعادل", "Break-Even Ticket Price"), value: cur(total / att, locale, pref) },
        ],
      };
    },
  },
  {
    slug: "moving-cost",
    category: "practical",
    name: "Home Moving & Relocation Cost",
    nameAr: "حاسبة تكلفة الانتقال إلى منزل جديد",
    description: "Estimate moving truck, packing supplies, movers labor, insurance, cleaning, and storage fees.",
    descriptionAr: "قدّر إجمالي مصاريف الانتقال شاملة الشاحنة والتغليف والعمالة والتأمين والتنظيف والتخزين.",
    formula: "Total Move = Distance × Rate + Truck/Labor + Packing + Cleaning",
    fields: [
      { key: "distance", label: "Move Distance (km)", labelAr: "مسافة الانتقال (كم)", defaultValue: 180, min: 0 },
      { key: "ratePerKm", label: "Transport Rate / km", labelAr: "تكلفة الكيلومتر", defaultValue: 2.2, min: 0, step: "0.1" },
      { key: "movers", label: "Truck & Movers Base Fee", labelAr: "أجرة الشاحنة والعمال", defaultValue: 950, min: 0 },
      { key: "packing", label: "Packing, Insurance & Cleaning", labelAr: "التغليف والتأمين والتنظيف", defaultValue: 480, min: 0 },
    ],
    examples: [
      {
        slug: "intercity-180km-move",
        title: "180 km Apartment Move",
        titleAr: "الانتقال لمسافة 180 كم",
        summary: "Includes movers, packing, and end-of-lease cleaning.",
        summaryAr: "يشمل العمال والتغليف وتنظيف المنزل السابق.",
        inputs: { distance: 180, ratePerKm: 2.2, movers: 950, packing: 480 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const distCost = Math.max(0, num(v.distance, 180)) * Math.max(0, num(v.ratePerKm, 2.2));
      const base = Math.max(0, num(v.movers, 950));
      const pack = Math.max(0, num(v.packing, 480));
      const tot = distCost + base + pack;
      return {
        metrics: [
          { label: pick(locale, "التكلفة الإجمالية للانتقال", "Total Moving Cost"), value: cur(tot, locale, pref), highlight: true },
          { label: pick(locale, "تكلفة النقل حسب المسافة", "Distance Charge"), value: cur(distCost, locale, pref) },
        ],
      };
    },
  },
  {
    slug: "renovation-budget",
    category: "practical",
    name: "Home Renovation & Remodel Cost",
    nameAr: "حاسبة ميزانية التجديد والترميم",
    description: "Estimate materials, skilled labor, permits, design fees, and contingency buffer by floor area.",
    descriptionAr: "قدّر تكلفة ترميم المنزل وتكلفة المتر المربع شاملة المواد والعمالة والتصاريح والاحتياطي.",
    formula: "Total = (Area × Cost/m²) + Design & Permits + Contingency %",
    fields: [
      { key: "area", label: "Remodel Area (m²)", labelAr: "مساحة الترميم (م²)", defaultValue: 95, min: 1 },
      { key: "matPerSqm", label: "Materials & Labor / m²", labelAr: "المواد والعمالة لكل م²", defaultValue: 320, min: 1 },
      { key: "permits", label: "Design, Demolition & Permits", labelAr: "التصميم والهدم والتصاريح", defaultValue: 3400, min: 0 },
      { key: "bufferPct", label: "Contingency Buffer (%)", labelAr: "نسبة الاحتياطي (%)", defaultValue: 15, min: 0, max: 50 },
    ],
    examples: [
      {
        slug: "95sqm-remodel",
        title: "95 m² Full Interior Remodel",
        titleAr: "ترميم شقة بمساحة 95 م²",
        summary: "320/m² materials & labor plus 15% contingency.",
        summaryAr: "320 للمتر المربع مع احتياطي 15%.",
        inputs: { area: 95, matPerSqm: 320, permits: 3400, bufferPct: 15 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const area = Math.max(1, num(v.area, 95));
      const base = area * Math.max(0, num(v.matPerSqm, 320)) + Math.max(0, num(v.permits, 3400));
      const buf = base * (Math.max(0, num(v.bufferPct, 15)) / 100);
      const tot = base + buf;
      return {
        metrics: [
          { label: pick(locale, "إجمالي ميزانية الترميم", "Total Renovation Budget"), value: cur(tot, locale, pref), highlight: true },
          { label: pick(locale, "التكلفة الفعلية للمتر المربع", "All-In Cost per m²"), value: cur(tot / area, locale, pref) },
          { label: pick(locale, "مخصص الطوارئ والاحتياطي", "Contingency Reserve"), value: cur(buf, locale, pref) },
        ],
      };
    },
  },
  {
    slug: "rent-affordability",
    category: "practical",
    name: "Monthly Rent Affordability Planner",
    nameAr: "حاسبة القدرة على تحمّل الإيجار",
    description: "Find sustainable monthly rent limits from net income, utilities, and monthly debt obligations.",
    descriptionAr: "حدد الحد الآمن للإيجار الشهري بناءً على الدخل الصافي وفواتير المرافق والالتزامات.",
    formula: "Safe Rent = (Net Income × Target Share %) − Utilities",
    fields: [
      { key: "income", label: "Net Monthly Income", labelAr: "صافي الدخل الشهري", defaultValue: 6000, min: 1 },
      { key: "debts", label: "Monthly Debts", labelAr: "الالتزامات والأقساط الشهرية", defaultValue: 450, min: 0 },
      { key: "utilities", label: "Estimated Utilities", labelAr: "فواتير المرافق الشهرية", defaultValue: 220, min: 0 },
      { key: "sharePct", label: "Housing Budget Cap (%)", labelAr: "الحد الأقصى لنسبة السكن (%)", defaultValue: 30, min: 10, max: 60 },
    ],
    examples: [
      {
        slug: "30pct-rent-rule",
        title: "30% Net Income Rent Rule",
        titleAr: "قاعدة 30% للإيجار الآمن",
        summary: "6,000 net income with 220 utilities.",
        summaryAr: "دخل صافي 6,000 مع فواتير مرافق 220.",
        inputs: { income: 6000, debts: 450, utilities: 220, sharePct: 30 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const inc = Math.max(1, num(v.income, 6000));
      const debts = Math.max(0, num(v.debts, 450));
      const util = Math.max(0, num(v.utilities, 220));
      const cap = Math.min(60, Math.max(10, num(v.sharePct, 30))) / 100;
      const maxRent = Math.max(0, (inc - debts * 0.5) * cap - util);
      return {
        metrics: [
          { label: pick(locale, "الإيجار الشهري الموصى به", "Recommended Max Rent"), value: cur(maxRent, locale, pref), highlight: true },
          { label: pick(locale, "إجمالي التكلفة مع المرافق", "Rent + Utilities"), value: cur(maxRent + util, locale, pref) },
          { label: pick(locale, "المتبقي للمعيشة والادخار", "Remaining Income"), value: cur(Math.max(0, inc - debts - maxRent - util), locale, pref) },
        ],
      };
    },
  },
  {
    slug: "childcare-cost",
    category: "practical",
    name: "Childcare & Nursery Cost",
    nameAr: "حاسبة تكلفة رعاية الأطفال والحضانة",
    description: "Calculate weekly, monthly, and annual childcare fees after employer subsidies or tax credits.",
    descriptionAr: "احسب التكلفة الشهرية والسنوية لرعاية الأطفال أو الحضانة بعد خصم الدعم المتاح.",
    formula: "Annual Net = (Hours/Day × Days/Wk × Hourly Rate × Weeks) − Subsidy",
    fields: [
      { key: "hoursDay", label: "Hours per Day", labelAr: "ساعات الرعاية يومياً", defaultValue: 7, min: 1, max: 16 },
      { key: "daysWk", label: "Days per Week", labelAr: "أيام الأسبوع", defaultValue: 5, min: 1, max: 7 },
      { key: "hourly", label: "Hourly Rate", labelAr: "تكلفة الساعة", defaultValue: 9, min: 0.5, step: "0.5" },
      { key: "weeksYr", label: "Weeks per Year", labelAr: "أسابيع السنة", defaultValue: 48, min: 1, max: 52 },
      { key: "subsidyYr", label: "Annual Subsidy / Credit", labelAr: "الدعم أو الخصم السنوي", defaultValue: 1800, min: 0 },
    ],
    examples: [
      {
        slug: "fulltime-nursery",
        title: "Full-Time Nursery Estimate",
        titleAr: "تقدير حضانة بدوام كامل",
        summary: "7 hrs/day, 5 days/week for 48 weeks with 1,800 subsidy.",
        summaryAr: "7 ساعات يومياً لمدة 48 أسبوعاً مع دعم سنوي 1,800.",
        inputs: { hoursDay: 7, daysWk: 5, hourly: 9, weeksYr: 48, subsidyYr: 1800 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const grossYr = Math.max(1, num(v.hoursDay, 7)) * Math.max(1, num(v.daysWk, 5)) * Math.max(0, num(v.hourly, 9)) * Math.max(1, num(v.weeksYr, 48));
      const netYr = Math.max(0, grossYr - Math.max(0, num(v.subsidyYr, 1800)));
      return {
        metrics: [
          { label: pick(locale, "صافي التكلفة الشهرية", "Net Monthly Cost"), value: cur(netYr / 12, locale, pref), highlight: true },
          { label: pick(locale, "صافي التكلفة السنوية", "Net Annual Cost"), value: cur(netYr, locale, pref) },
          { label: pick(locale, "التكلفة الإجمالية قبل الدعم", "Gross Annual Cost"), value: cur(grossYr, locale, pref) },
        ],
      };
    },
  },
  {
    slug: "grocery-budget",
    category: "practical",
    name: "Household Grocery Budget Tracker",
    nameAr: "حاسبة ميزانية البقالة والمنزل",
    description: "Track weekly grocery spend vs target budget per household member across monthly and annual horizons.",
    descriptionAr: "قارن الإنفاق الأسبوعي الفعلي بالميزانية المخططة مع احتساب نصيب الفرد والوفر أو العجز السنوي.",
    formula: "Annual Variance = (Weekly Budget − Weekly Spend) × 52",
    fields: [
      { key: "members", label: "Household Members", labelAr: "عدد أفراد الأسرة", defaultValue: 4, min: 1 },
      { key: "weeklyTarget", label: "Target Weekly Budget", labelAr: "الميزانية الأسبوعية المستهدفة", defaultValue: 220, min: 1 },
      { key: "weeklyActual", label: "Actual Weekly Spend", labelAr: "الإنفاق الأسبوعي الفعلي", defaultValue: 245, min: 0 },
    ],
    examples: [
      {
        slug: "family-4-grocery",
        title: "Family of 4 Grocery Plan",
        titleAr: "ميزانية بقالة لأسرة من 4 أفراد",
        summary: "Compares 220 target vs 245 actual weekly spend.",
        summaryAr: "مقارنة ميزانية 220 مقابل إنفاق فعلي 245 أسبوعياً.",
        inputs: { members: 4, weeklyTarget: 220, weeklyActual: 245 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const m = Math.max(1, num(v.members, 4));
      const tgt = Math.max(0, num(v.weeklyTarget, 220));
      const act = Math.max(0, num(v.weeklyActual, 245));
      const moAct = (act * 52) / 12;
      const yrDiff = (tgt - act) * 52;
      return {
        metrics: [
          { label: pick(locale, "الإنفاق الشهري الفعلي", "Actual Monthly Spend"), value: cur(moAct, locale, pref), highlight: true },
          { label: pick(locale, "تكلفة الفرد أسبوعياً", "Weekly Cost per Person"), value: cur(act / m, locale, pref) },
          { label: pick(locale, "الفرق السنوي عن الميزانية", "Annual Budget Variance"), value: `${yrDiff >= 0 ? "+" : ""}${cur(yrDiff, locale, pref)}` },
        ],
      };
    },
  },
  {
    slug: "bill-splitter",
    category: "practical",
    name: "Restaurant Bill & Tip Splitter",
    nameAr: "حاسبة تقسيم الفاتورة والإكرامية",
    description: "Split a shared dining or group bill including tax, service charge, and tip across guests.",
    descriptionAr: "قسّم أي فاتورة جماعية شاملة الضريبة والإكرامية ورسوم الخدمة بالتساوي على الأفراد.",
    formula: "Per Person = [Subtotal × (1 + Tax %) + Tip] ÷ People",
    fields: [
      { key: "subtotal", label: "Bill Subtotal", labelAr: "قيمة الفاتورة الأساسية", defaultValue: 280, min: 0 },
      { key: "taxPct", label: "Tax / VAT (%)", labelAr: "الضريبة (%)", defaultValue: 15, min: 0 },
      { key: "tipPct", label: "Tip / Service (%)", labelAr: "الإكرامية أو الخدمة (%)", defaultValue: 10, min: 0 },
      { key: "people", label: "Number of People", labelAr: "عدد الأشخاص", defaultValue: 5, min: 1 },
    ],
    examples: [
      {
        slug: "dinner-5-friends",
        title: "5-Person Dinner Split",
        titleAr: "تقسيم عشاء لـ 5 أشخاص",
        summary: "280 subtotal with 15% tax and 10% tip.",
        summaryAr: "فاتورة 280 مع ضريبة 15% وإكرامية 10%.",
        inputs: { subtotal: 280, taxPct: 15, tipPct: 10, people: 5 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const sub = Math.max(0, num(v.subtotal, 280));
      const tax = sub * (Math.max(0, num(v.taxPct, 15)) / 100);
      const tip = sub * (Math.max(0, num(v.tipPct, 10)) / 100);
      const ppl = Math.max(1, Math.floor(num(v.people, 5)));
      const total = sub + tax + tip;
      return {
        metrics: [
          { label: pick(locale, "نصيب كل شخص", "Per Person Share"), value: cur(total / ppl, locale, pref), highlight: true },
          { label: pick(locale, "الإجمالي النهائي للفاتورة", "Total Bill"), value: cur(total, locale, pref) },
          { label: pick(locale, "إجمالي الضريبة والإكرامية", "Tax + Tip"), value: cur(tax + tip, locale, pref) },
        ],
      };
    },
  },
  {
    slug: "freelance-rate",
    category: "finance",
    tags: ["trending"],
    featured: true,
    keywords: [
      "freelance rate calculator",
      "freelance hourly rate calculator",
      "day rate calculator",
      "project rate calculator",
      "how much should i charge as a freelancer",
      "consultant rate",
      "billable hours",
    ],
    name: "Freelance Hourly & Project Rate Calculator",
    nameAr: "حاسبة تسعير العمل الحر بالساعة واليوم والمشروع",
    description: "Calculate minimum billable hourly and day rates from target take-home income, taxes, expenses, and billable hours.",
    descriptionAr: "احسب سعر الساعة واليوم المناسب لمشاريع العمل الحر لتحقيق دخلك الصافي المستهدف بعد التكاليف والضرائب.",
    formula: "Hourly Rate = (Target Net ÷ (1 − Tax %) + Expenses) ÷ Billable Hours",
    fields: [
      { key: "targetNet", label: "Desired Annual Net Income", labelAr: "صافي الدخل السنوي المستهدف", defaultValue: 65000, min: 1 },
      { key: "expenses", label: "Annual Software & Overhead", labelAr: "المصروفات السنوية", defaultValue: 6000, min: 0 },
      { key: "taxPct", label: "Tax & Social Reserve (%)", labelAr: "نسبة الضرائب والتأمين (%)", defaultValue: 22, min: 0, max: 60 },
      { key: "billableHrsWk", label: "Billable Hours / Week", labelAr: "الساعات المدفوعة أسبوعياً", defaultValue: 26, min: 1, max: 70 },
      { key: "workWeeks", label: "Working Weeks / Year", labelAr: "أسابيع العمل في السنة", defaultValue: 46, min: 1, max: 52 },
    ],
    examples: [
      {
        slug: "senior-consultant-rate",
        title: "65k Net Freelance Rate",
        titleAr: "تسعير مستشار بدخل صافي 65 ألف",
        summary: "26 billable hours/week across 46 weeks with 22% tax reserve.",
        summaryAr: "26 ساعة مدفوعة أسبوعياً على مدار 46 أسبوعاً.",
        inputs: { targetNet: 65000, expenses: 6000, taxPct: 22, billableHrsWk: 26, workWeeks: 46 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const net = Math.max(1, num(v.targetNet, 65000));
      const exp = Math.max(0, num(v.expenses, 6000));
      const tax = Math.min(75, Math.max(0, num(v.taxPct, 22))) / 100;
      const wkHrs = Math.max(1, num(v.billableHrsWk, 26));
      const weeks = Math.max(1, num(v.workWeeks, 46));
      const hrs = wkHrs * weeks;
      const grossBeforeExp = net / (1 - tax);
      const taxAmt = grossBeforeExp - net;
      const grossReq = grossBeforeExp + exp;
      const hourly = grossReq / hrs;

      const scheduleRows = [20, 25, 30, 35, 40].map((hWk) => {
        const rate = grossReq / (hWk * weeks);
        return [
          `${hWk} h/wk`,
          cur(rate, locale, pref),
          cur(rate * 8, locale, pref),
          cur(grossReq / 12, locale, pref),
        ];
      });

      return {
        metrics: [
          { label: pick(locale, "سعر الساعة المقترح", "Required Hourly Rate"), value: cur(hourly, locale, pref), highlight: true },
          { label: pick(locale, "سعر اليوم (8 ساعات)", "Day Rate (8h)"), value: cur(hourly * 8, locale, pref) },
          { label: pick(locale, "إجمالي الفوترة السنوية المطلوبة", "Required Gross Billing"), value: cur(grossReq, locale, pref) },
        ],
        breakdown: [
          { label: "Desired Net Income", value: net, color: "#10b981" },
          { label: "Tax & Social Reserve", value: taxAmt, color: "#f59e0b" },
          { label: "Software & Overhead", value: exp, color: "#64748b" },
        ],
        schedule: {
          headers: ["Billable Hours", "Hourly Rate", "Day Rate (8h)", "Monthly Gross"],
          rows: scheduleRows,
        },
      };
    },
  },
  {
    slug: "college-cost",
    category: "practical",
    name: "University & College Total Cost",
    nameAr: "حاسبة تكلفة الدراسة الجامعية",
    description: "Project multi-year university tuition inflation, housing, living expenses, and scholarship offsets.",
    descriptionAr: "قدّر إجمالي تكلفة الدراسة الجامعية شاملة زيادة الرسوم السنوية والسكن والمعيشة وخصم المنح.",
    formula: "Net Cost = Σ (Tuition × (1+i)ᵗ + Living − Scholarship)",
    fields: [
      { key: "tuition", label: "Year-1 Tuition & Fees", labelAr: "الرسوم الدراسية للسنة الأولى", defaultValue: 14000, min: 0 },
      { key: "living", label: "Annual Housing & Living", labelAr: "السكن والمعيشة سنوياً", defaultValue: 9500, min: 0 },
      { key: "grant", label: "Annual Scholarship / Grant", labelAr: "المنحة الدراسية السنوية", defaultValue: 4000, min: 0 },
      { key: "years", label: "Degree Years", labelAr: "سنوات الدراسة", defaultValue: 4, min: 1, max: 8 },
      { key: "inflPct", label: "Annual Tuition Inflation (%)", labelAr: "الزيادة السنوية للرسوم (%)", defaultValue: 4, min: 0, max: 20 },
    ],
    examples: [
      {
        slug: "4-year-degree-plan",
        title: "4-Year Undergraduate Cost",
        titleAr: "تكلفة شهادة جامعية 4 سنوات",
        summary: "14k tuition, 9.5k living, 4k scholarship at 4% inflation.",
        summaryAr: "رسوم 14 ألف ومعيشة 9.5 آلاف ومنحة 4 آلاف.",
        inputs: { tuition: 14000, living: 9500, grant: 4000, years: 4, inflPct: 4 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const t0 = Math.max(0, num(v.tuition, 14000));
      const liv = Math.max(0, num(v.living, 9500));
      const gr = Math.max(0, num(v.grant, 4000));
      const yrs = Math.max(1, Math.floor(num(v.years, 4)));
      const inf = Math.max(0, num(v.inflPct, 4)) / 100;
      let total = 0;
      for (let y = 0; y < yrs; y++) {
        total += Math.max(0, (t0 + liv) * Math.pow(1 + inf, y) - gr);
      }
      return {
        metrics: [
          { label: pick(locale, "صافي تكلفة التخرج الكلية", "Total Net Degree Cost"), value: cur(total, locale, pref), highlight: true },
          { label: pick(locale, "المتوسط السنوي المطلوب", "Average Annual Outlay"), value: cur(total / yrs, locale, pref) },
          { label: pick(locale, "الادخار الشهري المطلوب خلال الدراسة", "Monthly Equivalent"), value: cur(total / (yrs * 12), locale, pref) },
        ],
      };
    },
  },
  {
    slug: "car-ownership-cost",
    category: "practical",
    tags: ["trending", "travel"],
    featured: true,
    keywords: [
      "car depreciation calculator",
      "car total cost of ownership",
      "vehicle tco calculator",
      "ev vs petrol cost comparison",
      "car cost per km",
      "keep or sell car calculator",
    ],
    name: "Car Depreciation & Total Ownership Cost Calculator",
    nameAr: "حاسبة انخفاض قيمة السيارة والتكلفة الإجمالية للامتلاك",
    description:
      "Project vehicle depreciation curves, financing interest, fuel vs. EV charging, maintenance, insurance, cost per km/mile, and 2-car break-even.",
    descriptionAr:
      "احسب منحنى انخفاض قيمة السيارة وفوائد التمويل والوقود أو الشحن الكهربائي والصيانة والتأمين والتكلفة لكل كم ومقارنة سيارتين.",
    formula: "Net TCO = Depreciation + Tax/Fees + Interest + Fuel/EV + Maintenance + Insurance;  Vₜ = V₀(1 − r)ᵗ",
    fields: [
      { key: "payment", label: "Monthly Loan / Lease", labelAr: "القسط الشهري", defaultValue: 480, min: 0 },
      { key: "fuel", label: "Monthly Fuel / Charging", labelAr: "الوقود أو الشحن شهرياً", defaultValue: 190, min: 0 },
      { key: "insMaint", label: "Monthly Insurance & Maint.", labelAr: "التأمين والصيانة شهرياً", defaultValue: 165, min: 0 },
      { key: "kmYear", label: "Annual Distance (km)", labelAr: "المسافة المقطوعة سنوياً (كم)", defaultValue: 18000, min: 100 },
    ],
    examples: [
      {
        slug: "daily-commuter-car",
        title: "18,000 km/yr Commuter Cost",
        titleAr: "تكلفة سيارة لمسافة 18,000 كم/سنة",
        summary: "480 loan + 190 fuel + 165 insurance & service.",
        summaryAr: "قسط 480 ووقود 190 وتأمين وصيانة 165 شهرياً.",
        inputs: { payment: 480, fuel: 190, insMaint: 165, kmYear: 18000 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const monthly = Math.max(0, num(v.payment, 480)) + Math.max(0, num(v.fuel, 190)) + Math.max(0, num(v.insMaint, 165));
      const ann = monthly * 12;
      const km = Math.max(100, num(v.kmYear, 18000));
      return {
        metrics: [
          { label: pick(locale, "التكلفة الشهرية الكلية", "Total Monthly Cost"), value: cur(monthly, locale, pref), highlight: true },
          { label: pick(locale, "التكلفة السنوية", "Total Annual Cost"), value: cur(ann, locale, pref) },
          { label: pick(locale, "التكلفة لكل كيلومتر", "Cost per km"), value: cur(ann / km, locale, pref) },
        ],
      };
    },
  },
  {
    slug: "subscription-budget",
    category: "practical",
    name: "Subscriptions Audit & Annual Burn",
    nameAr: "حاسبة ميزانية الاشتراكات المتكررة",
    description: "Audit streaming, cloud, software, and gym subscriptions to uncover hidden annual and 5-year spend.",
    descriptionAr: "احصر اشتراكاتك الشهرية والسنوية (تطبيقات، سحابة، بث، نادي) واعرف تكلفتها السنوية واليومية.",
    formula: "Annual Total = (Monthly Subs × 12) + Annual Subs",
    fields: [
      { key: "sub1", label: "Streaming & Entertainment / mo", labelAr: "البث والترفيه شهرياً", defaultValue: 35, min: 0 },
      { key: "sub2", label: "Cloud & Productivity Apps / mo", labelAr: "التطبيقات والسحابة شهرياً", defaultValue: 48, min: 0 },
      { key: "sub3", label: "Fitness & Memberships / mo", labelAr: "النادي والعضويات شهرياً", defaultValue: 65, min: 0 },
      { key: "annualSubs", label: "Annual Plans Total / yr", labelAr: "الاشتراكات السنوية المجمعة", defaultValue: 290, min: 0 },
    ],
    examples: [
      {
        slug: "digital-subs-audit",
        title: "Personal Subscription Audit",
        titleAr: "مراجعة الاشتراكات الشخصية",
        summary: "148/mo plus 290/yr in software & media.",
        summaryAr: "148 شهرياً بالإضافة إلى 290 سنوياً.",
        inputs: { sub1: 35, sub2: 48, sub3: 65, annualSubs: 290 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const mSum = Math.max(0, num(v.sub1, 35)) + Math.max(0, num(v.sub2, 48)) + Math.max(0, num(v.sub3, 65));
      const annTotal = mSum * 12 + Math.max(0, num(v.annualSubs, 290));
      return {
        metrics: [
          { label: pick(locale, "التكلفة السنوية للاشتراكات", "Annual Subscription Spend"), value: cur(annTotal, locale, pref), highlight: true },
          { label: pick(locale, "المتوسط الشهري الفعلي", "Monthly Average"), value: cur(annTotal / 12, locale, pref) },
          { label: pick(locale, "التكلفة التراكمية لـ 5 سنوات", "5-Year Cumulative Spend"), value: cur(annTotal * 5, locale, pref) },
        ],
      };
    },
  },
  {
    slug: "recipe-scaler",
    category: "practical",
    name: "Recipe & Kitchen Batch Scaler",
    nameAr: "حاسبة مضاعفة وتعديل مقادير الوصفات",
    description: "Scale any recipe ingredient amount proportionally from original servings to your target batch size.",
    descriptionAr: "اضبط مقادير الوصفات والمكونات بدقة حسب عدد الحصص الأصلي وعدد الحصص المطلوب.",
    formula: "Scaled Qty = Original Qty × (Target Servings ÷ Original Servings)",
    fields: [
      { key: "origServings", label: "Original Servings", labelAr: "عدد الحصص الأصلي", defaultValue: 4, min: 1 },
      { key: "newServings", label: "Target Servings", labelAr: "عدد الحصص المطلوب", defaultValue: 10, min: 1 },
      { key: "ing1", label: "Main Ingredient (g / ml)", labelAr: "المكوّن الأول (جم / مل)", defaultValue: 500, min: 0 },
      { key: "ing2", label: "Secondary Ingredient (g / ml)", labelAr: "المكوّن الثاني (جم / مل)", defaultValue: 180, min: 0 },
    ],
    examples: [
      {
        slug: "scale-4-to-10",
        title: "Scale 4-Serving Recipe to 10",
        titleAr: "تحويل وصفة من 4 إلى 10 أشخاص",
        summary: "Applies 2.5× batch multiplier cleanly.",
        summaryAr: "تطبيق معامل مضاعفة 2.5× على المقادير.",
        inputs: { origServings: 4, newServings: 10, ing1: 500, ing2: 180 },
      },
    ],
    compute: (v, locale) => {
      const factor = Math.max(0.1, num(v.newServings, 10)) / Math.max(1, num(v.origServings, 4));
      const out1 = Math.max(0, num(v.ing1, 500)) * factor;
      const out2 = Math.max(0, num(v.ing2, 180)) * factor;
      return {
        metrics: [
          { label: pick(locale, "معامل المضاعفة", "Scale Multiplier"), value: `${fmt(factor, locale, 2)}×`, highlight: true },
          { label: pick(locale, "الكمية الجديدة للمكوّن الأول", "Scaled Ingredient 1"), value: fmt(out1, locale, 1) },
          { label: pick(locale, "الكمية الجديدة للمكوّن الثاني", "Scaled Ingredient 2"), value: fmt(out2, locale, 1) },
        ],
      };
    },
  },
  {
    slug: "dimensional-shipping",
    category: "practical",
    name: "Dimensional (Volumetric) Shipping Weight",
    nameAr: "حاسبة الوزن الحجمي للشحن",
    description: "Compare actual scale weight vs carrier volumetric weight (L×W×H ÷ divisor) to find billable weight.",
    descriptionAr: "احسب الوزن الحجمي للطرد وقارنه بالوزن الفعلي لمعرفة الوزن المفوتر لدى شركات الشحن.",
    formula: "Volumetric Weight = (L × W × H cm) ÷ Carrier Divisor",
    fields: [
      { key: "length", label: "Length (cm)", labelAr: "الطول (سم)", defaultValue: 60, min: 1 },
      { key: "width", label: "Width (cm)", labelAr: "العرض (سم)", defaultValue: 40, min: 1 },
      { key: "height", label: "Height (cm)", labelAr: "الارتفاع (سم)", defaultValue: 35, min: 1 },
      { key: "actualKg", label: "Actual Weight (kg)", labelAr: "الوزن الفعلي (كجم)", defaultValue: 11.5, min: 0.1 },
      { key: "divisor", label: "Carrier Divisor (e.g. 5000)", labelAr: "معامل شركة الشحن (مثل 5000)", defaultValue: 5000, min: 1000 },
    ],
    examples: [
      {
        slug: "air-freight-5000",
        title: "60×40×35 cm Air Parcel",
        titleAr: "طرد جوي 60×40×35 سم",
        summary: "Volumetric weight 16.8 kg exceeds 11.5 kg scale weight.",
        summaryAr: "الوزن الحجمي 16.8 كجم يتجاوز الفعلي 11.5 كجم.",
        inputs: { length: 60, width: 40, height: 35, actualKg: 11.5, divisor: 5000 },
      },
    ],
    compute: (v, locale) => {
      const vol = Math.max(1, num(v.length, 60)) * Math.max(1, num(v.width, 40)) * Math.max(1, num(v.height, 35));
      const dimKg = vol / Math.max(500, num(v.divisor, 5000));
      const actKg = Math.max(0.1, num(v.actualKg, 11.5));
      const billable = Math.max(dimKg, actKg);
      return {
        metrics: [
          { label: pick(locale, "الوزن المفوتر (الأكبر)", "Billable Weight"), value: `${fmt(billable, locale, 2)} kg`, highlight: true },
          { label: pick(locale, "الوزن الحجمي", "Volumetric Weight"), value: `${fmt(dimKg, locale, 2)} kg` },
          { label: pick(locale, "الوزن الفعلي", "Actual Scale Weight"), value: `${fmt(actKg, locale, 2)} kg` },
        ],
      };
    },
  },
  {
    slug: "budget-50-30-20",
    category: "practical",
    name: "50/30/20 Monthly Budget Planner",
    nameAr: "حاسبة قاعدة الميزانية الشهرية 50/30/20",
    description:
      "Allocate monthly take-home pay across Needs, Wants, and Savings/Debt, compare against your actual spending, and project 5- and 10-year compounded savings.",
    descriptionAr:
      "وزّع دخلك الشهري الصافي بين الاحتياجات الأساسية والرغبات والادخار/سداد الديون، وقارنه بإنفاقك الفعلي مع توقع نمو المدخرات لـ 5 و10 سنوات.",
    formula: "Needs = I × 50% · Wants = I × 30% · Savings = I × 20%",
    fields: [
      { key: "netIncome", label: "Monthly Net Income ($)", labelAr: "صافي الدخل الشهري ($)", defaultValue: 4800, min: 100, step: "50" },
      {
        key: "preset",
        label: "Budget Split Rule",
        labelAr: "قاعدة توزيع الميزانية",
        type: "select",
        defaultValue: "50-30-20",
        options: [
          { value: "50-30-20", label: "50 / 30 / 20 — Classic Balanced", labelAr: "50 / 30 / 20 — متوازنة كلاسيكية" },
          { value: "50-20-30", label: "50 / 20 / 30 — Aggressive Savings", labelAr: "50 / 20 / 30 — ادخار مكثّف" },
          { value: "60-20-20", label: "60 / 20 / 20 — Essential-Heavy", labelAr: "60 / 20 / 20 — أولوية الأساسيات" },
          { value: "70-20-10", label: "70 / 20 / 10 — Starter Plan", labelAr: "70 / 20 / 10 — خطة بداية" },
        ],
      },
      { key: "actualNeeds", label: "Actual Needs Spending ($)", labelAr: "الإنفاق الفعلي على الأساسيات ($)", defaultValue: 2550, min: 0, step: "25" },
      { key: "actualWants", label: "Actual Wants Spending ($)", labelAr: "الإنفاق الفعلي على الرغبات ($)", defaultValue: 1250, min: 0, step: "25" },
      { key: "returnPct", label: "Expected Annual Return (%)", labelAr: "العائد السنوي المتوقع للادخار (%)", defaultValue: 6, min: 0, max: 20, step: "0.5" },
    ],
    examples: [
      {
        slug: "4800-classic-50-30-20",
        title: "$4,800 Net Pay · 50/30/20 Rule",
        titleAr: "دخل صافي $4,800 · قاعدة 50/30/20",
        summary: "$2,400 Needs, $1,440 Wants, $960/mo Savings ($11,520/yr; ~$66,979 in 5 yrs at 6%).",
        summaryAr: "$2,400 للأساسيات، $1,440 للرغبات، و$960/شهر للادخار ($11,520 سنوياً؛ نحو $66,979 خلال 5 سنوات بعائد 6%).",
        inputs: { netIncome: 4800, preset: "50-30-20", actualNeeds: 2550, actualWants: 1250, returnPct: 6 },
      },
    ],
    compute: (v, locale) => {
      const SPLITS: Record<string, [number, number, number]> = {
        "50-30-20": [50, 30, 20],
        "50-20-30": [50, 20, 30],
        "60-20-20": [60, 20, 20],
        "70-20-10": [70, 20, 10],
      };
      const [nPct, wPct, sPct] = SPLITS[String(v.preset || "50-30-20")] ?? [50, 30, 20];
      const inc = Math.max(100, num(v.netIncome, 4800));
      const actualNeeds = Math.max(0, num(v.actualNeeds, 2550));
      const actualWants = Math.max(0, num(v.actualWants, 1250));
      const actualSavings = inc - actualNeeds - actualWants;
      const apr = Math.min(20, Math.max(0, num(v.returnPct, 6)));

      const targetNeeds = inc * (nPct / 100);
      const targetWants = inc * (wPct / 100);
      const targetSavings = inc * (sPct / 100);
      const annualSavings = targetSavings * 12;

      const r = apr / 100 / 12;
      const fv = (months: number) =>
        r > 0 ? targetSavings * ((Math.pow(1 + r, months) - 1) / r) : targetSavings * months;
      const fv5 = fv(60);
      const fv10 = fv(120);

      const signedDiff = (diff: number) => `${diff >= 0 ? "+" : "−"}${cur(Math.abs(diff), locale)}`;

      return {
        metrics: [
          { label: "Monthly Savings Target", value: cur(targetSavings, locale), highlight: true },
          { label: "Needs Budget", value: `${cur(targetNeeds, locale)} (${pct(nPct, locale, 0)})` },
          { label: "Wants Budget", value: `${cur(targetWants, locale)} (${pct(wPct, locale, 0)})` },
          { label: "Annual Savings", value: cur(annualSavings, locale) },
          { label: "5-Year Projected Savings", value: cur(fv5, locale) },
          { label: "10-Year Projected Savings", value: cur(fv10, locale) },
        ],
        breakdown: [
          { label: "Needs", value: Number(targetNeeds.toFixed(2)), color: "#0ea5e9" },
          { label: "Wants", value: Number(targetWants.toFixed(2)), color: "#f59e0b" },
          { label: "Savings & Debt", value: Number(targetSavings.toFixed(2)), color: "#10b981" },
        ],
        schedule: {
          headers: ["Bucket", "Target", "Actual", "Difference"],
          rows: [
            [pick(locale, `الأساسيات (${nPct}%)`, `Needs (${nPct}%)`), cur(targetNeeds, locale), cur(actualNeeds, locale), signedDiff(actualNeeds - targetNeeds)],
            [pick(locale, `الرغبات (${wPct}%)`, `Wants (${wPct}%)`), cur(targetWants, locale), cur(actualWants, locale), signedDiff(actualWants - targetWants)],
            [pick(locale, `الادخار والديون (${sPct}%)`, `Savings & Debt (${sPct}%)`), cur(targetSavings, locale), cur(actualSavings, locale), signedDiff(actualSavings - targetSavings)],
          ],
        },
      };
    },
  },
];
