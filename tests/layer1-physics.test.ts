import katex from 'katex';
import { describe, expect, it } from 'vitest';
import { FORMULAS } from '@/content/formulas';
import { ALL_BUILTIN_QUESTIONS } from '@/content/question-bank';
import { SAMPLE_LESSONS } from '@/content/sample-lessons';
import { gradeQuestion } from '@/lib/grading';
import { formatNumberVN } from '@/lib/number-parse';
import { verifyParametricQuestion } from '@/lib/parametric-engine';
import { INDEPENDENT_SOLVERS, answersMatch } from '../scripts/independent-solvers';

function collectStrings(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') out.push(value);
  else if (Array.isArray(value)) value.forEach((v) => collectStrings(v, out));
  else if (value && typeof value === 'object') Object.values(value).forEach((v) => collectStrings(v, out));
  return out;
}

describe('Layer 1 Physics Re-solver, Strict KaTeX & Semantic Consistency', () => {
  it('independently re-solves 100% of short_answer, true_false, essay, and parametric questions', () => {
    let checked = 0;
    for (const q of ALL_BUILTIN_QUESTIONS) {
      if (q.id.startsWith('gen-')) {
        expect(verifyParametricQuestion(q), `Parametric mismatch on ${q.id}`).toBe(true);
        checked++;
        continue;
      }
      const solver = INDEPENDENT_SOLVERS[q.id];
      if (q.type === 'short_answer' || q.type === 'true_false' || q.type === 'essay') {
        expect(solver, `Missing independent solver for ${q.id} (${q.type})`).toBeTypeOf('function');
      }
      if (solver) {
        const computed = solver();
        expect(answersMatch(computed, q.correctAnswer), `Mismatch on ${q.id}`).toBe(true);
        checked++;
      }
    }
    expect(checked).toBeGreaterThanOrEqual(300);
  });

  it('passes strict KaTeX parsing (trust: false) across all 34 formulas, 34 lessons, and 301 questions', () => {
    const parse = (tex: string, displayMode: boolean, label: string) => {
      expect(() =>
        katex.renderToString(tex, { displayMode, throwOnError: true, trust: false, strict: 'ignore' }),
        `KaTeX error in ${label}: ${tex}`,
      ).not.toThrow();
    };

    for (const f of FORMULAS) {
      parse(f.latex, true, f.id);
      (f.derived ?? []).forEach((d) => parse(d, true, f.id));
      f.symbols.forEach((s) => parse(s.symbol, false, f.id));
    }

    for (const obj of [...SAMPLE_LESSONS, ...ALL_BUILTIN_QUESTIONS]) {
      for (const s of collectStrings(obj)) {
        for (const m of s.matchAll(/\$\$([^$]+)\$\$|\$([^$]+)\$/g)) {
          parse(m[1] ?? m[2], Boolean(m[1]), obj.id);
        }
      }
    }
  });

  it('maintains semantic consistency across MC/TF explanations, SA inputs, and essay rubrics', () => {
    for (const q of ALL_BUILTIN_QUESTIONS) {
      if (q.type === 'multiple_choice' && q.options) {
        for (const o of q.options) {
          const startsOk = /^Đúng\b/i.test(o.explanation.trim());
          if (o.key === q.correctAnswer) expect(startsOk, `${q.id} ${o.key}`).toBe(true);
          else expect(startsOk, `${q.id} ${o.key}`).toBe(false);
        }
      }
      if (q.type === 'true_false' && q.statements) {
        for (const st of q.statements) {
          if (st.answer) expect(/^Đúng\b/i.test(st.explanation.trim()), `${q.id} ${st.key}`).toBe(true);
          else expect(/^Sai\b/i.test(st.explanation.trim()), `${q.id} ${st.key}`).toBe(true);
        }
      }
      if (q.type === 'short_answer') {
        const vn = formatNumberVN(Number(q.correctAnswer), q.rounding?.decimals ?? 2);
        expect(gradeQuestion(q, vn).isCorrect, `${q.id} VN=${vn}`).toBe(true);
        expect(gradeQuestion(q, vn.replace(',', '.')).isCorrect, `${q.id} DOT`).toBe(true);
      }
      if (q.type === 'essay') {
        const sum = (q.rubric ?? []).reduce((s, r) => s + r.points, 0);
        expect(sum, `${q.id} rubric`).toBeCloseTo(1.5, 6);
      }
    }
  });
});
