// @ts-expect-error no @types/node in repo
import fs from 'node:fs';
// @ts-expect-error no @types/node in repo
import path from 'node:path';
// @ts-expect-error no @types/node in repo
import vm from 'node:vm';
import { describe, expect, it } from 'vitest';

// @ts-expect-error no @types/node in repo
const EN_DIR = path.resolve(__dirname, '..', 'public', 'tienganh11');
// @ts-expect-error no @types/node in repo
const PUB_DIR = path.resolve(__dirname, '..', 'public');

function loadEng11() {
  const ctx: Record<string, any> = {
    console, Math, Date, Object, Array, Number, String, Boolean, RegExp, JSON,
    parseFloat, parseInt, isFinite, isNaN,
    setTimeout, clearTimeout, setInterval, clearInterval
  };
  ctx.globalThis = ctx;
  ctx.window = undefined;
  vm.createContext(ctx);
  for (const file of ['data.js', 'engine.js', 'tools.js', 'studio.js']) {
    vm.runInContext(fs.readFileSync(path.join(EN_DIR, file), 'utf8'), ctx, { filename: file });
  }
  return ctx;
}

describe('Tiếng Anh 11 Vanilla SPA (Giai đoạn 4)', () => {
  const ctx = loadEng11();
  const DATA = ctx.ENG11_DATA;
  const VOCAB = ctx.ENG11_VOCAB;
  const GRAMMAR = ctx.ENG11_GRAMMAR;
  const STUDIO = ctx.ENG11_STUDIO_DATA;
  const DIAG = ctx.ENG11_DIAGNOSTIC;
  const EXAMS = ctx.ENG11_EXAMS;
  const E = ctx.ENG11_ENGINE;
  const T = ctx.ENG11_TOOLS;

  it('contains zero decorative AI emojis, zero eval, and zero undefined CSS classes', () => {
    const css =
      fs.readFileSync(path.join(PUB_DIR, 'toan11', 'style.css'), 'utf8') +
      '\n' +
      fs.readFileSync(path.join(PUB_DIR, 'shared', 'print.css'), 'utf8');
    const defined = new Set([...css.matchAll(/\.([a-zA-Z_][a-zA-Z0-9_-]*)/g)].map((m) => m[1]));
    const missing: string[] = [];

    for (const file of ['data.js', 'engine.js', 'tools.js', 'studio.js', 'app.js', 'index.html']) {
      const code = fs.readFileSync(path.join(EN_DIR, file), 'utf8');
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

  it('has exact 10 Units + 4 Reviews, rich vocab/studio, 18 diag, 4x40 exams & unique IDs', () => {
    expect(DATA.length).toBe(14);
    expect(DATA.filter((x: any) => x.kind === 'unit').length).toBe(10);
    expect(DATA.filter((x: any) => x.kind === 'review').length).toBe(4);
    expect(VOCAB.items.length).toBeGreaterThanOrEqual(250);
    expect(VOCAB.irregulars.length).toBeGreaterThanOrEqual(60);
    expect(GRAMMAR.writingGuides.length).toBe(10);
    expect(STUDIO.readings.length).toBe(10);
    expect(STUDIO.listenings.length).toBe(10);
    expect(DIAG.length).toBe(18);
    expect(EXAMS.length).toBe(4);
    EXAMS.forEach((ex: any) => {
      expect(ex.questions.length).toBe(40);
      const secs = new Set(ex.questions.map((q: any) => q.section.split(' ')[0]));
      expect(secs.has('1.')).toBe(true);
      expect(secs.has('2.')).toBe(true);
      expect(secs.has('3.')).toBe(true);
      expect(secs.has('4A.')).toBe(true);
      expect(secs.has('4B.')).toBe(true);
    });

    const ids = new Set<string>();
    const checkId = (id: string, where: string) => {
      expect(id, `missing id in ${where}`).toBeTruthy();
      expect(ids.has(id), `duplicate id ${id} in ${where}`).toBe(false);
      ids.add(id);
    };
    DATA.forEach((it: any) => {
      checkId(it.id, 'syllabus');
      (it.practice || []).forEach((q: any) => checkId(q.id, `practice:${it.id}`));
    });
    VOCAB.items.forEach((v: any) => checkId(v.id, 'vocab'));
    DIAG.forEach((q: any) => checkId(q.id, 'diag'));
    EXAMS.forEach((ex: any) => {
      checkId(ex.id, 'exam');
      ex.questions.forEach((q: any) => checkId(q.id, `exam:${ex.id}`));
    });
  });

  it('procedural engine generates valid items across all 16 cores, codes & contractions', () => {
    expect(E.cores.length).toBe(16);
    for (const core of E.cores) {
      const q = E.makeQuestion(core, core.id === 'rewrite_10' ? 'rewrite' : 'mcq', 20261 + core.id.length, 't');
      expect(q, `${core.id} returned null`).not.toBeNull();
      expect(E.isValidQuestion(q), `${core.id} invalid`).toBe(true);
    }

    const p = E.composePreset('E', 202611);
    expect(p).not.toBeNull();
    expect(p.code).toMatch(/^#TA11-[A-Z0-9]{6}$/);
    expect(p.questions.length).toBe(40);

    const p2 = E.composeFromCode(p.code);
    expect(p2).not.toBeNull();
    expect(p2.questions.map((q: any) => q.stem)).toEqual(p.questions.map((q: any) => q.stem));

    expect(E.normalizeEngAnswer("Don't worry!")).toBe(E.normalizeEngAnswer('do not worry'));
    expect(E.normalizeEngAnswer("won't stop")).toBe(E.normalizeEngAnswer('will not stop'));
    expect(E.checkRewrite("It's important — you shouldn't wait.", ["It's important you should not wait"])).toBe(true);

    const batch = E.adaptiveBatch(5, { u1: { ok: 5, total: 5 }, u9: { ok: 0, total: 5 } });
    expect(batch.length).toBe(5);
    const rr = E.reroll(batch[0]);
    expect(rr).not.toBeNull();
    expect(E.isValidQuestion(rr)).toBe(true);
  });

  it('tools lookupWord (exact & stemmed) and checkWriting work accurately', () => {
    const exact = T.lookupWord('nutrient');
    expect(exact.length).toBeGreaterThanOrEqual(1);
    expect(exact[0].word.toLowerCase()).toBe('nutrient');

    const stemmed = T.lookupWord('nutrients');
    expect(stemmed.length).toBeGreaterThanOrEqual(1);
    expect(stemmed[0].word.toLowerCase()).toBe('nutrient');

    const w = T.checkWriting('i think students must to sleep early.   however, many do not.', 10, 30);
    expect(w.words).toBe(11);
    expect(w.links).toBeGreaterThanOrEqual(1);
    expect(w.inRange).toBe(true);
    expect(w.issues.length).toBeGreaterThanOrEqual(3);
  });
});
