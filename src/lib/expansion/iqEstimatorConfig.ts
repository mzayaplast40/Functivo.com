export type IqScaleOption = "15" | "16" | "24";

export type IqConverterInputMode =
  | "iq"
  | "z"
  | "percentile"
  | "tScore"
  | "stanine"
  | "sten"
  | "scaled"
  | "custom";

export type IqClassificationBandId =
  | "below70"
  | "band70_79"
  | "band80_89"
  | "band90_109"
  | "band110_119"
  | "band120_129"
  | "band130Plus";

export type QuizDomainId =
  | "numberSeries"
  | "matrixPattern"
  | "spatial"
  | "arithmetic"
  | "logicAnalogy";

export const IQ_ESTIMATOR_LIMITS = {
  minIq: 40,
  maxIq: 160,
  minPercentile: 0.01,
  maxPercentile: 99.99,
  minSd: 1,
  maxSd: 50,
  minReliability: 0.01,
  maxReliability: 0.999,
  minSem: 0,
  maxSem: 25,
  minNormYears: 0,
  maxNormYears: 80,
  defaultPseudoNormMeanPct: 60,
  defaultPseudoNormSdPct: 20,
  defaultQuizSem: 10,
} as const;

export const IQ_SCALE_PRESETS: Record<
  IqScaleOption,
  {
    sd: number;
    mean: number;
    lastVerified: string;
    sourceNote: string;
  }
> = {
  "15": {
    sd: 15,
    mean: 100,
    lastVerified: "2026-12",
    sourceNote: "Modern Wechsler & WAIS/WISC deviation IQ scale (μ = 100, σ = 15).",
  },
  "16": {
    sd: 16,
    mean: 100,
    lastVerified: "2026-12",
    sourceNote: "Legacy Stanford–Binet deviation IQ scale (μ = 100, σ = 16).",
  },
  "24": {
    sd: 24,
    mean: 100,
    lastVerified: "2026-12",
    sourceNote: "Legacy Cattell culture-fair IQ scale (μ = 100, σ = 24).",
  },
};

export interface IqBandMeta {
  id: IqClassificationBandId;
  minIq15Inclusive: number;
  maxIq15Exclusive: number;
  rangeLabel: string;
  approxSharePct: string;
  color: string;
}

export const IQ_CLASSIFICATION_CONSTANTS = {
  lastVerified: "2026-12",
  sourceNote:
    "Standard Wechsler-style deviation score bands (μ = 100, σ = 15) expressed with neutral educational descriptors.",
  bands: [
    {
      id: "below70",
      minIq15Inclusive: -Infinity,
      maxIq15Exclusive: 70,
      rangeLabel: "< 70",
      approxSharePct: "~2.3%",
      color: "#64748b",
    },
    {
      id: "band70_79",
      minIq15Inclusive: 70,
      maxIq15Exclusive: 80,
      rangeLabel: "70–79",
      approxSharePct: "~6.7%",
      color: "#f97316",
    },
    {
      id: "band80_89",
      minIq15Inclusive: 80,
      maxIq15Exclusive: 90,
      rangeLabel: "80–89",
      approxSharePct: "~16.1%",
      color: "#eab308",
    },
    {
      id: "band90_109",
      minIq15Inclusive: 90,
      maxIq15Exclusive: 110,
      rangeLabel: "90–109",
      approxSharePct: "~49.5%",
      color: "#0ea5e9",
    },
    {
      id: "band110_119",
      minIq15Inclusive: 110,
      maxIq15Exclusive: 120,
      rangeLabel: "110–119",
      approxSharePct: "~16.1%",
      color: "#14b8a6",
    },
    {
      id: "band120_129",
      minIq15Inclusive: 120,
      maxIq15Exclusive: 130,
      rangeLabel: "120–129",
      approxSharePct: "~6.7%",
      color: "#10b981",
    },
    {
      id: "band130Plus",
      minIq15Inclusive: 130,
      maxIq15Exclusive: Infinity,
      rangeLabel: "130+",
      approxSharePct: "~2.3%",
      color: "#8b5cf6",
    },
  ] as readonly IqBandMeta[],
} as const;

export const FLYNN_EFFECT_CONSTANTS = {
  defaultPointsPerDecade: 3,
  lastVerified: "2026-12",
  sourceNote:
    "Approximately 3 IQ points per decade is commonly reported in psychometric literature as an approximate secular norm drift.",
} as const;

export interface QuizQuestionMeta {
  id:
    | "legacy_seq_squares"
    | "legacy_machines_logic"
    | "legacy_pct_15_200"
    | "legacy_ratio_12_18"
    | "seq_step_diff"
    | "seq_double_plus_two"
    | "matrix_dots_grid"
    | "matrix_shape_xor"
    | "spatial_l_rot90"
    | "spatial_arrow_reflect"
    | "logic_triangles_sides"
    | "logic_cube_sphere";
  domain: QuizDomainId;
  difficulty: 1 | 2 | 3 | 4 | 5;
  visualKind?: "matrixDots" | "matrixXor" | "spatialL" | "spatialArrow";
  optionIds: readonly [string, string, string, string];
  correctOptionId: string;
}

/**
 * Preserves the exact 4 existing GameIqQuiz questions (legacy_*) with their exact
 * answer keys, plus 8 extended culturally neutral reasoning & SVG visual items.
 */
export const IQ_QUIZ_BANK: readonly QuizQuestionMeta[] = [
  {
    id: "legacy_seq_squares",
    domain: "numberSeries",
    difficulty: 1,
    optionIds: ["42", "49", "48", "64"],
    correctOptionId: "49",
  },
  {
    id: "legacy_machines_logic",
    domain: "arithmetic",
    difficulty: 2,
    optionIds: ["100", "30", "3", "1"],
    correctOptionId: "3",
  },
  {
    id: "legacy_pct_15_200",
    domain: "arithmetic",
    difficulty: 1,
    optionIds: ["20", "25", "30", "35"],
    correctOptionId: "30",
  },
  {
    id: "legacy_ratio_12_18",
    domain: "arithmetic",
    difficulty: 1,
    optionIds: ["3 : 4", "2 : 3", "4 : 5", "5 : 6"],
    correctOptionId: "2 : 3",
  },
  {
    id: "seq_step_diff",
    domain: "numberSeries",
    difficulty: 2,
    optionIds: ["36", "40", "42", "44"],
    correctOptionId: "42",
  },
  {
    id: "seq_double_plus_two",
    domain: "numberSeries",
    difficulty: 3,
    optionIds: ["28", "48", "52", "54"],
    correctOptionId: "52",
  },
  {
    id: "matrix_dots_grid",
    domain: "matrixPattern",
    difficulty: 2,
    visualKind: "matrixDots",
    optionIds: ["A", "B", "C", "D"],
    correctOptionId: "C",
  },
  {
    id: "matrix_shape_xor",
    domain: "matrixPattern",
    difficulty: 4,
    visualKind: "matrixXor",
    optionIds: ["A", "B", "C", "D"],
    correctOptionId: "B",
  },
  {
    id: "spatial_l_rot90",
    domain: "spatial",
    difficulty: 3,
    visualKind: "spatialL",
    optionIds: ["A", "B", "C", "D"],
    correctOptionId: "B",
  },
  {
    id: "spatial_arrow_reflect",
    domain: "spatial",
    difficulty: 5,
    visualKind: "spatialArrow",
    optionIds: ["A", "B", "C", "D"],
    correctOptionId: "D",
  },
  {
    id: "logic_triangles_sides",
    domain: "logicAnalogy",
    difficulty: 2,
    optionIds: ["A", "B", "C", "D"],
    correctOptionId: "A",
  },
  {
    id: "logic_cube_sphere",
    domain: "logicAnalogy",
    difficulty: 4,
    optionIds: ["A", "B", "C", "D"],
    correctOptionId: "C",
  },
] as const;
