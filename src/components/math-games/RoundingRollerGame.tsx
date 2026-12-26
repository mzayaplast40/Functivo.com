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

interface RoundChallenge {
  value: number;
  base: 10 | 100;
  low: number;
  mid: number;
  high: number;
  answer: number;
}

const DEFAULT_CHALLENGE: RoundChallenge = { value: 47, base: 10, low: 40, mid: 45, high: 50, answer: 50 };

function makeChallenge(diff: Difficulty, roundIdx: number, prevVal?: number): RoundChallenge {
  const base: 10 | 100 = diff === 0 ? 10 : diff === 1 ? 100 : roundIdx % 2 === 0 ? 10 : 100;
  let value = base === 10 ? 47 : 340;
  for (let i = 0; i < 20; i++) {
    if (base === 10) {
      const start = (1 + Math.floor(Math.random() * 9)) * 10;
      const offset = 1 + Math.floor(Math.random() * 9);
      const cand = start + offset;
      if (cand !== prevVal) {
        value = cand;
        break;
      }
    } else {
      const start = (1 + Math.floor(Math.random() * 8)) * 100;
      const offset = (1 + Math.floor(Math.random() * 9)) * 10 + (Math.random() < 0.4 ? Math.floor(Math.random() * 9) : 0);
      const cand = Math.min(start + 95, Math.max(start + 5, start + offset));
      if (cand !== prevVal && cand % 100 !== 0) {
        value = cand;
        break;
      }
    }
  }
  const low = Math.floor(value / base) * base;
  const high = low + base;
  const mid = low + base / 2;
  const answer = value >= mid ? high : low;
  return { value, base, low, mid, high, answer };
}

function quadPoint(t: number): { x: number; y: number } {
  // Quadratic Bézier from P0(60, 178), P1(260, 18), P2(460, 178)
  const u = 1 - t;
  const x = u * u * 60 + 2 * u * t * 260 + t * t * 460;
  const y = u * u * 178 + 2 * u * t * 18 + t * t * 178;
  return { x, y };
}

export function RoundingRollerGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;
  const ui3 = MATH_GAMES_STAGE3_UI[locale] || MATH_GAMES_STAGE3_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [challenge, setChallenge] = useState<RoundChallenge>(DEFAULT_CHALLENGE);
  const [rolledTo, setRolledTo] = useState<number | null>(null);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("rounding-roller-10-100", difficulty);

  useEffect(() => {
    setChallenge(makeChallenge(difficulty, 0));
  }, [difficulty]);

  const earnedStars = score >= 5 ? 3 : score >= 3 ? 2 : score >= 1 ? 1 : 0;

  const startFresh = useCallback((d: Difficulty) => {
    setDifficulty(d);
    setRound(0);
    setScore(0);
    setRolledTo(null);
    setFeedback(null);
    setLocked(false);
    setWrongAttempts(0);
    setCompleted(false);
    setChallenge(makeChallenge(d, 0));
  }, []);

  const rawT = (challenge.value - challenge.low) / challenge.base;
  const ballT = rolledTo === challenge.low ? 0 : rolledTo === challenge.high ? 1 : rawT;
  const ballPos = quadPoint(ballT);

  const handlePick = (choice: number) => {
    if (locked || completed) return;
    if (choice === challenge.answer) {
      const gained = wrongAttempts === 0 ? 1 : 0;
      const nextScore = score + gained;
      setScore(nextScore);
      setRolledTo(choice);
      setLocked(true);
      playGameTone("success", soundOn);
      setFeedback({ type: "ok", text: `${ui.correct} (${challenge.value} → ${challenge.answer})` });

      window.setTimeout(() => {
        if (round + 1 >= TOTAL_ROUNDS) {
          const stars = nextScore >= 5 ? 3 : nextScore >= 3 ? 2 : nextScore >= 1 ? 1 : 0;
          record(stars);
          setCompleted(true);
          playGameTone("win", soundOn);
        } else {
          const nextRound = round + 1;
          setRound(nextRound);
          setChallenge((prev) => makeChallenge(difficulty, nextRound, prev.value));
          setRolledTo(null);
          setWrongAttempts(0);
          setLocked(false);
          setFeedback(null);
        }
      }, 1050);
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
      {/* Header Prompt */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-sm font-bold text-slate-900 dark:text-amber-300">
            {challenge.base === 10 ? ui3.roundTo10 : ui3.roundTo100}
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300">{ui3.rollHint}</p>
        </div>
        <span
          dir="ltr"
          className="inline-flex h-12 min-w-[76px] items-center justify-center rounded-xl bg-amber-400 px-3.5 text-2xl font-extrabold tabular-nums text-slate-950 shadow-sm"
        >
          {challenge.value}
        </span>
      </div>

      {/* Curved Hill Number Line SVG */}
      <div className="overflow-hidden rounded-2xl border border-sky-200 bg-gradient-to-b from-sky-100/80 to-emerald-50/70 p-4 dark:border-sky-900/60 dark:from-[#0a253b] dark:to-[#071f1d]">
        <svg viewBox="0 0 520 220" className="mx-auto w-full max-w-xl" role="img" aria-label={`${challenge.value} between ${challenge.low} and ${challenge.high}`}>
          {/* Soft hill fill */}
          <path d="M 40 190 Q 260 18 480 190 L 480 220 L 40 220 Z" fill="#10b981" opacity="0.16" />
          {/* Midpoint marker line */}
          <line x1="260" y1="78" x2="260" y2="196" stroke="#f59e0b" strokeWidth="2" strokeDasharray="6 5" />
          <rect x="226" y="42" width="68" height="26" rx="8" fill="#fef08a" stroke="#f59e0b" strokeWidth="1.5" />
          <text x="260" y="60" textAnchor="middle" fill="#0f172a" fontSize="14" fontWeight="900">
            {challenge.mid}
          </text>
          <text x="260" y="210" textAnchor="middle" className="fill-amber-700 text-[11px] font-bold dark:fill-amber-300">
            {ui3.midpointLabel}
          </text>

          {/* Curved Track */}
          <path d="M 60 178 Q 260 18 460 178" fill="none" stroke="#0d9488" strokeWidth="8" strokeLinecap="round" />

          {/* Endpoint Circles */}
          <circle
            cx="60"
            cy="178"
            r="26"
            fill={rolledTo === challenge.low ? "#10b981" : "#0284c7"}
            stroke="#e0f2fe"
            strokeWidth="3"
          />
          <text x="60" y="185" textAnchor="middle" fill="#ffffff" fontSize="17" fontWeight="900">
            {challenge.low}
          </text>

          <circle
            cx="460"
            cy="178"
            r="26"
            fill={rolledTo === challenge.high ? "#10b981" : "#0284c7"}
            stroke="#e0f2fe"
            strokeWidth="3"
          />
          <text x="460" y="185" textAnchor="middle" fill="#ffffff" fontSize="17" fontWeight="900">
            {challenge.high}
          </text>

          {/* Active Rolling Ball */}
          <g
            style={{
              transform: `translate(${ballPos.x}px, ${ballPos.y}px)`,
              transition: "transform 520ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          >
            <circle cx="0" cy="-22" r="21" fill="#f59e0b" stroke="#fff7ed" strokeWidth="3" />
            <text x="0" y="-16" textAnchor="middle" fill="#0f172a" fontSize="14" fontWeight="900">
              {challenge.value}
            </text>
          </g>
        </svg>
      </div>

      {/* Endpoint Choice Buttons */}
      <div dir="ltr" className="grid grid-cols-2 gap-4">
        {[challenge.low, challenge.high].map((val) => {
          const isCorrect = locked && val === challenge.answer;
          return (
            <button
              key={val}
              type="button"
              onClick={() => handlePick(val)}
              disabled={locked}
              className={`flex min-h-[68px] items-center justify-center gap-2 rounded-2xl border-2 text-2xl font-extrabold tabular-nums transition-transform active:scale-95 ${
                isCorrect
                  ? "border-emerald-500 bg-emerald-500 text-white"
                  : "border-sky-300 bg-white text-slate-950 shadow-sm hover:-translate-y-0.5 hover:border-sky-500 hover:bg-sky-50 dark:border-sky-800 dark:bg-[#0d1924] dark:text-white dark:hover:border-amber-400"
              }`}
            >
              <span aria-hidden="true">{val === challenge.low ? "↙" : "↘"}</span>
              <span>{val}</span>
            </button>
          );
        })}
      </div>
    </MathGameShell>
  );
}
