export type AngleMode = 'RAD' | 'DEG' | 'GRAD';

export type DisplayFormatMode = 'Norm' | 'Fix2' | 'Fix4' | 'Sci3';

export interface CasioVars {
  A?: number;
  B?: number;
  C?: number;
  D?: number;
  E?: number;
  F?: number;
  X?: number;
  Y?: number;
  M?: number;
  PreAns?: number;
}

export type CasioEvalResult =
  | {
      ok: true;
      value: number;
      decimal: string;
      fraction: string | null;
      extraDisplay?: string;
      sideVars?: Partial<CasioVars>;
    }
  | {
      ok: false;
      error: 'Syntax ERROR' | 'Math ERROR';
    };

type FnName =
  | 'sin'
  | 'cos'
  | 'tan'
  | 'asin'
  | 'acos'
  | 'atan'
  | 'log'
  | 'ln'
  | 'abs'
  | 'sqrt'
  | 'cbrt'
  | 'rnd'
  | 'logb'
  | 'pol'
  | 'rec'
  | 'ranint'
  | 'intg'
  | 'deriv';

type VarName = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'X' | 'Y' | 'M';

type Token =
  | { type: 'num'; value: number }
  | { type: 'const'; name: 'pi' | 'e' | 'ans' | 'preans' | 'ran' }
  | { type: 'var'; name: VarName }
  | { type: 'fn'; name: FnName }
  | { type: 'op'; value: '+' | '-' | '*' | '/' | '^' | 'npr' | 'ncr' | 'nroot' }
  | { type: 'postfix'; value: 'sq' | 'cb' | 'inv' | 'fact' | 'pct' }
  | { type: 'lparen' }
  | { type: 'rparen' }
  | { type: 'sep' };

const FN_TOKENS: readonly [string, FnName][] = [
  ['ranint', 'ranint'],
  ['asin', 'asin'],
  ['acos', 'acos'],
  ['atan', 'atan'],
  ['sqrt', 'sqrt'],
  ['cbrt', 'cbrt'],
  ['logb', 'logb'],
  ['intg', 'intg'],
  ['deriv', 'deriv'],
  ['sin', 'sin'],
  ['cos', 'cos'],
  ['tan', 'tan'],
  ['log', 'log'],
  ['abs', 'abs'],
  ['rnd', 'rnd'],
  ['pol', 'pol'],
  ['rec', 'rec'],
  ['ln', 'ln'],
];

const VAR_CHARS = new Set(['A', 'B', 'C', 'D', 'E', 'F', 'X', 'Y', 'M']);

function normalizeExpression(raw: string): string {
  // Convert ", " (comma + space) into ";" argument separator BEFORE Vietnamese decimal "," -> "."
  return raw
    .replace(/,\s+/g, ';')
    .replace(/\s+/g, '')
    .replace(/,/g, '.')
    .replace(/−/g, '-')
    .replace(/×10\^/g, 'E')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/π/g, 'pi')
    .replace(/PreAns/g, 'preans')
    .replace(/Ans/gi, 'ans')
    .replace(/RanInt/g, 'ranint')
    .replace(/Ran#/g, 'ran#')
    .replace(/Rnd/g, 'rnd')
    .replace(/Pol/g, 'pol')
    .replace(/Rec/g, 'rec')
    .replace(/Abs/g, 'abs')
    .replace(/d\/dx/g, 'deriv')
    .replace(/∫/g, 'intg')
    .replace(/logₐ/g, 'logb')
    .replace(/sin⁻¹/g, 'asin')
    .replace(/cos⁻¹/g, 'acos')
    .replace(/tan⁻¹/g, 'atan')
    .replace(/nPr/g, '#npr')
    .replace(/nCr/g, '#ncr')
    .replace(/ˣ√/g, '#nroot')
    .replace(/⁻¹/g, '#inv')
    .replace(/²/g, '#sq')
    .replace(/³/g, '#cb')
    .replace(/∛/g, 'cbrt')
    .replace(/√/g, 'sqrt');
}

function isValueEnd(tok: Token | undefined): boolean {
  if (!tok) return false;
  return (
    tok.type === 'num' ||
    tok.type === 'const' ||
    tok.type === 'var' ||
    tok.type === 'rparen' ||
    tok.type === 'postfix'
  );
}

function isValueStart(tok: Token): boolean {
  return (
    tok.type === 'num' ||
    tok.type === 'const' ||
    tok.type === 'var' ||
    tok.type === 'fn' ||
    tok.type === 'lparen'
  );
}

function tokenize(expr: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;

  const pushWithImplicitMul = (tok: Token) => {
    const prev = tokens[tokens.length - 1];
    if (isValueEnd(prev) && isValueStart(tok)) {
      tokens.push({ type: 'op', value: '*' });
    }
    tokens.push(tok);
  };

  while (i < expr.length) {
    const ch = expr[i];

    // Number literal (with Casio-style tightly-bound E scientific exponent, e.g. 150E6 or 1.6E-19)
    if (/[0-9.]/.test(ch)) {
      let j = i;
      let sawDot = false;
      while (j < expr.length && (/[0-9]/.test(expr[j]) || (expr[j] === '.' && !sawDot))) {
        if (expr[j] === '.') sawDot = true;
        j++;
      }
      if (j < expr.length && expr[j] === 'E') {
        let k = j + 1;
        if (k < expr.length && (expr[k] === '+' || expr[k] === '-')) k++;
        const expStart = k;
        while (k < expr.length && /[0-9]/.test(expr[k])) k++;
        if (k === expStart) throw new Error('Syntax ERROR');
        j = k;
      }
      const numStr = expr.slice(i, j);
      const val = Number(numStr);
      if (!Number.isFinite(val)) throw new Error('Math ERROR');
      pushWithImplicitMul({ type: 'num', value: val });
      i = j;
      continue;
    }

    if (expr.startsWith('#nroot', i)) {
      tokens.push({ type: 'op', value: 'nroot' });
      i += 6;
      continue;
    }
    if (expr.startsWith('#npr', i)) {
      tokens.push({ type: 'op', value: 'npr' });
      i += 4;
      continue;
    }
    if (expr.startsWith('#ncr', i)) {
      tokens.push({ type: 'op', value: 'ncr' });
      i += 4;
      continue;
    }
    if (expr.startsWith('#inv', i)) {
      tokens.push({ type: 'postfix', value: 'inv' });
      i += 4;
      continue;
    }
    if (expr.startsWith('#sq', i)) {
      tokens.push({ type: 'postfix', value: 'sq' });
      i += 3;
      continue;
    }
    if (expr.startsWith('#cb', i)) {
      tokens.push({ type: 'postfix', value: 'cb' });
      i += 3;
      continue;
    }

    if (ch === '!') {
      tokens.push({ type: 'postfix', value: 'fact' });
      i++;
      continue;
    }
    if (ch === '%') {
      tokens.push({ type: 'postfix', value: 'pct' });
      i++;
      continue;
    }
    if (ch === ';') {
      tokens.push({ type: 'sep' });
      i++;
      continue;
    }
    if (ch === '(') {
      pushWithImplicitMul({ type: 'lparen' });
      i++;
      continue;
    }
    if (ch === ')') {
      tokens.push({ type: 'rparen' });
      i++;
      continue;
    }
    if (ch === '+' || ch === '-' || ch === '*' || ch === '/' || ch === '^') {
      tokens.push({ type: 'op', value: ch });
      i++;
      continue;
    }

    // Multi-char constants (must be checked before single-letter variables & 'e')
    if (expr.startsWith('preans', i)) {
      pushWithImplicitMul({ type: 'const', name: 'preans' });
      i += 6;
      continue;
    }
    if (expr.startsWith('ans', i)) {
      pushWithImplicitMul({ type: 'const', name: 'ans' });
      i += 3;
      continue;
    }
    if (expr.startsWith('ran#', i)) {
      pushWithImplicitMul({ type: 'const', name: 'ran' });
      i += 4;
      continue;
    }
    if (expr.startsWith('pi', i)) {
      pushWithImplicitMul({ type: 'const', name: 'pi' });
      i += 2;
      continue;
    }

    // Multi-char function names (must be checked before single-letter vars)
    let matchedFn: FnName | null = null;
    for (const [kw, fnName] of FN_TOKENS) {
      if (expr.startsWith(kw, i)) {
        matchedFn = fnName;
        i += kw.length;
        break;
      }
    }
    if (matchedFn) {
      pushWithImplicitMul({ type: 'fn', name: matchedFn });
      continue;
    }

    // Variables A..F, X, Y, M (and lowercase x -> X, y -> Y)
    if (ch === 'x') {
      pushWithImplicitMul({ type: 'var', name: 'X' });
      i++;
      continue;
    }
    if (ch === 'y') {
      pushWithImplicitMul({ type: 'var', name: 'Y' });
      i++;
      continue;
    }
    if (VAR_CHARS.has(ch)) {
      pushWithImplicitMul({ type: 'var', name: ch as VarName });
      i++;
      continue;
    }
    if (ch === 'e') {
      pushWithImplicitMul({ type: 'const', name: 'e' });
      i++;
      continue;
    }

    throw new Error('Syntax ERROR');
  }

  return tokens;
}

function factorial(n: number): number {
  if (!Number.isInteger(n) || n < 0 || n > 170) throw new Error('Math ERROR');
  let res = 1;
  for (let k = 2; k <= n; k++) res *= k;
  return res;
}

function permutations(n: number, r: number): number {
  if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0 || r > n || n > 170) {
    throw new Error('Math ERROR');
  }
  let res = 1;
  for (let k = 0; k < r; k++) res *= n - k;
  if (!Number.isFinite(res)) throw new Error('Math ERROR');
  return res;
}

function combinations(n: number, r: number): number {
  if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0 || r > n || n > 170) {
    throw new Error('Math ERROR');
  }
  const kk = Math.min(r, n - r);
  let res = 1;
  for (let i = 1; i <= kk; i++) {
    res = (res * (n - kk + i)) / i;
  }
  if (!Number.isFinite(res)) throw new Error('Math ERROR');
  return Math.round(res);
}

interface EvalContext {
  angleMode: AngleMode;
  ans: number;
  vars: CasioVars;
  extraDisplay?: string;
  sideVars?: Partial<CasioVars>;
}

function angleToRad(x: number, mode: AngleMode): number {
  if (mode === 'DEG') return (x * Math.PI) / 180;
  if (mode === 'GRAD') return (x * Math.PI) / 200;
  return x;
}

function radToAngle(x: number, mode: AngleMode): number {
  if (mode === 'DEG') return (x * 180) / Math.PI;
  if (mode === 'GRAD') return (x * 200) / Math.PI;
  return x;
}

function angleUnitSuffix(mode: AngleMode): string {
  if (mode === 'DEG') return '°';
  if (mode === 'GRAD') return 'g';
  return ' rad';
}

function splitParenArgs(tokens: Token[], startIdx: number): { args: Token[][]; endIdx: number } {
  if (tokens[startIdx]?.type !== 'lparen') throw new Error('Syntax ERROR');
  const args: Token[][] = [];
  let current: Token[] = [];
  let depth = 0;
  for (let i = startIdx + 1; i < tokens.length; i++) {
    const t = tokens[i];
    if (t.type === 'lparen') {
      depth++;
      current.push(t);
    } else if (t.type === 'rparen') {
      if (depth === 0) {
        args.push(current);
        return { args, endIdx: i + 1 };
      }
      depth--;
      current.push(t);
    } else if (t.type === 'sep' && depth === 0) {
      args.push(current);
      current = [];
    } else {
      current.push(t);
    }
  }
  throw new Error('Syntax ERROR');
}

function evalTokenSlice(tokens: Token[], ctx: EvalContext): number {
  if (tokens.length === 0) throw new Error('Syntax ERROR');
  let pos = 0;
  const peek = () => tokens[pos];
  const eat = () => tokens[pos++];

  const toRad = (x: number) => angleToRad(x, ctx.angleMode);
  const fromRad = (x: number) => radToAngle(x, ctx.angleMode);

  const parseExpr = (): number => {
    let left = parseTerm();
    while (true) {
      const tok = peek();
      if (tok && tok.type === 'op' && (tok.value === '+' || tok.value === '-')) {
        eat();
        const right = parseTerm();
        left = tok.value === '+' ? left + right : left - right;
      } else {
        break;
      }
    }
    return left;
  };

  const parseTerm = (): number => {
    let left = parseUnary();
    while (true) {
      const tok = peek();
      if (tok && tok.type === 'op' && (tok.value === '*' || tok.value === '/')) {
        eat();
        const right = parseUnary();
        if (tok.value === '/') {
          if (right === 0) throw new Error('Math ERROR');
          left = left / right;
        } else {
          left = left * right;
        }
      } else {
        break;
      }
    }
    return left;
  };

  const parseUnary = (): number => {
    const tok = peek();
    if (tok && tok.type === 'op' && tok.value === '-') {
      eat();
      return -parseUnary();
    }
    if (tok && tok.type === 'op' && tok.value === '+') {
      eat();
      return parseUnary();
    }
    return parseComb();
  };

  const parseComb = (): number => {
    let left = parsePower();
    while (true) {
      const tok = peek();
      if (tok && tok.type === 'op' && (tok.value === 'npr' || tok.value === 'ncr')) {
        eat();
        const right = parsePower();
        left = tok.value === 'npr' ? permutations(left, right) : combinations(left, right);
      } else {
        break;
      }
    }
    return left;
  };

  const parsePower = (): number => {
    const base = parsePostfix();
    const tok = peek();
    if (tok && tok.type === 'op' && tok.value === '^') {
      eat();
      const exp = parseUnary();
      const val = Math.pow(base, exp);
      if (!Number.isFinite(val)) throw new Error('Math ERROR');
      return val;
    }
    if (tok && tok.type === 'op' && tok.value === 'nroot') {
      eat();
      const radicand = parseUnary();
      if (base === 0) throw new Error('Math ERROR');
      let val: number;
      if (radicand < 0) {
        if (Number.isInteger(base) && Math.abs(base) % 2 === 1) {
          val = -Math.pow(-radicand, 1 / base);
        } else {
          throw new Error('Math ERROR');
        }
      } else {
        val = Math.pow(radicand, 1 / base);
      }
      if (!Number.isFinite(val)) throw new Error('Math ERROR');
      return val;
    }
    return base;
  };

  const parsePostfix = (): number => {
    let val = parsePrimary();
    while (true) {
      const tok = peek();
      if (tok && tok.type === 'postfix') {
        eat();
        if (tok.value === 'sq') {
          val = val * val;
        } else if (tok.value === 'cb') {
          val = val * val * val;
        } else if (tok.value === 'inv') {
          if (val === 0) throw new Error('Math ERROR');
          val = 1 / val;
        } else if (tok.value === 'fact') {
          val = factorial(val);
        } else if (tok.value === 'pct') {
          val = val / 100;
        }
        if (!Number.isFinite(val)) throw new Error('Math ERROR');
      } else {
        break;
      }
    }
    return val;
  };

  const parsePrimary = (): number => {
    const tok = eat();
    if (!tok) throw new Error('Syntax ERROR');

    if (tok.type === 'num') return tok.value;
    if (tok.type === 'var') {
      const v = ctx.vars[tok.name];
      return typeof v === 'number' && Number.isFinite(v) ? v : 0;
    }
    if (tok.type === 'const') {
      if (tok.name === 'pi') return Math.PI;
      if (tok.name === 'e') return Math.E;
      if (tok.name === 'preans') return ctx.vars.PreAns ?? 0;
      if (tok.name === 'ran') return Math.round(Math.random() * 1000) / 1000;
      return ctx.ans;
    }
    if (tok.type === 'lparen') {
      const val = parseExpr();
      const close = eat();
      if (!close || close.type !== 'rparen') throw new Error('Syntax ERROR');
      return val;
    }
    if (tok.type === 'fn') {
      // Special multi-argument / calculus functions require parentheses
      if (tok.name === 'logb') {
        const { args, endIdx } = splitParenArgs(tokens, pos);
        pos = endIdx;
        if (args.length !== 2) throw new Error('Syntax ERROR');
        const base = evalTokenSlice(args[0], ctx);
        const valArg = evalTokenSlice(args[1], ctx);
        if (base <= 0 || base === 1 || valArg <= 0) throw new Error('Math ERROR');
        const res = Math.log(valArg) / Math.log(base);
        if (!Number.isFinite(res)) throw new Error('Math ERROR');
        return res;
      }
      if (tok.name === 'ranint') {
        const { args, endIdx } = splitParenArgs(tokens, pos);
        pos = endIdx;
        if (args.length !== 2) throw new Error('Syntax ERROR');
        const a = evalTokenSlice(args[0], ctx);
        const b = evalTokenSlice(args[1], ctx);
        const lo = Math.ceil(Math.min(a, b));
        const hi = Math.floor(Math.max(a, b));
        if (lo > hi) throw new Error('Math ERROR');
        return lo + Math.floor(Math.random() * (hi - lo + 1));
      }
      if (tok.name === 'pol') {
        const { args, endIdx } = splitParenArgs(tokens, pos);
        pos = endIdx;
        if (args.length !== 2) throw new Error('Syntax ERROR');
        const x = evalTokenSlice(args[0], ctx);
        const y = evalTokenSlice(args[1], ctx);
        const r = Math.hypot(x, y);
        const theta = fromRad(Math.atan2(y, x));
        const cleanR = Math.abs(r) < 1e-13 ? 0 : r;
        const cleanT = Math.abs(theta) < 1e-13 ? 0 : theta;
        ctx.sideVars = { ...(ctx.sideVars ?? {}), X: cleanR, Y: cleanT };
        ctx.extraDisplay = `r = ${formatCasioDecimal(cleanR)}, θ = ${formatCasioDecimal(cleanT)}${angleUnitSuffix(ctx.angleMode)}`;
        return cleanR;
      }
      if (tok.name === 'rec') {
        const { args, endIdx } = splitParenArgs(tokens, pos);
        pos = endIdx;
        if (args.length !== 2) throw new Error('Syntax ERROR');
        const r = evalTokenSlice(args[0], ctx);
        const theta = evalTokenSlice(args[1], ctx);
        const rad = toRad(theta);
        const xv = r * Math.cos(rad);
        const yv = r * Math.sin(rad);
        const cleanX = Math.abs(xv) < 1e-13 ? 0 : xv;
        const cleanY = Math.abs(yv) < 1e-13 ? 0 : yv;
        ctx.sideVars = { ...(ctx.sideVars ?? {}), X: cleanX, Y: cleanY };
        ctx.extraDisplay = `X = ${formatCasioDecimal(cleanX)}, Y = ${formatCasioDecimal(cleanY)}`;
        return cleanX;
      }
      if (tok.name === 'intg') {
        const { args, endIdx } = splitParenArgs(tokens, pos);
        pos = endIdx;
        if (args.length !== 3) throw new Error('Syntax ERROR');
        const exprTokens = args[0];
        const a = evalTokenSlice(args[1], ctx);
        const b = evalTokenSlice(args[2], ctx);
        if (!Number.isFinite(a) || !Number.isFinite(b)) throw new Error('Math ERROR');
        if (a === b) return 0;
        const n = 200; // Composite Simpson's Rule (even subintervals)
        const h = (b - a) / n;
        const evalAt = (xVal: number) =>
          evalTokenSlice(exprTokens, {
            angleMode: ctx.angleMode,
            ans: ctx.ans,
            vars: { ...ctx.vars, X: xVal },
          });
        let sum = evalAt(a) + evalAt(b);
        for (let k = 1; k < n; k++) {
          const w = k % 2 === 0 ? 2 : 4;
          sum += w * evalAt(a + k * h);
        }
        const res = (sum * h) / 3;
        if (!Number.isFinite(res)) throw new Error('Math ERROR');
        return Math.abs(res) < 1e-12 ? 0 : res;
      }
      if (tok.name === 'deriv') {
        const { args, endIdx } = splitParenArgs(tokens, pos);
        pos = endIdx;
        if (args.length !== 2) throw new Error('Syntax ERROR');
        const exprTokens = args[0];
        const x0 = evalTokenSlice(args[1], ctx);
        if (!Number.isFinite(x0)) throw new Error('Math ERROR');
        const h = 1e-5;
        const evalAt = (xVal: number) =>
          evalTokenSlice(exprTokens, {
            angleMode: ctx.angleMode,
            ans: ctx.ans,
            vars: { ...ctx.vars, X: xVal },
          });
        // 4th-order central difference
        const res =
          (evalAt(x0 - 2 * h) - 8 * evalAt(x0 - h) + 8 * evalAt(x0 + h) - evalAt(x0 + 2 * h)) /
          (12 * h);
        if (!Number.isFinite(res)) throw new Error('Math ERROR');
        return Math.abs(res) < 1e-10 ? 0 : res;
      }

      // Standard single-arg functions (allow `sin(x)` or `sin x`)
      const arg = parseUnary();
      let val: number;
      switch (tok.name) {
        case 'sqrt':
          if (arg < 0) throw new Error('Math ERROR');
          val = Math.sqrt(arg);
          break;
        case 'cbrt':
          val = Math.cbrt(arg);
          break;
        case 'sin':
          val = Math.sin(toRad(arg));
          if (Math.abs(val) < 1e-13) val = 0;
          break;
        case 'cos':
          val = Math.cos(toRad(arg));
          if (Math.abs(val) < 1e-13) val = 0;
          break;
        case 'tan': {
          const rad = toRad(arg);
          if (Math.abs(Math.cos(rad)) < 1e-12) throw new Error('Math ERROR');
          val = Math.tan(rad);
          if (Math.abs(val) < 1e-13) val = 0;
          break;
        }
        case 'asin':
          if (arg < -1 || arg > 1) throw new Error('Math ERROR');
          val = fromRad(Math.asin(arg));
          break;
        case 'acos':
          if (arg < -1 || arg > 1) throw new Error('Math ERROR');
          val = fromRad(Math.acos(arg));
          break;
        case 'atan':
          val = fromRad(Math.atan(arg));
          break;
        case 'log':
          if (arg <= 0) throw new Error('Math ERROR');
          val = Math.log10(arg);
          break;
        case 'ln':
          if (arg <= 0) throw new Error('Math ERROR');
          val = Math.log(arg);
          break;
        case 'abs':
          val = Math.abs(arg);
          break;
        case 'rnd':
          val = arg === 0 ? 0 : Number(arg.toPrecision(10));
          break;
      }
      if (!Number.isFinite(val)) throw new Error('Math ERROR');
      return val;
    }

    throw new Error('Syntax ERROR');
  };

  const rawVal = parseExpr();
  if (pos !== tokens.length) throw new Error('Syntax ERROR');
  if (!Number.isFinite(rawVal)) throw new Error('Math ERROR');
  return Object.is(rawVal, -0) ? 0 : rawVal;
}

/**
 * Evaluates a Casio fx-580VN X expression without `eval()` or `new Function()`.
 * Supports implicit multiplication, Casio-bound `×10^`, RAD/DEG/GRAD trig, memory vars,
 * `Pol`/`Rec`, `nPr`/`nCr`, `logₐ`, `∫`, and `d/dx`.
 */
export function evaluateCasio(
  rawExpr: string,
  angleMode: AngleMode = 'RAD',
  ans = 0,
  vars: CasioVars = {},
): CasioEvalResult {
  const cleaned = normalizeExpression(rawExpr);
  if (!cleaned) return { ok: false, error: 'Syntax ERROR' };

  let tokens: Token[];
  try {
    tokens = tokenize(cleaned);
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error && err.message === 'Math ERROR' ? 'Math ERROR' : 'Syntax ERROR',
    };
  }

  const ctx: EvalContext = { angleMode, ans, vars };
  try {
    const cleanVal = evalTokenSlice(tokens, ctx);
    return {
      ok: true,
      value: cleanVal,
      decimal: formatCasioDecimal(cleanVal),
      fraction: formatCasioFraction(cleanVal),
      ...(ctx.extraDisplay ? { extraDisplay: ctx.extraDisplay } : {}),
      ...(ctx.sideVars ? { sideVars: ctx.sideVars } : {}),
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error && err.message === 'Math ERROR' ? 'Math ERROR' : 'Syntax ERROR',
    };
  }
}

/**
 * Numerical `SHIFT + CALC` (`SOLVE`) using multi-start damped Newton-Raphson.
 * Accepts `LHS = RHS` or `f(x)` (interpreted as `f(x) = 0`).
 */
export function solveEquation(
  rawExpr: string,
  initialGuess = 1,
  angleMode: AngleMode = 'RAD',
  vars: CasioVars = {},
): { ok: true; root: number; residual: number } | { ok: false; error: "Can't Solve" | 'Syntax ERROR' } {
  const trimmed = rawExpr.trim();
  if (!trimmed) return { ok: false, error: 'Syntax ERROR' };

  const eqParts = trimmed.split('=');
  if (eqParts.length > 2) return { ok: false, error: 'Syntax ERROR' };
  const combined =
    eqParts.length === 2
      ? `(${eqParts[0]})-(${eqParts[1]})`
      : trimmed;

  const cleaned = normalizeExpression(combined);
  let tokens: Token[];
  try {
    tokens = tokenize(cleaned);
  } catch {
    return { ok: false, error: 'Syntax ERROR' };
  }

  const evalAt = (xVal: number): number | null => {
    try {
      const v = evalTokenSlice(tokens, {
        angleMode,
        ans: 0,
        vars: { ...vars, X: xVal },
      });
      return Number.isFinite(v) ? v : null;
    } catch {
      return null;
    }
  };

  const starts = [initialGuess, 0, 1, -1, 0.5, 2, 10, -10, 0.1, 100];
  for (const x0 of starts) {
    let x = x0;
    for (let iter = 0; iter < 60; iter++) {
      const fx = evalAt(x);
      if (fx === null) break;
      if (Math.abs(fx) < 1e-10) {
        const cleanRoot = Math.abs(x) < 1e-12 ? 0 : Number(x.toPrecision(10));
        return { ok: true, root: cleanRoot, residual: Math.abs(fx) };
      }
      const h = Math.max(1e-6, Math.abs(x) * 1e-6);
      const fp = evalAt(x + h);
      const fm = evalAt(x - h);
      if (fp === null || fm === null) break;
      const deriv = (fp - fm) / (2 * h);
      if (!Number.isFinite(deriv) || Math.abs(deriv) < 1e-12) break;

      let step = fx / deriv;
      const maxStep = Math.max(10, Math.abs(x) * 10);
      if (Math.abs(step) > maxStep) step = Math.sign(step) * maxStep;
      const xNext = x - step;
      if (!Number.isFinite(xNext)) break;
      if (Math.abs(xNext - x) < 1e-11) {
        const fFinal = evalAt(xNext);
        if (fFinal !== null && Math.abs(fFinal) < 1e-6) {
          const cleanRoot = Math.abs(xNext) < 1e-12 ? 0 : Number(xNext.toPrecision(10));
          return { ok: true, root: cleanRoot, residual: Math.abs(fFinal) };
        }
        break;
      }
      x = xNext;
    }
    const fEnd = evalAt(x);
    if (fEnd !== null && Math.abs(fEnd) < 1e-6) {
      const cleanRoot = Math.abs(x) < 1e-12 ? 0 : Number(x.toPrecision(10));
      return { ok: true, root: cleanRoot, residual: Math.abs(fEnd) };
    }
  }

  return { ok: false, error: "Can't Solve" };
}

export function formatCasioDecimal(val: number): string {
  if (val === 0) return '0';
  const abs = Math.abs(val);
  if (abs >= 1e10 || abs < 1e-4) {
    const expStr = val.toExponential(6).replace(/\.?0+e/, 'e');
    const [m, e] = expStr.split('e');
    return `${m.replace('.', ',')} × 10^${Number(e)}`;
  }
  const rounded = Number(val.toPrecision(10));
  return String(rounded).replace('.', ',');
}

export function formatCasioDisplay(val: number, mode: DisplayFormatMode): string {
  if (mode === 'Norm') return formatCasioDecimal(val);
  if (mode === 'Fix2') return (val === 0 ? '0.00' : val.toFixed(2)).replace('.', ',');
  if (mode === 'Fix4') return (val === 0 ? '0.0000' : val.toFixed(4)).replace('.', ',');
  if (val === 0) return '0,000 × 10^0';
  const [m, e] = val.toExponential(3).split('e');
  return `${m.replace('.', ',')} × 10^${Number(e)}`;
}

/**
 * Formats value in engineering notation `m × 10^(3k)` with optional `shiftStep` (`ENG` / `SHIFT+ENG`).
 */
export function formatCasioEng(val: number, shiftStep = 0): string {
  if (val === 0) return '0 × 10^0';
  const expBase = Math.floor(Math.log10(Math.abs(val)) / 3) * 3;
  const exp = expBase + shiftStep * 3;
  const mantissa = val / Math.pow(10, exp);
  const cleanM = Number(mantissa.toPrecision(8));
  return `${String(cleanM).replace('.', ',')} × 10^${exp}`;
}

/**
 * Formats decimal degrees into Casio `d°m's"` notation (`° ' "` button).
 */
export function formatCasioDMS(val: number): string {
  const sign = val < 0 ? '-' : '';
  const absVal = Math.abs(val);
  let totalSec = Math.round(absVal * 3600 * 100) / 100;
  const deg = Math.floor(totalSec / 3600);
  totalSec -= deg * 3600;
  const min = Math.floor(totalSec / 60);
  const sec = Number((totalSec - min * 60).toFixed(2));
  const secStr = Number.isInteger(sec) ? String(sec) : String(sec).replace('.', ',');
  return `${sign}${deg}°${min}'${secStr}"`;
}

const SUPERSCRIPTS = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹'];
function toSuperscript(n: number): string {
  return String(n)
    .split('')
    .map((d) => SUPERSCRIPTS[Number(d)] ?? d)
    .join('');
}

/**
 * Prime factorization (`SHIFT + ° ' "` / `FACT`) for integers `2 <= |n| <= 1e10`.
 */
export function primeFactorize(val: number): string | null {
  if (!Number.isInteger(val) || Math.abs(val) < 2 || Math.abs(val) > 1e10) return null;
  const sign = val < 0 ? '-' : '';
  let n = Math.abs(val);
  const factors: [number, number][] = [];

  for (let d = 2; d * d <= n; d += d === 2 ? 1 : 2) {
    if (n % d === 0) {
      let count = 0;
      while (n % d === 0) {
        n /= d;
        count++;
      }
      factors.push([d, count]);
    }
  }
  if (n > 1) factors.push([n, 1]);

  return (
    sign +
    factors
      .map(([p, e]) => (e === 1 ? `${p}` : `${p}${toSuperscript(e)}`))
      .join('×')
  );
}

/**
 * Quadratic equation solver (`MENU → 3: PT bậc 2`) for `ax² + bx + c = 0`.
 */
export function solveQuadratic(
  a: number,
  b: number,
  c: number,
): { kind: 'linear' | 'two_real' | 'double' | 'complex' | 'invalid'; lines: string[] } {
  if (!Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(c)) {
    return { kind: 'invalid', lines: ['Syntax ERROR'] };
  }
  if (a === 0) {
    if (b === 0) {
      return {
        kind: 'invalid',
        lines: [c === 0 ? 'Vô số nghiệm' : 'Vô nghiệm'],
      };
    }
    const x = -c / b;
    return { kind: 'linear', lines: [`x = ${formatCasioDecimal(x === 0 ? 0 : x)}`] };
  }
  const delta = b * b - 4 * a * c;
  if (Math.abs(delta) < 1e-12) {
    const x = -b / (2 * a);
    return { kind: 'double', lines: [`Nghiệm kép: x = ${formatCasioDecimal(x === 0 ? 0 : x)}`] };
  }
  if (delta > 0) {
    const sd = Math.sqrt(delta);
    const x1 = (-b + sd) / (2 * a);
    const x2 = (-b - sd) / (2 * a);
    return {
      kind: 'two_real',
      lines: [
        `x₁ = ${formatCasioDecimal(x1)}`,
        `x₂ = ${formatCasioDecimal(x2)}`,
      ],
    };
  }
  const real = -b / (2 * a);
  const imag = Math.sqrt(-delta) / Math.abs(2 * a);
  const realStr = Math.abs(real) < 1e-12 ? '' : formatCasioDecimal(real);
  const imagStr = Math.abs(imag - 1) < 1e-10 ? 'i' : `${formatCasioDecimal(imag)}i`;
  return {
    kind: 'complex',
    lines: [
      `x₁ = ${realStr ? `${realStr}+` : ''}${imagStr}`,
      `x₂ = ${realStr ? `${realStr}-` : '-'}${imagStr}`,
    ],
  };
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1;
}

function tryRational(x: number, maxDen = 1000): [number, number] | null {
  if (!Number.isFinite(x)) return null;
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  if (ax > 1e6 || ax < 1e-6) return null;

  const bestP = Math.round(ax);
  if (Math.abs(ax - bestP) < 1e-9) return [sign * bestP, 1];

  for (let q = 2; q <= maxDen; q++) {
    const p = Math.round(ax * q);
    if (Math.abs(ax - p / q) < 1e-9) {
      const g = gcd(p, q);
      return [(sign * p) / g, q / g];
    }
  }
  return null;
}

const SURD_BASES = [2, 3, 5, 6, 7, 10];

/**
 * Converts exact rational numbers, clean multiples of π, or common square-root surds (`√2/2`, `√3/2`, `2√2`)
 * into Casio `S⇔D` notation.
 */
export function formatCasioFraction(val: number): string | null {
  if (val === 0) return null;

  // 1. Check rational multiple of π first (common in Vật lí 11 phase calculations)
  const overPi = val / Math.PI;
  const piRat = tryRational(overPi, 36);
  if (piRat) {
    const [p, q] = piRat;
    if (Math.abs(p) <= 24) {
      const sign = p < 0 ? '-' : '';
      const absP = Math.abs(p);
      const numStr = absP === 1 ? 'π' : `${absP}π`;
      return q === 1 ? `${sign}${numStr}` : `${sign}${numStr}/${q}`;
    }
  }

  // 2. Plain reduced fraction
  const rat = tryRational(val, 1000);
  if (rat && rat[1] > 1) {
    return `${rat[0]}/${rat[1]}`;
  }
  if (rat && rat[1] === 1) {
    return null;
  }

  // 3. Common exact surds (a√b / c)
  const sign = val < 0 ? '-' : '';
  const ax = Math.abs(val);
  for (const b of SURD_BASES) {
    const sb = Math.sqrt(b);
    const ratio = ax / sb;
    const r = tryRational(ratio, 12);
    if (r) {
      const [p, q] = r;
      if (Math.abs(p) >= 1 && Math.abs(p) <= 12 && q <= 12) {
        const numStr = p === 1 ? `√${b}` : `${p}√${b}`;
        return q === 1 ? `${sign}${numStr}` : `${sign}${numStr}/${q}`;
      }
    }
  }
  return null;
}
