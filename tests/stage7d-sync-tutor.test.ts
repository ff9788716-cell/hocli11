import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { VatLi11DB } from '@/lib/db';
import {
  deleteCloudBackup,
  deriveSyncKey,
  generateSyncCode,
  isValidSyncCodeFormat,
  normalizeSyncCode,
  pullBackupFromCloud,
  pushBackupToCloud,
} from '@/lib/cloud-sync';
import {
  askAiTutor,
  buildGroundedContext,
  findOfflineFormulaFallback,
  getLocalAiQuota,
} from '@/lib/ai-tutor';
import { detectPotentialPii, getConsent7d, revokeConsent7d, saveConsent7d } from '@/lib/privacy-consent';
import { handleSyncRequest, resetSyncMemoryStore } from '../netlify/functions/sync';
import { handleAiTutorRequest, resetAiTutorQuota } from '../netlify/functions/ai-tutor';

function createTestDb(name: string) {
  return new VatLi11DB(`test_7d_${name}_${Math.random().toString(36).slice(2)}`);
}

describe('Stage 7d — Privacy Consent & PII Guard (Law 91/2025/QH15)', () => {
  it('defaults to all false, persists grants, and revokes cleanly', async () => {
    const testDb = createTestDb('consent');
    const initial = await getConsent7d(testDb);
    expect(initial.syncConsent).toBe(false);
    expect(initial.aiTutorConsent).toBe(false);
    expect(initial.guardianConfirmed).toBe(false);

    const granted = await saveConsent7d({ syncConsent: true, guardianConfirmed: true }, testDb);
    expect(granted.syncConsent).toBe(true);
    expect(granted.guardianConfirmed).toBe(true);
    expect(granted.updatedAt).toBeTruthy();

    const revoked = await revokeConsent7d(testDb);
    expect(revoked.syncConsent).toBe(false);
    expect(revoked.aiTutorConsent).toBe(false);
    expect(revoked.guardianConfirmed).toBe(false);
  });

  it('detects potential PII (email, VN phone, CCCD) and ignores physics formulas', () => {
    expect(detectPotentialPii('Email em la abc@gmail.com')).toBeTruthy();
    expect(detectPotentialPii('SDT cua em 0912345678')).toBeTruthy();
    expect(detectPotentialPii('CCCD 079209001234')).toBeTruthy();
    expect(detectPotentialPii('Cho bước sóng 600 nm, a = 1,2 mm, D = 2 m tính i?')).toBeNull();
  });
});

describe('Stage 7d — Anonymous 0-PII Cloud Sync & Netlify Function', () => {
  beforeEach(() => {
    resetSyncMemoryStore();
  });

  it('generates, normalizes, validates sync codes and hashes to 64-char hex', async () => {
    const code = generateSyncCode();
    expect(isValidSyncCodeFormat(code)).toBe(true);
    const compact = code.replace(/-/g, '').toLowerCase();
    expect(normalizeSyncCode(compact)).toBe(code);

    const k1 = await deriveSyncKey(code);
    const k2 = await deriveSyncKey(compact);
    expect(k1).toMatch(/^[a-f0-9]{64}$/);
    expect(k1).toBe(k2);
  });

  it('rejects invalid keys and performs full push -> pull -> delete roundtrip', async () => {
    const badRes = await handleSyncRequest(new Request('http://localhost/api/sync?key=invalid'));
    expect(badRes.status).toBe(400);

    const localFetch: typeof fetch = async (input, init) => {
      const url = typeof input === 'string' ? `http://localhost${input}` : input.toString();
      return handleSyncRequest(new Request(url, init));
    };

    const dbA = createTestDb('sync_a');
    const dbB = createTestDb('sync_b');
    await dbA.notes.put({ questionId: 'c1-b01-q001', text: 'Nhớ đổi cm sang m', updatedAt: 1000 });
    await dbA.bookmarks.put({ questionId: 'c1-b01-q001', createdAt: 1000 });

    const code = generateSyncCode();
    const pushed = await pushBackupToCloud(code, dbA, localFetch);
    expect(pushed.ok).toBe(true);

    const pulled = await pullBackupFromCloud(code, 'merge', dbB, localFetch);
    expect(pulled.ok).toBe(true);
    const noteB = await dbB.notes.get('c1-b01-q001');
    expect(noteB?.text).toBe('Nhớ đổi cm sang m');

    const deleted = await deleteCloudBackup(code, dbA, localFetch);
    expect(deleted.ok).toBe(true);

    const afterDelete = await pullBackupFromCloud(code, 'merge', dbB, localFetch);
    expect(afterDelete.ok).toBe(false);
  });
});

describe('Stage 7d — Server-Gated AI Tutor & Daily Cost Cap', () => {
  beforeEach(() => {
    resetAiTutorQuota();
  });

  it('returns 503 when GEMINI_API_KEY is missing on server', async () => {
    const req = new Request('http://localhost/api/ai-tutor', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: 'Tính bước sóng như thế nào?' }),
    });
    const res = await handleAiTutorRequest(req, { env: {} });
    expect(res.status).toBe(503);
    const body = (await res.json()) as { error: string };
    expect(body.error).toBe('AI_NOT_CONFIGURED');
  });

  it('enforces per-user daily quota and grounds answers in curriculum formulas', async () => {
    const ctx = buildGroundedContext('ch2');
    expect(ctx).toContain('CÔNG THỨC CHUẨN');
    expect(ctx.length).toBeLessThanOrEqual(2900);

    const offlineMatches = findOfflineFormulaFallback('khoảng vân khe Young bước sóng', 'ch2');
    expect(offlineMatches.length).toBeGreaterThan(0);

    const mockGeminiFetch: typeof fetch = async () =>
      new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                parts: [{ text: '1. Công thức: $i = \\frac{\\lambda D}{a}$. Đổi $\\text{nm} \\to \\mu\\text{m}$.' }],
              },
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );

    const serverFetch: typeof fetch = async (input, init) => {
      const url = typeof input === 'string' ? `http://localhost${input}` : input.toString();
      return handleAiTutorRequest(new Request(url, init), {
        env: { GEMINI_API_KEY: 'test-server-key', AI_TUTOR_DAILY_LIMIT: '2', AI_TUTOR_GLOBAL_DAILY_LIMIT: '10' },
        fetchImpl: mockGeminiFetch,
      });
    };

    const testDb = createTestDb('tutor');

    // PII is blocked client-side before hitting server
    const piiRes = await askAiTutor({
      question: 'SĐT em 0912345678 hỏi bài sóng dừng',
      chapter: 'ch2',
      topicTitle: 'Ch.2: Sóng',
      history: [],
      database: testDb,
      fetchImpl: serverFetch,
    });
    expect(piiRes.ok).toBe(false);
    if (!piiRes.ok) expect(piiRes.code).toBe('PII_BLOCKED');

    // Turn 1 succeeds (remaining: 1/2)
    const r1 = await askAiTutor({
      question: 'Giải thích công thức khoảng vân khe Young giúp em',
      chapter: 'ch2',
      topicTitle: 'Ch.2: Sóng',
      history: [],
      database: testDb,
      fetchImpl: serverFetch,
    });
    expect(r1.ok).toBe(true);
    if (r1.ok) {
      expect(r1.quota.remaining).toBe(1);
      expect(r1.quota.dailyLimit).toBe(2);
      expect(r1.answer).toContain('\\lambda');
    }

    // Turn 2 succeeds (remaining: 0/2)
    const r2 = await askAiTutor({
      question: 'Vân tối thứ 2 cách vân trung tâm bao nhiêu i?',
      chapter: 'ch2',
      topicTitle: 'Ch.2: Sóng',
      history: [],
      database: testDb,
      fetchImpl: serverFetch,
    });
    expect(r2.ok).toBe(true);
    const qAfter2 = await getLocalAiQuota(testDb);
    expect(qAfter2.remaining).toBe(0);

    // Turn 3 is blocked by daily limit
    const r3 = await askAiTutor({
      question: 'Thêm 1 câu nữa về sóng dừng',
      chapter: 'ch2',
      topicTitle: 'Ch.2: Sóng',
      history: [],
      database: testDb,
      fetchImpl: serverFetch,
    });
    expect(r3.ok).toBe(false);
    if (!r3.ok) {
      expect(r3.code).toBe('QUOTA_EXCEEDED');
      expect(r3.fallbackFormulas?.length).toBeGreaterThan(0);
    }
  });
});
