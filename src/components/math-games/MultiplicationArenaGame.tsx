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

interface MatchPair {
  id: string;
  label: string;
  product: number;
}

const DEFAULT_PAIRS: MatchPair[] = [
  { id: "2x3", label: "2 × 3", product: 6 },
  { id: "3x4", label: "3 × 4", product: 12 },
  { id: "4x5", label: "4 × 5", product: 20 },
  { id: "2x5", label: "2 × 5", product: 10 },
];

function makeRoundPairs(diff: Difficulty): { left: MatchPair[]; right: number[] } {
  const minA = diff === 0 ? 2 : diff === 1 ? 3 : 6;
  const maxA = diff === 0 ? 5 : diff === 1 ? 8 : 12;
  const minB = diff === 0 ? 2 : diff === 1 ? 3 : 4;
  const maxB = diff === 0 ? 6 : diff === 1 ? 9 : 12;

  const usedProducts = new Set<number>();
  const left: MatchPair[] = [];
  let guard = 0;
  while (left.length < 4 && guard < 100) {
    guard++;
    const a = minA + Math.floor(Math.random() * (maxA - minA + 1));
    const b = minB + Math.floor(Math.random() * (maxB - minB + 1));
    const p = a * b;
    if (!usedProducts.has(p)) {
      usedProducts.add(p);
      left.push({ id: `${a}x${b}`, label: `${a} × ${b}`, product: p });
    }
  }
  const right = left.map((x) => x.product).sort(() => Math.random() - 0.5);
  return { left, right };
}

export function MultiplicationArenaGame({ locale = "en" }: { locale?: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const ui2 = MATH_GAMES_STAGE2_UI[locale] || MATH_GAMES_STAGE2_UI.en;
  const ui4 = MATH_GAMES_STAGE4_UI[locale] || MATH_GAMES_STAGE4_UI.en;

  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [leftCards, setLeftCards] = useState<MatchPair[]>(DEFAULT_PAIRS);
  const [rightCards, setRightCards] = useState<number[]>([12, 6, 20, 10]);
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [soundOn, setSoundOn] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);

  const { best, record } = useBestStars("multiplication-arena", difficulty);

  useEffect(() => {
    const next = makeRoundPairs(difficulty);
    setLeftCards(next.left);
    setRightCards(next.right);
  }, [difficulty]);

  const earnedStars = score >= 5 ? 3 : score >= 3 ? 2 : score >= 1 ? 1 : 0;

  const startFresh = useCallback((d: Difficulty) => {
    const next = makeRoundPairs(d);
    setDifficulty(d);
    setRound(0);
    setScore(0);
    setLeftCards(next.left);
    setRightCards(next.right);
    setSelectedLeft(null);
    setMatchedIds([]);
    setFeedback(null);
    setWrongAttempts(0);
    setCompleted(false);
  }, []);

  const handleSelectLeft = (id: string) => {
    if (completed || matchedIds.includes(id)) return;
    playGameTone("pop", soundOn);
    setSelectedLeft(id);
    setFeedback(null);
  };

  const handleSelectRight = (product: number) => {
    if (completed || !selectedLeft) return;
    const pair = leftCards.find((p) => p.id === selectedLeft);
    if (!pair) return;

    if (pair.product === product) {
      const nextMatched = [...matchedIds, pair.id];
      setMatchedIds(nextMatched);
      setSelectedLeft(null);
      playGameTone("success", soundOn);

      if (nextMatched.length === leftCards.length) {
        const gained = wrongAttempts === 0 ? 1 : 0;
        const nextScore = score + gained;
        setScore(nextScore);
        setFeedback({ type: "ok", text: ui.correct });

        window.setTimeout(() => {
          if (round + 1 >= TOTAL_ROUNDS) {
            const stars = nextScore >= 5 ? 3 : nextScore >= 3 ? 2 : nextScore >= 1 ? 1 : 0;
            record(stars);
            setCompleted(true);
            playGameTone("win", soundOn);
          } else {
            const next = makeRoundPairs(difficulty);
            setRound((r) => r + 1);
            setLeftCards(next.left);
            setRightCards(next.right);
            setMatchedIds([]);
            setWrongAttempts(0);
            setFeedback(null);
          }
        }, 900);
      } else {
        setFeedback({ type: "ok", text: `${pair.label} = ${product}` });
      }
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
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
          {ui4.matchPrompt}
        </p>
        <span className="text-xs font-bold tabular-nums text-slate-500 dark:text-slate-400">
          {matchedIds.length} / {leftCards.length}
        </span>
      </div>

      {/* Matching Arena Columns */}
      <div dir="ltr" className="grid grid-cols-2 gap-4 sm:gap-6">
        {/* Left: Multiplication Expressions */}
        <div className="space-y-3">
          {leftCards.map((pair) => {
            const isMatched = matchedIds.includes(pair.id);
            const isSelected = selectedLeft === pair.id;
            let cls =
              "border-sky-300 bg-white text-slate-950 hover:border-sky-500 hover:bg-sky-50 dark:border-sky-800 dark:bg-[#0d1924] dark:text-white dark:hover:border-amber-400";
            if (isMatched) {
              cls = "border-emerald-400 bg-emerald-50 text-emerald-800 opacity-75 dark:border-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300";
            } else if (isSelected) {
              cls = "border-amber-400 bg-amber-50 text-slate-950 ring-2 ring-amber-400/60 dark:bg-amber-950/40 dark:text-amber-200";
            }
            return (
              <button
                key={pair.id}
                type="button"
                onClick={() => handleSelectLeft(pair.id)}
                disabled={isMatched}
                className={`flex min-h-[60px] w-full items-center justify-center gap-2 rounded-2xl border-2 text-xl font-black tabular-nums transition-transform active:scale-95 sm:text-2xl ${cls}`}
              >
                <span>{pair.label}</span>
                {isMatched && <span aria-hidden="true">✓</span>}
              </button>
            );
          })}
        </div>

        {/* Right: Products */}
        <div className="space-y-3">
          {rightCards.map((product) => {
            const matchedPair = leftCards.find((p) => p.product === product && matchedIds.includes(p.id));
            const isMatched = Boolean(matchedPair);
            return (
              <button
                key={product}
                type="button"
                onClick={() => handleSelectRight(product)}
                disabled={isMatched || !selectedLeft}
                className={`flex min-h-[60px] w-full items-center justify-center gap-2 rounded-2xl border-2 text-xl font-black tabular-nums transition-transform active:scale-95 sm:text-2xl ${
                  isMatched
                    ? "border-emerald-400 bg-emerald-500 text-white opacity-80"
                    : selectedLeft
                    ? "border-violet-300 bg-white text-slate-950 hover:border-violet-500 hover:bg-violet-50 dark:border-violet-700 dark:bg-[#0d1924] dark:text-white dark:hover:border-amber-400"
                    : "border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-800 dark:bg-[#08111a] dark:text-slate-400"
                }`}
              >
                <span>{product}</span>
                {isMatched && <span aria-hidden="true">✓</span>}
              </button>
            );
          })}
        </div>
      </div>
    </MathGameShell>
  );
}
