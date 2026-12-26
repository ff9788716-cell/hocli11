import type { AttemptRecord, ErrorReason } from '@/content/schemas';

export type MasteryStatus = 'insufficient' | 'needs_review' | 'pass' | 'solid';

export interface MasterySummary {
  attemptsCount: number;
  correctCount: number;
  percent: number | null;
  status: MasteryStatus;
  label: string;
}

/**
 * Mastery rules (section 2.5.C):
 * - Count ONLY first attempts (isFirstAttempt === true)
 * - Correct answers AFTER opening full hint/solution do NOT count as mastered
 * - Ignore attempts for outdated question versions when currentVersions is given
 * - Fewer than 5 valid attempts -> "Chưa đủ dữ liệu"
 * - < 70%: Cần ôn thêm | 70-84%: Đạt | >= 85%: Vững
 */
export function computeMastery(
  attempts: AttemptRecord[],
  currentVersions?: Record<string, number>,
): MasterySummary {
  const valid = attempts.filter((a) => {
    if (!a.isFirstAttempt) return false;
    if (currentVersions) {
      const latestVer = currentVersions[a.questionId];
      if (typeof latestVer === 'number' && a.questionVersion < latestVer) return false;
    }
    return true;
  });

  const attemptsCount = valid.length;
  const correctCount = valid.filter((a) => a.isCorrect && !a.usedFullHintOrReveal).length;

  if (attemptsCount < 5) {
    return {
      attemptsCount,
      correctCount,
      percent: null,
      status: 'insufficient',
      label: 'Chưa đủ dữ liệu',
    };
  }

  const percent = Math.round((correctCount / attemptsCount) * 100);
  if (percent >= 85) {
    return { attemptsCount, correctCount, percent, status: 'solid', label: 'Vững' };
  }
  if (percent >= 70) {
    return { attemptsCount, correctCount, percent, status: 'pass', label: 'Đạt' };
  }
  return { attemptsCount, correctCount, percent, status: 'needs_review', label: 'Cần ôn thêm' };
}

export function getTopErrorReasons(
  attempts: AttemptRecord[],
  days = 30,
  nowMs = Date.now(),
): { reason: ErrorReason; count: number }[] {
  const cutoff = nowMs - days * 86_400_000;
  const counts = new Map<ErrorReason, number>();

  for (const a of attempts) {
    if (a.answeredAt < cutoff || a.isCorrect || !a.errorReason) continue;
    counts.set(a.errorReason, (counts.get(a.errorReason) ?? 0) + 1);
  }

  return Array.from(counts.entries())
    .map(([reason, count]) => ({ reason, count }))
    .sort((a, b) => b.count - a.count);
}
