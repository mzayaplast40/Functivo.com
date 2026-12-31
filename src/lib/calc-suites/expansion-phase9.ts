import { type CalculatorDefinition, num } from "@/lib/calc-suites/types";
import { getExpansionPhase9Bundle } from "@/i18n/expansion/phase9";
import { formatMoney, DEFAULT_AMENITY_PREMIUMS } from "@/lib/expansion/roommateSplitConfig";
import { calculateRoommateSplit } from "@/lib/expansion/roommateSplitMath";
import { calculatePetOwnership, createPetProfileFromTemplate } from "@/lib/expansion/petCostMath";
import type { DogSizeId, PetTypeId } from "@/lib/expansion/petCostConfig";

/**
 * Expansion Series Phase 9 (+2 net over N0 = 346 -> 348):
 * 1. roommate-rent-utility-split-calculator (category: "practical", tags: ["trending"])
 *    Note: Distinct from existing `bill-splitter` [practical] (restaurant tip & bill splitter, untouched).
 * 2. pet-ownership-monthly-lifetime-cost-calculator (category: "practical", tags: ["trending"])
 *    Note: Distinct from existing `pet-age` [trending] and `dog-chocolate-toxicity` [trending] (untouched).
 */
export const EXPANSION_PHASE9_CALCULATORS: CalculatorDefinition[] = [
  {
    slug: "roommate-rent-utility-split-calculator",
    category: "practical",
    tags: ["trending"],
    featured: true,
    keywords: [
      "roommate rent split calculator",
      "split utilities calculator",
      "rent by bedroom size",
      "who owes whom settlement",
      "fair rent calculator",
      "private bathroom rent premium",
    ],
    name: "Roommate Rent & Utility Split Calculator",
    nameAr: "حاسبة تقسيم الإيجار والفواتير بين الشركاء",
    description:
      "Split rent and utilities fairly across 2–10 roommates with 6 methods, amenity weights, exact cent rounding, settlement transfers, and CSV export.",
    descriptionAr:
      "قسّم الإيجار والفواتير بعدل بين 2–10 شركاء سكن بست طرق، أوزان المزايا، تقريب السنت بدقة، تسوية التحويلات، وتصدير CSV.",
    formula: "share_i = round2_hamilton(Total × weight_i / Σ weight)",
    fields: [
      { key: "totalRent", label: "Total Monthly Rent", labelAr: "إجمالي الإيجار الشهري", defaultValue: 3000, min: 1, max: 1000000 },
      { key: "room1Area", label: "Room 1 Area (ft²)", labelAr: "مساحة الغرفة 1 (قدم²)", defaultValue: 200, min: 1, max: 10000 },
      { key: "room2Area", label: "Room 2 Area (ft²)", labelAr: "مساحة الغرفة 2 (قدم²)", defaultValue: 150, min: 1, max: 10000 },
      { key: "room3Area", label: "Room 3 Area (ft²)", labelAr: "مساحة الغرفة 3 (قدم²)", defaultValue: 150, min: 1, max: 10000 },
      { key: "commonArea", label: "Shared Area (ft²)", labelAr: "المساحة المشتركة (قدم²)", defaultValue: 450, min: 0, max: 10000 },
      { key: "utilitiesTotal", label: "Monthly Utilities", labelAr: "الفواتير الشهرية", defaultValue: 300, min: 0, max: 100000 },
    ],
    examples: [
      {
        slug: "3000-rent-200-150-150",
        title: "3,000 Rent with 200 / 150 / 150 ft² Bedrooms",
        titleAr: "إيجار 3,000 مع غرف 200 / 150 / 150 قدم²",
        summary: "Illustrates exact cent-rounded shares summing to 3,000.00 across Equal, By Size, Private+Shared, and Hybrid methods.",
        summaryAr: "يوضح تقسيم الإيجار بدقة السنت بحيث يطابق المجموع 3,000.00 تماماً.",
        inputs: { totalRent: 3000, room1Area: 200, room2Area: 150, room3Area: 150, commonArea: 450, utilitiesTotal: 300 },
      },
    ],
    compute: (v, locale, _fx, preferredCurrency) => {
      const c = getExpansionPhase9Bundle(locale).roommateSplit;
      const currency = preferredCurrency || "USD";
      const totalRent = Math.max(1, num(v.totalRent, 3000));
      const utilTotal = Math.max(0, num(v.utilitiesTotal, 300));
      const res = calculateRoommateSplit({
        totalRent,
        currency,
        areaUnit: "sqft",
        commonArea: Math.max(0, num(v.commonArea, 450)),
        selectedMethod: "bySize",
        hybridSizeWeightPct: 50,
        daysInMonth: 30,
        rentPaidById: "r1",
        premiums: { ...DEFAULT_AMENITY_PREMIUMS },
        roommates: [
          { id: "r1", name: "Room 1", area: Math.max(1, num(v.room1Area, 200)), privateBath: true, balcony: false, walkInCloset: false, parkingSpot: false, betterView: false, income: 5500, daysPresent: 30 },
          { id: "r2", name: "Room 2", area: Math.max(1, num(v.room2Area, 150)), privateBath: false, balcony: false, walkInCloset: false, parkingSpot: false, betterView: false, income: 4200, daysPresent: 30 },
          { id: "r3", name: "Room 3", area: Math.max(1, num(v.room3Area, 150)), privateBath: false, balcony: false, walkInCloset: false, parkingSpot: false, betterView: false, income: 3800, daysPresent: 30 },
        ],
        utilities: utilTotal > 0 ? [{ id: "u1", type: "electricity", customLabel: "", amount: utilTotal, rule: "equal", paidById: "r2", excludedIds: [], customPcts: {} }] : [],
      });

      return {
        metrics: [
          { label: c.outputs.grandTotal, value: formatMoney(res.grandTotal, currency, locale), highlight: true },
          { label: c.outputs.totalRent, value: formatMoney(res.totalRent, currency, locale) },
          { label: c.outputs.totalUtilities, value: formatMoney(res.totalUtilities, currency, locale) },
          { label: c.outputs.equalPerPerson, value: formatMoney(res.equalTotalPerPerson, currency, locale) },
          { label: c.outputs.fairnessSpread, value: formatMoney(res.fairnessSpreadSelected, currency, locale) },
        ],
      };
    },
  },
  {
    slug: "pet-ownership-monthly-lifetime-cost-calculator",
    category: "practical",
    tags: ["trending"],
    featured: true,
    keywords: [
      "pet ownership cost calculator",
      "cost of owning a dog",
      "cat lifetime cost",
      "pet monthly budget estimator",
      "pet insurance vs reserve",
      "annual vet cost inflation",
    ],
    name: "Pet Ownership Monthly & Lifetime Cost Calculator",
    nameAr: "حاسبة تكلفة تربية الحيوانات الأليفة",
    description:
      "Estimate monthly, first-year, and lifetime pet ownership costs across multiple pets with inflation, discounting, senior vet scaling, and insurance comparison.",
    descriptionAr:
      "قدّر التكلفة الشهرية والسنة الأولى ومدى الحياة للحيوانات الأليفة مع التضخم والخصم وزيادة الرعاية لكبار السن ومقارنة التأمين.",
    formula: "Lifetime = Σ [(monthlyRecurring × 12 + seniorIncrease(y)) × (1 + i)^(y−1) + oneTime_y1]",
    fields: [
      {
        key: "petType",
        label: "Pet Type",
        labelAr: "نوع الحيوان",
        type: "select",
        defaultValue: "dog",
        options: [
          { value: "dog", label: "Dog", labelAr: "كلب" },
          { value: "cat", label: "Cat", labelAr: "قطة" },
          { value: "rabbit", label: "Rabbit", labelAr: "أرنب" },
          { value: "bird", label: "Bird", labelAr: "طائر" },
          { value: "fish", label: "Fish", labelAr: "أسماك" },
          { value: "smallMammal", label: "Small Mammal", labelAr: "ثديي صغير" },
          { value: "reptile", label: "Reptile", labelAr: "زاحف" },
        ],
      },
      {
        key: "dogSize",
        label: "Dog Size",
        labelAr: "حجم الكلب",
        type: "select",
        defaultValue: "medium",
        options: [
          { value: "small", label: "Small", labelAr: "صغير" },
          { value: "medium", label: "Medium", labelAr: "متوسط" },
          { value: "large", label: "Large", labelAr: "كبير" },
          { value: "giant", label: "Giant", labelAr: "عملاق" },
        ],
      },
      { key: "ageNow", label: "Current Age (yr)", labelAr: "العمر الحالي (سنة)", defaultValue: 0, min: 0, max: 40 },
      { key: "lifespan", label: "Expected Lifespan (yr)", labelAr: "العمر المتوقع (سنة)", defaultValue: 12, min: 1, max: 60 },
      { key: "inflationPct", label: "Annual Inflation (%)", labelAr: "التضخم السنوي (%)", defaultValue: 3, min: 0, max: 25, step: "0.5" },
    ],
    examples: [
      {
        slug: "medium-dog-12yr",
        title: "Medium Dog (12-Year Lifetime, 3% Inflation)",
        titleAr: "كلب متوسط (12 سنة، تضخم 3%)",
        summary: "Example budget illustrating setup, monthly care, annual vet, emergency reserve, and senior medical scaling.",
        summaryAr: "مثال ميزانية يوضح التأسيس والمصاريف الشهرية والسنوية واحتياطي الطوارئ.",
        inputs: { petType: "dog", dogSize: "medium", ageNow: 0, lifespan: 12, inflationPct: 3 },
      },
    ],
    compute: (v, locale, _fx, preferredCurrency) => {
      const c = getExpansionPhase9Bundle(locale).petCost;
      const currency = preferredCurrency || "USD";
      const validTypes: PetTypeId[] = ["dog", "cat", "rabbit", "bird", "fish", "smallMammal", "reptile", "custom"];
      const petType: PetTypeId = validTypes.includes(v.petType as PetTypeId) ? (v.petType as PetTypeId) : "dog";
      const validSizes: DogSizeId[] = ["small", "medium", "large", "giant"];
      const dogSize: DogSizeId = validSizes.includes(v.dogSize as DogSizeId) ? (v.dogSize as DogSizeId) : "medium";
      const p = createPetProfileFromTemplate("p1", c.petTypes[petType], petType, dogSize, Math.max(0, num(v.ageNow, 0)));
      p.lifespan = Math.max(0.5, num(v.lifespan, p.lifespan));
      const res = calculatePetOwnership({
        currency,
        inflationPct: Math.max(0, Math.min(25, num(v.inflationPct, 3))),
        discountRatePct: 0,
        uninsuredAnnualReserve: 750,
        pets: [p],
      });

      return {
        metrics: [
          { label: c.outputs.lifetimeNominal, value: formatMoney(res.lifetimeNominal, currency, locale), highlight: true },
          { label: c.outputs.lifetimeReal, value: formatMoney(res.lifetimeReal, currency, locale) },
          { label: c.outputs.monthlyRecurring, value: formatMoney(res.monthlyRecurringTotal, currency, locale) },
          { label: c.outputs.firstYearCost, value: formatMoney(res.firstYearCostNominal, currency, locale) },
          { label: c.outputs.costPerDay, value: formatMoney(res.costPerDayNominal, currency, locale) },
        ],
      };
    },
  },
];
