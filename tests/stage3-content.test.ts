import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { FORMULAS, normalizeViText } from '@/content/formulas';
import { SAMPLE_LESSONS } from '@/content/sample-lessons';
import { SEED_QUESTIONS } from '@/content/seed-questions';
import {
  VatLi11DB,
  getCompletedLessons,
  markLessonCompleted,
  saveFlashcardRating,
} from '@/lib/db';

describe('Stage 3/6 content, flashcards & lesson completion', () => {
  it('provides 34 formulas covering all 4 chapters and Vietnamese accent-insensitive search', () => {
    expect(FORMULAS).toHaveLength(34);
    expect(new Set(FORMULAS.map((f) => f.chapter))).toEqual(new Set(['ch1', 'ch2', 'ch3', 'ch4']));
    expect(normalizeViText('Động năng, thế năng')).toBe('dong nang, the nang');
  });

  it('provides all 34 complete 7-step lessons (Chặng 0 + Ch.1–4) and 24 validated seed questions', () => {
    expect(SAMPLE_LESSONS).toHaveLength(34);
    expect(SEED_QUESTIONS).toHaveLength(24);
    expect(new Set(SEED_QUESTIONS.map((q) => q.chapter))).toEqual(new Set(['ch0', 'ch1', 'ch2', 'ch3', 'ch4']));
  });

  it('persists flashcard ratings and completed lessons in IndexedDB', async () => {
    const testDb = new VatLi11DB(`stage3-test-${Math.random()}`);
    const now = 1_700_000_000_000;
    const saved = await saveFlashcardRating(testDb, 'f-c1-pt', 'hard', now);
    expect(saved.dueAt).toBe(now + 86_400_000);
    expect((await testDb.flashcardSrs.get('f-c1-pt'))?.rating).toBe('hard');

    await markLessonCompleted(testDb, 'c1-b01', now);
    await markLessonCompleted(testDb, 'c1-b01', now); // no duplicates
    const completed = await getCompletedLessons(testDb);
    expect(completed).toEqual(['c1-b01']);

    await testDb.delete();
  });
});
