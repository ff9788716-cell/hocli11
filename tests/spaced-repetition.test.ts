import { describe, expect, it } from 'vitest';
import { computeNextSrsRecord, getDueSrsRecords, getSrsIntervals } from '@/lib/spaced-repetition';

describe('spaced-repetition shrinking by exam date', () => {
  it('shrinks review intervals as exam approaches', () => {
    expect(getSrsIntervals(null)).toEqual([1, 3, 7, 14]);
    expect(getSrsIntervals(20)).toEqual([1, 3, 7, 14]);
    expect(getSrsIntervals(10)).toEqual([1, 2, 5, 9]);
    expect(getSrsIntervals(5)).toEqual([1, 2, 4]);
    expect(getSrsIntervals(2)).toEqual([0.5, 1, 2]);
  });

  it('resets interval step to 0 when wrong and advances when right', () => {
    const nowMs = Date.UTC(2026, 11, 26, 12, 0, 0); // 2026-12-26 19:00 UTC+7
    const wrong = computeNextSrsRecord({
      questionId: 'q1',
      questionVersion: 1,
      isCorrect: false,
      examDateIso: '2026-12-28', // 2 days left -> [0.5, 1, 2]
      nowMs,
    });
    expect(wrong.intervalStep).toBe(0);
    expect(wrong.dueAt - nowMs).toBe(0.5 * 86_400_000);

    const right = computeNextSrsRecord({
      questionId: 'q1',
      questionVersion: 1,
      previous: wrong,
      isCorrect: true,
      examDateIso: '2026-12-28',
      nowMs,
    });
    expect(right.intervalStep).toBe(1);
    expect(right.dueAt - nowMs).toBe(1 * 86_400_000);
  });

  it('filters out outdated question versions from due queue', () => {
    const now = 1_700_000_000_000;
    const due = getDueSrsRecords(
      [
        { questionId: 'q1', questionVersion: 1, intervalStep: 0, dueAt: now - 1000, lastResult: 'wrong', updatedAt: now - 2000 },
        { questionId: 'q2', questionVersion: 1, intervalStep: 0, dueAt: now - 1000, lastResult: 'wrong', updatedAt: now - 2000 },
      ],
      { q1: 2, q2: 1 },
      now,
    );
    expect(due.map((r) => r.questionId)).toEqual(['q2']);
  });
});
