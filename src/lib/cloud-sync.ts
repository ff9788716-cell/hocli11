import { exportBackup, importBackup, type RestoreMode } from './backup';
import { db, getSetting, setSetting, type VatLi11DB } from './db';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const SYNC_CODE_RE = /^VL11-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/;
const MAX_SYNC_PAYLOAD_BYTES = 512 * 1024;

const KEY_SYNC_CODE = 'syncCode';
const KEY_LAST_SYNCED = 'syncLastAt';

export interface SyncMeta {
  code: string | null;
  lastSyncedAt: string | null;
}

export function generateSyncCode(): string {
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  const chars = Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]);
  return `VL11-${chars.slice(0, 4).join('')}-${chars.slice(4, 8).join('')}-${chars.slice(8, 12).join('')}`;
}

export function normalizeSyncCode(raw: string): string {
  const cleaned = raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
  const body = cleaned.startsWith('VL11') ? cleaned.slice(4) : cleaned;
  if (body.length !== 12) return raw.trim().toUpperCase();
  return `VL11-${body.slice(0, 4)}-${body.slice(4, 8)}-${body.slice(8, 12)}`;
}

export function isValidSyncCodeFormat(raw: string): boolean {
  return SYNC_CODE_RE.test(normalizeSyncCode(raw));
}

export async function deriveSyncKey(code: string): Promise<string> {
  const normalized = normalizeSyncCode(code);
  const encoded = new TextEncoder().encode(`vl11-sync-v1:${normalized}`);
  const digest = await crypto.subtle.digest('SHA-256', encoded);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function getSyncMeta(database: VatLi11DB = db): Promise<SyncMeta> {
  const [code, lastSyncedAt] = await Promise.all([
    getSetting(database, KEY_SYNC_CODE),
    getSetting(database, KEY_LAST_SYNCED),
  ]);
  return {
    code: code && isValidSyncCodeFormat(code) ? code : null,
    lastSyncedAt: lastSyncedAt ?? null,
  };
}

export async function saveSyncCode(code: string, database: VatLi11DB = db): Promise<string> {
  const normalized = normalizeSyncCode(code);
  if (!isValidSyncCodeFormat(normalized)) {
    throw new Error('Mã đồng bộ phải có dạng VL11-XXXX-XXXX-XXXX.');
  }
  await setSetting(database, KEY_SYNC_CODE, normalized);
  return normalized;
}

export async function clearSyncMeta(database: VatLi11DB = db): Promise<void> {
  await Promise.all([
    database.settings.delete(KEY_SYNC_CODE),
    database.settings.delete(KEY_LAST_SYNCED),
  ]);
}

export type SyncResult =
  | { ok: true; message: string; updatedAt?: string }
  | { ok: false; error: string };

export async function pushBackupToCloud(
  code: string,
  database: VatLi11DB = db,
  fetchImpl: typeof fetch = fetch,
): Promise<SyncResult> {
  const normalized = normalizeSyncCode(code);
  if (!isValidSyncCodeFormat(normalized)) {
    return { ok: false, error: 'Mã đồng bộ không đúng định dạng VL11-XXXX-XXXX-XXXX.' };
  }

  const backup = await exportBackup(database);
  const key = await deriveSyncKey(normalized);
  const bodyStr = JSON.stringify({ key, backup });
  if (new TextEncoder().encode(bodyStr).byteLength > MAX_SYNC_PAYLOAD_BYTES) {
    return { ok: false, error: 'Dữ liệu sao lưu vượt quá 512 KB. Hãy dùng xuất file JSON thủ công.' };
  }

  try {
    const res = await fetchImpl('/api/sync', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: bodyStr,
    });
    const contentType = res.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) {
      return {
        ok: false,
        error: 'Máy chủ đồng bộ (/api/sync) chưa chạy ở môi trường này. Hãy mở bản đã triển khai (Cloudflare Pages) hoặc dùng xuất file JSON.',
      };
    }
    const data = (await res.json()) as { ok?: boolean; updatedAt?: string; message?: string };
    if (!res.ok || !data.ok) {
      return { ok: false, error: data.message ?? `Đồng bộ lên thất bại (HTTP ${res.status}).` };
    }
    const updatedAt = data.updatedAt ?? new Date().toISOString();
    await setSetting(database, KEY_SYNC_CODE, normalized);
    await setSetting(database, KEY_LAST_SYNCED, updatedAt);
    return { ok: true, updatedAt, message: 'Đã đẩy tiến độ học lên đám mây ẩn danh thành công!' };
  } catch {
    return { ok: false, error: 'Không có mạng hoặc máy chủ đồng bộ không phản hồi.' };
  }
}

export async function pullBackupFromCloud(
  code: string,
  mode: RestoreMode = 'merge',
  database: VatLi11DB = db,
  fetchImpl: typeof fetch = fetch,
): Promise<SyncResult> {
  const normalized = normalizeSyncCode(code);
  if (!isValidSyncCodeFormat(normalized)) {
    return { ok: false, error: 'Mã đồng bộ không đúng định dạng VL11-XXXX-XXXX-XXXX.' };
  }

  const key = await deriveSyncKey(normalized);
  try {
    const res = await fetchImpl(`/api/sync?key=${encodeURIComponent(key)}`, { method: 'GET' });
    const contentType = res.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) {
      return {
        ok: false,
        error: 'Máy chủ đồng bộ (/api/sync) chưa chạy ở môi trường này. Hãy mở bản đã triển khai (Cloudflare Pages) hoặc dùng nhập file JSON.',
      };
    }
    const data = (await res.json()) as {
      ok?: boolean;
      updatedAt?: string;
      backup?: unknown;
      message?: string;
    };
    if (!res.ok || !data.ok || !data.backup) {
      return { ok: false, error: data.message ?? `Không tải được dữ liệu đồng bộ (HTTP ${res.status}).` };
    }
    const imported = await importBackup(database, JSON.stringify(data.backup), mode);
    if (!imported.ok) {
      return { ok: false, error: imported.error };
    }
    const updatedAt = data.updatedAt ?? new Date().toISOString();
    await setSetting(database, KEY_SYNC_CODE, normalized);
    await setSetting(database, KEY_LAST_SYNCED, updatedAt);
    return {
      ok: true,
      updatedAt,
      message: `Đã tải về & ${mode === 'merge' ? 'gộp' : 'ghi đè'} thành công (${imported.counts.attempts} lượt làm, ${imported.counts.notes} ghi chú, ${imported.counts.bookmarks} đánh dấu).`,
    };
  } catch {
    return { ok: false, error: 'Không có mạng hoặc máy chủ đồng bộ không phản hồi.' };
  }
}

export async function deleteCloudBackup(
  code: string,
  database: VatLi11DB = db,
  fetchImpl: typeof fetch = fetch,
): Promise<SyncResult> {
  const normalized = normalizeSyncCode(code);
  if (!isValidSyncCodeFormat(normalized)) {
    return { ok: false, error: 'Mã đồng bộ không đúng định dạng.' };
  }

  const key = await deriveSyncKey(normalized);
  try {
    const res = await fetchImpl(`/api/sync?key=${encodeURIComponent(key)}`, { method: 'DELETE' });
    const contentType = res.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) {
      return {
        ok: false,
        error: 'Máy chủ đồng bộ (/api/sync) chưa chạy ở môi trường này.',
      };
    }
    const data = (await res.json()) as { ok?: boolean; message?: string };
    if (!res.ok || !data.ok) {
      return { ok: false, error: data.message ?? `Không xóa được dữ liệu trên đám mây (HTTP ${res.status}).` };
    }
    await database.settings.delete(KEY_LAST_SYNCED);
    return { ok: true, message: 'Đã xóa bản sao lưu trên đám mây (dữ liệu cục bộ trên máy vẫn được giữ nguyên).' };
  } catch {
    return { ok: false, error: 'Không kết nối được tới máy chủ đồng bộ.' };
  }
}
