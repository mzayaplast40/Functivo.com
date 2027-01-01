export type TravelStyle = "budget" | "midRange" | "comfort" | "luxury";
export type SplitMode = "equal" | "weighted" | "custom";

export interface TravelerItem {
  id: string;
  name: string;
  isChild: boolean;
  customSharePct: number;
}

export interface TravelBudgetInput {
  destination: string;
  startDate: string;
  endDate: string;
  manualDaysOverride: number;
  useManualDays: boolean;
  adults: number;
  children: number;
  childDiscountPct: number;
  travelStyle: TravelStyle;
  currency: string;
  localCurrency: string;
  exchangeRateToLocal: number; // 1 budget currency = X local currency
  flightCostPerPerson: number;
  baggageSeatFeesPerPerson: number;
  airportTransfersTotal: number;
  localTransportPerDay: number;
  hotelRatePerNight: number;
  roomsCount: number;
  taxesResortFeesPct: number;
  hotelExtrasPerDay: number;
  foodPerPersonPerDay: number;
  activitiesPerPersonPerDay: number;
  travelInsurancePerPerson: number;
  visasAndEntryFeesTotal: number;
  simAndDataTotal: number;
  shoppingSouvenirsTotal: number;
  tipsAndGratuitiesTotal: number;
  preTripPurchasesTotal: number;
  petHouseSittingTotal: number;
  cardFxMarginPct: number;
  foreignAtmFeeTotal: number;
  bufferPct: number;
  alreadySaved: number;
  savingsYieldPct: number;
  splitMode: SplitMode;
  travelers: TravelerItem[];
  perDiemLodgingBenchmark: number;
  perDiemMealsBenchmark: number;
}

export const TRAVEL_CONSTANTS = {
  lastVerified: "2026-12",
  sourceNote: "Reference benchmarks adapted from GSA per-diem guidelines (FY2026) and global travel style averages. Adjust prices to your destination.",
  styleMultipliers: {
    budget: { hotel: 55, food: 30, activities: 15, transport: 15 },
    midRange: { hotel: 140, food: 75, activities: 40, transport: 35 },
    comfort: { hotel: 280, food: 140, activities: 80, transport: 70 },
    luxury: { hotel: 650, food: 300, activities: 200, transport: 180 },
  },
  defaultPerDiemLodging: 110,
  defaultPerDiemMeals: 68,
} as const;

export const TRAVEL_LIMITS = {
  minDays: 1,
  maxDays: 365,
  minTravelers: 1,
  maxTravelers: 50,
} as const;
