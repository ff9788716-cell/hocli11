import { BackupFileSchema, type BackupFile } from '@/content/schemas';
import { getSetting, setSetting, type VatLi11DB } from './db';

export type RestoreMode = 'merge' | 'overwrite';

export async function exportBackup(database: VatLi11DB, appVersion = '0.1.0'): Promise<BackupFile> {
  const [attempts, srsQueue, flashcardSrs, notes, bookmarks, examHistory, customQuestions] =
    await Promise.all([
      database.attempts.toArray(),
      database.srsQueue.toArray(),
      database.flashcardSrs.toArray(),
      database.notes.toArray(),
      database.bookmarks.toArray(),
      database.examResults.toArray(),
      database.customQuestions.toArray(),
    ]);

  const examDate = await getSetting(database, 'examDate');
  const tfScoring = (await getSetting(database, 'tfScoring')) === 'deu' ? 'deu' : 'bac_thang';
  const rawTheme = await getSetting(database, 'theme');
  const theme = rawTheme === 'light' || rawTheme === 'dark' ? rawTheme : 'system';
  const rawScale = Number((await getSetting(database, 'fontScale')) ?? '1');
  const fontScale = Number.isFinite(rawScale) && rawScale > 0 ? rawScale : 1;

  return {
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    appVersion,
    settings: { examDate, theme, fontScale, tfScoring },
    attempts,
    srsQueue,
    flashcardSrs,
    notes,
    bookmarks,
    examHistory,
    customQuestions,
  };
}

export async function importBackup(
  database: VatLi11DB,
  rawJson: string,
  mode: RestoreMode,
): Promise<{ ok: true; counts: { attempts: number; notes: number; bookmarks: number } } | { ok: false; error: string }> {
  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: 'File sao lưu không phải JSON hợp lệ.' };
  }

  const check = BackupFileSchema.safeParse(parsedJson);
  if (!check.success) {
    const first = check.error.issues[0];
    return { ok: false, error: `Cấu trúc file sao lưu không khớp: ${first.path.join('.')} (${first.message})` };
  }

  const data = check.data;

  await database.transaction(
    'rw',
    [
      database.attempts,
      database.srsQueue,
      database.flashcardSrs,
      database.notes,
      database.bookmarks,
      database.examResults,
      database.customQuestions,
      database.settings,
    ],
    async () => {
      if (mode === 'overwrite') {
        await Promise.all([
          database.attempts.clear(),
          database.srsQueue.clear(),
          database.flashcardSrs.clear(),
          database.notes.clear(),
          database.bookmarks.clear(),
          database.examResults.clear(),
          database.customQuestions.clear(),
        ]);

        if (data.attempts.length) {
          await database.attempts.bulkAdd(data.attempts.map(({ id: _omit, ...rest }) => rest));
        }
        if (data.srsQueue.length) await database.srsQueue.bulkPut(data.srsQueue);
        if (data.flashcardSrs.length) await database.flashcardSrs.bulkPut(data.flashcardSrs);
        if (data.notes.length) await database.notes.bulkPut(data.notes);
        if (data.bookmarks.length) await database.bookmarks.bulkPut(data.bookmarks);
        if (data.examHistory.length) await database.examResults.bulkPut(data.examHistory);
        if (data.customQuestions.length) await database.customQuestions.bulkPut(data.customQuestions);
      } else {
        // Merge: keep newest record by updatedAt / answeredAt, avoid duplicate attempts
        const existingAttempts = await database.attempts.toArray();
        const attemptKey = (a: { questionId: string; answeredAt: number; questionVersion: number }) =>
          `${a.questionId}@v${a.questionVersion}@${a.answeredAt}`;
        const existingKeys = new Set(existingAttempts.map(attemptKey));
        const toAdd = data.attempts
          .filter((a) => !existingKeys.has(attemptKey(a)))
          .map(({ id: _omit, ...rest }) => rest);
        if (toAdd.length) await database.attempts.bulkAdd(toAdd);

        for (const s of data.srsQueue) {
          const cur = await database.srsQueue.get(s.questionId);
          if (!cur || s.updatedAt > cur.updatedAt) await database.srsQueue.put(s);
        }
        for (const f of data.flashcardSrs) {
          const cur = await database.flashcardSrs.get(f.formulaId);
          if (!cur || f.updatedAt > cur.updatedAt) await database.flashcardSrs.put(f);
        }
        for (const n of data.notes) {
          const cur = await database.notes.get(n.questionId);
          if (!cur || n.updatedAt > cur.updatedAt) await database.notes.put(n);
        }
        for (const b of data.bookmarks) {
          const cur = await database.bookmarks.get(b.questionId);
          if (!cur) await database.bookmarks.put(b);
        }
        for (const r of data.examHistory) {
          const cur = await database.examResults.get(r.sessionId);
          if (!cur || r.submittedAt > cur.submittedAt) await database.examResults.put(r);
        }
        for (const q of data.customQuestions) {
          const cur = await database.customQuestions.get(q.id);
          if (!cur || q.version > cur.version) await database.customQuestions.put(q);
        }
      }

      if (data.settings.examDate !== undefined) await setSetting(database, 'examDate', data.settings.examDate);
      await setSetting(database, 'theme', data.settings.theme);
      await setSetting(database, 'fontScale', String(data.settings.fontScale));
      await setSetting(database, 'tfScoring', data.settings.tfScoring);
    },
  );

  return {
    ok: true,
    counts: {
      attempts: data.attempts.length,
      notes: data.notes.length,
      bookmarks: data.bookmarks.length,
    },
  };
}
