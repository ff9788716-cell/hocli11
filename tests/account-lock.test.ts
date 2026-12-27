import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  handleAccountRequest,
  normalizeServerUsername,
  resetAccountMemoryStore,
} from '../netlify/functions/account';
import {
  ACCOUNT_STORAGE_KEY,
  DEVICE_ID_STORAGE_KEY,
  registerDeviceAccount,
  validateUsername,
} from '@/lib/account';
import { VatLi11DB } from '@/lib/db';

const DEV_A = '11111111-1111-4111-8111-111111111111';
const DEV_B = '22222222-2222-4222-8222-222222222222';

describe('Device-locked account binding (1 device <-> 1 username)', () => {
  beforeEach(() => {
    resetAccountMemoryStore();
  });

  it('validates and normalizes usernames consistently on client and server', () => {
    expect(validateUsername('  Minh   Anh_11A1  ')).toEqual({
      ok: true,
      username: 'Minh Anh_11A1',
      usernameKey: 'minh anh_11a1',
    });
    expect(normalizeServerUsername('ab').ok).toBe(false);
    expect(validateUsername('abc@gmail.com').ok).toBe(false);
  });

  it('enforces strict 1-to-1 binding between deviceId and username on /api/account', async () => {
    // 1. Register new username on device A -> 201
    const res1 = await handleAccountRequest(
      new Request('https://hocli11.netlify.app/api/account', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'Nam_11A1', deviceId: DEV_A }),
      }),
    );
    expect(res1.status).toBe(201);
    const body1 = (await res1.json()) as { ok: boolean; status: string; account: { username: string } };
    expect(body1.ok).toBe(true);
    expect(body1.status).toBe('created');
    expect(body1.account.username).toBe('Nam_11A1');

    // 2. Re-login same username on same device A (case-insensitive) -> 200 existing
    const res2 = await handleAccountRequest(
      new Request('https://hocli11.netlify.app/api/account', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'nam_11a1', deviceId: DEV_A }),
      }),
    );
    expect(res2.status).toBe(200);
    const body2 = (await res2.json()) as { ok: boolean; status: string };
    expect(body2.status).toBe('existing');

    // 3. Same device A tries a DIFFERENT username -> 409 DEVICE_BOUND
    const res3 = await handleAccountRequest(
      new Request('https://hocli11.netlify.app/api/account', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'Khac_11A2', deviceId: DEV_A }),
      }),
    );
    expect(res3.status).toBe(409);
    const body3 = (await res3.json()) as { ok: boolean; error: string; boundUsername: string };
    expect(body3.error).toBe('DEVICE_BOUND');
    expect(body3.boundUsername).toBe('Nam_11A1');

    // 4. Different device B tries the SAME username -> 409 USERNAME_TAKEN
    const res4 = await handleAccountRequest(
      new Request('https://hocli11.netlify.app/api/account', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'NAM_11A1', deviceId: DEV_B }),
      }),
    );
    expect(res4.status).toBe(409);
    const body4 = (await res4.json()) as { ok: boolean; error: string };
    expect(body4.error).toBe('USERNAME_TAKEN');

    // 5. GET lookup by deviceId works for bound device and 404s for unbound device
    const getA = await handleAccountRequest(
      new Request(`https://hocli11.netlify.app/api/account?deviceId=${DEV_A}`),
    );
    expect(getA.status).toBe(200);
    const getB = await handleAccountRequest(
      new Request(`https://hocli11.netlify.app/api/account?deviceId=${DEV_B}`),
    );
    expect(getB.status).toBe(404);
  });

  it('registers via client helper and blocks when offline on first login', async () => {
    const testDb = new VatLi11DB(`acc_test_${Date.now()}`);
    const mockFetch: typeof fetch = (input, init) => {
      const url = typeof input === 'string' ? `https://hocli11.netlify.app${input}` : String(input);
      return handleAccountRequest(new Request(url, init));
    };

    const okRes = await registerDeviceAccount('Lan_11B2', mockFetch, testDb);
    expect(okRes.ok).toBe(true);
    if (okRes.ok) {
      expect(okRes.account.username).toBe('Lan_11B2');
      expect(okRes.account.verifiedOnline).toBe(true);
    }

    const offlineFetch: typeof fetch = async () => {
      throw new TypeError('Failed to fetch');
    };
    const offRes = await registerDeviceAccount('Lan_11B2', offlineFetch, testDb);
    expect(offRes.ok).toBe(false);
    if (!offRes.ok) {
      expect(offRes.code).toBe('OFFLINE');
    }

    expect(DEVICE_ID_STORAGE_KEY).toBe('hoc11.deviceId');
    expect(ACCOUNT_STORAGE_KEY).toBe('hoc11.account');
    await testDb.delete();
  });

  it('protects admin user management with ADMIN_SECRET and supports list, ban, unban, and unbind', async () => {
    const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env;
    if (!env) throw new Error('process.env unavailable');
    const prevSecret = env.ADMIN_SECRET;
    try {
      delete env.ADMIN_SECRET;
      const disabledRes = await handleAccountRequest(
        new Request('https://hocli11.netlify.app/api/account?admin=1', {
          headers: { 'x-admin-secret': 'any' },
        }),
      );
      expect(disabledRes.status).toBe(503);

      env.ADMIN_SECRET = 'super-secret-admin';

      // Create user first
      await handleAccountRequest(
        new Request('https://hocli11.netlify.app/api/account', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: 'Hoa_11C1', deviceId: DEV_A }),
        }),
      );

      // Wrong secret -> 401
      const wrongRes = await handleAccountRequest(
        new Request('https://hocli11.netlify.app/api/account?admin=1', {
          headers: { 'x-admin-secret': 'wrong' },
        }),
      );
      expect(wrongRes.status).toBe(401);

      // Correct secret -> 200 list
      const listRes = await handleAccountRequest(
        new Request('https://hocli11.netlify.app/api/account?admin=1', {
          headers: { 'x-admin-secret': 'super-secret-admin' },
        }),
      );
      expect(listRes.status).toBe(200);
      const listBody = (await listRes.json()) as { ok: boolean; users: { username: string }[] };
      expect(listBody.users.map((u) => u.username)).toEqual(['Hoa_11C1']);

      // Ban user -> blocks login (403)
      const banRes = await handleAccountRequest(
        new Request('https://hocli11.netlify.app/api/account', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', 'x-admin-secret': 'super-secret-admin' },
          body: JSON.stringify({ action: 'ban', usernameKey: 'hoa_11c1' }),
        }),
      );
      expect(banRes.status).toBe(200);
      const blockedLogin = await handleAccountRequest(
        new Request('https://hocli11.netlify.app/api/account', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: 'Hoa_11C1', deviceId: DEV_A }),
        }),
      );
      expect(blockedLogin.status).toBe(403);

      // Delete/unbind -> frees username so DEV_B can register it
      const delRes = await handleAccountRequest(
        new Request('https://hocli11.netlify.app/api/account?usernameKey=hoa_11c1', {
          method: 'DELETE',
          headers: { 'x-admin-secret': 'super-secret-admin' },
        }),
      );
      expect(delRes.status).toBe(200);
      const reReg = await handleAccountRequest(
        new Request('https://hocli11.netlify.app/api/account', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: 'Hoa_11C1', deviceId: DEV_B }),
        }),
      );
      expect(reReg.status).toBe(201);
    } finally {
      if (prevSecret === undefined) delete env.ADMIN_SECRET;
      else env.ADMIN_SECRET = prevSecret;
    }
  });
});
