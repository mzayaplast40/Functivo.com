"use client";

import React, { useEffect, useState } from "react";

export function Game2048({ labels }: { labels: { score: string; reset: string } }) {
  const createBoard = () => {
    const b = Array(16).fill(0);
    b[0] = 2;
    b[5] = 2;
    return b;
  };

  const [board, setBoard] = useState<number[]>(createBoard);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem("fx-2048-best") || "0");
      if (Number.isFinite(saved)) setBest(saved);
    } catch {
      // ignore storage errors
    }
  }, []);

  const slide = (row: number[]) => {
    const filtered = row.filter((n) => n !== 0);
    const out: number[] = [];
    let gained = 0;
    for (let i = 0; i < filtered.length; i++) {
      if (i + 1 < filtered.length && filtered[i] === filtered[i + 1]) {
        const merged = filtered[i] * 2;
        out.push(merged);
        gained += merged;
        i++;
      } else {
        out.push(filtered[i]);
      }
    }
    while (out.length < 4) out.push(0);
    return { out, gained };
  };

  const move = (dir: "left" | "right" | "up" | "down") => {
    const next = [...board];
    let gainedTotal = 0;

    if (dir === "left" || dir === "right") {
      for (let r = 0; r < 4; r++) {
        const slice = [next[r * 4], next[r * 4 + 1], next[r * 4 + 2], next[r * 4 + 3]];
        const { out, gained } = slide(dir === "right" ? [...slice].reverse() : slice);
        gainedTotal += gained;
        const finalRow = dir === "right" ? out.reverse() : out;
        for (let c = 0; c < 4; c++) next[r * 4 + c] = finalRow[c];
      }
    } else {
      for (let c = 0; c < 4; c++) {
        const slice = [next[c], next[4 + c], next[8 + c], next[12 + c]];
        const { out, gained } = slide(dir === "down" ? [...slice].reverse() : slice);
        gainedTotal += gained;
        const finalCol = dir === "down" ? out.reverse() : out;
        for (let r = 0; r < 4; r++) next[r * 4 + c] = finalCol[r];
      }
    }

    if (!next.some((v, idx) => v !== board[idx])) return;
    const empties = next.map((v, i) => (v === 0 ? i : -1)).filter((i) => i !== -1);
    if (empties.length > 0) {
      const pick = empties[Math.floor(Math.random() * empties.length)];
      next[pick] = Math.random() < 0.9 ? 2 : 4;
    }

    const nextScore = score + gainedTotal;
    setBoard(next);
    setScore(nextScore);
    if (nextScore > best) {
      setBest(nextScore);
      try {
        localStorage.setItem("fx-2048-best", String(nextScore));
      } catch {
        // ignore
      }
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">2048</h3>
          <p className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {labels.score}: {score} · Best: {best}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setBoard(createBoard());
            setScore(0);
          }}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          {labels.reset}
        </button>
      </div>

      <div className="mx-auto grid max-w-[248px] grid-cols-4 gap-2 rounded-xl bg-slate-100 p-2.5 dark:bg-[#08111a]" dir="ltr">
        {board.map((val, idx) => (
          <div
            key={idx}
            className={`flex h-12 items-center justify-center rounded-lg text-sm font-bold tabular-nums transition-colors ${
              val === 0
                ? "bg-slate-200/70 text-transparent dark:bg-slate-800/60"
                : val >= 128
                  ? "bg-amber-500 text-slate-950"
                  : val >= 16
                    ? "bg-sky-600 text-white"
                    : "bg-sky-100 text-sky-900 dark:bg-sky-900/60 dark:text-sky-100"
            }`}
          >
            {val}
          </div>
        ))}
      </div>

      <div className="mt-4 flex justify-center gap-2" dir="ltr">
        {(["left", "up", "down", "right"] as const).map((dir) => (
          <button
            key={dir}
            type="button"
            onClick={() => move(dir)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium capitalize text-slate-700 hover:border-amber-500 dark:border-slate-700 dark:text-slate-200"
          >
            {dir}
          </button>
        ))}
      </div>
    </div>
  );
}

export function GameMake24({ labels }: { labels: { reset: string } }) {
  const rounds = [
    { nums: [3, 3, 8, 8], sample: "8/(3-8/3)" },
    { nums: [4, 6, 8, 2], sample: "(8-4)*6*2/2 -> (8/2+4)*... try 6*4*(8/8) or (6-2)*4+8" },
    { nums: [1, 5, 5, 5], sample: "(5-1/5)*5" },
    { nums: [2, 3, 4, 6], sample: "6*4*(3-2)" },
  ];

  const [idx, setIdx] = useState(0);
  const [expr, setExpr] = useState("");
  const [resultMsg, setResultMsg] = useState<string | null>(null);
  const current = rounds[idx];

  const evaluateSafe = (raw: string): number | null => {
    const cleaned = raw.replace(/\s+/g, "");
    if (!/^[0-9+\-*/().]+$/.test(cleaned)) return null;
    try {
      const fn = new Function(`return (${cleaned});`);
      const val = fn();
      return typeof val === "number" && Number.isFinite(val) ? val : null;
    } catch {
      return null;
    }
  };

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    const usedNums = (expr.match(/\d+/g) || []).map(Number).sort((a, b) => a - b);
    const targetNums = [...current.nums].sort((a, b) => a - b);
    if (usedNums.length !== 4 || usedNums.some((n, i) => n !== targetNums[i])) {
      setResultMsg(`Use each of [${current.nums.join(", ")}] exactly once.`);
      return;
    }
    const val = evaluateSafe(expr);
    if (val !== null && Math.abs(val - 24) < 1e-6) {
      setResultMsg("24! Valid expression.");
    } else {
      setResultMsg(`Evaluates to ${val ?? "invalid"} (target is 24).`);
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">Make 24</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">Combine all 4 numbers to equal 24</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setIdx((i) => (i + 1) % rounds.length);
            setExpr("");
            setResultMsg(null);
          }}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          {labels.reset}
        </button>
      </div>

      <div className="mb-4 grid grid-cols-4 gap-2" dir="ltr">
        {current.nums.map((n, i) => (
          <div
            key={i}
            className="flex h-12 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-lg font-bold tabular-nums text-slate-900 dark:border-slate-700 dark:bg-[#08111a] dark:text-amber-300"
          >
            {n}
          </div>
        ))}
      </div>

      <form onSubmit={handleCheck} className="flex gap-2" dir="ltr">
        <input
          type="text"
          value={expr}
          onChange={(e) => setExpr(e.target.value)}
          placeholder="e.g. (6-2)*4+8"
          className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-sm text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
        />
        <button
          type="submit"
          className="shrink-0 rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400"
        >
          24?
        </button>
      </form>
      {resultMsg && <p className="mt-2 text-xs text-sky-600 dark:text-sky-300">{resultMsg}</p>}
    </div>
  );
}

export function GameTowerOfHanoi({ labels }: { labels: { moves: string; reset: string } }) {
  const [pegs, setPegs] = useState<number[][]>([[3, 2, 1], [], []]);
  const [selectedPeg, setSelectedPeg] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);

  const solved = pegs[2].length === 3;

  const clickPeg = (pegIndex: number) => {
    if (solved) return;
    if (selectedPeg === null) {
      if (pegs[pegIndex].length > 0) setSelectedPeg(pegIndex);
      return;
    }
    if (selectedPeg === pegIndex) {
      setSelectedPeg(null);
      return;
    }
    const source = pegs[selectedPeg];
    const target = pegs[pegIndex];
    const disk = source[source.length - 1];
    const topTarget = target[target.length - 1];

    if (topTarget === undefined || disk < topTarget) {
      const next = pegs.map((p) => [...p]);
      next[selectedPeg].pop();
      next[pegIndex].push(disk);
      setPegs(next);
      setMoves((m) => m + 1);
    }
    setSelectedPeg(null);
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">Tower of Hanoi</h3>
          <p className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {labels.moves}: {moves} (Optimal: 7)
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setPegs([[3, 2, 1], [], []]);
            setSelectedPeg(null);
            setMoves(0);
          }}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          {labels.reset}
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3" dir="ltr">
        {pegs.map((stack, pIdx) => (
          <button
            key={pIdx}
            type="button"
            onClick={() => clickPeg(pIdx)}
            className={`flex h-32 flex-col-reverse items-center justify-start gap-1.5 rounded-xl border p-3 transition-colors ${
              selectedPeg === pIdx
                ? "border-amber-500 bg-amber-500/10"
                : "border-slate-200 bg-slate-50 hover:border-slate-400 dark:border-slate-700 dark:bg-[#08111a]"
            }`}
          >
            {stack.map((disk) => (
              <div
                key={disk}
                style={{ width: `${disk * 28 + 20}%` }}
                className="h-4 rounded bg-sky-600 dark:bg-amber-400"
              />
            ))}
          </button>
        ))}
      </div>
      {solved && <p className="mt-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">Solved in {moves} moves.</p>}
    </div>
  );
}

export function GameTicTacToe({ labels }: { labels: { reset: string } }) {
  const [cells, setCells] = useState<(null | "X" | "O")[]>(Array(9).fill(null));
  const [turn, setTurn] = useState<"X" | "O">("X");

  const wins = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6],
  ];

  const getWinner = (b: (null | "X" | "O")[]) => {
    for (const [a, c, d] of wins) {
      if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a];
    }
    return b.every(Boolean) ? "Draw" : null;
  };

  const winner = getWinner(cells);

  const handleTap = (idx: number) => {
    if (cells[idx] || winner) return;
    const next = [...cells];
    next[idx] = "X";
    const afterX = getWinner(next);
    if (!afterX) {
      const empties = next.map((v, i) => (v === null ? i : -1)).filter((i) => i !== -1);
      if (empties.length > 0) {
        const pick = empties.includes(4) ? 4 : empties[Math.floor(Math.random() * empties.length)];
        next[pick] = "O";
      }
    }
    setCells(next);
    setTurn("X");
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">Tic-Tac-Toe</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {winner ? (winner === "Draw" ? "Draw" : `${winner} wins`) : `Your turn (${turn})`}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setCells(Array(9).fill(null));
            setTurn("X");
          }}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          {labels.reset}
        </button>
      </div>

      <div className="mx-auto grid max-w-[200px] grid-cols-3 gap-2" dir="ltr">
        {cells.map((cell, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => handleTap(idx)}
            className="flex h-14 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-lg font-bold text-slate-900 hover:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
          >
            {cell}
          </button>
        ))}
      </div>
    </div>
  );
}

export function GameNumberSequences({ labels }: { labels: { score: string; reset: string } }) {
  const items = [
    { seq: "2, 6, 12, 20, 30", ans: 42, hint: "Differences grow by 2 (+4, +6, +8, +10, +12)" },
    { seq: "3, 9, 27, 81", ans: 243, hint: "Multiply each term by 3" },
    { seq: "1, 4, 9, 16, 25", ans: 36, hint: "Consecutive squares (6²)" },
    { seq: "1, 1, 2, 3, 5, 8, 13", ans: 21, hint: "Fibonacci sum of previous two terms" },
    { seq: "5, 11, 23, 47, 95", ans: 191, hint: "Multiply by 2 and add 1" },
  ];
  const [idx, setIdx] = useState(0);
  const [input, setInput] = useState("");
  const [score, setScore] = useState(0);
  const [msg, setMsg] = useState<string | null>(null);
  const item = items[idx];

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (Number(input.trim()) === item.ans) {
      setScore((s) => s + 10);
      setMsg("Correct! +10 points.");
      setIdx((i) => (i + 1) % items.length);
      setInput("");
    } else {
      setMsg(`Hint: ${item.hint}`);
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">Number Sequences</h3>
          <p className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {labels.score}: {score}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setIdx((i) => (i + 1) % items.length);
            setInput("");
            setMsg(null);
          }}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          {labels.reset}
        </button>
      </div>
      <p className="mb-4 font-mono text-base font-semibold text-slate-900 dark:text-amber-300" dir="ltr">
        {item.seq}, ?
      </p>
      <form onSubmit={handleCheck} className="flex gap-2" dir="ltr">
        <input
          type="number"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Next term"
          className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-sm text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
        />
        <button
          type="submit"
          className="shrink-0 rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400"
        >
          Check
        </button>
      </form>
      {msg && <p className="mt-2 text-xs text-sky-600 dark:text-sky-300">{msg}</p>}
    </div>
  );
}

export function GameMemoryMatch({ labels }: { labels: { moves: string; reset: string } }) {
  const symbols = ["π", "∑", "Δ", "∞", "√", "θ", "λ", "Ω"];
  const buildDeck = () => {
    const doubled = [...symbols, ...symbols];
    for (let i = doubled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
    }
    return doubled;
  };

  const [deck, setDeck] = useState<string[]>(() => [...symbols, ...symbols]);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);

  useEffect(() => {
    setDeck(buildDeck());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const tapCard = (idx: number) => {
    if (flipped.length === 2 || flipped.includes(idx) || matched.includes(idx)) return;
    const nextFlipped = [...flipped, idx];
    setFlipped(nextFlipped);
    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = nextFlipped;
      if (deck[a] === deck[b]) {
        setMatched((prev) => [...prev, a, b]);
        setFlipped([]);
      } else {
        setTimeout(() => setFlipped([]), 650);
      }
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">Memory Match</h3>
          <p className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {labels.moves}: {moves} · Pairs: {matched.length / 2}/8
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setDeck(buildDeck());
            setFlipped([]);
            setMatched([]);
            setMoves(0);
          }}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          {labels.reset}
        </button>
      </div>

      <div className="mx-auto grid max-w-[240px] grid-cols-4 gap-2" dir="ltr">
        {deck.map((sym, idx) => {
          const visible = flipped.includes(idx) || matched.includes(idx);
          return (
            <button
              key={idx}
              type="button"
              onClick={() => tapCard(idx)}
              className={`flex h-12 items-center justify-center rounded-lg border text-base font-bold transition-colors ${
                matched.includes(idx)
                  ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-500"
                  : visible
                    ? "border-amber-500 bg-amber-500/10 text-amber-500"
                    : "border-slate-200 bg-slate-50 text-slate-400 hover:border-slate-400 dark:border-slate-700 dark:bg-[#08111a]"
              }`}
            >
              {visible ? sym : "?"}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Game15Puzzle({ labels }: { labels: { moves: string; reset: string } }) {
  const solvedBoard = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 0];
  const shuffleSolvable = () => {
    const arr = [...solvedBoard];
    let empty = 15;
    for (let step = 0; step < 80; step++) {
      const r = Math.floor(empty / 4);
      const c = empty % 4;
      const neighbors: number[] = [];
      if (r > 0) neighbors.push(empty - 4);
      if (r < 3) neighbors.push(empty + 4);
      if (c > 0) neighbors.push(empty - 1);
      if (c < 3) neighbors.push(empty + 1);
      const pick = neighbors[Math.floor(Math.random() * neighbors.length)];
      [arr[empty], arr[pick]] = [arr[pick], arr[empty]];
      empty = pick;
    }
    return arr;
  };

  const [tiles, setTiles] = useState<number[]>(() => [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 0, 15]);
  const [moves, setMoves] = useState(0);

  useEffect(() => {
    setTiles(shuffleSolvable());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isSolved = tiles.every((v, i) => v === solvedBoard[i]);

  const clickTile = (idx: number) => {
    const empty = tiles.indexOf(0);
    const r1 = Math.floor(idx / 4);
    const c1 = idx % 4;
    const r2 = Math.floor(empty / 4);
    const c2 = empty % 4;
    if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) return;
    const next = [...tiles];
    [next[idx], next[empty]] = [next[empty], next[idx]];
    setTiles(next);
    setMoves((m) => m + 1);
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">15 Puzzle</h3>
          <p className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {labels.moves}: {moves} {isSolved ? "· Solved!" : ""}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setTiles(shuffleSolvable());
            setMoves(0);
          }}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          {labels.reset}
        </button>
      </div>
      <div className="mx-auto grid max-w-[240px] grid-cols-4 gap-1.5" dir="ltr">
        {tiles.map((v, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => clickTile(idx)}
            disabled={v === 0}
            className={`flex h-12 items-center justify-center rounded-lg border text-sm font-bold tabular-nums ${
              v === 0
                ? "border-transparent bg-transparent"
                : "border-slate-200 bg-slate-50 text-slate-900 hover:border-amber-500 dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
            }`}
          >
            {v !== 0 ? v : ""}
          </button>
        ))}
      </div>
    </div>
  );
}

export function GameMinesweeper({ labels }: { labels: { reset: string } }) {
  const size = 6;
  const mineCount = 6;
  const buildBoard = () => {
    const mines = new Set<number>();
    while (mines.size < mineCount) {
      mines.add(Math.floor(Math.random() * size * size));
    }
    return Array.from({ length: size * size }, (_, i) => {
      const r = Math.floor(i / size);
      const c = i % size;
      let adj = 0;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < size && nc >= 0 && nc < size && mines.has(nr * size + nc)) adj++;
        }
      }
      return { mine: mines.has(i), adj, open: false, flag: false };
    });
  };

  const [cells, setCells] = useState(() => buildBoard());
  const [flagMode, setFlagMode] = useState(false);
  const [lost, setLost] = useState(false);

  const won = !lost && cells.every((c) => c.mine || c.open);

  const openCell = (idx: number) => {
    if (lost || won) return;
    const next = cells.map((c) => ({ ...c }));
    if (flagMode) {
      if (!next[idx].open) next[idx].flag = !next[idx].flag;
      setCells(next);
      return;
    }
    if (next[idx].flag || next[idx].open) return;
    if (next[idx].mine) {
      next.forEach((c) => {
        if (c.mine) c.open = true;
      });
      setCells(next);
      setLost(true);
      return;
    }
    const queue = [idx];
    while (queue.length > 0) {
      const curr = queue.shift()!;
      if (next[curr].open || next[curr].flag) continue;
      next[curr].open = true;
      if (next[curr].adj === 0) {
        const r = Math.floor(curr / size);
        const c = curr % size;
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = r + dr;
            const nc = c + dc;
            if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
              const ni = nr * size + nc;
              if (!next[ni].open && !next[ni].mine) queue.push(ni);
            }
          }
        }
      }
    }
    setCells(next);
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">Minesweeper (6×6)</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {lost ? "Mine hit!" : won ? "Cleared!" : `${mineCount} mines`}
          </p>
        </div>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setFlagMode((v) => !v)}
            className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
              flagMode
                ? "border-amber-500 bg-amber-500/20 text-amber-400"
                : "border-slate-300 text-slate-700 dark:border-slate-700 dark:text-slate-200"
            }`}
          >
            {flagMode ? "Flag: ON" : "Flag"}
          </button>
          <button
            type="button"
            onClick={() => {
              setCells(buildBoard());
              setLost(false);
            }}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {labels.reset}
          </button>
        </div>
      </div>

      <div className="mx-auto grid max-w-[240px] grid-cols-6 gap-1" dir="ltr">
        {cells.map((cell, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => openCell(idx)}
            className={`flex h-9 items-center justify-center rounded border text-xs font-bold tabular-nums ${
              cell.open
                ? cell.mine
                  ? "border-rose-500 bg-rose-500/20 text-rose-400"
                  : "border-slate-200 bg-slate-100 text-slate-800 dark:border-slate-800 dark:bg-[#08111a] dark:text-slate-200"
                : "border-slate-300 bg-white hover:border-amber-500 dark:border-slate-700 dark:bg-[#132332] dark:text-amber-300"
            }`}
          >
            {cell.open ? (cell.mine ? "M" : cell.adj || "") : cell.flag ? "F" : ""}
          </button>
        ))}
      </div>
    </div>
  );
}

export function GameSudoku({ labels }: { labels: { reset: string } }) {
  const puzzle = [
    5, 3, 0, 0, 7, 0, 0, 0, 0,
    6, 0, 0, 1, 9, 5, 0, 0, 0,
    0, 9, 8, 0, 0, 0, 0, 6, 0,
    8, 0, 0, 0, 6, 0, 0, 0, 3,
    4, 0, 0, 8, 0, 3, 0, 0, 1,
    7, 0, 0, 0, 2, 0, 0, 0, 6,
    0, 6, 0, 0, 0, 0, 2, 8, 0,
    0, 0, 0, 4, 1, 9, 0, 0, 5,
    0, 0, 0, 0, 8, 0, 0, 7, 9,
  ];
  const solution = [
    5, 3, 4, 6, 7, 8, 9, 1, 2,
    6, 7, 2, 1, 9, 5, 3, 4, 8,
    1, 9, 8, 3, 4, 2, 5, 6, 7,
    8, 5, 9, 7, 6, 1, 4, 2, 3,
    4, 2, 6, 8, 5, 3, 7, 9, 1,
    7, 1, 3, 9, 2, 4, 8, 5, 6,
    9, 6, 1, 5, 3, 7, 2, 8, 4,
    2, 8, 7, 4, 1, 9, 6, 3, 5,
    3, 4, 5, 2, 8, 6, 1, 7, 9,
  ];

  const [grid, setGrid] = useState<number[]>(() => [...puzzle]);
  const [status, setStatus] = useState<string | null>(null);

  const checkBoard = () => {
    const complete = grid.every((v, i) => v === solution[i]);
    if (complete) {
      setStatus("Solved completely!");
      return;
    }
    const mistakes = grid.filter((v, i) => v !== 0 && v !== solution[i]).length;
    setStatus(mistakes === 0 ? "All filled entries so far are valid." : `${mistakes} cell(s) conflict.`);
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">Sudoku (9×9)</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">{status || "Fill digits 1–9 without repeats"}</p>
        </div>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={checkBoard}
            className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400"
          >
            Check
          </button>
          <button
            type="button"
            onClick={() => {
              setGrid([...puzzle]);
              setStatus(null);
            }}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {labels.reset}
          </button>
        </div>
      </div>

      <div className="mx-auto grid max-w-[290px] grid-cols-9 border border-slate-400 dark:border-slate-600" dir="ltr">
        {grid.map((val, idx) => {
          const r = Math.floor(idx / 9);
          const c = idx % 9;
          const isGiven = puzzle[idx] !== 0;
          const borderClass = `${r % 3 === 2 && r < 8 ? "border-b-2 border-b-slate-500" : "border-b border-b-slate-300 dark:border-b-slate-800"} ${c % 3 === 2 && c < 8 ? "border-r-2 border-r-slate-500" : "border-r border-r-slate-300 dark:border-r-slate-800"}`;
          return (
            <input
              key={idx}
              type="text"
              inputMode="numeric"
              maxLength={1}
              readOnly={isGiven}
              value={val === 0 ? "" : String(val)}
              onChange={(e) => {
                const d = Number(e.target.value.replace(/[^1-9]/g, ""));
                const next = [...grid];
                next[idx] = Number.isFinite(d) && d >= 1 && d <= 9 ? d : 0;
                setGrid(next);
              }}
              className={`h-8 w-full text-center font-mono text-xs font-bold focus:bg-amber-500/20 focus:outline-none ${borderClass} ${
                isGiven
                  ? "bg-slate-100 text-slate-900 dark:bg-[#08111a] dark:text-slate-200"
                  : "bg-white text-sky-700 dark:bg-[#0d1924] dark:text-amber-300"
              }`}
            />
          );
        })}
      </div>
    </div>
  );
}

export function GameMathSprint({ labels }: { labels: { score: string; reset: string } }) {
  const makeQuestion = () => {
    const ops = ["+", "-", "×"] as const;
    const op = ops[Math.floor(Math.random() * ops.length)];
    const a = Math.floor(Math.random() * 18) + 3;
    const b = Math.floor(Math.random() * 12) + 2;
    const ans = op === "+" ? a + b : op === "-" ? a - b : a * b;
    return { text: `${a} ${op} ${b}`, ans };
  };

  const [q, setQ] = useState(() => ({ text: "8 × 7", ans: 56 }));
  const [input, setInput] = useState("");
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    setQ(makeQuestion());
  }, []);

  const submitAnswer = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() === "") return;
    if (Number(input.trim()) === q.ans) {
      setScore((s) => s + 10 + streak * 2);
      setStreak((st) => st + 1);
      setFeedback("Correct!");
      setQ(makeQuestion());
      setInput("");
    } else {
      setStreak(0);
      setFeedback(`Expected ${q.ans}`);
      setQ(makeQuestion());
      setInput("");
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">Math Sprint</h3>
          <p className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {labels.score}: {score} · Streak: {streak}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setScore(0);
            setStreak(0);
            setFeedback(null);
            setQ(makeQuestion());
            setInput("");
          }}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          {labels.reset}
        </button>
      </div>
      <div className="mb-4 rounded-lg border border-slate-200 bg-slate-50 py-4 text-center font-mono text-2xl font-bold tabular-nums text-slate-900 dark:border-slate-700 dark:bg-[#08111a] dark:text-amber-300" dir="ltr">
        {q.text} = ?
      </div>
      <form onSubmit={submitAnswer} className="flex gap-2" dir="ltr">
        <input
          type="number"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Answer"
          className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-sm text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
        />
        <button
          type="submit"
          className="shrink-0 rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400"
        >
          Go
        </button>
      </form>
      {feedback && <p className="mt-2 text-xs text-sky-600 dark:text-sky-300">{feedback}</p>}
    </div>
  );
}

export function GameColorMatch({ labels }: { labels: { score: string; reset: string } }) {
  const palette = [
    { name: "Red", hex: "#ef4444" },
    { name: "Blue", hex: "#3b82f6" },
    { name: "Green", hex: "#22c55e" },
    { name: "Amber", hex: "#f59e0b" },
  ];

  const makePrompt = () => {
    const word = palette[Math.floor(Math.random() * palette.length)];
    const ink = palette[Math.floor(Math.random() * palette.length)];
    return { wordName: word.name, inkName: ink.name, inkHex: ink.hex };
  };

  const [prompt, setPrompt] = useState({ wordName: "Blue", inkName: "Amber", inkHex: "#f59e0b" });
  const [score, setScore] = useState(0);
  const [trials, setTrials] = useState(0);

  useEffect(() => {
    setPrompt(makePrompt());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const choose = (name: string) => {
    setTrials((t) => t + 1);
    if (name === prompt.inkName) setScore((s) => s + 1);
    setPrompt(makePrompt());
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">Color Match (Stroop)</h3>
          <p className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {labels.score}: {score} / {trials} · Pick the ink color
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setScore(0);
            setTrials(0);
            setPrompt(makePrompt());
          }}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          {labels.reset}
        </button>
      </div>
      <div
        className="mb-4 rounded-lg border border-slate-200 bg-slate-50 py-5 text-center text-2xl font-extrabold tracking-wide dark:border-slate-700 dark:bg-[#08111a]"
        style={{ color: prompt.inkHex }}
      >
        {prompt.wordName}
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" dir="ltr">
        {palette.map((c) => (
          <button
            key={c.name}
            type="button"
            onClick={() => choose(c.name)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-800 hover:border-amber-500 dark:border-slate-700 dark:text-slate-100"
          >
            {c.name}
          </button>
        ))}
      </div>
    </div>
  );
}

export function GameWordle({ labels }: { labels: { reset: string } }) {
  const words = ["RATIO", "SCALE", "PRIME", "GRAPH", "DELTA", "ASSET", "LOGIC", "YIELD"];
  const [target, setTarget] = useState(words[0]);
  const [guesses, setGuesses] = useState<string[]>([]);
  const [current, setCurrent] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    setTarget(words[Math.floor(Math.random() * words.length)]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const won = guesses.includes(target);
  const lost = !won && guesses.length >= 6;

  const submitGuess = (e: React.FormEvent) => {
    e.preventDefault();
    if (won || lost) return;
    const clean = current.trim().toUpperCase().replace(/[^A-Z]/g, "");
    if (clean.length !== 5) {
      setMsg("Enter a 5-letter English word.");
      return;
    }
    const next = [...guesses, clean];
    setGuesses(next);
    setCurrent("");
    setMsg(clean === target ? "Solved!" : next.length >= 6 ? `Word was ${target}` : null);
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">Word Guess (5×6)</h3>
          <p className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
            Attempts: {guesses.length} / 6
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setTarget(words[Math.floor(Math.random() * words.length)]);
            setGuesses([]);
            setCurrent("");
            setMsg(null);
          }}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          {labels.reset}
        </button>
      </div>

      <div className="mx-auto mb-4 max-w-[240px] space-y-1.5" dir="ltr">
        {Array.from({ length: 6 }).map((_, rowIdx) => {
          const word = guesses[rowIdx] || "";
          return (
            <div key={rowIdx} className="grid grid-cols-5 gap-1.5">
              {Array.from({ length: 5 }).map((__, colIdx) => {
                const ch = word[colIdx] || "";
                let cls = "border-slate-300 bg-slate-50 text-slate-900 dark:border-slate-700 dark:bg-[#08111a] dark:text-white";
                if (word) {
                  if (target[colIdx] === ch) {
                    cls = "border-emerald-600 bg-emerald-600 text-white";
                  } else if (target.includes(ch)) {
                    cls = "border-amber-500 bg-amber-500 text-slate-950";
                  } else {
                    cls = "border-slate-500 bg-slate-600 text-white dark:bg-slate-800";
                  }
                }
                return (
                  <div key={colIdx} className={`flex h-10 items-center justify-center rounded border font-mono text-sm font-bold ${cls}`}>
                    {ch}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      <form onSubmit={submitGuess} className="flex gap-2" dir="ltr">
        <input
          type="text"
          maxLength={5}
          disabled={won || lost}
          value={current}
          onChange={(e) => setCurrent(e.target.value.toUpperCase())}
          placeholder="5-letter word"
          className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-sm uppercase text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-[#08111a] dark:text-white"
        />
        <button
          type="submit"
          disabled={won || lost}
          className="shrink-0 rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-50"
        >
          Try
        </button>
      </form>
      {msg && <p className="mt-2 text-xs text-sky-600 dark:text-sky-300">{msg}</p>}
    </div>
  );
}

export function GameIqQuiz({ labels }: { labels: { score: string; reset: string } }) {
  const questions = [
    { q: "Which number completes: 4, 9, 16, 25, 36, ?", opts: ["42", "49", "48", "64"], ans: "49" },
    { q: "If 3 machines take 3 minutes to make 3 parts, how many minutes do 100 machines take for 100 parts?", opts: ["100", "30", "3", "1"], ans: "3" },
    { q: "What is 15% of 200?", opts: ["20", "25", "30", "35"], ans: "30" },
    { q: "Which ratio is equivalent to 12 : 18?", opts: ["3 : 4", "2 : 3", "4 : 5", "5 : 6"], ans: "2 : 3" },
  ];

  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const pick = (opt: string) => {
    if (done) return;
    if (opt === questions[idx].ans) setScore((s) => s + 1);
    if (idx + 1 < questions.length) {
      setIdx((i) => i + 1);
    } else {
      setDone(true);
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d1924]">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">Logic IQ Quiz</h3>
          <p className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {labels.score}: {score} / {questions.length}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setIdx(0);
            setScore(0);
            setDone(false);
          }}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          {labels.reset}
        </button>
      </div>

      {done ? (
        <p className="rounded-lg bg-emerald-500/10 p-4 text-sm font-medium text-emerald-700 dark:text-emerald-300">
          Completed: {score} / {questions.length} correct.
        </p>
      ) : (
        <div className="space-y-3">
          <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{questions[idx].q}</p>
          <div className="grid grid-cols-2 gap-2" dir="ltr">
            {questions[idx].opts.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => pick(opt)}
                className="rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs font-semibold text-slate-800 hover:border-amber-500 dark:border-slate-700 dark:text-slate-100"
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}



