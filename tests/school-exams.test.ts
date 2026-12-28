import { describe, expect, it } from 'vitest';
import { SCHOOL_EXAM_PACKS } from '@/subjects/anh11/data/school-exams';
import { checkEnglishRewrite } from '@/subjects/anh11/grading';

describe('School Exam Packs (Nhóm 1 & Nhóm 2: 6 full exams)', () => {
  it('contains all 6 packs with valid unique options, matching bijections, cloze blanks, phrasal verbs, and rewrites', () => {
    expect(SCHOOL_EXAM_PACKS).toHaveLength(6);

    for (const pack of SCHOOL_EXAM_PACKS) {
      for (const q of [...pack.pronunciation, ...pack.stress, ...pack.language]) {
        expect(q.opts).toHaveLength(4);
        expect(new Set(q.opts.map((o) => o.trim().toLowerCase())).size).toBe(4);
        expect(q.ans).toBeGreaterThanOrEqual(0);
        expect(q.ans).toBeLessThanOrEqual(3);
        expect(q.exp.length).toBeGreaterThan(5);
      }

      if (pack.cloze) {
        expect(pack.cloze.qs).toHaveLength(5);
        for (let i = 1; i <= 5; i++) {
          expect(pack.cloze.text).toContain(`(${i}) ___`);
        }
        for (const q of pack.cloze.qs) {
          expect(q.opts).toHaveLength(4);
          expect(new Set(q.opts.map((o) => o.trim().toLowerCase())).size).toBe(4);
        }
      }

      if (pack.reading) {
        expect(pack.reading.qs).toHaveLength(4);
        for (const q of pack.reading.qs) {
          expect(q.opts).toHaveLength(4);
          expect(new Set(q.opts.map((o) => o.trim().toLowerCase())).size).toBe(4);
        }
      }

      if (pack.matching) {
        expect([5, 10]).toContain(pack.matching.pairs.length);
        const letters = new Set(pack.matching.pairs.map((p) => p.letter));
        expect(letters.size).toBe(pack.matching.pairs.length);
        for (const p of pack.matching.pairs) {
          expect(p.definition.length).toBeGreaterThan(10);
        }
      }

      if (pack.phrasalFill) {
        expect(pack.phrasalFill.bank.length).toBeGreaterThanOrEqual(pack.phrasalFill.items.length);
        for (const item of pack.phrasalFill.items) {
          expect(item.ans.length).toBeGreaterThanOrEqual(1);
          expect(checkEnglishRewrite(item.ans[0], item.ans).ok).toBe(true);
        }
      }

      for (const set of pack.rewriteSets) {
        expect(set.items).toHaveLength(4);
        for (const item of set.items) {
          expect(item.ans.length).toBeGreaterThanOrEqual(1);
          expect(checkEnglishRewrite(item.ans[0], item.ans).ok).toBe(true);
        }
      }
    }
  });
});
