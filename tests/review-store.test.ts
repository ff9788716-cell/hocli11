import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { PRACTICE_QUESTIONS } from '@/content/question-bank';
import { VatLi11DB } from '@/lib/db';
import {
  applyReviewOverrides,
  buildReviewExportPayload,
  filterByReleaseMode,
  getOnlyReviewedMode,
  loadReviewOverrides,
  saveQuestionReview,
  setOnlyReviewedMode,
} from '@/lib/review-store';

describe('review-store (3-layer teacher approval & release mode)', () => {
  it('saves overrides, applies reviewed state, filters release mode, and exports patch JSON', async () => {
    const testDb = new VatLi11DB(`review-test-${Math.random()}`);
    const sample = PRACTICE_QUESTIONS.slice(0, 3);
    expect(sample.every((q) => !q.reviewed)).toBe(true);

    await saveQuestionReview(testDb, sample[0].id, {
      layer2Checked: true,
      reviewed: true,
      reviewerNote: 'Đã kiểm Casio RAD',
    });

    const loaded = await loadReviewOverrides(testDb);
    expect(loaded[sample[0].id]?.reviewed).toBe(true);
    expect(loaded[sample[0].id]?.layer2Checked).toBe(true);

    const applied = applyReviewOverrides(sample, loaded);
    expect(applied[0].reviewed).toBe(true);
    expect(applied[1].reviewed).toBe(false);

    expect(filterByReleaseMode(applied, false)).toHaveLength(3);
    expect(filterByReleaseMode(applied, true)).toHaveLength(1);

    const exported = buildReviewExportPayload(sample, loaded);
    expect(exported.totalQuestions).toBe(3);
    expect(exported.approvedCount).toBe(1);
    expect(exported.approvedIds).toEqual([sample[0].id]);

    expect(await getOnlyReviewedMode(testDb)).toBe(false);
    await setOnlyReviewedMode(testDb, true);
    expect(await getOnlyReviewedMode(testDb)).toBe(true);

    await testDb.delete();
  });
});
