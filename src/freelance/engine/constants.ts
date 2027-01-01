import type { CurrencyCode, FreelanceInput } from "./types";

export const CALENDAR_WEEKS = 365 / 7; // 52.142857142857146

export const US_WAGE_BASE_2027 = 192300;
export const US_WAGE_BASE_2026 = 184500;

export const DEFAULT_FREELANCE_INPUT: FreelanceInput = {
  currency: "USD",
  mode: "reverse",
  forwardBasis: "hourly",

  // Time & Utilization
  hoursPerWeek: 40,
  daysPerWeek: 5,
  vacationWeeks: 4,
  sickDays: 5,
  publicHolidays: 8,
  nonBillablePct: 25, // 75% utilization
  benchWeeks: 0,

  // Overhead
  monthlySoftware: 150,
  monthlyCoworking: 300,
  monthlyAccounting: 100,
  monthlyMarketing: 200,
  equipmentCost: 2400,
  equipmentLifespanYears: 4,

  // Benefits & Reserves
  annualHealthInsurance: 6000,
  retirementPct: 10,
  benchBufferPct: 5,
  currentCashReserve: 20000,
  baselineLivingNet: 48000,
  dsoDays: 30,

  // Taxes & Fees
  taxMode: "flat",
  incomeTaxEffectivePct: 20,
  seTaxEffectivePct: 14.13,
  healthDeductible: true,
  retirementDeductible: true,
  halfSeDeduction: false, // 0 for flat, true (0.5) in US helper
  usWageBase: US_WAGE_BASE_2027,
  platformFeePct: 0,
  badDebtPct: 0,
  vatMode: "pass_through",
  vatRatePct: 0,

  // Multipliers
  scopeBufferPct: 15,
  rushPct: 25,
  retainerDiscountPct: 10,
  projectRiskPct: 15,
  unbilledOverrunPct: 0,

  // Targets
  targetNetIncome: 80000,
  forwardHourlyRate: 90,
  forwardProjectFee: 15000,
  forwardProjectHours: 120,

  // Salaried Comparison
  employerHealthSharePct: 50,
  employerRetirementMatchPct: 4,
  employeePayrollTaxPct: 7.65,
  employeeIncomeTaxPct: 20,
  compareSalaryOffer: 120000,

  // Solver targets
  solverTargetNet: 80000,
  solverTargetHoursPerWeek: 30,
  solverMarketRate: 75,
};

export const SCENARIO_PRESETS: Record<"soloConsultant" | "marketplaceFreelancer", FreelanceInput> = {
  soloConsultant: {
    ...DEFAULT_FREELANCE_INPUT,
    nonBillablePct: 35, // 65% utilization
    monthlySoftware: 180,
    monthlyCoworking: 250,
    monthlyAccounting: 150,
    monthlyMarketing: 300,
    platformFeePct: 0,
    badDebtPct: 0,
    benchBufferPct: 8,
    retainerDiscountPct: 10,
  },
  marketplaceFreelancer: {
    ...DEFAULT_FREELANCE_INPUT,
    nonBillablePct: 20, // 80% utilization
    monthlySoftware: 100,
    monthlyCoworking: 150,
    monthlyAccounting: 80,
    monthlyMarketing: 50,
    platformFeePct: 10,
    badDebtPct: 1,
    benchBufferPct: 5,
    retainerDiscountPct: 5,
  },
};

export const SUPPORTED_CURRENCIES: {
  code: CurrencyCode;
  symbol: string;
  decimals: number;
  labelEn: string;
  labelAr: string;
}[] = [
  { code: "USD", symbol: "$", decimals: 2, labelEn: "US Dollar ($)", labelAr: "دولار أمريكي ($)" },
  { code: "EUR", symbol: "€", decimals: 2, labelEn: "Euro (€)", labelAr: "يورو (€)" },
  { code: "GBP", symbol: "£", decimals: 2, labelEn: "British Pound (£)", labelAr: "جنيه إسترليني (£)" },
  { code: "SAR", symbol: "SAR", decimals: 2, labelEn: "Saudi Riyal (SAR)", labelAr: "ريال سعودي (SAR)" },
  { code: "AED", symbol: "AED", decimals: 2, labelEn: "UAE Dirham (AED)", labelAr: "درهم إماراتي (AED)" },
  { code: "EGP", symbol: "EGP", decimals: 2, labelEn: "Egyptian Pound (EGP)", labelAr: "جنيه مصري (EGP)" },
  { code: "TRY", symbol: "₺", decimals: 2, labelEn: "Turkish Lira (₺)", labelAr: "ليرة تركية (₺)" },
  { code: "INR", symbol: "₹", decimals: 2, labelEn: "Indian Rupee (₹)", labelAr: "روبية هندية (₹)" },
  { code: "JPY", symbol: "¥", decimals: 0, labelEn: "Japanese Yen (¥)", labelAr: "ين ياباني (¥)" },
  { code: "KRW", symbol: "₩", decimals: 0, labelEn: "South Korean Won (₩)", labelAr: "وون كوري (₩)" },
  { code: "BRL", symbol: "R$", decimals: 2, labelEn: "Brazilian Real (R$)", labelAr: "ريال برازيلي (R$)" },
  { code: "CNY", symbol: "¥", decimals: 2, labelEn: "Chinese Yuan (¥)", labelAr: "يوان صيني (¥)" },
  { code: "CAD", symbol: "CA$", decimals: 2, labelEn: "Canadian Dollar (CA$)", labelAr: "دولار كندي (CA$)" },
  { code: "AUD", symbol: "A$", decimals: 2, labelEn: "Australian Dollar (A$)", labelAr: "دولار أسترالي (A$)" },
  { code: "MXN", symbol: "MX$", decimals: 2, labelEn: "Mexican Peso (MX$)", labelAr: "بيزو مكسيكي (MX$)" },
  { code: "IDR", symbol: "Rp", decimals: 2, labelEn: "Indonesian Rupiah (Rp)", labelAr: "روبية إندونيسية (Rp)" },
  { code: "PKR", symbol: "PKR", decimals: 2, labelEn: "Pakistani Rupee (PKR)", labelAr: "روبية باكستانية (PKR)" },
  { code: "BDT", symbol: "৳", decimals: 2, labelEn: "Bangladeshi Taka (৳)", labelAr: "تاكا بنغلاديشية (৳)" },
  { code: "RUB", symbol: "₽", decimals: 2, labelEn: "Russian Ruble (₽)", labelAr: "روبل روسي (₽)" },
  { code: "CHF", symbol: "CHF", decimals: 2, labelEn: "Swiss Franc (CHF)", labelAr: "فرنك سويسري (CHF)" },
  { code: "NGN", symbol: "₦", decimals: 2, labelEn: "Nigerian Naira (₦)", labelAr: "نايرا نيجيرية (₦)" },
  { code: "ZAR", symbol: "R", decimals: 2, labelEn: "South African Rand (R)", labelAr: "راند جنوب أفريقي (R)" },
];

export const INSIGHT_THRESHOLDS = {
  utilizationLow: 0.55,
  utilizationHigh: 0.85,
  taxAndFeeDragHigh: 0.35,
  platformFeeHigh: 0.15,
  retirementLow: 5,
  vacationLow: 2,
  runwayDangerMonths: 3,
  overheadShareHigh: 0.15,
};
