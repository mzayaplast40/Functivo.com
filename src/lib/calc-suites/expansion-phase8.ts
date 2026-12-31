import { type CalculatorDefinition, fmt, num } from "@/lib/calc-suites/types";
import { getExpansionPhase8Bundle } from "@/i18n/expansion/phase8";
import { calculateBtuAcSizing } from "@/lib/expansion/btuAcMath";
import { calculateBatteryBank, formatRuntimeDHM } from "@/lib/expansion/batteryBankMath";
import type { ClimateZoneLevel, GlazingType, InsulationLevel, SunExposureLevel } from "@/lib/expansion/btuAcConfig";
import type { BatteryChemistryId } from "@/lib/expansion/batteryBankConfig";

/**
 * Expansion Series Phase 8 (+2 net over N0 = 344 -> 346):
 * 1. btu-room-air-conditioner-sizing-calculator (category: "energy", tags: ["trending"])
 *    Note: Distinct from existing `btu-ac-sizing` [construction] (kept untouched).
 * 2. battery-bank-capacity-backup-runtime-calculator (category: "energy", tags: ["trending"])
 *    Note: Distinct from existing `battery-capacity`, `battery-runtime`, `solar-battery-bank`,
 *    `inverter-sizing` [energy] and `battery-charging-time` [tech] (all kept untouched).
 */
export const EXPANSION_PHASE8_CALCULATORS: CalculatorDefinition[] = [
  {
    slug: "btu-room-air-conditioner-sizing-calculator",
    category: "energy",
    tags: ["trending"],
    featured: true,
    keywords: [
      "btu room air conditioner sizing calculator",
      "ac sizing calculator btu kw tons",
      "room cooling load calculator",
      "air conditioner eer running cost",
      "oversized ac short cycling warning",
      "hvac btu estimator",
    ],
    name: "BTU Room Air Conditioner Sizing Calculator",
    nameAr: "حاسبة حجم مكيف الغرفة (BTU)",
    description:
      "Estimate room AC cooling load in BTU/h, kW, and tons with insulation, sun, glazing, ceiling, climate, running cost, and oversizing alerts.",
    descriptionAr:
      "احسب حمل التبريد بوحدة BTU/س وkW وطن مع مراعاة العزل والشمس والنوافذ والسقف والمناخ وتكلفة التشغيل وتنبيه زيادة الحجم.",
    formula: "BTU/h = (ft² × 20 × h/8 × sun × ins × climate) + window + extraOcc×600 + kitchen + W×3.412",
    fields: [
      { key: "areaValue", label: "Room Area (ft²)", labelAr: "مساحة الغرفة (قدم²)", defaultValue: 300, min: 20, max: 20000 },
      { key: "ceilingHeight", label: "Ceiling Height (ft)", labelAr: "ارتفاع السقف (قدم)", defaultValue: 8, min: 6, max: 30, step: "0.5" },
      {
        key: "insulation",
        label: "Insulation Quality",
        labelAr: "جودة العزل",
        type: "select",
        defaultValue: "average",
        options: [
          { value: "poor", label: "Poor (+15%)", labelAr: "ضعيف (+15%)" },
          { value: "average", label: "Average (Base)", labelAr: "متوسط" },
          { value: "good", label: "Good (−10%)", labelAr: "جيد (−10%)" },
        ],
      },
      {
        key: "sunExposure",
        label: "Sun Exposure",
        labelAr: "التعرض للشمس",
        type: "select",
        defaultValue: "average",
        options: [
          { value: "shaded", label: "Heavily Shaded (−10%)", labelAr: "ظليل (−10%)" },
          { value: "average", label: "Average (Base)", labelAr: "متوسط" },
          { value: "sunny", label: "Very Sunny (+10%)", labelAr: "مشمس (+10%)" },
        ],
      },
      {
        key: "climateZone",
        label: "Climate Zone",
        labelAr: "المنطقة المناخية",
        type: "select",
        defaultValue: "moderate",
        options: [
          { value: "mild", label: "Mild (−5%)", labelAr: "لطيف (−5%)" },
          { value: "moderate", label: "Moderate (Base)", labelAr: "معتدل" },
          { value: "hot", label: "Hot (+10%)", labelAr: "حار (+10%)" },
        ],
      },
      { key: "occupants", label: "Occupants", labelAr: "عدد الأشخاص", defaultValue: 2, min: 0, max: 100 },
      { key: "equipmentWatts", label: "Equipment Heat (W)", labelAr: "حرارة الأجهزة (واط)", defaultValue: 0, min: 0, max: 50000 },
      { key: "eer", label: "Unit EER", labelAr: "كفاءة EER", defaultValue: 11, min: 4, max: 35, step: "0.5" },
      { key: "hoursPerDay", label: "Hours / Day", labelAr: "ساعات التشغيل / يوم", defaultValue: 8, min: 0, max: 24 },
      { key: "electricityPricePerKwh", label: "Electricity / kWh ($)", labelAr: "سعر الكهرباء / kWh", defaultValue: 0.15, min: 0, max: 10, step: "0.01" },
    ],
    examples: [
      {
        slug: "300sqft-average-room",
        title: "300 ft² Average Bedroom (8 ft Ceiling, 2 Occupants)",
        titleAr: "غرفة نوم 300 قدم² (سقف 8 قدم، شخصان)",
        summary: "Baseline 6,000 BTU/h (1.76 kW / 0.50 ton), exact match to standard 6,000 BTU unit.",
        summaryAr: "أساس 6,000 BTU/س (1.76 kW / 0.50 طن)، مطابق تماماً للمقاس القياسي.",
        inputs: { areaValue: 300, ceilingHeight: 8, insulation: "average", sunExposure: "average", climateZone: "moderate", occupants: 2, equipmentWatts: 0, eer: 11, hoursPerDay: 8, electricityPricePerKwh: 0.15 },
      },
      {
        slug: "500sqft-sunny-hot-room",
        title: "500 ft² Sunny Living Room in Hot Climate",
        titleAr: "صالة 500 قدم² مشمسة في مناخ حار",
        summary: "Higher cooling load illustrating insulation, sun, climate, and occupant adjustments.",
        summaryAr: "حمل تبريد أعلى يوضح تأثير الشمس والمناخ والعزل.",
        inputs: { areaValue: 500, ceilingHeight: 10, insulation: "poor", sunExposure: "sunny", climateZone: "hot", occupants: 4, equipmentWatts: 300, eer: 11, hoursPerDay: 10, electricityPricePerKwh: 0.15 },
      },
    ],
    compute: (v, locale) => {
      const c = getExpansionPhase8Bundle(locale).btuAc;
      const ins: InsulationLevel = v.insulation === "poor" || v.insulation === "good" ? v.insulation : "average";
      const sun: SunExposureLevel = v.sunExposure === "shaded" || v.sunExposure === "sunny" ? v.sunExposure : "average";
      const clim: ClimateZoneLevel = v.climateZone === "mild" || v.climateZone === "hot" ? v.climateZone : "moderate";
      const res = calculateBtuAcSizing({
        unitMode: "imperial",
        areaInputMode: "direct",
        areaValue: Math.max(20, Math.min(20000, num(v.areaValue, 300))),
        lengthValue: 20,
        widthValue: 15,
        ceilingHeight: Math.max(6, Math.min(30, num(v.ceilingHeight, 8))),
        insulation: ins,
        sunExposure: sun,
        climateZone: clim,
        windowAreaPct: 0,
        glazingType: "double" as GlazingType,
        occupants: Math.max(0, Math.min(100, num(v.occupants, 2))),
        hasKitchen: false,
        equipmentWatts: Math.max(0, Math.min(50000, num(v.equipmentWatts, 0))),
        eer: Math.max(4, Math.min(35, num(v.eer, 11))),
        electricityPricePerKwh: Math.max(0, Math.min(10, num(v.electricityPricePerKwh, 0.15))),
        hoursPerDay: Math.max(0, Math.min(24, num(v.hoursPerDay, 8))),
      });

      return {
        metrics: [
          { label: c.outputs.requiredBtu, value: `${fmt(res.requiredBtu, locale, 0)} BTU/h`, highlight: true },
          { label: c.outputs.recommendedSize, value: `${fmt(res.recommendedSizeBtu, locale, 0)} BTU/h` },
          { label: c.outputs.coolingPowerKw, value: `${fmt(res.requiredKw, locale, 2)} kW` },
          { label: c.outputs.coolingTons, value: `${fmt(res.requiredTons, locale, 2)} ton` },
          { label: c.outputs.dailyCost, value: `$${fmt(res.dailyCost, locale, 2)} (${fmt(res.dailyKwh, locale, 2)} kWh)` },
          { label: c.outputs.monthlyCost, value: `$${fmt(res.monthlyCost, locale, 2)}` },
        ],
      };
    },
  },
  {
    slug: "battery-bank-capacity-backup-runtime-calculator",
    category: "energy",
    tags: ["trending"],
    featured: true,
    keywords: [
      "battery bank capacity backup runtime calculator",
      "lifepo4 agm battery runtime calculator",
      "peukert battery runtime",
      "off grid battery sizing ah wh",
      "ups inverter backup duration",
      "solar battery bank balance",
    ],
    name: "Battery Bank Capacity & Backup Runtime Calculator",
    nameAr: "حاسبة سعة بنك البطاريات ومدة التشغيل",
    description:
      "Calculate backup runtime or required LiFePO4/lead-acid battery bank size with Peukert exponent, DoD, inverter efficiency, appliances, and solar.",
    descriptionAr:
      "احسب مدة التشغيل الاحتياطي أو حجم بنك بطاريات LiFePO4/الرصاص مع معامل بيوكيرت وعمق التفريغ وكفاءة العاكس والطاقة الشمسية.",
    formula: "Runtime = (V × Ah × DoD × (1−aging) × Peukert × η) ÷ (Load + Standby)",
    fields: [
      {
        key: "chemistry",
        label: "Battery Chemistry",
        labelAr: "كيمياء البطارية",
        type: "select",
        defaultValue: "lifepo4",
        options: [
          { value: "lifepo4", label: "LiFePO₄ (90% DoD, k=1.00)", labelAr: "LiFePO₄" },
          { value: "liIon", label: "Lithium-Ion (85% DoD, k=1.00)", labelAr: "ليثيوم أيون" },
          { value: "agm", label: "AGM (50% DoD, k=1.15)", labelAr: "AGM" },
          { value: "gel", label: "Gel (50% DoD, k=1.18)", labelAr: "جل Gel" },
          { value: "flooded", label: "Flooded (50% DoD, k=1.25)", labelAr: "رصاص مغمور" },
        ],
      },
      { key: "nominalVoltage", label: "Nominal Voltage (V)", labelAr: "الجهد الاسمي (V)", defaultValue: 12.8, min: 1, max: 1000, step: "0.1" },
      { key: "capacityPerBattery", label: "Capacity / Battery (Ah)", labelAr: "السعة لكل بطارية (Ah)", defaultValue: 100, min: 0.1, max: 100000 },
      { key: "seriesCount", label: "Series Count (S)", labelAr: "عدد التوالي (S)", defaultValue: 1, min: 1, max: 100 },
      { key: "parallelCount", label: "Parallel Count (P)", labelAr: "عدد التوازي (P)", defaultValue: 1, min: 1, max: 100 },
      { key: "totalLoadWatts", label: "Continuous Load (W)", labelAr: "الحمل المستمر (واط)", defaultValue: 200, min: 0, max: 100000 },
      { key: "dodPct", label: "Usable DoD (%)", labelAr: "عمق التفريغ (%)", defaultValue: 90, min: 10, max: 100 },
      { key: "inverterEfficiencyPct", label: "Inverter Efficiency (%)", labelAr: "كفاءة العاكس (%)", defaultValue: 90, min: 80, max: 98 },
      { key: "standbyWatts", label: "Standby Draw (W)", labelAr: "الاستهلاك الخامل (واط)", defaultValue: 0, min: 0, max: 5000 },
    ],
    examples: [
      {
        slug: "12v-100ah-lifepo4-200w",
        title: "12.8 V 100 Ah LiFePO₄, 90% DoD, 200 W Load",
        titleAr: "بطارية LiFePO4 سعة 12.8V 100Ah وحمل 200 واط",
        summary: "1,152 Wh usable delivering ~5h 11m at 90% inverter efficiency.",
        summaryAr: "طاقة مفيدة 1,152 واط-ساعة تعطي نحو 5س 11د بكفاءة 90%.",
        inputs: { chemistry: "lifepo4", nominalVoltage: 12.8, capacityPerBattery: 100, seriesCount: 1, parallelCount: 1, totalLoadWatts: 200, dodPct: 90, inverterEfficiencyPct: 90, standbyWatts: 0 },
      },
      {
        slug: "48v-200ah-agm-vs-lifepo4",
        title: "48 V 200 Ah AGM Bank (50% DoD, Peukert 1.15)",
        titleAr: "بنك 48V 200Ah من AGM مع معامل بيوكيرت 1.15",
        summary: "Illustrates lower usable capacity and Peukert impact under heavier draw.",
        summaryAr: "يوضح انخفاض السعة المفيدة وتأثير بيوكيرت مع السحب الأعلى.",
        inputs: { chemistry: "agm", nominalVoltage: 12, capacityPerBattery: 100, seriesCount: 4, parallelCount: 2, totalLoadWatts: 800, dodPct: 50, inverterEfficiencyPct: 90, standbyWatts: 15 },
      },
    ],
    compute: (v, locale) => {
      const c = getExpansionPhase8Bundle(locale).batteryBank;
      const chem: BatteryChemistryId =
        v.chemistry === "liIon" || v.chemistry === "agm" || v.chemistry === "gel" || v.chemistry === "flooded"
          ? v.chemistry
          : "lifepo4";
      const peukert = chem === "agm" ? 1.15 : chem === "gel" ? 1.18 : chem === "flooded" ? 1.25 : 1.0;
      const res = calculateBatteryBank({
        mode: "runtime",
        chemistry: chem,
        dodPct: Math.max(10, Math.min(100, num(v.dodPct, 90))),
        peukertExponent: peukert,
        nominalVoltage: Math.max(1, Math.min(1000, num(v.nominalVoltage, 12.8))),
        capacityUnit: "Ah",
        capacityPerBattery: Math.max(0.1, Math.min(100000, num(v.capacityPerBattery, 100))),
        seriesCount: Math.max(1, Math.min(100, num(v.seriesCount, 1))),
        parallelCount: Math.max(1, Math.min(100, num(v.parallelCount, 1))),
        loadMode: "watts",
        totalLoadWatts: Math.max(0, Math.min(100000, num(v.totalLoadWatts, 200))),
        appliances: [],
        inverterEfficiencyPct: Math.max(80, Math.min(98, num(v.inverterEfficiencyPct, 90))),
        standbyWatts: Math.max(0, Math.min(5000, num(v.standbyWatts, 0))),
        agingDeratingPct: 0,
        targetHours: 8,
        autonomyDays: 1,
        safetyMarginPct: 20,
        solarWatts: 0,
        sunHours: 4,
      });

      return {
        metrics: [
          { label: c.outputs.estimatedRuntime, value: formatRuntimeDHM(res.runtimeHours), highlight: true },
          { label: c.outputs.usableEnergy, value: `${fmt(res.usableWh, locale, 0)} Wh` },
          { label: c.outputs.nominalEnergy, value: `${fmt(res.nominalWh, locale, 0)} Wh` },
          { label: c.outputs.bankConfig, value: `${fmt(res.bankVoltage, locale, 1)} V / ${fmt(res.bankAh, locale, 0)} Ah` },
          { label: c.outputs.currentDraw, value: `${fmt(res.currentDrawA, locale, 1)} A (${fmt(res.cRate, locale, 2)}C)` },
          { label: c.outputs.autonomyActual, value: `${fmt(res.autonomyDaysActual, locale, 2)} d` },
        ],
      };
    },
  },
];
