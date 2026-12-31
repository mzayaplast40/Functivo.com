import {
  MATH_CONSTANTS,
  MATH_LIMITS,
  type AngleMode,
  type NumberFormatMode,
} from "@/lib/expansion/mathConfig";

export type MathErrorCode =
  | "emptyExpr"
  | "exprTooLong"
  | "syntaxError"
  | "recursionLimit"
  | "divisionByZero"
  | "domainError"
  | "unknownIdent"
  | "wrongArgCount"
  | "overflowError";

export class MathEvalError extends Error {
  readonly code: MathErrorCode;
  readonly pos: number;
  readonly detail?: string;

  constructor(code: MathErrorCode, pos = 1, detail?: string) {
    super(detail ? `${code}@${pos}:${detail}` : `${code}@${pos}`);
    this.code = code;
    this.pos = pos;
    this.detail = detail;
  }
}

export type TokenType =
  | "num"
  | "ident"
  | "op"
  | "lparen"
  | "rparen"
  | "comma"
  | "bang"
  | "percent"
  | "eof";

export interface Token {
  type: TokenType;
  value: string;
  pos: number; // 1-based char index
}

export type AstNode =
  | { kind: "num"; raw: string; value: number; pos: number }
  | { kind: "ident"; name: string; pos: number }
  | { kind: "unary"; op: "+" | "-"; arg: AstNode; pos: number }
  | { kind: "postfix"; op: "!" | "%"; arg: AstNode; pos: number }
  | { kind: "binary"; op: "+" | "-" | "*" | "/" | "^" | "mod" | "nCr" | "nPr"; left: AstNode; right: AstNode; pos: number }
  | { kind: "call"; name: string; args: AstNode[]; pos: number };

export interface UserFunctionDef {
  param: string;
  expr: string;
}

export interface ScientificEvalOptions {
  angleMode: AngleMode;
  highPrecision: boolean;
  cleanFloat: boolean;
  numberFormat: NumberFormatMode;
  fixedDecimals: number;
  ans?: number;
  variables?: Record<string, number>;
  userFunctions?: Record<string, UserFunctionDef>;
  memoryValue?: number;
  locale?: string;
}

export interface ScientificEvalResult {
  ok: boolean;
  errorCode?: MathErrorCode;
  errorPos?: number;
  errorDetail?: string;
  value: number;
  formattedValue: string;
  highPrecisionString?: string;
  precisionMode: "standard" | "high-decimal" | "double-fallback";
  bigIntExactStr?: string;
  usedRandom: boolean;
  assignedVar?: { name: string; value: number };
  assignedFn?: { name: string; param: string; expr: string };
}

export interface ScientificScenarioInput {
  expression: string;
  plotExprB?: string;
  angleMode: AngleMode;
  highPrecision: boolean;
  cleanFloat: boolean;
  numberFormat: NumberFormatMode;
  fixedDecimals: number;
  plotXMin: number;
  plotXMax: number;
  plotSamples: number;
  integralA: number;
  integralB: number;
  derivativeX: number;
}

export interface PlotSamplePoint {
  x: number;
  y: number;
}

export interface RootPoint {
  x: number;
  fx: number;
}

export interface PlotAnalysisResult {
  pointsA: PlotSamplePoint[];
  pointsB: PlotSamplePoint[];
  rootsA: RootPoint[];
  derivativeVal: number | null;
  integralVal: number | null;
  hasDiscontinuityNote: boolean;
  yMin: number;
  yMax: number;
}

const DIGIT_NORMALIZE: Record<string, string> = {
  "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4",
  "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9",
  "۰": "0", "۱": "1", "۲": "2", "۳": "3", "۴": "4",
  "۵": "5", "۶": "6", "۷": "7", "۸": "8", "۹": "9",
  "०": "0", "१": "1", "२": "2", "३": "3", "४": "4",
  "५": "5", "६": "6", "७": "7", "८": "8", "९": "9",
  "০": "0", "১": "1", "২": "2", "৩": "3", "৪": "4",
  "৫": "5", "৬": "6", "৭": "7", "৮": "8", "৯": "9",
  "٫": ".",
  "−": "-",
  "–": "-",
  "×": "*",
  "÷": "/",
  "√": "sqrt",
};

export function normalizeMathExpression(raw: string): string {
  let out = "";
  for (const ch of raw) {
    out += ch in DIGIT_NORMALIZE ? DIGIT_NORMALIZE[ch] : ch;
  }
  return out;
}

function isDigit(ch: string): boolean {
  return ch >= "0" && ch <= "9";
}

function isIdentStart(ch: string): boolean {
  return (ch >= "a" && ch <= "z") || (ch >= "A" && ch <= "Z") || ch === "_" || ch === "π" || ch === "φ" || ch === "τ";
}

function isIdentChar(ch: string): boolean {
  return isIdentStart(ch) || isDigit(ch);
}

/**
 * Safe tokenizer without eval or catastrophic regex backtracking.
 */
export function tokenizeMath(rawInput: string): Token[] {
  if (rawInput.length > MATH_LIMITS.maxExprLength) {
    throw new MathEvalError("exprTooLong", MATH_LIMITS.maxExprLength + 1);
  }
  const input = normalizeMathExpression(rawInput);
  if (input.length > MATH_LIMITS.maxExprLength * 2) {
    throw new MathEvalError("exprTooLong", MATH_LIMITS.maxExprLength + 1);
  }

  const tokens: Token[] = [];
  let i = 0;

  const pushTok = (tok: Token) => {
    if (tokens.length >= MATH_LIMITS.maxTokens) {
      throw new MathEvalError("exprTooLong", tok.pos);
    }
    tokens.push(tok);
  };

  while (i < input.length) {
    const ch = input[i];
    if (ch === " " || ch === "\t" || ch === "\n" || ch === "\r") {
      i++;
      continue;
    }

    const pos = i + 1;

    // Numeric literal with optional scientific exponent
    if (isDigit(ch) || (ch === "." && i + 1 < input.length && isDigit(input[i + 1]))) {
      const start = i;
      let sawDot = false;
      while (i < input.length) {
        const c = input[i];
        if (isDigit(c)) {
          i++;
        } else if (c === "." && !sawDot) {
          sawDot = true;
          i++;
        } else {
          break;
        }
      }
      // Scientific notation: 1e-5, 2.5E+3 (do not consume 2e as constant e!)
      if (
        i < input.length &&
        (input[i] === "e" || input[i] === "E") &&
        ((i + 1 < input.length && isDigit(input[i + 1])) ||
          (i + 2 < input.length && (input[i + 1] === "+" || input[i + 1] === "-") && isDigit(input[i + 2])))
      ) {
        i++;
        if (input[i] === "+" || input[i] === "-") i++;
        while (i < input.length && isDigit(input[i])) i++;
      }
      pushTok({ type: "num", value: input.slice(start, i), pos });
      continue;
    }

    // Identifiers, constants, or shorthand combinatorics 5C2 / 5P2
    if (isIdentStart(ch)) {
      const start = i;
      // Handle shorthand C2 or P2 right after a number token (e.g. 5C2 -> 5, C, 2)
      const prev = tokens[tokens.length - 1];
      if (
        (ch === "C" || ch === "P") &&
        prev &&
        (prev.type === "num" || prev.type === "rparen" || prev.type === "ident") &&
        i + 1 < input.length &&
        isDigit(input[i + 1])
      ) {
        pushTok({ type: "ident", value: ch, pos });
        i++;
        continue;
      }

      while (i < input.length && isIdentChar(input[i])) i++;
      pushTok({ type: "ident", value: input.slice(start, i), pos });
      continue;
    }

    if (ch === "(") {
      pushTok({ type: "lparen", value: ch, pos });
      i++;
      continue;
    }
    if (ch === ")") {
      pushTok({ type: "rparen", value: ch, pos });
      i++;
      continue;
    }
    if (ch === ",") {
      pushTok({ type: "comma", value: ch, pos });
      i++;
      continue;
    }
    if (ch === "!") {
      pushTok({ type: "bang", value: ch, pos });
      i++;
      continue;
    }
    if (ch === "%") {
      pushTok({ type: "percent", value: ch, pos });
      i++;
      continue;
    }
    if (ch === "+" || ch === "-" || ch === "*" || ch === "/" || ch === "^") {
      pushTok({ type: "op", value: ch, pos });
      i++;
      continue;
    }

    throw new MathEvalError("syntaxError", pos, ch);
  }

  pushTok({ type: "eof", value: "", pos: input.length + 1 });
  return tokens;
}

class Parser {
  private readonly tokens: Token[];
  private idx = 0;
  private depth = 0;
  private nodeCount = 0;

  constructor(tokens: Token[]) {
    this.tokens = tokens;
  }

  private peek(offset = 0): Token {
    return this.tokens[Math.min(this.tokens.length - 1, this.idx + offset)];
  }

  private next(): Token {
    const t = this.peek();
    if (t.type !== "eof") this.idx++;
    return t;
  }

  private trackNode<T extends AstNode>(node: T): T {
    this.nodeCount++;
    if (this.nodeCount > MATH_LIMITS.maxAstNodes) {
      throw new MathEvalError("recursionLimit", node.pos);
    }
    return node;
  }

  parse(): AstNode {
    const t = this.peek();
    if (t.type === "eof") {
      throw new MathEvalError("emptyExpr", 1);
    }
    const expr = this.parseAddSub();
    if (this.peek().type !== "eof") {
      const bad = this.peek();
      throw new MathEvalError("syntaxError", bad.pos, bad.value || ")");
    }
    return expr;
  }

  private canStartImplicitFactor(tok: Token, prevTok: Token): boolean {
    if (tok.type === "lparen" || tok.type === "ident") return true;
    // Allow numeric literal only after ')' (e.g. (2+3)4) to avoid ambiguous merges
    if (tok.type === "num" && prevTok.type === "rparen") return true;
    return false;
  }

  private parseAddSub(): AstNode {
    let left = this.parseMulDiv();
    while (this.peek().type === "op" && (this.peek().value === "+" || this.peek().value === "-")) {
      const opTok = this.next();
      const right = this.parseMulDiv();
      left = this.trackNode({
        kind: "binary",
        op: opTok.value as "+" | "-",
        left,
        right,
        pos: opTok.pos,
      });
    }
    return left;
  }

  private parseMulDiv(): AstNode {
    let left = this.parseUnary();
    while (true) {
      const cur = this.peek();
      if (cur.type === "op" && (cur.value === "*" || cur.value === "/")) {
        const opTok = this.next();
        const right = this.parseUnary();
        left = this.trackNode({
          kind: "binary",
          op: opTok.value as "*" | "/",
          left,
          right,
          pos: opTok.pos,
        });
        continue;
      }
      if (cur.type === "ident" && cur.value.toLowerCase() === "mod") {
        const opTok = this.next();
        const right = this.parseUnary();
        left = this.trackNode({
          kind: "binary",
          op: "mod",
          left,
          right,
          pos: opTok.pos,
        });
        continue;
      }
      if (cur.type === "ident" && (cur.value === "C" || cur.value === "P")) {
        const opTok = this.next();
        const right = this.parseUnary();
        left = this.trackNode({
          kind: "binary",
          op: opTok.value === "C" ? "nCr" : "nPr",
          left,
          right,
          pos: opTok.pos,
        });
        continue;
      }
      // Infix % modulo when followed by an expression starter (e.g. 10 % 3)
      if (cur.type === "percent") {
        const after = this.peek(1);
        const startsExpr =
          after.type === "num" ||
          after.type === "ident" ||
          after.type === "lparen";
        if (startsExpr) {
          const opTok = this.next();
          const right = this.parseUnary();
          left = this.trackNode({
            kind: "binary",
            op: "mod",
            left,
            right,
            pos: opTok.pos,
          });
          continue;
        }
      }
      // Implicit multiplication (e.g. 2pi, 3(4+5), 2sin(x), (a)(b))
      const prev = this.tokens[Math.max(0, this.idx - 1)];
      if (this.canStartImplicitFactor(cur, prev) && cur.value.toLowerCase() !== "mod" && cur.value !== "C" && cur.value !== "P") {
        const right = this.parseUnary();
        left = this.trackNode({
          kind: "binary",
          op: "*",
          left,
          right,
          pos: cur.pos,
        });
        continue;
      }
      break;
    }
    return left;
  }

  private parseUnary(): AstNode {
    const cur = this.peek();
    if (cur.type === "op" && (cur.value === "+" || cur.value === "-")) {
      this.depth++;
      if (this.depth > MATH_LIMITS.maxAstDepth) {
        throw new MathEvalError("recursionLimit", cur.pos);
      }
      const opTok = this.next();
      const arg = this.parseUnary();
      this.depth--;
      return this.trackNode({
        kind: "unary",
        op: opTok.value as "+" | "-",
        arg,
        pos: opTok.pos,
      });
    }
    return this.parsePower();
  }

  private parsePower(): AstNode {
    const base = this.parsePostfix();
    if (this.peek().type === "op" && this.peek().value === "^") {
      const opTok = this.next();
      const exp = this.parseUnary(); // Right-associative: 2^3^2 = 512, 2^-2 = 0.25, while -2^2 = -(2^2) = -4
      return this.trackNode({
        kind: "binary",
        op: "^",
        left: base,
        right: exp,
        pos: opTok.pos,
      });
    }
    return base;
  }

  private parsePostfix(): AstNode {
    let node = this.parsePrimary();
    while (true) {
      const cur = this.peek();
      if (cur.type === "bang") {
        const tok = this.next();
        node = this.trackNode({ kind: "postfix", op: "!", arg: node, pos: tok.pos });
        continue;
      }
      if (cur.type === "percent") {
        const after = this.peek(1);
        const isInfix =
          after.type === "num" ||
          after.type === "ident" ||
          after.type === "lparen";
        if (!isInfix) {
          const tok = this.next();
          node = this.trackNode({ kind: "postfix", op: "%", arg: node, pos: tok.pos });
          continue;
        }
      }
      break;
    }
    return node;
  }

  private parsePrimary(): AstNode {
    const cur = this.peek();
    if (cur.type === "num") {
      this.next();
      const val = Number(cur.value);
      if (!Number.isFinite(val)) {
        throw new MathEvalError("overflowError", cur.pos, cur.value);
      }
      return this.trackNode({ kind: "num", raw: cur.value, value: val, pos: cur.pos });
    }

    if (cur.type === "lparen") {
      this.depth++;
      if (this.depth > MATH_LIMITS.maxAstDepth) {
        throw new MathEvalError("recursionLimit", cur.pos);
      }
      const lp = this.next();
      const inner = this.parseAddSub();
      if (this.peek().type !== "rparen") {
        throw new MathEvalError("syntaxError", this.peek().pos, ")");
      }
      this.next();
      this.depth--;
      return inner;
    }

    if (cur.type === "ident") {
      const tok = this.next();
      if (this.peek().type === "lparen") {
        this.depth++;
        if (this.depth > MATH_LIMITS.maxAstDepth) {
          throw new MathEvalError("recursionLimit", tok.pos);
        }
        this.next(); // consume (
        const args: AstNode[] = [];
        if (this.peek().type !== "rparen") {
          args.push(this.parseAddSub());
          while (this.peek().type === "comma") {
            this.next();
            args.push(this.parseAddSub());
          }
        }
        if (this.peek().type !== "rparen") {
          throw new MathEvalError("syntaxError", this.peek().pos, ")");
        }
        this.next(); // consume )
        this.depth--;
        return this.trackNode({ kind: "call", name: tok.value, args, pos: tok.pos });
      }
      return this.trackNode({ kind: "ident", name: tok.value, pos: tok.pos });
    }

    throw new MathEvalError("syntaxError", cur.pos, cur.value || "?");
  }
}

export function parseMathAst(expr: string): AstNode {
  const tokens = tokenizeMath(expr);
  return new Parser(tokens).parse();
}

// =========================================================================
// High-precision in-house decimal arithmetic (+, -, *, /, integer ^)
// Scale: 10^40 fixed-point decimal using BigInt for ~40 decimal places
// =========================================================================
const HP_SCALE_EXP = 40;
const HP_SCALE = 10n ** BigInt(HP_SCALE_EXP);

function parseDecimalToBigScaled(raw: string): bigint | null {
  const trimmed = raw.trim();
  const m = /^([+-])?(\d*)(?:\.(\d*))?(?:[eE]([+-]?\d+))?$/.exec(trimmed);
  if (!m) return null;
  const sign = m[1] === "-" ? -1n : 1n;
  const intPart = m[2] || "0";
  const fracPart = m[3] || "";
  if (!m[2] && !m[3]) return null;
  const expShift = m[4] ? Number(m[4]) : 0;
  if (!Number.isFinite(expShift) || Math.abs(expShift) > 120) return null;

  const digitsStr = (intPart + fracPart).replace(/^0+/, "") || "0";
  const digits = BigInt(digitsStr);
  const totalPow = HP_SCALE_EXP + expShift - fracPart.length;
  if (totalPow >= 0) {
    if (totalPow > 200) return null;
    return sign * digits * (10n ** BigInt(totalPow));
  }
  const divPow = -totalPow;
  if (divPow > 200) return 0n;
  const div = 10n ** BigInt(divPow);
  return (sign * digits) / div;
}

function formatBigScaled(val: bigint, maxDigits = 34): string {
  if (val === 0n) return "0";
  const neg = val < 0n;
  const abs = neg ? -val : val;
  const intPart = abs / HP_SCALE;
  const fracScaled = abs % HP_SCALE;
  let fracStr = fracScaled.toString().padStart(HP_SCALE_EXP, "0").slice(0, maxDigits);
  fracStr = fracStr.replace(/0+$/, "");
  const out = fracStr.length > 0 ? `${intPart.toString()}.${fracStr}` : intPart.toString();
  return neg ? `-${out}` : out;
}

function evalHighPrecisionAst(
  node: AstNode,
  vars: Record<string, string>,
  posGuard: { steps: number }
): bigint | null {
  posGuard.steps++;
  if (posGuard.steps > MATH_LIMITS.maxEvalSteps) return null;

  switch (node.kind) {
    case "num":
      return parseDecimalToBigScaled(node.raw);
    case "ident": {
      const k = node.name.toLowerCase();
      if (k in vars) return parseDecimalToBigScaled(vars[k]);
      const mc = MATH_CONSTANTS[k];
      if (mc) return parseDecimalToBigScaled(mc.decimalStr);
      return null;
    }
    case "unary": {
      const v = evalHighPrecisionAst(node.arg, vars, posGuard);
      if (v === null) return null;
      return node.op === "-" ? -v : v;
    }
    case "postfix": {
      if (node.op === "%") {
        const v = evalHighPrecisionAst(node.arg, vars, posGuard);
        if (v === null) return null;
        return v / 100n;
      }
      return null;
    }
    case "binary": {
      const l = evalHighPrecisionAst(node.left, vars, posGuard);
      const r = evalHighPrecisionAst(node.right, vars, posGuard);
      if (l === null || r === null) return null;
      if (node.op === "+") return l + r;
      if (node.op === "-") return l - r;
      if (node.op === "*") return (l * r) / HP_SCALE;
      if (node.op === "/") {
        if (r === 0n) throw new MathEvalError("divisionByZero", node.pos);
        // Half-up division
        return (l * HP_SCALE) / r;
      }
      if (node.op === "^") {
        // Support integer powers only in decimal mode
        if (r % HP_SCALE !== 0n) return null;
        const expInt = Number(r / HP_SCALE);
        if (!Number.isInteger(expInt) || Math.abs(expInt) > 60) return null;
        if (expInt === 0) return HP_SCALE;
        let result = HP_SCALE;
        const absExp = Math.abs(expInt);
        let base = l;
        let e = absExp;
        while (e > 0) {
          if (e % 2 === 1) result = (result * base) / HP_SCALE;
          e = Math.floor(e / 2);
          if (e > 0) base = (base * base) / HP_SCALE;
        }
        if (expInt < 0) {
          if (result === 0n) throw new MathEvalError("divisionByZero", node.pos);
          return (HP_SCALE * HP_SCALE) / result;
        }
        return result;
      }
      return null;
    }
    case "call":
      return null;
  }
}

// =========================================================================
// Mathematical helpers (Gamma, exact factorial, exact trig snap, gcd/lcm)
// =========================================================================
function snapTrigValue(v: number): number {
  if (!Number.isFinite(v)) return v;
  const nearHalf = Math.round(v * 2) / 2;
  if (Math.abs(v - nearHalf) < MATH_LIMITS.trigSnapEpsilon) {
    return nearHalf === 0 ? 0 : nearHalf;
  }
  return v;
}

function toRadians(val: number, mode: AngleMode): number {
  if (mode === "rad") return val;
  if (mode === "deg") {
    // Reduce mod 360 cleanly before multiplying by PI/180
    const mod = ((val % 360) + 360) % 360;
    return (mod * Math.PI) / 180;
  }
  const mod = ((val % 400) + 400) % 400;
  return (mod * Math.PI) / 200;
}

function fromRadians(rad: number, mode: AngleMode): number {
  if (mode === "rad") return rad;
  if (mode === "deg") return snapTrigValue((rad * 180) / Math.PI);
  return snapTrigValue((rad * 200) / Math.PI);
}

/** Lanczos approximation of Gamma(z) for non-integer factorials (x! = Gamma(x + 1)) */
const LANCZOS_G = 7;
const LANCZOS_P = [
  0.99999999999980993,
  676.5203681218851,
  -1259.1392167224028,
  771.32342877765313,
  -176.61502916214059,
  12.507343278686905,
  -0.13857109526572012,
  9.9843695780195716e-6,
  1.5056327351493116e-7,
];

export function gammaFn(z: number): number {
  if (z < 0.5) {
    const s = Math.sin(Math.PI * z);
    if (Math.abs(s) < 1e-15) return NaN;
    return Math.PI / (s * gammaFn(1 - z));
  }
  const zz = z - 1;
  let x = LANCZOS_P[0];
  for (let i = 1; i < LANCZOS_P.length; i++) {
    x += LANCZOS_P[i] / (zz + i);
  }
  const t = zz + LANCZOS_G + 0.5;
  return Math.sqrt(2 * Math.PI) * Math.pow(t, zz + 0.5) * Math.exp(-t) * x;
}

export function factorialExactBigInt(n: number): bigint {
  let acc = 1n;
  for (let i = 2n; i <= BigInt(n); i++) {
    acc *= i;
  }
  return acc;
}

function evalFactorial(n: number, pos: number): { val: number; bigIntStr?: string } {
  if (!Number.isFinite(n)) throw new MathEvalError("domainError", pos);
  if (Number.isInteger(n)) {
    if (n < 0) throw new MathEvalError("domainError", pos);
    if (n > MATH_LIMITS.maxFactorialInt) throw new MathEvalError("overflowError", pos);
    const big = factorialExactBigInt(n);
    const numVal = Number(big);
    return { val: numVal, bigIntStr: big.toString() };
  }
  if (n < -1 || n > MATH_LIMITS.maxGammaArg) throw new MathEvalError("domainError", pos);
  const g = gammaFn(n + 1);
  if (!Number.isFinite(g)) throw new MathEvalError("domainError", pos);
  return { val: g };
}

function gcdTwo(a: number, b: number): number {
  let x = Math.abs(Math.trunc(a));
  let y = Math.abs(Math.trunc(b));
  let guard = 0;
  while (y !== 0 && guard < 1000) {
    const t = y;
    y = x % y;
    x = t;
    guard++;
  }
  return x;
}

function lcmTwo(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return Math.abs((Math.trunc(a) / gcdTwo(a, b)) * Math.trunc(b));
}

function nCrVal(n: number, r: number, pos: number): number {
  if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0 || r > n) {
    throw new MathEvalError("domainError", pos);
  }
  if (n > 1000) throw new MathEvalError("overflowError", pos);
  const k = Math.min(r, n - r);
  let res = 1;
  for (let i = 1; i <= k; i++) {
    res = (res * (n - k + i)) / i;
  }
  if (!Number.isFinite(res)) throw new MathEvalError("overflowError", pos);
  return Math.round(res);
}

function nPrVal(n: number, r: number, pos: number): number {
  if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0 || r > n) {
    throw new MathEvalError("domainError", pos);
  }
  if (n > 170) throw new MathEvalError("overflowError", pos);
  let res = 1;
  for (let i = 0; i < r; i++) {
    res *= n - i;
  }
  if (!Number.isFinite(res)) throw new MathEvalError("overflowError", pos);
  return Math.round(res);
}

interface EvalRuntime {
  options: ScientificEvalOptions;
  vars: Record<string, number>;
  steps: number;
  fnDepth: number;
  usedRandom: boolean;
  lastBigIntStr?: string;
}

function evalAstNode(node: AstNode, rt: EvalRuntime): number {
  rt.steps++;
  if (rt.steps > MATH_LIMITS.maxEvalSteps) {
    throw new MathEvalError("recursionLimit", node.pos);
  }

  switch (node.kind) {
    case "num":
      return node.value;

    case "ident": {
      const k = node.name.toLowerCase();
      if (k === "ans") return rt.options.ans ?? 0;
      if (k in rt.vars) return rt.vars[k];
      if (k in MATH_CONSTANTS) return MATH_CONSTANTS[k].value;
      throw new MathEvalError("unknownIdent", node.pos, node.name);
    }

    case "unary": {
      const v = evalAstNode(node.arg, rt);
      return node.op === "-" ? -v : v;
    }

    case "postfix": {
      const v = evalAstNode(node.arg, rt);
      if (node.op === "%") return v / 100;
      const fac = evalFactorial(v, node.pos);
      if (fac.bigIntStr) rt.lastBigIntStr = fac.bigIntStr;
      return fac.val;
    }

    case "binary": {
      const l = evalAstNode(node.left, rt);
      const r = evalAstNode(node.right, rt);
      let out: number;
      switch (node.op) {
        case "+":
          out = l + r;
          break;
        case "-":
          out = l - r;
          break;
        case "*":
          out = l * r;
          break;
        case "/":
          if (r === 0) throw new MathEvalError("divisionByZero", node.pos);
          out = l / r;
          break;
        case "mod":
          if (r === 0) throw new MathEvalError("divisionByZero", node.pos);
          out = ((l % r) + r) % r;
          break;
        case "nCr":
          out = nCrVal(l, r, node.pos);
          break;
        case "nPr":
          out = nPrVal(l, r, node.pos);
          break;
        case "^":
          if (l < 0 && !Number.isInteger(r)) {
            throw new MathEvalError("domainError", node.pos);
          }
          if (l === 0 && r < 0) {
            throw new MathEvalError("divisionByZero", node.pos);
          }
          out = Math.pow(l, r);
          break;
      }
      if (!Number.isFinite(out)) throw new MathEvalError("overflowError", node.pos);
      return out;
    }

    case "call": {
      const fnName = node.name.toLowerCase();
      const args = node.args.map((a) => evalAstNode(a, rt));
      const pos = node.pos;
      const am = rt.options.angleMode;

      // User-defined function f(x)
      const userFns = rt.options.userFunctions ?? {};
      if (fnName in userFns) {
        if (args.length !== 1) throw new MathEvalError("wrongArgCount", pos, node.name);
        if (rt.fnDepth >= MATH_LIMITS.maxUserFnDepth) {
          throw new MathEvalError("recursionLimit", pos, node.name);
        }
        const def = userFns[fnName];
        const fnAst = parseMathAst(def.expr);
        const childRt: EvalRuntime = {
          ...rt,
          vars: { ...rt.vars, [def.param.toLowerCase()]: args[0] },
          fnDepth: rt.fnDepth + 1,
        };
        return evalAstNode(fnAst, childRt);
      }

      const need = (count: number) => {
        if (args.length !== count) throw new MathEvalError("wrongArgCount", pos, node.name);
      };
      const needAtLeast = (count: number) => {
        if (args.length < count) throw new MathEvalError("wrongArgCount", pos, node.name);
      };

      let res: number;
      switch (fnName) {
        case "sin":
          need(1);
          res = snapTrigValue(Math.sin(toRadians(args[0], am)));
          break;
        case "cos":
          need(1);
          res = snapTrigValue(Math.cos(toRadians(args[0], am)));
          break;
        case "tan": {
          need(1);
          const rad = toRadians(args[0], am);
          const c = snapTrigValue(Math.cos(rad));
          if (Math.abs(c) < 1e-12) throw new MathEvalError("domainError", pos, "tan");
          res = snapTrigValue(Math.tan(rad));
          break;
        }
        case "asin":
          need(1);
          if (args[0] < -1 || args[0] > 1) throw new MathEvalError("domainError", pos, "asin");
          res = fromRadians(Math.asin(args[0]), am);
          break;
        case "acos":
          need(1);
          if (args[0] < -1 || args[0] > 1) throw new MathEvalError("domainError", pos, "acos");
          res = fromRadians(Math.acos(args[0]), am);
          break;
        case "atan":
          need(1);
          res = fromRadians(Math.atan(args[0]), am);
          break;
        case "atan2":
          need(2);
          res = fromRadians(Math.atan2(args[0], args[1]), am);
          break;
        case "sinh":
          need(1);
          res = Math.sinh(args[0]);
          break;
        case "cosh":
          need(1);
          res = Math.cosh(args[0]);
          break;
        case "tanh":
          need(1);
          res = Math.tanh(args[0]);
          break;
        case "asinh":
          need(1);
          res = Math.asinh(args[0]);
          break;
        case "acosh":
          need(1);
          if (args[0] < 1) throw new MathEvalError("domainError", pos, "acosh");
          res = Math.acosh(args[0]);
          break;
        case "atanh":
          need(1);
          if (args[0] <= -1 || args[0] >= 1) throw new MathEvalError("domainError", pos, "atanh");
          res = Math.atanh(args[0]);
          break;
        case "sqrt":
          need(1);
          if (args[0] < 0) throw new MathEvalError("domainError", pos, "sqrt");
          res = Math.sqrt(args[0]);
          break;
        case "cbrt":
          need(1);
          res = Math.cbrt(args[0]);
          break;
        case "nthroot": {
          need(2);
          const [x, n] = args;
          if (n === 0) throw new MathEvalError("divisionByZero", pos);
          if (x < 0 && (!Number.isInteger(n) || Math.abs(n % 2) === 0)) {
            throw new MathEvalError("domainError", pos, "nthroot");
          }
          res = x < 0 ? -Math.pow(-x, 1 / n) : Math.pow(x, 1 / n);
          break;
        }
        case "ln":
          need(1);
          if (args[0] <= 0) throw new MathEvalError("domainError", pos, "ln");
          res = Math.log(args[0]);
          break;
        case "log":
        case "log10":
          need(1);
          if (args[0] <= 0) throw new MathEvalError("domainError", pos, "log");
          res = Math.log10(args[0]);
          break;
        case "log2":
          need(1);
          if (args[0] <= 0) throw new MathEvalError("domainError", pos, "log2");
          res = Math.log2(args[0]);
          break;
        case "logb": {
          need(2);
          const [x, b] = args;
          if (x <= 0 || b <= 0 || b === 1) throw new MathEvalError("domainError", pos, "logb");
          res = Math.log(x) / Math.log(b);
          break;
        }
        case "exp":
          need(1);
          res = Math.exp(args[0]);
          break;
        case "abs":
          need(1);
          res = Math.abs(args[0]);
          break;
        case "floor":
          need(1);
          res = Math.floor(args[0]);
          break;
        case "ceil":
          need(1);
          res = Math.ceil(args[0]);
          break;
        case "round":
          need(1);
          res = Math.round(args[0]);
          break;
        case "trunc":
          need(1);
          res = Math.trunc(args[0]);
          break;
        case "sign":
          need(1);
          res = Math.sign(args[0]);
          break;
        case "mod":
          need(2);
          if (args[1] === 0) throw new MathEvalError("divisionByZero", pos);
          res = ((args[0] % args[1]) + args[1]) % args[1];
          break;
        case "min":
          needAtLeast(1);
          res = Math.min(...args);
          break;
        case "max":
          needAtLeast(1);
          res = Math.max(...args);
          break;
        case "sum":
          needAtLeast(1);
          res = args.reduce((a, b) => a + b, 0);
          break;
        case "avg":
          needAtLeast(1);
          res = args.reduce((a, b) => a + b, 0) / args.length;
          break;
        case "gcd":
          needAtLeast(2);
          res = args.reduce((a, b) => gcdTwo(a, b));
          break;
        case "lcm":
          needAtLeast(2);
          res = args.reduce((a, b) => lcmTwo(a, b));
          break;
        case "ncr":
          need(2);
          res = nCrVal(args[0], args[1], pos);
          break;
        case "npr":
          need(2);
          res = nPrVal(args[0], args[1], pos);
          break;
        case "factorial": {
          need(1);
          const f = evalFactorial(args[0], pos);
          if (f.bigIntStr) rt.lastBigIntStr = f.bigIntStr;
          res = f.val;
          break;
        }
        case "random":
          rt.usedRandom = true;
          if (args.length === 0) res = Math.random();
          else if (args.length === 1) res = Math.random() * args[0];
          else if (args.length === 2) res = args[0] + Math.random() * (args[1] - args[0]);
          else throw new MathEvalError("wrongArgCount", pos, "random");
          break;
        default:
          throw new MathEvalError("unknownIdent", pos, node.name);
      }

      if (!Number.isFinite(res)) {
        throw new MathEvalError("overflowError", pos, node.name);
      }
      return res;
    }
  }
}

/**
 * Floating-point-safe cleaning (removes binary tails like 0.1 + 0.2 = 0.30000000000000004 -> 0.3).
 */
export function cleanFloatNumber(val: number): number {
  if (!Number.isFinite(val) || val === 0) return 0;
  const rounded12 = Number(val.toPrecision(12));
  if (Math.abs(val - rounded12) <= Math.abs(val) * 1e-11) {
    return rounded12 === 0 ? 0 : rounded12;
  }
  return val;
}

export function formatScientificOutput(
  value: number,
  options: Pick<ScientificEvalOptions, "cleanFloat" | "numberFormat" | "fixedDecimals" | "locale">
): string {
  if (!Number.isFinite(value)) return "—";
  const cleaned = options.cleanFloat ? cleanFloatNumber(value) : value;
  const loc = options.locale ?? "en";

  if (options.numberFormat === "fixed") {
    const d = Math.max(0, Math.min(12, Math.round(options.fixedDecimals)));
    return new Intl.NumberFormat(loc, {
      minimumFractionDigits: d,
      maximumFractionDigits: d,
    }).format(cleaned);
  }

  if (options.numberFormat === "scientific") {
    return cleaned === 0 ? "0" : cleaned.toExponential(6).replace(/\.?0+e/, "e");
  }

  if (options.numberFormat === "engineering") {
    if (cleaned === 0) return "0";
    const sign = cleaned < 0 ? "-" : "";
    const abs = Math.abs(cleaned);
    const exp = Math.floor(Math.log10(abs));
    const engExp = Math.floor(exp / 3) * 3;
    const mantissa = cleanFloatNumber(abs / Math.pow(10, engExp));
    return `${sign}${mantissa}e${engExp >= 0 ? "+" : ""}${engExp}`;
  }

  // Standard mode
  const abs = Math.abs(cleaned);
  if (abs >= 1e12 || (abs > 0 && abs < 1e-7)) {
    return cleaned.toExponential(8).replace(/\.?0+e/, "e");
  }
  return new Intl.NumberFormat(loc, {
    maximumFractionDigits: 12,
    maximumSignificantDigits: 12,
  }).format(cleaned);
}

/**
 * Main pure expression evaluator. Supports assignments (x = 5, f(x) = x^2 + 1).
 */
export function evaluateScientificExpression(
  rawExpression: string,
  options: ScientificEvalOptions
): ScientificEvalResult {
  const trimmed = rawExpression.trim();
  if (!trimmed) {
    return {
      ok: false,
      errorCode: "emptyExpr",
      errorPos: 1,
      value: 0,
      formattedValue: "—",
      precisionMode: "standard",
      usedRandom: false,
    };
  }

  try {
    // Check function definition: f(x) = expr
    const fnMatch = /^([a-zA-Z_][a-zA-Z0-9_]*)\(([a-zA-Z_][a-zA-Z0-9_]*)\)\s*=\s*(.+)$/.exec(trimmed);
    if (fnMatch) {
      const fnName = fnMatch[1].toLowerCase();
      const param = fnMatch[2];
      const bodyExpr = fnMatch[3];
      if (fnName in MATH_CONSTANTS) {
        throw new MathEvalError("syntaxError", 1, fnName);
      }
      // Validate body AST
      parseMathAst(bodyExpr);
      return {
        ok: true,
        value: 0,
        formattedValue: `${fnMatch[1]}(${param}) = ${bodyExpr}`,
        precisionMode: "standard",
        usedRandom: false,
        assignedFn: { name: fnName, param, expr: bodyExpr },
      };
    }

    // Check variable assignment: x = expr
    let targetExpr = trimmed;
    let varAssignName: string | null = null;
    const varMatch = /^([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*(.+)$/.exec(trimmed);
    if (varMatch) {
      const name = varMatch[1].toLowerCase();
      if (name === "ans" || name in MATH_CONSTANTS) {
        throw new MathEvalError("syntaxError", 1, varMatch[1]);
      }
      varAssignName = name;
      targetExpr = varMatch[2];
    }

    const ast = parseMathAst(targetExpr);
    const varsLower: Record<string, number> = {};
    if (options.variables) {
      for (const [k, v] of Object.entries(options.variables)) {
        varsLower[k.toLowerCase()] = v;
      }
    }

    const rt: EvalRuntime = {
      options,
      vars: varsLower,
      steps: 0,
      fnDepth: 0,
      usedRandom: false,
    };
    const rawVal = evalAstNode(ast, rt);
    const cleanVal = options.cleanFloat ? cleanFloatNumber(rawVal) : rawVal;

    let hpStr: string | undefined;
    let precisionMode: ScientificEvalResult["precisionMode"] = "standard";

    if (options.highPrecision) {
      const varsDec: Record<string, string> = {};
      for (const [k, v] of Object.entries(varsLower)) {
        varsDec[k] = String(v);
      }
      if (options.ans !== undefined) varsDec["ans"] = String(options.ans);
      const hpBig = evalHighPrecisionAst(ast, varsDec, { steps: 0 });
      if (hpBig !== null) {
        hpStr = formatBigScaled(hpBig, 34);
        precisionMode = "high-decimal";
      } else {
        precisionMode = "double-fallback";
      }
    }

    const formattedValue =
      hpStr !== undefined && options.numberFormat === "standard"
        ? hpStr
        : formatScientificOutput(cleanVal, options);

    return {
      ok: true,
      value: cleanVal,
      formattedValue,
      highPrecisionString: hpStr,
      precisionMode,
      bigIntExactStr: rt.lastBigIntStr,
      usedRandom: rt.usedRandom,
      assignedVar: varAssignName ? { name: varAssignName, value: cleanVal } : undefined,
    };
  } catch (err) {
    if (err instanceof MathEvalError) {
      return {
        ok: false,
        errorCode: err.code,
        errorPos: err.pos,
        errorDetail: err.detail,
        value: 0,
        formattedValue: "—",
        precisionMode: "standard",
        usedRandom: false,
      };
    }
    return {
      ok: false,
      errorCode: "syntaxError",
      errorPos: 1,
      value: 0,
      formattedValue: "—",
      precisionMode: "standard",
      usedRandom: false,
    };
  }
}

/**
 * Plot 1 or 2 functions of x, find roots via bracketed bisection,
 * and calculate numerical derivative (central diff) & integral (Simpson's rule).
 */
export function analyzePlottedFunctions(
  exprA: string,
  exprB: string | undefined,
  opts: ScientificEvalOptions,
  xMin: number,
  xMax: number,
  samplesInput: number,
  derivativeX: number,
  integralA: number,
  integralB: number
): PlotAnalysisResult {
  const nSamples = Math.max(20, Math.min(MATH_LIMITS.maxPlotSamples, Math.round(samplesInput)));
  const lo = Math.min(xMin, xMax);
  const hi = Math.max(xMin, xMax) === lo ? lo + 10 : Math.max(xMin, xMax);

  const evalAt = (expr: string, xVal: number): number | null => {
    const r = evaluateScientificExpression(expr, {
      ...opts,
      highPrecision: false,
      variables: { ...(opts.variables ?? {}), x: xVal },
    });
    return r.ok && Number.isFinite(r.value) ? r.value : null;
  };

  const sampleSeries = (expr: string): { points: PlotSamplePoint[]; hadBreak: boolean } => {
    if (!expr.trim()) return { points: [], hadBreak: false };
    const raw: { x: number; y: number | null }[] = [];
    for (let i = 0; i <= nSamples; i++) {
      const x = lo + ((hi - lo) / nSamples) * i;
      raw.push({ x, y: evalAt(expr, x) });
    }
    const finiteY = raw.map((r) => r.y).filter((y): y is number => y !== null);
    if (finiteY.length === 0) return { points: [], hadBreak: false };

    // Robust median-scale clipping to catch vertical asymptotes (e.g. tan(x), 1/x)
    const sortedAbs = finiteY.map((y) => Math.abs(y)).sort((a, b) => a - b);
    const p90 = sortedAbs[Math.floor(sortedAbs.length * 0.9)] ?? 10;
    const cap = Math.max(50, p90 * 12);

    let hadBreak = false;
    const points: PlotSamplePoint[] = [];
    for (let i = 0; i < raw.length; i++) {
      const cur = raw[i];
      if (cur.y === null || Math.abs(cur.y) > cap) {
        hadBreak = true;
        points.push({ x: cur.x, y: NaN });
        continue;
      }
      // Check huge opposite-sign jump indicating asymptote crossing
      if (i > 0) {
        const prev = raw[i - 1];
        if (
          prev.y !== null &&
          Math.abs(prev.y) <= cap &&
          Math.sign(prev.y) !== Math.sign(cur.y) &&
          Math.abs(cur.y - prev.y) > cap * 0.45
        ) {
          hadBreak = true;
          points.push({ x: cur.x, y: NaN });
          continue;
        }
      }
      points.push({ x: cur.x, y: cur.y });
    }
    return { points, hadBreak };
  };

  const sA = sampleSeries(exprA);
  const sB = exprB ? sampleSeries(exprB) : { points: [], hadBreak: false };

  // Bracketed bisection root finder on exprA (excluding asymptote jumps)
  const rootsA: RootPoint[] = [];
  for (let i = 1; i < sA.points.length && rootsA.length < 8; i++) {
    const p0 = sA.points[i - 1];
    const p1 = sA.points[i];
    if (!Number.isFinite(p0.y) || !Number.isFinite(p1.y)) continue;
    if (Math.abs(p0.y) < 1e-9) {
      rootsA.push({ x: p0.x, fx: p0.y });
      continue;
    }
    if (p0.y * p1.y < 0) {
      let a = p0.x;
      let b = p1.x;
      let fa = p0.y;
      for (let it = 0; it < 48; it++) {
        const mid = (a + b) / 2;
        const fm = evalAt(exprA, mid);
        if (fm === null) break;
        if (Math.abs(fm) < 1e-10) {
          a = b = mid;
          break;
        }
        if (fa * fm <= 0) {
          b = mid;
        } else {
          a = mid;
          fa = fm;
        }
      }
      const rx = (a + b) / 2;
      const rfx = evalAt(exprA, rx);
      if (rfx !== null && Math.abs(rfx) < 1e-3) {
        if (!rootsA.some((r) => Math.abs(r.x - rx) < 1e-4)) {
          rootsA.push({ x: cleanFloatNumber(rx), fx: cleanFloatNumber(rfx) });
        }
      }
    }
  }

  // Central difference derivative at derivativeX
  let derivativeVal: number | null = null;
  const h = 1e-5 * Math.max(1, Math.abs(derivativeX));
  const fPlus = evalAt(exprA, derivativeX + h);
  const fMinus = evalAt(exprA, derivativeX - h);
  if (fPlus !== null && fMinus !== null) {
    derivativeVal = cleanFloatNumber((fPlus - fMinus) / (2 * h));
  }

  // Composite Simpson's rule integral over [integralA, integralB] (n = 400 subintervals)
  let integralVal: number | null = null;
  if (Number.isFinite(integralA) && Number.isFinite(integralB)) {
    const N = 400;
    const step = (integralB - integralA) / N;
    if (Math.abs(step) > 0) {
      let sum = 0;
      let valid = true;
      for (let i = 0; i <= N; i++) {
        const x = integralA + step * i;
        const fx = evalAt(exprA, x);
        if (fx === null) {
          valid = false;
          break;
        }
        const w = i === 0 || i === N ? 1 : i % 2 === 1 ? 4 : 2;
        sum += w * fx;
      }
      if (valid) {
        integralVal = cleanFloatNumber((step / 3) * sum);
      }
    } else {
      integralVal = 0;
    }
  }

  const allFiniteY = [...sA.points, ...sB.points].map((p) => p.y).filter(Number.isFinite);
  const yMin = allFiniteY.length > 0 ? Math.min(...allFiniteY) : -10;
  const yMax = allFiniteY.length > 0 ? Math.max(...allFiniteY) : 10;

  return {
    pointsA: sA.points,
    pointsB: sB.points,
    rootsA,
    derivativeVal,
    integralVal,
    hasDiscontinuityNote: sA.hadBreak || sB.hadBreak,
    yMin,
    yMax,
  };
}

export function createDefaultScientificScenarioA(): ScientificScenarioInput {
  return {
    expression: "sin(x) + 0.5 * cos(2 * x)",
    plotExprB: "x / 6",
    angleMode: "rad",
    highPrecision: false,
    cleanFloat: true,
    numberFormat: "standard",
    fixedDecimals: 4,
    plotXMin: -6.2832,
    plotXMax: 6.2832,
    plotSamples: 240,
    integralA: 0,
    integralB: 3.14159,
    derivativeX: 1,
  };
}

export function createDefaultScientificScenarioB(): ScientificScenarioInput {
  return {
    ...createDefaultScientificScenarioA(),
    expression: "sin(30)",
    plotExprB: "",
    angleMode: "deg",
    plotXMin: -180,
    plotXMax: 180,
    integralA: 0,
    integralB: 90,
    derivativeX: 45,
  };
}
