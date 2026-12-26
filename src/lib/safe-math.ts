export type AngleMode = "deg" | "rad";

interface Token {
  type: "num" | "ident" | "op" | "lparen" | "rparen";
  value: string;
}

const ARABIC_INDIC = "٠١٢٣٤٥٦٧٨٩";

function normalizeExpression(raw: string): string {
  let out = "";
  for (const ch of raw) {
    const idx = ARABIC_INDIC.indexOf(ch);
    if (idx !== -1) {
      out += String(idx);
    } else if (ch === "×") {
      out += "*";
    } else if (ch === "÷") {
      out += "/";
    } else if (ch === "−" || ch === "–") {
      out += "-";
    } else if (ch === "π") {
      out += "pi";
    } else if (ch === "√") {
      out += "sqrt";
    } else if (ch === "٫") {
      out += ".";
    } else if (ch === "،") {
      // ignore thousands separator
    } else {
      out += ch;
    }
  }
  return out.trim();
}

function tokenize(expr: string): Token[] | null {
  const tokens: Token[] = [];
  let i = 0;

  while (i < expr.length) {
    const ch = expr[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      let numStr = "";
      let dotCount = 0;
      while (i < expr.length && /[0-9.]/.test(expr[i])) {
        if (expr[i] === ".") dotCount++;
        if (dotCount > 1) return null;
        numStr += expr[i++];
      }
      if (numStr === ".") return null;
      tokens.push({ type: "num", value: numStr });
      continue;
    }
    if (/[a-zA-Z]/.test(ch)) {
      let id = "";
      while (i < expr.length && /[a-zA-Z]/.test(expr[i])) {
        id += expr[i++].toLowerCase();
      }
      tokens.push({ type: "ident", value: id });
      continue;
    }
    if (ch === "(") {
      tokens.push({ type: "lparen", value: ch });
      i++;
      continue;
    }
    if (ch === ")") {
      tokens.push({ type: "rparen", value: ch });
      i++;
      continue;
    }
    if ("+-*/^%".includes(ch)) {
      tokens.push({ type: "op", value: ch });
      i++;
      continue;
    }
    return null;
  }

  // Insert implicit multiplication (e.g. 2pi, 2(3+4), )2, )()
  const expanded: Token[] = [];
  for (let k = 0; k < tokens.length; k++) {
    const cur = tokens[k];
    const prev = expanded[expanded.length - 1];
    if (prev) {
      const prevEndsVal =
        prev.type === "num" ||
        prev.type === "rparen" ||
        (prev.type === "ident" && (prev.value === "pi" || prev.value === "e"));
      const curStartsVal =
        cur.type === "lparen" || cur.type === "ident" || (cur.type === "num" && prev.type === "rparen");
      if (prevEndsVal && curStartsVal) {
        expanded.push({ type: "op", value: "*" });
      }
    }
    expanded.push(cur);
  }

  return expanded;
}

/**
 * Safely evaluates basic & scientific arithmetic expressions without eval() or new Function().
 */
export function evaluateSafeMath(rawInput: string, angleMode: AngleMode = "deg"): number | null {
  const normalized = normalizeExpression(rawInput);
  if (!normalized) return null;

  const tokens = tokenize(normalized);
  if (!tokens || tokens.length === 0) return null;

  let pos = 0;
  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  const toRad = (v: number) => (angleMode === "deg" ? (v * Math.PI) / 180 : v);

  function parseAddSub(): number {
    let left = parseMulDiv();
    while (peek()?.type === "op" && (peek()?.value === "+" || peek()?.value === "-")) {
      const op = consume().value;
      const right = parseMulDiv();
      left = op === "+" ? left + right : left - right;
    }
    return left;
  }

  function parseMulDiv(): number {
    let left = parsePower();
    while (peek()?.type === "op" && (peek()?.value === "*" || peek()?.value === "/")) {
      const op = consume().value;
      const right = parsePower();
      if (op === "/") {
        if (right === 0) return NaN;
        left = left / right;
      } else {
        left = left * right;
      }
    }
    return left;
  }

  function parsePower(): number {
    const base = parseUnary();
    if (peek()?.type === "op" && peek()?.value === "^") {
      consume();
      const exponent = parsePower(); // right-associative
      return Math.pow(base, exponent);
    }
    return base;
  }

  function parseUnary(): number {
    if (peek()?.type === "op" && (peek()?.value === "+" || peek()?.value === "-")) {
      const op = consume().value;
      const val = parseUnary();
      return op === "-" ? -val : val;
    }
    return parsePostfix();
  }

  function parsePostfix(): number {
    let val = parsePrimary();
    while (peek()?.type === "op" && peek()?.value === "%") {
      consume();
      val = val / 100;
    }
    return val;
  }

  function parsePrimary(): number {
    const tok = peek();
    if (!tok) return NaN;

    if (tok.type === "num") {
      consume();
      return Number(tok.value);
    }

    if (tok.type === "lparen") {
      consume();
      const val = parseAddSub();
      if (peek()?.type !== "rparen") return NaN;
      consume();
      return val;
    }

    if (tok.type === "ident") {
      consume();
      if (tok.value === "pi") return Math.PI;
      if (tok.value === "e") return Math.E;

      let arg: number;
      if (peek()?.type === "lparen") {
        consume();
        arg = parseAddSub();
        if (peek()?.type !== "rparen") return NaN;
        consume();
      } else {
        arg = parseUnary();
      }

      switch (tok.value) {
        case "sin":
          return Math.sin(toRad(arg));
        case "cos":
          return Math.cos(toRad(arg));
        case "tan":
          return Math.tan(toRad(arg));
        case "sqrt":
          return arg < 0 ? NaN : Math.sqrt(arg);
        case "log":
          return arg <= 0 ? NaN : Math.log10(arg);
        case "ln":
          return arg <= 0 ? NaN : Math.log(arg);
        case "abs":
          return Math.abs(arg);
        default:
          return NaN;
      }
    }

    return NaN;
  }

  const result = parseAddSub();
  if (pos !== tokens.length || !Number.isFinite(result)) {
    return null;
  }

  // Strip tiny floating-point noise like 1e-16 from sin(180°)
  const cleaned = Math.abs(result) < 1e-12 ? 0 : Number(result.toPrecision(12));
  return Number.isFinite(cleaned) ? cleaned : null;
}

export function formatQuickResult(value: number): string {
  if (Math.abs(value) >= 1e12 || (Math.abs(value) > 0 && Math.abs(value) < 1e-7)) {
    return value.toExponential(6).replace(/\.?0+e/, "e");
  }
  return value.toLocaleString("en-US", {
    maximumFractionDigits: 10,
    useGrouping: true,
  });
}
