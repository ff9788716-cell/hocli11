import Dexie, { type Table } from 'dexie';
import { useCallback, useEffect, useState } from 'react';
import { computeStreakFromDays, getVnDateKey } from '@/lib/db';

export type VocabSrsRating = 'again' | 'hard' | 'good';

export interface EnglishVocabSrsRecord {
  key: string; // e.g. "pv:1", "u10:15", "t10:42"
  source: 'pv' | 'u10' | 't10';
  rating: VocabSrsRating;
  dueAt: number;
  updatedAt: number;
}

export interface EnglishQuestionProgressRecord {
  questionId: string;
  unitId: string;
  category: string;
  isCorrect: boolean;
  attempts: number;
  dueAt: number; // > 0 when wrong / needing review
  updatedAt: number;
}

export interface EnglishBookmarkRecord {
  questionId: string;
  createdAt: number;
}

export interface EnglishNoteRecord {
  questionId: string;
  text: string;
  updatedAt: number;
}

export interface EnglishExamHistoryRecord {
  id?: number;
  examId: string;
  title: string;
  mode: 'periodic' | 'mixed';
  score: number;
  maxScore: number;
  correct: number;
  total: number;
  createdAt: number;
}

export interface EnglishSettingRecord {
  key: string;
  value: string;
}

export class English11DB extends Dexie {
  vocabSrs!: Table<EnglishVocabSrsRecord, string>;
  questionProgress!: Table<EnglishQuestionProgressRecord, string>;
  bookmarks!: Table<EnglishBookmarkRecord, string>;
  notes!: Table<EnglishNoteRecord, string>;
  examHistory!: Table<EnglishExamHistoryRecord, number>;
  settings!: Table<EnglishSettingRecord, string>;

  constructor(dbName = 'anh11_gs_db') {
    super(dbName);
    this.version(1).stores({
      vocabSrs: 'key, source, dueAt',
      questionProgress: 'questionId, unitId, category, dueAt, isCorrect',
      bookmarks: 'questionId, createdAt',
      notes: 'questionId, updatedAt',
      examHistory: '++id, examId, mode, createdAt',
      settings: 'key',
    });
  }
}

export const englishDb = new English11DB();

export function makeVocabKey(source: 'pv' | 'u10' | 't10', id: number): string {
  return `${source}:${id}`;
}

async function getEnSetting(database: English11DB, key: string): Promise<string | undefined> {
  return (await database.settings.get(key))?.value;
}

async function setEnSetting(database: English11DB, key: string, value: string): Promise<void> {
  await database.settings.put({ key, value });
}

async function recordEnglishStudyDay(database: English11DB, nowMs = Date.now()): Promise<void> {
  const todayKey = getVnDateKey(new Date(nowMs));
  const raw = await getEnSetting(database, 'studyDays');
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
    await setEnSetting(database, 'studyDays', JSON.stringify(days.slice(-180)));
  }
}

export async function rateEnglishVocab(
  source: 'pv' | 'u10' | 't10',
  id: number,
  rating: VocabSrsRating,
  database: English11DB = englishDb,
  nowMs = Date.now(),
): Promise<EnglishVocabSrsRecord> {
  const addMs =
    rating === 'again'
      ? 10 * 60_000
      : rating === 'hard'
        ? 86_400_000
        : 4 * 86_400_000;
  const rec: EnglishVocabSrsRecord = {
    key: makeVocabKey(source, id),
    source,
    rating,
    dueAt: nowMs + addMs,
    updatedAt: nowMs,
  };
  await database.vocabSrs.put(rec);
  await recordEnglishStudyDay(database, nowMs);
  return rec;
}

export async function toggleMasteredVocab(
  source: 'pv' | 'u10' | 't10',
  id: number,
  database: English11DB = englishDb,
): Promise<boolean> {
  const key = makeVocabKey(source, id);
  const existing = await database.vocabSrs.get(key);
  if (existing?.rating === 'good') {
    await database.vocabSrs.delete(key);
    return false;
  }
  await rateEnglishVocab(source, id, 'good', database);
  return true;
}

export async function recordEnglishAttempt(
  input: { questionId: string; unitId: string; category: string; isCorrect: boolean },
  database: English11DB = englishDb,
  nowMs = Date.now(),
): Promise<EnglishQuestionProgressRecord> {
  const prev = await database.questionProgress.get(input.questionId);
  const rec: EnglishQuestionProgressRecord = {
    questionId: input.questionId,
    unitId: input.unitId,
    category: input.category,
    isCorrect: input.isCorrect,
    attempts: (prev?.attempts ?? 0) + 1,
    dueAt: input.isCorrect ? 0 : nowMs,
    updatedAt: nowMs,
  };
  await database.questionProgress.put(rec);
  await recordEnglishStudyDay(database, nowMs);
  return rec;
}

export async function toggleEnglishBookmark(
  questionId: string,
  database: English11DB = englishDb,
): Promise<boolean> {
  const exists = await database.bookmarks.get(questionId);
  if (exists) {
    await database.bookmarks.delete(questionId);
    return false;
  }
  await database.bookmarks.put({ questionId, createdAt: Date.now() });
  return true;
}

export async function saveEnglishNote(
  questionId: string,
  text: string,
  database: English11DB = englishDb,
): Promise<void> {
  const trimmed = text.trim();
  if (!trimmed) {
    await database.notes.delete(questionId);
    return;
  }
  await database.notes.put({ questionId, text: trimmed, updatedAt: Date.now() });
}

export async function getCompletedEnglishLessons(database: English11DB = englishDb): Promise<string[]> {
  const raw = await getEnSetting(database, 'completedLessons');
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export async function markEnglishLessonCompleted(
  lessonId: string,
  database: English11DB = englishDb,
  nowMs = Date.now(),
): Promise<string[]> {
  const list = await getCompletedEnglishLessons(database);
  if (!list.includes(lessonId)) {
    list.push(lessonId);
    await setEnSetting(database, 'completedLessons', JSON.stringify(list));
  }
  await recordEnglishStudyDay(database, nowMs);
  return list;
}

export async function saveEnglishExamResult(
  input: Omit<EnglishExamHistoryRecord, 'id' | 'createdAt'>,
  database: English11DB = englishDb,
  nowMs = Date.now(),
): Promise<number> {
  await recordEnglishStudyDay(database, nowMs);
  return database.examHistory.add({ ...input, createdAt: nowMs });
}

export async function getEnglishExamDate(database: English11DB = englishDb): Promise<string> {
  return (await getEnSetting(database, 'examDate')) ?? '';
}

export async function setEnglishExamDate(
  isoDate: string,
  database: English11DB = englishDb,
): Promise<void> {
  await setEnSetting(database, 'examDate', isoDate);
}

export async function computeEnglishStreak(
  database: English11DB = englishDb,
  now = new Date(),
): Promise<number> {
  const raw = await getEnSetting(database, 'studyDays');
  if (!raw) return 0;
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return 0;
    return computeStreakFromDays(
      parsed.filter((x): x is string => typeof x === 'string'),
      now,
    );
  } catch {
    return 0;
  }
}

export interface EnglishProgressSnapshot {
  loaded: boolean;
  masteredPvIds: Set<number>;
  masteredU10Ids: Set<number>;
  masteredT10Ids: Set<number>;
  vocabRatings: Record<string, VocabSrsRating>;
  correctQuestionIds: Set<string>;
  wrongQuestionIds: Set<string>;
  bookmarkIds: Set<string>;
  notesById: Record<string, string>;
  completedLessons: Set<string>;
  examHistory: EnglishExamHistoryRecord[];
  bestScore10: number | null;
  streakDays: number;
  examDate: string;
  refresh: () => Promise<void>;
}

export function useEnglishProgress(): EnglishProgressSnapshot {
  const [loaded, setLoaded] = useState(false);
  const [masteredPvIds, setMasteredPvIds] = useState<Set<number>>(new Set());
  const [masteredU10Ids, setMasteredU10Ids] = useState<Set<number>>(new Set());
  const [masteredT10Ids, setMasteredT10Ids] = useState<Set<number>>(new Set());
  const [vocabRatings, setVocabRatings] = useState<Record<string, VocabSrsRating>>({});
  const [correctQuestionIds, setCorrectQuestionIds] = useState<Set<string>>(new Set());
  const [wrongQuestionIds, setWrongQuestionIds] = useState<Set<string>>(new Set());
  const [bookmarkIds, setBookmarkIds] = useState<Set<string>>(new Set());
  const [notesById, setNotesById] = useState<Record<string, string>>({});
  const [completedLessons, setCompletedLessons] = useState<Set<string>>(new Set());
  const [examHistory, setExamHistory] = useState<EnglishExamHistoryRecord[]>([]);
  const [streakDays, setStreakDays] = useState(0);
  const [examDate, setExamDateState] = useState('');

  const refresh = useCallback(async () => {
    const [vocabs, qRows, bmRows, noteRows, doneList, exams, streak, eDate] = await Promise.all([
      englishDb.vocabSrs.toArray(),
      englishDb.questionProgress.toArray(),
      englishDb.bookmarks.toArray(),
      englishDb.notes.toArray(),
      getCompletedEnglishLessons(englishDb),
      englishDb.examHistory.orderBy('createdAt').reverse().toArray(),
      computeEnglishStreak(englishDb),
      getEnglishExamDate(englishDb),
    ]);

    const pv = new Set<number>();
    const u10 = new Set<number>();
    const t10 = new Set<number>();
    const ratings: Record<string, VocabSrsRating> = {};
    for (const v of vocabs) {
      ratings[v.key] = v.rating;
      if (v.rating === 'good') {
        const num = Number(v.key.split(':')[1]);
        if (v.source === 'pv') pv.add(num);
        else if (v.source === 'u10') u10.add(num);
        else if (v.source === 't10') t10.add(num);
      }
    }

    const correctSet = new Set<string>();
    const wrongSet = new Set<string>();
    for (const q of qRows) {
      if (q.isCorrect) correctSet.add(q.questionId);
      else wrongSet.add(q.questionId);
    }

    const noteMap: Record<string, string> = {};
    for (const n of noteRows) noteMap[n.questionId] = n.text;

    setMasteredPvIds(pv);
    setMasteredU10Ids(u10);
    setMasteredT10Ids(t10);
    setVocabRatings(ratings);
    setCorrectQuestionIds(correctSet);
    setWrongQuestionIds(wrongSet);
    setBookmarkIds(new Set(bmRows.map((b) => b.questionId)));
    setNotesById(noteMap);
    setCompletedLessons(new Set(doneList));
    setExamHistory(exams);
    setStreakDays(streak);
    setExamDateState(eDate);
    setLoaded(true);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  let bestScore10: number | null = null;
  for (const ex of examHistory) {
    if (ex.maxScore > 0) {
      const normalized = (ex.score / ex.maxScore) * 10;
      if (bestScore10 === null || normalized > bestScore10) {
        bestScore10 = Math.round(normalized * 10) / 10;
      }
    }
  }

  return {
    loaded,
    masteredPvIds,
    masteredU10Ids,
    masteredT10Ids,
    vocabRatings,
    correctQuestionIds,
    wrongQuestionIds,
    bookmarkIds,
    notesById,
    completedLessons,
    examHistory,
    bestScore10,
    streakDays,
    examDate,
    refresh,
  };
}
