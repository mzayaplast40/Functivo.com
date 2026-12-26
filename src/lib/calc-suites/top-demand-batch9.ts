import { cur, fmt, num, pick, type CalculatorDefinition } from "./types";

const PHI = (1 + Math.sqrt(5)) / 2; // 1.618033988749895

function fmtHour24(h: number): string {
  const norm = ((Math.round(h) % 24) + 24) % 24;
  return `${String(norm).padStart(2, "0")}:00`;
}

export const TOP_DEMAND_BATCH9_CALCULATORS: CalculatorDefinition[] = [
  /* ------------------------------------------------------------------------ */
  /* 1. Pizza Size & Price-per-Area Value Calculator (practical)              */
  /* ------------------------------------------------------------------------ */
  {
    slug: "pizza-value-calculator",
    category: "practical",
    name: "Pizza Size & Price-per-Area Value Calculator",
    nameAr: "حاسبة مقارنة حجم البيتزا والسعر لكل سم²",
    description:
      "Compare two pizza deals by diameter, quantity, and price using true circle area (πr²) to discover the winner, cost per 100 cm², extra area gained, and percentage savings.",
    descriptionAr:
      "قارن بين عرضَي بيتزا حسب القطر والعدد والسعر باستخدام المساحة الحقيقية (πr²) لمعرفة الخيار الأفضل وتكلفة كل 100 سم² ونسبة التوفير الفعلية.",
    formula: "Area = Qty × π × (Diameter ÷ 2)²;   Value = Price ÷ Area",
    fields: [
      { key: "pzDiaA", label: "Option A — Diameter (cm)", labelAr: "الخيار A — قطر البيتزا (سم)", defaultValue: 30, min: 10, max: 100, step: "1" },
      { key: "pzQtyA", label: "Option A — Quantity", labelAr: "الخيار A — العدد", defaultValue: 2, min: 1, max: 50, step: "1" },
      { key: "pzPriceA", label: "Option A — Price Each", labelAr: "الخيار A — سعر الواحدة", defaultValue: 12, min: 0.5, max: 500, step: "0.5" },
      { key: "pzDiaB", label: "Option B — Diameter (cm)", labelAr: "الخيار B — قطر البيتزا (سم)", defaultValue: 45, min: 10, max: 100, step: "1" },
      { key: "pzQtyB", label: "Option B — Quantity", labelAr: "الخيار B — العدد", defaultValue: 1, min: 1, max: 50, step: "1" },
      { key: "pzPriceB", label: "Option B — Price Each", labelAr: "الخيار B — سعر الواحدة", defaultValue: 22, min: 0.5, max: 500, step: "0.5" },
    ],
    examples: [
      {
        slug: "two-12in-vs-one-18in",
        title: "2 × 30 cm ($12 each) vs 1 × 45 cm ($22)",
        titleAr: "2 بيتزا × 30 سم ($12) مقابل 1 بيتزا × 45 سم ($22)",
        summary: "One 45 cm pizza gives 1,590 cm² vs 1,414 cm² for two 30 cm pies — 12.5% more pizza and 18.5% cheaper per cm².",
        summaryAr: "البيتزا الكبيرة 45 سم تعطي مساحة أكبر بـ 12.5% وسعر أقل بنسبة 18.5% لكل سم².",
        inputs: { pzDiaA: 30, pzQtyA: 2, pzPriceA: 12, pzDiaB: 45, pzQtyB: 1, pzPriceB: 22 },
      },
      {
        slug: "medium-vs-large-family",
        title: "2 × 25 cm ($10 each) vs 1 × 40 cm ($19)",
        titleAr: "2 وسط 25 سم ($10) مقابل 1 عائلية 40 سم ($19)",
        summary: "Shows the giant 40 cm pizza delivers 28% more food while costing less overall.",
        summaryAr: "توضح أن العائلية 40 سم تمنح 28% كمية أكبر بسعر إجمالي أقل.",
        inputs: { pzDiaA: 25, pzQtyA: 2, pzPriceA: 10, pzDiaB: 40, pzQtyB: 1, pzPriceB: 19 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const dA = Math.max(10, num(v.pzDiaA, 30));
      const qA = Math.max(1, Math.round(num(v.pzQtyA, 2)));
      const pA = Math.max(0.5, num(v.pzPriceA, 12));
      const dB = Math.max(10, num(v.pzDiaB, 45));
      const qB = Math.max(1, Math.round(num(v.pzQtyB, 1)));
      const pB = Math.max(0.5, num(v.pzPriceB, 22));

      const areaA = qA * Math.PI * Math.pow(dA / 2, 2);
      const areaB = qB * Math.PI * Math.pow(dB / 2, 2);
      const totalCostA = qA * pA;
      const totalCostB = qB * pB;
      const cost100A = (totalCostA / areaA) * 100;
      const cost100B = (totalCostB / areaB) * 100;

      const bWins = cost100B <= cost100A;
      const savingsPct = bWins
        ? ((cost100A - cost100B) / cost100A) * 100
        : ((cost100B - cost100A) / cost100B) * 100;
      const equivAtoB = areaB / (Math.PI * Math.pow(dA / 2, 2));
      const extraPct = bWins ? ((areaB - areaA) / areaA) * 100 : ((areaA - areaB) / areaB) * 100;

      const rows = [
        [
          pick(locale, "الخيار A", "Option A"),
          `${fmt(areaA, locale, 0)} cm²`,
          cur(totalCostA, locale, pref),
          `${cur(cost100A, locale, pref)} / 100 cm²`,
        ],
        [
          pick(locale, "الخيار B", "Option B"),
          `${fmt(areaB, locale, 0)} cm²`,
          cur(totalCostB, locale, pref),
          `${cur(cost100B, locale, pref)} / 100 cm²`,
        ],
      ];

      return {
        metrics: [
          {
            label: pick(locale, "العرض الأفضل قيمةً", "Best Value Winner"),
            value: bWins
              ? pick(locale, `الخيار B (أوفر بـ ${fmt(savingsPct, locale, 1)}%)`, `Option B (${fmt(savingsPct, locale, 1)}% cheaper)`)
              : pick(locale, `الخيار A (أوفر بـ ${fmt(savingsPct, locale, 1)}%)`, `Option A (${fmt(savingsPct, locale, 1)}% cheaper)`),
            highlight: true,
          },
          {
            label: pick(locale, "تكلفة 100 سم² (A مقابل B)", "Cost / 100 cm² (A vs B)"),
            value: `${cur(cost100A, locale, pref)} vs ${cur(cost100B, locale, pref)}`,
          },
          {
            label: pick(locale, "إجمالي المساحة (الخيار A)", "Option A Total Area"),
            value: `${fmt(areaA, locale, 0)} cm²`,
          },
          {
            label: pick(locale, "إجمالي المساحة (الخيار B)", "Option B Total Area"),
            value: `${fmt(areaB, locale, 0)} cm²`,
          },
          {
            label: pick(locale, "المكافئ العددي", "Size Equivalent"),
            value: `${fmt(equivAtoB, locale, 2)} × A = B`,
          },
          {
            label: pick(locale, "فرق المساحة", "Area Advantage"),
            value: `${extraPct >= 0 ? "+" : ""}${fmt(extraPct, locale, 1)}%`,
          },
        ],
        breakdown: [
          { label: "Option A Area (cm²)", value: Number(areaA.toFixed(0)), color: "#f97316" },
          { label: "Option B Area (cm²)", value: Number(areaB.toFixed(0)), color: "#10b981" },
        ],
        schedule: {
          headers: ["Deal Option", "Total Area", "Total Price", "Unit Value"],
          rows,
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 2. WHO Waist-to-Hip Ratio (WHR) & Health Risk Calculator (health)        */
  /* ------------------------------------------------------------------------ */
  {
    slug: "waist-to-hip-ratio",
    category: "health",
    name: "Waist-to-Hip Ratio (WHR) & WHO Risk Calculator",
    nameAr: "حاسبة نسبة الخصر إلى الورك (WHR) وتقييم المخاطر WHO",
    description:
      "Calculate Waist-to-Hip Ratio (WHR) and Waist-to-Height Ratio (WHtR), classify cardiometabolic risk using World Health Organization cutoffs, and find your target waist measurement.",
    descriptionAr:
      "احسب نسبة محيط الخصر إلى الورك (WHR) والخصر إلى الطول (WHtR) وصنّف مستوى الخطر الأيضي وفق معايير منظمة الصحة العالمية (WHO) مع تحديد الخصر المستهدف.",
    formula: "WHR = Waist Circumference ÷ Hip Circumference",
    fields: [
      {
        key: "whrSex",
        label: "Biological Sex (WHO Cutoffs)",
        labelAr: "الجنس البيولوجي (معايير WHO)",
        type: "select",
        defaultValue: "male",
        options: [
          { value: "male", label: "Male (Low < 0.90)", labelAr: "ذكر (منخفض أقل من 0.90)" },
          { value: "female", label: "Female (Low < 0.80)", labelAr: "أنثى (منخفض أقل من 0.80)" },
        ],
      },
      { key: "whrWaistCm", label: "Waist Circumference (cm)", labelAr: "محيط الخصر (سم)", defaultValue: 84, min: 40, max: 200, step: "0.5" },
      { key: "whrHipCm", label: "Hip Circumference (cm)", labelAr: "محيط الورك (سم)", defaultValue: 98, min: 50, max: 220, step: "0.5" },
      { key: "whrHeightCm", label: "Height (cm)", labelAr: "الطول (سم)", defaultValue: 175, min: 100, max: 240, step: "1" },
    ],
    examples: [
      {
        slug: "male-low-risk-84-98",
        title: "Adult Male — 84 cm Waist / 98 cm Hip (175 cm)",
        titleAr: "رجل بالغ — خصر 84 سم / ورك 98 سم (طول 175 سم)",
        summary: "WHR = 0.86 (WHO Low Risk) with a healthy 0.48 Waist-to-Height Ratio.",
        summaryAr: "النسبة 0.86 (خطر منخفض حسب WHO) ونسبة خصر للطول صحية 0.48.",
        inputs: { whrSex: "male", whrWaistCm: 84, whrHipCm: 98, whrHeightCm: 175 },
      },
      {
        slug: "female-moderate-82-98",
        title: "Adult Female — 82 cm Waist / 98 cm Hip (164 cm)",
        titleAr: "امرأة بالغة — خصر 82 سم / ورك 98 سم (طول 164 سم)",
        summary: "WHR = 0.84 falls in the WHO Moderate Risk band; reducing waist by ~4 cm restores Low Risk.",
        summaryAr: "النسبة 0.84 ضمن الخطر المتوسط؛ خفض الخصر نحو 4 سم يعيدها للنطاق المنخفض.",
        inputs: { whrSex: "female", whrWaistCm: 82, whrHipCm: 98, whrHeightCm: 164 },
      },
    ],
    compute: (v, locale) => {
      const sex = String(v.whrSex || "male");
      const waist = Math.max(40, num(v.whrWaistCm, 84));
      const hip = Math.max(50, num(v.whrHipCm, 98));
      const height = Math.max(100, num(v.whrHeightCm, 175));

      const whr = waist / hip;
      const whtr = waist / height;
      const lowLimit = sex === "female" ? 0.8 : 0.9;
      const modLimit = sex === "female" ? 0.84 : 0.99;
      const targetWaist = hip * (lowLimit - 0.02);
      const excessWaist = Math.max(0, waist - hip * lowLimit);

      const riskBand =
        whr < lowLimit
          ? pick(locale, "منخفض (صحي) ✓", "Low Risk (Healthy) ✓")
          : whr <= modLimit
          ? pick(locale, "متوسط — انتبه للدهون الحشوية", "Moderate Risk")
          : pick(locale, "مرتفع — يُنصح بالمتابعة الطبية", "High Risk ⚠");

      const shape =
        whr < lowLimit - 0.03
          ? pick(locale, "كمثري (توزع طرفي)", "Pear Shape")
          : whr <= lowLimit + 0.05
          ? pick(locale, "متوازن / متوسط", "Balanced / Avocado")
          : pick(locale, "تفاحي (توزع مركزي)", "Apple Shape");

      const whtrHealthy = whtr < 0.5;
      const riskTone: "safe" | "warn" | "danger" =
        whr < lowLimit ? "safe" : whr <= modLimit ? "warn" : "danger";
      const gaugeMin = sex === "female" ? 0.65 : 0.72;
      const gaugeMax = sex === "female" ? 1.0 : 1.15;
      const whtrStatus =
        whtr < 0.4
          ? pick(locale, "نحيف جداً", "Very Slim")
          : whtr < 0.5
          ? pick(locale, "صحي", "Healthy")
          : whtr < 0.6
          ? pick(locale, "مرتفع — انتبه", "Elevated")
          : pick(locale, "خطر عالٍ", "High Risk");

      const rows = [
        [pick(locale, "خطر منخفض", "Low Risk"), "< 0.90", "< 0.80", whr < lowLimit ? "✓" : "—"],
        [pick(locale, "خطر متوسط", "Moderate Risk"), "0.90 – 0.99", "0.80 – 0.84", whr >= lowLimit && whr <= modLimit ? "✓" : "—"],
        [pick(locale, "خطر مرتفع", "High Risk"), "≥ 1.00", "≥ 0.85", whr > modLimit ? "✓" : "—"],
        [pick(locale, "الخصر إلى الطول (WHtR)", "WHtR Screening"), "< 0.50", "< 0.50", whtrHealthy ? "✓" : "⚠"],
      ];

      return {
        metrics: [
          {
            label: pick(locale, "نسبة الخصر إلى الورك (WHR)", "Waist-to-Hip Ratio (WHR)"),
            value: fmt(whr, locale, 2),
            highlight: true,
          },
          {
            label: pick(locale, "تصنيف منظمة الصحة العالمية", "WHO Risk Category"),
            value: riskBand,
          },
          {
            label: pick(locale, "نسبة الخصر إلى الطول (WHtR)", "Waist-to-Height Ratio"),
            value: `${fmt(whtr, locale, 2)} (${whtrStatus})`,
          },
          {
            label: pick(locale, "شكل توزيع الدهون", "Body Fat Distribution"),
            value: shape,
          },
          {
            label: pick(locale, "الخصر المستهدف لنطاق الأمان", "Target Healthy Waist"),
            value: `≤ ${fmt(targetWaist, locale, 1)} cm`,
          },
          {
            label: pick(locale, "الفرق عن الحد الآمن", "Waist Reduction to Low Risk"),
            value: excessWaist > 0 ? `−${fmt(excessWaist, locale, 1)} cm` : pick(locale, "ضمن الحد الآمن", "Within Goal"),
          },
        ],
        breakdown: [
          { label: "Waist Measurement (cm)", value: Number(waist.toFixed(1)), color: "#f43f5e" },
          { label: "Hip Surplus Above Waist", value: Number(Math.max(0, hip - waist).toFixed(1)), color: "#0ea5e9" },
        ],
        gauge: {
          value: Number(whr.toFixed(2)),
          min: gaugeMin,
          max: gaugeMax,
          unit: "WHR",
          statusLabel: riskBand,
          statusTone: riskTone,
          zones: [
            { label: pick(locale, "منخفض", "Low"), end: lowLimit, tone: "safe" },
            { label: pick(locale, "متوسط", "Moderate"), end: modLimit, tone: "warn" },
            { label: pick(locale, "مرتفع", "High"), end: gaugeMax, tone: "danger" },
          ],
        },
        schedule: {
          headers: ["WHO Risk Level", "Male WHR", "Female WHR", "Your Status"],
          rows,
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 3. Jet Lag Recovery & Circadian Shift Planner (travel)                   */
  /* ------------------------------------------------------------------------ */
  {
    slug: "jet-lag-recovery",
    category: "travel",
    name: "Jet Lag Recovery & Circadian Shift Planner",
    nameAr: "حاسبة التعافي من إرهاق السفر وضبط الساعة البيولوجية",
    description:
      "Calculate recovery duration for eastbound vs. westbound flights across time zones and generate a practical day-by-day sleep and bright-light adaptation schedule.",
    descriptionAr:
      "احسب مدة التعافي من فرق التوقيت بعد السفر (شرقًا أو غربًا) مع جدول عملي يوم بيوم لضبط وقت النوم والتعرض للضوء لتسريع التكيّف.",
    formula: "Recovery Days ≈ ⌈ΔHours ÷ Rate⌉  (East: 1.0 h/d, West: 1.5 h/d)",
    fields: [
      { key: "jlHoursDiff", label: "Time Zone Difference (hours)", labelAr: "فرق التوقيت (ساعات)", defaultValue: 6, min: 1, max: 12, step: "0.5" },
      {
        key: "jlDirection",
        label: "Flight Direction",
        labelAr: "اتجاه الرحلة",
        type: "select",
        defaultValue: "east",
        options: [
          { value: "east", label: "Eastbound (harder — advance clock)", labelAr: "نحو الشرق (أصعب — تقديم النوم)" },
          { value: "west", label: "Westbound (easier — delay clock)", labelAr: "نحو الغرب (أسهل — تأخير النوم)" },
        ],
      },
      { key: "jlHomeBedHour", label: "Usual Home Bedtime (0–23h)", labelAr: "وقت النوم المعتاد (0–23)", defaultValue: 23, min: 0, max: 23, step: "1" },
      { key: "jlHomeWakeHour", label: "Usual Home Wake Time (0–23h)", labelAr: "وقت الاستيقاظ المعتاد (0–23)", defaultValue: 7, min: 0, max: 23, step: "1" },
    ],
    examples: [
      {
        slug: "ny-to-london-east-6h",
        title: "Eastbound Flight (+6 Time Zones)",
        titleAr: "سفر نحو الشرق (+6 ساعات فرق توقيت)",
        summary: "Requires roughly 6 days to fully advance circadian sleep-wake rhythms.",
        summaryAr: "تحتاج قرابة 6 أيام لتقديم الساعة البيولوجية والتكيّف الكامل.",
        inputs: { jlHoursDiff: 6, jlDirection: "east", jlHomeBedHour: 23, jlHomeWakeHour: 7 },
      },
      {
        slug: "dubai-to-london-west-4h",
        title: "Westbound Flight (−4 Time Zones)",
        titleAr: "سفر نحو الغرب (−4 ساعات فرق توقيت)",
        summary: "Westward delay adapts faster — roughly 3 days with evening sunlight exposure.",
        summaryAr: "التكيّف نحو الغرب أسرع ويستغرق نحو 3 أيام مع التعرض لضوء المساء.",
        inputs: { jlHoursDiff: 4, jlDirection: "west", jlHomeBedHour: 23, jlHomeWakeHour: 7 },
      },
    ],
    compute: (v, locale) => {
      const diff = Math.min(12, Math.max(1, num(v.jlHoursDiff, 6)));
      const dir = String(v.jlDirection || "east");
      const isEast = dir === "east";
      const homeBed = Math.min(23, Math.max(0, Math.round(num(v.jlHomeBedHour, 23))));
      const homeWake = Math.min(23, Math.max(0, Math.round(num(v.jlHomeWakeHour, 7))));

      const shiftRate = isEast ? 1.0 : 1.5;
      const recoveryDays = Math.max(1, Math.ceil(diff / shiftRate));
      const sign = isEast ? 1 : -1;

      const lightAdvice = isEast
        ? pick(locale, "ضوء صباحي ساطع (تجنب ضوء الليل)", "Morning bright light; dim evenings")
        : pick(locale, "ضوء عصري ومسائي (تأخير النوم)", "Late-afternoon / evening light");

      const rows: string[][] = [];
      for (let d = 1; d <= Math.min(recoveryDays, 12); d++) {
        const shifted = Math.min(diff, d * shiftRate);
        const remaining = Math.max(0, diff - shifted);
        const bodyBedLocal = homeBed + sign * remaining;
        const bodyWakeLocal = homeWake + sign * remaining;
        rows.push([
          `${pick(locale, "يوم", "Day")} ${d}`,
          fmtHour24(bodyBedLocal),
          fmtHour24(bodyWakeLocal),
          `${fmt(remaining, locale, 1)} h`,
        ]);
      }

      const preAdaptDays = Math.min(3, Math.ceil(diff / 3));

      return {
        metrics: [
          {
            label: pick(locale, "مدة التعافي المقدّرة", "Est. Full Recovery Time"),
            value: `${recoveryDays} ${pick(locale, "أيام", "days")}`,
            highlight: true,
          },
          {
            label: pick(locale, "سرعة تكيّف الساعة البيولوجية", "Daily Adaptation Rate"),
            value: `${fmt(shiftRate, locale, 1)} h / ${pick(locale, "يوم", "day")}`,
          },
          {
            label: pick(locale, "إستراتيجية الضوء المثلى", "Optimal Light Window"),
            value: lightAdvice,
          },
          {
            label: pick(locale, "فرق التوقيت الإجمالي", "Total Clock Shift"),
            value: `${isEast ? "+" : "−"}${fmt(diff, locale, 1)} h`,
          },
          {
            label: pick(locale, "أيام التحضير قبل السفر", "Suggested Pre-Trip Prep"),
            value: `${preAdaptDays} ${pick(locale, "أيام", "days")}`,
          },
          {
            label: pick(locale, "إحساس الساعة عند الوصول", "Initial Body-Clock Shift"),
            value: isEast
              ? pick(locale, "الساعة تبدو مبكرة (صعوبة نوم)", "Local night feels too early")
              : pick(locale, "الساعة تبدو متأخرة (نعاس مبكر)", "Local evening feels too late"),
          },
        ],
        breakdown: [
          { label: "Total Shift (hours)", value: Number(diff.toFixed(1)), color: "#0284c7" },
          { label: "Recovery Days Required", value: recoveryDays, color: "#f59e0b" },
        ],
        schedule: {
          headers: ["Recovery Day", "Target Bedtime", "Target Wake", "Remaining Shift"],
          rows,
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 4. Golden Ratio (φ = 1.618) Calculator & Proportion Splitter (education) */
  /* ------------------------------------------------------------------------ */
  {
    slug: "golden-ratio-phi",
    category: "education",
    name: "Golden Ratio (φ = 1.618) Calculator & Proportion Splitter",
    nameAr: "حاسبة النسبة الذهبية (φ = 1.618) وتقسيم الأبعاد",
    description:
      "Divide any total length, width, font size, or design frame using the exact Golden Ratio φ = (1 + √5) ÷ 2 ≈ 1.618, generating both Major/Minor segments and a modular scale table.",
    descriptionAr:
      "قسّم أي طول أو عرض أو حجم خط أو تصميم بدقة وفق النسبة الذهبية φ = 1.618 للحصول على القسم الأكبر والأصغر مع جدول تدرّج متكامل للتصميم والعمارة.",
    formula: "φ = (1 + √5) ÷ 2 ≈ 1.618;   (A + B) ÷ A = A ÷ B = φ",
    fields: [
      {
        key: "grMode",
        label: "Known Dimension Input",
        labelAr: "البُعد المعروف",
        type: "select",
        defaultValue: "total",
        options: [
          { value: "total", label: "Total Length (A + B)", labelAr: "الطول الكلي (A + B)" },
          { value: "major", label: "Longer Section (A)", labelAr: "القسم الأكبر (A)" },
          { value: "minor", label: "Shorter Section (B)", labelAr: "القسم الأصغر (B)" },
        ],
      },
      { key: "grLength", label: "Dimension Value (px, cm, mm, in)", labelAr: "قيمة البُعد (بكسل أو سم أو مم)", defaultValue: 1000, min: 1, max: 1_000_000, step: "1" },
    ],
    examples: [
      {
        slug: "layout-1000px-total",
        title: "1,000 px Layout Split (618 px / 382 px)",
        titleAr: "تقسيم تصميم 1,000 بكسل (618 / 382)",
        summary: "Classic web layout split producing 618.03 px main content and 381.97 px sidebar.",
        summaryAr: "تقسيم مثالي للمواقع يمنح المحتوى الرئيسي 618.03 بكسل والقائمة الجانبية 381.97 بكسل.",
        inputs: { grMode: "total", grLength: 1000 },
      },
      {
        slug: "type-scale-16px-minor",
        title: "16 px Body Text → Golden Typography Scale",
        titleAr: "تدرج خطوط انطلاقًا من نص 16 بكسل",
        summary: "Expands 16 px minor base into 25.89 px subhead, 41.89 px heading, and 67.77 px display title.",
        summaryAr: "يولّد سلم خطوط متناسقًا: 16 ← 25.89 ← 41.89 ← 67.77 بكسل.",
        inputs: { grMode: "minor", grLength: 16 },
      },
    ],
    compute: (v, locale) => {
      const mode = String(v.grMode || "total");
      const val = Math.max(0.01, num(v.grLength, 1000));

      let a = 0;
      let b = 0;
      let total = 0;
      if (mode === "major") {
        a = val;
        b = val / PHI;
        total = a + b;
      } else if (mode === "minor") {
        b = val;
        a = val * PHI;
        total = a + b;
      } else {
        total = val;
        a = total / PHI;
        b = total - a;
      }

      const steps = [-2, -1, 0, 1, 2, 3];
      const rows = steps.map((p) => {
        const scaled = b * Math.pow(PHI, p + 1); // p=0 => a
        return [
          `φ^${p >= 0 ? "+" : ""}${p}`,
          `${fmt(Math.pow(PHI, p), locale, 3)}×`,
          `${fmt(scaled, locale, 2)}`,
          p === 0 ? pick(locale, "القسم الأكبر (A)", "Major (A)") : p === -1 ? pick(locale, "القسم الأصغر (B)", "Minor (B)") : "—",
        ];
      });

      return {
        metrics: [
          {
            label: pick(locale, "القسم الأكبر (A)", "Major Section (A)"),
            value: fmt(a, locale, 2),
            highlight: true,
          },
          {
            label: pick(locale, "القسم الأصغر (B)", "Minor Section (B)"),
            value: fmt(b, locale, 2),
          },
          {
            label: pick(locale, "المجموع الكلي (A + B)", "Total Length (A + B)"),
            value: fmt(total, locale, 2),
          },
          {
            label: pick(locale, "نسبة القسم الأكبر (%)", "Major Share (%)"),
            value: `${fmt((a / total) * 100, locale, 2)}%`,
          },
          {
            label: pick(locale, "نسبة القسم الأصغر (%)", "Minor Share (%)"),
            value: `${fmt((b / total) * 100, locale, 2)}%`,
          },
          {
            label: pick(locale, "الثابت الذهبي φ", "Golden Constant φ"),
            value: fmt(PHI, locale, 6),
          },
        ],
        breakdown: [
          { label: "Major Section A (61.8%)", value: Number(a.toFixed(2)), color: "#eab308" },
          { label: "Minor Section B (38.2%)", value: Number(b.toFixed(2)), color: "#4f46e5" },
        ],
        schedule: {
          headers: ["Scale Power", "Multiplier", "Value", "Role"],
          rows,
        },
      };
    },
  },
];
