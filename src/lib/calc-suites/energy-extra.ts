import { type CalculatorDefinition, cur, fmt, num, pct, pick, safeDiv } from "@/lib/calc-suites/types";

export const ENERGY_EXTRA_CALCULATORS: CalculatorDefinition[] = [
  {
    slug: "ohms-law",
    category: "energy",
    name: "Ohm's Law & DC Power Solver",
    nameAr: "حاسبة قانون أوم والقدرة الكهربائية",
    description: "Solve Voltage (V), Current (I), Resistance (R), and Power (P) from any selected input pair.",
    descriptionAr: "احسب الجهد والتيار والمقاومة والقدرة الكهربائية مباشرة وفق قانون أوم.",
    formula: "V = I × R  |  P = V × I = I² × R",
    fields: [
      {
        key: "mode",
        label: "Known Pair",
        labelAr: "المعطيات المتوفرة",
        type: "select",
        defaultValue: "vr",
        options: [
          { value: "vr", label: "Voltage (V) & Resistance (Ω)", labelAr: "الجهد (V) والمقاومة (Ω)" },
          { value: "vi", label: "Voltage (V) & Current (A)", labelAr: "الجهد (V) والتيار (A)" },
          { value: "ir", label: "Current (A) & Resistance (Ω)", labelAr: "التيار (A) والمقاومة (Ω)" },
        ],
      },
      { key: "val1", label: "First Value (V or I)", labelAr: "القيمة الأولى (V أو I)", defaultValue: 24, min: 0.0001, step: "any" },
      { key: "val2", label: "Second Value (R or I)", labelAr: "القيمة الثانية (R أو I)", defaultValue: 12, min: 0.0001, step: "any" },
    ],
    examples: [
      {
        slug: "24v-12ohm",
        title: "24V Across 12Ω Load",
        titleAr: "حمل 12 أوم على جهد 24 فولت",
        summary: "Solves 2A current and 48W dissipation.",
        summaryAr: "يعطي تيار 2 أمبير وقدرة 48 واط.",
        inputs: { mode: "vr", val1: 24, val2: 12 },
      },
    ],
    compute: (v, locale) => {
      const mode = String(v.mode || "vr");
      const a = Math.max(0.0001, num(v.val1, 24));
      const b = Math.max(0.0001, num(v.val2, 12));
      let V = a, I = 1, R = b;
      if (mode === "vr") {
        V = a; R = b; I = V / R;
      } else if (mode === "vi") {
        V = a; I = b; R = V / I;
      } else {
        I = a; R = b; V = I * R;
      }
      const P = V * I;
      return {
        metrics: [
          { label: pick(locale, "القدرة الكهربائية (Watt)", "Power (W)"), value: `${fmt(P, locale, 2)} W`, highlight: true },
          { label: pick(locale, "الجهد (Volt)", "Voltage (V)"), value: `${fmt(V, locale, 2)} V` },
          { label: pick(locale, "التيار (Ampere)", "Current (A)"), value: `${fmt(I, locale, 3)} A` },
          { label: pick(locale, "المقاومة (Ohm)", "Resistance (Ω)"), value: `${fmt(R, locale, 2)} Ω` },
        ],
      };
    },
  },
  {
    slug: "electrical-power",
    category: "energy",
    name: "Single & Three-Phase AC Power",
    nameAr: "حاسبة القدرة الكهربائية (أحادي وثلاثي الطور)",
    description: "Calculate active (kW), apparent (kVA), and reactive (kVAR) power for DC, 1-phase, and 3-phase circuits.",
    descriptionAr: "احسب القدرة الفعالة (kW) والظاهرية (kVA) وغير الفعالة (kVAR) لدوائر التيار المستمر والمتردد.",
    formula: "P (3φ) = √3 × V × I × cos(φ)",
    fields: [
      {
        key: "phase",
        label: "Circuit Type",
        labelAr: "نوع الدائرة",
        type: "select",
        defaultValue: "3ph",
        options: [
          { value: "dc", label: "DC Circuit", labelAr: "تيار مستمر (DC)" },
          { value: "1ph", label: "Single-Phase AC", labelAr: "تيار متردد أحادي الطور (1φ)" },
          { value: "3ph", label: "Three-Phase AC", labelAr: "تيار متردد ثلاثي الطور (3φ)" },
        ],
      },
      { key: "voltage", label: "Line Voltage (V)", labelAr: "الجهد (فولت)", defaultValue: 380, min: 1 },
      { key: "current", label: "Current (A)", labelAr: "شدة التيار (أمبير)", defaultValue: 45, min: 0.1, step: "any" },
      { key: "pf", label: "Power Factor (0.1–1.0)", labelAr: "معامل القدرة (PF)", defaultValue: 0.85, min: 0.1, max: 1, step: "0.01" },
    ],
    examples: [
      {
        slug: "3phase-380v-45a",
        title: "380V 3-Phase Industrial Load",
        titleAr: "حمل صناعي ثلاثي الطور 380 فولت",
        summary: "45A at 0.85 power factor yields 25.18 kW active power.",
        summaryAr: "تيار 45 أمبير بمعامل قدرة 0.85 ينتج 25.18 كيلوواط.",
        inputs: { phase: "3ph", voltage: 380, current: 45, pf: 0.85 },
      },
    ],
    compute: (v, locale) => {
      const ph = String(v.phase || "3ph");
      const V = Math.max(1, num(v.voltage, 380));
      const I = Math.max(0, num(v.current, 45));
      const pf = ph === "dc" ? 1 : Math.min(1, Math.max(0.1, num(v.pf, 0.85)));
      const factor = ph === "3ph" ? Math.sqrt(3) : 1;
      const kva = (factor * V * I) / 1000;
      const kw = kva * pf;
      const kvar = Math.sqrt(Math.max(0, kva * kva - kw * kw));
      return {
        metrics: [
          { label: pick(locale, "القدرة الفعالة (kW)", "Active Power (kW)"), value: `${fmt(kw, locale, 2)} kW`, highlight: true },
          { label: pick(locale, "القدرة الظاهرية (kVA)", "Apparent Power (kVA)"), value: `${fmt(kva, locale, 2)} kVA` },
          { label: pick(locale, "القدرة غير الفعالة (kVAR)", "Reactive Power (kVAR)"), value: `${fmt(kvar, locale, 2)} kVAR` },
        ],
      };
    },
  },
  {
    slug: "electricity-cost",
    category: "energy",
    name: "Appliance Electricity Cost Estimator",
    nameAr: "حاسبة تكلفة استهلاك الكهرباء",
    description: "Estimate daily, monthly, and annual kWh energy usage and utility cost for appliances.",
    descriptionAr: "قدّر استهلاك الكهرباء بالكيلوواط/ساعة والتكلفة اليومية والشهرية والسنوية للأجهزة.",
    formula: "Daily kWh = (Watts × Units × Hours/Day) ÷ 1,000",
    fields: [
      { key: "watts", label: "Power Rating (Watts)", labelAr: "قدرة الجهاز (واط)", defaultValue: 1800, min: 1 },
      { key: "units", label: "Number of Devices", labelAr: "عدد الأجهزة", defaultValue: 2, min: 1 },
      { key: "hours", label: "Hours Used per Day", labelAr: "ساعات التشغيل يومياً", defaultValue: 6, min: 0.1, max: 24, step: "0.5" },
      { key: "tariff", label: "Electricity Rate / kWh", labelAr: "تعريفة الكيلوواط/ساعة", defaultValue: 0.18, min: 0, step: "0.01" },
    ],
    examples: [
      {
        slug: "ac-2-units-6h",
        title: "2 Cooling Units (6h/day)",
        titleAr: "جهازا تكييف لمدة 6 ساعات يومياً",
        summary: "1,800W × 2 running 6 hours daily at 0.18/kWh.",
        summaryAr: "قدرة 1800 واط × 2 لمدة 6 ساعات يومياً بتعريفة 0.18.",
        inputs: { watts: 1800, units: 2, hours: 6, tariff: 0.18 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const kwhDay = (Math.max(1, num(v.watts, 1800)) * Math.max(1, num(v.units, 2)) * Math.max(0, num(v.hours, 6))) / 1000;
      const tariff = Math.max(0, num(v.tariff, 0.18));
      const costDay = kwhDay * tariff;
      return {
        metrics: [
          { label: pick(locale, "التكلفة الشهرية (30 يوم)", "Monthly Cost (30d)"), value: cur(costDay * 30, locale, pref), highlight: true },
          { label: pick(locale, "الاستهلاك الشهري", "Monthly Energy"), value: `${fmt(kwhDay * 30, locale, 1)} kWh` },
          { label: pick(locale, "التكلفة اليومية", "Daily Cost"), value: cur(costDay, locale, pref) },
          { label: pick(locale, "التكلفة السنوية", "Annual Cost"), value: cur(costDay * 365, locale, pref) },
        ],
      };
    },
  },
  {
    slug: "voltage-drop",
    category: "energy",
    name: "Cable Voltage Drop Calculator",
    nameAr: "حاسبة هبوط الجهد في الكابلات",
    description: "Calculate line voltage drop, percentage drop, and conductor power loss for copper or aluminum runs.",
    descriptionAr: "احسب هبوط الجهد ونسبته المئوية وفقد القدرة لكابلات النحاس والألومنيوم.",
    formula: "ΔV (1φ) = (2 × L × I × ρ) ÷ A",
    fields: [
      {
        key: "material",
        label: "Conductor Material",
        labelAr: "مادة الموصل",
        type: "select",
        defaultValue: "cu",
        options: [
          { value: "cu", label: "Copper (Cu)", labelAr: "نحاس (Copper)" },
          { value: "al", label: "Aluminum (Al)", labelAr: "ألومنيوم (Aluminum)" },
        ],
      },
      { key: "voltage", label: "Source Voltage (V)", labelAr: "جهد المصدر (فولت)", defaultValue: 230, min: 1 },
      { key: "current", label: "Load Current (A)", labelAr: "تيار الحمل (أمبير)", defaultValue: 32, min: 0.1 },
      { key: "length", label: "One-Way Length (m)", labelAr: "طول الكابل (متر)", defaultValue: 45, min: 1 },
      { key: "area", label: "Cable Cross-Section (mm²)", labelAr: "مقطع السلك (مم²)", defaultValue: 6, min: 0.5, step: "0.5" },
    ],
    examples: [
      {
        slug: "cu-6mm-45m",
        title: "6 mm² Copper Run (45m)",
        titleAr: "كابل نحاس 6 مم² لمسافة 45 متر",
        summary: "32A load at 230V over 45m single-phase copper cable.",
        summaryAr: "حمل 32 أمبير على جهد 230 فولت لمسافة 45 متر.",
        inputs: { material: "cu", voltage: 230, current: 32, length: 45, area: 6 },
      },
    ],
    compute: (v, locale) => {
      const rho = String(v.material) === "al" ? 0.0282 : 0.0175;
      const V = Math.max(1, num(v.voltage, 230));
      const I = Math.max(0.1, num(v.current, 32));
      const L = Math.max(1, num(v.length, 45));
      const A = Math.max(0.5, num(v.area, 6));
      const dv = (2 * L * I * rho) / A;
      const dvPct = (dv / V) * 100;
      const loadV = Math.max(0, V - dv);
      const lossW = dv * I;
      return {
        metrics: [
          { label: pick(locale, "هبوط الجهد (%)", "Voltage Drop (%)"), value: `${pct(dvPct, locale)} (${fmt(dv, locale, 2)} V)`, highlight: true },
          { label: pick(locale, "الجهد الواصل للحمل", "Voltage at Load"), value: `${fmt(loadV, locale, 2)} V` },
          { label: pick(locale, "القدرة المفقودة في الكابل", "Conductor Loss"), value: `${fmt(lossW, locale, 1)} W` },
        ],
      };
    },
  },
  {
    slug: "wire-gauge",
    category: "energy",
    name: "Metric Wire Cross-Section Selector",
    nameAr: "حاسبة اختيار مقطع السلك القياسي (mm²)",
    description: "Select the minimum standard metric cable size meeting your voltage-drop limit.",
    descriptionAr: "اختر أقل مقطع سلك متري قياسي يحقق حد هبوط الجهد المطلوب للمسافة والتيار.",
    formula: "A_min = (2 × L × I × ρ) ÷ (V × Max Drop %)",
    fields: [
      {
        key: "material",
        label: "Conductor",
        labelAr: "الموصل",
        type: "select",
        defaultValue: "cu",
        options: [
          { value: "cu", label: "Copper", labelAr: "نحاس" },
          { value: "al", label: "Aluminum", labelAr: "ألومنيوم" },
        ],
      },
      { key: "voltage", label: "System Voltage (V)", labelAr: "جهد النظام (فولت)", defaultValue: 230, min: 1 },
      { key: "current", label: "Load Current (A)", labelAr: "تيار الحمل (أمبير)", defaultValue: 40, min: 0.1 },
      { key: "length", label: "Run Length (m)", labelAr: "طول المسار (متر)", defaultValue: 35, min: 1 },
      { key: "maxDropPct", label: "Max Allowed Drop (%)", labelAr: "أقصى هبوط مسموح (%)", defaultValue: 3, min: 0.5, step: "0.5" },
    ],
    examples: [
      {
        slug: "40a-35m-3pct",
        title: "40A Feeder Sizing (3% Limit)",
        titleAr: "تحديد مقطع سلك لحمل 40 أمبير",
        summary: "Finds the next standard IEC metric size up to 240 mm².",
        summaryAr: "يختار المقطع القياسي التالي الذي يضمن هبوط جهد أقل من 3%.",
        inputs: { material: "cu", voltage: 230, current: 40, length: 35, maxDropPct: 3 },
      },
    ],
    compute: (v, locale) => {
      const rho = String(v.material) === "al" ? 0.0282 : 0.0175;
      const V = Math.max(1, num(v.voltage, 230));
      const I = Math.max(0.1, num(v.current, 40));
      const L = Math.max(1, num(v.length, 35));
      const maxDv = V * (Math.max(0.2, num(v.maxDropPct, 3)) / 100);
      const minA = (2 * L * I * rho) / maxDv;
      const sizes = [1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120, 150, 185, 240];
      const std = sizes.find((s) => s >= minA) || 240;
      const actualPct = (((2 * L * I * rho) / std) / V) * 100;
      return {
        metrics: [
          { label: pick(locale, "المقطع القياسي المقترح", "Recommended Standard Size"), value: `${fmt(std, locale, 1)} mm²`, highlight: true },
          { label: pick(locale, "الحد الأدنى النظري", "Theoretical Minimum"), value: `${fmt(minA, locale, 2)} mm²` },
          { label: pick(locale, "هبوط الجهد الفعلي", "Actual Drop"), value: pct(actualPct, locale) },
        ],
      };
    },
  },
  {
    slug: "power-factor",
    category: "energy",
    name: "Power Factor & Phase Angle",
    nameAr: "حاسبة معامل القدرة وزاوية الطور",
    description: "Calculate true power factor cos(φ), phase angle, and apparent demand from kW and kVAR.",
    descriptionAr: "احسب معامل القدرة وزاوية الطور والقدرة الظاهرية من القدرة الفعالة وغير الفعالة.",
    formula: "S = √(P² + Q²)  |  PF = P ÷ S",
    fields: [
      { key: "kw", label: "Active Power P (kW)", labelAr: "القدرة الفعالة (kW)", defaultValue: 120, min: 0.1 },
      { key: "kvar", label: "Reactive Power Q (kVAR)", labelAr: "القدرة غير الفعالة (kVAR)", defaultValue: 75, min: 0 },
    ],
    examples: [
      {
        slug: "120kw-75kvar",
        title: "120 kW / 75 kVAR Analysis",
        titleAr: "تحليل حمل 120 كيلوواط",
        summary: "Computes 0.848 power factor and 32° phase lag.",
        summaryAr: "يحسب معامل قدرة 0.848 وزاوية طور 32 درجة.",
        inputs: { kw: 120, kvar: 75 },
      },
    ],
    compute: (v, locale) => {
      const p = Math.max(0.1, num(v.kw, 120));
      const q = Math.max(0, num(v.kvar, 75));
      const s = Math.sqrt(p * p + q * q);
      const pf = safeDiv(p, s, 1);
      const angle = (Math.acos(Math.min(1, pf)) * 180) / Math.PI;
      return {
        metrics: [
          { label: pick(locale, "معامل القدرة (cos φ)", "Power Factor"), value: fmt(pf, locale, 3), highlight: true },
          { label: pick(locale, "زاوية الطور (درجة)", "Phase Angle"), value: `${fmt(angle, locale, 2)}°` },
          { label: pick(locale, "القدرة الظاهرية (kVA)", "Apparent Power (kVA)"), value: `${fmt(s, locale, 2)} kVA` },
        ],
      };
    },
  },
  {
    slug: "capacitor-bank",
    category: "energy",
    name: "Power Factor Capacitor Bank Sizing",
    nameAr: "حاسبة بنك المكثفات لتحسين معامل القدرة",
    description: "Determine the kVAR capacitor bank required to correct power factor from current to target level.",
    descriptionAr: "احسب سعة بنك المكثفات (kVAR) المطلوب لرفع معامل القدرة وتقليل سحب الأمبير.",
    formula: "Q_c = P × [tan(acos PF₁) − tan(acos PF₂)]",
    fields: [
      { key: "kw", label: "Active Load P (kW)", labelAr: "الحمل الفعلي (kW)", defaultValue: 250, min: 1 },
      { key: "pf1", label: "Current Power Factor", labelAr: "معامل القدرة الحالي", defaultValue: 0.72, min: 0.3, max: 0.99, step: "0.01" },
      { key: "pf2", label: "Target Power Factor", labelAr: "معامل القدرة المستهدف", defaultValue: 0.95, min: 0.5, max: 1, step: "0.01" },
    ],
    examples: [
      {
        slug: "pf-072-to-095",
        title: "Raise PF 0.72 → 0.95 (250 kW)",
        titleAr: "رفع معامل القدرة من 0.72 إلى 0.95",
        summary: "Calculates exact kVAR compensation and kVA demand reduction.",
        summaryAr: "يحسب سعة التعويض بالكيلوفار وتخفيض القدرة الظاهرية.",
        inputs: { kw: 250, pf1: 0.72, pf2: 0.95 },
      },
    ],
    compute: (v, locale) => {
      const p = Math.max(1, num(v.kw, 250));
      const pf1 = Math.min(0.99, Math.max(0.2, num(v.pf1, 0.72)));
      const pf2 = Math.min(1, Math.max(pf1, num(v.pf2, 0.95)));
      const qc = p * (Math.tan(Math.acos(pf1)) - Math.tan(Math.acos(pf2)));
      const kvaOld = p / pf1;
      const kvaNew = p / pf2;
      return {
        metrics: [
          { label: pick(locale, "سعة المكثفات المطلوبة", "Required Bank (kVAR)"), value: `${fmt(qc, locale, 2)} kVAR`, highlight: true },
          { label: pick(locale, "القدرة الظاهرية قبل وبعد", "kVA Before → After"), value: `${fmt(kvaOld, locale, 1)} → ${fmt(kvaNew, locale, 1)} kVA` },
          { label: pick(locale, "الوفر في السعة الظاهرية", "kVA Freed"), value: `${fmt(kvaOld - kvaNew, locale, 1)} kVA` },
        ],
      };
    },
  },
  {
    slug: "battery-capacity",
    category: "energy",
    name: "Battery Capacity (Ah / Wh) Sizing",
    nameAr: "حاسبة سعة البطارية المطلوبة (Ah / Wh)",
    description: "Calculate required battery amp-hours accounting for backup runtime, Depth of Discharge, and inverter efficiency.",
    descriptionAr: "احسب سعة البطارية المطلوبة بالأمبير-ساعة مع مراعاة عمق التفريغ وكفاءة العاكس.",
    formula: "Ah = (Load W × Hours) ÷ (Voltage × DoD × Efficiency)",
    fields: [
      { key: "loadW", label: "Average Load (Watts)", labelAr: "متوسط الحمل (واط)", defaultValue: 600, min: 1 },
      { key: "hours", label: "Backup Hours", labelAr: "ساعات التشغيل المطلوبة", defaultValue: 8, min: 0.5, step: "0.5" },
      { key: "volts", label: "Battery Voltage (V)", labelAr: "جهد البطارية (فولت)", defaultValue: 24, min: 6 },
      { key: "dodPct", label: "Max Depth of Discharge (%)", labelAr: "أقصى عمق تفريغ (%)", defaultValue: 80, min: 20, max: 100 },
      { key: "effPct", label: "Inverter Efficiency (%)", labelAr: "كفاءة العاكس (%)", defaultValue: 90, min: 50, max: 100 },
    ],
    examples: [
      {
        slug: "24v-lifepo4-8h",
        title: "24V LiFePO₄ 8-Hour Backup",
        titleAr: "بطارية ليثيوم 24 فولت لمدة 8 ساعات",
        summary: "600W load for 8h at 80% DoD and 90% inverter efficiency.",
        summaryAr: "حمل 600 واط لمدة 8 ساعات بعمق تفريغ 80% وكفاءة 90%.",
        inputs: { loadW: 600, hours: 8, volts: 24, dodPct: 80, effPct: 90 },
      },
    ],
    compute: (v, locale) => {
      const whNeed = Math.max(1, num(v.loadW, 600)) * Math.max(0.1, num(v.hours, 8));
      const V = Math.max(1, num(v.volts, 24));
      const dod = Math.min(1, Math.max(0.1, num(v.dodPct, 80) / 100));
      const eff = Math.min(1, Math.max(0.2, num(v.effPct, 90) / 100));
      const grossWh = whNeed / (dod * eff);
      const ah = grossWh / V;
      return {
        metrics: [
          { label: pick(locale, "السعة المطلوبة (Ah)", "Required Capacity (Ah)"), value: `${fmt(ah, locale, 1)} Ah`, highlight: true },
          { label: pick(locale, "الطاقة الاسمية الإجمالية", "Nominal Bank Energy"), value: `${fmt(grossWh / 1000, locale, 2)} kWh` },
          { label: pick(locale, "الطاقة المفيدة للحمل", "Usable Energy"), value: `${fmt(whNeed / 1000, locale, 2)} kWh` },
        ],
      };
    },
  },
  {
    slug: "battery-runtime",
    category: "energy",
    name: "Battery Bank Runtime Estimator",
    nameAr: "حاسبة مدة تشغيل البطارية",
    description: "Estimate realistic runtime hours for an existing battery bank powering a DC or AC load.",
    descriptionAr: "قدّر عدد ساعات التشغيل الفعلية لبنك بطاريات قائم مع مراعاة عمق التفريغ والكفاءة.",
    formula: "Hours = (V × Ah × DoD × Efficiency) ÷ Load W",
    fields: [
      { key: "volts", label: "Bank Voltage (V)", labelAr: "جهد البنك (فولت)", defaultValue: 48, min: 6 },
      { key: "ah", label: "Total Capacity (Ah)", labelAr: "السعة الكلية (أمبير-ساعة)", defaultValue: 200, min: 1 },
      { key: "loadW", label: "Continuous Load (W)", labelAr: "الحمل المستمر (واط)", defaultValue: 900, min: 1 },
      { key: "dodPct", label: "Usable DoD (%)", labelAr: "عمق التفريغ المسموح (%)", defaultValue: 80, min: 10, max: 100 },
      { key: "effPct", label: "System Efficiency (%)", labelAr: "كفاءة المنظومة (%)", defaultValue: 90, min: 50, max: 100 },
    ],
    examples: [
      {
        slug: "48v-200ah-900w",
        title: "48V 200Ah Bank at 900W",
        titleAr: "بطارية 48V 200Ah على حمل 900 واط",
        summary: "9.6 kWh bank supporting a 900W continuous load.",
        summaryAr: "بطارية 9.6 كيلوواط-ساعة تغذي حملاً مستمراً 900 واط.",
        inputs: { volts: 48, ah: 200, loadW: 900, dodPct: 80, effPct: 90 },
      },
    ],
    compute: (v, locale) => {
      const kwh = (Math.max(1, num(v.volts, 48)) * Math.max(1, num(v.ah, 200))) / 1000;
      const usableWh = kwh * 1000 * (num(v.dodPct, 80) / 100) * (num(v.effPct, 90) / 100);
      const hrs = usableWh / Math.max(1, num(v.loadW, 900));
      return {
        metrics: [
          { label: pick(locale, "مدة التشغيل المقدرة", "Estimated Runtime"), value: `${fmt(hrs, locale, 2)} hr`, highlight: true },
          { label: pick(locale, "الطاقة القابلة للاستخدام", "Usable Output Energy"), value: `${fmt(usableWh / 1000, locale, 2)} kWh` },
          { label: pick(locale, "السعة الاسمية للبنك", "Nominal Capacity"), value: `${fmt(kwh, locale, 2)} kWh` },
        ],
      };
    },
  },
  {
    slug: "inverter-sizing",
    category: "energy",
    name: "Inverter & Surge Capacity Sizing",
    nameAr: "حاسبة حجم العاكس (Inverter)",
    description: "Size continuous and peak surge inverter watts with safety headroom for motor start loads.",
    descriptionAr: "حدّد قدرة العاكس المستمرة وقدرة الاندفاع القصوى مع هامش الأمان لتشغيل المحركات.",
    formula: "Inverter VA ≥ Continuous Watts × (1 + Headroom %) ÷ Power Factor",
    fields: [
      { key: "continuousW", label: "Total Running Load (W)", labelAr: "إجمالي الأحمال المستمرة (واط)", defaultValue: 2600, min: 1 },
      { key: "surgeW", label: "Peak Motor Start Surge (W)", labelAr: "قدرة بدء المحركات الإضافية (واط)", defaultValue: 1800, min: 0 },
      { key: "headroomPct", label: "Design Margin (%)", labelAr: "هامش الأمان التصميمي (%)", defaultValue: 25, min: 0, max: 100 },
      { key: "pf", label: "Average Load PF", labelAr: "معامل قدرة الأحمال", defaultValue: 0.85, min: 0.5, max: 1, step: "0.05" },
    ],
    examples: [
      {
        slug: "home-backup-inverter",
        title: "Home Backup Inverter Sizing",
        titleAr: "اختيار عاكس لمنظومة منزلية",
        summary: "2,600W running + 1,800W pump/fridge surge with 25% margin.",
        summaryAr: "حمل 2,600 واط مستمر + 1,800 واط بدء مع هامش أمان 25%.",
        inputs: { continuousW: 2600, surgeW: 1800, headroomPct: 25, pf: 0.85 },
      },
    ],
    compute: (v, locale) => {
      const cont = Math.max(1, num(v.continuousW, 2600));
      const surge = Math.max(0, num(v.surgeW, 1800));
      const margin = 1 + Math.max(0, num(v.headroomPct, 25)) / 100;
      const pf = Math.min(1, Math.max(0.4, num(v.pf, 0.85)));
      const recW = cont * margin;
      const recKva = recW / (pf * 1000);
      const peakW = (cont + surge) * 1.1;
      return {
        metrics: [
          { label: pick(locale, "القدرة المستمرة الموصى بها", "Recommended Continuous"), value: `${fmt(recW, locale, 0)} W (${fmt(recKva, locale, 2)} kVA)`, highlight: true },
          { label: pick(locale, "قدرة الاندفاع المطلوبة", "Peak Surge Capability"), value: `${fmt(peakW, locale, 0)} W` },
        ],
      };
    },
  },
  {
    slug: "solar-battery-bank",
    category: "energy",
    name: "Solar Off-Grid Battery Autonomy",
    nameAr: "حاسبة بنك بطاريات الطاقة الشمسية",
    description: "Size off-grid solar storage bank across multiple days of cloud autonomy.",
    descriptionAr: "احسب حجم بنك البطاريات لأنظمة الطاقة الشمسية المستقلة وفق أيام الاستقلالية بدون شمس.",
    formula: "Bank kWh = (Daily kWh × Autonomy Days) ÷ (DoD × System Efficiency)",
    fields: [
      { key: "dailyKwh", label: "Daily Energy Demand (kWh)", labelAr: "الاستهلاك اليومي (kWh)", defaultValue: 12, min: 0.5, step: "0.5" },
      { key: "days", label: "Days of Autonomy", labelAr: "أيام الاستقلالية بدون شمس", defaultValue: 2, min: 1, max: 10 },
      { key: "sysV", label: "System DC Voltage (V)", labelAr: "جهد النظام (فولت)", defaultValue: 48, min: 12 },
      { key: "dodPct", label: "Battery DoD (%)", labelAr: "عمق التفريغ (%)", defaultValue: 80, min: 30, max: 100 },
    ],
    examples: [
      {
        slug: "offgrid-2day-12kwh",
        title: "2-Day Autonomy Off-Grid Bank",
        titleAr: "بنك بطاريات باستقلالية يومين",
        summary: "12 kWh/day demand over 2 cloudy days at 48V.",
        summaryAr: "استهلاك 12 كيلوواط-ساعة يومياً مع استقلالية يومين على 48 فولت.",
        inputs: { dailyKwh: 12, days: 2, sysV: 48, dodPct: 80 },
      },
    ],
    compute: (v, locale) => {
      const need = Math.max(0.5, num(v.dailyKwh, 12)) * Math.max(1, num(v.days, 2));
      const V = Math.max(12, num(v.sysV, 48));
      const dod = Math.min(1, Math.max(0.2, num(v.dodPct, 80) / 100));
      const bankKwh = need / (dod * 0.9);
      const bankAh = (bankKwh * 1000) / V;
      return {
        metrics: [
          { label: pick(locale, "سعة التخزين المطلوبة", "Required Storage Bank"), value: `${fmt(bankKwh, locale, 2)} kWh (${fmt(bankAh, locale, 0)} Ah)`, highlight: true },
          { label: pick(locale, "الطلب الصافي لأيام الاستقلالية", "Net Autonomy Energy"), value: `${fmt(need, locale, 1)} kWh` },
        ],
      };
    },
  },
  {
    slug: "solar-charge-controller",
    category: "energy",
    name: "Solar MPPT Charge Controller Sizing",
    nameAr: "حاسبة منظم شحن الطاقة الشمسية (MPPT)",
    description: "Calculate required controller amperage from PV array wattage, battery bank voltage, and safety margin.",
    descriptionAr: "حدّد تيار منظم الشحن الشمسي والمقاس القياسي المناسب وفق قدرة الألواح وجهد البطاريات.",
    formula: "Controller Amps = (Array Watts ÷ Battery Voltage) × 1.25",
    fields: [
      { key: "arrayW", label: "Solar Array Power (W)", labelAr: "قدرة الألواح الشمسية (واط)", defaultValue: 3200, min: 50 },
      { key: "bankV", label: "Battery Bank Voltage (V)", labelAr: "جهد بنك البطاريات (فولت)", defaultValue: 48, min: 12 },
      { key: "marginPct", label: "Safety Factor (%)", labelAr: "معامل الأمان (%)", defaultValue: 25, min: 0, max: 50 },
    ],
    examples: [
      {
        slug: "3200w-48v-mppt",
        title: "3.2 kW Array on 48V Bank",
        titleAr: "مصفوفة 3.2 كيلوواط على بطارية 48 فولت",
        summary: "Selects next standard MPPT rating with 25% safety factor.",
        summaryAr: "يختار المقاس القياسي التالي لمنظم MPPT مع معامل أمان 25%.",
        inputs: { arrayW: 3200, bankV: 48, marginPct: 25 },
      },
    ],
    compute: (v, locale) => {
      const w = Math.max(10, num(v.arrayW, 3200));
      const bv = Math.max(12, num(v.bankV, 48));
      const sf = 1 + Math.max(0, num(v.marginPct, 25)) / 100;
      const rawA = w / bv;
      const designA = rawA * sf;
      const std = [10, 15, 20, 30, 40, 50, 60, 80, 100, 120, 150].find((a) => a >= designA) || Math.ceil(designA / 10) * 10;
      return {
        metrics: [
          { label: pick(locale, "مقاس منظم الشحن الموصى به", "Recommended MPPT Rating"), value: `${std} A`, highlight: true },
          { label: pick(locale, "التيار التصميمي بالهامش", "Design Current (+Margin)"), value: `${fmt(designA, locale, 1)} A` },
          { label: pick(locale, "التيار الاسمي للألواح", "Nominal Current"), value: `${fmt(rawA, locale, 1)} A` },
        ],
      };
    },
  },
  {
    slug: "solar-payback",
    category: "energy",
    name: "Solar System ROI & Payback Period",
    nameAr: "حاسبة استرداد تكلفة الطاقة الشمسية",
    description: "Project annual bill savings, payback years, and 25-year lifetime net return after panel degradation.",
    descriptionAr: "احسب الوفر السنوي وفترة استرداد رأس المال وصافي الأرباح خلال عمر المنظومة الشمسية.",
    formula: "Net Lifetime Savings = Σ (Annual Generation × Tariff × Degradation) − CapEx",
    fields: [
      { key: "capex", label: "Net Installation Cost", labelAr: "تكلفة التركيب الصافية", defaultValue: 9500, min: 1 },
      { key: "annualKwh", label: "Year-1 Generation (kWh)", labelAr: "الإنتاج السنوي الأول (kWh)", defaultValue: 8200, min: 100 },
      { key: "tariff", label: "Electricity Rate / kWh", labelAr: "سعر الكيلوواط/ساعة", defaultValue: 0.22, min: 0.01, step: "0.01" },
      { key: "degradPct", label: "Annual Panel Degradation (%)", labelAr: "التدهور السنوي للألواح (%)", defaultValue: 0.5, min: 0, max: 3, step: "0.1" },
      { key: "lifeYrs", label: "System Lifespan (Years)", labelAr: "عمر المنظومة (سنوات)", defaultValue: 25, min: 5, max: 35 },
    ],
    examples: [
      {
        slug: "residential-25y-solar",
        title: "25-Year Residential Solar ROI",
        titleAr: "عائد منظومة شمسية منزلية 25 سنة",
        summary: "9,500 cost generating 8,200 kWh/yr at 0.22/kWh.",
        summaryAr: "تكلفة 9,500 وإنتاج 8,200 كيلوواط-ساعة سنوياً.",
        inputs: { capex: 9500, annualKwh: 8200, tariff: 0.22, degradPct: 0.5, lifeYrs: 25 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const capex = Math.max(1, num(v.capex, 9500));
      const gen0 = Math.max(1, num(v.annualKwh, 8200));
      const rate = Math.max(0.01, num(v.tariff, 0.22));
      const deg = Math.max(0, num(v.degradPct, 0.5)) / 100;
      const yrs = Math.max(1, Math.floor(num(v.lifeYrs, 25)));
      let cum = 0;
      let payback = 0;
      for (let y = 1; y <= yrs; y++) {
        cum += gen0 * Math.pow(1 - deg, y - 1) * rate;
        if (payback === 0 && cum >= capex) payback = y;
      }
      const yr1Save = gen0 * rate;
      const net = cum - capex;
      return {
        metrics: [
          { label: pick(locale, "فترة الاسترداد", "Payback Period"), value: `${payback > 0 ? payback : fmt(capex / yr1Save, locale, 1)} ${pick(locale, "سنة", "yrs")}`, highlight: true },
          { label: pick(locale, "صافي الوفر خلال العمر التشغيلي", "Lifetime Net Savings"), value: cur(net, locale, pref) },
          { label: pick(locale, "التوفير في السنة الأولى", "Year-1 Bill Savings"), value: cur(yr1Save, locale, pref) },
          { label: pick(locale, "العائد الإجمالي (ROI)", "Lifetime ROI"), value: pct((net / capex) * 100, locale) },
        ],
      };
    },
  },
  {
    slug: "generator-sizing",
    category: "energy",
    name: "Backup Generator kVA Sizing",
    nameAr: "حاسبة حجم المولد الكهربائي",
    description: "Size backup diesel or gas generator kVA rating accounting for running loads and motor starting surge.",
    descriptionAr: "احسب قدرة المولد الكهربائي المطلوبة (kW / kVA) مع احتساب تيار بدء أكبر محرك والاحتياطي.",
    formula: "Required kVA = (Running kW + Motor Surge kW) × (1 + Reserve) ÷ PF",
    fields: [
      { key: "runKw", label: "Total Running Load (kW)", labelAr: "الحمل التشغيلي المستمر (kW)", defaultValue: 18, min: 0.5, step: "0.5" },
      { key: "motorKw", label: "Largest Motor Nameplate (kW)", labelAr: "قدرة أكبر محرك (kW)", defaultValue: 5.5, min: 0, step: "0.5" },
      { key: "surgeMult", label: "Motor Start Surge Multiplier", labelAr: "معامل بدء المحرك (×)", defaultValue: 2.5, min: 1, max: 6, step: "0.5" },
      { key: "reservePct", label: "Reserve Margin (%)", labelAr: "هامش الاحتياط (%)", defaultValue: 20, min: 0, max: 50 },
    ],
    examples: [
      {
        slug: "workshop-18kw-gen",
        title: "Workshop 18 kW Generator Sizing",
        titleAr: "تحديد حجم مولد لورشة 18 كيلوواط",
        summary: "18 kW base plus 5.5 kW motor with 2.5× start surge.",
        summaryAr: "حمل 18 كيلوواط مع محرك 5.5 كيلوواط وبدء 2.5×.",
        inputs: { runKw: 18, motorKw: 5.5, surgeMult: 2.5, reservePct: 20 },
      },
    ],
    compute: (v, locale) => {
      const run = Math.max(0.5, num(v.runKw, 18));
      const motor = Math.max(0, num(v.motorKw, 5.5));
      const mult = Math.max(1, num(v.surgeMult, 2.5));
      const res = 1 + Math.max(0, num(v.reservePct, 20)) / 100;
      const peakKw = (run + motor * (mult - 1)) * res;
      const kva = peakKw / 0.8;
      const std = [10, 15, 20, 30, 45, 60, 80, 100, 125, 150, 200, 250, 300, 400, 500].find((k) => k >= kva) || Math.ceil(kva / 50) * 50;
      return {
        metrics: [
          { label: pick(locale, "المولد القياسي المقترح", "Recommended Generator"), value: `${std} kVA`, highlight: true },
          { label: pick(locale, "القدرة الظاهرية المحسوبة", "Calculated Demand"), value: `${fmt(kva, locale, 1)} kVA` },
          { label: pick(locale, "ذروة القدرة الفعالة", "Peak Load (kW)"), value: `${fmt(peakKw, locale, 1)} kW` },
        ],
      };
    },
  },
];
