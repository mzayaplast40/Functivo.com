import { type CalculatorDefinition, num } from "@/lib/calc-suites/types";
import { getExpansionPhase10Bundle } from "@/i18n/expansion/phase10";
import { formatMoney } from "@/lib/expansion/tripSettlerConfig";
import { calculateTripSettlement } from "@/lib/expansion/tripSettlerMath";
import { calculateCarbonFootprint } from "@/lib/expansion/carbonFootprintMath";
import type { DietPresetId, FuelTypeId } from "@/lib/expansion/carbonFootprintConfig";

/**
 * Expansion Series Phase 10 (FINAL, +2 net over N0 = 348 -> 350):
 * 1. group-trip-expense-debt-settler-calculator (category: "travel", tags: ["trending"])
 *    Note: Distinct from existing `travel-budget` [travel] and `road-trip-cost-split` [travel] (kept untouched).
 * 2. personal-carbon-footprint-offset-calculator (category: "energy", tags: ["trending"])
 *    Note: Distinct from existing `carbon-footprint-estimator` [trending] and `fuel-efficiency` [travel] (kept untouched).
 */
export const EXPANSION_PHASE10_CALCULATORS: CalculatorDefinition[] = [
  {
    slug: "group-trip-expense-debt-settler-calculator",
    category: "travel",
    tags: ["trending"],
    featured: true,
    keywords: [
      "group trip expense debt settler calculator",
      "multi currency travel expense splitter",
      "who owes whom minimal transfers",
      "split holiday bills by shares",
      "trip repayment settlement tool",
      "hamilton rounding travel split",
    ],
    name: "Group Trip Expense & Debt Settler",
    nameAr: "حاسبة تقسيم مصاريف الرحلات الجماعية وتسوية الديون",
    description:
      "Track multi-currency group trip expenses across 2–20 travelers with shares, exact amounts, tax/tip, repayments, and simplified settlement transfers.",
    descriptionAr:
      "تتبع مصاريف الرحلة بعملات متعددة لـ 2–20 مسافراً مع قواعد التقسيم والضرائب والدفعات المسددة وأقل عدد تحويلات للتسوية.",
    formula: "B_i = Σ paid_i − Σ share_i (+ repayments_out − repayments_in); Σ B_i = 0",
    fields: [
      { key: "tripDays", label: "Trip Days", labelAr: "أيام الرحلة", defaultValue: 4, min: 1, max: 365 },
      { key: "expenseA", label: "Expense 1 (Paid by A)", labelAr: "مصروف 1 (دفع أ)", defaultValue: 300, min: 0, max: 1000000 },
      { key: "expenseB", label: "Expense 2 (Paid by B)", labelAr: "مصروف 2 (دفع ب)", defaultValue: 120, min: 0, max: 1000000 },
      { key: "expenseC", label: "Expense 3 (Paid by C)", labelAr: "مصروف 3 (دفع ج)", defaultValue: 0, min: 0, max: 1000000 },
      { key: "taxTipPct", label: "Tax / Tip (%)", labelAr: "ضريبة / إكرامية (%)", defaultValue: 0, min: 0, max: 100 },
    ],
    examples: [
      {
        slug: "3-travelers-300-120-0",
        title: "3 Travelers (300 by A, 120 by B, 0 by C)",
        titleAr: "3 مسافرين (300 أ، 120 ب، 0 ج)",
        summary: "Equal split totaling 420: average 140/person, balances +160 / -20 / -140, settled in 2 minimal transfers.",
        summaryAr: "تقسيم متساوٍ بإجمالي 420: متوسط 140 للفرد وتسوية في تحويلين فقط.",
        inputs: { tripDays: 4, expenseA: 300, expenseB: 120, expenseC: 0, taxTipPct: 0 },
      },
    ],
    compute: (v, locale, _fx, preferredCurrency) => {
      const c = getExpansionPhase10Bundle(locale).tripSettler;
      const currency = preferredCurrency || "USD";
      const taxTipPct = Math.max(0, Math.min(100, num(v.taxTipPct, 0)));
      const res = calculateTripSettlement({
        tripName: "Group Trip",
        baseCurrency: currency,
        tripDays: Math.max(1, num(v.tripDays, 4)),
        settlementMode: "minimal",
        travelers: [
          { id: "a", name: "A", defaultShares: 1 },
          { id: "b", name: "B", defaultShares: 1 },
          { id: "c", name: "C", defaultShares: 1 },
        ],
        expenses: [
          {
            id: "e1", description: "Expense A", category: "lodging",
            amount: Math.max(0, num(v.expenseA, 300)), currency, exchangeRate: 1, taxTipPct,
            date: "2026-06-01", multiPayerMode: false, paidById: "a", multiPayers: {},
            splitRule: "equal", excludedIds: [], sharesById: {}, exactById: {}, pctById: {},
          },
          {
            id: "e2", description: "Expense B", category: "food",
            amount: Math.max(0, num(v.expenseB, 120)), currency, exchangeRate: 1, taxTipPct,
            date: "2026-06-02", multiPayerMode: false, paidById: "b", multiPayers: {},
            splitRule: "equal", excludedIds: [], sharesById: {}, exactById: {}, pctById: {},
          },
          {
            id: "e3", description: "Expense C", category: "transport",
            amount: Math.max(0, num(v.expenseC, 0)), currency, exchangeRate: 1, taxTipPct,
            date: "2026-06-03", multiPayerMode: false, paidById: "c", multiPayers: {},
            splitRule: "equal", excludedIds: [], sharesById: {}, exactById: {}, pctById: {},
          },
        ],
        repayments: [],
      });

      return {
        metrics: [
          { label: c.outputs.totalTripCost, value: formatMoney(res.totalTripCost, currency, locale), highlight: true },
          { label: c.outputs.avgPerPerson, value: formatMoney(res.averagePerPerson, currency, locale) },
          { label: c.outputs.dailyAvgPerPerson, value: formatMoney(res.dailyAveragePerPerson, currency, locale) },
          { label: c.outputs.transferCount, value: String(res.transferCount) },
          { label: c.outputs.balanceCheck, value: formatMoney(res.balanceSum, currency, locale) },
        ],
      };
    },
  },
  {
    slug: "personal-carbon-footprint-offset-calculator",
    category: "energy",
    tags: ["trending"],
    featured: true,
    keywords: [
      "personal carbon footprint offset calculator",
      "co2e emissions calculator transport energy food",
      "carbon offset price per tonne",
      "flight radiative forcing calculator",
      "top carbon reduction levers",
      "household electricity grid emission factor",
    ],
    name: "Personal Carbon Footprint & Offset Calculator",
    nameAr: "حاسبة البصمة الكربونية الشخصية والتعويض",
    description:
      "Estimate annual, monthly, and daily CO₂e across transport, home energy, food, and consumption with offset cost, trees equivalent, and top 3 reduction levers.",
    descriptionAr:
      "احسب انبعاثات CO₂e اليومية والشهرية والسنوية للنقل والطاقة والطعام والاستهلاك مع تكلفة التعويض وأفضل 3 إجراءات للتقليل.",
    formula: "Total CO₂e = (Transport + Home Energy/Household + Food×(1+waste) + Consumption) / 1000 [t/yr]",
    fields: [
      { key: "carKmYr", label: "Car Distance (km/yr)", labelAr: "مسافة السيارة (كم/سنة)", defaultValue: 8000, min: 0, max: 300000 },
      {
        key: "fuelType",
        label: "Fuel Type",
        labelAr: "نوع الوقود",
        type: "select",
        defaultValue: "petrol",
        options: [
          { value: "petrol", label: "Petrol", labelAr: "بنزين" },
          { value: "diesel", label: "Diesel", labelAr: "ديزل" },
          { value: "hybrid", label: "Hybrid", labelAr: "هجين" },
          { value: "electric", label: "Electric (EV)", labelAr: "كهربائية" },
          { value: "none", label: "No Car", labelAr: "بدون سيارة" },
        ],
      },
      { key: "elecKwhMo", label: "Electricity (kWh/mo)", labelAr: "الكهرباء (kWh/شهر)", defaultValue: 250, min: 0, max: 20000 },
      { key: "gridFactor", label: "Grid Factor (kg CO₂e/kWh)", labelAr: "معامل الشبكة", defaultValue: 0.48, min: 0, max: 2, step: "0.01" },
      {
        key: "dietPreset",
        label: "Diet Type",
        labelAr: "النظام الغذائي",
        type: "select",
        defaultValue: "average",
        options: [
          { value: "vegan", label: "Vegan", labelAr: "نباتي صرف" },
          { value: "vegetarian", label: "Vegetarian", labelAr: "نباتي" },
          { value: "pescatarian", label: "Pescatarian", labelAr: "نباتي وأسماك" },
          { value: "average", label: "Average", labelAr: "متوسط" },
          { value: "highMeat", label: "High Meat", labelAr: "غني باللحوم" },
        ],
      },
      { key: "offsetPrice", label: "Offset Price / tonne", labelAr: "سعر التعويض / طن", defaultValue: 35, min: 0, max: 1000 },
    ],
    examples: [
      {
        slug: "8000km-petrol-250kwh-average",
        title: "8,000 km Petrol, 250 kWh/mo (0.48), Average Diet",
        titleAr: "8,000 كم بنزين، 250 kWh/شهر (0.48)، غذاء متوسط",
        summary: "Illustrates combined car, electricity, and diet emissions with offset estimate and reduction levers.",
        summaryAr: "يوضح إجمالي انبعاثات السيارة والكهرباء والغذاء وتكلفة التعويض.",
        inputs: { carKmYr: 8000, fuelType: "petrol", elecKwhMo: 250, gridFactor: 0.48, dietPreset: "average", offsetPrice: 35 },
      },
    ],
    compute: (v, locale, _fx, preferredCurrency) => {
      const c = getExpansionPhase10Bundle(locale).carbonFootprint;
      const currency = preferredCurrency || "USD";
      const validFuels: FuelTypeId[] = ["petrol", "diesel", "hybrid", "electric", "none"];
      const fuelType: FuelTypeId = validFuels.includes(v.fuelType as FuelTypeId) ? (v.fuelType as FuelTypeId) : "petrol";
      const validDiets: DietPresetId[] = ["vegan", "vegetarian", "pescatarian", "average", "highMeat"];
      const dietPreset: DietPresetId = validDiets.includes(v.dietPreset as DietPresetId) ? (v.dietPreset as DietPresetId) : "average";

      const res = calculateCarbonFootprint({
        currency,
        displayPeriod: "yearly",
        distanceUnit: "km",
        carDistancePerYear: Math.max(0, num(v.carKmYr, 8000)),
        fuelType,
        customFactorKgPerKm: 0,
        evKwhPerKm: 0.18,
        carPassengers: 1,
        busKmPerYear: 0,
        trainKmPerYear: 0,
        metroKmPerYear: 0,
        shortHaulFlightsPerYear: 0,
        mediumHaulFlightsPerYear: 0,
        longHaulFlightsPerYear: 0,
        flightClass: "economy",
        includeRadiativeForcing: false,
        electricityKwhPerMonth: Math.max(0, num(v.elecKwhMo, 250)),
        gridPresetId: "world",
        gridFactorKgPerKwh: Math.max(0, num(v.gridFactor, 0.48)),
        renewablePct: 0,
        naturalGasKwhPerMonth: 0,
        householdSize: 1,
        useDetailedFood: false,
        dietPreset,
        foodKgPerWeek: { beef: 0.4, lamb: 0, pork: 0.3, chicken: 0.7, fish: 0.2, dairy: 1.5, eggs: 0.3, plantFoods: 4.5 },
        foodWastePct: 0,
        shoppingSpendPerMonth: 0,
        recyclingLevel: "average",
        offsetPricePerTonne: Math.max(0, num(v.offsetPrice, 35)),
        offsetType: "renewables",
        personalTargetReductionPct: 25,
        referenceRegion: "world",
      });

      return {
        metrics: [
          { label: c.outputs.totalAnnual, value: `${res.totalTonnesPerYear.toFixed(2)} ${c.outputs.tonnesUnit}`, highlight: true },
          { label: c.outputs.totalMonthly, value: `${res.totalKgPerMonth.toFixed(0)} ${c.outputs.kgUnit}` },
          { label: c.outputs.totalDaily, value: `${res.totalKgPerDay.toFixed(1)} ${c.outputs.kgUnit}` },
          { label: c.outputs.offsetCostYr, value: formatMoney(res.offsetCostPerYear, currency, locale) },
          { label: c.outputs.treesEquivalent, value: `${Math.round(res.treesEquivalentPerYear)}` },
        ],
      };
    },
  },
];
