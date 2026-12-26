import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { exportBackup, importBackup } from '@/lib/backup';
import {
  VatLi11DB,
  computeStreakFromDays,
  recordQuestionAttempt,
  saveNote,
  toggleBookmark,
} from '@/lib/db';

describe('Dexie DB & backup merge/overwrite', () => {
  it('stores attempts, bookmarks, notes, and exports/imports cleanly', async () => {
    const db1 = new VatLi11DB(`test-db1-${Math.random()}`);
    await recordQuestionAttempt(db1, {
      questionId: 'c1-b01-q004',
      questionVersion: 1,
      topicId: 'c1-dddh',
      chapter: 'ch1',
      answer: 'A',
      isCorrect: false,
      usedFullHintOrReveal: false,
      errorReason: 'doc-de',
      answeredAt: 1_700_000_000_000,
    });
    await toggleBookmark(db1, 'c1-b01-q004');
    await saveNote(db1, 'c1-b01-q004', 'Nhớ chia đôi quỹ đạo L');

    const backup = await exportBackup(db1);
    expect(backup.schemaVersion).toBe(1);
    expect(backup.attempts).toHaveLength(1);
    expect(backup.attempts[0].isFirstAttempt).toBe(true);
    expect(backup.srsQueue).toHaveLength(1);
    expect(backup.notes).toHaveLength(1);
    expect(backup.bookmarks).toHaveLength(1);

    const db2 = new VatLi11DB(`test-db2-${Math.random()}`);
    const mergeRes = await importBackup(db2, JSON.stringify(backup), 'merge');
    expect(mergeRes.ok).toBe(true);
    expect(await db2.attempts.count()).toBe(1);
    expect(await db2.notes.get('c1-b01-q004')).toMatchObject({ text: 'Nhớ chia đôi quỹ đạo L' });

    // Importing same backup again in merge mode does not duplicate attempts
    await importBackup(db2, JSON.stringify(backup), 'merge');
    expect(await db2.attempts.count()).toBe(1);

    await db1.delete();
    await db2.delete();
  });

  it('computes study streak accurately across UTC+7 dates', () => {
    const now = new Date('2026-12-26T13:00:00Z'); // 2026-12-26 20:00 VN
    expect(computeStreakFromDays(['2026-12-24', '2026-12-25', '2026-12-26'], now)).toBe(3);
    expect(computeStreakFromDays(['2026-12-24', '2026-12-25'], now)).toBe(2);
    expect(computeStreakFromDays(['2026-12-20'], now)).toBe(0);
  });
});
