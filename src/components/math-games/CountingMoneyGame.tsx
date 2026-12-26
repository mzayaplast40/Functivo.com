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

interface MoneyRound {
  priceCents: number;
  paidCents: number;
}

const POOLS: Record<Difficulty, MoneyRound[]> = {
  0: [
    { priceCents: 300, paidCents: 500 },
    { priceCents: 600, paidCents: 1000 },
    { priceCents: 200, paidCents: 500 },
    { priceCents: 700, paidCents: 1000 },
    { priceCents: 400, paidCents: 1000 },
  ],
  1: [
    { priceCents: 650, paidCents: 1000 },
    { priceCents: 225, paidCents: 500 },
    { priceCents: 375, paidCents: 1000 },
    { priceCents: 725, paidCents: 1000 },
    { priceCents: 150, paidCents: 500 },
  ],
  2: [
    { priceCents: 635, paidCents: 1000 },
    { priceCents: 340, paidCents: 500 },
    { priceCents: 265, paidCents: 1000 },
    { priceCents: 1185, paidCents: 2000 },
    { priceCents: 715, paidCents: 1000 },
  ],
};

const DENOMS = [
  { cents: 1000, label: "$10", cls: "bg-emerald-600 text-white border-emerald-700" },
  { cents: 500, label: "$5", cls: "bg-amber-500 text-slate-950 border-amber-600" },
  { cents: 100, label: "$1", cls: "bg-teal-600 text-white border-teal-700" },
  { cents: 25, label: "25¢", cls: "bg-amber-300 text-slate-950 border-amber-500 rounded-full" },
  { cents: 10, label: "10¢", cls: "bg-slate-200 text-slate-900 border-slate-400 rounded-full" },
  { cents: 5, label: "5¢", cls: "bg-orange-300 text-slate-950 border-orange-500 rounded-full" },
];

function fmtUsd(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

function pickRound(diff: Difficulty, prev?: MoneyRound): MoneyRound {
  const pool = POOLS[diff];
  const filtered = pool.filter((p) => p.priceCents !== prev?.priceCents);
  return filtered[Math.floor(Math.random() * filtered.length)] || pool[0];
}

export function CountingMoneyGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;
  const ui9 = MATH_GAMES_STAGE9_UI[locale] || MATH_GAMES_STAGE9_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [puzzle, setPuzzle] = useState<MoneyRound>(POOLS[0][0]);
  const [trayCents, setTrayCents] = useState<number[]>([]);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [locked, setLocked] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("counting-money-making-change", difficulty);

  useEffect(() => {
    setPuzzle(pickRound(difficulty));
  }, [difficulty]);

  const targetChange = puzzle.paidCents - puzzle.priceCents;
  const currentTotal = trayCents.reduce((a, b) => a + b, 0);
  const earnedStars = score >= 5 ? 3 : score >= 3 ? 2 : score >= 1 ? 1 : 0;
  const availableDenoms = difficulty === 0 ? DENOMS.slice(0, 3) : difficulty === 1 ? DENOMS.slice(0, 4) : DENOMS;

  const startFresh = useCallback((d: Difficulty) => {
    setDifficulty(d);
    setRound(0);
    setScore(0);
    setTrayCents([]);
    setFeedback(null);
    setLocked(false);
    setWrongAttempts(0);
    setCompleted(false);
    setPuzzle(pickRound(d));
  }, []);

  const addDenom = (cents: number) => {
    if (locked || completed) return;
    playGameTone("pop", soundOn);
    setTrayCents((prev) => [...prev, cents]);
    setFeedback(null);
  };

  const removeLast = () => {
    if (locked || completed) return;
    setTrayCents((prev) => prev.slice(0, -1));
    setFeedback(null);
  };

  const handleCheck = () => {
    if (locked || completed) return;
    if (currentTotal === targetChange) {
      const gained = wrongAttempts === 0 ? 1 : 0;
      const nextScore = score + gained;
      setScore(nextScore);
      setLocked(true);
      playGameTone("success", soundOn);
      setFeedback({ type: "ok", text: `${ui9.correctMsg} (${fmtUsd(targetChange)})` });
      window.setTimeout(() => {
        if (round + 1 >= TOTAL_ROUNDS) {
          const finalStars = nextScore >= 5 ? 3 : nextScore >= 3 ? 2 : nextScore >= 1 ? 1 : 0;
          record(finalStars);
          playGameTone("win", soundOn);
          setCompleted(true);
        } else {
          setRound((r) => r + 1);
          setTrayCents([]);
          setWrongAttempts(0);
          setLocked(false);
          setFeedback(null);
          setPuzzle(pickRound(difficulty, puzzle));
        }
      }, 950);
    } else {
      setWrongAttempts((w) => w + 1);
      playGameTone("wrong", soundOn);
      setFeedback({ type: "err", text: `${ui9.tryAgainMsg} (${fmtUsd(currentTotal)})` });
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
      <p className="text-center text-sm font-semibold text-slate-700 dark:text-slate-200">{ui9.moneyPromptMake}</p>

      <div dir="ltr" className="mx-auto grid max-w-xl grid-cols-3 gap-2.5 text-center">
        <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-[#08111a]">
          <div className="text-[11px] font-bold uppercase text-slate-500">{ui9.moneyPrice}</div>
          <div className="mt-1 font-mono text-xl font-black text-slate-900 tabular-nums dark:text-white">
            {fmtUsd(puzzle.priceCents)}
          </div>
        </div>
        <div className="rounded-xl border border-sky-200 bg-sky-50 p-3 dark:border-sky-800 dark:bg-sky-950/40">
          <div className="text-[11px] font-bold uppercase text-sky-700 dark:text-sky-300">{ui9.moneyPaid}</div>
          <div className="mt-1 font-mono text-xl font-black text-sky-900 tabular-nums dark:text-sky-200">
            {fmtUsd(puzzle.paidCents)}
          </div>
        </div>
        <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-3 dark:border-emerald-700 dark:bg-emerald-950/40">
          <div className="text-[11px] font-bold uppercase text-emerald-700 dark:text-emerald-300">{ui9.moneyTarget}</div>
          <div className="mt-1 font-mono text-xl font-black text-emerald-800 tabular-nums dark:text-emerald-200">
            ?
          </div>
        </div>
      </div>

      {/* Cashier tray */}
      <div dir="ltr" className="mx-auto flex min-h-[76px] max-w-xl flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-dashed border-emerald-400 bg-emerald-50/50 px-4 py-3 dark:border-emerald-700 dark:bg-[#061c16]">
        <div className="flex flex-wrap items-center gap-1.5">
          {trayCents.length === 0 ? (
            <span className="text-xs font-medium text-slate-500">{ui9.moneyTray}</span>
          ) : (
            trayCents.map((c, idx) => {
              const meta = DENOMS.find((d) => d.cents === c)!;
              return (
                <span key={`${c}-${idx}`} className={`border px-2.5 py-1 text-xs font-black shadow-sm ${meta.cls} ${c >= 100 ? "rounded-md" : "rounded-full"}`}>
                  {meta.label}
                </span>
              );
            })
          )}
        </div>
        <div className="font-mono text-lg font-black text-emerald-800 tabular-nums dark:text-emerald-300">
          {fmtUsd(currentTotal)}
        </div>
      </div>

      {/* Denominations */}
      <div dir="ltr" className="mx-auto flex max-w-xl flex-wrap items-center justify-center gap-2.5">
        {availableDenoms.map((d) => (
          <button
            key={d.cents}
            type="button"
            disabled={locked}
            onClick={() => addDenom(d.cents)}
            className={`min-h-[48px] min-w-[68px] border-2 px-4 py-2 text-base font-black shadow-sm transition-transform hover:scale-105 active:scale-95 disabled:opacity-50 ${d.cls} ${d.cents >= 100 ? "rounded-xl" : "rounded-full"}`}
          >
            {d.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={removeLast}
          disabled={locked || trayCents.length === 0}
          className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
        >
          ←
        </button>
        <button
          type="button"
          onClick={() => {
            setTrayCents([]);
            setFeedback(null);
          }}
          disabled={locked || trayCents.length === 0}
          className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200"
        >
          {ui9.moneyClear}
        </button>
        <button
          type="button"
          onClick={handleCheck}
          disabled={locked || trayCents.length === 0}
          className="min-h-[44px] rounded-xl bg-emerald-600 px-8 py-2 text-sm font-bold text-white hover:bg-emerald-500 disabled:opacity-50 dark:bg-amber-400 dark:text-slate-950 dark:hover:bg-amber-300"
        >
          {ui9.checkBtn}
        </button>
      </div>
    </MathGameShell>
  );
}
