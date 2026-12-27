import { getStore } from '@netlify/blobs';

const STORE_NAME = 'hoc11-accounts';
const DEVICE_ID_RE = /^[a-f0-9-]{24,64}$/i;
const USERNAME_RE = /^[\p{L}\p{N}._\- ]{3,30}$/u;
const MAX_ATTEMPTS_PER_HOUR = 30;

export interface ServerAccountRecord {
  username: string;
  usernameKey: string;
  deviceId: string;
  createdAt: string;
  lastSeenAt: string;
  banned?: boolean;
}

// shortcut: in-memory fallback & rate limit reset on serverless cold start, upgrade to durable store/Redis when scaling
const memoryStore = new Map<string, string>();
const ipWindow = new Map<string, number[]>();

export function resetAccountMemoryStore(): void {
  memoryStore.clear();
  ipWindow.clear();
}

function jsonResponse(body: unknown, status = 200, extraHeaders: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

function getServerEnv(): Record<string, string | undefined> {
  return (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {};
}

interface StorageAdapter {
  kind: 'blobs' | 'memory';
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
  delete(key: string): Promise<void>;
  list(prefix: string): Promise<string[]>;
}

function resolveStorage(): StorageAdapter {
  const env = getServerEnv();
  const hasNetlifyBlobs = Boolean(env.NETLIFY_BLOBS_CONTEXT || env.SITE_ID);
  if (hasNetlifyBlobs) {
    try {
      const store = getStore(STORE_NAME);
      return {
        kind: 'blobs',
        get: (k) => store.get(k, { type: 'text' }),
        set: async (k, v) => {
          await store.set(k, v);
        },
        delete: (k) => store.delete(k),
        list: async (prefix) => {
          const res = await store.list({ prefix });
          return res.blobs.map((b) => b.key);
        },
      };
    } catch {
      // Fall through to memory store locally
    }
  }
  return {
    kind: 'memory',
    get: async (k) => memoryStore.get(k) ?? null,
    set: async (k, v) => {
      memoryStore.set(k, v);
    },
    delete: async (k) => {
      memoryStore.delete(k);
    },
    list: async (prefix) => Array.from(memoryStore.keys()).filter((k) => k.startsWith(prefix)),
  };
}

function timingSafeEqualStr(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function verifyAdminRequest(req: Request, extraHeaders: Record<string, string>): Response | null {
  const secret = (getServerEnv().ADMIN_SECRET ?? '').trim();
  if (!secret) {
    return jsonResponse(
      {
        ok: false,
        error: 'ADMIN_DISABLED',
        message: 'Chưa cấu hình biến môi trường ADMIN_SECRET trên Netlify Dashboard.',
      },
      503,
      extraHeaders,
    );
  }
  const provided = (req.headers.get('x-admin-secret') ?? '').trim();
  if (!provided || !timingSafeEqualStr(provided, secret)) {
    return jsonResponse(
      { ok: false, error: 'UNAUTHORIZED', message: 'Mật khẩu quản trị không đúng.' },
      401,
      extraHeaders,
    );
  }
  return null;
}

function getClientIp(req: Request): string {
  const nfIp = req.headers.get('x-nf-client-connection-ip');
  if (nfIp) return nfIp.trim();
  const xff = req.headers.get('x-forwarded-for');
  if (xff) return xff.split(',')[0].trim();
  return 'unknown';
}

function isIpAllowed(ip: string, now = Date.now()): boolean {
  if (ip === 'unknown') return true;
  const cutoff = now - 3_600_000;
  const recent = (ipWindow.get(ip) ?? []).filter((ts) => ts > cutoff);
  if (recent.length >= MAX_ATTEMPTS_PER_HOUR) {
    ipWindow.set(ip, recent);
    return false;
  }
  recent.push(now);
  ipWindow.set(ip, recent);
  return true;
}

export function normalizeServerUsername(raw: string): {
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
      error: 'Tên đăng nhập chỉ dùng chữ cái, số, khoảng trắng, dấu chấm, gạch ngang hoặc gạch dưới.',
    };
  }
  const usernameKey = cleaned.toLowerCase();
  return { ok: true, username: cleaned, usernameKey };
}

function parseRecord(raw: string | null): ServerAccountRecord | null {
  if (!raw) return null;
  try {
    const obj = JSON.parse(raw) as Partial<ServerAccountRecord>;
    if (
      typeof obj.username === 'string' &&
      typeof obj.usernameKey === 'string' &&
      typeof obj.deviceId === 'string' &&
      typeof obj.createdAt === 'string'
    ) {
      return {
        username: obj.username,
        usernameKey: obj.usernameKey,
        deviceId: obj.deviceId,
        createdAt: obj.createdAt,
        lastSeenAt: typeof obj.lastSeenAt === 'string' ? obj.lastSeenAt : obj.createdAt,
        banned: Boolean(obj.banned),
      };
    }
  } catch {
    // ignore corrupt JSON
  }
  return null;
}

export async function handleAccountRequest(req: Request): Promise<Response> {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204 });
  }

  const storage = resolveStorage();
  const extraHeaders = { 'X-Account-Storage': storage.kind };

  if (req.method === 'GET') {
    const url = new URL(req.url);
    if (url.searchParams.get('admin') === '1') {
      const denied = verifyAdminRequest(req, extraHeaders);
      if (denied) return denied;
      const keys = await storage.list('user:');
      const users: ServerAccountRecord[] = [];
      for (const k of keys) {
        const rec = parseRecord(await storage.get(k));
        if (rec) users.push(rec);
      }
      users.sort((a, b) => b.lastSeenAt.localeCompare(a.lastSeenAt));
      return jsonResponse({ ok: true, users }, 200, extraHeaders);
    }

    const deviceId = (url.searchParams.get('deviceId') ?? '').trim();
    if (!DEVICE_ID_RE.test(deviceId)) {
      return jsonResponse({ ok: false, error: 'INVALID_DEVICE', message: 'Mã thiết bị không hợp lệ.' }, 400, extraHeaders);
    }
    const existing = parseRecord(await storage.get(`device:${deviceId}`));
    if (!existing) {
      return jsonResponse({ ok: false, error: 'NOT_FOUND', message: 'Thiết bị chưa gắn tài khoản.' }, 404, extraHeaders);
    }
    if (existing.banned) {
      return jsonResponse({ ok: false, error: 'ACCOUNT_BANNED', message: 'Tài khoản này đã bị quản trị viên khóa.' }, 403, extraHeaders);
    }
    return jsonResponse({ ok: true, account: existing }, 200, extraHeaders);
  }

  if (req.method === 'PATCH') {
    const denied = verifyAdminRequest(req, extraHeaders);
    if (denied) return denied;
    let patchBody: { action?: unknown; usernameKey?: unknown };
    try {
      patchBody = (await req.json()) as { action?: unknown; usernameKey?: unknown };
    } catch {
      return jsonResponse({ ok: false, error: 'INVALID_JSON', message: 'Dữ liệu không hợp lệ.' }, 400, extraHeaders);
    }
    const uKey = typeof patchBody.usernameKey === 'string' ? patchBody.usernameKey.trim().toLowerCase() : '';
    const action = patchBody.action;
    if (!uKey || (action !== 'ban' && action !== 'unban')) {
      return jsonResponse({ ok: false, error: 'INVALID_ACTION', message: 'Thao tác không hợp lệ.' }, 400, extraHeaders);
    }
    const rec = parseRecord(await storage.get(`user:${uKey}`));
    if (!rec) {
      return jsonResponse({ ok: false, error: 'NOT_FOUND', message: 'Không tìm thấy tài khoản.' }, 404, extraHeaders);
    }
    const updated: ServerAccountRecord = { ...rec, banned: action === 'ban' };
    const serialized = JSON.stringify(updated);
    await storage.set(`user:${rec.usernameKey}`, serialized);
    await storage.set(`device:${rec.deviceId}`, serialized);
    return jsonResponse({ ok: true, account: updated }, 200, extraHeaders);
  }

  if (req.method === 'DELETE') {
    const denied = verifyAdminRequest(req, extraHeaders);
    if (denied) return denied;
    const url = new URL(req.url);
    const uKey = (url.searchParams.get('usernameKey') ?? '').trim().toLowerCase();
    if (!uKey) {
      return jsonResponse({ ok: false, error: 'INVALID_USERNAME', message: 'Thiếu usernameKey.' }, 400, extraHeaders);
    }
    const rec = parseRecord(await storage.get(`user:${uKey}`));
    if (!rec) {
      return jsonResponse({ ok: false, error: 'NOT_FOUND', message: 'Không tìm thấy tài khoản.' }, 404, extraHeaders);
    }
    await storage.delete(`user:${rec.usernameKey}`);
    await storage.delete(`device:${rec.deviceId}`);
    return jsonResponse({ ok: true, deleted: rec.username }, 200, extraHeaders);
  }

  if (req.method !== 'POST') {
    return jsonResponse({ ok: false, error: 'METHOD_NOT_ALLOWED', message: 'Phương thức không hỗ trợ.' }, 405, extraHeaders);
  }

  const clientIp = getClientIp(req);
  if (!isIpAllowed(clientIp)) {
    return jsonResponse(
      { ok: false, error: 'RATE_LIMITED', message: 'Thử quá nhiều lần. Vui lòng đợi ít phút rồi thử lại.' },
      429,
      extraHeaders,
    );
  }

  let body: { username?: unknown; deviceId?: unknown };
  try {
    body = (await req.json()) as { username?: unknown; deviceId?: unknown };
  } catch {
    return jsonResponse({ ok: false, error: 'INVALID_JSON', message: 'Dữ liệu gửi lên không hợp lệ.' }, 400, extraHeaders);
  }

  const rawUsername = typeof body.username === 'string' ? body.username : '';
  const deviceId = typeof body.deviceId === 'string' ? body.deviceId.trim() : '';

  const check = normalizeServerUsername(rawUsername);
  if (!check.ok) {
    return jsonResponse({ ok: false, error: 'INVALID_USERNAME', message: check.error }, 400, extraHeaders);
  }
  if (!DEVICE_ID_RE.test(deviceId)) {
    return jsonResponse({ ok: false, error: 'INVALID_DEVICE', message: 'Mã thiết bị không hợp lệ.' }, 400, extraHeaders);
  }

  const userKey = `user:${check.usernameKey}`;
  const deviceKey = `device:${deviceId}`;
  const nowIso = new Date().toISOString();

  // 1. Check if this device is already bound to an account
  const existingByDevice = parseRecord(await storage.get(deviceKey));
  if (existingByDevice) {
    if (existingByDevice.banned) {
      return jsonResponse(
        { ok: false, error: 'ACCOUNT_BANNED', message: 'Tài khoản gắn với thiết bị này đã bị quản trị viên khóa.' },
        403,
        extraHeaders,
      );
    }
    if (existingByDevice.usernameKey === check.usernameKey) {
      const updated: ServerAccountRecord = { ...existingByDevice, lastSeenAt: nowIso };
      await storage.set(deviceKey, JSON.stringify(updated));
      await storage.set(userKey, JSON.stringify(updated));
      return jsonResponse({ ok: true, status: 'existing', account: updated }, 200, extraHeaders);
    }
    return jsonResponse(
      {
        ok: false,
        error: 'DEVICE_BOUND',
        boundUsername: existingByDevice.username,
        message: `Thiết bị này đã gắn cố định với tài khoản "${existingByDevice.username}". Mỗi thiết bị chỉ dùng 1 tài khoản duy nhất.`,
      },
      409,
      extraHeaders,
    );
  }

  // 2. Check if this username is already taken by another device
  const existingByUser = parseRecord(await storage.get(userKey));
  if (existingByUser && existingByUser.deviceId !== deviceId) {
    return jsonResponse(
      {
        ok: false,
        error: 'USERNAME_TAKEN',
        message: `Tên đăng nhập "${existingByUser.username}" đã gắn cố định với một thiết bị khác. Hãy chọn tên khác hoặc mở đúng thiết bị đã đăng ký.`,
      },
      409,
      extraHeaders,
    );
  }

  // 3. Bind 1-to-1: username <-> deviceId
  const record: ServerAccountRecord = {
    username: check.username,
    usernameKey: check.usernameKey,
    deviceId,
    createdAt: nowIso,
    lastSeenAt: nowIso,
  };
  const serialized = JSON.stringify(record);
  await storage.set(userKey, serialized);
  await storage.set(deviceKey, serialized);

  return jsonResponse({ ok: true, status: 'created', account: record }, 201, extraHeaders);
}

export default async function handler(req: Request): Promise<Response> {
  return handleAccountRequest(req);
}
