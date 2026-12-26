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

type ItemKind = "apple" | "star" | "shell" | "berry";

function CountItemSvg({ kind }: { kind: ItemKind }) {
  if (kind === "apple") {
    return (
      <svg width="36" height="36" viewBox="0 0 40 40" aria-hidden="true">
        <circle cx="20" cy="22" r="13" fill="#ef4444" />
        <ellipse cx="15" cy="18" rx="3" ry="5" fill="#fca5a5" opacity="0.6" />
        <path d="M20 10 C21 5 25 4 26 5" stroke="#78350f" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <ellipse cx="25" cy="7" rx="5" ry="2.8" fill="#22c55e" transform="rotate(-22 25 7)" />
      </svg>
    );
  }
  if (kind === "star") {
    return (
      <svg width="36" height="36" viewBox="0 0 40 40" aria-hidden="true">
        <polygon
          points="20,4 24.8,14 35.8,15.4 27.8,23 29.8,34 20,28.7 10.2,34 12.2,23 4.2,15.4 15.2,14"
          fill="#facc15"
          stroke="#ca8a04"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (kind === "shell") {
    return (
      <svg width="36" height="36" viewBox="0 0 40 40" aria-hidden="true">
        <path d="M6 25 C6 11 34 11 34 25 L26 33 H14 Z" fill="#38bdf8" stroke="#0369a1" strokeWidth="1.6" />
        <path d="M20 13 V33 M14 15 L17 33 M26 15 L23 33" stroke="#e0f2fe" strokeWidth="1.8" opacity="0.8" />
      </svg>
    );
  }
  return (
    <svg width="36" height="36" viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="22" r="12" fill="#f97316" />
      <ellipse cx="16" cy="18" rx="3" ry="4" fill="#fed7aa" opacity="0.65" />
      <path d="M16 10 L20 14 L24 10" stroke="#16a34a" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function makeRound(diff: Difficulty, roundIdx: number) {
  const max = diff === 0 ? 5 : diff === 1 ? 10 : 20;
  const min = diff === 0 ? 1 : diff === 1 ? 3 : 8;
  const target = Math.floor(Math.random() * (max - min + 1)) + min;
  const poolSize = diff === 0 ? 7 : diff === 1 ? 12 : 20;
  const kinds: ItemKind[] = ["apple", "star", "shell", "berry"];
  return {
    target,
    poolSize: Math.max(poolSize, target),
    kind: kinds[(roundIdx + diff) % kinds.length],
  };
}

export function CountingBasketGame({ locale }: { locale: LocaleCode }) {
  const ui = MATH_GAMES_STAGE1_UI[locale] || MATH_GAMES_STAGE1_UI.en;
  const [difficulty, setDifficulty] = useState<Difficulty>(0);
  const [soundOn, setSoundOn] = useState(true);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [problem, setProblem] = useState(() => ({ target: 3, poolSize: 7, kind: "apple" as ItemKind }));
  const [basketIds, setBasketIds] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const { best, record } = useBestStars("counting-basket-20", difficulty);

  const startNew = useCallback((diff: Difficulty) => {
    setDifficulty(diff);
    setRound(0);
    setScore(0);
    setCompleted(false);
    setBasketIds([]);
    setFeedback(null);
    setProblem(makeRound(diff, 0));
  }, []);

  useEffect(() => {
    setProblem(makeRound(0, 0));
  }, []);

  const addItem = (id: number) => {
    if (basketIds.includes(id) || feedback?.type === "ok") return;
    playGameTone("pop", soundOn);
    setBasketIds((prev) => [...prev, id]);
    if (feedback?.type === "err") setFeedback(null);
  };

  const removeLast = () => {
    if (basketIds.length === 0 || feedback?.type === "ok") return;
    playGameTone("pop", soundOn);
    setBasketIds((prev) => prev.slice(0, -1));
    setFeedback(null);
  };

  const removeItem = (id: number) => {
    if (feedback?.type === "ok") return;
    playGameTone("pop", soundOn);
    setBasketIds((prev) => prev.filter((x) => x !== id));
    setFeedback(null);
  };

  const checkAnswer = () => {
    if (feedback?.type === "ok") return;
    if (basketIds.length === problem.target) {
      playGameTone("success", soundOn);
      const nextScore = score + 1;
      setScore(nextScore);
      setFeedback({ type: "ok", text: `${ui.correct} (${problem.target})` });
      setTimeout(() => {
        if (round + 1 >= TOTAL_ROUNDS) {
          const stars = nextScore >= 5 ? 3 : nextScore >= 3 ? 2 : 1;
          record(stars);
          playGameTone("win", soundOn);
          setCompleted(true);
        } else {
          const nr = round + 1;
          setRound(nr);
          setBasketIds([]);
          setFeedback(null);
          setProblem(makeRound(difficulty, nr));
        }
      }, 900);
    } else {
      playGameTone("wrong", soundOn);
      setFeedback({
        type: "err",
        text: `${ui.tryAgain} ${ui.inBasket}: ${basketIds.length} · ${ui.target}: ${problem.target}`,
      });
    }
  };

  const earnedStars = score >= 5 ? 3 : score >= 3 ? 2 : 1;
  const available = Array.from({ length: problem.poolSize }, (_, i) => i).filter(
    (id) => !basketIds.includes(id)
  );
  const frameCount = problem.target > 10 || difficulty === 2 ? 20 : 10;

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
      {/* Prompt Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">{ui.dragOrTap}</p>
          <div className="mt-1 flex items-baseline gap-3">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{ui.target}:</span>
            <span className="text-4xl font-extrabold tabular-nums text-sky-700 dark:text-amber-300">
              {problem.target}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={removeLast}
            disabled={basketIds.length === 0}
            className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-100"
          >
            {ui.clearOne}
          </button>
          <button
            type="button"
            onClick={checkAnswer}
            className="min-h-[44px] rounded-xl bg-sky-600 px-6 py-2 text-sm font-bold text-white hover:bg-sky-500 dark:bg-amber-400 dark:text-slate-950 dark:hover:bg-amber-300"
          >
            {ui.check}
          </button>
        </div>
      </div>

      {/* Play Tray + Woven Basket Drop Zone */}
      <div className="grid gap-5 md:grid-cols-2">
        {/* Source Items */}
        <div className="rounded-xl border border-slate-200 bg-sky-50/60 p-4 dark:border-slate-800 dark:bg-[#08111a]">
          <div className="grid min-h-[168px] grid-cols-5 place-items-center gap-2">
            {available.map((id) => (
              <button
                key={id}
                type="button"
                draggable
                onDragStart={(e) => e.dataTransfer.setData("text/plain", String(id))}
                onClick={() => addItem(id)}
                aria-label={`item-${id + 1}`}
                className="flex h-12 w-12 cursor-grab items-center justify-center rounded-xl border border-transparent bg-white shadow-sm transition-transform duration-150 hover:-translate-y-0.5 hover:border-sky-400 active:scale-95 dark:bg-[#112130] dark:hover:border-amber-400"
              >
                <CountItemSvg kind={problem.kind} />
              </button>
            ))}
          </div>
        </div>

        {/* Basket Drop Zone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            const raw = e.dataTransfer.getData("text/plain");
            const id = Number(raw);
            if (Number.isInteger(id)) addItem(id);
          }}
          className={`flex min-h-[200px] flex-col justify-between rounded-xl border-2 border-dashed p-4 transition-colors ${
            dragOver
              ? "border-amber-500 bg-amber-50 dark:bg-amber-950/30"
              : "border-amber-400/70 bg-amber-50/50 dark:border-amber-500/40 dark:bg-[#141f2a]"
          }`}
        >
          <div className="flex items-center justify-between text-xs font-semibold text-amber-900 dark:text-amber-300">
            <span>{ui.inBasket}</span>
            <span className="text-xl font-extrabold tabular-nums">{basketIds.length}</span>
          </div>
          <div className="my-2 flex min-h-[112px] flex-wrap content-start gap-2">
            {basketIds.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => removeItem(id)}
                title={ui.clearOne}
                className="flex h-11 w-11 items-center justify-center rounded-xl bg-white shadow-sm transition-transform hover:scale-95 dark:bg-[#0d1924]"
              >
                <CountItemSvg kind={problem.kind} />
              </button>
            ))}
          </div>
          <div className="h-2.5 w-full rounded-full bg-amber-600/30 dark:bg-amber-500/25" />
        </div>
      </div>

      {/* Live Ten-Frame Helper */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#08111a]" dir="ltr">
        <div className={`grid gap-2 ${frameCount === 20 ? "grid-cols-10" : "grid-cols-5"}`}>
          {Array.from({ length: frameCount }, (_, i) => {
            const filled = i < basketIds.length;
            return (
              <div
                key={i}
                className={`flex h-9 items-center justify-center rounded-md border text-xs font-bold tabular-nums transition-colors ${
                  filled
                    ? "border-emerald-500 bg-emerald-500 text-white dark:border-amber-400 dark:bg-amber-400 dark:text-slate-950"
                    : "border-slate-300 bg-white text-slate-400 dark:border-slate-700 dark:bg-[#0d1924] dark:text-slate-600"
                }`}
              >
                {i + 1}
              </div>
            );
          })}
        </div>
      </div>
    </MathGameShell>
  );
}
