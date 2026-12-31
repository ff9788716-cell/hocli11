// @ts-expect-error no @types/node in repo
import fs from 'node:fs';
// @ts-expect-error no @types/node in repo
import path from 'node:path';
// @ts-expect-error no @types/node in repo
import vm from 'node:vm';
import katex from 'katex';
import { describe, expect, it } from 'vitest';

// @ts-expect-error no @types/node in repo
const HH_DIR = path.resolve(__dirname, '..', 'public', 'hoahoc11');
// @ts-expect-error no @types/node in repo
const PUB_DIR = path.resolve(__dirname, '..', 'public');

function loadHoahoc11() {
  const ctx: Record<string, any> = {
    console, Math, Date, Object, Array, Number, String, Boolean, RegExp, JSON, BigInt,
    parseFloat, parseInt, isFinite, isNaN,
    setTimeout, clearTimeout, setInterval, clearInterval
  };
  ctx.globalThis = ctx;
  ctx.window = undefined;
  vm.createContext(ctx);
  for (const file of ['data.js', 'engine.js', 'tools.js', 'labs.js']) {
    vm.runInContext(fs.readFileSync(path.join(HH_DIR, file), 'utf8'), ctx, { filename: file });
  }
  return ctx;
}

function collectStrings(val: unknown, out: string[] = []): string[] {
  if (typeof val === 'string') out.push(val);
  else if (Array.isArray(val)) val.forEach((v) => collectStrings(v, out));
  else if (val && typeof val === 'object') Object.values(val).forEach((v) => collectStrings(v, out));
  return out;
}

function assertStrictKatex(s: string, label: string) {
  const stripped = s.replace(/\$\$([^$]+)\$\$/g, (_: string, expr: string) => {
    try {
      katex.renderToString(expr, { throwOnError: true, strict: false, displayMode: true });
    } catch (e: any) {
      throw new Error(`KaTeX block error in ${label}: "${expr}" -> ${e.message}`);
    }
    return ' ';
  });
  stripped.replace(/\$([^$]+)\$/g, (_: string, expr: string) => {
    try {
      katex.renderToString(expr, { throwOnError: true, strict: false, displayMode: false });
    } catch (e: any) {
      throw new Error(`KaTeX inline error in ${label}: "${expr}" -> ${e.message}`);
    }
    return ' ';
  });
}

describe('Hóa Học 11 Vanilla SPA (Giai đoạn 3)', () => {
  const ctx = loadHoahoc11();
  const DATA = ctx.CHEM11_DATA;
  const EQS = ctx.CHEM11_EQUATIONS;
  const FCS = ctx.CHEM11_FLASHCARDS;
  const DIAG = ctx.CHEM11_DIAGNOSTIC;
  const EXAMS = ctx.CHEM11_EXAMS;
  const E = ctx.CHEM11_ENGINE;
  const T = ctx.CHEM11_TOOLS;
  const L = ctx.CHEM11_LABS;

  it('contains zero decorative AI emojis, zero eval, and zero undefined CSS classes', () => {
    const css =
      fs.readFileSync(path.join(PUB_DIR, 'toan11', 'style.css'), 'utf8') +
      '\n' +
      fs.readFileSync(path.join(PUB_DIR, 'shared', 'print.css'), 'utf8');
    const defined = new Set([...css.matchAll(/\.([a-zA-Z_][a-zA-Z0-9_-]*)/g)].map((m) => m[1]));
    const missing: string[] = [];

    for (const file of ['data.js', 'engine.js', 'tools.js', 'labs.js', 'app.js', 'index.html']) {
      const code = fs.readFileSync(path.join(HH_DIR, file), 'utf8');
      expect(code, `emoji in ${file}`).not.toMatch(/[🚀✨🔥💡🎉🤖⚠️✏️🚩🎯👁️📸⚡📈]/u);
      expect(code, `eval in ${file}`).not.toMatch(/\beval\s*\(|new\s+Function\s*\(/);
      if (file !== 'data.js' && file !== 'engine.js') {
        for (const m of code.matchAll(/class=["']([^"']+)["']/g)) {
          for (const c of m[1].split(/\s+/)) {
            if (!c || /[+$?:(']/.test(c)) continue;
            if (!defined.has(c)) missing.push(`${c} -> ${file}`);
          }
        }
      }
    }
    expect(missing).toEqual([]);
  });

  it('has exact SGK structure, counts, unique IDs, and valid KaTeX', () => {
    expect(DATA.length).toBe(6);
    expect(DATA.map((c: any) => c.lessons.length)).toEqual([3, 6, 5, 4, 4, 3]);
    expect(DATA.reduce((s: number, c: any) => s + c.lessons.length, 0)).toBe(25);
    expect(FCS.length).toBeGreaterThanOrEqual(36);
    expect(EQS.groups.length).toBeGreaterThanOrEqual(6);
    expect(EQS.reagents.length).toBeGreaterThanOrEqual(9);
    expect(EQS.isomers.length).toBeGreaterThanOrEqual(8);
    expect(DIAG.length).toBe(18);
    expect(EXAMS.length).toBe(4);
    EXAMS.forEach((ex: any) => {
      expect(ex.questions.length).toBe(28);
      expect(ex.questions.filter((q: any) => q.type === 'mcq').length).toBe(18);
      expect(ex.questions.filter((q: any) => q.type === 'true_false').length).toBe(4);
      expect(ex.questions.filter((q: any) => q.type === 'short_answer').length).toBe(6);
    });

    const ids = new Set<string>();
    const checkId = (id: string, where: string) => {
      expect(id, `missing id in ${where}`).toBeTruthy();
      expect(ids.has(id), `duplicate id ${id} in ${where}`).toBe(false);
      ids.add(id);
    };
    DATA.forEach((ch: any) => {
      checkId(ch.id, 'chapter');
      ch.lessons.forEach((ls: any) => {
        checkId(ls.id, 'lesson');
        (ls.practice || []).forEach((q: any) => checkId(q.id, `practice:${ls.id}`));
      });
    });
    FCS.forEach((f: any) => checkId(f.id, 'flashcard'));
    DIAG.forEach((q: any) => checkId(q.id, 'diag'));
    EXAMS.forEach((ex: any) => {
      checkId(ex.id, 'exam');
      ex.questions.forEach((q: any) => checkId(q.id, `exam:${ex.id}`));
    });

    collectStrings(DATA).forEach((s, i) => assertStrictKatex(s, `DATA[${i}]`));
    collectStrings(EQS).forEach((s, i) => assertStrictKatex(s, `EQS[${i}]`));
    collectStrings(DIAG).forEach((s, i) => assertStrictKatex(s, `DIAG[${i}]`));
    collectStrings(EXAMS).forEach((s, i) => assertStrictKatex(s, `EXAMS[${i}]`));
  });

  it('procedural engine generates valid questions across all 16 cores & types', () => {
    expect(E.cores.length).toBe(16);
    const badText = (s: string) => /\bNaN\b|\bundefined\b|\bnull\b|\+\s*-\s*\d/.test(s);

    for (const core of E.cores) {
      for (const type of ['mcq', 'true_false', 'short_answer']) {
        const q = E.makeQuestion(core, type, 12345 + core.lv * 97, 't');
        expect(q, `${core.id}/${type} returned null`).not.toBeNull();
        expect(E.isValidQuestion(q), `${core.id}/${type} invalid`).toBe(true);
        expect(q.chapterId).toBe(core.ch);

        for (const s of collectStrings(q)) {
          expect(badText(s), `bad text in ${core.id}/${type}: ${s}`).toBe(false);
          assertStrictKatex(s, `${core.id}/${type}`);
        }
        if (type === 'short_answer') {
          expect(String(q.answer).length, `SA too long for ${core.id}: ${q.answer}`).toBeLessThanOrEqual(4);
        }
        if (type === 'mcq') {
          expect(new Set(q.options).size, `duplicate MCQ options in ${core.id}`).toBe(4);
        }
      }
    }

    const p = E.composePreset('E', 202611);
    expect(p).not.toBeNull();
    expect(p.code).toMatch(/^#HH11-[A-Z0-9]{6}$/);
    expect(p.questions.length).toBe(28);

    const p2 = E.composeFromCode(p.code);
    expect(p2).not.toBeNull();
    expect(p2.questions.map((q: any) => q.stem)).toEqual(p.questions.map((q: any) => q.stem));

    const batch = E.adaptiveBatch(5, { ch1: { ok: 4, total: 5 }, ch6: { ok: 0, total: 5 } });
    expect(batch.length).toBe(5);
    const rr = E.reroll(batch[0]);
    expect(rr).not.toBeNull();
    expect(E.isValidQuestion(rr)).toBe(true);
  });

  it('tools solvers and titration lab curve return exact expected values', () => {
    const f1 = T.analyzeFormula('Fe2(SO4)3');
    expect(f1.ok).toBe(true);
    expect(f1.M).toBeCloseTo(400, 3);

    const f2 = T.analyzeFormula('CuSO4.5H2O');
    expect(f2.ok).toBe(true);
    expect(f2.M).toBeCloseTo(250, 3);

    const f3 = T.analyzeFormula('C6H4(OH)CHO');
    expect(f3.ok).toBe(true);
    expect(f3.M).toBeCloseTo(122, 3);
    expect(f3.k).toBeCloseTo(5, 3);

    expect(T.balanceEquation('Cu + HNO3 -> Cu(NO3)2 + NO + H2O').coeffs).toEqual([3, 8, 3, 2, 4]);
    expect(T.balanceEquation('FeS2 + O2 -> Fe2O3 + SO2').coeffs).toEqual([4, 11, 2, 8]);
    expect(T.balanceEquation('KMnO4 + HCl -> KCl + MnCl2 + Cl2 + H2O').coeffs).toEqual([2, 16, 2, 2, 5, 8]);
    expect(T.balanceEquation('C2H5OH + O2 -> CO2 + H2O').coeffs).toEqual([1, 3, 2, 3]);

    expect(T.lookupIR(1715).length).toBeGreaterThanOrEqual(1);
    const ms = T.solveMS(40, 6.67, 53.33, 0, 60);
    expect(ms.ok).toBe(true);
    expect([ms.C, ms.H, ms.O, ms.k]).toEqual([2, 4, 2, 1]);

    const ph = T.solvePHMix(100, 0.1, 100, 0.08);
    expect(ph.ok).toBe(true);
    expect(ph.pH).toBeCloseTo(2, 2);

    const kc = T.solveKC('HI', 1, 50);
    expect(kc.ok).toBe(true);
    expect(kc.kc).toBeCloseTo(4, 3);

    expect(L.titrationPH(0)).toBeCloseTo(1, 2);
    expect(L.titrationPH(20)).toBeCloseTo(7, 2);
    expect(L.titrationPH(30)).toBeGreaterThan(12);
  });
});
