"use client";

import React, { useCallback, useEffect, useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import { MATH_GAMES_STAGE1_UI } from "@/i18n/math-games-stage1-copy";
import { MATH_GAMES_STAGE2_UI } from "@/i18n/math-games-stage2-copy";
import { MATH_GAMES_STAGE4_UI } from "@/i18n/math-games-stage4-copy";
import {
  Difficulty,
  MathGameShell,
  TOTAL_ROUNDS,
  playGameTone,
  useBestStars,
} from "./MathGameShell";

interface RemChoice {
  q: number;
  r: number;
}

interface RemRound {
  total: number;
  divisor: number;
  q: number;
  r: number;
  choices: RemChoice[];
}

const DEFAULT_ROUND: RemRound = {
  total: 14,
  divisor: 4,
  q: 3,
  r: 2,
  choices: [
    { q: 3, r: 2 },
    { q: 3, r: 1 },
    { q: 4, r: 2 },
    { q: 2, r: 3 },
  ],
};

function makeRemRound(diff: Difficulty, prevTotal?: number): RemRound {
  const minD = diff === 0 ? 2 : diff === 1 ? 3 : 4;
  const maxD = diff === 0 ? 4 : diff === 1 ? 6 : 8;
  const minQ = diff === 0 ? 2 : diff === 1 ? 2 : 3;
  const maxQ = diff === 0 ? 4 : diff === 1 ? 5 : 6;

  let divisor = 4;
  let q = 3;
  let r = 2;
  for (let i = 0; i < 20; i++) {
    const d = minD + Math.floor(Math.random() * (maxD - minD + 1));
    const qq = minQ + Math.floor(Math.random() * (maxQ - minQ + 1));
    const rr = 1 + Math.floor(Math.random() * (d - 1));
    const tot = d * qq + rr;
    if (tot !== prevTotal && tot <= 45) {
      divisor = d;
      q = qq;
      r = rr;
      break;
    }
  }
  const total = divisor * q + r;
  const seen = new Set<string>([`${q}-${r}`]);
  const choices: RemChoice[] = [{ q, r }];
  const offsets: [number, number][] = [
    [0, 1],
    [0, -1],
    [1, 0],
    [-1, 0],
    [1, -1],
    [-1, 1],
  ];
  let guard = 0;
  while (choices.length < 4 && guard < 40) {
    guard++;
    const [dq, dr] = offsets[Math.floor(Math.random() * offsets.length)];
    const cq = Math.max(1, q + dq);
    const cr = Math.max(0, Math.min(divisor - 1, r + dr));
    const key = `${cq}-${cr}`;
    if (!seen.has(key)) {
      seen.add(key);
      choices.push({ q: cq, r: cr });
    }
  }
  choices.sort(() => Math.random() - 0.5);
  return { total, divisor, q, r, choices };
}

export function DivisionRemaindersGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;
  const ui4 = MATH_GAMES_STAGE4_UI[locale] || MATH_GAMES_STAGE4_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [puzzle, setPuzzle] = useState<RemRound>(DEFAULT_ROUND);
  const [pickedKey, setPickedKey] = useState<string | null>(null);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("division-with-remainders", difficulty);

  useEffect(() => {
    setPuzzle(makeRemRound(difficulty));
  }, [difficulty]);

  const earnedStars = score >= 5 ? 3 : score >= 3 ? 2 : score >= 1 ? 1 : 0;

  const startFresh = useCallback((d: Difficulty) => {
    setDifficulty(d);
    setRound(0);
    setScore(0);
    setPickedKey(null);
    setFeedback(null);
    setLocked(false);
    setWrongAttempts(0);
    setCompleted(false);
    setPuzzle(makeRemRound(d));
  }, []);

  const handleAnswer = (choice: RemChoice) => {
    if (locked || completed) return;
    const key = `${choice.q}-${choice.r}`;
    setPickedKey(key);
    if (choice.q === puzzle.q && choice.r === puzzle.r) {
      const gained = wrongAttempts === 0 ? 1 : 0;
      const nextScore = score + gained;
      setScore(nextScore);
      setLocked(true);
      playGameTone("success", soundOn);
      setFeedback({
        type: "ok",
        text: `${ui.correct} (${puzzle.total} ÷ ${puzzle.divisor} = ${puzzle.q} R ${puzzle.r})`,
      });

      window.setTimeout(() => {
        if (round + 1 >= TOTAL_ROUNDS) {
          const stars = nextScore >= 5 ? 3 : nextScore >= 3 ? 2 : nextScore >= 1 ? 1 : 0;
          record(stars);
          setCompleted(true);
          playGameTone("win", soundOn);
        } else {
          setRound((r) => r + 1);
          setPuzzle((prev) => makeRemRound(difficulty, prev.total));
          setPickedKey(null);
          setWrongAttempts(0);
          setLocked(false);
          setFeedback(null);
        }
      }, 1000);
    } else {
      setWrongAttempts((w) => w + 1);
      playGameTone("wrong", soundOn);
      setFeedback({ type: "err", text: ui.tryAgain });
    }
  };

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
      {/* Equation Prompt */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
          {ui4.pickQuotientRem}
        </p>
        <div
          dir="ltr"
          className="inline-flex items-center gap-2 rounded-xl border border-violet-300 bg-violet-50 px-4 py-2 text-2xl font-black tabular-nums text-violet-950 dark:border-violet-800 dark:bg-violet-950/40 dark:text-violet-200"
        >
          <span>{puzzle.total}</span>
          <span>÷</span>
          <span>{puzzle.divisor}</span>
          <span>=</span>
          <span className="text-emerald-700 dark:text-emerald-300">{locked ? puzzle.q : "?"}</span>
          <span className="text-amber-600 dark:text-amber-300">R {locked ? puzzle.r : "?"}</span>
        </div>
      </div>

      {/* Visual Equal Groups + Dashed Remainder Tray */}
      <div dir="ltr" className="flex flex-wrap items-stretch justify-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-[#08111a]/75">
        {Array.from({ length: puzzle.divisor }).map((_, gIdx) => (
          <div
            key={gIdx}
            className="flex min-w-[66px] flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-sky-300 bg-white px-2.5 py-3 shadow-sm dark:border-sky-800 dark:bg-[#0d1924]"
          >
            <div className="flex max-w-[54px] flex-wrap justify-center gap-1.5">
              {Array.from({ length: puzzle.q }).map((__, i) => (
                <span key={i} className="inline-block h-4 w-4 rounded-full bg-sky-500" aria-hidden="true" />
              ))}
            </div>
          </div>
        ))}

        {/* Remainder Tray */}
        <div className="flex min-w-[78px] flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-amber-400 bg-amber-50/70 px-3 py-3 dark:bg-amber-950/30">
          <div className="flex max-w-[60px] flex-wrap justify-center gap-1.5">
            {Array.from({ length: puzzle.r }).map((_, i) => (
              <span key={i} className="inline-block h-4 w-4 rounded-full bg-amber-500 ring-2 ring-amber-200 dark:ring-amber-800" aria-hidden="true" />
            ))}
          </div>
          <span className="text-[10px] font-black uppercase text-amber-800 dark:text-amber-300">
            R
          </span>
        </div>
      </div>

      {/* Choice Cards */}
      <div dir="ltr" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {puzzle.choices.map((ch) => {
          const key = `${ch.q}-${ch.r}`;
          const isChosen = pickedKey === key;
          const isCorrect = ch.q === puzzle.q && ch.r === puzzle.r;
          let cls =
            "border-violet-300 bg-white text-slate-950 hover:border-violet-500 hover:bg-violet-50 dark:border-violet-800 dark:bg-[#0d1924] dark:text-white dark:hover:border-amber-400";
          if (locked && isCorrect) {
            cls = "border-emerald-500 bg-emerald-500 text-white";
          } else if (isChosen && !isCorrect) {
            cls = "border-rose-400 bg-rose-50 text-rose-800 dark:border-rose-600 dark:bg-rose-950/60 dark:text-rose-200";
          }
          return (
            <button
              key={key}
              type="button"
              onClick={() => handleAnswer(ch)}
              disabled={locked}
              className={`min-h-[64px] rounded-2xl border-2 px-3 text-lg font-black tabular-nums transition-transform active:scale-95 sm:text-xl ${cls}`}
            >
              {ch.q} <span className="opacity-80">R</span> {ch.r}
            </button>
          );
        })}
      </div>
    </MathGameShell>
  );
}
