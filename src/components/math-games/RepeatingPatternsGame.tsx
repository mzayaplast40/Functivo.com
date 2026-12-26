"use client";

import React, { useCallback, useEffect, useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import { MATH_GAMES_STAGE1_UI } from "@/i18n/math-games-stage1-copy";
import { MATH_GAMES_STAGE2_UI } from "@/i18n/math-games-stage2-copy";
import { MATH_GAMES_STAGE3_UI } from "@/i18n/math-games-stage3-copy";
import {
  Difficulty,
  MathGameShell,
  TOTAL_ROUNDS,
  playGameTone,
  useBestStars,
} from "./MathGameShell";

type Token =
  | { kind: "shape"; id: "circle" | "triangle" | "square" | "diamond" | "star" | "hex" }
  | { kind: "num"; value: number; color: string };

interface PatternRound {
  sequence: Token[];
  missingIdx: number;
  answer: Token;
  choices: Token[];
  coreLen: number;
}

const SHAPE_TOKENS: Token[] = [
  { kind: "shape", id: "circle" },
  { kind: "shape", id: "triangle" },
  { kind: "shape", id: "square" },
  { kind: "shape", id: "diamond" },
  { kind: "shape", id: "star" },
  { kind: "shape", id: "hex" },
];

const NUM_COLORS = ["#f43f5e", "#0ea5e9", "#f59e0b", "#10b981"];

function tokenKey(t: Token): string {
  return t.kind === "shape" ? `s-${t.id}` : `n-${t.value}`;
}

function ShapeSvg({ id, size = 38 }: { id: "circle" | "triangle" | "square" | "diamond" | "star" | "hex"; size?: number }) {
  if (id === "circle") {
    return (
      <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
        <circle cx="20" cy="20" r="15" fill="#f43f5e" stroke="#fecdd3" strokeWidth="2" />
      </svg>
    );
  }
  if (id === "triangle") {
    return (
      <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
        <polygon points="20,4 36,34 4,34" fill="#f59e0b" stroke="#fef3c7" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    );
  }
  if (id === "square") {
    return (
      <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
        <rect x="6" y="6" width="28" height="28" rx="6" fill="#0ea5e9" stroke="#bae6fd" strokeWidth="2" />
      </svg>
    );
  }
  if (id === "diamond") {
    return (
      <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
        <polygon points="20,3 37,20 20,37 3,20" fill="#a855f7" stroke="#f3e8ff" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    );
  }
  if (id === "star") {
    return (
      <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
        <polygon
          points="20,3 25,14 37,15 28,23 31,35 20,29 9,35 12,23 3,15 15,14"
          fill="#10b981"
          stroke="#d1fae5"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <polygon
        points="20,3 35,11 35,29 20,37 5,29 5,11"
        fill="#ec4899"
        stroke="#fce7f3"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const DEFAULT_ROUND: PatternRound = {
  sequence: [
    SHAPE_TOKENS[0],
    SHAPE_TOKENS[1],
    SHAPE_TOKENS[0],
    SHAPE_TOKENS[1],
    SHAPE_TOKENS[0],
    SHAPE_TOKENS[1],
  ],
  missingIdx: 5,
  answer: SHAPE_TOKENS[1],
  choices: [SHAPE_TOKENS[0], SHAPE_TOKENS[1], SHAPE_TOKENS[2], SHAPE_TOKENS[3]],
  coreLen: 2,
};

function makePatternRound(diff: Difficulty, roundIdx: number): PatternRound {
  const isNumeric = diff === 2 && roundIdx % 2 === 1;
  if (isNumeric) {
    const pool = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => Math.random() - 0.5).slice(0, 4);
    const core = pool.slice(0, 3).map((v, i) => ({ kind: "num" as const, value: v, color: NUM_COLORS[i] }));
    const sequence = [...core, ...core, core[0]];
    const missingIdx = 5 + (Math.random() < 0.5 ? 0 : 1);
    const answer = sequence[missingIdx];
    const choices = pool
      .map((v, i) => ({ kind: "num" as const, value: v, color: NUM_COLORS[i] }))
      .sort(() => Math.random() - 0.5);
    return { sequence, missingIdx, answer, choices, coreLen: 3 };
  }

  const shuffled = [...SHAPE_TOKENS].sort(() => Math.random() - 0.5);
  let core: Token[] = [];
  if (diff === 0) {
    core = roundIdx % 2 === 0 ? [shuffled[0], shuffled[1]] : [shuffled[0], shuffled[1], shuffled[1]];
  } else if (diff === 1) {
    core = roundIdx % 2 === 0 ? [shuffled[0], shuffled[1], shuffled[2]] : [shuffled[0], shuffled[0], shuffled[1]];
  } else {
    core = [shuffled[0], shuffled[1], shuffled[2], shuffled[3]];
  }
  const totalLen = Math.max(core.length * 2 + 1, 7);
  const sequence = Array.from({ length: totalLen }, (_, i) => core[i % core.length]);
  const missingIdx = totalLen - 1;
  const answer = sequence[missingIdx];
  const choices = shuffled.slice(0, 4);
  if (!choices.some((c) => tokenKey(c) === tokenKey(answer))) {
    choices[0] = answer;
  }
  choices.sort(() => Math.random() - 0.5);
  return { sequence, missingIdx, answer, choices, coreLen: core.length };
}

export function RepeatingPatternsGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;
  const ui3 = MATH_GAMES_STAGE3_UI[locale] || MATH_GAMES_STAGE3_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [puzzle, setPuzzle] = useState<PatternRound>(DEFAULT_ROUND);
  const [pickedKey, setPickedKey] = useState<string | null>(null);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("repeating-patterns-builder", difficulty);

  useEffect(() => {
    setPuzzle(makePatternRound(difficulty, 0));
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
    setPuzzle(makePatternRound(d, 0));
  }, []);

  const handlePick = (token: Token) => {
    if (locked || completed) return;
    const key = tokenKey(token);
    setPickedKey(key);
    if (key === tokenKey(puzzle.answer)) {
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
          const nextRound = round + 1;
          setRound(nextRound);
          setPuzzle(makePatternRound(difficulty, nextRound));
          setPickedKey(null);
          setWrongAttempts(0);
          setLocked(false);
          setFeedback(null);
        }
      }, 900);
    } else {
      setWrongAttempts((w) => w + 1);
      playGameTone("wrong", soundOn);
      setFeedback({ type: "err", text: ui.tryAgain });
    }
  };

  const renderToken = (t: Token, size = 38) =>
    t.kind === "shape" ? (
      <ShapeSvg id={t.id} size={size} />
    ) : (
      <span
        dir="ltr"
        style={{ backgroundColor: t.color }}
        className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-xl font-black tabular-nums text-white shadow-sm"
      >
        {t.value}
      </span>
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
        {ui3.patternPrompt}
      </p>

      {/* Pattern Track */}
      <div
        dir="ltr"
        className="flex flex-wrap items-center justify-center gap-2.5 rounded-2xl border border-purple-200 bg-gradient-to-r from-purple-50 via-indigo-50 to-sky-50 p-5 dark:border-purple-900/60 dark:from-[#1f1137] dark:via-[#17163b] dark:to-[#0f2238]"
      >
        {puzzle.sequence.map((tok, idx) => {
          const isMissing = idx === puzzle.missingIdx;
          const isCoreBorder = idx > 0 && idx % puzzle.coreLen === 0;
          return (
            <React.Fragment key={idx}>
              {isCoreBorder && (
                <span className="h-10 w-0.5 rounded-full bg-teal-400/70" aria-hidden="true" />
              )}
              <div
                className={`flex h-16 w-16 items-center justify-center rounded-2xl border-2 transition-colors ${
                  isMissing && !locked
                    ? "border-dashed border-amber-400 bg-amber-50/90 text-3xl font-black text-amber-600 dark:bg-amber-950/40 dark:text-amber-300"
                    : isMissing && locked
                    ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50"
                    : "border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-[#08111a]"
                }`}
              >
                {isMissing && !locked ? "?" : renderToken(tok)}
              </div>
            </React.Fragment>
          );
        })}
      </div>

      {/* Choice Cards */}
      <div dir="ltr" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {puzzle.choices.map((tok) => {
          const key = tokenKey(tok);
          const isChosen = pickedKey === key;
          const isCorrect = key === tokenKey(puzzle.answer);
          let cls =
            "border-slate-200 bg-white hover:border-purple-400 hover:bg-purple-50/50 dark:border-slate-700 dark:bg-[#0d1924] dark:hover:border-amber-400";
          if (locked && isCorrect) {
            cls = "border-emerald-500 bg-emerald-50 dark:border-emerald-400 dark:bg-emerald-950/50";
          } else if (isChosen && !isCorrect) {
            cls = "border-rose-400 bg-rose-50 dark:border-rose-600 dark:bg-rose-950/50";
          }
          return (
            <button
              key={key}
              type="button"
              onClick={() => handlePick(tok)}
              disabled={locked}
              className={`flex min-h-[76px] items-center justify-center rounded-2xl border-2 shadow-sm transition-transform active:scale-95 ${cls}`}
            >
              {renderToken(tok, 44)}
            </button>
          );
        })}
      </div>
    </MathGameShell>
  );
}
