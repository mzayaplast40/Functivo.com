import type { LocaleCode } from "@/i18n/translations";
import { fmt, num, pick, type CalculatorDefinition } from "./types";

function bigFact(n: number): bigint {
  let acc = 1n;
  for (let i = 2; i <= n; i++) acc *= BigInt(i);
  return acc;
}

function bigPow(base: number, exp: number): bigint {
  let acc = 1n;
  const b = BigInt(base);
  for (let i = 0; i < exp; i++) acc *= b;
  return acc;
}

function fmtBig(val: bigint, locale: LocaleCode): string {
  const s = val.toString();
  if (s.length <= 12) {
    const n = Number(s);
    if (Number.isFinite(n)) return fmt(n, locale, 0);
  }
  const lead = s.slice(0, 1);
  const dec = s.slice(1, 4).padEnd(3, "0");
  return `${lead}.${dec} × 10^${s.length - 1}`;
}

function roundToHeaterWatts(rawWatts: number): number {
  const sizes = [25, 50, 75, 100, 150, 200, 250, 300, 400, 500, 600, 800, 1000];
  for (const s of sizes) {
    if (s >= rawWatts) return s;
  }
  return Math.ceil(rawWatts / 100) * 100;
}

const PAPER_CALIPERS_IN: Record<string, { inPerPage: number; labelEn: string; labelAr: string }> = {
  "white-80": { inPerPage: 0.002252, labelEn: "White 80 gsm (55 lb)", labelAr: "ورق أبيض 80 جم" },
  "cream-90": { inPerPage: 0.0025, labelEn: "Cream 90 gsm (55 lb)", labelAr: "ورق كريمي 90 جم" },
  "gloss-115": { inPerPage: 0.002347, labelEn: "Gloss Color 115 gsm", labelAr: "ورق ملون لامع 115 جم" },
  "matte-120": { inPerPage: 0.0032, labelEn: "Heavy Matte 120 gsm", labelAr: "ورق مطفي ثقيل 120 جم" },
};

const CHOC_PROFILES: Record<
  string,
  { theoPerG: number; caffPerG: number; labelEn: string; labelAr: string }
> = {
  white: { theoPerG: 0.009, caffPerG: 0.03, labelEn: "White Chocolate", labelAr: "شوكولاتة بيضاء" },
  milk: { theoPerG: 2.05, caffPerG: 0.21, labelEn: "Milk Chocolate", labelAr: "شوكولاتة بالحليب" },
  dark: { theoPerG: 5.6, caffPerG: 0.7, labelEn: "Dark Chocolate (60–70%)", labelAr: "شوكولاتة داكنة (60–70%)" },
  baking: { theoPerG: 14.1, caffPerG: 1.66, labelEn: "Unsweetened Baking", labelAr: "شوكولاتة خبز خام" },
  cocoa: { theoPerG: 26.3, caffPerG: 2.3, labelEn: "Dry Cocoa Powder", labelAr: "مسحوق كاكاو خام" },
};

export const TOP_DEMAND_BATCH15_CALCULATORS: CalculatorDefinition[] = [
  /* ------------------------------------------------------------------------ */
  /* 1. Book Spine Width & Cover Template Calculator (publishing)             */
  /* ------------------------------------------------------------------------ */
  {
    slug: "book-spine-width",
    category: "publishing",
    name: "Book Spine Width & Full Cover Calculator",
    nameAr: "حاسبة عرض كعب الكتاب ومقاس الغلاف الكامل",
    description:
      "Calculate exact paperback or hardcover spine width (mm & inches), full wrap-around cover dimensions with bleed, and KDP/POD spine-text eligibility.",
    descriptionAr:
      "احسب عرض كعب الكتاب بدقة (بالمليمتر والبوصة) ومقاسات الغلاف الكامل مع هوامش القص للكتب الورقية والمقوّاة ومعيار طباعة النص على الكعب.",
    formula: "Spine = Pages × Caliper + Board;   Cover W = 2×(Bleed + Wrap + Trim W) + Spine",
    fields: [
      { key: "bkPages", label: "Page Count", labelAr: "عدد الصفحات", defaultValue: 240, min: 24, max: 1200, step: "2" },
      {
        key: "bkPaperType",
        label: "Interior Paper Stock",
        labelAr: "نوع الورق الداخلي",
        type: "select",
        defaultValue: "cream-90",
        options: [
          { value: "white-80", label: "White 80 gsm (55 lb)", labelAr: "أبيض 80 جم" },
          { value: "cream-90", label: "Cream 90 gsm (55 lb)", labelAr: "كريمي 90 جم" },
          { value: "gloss-115", label: "Gloss Color 115 gsm", labelAr: "ملون لامع 115 جم" },
          { value: "matte-120", label: "Heavy Matte 120 gsm", labelAr: "مطفي ثقيل 120 جم" },
        ],
      },
      {
        key: "bkBinding",
        label: "Binding Type",
        labelAr: "نوع التجليد",
        type: "select",
        defaultValue: "paperback",
        options: [
          { value: "paperback", label: "Paperback (Softcover)", labelAr: "غلاف ورقي (Paperback)" },
          { value: "hardcover", label: "Hardcover (Casewrap)", labelAr: "غلاف مقوى (Hardcover)" },
        ],
      },
      { key: "bkTrimWIn", label: "Trim Width (inches)", labelAr: "عرض الكتاب (بوصة)", defaultValue: 6, min: 4, max: 12, step: "0.25" },
      { key: "bkTrimHIn", label: "Trim Height (inches)", labelAr: "ارتفاع الكتاب (بوصة)", defaultValue: 9, min: 6, max: 14, step: "0.25" },
      { key: "bkBleedIn", label: "Bleed Margin (inches)", labelAr: "هامش القص Bleed (بوصة)", defaultValue: 0.125, min: 0, max: 0.5, step: "0.025" },
    ],
    examples: [
      {
        slug: "kdp-6x9-240-cream",
        title: "6×9 in Paperback — 240 Cream Pages",
        titleAr: "كتاب ورقي 6×9 بوصة — 240 صفحة كريمي",
        summary: "Produces a 0.600 in (15.24 mm) spine and 12.850 × 9.250 in full wrap-around cover with bleed.",
        summaryAr: "عرض الكعب 0.600 بوصة (15.24 مم) ومقاس الغلاف الكامل 12.850 × 9.250 بوصة.",
        inputs: { bkPages: 240, bkPaperType: "cream-90", bkBinding: "paperback", bkTrimWIn: 6, bkTrimHIn: 9, bkBleedIn: 0.125 },
      },
      {
        slug: "hardcover-320-white",
        title: "6×9 in Hardcover — 320 White Pages",
        titleAr: "غلاف مقوى 6×9 بوصة — 320 صفحة أبيض",
        summary: "Hardcover allowance gives a 0.901 in (22.88 mm) spine and 14.331 × 10.430 in print file.",
        summaryAr: "يعطي كعبًا بعرض 0.901 بوصة (22.88 مم) وملف طباعة بمقاس 14.331 × 10.430 بوصة.",
        inputs: { bkPages: 320, bkPaperType: "white-80", bkBinding: "hardcover", bkTrimWIn: 6, bkTrimHIn: 9, bkBleedIn: 0.125 },
      },
    ],
    compute: (v, locale) => {
      const pages = Math.max(24, Math.min(1200, Math.round(num(v.bkPages, 240))));
      const paperKey = String(v.bkPaperType || "cream-90");
      const paper = PAPER_CALIPERS_IN[paperKey] || PAPER_CALIPERS_IN["cream-90"];
      const binding = String(v.bkBinding || "paperback");
      const trimW = Math.max(4, Math.min(12, num(v.bkTrimWIn, 6)));
      const trimH = Math.max(6, Math.min(14, num(v.bkTrimHIn, 9)));
      const bleed = Math.max(0, Math.min(0.5, num(v.bkBleedIn, 0.125)));

      const boardAdd = binding === "hardcover" ? 0.18 : 0;
      const wrapAdd = binding === "hardcover" ? 0.59 : 0;
      const spineIn = pages * paper.inPerPage + boardAdd;
      const spineMm = spineIn * 25.4;
      const coverWIn = 2 * (bleed + wrapAdd + trimW) + spineIn;
      const coverHIn = 2 * (bleed + wrapAdd) + trimH;
      const coverWMm = coverWIn * 25.4;
      const coverHMm = coverHIn * 25.4;
      const spineTextOk = pages >= 79;

      const rows = Object.entries(PAPER_CALIPERS_IN).map(([, info]) => {
        const sp = pages * info.inPerPage + boardAdd;
        const cw = 2 * (bleed + wrapAdd + trimW) + sp;
        return [
          pick(locale, info.labelAr, info.labelEn),
          `${fmt(sp * 25.4, locale, 2)} mm`,
          `${fmt(sp, locale, 3)} in`,
          `${fmt(cw * 25.4, locale, 1)} mm`,
        ];
      });

      return {
        metrics: [
          {
            label: pick(locale, "عرض الكعب (مم)", "Spine Width (mm)"),
            value: `${fmt(spineMm, locale, 2)} mm`,
            highlight: true,
          },
          {
            label: pick(locale, "عرض الكعب (بوصة)", "Spine Width (in)"),
            value: `${fmt(spineIn, locale, 3)} in`,
          },
          {
            label: pick(locale, "مقاس الغلاف الكامل (بوصة)", "Full Cover (in)"),
            value: `${fmt(coverWIn, locale, 3)} × ${fmt(coverHIn, locale, 3)} in`,
          },
          {
            label: pick(locale, "مقاس الغلاف الكامل (مم)", "Full Cover (mm)"),
            value: `${fmt(coverWMm, locale, 1)} × ${fmt(coverHMm, locale, 1)} mm`,
          },
          {
            label: pick(locale, "النص على الكعب", "Spine Text Allowed"),
            value: spineTextOk ? pick(locale, "نعم (≥ 79 صفحة)", "Yes (≥ 79 pp)") : pick(locale, "غير موصى (< 79)", "No (< 79 pp)"),
          },
          {
            label: pick(locale, "سماكة الورقة الواحدة", "Paper Caliper"),
            value: `${fmt(paper.inPerPage * 25.4, locale, 3)} mm/p`,
          },
        ],
        breakdown: [
          { label: "Front Cover Width (mm)", value: Number(((trimW + bleed + wrapAdd) * 25.4).toFixed(1)), color: "#0ea5e9" },
          { label: "Spine Width (mm)", value: Number(spineMm.toFixed(1)), color: "#f97316" },
          { label: "Back Cover Width (mm)", value: Number(((trimW + bleed + wrapAdd) * 25.4).toFixed(1)), color: "#6366f1" },
        ],
        schedule: {
          title: pick(locale, "مقارنة عرض الكعب حسب نوع الورق", "Spine Comparison by Paper Stock"),
          headers: ["Paper Stock", "Spine (mm)", "Spine (in)", "Cover W (mm)"],
          rows,
        },
        note: pick(
          locale,
          "تتوافق الحسابات مع سماكات الطباعة عند الطلب القياسية (مثل Amazon KDP). تحقق دائمًا من قالب المطبعة النهائي قبل التصدير.",
          "Uses standard print-on-demand paper calipers (Amazon KDP baseline). Always confirm your printer's final PDF template before upload."
        ),
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 2. Permutations & Combinations Calculator (nPr / nCr) (education)        */
  /* ------------------------------------------------------------------------ */
  {
    slug: "permutations-combinations",
    category: "education",
    name: "Permutations & Combinations Calculator (nPr / nCr)",
    nameAr: "حاسبة التباديل والتوافيق (nPr وnCr والمضروب)",
    description:
      "Compute exact permutations (nPr), combinations (nCr), factorials (n!), and single-draw odds with or without repetition using arbitrary-precision BigInt math.",
    descriptionAr:
      "احسب بدقة عدد التباديل (nPr) والتوافيق (nCr) والمضروب (n!) مع التكرار أو بدونه واحتمال اختيار نتيجة واحدة باستخدام حسابات أعداد كبيرة دقيقة.",
    formula: "nPr = n! ÷ (n−r)!;   nCr = n! ÷ (r!·(n−r)!)",
    fields: [
      { key: "pcN", label: "Total Items (n)", labelAr: "إجمالي العناصر (n)", defaultValue: 10, min: 0, max: 120, step: "1" },
      { key: "pcR", label: "Items Chosen (r)", labelAr: "العناصر المختارة (r)", defaultValue: 3, min: 0, max: 120, step: "1" },
      {
        key: "pcMode",
        label: "Repetition Allowed?",
        labelAr: "السماح بالتكرار؟",
        type: "select",
        defaultValue: "unique",
        options: [
          { value: "unique", label: "No Repetition (Unique)", labelAr: "بدون تكرار" },
          { value: "repeat", label: "With Repetition Allowed", labelAr: "مع السماح بالتكرار" },
        ],
      },
    ],
    examples: [
      {
        slug: "podium-10-choose-3",
        title: "10 Runners — Top 3 Podium (No Repeat)",
        titleAr: "10 متسابقين — اختيار أول 3 (بدون تكرار)",
        summary: "720 ordered podium finishes (10P3) vs. 120 unordered medal groups (10C3).",
        summaryAr: "720 ترتيبًا مختلفًا للمراكز الثلاثة (10P3) مقابل 120 مجموعة بدون ترتيب (10C3).",
        inputs: { pcN: 10, pcR: 3, pcMode: "unique" },
      },
      {
        slug: "pin-code-4-from-10-repeat",
        title: "4-Digit PIN Code (Digits 0–9, Repeat OK)",
        titleAr: "رمز سري من 4 أرقام (مع التكرار)",
        summary: "10,000 ordered PIN permutations (10⁴) and 715 unordered digit multisets.",
        summaryAr: "10,000 رمز محتمل مع مراعاة الترتيب (10⁴) و715 توليفة غير مرتبة.",
        inputs: { pcN: 10, pcR: 4, pcMode: "repeat" },
      },
    ],
    compute: (v, locale) => {
      const n = Math.max(0, Math.min(120, Math.round(num(v.pcN, 10))));
      const rawR = Math.max(0, Math.min(120, Math.round(num(v.pcR, 3))));
      const mode = String(v.pcMode || "unique");
      const r = mode === "unique" ? Math.min(n, rawR) : rawR;

      const permNoRep = r <= n ? bigFact(n) / bigFact(n - r) : 0n;
      const combNoRep = r <= n ? permNoRep / bigFact(r) : 0n;
      const permRep = bigPow(n, r);
      const combRep = n + r - 1 >= 0 && n > 0 ? bigFact(n + r - 1) / (bigFact(r) * bigFact(n - 1)) : r === 0 ? 1n : 0n;

      const activePerm = mode === "repeat" ? permRep : permNoRep;
      const activeComb = mode === "repeat" ? combRep : combNoRep;
      const oddComb = Number(activeComb) > 0 && Number.isFinite(Number(activeComb)) ? (1 / Number(activeComb)) * 100 : 0;

      const rows = [
        [pick(locale, "نعم", "Yes"), pick(locale, "لا", "No"), "n! ÷ (n−r)!", fmtBig(permNoRep, locale)],
        [pick(locale, "لا", "No"), pick(locale, "لا", "No"), "n! ÷ (r!·(n−r)!)", fmtBig(combNoRep, locale)],
        [pick(locale, "نعم", "Yes"), pick(locale, "نعم", "Yes"), "nʳ", fmtBig(permRep, locale)],
        [pick(locale, "لا", "No"), pick(locale, "نعم", "Yes"), "(n+r−1)! ÷ (r!·(n−1)!)", fmtBig(combRep, locale)],
      ];

      return {
        metrics: [
          {
            label: pick(locale, "التباديل (الترتيب مهم)", "Permutations (Order Matters)"),
            value: fmtBig(activePerm, locale),
            highlight: true,
          },
          {
            label: pick(locale, "التوافيق (بدون ترتيب)", "Combinations (No Order)"),
            value: fmtBig(activeComb, locale),
          },
          {
            label: pick(locale, "احتمال تطابق مجموعة واحدة", "1-in-nCr Odds (%)"),
            value: oddComb >= 0.0001 ? `${fmt(oddComb, locale, oddComb < 1 ? 3 : 2)}%` : "< 0.0001%",
          },
          {
            label: pick(locale, "مضروب n!", "Factorial n!"),
            value: fmtBig(bigFact(n), locale),
          },
          {
            label: pick(locale, "مضروب r!", "Factorial r!"),
            value: fmtBig(bigFact(r), locale),
          },
          {
            label: pick(locale, "نسبة الترتيب (nPr ÷ nCr)", "Order Multiplier"),
            value: activeComb > 0n && activePerm % activeComb === 0n ? `${fmtBig(activePerm / activeComb, locale)}×` : `${fmtBig(bigFact(r), locale)}×`,
          },
        ],
        breakdown: [
          { label: "Ordered Ratio (log₁₀)", value: Number(Math.max(0, Math.log10(Math.max(1, Number(activePerm) || 1))).toFixed(2)), color: "#0ea5e9" },
          { label: "Unordered Ratio (log₁₀)", value: Number(Math.max(0, Math.log10(Math.max(1, Number(activeComb) || 1))).toFixed(2)), color: "#10b981" },
        ],
        schedule: {
          title: pick(locale, "مقارنة جميع حالات التباديل والتوافيق", "All 4 Combinatorics Cases"),
          headers: ["Order?", "Repeat?", "Formula", "Result"],
          rows,
        },
        note: pick(
          locale,
          "تُستخدم التباديل عندما يهم الترتيب (مثل الأرقام السرية والسباقات)، وتُستخدم التوافيق عندما لا يهم الترتيب (مثل اختيار لجنة أو أوراق اللعب).",
          "Use Permutations when order matters (PIN codes, rankings), and Combinations when order does not matter (committees, lottery picks)."
        ),
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 3. Aquarium Volume, Weight & Heater Calculator (practical)               */
  /* ------------------------------------------------------------------------ */
  {
    slug: "aquarium-volume-heater",
    category: "practical",
    name: "Aquarium Volume, Water Weight & Heater Calculator",
    nameAr: "حاسبة حجم حوض السمك والوزن وقدرة السخان والفلتر",
    description:
      "Calculate net water volume (L, US & UK gallons), total filled weight, recommended heater wattage, and hourly filter flow for rectangular, cylindrical, or bow-front tanks.",
    descriptionAr:
      "احسب سعة الماء الفعلية لحوض السمك (لتر وجالون أمريكي وبريطاني) والوزن الكلي وقدرة السخان المناسبة وتدفق الفلتر لمختلف أشكال الأحواض.",
    formula: "Net L = Gross L × Fill%;   Heater W ≈ Net L × (ΔT ÷ 5);   Flow = 4× Net L/h",
    fields: [
      {
        key: "aqShape",
        label: "Tank Shape",
        labelAr: "شكل الحوض",
        type: "select",
        defaultValue: "rect",
        options: [
          { value: "rect", label: "Rectangular (L×W×H)", labelAr: "مستطيل (طول×عرض×ارتفاع)" },
          { value: "cyl", label: "Cylindrical (Dia×H)", labelAr: "أسطواني (القطر×الارتفاع)" },
          { value: "bow", label: "Bow-Front Curved", labelAr: "مقوس من الأمام (Bow-Front)" },
        ],
      },
      { key: "aqLenCm", label: "Length / Diameter (cm)", labelAr: "الطول أو القطر (سم)", defaultValue: 90, min: 15, max: 400, step: "5" },
      { key: "aqWidCm", label: "Width (cm, ignored for cyl.)", labelAr: "العرض (سم)", defaultValue: 40, min: 15, max: 200, step: "5" },
      { key: "aqHeightCm", label: "Height (cm)", labelAr: "الارتفاع (سم)", defaultValue: 45, min: 15, max: 200, step: "5" },
      { key: "aqFillPct", label: "Actual Water Fill (%)", labelAr: "نسبة امتلاء الماء الفعلية (%)", defaultValue: 90, min: 60, max: 100, step: "2" },
      { key: "aqTargetDeltaC", label: "Heat Above Room (°C)", labelAr: "فرق الحرارة فوق الغرفة (°م)", defaultValue: 6, min: 0, max: 20, step: "1" },
    ],
    examples: [
      {
        slug: "standard-90cm-tank",
        title: "Standard 90 × 40 × 45 cm Tank (+6 °C)",
        titleAr: "حوض قياسي 90 × 40 × 45 سم (+6°م)",
        summary: "Holds 145.8 L net (38.5 US gal), weighs ~172 kg filled, and needs a 200 W heater & 583 L/h filter.",
        summaryAr: "سعة صافية 145.8 لتر (38.5 جالون) بوزن ~172 كجم ويحتاج سخان 200 واط وفلتر 583 لتر/س.",
        inputs: { aqShape: "rect", aqLenCm: 90, aqWidCm: 40, aqHeightCm: 45, aqFillPct: 90, aqTargetDeltaC: 6 },
      },
      {
        slug: "nano-cylinder-40cm",
        title: "40 cm Nano Cylinder Tank (+5 °C)",
        titleAr: "حوض أسطواني نانو 40 × 40 سم (+5°م)",
        summary: "45.2 L net (12.0 US gal) with ~53 kg filled weight — ideal for a 50 W heater and 181 L/h filter.",
        summaryAr: "سعة صافية 45.2 لتر (12 جالون) بوزن ~53 كجم مع سخان 50 واط وفلتر 181 لتر/س.",
        inputs: { aqShape: "cyl", aqLenCm: 40, aqWidCm: 40, aqHeightCm: 40, aqFillPct: 90, aqTargetDeltaC: 5 },
      },
    ],
    compute: (v, locale) => {
      const shape = String(v.aqShape || "rect");
      const len = Math.max(15, num(v.aqLenCm, 90));
      const wid = Math.max(15, num(v.aqWidCm, 40));
      const hgt = Math.max(15, num(v.aqHeightCm, 45));
      const fill = Math.max(60, Math.min(100, num(v.aqFillPct, 90))) / 100;
      const deltaC = Math.max(0, Math.min(20, num(v.aqTargetDeltaC, 6)));

      const grossL =
        shape === "cyl"
          ? (Math.PI * Math.pow(len / 2, 2) * hgt) / 1000
          : shape === "bow"
          ? (len * wid * hgt * 1.12) / 1000
          : (len * wid * hgt) / 1000;

      const netL = grossL * fill;
      const usGal = netL / 3.78541;
      const ukGal = netL / 4.54609;
      const waterKg = netL;
      const glassSubKg = netL * 0.18;
      const totalKg = waterKg + glassSubKg;
      const rawHeaterW = deltaC > 0 ? netL * (deltaC / 5) : 0;
      const recHeaterW = rawHeaterW > 0 ? roundToHeaterWatts(rawHeaterW) : 0;
      const filterLph = netL * 4;

      const rows = [
        [pick(locale, "مياه عذبة استوائية", "Freshwater Tropical"), `${Math.round(netL * 4)} L/h`, recHeaterW > 0 ? `${recHeaterW} W` : "—", "4× / hr"],
        [pick(locale, "حوض مزروع (Planted)", "Planted High-Tech"), `${Math.round(netL * 6)} L/h`, recHeaterW > 0 ? `${recHeaterW} W` : "—", "6× / hr"],
        [pick(locale, "مياه مالحة / شعب مرجانية", "Saltwater Reef"), `${Math.round(netL * 10)} L/h`, recHeaterW > 0 ? `${roundToHeaterWatts(rawHeaterW * 1.1)} W` : "—", "10× / hr"],
      ];

      return {
        metrics: [
          {
            label: pick(locale, "حجم الماء الصافي (لتر)", "Net Water Volume (L)"),
            value: `${fmt(netL, locale, 1)} L`,
            highlight: true,
          },
          {
            label: pick(locale, "بالجالون الأمريكي", "US Gallons"),
            value: `${fmt(usGal, locale, 1)} gal`,
          },
          {
            label: pick(locale, "بالجالون البريطاني", "UK Gallons"),
            value: `${fmt(ukGal, locale, 1)} imp gal`,
          },
          {
            label: pick(locale, "الوزن الكلي التقديري", "Est. Filled Weight"),
            value: `${fmt(totalKg, locale, 0)} kg`,
          },
          {
            label: pick(locale, "قدرة السخان الموصى بها", "Recommended Heater"),
            value: recHeaterW > 0 ? `${recHeaterW} W` : pick(locale, "غير مطلوب", "None"),
          },
          {
            label: pick(locale, "تدفق الفلتر (4×)", "Filter Flow Rate"),
            value: `${fmt(filterLph, locale, 0)} L/h`,
          },
        ],
        breakdown: [
          { label: "Water Weight (kg)", value: Number(waterKg.toFixed(1)), color: "#0ea5e9" },
          { label: "Glass & Substrate Est. (kg)", value: Number(glassSubKg.toFixed(1)), color: "#64748b" },
        ],
        schedule: {
          title: pick(locale, "متطلبات الفلترة والسخان حسب نوع الحوض", "Setup Guide by Biome Type"),
          headers: ["Biome", "Filter Flow", "Heater", "Turnover"],
          rows,
        },
        note: pick(
          locale,
          "الوزن الكلي يشمل تقدير ~18% للزجاج والتربة والديكورات؛ تأكد من تحمل الطاولة أو الأرضية قبل التعبئة الكاملة.",
          "Total weight adds ~18% for glass, substrate, and hardscape. Always verify stand load capacity before filling completely."
        ),
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 4. Dog Chocolate Toxicity Calculator (trending)                          */
  /* ------------------------------------------------------------------------ */
  {
    slug: "dog-chocolate-toxicity",
    category: "trending",
    name: "Dog Chocolate Toxicity Calculator",
    nameAr: "حاسبة سمّية الشوكولاتة للكلاب",
    description:
      "Calculate exact theobromine and caffeine dose (mg/kg) ingested by a dog based on weight, chocolate type, and amount, with veterinary risk tiers and safe-limit table.",
    descriptionAr:
      "احسب جرعة الثيوبرومين والكافيين الدقيقة (ملجم/كجم) التي تناولها الكلب بناءً على وزنه ونوع الشوكولاتة والكمية مع مستوى الخطورة وحدود التدخل البيطري.",
    formula: "Dose (mg/kg) = (Grams × (Theobromine + Caffeine mg/g)) ÷ Dog Weight (kg)",
    fields: [
      { key: "dcWeightKg", label: "Dog Weight (kg)", labelAr: "وزن الكلب (كجم)", defaultValue: 12, min: 0.5, max: 100, step: "0.5" },
      {
        key: "dcType",
        label: "Chocolate Type",
        labelAr: "نوع الشوكولاتة",
        type: "select",
        defaultValue: "milk",
        options: [
          { value: "white", label: "White Chocolate", labelAr: "شوكولاتة بيضاء" },
          { value: "milk", label: "Milk Chocolate", labelAr: "شوكولاتة بالحليب" },
          { value: "dark", label: "Dark Chocolate (60–70%)", labelAr: "شوكولاتة داكنة (60–70%)" },
          { value: "baking", label: "Unsweetened Baking", labelAr: "شوكولاتة خبز خام" },
          { value: "cocoa", label: "Dry Cocoa Powder", labelAr: "مسحوق كاكاو خام" },
        ],
      },
      { key: "dcAmountG", label: "Amount Eaten (grams)", labelAr: "الكمية المتناولة (جرام)", defaultValue: 50, min: 1, max: 2000, step: "5" },
    ],
    examples: [
      {
        slug: "milk-choc-50g-12kg-dog",
        title: "12 kg Dog — 50 g Milk Chocolate",
        titleAr: "كلب 12 كجم — 50 جرام شوكولاتة بالحليب",
        summary: "Delivers ~8.5 mg/kg theobromine (9.4 mg/kg combined) — generally minimal risk, monitor for mild upset.",
        summaryAr: "جرعة ~8.5 ملجم/كجم ثيوبرومين (خطر منخفض غالبًا؛ يُكتفى بالمراقبة).",
        inputs: { dcWeightKg: 12, dcType: "milk", dcAmountG: 50 },
      },
      {
        slug: "dark-choc-80g-8kg-dog",
        title: "8 kg Dog — 80 g Dark Chocolate",
        titleAr: "كلب 8 كجم — 80 جرام شوكولاتة داكنة",
        summary: "Delivers 56.0 mg/kg theobromine (63.0 mg/kg combined) — severe risk, requires immediate vet care.",
        summaryAr: "جرعة خطيرة 56.0 ملجم/كجم ثيوبرومين (تستلزم التدخل البيطري الفوري).",
        inputs: { dcWeightKg: 8, dcType: "dark", dcAmountG: 80 },
      },
    ],
    compute: (v, locale) => {
      const weightKg = Math.max(0.5, num(v.dcWeightKg, 12));
      const typeKey = String(v.dcType || "milk");
      const choc = CHOC_PROFILES[typeKey] || CHOC_PROFILES.milk;
      const grams = Math.max(1, num(v.dcAmountG, 50));

      const theoMg = grams * choc.theoPerG;
      const caffMg = grams * choc.caffPerG;
      const theoDose = theoMg / weightKg;
      const totalDose = (theoMg + caffMg) / weightKg;

      const risk =
        theoDose < 20
          ? pick(locale, "منخفض / طفيف", "Low / Minimal")
          : theoDose < 40
          ? pick(locale, "متوسط — اتصل بالبيطري", "Moderate — Call Vet")
          : theoDose < 60
          ? pick(locale, "خطير — رعاية عاجلة", "Severe — Urgent Vet")
          : pick(locale, "حرج / مميت — طوارئ فورية", "Emergency — Critical");

      const rows = Object.entries(CHOC_PROFILES).map(([, p]) => {
        const g20 = (20 * weightKg) / p.theoPerG;
        const g40 = (40 * weightKg) / p.theoPerG;
        const g60 = (60 * weightKg) / p.theoPerG;
        return [
          pick(locale, p.labelAr, p.labelEn),
          g20 > 5000 ? "> 5 kg" : `${fmt(g20, locale, 0)} g`,
          g40 > 5000 ? "> 5 kg" : `${fmt(g40, locale, 0)} g`,
          g60 > 5000 ? "> 5 kg" : `${fmt(g60, locale, 0)} g`,
        ];
      });

      return {
        metrics: [
          {
            label: pick(locale, "مستوى الخطورة", "Risk Level"),
            value: risk,
            highlight: true,
          },
          {
            label: pick(locale, "جرعة الثيوبرومين", "Theobromine Dose"),
            value: `${fmt(theoDose, locale, 1)} mg/kg`,
          },
          {
            label: pick(locale, "إجمالي الميثيل زانتين", "Total Methylxanthine"),
            value: `${fmt(totalDose, locale, 1)} mg/kg`,
          },
          {
            label: pick(locale, "كمية الثيوبرومين الكلية", "Total Theobromine"),
            value: `${fmt(theoMg, locale, 1)} mg`,
          },
          {
            label: pick(locale, "كمية الكافيين الكلية", "Total Caffeine"),
            value: `${fmt(caffMg, locale, 1)} mg`,
          },
          {
            label: pick(locale, "الحد المتوسط (20 ملجم/كجم)", "Mild Alert Limit"),
            value: choc.theoPerG < 0.05 ? "> 5 kg" : `${fmt((20 * weightKg) / choc.theoPerG, locale, 0)} g`,
          },
        ],
        breakdown: [
          { label: "Theobromine (mg)", value: Number(theoMg.toFixed(1)), color: "#92400e" },
          { label: "Caffeine (mg)", value: Number(caffMg.toFixed(1)), color: "#f59e0b" },
        ],
        schedule: {
          title: pick(locale, "حدود الجرامات الخطرة حسب وزن كلبك", "Toxicity Thresholds for This Dog's Weight"),
          headers: ["Chocolate Type", "Mild (20 mg/kg)", "Severe (40)", "Critical (60)"],
          rows,
        },
        note: pick(
          locale,
          "هذا التقدير إرشادي فقط؛ تختلف حساسية الكلاب الفردية وقد تحتوي الشوكولاتة على زبيب أو إكسيليتول. استشر الطبيب البيطري فورًا عند أي شك.",
          "Informational estimate only — individual sensitivity varies and chocolates may also contain toxic xylitol, raisins, or macadamia nuts. Call a veterinarian immediately if unsure."
        ),
      };
    },
  },
];
