"use client";

import React, { useEffect, useMemo, useState } from "react";
import { LOCALES, type LocaleCode } from "@/i18n/translations";
import { getViralPhase6Bundle } from "@/i18n/viral/phase6";
import {
  convertFromGpa4,
  DEFAULT_AP_BONUS,
  DEFAULT_FINAL_LETTER_THRESHOLDS,
  DEFAULT_HONORS_BONUS,
  getScaleMaxGpa,
  INTL_CONVERSION_SCALES,
  LETTER_GRADES,
  type CourseLevel,
  type GpaScaleId,
  type LetterGrade,
} from "@/lib/viral/gpaConfig";
import {
  buildCumulativeHistory,
  calculateFinalGradeNeeded,
  calculateGpa,
  calculateTargetGpa,
  calculateWeightedCourseGrade,
  normalizeCategoryWeights,
  parseBulkCourses,
  type GpaCourseRow,
  type GpaSemesterRecord,
  type WeightedCategoryRow,
} from "@/lib/viral/gpaMath";
import { safeParseNumber } from "@/lib/viral/percentMath";
import { CalculatorShell } from "./CalculatorShell";
import { NumberField } from "./NumberField";
import { ResultCard } from "./ResultCard";
import { SegmentedControl } from "./SegmentedControl";
import { DataTable, type DataTableColumn } from "./DataTable";
import { ShareButton } from "./ShareButton";
import { SimpleChart } from "./SimpleChart";

type GpaTab = "gpa" | "final" | "weighted";

const STORAGE_KEY = "functivo_viral_gpa_state_v1";

function createDefaultCourses(): GpaCourseRow[] {
  return [
    { id: "c-1", name: "Mathematics", gradeInputMode: "letter", letter: "A", percent: "95", credits: "3", level: "apIbDual" },
    { id: "c-2", name: "Physics", gradeInputMode: "letter", letter: "B", percent: "85", credits: "4", level: "honors" },
    { id: "c-3", name: "History", gradeInputMode: "letter", letter: "C", percent: "75", credits: "3", level: "regular" },
  ];
}

function createDefaultCategories(): WeightedCategoryRow[] {
  return [
    { id: "cat-1", label: "Homework", weightPct: "20", scorePct: "92" },
    { id: "cat-2", label: "Quizzes", weightPct: "15", scorePct: "86" },
    { id: "cat-3", label: "Midterm Tests", weightPct: "30", scorePct: "84" },
    { id: "cat-4", label: "Project", weightPct: "15", scorePct: "95" },
    { id: "cat-5", label: "Final Exam", weightPct: "20", scorePct: "" },
  ];
}

export function GpaWeightedGradeEnhanced({ locale }: { locale: LocaleCode }) {
  const copy = getViralPhase6Bundle(locale).gpa;
  const dir = LOCALES[locale].dir;
  const isRtl = dir === "rtl";
  const numFmt = useMemo(() => new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }), [locale]);
  const gpaFmt = useMemo(() => new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 3 }), [locale]);

  const [tab, setTab] = useState<GpaTab>("gpa");
  const [scale, setScale] = useState<GpaScaleId>("us4");
  const [allowAPlus43, setAllowAPlus43] = useState(false);
  const [honorsBonus, setHonorsBonus] = useState(String(DEFAULT_HONORS_BONUS));
  const [apBonus, setApBonus] = useState(String(DEFAULT_AP_BONUS));

  const [courses, setCourses] = useState<GpaCourseRow[]>(() => createDefaultCourses());
  const [bulkText, setBulkText] = useState("");
  const [prevGpa, setPrevGpa] = useState("3.50");
  const [prevCredits, setPrevCredits] = useState("60");
  const [semesterLabel, setSemesterLabel] = useState("");
  const [semesters, setSemesters] = useState<GpaSemesterRecord[]>([]);

  // Target GPA planner
  const [targetGpa, setTargetGpa] = useState("3.60");
  const [nextCredits, setNextCredits] = useState("15");

  // Final grade tab
  const [currentPct, setCurrentPct] = useState("88");
  const [finalWeightPct, setFinalWeightPct] = useState("25");
  const [targetPct, setTargetPct] = useState("90");
  const [thresholds, setThresholds] = useState<
    Array<{ letter: "A" | "B" | "C" | "D"; targetPct: string }>
  >(() =>
    DEFAULT_FINAL_LETTER_THRESHOLDS.map((t) => ({
      letter: t.letter,
      targetPct: String(t.targetPct),
    }))
  );

  // Weighted course grade tab
  const [categories, setCategories] = useState<WeightedCategoryRow[]>(() => createDefaultCategories());

  const [copiedSummary, setCopiedSummary] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<{
          scale: GpaScaleId;
          allowAPlus43: boolean;
          honorsBonus: string;
          apBonus: string;
          courses: GpaCourseRow[];
          prevGpa: string;
          prevCredits: string;
          semesters: GpaSemesterRecord[];
          categories: WeightedCategoryRow[];
        }>;
        if (parsed.scale === "us4" || parsed.scale === "us5") setScale(parsed.scale);
        if (typeof parsed.allowAPlus43 === "boolean") setAllowAPlus43(parsed.allowAPlus43);
        if (typeof parsed.honorsBonus === "string") setHonorsBonus(parsed.honorsBonus);
        if (typeof parsed.apBonus === "string") setApBonus(parsed.apBonus);
        if (Array.isArray(parsed.courses) && parsed.courses.length > 0) setCourses(parsed.courses);
        if (typeof parsed.prevGpa === "string") setPrevGpa(parsed.prevGpa);
        if (typeof parsed.prevCredits === "string") setPrevCredits(parsed.prevCredits);
        if (Array.isArray(parsed.semesters)) setSemesters(parsed.semesters);
        if (Array.isArray(parsed.categories) && parsed.categories.length > 0) setCategories(parsed.categories);
      }
    } catch {
      // ignore storage errors
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          scale,
          allowAPlus43,
          honorsBonus,
          apBonus,
          courses,
          prevGpa,
          prevCredits,
          semesters,
          categories,
        })
      );
    } catch {
      // ignore quota errors
    }
  }, [hydrated, scale, allowAPlus43, honorsBonus, apBonus, courses, prevGpa, prevCredits, semesters, categories]);

  const maxScale = getScaleMaxGpa(scale, allowAPlus43);

  const gpaOut = useMemo(
    () =>
      calculateGpa({
        courses,
        scale,
        allowAPlus43,
        honorsBonus: safeParseNumber(honorsBonus),
        apBonus: safeParseNumber(apBonus),
        prevGpaRaw: prevGpa,
        prevCreditsRaw: prevCredits,
      }),
    [courses, scale, allowAPlus43, honorsBonus, apBonus, prevGpa, prevCredits]
  );

  const targetOut = useMemo(
    () =>
      calculateTargetGpa({
        targetGpa: safeParseNumber(targetGpa),
        prevGpa: safeParseNumber(prevGpa),
        prevCredits: safeParseNumber(prevCredits),
        nextCredits: safeParseNumber(nextCredits),
        maxScale,
      }),
    [targetGpa, prevGpa, prevCredits, nextCredits, maxScale]
  );

  const finalOut = useMemo(
    () =>
      calculateFinalGradeNeeded({
        currentPct: safeParseNumber(currentPct),
        finalWeightPct: safeParseNumber(finalWeightPct),
        targetPct: safeParseNumber(targetPct),
      }),
    [currentPct, finalWeightPct, targetPct]
  );

  const finalLetterRows = useMemo(() => {
    return thresholds.map((t) => {
      const targetNum = safeParseNumber(t.targetPct);
      const calc = calculateFinalGradeNeeded({
        currentPct: safeParseNumber(currentPct),
        finalWeightPct: safeParseNumber(finalWeightPct),
        targetPct: targetNum,
      });
      return {
        letter: t.letter,
        targetPct: t.targetPct,
        neededPct: calc.requiredPct,
        status: calc.status,
        valid: calc.valid,
      };
    });
  }, [thresholds, currentPct, finalWeightPct]);

  const weightedOut = useMemo(() => calculateWeightedCourseGrade(categories), [categories]);

  const historyWithCum = useMemo(() => buildCumulativeHistory(semesters), [semesters]);

  const handleUpdateCourse = <K extends keyof GpaCourseRow>(
    id: string,
    key: K,
    value: GpaCourseRow[K]
  ) => {
    setCourses((prev) => prev.map((c) => (c.id === id ? { ...c, [key]: value } : c)));
  };

  const handleAddCourse = () => {
    setCourses((prev) => [
      ...prev,
      {
        id: `c-${Date.now()}`,
        name: "",
        gradeInputMode: "letter",
        letter: "A",
        percent: "93",
        credits: "3",
        level: "regular",
      },
    ]);
  };

  const handleDuplicateCourse = (row: GpaCourseRow) => {
    setCourses((prev) => [...prev, { ...row, id: `c-${Date.now()}` }]);
  };

  const handleMoveCourse = (idx: number, delta: -1 | 1) => {
    setCourses((prev) => {
      const target = idx + delta;
      if (target < 0 || target >= prev.length) return prev;
      const copyArr = [...prev];
      const temp = copyArr[idx]!;
      copyArr[idx] = copyArr[target]!;
      copyArr[target] = temp;
      return copyArr;
    });
  };

  const handleRemoveCourse = (id: string) => {
    setCourses((prev) => prev.filter((c) => c.id !== id));
  };

  const handleBulkImport = () => {
    const parsed = parseBulkCourses(bulkText);
    if (parsed.length === 0) return;
    setCourses((prev) => [...prev, ...parsed]);
    setBulkText("");
  };

  const handleSaveSemester = () => {
    if (!gpaOut.valid) return;
    const label = semesterLabel.trim() || `${copy.colSemester} ${semesters.length + 1}`;
    setSemesters((prev) => [
      ...prev,
      {
        id: `sem-${Date.now()}`,
        label,
        credits: gpaOut.totalCredits,
        unweightedGpa: gpaOut.unweightedGpa,
        weightedGpa: gpaOut.weightedGpa,
      },
    ]);
    setSemesterLabel("");
  };

  const handleExportCsv = () => {
    const header = ["Course", "Grade", "Credits", "Level", "BasePoints", "Bonus", "WeightedPoints"];
    const lines = gpaOut.courses.map((c) =>
      [c.name || "-", c.letter, c.credits, c.level, c.basePoints, c.bonus, c.weightedPoints]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(",")
    );
    const csv = [header.join(","), ...lines].join("\r\n");
    const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "functivo-gpa-summary.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const buildSummaryText = (): string => {
    if (tab === "gpa") {
      return `${copy.unweightedGpaLabel}: ${gpaFmt.format(gpaOut.unweightedGpa)} | ${copy.weightedGpaLabel}: ${gpaFmt.format(gpaOut.weightedGpa)} | ${copy.totalCreditsLabel}: ${numFmt.format(gpaOut.totalCredits)}`;
    }
    if (tab === "final") {
      return `${copy.requiredFinalLabel}: ${numFmt.format(finalOut.requiredPct)}%`;
    }
    return `${copy.currentCourseGradeLabel}: ${numFmt.format(weightedOut.currentGradePct)}% (${copy.bestCaseLabel}: ${numFmt.format(weightedOut.bestCasePct)}%)`;
  };

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(buildSummaryText());
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleLoadExample = () => {
    setCourses([
      { id: "ex-1", name: "AP Calculus", gradeInputMode: "letter", letter: "A", percent: "95", credits: "3", level: "apIbDual" },
      { id: "ex-2", name: "Biology", gradeInputMode: "letter", letter: "B", percent: "85", credits: "4", level: "regular" },
      { id: "ex-3", name: "World Literature", gradeInputMode: "letter", letter: "C", percent: "75", credits: "3", level: "regular" },
    ]);
    setPrevGpa("3.50");
    setPrevCredits("60");
    setTargetGpa("3.65");
    setNextCredits("15");
    setCurrentPct("88");
    setFinalWeightPct("25");
    setTargetPct("90");
    setCategories(createDefaultCategories());
  };

  const handleReset = () => {
    setScale("us4");
    setAllowAPlus43(false);
    setHonorsBonus(String(DEFAULT_HONORS_BONUS));
    setApBonus(String(DEFAULT_AP_BONUS));
    setCourses(createDefaultCourses());
    setPrevGpa("");
    setPrevCredits("");
    setSemesters([]);
    setCurrentPct("85");
    setFinalWeightPct("25");
    setTargetPct("90");
    setCategories(createDefaultCategories());
  };

  const tabOptions = useMemo(
    () => [
      { value: "gpa" as const, label: copy.tabGpa },
      { value: "final" as const, label: copy.tabFinal },
      { value: "weighted" as const, label: copy.tabWeighted },
    ],
    [copy.tabGpa, copy.tabFinal, copy.tabWeighted]
  );

  const scaleOptions = useMemo(
    () => [
      { value: "us4" as const, label: copy.scales.us4 },
      { value: "us5" as const, label: copy.scales.us5 },
    ],
    [copy.scales]
  );

  type FinalRow = (typeof finalLetterRows)[number];
  const finalColumns: readonly DataTableColumn<FinalRow>[] = useMemo(
    () => [
      {
        key: "letter",
        header: copy.colLetter,
        csvValue: (r) => r.letter,
        render: (r) => <span className="font-bold">{r.letter}</span>,
      },
      {
        key: "min",
        header: copy.colTargetPct,
        align: "end",
        csvValue: (r) => r.targetPct,
        render: (r) => <bdi dir="ltr">{r.targetPct}%</bdi>,
      },
      {
        key: "needed",
        header: copy.colNeededScore,
        align: "end",
        csvValue: (r) => r.neededPct,
        render: (r) => <bdi dir="ltr" className="font-bold tabular-nums">{r.valid ? `${numFmt.format(r.neededPct)}%` : "—"}</bdi>,
      },
      {
        key: "status",
        header: copy.colStatus,
        csvValue: (r) =>
          r.status === "above100"
            ? copy.statusAbove100
            : r.status === "below0"
              ? copy.statusBelow0
              : copy.statusReachable,
        render: (r) => (
          <span
            className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${
              r.status === "above100"
                ? "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                : r.status === "below0"
                  ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                  : "bg-sky-500/15 text-sky-700 dark:text-sky-300"
            }`}
          >
            {r.status === "above100"
              ? copy.statusAbove100
              : r.status === "below0"
                ? copy.statusBelow0
                : copy.statusReachable}
          </span>
        ),
      },
    ],
    [copy, numFmt]
  );

  type SemHistRow = (typeof historyWithCum)[number];
  const historyColumns: readonly DataTableColumn<SemHistRow>[] = useMemo(
    () => [
      { key: "sem", header: copy.colSemester, csvValue: (r) => r.label, render: (r) => <span className="font-semibold">{r.label}</span> },
      { key: "cr", header: copy.colCredits, align: "end", csvValue: (r) => r.credits, render: (r) => <bdi dir="ltr">{numFmt.format(r.credits)}</bdi> },
      { key: "term", header: copy.colTermGpa, align: "end", csvValue: (r) => r.unweightedGpa, render: (r) => <bdi dir="ltr">{gpaFmt.format(r.unweightedGpa)}</bdi> },
      { key: "cum", header: copy.colRunningCum, align: "end", csvValue: (r) => r.runningCumulative, render: (r) => <bdi dir="ltr" className="font-bold text-amber-700 dark:text-amber-300">{gpaFmt.format(r.runningCumulative)}</bdi> },
    ],
    [copy, gpaFmt, numFmt]
  );

  // SVG line chart for running cumulative GPA
  const renderHistoryLineChart = () => {
    if (historyWithCum.length < 2) return null;
    const w = 320;
    const h = 110;
    const padX = 24;
    const padY = 16;
    const maxY = maxScale;
    const pts = historyWithCum.map((s, i) => {
      const ratio = historyWithCum.length > 1 ? i / (historyWithCum.length - 1) : 0;
      const x = isRtl ? w - padX - ratio * (w - padX * 2) : padX + ratio * (w - padX * 2);
      const y = h - padY - (Math.min(maxY, Math.max(0, s.runningCumulative)) / maxY) * (h - padY * 2);
      return { x, y, val: s.runningCumulative, label: s.label };
    });
    const d = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
    return (
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#08111a]/75">
        <svg viewBox={`0 0 ${w} ${h}`} className="h-28 w-full" role="img" aria-label={copy.historyHeading}>
          <line x1={padX} y1={h - padY} x2={w - padX} y2={h - padY} stroke="currentColor" className="text-slate-300 dark:text-slate-700" strokeWidth="1" />
          <path d={d} fill="none" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          {pts.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r="4" fill="#10b981" />
          ))}
        </svg>
      </div>
    );
  };

  const inputsPanel = (
    <div className="space-y-4">
      <SegmentedControl<GpaTab>
        options={tabOptions}
        value={tab}
        onChange={(v) => setTab(v)}
        ariaLabel={copy.title}
      />

      <p className="text-[11px] text-slate-500 dark:text-slate-400">
        {copy.scaleSeparationHint}
      </p>

      {tab === "gpa" && (
        <div className="space-y-4">
          <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]/70">
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
              {copy.scaleLabel}
            </span>
            <SegmentedControl<GpaScaleId>
              options={scaleOptions}
              value={scale}
              onChange={(v) => setScale(v)}
              ariaLabel={copy.scaleLabel}
              compact
            />
            <label className="flex cursor-pointer items-center gap-2 pt-1 text-xs text-slate-700 dark:text-slate-200">
              <input
                type="checkbox"
                checked={allowAPlus43}
                onChange={(e) => setAllowAPlus43(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-amber-500"
              />
              <span>{copy.aPlus43Toggle}</span>
            </label>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <NumberField
                id="gpa-honors-bonus"
                label={copy.honorsBonusLabel}
                value={honorsBonus}
                onChange={setHonorsBonus}
                min={0}
                max={2}
                step="0.1"
              />
              <NumberField
                id="gpa-ap-bonus"
                label={copy.apBonusLabel}
                value={apBonus}
                onChange={setApBonus}
                min={0}
                max={2}
                step="0.1"
              />
            </div>
          </div>

          <div className="space-y-2">
            {courses.map((row, idx) => (
              <div
                key={row.id}
                className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#08111a]/70"
              >
                <div className="grid grid-cols-12 gap-2">
                  <input
                    type="text"
                    value={row.name}
                    onChange={(e) => handleUpdateCourse(row.id, "name", e.target.value)}
                    placeholder={`${copy.courseNameLabel} ${idx + 1}`}
                    className="col-span-7 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
                  />
                  <input
                    type="number"
                    dir="ltr"
                    min="0"
                    step="0.5"
                    value={row.credits}
                    onChange={(e) => handleUpdateCourse(row.id, "credits", e.target.value)}
                    aria-label={copy.creditsLabel}
                    placeholder={copy.creditsLabel}
                    className="col-span-5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs tabular-nums dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
                  />
                </div>
                <div className="grid grid-cols-12 items-center gap-2">
                  <div className="col-span-3 flex overflow-hidden rounded-lg border border-slate-300 text-[10px] font-semibold dark:border-slate-700">
                    <button
                      type="button"
                      onClick={() => handleUpdateCourse(row.id, "gradeInputMode", "letter")}
                      className={`flex-1 py-1.5 ${
                        row.gradeInputMode === "letter" ? "bg-amber-500 text-slate-950" : "bg-white text-slate-600 dark:bg-[#0d1924] dark:text-slate-300"
                      }`}
                    >
                      {copy.gradeModeLetter}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleUpdateCourse(row.id, "gradeInputMode", "percent")}
                      className={`flex-1 py-1.5 ${
                        row.gradeInputMode === "percent" ? "bg-amber-500 text-slate-950" : "bg-white text-slate-600 dark:bg-[#0d1924] dark:text-slate-300"
                      }`}
                    >
                      {copy.gradeModePercent}
                    </button>
                  </div>
                  {row.gradeInputMode === "letter" ? (
                    <select
                      value={row.letter}
                      onChange={(e) => handleUpdateCourse(row.id, "letter", e.target.value as LetterGrade)}
                      aria-label={copy.gradeLabel}
                      className="col-span-4 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs font-semibold dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
                    >
                      {LETTER_GRADES.map((lg) => (
                        <option key={lg} value={lg}>{lg}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="number"
                      dir="ltr"
                      min="0"
                      max="100"
                      value={row.percent}
                      onChange={(e) => handleUpdateCourse(row.id, "percent", e.target.value)}
                      aria-label={copy.gradeLabel}
                      className="col-span-4 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs tabular-nums dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
                    />
                  )}
                  <select
                    value={row.level}
                    onChange={(e) => handleUpdateCourse(row.id, "level", e.target.value as CourseLevel)}
                    aria-label={copy.levelLabel}
                    className="col-span-5 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-[11px] font-medium dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
                  >
                    <option value="regular">{copy.levels.regular}</option>
                    <option value="honors">{copy.levels.honors}</option>
                    <option value="apIbDual">{copy.levels.apIbDual}</option>
                  </select>
                </div>
                <div className="flex flex-wrap items-center justify-end gap-1.5 text-[10px] font-semibold">
                  <button type="button" onClick={() => handleMoveCourse(idx, -1)} className="rounded px-1.5 py-0.5 text-slate-600 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-800">{copy.moveUpLabel}</button>
                  <button type="button" onClick={() => handleMoveCourse(idx, 1)} className="rounded px-1.5 py-0.5 text-slate-600 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-800">{copy.moveDownLabel}</button>
                  <button type="button" onClick={() => handleDuplicateCourse(row)} className="rounded px-1.5 py-0.5 text-sky-700 hover:bg-sky-500/15 dark:text-sky-300">{copy.duplicateLabel}</button>
                  <button type="button" onClick={() => handleRemoveCourse(row.id)} className="rounded px-1.5 py-0.5 text-rose-600 hover:bg-rose-500/15 dark:text-rose-400">{copy.removeLabel}</button>
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={handleAddCourse}
              className="w-full rounded-xl border border-amber-500/60 bg-amber-500/15 py-2 text-xs font-bold text-amber-900 hover:bg-amber-500/25 dark:text-amber-200"
            >
              + {copy.addCourseButton}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <NumberField id="gpa-prev" label={copy.prevGpaLabel} value={prevGpa} onChange={setPrevGpa} min={0} max={5} step="0.01" />
            <NumberField id="gpa-prev-cr" label={copy.prevCreditsLabel} value={prevCredits} onChange={setPrevCredits} min={0} step="0.5" />
          </div>

          <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#08111a]/70">
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">{copy.bulkPasteHeading}</span>
            <textarea
              rows={3}
              value={bulkText}
              onChange={(e) => setBulkText(e.target.value)}
              placeholder={copy.bulkPastePlaceholder}
              className="w-full rounded-lg border border-slate-300 bg-white p-2 text-xs dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
            />
            <button
              type="button"
              onClick={handleBulkImport}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold hover:border-amber-500 dark:border-slate-700 dark:bg-[#0d1924]"
            >
              {copy.bulkPasteButton}
            </button>
          </div>
        </div>
      )}

      {tab === "final" && (
        <div className="space-y-3">
          <NumberField id="fg-current" label={copy.currentGradeLabel} value={currentPct} onChange={setCurrentPct} suffix="%" />
          <NumberField id="fg-weight" label={copy.finalWeightLabel} value={finalWeightPct} onChange={setFinalWeightPct} min={0} max={100} suffix="%" />
          <NumberField id="fg-target" label={copy.targetGradeLabel} value={targetPct} onChange={setTargetPct} suffix="%" />
          <div className="grid grid-cols-4 gap-2 pt-1">
            {thresholds.map((t, i) => (
              <div key={t.letter} className="space-y-1">
                <label htmlFor={`th-${t.letter}`} className="block text-[10px] font-bold text-slate-600 dark:text-slate-300">
                  {t.letter} min %
                </label>
                <input
                  id={`th-${t.letter}`}
                  type="number"
                  dir="ltr"
                  value={t.targetPct}
                  onChange={(e) =>
                    setThresholds((prev) =>
                      prev.map((row, idx) => (idx === i ? { ...row, targetPct: e.target.value } : row))
                    )
                  }
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 px-2 py-1 text-xs tabular-nums dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "weighted" && (
        <div className="space-y-3">
          {categories.map((cat) => (
            <div key={cat.id} className="grid grid-cols-12 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-2.5 dark:border-slate-800 dark:bg-[#08111a]/70">
              <input
                type="text"
                value={cat.label}
                onChange={(e) =>
                  setCategories((prev) => prev.map((c) => (c.id === cat.id ? { ...c, label: e.target.value } : c)))
                }
                aria-label={copy.categoryNameLabel}
                className="col-span-5 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
              />
              <input
                type="number"
                dir="ltr"
                min="0"
                step="0.5"
                value={cat.weightPct}
                onChange={(e) =>
                  setCategories((prev) => prev.map((c) => (c.id === cat.id ? { ...c, weightPct: e.target.value } : c)))
                }
                aria-label={copy.categoryWeightLabel}
                placeholder="%"
                className="col-span-3 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs tabular-nums dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
              />
              <input
                type="number"
                dir="ltr"
                value={cat.scorePct}
                onChange={(e) =>
                  setCategories((prev) => prev.map((c) => (c.id === cat.id ? { ...c, scorePct: e.target.value } : c)))
                }
                aria-label={copy.categoryScoreLabel}
                placeholder="—"
                className="col-span-3 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs tabular-nums dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
              />
              <button
                type="button"
                aria-label={copy.removeLabel}
                onClick={() => setCategories((prev) => prev.filter((c) => c.id !== cat.id))}
                className="col-span-1 text-xs font-bold text-rose-600 hover:underline"
              >
                ×
              </button>
            </div>
          ))}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                setCategories((prev) => [
                  ...prev,
                  { id: `cat-${Date.now()}`, label: copy.categoryNameLabel, weightPct: "10", scorePct: "" },
                ])
              }
              className="rounded-lg border border-amber-500/60 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-900 dark:text-amber-200"
            >
              + {copy.addCategoryButton}
            </button>
            <button
              type="button"
              onClick={() => setCategories((prev) => normalizeCategoryWeights(prev))}
              className="rounded-lg border border-sky-500/60 bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-900 dark:text-sky-200"
            >
              {copy.normalizeButton}
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-2 pt-1">
        <button type="button" onClick={handleLoadExample} className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold hover:border-amber-500 dark:border-slate-700 dark:bg-[#08111a]">
          {copy.loadExampleLabel}
        </button>
        <button type="button" onClick={handleReset} className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold hover:border-amber-500 dark:border-slate-700 dark:bg-[#08111a]">
          {copy.resetLabel}
        </button>
        <button type="button" onClick={() => window.print()} className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold hover:border-amber-500 dark:border-slate-700 dark:bg-[#08111a]">
          {copy.printLabel}
        </button>
      </div>
    </div>
  );

  const resultsPanel = (
    <div className="space-y-4">
      {tab === "gpa" && (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <ResultCard label={copy.unweightedGpaLabel} value={gpaFmt.format(gpaOut.unweightedGpa)} highlight />
            <ResultCard label={copy.weightedGpaLabel} value={gpaFmt.format(gpaOut.weightedGpa)} tone="emerald" />
            <ResultCard
              label={copy.cumulativeUnweightedLabel}
              value={gpaOut.cumulativeUnweightedGpa !== null ? gpaFmt.format(gpaOut.cumulativeUnweightedGpa) : "—"}
              tone="sky"
            />
            <ResultCard
              label={copy.cumulativeWeightedLabel}
              value={gpaOut.cumulativeWeightedGpa !== null ? gpaFmt.format(gpaOut.cumulativeWeightedGpa) : "—"}
              tone="sky"
            />
            <ResultCard label={copy.totalCreditsLabel} value={numFmt.format(gpaOut.totalCredits)} />
            <ResultCard label={copy.qualityPointsLabel} value={numFmt.format(gpaOut.unweightedQualityPoints)} />
          </div>

          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#08111a]/70">
            <input
              type="text"
              value={semesterLabel}
              onChange={(e) => setSemesterLabel(e.target.value)}
              placeholder={copy.semesterNamePlaceholder}
              className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-[#0d1924] dark:text-white"
            />
            <button
              type="button"
              onClick={handleSaveSemester}
              className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400"
            >
              {copy.saveSemesterLabel}
            </button>
          </div>

          {historyWithCum.length > 0 && (
            <div className="space-y-2.5">
              {renderHistoryLineChart()}
              <DataTable
                caption={copy.historyHeading}
                columns={historyColumns}
                rows={historyWithCum}
                rowKey={(r) => r.id}
              />
            </div>
          )}

          {/* Target GPA Planner */}
          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white">{copy.targetHeading}</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <NumberField id="tg-goal" label={copy.targetGpaLabel} value={targetGpa} onChange={setTargetGpa} min={0} max={5} step="0.01" />
              <NumberField id="tg-next-cr" label={copy.nextCreditsLabel} value={nextCredits} onChange={setNextCredits} min={0.5} step="0.5" />
            </div>
            <ResultCard
              label={copy.requiredGpaLabel}
              value={targetOut.valid ? gpaFmt.format(targetOut.requiredGpa) : "—"}
              tone={
                targetOut.status === "impossibleHigh"
                  ? "rose"
                  : targetOut.status === "alreadyMet"
                    ? "emerald"
                    : "amber"
              }
              subtext={
                targetOut.status === "impossibleHigh"
                  ? copy.targetImpossibleHigh
                  : targetOut.status === "alreadyMet"
                    ? copy.targetAlreadyMet
                    : targetOut.status === "reachable"
                      ? copy.targetReachable
                      : copy.targetInvalid
              }
            />
          </div>

          {/* Approximate International Conversions */}
          <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white">{copy.intlHeading}</h3>
            <p className="text-[11px] text-amber-800 dark:text-amber-300">{copy.approxConversionNote}</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {INTL_CONVERSION_SCALES.map((sc) => {
                const res = convertFromGpa4(gpaOut.unweightedGpa, sc);
                return (
                  <div key={sc} className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-[#0d1924]">
                    <span className="text-slate-600 dark:text-slate-300">{copy.intlScales[sc]}</span>
                    <bdi dir="ltr" className="font-bold text-slate-900 tabular-nums dark:text-white">{res.valueLabel}</bdi>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

      {tab === "final" && (
        <div className="space-y-4">
          {!finalOut.valid ? (
            <div role="alert" className="rounded-xl border border-rose-300 bg-rose-500/10 p-4 text-xs font-medium text-rose-700 dark:border-rose-500/40 dark:text-rose-300">
              {finalOut.error === "weightZero"
                ? copy.finalErrorWeightZero
                : finalOut.error === "weightFull"
                  ? copy.finalErrorWeightFull
                  : copy.finalErrorInvalid}
            </div>
          ) : (
            <ResultCard
              label={copy.requiredFinalLabel}
              value={`${numFmt.format(finalOut.requiredPct)}%`}
              highlight
              tone={
                finalOut.status === "above100"
                  ? "rose"
                  : finalOut.status === "below0"
                    ? "emerald"
                    : "amber"
              }
              subtext={
                finalOut.status === "above100"
                  ? copy.finalAbove100Warning
                  : finalOut.status === "below0"
                    ? copy.finalBelow0Notice
                    : undefined
              }
            />
          )}
          <DataTable
            caption={copy.finalTableCaption}
            columns={finalColumns}
            rows={finalLetterRows}
            rowKey={(r) => r.letter}
          />
        </div>
      )}

      {tab === "weighted" && (
        <div className="space-y-4">
          {!weightedOut.weightsBalanced && (
            <div className="rounded-xl border border-amber-400/50 bg-amber-500/10 p-3 text-xs font-medium text-amber-900 dark:text-amber-200">
              {copy.weightSumLabel}: <bdi dir="ltr">{numFmt.format(weightedOut.totalWeightPct)}%</bdi> — {copy.weightNotBalancedNote}
            </div>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <ResultCard label={copy.currentCourseGradeLabel} value={`${numFmt.format(weightedOut.currentGradePct)}%`} highlight />
            <ResultCard label={copy.remainingWeightLabel} value={`${numFmt.format(weightedOut.remainingWeightPct)}%`} tone="sky" />
            <ResultCard label={copy.bestCaseLabel} value={`${numFmt.format(weightedOut.bestCasePct)}%`} tone="emerald" />
            <ResultCard label={copy.worstCaseLabel} value={`${numFmt.format(weightedOut.worstCasePct)}%`} tone="rose" />
          </div>
          <SimpleChart
            ariaLabel={copy.weightSumLabel}
            segments={[
              {
                label: copy.currentCourseGradeLabel,
                value: weightedOut.gradedWeightPct,
                displayValue: `${numFmt.format(weightedOut.gradedWeightPct)}%`,
                color: "#10b981",
              },
              {
                label: copy.remainingWeightLabel,
                value: weightedOut.remainingWeightPct,
                displayValue: `${numFmt.format(weightedOut.remainingWeightPct)}%`,
                color: "#64748b",
              },
            ]}
          />
        </div>
      )}
    </div>
  );

  return (
    <CalculatorShell
      dir={dir}
      badge={scale === "us5" ? "5.0" : allowAPlus43 ? "4.3" : "4.0"}
      title={copy.title}
      subtitle={copy.subtitle}
      actions={
        <>
          <button
            type="button"
            onClick={handleExportCsv}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold hover:border-amber-500 dark:border-slate-700 dark:bg-[#08111a]"
          >
            {copy.exportCsvLabel}
          </button>
          <button
            type="button"
            onClick={handleCopySummary}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold hover:border-amber-500 dark:border-slate-700 dark:bg-[#08111a]"
          >
            {copiedSummary ? copy.copiedLabel : copy.copySummaryLabel}
          </button>
          <ShareButton
            label={copy.shareLinkLabel}
            copiedLabel={copy.copiedLabel}
            shareTitle={copy.title}
            shareText={buildSummaryText()}
          />
        </>
      }
      inputsPanel={inputsPanel}
      resultsPanel={resultsPanel}
      footerSlot={
        <p className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-[11px] leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-[#08111a]/70 dark:text-slate-300">
          {copy.disclaimerNote}
        </p>
      }
    />
  );
}
