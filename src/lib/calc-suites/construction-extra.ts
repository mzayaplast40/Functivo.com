import { cur, fmt, num, pick, safeDiv, type CalculatorDefinition } from "./types";

const STEEL_DENSITY_KG_M3 = 7850;
const US_GALLON_LITERS = 3.785411784;
const EURO_ROLL_COVERAGE_M2 = 5.3; // Standard 0.53 m × 10 m wallpaper roll

export const CONSTRUCTION_EXTRA_CALCULATORS: CalculatorDefinition[] = [
  {
    slug: "paint-wallpaper-coverage",
    category: "construction",
    name: "Paint & Wallpaper Coverage Calculator",
    nameAr: "حاسبة كمية الطلاء والدهانات وورق الجدران",
    description:
      "Calculate paint liters, US gallons, cans, wallpaper rolls, and total material cost from room dimensions, coats, ceiling option, and door/window deductions.",
    descriptionAr:
      "احسب كمية الطلاء باللتر والجالون وعدد العبوات ولفائف ورق الجدران والتكلفة الإجمالية بناءً على أبعاد الغرفة وعدد الأوجه مع خصم الأبواب والنوافذ.",
    formula: "Liters = [(2(L+W)H + Ceiling − Openings) × Coats × (1 + Waste%)] ÷ Coverage",
    fields: [
      { key: "roomLength", label: "Room Length (m)", labelAr: "طول الغرفة (م)", defaultValue: 5, min: 0.5, step: "0.1" },
      { key: "roomWidth", label: "Room Width (m)", labelAr: "عرض الغرفة (م)", defaultValue: 4, min: 0.5, step: "0.1" },
      { key: "wallHeight", label: "Wall Height (m)", labelAr: "ارتفاع الجدار (م)", defaultValue: 2.8, min: 1, step: "0.1" },
      {
        key: "includeCeiling",
        label: "Include Ceiling",
        labelAr: "شمل السقف في الطلاء",
        type: "select",
        defaultValue: "no",
        options: [
          { value: "no", label: "Walls Only", labelAr: "الجدران فقط" },
          { value: "yes", label: "Walls + Ceiling", labelAr: "الجدران + السقف" },
        ],
      },
      { key: "doorsCount", label: "Doors Count (1.9 m² each)", labelAr: "عدد الأبواب (1.9 م² لكل باب)", defaultValue: 1, min: 0, max: 20 },
      { key: "windowsCount", label: "Windows Count (1.5 m² each)", labelAr: "عدد النوافذ (1.5 م² لكل نافذة)", defaultValue: 2, min: 0, max: 20 },
      { key: "coats", label: "Number of Coats", labelAr: "عدد الأوجه (الطبقات)", defaultValue: 2, min: 1, max: 6 },
      { key: "coverageM2PerL", label: "Coverage (m² / Liter)", labelAr: "معدل التغطية (م² / لتر)", defaultValue: 10, min: 2, max: 25, step: "0.5" },
      { key: "wastePct", label: "Waste / Reserve (%)", labelAr: "نسبة الهدر والاحتياط (%)", defaultValue: 10, min: 0, max: 40, step: "1" },
      { key: "paintPricePerL", label: "Price per Liter", labelAr: "سعر اللتر الواحد", defaultValue: 8.5, min: 0, step: "0.5" },
    ],
    examples: [
      {
        slug: "bedroom-5x4-two-coats",
        title: "Bedroom 5×4×2.8 m (2 Coats)",
        titleAr: "غرفة نوم 5×4×2.8 م (وجهين)",
        summary: "Deducts 1 door and 2 windows with 10% reserve to estimate liters, gallons, cans, and wallpaper rolls.",
        summaryAr: "مع خصم باب واحد ونافذتين و10% احتياط لحساب اللترات والجالونات والعبوات ولفائف ورق الجدران.",
        inputs: {
          roomLength: 5,
          roomWidth: 4,
          wallHeight: 2.8,
          includeCeiling: "no",
          doorsCount: 1,
          windowsCount: 2,
          coats: 2,
          coverageM2PerL: 10,
          wastePct: 10,
          paintPricePerL: 8.5,
        },
      },
      {
        slug: "living-room-with-ceiling",
        title: "Living Room 6×4.5×3 m + Ceiling",
        titleAr: "صالة معيشة 6×4.5×3 م مع السقف",
        summary: "Includes ceiling area, 2 doors, 3 windows, and 2 coats of paint with full cost estimate.",
        summaryAr: "يشمل مساحة السقف مع بابين و3 نوافذ ووجهين دهان وتقدير التكلفة الكاملة.",
        inputs: {
          roomLength: 6,
          roomWidth: 4.5,
          wallHeight: 3,
          includeCeiling: "yes",
          doorsCount: 2,
          windowsCount: 3,
          coats: 2,
          coverageM2PerL: 10,
          wastePct: 10,
          paintPricePerL: 9,
        },
      },
    ],
    compute: (v, locale, _fx, preferredCurrency) => {
      const length = Math.max(0.5, num(v.roomLength, 5));
      const width = Math.max(0.5, num(v.roomWidth, 4));
      const height = Math.max(1, num(v.wallHeight, 2.8));
      const includeCeiling = String(v.includeCeiling || "no") === "yes";
      const doors = Math.max(0, Math.floor(num(v.doorsCount, 1)));
      const windows = Math.max(0, Math.floor(num(v.windowsCount, 2)));
      const coats = Math.max(1, Math.min(8, Math.floor(num(v.coats, 2))));
      const coverage = Math.max(1, num(v.coverageM2PerL, 10));
      const wastePct = Math.max(0, Math.min(60, num(v.wastePct, 10)));
      const pricePerL = Math.max(0, num(v.paintPricePerL, 8.5));

      const perimeter = 2 * (length + width);
      const grossWallArea = perimeter * height;
      const openingsArea = doors * 1.9 + windows * 1.5;
      const netWallArea = Math.max(1, grossWallArea - openingsArea);
      const ceilingArea = includeCeiling ? length * width : 0;
      const netPaintableArea = netWallArea + ceilingArea;
      const totalSurfaceAllCoats = netPaintableArea * coats;
      const wasteMultiplier = 1 + wastePct / 100;

      const litersNet = safeDiv(totalSurfaceAllCoats, coverage, 0);
      const litersTotal = litersNet * wasteMultiplier;
      const gallonsTotal = litersTotal / US_GALLON_LITERS;
      const cans4L = Math.ceil(litersTotal / 4);
      const totalCost = litersTotal * pricePerL;
      const wallpaperRolls = Math.ceil((netWallArea * wasteMultiplier) / EURO_ROLL_COVERAGE_M2);

      const wasteAreaEquiv = netPaintableArea * (wastePct / 100);
      const coatOptions = [1, 2, 3, 4];

      return {
        metrics: [
          {
            label: pick(locale, "كمية الطلاء المطلوبة (لتر)", "Total Paint Required (L)"),
            value: `${fmt(litersTotal, locale, 2)} L`,
            highlight: true,
          },
          {
            label: pick(locale, "الكمية بالجالون الأمريكي", "Paint (US Gallons)"),
            value: `${fmt(gallonsTotal, locale, 2)} gal`,
          },
          {
            label: pick(locale, "التكلفة التقديرية للطلاء", "Estimated Paint Cost"),
            value: cur(totalCost, locale, preferredCurrency),
          },
          {
            label: pick(locale, "صافي المساحة القابلة للطلاء", "Net Paintable Area"),
            value: `${fmt(netPaintableArea, locale, 2)} m²`,
          },
          {
            label: pick(locale, "عبوات 4 لتر المطلوبة", "4L Cans Needed"),
            value: `${cans4L}`,
          },
          {
            label: pick(locale, "لفائف ورق الجدران (0.53×10م)", "Wallpaper Rolls (0.53×10m)"),
            value: `${wallpaperRolls}`,
          },
        ],
        breakdown: [
          { label: "Net Wall Area", value: Number(netWallArea.toFixed(2)), color: "#f59e0b" },
          ...(includeCeiling
            ? [{ label: "Ceiling Area", value: Number(ceilingArea.toFixed(2)), color: "#0ea5e9" }]
            : []),
          { label: "Waste Allowance", value: Number(wasteAreaEquiv.toFixed(2)), color: "#10b981" },
          { label: "Openings Deducted", value: Number(Math.min(grossWallArea, openingsArea).toFixed(2)), color: "#64748b" },
        ],
        schedule: {
          headers: ["Coats", "Liters", "US Gallons", "4L Cans", "Total Cost"],
          rows: coatOptions.map((c) => {
            const cLiters = safeDiv(netPaintableArea * c, coverage, 0) * wasteMultiplier;
            const cGal = cLiters / US_GALLON_LITERS;
            const cCans = Math.ceil(cLiters / 4);
            const cCost = cLiters * pricePerL;
            return [
              locale === "ar" ? `${c} ${c === 1 ? "وجه" : c === 2 ? "وجهان" : "أوجه"}` : `${c} ${c === 1 ? "coat" : "coats"}`,
              `${fmt(cLiters, locale, 2)} L`,
              `${fmt(cGal, locale, 2)} gal`,
              `${cCans}`,
              cur(cCost, locale, preferredCurrency),
            ];
          }),
        },
      };
    },
  },
  {
    slug: "rebar-steel-weight",
    category: "construction",
    name: "Rebar & Steel Weight Calculator",
    nameAr: "حاسبة وزن حديد التسليح والصلب",
    description:
      "Calculate rebar bar weight or steel plate weight in kilograms and metric tons from diameter, thickness, length, quantity, waste allowance, and price per ton.",
    descriptionAr:
      "احسب وزن أسياخ حديد التسليح أو الألواح المعدنية بالكيلوجرام والطن بناءً على القطر أو السماكة والطول والعدد ونسبة الهدر والتكلفة الإجمالية.",
    formula: "Rebar: W = (d² ÷ 162.2) × L × N | Plate: W = L × W × (t ÷ 1000) × 7850 × N",
    fields: [
      {
        key: "steelMode",
        label: "Steel Shape",
        labelAr: "نوع القطاع المعدني",
        type: "select",
        defaultValue: "rebar",
        options: [
          { value: "rebar", label: "Rebar / Round Bar", labelAr: "أسياخ تسليح / قضيب دائري" },
          { value: "plate", label: "Steel Plate / Sheet", labelAr: "ألواح / صفائح صلب" },
        ],
      },
      { key: "barDiameterMm", label: "Rebar Diameter (mm)", labelAr: "قطر السيخ (مم)", defaultValue: 12, min: 4, max: 60, step: "1" },
      { key: "barLengthM", label: "Length per Unit (m)", labelAr: "طول السيخ أو اللوح (م)", defaultValue: 12, min: 0.2, max: 30, step: "0.1" },
      { key: "barCount", label: "Quantity (Bars / Plates)", labelAr: "العدد (أسياخ / ألواح)", defaultValue: 50, min: 1, max: 10000 },
      { key: "plateWidthM", label: "Plate Width (m, plate mode)", labelAr: "عرض اللوح (م - لوضع الألواح)", defaultValue: 1.2, min: 0.1, max: 10, step: "0.1" },
      { key: "plateThicknessMm", label: "Plate Thickness (mm, plate mode)", labelAr: "سماكة اللوح (مم - لوضع الألواح)", defaultValue: 6, min: 0.5, max: 150, step: "0.5" },
      { key: "wastePct", label: "Lap Splice / Waste (%)", labelAr: "نسبة الوصلات والهدر (%)", defaultValue: 5, min: 0, max: 30, step: "0.5" },
      { key: "steelPricePerTon", label: "Price per Metric Ton", labelAr: "سعر الطن المتري", defaultValue: 750, min: 0, step: "10" },
    ],
    examples: [
      {
        slug: "slab-12mm-50-bars",
        title: "50× Ø12mm Rebar Bars (12 m)",
        titleAr: "50 سيخ حديد تسليح قطر 12 مم (طول 12 م)",
        summary: "Standard reinforcement bundle weight in kg and tons with 5% lap waste and total cost.",
        summaryAr: "حساب وزن حزمة التسليح بالكيلوجرام والطن مع 5% وصلات وهدر والتكلفة الإجمالية.",
        inputs: {
          steelMode: "rebar",
          barDiameterMm: 12,
          barLengthM: 12,
          barCount: 50,
          plateWidthM: 1.2,
          plateThicknessMm: 6,
          wastePct: 5,
          steelPricePerTon: 750,
        },
      },
      {
        slug: "steel-plate-6mm-10-sheets",
        title: "10× 6mm Steel Plates (2.4×1.2 m)",
        titleAr: "10 ألواح صلب سماكة 6 مم (2.4×1.2 م)",
        summary: "Computes exact steel plate weight using 7,850 kg/m³ structural steel density and total cost.",
        summaryAr: "حساب وزن الألواح بدقة اعتماداً على كثافة الصلب 7850 كجم/م³ مع التكلفة الإجمالية.",
        inputs: {
          steelMode: "plate",
          barDiameterMm: 12,
          barLengthM: 2.4,
          barCount: 10,
          plateWidthM: 1.2,
          plateThicknessMm: 6,
          wastePct: 3,
          steelPricePerTon: 820,
        },
      },
    ],
    compute: (v, locale, _fx, preferredCurrency) => {
      const mode = String(v.steelMode || "rebar") === "plate" ? "plate" : "rebar";
      const dMm = Math.max(2, num(v.barDiameterMm, 12));
      const lengthM = Math.max(0.1, num(v.barLengthM, 12));
      const qty = Math.max(1, Math.floor(num(v.barCount, 50)));
      const plateW = Math.max(0.05, num(v.plateWidthM, 1.2));
      const plateT = Math.max(0.3, num(v.plateThicknessMm, 6));
      const wastePct = Math.max(0, Math.min(40, num(v.wastePct, 5)));
      const pricePerTon = Math.max(0, num(v.steelPricePerTon, 750));
      const wasteMult = 1 + wastePct / 100;

      if (mode === "plate") {
        const areaPerPlate = lengthM * plateW;
        const kgPerM2 = (plateT / 1000) * STEEL_DENSITY_KG_M3;
        const unitWeightKg = areaPerPlate * kgPerM2;
        const netWeightKg = unitWeightKg * qty;
        const wasteWeightKg = netWeightKg * (wastePct / 100);
        const totalWeightKg = netWeightKg + wasteWeightKg;
        const totalTons = totalWeightKg / 1000;
        const totalCost = totalTons * pricePerTon;

        const thicknesses = [3, 4, 6, 8, 10, 12, 16];

        return {
          metrics: [
            {
              label: pick(locale, "الوزن الإجمالي (كجم)", "Total Weight (kg)"),
              value: `${fmt(totalWeightKg, locale, 1)} kg`,
              highlight: true,
            },
            {
              label: pick(locale, "الوزن الإجمالي (طن متري)", "Total Weight (Metric Tons)"),
              value: `${fmt(totalTons, locale, 3)} t`,
            },
            {
              label: pick(locale, "التكلفة الإجمالية التقديرية", "Estimated Steel Cost"),
              value: cur(totalCost, locale, preferredCurrency),
            },
            {
              label: pick(locale, "وزن اللوح الواحد", "Weight per Plate"),
              value: `${fmt(unitWeightKg, locale, 2)} kg`,
            },
            {
              label: pick(locale, "إجمالي المساحة", "Total Plate Area"),
              value: `${fmt(areaPerPlate * qty, locale, 2)} m²`,
            },
          ],
          breakdown: [
            { label: "Net Steel Weight", value: Number(netWeightKg.toFixed(2)), color: "#0ea5e9" },
            { label: "Waste Allowance", value: Number(wasteWeightKg.toFixed(2)), color: "#f59e0b" },
          ],
          schedule: {
            headers: ["Thickness", "kg / m²", "Unit (kg)", "Total (kg)", "Tons", "Total Cost"],
            rows: thicknesses.map((t) => {
              const tKgM2 = (t / 1000) * STEEL_DENSITY_KG_M3;
              const tUnit = areaPerPlate * tKgM2;
              const tTotal = tUnit * qty * wasteMult;
              const tTons = tTotal / 1000;
              return [
                `${t} mm`,
                fmt(tKgM2, locale, 2),
                fmt(tUnit, locale, 1),
                fmt(tTotal, locale, 1),
                fmt(tTons, locale, 3),
                cur(tTons * pricePerTon, locale, preferredCurrency),
              ];
            }),
          },
        };
      }

      // Rebar / Round Bar exact engineering formula: Area × Density
      const radiusM = dMm / 2000;
      const kgPerMeter = Math.PI * radiusM * radiusM * STEEL_DENSITY_KG_M3;
      const unitWeightKg = kgPerMeter * lengthM;
      const netWeightKg = unitWeightKg * qty;
      const wasteWeightKg = netWeightKg * (wastePct / 100);
      const totalWeightKg = netWeightKg + wasteWeightKg;
      const totalTons = totalWeightKg / 1000;
      const totalLengthM = lengthM * qty;
      const totalCost = totalTons * pricePerTon;
      const barsPerTon = Math.floor(safeDiv(1000, unitWeightKg, 0));

      const diameters = [8, 10, 12, 14, 16, 20, 25];

      return {
        metrics: [
          {
            label: pick(locale, "الوزن الإجمالي (كجم)", "Total Weight (kg)"),
            value: `${fmt(totalWeightKg, locale, 1)} kg`,
            highlight: true,
          },
          {
            label: pick(locale, "الوزن الإجمالي (طن متري)", "Total Weight (Metric Tons)"),
            value: `${fmt(totalTons, locale, 3)} t`,
          },
          {
            label: pick(locale, "التكلفة الإجمالية التقديرية", "Estimated Steel Cost"),
            value: cur(totalCost, locale, preferredCurrency),
          },
          {
            label: pick(locale, "الوزن لكل متر طولي", "Weight per Meter"),
            value: `${fmt(kgPerMeter, locale, 3)} kg/m`,
          },
          {
            label: pick(locale, "وزن السيخ الواحد", "Weight per Bar"),
            value: `${fmt(unitWeightKg, locale, 2)} kg`,
          },
          {
            label: pick(locale, "عدد الأسياخ في الطن", "Bars per Metric Ton"),
            value: `${barsPerTon}`,
          },
        ],
        breakdown: [
          { label: "Net Steel Weight", value: Number(netWeightKg.toFixed(2)), color: "#0ea5e9" },
          { label: "Waste Allowance", value: Number(wasteWeightKg.toFixed(2)), color: "#f59e0b" },
        ],
        schedule: {
          headers: ["Diameter", "kg / m", "Unit (kg)", "Total (kg)", "Tons", "Total Cost"],
          rows: diameters.map((d) => {
            const rM = d / 2000;
            const dKgM = Math.PI * rM * rM * STEEL_DENSITY_KG_M3;
            const dUnit = dKgM * lengthM;
            const dTotal = dUnit * qty * wasteMult;
            const dTons = dTotal / 1000;
            return [
              `Ø${d} mm`,
              fmt(dKgM, locale, 3),
              fmt(dUnit, locale, 2),
              fmt(dTotal, locale, 1),
              fmt(dTons, locale, 3),
              cur(dTons * pricePerTon, locale, preferredCurrency),
            ];
          }),
        },
      };
    },
  },
];
