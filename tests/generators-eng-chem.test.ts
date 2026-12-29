import { describe, expect, it } from 'vitest';
import {
  canGenerateForPart,
  generateNewItemsForPart,
} from '@/subjects/anh11/data/part-generators';
import { checkEnglishRewrite } from '@/subjects/anh11/grading';
import {
  generateEnglishAutoMcqs,
  generateEnglishByCategory,
  generateEnglishStructuredExam,
  type EnglishGenCategory,
} from '@/subjects/anh11/data/generator';
import {
  MODEL_ESSAYS_11,
  NHOM1_MCQS,
  NHOM1_PV_EXAMPLES,
  NHOM1_QUICK_MAP,
} from '@/subjects/anh11/data/nhom1-extra';
import {
  generateChemByChapter,
  generateChemExam,
  type ChemGenChapter,
} from '@/subjects/hoa11/data/generator';

describe('Targeted per-category generators & Nhóm 1 complete content', () => {
  it('contains Nhóm 1 quick map (11), 22 PV examples, 10 MCQs, and 11 model essays (6 T4 + 5 T5)', () => {
    expect(NHOM1_QUICK_MAP).toHaveLength(11);
    expect(Object.keys(NHOM1_PV_EXAMPLES)).toHaveLength(22);
    expect(NHOM1_MCQS).toHaveLength(10);
    expect(MODEL_ESSAYS_11).toHaveLength(11);
    expect(MODEL_ESSAYS_11.filter((e) => e.topic === 'Topic 4: ASEAN')).toHaveLength(6);
    expect(MODEL_ESSAYS_11.filter((e) => e.topic === 'Topic 5: Global Warming')).toHaveLength(5);
  });

  it('generates Chemistry 11 strictly scoped to each individual chapter (ch0..ch6) and structured exam', () => {
    const chapters: Array<Exclude<ChemGenChapter, 'all'>> = [
      'ch0', 'ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6',
    ];
    for (const ch of chapters) {
      const batch = generateChemByChapter(ch, 5);
      expect(batch).toHaveLength(5);
      for (const q of batch) {
        expect(q.chapterId).toBe(ch);
        expect(q.opts).toHaveLength(4);
        expect(new Set(q.opts.map((o) => o.trim().toLowerCase())).size).toBe(4);
      }
    }

    const exam = generateChemExam('all-year');
    expect(exam.sections).toHaveLength(7);
    expect(exam.mcqs).toHaveLength(18);
    expect(exam.tfs).toHaveLength(4);
    expect(exam.shorts).toHaveLength(6);
  });

  it('generates English 11 strictly scoped to each category and structured 4-section exam', () => {
    const cats: Array<Exclude<EnglishGenCategory, 'all'>> = [
      'phrasal',
      'noun_clause',
      'relative_clause',
      'result_clause',
      'phonetics',
      'grammar_u456',
      'vocab',
    ];
    for (const cat of cats) {
      const batch = generateEnglishByCategory(cat, 4, cat === 'vocab' ? 4 : undefined);
      expect(batch.length).toBeGreaterThanOrEqual(4);
      for (const q of batch) {
        expect(q.opts).toHaveLength(4);
        expect(new Set(q.opts.map((o) => o.trim().toLowerCase())).size).toBe(4);
        expect(q.ans).toBeGreaterThanOrEqual(0);
        expect(q.ans).toBeLessThanOrEqual(3);
      }
    }

    const sections = generateEnglishStructuredExam(40);
    expect(sections).toHaveLength(4);
    expect(sections.reduce((sum, s) => sum + s.questions.length, 0)).toBe(40);

    const flat = generateEnglishAutoMcqs(12);
    expect(flat).toHaveLength(12);
  });

  it('creates genuinely new composed questions for every ENGLISH_PRACTICE_PARTS tab (p1..p8)', () => {
    const parts = ['p1', 'p2', 'p3', 'p4', 'p5', 'p_hk1', 'p_hk2a', 'p_hk2b', 'p6', 'p7', 'p8'];
    for (const part of parts) {
      expect(canGenerateForPart(part)).toBe(true);
      const batch = generateNewItemsForPart(part, 5);
      expect(batch.length).toBeGreaterThanOrEqual(3);
      for (const item of batch) {
        if (item.kind === 'mcq') {
          expect(item.data.opts).toHaveLength(4);
          expect(new Set(item.data.opts.map((o) => o.trim().toLowerCase())).size).toBe(4);
          expect(item.data.ans).toBeGreaterThanOrEqual(0);
          expect(item.data.ans).toBeLessThanOrEqual(3);
          expect(item.data.id.startsWith('en-gen-')).toBe(true);
        } else {
          expect(item.data.acceptedAnswers.length).toBeGreaterThanOrEqual(1);
          expect(
            checkEnglishRewrite(item.data.acceptedAnswers[0], item.data.acceptedAnswers).ok,
          ).toBe(true);
          expect(item.data.id.startsWith('en-gen-')).toBe(true);
        }
      }
    }
  });
});
