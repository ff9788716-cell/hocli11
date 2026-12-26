import type { SrsRecord } from '@/content/schemas';
import { computeDaysUntilExam } from './env-detect';

const DAY_MS = 86_400_000;

/**
 * Interval ladder adapts dynamically to days remaining before exam (UTC+7):
 * - > 14 days (or unset): [1, 3, 7, 14]
 * - 8–14 days:            [1, 2, 5, 9]
 * - 4–7 days:             [1, 2, 4]
 * - <= 3 days:            [0.5, 1, 2]
 */
export function getSrsIntervals(daysUntilExam: number | null): number[] {
  if (daysUntilExam === null || daysUntilExam > 14) return [1, 3, 7, 14];
  if (daysUntilExam >= 8) return [1, 2, 5, 9];
  if (daysUntilExam >= 4) return [1, 2, 4];
  return [0.5, 1, 2];
}

export function computeNextSrsRecord(input: {
  questionId: string;
  questionVersion: number;
  previous?: SrsRecord;
  isCorrect: boolean;
  examDateIso?: string;
  nowMs?: number;
}): SrsRecord {
  const nowMs = input.nowMs ?? Date.now();
  const daysLeft = input.examDateIso ? computeDaysUntilExam(input.examDateIso, new Date(nowMs)) : null;
  const intervals = getSrsIntervals(daysLeft);

  if (!input.isCorrect) {
    const firstInterval = intervals[0];
    return {
      questionId: input.questionId,
      questionVersion: input.questionVersion,
      intervalStep: 0,
      dueAt: Math.round(nowMs + firstInterval * DAY_MS),
      lastResult: 'wrong',
      updatedAt: nowMs,
    };
  }

  const prevStep =
    input.previous && input.previous.questionVersion === input.questionVersion
      ? input.previous.intervalStep
      : 0;
  const nextStep = Math.min(prevStep + 1, intervals.length - 1);
  const days = intervals[nextStep];

  return {
    questionId: input.questionId,
    questionVersion: input.questionVersion,
    intervalStep: nextStep,
    dueAt: Math.round(nowMs + days * DAY_MS),
    lastResult: 'right',
    updatedAt: nowMs,
  };
}

export function getDueSrsRecords(
  records: SrsRecord[],
  currentVersions: Record<string, number>,
  nowMs = Date.now(),
): SrsRecord[] {
  return records
    .filter((r) => {
      const latestVer = currentVersions[r.questionId];
      if (typeof latestVer === 'number' && r.questionVersion < latestVer) return false;
      return r.dueAt <= nowMs;
    })
    .sort((a, b) => a.dueAt - b.dueAt);
}
