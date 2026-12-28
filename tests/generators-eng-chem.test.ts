import { describe, expect, it } from 'vitest';
import { generateEnglishAutoMcqs } from '@/subjects/anh11/data/generator';
import { generateChemExam, generateChemMcqBatch } from '@/subjects/hoa11/data/generator';

describe('Auto-generators for Hóa Học 11 and Tiếng Anh 11', () => {
  it('generates valid Chemistry 11 MCQs across multiple runs with 4 unique options', () => {
    for (let run = 0; run < 5; run++) {
      const batch = generateChemMcqBatch(18);
      expect(batch).toHaveLength(18);
      const generatedCount = batch.filter((q) => q.isGenerated).length;
      expect(generatedCount).toBeGreaterThanOrEqual(5);

      for (const q of batch) {
        expect(q.opts).toHaveLength(4);
        expect(new Set(q.opts.map((o) => o.trim().toLowerCase())).size).toBe(4);
        expect(q.ans).toBeGreaterThanOrEqual(0);
        expect(q.ans).toBeLessThanOrEqual(3);
        expect(q.exp.length).toBeGreaterThan(5);
      }
    }
  });

  it('generates all-year, full, and quick Chemistry 11 exams with exact structure', () => {
    const allYear = generateChemExam('all-year');
    expect(allYear.durationMinutes).toBe(45);
    expect(allYear.mcqs).toHaveLength(18);
    expect(allYear.tfs).toHaveLength(4);
    expect(allYear.shorts).toHaveLength(6);

    const quick = generateChemExam('quick');
    expect(quick.durationMinutes).toBe(15);
    expect(quick.mcqs).toHaveLength(10);
    expect(quick.tfs).toHaveLength(2);
    expect(quick.shorts).toHaveLength(4);
  });

  it('generates valid English 11 dynamic Vocab/Phrasal/Bank MCQs with 4 unique options', () => {
    for (let run = 0; run < 5; run++) {
      const batch = generateEnglishAutoMcqs(20);
      expect(batch).toHaveLength(20);
      const ids = new Set(batch.map((q) => q.id));
      expect(ids.size).toBe(20);

      for (const q of batch) {
        expect(q.opts).toHaveLength(4);
        expect(new Set(q.opts.map((o) => o.trim().toLowerCase())).size).toBe(4);
        expect(q.ans).toBeGreaterThanOrEqual(0);
        expect(q.ans).toBeLessThanOrEqual(3);
        expect(q.solution.rule.length).toBeGreaterThan(3);
      }
    }
  });
});
