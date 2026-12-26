import { describe, expect, it } from 'vitest';
import type { AttemptRecord } from '@/content/schemas';
import { computeMastery, getTopErrorReasons } from '@/lib/mastery';

function makeAttempt(overrides: Partial<AttemptRecord> = {}): AttemptRecord {
  return {
    questionId: 'q1',
    questionVersion: 1,
    topicId: 'c1-dddh',
    answer: 'B',
    isCorrect: true,
    isFirstAttempt: true,
    usedFullHintOrReveal: false,
    answeredAt: 1_700_000_000_000,
    ...overrides,
  };
}

describe('mastery rules', () => {
  it('returns insufficient data when fewer than 5 first attempts exist', () => {
    const res = computeMastery([makeAttempt({ questionId: 'q1' }), makeAttempt({ questionId: 'q2' })]);
    expect(res.status).toBe('insufficient');
    expect(res.label).toBe('Chưa đủ dữ liệu');
  });

  it('ignores non-first attempts, full-hint reveals, and outdated versions', () => {
    const attempts: AttemptRecord[] = [
      makeAttempt({ questionId: 'q1', isCorrect: true }),
      makeAttempt({ questionId: 'q2', isCorrect: true }),
      makeAttempt({ questionId: 'q3', isCorrect: true }),
      makeAttempt({ questionId: 'q4', isCorrect: true, usedFullHintOrReveal: true }), // not counted as right
      makeAttempt({ questionId: 'q5', isCorrect: false }),
      makeAttempt({ questionId: 'q5', isFirstAttempt: false, isCorrect: true }), // ignored
      makeAttempt({ questionId: 'q6', questionVersion: 1, isCorrect: false }), // outdated vs v2
    ];
    const res = computeMastery(attempts, { q6: 2 });
    // 5 valid attempts (q1..q5), 3 counted right -> 60%
    expect(res.attemptsCount).toBe(5);
    expect(res.correctCount).toBe(3);
    expect(res.percent).toBe(60);
    expect(res.status).toBe('needs_review');
  });

  it('ranks top error reasons within 30 days', () => {
    const now = 1_700_000_000_000;
    const reasons = getTopErrorReasons(
      [
        makeAttempt({ isCorrect: false, errorReason: 'doi-don-vi', answeredAt: now - 1000 }),
        makeAttempt({ isCorrect: false, errorReason: 'doi-don-vi', answeredAt: now - 2000 }),
        makeAttempt({ isCorrect: false, errorReason: 'bam-may', answeredAt: now - 3000 }),
        makeAttempt({ isCorrect: false, errorReason: 'doc-de', answeredAt: now - 40 * 86_400_000 }), // expired
      ],
      30,
      now,
    );
    expect(reasons[0]).toEqual({ reason: 'doi-don-vi', count: 2 });
    expect(reasons[1]).toEqual({ reason: 'bam-may', count: 1 });
    expect(reasons).toHaveLength(2);
  });
});
