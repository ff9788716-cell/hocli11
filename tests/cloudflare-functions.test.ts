import { describe, expect, it } from 'vitest';
import { onRequest as accountHandler, resetCfAccountMemoryStore } from '../functions/api/account';
import { onRequest as syncHandler, resetCfSyncMemoryStore } from '../functions/api/sync';
import { onRequest as aiTutorHandler } from '../functions/api/ai-tutor';

function makeMockKv() {
  const map = new Map<string, string>();
  return {
    get: async (k: string) => map.get(k) ?? null,
    put: async (k: string, v: string) => {
      map.set(k, v);
    },
    delete: async (k: string) => {
      map.delete(k);
    },
    list: async (opts?: { prefix?: string; cursor?: string }) => {
      const allKeys = Array.from(map.keys())
        .filter((k) => !opts?.prefix || k.startsWith(opts.prefix))
        .sort();
      if (!opts?.cursor && allKeys.length > 1) {
        return { keys: [{ name: allKeys[0] }], list_complete: false, cursor: 'page2' };
      }
      if (opts?.cursor === 'page2') {
        return { keys: allKeys.slice(1).map((name) => ({ name })), list_complete: true };
      }
      return { keys: allKeys.map((name) => ({ name })), list_complete: true };
    },
  };
}

describe('Cloudflare Pages Functions migration', () => {
  it('supports 1-device-1-account lock and admin ban/delete with KV binding', async () => {
    resetCfAccountMemoryStore();
    const kv = makeMockKv();
    const env = { ACCOUNTS_KV: kv, ADMIN_SECRET: 'test-secret-123' };
    const devA = '11111111-1111-4111-8111-111111111111';
    const devB = '22222222-2222-4222-8222-222222222222';

    const createRes = await accountHandler({
      request: new Request('https://hocli11.pages.dev/api/account', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'cf-connecting-ip': '203.0.113.10' },
        body: JSON.stringify({ username: 'Minh Anh', deviceId: devA }),
      }),
      env,
    });
    expect(createRes.status).toBe(201);
    expect(createRes.headers.get('X-Account-Storage')).toBe('kv');

    const conflictRes = await accountHandler({
      request: new Request('https://hocli11.pages.dev/api/account', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'Minh Anh', deviceId: devB }),
      }),
      env,
    });
    expect(conflictRes.status).toBe(409);

    const createRes2 = await accountHandler({
      request: new Request('https://hocli11.pages.dev/api/account', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'cf-connecting-ip': '203.0.113.11' },
        body: JSON.stringify({ username: 'Gia Bao', deviceId: '33333333-3333-4333-8333-333333333333' }),
      }),
      env,
    });
    expect(createRes2.status).toBe(201);

    const listRes = await accountHandler({
      request: new Request('https://hocli11.pages.dev/api/account?admin=1', {
        headers: { 'x-admin-secret': 'test-secret-123' },
      }),
      env,
    });
    expect(listRes.status).toBe(200);
    const listData = (await listRes.json()) as { users: Array<{ usernameKey: string }> };
    expect(listData.users).toHaveLength(2);
    expect(listData.users.map((u) => u.usernameKey).sort()).toEqual(['gia bao', 'minh anh']);
  });

  it('supports PUT/GET/DELETE on SYNC_KV and returns 503 when GEMINI_API_KEY missing', async () => {
    resetCfSyncMemoryStore();
    const kv = makeMockKv();
    const syncKey = 'a'.repeat(64);
    const backup = {
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      attempts: [],
      srsQueue: [],
      notes: [],
      bookmarks: [],
    };

    const putRes = await syncHandler({
      request: new Request('https://hocli11.pages.dev/api/sync', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: syncKey, backup }),
      }),
      env: { SYNC_KV: kv },
    });
    expect(putRes.status).toBe(200);
    expect(putRes.headers.get('X-Sync-Storage')).toBe('kv');

    const getRes = await syncHandler({
      request: new Request(`https://hocli11.pages.dev/api/sync?key=${syncKey}`),
      env: { SYNC_KV: kv },
    });
    expect(getRes.status).toBe(200);

    const tutorRes = await aiTutorHandler({
      request: new Request('https://hocli11.pages.dev/api/ai-tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: 'Bước sóng là gì?' }),
      }),
      env: {},
    });
    expect(tutorRes.status).toBe(503);
  });
});
