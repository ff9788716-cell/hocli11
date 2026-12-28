import { describe, expect, it } from 'vitest';
import { parseChemTokens } from '@/subjects/hoa11/components/ChemText';
import {
  HOA11_CHAINS,
  HOA11_EQUATION_GROUPS,
  HOA11_ESSAY_SOLUTIONS,
  HOA11_FLASHCARDS,
  HOA11_MCQS,
  HOA11_OXIDATION_SCALES,
  HOA11_SHORT_QUESTIONS,
  HOA11_TF_QUESTIONS,
  HOA11_THEORY_CARDS,
  calcChemistryTfPoints,
  normalizeChemNumber,
} from '@/subjects/hoa11/data/chemistry';
import {
  HOA11_ALL_LESSONS,
  HOA11_CHAPTERS,
  TOTAL_HOA11_LESSONS_COUNT,
  getChemLessonById,
  getChemLessonsByChapter,
} from '@/subjects/hoa11/data/syllabus-hk2';
import {
  getChemChainHint,
  getChemEssayHint,
  getChemMcqHint,
  getChemShortHint,
  getChemTfHint,
  getGeneratedChemHint,
} from '@/subjects/hoa11/data/hints';
import { getSubjectFromPath, resolveActiveSubject } from '@/subjects/registry';

describe('Chemistry 11 (hoa11) full dataset and helpers', () => {
  it('contains exact source counts for flashcards, oxidation scales, theory cards, chains, equations, and essay solutions', () => {
    expect(HOA11_FLASHCARDS).toHaveLength(16);
    expect(new Set(HOA11_FLASHCARDS.map((f) => f.id)).size).toBe(16);
    expect(HOA11_OXIDATION_SCALES).toHaveLength(2);
    expect(HOA11_OXIDATION_SCALES[0].steps).toHaveLength(7);
    expect(HOA11_OXIDATION_SCALES[1].steps).toHaveLength(4);
    expect(HOA11_THEORY_CARDS).toHaveLength(4);
    expect(HOA11_CHAINS).toHaveLength(2);
    expect(HOA11_CHAINS[0].eqs).toHaveLength(5);
    expect(HOA11_CHAINS[1].eqs).toHaveLength(5);
    expect(HOA11_EQUATION_GROUPS).toHaveLength(2);
    expect(HOA11_EQUATION_GROUPS[0].eqs).toHaveLength(8);
    expect(HOA11_EQUATION_GROUPS[1].eqs).toHaveLength(16);
    expect(HOA11_ESSAY_SOLUTIONS).toHaveLength(3);
  });

  it('contains 50 MCQs with unique 4 options and valid answer indices', () => {
    expect(HOA11_MCQS).toHaveLength(50);
    expect(new Set(HOA11_MCQS.map((q) => q.id)).size).toBe(50);
    for (const q of HOA11_MCQS) {
      expect(q.opts).toHaveLength(4);
      expect(new Set(q.opts.map((o) => o.trim().toLowerCase())).size).toBe(4);
      expect(q.ans).toBeGreaterThanOrEqual(0);
      expect(q.ans).toBeLessThanOrEqual(3);
      expect(q.exp.length).toBeGreaterThan(10);
    }
  });

  it('contains 4 True/False questions (4 statements each) and accurate MOET stepped scoring', () => {
    expect(HOA11_TF_QUESTIONS).toHaveLength(4);
    for (const q of HOA11_TF_QUESTIONS) {
      expect(q.items).toHaveLength(4);
      expect(q.items.map((it) => it.k)).toEqual(['a', 'b', 'c', 'd']);
    }
    expect(calcChemistryTfPoints(0)).toBe(0);
    expect(calcChemistryTfPoints(1)).toBe(0.1);
    expect(calcChemistryTfPoints(2)).toBe(0.25);
    expect(calcChemistryTfPoints(3)).toBe(0.5);
    expect(calcChemistryTfPoints(4)).toBe(1.0);
  });

  it('contains 8 short-answer questions and normalizes decimal commas', () => {
    expect(HOA11_SHORT_QUESTIONS).toHaveLength(8);
    expect(normalizeChemNumber(' 2,04 ')).toBe('2.04');
    expect(normalizeChemNumber('180')).toBe('180');
    expect(HOA11_SHORT_QUESTIONS.find((q) => q.id === 3)?.ans).toBe('180');
    expect(HOA11_SHORT_QUESTIONS.find((q) => q.id === 4)?.ans).toBe('2.04');
  });

  it('routes /hoa and shared paths properly in registry', () => {
    expect(getSubjectFromPath('/hoa')).toBe('hoa11');
    expect(getSubjectFromPath('/hoa/ly-thuyet')).toBe('hoa11');
    expect(getSubjectFromPath('/hoa/thi')).toBe('hoa11');
    expect(resolveActiveSubject('/vui', 'hoa11')).toBe('hoa11');
    expect(resolveActiveSubject('/toi', 'hoa11')).toBe('hoa11');
    expect(resolveActiveSubject('/de-cuong', 'hoa11')).toBe('hoa11');
    expect(resolveActiveSubject('/anh', 'hoa11')).toBe('anh11');
    expect(resolveActiveSubject('/', 'hoa11')).toBe('vatli11');
  });

  it('parses only safe chemistry markup tags and leaves unknown tags as plain text', () => {
    const nested = parseChemTokens('<b>H<sub>2</sub>SO<sub>4</sub></b>');
    expect(nested).toEqual([
      {
        tag: 'b',
        children: [
          'H',
          { tag: 'sub', children: ['2'] },
          'SO',
          { tag: 'sub', children: ['4'] },
        ],
      },
    ]);

    const unsafe = parseChemTokens('SO<sub>2</sub> <script>alert(1)</script>');
    expect(unsafe).toEqual([
      'SO',
      { tag: 'sub', children: ['2'] },
      ' <script>alert(1)</script>',
    ]);
  });

  it('contains complete full-year SGK Hóa Học 11 KNTT syllabus (Chặng 0 + 6 chapters, 30 lessons)', () => {
    expect(HOA11_CHAPTERS).toHaveLength(7);
    expect(TOTAL_HOA11_LESSONS_COUNT).toBe(30);
    expect(HOA11_ALL_LESSONS).toHaveLength(30);
    expect(new Set(HOA11_ALL_LESSONS.map((l) => l.id)).size).toBe(30);

    // Chặng 0: 5 foundation lessons; Chapters 1-6: 25 SGK lessons (Bài 1..25)
    expect(getChemLessonsByChapter('ch0')).toHaveLength(5);
    expect(getChemLessonsByChapter('ch1')).toHaveLength(3);
    expect(getChemLessonsByChapter('ch2')).toHaveLength(6);
    expect(getChemLessonsByChapter('ch3')).toHaveLength(5);
    expect(getChemLessonsByChapter('ch4')).toHaveLength(4);
    expect(getChemLessonsByChapter('ch5')).toHaveLength(4);
    expect(getChemLessonsByChapter('ch6')).toHaveLength(3);

    expect(getChemLessonById('b6')?.title).toContain('oxygen');
    expect(getChemLessonById('b25')?.isReview).toBe(true);
    expect(getChemLessonById('missing')).toBeUndefined();

    for (const lesson of HOA11_ALL_LESSONS) {
      expect(lesson.objectives.length).toBeGreaterThanOrEqual(1);
      expect(lesson.sections.length).toBeGreaterThanOrEqual(1);
      expect(lesson.summaryTip.length).toBeGreaterThan(10);

      for (const mcq of [lesson.warmup, ...lesson.quickChecks]) {
        expect(mcq.opts).toHaveLength(4);
        expect(new Set(mcq.opts.map((o) => o.trim().toLowerCase())).size).toBe(4);
        expect(mcq.ans).toBeGreaterThanOrEqual(0);
        expect(mcq.ans).toBeLessThanOrEqual(3);
        expect(mcq.exp.length).toBeGreaterThan(5);
      }
    }
  });

  it('provides non-empty pedagogical hints for all Chemistry MCQs, TF, Short, Essay, Chain, and generated questions', () => {
    for (const q of HOA11_MCQS) {
      expect(getChemMcqHint(q).length).toBeGreaterThan(10);
    }
    for (const tf of HOA11_TF_QUESTIONS) {
      expect(getChemTfHint(tf.id).length).toBeGreaterThan(10);
    }
    for (const sh of HOA11_SHORT_QUESTIONS) {
      expect(getChemShortHint(sh.id).length).toBeGreaterThan(10);
    }
    for (const es of HOA11_ESSAY_SOLUTIONS) {
      expect(getChemEssayHint(es.id).length).toBeGreaterThan(10);
    }
    for (const ch of HOA11_CHAINS) {
      for (let i = 0; i < ch.eqs.length; i++) {
        expect(getChemChainHint(ch.id, i).length).toBeGreaterThan(10);
      }
    }
    expect(getGeneratedChemHint('Chương 4 · Hydrocarbon').length).toBeGreaterThan(10);
  });
});
