import { describe, expect, it } from 'vitest';
import { FULL_CURRICULUM, MAIN_CHAPTERS } from '@/content/curriculum';
import { SEED_QUESTIONS } from '@/content/seed-questions';
import { QuestionSchema } from '@/content/schemas';

describe('Full-year curriculum & Zod schemas', () => {
  it('includes all 4 chapters and 26 lessons (plus Chặng 0 with 7 modules)', () => {
    expect(MAIN_CHAPTERS.map((c) => c.id)).toEqual(['ch1', 'ch2', 'ch3', 'ch4']);
    const ch0 = FULL_CURRICULUM.find((c) => c.id === 'ch0')!;
    expect(ch0.lessons).toHaveLength(7);
    const totalMainLessons = MAIN_CHAPTERS.reduce((sum, c) => sum + c.lessons.length, 0);
    // 7 (Ch1) + 9 incl. 12b (Ch2) + 6 (Ch3) + 5 (Ch4) = 27 entries (26 numbered + 12b)
    expect(totalMainLessons).toBe(27);
  });

  it('validates all 24 seed questions covering Chặng 0 + all 4 chapters & 4 types', () => {
    expect(SEED_QUESTIONS).toHaveLength(24);
    expect(new Set(SEED_QUESTIONS.map((q) => q.chapter))).toEqual(new Set(['ch0', 'ch1', 'ch2', 'ch3', 'ch4']));
    expect(new Set(SEED_QUESTIONS.map((q) => q.type))).toEqual(
      new Set(['multiple_choice', 'true_false', 'short_answer', 'essay']),
    );
    expect(SEED_QUESTIONS.every((q) => q.reviewed === false)).toBe(true);
  });

  it('rejects malformed multiple_choice without 4 unique options', () => {
    const bad = {
      ...SEED_QUESTIONS[0],
      options: SEED_QUESTIONS[0].options!.slice(0, 3),
    };
    const res = QuestionSchema.safeParse(bad);
    expect(res.success).toBe(false);
  });

  it('rejects short_answer missing unit', () => {
    const sa = SEED_QUESTIONS.find((q) => q.type === 'short_answer')!;
    const res = QuestionSchema.safeParse({ ...sa, unit: undefined });
    expect(res.success).toBe(false);
  });
});
