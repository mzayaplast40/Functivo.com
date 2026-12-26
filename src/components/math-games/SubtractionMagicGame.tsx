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

interface SubRound {
  total: number;
  take: number;
  choices: number[];
}

const DEFAULT_ROUND: SubRound = { total: 5, take: 2, choices: [2, 3, 4, 5] };

function makeSubRound(diff: Difficulty, prevKey?: string): SubRound {
  const maxTotal = diff === 0 ? 5 : diff === 1 ? 8 : 10;
  let total = 5;
  let take = 2;
  for (let i = 0; i < 16; i++) {
    const t = 3 + Math.floor(Math.random() * (maxTotal - 2));
    const k = 1 + Math.floor(Math.random() * (t - 1));
    if (`${t}-${k}` !== prevKey) {
      total = t;
      take = k;
      break;
    }
  }
  const ans = total - take;
  const set = new Set<number>([ans]);
  const offsets = [-2, -1, 1, 2, 3];
  while (set.size < 4) {
    const cand = ans + offsets[Math.floor(Math.random() * offsets.length)];
    if (cand >= 0 && cand <= maxTotal) set.add(cand);
  }
  return { total, take, choices: Array.from(set).sort((x, y) => x - y) };
}

export function SubtractionMagicGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [puzzle, setPuzzle] = useState<SubRound>(DEFAULT_ROUND);
  const [hiddenIdx, setHiddenIdx] = useState<number[]>([]);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("subtraction-magic-10", difficulty);

  useEffect(() => {
    setPuzzle(makeSubRound(difficulty));
  }, [difficulty]);

  const ans = puzzle.total - puzzle.take;
  const earnedStars = score >= 5 ? 3 : score >= 3 ? 2 : score >= 1 ? 1 : 0;

  const startFresh = useCallback((d: Difficulty) => {
    setDifficulty(d);
    setRound(0);
    setScore(0);
    setHiddenIdx([]);
    setPicked(null);
    setFeedback(null);
    setLocked(false);
    setWrongAttempts(0);
    setCompleted(false);
    setPuzzle(makeSubRound(d));
  }, []);

  const toggleOrb = (index: number) => {
    if (locked || completed) return;
    playGameTone("pop", soundOn);
    setHiddenIdx((prev) =>
      prev.includes(index) ? prev.filter((x) => x !== index) : [...prev, index]
    );
  };

  const handleAnswer = (val: number) => {
    if (locked || completed) return;
    setPicked(val);
    if (val === ans) {
      const gained = wrongAttempts === 0 ? 1 : 0;
      const nextScore = score + gained;
      setScore(nextScore);
      setLocked(true);
      // Visually vanish the exact subtracted orbs from the right if player didn't yet
      if (hiddenIdx.length !== puzzle.take) {
        const autoHide: number[] = [];
        for (let i = puzzle.total - puzzle.take; i < puzzle.total; i++) autoHide.push(i);
        setHiddenIdx(autoHide);
      }
      playGameTone("success", soundOn);
      setFeedback({ type: "ok", text: `${ui.correct} (${puzzle.total} − ${puzzle.take} = ${ans})` });

      window.setTimeout(() => {
        if (round + 1 >= TOTAL_ROUNDS) {
          const stars = nextScore >= 5 ? 3 : nextScore >= 3 ? 2 : nextScore >= 1 ? 1 : 0;
          record(stars);
          setCompleted(true);
          playGameTone("win", soundOn);
        } else {
          setRound((r) => r + 1);
          setPuzzle(makeSubRound(difficulty, `${puzzle.total}-${puzzle.take}`));
          setHiddenIdx([]);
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
      {/* Equation Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{ui2.pickDiff}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">{ui2.hidePrompt}</p>
        </div>
        <div
          dir="ltr"
          className="inline-flex items-center gap-2 rounded-xl border border-violet-200 bg-violet-50 px-4 py-2 text-2xl font-extrabold tabular-nums text-violet-950 dark:border-violet-800 dark:bg-violet-950/50 dark:text-violet-200"
        >
          <span>{puzzle.total}</span>
          <span>−</span>
          <span className="text-rose-600 dark:text-rose-300">{puzzle.take}</span>
          <span>=</span>
          <span className="inline-flex h-9 min-w-[36px] items-center justify-center rounded-lg bg-white px-2 text-slate-950 shadow-sm dark:bg-[#08111a] dark:text-amber-300">
            {locked ? ans : "?"}
          </span>
        </div>
      </div>

      {/* Starry Stage with Interactive Magic Orbs */}
      <div className="rounded-2xl border border-violet-300/70 bg-gradient-to-br from-indigo-950 via-violet-950 to-purple-950 p-5 text-white shadow-inner">
        <div className="mb-3 flex items-center justify-between text-xs text-violet-200/90 tabular-nums">
          <span>
            {ui2.leftCount}: <strong className="text-amber-300">{puzzle.total - hiddenIdx.length}</strong>
          </span>
          <span dir="ltr">
            {hiddenIdx.length} / {puzzle.take} −
          </span>
        </div>
        <div className="flex min-h-[140px] flex-wrap items-center justify-center gap-3.5">
          {Array.from({ length: puzzle.total }).map((_, idx) => {
            const vanished = hiddenIdx.includes(idx);
            return (
              <button
                key={idx}
                type="button"
                onClick={() => toggleOrb(idx)}
                aria-pressed={vanished}
                aria-label={`${idx + 1}`}
                className={`flex h-14 w-14 items-center justify-center rounded-full transition-transform duration-150 active:scale-90 ${
                  vanished
                    ? "border-2 border-dashed border-violet-400/70 bg-transparent text-violet-300/70 opacity-60"
                    : "bg-gradient-to-br from-amber-200 via-fuchsia-400 to-violet-500 shadow-lg hover:scale-105"
                }`}
              >
                {vanished ? (
                  <span className="text-base font-bold" aria-hidden="true">×</span>
                ) : (
                  <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#fff7ed"
                      d="M12 2l2.1 6.3L20.4 10l-6.3 2.1L12 18.4l-2.1-6.3L3.6 10l6.3-1.7z"
                    />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Answer Buttons */}
      <div dir="ltr" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {puzzle.choices.map((choice) => {
          const isChosen = picked === choice;
          const isCorrect = choice === ans;
          let cls =
            "border-violet-300 bg-white text-slate-900 hover:border-violet-500 hover:bg-violet-50 dark:border-violet-800 dark:bg-[#0d1924] dark:text-white dark:hover:border-amber-400";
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
