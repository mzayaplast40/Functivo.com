"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import type { PuzzleUiStrings } from "@/i18n/puzzle-ui";
import { formatElapsedTime } from "@/lib/puzzle-progress";

export type PuzzleTimerMode = "stopwatch" | "countdown";

export const CHALLENGE_COUNTDOWN_SECONDS = 60;

export interface PuzzleTimerController {
  active: boolean;
  mode: PuzzleTimerMode;
  elapsedSec: number;
  displaySec: number;
  running: boolean;
  timedOut: boolean;
  start: (nextMode?: PuzzleTimerMode) => void;
  stop: () => void;
  restart: () => void;
  switchMode: (nextMode: PuzzleTimerMode) => void;
  finishAndCapture: () => number | undefined;
}

export function usePuzzleTimer(): PuzzleTimerController {
  const [active, setActive] = useState(false);
  const [mode, setMode] = useState<PuzzleTimerMode>("countdown");
  const [elapsedSec, setElapsedSec] = useState(0);
  const [running, setRunning] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const startedAtRef = useRef<number | null>(null);

  useEffect(() => {
    if (!active || !running) return;
    if (startedAtRef.current === null) {
      startedAtRef.current = Date.now() - elapsedSec * 1000;
    }

    const tick = () => {
      if (startedAtRef.current === null) return;
      const nextElapsed = Math.floor((Date.now() - startedAtRef.current) / 1000);
      if (mode === "countdown" && nextElapsed >= CHALLENGE_COUNTDOWN_SECONDS) {
        setElapsedSec(CHALLENGE_COUNTDOWN_SECONDS);
        setRunning(false);
        setTimedOut(true);
        return;
      }
      setElapsedSec(nextElapsed);
    };

    const id = window.setInterval(tick, 250);
    return () => window.clearInterval(id);
    // elapsedSec intentionally omitted so we anchor strictly on startedAtRef
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, running, mode]);

  const start = useCallback((nextMode?: PuzzleTimerMode) => {
    if (nextMode) setMode(nextMode);
    startedAtRef.current = Date.now();
    setElapsedSec(0);
    setTimedOut(false);
    setActive(true);
    setRunning(true);
  }, []);

  const stop = useCallback(() => {
    startedAtRef.current = null;
    setActive(false);
    setRunning(false);
    setTimedOut(false);
    setElapsedSec(0);
  }, []);

  const restart = useCallback(() => {
    startedAtRef.current = Date.now();
    setElapsedSec(0);
    setTimedOut(false);
    setActive(true);
    setRunning(true);
  }, []);

  const switchMode = useCallback((nextMode: PuzzleTimerMode) => {
    setMode(nextMode);
    startedAtRef.current = Date.now();
    setElapsedSec(0);
    setTimedOut(false);
    setActive(true);
    setRunning(true);
  }, []);

  const finishAndCapture = useCallback((): number | undefined => {
    if (!active || timedOut) return undefined;
    const rawElapsed =
      startedAtRef.current !== null
        ? Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000))
        : Math.max(1, elapsedSec);
    const captured =
      mode === "countdown"
        ? Math.min(CHALLENGE_COUNTDOWN_SECONDS, rawElapsed)
        : rawElapsed;
    setElapsedSec(captured);
    setRunning(false);
    startedAtRef.current = null;
    return captured;
  }, [active, timedOut, elapsedSec, mode]);

  const displaySec =
    mode === "countdown"
      ? Math.max(0, CHALLENGE_COUNTDOWN_SECONDS - elapsedSec)
      : elapsedSec;

  return {
    active,
    mode,
    elapsedSec,
    displaySec,
    running,
    timedOut,
    start,
    stop,
    restart,
    switchMode,
    finishAndCapture,
  };
}

function TimerIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <circle cx="12" cy="13" r="8" />
      <path d="M12 9v4l2.5 2.5" />
      <path d="M9 2h6" />
      <path d="M12 2v3" />
    </svg>
  );
}

function ShareIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <path d="m8.59 13.51 6.83 3.98" />
      <path d="m15.41 6.51-6.82 3.98" />
    </svg>
  );
}

function CheckIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

export function PuzzleChallengeBar({
  timer,
  bestTimeSec,
  ui,
  compact = false,
}: {
  timer: PuzzleTimerController;
  bestTimeSec: number | null;
  ui: PuzzleUiStrings;
  compact?: boolean;
}) {
  const isUrgent = timer.active && timer.mode === "countdown" && timer.running && timer.displaySec <= 10;

  if (!timer.active) {
    return (
      <div className={`fx-no-print flex flex-wrap items-center gap-2 ${compact ? "mt-2.5" : ""}`}>
        <button
          type="button"
          onClick={() => timer.start("countdown")}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition-colors hover:border-amber-500 hover:bg-amber-500/10 hover:text-amber-700 dark:border-slate-700 dark:bg-[#08111a] dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
        >
          <TimerIcon className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
          <span>{ui.challengeMode}</span>
        </button>

        {bestTimeSec !== null && (
          <span
            dir="ltr"
            className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-700 tabular-nums dark:text-emerald-300"
          >
            <span>{ui.bestTimeLabel}:</span>
            <span>{formatElapsedTime(bestTimeSec)}</span>
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      className={`fx-no-print space-y-1.5 rounded-lg border px-2.5 py-2 transition-colors ${
        timer.timedOut
          ? "border-rose-500/40 bg-rose-500/10 dark:border-rose-500/40 dark:bg-rose-500/10"
          : isUrgent
            ? "border-amber-500/60 bg-amber-500/10 dark:border-amber-400/60"
            : "border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-[#08111a]"
      } ${compact ? "mt-2.5" : ""}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <div className="inline-flex rounded-md border border-slate-200 bg-white p-0.5 dark:border-slate-700 dark:bg-[#0d1924]">
            <button
              type="button"
              onClick={() => timer.switchMode("stopwatch")}
              className={`rounded px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                timer.mode === "stopwatch"
                  ? "bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
              }`}
            >
              {ui.modeStopwatch}
            </button>
            <button
              type="button"
              onClick={() => timer.switchMode("countdown")}
              className={`rounded px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                timer.mode === "countdown"
                  ? "bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
              }`}
            >
              {ui.modeCountdown}
            </button>
          </div>

          <span
            dir="ltr"
            className={`inline-flex items-center gap-1 font-mono text-sm font-bold tabular-nums ${
              timer.timedOut
                ? "text-rose-600 dark:text-rose-400"
                : isUrgent
                  ? "animate-pulse text-amber-700 dark:text-amber-300"
                  : "text-slate-900 dark:text-white"
            }`}
          >
            <TimerIcon className="h-3.5 w-3.5" />
            {formatElapsedTime(timer.displaySec)}
          </span>
        </div>

        <div className="flex items-center gap-2 text-[11px]">
          {bestTimeSec !== null && (
            <span
              dir="ltr"
              className="font-mono font-medium text-emerald-700 tabular-nums dark:text-emerald-300"
            >
              {ui.bestTimeLabel}: {formatElapsedTime(bestTimeSec)}
            </span>
          )}
          <button
            type="button"
            onClick={timer.restart}
            className="font-semibold text-amber-700 hover:underline dark:text-amber-400"
          >
            {ui.restartTimer}
          </button>
          <button
            type="button"
            onClick={timer.stop}
            className="font-medium text-slate-500 hover:text-slate-800 hover:underline dark:text-slate-400 dark:hover:text-slate-200"
          >
            {ui.stopChallenge}
          </button>
        </div>
      </div>

      {timer.timedOut && (
        <p className="text-[11px] font-medium text-rose-700 dark:text-rose-300">
          {ui.timesUp}
        </p>
      )}
    </div>
  );
}

async function copyTextReliable(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback for restricted iframe clipboard permissions
  }
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "-9999px";
    textarea.style.left = "-9999px";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function PuzzleShareResultCard({
  title,
  puzzleNumber,
  sharePath,
  solvedMessage,
  elapsedSec,
  bestTimeSec,
  isNewBest,
  ui,
  compact = false,
}: {
  title: string;
  puzzleNumber: number;
  sharePath: string;
  solvedMessage: string;
  elapsedSec?: number;
  bestTimeSec: number | null;
  isNewBest: boolean;
  ui: PuzzleUiStrings;
  compact?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  const buildShareMessage = () => {
    const origin =
      typeof window !== "undefined" && window.location.origin
        ? window.location.origin
        : "https://functivo.com";
    const fullUrl = `${origin}${sharePath}`;
    const timeToShare = elapsedSec ?? bestTimeSec ?? undefined;
    const formattedTime = timeToShare !== undefined ? formatElapsedTime(timeToShare) : null;
    return formattedTime
      ? ui.shareMessageWithTime
          .replace("{title}", title)
          .replace("{time}", formattedTime)
          .replace("{url}", fullUrl)
      : ui.shareMessageNoTime.replace("{title}", title).replace("{url}", fullUrl);
  };

  const handleShareAchievement = async () => {
    const ok = await copyTextReliable(buildShareMessage());
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    }
  };

  const displayedTime = elapsedSec ?? bestTimeSec ?? undefined;

  return (
    <div
      className={`rounded-xl border border-emerald-500/35 bg-gradient-to-br from-emerald-500/10 via-white to-amber-500/5 dark:border-emerald-500/30 dark:from-emerald-500/15 dark:via-[#0d1924] dark:to-amber-500/10 ${
        compact ? "mt-2.5 space-y-2 p-2.5" : "space-y-3 p-4"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-white">
              <CheckIcon className="h-3 w-3" />
            </span>
            <p className={`font-bold text-emerald-800 dark:text-emerald-200 ${compact ? "text-xs" : "text-sm"}`}>
              {solvedMessage}
            </p>
            {isNewBest && (
              <span className="rounded bg-amber-500 px-1.5 py-0.5 text-[10px] font-bold text-slate-950">
                {ui.newBestBadge}
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-600 dark:text-slate-300">
            <span className="font-semibold text-slate-800 dark:text-slate-100">Functivo</span>
            <span dir="ltr" className="font-mono font-semibold tabular-nums">
              #{String(puzzleNumber).padStart(3, "0")}
            </span>
            {displayedTime !== undefined && (
              <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-1.5 py-0.5 font-semibold text-emerald-800 dark:text-emerald-200">
                <span>{elapsedSec !== undefined ? ui.solvedInLabel : ui.bestTimeLabel}:</span>
                <span dir="ltr" className="font-mono tabular-nums">
                  {formatElapsedTime(displayedTime)}
                </span>
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={handleShareAchievement}
          className={`fx-no-print inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-slate-900 font-semibold text-white shadow-sm transition-colors hover:bg-slate-800 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400 ${
            compact ? "px-3 py-1.5 text-[11px]" : "px-4 py-2 text-xs"
          }`}
        >
          {copied ? (
            <>
              <CheckIcon className={compact ? "h-3.5 w-3.5" : "h-4 w-4"} />
              <span>{ui.achievementCopied}</span>
            </>
          ) : (
            <>
              <ShareIcon className={compact ? "h-3.5 w-3.5" : "h-4 w-4"} />
              <span>{ui.shareAchievement}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
