import { formatLocalizedCurrency } from "@/i18n/translations";
import { fmt, num, pick, safeDiv, type CalculatorDefinition } from "./types";

function formatHoursMins(totalHours: number, locale: string): string {
  const minsTotal = Math.max(0, Math.round(totalHours * 60));
  const h = Math.floor(minsTotal / 60);
  const m = minsTotal % 60;
  if (h === 0) return locale === "ar" ? `${m} دقيقة` : `${m} min`;
  if (m === 0) return locale === "ar" ? `${h} ساعة` : `${h} hr`;
  return locale === "ar" ? `${h} س ${m} د` : `${h}h ${m}m`;
}

export const TRAVEL_TECH_EXTRA_CALCULATORS: CalculatorDefinition[] = [
  {
    slug: "luggage-size-excess-fee",
    category: "travel",
    name: "Luggage Size & Excess Baggage Fee Calculator",
    nameAr: "حاسبة أبعاد الحقائب وتكلفة الوزن الزائد للطيران",
    description:
      "Calculate total linear bag dimensions in cm and inches, check carry-on vs checked airline limits, and estimate excess baggage fees from allowed weight, actual weight, and fee per extra kg.",
    descriptionAr:
      "احسب الحجم الكلي للحقيبة بالسنتيمتر والبوصة وقارنها بمعايير حقيبة اليد (Carry-on) والحقيبة المشحونة، مع حساب إجمالي رسوم الوزن الزائد بناءً على الوزن المسموح والفعلي وسعر الكيلو الإضافي.",
    formula: "Linear Size = L + W + H ; Excess Fee = max(0, Actual - Allowed) × Rate/kg",
    fields: [
      { key: "lgLength", label: "Length (L)", labelAr: "الطول (L)", defaultValue: 55, min: 1, step: "0.5" },
      { key: "lgWidth", label: "Width (W)", labelAr: "العرض (W)", defaultValue: 40, min: 1, step: "0.5" },
      { key: "lgHeight", label: "Height / Depth (H)", labelAr: "الارتفاع / العمق (H)", defaultValue: 23, min: 1, step: "0.5" },
      {
        key: "lgDimUnit",
        label: "Dimension Unit",
        labelAr: "وحدة الأبعاد",
        type: "select",
        defaultValue: "cm",
        options: [
          { value: "cm", label: "Centimeters (cm)", labelAr: "سنتيمتر (cm)" },
          { value: "in", label: "Inches (in)", labelAr: "بوصة (in)" },
        ],
      },
      { key: "lgAllowedKg", label: "Allowed Weight (kg)", labelAr: "الوزن المسموح (كجم)", defaultValue: 23, min: 1, max: 100, step: "0.5" },
      { key: "lgActualKg", label: "Actual Bag Weight (kg)", labelAr: "الوزن الفعلي للحقيبة (كجم)", defaultValue: 26.5, min: 0.5, max: 150, step: "0.5" },
      { key: "lgFeePerKg", label: "Excess Fee per Extra kg", labelAr: "رسوم كل كيلو إضافي", defaultValue: 18, min: 0, step: "1" },
      { key: "lgBags", label: "Number of Bags", labelAr: "عدد الحقائب", defaultValue: 1, min: 1, max: 10, step: "1" },
    ],
    examples: [
      {
        slug: "checked-bag-26-5kg",
        title: "Checked Bag 26.5 kg (3.5 kg Overweight)",
        titleAr: "حقيبة مشحونة 26.5 كجم (زيادة 3.5 كجم)",
        summary: "Checks a 68×45×28 cm suitcase against 23 kg allowance and computes excess fee at 18/kg.",
        summaryAr: "يفحص حقيبة 68×45×28 سم مقابل حد 23 كجم ويحسب رسوم الزيادة بسعر 18/كجم.",
        inputs: {
          lgLength: 68,
          lgWidth: 45,
          lgHeight: 28,
          lgDimUnit: "cm",
          lgAllowedKg: 23,
          lgActualKg: 26.5,
          lgFeePerKg: 18,
          lgBags: 1,
        },
      },
      {
        slug: "carry-on-cabin-55x40x23",
        title: "Standard Carry-On Cabin Check (55×40×23 cm)",
        titleAr: "فحص حقيبة يد قياسية (55×40×23 سم)",
        summary: "Verifies linear dimensions (118 cm / 46.5 in) and 7 kg vs 8.5 kg cabin limit.",
        summaryAr: "يتحقق من مطابقة أبعاد حقيبة اليد للمعايير الدولية وحساب وزنها الفعلي.",
        inputs: {
          lgLength: 55,
          lgWidth: 40,
          lgHeight: 23,
          lgDimUnit: "cm",
          lgAllowedKg: 7,
          lgActualKg: 8.5,
          lgFeePerKg: 15,
          lgBags: 1,
        },
      },
    ],
    compute: (v, locale, _fx, preferredCurrency) => {
      const unit = String(v.lgDimUnit || "cm") === "in" ? "in" : "cm";
      const toCm = unit === "in" ? 2.54 : 1;

      const lCm = Math.max(1, num(v.lgLength, 55)) * toCm;
      const wCm = Math.max(1, num(v.lgWidth, 40)) * toCm;
      const hCm = Math.max(1, num(v.lgHeight, 23)) * toCm;
      const linearCm = lCm + wCm + hCm;
      const linearIn = linearCm / 2.54;
      const volumeLiters = (lCm * wCm * hCm) / 1000;

      const allowedKg = Math.max(1, num(v.lgAllowedKg, 23));
      const actualKg = Math.max(0, num(v.lgActualKg, 26.5));
      const feePerKg = Math.max(0, num(v.lgFeePerKg, 18));
      const bags = Math.max(1, Math.round(num(v.lgBags, 1)));

      const excessPerBag = Math.max(0, actualKg - allowedKg);
      const totalExcessKg = excessPerBag * bags;
      const totalFee = totalExcessKg * feePerKg;

      const sorted = [lCm, wCm, hCm].sort((a, b) => b - a);
      const fitsCarryOn = sorted[0] <= 56 && sorted[1] <= 45 && sorted[2] <= 25 && linearCm <= 118;
      const fitsChecked = linearCm <= 158;

      const classLabel = fitsCarryOn
        ? pick(locale, "حقيبة يد مقبولة (Carry-on)", "Carry-On Eligible")
        : fitsChecked
          ? pick(locale, "حقيبة مشحونة قياسية (Checked)", "Standard Checked Bag")
          : pick(locale, "حجم كبير جداً (Oversized)", "Oversized Baggage");

      const standards = [
        { name: ["حقيبة شخصية (أسفل المقعد)", "Personal Item"], maxLinearCm: 85, typicalKg: 5 },
        { name: ["حقيبة يد اقتصادية (Carry-on)", "Standard Carry-On"], maxLinearCm: 115, typicalKg: 7 },
        { name: ["حقيبة يد مرنة (Cabin+)", "Large Carry-On"], maxLinearCm: 118, typicalKg: 10 },
        { name: ["حقيبة مشحونة (Checked 23kg)", "Standard Checked"], maxLinearCm: 158, typicalKg: 23 },
        { name: ["حقيبة كبيرة (Oversized)", "Oversized Checked"], maxLinearCm: 203, typicalKg: 32 },
      ];

      return {
        metrics: [
          {
            label: pick(locale, "إجمالي رسوم الوزن الزائد", "Total Excess Baggage Fee"),
            value: formatLocalizedCurrency(totalFee, locale, preferredCurrency),
            highlight: true,
          },
          {
            label: pick(locale, "تصنيف الحقيبة وفق الأبعاد", "Airline Size Class"),
            value: classLabel,
          },
          {
            label: pick(locale, "المجموع الخطي (سم / بوصة)", "Linear Size (cm / in)"),
            value: `${fmt(linearCm, locale, 1)} cm / ${fmt(linearIn, locale, 1)} in`,
          },
          {
            label: pick(locale, "الوزن الزائد الإجمالي", "Total Excess Weight"),
            value: `${fmt(totalExcessKg, locale, 1)} kg`,
          },
          {
            label: pick(locale, "السعة الداخلية التقريبية", "Est. Internal Volume"),
            value: `${fmt(volumeLiters, locale, 1)} L`,
          },
          {
            label: pick(locale, "الأبعاد بالبوصة", "Dimensions (in)"),
            value: `${fmt(lCm / 2.54, locale, 1)} × ${fmt(wCm / 2.54, locale, 1)} × ${fmt(hCm / 2.54, locale, 1)} in`,
          },
        ],
        breakdown: [
          { label: "Allowed Weight", value: Number((Math.min(actualKg, allowedKg) * bags).toFixed(1)), color: "#10b981" },
          { label: "Excess Weight", value: Number(totalExcessKg.toFixed(1)), color: "#ef4444" },
        ],
        schedule: {
          headers: ["Bag Category", "Max Linear (cm)", "Max Linear (in)", "Fit Status"],
          rows: standards.map((st) => {
            const fits = linearCm <= st.maxLinearCm;
            return [
              pick(locale, st.name[0], st.name[1]),
              `${st.maxLinearCm} cm`,
              `${fmt(st.maxLinearCm / 2.54, locale, 1)} in`,
              fits ? pick(locale, "مطابقة", "Fits") : pick(locale, "تجاوز الحد", "Exceeds"),
            ];
          }),
        },
      };
    },
  },
  {
    slug: "battery-charging-time",
    category: "tech",
    name: "Battery & Power Bank Charging Time Calculator",
    nameAr: "حاسبة وقت شحن البطاريات والباور بانك",
    description:
      "Calculate exact charging time in hours and minutes for phones, laptops, or power banks from capacity (mAh or Wh), current charge %, charger wattage (W), and charging efficiency.",
    descriptionAr:
      "احسب الوقت الدقيق لشحن أي بطارية أو باور بانك أو هاتف (بالساعات والدقائق) بناءً على سعة البطارية (mAh أو Wh) ونسبة الشحن الحالية وقدرة الشاحن (Watt) مع احتساب كفاءة الشحن وفقد الطاقة.",
    formula: "Time (h) = (Wh_needed) ÷ (Charger W × Efficiency%)",
    fields: [
      { key: "btCapacityVal", label: "Battery Capacity", labelAr: "سعة البطارية", defaultValue: 20000, min: 1, step: "100" },
      {
        key: "btCapacityUnit",
        label: "Capacity Unit",
        labelAr: "وحدة السعة",
        type: "select",
        defaultValue: "mah",
        options: [
          { value: "mah", label: "Milliamp-hours (mAh)", labelAr: "مللي أمبير ساعة (mAh)" },
          { value: "wh", label: "Watt-hours (Wh)", labelAr: "واط ساعة (Wh)" },
        ],
      },
      { key: "btVoltage", label: "Battery Voltage (V)", labelAr: "جهد البطارية الاسمي (V)", defaultValue: 3.7, min: 1, max: 100, step: "0.1" },
      { key: "btCurrentPct", label: "Current Charge (%)", labelAr: "نسبة الشحن الحالية (%)", defaultValue: 15, min: 0, max: 99, step: "1" },
      { key: "btTargetPct", label: "Target Charge (%)", labelAr: "نسبة الشحن المستهدفة (%)", defaultValue: 100, min: 1, max: 100, step: "1" },
      { key: "btChargerWatts", label: "Charger Output (Watts)", labelAr: "قدرة الشاحن (واط)", defaultValue: 30, min: 1, max: 300, step: "1" },
      { key: "btEfficiencyPct", label: "Charging Efficiency (%)", labelAr: "كفاءة الشحن الفعلية (%)", defaultValue: 80, min: 40, max: 99, step: "1" },
    ],
    examples: [
      {
        slug: "powerbank-20000mah-30w",
        title: "20,000 mAh Power Bank on 30W PD",
        titleAr: "باور بانك 20,000 mAh بشاحن 30 واط",
        summary: "Charges a 74 Wh power bank from 15% to 100% at 80% real-world efficiency.",
        summaryAr: "يحسب زمن شحن باور بانك 20,000 mAh من 15% إلى 100% بكفاءة فعلية 80%.",
        inputs: {
          btCapacityVal: 20000,
          btCapacityUnit: "mah",
          btVoltage: 3.7,
          btCurrentPct: 15,
          btTargetPct: 100,
          btChargerWatts: 30,
          btEfficiencyPct: 80,
        },
      },
      {
        slug: "phone-5000mah-20w",
        title: "5,000 mAh Smartphone on 20W Fast Charger",
        titleAr: "هاتف 5,000 mAh بشاحن سريع 20 واط",
        summary: "Estimates minutes from 10% to 90% including heat conversion losses.",
        summaryAr: "يقدّر وقت شحن الهاتف من 10% إلى 90% مع احتساب الفقد الحراري.",
        inputs: {
          btCapacityVal: 5000,
          btCapacityUnit: "mah",
          btVoltage: 3.85,
          btCurrentPct: 10,
          btTargetPct: 90,
          btChargerWatts: 20,
          btEfficiencyPct: 78,
        },
      },
    ],
    compute: (v, locale) => {
      const capVal = Math.max(1, num(v.btCapacityVal, 20000));
      const unit = String(v.btCapacityUnit || "mah") === "wh" ? "wh" : "mah";
      const voltage = Math.max(1, num(v.btVoltage, 3.7));
      const currentPct = Math.min(99, Math.max(0, num(v.btCurrentPct, 15)));
      const targetPct = Math.min(100, Math.max(currentPct + 1, num(v.btTargetPct, 100)));
      const chargerW = Math.max(1, num(v.btChargerWatts, 30));
      const eff = Math.min(0.99, Math.max(0.4, num(v.btEfficiencyPct, 80) / 100));

      const totalWh = unit === "wh" ? capVal : (capVal * voltage) / 1000;
      const chargeFraction = (targetPct - currentPct) / 100;
      const storedWhNeeded = totalWh * chargeFraction;
      const wallEnergyWh = safeDiv(storedWhNeeded, eff, 0);
      const lossWh = Math.max(0, wallEnergyWh - storedWhNeeded);

      const effectivePowerW = chargerW * eff;
      const chargeHours = safeDiv(storedWhNeeded, effectivePowerW, 0);
      const totalMinutes = chargeHours * 60;
      const equivalentMah = unit === "mah" ? capVal : safeDiv(totalWh * 1000, voltage, 0);

      const chargerTiers = [5, 10, 18, 20, 30, 45, 65, 100];

      return {
        metrics: [
          {
            label: pick(locale, "وقت الشحن المقدر", "Estimated Charging Time"),
            value: formatHoursMins(chargeHours, locale),
            highlight: true,
          },
          {
            label: pick(locale, "إجمالي الدقائق", "Total Minutes"),
            value: `${fmt(totalMinutes, locale, 0)} ${pick(locale, "دقيقة", "min")}`,
          },
          {
            label: pick(locale, "الطاقة المطلوبة للبطارية (Wh)", "Energy Needed (Wh)"),
            value: `${fmt(storedWhNeeded, locale, 2)} Wh`,
          },
          {
            label: pick(locale, "إجمالي السحب من الكهرباء (Wh)", "Total Input Energy (Wh)"),
            value: `${fmt(wallEnergyWh, locale, 2)} Wh`,
          },
          {
            label: pick(locale, "الفقد الحراري للطاقة", "Heat / Conversion Loss"),
            value: `${fmt(lossWh, locale, 2)} Wh`,
          },
          {
            label: pick(locale, "السعة الكلية (Wh / mAh)", "Total Capacity"),
            value: `${fmt(totalWh, locale, 1)} Wh (${fmt(equivalentMah, locale, 0)} mAh)`,
          },
        ],
        breakdown: [
          { label: "Stored Energy", value: Number(storedWhNeeded.toFixed(2)), color: "#10b981" },
          { label: "Heat Loss", value: Number(lossWh.toFixed(2)), color: "#f59e0b" },
        ],
        schedule: {
          headers: ["Charger Power", "Effective Watts", "Charge Time", "Minutes"],
          rows: chargerTiers.map((w) => {
            const effW = w * eff;
            const hrs = safeDiv(storedWhNeeded, effW, 0);
            return [`${w} W`, `${fmt(effW, locale, 1)} W`, formatHoursMins(hrs, locale), fmt(hrs * 60, locale, 0)];
          }),
        },
      };
    },
  },
];
