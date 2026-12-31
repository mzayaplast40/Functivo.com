export type StatsInputFormat = "single" | "twoCol" | "frequency" | "weighted";
export type StatsVarianceMode = "sample" | "population";
export type QuantileMethod = "inclusive" | "exclusive" | "tukey";
export type BinRule = "sturges" | "scott" | "freedman" | "manual";
export type TwoSampleTestType = "welch" | "pooled" | "paired";
export type TailAlternative = "two-sided" | "greater" | "less";
export type NormalQueryType = "less" | "greater" | "between" | "inverse";

export const STATS_LIMITS = {
  maxValues: 100000,
  maxDeviationsWorkRows: 20,
  maxInvalidTokensShow: 15,
  minBins: 3,
  maxBins: 40,
} as const;

export const STATS_PRESETS = {
  defaultSample: "12, 15, 18, 22, 24, 24, 30, 35",
  textbookTwoFour: "2, 4, 4, 4, 5, 5, 7, 9",
  largeOffsetVariance: "1000000004, 1000000007, 1000000013, 1000000016",
  twoColRegression: "1, 2\n2, 4\n3, 5\n4, 4\n5, 5",
  freqExample: "10, 2\n15, 5\n20, 8\n25, 4\n30, 1",
} as const;
