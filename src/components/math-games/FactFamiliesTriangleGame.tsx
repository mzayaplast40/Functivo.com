"use client";

import React, { useCallback, useEffect, useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import { MATH_GAMES_STAGE1_UI } from "@/i18n/math-games-stage1-copy";
import { MATH_GAMES_STAGE2_UI } from "@/i18n/math-games-stage2-copy";
import {
  Difficulty,
  MathGameShell,
  TOTAL_ROUNDS,
  playGameTone,
  useBestStars,
} from "./MathGameShell";

interface FamilyRound {
  a: number;
  b: number;
  whole: number;
  eqKind: 0 | 1 | 2 | 3; // 0: a+b=?, 1: b+?=whole, 2: whole-a=?, 3: whole-?=a
  choices: number[];
}

const DEFAULT_ROUND: FamilyRound = { a: 2, b: 4, whole: 6, eqKind: 2, choices: [2, 3, 4, 6] };

function makeFamilyRound(diff: Difficulty, prevKey?: string): FamilyRound {
  const maxSum = diff === 0 ? 6 : diff === 1 ? 10 : 18;
  let a = 2;
  let b = 4;
  for (let i = 0; i < 16; i++) {
    const whole = 3 + Math.floor(Math.random() * (maxSum - 2));
    const left = 1 + Math.floor(Math.random() * (whole - 1));
    const right = whole - left;
    if (left !== right && `${left}-${right}` !== prevKey) {
      a = left;
      b = right;
      break;
    }
  }
  const whole = a + b;
  const eqKind = Math.floor(Math.random() * 4) as 0 | 1 | 2 | 3;
  const ans = eqKind === 0 ? whole : eqKind === 1 ? a : eqKind === 2 ? b : b;
  const set = new Set<number>([ans, a, b, whole]);
  let guard = 0;
  while (set.size < 4 && guard < 20) {
    guard++;
    const cand = Math.max(1, ans + (Math.floor(Math.random() * 5) - 2));
    set.add(cand);
  }
  return {
    a,
    b,
    whole,
    eqKind,
    choices: Array.from(set).slice(0, 4).sort((x, y) => x - y),
  };
}

function getEqParts(r: FamilyRound): { left: string; op: string; right: string; result: string; answer: number } {
  if (r.eqKind === 0) return { left: String(r.a), op: "+", right: String(r.b), result: "?", answer: r.whole };
  if (r.eqKind === 1) return { left: String(r.b), op: "+", right: "?", result: String(r.whole), answer: r.a };
  if (r.eqKind === 2) return { left: String(r.whole), op: "−", right: String(r.a), result: "?", answer: r.b };
  return { left: String(r.whole), op: "−", right: "?", result: String(r.a), answer: r.b };
}

export function FactFamiliesTriangleGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [puzzle, setPuzzle] = useState<FamilyRound>(DEFAULT_ROUND);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("fact-families-triangle", difficulty);

  useEffect(() => {
    setPuzzle(makeFamilyRound(difficulty));
  }, [difficulty]);

  const eq = getEqParts(puzzle);
  const earnedStars = score >= 5 ? 3 : score >= 3 ? 2 : score >= 1 ? 1 : 0;

  const startFresh = useCallback((d: Difficulty) => {
    setDifficulty(d);
    setRound(0);
    setScore(0);
    setPicked(null);
    setFeedback(null);
    setLocked(false);
    setWrongAttempts(0);
    setCompleted(false);
    setPuzzle(makeFamilyRound(d));
  }, []);

  const handleAnswer = (val: number) => {
    if (locked || completed) return;
    setPicked(val);
    if (val === eq.answer) {
      const gained = wrongAttempts === 0 ? 1 : 0;
      const nextScore = score + gained;
      setScore(nextScore);
      setLocked(true);
      playGameTone("success", soundOn);
      setFeedback({ type: "ok", text: ui.correct });

      window.setTimeout(() => {
        if (round + 1 >= TOTAL_ROUNDS) {
          const stars = nextScore >= 5 ? 3 : nextScore >= 3 ? 2 : nextScore >= 1 ? 1 : 0;
          record(stars);
          setCompleted(true);
          playGameTone("win", soundOn);
        } else {
          setRound((r) => r + 1);
          setPuzzle(makeFamilyRound(difficulty, `${puzzle.a}-${puzzle.b}`));
          setPicked(null);
          setWrongAttempts(0);
          setLocked(false);
          setFeedback(null);
        }
      }, 950);
    } else {
      setWrongAttempts((w) => w + 1);
      playGameTone("wrong", soundOn);
      setFeedback({ type: "err", text: ui.tryAgain });
    }
  };

  const renderSlot = (val: string) =>
    val === "?" ? (
      <span className="inline-flex h-11 min-w-[44px] items-center justify-center rounded-xl border-2 border-dashed border-amber-400 bg-amber-50 px-2.5 text-amber-900 dark:bg-amber-950/50 dark:text-amber-200">
        {locked ? eq.answer : "?"}
      </span>
    ) : (
      <span>{val}</span>
    );

  return (
    <MathGameShell
      ui={ui}
      difficulty={difficulty}
      onDifficultyChange={startFresh}
      round={round}
      score={score}
      bestStars={best}
      soundOn={soundOn}
      onToggleSound={() => setSoundOn((s) => !s)}
      onReset={() => startFresh(difficulty)}
      completed={completed}
      earnedStars={earnedStars}
      feedback={feedback}
      timerOnLabel={ui2.timerOn}
      timerOffLabel={ui2.timerOff}
    >
      <p className="text-center text-sm font-semibold text-slate-700 dark:text-slate-200">
        {ui2.familyPrompt}
      </p>

      {/* Fact Family Triangle SVG + 4 Related Equations */}
      <div className="grid items-center gap-6 md:grid-cols-2">
        <div className="flex justify-center">
          <svg
            viewBox="0 0 260 220"
            className="h-52 w-full max-w-[270px]"
            role="img"
            aria-label={`${puzzle.whole}, ${puzzle.a}, ${puzzle.b}`}
          >
            <polygon
              points="130,20 28,196 232,196"
              fill="#f8fafc"
              stroke="#0ea5e9"
              strokeWidth="4"
              strokeLinejoin="round"
              className="dark:fill-[#0c1d2e] dark:stroke-sky-500"
            />
            <text
              x="130"
              y="134"
              textAnchor="middle"
              className="fill-slate-400 text-[18px] font-bold dark:fill-slate-500"
            >
              + / −
            </text>
            {/* Peak Whole */}
            <circle cx="130" cy="48" r="28" fill="#f59e0b" />
            <text
              x="130"
              y="56"
              textAnchor="middle"
              className="fill-slate-950 text-[24px] font-extrabold"
            >
              {puzzle.whole}
            </text>
            {/* Left Part */}
            <circle cx="62" cy="176" r="26" fill="#0ea5e9" />
            <text
              x="62"
              y="184"
              textAnchor="middle"
              className="fill-white text-[22px] font-extrabold"
            >
              {puzzle.a}
            </text>
            {/* Right Part */}
            <circle cx="198" cy="176" r="26" fill="#10b981" />
            <text
              x="198"
              y="184"
              textAnchor="middle"
              className="fill-white text-[22px] font-extrabold"
            >
              {puzzle.b}
            </text>
          </svg>
        </div>

        <div className="space-y-3">
          {/* Active Question Equation */}
          <div
            dir="ltr"
            className="flex items-center justify-center gap-3 rounded-2xl border-2 border-amber-300 bg-amber-50/70 px-5 py-4 text-3xl font-extrabold tabular-nums text-slate-950 dark:border-amber-500/60 dark:bg-amber-950/30 dark:text-white"
          >
            {renderSlot(eq.left)}
            <span className="text-sky-600 dark:text-sky-400">{eq.op}</span>
            {renderSlot(eq.right)}
            <span>=</span>
            {renderSlot(eq.result)}
          </div>

          {/* All 4 Family Clues (revealed on lock) */}
          <div dir="ltr" className="grid grid-cols-2 gap-2 text-center text-xs font-bold tabular-nums text-slate-500 dark:text-slate-400">
            <div className="rounded-lg border border-slate-200 bg-slate-50 py-2 dark:border-slate-800 dark:bg-[#08111a]">
              {puzzle.a} + {puzzle.b} = {locked ? puzzle.whole : "·"}
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 py-2 dark:border-slate-800 dark:bg-[#08111a]">
              {puzzle.b} + {puzzle.a} = {locked ? puzzle.whole : "·"}
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 py-2 dark:border-slate-800 dark:bg-[#08111a]">
              {puzzle.whole} − {puzzle.a} = {locked ? puzzle.b : "·"}
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 py-2 dark:border-slate-800 dark:bg-[#08111a]">
              {puzzle.whole} − {puzzle.b} = {locked ? puzzle.a : "·"}
            </div>
          </div>
        </div>
      </div>

      {/* Answer Buttons */}
      <div dir="ltr" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {puzzle.choices.map((choice) => {
          const isChosen = picked === choice;
          const isCorrect = choice === eq.answer;
          let cls =
            "border-sky-300 bg-white text-slate-900 hover:border-sky-500 hover:bg-sky-50 dark:border-sky-800 dark:bg-[#0d1924] dark:text-white dark:hover:border-amber-400";
          if (locked && isCorrect) {
            cls = "border-emerald-500 bg-emerald-500 text-white dark:border-emerald-400 dark:bg-emerald-500";
          } else if (isChosen && !isCorrect) {
            cls = "border-rose-400 bg-rose-50 text-rose-800 dark:border-rose-600 dark:bg-rose-950/60 dark:text-rose-200";
          }
          return (
            <button
              key={choice}
              type="button"
              onClick={() => handleAnswer(choice)}
              disabled={locked}
              className={`min-h-[60px] rounded-2xl border-2 text-2xl font-extrabold tabular-nums transition-transform active:scale-95 ${cls}`}
            >
              {choice}
            </button>
          );
        })}
      </div>
    </MathGameShell>
  );
}
