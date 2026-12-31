// @ts-expect-error no @types/node in repo
import fs from 'node:fs';
// @ts-expect-error no @types/node in repo
import path from 'node:path';
// @ts-expect-error no @types/node in repo
import vm from 'node:vm';
import katex from 'katex';
import { describe, expect, it } from 'vitest';

// @ts-expect-error no @types/node in repo
const TOAN_DIR = path.resolve(__dirname, '..', 'public', 'toan11');

function loadUpgrades() {
  const ctx: Record<string, any> = {
    console, Math, Date, Object, Array, Number, String, Boolean, RegExp, JSON,
    parseFloat, parseInt, isFinite, isNaN,
    setTimeout, clearTimeout, setInterval, clearInterval
  };
  ctx.globalThis = ctx;
  ctx.window = undefined;
  vm.createContext(ctx);
  for (const file of ['casio.js', 'labs.js', 'parser.js']) {
    vm.runInContext(fs.readFileSync(path.join(TOAN_DIR, file), 'utf8'), ctx, { filename: file });
  }
  return ctx;
}

function strictKatex(s: string) {
  s.replace(/\$([^$]+)\$/g, (_: string, expr: string) => {
    katex.renderToString(expr, { throwOnError: true, strict: false });
    return '';
  });
}

describe('Toán 11 Lượt nâng cấp (Casio 580, Labs 2D/3D, Smart Parser)', () => {
  const ctx = loadUpgrades();
  const C = ctx.MATH11_CASIO;
  const L = ctx.MATH11_LABS;
  const P = ctx.MATH11_PARSER;

  it('contains zero decorative AI emojis and zero eval/new Function calls', () => {
    for (const file of ['casio.js', 'labs.js', 'parser.js']) {
      const code = fs.readFileSync(path.join(TOAN_DIR, file), 'utf8');
      expect(code).not.toMatch(/[🚀✨🔥💡🎉🤖⚠️✏️🚩🎯👁️📸⚡📈]/u);
      expect(code).not.toMatch(/\beval\s*\(|new\s+Function\s*\(/);
    }
  });

  it('evaluates expressions safely with implicit multiplication, calculus & combinatorics', () => {
    expect(C.evalExpr('2sin(30) + 4cos(60)', {}, true)).toBeCloseTo(3, 6);
    expect(C.evalExpr('2x^2 + 3x - 1', { x: 2 }, false)).toBeCloseTo(13, 6);
    expect(C.evalExpr('logb(2, 8) + ln(e^2) + log(100)', {}, false)).toBeCloseTo(7, 6);
    expect(C.evalExpr('nCr(5, 2) + nPr(4, 2) + 4!', {}, false)).toBe(10 + 12 + 24);
    expect(C.evalExpr('deriv(x^3 - 3x, 2)', {}, false)).toBeCloseTo(9, 4);
    expect(C.evalExpr('integ(x^2, 0, 3)', {}, false)).toBeCloseTo(9, 4);
    expect(C.evalExpr('sum(2x + 3, 1, 10)', {}, false)).toBe(140);
    expect(C.evalExpr('(sqrt(2x+1) - 3)/(x - 4)', { x: 4.0000001 }, false)).toBeCloseTo(1 / 3, 4);
    expect(C.evalExpr('sqrt(x^2 + 6x + 5) + x', { x: -1e6 }, false)).toBeCloseTo(-3, 2);
  });

  it('converts decimals to exact symbolic forms (S⇔D)', () => {
    expect(C.toSymbolic(Math.sqrt(3) / 2).tex).toBe('\\frac{\\sqrt{3}}{2}');
    expect(C.toSymbolic(Math.SQRT2).tex).toBe('\\sqrt{2}');
    expect(C.toSymbolic(Math.PI / 6).tex).toBe('\\frac{\\pi}{6}');
    expect(C.toSymbolic(2 / 3).tex).toBe('\\frac{2}{3}');
    expect(C.toSymbolic(-5).tex).toBe('-5');
  });

  it('solves equations (SOLVE), TABLE, systems 2x2/3x3, polynomials deg 2-4 & inequalities', () => {
    const sr = C.solveEquation('2^(x+1) + 2^x = 24', 2, false);
    expect(sr.ok).toBe(true);
    expect(sr.root).toBeCloseTo(3, 5);

    const tb = C.buildTable('x^2 - 2', '', -2, 2, 0.5, false);
    expect(tb.ok).toBe(true);
    expect(tb.minY).toBeCloseTo(-2, 5);
    expect(tb.maxY).toBeCloseTo(2, 5);

    const s2 = C.solveSystem2(1, 1, 5, 1, -1, 1);
    expect(s2.ok).toBe(true);
    expect(s2.values[0]).toBeCloseTo(3, 6);
    expect(s2.values[1]).toBeCloseTo(2, 6);

    const s3 = C.solveSystem3([1, 1, 1, 6], [2, -1, 1, 3], [1, 2, -1, 2]);
    expect(s3.ok).toBe(true);
    expect(s3.values.map((v: number) => Math.round(v))).toEqual([1, 2, 3]);

    const p2 = C.solvePoly([1, -3, 2]);
    expect(p2.roots.map((v: number) => Math.round(v))).toEqual([1, 2]);

    const p3 = C.solvePoly([1, -6, 11, -6]);
    expect(p3.roots.map((v: number) => Math.round(v))).toEqual([1, 2, 3]);

    const p4 = C.solvePoly([1, 0, -5, 0, 4]);
    expect(p4.roots.map((v: number) => Math.round(v))).toEqual([-2, -1, 1, 2]);

    const iq = C.solveIneq([1, -3, 2], '>');
    expect(iq.ok).toBe(true);
    expect(iq.latex).toContain('(-\\infty; 1)');
    expect(iq.latex).toContain('(2; +\\infty)');
  });

  it('solves all 4 Toán 11 step-by-step solvers and validates all Casio recipes', () => {
    const seq = C.solveSeqStepByStep('csc', 'two_terms', 2, 5, 6, 14, 10);
    expect(seq.ok).toBe(true);
    expect(seq.u1).toBeCloseTo(2.75, 5);
    expect(seq.dq).toBeCloseTo(2.25, 5);

    const st = C.computeGroupedStatsFull(
      [{ a: 0, b: 10, n: 4 }, { a: 10, b: 20, n: 10 }, { a: 20, b: 30, n: 6 }],
      false
    );
    expect(st.ok).toBe(true);
    expect(st.n).toBe(20);
    expect(st.mean).toBeCloseTo(16, 4);
    expect(st.me.val).toBeCloseTo(16, 4);

    const tr = C.solveTrigEq('sin', 1, 0, '0.5', 0, 360);
    expect(tr.ok).toBe(true);
    expect(tr.roots.length).toBe(2);

    expect(C.RECIPES.length).toBeGreaterThanOrEqual(9);
    for (const rc of C.RECIPES) {
      rc.steps.forEach((s: string) => strictKatex(s));
      strictKatex(rc.tip);
      // Verify loadRecipe works cleanly
      C.loadRecipe(rc.preset);
    }
  });

  it('has 8 valid 3D construction scenarios with strict KaTeX proofs', () => {
    expect(L.GUIDES_3D.length).toBe(8);
    for (const g of L.GUIDES_3D) {
      expect(g.steps.length).toBeGreaterThanOrEqual(3);
      g.steps.forEach((s: string) => strictKatex(s));
    }
  });

  it('parses flexible Vietnamese 3D & 2D math problems with accurate answers', () => {
    const r1 = P.parseProblem('Cho hình chóp S.MNPQ có đáy MNPQ là hình vuông cạnh 2a, SM vuông góc với đáy và SM = 2a căn 3. Tính thể tích V và khoảng cách từ M đến mặt phẳng (SNP).');
    expect(r1.kind).toBe('3d');
    expect(r1.apex).toBe('S');
    expect(r1.baseNames.join('')).toBe('MNPQ');
    expect(r1.dims.volume).toBeCloseTo((4 * 2 * Math.sqrt(3)) / 3, 3);

    const r2 = P.parseProblem('Cho hình chóp S.ABC có đáy ABC là tam giác đều cạnh a, SA ⊥ (ABC) và SA = a căn 3. Tính góc giữa SC và (ABC).');
    expect(r2.kind).toBe('3d');
    expect(r2.dims.volume).toBeCloseTo(0.25, 3);

    const r3 = P.parseProblem('Cho hình chóp S.ABCD có đáy ABCD là hình thoi cạnh a, góc A bằng 60 độ, SA ⊥ (ABCD), SA = 2a.');
    expect(r3.kind).toBe('3d');
    expect(r3.dims.baseArea).toBeCloseTo(Math.sqrt(3) / 2, 3);
    expect(r3.dims.volume).toBeCloseTo(Math.sqrt(3) / 3, 3);

    const r4 = P.parseProblem("Cho lăng trụ đứng ABC.A'B'C' có đáy ABC là tam giác vuông tại A, AB = a, AC = a căn 3, AA' = 2a.");
    expect(r4.kind).toBe('3d');
    expect(r4.shape).toBe('prism3');
    expect(r4.dims.volume).toBeCloseTo(Math.sqrt(3), 3);

    const r5 = P.parseProblem('Cho hình chóp S.ABCD có đáy là hình chữ nhật AB = 3a, AD = 4a, SA ⊥ (ABCD), SA = 5a. Tính góc nhị diện [S, BC, A] và khoảng cách d(A, (SBC)).');
    expect(r5.kind).toBe('3d');
    expect(r5.dims.volume).toBeCloseTo(20, 3);

    const r6 = P.parseProblem('Cho hàm số y = x^3 - 3x + 1. Viết phương trình tiếp tuyến tại x0 = 2.');
    expect(r6.kind).toBe('2d');
    expect(r6.answers.length).toBeGreaterThanOrEqual(2);
    expect(r6.answers[1].tex).toBe('9');
  });
});
