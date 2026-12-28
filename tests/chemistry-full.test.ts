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
});
