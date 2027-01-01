import {
  ASSET_CATEGORY_META,
  CURRENCY_META,
  LIABILITY_CATEGORY_META,
  NET_WORTH_ASSUMPTIONS,
  SCF_2022_BENCHMARKS,
  type AssetCategoryKey,
  type CurrencyCode,
  type LiabilityCategoryKey,
  type LiabilityTermGroup,
  type ScfAgeBandKey,
} from "@/lib/expansion/netWorthConfig";

export interface AssetRowInput {
  id: string;
  name: string;
  category: AssetCategoryKey;
  amount: number;
  included: boolean;
  isLiquid: boolean;
  annualGrowthPct: number;
}

export interface LiabilityRowInput {
  id: string;
  name: string;
  category: LiabilityCategoryKey;
  amount: number;
  included: boolean;
  termGroup: LiabilityTermGroup;
  annualRatePct: number;
  monthlyPayment: number;
}

export interface NetWorthScenarioInput {
  currency: CurrencyCode;
  assets: AssetRowInput[];
  liabilities: LiabilityRowInput[];
  age: number;
  annualGrossIncome: number;
  monthlyExpenses: number;
  isHomeowner: boolean;
  showBenchmark: boolean;
  useCustomBenchmark: boolean;
  customBenchmarkAmount: number;
  projectionYears: number;
  inflationPct: number;
  monthlyContribution: number;
  contributionTargetAssetId: string;
  goalNetWorth: number;
}

export type NetWorthValidationError =
  | "invalidAssetRow"
  | "invalidLiabilityRow"
  | "invalidRate"
  | "invalidAge"
  | "invalidHorizon"
  | "invalidInflation"
  | "invalidIncomeOrExpenses"
  | "invalidContribution";

export interface CategoryBreakdownItem {
  category: AssetCategoryKey | LiabilityCategoryKey;
  amount: number;
  sharePct: number;
  color: string;
}

export interface DriverItem {
  id: string;
  name: string;
  category: AssetCategoryKey | LiabilityCategoryKey;
  amount: number;
  sharePct: number;
}

export interface BenchmarkSummary {
  bandKey: ScfAgeBandKey;
  medianAmount: number;
  meanAmount: number;
  isCustom: boolean;
  diffVsMedian: number;
  pctVsMedian: number | null;
}

export interface NetWorthProjectionPoint {
  year: number;
  nominalAssets: number;
  nominalLiabilities: number;
  nominalNetWorth: number;
  realNetWorth: number;
}

export interface NetWorthResult {
  ok: boolean;
  errors: NetWorthValidationError[];
  currency: CurrencyCode;
  totalAssets: number;
  totalLiabilities: number;
  netWorth: number;
  liquidAssets: number;
  shortTermLiabilities: number;
  liquidNetWorth: number;
  investableAssets: number;
  homeValue: number;
  mortgageBalance: number;
  annualDebtPayments: number;
  debtToAssetRatio: number | null;
  debtToIncomeRatio: number | null;
  liquidityRunwayMonths: number | null;
  investableSharePct: number | null;
  homeEquityPct: number | null;
  yearsOfExpensesCovered: number | null;
  assetBreakdown: CategoryBreakdownItem[];
  liabilityBreakdown: CategoryBreakdownItem[];
  topAssets: DriverItem[];
  topLiabilities: DriverItem[];
  benchmark: BenchmarkSummary | null;
  projection: NetWorthProjectionPoint[];
  zeroCrossingYear: number | null;
  goalReachedYear: number | null;
  negativeAmortizationWarnings: string[];
  volatileSharePct: number;
  depreciatingSharePct: number;
}

export function formatMoneyIntl(
  value: number,
  currency: CurrencyCode,
  locale: string,
  decimals?: number
): string {
  if (!Number.isFinite(value)) return "—";
  const meta = CURRENCY_META[currency] ?? CURRENCY_META.USD;
  const frac = decimals ?? meta.defaultDecimals;
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: meta.code,
      minimumFractionDigits: frac,
      maximumFractionDigits: frac,
    }).format(value);
  } catch {
    const sign = value < 0 ? "-" : "";
    return `${sign}${meta.symbol}${Math.abs(value).toFixed(frac)}`;
  }
}

export function createAssetRow(
  id: string,
  name: string,
  category: AssetCategoryKey,
  amount: number,
  overrides?: Partial<AssetRowInput>
): AssetRowInput {
  const meta = ASSET_CATEGORY_META[category];
  return {
    id,
    name,
    category,
    amount,
    included: true,
    isLiquid: meta.defaultLiquid,
    annualGrowthPct: meta.defaultGrowthPct,
    ...overrides,
  };
}

export function createLiabilityRow(
  id: string,
  name: string,
  category: LiabilityCategoryKey,
  amount: number,
  monthlyPayment: number,
  overrides?: Partial<LiabilityRowInput>
): LiabilityRowInput {
  const meta = LIABILITY_CATEGORY_META[category];
  return {
    id,
    name,
    category,
    amount,
    included: true,
    termGroup: meta.termGroup,
    annualRatePct: meta.defaultAprPct,
    monthlyPayment,
    ...overrides,
  };
}

export function createDefaultNetWorthScenarioA(): NetWorthScenarioInput {
  return {
    currency: "USD",
    assets: [
      createAssetRow("a-cash", "Checking & High-Yield Savings", "savingsEmergency", 22000),
      createAssetRow("a-brokerage", "Taxable Brokerage", "taxableBrokerage", 38000),
      createAssetRow("a-retire", "Retirement (401k / IRA)", "retirementAccounts", 74000),
      createAssetRow("a-home", "Primary Home", "homeValue", 340000),
      createAssetRow("a-car", "Vehicle", "vehicles", 22000),
    ],
    liabilities: [
      createLiabilityRow("l-mortgage", "Primary Mortgage", "mortgage", 235000, 1780),
      createLiabilityRow("l-auto", "Auto Loan", "autoLoans", 14000, 380),
      createLiabilityRow("l-card", "Credit Card", "creditCards", 4500, 250),
    ],
    age: 38,
    annualGrossIncome: 112000,
    monthlyExpenses: 5200,
    isHomeowner: true,
    showBenchmark: true,
    useCustomBenchmark: false,
    customBenchmarkAmount: 150000,
    projectionYears: 15,
    inflationPct: NET_WORTH_ASSUMPTIONS.defaultInflationPct,
    monthlyContribution: 850,
    contributionTargetAssetId: "a-brokerage",
    goalNetWorth: NET_WORTH_ASSUMPTIONS.defaultGoalNetWorth,
  };
}

export function createDefaultNetWorthScenarioB(): NetWorthScenarioInput {
  const base = createDefaultNetWorthScenarioA();
  return {
    ...base,
    liabilities: base.liabilities.map((l) =>
      l.id === "l-card" ? { ...l, amount: 0, monthlyPayment: 0 } : l
    ),
    assets: base.assets.map((a) =>
      a.id === "a-cash" ? { ...a, amount: 17500 } : a
    ),
    monthlyContribution: 1100,
  };
}

export function findScfAgeBand(age: number) {
  const safeAge = Math.max(0, Math.min(130, age));
  return (
    SCF_2022_BENCHMARKS.bands.find((b) => safeAge >= b.minAge && safeAge <= b.maxAge) ??
    SCF_2022_BENCHMARKS.bands[SCF_2022_BENCHMARKS.bands.length - 1]
  );
}

export function calculateNetWorth(input: NetWorthScenarioInput): NetWorthResult {
  const errors: NetWorthValidationError[] = [];

  for (const a of input.assets) {
    if (!Number.isFinite(a.amount) || a.amount < 0) {
      if (!errors.includes("invalidAssetRow")) errors.push("invalidAssetRow");
    }
    if (
      !Number.isFinite(a.annualGrowthPct) ||
      a.annualGrowthPct < NET_WORTH_ASSUMPTIONS.minGrowthPct ||
      a.annualGrowthPct > NET_WORTH_ASSUMPTIONS.maxGrowthPct
    ) {
      if (!errors.includes("invalidRate")) errors.push("invalidRate");
    }
  }

  for (const l of input.liabilities) {
    if (!Number.isFinite(l.amount) || l.amount < 0 || !Number.isFinite(l.monthlyPayment) || l.monthlyPayment < 0) {
      if (!errors.includes("invalidLiabilityRow")) errors.push("invalidLiabilityRow");
    }
    if (
      !Number.isFinite(l.annualRatePct) ||
      l.annualRatePct < 0 ||
      l.annualRatePct > NET_WORTH_ASSUMPTIONS.maxGrowthPct
    ) {
      if (!errors.includes("invalidRate")) errors.push("invalidRate");
    }
  }

  if (
    !Number.isFinite(input.age) ||
    input.age < NET_WORTH_ASSUMPTIONS.minAge ||
    input.age > NET_WORTH_ASSUMPTIONS.maxAge
  ) {
    errors.push("invalidAge");
  }

  if (
    !Number.isFinite(input.projectionYears) ||
    input.projectionYears < NET_WORTH_ASSUMPTIONS.minYears ||
    input.projectionYears > NET_WORTH_ASSUMPTIONS.maxYears
  ) {
    errors.push("invalidHorizon");
  }

  if (
    !Number.isFinite(input.inflationPct) ||
    input.inflationPct < NET_WORTH_ASSUMPTIONS.minInflationPct ||
    input.inflationPct > NET_WORTH_ASSUMPTIONS.maxInflationPct
  ) {
    errors.push("invalidInflation");
  }

  if (
    !Number.isFinite(input.annualGrossIncome) ||
    input.annualGrossIncome < 0 ||
    !Number.isFinite(input.monthlyExpenses) ||
    input.monthlyExpenses < 0
  ) {
    errors.push("invalidIncomeOrExpenses");
  }

  if (!Number.isFinite(input.monthlyContribution) || input.monthlyContribution < 0) {
    errors.push("invalidContribution");
  }

  if (errors.length > 0) {
    return {
      ok: false,
      errors,
      currency: input.currency,
      totalAssets: 0,
      totalLiabilities: 0,
      netWorth: 0,
      liquidAssets: 0,
      shortTermLiabilities: 0,
      liquidNetWorth: 0,
      investableAssets: 0,
      homeValue: 0,
      mortgageBalance: 0,
      annualDebtPayments: 0,
      debtToAssetRatio: null,
      debtToIncomeRatio: null,
      liquidityRunwayMonths: null,
      investableSharePct: null,
      homeEquityPct: null,
      yearsOfExpensesCovered: null,
      assetBreakdown: [],
      liabilityBreakdown: [],
      topAssets: [],
      topLiabilities: [],
      benchmark: null,
      projection: [],
      zeroCrossingYear: null,
      goalReachedYear: null,
      negativeAmortizationWarnings: [],
      volatileSharePct: 0,
      depreciatingSharePct: 0,
    };
  }

  const includedAssets = input.assets.filter((a) => a.included);
  const includedLiabilities = input.liabilities.filter((l) => l.included);

  let totalAssets = 0;
  let liquidAssets = 0;
  let investableAssets = 0;
  let homeValue = 0;
  let volatileAssets = 0;
  let depreciatingAssets = 0;

  const assetCatMap = new Map<AssetCategoryKey, number>();

  for (const a of includedAssets) {
    const meta = ASSET_CATEGORY_META[a.category];
    totalAssets += a.amount;
    if (a.isLiquid) liquidAssets += a.amount;
    if (meta.isInvestable) investableAssets += a.amount;
    if (meta.isHomeAsset) homeValue += a.amount;
    if (meta.isVolatile) volatileAssets += a.amount;
    if (meta.isDepreciating) depreciatingAssets += a.amount;
    assetCatMap.set(a.category, (assetCatMap.get(a.category) ?? 0) + a.amount);
  }

  let totalLiabilities = 0;
  let shortTermLiabilities = 0;
  let mortgageBalance = 0;
  let annualDebtPayments = 0;
  const liabilityCatMap = new Map<LiabilityCategoryKey, number>();

  for (const l of includedLiabilities) {
    const meta = LIABILITY_CATEGORY_META[l.category];
    totalLiabilities += l.amount;
    if (l.termGroup === "shortTerm") shortTermLiabilities += l.amount;
    if (meta.isMortgage) mortgageBalance += l.amount;
    if (l.amount > 0) annualDebtPayments += l.monthlyPayment * 12;
    liabilityCatMap.set(l.category, (liabilityCatMap.get(l.category) ?? 0) + l.amount);
  }

  const netWorth = totalAssets - totalLiabilities;
  const liquidNetWorth = liquidAssets - shortTermLiabilities;

  const debtToAssetRatio = totalAssets > 0 ? totalLiabilities / totalAssets : null;
  const debtToIncomeRatio =
    input.annualGrossIncome > 0 ? annualDebtPayments / input.annualGrossIncome : null;
  const liquidityRunwayMonths =
    input.monthlyExpenses > 0 ? liquidAssets / input.monthlyExpenses : null;
  const investableSharePct =
    totalAssets > 0 ? (investableAssets / totalAssets) * 100 : null;
  const homeEquityPct =
    homeValue > 0 ? ((homeValue - mortgageBalance) / homeValue) * 100 : null;
  const annualExpenses = input.monthlyExpenses * 12;
  const yearsOfExpensesCovered =
    annualExpenses > 0 ? investableAssets / annualExpenses : null;

  const assetBreakdown: CategoryBreakdownItem[] = Array.from(assetCatMap.entries())
    .filter(([, amt]) => amt > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([category, amount]) => ({
      category,
      amount,
      sharePct: totalAssets > 0 ? (amount / totalAssets) * 100 : 0,
      color: ASSET_CATEGORY_META[category].color,
    }));

  const liabilityBreakdown: CategoryBreakdownItem[] = Array.from(liabilityCatMap.entries())
    .filter(([, amt]) => amt > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([category, amount]) => ({
      category,
      amount,
      sharePct: totalLiabilities > 0 ? (amount / totalLiabilities) * 100 : 0,
      color: LIABILITY_CATEGORY_META[category].color,
    }));

  const topAssets: DriverItem[] = [...includedAssets]
    .filter((a) => a.amount > 0)
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 3)
    .map((a) => ({
      id: a.id,
      name: a.name,
      category: a.category,
      amount: a.amount,
      sharePct: totalAssets > 0 ? (a.amount / totalAssets) * 100 : 0,
    }));

  const topLiabilities: DriverItem[] = [...includedLiabilities]
    .filter((l) => l.amount > 0)
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 3)
    .map((l) => ({
      id: l.id,
      name: l.name,
      category: l.category,
      amount: l.amount,
      sharePct: totalLiabilities > 0 ? (l.amount / totalLiabilities) * 100 : 0,
    }));

  let benchmark: BenchmarkSummary | null = null;
  if (input.showBenchmark) {
    const band = findScfAgeBand(input.age);
    const comparator = input.useCustomBenchmark
      ? Math.max(0, input.customBenchmarkAmount || 0)
      : band.medianUsd2022;
    const diff = netWorth - comparator;
    const pctVsMedian = comparator > 0 ? (diff / comparator) * 100 : null;
    benchmark = {
      bandKey: band.key,
      medianAmount: comparator,
      meanAmount: band.meanUsd2022,
      isCustom: input.useCustomBenchmark,
      diffVsMedian: diff,
      pctVsMedian,
    };
  }

  // Projection over 1..projectionYears (years rounded to integer)
  const years = Math.round(input.projectionYears);
  const inflRate = input.inflationPct / 100;
  const assetState = includedAssets.map((a) => ({
    id: a.id,
    bal: a.amount,
    annualRate: a.annualGrowthPct / 100,
  }));
  const liabState = includedLiabilities.map((l) => ({
    id: l.id,
    name: l.name,
    bal: l.amount,
    monthlyRate: l.annualRatePct / 100 / 12,
    monthlyPayment: l.monthlyPayment,
  }));

  const targetAssetIdx = Math.max(
    0,
    assetState.findIndex((a) => a.id === input.contributionTargetAssetId)
  );
  const negativeAmortizationWarnings: string[] = [];

  for (const l of liabState) {
    if (l.bal > 0 && l.monthlyRate > 0 && l.monthlyPayment <= l.bal * l.monthlyRate + 1e-9) {
      negativeAmortizationWarnings.push(l.name);
    }
  }

  const projection: NetWorthProjectionPoint[] = [
    {
      year: 0,
      nominalAssets: totalAssets,
      nominalLiabilities: totalLiabilities,
      nominalNetWorth: netWorth,
      realNetWorth: netWorth,
    },
  ];

  let zeroCrossingYear: number | null = null;
  let goalReachedYear: number | null =
    input.goalNetWorth > 0 && netWorth >= input.goalNetWorth ? 0 : null;

  for (let y = 1; y <= years; y++) {
    let yearAssets = 0;
    for (let idx = 0; idx < assetState.length; idx++) {
      const a = assetState[idx];
      const receivesContrib = idx === targetAssetIdx && input.monthlyContribution > 0;
      if (receivesContrib) {
        const rm = Math.pow(1 + a.annualRate, 1 / 12) - 1;
        for (let m = 0; m < 12; m++) {
          a.bal = Math.max(0, a.bal * (1 + rm) + input.monthlyContribution);
        }
      } else {
        a.bal = Math.max(0, a.bal * (1 + a.annualRate));
      }
      yearAssets += a.bal;
    }

    let yearLiabilities = 0;
    for (const l of liabState) {
      for (let m = 0; m < 12; m++) {
        if (l.bal <= 1e-9) {
          l.bal = 0;
          break;
        }
        const interest = l.bal * l.monthlyRate;
        if (l.monthlyPayment <= 0) {
          l.bal = l.bal + interest;
        } else if (l.bal + interest <= l.monthlyPayment) {
          // Exact final-payment payoff so loan finishes at 0.00
          l.bal = 0;
          break;
        } else {
          l.bal = l.bal + interest - l.monthlyPayment;
        }
      }
      yearLiabilities += l.bal;
    }

    const yearNw = yearAssets - yearLiabilities;
    const realNw = yearNw / Math.pow(1 + inflRate, y);

    projection.push({
      year: y,
      nominalAssets: yearAssets,
      nominalLiabilities: yearLiabilities,
      nominalNetWorth: yearNw,
      realNetWorth: realNw,
    });

    if (zeroCrossingYear === null && netWorth < 0 && yearNw >= 0) {
      zeroCrossingYear = y;
    }
    if (goalReachedYear === null && input.goalNetWorth > 0 && yearNw >= input.goalNetWorth) {
      goalReachedYear = y;
    }
  }

  return {
    ok: true,
    errors: [],
    currency: input.currency,
    totalAssets,
    totalLiabilities,
    netWorth,
    liquidAssets,
    shortTermLiabilities,
    liquidNetWorth,
    investableAssets,
    homeValue,
    mortgageBalance,
    annualDebtPayments,
    debtToAssetRatio,
    debtToIncomeRatio,
    liquidityRunwayMonths,
    investableSharePct,
    homeEquityPct,
    yearsOfExpensesCovered,
    assetBreakdown,
    liabilityBreakdown,
    topAssets,
    topLiabilities,
    benchmark,
    projection,
    zeroCrossingYear,
    goalReachedYear,
    negativeAmortizationWarnings,
    volatileSharePct: totalAssets > 0 ? (volatileAssets / totalAssets) * 100 : 0,
    depreciatingSharePct: totalAssets > 0 ? (depreciatingAssets / totalAssets) * 100 : 0,
  };
}
