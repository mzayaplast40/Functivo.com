"use client";

import React, { useCallback, useEffect, useState } from "react";
import type { LocaleCode } from "@/i18n/translations";
import { MATH_GAMES_STAGE1_UI } from "@/i18n/math-games-stage1-copy";
import { MATH_GAMES_STAGE2_UI } from "@/i18n/math-games-stage2-copy";
import { MATH_GAMES_STAGE9_UI } from "@/i18n/math-games-stage9-copy";
import {
  Difficulty,
  MathGameShell,
  TOTAL_ROUNDS,
  playGameTone,
  useBestStars,
} from "./MathGameShell";

interface ClockTarget {
  h: number;
  m: number;
}

const POOLS: Record<Difficulty, ClockTarget[]> = {
  0: [
    { h: 3, m: 0 },
    { h: 7, m: 30 },
    { h: 10, m: 0 },
    { h: 4, m: 30 },
    { h: 9, m: 0 },
    { h: 1, m: 30 },
  ],
  1: [
    { h: 2, m: 15 },
    { h: 5, m: 45 },
    { h: 8, m: 15 },
    { h: 11, m: 45 },
    { h: 6, m: 30 },
    { h: 12, m: 15 },
  ],
  2: [
    { h: 1, m: 20 },
    { h: 4, m: 55 },
    { h: 7, m: 40 },
    { h: 9, m: 10 },
    { h: 11, m: 35 },
    { h: 3, m: 25 },
  ],
};

function fmt(t: ClockTarget): string {
  const hh = String(t.h).padStart(2, "0");
  const mm = String(t.m).padStart(2, "0");
  return `${hh}:${mm}`;
}

function pickTarget(diff: Difficulty, prev?: ClockTarget): ClockTarget {
  const pool = POOLS[diff];
  const filtered = pool.filter((t) => fmt(t) !== (prev ? fmt(prev) : ""));
  return filtered[Math.floor(Math.random() * filtered.length)] || pool[0];
}

export function AnalogClockGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;
  const ui9 = MATH_GAMES_STAGE9_UI[locale] || MATH_GAMES_STAGE9_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [target, setTarget] = useState<ClockTarget>(POOLS[0][0]);
  const [hour, setHour] = useState(12);
  const [minute, setMinute] = useState(0);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("interactive-analog-digital-clock", difficulty);

  useEffect(() => {
    setTarget(pickTarget(difficulty));
  }, [difficulty]);

  const earnedStars = score >= 5 ? 3 : score >= 3 ? 2 : score >= 1 ? 1 : 0;
  const minStep = difficulty === 0 ? 30 : difficulty === 1 ? 15 : 5;

  const startFresh = useCallback((d: Difficulty) => {
    setDifficulty(d);
    setRound(0);
    setScore(0);
    setHour(12);
    setMinute(0);
    setFeedback(null);
    setLocked(false);
    setWrongAttempts(0);
    setCompleted(false);
    setTarget(pickTarget(d));
  }, []);

  const shiftHour = (delta: number) => {
    if (locked || completed) return;
    playGameTone("pop", soundOn);
    setHour((h) => ((h - 1 + delta + 12) % 12) + 1);
    setFeedback(null);
  };

  const shiftMinute = (delta: number) => {
    if (locked || completed) return;
    playGameTone("pop", soundOn);
    setMinute((m) => {
      const next = m + delta;
      if (next >= 60) {
        setHour((h) => (h % 12) + 1);
        return next - 60;
      }
      if (next < 0) {
        setHour((h) => ((h - 2 + 12) % 12) + 1);
        return next + 60;
      }
      return next;
    });
    setFeedback(null);
  };

  const handleCheck = () => {
    if (locked || completed) return;
    if (hour === target.h && minute === target.m) {
      const gained = wrongAttempts === 0 ? 1 : 0;
      const nextScore = score + gained;
      setScore(nextScore);
      setLocked(true);
      playGameTone("success", soundOn);
      setFeedback({ type: "ok", text: `${ui9.correctMsg} (${fmt(target)})` });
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
          setTarget(pickTarget(difficulty, target));
        }
      }, 950);
    } else {
      setWrongAttempts((w) => w + 1);
      playGameTone("wrong", soundOn);
      setFeedback({ type: "err", text: ui9.tryAgainMsg });
    }
  };

  const hourAngle = ((hour % 12) + minute / 60) * 30;
  const minuteAngle = minute * 6;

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
      <div className="text-center">
        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">{ui9.clockPrompt}</p>
        <div
          dir="ltr"
          className="mt-2 inline-flex items-center rounded-2xl border-2 border-sky-400 bg-slate-950 px-6 py-2 font-mono text-3xl font-black tracking-widest text-sky-300 shadow-inner tabular-nums"
        >
          {fmt(target)}
        </div>
      </div>

      <div className="flex flex-col items-center gap-5">
        <div dir="ltr" className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-[#08111a]">
          <svg viewBox="0 0 260 260" className="h-56 w-56 sm:h-64 sm:w-64" role="img" aria-label="Analog clock">
            <circle cx="130" cy="130" r="118" fill="#0ea5e9" />
            <circle cx="130" cy="130" r="106" fill="#f8fafc" />
            {Array.from({ length: 60 }).map((_, i) => {
              const ang = (i * 6 - 90) * (Math.PI / 180);
              const isMajor = i % 5 === 0;
              const r1 = isMajor ? 88 : 95;
              const r2 = 101;
              return (
                <line
                  key={i}
                  x1={130 + r1 * Math.cos(ang)}
                  y1={130 + r1 * Math.sin(ang)}
                  x2={130 + r2 * Math.cos(ang)}
                  y2={130 + r2 * Math.sin(ang)}
                  stroke={isMajor ? "#0f172a" : "#94a3b8"}
                  strokeWidth={isMajor ? 3.5 : 1.5}
                  strokeLinecap="round"
                />
              );
            })}
            {Array.from({ length: 12 }).map((_, idx) => {
              const num = idx + 1;
              const ang = (num * 30 - 90) * (Math.PI / 180);
              const rx = 130 + 73 * Math.cos(ang);
              const ry = 130 + 73 * Math.sin(ang) + 6;
              return (
                <text
                  key={num}
                  x={rx}
                  y={ry}
                  textAnchor="middle"
                  fill="#0f172a"
                  fontSize="16"
                  fontWeight="800"
                  fontFamily="system-ui,sans-serif"
                >
                  {num}
                </text>
              );
            })}
            {/* Hour hand */}
            <g transform={`rotate(${hourAngle} 130 130)`}>
              <line x1="130" y1="130" x2="130" y2="78" stroke="#0f172a" strokeWidth="9" strokeLinecap="round" />
            </g>
            {/* Minute hand */}
            <g transform={`rotate(${minuteAngle} 130 130)`}>
              <line x1="130" y1="130" x2="130" y2="48" stroke="#ef4444" strokeWidth="5.5" strokeLinecap="round" />
            </g>
            <circle cx="130" cy="130" r="8" fill="#f59e0b" stroke="#0f172a" strokeWidth="2.5" />
          </svg>
        </div>

        <div dir="ltr" className="flex flex-wrap items-center justify-center gap-3">
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => shiftHour(-1)}
              disabled={locked}
              className="flex h-11 w-11 items-center justify-center rounded-lg bg-white text-lg font-black text-slate-900 shadow-sm hover:bg-slate-50 disabled:opacity-50 dark:bg-slate-800 dark:text-white"
            >
              −
            </button>
            <div className="w-16 text-center">
              <div className="text-[10px] font-bold uppercase text-slate-500">{ui9.clockHour}</div>
              <div className="font-mono text-xl font-black tabular-nums">{String(hour).padStart(2, "0")}</div>
            </div>
            <button
              type="button"
              onClick={() => shiftHour(1)}
              disabled={locked}
              className="flex h-11 w-11 items-center justify-center rounded-lg bg-white text-lg font-black text-slate-900 shadow-sm hover:bg-slate-50 disabled:opacity-50 dark:bg-slate-800 dark:text-white"
            >
              +
            </button>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => shiftMinute(-minStep)}
              disabled={locked}
              className="flex h-11 w-11 items-center justify-center rounded-lg bg-white text-lg font-black text-rose-600 shadow-sm hover:bg-slate-50 disabled:opacity-50 dark:bg-slate-800 dark:text-rose-400"
            >
              −
            </button>
            <div className="w-16 text-center">
              <div className="text-[10px] font-bold uppercase text-slate-500">{ui9.clockMinute}</div>
              <div className="font-mono text-xl font-black text-rose-600 tabular-nums dark:text-rose-400">
                {String(minute).padStart(2, "0")}
              </div>
            </div>
            <button
              type="button"
              onClick={() => shiftMinute(minStep)}
              disabled={locked}
              className="flex h-11 w-11 items-center justify-center rounded-lg bg-white text-lg font-black text-rose-600 shadow-sm hover:bg-slate-50 disabled:opacity-50 dark:bg-slate-800 dark:text-rose-400"
            >
              +
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCheck}
          disabled={locked}
          className="min-h-[44px] rounded-xl bg-sky-600 px-8 py-2.5 text-sm font-bold text-white hover:bg-sky-500 disabled:opacity-50 dark:bg-amber-400 dark:text-slate-950 dark:hover:bg-amber-300"
        >
          {ui9.checkBtn}
        </button>
      </div>
    </MathGameShell>
  );
}
