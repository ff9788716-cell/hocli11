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

function loadEngine() {
  const ctx: Record<string, any> = { console, Math, Date, Object, Array, Number, String, JSON, isFinite, parseInt };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(TOAN_DIR, 'engine.js'), 'utf8'), ctx, { filename: 'engine.js' });
  vm.runInContext(fs.readFileSync(path.join(TOAN_DIR, 'data.js'), 'utf8'), ctx, { filename: 'data.js' });
  return ctx;
}

function strings(v: unknown, out: string[] = []): string[] {
  if (typeof v === 'string') out.push(v);
  else if (Array.isArray(v)) v.forEach((x) => strings(x, out));
  else if (v && typeof v === 'object') Object.values(v).forEach((x) => strings(x, out));
  return out;
}

function strictKatex(s: string) {
  const rest = s.replace(/\$\$([\s\S]*?)\$\$/g, (_: string, e: string) => {
    katex.renderToString(e, { displayMode: true, throwOnError: true, strict: false });
    return '';
  });
  rest.replace(/\$([^$]+)\$/g, (_: string, e: string) => {
    katex.renderToString(e, { throwOnError: true, strict: false });
    return '';
  });
}

describe('Toán 11 procedural engine', () => {
  const ctx = loadEngine();
  const E = ctx.MATH11_ENGINE;
  const TYPES = ['mcq', 'true_false', 'short_answer'];

  it('simplifies fractions, roots and polynomials cleanly', () => {
    expect(E.simplifyFraction(4, 6)).toBe('\\frac{2}{3}');
    expect(E.simplifyFraction(-6, 3)).toBe('-2');
    expect(E.simplifyFraction(0, 5)).toBe('0');
    expect(E.simplifyFraction(3, -6)).toBe('-\\frac{1}{2}');
    expect(E.simplifySqrt(12)).toBe('2\\sqrt{3}');
    expect(E.simplifySqrt(9)).toBe('3');
    expect(E.simplifySqrt(7)).toBe('\\sqrt{7}');
    expect(E.formatPoly([1, -3, 0], 'x')).toBe('x^{2} - 3x');
    expect(E.formatPoly([-1, 0, 5], 'x')).toBe('-x^{2} + 5');
    expect(E.formatPoly([0, -2], 'x')).toBe('-2');
    expect(E.formatPoly([0, 0], 'x')).toBe('0');
  });

  it('reproduces exams exactly from a 6-character exam code', () => {
    const e1 = E.composePreset('K', 123456);
    expect(e1.code).toMatch(/^#T11-K[0-9A-Z]{5}$/);
    const e2 = E.composeFromCode(e1.code.toLowerCase());
    expect(JSON.stringify(e2.questions)).toBe(JSON.stringify(e1.questions));
    expect(E.composeFromCode('#T11-ZZZZZZ')).toBeNull();
    expect(E.composeFromCode('abc')).toBeNull();
    const a = E.composePreset('H', 777), b = E.composePreset('H', 778);
    expect(JSON.stringify(a.questions)).not.toBe(JSON.stringify(b.questions));
  });

  it('covers all 9 chapters with every question form', () => {
    const chs = new Set(E.cores.map((c: any) => c.ch));
    for (let i = 1; i <= 9; i++) expect(chs.has('ch' + i), 'ch' + i).toBe(true);
    for (const ch of Array.from(chs)) {
      for (const type of TYPES) {
        const q = E.generate({ type, ch });
        expect(q, `${ch} ${type}`).toBeTruthy();
        expect(q.chapterId).toBe(ch);
        expect(q.type).toBe(type);
      }
    }
  });

  it('every generator passes validity, strict KaTeX and clean-formatting checks across seeds', () => {
    let made = 0, tried = 0;
    for (const d of E.cores) {
      for (const type of TYPES) {
        let ok = 0;
        for (let s = 1; s <= 25; s++) {
          tried++;
          const q = E.makeQuestion(d, type, s * 7919 + 13);
          if (!q) continue;
          ok++; made++;
          expect(E.isValidQuestion(q), `${d.id} ${type} ${s}`).toBe(true);
          for (const str of strings(q)) {
            expect(/NaN|undefined|Infinity|\+ -|\*\*|&amp;/.test(str), `${d.id}: ${str}`).toBe(false);
            expect(/[\x08\x0c\r\t]/.test(str), `control char in ${d.id}`).toBe(false);
            if (q.tableHtml && str === q.tableHtml) strictKatex(str.replace(/<[^>]+>/g, ' '));
            else {
              expect(/<[a-z][^>]*>/i.test(str), `html in ${d.id}: ${str}`).toBe(false);
              strictKatex(str);
            }
          }
          if (type === 'short_answer') expect(String(q.answer).replace('.', ',').length).toBeLessThanOrEqual(4);
          if (type === 'mcq') expect(new Set(q.options).size).toBe(4);
          if (type === 'true_false') {
            expect(q.statements.map((x: any) => x.label).join('')).toBe('abcd');
            const t = q.statements.filter((x: any) => x.answer).length;
            expect(t >= 1 && t <= 3).toBe(true);
          }
        }
        expect(ok, `${d.id} ${type} produced no question`).toBeGreaterThan(10);
      }
    }
    expect(made / tried).toBeGreaterThan(0.9);
  }, 60000);

  it('smart distractors are all different from the correct answer and explained', () => {
    for (const d of E.cores) {
      const q = E.makeQuestion(d, 'mcq', 4242);
      if (!q) continue;
      expect(q.trap).toContain('Phương án nhiễu');
      expect(q.explanation).toContain('Chọn đáp án ' + 'ABCD'[q.answer]);
    }
  });

  it('assembles every preset with the right structure, unique ids and no clash with the static bank', () => {
    const bank = new Set<string>();
    ctx.MATH11_DATA.forEach((c: any) => c.questions.forEach((q: any) => bank.add(q.id)));
    ctx.MATH11_EXAMS_90.forEach((e: any) => e.questions.forEach((q: any) => bank.add(q.id)));
    const want: Record<string, number[]> = { A: [6, 1, 3], B: [8, 2, 4], C: [8, 2, 4], D: [8, 2, 4], E: [8, 2, 4], F: [8, 2, 4], G: [12, 4, 6], H: [12, 4, 6], I: [12, 4, 6], J: [12, 4, 6], K: [12, 4, 6] };
    for (const L of Object.keys(want)) {
      for (const seed of [11, 2026, 99999]) {
        const ex = E.composePreset(L, seed);
        const cnt = [0, 0, 0];
        const ids = new Set<string>();
        ex.questions.forEach((q: any) => {
          cnt[TYPES.indexOf(q.type)]++;
          ids.add(q.id);
          expect(bank.has(q.id)).toBe(false);
        });
        expect(cnt, `${L} ${seed}`).toEqual(want[L]);
        expect(ids.size).toBe(ex.questions.length);
        const scope = E.PRESETS[L].chapters;
        const extra = E.PRESETS[L].extra || [];
        ex.questions.forEach((q: any) => expect(scope.concat(extra)).toContain(q.chapterId));
      }
    }
  });

  it('custom matrix honours chapters, counts and level', () => {
    const ex = E.composeCustom({ chapters: ['ch5', 'ch9'], mcq: 3, tf: 1, sa: 2, lv: 'hard', minutes: 30, seed: 5150 });
    expect(ex.questions.length).toBe(6);
    ex.questions.forEach((q: any) => expect(['ch5', 'ch9']).toContain(q.chapterId));
    expect(E.composeCustom({ chapters: ['ch5', 'ch9'], mcq: 3, tf: 1, sa: 2, lv: 'hard', seed: 5150 }).questions.map((q: any) => q.id))
      .toEqual(ex.questions.map((q: any) => q.id));
  });

  it('reroll keeps the same problem type with brand-new numbers, adaptive batch favours weak chapters', () => {
    const q = E.generate({ type: 'mcq', kind: 'c9_chain' });
    const r = E.reroll(q);
    expect(r.genKind).toBe('c9_chain');
    expect(r.type).toBe('mcq');
    expect(r.id).not.toBe(q.id);
    const stats: Record<string, any> = {};
    for (let i = 1; i <= 9; i++) stats['ch' + i] = { ok: 10, total: 10 };
    stats.ch5 = { ok: 0, total: 20 };
    let ch5 = 0;
    for (let i = 0; i < 40; i++) E.adaptiveBatch(5, stats).forEach((x: any) => { if (x.chapterId === 'ch5') ch5++; });
    expect(ch5 / 200).toBeGreaterThan(0.3);
  });
});
