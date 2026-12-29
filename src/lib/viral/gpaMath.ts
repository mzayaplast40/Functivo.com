/**
 * Pure TypeScript math engine for GPA (semester + cumulative + target),
 * Final Exam Grade Needed, and Weighted Course Grade.
 * Reuses shared decimal/parsing utilities from Phase 1 percentMath.ts.
 */

import { roundDecimal, safeParseNumber } from "./percentMath";
import {
  DEFAULT_AP_BONUS,
  DEFAULT_HONORS_BONUS,
  getPointsForLetter,
  isPassingLetter,
  LETTER_GRADES,
  mapPercentageToLetter,
  type CourseLevel,
  type GpaScaleId,
  type LetterGrade,
  type ScaleGradeThreshold,
} from "./gpaConfig";

export interface GpaCourseRow {
  id: string;
  name: string;
  gradeInputMode: "letter" | "percent";
  letter: LetterGrade;
  percent: string;
  credits: string;
  level: CourseLevel;
}

export interface GpaSemesterRecord {
  id: string;
  label: string;
  credits: number;
  unweightedGpa: number;
  weightedGpa: number;
}

export interface GpaComputedCourse {
  id: string;
  name: string;
  letter: LetterGrade;
  credits: number;
  level: CourseLevel;
  basePoints: number;
  bonus: number;
  weightedPoints: number;
  unweightedQuality: number;
  weightedQuality: number;
}

export interface GpaCalcOutput {
  valid: boolean;
  courses: GpaComputedCourse[];
  totalCredits: number;
  unweightedQualityPoints: number;
  weightedQualityPoints: number;
  unweightedGpa: number;
  weightedGpa: number;
  cumulativeUnweightedGpa: number | null;
  cumulativeWeightedGpa: number | null;
  cumulativeCredits: number;
}

function getCourseBonus(
  letter: LetterGrade,
  level: CourseLevel,
  honorsBonus: number,
  apBonus: number
): number {
  // Never award weighted bonus points to a failing grade (F)
  if (!isPassingLetter(letter)) return 0;
  if (level === "honors") return Math.max(0, honorsBonus);
  if (level === "apIbDual") return Math.max(0, apBonus);
  return 0;
}

export function calculateGpa(params: {
  courses: readonly GpaCourseRow[];
  scale: GpaScaleId;
  allowAPlus43: boolean;
  honorsBonus?: number;
  apBonus?: number;
  prevGpaRaw?: string;
  prevCreditsRaw?: string;
  thresholdTable?: readonly ScaleGradeThreshold[];
}): GpaCalcOutput {
  const honorsBonus =
    typeof params.honorsBonus === "number" && Number.isFinite(params.honorsBonus)
      ? params.honorsBonus
      : DEFAULT_HONORS_BONUS;
  const apBonus =
    typeof params.apBonus === "number" && Number.isFinite(params.apBonus)
      ? params.apBonus
      : DEFAULT_AP_BONUS;

  const computed: GpaComputedCourse[] = [];
  let totalCredits = 0;
  let uwQuality = 0;
  let wQuality = 0;

  for (const row of params.courses) {
    const cr = safeParseNumber(row.credits);
    if (!Number.isFinite(cr) || cr <= 0) continue;

    const effectiveLetter: LetterGrade =
      row.gradeInputMode === "percent"
        ? mapPercentageToLetter(safeParseNumber(row.percent), params.thresholdTable)
        : row.letter;

    const basePoints = getPointsForLetter(effectiveLetter, params.allowAPlus43);
    const bonus = getCourseBonus(effectiveLetter, row.level, honorsBonus, apBonus);
    const weightedPoints =
      params.scale === "us5"
        ? Math.min(5.0, basePoints + bonus)
        : basePoints + bonus;

    const uq = basePoints * cr;
    const wq = weightedPoints * cr;

    totalCredits += cr;
    uwQuality += uq;
    wQuality += wq;

    computed.push({
      id: row.id,
      name: row.name,
      letter: effectiveLetter,
      credits: cr,
      level: row.level,
      basePoints: roundDecimal(basePoints, 3),
      bonus: roundDecimal(bonus, 3),
      weightedPoints: roundDecimal(weightedPoints, 3),
      unweightedQuality: roundDecimal(uq, 3),
      weightedQuality: roundDecimal(wq, 3),
    });
  }

  const unweightedGpa = totalCredits > 0 ? uwQuality / totalCredits : 0;
  const weightedGpa = totalCredits > 0 ? wQuality / totalCredits : 0;

  const prevGpa = safeParseNumber(params.prevGpaRaw ?? "");
  const prevCredits = safeParseNumber(params.prevCreditsRaw ?? "");
  const hasPrev =
    Number.isFinite(prevGpa) &&
    prevGpa >= 0 &&
    Number.isFinite(prevCredits) &&
    prevCredits > 0;

  const cumCredits = hasPrev ? prevCredits + totalCredits : totalCredits;
  const cumUw =
    hasPrev && cumCredits > 0
      ? (prevGpa * prevCredits + uwQuality) / cumCredits
      : totalCredits > 0
        ? unweightedGpa
        : null;
  const cumW =
    hasPrev && cumCredits > 0
      ? (prevGpa * prevCredits + wQuality) / cumCredits
      : totalCredits > 0
        ? weightedGpa
        : null;

  return {
    valid: totalCredits > 0,
    courses: computed,
    totalCredits: roundDecimal(totalCredits, 2),
    unweightedQualityPoints: roundDecimal(uwQuality, 2),
    weightedQualityPoints: roundDecimal(wQuality, 2),
    unweightedGpa: roundDecimal(unweightedGpa, 3),
    weightedGpa: roundDecimal(weightedGpa, 3),
    cumulativeUnweightedGpa: cumUw !== null ? roundDecimal(cumUw, 3) : null,
    cumulativeWeightedGpa: cumW !== null ? roundDecimal(cumW, 3) : null,
    cumulativeCredits: roundDecimal(cumCredits, 2),
  };
}

export interface TargetGpaResult {
  valid: boolean;
  requiredGpa: number;
  status: "reachable" | "impossibleHigh" | "alreadyMet" | "invalid";
  maxScale: number;
}

export function calculateTargetGpa(params: {
  targetGpa: number;
  prevGpa: number;
  prevCredits: number;
  nextCredits: number;
  maxScale: number;
}): TargetGpaResult {
  const { targetGpa, prevGpa, prevCredits, nextCredits, maxScale } = params;
  if (
    !Number.isFinite(targetGpa) ||
    !Number.isFinite(prevGpa) ||
    !Number.isFinite(prevCredits) ||
    !Number.isFinite(nextCredits) ||
    nextCredits <= 0 ||
    prevCredits < 0 ||
    targetGpa < 0 ||
    prevGpa < 0
  ) {
    return { valid: false, requiredGpa: 0, status: "invalid", maxScale };
  }

  const required =
    (targetGpa * (prevCredits + nextCredits) - prevGpa * prevCredits) / nextCredits;
  const rounded = roundDecimal(required, 3);

  let status: TargetGpaResult["status"] = "reachable";
  if (required > maxScale + 1e-9) {
    status = "impossibleHigh";
  } else if (required <= 0) {
    status = "alreadyMet";
  }

  return { valid: true, requiredGpa: rounded, status, maxScale };
}

export interface FinalGradeResult {
  valid: boolean;
  error?: "invalidInput" | "weightZero" | "weightFull";
  requiredPct: number;
  status: "normal" | "above100" | "below0";
}

export function calculateFinalGradeNeeded(params: {
  currentPct: number;
  finalWeightPct: number;
  targetPct: number;
}): FinalGradeResult {
  const { currentPct, finalWeightPct, targetPct } = params;
  if (
    !Number.isFinite(currentPct) ||
    !Number.isFinite(finalWeightPct) ||
    !Number.isFinite(targetPct)
  ) {
    return { valid: false, error: "invalidInput", requiredPct: 0, status: "normal" };
  }
  if (finalWeightPct <= 0) {
    return { valid: false, error: "weightZero", requiredPct: 0, status: "normal" };
  }
  if (finalWeightPct >= 100) {
    return {
      valid: false,
      error: "weightFull",
      requiredPct: roundDecimal(targetPct, 2),
      status: targetPct > 100 ? "above100" : targetPct < 0 ? "below0" : "normal",
    };
  }

  const w = finalWeightPct / 100;
  const required = (targetPct - currentPct * (1 - w)) / w;
  const rounded = roundDecimal(required, 2);

  let status: FinalGradeResult["status"] = "normal";
  if (required > 100 + 1e-9) status = "above100";
  else if (required < 0 - 1e-9) status = "below0";

  return { valid: true, requiredPct: rounded, status };
}

export interface WeightedCategoryRow {
  id: string;
  label: string;
  weightPct: string;
  scorePct: string; // empty string = not graded yet
}

export interface WeightedCourseGradeResult {
  totalWeightPct: number;
  gradedWeightPct: number;
  remainingWeightPct: number;
  weightsBalanced: boolean;
  currentGradePct: number;
  bestCasePct: number;
  worstCasePct: number;
}

export function calculateWeightedCourseGrade(
  categories: readonly WeightedCategoryRow[]
): WeightedCourseGradeResult {
  let totalWeight = 0;
  let gradedWeight = 0;
  let weightedPoints = 0;

  for (const cat of categories) {
    const w = safeParseNumber(cat.weightPct);
    if (!Number.isFinite(w) || w < 0) continue;
    totalWeight += w;

    const rawScore = cat.scorePct.trim();
    if (rawScore === "") continue;
    const s = safeParseNumber(rawScore);
    if (!Number.isFinite(s)) continue;
    gradedWeight += w;
    weightedPoints += s * (w / 100);
  }

  const remainingWeight = Math.max(0, 100 - gradedWeight);
  const currentGrade =
    gradedWeight > 0 ? weightedPoints / (gradedWeight / 100) : 0;
  const bestCase = weightedPoints + 100 * (remainingWeight / 100);
  const worstCase = weightedPoints;

  return {
    totalWeightPct: roundDecimal(totalWeight, 2),
    gradedWeightPct: roundDecimal(gradedWeight, 2),
    remainingWeightPct: roundDecimal(remainingWeight, 2),
    weightsBalanced: Math.abs(totalWeight - 100) < 0.05,
    currentGradePct: roundDecimal(currentGrade, 2),
    bestCasePct: roundDecimal(Math.min(100, bestCase), 2),
    worstCasePct: roundDecimal(Math.max(0, worstCase), 2),
  };
}

export function normalizeCategoryWeights(
  categories: readonly WeightedCategoryRow[]
): WeightedCategoryRow[] {
  const nums = categories.map((c) => {
    const w = safeParseNumber(c.weightPct);
    return Number.isFinite(w) && w > 0 ? w : 0;
  });
  const sum = nums.reduce((a, b) => a + b, 0);
  if (sum <= 0) return [...categories];

  let running = 0;
  return categories.map((cat, idx) => {
    if (idx === categories.length - 1) {
      return { ...cat, weightPct: String(roundDecimal(Math.max(0, 100 - running), 2)) };
    }
    const scaled = roundDecimal((nums[idx]! / sum) * 100, 2);
    running += scaled;
    return { ...cat, weightPct: String(scaled) };
  });
}

/**
 * Parses bulk-pasted courses ("Course Name, A-, 3, Honors" or tab/space separated).
 */
export function parseBulkCourses(raw: string): GpaCourseRow[] {
  const out: GpaCourseRow[] = [];
  const lines = raw.split(/\r?\n/);
  const letterSet = new Set<string>(LETTER_GRADES);

  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    const parts = trimmed.split(/[,\t;]+/).map((p) => p.trim()).filter(Boolean);
    if (parts.length < 2) return;

    const name = parts[0]!.slice(0, 60);
    const gradeRaw = (parts[1] ?? "A").toUpperCase();
    const creditsRaw = parts[2] ?? "3";
    const levelRaw = (parts[3] ?? "").toLowerCase();

    let level: CourseLevel = "regular";
    if (levelRaw.includes("ap") || levelRaw.includes("ib") || levelRaw.includes("dual")) {
      level = "apIbDual";
    } else if (levelRaw.includes("honor")) {
      level = "honors";
    }

    const numCredits = safeParseNumber(creditsRaw);
    const credits = Number.isFinite(numCredits) && numCredits > 0 ? String(numCredits) : "3";

    if (letterSet.has(gradeRaw)) {
      out.push({
        id: `bulk-${Date.now()}-${idx}`,
        name,
        gradeInputMode: "letter",
        letter: gradeRaw as LetterGrade,
        percent: "90",
        credits,
        level,
      });
    } else {
      const pct = safeParseNumber(gradeRaw.replace("%", ""));
      if (Number.isFinite(pct)) {
        out.push({
          id: `bulk-${Date.now()}-${idx}`,
          name,
          gradeInputMode: "percent",
          letter: mapPercentageToLetter(pct),
          percent: String(Math.max(0, Math.min(100, pct))),
          credits,
          level,
        });
      }
    }
  });

  return out;
}

/** Running cumulative GPA timeline across saved semester records. */
export function buildCumulativeHistory(
  semesters: readonly GpaSemesterRecord[]
): Array<GpaSemesterRecord & { runningCumulative: number }> {
  let cumPts = 0;
  let cumCr = 0;
  return semesters.map((s) => {
    cumPts += s.unweightedGpa * s.credits;
    cumCr += s.credits;
    return {
      ...s,
      runningCumulative: cumCr > 0 ? roundDecimal(cumPts / cumCr, 3) : 0,
    };
  });
}
