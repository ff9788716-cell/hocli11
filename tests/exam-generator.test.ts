import { describe, expect, it } from 'vitest';
import {
  ALL_BUILTIN_QUESTIONS,
  EXAM_ONLY_QUESTIONS,
  MOCK_EXAM_CONFIGS,
  PRACTICE_QUESTIONS,
} from '../src/content/question-bank';
import { buildExamFromConfig, getQuestionCompletionState } from '../src/lib/exam-generator';
import { gradeExam } from '../src/lib/grading';

describe('Question bank & Matrix Exam Generator', () => {
  it('separates practice pool and 80 exam-only questions (HK1 + HK2) cleanly', () => {
    expect(EXAM_ONLY_QUESTIONS.length).toBe(80);
    expect(PRACTICE_QUESTIONS.length).toBeGreaterThanOrEqual(200);
    expect(PRACTICE_QUESTIONS.every((q) => !q.examPoolOnly)).toBe(true);
    expect(EXAM_ONLY_QUESTIONS.every((q) => q.examPoolOnly === true)).toBe(true);
  });

  it('builds all 4 official configs (HK1 & HK2) with exact 20 questions, 10.0đ, 4B/3H/3VD, 0 warnings', () => {
    expect(MOCK_EXAM_CONFIGS.map((c) => c.id)).toEqual([
      'giua-ki-1-2026',
      'cuoi-ki-1-2026',
      'giua-ki-2-2026',
      'cuoi-ki-2-2026',
    ]);
    for (const cfg of MOCK_EXAM_CONFIGS) {
      const built = buildExamFromConfig(cfg, ALL_BUILTIN_QUESTIONS);
      expect(built.questions).toHaveLength(20);
      expect(built.totalPoints).toBe(10);
      expect(built.levelBreakdown).toEqual({ biet: 4, hieu: 3, van_dung: 3 });
      expect(built.warnings).toEqual([]);
      // Every picked item must be from that exam's dedicated examOnly pool
      expect(built.questions.every((q) => q.examPoolOnly && q.id.includes(cfg.id))).toBe(true);
    }
  });

  it('reports partial ("Làm dở") state for true_false with 1..3 answered statements', () => {
    const tf = EXAM_ONLY_QUESTIONS.find((q) => q.type === 'true_false')!;
    expect(getQuestionCompletionState(tf, undefined)).toBe('empty');
    expect(getQuestionCompletionState(tf, [null, null, null, null])).toBe('empty');
    expect(getQuestionCompletionState(tf, [true, null, null, null])).toBe('partial');
    expect(getQuestionCompletionState(tf, [true, false, true, null])).toBe('partial');
    expect(getQuestionCompletionState(tf, [true, false, true, false])).toBe('done');
  });

  it('separates machineScore (max 7.0) and selfGradedScore (max 3.0) when grading a full exam', () => {
    const cfg = MOCK_EXAM_CONFIGS.find((c) => c.id === 'cuoi-ki-1-2026')!;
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

  it('emits warnings and falls back gracefully when a custom pool lacks exact slots', () => {
    const cfg = MOCK_EXAM_CONFIGS[0];
    const tinyPool = PRACTICE_QUESTIONS.slice(0, 6);
    const built = buildExamFromConfig(cfg, tinyPool);
    expect(built.warnings.length).toBeGreaterThan(0);
    expect(built.questions.length).toBeLessThanOrEqual(tinyPool.length);
  });
});
