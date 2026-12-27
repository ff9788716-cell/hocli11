import Dexie, { type Table } from 'dexie';
import type {
  AttemptRecord,
  BookmarkRecord,
  ExamResult,
  ExamSession,
  FlashcardSrsRecord,
  NoteRecord,
  Question,
  SrsRecord,
  StudyGuideDeck,
  TfScoringMode,
} from '@/content/schemas';
import { computeNextSrsRecord } from './spaced-repetition';

export interface SettingRecord {
  key: string;
  value: string;
}

export class VatLi11DB extends Dexie {
  attempts!: Table<AttemptRecord, number>;
  srsQueue!: Table<SrsRecord, string>;
  flashcardSrs!: Table<FlashcardSrsRecord, string>;
  notes!: Table<NoteRecord, string>;
  bookmarks!: Table<BookmarkRecord, string>;
  examSessions!: Table<ExamSession, string>;
  examResults!: Table<ExamResult, string>;
  customQuestions!: Table<Question, string>;
  studyGuides!: Table<StudyGuideDeck, string>;
  settings!: Table<SettingRecord, string>;

  constructor(dbName = 'vatli11_kntt_db') {
    super(dbName);
    this.version(1).stores({
      attempts: '++id, questionId, topicId, answeredAt, [questionId+questionVersion]',
      srsQueue: 'questionId, dueAt, questionVersion',
      flashcardSrs: 'formulaId, dueAt',
      notes: 'questionId, updatedAt',
      bookmarks: 'questionId, createdAt',
      examSessions: 'id, configId, submittedAt',
      examResults: 'sessionId, configId, submittedAt',
      customQuestions: 'id, chapter, topicId, type',
      settings: 'key',
    });
    this.version(2).stores({
      attempts: '++id, questionId, topicId, answeredAt, [questionId+questionVersion]',
      srsQueue: 'questionId, dueAt, questionVersion',
      flashcardSrs: 'formulaId, dueAt',
      notes: 'questionId, updatedAt',
      bookmarks: 'questionId, createdAt',
      examSessions: 'id, configId, submittedAt',
      examResults: 'sessionId, configId, submittedAt',
      customQuestions: 'id, chapter, topicId, type',
      studyGuides: 'id, chapter, updatedAt',
      settings: 'key',
    });
  }
}

export const db = new VatLi11DB();

export function getVnDateKey(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

export function computeStreakFromDays(studyDays: string[], now = new Date()): number {
  const unique = new Set(studyDays);
  if (!unique.size) return 0;

  let streak = 0;
  let cursor = new Date(now);
  const todayKey = getVnDateKey(cursor);
  if (!unique.has(todayKey)) {
    cursor = new Date(cursor.getTime() - 86_400_000);
    if (!unique.has(getVnDateKey(cursor))) return 0;
  }

  while (unique.has(getVnDateKey(cursor))) {
    streak++;
    cursor = new Date(cursor.getTime() - 86_400_000);
  }
  return streak;
}

export async function getSetting(database: VatLi11DB, key: string): Promise<string | undefined> {
  const row = await database.settings.get(key);
  return row?.value;
}

export async function setSetting(database: VatLi11DB, key: string, value: string): Promise<void> {
  await database.settings.put({ key, value });
}

export async function getTfScoringMode(database: VatLi11DB = db): Promise<TfScoringMode> {
  const val = await getSetting(database, 'tfScoring');
  return val === 'deu' ? 'deu' : 'bac_thang';
}

export async function recordStudyDayIfQualified(database: VatLi11DB, nowMs = Date.now()): Promise<void> {
  const todayKey = getVnDateKey(new Date(nowMs));
  const startOfDayGuess = nowMs - 24 * 3_600_000;
  const recent = await database.attempts.where('answeredAt').aboveOrEqual(startOfDayGuess).toArray();
  const todayCount = recent.filter((a) => getVnDateKey(new Date(a.answeredAt)) === todayKey).length;
  if (todayCount < 5) return;

  const raw = await getSetting(database, 'studyDays');
  let days: string[] = [];
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) days = parsed.filter((x): x is string => typeof x === 'string');
    } catch {
      days = [];
    }
  }
  if (!days.includes(todayKey)) {
    days.push(todayKey);
    await setSetting(database, 'studyDays', JSON.stringify(days.slice(-180)));
  }
}

export async function recordQuestionAttempt(
  database: VatLi11DB,
  input: Omit<AttemptRecord, 'id' | 'isFirstAttempt'> & { examDateIso?: string },
): Promise<AttemptRecord> {
  const existing = await database.attempts
    .where('[questionId+questionVersion]')
    .equals([input.questionId, input.questionVersion])
    .count();
  const isFirstAttempt = existing === 0;

  const record: AttemptRecord = {
    questionId: input.questionId,
    questionVersion: input.questionVersion,
    topicId: input.topicId,
    chapter: input.chapter,
    answer: input.answer,
    isCorrect: input.isCorrect,
    scoreEarned: input.scoreEarned,
    isFirstAttempt,
    usedFullHintOrReveal: input.usedFullHintOrReveal,
    errorReason: input.errorReason,
    answeredAt: input.answeredAt,
  };

  const id = await database.attempts.add(record);
  record.id = id;

  // Update SRS queue on wrong answer or existing review item
  const prevSrs = await database.srsQueue.get(input.questionId);
  if (!input.isCorrect || prevSrs) {
    const nextSrs = computeNextSrsRecord({
      questionId: input.questionId,
      questionVersion: input.questionVersion,
      previous: prevSrs,
      isCorrect: input.isCorrect,
      examDateIso: input.examDateIso,
      nowMs: input.answeredAt,
    });
    await database.srsQueue.put(nextSrs);
  }

  await recordStudyDayIfQualified(database, input.answeredAt);
  return record;
}

export async function updateAttemptErrorReason(
  database: VatLi11DB,
  attemptId: number,
  errorReason: AttemptRecord['errorReason'],
): Promise<void> {
  await database.attempts.update(attemptId, { errorReason });
}

export async function toggleBookmark(database: VatLi11DB, questionId: string): Promise<boolean> {
  const exists = await database.bookmarks.get(questionId);
  if (exists) {
    await database.bookmarks.delete(questionId);
    return false;
  }
  await database.bookmarks.put({ questionId, createdAt: Date.now() });
  return true;
}

export async function saveNote(database: VatLi11DB, questionId: string, text: string): Promise<void> {
  const trimmed = text.trim();
  if (!trimmed) {
    await database.notes.delete(questionId);
    return;
  }
  await database.notes.put({ questionId, text: trimmed, updatedAt: Date.now() });
}

export async function saveFlashcardRating(
  database: VatLi11DB,
  formulaId: string,
  rating: FlashcardSrsRecord['rating'],
  nowMs = Date.now(),
): Promise<FlashcardSrsRecord> {
  const addMs =
    rating === 'again'
      ? 10 * 60_000 // 10 minutes
      : rating === 'hard'
        ? 86_400_000 // 1 day
        : 4 * 86_400_000; // 4 days
  const rec: FlashcardSrsRecord = {
    formulaId,
    rating,
    dueAt: nowMs + addMs,
    updatedAt: nowMs,
  };
  await database.flashcardSrs.put(rec);
  return rec;
}

export async function getCompletedLessons(database: VatLi11DB): Promise<string[]> {
  const raw = await getSetting(database, 'completedLessons');
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export async function markLessonCompleted(
  database: VatLi11DB,
  lessonId: string,
  nowMs = Date.now(),
): Promise<string[]> {
  const list = await getCompletedLessons(database);
  if (!list.includes(lessonId)) {
    list.push(lessonId);
    await setSetting(database, 'completedLessons', JSON.stringify(list));
  }
  // Completing a lesson also counts as a study day for Streak
  const todayKey = getVnDateKey(new Date(nowMs));
  const rawDays = await getSetting(database, 'studyDays');
  let days: string[] = [];
  if (rawDays) {
    try {
      const parsed = JSON.parse(rawDays);
      if (Array.isArray(parsed)) days = parsed.filter((x): x is string => typeof x === 'string');
    } catch {
      days = [];
    }
  }
  if (!days.includes(todayKey)) {
    days.push(todayKey);
    await setSetting(database, 'studyDays', JSON.stringify(days.slice(-180)));
  }
  return list;
}
