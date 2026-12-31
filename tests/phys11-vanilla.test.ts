// @ts-expect-error no @types/node in repo
import fs from 'node:fs';
// @ts-expect-error no @types/node in repo
import path from 'node:path';
// @ts-expect-error no @types/node in repo
import vm from 'node:vm';
import katex from 'katex';
import { describe, expect, it } from 'vitest';

// @ts-expect-error no @types/node in repo
const VL_DIR = path.resolve(__dirname, '..', 'public', 'vatli11');

function loadVatli11() {
  const ctx: Record<string, any> = {
    console, Math, Date, Object, Array, Number, String, Boolean, RegExp, JSON,
    parseFloat, parseInt, isFinite, isNaN,
    setTimeout, clearTimeout, setInterval, clearInterval
  };
  ctx.globalThis = ctx;
  ctx.window = undefined;
  vm.createContext(ctx);
  for (const file of ['data.js', 'engine.js', 'tools.js', 'labs.js']) {
    vm.runInContext(fs.readFileSync(path.join(VL_DIR, file), 'utf8'), ctx, { filename: file });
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
  const blockRe = /\$\$([^$]+)\$\$/g;
  const stripped = s.replace(blockRe, (_: string, expr: string) => {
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

describe('Vật Lí 11 Vanilla SPA (Giai đoạn 2)', () => {
  const ctx = loadVatli11();
  const DATA = ctx.PHYS11_DATA;
  const FORMULAS = ctx.PHYS11_FORMULAS;
  const DIAG = ctx.PHYS11_DIAGNOSTIC;
  const EXAMS = ctx.PHYS11_EXAMS;
  const E = ctx.PHYS11_ENGINE;
  const T = ctx.PHYS11_TOOLS;
  const L = ctx.PHYS11_LABS;

  it('contains zero decorative AI emojis and zero eval/new Function calls', () => {
    for (const file of ['data.js', 'engine.js', 'tools.js', 'labs.js', 'app.js', 'index.html']) {
      const code = fs.readFileSync(path.join(VL_DIR, file), 'utf8');
      expect(code, `emoji in ${file}`).not.toMatch(/[🚀✨🔥💡🎉🤖⚠️✏️🚩🎯👁️📸⚡📈]/u);
      expect(code, `eval in ${file}`).not.toMatch(/\beval\s*\(|new\s+Function\s*\(/);
    }
  });

  it('has exact SGK structure, counts, unique IDs, and valid KaTeX', () => {
    expect(DATA.length).toBe(4);
    expect(DATA.map((c: any) => c.lessons.length)).toEqual([7, 8, 6, 5]);
    const totalLessons = DATA.reduce((s: number, c: any) => s + c.lessons.length, 0);
    expect(totalLessons).toBe(26);
    expect(FORMULAS.length).toBe(36);
    expect(DIAG.length).toBe(18);
    expect(EXAMS.length).toBe(4);
    EXAMS.forEach((ex: any) => {
      expect(ex.questions.length).toBe(22);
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
    FORMULAS.forEach((f: any) => checkId(f.id, 'formula'));
    DIAG.forEach((q: any) => checkId(q.id, 'diag'));
    EXAMS.forEach((ex: any) => {
      checkId(ex.id, 'exam');
      ex.questions.forEach((q: any) => checkId(q.id, `exam:${ex.id}`));
    });

    collectStrings(DATA).forEach((s, i) => assertStrictKatex(s, `DATA[${i}]`));
    collectStrings(FORMULAS).forEach((s, i) => assertStrictKatex(s, `FORMULAS[${i}]`));
    collectStrings(DIAG).forEach((s, i) => assertStrictKatex(s, `DIAG[${i}]`));
    collectStrings(EXAMS).forEach((s, i) => assertStrictKatex(s, `EXAMS[${i}]`));
  });

  it('procedural engine generates valid questions across all cores & types', () => {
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
    expect(p.code).toMatch(/^#VL11-[A-Z0-9]{6}$/);
    expect(p.questions.length).toBe(22);

    const p2 = E.composeFromCode(p.code);
    expect(p2).not.toBeNull();
    expect(p2.questions.map((q: any) => q.stem)).toEqual(p.questions.map((q: any) => q.stem));

    const batch = E.adaptiveBatch(5, { ch1: { ok: 4, total: 5 }, ch2: { ok: 0, total: 5 } });
    expect(batch.length).toBe(5);
    const rr = E.reroll(batch[0]);
    expect(rr).not.toBeNull();
    expect(E.isValidQuestion(rr)).toBe(true);
  });

  it('tools solvers and lab spectrum helper return exact expected values', () => {
    expect(T.convertSI(500, 'n', 'u')).toBeCloseTo(0.5, 6);
    expect(T.convertSI(2, 'M', 'k')).toBeCloseTo(2000, 6);

    const shm = T.solveSHM(5, 4, 0.2, 3);
    expect(shm.ok).toBe(true);
    expect(shm.vmax).toBeCloseTo(20, 6);
    expect(shm.v).toBeCloseTo(16, 6);
    expect(shm.a).toBeCloseTo(-48, 6);
    expect(shm.Wd + shm.Wt).toBeCloseTo(shm.W, 6);

    const yg = T.solveYoung(600, 1, 2, 3.6);
    expect(yg.ok).toBe(true);
    expect(yg.iMm).toBeCloseTo(1.2, 6);
    expect(yg.k).toBeCloseTo(3, 6);
    expect(yg.color).toBe('Cam');

    expect(T.combineRC('R', 'parallel', '6, 12, 4').eq).toBeCloseTo(2, 6);
    expect(T.combineRC('C', 'series', '6, 12, 4').eq).toBeCloseTo(2, 6);
    expect(T.combineRC('C', 'parallel', '6, 4').eq).toBeCloseTo(10, 6);

    const cc = T.solveCircuit(12, 2, 2);
    expect(cc.ok).toBe(true);
    expect(cc.I).toBeCloseTo(3, 6);
    expect(cc.PN).toBeCloseTo(cc.Pmax, 6);
    expect(cc.H).toBeCloseTo(50, 6);

    for (let nm = 380; nm <= 760; nm += 10) {
      const rgb = L.wavelengthToRgb(nm);
      expect(rgb.length).toBe(3);
      rgb.forEach((v: number) => {
        expect(v).toBeGreaterThanOrEqual(0);
        expect(v).toBeLessThanOrEqual(255);
      });
    }
  });
});
