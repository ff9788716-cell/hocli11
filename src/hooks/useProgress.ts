import { useCallback, useEffect, useState } from 'react';
import type { AttemptRecord, ErrorReason, SrsRecord } from '@/content/schemas';
import { computeStreakFromDays, db, getSetting } from '@/lib/db';
import { computeMastery, getTopErrorReasons, type MasterySummary } from '@/lib/mastery';
import { getDueSrsRecords } from '@/lib/spaced-repetition';
import { ALL_BUILTIN_QUESTIONS } from '@/content/question-bank';

export interface ProgressSnapshot {
  loading: boolean;
  attempts: AttemptRecord[];
  srsQueue: SrsRecord[];
  dueIds: string[];
  bookmarkedIds: Set<string>;
  notesMap: Record<string, string>;
  streakDays: number;
  overallMastery: MasterySummary;
  chapterMastery: Record<string, MasterySummary>;
  topErrorReasons: { reason: ErrorReason; count: number }[];
  reload: () => Promise<void>;
}

const CURRENT_VERSIONS: Record<string, number> = Object.fromEntries(
  ALL_BUILTIN_QUESTIONS.map((q) => [q.id, q.version]),
);

export function useProgress(): ProgressSnapshot {
  const [loading, setLoading] = useState(true);
  const [attempts, setAttempts] = useState<AttemptRecord[]>([]);
  const [srsQueue, setSrsQueue] = useState<SrsRecord[]>([]);
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());
  const [notesMap, setNotesMap] = useState<Record<string, string>>({});
  const [streakDays, setStreakDays] = useState(0);

  const reload = useCallback(async () => {
    const [attRows, srsRows, bmRows, noteRows, studyDaysRaw] = await Promise.all([
      db.attempts.toArray(),
      db.srsQueue.toArray(),
      db.bookmarks.toArray(),
      db.notes.toArray(),
      getSetting(db, 'studyDays'),
    ]);

    setAttempts(attRows);
    setSrsQueue(srsRows);
    setBookmarkedIds(new Set(bmRows.map((b) => b.questionId)));
    setNotesMap(Object.fromEntries(noteRows.map((n) => [n.questionId, n.text])));

    let days: string[] = [];
    if (studyDaysRaw) {
      try {
        const parsed = JSON.parse(studyDaysRaw);
        if (Array.isArray(parsed)) days = parsed.filter((x): x is string => typeof x === 'string');
      } catch {
        days = [];
      }
    }
    setStreakDays(computeStreakFromDays(days));
    setLoading(false);
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const dueIds = getDueSrsRecords(srsQueue, CURRENT_VERSIONS).map((r) => r.questionId);
  const overallMastery = computeMastery(attempts, CURRENT_VERSIONS);
  const chapterMastery: Record<string, MasterySummary> = {};
  for (const ch of ['ch0', 'ch1', 'ch2', 'ch3', 'ch4']) {
    chapterMastery[ch] = computeMastery(
      attempts.filter((a) => a.chapter === ch || a.topicId.startsWith(ch.replace('ch', 'c'))),
      CURRENT_VERSIONS,
    );
  }
  const topErrorReasons = getTopErrorReasons(attempts);

  return {
    loading,
    attempts,
    srsQueue,
    dueIds,
    bookmarkedIds,
    notesMap,
    streakDays,
    overallMastery,
    chapterMastery,
    topErrorReasons,
    reload,
  };
}
