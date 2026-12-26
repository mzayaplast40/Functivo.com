"use client";

import React, { useCallback, useEffect, useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import { MATH_GAMES_STAGE1_UI } from "@/i18n/math-games-stage1-copy";
import { MATH_GAMES_STAGE2_UI } from "@/i18n/math-games-stage2-copy";
import { MATH_GAMES_STAGE11_UI } from "@/i18n/math-games-stage11-copy";
import {
  Difficulty,
  MathGameShell,
  TOTAL_ROUNDS,
  playGameTone,
  useBestStars,
} from "./MathGameShell";

interface TermChip {
  text: string;
  group: "x" | "y" | "c";
}

interface CltRound {
  chips: TermChip[];
  answer: string;
  choices: string[];
}

const POOLS: Record<Difficulty, CltRound[]> = {
  0: [
    { chips: [{ text: "3x", group: "x" }, { text: "+2x", group: "x" }, { text: "+4", group: "c" }], answer: "5x + 4", choices: ["5x + 4", "9x", "6x + 4", "5x − 4"] },
    { chips: [{ text: "5x", group: "x" }, { text: "+3", group: "c" }, { text: "−2x", group: "x" }], answer: "3x + 3", choices: ["7x + 3", "3x + 3", "6x", "3x − 3"] },
    { chips: [{ text: "4x", group: "x" }, { text: "+2", group: "c" }, { text: "+x", group: "x" }, { text: "+5", group: "c" }], answer: "5x + 7", choices: ["4x + 7", "5x + 7", "12x", "5x + 3"] },
    { chips: [{ text: "6x", group: "x" }, { text: "+7", group: "c" }, { text: "−4", group: "c" }], answer: "6x + 3", choices: ["6x + 3", "6x + 11", "9x", "2x + 7"] },
    { chips: [{ text: "2x", group: "x" }, { text: "+5", group: "c" }, { text: "+3x", group: "x" }, { text: "−1", group: "c" }], answer: "5x + 4", choices: ["5x + 4", "5x + 6", "x + 4", "6x + 4"] },
  ],
  1: [
    { chips: [{ text: "4x", group: "x" }, { text: "+3y", group: "y" }, { text: "−x", group: "x" }, { text: "+2y", group: "y" }], answer: "3x + 5y", choices: ["3x + 5y", "5x + 5y", "8xy", "3x + y"] },
    { chips: [{ text: "7x", group: "x" }, { text: "−5", group: "c" }, { text: "−3x", group: "x" }, { text: "+2", group: "c" }], answer: "4x − 3", choices: ["4x + 7", "4x − 3", "10x − 3", "4x + 3"] },
    { chips: [{ text: "2y", group: "y" }, { text: "+6x", group: "x" }, { text: "+5y", group: "y" }, { text: "−2x", group: "x" }], answer: "4x + 7y", choices: ["4x + 7y", "8x + 7y", "4x + 3y", "11xy"] },
    { chips: [{ text: "x", group: "x" }, { text: "−4", group: "c" }, { text: "+3x", group: "x" }, { text: "+9", group: "c" }], answer: "4x + 5", choices: ["3x + 5", "4x + 5", "4x + 13", "4x − 5"] },
    { chips: [{ text: "5y", group: "y" }, { text: "−y", group: "y" }, { text: "+8", group: "c" }, { text: "−3", group: "c" }], answer: "4y + 5", choices: ["4y + 5", "5y + 5", "6y + 5", "4y + 11"] },
  ],
  2: [
    { chips: [{ text: "3x²", group: "y" }, { text: "+2x", group: "x" }, { text: "−x²", group: "y" }, { text: "+5x", group: "x" }], answer: "2x² + 7x", choices: ["2x² + 7x", "9x³", "4x² + 7x", "2x² + 3x"] },
    { chips: [{ text: "−2x", group: "x" }, { text: "+6", group: "c" }, { text: "+5x", group: "x" }, { text: "−9", group: "c" }], answer: "3x − 3", choices: ["7x − 3", "3x − 3", "−3x − 3", "3x + 3"] },
    { chips: [{ text: "4x²", group: "y" }, { text: "−3x", group: "x" }, { text: "+2", group: "c" }, { text: "+x²", group: "y" }, { text: "+3x", group: "x" }], answer: "5x² + 2", choices: ["5x² + 2", "5x² + 6x + 2", "4x² + 2", "3x² + 2"] },
    { chips: [{ text: "6y", group: "y" }, { text: "−4x", group: "x" }, { text: "−9y", group: "y" }, { text: "+x", group: "x" }], answer: "−3x − 3y", choices: ["−3x − 3y", "3x − 3y", "−5x + 3y", "−3x + 15y"] },
    { chips: [{ text: "2x²", group: "y" }, { text: "+4", group: "c" }, { text: "−5x²", group: "y" }, { text: "+7", group: "c" }], answer: "−3x² + 11", choices: ["−3x² + 11", "7x² + 11", "−3x² − 3", "3x² + 11"] },
  ],
};

const GROUP_STYLE: Record<TermChip["group"], string> = {
  x: "bg-sky-500 text-white border-sky-600",
  y: "bg-rose-500 text-white border-rose-600",
  c: "bg-amber-400 text-slate-950 border-amber-500",
};

function pickRound(diff: Difficulty, prev?: CltRound): CltRound {
  const pool = POOLS[diff];
  const filtered = pool.filter((p) => p.answer !== prev?.answer);
  return filtered[Math.floor(Math.random() * filtered.length)] || pool[0];
}

export function CombiningLikeTermsGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;
  const ui11 = MATH_GAMES_STAGE11_UI[locale] || MATH_GAMES_STAGE11_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [puzzle, setPuzzle] = useState<CltRound>(POOLS[0][0]);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("combining-like-terms", difficulty);

  useEffect(() => {
    setPuzzle(pickRound(difficulty));
  }, [difficulty]);

  const earnedStars = score >= 5 ? 3 : score >= 3 ? 2 : score >= 1 ? 1 : 0;

  const startFresh = useCallback((d: Difficulty) => {
    setDifficulty(d);
    setRound(0);
    setScore(0);
    setFeedback(null);
    setLocked(false);
    setWrongAttempts(0);
    setCompleted(false);
    setPuzzle(pickRound(d));
  }, []);

  const handlePick = (choice: string) => {
    if (locked || completed) return;
    if (choice === puzzle.answer) {
      const gained = wrongAttempts === 0 ? 1 : 0;
      const nextScore = score + gained;
      setScore(nextScore);
      setLocked(true);
      playGameTone("success", soundOn);
      setFeedback({ type: "ok", text: `${ui11.correctMsg} (${puzzle.answer})` });
      window.setTimeout(() => {
        if (round + 1 >= TOTAL_ROUNDS) {
          const finalStars = nextScore >= 5 ? 3 : nextScore >= 3 ? 2 : nextScore >= 1 ? 1 : 0;
          record(finalStars);
          playGameTone("win", soundOn);
          setCompleted(true);
        } else {
          setRound((r) => r + 1);
          setWrongAttempts(0);
          setLocked(false);
          setFeedback(null);
          setPuzzle(pickRound(difficulty, puzzle));
        }
      }, 950);
    } else {
      setWrongAttempts((w) => w + 1);
      playGameTone("wrong", soundOn);
      setFeedback({ type: "err", text: ui11.tryAgainMsg });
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
      <p className="text-center text-sm font-semibold text-slate-700 dark:text-slate-200">{ui11.cltPrompt}</p>

      <div dir="ltr" className="mx-auto flex max-w-xl flex-wrap items-center justify-center gap-2.5 rounded-2xl border border-slate-200 bg-slate-100 p-6 dark:border-slate-700 dark:bg-[#08111a]">
        {puzzle.chips.map((ch, idx) => (
          <span
            key={`${ch.text}-${idx}`}
            className={`rounded-xl border-2 px-4 py-2 font-mono text-2xl font-black shadow-sm ${GROUP_STYLE[ch.group]}`}
          >
            {ch.text}
          </span>
        ))}
      </div>

      <div className="mx-auto grid max-w-lg grid-cols-2 gap-3">
        {puzzle.choices.map((c) => (
          <button
            key={c}
            type="button"
            disabled={locked}
            onClick={() => handlePick(c)}
            dir="ltr"
            className="min-h-[52px] rounded-xl border-2 border-slate-200 bg-white px-4 py-3 font-mono text-xl font-black text-slate-900 hover:border-sky-400 hover:bg-sky-50 disabled:opacity-50 dark:border-slate-700 dark:bg-[#08111a] dark:text-white dark:hover:border-amber-400"
          >
            {c}
          </button>
        ))}
      </div>
    </MathGameShell>
  );
}
