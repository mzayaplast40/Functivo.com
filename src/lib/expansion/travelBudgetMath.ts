import { TravelBudgetInput } from "@/lib/expansion/travelBudgetConfig";

export interface CategoryExpenseRow {
  categoryKey: string;
  label: string;
  amount: number;
  sharePct: number;
}

export interface TravelerSplitRow {
  id: string;
  name: string;
  isChild: boolean;
  shareAmount: number;
  sharePct: number;
}

export interface DailySpendingPoint {
  dayIndex: number;
  dateStr: string;
  cumulativeCost: number;
  savingsAccumulated: number;
}

export interface TravelBudgetResult {
  ok: boolean;
  errors: string[];
  days: number;
  nights: number;
  totalTravelers: number;
  flightTotal: number;
  lodgingTotal: number;
  foodTotal: number;
  activitiesTotal: number;
  localTransportTotal: number;
  insuranceTotal: number;
  miscTotal: number;
  fxFeesTotal: number;
  cardPaidSubtotal: number;
  subtotal: number;
  contingencyAmount: number;
  grandTotal: number;
  costPerDay: number;
  costPerPerson: number;
  costPerPersonPerDay: number;
  monthlySavingNeeded: number;
  categories: CategoryExpenseRow[];
  travelerSplits: TravelerSplitRow[];
  dailySeries: DailySpendingPoint[];
}

export function parseDateToDays(dateStr: string): number {
  const parts = dateStr.split("-").map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return NaN;
  const d = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  return Math.floor(d.getTime() / 86400000);
}

export function calculateTravelBudget(input: TravelBudgetInput): TravelBudgetResult {
  const errors: string[] = [];

  // Compute days and nights
  let days = 7;
  let nights = 6;
  if (input.useManualDays) {
    days = Math.max(1, input.manualDaysOverride);
    nights = Math.max(0, days - 1);
  } else {
    const d0 = parseDateToDays(input.startDate);
    const d1 = parseDateToDays(input.endDate);
    if (!isNaN(d0) && !isNaN(d1) && d1 >= d0) {
      days = Math.max(1, d1 - d0 + 1);
      nights = Math.max(0, days - 1);
    } else if (!isNaN(d0) && !isNaN(d1) && d1 < d0) {
      errors.push("endDateBeforeStartDate");
    }
  }

  const adults = Math.max(1, input.adults);
  const children = Math.max(0, input.children);
  const totalTravelers = adults + children;
  const childDiscount = Math.max(0, Math.min(100, input.childDiscountPct)) / 100;
  const equivalentAdults = adults + children * (1 - childDiscount);

  // 1. Flights / Transport
  const flightPerAdult = Math.max(0, input.flightCostPerPerson);
  const flightPerChild = flightPerAdult * (1 - childDiscount);
  const baggagePerPerson = Math.max(0, input.baggageSeatFeesPerPerson);
  const flightTotal = (adults * flightPerAdult + children * flightPerChild + totalTravelers * baggagePerPerson) + Math.max(0, input.airportTransfersTotal);

  // 2. Lodging
  const roomRate = Math.max(0, input.hotelRatePerNight);
  const rooms = Math.max(1, input.roomsCount);
  const taxesPct = Math.max(0, input.taxesResortFeesPct) / 100;
  const hotelExtras = Math.max(0, input.hotelExtrasPerDay) * nights * rooms;
  const lodgingTotal = (nights * roomRate * rooms * (1 + taxesPct)) + hotelExtras;

  // 3. Food
  const foodPerDay = Math.max(0, input.foodPerPersonPerDay);
  const foodTotal = days * totalTravelers * foodPerDay;

  // 4. Activities
  const actPerDay = Math.max(0, input.activitiesPerPersonPerDay);
  const activitiesTotal = days * totalTravelers * actPerDay;

  // 5. Local Transport
  const localTransportTotal = days * Math.max(0, input.localTransportPerDay);

  // 6. Insurance
  const insurancePerPerson = Math.max(0, input.travelInsurancePerPerson);
  const insuranceTotal = totalTravelers * insurancePerPerson;

  // 7. Misc
  const miscTotal =
    Math.max(0, input.visasAndEntryFeesTotal) +
    Math.max(0, input.simAndDataTotal) +
    Math.max(0, input.shoppingSouvenirsTotal) +
    Math.max(0, input.tipsAndGratuitiesTotal) +
    Math.max(0, input.preTripPurchasesTotal) +
    Math.max(0, input.petHouseSittingTotal);

  // 8. Card & FX Fees (assume hotel, food, shopping, activities are card-paid)
  const cardPaidSubtotal = lodgingTotal + foodTotal * 0.5 + activitiesTotal + Math.max(0, input.shoppingSouvenirsTotal);
  const fxMargin = Math.max(0, input.cardFxMarginPct) / 100;
  const atmFee = Math.max(0, input.foreignAtmFeeTotal);
  const fxFeesTotal = cardPaidSubtotal * fxMargin + atmFee;

  const subtotal = flightTotal + lodgingTotal + foodTotal + activitiesTotal + localTransportTotal + insuranceTotal + miscTotal + fxFeesTotal;
  const buffer = Math.max(0, Math.min(100, input.bufferPct)) / 100;
  const contingencyAmount = subtotal * buffer;
  const grandTotal = subtotal + contingencyAmount;

  const costPerDay = days > 0 ? grandTotal / days : 0;
  const costPerPerson = totalTravelers > 0 ? grandTotal / totalTravelers : 0;
  const costPerPersonPerDay = (days > 0 && totalTravelers > 0) ? grandTotal / (days * totalTravelers) : 0;

  // Savings plan
  const alreadySaved = Math.max(0, input.alreadySaved);
  const remainingNeeded = Math.max(0, grandTotal - alreadySaved);
  // Assume months until departure based on days roughly or min 1 month
  const monthsUntilDeparture = Math.max(1, Math.round(days / 30));
  const yieldMonthly = Math.max(0, input.savingsYieldPct) / 100 / 12;
  let monthlySavingNeeded = 0;
  if (yieldMonthly > 0) {
    monthlySavingNeeded = (remainingNeeded * yieldMonthly) / (Math.pow(1 + yieldMonthly, monthsUntilDeparture) - 1);
  } else {
    monthlySavingNeeded = remainingNeeded / monthsUntilDeparture;
  }

  // Categories Breakdown
  const catRaw = [
    { key: "flights", label: "Flights & Transport", amount: flightTotal },
    { key: "lodging", label: "Accommodation", amount: lodgingTotal },
    { key: "food", label: "Food & Dining", amount: foodTotal },
    { key: "activities", label: "Activities & Tours", amount: activitiesTotal },
    { key: "localTransport", label: "Local Transit", amount: localTransportTotal },
    { key: "insurance", label: "Insurance & Visas", amount: insuranceTotal + miscTotal },
    { key: "fxFees", label: "FX & Card Fees", amount: fxFeesTotal },
  ];

  const categories: CategoryExpenseRow[] = catRaw.map((c) => ({
    categoryKey: c.key,
    label: c.label,
    amount: c.amount,
    sharePct: subtotal > 0 ? (c.amount / subtotal) * 100 : 0,
  }));

  // Traveler Splits with Largest-Remainder Rounding
  const travelersList = input.travelers.slice(0, totalTravelers);
  const defaultTravelers =
    travelersList.length > 0
      ? travelersList
      : Array.from({ length: totalTravelers }, (_, i) => ({
          id: `tr-${i + 1}`,
          name: i < adults ? `Adult ${i + 1}` : `Child ${i + 1 - adults}`,
          isChild: i >= adults,
          customSharePct: 0,
        }));

  let rawSplits: { id: string; name: string; isChild: boolean; rawShare: number }[] = [];
  if (input.splitMode === "equal") {
    const share = grandTotal / totalTravelers;
    rawSplits = defaultTravelers.map((t) => ({ ...t, rawShare: share }));
  } else if (input.splitMode === "weighted") {
    const totalWeight = defaultTravelers.reduce(
      (acc, t) => acc + (t.isChild ? (1 - childDiscount) : 1.0),
      0
    );
    rawSplits = defaultTravelers.map((t) => {
      const w = t.isChild ? (1 - childDiscount) : 1.0;
      const share = totalWeight > 0 ? (grandTotal * w) / totalWeight : grandTotal / totalTravelers;
      return { ...t, rawShare: share };
    });
  } else {
    // Custom share
    const totalCustom = defaultTravelers.reduce((acc, t) => acc + Math.max(0, t.customSharePct), 0);
    rawSplits = defaultTravelers.map((t) => {
      const p = totalCustom > 0 ? Math.max(0, t.customSharePct) / totalCustom : 1 / totalTravelers;
      return { ...t, rawShare: grandTotal * p };
    });
  }

  // Largest-remainder rounding
  const floorShares = rawSplits.map((s) => ({
    ...s,
    floorVal: Math.floor(s.rawShare * 100) / 100,
    remainder: (s.rawShare * 100) % 1,
  }));
  const sumFloors = floorShares.reduce((acc, s) => acc + s.floorVal, 0);
  let diffCents = Math.round((grandTotal - sumFloors) * 100);

  floorShares.sort((a, b) => b.remainder - a.remainder);
  const finalSplitsMap = new Map<string, number>();
  floorShares.forEach((s, idx) => {
    let amt = s.floorVal;
    if (idx < diffCents) {
      amt += 0.01;
    }
    finalSplitsMap.set(s.id, Math.round(amt * 100) / 100);
  });

  const travelerSplits: TravelerSplitRow[] = defaultTravelers.map((t) => {
    const amt = finalSplitsMap.get(t.id) || 0;
    return {
      id: t.id,
      name: t.name,
      isChild: t.isChild,
      shareAmount: amt,
      sharePct: grandTotal > 0 ? (amt / grandTotal) * 100 : 0,
    };
  });

  // Daily cumulative spending series for LiveLineChart
  const dailySeries: DailySpendingPoint[] = [];
  let runningCost = flightTotal + insuranceTotal + miscTotal; // one-offs on day 1
  const dailyRecurring = (lodgingTotal / days) + (foodTotal / days) + (activitiesTotal / days) + (localTransportTotal / days) + (fxFeesTotal / days) + (contingencyAmount / days);

  for (let d = 1; d <= Math.min(days, 60); d++) {
    if (d > 1) runningCost += dailyRecurring;
    dailySeries.push({
      dayIndex: d,
      dateStr: `Day ${d}`,
      cumulativeCost: Math.round(runningCost),
      savingsAccumulated: Math.round(alreadySaved + monthlySavingNeeded * (d / Math.max(1, days))),
    });
  }

  return {
    ok: true,
    errors,
    days,
    nights,
    totalTravelers,
    flightTotal,
    lodgingTotal,
    foodTotal,
    activitiesTotal,
    localTransportTotal,
    insuranceTotal,
    miscTotal,
    fxFeesTotal,
    cardPaidSubtotal,
    subtotal,
    contingencyAmount,
    grandTotal,
    costPerDay,
    costPerPerson,
    costPerPersonPerDay,
    monthlySavingNeeded,
    categories,
    travelerSplits,
    dailySeries,
  };
}
