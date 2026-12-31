import {
  allocateLargestRemainder,
  DEFAULT_AMENITY_PREMIUMS,
  round2,
  SQFT_PER_SQM,
  type AmenityPremiums,
  type AreaUnit,
  type SplitMethodId,
  type UtilityRuleId,
  type UtilityTypeId,
} from "./roommateSplitConfig";

export interface RoommateEntry {
  id: string;
  name: string;
  area: number;
  privateBath: boolean;
  balcony: boolean;
  walkInCloset: boolean;
  parkingSpot: boolean;
  betterView: boolean;
  income: number;
  daysPresent: number;
}

export interface UtilityBill {
  id: string;
  type: UtilityTypeId;
  customLabel: string;
  amount: number;
  rule: UtilityRuleId;
  paidById: string; // "" means none selected (split only)
  excludedIds: string[];
  customPcts: Record<string, number>;
}

export interface RoommateSplitInput {
  totalRent: number;
  currency: string;
  areaUnit: AreaUnit;
  commonArea: number;
  selectedMethod: SplitMethodId;
  hybridSizeWeightPct: number; // 0-100 (% allocated by size; remainder equal)
  daysInMonth: number;
  rentPaidById: string;
  premiums: AmenityPremiums;
  roommates: RoommateEntry[];
  utilities: UtilityBill[];
}

export interface SettlementTransfer {
  fromId: string;
  fromName: string;
  toId: string;
  toName: string;
  amount: number;
}

export interface PersonBreakdown {
  id: string;
  name: string;
  area: number;
  rentByMethod: Record<SplitMethodId, number>;
  selectedRent: number;
  utilityBreakdown: Record<string, number>; // utility bill id -> share
  utilityByType: Record<UtilityTypeId, number>;
  utilityTotal: number;
  total: number;
  percentOfTotal: number;
  diffVsEqualTotal: number;
  paidUpfront: number;
  netBalance: number; // positive = owed money, negative = owes money
}

export interface RoommateSplitResult {
  isValid: boolean;
  errors: string[];
  warnings: {
    pctNormalizedBills: string[];
    incomeMissing: boolean;
    zeroAreaFallback: boolean;
  };
  totalRent: number;
  totalUtilities: number;
  grandTotal: number;
  totalBedroomArea: number;
  equalTotalPerPerson: number;
  fairnessSpreadSelected: number;
  fairnessSpreadByMethod: Record<SplitMethodId, number>;
  methodTotals: Record<SplitMethodId, number>;
  people: PersonBreakdown[];
  settlements: SettlementTransfer[];
  hasUpfrontPayments: boolean;
}

export function createDefaultRoommateScenarioA(): RoommateSplitInput {
  return {
    totalRent: 3000,
    currency: "USD",
    areaUnit: "sqft",
    commonArea: 450,
    selectedMethod: "weighted",
    hybridSizeWeightPct: 50,
    daysInMonth: 30,
    rentPaidById: "r1",
    premiums: { ...DEFAULT_AMENITY_PREMIUMS },
    roommates: [
      {
        id: "r1",
        name: "Alex",
        area: 200,
        privateBath: true,
        balcony: false,
        walkInCloset: true,
        parkingSpot: false,
        betterView: false,
        income: 5500,
        daysPresent: 30,
      },
      {
        id: "r2",
        name: "Sam",
        area: 150,
        privateBath: false,
        balcony: true,
        walkInCloset: false,
        parkingSpot: false,
        betterView: false,
        income: 4200,
        daysPresent: 30,
      },
      {
        id: "r3",
        name: "Jordan",
        area: 150,
        privateBath: false,
        balcony: false,
        walkInCloset: false,
        parkingSpot: true,
        betterView: true,
        income: 3800,
        daysPresent: 30,
      },
    ],
    utilities: [
      {
        id: "u1",
        type: "electricity",
        customLabel: "",
        amount: 165,
        rule: "equal",
        paidById: "r2",
        excludedIds: [],
        customPcts: {},
      },
      {
        id: "u2",
        type: "internet",
        customLabel: "",
        amount: 75,
        rule: "equal",
        paidById: "r3",
        excludedIds: [],
        customPcts: {},
      },
      {
        id: "u3",
        type: "water",
        customLabel: "",
        amount: 60,
        rule: "byDays",
        paidById: "r1",
        excludedIds: [],
        customPcts: {},
      },
    ],
  };
}

export function createDefaultRoommateScenarioB(): RoommateSplitInput {
  const base = createDefaultRoommateScenarioA();
  return {
    ...base,
    selectedMethod: "equal",
    hybridSizeWeightPct: 70,
    roommates: base.roommates.map((r) => ({ ...r, privateBath: false })),
    utilities: base.utilities.map((u) => ({ ...u, excludedIds: [...u.excludedIds], customPcts: { ...u.customPcts } })),
    premiums: { ...base.premiums },
  };
}

function emptyUtilityByType(): Record<UtilityTypeId, number> {
  return {
    electricity: 0,
    water: 0,
    gas: 0,
    internet: 0,
    heating: 0,
    streaming: 0,
    cleaning: 0,
    other: 0,
  };
}

/**
 * Compute minimal-transfer debt settlements using greedy matching of
 * largest creditor vs largest debtor in integer cents.
 */
function computeSettlements(
  people: { id: string; name: string; netBalance: number }[]
): SettlementTransfer[] {
  const debtors = people
    .map((p) => ({ id: p.id, name: p.name, cents: Math.round(p.netBalance * 100) }))
    .filter((p) => p.cents < 0)
    .map((p) => ({ id: p.id, name: p.name, cents: -p.cents }))
    .sort((a, b) => b.cents - a.cents);

  const creditors = people
    .map((p) => ({ id: p.id, name: p.name, cents: Math.round(p.netBalance * 100) }))
    .filter((p) => p.cents > 0)
    .sort((a, b) => b.cents - a.cents);

  const transfers: SettlementTransfer[] = [];
  let di = 0;
  let ci = 0;

  while (di < debtors.length && ci < creditors.length) {
    const pay = Math.min(debtors[di].cents, creditors[ci].cents);
    if (pay > 0) {
      transfers.push({
        fromId: debtors[di].id,
        fromName: debtors[di].name,
        toId: creditors[ci].id,
        toName: creditors[ci].name,
        amount: round2(pay / 100),
      });
    }
    debtors[di].cents -= pay;
    creditors[ci].cents -= pay;
    if (debtors[di].cents === 0) di += 1;
    if (creditors[ci].cents === 0) ci += 1;
  }

  return transfers;
}

export function calculateRoommateSplit(input: RoommateSplitInput): RoommateSplitResult {
  const errors: string[] = [];
  const pctNormalizedBills: string[] = [];

  const n = input.roommates.length;
  if (n < 2) errors.push("minRoommates");
  if (!Number.isFinite(input.totalRent) || input.totalRent <= 0) errors.push("invalidRent");

  const cleanRoommates = input.roommates.map((r) => ({
    ...r,
    area: Number.isFinite(r.area) && r.area >= 0 ? r.area : 0,
    income: Number.isFinite(r.income) && r.income >= 0 ? r.income : 0,
    daysPresent: Number.isFinite(r.daysPresent)
      ? Math.max(0, Math.min(Math.max(1, input.daysInMonth || 30), r.daysPresent))
      : 30,
  }));

  const totalRent = round2(Math.max(0, Number.isFinite(input.totalRent) ? input.totalRent : 0));
  const commonArea = Math.max(0, Number.isFinite(input.commonArea) ? input.commonArea : 0);
  const totalBedroomArea = cleanRoommates.reduce((a, r) => a + r.area, 0);
  const zeroAreaFallback = totalBedroomArea <= 0;

  if (zeroAreaFallback && n >= 2) {
    errors.push("zeroTotalArea");
  }

  const sizeWeights = zeroAreaFallback
    ? cleanRoommates.map(() => 1)
    : cleanRoommates.map((r) => Math.max(0, r.area));

  // Virtual bath bonus in current area unit
  const bathVirtualBonus =
    input.areaUnit === "sqft"
      ? Math.max(0, input.premiums.bathVirtualSqft)
      : Math.max(0, input.premiums.bathVirtualSqft) / SQFT_PER_SQM;

  // Flat parking premiums (subtracted from rent pool, added directly to parkers, capped at totalRent)
  const parkingCount = cleanRoommates.filter((r) => r.parkingSpot).length;
  const flatParkingEach =
    input.premiums.parkingFlat > 0 && parkingCount * input.premiums.parkingFlat < totalRent
      ? round2(input.premiums.parkingFlat)
      : 0;
  const rentPoolForWeighted = round2(totalRent - parkingCount * flatParkingEach);

  // Weighted shares
  const weightedWeights = cleanRoommates.map((r) => {
    const base = r.area > 0 ? r.area : zeroAreaFallback ? 1 : 0.01;
    let pctMult = 1;
    if (r.privateBath && input.premiums.bathMode === "percent") {
      pctMult += Math.max(0, input.premiums.bathPercent) / 100;
    }
    if (r.balcony) pctMult += Math.max(0, input.premiums.balconyPercent) / 100;
    if (r.walkInCloset) pctMult += Math.max(0, input.premiums.closetPercent) / 100;
    if (r.betterView) pctMult += Math.max(0, input.premiums.viewPercent) / 100;
    const virtualAdd =
      r.privateBath && input.premiums.bathMode === "virtualArea" ? bathVirtualBonus : 0;
    return Math.max(0.01, (base + virtualAdd) * pctMult);
  });

  const weightedPoolShares = allocateLargestRemainder(rentPoolForWeighted, weightedWeights);
  const weightedShares = weightedPoolShares.map((s, idx) =>
    round2(s + (cleanRoommates[idx].parkingSpot ? flatParkingEach : 0))
  );

  // Equal shares
  const equalShares = allocateLargestRemainder(
    totalRent,
    cleanRoommates.map(() => 1)
  );

  // By room size shares
  const bySizeShares = allocateLargestRemainder(totalRent, sizeWeights);

  // Private + shared common area
  const privateSharedWeights = cleanRoommates.map((r, idx) =>
    (zeroAreaFallback ? 1 : sizeWeights[idx]) + commonArea / Math.max(1, n)
  );
  const privateSharedShares = allocateLargestRemainder(totalRent, privateSharedWeights);

  // Hybrid: (1 - w) equal + w by size (largest-remainder on combined exact weights)
  const wSize = Math.max(0, Math.min(100, Number.isFinite(input.hybridSizeWeightPct) ? input.hybridSizeWeightPct : 50)) / 100;
  const sizeSum = sizeWeights.reduce((a, b) => a + b, 0) || Math.max(1, n);
  const hybridWeights = cleanRoommates.map((_, idx) =>
    (1 - wSize) / Math.max(1, n) + wSize * (sizeWeights[idx] / sizeSum)
  );
  const hybridShares = allocateLargestRemainder(totalRent, hybridWeights);

  // Income proportional
  const incomeSum = cleanRoommates.reduce((a, r) => a + r.income, 0);
  const incomeMissing = incomeSum <= 0;
  const incomeShares = incomeMissing
    ? [...equalShares]
    : allocateLargestRemainder(
        totalRent,
        cleanRoommates.map((r) => r.income)
      );

  const methodArrays: Record<SplitMethodId, number[]> = {
    equal: equalShares,
    bySize: bySizeShares,
    weighted: weightedShares,
    privateShared: privateSharedShares,
    hybrid: hybridShares,
    income: incomeShares,
  };

  // Utilities allocation (each bill individually allocated with largest-remainder)
  const utilityBreakdowns: Record<string, number>[] = cleanRoommates.map(() => ({}));
  const utilityByTypes: Record<UtilityTypeId, number>[] = cleanRoommates.map(() => emptyUtilityByType());
  let totalUtilitiesCents = 0;

  const validUtilities = input.utilities.filter(
    (u) => Number.isFinite(u.amount) && u.amount >= 0
  );

  for (const bill of validUtilities) {
    const billAmt = round2(bill.amount);
    totalUtilitiesCents += Math.round(billAmt * 100);
    let weights: number[];

    if (bill.rule === "equal") {
      weights = cleanRoommates.map(() => 1);
    } else if (bill.rule === "bySize") {
      weights = sizeWeights;
    } else if (bill.rule === "byDays") {
      const daysSum = cleanRoommates.reduce((a, r) => a + r.daysPresent, 0);
      weights = daysSum > 0 ? cleanRoommates.map((r) => r.daysPresent) : cleanRoommates.map(() => 1);
    } else if (bill.rule === "exclude") {
      const excl = new Set(bill.excludedIds);
      const included = cleanRoommates.map((r) => (excl.has(r.id) ? 0 : 1));
      const incCount = included.reduce((a, b) => a + b, 0);
      weights = incCount > 0 ? included : cleanRoommates.map(() => 1);
    } else {
      // customPct
      const raw = cleanRoommates.map((r) => {
        const val = bill.customPcts[r.id];
        return Number.isFinite(val) && val > 0 ? val : 0;
      });
      const pctSum = raw.reduce((a, b) => a + b, 0);
      if (Math.abs(pctSum - 100) > 0.05) {
        pctNormalizedBills.push(bill.id);
      }
      weights = pctSum > 0 ? raw : cleanRoommates.map(() => 1);
    }

    const allocated = allocateLargestRemainder(billAmt, weights);
    for (let i = 0; i < n; i++) {
      utilityBreakdowns[i][bill.id] = allocated[i];
      utilityByTypes[i][bill.type] = round2(utilityByTypes[i][bill.type] + allocated[i]);
    }
  }

  const totalUtilities = round2(totalUtilitiesCents / 100);
  const grandTotal = round2(totalRent + totalUtilities);

  // Upfront payments tracking for settlement summary
  const paidMap: Record<string, number> = {};
  for (const r of cleanRoommates) paidMap[r.id] = 0;
  let hasUpfrontPayments = false;

  if (input.rentPaidById && paidMap[input.rentPaidById] !== undefined && totalRent > 0) {
    paidMap[input.rentPaidById] = round2(paidMap[input.rentPaidById] + totalRent);
    hasUpfrontPayments = true;
  }
  for (const bill of validUtilities) {
    if (bill.paidById && paidMap[bill.paidById] !== undefined && bill.amount > 0) {
      paidMap[bill.paidById] = round2(paidMap[bill.paidById] + round2(bill.amount));
      hasUpfrontPayments = true;
    }
  }

  const equalTotalPerPerson = n > 0 ? round2(grandTotal / n) : 0;

  const people: PersonBreakdown[] = cleanRoommates.map((r, i) => {
    const selectedRent = methodArrays[input.selectedMethod][i] ?? 0;
    const utilityTotal = round2(
      Object.values(utilityBreakdowns[i]).reduce((a, b) => a + b, 0)
    );
    const total = round2(selectedRent + utilityTotal);
    const percentOfTotal = grandTotal > 0 ? (total / grandTotal) * 100 : 0;
    const paidUpfront = round2(paidMap[r.id] ?? 0);
    const netBalance = round2(paidUpfront - total);
    const eqShareTotal = round2(
      (methodArrays.equal[i] ?? 0) + (totalUtilities / Math.max(1, n))
    );

    return {
      id: r.id,
      name: r.name || `#${i + 1}`,
      area: r.area,
      rentByMethod: {
        equal: methodArrays.equal[i] ?? 0,
        bySize: methodArrays.bySize[i] ?? 0,
        weighted: methodArrays.weighted[i] ?? 0,
        privateShared: methodArrays.privateShared[i] ?? 0,
        hybrid: methodArrays.hybrid[i] ?? 0,
        income: methodArrays.income[i] ?? 0,
      },
      selectedRent,
      utilityBreakdown: utilityBreakdowns[i],
      utilityByType: utilityByTypes[i],
      utilityTotal,
      total,
      percentOfTotal,
      diffVsEqualTotal: round2(total - eqShareTotal),
      paidUpfront,
      netBalance,
    };
  });

  const methodTotals: Record<SplitMethodId, number> = {
    equal: round2(equalShares.reduce((a, b) => a + b, 0)),
    bySize: round2(bySizeShares.reduce((a, b) => a + b, 0)),
    weighted: round2(weightedShares.reduce((a, b) => a + b, 0)),
    privateShared: round2(privateSharedShares.reduce((a, b) => a + b, 0)),
    hybrid: round2(hybridShares.reduce((a, b) => a + b, 0)),
    income: round2(incomeShares.reduce((a, b) => a + b, 0)),
  };

  const spreadOf = (arr: number[]) =>
    arr.length === 0 ? 0 : round2(Math.max(...arr) - Math.min(...arr));

  const fairnessSpreadByMethod: Record<SplitMethodId, number> = {
    equal: spreadOf(equalShares),
    bySize: spreadOf(bySizeShares),
    weighted: spreadOf(weightedShares),
    privateShared: spreadOf(privateSharedShares),
    hybrid: spreadOf(hybridShares),
    income: spreadOf(incomeShares),
  };

  const totalsArr = people.map((p) => p.total);
  const fairnessSpreadSelected = spreadOf(totalsArr);

  const settlements = hasUpfrontPayments
    ? computeSettlements(people.map((p) => ({ id: p.id, name: p.name, netBalance: p.netBalance })))
    : [];

  return {
    isValid: n >= 2 && totalRent > 0 && !zeroAreaFallback,
    errors,
    warnings: {
      pctNormalizedBills,
      incomeMissing,
      zeroAreaFallback,
    },
    totalRent,
    totalUtilities,
    grandTotal,
    totalBedroomArea,
    equalTotalPerPerson,
    fairnessSpreadSelected,
    fairnessSpreadByMethod,
    methodTotals,
    people,
    settlements,
    hasUpfrontPayments,
  };
}
