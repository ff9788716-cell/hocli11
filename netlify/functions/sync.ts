import { getStore } from '@netlify/blobs';

const SYNC_KEY_RE = /^[a-f0-9]{64}$/;
const MAX_PAYLOAD_BYTES = 512 * 1024; // 512 KB
const MAX_WRITES_PER_HOUR = 30;
const STORE_NAME = 'vatli11-sync';

// shortcut: in-memory fallback & rate limit reset on serverless cold start, upgrade to durable store/Redis when scaling
const memoryStore = new Map<string, string>();
const writeWindow = new Map<string, number[]>();

export function resetSyncMemoryStore(): void {
  memoryStore.clear();
  writeWindow.clear();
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

function isWriteAllowed(syncKey: string, now = Date.now()): boolean {
  const cutoff = now - 3_600_000;
  const recent = (writeWindow.get(syncKey) ?? []).filter((ts) => ts > cutoff);
  if (recent.length >= MAX_WRITES_PER_HOUR) {
    writeWindow.set(syncKey, recent);
    return false;
  }
  recent.push(now);
  writeWindow.set(syncKey, recent);
  return true;
}

interface StorageAdapter {
  kind: 'blobs' | 'memory';
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
  delete(key: string): Promise<void>;
}

function getServerEnv(): Record<string, string | undefined> {
  return (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {};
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
      };
    } catch {
      // Fall through to memory store if Blobs context is unavailable locally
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
  };
}

function isValidBackupObject(val: unknown): val is Record<string, unknown> {
  if (!val || typeof val !== 'object' || Array.isArray(val)) return false;
  const obj = val as Record<string, unknown>;
  return (
    obj.schemaVersion === 1 &&
    typeof obj.exportedAt === 'string' &&
    Array.isArray(obj.attempts) &&
    Array.isArray(obj.srsQueue) &&
    Array.isArray(obj.notes) &&
    Array.isArray(obj.bookmarks)
  );
}

export async function handleSyncRequest(req: Request): Promise<Response> {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204 });
  }

  const url = new URL(req.url);
  const storage = resolveStorage();
  const extraHeaders = { 'X-Sync-Storage': storage.kind };

  if (req.method === 'GET') {
    const key = url.searchParams.get('key') ?? '';
    if (!SYNC_KEY_RE.test(key)) {
      return jsonResponse({ error: 'INVALID_KEY', message: 'Mã đồng bộ không hợp lệ.' }, 400, extraHeaders);
    }
    const raw = await storage.get(key);
    if (!raw) {
      return jsonResponse({ error: 'NOT_FOUND', message: 'Chưa có bản sao lưu nào trên đám mây cho mã này.' }, 404, extraHeaders);
    }
    try {
      const parsed = JSON.parse(raw) as { updatedAt: string; backup: unknown };
      return jsonResponse({ ok: true, updatedAt: parsed.updatedAt, backup: parsed.backup }, 200, extraHeaders);
    } catch {
      return jsonResponse({ error: 'CORRUPT_DATA', message: 'Dữ liệu đồng bộ bị hỏng.' }, 500, extraHeaders);
    }
  }

  if (req.method === 'DELETE') {
    const key = url.searchParams.get('key') ?? '';
    if (!SYNC_KEY_RE.test(key)) {
      return jsonResponse({ error: 'INVALID_KEY', message: 'Mã đồng bộ không hợp lệ.' }, 400, extraHeaders);
    }
    await storage.delete(key);
    return jsonResponse({ ok: true, deleted: true }, 200, extraHeaders);
  }

  if (req.method === 'PUT') {
    const rawText = await req.text();
    const byteSize = new TextEncoder().encode(rawText).byteLength;
    if (byteSize > MAX_PAYLOAD_BYTES) {
      return jsonResponse(
        { error: 'PAYLOAD_TOO_LARGE', message: 'Dữ liệu sao lưu vượt quá giới hạn 512 KB.' },
        413,
        extraHeaders,
      );
    }

    let body: { key?: unknown; backup?: unknown };
    try {
      body = JSON.parse(rawText) as { key?: unknown; backup?: unknown };
    } catch {
      return jsonResponse({ error: 'INVALID_JSON', message: 'Nội dung gửi lên không phải JSON hợp lệ.' }, 400, extraHeaders);
    }

    const key = typeof body.key === 'string' ? body.key : '';
    if (!SYNC_KEY_RE.test(key)) {
      return jsonResponse({ error: 'INVALID_KEY', message: 'Mã đồng bộ không hợp lệ.' }, 400, extraHeaders);
    }
    if (!isValidBackupObject(body.backup)) {
      return jsonResponse(
        { error: 'INVALID_BACKUP', message: 'Cấu trúc bản sao lưu không khớp schemaVersion 1.' },
        400,
        extraHeaders,
      );
    }
    if (!isWriteAllowed(key)) {
      return jsonResponse(
        { error: 'RATE_LIMITED', message: 'Bạn đồng bộ quá nhiều lần trong 1 giờ. Vui lòng thử lại sau.' },
        429,
        extraHeaders,
      );
    }

    const updatedAt = new Date().toISOString();
    await storage.set(key, JSON.stringify({ updatedAt, backup: body.backup }));
    return jsonResponse({ ok: true, updatedAt, sizeBytes: byteSize }, 200, extraHeaders);
  }

  return jsonResponse({ error: 'METHOD_NOT_ALLOWED', message: 'Chỉ hỗ trợ GET, PUT, DELETE.' }, 405, extraHeaders);
}

export default handleSyncRequest;
