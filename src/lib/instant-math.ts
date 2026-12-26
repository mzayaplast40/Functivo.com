export interface InstantMathResult {
  expression: string;
  value: number;
  formatted: string;
  copyText: string;
}

const ARABIC_INDIC = "٠١٢٣٤٥٦٧٨٩";

function normalizeQuery(raw: string): string {
  let out = "";
  for (const ch of raw.trim()) {
    const idx = ARABIC_INDIC.indexOf(ch);
    if (idx !== -1) {
      out += String(idx);
    } else if (ch === "×" || ch === "✕" || ch === "·") {
      out += "*";
    } else if (ch === "÷") {
      out += "/";
    } else if (ch === "−" || ch === "–" || ch === "—") {
      out += "-";
    } else if (ch === "٫") {
      out += ".";
    } else if (ch === "٬") {
      // strip Arabic thousands separator
    } else {
      out += ch;
    }
  }
  // Remove commas used as thousands separators between digits (e.g. 1,500 -> 1500)
  out = out.replace(/(\d),(?=\d{3}(\D|$))/g, "$1");
  return out.trim();
}

/**
 * Safe recursive-descent arithmetic evaluator (no eval / no Function).
 * Supports +, -, *, /, ^, parentheses, unary +/-, and percent suffix (e.g. 15% = 0.15).
 */
function safeParseArithmetic(expr: string): number | null {
  const tokens: string[] = [];
  let i = 0;
  while (i < expr.length) {
    const ch = expr[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      let numStr = "";
      let dotSeen = false;
      while (i < expr.length && /[0-9.]/.test(expr[i])) {
        if (expr[i] === ".") {
          if (dotSeen) return null;
          dotSeen = true;
        }
        numStr += expr[i++];
      }
      if (numStr === ".") return null;
      tokens.push(numStr);
      continue;
    }
    if ("+-*/^()%".includes(ch)) {
      tokens.push(ch);
      i++;
      continue;
    }
    return null;
  }

  if (tokens.length === 0) return null;

  let pos = 0;

  function peek(): string | undefined {
    return tokens[pos];
  }

  function consume(): string {
    return tokens[pos++];
  }

  function parseExpression(): number | null {
    const initial = parseTerm();
    if (initial === null) return null;
    let left: number = initial;
    while (peek() === "+" || peek() === "-") {
      const op = consume();
      // Special natural percentage add/subtract: 100 + 15% => 100 + (100 * 0.15)
      if (
        tokens[pos + 1] === "%" &&
        tokens[pos] !== undefined &&
        /^\d*\.?\d+$/.test(tokens[pos]) &&
        tokens[pos + 2] !== "*" &&
        tokens[pos + 2] !== "/" &&
        tokens[pos + 2] !== "^"
      ) {
        const pctNum = Number(consume());
        consume(); // consume '%'
        const delta: number = left * (pctNum / 100);
        left = op === "+" ? left + delta : left - delta;
        continue;
      }
      const right = parseTerm();
      if (right === null) return null;
      left = op === "+" ? left + right : left - right;
    }
    return left;
  }

  function parseTerm(): number | null {
    let left = parsePower();
    if (left === null) return null;
    while (peek() === "*" || peek() === "/") {
      const op = consume();
      const right = parsePower();
      if (right === null) return null;
      if (op === "/") {
        if (Math.abs(right) < 1e-15) return null;
        left = left / right;
      } else {
        left = left * right;
      }
    }
    return left;
  }

  function parsePower(): number | null {
    let base = parseUnary();
    if (base === null) return null;
    if (peek() === "^") {
      consume();
      const exp = parsePower();
      if (exp === null || Math.abs(exp) > 1000) return null;
      base = Math.pow(base, exp);
    }
    return base;
  }

  function parseUnary(): number | null {
    if (peek() === "+") {
      consume();
      return parseUnary();
    }
    if (peek() === "-") {
      consume();
      const val = parseUnary();
      return val === null ? null : -val;
    }
    return parsePrimary();
  }

  function parsePrimary(): number | null {
    const tok = peek();
    if (tok === undefined) return null;
    let val: number | null = null;
    if (tok === "(") {
      consume();
      val = parseExpression();
      if (val === null || peek() !== ")") return null;
      consume();
    } else if (/^\d*\.?\d+$/.test(tok)) {
      val = Number(consume());
    } else {
      return null;
    }
    while (peek() === "%") {
      consume();
      val = val / 100;
    }
    return val;
  }

  const res = parseExpression();
  if (res === null || pos !== tokens.length || !Number.isFinite(res)) {
    return null;
  }
  return res;
}

function formatResultNumber(val: number): { formatted: string; copyText: string } {
  const cleaned = Math.abs(val) < 1e-12 ? 0 : val;
  const rounded = Number(cleaned.toFixed(10));
  const abs = Math.abs(rounded);
  if (abs >= 1e15 || (abs > 0 && abs < 1e-6)) {
    const sci = rounded.toExponential(6);
    return { formatted: sci, copyText: sci };
  }
  const formatted = rounded.toLocaleString("en-US", {
    maximumFractionDigits: 6,
  });
  return { formatted, copyText: String(rounded) };
}

/**
 * Evaluates instant search-bar math queries such as:
 * - "1500 * 1.15"
 * - "20% of 450" / "20% من 450" / "20% de 450" / "20% von 450"
 * - "1000 + 15%" / "500 - 20%"
 * - "(120 + 80) / 4"
 * Returns null for non-math search text or single plain numbers.
 */
export function evaluateInstantSearchMath(rawQuery: string): InstantMathResult | null {
  const trimmed = rawQuery.trim();
  if (trimmed.length < 3 || trimmed.length > 100) return null;

  const normalized = normalizeQuery(trimmed).replace(/=$/, "").trim();

  // Natural percentage phrase: "20% of 450", "20% من 450", "20% de 450", "20% von 450", "20% از 450"
  const pctOfMatch = normalized.match(
    /^(\d+(?:\.\d+)?)\s*%\s*(?:of|من|de|do|da|von|du|des|от|из|का|की|の|的)\s*(\d+(?:\.\d+)?)$/i
  );
  if (pctOfMatch) {
    const pct = Number(pctOfMatch[1]);
    const base = Number(pctOfMatch[2]);
    if (Number.isFinite(pct) && Number.isFinite(base)) {
      const value = (pct / 100) * base;
      const { formatted, copyText } = formatResultNumber(value);
      return {
        expression: `${pct}% × ${base}`,
        value,
        formatted,
        copyText,
      };
    }
  }

  // Must contain at least one explicit math operator or percent sign (avoid matching lone numbers like "2025")
  if (!/[+\-*/^%]/.test(normalized)) return null;
  // Reject queries containing letters (unless matched by percentage phrase above)
  if (/[a-zA-Z\u0600-\u06FF\u0400-\u04FF\u4e00-\u9fff\u3040-\u30ff\u0900-\u097f]/.test(normalized)) {
    return null;
  }
  // Avoid triggering on trailing operators like "150 +"
  if (/[+\-*/^(]$/.test(normalized)) return null;
  // Avoid triggering on just a single negative number like "-50"
  if (/^-\d+(\.\d+)?$/.test(normalized)) return null;

  const value = safeParseArithmetic(normalized);
  if (value === null) return null;

  const { formatted, copyText } = formatResultNumber(value);
  return {
    expression: normalized.replace(/\*/g, "×").replace(/\//g, "÷"),
    value,
    formatted,
    copyText,
  };
}
