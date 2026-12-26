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

function randomTarget(diff: Difficulty, prev?: number): number {
  const min = diff === 0 ? 11 : diff === 1 ? 20 : 30;
  const max = diff === 0 ? 30 : diff === 1 ? 69 : 99;
  for (let i = 0; i < 12; i++) {
    const val = min + Math.floor(Math.random() * (max - min + 1));
    if (val !== prev) return val;
  }
  return min;
}

const DEFAULT_TARGETS: Record<Difficulty, number> = { 0: 14, 1: 35, 2: 67 };

export function TensOnesBlocksGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [target, setTarget] = useState<number>(DEFAULT_TARGETS[0]);
  const [tens, setTens] = useState(0);
  const [ones, setOnes] = useState(0);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("tens-and-ones-blocks", difficulty);

  useEffect(() => {
    setTarget(randomTarget(difficulty));
  }, [difficulty]);

  const currentVal = tens * 10 + ones;
  const earnedStars = score >= 5 ? 3 : score >= 3 ? 2 : score >= 1 ? 1 : 0;

  const startFresh = useCallback((d: Difficulty) => {
    setDifficulty(d);
    setRound(0);
    setScore(0);
    setTens(0);
    setOnes(0);
    setFeedback(null);
    setLocked(false);
    setWrongAttempts(0);
    setCompleted(false);
    setTarget(randomTarget(d));
  }, []);

  const addTen = () => {
    if (locked || completed || tens >= 9) return;
    playGameTone("pop", soundOn);
    setTens((t) => Math.min(9, t + 1));
    setFeedback(null);
  };

  const remTen = () => {
    if (locked || completed || tens <= 0) return;
    playGameTone("pop", soundOn);
    setTens((t) => Math.max(0, t - 1));
    setFeedback(null);
  };

  const addOne = () => {
    if (locked || completed) return;
    playGameTone("pop", soundOn);
    if (ones === 9 && tens < 9) {
      // Automatically regroup 10 ones into 1 ten rod!
      setOnes(0);
      setTens((t) => t + 1);
    } else if (ones < 9) {
      setOnes((o) => o + 1);
    }
    setFeedback(null);
  };

  const remOne = () => {
    if (locked || completed || ones <= 0) return;
    playGameTone("pop", soundOn);
    setOnes((o) => Math.max(0, o - 1));
    setFeedback(null);
  };

  const handleCheck = () => {
    if (locked || completed) return;
    if (currentVal === target) {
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
          setTarget((prev) => randomTarget(difficulty, prev));
          setTens(0);
          setOnes(0);
          setWrongAttempts(0);
          setLocked(false);
          setFeedback(null);
        }
      }, 900);
    } else {
      setWrongAttempts((w) => w + 1);
      playGameTone("wrong", soundOn);
      setFeedback({ type: "err", text: `${ui.tryAgain} (${currentVal})` });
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
      {/* Target prompt bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-sky-200 bg-sky-50/80 px-5 py-3.5 dark:border-sky-900/60 dark:bg-sky-950/35">
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
            {ui2.buildTarget}
          </span>
          <span
            dir="ltr"
            className="inline-flex h-12 min-w-[64px] items-center justify-center rounded-xl bg-sky-600 px-3 text-2xl font-extrabold tabular-nums text-white shadow-sm dark:bg-amber-400 dark:text-slate-950"
          >
            {target}
          </span>
        </div>
        <div className="flex items-center gap-3 text-sm tabular-nums text-slate-700 dark:text-slate-200">
          <span>{ui2.currentValue}:</span>
          <span
            dir="ltr"
            className={`inline-flex min-w-[56px] items-center justify-center rounded-lg border px-2.5 py-1 text-lg font-bold ${
              currentVal === target
                ? "border-emerald-400 bg-emerald-50 text-emerald-800 dark:border-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-300"
                : "border-slate-300 bg-white text-slate-900 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
            }`}
          >
            {currentVal}
          </span>
        </div>
      </div>

      {/* Illustrated Base-Ten SVG Mat */}
      <div className="grid gap-4 sm:grid-cols-2">
        {/* Tens Column */}
        <div className="flex min-h-[210px] flex-col rounded-xl border border-sky-200 bg-gradient-to-b from-sky-50/70 to-white p-4 dark:border-sky-900/60 dark:from-[#0c2233] dark:to-[#08111a]">
          <div className="mb-3 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300">
            <span>{ui2.tensLabel} (×10)</span>
            <span dir="ltr" className="tabular-nums text-sm">
              {tens} × 10 = {tens * 10}
            </span>
          </div>
          <div className="flex flex-1 flex-wrap items-end justify-center gap-2 rounded-lg border border-dashed border-sky-200/90 bg-white/70 p-3 dark:border-sky-800/70 dark:bg-[#08111a]/60">
            {tens === 0 && (
              <span className="self-center text-xs text-slate-400 dark:text-slate-500">0</span>
            )}
            {Array.from({ length: tens }).map((_, idx) => (
              <svg
                key={idx}
                width="20"
                height="120"
                viewBox="0 0 20 120"
                aria-hidden="true"
                className="transition-transform duration-150"
              >
                <rect x="1" y="1" width="18" height="118" rx="4" fill="#0284c7" stroke="#0369a1" strokeWidth="1.2" />
                {Array.from({ length: 9 }).map((__, seg) => (
                  <line
                    key={seg}
                    x1="2"
                    y1={12 * (seg + 1)}
                    x2="18"
                    y2={12 * (seg + 1)}
                    stroke="#bae6fd"
                    strokeWidth="1"
                    opacity="0.7"
                  />
                ))}
                <rect x="3" y="3" width="4" height="114" rx="2" fill="#e0f2fe" opacity="0.28" />
              </svg>
            ))}
          </div>
        </div>

        {/* Ones Column */}
        <div className="flex min-h-[210px] flex-col rounded-xl border border-amber-200 bg-gradient-to-b from-amber-50/70 to-white p-4 dark:border-amber-900/60 dark:from-[#261d0c] dark:to-[#08111a]">
          <div className="mb-3 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
            <span>{ui2.onesLabel} (×1)</span>
            <span dir="ltr" className="tabular-nums text-sm">
              {ones} × 1 = {ones}
            </span>
          </div>
          <div className="flex flex-1 flex-wrap content-center items-center justify-center gap-2.5 rounded-lg border border-dashed border-amber-200/90 bg-white/70 p-3 dark:border-amber-800/70 dark:bg-[#08111a]/60">
            {ones === 0 && (
              <span className="text-xs text-slate-400 dark:text-slate-500">0</span>
            )}
            {Array.from({ length: ones }).map((_, idx) => (
              <svg
                key={idx}
                width="30"
                height="30"
                viewBox="0 0 30 30"
                aria-hidden="true"
                className="transition-transform duration-150"
              >
                <rect x="2" y="2" width="26" height="26" rx="6" fill="#f59e0b" stroke="#b45309" strokeWidth="1.4" />
                <rect x="5" y="5" width="9" height="9" rx="2.5" fill="#fef3c7" opacity="0.45" />
              </svg>
            ))}
          </div>
        </div>
      </div>

      {/* Expanded form readout */}
      <div dir="ltr" className="text-center text-sm font-semibold tabular-nums text-slate-600 dark:text-slate-300">
        {tens * 10} + {ones} = <span className="text-slate-950 dark:text-amber-300">{currentVal}</span>
      </div>

      {/* Big Touch Controls */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <button
          type="button"
          onClick={addTen}
          disabled={locked || tens >= 9}
          className="min-h-[50px] rounded-xl bg-sky-600 px-3 text-sm font-bold text-white transition-transform hover:bg-sky-500 active:scale-95 disabled:opacity-40"
        >
          {ui2.addTen}
        </button>
        <button
          type="button"
          onClick={remTen}
          disabled={locked || tens <= 0}
          className="min-h-[50px] rounded-xl border border-sky-300 bg-white px-3 text-sm font-bold text-sky-800 transition-transform hover:bg-sky-50 active:scale-95 disabled:opacity-40 dark:border-sky-800 dark:bg-[#08111a] dark:text-sky-300"
        >
          {ui2.remTen}
        </button>
        <button
          type="button"
          onClick={addOne}
          disabled={locked || (tens >= 9 && ones >= 9)}
          className="min-h-[50px] rounded-xl bg-amber-500 px-3 text-sm font-bold text-slate-950 transition-transform hover:bg-amber-400 active:scale-95 disabled:opacity-40"
        >
          {ui2.addOne}
        </button>
        <button
          type="button"
          onClick={remOne}
          disabled={locked || ones <= 0}
          className="min-h-[50px] rounded-xl border border-amber-300 bg-white px-3 text-sm font-bold text-amber-800 transition-transform hover:bg-amber-50 active:scale-95 disabled:opacity-40 dark:border-amber-800 dark:bg-[#08111a] dark:text-amber-300"
        >
          {ui2.remOne}
        </button>
        <button
          type="button"
          onClick={handleCheck}
          disabled={locked}
          className="col-span-2 min-h-[50px] rounded-xl bg-emerald-600 px-4 text-sm font-bold text-white transition-transform hover:bg-emerald-500 active:scale-95 disabled:opacity-50 sm:col-span-1"
        >
          {ui.check}
        </button>
      </div>
    </MathGameShell>
  );
}
