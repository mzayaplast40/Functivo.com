"use client";

import React, { useCallback, useEffect, useState } from "react";
import { MATH_GAMES_STAGE1_UI } from "@/i18n/math-games-stage1-copy";
import type { LocaleCode } from "@/i18n/translations";
import {
  MathGameShell,
  TOTAL_ROUNDS,
  playGameTone,
  useBestStars,
  type Difficulty,
} from "./MathGameShell";

interface Racer {
  id: string;
  color: string;
  badge: string;
  rank: number; // 0 = 1st, 1 = 2nd ...
}

const RACER_DEFS = [
  { id: "r1", color: "#ef4444", badge: "A" },
  { id: "r2", color: "#3b82f6", badge: "B" },
  { id: "r3", color: "#22c55e", badge: "C" },
  { id: "r4", color: "#f59e0b", badge: "D" },
  { id: "r5", color: "#a855f7", badge: "E" },
  { id: "r6", color: "#ec4899", badge: "F" },
  { id: "r7", color: "#06b6d4", badge: "G" },
  { id: "r8", color: "#84cc16", badge: "H" },
  { id: "r9", color: "#f97316", badge: "I" },
  { id: "r10", color: "#64748b", badge: "J" },
];

function makeRaceRound(diff: Difficulty) {
  const count = diff === 0 ? 5 : diff === 1 ? 8 : 10;
  const ranks = Array.from({ length: count }, (_, i) => i).sort(() => Math.random() - 0.5);
  const racers: Racer[] = RACER_DEFS.slice(0, count).map((def, i) => ({
    ...def,
    rank: ranks[i],
  }));
  const targetRank = Math.floor(Math.random() * count);
  return { racers, targetRank };
}

export function OrdinalRaceGame({ locale }: { locale: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [soundOn, setSoundOn] = useState(true);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [raceData, setRaceData] = useState(() => ({
    racers: RACER_DEFS.slice(0, 5).map((d, i) => ({ ...d, rank: [2, 0, 4, 1, 3][i] })),
    targetRank: 1,
  }));
  const [started, setStarted] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const { best, record } = useBestStars("ordinal-numbers-race", difficulty);

  const startNew = useCallback((diff: Difficulty) => {
    setDifficulty(diff);
    setRound(0);
    setScore(0);
    setCompleted(false);
    setSelectedId(null);
    setFeedback(null);
    setRaceData(makeRaceRound(diff));
    setStarted(true);
  }, []);

  useEffect(() => {
    setRaceData(makeRaceRound(0));
  }, []);

  const triggerReplay = () => {
    setStarted(false);
    setSelectedId(null);
    setFeedback(null);
    setTimeout(() => setStarted(true), 120);
  };

  const count = raceData.racers.length;
  const winner = raceData.racers.find((r) => r.rank === raceData.targetRank)!;

  const pickRacer = (racer: Racer) => {
    if (feedback?.type === "ok") return;
    setSelectedId(racer.id);
    if (racer.rank === raceData.targetRank) {
      playGameTone("success", soundOn);
      const nextScore = score + 1;
      setScore(nextScore);
      setFeedback({
        type: "ok",
        text: `${ui.correct} (${racer.badge} = ${ui.ordinals[raceData.targetRank]})`,
      });
      setTimeout(() => {
        if (round + 1 >= TOTAL_ROUNDS) {
          const stars = nextScore >= 5 ? 3 : nextScore >= 3 ? 2 : 1;
          record(stars);
          playGameTone("win", soundOn);
          setCompleted(true);
        } else {
          setRound((r) => r + 1);
          setSelectedId(null);
          setFeedback(null);
          setStarted(false);
          setRaceData(makeRaceRound(difficulty));
          setTimeout(() => setStarted(true), 90);
        }
      }, 950);
    } else {
      playGameTone("wrong", soundOn);
      setFeedback({ type: "err", text: `${ui.tryAgain} (${racer.badge} = ${ui.ordinals[racer.rank]})` });
    }
  };

  const earnedStars = score >= 5 ? 3 : score >= 3 ? 2 : 1;

  return (
    <MathGameShell
      ui={ui}
      difficulty={difficulty}
      onDifficultyChange={startNew}
      round={round}
      score={score}
      bestStars={best}
      soundOn={soundOn}
      onToggleSound={() => setSoundOn((v) => !v)}
      onReset={() => startNew(difficulty)}
      completed={completed}
      earnedStars={earnedStars}
      feedback={feedback}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-baseline gap-2.5">
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{ui.whoFinished}</span>
          <span className="text-2xl font-extrabold text-orange-600 dark:text-amber-300">
            {ui.ordinals[raceData.targetRank]}
          </span>
        </div>
        <button
          type="button"
          onClick={triggerReplay}
          className="min-h-[40px] rounded-xl border border-slate-300 bg-white px-4 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-100"
        >
          {ui.raceAgain}
        </button>
      </div>

      {/* Animated Race Track (closest to right checkered line = 1st) */}
      <div
        className="relative overflow-hidden rounded-2xl border border-orange-200 bg-gradient-to-r from-orange-50 via-amber-50 to-orange-100 p-4 dark:border-orange-900/60 dark:from-[#23140c] dark:to-[#1a110d]"
        dir="ltr"
      >
        {/* Checkered finish line */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-6 w-3 border-x border-slate-900/20"
          style={{
            backgroundImage:
              "repeating-linear-gradient(0deg, #0f172a 0 10px, #ffffff 10px 20px)",
          }}
        />
        <div className="space-y-2 pr-10">
          {raceData.racers.map((racer) => {
            const finishPct = started
              ? Math.max(8, Math.round(92 - (racer.rank / Math.max(1, count - 1)) * 74))
              : 4;
            const isPicked = selectedId === racer.id;
            return (
              <div
                key={racer.id}
                className="relative flex h-11 items-center rounded-lg bg-white/75 px-2 dark:bg-white/5"
              >
                <div
                  className="transition-transform duration-700 ease-out"
                  style={{
                    width: "100%",
                    transform: `translateX(${finishPct}%)`,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => pickRacer(racer)}
                    aria-label={`Racer ${racer.badge}`}
                    className={`flex h-9 w-9 -translate-x-1/2 items-center justify-center rounded-full border-2 text-xs font-black text-white shadow transition-transform hover:scale-110 ${
                      isPicked && racer.id === winner.id
                        ? "border-emerald-300 ring-2 ring-emerald-500"
                        : isPicked
                          ? "border-rose-300 ring-2 ring-rose-500"
                          : "border-white/90"
                    }`}
                    style={{ backgroundColor: racer.color }}
                  >
                    {racer.badge}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Big Touch Racer Selection Bar */}
      <div className="grid grid-cols-5 gap-2 sm:grid-cols-5" dir="ltr">
        {raceData.racers.map((racer) => {
          const isPicked = selectedId === racer.id;
          return (
            <button
              key={racer.id}
              type="button"
              onClick={() => pickRacer(racer)}
              className={`min-h-[48px] rounded-xl border-2 text-sm font-black text-white shadow-sm transition-transform duration-150 active:scale-95 ${
                isPicked && racer.id === winner.id
                  ? "border-emerald-500 ring-2 ring-emerald-400"
                  : isPicked
                    ? "border-rose-500 ring-2 ring-rose-400"
                    : "border-transparent hover:brightness-110"
              }`}
              style={{ backgroundColor: racer.color }}
            >
              {racer.badge}
            </button>
          );
        })}
      </div>
    </MathGameShell>
  );
}
