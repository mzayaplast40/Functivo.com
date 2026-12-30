import { type CalculatorDefinition, cur, fmt, num, pick } from "@/lib/calc-suites/types";
import { calculateMonthlyMortgagePayment } from "@/lib/viral/mortgageMath";
import { GASOLINE_CO2_KG_PER_L } from "@/lib/viral/fuelMath";

/**
 * Expansion Series Phase 4 substitute entries (+2 net over N0 = 336 -> 338):
 * Both requested Phase 4 topics (credit-card-payoff, car-ownership-cost) already existed
 * in GLOBAL_CALCULATORS and were upgraded in place. These two zero-collision trending tools
 * are added to Finance (+1) and Travel (+1) respectively:
 * 1. loan-comparison-calculator (category: "finance", tags: ["trending"])
 * 2. road-trip-cost-split (category: "travel", tags: ["trending"])
 */
export const EXPANSION_PHASE4_CALCULATORS: CalculatorDefinition[] = [
  {
    slug: "loan-comparison-calculator",
    category: "finance",
    tags: ["trending"],
    featured: true,
    keywords: [
      "loan comparison calculator",
      "compare two loans",
      "apr vs origination fee",
      "15 vs 30 year loan",
      "monthly payment comparison",
      "true loan apr cost",
    ],
    name: "Loan Comparison & Side-by-Side Offer Calculator",
    nameAr: "حاسبة مقارنة القروض والتمويل جنباً إلى جنب",
    description:
      "Compare two loan offers side by side including APR, loan term, upfront origination fees or points, monthly payment difference, and total interest saved.",
    descriptionAr:
      "قارن بين عرضي قرض جنباً إلى جنب شاملة الفائدة السنوية والمدة والرسوم الإدارية لمعرفة الفارق في القسط الشهري وإجمالي الفوائد.",
    formula: "Total Cost = (Monthly P&I × Months) − Principal + Origination Fees",
    fields: [
      { key: "loanAmount", label: "Loan Principal Amount", labelAr: "مبلغ القرض", defaultValue: 35000, min: 100 },
      { key: "aprA", label: "Offer A — Annual APR (%)", labelAr: "العرض أ — الفائدة السنوية (%)", defaultValue: 6.9, min: 0, max: 50, step: "0.1" },
      { key: "termMonthsA", label: "Offer A — Term (months)", labelAr: "العرض أ — المدة (أشهر)", defaultValue: 60, min: 6, max: 480, step: "6" },
      { key: "feeA", label: "Offer A — Upfront / Origination Fee", labelAr: "العرض أ — الرسوم الإدارية", defaultValue: 250, min: 0 },
      { key: "aprB", label: "Offer B — Annual APR (%)", labelAr: "العرض ب — الفائدة السنوية (%)", defaultValue: 5.4, min: 0, max: 50, step: "0.1" },
      { key: "termMonthsB", label: "Offer B — Term (months)", labelAr: "العرض ب — المدة (أشهر)", defaultValue: 48, min: 6, max: 480, step: "6" },
      { key: "feeB", label: "Offer B — Upfront / Origination Fee", labelAr: "العرض ب — الرسوم الإدارية", defaultValue: 650, min: 0 },
    ],
    examples: [
      {
        slug: "auto-offer-60-vs-48",
        title: "60-Month 6.9% vs. 48-Month 5.4% Offer",
        titleAr: "عرض 60 شهراً بفائدة 6.9% مقابل 48 شهراً بفائدة 5.4%",
        summary: "Shows lower monthly payment vs. $2,200+ lifetime savings on the shorter 48-month offer.",
        summaryAr: "يوضح الفرق بين القسط الشهري الأقل والتوفير الكلي للمدة الأقصر.",
        inputs: { loanAmount: 35000, aprA: 6.9, termMonthsA: 60, feeA: 250, aprB: 5.4, termMonthsB: 48, feeB: 650 },
      },
      {
        slug: "mortgage-30yr-vs-15yr",
        title: "30-Year 6.5% vs. 15-Year 5.75% Mortgage",
        titleAr: "تمويل 30 سنة (6.5%) مقابل 15 سنة (5.75%)",
        summary: "Compare a $250,000 home loan across 360 months vs. 180 months.",
        summaryAr: "مقارنة قرض بقيمة 250,000 على مدى 360 شهراً مقابل 180 شهراً.",
        inputs: { loanAmount: 250000, aprA: 6.5, termMonthsA: 360, feeA: 1500, aprB: 5.75, termMonthsB: 180, feeB: 1500 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const principal = Math.max(100, num(v.loanAmount, 35000));
      const aprA = Math.max(0, Math.min(50, num(v.aprA, 6.9)));
      const monthsA = Math.max(1, Math.min(480, Math.round(num(v.termMonthsA, 60))));
      const feeA = Math.max(0, num(v.feeA, 250));

      const aprB = Math.max(0, Math.min(50, num(v.aprB, 5.4)));
      const monthsB = Math.max(1, Math.min(480, Math.round(num(v.termMonthsB, 48))));
      const feeB = Math.max(0, num(v.feeB, 650));

      const pmtA = calculateMonthlyMortgagePayment(principal, aprA, monthsA / 12);
      const totalPaidA = pmtA * monthsA;
      const intA = Math.max(0, totalPaidA - principal);
      const costA = intA + feeA;

      const pmtB = calculateMonthlyMortgagePayment(principal, aprB, monthsB / 12);
      const totalPaidB = pmtB * monthsB;
      const intB = Math.max(0, totalPaidB - principal);
      const costB = intB + feeB;

      const winner = costA <= costB ? pick(locale, "العرض أ أوفر إجمالياً", "Offer A Cheaper Overall") : pick(locale, "العرض ب أوفر إجمالياً", "Offer B Cheaper Overall");
      const totalSavings = Math.abs(costA - costB);
      const monthlyDiff = pmtB - pmtA;

      return {
        metrics: [
          {
            label: pick(locale, "العرض الأفضل تكلفةً", "Lower Total Cost"),
            value: `${winner} (${cur(totalSavings, locale, pref)})`,
            highlight: true,
          },
          {
            label: pick(locale, "القسط الشهري — العرض أ", "Offer A Monthly Payment"),
            value: cur(pmtA, locale, pref),
          },
          {
            label: pick(locale, "القسط الشهري — العرض ب", "Offer B Monthly Payment"),
            value: cur(pmtB, locale, pref),
          },
          {
            label: pick(locale, "فارق القسط الشهري (ب − أ)", "Monthly Difference (B − A)"),
            value: `${monthlyDiff >= 0 ? "+" : ""}${cur(monthlyDiff, locale, pref)}`,
          },
          {
            label: pick(locale, "إجمالي الفوائد + الرسوم (أ)", "Offer A Total Cost (Int + Fee)"),
            value: cur(costA, locale, pref),
          },
          {
            label: pick(locale, "إجمالي الفوائد + الرسوم (ب)", "Offer B Total Cost (Int + Fee)"),
            value: cur(costB, locale, pref),
          },
        ],
        breakdown: [
          { label: "Offer A Interest + Fees", value: Math.round(costA), color: "#0ea5e9" },
          { label: "Offer B Interest + Fees", value: Math.round(costB), color: "#10b981" },
        ],
        schedule: {
          headers: [
            pick(locale, "المؤشر", "Metric"),
            pick(locale, "العرض أ", "Offer A"),
            pick(locale, "العرض ب", "Offer B"),
          ],
          rows: [
            [pick(locale, "القسط الشهري", "Monthly Payment"), cur(pmtA, locale, pref), cur(pmtB, locale, pref)],
            [pick(locale, "المدة (أشهر)", "Loan Term (mo)"), fmt(monthsA, locale, 0), fmt(monthsB, locale, 0)],
            [pick(locale, "إجمالي الفوائد", "Total Interest"), cur(intA, locale, pref), cur(intB, locale, pref)],
            [pick(locale, "الرسوم الإدارية", "Upfront Fees"), cur(feeA, locale, pref), cur(feeB, locale, pref)],
            [pick(locale, "التكلفة الإجمالية للتمويل", "Total Borrowing Cost"), cur(costA, locale, pref), cur(costB, locale, pref)],
          ],
        },
      };
    },
  },
  {
    slug: "road-trip-cost-split",
    category: "travel",
    tags: ["trending"],
    featured: true,
    keywords: [
      "road trip cost calculator",
      "road trip gas split",
      "carpool trip cost",
      "tolls parking fuel split",
      "driving cost per person",
      "road trip planner",
    ],
    name: "Road Trip Cost, Fuel, Tolls & Group Split Calculator",
    nameAr: "حاسبة تكلفة الرحلة البرية والوقود وتقسيم المصاريف",
    description:
      "Calculate total road trip fuel or charging cost, highway tolls, parking, hotel nights, and exact per-passenger split with or without driver share.",
    descriptionAr:
      "احسب تكلفة الوقود أو الشحن الكهربائي للرحلة البرية والرسوم والمواقف والفنادق ونصيب كل مسافر بدقة.",
    formula: "Trip Cost = (Distance × L/100km ÷ 100 × Price) + Tolls + Lodging;  Per Person = Trip Cost ÷ Paying Travelers",
    fields: [
      { key: "tripKm", label: "Total Driving Distance (km)", labelAr: "إجمالي المسافة (كم)", defaultValue: 920, min: 1 },
      { key: "lPer100", label: "Fuel Consumption (L / 100 km)", labelAr: "استهلاك الوقود (لتر/100 كم)", defaultValue: 7.4, min: 0.5, max: 50, step: "0.1" },
      { key: "fuelPrice", label: "Fuel Price (per Liter)", labelAr: "سعر الوقود (لكل لتر)", defaultValue: 1.45, min: 0, step: "0.05" },
      { key: "tollsParking", label: "Highway Tolls & Parking", labelAr: "رسوم الطرق والمواقف", defaultValue: 48, min: 0 },
      { key: "lodgingFood", label: "Shared Lodging / Snacks", labelAr: "الإقامة والضيافة المشتركة", defaultValue: 220, min: 0 },
      { key: "travelers", label: "Passengers Splitting Cost", labelAr: "عدد المشاركين في التكلفة", defaultValue: 4, min: 1, max: 20, step: "1" },
    ],
    examples: [
      {
        slug: "weekend-roadtrip-920km",
        title: "920 km Weekend Group Road Trip (4 People)",
        titleAr: "رحلة نهاية الأسبوع 920 كم (4 أشخاص)",
        summary: "Splits fuel, tolls, parking, and shared stay evenly across 4 passengers.",
        summaryAr: "توزيع تكلفة الوقود والرسوم والمواقف والإقامة بالتساوي على 4 مسافرين.",
        inputs: { tripKm: 920, lPer100: 7.4, fuelPrice: 1.45, tollsParking: 48, lodgingFood: 220, travelers: 4 },
      },
      {
        slug: "carpool-commute-split",
        title: "300 km Daily/Weekly Carpool Split (3 Riders)",
        titleAr: "مشاركة سيارة لمسافة 300 كم (3 ركاب)",
        summary: "Quick per-rider cost estimate for shared commuter trips.",
        summaryAr: "تقدير سريع لنصيب كل راكب في الرحلات المشتركة.",
        inputs: { tripKm: 300, lPer100: 6.8, fuelPrice: 1.5, tollsParking: 18, lodgingFood: 0, travelers: 3 },
      },
    ],
    compute: (v, locale, _fx, pref) => {
      const km = Math.max(1, num(v.tripKm, 920));
      const l100 = Math.max(0.1, num(v.lPer100, 7.4));
      const price = Math.max(0, num(v.fuelPrice, 1.45));
      const tolls = Math.max(0, num(v.tollsParking, 48));
      const shared = Math.max(0, num(v.lodgingFood, 220));
      const people = Math.max(1, Math.round(num(v.travelers, 4)));

      const fuelLiters = (km * l100) / 100;
      const fuelCost = fuelLiters * price;
      const totalCost = fuelCost + tolls + shared;
      const perPerson = totalCost / people;
      const costPerKm = totalCost / km;
      const co2Kg = fuelLiters * GASOLINE_CO2_KG_PER_L;

      return {
        metrics: [
          {
            label: pick(locale, "التكلفة لكل شخص", "Cost Per Traveler"),
            value: cur(perPerson, locale, pref),
            highlight: true,
          },
          {
            label: pick(locale, "إجمالي تكلفة الرحلة", "Total Road Trip Cost"),
            value: cur(totalCost, locale, pref),
          },
          {
            label: pick(locale, "تكلفة الوقود المقدرة", "Total Fuel Cost"),
            value: cur(fuelCost, locale, pref),
          },
          {
            label: pick(locale, "الكمية المطلوبة (لتر)", "Fuel Needed"),
            value: `${fmt(fuelLiters, locale, 1)} L`,
          },
          {
            label: pick(locale, "التكلفة لكل كيلومتر", "Total Cost per km"),
            value: cur(costPerKm, locale, pref),
          },
          {
            label: pick(locale, "انبعاثات ثاني أكسيد الكربون", "Estimated CO₂"),
            value: `${fmt(co2Kg, locale, 1)} kg`,
          },
        ],
        breakdown: [
          { label: "Fuel Cost", value: Math.round(fuelCost), color: "#f59e0b" },
          { label: "Tolls & Parking", value: Math.round(tolls), color: "#0ea5e9" },
          { label: "Lodging & Shared Costs", value: Math.round(shared), color: "#10b981" },
        ],
        schedule: {
          headers: [
            pick(locale, "المسافرون", "Split Count"),
            pick(locale, "التكلفة للفرد", "Per Person"),
            pick(locale, "الوقود للفرد", "Fuel Only / Person"),
          ],
          rows: [1, 2, 3, 4, 5].map((n) => [
            `${n}`,
            cur(totalCost / n, locale, pref),
            cur(fuelCost / n, locale, pref),
          ]),
        },
      };
    },
  },
];
