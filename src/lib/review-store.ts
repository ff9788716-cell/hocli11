import type { Question } from '@/content/schemas';
import { getSetting, setSetting, type VatLi11DB } from './db';

export interface ReviewOverride {
  reviewed: boolean;
  layer2Checked?: boolean;
  reviewerNote?: string;
  updatedAt: number;
}

export type ReviewOverridesMap = Record<string, ReviewOverride>;

const REVIEW_OVERRIDES_KEY = 'reviewOverrides';
const ONLY_REVIEWED_KEY = 'onlyReviewedMode';

export async function loadReviewOverrides(database: VatLi11DB): Promise<ReviewOverridesMap> {
  const raw = await getSetting(database, REVIEW_OVERRIDES_KEY);
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as ReviewOverridesMap) : {};
  } catch {
    return {};
  }
}

export async function saveQuestionReview(
  database: VatLi11DB,
  questionId: string,
  patch: Partial<ReviewOverride>,
): Promise<ReviewOverridesMap> {
  const cur = await loadReviewOverrides(database);
  const prev = cur[questionId] ?? { reviewed: false, updatedAt: Date.now() };
  const next: ReviewOverridesMap = {
    ...cur,
    [questionId]: {
      ...prev,
      ...patch,
      updatedAt: Date.now(),
    },
  };
  await setSetting(database, REVIEW_OVERRIDES_KEY, JSON.stringify(next));
  return next;
}

export async function getOnlyReviewedMode(database: VatLi11DB): Promise<boolean> {
  return (await getSetting(database, ONLY_REVIEWED_KEY)) === 'true';
}

export async function setOnlyReviewedMode(database: VatLi11DB, enabled: boolean): Promise<void> {
  await setSetting(database, ONLY_REVIEWED_KEY, enabled ? 'true' : 'false');
}

export function applyReviewOverrides(
  questions: Question[],
  overrides: ReviewOverridesMap,
): Question[] {
  return questions.map((q) => {
    const ov = overrides[q.id];
    if (!ov) return q;
    return { ...q, reviewed: ov.reviewed };
  });
}

export function filterByReleaseMode(
  questions: Question[],
  onlyReviewed: boolean,
): Question[] {
  return onlyReviewed ? questions.filter((q) => q.reviewed) : questions;
}

export function buildReviewExportPayload(
  questions: Question[],
  overrides: ReviewOverridesMap,
) {
  const merged = applyReviewOverrides(questions, overrides);
  const approvedIds = merged.filter((q) => q.reviewed).map((q) => q.id);
  return {
    exportedAt: new Date().toISOString(),
    totalQuestions: merged.length,
    approvedCount: approvedIds.length,
    approvedIds,
    overrides,
  };
}
