"use client";

import { useCallback, useEffect, useState } from "react";
import type { MathPuzzleMeta } from "@/lib/puzzles-catalog";

export const PUZZLE_PROGRESS_KEY = "functivo_puzzle_progress_v1";
const PUZZLE_PROGRESS_EVENT = "functivo-puzzle-progress-updated";

export interface PuzzleSolvedEntry {
  at: number;
  points: number;
  bestTimeSec?: number;
}

export interface PuzzleProgressState {
  solved: Record<string, PuzzleSolvedEntry>;
  points: number;
  streak: number;
  bestStreak: number;
  lastSolvedDay: string | null;
}

const EMPTY_STATE: PuzzleProgressState = {
  solved: {},
  points: 0,
  streak: 0,
  bestStreak: 0,
  lastSolvedDay: null,
};

export function getPuzzlePoints(puzzle: Pick<MathPuzzleMeta, "difficulty">): number {
  if (puzzle.difficulty === "easy") return 10;
  if (puzzle.difficulty === "medium") return 20;
  if (puzzle.difficulty === "hard") return 30;
  return 15;
}

export function formatElapsedTime(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function readProgress(): PuzzleProgressState {
  if (typeof window === "undefined") return EMPTY_STATE;
  try {
    const raw = window.localStorage.getItem(PUZZLE_PROGRESS_KEY);
    if (!raw) return EMPTY_STATE;
    const parsed = JSON.parse(raw) as Partial<PuzzleProgressState>;
    const solved = parsed.solved && typeof parsed.solved === "object" ? parsed.solved : {};
    const points = Number.isFinite(parsed.points) ? Math.max(0, Number(parsed.points)) : 0;
    const streak = Number.isFinite(parsed.streak) ? Math.max(0, Number(parsed.streak)) : 0;
    const bestStreak = Number.isFinite(parsed.bestStreak) ? Math.max(streak, Number(parsed.bestStreak)) : streak;
    const lastSolvedDay = typeof parsed.lastSolvedDay === "string" ? parsed.lastSolvedDay : null;
    return { solved, points, streak, bestStreak, lastSolvedDay };
  } catch {
    return EMPTY_STATE;
  }
}

function writeProgress(next: PuzzleProgressState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PUZZLE_PROGRESS_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(PUZZLE_PROGRESS_EVENT));
  } catch {
    // ignore storage quota errors
  }
}

export function markPuzzleSolvedInStorage(
  slug: string,
  earnedPoints: number,
  elapsedSec?: number
): { state: PuzzleProgressState; isNewBest: boolean } {
  const current = readProgress();
  const validElapsed =
    typeof elapsedSec === "number" && Number.isFinite(elapsedSec) && elapsedSec > 0
      ? Math.max(1, Math.round(elapsedSec))
      : undefined;

  const existing = current.solved[slug];
  if (existing) {
    if (
      validElapsed !== undefined &&
      (existing.bestTimeSec === undefined || validElapsed < existing.bestTimeSec)
    ) {
      const next: PuzzleProgressState = {
        ...current,
        solved: {
          ...current.solved,
          [slug]: {
            ...existing,
            bestTimeSec: validElapsed,
          },
        },
      };
      writeProgress(next);
      return { state: next, isNewBest: true };
    }
    return { state: current, isNewBest: false };
  }

  const today = new Date().toISOString().slice(0, 10);
  const nextStreak = current.streak + 1;
  const entry: PuzzleSolvedEntry = {
    at: Date.now(),
    points: earnedPoints,
    ...(validElapsed !== undefined ? { bestTimeSec: validElapsed } : {}),
  };
  const next: PuzzleProgressState = {
    solved: {
      ...current.solved,
      [slug]: entry,
    },
    points: current.points + earnedPoints,
    streak: nextStreak,
    bestStreak: Math.max(current.bestStreak, nextStreak),
    lastSolvedDay: today,
  };
  writeProgress(next);
  return { state: next, isNewBest: validElapsed !== undefined };
}

export function usePuzzleProgress() {
  const [state, setState] = useState<PuzzleProgressState>(EMPTY_STATE);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const sync = () => setState(readProgress());
    sync();
    setHydrated(true);

    window.addEventListener(PUZZLE_PROGRESS_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(PUZZLE_PROGRESS_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const markSolved = useCallback(
    (puzzle: Pick<MathPuzzleMeta, "slug" | "difficulty">, elapsedSec?: number) => {
      const { state: next, isNewBest } = markPuzzleSolvedInStorage(
        puzzle.slug,
        getPuzzlePoints(puzzle),
        elapsedSec
      );
      setState(next);
      return { isNewBest };
    },
    []
  );

  const isSolved = useCallback(
    (slug: string) => Boolean(state.solved[slug]),
    [state.solved]
  );

  const getBestTime = useCallback(
    (slug: string): number | null => {
      const t = state.solved[slug]?.bestTimeSec;
      return typeof t === "number" && Number.isFinite(t) && t > 0 ? t : null;
    },
    [state.solved]
  );

  return {
    solved: state.solved,
    solvedCount: Object.keys(state.solved).length,
    points: state.points,
    streak: state.streak,
    bestStreak: state.bestStreak,
    hydrated,
    isSolved,
    getBestTime,
    markSolved,
  };
}
