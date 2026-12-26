"use client";

import React, { useState } from "react";
import { checkPuzzleAnswer, getLocalizedPuzzle, getPuzzleImageSrc, type MathPuzzleMeta } from "@/lib/games-and-puzzles";
import type { LocaleCode, UIDictionary } from "@/i18n/translations";
import { getPuzzleUiStrings } from "@/i18n/puzzle-ui";
import { usePuzzleProgress } from "@/lib/puzzle-progress";
import { SharePrintActions } from "@/components/SharePrintActions";
import {
  PuzzleChallengeBar,
  PuzzleShareResultCard,
  usePuzzleTimer,
} from "@/components/PuzzleChallengeControls";

export function PuzzleInteractiveClient({
  puzzle,
  locale,
  dict,
}: {
  puzzle: MathPuzzleMeta;
  locale: LocaleCode;
  dict: UIDictionary;
}) {
  const [answer, setAnswer] = useState("");
  const [status, setStatus] = useState<"idle" | "ok" | "err">("idle");
  const [showHint, setShowHint] = useState(false);
  const [showSol, setShowSol] = useState(false);
  const [copied, setCopied] = useState(false);
  const [solvedElapsed, setSolvedElapsed] = useState<number | undefined>(undefined);
  const [isNewBest, setIsNewBest] = useState(false);

  const locPuzzle = getLocalizedPuzzle(puzzle, locale);
  const puzzleUi = getPuzzleUiStrings(locale);
  const { isSolved, getBestTime, markSolved } = usePuzzleProgress();
  const solved = isSolved(puzzle.slug);
  const bestTimeSec = getBestTime(puzzle.slug);
  const timer = usePuzzleTimer();
  const imageSrc = getPuzzleImageSrc(puzzle.fileStem, locale);

  const check = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = checkPuzzleAnswer(puzzle, answer);
    setStatus(ok ? "ok" : "err");
    if (ok) {
      const captured = timer.finishAndCapture();
      const { isNewBest: newBest } = markSolved(puzzle, captured);
      setSolvedElapsed(captured);
      setIsNewBest(newBest);
    }
  };

  const copyShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0d1924]">
      <img
        src={imageSrc}
        alt={locPuzzle.title}
        referrerPolicy="no-referrer"
        className="max-h-80 w-full object-cover"
      />
      <div className="space-y-5 p-6">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-2">
              <span>{locPuzzle.category}</span>
              {puzzle.difficulty && (
                <span
                  className={
                    puzzle.difficulty === "easy"
                      ? "rounded px-1.5 py-0.5 text-[10px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                      : puzzle.difficulty === "medium"
                        ? "rounded px-1.5 py-0.5 text-[10px] font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-300"
                        : "rounded px-1.5 py-0.5 text-[10px] font-semibold bg-rose-500/15 text-rose-700 dark:text-rose-300"
                  }
                >
                  {puzzleUi.difficulty[puzzle.difficulty]}
                </span>
              )}
            </span>
            <div className="flex flex-wrap items-center gap-2.5">
              {solved && (
                <span className="rounded-md border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                  {puzzleUi.solvedBadge}
                </span>
              )}
              <span dir="ltr" className="font-mono font-semibold tabular-nums">
                #{String(puzzle.number).padStart(3, "0")}
              </span>
              <SharePrintActions
                locale={locale}
                title={locPuzzle.title}
                text={status === "ok" ? `${locPuzzle.prompt}` : locPuzzle.prompt}
                sharePath={`/${locale}/puzzles/${puzzle.slug}`}
                size="sm"
              />
            </div>
          </div>
          <h1 className="mt-1 text-2xl font-bold text-slate-950 dark:text-white">{locPuzzle.title}</h1>
          <p className="mt-2 text-base leading-relaxed text-slate-700 dark:text-slate-200">{locPuzzle.prompt}</p>
        </div>

        <PuzzleChallengeBar timer={timer} bestTimeSec={bestTimeSec} ui={puzzleUi} />

        <form onSubmit={check} className="fx-no-print flex flex-wrap gap-3">
          <input
            type="text"
            dir="ltr"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder={dict.puzzles.yourAnswer}
            className="min-w-[200px] flex-1 rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
          />
          <button
            type="submit"
            className="rounded-lg bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400"
          >
            {dict.puzzles.check}
          </button>
          <button
            type="button"
            onClick={copyShare}
            className="rounded-lg border border-slate-300 px-4 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {copied ? dict.workspace.copiedToast : dict.workspace.copyLink}
          </button>
        </form>

        {(status === "ok" || (solved && status !== "err")) && (
          <PuzzleShareResultCard
            title={locPuzzle.title}
            puzzleNumber={puzzle.number}
            sharePath={`/${locale}/puzzles/${puzzle.slug}`}
            solvedMessage={status === "ok" ? dict.puzzles.correct : puzzleUi.solvedBadge}
            elapsedSec={status === "ok" ? solvedElapsed : undefined}
            bestTimeSec={bestTimeSec}
            isNewBest={status === "ok" ? isNewBest : false}
            ui={puzzleUi}
          />
        )}
        {status === "err" && (
          <p className="text-sm font-medium text-rose-600 dark:text-rose-400">{dict.puzzles.incorrect}</p>
        )}

        <div className="fx-no-print flex gap-5 text-xs">
          <button
            type="button"
            onClick={() => setShowHint((v) => !v)}
            className="font-semibold text-sky-700 hover:underline dark:text-sky-400"
          >
            {showHint ? dict.puzzles.hideHint : dict.puzzles.showHint}
          </button>
          <button
            type="button"
            onClick={() => setShowSol((v) => !v)}
            className="font-semibold text-amber-700 hover:underline dark:text-amber-400"
          >
            {showSol ? dict.puzzles.hideSolution : dict.puzzles.showSolution}
          </button>
        </div>

        {showHint && (
          <p className="rounded-lg bg-slate-50 p-3.5 text-sm text-slate-700 dark:bg-[#08111a] dark:text-slate-300">
            {locPuzzle.hint}
          </p>
        )}
        {showSol && (
          <p className="rounded-lg bg-emerald-500/10 p-3.5 text-sm text-emerald-900 dark:text-emerald-200">
            {locPuzzle.explanation}
          </p>
        )}
      </div>
    </div>
  );
}
