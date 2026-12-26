import type { LocaleCode } from "@/i18n/translations";
import { cur, fmt, num, pick, type CalculatorDefinition } from "./types";

const C_LIGHT = 299792458; // m/s
const H_PLANCK = 6.62607015e-34; // J·s
const EV_JOULES = 1.602176634e-19; // J/eV

function reduceNum(n: number, keepMaster: boolean): number {
  let x = Math.max(0, Math.floor(Math.abs(n)));
  while (x > 9) {
    if (keepMaster && (x === 11 || x === 22 || x === 33)) return x;
    x = String(x)
      .split("")
      .reduce((s, d) => s + Number(d), 0);
  }
  return x;
}

const LP_ARCHETYPES: Record<number, { en: string; ar: string; traitEn: string; traitAr: string }> = {
  1: { en: "The Leader", ar: "القائد المستقل", traitEn: "Independent, ambitious, pioneering", traitAr: "استقلالية، طموح، وروح مبادرة" },
  2: { en: "The Diplomat", ar: "الدبلوماسي", traitEn: "Cooperative, intuitive, peacemaker", traitAr: "تعاون، حدس قوي، وصنع سلام" },
  3: { en: "The Creator", ar: "المبدع", traitEn: "Expressive, artistic, optimistic", traitAr: "تعبير، إبداع فني، وتفاؤل" },
  4: { en: "The Builder", ar: "البنّاء العملي", traitEn: "Structured, disciplined, reliable", traitAr: "تنظيم، انضباط، وموثوقية عالية" },
  5: { en: "The Explorer", ar: "المستكشف", traitEn: "Adaptable, curious, freedom-loving", traitAr: "مرونة، فضول، وحب الحرية والتغيير" },
  6: { en: "The Nurturer", ar: "الراعي", traitEn: "Caring, loyal, community-focused", traitAr: "مسؤولية، وفاء، ورعاية للآخرين" },
  7: { en: "The Seeker", ar: "الباحث والمفكر", traitEn: "Analytical, reflective, spiritual", traitAr: "تحليل عميق، تأمل، وحكمة" },
  8: { en: "The Strategist", ar: "صاحب الإنجاز", traitEn: "Executive, resilient, wealth-driven", traitAr: "قيادة عملية، قوة، وتحقيق نجاحات" },
  9: { en: "The Humanitarian", ar: "الإنساني", traitEn: "Compassionate, idealistic, generous", traitAr: "تعاطف واسع، عطاء، ورؤية شاملة" },
  11: { en: "Master Illuminator", ar: "الرقم الماستر 11 (المُلهم)", traitEn: "Visionary intuition, spiritual insight", traitAr: "حدس استثنائي ورؤية ملهمة" },
  22: { en: "Master Builder", ar: "الرقم الماستر 22 (المهندس الأعظم)", traitEn: "Turns bold visions into real empires", traitAr: "تحويل الرؤى الكبرى إلى مشاريع واقعية" },
  33: { en: "Master Teacher", ar: "الرقم الماستر 33 (المعلم)", traitEn: "Elevated service, healing, wisdom", traitAr: "رسالة خدمة وتأثير إيجابي واسع" },
};

function isbn10Check(core9: string): string {
  let sum = 0;
  for (let i = 0; i < 9; i++) sum += Number(core9[i]) * (10 - i);
  const rem = (11 - (sum % 11)) % 11;
  return rem === 10 ? "X" : String(rem);
}

function isbn13Check(core12: string): string {
  let sum = 0;
  for (let i = 0; i < 12; i++) sum += Number(core12[i]) * (i % 2 === 0 ? 1 : 3);
  return String((10 - (sum % 10)) % 10);
}

function emBand(lambdaM: number, locale: LocaleCode): string {
  const nm = lambdaM * 1e9;
  if (lambdaM > 1) return pick(locale, "موجات راديو", "Radio Waves");
  if (lambdaM >= 1e-3) return pick(locale, "ميكروويف / واي فاي", "Microwave / Wi-Fi");
  if (nm > 750) return pick(locale, "أشعة تحت حمراء", "Infrared (IR)");
  if (nm >= 620) return pick(locale, "ضوء مرئي — أحمر", "Visible — Red");
  if (nm >= 590) return pick(locale, "ضوء مرئي — برتقالي", "Visible — Orange");
  if (nm >= 570) return pick(locale, "ضوء مرئي — أصفر", "Visible — Yellow");
  if (nm >= 495) return pick(locale, "ضوء مرئي — أخضر", "Visible — Green");
  if (nm >= 450) return pick(locale, "ضوء مرئي — أزرق", "Visible — Blue");
  if (nm >= 380) return pick(locale, "ضوء مرئي — بنفسجي", "Visible — Violet");
  if (nm >= 10) return pick(locale, "فوق بنفسجية (UV)", "Ultraviolet (UV)");
  if (nm >= 0.01) return pick(locale, "أشعة سينية (X-Ray)", "X-Ray");
  return pick(locale, "أشعة جاما (Gamma)", "Gamma Ray");
}

function fmtFreq(hz: number, locale: LocaleCode): string {
  if (hz >= 1e15) return `${fmt(hz / 1e15, locale, 2)} PHz`;
  if (hz >= 1e12) return `${fmt(hz / 1e12, locale, 2)} THz`;
  if (hz >= 1e9) return `${fmt(hz / 1e9, locale, 2)} GHz`;
  if (hz >= 1e6) return `${fmt(hz / 1e6, locale, 2)} MHz`;
  if (hz >= 1e3) return `${fmt(hz / 1e3, locale, 2)} kHz`;
  return `${fmt(hz, locale, 1)} Hz`;
}

function fmtLen(m: number, locale: LocaleCode): string {
  if (m >= 1) return `${fmt(m, locale, 3)} m`;
  if (m >= 1e-2) return `${fmt(m * 100, locale, 2)} cm`;
  if (m >= 1e-3) return `${fmt(m * 1000, locale, 2)} mm`;
  if (m >= 1e-6) return `${fmt(m * 1e6, locale, 2)} µm`;
  if (m >= 1e-9) return `${fmt(m * 1e9, locale, 1)} nm`;
  return `${(m * 1e12).toExponential(2)} pm`;
}

export const TOP_DEMAND_BATCH18_CALCULATORS: CalculatorDefinition[] = [
  /* ------------------------------------------------------------------------ */
  /* 1. Life Path Number & Numerology Calculator (datetime)                   */
  /* ------------------------------------------------------------------------ */
  {
    slug: "life-path-number",
    category: "datetime",
    name: "Life Path Number & Numerology Calculator",
    nameAr: "حاسبة رقم مسار الحياة وعلم الأرقام",
    description:
      "Calculate your Pythagorean Life Path Number (preserving Master Numbers 11, 22, 33), Birthday Number, Personal Year, and full archetype meaning from your birth date.",
    descriptionAr:
      "احسب رقم مسار الحياة الفيثاغوري (مع الحفاظ على الأرقام الماستر 11 و22 و33) ورقم يوم الميلاد والسنة الشخصية مع دلالة كل رقم بالكامل.",
    formula: "Life Path = reduce(reduce(Month) + reduce(Day) + reduce(Year))",
    fields: [
      { key: "lpYear", label: "Birth Year", labelAr: "سنة الميلاد", defaultValue: 1995, min: 1900, max: 2030, step: "1" },
      {
        key: "lpMonth",
        label: "Birth Month",
        labelAr: "شهر الميلاد",
        type: "select",
        defaultValue: "7",
        options: [
          { value: "1", label: "1 — January", labelAr: "1 — يناير" },
          { value: "2", label: "2 — February", labelAr: "2 — فبراير" },
          { value: "3", label: "3 — March", labelAr: "3 — مارس" },
          { value: "4", label: "4 — April", labelAr: "4 — أبريل" },
          { value: "5", label: "5 — May", labelAr: "5 — مايو" },
          { value: "6", label: "6 — June", labelAr: "6 — يونيو" },
          { value: "7", label: "7 — July", labelAr: "7 — يوليو" },
          { value: "8", label: "8 — August", labelAr: "8 — أغسطس" },
          { value: "9", label: "9 — September", labelAr: "9 — سبتمبر" },
          { value: "10", label: "10 — October", labelAr: "10 — أكتوبر" },
          { value: "11", label: "11 — November", labelAr: "11 — نوفمبر" },
          { value: "12", label: "12 — December", labelAr: "12 — ديسمبر" },
        ],
      },
      { key: "lpDay", label: "Birth Day (1–31)", labelAr: "يوم الميلاد (1–31)", defaultValue: 14, min: 1, max: 31, step: "1" },
    ],
    examples: [
      {
        slug: "july-14-1995-path-9",
        title: "July 14, 1995 — Life Path 9",
        titleAr: "14 يوليو 1995 — مسار الحياة 9",
        summary: "Month 7 + Day 5 (1+4) + Year 6 (1+9+9+5=24→6) = 18 → Life Path 9 (The Humanitarian).",
        summaryAr: "الشهر 7 + اليوم 5 + السنة 6 = 18 ← رقم مسار الحياة 9 (الإنساني).",
        inputs: { lpYear: 1995, lpMonth: "7", lpDay: 14 },
      },
      {
        slug: "august-29-1992-master-22",
        title: "August 29, 1992 — Master Number 22",
        titleAr: "29 أغسطس 1992 — الرقم الماستر 22",
        summary: "Month 8 + Day 11 (Master) + Year 3 = 22 — preserved as Master Number 22 (Master Builder).",
        summaryAr: "الشهر 8 + اليوم 11 (ماستر) + السنة 3 = 22 (الرقم الماستر: البنّاء الأعظم).",
        inputs: { lpYear: 1992, lpMonth: "8", lpDay: 29 },
      },
    ],
    compute: (v, locale) => {
      const year = Math.max(1900, Math.min(2030, Math.round(num(v.lpYear, 1995))));
      const month = Math.max(1, Math.min(12, Math.round(num(v.lpMonth, 7))));
      const day = Math.max(1, Math.min(31, Math.round(num(v.lpDay, 14))));

      const rMonth = reduceNum(month, true);
      const rDay = reduceNum(day, true);
      const rYear = reduceNum(year, true);
      const rawSum = rMonth + rDay + rYear;
      const lifePath = reduceNum(rawSum, true);
      const isMaster = lifePath === 11 || lifePath === 22 || lifePath === 33;
      const arch = LP_ARCHETYPES[lifePath] || LP_ARCHETYPES[1];
      const personalYear = reduceNum(reduceNum(month, false) + reduceNum(day, false) + reduceNum(2026, false), false);

      return {
        metrics: [
          {
            label: pick(locale, "رقم مسار الحياة", "Life Path Number"),
            value: isMaster ? `${lifePath} (Master)` : `${lifePath}`,
            highlight: true,
          },
          {
            label: pick(locale, "النمط الشخصي", "Archetype"),
            value: pick(locale, arch.ar, arch.en),
          },
          {
            label: pick(locale, "رقم الشهر المختزل", "Reduced Month"),
            value: `${rMonth}`,
          },
          {
            label: pick(locale, "رقم يوم الميلاد", "Birthday Number"),
            value: `${rDay}`,
          },
          {
            label: pick(locale, "رقم سنة الميلاد", "Reduced Year"),
            value: `${rYear}`,
          },
          {
            label: pick(locale, "السنة الشخصية (2026)", "Personal Year (2026)"),
            value: `${personalYear}`,
          },
        ],
        breakdown: [
          { label: "Month Component", value: rMonth, color: "#0ea5e9" },
          { label: "Day Component", value: rDay, color: "#10b981" },
          { label: "Year Component", value: rYear, color: "#8b5cf6" },
        ],
        schedule: {
          title: pick(locale, "دليل أرقام مسار الحياة الكامل", "Complete Life Path Guide"),
          headers: ["Number", "Archetype", "Core Traits"],
          rows: [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22, 33].map((k) => {
            const info = LP_ARCHETYPES[k];
            return [
              k === lifePath ? `${k} ★` : `${k}`,
              pick(locale, info.ar, info.en),
              pick(locale, info.traitAr, info.traitEn),
            ];
          }),
        },
        note: pick(
          locale,
          "تُختزل مكونات التاريخ (الشهر واليوم والسنة) كلٌّ على حدة مع الإبقاء على الأرقام الماستر 11 و22 و33 وفق طريقة فيثاغورس. للترفيه والمعرفة الثقافية.",
          "Uses the classic Pythagorean component-reduction method while preserving Master Numbers 11, 22, and 33. Intended for cultural and entertainment exploration."
        ),
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 2. Wood & Composite Deck Board + Joist Calculator (construction)         */
  /* ------------------------------------------------------------------------ */
  {
    slug: "deck-board-joist",
    category: "construction",
    name: "Deck Board, Joist & Screw Calculator",
    nameAr: "حاسبة ألواح الخشب والكمبوزيت والعوارض (Decking)",
    description:
      "Estimate decking board rows, total linear meters with waste, support joists, fasteners/screws, and total material cost for wood or composite decks.",
    descriptionAr:
      "احسب عدد صفوف ألواح الأرضيات الخشبية أو الكمبوزيت وإجمالي الأمتار الطولية شاملة الهدر وعدد العوارض الداعمة والمسامير والتكلفة التقديرية.",
    formula: "Rows = ⌈W ÷ (Board W + Gap)⌉;   Linear m = Rows × L × (1 + Waste%)",
    fields: [
      { key: "dkLengthM", label: "Deck Length (m)", labelAr: "طول المنصة (م)", defaultValue: 5, min: 1, max: 30, step: "0.25" },
      { key: "dkWidthM", label: "Deck Width (m)", labelAr: "عرض المنصة (م)", defaultValue: 4, min: 1, max: 20, step: "0.25" },
      { key: "dkBoardWidthMm", label: "Board Width (mm)", labelAr: "عرض اللوح (مم)", defaultValue: 140, min: 70, max: 250, step: "5" },
      { key: "dkGapMm", label: "Gap Spacing (mm)", labelAr: "الفراغ بين الألواح (مم)", defaultValue: 5, min: 0, max: 15, step: "1" },
      {
        key: "dkJoistSpacingCm",
        label: "Joist Spacing (cm)",
        labelAr: "المسافة بين العوارض (سم)",
        type: "select",
        defaultValue: "40",
        options: [
          { value: "30", label: "30 cm (Heavy / Diagonal)", labelAr: "30 سم (حمل ثقيل)" },
          { value: "40", label: "40 cm (Standard 16″)", labelAr: "40 سم (قياسي)" },
          { value: "45", label: "45 cm (Medium)", labelAr: "45 سم (متوسط)" },
          { value: "60", label: "60 cm (Light Wood Only)", labelAr: "60 سم (أحمال خفيفة)" },
        ],
      },
      { key: "dkWastePct", label: "Waste Allowance (%)", labelAr: "نسبة الهدر (%)", defaultValue: 10, min: 0, max: 30, step: "1" },
      { key: "dkCostPerM", label: "Board Price (per linear m)", labelAr: "سعر المتر الطولي للوح", defaultValue: 12, min: 1, max: 500, step: "0.5" },
    ],
    examples: [
      {
        slug: "patio-deck-5x4m",
        title: "5 × 4 m Patio Deck (140 mm Boards)",
        titleAr: "منصة حديقة 5 × 4 م (ألواح 140 مم)",
        summary: "20 m² footprint needs 28 board rows, 154 linear m (incl. 10% waste), 13 joists (+2 rim), and ~801 screws.",
        summaryAr: "مساحة 20 م² تحتاج 28 صف ألواح و154 م طولي و13 عارضة (+2 محيطية) وحوالي 801 مسمارًا.",
        inputs: { dkLengthM: 5, dkWidthM: 4, dkBoardWidthMm: 140, dkGapMm: 5, dkJoistSpacingCm: "40", dkWastePct: 10, dkCostPerM: 12 },
      },
      {
        slug: "balcony-deck-3-5x2m",
        title: "3.5 × 2 m Balcony Deck (120 mm Composite)",
        titleAr: "أرضية شرفة 3.5 × 2 م (كمبوزيت 120 مم)",
        summary: "7 m² compact deck using 17 rows, 66.6 linear m, 12 joists (+2 rim), and 457 deck screws.",
        summaryAr: "مساحة 7 م² تحتاج 17 صف ألواح و66.6 م طولي و12 عارضة (+2 محيطية) و457 مسمارًا.",
        inputs: { dkLengthM: 3.5, dkWidthM: 2, dkBoardWidthMm: 120, dkGapMm: 4, dkJoistSpacingCm: "30", dkWastePct: 12, dkCostPerM: 15 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const L = Math.max(1, num(v.dkLengthM, 5));
      const W = Math.max(1, num(v.dkWidthM, 4));
      const bwMm = Math.max(70, num(v.dkBoardWidthMm, 140));
      const gapMm = Math.max(0, num(v.dkGapMm, 5));
      const joistCm = Math.max(20, num(v.dkJoistSpacingCm, 40));
      const waste = Math.max(0, Math.min(30, num(v.dkWastePct, 10))) / 100;
      const costPerM = Math.max(1, num(v.dkCostPerM, 12));

      const areaM2 = L * W;
      const rows = Math.ceil(W / ((bwMm + gapMm) / 1000));
      const netLinM = rows * L;
      const ordLinM = netLinM * (1 + waste);
      const wasteLinM = ordLinM - netLinM;
      const joists = Math.floor((L * 100) / joistCm) + 1;
      const screws = Math.ceil(rows * joists * 2 * (1 + waste));
      const boardCost = ordLinM * costPerM;

      const widths = [90, 120, 140, 190];
      return {
        metrics: [
          {
            label: pick(locale, "الأمتار الطولية المطلوبة", "Linear Meters Needed"),
            value: `${fmt(ordLinM, locale, 1)} m`,
            highlight: true,
          },
          {
            label: pick(locale, "عدد صفوف الألواح", "Board Rows"),
            value: `${rows}`,
          },
          {
            label: pick(locale, "المساحة الكلية", "Total Deck Area"),
            value: `${fmt(areaM2, locale, 1)} m²`,
          },
          {
            label: pick(locale, "العوارض الداخلية (Joists)", "Support Joists"),
            value: `${joists} (+2 rim)`,
          },
          {
            label: pick(locale, "المسامير المقدرة", "Estimated Screws"),
            value: `${fmt(screws, locale, 0)}`,
          },
          {
            label: pick(locale, "تكلفة الألواح التقديرية", "Est. Board Cost"),
            value: cur(boardCost, locale, pref),
          },
        ],
        breakdown: [
          { label: "Net Decking (m)", value: Number(netLinM.toFixed(1)), color: "#0ea5e9" },
          { label: "Waste Allowance (m)", value: Number(wasteLinM.toFixed(1)), color: "#f97316" },
        ],
        schedule: {
          title: pick(locale, "مقارنة الكميات حسب عرض اللوح", "Quantity by Board Width"),
          headers: ["Board Width", "Rows", "Linear m", "Est. Cost"],
          rows: widths.map((bw) => {
            const rw = Math.ceil(W / ((bw + gapMm) / 1000));
            const lm = rw * L * (1 + waste);
            return [`${bw} mm`, `${rw}`, `${fmt(lm, locale, 1)} m`, cur(lm * costPerM, locale, pref)];
          }),
        },
        note: pick(
          locale,
          "التكلفة تغطي ألواح السطح فقط دون هيكل القواعد والعوارض؛ يُنصح بشراء 10% زيادة للأخطاء والقص المائل.",
          "Estimated cost covers surface decking boards only (excludes framing lumber, concrete footings, and hardware). Add 15% waste for diagonal patterns."
        ),
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 3. Wavelength, Frequency & Photon Energy Calculator (scientific)         */
  /* ------------------------------------------------------------------------ */
  {
    slug: "wavelength-frequency-photon",
    category: "scientific",
    name: "Wavelength, Frequency & Photon Energy Calculator",
    nameAr: "حاسبة الطول الموجي والتردد وطاقة الفوتون (c = λf)",
    description:
      "Convert instantaneously between wavelength (nm, cm, m), frequency (Hz, MHz, GHz, THz), photon energy (eV & J), wavenumber, and electromagnetic spectrum band.",
    descriptionAr:
      "حوّل فورًا بين الطول الموجي (λ) والتردد (f) وطاقة الفوتون (eV وجول) والعدد الموجي مع تحديد نطاق الطيف الكهرومغناطيسي بدقة ثوابت CODATA.",
    formula: "c = λ · f;   E = h · f = h · c ÷ λ",
    fields: [
      {
        key: "wlMode",
        label: "Known Quantity",
        labelAr: "القيمة المعروفة",
        type: "select",
        defaultValue: "from-nm",
        options: [
          { value: "from-nm", label: "Wavelength (nanometers, nm)", labelAr: "الطول الموجي (نانومتر nm)" },
          { value: "from-mhz", label: "Frequency (MHz)", labelAr: "التردد (ميجاهرتز MHz)" },
          { value: "from-ev", label: "Photon Energy (eV)", labelAr: "طاقة الفوتون (إلكترون فولت eV)" },
        ],
      },
      { key: "wlInput", label: "Input Value", labelAr: "القيمة المدخلة", defaultValue: 550, min: 0.000001, max: 1e12, step: "any" },
    ],
    examples: [
      {
        slug: "green-light-550nm",
        title: "Green Visible Light (550 nm)",
        titleAr: "الضوء الأخضر المرئي (550 نانومتر)",
        summary: "Corresponds to 545.08 THz frequency and 2.254 eV photon energy near peak human eye sensitivity.",
        summaryAr: "يعادل ترددًا قدره 545.08 تيراهرتز وطاقة فوتون 2.254 إلكترون فولت.",
        inputs: { wlMode: "from-nm", wlInput: 550 },
      },
      {
        slug: "wifi-2400mhz",
        title: "Wi-Fi Radio Signal (2,400 MHz / 2.4 GHz)",
        titleAr: "إشارة واي فاي (2.4 جيجاهرتز)",
        summary: "Yields a 12.49 cm (0.125 m) wavelength and tiny 9.93e-6 eV non-ionizing photon energy.",
        summaryAr: "يعادل طولًا موجيًا قدره 12.49 سم وطاقة غير مؤينة 9.93e-6 إلكترون فولت.",
        inputs: { wlMode: "from-mhz", wlInput: 2400 },
      },
    ],
    compute: (v, locale) => {
      const mode = String(v.wlMode || "from-nm");
      const raw = Math.max(1e-9, num(v.wlInput, 550));

      let lambdaM = 550e-9;
      let freqHz = C_LIGHT / lambdaM;
      let energyJ = H_PLANCK * freqHz;

      if (mode === "from-mhz") {
        freqHz = raw * 1e6;
        lambdaM = C_LIGHT / freqHz;
        energyJ = H_PLANCK * freqHz;
      } else if (mode === "from-ev") {
        energyJ = raw * EV_JOULES;
        freqHz = energyJ / H_PLANCK;
        lambdaM = C_LIGHT / freqHz;
      } else {
        lambdaM = raw * 1e-9;
        freqHz = C_LIGHT / lambdaM;
        energyJ = H_PLANCK * freqHz;
      }

      const energyEv = energyJ / EV_JOULES;
      const wavenumberCm = 1 / (lambdaM * 100);
      const band = emBand(lambdaM, locale);

      const spectrum: Array<[string, string, string, string]> = [
        [pick(locale, "راديو", "Radio"), "> 10 cm", "< 3 GHz", "< 12 µeV"],
        [pick(locale, "ميكروويف", "Microwave"), "1 mm – 10 cm", "3 – 300 GHz", "12 µeV – 1.2 meV"],
        [pick(locale, "تحت حمراء", "Infrared"), "750 nm – 1 mm", "0.3 – 400 THz", "1.2 meV – 1.65 eV"],
        [pick(locale, "الضوء المرئي", "Visible"), "380 – 750 nm", "400 – 790 THz", "1.65 – 3.26 eV"],
        [pick(locale, "فوق بنفسجية", "Ultraviolet"), "10 – 380 nm", "0.8 – 30 PHz", "3.26 – 124 eV"],
        [pick(locale, "أشعة سينية", "X-Ray"), "0.01 – 10 nm", "> 30 PHz", "0.12 – 124 keV"],
      ];

      return {
        metrics: [
          {
            label: pick(locale, "نطاق الطيف الكهرومغناطيسي", "EM Spectrum Band"),
            value: band,
            highlight: true,
          },
          {
            label: pick(locale, "الطول الموجي (λ)", "Wavelength (λ)"),
            value: fmtLen(lambdaM, locale),
          },
          {
            label: pick(locale, "التردد (f)", "Frequency (f)"),
            value: fmtFreq(freqHz, locale),
          },
          {
            label: pick(locale, "طاقة الفوتون (eV)", "Photon Energy (eV)"),
            value: energyEv >= 0.001 && energyEv < 1e6 ? `${fmt(energyEv, locale, energyEv < 1 ? 4 : 3)} eV` : `${energyEv.toExponential(2)} eV`,
          },
          {
            label: pick(locale, "الطاقة بالجول (J)", "Photon Energy (J)"),
            value: `${energyJ.toExponential(2)} J`,
          },
          {
            label: pick(locale, "العدد الموجي (k̃)", "Wavenumber (cm⁻¹)"),
            value: wavenumberCm >= 0.01 && wavenumberCm < 1e7 ? `${fmt(wavenumberCm, locale, 1)} cm⁻¹` : `${wavenumberCm.toExponential(2)} cm⁻¹`,
          },
        ],
        breakdown: [
          { label: "Log Wavelength (nm)", value: Number(Math.max(0, Math.log10(Math.max(1, lambdaM * 1e9))).toFixed(2)), color: "#8b5cf6" },
          { label: "Log Frequency (GHz)", value: Number(Math.max(0, Math.log10(Math.max(1, freqHz / 1e9))).toFixed(2)), color: "#0ea5e9" },
        ],
        schedule: {
          title: pick(locale, "خريطة الطيف الكهرومغناطيسي المرجعية", "EM Spectrum Reference Guide"),
          headers: ["Band", "Wavelength", "Frequency", "Energy"],
          rows: spectrum,
        },
        note: pick(
          locale,
          "تُحسب النتائج وفق ثوابت CODATA في الفراغ: c = 299,792,458 م/ث وh = 6.626×10⁻³⁴ جول·ثانية.",
          "Uses exact CODATA vacuum constants: c = 299,792,458 m/s and Planck constant h = 6.62607015×10⁻³⁴ J·s."
        ),
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 4. ISBN-10 / ISBN-13 Converter & Check Digit Validator (publishing)      */
  /* ------------------------------------------------------------------------ */
  {
    slug: "isbn-check-digit",
    category: "publishing",
    name: "ISBN-10 / ISBN-13 Validator & Converter",
    nameAr: "فاحص ومحوّل رقم ISBN (10 و13) وحساب خانة التحقق",
    description:
      "Validate any ISBN-10 or ISBN-13 checksum, convert seamlessly between ISBN-10 and ISBN-13, compute the exact check digit, and inspect the weighted digit breakdown.",
    descriptionAr:
      "تحقق من صحة أي رقم كتاب دولي (ISBN-10 أو ISBN-13)، وحوّل فورًا بين الصيغتين مع حساب خانة التحقق وجدول الأوزان الحسابية لكل رقم.",
    formula: "ISBN-13: (10 − Σ dᵢ·wᵢ mod 10) mod 10;   ISBN-10: (11 − Σ dᵢ·(10−i) mod 11) mod 11",
    fields: [
      {
        key: "isbnInput",
        label: "ISBN-10 or ISBN-13 (hyphens optional)",
        labelAr: "رقم ISBN-10 أو ISBN-13",
        type: "text",
        defaultValue: "978-0-306-40615-7",
      },
    ],
    examples: [
      {
        slug: "classic-978-0-306-40615-7",
        title: "Valid ISBN-13: 978-0-306-40615-7",
        titleAr: "مثال صحيح ISBN-13: 978-0-306-40615-7",
        summary: "Passes modulo-10 checksum (sum = 93, check = 7) and converts cleanly to ISBN-10: 0306406152.",
        summaryAr: "يجتاز فحص modulo-10 (الخانة الأخيرة 7) ويُحوّل إلى ISBN-10: 0306406152.",
        inputs: { isbnInput: "978-0-306-40615-7" },
      },
      {
        slug: "isbn10-with-x-check",
        title: "ISBN-10 Ending in X: 0-8044-2957-X",
        titleAr: "مثال ISBN-10 ينتهي بالحرف X",
        summary: "Validates X (= 10) under modulo-11 rules and converts to ISBN-13: 9780804429573.",
        summaryAr: "يتحقق من صحة الرمز X (= 10) ويحوّل الرقم إلى ISBN-13: 9780804429573.",
        inputs: { isbnInput: "0-8044-2957-X" },
      },
    ],
    compute: (v, locale) => {
      const cleaned = String(v.isbnInput ?? "978-0-306-40615-7")
        .toUpperCase()
        .replace(/[^0-9X]/g, "");

      let valid = false;
      let formatLabel = pick(locale, "تنسيق غير معروف", "Invalid Length");
      let isbn10 = "—";
      let isbn13 = "—";
      let expectedCheck = "—";
      let actualCheck = "—";
      let weightedSum = 0;
      const rows: string[][] = [];

      if (cleaned.length === 13 && /^[0-9]{13}$/.test(cleaned)) {
        formatLabel = "ISBN-13";
        const core12 = cleaned.slice(0, 12);
        actualCheck = cleaned[12];
        expectedCheck = isbn13Check(core12);
        valid = actualCheck === expectedCheck;
        isbn13 = cleaned;
        if (core12.startsWith("978")) {
          const core9 = core12.slice(3, 12);
          isbn10 = core9 + isbn10Check(core9);
        } else {
          isbn10 = pick(locale, "خاص ببادئة 978 فقط", "978 Prefix Only");
        }
        for (let i = 0; i < 12; i++) {
          const d = Number(core12[i]);
          const w = i % 2 === 0 ? 1 : 3;
          weightedSum += d * w;
          rows.push([`${i + 1}`, `${d}`, `× ${w}`, `${d * w}`]);
        }
      } else if (cleaned.length === 10 && /^[0-9]{9}[0-9X]$/.test(cleaned)) {
        formatLabel = "ISBN-10";
        const core9 = cleaned.slice(0, 9);
        actualCheck = cleaned[9];
        expectedCheck = isbn10Check(core9);
        valid = actualCheck === expectedCheck;
        isbn10 = cleaned;
        const core12 = "978" + core9;
        isbn13 = core12 + isbn13Check(core12);
        for (let i = 0; i < 9; i++) {
          const d = Number(core9[i]);
          const w = 10 - i;
          weightedSum += d * w;
          rows.push([`${i + 1}`, `${d}`, `× ${w}`, `${d * w}`]);
        }
      }

      const gs1 = isbn13.length === 13 ? isbn13.slice(0, 3) : "—";

      return {
        metrics: [
          {
            label: pick(locale, "حالة التحقق", "Validation Status"),
            value:
              rows.length === 0
                ? pick(locale, "أدخل 10 أو 13 رقمًا", "Enter 10 or 13 Digits")
                : valid
                ? pick(locale, "صحيح ✓ (Valid)", "Valid ✓")
                : pick(locale, "غير صحيح ✗ (Check Digit)", "Invalid ✗"),
            highlight: true,
          },
          { label: "ISBN-13", value: isbn13 },
          { label: "ISBN-10", value: isbn10 },
          {
            label: pick(locale, "خانة التحقق الصحيحة", "Expected Check Digit"),
            value: expectedCheck,
          },
          {
            label: pick(locale, "المجموع الموزون", "Weighted Sum"),
            value: `${weightedSum}`,
          },
          {
            label: pick(locale, "بادئة GS1 / الصيغة", "Format / Prefix"),
            value: `${formatLabel} (${gs1})`,
          },
        ],
        breakdown: [
          { label: "Weighted Sum", value: weightedSum || 0, color: "#0ea5e9" },
          { label: "Check Value", value: expectedCheck === "X" ? 10 : Number(expectedCheck) || 0, color: valid ? "#10b981" : "#ef4444" },
        ],
        schedule: {
          title: pick(locale, "تفصيل أوزان خانات التحقق", "Check Digit Weighted Breakdown"),
          headers: ["Pos", "Digit", "Weight", "Product"],
          rows: rows.length > 0 ? rows : [["—", "—", "—", "—"]],
        },
        note: pick(
          locale,
          "التحويل من ISBN-13 إلى ISBN-10 متاح للكتب التي تبدأ بالبادئة 978 فقط (لا ينطبق على 979). يُستخدم الحرف X لتمثيل القيمة 10 في ISBN-10.",
          "ISBN-13 to ISBN-10 conversion applies only to 978-prefixed books (not 979). In ISBN-10, 'X' represents a check value of 10."
        ),
      };
    },
  },
];
