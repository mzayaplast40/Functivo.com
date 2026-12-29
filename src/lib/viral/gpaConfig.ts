/**
 * Data-driven grading scale configuration and approximate international conversions.
 * All international conversions are explicitly labeled as approximate; institutions
 * publish their own authoritative equivalency tables.
 */

export type LetterGrade =
  | "A+"
  | "A"
  | "A-"
  | "B+"
  | "B"
  | "B-"
  | "C+"
  | "C"
  | "C-"
  | "D+"
  | "D"
  | "D-"
  | "F";

export const LETTER_GRADES: readonly LetterGrade[] = [
  "A+",
  "A",
  "A-",
  "B+",
  "B",
  "B-",
  "C+",
  "C",
  "C-",
  "D+",
  "D",
  "D-",
  "F",
];

export type CourseLevel = "regular" | "honors" | "apIbDual";

export type GpaScaleId = "us4" | "us5";

export type IntlConversionScaleId =
  | "uk"
  | "german"
  | "india10"
  | "saudi5"
  | "egypt4"
  | "turkey100";

export interface ScaleGradeThreshold {
  letter: LetterGrade;
  minPct: number;
  points4: number;
  points4WithAPlus: number;
}

/**
 * Default US 4.0 grading scale (with optional A+ = 4.3 variant).
 * Weighted bonuses: Honors +0.5, AP/IB/Dual +1.0 (passing grades only, never F).
 */
export const DEFAULT_US_SCALE_TABLE: readonly ScaleGradeThreshold[] = [
  { letter: "A+", minPct: 97, points4: 4.0, points4WithAPlus: 4.3 },
  { letter: "A", minPct: 93, points4: 4.0, points4WithAPlus: 4.0 },
  { letter: "A-", minPct: 90, points4: 3.7, points4WithAPlus: 3.7 },
  { letter: "B+", minPct: 87, points4: 3.3, points4WithAPlus: 3.3 },
  { letter: "B", minPct: 83, points4: 3.0, points4WithAPlus: 3.0 },
  { letter: "B-", minPct: 80, points4: 2.7, points4WithAPlus: 2.7 },
  { letter: "C+", minPct: 77, points4: 2.3, points4WithAPlus: 2.3 },
  { letter: "C", minPct: 73, points4: 2.0, points4WithAPlus: 2.0 },
  { letter: "C-", minPct: 70, points4: 1.7, points4WithAPlus: 1.7 },
  { letter: "D+", minPct: 67, points4: 1.3, points4WithAPlus: 1.3 },
  { letter: "D", minPct: 63, points4: 1.0, points4WithAPlus: 1.0 },
  { letter: "D-", minPct: 60, points4: 0.7, points4WithAPlus: 0.7 },
  { letter: "F", minPct: 0, points4: 0.0, points4WithAPlus: 0.0 },
];

export const DEFAULT_HONORS_BONUS = 0.5;
export const DEFAULT_AP_BONUS = 1.0;

/** Max GPA ceiling for a scale preset. */
export function getScaleMaxGpa(scale: GpaScaleId, allowAPlus43: boolean): number {
  if (scale === "us5") return 5.0;
  return allowAPlus43 ? 4.3 : 4.0;
}

export const DEFAULT_FINAL_LETTER_THRESHOLDS: readonly {
  letter: "A" | "B" | "C" | "D";
  targetPct: number;
}[] = [
  { letter: "A", targetPct: 90 },
  { letter: "B", targetPct: 80 },
  { letter: "C", targetPct: 70 },
  { letter: "D", targetPct: 60 },
];

export function isPassingLetter(letter: LetterGrade): boolean {
  return letter !== "F";
}

export function getPointsForLetter(
  letter: LetterGrade,
  allowAPlus43: boolean,
  customPoints?: Partial<Record<LetterGrade, number>>
): number {
  if (customPoints && typeof customPoints[letter] === "number" && Number.isFinite(customPoints[letter])) {
    return Math.max(0, customPoints[letter] as number);
  }
  const row = DEFAULT_US_SCALE_TABLE.find((r) => r.letter === letter);
  if (!row) return 0;
  return allowAPlus43 ? row.points4WithAPlus : row.points4;
}

export function mapPercentageToLetter(
  pct: number,
  table: readonly ScaleGradeThreshold[] = DEFAULT_US_SCALE_TABLE
): LetterGrade {
  const safe = Number.isFinite(pct) ? pct : 0;
  const sorted = [...table].sort((a, b) => b.minPct - a.minPct);
  for (const row of sorted) {
    if (safe >= row.minPct) return row.letter;
  }
  return "F";
}

export interface IntlConversionResult {
  scale: IntlConversionScaleId;
  valueLabel: string;
  numericValue: number | null;
}

/**
 * Approximate conversion helpers from a 4.0 GPA to common international scales.
 * Always display alongside the official-scale disclaimer.
 */
export function convertFromGpa4(
  gpa4Raw: number,
  scale: IntlConversionScaleId
): IntlConversionResult {
  const g = Math.max(0, Math.min(4.0, Number.isFinite(gpa4Raw) ? gpa4Raw : 0));

  switch (scale) {
    case "uk": {
      if (g >= 3.7) return { scale, valueLabel: "First-Class (1st)", numericValue: null };
      if (g >= 3.3) return { scale, valueLabel: "Upper Second (2:1)", numericValue: null };
      if (g >= 2.7) return { scale, valueLabel: "Lower Second (2:2)", numericValue: null };
      if (g >= 2.0) return { scale, valueLabel: "Third-Class (3rd)", numericValue: null };
      return { scale, valueLabel: "Pass / Fail", numericValue: null };
    }
    case "german": {
      // Inverted Bavarian approximation: 4.0 -> 1.0, 2.0 -> 3.0, 0 -> 5.0
      const de = Number(Math.max(1.0, Math.min(5.0, 5.0 - g)).toFixed(2));
      return { scale, valueLabel: de.toFixed(2), numericValue: de };
    }
    case "india10": {
      const in10 = Number(Math.min(10.0, g * 2.5).toFixed(2));
      return { scale, valueLabel: `${in10.toFixed(2)} / 10`, numericValue: in10 };
    }
    case "saudi5": {
      const sa5 = Number(Math.min(5.0, g * 1.25).toFixed(2));
      return { scale, valueLabel: `${sa5.toFixed(2)} / 5`, numericValue: sa5 };
    }
    case "egypt4": {
      return { scale, valueLabel: `${g.toFixed(2)} / 4`, numericValue: Number(g.toFixed(2)) };
    }
    case "turkey100": {
      // Approximate YÖK linear mapping: 4.0 -> 100, 2.0 -> 65, 0 -> 0
      const tr =
        g >= 2.0
          ? 65 + ((g - 2.0) / 2.0) * 35
          : (g / 2.0) * 65;
      const rounded = Number(Math.min(100, Math.max(0, tr)).toFixed(1));
      return { scale, valueLabel: `${rounded.toFixed(1)} / 100`, numericValue: rounded };
    }
  }
}

export const INTL_CONVERSION_SCALES: readonly IntlConversionScaleId[] = [
  "uk",
  "german",
  "india10",
  "saudi5",
  "egypt4",
  "turkey100",
];
