import { describe, expect, it } from 'vitest';
import { FULL_CURRICULUM } from '@/content/curriculum';
import { FORMULAS } from '@/content/formulas';
import { ALL_BUILTIN_QUESTIONS, PRACTICE_QUESTIONS } from '@/content/question-bank';
import { SAMPLE_LESSONS } from '@/content/sample-lessons';
import { QuestionFigureSchema } from '@/content/schemas';

describe('Full-year coverage (Option 1 polish)', () => {
  it('provides 34/34 full 7-step lessons with valid warmup, practice, and formula links', () => {
    const lessonIds = new Set(SAMPLE_LESSONS.map((l) => l.id));
    const qIds = new Set(ALL_BUILTIN_QUESTIONS.map((q) => q.id));
    const fIds = new Set(FORMULAS.map((f) => f.id));

    for (const ch of FULL_CURRICULUM) {
      for (const meta of ch.lessons) {
        expect(lessonIds.has(meta.id), `Missing 7-step lesson ${meta.id}`).toBe(true);
      }
    }

    for (const l of SAMPLE_LESSONS) {
      for (const wid of l.warmupIds) expect(qIds.has(wid), `Missing warmup ${wid} in ${l.id}`).toBe(true);
      for (const pid of l.practiceIds) expect(qIds.has(pid), `Missing practice ${pid} in ${l.id}`).toBe(true);
      for (const fid of l.formulaAnatomyIds) expect(fIds.has(fid), `Missing formula ${fid} in ${l.id}`).toBe(true);
    }
  });

  it('covers all 7 Chặng 0 foundation modules with practice questions', () => {
    const ch0 = FULL_CURRICULUM.find((c) => c.id === 'ch0')!;
    for (const mod of ch0.lessons) {
      const count = PRACTICE_QUESTIONS.filter((q) => q.topicId === mod.topicId).length;
      expect(count, `Chặng 0 module ${mod.id} needs >= 2 questions`).toBeGreaterThanOrEqual(2);
    }
  });

  it('exercises all 7 QuestionFigure kinds across real lessons and questions', () => {
    const usedKinds = new Set<string>();
    for (const q of ALL_BUILTIN_QUESTIONS) {
      if (q.figure) {
        QuestionFigureSchema.parse(q.figure);
        usedKinds.add(q.figure.kind);
      }
    }
    for (const l of SAMPLE_LESSONS) {
      for (const c of l.cards) {
        if (c.figure) {
          QuestionFigureSchema.parse(c.figure);
          usedKinds.add(c.figure.kind);
        }
      }
    }
    expect(usedKinds).toEqual(new Set(['xt', 'vx', 'ux', 'song-dung', 'giao-thoa', 'young', 'mach-dien']));
  });
});
