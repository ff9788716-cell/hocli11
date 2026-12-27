import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { StudyGuideDeckSchema } from '@/content/schemas';
import { VatLi11DB } from '@/lib/db';
import {
  createStudyGuideItems,
  gradeStudyGuideItems,
  parseQuickAnswerKey,
} from '@/lib/image-study-guide';

describe('image-study-guide helpers & Dexie v2 persistence', () => {
  it('parses numbered, punctuated, sequence, and numeric answer keys', () => {
    expect(parseQuickAnswerKey('1A 2C 3B 4D')).toEqual({ 1: 'A', 2: 'C', 3: 'B', 4: 'D' });
    expect(parseQuickAnswerKey('1.A, 2-B, 3:D')).toEqual({ 1: 'A', 2: 'B', 3: 'D' });
    expect(parseQuickAnswerKey('ACBDA')).toEqual({ 1: 'A', 2: 'C', 3: 'B', 4: 'D', 5: 'A' });
    expect(parseQuickAnswerKey('1: 0,5; 2: 12')).toEqual({ 1: '0,5', 2: '12' });
  });

  it('creates and grades MC and short-answer study guide items cleanly', () => {
    const mcItems = createStudyGuideItems(3, 'mc', 1);
    mcItems[0].userAnswer = 'A';
    mcItems[0].answerKey = 'A';
    mcItems[1].userAnswer = 'B';
    mcItems[1].answerKey = 'C';
    mcItems[2].userAnswer = '';
    mcItems[2].answerKey = 'D';

    const mcRes = gradeStudyGuideItems(mcItems);
    expect(mcRes.answered).toBe(2);
    expect(mcRes.gradable).toBe(3);
    expect(mcRes.correct).toBe(1);
    expect(mcRes.wrongIds).toEqual([mcItems[1].id]);

    const saItems = createStudyGuideItems(1, 'sa', 4);
    saItems[0].userAnswer = '0,5';
    saItems[0].answerKey = '0.5';
    expect(gradeStudyGuideItems(saItems).correct).toBe(1);
  });

  it('validates schema and persists StudyGuideDeck in Dexie v2', async () => {
    const now = Date.now();
    const deck = {
      id: 'sg-test-1',
      title: 'Đề cương test Ch.2',
      chapter: 'ch2' as const,
      createdAt: now,
      updatedAt: now,
      pages: [
        {
          id: 'sgp-1',
          label: 'Trang 1',
          dataUrl: 'data:image/jpeg;base64,/9j/4AAQSkZJRg==',
          note: 'v = λf',
          mastered: true,
          items: createStudyGuideItems(2, 'mc', 1),
        },
      ],
    };

    const parsed = StudyGuideDeckSchema.safeParse(deck);
    expect(parsed.success).toBe(true);

    const testDb = new VatLi11DB(`vatli11_sg_test_${now}`);
    await testDb.studyGuides.put(deck);
    const loaded = await testDb.studyGuides.get('sg-test-1');
    expect(loaded?.title).toBe('Đề cương test Ch.2');
    expect(loaded?.pages[0].items.length).toBe(2);

    await testDb.studyGuides.delete('sg-test-1');
    expect(await testDb.studyGuides.get('sg-test-1')).toBeUndefined();
    await testDb.delete();
  });
});
