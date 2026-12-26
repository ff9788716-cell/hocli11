import { describe, expect, it } from 'vitest';
import { FORMULAS } from '@/content/formulas';
import { ALL_BUILTIN_QUESTIONS, MOCK_EXAM_CONFIGS, PRACTICE_QUESTIONS } from '@/content/question-bank';
import { SAMPLE_LESSONS } from '@/content/sample-lessons';
import { buildExamFromConfig } from '@/lib/exam-generator';
import { gradeExam } from '@/lib/grading';

describe('Stage 6 HK2 content coverage & physics checks', () => {
  it('covers all Ch.3 and Ch.4 topics in practice questions and formulas', () => {
    const ch3Topics = ['c3-coulomb', 'c3-dien-truong', 'c3-dien-truong-deu', 'c3-the-nang-dien', 'c3-dien-the', 'c3-tu-dien'];
    const ch4Topics = ['c4-cuong-do', 'c4-dien-tro', 'c4-nguon-dien', 'c4-cong-suat'];

    const practiceTopics = new Set(PRACTICE_QUESTIONS.map((q) => q.topicId));
    const formulaTopics = new Set(FORMULAS.map((f) => f.topicId));

    for (const t of [...ch3Topics, ...ch4Topics]) {
      expect(practiceTopics.has(t), `missing practice topic ${t}`).toBe(true);
      expect(formulaTopics.has(t), `missing formula topic ${t}`).toBe(true);
    }

    expect(FORMULAS.filter((f) => f.chapter === 'ch3')).toHaveLength(8);
    expect(FORMULAS.filter((f) => f.chapter === 'ch4')).toHaveLength(8);
  });

  it('includes 4 HK2 7-step lessons with interactive simulations and valid references', () => {
    const ids = SAMPLE_LESSONS.map((l) => l.id);
    expect(ids).toContain('c3-b16');
    expect(ids).toContain('c3-b17');
    expect(ids).toContain('c3-b21');
    expect(ids).toContain('c4-b24');

    expect(SAMPLE_LESSONS.find((l) => l.id === 'c3-b17')?.phenomenon.simId).toBe('dien-truong');
    expect(SAMPLE_LESSONS.find((l) => l.id === 'c4-b24')?.phenomenon.simId).toBe('mach-dien');
  });

  it('grades cuoi-ki-2-2026 with exact 7,0 machine + 3,0 self-graded split', () => {
    const cfg = MOCK_EXAM_CONFIGS.find((c) => c.id === 'cuoi-ki-2-2026')!;
    const built = buildExamFromConfig(cfg, ALL_BUILTIN_QUESTIONS);
    const answers: Record<string, unknown> = {};
    for (const q of built.questions) {
      if (q.type === 'essay') {
        answers[q.id] = Object.fromEntries((q.rubric ?? []).map((r) => [r.label, true]));
      } else {
        answers[q.id] = q.correctAnswer;
      }
    }
    const res = gradeExam(built.questions, answers, { tfScoring: 'bac_thang' });
    expect(res.machineScore).toBe(7);
    expect(res.selfGradedScore).toBe(3);
    expect(res.totalScore).toBe(10);
  });
});
