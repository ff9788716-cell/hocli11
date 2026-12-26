import { describe, expect, it } from 'vitest';
import { SEED_QUESTIONS } from '@/content/seed-questions';
import { computeTrueFalsePoints, gradeExam, gradeQuestion } from '@/lib/grading';

describe('grading engine', () => {
  it('scores true/false using default ladder scale (0, 0.1, 0.25, 0.5, 1.0)', () => {
    expect(computeTrueFalsePoints(0, 1, 'bac_thang')).toBe(0);
    expect(computeTrueFalsePoints(1, 1, 'bac_thang')).toBe(0.1);
    expect(computeTrueFalsePoints(2, 1, 'bac_thang')).toBe(0.25);
    expect(computeTrueFalsePoints(3, 1, 'bac_thang')).toBe(0.5);
    expect(computeTrueFalsePoints(4, 1, 'bac_thang')).toBe(1.0);
  });

  it('scores true/false evenly when tfScoring = "deu"', () => {
    expect(computeTrueFalsePoints(1, 1, 'deu')).toBe(0.25);
    expect(computeTrueFalsePoints(2, 1, 'deu')).toBe(0.5);
    expect(computeTrueFalsePoints(3, 1, 'deu')).toBe(0.75);
    expect(computeTrueFalsePoints(4, 1, 'deu')).toBe(1.0);
  });

  it('grades multiple_choice, short_answer (comma & dot), and essay rubric', () => {
    const mc = SEED_QUESTIONS.find((q) => q.id === 'c1-b01-q004')!;
    expect(gradeQuestion(mc, mc.correctAnswer).earned).toBe(0.25);
    expect(gradeQuestion(mc, 'A').earned).toBe(0);

    const sa = SEED_QUESTIONS.find((q) => q.id === 'c2-b12-q003')!;
    expect(gradeQuestion(sa, '1,5').isCorrect).toBe(true);
    expect(gradeQuestion(sa, '1.5').isCorrect).toBe(true);
    expect(gradeQuestion(sa, '2,5').isCorrect).toBe(false);

    const essay = SEED_QUESTIONS.find((q) => q.type === 'essay')!;
    const partial = gradeQuestion(essay, { '1a': true, '1b': true, '1c': false });
    expect(partial.earned).toBe(1.0);
    expect(partial.isCorrect).toBe(false);
    const full = gradeQuestion(essay, { '1a': true, '1b': true, '1c': true });
    expect(full.earned).toBe(1.5);
    expect(full.isCorrect).toBe(true);
  });

  it('separates machineScore and selfGradedScore in gradeExam', () => {
    const tf = SEED_QUESTIONS.find((q) => q.type === 'true_false')!;
    const essay = SEED_QUESTIONS.find((q) => q.type === 'essay')!;
    const res = gradeExam([tf, essay], {
      [tf.id]: [false, true, true, false], // 3/4 correct -> 0.5 in bac_thang
      [essay.id]: { '1a': true, '1b': false, '1c': true }, // 1.0 self-graded
    });
    expect(res.machineScore).toBe(0.5);
    expect(res.selfGradedScore).toBe(1.0);
    expect(res.totalScore).toBe(1.5);
  });
});
