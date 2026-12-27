import { db, getSetting, setSetting, type VatLi11DB } from '@/lib/db';

export const DEVICE_ID_STORAGE_KEY = 'hoc11.deviceId';
export const ACCOUNT_STORAGE_KEY = 'hoc11.account';
const DB_DEVICE_ID_KEY = 'account_device_id';
const DB_ACCOUNT_KEY = 'account_profile';

const USERNAME_RE = /^[\p{L}\p{N}._\- ]{3,30}$/u;

export interface LocalAccount {
  username: string;
  usernameKey: string;
  deviceId: string;
  createdAt: string;
  verifiedOnline: boolean;
}

export function validateUsername(raw: string): {
  ok: boolean;
  username: string;
  usernameKey: string;
  error?: string;
} {
  const cleaned = raw.trim().replace(/\s+/g, ' ');
  if (cleaned.length < 3 || cleaned.length > 30) {
    return {
      ok: false,
      username: cleaned,
      usernameKey: '',
      error: 'Tên đăng nhập phải từ 3 đến 30 ký tự.',
    };
  }
  if (!USERNAME_RE.test(cleaned)) {
    return {
      ok: false,
      username: cleaned,
      usernameKey: '',
      error: 'Chỉ dùng chữ cái, số, khoảng trắng, dấu chấm (.), gạch ngang (-) hoặc gạch dưới (_).',
    };
  }
  return {
    ok: true,
    username: cleaned,
    usernameKey: cleaned.toLowerCase(),
  };
}

function generateDeviceId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function getOrCreateDeviceId(): string {
  try {
    const existing = localStorage.getItem(DEVICE_ID_STORAGE_KEY);
    if (existing && /^[a-f0-9-]{24,64}$/i.test(existing)) {
      return existing;
    }
    const created = generateDeviceId();
    localStorage.setItem(DEVICE_ID_STORAGE_KEY, created);
    return created;
  } catch {
    return generateDeviceId();
  }
}

export function formatShortDeviceId(deviceId: string): string {
  const clean = deviceId.replace(/-/g, '').toUpperCase();
  if (clean.length < 8) return clean;
  return `${clean.slice(0, 4)}-${clean.slice(4, 8)}`;
}

function parseAccountJson(raw: string | null | undefined): LocalAccount | null {
  if (!raw) return null;
  try {
    const obj = JSON.parse(raw) as Partial<LocalAccount>;
    if (
      typeof obj.username === 'string' &&
      obj.username.length >= 3 &&
      typeof obj.usernameKey === 'string' &&
      typeof obj.deviceId === 'string' &&
      typeof obj.createdAt === 'string'
    ) {
      return {
        username: obj.username,
        usernameKey: obj.usernameKey,
        deviceId: obj.deviceId,
        createdAt: obj.createdAt,
        verifiedOnline: Boolean(obj.verifiedOnline),
      };
    }
  } catch {
    // ignore corrupt value
  }
  return null;
}

export function getStoredAccountSync(): LocalAccount | null {
  try {
    const acc = parseAccountJson(localStorage.getItem(ACCOUNT_STORAGE_KEY));
    if (!acc) return null;
    const devId = localStorage.getItem(DEVICE_ID_STORAGE_KEY);
    if (devId && acc.deviceId !== devId) return null;
    return acc;
  } catch {
    return null;
  }
}

export async function saveAccountLocally(
  account: LocalAccount,
  database: VatLi11DB = db,
): Promise<void> {
  const serialized = JSON.stringify(account);
  try {
    localStorage.setItem(DEVICE_ID_STORAGE_KEY, account.deviceId);
    localStorage.setItem(ACCOUNT_STORAGE_KEY, serialized);
  } catch {
    // ignore storage errors
  }
  try {
    await setSetting(database, DB_DEVICE_ID_KEY, account.deviceId);
    await setSetting(database, DB_ACCOUNT_KEY, serialized);
  } catch {
    // ignore IndexedDB errors
  }
}

export async function restoreAccountFromDb(database: VatLi11DB = db): Promise<LocalAccount | null> {
  const fromLocal = getStoredAccountSync();
  if (fromLocal) return fromLocal;
  try {
    const raw = await getSetting(database, DB_ACCOUNT_KEY);
    const parsed = parseAccountJson(raw);
    if (!parsed) return null;
    localStorage.setItem(DEVICE_ID_STORAGE_KEY, parsed.deviceId);
    localStorage.setItem(ACCOUNT_STORAGE_KEY, JSON.stringify(parsed));
    return parsed;
  } catch {
    return null;
  }
}

function isLocalDevHost(): boolean {
  if (typeof window === 'undefined') return false;
  const h = window.location.hostname;
  return h === 'localhost' || h === '127.0.0.1';
}

export type RegisterAccountResult =
  | { ok: true; account: LocalAccount; status: 'created' | 'existing' | 'local_dev' }
  | { ok: false; error: string; code?: string; boundUsername?: string };

export async function registerDeviceAccount(
  rawUsername: string,
  fetchImpl: typeof fetch = fetch,
  database: VatLi11DB = db,
): Promise<RegisterAccountResult> {
  const check = validateUsername(rawUsername);
  if (!check.ok) {
    return { ok: false, error: check.error ?? 'Tên đăng nhập không hợp lệ.', code: 'INVALID_USERNAME' };
  }

  const deviceId = getOrCreateDeviceId();

  try {
    const res = await fetchImpl('/api/account', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: check.username, deviceId }),
    });

    const contentType = res.headers.get('content-type') ?? '';
    const isJson = contentType.includes('application/json');

    // Local `vite dev` / `vite preview` doesn't serve Netlify Functions (returns HTML/404)
    if (!isJson && isLocalDevHost()) {
      const localAcc: LocalAccount = {
        username: check.username,
        usernameKey: check.usernameKey,
        deviceId,
        createdAt: new Date().toISOString(),
        verifiedOnline: false,
      };
      await saveAccountLocally(localAcc, database);
      return { ok: true, account: localAcc, status: 'local_dev' };
    }

    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      status?: 'created' | 'existing';
      error?: string;
      message?: string;
      boundUsername?: string;
      account?: {
        username: string;
        usernameKey: string;
        deviceId: string;
        createdAt: string;
      };
    };

    if (!res.ok || !data.ok || !data.account) {
      return {
        ok: false,
        code: data.error ?? `HTTP_${res.status}`,
        boundUsername: data.boundUsername,
        error:
          data.message ??
          'Không thể xác thực tài khoản với máy chủ. Vui lòng kiểm tra kết nối mạng và thử lại.',
      };
    }

    const verified: LocalAccount = {
      username: data.account.username,
      usernameKey: data.account.usernameKey,
      deviceId: data.account.deviceId,
      createdAt: data.account.createdAt,
      verifiedOnline: true,
    };
    await saveAccountLocally(verified, database);
    return { ok: true, account: verified, status: data.status ?? 'created' };
  } catch {
    return {
      ok: false,
      code: 'OFFLINE',
      error: 'Cần có kết nối mạng ở lần đăng nhập đầu tiên để khóa tài khoản cố định với thiết bị này.',
    };
  }
}

/**
 * Checks if this device already has a bound account on the server (e.g. if browser storage was partially cleared).
 */
export async function lookupDeviceAccountOnline(
  fetchImpl: typeof fetch = fetch,
  database: VatLi11DB = db,
): Promise<LocalAccount | null> {
  const deviceId = getOrCreateDeviceId();
  try {
    const res = await fetchImpl(`/api/account?deviceId=${encodeURIComponent(deviceId)}`);
    const contentType = res.headers.get('content-type') ?? '';
    if (!res.ok || !contentType.includes('application/json')) return null;
    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      account?: { username: string; usernameKey: string; deviceId: string; createdAt: string };
    };
    if (!data.ok || !data.account) return null;
    const verified: LocalAccount = {
      ...data.account,
      verifiedOnline: true,
    };
    await saveAccountLocally(verified, database);
    return verified;
  } catch {
    return null;
  }
}
