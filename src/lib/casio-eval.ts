export type AngleMode = 'RAD' | 'DEG';

export type CasioEvalResult =
  | {
      ok: true;
      value: number;
      decimal: string;
      fraction: string | null;
    }
  | {
      ok: false;
      error: 'Syntax ERROR' | 'Math ERROR';
    };

type Token =
  | { type: 'num'; value: number }
  | { type: 'const'; name: 'pi' | 'e' | 'ans' }
  | { type: 'fn'; name: 'sin' | 'cos' | 'tan' | 'asin' | 'acos' | 'atan' | 'log' | 'ln' | 'abs' | 'sqrt' }
  | { type: 'op'; value: '+' | '-' | '*' | '/' | '^' }
  | { type: 'postfix'; value: 'sq' | 'inv' }
  | { type: 'lparen' }
  | { type: 'rparen' };

const FN_NAMES = ['asin', 'acos', 'atan', 'sin', 'cos', 'tan', 'log', 'ln', 'abs', 'sqrt'] as const;

function normalizeExpression(raw: string): string {
  return raw
    .replace(/\s+/g, '')
    .replace(/,/g, '.')
    .replace(/−/g, '-')
    .replace(/×10\^/g, 'E')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/π/g, 'pi')
    .replace(/Ans/gi, 'ans')
    .replace(/sin⁻¹/g, 'asin')
    .replace(/cos⁻¹/g, 'acos')
    .replace(/tan⁻¹/g, 'atan')
    .replace(/⁻¹/g, '#inv')
    .replace(/²/g, '#sq')
    .replace(/√/g, 'sqrt');
}

function isValueEnd(tok: Token | undefined): boolean {
  if (!tok) return false;
  return tok.type === 'num' || tok.type === 'const' || tok.type === 'rparen' || tok.type === 'postfix';
}

function isValueStart(tok: Token): boolean {
  return tok.type === 'num' || tok.type === 'const' || tok.type === 'fn' || tok.type === 'lparen';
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

    // Constants
    if (expr.startsWith('pi', i)) {
      pushWithImplicitMul({ type: 'const', name: 'pi' });
      i += 2;
      continue;
    }
    if (expr.startsWith('ans', i)) {
      pushWithImplicitMul({ type: 'const', name: 'ans' });
      i += 3;
      continue;
    }
    // Check function names before single-char constant 'e'
    let matchedFn: (typeof FN_NAMES)[number] | null = null;
    for (const fn of FN_NAMES) {
      if (expr.startsWith(fn, i)) {
        matchedFn = fn;
        break;
      }
    }
    if (matchedFn) {
      pushWithImplicitMul({ type: 'fn', name: matchedFn });
      i += matchedFn.length;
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

/**
 * Evaluates a Casio fx-580VN X expression without `eval()` or `new Function()`.
 * Supports implicit multiplication, Casio-bound `×10^`, RAD/DEG trig, and `Ans`.
 */
export function evaluateCasio(
  rawExpr: string,
  angleMode: AngleMode = 'RAD',
  ans = 0,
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

  let pos = 0;
  const peek = () => tokens[pos];
  const eat = () => tokens[pos++];

  const toRad = (x: number) => (angleMode === 'DEG' ? (x * Math.PI) / 180 : x);
  const fromRad = (x: number) => (angleMode === 'DEG' ? (x * 180) / Math.PI : x);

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
    return parsePower();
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
        } else {
          if (val === 0) throw new Error('Math ERROR');
          val = 1 / val;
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
    if (tok.type === 'const') {
      if (tok.name === 'pi') return Math.PI;
      if (tok.name === 'e') return Math.E;
      return ans;
    }
    if (tok.type === 'lparen') {
      const val = parseExpr();
      const close = eat();
      if (!close || close.type !== 'rparen') throw new Error('Syntax ERROR');
      return val;
    }
    if (tok.type === 'fn') {
      // Allow both `sin(x)` and `sin x` (Casio-friendly)
      const arg = parseUnary();
      let val: number;
      switch (tok.name) {
        case 'sqrt':
          if (arg < 0) throw new Error('Math ERROR');
          val = Math.sqrt(arg);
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
      }
      if (!Number.isFinite(val)) throw new Error('Math ERROR');
      return val;
    }

    throw new Error('Syntax ERROR');
  };

  try {
    const rawVal = parseExpr();
    if (pos !== tokens.length) throw new Error('Syntax ERROR');
    if (!Number.isFinite(rawVal)) throw new Error('Math ERROR');
    const cleanVal = Object.is(rawVal, -0) ? 0 : rawVal;
    return {
      ok: true,
      value: cleanVal,
      decimal: formatCasioDecimal(cleanVal),
      fraction: formatCasioFraction(cleanVal),
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error && err.message === 'Math ERROR' ? 'Math ERROR' : 'Syntax ERROR',
    };
  }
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

  let bestP = Math.round(ax);
  let bestQ = 1;
  let bestErr = Math.abs(ax - bestP);
  if (bestErr < 1e-9) return [sign * bestP, 1];

  for (let q = 2; q <= maxDen; q++) {
    const p = Math.round(ax * q);
    const err = Math.abs(ax - p / q);
    if (err < 1e-9 && err < bestErr) {
      bestErr = err;
      bestP = p;
      bestQ = q;
      break;
    }
  }
  if (bestErr >= 1e-9) return null;
  const g = gcd(bestP, bestQ);
  return [(sign * bestP) / g, bestQ / g];
}

/**
 * Converts exact rational numbers or clean multiples of π into Casio `S⇔D` notation.
 * Examples: `0.5` -> `"1/2"`, `2.094395...` -> `"2π/3"`, `1.570796...` -> `"π/2"`.
 */
export function formatCasioFraction(val: number): string | null {
  if (val === 0) return null;

  // 1. Check rational multiple of π first (very common in Vật lí 11 phase calculations)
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
  return null;
}
