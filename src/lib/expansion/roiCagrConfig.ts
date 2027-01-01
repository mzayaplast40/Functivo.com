export type HoldingPeriodMode = "years" | "months" | "days" | "dates";
export type DayCountConvention = "actual365" | "months12";

export interface InvestmentComparisonItem {
  id: string;
  name: string;
  initial: number;
  final: number;
  years: number;
  color: string;
}

export const ROI_CAGR_LIMITS = {
  minInitial: 0.01,
  minFinal: 0,
  minHoldingPeriod: 0.001,
  maxYears: 100,
  minInflation: -10,
  maxInflation: 100,
  maxCashFlowRows: 1000,
  maxCompareItems: 4,
} as const;

export const DEFAULT_COMPARE_ITEMS: readonly InvestmentComparisonItem[] = [
  { id: "inv-1", name: "S&P 500 ETF", initial: 10000, final: 19500, years: 7, color: "#10b981" },
  { id: "inv-2", name: "Tech Growth Fund", initial: 10000, final: 24200, years: 7, color: "#0ea5e9" },
  { id: "inv-3", name: "High-Yield Dividend", initial: 10000, final: 16800, years: 7, color: "#f59e0b" },
  { id: "inv-4", name: "Real Estate REIT", initial: 10000, final: 17500, years: 7, color: "#8b5cf6" },
];
