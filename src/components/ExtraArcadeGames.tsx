"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";

/* ──────────────────────────────────────────────────────────────────────────
 * 1. CHESS (White player vs Tactical AI Black)
 * ────────────────────────────────────────────────────────────────────────── */
type ChessPiece = string | null; // e.g. 'wP', 'bK'

const PIECE_UNICODE: Record<string, string> = {
  wK: "♔", wQ: "♕", wR: "♖", wB: "♗", wN: "♘", wP: "♙",
  bK: "♚", bQ: "♛", bR: "♜", bB: "♝", bN: "♞", bP: "♟",
};

const PIECE_VALUE: Record<string, number> = { P: 1, N: 3, B: 3.1, R: 5, Q: 9, K: 100 };

function createInitialChessBoard(): ChessPiece[][] {
  return [
    ["bR", "bN", "bB", "bQ", "bK", "bB", "bN", "bR"],
    ["bP", "bP", "bP", "bP", "bP", "bP", "bP", "bP"],
    Array(8).fill(null),
    Array(8).fill(null),
    Array(8).fill(null),
    Array(8).fill(null),
    ["wP", "wP", "wP", "wP", "wP", "wP", "wP", "wP"],
    ["wR", "wN", "wB", "wQ", "wK", "wB", "wN", "wR"],
  ];
}

function getPseudoMoves(board: ChessPiece[][], r: number, c: number): [number, number][] {
  const piece = board[r][c];
  if (!piece) return [];
  const color = piece[0];
  const type = piece[1];
  const moves: [number, number][] = [];
  const inBounds = (nr: number, nc: number) => nr >= 0 && nr < 8 && nc >= 0 && nc < 8;

  const slide = (dirs: [number, number][]) => {
    for (const [dr, dc] of dirs) {
      let nr = r + dr;
      let nc = c + dc;
      while (inBounds(nr, nc)) {
        const target = board[nr][nc];
        if (!target) {
          moves.push([nr, nc]);
        } else {
          if (target[0] !== color) moves.push([nr, nc]);
          break;
        }
        nr += dr;
        nc += dc;
      }
    }
  };

  if (type === "P") {
    const dir = color === "w" ? -1 : 1;
    const startRow = color === "w" ? 6 : 1;
    if (inBounds(r + dir, c) && !board[r + dir][c]) {
      moves.push([r + dir, c]);
      if (r === startRow && !board[r + 2 * dir][c]) moves.push([r + 2 * dir, c]);
    }
    for (const dc of [-1, 1]) {
      if (inBounds(r + dir, c + dc) && board[r + dir][c + dc] && board[r + dir][c + dc]![0] !== color) {
        moves.push([r + dir, c + dc]);
      }
    }
  } else if (type === "N") {
    for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) {
      const nr = r + dr, nc = c + dc;
      if (inBounds(nr, nc) && (!board[nr][nc] || board[nr][nc]![0] !== color)) moves.push([nr, nc]);
    }
  } else if (type === "B") {
    slide([[-1,-1],[-1,1],[1,-1],[1,1]]);
  } else if (type === "R") {
    slide([[-1,0],[1,0],[0,-1],[0,1]]);
  } else if (type === "Q") {
    slide([[-1,-1],[-1,1],[1,-1],[1,1],[-1,0],[1,0],[0,-1],[0,1]]);
  } else if (type === "K") {
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = r + dr, nc = c + dc;
        if (inBounds(nr, nc) && (!board[nr][nc] || board[nr][nc]![0] !== color)) moves.push([nr, nc]);
      }
    }
  }
  return moves;
}

export function GameChess({ labels }: { labels: { reset: string } }) {
  const [board, setBoard] = useState<ChessPiece[][]>(createInitialChessBoard);
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [turn, setTurn] = useState<"w" | "b">("w");
  const [winner, setWinner] = useState<string | null>(null);
  const [moveCount, setMoveCount] = useState(0);

  const validTargets = selected ? getPseudoMoves(board, selected[0], selected[1]) : [];

  const applyMove = useCallback((srcBoard: ChessPiece[][], fr: number, fc: number, tr: number, tc: number) => {
    const next = srcBoard.map((row) => [...row]);
    const captured = next[tr][tc];
    let moved = next[fr][fc]!;
    if (moved === "wP" && tr === 0) moved = "wQ";
    if (moved === "bP" && tr === 7) moved = "bQ";
    next[tr][tc] = moved;
    next[fr][fc] = null;
    return { next, captured };
  }, []);

  const handleCellClick = (r: number, c: number) => {
    if (winner || turn !== "w") return;
    const piece = board[r][c];
    if (selected) {
      const isValid = validTargets.some(([vr, vc]) => vr === r && vc === c);
      if (isValid) {
        const { next, captured } = applyMove(board, selected[0], selected[1], r, c);
        setBoard(next);
        setSelected(null);
        setMoveCount((m) => m + 1);
        if (captured === "bK") {
          setWinner("White wins!");
          return;
        }
        setTurn("b");
        setTimeout(() => {
          const allBlack: { fr: number; fc: number; tr: number; tc: number; score: number }[] = [];
          for (let br = 0; br < 8; br++) {
            for (let bc = 0; bc < 8; bc++) {
              if (next[br][bc]?.[0] === "b") {
                for (const [tr, tc] of getPseudoMoves(next, br, bc)) {
                  const target = next[tr][tc];
                  const capScore = target ? PIECE_VALUE[target[1]] * 10 : 0;
                  const centerBonus = (3.5 - Math.abs(tr - 3.5)) + (3.5 - Math.abs(tc - 3.5));
                  allBlack.push({ fr: br, fc: bc, tr, tc, score: capScore + centerBonus * 0.4 + Math.random() * 0.5 });
                }
              }
            }
          }
          if (allBlack.length === 0) {
            setWinner("White wins!");
            return;
          }
          allBlack.sort((a, b) => b.score - a.score);
          const pick = allBlack[0];
          const res = applyMove(next, pick.fr, pick.fc, pick.tr, pick.tc);
          setBoard(res.next);
          if (res.captured === "wK") {
            setWinner("Black wins!");
          } else {
            setTurn("w");
          }
        }, 280);
        return;
      }
    }
    if (piece && piece[0] === "w") {
      setSelected([r, c]);
    } else {
      setSelected(null);
    }
  };

  const reset = () => {
    setBoard(createInitialChessBoard());
    setSelected(null);
    setTurn("w");
    setWinner(null);
    setMoveCount(0);
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">Chess (White vs AI)</h3>
          <p className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {winner || (turn === "w" ? "Your move (White)" : "AI thinking...")} · Moves: {moveCount}
          </p>
        </div>
        <button
          type="button"
          onClick={reset}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          {labels.reset}
        </button>
      </div>

      <div className="mx-auto grid max-w-[360px] grid-cols-8 overflow-hidden rounded-lg border border-slate-300 dark:border-slate-700" dir="ltr">
        {board.map((row, r) =>
          row.map((cell, c) => {
            const darkSq = (r + c) % 2 === 1;
            const isSel = selected?.[0] === r && selected?.[1] === c;
            const isTarget = validTargets.some(([vr, vc]) => vr === r && vc === c);
            return (
              <button
                key={`${r}-${c}`}
                type="button"
                onClick={() => handleCellClick(r, c)}
                className={`relative flex aspect-square items-center justify-center text-2xl transition-colors ${
                  isSel
                    ? "bg-amber-400 text-slate-950"
                    : darkSq
                      ? "bg-slate-700 text-white dark:bg-[#193044]"
                      : "bg-slate-100 text-slate-900 dark:bg-[#2a455d] dark:text-white"
                }`}
              >
                {cell ? (
                  <span className={cell[0] === "w" ? "drop-shadow-[0_1px_1px_rgba(0,0,0,0.6)] text-white" : "text-slate-950 dark:text-slate-900"}>
                    {PIECE_UNICODE[cell]}
                  </span>
                ) : null}
                {isTarget && (
                  <span
                    className={`pointer-events-none absolute h-3 w-3 rounded-full ${
                      cell ? "ring-2 ring-amber-400" : "bg-amber-400/80"
                    }`}
                  />
                )}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
 * 2. SOCCER PENALTY SHOOTOUT
 * ────────────────────────────────────────────────────────────────────────── */
export function GameSoccerPenalty({ labels }: { labels: { score: string; reset: string } }) {
  const [goals, setGoals] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [shotZone, setShotZone] = useState<number | null>(null);
  const [keeperZone, setKeeperZone] = useState<number | null>(null);
  const [banner, setBanner] = useState("Choose a target zone in the goal to shoot!");
  const maxKicks = 5;

  const zones = [
    { id: 0, label: "Top Left" },
    { id: 1, label: "Top Center" },
    { id: 2, label: "Top Right" },
    { id: 3, label: "Bottom Left" },
    { id: 4, label: "Bottom Center" },
    { id: 5, label: "Bottom Right" },
  ];

  const shoot = (zoneId: number) => {
    if (attempts >= maxKicks) return;
    const kZone = Math.floor(Math.random() * 6);
    setShotZone(zoneId);
    setKeeperZone(kZone);
    const saved = kZone === zoneId || (zoneId % 3 === kZone % 3 && Math.random() < 0.35);
    setAttempts((a) => a + 1);
    if (saved) {
      setBanner("Saved by the goalkeeper!");
    } else {
      setGoals((g) => g + 1);
      setBanner("GOAL! Clean strike into the net.");
    }
  };

  const reset = () => {
    setGoals(0);
    setAttempts(0);
    setShotZone(null);
    setKeeperZone(null);
    setBanner("Choose a target zone in the goal to shoot!");
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">Soccer Penalty Shootout</h3>
          <p className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {labels.score}: {goals} / {attempts} (Max {maxKicks})
          </p>
        </div>
        <button
          type="button"
          onClick={reset}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          {labels.reset}
        </button>
      </div>

      <div className="mx-auto max-w-md rounded-xl border-4 border-white bg-gradient-to-b from-emerald-700 to-emerald-900 p-4 shadow-inner">
        <div className="grid grid-cols-3 gap-2" dir="ltr">
          {zones.map((z) => {
            const hasBall = shotZone === z.id;
            const hasKeeper = keeperZone === z.id;
            return (
              <button
                key={z.id}
                type="button"
                disabled={attempts >= maxKicks}
                onClick={() => shoot(z.id)}
                className="flex h-20 flex-col items-center justify-center rounded-lg border border-white/25 bg-black/20 text-xs font-semibold text-white transition hover:bg-amber-500/30 disabled:opacity-60"
              >
                <span className="text-lg">{hasKeeper ? "🧤" : hasBall ? "⚽" : "◎"}</span>
                <span className="mt-1 text-[10px] opacity-85">{z.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <p className="mt-4 text-center text-xs font-medium text-slate-700 dark:text-amber-300">
        {attempts >= maxKicks ? `Final Score: ${goals} / ${maxKicks} goals!` : banner}
      </p>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
 * 3. BASKETBALL ARC SHOOTOUT (Canvas Physics)
 * ────────────────────────────────────────────────────────────────────────── */
export function GameBasketballShootout({ labels }: { labels: { score: string; reset: string } }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [score, setScore] = useState(0);
  const [shots, setShots] = useState(0);
  const [power, setPower] = useState(65);
  const [angle, setAngle] = useState(56);
  const ballRef = useRef({ active: false, x: 75, y: 210, vx: 0, vy: 0, scored: false });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;

    const hoopX = 365;
    const hoopY = 108;

    const loop = () => {
      const b = ballRef.current;
      if (b.active) {
        b.vy += 0.34;
        b.x += b.vx;
        b.y += b.vy;

        // Backboard bounce
        if (b.x >= 395 && b.x <= 410 && b.y >= 62 && b.y <= 135) {
          b.vx = -Math.abs(b.vx) * 0.6;
        }
        // Hoop swish check
        if (!b.scored && b.vy > 0 && Math.abs(b.x - hoopX) < 18 && Math.abs(b.y - hoopY) < 11) {
          b.scored = true;
          setScore((s) => s + 2);
        }
        if (b.y > 250 || b.x > 440) {
          b.active = false;
          b.x = 75;
          b.y = 210;
        }
      }

      ctx.fillStyle = "#0b1724";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Floor
      ctx.fillStyle = "#92400e";
      ctx.fillRect(0, 232, canvas.width, 28);

      // Pole & Backboard
      ctx.fillStyle = "#475569";
      ctx.fillRect(404, 70, 8, 165);
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(396, 62, 7, 68);

      // Rim
      ctx.strokeStyle = "#f97316";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(348, hoopY);
      ctx.lineTo(396, hoopY);
      ctx.stroke();

      // Aim preview arc
      if (!b.active) {
        const rad = (angle * Math.PI) / 180;
        const speed = 6.5 + (power / 100) * 8.5;
        ctx.fillStyle = "rgba(250, 204, 21, 0.45)";
        for (let t = 3; t < 24; t += 3) {
          const px = 75 + Math.cos(rad) * speed * t;
          const py = 210 - Math.sin(rad) * speed * t + 0.5 * 0.34 * t * t;
          if (py < 232) {
            ctx.beginPath();
            ctx.arc(px, py, 2.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Basketball
      ctx.fillStyle = "#ea580c";
      ctx.beginPath();
      ctx.arc(b.x, b.y, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [angle, power]);

  const shootBall = () => {
    if (ballRef.current.active) return;
    const rad = (angle * Math.PI) / 180;
    const speed = 6.5 + (power / 100) * 8.5;
    ballRef.current = {
      active: true,
      x: 75,
      y: 210,
      vx: Math.cos(rad) * speed,
      vy: -Math.sin(rad) * speed,
      scored: false,
    };
    setShots((s) => s + 1);
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">Basketball Shootout</h3>
          <p className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {labels.score}: {score} pts · Shots: {shots}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setScore(0);
            setShots(0);
            ballRef.current = { active: false, x: 75, y: 210, vx: 0, vy: 0, scored: false };
          }}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          {labels.reset}
        </button>
      </div>

      <canvas ref={canvasRef} width={440} height={260} className="mx-auto block w-full max-w-[440px] rounded-lg border border-slate-700" />

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3" dir="ltr">
        <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
          Angle {angle}°
          <input type="range" min={30} max={78} value={angle} onChange={(e) => setAngle(Number(e.target.value))} />
        </label>
        <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
          Power {power}%
          <input type="range" min={30} max={100} value={power} onChange={(e) => setPower(Number(e.target.value))} />
        </label>
        <button
          type="button"
          onClick={shootBall}
          className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400"
        >
          Shoot
        </button>
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
 * 4. TABLE TENNIS RALLY (Interactive Paddle vs AI)
 * ────────────────────────────────────────────────────────────────────────── */
export function GameTableTennis({ labels }: { labels: { score: string; reset: string } }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [playerPts, setPlayerPts] = useState(0);
  const [aiPts, setAiPts] = useState(0);
  const stateRef = useRef({ px: 200, ax: 200, bx: 200, by: 140, vx: 2.6, vy: 3.4 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;

    const resetBall = (dir: number) => {
      stateRef.current.bx = 200;
      stateRef.current.by = 140;
      stateRef.current.vx = (Math.random() > 0.5 ? 1 : -1) * 2.5;
      stateRef.current.vy = 3.2 * dir;
    };

    const tick = () => {
      const s = stateRef.current;
      s.bx += s.vx;
      s.by += s.vy;

      if (s.bx <= 8 || s.bx >= 392) s.vx *= -1;
      s.ax += Math.sign(s.bx - s.ax) * Math.min(3.1, Math.abs(s.bx - s.ax));
      s.ax = Math.max(36, Math.min(364, s.ax));

      // Bottom player paddle (y = 258)
      if (s.vy > 0 && s.by >= 250 && s.by <= 264 && Math.abs(s.bx - s.px) < 40) {
        s.vy = -Math.min(6.2, Math.abs(s.vy) * 1.05);
        s.vx += (s.bx - s.px) * 0.08;
      }
      // Top AI paddle (y = 22)
      if (s.vy < 0 && s.by <= 30 && s.by >= 16 && Math.abs(s.bx - s.ax) < 40) {
        s.vy = Math.min(6.2, Math.abs(s.vy) * 1.04);
        s.vx += (s.bx - s.ax) * 0.06;
      }

      if (s.by > 282) {
        setAiPts((p) => p + 1);
        resetBall(-1);
      } else if (s.by < -2) {
        setPlayerPts((p) => p + 1);
        resetBall(1);
      }

      ctx.fillStyle = "#0f4c81";
      ctx.fillRect(0, 0, 400, 280);
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 3;
      ctx.strokeRect(8, 8, 384, 264);
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(8, 140);
      ctx.lineTo(392, 140);
      ctx.stroke();
      ctx.setLineDash([]);

      // Paddles
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(s.px - 36, 256, 72, 10);
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(s.ax - 36, 14, 72, 10);

      // Ball
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.arc(s.bx, s.by, 7, 0, Math.PI * 2);
      ctx.fill();

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const handleMove = (clientX: number) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = ((clientX - rect.left) / rect.width) * 400;
    stateRef.current.px = Math.max(36, Math.min(364, x));
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">Table Tennis Rally</h3>
          <p className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {labels.score}: You {playerPts} — {aiPts} AI (Move mouse/finger across table)
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setPlayerPts(0);
            setAiPts(0);
            stateRef.current = { px: 200, ax: 200, bx: 200, by: 140, vx: 2.6, vy: 3.4 };
          }}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          {labels.reset}
        </button>
      </div>
      <canvas
        ref={canvasRef}
        width={400}
        height={280}
        onMouseMove={(e) => handleMove(e.clientX)}
        onTouchMove={(e) => e.touches[0] && handleMove(e.touches[0].clientX)}
        className="mx-auto block w-full max-w-[400px] cursor-crosshair rounded-lg border border-slate-700 touch-none"
      />
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
 * 5. EIGHT BALL POOL (2D Cue Aim & Pocket Physics)
 * ────────────────────────────────────────────────────────────────────────── */
interface PoolBall {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  potted: boolean;
}

function createPoolRack(): PoolBall[] {
  const balls: PoolBall[] = [{ id: 0, x: 105, y: 120, vx: 0, vy: 0, color: "#ffffff", potted: false }];
  const colors = ["#facc15", "#2563eb", "#dc2626", "#7c3aed", "#111827", "#16a34a", "#ea580c"];
  let idx = 0;
  for (let col = 0; col < 3; col++) {
    for (let row = 0; row <= col; row++) {
      if (idx >= colors.length) break;
      balls.push({
        id: idx + 1,
        x: 290 + col * 20,
        y: 120 + (row - col / 2) * 22,
        vx: 0,
        vy: 0,
        color: colors[idx],
        potted: false,
      });
      idx++;
    }
  }
  return balls;
}

export function GameEightBallPool({ labels }: { labels: { score: string; reset: string } }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ballsRef = useRef<PoolBall[]>(createPoolRack());
  const aimRef = useRef<{ dragging: boolean; x: number; y: number }>({ dragging: false, x: 200, y: 120 });
  const [pottedCount, setPottedCount] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;

    const pockets = [
      [14, 14], [220, 12], [426, 14],
      [14, 226], [220, 228], [426, 226],
    ];

    const step = () => {
      const balls = ballsRef.current;
      for (const b of balls) {
        if (b.potted) continue;
        b.x += b.vx;
        b.y += b.vy;
        b.vx *= 0.982;
        b.vy *= 0.982;
        if (Math.hypot(b.vx, b.vy) < 0.05) {
          b.vx = 0;
          b.vy = 0;
        }
        if (b.x < 22 || b.x > 418) { b.vx *= -0.88; b.x = Math.max(22, Math.min(418, b.x)); }
        if (b.y < 22 || b.y > 218) { b.vy *= -0.88; b.y = Math.max(22, Math.min(218, b.y)); }

        for (const [px, py] of pockets) {
          if (Math.hypot(b.x - px, b.y - py) < 16) {
            if (b.id === 0) {
              b.x = 105; b.y = 120; b.vx = 0; b.vy = 0;
            } else {
              b.potted = true;
              setPottedCount(balls.filter((x) => x.id !== 0 && x.potted).length);
            }
          }
        }
      }

      // Ball-to-ball collisions
      for (let i = 0; i < balls.length; i++) {
        for (let j = i + 1; j < balls.length; j++) {
          const a = balls[i], b = balls[j];
          if (a.potted || b.potted) continue;
          const dx = b.x - a.x, dy = b.y - a.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 0 && dist < 19) {
            const nx = dx / dist, ny = dy / dist;
            const overlap = 19 - dist;
            a.x -= nx * overlap * 0.5; a.y -= ny * overlap * 0.5;
            b.x += nx * overlap * 0.5; b.y += ny * overlap * 0.5;
            const p = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
            if (p > 0) {
              a.vx -= p * nx; a.vy -= p * ny;
              b.vx += p * nx; b.vy += p * ny;
            }
          }
        }
      }

      // Draw table
      ctx.fillStyle = "#5c3a21";
      ctx.fillRect(0, 0, 440, 240);
      ctx.fillStyle = "#14532d";
      ctx.fillRect(12, 12, 416, 216);

      pockets.forEach(([px, py]) => {
        ctx.fillStyle = "#090d11";
        ctx.beginPath();
        ctx.arc(px, py, 12, 0, Math.PI * 2);
        ctx.fill();
      });

      const cue = balls[0];
      if (aimRef.current.dragging && Math.hypot(cue.vx, cue.vy) < 0.1) {
        ctx.strokeStyle = "#fde047";
        ctx.setLineDash([5, 5]);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cue.x, cue.y);
        ctx.lineTo(aimRef.current.x, aimRef.current.y);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      for (const b of balls) {
        if (b.potted) continue;
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.arc(b.x, b.y, 9.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  const toCanvas = (clientX: number, clientY: number) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * 440,
      y: ((clientY - rect.top) / rect.height) * 240,
    };
  };

  const strike = (clientX: number, clientY: number) => {
    const cue = ballsRef.current[0];
    if (Math.hypot(cue.vx, cue.vy) > 0.15) return;
    const pt = toCanvas(clientX, clientY);
    const dx = pt.x - cue.x;
    const dy = pt.y - cue.y;
    const len = Math.max(1, Math.hypot(dx, dy));
    const speed = Math.min(13, len * 0.085);
    cue.vx = (dx / len) * speed;
    cue.vy = (dy / len) * speed;
    aimRef.current.dragging = false;
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">Eight Ball Pool</h3>
          <p className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {labels.score}: {pottedCount} / 7 potted (Click or drag toward target to shoot)
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            ballsRef.current = createPoolRack();
            setPottedCount(0);
          }}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          {labels.reset}
        </button>
      </div>
      <canvas
        ref={canvasRef}
        width={440}
        height={240}
        onMouseDown={(e) => {
          const pt = toCanvas(e.clientX, e.clientY);
          aimRef.current = { dragging: true, x: pt.x, y: pt.y };
        }}
        onMouseMove={(e) => {
          if (aimRef.current.dragging) {
            const pt = toCanvas(e.clientX, e.clientY);
            aimRef.current.x = pt.x;
            aimRef.current.y = pt.y;
          }
        }}
        onMouseUp={(e) => strike(e.clientX, e.clientY)}
        className="mx-auto block w-full max-w-[440px] cursor-crosshair rounded-lg border border-slate-700"
      />
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
 * 6. MINI CROSSWORD (5x5 Logic Grid)
 * ────────────────────────────────────────────────────────────────────────── */
const CROSSWORD_SOLUTION = [
  ["R", "A", "T", "I", "O"],
  ["A", "", "E", "", "D"],
  ["T", "A", "X", "E", "S"],
  ["E", "", "T", "", ""],
  ["S", "U", "M", "", ""],
];

export function GameCrossword({ labels }: { labels: { reset: string } }) {
  const [grid, setGrid] = useState<string[][]>(() =>
    CROSSWORD_SOLUTION.map((r) => r.map((c) => (c ? "" : "#")))
  );
  const [checked, setChecked] = useState<boolean | null>(null);

  const updateCell = (r: number, c: number, val: string) => {
    const ch = val.toUpperCase().replace(/[^A-Z]/g, "").slice(-1);
    setChecked(null);
    setGrid((prev) => {
      const next = prev.map((row) => [...row]);
      next[r][c] = ch;
      return next;
    });
  };

  const checkAll = () => {
    const ok = CROSSWORD_SOLUTION.every((row, r) =>
      row.every((ans, c) => !ans || grid[r][c] === ans)
    );
    setChecked(ok);
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">Mini Crossword (5×5)</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">Fill all white cells using the clues below.</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={checkAll}
            className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400"
          >
            Check
          </button>
          <button
            type="button"
            onClick={() => {
              setGrid(CROSSWORD_SOLUTION.map((r) => r.map((c) => (c ? "" : "#"))));
              setChecked(null);
            }}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {labels.reset}
          </button>
        </div>
      </div>

      <div className="mx-auto grid max-w-[235px] grid-cols-5 gap-1" dir="ltr">
        {CROSSWORD_SOLUTION.map((row, r) =>
          row.map((ans, c) =>
            !ans ? (
              <div key={`${r}-${c}`} className="aspect-square rounded bg-slate-900 dark:bg-black" />
            ) : (
              <input
                key={`${r}-${c}`}
                type="text"
                maxLength={1}
                value={grid[r][c]}
                onChange={(e) => updateCell(r, c, e.target.value)}
                className="aspect-square w-full rounded border border-slate-300 bg-slate-50 text-center font-mono text-base font-bold uppercase text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
              />
            )
          )
        )}
      </div>

      <div className="mt-4 grid gap-2 text-xs text-slate-600 dark:text-slate-300 sm:grid-cols-2" dir="ltr">
        <div>
          <b className="text-slate-900 dark:text-white">Across</b>
          <div>1. A : B proportion (5)</div>
          <div>3. VAT &amp; income levies (5)</div>
          <div>5. Total of numbers (3)</div>
        </div>
        <div>
          <b className="text-slate-900 dark:text-white">Down</b>
          <div>1. Interest percentages (5)</div>
          <div>2. Written message (4)</div>
          <div>3. 1, 3, 5, 7 type (3)</div>
        </div>
      </div>

      {checked !== null && (
        <p className={`mt-3 text-xs font-semibold ${checked ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
          {checked ? "Solved perfectly!" : "Some letters need checking."}
        </p>
      )}
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
 * 7. MAHJONG TILE MATCH (Free-Edge Pair Clearing)
 * ────────────────────────────────────────────────────────────────────────── */
const MAHJONG_SYMBOLS = ["🀇", "🀈", "🀉", "🀐", "🀑", "🀒", "🀙", "🀚", "🀀", "🀁", "🀅", "🀄"];

function buildMahjongBoard(): { row: number; col: number; sym: string; removed: boolean }[] {
  const pairs = [...MAHJONG_SYMBOLS, ...MAHJONG_SYMBOLS].sort(() => Math.random() - 0.5);
  const tiles: { row: number; col: number; sym: string; removed: boolean }[] = [];
  for (let i = 0; i < 24; i++) {
    tiles.push({ row: Math.floor(i / 6), col: i % 6, sym: pairs[i], removed: false });
  }
  return tiles;
}

export function GameMahjong({ labels }: { labels: { moves: string; reset: string } }) {
  const [tiles, setTiles] = useState(buildMahjongBoard);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);

  const isFree = (idx: number) => {
    const t = tiles[idx];
    if (t.removed) return false;
    const hasLeft = tiles.some((o) => !o.removed && o.row === t.row && o.col === t.col - 1);
    const hasRight = tiles.some((o) => !o.removed && o.row === t.row && o.col === t.col + 1);
    return !hasLeft || !hasRight;
  };

  const clickTile = (idx: number) => {
    if (!isFree(idx)) return;
    if (selectedIdx === null) {
      setSelectedIdx(idx);
      return;
    }
    if (selectedIdx === idx) {
      setSelectedIdx(null);
      return;
    }
    setMoves((m) => m + 1);
    if (tiles[selectedIdx].sym === tiles[idx].sym) {
      setTiles((prev) =>
        prev.map((t, i) => (i === selectedIdx || i === idx ? { ...t, removed: true } : t))
      );
      setSelectedIdx(null);
    } else {
      setSelectedIdx(idx);
    }
  };

  const remaining = tiles.filter((t) => !t.removed).length;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">Mahjong Match</h3>
          <p className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {labels.moves}: {moves} · Remaining: {remaining} (Match open edge pairs)
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setTiles(buildMahjongBoard());
            setSelectedIdx(null);
            setMoves(0);
          }}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          {labels.reset}
        </button>
      </div>

      {remaining === 0 ? (
        <p className="rounded-lg bg-emerald-500/10 p-4 text-center text-sm font-semibold text-emerald-600 dark:text-emerald-300">
          All tiles cleared in {moves} moves!
        </p>
      ) : (
        <div className="mx-auto grid max-w-[330px] grid-cols-6 gap-2" dir="ltr">
          {tiles.map((t, i) => {
            const free = isFree(i);
            const active = selectedIdx === i;
            if (t.removed) return <div key={i} className="h-12" />;
            return (
              <button
                key={i}
                type="button"
                disabled={!free}
                onClick={() => clickTile(i)}
                className={`flex h-12 items-center justify-center rounded-lg border text-2xl transition ${
                  active
                    ? "border-amber-500 bg-amber-400/20 text-amber-500"
                    : free
                      ? "border-slate-300 bg-slate-50 text-slate-900 hover:border-amber-400 dark:border-slate-600 dark:bg-[#132637] dark:text-white"
                      : "cursor-not-allowed border-slate-200 bg-slate-200/70 opacity-50 dark:border-slate-800 dark:bg-[#08111a]"
                }`}
              >
                {t.sym}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
