import { cur, fmt, num, pick, type CalculatorDefinition } from "./types";

/* -------------------------------------------------------------------------- */
/*  Data: Shipping Container Practical Dimensions (ISO 668)                   */
/* -------------------------------------------------------------------------- */

const CONTAINERS = [
  { label: "20ft GP", maxCbm: 33.2, usablePct: 0.85, maxPayloadKg: 21700 },
  { label: "40ft GP", maxCbm: 67.7, usablePct: 0.85, maxPayloadKg: 26680 },
  { label: "40ft High Cube", maxCbm: 76.3, usablePct: 0.85, maxPayloadKg: 26460 },
];

/* -------------------------------------------------------------------------- */
/*  Data: EN 12464-1 / IES Recommended Indoor Lux Levels                      */
/* -------------------------------------------------------------------------- */

const ROOM_LUX: Record<string, { lux: number; en: string; ar: string }> = {
  bedroom: { lux: 150, en: "Bedroom / Lounge", ar: "غرفة نوم / استراحة" },
  living: { lux: 200, en: "Living Room", ar: "غرفة معيشة" },
  warehouse: { lux: 250, en: "Warehouse / Hallway", ar: "مستودع / ممر" },
  kitchen: { lux: 350, en: "Kitchen / Dining", ar: "مطبخ / غرفة طعام" },
  office: { lux: 500, en: "Office / Study", ar: "مكتب / دراسة" },
  workshop: { lux: 750, en: "Workshop / Precision", ar: "ورشة / أعمال دقيقة" },
};

/* -------------------------------------------------------------------------- */
/*  Data: Common Ideal Gases for Molar Mass Comparison                        */
/* -------------------------------------------------------------------------- */

const COMMON_GASES = [
  { name: "Helium (He)", mw: 4.0026 },
  { name: "Nitrogen (N₂)", mw: 28.014 },
  { name: "Dry Air (avg)", mw: 28.97 },
  { name: "Oxygen (O₂)", mw: 31.999 },
  { name: "Carbon Dioxide (CO₂)", mw: 44.01 },
];

/* -------------------------------------------------------------------------- */
/*  Helpers: ISO 8653 International Ring Size Mapping                         */
/* -------------------------------------------------------------------------- */

const UK_SIZES = [
  "A", "A½", "B", "B½", "C", "C½", "D", "D½", "E", "E½",
  "F", "F½", "G", "G½", "H", "H½", "I", "I½", "J", "J½",
  "K", "K½", "L", "L½", "M", "M½", "N", "N½", "O", "O½",
  "P", "P½", "Q", "Q½", "R", "R½", "S", "S½", "T", "T½",
  "U", "U½", "V", "V½", "W", "W½", "X", "X½", "Y", "Y½",
  "Z", "Z½",
];

function usToUkLabel(us: number): string {
  // Approximate standard conversion: US 1 ≈ UK B (index 2), step 0.25 US ≈ half-size UK
  const idx = Math.round((us - 1) * 4 + 2);
  if (idx < 0) return "A";
  if (idx >= UK_SIZES.length) return "Z+";
  return UK_SIZES[idx];
}

function diameterToAllSizes(diaMm: number) {
  const circMm = diaMm * Math.PI;
  const us = (diaMm - 11.63) / 0.8128;
  const euIso = Math.round(circMm);
  const jp = Math.max(1, Math.round(circMm - 40));
  const uk = usToUkLabel(us);
  return { diaMm, circMm, us, euIso, jp, uk };
}

export const TOP_DEMAND_BATCH6_CALCULATORS: CalculatorDefinition[] = [
  /* ------------------------------------------------------------------------ */
  /* 1. CBM Freight & Shipping Container Load Calculator (ecommerce)          */
  /* ------------------------------------------------------------------------ */
  {
    slug: "cbm-container-volume",
    category: "ecommerce",
    name: "CBM Freight & Shipping Container Load Calculator",
    nameAr: "حاسبة حجم الشحن CBM وسعة الحاويات (20/40/40HQ)",
    description:
      "Calculate total Cubic Meters (CBM), cubic feet, gross vs. volumetric weight, estimated LCL ocean freight, and carton capacity for 20ft, 40ft, and 40ft High Cube containers.",
    descriptionAr:
      "احسب الحجم الكلي بالمتر المكعب (CBM) والقدم المكعب والوزن الفعلي والحجمي وتكلفة الشحن البحري الجزئي LCL وسعة الكراتين في حاويات 20 و40 و40HQ.",
    formula: "CBM = (L × W × H ÷ 1,000,000) × Cartons;  Air Vol. Wt = CBM × 167 kg",
    fields: [
      { key: "cbmLengthCm", label: "Carton Length (cm)", labelAr: "طول الكرتون (سم)", defaultValue: 60, min: 1, max: 1200, step: "0.5" },
      { key: "cbmWidthCm", label: "Carton Width (cm)", labelAr: "عرض الكرتون (سم)", defaultValue: 40, min: 1, max: 400, step: "0.5" },
      { key: "cbmHeightCm", label: "Carton Height (cm)", labelAr: "ارتفاع الكرتون (سم)", defaultValue: 40, min: 1, max: 400, step: "0.5" },
      { key: "cbmCartons", label: "Number of Cartons", labelAr: "عدد الكراتين", defaultValue: 100, min: 1, max: 100000, step: "1" },
      { key: "cbmCartonKg", label: "Weight per Carton (kg)", labelAr: "وزن الكرتون الواحد (كجم)", defaultValue: 18, min: 0.1, max: 5000, step: "0.1" },
      { key: "cbmRatePerCbm", label: "Freight Rate per CBM", labelAr: "سعر الشحن لكل CBM", defaultValue: 95, min: 0, max: 5000, step: "1" },
    ],
    examples: [
      {
        slug: "import-60x40x40-100",
        title: "100 Export Cartons (60×40×40 cm, 18 kg each)",
        titleAr: "100 كرتون تصدير (60×40×40 سم، وزن 18 كجم)",
        summary: "Equals 9.60 CBM (339 ft³), 1,800 kg gross weight, and ~34% of a 20ft GP usable container.",
        summaryAr: "تساوي 9.60 متر مكعب (339 قدم³) ووزن إجمالي 1,800 كجم ونحو 34% من حاوية 20 قدم.",
        inputs: { cbmLengthCm: 60, cbmWidthCm: 40, cbmHeightCm: 40, cbmCartons: 100, cbmCartonKg: 18, cbmRatePerCbm: 95 },
      },
      {
        slug: "pallet-120x100x110-20",
        title: "20 Euro/Industrial Pallets (120×100×110 cm, 420 kg)",
        titleAr: "20 منصة شحن (120×100×110 سم، وزن 420 كجم)",
        summary: "Equals 26.40 CBM and 8,400 kg — nearly filling a 20ft GP container (94% of practical capacity).",
        summaryAr: "تساوي 26.40 متر مكعب ووزن 8,400 كجم — تملأ قرابة 94% من السعة الفعلية لحاوية 20 قدم.",
        inputs: { cbmLengthCm: 120, cbmWidthCm: 100, cbmHeightCm: 110, cbmCartons: 20, cbmCartonKg: 420, cbmRatePerCbm: 85 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const l = Math.max(1, num(v.cbmLengthCm, 60));
      const w = Math.max(1, num(v.cbmWidthCm, 40));
      const h = Math.max(1, num(v.cbmHeightCm, 40));
      const qty = Math.max(1, Math.round(num(v.cbmCartons, 100)));
      const kgPer = Math.max(0.1, num(v.cbmCartonKg, 18));
      const rate = Math.max(0, num(v.cbmRatePerCbm, 95));

      const unitCbm = (l * w * h) / 1_000_000;
      const totalCbm = unitCbm * qty;
      const totalCuft = totalCbm * 35.3147;
      const grossKg = qty * kgPer;
      const airVolKg = totalCbm * 167; // IATA air ratio
      const lclWm = Math.max(totalCbm, grossKg / 1000);
      const estFreight = lclWm * rate;

      const usable20 = 33.2 * 0.85;
      const fill20Pct = (totalCbm / usable20) * 100;
      const remaining20 = Math.max(0, usable20 - totalCbm);

      const rows = CONTAINERS.map((c) => {
        const usableCbm = c.maxCbm * c.usablePct;
        const maxByVol = Math.floor(usableCbm / unitCbm);
        const maxByWt = Math.floor(c.maxPayloadKg / kgPer);
        const maxUnits = Math.min(maxByVol, maxByWt);
        const fillPct = Math.min(999, (totalCbm / usableCbm) * 100);
        return [
          c.label,
          `${fmt(usableCbm, locale, 1)} m³`,
          `${fmt(maxUnits, locale, 0)}`,
          `${fmt(fillPct, locale, 1)}%`,
        ];
      });

      return {
        metrics: [
          {
            label: pick(locale, "الحجم الكلي للشحنة (CBM)", "Total Volume (CBM)"),
            value: `${fmt(totalCbm, locale, 2)} m³ (${fmt(totalCuft, locale, 1)} ft³)`,
            highlight: true,
          },
          {
            label: pick(locale, "حجم الكرتون الواحد", "Single Carton Volume"),
            value: `${fmt(unitCbm, locale, 4)} m³`,
          },
          {
            label: pick(locale, "الوزن الإجمالي الفعلي", "Total Gross Weight"),
            value: `${fmt(grossKg, locale, 0)} kg`,
          },
          {
            label: pick(locale, "الوزن الحجمي الجوي (1:167)", "Air Volumetric Weight"),
            value: `${fmt(airVolKg, locale, 1)} kg`,
          },
          {
            label: pick(locale, "تكلفة الشحن البحري التقديرية (LCL)", "Estimated LCL Freight"),
            value: cur(estFreight, locale, pref),
          },
          {
            label: pick(locale, "نسبة امتلاء حاوية 20ft GP", "20ft GP Utilization"),
            value: `${fmt(fill20Pct, locale, 1)}%`,
          },
        ],
        breakdown: [
          { label: "Cargo Volume (m³)", value: Number(Math.min(totalCbm, usable20).toFixed(2)), color: "#0ea5e9" },
          { label: "Remaining 20ft Space (m³)", value: Number(remaining20.toFixed(2)), color: "#cbd5e1" },
        ],
        schedule: {
          headers: ["Container", "Usable Volume", "Max Cartons", "Current Load %"],
          rows,
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 2. Room Lighting Lumens, Lux & LED Fixture Calculator (construction)     */
  /* ------------------------------------------------------------------------ */
  {
    slug: "lumen-lux-lighting",
    category: "construction",
    name: "Room Lighting Lumens, Lux & LED Fixture Calculator",
    nameAr: "حاسبة الإضاءة واللومن وعدد لمبات LED للغرف",
    description:
      "Calculate required total lumens, target lux illumination (EN 12464-1), number of LED fixtures needed, lighting power density (W/m²), and annual electricity usage.",
    descriptionAr:
      "احسب شدة الإضاءة المطلوبة باللومن واللوكس (معيار EN 12464-1)، وعدد وحدات أو لمبات LED اللازمة، وكثافة القدرة (W/m²)، والاستهلاك السنوي للكهرباء.",
    formula: "Required Lumens = (Area × Target Lux) ÷ (UF × MF)",
    fields: [
      { key: "luxLengthM", label: "Room Length (m)", labelAr: "طول الغرفة (م)", defaultValue: 6, min: 1, max: 100, step: "0.2" },
      { key: "luxWidthM", label: "Room Width (m)", labelAr: "عرض الغرفة (م)", defaultValue: 5, min: 1, max: 100, step: "0.2" },
      {
        key: "luxRoomType",
        label: "Room Function (Target Lux)",
        labelAr: "نوع الغرفة (شدة اللوكس)",
        type: "select",
        defaultValue: "office",
        options: [
          { value: "bedroom", label: "Bedroom / Lounge (150 lux)", labelAr: "غرفة نوم (150 lux)" },
          { value: "living", label: "Living Room (200 lux)", labelAr: "غرفة معيشة (200 lux)" },
          { value: "warehouse", label: "Warehouse / Hallway (250 lux)", labelAr: "مستودع / ممر (250 lux)" },
          { value: "kitchen", label: "Kitchen / Dining (350 lux)", labelAr: "مطبخ / طعام (350 lux)" },
          { value: "office", label: "Office / Study (500 lux)", labelAr: "مكتب / دراسة (500 lux)" },
          { value: "workshop", label: "Workshop / Precision (750 lux)", labelAr: "ورشة عمل (750 lux)" },
        ],
      },
      { key: "luxFixtureLumens", label: "Lumens per Fixture (lm)", labelAr: "لومن الوحدة الواحدة (lm)", defaultValue: 1600, min: 100, max: 50000, step: "50" },
      { key: "luxFixtureWatts", label: "Power per Fixture (W)", labelAr: "قدرة الوحدة (واط)", defaultValue: 18, min: 1, max: 1000, step: "1" },
      { key: "luxHoursPerDay", label: "Daily Usage (hours/day)", labelAr: "ساعات التشغيل اليومية", defaultValue: 8, min: 0.5, max: 24, step: "0.5" },
    ],
    examples: [
      {
        slug: "office-6x5-500lux",
        title: "Home/Work Office (6×5 m, 500 lux, 1,600 lm LEDs)",
        titleAr: "مكتب عمل (6×5 م، 500 لوكس، وحدات 1,600 لومن)",
        summary: "Requires ~23,438 gross lumens (15 LED fixtures, 270 W total, 788 kWh/year).",
        summaryAr: "تتطلب نحو 23,438 لومن إجمالي (15 وحدة LED بقدرة 270 واط و788 ك.و.س/سنوياً).",
        inputs: { luxLengthM: 6, luxWidthM: 5, luxRoomType: "office", luxFixtureLumens: 1600, luxFixtureWatts: 18, luxHoursPerDay: 8 },
      },
      {
        slug: "kitchen-4x4-350lux",
        title: "Kitchen Remodel (4×4 m, 350 lux, 800 lm bulbs)",
        titleAr: "مطبخ (4×4 م، 350 لوكس، لمبات 800 لومن)",
        summary: "Calculates 8,750 gross lumens and 11 standard 9W LED bulbs for balanced task lighting.",
        summaryAr: "تحسب 8,750 لومن إجمالي و11 لمبة LED بقدرة 9 واط لإضاءة عمل متوازنة.",
        inputs: { luxLengthM: 4, luxWidthM: 4, luxRoomType: "kitchen", luxFixtureLumens: 800, luxFixtureWatts: 9, luxHoursPerDay: 5 },
      },
    ],
    compute: (v, locale) => {
      const len = Math.max(1, num(v.luxLengthM, 6));
      const wid = Math.max(1, num(v.luxWidthM, 5));
      const roomKey = String(v.luxRoomType || "office");
      const roomInfo = ROOM_LUX[roomKey] || ROOM_LUX.office;
      const fixLm = Math.max(100, num(v.luxFixtureLumens, 1600));
      const fixW = Math.max(1, num(v.luxFixtureWatts, 18));
      const hrsDay = Math.min(24, Math.max(0.5, num(v.luxHoursPerDay, 8)));

      const area = len * wid;
      const uf = 0.8; // room utilization factor
      const mf = 0.8; // maintenance factor
      const usefulLm = area * roomInfo.lux;
      const grossLm = usefulLm / (uf * mf);
      const lossLm = grossLm - usefulLm;
      const fixtureCount = Math.max(1, Math.ceil(grossLm / fixLm));
      const actualLux = (fixtureCount * fixLm * uf * mf) / area;
      const totalWatts = fixtureCount * fixW;
      const powerDensity = totalWatts / area;
      const annualKwh = (totalWatts / 1000) * hrsDay * 365;

      const rows = Object.entries(ROOM_LUX).map(([k, info]) => {
        const req = (area * info.lux) / (uf * mf);
        const cnt = Math.max(1, Math.ceil(req / fixLm));
        return [
          pick(locale, info.ar, info.en),
          `${info.lux} lux`,
          `${fmt(req, locale, 0)} lm`,
          `${cnt}${k === roomKey ? " ✓" : ""}`,
        ];
      });

      return {
        metrics: [
          {
            label: pick(locale, "عدد وحدات LED المطلوبة", "Recommended LED Fixtures"),
            value: `${fmt(fixtureCount, locale, 0)} ${pick(locale, "وحدة", "fixtures")}`,
            highlight: true,
          },
          {
            label: pick(locale, "اللومن الإجمالي المطلوب (شامل المعامل)", "Gross Lumens Required"),
            value: `${fmt(grossLm, locale, 0)} lm`,
          },
          {
            label: pick(locale, "متوسط اللوكس الفعلي الناتج", "Delivered Avg. Illuminance"),
            value: `${fmt(actualLux, locale, 0)} lux`,
          },
          {
            label: pick(locale, "مساحة الغرفة", "Room Floor Area"),
            value: `${fmt(area, locale, 1)} m²`,
          },
          {
            label: pick(locale, "القدرة الكهربائية الكلية", "Total Power Draw"),
            value: `${fmt(totalWatts, locale, 0)} W (${fmt(powerDensity, locale, 1)} W/m²)`,
          },
          {
            label: pick(locale, "الاستهلاك السنوي المتوقع", "Annual Electricity Use"),
            value: `${fmt(annualKwh, locale, 1)} kWh/yr`,
          },
        ],
        breakdown: [
          { label: "Useful Workplane Lumens", value: Number(usefulLm.toFixed(0)), color: "#f59e0b" },
          { label: "Loss & Maintenance Buffer", value: Number(lossLm.toFixed(0)), color: "#94a3b8" },
        ],
        schedule: {
          headers: ["Room Type", "Target Lux", "Required Lumens", "Fixtures Needed"],
          rows,
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 3. Ideal Gas Law Calculator — PV = nRT (scientific)                      */
  /* ------------------------------------------------------------------------ */
  {
    slug: "ideal-gas-law",
    category: "scientific",
    name: "Ideal Gas Law Calculator (PV = nRT)",
    nameAr: "حاسبة قانون الغاز المثالي (PV = nRT)",
    description:
      "Solve the Ideal Gas Law dynamically for Pressure (kPa / atm / bar), Volume (L), Moles (n), or Temperature (K / °C), including gas density and standard molar comparison.",
    descriptionAr:
      "حل معادلة الغاز المثالي ديناميكيًا لإيجاد الضغط (kPa / atm / bar) أو الحجم (لتر) أو عدد المولات (n) أو درجة الحرارة (K / °C)، مع كثافة الغاز ومقارنة الغازات الشائعة.",
    formula: "P × V = n × R × T   (R = 8.31446 kPa·L / mol·K)",
    fields: [
      {
        key: "gasSolveFor",
        label: "Solve For Unknown Variable",
        labelAr: "المتغير المطلوب حسابه",
        type: "select",
        defaultValue: "volume",
        options: [
          { value: "volume", label: "Volume — V (Liters)", labelAr: "الحجم — V (لتر)" },
          { value: "pressure", label: "Pressure — P (kPa / atm)", labelAr: "الضغط — P (كيلوباسكال / جو)" },
          { value: "moles", label: "Amount — n (Moles)", labelAr: "عدد المولات — n (مول)" },
          { value: "temperature", label: "Temperature — T (K / °C)", labelAr: "درجة الحرارة — T (كلفن / مئوية)" },
        ],
      },
      { key: "gasPressureKpa", label: "Pressure P (kPa)", labelAr: "الضغط P (كيلوباسكال)", defaultValue: 101.325, min: 0.01, max: 100000, step: "0.1" },
      { key: "gasVolumeL", label: "Volume V (Liters)", labelAr: "الحجم V (لتر)", defaultValue: 22.414, min: 0.001, max: 1000000, step: "0.1" },
      { key: "gasMoles", label: "Amount n (mol)", labelAr: "عدد المولات n (مول)", defaultValue: 1, min: 0.0001, max: 100000, step: "0.1" },
      { key: "gasTempC", label: "Temperature T (°C)", labelAr: "درجة الحرارة T (°C)", defaultValue: 0, min: -270, max: 5000, step: "1" },
      { key: "gasMolarMass", label: "Gas Molar Mass (g/mol)", labelAr: "الكتلة المولية للغاز (جم/مول)", defaultValue: 28.97, min: 1, max: 500, step: "0.01" },
    ],
    examples: [
      {
        slug: "stp-1mol-gas",
        title: "STP Standard Molar Volume (1 mol, 101.325 kPa, 0°C)",
        titleAr: "الحجم المولي القياسي STP (1 مول، 101.325 kPa، 0°C)",
        summary: "Confirms the universal constant molar volume V = 22.414 L and dry air density 1.292 g/L.",
        summaryAr: "تؤكد القيمة القياسية للحجم المولي V = 22.414 لتر وكثافة الهواء الجاف 1.292 جم/لتر.",
        inputs: { gasSolveFor: "volume", gasPressureKpa: 101.325, gasVolumeL: 22.414, gasMoles: 1, gasTempC: 0, gasMolarMass: 28.97 },
      },
      {
        slug: "scuba-tank-12l",
        title: "12 L Compressed Air Tank (96 mol at 25°C)",
        titleAr: "أسطوانة غوص 12 لتر (96 مول عند 25°C)",
        summary: "Solves pressure at roughly 19,832 kPa (~195.7 atm / 198.3 bar).",
        summaryAr: "تحسب الضغط بنحو 19,832 كيلوباسكال (قرابة 195.7 atm أو 198.3 بار).",
        inputs: { gasSolveFor: "pressure", gasPressureKpa: 101.325, gasVolumeL: 12, gasMoles: 96, gasTempC: 25, gasMolarMass: 28.97 },
      },
    ],
    compute: (v, locale) => {
      const R = 8.314462618; // kPa·L/(mol·K)
      const solveFor = String(v.gasSolveFor || "volume");
      let P = Math.max(0.01, num(v.gasPressureKpa, 101.325));
      let V = Math.max(0.001, num(v.gasVolumeL, 22.414));
      let n = Math.max(0.0001, num(v.gasMoles, 1));
      let T = Math.max(1, num(v.gasTempC, 0) + 273.15);
      const mw = Math.max(1, num(v.gasMolarMass, 28.97));

      if (solveFor === "pressure") {
        P = (n * R * T) / V;
      } else if (solveFor === "volume") {
        V = (n * R * T) / P;
      } else if (solveFor === "moles") {
        n = (P * V) / (R * T);
      } else {
        T = (P * V) / (n * R);
      }

      const tempC = T - 273.15;
      const atm = P / 101.325;
      const bar = P / 100;
      const massG = n * mw;
      const densityGL = massG / V;
      const pvEnergyJ = P * V; // since kPa * L = Joules!

      let primaryLabel = pick(locale, "الحجم المحسوب (V)", "Solved Volume (V)");
      let primaryValue = `${fmt(V, locale, 3)} L`;
      if (solveFor === "pressure") {
        primaryLabel = pick(locale, "الضغط المحسوب (P)", "Solved Pressure (P)");
        primaryValue = `${fmt(P, locale, 1)} kPa (${fmt(atm, locale, 2)} atm)`;
      } else if (solveFor === "moles") {
        primaryLabel = pick(locale, "عدد المولات المحسوب (n)", "Solved Moles (n)");
        primaryValue = `${fmt(n, locale, 4)} mol`;
      } else if (solveFor === "temperature") {
        primaryLabel = pick(locale, "درجة الحرارة المحسوبة (T)", "Solved Temperature (T)");
        primaryValue = `${fmt(T, locale, 2)} K (${fmt(tempC, locale, 2)} °C)`;
      }

      const rows = COMMON_GASES.map((g) => {
        const gMass = n * g.mw;
        const gDens = gMass / V;
        return [
          g.name,
          `${fmt(g.mw, locale, 2)}`,
          `${fmt(gMass, locale, 2)} g`,
          `${fmt(gDens, locale, 3)} g/L`,
        ];
      });

      return {
        metrics: [
          { label: primaryLabel, value: primaryValue, highlight: true },
          {
            label: pick(locale, "الضغط (P)", "Pressure (P)"),
            value: `${fmt(P, locale, 1)} kPa · ${fmt(bar, locale, 2)} bar`,
          },
          {
            label: pick(locale, "درجة الحرارة (T)", "Temperature (T)"),
            value: `${fmt(T, locale, 2)} K (${fmt(tempC, locale, 1)} °C)`,
          },
          {
            label: pick(locale, "كتلة الغاز الكلية", "Total Gas Mass"),
            value: `${fmt(massG, locale, 2)} g`,
          },
          {
            label: pick(locale, "كثافة الغاز (ρ)", "Gas Density (ρ)"),
            value: `${fmt(densityGL, locale, 3)} g/L`,
          },
          {
            label: pick(locale, "طاقة الضغط-الحجم (PV)", "PV Work Term (J)"),
            value: `${fmt(pvEnergyJ, locale, 1)} J`,
          },
        ],
        breakdown: [
          { label: "PV Work Energy (J)", value: Number(pvEnergyJ.toFixed(1)), color: "#6366f1" },
          { label: "Gas Mass (g)", value: Number(massG.toFixed(1)), color: "#14b8a6" },
        ],
        schedule: {
          headers: ["Gas", "Molar Mass (g/mol)", "Mass at n", "Density (g/L)"],
          rows,
        },
      };
    },
  },

  /* ------------------------------------------------------------------------ */
  /* 4. International Ring Size Converter (trending)                          */
  /* ------------------------------------------------------------------------ */
  {
    slug: "ring-size-converter",
    category: "trending",
    name: "International Ring Size Converter (US, UK, EU, JP)",
    nameAr: "محول مقاسات الخواتم العالمي (US / UK / EU / JP / مم)",
    description:
      "Convert ring sizes accurately between US/Canada, UK/Australia, EU/ISO 8653, Japan/China, inside diameter (mm), and inside circumference (mm) with a complete sizing chart.",
    descriptionAr:
      "حوّل مقاسات الخواتم بدقة بين المعايير الأمريكية والبريطانية والأوروبية (ISO 8653) واليابانية والقطر الداخلي والمحيط بالمليمتر مع جدول مقاسات متكامل.",
    formula: "Circumference = π × Diameter;  US = (Diameter − 11.63) ÷ 0.8128",
    fields: [
      {
        key: "rsInputMode",
        label: "Input Measurement Type",
        labelAr: "طريقة الإدخال",
        type: "select",
        defaultValue: "diameter",
        options: [
          { value: "diameter", label: "Inside Diameter (mm)", labelAr: "القطر الداخلي (مم)" },
          { value: "circumference", label: "Inside Circumference (mm)", labelAr: "المحيط الداخلي (مم)" },
          { value: "us", label: "US / Canada Size (3–13)", labelAr: "المقاس الأمريكي (3–13)" },
        ],
      },
      { key: "rsValue", label: "Measurement Value", labelAr: "قيمة المقاس", defaultValue: 17.32, min: 3, max: 80, step: "0.05" },
    ],
    examples: [
      {
        slug: "women-us-7-17-3mm",
        title: "Popular Women's Size — 17.32 mm Diameter (US 7)",
        titleAr: "مقاس نسائي شائع — قطر 17.32 مم (US 7)",
        summary: "Maps directly to US 7, EU/ISO 54, UK O, Japan 14, and 54.4 mm circumference.",
        summaryAr: "يطابق مقاس US 7 والأوروبي 54 والبريطاني O والياباني 14 ومحيط 54.4 مم.",
        inputs: { rsInputMode: "diameter", rsValue: 17.32 },
      },
      {
        slug: "mens-us-10-19-8mm",
        title: "Popular Men's Size — US 10 (19.76 mm)",
        titleAr: "مقاس رجالي شائع — أمريكي US 10 (19.76 مم)",
        summary: "Converts US 10 to 19.76 mm diameter, 62.1 mm circumference, EU 62, and JP 22.",
        summaryAr: "يحوّل US 10 إلى قطر 19.76 مم ومحيط 62.1 مم وأوروبي 62 وياباني 22.",
        inputs: { rsInputMode: "us", rsValue: 10 },
      },
    ],
    compute: (v, locale) => {
      const mode = String(v.rsInputMode || "diameter");
      const raw = num(v.rsValue, 17.32);

      let diaMm = 17.32;
      if (mode === "circumference") {
        diaMm = Math.min(25, Math.max(13, raw / Math.PI));
      } else if (mode === "us") {
        const usClamp = Math.min(15, Math.max(2, raw));
        diaMm = usClamp * 0.8128 + 11.63;
      } else {
        diaMm = Math.min(25, Math.max(13, raw));
      }

      const exact = diameterToAllSizes(diaMm);
      const roundedUs = Math.round(exact.us * 2) / 2;

      const chartUs = [5, 6, 7, 8, 9, 10, 11, 12];
      const rows = chartUs.map((u) => {
        const d = u * 0.8128 + 11.63;
        const s = diameterToAllSizes(d);
        const mark = Math.abs(roundedUs - u) < 0.3 ? " ✓" : "";
        return [
          `US ${u}${mark}`,
          `UK ${s.uk}`,
          `EU ${s.euIso} / JP ${s.jp}`,
          `${fmt(d, locale, 2)} mm (${fmt(s.circMm, locale, 1)} mm)`,
        ];
      });

      return {
        metrics: [
          {
            label: pick(locale, "المقاس الأمريكي / الكندي (US)", "US / Canada Size"),
            value: `US ${fmt(roundedUs, locale, 1)}`,
            highlight: true,
          },
          {
            label: pick(locale, "المقاس الأوروبي (ISO / EU)", "EU / ISO 8653 Size"),
            value: `${exact.euIso}`,
          },
          {
            label: pick(locale, "المقاس البريطاني (UK / AU)", "UK / Australia Size"),
            value: `${exact.uk}`,
          },
          {
            label: pick(locale, "المقاس الياباني / الصيني (JP)", "Japan / China Size"),
            value: `${exact.jp}`,
          },
          {
            label: pick(locale, "القطر الداخلي", "Inside Diameter"),
            value: `${fmt(exact.diaMm, locale, 2)} mm`,
          },
          {
            label: pick(locale, "المحيط الداخلي", "Inside Circumference"),
            value: `${fmt(exact.circMm, locale, 1)} mm`,
          },
        ],
        breakdown: [
          { label: "Inside Diameter (mm)", value: Number(exact.diaMm.toFixed(2)), color: "#a855f7" },
          { label: "Remaining Circumference Gap", value: Number((exact.circMm - exact.diaMm).toFixed(2)), color: "#ec4899" },
        ],
        schedule: {
          headers: ["US / CA", "UK / AU", "EU / JP", "Diameter (Circ.)"],
          rows,
        },
      };
    },
  },
];
